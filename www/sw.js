// Offline cache for the web version. Bump VERSION on every release.
const VERSION = 'ls-1.5.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/config.js', 'js/util.js', 'js/store.js', 'js/sync.js', 'js/content.js', 'js/baby.js', 'js/kids.js', 'js/tutorial.js', 'js/shop.js', 'js/growth.js', 'js/who-lms.js', 'js/photos.js', 'js/plan.js', 'js/care.js', 'js/lock.js', 'js/remind.js',
  'js/guide.js', 'js/visits.js', 'js/places.js', 'js/log.js', 'js/tools.js',
  'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/qrcode.min.js', 'vendor/jsQR.min.js', 'vendor/capacitor-bridge.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // map tiles etc. go straight to the network
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
