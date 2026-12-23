// Shots 6-9: night, door, empty door, city; and the title.
import { over, E, W, H, mk, put, S, flush, lamp, P, L, O, RR, lin, rad, M, mul, clamp, lerp, seg, ss, eo, ei, eio, hash, nz, KNIFE, DAB, LINE, hex } from './lib.js';
import { cake, flame, her } from './sets1.js';
let TL; export const setTL = t => { TL = t; };

// ================= 6 night: windows out, then three flashes
let ng; const WIN = [];
for (let i = 0; i < 17; i++) WIN.push([372 + i * 66, 850, 15, 22]); for (let i = 0; i < 5; i++) WIN.push([420 + i * 58, 716, 13, 17]);
export function night(t) {
  ng ||= mk(1500, 2100, R => {
    R.fill(P([[0, 0], [1500, 0], [1500, 1290], [0, 1290]]), lin(0, 0, 0, 1290, [0, '#121c38'], [.6, '#22325a'], [1, '#4a5680']), { dir: { fn: (x, y) => .1 + Math.sin(x * .004 - y * .003) * .5 }, group: 'sky', maxR: 40, jit: .1 });
    for (let i = 0; i < 26; i++) R.fill(O(hash(i) * 1500, 40 + hash(i + 40) * 520, 3 + hash(i + 80) * 3.5), '#dfe6f4', { type: DAB, group: 'st' + i, maxR: 4 });
    R.fill(P([[0, 1290], [1500, 1290], [1500, 2100], [0, 2100]]), lin(0, 1290, 0, 2100, [0, '#3b4668'], [.3, '#283250'], [1, '#161d33']), { dir: 0, group: 'gr', maxR: 38, aj: .2, jit: .1 });
    for (let i = 0; i < 12; i++) R.fill(P([[i * 130 + 20, 1272], [i * 130 + 44, 1272], [i * 130 + 44, 1282], [i * 130 + 20, 1282]]), i % 3 ? '#7f8cb0' : '#e6b070', { dir: 0, group: 'hl' + i, maxR: 4 });
    for (const x of [330, 1010, 1120]) { R.fill(P([[x - 9, 1000], [x + 9, 1000], [x + 9, 1250], [x - 9, 1250]]), '#4a5674', { dir: 90, group: 'g' + x, maxR: 6 }); for (const q of [-28, 26]) R.fill(O(x + q, 1262, 27, 31), '#0d1220', { dir: 40, group: 'gw' + x + q, maxR: 9 }); }
    // the aircraft: nose left, upper deck, running out of frame
    R.fill(c => { c.moveTo(118, 905); c.bezierCurveTo(140, 830, 200, 780, 262, 738); c.bezierCurveTo(300, 690, 350, 652, 430, 650); c.lineTo(700, 654); c.bezierCurveTo(800, 660, 850, 742, 960, 752); c.lineTo(1500, 752); c.lineTo(1500, 1010); c.bezierCurveTo(1100, 1040, 600, 1040, 330, 1016); c.bezierCurveTo(200, 1000, 110, 970, 118, 905); c.closePath(); },
      lin(0, 650, 0, 1035, [0, '#b4c0d8'], [.3, '#8f9dbc'], [.68, '#5c6a8c'], [1, '#2b3550']), { dir: 1, group: 'body', maxR: 24, jit: .06 });
    R.fill(P([[252, 752], [312, 700], [352, 700], [348, 742], [268, 768]]), '#121a2e', { dir: -30, group: 'cw', maxR: 9 });
    R.fill(RR(296, 790, 46, 128, 16), '#4c5a7c', { dir: 90, group: 'd1', maxR: 7 }); R.fill(RR(304, 798, 30, 112, 11), '#7483a4', { dir: 90, group: 'd1i', maxR: 8 });
    for (const [i, [x, y, w, h]] of WIN.entries()) { R.fill(RR(x - w - 5, y - h - 5, w * 2 + 10, h * 2 + 10, 13), '#aab6cf', { dir: 90, group: 'wf' + i, maxR: 5 }); R.fill(RR(x - w, y - h, w * 2, h * 2, 11), '#141c30', { dir: 80, group: 'wi' + i, maxR: 8 }); }
    R.fill(P([[820, 962], [980, 940], [1500, 1062], [1500, 1096], [1100, 1034]]), lin(0, 940, 0, 1090, [0, '#8593b2'], [1, '#3c4866']), { dir: 12, group: 'wg', maxR: 14 });
    R.fill(c => { c.moveTo(1010, 1092); c.quadraticCurveTo(1012, 1050, 1060, 1048); c.lineTo(1290, 1062); c.lineTo(1290, 1128); c.lineTo(1060, 1146); c.quadraticCurveTo(1012, 1140, 1010, 1092); c.closePath(); }, lin(0, 1048, 0, 1146, [0, '#9aa8c4'], [1, '#36425e']), { dir: 2, group: 'en', maxR: 12 }); R.fill(O(1022, 1096, 15, 42), '#0f1626', { dir: 90, group: 'eni', maxR: 8 });
    R.tint(O(760, 1306, 640, 22), 'rgba(8,12,24,.6)');
  }, { R: [40, 20, 10, 5, 2.5], T: 11, seed: 12 });
  const T = seg(t, 16.4, 19.2), h = TL.hits, cam = { x: lerp(640, 760, ss(T)), y: lerp(1010, 960, T), zoom: lerp(1.04, 1.22, ss(T)), rot: 0 };
  const FL = [[h.shot1, 6, 1], [h.shot2, 11, .85], [h.shot3, 8, 1]], fI = FL.map(([a, , k]) => t < a ? 0 : k * Math.exp(-(t - a) / .13)), dark = ss(seg(t, h.out0, h.out1 + .1));
  put(ng, { cam, light: (x, y, k) => { const a = lerp(.86, .52, dark); k[0] = a * .92; k[1] = a * .96; k[2] = a * 1.08; if (y > 680) for (let j = 0; j < 3; j++) if (fI[j] > .02) { const wx = WIN[FL[j][1]][0], d = ((x - wx) / 330) ** 2 + ((y - 880) / 300) ** 2, q = fI[j] * .75 / (1 + d * d); k[0] += q; k[1] += q * .86; k[2] += q * .6; } } });
  WIN.forEach(([x, y, w, hh], i) => { const off = lerp(h.out1, h.out0, clamp((x - 372) / 1060)), on = t < off ? 1 - (off - t < .07 ? .4 : 0) : 0; let f = 0; for (let j = 0; j < 3; j++) { const n = Math.abs(i - FL[j][1]); if (i < 17 && n < 3) f = Math.max(f, fI[j] * [1, .75, .35][n]); }
    const v = Math.max(on, f); if (v < .03) return; const c = f > on ? [1, .86, .5] : [1, .78, .36], c2 = f > on ? [1, .97, .8] : [1, .9, .6];
    S(x, y, Math.PI / 2, hh * 1.9, w * 1.8, c, { c2, alpha: clamp(v * (f > on ? 1.7 : 1)), seed: i + 1, skew: .1 });
    for (let q = 0; q < 6; q++) { const yy = 1330 + q * 30 + hash(i * 7 + q) * 14, a = clamp(v) * (.55 - q * .08); if (i < 17 && a > .03) S(x + (hash(i * 3 + q) - .5) * 26, yy, 0, 44 + hash(q + i) * 26, 8, c, { alpha: a, seed: i * 9 + q, hgt: .7 }); } });
  flush({ cam }); return { expo: 1.06, spec: .22, vig: .3 };
}

// ================= 7, 8 the door
let dr, hr, ha, si;
function doorSet() {
  dr ||= mk(1400, 2200, R => {
    R.fill(P([[0, 0], [1400, 0], [1400, 1330], [0, 1330]]), lin(0, 900, 0, 1330, [0, '#24345c'], [1, '#56638c']), { dir: 4, group: 'sky', maxR: 36 });
    R.fill(P([[0, 1330], [1400, 1330], [1400, 2200], [0, 2200]]), lin(0, 1330, 0, 2200, [0, '#66718f'], [.3, '#4a5676'], [1, '#2b3550']), { dir: 0, group: 'gr', maxR: 36, aj: .2, jit: .1 });
    R.fill(c => { c.moveTo(0, 0); c.lineTo(1400, 0); c.lineTo(1400, 1130); c.quadraticCurveTo(700, 1230, 0, 1130); c.closePath(); }, lin(0, 0, 0, 1210, [0, '#93a1be'], [.5, '#bcc7da'], [.82, '#8592b0'], [1, '#3f4b68']), { dir: 1, group: 'fus', maxR: 34, jit: .06 });
    for (const x of [60, 960, 1110, 1260]) { R.fill(RR(x - 38, 690, 76, 104, 30), '#76849f', { dir: 90, group: 'wo' + x, maxR: 7 }); R.fill(RR(x - 27, 702, 54, 80, 22), '#1a233b', { dir: 70, group: 'wi' + x, maxR: 10 }); }
    R.fill(RR(196, 590, 214, 474, 44), lin(196, 0, 410, 0, [0, '#8290ae'], [1, '#c2cce0']), { dir: 90, group: 'pan', maxR: 16 }); R.fill(RR(276, 690, 54, 76, 22), '#1a233b', { dir: 70, group: 'panw', maxR: 9 });
    R.fill(RR(412, 556, 306, 520, 50), '#56648a', { dir: 90, group: 'df', maxR: 9 });
    R.fill(RR(436, 580, 258, 496, 34), rad(560, 800, 330, [0, '#ffeab4'], [.55, '#ffc961'], [1, '#d98f34']), { dir: 88, group: 'door', maxR: 18 });
    // slide
    R.fill(P([[430, 1064], [704, 1064], [1250, 1540], [968, 1596]]), lin(430, 1064, 1100, 1570, [0, '#e6d8a4'], [1, '#a79a72']), { dir: 40, group: 'sl', maxR: 18 });
    for (let i = 1; i < 6; i++) { const u = i / 6; R.line(L([[lerp(446, 976, u), lerp(1066, 1592, u)], [lerp(700, 1244, u), lerp(1066, 1538, u)]]), '#8f8462', 7, { group: 'sr' + i, maxR: 4 }); }
    R.line(L([[430, 1070], [966, 1600]]), '#c4b684', 46, { group: 'tb', maxR: 14 }); R.line(L([[704, 1064], [1252, 1540]]), '#f4e8bc', 42, { group: 'tb2', maxR: 14 });
    R.tint(O(1120, 1612, 260, 22), 'rgba(16,20,38,.5)');
  }, { R: [38, 19, 9.5, 4.8, 2.6], T: 12, seed: 14 });
  hr ||= mk(300, 480, R => { her(R, 140, 470, 1.0, .9); R.fill(P([[96, 142], [108, 134], [112, 240], [98, 248], [90, 200]]), '#1b2b54', { dir: 88, group: 'a1', maxR: 6 }); R.fill(O(103, 254, 8, 11), '#a8714e', { group: 'ah', maxR: 4 }); }, { ox: 140, oy: 470, R: [16, 8, 4, 2.2], T: 9, scale: 1.4 });
  ha ||= mk(190, 70, R => { R.fill(P([[8, 20], [84, 18], [140, 26], [140, 44], [84, 48], [10, 48]]), lin(0, 18, 0, 48, [0, '#3f5e9c'], [1, '#1d2f5c']), { dir: 4, group: 'a', maxR: 7 }); R.fill(P([[138, 26], [166, 24], [184, 32], [180, 42], [138, 44]]), '#b67c56', { dir: 4, group: 'h', maxR: 5 }); }, { ox: 14, oy: 34, R: [12, 6, 3, 2], T: 9, scale: 1.5 });
  // people on the slide, seated, facing right (origin at the seat)
  si ||= [['#c9973f', '#5a3d2c', '#c99873', '#201619', .72, 0], ['#b9583f', '#4d3a52', '#a8714e', '#1a1418', 1, 1], ['#5f8a86', '#3c4660', '#dcb08c', '#6a4630', 1.06, 0], ['#d9b04a', '#6a4a58', '#8f5e42', '#1a1418', .66, 1]].map(([top, bot, sk, hair, s, long], n) => ({ s, ...mk(330, 320, R => {
    R.fill(P([[120, 210], [214, 196], [222, 226], [132, 250]]), bot, { dir: -8, group: 'th', maxR: 10 }); R.fill(P([[196, 198], [222, 200], [296, 236], [288, 260], [206, 228]]), bot, { dir: 24, group: 'sh', maxR: 9 }); R.fill(P([[284, 232], [306, 214], [318, 224], [300, 264], [284, 262]]), '#1b2030', { dir: 110, group: 'ft', maxR: 6 });
    R.fill(c => { c.moveTo(78, 128); c.quadraticCurveTo(112, 96, 146, 120); c.lineTo(164, 240); c.quadraticCurveTo(130, 258, 104, 246); c.closePath(); }, lin(78, 0, 164, 0, [0, top], [1, top]), { dir: 80, group: 'to', maxR: 12 }); R.tint(P([[78, 100], [104, 100], [122, 250], [90, 250]]), 'rgba(20,16,30,.3)');
    if (long) R.fill(P([[70, 50], [104, 44], [98, 140], [72, 150], [60, 100]]), hair, { dir: 95, group: 'hl', maxR: 8 });
    R.fill(O(116, 74, 27, 33), sk, { dir: 80, group: 'f', maxR: 9 }); R.fill(c => { c.ellipse(108, 66, 34, 32, 0, 2.5, 5.9); c.quadraticCurveTo(112, 56, 104, 82); c.closePath(); }, hair, { dir: 20, group: 'h', maxR: 7 });
    R.fill(O(134, 72, 3.4, 2.4), '#2a1a18', { group: 'e', maxR: 2 }); R.fill(P([[142, 76], [148, 84], [140, 86]]), sk, { group: 'n', maxR: 3 });
    R.fill(P([[116, 124], [138, 122], [214, 96], [220, 112], [140, 154]]), top, { dir: -20, group: 'ar', maxR: 7 }); R.fill(O(224, 101, 11, 9), sk, { group: 'ha', maxR: 4 });
  }, { ox: 140, oy: 246, R: [16, 8, 4, 2.2], T: 9, scale: 1.3, seed: 20 + n }) }));
}
const nightAmb = [.2, .25, .38];
function doorLight(I) { const lt = lamp(565, 850, 420, 1.12 * I, nightAmb); return over(lt, (x, y, k) => { lt(x, y, k); if (x > 434 && x < 696 && y > 578 && y < 1062) { k[0] = .1 + .95 * I; k[1] = .1 + .93 * I; k[2] = .13 + .85 * I; } }); }
export function door(t) {
  doorSet(); const T = seg(t, 19.2, 22.4), cam = { x: lerp(690, 660, ss(T)), y: lerp(1110, 1060, ss(T)), zoom: lerp(1.0, 1.12, ss(T)), rot: 0 }, lt = doorLight(1 + nz(t * 3, 4) * .03);
  put(dr, { cam, light: lt });
  let reach = 0; TL.people.forEach(a => { reach = Math.max(reach, Math.exp(-(((t - a - .02) / .2) ** 2))); });
  const hx = 508 + reach * 12, sway = reach * .045; put(hr, { cam, run: 0, light: (x, y, k) => { lt(x, y, k); const q = clamp((x - hx + 30) / 60); for (let j = 0; j < 3; j++) k[j] = lerp(.62, 1.08, q) * [1.05, 1, .92][j]; }, M: M(hx, 1068, .98, sway) });
  const arm = () => put(ha, { cam, run: 0, mul: [1, 1, 1], M: M(hx + 34 + reach * 8, 1068 - 312, 1.0, lerp(.75, .12, reach)) });
  let drawn = false;
  TL.people.forEach((a, i) => { const q = t - a; if (q < -.42 || q > 1.3) return; const p = si[i], s = p.s, up = ss(seg(q, -.42, -.05)), u = Math.pow(seg(q, .02, .95), 1.55), ex = Math.max(0, q - .95);
    const x = lerp(690, 606, up) * (q < 0 ? 1 : 0) + (q < 0 ? 0 : lerp(606, 1116, u) + ex * 760), y = q < 0 ? 1056 : lerp(1056, 1540, u) + ss(seg(ex, 0, .2)) * 14, r = q < 0 ? -.1 : lerp(-.1, .62, ss(seg(q, 0, .3))) * (1 - ss(seg(ex, 0, .22)));
    put(p, { cam, run: 0, grey: .55, t, reveal: a + .12, revDur: .35, noUnder: true, M: M(x, y, s * 1.02, r), light: (X, Y, k) => { const g = ss(seg(q, .1, .5)); k[0] = lerp(1.0, 1.22, g); k[1] = lerp(1.04, 1.02, g); k[2] = lerp(1.2, .72, g); } });
    if (q > .1) for (let j = 0; j < 7; j++) { const uu = u - j * .045; if (uu < .02 || ex > .3) continue; S(lerp(606, 1116, uu) - 26 - j * 5, lerp(1056, 1540, uu) + 8 + (hash(i * 9 + j) - .5) * 40, .74, 46, 9, [1, .74, .28], { alpha: .5 * (1 - j / 7), seed: i * 11 + j }); } });
  flush({ cam }); arm();
  return { expo: 1.05, spec: .22, vig: .32 };
}
export function empty(t) {
  doorSet(); const T = seg(t, 22.4, 24.8), cam = { x: 575, y: lerp(905, 880, T), zoom: lerp(1.5, 1.86, ss(T)), rot: 0 }, I = lerp(.92, .2, ss(seg(t, 22.4, 24.7)));
  put(dr, { cam, light: doorLight(I) });
  // her scarf, caught on the sill
  const N = 13, w = t * 5.2; for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) { const u = i / (N - 1), wob = Math.sin(w - u * 6.5) * 44 * u + Math.sin(w * .6 - u * 3) * 18 * u, x = 612 + r * 13 + u * 84 + wob * .4, y = 1062 + u * 172 - Math.abs(wob) * .45 + r * 5 * u, k = .6 + .5 * I;
    S(x, y, 1.12 + Math.cos(w - u * 6.5) * .8 * u, 30, 17, [1 * k, (.62 + r * .06) * k, .16 * k], { c2: [1 * k, .8 * k, .34 * k], seed: r * 20 + i, hgt: 1.1 }); }
  flush({ cam }); return { expo: 1.03, spec: .22, vig: lerp(.34, .55, T) };
}

// ================= 9 the city
let ct, sl, ti; const CW = [], HOME = [742, 1486, 46, 58];
export function city(t) {
  ct ||= mk(1500, 2400, R => {
    R.fill(P([[0, 0], [1500, 0], [1500, 1160], [0, 1160]]), lin(0, 0, 0, 1130, [0, '#18244a'], [.38, '#37427a'], [.66, '#7a6494'], [.86, '#d98a78'], [1, '#f6b674']), { dir: { fn: (x, y) => -.06 + Math.sin(x * .003 + y * .005) * .3 }, group: 'sky', maxR: 42, jit: .08 });
    [[80, 780, 520, 20], [820, 860, 560, 22], [420, 960, 640, 18]].forEach(([x, y, w, h], i) => R.tint(O(x + w / 2, y, w / 2, h), i % 2 ? 'rgba(250,170,120,.55)' : 'rgba(210,130,140,.5)'));
    const cols = [['#8d7a9a', '#a08aa0'], ['#6f6a92', '#857a9c'], ['#5a5f8a', '#7a6e8e', '#655a7e'], ['#4a5480', '#6a5f7c', '#54496a'], ['#3d4a72', '#5c5270', '#46405e'], ['#303c62', '#4a4460', '#3a3652'], ['#26304f', '#3c3850', '#2e2c44']];
    let n = 0; for (let r = 0; r < 7; r++) { const y0 = 1118 + r * r * 15 + r * 52, bw = 58 + r * 19, bh = 90 + r * 34; let x = -30 - hash(r) * 40;
      while (x < 1500) { const w = bw * (.75 + hash(++n) * .7), h = bh * (.6 + hash(n + 300) * .95), home = r == 3 && x < HOME[0] - 40 && x + w > HOME[0] - 40, xx = home ? HOME[0] - 100 : x, ww = home ? 200 : w, hh = home ? 250 : h, top = home ? 1386 : r > 3 && xx < HOME[0] + 100 && xx + ww > HOME[0] - 100 ? Math.max(y0 - hh, 1606) : y0 - hh, c = cols[r][n % cols[r].length], g = 'b' + n;
        R.fill(P([[xx, top], [xx + ww, top], [xx + ww, 2400], [xx, 2400]]), lin(xx, 0, xx + ww, 0, [0, c], [.72, c], [1, '#1d2440']), { dir: 90, group: g, maxR: 10 + r * 3, jit: .1 });
        R.fill(P([[xx - 3, top - 5 - r], [xx + ww + 3, top - 5 - r], [xx + ww + 3, top + 3], [xx - 3, top + 3]]), '#c58a86', { dir: 0, group: g + 'p', maxR: 5 });
        if (hash(n + 77) > .6 && !home) { const tx = xx + ww * .3; R.fill(P([[tx, top - 20 - r * 4], [tx + 14 + r * 4, top - 20 - r * 4], [tx + 14 + r * 4, top - 5], [tx, top - 5]]), '#2a3152', { dir: 90, group: g + 't', maxR: 6 }); }
        const s = 7 + r * 2.6, gx = s * 2.1, gy = s * 2.7, lim = y0 + 60 + r * 40; if (home) { R.fill(P([[HOME[0] - 62, HOME[1] - 74], [HOME[0] + 62, HOME[1] - 74], [HOME[0] + 62, HOME[1] + 74], [HOME[0] - 62, HOME[1] + 74]]), '#a98f94', { dir: 90, group: 'hf', maxR: 6 }); R.fill(P([[HOME[0] - 50, HOME[1] - 62], [HOME[0] + 50, HOME[1] - 62], [HOME[0] + 50, HOME[1] + 62], [HOME[0] - 50, HOME[1] + 62]]), '#ffc75e', { dir: 80, group: 'hw', maxR: 10 });
          for (const [px, ps, pc] of [[-14, 1, '#3a2230'], [16, .84, '#4c2a24']]) { const X = HOME[0] + px, Y = HOME[1] + 62; R.fill(c0 => { c0.moveTo(X - 22 * ps, Y); c0.lineTo(X - 20 * ps, Y - 52 * ps); c0.quadraticCurveTo(X, Y - 74 * ps, X + 20 * ps, Y - 52 * ps); c0.lineTo(X + 22 * ps, Y); c0.closePath(); }, pc, { dir: 88, group: 'hp', maxR: 5 }); R.fill(O(X + (px < 0 ? 6 : -5), Y - 84 * ps, 13 * ps, 16 * ps), pc, { group: 'hp', maxR: 5 }); }
          R.fill(P([[HOME[0] - 28, HOME[1] + 16], [HOME[0] + 34, HOME[1] + 8], [HOME[0] + 36, HOME[1] + 20], [HOME[0] - 26, HOME[1] + 28]]), '#3a2230', { dir: -8, group: 'hp', maxR: 5 }); }
        else for (let yy = top + s * 1.8; yy < Math.min(lim, 2300); yy += gy) for (let q = xx + s * 1.2; q < xx + ww - s * 1.6; q += gx) { const id = q * 3.1 + yy * 7.7; if (hash(id) > .62) continue; if (Math.abs(q - HOME[0]) < 118 && Math.abs(yy - 1510) < 140) continue; R.fill(P([[q, yy], [q + s, yy], [q + s, yy + s * 1.35], [q, yy + s * 1.35]]), '#1b2240', { dir: 90, group: 'cw' + CW.length, maxR: 5 }); CW.push([q + s / 2, yy + s * .68, s, hash(id + 5), r]); }
        x = home ? HOME[0] + 103 : x + w + 3 + hash(n + 9) * 6; } }
  }, { R: [42, 21, 10.5, 5, 2.4], T: 12, seed: 17 });
  sl ||= mk(1240, 1000, R => { R.fill(P([[0, 430], [1240, 430], [1240, 520], [0, 520]]), lin(0, 430, 0, 520, [0, '#a87858'], [1, '#6e4a3a']), { dir: 0, group: 's', maxR: 16 }); R.fill(P([[0, 520], [1240, 520], [1240, 1000], [0, 1000]]), '#4c3634', { dir: 2, group: 'f', maxR: 26 }); R.tint(O(620, 462, 200, 20), 'rgba(40,20,24,.5)'); cake(R, 620, 446, .82, 'z'); }, { ox: 620, oy: 446, T: 12, seed: 19 });
  ti ||= mk(1080, 460, R => { const f = '700 208px "EB Garamond"', c = lin(0, 40, 0, 440, [0, '#fff3cf'], [.5, '#ffd98a'], [1, '#f6b552']); R.text('NEERJA', 540, 190, f, c, { dir: 82, maxR: 9 }); R.text('BHANOT', 540, 396, f, c, { dir: 82, maxR: 9 }); }, { R: [9, 5, 3, 2], T: 8, scale: 1.3, seed: 23, app: (x, y) => (x / 1080) * .55 + (y > 215 ? .3 : 0) });
  const k = eio(seg(t, 24.9, 27.5)), cam = { x: lerp(HOME[0], 750, k), y: lerp(HOME[1] - 6, 1190, k), zoom: Math.exp(lerp(Math.log(5.2), Math.log(1.02), k)), rot: 0 }, sat = seg(t, 25, 28.4);
  put(ct, { cam, light: (x, y, q) => { const d = clamp((y - 1100) / 1000), a = lerp(.62, .82, sat), dd = Math.hypot(x - HOME[0], y - HOME[1]), w = .55 / (1 + (dd / 90) ** 2); q[0] = a * 1.02 + w * 1.1; q[1] = a * .96 + w * .8; q[2] = a + w * .3; if (y < 1090) q[0] = q[1] = q[2] = lerp(.74, .98, sat); if (Math.abs(x - HOME[0]) < 51 && Math.abs(y - HOME[1]) < 63) { q[0] = 1.02; q[1] = 1; q[2] = .95; } } });
  for (let i = 0; i < CW.length; i++) { const [x, y, s, h, r] = CW[i], on = 25.1 + Math.pow(Math.hypot(x - HOME[0], (y - HOME[1]) * 1.2) / 900, .8) * 2.0 + h * .55; if (t < on) continue; const a = seg(t, on, on + .12), pop = 1 + .5 * Math.exp(-(t - on) * 9), w = h > .75 ? [1, .9, .66] : h > .3 ? [1, .76, .33] : [1, .62, .24];
    S(x, y, 0, s * 4.2, s * 4.2, w, { type: DAB, alpha: .09 * a, hgt: 0, seed: i }); S(x, y, Math.PI / 2, s * 1.4 * pop, s * 1.02 * pop, w, { c2: [1, .93, .7], alpha: a, seed: i + 1, skew: .1 }); }
  flush({ cam });
  if (t > TL.hits.title) put(ti, { M: M(0, 190), noUnder: true, t, appear: TL.hits.title, appDur: .12, run: .3 });
  const up = ss(seg(t, 26.7, 27.5)); if (up > 0) { const I = ss(seg(t, TL.hits.relight, TL.hits.relight + .3)), fl = 1 + nz(t * 6, 5) * .07, Y = lerp(2560, 1690, up), wick = Y - 324 * .82, lt = lamp(540, wick - 30, 330, 1.15 * I * fl, [.3, .33, .46]);
    put(sl, { M: M(540, Y), light: lt }); flame(541, wick + 2, t, I * (1 + .5 * Math.exp(-(t - TL.hits.relight) * 5) * (I > 0 ? 1 : 0)), .86); flush({}); }
  return { expo: 1.05, sat: 1.06, spec: .22, vig: .26 };
}
