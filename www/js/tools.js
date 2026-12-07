import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, ask, fmtClock, dur } from './util.js';
import { CHECKLISTS, ESSENTIALS, MILESTONES, EMERGENCY } from './content.js';
import { babyState, ageMonths, kids, kidName, activeKid, setActiveKid, FIRST } from './baby.js';
import { kidDot } from './kids.js';
import { shopUrl, shopFor, shopLink, affiliateNote } from './shop.js';

const ico = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`;
// group: shown on Today under Pregnancy (only while expecting), Baby, or Family.
export const TILES = [
  { id: 'itstime', group: 'p', label: 'It’s time!', icon: ico('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><path d="M12 7v3.5l2 1.5"/>') },
  { id: 'contractions', group: 'p', label: 'Contraction timer', icon: ico('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.5h4"/>') },
  { id: 'kicks', group: 'p', label: 'Kick counter', icon: ico('<path d="M8 4c3 0 4 3 4 7s-1 9-4 9-3-4-3-8 0-8 3-8zM16 9a2 2 0 1 0 0-.1M18 13.5a1.6 1.6 0 1 0 0-.1"/>') },
  { id: 'plan', group: 'p', label: 'Birth plan', icon: ico('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20zM14 3.5V8h4M9.5 12h6M9.5 15.5h6"/>') },
  { id: 'names', group: 'p', label: 'Baby names', icon: ico('<path d="M12 4l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.3l5-.7z"/>') },
  { id: 'bag', group: 'p', label: 'Hospital bag', icon: ico('<rect x="3.5" y="7.5" width="17" height="12.5" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M12 11v5M9.5 13.5h5"/>') },
  { id: 'growth', group: 'b', label: 'Growth chart', icon: ico('<path d="M4 4v16h16"/><path d="M7 16c3-1 4-6 7-7s4-2 5-4"/>') },
  { id: 'shots', group: 'b', label: 'Shots & health record', icon: ico('<path d="M15 3.5l5.5 5.5M17.7 6.2l-9.5 9.5-3.4.9.9-3.4 9.5-9.5M10.5 9.5l4 4M4.8 19.2 3.5 20.5"/>') },
  { id: 'foods', group: 'b', label: 'New foods', icon: ico('<path d="M5 12a7 7 0 0 0 14 0zM4 12h16M12 5c1.5 0 2.5 1 2.5 2.5"/>') },
  { id: 'milk', group: 'b', label: 'Milk stash', icon: ico('<path d="M9 3.5h6M10 3.5v3L8 9.5v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-10l-2-3v-3M8 13h8"/>') },
  { id: 'firsts', group: 'b', label: 'Firsts', icon: ico('<rect x="3.5" y="6" width="17" height="13.5" rx="2"/><circle cx="12" cy="12.8" r="3.3"/><path d="M8.5 6l1.2-2h4.6l1.2 2"/>') },
  { id: 'milestones', group: 'b', label: 'Milestones', icon: ico('<path d="M4 20h4v-5h4v-5h4V5h4"/>') },
  { id: 'todos', group: 'f', label: 'To-dos', icon: ico('<path d="M5 6.5 6.5 8 9 5M5 12.5 6.5 14 9 11M5 18.5 6.5 20 9 17M12 6.5h7M12 12.5h7M12 18.5h7"/>') },
  { id: 'mom', group: 'f', label: 'Mom’s health', icon: ico('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M7.5 12h2.5l1-2 2 4 1-2h2.5"/>') },
  { id: 'sitter', group: 'f', label: 'Babysitter card', icon: ico('<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.5c.6-1.8 1.8-2.7 3.2-2.7s2.6.9 3.2 2.7M14.5 10h3.5M14.5 13.5h3.5"/>') },
  { id: 'essentials', group: 'f', label: 'Baby essentials', icon: ico('<path d="M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0"/>') },
  { id: 'before', group: 'f', label: 'Before baby checklist', icon: ico('<path d="M5 6.5 6.5 8 9 5M5 12.5 6.5 14 9 11M5 18.5 6.5 20 9 17M12 6.5h7M12 12.5h7M12 18.5h7"/>') },
  { id: 'paperwork', group: 'f', label: 'Paperwork', icon: ico('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20zM14 3.5V8h4M9.5 14l2 2 3.5-4"/>') },
  { id: 'proof', group: 'f', label: 'Babyproofing', icon: ico('<path d="M12 3.5 4.5 6.5v5c0 4.5 3.2 8 7.5 9 4.3-1 7.5-4.5 7.5-9v-5z"/><path d="M9 12l2 2 4-4"/>') },
  { id: 'sos', group: 'f', label: 'Emergency numbers', icon: ico('<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>') },
];

export async function open(id) {
  const local = { contractions, kicks, bag: () => checklist('bag'), before: () => checklist('before'), proof: () => checklist('proof'), milestones, sos, essentials };
  if (local[id]) return local[id]();
  const plan = ['itstime', 'names', 'mom', 'plan', 'todos', 'paperwork', 'sitter'];
  if (plan.includes(id)) { const m = await import('./plan.js'); return ({ itstime: m.itsTime, names: m.names, mom: m.momHealth, plan: m.birthPlan, todos: m.todos, paperwork: m.paperwork, sitter: m.sitterCard })[id](); }
  if (['shots', 'foods', 'milk', 'firsts'].includes(id)) return (await import('./care.js'))[id]();
  if (id === 'growth') return (await import('./growth.js')).openGrowth();
}

function essentials() {
  const s = sheet(`<h2>Baby essentials</h2><p class="small muted">What you’ll need at each age, with Shop links. Tick off what you already have — it syncs, so you won’t buy two.</p>
    <div class="list">${Object.entries(ESSENTIALS).map(([k, L]) => {
      const n = L.groups.reduce((a, g) => a + g[1].length, 0);
      return `<button class="item" style="width:100%;text-align:left;cursor:pointer" data-e="${k}"><div class="body"><div class="title">${esc(L.title)}</div><div class="meta">${n} items</div></div></button>`;
    }).join('')}</div>${affiliateNote()}`);
  s.addEventListener('click', (e) => { const b = e.target.closest('[data-e]'); if (b) checklist(b.dataset.e); });
}

// ---------- contraction timer (this phone) ----------
const CK = 'bf.contractions';
const loadC = () => { try { return JSON.parse(localStorage.getItem(CK)) || []; } catch { return []; } };
const saveC = (a) => { try { localStorage.setItem(CK, JSON.stringify(a)); } catch {} };

function contractions() {
  let list = loadC();
  let t = null;
  const s = sheet(`<h2>Contraction timer</h2><p class="small muted">Tap when a contraction starts, tap again when it ends.</p>
    <div class="big-timer" id="c-clock">0:00</div><button class="round" id="c-btn">Start</button>
    <div id="c-sum"></div><div id="c-table"></div>
    <div class="row between gap" style="margin-top:12px"><button class="btn ghost small" id="c-clear">Clear</button><span class="small muted">Saved on this phone</span></div>
    <p class="disclaimer">First baby: call or head in when contractions are about 5 minutes apart, 1 minute long, for 1 hour — or whenever your provider told you to. Call right away for bleeding, your water breaking, less movement, or contractions before 37 weeks.</p>`, { onClose: () => clearInterval(t) });
  const draw = () => {
    const cur = list.find((c) => !c.e);
    $('#c-btn', s).textContent = cur ? 'Stop' : 'Start';
    $('#c-btn', s).classList.toggle('on', !!cur);
    const done = list.filter((c) => c.e);
    const hour = done.filter((c) => c.s > Date.now() - 3600000);
    const rows = done.slice(-12).reverse().map((c) => {
      const i = list.indexOf(c), prev = list[i - 1];
      return `<tr><td>${esc(fmtClock(c.s))}</td><td>${dur((c.e - c.s) / 1000)}</td><td>${prev ? dur((c.s - prev.s) / 1000) : '—'}</td></tr>`;
    }).join('');
    $('#c-table', s).innerHTML = rows ? `<table class="t"><thead><tr><th>Started</th><th>Lasted</th><th>Apart</th></tr></thead><tbody>${rows}</tbody></table>` : '';
    let sum = '';
    if (hour.length >= 2) {
      const avgD = hour.reduce((a, c) => a + (c.e - c.s), 0) / hour.length / 1000;
      const gaps = hour.slice(1).map((c, i) => (c.s - hour[i].s) / 1000);
      const avgG = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      const span = (hour[hour.length - 1].s - hour[0].s) / 60000;
      const five11 = avgG <= 330 && avgD >= 55 && span >= 50;
      sum = `<div class="card ${five11 ? 'alert' : 'sky'}"><div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><b>${hour.length}</b><span>last hour</span></div><div><b>${dur(avgD)}</b><span>avg length</span></div><div><b>${dur(avgG)}</b><span>avg apart</span></div></div>
        ${five11 ? '<p style="margin:10px 0 0"><b>This matches 5-1-1.</b> Call your provider or hospital now and follow their advice.</p>' : ''}</div>`;
    }
    $('#c-sum', s).innerHTML = sum;
  };
  $('#c-btn', s).onclick = () => {
    const cur = list.find((c) => !c.e);
    if (cur) cur.e = Date.now(); else list.push({ s: Date.now() });
    list = list.slice(-80);
    saveC(list); draw();
  };
  $('#c-clear', s).onclick = async () => { if (await ask('Clear all timed contractions?', 'Clear')) { saveC([]); contractions(); } };
  t = setInterval(() => {
    const cur = list.find((c) => !c.e);
    const last = list[list.length - 1];
    $('#c-clock', s).textContent = cur ? dur((Date.now() - cur.s) / 1000) : last?.e ? `${dur((Date.now() - last.e) / 1000)} since last` : '0:00';
  }, 500);
  draw();
}

// ---------- kick counter ----------
const KK = 'bf.kicks';
function kicks() {
  let st; try { st = JSON.parse(localStorage.getItem(KK)); } catch {}
  let t = null;
  const s = sheet(`<h2>Kick counter</h2><p class="small muted">From about 28 weeks. Lie on your side at a time baby is usually active and tap for every kick, roll or flutter.</p>
    <div class="big-timer" id="k-count">0</div><p class="status" id="k-time"></p><button class="round" id="k-btn">Start</button>
    <div id="k-msg"></div><div id="k-hist"></div>
    <p class="disclaimer">Most babies reach 10 movements in under 2 hours. If baby is moving less than usual, call your provider right away — don’t wait.</p>`, { onClose: () => clearInterval(t) });
  const save = () => { try { localStorage.setItem(KK, JSON.stringify(st)); } catch {} };
  const hist = () => {
    const h = store.all('log').filter((e) => e.type === 'kicks').sort((a, b) => b.t - a.t).slice(0, 6);
    $('#k-hist', s).innerHTML = h.length ? `<h3>Recent sessions</h3><table class="t"><tbody>${h.map((e) => `<tr><td>${esc(new Date(e.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))} ${esc(fmtClock(e.t))}</td><td>${e.count} moves</td><td>${e.mins} min</td></tr>`).join('')}</tbody></table>` : '';
  };
  const draw = () => {
    $('#k-count', s).textContent = st ? st.n : 0;
    $('#k-btn', s).textContent = st ? 'Kick!' : 'Start';
    $('#k-btn', s).classList.toggle('on', !!st);
    if (st) {
      const m = (Date.now() - st.s) / 60000;
      $('#k-time', s).textContent = `${dur(m * 60)} so far`;
      $('#k-msg', s).innerHTML = m >= 120 && st.n < 10 ? `<div class="card alert"><b>Fewer than 10 movements in 2 hours.</b> Call your provider now.</div>` : '';
    } else $('#k-time', s).textContent = '';
  };
  $('#k-btn', s).onclick = () => {
    if (!st) st = { s: Date.now(), n: 0 };
    else {
      st.n++;
      if (st.n >= 10) {
        const mins = Math.max(1, Math.round((Date.now() - st.s) / 60000));
        store.put('log', { type: 'kicks', t: st.s, count: st.n, mins, kid: (kids().find((k) => k.dueDate && !k.birthDate) || activeKid())?.id });
        toast(`10 movements in ${mins} min — saved`);
        st = null; save(); draw(); hist(); return;
      }
    }
    save(); draw();
  };
  t = setInterval(draw, 1000);
  draw(); hist();
}

// ---------- checklists (shared) ----------
function checklist(key) {
  const L = CHECKLISTS[key] || ESSENTIALS[key];
  const s = sheet(`<h2>${esc(L.title)}</h2><div id="cl-body"></div>
    <div class="row gap" style="margin-top:12px"><input id="cl-new" placeholder="Add your own item" autocomplete="off"><button class="btn" id="cl-add">Add</button></div>
    <p class="small muted">Checked items show on both phones after you sync. Items you add get a Shop link — paste an Amazon link into an item to link that exact product.</p>${affiliateNote()}`);
  const draw = () => {
    const checks = new Set(store.all('checks').filter((c) => c.on).map((c) => c.id));
    const custom = store.all('custom').filter((c) => c.list === key);
    // [id, text, customId, shop url]
    const groups = [...L.groups.map(([g, items], gi) => [g, items.map((it, i) => Array.isArray(it) ? [`${key}.${gi}.${i}`, it[0], null, shopUrl(it[1])] : [`${key}.${gi}.${i}`, it, null, null])]),
      ...(custom.length ? [['Your items', custom.map((c) => { const sh = shopFor(c.text); return [`c.${c.id}`, sh ? sh.label : c.text, c.id, sh?.url]; })]] : [])];
    const total = groups.reduce((a, g) => a + g[1].length, 0);
    const done = groups.reduce((a, g) => a + g[1].filter(([id]) => checks.has(id)).length, 0);
    $('#cl-body', s).innerHTML = `<div class="small"><b>${done}</b> of ${total} done</div><div class="prog"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div>` +
      groups.map(([g, items]) => `<h3 style="margin-top:14px">${esc(g)}</h3><div class="checks">${items.map(([id, txt, cid, url]) => `<label class="${checks.has(id) ? 'done' : ''}"><input type="checkbox" data-c="${esc(id)}" ${checks.has(id) ? 'checked' : ''}><span>${esc(txt)}</span><span class="acts-r">${url ? shopLink(url) : ''}${cid ? `<button class="btn ghost small" data-rm="${esc(cid)}">Remove</button>` : ''}</span></label>`).join('')}</div>`).join('');
  };
  s.addEventListener('change', (e) => {
    const c = e.target.closest('[data-c]');
    if (c) { store.put('checks', { id: c.dataset.c, on: c.checked }); draw(); }
  });
  s.addEventListener('click', (e) => {
    const r = e.target.closest('[data-rm]');
    if (r) { e.preventDefault(); store.remove('custom', r.dataset.rm); draw(); }
  });
  $('#cl-add', s).onclick = () => {
    const v = $('#cl-new', s).value.trim();
    if (!v) return;
    store.put('custom', { list: key, text: v });
    $('#cl-new', s).value = '';
    draw();
  };
  draw();
}

// ---------- milestones (shared) ----------
function milestones() {
  const list = kids();
  let kid = activeKid();
  const s = sheet(`<h2>Milestones</h2>${list.length > 1 ? `<div class="seg" id="ms-kids">${list.map((k) => `<button class="chip ${k.id === kid?.id ? 'on' : ''}" data-k="${k.id}">${kidDot(k.color)}${esc(kidName(k, list))}</button>`).join('')}</div>` : ''}<p class="small muted">From the CDC’s checklists: what most babies do by each age. It’s not a test — bring questions to the pediatrician, and mention it if baby loses a skill.</p><div id="ms-body"></div>
    <p class="small"><a href="https://www.cdc.gov/act-early/" target="_blank" rel="noopener">More at CDC “Learn the Signs. Act Early.”</a></p>`);
  const draw = () => {
    const b = babyState(kid);
    const m = b.mode === 'born' ? ageMonths(b.ageDays) : -1;
    const pre = !kid || kid.id === FIRST ? 'ms' : `ms.${kid.id}`;
    const checks = new Set(store.all('checks').filter((c) => c.on).map((c) => c.id));
    $('#ms-body', s).innerHTML = MILESTONES.map(([mo, label, items]) => {
      const now = m >= 0 && m <= mo && !MILESTONES.some(([x]) => x < mo && m <= x);
      return `<details class="topic" ${now ? 'open' : ''}><summary>By ${esc(label)} ${now ? '<span class="tag">Now</span>' : ''}</summary><div class="in checks">${items.map((t, i) => {
        const id = `${pre}.${mo}.${i}`;
        return `<label class="${checks.has(id) ? 'done' : ''}"><input type="checkbox" data-c="${id}" ${checks.has(id) ? 'checked' : ''}><span>${esc(t)}</span></label>`;
      }).join('')}</div></details>`;
    }).join('');
  };
  s.addEventListener('change', (e) => {
    const c = e.target.closest('[data-c]');
    if (c) { store.put('checks', { id: c.dataset.c, on: c.checked }); c.closest('label').classList.toggle('done', c.checked); }
  });
  $('#ms-kids', s)?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    kid = store.get('kids', b.dataset.k);
    setActiveKid(kid.id);
    s.querySelectorAll('#ms-kids .chip').forEach((c) => c.classList.toggle('on', c === b));
    draw();
  });
  draw();
}

function sos() {
  const docs = store.all('places').filter((p) => p.phone && ['OB / Midwife', 'Pediatrician', 'Hospital', 'Urgent care'].includes(p.type));
  const tel = (n) => n.replace(/[^\d+]/g, '');
  const row = (l, n) => `<div class="item"><div class="body"><div class="title">${esc(l)}</div><div class="meta">${esc(n)}</div></div><a class="btn small" href="tel:${esc(tel(n))}">Call</a></div>`;
  sheet(`<h2>Emergency numbers</h2><div class="card alert small"><b>Life-threatening? Call 911.</b></div><div class="list">${EMERGENCY.map(([l, n]) => row(l, n)).join('')}${docs.map((p) => row(p.name, p.phone)).join('')}</div>
    ${docs.length ? '' : '<p class="small muted">Save your OB and pediatrician in Places and they show up here too.</p>'}`);
}
