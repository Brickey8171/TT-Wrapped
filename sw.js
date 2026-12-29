// Service Worker: hält alle Dateien der App offline bereit.
// Online wird immer zuerst die neue Version geladen, deshalb muss hier
// bei Änderungen keine Versionsnummer erhöht werden.
// Deine Datei kommt hier nie vorbei.
const CACHE = 'tt-wrapped';
const WARTEN = 3000;
const DATEIEN = [
  './',
  'manifest.webmanifest',
  'css/menue.css',
  'js/gemeinsam.js',
  'js/menue.js',
  'tiktok/',
  'tiktok/css/style.css',
  'tiktok/js/core.js',
  'tiktok/js/karten.js',
  'tiktok/js/app.js',
  'vendor/jszip.min.js',
  'fonts/dela-gothic-one-latin-400.woff2',
  'fonts/dela-gothic-one-latin-ext-400.woff2',
  'fonts/instrument-sans-latin-400.woff2',
  'fonts/instrument-sans-latin-600.woff2',
  'fonts/instrument-sans-latin-700.woff2',
  'fonts/instrument-sans-latin-ext-400.woff2',
  'fonts/instrument-sans-latin-ext-600.woff2',
  'fonts/instrument-sans-latin-ext-700.woff2',
  'instagram/',
  'instagram/css/style.css',
  'instagram/js/zip.js',
  'instagram/js/core.js',
  'instagram/js/karten.js',
  'instagram/js/app.js',
  'icons/icon.svg',
  'icons/tiktok.svg',
  'icons/tiktok-touch.png',
  'icons/instagram.svg',
  'icons/instagram-touch.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(antwort(e));
});

async function antwort(e) {
  const cache = await caches.open(CACHE);
  const seite = /\/(tiktok|instagram)\//.exec(e.request.url)?.[1];
  const suche = e.request.mode === 'navigate' ? (seite ? `${seite}/` : './') : e.request;
  const gespeichert = await cache.match(suche, { ignoreSearch: true });
  const netz = fetch(e.request, { cache: 'no-cache' }).then(async (r) => {
    if (r.ok && gespeichert) await cache.put(suche, r.clone());
    return r;
  });
  if (!gespeichert) return netz;
  e.waitUntil(netz.catch(() => {}));
  // Kein oder sehr langsames Internet: gespeicherte Datei nehmen
  const zeit = new Promise((ok) => setTimeout(ok, WARTEN, gespeichert.clone()));
  return Promise.race([netz.catch(() => gespeichert.clone()), zeit]);
}
