// Checks every station the way the published site would reach it: node tools/probe.mjs [site address]
// Or try candidates: node tools/probe.mjs https://site/ "Name|https://stream" ...
import { STATIONS } from '../js/stations.js';
const [site = 'https://urang239.github.io/', ...extra] = process.argv.slice(2);
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const list = extra.length ? extra.map((x) => x.split('|')).map(([name, url]) => ({ name, url })) : STATIONS;
let bad = 0;
async function probe({ name, url }) {
  const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { 'User-Agent': UA, Referer: site, Origin: new URL(site).origin } });
    const type = r.headers.get('content-type') || '';
    let n = 0;
    if (r.ok) for await (const c of r.body) { n += c.length; if (n > 40000) break; }
    const ok = r.ok && n > 40000 && /audio\/(mpeg|aac|aacp|mp4)/.test(type) && r.url.startsWith('https:');
    if (!ok) bad++;
    return `${ok ? 'ok ' : 'BAD'} ${name}: ${r.status} ${type} ${n} bytes, cors ${r.headers.get('access-control-allow-origin')} ${ok ? '' : r.url}`;
  } catch (e) { bad++; return `BAD ${name}: ${e.name} ${e.cause?.code || ''}`; }
  finally { clearTimeout(timer); ac.abort(); }
}
for (const line of await Promise.all(list.map(probe))) console.log(line);
process.exit(bad ? 1 : 0);
