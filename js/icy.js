// Reads the current song from a radio stream. A stream that is asked for "Icy-MetaData" slips a short
// text block in between the audio every `metaint` bytes; we read up to the first block and hang up.

function decode(bytes) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { return new TextDecoder('windows-1251').decode(bytes); } // older Russian stations
}

/** The text inside StreamTitle='...', or '' */
export function parseBlock(bytes) {
  const text = decode(bytes).replace(/\0+$/, '');
  const m = /StreamTitle='([\s\S]*?)'(?:;|$)/.exec(text);
  return m ? m[1] : '';
}

/** A title worth showing, or '' for blanks, adverts, codes and the station naming itself */
export function cleanTitle(raw, stationName = '') {
  let t = raw.replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t || /^[{[<]/.test(t) || /^(https?:|publicitate|advert)/i.test(t)) return '';
  t = t.replace(/\{\+info.*$/i, '').replace(/^Rock ?FM - /i, '').replace(/ - f\d{5,}$/i, '').replace(/^[\s-]+|[\s-]+$/g, '');
  const half = t.split(' - ');
  if (half.length === 2 && half[0] === half[1]) t = half[0];
  const flat = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const a = flat(t), b = flat(stationName);
  if (!a || (b && (a === b || b.startsWith(a)))) return '';
  return t;
}

/** Finds the first metadata block in the bytes so far; null until enough has arrived */
export function extract(buf, metaint) {
  if (buf.length <= metaint) return null;
  const len = buf[metaint] * 16;
  if (buf.length < metaint + 1 + len) return null;
  return buf.subarray(metaint + 1, metaint + 1 + len);
}

export async function readTitle(station, { fetchFn = fetch, timeout = 12000 } = {}) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeout);
  try {
    const res = await fetchFn(station.url, { headers: { 'Icy-MetaData': '1' }, signal: ac.signal, cache: 'no-store' });
    if (!res.ok || !res.body) return '';
    const metaint = Number(res.headers.get('icy-metaint')) || station.metaint;
    const max = metaint + 1 + 255 * 16;
    const buf = new Uint8Array(max);
    const reader = res.body.getReader();
    let n = 0;
    while (n < max) {
      const { done, value } = await reader.read();
      if (done) break;
      const part = value.subarray(0, max - n);
      buf.set(part, n);
      n += part.length;
      const block = extract(buf.subarray(0, n), metaint);
      if (block) return cleanTitle(parseBlock(block), station.name);
    }
    return '';
  } finally {
    clearTimeout(timer);
    ac.abort();
  }
}
