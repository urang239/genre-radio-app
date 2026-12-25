// Temporary: tries candidate stations from the published site's address and reads two titles from each.
import { parseBlock, cleanTitle } from '../js/icy.js';
const O = 'https://urang239.github.io';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const L = `CONTROL Наше|https://nashe1.hostingradio.ru/nashe-128.mp3
CONTROL Paradise|https://stream.radioparadise.com/rock-128
Наше 2.0|https://nashe1.hostingradio.ru:18000/nashe20-128.mp3
Наше 2.0 b|https://nashe1.hostingradio.ru/nashe20-128.mp3
Классик рок|https://nashe1.hostingradio.ru/nasheclassic.mp3
Щас спою|https://nashe1.hostingradio.ru/nashesongs.mp3
Maximum Russian Rock|https://maximum-russian.hostingradio.ru/maxrussian96.aacp
РуРок|https://zaycevfm.cdnvideo.ru/ZaycevFM_rurock_256.mp3
Авторадио srv11|https://srv11.gpmradio.ru:8443/stream/pro/aac/64/42
Авторадио srv01|https://srv01.gpmradio.ru:8443/stream/pro/aac/64/42
KEXP|https://edg1-iad-kexp.streamguys1.com/kexp64.aac
KEXP b|https://kexp.streamguys1.com/kexp160.aac
The Current|https://current.stream.publicradio.org/current.mp3
Ultra|https://nashe1.hostingradio.ru/ultra-128.mp3
BOB Classic|https://streams.radiobob.de/bob-classicrock/mp3-192/streams.radiobob.de/
WALM|https://icecast.walmradio.com:8443/classic
Psychedelicized|https://stream.psychedelicized.com/listen/psychedelicized/radio.mp3
Krautrock-World|https://krautrockworld.stream.laut.fm/krautrockworld
TotalRock|https://s3.citrus3.com:8056/stream
Maximum|https://maximum.hostingradio.ru/maximum96.aacp
Record Rock|https://radiorecord.hostingradio.ru/rock96.aacp`.split('\n').map((x) => x.split('|'));
async function get(url, extra, secs, fn) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), secs * 1000);
  try { return await fn(await fetch(url, { signal: ac.signal, headers: { 'User-Agent': UA, Origin: O, Referer: O + '/', ...extra } })); }
  catch (e) { return 'ERR ' + e.name + ' ' + (e.cause?.code || ''); }
  finally { clearTimeout(t); ac.abort(); }
}
async function check([name, url]) {
  const play = await get(url, {}, 20, async (r) => {
    let n = 0; if (r.ok) for await (const c of r.body) { n += c.length; if (n > 40000) break; }
    return `${r.ok && n > 40000 ? 'PLAYS' : 'BAD'} ${r.status} ${r.headers.get('content-type')} ${n} cors=${r.headers.get('access-control-allow-origin')} final=${r.url === url ? 'same' : r.url.slice(0, 130)}`;
  });
  const icy = await get(url, { 'Icy-MetaData': '1' }, 45, async (r) => {
    const mi = Number(r.headers.get('icy-metaint')); if (!mi) return 'no metaint';
    let buf = Buffer.alloc(0), titles = [], left = mi;
    for await (const c of r.body) {
      buf = Buffer.concat([buf, c]);
      while (buf.length > left) {
        const len = buf[left] * 16; if (buf.length < left + 1 + len) break;
        if (len) { const raw = parseBlock(buf.subarray(left + 1, left + 1 + len)); titles.push(`${raw} => ${cleanTitle(raw, name)}`); }
        buf = buf.subarray(left + 1 + len);
        if (titles.length) return `metaint=${mi} exposed=${r.headers.get('access-control-expose-headers')} cors=${r.headers.get('access-control-allow-origin')} name=${r.headers.get('icy-name')} title=${titles}`;
      }
    }
    return `metaint=${mi} no titles`;
  });
  const pre = await (async () => { try { const r = await fetch(url, { method: 'OPTIONS', signal: AbortSignal.timeout(12000), headers: { Origin: O, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'icy-metadata' } }); const s = `${r.status} allow-origin=${r.headers.get('access-control-allow-origin')} allow-headers=${r.headers.get('access-control-allow-headers')}`; r.body?.cancel().catch(() => {}); return s; } catch (e) { return 'ERR ' + e.name; } })();
  return `${name}\n   ${play}\n   icy: ${icy}\n   preflight: ${pre}`;
}
const out = (await Promise.all(L.map(check)));
for (let i = 0; i < out.length; i += 7) console.log('::notice title=stations::' + out.slice(i, i + 7).join('\n').replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A'));
process.exit(0);
