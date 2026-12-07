// "How to use" tour: short swipeable steps. Opens once on first launch; re-open from Settings or Guide.
import { $, esc, sheet, closeSheet, getPrefs, setPrefs, isIOS, isNative } from './util.js';
import { APP_NAME } from './config.js';

const I = {
  feet: '<svg viewBox="0 0 64 64"><use href="#feet"/></svg>',
  home: '<svg viewBox="0 0 24 24" class="ln"><path d="M3.5 11 12 4l8.5 7v8.5a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/></svg>',
  kids: '<svg viewBox="0 0 24 24" class="ln"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M13.5 20c.3-2.8 1.8-4.6 3.5-4.6s3.4 1.8 3.5 4.6"/></svg>',
  book: '<svg viewBox="0 0 24 24" class="ln"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5zM12 6v13.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24" class="ln"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5h3"/></svg>',
  pin: '<svg viewBox="0 0 24 24" class="ln"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  bottle: '<svg viewBox="0 0 24 24" class="ln"><path d="M9 3.5h6M10 3.5v3.2L7 11v8.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V11l-3-4.3V3.5M7 14h10"/></svg>',
  timer: '<svg viewBox="0 0 24 24" class="ln"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.5h4"/></svg>',
  sync: '<svg viewBox="0 0 24 24" class="ln"><rect x="2.5" y="4" width="7" height="14" rx="1.6"/><rect x="14.5" y="6" width="7" height="14" rx="1.6"/><path d="M10.5 9h3m-1.2-1.4L13.6 9l-1.3 1.4M13.5 15h-3m1.2 1.4L10.4 15l1.3-1.4"/></svg>',
  gear: '<svg viewBox="0 0 24 24" class="ln"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" class="ln"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
};

function steps() {
  const install = isNative() ? null : isIOS()
    ? 'iPhone: in Safari tap Share → <b>Add to Home Screen</b>. It then opens like an app and works offline.'
    : 'Android: install the app from the latest release, or in Chrome tap ⋮ → <b>Add to Home screen</b>.';
  return [
    { icon: I.feet, title: `Welcome to ${APP_NAME}`, points: [
      'A planner and guide for <b>both</b> parents — from pregnancy to the toddler years.',
      'Everything stays on your phones. No accounts, no cloud.',
      'This tour takes about a minute. Swipe or tap <b>Next</b>.',
    ] },
    { icon: I.home, title: 'Set up in 30 seconds', go: 'today', points: [
      'On <b>Today</b>, tap who is using this phone (Mom, Dad…). It shows next to what you add.',
      'Enter the <b>due date</b> — or the first day of the last period, or the birth date if baby is here.',
      'Tap <b>Edit</b> on the baby card any time to add a name, a color, or a gender (Boy or Girl).',
    ] },
    { icon: I.kids, title: 'Twins, or more kids later', go: 'today', points: [
      'Tap <b>+ Another baby</b> to add up to 6 children.',
      'Colored chips at the top switch between them. Each child has their own log, milestones and checkups.',
      'Twins: give both the same due date. When they arrive, “Baby is here!” marks them born together.',
    ] },
    { icon: I.home, title: 'Today', go: 'today', points: [
      'Pregnancy: the week, baby’s size, days to go. After birth: baby’s age and today’s feeds and diapers.',
      'Your next visit is always on this page.',
      'Tools below are grouped: <b>Pregnancy & birth</b> (birth plan, baby names, kick counter…), <b>Baby</b> (growth chart, shots, new foods, milk stash, firsts) and <b>Family</b> (to-dos, mom’s health, babysitter card, essentials, paperwork).',
    ] },
    { icon: I.book, title: 'Guide', go: 'guide', points: [
      'Short steps on everything from diapers and feeding to safe sleep and labor.',
      'Tap a topic to open it. <b>Explain more</b> gives the longer version.',
      'Red topics are warning signs. Use the search box for quick answers, like “fever”.',
    ] },
    { icon: I.cal, title: 'Visits', go: 'visits', points: [
      'Tap <b>Add schedule</b> to add the usual checkups as yellow “To book” reminders.',
      'When you book one, tap <b>Booked it</b> and enter the real date and time.',
      'Write <b>questions to ask</b> before the visit and notes after. <b>Add to calendar</b> puts it in your phone’s calendar with reminders.',
    ] },
    { icon: I.pin, title: 'Places', go: 'places', points: [
      'Tap <b>+ Add</b> for the OB, hospital, pediatrician and pharmacy.',
      'Put it on the map: tap the little map, or use <b>Find address on map</b>.',
      'Every place gets <b>Call</b> and <b>Directions</b> buttons. <b>People</b> holds family and sitters; <b>Emergency</b> has key numbers.',
    ] },
    { icon: I.bottle, title: 'Log', go: 'log', points: [
      'One tap to log a feed, diaper, sleep, pumping, medicine, temperature or growth.',
      '<b>Sleep</b> starts a timer — tap <b>Woke up</b> to stop it. Breastfeeding has a timer too.',
      'Tap any entry to fix or delete it. With more than one child, pick the child first; <b>Everyone</b> shows them all.',
    ] },
    { icon: I.timer, title: 'When labor starts', points: [
      'Tap <b>It’s time</b> for Google Maps directions from where you are to your hospital, plus call and text buttons.',
      'The <b>Contraction timer</b>: tap at the start and the end of each contraction.',
      'It shows how long and how far apart, and tells you when you hit 5-1-1.',
      'From about 28 weeks, use the <b>Kick counter</b> daily. Fewer movements than usual: call the doctor.',
    ] },
    { icon: I.sync, title: 'Sync your two phones', points: [
      'Both phones on the <b>same Wi-Fi</b>, or one phone on the other’s <b>hotspot</b>.',
      'Tap the two-phone button at the top. One phone taps <b>Start</b>, the other <b>Join</b>.',
      'Join scans Start’s code, then Start scans Join’s code. Done — both phones have everything.',
      'No shared Wi-Fi? Use <b>Send sync file</b> over AirDrop or Nearby Share. Sync often — after visits and every day or two.',
    ] },
    { icon: I.gear, title: 'Settings & backup', points: [
      'The gear button: children, who is using this phone, PIN lock, reminders (Android app), light or dark look, map on or off.',
      'The moon button at the top turns on a dim red <b>night mode</b> for 3 a.m. feeds.',
      '<b>Save backup file</b> now and then and keep it somewhere safe.',
      'Checklist items you might buy have a <b>Shop</b> link to Amazon. Paste an Amazon link into your own item to link that exact product.',
      ...(install ? [install] : []),
    ] },
    { icon: I.heart, title: 'You’ve got this', points: [
      'The guide is general information, not medical advice — your doctor or midwife comes first.',
      'In an emergency, call <b>911</b>.',
      'Re-open this tour any time: <b>Settings → How to use the app</b>.',
    ], last: true },
  ];
}

export function shouldAutoOpen() { return !getPrefs().tourSeen; }

export function openTutorial(start = 0) {
  const S = steps();
  let i = Math.max(0, Math.min(S.length - 1, start));
  const s = sheet(`<div class="tour">
      <div class="tour-track" id="tr-track">${S.map((st, n) => `<section class="tour-step" data-n="${n}" aria-label="Step ${n + 1} of ${S.length}">
        <div class="tour-ico">${st.icon}</div>
        <div class="small muted">Step ${n + 1} of ${S.length}</div>
        <h2>${esc(st.title)}</h2>
        <ul>${st.points.map((p) => `<li>${p}</li>`).join('')}</ul>
        ${st.go ? `<button class="btn soft small" data-go="${st.go}">Take me there</button>` : ''}
      </section>`).join('')}</div>
      <div class="tour-dots" id="tr-dots">${S.map((_, n) => `<button aria-label="Go to step ${n + 1}" data-dot="${n}"></button>`).join('')}</div>
      <div class="row gap between"><button class="btn ghost" id="tr-back">Back</button><button class="btn ghost small" id="tr-skip">Skip</button><button class="btn" id="tr-next">Next</button></div>
    </div>`, { onClose: () => setPrefs({ tourSeen: true }) });
  const track = $('#tr-track', s);
  const show = (n, smooth = true) => {
    i = Math.max(0, Math.min(S.length - 1, n));
    track.scrollTo({ left: track.clientWidth * i, behavior: smooth ? 'smooth' : 'auto' });
    paint();
  };
  const paint = () => {
    s.querySelectorAll('[data-dot]').forEach((d) => d.classList.toggle('on', Number(d.dataset.dot) === i));
    $('#tr-back', s).disabled = i === 0;
    $('#tr-next', s).textContent = i === S.length - 1 ? 'Start using the app' : 'Next';
    $('#tr-skip', s).hidden = i === S.length - 1;
  };
  let t;
  track.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => { const n = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); if (n !== i) { i = n; paint(); } }, 80);
  });
  $('#tr-back', s).onclick = () => show(i - 1);
  $('#tr-next', s).onclick = () => (i === S.length - 1 ? closeSheet() : show(i + 1));
  $('#tr-skip', s).onclick = closeSheet;
  s.addEventListener('click', (e) => {
    const d = e.target.closest('[data-dot]');
    if (d) show(Number(d.dataset.dot));
    const g = e.target.closest('[data-go]');
    if (g) { closeSheet(); location.hash = '#' + g.dataset.go; }
  });
  s.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
  });
  requestAnimationFrame(() => show(i, false));
}
