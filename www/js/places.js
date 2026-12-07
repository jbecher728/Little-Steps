import { store } from './store.js';
import { $, esc, sheet, closeSheet, toast, ask, getPrefs, isIOS } from './util.js';
import { PLACE_TYPES, PERSON_TYPES, EMERGENCY } from './content.js';

let tab = 'places';
let map = null;
const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const PIN_CLASS = { Pediatrician: 'sky', Hospital: '', 'Urgent care': '', Pharmacy: 'sun', Daycare: 'sun' };

export function directionsUrl(p) {
  const dest = p.lat != null && p.lng != null && p.lat !== '' ? `${p.lat},${p.lng}` : p.address || p.name;
  return isIOS()
    ? `https://maps.apple.com/?daddr=${encodeURIComponent(dest)}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}
const tel = (n) => String(n || '').replace(/[^\d+]/g, '');
const mapOn = () => getPrefs().map !== 'off' && !!window.L;
const pin = (cls = '') => window.L.divIcon({ className: '', html: `<div class="pin ${cls}"></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });

export function cleanup() { map?.remove(); map = null; }

export function render(el) {
  cleanup();
  el.innerHTML = `<div class="row between gap"><h1>Places</h1><button class="btn" id="pl-add">+ Add</button></div>
    <div class="seg">${[['places', 'Doctors & places'], ['people', 'People'], ['sos', 'Emergency']].map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
    <div id="pl-body"></div>`;
  el.querySelectorAll('[data-t]').forEach((c) => c.onclick = () => { tab = c.dataset.t; render(el); });
  const add = $('#pl-add', el);
  if (tab === 'sos') add.hidden = true;
  add.onclick = () => (tab === 'people' ? editPerson({}) : editPlace({}));
  const body = $('#pl-body', el);
  if (tab === 'places') renderPlaces(body);
  else if (tab === 'people') renderPeople(body);
  else renderSos(body);
}

function renderPlaces(body) {
  const list = store.all('places').sort((a, b) => PLACE_TYPES.indexOf(a.type) - PLACE_TYPES.indexOf(b.type) || (a.name || '').localeCompare(b.name || ''));
  const withPos = list.filter((p) => p.lat != null && p.lat !== '');
  body.innerHTML = `${mapOn() ? `<div class="map" id="pl-map" role="region" aria-label="Map of saved places"></div>` : ''}
    <div class="list">${list.length ? list.map(placeHtml).join('') : `<div class="empty">Save the OB, hospital, pediatrician and pharmacy here so both of you have the address and number in one tap.</div>`}</div>`;
  if (mapOn()) {
    map = window.L.map($('#pl-map', body), { zoomControl: true, attributionControl: true });
    window.L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(map);
    const pts = [];
    for (const p of withPos) {
      const ll = [Number(p.lat), Number(p.lng)];
      pts.push(ll);
      const m = window.L.marker(ll, { icon: pin(PIN_CLASS[p.type] || '') }).addTo(map);
      const div = document.createElement('div');
      div.innerHTML = `<b></b><br><span></span>`;
      div.querySelector('b').textContent = p.name;
      div.querySelector('span').textContent = p.type || '';
      m.bindPopup(div);
    }
    if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 14 });
    else if (pts.length === 1) map.setView(pts[0], 14);
    else map.setView([39.8, -98.6], 3);
    const mm = map; setTimeout(() => { try { if (map === mm) mm.invalidateSize(); } catch {} }, 50);
  }
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pa]');
    if (!b) return;
    const p = store.get('places', b.closest('[data-id]').dataset.id);
    if (b.dataset.pa === 'edit') editPlace(p);
    if (b.dataset.pa === 'show' && map) { map.setView([Number(p.lat), Number(p.lng)], 15); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
}

function placeHtml(p) {
  const has = p.lat != null && p.lat !== '';
  return `<div class="item" data-id="${esc(p.id)}"><div class="body">
    <div class="title">${esc(p.name)} <span class="tag ${PIN_CLASS[p.type] === 'sky' ? 'sky' : ''}">${esc(p.type || 'Place')}</span></div>
    <div class="meta">${[p.address, p.hours].filter(Boolean).map(esc).join(' · ')}</div>
    ${p.phone ? `<div class="small">${esc(p.phone)}</div>` : ''}
    ${p.notes ? `<div class="small muted">${esc(p.notes)}</div>` : ''}
    <div class="acts">
      ${p.phone ? `<a class="btn small" href="tel:${esc(tel(p.phone))}">Call</a>` : ''}
      ${p.address || has ? `<a class="btn alt small" href="${esc(directionsUrl(p))}" target="_blank" rel="noopener">Directions</a>` : ''}
      ${has && mapOn() ? `<button class="btn ghost small" data-pa="show">On map</button>` : ''}
      <button class="btn ghost small" data-pa="edit">Edit</button>
    </div></div></div>`;
}

export function editPlace(p) {
  let lat = p.lat ?? '', lng = p.lng ?? '';
  const s = sheet(`<h2>${p.id ? 'Edit place' : 'New place'}</h2>
    <label class="f"><span>Name</span><input id="p-name" value="${esc(p.name || '')}" placeholder="e.g. Dr. Rivera — OB/GYN" autocomplete="off"></label>
    <label class="f"><span>Type</span><select id="p-type">${PLACE_TYPES.map((t) => `<option ${p.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label class="f"><span>Phone</span><input id="p-phone" type="tel" value="${esc(p.phone || '')}" autocomplete="off"></label>
    <label class="f"><span>Address</span><input id="p-addr" value="${esc(p.address || '')}" autocomplete="off"></label>
    ${mapOn() ? `<div class="row gap wrap" style="margin:-4px 0 8px"><button class="btn ghost small" id="p-find">Find address on map</button><button class="btn ghost small" id="p-here">Use my location</button></div>
      <div class="map" id="p-map" style="height:220px"></div><p class="hint" id="p-pinhint">${lat !== '' ? 'Pin saved. Tap the map to move it.' : 'Tap the map to drop a pin.'} “Find address” looks the address up on OpenStreetMap.</p>` : ''}
    <label class="f"><span>Hours</span><input id="p-hours" value="${esc(p.hours || '')}" placeholder="Mon–Fri 8–5, after-hours line…" autocomplete="off"></label>
    <label class="f"><span>Notes</span><textarea id="p-notes" placeholder="Parking, entrance, which floor, portal login hint…">${esc(p.notes || '')}</textarea></label>
    <div class="row gap between">${p.id ? '<button class="btn ghost" id="p-del">Delete</button>' : '<span></span>'}<button class="btn" id="p-save">Save</button></div>`);
  let mini = null, marker = null;
  const setPin = (la, ln, fly) => {
    lat = Math.round(la * 1e6) / 1e6; lng = Math.round(ln * 1e6) / 1e6;
    if (!mini) return;
    if (marker) marker.setLatLng([lat, lng]); else marker = window.L.marker([lat, lng], { icon: pin() }).addTo(mini);
    if (fly) mini.setView([lat, lng], 15);
    $('#p-pinhint', s).textContent = 'Pin set. Tap the map to move it.';
  };
  if (mapOn()) {
    mini = window.L.map($('#p-map', s));
    window.L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(mini);
    const others = store.all('places').filter((x) => x.lat !== '' && x.lat != null);
    if (lat !== '') { mini.setView([lat, lng], 15); setPin(Number(lat), Number(lng)); }
    else if (others.length) mini.setView([Number(others[0].lat), Number(others[0].lng)], 11);
    else mini.setView([39.8, -98.6], 3);
    mini.on('click', (e) => setPin(e.latlng.lat, e.latlng.lng));
    setTimeout(() => { try { if (mini?._container?.isConnected) mini.invalidateSize(); } catch {} }, 300);
    $('#p-find', s).onclick = async () => {
      const q = $('#p-addr', s).value.trim();
      if (!q) return toast('Type the address first');
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } });
        const j = await r.json();
        if (!j[0]) return toast('Address not found — tap the map to drop the pin instead');
        setPin(Number(j[0].lat), Number(j[0].lon), true);
      } catch { toast('No connection — tap the map to drop the pin instead'); }
    };
    $('#p-here', s).onclick = () => {
      if (!navigator.geolocation) return toast('Location not available');
      navigator.geolocation.getCurrentPosition((pos) => setPin(pos.coords.latitude, pos.coords.longitude, true), () => toast('Could not get your location'), { enableHighAccuracy: true, timeout: 10000 });
    };
  }
  const close = () => { try { mini?.remove(); } catch {} mini = null; closeSheet(); };
  $('#p-save', s).onclick = () => {
    const name = $('#p-name', s).value.trim();
    if (!name) return toast('Add a name');
    store.put('places', { ...p, name, type: $('#p-type', s).value, phone: $('#p-phone', s).value.trim(), address: $('#p-addr', s).value.trim(), hours: $('#p-hours', s).value.trim(), notes: $('#p-notes', s).value.trim(), lat, lng });
    close();
  };
  $('#p-del', s)?.addEventListener('click', async () => { if (await ask('Delete this place on both phones?', 'Delete')) { mini?.remove(); closeSheet(); store.remove('places', p.id); } });
}

function renderPeople(body) {
  const list = store.all('people').sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  body.innerHTML = `<div class="list">${list.length ? list.map((p) => `<div class="item" data-id="${esc(p.id)}"><div class="body">
      <div class="title">${esc(p.name)} ${p.relation ? `<span class="tag sky">${esc(p.relation)}</span>` : ''}</div>
      ${p.phone ? `<div class="small">${esc(p.phone)}</div>` : ''}${p.email ? `<div class="small">${esc(p.email)}</div>` : ''}
      ${p.notes ? `<div class="small muted">${esc(p.notes)}</div>` : ''}
      <div class="acts">${p.phone ? `<a class="btn small" href="tel:${esc(tel(p.phone))}">Call</a><a class="btn alt small" href="sms:${esc(tel(p.phone))}">Text</a>` : ''}<button class="btn ghost small" data-pe>Edit</button></div></div></div>`).join('') : `<div class="empty">Add grandparents, the babysitter, a lactation consultant, the doula — anyone you might need fast.</div>`}</div>`;
  body.addEventListener('click', (e) => { const b = e.target.closest('[data-pe]'); if (b) editPerson(store.get('people', b.closest('[data-id]').dataset.id)); });
}

function editPerson(p) {
  const s = sheet(`<h2>${p.id ? 'Edit contact' : 'New contact'}</h2>
    <label class="f"><span>Name</span><input id="c-name" value="${esc(p.name || '')}" autocomplete="off"></label>
    <label class="f"><span>Who they are</span><select id="c-rel">${PERSON_TYPES.map((t) => `<option ${p.relation === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label class="f"><span>Phone</span><input id="c-phone" type="tel" value="${esc(p.phone || '')}" autocomplete="off"></label>
    <label class="f"><span>Email</span><input id="c-email" type="email" value="${esc(p.email || '')}" autocomplete="off"></label>
    <label class="f"><span>Notes</span><textarea id="c-notes" placeholder="Available weekends, has a key, allergies to know…">${esc(p.notes || '')}</textarea></label>
    <div class="row gap between">${p.id ? '<button class="btn ghost" id="c-del">Delete</button>' : '<span></span>'}<button class="btn" id="c-save">Save</button></div>`);
  $('#c-save', s).onclick = () => {
    const name = $('#c-name', s).value.trim();
    if (!name) return toast('Add a name');
    store.put('people', { ...p, name, relation: $('#c-rel', s).value, phone: $('#c-phone', s).value.trim(), email: $('#c-email', s).value.trim(), notes: $('#c-notes', s).value.trim() });
    closeSheet();
  };
  $('#c-del', s)?.addEventListener('click', async () => { if (await ask('Delete this contact on both phones?', 'Delete')) { closeSheet(); store.remove('people', p.id); } });
}

function renderSos(body) {
  const docs = store.all('places').filter((p) => p.phone && ['OB / Midwife', 'Pediatrician', 'Hospital', 'Urgent care'].includes(p.type));
  const row = (label, num, sub = '') => `<div class="item"><div class="body"><div class="title">${esc(label)}</div><div class="meta">${esc(num)}${sub ? ' · ' + esc(sub) : ''}</div></div><a class="btn small" href="tel:${esc(tel(num))}">Call</a></div>`;
  body.innerHTML = `<div class="card alert"><b>Life-threatening emergency? Call 911.</b><div class="small">Trouble breathing, blue lips, seizure, heavy bleeding, chest pain, a baby who won’t wake up.</div></div>
    <div class="list">${EMERGENCY.map(([l, n]) => row(l, n)).join('')}</div>
    <div class="sec-title"><h2>Your doctors</h2></div>
    <div class="list">${docs.length ? docs.map((p) => row(p.name, p.phone, p.type)).join('') : `<div class="empty">Doctors you save under Doctors & places show up here.</div>`}</div>
    <p class="disclaimer">Save your doctors’ after-hours numbers too — most offices have a nurse line for questions at night.</p>`;
}
