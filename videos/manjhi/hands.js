// Close-up of the chisel in the left fist and the hammer above it, sculpted as height fields and re-cut by the woodcut filter
import * as WC from './engine/index.js';
import { Sculpt } from './sculpt.js';
import { hash, vnoise, clamp } from '/core/lib.js';
export function buildHands() {
  const L = WC.light(-.55, -.62, .5), W = 972, H = 1340, A = -.98;                  // chisel axis: tip lower left, butt upper right
  const tip = [330, 930], ax = Math.cos(A), ay = Math.sin(A), at = (d, w = 0) => [tip[0] + ax * d - ay * w, tip[1] + ay * d + ax * w];
  const outline = f => { const P = f(); return P; };
  const toPart = (S, poly, sp, seed) => { const cv = S.shade(L, { amb: .03, spec: .2, mats: { 0: { alb: .8, spec: .16, shin: 12 }, 1: { alb: .72, spec: .1 }, 5: { alb: .75, spec: .75, shin: 26 }, 6: { alb: .8, spec: .06 } } }); const F = WC.woodcutFilter(cv, { rect: [0, 0, W, H], sp, black: .2, white: .8, gamma: 1.0, res: 2, seed, region: new WC.Region([poly], { res: 2 }) }); return { poly, st: F.strokes }; };
  // --- fist around the chisel
  const S = new Sculpt(W, H);
  S.capsule(at(16), at(500), 21, 23, { mat: 5, zs: .9, z0: 10, smooth: 0 }); S.capsule(at(0), at(30), 7, 21, { mat: 5, zs: .9, z0: 10, smooth: 0 }); S.capsule(at(490), at(512), 33, 33, { mat: 5, zs: .7, z0: 14, smooth: 0 });
  const wr = at(262, 150), el = [1040, 1240];
  S.capsule(wr, el, 92, 128, { mat: 1, zs: .6, z0: 10, smooth: 10 }); S.blob(...at(262, 96), 128, 112, A, { mat: 0, zs: .55, z0: 14, smooth: 22 });
  for (let i = 0; i < 4; i++) { const d = 158 + i * 62, r = 35 - Math.abs(i - 1.4) * 2.5; S.capsule(at(d + 6, 74), at(d, -8), r, r, { mat: 0, zs: .9, z0: 44, smooth: 7 }); S.capsule(at(d, -8), at(d - 6, -46), r, r * .84, { mat: 0, zs: .85, z0: 34, smooth: 7 }); S.creases(...at(d, 8), A + Math.PI / 2, r * 1.3, 4, 3, 6); S.creases(...at(d - 2, -26), A + Math.PI / 2, r, 3, 2.4, 5); }
  S.capsule(at(350, 118), at(404, 44), 40, 34, { mat: 0, zs: .85, z0: 50, smooth: 10 }); S.capsule(at(404, 44), at(418, -14), 34, 27, { mat: 0, zs: .85, z0: 52, smooth: 8 }); S.creases(...at(404, 40), A + 2, 38, 4, 3, 6);
  S.noise(.5, 7);
  const maskPoly = S2 => traceOutline(S2, W, H);
  const fist = toPart(S, maskPoly(S), 9, 3);
  // --- hammer, square to the chisel, held by its handle from the upper left
  const Q = new Sculpt(W, H), b = at(520), hd = (d, w) => [b[0] + ax * d - ay * w, b[1] + ay * d + ax * w];
  Q.plank([hd(4, -96), hd(4, 96), hd(210, 88), hd(210, -88)], 60, 18, 5);
  Q.capsule(hd(108, -60), hd(108, -760), 27, 25, { mat: 6, zs: .9, z0: 44, smooth: 0 }); Q.creases(...hd(30, 0), A, 130, 1, 7, 12); Q.creases(...hd(186, 0), A, 130, 1, 7, 12);
  Q.noise(.6, 5);
  const hammer = toPart(Q, maskPoly(Q), 10, 5);
  // --- rock under the tip
  const RP = []; for (let x = -200; x <= 1172; x += 14) RP.push([x, 922 + (x - 330) * (x > 330 ? .1 : -.07) + (vnoise(x * .016 + 3) - .5) * 46 * clamp(Math.abs(x - 330) / 220)]);
  const RPP = [...RP, [1172, 1700], [-200, 1700]], R = new WC.Region([RPP], { res: 3 });
  const rock = [...WC.hatch(R, { sp: 15, wmax: 13, lo: .2, hi: .95, seed: 6, seg: [30, 130], gap: [4, 14], dir: (x, y) => Math.atan2(y - 900, x - 330) + (vnoise(x * .01 + y * .01) - .5) * .8, tone: (x, y) => { const f = (x * .6 + y) / 140 + vnoise(x / 70) * 1.3, g = f - Math.floor(f), d = R.dist(x, y); return clamp((g < .4 ? 1 - g / .4 : 0) * .9 * clamp(1.4 - Math.hypot(x - 330, y - 930) / 620) + (d < 16 ? .5 : 0)); } })];
  const rays = [...WC.rays(330, 930, { n: 52, r0: 60, r1: [800, 1300], w: 40, jit: .55, seed: 12, a0: -Math.PI * 1.06, a1: Math.PI * .06, bend: .02, reveal: { t0: 0, t1: .22, jit: .3 } }), ...WC.rays(330, 930, { n: 50, r0: 480, r1: [1000, 1500], w: 24, jit: .6, seed: 13, a0: -Math.PI * 1.06, a1: Math.PI * .06, reveal: { t0: .06, t1: .3, jit: .3 } })];
  return { fist, hammer, rock, rays };
}
// outer contour of a sculpt (marching the filled cells, largest loop), simplified
function traceOutline(S, W, H) {
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && S.H[y * W + x] >= 0; let sx = -1, sy = -1;
  outer: for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { sx = x; sy = y; break outer; }
  const P = [], D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; let x = sx, y = sy, d = 0;
  for (let n = 0; n < 20000; n++) { let k = 0, nd = (d + 6) % 8; for (; k < 8; k++, nd = (nd + 1) % 8) if (on(x + D[nd][0], y + D[nd][1])) break; if (k === 8) break; x += D[nd][0]; y += D[nd][1]; d = nd; if (n % 5 === 0) P.push([x, y]); if (x === sx && y === sy) break; }
  return P;
}
