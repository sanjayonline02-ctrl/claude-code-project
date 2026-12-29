// "Vintage Attitude" - a dialogue duel. The louder the landlord boasts, the taller his gold seat grows; every line of the collector takes it down. Colour drains where the collector stands: only red is left.
import { THREE, clamp, ease, kf, rng, wordCells } from 'voxel';
import * as kit from 'voxel/kit';
import ENV from './aura_env.json' with { type: 'json' };
import { chaudhary, rajpal, lord, car, throne, rider, talk, behind, bow, joints } from './cast.js';
const D = 59.4, P = Math.PI, RED = '#f0202f', GOLD = '#ffc84a', WHITE = '#fbf6ea';
const GS = [[8, 10.2], [16.8, 20.35], [25, 27.8], [33.3, 34.2], [35.1, 38.95], [44.6, 47.78]], RS = [[2.3, 6], [10.4, 10.95], [12.85, 16.2], [20.36, 24.8], [27.82, 32.7], [39.2, 44.45], [47.8, 50.5]];
// skies: the collector's nights keep only red; the landlord's rooms are all gold
const NOIR = { top: '#0c0f1c', mid: '#39405c', low: '#8a90a8', sun: { dir: [-.7, .75, .35], color: '#dfe6ff', power: .95 }, sky: { color: '#8fa0d0', power: .42 }, amb: .3, fog: [18, 90], sat: .38, keep: '#d3202c', bloom: .42 };
const BLOOD = { ...NOIR, top: '#1a0508', mid: '#7a1218', low: '#e0402a', sun: { dir: [.7, .6, .45], color: '#ffe2cc', power: 1 }, sky: { color: '#c06a60', power: .42 }, sat: .75 };
const HALL = { top: '#3a1408', mid: '#8a3f14', low: '#f0a040', sun: { dir: [.45, .8, .6], color: '#ffe0a8', power: 1.05 }, sky: { color: '#d89a5a', power: .42 }, amb: .34, fog: [30, 130], sat: 1.05, bloom: .4 };
const DAWN = { top: '#27306a', mid: '#d8683a', low: '#ffd07a', sun: { dir: [.5, .55, .75], color: '#ffe6bd', power: 1.1 }, sky: { color: '#c09ab8', power: .45 }, amb: .33, fog: [50, 260], sat: 1.02, bloom: .4 };
const DAY = { top: '#2f7fc8', mid: '#8fcdf0', low: '#ffeac0', sun: { dir: [.45, .8, .55], color: '#fff2d2', power: 1.15 }, sky: { color: '#a9c8ea', power: .46 }, amb: .34, fog: [50, 230], sat: 1, bloom: .3 };

export default { duration: D, fps: 30, build(V) {
  const shots = [], envs = [];
  const world = (o, ...spans) => { const g = V.set(); g.position.set(...o); V.on((t) => (g.visible = spans.some(([a, b]) => t >= a && t <= b))); return { g, o }; };
  let last, w;
  /** Camera arrives at t in the current world. */
  const cam = (t, pos, look, o = {}) => { last = { t, pos, look, fov: 50, ...o }; shots.push({ whip: .24, ...o, t, pos: pos.map((v, i) => v + w.o[i]), look: look.map((v, i) => v + w.o[i]) }); };
  const sky = (t, k, until) => envs.push({ t, ...k }, { t: until, ...k });
  /** Words hung square to the current shot: d = distance from the lens, y = -1..1 up the frame (first baseline), fill = share of the width. */
  const say = (rows, out, { d = 9, top = .86, x = 0, fill = .84, tall = .5, ...o } = {}) => {
    const len = Math.hypot(...last.look.map((v, i) => v - last.pos[i])), e = out - .1 - last.t, go = last.pos.map((v, i) => v + ((last.look[i] - v) / len * (last.push ?? 0) + (last.drift?.[i] ?? 0)) * e); // the lens as the line ends: a push never cuts a word off
    const c = new THREE.PerspectiveCamera(last.fov, 9 / 16, .1, 9); c.position.set(...go); c.lookAt(...last.look); c.updateMatrixWorld();
    const h = Math.tan(last.fov * P / 360) * d, R = rows.map((r) => r.map(([q, t, col, scale = 1, how]) => ({ w: q, t, color: col ?? WHITE, scale, in: how ?? 'drop', ...(col === RED ? { glow: .42 } : col === GOLD ? { glow: .22 } : {}), up: Math.max(...wordCells(q).cells.map((k) => k[1])) / 22 * scale }))), em = R.map((r) => Math.max(...r.map((q) => q.scale))), wide = Math.max(...R.map((r) => r.reduce((n, q) => n + wordCells(q.w).w / 22 * q.scale, .32 * (r.length - 1))));
    const up = Math.max(...R[0].map((q) => q.up)), high = up + em.slice(1).reduce((n, k) => n + k * 1.12, .25), size = Math.min(h * 9 / 8 * fill / wide, h * 2 * tall / high);
    const p = new THREE.Vector3(x * h * 9 / 16, top * h - up * size, -d).applyMatrix4(c.matrixWorld), r = new THREE.Euler().setFromQuaternion(c.quaternion), ride = new THREE.Group(), T0 = last.t, tr = last.track; w.g.add(ride); if (tr) V.on((t) => ride.position.set(...tr.map((v) => v * (t - T0))));
    V.line(R, { pos: p.toArray(), rot: [r.x, r.y, r.z], size, out, glow: .32, parent: ride, leading: 1.12, exit: 'shrink', depth: 3, ...o });
  };
  const flash = (t, p, power = 60, color = '#dfe8ff', len = .5) => { const l = V.lamp(p, { parent: w.g, power: 0, dist: 60, color }); V.on((T) => { const e = T - t; l.intensity = e < 0 || e > len ? 0 : power * Math.exp(-e * 7) * (e > .07 && e < .12 ? .2 : 1); }); };
  /** Ring of slabs that jumps up around a point: the ground answering a word. */
  const quake = (t, at, { r = 9, c = ['#5a5f74', '#6b7088', '#494d60'], n = 5 } = {}) => { const R = rng(t * 100 | 0); for (let q = 0; q < n; q++) { const g = new THREE.Group(); g.position.set(...at); w.g.add(g); const m = 8 + q * 6, d = 1.8 + q * r / n; V.blocks(Array.from({ length: m }, (_, i) => { const a = i / m * P * 2; return { p: [Math.cos(a) * d, -.45, Math.sin(a) * d], s: [d * 5 / m, .9, 1.1], r: [R.range(-.2, .2), -a + P / 2, R.range(-.2, .2)], c: R.pick(c) }; }), { parent: g }); V.on((T) => { const e = T - t - q * .055; g.visible = e > 0 && e < .75; g.position.y = at[1] + Math.sin(clamp(e / .7) * P) * (1.25 - q * .14) - .45; }); } };
  const yard = (parent, c = ['#4d5268', '#5a6078', '#434759', '#666c84']) => kit.floor(V, { w: 60, d: 60, tile: 3, colors: c, bump: .1, parent });
  const men = (gk, rk, o = {}) => { const g = chaudhary(V, w.g), r = rajpal(V, w.g, o); g.play(gk); r.play(rk); talk(V, g, ENV, GS); talk(V, r, ENV, RS); return [g, r]; };

  // ---- 1. The hand that is not taken (0 - 7.8) ----
  w = world([0, 0, 0], [-1, 7.85], [58.7, D + 1]); sky(0, BLOOD, 7.4); yard(w.g);
  kit.gate(V, { at: [0, 0, -13], w: 17, h: 12, arch: [6, 7.6], parent: w.g, colors: ['#6e3a34', '#5f302c', '#7d463c', '#532826'] });
  kit.disc(V, { at: [0, 13, -46], r: 11, color: '#ff5a3c', glow: 1.25, parent: w.g }); car(V, w.g, { at: [0, 0, -7.4], beam: 5 });
  V.drift({ box: [16, 11, 12], n: 90, colors: ['#ff8a5a', '#ffb27a', '#8a2a20'], size: .06, fall: -.5, glow: 1.2, parent: w.g });
  { const [g, r] = men([{ t: 0, pos: [-1.55, 0, 0], yaw: P / 2, pose: 'offer', mood: 'laugh', eyes: 1 }, { t: 2.6, mood: 'calm' }, { t: 6.9, pose: 'idle', mood: 'sad' }, { t: 30, pose: 'offer', mood: 'laugh', eyes: 1 }], [{ t: 0, pos: [1.6, 0, 0], yaw: -P / 2, pose: 'idle', mood: 'calm' }, { t: 5.9, yaw: P * .1, turn: 0 }, { t: 6.55, yaw: P * .1 }, { t: 30, yaw: -P / 2 }], { gust: .5 }); behind(V, r); }
  cam(0, [.3, 1.5, 10.6], [0, 2.9, 0], { push: .6 });
  cam(1.28, [-2.6, 2.1, 3.4], [.6, 2.35, -.3], { push: .25, roll: -.06 }); shots.at(-1).fov = 46; cam(2.3, [0, 1.5, 9.6], [0, 3.6, 0], { push: .2 }); say([[['हम', 2.35], ['मुजरिमों', 2.6, GOLD], ['से', 2.95]], [['हाथ', 3.08], ['नहीं', 3.24, RED, 1.35], ['मिलाते', 3.5]]], 3.98, { d: 6.6 });
  cam(4.12, [-1.2, 1.8, 6.8], [.95, 3.7, 0], { push: .16, roll: .04 }); say([[['दिल', 4.2, RED, 1.25], ['मिलता', 4.45], ['है', 4.7], ['तो', 4.85]], [['हाथ', 5.02], ['मिलाना', 5.2]], [['अच्छा', 5.5, GOLD], ['लगता', 5.76], ['है', 5.98]]], 6.5, { d: 5 });
  cam(6.62, [2.9, 1.1, 5], [1.3, 2.5, 0], { push: .5, whip: .2, roll: -.05 }); cam(7.24, [1.1, 2.3, 3.9], [-1.45, 2.4, 0], { push: .4, whip: .2, roll: .05 });

  // ---- 2. The landlord names himself: the seat lifts (8 - 10.3) ; his family (16.8 - 20.3) ----
  w = world([85, 0, 0], [7.6, 10.38], [16.3, 20.36]); sky(7.8, HALL, 10.2);
  const rise = (keys) => (t) => kf(t, keys);
  kit.room(V, { w: 17, d: 18, h: 17, roof: false, parent: w.g, wall: ['#8e2430', '#7c1d2a', '#9c3038'], floor: ['#c98a4a', '#b87a3c', '#d99a58'] });
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) kit.lantern(V, { at: [s * 5.6, 6.5 + i * 2.6, -5.5 + i * .4], size: 1, power: i ? 0 : 7, parent: w.g }); V.blocks(Array.from({ length: 16 }, (_, i) => ({ p: [s * 6.9, i + .5, -6], s: [1.2 + (i % 5 === 0) * .4, .98, 1.2 + (i % 5 === 0) * .4], c: i % 5 ? '#d9a04a' : '#f5c866' })), { parent: w.g }); }
  { const frames = [[-4.4, 9.4], [0, 11.6], [4.4, 9.4]]; const wall = only(V, w.g, 12, 30); frames.forEach(([x, y], i) => V.blocks([{ p: [x, y, -8.55], s: [3.1, 3.9, .3], c: '#f2b84b' }, { p: [x, y, -8.4], s: [2.6, 3.4, .2], c: '#4a2030' }, { p: [x, y - .9, -8.25], s: [1.7, 1.3, .2], c: ['#c98a1c', '#3a6a5a', '#7a3a6a'][i] }, { p: [x, y + .3, -8.2], s: [.95, .95, .24], c: '#a8673f' }, { p: [x, y + .95, -8.18], s: [1.25, .5, .34], c: '#d3202c' }, { p: [x, y + .1, -8.05], s: [.8, .14, .1], c: '#1d1411' }, { p: [x - .22, y + .42, -8.05], s: [.12, .16, .06], c: '#1d1411' }, { p: [x + .22, y + .42, -8.05], s: [.12, .16, .06], c: '#1d1411' }], { parent: wall })); }
  const seat1 = throne(V, w.g, rise([[8, 0], [8.35, .5, 'back'], [8.85, .5], [9.15, 1.6, 'back'], [9.55, 1.6], [9.85, 3, 'back'], [16.6, 3], [17.6, 3.2], [18.2, 3.2], [18.6, 5, 'back'], [19.88, 5], [20.2, 5.6]]));
  { const g = chaudhary(V, seat1); g.play([{ t: 0, pos: [0, 0, .2], pose: 'sit', mood: 'laugh', eyes: 1 }, { t: 8.85, pose: 'offer', pos: [0, -.18, .55] }, { t: 16, pose: 'open', pos: [0, -.18, .55] }]); talk(V, g, ENV, GS); }
  V.drift({ box: [14, 14, 10], at: [0, 0, 1], n: 110, colors: ['#ffd666', '#ffb84a'], size: .06, fall: .4, glow: 1.3, parent: w.g });
  cam(8, [0, 2.6, 13], [0, 6.9, 0], { push: .3, whip: .34 }); say([[['मेरा', 8.02], ['नाम', 8.42]], [['गंगाधर', 8.87, GOLD, 1.25]], [['चौधरी', 9.58, GOLD, 1.25], ['है', 9.82]]], 10.15, { d: 7, tall: .38 });

  // ---- 3. "And our name..." (10.4 - 16.4) ----
  w = world([0, -80, 0], [10.1, 16.7]); sky(10.42, NOIR, 16.4); yard(w.g);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 4 - i * 9; V.blocks([{ p: [s * 6.5, 3, z], s: [.24, 6, .24], c: '#1b1d28' }, { p: [s * 5.9, 6, z], s: [1.4, .16, .2], c: '#1b1d28' }, { p: [s * 5.3, 5.75, z], s: [.5, .4, .4], c: '#fff0cc', glow: 2.6 }], { parent: w.g }); if (i < 2) V.lamp([s * 5.2, 5.2, z], { parent: w.g, power: 14, dist: 15, color: '#ffe8c0' }); }
  kit.hills(V, { radius: 80, layers: ['#20253a', '#161a2a'], h: 22, parent: only(V, w.g, 10.35, 16.5) }); kit.disc(V, { at: [0, 15, -58], r: 12, color: '#c9ccd8', glow: .8, parent: w.g });
  const road = (t) => kf(t, [[9, -16], [16.8, 1.9, 'linear']]); car(V, w.g, { at: [0, 0, -21], beam: 8 });
  { const r = rajpal(V, w.g, { gust: .75 }); r.play([{ t: 9, pos: [0, 0, -9], pose: 'walk', mood: 'calm' }, { t: 14.86, pos: [0, 0, 0], pose: 'idle' }]); talk(V, r, ENV, RS); behind(V, r, 14.86); }
  V.drift({ box: [18, 10, 24], at: [0, 0, -6], n: 120, colors: ['#c9d2ea', '#8d95b0'], size: .05, fall: -.35, parent: w.g });
  const zR = (t) => -9 + (t - 9) * 9 / 5.86;
  cam(10.42, [1.6, .5, zR(10.42) + 2.8], [0, .75, zR(10.42)], { track: [0, 0, 1.536], whip: .3, roll: .08 }); say([[['और…', 10.44, WHITE]]], 11.2, { d: 2.6 });
  cam(11.35, [-1.5, 3.4, zR(11.35) - 4.6], [.2, 2.6, zR(11.35) + 2], { track: [0, 0, 1.536] }); cam(12.24, [.7, 2.5, zR(12.24) + 3.4], [0, 2.75, zR(12.24)], { track: [0, 0, 1.536], push: .15, roll: -.06 });
  cam(12.84, [0, 1.1, zR(12.84) + 7], [0, 3.2, zR(12.84)], { track: [0, 0, 1.536], push: .2 }); { const at = last; say([[['हमारा', 12.92], ['नाम', 13.36]]], 14.05, { d: 8.4 }); }
  cam(14.3, [2.9, 1, 3], [-.1, 2.5, -.5], { push: .3, roll: .07 }); cam(14.86, [0, .75, 9], [0, 4.2, 0], { push: .28, whip: .2 });
  say([[['राजपाल', 14.92, RED, 1.2]], [['चौहान', 15.72, RED, 1.2], ['है', 16, WHITE, .85]]], 16.45, { d: 9.4, exit: 'scatter' }); quake(14.94, [0, 0, 0]); quake(15.75, [0, 0, 0], { r: 14, n: 6 }); flash(14.92, [3, 9, 4], 300); flash(15.74, [-4, 8, 4], 420, '#ff4a40');

  // ---- 2b. His family of portraits ----
  w = { g: seat1.parent, o: [85, 0, 0] }; sky(16.84, HALL, 20.2);
  cam(16.82, [0, 4.4, 14.6], [0, 9.8, -1], { push: .25, whip: .34 }); say([[['मैं', 16.87], ['यहाँ', 17.12], ['के', 17.4]], [['मशहूर', 17.58, GOLD, 1.15]]], 18.05, { d: 8 }); say([[['चौधरी', 18.2, GOLD, 1.2]], [['ख़ानदान', 18.66, GOLD, 1.2], ['से', 19.06]]], 19.36, { d: 8 }); say([[['ताल्लुक', 19.45]], [['रखता', 19.78], ['हूँ', 19.86]]], 20.22, { d: 8 });

  // ---- 4. The rider of Ajmer (20.4 - 24.8) ----
  w = world([-90, 20, 0], [20.1, 25.06]); sky(20.42, DAWN, 24.7); kit.floor(V, { w: 70, d: 60, tile: 3, colors: ['#8a5a3c', '#9a6844', '#7a4e34'], parent: w.g }); kit.hills(V, { radius: 90, layers: ['#a0523c', '#7c3c38'], h: 24, parent: only(V, w.g, 20.36, 24.84) }); kit.stars(V, { n: 200, radius: 260, from: .35, parent: w.g }); kit.disc(V, { at: [0, 12, -60], r: 14, color: '#ff9a4a', glow: .95, parent: w.g });
  const st = rider(V, w.g, [.7, 0, -8]); st.rotation.y = 1.05; V.on((t) => { const k = ease.back(clamp((t - 22.05) / .5)); st.scale.setScalar(1); st.position.y = -11 + 11 * k; });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (4.6 + i * .8), z = -2 - i * 5; V.blocks([{ p: [x, 4, z], s: [.18, 8, .18], c: '#5a3420' }, ...[0, 1, 2, 3, 4].map((k) => ({ p: [x + s * (.35 + k * .4), 7.2 - k * .08, z], s: [.42, 1.5 - k * .26, .1], c: k % 2 ? '#ff7a1e' : '#ff9430' }))], { parent: w.g }); }
  { const r = rajpal(V, w.g, { gust: .5 }); r.play([{ t: 0, pos: [0, 0, 1.6], yaw: .15, mood: 'calm' }, { t: 21.95, pos: [-1.45, 0, .6], yaw: .3, cut: true }]); talk(V, r, ENV, RS); behind(V, r); }
  cam(20.42, [1, 1.9, 9.4], [0, 4.15, 1.6], { push: .3, whip: .3 }); say([[['और', 20.44], ['हमारा', 20.66]], [['ख़ानदानी', 20.98, GOLD]], [['सिलसिला', 21.52, GOLD]]], 21.9, { d: 6 });
  cam(22.08, [.4, 1.2, 13], [.5, 8.4, -4], { push: .5, whip: .26 }); say([[['अजमेर', 22.12, WHITE], ['के', 22.6]], [['मशहूर', 22.8, WHITE]]], 23.18, { d: 11 }); say([[['पृथ्वीराज', 23.32, RED, 1.15]], [['चौहान', 23.72, RED, 1.15], ['से', 24.12]], [['मिलता', 24.28, WHITE, .8], ['है', 24.44, WHITE, .8]]], 24.84, { d: 11 }); quake(22.1, [0, 0, -5], { r: 10, c: ['#9a6844', '#7a4e34'] });
  V.burst({ t: 23.34, pos: [0, 7, -5], n: 150, colors: ['#ffd666', '#ff9430'], size: .16, speed: 9, life: 1.5, glow: 1.4, parent: w.g });

  // ---- 5. Biggest landlord of Shikarpur: seat above the clouds (25 - 27.8) and "Collector sahab" (33.2 - 34.9) ----
  w = world([0, 90, 0], [24.8, 27.98], [32.9, 35.12]); sky(25.05, DAY, 27.6);
  kit.floor(V, { w: 170, d: 170, tile: 7, colors: ['#7aa84a', '#8fb955', '#c9b04a', '#5f9440', '#b59a48'], at: [0, -30, -25], bump: .4, parent: w.g }); kit.town(V, { at: [0, -30, -8], r: 40, n: 170, t: 0, dur: .1, colors: ['#e8d2b0', '#d9b48c', '#f0dfc4', '#c99a78'], glow: .3, keep: (x, z) => Math.hypot(x, z) > 7, parent: w.g }); kit.clouds(V, { n: 12, at: [0, -6, -85], box: [150, 10, 30], parent: w.g }); kit.hills(V, { at: [0, -30, 0], radius: 120, layers: ['#6f93b8', '#5a7ea6'], h: 26, parent: only(V, w.g, 24.98, 34.95) });
  const seat2 = throne(V, w.g, rise([[24.8, -7], [25.75, -1.5, 'io'], [26.7, -1.2], [27.15, 1.2, 'back'], [27.8, 1.5], [32.9, 1.5], [33.7, 2.2]]), { deep: 66 });
  { const g = chaudhary(V, seat2); g.play([{ t: 0, pos: [0, -.18, .6], pose: 'open', mood: 'laugh', eyes: 1 }, { t: 27, pose: 'lift' }, { t: 30, pose: 'offer', mood: 'calm', tilt: .12 }]); talk(V, g, ENV, GS); }
  cam(25.06, [3.5, 8.5, 14], [0, .6, 0], { push: .35, whip: .34, drift: [-.5, -.7, 0] }); say([[['मैं', 25.1]], [['शिकारपुर', 25.36, RED, 1.2], ['का', 25.86]]], 26.18, { d: 9 });
  cam(26.24, [0, -1.2, 11.4], [0, 5, 0], { push: .12, whip: .2 }); say([[['सबसे', 26.28], ['बड़ा', 26.7]], [['ज़मींदार', 27.06, GOLD, 1.3], ['हूँ', 27.42]]], 27.8, { d: 7.6 });

  // ---- 6. Men of his size bow here every morning (27.9 - 32.7) ----
  w = world([90, 60, 0], [27.7, 33.06]); sky(27.92, { ...DAWN, sat: .8, keep: '#d3202c' }, 32.7); yard(w.g, ['#c9a27c', '#b98f6a', '#d8b48e']);
  kit.gate(V, { at: [0, 0, -9], w: 16, h: 12, arch: [5, 7], parent: w.g }); kit.disc(V, { at: [0, 9, -50], r: 9, color: '#ffc470', glow: .95, parent: w.g }); for (const s of [-1, 1]) kit.tree(V, { at: [s * 11, 0, -5], h: 6, r: 3.2, parent: w.g });
  V.blocks(Array.from({ length: 4 }, (_, i) => ({ p: [0, .2 + i * .4, -6.2 + -i * .7], s: [8 - i, .42, 5 - i * .8], c: i % 2 ? '#8e1420' : '#e0c4a0' })), { parent: w.g });
  { const r = rajpal(V, w.g, { gust: .3 }); r.play([{ t: 0, pos: [0, 1.62, -7.3], mood: 'calm' }]); talk(V, r, ENV, RS); behind(V, r); const T = [['#2f7a4a', '#3d9a5e'], ['#2456b8', '#3a70d8'], ['#e8980c', '#ffb83a'], ['#8a4fd0', '#a56be8'], ['#d3202c', '#ee4450'], ['#0f9a8a', '#25b8a6']]; T.forEach((c, i) => { const s = i % 2 ? 1 : -1, k = i >> 1, a = lord(V, w.g, c, ['#f0e2c4', '#d8c6a4', '#efe6d6'][k]); a.play([{ t: 0, pos: [s * (1.75 + k * .35), 0, -1.6 + k * 2.15], yaw: P - s * .35, pose: 'idle' }]); bow(V, a, 30.18 + k * .1 + (i % 2) * .05); }); }
  V.drift({ box: [16, 10, 14], n: 120, colors: ['#ff6a88', '#ffb03a', '#d3202c'], size: .1, fall: .7, parent: w.g });
  cam(27.94, [.5, 3.2, 4.6], [0, 5.2, -7], { push: .3, whip: .3 }); say([[['तुम्हारी', 27.96]], [['हैसियत', 28.18, RED, 1.15], ['के', 28.6]], [['ज़मींदार', 28.86]]], 29.3, { d: 8 });
  cam(29.42, [0, 5, 9.4], [0, 5, -6], { push: .4, whip: .22 }); say([[['हर', 29.46], ['सुबह', 29.62]], [['हमें', 29.92], ['सलाम', 30.2, RED, 1.2], ['करने', 30.5]]], 30.88, { d: 9 });
  cam(31.02, [-.4, 1.4, 1.6], [0, 5.6, -8], { push: .3, whip: .24 }); say([[['हमारी', 30.95, WHITE, 1], ['हवेली', 31.5, RED, 1.15], ['पर', 31.95]], [['आते', 32.1], ['रहते', 32.34], ['हैं', 32.48]]], 32.86, { d: 6.4 });

  // ---- 5b. "Collector sahab" ----
  w = { g: seat2.parent, o: [0, 90, 0] }; sky(33.24, { ...DAWN, top: '#40203a' }, 34.9);
  cam(33.24, [1.1, 5, 6.6], [0, 6.1, .4], { push: .3, whip: .3, roll: .06 }); say([[['कलेक्टर', 33.36, GOLD]], [['साहब…', 33.68]]], 34.72, { d: 5 });

  // ---- 7. Collectors came, collectors went (35.1 - 39) ----
  w = world([-90, -60, 0], [34.8, 39.24]); sky(35.14, HALL, 38.9); kit.floor(V, { w: 40, d: 40, tile: 2, colors: ['#b8743c', '#a8662f', '#c98a4a'], parent: w.g });
  kit.wall(V, { w: 24, h: 17, at: [0, 0, -6], colors: ['#8e2430', '#7c1d2a', '#9c3038'], hole: (x, y) => y < 5.2 && [-4.6, 4.6].some((c) => Math.abs(x - c) < 1.5), parent: w.g }); for (const x of [-4.6, 4.6]) { V.blocks([{ p: [x, 2.6, -8], s: [3.4, 5.4, .2], c: '#ffd98a', glow: 1.3 }, ...[-1, 1].map((s) => ({ p: [x + s * 1.65, 2.6, -5.4], s: [.35, 5.4, .4], c: '#f2b84b' })), { p: [x, 5.4, -5.4], s: [3.8, .4, .5], c: '#f2b84b' }], { parent: w.g }); V.lamp([x, 3, -4], { parent: w.g, power: 9, dist: 9 }); }
  { const n = 5, C = ['#b89a62', '#9aa07a', '#a88a5a', '#8a94a8', '#b0885a'];
    for (let i = 0; i < n; i++) { const a = lord0(V, w.g, C[i], i), t0 = 34.6 + i * .24, x = (i - 2) * 1.12; a.play([{ t: 0, pos: [-4.6, 0, -7], yaw: P / 2, pose: 'walk', mood: 'smile' }, { t: t0, pos: [-4.6, 0, -7], pose: 'run' }, { t: t0 + 1.15, pos: [x, 0, 0], yaw: 0, pose: 'idle' }]); const j = joints(a), g0 = 38.24 + i * .09; V.on((t) => { const e = t - g0; if (e < 0) return; a.root.position.set(x + e * 7, e * 9 - e * e * 9, -e * 10); a.root.rotation.set(-e * 7, 0, -e * 5); for (const s of 'LR') j.sh[s].rotation.set(-2.6, 0, s === 'L' ? .5 : -.5); }); V.burst({ t: g0, pos: [x, .4, 0], n: 26, colors: ['#e8d2b0', '#c9a27c'], size: .16, speed: 4, parent: w.g }); } }
  cam(35.12, [-.4, 2, 12.6], [0, 4.6, -1], { push: .15, whip: .3, drift: [.25, 0, 0] }); say([[['आप', 35.2], ['जैसे', 35.52]], [['बहुत', 35.98], ['से', 36.26]], [['कलेक्टर', 36.4, GOLD, 1.15]]], 36.8, { d: 8.6 }); say([[['यहाँ', 36.86], ['आए', 37.18, GOLD, 1.2], ['भी', 37.48]]], 38.08, { d: 8.6 }); say([[['और', 38.2], ['चले', 38.4, RED, 1.25]], [['भी', 38.54], ['गए', 38.64, RED, 1.25]]], 39.06, { d: 8.6 });

  // ---- 8. "We are not that collector" (39.2 - 44.4) ----
  w = world([0, 0, -95], [38.95, 44.72]); sky(39.24, NOIR, 40.7); yard(w.g); kit.disc(V, { at: [0, 14, -46], r: 11, color: '#c9ccd8', glow: .8, parent: w.g }); kit.hills(V, { radius: 80, layers: ['#20253a', '#161a2a'], h: 20, parent: only(V, w.g, 39.16, 44.45) }); car(V, w.g, { at: [-.2, 0, -3.3], yaw: P * .32, beam: 5 });
  for (const s of [-1, 1]) { V.blocks([{ p: [s * 5.5, 3, -4], s: [.24, 6, .24], c: '#1b1d28' }, { p: [s * 5.5, 6, -4], s: [.7, .7, .7], c: '#fff0cc', glow: 2.2 }], { parent: w.g }); V.lamp([s * 5.2, 5.6, -3], { parent: w.g, power: 16, dist: 16, color: '#ffe8c0' }); }
  { const r = rajpal(V, w.g, { gust: .45 }); r.play([{ t: 0, pos: [0, 0, 1], mood: 'calm' }, { t: 40.36, pose: 'offer' }, { t: 41, pose: 'offer', yaw: .25 }, { t: 43.1, pose: 'idle', yaw: 0 }]); talk(V, r, ENV, RS); behind(V, r, 0, 40.36); behind(V, r, 43.1);
    const coin = new THREE.Group(); w.g.add(coin); V.blocks([{ p: [0, 0, 0], s: [.46, .46, .09], c: '#ffd666', glow: .9 }, { p: [0, 0, 0], s: [.62, .28, .09], c: '#ffd666', glow: .9 }, { p: [0, 0, 0], s: [.28, .62, .09], c: '#ffd666', glow: .9 }], { parent: coin }); V.on((t) => { const e = (t - 41) / 1.75; coin.visible = e > 0 && e < 1; const k = clamp(e); coin.scale.setScalar(.62); coin.position.set(-.85, 1.95 + Math.sin(k * P) * 1.35, 2.15); coin.rotation.set(t * 16, .5, 0); }); }
  V.drift({ box: [13, 12, 12], at: [0, 0, 1], n: 240, colors: ['#ffd666', '#f2b84b', '#ffe9a0'], size: .19, glow: .75, fall: 2.6, sway: .1, parent: only(V, w.g, 42.9, 44.7) });
  cam(39.22, [0, 1.1, 10.4], [0, 4.5, 0], { push: .25, whip: .26 }); say([[['हम', 39.28], ['वो', 39.66]], [['कलेक्टर', 39.96, WHITE, 1.05]], [['नहीं', 40.38, RED, 1.5]]], 40.86, { d: 8.6 }); quake(40.4, [0, 0, 1]); flash(40.4, [4, 9, 6], 300);
  sky(41, BLOOD, 42.8); cam(41, [-1.5, 1.8, 7.8], [.1, 3.95, 1], { push: .2, whip: .22, roll: -.05 }); say([[['कलेक्टरी', 41.06, RED, 1.15], ['तो', 41.46]], [['हम', 41.66], ['शौक', 41.86, RED, 1.3], ['से', 42.08]], [['करते', 42.3], ['हैं', 42.46]]], 42.9, { d: 5.8 });
  sky(43.12, { ...NOIR, sat: .85 }, 44.3); cam(43.1, [.6, .8, 8.4], [0, 4, 1], { push: .3, whip: .22, roll: .04 }); say([[['रोज़ी', 43.22, GOLD], ['रोटी', 43.48, GOLD]], [['के', 43.76], ['लिए', 43.94], ['नहीं', 44.12, RED, 1.35]]], 44.55, { d: 6 });

  // ---- 9. The seat comes down (44.6 - 59.4) ----
  w = world([-90, -150, -60], [44.3, D + 1]); sky(44.62, { ...HALL, top: '#200a10', mid: '#5a1a18', low: '#c0582a' }, 47.6); yard(w.g); kit.gate(V, { at: [0, 0, -15], w: 18, h: 13, arch: [6, 8], parent: w.g, colors: ['#6e3a34', '#5f302c', '#7d463c', '#532826'] }); kit.disc(V, { at: [0, 15, -50], r: 12, color: '#ff5a3c', glow: 1.25, parent: w.g }); kit.hills(V, { radius: 85, layers: ['#4a1a20', '#2c1018'], h: 18, parent: only(V, w.g, 44.56, 59.1) });
  const fall = (t) => kf(t, [[44.3, 6.6], [45.88, 6.6], [46.05, 5.4, 'in'], [46.4, 5.4], [46.58, 4.1, 'in'], [47.05, 4.1], [47.25, 3, 'in'], [47.85, 3], [48.05, 1.6, 'in'], [48.32, 1.6], [48.6, -.55, 'in']]), S = [-3.4, 0, -3], seat3 = throne(V, w.g, fall, { at: S, deep: 20 });
  V.on((t) => { const k = clamp((t - 48.4) / .3); seat3.rotation.z = Math.sin(t * 60) * .012 * (t > 45.88 && t < 48.6 ? 1 : 0) + k * .42; seat3.position.x = S[0] - k * .5; });
  for (const t of [45.9, 46.42, 47.08, 47.88, 48.34, 48.58]) { V.burst({ t, pos: [S[0], 1, S[2] + 1.8], n: 70, colors: ['#ffd666', '#d18f1d', '#f2b84b', '#8a6a4a'], size: .24, speed: 7, life: 1.3, gravity: 12, parent: w.g }); }
  { const R = rng(77); V.blocks(Array.from({ length: 46 }, () => { const a = R() * P * 2, q = 2 + R() * 2.6; return { p: [S[0] + Math.cos(a) * q, .24, S[2] + Math.sin(a) * q * .8 + .6], s: [1.3, .46, .85], r: [R.range(-.3, .3), R() * 6, R.range(-.3, .3)], c: R.pick(['#e8a72c', '#d18f1d', '#f5c04a']) }; }), { parent: (() => { const g = new THREE.Group(); w.g.add(g); V.on((t) => { const k = clamp((t - 48.5) / .2); g.visible = k > 0; g.scale.y = .2 + .8 * k; }); return g; })() }); }
  const [gg, rr] = men([{ t: 0, pos: [0, 0, 0], pose: 'sit', mood: 'calm' }], [{ t: 0, pos: [2.2, 0, 1.6], yaw: -P * .3, mood: 'calm' }, { t: 47.6, yaw: 0 }, { t: 51.1, yaw: P, pose: 'walk' }, { t: 55.3, pos: [1.2, 0, -5.2], yaw: P, pose: 'idle' }, { t: 55.6, cut: false, yaw: 0, pos: [1.2, 0, -5.2] }, { t: 55.61, pose: 'walk', yaw: 0 }, { t: 58.4, pos: [.4, 0, .6], pose: 'idle' }], { gust: .8 }); behind(V, rr, 0, 51.1); behind(V, rr, 58.4);
  seat3.add(gg.root); gg.play([{ t: 0, pos: [0, 0, .2], pose: 'sit', mood: 'calm' }, { t: 45.9, pose: 'shiver', pos: [0, -.18, .5], mood: 'sad' }, { t: 48.32, pose: 'open' }, { t: 48.7, pose: 'sit', mood: 'sad' }]);
  V.on((t) => { const k = clamp((t - 48.34) / .32); if (!k) return; gg.root.position.set(.4 + k * 1.5, .1 - k * .15 + Math.sin(k * P) * .8, .5 + k * 3); seat3.updateWorldMatrix(true, false); gg.root.rotation.z = -seat3.rotation.z; gg.root.rotation.y = .5; });
  car(V, w.g, { at: [1.2, 0, -10], beam: 8 });
  V.drift({ box: [18, 13, 16], n: 170, colors: ['#ff8a4a', '#ffb87a', '#ff5a3a'], size: .065, fall: -.7, glow: 1.3, parent: only(V, w.g, 47.7, D + 1) });
  cam(44.68, [3.6, 1.2, 10.4], [-2.4, 7.8, -2], { push: .2, whip: .18 }); say([[['मुझे', 44.72], ['तुम्हारी', 45.12]], [['नसीहत', 45.9, GOLD, 1.2]], [['याद', 46.42], ['रहेगी', 46.7]]], 47.04, { d: 7 }); say([[['कलेक्टर', 47.08, GOLD]], [['साहब', 47.4]]], 47.76, { d: 7 });
  sky(47.86, NOIR, 50.2); cam(47.84, [.9, 1.3, 13.4], [.1, 4.9, 0], { push: .2, whip: .18 }); say([[['नसीहत', 47.9]], [['नहीं', 48.32, RED, 1.35]]], 48.98, { d: 7.2 }); flash(48.32, [4, 9, 8], 320); quake(48.34, [2.2, 0, 1.6], { r: 11, n: 6 });
  cam(49.12, [1.6, .7, 8], [2.1, 4.1, 1.6], { push: .22, whip: .2, roll: .05 }); say([[['ये', 49.18], ['मुलाक़ात', 49.28, RED, 1.2]], [['भी', 49.82], ['याद', 49.98]], [['रखना', 50.4, RED, 1.3]]], 51, { d: 5.4, exit: 'scatter' }); flash(50.4, [-2, 9, 8], 320);
  sky(51.2, { ...BLOOD, sat: .6 }, 58.6); cam(51.62, [-.6, 3.7, 8], [-1.3, 1.5, -.6], { push: .22, whip: .3 }); cam(53.24, [1.4, 1.2, 3.6], [1.3, 2.4, -6], { push: .5, whip: .3 }); cam(54.6, [5.4, .8, -1.4], [1.1, 2.6, -5.4], { push: .3, whip: .34, roll: -.05 });
  cam(55.86, [1.1, .7, 2.6], [1.1, 2.6, -5], { whip: .14, push: -.35 }); cam(57.34, [2.4, 1.7, 1.9], [.75, 2.5, -1.7], { whip: .14, push: -.3, roll: .07 }); cam(57.94, [.4, .7, 7.6], [.5, 2.9, 0], { whip: .14, push: .5 });
  for (const t of [55.86, 57.34, 57.94]) { flash(t, [2, 9, 6], 380, '#ffb0a0'); quake(t, [.8, 0, t < 57 ? -4.8 : -1], { r: 12, n: 6, c: ['#5a3a40', '#6b4448', '#49303a'] }); }
  w = { g: null, o: [0, 0, 0] }; cam(59.3, [.3, 1.5, 10.6], [0, 2.9, 0], { whip: .32 }); // settled on the opening frame, so the loop is clean
  envs.push({ t: D, ...BLOOD }); V.env(envs.sort((a, b) => a.t - b.t)); V.camera_(shots, { loopWhip: .05 });
} };
function lord0(V, parent, c, i) { return clerk(V, parent, c, i); }
import { actor } from 'voxel/actor';
const clerk = (V, parent, c, i) => actor(V, { who: 'him', outfit: 'vest', main: c, sleeve: c, legs: c, trim: '#f2b84b', hairstyle: 'cap', capColor: c, shoe: '#3a2016', skin: ['#a8673f', '#8a5230', '#c08050', '#9a6038', '#b87a4c'][i], glasses: i % 2 === 0, parent });
/** Group shown only between two times inside a world. */
function only(V, parent, a, b) { const g = new THREE.Group(); parent.add(g); V.on((t) => (g.visible = t >= a && t <= b)); return g; }
