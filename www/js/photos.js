// Photos for the "Firsts" memory book. Kept in IndexedDB on the phone (too big for the main store),
// shrunk before saving, and copied to the other phone during sync.
const DB = 'bf.photos', ST = 'p';
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(ST, mode);
    const out = fn(t.objectStore(ST));
    t.oncomplete = () => res(out?.result ?? out);
    t.onerror = () => rej(t.error);
  });
}
export const putPhoto = (id, dataUrl) => tx('readwrite', (s) => s.put(dataUrl, id));
export const getPhoto = (id) => tx('readonly', (s) => s.get(id)).catch(() => null);
export const delPhoto = (id) => tx('readwrite', (s) => s.delete(id)).catch(() => {});
export const photoIds = () => tx('readonly', (s) => s.getAllKeys()).catch(() => []);

// Shrink a picked image file to a JPEG data URL (max 1024 px on the long side).
export function shrink(file, max = 1024, q = 0.75) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read that picture')); };
    img.src = url;
  });
}
export const isPhotoData = (s) => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length < 3_000_000;
