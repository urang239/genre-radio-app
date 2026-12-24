import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBlock, cleanTitle, extract, readTitle } from '../js/icy.js';
const enc = (s) => new TextEncoder().encode(s);

test('reads a title that contains an apostrophe', () => {
  assert.equal(parseBlock(enc("StreamTitle='Photek - Into The 90's';StreamUrl='x';\0\0")), "Photek - Into The 90's");
});
test('reads old Cyrillic encoding', () => {
  assert.equal(parseBlock(Uint8Array.from([...enc("StreamTitle='"), 0xCA, 0xE8, 0xED, 0xEE, ...enc("';")])), 'Кино');
});
test('hides what is not a song', () => {
  for (const x of ['', ' - ', '{"status":1}', 'Publicitate', 'KracRadio']) assert.equal(cleanTitle(x, 'KracRadio Industrial'), '');
  assert.equal(cleanTitle('X - f0166667'), 'X');
  assert.equal(cleanTitle('Caldara - Sonata {+info: site.eu}'), 'Caldara - Sonata');
});
test('waits for the whole block', () => {
  const b = new Uint8Array(30); b[8] = 1;
  assert.equal(extract(b.subarray(0, 8), 8), null); assert.equal(extract(b.subarray(0, 20), 8), null); assert.equal(extract(b, 8).length, 16);
});
test('reads across chunks and hangs up', async () => {
  const text = enc("StreamTitle='Song A';".padEnd(32, '\0')), all = Uint8Array.from([...new Uint8Array(100), 2, ...text, ...new Uint8Array(500)]);
  let signal;
  const fetchFn = async (_, o) => { signal = o.signal; return new Response(new ReadableStream({ start(c) { for (let i = 0; i < all.length; i += 37) c.enqueue(all.slice(i, i + 37)); } })); };
  assert.equal(await readTitle({ url: 'x', name: 'n', metaint: 100 }, { fetchFn }), 'Song A'); assert.ok(signal.aborted);
});
