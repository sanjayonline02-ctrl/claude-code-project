// Shots 1-5: candle, apron, stairs, search, passports.
import { over, E, W, H, mk, put, S, flush, lamp, P, L, O, RR, lin, rad, M, mul, clamp, lerp, seg, ss, eo, ei, eio, hash, nz, KNIFE, DAB, LINE, hex } from './lib.js';
export const GOLD = '#f0a52c';
let TL; export const setTL = t => { TL = t; };

// ---------- the cake (also stands on the sill at the end). x, y = centre of its base
export function cake(R, x, y, s = 1, g = 'k') {
  const X = v => x + v * s, Y = v => y + v * s;
  R.fill(O(X(0), Y(18), 232 * s, 44 * s), '#aeb9c2', { dir: 0, group: g + 'pl', maxR: 9 });
  R.fill(O(X(0), Y(10), 214 * s, 36 * s), '#d6dde0', { dir: 0, group: g + 'pl2', maxR: 8 });
  R.fill(c => { c.moveTo(X(-150), Y(-180)); c.lineTo(X(-150), Y(0)); c.ellipse(X(0), Y(0), 150 * s, 32 * s, 0, Math.PI, 0, true); c.lineTo(X(150), Y(-180)); c.closePath(); }, lin(X(-150), 0, X(150), 0, [0, '#b98a62'], [.35, '#e9cfa8'], [.6, '#f3dfbd'], [1, '#a87a58']), { dir: 90, group: g + 'b', maxR: 13 });
  R.fill(c => { c.moveTo(X(-150), Y(-92)); c.quadraticCurveTo(X(0), Y(-38), X(150), Y(-92)); c.lineTo(X(150), Y(-70)); c.quadraticCurveTo(X(0), Y(-14), X(-150), Y(-70)); c.closePath(); }, '#e39a35', { dir: 5, group: g + 'band', maxR: 7 });
  R.fill(c => { c.moveTo(X(-154), Y(-184)); for (let i = 0; i < 8; i++) { const a = -154 + i * 38.5, d = 26 + hash(i + 3) * 42; c.bezierCurveTo(X(a + 4), Y(-150 + d), X(a + 34), Y(-150 + d), X(a + 38.5), Y(-160 + 14 * Math.sin((i + 1) / 8 * 3.14))); } c.lineTo(X(154), Y(-184)); c.closePath(); }, '#f8ecd6', { dir: 90, group: g + 'ice', maxR: 9 });
  R.fill(O(X(0), Y(-184), 154 * s, 34 * s), '#fff4e0', { dir: 0, group: g + 'top', maxR: 10 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .3; R.fill(O(X(Math.cos(a) * 124), Y(-186 + Math.sin(a) * 24), 15 * s, 10 * s), i % 2 ? '#e8932a' : '#f5c25a', { type: DAB, group: g + 'f' + i, maxR: 7 }); }
  R.fill(P([[X(-11), Y(-306)], [X(11), Y(-306)], [X(11), Y(-184)], [X(-11), Y(-184)]]), lin(X(-11), 0, X(11), 0, [0, '#9fc0cc'], [.4, '#eef6f4'], [1, '#86a6b6']), { dir: 90, group: g + 'c', maxR: 5 });
  for (let i = 0; i < 4; i++) R.fill(P([[X(-11), Y(-290 + i * 28)], [X(11), Y(-302 + i * 28)], [X(11), Y(-292 + i * 28)], [X(-11), Y(-280 + i * 28)]]), '#5f93ab', { dir: -28, group: g + 's' + i, maxR: 3 });
  R.line(L([[X(0), Y(-306)], [X(2), Y(-324)]]), '#2b2024', 4 * s, { group: g + 'w', maxR: 2 });
}
// flame at x, y (wick tip); I = size
export function flame(x, y, t, I, s = 1) {
  if (I < .02) return;
  const sw = (nz(t * 3.1, 1) * 7 + nz(t * 7.3, 2) * 3) * s, h = (96 + nz(t * 5.3, 3) * 12) * s * I, w = 40 * s * Math.sqrt(I);
  S(x, y - h * .3, 0, 300 * s, 300 * s, [1, .55, .16], { type: DAB, alpha: .07, hgt: 0 }); S(x, y - h * .3, 0, 170 * s, 180 * s, [1, .62, .2], { type: DAB, alpha: .1, hgt: 0, seed: 2 });
  // nested teardrops: a round belly and a tapered tip that leans with the draught
  const lay = (hh, ww, c, c2, sd, dy = 0) => { const by = y + dy - hh * .3; S(x + sw * .12, by, Math.PI / 2, hh * .62, ww, c, { c2, seed: sd, type: DAB, hgt: 1 }); S(x + sw * .5, by - hh * .36, Math.PI / 2 - sw * .014, hh * .72, ww * .93, c, { c2, seed: sd + 1, taper: 1, skew: 0, hgt: 1 }); };
  lay(h, w, '#ea7a20', '#f49a2c', 3, 4 * s); lay(h * .78, w * .7, '#fbb335', '#ffcf5c', 13, 1 * s); lay(h * .5, w * .42, '#fff0b8', '#fffbe6', 23, -4 * s);
  S(x, y - 1 * s, 0, w * .4, 9 * s, '#6a7cc0', { type: DAB, alpha: .55, seed: 31 });
}
export function smoke(x, y, a, s = 1) {
  if (a <= 0 || a > 2.2) return;
  for (let i = 0; i < 15; i++) { const u = i / 14, age = a * 1.5 - u * .9; if (age < 0) continue; const yy = y - u * 330 * s * Math.min(1, a * 1.7), xx = x + Math.sin(u * 7 - a * 3) * 24 * u * s; S(xx, yy, -Math.PI / 2 + Math.cos(u * 7 - a * 3) * .5 * u, 40 * s, (7 + u * 20) * s, '#8c98ad', { c2: '#b9c2d0', alpha: .5 * (1 - u) * clamp(2 - a), seed: i, type: KNIFE, hgt: .6 }); }
}

// ================= 1 candle
let cs;
export function candle(t) {
  cs ||= mk(1300, 2300, R => {
    R.fill(P([[0, 0], [1300, 0], [1300, 1350], [0, 1350]]), lin(0, 0, 0, 1350, [0, '#7c5b4a'], [1, '#a87b58']), { dir: { fn: (x, y) => Math.sin(x * .006 + y * .004) * .9 + 1.2 }, group: 'wall', maxR: 38, jit: .1 });
    R.fill(P([[905, 420], [1165, 420], [1165, 850], [905, 850]]), '#5c4636', { dir: 90, group: 'wf', maxR: 9 });
    [[925, 440], [1043, 440], [925, 645], [1043, 645]].forEach(([x, y], i) => R.fill(P([[x, y], [x + 102, y], [x + 102, y + 185], [x, y + 185]]), lin(0, 440, 0, 830, [0, '#2f4470'], [1, '#6a7fa6']), { dir: -20, group: 'wp' + i, maxR: 16 }));
    // the empty chair, a marigold scarf over its back
    const wood = '#8a5334', wd = '#5f3826';
    [[418, 40], [842, 40]].forEach(([x, w], i) => R.fill(P([[x, 800], [x + w, 800], [x + w - 4, 1352], [x + 4, 1352]]), lin(x, 0, x + w, 0, [0, wd], [.5, '#a5683f'], [1, wd]), { dir: 90, group: 'cp' + i, maxR: 9 }));
    R.fill(c => { c.moveTo(410, 850); c.quadraticCurveTo(650, 740, 890, 850); c.lineTo(890, 925); c.quadraticCurveTo(650, 830, 410, 925); c.closePath(); }, lin(0, 760, 0, 920, [0, '#b3764a'], [1, wood]), { dir: 0, follow: 6, group: 'ct', maxR: 14 });
    [520, 610, 700, 790].forEach((x, i) => R.fill(P([[x - 13, 868], [x + 13, 868], [x + 13, 1350], [x - 13, 1350]]), lin(x - 13, 0, x + 13, 0, [0, wd], [.6, '#9a603c'], [1, wd]), { dir: 90, group: 'cs' + i, maxR: 7 }));
    R.fill(c => { c.moveTo(742, 800); c.quadraticCurveTo(800, 790, 846, 822); c.lineTo(838, 1010); c.lineTo(812, 1120); c.lineTo(772, 1086); c.lineTo(756, 960); c.closePath(); }, lin(742, 0, 846, 0, [0, '#c9801c'], [.45, '#f6b63e'], [1, '#b56c18']), { dir: 84, group: 'scarf', maxR: 10 });
    // table
    R.fill(P([[0, 1350], [1300, 1350], [1300, 2300], [0, 2300]]), lin(0, 1350, 0, 2300, [0, '#cdbfae'], [.35, '#a89c94'], [1, '#6c6672']), { dir: 2, group: 'tab', maxR: 38, jit: .07 });
    R.tint(O(650, 1470, 330, 54), 'rgba(60,44,50,.45)');
    cake(R, 650, 1440);
  }, { R: [40, 20, 10, 5, 2.6], T: 12 });
  const out = seg(t, TL.hits.snuff, TL.hits.snuff + .13), I = 1 - out, fl = 1 + nz(t * 6, 5) * .07 + nz(t * 2.3, 6) * .06, k = eio(seg(t, .5, 4.0));
  const cam = { x: 650, y: lerp(1072, 1205, k), zoom: lerp(4.3, 1.02, k) + (1 - k) * -t * .15, rot: 0 };
  const lt = lamp(650, 1070, 360, 1.12 * I * fl, [.13 + out * .06, .16 + out * .09, .24 + out * .15]);
  put(cs, { cam, light: over(lt, (x, y, q) => { lt(x, y, q); if (x > 922 && x < 1148 && y > 438 && y < 832) { q[0] = q[1] = q[2] = .85; } }) });
  flame(650, 1114, t, I * (1 + (t > TL.hits.snuff - .12 ? -.25 : 0))); smoke(652, 1108, t - TL.hits.snuff);
  flush({ cam }); return { expo: 1.03, sat: 1.05, spec: .24, vig: .35 };
}

// ---------- her, small and full length, seen from the front (foot at 0,0; about 400 tall)
export function her(R, x, y, s, turn = 0) {
  const X = v => x + v * s, Y = v => y + v * s, navy = lin(X(-60), 0, X(60), 0, [0, '#1d2f5c'], [.55, '#34508a'], [1, '#18264c']);
  R.fill(P([[X(-24), Y(-120)], [X(-4), Y(-120)], [X(-6), Y(-6)], [X(-20), Y(-6)]]), '#a8714e', { dir: 90, group: 'l1', maxR: 5 });
  R.fill(P([[X(4), Y(-120)], [X(24), Y(-120)], [X(20), Y(-6)], [X(6), Y(-6)]]), '#8c5a3e', { dir: 90, group: 'l2', maxR: 5 });
  R.fill(O(X(-14), Y(-4), 14 * s, 7 * s), '#12182c', { group: 'sh1', maxR: 3 }); R.fill(O(X(14), Y(-4), 14 * s, 7 * s), '#12182c', { group: 'sh2', maxR: 3 });
  R.fill(P([[X(-34), Y(-230)], [X(34), Y(-230)], [X(40), Y(-104)], [X(-40), Y(-104)]]), navy, { dir: 88, group: 'sk', maxR: 8 });
  R.fill(c => { c.moveTo(X(-46), Y(-330)); c.quadraticCurveTo(X(0), Y(-352), X(46), Y(-330)); c.lineTo(X(34), Y(-248)); c.lineTo(X(40), Y(-206)); c.lineTo(X(-40), Y(-206)); c.lineTo(X(-34), Y(-248)); c.closePath(); }, navy, { dir: 86, group: 'jk', maxR: 8 });
  R.fill(P([[X(-10), Y(-362)], [X(12), Y(-362)], [X(13), Y(-334)], [X(-12), Y(-334)]]), '#96603f', { dir: 90, group: 'nk', maxR: 4 });
  R.fill(P([[X(-24), Y(-342)], [X(0), Y(-332)], [X(24), Y(-342)], [X(15), Y(-318)], [X(9), Y(-284)], [X(-3), Y(-288)], [X(-6), Y(-316)]]), '#f3ab30', { dir: 70, group: 'sc', maxR: 5 });
  R.fill(O(X(-2 - turn * 19), Y(-392 + turn * 4), (30 - turn * 11) * s, (31 - turn * 11) * s), '#1a1418', { dir: 40, group: 'h0', maxR: 6 });                         // hair, gathered behind
  R.fill(O(X(turn * 4), Y(-388), 22 * s, 28 * s), lin(X(-22), 0, X(22), 0, [0, '#a06a48'], [.6, '#c78f66'], [1, '#a87250']), { dir: 80, group: 'fc', maxR: 6 });
  R.fill(c => { c.moveTo(X(-24), Y(-384)); c.quadraticCurveTo(X(-26), Y(-424), X(4), Y(-422)); c.quadraticCurveTo(X(30), Y(-416), X(26), Y(-386)); c.quadraticCurveTo(X(16), Y(-406), X(2 + turn * 6), Y(-406)); c.quadraticCurveTo(X(-16), Y(-404), X(-24), Y(-384)); c.closePath(); }, '#231a1e', { dir: 20, group: 'h1', maxR: 5 });
  const e = turn * 7; [[-9 + e, 0], [9 + e, 1]].forEach(([a, i]) => { R.fill(O(X(a), Y(-388), 3.6 * s, 2 * s), '#2a1a18', { group: 'ey' + i, maxR: 2 }); R.fill(P([[X(a - 6), Y(-396)], [X(a + 6), Y(-397)], [X(a + 6), Y(-394)], [X(a - 6), Y(-393)]]), '#2a1a18', { dir: 0, group: 'eb' + i, maxR: 2 }); });
  R.fill(O(X(e), Y(-371), 6 * s, 2.2 * s), '#8a3f38', { dir: 0, group: 'mo', maxR: 2 });
}
export function arms(R, x, y, s) { const X = v => x + v * s, Y = v => y + v * s; [[-1, 'a1', '#1b2b54'], [1, 'a2', '#2b447a']].forEach(([d, g, c]) => { R.fill(P([[X(d * 44), Y(-330)], [X(d * 58), Y(-318)], [X(d * 60), Y(-226)], [X(d * 46), Y(-222)], [X(d * 36), Y(-300)]]), c, { dir: 88, group: g, maxR: 6 }); R.fill(O(X(d * 53), Y(-213), 8 * s, 11 * s), '#a8714e', { group: g + 'h', maxR: 4 }); }); }

// ================= 2 apron, head-on under the nose
let ap;
export function apron(t) {
  ap ||= mk(1400, 2200, R => {
    R.fill(P([[0, 0], [1400, 0], [1400, 1262], [0, 1262]]), lin(0, 0, 0, 1262, [0, '#25345a'], [.42, '#50628e'], [.72, '#8f86a2'], [.88, '#d99a80'], [1, '#f2be86']), { dir: { fn: (x, y) => -.08 + Math.sin(x * .003 + y * .006) * .22 }, group: 'sky', maxR: 40, jit: .08 });
    [[120, 1010, 380, 22], [860, 1075, 500, 18], [300, 905, 420, 16]].forEach(([x, y, w, h], i) => R.tint(O(x + w / 2, y, w / 2, h), i == 2 ? 'rgba(150,140,175,.6)' : 'rgba(246,176,128,.65)'));
    R.fill(P([[0, 1262], [1400, 1262], [1400, 2200], [0, 2200]]), lin(0, 1262, 0, 2200, [0, '#8b7f8a'], [.12, '#5a6078'], [.5, '#373f56'], [1, '#232a3e']), { dir: 0, group: 'gr', maxR: 38, jit: .1, aj: .2 });
    R.fill(P([[0, 1200], [240, 1200], [240, 1222], [430, 1222], [430, 1264], [0, 1264]]), '#3a4260', { dir: 0, group: 'term', maxR: 9 });
    R.fill(P([[96, 1040], [124, 1040], [128, 1200], [92, 1200]]), '#343c5a', { dir: 90, group: 'twr', maxR: 7 }); R.fill(P([[78, 1000], [142, 1000], [134, 1044], [86, 1044]]), '#454f70', { dir: 0, group: 'twr2', maxR: 7 });
    for (let i = 0; i < 9; i++) R.fill(P([[20 + i * 45, 1232], [38 + i * 45, 1232], [38 + i * 45, 1244], [20 + i * 45, 1244]]), '#ffd277', { dir: 0, group: 'tw' + i, maxR: 4 });
    const sk = '#c3ccdb', dk = '#66738f', cx = 740;
    R.fill(P([[cx - 13, 690], [cx - 5, 330], [cx + 7, 330], [cx + 15, 690]]), '#8f9bb4', { dir: 90, group: 'fin', maxR: 6 });
    for (const d of [-1, 1]) R.fill(P([[cx + d * 40, 720], [cx + d * 300, 668], [cx + d * 300, 681], [cx + d * 40, 758]]), '#7f8ba6', { dir: d * -10, group: 'st' + d, maxR: 6 });
    for (const d of [-1, 1]) {   // gear, wing, engines
      R.fill(P([[cx + d * 118, 1080], [cx + d * 134, 1080], [cx + d * 134, 1220], [cx + d * 118, 1220]]), '#4b5670', { dir: 90, group: 'mg' + d, maxR: 5 });
      for (const q of [-22, 22]) R.fill(RR(cx + d * 126 + q - 15, 1196, 30, 72, 13), '#1c2233', { dir: 90, group: 'mw' + d + q, maxR: 7 });
      R.fill(P([[cx + d * 150, 975], [cx + d * 720, 868], [cx + d * 720, 892], [cx + d * 420, 985], [cx + d * 140, 1068]]), lin(0, 870, 0, 1060, [0, '#aab5c9'], [1, dk]), { dir: d * -12, group: 'wg' + d, maxR: 12 });
      for (const [ex, ey, r] of [[348, 1052, 66], [610, 972, 54]]) {
        R.fill(P([[cx + d * ex - 9, ey - r - 38], [cx + d * ex + 9, ey - r - 38], [cx + d * ex + 9, ey - r + 10], [cx + d * ex - 9, ey - r + 10]]), dk, { dir: 90, group: 'py' + d + ex, maxR: 5 });
        R.fill(O(cx + d * ex, ey, r), lin(0, ey - r, 0, ey + r, [0, '#dfe5ee'], [.5, '#a3aec3'], [1, '#5d6984']), { dir: { radial: [cx + d * ex, ey], off: 90 }, group: 'en' + d + ex, maxR: 8 });
        R.fill(O(cx + d * ex, ey, r * .76), '#1b2236', { dir: { radial: [cx + d * ex, ey] }, group: 'ei' + d + ex, maxR: 8 }); R.fill(O(cx + d * ex, ey, r * .2), '#8f9ab2', { type: DAB, group: 'es' + d + ex, maxR: 6 });
      }
    }
    R.fill(P([[cx - 7, 1090], [cx + 7, 1090], [cx + 7, 1236], [cx - 7, 1236]]), '#5b667f', { dir: 90, group: 'ng', maxR: 4 });
    for (const q of [-19, 19]) R.fill(RR(cx + q - 13, 1204, 26, 66, 12), '#171d2c', { dir: 90, group: 'nw' + q, maxR: 6 });
    // body: the double-deck head-on oval
    R.fill(c => { c.moveTo(cx, 628); c.bezierCurveTo(cx + 120, 628, cx + 150, 740, cx + 178, 830); c.bezierCurveTo(cx + 218, 960, cx + 140, 1112, cx, 1112); c.bezierCurveTo(cx - 140, 1112, cx - 218, 960, cx - 178, 830); c.bezierCurveTo(cx - 150, 740, cx - 120, 628, cx, 628); c.closePath(); },
      lin(0, 628, 0, 1112, [0, '#e6ebf2'], [.4, sk], [.72, '#8e9ab4'], [1, '#55617e']), { dir: { radial: [cx, 880], off: 90 }, group: 'body', maxR: 20 });
    R.tint(c => { c.moveTo(cx - 8, 630); c.bezierCurveTo(cx - 118, 634, cx - 148, 742, cx - 176, 832); c.bezierCurveTo(cx - 214, 958, cx - 138, 1108, cx - 8, 1110); c.bezierCurveTo(cx - 92, 1080, cx - 150, 960, cx - 118, 830); c.bezierCurveTo(cx - 100, 744, cx - 80, 660, cx - 8, 630); }, 'rgba(250,178,120,.55)');
    R.tint(O(cx, 916, 84, 92), 'rgba(90,102,132,.30)');
    [[-92, -50, 8], [-46, -4, 0], [4, 46, 0], [50, 92, 8]].forEach(([a, b, d], i) => R.fill(P([[cx + a * .94, 706 + (i == 0 ? 8 : 0)], [cx + b * .94, 706 + (i == 3 ? 8 : 0)], [cx + b, 744 + (i == 3 ? 6 : 0)], [cx + a, 744 + (i == 0 ? 6 : 0)]]), '#1a2238', { dir: 0, group: 'cw' + i, maxR: 7 }));
    // lit door and the stairs, at the right of the nose
    R.fill(P([[cx + 176, 800], [cx + 200, 806], [cx + 206, 918], [cx + 186, 918]]), '#ffd277', { dir: 90, group: 'dr', maxR: 6 });
    R.fill(P([[cx + 186, 916], [cx + 236, 916], [cx + 424, 1268], [cx + 330, 1268]]), '#4e5a76', { dir: 62, group: 'stp', maxR: 9 });
    for (let i = 0; i < 9; i++) { const u = i / 9, x0 = lerp(cx + 190, cx + 334, u), x1 = lerp(cx + 238, cx + 420, u), y = 924 + u * 340; R.fill(P([[x0, y], [x1, y], [x1 + 3, y + 9], [x0 + 3, y + 9]]), '#c9b490', { dir: 0, group: 'sp' + i, maxR: 4 }); }
    R.line(L([[cx + 236, 850], [cx + 428, 1204]]), '#2b3450', 8, { group: 'rl', maxR: 4 });
    R.tint(O(cx, 1284, 420, 26), 'rgba(20,26,44,.55)');
    for (let i = 0; i < 26; i++) { const x = cx + (hash(i) - .5) * 300, y = 1300 + i * 9; R.fill(P([[x - 40, y], [x + 40, y], [x + 38, y + 7], [x - 42, y + 7]]), i % 3 ? '#7f89a4' : '#b98f86', { dir: 0, group: 'rf' + i, maxR: 5 }); }
    her(R, 372, 1440, .56, .6); arms(R, 372, 1440, .56);
    R.tint(O(384, 1444, 60, 9), 'rgba(16,20,36,.6)');
  }, { R: [40, 20, 10, 5, 2.4], T: 12, seed: 5 });
  const T = seg(t, 4.8, 8.4), cam = { x: lerp(560, 770, T), y: lerp(1090, 1050, T), zoom: lerp(1.02, 1.14, ss(T)), rot: 0 };
  put(ap, { cam }); return { expo: 1.02, sat: 1.06, spec: .22, light: [-.6, -.45, .7] };
}

// ================= 3 stairs: four shadows eat the light
let st, mb, ml;
const DX = 620, DY = 650;
export function stairs(t) {
  st ||= mk(1240, 2100, R => {
    R.fill(P([[0, 0], [1240, 0], [1240, 2100], [0, 2100]]), lin(0, 1000, 0, 2100, [0, '#6e7fa2'], [1, '#39435e']), { dir: -4, group: 'bk', maxR: 38 });
    R.fill(c => { c.moveTo(0, 0); c.lineTo(1240, 0); c.lineTo(1240, 1090); c.quadraticCurveTo(620, 1180, 0, 1090); c.closePath(); }, lin(0, 0, 0, 1160, [0, '#a9b4c9'], [.45, '#ccd4e0'], [.8, '#8995ae'], [1, '#4d5872']), { dir: 1, group: 'fus', maxR: 34, jit: .05 });
    for (const x of [70, 200, 330, 910, 1040, 1170]) { R.fill(RR(x - 30, 520, 60, 84, 24), '#6f7c97', { dir: 90, group: 'wo' + x, maxR: 6 }); R.fill(RR(x - 21, 530, 42, 64, 18), '#232c44', { dir: 60, group: 'wi' + x, maxR: 9 }); }
    R.fill(RR(484, 408, 272, 440, 40), '#5f6c88', { dir: 90, group: 'df', maxR: 8 });
    R.fill(RR(504, 430, 232, 420, 30), lin(504, 0, 736, 0, [0, '#e8b45c'], [.35, '#ffe2a0'], [1, '#e2a54c']), { dir: 90, group: 'door', maxR: 16 });
    const X = (u, y) => { const k = (y - 850) / 1250; return lerp(lerp(500, 130, k), lerp(740, 1110, k), u); };
    let y0 = 850; for (let i = 0; i < 13; i++) { const y1 = 850 + 1250 * Math.pow((i + 1) / 13, 1.5), m = lerp(y0, y1, .55);
      R.fill(P([[X(0, y0), y0], [X(1, y0), y0], [X(1, m), m], [X(0, m), m]]), '#c6ccd6', { dir: 0, group: 't' + i, maxR: 14 });
      R.fill(P([[X(0, m), m], [X(1, m), m], [X(1, y1), y1], [X(0, y1), y1]]), '#5b6680', { dir: 0, group: 'r' + i, maxR: 14 }); y0 = y1; }
    for (const [a, b] of [[488, -30], [752, 1270]]) { R.line(L([[a, 712], [b, 1720]]), '#dfe4ec', 20, { group: 'hr' + a, maxR: 9 }); for (let i = 0; i < 6; i++) { const u = Math.pow((i + .4) / 6, 1.5), x = lerp(a, b, u), y = lerp(712, 1720, u); R.line(L([[x, y], [x + (a < 600 ? 1 : -1) * 8 * u, y + 130 + 330 * u]]), '#8d98ae', 8 + 12 * u, { group: 'hp' + a + i, maxR: 6 }); } }
  }, { T: 12, seed: 8 });
  // a man from behind: dark coat, head, something long held across
  mb ||= mk(320, 700, R => { const c = '#10131d', c2 = '#1d2231';
    R.fill(c0 => { c0.moveTo(72, 196); c0.quadraticCurveTo(160, 138, 248, 196); c0.lineTo(236, 430); c0.lineTo(84, 430); c0.closePath(); }, lin(72, 0, 248, 0, [0, c2], [.5, c], [1, c2]), { dir: 88, group: 'b', maxR: 14 });
    R.fill(P([[78, 200], [58, 300], [100, 366], [118, 350], [84, 296], [100, 220]]), c, { dir: 70, group: 'al', maxR: 9 }); R.fill(P([[242, 200], [264, 296], [222, 366], [204, 350], [240, 296], [222, 220]]), c, { dir: 110, group: 'ar', maxR: 9 });
    R.fill(P([[262, 196], [276, 206], [92, 392], [78, 380]]), '#05070c', { dir: 135, group: 'g', maxR: 6 });
    R.fill(O(160, 112, 40, 50), c, { dir: 80, group: 'h', maxR: 10 }); }, { ox: 160, oy: 430, R: [20, 10, 5, 2.6], T: 8 });
  ml ||= mk(100, 300, R => R.fill(P([[18, 0], [82, 0], [72, 150], [70, 262], [84, 288], [28, 288], [30, 150]]), lin(18, 0, 82, 0, [0, '#1a1f2d'], [1, '#0d1018']), { dir: 88, group: 'l', maxR: 12 }), { ox: 50, oy: 6, R: [18, 9, 4.5, 2.6], T: 8 });
  const T = t - 8.4, en = TL.steps; let D = 1; en.forEach((e, i) => { D -= (i == 3 ? .3 : .2) * ss(seg(t, e - .15, e + .2)); });
  const cam = { x: 620, y: lerp(1010, 900, ss(seg(t, 8.4, 11.2))), zoom: lerp(1.0, 1.24, ss(seg(t, 8.4, 11.2))), rot: nz(t * 2, 7) * .004 };
  const lt = lamp(DX, DY, 520, 1.15 * D, [.27, .33, .46]);
  put(st, { cam, light: over(lt, (x, y, k) => { lt(x, y, k); if (x > 502 && x < 738 && y > 428 && y < 850) { k[0] = .12 + 1.02 * D; k[1] = .1 + .98 * D; k[2] = .12 + .85 * D; } }) });
  for (let i = 3; i >= 0; i--) { const e = en[i], p = 1 - (e - t) / 1.7; if (p < 0 || (i < 3 && t > e + .42)) continue;
    const u = clamp(p), v = Math.pow(1 - u, 1.35), s = lerp(.56, 1.75, v), inn = i < 3 ? ss(seg(t, e, e + .4)) : 0, y = lerp(846, 2060, v), x = lerp(620, 620 + (i % 2 ? 90 : -80), v) + inn * 46, ph = (t - e) * 2 * Math.PI * 2.5, mv = u < 1 || inn ? 1 : 0, bob = -Math.abs(Math.sin(ph)) * 16 * s * mv;
    for (const d of [-1, 1]) { const lift = Math.max(0, Math.sin(ph + (d > 0 ? Math.PI : 0))) * mv; put(ml, { cam, run: 0, M: mul(M(x + d * 34 * s, y - 262 * s + bob, s), [1, 0, 0, 1 - lift * .34, 0, 0]), alpha: 1 - inn, mul: [.6, .6, .6] }); }
    put(mb, { cam, run: 0, M: M(x + Math.sin(ph) * 6 * s * mv, y - 250 * s + bob, s, Math.sin(ph) * .03 * mv), alpha: 1 - inn, mul: [.6, .6, .6] }); }
  return { expo: 1.02, spec: .22, vig: .32 };
}

// ================= 4 search: a torch over the faces
let se, sh;
export function search(t) {
  se ||= mk(1240, 2100, R => {
    const vx = 620, vy = 720;
    R.fill(P([[0, 0], [1240, 0], [1240, 2100], [0, 2100]]), '#4a5674', { dir: 0, group: 'bk', maxR: 36 });
    R.fill(P([[250, 0], [990, 0], [vx + 90, vy - 90], [vx - 90, vy - 90]]), lin(0, 0, 0, 640, [0, '#c8cfda'], [1, '#8a95ac']), { dir: 90, group: 'ce', maxR: 26 });
    for (const d of [-1, 1]) { const X = v => vx + d * v; R.fill(P([[X(370), 0], [X(620), 0], [X(620), 420], [X(110), vy - 60], [X(90), vy - 90]]), lin(0, 0, 0, 660, [0, '#aab4c6'], [1, '#6b7893']), { dir: d * -48, group: 'bin' + d, maxR: 22 }); R.fill(P([[X(620), 420], [X(620), 1500], [X(120), vy + 60], [X(110), vy - 60]]), '#7f8ba4', { dir: 90, group: 'wal' + d, maxR: 22 });
      for (let i = 0; i < 4; i++) { const u = [.22, .42, .66, .92][i], x = X(lerp(118, 620, u)), y = lerp(vy - 10, 720, u), k = .3 + u; R.fill(RR(x - 17 * k, y - 34 * k, 34 * k, 68 * k, 14 * k), '#1d2740', { dir: 80, group: 'wd' + d + i, maxR: 9 }); } }
    R.fill(P([[vx - 60, vy + 60], [vx + 60, vy + 60], [vx + 260, 2100], [vx - 260, 2100]]), '#3a4560', { dir: 90, group: 'ais', maxR: 22 });
    const skin = ['#c99873', '#e2b796', '#8f5e42', '#d9a986', '#b37d59', '#e8c3a4'], hair = ['#1f1719', '#5a3a26', '#c49a5a', '#2a2022', '#8d8a8c', '#3d2a22'], cloth = ['#7a5a52', '#4f6a72', '#8a8474', '#5e5470', '#94765a', '#54705e', '#8a5560'];
    [.34, .47, .66, .95, 1.36].forEach((s, r) => {
      if (r == 3) { her(R, vx, 1290, 1.24, 0); arms(R, vx, 1290, 1.24); }
      for (const d of [-1, 1]) for (let k = 2; k >= 0; k--) {
        const x = vx + d * (98 + 78 + k * 164) * s, y = vy + 262 * s, id = r * 7 + k * 3 + (d > 0 ? 1 : 0), h = hash(id * 3.7), g = `p${r}${d}${k}`, tl = (hash(id + 9) - .5) * 14 * s, low = hash(id + 5) > .55 ? 9 * s : 0;
        if (x < -160 || x > 1400) continue;
        R.fill(RR(x - 76 * s, y - 104 * s, 152 * s, 620 * s, 34 * s), lin(x - 76 * s, 0, x + 76 * s, 0, [0, '#54688e'], [.5, '#7188b0'], [1, '#475a7e']), { dir: 90, group: g + 's', maxR: 20 });
        R.fill(c => { c.moveTo(x - 70 * s, y + 118 * s); c.quadraticCurveTo(x, y + 58 * s, x + 70 * s, y + 118 * s); c.lineTo(x + 76 * s, y + 520 * s); c.lineTo(x - 76 * s, y + 520 * s); c.closePath(); }, cloth[Math.floor(h * 6.99)], { dir: 84, group: g + 'b', maxR: 18 });
        R.fill(P([[x - 16 * s, y + 38 * s], [x + 16 * s, y + 38 * s], [x + 20 * s, y + 92 * s], [x - 20 * s, y + 92 * s]]), '#8a5f46', { dir: 90, group: g + 'n', maxR: 6 });
        const sk = skin[Math.floor(hash(id * 5.1) * 5.99)], hr = hair[Math.floor(hash(id * 8.3) * 5.99)], long = hash(id * 2.2) > .5;
        if (long) R.fill(RR(x - 50 * s + tl, y - 52 * s, 100 * s, 142 * s, 40 * s), hr, { dir: 90, group: g + 'l', maxR: 10 });
        R.fill(O(x + tl, y + low, 40 * s, 52 * s), lin(x - 40 * s, 0, x + 40 * s, 0, [0, sk], [1, '#a5714f']), { dir: 84, group: g + 'f', maxR: 12 });
        R.fill(c => { c.ellipse(x + tl, y - 10 * s + low, 45 * s, 48 * s, 0, Math.PI, 0); c.quadraticCurveTo(x + tl + 20 * s, y - 30 * s + low, x + tl, y - 28 * s + low); c.quadraticCurveTo(x + tl - 24 * s, y - 30 * s + low, x + tl - 45 * s, y - 10 * s + low); }, hr, { dir: 10, follow: 5, group: g + 'h', maxR: 9 });
        if (s > .4) { for (const q of [-1, 1]) { R.fill(P([[x + tl + q * 16 * s - 9 * s, y - 8 * s + low], [x + tl + q * 16 * s + 9 * s, y - 8 * s + low - q * 0], [x + tl + q * 16 * s + 8 * s, y - 3 * s + low], [x + tl + q * 16 * s - 8 * s, y - 3 * s + low]]), '#3a2620', { dir: 0, group: g + 'e' + q, maxR: 3 }); R.fill(P([[x + tl + q * 17 * s - 11 * s, y - 20 * s + low + q * 1.5 * s], [x + tl + q * 17 * s + 11 * s, y - 20 * s + low - q * -1.5 * s], [x + tl + q * 17 * s + 11 * s, y - 16 * s + low], [x + tl + q * 17 * s - 11 * s, y - 16 * s + low]]), '#3a2620', { dir: 0, group: g + 'w' + q, maxR: 3 }); }
          R.fill(P([[x + tl - 2 * s, y - 4 * s + low], [x + tl + 6 * s, y + 13 * s + low], [x + tl - 5 * s, y + 14 * s + low]]), '#a06a4c', { dir: 80, group: g + 'o', maxR: 4 }); R.fill(O(x + tl, y + 27 * s + low, 11 * s, 3.4 * s), '#7a3c34', { dir: 0, group: g + 'm', maxR: 3 }); }
      }
    });
  }, { R: [36, 18, 9, 4.6, 2.4], T: 12, seed: 11 });
  sh ||= mk(620, 1500, R => { const c = lin(0, 0, 620, 0, [0, '#1c2130'], [.4, '#0c0f18'], [1, '#07090f']); R.fill(c0 => { c0.moveTo(620, 260); c0.quadraticCurveTo(400, 250, 300, 380); c0.lineTo(150, 640); c0.lineTo(60, 700); c0.lineTo(96, 780); c0.lineTo(240, 750); c0.lineTo(320, 640); c0.lineTo(290, 1500); c0.lineTo(620, 1500); c0.closePath(); }, c, { dir: 80, follow: 8, group: 'b', maxR: 26 }); R.fill(O(500, 130, 118, 150), c, { dir: 80, group: 'h', maxR: 22 }); R.fill(P([[-0, 640], [96, 676], [78, 742], [-0, 716]]), '#5b6474', { dir: 20, group: 't', maxR: 9 }); }, { ox: 60, oy: 700, R: [30, 15, 7, 3], T: 8 });
  const T = t - 11.2, kx = [[0, 250, 1085], [.35, 170, 1060], [.95, 520, 990], [1.35, 860, 1040], [1.7, 690, 960], [2.0, 622, 850], [2.4, 620, 850]];
  let i = 0; while (i < kx.length - 2 && T > kx[i + 1][0]) i++; const u = ss(seg(T, kx[i][0], kx[i + 1][0])), bx = lerp(kx[i][1], kx[i + 1][1], u) + nz(t * 5, 1) * 6, by = lerp(kx[i][2], kx[i + 1][2], u) + nz(t * 5, 2) * 6;
  const cam = { x: 620, y: 1010, zoom: 1.04 + T * .02, rot: 0 }, sx = 1120 + (bx - 620) * .12, sy = 1330;
  const lt = (x, y, k) => { const d = Math.hypot(x - bx, (y - by) * .86), a = 1 - ss(seg(d, 120, 260)), b = .16 / (1 + (d / 420) ** 2); k[0] = .27 + a * 1.0 + b; k[1] = .31 + a * .92 + b; k[2] = .44 + a * .6 + b * .6; };
  put(se, { cam, light: lt });
  put(sh, { cam, run: 0, M: M(sx, sy, .92, (bx - 620) * .00012), mul: [.6, .6, .6] });
  const an = Math.atan2(by - (sy - 8), bx - (sx - 50)), dd = Math.hypot(by - sy, bx - sx);
  for (let q = 0; q < 3; q++) S((bx + sx - 50) / 2, (by + sy) / 2, an + Math.PI + (q - 1) * .0, dd, 330 - q * 90, [1, .93, .7], { type: BR, alpha: .045, hgt: 0, taper: .9, seed: q });
  flush({ cam }); return { expo: 1.05, spec: .2, vig: .4 };
}
const BR = KNIFE;

// ================= 5 passports: the brave act is a small one
let pf, pc, pp, ph;
export function passports(t) {
  pf ||= mk(1240, 2100, R => {
    R.fill(P([[0, 0], [1240, 0], [1240, 2100], [0, 2100]]), lin(0, 1000, 0, 2100, [0, '#5b6a86'], [1, '#3b4762']), { dir: { fn: (x, y) => .3 + Math.sin(x * .01) * .3 }, group: 'fl', maxR: 30, jit: .12 });
    R.fill(P([[60, 900], [1180, 900], [1180, 1120], [60, 1120]]), lin(0, 960, 0, 1120, [0, '#04060b'], [.7, '#121827'], [1, '#2a3247']), { dir: 0, group: 'gap', maxR: 18 });
    for (const x of [90, 1090]) R.fill(P([[x, 960], [x + 60, 960], [x + 66, 1230], [x - 6, 1230]]), '#98a2b4', { dir: 90, group: 'lg' + x, maxR: 12 });
  }, { T: 12, seed: 4 });
  pc ||= mk(1240, 1080, R => {
    R.fill(c => { c.moveTo(70, 0); c.lineTo(1170, 0); c.lineTo(1206, 880); c.quadraticCurveTo(1206, 930, 1150, 934); c.quadraticCurveTo(620, 976, 90, 934); c.quadraticCurveTo(34, 930, 34, 880); c.closePath(); }, rad(620, 420, 800, [0, '#7d97c4'], [.6, '#5d77a6'], [1, '#48608c']), { dir: { fn: (x, y) => 1.57 + (x - 620) * .0006 }, group: 'c', maxR: 32, jit: .07 });
    R.fill(c => { c.moveTo(34, 884); c.quadraticCurveTo(620, 968, 1206, 884); c.lineTo(1196, 1000); c.quadraticCurveTo(620, 1078, 44, 1000); c.closePath(); }, lin(0, 890, 0, 1060, [0, '#58709e'], [1, '#26344f']), { dir: 2, group: 'e', maxR: 16 });
    for (const x of [320, 620, 920]) R.line(L([[x, 0], [x + (x - 620) * .03, 900]]), '#3f5680', 9, { group: 's' + x, maxR: 5 });
    R.line(c => { c.moveTo(50, 880); c.quadraticCurveTo(620, 964, 1190, 880); }, '#a9bddf', 8, { group: 'pi', maxR: 5 });
  }, { T: 12, seed: 6 });
  pp ||= mk(420, 480, R => { [[-.13, -18, 20, '#1b2b52'], [.09, 16, 12, '#22365f'], [-.01, 0, 0, '#2a4274']].forEach(([a, dx, dy, c], i) => {
    const q = (x, y) => [210 + dx + x * Math.cos(a) - y * Math.sin(a), 240 + dy + x * Math.sin(a) + y * Math.cos(a)];
    R.fill(P([q(-128, -176), q(134, -176), q(134, 182), q(-128, 182)]), '#e9dfc8', { dir: 90, group: 'pg' + i, maxR: 5 }); R.fill(P([q(-130, -180), q(128, -180), q(128, 176), q(-130, 176)]), c, { dir: 86, group: 'cv' + i, maxR: 18, jit: .1 });
    if (i == 2) { R.fill(c0 => { c0.arc(...q(0, -20), 52, 0, 7); c0.arc(...q(0, -20), 38, 0, 7, true); }, '#e0ac48', { dir: { radial: q(0, -20), off: 90 }, group: 'em', maxR: 6 }); R.fill(O(...q(0, -20), 17), '#e0ac48', { type: DAB, group: 'em2', maxR: 8 }); R.fill(P([q(-80, -138), q(80, -138), q(80, -120), q(-80, -120)]), '#e0ac48', { dir: 0, group: 'tt', maxR: 6 }); R.fill(P([q(-56, 96), q(56, 96), q(56, 110), q(-56, 110)]), '#c99a40', { dir: 0, group: 'tt2', maxR: 5 }); } }); }, { ox: 210, oy: 240, R: [22, 11, 5.5, 2.8], T: 10 });
  // right hand from above, fingers up; origin at the fingertips
  ph ||= mk(460, 1300, R => { const sk = '#b67c56', hi = '#d29a70', lo = '#85523a';
    R.fill(P([[128, 700], [352, 700], [398, 1300], [92, 1300]]), lin(92, 0, 398, 0, [0, '#16244a'], [.4, '#34508c'], [1, '#15203f']), { dir: 88, group: 'sl', maxR: 22 });
    R.fill(P([[150, 560], [326, 560], [342, 720], [136, 720]]), lin(140, 0, 340, 0, [0, lo], [.45, hi], [1, lo]), { dir: 90, group: 'wr', maxR: 14 });
    R.fill(P([[118, 690], [360, 690], [366, 748], [112, 748]]), '#263d70', { dir: 0, group: 'cu', maxR: 9 }); R.fill(P([[116, 716], [362, 716], [364, 728], [114, 728]]), '#e2ae4a', { dir: 0, group: 'cb', maxR: 5 });
    R.fill(c => { c.moveTo(112, 470); c.bezierCurveTo(60, 430, 20, 360, 14, 300); c.bezierCurveTo(14, 262, 50, 256, 66, 290); c.bezierCurveTo(84, 340, 116, 366, 150, 380); c.lineTo(170, 500); c.closePath(); }, lin(14, 0, 170, 0, [0, hi], [1, sk]), { dir: 55, follow: 6, group: 'th', maxR: 12 });
    R.fill(c => { c.moveTo(108, 330); c.quadraticCurveTo(230, 280, 366, 340); c.bezierCurveTo(376, 440, 344, 520, 328, 580); c.lineTo(148, 580); c.bezierCurveTo(120, 500, 100, 420, 108, 330); c.closePath(); }, lin(108, 0, 366, 0, [0, sk], [.35, hi], [1, lo]), { dir: 84, group: 'pm', maxR: 16 });
    [[112, 92, 60, -.05], [174, 40, 62, -.01], [238, 56, 60, .03], [300, 122, 54, .09]].forEach(([x, y, w, a], i) => { const q = (u, v) => [x + w / 2 + u * Math.cos(a) - v * Math.sin(a), y + v * Math.cos(a) + u * Math.sin(a)], b = 356 - y;
      R.fill(c => { c.moveTo(...q(-w / 2, b)); c.lineTo(...q(-w * .44, 26)); c.quadraticCurveTo(...q(0, -22), ...q(w * .44, 26)); c.lineTo(...q(w / 2, b)); c.closePath(); }, c => { const g = c.createLinearGradient(...q(-w / 2, 0), ...q(w / 2, 0)); g.addColorStop(0, sk); g.addColorStop(.4, hi); g.addColorStop(1, lo); return g; }, { dir: 90 + a * 57, group: 'fi' + i, maxR: 10 });
      R.fill(O(...q(0, 22), w * .25, 17, a), '#e5b094', { dir: 90, group: 'na' + i, maxR: 5 }); R.fill(P([q(-w * .32, b * .46), q(w * .32, b * .46), q(w * .3, b * .46 + 6), q(-w * .3, b * .46 + 6)]), '#96603f', { dir: 0, group: 'kn' + i, maxR: 3 }); });
    for (let i = 0; i < 4; i++) R.fill(O(146 + i * 62, 356 + (i == 3 ? 14 : 0), 17, 11), '#c08760', { dir: 0, group: 'pm', maxR: 6 });
  }, { ox: 210, oy: 60, R: [22, 11, 5.5, 2.6], T: 10, seed: 9 });
  const T = seg(t, 13.6, 16.4), cam = { x: 620, y: lerp(1085, 1030, T), zoom: lerp(1.04, 1.2, ss(T)), rot: lerp(-.02, .012, T) };
  const sx = lerp(-700, 1900, seg(t, 15.15, 16.1)), base = lamp(600, 1130, 760, 1.0, [.3, .33, .44], [1.0, .86, .62]);
  const lt = over(base, (x, y, k) => { base(x, y, k); const d = Math.abs(x + (y - 1000) * .25 - sx), a = 1 - .72 * (1 - ss(seg(d, 240, 420))); k[0] *= a; k[1] *= a; k[2] *= lerp(1, a, .85); });
  put(pf, { cam, light: lt });
  const slide = (at, x0, sx0, a0) => { const q = t - at; if (q < -.75 || q > 1.0) return; const come = eo(seg(q, -.75, -.15)), push = eio(seg(q, -.1, .3)), back = ei(seg(q, .42, 1.0)); const y = 1900 - come * 640 - push * 385, hy = y + back * 1000;
    put(pp, { cam, light: lt, M: M(x0, y, .92, a0 * (1 - push)) }); put(ph, { cam, light: lt, M: M(x0 + sx0 * 14 + back * sx0 * 120, hy - 20, 1.0, a0 * .5 + sx0 * .1 + back * sx0 * .1, sx0) }); };
  slide(TL.slides[0], 730, 1, .12); slide(TL.slides[1], 470, -1, -.1);
  const pt = t - TL.cushion, pr = pt > 0 ? Math.exp(-pt * 9) * Math.cos(pt * 20) : 0;
  put(pc, { cam, light: lt, M: mul(M(0, 0), [1, 0, 0, 1 + .012 * pr * (pt > 0 ? -1 : 0), 0, 0]) });
  if (pt > -.5) { const a = eo(seg(pt, -.5, -.12)), dn = ei(seg(pt, -.12, 0)); put(ph, { cam, light: lt, M: M(760 + (1 - a) * 240, 700 + (1 - a) * 1100 + dn * 26, 1.06 - dn * .06, -.16 + (1 - a) * .2) }); }
  return { expo: 1.05, spec: .22, vig: .34 };
}
