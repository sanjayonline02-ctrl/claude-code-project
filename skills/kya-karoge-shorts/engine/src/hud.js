// everything drawn over the 3D picture: hook title, choice sticker, meter, share strip, speaker captions, end card.
// SAFE AREA (1080x1920): x 70..910, y 340..1400. Outside it the Shorts / Reels buttons and title cover the picture.
import {clamp, prog, ease} from './anim.js';
const Y = '#ffcf33', INK = '#0d0b14', CREAM = '#faf6ec', RED = '#ff3b30', GREEN = '#3ddc84';
const font = (g, px, w = 900) => { g.font = `${w} ${px}px N, sans-serif`; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function text(g, s, x, y, {px = 56, fill = '#fff', stroke = 14, w = 900, align = 'left', color = INK} = {}) {
  font(g, px, w); g.textAlign = align; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  if (stroke) { g.strokeStyle = color; g.lineWidth = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); return g.measureText(s).width;
}
const popAt = (g, x, y, k, f) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); f(); g.restore(); };

/** HOOK: lines = [[text, yellow?], ...] on screen from frame 0; shrinks into the sticker at t1 */
export function title(g, t, {lines, t1, y = 440, px = 104}) {
  const k = prog(t, t1, t1 + .28, ease.in); if (k >= 1) return;
  g.save(); g.globalAlpha = 1 - k * .8; g.translate(490 - k * 260, y - k * 40); g.scale(1 - k * .68, 1 - k * .68);
  const pulse = 1 + .025 * Math.sin(t * 9); let yy = 0;
  for (const [s, hot] of lines) { const p = hot ? px * 1.14 : px; g.save(); g.translate(0, yy); if (hot) g.scale(pulse, pulse); text(g, s, 0, 0, {px: p, fill: hot ? Y : '#fff', stroke: 24, align: 'center'}); g.restore(); yy += p * 1.02; }
  g.restore();
}
/** CHOICE STICKER: lines = [[{s, out}...]...]; out = time when that word is struck out; stamp {t, s, ok} */
export function sticker(g, t, {t0, lines, stamp, x = 70, y = 345}) {
  const k = clamp((t - t0) / .25); if (k <= 0) return; const px = 42, lh = 52, sp = 11; font(g, px);
  const W = Math.max(...lines.map((l) => l.reduce((a, w) => a + g.measureText(w.s).width + sp, -sp))) + 40, H = lines.length * lh + 26;
  popAt(g, x, y, ease.back(k), () => {
    g.fillStyle = INK; rr(g, x - 5, y - 5, W + 10, H + 14, 18); g.fill(); g.fillStyle = CREAM; rr(g, x, y, W, H, 13); g.fill();
    lines.forEach((l, i) => { let xx = x + 20; const yy = y + 48 + i * lh; for (const w of l) { const o = w.out != null ? clamp((t - w.out) / .18) : 0, ok = w.ok != null && t >= w.ok; font(g, px); const ww = g.measureText(w.s).width;
      text(g, w.s, xx, yy, {px, fill: o > .5 ? '#a9a49a' : ok ? '#0c9a4b' : INK, stroke: 0}); if (o > 0) { g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(xx - 4, yy - 13); g.lineTo(xx - 4 + (ww + 8) * o, yy - 16); g.stroke(); } xx += ww + sp; } });
  });
  if (stamp && t >= stamp.t) { const kk = clamp((t - stamp.t) / .22), yy = y + H + 20; font(g, 40); const w = g.measureText(stamp.s).width + 40; popAt(g, x, yy, ease.back(kk), () => { g.fillStyle = INK; rr(g, x - 5, yy - 5, w + 10, 72, 16); g.fill(); g.fillStyle = stamp.ok ? GREEN : RED; rr(g, x, yy, w, 60, 11); g.fill(); text(g, stamp.s, x + 20, yy + 44, {px: 40, fill: INK, stroke: 0}); }); }
  return y + H;
}
/** METER: a number that moves toward the danger. steps = [[time, 'value', hot?], ...] */
export function meter(g, t, {t0, t1 = 1e9, label, steps, x = 905, y = 345}) {
  if (t < t0 || t > t1) return; let s = steps[0]; for (const q of steps) if (t >= q[0]) s = q;
  const k = ease.back(clamp((t - t0) / .25)), b = 1 + .22 * (1 - clamp((t - s[0]) / .25)); font(g, 30); const lw = g.measureText(label).width; font(g, 66); const w = Math.max(lw, ...steps.map((q) => g.measureText(q[1]).width)) + 44;
  popAt(g, x, y, k, () => { g.fillStyle = '#3a3844'; rr(g, x - w - 4, y - 4, w + 8, 126, 18); g.fill(); g.fillStyle = '#0a0a0e'; rr(g, x - w, y, w, 118, 14); g.fill();
    text(g, label, x - w / 2, y + 39, {px: 30, fill: '#d6d3e0', stroke: 0, align: 'center'}); popAt(g, x - w / 2, y + 78, b, () => text(g, s[1], x - w / 2, y + 102, {px: 66, fill: s[2] ? RED : Y, stroke: 0, align: 'center'})); });
}
/** SHARE STRIP: names the exact person to send it to */
export function share(g, t, {t0, t1 = 1e9, lines, x = 70, y = 565}) {
  if (t < t0 || t > t1) return; font(g, 34); const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 36, h = lines.length * 41 + 20;
  popAt(g, x, y, ease.back(clamp((t - t0) / .25)), () => { g.fillStyle = Y; rr(g, x - 4, y - 4, w + 8, h + 8, 15); g.fill(); g.fillStyle = '#0a0a0e'; rr(g, x, y, w, h, 12); g.fill(); lines.forEach((l, i) => text(g, l, x + 18, y + 42 + i * 41, {px: 34, fill: Y, stroke: 0})); });
}
/** CAPTIONS: caps = [[first, last, speaker?], ...] word indexes; words appear as they are spoken, the live one is yellow */
export function captions(g, t, W, caps, speakers, y = 1330) {
  let c = null; for (const q of caps) if (t >= W[q[0]].s - .05) c = q; if (!c) return; const [a, b, sp] = c, nx = W[b + 1]?.s ?? 1e9; if (t > Math.min(W[b].e + .45, nx - .05 < W[b].e ? nx : W[b].e + .45)) return;
  const px = 62, lh = 74, max = 800; font(g, px); const sw = g.measureText(' ').width, toks = []; if (sp) toks.push({s: speakers[sp].name + ':', col: speakers[sp].color, on: true});
  for (let i = a; i <= b; i++) toks.push({s: (sp && i === a ? '\u201c' : '') + W[i].w + (sp && i === b ? '\u201d' : ''), on: t >= W[i].s - .05, live: t >= W[i].s - .05 && (i === b || t < W[i + 1].s - .05)});
  const L = [[]]; let x = 0; for (const k of toks) { k.w = g.measureText(k.s).width; if (x + k.w > max && L[L.length - 1].length) { L.push([]); x = 0; } L[L.length - 1].push(k); x += k.w + sw; }
  L.forEach((l, i) => { const w = l.reduce((s, k) => s + k.w + sw, -sw); let xx = 490 - w / 2; for (const k of l) { if (k.on) text(g, k.s, xx, y + (i - (L.length - 1) / 2) * lh + 20, {px, fill: k.live ? Y : k.col || '#fff', stroke: 17}); xx += k.w + sw; } });
}
export function vignette(g, k = .55, tint) {
  if (tint) { g.fillStyle = tint; g.fillRect(0, 0, 1080, 1920); }
  const v = g.createRadialGradient(540, 940, 520, 540, 960, 1230); v.addColorStop(0, 'rgba(4,4,20,0)'); v.addColorStop(1, `rgba(4,4,20,${k})`); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
}
/** END CARD (3 s): question again, then LIKE / SHARE / SUBSCRIBE pop in */
export function endcard(g, t, {ask, hot}) {
  const icon = (kind, x, y) => { g.save(); g.translate(x, y); g.fillStyle = kind === 'sub' ? RED : '#fff'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.stroke(); g.fill(); g.fillStyle = kind === 'sub' ? '#fff' : INK; g.beginPath();
    if (kind === 'like') { g.roundRect(-34, -4, 15, 38, 4); g.moveTo(-13, 0); g.lineTo(3, -36); g.quadraticCurveTo(17, -38, 13, -20); g.lineTo(9, -6); g.lineTo(32, -6); g.quadraticCurveTo(40, -2, 37, 8); g.lineTo(31, 28); g.quadraticCurveTo(28, 34, 20, 34); g.lineTo(-13, 34); g.closePath(); }
    else if (kind === 'share') { g.moveTo(6, -34); g.lineTo(40, -4); g.lineTo(6, 26); g.lineTo(6, 9); g.quadraticCurveTo(-22, 7, -36, 28); g.quadraticCurveTo(-32, -14, 6, -17); g.closePath(); }
    else { g.moveTo(-32, 20); g.quadraticCurveTo(-22, 10, -22, -8); g.quadraticCurveTo(-20, -30, 0, -32); g.quadraticCurveTo(20, -30, 22, -8); g.quadraticCurveTo(22, 10, 32, 20); g.closePath(); g.moveTo(9, 28); g.arc(0, 28, 9, 0, 7); } g.fill(); g.restore(); };
  g.fillStyle = `rgba(6,5,18,${.62 * clamp(t / .3)})`; g.fillRect(0, 0, 1080, 1920);
  const p = (d) => ease.back(clamp((t - d) / .28));
  popAt(g, 490, 520, p(.08), () => { text(g, ask, 490, 490, {px: 84, align: 'center', stroke: 22}); text(g, hot, 490, 600, {px: 104, fill: Y, align: 'center', stroke: 24}); });
  [['like', 'LIKE', .55], ['share', 'SHARE', .85], ['sub', 'SUBSCRIBE', 1.15]].forEach(([k, s, d], i) => popAt(g, 490, 800 + i * 185, p(d) * (k === 'sub' && t > 1.6 ? 1 + .035 * Math.sin(t * 9) : 1), () => { icon(k, 250, 800 + i * 185); text(g, s, 355, 832 + i * 185, {px: 92, fill: k === 'sub' ? Y : '#fff', stroke: 22}); }));
}
