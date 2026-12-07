// Optional PIN lock for this phone. The PIN never leaves the phone and is stored only as a salted hash.
import { $, esc, sheet, closeSheet, toast, ask, getPrefs, setPrefs } from './util.js';
import { store } from './store.js';

async function hash(pin, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const hasPin = () => !!getPrefs().pin?.hash;

let hiddenAt = 0;
export function initLock() {
  if (hasPin()) lockNow();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    else if (hasPin() && hiddenAt && Date.now() - hiddenAt > 60000) lockNow();
  });
}

function keypad(title, sub, onDone) {
  let v = '';
  const el = document.createElement('div');
  el.className = 'lock';
  el.innerHTML = `<div class="lock-in"><svg viewBox="0 0 64 64" class="lock-logo"><use href="#feet"/></svg><h2>${esc(title)}</h2><p class="small muted" id="lk-sub">${esc(sub)}</p>
    <div class="pin-dots" id="lk-dots"></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((k) => k === '' ? '<span></span>' : `<button data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>
    <div class="row gap" style="justify-content:center"><button class="btn" id="lk-ok">OK</button></div><div id="lk-extra"></div></div>`;
  document.body.appendChild(el);
  const paint = () => { $('#lk-dots', el).innerHTML = Array.from({ length: Math.max(4, v.length) }, (_, i) => `<i class="${i < v.length ? 'on' : ''}"></i>`).join(''); };
  const ok = () => { if (v.length >= 4) onDone(v, el, () => { v = ''; paint(); }); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    if (b.dataset.k === '⌫') v = v.slice(0, -1); else if (v.length < 8) v += b.dataset.k;
    paint();
  });
  $('#lk-ok', el).onclick = ok;
  el.tabIndex = -1;
  el.addEventListener('keydown', (e) => { if (/^\d$/.test(e.key) && v.length < 8) { v += e.key; paint(); } if (e.key === 'Backspace') { v = v.slice(0, -1); paint(); } if (e.key === 'Enter') ok(); });
  setTimeout(() => el.focus(), 50);
  paint();
  return el;
}

let locked = false;
export function lockNow() {
  if (locked || !hasPin()) return;
  locked = true;
  closeSheet();
  const el = keypad('Enter your PIN', 'Little Steps is locked on this phone.', async (pin, root, reset) => {
    const p = getPrefs().pin;
    if (await hash(pin, p.salt) === p.hash) { root.remove(); locked = false; }
    else { $('#lk-sub', root).textContent = 'Wrong PIN — try again.'; reset(); }
  });
  $('#lk-extra', el).innerHTML = `<button class="btn ghost small" id="lk-forgot" style="margin-top:16px">Forgot PIN?</button>`;
  $('#lk-forgot', el).onclick = async () => {
    $('#lk-extra', el).innerHTML = `<p class="small">To reset the PIN, this phone’s data has to be erased. If you synced recently, the other phone still has everything — sync again afterwards.</p><button class="btn danger" id="lk-wipe">Erase this phone and remove PIN</button>`;
    $('#lk-wipe', el).onclick = () => { store.wipe(); setPrefs({ pin: null }); el.remove(); locked = false; toast('Erased. Sync with the other phone to get your data back.', 5000); };
  };
}

export function setupPin() {
  if (hasPin()) {
    return ask('Turn off the PIN lock on this phone?', 'Turn off').then((y) => { if (y) { setPrefs({ pin: null }); toast('PIN lock off'); } });
  }
  let first = '';
  const el = keypad('Choose a PIN', '4 to 8 digits. You’ll need it to open the app on this phone.', async (pin, root, reset) => {
    if (!first) { first = pin; $('h2', root).textContent = 'Enter it again'; $('#lk-sub', root).textContent = 'To make sure it’s right.'; reset(); return; }
    if (pin !== first) { first = ''; $('h2', root).textContent = 'Choose a PIN'; $('#lk-sub', root).textContent = 'Those didn’t match — start again.'; reset(); return; }
    const salt = crypto.getRandomValues(new Uint32Array(2)).join('');
    setPrefs({ pin: { salt, hash: await hash(pin, salt) } });
    root.remove();
    toast('PIN lock on. The app locks after a minute in the background.');
  });
  $('#lk-extra', el).innerHTML = `<button class="btn ghost small" id="lk-cancel" style="margin-top:16px">Cancel</button>`;
  $('#lk-cancel', el).onclick = () => el.remove();
}
