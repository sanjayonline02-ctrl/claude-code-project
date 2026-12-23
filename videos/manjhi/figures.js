// People drawn as carved parts. Every part is hatched once in its own local space, then posed with canvas transforms.
import * as WC from './engine/index.js';
import { clamp, lerp, mulberry } from '/core/lib.js';
import { m, c } from './stage.js';
const TAU = Math.PI * 2;
export const LT = WC.light(.8, -.55, .12);
const both = f => { f(m); f(c); };
export const push = (x, y, r = 0, sx = 1, sy = sx) => both(g => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); });
export const pop = () => both(g => g.restore());
export const path = (g, P) => { g.beginPath(); WC.pathOf(g, P); };
export const sp = (cp, closed = true) => WC.spline(cp, 4, closed);
// fill a solid; also wipes the colour plate underneath, so red never shows through somebody else
export function solid(P, col = '#000', key = 0, keyCol = '#fff') {
  if (key) { m.strokeStyle = keyCol; m.lineWidth = key * 2; m.lineJoin = 'round'; path(m, P); m.stroke(); }
  m.fillStyle = col; path(m, P); m.fill();
  c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; path(c, P); c.fill(); c.restore();
}
export const red = P => { c.fillStyle = '#000'; path(c, P); c.fill(); };
export const cuts = (list, col = '#fff', t) => WC.drawStrokes(m, list, { color: col, t });
export function line(P, w, col = '#fff', o = {}) { cuts(WC.cutAlong(P, { w, kind: 'v', seg: [70, 200], gap: [0, 3], seed: 5, ...o }), col); }
const memo = new Map();
export const once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };

// tapered limb from (0,0) to (L,0) with a muscle bulge
function limb(L, r0, r1, b0 = 0, b1 = 0) {
  const up = [], dn = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14, r = lerp(r0, r1, u); up.push([u * L, -r - b0 * Math.sin(Math.PI * u) ** 1.4]); dn.push([u * L, r + b1 * Math.sin(Math.PI * u) ** 1.4]); }
  const cap = (x, r, a) => [...Array(7)].map((_, i) => { const t = a + Math.PI * (i + 1) / 8; return [x + Math.cos(t) * r, Math.sin(t) * r]; });
  return [...up, ...cap(L, r1, -Math.PI / 2), ...dn.reverse(), ...cap(0, r0, Math.PI / 2)];
}
const part = (k, P, o) => once(k, () => ({ P, s: WC.shape([P], { light: LT, sp: 6.5, R: 26, amb: 0, k: 1.2, lo: .3, hi: 1, seg: [30, 110], dir: 'contour', depth: 60, seed: k.length * 7, res: 1, ...o }) }));
export function drawPart(p, x, y, r, key = 0) { push(x, y, r); solid(p.P, '#000', key); cuts(p.s.strokes); pop(); }

const ik = (ax, ay, bx, by, l1, l2, dir) => {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const mx = (l1 + l2) * .998; if (d > mx) { bx = ax + dx * mx / d; by = ay + dy * mx / d; dx = bx - ax; dy = by - ay; d = mx; }
  const a = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a1 = a + dir * k, ex = ax + Math.cos(a1) * l1, ey = ay + Math.sin(a1) * l1;
  return { a1, ex, ey, a2: Math.atan2(by - ey, bx - ex), bx, by };
};

// ---- profile head, facing right; the skull centre is (0,0), about 105 units tall
const jawTurn = (P, o) => P.map(([x, y]) => { const a = o * .42, dx = x + 6, dy = y - 24; return [-6 + dx * Math.cos(a) - dy * Math.sin(a), 24 + dx * Math.sin(a) + dy * Math.cos(a)]; });
function headPoly(o = 0) {
  const top = sp([[-34, 40], [-46, 14], [-49, -12], [-41, -36], [-22, -49], [2, -52], [22, -46], [34, -33], [37, -20], [35, -12], [41, -2], [49, 9], [47, 14], [39, 18], [39.5, 22], [41, 25.5], [38, 28]], false);
  const jaw = jawTurn(sp([[30, 30], [38, 31], [39, 34.5], [35.5, 39], [39, 46], [35, 54], [24, 57], [4, 50], [-4, 58]], false), o);
  return o > .05 ? [...top, [16, 27], ...jaw, [-8, 92], [-40, 92]] : [...top, ...jaw.slice(3), [-8, 92], [-40, 92]];
}
// age 0 → black hair, 1 → white hair and beard. o.turban, o.open (laugh), o.shut (eyes closed)
export function head(x, y, r, s, { age = 0, open = 0, turban = false, shut = false, beard = true, key = 0, flip = 1, mous = true } = {}) {
  const ob = Math.round(open * 4) / 4;
  const H = part('head' + ob, headPoly(ob), { sp: 5, R: 15, wmax: 4.4, lo: .5, dir: 'contour', depth: 30 });
  push(x, y, r, s * flip, s);
  solid(H.P, '#000', key / s); cuts(H.s.strokes);
  // eye, brow, ear, cheek and nostril: few cuts, all white in the black face
  if (shut) line([[20, -6], [27, -3], [34, -6]], 2.6, '#fff', { seg: [99, 99] });
  else { solid([[19, -7], [27, -12], [34, -8], [28, -3]], '#fff'); solid(WC.ellipse(28.5, -7.5, 3.4, 4, 12), '#000'); }
  line([[14, -17], [24, -21], [35, -18]], age > .5 ? 5 : 3, '#fff', { seg: [99, 99] });
  line([[-14, -8], [-7, -13], [-2, -6], [-6, 4], [-11, 10]], 3, '#fff', { seg: [99, 99] });
  line([[24, 3], [30, 14], [28, 22]], 2.4, '#fff', { seg: [99, 99] });
  if (age > .3) { line([[16, 0], [22, 6]], 2, '#fff', { seg: [99, 99] }); line([[12, 2], [16, 10]], 2, '#fff', { seg: [99, 99] }); line([[14, -30], [27, -32]], 2, '#fff', { seg: [99, 99] }); }
  if (ob > .05) { solid([[22, 27.5], [37, 28], [36, 32], [24, 31]], '#fff'); line([[9, 12], [15, 22], [14, 34]], 2.2, '#fff', { seg: [99, 99] }); }
  const wh = clamp(age * 1.25 - .1);
  if (beard && age > .12) {
    const L = 14 + 46 * age, B = once('beard' + age.toFixed(2), () => sp([[-9, 12], [2, 22], [16, 24], [30, 18], [43, 19], [44, 24], [33, 29], [43, 36], [46, 48], [36 + L * .1, 54 + L], [22, 58 + L * .8], [6, 54 + L * .3], [-6, 38]]));
    solid(B, '#000', 1.5, '#fff');
    cuts(once('beardS' + age.toFixed(2), () => WC.hatch(new WC.Region([B], { res: 1 }), { sp: 5, wmax: 5, tone: () => .3 + .68 * wh, lo: .15, hi: .95, dir: (px, py) => 1.45 + (px - 24) * .008, seg: [18, 60], seed: 4 })));
  } else if (mous) { solid(sp([[28, 18], [40, 16], [44, 22], [36, 23], [24, 27]]), '#000'); line([[25, 23], [33, 18.5], [40, 18]], 1.8, '#fff', { seg: [99, 99] }); }
  if (turban) {
    const T = sp([[-52, -8], [-60, -34], [-44, -62], [-10, -74], [26, -66], [44, -44], [40, -24], [18, -28], [-16, -20], [-34, -4]]);
    solid(T, '#fff', 3, '#000');
    for (const L of [[[-50, -14], [-20, -34], [40, -36]], [[-56, -30], [-14, -50], [40, -48]], [[-46, -52], [-8, -62], [28, -62]], [[-40, -6], [-30, -26], [-34, -58]], [[6, -30], [12, -50], [2, -72]]]) line(sp(L, false), 4, '#000');
  } else {
    const Hh = once('hair', () => sp([[-46, 26], [-54, 0], [-52, -30], [-32, -54], [0, -60], [26, -52], [35, -36], [22, -38], [8, -32], [2, -18], [-8, -16], [-16, -6], [-20, 12], [-30, 28]]));
    solid(Hh, '#000', 1.2, '#fff');
    cuts(once('hairS' + age.toFixed(2), () => WC.hatch(new WC.Region([Hh], { res: 1 }), { sp: 5.5, wmax: 5.4, tone: (px, py) => lerp(.18 + .5 * clamp((px + 10) / 60) * clamp((-py - 20) / 30), .93, wh), lo: .15, hi: .95, dir: WC.dirRing(-6, 4, 1), seg: [22, 70], seed: 9 })));
  }
  pop();
}

// ---- Manjhi at work, side view, facing right. Origin = the ground between his feet; about 620 units tall.
// p: { u: hammer 0 (on the chisel) .. 1 (over the head), age, x tip of the chisel, lean }
export const TIP = [222, -235];
export function worker(x, y, s, { u = 0, age = 0, key = 0, flip = 1, tip = TIP } = {}) {
  push(x, y, 0, s * flip, s);
  const k = key / s, lean = lerp(.42, .26, u), hip = [-18 - 6 * u, -286 + 14 * (1 - u)], tl = 196;
  const nk = [hip[0] + Math.sin(lean) * tl, hip[1] - Math.cos(lean) * tl], sh = [nk[0] - 4, nk[1] + 26];
  const UA = part('uarm', limb(104, 22, 17, 7, 4)), FA = part('farm', limb(98, 17, 11, 5, 3)), SH = part('shin', limb(142, 19, 12, 2, 9)), TO = part('torso', sp([[-34, 4], [-40, -60], [-52, -130], [-44, -184], [-14, -204], [22, -196], [40, -160], [36, -100], [28, -40], [32, 4]]), { sp: 8, R: 34, wmax: 7 });
  const FT = part('foot', sp([[-16, -14], [6, -18], [28, -6], [50, 2], [50, 9], [-14, 9]]), { sp: 5 }), HD = part('hand', sp([[-14, -13], [6, -18], [18, -10], [20, 6], [8, 17], [-12, 13]]), { sp: 5 });
  // far arm holds the chisel
  const cd = .6, chL = 122, grip = [tip[0] - Math.cos(cd) * 82, tip[1] - Math.sin(cd) * 82], butt = [tip[0] - Math.cos(cd) * chL, tip[1] - Math.sin(cd) * chL];
  const fa = ik(sh[0] + 6, sh[1] + 6, grip[0], grip[1], 108, 102, 1);
  drawPart(UA, sh[0] + 6, sh[1] + 6, fa.a1, k || 2.5); drawPart(FA, fa.ex, fa.ey, fa.a2, k || 2.5);
  { const a = cd, n = [-Math.sin(a), Math.cos(a)]; const Q = (d, w) => [tip[0] - Math.cos(a) * d + n[0] * w, tip[1] - Math.sin(a) * d + n[1] * w]; solid([Q(0, 0), Q(16, 6), Q(chL, 7), Q(chL + 3, 10), Q(chL + 3, -10), Q(chL, -7), Q(16, -6)], '#000', k || 3); line([Q(8, -2), Q(chL, -3)], 3.5); }
  drawPart(HD, fa.bx, fa.by, cd, k || 2.5);
  // legs: braced stance
  const kneeF = [58, -152], kneeB = [-72, -150], fF = [70, -9], fB = [-112, -9];
  const leg = (kn, ft) => { drawPart(SH, kn[0], kn[1], Math.atan2(ft[1] - kn[1] - 6, ft[0] - kn[0]), k || 2.5); drawPart(FT, ft[0], ft[1], 0, k || 2.5); };
  leg(kneeB, fB); leg(kneeF, fF);
  drawPart(TO, hip[0], hip[1], lean, k || 3);
  // dhoti: white cloth, black folds
  const D = sp([[hip[0] - 40, hip[1] - 12], [hip[0] + 34, hip[1] - 8], [hip[0] + 58, hip[1] + 40], [kneeF[0] + 30, kneeF[1] - 6], [kneeF[0] + 24, kneeF[1] + 34], [kneeF[0] - 26, kneeF[1] + 28], [hip[0] + 10, hip[1] + 92], [kneeB[0] + 34, kneeB[1] + 34], [kneeB[0] - 26, kneeB[1] + 26], [hip[0] - 62, hip[1] + 60]]);
  solid(D, '#fff', 4, '#000');
  for (let i = 0; i < 5; i++) { const w = i / 4; line(sp([[hip[0] - 28 + w * 50, hip[1] + 4], [hip[0] - 40 + w * 80, hip[1] + 60], [lerp(kneeB[0] - 10, kneeB[0] + 18, w), kneeB[1] + 14]], false), 4.5, '#000', { seed: i + 1 }); }
  for (let i = 0; i < 4; i++) { const w = i / 3; line(sp([[hip[0] + w * 30, hip[1] + 6], [hip[0] + 22 + w * 26, hip[1] + 60], [kneeF[0] - 10 + w * 28, kneeF[1] + 16]], false), 4.5, '#000', { seed: i + 9 }); }
  line([[hip[0] - 42, hip[1] - 2], [hip[0] + 36, hip[1] + 2]], 9, '#000');
  // head
  head(nk[0] + 24, nk[1] - 44, lerp(.3, -.08, u), .98, { age, key: k || 3 });
  // near arm swings the hammer: the head lands on the chisel butt at u = 0
  const hl = 116, ha0 = -.5, ha = lerp(ha0, -2.35, u);                       // handle angle, from the fist towards the head
  const h0 = [butt[0] - 14 - Math.cos(ha0) * hl, butt[1] - 26 - Math.sin(ha0) * hl], h1 = [sh[0] + 34, sh[1] - 168];
  const hx = lerp(h0[0], h1[0], u) + Math.sin(Math.PI * u) * 46, hy = lerp(h0[1], h1[1], u);
  const na = ik(sh[0], sh[1], hx, hy, 104, 98, u > .5 ? 1 : 1);
  push(na.bx, na.by, ha);
  solid([[-26, -5], [hl, -6], [hl, 6], [-26, 6]], '#000', k || 3); line([[-20, -1], [hl - 16, -1]], 4);
  solid([[hl - 20, -40], [hl + 20, -40], [hl + 22, 40], [hl - 22, 40]], '#000', k || 3.5); line([[hl - 10, -34], [hl - 11, 32]], 7); line([[hl + 5, -34], [hl + 6, 32]], 3);
  pop();
  drawPart(UA, sh[0], sh[1], na.a1, k || 3); drawPart(FA, na.ex, na.ey, na.a2, k || 3); drawPart(HD, na.bx, na.by, ha, k || 3);
  pop();
}
// 1 = hammer up, 0 = on the chisel: anticipation, a two-frame strike, a small rebound. `hits` in seconds.
export function swing(t, hits, f = 1 / 24) {
  let next = hits.find(h => h > t + 1e-6), prev = [...hits].reverse().find(h => h <= t + 1e-6);
  if (prev !== undefined && t - prev < 2.5 * f) return .04;
  const gap = next === undefined ? 1 : Math.min(.75, prev === undefined ? .75 : next - prev);
  if (next === undefined) return .3;
  const to = next - t; if (to < 1.5 * f) return .32;
  return clamp(1 - Math.max(0, to - 3 * f) / (gap - 5 * f) * .72, .25, 1);
}

// ---- seated man, profile, knees up; origin = seat on the ground. used in the dark room and at the end of the road
export function seated(x, y, s, { age = 0, bow = .5, key = 3, flip = 1, hammer = false } = {}) {
  push(x, y, 0, s * flip, s); const k = key / s;
  const lean = .16 + bow * .3, nk = [Math.sin(lean) * 200, -30 - Math.cos(lean) * 196], sh = [nk[0] - 6, nk[1] + 28], knee = [150, -168], ft = [176, -8];
  const UA = part('uarm', limb(104, 22, 17, 7, 4)), FA = part('farm', limb(98, 17, 11, 5, 3)), SH = part('shin', limb(142, 19, 12, 2, 9)), FT = part('foot', sp([[-16, -14], [6, -18], [28, -6], [50, 2], [50, 9], [-14, 9]]), { sp: 5 }), HD = part('hand', sp([[-14, -13], [6, -18], [18, -10], [20, 6], [8, 17], [-12, 13]]), { sp: 5 });
  const TO = part('torsoS', sp([[-40, 6], [-54, -60], [-62, -130], [-46, -186], [-14, -206], [22, -196], [38, -160], [32, -100], [26, -40], [34, 6]]), { sp: 8, R: 34, wmax: 7 });
  drawPart(SH, knee[0], knee[1], Math.atan2(ft[1] - knee[1], ft[0] - knee[0]), k); drawPart(FT, ft[0], ft[1], 0, k);
  drawPart(TO, 0, -30, lean, k);
  const D = sp([[-52, -44], [30, -52], [knee[0] - 30, knee[1] - 26], [knee[0] + 18, knee[1] - 20], [knee[0] + 26, knee[1] + 26], [knee[0] - 10, knee[1] + 40], [84, -52], [96, -8], [40, 6], [-46, 6], [-66, -14]]);
  solid(D, '#fff', 4, '#000');
  for (const L of [[[-40, -30], [30, -30], [knee[0] - 10, knee[1]]], [[-46, -12], [40, -14], [knee[0] - 12, knee[1] + 26]], [[0, -44], [50, -56], [knee[0] - 6, knee[1] - 14]], [[10, 0], [60, -18], [90, -40]]]) line(sp(L, false), 5, '#000');
  head(nk[0] + 22 + bow * 8, nk[1] - 40 + bow * 10, .1 + bow * .7, .98, { age, shut: bow > .3, key: k });
  const hd = [knee[0] + 10, knee[1] - 24], na = ik(sh[0], sh[1], hd[0], hd[1], 104, 98, 1);
  drawPart(UA, sh[0], sh[1], na.a1, k); drawPart(FA, na.ex, na.ey, na.a2, k); drawPart(HD, na.bx, na.by, .5, k);
  if (hammer) { push(-92, -6, -1.36); solid([[-10, -6], [150, -6], [150, 6], [-10, 6]], '#000', k); line([[0, -1], [130, -1]], 4); solid([[132, -40], [172, -40], [174, 40], [130, 40]], '#000', k); line([[142, -34], [141, 32]], 7); pop(); }
  pop();
}

// ---- woman in the red sari, side view, walking right; origin = ground; about 330 units with the pot
export function pot(x, y, r, s, key = 3) {
  const P = once('pot', () => sp([[-20, -62], [20, -62], [24, -54], [15, -46], [40, -30], [46, -6], [30, 18], [0, 25], [-30, 18], [-46, -6], [-40, -30], [-15, -46], [-24, -54]]));
  push(x, y, r, s); solid(P, '#000', key / s);
  cuts(once('potS', () => WC.shape([P], { light: WC.light(.7, -.5, .35), sp: 5.5, R: 40, amb: 0, k: 1.05, lo: .3, dir: WC.dirRing(0, -120, .8), seg: [24, 90], res: 1, seed: 6 }).strokes)); line([[-18, -56], [18, -56]], 4); pop();
}
export function womanSide(x, y, s, ph, { hasPot = true } = {}) {
  const b = Math.abs(Math.sin(ph)) * 5, sw = Math.sin(ph) * 13;
  push(x, y, 0, s);
  for (const [d, o] of [[sw, 1], [-sw, -1]]) { solid(sp([[d - 12, -12], [d + 8, -14], [d + 24, -2], [d - 10, 0]]), '#000', 1.5); }
  push(0, -b);
  // far arm up to the pot
  if (hasPot) solid(sp([[6, -196], [34, -226], [30, -262], [40, -264], [47, -224], [22, -184]]), '#000', 2.5);
  const S = sp([[-10, -254], [12, -250], [16, -232], [10, -214], [26, -196], [32, -164], [26, -130], [34, -80], [44 + sw * .7, -10], [6, -4], [-36 + sw * .6, -10], [-34, -70], [-28, -120], [-36, -160], [-33, -200], [-28, -238]]);
  solid(S, '#fff', 4, '#000'); red(S);
  solid(sp([[2, -246], [15, -240], [22, -226], [18, -221], [15, -212], [4, -210], [0, -228]]), '#000');            // face in the veil
  line([[10, -233], [15, -232]], 2.2);
  for (const L of [[[-4, -250], [-10, -226], [4, -204], [22, -196]], [[-26, -230], [-22, -180], [-28, -140], [-20, -90]], [[-10, -196], [6, -150], [-8, -100], [-16 + sw * .5, -14]], [[14, -190], [14, -140], [8, -90], [6 + sw * .5, -10]], [[24, -160], [18, -110], [24, -60], [26 + sw * .6, -14]], [[-30, -160], [0, -134], [26, -136]], [[-28, -104], [-26, -60], [-26 + sw * .5, -14]]]) line(sp(L, false), 4.4, '#000');
  // near arm, bangles
  solid(sp([[-10, -186], [4, -184], [10, -150], [28, -128], [22, -120], [-2, -140]]), '#000', 2); line([[14, -140], [20, -132]], 4);
  if (hasPot) { solid(sp([[-16, -254], [0, -264], [16, -253], [0, -248]]), '#000', 2); pot(2, -284, .03 * Math.sin(ph), .82, 3); }
  pop(); pop();
}
// front view, walking towards us; col = true prints the sari red
export function womanFront(x, y, s, ph, col = true) {
  const b = Math.abs(Math.sin(ph)) * 5, sw = Math.sin(ph) * 7;
  push(x, y, 0, s);
  for (const d of [-14, 14]) solid(sp([[d - 9, -12], [d + 9, -12], [d + 11, 2 + (d * sw > 0 ? 5 : 0)], [d - 11, 2 + (d * sw > 0 ? 5 : 0)]]), '#000', 1.5);
  push(sw * .3, -b);
  solid(sp([[22, -196], [58, -232], [44, -276], [54, -278], [71, -230], [30, -176]]), '#000', 2.5); line([[48, -262], [58, -264]], 4);
  const S = sp([[-20, -250], [0, -260], [20, -250], [25, -222], [38, -196], [36, -150], [30, -118], [42, -60], [48 + sw, -8], [0, -3], [-48 + sw, -8], [-42, -60], [-32, -118], [-40, -150], [-40, -196], [-26, -222]]);
  solid(S, '#fff', 4, '#000'); if (col) red(S);
  solid(sp([[-13, -240], [0, -248], [13, -240], [14, -224], [0, -206], [-14, -224]]), '#000'); line([[-9, -230], [-4, -230]], 2.4); line([[4, -230], [9, -230]], 2.4); line([[-4, -217], [4, -217]], 2);
  for (const L of [[[-30, -190], [-6, -160], [34, -140]], [[-34, -170], [-10, -140], [30, -120]], [[-4, -120], [-4, -60], [-6 + sw, -8]], [[-20, -118], [-22, -60], [-26 + sw, -10]], [[14, -118], [16, -60], [18 + sw, -8]], [[-14, -206], [-28, -160], [-22, -120]], [[26, -112], [30, -60], [34 + sw, -10]]]) line(sp(L, false), 4.2, '#000');
  solid(sp([[-16, -256], [0, -266], [16, -256], [0, -250]]), '#000', 2); pot(0, -286, 0, .82, 3);
  pop(); pop();
}
// schoolchild, front view, white shirt
export function child(x, y, s, ph) {
  const b = Math.abs(Math.cos(ph)) * 6; push(x, y, 0, s);
  for (const d of [-9, 9]) solid([[d - 6, -46], [d + 6, -46], [d + 7, 0 - (d * Math.cos(ph) > 0 ? 7 : 0)], [d - 7, 0 - (d * Math.cos(ph) > 0 ? 7 : 0)]], '#000', 2);
  push(0, -b);
  solid(sp([[-18, -108], [18, -108], [25, -76], [22, -40], [-22, -40], [-25, -76]]), '#fff', 4, '#000'); line([[0, -104], [0, -44]], 3, '#000'); line([[-12, -106], [14, -52]], 4, '#000');
  solid([[-22, -58], [22, -58], [26, -36], [-26, -36]], '#000', 1.5);
  solid(sp([[-24, -104], [-34, -72], [-28, -66], [-17, -92]]), '#000', 2); solid(sp([[24, -104], [36, -122], [44, -142], [36, -144], [24, -122], [15, -106]]), '#000', 2);
  solid(WC.ellipse(0, -126, 17, 19, 24), '#000', 2.5); line([[-7, -126], [-3, -126]], 2.4); line([[3, -126], [7, -126]], 2.4); line([[-5, -117], [0, -115], [5, -117]], 2);
  pop(); pop();
}
