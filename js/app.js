import { GENRES, STATIONS, byId } from './stations.js';
import { readTitle } from './icy.js';
import { Player } from './player.js';
import { mountDancer, DANCERS } from './dancers.js';
import { connectLockScreen } from './media.js';

const app = document.getElementById('app');
const audio = document.getElementById('audio');
const player = new Player({ audio, readTitle, storage: localStorage, dancers: DANCERS.length, online: () => navigator.onLine });
connectLockScreen(player);

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (sel, root = app) => root.querySelector(sel);
const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];
const SPRING = 'cubic-bezier(.2, 1.2, .3, 1)', OUT = 'cubic-bezier(.2, .8, .2, 1)';
const move = (el, frames, opts) => (calm.matches || !el ? null : el.animate(frames, { duration: 360, easing: OUT, ...opts }));

// ---------- pieces of screen ----------
const svg = (d, size, w = 1.8) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const solid = (d, size, cls = '') => `<svg class="${cls}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;
const I = {
  heart: 'M12 20.5C5 15.5 3 12 3 8.7A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 9 2.1c0 3.3-2 6.8-9 11.8z',
  back: 'M15 5l-7 7 7 7', more: 'M9.5 6l6 6-6 6', stop: 'M7 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', play: 'M8 4.8v14.4L19.5 12z',
  skip: 'M5 5v14l10.5-7z M17 5h2.5v14H17z', note: 'M9 17.5V5.5l11-2v12 M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M20 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  recent: 'M3.5 12a8.5 8.5 0 1 0 2.8-6.3L3.5 8 M3.5 3.5V8H8 M12 7.5V12l3 2',
  random: 'M3 7h3.5C11.5 7 12.5 17 17.5 17H21 M18 14l3 3-3 3 M3 17h3.5c1.7 0 2.9-1.1 3.9-2.6 M13.4 9.6C14.4 8.1 15.7 7 17.5 7H21 M18 4l3 3-3 3',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l2.5 2 M9.5 2.5h5'
};
const vars = (g) => `--grad:${g.grad};--line:${g.line};--tint:${g.tint};--tile:${g.tile}`;
const tile = (g, size, icon) => `<span class="tile" style="--s:${size}px" aria-hidden="true">${svg(g.icon, icon)}<i class="eq"><b></b><b></b><b></b></i></span>`;
const playButton = (size, icon) => `<button class="playbtn" data-do="toggle" style="--s:${size}px">${solid(I.stop, icon, 'i-stop')}${solid(I.play, icon, 'i-play')}<span class="ring" aria-hidden="true"></span></button>`;
const heart = (size) => `<span class="heart" aria-hidden="true">${svg(I.heart, size)}${solid(I.heart, size, 'full')}</span>`;
const backButton = `<button class="square" data-do="back" aria-label="Back">${svg(I.back, 22, 2.2)}</button>`;

function row(s, i, showGenre) {
  return `<li class="row" data-id="${s.id}" style="${vars(s.genre)};--i:${Math.min(i, 12)}"><span class="wash" aria-hidden="true"></span>
    <button class="tune" data-do="tune">${tile(s.genre, 46, 23)}<span class="two"><span class="name">${s.name}</span><span class="sub" data-place="${showGenre ? s.genre.name : s.place}"></span></span></button>
    <button class="fav" data-do="flip">${heart(22)}</button></li>`;
}
const mini = () => `<section class="mini now" style="${vars(player.genre)}" aria-label="Now playing"><button class="open" data-do="player"><span class="tilebox"></span><span class="two"><span class="name" data-name></span><span class="sub" data-status></span></span></button>${playButton(50, 24)}</section>`;

const SCREENS = {
  home: () => `<header class="brand"><span class="logo" aria-hidden="true"><i></i><i></i><i></i></span><div><h1>Genre Radio</h1><p>Live stations by genre</p></div></header>
    <section class="live now" style="${vars(player.genre)}" aria-label="Now playing"><div class="onair"><i aria-hidden="true"></i><span data-live></span></div>
      <div class="liverow"><button class="open" data-do="player"><span class="tilebox"></span><span class="two"><span class="name" data-name></span><span class="sub" data-genre></span></span></button>${playButton(58, 28)}</div>
      <div class="song" data-song>${svg(I.note, 17, 2)}<span></span></div></section>
    <main class="scroll"><h2>GENRES</h2><div class="genres">${GENRES.map((g, i) => `<button class="card" data-do="genre" data-genre-id="${g.id}" style="${vars(g)};--i:${i}">
      <span class="ghost" aria-hidden="true">${g.ghost}</span>${tile(g, 50, 26)}<span class="two"><span class="name">${g.name}</span><span class="sub">${g.sub}</span></span><span class="chev" aria-hidden="true">${svg(I.more, 19, 2.2)}</span></button>`).join('')}</div></main>`,
  genre: (id) => {
    const g = GENRES.find((x) => x.id === id);
    return `${backButton}<div class="hero" style="${vars(g)}"><span class="ghost" aria-hidden="true">${g.ghost}</span>${tile(g, 72, 38)}<div><h1>${g.name}</h1><p>${g.sub}</p></div></div>
      <ul class="scroll rows">${g.stations.map((s, i) => row(byId(s.id), i)).join('')}</ul>${mini()}`;
  },
  saved: () => list('Favourites', player.saved, 'Tap the heart on any station to keep it here.'),
  recent: () => list('Recent', player.recent, 'Stations you play will show up here.'),
  player: () => `<div class="top">${backButton}<button class="every" data-do="every" aria-pressed="false">Change every song<span class="knob" aria-hidden="true"></span></button></div>
    <div class="art" style="${vars(player.genre)}"></div>
    <div class="about"><h1 data-name></h1><p data-status></p><p class="song" data-song>${svg(I.note, 17, 2)}<span></span></p></div>
    <div class="controls" style="${vars(player.genre)}"><button data-do="flip" class="fav">${heart(28)}</button><button data-do="prev" class="prev" aria-label="Previous station">${solid(I.skip, 30)}</button>${playButton(82, 38)}<button data-do="next" aria-label="Next station">${solid(I.skip, 30)}</button><button data-do="sleep" class="sleep">${svg(I.timer, 28)}<span></span></button></div>`
};
function list(title, ids, empty) {
  return `<div class="titled">${backButton}<h1>${title}</h1></div><ul class="scroll rows">${ids.map((id, i) => row(byId(id), i, true)).join('')}<li class="empty">${empty}</li></ul>${mini()}`;
}

app.innerHTML = `<div id="screen"></div><nav class="bar" aria-label="Main">
  <button data-do="saved" data-tab="saved">${solid(I.heart, 24)}Favourites</button><button data-do="recent" data-tab="recent">${svg(I.recent, 24)}Recent</button><button data-do="random">${svg(I.random, 24, 2)}Random</button></nav>`;
const screen = $('#screen'), bar = $('.bar');

// ---------- moving between screens ----------
let here = { name: '', arg: '' }, depth = 0, homeScroll = 0;
const LEVEL = { home: 0, saved: 1, recent: 1, genre: 1, player: 2 };

function read() {
  const [name, arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
  if (name === 'genre' && GENRES.some((g) => g.id === arg)) return { name, arg };
  return { name: ['saved', 'recent', 'player'].includes(name) ? name : 'home', arg: '' };
}
function go(name, arg = '') {
  if (here.name === name && here.arg === arg) return;
  // Switching tabs replaces, so Back always leads home and never through every tab visited
  const swap = LEVEL[here.name] === LEVEL[name] && depth > 0;
  if (!swap) depth++;
  history[swap ? 'replaceState' : 'pushState']({ depth }, '', '#/' + name + (arg && '/' + arg));
  show(read());
}
function back() {
  if (depth > 0) history.back();
  else { history.replaceState({ depth: 0 }, '', '#/'); show(read()); }
}
addEventListener('popstate', (e) => { depth = e.state?.depth ?? 0; show(read(), e.hasUAVisualTransition); });

let stopDancer = null, dancing = '';
function draw(to) {
  if (here.name === 'home') homeScroll = $('.scroll')?.scrollTop ?? 0;
  stopDancer?.(); stopDancer = null; dancing = '';
  here = to;
  screen.className = 's-' + to.name;
  screen.innerHTML = SCREENS[to.name](to.arg);
  bar.classList.toggle('away', to.name === 'player');
  bar.inert = to.name === 'player';
  for (const b of $$('[data-tab]', bar)) b.setAttribute('aria-current', b.dataset.tab === to.name ? 'page' : 'false');
  if (to.name === 'home') $('.scroll').scrollTop = homeScroll;
  sync('enter');
}
function show(to, already = false) {
  const from = here, deeper = LEVEL[to.name] >= (LEVEL[from.name] ?? 0);
  const focus = () => { if (from.name) (screen.querySelector('[data-do=back]') || screen.querySelector('button'))?.focus({ preventScroll: true, focusVisible: false }); };
  if (!from.name || already || calm.matches || document.hidden) { draw(to); focus(); return; }
  document.documentElement.dataset.way = to.name === 'player' ? 'up' : from.name === 'player' ? 'down' : deeper ? 'in' : 'out';
  if (!document.startViewTransition) {
    draw(to); focus();
    const [x, y] = { up: [0, 60], down: [0, -30], in: [60, 0], out: [-40, 0] }[document.documentElement.dataset.way];
    move(screen, [{ opacity: 0, transform: `translate(${x}px, ${y}px)` }, { opacity: 1, transform: 'none' }]);
    return;
  }
  // A genre card grows into its genre's header, and the player card grows into Now playing
  const pair = (genreId) => {
    const card = $(`.card[data-genre-id="${genreId}"]`);
    if (card) card.style.viewTransitionName = 'hero';
  };
  if (to.name === 'genre') pair(to.arg);
  const vt = document.startViewTransition(() => { draw(to); if (from.name === 'genre' && to.name === 'home') pair(from.arg); });
  vt.ready.catch(() => {}); // skipped when another tap comes first
  vt.finished.catch(() => {}).then(() => { for (const c of $$('.card')) c.style.viewTransitionName = ''; });
  vt.updateCallbackDone.then(focus);
}

// ---------- keeping the screen true to the player ----------
let tapped = null; // where the finger was, so color can spread from there
const label = () => {
  const g = player.genre.name;
  return { live: `${g}, live`, tuning: `${g}, tuning in`, stopped: `${g}, stopped`, failed: `${g}, no signal` }[player.status];
};

function setText(el, text, how) {
  if (!el || (el.want ?? el.textContent) === text) return;
  el.want = text;
  clearInterval(el.roll);
  const quiet = how === 'enter' || calm.matches;
  if (!quiet && (how === 'random' || how === 'auto') && el.hasAttribute('data-name')) { // spin the dial before it settles
    let left = 7;
    el.classList.add('rolling');
    el.setAttribute('aria-label', text);
    const spin = () => {
      if (!left--) {
        clearInterval(el.roll);
        el.textContent = text; el.classList.remove('rolling'); el.removeAttribute('aria-label');
        move(el, [{ transform: 'translateY(-10px)' }, { transform: 'none' }], { easing: SPRING });
      } else el.textContent = STATIONS[Math.floor(Math.random() * STATIONS.length)].name;
    };
    spin(); el.roll = setInterval(spin, 65);
    return;
  }
  el.classList.remove('rolling'); el.removeAttribute('aria-label');
  el.textContent = text;
  const x = how === 'next' ? 26 : how === 'prev' ? -26 : 0;
  if (!quiet) move(el, [{ opacity: 0, transform: `translate(${x}px, ${x ? 0 : 10}px)` }, { opacity: 1, transform: 'none' }]);
}

function paint(box, g, how) { // recolor a card for a new genre by spreading the new color over the old
  if (box.dataset.g === g.id) return;
  const first = !box.dataset.g;
  if (!first && how !== 'enter' && !calm.matches) {
    const wash = document.createElement('span');
    wash.className = 'wash old'; wash.style.background = getComputedStyle(box).backgroundImage;
    box.prepend(wash);
    move(wash, [{ opacity: 1 }, { opacity: 0 }], { duration: 520 }).finished.finally(() => wash.remove());
  }
  box.dataset.g = g.id;
  box.style.cssText = vars(g);
  const holder = $('.tilebox', box);
  if (holder) {
    holder.innerHTML = box.classList.contains('live') ? tile(g, 54, 28) : tile(g, 46, 23);
    if (!first) move(holder.firstChild, [{ transform: 'scale(.6) rotate(-14deg)' }, { transform: 'none' }], { easing: SPRING, duration: 460 });
  }
}

function drawArt(how) {
  const box = $('.art'); if (!box) return;
  const g = player.genre, on = player.active, key = on ? `d${player.dance}` : `g${g.id}`;
  box.style.cssText = $('.controls').style.cssText = $('.about').style.cssText = vars(g);
  box.classList.toggle('tuning', player.status === 'tuning');
  if (key === dancing) return;
  dancing = key;
  const old = $$('.sheet', box), stopOld = stopDancer;
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = on ? '' : `<span class="ghost" aria-hidden="true">${g.ghost}</span>${tile(g, 148, 78)}`;
  box.append(sheet);
  stopDancer = on ? mountDancer(sheet, player.dance, { still: calm.matches }) : null;
  const clear = () => { stopOld?.(); old.forEach((x) => x.remove()); };
  if (how === 'enter' || calm.matches || !old.length) return clear();
  const side = how === 'next' ? 1 : how === 'prev' ? -1 : 0, time = { duration: 480 };
  if (side) {
    old.forEach((x) => move(x, [{ transform: 'none' }, { transform: `translateX(${side * -45}%) scale(.9)`, opacity: 0.3 }], time));
    move(sheet, [{ transform: `translateX(${side * 100}%)` }, { transform: 'none' }], time).finished.finally(clear);
  } else { // open like an iris
    move(sheet, [{ clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(90% at 50% 60%)' }], { duration: 560 }).finished.finally(clear);
    if (on) move(sheet.firstChild, [{ transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 700 });
  }
}

function sync(how = '') {
  const { station, genre, status } = player, on = player.active;
  app.dataset.status = status;
  for (const box of $$('.now')) paint(box, genre, how);
  $$('[data-name]').forEach((el) => setText(el, station.name, how));
  $$('[data-genre]').forEach((el) => setText(el, genre.name, how));
  $$('[data-status]').forEach((el) => setText(el, label(), how));
  $$('[data-live]').forEach((el) => { el.textContent = { live: 'LIVE', tuning: 'TUNING IN', stopped: 'STOPPED', failed: 'NO SIGNAL' }[status]; });
  for (const el of $$('[data-song]')) {
    const text = on && player.title ? player.title : on && player.every && here.name === 'home' ? 'New random station after this song' : '';
    el.classList.toggle('show', !!text);
    if (text) setText(el.lastElementChild, text, how);
  }
  for (const b of $$('.playbtn')) b.setAttribute('aria-label', on ? 'Stop' : 'Play');
  for (const li of $$('.row')) {
    const mine = li.dataset.id === station.id, saved = player.isSaved(li.dataset.id), s = byId(li.dataset.id);
    if (mine && !li.classList.contains('on') && tapped) {
      const r = li.getBoundingClientRect();
      const inside = tapped.y >= r.top && tapped.y <= r.bottom;
      li.style.setProperty('--x', (inside ? tapped.x - r.left : 34) + 'px');
      li.style.setProperty('--y', (inside ? tapped.y - r.top : 35) + 'px');
    }
    li.classList.toggle('on', mine);
    $('.tune', li).setAttribute('aria-pressed', mine && on);
    const sub = $('.sub', li);
    setText(sub, mine ? { live: 'Playing now', tuning: 'Tuning in', stopped: 'Stopped', failed: 'No signal' }[status] : sub.dataset.place, how);
    mark($('.fav', li), saved, s.name);
  }
  const p = $('.controls .fav');
  if (p) {
    mark(p, player.isSaved(station.id), station.name);
    $('.every').setAttribute('aria-pressed', player.every);
    const z = $('.sleep'); z.classList.toggle('set', !!player.sleep);
    z.setAttribute('aria-label', player.sleep ? `Sleep timer, ${player.sleepLeft} minutes left` : 'Sleep timer, off');
    setText($('span', z), player.sleep ? player.sleepLeft + 'm' : '', how);
  }
  drawArt(how);
}
function mark(b, saved, name) {
  b.setAttribute('aria-pressed', saved);
  b.setAttribute('aria-label', (saved ? 'Remove from favourites: ' : 'Add to favourites: ') + name);
}

player.addEventListener('change', (e) => sync(e.how));
const notice = document.getElementById('notice');
player.addEventListener('notice', (e) => {
  notice.textContent = e.text; notice.classList.add('show');
  clearTimeout(notice.timer); notice.timer = setTimeout(() => notice.classList.remove('show'), 4500);
});

// ---------- taps ----------
const DO = {
  back, toggle: () => player.toggle(), next: () => player.next(), prev: () => player.prev(),
  player: () => go('player'), saved: () => go('saved'), recent: () => go('recent'),
  genre: (b) => go('genre', b.dataset.genreId),
  tune: (b) => player.tune(byId(b.closest('.row').dataset.id)),
  random: (b) => {
    move(b.firstElementChild, [{ transform: 'none' }, { transform: 'rotate(180deg) scale(1.25)' }, { transform: 'rotate(360deg)' }], { duration: 520 });
    player.randomTune(); go('player');
  },
  flip: (b) => {
    const id = b.closest('.row')?.dataset.id ?? player.station.id;
    player.flip(id);
    if (player.isSaved(id)) { b.classList.remove('burst'); void b.offsetWidth; b.classList.add('burst'); }
    else if (here.name === 'saved') leave(b.closest('.row'));
  },
  every: () => player.setEvery(!player.every),
  sleep: (b) => { player.cycleSleep(); move(b, [{ transform: 'rotate(-18deg)' }, { transform: 'rotate(12deg)' }, { transform: 'none' }], { duration: 320 }); }
};
function leave(li) { // an unhearted station slides out of Favourites and the rest close up
  const a = move(li, [{ height: '70px', opacity: 1, transform: 'none' }, { height: '70px', opacity: 0, transform: 'translateX(60px)', offset: 0.5 }, { height: 0, marginBottom: '-8px', opacity: 0, transform: 'translateX(60px)' }], { duration: 420, fill: 'forwards' });
  if (a) a.finished.finally(() => li.remove()); else li.remove();
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  tapped = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : null;
  DO[b.dataset.do](b);
});
app.addEventListener('touchstart', () => {}, { passive: true }); // lets :active work in iOS Safari

setInterval(() => player.tick(), 1000);
setInterval(() => { if (player.sleep && here.name === 'player') sync('enter'); }, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { player.tick(); sync('enter'); } });
calm.addEventListener('change', () => { dancing = ''; sync('enter'); });

if (location.search === '?mute' && location.hostname === 'localhost') audio.muted = true; // for silent testing
depth = history.state?.depth ?? 0;
show(read());
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search === '?sw')) navigator.serviceWorker.register('sw.js');
