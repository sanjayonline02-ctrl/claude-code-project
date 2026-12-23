// The eight plates
import * as WC from './engine/index.js';
import { clamp, lerp, seg, ss, eio, eo, ei, mulberry, vnoise, hash } from '/core/lib.js';
import { m, c, PW, PH, begin, end } from './stage.js';
import * as F from './figures.js';
const { once, solid, line, cuts, red, sp, push, pop } = F;
export let TL; export const setTL = x => { TL = x; };
const two = t => Math.floor(t * 12 + 1e-6) / 12;                                   // figures move on twos
const TAU = Math.PI * 2;

// ================= the ridge: the same view in shots 1, 6 and 8 =================
const GX = 540, GTOP = 400, GBOT = 962;                                            // where the road will be
const ridgeTop = once('ridge', () => WC.spline([[-120, 700], [0, 664], [70, 640], [120, 596], [190, 574], [250, 520], [316, 500], [372, 440], [430, 424], [480, 392], [540, 398], [598, 384], [660, 430], [712, 452], [770, 520], [850, 548], [905, 606], [972, 628], [1100, 690]], 6));
export const ridgeY = x => { for (let i = 1; i < ridgeTop.length; i++) if (ridgeTop[i][0] >= x) { const [a, b] = [ridgeTop[i - 1], ridgeTop[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return 700; };
const rough = (x, s) => (vnoise(x * .05 + s) - .5) * 14 + (vnoise(x * .21 + s) - .5) * 7;
const MOUNT = once('mount', () => [...ridgeTop.map(([x, y]) => [x, y + rough(x, 3)]), [1100, 1010], [-120, 1010]]);
const spur = (x, y) => { const p = (x + (x < GX ? .55 : -.55) * (y - 420)) / 128 + vnoise(y / 120 + 7) * .9 + vnoise(x / 260) * .8; return p - Math.floor(p); };
const mountCuts = once('mountCuts', () => {
  const R = new WC.Region([MOUNT], { bbox: [-20, 360, 992, 1012] });
  const tone = (x, y) => { const f = spur(x, y), d = y - ridgeY(x), lit = f < .42 ? Math.pow(1 - f / .42, .8) : 0; return clamp(lit * (.98 - .35 * clamp(d / 520)) + (d < 16 ? .25 : 0)) * (.75 + .5 * vnoise(x * .02 + y * .03)); };
  const dir = (x, y) => (x < GX ? 2.06 : 1.08) + (vnoise(x * .012 + y * .02) - .5) * .7 + (spur(x, y) < .2 ? .16 : -.1);
  return WC.hatch(R, { sp: 11, wmax: 9.5, lo: .16, hi: .95, dir, tone, seg: [26, 120], gap: [3, 9], seed: 21, reveal: { t0: .15, t1: 2.9, speed: 260, jit: .12, key: (x, y) => clamp(Math.hypot(x - 250, y - 520) / 820) } });
});
const skyCuts = once('sky', () => WC.hatch(new WC.Region([[[-20, -20], [992, -20], [992, 720], [-20, 720]]]), { sp: 15, wmax: 13.2, lo: .08, hi: .9, dir: (x, y) => .05 * Math.sin(x * .006 + y * .01) + .06 * Math.sin(y * .02), tone: (x, y) => clamp(.22 + .85 * clamp(y / 420) + .25 * (vnoise(x * .006 + y * .03) - .5)), seg: [220, 700], gap: [1, 4], seed: 5 }));
const nightCuts = once('night', () => WC.flecks([...Array(120)].map((_, i) => [hash(i) * 972, hash(i + 300) * 640, 2 + hash(i + 9) * 4.5]), { seed: 3 }));
const rainCuts = once('rain', () => WC.hatch(new WC.Region([[[-20, -20], [992, -20], [992, 1010], [-20, 1010]]]), { sp: 20, wmax: 7, lo: 0, hi: 1, dir: () => 1.82, tone: (x, y) => .45 + .5 * vnoise(x * .02), seg: [60, 190], gap: [16, 60], seed: 15 }));
export const SUN = [GX, 640];
const sunRays = once('sunRays', () => [...WC.rays(SUN[0], SUN[1], { n: 74, r0: 130, r1: [620, 1000], w: 30, jit: .55, seed: 4, bend: .02 }), ...WC.rays(SUN[0], SUN[1], { n: 74, r0: 420, r1: [820, 1100], w: 17, jit: .6, seed: 8, bend: .02 })]);
const plainCuts = once('plain', () => WC.hatch(new WC.Region([[[-20, 956], [992, 956], [992, 1130], [-20, 1130]]], { res: 1.5 }), { sp: 11, wmax: 10.5, lo: .1, hi: .9, dir: (x, y) => .02 + .03 * Math.sin(x * .01), tone: (x, y) => .55 + .45 * vnoise(x * .013 + y * .05), seg: [60, 220], gap: [3, 10], seed: 31 }));
const FORE = once('fore', () => [...WC.spline([[-20, 1110], [120, 1092], [300, 1104], [470, 1128], [640, 1120], [820, 1094], [992, 1104]], 6).map(([x, y]) => [x, y + rough(x, 9) * .7]), [992, 1360], [-20, 1360]]);
const foreCuts = once('foreCuts', () => { const r = mulberry(3), o = []; for (let i = 0; i < 90; i++) { const x = r() * 972, y = 1112 + r() * 34, L = 16 + r() * 34, a = -1.57 + (r() - .5) * .9; o.push(...WC.cutAlong([[x, y], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5], [x + Math.cos(a - .15) * L, y + Math.sin(a - .15) * L]], { w: 3 + r() * 3, seg: [99, 99], seed: i })); } return o; });
function hut(x, y, s, i) {
  push(x, y, 0, s);
  solid([[-52, 0], [-50, -52], [50, -54], [54, 0]], '#000', 3); solid(sp([[-76, -44], [-30, -100], [4, -112], [40, -98], [78, -46], [30, -56], [-30, -56]]), '#000', 3);
  for (let k = 0; k < 9; k++) { const u = k / 8; line([[lerp(-20, 24, u), -104 + Math.abs(u - .5) * 14], [lerp(-68, 70, u), -50]], 4.5, '#fff', { seed: k + i }); }
  solid([[-12, 0], [-12, -36], [10, -37], [11, 0]], '#fff'); line([[34, -46], [34, -6]], 4); line([[44, -46], [45, -6]], 3); pop();
}
function tree(x, y, s) { push(x, y, 0, s); solid([[-6, 0], [-3, -70], [4, -70], [8, 0]], '#000', 3); solid(sp([[-52, -66], [-60, -100], [-30, -136], [6, -150], [44, -130], [60, -96], [40, -64], [0, -58]]), '#000', 3); cuts(once('tree', () => WC.shape([sp([[-52, -66], [-60, -100], [-30, -136], [6, -150], [44, -130], [60, -96], [40, -64], [0, -58]])], { light: F.LT, sp: 9, R: 40, amb: 0, lo: .4, seg: [8, 26], res: 1 }).strokes)); pop(); }
function village(road) { hut(120, 1052, .86, 1); hut(238, 1078, 1.02, 2); tree(40, 1072, 1); if (!road) hut(792, 1060, .9, 3); tree(900, 1070, 1.15); }

// the cut in the ridge at progress k (0 = untouched, 1 = a road): a polygon that deepens in uneven steps
export function gapFloor(k) { return lerp(GTOP - 6, GBOT, k); }
function gapPoly(k) {
  const fl = gapFloor(k), L = [], R = [], hw = y => lerp(118, 84, clamp((y - GTOP) / (GBOT - GTOP)));
  for (let y = 330; y < fl; y += 17) { const j = Math.floor(y / 17); L.push([GX - hw(y) + (hash(j + 2) - .5) * 26, y]); R.push([GX + hw(y) + (hash(j + 77) - .5) * 26, y]); }
  const B = []; for (let i = 0; i <= 7; i++) { const u = i / 7, w = hw(fl); B.push([GX - w + u * 2 * w, fl + (k < 1 ? (hash(i + Math.floor(k * 40) * 9) - .7) * 30 : 0)]); }
  return [...L, ...B, ...R.reverse()];
}
const wallCuts = once('walls', () => { const o = []; for (let i = 0; i < 34; i++) { const y = GTOP + 14 + i * 16.2, hw = lerp(118, 84, clamp((y - GTOP) / (GBOT - GTOP))), L = 26 + hash(i) * 40; o.push([y, WC.cutAlong([[GX + hw + 16, y], [GX + hw + 16 + L, y - 9 + hash(i + 4) * 14]], { w: 5.5, seg: [99, 99], seed: i })]); } return o; });

function ridgeScene(t, { k = 0, sky = 'day', carve = 1e9, sun = 0, sunT = 1e9, road = false } = {}) {
  const drawSky = () => {
    if (sky === 'day') cuts(skyCuts);
    if (sky === 'night') { cuts(nightCuts); solid(WC.ellipse(760, 190, 58, 58, 40), '#fff'); solid(WC.ellipse(736, 178, 52, 52, 40), '#000'); }
    if (sky === 'rain') cuts(rainCuts);
    if (sky === 'sun') { cuts(sunRays, '#fff', sunT); solid(WC.ellipse(SUN[0], SUN[1], 118, 118, 60), '#fff'); red(WC.ellipse(SUN[0], SUN[1], 118, 118, 60)); }
  };
  drawSky();
  if (sky === 'night') { m.strokeStyle = '#fff'; m.lineWidth = 9; F.path(m, MOUNT); m.stroke(); }
  if (sky === 'sun') { m.strokeStyle = '#fff'; m.lineWidth = 12; F.path(m, MOUNT); m.stroke(); }
  solid(MOUNT, '#000'); cuts(mountCuts, '#fff', carve);
  if (k > 0) {
    const G = gapPoly(k);
    m.save(); c.save(); for (const g of [m, c]) { F.path(g, MOUNT); g.clip(); g.save(); F.path(g, G); g.clip(); }
    m.fillStyle = sky === 'day' ? '#000' : sky === 'night' ? '#000' : '#fff'; m.fillRect(300, 300, 500, 720); if (sky === 'day') { cuts(skyCuts); m.fillStyle = '#fff'; m.fillRect(300, 640, 500, 400); }
    if (sky === 'night') cuts(WC.flecks([[500, 470, 5], [560, 560, 4], [520, 660, 6], [580, 780, 4], [490, 860, 5]], { seed: 8 }));
    if (sky === 'rain') cuts(rainCuts, '#000');
    if (sky === 'sun') { solid(WC.ellipse(SUN[0], SUN[1], 118, 118, 60), '#fff', 4, '#000'); red(WC.ellipse(SUN[0], SUN[1], 118, 118, 60)); }
    m.restore(); c.restore(); if (sky === 'night') { m.strokeStyle = '#fff'; m.lineWidth = 7; F.path(m, G); m.stroke(); } m.restore(); c.restore();
    if (sky !== 'day' || k > .1) for (const [y, L] of wallCuts) if (y < gapFloor(k) - 8) cuts(L);
  }
  solid([[-20, 958], [992, 958], [992, 1140], [-20, 1140]], '#000'); cuts(plainCuts);
  line([[-20, 956], [992, 956]], 6);
}
const ROAD = once('road', () => { const A = WC.spline([[GX - 80, 954], [GX - 92, 1010], [GX - 66, 1064], [GX + 10, 1108], [GX + 140, 1140], [GX + 300, 1158], [GX + 470, 1166]], 5), B = WC.spline([[GX + 82, 954], [GX + 106, 1004], [GX + 190, 1050], [GX + 330, 1092], [GX + 470, 1112]], 5); return [...A, ...B.reverse()]; });

// ---- 1. She climbs
export function climb(t, T, j) {
  const u = ss(seg(T, .35, 3.9)), z = lerp(3.3, 1, eio(u) * .35 + u * .65), tt = two(T);
  const wx = 214 + tt * 27, wy = ridgeY(wx) + 4;
  const cx = lerp(clamp(wx + 20, 0, 972), PW / 2, u), cy = lerp(wy - 70, PH / 2, u);
  begin({ x: clamp(cx, PW / 2 / z, PW - PW / 2 / z), y: cy, z }, j);
  ridgeScene(t, { carve: T + .55 });
  village(false); solid(FORE, '#000', 4); cuts(foreCuts);
  F.womanSide(wx, wy + 3, .33, tt * 7.4);
  end();
}

// ---- 2. The fall: only the pot and the cloth
const WALL_H = 3000;
const LEDGES = [[300, 700, 1], [640, 1290, -1], [330, 1830, 1]];
const cliff = once('cliff', () => {
  const edge = y => 210 + 60 * Math.sin(y * .0042) + 46 * vnoise(y * .011) + rough(y, 4) * 1.6;
  const P = []; for (let y = -200; y < WALL_H; y += 12) { let x = edge(y); for (const [lx, ly] of LEDGES) { const d = y - ly; if (d > -6 && d < 150) x += (lx + 70 - x) * Math.pow(1 - d / 156, 1.6) * .97; } P.push([x, y]); }
  const poly = [[-60, -200], ...P, [-60, WALL_H]];
  const R = new WC.Region([poly], { res: 3 });
  const st = WC.hatch(R, { sp: 14, wmax: 13, lo: .2, hi: .95, seed: 12, seg: [30, 150], gap: [4, 12], dir: (x, y) => 1.25 + (vnoise(x * .009 + y * .013) - .5) * 1.1, tone: (x, y) => { const d = R.dist(x, y), f = (x * .8 + y * .5) / 170 + vnoise(y / 90) * 1.2, g = f - Math.floor(f); return clamp((g < .36 ? 1 - g / .36 : 0) * .95 + (d < 26 ? .55 : 0)); } });
  return { poly, st };
});
const fallSky = once('fallSky', () => WC.hatch(new WC.Region([[[150, -200], [1000, -200], [1000, 3000], [150, 3000]]], { res: 4 }), { sp: 17, wmax: 14.6, lo: .05, hi: .85, dir: (x, y) => .04 * Math.sin(y * .01), tone: (x, y) => .62 + .4 * vnoise(x * .004 + y * .011), seg: [240, 760], gap: [1, 4], seed: 6 }));
export function potPath(T) {                                                       // T in shot time; hits come from the timeline
  const h = TL.hits, s0 = TL.shots.fall[0], K = [[0.12, 250, 180], [h.knock1 - s0, 372, 640], [h.knock2 - s0, 640, 1236], [h.knock3 - s0, 372, 1772], [h.break - s0, 560, 2424]];
  if (T <= K[0][0]) return [K[0][1], K[0][2], 0];
  for (let i = 1; i < K.length; i++) if (T < K[i][0]) { const [a, b] = [K[i - 1], K[i]], u = (T - a[0]) / (b[0] - a[0]), hop = i === 1 ? 0 : 46; return [lerp(a[1], b[1], u), lerp(a[2], b[2], i === 1 ? u * u : .25 * u + .75 * u * u) - hop * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < .625 ? 1 : 0), T * (i % 2 ? 7 : -8)]; }
  return [560, 2424, 0];
}
const fallGround = { P: [[-20, 2486], [992, 2482], [992, 3100], [-20, 3100]], st: WC.flecks([...Array(70)].map((_, i) => [hash(i + 11) * 972, 2510 + hash(i + 51) * 330, 4 + 9 * hash(i)]), { seed: 7, angle: .2 }) };
export function fall(t, T, j) {
  const h = TL.hits, brk = h.break - TL.shots.fall[0], [px, py, pr] = potPath(T), after = T - brk;
  const cy = after < 0 ? Math.max(560, potPath(Math.max(0, T - .05))[1] + 130 - 390 * ss(T / brk)) : lerp(potPath(brk - .05)[1] - 260, 2160, eo(after / .3)), sh = after > 0 && after < .2 ? 9 * Math.sin(after * 90) * (1 - after / .2) : 0;
  begin({ y: cy + sh, z: 1.0 }, j);
  cuts(fallSky); const C = cliff; m.strokeStyle = '#000'; m.lineWidth = 6; solid(C.poly); cuts(C.st);
  solid(fallGround.P, '#000'); cuts(fallGround.st); line([[-20, 2486], [992, 2482]], 6);
  // the cloth: falls slower, sways, always a little behind the pot
  const ct = two(T), cyy = 120 + (ct > .1 ? 560 * (ct - .1) + 130 * (ct - .1) ** 2 : 0), cx = 770 + 60 * Math.sin(ct * 2.4), rr = .5 * Math.sin(ct * 2.4 + 1);
  push(cx, cyy, rr, 1.35);
  const w = i => 13 * Math.sin(ct * 9 + i * 1.3), CL = sp([[-120, -30 + w(0)], [-60, -62 + w(1)], [10, -36 + w(2)], [80, -66 + w(3)], [140, -20 + w(4)], [118, 22 + w(4)], [70, -6 + w(3)], [6, 34 + w(2)], [-58, 6 + w(1)], [-104, 44 + w(0)]]);
  solid(CL, '#fff', 4, '#000'); red(CL);
  for (const o of [-18, 0, 16]) line(sp([[-104, o * .8 + 4 + w(0)], [-58, o - 24 + w(1)], [8, o - 2 + w(2)], [74, o - 34 + w(3)], [122, o * .7 + w(4)]], false), 5, '#000', { seed: o + 40 });
  pop();
  if (after < 0) F.pot(px, py, two(pr), 1.75, 4);
  else {                                                                            // shards and water
    const S = [[-20, -52, 34, 0], [24, -40, 40, 1], [-38, -10, 38, 2], [6, 4, 44, 3], [40, 6, 32, 4]], a = after;
    S.forEach(([x, y, r, i]) => { const vx = (i - 2) * 120 + (hash(i) - .5) * 80, vy = -260 - hash(i + 5) * 200, tl = Math.min(a, .42 + i * .03); push(560 + x * 1.5 + vx * tl, Math.min(2478, 2440 + y + vy * tl + 1300 * tl * tl), tl * (i - 2) * 5, 1.5); const P = [...Array(6)].map((_, q) => [Math.cos(q / 6 * TAU + i) * r * (.6 + hash(i * 7 + q) * .5), Math.sin(q / 6 * TAU + i) * r * .7]); solid(P, '#000', 4); line([[-r * .5, -r * .1], [r * .4, -r * .25]], 6); pop(); });
    if (a < .5) cuts(WC.flecks([...Array(26)].map((_, i) => { const an = -Math.PI * (.08 + .84 * hash(i + 60)), v = 260 + 420 * hash(i + 90); return [560 + Math.cos(an) * v * a, 2430 + Math.sin(an) * v * a + 900 * a * a, 7 * (1 - a) + 2]; }), { seed: 4 }), '#000');
  }
  end();
}

// ---- 3. The room
const roomFloor = once('roomFloor', () => WC.hatch(new WC.Region([[[395, 1010], [905, 1010], [760, 1340], [-60, 1340]]], { res: 2 }), { sp: 15, wmax: 13.5, lo: .1, hi: .95, dir: (x, y) => 2.35 + (x - 500) * -.0006, tone: (x, y) => clamp(.98 - (y - 1010) / 420), seg: [60, 220], gap: [5, 18], seed: 7 }));
const wallHatch = once('roomWall', () => WC.hatch(new WC.Region([[[0, 160], [972, 160], [972, 1010], [0, 1010]]], { res: 3 }), { sp: 17, wmax: 9, lo: .3, hi: 1, dir: (x, y) => .12 * Math.sin(x * .01), tone: (x, y) => { const dx = Math.max(400 - x, x - 830, 0), dy = Math.max(330 - y, 0); return clamp(.85 - Math.hypot(dx, dy) / 170); }, seg: [22, 90], gap: [6, 24], seed: 17 }));
export function room(t, T, j) {
  begin({ z: 1 }, j);
  cuts(wallHatch);
  // the doorway and the ridge outside
  const D = [[404, 1010], [408, 340], [822, 332], [828, 1010]];
  solid(D, '#fff', 16, '#000');
  m.save(); F.path(m, D); m.clip(); m.save(); m.translate(388, 420); m.scale(.48, .48); solid([[-200, 1240], ...ridgeTop.map(([x, y]) => [x * .92, y * 1.0 + rough(x, 3)]), [1100, 1240]]); cuts(mountCuts); m.restore();
  for (let i = 0; i < 7; i++) line([[395, 372 + i * 27], [840, 366 + i * 27]], 3, '#000', { seed: i + 3, seg: [60, 170], gap: [20, 60] });
  solid([[395, 930], [840, 922], [840, 1012], [395, 1012]], '#000'); for (let i = 0; i < 4; i++) line([[395, 946 + i * 18], [840, 940 + i * 18]], 8, '#fff', { seed: i });
  m.restore();
  cuts(roomFloor);
  // the empty string cot
  push(566, 1068, 0, 1);
  for (const [x, y, h] of [[-14, 0, 150], [318, 0, 150]]) solid([[x - 11, y - 62], [x + 11, y - 62], [x + 9, y + h - 40], [x - 9, y + h - 40]], '#000', 4);
  const cot = [[-30, -62], [36, -132], [366, -132], [336, -62]]; solid(cot, '#fff', 5, '#000');
  for (let i = 0; i < 9; i++) { const u = i / 8; line([[lerp(-30, 336, u), -62], [lerp(36, 366, u), -132]], 4, '#000', { seed: i }); } for (let i = 1; i < 5; i++) { const v = i / 5; line([[lerp(-30, 36, v), lerp(-62, -132, v)], [lerp(336, 366, v), lerp(-62, -132, v)]], 4, '#000', { seed: i + 20 }); }
  solid([[-36, -70], [342, -70], [342, -50], [-36, -50]], '#000', 4); line([[-28, -62], [330, -62]], 4);
  pop();
  // he sits with his back to the light; one breath in the whole shot
  const br = Math.sin(two(T) * 2.1) * .012;
  F.seated(236, 1232, 1.5, { bow: .95 + br, key: 5 });
  end();
}

// ---- 4. The first blow (a sculpted close-up run through the woodcut filter)
export function hands(t, T, j) {
  const hit = TL.hits.first - TL.shots.hands[0], a = T - hit;
  const zz = a < 0 ? lerp(1, 1.1, ss(T / hit)) : 1.1 + .16 * eo(a / .09) , sh = a > 0 && a < .3 ? 12 * Math.sin(a * 80) * (1 - a / .3) : 0;
  begin({ x: 486 + (a > 0 ? 6 : 0), y: 690 + sh, z: zz }, j);
  const S = HANDS();
  if (a >= 0) cuts(S.rays, '#fff', a);
  cuts(S.rock);
  const put = (P, x, y, r) => { push(x, y, r); solid(P.poly, '#000', 6); cuts(P.st); pop(); };
  // hammer: rests high, lifts, falls in two frames
  const tt = two(T), up = a < 0 ? ss(seg(tt, .75, hit - .25)) : 0, drop = a < 0 ? clamp(1 - (hit - T) * 24 / 2.6) : 1, reb = a > 0 ? 26 * Math.exp(-a * 9) * Math.abs(Math.sin(a * 26)) : 0;
  const hy = -10 - 350 * up, off = a < 0 ? lerp(hy, 0, drop < 0 ? 0 : drop) : -reb;
  put(S.fist, 0, a > 0 && a < .09 ? 8 : 0, 0);
  put(S.hammer, off * -.62, off, off * -.0007);
  if (a >= 0) { const f = WC.flecks([...Array(34)].map((_, i) => { const an = TAU * hash(i + 1), v = 420 + 900 * hash(i + 40), q = Math.min(a, .7); return [330 + Math.cos(an) * v * q, 930 + Math.sin(an) * v * q + 700 * q * q, 9 * (1 - q) * (.6 + hash(i))]; }), { seed: 2 }); cuts(f); }
  end();
}
let HS = null; export const setHands = x => { HS = x; }; const HANDS = () => HS;

// ---- 5. The crowd laughs
export function crowd(t, T, j) {
  const u = T / 2.25; begin({ x: 486 + lerp(-26, 26, u), z: 1.06 }, j);
  cuts(skyCuts);
  push(PW / 2 - 20, 300, 0, .8); m.save(); m.translate(-GX, -300); solid(MOUNT); cuts(mountCuts); solid([[-200, 1000], [1200, 1000], [1200, 1800], [-200, 1800]]); cuts(plainCuts);
  const tt = two(T); const wx = 500, wy = ridgeY(wx) + 10; F.worker(wx, wy, .19, { u: .5 + .5 * Math.sin(tt * 7), key: 0 });
  m.restore(); pop();
  const P = [[170, 860, 2.8, 1, 0, 1, 0], [826, 900, 2.9, -1, 2.1, 1, .55], [470, 1080, 3.0, 1, 4.2, 0, 0]];
  for (const [x, y, s, fl, ph, tb, age] of P) {
    const l = Math.max(0, Math.sin(tt * 15 + ph)), by = -l * 18;
    push(x, y + by, 0, fl, 1);
    const B = sp([[-250, 620], [-230, 300], [-150, 210], [-70, 176], [40, 190], [130, 240], [190, 360], [210, 620]]);
    solid(B, '#fff', 7, '#000'); for (let i = 0; i < 6; i++) line(sp([[-150 + i * 52, 214 + Math.abs(i - 2) * 16], [-176 + i * 62, 330], [-190 + i * 70, 560]], false), 9, '#000', { seed: i + 3 });
    pop();
    F.head(x, y + by, (-.2 - l * .2) * fl, s, { open: .35 + .65 * l, turban: !!tb, age: age * .9, shut: l > .4, flip: fl, key: 5, beard: age > .3 });
  }
  end();
}

// ---- 6. Twenty-two years
export function yearAt(t) { let y = TL.years[0]; TL.blows.forEach((b, i) => { if (t >= b - 1e-4) y = TL.years[i]; }); return y; }
const kAt = t => { let n = 0; TL.blows.forEach(b => { if (t >= b - 1e-4) n++; }); return n / TL.blows.length * .93; };
const chips = (x, y, a, n = 14, s = 1, col = '#fff', seed = 1) => { if (a < 0 || a > .45) return; cuts(WC.flecks([...Array(n)].map((_, i) => { const an = -Math.PI * hash(i + seed * 13), v = (160 + 420 * hash(i + seed * 31)) * s; return [x + Math.cos(an) * v * a, y + Math.sin(an) * v * a + 1100 * s * a * a, (4 + 6 * hash(i + 3)) * s * (1 - a * 1.6)]; }), { seed }), col); };
export function years(t, T, j) {
  const last = [...TL.blows].reverse().find(b => b <= t + 1e-4) ?? 0, n = TL.blows.indexOf(last), a = t - last;
  const ins = TL.inserts.find(([p, q]) => t >= p - 1e-4 && t < q - 1e-4), u = F.swing(t, TL.blows), jl = a < 1 / 24 ? [n % 2 ? 5 : -5, 4] : j;
  if (ins) return work(t, ins[2], u, a, n, jl);
  const k = kAt(t), sky = ['day', 'day', 'night', 'day', 'rain', 'day', 'night', 'rain', 'day', 'night', 'day', 'night', 'rain', 'day'][n] || 'day';
  begin({ x: GX - 40 * (1 - T / 5.25) * .6 - 20, y: lerp(660, 690, T / 5.25), z: lerp(1.02, 1.2, T / 5.25) }, jl);
  ridgeScene(t, { k, sky }); village(false); solid(FORE, '#000', 4); cuts(foreCuts);
  const fy = gapFloor(k); F.worker(GX - 34, fy + 8, .25, { u, age: (yearAt(t) - 1960) / 22, key: sky === 'night' ? 3 : 0 });
  chips(GX + 22, fy - 46, a, 16, .9, sky === 'night' ? '#fff' : '#000', n + 1); chips(GX + 90, fy + 30, a, 10, .9, '#fff', n + 5);
  end();
}
const rockR = once('rockR', () => { const P = [...[[640, -20], [604, 90], [650, 210], [598, 330], [640, 450], [592, 560], [626, 640], [590, 700], [606, 794], [622, 900], [576, 1010], [560, 1110]], [1000, 1110], [1000, -20]].map(([x, y]) => [x, y]); const R = new WC.Region([P], { res: 2 }); return { P, st: WC.hatch(R, { sp: 14, wmax: 12, lo: .22, hi: .95, seed: 14, seg: [30, 120], gap: [4, 12], dir: (x, y) => 2.0 + (vnoise(x * .01 + y * .012) - .5) * 1.4, tone: (x, y) => { const d = R.dist(x, y), f = (x * .9 - y * .5) / 150 + vnoise(y / 80) * 1.4, g = f - Math.floor(f); return clamp((g < .35 ? 1 - g / .35 : 0) * .9 * clamp(1.3 - d / 340) + (d < 22 ? .5 : 0)); } }) }; });
const workSky = once('workSky', () => WC.hatch(new WC.Region([[[-20, -20], [992, -20], [992, 1130], [-20, 1130]]], { res: 3 }), { sp: 17, wmax: 14.4, lo: .05, hi: .8, dir: WC.dirRing(640, 700, 1), tone: (x, y) => clamp(1.15 - Math.hypot(x - 560, y - 640) / 1500 + .3 * (vnoise(x * .008 + y * .013) - .5)), seg: [220, 700], gap: [1, 4], seed: 26 }));
const groundW = once('groundW', () => ({ P: [[-20, 1096], ...[...Array(50)].map((_, i) => [i * 20, 1100 + rough(i * 20, 8)]), [1000, 1096], [1000, 1360], [-20, 1360]], st: WC.flecks([...Array(60)].map((_, i) => [hash(i + 11) * 972, 1124 + hash(i + 51) * 190, 4 + 8 * hash(i)]), { seed: 7, angle: .2 }) }));
function work(t, age, u, a, n, j) {
  begin({ x: 480 - 8, y: 700, z: 1.08 }, j);
  cuts(workSky); solid(rockR.P); cuts(rockR.st); solid(groundW.P); cuts(groundW.st);
  F.worker(316, 1104, 1.32, { u, age, key: 0 });
  chips(612, 790, a, 26, 1.7, '#000', n + 2); chips(640, 800, a, 14, 1.5, '#fff', n + 9);
  end();
}

// ---- 7. The last blow
const lastRays = once('lastRays', () => [...WC.rays(640, 780, { n: 58, r0: 40, r1: [900, 1300], w: 46, jit: .55, seed: 14, bend: .02, reveal: { t0: 0, t1: .3, jit: .3 } }), ...WC.rays(640, 780, { n: 58, r0: 500, r1: [1000, 1400], w: 26, jit: .6, seed: 18, bend: .02, reveal: { t0: .1, t1: .4, jit: .3 } })]);
export function last(t, T, j) {
  const hit = TL.hits.final - TL.shots.last[0], a = T - hit, tt = two(T);
  const zz = a < 0 ? lerp(1.12, 1.2, ss(T / hit)) : lerp(1.2, 1.02, eo(a / .5)), sh = a > 0 && a < .4 ? 16 * Math.sin(a * 70) * (1 - a / .4) : 0;
  begin({ x: 486 + sh * .5, y: 690 + sh, z: zz }, j);
  const op = a < 0 ? 0 : eo(a / .55);
  if (a >= 0) { cuts(lastRays, '#fff', a); const r = 60 + 150 * eo(a / .4); solid(WC.ellipse(740, 700, r, r, 60), '#fff', 6, '#000'); red(WC.ellipse(740, 700, r, r, 60)); }
  // the rock: whole, then split along the chisel line and thrown apart
  const top = [[640, -40], [604, 90], [650, 210], [598, 330], [640, 450], [592, 560], [626, 640], [590, 700], [606, 794]], bot = [[606, 794], [622, 900], [576, 1010], [560, 1110]];
  const split = [[606, 794], [700, 730], [760, 790], [850, 730], [1010, 770]];
  const A = [...top, ...split.slice(1), [1010, -40]], B = [...bot, [1010, 1110], ...split.slice().reverse().slice(0, -1)];
  for (const [P, dx, dy, r, i] of [[A, 330, -330, .32, 0], [B, 250, 330, .12, 1]]) {
    if (op > .97) continue; push(dx * op, dy * op + (a > 0 ? 260 * a * a : 0), r * op); m.save();
    solid(P, '#000', a > 0 ? 6 : 0); F.path(m, P); m.clip(); cuts(rockR.st); m.restore(); line(i ? bot : top, 5, '#fff'); if (!i) line(split, a < 0 ? .01 : 9); pop();
  }
  solid(groundW.P, '#000', 4); cuts(groundW.st);
  const u = a < 0 ? (a > -1.5 / 24 ? .3 : a > -2.5 / 24 ? .8 : lerp(.55, 1, ss(tt / 1.7))) : .05;
  F.worker(316, 1104, 1.32, { u, age: 1, key: 5 });
  if (a > 0) { chips(640, 790, Math.min(a, .44), 46, 2.6, '#000', 3); chips(640, 790, Math.min(a, .44), 30, 2, '#fff', 8); }
  end();
}

// ---- 8. The road
const TITLE = 'Dashrath Manjhi';
export function road(t, T, j) {
  const u = ss(seg(T, 0, 2.3)), z = lerp(1.4, 1, u); begin({ x: PW / 2 + (GX - PW / 2) * .9 * (1 - u), y: lerp(840, PH / 2, u), z }, j);
  ridgeScene(t, { k: 1, sky: 'sun', road: true });
  village(true);
  solid(FORE, '#000', 4); cuts(foreCuts);
  solid(ROAD, '#fff', 5, '#000'); for (let i = 0; i < 9; i++) line([[GX - 60 + i * 34, 968 + i * 13 + hash(i) * 8], [GX - 10 + i * 46, 970 + i * 14]], 4, '#000', { seed: i });
  const tt = two(T), g = tt * .16, wy = 1000 + g * 120, ws = .5 + g * .28;
  F.child(GX + 66 + g * 80, wy + 6, ws * 1.12, tt * 8 + 1); F.womanFront(GX + 4 + g * 60, wy, ws, tt * 7);
  F.seated(200, 1150, .78, { age: 1, bow: .06, key: 4, hammer: true });
  const f = 104, a = seg(T, 1.15, 1.8); m.save(); m.font = `400 ${f}px "IM Fell English SC"`; m.textAlign = 'center'; m.textBaseline = 'middle'; m.beginPath(); m.rect(0, 1170, PW * a, 170); m.clip(); m.fillStyle = '#fff'; m.fillText(TITLE, PW / 2, 1254, 810); m.restore();
  end();
}
