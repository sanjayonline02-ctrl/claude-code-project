// Sets for "Barsaat": village halt at sunset, courtyard in the rain, train window at night, viaduct under the cloud face.
import { THREE, Vox, vmat, glow, plastic, windy, inst, put, cube, rbox, makeSky, cloudGeo, wetMat, makeRain, drawFace, hash, hash3, noise2, noise, clamp, lerp, smooth, easeOut, easeIO, inv, U } from './engine.js';

function wrap({ sky, fog, fogN, fogF, hemi, sun, fill }) {
  const scene = new THREE.Scene(), world = new THREE.Group(); scene.add(world);
  scene.fog = new THREE.Fog(fog, fogN, fogF); const s = { scene, world, sky: makeSky(...sky) }; world.add(s.sky);
  s.hemi = new THREE.HemisphereLight(...hemi); s.sun = new THREE.DirectionalLight(...sun.c); s.dir = new THREE.Vector3(...sun.p).normalize(); s.sun.castShadow = true;
  s.sun.shadow.mapSize.set(2048, 2048); s.sun.shadow.bias = -.0004; s.sun.shadow.normalBias = .03; s.fill = new THREE.DirectionalLight(...fill.c); s.fill.position.set(...fill.p);
  world.add(s.hemi, s.sun, s.sun.target, s.fill, s.fill.target);
  s.shadow = (x, y, z, r) => { const c = s.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 140 }); c.updateProjectionMatrix(); s.sun.target.position.set(x, y, z); s.sun.position.copy(s.dir).multiplyScalar(60).add(s.sun.target.position); };
  return s;
}
const at = (m, x, y, z, ry = 0, sc = 1) => { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(sc); return m; };

function mustard(n, f) { // f(i) -> [x, y, z, scale] or null
  const v = new Vox(.09);
  v.box(0, 0, 0, 0, 9, 0, '#4f8a2e'); [[1, 3, 0], [2, 4, 0], [-1, 5, 0], [-2, 6, 0], [0, 4, 1], [0, 5, 2], [0, 6, -1]].forEach(([a, b, c]) => v.set(a, b, c, '#66a53a'));
  [[0, 10, 0], [1, 10, 0], [0, 10, 1], [-1, 9, 0], [0, 11, 0], [0, 9, -1], [-2, 7, 0], [2, 5, 0], [0, 6, 2]].forEach(([a, b, c], i) => v.set(a, b, c, i % 3 ? '#ffd21f' : '#ffb400'));
  const m = inst(v.geo({ ox: -.5, oz: -.5 }), windy(vmat(), .16), n, false); m.receiveShadow = true;
  for (let i = 0; i < n; i++) { const p = f(i); if (p) put(m, i, p[0], p[1], p[2], p[3], p[3] * (.85 + .4 * hash(i, 30)), p[3], 0, hash(i, 31) * 6.28); else put(m, i, 0, -99, 0, 0); } return m;
}
function tree(seed, h, R, cell = .3, cols = ['#2f7d3a', '#3b9145', '#256a33', '#4aa24c'], trunk = '#6b4630') {
  const v = new Vox(cell), blobs = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, r = i ? R * (.35 + .45 * hash(seed + i, 1)) : 0; blobs.push([Math.cos(a) * r, h + (hash(seed + i, 2) - .25) * R * .8, Math.sin(a) * r, R * (.45 + .3 * hash(seed + i, 3))]); }
  const q = Math.ceil(R * 1.7); for (let x = -q; x <= q; x++) for (let y = Math.floor(h - R); y <= h + R * 1.6; y++) for (let z = -q; z <= q; z++) for (const [a, b, c, r] of blobs) { const d = (x - a) ** 2 + ((y - b) * 1.25) ** 2 + (z - c) ** 2; if (d < r * r * (.82 + .35 * hash3(x, y, z, seed))) { if (hash3(x, y, z, 5) > .1) v.set(x, y, z, cols[(hash3(x, y, z, 6) * 4) | 0]); break; } }
  for (let y = 0; y < h; y++) { const w = y < 2 ? 2 : 1; v.box(-w, y, -w, w, y, w, (x, yy, z) => (w === 2 && Math.abs(x) + Math.abs(z) > 2) ? undefined : hash3(x, yy, z, 7) < .3 ? '#53351f' : trunk); }
  return v.mesh({ ox: -.5, oz: -.5 });
}
function hills(col, seed, z, H, cell = 5) { const v = new Vox(cell); for (let x = -46; x <= 46; x++) { const h = Math.round((noise2(x * .11, seed, seed) * .75 + noise2(x * .33, 9, seed) * .25) * H); for (let y = 0; y <= h; y++) for (let k = 0; k < 2; k++) v.set(x, y, -k * 2, col); } const m = v.mesh({ jitter: .05 }, null, false); m.position.set(0, -2, z); return m; }
export function pixText(txt, w, h, bg, fg, font, border) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = h * .05; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; txt.forEach(([s, y, z]) => { g.font = `${font === 'Press' ? 400 : 800} ${z * h}px ${font}`; g.fillText(s, w / 2, h * y); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ------------------------------------------------------------------------------------------------ train
const cs = .15;
const WINX = [16, 28, 40];                       // first cell of each window; doors sit at both ends
export function coach({ lit = 1, seats = true } = {}) {
  const g = new THREE.Group(), v = new Vox(cs), L = 60;
  const hole = (x, y) => (WINX.some((w) => x >= w && x < w + 8) && y >= 14 && y <= 21) || ((x >= 3 && x <= 10 || x >= 49 && x <= 56) && y >= 7 && y <= 24);
  v.box(0, 6, 0, L - 1, 29, 17, (x, y, z) => {
    const edge = x === 0 || x === L - 1 || z === 0 || z === 17 || y === 6 || y >= 28; if (!edge) return undefined;
    if (y >= 28) { if (y === 29 && (z < 2 || z > 15)) return undefined; return '#8d8f98'; }
    if (y === 6) return '#4a3b36';
    if ((z === 0 || z === 17) && hole(x, y)) return undefined;
    if (z === 0 || z === 17) { const near = hole(x + 1, y) || hole(x - 1, y) || hole(x, y + 1) || hole(x, y - 1); if (near) return '#e9d9a8'; }
    if (y === 12 || y === 23) return '#f0c04a'; if (y > 12 && y < 23) return '#a31f2c'; if (y >= 26) return '#e9d9a8'; return '#7d1624';
  });
  g.add(v.mesh({ ox: -L / 2, oz: -9 }));
  const wv = new Vox(cs); for (const x of [6, 13, 45, 52]) for (const z of [2, 14]) wv.box(x - 2, 0, z, x + 2, 4, z + 1, (a, b) => (Math.abs(a - x) + Math.abs(b - 2) > 3 ? undefined : a === x && b === 2 ? '#b9bcc6' : '#2a2c33')); wv.box(3, 5, 3, 56, 5, 14, '#25262c'); g.add(wv.mesh({ ox: -L / 2, oz: -9 }));
  const inner = new THREE.Mesh(new THREE.BoxGeometry(L * cs - .35, 3.0, .05), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb35a').multiplyScalar(lit) })); inner.position.set(0, 2.6, -.2); g.add(inner); g.userData.inner = inner;
  if (seats) { const sv = new Vox(cs); for (const w of WINX) sv.box(w - 2, 7, 8, w - 1, 17, 14, '#2b5f8f'); g.add(sv.mesh({ ox: -L / 2, oz: -9 })); }
  return g;
}
export function loco() {
  const g = new THREE.Group(), v = new Vox(cs), B = '#1f3f38', K = '#23252c', Y = '#f0b83c', R = '#c3202e';
  for (let x = 14; x < 44; x++) for (let y = 7; y <= 19; y++) for (let z = 2; z <= 14; z++) { const d = Math.hypot(y - 13, z - 8); if (d < 6.4) v.set(x, y, z, x % 9 === 0 ? Y : x > 41 ? K : B); }
  v.box(0, 6, 0, 13, 28, 16, (x, y, z) => { const e = x === 0 || x === 13 || z === 0 || z === 16 || y >= 27 || y === 6; if (!e) return undefined; if (x > 3 && x < 11 && y > 15 && y < 24 && (z === 0 || z === 16)) return undefined; return y >= 27 ? '#8d8f98' : y === 14 || y === 25 ? Y : R; });
  v.box(2, 27, -1, 11, 27, 17, '#8d8f98');
  for (let y = 19; y < 28; y++) { const r = y > 25 ? 2.7 : 1.9; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < r) v.set(37 + x, y, 8 + z, y === 25 ? Y : K); }
  for (let y = 19; y < 22; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.4) v.set(26 + x, y, 8 + z, Y);
  v.box(0, 5, 1, 46, 5, 15, K); v.box(44, 3, 0, 46, 5, 16, R); v.box(43, 11, 7, 44, 14, 10, Y);
  for (const x of [6, 15, 24]) for (const z of [0, 15]) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d < 4.4) v.set(x + a, 4 + b, z + (z ? 1 : -1) * 0, d > 3.3 ? '#b9bcc6' : d < 1.2 ? Y : (a === 0 || b === 0) ? R : K); }
  for (const x of [34, 40]) for (const z of [1, 15]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.6) v.set(x + a, 2 + b, z, a || b ? '#b9bcc6' : Y);
  g.add(v.mesh({ ox: -23, oz: -8.5 })); const lamp = rbox(.12, .4, .4, .03, glow('#ffe2a0', 6)); lamp.position.set(3.35, 1.9, 0); g.add(lamp); return g;
}
export function makeTrain(n, o) { const g = new THREE.Group(); const l = loco(); l.position.x = 8.2; g.add(l); g.coaches = []; for (let i = 0; i < n; i++) { const c = coach(o); c.position.x = -9.3 * i; g.add(c); g.coaches.push(c); } g.chimney = new THREE.Vector3(8.2 + (37 - 23) * cs + .07, 28 * cs, 0); return g; }
export function smoke(n, col, emis = 0) {
  const m = inst(cube, new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: emis, transparent: true, opacity: .94 }), n, false);
  m.update = (t, posAt, { rate = 9, life = 4.2, drift = [-1.2, 1.5, -.5], size = .55, sc = 1 } = {}) => {
    for (let i = 0; i < n; i++) { const k = Math.floor(t * rate) - i, te = k / rate, a = (t - te) / life; if (a > 1 || a < 0) { put(m, i, 0, -99, 0, 0); continue; } const [px, py, pz] = posAt(te), T = t - te; const sz = size * sc * (.4 + 1.5 * Math.sqrt(a)) * (1 - smooth(.55, 1, a)) * (.7 + .6 * hash(k, 3));
      put(m, i, px + sc * (drift[0] * T + (hash(k, 4) - .5) * (.4 + 1.6 * a)), py + sc * (drift[1] * T * (1 - .25 * a) + .2), pz + sc * (drift[2] * T + (hash(k, 5) - .5) * (.4 + 1.6 * a)), sz, sz, sz, hash(k, 6) * 1.2, hash(k, 7) * 3 + T * .4, 0); } m.instanceMatrix.needsUpdate = true;
  }; return m;
}

// ------------------------------------------------------------------------------------------------ A: the halt
export function station() {
  const s = wrap({ sky: ['#4a3f9a', '#f0719a', '#ffb45a'], fog: '#ff9e6a', fogN: 40, fogF: 260, hemi: ['#ffb9c8', '#8a5a6a', 1.55], sun: { c: ['#ffb066', 4.2], p: [-.28, .42, -1] }, fill: { c: ['#ffd3bd', 1.75], p: [3, 5, 9] } }), w = s.world;
  // sun: a stepped disc of cubes
  const sv = new Vox(3); for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) if (Math.hypot(x, y) < 9.3) sv.set(x, y, 0, Math.hypot(x, y) > 7.6 ? '#ff9a3a' : '#ffd98a');
  s.sunDisc = new THREE.Mesh(sv.geo({ jitter: .04, ao: false }), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: new THREE.Color(2.3, 1.75, 1.25) })); s.sunDisc.position.set(-18, 74, -330); w.add(s.sunDisc);
  // clouds lit from below by the sun
  s.clouds = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(cloudGeo(i * 11 + 3, 4 + (i % 3), 2.4), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, color: '#ffb7a8', emissive: '#ff6f61', emissiveIntensity: .32 })); m.position.set((i - 3.5) * 34 + 8, 96 + (i * 37 % 70), -230 - (i % 3) * 25); m.scale.setScalar(.8 + .5 * hash(i, 2)); w.add(m); s.clouds.push(m); }
  w.add(hills('#a9527c', 3, -235, 9)); w.add(hills('#7d3f6e', 8, -180, 5));
  // ground, field
  const gr = new Vox(1); for (let x = -46; x <= 46; x++) for (let z = -60; z <= -1; z++) gr.set(x, -1, z, hash3(x, 0, z) < .5 ? '#7a9a3a' : '#6b8a33'); for (let x = -46; x <= 46; x++) for (let z = -2; z <= 1; z++) gr.set(x, -1, z, hash3(x, 1, z) < .5 ? '#8b7a72' : '#77675f'); w.add(gr.mesh());
  w.add(mustard(4200, (i) => { const z = -3.2 - Math.pow(hash(i, 1), 1.5) * 42; return [(hash(i, 2) - .5) * (26 + -z * 1.7), 0, z, .95 + .5 * hash(i, 3)]; }));
  // tracks
  const tr = new Vox(.15); for (let x = -260; x < 260; x++) { for (const z of [-5, 5]) tr.set(x, 2, z, '#b7a7a5'); if (((x % 6) + 6) % 6 < 2) tr.box(x, 1, -8, x, 1, 8, '#5b3a2b'); } w.add(tr.mesh({ oy: -1.4 }));
  const bal = inst(cube, new THREE.MeshLambertMaterial({}), 900); const bc = new THREE.Color(); for (let i = 0; i < 900; i++) { const k = .1 + .1 * hash(i, 1); put(bal, i, (hash(i, 2) - .5) * 60, .03, (hash(i, 3) - .5) * 2.8, k, k, k, hash(i, 4) * 3, hash(i, 5) * 3); bal.setColorAt(i, bc.set('#9a8a84').multiplyScalar(.6 + .7 * hash(i, 6))); } w.add(bal);
  // platform: tiles with a yellow safety line
  const pv = new Vox(.5); for (let x = -70; x < 70; x++) for (let z = 0; z < 26; z++) for (let y = 0; y < 2; y++) if (y === 1 || z === 0) pv.set(x, y, z, z === 0 ? '#e8dcc8' : z === 2 ? '#ffc62e' : (((x >> 1) + (z >> 1)) & 1) ? '#c98a6b' : '#b97a5e'); w.add(at(pv.mesh({}), 0, 0, 1.75));
  // station board: yellow with black letters
  const bd = new THREE.Group(), tx = pixText([['यादपुर', .36, .42], ['YAADPUR', .76, .26]], 768, 384, '#ffcf1f', '#1a1207', '"Baloo 2"', '#1a1207'); const bm = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.35, .12), [0, 1, 2, 3, 4, 5].map((i) => i === 4 ? new THREE.MeshLambertMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .25 }) : new THREE.MeshLambertMaterial({ color: '#d8a80c' }))); bm.position.y = 2.35; bm.castShadow = true; bd.add(bm); for (const q of [-1, 1]) { const p = rbox(.16, 3.1, .16, .03, plastic('#7b4b34')); p.position.set(q * 1.15, 1.5, -.12); bd.add(p); } s.board = at(bd, 2.75, 1, 2.6, 0, .84); w.add(bd);
  // lamps, bench, luggage cart, tree
  s.lamps = []; for (const x of [-15, -8.5, 11, 18]) { const l = new THREE.Group(); const p = rbox(.16, 4.4, .16, .03, plastic('#2f4a45')); p.position.y = 2.2; const c = rbox(.6, .1, .6, .03, plastic('#2f4a45')); c.position.y = 4.95; const b = rbox(.42, .46, .42, .05, glow('#ffd68a', 3.4)); b.position.y = 4.66; l.add(p, c, b); w.add(at(l, x, 1, 4.6)); }
  const bv = new Vox(.12); bv.box(0, 0, 0, 1, 4, 5, '#3d3a45'); bv.box(17, 0, 0, 18, 4, 5, '#3d3a45'); bv.box(0, 5, 0, 18, 5, 6, (x, y, z) => z % 2 ? '#a4653a' : '#8d5431'); bv.box(0, 6, 0, 18, 11, 0, (x, y) => y % 2 ? '#a4653a' : '#8d5431'); w.add(at(bv.mesh(), -6.4, 1, 5.4));
  s.tree = at(tree(4, 13, 7, .32, ['#4b8a3c', '#5c9c40', '#3c7734', '#7dae49']), -6.5, 0, -4.4); w.add(s.tree); w.add(at(tree(9, 10, 6, .36, ['#4b8a3c', '#5c9c40', '#3c7734', '#7dae49']), 10, 0, -9)); w.add(at(tree(14, 11, 6, .4, ['#4b8a3c', '#5c9c40', '#3c7734', '#7dae49']), 26, 0, -7)); w.add(at(tree(12, 11, 6, .4, ['#4b8a3c', '#5c9c40', '#3c7734', '#7dae49']), 40, 0, 7));
  s.train = makeTrain(4, { lit: .85 }); w.add(s.train); s.smoke = smoke(70, '#fff0ea', .18); w.add(s.smoke);
  // dust motes / petals in the light
  s.motes = inst(cube, glow('#ffd58a', 1.6), 90, false); w.add(s.motes); s.moteUp = (t, cx, cy, cz) => { for (let i = 0; i < 90; i++) { const k = .018 + .02 * hash(i, 1); put(s.motes, i, cx + ((hash(i, 2) * 9 + t * (.3 + .4 * hash(i, 3))) % 9) - 4.5, cy + (hash(i, 4) - .4) * 5 + Math.sin(t + i) * .2, cz + (hash(i, 5) - .5) * 7, k, k, k, t + i, t * .7, 0); } s.motes.instanceMatrix.needsUpdate = true; };
  // the heart
  const H = []; for (let x = -12; x <= 12; x++) for (let y = -13; y <= 11; y++) { const a = x / 10.4, b = (y + .8) / 10.4, q = Math.pow(a * a + b * b - 1, 3) - a * a * b * b * b; if (q > 0) continue; const dz = q < -.25 ? 3 : q < -.04 ? 2 : 1; for (let z = -dz; z <= dz; z++) if (Math.abs(z) === dz || q > -.12) H.push([x, y, z]); }
  s.heartCells = H; const hm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35, emissive: '#ff1535', emissiveIntensity: .42 }); s.heart = inst(cube, hm, H.length); H.forEach(([x, y, z], i) => s.heart.setColorAt(i, bc.set(y > 5 && x < -3 && x > -8 && z > 0 ? '#ff8a96' : hash3(x, y, z) < .25 ? '#d80f30' : '#f0183c'))); w.add(s.heart);
  s.heartLight = new THREE.PointLight('#ff3048', 0, 22, 1.4); w.add(s.heartLight);
  const zig = (y) => [0, 1, 2, 1, 0, -1, -2, -1][((y % 8) + 8) % 8] * .8;
  s.heartUp = (t, cy, cz, tb) => { // tb = the moment it breaks
    const cell = .235, tau = Math.max(0, t - tb), slow = tau < .25 ? tau : .25 + (tau - .25) * .62, crack = inv(tb - .55, tb, t), bp = .882, ph = ((t - .3) % bp) / bp, pulse = t < tb ? 1 + .07 * Math.exp(-ph * 6) + .04 * Math.exp(-((ph + .68) % 1) * 7) : 1;
    H.forEach(([x, y, z], i) => {
      const side = x + .01 < zig(y) ? -1 : 1, dist = Math.abs(x - zig(y)), rel = Math.max(0, slow - .03 - dist * .028 - hash(i, 1) * .22), sep = .1 * easeOut(crack) * (y + 13) / 24 + .55 * easeOut(slow * 1.6) * (y > -8 ? 1 : .4);
      let px = (x * cell + side * sep) * pulse, py = cy + y * cell * pulse, pz = cz + z * cell * pulse, k = cell * pulse * .985; let r = 0;
      if (rel > 0) { const vx = side * (.2 + 2.1 * hash(i, 2)) + x * .07, vy = .7 + 3 * hash(i, 3) + y * .07, vz = (hash(i, 4) - .25) * 5.2; px += vx * rel; py += vy * rel - 3.7 * rel * rel; pz += vz * rel; r = rel * (2 + 5 * hash(i, 5)); const fl = pz > 1.8 ? 1.1 : .14; if (py < fl) { py = fl + Math.abs(Math.sin(rel * 6 + i)) * .12 * Math.exp(-rel); r = 1.57 * Math.round(r / 1.57); } }
      put(s.heart, i, px, py, pz, k, k, k, r, r * .7 * side, 0);
    }); s.heart.instanceMatrix.needsUpdate = true;
  }; s.heart.visible = false;
  return s;
}

// ------------------------------------------------------------------------------------------------ B: courtyard
export function courtyard(W, Hh) {
  const s = wrap({ sky: ['#0d1c44', '#1f4f86', '#4f8fa8', 1], fog: '#3a7492', fogN: 14, fogF: 95, hemi: ['#8fc4ee', '#2c4458', 1.75], sun: { c: ['#a8d4ff', 1.9], p: [-.6, 1, .45] }, fill: { c: ['#ffc48a', .9], p: [5, 3, 6] } }), w = s.world; s.hideInReflection = [];
  // ground: wet tiles
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const bx = (x + ((y >> 4) & 1) * 8) >> 4, by = y >> 4, e = ((x + ((y >> 4) & 1) * 8) & 15) === 0 || (y & 15) === 0; const q = (.72 + .35 * hash3(bx, by, 0, 3)) * (.9 + .15 * hash3(x, y, 0, 4)) * (e ? .62 : 1); g.fillStyle = `rgb(${176 * q | 0},${128 * q | 0},${98 * q | 0})`; g.fillRect(x, y, 1, 1); }
  const gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(12, 12); gt.magFilter = THREE.NearestFilter; gt.anisotropy = 8;
  const gm = new THREE.MeshLambertMaterial({ map: gt }); s.wet = wetMat(gm, W, Hh, { rough: .014 }); const gp = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), gm); gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; w.add(gp); s.hideInReflection.push(gp);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: '#4f7a3c' })); far.rotation.x = -Math.PI / 2; far.position.y = -.06; w.add(far); s.hideInReflection.push(far);
  w.add(mustard(2600, (i) => { const a = -2.95 + 2.75 * hash(i, 1), r = 9.5 + Math.pow(hash(i, 2), 1.4) * 26; return [Math.cos(a) * r, 0, Math.sin(a) * r, 1 + .5 * hash(i, 3)]; }));
  w.add(hills('#2a5f7a', 5, -130, 8, 4)); 
  // mud house with folk-art walls
  const h = new Vox(.25), X = 22, Y = 15, Z = 14; h.box(0, 0, 0, X, Y, Z, (x, y, z) => { if (x > 0 && x < X && z > 0 && z < Z) return undefined; if (z === Z) { if (x >= 9 && x <= 13 && y < 10) return x === 9 || x === 13 || y === 9 ? '#f4e6c8' : undefined; for (const a of [3, 17]) if (x >= a && x <= a + 3 && y >= 5 && y <= 9) return undefined; for (const a of [3, 17]) if (x >= a - 1 && x <= a + 4 && y >= 4 && y <= 10) return '#f4e6c8'; if (y === 2 || y === 12) return (x % 2) ? '#f4e6c8' : '#b3432b'; if (y < 2) return '#8f3a26'; if (y === 13 && x % 3 === 0) return '#f4e6c8'; } if (y < 2) return '#8f3a26'; return '#c8794a'; });
  for (let k = 0; k < 9; k++) h.box(-2, Y + 1 + k, -2 + k, X + 2, Y + 1 + k, Z + 2 - k, (x, y, z) => (z === -2 + k || z === Z + 2 - k || z === -1 + k || z === Z + 1 - k || x === -2 || x === X + 2 || k === 8) ? (hash3(x, y, z) < .4 ? '#a5793c' : (k + z) % 2 ? '#c39a50' : '#b38843') : undefined);
  const hs = h.mesh(); w.add(at(hs, -8.6, 0, -8.6)); const lit = glow('#ffae4a', 2.1); for (const [a, b, cc2, d] of [[-7.35, 1.9, 1.15, 1.3], [-3.85, 1.9, 1.15, 1.3], [-5.72, 1.1, .85, 2.3]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(cc2, d), lit); p.position.set(a, b, -5.35); w.add(p); }
  const bars = new Vox(.0625); bars.box(0, 0, 0, 15, 19, 0, (x, y) => (x % 5 === 0 || y % 10 === 9) ? '#2f6f8f' : undefined); w.add(at(bars.mesh(), -7.88, 1.25, -5.05)); w.add(at(bars.mesh(), -4.38, 1.25, -5.05));
  // marigold garland along the eave
  const gv = inst(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshLambertMaterial({}), 70); const cc = new THREE.Color(); for (let i = 0; i < 70; i++) { const x = -8.9 + i * .092, y = 3.95 - .3 * Math.abs(Math.sin(i * .28)); put(gv, i, x, y, -4.55, .15); gv.setColorAt(i, cc.set(i % 5 === 0 ? '#e8401c' : '#ffa51f')); } w.add(gv);
  // big tree with the swing branch
  s.tree = at(tree(21, 21, 11, .34, ['#1f6b46', '#2a8052', '#185a3c', '#36935a'], '#5d4030'), 4.6, 0, -2.6); w.add(s.tree); const br = new Vox(.34); br.box(-16, 0, 0, 1, 1, 1, (x, y, z) => (x < -13 && y ? undefined : hash3(x, y, z) < .3 ? '#4a3124' : '#5d4030')); s.branch = at(br.mesh(), 4.6, 6.15, -.55); w.add(s.branch); w.add(at(tree(33, 13, 7, .38, ['#1f6b46', '#2a8052', '#185a3c', '#36935a']), -13, 0, -13)); w.add(at(tree(37, 12, 7, .4, ['#1f6b46', '#2a8052', '#185a3c', '#36935a']), 13, 0, -14));
  // swing
  s.swing = new THREE.Group(); s.swing.position.set(0, 6.3, -.2); w.add(s.swing); for (const q of [-1, 1]) { const r = rbox(.07, 5.45, .07, .02, plastic('#d9b36a')); r.position.set(q * .82, -2.72, 0); s.swing.add(r); for (let i = 0; i < 8; i++) { const f = rbox(.15, .15, .15, .04, plastic(i % 2 ? '#ffa51f' : '#e8401c')); f.position.set(q * .82, -.5 - i * .34, 0); s.swing.add(f); } } const st = rbox(1.9, .1, .62, .03, plastic('#8d5431')); st.position.y = -5.45; s.swing.add(st);
  // lanterns
  s.lights = []; const lan = (x, y, z, hang) => { const l = new THREE.Group(); l.add(at(rbox(.34, .07, .34, .02, plastic('#8a5a20')), 0, .24, 0), at(rbox(.27, .38, .27, .04, glow('#ffb347', 4)), 0, 0, 0), at(rbox(.34, .07, .34, .02, plastic('#8a5a20')), 0, -.24, 0)); if (hang) l.add(at(rbox(.03, hang, .03, .005, plastic('#4a3124')), 0, .26 + hang / 2, 0)); w.add(at(l, x, y, z)); const p = new THREE.PointLight('#ff9d3c', 9, 11, 1.6); p.position.set(x, y, z + .4); w.add(p); s.lights.push(p); };
  lan(2.5, 4.2, .3, 1.9); lan(-1.9, 4.7, -.4, 1.4); lan(-2.9, 3, -4.2, 1);
  // pots, tulsi, charpai
  const pot = new Vox(.09); for (let y = 0; y < 9; y++) { const r = [2.4, 3.4, 4, 4.2, 3.8, 3, 2, 2.4, 2.6][y]; for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) < r) pot.set(x, y, z, y === 4 ? '#f4e6c8' : '#b9532c'); } for (const [x, z, q] of [[-7.9, -4.2, 1.1], [-7.1, -4, .85], [-2.6, -4.7, 1.2]]) w.add(at(pot.mesh(), x, 0, z, 0, q));
  const tu = new Vox(.12); tu.box(-4, 0, -4, 4, 1, 4, '#f4e6c8'); tu.box(-3, 2, -3, 3, 8, 3, (x, y, z) => (y === 5 && (x + z) % 2) ? '#f4e6c8' : '#c2452e'); tu.box(-4, 9, -4, 4, 9, 4, '#f4e6c8'); for (let x = -4; x <= 4; x++) for (let y = 10; y < 18; y++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, (y - 13.5) * .9, z) < 4 && hash3(x, y, z) > .35) tu.set(x, y, z, '#3f9a4a'); w.add(at(tu.mesh({ ox: -.5, oz: -.5 }), 3.4, 0, -5.6));
  // storm clouds
  s.clouds = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(cloudGeo(i * 7 + 50, 5, 1.5), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, color: '#6f93b8', emissive: '#27466b', emissiveIntensity: .5 })); m.position.set((i - 4) * 17 + (i % 2) * 6, 33 + (i * 29 % 24), -72 - (i % 3) * 12); w.add(m); s.clouds.push(m); }
  s.rain = makeRain(1700, [17, 12, 17], 190); w.add(s.rain); s.hideInReflection.push(s.rain);
  // paper boats
  const bt = () => { const v = new Vox(.055); for (let y = 0; y < 4; y++) { const q = 4 + y; for (let x = -q; x <= q; x++) { const e = Math.abs(x) > q - 3 ? 0 : 1 + (y > 1 ? 1 : 0); for (let z = -e; z <= e; z++) if (y === 0 || Math.abs(z) === e) v.set(x, y, z, '#fdf6e6'); } } for (let y = 1; y < 9; y++) for (let x = -(8 - y) / 2 | 0; x <= (8 - y) / 2; x++) v.set(x, y, 0, '#e9f1fb'); v.set(0, 9, 0, '#e8264a'); const m = v.mesh(); w.add(m); return m; }; s.boats = [bt(), bt(), bt()];
  return s;
}

// ------------------------------------------------------------------------------------------------ C: train window at night
export function window_() {
  const s = wrap({ sky: ['#060d24', '#122a52', '#234a6e'], fog: '#16304f', fogN: 10, fogF: 60, hemi: ['#86b4e8', '#1c2a44', 1.25], sun: { c: ['#9cc8ff', 1.7], p: [-.5, .9, 1] }, fill: { c: ['#ffd9b8', 1.3], p: [2, 1, 6] } }), w = s.world;
  s.coach = coach({ lit: 1.05, seats: false }); w.add(s.coach); s.warm = new THREE.PointLight('#ffb35a', 7, 6, 1.5); s.warm.position.set(.2, 3.5, .95); w.add(s.warm); s.pass = new THREE.PointLight('#ffd9a0', 0, 12, 1.4); w.add(s.pass);
  // window frame, sill and guard bars on the neighbours
  for (const wx of WINX) { const x0 = (wx - 30) * cs, f = new THREE.Group(); for (const [x, y, a, b] of [[.6, -.03, 1.36, .1], [.6, 1.23, 1.36, .08], [-.03, .6, .08, 1.3], [1.23, .6, .08, 1.3]]) f.add(at(rbox(a, b, .14, .02, plastic('#f0c04a')), x, y, 0)); if (wx !== 28) for (let k = 1; k < 5; k++) f.add(at(rbox(1.2, .035, .035, .01, plastic('#c9ccd6')), .6, k * .24, 0)); w.add(at(f, x0, 14 * cs, 1.37)); }
  s.rain = makeRain(1000, [12, 9, 2.4], 1); w.add(s.rain);
  s.beads = inst(cube, new THREE.MeshStandardMaterial({ color: '#cfeaff', emissive: '#6fb8ff', emissiveIntensity: .5, transparent: true, opacity: .85 }), 170, false); w.add(s.beads);
  s.beadUp = (t) => { for (let i = 0; i < 170; i++) { const v = .25 + .5 * hash(i, 1), y = 4.1 - ((t * v + hash(i, 2) * 3.2) % 3.2), x = (hash(i, 3) - .5) * 6 - (4.1 - y) * .35; const ix = x + 4.5, cell = ix / cs, hole = WINX.some((q) => cell > q - .6 && cell < q + 8.6) && y > 2 && y < 3.4; put(s.beads, i, x, y, 1.365, hole ? 0 : .028 + .02 * hash(i, 4), hole ? 0 : .05 + .05 * hash(i, 5), .02); } s.beads.instanceMatrix.needsUpdate = true; };
  // telegraph poles rushing past close to the lens
  s.pole = rbox(.16, 8, .16, .02, plastic('#0c1524')); w.add(s.pole);
  return s;
}

// ------------------------------------------------------------------------------------------------ D: viaduct under the cloud face
export function drawPortrait(g, S, o = {}) { // S x S canvas, head + hair + odhni
  const { girl = true } = o; g.save(); const R = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x * S, y * S, w * S, h * S, r * S); g.fill(); };
  if (girl) { R(.1, .05, .8, .93, .2, '#e01f4a'); R(.135, .085, .73, .9, .17, '#ffc23a'); R(.16, .11, .68, .88, .15, '#241318'); } else { R(.2, .07, .6, .5, .1, '#241318'); R(.12, .86, .76, .2, .05, '#efe6d2'); }
  R(.225, .2, .55, .62, .1, girl ? '#f0b486' : '#cf8d5f');
  if (girl) { g.fillStyle = '#241318'; g.beginPath(); g.moveTo(.5 * S, .17 * S); g.lineTo(.2 * S, .17 * S); g.lineTo(.2 * S, .5 * S); g.quadraticCurveTo(.27 * S, .33 * S, .5 * S, .25 * S); g.quadraticCurveTo(.73 * S, .33 * S, .8 * S, .5 * S); g.lineTo(.8 * S, .17 * S); g.fill(); R(.485, .16, .03, .12, .01, '#ffc23a'); R(.462, .26, .076, .06, .02, '#ffc23a'); R(.2, .6, .05, .12, .02, '#ffc23a'); R(.75, .6, .05, .12, .02, '#ffc23a'); R(.3, .82, .4, .2, .02, '#f2941c'); } else R(.2, .1, .6, .17, .05, '#241318');
  g.translate(.225 * S, .2 * S); drawFace(g, .55 * S, .62 * S, { girl, detail: true, ...o.face }); g.restore();
}
export function viaduct(W, Hh) {
  const s = wrap({ sky: ['#070f2c', '#16376a', '#3f86a6', 1], fog: '#2f6c8e', fogN: 60, fogF: 420, hemi: ['#8cc0f0', '#1f3550', 1.5], sun: { c: ['#b8dcff', 2], p: [-.5, 1, .6] }, fill: { c: ['#8fb8ff', .6], p: [4, 2, 9] } }), w = s.world; s.hideInReflection = [];
  const wm = new THREE.MeshLambertMaterial({ color: '#0f2f4a' }); s.wet = wetMat(wm, W, Hh, { rough: .02, full: true }); const wp = new THREE.Mesh(new THREE.PlaneGeometry(1200, 700), wm); wp.rotation.x = -Math.PI / 2; wp.position.z = -200; w.add(wp); s.hideInReflection.push(wp);
  w.add(hills('#1f5068', 4, -260, 9, 6)); w.add(hills('#173f58', 11, -150, 5, 5));
  // stone viaduct with arches
  const v = new Vox(.5); for (let x = -90; x < 90; x++) for (let y = 0; y < 21; y++) { const p = ((x % 15) + 15) % 15 - 7, open = y < 17 && Math.abs(p) < 5.6 && (y < 11 || Math.hypot(p, (y - 11) * 1.0) < 5.7); if (open) continue; const z1 = y > 18 ? 4 : 3; for (let z = -z1; z <= z1; z++) if (Math.abs(z) === z1 || y === 20 || y < 17 && Math.abs(p) >= 5.6 && (Math.abs(p) < 6.7) || y >= 16) v.set(x, y, z, y === 18 ? '#c9b49a' : hash3(x >> 1, y, 0) < .35 ? '#8c7a70' : '#9c8a7c'); }
  const vm = v.mesh({ jitter: .1 }); w.add(at(vm, 0, 0, -34)); s.train = makeTrain(5, { lit: 1.7, seats: false }); s.train.position.set(0, 10.4, -34); w.add(s.train); s.smoke = smoke(80, '#c4dcf0', .25); w.add(s.smoke);
  s.reeds = mustard(500, (i) => { const x = (hash(i, 1) - .5) * 30, z = 9.5 + hash(i, 2) * 3; return Math.abs(x) < 2.2 + hash(i, 5) * 2 ? null : [x, -.4, z, 1.1 + .6 * hash(i, 3)]; }); w.add(s.reeds);
  s.clouds = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(cloudGeo(i * 5 + 90, 5, 3), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, color: '#7fa6cc', emissive: '#23456e', emissiveIntensity: .55 })); const l = i % 2 ? 1 : -1; m.position.set(l * (48 + (i * 17 % 40)), 28 + i * 9, -215 - (i % 3) * 14); w.add(m); s.clouds.push(m); }
  // the face: portrait sampled on a grid, one cloud cube per cell
  const N = 64, big = document.createElement('canvas'); big.width = big.height = 640; const sm = document.createElement('canvas'); sm.width = sm.height = N; const samp = (o) => { const g = big.getContext('2d'); g.clearRect(0, 0, 640, 640); drawPortrait(g, 640, o); const q = sm.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.clearRect(0, 0, N, N); q.drawImage(big, 0, 0, N, N); return q.getImageData(0, 0, N, N).data.slice(); };
  const A = samp({ face: { blink: 1, sad: 1, wet: 0 } }), B = samp({ face: { blink: 0, sad: 1, gy: .75, wet: .9 } }), M = samp({ face: { blink: .55, sad: 1, gy: .75, wet: .4 } }), cells = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (A[(j * N + i) * 4 + 3] > 120) cells.push([i, j]);
  const fm = new THREE.MeshLambertMaterial({ fog: false, emissive: '#9fc4ff', emissiveIntensity: .1 }); s.face = inst(cube, fm, cells.length, false); w.add(s.face); const c0 = new THREE.Color(), c1 = new THREE.Color(), ct = new THREE.Color('#8fb2d8');
  s.faceUp = (t, t0, tOpen) => {
    const k = 1.12, op = inv(tOpen, tOpen + .35, t), src = op < .3 ? A : op < .75 ? M : B, br = 1 + Math.sin(t * 1.5) * .008;
    cells.forEach(([i, j], n) => {
      const u = (i + .5) / N - .5, v2 = .5 - (j + .5) / N, r2 = clamp(1 - (u * u * 3.4 + v2 * v2 * 3.2)), z = 15 * Math.sqrt(r2), d = hash(n, 1) * .5 + (1 - r2) * .35 + Math.abs(v2) * .2, a = easeIO(inv(t0 + d, t0 + d + 1.15, t));
      const sx = u * N * k * 1.7 + (hash(n, 2) - .5) * 60, sy = (hash(n, 3) - .5) * 26 - 12 + v2 * 12, sz = (hash(n, 4) - .5) * 40, q = 1 - a, sw = Math.sin(a * 3.14) * 5;
      const p = (j * N + i) * 4; c0.setRGB(src[p] / 255, src[p + 1] / 255, src[p + 2] / 255, THREE.SRGBColorSpace); const l = .3 * c0.r + .59 * c0.g + .11 * c0.b; c1.setRGB(l * .2 + c0.r * 1.35, l * .35 + c0.g * .92, l * .55 + c0.b * .95); c1.lerp(ct, q * .95); c1.multiplyScalar(.92 + .16 * hash(n, 6)); s.face.setColorAt(n, c1);
      const e = k * lerp(1.7 * (.5 + hash(n, 5)), 1.03, a); put(s.face, n, lerp(sx, u * N * k * br, a) + sw * (hash(n, 7) - .5), lerp(sy, v2 * N * k * br, a) + sw * .3, lerp(sz, z, a), e, e, e * 1.6);
    }); s.face.instanceMatrix.needsUpdate = true; s.face.instanceColor.needsUpdate = true;
  }; s.face.position.set(0, 67, -165);
  // her tears: columns of bright cubes falling from the eyes to the lake
  s.tears = inst(cube, glow('#bfe6ff', 1.9), 130, false); w.add(s.tears); s.tearUp = (t, t0) => { for (let i = 0; i < 130; i++) { const sd = i % 2 ? 1 : -1, per = 2.1, ph = t / per + hash(i, 1), k = Math.floor(ph), a = ph - k, born = (k - hash(i, 1)) * per; if (born < t0) { put(s.tears, i, 0, -99, 0, 0); continue; } const y0 = 67 - 2.5, y = a < .3 ? y0 - a / .3 * 17 : y0 - 17 - Math.pow((a - .3) / .7, 1.7) * 52, sp = a < .3 ? 0 : (a - .3) * 9; const e = 1.05 * smooth(0, .08, a); put(s.tears, i, sd * 9.2 + (hash(i, 2) - .5) * (1.6 + sp), y, -165 + 15.6 + (a > .3 ? 2 : 0), e, e * (a > .3 ? 2.3 : 1.3), e); } s.tears.instanceMatrix.needsUpdate = true; };
  s.rain = makeRain(1500, [16, 14, 20], 170); w.add(s.rain); s.hideInReflection.push(s.rain);
  return s;
}

// ------------------------------------------------------------------------------------------------ E: the photo in her hands
export function photo() {
  const s = wrap({ sky: ['#4a3f9a', '#f0719a', '#ffb45a'], fog: '#c77a6a', fogN: 20, fogF: 60, hemi: ['#ffc4cc', '#7a4a5a', 1.7], sun: { c: ['#ffb877', 3.4], p: [-.7, 1, -.35] }, fill: { c: ['#ffd9c4', .8], p: [2, 6, 3] } }), w = s.world;
  const pv = new Vox(.5); pv.box(-12, 0, -14, 12, 0, 12, (x, y, z) => (((x >> 1) + (z >> 1)) & 1) ? '#c98a6b' : '#b97a5e'); w.add(at(pv.mesh(), 0, -2.6, 0)); const sk = new Vox(.11); for (let y = 0; y < 14; y++) { const r = 10 + (13 - y) * .55; for (let x = -19; x <= 19; x++) for (let z = -19; z <= 19; z++) { const d = Math.pow(Math.abs(x) ** 3.2 + Math.abs(z) ** 3.2, 1 / 3.2); if (d < r && d > r - 2) sk.set(x, y, z, y < 2 ? '#ffc23a' : y === 2 ? '#2a8f6c' : Math.round(Math.atan2(x, z) * 9) % 4 === 0 ? '#b40f35' : '#d3163f'); } } w.add(at(sk.mesh(), 0, -2.1, 2.7));
  const c = document.createElement('canvas'); c.width = 720; c.height = 860; const g = c.getContext('2d'); g.fillStyle = '#fbf4e4'; g.fillRect(0, 0, 720, 860); g.save(); g.beginPath(); g.rect(44, 44, 632, 640); g.clip(); const gr = g.createLinearGradient(0, 44, 0, 684); gr.addColorStop(0, '#7fd0f0'); gr.addColorStop(.7, '#ffe9a8'); g.fillStyle = gr; g.fillRect(0, 0, 720, 700); for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? '#ffcf2a' : '#7fae3c'; g.fillRect(hash(i, 1) * 720 | 0, 520 + hash(i, 2) * 170 | 0, 14, 14); }
  g.save(); g.translate(290, 180); g.rotate(.05); drawPortrait(g, 440, { girl: false, face: { girl: false, sad: 0, smile: 1 } }); g.restore(); g.save(); g.translate(0, 220); g.rotate(-.05); drawPortrait(g, 440, { girl: true, face: { sad: 0, smile: 1, blink: 1 } }); g.restore(); g.restore(); g.fillStyle = '#c21f3c'; g.textAlign = 'center'; g.font = '800 82px "Baloo 2"'; g.fillText('तू + मैं', 360, 790);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; s.ph = new THREE.Group(); w.add(s.ph); const pm = new THREE.Mesh(new THREE.BoxGeometry(1.5, .03, 1.79), [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? new THREE.MeshStandardMaterial({ map: tx, roughness: .4 }) : plastic('#fbf4e4'))); pm.castShadow = pm.receiveShadow = true; s.ph.add(pm);
  for (const q of [-1, 1]) { const a = new THREE.Group(); a.add(at(rbox(.36, .3, .42, .09, plastic('#f0b486')), 0, -.1, 0), at(rbox(.14, .12, .34, .05, plastic('#f0b486')), -q * .14, .1, -.05), at(rbox(.33, .29, .9, .06, plastic('#f0b486')), 0, -.14, .6)); ['#d3163f', '#ffc23a', '#2a8f6c', '#ffc23a', '#d3163f'].forEach((k, i) => a.add(at(rbox(.42, .38, .05, .015, plastic(k)), 0, -.14, .42 + i * .062))); a.position.set(q * .82, 0, .35); a.rotation.y = q * .32; s.ph.add(a); }
  s.dr = inst(cube, new THREE.MeshStandardMaterial({ color: '#aee4ff', emissive: '#55b8ff', emissiveIntensity: .5, roughness: .08, transparent: true, opacity: .9 }), 90, false); s.ph.add(s.dr);
  s.drUp = (t, t0) => { let n = 0; const D = [[.05, -.22, 0], [-.35, .1, .42], [.36, -.05, .7], [-.1, .32, .95], [.18, .15, 1.15]]; for (const [x, z, d] of D) { const T = t - t0 - d, h = .34; if (T < h) { const q = T / h; put(s.dr, n++, x, T < 0 ? -50 : .06 + 2.6 * (1 - q * q), z, .1, .15, .1); for (let k = 0; k < 14; k++) put(s.dr, n++, 0, -50, 0, 0); } else { const e = T - h; put(s.dr, n++, x, .03, z, .19 * Math.min(1, e * 12), .03, .17 * Math.min(1, e * 12)); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28 + x * 9, sp = .5 + .5 * hash(k, 3), y = .03 + e * 1.7 * sp - e * e * 4.2, ed = Math.min(e, 1.7 * sp / 4.2); put(s.dr, n++, x + Math.cos(a) * ed * .95 * sp, Math.max(.025, y), z + Math.sin(a) * ed * .95 * sp, .042 * (1 - .4 * hash(k, 5))); } } } while (n < 90) put(s.dr, n++, 0, -50, 0, 0); s.dr.instanceMatrix.needsUpdate = true; };
  return s;
}
