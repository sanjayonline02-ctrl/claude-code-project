// Blocky (Roblox / voxel style) mini engine: everything is a pure function of time, so any frame can be rendered alone.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

// ---------------------------------------------------------------- maths
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const inv = (a, b, x) => clamp((x - a) / (b - a));
export const smooth = (a, b, x) => { const t = inv(a, b, x); return t * t * (3 - 2 * t); };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIO = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const back = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const hash = (n, s = 0) => { let h = Math.imul(n | 0, 374761393) ^ Math.imul((s | 0) + 17, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 668265263); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
export const hash3 = (x, y, z, s = 0) => hash(x * 73856093 ^ y * 19349663 ^ z * 83492791, s);
export function noise(x, s = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; }
export function noise2(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
  return lerp(lerp(hash3(i, j, 0, s), hash3(i + 1, j, 0, s), u), lerp(hash3(i, j + 1, 0, s), hash3(i + 1, j + 1, 0, s), u), v);
}

// ---------------------------------------------------------------- textures and materials
function pixTex(n, f, linear = false) {
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d');
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = f(x, y); g.fillRect(x, y, 1, 1); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = linear ? THREE.LinearFilter : THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
const grain = pixTex(8, (x, y) => { const v = Math.round(255 * (.89 + .11 * hash3(x, y, 1))); return `rgb(${v},${v},${v})`; });
export const vmat = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, map: grain, ...o });
export const glow = (hex, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
export const plastic = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: .62, metalness: 0 });
export const U = { t: { value: 0 }, wind: { value: 1 } };          // shared time uniform for shader-driven sway

// ---------------------------------------------------------------- voxel builder: hidden faces culled, corner AO baked in
const F = [ // normal, u axis, v axis
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
const AO = [.52, .7, .86, 1];
const cc = new THREE.Color();
export class Vox {
  constructor(size = .25) { this.s = size; this.m = new Map(); }
  k(x, y, z) { return (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512); }
  set(x, y, z, c) { if (c == null) this.m.delete(this.k(x, y, z)); else this.m.set(this.k(x, y, z), [x, y, z, c]); return this; }
  has(x, y, z) { return this.m.has(this.k(x, y, z)); }
  box(x0, y0, z0, x1, y1, z1, c) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const q = typeof c === 'function' ? c(x, y, z) : c; if (q !== undefined) this.set(x, y, z, q); } return this; }
  geo({ jitter = .07, ox = 0, oy = 0, oz = 0, ao = true } = {}) {
    const P = [], N = [], C = [], T = [], I = [], s = this.s;
    for (const [x, y, z, c] of this.m.values()) {
      cc.set(c); const j = 1 + (hash3(x, y, z, 3) - .5) * 2 * jitter;
      for (const [n, u, v] of F) {
        const a = x + n[0], b = y + n[1], d = z + n[2];
        if (this.has(a, b, d)) continue;
        const b0 = P.length / 3, o = [];
        for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          P.push((x + .5 + (n[0] + p * u[0] + q * v[0]) / 2 + ox) * s, (y + .5 + (n[1] + p * u[1] + q * v[1]) / 2 + oy) * s, (z + .5 + (n[2] + p * u[2] + q * v[2]) / 2 + oz) * s);
          let k = 1;
          if (ao) {
            const s1 = this.has(a + p * u[0], b + p * u[1], d + p * u[2]), s2 = this.has(a + q * v[0], b + q * v[1], d + q * v[2]);
            const cr = this.has(a + p * u[0] + q * v[0], b + p * u[1] + q * v[1], d + p * u[2] + q * v[2]);
            k = AO[s1 && s2 ? 0 : 3 - (s1 + s2 + cr)];
          }
          o.push(k); N.push(...n); C.push(cc.r * j * k, cc.g * j * k, cc.b * j * k); T.push((p + 1) / 2, (q + 1) / 2);
        }
        if (o[0] + o[2] > o[1] + o[3]) I.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); else I.push(b0 + 1, b0 + 2, b0 + 3, b0 + 1, b0 + 3, b0);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
    return g;
  }
  mesh(o = {}, mat = null, shadow = true) { const m = new THREE.Mesh(this.geo(o), mat || vmat()); m.castShadow = m.receiveShadow = shadow; return m; }
}
export const rbox = (w, h, d, r, mat) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.castShadow = m.receiveShadow = true; return m; };

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function put(im, i, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz))); }
export function inst(geo, mat, n, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = shadow; return m; }
export const cube = new THREE.BoxGeometry(1, 1, 1);

// plants that sway in the vertex shader
export function windy(mat, amp = .12) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.t; sh.uniforms.uW = U.wind;
    sh.vertexShader = 'uniform float uT; uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz; float hh = position.y*position.y;
      transformed.x += hh*${amp.toFixed(3)}*uW*(sin(uT*2.1+ip.x*.55+ip.z*.3)+.5*sin(uT*4.7+ip.x*1.7)+.6);
      transformed.z += hh*${(amp * .5).toFixed(3)}*uW*sin(uT*1.7+ip.z*.8);
      #endif`);
  }; return mat;
}

// ---------------------------------------------------------------- face decal, redrawn every frame
export function drawFace(g, W, H, o) {
  const { girl = true, blink = 0, blinkR = 0, gx = 0, gy = 0, open = 0, sad = 1, smile = 0, wet = 0, detail = true } = o;
  const X = (u) => u * W, Y = (v) => v * H;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  // blush
  for (const s of [-1, 1]) {
    const cx = X(.5 + s * .31), cy = Y(.69), r = X(.1), gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, girl ? 'rgba(235,70,80,.55)' : 'rgba(205,80,60,.35)'); gr.addColorStop(1, 'rgba(235,80,80,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  for (const s of [-1, 1]) {
    const ex = X(.5 + s * .205), ey = Y(.535), ew = X(girl ? .088 : .076), eh = Y(girl ? .135 : .112), op = 1 - clamp(s > 0 ? Math.max(blink, blinkR) : blink);
    if (op > .12) {
      g.save(); g.beginPath(); g.ellipse(ex, ey, ew, eh * op, 0, 0, 7); g.fillStyle = '#fffdf8'; g.fill(); g.clip();
      const ix = ex + gx * ew * .45, iy = ey + gy * eh * .4, ir = ew * .8;
      g.fillStyle = '#2a130b'; g.beginPath(); g.ellipse(ix, iy, ir, eh * .82, 0, 0, 7); g.fill();
      const ig = g.createLinearGradient(0, iy - eh * .7, 0, iy + eh * .8); ig.addColorStop(0, '#2a130b'); ig.addColorStop(1, '#a4592a');
      g.fillStyle = ig; g.beginPath(); g.ellipse(ix, iy + eh * .06, ir * .84, eh * .68, 0, 0, 7); g.fill();
      g.fillStyle = '#120605'; g.beginPath(); g.ellipse(ix, iy, ir * .42, eh * .4, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - ir * .32, iy - eh * .34, ir * .3, eh * .2, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(ix + ir * .36, iy + eh * .32, ir * .15, eh * .1, 0, 0, 7); g.fill();
      if (wet) { g.fillStyle = `rgba(170,225,255,${.75 * wet})`; g.beginPath(); g.ellipse(ex, ey + eh * .92, ew, eh * .3, 0, 0, 7); g.fill(); }
      g.restore();
    }
    // lids and lashes
    g.strokeStyle = '#1b0c0a'; g.lineWidth = X(girl ? .022 : .017); g.beginPath();
    if (op > .12) g.ellipse(ex, ey, ew * 1.04, eh * op * 1.02, 0, Math.PI * 1.04, Math.PI * 1.96);
    else g.ellipse(ex, ey + eh * .12, ew * 1.02, eh * .42, 0, Math.PI * .08, Math.PI * .92);
    g.stroke();
    if (girl) {
      g.lineWidth = X(.016); const ly = op > .12 ? ey - eh * op * .25 : ey + eh * .3;
      g.beginPath(); g.moveTo(ex + s * ew * .98, ly); g.lineTo(ex + s * ew * 1.42, ly - eh * .3 * (op > .12 ? 1 : -.2)); g.stroke();
      if (op > .12) { g.globalAlpha = .55; g.lineWidth = X(.009); g.beginPath(); g.ellipse(ex, ey, ew * 1.02, eh * op, 0, Math.PI * .1, Math.PI * .9); g.stroke(); g.globalAlpha = 1; }
    }
    // brow: inner end lifts when sad
    g.strokeStyle = '#24110c'; g.lineWidth = X(girl ? .02 : .032); g.beginPath();
    const by = Y(girl ? .335 : .355), lift = Y(.045) * sad;
    g.moveTo(ex - s * ew * .95, by - lift); g.quadraticCurveTo(ex, by - Y(.03) * (1 - sad * .6), ex + s * ew * 1.15, by + lift * .55); g.stroke();
  }
  g.strokeStyle = 'rgba(120,55,35,.55)'; g.lineWidth = X(.012); g.beginPath(); g.moveTo(X(.485), Y(.665)); g.quadraticCurveTo(X(.5), Y(.68), X(.515), Y(.665)); g.stroke();
  // mouth
  const mx = X(.5), my = Y(.79), mw = X(girl ? .075 : .08);
  if (open > .08) {
    const w = mw * (1.05 - open * .22), h = Y(.025 + .085 * open);
    g.fillStyle = '#5a0f18'; g.beginPath(); g.ellipse(mx, my, w, h, 0, 0, 7); g.fill(); g.save(); g.clip();
    g.fillStyle = '#fff'; g.fillRect(mx - w, my - h, 2 * w, h * .42); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(mx, my + h * .95, w * .7, h * .6, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = girl ? '#c4202f' : '#8c4234'; g.lineWidth = X(girl ? .02 : .013); g.beginPath(); g.ellipse(mx, my, w, h, 0, 0, 7); g.stroke();
  } else {
    const c = Y(.035) * (smile - sad * .8 * (1 - smile)); g.strokeStyle = girl ? '#c4202f' : '#7b382b'; g.lineWidth = X(girl ? .026 : .018);
    g.beginPath(); g.moveTo(mx - mw, my - c * .5); g.quadraticCurveTo(mx, my + c * 1.6, mx + mw, my - c * .5); g.stroke();
  }
  if (girl && detail) {
    g.fillStyle = '#d3122a'; g.beginPath(); g.arc(X(.5), Y(.36), X(.021), 0, 7); g.fill();
    g.strokeStyle = '#ffcf4a'; g.lineWidth = X(.012); g.beginPath(); g.arc(X(.545), Y(.685), X(.026), -.6, 4.2); g.stroke();
  }
  if (wet) for (const s of [-1, 1]) { // tear track
    const x = X(.5 + s * .235), gr = g.createLinearGradient(0, Y(.66), 0, Y(1)); gr.addColorStop(0, `rgba(190,232,255,${.85 * wet})`); gr.addColorStop(1, `rgba(190,232,255,${.35 * wet})`);
    g.strokeStyle = gr; g.lineWidth = X(.026); g.beginPath(); g.moveTo(x, Y(.665)); g.lineTo(x + s * X(.012), Y(1)); g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- characters
const HW = .98, HH = .88, HD = .88, LEG = .72, TOR = .74, cs = .07;
const GOLD = '#ffc23a';
export function makeChar(kind, o = {}) { // o: colours and outfit; the defaults are the Barsaat couple
  const girl = kind === 'girl', skin = o.skin || (girl ? '#f0b486' : '#cf8d5f'), S = plastic(skin);
  const P = { main: '#d3163f', dark: '#b40f35', hem: '#2a8f6c', top: '#f2941c', topDot: '#ffb52e', topHem: '#7d0f3c', odhni: '#e01f4a', odhniDot: '#ffd873', shoe: '#b3122d', veil: true, shirt: ['#ff6a2b', '#fff3d0', '#2fae7a'], legs: null, coat: ['#213a70', '#2c4a86'], scarf: true, ...o }, modern = !girl && o.modern;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const hips = new THREE.Group(); hips.position.y = LEG; body.add(hips);
  const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; };
  const flare = { value: 0 }, sway = { value: new THREE.Vector2() };
  // legs
  const legs = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * .19, .02, 0); hips.add(p);
    add(p, rbox(.31, LEG, .33, .05, plastic(girl ? skin : P.legs || (modern ? '#2f5fae' : '#efe6d2'))), 0, -LEG / 2, 0);
    add(p, rbox(.33, .15, .46, .05, plastic(girl ? P.shoe : modern ? '#f6f6f6' : '#6b3a1e')), 0, -LEG + .075, .06);
    if (girl) add(p, rbox(.35, .06, .37, .02, new THREE.MeshStandardMaterial({ color: '#e8edf2', metalness: .5, roughness: .3 })), 0, -LEG + .2, 0);
    return p;
  });
  const chest = new THREE.Group(); hips.add(chest);
  // torso in small voxels so the embroidery is real cubes
  const tv = new Vox(cs), tw = 11, th = 11, td = 6;
  tv.box(0, 0, 0, tw - 1, th - 1, td - 1, (x, y, z) => {
    if (girl) {
      const neck = z === td - 1 && y >= th - 3 && Math.abs(x - 5) <= y - (th - 3) + 1;
      if (neck) return skin; if (z === td - 1 && y >= th - 4 && Math.abs(x - 5) <= y - (th - 4) + 1) return GOLD;
      if (y <= 1) return y ? GOLD : P.topHem; if ((x + y * 2 + z) % 5 === 0) return P.topDot; return P.top;
    }
    const front = z === td - 1; if (modern) { if (front && Math.abs(x - 5) <= y - 8) return skin; if (front && x === 5) return '#fff3d0'; if (y === 0) return '#3a2416'; const q = hash3(x >> 1, y >> 1, z >> 1, 12); return q < .22 ? P.shirt[1] : q < .36 ? P.shirt[2] : P.shirt[0]; }
    if (front && x === 5) return y % 3 === 1 ? '#f8e9b0' : '#efe6d2'; if (front && Math.abs(x - 5) <= Math.max(1, y - 5)) return '#efe6d2';
    if (y === 0) return '#efe6d2'; return (x + y) % 6 === 0 ? P.coat[1] : P.coat[0];
  });
  add(chest, tv.mesh({ ox: -tw / 2, oz: -td / 2 }));
  if (girl) { // ghagra: stacked rings that flare in the shader when she spins
    const sv = new Vox(cs), n = 13;
    for (let y = 0; y < n; y++) {
      const r = 4.6 + (n - 1 - y) * .5 + (y === 0 ? .4 : 0), q = Math.ceil(r) + 1;
      for (let x = -q; x <= q; x++) for (let z = -q; z <= q; z++) {
        const d = Math.pow(Math.pow(Math.abs(x), 3.2) + Math.pow(Math.abs(z), 3.2), 1 / 3.2); if (d > r || d < r - 1.7) continue;
        const an = Math.round(Math.atan2(x, z) * 8);
        let c = P.main; if (y === 0) c = GOLD; else if (y === 1) c = P.hem; else if (y === 2) c = an % 2 ? GOLD : P.hem; else if (y === 3) c = GOLD;
        else if (y === 6) c = an % 3 === 0 ? '#fff1c4' : P.main; else if (y === 9) c = an % 3 === 1 ? GOLD : P.main; else if (an % 4 === 0) c = P.dark;
        sv.set(x, y, z, c);
      }
    }
    const mat = vmat({ side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uF = flare; sh.uniforms.uS = sway;
      sh.vertexShader = 'uniform float uF; uniform vec2 uS;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float dd = clamp((.91-position.y)/.91,0.,1.); float a0 = atan(position.x,position.z);
        transformed.xz *= 1. + dd*dd*(uF + .05*sin(a0*6.)); transformed.y += dd*dd*uF*.34; transformed.xz += uS*dd*dd;`);
    };
    const sk = add(hips, new THREE.Mesh(sv.geo({ ox: -.5, oz: -.5 }), mat), 0, -.86, 0); sk.castShadow = sk.receiveShadow = true; root.userData.skirt = sk;
  } else if (modern) { // gold chain and belt
    const gm = new THREE.MeshStandardMaterial({ color: GOLD, metalness: .4, roughness: .3, emissive: '#7a4a00', emissiveIntensity: .4 }); for (let i = 0; i < 7; i++) add(chest, rbox(.07, .07, .05, .02, gm), (i - 3) * .075, TOR - .06 - .17 * Math.cos((i - 3) * .5), .235);
  } else { // long kurta tail
    const kv = new Vox(cs); kv.box(0, 0, 0, 10, 5, 5, (x, y, z) => (y === 0 ? '#d9cda9' : z === 5 && x === 5 ? '#d9cda9' : '#efe6d2')); add(hips, kv.mesh({ ox: -5.5, oz: -3 }), 0, -.4, 0);
    if (P.scarf) { const gv = new Vox(cs); gv.box(0, 9, -1, 10, 11, 6, (x, y, z) => ((x > 1 && x < 9 && z > 0 && z < 5) ? undefined : (x + z) % 2 ? '#c8202f' : '#f3ead8'));
    gv.box(2, 2, 6, 3, 9, 6, (x, y) => (x + y) % 2 ? '#c8202f' : '#f3ead8'); gv.box(7, 4, 6, 8, 9, 6, (x, y) => (x + y) % 2 ? '#c8202f' : '#f3ead8');
    add(chest, gv.mesh({ ox: -5.5, oz: -3 })); }
  }
  // arms: shoulder and elbow
  const arms = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * (tw * cs / 2 + .135), TOR - .1, 0); chest.add(p);
    const slv = girl ? P.top : modern ? P.shirt[0] : P.sleeve || '#efe6d2';
    add(p, rbox(.27, .42, .29, .05, plastic(slv)), 0, -.14, 0); if (girl) add(p, rbox(.285, .06, .305, .015, plastic(GOLD)), 0, -.32, 0);
    const e = new THREE.Group(); e.position.y = -.35; p.add(e);
    add(e, rbox(.25, .42, .27, .05, girl || modern ? S : plastic(slv)), 0, -.17, 0); add(e, rbox(.26, .17, .28, .06, S), 0, -.42, 0);
    if (girl) [P.main, GOLD, P.hem, GOLD].forEach((c, i) => add(e, rbox(.29, .035, .31, .01, plastic(c)), 0, -.2 - i * .038, 0));
    return { p, e };
  });
  // head
  const neck = new THREE.Group(); neck.position.y = TOR + .02; chest.add(neck);
  add(neck, rbox(HW, HH, HD, .13, S), 0, HH / 2, 0);
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 576; const g2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
  add(neck, face, 0, HH / 2, HD / 2 + .004);
  // hair: voxel shell round the head (14 x 13 x 13 cells)
  const hv = new Vox(cs), X0 = -8, X1 = 7, Y1 = 13, hc = (x, y, z) => hash3(x, y, z, 9) < .22 ? '#2c1a1c' : '#190f13';
  hv.box(X0, girl ? -1 : 4, -8, X1, Y1, 7, (x, y, z) => {
    const inX = x >= -7 && x <= 6, inY = y <= 12, inZ = z >= -7 && z <= 5; if (inX && inY && inZ) return undefined;
    if (z >= 6) { // fringe with a centre parting (girl) or a swept quiff (boy)
      if (z === 7) return undefined;
      const a = Math.abs(x + .5); if (girl) return (y >= 13 || y > 11.6 - a * .62 && a > .6 || (a > 6.4 && y > 2)) ? hc(x, y, z) : undefined;
      return y >= 10 + ((x + 9) % 4 === 0 ? -1 : 0) - (x > 2 ? 1 : 0) ? hc(x, y, z) : undefined;
    }
    if (!girl) { if (z > 3 && y < 8) return undefined; return hc(x, y, z); }
    return (z > 3 && y < 2) ? undefined : hc(x, y, z);
  });
  if (!girl) hv.box(-7, 14, -5, 6, 15, 6, (x, y, z) => (y === 14 || (z > 0 && x > -5)) ? hc(x, y, z) : undefined);
  add(neck, hv.mesh()); const jewels = [], tail = [];
  if (girl) {
    const gm = new THREE.MeshStandardMaterial({ color: GOLD, metalness: .35, roughness: .35, emissive: '#7a4a00', emissiveIntensity: .35 });
    add(neck, rbox(.045, .24, .03, .01, gm), 0, HH - .03, HD / 2 + .075); add(neck, rbox(.1, .1, .05, .02, gm), 0, HH - .17, HD / 2 + .08); add(neck, rbox(.05, .05, .06, .015, plastic('#d3163f')), 0, HH - .17, HD / 2 + .09);
    for (const s of [-1, 1]) { const j = new THREE.Group(); j.position.set(s * (HW / 2 + .06), .3, .3); neck.add(j); add(j, rbox(.09, .09, .09, .02, gm), 0, 0, 0); add(j, rbox(.15, .09, .15, .02, gm), 0, -.12, 0); add(j, rbox(.05, .07, .05, .01, plastic('#d3163f')), 0, -.2, 0); jewels.push(j); }
    if (!P.veil) { // high ponytail with a gold band, swings in pose()
      const pt = new THREE.Group(); pt.position.set(0, HH + .06, -HD / 2 - .05); neck.add(pt); add(pt, rbox(.3, .16, .3, .04, gm), 0, .02, -.02); let par = pt; tail.push(pt); for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(0, i ? -.2 : 0, i ? 0 : -.16); par.add(g); add(g, rbox(.34 - i * .035, .24, .3 - i * .03, .05, plastic(i === 5 ? P.main : i % 2 ? '#2c1a1c' : '#190f13')), 0, -.1, 0); tail.push(g); par = g; }
    }
    // odhni: shell over the hair, gold border at the front edge
    if (P.veil) { const ov = new Vox(cs);
    ov.box(-9, -2, -9, 8, 14, 4, (x, y, z) => {
      if (x > -9 && x < 8 && y < 14 && z > -9) return undefined; const e = z === 4 - (y < 6 ? 1 : 0) || (z > 3 - (y < 6 ? 1 : 0)); if (z > 4 - (y < 6 ? 1 : 0)) return undefined;
      if (e) return GOLD; return (x * 3 + y * 2 + z * 5) % 11 === 0 ? P.odhniDot : P.odhni;
    });
    add(neck, ov.mesh()); }
  }
  // odhni tail: a sheet of cubes on the back
  let cloth = null; const CW = 14, CH = 17;
  if (girl) { cloth = inst(cube, new THREE.MeshLambertMaterial({}), CW * CH); for (let i = 0; i < CW * CH; i++) { const c = i % CW, r = (i / CW) | 0; cloth.setColorAt(i, cc.set(r >= CH - 2 || c === 0 || c === CW - 1 ? GOLD : (c * 3 + r * 2) % 11 === 0 ? P.odhniDot : P.odhni)); } chest.add(cloth); }
  // sunglasses, hidden until pose({ shades: 0..1 })
  const sh = new THREE.Group(), bk = new THREE.MeshStandardMaterial({ color: '#0b0b12', roughness: .12, metalness: .3, emissive: '#1a1030', emissiveIntensity: .6 }), gd = new THREE.MeshStandardMaterial({ color: GOLD, metalness: .4, roughness: .3, emissive: '#7a4a00', emissiveIntensity: .5 });
  for (const s of [-1, 1]) { add(sh, rbox(.4, .27, .06, .05, bk), s * .215, 0, 0); add(sh, rbox(.43, .05, .07, .02, gd), s * .215, .135, 0); add(sh, rbox(.05, .06, .6, .02, gd), s * .5, .09, -.3); const gl = add(sh, rbox(.05, .17, .01, .004, glow('#ffffff', 1.3)), s * .215 - .09, .01, .034); gl.rotation.z = -.5; } add(sh, rbox(.09, .05, .06, .02, gd), 0, .06, 0); neck.add(sh); sh.visible = false;
  // tears
  const tears = inst(cube, new THREE.MeshStandardMaterial({ color: '#9fe0ff', emissive: '#4fb4ff', emissiveIntensity: .55, roughness: .1, transparent: true, opacity: .92 }), 16, false); neck.add(tears);

  function pose(p = {}, t = 0) {
    const { x = 0, y = 0, z = 0, ry = 0, scale = 1, lean = 0, roll = 0, bob = 0, head = [0, 0, 0], armL = [0, 0, 0], armR = [0, 0, 0], legL = 0, legR = 0, wind = .25, fl = 0, sw = [0, 0], sit = 0, tear = 0, shades = null, tailSw = 0, face: f = {} } = p;
    root.position.set(x, y, z); root.rotation.y = ry; root.scale.setScalar(scale);
    body.position.y = bob - sit * .42; hips.rotation.set(lean, 0, roll);
    neck.rotation.set(head[0], head[1], head[2]);
    arms[0].p.rotation.set(armL[0], 0, -armL[1]); arms[1].p.rotation.set(armR[0], 0, armR[1]); arms[0].e.rotation.x = -armL[2]; arms[1].e.rotation.x = -armR[2];
    legs[0].rotation.x = legL - sit * .95; legs[1].rotation.x = legR - sit * .95;
    flare.value = fl + sit * .25; sway.value.set(sw[0], sw[1]); if (root.userData.skirt) root.userData.skirt.scale.y = 1 - sit * .32, root.userData.skirt.position.y = -.86 + sit * .28;
    g2.clearRect(0, 0, 640, 576); drawFace(g2, 640, 576, { girl, ...f }); tex.needsUpdate = true;
    jewels.forEach((j, i) => { j.rotation.x = Math.sin(t * 5 + i) * .12 - head[0]; j.rotation.z = Math.sin(t * 4.1 + i) * .1 - head[2]; });
    sh.visible = shades !== null; if (shades !== null) { sh.position.set(0, HH * .47 + shades, HD / 2 + .06); sh.rotation.x = shades > .3 ? shades * 2 : 0; }
    tail.forEach((g, i) => { g.rotation.set(i ? -.02 : .25, 0, (i ? .16 : .1) * Math.sin(t * 4.8 - i * .5) + tailSw * .2); });
    if (cloth) {
      let i = 0; for (let r = 0; r < CH; r++) for (let c = 0; c < CW; c++, i++) {
        const k = r / CH, lift = wind * (.4 + 1.1 * k), ph = t * 5.2 - r * .42 + c * .18, a = Math.min(1.0, lift);
        const L = r * .078, wv = Math.sin(ph) * .16 * k * (.4 + wind), wd = 1 + .22 * k;
        put(cloth, i, (c - (CW - 1) / 2) * .078 * wd + Math.sin(t * 2.3 + r * .3) * .08 * k * wind, TOR + .1 - L * Math.cos(a) + wv * Math.sin(a), -.36 - L * Math.sin(a) - .12 * k + wv * Math.cos(a), .079 * wd, .079, .035, a);
      } cloth.instanceMatrix.needsUpdate = true;
    }
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1, per = 1.55, q = ((t / per + hash(i, 4)) % 1), ph = q * 2.2; let sz = .062 * smooth(0, .12, q);
      if (!tear) { put(tears, i, 0, -9, 0, 0); continue; }
      let ty = HH * .33 - Math.min(ph, 1) * HH * .33, tz = HD / 2 + .035, tx = s * (.232 + .015 * Math.sin(i * 7)); if (ph > 1) { const d = (ph - 1) * .85; ty = -2.4 * d * d; tz += .03; }
      put(tears, i, tx, ty, tz, sz * tear, sz * 1.35 * tear, sz * tear);
    } tears.instanceMatrix.needsUpdate = true;
  }
  return { root, pose, neck, arms, chest, body };
}

// ---------------------------------------------------------------- rain
export function makeRain(n = 1500, box = [18, 13, 18], rings = 150) {
  const g = new THREE.Group();
  const dm = new THREE.MeshBasicMaterial({ color: new THREE.Color(.62, .82, 1.05), transparent: true, opacity: .5, depthWrite: false });
  const drops = inst(cube, dm, n, false);
  const rg = new THREE.RingGeometry(.8, 1, 20); rg.rotateX(-Math.PI / 2);
  const ring = inst(rg, new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), rings, false);
  const bits = inst(cube, new THREE.MeshBasicMaterial({ color: '#cfeaff' }), rings * 2, false); g.add(drops, ring, bits);
  g.update = (t, { cx = 0, cz = 0, amt = 1, slant = .12, speed = 15, floor = .02, len = .62, R = 9 } = {}) => {
    for (let i = 0; i < n; i++) {
      if (hash(i, 1) > amt) { put(drops, i, 0, -99, 0, 0); continue; }
      const v = speed * (.8 + .4 * hash(i, 5)), y = box[1] - ((t * v + hash(i, 2) * box[1]) % box[1]);
      put(drops, i, cx + (hash(i, 3) - .5) * box[0] - slant * (y - 3), y, cz + (hash(i, 4) - .5) * box[2], .022, len * (.6 + .7 * hash(i, 6)), .022, 0, 0, slant);
    } drops.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < rings; i++) {
      const life = .55, q = t / life + hash(i, 7), k = Math.floor(q), a = q - k, on = hash(i * 131 + k, 8) < amt;
      const x = cx + (hash(i * 131 + k, 9) - .5) * R * 2, z = cz + (hash(i * 131 + k, 10) - .5) * R * 2;
      put(ring, i, x, floor + .015, z, on ? .06 + a * .34 : 0, 1, on ? .06 + a * .34 : 0); ring.setColorAt(i, cc.setScalar((1 - a) * .55));
      for (const j of [0, 1]) { const w = hash(i * 7 + j + k * 31, 11) * 6.28; put(bits, i * 2 + j, x + Math.cos(w) * a * .22, floor + Math.max(0, a * .75 - a * a * 1.15), z + Math.sin(w) * a * .22, on ? .035 * (1 - a * .6) : 0); }
    } ring.instanceMatrix.needsUpdate = bits.instanceMatrix.needsUpdate = true; ring.instanceColor.needsUpdate = true;
  }; return g;
}

// ---------------------------------------------------------------- sky dome
export function makeSky(top, mid, hor, stars = 0) {
  const u = { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(hor) }, fl: { value: 0 }, st: { value: stars } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform vec3 a,b,c; uniform float fl,st; float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){ vec3 n=normalize(v); float e=max(n.y,0.); vec3 q=mix(c,b,smoothstep(0.,.2,e)); q=mix(q,a,smoothstep(.14,.62,e));
      vec2 g=vec2(atan(n.x,n.z)*70.,n.y*70.); vec2 f=abs(fract(g)-.5); float s=step(.985,h(floor(g)))*step(max(f.x,f.y),.13)*smoothstep(.1,.4,e)*st; q+=vec3(.9,.95,1.1)*s*(.4+h(floor(g)+3.));
      q+=vec3(.35,.45,.7)*fl; gl_FragColor=vec4(q,1.); }` }));
  m.renderOrder = -10; m.frustumCulled = false; m.u = u; return m;
}
export function cloudGeo(seed, n = 5, cell = 1.6, col = '#ffffff') {
  const v = new Vox(cell), B = []; for (let i = 0; i < n; i++) B.push([(i - (n - 1) / 2) * 3.2 + hash(seed + i, 1) * 2, hash(seed + i, 2) * 1.6 + 1.2 * Math.sin(i / (n - 1) * 3.14), hash(seed + i, 3) * 3, 2.4 + hash(seed + i, 4) * 2.2]);
  for (let x = -16; x <= 16; x++) for (let y = -1; y <= 7; y++) for (let z = -6; z <= 8; z++) if (B.some(([a, b, c, r]) => (x - a) ** 2 + ((y - b) * 1.35) ** 2 + (z - c) ** 2 < r * r)) v.set(x, y, z, col);
  return v.geo({ jitter: .03 });
}

// ---------------------------------------------------------------- renderer with depth of field, bloom, grade
export class Post {
  constructor(canvas, W, H) {
    this.W = W; this.H = H; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(W, H, { ...o, samples: 4 }); this.main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.refl = new THREE.WebGLRenderTarget(W >> 1, H >> 1, o); this.dof = new THREE.WebGLRenderTarget(W, H, o);
    const bw = W >> 2, bh = H >> 2; this.b = [0, 1].map(() => new THREE.WebGLRenderTarget(bw, bh, o)); this.c = [0, 1].map(() => new THREE.WebGLRenderTarget(bw >> 2, bh >> 2, o));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q);
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u;\n' + f });
    const V = (v) => ({ value: v });
    this.mDof = M({ s: V(null), d: V(null), f: V(5), k: V(0), n: V(.1), r: V(900), asp: V(W / H) }, `uniform sampler2D s,d; uniform float f,k,n,r,asp;
      float z(vec2 p){ float a=texture2D(d,p).x*2.-1.; return 2.*n*r/(r+n-a*(r-n)); } float coc(float q){ return clamp(abs(1./f-1./q)*k,0.,.018); }
      void main(){ float z0=z(u),c0=coc(z0); vec3 c=texture2D(s,u).rgb; float w=1.; if(k>0.){ float mx=max(c0,.0); 
        for(int i=1;i<26;i++){ float fi=float(i),rr=sqrt(fi/26.)*max(mx,.006),a=fi*2.39996; vec2 p=u+vec2(cos(a),sin(a)*asp)*rr; float zi=z(p),ci=coc(zi); if(zi>z0) ci=min(ci,c0); float ww=smoothstep(rr*.7,rr*1.05,ci); vec3 e=min(texture2D(s,p).rgb,vec3(6.)); c+=e*ww; w+=ww; } }
        gl_FragColor=vec4(c/w,1.); }`);
    this.mBright = M({ s: V(null), th: V(.9), px: V(new THREE.Vector2(1 / W, 1 / H)) }, `uniform sampler2D s; uniform float th; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec3 e=min(texture2D(s,u+(vec2(float(i),float(j))-1.5)*px).rgb,vec3(5.)); c+=e; } c/=16.; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.8,l),1.); }`);
    this.mBlur = M({ s: V(null), dir: V(new THREE.Vector2()) }, `uniform sampler2D s; uniform vec2 dir; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float g=exp(-float(i*i)/18.); c+=texture2D(s,u+dir*float(i)).rgb*g; w+=g; } gl_FragColor=vec4(c/w,1.); }`);
    this.mFin = M({ s: V(null), b: V(null), c: V(null), ex: V(1), bl: V(.5), sat: V(1.1), con: V(1.06), tint: V(new THREE.Vector3(1, 1, 1)), lift: V(new THREE.Vector3()), vg: V(.35), t: V(0), zoom: V(1), fl: V(0), ab: V(0) }, `uniform sampler2D s,b,c; uniform float ex,bl,sat,con,vg,t,zoom,fl,ab; uniform vec3 tint,lift;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 q=(u-.5)/zoom+.5; vec2 o=(q-.5)*ab; vec3 x=vec3(texture2D(s,q+o).r,texture2D(s,q).g,texture2D(s,q-o).b); x+=bl*(texture2D(b,q).rgb*.6+texture2D(c,q).rgb*.7);
        x=x*ex*tint+lift; x+=fl*vec3(.8,.9,1.1); x=aces(x*.82); x=pow(x,vec3(1./2.2)); float l=dot(x,vec3(.3,.59,.11)); x=mix(vec3(l),x,sat); x=(x-.5)*con+.5;
        vec2 v=(u-.5)*vec2(.82,1.); x*=1.-vg*smoothstep(.12,.62,dot(v,v)*1.9); x+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.022; gl_FragColor=vec4(clamp(x,0.,1.),1.); }`);
  }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.sc, this.cam); }
  render(sn, cam, o) {
    const r = this.r;
    if (sn.wet && (o.wet ?? 0) > 0) { // mirror the world about y = 0 and look at it with the same camera
      const v = (sn.hideInReflection || []).filter((m) => m.visible); v.forEach((m) => m.visible = false); sn.world.scale.y = -1; r.setRenderTarget(this.refl); r.render(sn.scene, cam); sn.world.scale.y = 1; v.forEach((m) => m.visible = true);
      sn.wet.uR.value = this.refl.texture; 
    }
    if (sn.wet) sn.wet.uK.value = o.wet ?? 0;
    r.setRenderTarget(this.main); r.render(sn.scene, cam);
    const d = this.mDof.uniforms; d.s.value = this.main.texture; d.d.value = this.main.depthTexture; d.f.value = o.focus ?? 6; d.k.value = o.blur ?? 0; d.n.value = cam.near; d.r.value = cam.far; this.pass(this.mDof, this.dof);
    this.mBright.uniforms.s.value = this.dof.texture; this.mBright.uniforms.th.value = o.th ?? .9; this.pass(this.mBright, this.b[0]);
    const bl = (a, b, s) => { const u = this.mBlur.uniforms; u.s.value = a.texture; u.dir.value.set(s / a.width, 0); this.pass(this.mBlur, b); u.s.value = b.texture; u.dir.value.set(0, s / a.height); this.pass(this.mBlur, a); };
    bl(this.b[0], this.b[1], 1); this.mBlur.uniforms.s.value = this.b[0].texture; this.mBlur.uniforms.dir.value.set(1 / this.b[0].width, 0); this.pass(this.mBlur, this.c[0]); bl(this.c[0], this.c[1], 1.3);
    const f = this.mFin.uniforms; f.s.value = this.dof.texture; f.b.value = this.b[0].texture; f.c.value = this.c[0].texture;
    f.ex.value = o.ex ?? 1; f.bl.value = o.bloom ?? .5; f.sat.value = o.sat ?? 1.12; f.con.value = o.con ?? 1.06; f.tint.value.set(...(o.tint || [1, 1, 1])); f.lift.value.set(...(o.lift || [0, 0, 0])); f.vg.value = o.vg ?? .4; f.t.value = o.t; f.zoom.value = o.zoom ?? 1; f.fl.value = o.flash ?? 0; f.ab.value = o.ab ?? 0;
    this.pass(this.mFin, null);
  }
}
// ground / water material that mixes in the mirror image
export function wetMat(base, W, H, o = {}) {
  const w = { uR: { value: null }, uK: { value: 0 }, uT: U.t, uRes: { value: new THREE.Vector2(W, H) } }; const { rough = .012, full = false } = o;
  base.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, w);
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp0=vec4(position,1.);\n#ifdef USE_INSTANCING\n wp0=instanceMatrix*wp0;\n#endif\n vWp=(modelMatrix*wp0).xyz;');
    sh.fragmentShader = `varying vec3 vWp; uniform sampler2D uR; uniform float uK,uT; uniform vec2 uRes;
      float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n` +
      sh.fragmentShader.replace('#include <opaque_fragment>', `if(uK>0.){ vec2 p=vWp.xz; vec2 d=vec2(nn(p*${full ? '1.1' : '4.'}+uT*1.3)-.5,nn(p*${full ? '2.2' : '5.'}-uT*1.7)-.5)*${rough.toFixed(4)}; ${full ? 'd.y*=2.4;' : ''}
        vec3 rf=texture2D(uR,gl_FragCoord.xy/uRes+d).rgb; float m=${full ? '1.' : 'smoothstep(.34,.6,nn(p*.55)*.75+nn(p*2.1)*.25)'};
        float fr=pow(1.-clamp(normalize(cameraPosition-vWp).y,0.,1.),2.); outgoingLight*=mix(1.,.62,uK); outgoingLight=mix(outgoingLight,rf,uK*(${full ? '.55+.4*fr' : '(.16+.62*m)*(.45+.55*fr)'})); }
      #include <opaque_fragment>`);
  }; return w;
}
