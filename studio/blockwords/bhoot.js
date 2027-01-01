// "Kabristan ki party": New Year's Eve among the graves. The skeleton groom dances until his hand stays in the bride's; then it goes quiet, and her veil comes up.
import { THREE, clamp, ease, kf, rng } from 'voxel';
import { actor } from 'voxel/actor';
import * as kit from 'voxel/kit';
import { pix } from 'voxel/things';
import ENV from './bhoot_env.json' with { type: 'json' };
import { joints, turban } from './cast.js';
import { reel, only } from './reel.js';
const D = 445 / 30, P = Math.PI, RED = '#ff2a3c', GOLD = '#ffc84a', GREEN = '#6dff8a', CYAN = '#7ae8ff', BONE = '#efe8d2';
const BEATS = [.21, .74, 1.3, 1.86, 2.39, 2.93, 3.46, 4.02, 4.57, 5.11, 5.67, 6.2, 6.76, 7.29, 7.85, 8.38, 8.94, 9.47, 10.03, 10.57, 11.12, 11.66, 12.21], STOP = 12.3, SNAP = 11.66, SCREAM = 14;
const hop = (t) => { if (t > STOP) return 0; const b = BEATS.findLast((x) => x <= t) ?? -.34; return Math.sin(clamp((t - b) / .5) * P); };
const sway = (t) => Math.sin((Math.min(t, STOP) - .21) / 1.11 * P * 2);
const NIGHT = { top: '#0d0b33', mid: '#3c2b86', low: '#9a5ccc', sun: { dir: [-.45, .75, .6], color: '#dfe4ff', power: 1.05 }, sky: { color: '#8f86e0', power: .5 }, amb: .38, fog: [26, 120], sat: 1.08, bloom: .42 };
const COLD = { ...NIGHT, top: '#06183c', mid: '#1f5a8c', low: '#62c0d0', sky: { color: '#7fc0e8', power: .5 } };
const WARM = { ...NIGHT, top: '#1a0a34', mid: '#7a2a7c', low: '#ff8a6a', sky: { color: '#d08ac8', power: .5 } };
const DEAD = { top: '#020308', mid: '#0b1226', low: '#223056', sun: { dir: [-.6, .7, .3], color: '#9fb4ff', power: .5 }, sky: { color: '#4a5c96', power: .22 }, amb: .16, fog: [7, 40], sat: .6, keep: '#c8141f', bloom: .5 };
const BLOOD = { ...DEAD, top: '#2a0206', mid: '#8c0d14', low: '#ff2a1e', sun: { dir: [.2, .3, .9], color: '#ffd8d0', power: .62 }, sky: { color: '#ff5a50', power: .3 }, amb: .2, sat: 1.1, bloom: .3 };

/** Skull relief on an actor's head. open(t) 0-1 drops the jaw, eyes(t) 0-1 lights the sockets. */
function skull(V, head, { bone = BONE, eye = '#8affd0', open, eyes = () => 1, fangs } = {}) {
  const K = '#0a0810', it = [{ p: [0, .6, .47], s: [1.02, .66, .1], c: bone }, { p: [0, .3, .47], s: [.74, .1, .1], c: bone }]; for (const s of [-1, 1]) it.push({ p: [s * .24, .6, .515], s: [.34, .32, .04], c: K }, { p: [s * .24, .8, .53], s: [.4, .07, .06], r: [0, 0, s * .22], c: bone }, { p: [s * .05, .4, .525], s: [.06, .12, .03], c: K });
  V.blocks(it, { parent: head, jitter: .04 }); const teeth = (g, y, h, z = .53) => V.blocks(Array.from({ length: 6 }, (_, i) => ({ p: [(i - 2.5) * .125, y - (fangs && (i === 1 || i === 4) ? h * .35 : 0), z], s: [.1, h * (fangs && (i === 1 || i === 4) ? 1.7 : 1), .07], c: '#fffbe8' })), { parent: g, jitter: .03 });
  V.blocks([{ p: [0, .12, .48], s: [.78, .36, .05], c: K }, { p: [0, .12, .505], s: [.56, .2, .01], c: '#7a0a14' }], { parent: head, jitter: 0 }); teeth(head, .22, .13); const jaw = new THREE.Group(); head.add(jaw); V.blocks([{ p: [0, .02, .47], s: [.8, .16, .14], c: bone }], { parent: jaw }); teeth(jaw, .12, .1);
  const lit = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * .24, .6, .54); head.add(g); V.blocks([{ p: [0, 0, 0], s: [.15, .15, .04], c: eye, glow: 2 }], { parent: g, jitter: 0 }); return g; });
  V.on((t) => { const o = open(t), e = eyes(t); jaw.position.y = -o * .3; jaw.rotation.x = o * .25; lit.forEach((g) => { g.visible = e > .02; g.scale.setScalar(Math.max(.01, e)); }); });
}
const voice = (t) => { const i = t * 30, k = Math.floor(i); return t > STOP ? 0 : clamp(((ENV[k] ?? 0) * (1 - i + k) + (ENV[k + 1] ?? 0) * (i - k)) * 1.9); };
/** Arm of bones over the actor's limb. */
function groom(V, parent, { sing = true } = {}) {
  const a = actor(V, { who: 'him', outfit: 'vest', main: '#15101f', sleeve: '#15101f', legs: '#f3ead4', shoe: '#e0701c', skin: BONE, hair: BONE, trim: '#15101f', parent }), j = joints(a);
  skull(V, a.head, { open: (t) => (t > 11.9 ? .15 : sing ? voice(t) : 0) }); turban(V, a.head, ['#ff8a1e', '#ffb02e'], '#ff3b6a');
  const r = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) r.push({ p: [s * .25, .34 + i * .17, .3], s: [.38, .09, .1], r: [0, 0, s * .12], c: BONE }, { p: [s * .46, .34 + i * .17, .12], s: [.08, .09, .36], c: BONE }); r.push({ p: [0, .56, .29], s: [.11, .8, .09], c: BONE }); for (let i = 0; i < 13; i++) { const q = (i / 12 - .5) * 2; r.push({ p: [q * .42, .16 + q * q * .8, .4 + .05 * (1 - q * q)], s: .15, c: i % 2 ? '#ff9a1e' : '#ffc832' }); } V.blocks(r, { parent: j.chest, jitter: .05 });
  for (const s of 'LR') { V.blocks([{ p: [0, -.2, .03], s: [.17, .5, .42], c: BONE }, { p: [0, -.02, 0], s: [.36, .16, .4], c: BONE }], { parent: j.sh[s] }); V.blocks([{ p: [0, -.14, .03], s: [.15, .3, .38], c: BONE }], { parent: j.el[s] }); }
  const core = kit.heart(V, { at: [.14, .66, .34], size: .2, color: '#ff2a4a', glow: 1.7, parent: j.chest }); a.core = core; a.j = j; return a;
}
function bride(V, parent, lift) {
  const a = actor(V, { who: 'her', outfit: 'lehenga', main: '#c4101f', accent: '#8e0c1c', trim: '#ffcf4a', sleeve: '#8e0c1c', skin: '#8fa3bd', legs: '#8e0c1c', hair: '#15101a', bindi: false, parent }), j = joints(a), R = '#d3182a';
  skull(V, a.head, { bone: '#b9c6d8', eye: '#ff2a1e', fangs: true, open: (t) => (t >= SCREAM ? .75 + .3 * Math.sin(t * 50) : 0), eyes: (t) => (t < SCREAM ? 0 : 1.35) });
  V.blocks([{ p: [0, 1.13, -.04], s: [1.3, .16, 1.2], c: R }, { p: [0, .5, -.58], s: [1.3, 1.5, .14], c: R }, ...[-1, 1].flatMap((s) => [{ p: [s * .62, .5, -.06], s: [.13, 1.4, 1.1], c: R }, { p: [s * .62, .5, .5], s: [.15, 1.4, .08], c: '#ffcf4a' }])], { parent: a.head });
  const veil = new THREE.Group(); veil.position.set(0, 1.16, .58); a.head.add(veil); const it = []; for (let x = 0; x < 9; x++) for (let y = 0; y < 8; y++) it.push({ p: [(x - 4) * .145, -.1 - y * .15, .02 + (x % 2) * .03], s: [.15, .155, .06], c: y === 7 ? '#ffcf4a' : (x + y) % 4 ? R : '#e8303e' }); V.blocks(it, { parent: veil, jitter: .1 });
  const dim = [-1, 1].map((s) => { const g = new THREE.Group(); veil.add(g); V.blocks([{ p: [s * .24, -.55, .09], s: [.16, .12, .03], c: '#ff2a1e', glow: 2.2 }], { parent: g, jitter: 0 }); return g; });
  V.on((t) => { const k = lift(t); veil.rotation.x = -2.5 * k + Math.sin(t * 4) * .03; dim.forEach((g) => (g.visible = t > 13.42 && t < SCREAM && !(t > 13.56 && t < 13.64))); }); a.j = j; return a;
}
/** Bed-sheet bhoot with a party hat, floats and hops on the beat. */
function bhoot(V, parent, at, yaw, i, { dhol } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.position.set(...at); g.rotation.y = yaw; parent.add(g); g.add(b); const W = ['#eef0ff', '#d8e0ff', '#f6ecff'][i % 3], it = [], H = ['#ff4a7a', '#ffc832', '#4ad0ff', '#8aff6a'][i % 4];
  [[1.15, .3, 2.75], [1.3, .5, 2.35], [1.34, .5, 1.85], [1.44, .5, 1.35], [1.56, .45, .9]].forEach(([w, h, y]) => it.push({ p: [0, y, 0], s: [w, h, w * .8], c: W })); for (let k = 0; k < 6; k++) it.push({ p: [(k - 2.5) * .27, .55, .48], s: [.24, .3 + (k % 2) * .25, .2], c: W }, { p: [(k - 2.5) * .27, .55, -.48], s: [.24, .3 + ((k + 1) % 2) * .25, .2], c: W });
  for (const s of [-1, 1]) it.push({ p: [s * .28, 2.3, .54], s: [.24, .36, .06], c: '#120c20' }, { p: [s * .28 + .05, 2.38, .58], s: [.07, .09, .03], c: '#fff', glow: 1 }, { p: [s * .44, 2.02, .55], s: [.2, .1, .04], c: '#ff9ac0' }); it.push({ p: [0, 1.95, .55], s: [.3, .22, .06], c: '#3a1030' }); [.56, .42, .28, .14].forEach((w, k) => it.push({ p: [.1, 2.98 + k * .2, 0], s: [w, .21, w], c: k % 2 ? '#fff' : H })); it.push({ p: [.1, 3.82, 0], s: .18, c: H, glow: 1 });
  V.blocks(it, { parent: b, jitter: .03 }); const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * .7, 1.95, .15); b.add(a); V.blocks([{ p: [s * .3, 0, .05], s: [.7, .3, .34], c: W }], { parent: a }); return [a, s]; });
  if (dhol) V.blocks([{ p: [0, 1.25, .95], s: [1.3, .8, .8], c: '#c8401e' }, ...[-1, 1].map((s) => ({ p: [s * .7, 1.25, .95], s: [.14, .92, .92], c: '#ffe2a8' })), ...[-1, 0, 1].map((s) => ({ p: [s * .36, 1.25, .95], s: [.06, .84, .84], c: '#ffc832' }))], { parent: b });
  V.on((t) => { const h = hop(t + (i % 2) * .02), s = sway(t + i * .28); b.position.y = .25 + h * .4 + (t > STOP ? 0 : 0); b.rotation.z = s * .12; arms.forEach(([a, q]) => (a.rotation.z = dhol ? -q * (.9 - h * .5) : q * (.4 + h * .9))); }); return g;
}
const stone = (V, parent, at, yaw, h = 2, rows, c = ['#6a6f92', '#787ea4', '#5d6284']) => { const g = new THREE.Group(), r = rng(at[0] * 91 + at[2] * 17 + 300 | 0); g.position.set(...at); g.rotation.set(0, yaw, r.range(-.1, .1)); parent.add(g); const w = h * .72, it = []; for (let y = 0; y < 6; y++) { const q = y < 4 ? 1 : y < 5 ? .86 : .56; it.push({ p: [0, h * (y + .5) / 6, 0], s: [w * q, h / 6 - .01, .5], c: r.pick(c) }); } it.push({ p: [0, .12, .1], s: [w * 1.3, .28, .9], c: c[2] }); V.blocks(it, { parent: g }); if (rows) pix(V, g, rows[0], rows[1], rows[2]); return g; };
const DIG = { 2: ['###', '..#', '###', '#..', '###'], 0: ['###', '#.#', '#.#', '#.#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'] };
const num = (s) => [0, 1, 2, 3, 4].map((y) => [...s].map((d) => DIG[d][y]).join('.'));
function yard(V, g, { seed = 5, clear = 3 } = {}) {
  kit.floor(V, { w: 70, d: 60, tile: 2.5, colors: ['#3d4a5c', '#465468', '#34405a', '#4f5d70'], bump: .22, seed, parent: g }); const r = rng(seed);
  for (let i = 0; i < 26; i++) { const x = r.range(-15, 15), z = r.range(-24, 1); if (Math.abs(x) < clear + (z < -6 ? -1 : 0) || z > -2.5 && Math.abs(x) < 5) continue; stone(V, g, [x, 0, z], r.range(-.3, .3), r.range(1.6, 2.9)); }
  kit.disc(V, { at: [2, 15, -56], r: 11.5, color: '#f6dfa4', glow: .88, parent: g });
  for (const s of [-1, 1]) { const it = [], t = []; for (let k = 0; k < 9; k++) it.push({ p: [s * (8.5 - Math.sin(k * .5) * .4), k * 1.1 + .5, -9], s: [.95 - k * .07, 1.15, .95 - k * .07], c: '#1c1430' }); for (let k = 0; k < 9; k++) { const y = 4 + k * .75, d = k % 2 ? 1 : -1; for (let m = 0; m < 5; m++) it.push({ p: [s * 8.3 + d * (m * .8 + .4), y + m * .42, -9 + (k % 3 - 1) * .5], s: [.95, .3 - m * .035, .3 - m * .03], r: [0, 0, d * .5], c: '#1c1430' }); } V.blocks(it, { parent: g }); }
  const c = ['#ffd24a', '#ff4a7a', '#4ad0ff', '#7aff8a', '#c88aff'], on = only(V, g, -1, STOP); for (const [a, b, sag] of [[[-9, 9, -6], [9, 9.6, -6], 1.6], [[-9, 7.2, -3], [9, 6.6, -3], 1.1]]) { kit.lights(V, { a, b, sag, n: 20, colors: c, size: .3, glow: 1.9, parent: on }); kit.lights(V, { a, b, sag, n: 20, colors: ['#2a2444'], size: .2, glow: .1, parent: g }); }
  for (const [x, col] of [[-5, '#ff5a9a'], [0, '#ffd070'], [5, '#5ad8ff']]) V.lamp([x, 5.6, -1.5], { parent: on, power: 11, dist: 15, color: col });
}
/** Dead hands that pop from the soil and wave on the beat. */
function hands(V, g, list, t0 = 0) { list.forEach(([x, z, k], i) => { const a = new THREE.Group(); a.position.set(x, 0, z); g.add(a); const c = ['#7fa88c', '#8fa3bd', BONE][i % 3]; V.blocks([{ p: [0, .5, 0], s: [.34, 1.6, .34], c }, { p: [0, 1.4, 0], s: [.56, .44, .28], c }, ...[-1, 0, 1, 2].map((f) => ({ p: [(f - .5) * .15, 1.78, 0], s: [.11, .4, .18], r: [0, 0, -(f - .5) * .12], c })), { p: [.36, 1.42, 0], s: [.14, .34, .18], r: [0, 0, -.6], c }, { p: [0, -.02, 0], s: [1.1, .22, 1], c: '#2a2030' }], { parent: a }); V.on((t) => { const u = ease.back(clamp((t - t0 - i * .07) / .3)); a.position.y = -2.1 + 2.1 * u * (k ?? 1) + hop(t) * .12; a.rotation.z = sway(t + i * .2) * .32; }); }); }
const rocket = (V, g, t, p, c, n = 110) => V.burst({ t, pos: p, n, colors: c, size: .26, speed: 11, life: 1.25, gravity: 3.5, up: .1, glow: 1.7, parent: g, seed: t * 10 | 0 });

export default { duration: D, fps: 30, build(V) {
  const R = reel(V, { hot: [RED] }); let w;
  // ---- 1. December, and nobody here feels it (0 - 2.1) ----
  w = R.world([0, 0, 0], [-1, 2.18]); R.sky(0, NIGHT, 1.95); yard(V, w.g); hands(V, w.g, [[-2.5, 1.3], [2.6, 1], [-3.6, -1.2], [3.7, -1.4]], -1);
  { const a = groom(V, w.g); a.play([{ t: 0, pos: [0, 0, 0], pose: 'dance' }]); V.on((t) => { a.root.position.y = hop(t) * .3; a.root.rotation.y = sway(t) * .35; }); bhoot(V, w.g, [-2.7, 0, -2.6], .3, 0, { dhol: 1 }); bhoot(V, w.g, [2.7, 0, -2.6], -.3, 1); bhoot(V, w.g, [-5, 0, -6], .3, 2); bhoot(V, w.g, [5.2, 0, -6], -.3, 3); }
  R.cam(0, [0, 1.3, 10.4], [0, 3.9, 0], { push: .55 }); R.say([[['दिसंबर', 0.16, CYAN, 1.2], ['का', .6]], [['महीना', .9], ['यार', 1.66]]], 2, { d: 7, tall: .32 });
  // ---- 2. Cold enough to rattle (2.1 - 4.4) ----
  w = R.world([85, 0, 0], [1.9, 4.62]); R.sky(2.14, COLD, 4.3); yard(V, w.g, { seed: 9 });
  { const a = groom(V, w.g); a.play([{ t: 0, pos: [-1.25, 0, 0], yaw: .5, pose: 'shiver' }]); V.on((t) => { a.root.position.x = -1.25 + Math.sin(t * 70) * .035; a.head.rotation.z = Math.sin(t * 60) * .05; }); bhoot(V, w.g, [2, 0, -.5], -.5, 1); bhoot(V, w.g, [3.3, 0, -3], -.4, 2); bhoot(V, w.g, [-3.6, 0, -3], .4, 0);
    const f = new THREE.Group(); f.position.set(.45, 0, .7); w.g.add(f); V.blocks([{ p: [0, .16, 0], s: [1.7, .28, .3], r: [0, .6, 0], c: BONE }, { p: [0, .26, 0], s: [1.7, .28, .3], r: [0, -.6, 0], c: BONE }], { parent: f }); const q = rng(3); for (let i = 0; i < 16; i++) { const g = new THREE.Group(), o = [q.range(-.5, .5), q.range(-.3, .3), q(), q.range(.2, .36)]; f.add(g); V.blocks([{ p: [0, 0, 0], s: 1, c: ['#3aff7a', '#a8ffb0', '#1fd06a'][i % 3], glow: 1.05 }], { parent: g, jitter: 0 }); V.on((t) => { const k = (t * 1.6 + o[2]) % 1; g.position.set(o[0] * (1 - k * .7), .4 + k * 1.5, o[1]); g.scale.setScalar(o[3] * (1 - k) + .02); }); } V.lamp([.45, 1.7, 1.6], { parent: w.g, power: 3.2, dist: 9, color: '#5aff9a' }); }
  V.drift({ box: [15, 12, 12], at: [0, 0, 1], n: 230, colors: ['#ffffff', '#cfe8ff'], size: .1, fall: 2, glow: .8, parent: w.g });
  R.cam(2.12, [.5, 1.9, 8.2], [0, 3.7, 0], { push: .35, whip: .24 }); R.say([[['ठंड', 2.2, CYAN, 1.35], ['है', 2.74]], [['कमाल', 3.1, GOLD, 1.2], ['की', 3.92]]], 4.4, { d: 6.6, tall: .36 });
  // ---- 3. Happy New Year, from the heart (4.5 - 6.1) ; hand in hand (8.6 - 12.3), then quiet, then not ----
  const stageA = (w = R.world([0, -70, 0], [4.3, 6.3], [8.42, D + 1])); R.sky(4.56, WARM, 5.95); yard(V, w.g, { seed: 21, clear: 4.6 }); hands(V, w.g, [[-4, .6], [4, .5]], 4.4);
  const guests = only(V, w.g, 4, STOP + .02); [[-3.6, -3, .35, 0, 1], [3.6, -3, -.35, 1], [-5.8, -6.5, .3, 2], [5.8, -6.5, -.3, 3], [-1.9, -6.5, .1, 4], [1.9, -6.5, -.1, 5]].forEach(([x, z, y, i, d]) => bhoot(V, guests, [x, 0, z], y, i, { dhol: d }));
  const gr = groom(V, w.g), br = bride(V, w.g, (t) => ease.out(clamp((t - SCREAM + .02) / .07))); gr.play([{ t: 0, pos: [-1.05, 0, 0], yaw: .15, pose: 'dance' }, { t: SNAP, pose: 'idle' }]); br.play([{ t: 0, pos: [1.05, 0, 0], yaw: -.15, pose: 'dance' }, { t: SNAP, pose: 'idle' }]);
  // the hand that changes owner: bones to the elbow
  const mit = new THREE.Group(); br.hand.R.add(mit); V.blocks([{ p: [0, -.1, .1], s: [.3, .28, .26], c: BONE }, ...[0, 1, 2, 3].map((i) => ({ p: [(i - 1.5) * .085, .12, .12], s: [.07, .24, .12], c: BONE })), { p: [0, -.42, .1], s: [.15, .48, .15], c: BONE }, { p: [0, -.7, .1], s: [.24, .14, .22], c: BONE }, { p: [0, -.28, .1], s: [.34, .1, .3], c: '#ffb02e' }], { parent: mit });
  V.on((t) => { const d = t < STOP, h = hop(t), s = sway(t), off = t >= SNAP, e = clamp((t - SNAP) / .3), q = clamp((t - 12.35) / .9);
    gr.hand.L.visible = !off; gr.j.el.L.visible = !off; mit.visible = off; mit.rotation.x = P; 
    if (d) { gr.root.position.y = h * .28; br.root.position.y = h * .28; gr.root.rotation.y = .15 + s * .3; br.root.rotation.y = -.15 + s * .3; }
    if (t > 8.3) { const up = .95 + h * .28; gr.j.sh.L.rotation.set(0, 0, off ? .5 + Math.sin(e * P) * .9 : up); gr.j.el.L.rotation.set(0, 0, 0); br.j.sh.R.rotation.set(off ? -1.9 * e : 0, 0, off ? -up * (1 - e) - .1 : -up); br.j.el.R.rotation.set(off ? -.35 * e : 0, 0, 0); gr.root.rotation.y = .1; br.root.rotation.y = -.1; gr.root.position.x = -1.12 - (off ? .6 * ease.out(e) : 0); br.root.position.x = 1.12 + (off ? .3 * ease.out(e) : 0); }
    if (t > STOP) { gr.root.visible = t < 12.42; br.root.position.x = kf(t, [[12.3, 1.42], [12.7, 1.42]]) ; br.j.sh.R.rotation.set(-1.15 - q * .25, 0, .25); br.j.el.R.rotation.set(-1.15, 0, 0); br.head.rotation.set(t < 13.4 ? .32 * q : .32 - .3 * clamp((t - 13.42) / .1), t < 13.4 ? .25 * q : 0, t > 13.42 ? .22 : 0); if (t > SCREAM) { br.j.sh.R.rotation.set(-.5, 0, -1.9); br.j.el.R.rotation.set(-.9, 0, -.5); br.j.sh.L.rotation.set(-.5, 0, 1.9); br.j.el.L.rotation.set(-.9, 0, .5); br.head.rotation.set(Math.sin(t * 62) * .07, Math.sin(t * 47) * .09, Math.sin(t * 55) * .12); } } else gr.root.visible = true;
    const k = t > 5.35 && t < 6.3 ? 1 + 1.9 * Math.exp(-(t - 5.44) * 3) * (t > 5.44) : 1; gr.core.scale.setScalar(k); });
  for (const [t, p, c] of [[4.57, [-5, 13, -14], ['#ff4a7a', '#ffc0d0']], [5.11, [5, 15, -14], ['#ffd24a', '#fff0b0']], [5.67, [0, 17, -16], ['#4ad0ff', '#c0f0ff']], [8.94, [-5, 15, -14], ['#7aff8a', '#e0ffd0']], [9.47, [5, 14, -14], ['#ff4a7a', '#ffd0e0']], [10.57, [-3, 16, -14], ['#ffd24a', '#fff']], [11.12, [5, 15, -14], ['#c88aff', '#f0d8ff']]]) rocket(V, w.g, t, p, c);
  R.cam(4.52, [0, 1.3, 10.2], [0, 4, 0], { push: .45, whip: .26 }); R.say([[['हैप्पी', 4.58, GOLD, 1.1], ['न्यू', 4.9, GOLD, 1.1]], [['ईयर', 5.2, GOLD, 1.1]], [['दिल', 5.44, RED, 1.3], ['से', 5.86]]], 6.08, { d: 7, tall: .4 });
  // ---- 4. 2026 goes under, 2027 comes up (6.2 - 8.6) ----
  w = R.world([-85, 20, 0], [5.98, 8.7]); R.sky(6.2, NIGHT, 8.3); yard(V, w.g, { seed: 33, clear: 5 }); hands(V, w.g, [[-3.5, 1.5], [3.5, 1.5], [-4.6, -.4], [4.6, -.4]], 6.1);
  { const old = stone(V, w.g, [0, 0, -1], 0, 4.7, [[...['##..#..##.', '#.#.#..#.#', '##..#..##.', '#.#.#..#..', '#.#.#..#..'].map((r) => '...' + r + '..'), '...............', ...num('2026')], { '#': '#1c1830' }, { s: .19, d: .2, at: [0, 1.15, .26] }]);
    const neu = new THREE.Group(); w.g.add(neu); pix(V, neu, num('2027'), { '#': '#ffc832' }, { s: .285, d: .6, glow: 1.05, at: [0, .7, 0] }); V.blocks([{ p: [0, .3, 0], s: [5, .6, 1.3], c: '#7a2a7c' }, { p: [0, .62, 0], s: [5.2, .12, 1.5], c: '#ffcf4a' }], { parent: neu });
    V.on((t) => { const a = ease.in(clamp((t - 6.76) / .34)); old.position.y = -a * 5.6; old.rotation.z = a * .35 + Math.sin(t * 50) * .015 * (t > 6.5); const k = ease.back(clamp((t - 6.95) / .4)); neu.position.set(0, -4 + 4 * k + hop(t) * .18, -.6); neu.visible = t > 6.9; });
    V.lamp([0, 2.5, 3], { parent: only(V, w.g, 7, 9), power: 6, dist: 12, color: '#ffc860' }); for (const [x, z, i] of [[-3.3, -3.4, 0], [3.3, -3.4, 1], [-5.6, -5, 2], [5.6, -5, 3]]) bhoot(V, w.g, [x, 0, z], -x * .08, i, { dhol: i === 0 }); }
  R.quake(6.98, [0, 0, 0], { r: 8, c: ['#4f5d70', '#3d4a5c', '#5a4a70'] }); V.burst({ t: 7, pos: [0, 1, 1], n: 130, colors: ['#4a3a50', '#6a6f92', '#ffc832'], size: .22, speed: 8, parent: w.g }); for (const [t, x] of [[7.29, -4], [7.85, 4.5], [8.1, 0]]) rocket(V, w.g, t, [x, 13, -12], [GOLD, '#ff4a7a', '#fff']);
  R.cam(6.2, [0, 1.2, 10.6], [0, 4.1, -1], { push: .35, whip: .26 }); R.say([[['मुबारक', 6.24, CYAN, 1.1]], [['नए', 6.95], ['साल', 7.4, RED, 1.25], ['की', 8.02]]], 8.42, { d: 7.4, tall: .32 });
  // ---- 5. Hand in hand, and the snap ----
  R.use(stageA); R.sky(8.66, WARM, 12.2); R.cam(8.64, [-.6, 1.5, 10.2], [0, 4.1, 0], { push: .25, whip: .26, drift: [.35, 0, 0] }); R.say([[['हैप्पी', 8.72, GOLD, 1.1], ['न्यू', 9.18, GOLD, 1.1]], [['ईयर', 9.5, GOLD, 1.1]], [['दिल', 9.86, RED, 1.3], ['से', 10.2]]], 10.42, { d: 7, tall: .4 });
  R.cam(10.56, [.1, 1.6, 8.9], [.1, 3.75, 0], { push: .2, whip: .2 }); R.say([[['मुबारक', 10.56, CYAN]], [['नए', 11.3], ['साल', 11.5, RED, 1.15]]], 12.2, { d: 6, tall: .3 });
  V.burst({ t: SNAP, pos: [0, 2.1, .4], n: 46, colors: [BONE, '#ffb02e', '#fff'], size: .12, speed: 5, life: .8, parent: w.g }); V.burst({ t: SNAP, pos: [0, 2.1, .4], n: 46, colors: [BONE, '#ffb02e', '#fff'], size: .12, speed: 5, life: .8, parent: stageA.g });
  // ---- 6. Nothing but a heartbeat ----
  R.sky(12.34, DEAD, 13.97); R.sky(14.0, BLOOD, D); { const l = V.lamp([1.2, 5, 3.6], { parent: stageA.g, power: 0, dist: 12, color: '#a8bcff' }); V.on((t) => { l.intensity = t > STOP && t < SCREAM ? 7 + 15 * Math.max(0, ...[12.77, 13.03, 13.44, 13.65].map((b) => (t >= b ? Math.exp(-(t - b) * 11) : 0))) : 0; }); }
  R.cam(12.42, [.9, 2.3, 5.2], [1.3, 2.25, 0], { push: .75, whip: .16 }); R.cam(13.42, [1.42, 2.5, 3.3], [1.42, 2.62, 0], { push: .5, whip: .1 });
  R.cam(14.03, [1.42, 2.35, 3.0], [1.42, 2.78, 0], { push: .5, whip: .07 }); R.flash(14, [1.4, 3, 4], 7, '#ff5040', .9);
  R.done({ loop: false });
} };
