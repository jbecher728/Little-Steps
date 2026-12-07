// Growth chart: logged weight and length against WHO percentile curves (birth to 2 years).
import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, parseDate } from './util.js';
import { LMS } from './who-lms.js';
import { kids, kidName, activeKid, kidOf, setActiveKid } from './baby.js';
import { kidDot } from './kids.js';

const LINES = [[-1.881, '3rd'], [-1.036, '15th'], [0, '50th'], [1.036, '85th'], [1.881, '97th']];
const KG_LB = 2.20462, CM_IN = 0.393701;

function lmsAt(table, month) {
  const m = Math.max(0, Math.min(24, month));
  const a = Math.floor(m), b = Math.min(24, a + 1), f = m - a;
  return table[a].map((v, i) => v + (table[b][i] - v) * f);
}
const valueAt = ([L, M, S], z) => (L === 0 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L));
const zOf = ([L, M, S], x) => (L === 0 ? Math.log(x / M) / S : (Math.pow(x / M, L) - 1) / (L * S));
function phi(z) { // normal CDF
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');

// Points from the log for one child: [{month, kg, cm, t}]
function points(kid) {
  if (!kid?.birthDate) return [];
  const birth = parseDate(kid.birthDate).getTime();
  return store.all('log').filter((e) => e.type === 'growth' && kidOf(e) === kid.id).map((e) => {
    const lb = Number(e.lb || 0) + Number(e.oz || 0) / 16;
    return { t: e.t, month: (e.t - birth) / (30.4375 * 86400000), kg: lb ? lb / KG_LB : null, cm: e.inches ? Number(e.inches) / CM_IN : null };
  }).filter((p) => p.month >= -0.1).sort((a, b) => a.t - b.t);
}

export function percentile(kid, kind, p) {
  const table = LMS[`${kind === 'w' ? 'wfa' : 'lhfa'}_${kid.gender}`];
  const x = kind === 'w' ? p.kg : p.cm;
  if (!table || !x || p.month > 24) return null;
  return Math.round(phi(zOf(lmsAt(table, p.month), x)) * 100);
}

export function openGrowth() {
  let kid = activeKid();
  let kind = 'w';
  const list = kids();
  const s = sheet(`<h2>Growth chart</h2>
    ${list.length > 1 ? `<div class="seg" id="gr-kids">${list.map((k) => `<button class="chip ${k.id === kid?.id ? 'on' : ''}" data-k="${esc(k.id)}">${kidDot(k.color)}${esc(kidName(k, list))}</button>`).join('')}</div>` : ''}
    <div class="seg" id="gr-kind"><button class="chip on" data-v="w">Weight</button><button class="chip" data-v="l">Length</button></div>
    <div id="gr-sum"></div>
    <div class="fig" id="gr-fig" style="min-height:300px"><svg></svg></div>
    <p class="hint">Curves are the WHO growth standards used by US pediatricians for birth to 2 years (3rd, 15th, 50th, 85th and 97th percentiles). Add measurements in Log → Growth. One reading means little — the pediatrician looks at the trend.</p>
    <button class="btn soft" id="gr-add">+ Add a measurement</button>`, { onClose: () => ro.disconnect() });
  const fig = $('#gr-fig', s), svg = $('svg', fig);
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight;
    if (!W || !kid) return;
    const pts = points(kid);
    const table = kid.gender ? LMS[`${kind === 'w' ? 'wfa' : 'lhfa'}_${kid.gender}`] : null;
    const conv = kind === 'w' ? (kg) => kg * KG_LB : (cm) => cm * CM_IN;
    const vals = pts.map((p) => (kind === 'w' ? p.kg : p.cm)).filter(Boolean).map(conv);
    const maxM = Math.max(6, Math.min(24, Math.ceil(Math.max(0, ...pts.map((p) => p.month)) / 3) * 3 + 3));
    let lo = Infinity, hi = -Infinity;
    if (table) for (let m = 0; m <= maxM; m += 0.5) { lo = Math.min(lo, conv(valueAt(lmsAt(table, m), -2.1))); hi = Math.max(hi, conv(valueAt(lmsAt(table, m), 2.1))); }
    for (const v of vals) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    if (!isFinite(lo)) { lo = kind === 'w' ? 4 : 18; hi = kind === 'w' ? 20 : 30; }
    lo = Math.floor(lo); hi = Math.ceil(hi);
    const pad = { l: 34, r: 40, t: 10, b: 28 };
    const x = (m) => pad.l + (m / maxM) * (W - pad.l - pad.r);
    const y = (v) => H - pad.b - ((v - lo) / (hi - lo)) * (H - pad.t - pad.b);
    let g = '';
    const step = hi - lo > 20 ? 5 : 2;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pad.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}</text>`;
    const mStep = maxM > 12 ? 3 : maxM > 6 ? 2 : 1;
    for (let m = 0; m <= maxM; m += mStep) g += `<text x="${x(m)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">${m}</text>`;
    g += `<text x="${W - pad.r + 14}" y="${H - 8}" font-size="11" fill="var(--muted)">mo</text><text x="${pad.l - 6}" y="${pad.t + 2}" text-anchor="end" font-size="11" fill="var(--muted)">${kind === 'w' ? 'lb' : 'in'}</text>`;
    if (table) for (const [z, lab] of LINES) {
      let d = '';
      for (let m = 0; m <= maxM + 0.001; m += 0.25) d += `${d ? 'L' : 'M'}${x(m).toFixed(1)},${y(conv(valueAt(lmsAt(table, m), z))).toFixed(1)}`;
      const end = y(conv(valueAt(lmsAt(table, maxM), z)));
      g += `<path d="${d}" fill="none" stroke="${z === 0 ? 'var(--sky)' : 'color-mix(in srgb,var(--sky) 45%,transparent)'}" stroke-width="${z === 0 ? 2 : 1.2}"/><text x="${W - pad.r + 4}" y="${end + 4}" font-size="10" fill="var(--muted)">${lab}</text>`;
    }
    const ps = pts.filter((p) => (kind === 'w' ? p.kg : p.cm));
    if (ps.length > 1) g += `<path d="${ps.map((p, i) => `${i ? 'L' : 'M'}${x(Math.min(p.month, maxM)).toFixed(1)},${y(conv(kind === 'w' ? p.kg : p.cm)).toFixed(1)}`).join('')}" fill="none" stroke="${esc(kid.color || 'var(--coral)')}" stroke-width="2.5"/>`;
    for (const p of ps) g += `<circle cx="${x(Math.min(p.month, maxM))}" cy="${y(conv(kind === 'w' ? p.kg : p.cm))}" r="5" fill="${esc(kid.color || 'var(--coral)')}" stroke="var(--bg)" stroke-width="2"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = g;
  };
  const summary = () => {
    const el = $('#gr-sum', s);
    if (!kid?.birthDate) { el.innerHTML = `<p class="small">Add the birth date for ${esc(kidName(kid))} to use the growth chart.</p>`; return; }
    if (!kid.gender) { el.innerHTML = `<p class="small">Choose Boy or Girl in ${esc(kidName(kid))}’s Edit screen to see the percentile curves (they differ for boys and girls).</p>`; return; }
    const ps = points(kid).filter((p) => (kind === 'w' ? p.kg : p.cm));
    const last = ps[ps.length - 1];
    if (!last) { el.innerHTML = `<p class="small muted">No ${kind === 'w' ? 'weight' : 'length'} logged yet.</p>`; return; }
    const pc = percentile(kid, kind, last);
    const v = kind === 'w' ? `${Math.floor(last.kg * KG_LB)} lb ${((last.kg * KG_LB % 1) * 16).toFixed(1)} oz` : `${(last.cm * CM_IN).toFixed(1)} in`;
    el.innerHTML = `<div class="card sky"><b>Latest: ${esc(v)}</b>${pc != null ? ` · about the ${ordinal(Math.max(1, Math.min(99, pc)))} percentile` : ' · past 2 years — ask the pediatrician for the CDC chart'}<div class="small">${esc(new Date(last.t).toLocaleDateString())}</div></div>`;
  };
  const ro = new ResizeObserver(draw);
  ro.observe(fig);
  const refresh = () => { summary(); draw(); };
  $('#gr-kind', s).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; kind = b.dataset.v; s.querySelectorAll('#gr-kind .chip').forEach((c) => c.classList.toggle('on', c === b)); refresh(); };
  $('#gr-kids', s)?.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; kid = store.get('kids', b.dataset.k); setActiveKid(kid.id); s.querySelectorAll('#gr-kids .chip').forEach((c) => c.classList.toggle('on', c === b)); refresh(); });
  $('#gr-add', s).onclick = () => { closeSheet(); location.hash = '#log'; setTimeout(() => document.querySelector('[data-q=growth]')?.click(), 150); };
  refresh();
}
