// Baby care records: shots & health record, breast milk stash, new foods, firsts memory book.
import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, ask, todayStr, addDays, fmtDate, daysBetween } from './util.js';
import { kids, kidName, activeKid, kidOf, setActiveKid } from './baby.js';
import { kidDot } from './kids.js';
import { SHOT_NAMES, ALLERGENS, FIRSTS } from './content.js';
import { putPhoto, getPhoto, delPhoto, shrink } from './photos.js';

// Chips to pick a child inside a sheet. onPick(kid) re-draws.
function kidChips(s, kid, onPick, onlyBorn = false) {
  const list = kids().filter((k) => !onlyBorn || k.birthDate);
  if (list.length < 2) return '';
  setTimeout(() => $('#kc', s)?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const k = store.get('kids', b.dataset.k);
    setActiveKid(k.id);
    s.querySelectorAll('#kc .chip').forEach((c) => c.classList.toggle('on', c === b));
    onPick(k);
  }));
  return `<div class="seg" id="kc">${list.map((k) => `<button class="chip ${k.id === kid?.id ? 'on' : ''}" data-k="${esc(k.id)}">${kidDot(k.color)}${esc(kidName(k, kids()))}</button>`).join('')}</div>`;
}
const mine = (col, kid) => store.all(col).filter((r) => kidOf(r) === kid?.id);

// ---------- Shots & health record ----------
export function shots() {
  let kid = activeKid();
  const s = sheet(`<h2>Shots & health record</h2>`);
  const draw = () => {
    const list = mine('shots', kid).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    s.innerHTML = `<button class="sheet-x" aria-label="Close">×</button><h2>Shots & health record</h2>${kidChips(s, kid, (k) => { kid = k; draw(); })}
      <p class="small muted">A record of what ${esc(kidName(kid))} received and when — like a shot card in your pocket. The pediatrician decides the schedule; ask for the official record at visits too.</p>
      ${kid?.allergies ? `<div class="card alert small"><b>Allergies:</b> ${esc(kid.allergies)}</div>` : ''}
      <div class="card flat"><label class="f"><span>Vaccine or medicine</span><input id="sh-n" list="sh-names" autocomplete="off"><datalist id="sh-names">${SHOT_NAMES.map((n) => `<option value="${esc(n)}">`).join('')}</datalist></label>
        <div class="grid2"><label class="f"><span>Date</span><input type="date" id="sh-d" value="${todayStr()}"></label><label class="f"><span>Dose</span><input id="sh-dose" placeholder="e.g. 1 of 3" autocomplete="off"></label></div>
        <label class="f"><span>Where / notes</span><input id="sh-note" placeholder="Office, lot number, any reaction" autocomplete="off"></label>
        <button class="btn full" id="sh-add">Add to record</button></div>
      <div class="list">${list.length ? list.map((r) => `<div class="item" data-id="${esc(r.id)}"><div class="when done"><small>${esc(fmtDate(r.date, { month: 'short' }))}</small>${esc(String(Number((r.date || '').slice(8, 10)) || ''))}<small>${esc((r.date || '').slice(0, 4))}</small></div><div class="body"><div class="title">${esc(r.name)}${r.dose ? ` <span class="tag sky">${esc(r.dose)}</span>` : ''}</div>${r.note ? `<div class="meta">${esc(r.note)}</div>` : ''}</div><button class="btn ghost small" data-del>Delete</button></div>`).join('') : '<div class="empty">Nothing recorded yet.</div>'}</div>`;
    $('.sheet-x', s).onclick = closeSheet;
    $('#sh-add', s).onclick = () => {
      const name = $('#sh-n', s).value.trim();
      if (!name) return toast('Add the vaccine or medicine name');
      store.put('shots', { kid: kid?.id, name, date: $('#sh-d', s).value, dose: $('#sh-dose', s).value.trim(), note: $('#sh-note', s).value.trim() });
      draw();
    };
  };
  s.addEventListener('click', async (e) => { const d = e.target.closest('[data-del]'); if (d && await ask('Delete this record on both phones?', 'Delete')) { store.remove('shots', d.closest('[data-id]').dataset.id); shots(); } });
  draw();
}

// ---------- Breast milk stash ----------
// CDC storage guide: fridge up to 4 days; freezer best within 6 months, up to 12.
export function milkExpiry(m) {
  const days = m.where === 'freezer' ? 182 : 4;
  return m.t + days * 86400000;
}
export function milk() {
  const s = sheet(`<h2>Milk stash</h2><p class="small muted">Use the oldest first. Fridge: up to 4 days. Freezer: best within 6 months (up to 12). Thawed milk: use within 24 hours and never refreeze.</p><div id="mk"></div>`);
  const draw = () => {
    const list = store.all('milk').filter((m) => !m.used).sort((a, b) => a.t - b.t);
    const tot = (w) => list.filter((m) => m.where === w && milkExpiry(m) > Date.now()).reduce((a, m) => a + Number(m.oz || 0), 0);
    $('#mk', s).innerHTML = `<div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><b>${tot('fridge').toFixed(1)}</b><span>oz in fridge</span></div><div><b>${tot('freezer').toFixed(1)}</b><span>oz in freezer</span></div></div>
      <div class="card flat" style="margin-top:12px"><div class="grid3"><label class="f"><span>Ounces</span><input type="number" step="0.25" inputmode="decimal" id="mk-oz"></label><label class="f"><span>Pumped</span><input type="date" id="mk-d" value="${todayStr()}"></label><label class="f"><span>Where</span><select id="mk-w"><option value="fridge">Fridge</option><option value="freezer">Freezer</option></select></label></div><button class="btn full" id="mk-add">Add bag</button></div>
      <div class="list">${list.length ? list.map((m) => {
        const left = Math.ceil((milkExpiry(m) - Date.now()) / 86400000);
        const st = left <= 0 ? '<span class="tag" style="background:var(--danger-soft)">Past storage time</span>' : left <= (m.where === 'fridge' ? 1 : 14) ? `<span class="tag">Use soon · ${left}d</span>` : `<span class="tag ok">${left} days left</span>`;
        return `<div class="item" data-id="${esc(m.id)}"><div class="body"><div class="title">${esc(String(m.oz))} oz · ${m.where === 'freezer' ? 'Freezer' : 'Fridge'} ${st}</div><div class="meta">Pumped ${esc(new Date(m.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}</div>
          <div class="acts"><button class="btn small" data-a="used">Used</button>${m.where === 'fridge' ? '<button class="btn ghost small" data-a="freeze">Move to freezer</button>' : ''}<button class="btn ghost small" data-a="del">Toss</button></div></div></div>`;
      }).join('') : '<div class="empty">No milk stored. Pumping entries in the Log can add bags here too.</div>'}</div>`;
    $('#mk-add', s).onclick = () => {
      const oz = Number($('#mk-oz', s).value);
      if (!oz) return toast('Enter the ounces');
      const d = $('#mk-d', s).value;
      const t = d === todayStr() ? Date.now() : new Date(d + 'T12:00').getTime();
      store.put('milk', { oz, t, where: $('#mk-w', s).value, used: false });
      draw();
    };
  };
  s.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const m = store.get('milk', b.closest('[data-id]').dataset.id);
    if (b.dataset.a === 'used') store.put('milk', { ...m, used: true });
    if (b.dataset.a === 'freeze') store.put('milk', { ...m, where: 'freezer' });
    if (b.dataset.a === 'del') store.remove('milk', m.id);
    draw();
  });
  draw();
}

// ---------- New foods ----------
export function foods() {
  let kid = activeKid();
  const s = sheet('');
  const draw = () => {
    const list = mine('foods', kid).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const tried = new Set(list.filter((f) => f.allergen).map((f) => f.allergen));
    s.innerHTML = `<button class="sheet-x" aria-label="Close">×</button><h2>New foods</h2>${kidChips(s, kid, (k) => { kid = k; draw(); })}
      <p class="small muted">Log each new food and how ${esc(kidName(kid))} did. Try one new common allergen at a time, a few days apart, and keep offering it once it’s tolerated. Ask the pediatrician first if baby has severe eczema or a known allergy.</p>
      <div class="small" style="font-weight:700">Common allergens tried</div><div class="seg wrap-seg">${ALLERGENS.map((a) => `<span class="chip ${tried.has(a) ? 'on' : ''}">${tried.has(a) ? '✓ ' : ''}${esc(a)}</span>`).join('')}</div>
      <div class="card flat"><label class="f"><span>Food</span><input id="fd-n" placeholder="e.g. avocado, thinned peanut butter" autocomplete="off"></label>
        <div class="grid2"><label class="f"><span>Allergen?</span><select id="fd-a"><option value="">No</option>${ALLERGENS.map((a) => `<option>${esc(a)}</option>`).join('')}</select></label><label class="f"><span>Date</span><input type="date" id="fd-d" value="${todayStr()}"></label></div>
        <label class="f"><span>How did it go?</span></label><div class="seg" id="fd-r" style="margin-top:-6px">${[['none', 'No reaction'], ['mild', 'Rash or upset'], ['severe', 'Serious reaction']].map(([v, t], i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-v="${v}">${t}</button>`).join('')}</div>
        <label class="f"><span>Notes</span><input id="fd-note" placeholder="Liked it? Texture? Any spots?" autocomplete="off"></label>
        <button class="btn full" id="fd-add">Add</button></div>
      <div class="list">${list.length ? list.map((f) => `<div class="item" data-id="${esc(f.id)}"><div class="body"><div class="title">${esc(f.food)} ${f.allergen ? `<span class="tag sky">${esc(f.allergen)}</span>` : ''} ${f.reaction === 'severe' ? '<span class="tag" style="background:var(--danger-soft)">Serious reaction</span>' : f.reaction === 'mild' ? '<span class="tag">Reaction</span>' : ''}</div><div class="meta">${esc(fmtDate(f.date))}${f.note ? ' · ' + esc(f.note) : ''}</div></div><button class="btn ghost small" data-del>Delete</button></div>`).join('') : '<div class="empty">No foods logged yet. Solids usually start around 6 months.</div>'}</div>`;
    $('.sheet-x', s).onclick = closeSheet;
    let reaction = 'none';
    $('#fd-r', s).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; reaction = b.dataset.v; s.querySelectorAll('#fd-r .chip').forEach((c) => c.classList.toggle('on', c === b)); };
    $('#fd-add', s).onclick = () => {
      const food = $('#fd-n', s).value.trim() || $('#fd-a', s).value;
      if (!food) return toast('Add the food');
      store.put('foods', { kid: kid?.id, food, allergen: $('#fd-a', s).value, date: $('#fd-d', s).value, reaction, note: $('#fd-note', s).value.trim() });
      if (reaction === 'severe') return sheet(`<div class="card alert"><h2>Call 911 now if…</h2><p>Trouble breathing, wheezing or coughing, swelling of the lips, tongue or face, hives spreading over the body, repeated vomiting, or baby is pale, very sleepy or floppy.</p><p>For a milder reaction, call the pediatrician today and stop that food until you talk.</p></div><a class="btn danger full" href="tel:911">Call 911</a>`);
      if (reaction === 'mild') toast('Saved. Call the pediatrician about the reaction before offering it again.', 5000);
      draw();
    };
  };
  s.addEventListener('click', async (e) => { const d = e.target.closest('[data-del]'); if (d && await ask('Delete this food on both phones?', 'Delete')) { store.remove('foods', d.closest('[data-id]').dataset.id); foods(); } });
  draw();
}

// ---------- Firsts memory book ----------
export function firsts() {
  let kid = activeKid();
  const s = sheet('');
  const draw = () => {
    const list = mine('firsts', kid).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    s.innerHTML = `<button class="sheet-x" aria-label="Close">×</button><h2>Firsts</h2>${kidChips(s, kid, (k) => { kid = k; draw(); })}
      <p class="small muted">${esc(kidName(kid))}’s memory book. Photos stay on your phones and copy over when you sync.</p>
      <button class="btn full" id="fs-add">+ Add a first</button>
      <div class="firsts">${list.length ? list.map((f) => `<button class="first" data-id="${esc(f.id)}">${f.photo ? `<img alt="" data-ph="${esc(f.photo)}">` : `<div class="noph">${kidDot(kid?.color)}</div>`}<b>${esc(f.title)}</b><span>${esc(fmtDate(f.date, { month: 'short', day: 'numeric', year: 'numeric' }))}</span></button>`).join('') : '<div class="empty">No firsts yet — the first smile is usually around 6 weeks.</div>'}</div>`;
    $('.sheet-x', s).onclick = closeSheet;
    s.querySelectorAll('img[data-ph]').forEach(async (img) => { const d = await getPhoto(img.dataset.ph); if (d) img.src = d; else img.replaceWith(Object.assign(document.createElement('div'), { className: 'noph', textContent: '📷' })); });
    $('#fs-add', s).onclick = () => editFirst({ kid: kid?.id, date: todayStr() });
    s.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => editFirst(store.get('firsts', b.dataset.id)));
  };
  draw();
}
function editFirst(f) {
  const used = new Set(store.all('firsts').filter((x) => x.kid === f.kid).map((x) => x.title));
  let photo = f.photo || '';
  let newPhoto = null;
  const s = sheet(`<h2>${f.id ? 'Edit first' : 'New first'}</h2>
    <div class="seg wrap-seg" id="ef-sug">${FIRSTS.filter((t) => !used.has(t) || t === f.title).map((t) => `<button type="button" class="chip ${t === f.title ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <label class="f"><span>What happened</span><input id="ef-t" value="${esc(f.title || '')}" autocomplete="off"></label>
    <label class="f"><span>Date</span><input type="date" id="ef-d" value="${esc(f.date || todayStr())}"></label>
    <label class="f"><span>The story</span><textarea id="ef-n" placeholder="Where you were, who saw it…">${esc(f.note || '')}</textarea></label>
    <div class="photo-pick"><img id="ef-img" alt="" hidden><label class="btn ghost">${photo ? 'Change photo' : 'Add photo'}<input type="file" accept="image/*" id="ef-file" hidden></label>${photo ? '<button class="btn ghost small" id="ef-rmph">Remove photo</button>' : ''}</div>
    <div class="row gap between" style="margin-top:12px">${f.id ? '<button class="btn ghost" id="ef-del">Delete</button>' : '<span></span>'}<button class="btn" id="ef-save">Save</button></div>`);
  if (photo) getPhoto(photo).then((d) => { if (d) { $('#ef-img', s).src = d; $('#ef-img', s).hidden = false; } });
  $('#ef-sug', s).onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; $('#ef-t', s).value = b.dataset.t; s.querySelectorAll('#ef-sug .chip').forEach((c) => c.classList.toggle('on', c === b)); };
  $('#ef-file', s).onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { newPhoto = await shrink(file); $('#ef-img', s).src = newPhoto; $('#ef-img', s).hidden = false; } catch (err) { toast(err.message); }
  };
  $('#ef-rmph', s)?.addEventListener('click', () => { newPhoto = ''; $('#ef-img', s).hidden = true; });
  $('#ef-save', s).onclick = async () => {
    const title = $('#ef-t', s).value.trim();
    if (!title) return toast('What was the first?');
    if (newPhoto) {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { await putPhoto(id, newPhoto); } catch { return toast('Phone storage is full — photo not saved'); }
      if (photo) delPhoto(photo);
      photo = id;
    } else if (newPhoto === '') { if (photo) delPhoto(photo); photo = ''; }
    store.put('firsts', { ...f, title, date: $('#ef-d', s).value, note: $('#ef-n', s).value.trim(), photo });
    firsts();
  };
  $('#ef-del', s)?.addEventListener('click', async () => {
    if (await ask('Delete this first on both phones?', 'Delete')) { if (f.photo) delPhoto(f.photo); store.remove('firsts', f.id); firsts(); }
  });
}
