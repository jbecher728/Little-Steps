// Feeding and medicine reminders. Phone notifications only work in the Android app
// (the web version can't schedule them reliably).
import { getPrefs, isNative, toast } from './util.js';

const LN = () => (isNative() ? window.CapBridge?.LocalNotifications : null);
export const remindersAvailable = () => !!LN();

// Notification ids must be 32-bit ints: hash a string key.
function nid(key) { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) || 1; }

export async function ensurePermission() {
  const L = LN();
  if (!L) return false;
  try {
    let p = await L.checkPermissions();
    if (p.display !== 'granted') p = await L.requestPermissions();
    return p.display === 'granted';
  } catch { return false; }
}

async function schedule(key, at, title, body) {
  const L = LN();
  if (!L || at <= Date.now()) return;
  try {
    await L.cancel({ notifications: [{ id: nid(key) }] }).catch(() => {});
    await L.schedule({ notifications: [{ id: nid(key), title, body, schedule: { at: new Date(at), allowWhileIdle: true } }] });
  } catch (e) { console.warn(e); }
}

// After a feed is logged: one reminder per child, replaced by each new feed.
export async function afterFeed(entry, kidLabel) {
  const h = Number(getPrefs().feedRemind || 0);
  if (!h || !LN()) return;
  if (!(await ensurePermission())) return toast('Allow notifications for Little Steps to get feeding reminders');
  const when = new Date(entry.t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  await schedule(`feed:${entry.kid || ''}`, entry.t + h * 3600000, 'Feeding reminder', `${kidLabel ? kidLabel + '’s' : 'The'} last feed was at ${when}.`);
}

// After a medicine is logged with "hours between doses".
export async function afterMed(entry, kidLabel) {
  if (getPrefs().medRemind === false || !entry.every || !LN()) return;
  if (!(await ensurePermission())) return;
  await schedule(`med:${entry.kid || ''}:${(entry.name || '').toLowerCase()}`, entry.t + entry.every * 3600000, 'Medicine', `${kidLabel ? kidLabel + ': ' : ''}the next dose of ${entry.name} is allowed now, if needed. Check the label or your pediatrician’s instructions.`);
}
