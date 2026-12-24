// Written by tools/stamp.mjs. Run `npm run stamp` after changing the app; do not edit by hand.
const CACHE = 'genre-radio-3fff0bef43b4';
const FILES = [
  "./",
  "app.css",
  "manifest.webmanifest",
  "js/app.js",
  "js/dancers.js",
  "js/icy.js",
  "js/media.js",
  "js/player.js",
  "js/stations.js",
  "fonts/fonts.css",
  "fonts/manrope-cyrillic.woff2",
  "fonts/manrope-latin-ext.woff2",
  "fonts/manrope-latin.woff2",
  "fonts/onest-cyrillic.woff2",
  "fonts/onest-latin-ext.woff2",
  "fonts/onest-latin.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "art/classical.png",
  "art/house.png",
  "art/industrial.png",
  "art/jazz.png",
  "art/jungle.png",
  "art/rock.png",
  "art/russian-rock.png",
  "art/techno.png",
  "art/trip-hop.png"
];

self.addEventListener('install', (e) => e.waitUntil(
  caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('genre-radio-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return; // never touch the radio
  e.respondWith(caches.open(CACHE).then(async (c) =>
    (await c.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true })) || fetch(request)));
});
