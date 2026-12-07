// Direct phone-to-phone sync. No servers: the phones swap connection codes by QR,
// then talk over an encrypted WebRTC data channel on the same Wi-Fi or hotspot.
// No STUN/TURN servers are configured, so data can only travel on the local network.

import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, deviceId, setPrefs, getPrefs, shareFile, todayStr } from './util.js';
import { APP_NAME, SYNC_PROTOCOL } from './config.js';
import { photoIds, getPhoto, putPhoto, isPhotoData } from './photos.js';

const PREFIX = 'BFSYNC1:';

// ---------- encoding ----------
const b64u = {
  enc(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec(str) { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); },
};
async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}
async function encodeSignal(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if ('CompressionStream' in window) {
    try { return PREFIX + 'z' + b64u.enc(await pipe(raw, new CompressionStream('deflate-raw'))); } catch {}
  }
  return PREFIX + 'p' + b64u.enc(raw);
}
async function decodeSignal(text) {
  text = String(text || '').trim();
  if (!text.startsWith(PREFIX)) throw new Error('That is not a sync code from this app.');
  const body = text.slice(PREFIX.length);
  let bytes = b64u.dec(body.slice(1));
  if (body[0] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(bytes));
}
// Trim SDP to what a LAN connection needs (smaller QR code).
function slimSdp(sdp) {
  return sdp.split('\r\n').filter((l) => l && !/^a=(extmap|rtcp-fb|ssrc|msid)/.test(l)).join('\r\n') + '\r\n';
}

// ---------- QR ----------
function qrSvg(text) {
  const q = window.qrcode(0, 'L');
  q.addData(text, 'Byte');
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
}

// Camera scanner: BarcodeDetector where available, jsQR otherwise.
async function startScanner(video, onCode) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
  video.srcObject = stream;
  video.setAttribute('playsinline', '');
  video.muted = true;
  await video.play().catch(() => {});
  let stopped = false;
  let detector = null;
  if ('BarcodeDetector' in window) {
    try { detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch {}
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const tick = async () => {
    if (stopped) return;
    try {
      if (video.readyState >= 2) {
        let text = null;
        if (detector) {
          const r = await detector.detect(video);
          text = r[0]?.rawValue || null;
        } else if (window.jsQR) {
          const w = video.videoWidth, h = video.videoHeight;
          const scale = Math.min(1, 720 / Math.max(w, h));
          canvas.width = w * scale; canvas.height = h * scale;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          text = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data || null;
        }
        if (text && text.startsWith(PREFIX)) { onCode(text); }
      }
    } catch (e) { /* keep scanning */ }
    if (!stopped) setTimeout(tick, 180);
  };
  tick();
  return {
    stream,
    stop() { stopped = true; stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; },
  };
}

// ---------- WebRTC ----------
function newPeer() {
  return new RTCPeerConnection({ iceServers: [] }); // local network only, by design
}
function gathered(pc, ms = 4000) {
  return new Promise((res) => {
    if (pc.iceGatheringState === 'complete') return res();
    const t = setTimeout(res, ms);
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); }
    });
  });
}

// Runs the record exchange once the channel is open. Resolves with {added, updated, sent}.
function exchange(dc) {
  return new Promise((resolve, reject) => {
    // Handlers are attached right away so nothing the other phone sends early is missed.
    const mine = store.snapshot(0);
    let myPhotos = new Set();
    const incoming = [];
    const parts = {}; // photo id -> chunks
    const pending = [];
    let gotPhotos = 0, sentPhotos = 0;
    let theirsDone = false, mineDone = false, peer = null;
    let peerHello;
    const hello = new Promise((r) => (peerHello = r));
    const finish = async () => {
      if (!theirsDone || !mineDone) return;
      await Promise.all(pending);
      const r = store.merge(incoming);
      setPrefs({ lastSync: Date.now() });
      setTimeout(() => dc.close(), 600);
      resolve({ ...r, sent: mine.length, peer, photosIn: gotPhotos, photosOut: sentPhotos });
    };
    dc.onmessage = async (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (m.k === 'hello') {
        peer = m.dev;
        if (m.proto !== SYNC_PROTOCOL) { reject(new Error('The other phone has a different app version. Update both and try again.')); dc.close(); return; }
        peerHello(Array.isArray(m.ph) ? new Set(m.ph) : null);
      } else if (m.k === 'recs' && Array.isArray(m.r)) {
        incoming.push(...m.r);
      } else if (m.k === 'ph' && typeof m.id === 'string' && m.id.length < 80 && Number.isInteger(m.n) && m.n > 0 && m.n < 400) {
        (parts[m.id] ||= [])[m.i] = String(m.d || '');
        const got = parts[m.id];
        if (got.filter((x) => x != null).length === m.n) {
          const data = got.join('');
          delete parts[m.id];
          if (isPhotoData(data)) pending.push(putPhoto(m.id, data).then(() => gotPhotos++));
        }
      } else if (m.k === 'end') {
        theirsDone = true; finish();
      }
    };
    dc.onerror = () => reject(new Error('The connection dropped. Try again with both phones close together.'));
    const send = async () => {
      const wait = () => new Promise((r) => { if (dc.bufferedAmount < 256 * 1024) return r(); dc.bufferedAmountLowThreshold = 64 * 1024; dc.onbufferedamountlow = () => r(); });
      myPhotos = new Set(await photoIds());
      dc.send(JSON.stringify({ k: 'hello', dev: deviceId(), proto: SYNC_PROTOCOL, app: APP_NAME, ph: [...myPhotos] }));
      for (let i = 0; i < mine.length; i += 150) {
        await wait();
        dc.send(JSON.stringify({ k: 'recs', r: mine.slice(i, i + 150) }));
      }
      // photos the other phone doesn't have yet, in small pieces (some phones cap message size)
      const theirs = await Promise.race([hello, new Promise((r) => setTimeout(() => r(null), 8000))]);
      if (theirs) {
        for (const id of myPhotos) {
          if (theirs.has(id)) continue;
          const data = await getPhoto(id);
          if (!data) continue;
          const C = 16000, n = Math.ceil(data.length / C);
          for (let i = 0; i < n; i++) { await wait(); dc.send(JSON.stringify({ k: 'ph', id, i, n, d: data.slice(i * C, (i + 1) * C) })); }
          sentPhotos++;
        }
      }
      await wait();
      dc.send(JSON.stringify({ k: 'end', n: mine.length }));
      mineDone = true; finish();
    };
    if (dc.readyState === 'open') send(); else dc.onopen = send;
  });
}

// ---------- UI ----------
let session = null; // { pc, scanner }
function cleanup() {
  session?.scanner?.stop();
  try { session?.pc?.close(); } catch {}
  session = null;
}

export function openSync() {
  cleanup();
  const last = getPrefs().lastSync;
  const s = sheet(`
    <h2>Sync phones</h2>
    <p class="muted">Your data stays on your phones. The two phones connect to each other directly over the same Wi-Fi (or one phone's hotspot). Nothing goes to the internet.</p>
    ${last ? `<p class="small muted">Last synced ${esc(new Date(last).toLocaleString())}</p>` : ''}
    <div class="grid2">
      <button class="btn big" id="sy-start"><b>Start</b><span>Show a code</span></button>
      <button class="btn big alt" id="sy-join"><b>Join</b><span>Scan a code</span></button>
    </div>
    <p class="small muted">One phone taps Start, the other taps Join. Then each phone scans the other's code.</p>
    <details class="more"><summary>No Wi-Fi in common? Use a sync file</summary>
      <p class="small">Send a file straight to the other phone with AirDrop, Nearby Share or Quick Share, then open it there with <b>Load sync file</b>. Both phones end up with everything from both.</p>
      <div class="row gap wrap"><button class="btn ghost" id="sy-export">Send sync file</button>
      <label class="btn ghost">Load sync file<input type="file" id="sy-import" accept=".json,application/json" hidden></label></div>
    </details>
    <div id="sy-body"></div>`, { onClose: cleanup });
  $('#sy-start', s).onclick = () => startFlow(s);
  $('#sy-join', s).onclick = () => joinFlow(s);
  $('#sy-export', s).onclick = exportFile;
  $('#sy-import', s).onchange = (e) => importFile(e.target.files[0]);
}

function stage(s, html) {
  for (const el of s.querySelectorAll('.grid2, .grid2 + p, details.more')) el.hidden = true;
  const b = $('#sy-body', s);
  b.innerHTML = html;
  return b;
}

function pasteBox(body, onText) {
  const d = document.createElement('details');
  d.className = 'more';
  d.innerHTML = `<summary>Camera not working?</summary><p class="small">Copy the code from the other phone (any way you like — it only holds connection details, not your data) and paste it here.</p><textarea rows="3" placeholder="${PREFIX}…"></textarea><div class="row gap"><button class="btn ghost" data-copy>Copy my code</button><button class="btn" data-use>Use pasted code</button></div>`;
  body.appendChild(d);
  $('[data-use]', d).onclick = () => onText($('textarea', d).value);
  return d;
}

async function camera(body, onCode) {
  const v = $('video', body);
  try {
    const sc = await startScanner(v, onCode);
    return sc;
  } catch (e) {
    v.replaceWith(Object.assign(document.createElement('p'), { className: 'warn', textContent: 'Camera unavailable — allow camera access, or use “Camera not working?” below.' }));
    return null;
  }
}

async function startFlow(s) {
  const body = stage(s, `<h3>1. On the other phone, tap Join and scan this</h3><div class="qr" id="sy-qr"><p class="muted">Preparing…</p></div>
    <h3>2. Then point this camera at the code on their screen</h3><video class="scan small"></video><p class="status" id="sy-status"></p>`);
  session = { pc: newPeer() };
  let handled = false;
  const onAnswer = async (text) => {
    if (handled) return;
    try {
      const sig = await decodeSignal(text);
      if (sig.t !== 'a') return;
      handled = true;
      session.scanner?.stop();
      status(s, 'Connecting…');
      await session.pc.setRemoteDescription({ type: 'answer', sdp: sig.s });
    } catch (e) { status(s, e.message, true); }
  };
  // Start the camera first: on some phones this lets the local address be shared directly.
  session.scanner = await camera(body, onAnswer);
  const pc = session.pc;
  const dc = pc.createDataChannel('bf', { ordered: true });
  watch(s, pc);
  await pc.setLocalDescription(await pc.createOffer());
  await gathered(pc);
  const code = await encodeSignal({ t: 'o', s: slimSdp(pc.localDescription.sdp), d: deviceId() });
  $('#sy-qr', s).innerHTML = qrSvg(code);
  $('#sy-qr', s).dataset.code = code;
  const pb = pasteBox(body, onAnswer);
  $('[data-copy]', pb).onclick = () => copy(code);
  run(s, exchange(dc));
}

async function joinFlow(s) {
  const body = stage(s, `<h3>1. Scan the code on the other phone</h3><video class="scan"></video><div class="qr" id="sy-qr" hidden></div><p class="status" id="sy-status"></p>`);
  session = {};
  let handled = false;
  const onOffer = async (text) => {
    if (handled) return;
    try {
      const sig = await decodeSignal(text);
      if (sig.t !== 'o') return;
      handled = true;
      const pc = (session.pc = newPeer());
      watch(s, pc);
      pc.ondatachannel = (e) => run(s, exchange(e.channel));
      await pc.setRemoteDescription({ type: 'offer', sdp: sig.s });
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered(pc);
      session.scanner?.stop();
      const code = await encodeSignal({ t: 'a', s: slimSdp(pc.localDescription.sdp), d: deviceId() });
      body.querySelector('h3').textContent = '2. Now let the other phone scan this';
      $('video', body)?.remove();
      const q = $('#sy-qr', s);
      q.hidden = false;
      q.innerHTML = qrSvg(code);
      q.dataset.code = code;
      const cb = document.createElement('button');
      cb.className = 'btn ghost'; cb.textContent = 'Copy my code';
      cb.onclick = () => copy(code);
      q.after(cb);
      status(s, 'Waiting for the other phone…');
    } catch (e) { handled = false; status(s, e.message, true); }
  };
  session.scanner = await camera(body, onOffer);
  pasteBox(body, onOffer).querySelector('[data-copy]').remove();
}

function watch(s, pc) {
  pc.addEventListener('connectionstatechange', () => {
    if (pc.connectionState === 'failed') status(s, 'Could not connect. Make sure both phones are on the same Wi-Fi (or one is connected to the other’s hotspot), then try again. Guest Wi-Fi often blocks phones from seeing each other — use a hotspot or a sync file instead.', true);
  });
}

async function run(s, p) {
  try {
    const r = await p;
    status(s, '');
    const b = $('#sy-body', s);
    b.innerHTML = `<div class="done"><div class="check">✓</div><h3>Synced</h3><p>Sent ${r.sent} item${r.sent === 1 ? '' : 's'}. Received ${r.added} new and ${r.updated} updated.${r.photosIn || r.photosOut ? ` Photos: ${r.photosOut} sent, ${r.photosIn} received.` : ''}</p><button class="btn" id="sy-close">Done</button></div>`;
    $('#sy-close', b).onclick = closeSheet;
    session?.scanner?.stop();
  } catch (e) {
    status(s, e.message, true);
  }
}

function status(s, msg, bad) {
  const el = $('#sy-status', s);
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('warn', !!bad);
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Code copied'); }
  catch { toast('Could not copy — press and hold to select instead'); }
}

// ---------- file sync / backup ----------
export async function exportFile() {
  const photos = {};
  for (const id of await photoIds()) { const d = await getPhoto(id); if (d) photos[id] = d; }
  const data = { app: APP_NAME, kind: 'sync', proto: SYNC_PROTOCOL, from: deviceId(), at: Date.now(), records: store.snapshot(0), photos };
  setPrefs({ lastBackup: Date.now() });
  await shareFile(`${APP_NAME.replace(/\W+/g, '-').toLowerCase()}-sync-${todayStr()}.json`, JSON.stringify(data));
}
export async function importFile(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.records)) throw new Error();
    const r = store.merge(data.records);
    let n = 0;
    if (data.photos && typeof data.photos === 'object') for (const [id, d] of Object.entries(data.photos)) if (id.length < 80 && isPhotoData(d)) { await putPhoto(id, d); n++; }
    toast(`Loaded: ${r.added} new, ${r.updated} updated${n ? `, ${n} photos` : ''}`);
    closeSheet();
  } catch {
    toast('That file could not be read.');
  }
}
