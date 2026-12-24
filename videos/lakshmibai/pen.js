// The film's drawing tool: the character sheet's pencil and colour blocks, made to move. Lines draw themselves on (grp), shiver a little
// (boil), and a WebGL pass puts paper, colour (multiplied) and grainy graphite together.
import { mul } from './sketch.js'; export { mul };
const h = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const nz = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (h(i + s * 57.3) * (1 - u) + h(i + 1 + s * 57.3) * u) * 2 - 1; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lin = (t, a, b) => cl((t - a) / (b - a)), io = u => u * u * (3 - 2 * u), out = u => 1 - (1 - u) ** 3, inn = u => u ** 3, mix = (a, b, u) => a + (b - a) * u, back = u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
const INK = '#43362E', path = document.createElementNS('http://www.w3.org/2000/svg', 'path'), cache = new Map(), counts = new Map(), hash = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) % 9973; return x; };
export class Pen {
  constructor(w, h, s) { this.w = w; this.h = h; this.s = s; const mk = () => { const c = document.createElement('canvas'); c.width = w * s; c.height = h * s; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; return x; }; this.col = mk(); this.pen = mk(); this.begin(0); }
  begin(boil) { for (const c of [this.col, this.pen]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(this.s, 0, 0, this.s, 0, 0); } this.boil = boil; this.M = [1, 0, 0, 1, 0, 0]; this.lw = 3.3; this.ca = 1; this.la = 1; this.ground = null; this.mono = null; this.cmap = null; this.rv = null; this.sd = 1; }
  rnd() { return h(this.sd++ * 1.37 + this.boil * 13.1); }
  // zoomed and turned view of the page: page point (cx, cy) lands at screen (sx, sy)
  cam(cx, cy, z = 1, r = 0, sx = 540, sy = 720) { const c = Math.cos(r) * z, s = Math.sin(r) * z; this.M = [c, s, -s, c, sx - c * cx + s * cy, sy - s * cx - c * cy]; }
  at(x, y, s, f, { r = 0, fx = 1, sy = 1 } = {}) { const o = this.M; this.M = mul(o, [Math.cos(r) * s * fx, Math.sin(r) * s * fx, -Math.sin(r) * s * sy, Math.cos(r) * s * sy, x, y]); f(); this.M = o; }
  // draw f as a named group; p 0..1 = how much of it has been drawn (lines first, colour follows each line)
  grp(name, p, f, o = {}) { const keep = { rv: this.rv, sd: this.sd, ca: this.ca, la: this.la, boil: this.boil }; if (o.still) this.boil = 0; if (o.ca != null) this.ca = o.ca; if (o.la != null) this.la = o.la; this.sd = hash(name) * 50;
    if (p < 1) { if (!counts.has(name)) { this.rv = { n: 0, dry: true }; f(); counts.set(name, this.rv.n); this.sd = hash(name) * 50; } const n = counts.get(name), K = Math.max(3, n * .16); this.rv = { i: 0, n, K, p: p * (n + 2 * K) }; } else this.rv = null;
    if (p > 0) f(); Object.assign(this, keep); }
  step() { const r = this.rv; if (!r) return [1, 1]; if (r.dry) { r.n++; return null; } const i = r.i++; return [cl((r.p - i) / r.K), cl((r.p - i - r.K) / r.K)]; }
  pts(d) { const k = Math.hypot(this.M[0], this.M[1]), q = Math.max(1, Math.round(k * 4)), key = q + d; let P = cache.get(key); if (!P) { path.setAttribute('d', d); const L = path.getTotalLength(), n = Math.max(5, Math.ceil(L * q / 4 / 3.4)); P = []; for (let i = 0; i <= n; i++) { const p = path.getPointAtLength(L * i / n); P.push([p.x, p.y]); } if (cache.size > 9000) cache.clear(); cache.set(key, P); }
    const [a, b, c, e, x, y] = this.M; return P.map(([u, v]) => [a * u + c * v + x, b * u + e * v + y]); }
  poly(c, P) { c.beginPath(); for (let i = 0; i < P.length; i++) i ? c.lineTo(P[i][0], P[i][1]) : c.moveTo(P[i][0], P[i][1]); c.closePath(); }
  fillc(k) { return this.mono || (this.cmap && this.cmap[k]) || k; }
  clip(d, f) { const P = this.pts(d); for (const c of [this.col, this.pen]) { c.save(); this.poly(c, P); c.clip(); } f(); this.col.restore(); this.pen.restore(); }
  hide(P, a = 1) { const p = this.pen; p.save(); p.globalCompositeOperation = 'destination-out'; p.globalAlpha = a; this.poly(p, P); p.fill(); p.restore(); const c = this.col; c.save(); c.globalAlpha = a; this.poly(c, P); if (this.ground) c.fillStyle = this.ground; else c.globalCompositeOperation = 'destination-out'; c.fill(); c.restore(); }
  shape(d, fill, { sh, shc, w = 1, off = 3.4, line = INK, a = 1 } = {}) { const r = this.step(); if (!r || r[0] <= 0) return; const P = this.pts(d), sc = Math.hypot(this.M[0], this.M[1]); off *= cl(.5 + sc * .5, .5, 2.4); if (this.mono) { off = 0; sh = null; if (!fill) return; } this.hide(P, r[0] * (fill && a < 1 ? a : 1));
    if (fill) { const c = this.col, sd = this.rnd() * 99, j = Math.min(2.4, .6 + sc), Q = this.mono ? P : P.map(([x, y], i) => [x + off + nz(i * .55, sd) * j, y + off + nz(i * .55, sd + 3) * j]); c.save(); c.globalAlpha = a * this.ca * r[1]; c.fillStyle = this.fillc(fill); this.poly(c, Q); c.fill();
      if (sh) { c.clip(); c.globalAlpha = .42 * this.ca * r[1]; c.fillStyle = this.cmap && this.cmap.sh || shc || '#5a3b34'; for (const q of [].concat(sh)) { this.poly(c, this.pts(q).map(([x, y]) => [x + off, y + off])); c.fill(); } } c.restore(); }
    if (line && !this.mono) this.stroke(P, w, line, .92, r[0]); }
  block(d, fill, a = 1, off = 3.4) { const r = this.step(); if (!r || r[1] <= 0 || this.mono) return; const c = this.col, sd = this.rnd() * 99, Q = this.pts(d).map(([x, y], i) => [x + off + nz(i * .55, sd) * 2, y + off + nz(i * .55, sd + 3) * 2]); c.save(); c.globalAlpha = a * this.ca * r[1]; c.fillStyle = this.fillc(fill); this.poly(c, Q); c.fill(); c.restore(); }
  // flat colour with no line and no shiver (cells, washes)
  flat(d, fill, a = 1) { const c = this.col; c.save(); c.globalAlpha = a; c.fillStyle = fill; this.poly(c, this.pts(d)); c.fill(); c.restore(); }
  line(d, w = 1, col = INK, a = .92) { for (const q of d.split(/(?=M)/)) if (q.trim()) { const r = this.step(); if (!r || r[0] <= 0 || this.mono) continue; this.stroke(this.pts(q), w, col, a, r[0]); } }
  stroke(P, w, col, a = .92, f = 1) { const c = this.pen, sd = this.rnd() * 99, n = P.length - 1, m = Math.max(1, n * f), lw = this.lw * w; a *= this.la; if (a <= 0) return; c.save(); c.strokeStyle = this.fillc(col); const j = k => [P[k][0] + nz(k * .11, sd + 8) * .8, P[k][1] + nz(k * .11, sd + 9) * .8];
    for (let i = 1; i <= m; i++) { const u = i / n, tp = Math.min(1, .5 + u * 9, .5 + (1 - u) * 9); c.globalAlpha = cl(a * (.84 + .16 * nz(i * .2, sd + 5))); c.lineWidth = lw * tp * (.84 + .16 * nz(i * .12, sd)); c.beginPath(); c.moveTo(...j(i - 1)); c.lineTo(...j(i)); c.stroke(); } c.restore(); }
  dot(x, y, r, fill, o = {}) { this.shape(`M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0Z`, fill, o); }
  // pencil lettering; p = how much is written
  text(t, x, y, size, { font = 'Caveat', wt = 700, col = INK, al = 'left', r = 0, a = .95, p = 1, colr = false } = {}) { if (p <= 0 || (this.rv && this.rv.dry)) return; const c = colr ? this.col : this.pen, [m0, m1, m2, m3, m4, m5] = this.M; c.save(); c.transform(m0, m1, m2, m3, m4, m5); c.translate(x, y); c.rotate(r); c.globalAlpha = a; c.fillStyle = this.fillc(col); c.font = `${wt} ${size}px ${font}`; c.textAlign = al; if (p < 1) { const w = c.measureText(t).width, l = al == 'center' ? -w / 2 : al == 'right' ? -w : 0; c.beginPath(); c.rect(l - 10, -size * 1.4, (w + 20) * p, size * 2.2); c.clip(); } c.fillText(t, 0, 0); c.restore(); }
}
export class Paper {
  constructor(cv, w, h, s) { cv.width = w * s; cv.height = h * s; const g = this.g = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }), sh = (t, src) => { const o = g.createShader(t); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; }, p = this.p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D C,P;uniform vec3 paper,wash;uniform vec4 view;uniform float ca,vig,flash;
float h(vec2 p){p=fract(p*vec2(.1031,.1097));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=vec2(v.x,1.-v.y),q=u*vec2(${w}.,${h}.);vec2 g=(q-view.xy)/view.z;float fine=n(g*.72)*.55+n(g*.33+7.)*.45,fib=n(g*vec2(.05,.4)),big=n(g*.006)*.6+n(g*.021)*.4;
vec3 base=paper*(1.+(fine-.5)*.05+(big-.5)*.05+(fib-.5)*.018);vec4 c=texture2D(C,u),p=texture2D(P,u);float a=c.a*ca;vec3 cc=c.a>0.?c.rgb/c.a:vec3(1.);cc*=1.+(fine-.5)*.13+(big-.5)*.07;
vec3 o=mix(base,cc,a);float k=clamp((p.a*.95-fine*.78+.3)*2.2,0.,1.)*step(.02,p.a);o=mix(o,p.a>0.?p.rgb/p.a:vec3(0.),k);
vec2 d=u-vec2(.5,.45);o*=wash;o*=1.-vig*smoothstep(.25,.75,length(d*vec2(.9,1.)));o=mix(o,vec3(1.,.97,.9),flash);gl_FragColor=vec4(o,1.);}`)); g.linkProgram(p); g.useProgram(p);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    this.tx = [0, 1].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.U = k => g.getUniformLocation(p, k); }
  draw(S, { paper = [243, 234, 219], wash = [1, 1, 1], view = [0, 0, 1], ca = 1, vig = .16, flash = 0 } = {}) { const g = this.g; g.viewport(0, 0, g.canvas.width, g.canvas.height); [S.col, S.pen].forEach((c, i) => { g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c.canvas); }); g.uniform1i(this.U('C'), 0); g.uniform1i(this.U('P'), 1); g.uniform3f(this.U('paper'), ...paper.map(x => x / 255)); g.uniform3f(this.U('wash'), ...wash); g.uniform4f(this.U('view'), view[0], view[1], view[2], 0); g.uniform1f(this.U('ca'), ca); g.uniform1f(this.U('vig'), vig); g.uniform1f(this.U('flash'), flash); g.drawArrays(g.TRIANGLES, 0, 3); }
}
