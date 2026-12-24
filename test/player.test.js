import test from 'node:test';
import assert from 'node:assert/strict';
import { Player, RULES } from '../js/player.js';
import { GENRES, STATIONS, byId } from '../js/stations.js';

class FakeAudio extends EventTarget {
  paused = true; currentTime = 0; src = '';
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; this.fire('pause'); }
  fire(n) { this.dispatchEvent(new Event(n)); }
}
function setup(opts = {}) {
  let t = 1e6; const mem = new Map();
  const audio = new FakeAudio(), titles = [];
  const p = new Player({ audio, now: () => t, random: () => 0.5, readTitle: async () => titles.length > 1 ? titles.shift() : titles[0] ?? '',
    storage: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }, ...opts });
  const notices = []; p.addEventListener('notice', (e) => notices.push(e.text));
  const flush = () => new Promise((r) => setImmediate(r));
  const run = async (ms) => { for (const end = t + ms; t < end;) { t += 1000; if (!audio.paused) audio.currentTime++; p.tick(); await flush(); } };
  return { p, audio, titles, notices, run, mem, wait: (ms) => { t += ms; p.tick(); }, live: (id) => { p.tune(byId(id)); audio.fire('playing'); } };
}

test('stations: unique ids, secure addresses, all nine genres', () => {
  assert.equal(new Set(STATIONS.map((x) => x.id)).size, STATIONS.length);
  assert.equal(GENRES.length, 9);
  for (const x of STATIONS) assert.match(x.url, /^https:/);
});
test('tuning goes live, picks a new dancer and remembers the station', () => {
  const { p, audio, mem } = setup(); const d = p.dance;
  p.tune(byId('wqxr'));
  assert.equal(p.status, 'tuning'); assert.notEqual(p.dance, d);
  audio.fire('playing');
  assert.equal(p.status, 'live');
  assert.deepEqual(JSON.parse(mem.get('genre-radio')).recent, ['wqxr']);
});
test('tapping the station that is playing changes nothing', () => {
  const { p, live } = setup(); live('wqxr'); const d = p.dance, turn = p.turn;
  p.tune(byId('wqxr')); assert.equal(p.dance, d); assert.equal(p.turn, turn);
});
test('stop then play reconnects to the live broadcast', () => {
  const { p, audio, live } = setup(); live('wqxr'); p.stop(); audio.src = '';
  p.play(); assert.equal(audio.src, byId('wqxr').url);
});
test('a phone call pausing the audio shows as stopped', () => {
  const { p, audio, live } = setup(); live('wqxr'); audio.pause(); assert.equal(p.status, 'stopped');
});
test('a silent station is off air: say so and try the next in the genre', async () => {
  const { p, run, notices } = setup(); p.tune(byId('jungletrain')); await run(RULES.tuneTimeout + 2000);
  assert.equal(p.station.id, 'jungle-planet'); assert.match(notices[0], /Jungletrain is off air. Trying Jungle Planet/);
});
test('when a whole genre is silent it gives up instead of looping', async () => {
  const { p, run, notices } = setup(); p.tune(byId('jungletrain')); await run(4 * (RULES.tuneTimeout + 2000));
  assert.equal(p.status, 'failed'); assert.match(notices.at(-1), /No Jungle station/);
});
test('offline: no skipping through stations', () => {
  const { p, audio, notices } = setup({ online: () => false }); p.tune(byId('wqxr')); audio.fire('error');
  assert.equal(p.status, 'failed'); assert.equal(p.station.id, 'wqxr'); assert.match(notices[0], /offline/);
});
test('a dropped stream reconnects once, then moves on', () => {
  const { p, audio, live } = setup(); live('wqxr'); audio.fire('error');
  assert.equal(p.station.id, 'wqxr'); audio.fire('playing'); audio.fire('error');
  assert.equal(p.station.id, 'classic-fm-calm');
});
test('frozen audio reconnects', () => {
  const { p, live, wait } = setup(); live('wqxr'); wait(RULES.stallTimeout + 1000); assert.equal(p.status, 'tuning');
});
test('change every song: follows reported song changes', async () => {
  const { p, titles, live, run } = setup(); titles.push('A'); live('trip-radio'); p.setEvery(true);
  await run(60000); assert.equal(p.station.id, 'trip-radio'); assert.equal(p.title, 'A');
  titles[0] = 'B'; await run(25000); assert.notEqual(p.station.id, 'trip-radio');
});
test('change every song: a change right after tuning in does not count', async () => {
  const { p, titles, live, run } = setup(); titles.push('A', 'B'); live('trip-radio'); p.setEvery(true);
  await run(28000); assert.equal(p.station.id, 'trip-radio'); assert.equal(p.title, 'B');
});
test('change every song: about 4 minutes where songs are not reported', async () => {
  const { p, live, run } = setup(); live('fip-jazz'); p.setEvery(true);
  await run(RULES.untitledSwitch - 5000); assert.equal(p.station.id, 'fip-jazz');
  await run(8000); assert.notEqual(p.station.id, 'fip-jazz');
});
test('with the switch off a new song only updates the title', async () => {
  const { p, titles, live, run } = setup(); titles.push('A'); live('trip-radio'); await run(60000); titles[0] = 'B'; await run(25000);
  assert.equal(p.station.id, 'trip-radio'); assert.equal(p.title, 'B');
});
test('sleep timer stops the radio', async () => {
  const { p, live, run } = setup(); live('fip-jazz'); p.cycleSleep(); assert.equal(p.sleep, 15);
  await run(14 * 60000); assert.equal(p.status, 'live'); assert.equal(p.sleepLeft, 1);
  await run(61000); assert.equal(p.status, 'stopped'); assert.equal(p.sleep, 0);
});
test('favourites flip and survive a restart; unknown stations are dropped', () => {
  const { p, mem } = setup(); p.flip('wqxr'); p.flip('uzic'); p.flip('wqxr');
  const kept = JSON.parse(mem.get('genre-radio')); assert.deepEqual(kept.saved, ['uzic']);
  const again = setup({ storage: { getItem: () => JSON.stringify({ saved: ['uzic', 'gone'], last: 'uzic' }), setItem() {} } }).p;
  assert.deepEqual(again.saved, ['uzic']); assert.equal(again.station.id, 'uzic');
});
test('random is never the same station; next and previous wrap around', () => {
  const { p } = setup(); p.tune(byId('dnb-uk')); p.next(); assert.equal(p.station.id, 'jungletrain'); p.prev(); assert.equal(p.station.id, 'dnb-uk');
  for (let i = 0; i < 20; i++) { const was = p.station.id; p.randomTune(); assert.notEqual(p.station.id, was); }
});
