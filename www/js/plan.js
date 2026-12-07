// Planning & family tools: It's time, baby names, mom's health, birth plan, to-dos, paperwork, babysitter card.
import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, ask, todayStr, addDays, fmtDate, parseDate, getPrefs, deviceId, localDateTimeValue, isNative } from './util.js';
import { kids, kidName, activeKid, babyState, setActiveKid } from './baby.js';
import { kidDot } from './kids.js';
import { BIRTH_PLAN, PAPERWORK, MOM_SYMPTOMS, MOM_URGENT } from './content.js';

const tel = (n) => String(n || '').replace(/[^\d+]/g, '');
const ROLES = ['Anyone', 'Mom', 'Dad', 'Partner', 'Grandparent', 'Caregiver'];

async function shareText(title, text) {
  try { if (navigator.share) { await navigator.share({ title, text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const B = window.CapBridge;
  if (isNative() && B?.Share) { try { await B.Share.share({ title, text, dialogTitle: title }); return; } catch {} }
  try { await navigator.clipboard.writeText(text); toast('Copied — paste it into a text or email'); } catch { toast('Could not share — press and hold to copy'); }
}

// ---------- It's time ----------
export function mapsDirections(p) {
  const dest = p.lat != null && p.lat !== '' ? `${p.lat},${p.lng}` : [p.name, p.address].filter(Boolean).join(', ');
  // No origin: Google Maps starts from the phone's current location.
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=driving`;
}
export async function itsTime() {
  const hospitals = store.all('places').filter((p) => p.type === 'Hospital');
  const f = store.family();
  let h = hospitals.find((x) => x.id === f.birthHospital) || hospitals[0];
  const obs = store.all('places').filter((p) => p.type === 'OB / Midwife' && p.phone);
  const people = store.all('people').filter((p) => p.phone);
  const msg = encodeURIComponent('Heading to the hospital — baby is on the way! I’ll keep you posted.');
  const s = sheet(`<h2>It’s time</h2>
    ${hospitals.length > 1 ? `<label class="f"><span>Hospital</span><select id="it-h">${hospitals.map((x) => `<option value="${esc(x.id)}" ${x.id === h.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}
    ${h ? `<a class="btn full big" id="it-go" href="${esc(mapsDirections(h))}" target="_blank" rel="noopener"><b>Directions</b><span>to ${esc(h.name)} from where you are</span></a>
      ${h.phone ? `<a class="btn alt full" style="margin-top:10px" href="tel:${esc(tel(h.phone))}">Call ${esc(h.name)}</a>` : ''}`
      : `<div class="card sun"><b>No hospital saved yet.</b><p class="small">Save it now so this button can open directions from wherever you are.</p><button class="btn" id="it-addh">Add the hospital</button></div>`}
    ${obs.map((o) => `<a class="btn ghost full" style="margin-top:10px" href="tel:${esc(tel(o.phone))}">Call ${esc(o.name)}</a>`).join('')}
    <div class="grid2" style="margin-top:12px"><button class="btn soft" data-tool="contractions">Contraction timer</button><button class="btn soft" data-tool="bag">Hospital bag</button></div>
    ${people.length ? `<h3 style="margin-top:16px">Let people know</h3><div class="list">${people.map((p) => `<div class="item"><div class="body"><div class="title">${esc(p.name)}</div><div class="meta">${esc(p.relation || '')}</div></div><a class="btn small" href="sms:${esc(tel(p.phone))}?body=${msg}">Text</a></div>`).join('')}</div>` : ''}
    <p class="disclaimer">Bright red bleeding, a constant severe pain, or baby moving less: go now or call 911. Don’t drive yourself while in strong labor.</p>`);
  $('#it-h', s)?.addEventListener('change', (e) => { store.setFamily({ birthHospital: e.target.value }); itsTime(); });
  $('#it-addh', s)?.addEventListener('click', async () => { const pl = await import('./places.js'); pl.editPlace({ type: 'Hospital' }); });
  s.querySelectorAll('[data-tool]').forEach((b) => b.onclick = async () => (await import('./tools.js')).open(b.dataset.tool));
}

// ---------- Baby names ----------
export function names() {
  let filter = 'all';
  const me = deviceId();
  const s = sheet(`<h2>Baby names</h2><p class="small muted">Both of you add names and rate them. Favorites rise to the top after you sync.</p>
    <div class="row gap"><input id="nm-new" placeholder="Add a name" autocomplete="off" autocapitalize="words"><select id="nm-g" style="max-width:110px"><option value="either">Either</option><option value="boy">Boy</option><option value="girl">Girl</option></select><button class="btn" id="nm-add">Add</button></div>
    <div class="seg" id="nm-f" style="margin-top:12px">${[['all', 'All'], ['boy', 'Boy'], ['girl', 'Girl'], ['unrated', 'I haven’t rated']].map(([v, t]) => `<button class="chip ${v === 'all' ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>
    <div id="nm-list"></div>`);
  const draw = () => {
    const votes = store.all('votes');
    let list = store.all('names').map((n) => {
      const vs = votes.filter((v) => v.n === n.id && v.s);
      const mine = votes.find((v) => v.id === `${n.id}~${me}`);
      return { ...n, vs, mine: mine?.s || 0, avg: vs.length ? vs.reduce((a, v) => a + v.s, 0) / vs.length : 0 };
    });
    if (filter === 'boy' || filter === 'girl') list = list.filter((n) => n.g === filter || n.g === 'either');
    if (filter === 'unrated') list = list.filter((n) => !n.mine);
    list.sort((a, b) => b.avg - a.avg || a.name.localeCompare(b.name));
    $('#nm-list', s).innerHTML = list.length ? `<div class="list">${list.map((n) => `<div class="item" data-id="${esc(n.id)}"><div class="body">
        <div class="row between gap"><div class="title">${esc(n.name)} <span class="tag ${n.g === 'boy' ? 'sky' : ''}">${n.g === 'either' ? 'Either' : n.g === 'boy' ? 'Boy' : 'Girl'}</span></div><button class="btn ghost small" data-del>Remove</button></div>
        <div class="stars" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map((k) => `<button data-star="${k}" class="${k <= n.mine ? 'on' : ''}" aria-label="${k} star${k > 1 ? 's' : ''}">★</button>`).join('')}</div>
        <div class="meta">${n.vs.length ? n.vs.map((v) => `${esc(v.by || 'Someone')} ${'★'.repeat(v.s)}`).join(' · ') : 'Not rated yet'}</div></div></div>`).join('')}</div>`
      : `<div class="empty">No names yet.</div>`;
  };
  s.addEventListener('click', async (e) => {
    const row = e.target.closest('[data-id]');
    const st = e.target.closest('[data-star]');
    if (st && row) { const id = row.dataset.id; store.put('votes', { id: `${id}~${me}`, n: id, s: Number(st.dataset.star) }); draw(); }
    if (e.target.closest('[data-del]') && row) {
      const n = store.get('names', row.dataset.id);
      if (await ask(`Remove ${n.name} from the list on both phones?`, 'Remove')) { store.remove('names', n.id); names(); }
    }
  });
  $('#nm-f', s).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; filter = b.dataset.v; s.querySelectorAll('#nm-f .chip').forEach((c) => c.classList.toggle('on', c === b)); draw(); };
  const add = () => {
    const v = $('#nm-new', s).value.trim().replace(/\s+/g, ' ');
    if (!v) return;
    if (store.all('names').some((n) => n.name.toLowerCase() === v.toLowerCase())) return toast('Already on the list');
    store.put('names', { name: v, g: $('#nm-g', s).value });
    $('#nm-new', s).value = '';
    draw();
  };
  $('#nm-add', s).onclick = add;
  $('#nm-new', s).onkeydown = (e) => { if (e.key === 'Enter') add(); };
  draw();
}

// ---------- Mom's health ----------
export function momHealth() {
  const s = sheet(`<h2>Mom’s health</h2><p class="small muted">Blood pressure, weight, symptoms and mood — during pregnancy and after birth. Bring it to appointments.</p>
    <div class="card flat">
      <div class="grid3"><label class="f"><span>Top (systolic)</span><input type="number" inputmode="numeric" id="mh-sys" placeholder="120"></label>
      <label class="f"><span>Bottom (diastolic)</span><input type="number" inputmode="numeric" id="mh-dia" placeholder="80"></label>
      <label class="f"><span>Weight (lb)</span><input type="number" inputmode="decimal" step="0.1" id="mh-wt"></label></div>
      <label class="f"><span>Symptoms</span></label><div class="seg wrap-seg" id="mh-sym" style="margin-top:-6px">${MOM_SYMPTOMS.map((x) => `<button type="button" class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <label class="f"><span>Mood</span></label><div class="seg" id="mh-mood" style="margin-top:-6px">${[['1', 'Very low'], ['2', 'Low'], ['3', 'Okay'], ['4', 'Good'], ['5', 'Great']].map(([v, t]) => `<button type="button" class="chip" data-v="${v}">${t}</button>`).join('')}</div>
      <label class="f"><span>When</span><input type="datetime-local" id="mh-t" value="${localDateTimeValue()}"></label>
      <label class="f"><span>Note</span><input id="mh-note" autocomplete="off"></label>
      <button class="btn full" id="mh-save">Save</button></div>
    <div id="mh-list"></div>`);
  const sym = new Set();
  let mood = 0;
  $('#mh-sym', s).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; sym.has(v) ? sym.delete(v) : sym.add(v); b.classList.toggle('on', sym.has(v)); };
  $('#mh-mood', s).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; mood = Number(b.dataset.v); s.querySelectorAll('#mh-mood .chip').forEach((c) => c.classList.toggle('on', c === b)); };
  const draw = () => {
    const list = store.all('momlog').sort((a, b) => b.t - a.t).slice(0, 30);
    $('#mh-list', s).innerHTML = list.length ? `<h3 style="margin-top:14px">History</h3><div class="list">${list.map((e) => {
      const lvl = bpLevel(e.sys, e.dia);
      return `<div class="item" data-id="${esc(e.id)}"><div class="body"><div class="title">${e.sys && e.dia ? `${e.sys}/${e.dia}` : ''}${e.wt ? `${e.sys ? ' · ' : ''}${e.wt} lb` : ''}${!e.sys && !e.wt ? 'Check-in' : ''} ${lvl === 2 ? '<span class="tag" style="background:var(--danger-soft)">Severe range</span>' : lvl === 1 ? '<span class="tag">High</span>' : ''}</div>
        <div class="meta">${esc(new Date(e.t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}${e.mood ? ' · mood ' + ['', 'very low', 'low', 'okay', 'good', 'great'][e.mood] : ''}${e.by ? ' · ' + esc(e.by) : ''}</div>
        ${e.sym?.length ? `<div class="small">${e.sym.map(esc).join(', ')}</div>` : ''}${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ''}</div><button class="btn ghost small" data-del>Delete</button></div>`;
    }).join('')}</div>` : '';
  };
  s.addEventListener('click', (e) => { const d = e.target.closest('[data-del]'); if (d) { store.remove('momlog', d.closest('[data-id]').dataset.id); draw(); } });
  $('#mh-save', s).onclick = () => {
    const num = (id) => { const v = $(id, s).value; return v === '' ? '' : Number(v); };
    const e = { t: new Date($('#mh-t', s).value || Date.now()).getTime() || Date.now(), sys: num('#mh-sys'), dia: num('#mh-dia'), wt: num('#mh-wt'), sym: [...sym], mood, note: $('#mh-note', s).value.trim() };
    if (!e.sys && !e.dia && !e.wt && !e.sym.length && !e.mood && !e.note) return toast('Add something to save');
    if ((e.sys && !e.dia) || (!e.sys && e.dia)) return toast('Enter both blood pressure numbers');
    store.put('momlog', e);
    const lvl = bpLevel(e.sys, e.dia);
    const urgent = e.sym.filter((x) => MOM_URGENT.has(x));
    if (lvl === 2 || urgent.length) warnMom(lvl, urgent, e.mood);
    else if (lvl === 1) warnMom(1, [], e.mood);
    else if (e.mood && e.mood <= 2) warnMom(0, [], e.mood);
    else { toast('Saved'); momHealth(); }
  };
  draw();
}
function bpLevel(sys, dia) {
  if (!sys || !dia) return 0;
  if (sys >= 160 || dia >= 110) return 2; // severe range
  if (sys >= 140 || dia >= 90) return 1;
  return 0;
}
function warnMom(lvl, urgent, mood) {
  const obs = store.all('places').filter((p) => (p.type === 'OB / Midwife' || p.type === 'Hospital') && p.phone);
  sheet(`<div class="card ${lvl || urgent.length ? 'alert' : 'sun'}">
    ${lvl === 2 || urgent.length ? `<h2>Get care now</h2><p>${lvl === 2 ? 'A blood pressure of 160/110 or higher is in the severe range.' : ''} ${urgent.length ? `These can be warning signs: ${urgent.map(esc).join(', ')}.` : ''} Call your doctor or midwife right away or go to the hospital — during pregnancy and in the weeks after birth.</p><p><b>Call 911</b> for chest pain, trouble breathing, a seizure, or thoughts of harming yourself or the baby.</p>`
      : lvl === 1 ? `<h2>Call your provider today</h2><p>140/90 or higher is high for pregnancy and after birth. Rest 5 minutes and recheck, and call your doctor or midwife today — sooner if you have a headache, vision changes or swelling.</p>` : ''}
    ${mood && mood <= 2 ? `<p>${lvl || urgent.length ? '' : '<b>Thanks for checking in.</b> '}Feeling low for more than two weeks, or feeling overwhelmed, is common and treatable — tell your doctor. National Maternal Mental Health Hotline: call or text <a href="tel:18338526262">1-833-852-6262</a> (free, 24/7). In crisis, call or text <a href="tel:988">988</a>.</p>` : ''}</div>
    <div class="list">${obs.map((o) => `<a class="btn full" href="tel:${esc(tel(o.phone))}">Call ${esc(o.name)}</a>`).join('')}${lvl === 2 || urgent.length ? '<a class="btn danger full" href="tel:911">Call 911</a>' : ''}</div>`);
}

// ---------- Birth plan ----------
export function birthPlan() {
  const cur = store.get('birthplan', 'main') || { sel: {} };
  const sel = cur.sel || {};
  const hospitals = store.all('places').filter((p) => p.type === 'Hospital');
  const key = (si, qi) => `${si}.${qi}`;
  const s = sheet(`<h2>Birth plan</h2><p class="small muted">Your wishes on one page for the care team. Keep it short and flexible — plans can change for safety, and that’s okay. Go over it with your provider.</p>
    <label class="f"><span>Support people</span><input id="bp-sup" value="${esc(cur.support || '')}" placeholder="e.g. partner, doula" autocomplete="off"></label>
    <label class="f"><span>Hospital or birth center</span><input id="bp-hosp" value="${esc(cur.hospital || hospitals[0]?.name || '')}" autocomplete="off"></label>
    ${BIRTH_PLAN.map(([sec, qs], si) => `<h3 style="margin-top:14px">${esc(sec)}</h3>${qs.map(([q, opts], qi) => `${q ? `<div class="small" style="font-weight:700;margin:6px 0 4px">${esc(q)}</div>` : ''}<div class="seg wrap-seg" data-k="${key(si, qi)}">${opts.map((o) => `<button type="button" class="chip ${(sel[key(si, qi)] || []).includes(o) ? 'on' : ''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`).join('')}`).join('')}
    <label class="f" style="margin-top:12px"><span>Anything else</span><textarea id="bp-notes" placeholder="Allergies, fears, cultural or religious wishes, a name you’ll use for baby…">${esc(cur.notes || '')}</textarea></label>
    <div class="row gap wrap"><button class="btn" id="bp-save">Save</button><button class="btn alt" id="bp-share">Share or print</button></div>`);
  s.addEventListener('click', (e) => {
    const b = e.target.closest('[data-o]');
    if (!b) return;
    const k = b.closest('[data-k]').dataset.k;
    const arr = new Set(sel[k] || []);
    arr.has(b.dataset.o) ? arr.delete(b.dataset.o) : arr.add(b.dataset.o);
    sel[k] = [...arr];
    b.classList.toggle('on');
  });
  const collect = () => ({ id: 'main', sel, support: $('#bp-sup', s).value.trim(), hospital: $('#bp-hosp', s).value.trim(), notes: $('#bp-notes', s).value.trim() });
  $('#bp-save', s).onclick = () => { store.put('birthplan', collect()); toast('Birth plan saved'); };
  $('#bp-share', s).onclick = () => {
    const p = collect();
    store.put('birthplan', p);
    const k = activeKid();
    let t = `BIRTH PLAN${k?.dueDate ? ` — due ${fmtDate(k.dueDate, { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}\n`;
    if (p.hospital) t += `Hospital: ${p.hospital}\n`;
    if (p.support) t += `Support people: ${p.support}\n`;
    BIRTH_PLAN.forEach(([sec, qs], si) => {
      const lines = qs.map(([q], qi) => (sel[key(si, qi)] || []).length ? `• ${q ? q + ': ' : ''}${sel[key(si, qi)].join(', ')}` : '').filter(Boolean);
      if (lines.length) t += `\n${sec.toUpperCase()}\n${lines.join('\n')}\n`;
    });
    if (p.notes) t += `\nOTHER WISHES\n${p.notes}\n`;
    t += '\nWe understand plans may change for the safety of mom and baby. Thank you for caring for us!';
    shareText('Birth plan', t);
  };
}

// ---------- To-dos ----------
export function todos() {
  let view = 'mine';
  const role = getPrefs().role || '';
  const s = sheet(`<h2>To-dos</h2><p class="small muted">Split the jobs. Shared with the other phone after you sync.</p>
    <input id="td-text" placeholder="e.g. Install car seat" autocomplete="off">
    <div class="grid2" style="margin-top:8px"><select id="td-who">${ROLES.map((r) => `<option ${r === 'Anyone' ? 'selected' : ''}>${r}</option>`).join('')}</select><input type="date" id="td-due" aria-label="Due date (optional)"></div>
    <button class="btn full" id="td-add" style="margin-top:8px">Add</button>
    <div class="seg" id="td-v" style="margin-top:14px">${[['mine', role ? `Mine (${role})` : 'Mine'], ['all', 'Everyone'], ['done', 'Done']].map(([v, t]) => `<button class="chip ${v === view ? 'on' : ''}" data-v="${v}">${esc(t)}</button>`).join('')}</div>
    <div id="td-list"></div>`);
  const draw = () => {
    let list = store.all('todos');
    if (view === 'done') list = list.filter((t) => t.done).sort((a, b) => b._u - a._u);
    else {
      list = list.filter((t) => !t.done && (view === 'all' || t.who === 'Anyone' || !t.who || t.who === role));
      list.sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a._u - b._u);
    }
    const t = todayStr();
    $('#td-list', s).innerHTML = list.length ? `<div class="checks">${list.map((x) => `<label class="${x.done ? 'done' : ''}" data-id="${esc(x.id)}"><input type="checkbox" ${x.done ? 'checked' : ''} data-done><span>${esc(x.text)}<br><span class="hint">${esc(x.who || 'Anyone')}${x.due ? ` · ${x.due < t && !x.done ? 'overdue — ' : 'by '}${esc(fmtDate(x.due))}` : ''}${x.by ? ` · added by ${esc(x.by)}` : ''}</span></span><span class="acts-r"><button class="btn ghost small" data-del>Delete</button></span></label>`).join('')}</div>` : `<div class="empty">${view === 'done' ? 'Nothing done yet.' : 'All clear.'}</div>`;
  };
  s.addEventListener('change', (e) => { const c = e.target.closest('[data-done]'); if (!c) return; const x = store.get('todos', c.closest('[data-id]').dataset.id); store.put('todos', { ...x, done: c.checked }); setTimeout(draw, 250); });
  s.addEventListener('click', (e) => { const d = e.target.closest('[data-del]'); if (!d) return; e.preventDefault(); store.remove('todos', d.closest('[data-id]').dataset.id); draw(); });
  $('#td-v', s).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; view = b.dataset.v; s.querySelectorAll('#td-v .chip').forEach((c) => c.classList.toggle('on', c === b)); draw(); };
  $('#td-add', s).onclick = () => {
    const text = $('#td-text', s).value.trim();
    if (!text) return toast('Write the to-do first');
    store.put('todos', { text, who: $('#td-who', s).value, due: $('#td-due', s).value, done: false });
    $('#td-text', s).value = ''; $('#td-due', s).value = '';
    draw();
  };
  draw();
}
export function todoCardHtml() {
  const role = getPrefs().role || '';
  const list = store.all('todos').filter((t) => !t.done && (t.who === 'Anyone' || !t.who || t.who === role)).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  if (!list.length) return '';
  const t = todayStr();
  return `<div class="card flat" id="t-todos"><div class="row between gap"><h3 style="margin:0">To-dos${role ? ' for you' : ''}</h3><button class="btn ghost small" data-open-todos>All</button></div>
    <div class="checks">${list.slice(0, 3).map((x) => `<label data-id="${esc(x.id)}"><input type="checkbox" data-done><span>${esc(x.text)}${x.due ? `<br><span class="hint">${x.due < t ? 'overdue — ' : 'by '}${esc(fmtDate(x.due))}</span>` : ''}</span></label>`).join('')}</div>
    ${list.length > 3 ? `<p class="small muted">+${list.length - 3} more</p>` : ''}</div>`;
}
export function bindTodoCard(el) {
  const c = $('#t-todos', el);
  if (!c) return;
  c.addEventListener('change', (e) => { const i = e.target.closest('[data-done]'); if (!i) return; const x = store.get('todos', i.closest('[data-id]').dataset.id); setTimeout(() => store.put('todos', { ...x, done: true }), 250); });
  $('[data-open-todos]', c).onclick = todos;
}

// ---------- Paperwork ----------
export function paperwork() {
  const list = kids().filter((k) => k.birthDate || k.dueDate);
  let kid = list.find((k) => k.id === activeKid()?.id) || list[0];
  const s = sheet(`<h2>After-birth paperwork</h2>
    ${list.length > 1 ? `<div class="seg" id="pw-k">${list.map((k) => `<button class="chip ${k.id === kid?.id ? 'on' : ''}" data-k="${esc(k.id)}">${kidDot(k.color)}${esc(kidName(k))}</button>`).join('')}</div>` : ''}
    <div id="pw-body"></div><p class="disclaimer">Deadlines vary by employer, insurance plan and state — check yours. Not legal advice.</p>`);
  const draw = () => {
    const base = kid?.birthDate || kid?.dueDate;
    const checks = new Set(store.all('checks').filter((c) => c.on).map((c) => c.id));
    const t = todayStr();
    $('#pw-body', s).innerHTML = `${kid && !kid.birthDate ? '<p class="small">Dates below are estimated from the due date and update when baby is born.</p>' : ''}<div class="checks">${PAPERWORK.map(([txt, d, note], i) => {
      const id = `pw.${kid?.id || 'x'}.${i}`, done = checks.has(id);
      const due = base && d != null ? addDays(base, d) : null;
      return `<label class="${done ? 'done' : ''}"><input type="checkbox" data-c="${esc(id)}" ${done ? 'checked' : ''}><span>${esc(txt)}${due ? `<br><span class="hint" ${!done && due < t ? 'style="color:var(--danger)"' : ''}>${!done && due < t ? 'Overdue — was due ' : 'By '}${esc(fmtDate(due))}</span>` : ''}${note ? `<br><span class="hint">${esc(note)}</span>` : ''}</span></label>`;
    }).join('')}</div>`;
  };
  s.addEventListener('change', (e) => { const c = e.target.closest('[data-c]'); if (c) { store.put('checks', { id: c.dataset.c, on: c.checked }); draw(); } });
  $('#pw-k', s)?.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; kid = store.get('kids', b.dataset.k); s.querySelectorAll('#pw-k .chip').forEach((c) => c.classList.toggle('on', c === b)); draw(); });
  draw();
}

// ---------- Babysitter card ----------
export function sitterCard() {
  const list = kids();
  let kid = activeKid();
  const s = sheet(`<h2>Babysitter card</h2><p class="small muted">Everything a sitter, grandparent or daycare needs on one page. Fill it in once, then share it.</p>
    ${list.length > 1 ? `<div class="seg" id="sc-k">${list.map((k) => `<button class="chip ${k.id === kid?.id ? 'on' : ''}" data-k="${esc(k.id)}">${kidDot(k.color)}${esc(kidName(k, list))}</button>`).join('')}</div>` : ''}
    <div id="sc-body"></div>`);
  const draw = () => {
    const f = store.family().sitter || {};
    const k = kid || {};
    const field = (id, label, val, ph, area) => `<label class="f"><span>${label}</span>${area ? `<textarea id="${id}" placeholder="${esc(ph)}">${esc(val || '')}</textarea>` : `<input id="${id}" value="${esc(val || '')}" placeholder="${esc(ph)}" autocomplete="off">`}</label>`;
    $('#sc-body', s).innerHTML = `${kid ? `<h3>${esc(kidName(kid, list))}</h3>
      ${field('sc-all', 'Allergies', k.allergies, 'None known', false)}
      ${field('sc-med', 'Medicines & health notes', k.healthNotes, 'e.g. vitamin D drop in the morning', true)}
      ${field('sc-rout', 'Routine (feeds, naps, bedtime)', k.routine, 'e.g. 4 oz bottle every 3 hours; naps 9:30 and 1:00; bed at 7', true)}
      ${field('sc-comf', 'What soothes them', k.comfort, 'e.g. white noise, rocking, the blue pacifier', true)}` : ''}
      <h3 style="margin-top:12px">For every child</h3>
      ${field('sc-parents', 'Parents’ phone numbers', f.parents, 'Mom 555-…, Dad 555-…', true)}
      ${field('sc-addr', 'Home address (for 911)', f.address, '', false)}
      ${field('sc-house', 'House notes', f.house, 'Wi-Fi, where the first-aid kit is, bedtime rules…', true)}
      <div class="row gap wrap"><button class="btn" id="sc-save">Save</button><button class="btn alt" id="sc-share">Share card</button></div>`;
    $('#sc-save', s).onclick = () => { save(); toast('Saved'); };
    $('#sc-share', s).onclick = () => { save(); shareText('Babysitter card', cardText()); };
  };
  const v = (id) => $(id, s)?.value.trim() || '';
  const save = () => {
    if (kid) { kid = { ...store.get('kids', kid.id), allergies: v('#sc-all'), healthNotes: v('#sc-med'), routine: v('#sc-rout'), comfort: v('#sc-comf') }; store.put('kids', kid); }
    store.setFamily({ sitter: { parents: v('#sc-parents'), address: v('#sc-addr'), house: v('#sc-house') } });
  };
  const cardText = () => {
    const f = store.family().sitter || {};
    const docs = store.all('places').filter((p) => p.phone && ['Pediatrician', 'Hospital', 'Urgent care'].includes(p.type));
    const fam = store.all('people').filter((p) => p.phone);
    let t = 'BABYSITTER CARD\n\nEMERGENCY: call 911\nPoison Control: 1-800-222-1222\n';
    if (f.address) t += `Home address: ${f.address}\n`;
    if (f.parents) t += `Parents: ${f.parents}\n`;
    for (const k of kids()) {
      const b = babyState(k);
      if (b.mode !== 'born') continue;
      t += `\n${kidName(k).toUpperCase()} (${b.ageDays < 730 ? Math.floor(b.ageDays / 30.44) + ' months' : Math.floor(b.ageDays / 365.25) + ' years'} old)\n`;
      t += `Allergies: ${k.allergies || 'None known'}\n`;
      if (k.healthNotes) t += `Health: ${k.healthNotes}\n`;
      if (k.routine) t += `Routine: ${k.routine}\n`;
      if (k.comfort) t += `Soothing: ${k.comfort}\n`;
    }
    if (docs.length) t += `\nDOCTORS\n${docs.map((d) => `${d.name}: ${d.phone}`).join('\n')}\n`;
    if (fam.length) t += `\nOTHER CONTACTS\n${fam.map((d) => `${d.name}${d.relation ? ' (' + d.relation + ')' : ''}: ${d.phone}`).join('\n')}\n`;
    if (f.house) t += `\nHOUSE NOTES\n${f.house}\n`;
    t += '\nSafe sleep: baby sleeps alone, on the back, in the crib — no blankets or pillows. Never shake a baby.';
    return t;
  };
  $('#sc-k', s)?.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; save(); kid = store.get('kids', b.dataset.k); s.querySelectorAll('#sc-k .chip').forEach((c) => c.classList.toggle('on', c === b)); draw(); });
  draw();
}
