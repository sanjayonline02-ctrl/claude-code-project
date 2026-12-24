// Pencil-and-colour-block drawing: a colour layer (blocks shifted off the line, ragged) under a pencil layer that is put through paper grain.
export const C = { paper: '#F3EADB', ink: '#43362E', light: '#A8998A', coral: '#DC6A4C', must: '#F1C04F', red: '#C8453A', redD: '#8E2F2C', gold: '#E3A93A', skin: '#D59B6E', skinD: '#B5764E', hair: '#4A3A36', white: '#FFFDF6', grey: '#CFC8BC', steel: '#B9C3C8', green: '#6E8B63', leather: '#8A5A3A', lip: '#B5483F', blue: '#6E8FA6' };
let seed = 7; const h = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }, rnd = () => h(seed++);
const nz = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (h(i + s * 57.3) * (1 - u) + h(i + 1 + s * 57.3) * u) * 2 - 1; };
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
export const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
export class Sketch {
  constructor(w, h, s) { this.s = s; const mk = () => { const c = document.createElement('canvas'); c.width = w * s; c.height = h * s; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(s, s); x.lineJoin = x.lineCap = 'round'; return x; }; this.col = mk(); this.pen = mk(); this.M = [1, 0, 0, 1, 0, 0]; this.st = []; this.lw = 2.4; }
  at(x, y, s, f, { r = 0, fx = 1 } = {}) { this.st.push(this.M); this.M = mul(this.M, [Math.cos(r) * s * fx, Math.sin(r) * s * fx, -Math.sin(r) * s, Math.cos(r) * s, x, y]); f(); this.M = this.st.pop(); }
  pts(d) { svg.setAttribute('d', d); const L = svg.getTotalLength(), k = Math.hypot(this.M[0], this.M[1]), n = Math.max(6, Math.ceil(L * k / 1.2)), o = []; for (let i = 0; i <= n; i++) { const p = svg.getPointAtLength(L * i / n); o.push([this.M[0] * p.x + this.M[2] * p.y + this.M[4], this.M[1] * p.x + this.M[3] * p.y + this.M[5]]); } return o; }
  poly(c, P) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }
  // closed shape: hides what is behind it, then a block and an outline. sh = darker inner block (path), half = leave part uncoloured
  shape(d, fill, { sh, shc, w = 1, off = 3.4, line = C.ink, a = 1 } = {}) {
    const P = this.pts(d); for (const c of [this.col, this.pen]) { c.save(); c.globalCompositeOperation = 'destination-out'; this.poly(c, P); c.fill(); c.restore(); }
    if (fill) { const c = this.col, sd = rnd() * 99, Q = P.map(([x, y], i) => [x + off + nz(i * .22, sd) * 1.3, y + off + nz(i * .22, sd + 3) * 1.3]); c.save(); c.globalAlpha = a; c.fillStyle = fill; this.poly(c, Q); c.fill();
      if (sh) { this.poly(c, Q); c.clip(); c.globalAlpha = .42; c.fillStyle = shc || '#5a3b34'; for (const q of [].concat(sh)) { this.poly(c, this.pts(q).map(([x, y]) => [x + off, y + off])); c.fill(); } } c.restore(); }
    if (line) this.stroke(P, w, line);
  }
  block(d, fill, a = 1, off = 3.4) { const c = this.col, sd = rnd() * 99, Q = this.pts(d).map(([x, y], i) => [x + off + nz(i * .22, sd) * 1.6, y + off + nz(i * .22, sd + 3) * 1.6]); c.save(); c.globalAlpha = a; c.fillStyle = fill; this.poly(c, Q); c.fill(); c.restore(); }
  line(d, w = 1, col = C.ink, a) { for (const q of d.split(/(?=M)/)) if (q.trim()) this.stroke(this.pts(q), w, col, a); }
  stroke(P, w, col, a = .92) { const c = this.pen, sd = rnd() * 99, n = P.length; c.save(); c.strokeStyle = col; for (let i = 1; i < n; i++) { const u = i / n, tp = Math.min(1, .45 + u * 9, .45 + (1 - u) * 9), pr = .82 + .18 * nz(i * .035, sd); c.globalAlpha = Math.min(1, a * (.8 + .2 * nz(i * .06, sd + 5))); c.lineWidth = this.lw * w * tp * pr; const j = k => [P[k][0] + nz(k * .03, sd + 8) * .5, P[k][1] + nz(k * .03, sd + 9) * .5]; c.beginPath(); c.moveTo(...j(i - 1)); c.lineTo(...j(i)); c.stroke(); } c.restore(); }
  dot(x, y, r, fill, o = {}) { this.shape(`M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0Z`, fill, o); }
  text(t, x, y, size, { font = 'Caveat', wt = 700, col = C.ink, al = 'left', r = 0, a = .95 } = {}) { const c = this.pen; c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = a; c.fillStyle = col; c.font = `${wt} ${size}px ${font}`; c.textAlign = al; c.fillText(t, 0, 0); const w = c.measureText(t).width; c.restore(); return w; }
  // paper + colour (multiply) + pencil through the grain
  finish(ctx, x0, y0) { const { width: w, height: h2 } = this.pen.canvas, s = this.s, im = this.pen.getImageData(0, 0, w, h2), co = this.col.getImageData(0, 0, w, h2), out = ctx.createImageData(w, h2), p = [243, 234, 219];
    const g = new Float32Array(w * h2); for (let y = 0; y < h2; y++) for (let x = 0; x < w; x++) { const X = x / s * 2, Y = y / s * 2; const i = Math.floor(X), j = Math.floor(Y); g[y * w + x] = h(i * 1.31 + j * 57.77); }
    for (let i = 0; i < w * h2; i++) { const k = i * 4, x = i % w, y = i / w | 0, gr = g[i], mo = 1 + .012 * nz(x / s / 60 + 9, 1) + .012 * nz(y / s / 60, 2) + (gr - .5) * .022, ca = co.data[k + 3] / 255, o = Math.max(0, Math.min(1, (im.data[k + 3] / 255 * .9 - gr * .62 + .24) * 2.1)) * (im.data[k + 3] > 6 ? 1 : 0);
      for (let q = 0; q < 3; q++) { let v = p[q] * mo; v *= 1 - ca + ca * Math.min(1, co.data[k + q] / 255 * 1.03 + (gr - .5) * .05); out.data[k + q] = v * (1 - o) + im.data[k + q] * o; } out.data[k + 3] = 255; }
    ctx.putImageData(out, x0 * s, y0 * s); }
}
