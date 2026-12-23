// Shared helpers: plates (painted once), relighting (each stroke multiplied by the light that falls on it), tiny maths.
import { Impasto, Strokes, KNIFE, BRUSH, DAB, LINE, F, hex, mixc, shade } from './engine/impasto.js';
import { Ref, paintRef } from './engine/plate.js';
export { KNIFE, BRUSH, DAB, LINE, hex, mixc, shade };
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 2.2);
export const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const nz = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), u) * 2 - 1; };
export const P = pts => c => { c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.closePath(); };
export const L = pts => c => { c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); };
export const O = (x, y, rx, ry = rx, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, 7);
export const RR = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
export const lin = (x0, y0, x1, y1, ...s) => c => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
export const rad = (x, y, r, ...s) => c => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
export const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
export const M = (x, y, s = 1, r = 0, sx = 1) => [Math.cos(r) * s * sx, Math.sin(r) * s * sx, -Math.sin(r) * s, Math.cos(r) * s, x, y];
export let E, dyn;
export function init(canvas, s) { E = new Impasto(canvas, { W, H, ss: s }); dyn = new Strokes(8192); }
// paint a plate. ox, oy = the pivot that M() places
export function mk(w, h, draw, { ox = 0, oy = 0, R = [38, 19, 9.5, 4.8, 2.6], T = 13, seed = 3, scale = 1, app } = {}) {
  const ref = new Ref(w, h, scale); draw(ref);
  const src = paintRef(ref, { R, T, seed, app }).data().slice();
  return { src, b: E.batch(src, true), tex: E.texture(ref.ctx.canvas), w, h, ox, oy };
}
const k3 = [1, 1, 1];
// draw a plate; o.light(x, y, out) multiplies each stroke's colour (x, y in scene units)
export function put(p, o = {}) {
  const Mt = mul(o.M || M(0, 0), M(-p.ox, -p.oy)), oo = { grey: 0, ...o, M: Mt };
  if (!o.noUnder) { const u = o.light && o.light.u; let m = o.mul || [1, 1, 1]; if (u) m = u.amb; else if (o.light) { o.light(Mt[0] * p.w / 2 + Mt[2] * p.h / 2 + Mt[4], Mt[1] * p.w / 2 + Mt[3] * p.h / 2 + Mt[5], k3); m = k3.map(v => Math.min(v, .6)); } E.under(p.tex, p.w, p.h, { ...oo, mul: m, lp: u && [u.x, u.y, u.r, u.I], lc: u && u.col }); }
  if (o.light) {
    const s = p.src, d = p.tmp || (p.tmp = new Float32Array(s.length)); d.set(s);
    for (let i = 0; i < s.length; i += F) { o.light(Mt[0] * s[i] + Mt[2] * s[i + 1] + Mt[4], Mt[1] * s[i] + Mt[3] * s[i + 1] + Mt[5], k3); for (let j = 0; j < 3; j++) { d[i + 5 + j] *= k3[j]; d[i + 8 + j] *= k3[j]; } }
    E.gl.bindBuffer(E.gl.ARRAY_BUFFER, p.b.buf); E.gl.bufferSubData(E.gl.ARRAY_BUFFER, 0, d);
  }
  E.draw(p.b, oo);
}
export const S = (x, y, ang, len, wid, c, o = {}) => dyn.push({ x, y, ang, len, wid, c: typeof c === 'string' ? hex(c) : c, seed: (o.seed ?? 1), skew: .3, ...o, c2: o.c2 ? (typeof o.c2 === 'string' ? hex(o.c2) : o.c2) : undefined });
export const flush = o => { if (dyn.n) E.drawNow(dyn.data(), { grey: 0, run: 0, ...o }); dyn.clear(); };
// warm point light over a cool ambient
export const lamp = (lx, ly, r, I, amb, col = [1.3, .98, .6]) => { const f = (x, y, k) => { const d2 = ((x - lx) ** 2 + (y - ly) ** 2) / (r * r), a = I / (1 + d2); for (let j = 0; j < 3; j++) k[j] = amb[j] + col[j] * a; }; f.u = { x: lx, y: ly, r, I, amb, col }; return f; };
export const over = (lt, f) => { f.u = lt.u; return f; };               // a lamp with exceptions (windows, doors) keeps its underpainting light
