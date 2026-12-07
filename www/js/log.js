import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, ask, todayStr, ago, fmtClock, dur, localDateTimeValue, parseDate } from './util.js';
import { babyState, kids, kidName, kidOf, activeKid } from './baby.js';
import { switcherHtml, bindSwitcher, kidDot } from './kids.js';
import { afterFeed, afterMed } from './remind.js';

const C = 'log';
let days = 3;
let tick = null;
let showAll = false; // Log tab: everyone vs. the chosen child

const TYPES = {
  feed: { label: 'Feed', icon: '🍼' },
  diaper: { label: 'Diaper', icon: '🧷' },
  sleep: { label: 'Sleep', icon: '🌙' },
  pump: { label: 'Pump', icon: '🥛' },
  med: { label: 'Medicine', icon: '💊' },
  temp: { label: 'Temp', icon: '🌡️' },
  growth: { label: 'Growth', icon: '📏' },
  note: { label: 'Note', icon: '📝' },
};

const dayKey = (ms) => todayStr(new Date(ms));
const known = () => new Set(kids().map((k) => k.id));
// kid = a child id, or '*' for every (existing) child
const entries = (kid = activeKid()?.id) => {
  const ids = known();
  return store.all(C).filter((e) => (kid === '*' ? ids.has(kidOf(e)) || !ids.size : kidOf(e) === kid || (!ids.size))).sort((a, b) => b.t - a.t);
};
const isRunning = (e) => (e.type === 'sleep' || (e.type === 'feed' && e.kind === 'breast' && e.timer)) && !e.end;
const running = (kid = '*') => entries(kid).filter(isRunning);
const multi = () => kids().length > 1;
const nameOf = (e) => { const list = kids(); const k = list.find((x) => x.id === kidOf(e)); return k ? kidName(k, list) : ''; };

export function cleanup() { clearInterval(tick); tick = null; }

function describe(e) {
  switch (e.type) {
    case 'feed':
      if (e.kind === 'bottle') return `Bottle ${e.oz ? e.oz + ' oz' : ''} ${e.milk ? '· ' + e.milk : ''}`;
      if (e.kind === 'solid') return `Solids${e.what ? ' · ' + e.what : ''}`;
      return `Breast${e.side ? ' · ' + e.side : ''}${e.end ? ' · ' + Math.round((e.end - e.t) / 60000) + ' min' : e.mins ? ' · ' + e.mins + ' min' : ' · in progress'}`;
    case 'diaper': return { wet: 'Wet diaper', dirty: 'Dirty diaper', both: 'Wet + dirty diaper', dry: 'Dry diaper' }[e.kind] || 'Diaper';
    case 'sleep': return e.end ? `Slept ${dur((e.end - e.t) / 1000)}` : 'Sleeping…';
    case 'pump': return `Pumped ${e.oz ? e.oz + ' oz' : ''}${e.side ? ' · ' + e.side : ''}`;
    case 'med': return `${e.name || 'Medicine'}${e.dose ? ' · ' + e.dose : ''}`;
    case 'temp': return `Temperature ${e.temp ? e.temp + '°F' : ''}${e.method ? ' · ' + e.method : ''}`;
    case 'growth': return `Growth${e.lb || e.oz ? ` · ${e.lb || 0} lb ${e.oz || 0} oz` : ''}${e.inches ? ` · ${e.inches} in` : ''}`;
    case 'kicks': return `Kick count: ${e.count} in ${e.mins} min`;
    default: return e.text || 'Note';
  }
}

function todayStats(kid) {
  const t = todayStr();
  const today = entries(kid).filter((e) => dayKey(e.t) === t);
  const feeds = today.filter((e) => e.type === 'feed').length;
  const wet = today.filter((e) => e.type === 'diaper' && (e.kind === 'wet' || e.kind === 'both')).length;
  const dirty = today.filter((e) => e.type === 'diaper' && (e.kind === 'dirty' || e.kind === 'both')).length;
  const sleepMs = today.filter((e) => e.type === 'sleep').reduce((s, e) => s + ((e.end || Date.now()) - e.t), 0);
  return { feeds, wet, dirty, sleep: sleepMs };
}

// Medicines given with "hours between doses": show when the next dose is allowed (for 24 h).
function medHtml(kid = '*') {
  const latest = {};
  for (const e of entries(kid)) if (e.type === 'med' && e.every && e.t > Date.now() - 864e5) { const k = kidOf(e) + '|' + (e.name || '').toLowerCase(); if (!latest[k]) latest[k] = e; }
  return Object.values(latest).map((e) => {
    const next = e.t + e.every * 3600000;
    const ok = next <= Date.now();
    return `<div class="card ${ok ? 'flat' : 'sun'} running"><div><b>${multi() ? esc(nameOf(e)) + ': ' : ''}${esc(e.name)}</b><div class="small">Last given ${esc(fmtClock(e.t))}${e.dose ? ' · ' + esc(e.dose) : ''}</div></div><div class="small" style="text-align:right;font-weight:700">${ok ? 'Next dose allowed now<br><span class="hint">only if needed</span>' : `Next dose after<br>${esc(fmtClock(next))}`}</div></div>`;
  }).join('');
}

function runningHtml(kid = '*') {
  return medHtml(kid) + running(kid).map((e) => `<div class="card sky running" data-id="${esc(e.id)}"><div><b>${multi() ? esc(nameOf(e)) + ': ' : ''}${e.type === 'sleep' ? 'Sleeping' : 'Feeding' + (e.side ? ' · ' + esc(e.side) : '')}</b><div class="small">since ${esc(fmtClock(e.t))}</div></div><div class="t" data-since="${e.t}">${dur((Date.now() - e.t) / 1000)}</div><button class="btn" data-stop>${e.type === 'sleep' ? 'Woke up' : 'Stop'}</button></div>`).join('');
}

function quickHtml() {
  return `<div class="quick">${Object.entries(TYPES).map(([k, v]) => `<button data-q="${k}"><b>${v.icon}</b>${v.label}</button>`).join('')}</div>`;
}

function startTicker(root) {
  cleanup();
  tick = setInterval(() => {
    root.querySelectorAll('[data-since]').forEach((x) => (x.textContent = dur((Date.now() - Number(x.dataset.since)) / 1000)));
  }, 1000);
}

function wire(root) {
  root.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (q) return quick(q.dataset.q);
    const stop = e.target.closest('[data-stop]');
    if (stop) { const en = store.get(C, stop.closest('[data-id]').dataset.id); store.put(C, { ...en, end: Date.now() }); return; }
    const ed = e.target.closest('[data-le]');
    if (ed) edit(store.get(C, ed.dataset.le));
  });
  startTicker(root);
}

// Card for Today (baby mode)
export function summaryCard() {
  const k = activeKid();
  const s = todayStats(k?.id);
  const lastFeed = entries(k?.id).find((e) => e.type === 'feed');
  const lastDiaper = entries(k?.id).find((e) => e.type === 'diaper');
  return `<div id="t-log">${runningHtml('*')}<div class="card"><div class="row between gap"><h3 style="margin:0">${multi() ? esc(kidName(k)) + ' today' : 'Today'}</h3><a href="#log" class="small">Full log</a></div>
    <p class="small muted">${lastFeed ? `Last feed ${esc(ago(lastFeed.t))}` : 'No feeds logged'} · ${lastDiaper ? `last diaper ${esc(ago(lastDiaper.t))}` : 'no diapers logged'}</p>
    <div class="stats"><div><b>${s.feeds}</b><span>feeds</span></div><div><b>${s.wet}</b><span>wet</span></div><div><b>${s.dirty}</b><span>dirty</span></div><div><b>${(s.sleep / 3600000).toFixed(1)}</b><span>hrs sleep</span></div></div>
    <div style="margin-top:12px">${quickHtml()}</div></div></div>`;
}
export function bindSummary(el) { const r = $('#t-log', el); if (r) wire(r); }

const statsHtml = (s, label = 'feeds today') => `<div class="stats"><div><b>${s.feeds}</b><span>${label}</span></div><div><b>${s.wet}</b><span>wet</span></div><div><b>${s.dirty}</b><span>dirty</span></div><div><b>${(s.sleep / 3600000).toFixed(1)}</b><span>hrs sleep</span></div></div>`;

export function render(el) {
  const b = babyState();
  const list = kids();
  const all_ = showAll && list.length > 1;
  const kid = all_ ? '*' : activeKid()?.id;
  const all = entries(kid);
  const cutoff = Date.now() - days * 86400000;
  const shown = all.filter((e) => e.t >= cutoff);
  const groups = {};
  for (const e of shown) (groups[dayKey(e.t)] ||= []).push(e);
  el.innerHTML = `<h1>${list.length > 1 ? 'Log' : 'Baby log'}</h1>
    ${switcherHtml({ withAll: true, allOn: all_ })}
    ${b.mode !== 'born' && !all_ ? `<p class="muted">Track feeds, diapers and sleep once baby is here — both phones see the same log after a sync. Pediatricians often ask how many feeds and wet diapers baby has had.</p>` : ''}
    ${runningHtml(kid)}
    ${all_ ? `<p class="small muted">Pick a child above to log for them.</p>${list.map((k) => `<div class="day-h">${kidDot(k.color)}${esc(kidName(k, list))}</div>${statsHtml(todayStats(k.id))}`).join('')}`
      : `${quickHtml()}<div style="margin-top:12px">${statsHtml(todayStats(kid))}</div>`}
    ${Object.keys(groups).length ? Object.entries(groups).map(([d, list]) => `<div class="day-h">${d === todayStr() ? 'Today' : esc(parseDate(d).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }))}</div>
      <div class="list">${list.map((e) => `<button class="item" style="text-align:left;cursor:pointer;width:100%" data-le="${esc(e.id)}"><div class="when"><small>${esc(TYPES[e.type]?.icon || '•')}</small>${esc(fmtClock(e.t).replace(/\s?[AP]M$/i, ''))}<small>${esc(fmtClock(e.t).match(/[AP]M$/i)?.[0] || '')}</small></div><div class="body"><div class="title">${esc(describe(e))}</div><div class="meta">${all_ ? kidDot(list.find((k) => k.id === kidOf(e))?.color) : ''}${[all_ ? nameOf(e) : '', e.note, e.by].filter(Boolean).map(esc).join(' · ')}</div></div></button>`).join('')}</div>`).join('') : `<div class="empty">Nothing logged in the last ${days} days.</div>`}
    ${all.length > shown.length ? `<button class="btn ghost full" id="l-more" style="margin-top:12px">Show older</button>` : ''}`;
  const w = wrap(el);
  wire(w);
  bindSwitcher(w, (id) => { showAll = id === '*'; render(el); });
  $('#l-more', el)?.addEventListener('click', () => { days += 7; render(el); });
}
// bind on a fresh inner wrapper so re-renders never stack listeners on #view
function wrap(el) {
  const w = document.createElement('div');
  while (el.firstChild) w.appendChild(el.firstChild);
  el.appendChild(w);
  return w;
}

function timeField(ms) {
  return `<label class="f"><span>When</span><input type="datetime-local" id="l-t" value="${localDateTimeValue(ms)}"></label>`;
}
function readTime(s) {
  const v = $('#l-t', s)?.value;
  const t = v ? new Date(v).getTime() : Date.now();
  return Number.isFinite(t) ? t : Date.now();
}

function quick(type) {
  if (type === 'sleep') {
    const kid = activeKid()?.id;
    const r = running(kid).find((e) => e.type === 'sleep');
    if (r) { store.put(C, { ...r, end: Date.now() }); toast('Sleep ended'); }
    else { store.put(C, { type: 'sleep', t: Date.now(), kid }); toast(multi() ? `${kidName(activeKid())} is sleeping` : 'Sleep timer started'); }
    return;
  }
  if (type === 'diaper') {
    const s = sheet(`<h2>Diaper${multi() ? ' · ' + esc(kidName(activeKid())) : ''}</h2><div class="grid3">${[['wet', 'Wet'], ['dirty', 'Dirty'], ['both', 'Both']].map(([k, t]) => `<button class="btn big ${k === 'dirty' ? 'alt' : ''}" data-k="${k}"><b>${t}</b></button>`).join('')}</div>
      <details class="more"><summary>Earlier time or a note</summary>${timeField(Date.now())}<label class="f"><span>Note</span><input id="l-note" placeholder="Color, rash…" autocomplete="off"></label></details>`);
    s.addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      store.put(C, { type: 'diaper', kind: b.dataset.k, t: readTime(s), note: $('#l-note', s).value.trim(), kid: activeKid()?.id });
      closeSheet(); toast('Diaper logged');
    });
    return;
  }
  edit({ type, t: Date.now(), kid: activeKid()?.id });
}

function fieldsFor(e) {
  const num = (id, label, val, step = '0.1', ph = '') => `<label class="f"><span>${label}</span><input type="number" inputmode="decimal" step="${step}" min="0" id="${id}" value="${esc(val ?? '')}" placeholder="${ph}"></label>`;
  const chips = (name, opts, cur) => `<div class="seg" data-chips="${name}">${opts.map((o) => `<button type="button" class="chip ${cur === o[0] ? 'on' : ''}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
  switch (e.type) {
    case 'feed': return chips('kind', [['bottle', 'Bottle'], ['breast', 'Breast'], ['solid', 'Solids']], e.kind || 'bottle') +
      `<div data-show="bottle"><div class="grid2">${num('l-oz', 'Amount (oz)', e.oz, '0.25')}<label class="f"><span>Milk</span><select id="l-milk">${['Formula', 'Breast milk'].map((m) => `<option ${e.milk === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label></div></div>
       <div data-show="breast">${chips('side', [['Left', 'Left'], ['Right', 'Right'], ['Both', 'Both']], e.side || 'Left')}<div class="grid2">${num('l-mins', 'Minutes', e.mins ?? (e.end ? Math.round((e.end - e.t) / 60000) : ''), '1')}<div></div></div>${e.id ? '' : '<button type="button" class="btn alt full" id="l-timer" style="margin-bottom:12px">Start a feeding timer instead</button>'}</div>
       <div data-show="solid"><label class="f"><span>What</span><input id="l-what" value="${esc(e.what || '')}" placeholder="e.g. oatmeal, peas" autocomplete="off"></label></div>`;
    case 'sleep': return `<label class="f"><span>Woke up</span><input type="datetime-local" id="l-end" value="${e.end ? localDateTimeValue(e.end) : ''}"></label>`;
    case 'pump': return `<div class="grid2">${num('l-oz', 'Amount (oz)', e.oz, '0.25')}<label class="f"><span>Side</span><select id="l-side">${['Both', 'Left', 'Right'].map((m) => `<option ${e.side === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label></div>${e.id ? '' : `<label class="f"><span>Add to milk stash</span><select id="l-stash"><option value="">No</option><option value="fridge">Yes — fridge</option><option value="freezer">Yes — freezer</option></select></label>`}`;
    case 'med': return `<label class="f"><span>Medicine</span><input id="l-name" value="${esc(e.name || '')}" placeholder="e.g. vitamin D drops" autocomplete="off"></label><label class="f"><span>Dose given</span><input id="l-dose" value="${esc(e.dose || '')}" placeholder="exactly as on the label or prescription" autocomplete="off"></label><label class="f"><span>Hours between doses <span class="hint">(from the label — optional)</span></span><input type="number" inputmode="decimal" step="0.5" min="0" id="l-every" value="${esc(e.every ?? '')}" placeholder="e.g. 4"></label><p class="hint">Always dose by the label or your pediatrician’s instructions for baby’s weight. Under 3 months, call the doctor before giving any fever medicine.</p>`;
    case 'temp': return `<div class="grid2">${num('l-temp', 'Temperature (°F)', e.temp, '0.1', '98.6')}<label class="f"><span>How</span><select id="l-method">${['Rectal', 'Forehead', 'Armpit', 'Ear'].map((m) => `<option ${e.method === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label></div><p class="hint">Under 3 months: a rectal temperature of 100.4°F or higher means call the doctor right away.</p>`;
    case 'growth': return `<div class="grid3">${num('l-lb', 'lb', e.lb, '1')}${num('l-gz', 'oz', e.oz, '0.1')}${num('l-in', 'Length (in)', e.inches, '0.1')}</div>`;
    default: return `<label class="f"><span>Note</span><textarea id="l-text">${esc(e.text || '')}</textarea></label>`;
  }
}

function edit(e) {
  if (!e) return;
  const title = TYPES[e.type]?.label || 'Entry';
  const s = sheet(`<h2>${e.id ? 'Edit' : 'Add'} ${esc(title.toLowerCase())}${multi() && e.type !== 'kicks' ? ' · ' + esc(nameOf(e)) : ''}</h2>${fieldsFor(e)}${timeField(e.t)}
    ${e.type !== 'note' ? `<label class="f"><span>Note</span><input id="l-note" value="${esc(e.note || '')}" autocomplete="off"></label>` : ''}
    <div class="row gap between">${e.id ? '<button class="btn ghost" id="l-del">Delete</button>' : '<span></span>'}<button class="btn" id="l-save">Save</button></div>`);
  const val = {};
  const syncShow = () => s.querySelectorAll('[data-show]').forEach((d) => (d.hidden = d.dataset.show !== val.kind));
  s.querySelectorAll('[data-chips]').forEach((g) => {
    val[g.dataset.chips] = g.querySelector('.chip.on')?.dataset.v;
    g.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-v]');
      if (!b) return;
      g.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === b));
      val[g.dataset.chips] = b.dataset.v;
      syncShow();
    });
  });
  syncShow();
  const v = (id) => $(id, s)?.value?.trim?.() ?? '';
  const n = (id) => (v(id) === '' ? '' : Number(v(id)));
  $('#l-timer', s)?.addEventListener('click', () => {
    store.put(C, { type: 'feed', kind: 'breast', side: val.side, timer: true, t: Date.now(), kid: e.kid });
    closeSheet(); toast('Feeding timer started');
  });
  $('#l-save', s).onclick = () => {
    const out = { ...e, t: readTime(s), note: v('#l-note') };
    if (e.type === 'feed') Object.assign(out, { kind: val.kind, side: val.kind === 'breast' ? val.side : '', oz: val.kind === 'bottle' ? n('#l-oz') : '', milk: val.kind === 'bottle' ? v('#l-milk') : '', mins: val.kind === 'breast' && !e.timer ? n('#l-mins') : e.mins, what: val.kind === 'solid' ? v('#l-what') : '' });
    if (e.type === 'feed' && e.timer && e.end && n('#l-mins') !== '') out.end = out.t + n('#l-mins') * 60000;
    if (e.type === 'sleep') { const en = v('#l-end'); out.end = en ? new Date(en).getTime() : e.end || null; if (out.end && out.end < out.t) return toast('Wake time is before sleep time'); }
    if (e.type === 'pump') Object.assign(out, { oz: n('#l-oz'), side: v('#l-side') });
    if (e.type === 'med') { if (!v('#l-name')) return toast('Add the medicine name'); Object.assign(out, { name: v('#l-name'), dose: v('#l-dose'), every: n('#l-every') }); }
    const stash = e.type === 'pump' && !e.id ? v('#l-stash') : '';
    if (stash && out.oz) store.put('milk', { oz: out.oz, t: out.t, where: stash, used: false });
    if (e.type === 'temp') Object.assign(out, { temp: n('#l-temp'), method: v('#l-method') });
    if (e.type === 'growth') Object.assign(out, { lb: n('#l-lb'), oz: n('#l-gz'), inches: n('#l-in') });
    if (e.type === 'note') { out.text = v('#l-text'); if (!out.text) return toast('Write a note'); }
    store.put(C, out);
    const kl = multi() ? nameOf(out) : '';
    if (e.type === 'feed' && !e.id) afterFeed(out, kl);
    if (e.type === 'med' && out.every) afterMed(out, kl);
    closeSheet();
    if (e.type === 'temp' && out.temp >= 100.4) {
      const b = babyState(store.get('kids', kidOf(out)) || activeKid());
      if (b.mode === 'born' && b.ageDays < 91) {
        const ped = store.all('places').find((p) => p.type === 'Pediatrician' && p.phone);
        sheet(`<div class="card alert"><h2>Call the pediatrician now</h2><p>A temperature of 100.4°F (38°C) or higher in a baby under 3 months needs a call right away, day or night.</p>
          <p><b>Call 911</b> if baby has trouble breathing, blue or gray lips, won’t wake up, or has a seizure.</p></div>
          <div class="list">${ped ? `<a class="btn full" href="tel:${esc(ped.phone.replace(/[^\d+]/g, ''))}">Call ${esc(ped.name)}</a>` : '<p class="small">Tip: save the pediatrician in Places so this button can call them.</p>'}<a class="btn danger full" href="tel:911">Call 911</a></div>`);
      }
    }
  };
  $('#l-del', s)?.addEventListener('click', async () => { if (await ask('Delete this entry on both phones?', 'Delete')) store.remove(C, e.id); });
}
