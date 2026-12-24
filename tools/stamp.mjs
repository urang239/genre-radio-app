// Writes sw.js: the list of files the app keeps for opening offline, and a version that changes when any of them does.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root));
const text = (b) => Buffer.from(b.toString('latin1').replaceAll('\r\n', '\n'), 'latin1'); // same stamp on Windows and elsewhere
export function build() {
  const files = ['index.html', 'app.css', 'manifest.webmanifest', ...['js', 'fonts', 'icons', 'art', 'dancers'].flatMap((d) => readdirSync(new URL(d + '/', root)).sort().map((f) => `${d}/${f}`))].filter((f) => !f.endsWith('.txt'));
  const hash = createHash('sha256');
  for (const f of files) hash.update(f).update(/\.(png|webp|woff2)$/.test(f) ? read(f) : text(read(f)));
  return `// Written by tools/stamp.mjs. Run \`npm run stamp\` after changing the app; do not edit by hand.
const CACHE = 'genre-radio-${hash.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(['./', ...files.slice(1)], null, 2)};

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
`;
}
if (process.argv[1]?.endsWith('stamp.mjs')) { writeFileSync(new URL('sw.js', root), build()); console.log('sw.js written'); }
