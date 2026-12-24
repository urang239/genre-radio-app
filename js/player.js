// What is playing and what happens next. No screen code in here, so it can be tested without a browser.
import { STATIONS, byId } from './stations.js';

const MIN = 60000;
export const RULES = {
  tuneTimeout: 15000,      // no sound after this long: the station is off air
  stallTimeout: 20000,     // sound stopped moving: reconnect
  titleEvery: 20000,       // how often to look for a new song
  minStay: 30000,          // a song change this soon after tuning in does not count
  untitledSwitch: 4 * MIN, // "Change every song" on a station that does not report songs
  titledSwitch: 20 * MIN,  // ... and the longest we wait on one that does
  sleep: [0, 15, 30, 60]
};
const KEY = 'genre-radio';

export class Player extends EventTarget {
  constructor({ audio, readTitle, storage, now = Date.now, random = Math.random, dancers = 5, online = () => true }) {
    super();
    Object.assign(this, { audio, readTitle, storage, now, random, dancers, online });
    let kept = {};
    try { kept = JSON.parse(storage?.getItem(KEY)) || {}; } catch { /* start fresh */ }
    const known = (ids) => (Array.isArray(ids) ? ids : []).filter(byId);
    this.saved = known(kept.saved);
    this.recent = known(kept.recent);
    this.station = byId(kept.last) || STATIONS[0];
    this.status = 'stopped'; // stopped | tuning | live | failed
    this.title = '';
    this.every = false;
    this.sleep = 0;
    this.dance = Math.floor(random() * dancers);
    this.tried = new Set();
    this.turn = 0; // goes up on every tune or stop, so late answers for an old station are ignored

    audio.addEventListener('playing', () => this.#onPlaying());
    audio.addEventListener('error', () => { if (this.active) this.#dropped(); });
    audio.addEventListener('ended', () => { if (this.active) this.#dropped(); });
    // A phone call or another app can pause us. Changing station also pauses, but then we are 'tuning'.
    audio.addEventListener('pause', () => { if (this.status === 'live' && audio.paused) this.stop(); });
    audio.addEventListener('timeupdate', () => this.tick()); // keeps the clock going on a locked phone
  }

  get active() { return this.status === 'live' || this.status === 'tuning'; }
  get genre() { return this.station.genre; }
  isSaved(id) { return this.saved.includes(id); }

  #save() {
    try { this.storage?.setItem(KEY, JSON.stringify({ saved: this.saved, recent: this.recent, last: this.station.id })); }
    catch { /* private browsing or full storage: keep playing */ }
  }
  #emit(how = '') { this.dispatchEvent(Object.assign(new Event('change'), { how })); }
  #say(text) { this.dispatchEvent(Object.assign(new Event('notice'), { text })); }

  /** how: pick | next | prev | random | auto, used only to choose an animation */
  tune(station, how = 'pick') {
    if (this.active && station.id === this.station.id) return;
    this.tried.clear();
    this.#start(station, how, true);
  }

  #start(station, how, newDance) {
    const turn = ++this.turn;
    this.station = station;
    this.status = 'tuning';
    this.title = this.song = '';
    this.sawTitle = this.reading = false;
    this.misses = 0;
    this.tuneBy = this.now() + RULES.tuneTimeout;
    if (newDance) this.dance = (this.dance + 1 + Math.floor(this.random() * (this.dancers - 1))) % this.dancers;
    this.recent = [station.id, ...this.recent.filter((x) => x !== station.id)].slice(0, 20);
    this.#save();
    this.audio.src = station.url; // always a fresh connection, so play means live and not where we paused
    const p = this.audio.play();
    p?.catch?.((e) => {
      if (turn !== this.turn) return;
      if (e.name === 'NotAllowedError') this.stop();
      else if (e.name !== 'AbortError') this.#offAir();
    });
    this.#emit(how);
  }

  #onPlaying() {
    if (this.status !== 'tuning') return;
    this.status = 'live';
    this.tried.clear();
    this.since = this.moved = this.now();
    this.lastTime = this.audio.currentTime;
    this.readAt = this.now() + 1500;
    this.#emit();
  }

  #dropped() {
    if (this.status === 'live' && !(this.now() - this.retriedAt < MIN)) {
      this.retriedAt = this.now();
      this.#start(this.station, 'retry', false);
    } else this.#offAir();
  }

  #offAir() {
    const was = this.station, list = was.genre.stations;
    this.tried.add(was.id);
    const at = list.findIndex((x) => x.id === was.id);
    const next = list.map((_, i) => list[(at + 1 + i) % list.length]).find((x) => !this.tried.has(x.id));
    if (!this.online() || !next) {
      this.turn++;
      this.status = 'failed';
      this.audio.pause();
      this.#emit();
      this.#say(this.online() ? `No ${was.genre.name} station is answering right now.` : 'You are offline. Radio needs a connection.');
      return;
    }
    this.#say(`${was.name} is off air. Trying ${next.name}.`);
    this.#start(byId(next.id), 'next', true);
  }

  stop() {
    if (!this.active) return;
    this.turn++;
    this.status = 'stopped';
    this.title = this.song = '';
    this.audio.pause();
    this.#emit();
  }
  play() { if (!this.active) { this.tried.clear(); this.#start(this.station, 'play', true); } }
  toggle() { if (this.active) this.stop(); else this.play(); }

  #step(by) {
    const list = this.genre.stations, i = list.findIndex((x) => x.id === this.station.id);
    this.tune(byId(list[(i + by + list.length) % list.length].id), by > 0 ? 'next' : 'prev');
  }
  next() { this.#step(1); }
  prev() { this.#step(-1); }
  randomTune(how = 'random') {
    const pool = STATIONS.filter((x) => x.id !== this.station.id);
    this.tune(pool[Math.floor(this.random() * pool.length)], how);
  }

  flip(id) {
    this.saved = this.isSaved(id) ? this.saved.filter((x) => x !== id) : [id, ...this.saved];
    this.#save();
    this.#emit('saved');
  }
  setEvery(on) {
    this.every = on;
    this.everyAt = this.now();
    this.#emit('every');
  }
  cycleSleep() {
    const T = RULES.sleep;
    this.sleep = T[(T.indexOf(this.sleep) + 1) % T.length];
    this.sleepAt = this.now() + this.sleep * MIN;
    this.#emit('sleep');
  }
  get sleepLeft() { return this.sleep ? Math.max(1, Math.ceil((this.sleepAt - this.now()) / MIN)) : 0; }

  /** Called about once a second, by a timer and by the audio itself */
  tick() {
    const t = this.now();
    if (this.sleep && t >= this.sleepAt) {
      this.sleep = 0;
      if (this.active) this.stop(); else this.#emit('sleep');
      return;
    }
    if (this.status === 'tuning' && t > this.tuneBy) return this.#offAir();
    if (this.status !== 'live') return;

    if (this.audio.currentTime !== this.lastTime) { this.lastTime = this.audio.currentTime; this.moved = t; }
    else if (t - this.moved > RULES.stallTimeout) return this.#dropped();

    if (this.every) {
      const from = Math.max(this.since, this.everyAt);
      if (t - from > (this.sawTitle ? RULES.titledSwitch : RULES.untitledSwitch)) return this.randomTune('auto');
    }
    if (this.station.titles && !this.reading && this.misses < 3 && t >= this.readAt) this.#look();
  }

  async #look() {
    const turn = this.turn;
    this.reading = true;
    let title = null;
    try { title = await this.readTitle(this.station); } catch { /* counted below */ }
    if (turn !== this.turn) return;
    this.reading = false;
    this.readAt = this.now() + RULES.titleEvery;
    if (title === null) { this.misses++; return; }
    this.misses = 0;
    const changed = title && title !== this.song, hadSong = !!this.song;
    if (changed) {
      this.song = title;
      this.sawTitle = true;
      if (hadSong && this.every && this.now() - this.since > RULES.minStay) return this.randomTune('auto');
    }
    if (title !== this.title) { this.title = title; this.#emit('title'); }
  }
}
