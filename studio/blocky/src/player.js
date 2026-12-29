// Shared by every song: output canvas, camera, lip-sync envelope, captions, frame loop.
import { THREE, Post, U, clamp, lerp, smooth, back, noise } from './engine.js';
const q = new URLSearchParams(location.search), SC = +(q.get('s') || 1); export const W = Math.round(1080 * SC / 4) * 4, H = Math.round(1920 * SC / 4) * 4;
const gl = document.createElement('canvas'), out = document.getElementById('out'); out.width = W; out.height = H; const o2 = out.getContext('2d');
await Promise.all(['800 40px "Baloo 2"', '700 40px Pixelify', '400 40px Press'].map((f) => document.fonts.load(f, 'यादपुर Aa')));
const ENV = await (await fetch(`./env/${q.get('song') || 'barsaat'}.json`)).json(); export const env = (t) => { const x = clamp(t * 30, 0, ENV.length - 1.01), i = x | 0; return lerp(ENV[i], ENV[i + 1], x - i); };
const post = new Post(gl, W, H); export const cam = new THREE.PerspectiveCamera(45, W / H, .1, 900);
export const singer = (LINES) => { const words = LINES.flat(); return (t) => { const w = words.find((x) => t >= x[1] - .03 && t < x[2]); if (!w) return 0; const a = (t - w[1]), d = w[2] - w[1]; return clamp(smooth(-.03, .07, a) * (1 - smooth(d - .1, d, a) * .7) * (.35 + .75 * env(t))); }; };
export const beater = (K) => (t) => { let b = 0; for (const k of K) if (t >= k) b = Math.max(b, Math.exp(-(t - k) * 9)); return b; };
export const blinkAt = (t, list) => { let b = 0; for (const x of list) b = Math.max(b, 1 - Math.abs(t - x) / .09); return clamp(b); };
export function look(p, a, fov, t, shake = 1, roll = 0) { cam.fov = fov; cam.updateProjectionMatrix(); const h = .02 * shake; cam.position.set(p[0] + noise(t * .9, 1) * h, p[1] + noise(t * 1.1, 2) * h, p[2] + noise(t * .8, 3) * h); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(a[0] + noise(t * .7, 4) * h, a[1] + noise(t * .9, 5) * h, a[2]); }

export const capStyle = { big: '#8fe3ff', y: 0, k: 1 };
// captions (Roman), pixel letters, word by word
function pxText(g, s, x, y, size, col, out = '#150a14', press = false) { g.font = press ? `400 ${size}px Press` : `700 ${size}px Pixelify`; g.lineJoin = 'miter'; g.miterLimit = 2; g.fillStyle = out; const o = size * .075; g.strokeStyle = out; g.lineWidth = o * 2; g.strokeText(s, x, y); g.strokeText(s, x + o * .5, y + o * 1.25); g.fillStyle = col; g.fillText(s, x, y); }
function captions(g, t, CHUNKS) {
  const c = CHUNKS.find((x) => t >= x.a - .03 && t < x.b); if (!c) return; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const big = c.w.some((w) => w[3] === 2);
  const rows = big ? [c.w.slice(0, 1), c.w.slice(1, 2), c.w.slice(2)] : [c.w]; let y = (big ? 1290 : 1420) + capStyle.y;
  for (const r of rows) {
    let S = r.map((w) => (w[3] === 2 ? 126 * capStyle.k : w[3] === 1 ? 118 : 96)); const ws = () => r.map((w, i) => { g.font = w[3] === 2 ? `400 ${S[i]}px Press` : `700 ${S[i]}px Pixelify`; return g.measureText(w[0]).width; }); let m = ws(), gap = 30, tot = m.reduce((a, b) => a + b, 0) + gap * (r.length - 1); if (tot > 940) { S = S.map((x) => x * 940 / tot); m = ws(); tot = m.reduce((a, b) => a + b, 0) + gap * (r.length - 1); }
    let x = 540 - tot / 2; if (r[0][3] === 2) y += 38; r.forEach((w, i) => { const a = t - w[1] + .03; if (a >= 0) { const e = back(a / .16), on = t < w[2] + .02; g.save(); g.translate(x + m[i] / 2, y - S[i] * .3); g.scale(.6 + .4 * e, .6 + .4 * e); g.globalAlpha = clamp(a / .05); pxText(g, w[0], -m[i] / 2, S[i] * .3, S[i], w[3] === 2 ? capStyle.big : on ? '#ffd23c' : '#ffffff', '#150a14', w[3] === 2); g.restore(); } x += m[i] + gap; }); y += big ? 118 * capStyle.k : 0;
  }
}
// d is what a shot fills in for the renderer: focus, blur, ex, bloom, wet, flash ...
export function run({ SHOTS, CHUNKS, beat = () => 0, pump = .006, before = () => {} }, set) {
  window.renderAt = (t) => {
    let i = SHOTS.length - 1; while (i && t < SHOTS[i].t - 1e-4) i--; const sh = SHOTS[i], s = set(sh.set), d = { t }; U.t.value = t; before(sh, s);
    sh.f(t, s, d); s.sky.position.copy(cam.position); s.sky.position.y = 0; d.zoom = 1 + .035 * (i ? Math.exp(-(t - sh.t) * 16) : 0) + pump * beat(t); post.render(s, cam, d);
    o2.setTransform(1, 0, 0, 1, 0, 0); o2.drawImage(gl, 0, 0); o2.setTransform(W / 1080, 0, 0, H / 1920, 0, 0); captions(o2, t, CHUNKS);
  };
  window.grab = (t, ql) => { window.renderAt(t); return out.toDataURL('image/jpeg', ql); }; window.READY = true;
}
export const chunker = (LINES, LI, CH) => LI.map((l, i) => LINES[l].slice(...CH[i])).map((w, i, a) => ({ w, a: w[0][1], b: Math.min(w.at(-1)[2] + .12, a[i + 1] ? a[i + 1][0][1] - .01 : 99) }));
