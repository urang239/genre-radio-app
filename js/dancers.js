// Five original dancers, drawn in code: a small jointed figure moved between poses on the beat.
// Pose: x,y hip offset; lean, tilt in degrees; a,b = left/right arm [shoulder, elbow] in degrees
// (0 hangs straight down, positive swings to the right of the picture); l,r = foot [x, y above floor].
const NS = 'http://www.w3.org/2000/svg';
const FLOOR = 404, HIP = 262, TORSO = 80, UPPER = 44, FORE = 42, THIGH = 70, SHIN = 70;
const P = (x, y, lean, tilt, a, b, l, r) => [x, y, lean, tilt, ...a, ...b, ...l, ...r];

export const DANCERS = [
  { alt: 'Dancer in a teal jacket stepping side to side', bg: '#F4C95D', shape: '#EDB62F', scene: 'sun', bpm: 104, hair: 'bun',
    skin: '#8D5237', ink: '#2B1A17', top: '#0F7C7C', legs: '#26304F', shoe: '#FFF6E3',
    k: [P(-26, 6, -7, 8, [-70, 110], [40, 70], [-52, 0], [22, 14]), P(0, -4, 0, 0, [-30, 60], [30, -60], [-34, 0], [34, 0]),
        P(26, 6, 7, -8, [-40, -70], [70, -110], [-22, 14], [52, 0]), P(0, -4, 0, 0, [-30, 60], [30, -60], [-34, 0], [34, 0])] },
  { alt: 'Dancer in a pink dress with arms overhead', bg: '#3B2A78', shape: '#4F3A9C', scene: 'rings', bpm: 92, hair: 'long',
    skin: '#F0B796', ink: '#E2583E', top: '#FF6FA5', legs: '#F0B796', shoe: '#FFD166', skirt: true,
    k: [P(-18, 0, 9, -10, [-160, -25], [150, 40], [-30, 0], [26, 0]), P(8, 10, -4, 6, [-140, 40], [165, 20], [-30, 0], [30, 8]),
        P(20, 0, -9, 10, [-150, -40], [160, 25], [-26, 0], [30, 0]), P(-8, 10, 4, -6, [-165, -20], [140, -40], [-30, 8], [30, 0])] },
  { alt: 'Dancer in a white tracksuit doing high kicks', bg: '#E4572E', shape: '#C9431D', scene: 'stripes', bpm: 118, hair: 'cap',
    skin: '#C98A5E', ink: '#1D1D2B', top: '#FFFFFF', legs: '#FFFFFF', shoe: '#1D1D2B', trim: '#2E86AB',
    k: [P(0, 12, 0, 0, [-45, 95], [45, -95], [-30, 0], [30, 0]), P(-14, -4, -14, 8, [-95, -20], [60, 40], [-18, 0], [104, 96]),
        P(0, 12, 0, 0, [-45, 95], [45, -95], [-30, 0], [30, 0]), P(14, -4, 14, -8, [-60, -40], [95, 20], [-104, 96], [18, 0])] },
  { alt: 'Dancer in striped sleeves doing the running man', bg: '#1F8A70', shape: '#17705A', scene: 'dots', bpm: 126, hair: 'afro',
    skin: '#5F3825', ink: '#1C1210', top: '#FFE8C2', legs: '#C8443A', shoe: '#FFFFFF', trim: '#FF9F1C',
    k: [P(0, 4, 8, -4, [-55, 100], [60, 80], [-40, 0], [30, 54]), P(4, -8, 4, 4, [10, 90], [-10, 90], [-8, 6], [14, 0]),
        P(0, 4, 8, -4, [60, 80], [-55, 100], [30, 54], [-40, 0]), P(4, -8, 4, 4, [-10, 90], [10, 90], [14, 0], [-8, 6])] },
  { alt: 'Dancer in dungarees doing a wave', bg: '#8EC5FF', shape: '#6FB0F2', scene: 'waves', bpm: 84, hair: 'bob',
    skin: '#E9A97E', ink: '#3A2036', top: '#FFF3B0', legs: '#3457A6', shoe: '#E63946', bib: true,
    k: [P(-10, 4, -5, -8, [-120, 70], [80, -30], [-34, 0], [34, 0]), P(-4, 14, 3, 6, [-90, -40], [100, 40], [-34, 0], [34, 0]),
        P(10, 4, 5, 8, [-80, 30], [120, -70], [-34, 0], [34, 0]), P(4, 14, -3, -6, [-100, -40], [90, 40], [-34, 0], [34, 0])] }
];

const rad = Math.PI / 180;
const at = ([x, y], deg, len) => [x + Math.sin(deg * rad) * len, y + Math.cos(deg * rad) * len];
const n = (v) => v.toFixed(1);
const path = (...pts) => 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L');
const ease = (t) => t * t * (3 - 2 * t);

function knee(h, f, side) { // two-bone reach: where the knee goes for this hip and foot
  const dx = f[0] - h[0], dy = f[1] - h[1], d = Math.min(Math.hypot(dx, dy), THIGH + SHIN - 0.5) || 1;
  const a = Math.acos(Math.min(1, Math.max(-1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d))));
  const dir = Math.atan2(dx, dy) + a * side;
  const k = [h[0] + Math.sin(dir) * THIGH, h[1] + Math.cos(dir) * THIGH];
  const s = Math.atan2(f[0] - k[0], f[1] - k[1]);
  return [k, [k[0] + Math.sin(s) * SHIN, k[1] + Math.cos(s) * SHIN]];
}

export function mountDancer(box, index, { still = false } = {}) {
  const d = DANCERS[index % DANCERS.length];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 342 464');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', d.alt);
  svg.setAttribute('class', 'dancer');
  svg.style.background = d.bg;
  const el = (tag, attrs, parent = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return parent.appendChild(e);
  };
  const scene = el('g', { fill: d.shape, stroke: d.shape });
  const bits = [];
  if (d.scene === 'sun') { bits.push(el('circle', { cx: 171, cy: 210, r: 128 }, scene)); }
  if (d.scene === 'rings') for (let i = 0; i < 4; i++) bits.push(el('circle', { cx: 171, cy: 200, r: 60, fill: 'none', 'stroke-width': 16 }, scene));
  if (d.scene === 'stripes') for (let i = -1; i < 7; i++) bits.push(el('path', { d: `M${i * 90 - 120} 480 l220 -500 h42 l-220 500z`, stroke: 'none' }, scene));
  if (d.scene === 'dots') for (let i = 0; i < 24; i++) bits.push(el('circle', { cx: 28 + (i % 4) * 95, cy: 26 + Math.floor(i / 4) * 78, r: 16, stroke: 'none' }, scene));
  if (d.scene === 'waves') for (let i = 0; i < 5; i++) bits.push(el('path', { fill: 'none', 'stroke-width': 18 }, scene));
  el('rect', { x: 0, y: FLOOR + 6, width: 342, height: 80, fill: '#000', opacity: 0.12 });
  const shadow = el('ellipse', { cy: FLOOR + 12, rx: 70, ry: 9, fill: '#000', opacity: 0.2 });
  const limb = (color, w) => el('path', { fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const hairBack = el('g', { fill: d.ink });
  if (d.hair === 'long') el('path', { d: 'M-27 -4C-32 40 -30 66 -20 84 C-4 74 8 74 22 84C32 62 32 36 27 -4z' }, hairBack);
  if (d.hair === 'bob') el('path', { d: 'M-31 -6C-34 20 -32 26 -28 32H28C32 26 34 20 31 -6z' }, hairBack);
  if (d.hair === 'afro') el('circle', { cx: 0, cy: -10, r: 43 }, hairBack);
  if (d.hair === 'bun') el('circle', { cx: 0, cy: -38, r: 15 }, hairBack);
  const legW = d.skirt ? 17 : 25;
  const legL = limb(d.legs, legW), legR = limb(d.legs, legW);
  const trims = d.trim ? [limb(d.trim, 4), limb(d.trim, 4)] : [];
  const shoe = () => el('path', { d: 'M-11 -13 H9 C12 -4 24 -5 26 5 H-13z', fill: d.shoe });
  const shoeL = shoe(), shoeR = shoe();
  const neck = limb(d.skin, 17);
  const armBack = [limb(d.skin, 15), limb(d.top, 19)];
  const torso = el('path', { fill: d.top, stroke: d.top, 'stroke-width': 12, 'stroke-linejoin': 'round' });
  const over = d.bib || d.skirt ? el('path', { fill: d.bib ? d.legs : d.top, stroke: d.bib ? d.legs : d.top, 'stroke-width': 8, 'stroke-linejoin': 'round' }) : null;
  const head = el('g', {});
  el('circle', { r: 28, fill: d.skin }, head);
  const face = { fill: 'none', stroke: d.hair === 'long' ? '#5A2A20' : d.hair === 'afro' ? '#FFE8C2' : '#2B1A17', 'stroke-width': 2.6, 'stroke-linecap': 'round' };
  el('path', { d: 'M-15 1q5 -6 10 0 M5 1q5 -6 10 0 M-8 11q8 8 16 0', ...face }, head);
  const front = { fill: d.ink };
  if (d.hair === 'bun') el('path', { d: 'M-29 -2C-31 -36 31 -36 29 -2C20 -18 -8 -20 -29 -2z', ...front }, head);
  if (d.hair === 'long') el('path', { d: 'M-30 6C-34 -40 34 -40 30 6C26 -12 10 -18 -4 -19C-14 -14 -26 -8 -30 6z', ...front }, head);
  if (d.hair === 'bob') el('path', { d: 'M-31 8C-36 -40 36 -40 31 8L27 -9H-27z', ...front }, head);
  if (d.hair === 'afro') el('path', { d: 'M-28 -6C-24 -32 24 -32 28 -6C14 -17 -14 -17 -28 -6z', ...front }, head);
  if (d.hair === 'cap') { el('path', { d: 'M-29 -7C-30 -38 30 -38 29 -7z', fill: d.trim }, head); el('path', { d: 'M4 -11h34c6 0 6 7 0 7H4z', fill: d.ink }, head); }
  const armFront = [limb(d.skin, 15), limb(d.top, 19)];

  const setArm = ([fore, sleeve], s, sh, elb) => {
    const e = at(s, sh, UPPER), h = at(e, sh + elb, FORE);
    fore.setAttribute('d', path(s, e, h));
    sleeve.setAttribute('d', d.skirt || d.bib ? path(s, at(s, sh, UPPER * 0.6)) : path(s, e, at(e, sh + elb, FORE * 0.62)));
  };
  function draw(beat) {
    const N = d.k.length, i = Math.floor(beat) % N, f = beat % 1, e = ease(Math.min(1, f * 1.25));
    const p = d.k[i].map((v, j) => v + (d.k[(i + 1) % N][j] - v) * e);
    const dip = Math.sin(f * Math.PI) * 5;
    const hip = [171 + p[0], HIP + p[1] + dip];
    const chest = at(hip, 180 - p[2], TORSO);
    const side = (c, w, deg) => [c[0] + Math.cos(deg * rad) * w, c[1] + Math.sin(deg * rad) * w];
    const sL = side(chest, -25, p[2]), sR = side(chest, 25, p[2]);
    const hL = side(hip, -12, p[2]), hR = side(hip, 12, p[2]);
    const [kL, fL] = knee(hL, [171 + p[8], FLOOR - 8 - p[9]], -1), [kR, fR] = knee(hR, [171 + p[10], FLOOR - 8 - p[11]], 1);
    legL.setAttribute('d', path(hL, kL, fL)); legR.setAttribute('d', path(hR, kR, fR));
    if (trims.length) { trims[0].setAttribute('d', path(hL, kL, fL)); trims[1].setAttribute('d', path(hR, kR, fR)); }
    const foot = (el, k, f, s) => {
      const tip = Math.atan2(f[0] - k[0], f[1] - k[1]) / rad;
      el.setAttribute('transform', `translate(${n(f[0])} ${n(f[1] + 3)}) rotate(${n(-tip * 0.75)}) scale(${s} 1)`);
    };
    foot(shoeL, kL, fL, -1); foot(shoeR, kR, fR, 1);
    const wL = side(hip, -17, p[2]), wR = side(hip, 17, p[2]);
    torso.setAttribute('d', path(sL, sR, wR, wL) + 'z');
    if (d.skirt) {
      const sway = -p[0] * 0.5;
      over.setAttribute('d', `${path(wL, wR)}L${n(hip[0] + 46 + sway)} ${n(hip[1] + 62)}Q${n(hip[0] + sway)} ${n(hip[1] + 74)} ${n(hip[0] - 46 + sway)} ${n(hip[1] + 62)}z`);
    } else if (d.bib) {
      const mid = at(hip, 180 - p[2], TORSO * 0.62);
      over.setAttribute('d', path(side(mid, -15, p[2]), side(mid, 15, p[2]), wR, wL) + 'z' + path(side(mid, -15, p[2]), side(chest, -17, p[2])) + path(side(mid, 15, p[2]), side(chest, 17, p[2])));
    }
    const base = at(chest, 180 - p[2], 14), hd = at(chest, 180 - p[2] - p[3] * 0.5, 44);
    neck.setAttribute('d', path(chest, base));
    head.setAttribute('transform', `translate(${n(hd[0])} ${n(hd[1])}) rotate(${n(p[2] + p[3])})`);
    hairBack.setAttribute('transform', `translate(${n(hd[0])} ${n(hd[1])}) rotate(${n((p[2] + p[3]) * (d.hair === 'long' ? 1.9 : 1))})`);
    setArm(armBack, sL, p[4], p[5]); setArm(armFront, sR, p[6], p[7]);
    shadow.setAttribute('cx', n(171 + p[0] * 0.8));
    const pulse = Math.pow(1 - f, 2);
    if (d.scene === 'sun') bits[0].setAttribute('r', n(124 + pulse * 10));
    if (d.scene === 'rings') bits.forEach((b, j) => { const g = (beat / 4 + j / 4) % 1; b.setAttribute('r', n(20 + g * 260)); b.setAttribute('opacity', n(1 - g)); });
    if (d.scene === 'stripes') scene.setAttribute('transform', `translate(${n((beat * 22.5) % 90)} 0)`);
    if (d.scene === 'dots') bits.forEach((b, j) => b.setAttribute('r', n(13 + ((j + (j >> 2) + i) % 2 ? pulse * 9 : 0))));
    if (d.scene === 'waves') bits.forEach((b, j) => {
      let s = '';
      for (let x = -10; x <= 352; x += 20) s += `${s ? 'L' : 'M'}${x} ${n(40 + j * 82 + Math.sin(x / 38 + beat * 1.57 + j) * 16)}`;
      b.setAttribute('d', s);
    });
  }
  box.appendChild(svg);
  let raf = 0, start = 0;
  const loop = (t) => { start ||= t; draw((t - start) / 60000 * d.bpm); raf = requestAnimationFrame(loop); };
  draw(0);
  if (!still) raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); svg.remove(); };
}
