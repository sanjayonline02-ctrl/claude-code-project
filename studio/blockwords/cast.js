// The two men, their props and small helpers for aura.js. Original block people: a gold-heavy landlord and a hat-and-scarf collector.
import { THREE, clamp, ease, rng } from 'voxel';
import { actor } from 'voxel/actor';
const G = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const joints = (a) => ({ chest: a.head.parent, hips: a.head.parent.parent, sh: { L: a.hand.L.parent.parent, R: a.hand.R.parent.parent }, el: { L: a.hand.L.parent, R: a.hand.R.parent } });
/** Mouth that opens with the voice while `ranges` says this person talks. */
export function talk(V, a, env, ranges) {
  const m = G(a.head, 0, .185, .478); V.blocks([{ p: [0, 0, 0], s: [.3, .2, .03], c: '#3a0a0c' }, { p: [0, .07, .012], s: [.24, .05, .03], c: '#f4efe4' }], { parent: m, jitter: 0, shadow: false });
  V.on((t) => { const on = ranges.some(([x, y]) => t >= x && t <= y), i = t * 30, k = Math.floor(i), e = on ? clamp(((env[k] ?? 0) * (1 - i + k) + (env[k + 1] ?? 0) * (i - k)) * 2.6) : 0; m.visible = e > .08; m.scale.set(.8 + e * .3, .25 + e, 1); if (on) a.head.rotation.x -= e * .07; });
}
/** Arms behind the back while from <= t < to. */
export const behind = (V, a, from = -1, to = 1e9) => { const j = joints(a); V.on((t) => { if (t < from || t >= to) return; for (const [s, g] of [['L', 1], ['R', -1]]) { j.sh[s].rotation.set(.62, 0, -g * .12); j.el[s].rotation.x = -.15; j.el[s].rotation.z = -g * .7; } }); };
export const bow = (V, a, t0, deep = .95) => { const j = joints(a); V.on((t) => { const k = ease.io(clamp((t - t0) / .3)); j.hips.rotation.x = deep * k; for (const s of 'LR') if (k) { j.sh[s].rotation.set(-1.25 * k, 0, (s === 'L' ? -.32 : .32) * k); j.el[s].rotation.x = -1.35 * k; } }); };
export const turban = (V, head, c, gem = '#f2b84b') => { const it = []; for (let i = 0; i < 4; i++) it.push({ p: [0, .9 + i * .15, -.02], s: [1.24 - Math.abs(i - 1) * .1, .17, 1.12 - Math.abs(i - 1) * .1], r: [0, 0, (i % 2 ? -1 : 1) * .07], c: i % 2 ? c[1] : c[0] }); it.push({ p: [0, 1.05, .56], s: [.2, .24, .1], c: gem, glow: .9 }, { p: [0, 1.42, .48], s: [.1, .5, .1], c: '#fff4dc' }, { p: [.05, 1.68, .42], s: [.2, .14, .08], c: '#fff4dc' }, { p: [-.42, .35, -.5], s: [.3, 1.1, .1], c: c[0] }); return V.blocks(it, { parent: head, jitter: .05 }); };
export function chaudhary(V, parent, o = {}) {
  const a = actor(V, { who: 'him', outfit: 'sherwani', main: '#d9951f', accent: '#8e1420', trim: '#ffd666', sleeve: '#d9951f', legs: '#f1e6cf', shoe: '#8e1420', hair: '#2a201c', skin: '#a8673f', parent, ...o });
  a.root.scale.set(1.2, 1, 1.24); turban(V, a.head, ['#b3182a', '#d3202c']);
  const j = joints(a);
  V.blocks([[-1, 1].map((s) => [{ p: [s * .13, .3, .5], s: [.26, .1, .1], c: '#1d1411' }, { p: [s * .32, .34, .49], s: [.16, .1, .1], c: '#1d1411' }, { p: [s * .42, .43, .48], s: [.09, .16, .09], c: '#1d1411' }])].flat(3), { parent: a.head, jitter: 0 });
  V.blocks([{ p: [0, .3, .3], s: [.84, .62, .34], c: '#d9951f' }, { p: [0, .3, .48], s: [.2, .6, .03], c: '#8e1420' }, ...Array.from({ length: 11 }, (_, i) => { const q = (i / 10 - .5) * 2; return { p: [q * .36, .62 + q * q * .34, .36 + .1 * (1 - q * q)], s: .1, c: '#ffd666', glow: .7 }; })], { parent: j.chest });
  for (const s of 'LR') V.blocks([{ p: [0, -.02, .02], s: [.31, .07, .36], c: '#ffd666', glow: .8 }], { parent: a.hand[s] });
  return a;
}
export function rajpal(V, parent, o = {}) {
  const K = '#17171f', a = actor(V, { who: 'him', outfit: 'vest', main: K, accent: '#c8141f', trim: '#d8d8e0', sleeve: K, legs: '#101016', shoe: '#0b0b0e', hair: '#5d5d66', skin: '#9c5f3a', cloth: true, parent, ...o }), j = joints(a);
  V.blocks([{ p: [0, .97, 0], s: [1.62, .08, 1.5], c: K }, { p: [0, 1.2, -.02], s: [1.1, .42, 1.02], c: '#1e1e28' }, { p: [0, 1.05, -.02], s: [1.14, .13, 1.06], c: '#c8141f' }, { p: [0, 1.42, -.02], s: [.62, .06, .9], c: K }], { parent: a.head, jitter: .03 });
  V.blocks([{ p: [0, .5, .485], s: [.96, .06, .05], c: '#050507' }, { p: [-.25, .44, .5], s: [.38, .24, .06], c: '#07070b' }, { p: [.25, .44, .5], s: [.38, .24, .06], c: '#07070b' }, { p: [-.33, .5, .535], s: [.12, .03, .01], c: '#ffffff', glow: 1.3 }, { p: [.17, .5, .535], s: [.12, .03, .01], c: '#ffffff', glow: 1.3 }], { parent: a.head, jitter: 0 });
  V.blocks([{ p: [0, .06, .43], s: [.7, .14, .16], c: '#4a4a54' }, { p: [-.4, .17, .4], s: [.2, .3, .16], c: '#4a4a54' }, { p: [.4, .17, .4], s: [.2, .3, .16], c: '#4a4a54' }, { p: [0, .3, .47], s: [.56, .07, .08], c: '#565660' }], { parent: a.head, jitter: .12 });
  V.blocks([{ p: [0, .97, .02], s: [.78, .2, .72], c: '#c8141f' }, { p: [.2, .68, .32], s: [.24, .5, .07], c: '#b01019' }, { p: [0, .5, .3], s: [.24, .9, .03], c: '#e8e6e0' }, { p: [-.22, .82, .32], s: [.18, .42, .05], r: [0, 0, .3], c: '#262632' }], { parent: j.chest });
  const tail = [-1, 1].map((s) => { const g = G(j.hips, s * .27, .05, -.2); V.blocks(Array.from({ length: 4 }, (_, i) => ({ p: [0, -.12 - i * .22, 0], s: [.52, .23, .16], c: i % 2 ? K : '#1c1c26' })), { parent: g }); const f = G(j.hips, s * .41, .05, .1); V.blocks([{ p: [0, -.4, 0], s: [.14, .88, .5], c: K }], { parent: f }); return [g, f, s]; });
  const gust = o.gust ?? .25; V.on((t) => tail.forEach(([g, f, s]) => { g.rotation.x = gust * (1 + .5 * Math.sin(t * 6 + s)); f.rotation.x = gust * .5 * (1 + Math.sin(t * 5 + s)); }));
  return a;
}
export const lord = (V, parent, c, main) => { const a = actor(V, { who: 'him', outfit: 'sherwani', main, accent: c[0], sleeve: main, legs: '#efe6d2', shoe: '#5a2e1c', parent }); turban(V, a.head, c, '#ffe9a8'); return a; };
/** 1950s black saloon facing +z. Returns {g, wheels}. */
export function car(V, parent, { at = [0, 0, 0], yaw = 0, beam = 26, roll } = {}) {
  const g = G(parent, ...at), K = '#14141b', C = '#c9ccd6', it = []; g.rotation.y = yaw;
  const b = (x, y, z, w, h, d, c = K, o = {}) => it.push({ p: [x, y, z], s: [w, h, d], c, ...o });
  b(0, .95, 0, 2.5, .7, 6); b(0, 1.42, -.3, 2.36, .36, 5.2, '#1b1b25'); b(0, 1.55, 1.75, 1.7, .4, 2.1); b(0, 1.78, 1.75, .3, .1, 2.1, C); b(0, 2.05, -.75, 2.1, .72, 2.9, '#0a0a10'); b(0, 2.5, -.75, 2.2, .22, 2.9); b(0, 2.66, -.75, 1.9, .14, 2.4);
  for (const s of [-1, 1]) { for (const z of [.62, -.7, -2.1]) b(s * 1.03, 2.05, z, .12, .76, .16, K); b(s * 1.28, .98, 0, .06, .08, 5.6, C); for (const z of [1.9, -1.95]) { b(s * 1.22, 1.15, z, .5, .55, 1.6); b(s * 1.22, 1.45, z, .44, .16, 1.1); } b(s * .92, 1.32, 3.02, .62, .62, .3, C); b(s * .92, 1.32, 3.18, .46, .46, .1, '#ffe9bd', { glow: 1.5 }); b(s * .98, 1.15, -3.02, .3, .24, .08, '#ff2a2a', { glow: 2 }); V.lamp([s * .92, 1.35, 4.2], { parent: g, power: beam, dist: 16, color: '#ffe6b0' }); }
  for (let i = 0; i < 9; i++) b((i - 4) * .12, 1.2, 3.03, .06, .74, .1, i % 2 ? '#2a2a33' : C); b(0, 1.62, 3.03, 1.2, .1, .12, C); b(0, .62, 3.15, 2.7, .2, .24, C); b(0, .62, -3.12, 2.7, .2, .24, C); b(0, .92, 3.2, .8, .2, .04, '#f2efe4'); b(0, 1.92, 2.7, .08, .28, .3, '#c8141f', { glow: .6 });
  V.blocks(it, { parent: g, jitter: .04 });
  const wheels = [[-1, 1.9], [1, 1.9], [-1, -1.95], [1, -1.95]].map(([s, z]) => { const w = G(g, s * 1.2, .56, z), q = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; q.push({ p: [0, Math.cos(a) * .42, Math.sin(a) * .42], s: [.34, .28, .28], r: [a, 0, 0], c: '#0a0a0d' }); } q.push({ p: [s * .1, 0, 0], s: [.2, .5, .5], c: C }, { p: [s * .2, 0, 0], s: [.06, .2, .2], c: '#c8141f' }); V.blocks(q, { parent: w }); return w; });
  if (roll) V.on((t) => wheels.forEach((w) => (w.rotation.x = roll(t) / .56)));
  return { g, wheels };
}
/** Gold chair on a column of ingots that sticks out of the floor by high(t). Returns the moving group; seat top is its y = 0. */
export function throne(V, parent, high, { deep = 30, at = [0, 0, 0] } = {}) {
  const g = G(parent, ...at), r = rng(9), it = [], Y = ['#e8a72c', '#d18f1d', '#f5c04a', '#c07f17'];
  for (let j = 0; j < deep; j++) { const y = -1.1 - j * .5, n = j % 2; for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const a = (i - 1) * .94, b = (k - .5) * 1.42; it.push({ p: n ? [b, y, a] : [a, y, b], s: n ? [1.4, .48, .92] : [.92, .48, 1.4], c: r.pick(Y) }); } }
  it.push({ p: [0, -.66, .1], s: [3.3, .42, 3.2], c: '#8e1420' }, { p: [0, -.42, .1], s: [3.4, .1, 3.3], c: '#ffd666' }, { p: [0, -.14, .1], s: [1.9, .5, 1.6], c: '#8e1420' }, { p: [0, 1.5, -.75], s: [2.2, 3.4, .34], c: '#a3182a' });
  for (const s of [-1, 1]) it.push({ p: [s * 1.16, 1.5, -.75], s: [.26, 3.7, .44], c: '#f2b84b' }, { p: [s * 1.16, 3.5, -.75], s: [.44, .44, .5], c: '#ffd666', glow: .9 }, { p: [s * 1.1, .62, .1], s: [.3, .24, 1.6], c: '#f2b84b' }, { p: [s * 1.1, .2, .8], s: [.26, .8, .26], c: '#d18f1d' });
  [1.1, .8, .5, .24].forEach((w, i) => it.push({ p: [0, 3.3 + i * .26, -.75], s: [w * 2, .27, .4], c: Y[i] })); it.push({ p: [0, 3.55, -.52], s: [.4, .4, .12], c: '#ff3b4e', glow: 1.2 });
  V.blocks(it, { parent: g }); V.on((t) => { g.position.y = at[1] + .7 + high(t); }); return g;
}
/** Bronze rider on a rearing horse with a drawn bow. About 10 high. */
export function rider(V, parent, at) {
  const g = G(parent, ...at), B = ['#d9a441', '#c48a2c', '#eabb5c'], r = rng(4), it = [], b = (x, y, z, w, h, d, rx = 0, rz = 0, o = {}) => it.push({ p: [x, y, z], s: [w, h, d], r: [rx, 0, rz], c: r.pick(B), ...o });
  b(0, .5, 0, 5, 1, 7, 0, 0, { c: '#6a4630' }); b(0, 1.2, 0, 4.2, .5, 6, 0, 0, { c: '#8a5a38' });
  for (const s of [-1, 1]) { b(s * .55, 2.2, -1.5, .5, 1.6, .6, .1); b(s * .6, 3.4, -1.3, .75, 1.5, 1.1, -.35); b(s * .5, 5.3, 2.4, .42, .5, 1.6, -.1); b(s * .5, 4.6, 3.1, .36, 1.3, .4, .25); }
  b(0, 4.5, .1, 1.5, 1.6, 3.6, -.55); b(0, 6.2, 1.85, .95, 2.3, 1.1, .45); b(0, 7.2, 2.6, .8, .8, 1.6, .3); for (const s of [-1, 1]) b(s * .28, 7.85, 2.1, .16, .4, .16); for (let i = 0; i < 6; i++) b(0, 7.6 - i * .42, 1.75 - i * .16, .24, .45, .5, .4, 0, { c: '#8e1420' }); for (let i = 0; i < 5; i++) b(0, 3.6 - i * .42, -2.1 - Math.sin(i) * .4, .36, .5, .4, .4, 0, { c: '#8e1420' });
  for (const s of [-1, 1]) b(s * .85, 4.9, .3, .42, 1.7, .5, -.5); b(0, 6.7, -.2, 1.25, 1.7, .8); b(0, 6.8, -.75, 1.5, 2.2, .14, .35, 0, { c: '#c8141f' }); b(0, 8.1, -.2, .85, .85, .8); b(0, 8.7, -.2, 1, .4, .95); for (let i = -2; i < 3; i++) b(i * .22, 9.05, -.2, .13, .3 + (i ? 0 : .3), .8, 0, 0, { glow: .8, c: '#ffd666' });
  b(-1.3, 7.2, .1, 1.7, .4, .4); b(1, 7.1, -.1, 1, .4, .4, 0, .3); for (let i = -7; i <= 7; i++) { const a = i / 7 * 1.25; b(-1.1 - Math.cos(a) * 1.35, 7.2 + Math.sin(a) * 2.2, .1, .22, .36, .24, 0, a * .8, { c: '#ffd666', glow: .7 }); } b(-.9, 7.2, .1, 4, .1, .1, 0, 0, { c: '#fff1d6', glow: 1.2 });
  V.blocks(it, { parent: g }); return g;
}
