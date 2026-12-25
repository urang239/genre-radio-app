// Temporary: tries candidate stations from the published site's address and reads two titles from each.
import { parseBlock, cleanTitle } from '../js/icy.js';
const O = 'https://urang239.github.io';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const L = `MaxRussian rmg|https://rmg.hostingradio.ru/maxrussian96.aacp
MaxRussian main|https://maximum.hostingradio.ru/maxrussian96.aacp
MaxRussian 80|https://icecast01.hostingradio.ru:80/maxrussian96.aacp
NewRussians rmg|https://rmg.hostingradio.ru/maxnewrussians96.aacp
NewRussians old|https://maximum-newrussians.hostingradio.ru/maxnewrussians96.aacp
RuRock zaycev|https://zaycev.hostingradio.ru/ZaycevFM_rurock_256.mp3
RuRock http cdn|https://radio.zaycev.fm:9002/ZaycevFM(128)
TotalRock|https://s3.citrus3.com:8056/stream
WALM|https://icecast.walmradio.com:8443/classic
BOB|https://streams.radiobob.de/bob-classicrock/mp3-192/streams.radiobob.de/
Щас спою|https://nashe1.hostingradio.ru/nashesongs.mp3
Record Rock|https://radiorecord.hostingradio.ru/rock96.aacp
Psychedelicized|https://stream.psychedelicized.com/listen/psychedelicized/radio.mp3`.split('\n').map((x) => x.split('|'));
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
  const icy = await get(url, { 'Icy-MetaData': '1' }, 115, async (r) => {
    const mi = Number(r.headers.get('icy-metaint')); if (!mi) return 'no metaint';
    const t0 = Date.now(); let buf = Buffer.alloc(0), titles = [], left = mi;
    for await (const c of r.body) {
      buf = Buffer.concat([buf, c]);
      while (buf.length > left) {
        const len = buf[left] * 16; if (buf.length < left + 1 + len) break;
        if (len) { const raw = parseBlock(buf.subarray(left + 1, left + 1 + len)); titles.includes(raw) || titles.push(raw); }
        buf = buf.subarray(left + 1 + len);
        if (titles.length && Date.now() - t0 > 100000) return `metaint=${mi} exposed=${r.headers.get('access-control-expose-headers')} cors=${r.headers.get('access-control-allow-origin')} name=${r.headers.get('icy-name')} titles=${titles.join(' | ')}`;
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
