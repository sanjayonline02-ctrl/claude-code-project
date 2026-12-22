// Black box kit (engine v3): a crash field with the broken plane, the whole plane on an apron (tail cutaway), a cockpit seen through
// the windscreen, a test lab (bench, air cannon, furnace, pressure tank, read-out desk), the sea with a search ship, and the seabed.
// Same language as the other kits: flat toon solids with vertex colours, painted canvas textures, dark ink. Layout = blackboxData.ts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {CRASH, FUSE_A, FUSE_B, WING_C, PLANE_P, FUS_R, FUS_Y, FUS_X0, FUS_X1, CKP, LAB, BENCH, BENCH_H, BENCH_W, BENCH_D, CANNON, TARGET, FURNACE, TANK,
  DESK2, DESK2_H, DESK2_W, DESK2_D, SEA, SHIP_P, DECK_Y, SHIP_L, SHIP_W, DEEP, BB, type V3} from './blackboxData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', ORANGE = '#f27a1a';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };

// ---------------- painted textures ----------------
function speck(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, r = 2, rgb = '0,0,0') {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rgb},${a * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (0.4 + rnd()), 0, 7); g.fill(); } }
function paintGrass() {   // 4 m tile: dry grass with dirt
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(7); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '120,140,60' : '200,170,110'},${0.08 + rnd() * 0.1})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,90,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 6 - rnd() * 8); g.stroke(); }
  return tex(c, true);
}
function paintConcrete() {   // 4 m tile: apron concrete slabs
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(13); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,90,100' : '255,250,240'},${0.04 + rnd() * 0.06})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 80, 20 + rnd() * 40, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(40,40,50,.3)'; g.lineWidth = 3; g.strokeRect(2, 2, 508, 508); speck(g, 512, 512, 900, 0.12, rnd, 1.6);
  return tex(c, true);
}
function paintTiles() { const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(23); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 0.88 + rnd() * 0.12; g.fillStyle = `rgb(${255 * v | 0},${255 * v | 0},${252 * v | 0})`; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(40,30,40,.3)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); }
  speck(g, 256, 256, 300, 0.12, rnd, 1.5); return tex(c, true); }
function paintSand() { const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(31); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(150,120,80,.25)'; g.lineWidth = 3; for (let y = 10; y < 256; y += 22) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 20 + y) * 5); g.stroke(); }
  speck(g, 256, 256, 700, 0.18, rnd, 1.6, '120,90,60'); return tex(c, true); }
function paintWater() { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(17); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) { const x = rnd() * 512, y = rnd() * 512, w = 20 + rnd() * 60; g.strokeStyle = `rgba(255,255,255,${0.35 + rnd() * 0.4})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 7, x + w, y); g.stroke();
    g.strokeStyle = 'rgba(20,50,110,.25)'; g.beginPath(); g.moveTo(x + 4, y + 6); g.quadraticCurveTo(x + w / 2, y + 1, x + w - 4, y + 6); g.stroke(); }
  return tex(c, true); }
function paintDeepWall() { const c = cv(64, 512), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#7fd0e8'); gr.addColorStop(0.35, '#2f8ab8'); gr.addColorStop(0.75, '#16507e'); gr.addColorStop(1, '#0e3a62'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); return tex(c); }
function paintSky() {   // open sky over flat country: soft clouds, a band of far hills
  const c = cv(2048, 512), g = c.getContext('2d')!, rnd = R(5), gr = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#2f6fd0'], [0.4, '#5f9ae2'], [0.72, '#a9cdf0'], [0.88, '#d8e8f6'], [1, '#e8ecee']].forEach(([s, col]) => gr.addColorStop(s as number, col as string)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 20; i++) { const x = rnd() * 2048, y = 40 + rnd() * 200, s = 0.6 + rnd() * 1.3; g.fillStyle = 'rgba(255,255,255,.96)';
    for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x + j * 34 * s, y - Math.sin(j / 5 * Math.PI) * 18 * s, 44 * s, 26 * s, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(160,178,222,.5)'; g.fillRect(x - 40 * s, y + 8 * s, 240 * s, 10 * s); }
  g.fillStyle = 'rgba(120,150,170,.7)'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 32) g.lineTo(x, 470 - 30 * Math.sin(x / 140) - 18 * Math.sin(x / 47)); g.lineTo(2048, 512); g.fill();
  return tex(c, true);
}
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const signTex = (t: string, bg: string, fg: string) => card(`sign:${t}:${bg}`, 1024, 192, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = fg; fit(g, t, w - 90, 112); g.fillText(t, w / 2, h / 2 + 6); });
/** the box's front label */
const bbLabel = () => card('bb-label', 512, 256, (g, w, h) => {
  g.fillStyle = ORANGE; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf3e0'; for (const y of [26, h - 44]) g.fillRect(0, y, w, 18);
  g.fillStyle = INK; fit(g, 'FLIGHT RECORDER', w - 60, 60); g.fillText('FLIGHT RECORDER', w / 2, h * 0.42); fit(g, 'DO NOT OPEN', w - 120, 40); g.fillText('DO NOT OPEN', w / 2, h * 0.64); });
/** cockpit instrument glow seen through the windscreen */
const panelTex = () => card('ckp-panel', 1024, 256, (g, w, h) => {
  g.fillStyle = '#22262e'; g.fillRect(0, 0, w, h); const rnd = R(77);
  for (let i = 0; i < 8; i++) { const x = 70 + i * 126; g.fillStyle = '#0e1a2a'; g.fillRect(x - 50, 40, 100, 120); g.strokeStyle = '#5a6a7a'; g.lineWidth = 4; g.strokeRect(x - 50, 40, 100, 120);
    g.fillStyle = i % 3 === 0 ? '#3f8ad8' : '#2a8a4a'; g.fillRect(x - 40, 50, 80, 50); g.fillStyle = '#d8a83a'; g.fillRect(x - 40, 100, 80, 50); }
  for (let i = 0; i < 40; i++) { g.fillStyle = ['#f2c21a', '#e84a3a', '#4ad84a', '#ffffff'][Math.floor(rnd() * 4)]; g.fillRect(rnd() * w, 180 + rnd() * 60, 8, 8); } });

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 22), SPH = new THREE.SphereGeometry(1, 16, 12);
const CONE = new THREE.CylinderGeometry(0.35, 1, 1, 22), TOR = new THREE.TorusGeometry(1, 0.035, 6, 40), HALFCYL = new THREE.CylinderGeometry(1, 1, 1, 22, 1, false, 0, Math.PI);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0], uvs?: [number, number]) {
    _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s));
    const c = (geo.index ? geo.toNonIndexed() : geo.clone()); c.applyMatrix4(_m); const n = c.attributes.position.count, A = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) A.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(A, 3));
    if (uvs) { const P = c.attributes.position, N = c.attributes.normal, uv = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) uv.setXY(i, x / uvs[0], z / uvs[1]); else if (nx > 0.7) uv.setXY(i, z / uvs[0], y / uvs[1]); else uv.setXY(i, x / uvs[0], y / uvs[1]); } }
    (this.B[k] ??= []).push(c);
  }
  box(k: string, col: string, p: V3, s: V3, r?: V3, uvs?: [number, number]) { this.add(k, BOX, col, p, s, r, uvs); }
}
const dark = (c: string, k = 0.7) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const NOSHADE = ['ground', 'tiles', 'sand', 'water', 'noshade', 'deep'];
const MATS = () => ({col: lookToon({vertexColors: true}), noshade: lookToon({vertexColors: true}), ground: lookToon({map: paintGrass(), vertexColors: true}),
  concrete: lookToon({map: paintConcrete(), vertexColors: true}), tiles: lookToon({map: paintTiles(), vertexColors: true}), sand: lookToon({map: paintSand(), vertexColors: true}),
  deep: new THREE.MeshBasicMaterial({map: paintDeepWall(), fog: false})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !NOSHADE.includes(k) && k !== 'concrete'; m.receiveShadow = k !== 'deep'; m.frustumCulled = false; out.push(m); }
  return out;
}

// ---------------- the airliner (white, blue stripe), local: fuselage along x, nose +x, wheels on y 0 ----------------
const WHITE = '#f4f4f0', STRIPE = '#2a5f9a', BELLY = '#c8ccd4';
function fuselage(b: Build, x0: number, x1: number, y: number, r: number, windows = true, z0 = 0) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  b.add('col', CYL, WHITE, [cx, y, z0], [r, L, r], [0, 0, Math.PI / 2]);
  b.add('col', CYL, STRIPE, [cx, y - r * 0.12, z0], [r * 1.004, L, r * 1.004], [0, 0, Math.PI / 2]);   // stripe band (thin ring of the same tube, masked by white bands)
  b.add('col', CYL, WHITE, [cx, y + r * 0.2, z0], [r * 1.008, L, r * 1.008], [0, 0, Math.PI / 2]);
  b.add('col', CYL, BELLY, [cx, y - r * 0.5, z0], [r * 0.9, L, r * 0.9], [0, 0, Math.PI / 2]);
  if (windows) for (let x = x0 + 1.2; x < x1 - 1.0; x += 0.62) for (const s of [1, -1]) b.box('col', '#2c3a4a', [x, y + 0.32, z0 + s * (r * 0.97)], [0.22, 0.3, 0.06]);
}
function planeBuild(b: Build, broken = false) {
  const r = FUS_R, y = FUS_Y;
  fuselage(b, FUS_X0 + 3.2, FUS_X1 - 1.2, y, r);
  // nose: squashed sphere + cockpit windows
  b.add('col', SPH, WHITE, [FUS_X1 - 1.2, y - 0.1, 0], [2.6, r * 0.98, r]); b.add('col', SPH, BELLY, [FUS_X1 - 1.2, y - 0.55, 0], [2.4, r * 0.62, r * 0.9]);
  for (const s of [1, -1]) { b.box('col', '#2c3a4a', [FUS_X1 + 0.55, y + 0.52, s * 0.55], [0.5, 0.36, 0.5], [0, s * 0.5, -0.5]); b.box('col', '#2c3a4a', [FUS_X1 + 0.05, y + 0.62, s * 1.0], [0.5, 0.36, 0.2], [0, s * 0.9, -0.3]); }
  // tail cone sweeping up to the fin
  b.add('col', CONE, WHITE, [FUS_X0 + 1.6, y + 0.45, 0], [r, 3.3, r * 0.92], [0, 0, Math.PI / 2 - 0.16]);
  // vertical fin + stabilisers
  b.box('col', STRIPE, [FUS_X0 + 1.4, y + 2.7, 0], [2.4, 3.6, 0.22], [0, 0, 0.42]); b.box('col', '#f2b234', [FUS_X0 + 0.95, y + 3.6, 0], [0.9, 0.9, 0.24], [0, 0, 0.42]);
  for (const s of [1, -1]) b.box('col', WHITE, [FUS_X0 + 1.1, y + 0.7, s * 2.0], [1.4, 0.14, 3.0], [0, s * 0.45, 0]);
  // wings (swept), engines under them, gear
  for (const s of [1, -1]) {
    b.box('col', WHITE, [0.2, y - 0.75, s * 4.6], [2.6, 0.22, 7.0], [0, s * 0.45, s * -0.04]);
    b.box('col', STRIPE, [-1.5, y - 0.62, s * 7.9], [0.9, 0.8, 0.1], [0, s * 0.45, 0]);
    if (!broken) { b.add('col', CYL, '#d8dce4', [1.2, y - 1.5, s * 3.0], [0.62, 2.4, 0.62], [0, 0, Math.PI / 2]); b.add('col', CYL, '#2a2e36', [2.42, y - 1.5, s * 3.0], [0.5, 0.06, 0.5], [0, 0, Math.PI / 2]);
      b.box('col', '#c8ccd4', [0.9, y - 1.0, s * 3.0], [0.9, 0.5, 0.16]); }
  }
  if (!broken) { for (const [x, z] of [[FUS_X1 - 2.2, 0], [-0.6, 1.1], [-0.6, -1.1]]) { b.add('col', CYL, '#8a8e96', [x, 0.75, z], [0.07, 1.1, 0.07]);
      for (const d of [-0.18, 0.18]) b.add('col', CYL, '#22242a', [x, 0.34, z + d], [0.34, 0.2, 0.34], [Math.PI / 2, 0, 0]); } }
}

// ---------------- static world ----------------
const SKYT = {t: null as THREE.Texture | null};
export const BlackBoxWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(11);
    // ===== crash field =====
    { const cx = (CRASH.x0 + CRASH.x1) / 2;
      b.box('ground', '#b8b878', [cx, -0.06, 4], [CRASH.x1 - CRASH.x0 + 16, 0.1, 40], undefined, [4, 4]);
      for (let i = 0; i < 9; i++) b.add('noshade', CYL, '#3a3028', [cx - 14 + rnd() * 26, 0.006 + i * 0.0015, -4 + rnd() * 7], [1.2 + rnd() * 2.2, 0.004, 0.7 + rnd() * 1.4]);   // scorch marks
      // front chunk: tube on its side with a torn end
      const [ax, , az] = FUSE_A; fuselage(b, ax - 5, ax + 4.4, 1.45, 1.5, true, az);
      b.add('col', SPH, WHITE, [ax + 4.6, 1.35, az], [2.1, 1.42, 1.48]); b.add('col', SPH, BELLY, [ax + 4.6, 0.95, az], [1.9, 0.9, 1.35]);
      b.box('col', '#2c3a4a', [ax + 6.2, 1.9, az + 0.6], [0.5, 0.34, 0.5], [0, 0.5, -0.5]);
      b.add('col', CYL, '#2a2228', [ax - 5.02, 1.45, az], [1.42, 0.06, 1.42], [0, 0, Math.PI / 2]);   // dark inside of the torn end
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; b.box('col', WHITE, [ax - 5.1 - rnd() * 0.4, 1.45 + Math.sin(a) * 1.4, az + Math.cos(a) * 1.4], [0.5 + rnd() * 0.5, 0.5, 0.12], [a, rnd() * 0.6, rnd() * 0.6]); }
      // rear chunk with the fin, tilted
      const [bx, , bz] = FUSE_B; fuselage(b, bx - 2.5, bx + 2.5, 1.45, 1.5, true, bz);
      b.add('col', CONE, WHITE, [bx - 4.1, 1.7, bz], [1.5, 3.0, 1.38], [0, 0, Math.PI / 2 - 0.16]);
      b.box('col', STRIPE, [bx - 4.3, 3.9, bz], [2.3, 3.4, 0.22], [0, 0, 0.42]); b.box('col', '#f2b234', [bx - 4.75, 4.75, bz], [0.85, 0.85, 0.24], [0, 0, 0.42]);
      b.add('col', CYL, '#2a2228', [bx + 2.52, 1.45, bz], [1.42, 0.06, 1.42], [0, 0, Math.PI / 2]);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.box('col', WHITE, [bx + 2.6 + rnd() * 0.4, 1.45 + Math.sin(a) * 1.4, bz + Math.cos(a) * 1.4], [0.5 + rnd() * 0.4, 0.5, 0.12], [a, rnd() * 0.6, rnd() * 0.6]); }
      // broken wing, scattered panels, an engine
      b.box('col', WHITE, [WING_C[0], 0.35, WING_C[2]], [5.4, 0.22, 2.0], [0.08, 0.5, 0.12]); b.box('col', STRIPE, [WING_C[0] + 2.6, 0.6, WING_C[2] - 1.2], [0.8, 0.7, 0.1], [0, 0.5, 0.1]);
      b.add('col', CYL, '#d8dce4', [-27.5, 0.6, 0.2], [0.6, 2.2, 0.6], [0.2, 0.9, Math.PI / 2]); b.add('col', CYL, '#2a2e36', [-26.5, 0.62, -0.3], [0.48, 0.06, 0.48], [0.2, 0.9, Math.PI / 2]);
      for (let i = 0; i < 26; i++) { const x = cx - 18 + rnd() * 36, z = -5 + rnd() * 9; if (Math.abs(x - -38.6) < 1.6 && z > 0.5) continue;
        b.box('col', [WHITE, '#c8ccd4', STRIPE, '#8a8e96', '#3a3a40'][Math.floor(rnd() * 5)], [x, 0.08 + rnd() * 0.1, z], [0.3 + rnd() * 0.9, 0.06 + rnd() * 0.1, 0.2 + rnd() * 0.6], [rnd() * 0.4, rnd() * 3, rnd() * 0.4]); }
      // investigation tape on posts (behind the action, at the field edge)
      for (let x = cx - 20; x <= cx + 20; x += 4) { b.add('col', CYL, '#f2f2ea', [x, 0.55, 5.8], [0.04, 1.1, 0.04]); }
      b.box('col', '#f2d21a', [cx, 0.95, 5.8], [40, 0.07, 0.02]);
      // trees and a fence far back
      for (let i = 0; i < 18; i++) { const x = cx - 34 + i * 4 + rnd() * 2, z = -16 - rnd() * 6, h = 2 + rnd() * 2.5;
        b.add('col', CYL, '#6a4a32', [x, h / 2, z], [0.15, h, 0.15]); b.add('col', SPH, ['#4f7a3a', '#5f8a44', '#3f6a34'][i % 3], [x, h + 0.9, z], [1.4 + rnd() * 0.6, 1.3 + rnd() * 0.5, 1.4]); }
    }
    // ===== apron: concrete, taxi line, hangar, tower (the plane itself is a dynamic prop) =====
    { b.box('concrete', '#c8c8c4', [22, -0.06, 4], [80, 0.1, 40], undefined, [4, 4]);
      b.box('noshade', '#f2c21a', [22, 0.004, 0.6], [80, 0.012, 0.18]);
      b.box('col', '#c8ccd0', [10, 5, -18], [34, 10, 8]); b.box('col', '#8a96a4', [10, 4, -13.96], [24, 8, 0.1]); for (let x = -1; x <= 21; x += 2) b.box('col', '#6a7684', [x, 4, -13.9], [0.08, 8, 0.06]);
      b.box('col', '#5a6a7a', [10, 10.3, -18], [35, 0.6, 8.4]);
      b.add('col', CYL, '#e8e4dc', [38, 6, -20], [1.0, 12, 1.0]); b.box('col', '#3a6a8a', [38, 12.6, -20], [3.4, 1.6, 3.4]); b.box('col', '#e8e4dc', [38, 13.6, -20], [3.8, 0.3, 3.8]); }
    // ===== cockpit: nose wall with the windscreen opening; cabin behind =====
    { const {x0, x1, cx, wz, wy0, wy1, wx0, wx1} = CKP;
      b.box('noshade', WHITE, [(x0 + wx0) / 2, 1.5, wz], [wx0 - x0, 5, 0.2]); b.box('noshade', WHITE, [(wx1 + x1) / 2, 1.5, wz], [x1 - wx1, 5, 0.2]);
      b.box('noshade', WHITE, [cx, (wy0 - 1) / 2, wz], [wx1 - wx0, wy0 + 1, 0.2]); b.box('noshade', WHITE, [cx, (wy1 + 4) / 2, wz], [wx1 - wx0, 4 - wy1, 0.2]);
      b.box('noshade', STRIPE, [cx, wy0 - 0.35, wz + 0.11], [x1 - x0, 0.32, 0.02]);
      b.box('noshade', '#2a2e36', [cx, wy0 - 0.03, wz + 0.1], [wx1 - wx0 + 0.16, 0.08, 0.06]); b.box('noshade', '#2a2e36', [cx, wy1 + 0.03, wz + 0.1], [wx1 - wx0 + 0.16, 0.08, 0.06]);
      for (const x of [wx0, cx, wx1]) b.box('noshade', '#2a2e36', [x, (wy0 + wy1) / 2, wz + 0.1], [0.1, wy1 - wy0, 0.06]);
      b.add('noshade', SPH, WHITE, [cx, 4.0, wz - 1.4], [8, 1.4, 1.6]);   // roof curve
      // cabin: floor, back wall, side panels, ceiling panel, seats, glareshield + panel
      b.box('noshade', '#3a3e46', [cx, -0.05, -0.2], [x1 - x0, 0.1, 3.6]); b.box('noshade', '#4a505a', [cx, 1.4, -1.9], [x1 - x0, 2.8, 0.1]);
      b.box('noshade', '#5a606a', [cx, 2.5, -0.4], [wx1 - wx0 + 1, 0.12, 3.2]); for (let i = 0; i < 6; i++) b.box('noshade', ['#f2c21a', '#e84a3a', '#4ad84a'][i % 3], [wx0 + 0.6 + i * 0.75, 2.43, 0.2], [0.12, 0.03, 0.12]);
      for (const x of [61.9, 64.1]) { b.box('noshade', '#6a4a3a', [x, 0.9, -0.62], [0.7, 1.3, 0.18]); b.box('noshade', '#8a6a5a', [x, 1.56, -0.6], [0.5, 0.26, 0.2]); }
      b.box('noshade', '#22262e', [cx, 0.46, 0.85], [wx1 - wx0, 0.3, 0.6]);
      b.box('noshade', '#2a2e36', [cx, 0.6, 1.15], [wx1 - wx0, 0.06, 0.4]); }
    // ===== lab: back wall, side walls, ceiling, tiled floor, posters; the machines =====
    { const {x0, x1, z1, h} = LAB, cx = (x0 + x1) / 2;
      b.box('col', '#dfe6e8', [cx, h / 2, -0.2], [x1 - x0, h, 0.4]); b.box('col', '#5a7a8a', [cx, 0.5, 0.01], [x1 - x0, 1.0, 0.03]);
      for (const e of [x0 - 0.1, x1 + 0.1]) b.box('col', '#dfe6e8', [e, h / 2, z1 / 2], [0.2, h, z1]);
      b.box('tiles', '#d8dcd8', [cx, -0.04, z1 / 2], [x1 - x0, 0.08, z1], undefined, [1, 1]);
      b.box('noshade', '#c8ccd0', [cx, h + 0.1, z1 / 2], [x1 - x0 + 0.4, 0.2, z1]);
      for (let x = x0 + 3; x < x1; x += 6) b.box('noshade', '#fffbe8', [x, h - 0.02, 3], [2.2, 0.04, 0.5]);
      // bench (exploded-box board sits above it)
      const [bx, , bz] = BENCH; b.box('col', '#7a8a96', [bx, BENCH_H - 0.03, bz], [BENCH_W, 0.06, BENCH_D]); for (const e of [-1, 1]) b.box('col', '#4a5260', [bx + e * (BENCH_W / 2 - 0.08), BENCH_H / 2, bz], [0.08, BENCH_H, BENCH_D - 0.06]);
      b.box('col', '#3a4250', [bx + 0.7, BENCH_H + 0.06, bz - 0.2], [0.3, 0.12, 0.2]);
      // air cannon: long barrel on a frame, muzzle at CANNON (pointing +x), compressor tank behind
      const [cx2, , cz2] = CANNON; b.add('col', CYL, '#5a6a7a', [cx2 - 1.6, 0.95, cz2], [0.26, 3.2, 0.26], [0, 0, Math.PI / 2]); b.add('col', CYL, '#3a4250', [cx2 - 0.02, 0.95, cz2], [0.3, 0.1, 0.3], [0, 0, Math.PI / 2]);
      for (const x of [cx2 - 2.8, cx2 - 0.6]) b.box('col', '#3a4250', [x, 0.42, cz2], [0.12, 0.84, 0.6]);
      b.add('col', CYL, '#c8432a', [cx2 - 3.6, 0.7, cz2 - 0.2], [0.5, 1.4, 0.5]); b.box('col', '#f2f2ea', [cx2 - 3.6, 1.0, cz2 + 0.3], [0.5, 0.3, 0.02]);
      // crash plate
      const [tx, , tz] = TARGET; b.box('col', '#8a929c', [tx, 1.0, tz], [0.24, 2.0, 1.8]); b.box('col', '#f2c21a', [tx - 0.13, 1.0, tz], [0.02, 0.3, 1.8]); b.box('col', '#3a4250', [tx + 0.4, 0.06, tz], [1.0, 0.12, 2.0]);
      // furnace: brick box with a door opening (fire inside is dynamic)
      const [fx, , fz] = FURNACE; b.box('col', '#8a3a2a', [fx, 1.3, fz - 0.4], [2.6, 2.6, 1.2]); b.box('col', '#8a3a2a', [fx - 1.05, 1.3, fz + 0.5], [0.5, 2.6, 0.6]); b.box('col', '#8a3a2a', [fx + 1.05, 1.3, fz + 0.5], [0.5, 2.6, 0.6]);
      b.box('col', '#8a3a2a', [fx, 0.3, fz + 0.5], [1.6, 0.6, 0.6]); b.box('col', '#8a3a2a', [fx, 2.25, fz + 0.5], [1.6, 0.7, 0.6]); b.box('col', '#2a1a16', [fx, 1.25, fz + 0.15], [1.6, 1.3, 0.04]);
      b.box('col', '#3a3a40', [fx, 2.75, fz], [2.8, 0.3, 2.0]); b.add('col', CYL, '#3a3a40', [fx + 0.8, 3.6, fz - 0.4], [0.2, 1.6, 0.2]);
      // pressure tank: vertical vessel with a round window and a gauge
      const [kx, , kz] = TANK; b.add('col', CYL, '#7a8a96', [kx, 1.4, kz], [0.85, 2.4, 0.85]); b.add('col', SPH, '#7a8a96', [kx, 2.6, kz], [0.85, 0.5, 0.85]);
      b.add('col', CYL, '#3a4250', [kx, 1.3, kz + 0.84], [0.36, 0.06, 0.36], [Math.PI / 2, 0, 0]); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; b.add('col', SPH, '#3a4250', [kx + Math.cos(a) * 0.42, 1.3 + Math.sin(a) * 0.42, kz + 0.86], [0.04, 0.04, 0.04]); }
      b.add('col', CYL, '#fbf3e0', [kx + 0.55, 2.2, kz + 0.66], [0.2, 0.05, 0.2], [Math.PI / 2, 0, 0]);
      // read-out desk: laptop + cable (the screen glow is dynamic)
      const [dx, , dz] = DESK2; b.box('col', '#5a3a2a', [dx, DESK2_H - 0.03, dz], [DESK2_W, 0.06, DESK2_D]); for (const e of [-1, 1]) b.box('col', '#4a3024', [dx + e * (DESK2_W / 2 - 0.05), DESK2_H / 2, dz], [0.08, DESK2_H, DESK2_D - 0.04]);
      b.box('col', '#2a2e36', [dx - 0.3, DESK2_H + 0.01, dz + 0.05], [0.5, 0.02, 0.34]); b.box('col', '#2a2e36', [dx - 0.3, DESK2_H + 0.18, dz - 0.12], [0.5, 0.34, 0.02], [-0.2, 0, 0]);
      b.box('col', '#22242a', [dx + 0.05, DESK2_H + 0.012, dz + 0.02], [0.5, 0.02, 0.025]);
      for (const x of [dx - 0.45, dx + 0.45]) { b.box('col', '#2f4f6a', [x, 0.46, dz - 0.82], [0.5, 0.06, 0.46]); b.box('col', '#2f4f6a', [x, 0.84, dz - 1.05], [0.5, 0.72, 0.06]); }
    }
    // ===== sea + ship =====
    { const cx = (SEA.x0 + SEA.x1) / 2;
      const [sx, , sz] = SHIP_P, L = SHIP_L, W = SHIP_W;
      b.box('col', '#c8432a', [sx, -0.3, sz], [L, 1.2, W]); b.box('col', '#f4f4f0', [sx, DECK_Y - 0.35, sz], [L, 0.7, W]); b.box('col', '#2a3a5a', [sx, DECK_Y + 0.012, sz], [L - 0.2, 0.024, W - 0.2]);   // deck plank sits ON the hull top (no coplanar faces)
      b.add('col', CYL, '#f4f4f0', [sx + L / 2, DECK_Y - 0.65, sz], [W / 2, 1.3, W / 2 * 0.9], [0, 0, 0], undefined); b.add('col', CYL, '#c8432a', [sx + L / 2, -0.3, sz], [W / 2 * 1.002, 1.2, W / 2 * 0.902]);
      b.box('col', '#f4f4f0', [sx + 3.6, DECK_Y + 1.3, sz - 0.6], [4.2, 2.6, 3.0]); b.box('col', '#2c3a4a', [sx + 3.6, DECK_Y + 1.9, sz + 0.92], [3.6, 0.6, 0.04]); b.box('col', '#c8432a', [sx + 3.6, DECK_Y + 2.7, sz - 0.6], [4.4, 0.2, 3.2]);
      b.add('col', CYL, '#3a3a40', [sx + 3.0, DECK_Y + 3.6, sz - 0.8], [0.06, 1.6, 0.06]); b.box('col', '#3a3a40', [sx + 3.0, DECK_Y + 4.0, sz - 0.8], [0.9, 0.06, 0.06]);
      for (const z of [sz - W / 2 + 0.08, sz + W / 2 - 0.08]) { b.box('col', '#f4f4f0', [sx - 1.2, DECK_Y + 0.55, z], [L - 4.2, 0.05, 0.05]); for (let x = sx - L / 2 + 0.6; x < sx + 1.6; x += 0.8) b.box('col', '#f4f4f0', [x, DECK_Y + 0.28, z], [0.04, 0.55, 0.04]); }
      // A-frame crane at the stern (the hydrophone line hangs from it)
      for (const z of [sz - 1.4, sz + 1.4]) b.box('col', '#f2b234', [sx - L / 2 + 1.0, DECK_Y + 2.0, z], [0.18, 4.0, 0.18], [0, 0, -0.25]);
      b.box('col', '#f2b234', [sx - L / 2 + 0.5, DECK_Y + 3.95, sz], [0.2, 0.2, 3.0]);
      b.add('col', TOR, '#f2f2ea', [sx - 2, DECK_Y + 0.6, sz + W / 2 + 0.02], [0.3, 0.3, 2.4]); b.add('col', TOR, '#c8432a', [sx + 0.5, DECK_Y + 0.6, sz + W / 2 + 0.02], [0.3, 0.3, 2.4]);
      // a far island + buoy so the horizon is not empty
      b.add('col', SPH, '#5f8a54', [cx + 30, -1, -60], [18, 5, 8]); b.add('col', SPH, '#4f7a44', [cx - 34, -1, -70], [14, 4, 7]);
    }
    // ===== seabed: sand, rocks, weeds, a wing piece; walls of deep water =====
    { const {x0, x1} = DEEP, cx = (x0 + x1) / 2;
      b.box('sand', '#e0c890', [cx, -0.06, 2], [x1 - x0 + 8, 0.1, 30], undefined, [3, 3]);
      b.box('deep', '#ffffff', [cx, 6, -9], [x1 - x0 + 30, 16, 0.2]); for (const e of [x0 - 10, x1 + 10]) b.box('deep', '#ffffff', [e, 6, 4], [0.2, 16, 30]);
      b.box('noshade', '#9adcf0', [cx, 13.5, 2], [x1 - x0 + 30, 0.2, 30]);
      for (let i = 0; i < 22; i++) { const x = cx - 16 + rnd() * 32, z = -7 + rnd() * 6; b.add('col', SPH, ['#6a7a84', '#5a6870', '#7a8890'][i % 3], [x, 0.1, z], [0.5 + rnd() * 1.4, 0.4 + rnd() * 0.7, 0.5 + rnd()]); }
      for (let i = 0; i < 30; i++) { const x = cx - 15 + rnd() * 30, z = -6 + rnd() * 5, h = 0.8 + rnd() * 1.8; b.box('col', ['#3f8a5a', '#5aa86a', '#2f6a4a'][i % 3], [x, h / 2, z], [0.12, h, 0.04], [0, rnd() * 3, (rnd() - 0.5) * 0.3]); }
      b.box('col', '#b8bcc4', [cx - 7, 0.5, -4.5], [5.0, 0.24, 2.0], [0.15, 0.4, 0.25]); b.box('col', STRIPE, [cx - 9.2, 0.9, -5.2], [0.8, 0.7, 0.1], [0, 0.4, 0.3]);
      for (let i = 0; i < 6; i++) b.add('col', SPH, '#f2e8d4', [cx - 12 + rnd() * 24, 0.05, -2 + rnd() * 5], [0.18, 0.06, 0.12]);
    }
    const mats = MATS(), meshes = meshesOf(b, mats);
    const q = (t: THREE.Texture, p: V3, s: [number, number], r: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(PLANE, lookToon({map: t})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); m.receiveShadow = true; meshes.push(m); };
    q(signTex('AIR SAFETY LAB', '#2f4f6a', '#f6eedc'), [(LAB.x0 + LAB.x1) / 2, 3.6, 0.03], [6, 1.1]);
    q(signTex('CRASH TEST', '#c8432a', '#fbf3e0'), [TARGET[0] - 2, 2.4, 0.04], [2.6, 0.48]);
    q(signTex('FLIGHT DATA', '#2f4f6a', '#f6eedc'), [DESK2[0], 2.6, 0.04], [2.6, 0.48]);
    q(panelTex(), [CKP.cx, 0.62, 0.56], [CKP.wx1 - CKP.wx0, 0.3], [-0.9, 0, 0]);
    q(signTex('HANGAR 3', '#f4f4f0', '#2a5f9a'), [10, 8.6, -13.9], [8, 1.5]);
    // sky dome (not for the seabed: walls cover it there)
    if (!SKYT.t && typeof document !== 'undefined') SKYT.t = paintSky();
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 200, 48, 1, true), new THREE.MeshBasicMaterial({map: SKYT.t, side: THREE.BackSide, fog: false})); sky.position.set(100, 70, 10); meshes.push(sky);
    if (SKYT.t) SKYT.t.repeat.set(3, 1);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(330, 32), new THREE.MeshBasicMaterial({color: '#2f6fd0', side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(100, 169, 10); meshes.push(cap);
    void tod; return meshes;
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props (driven by the story's stage fx) ----------------
export type BoxP = {p: V3; ry?: number; rx?: number; rz?: number; s?: number; soot?: number; blink?: boolean; glow?: number};
export type BlackBoxFx = {
  plane?: {p: V3; pitch?: number; xray?: number};                 // the whole airliner; xray 0..1 opens the tail cutaway
  boxes?: BoxP[];
  smoke?: number;                                                 // crash-field smoke columns 0..1
  fire?: number;                                                  // furnace flames 0..1
  puff?: {p: V3; k: number};                                      // impact / muzzle puff
  gauge?: number;                                                 // pressure-tank gauge 0..1
  bubbles?: number;                                               // seabed bubbles / tank bubbles 0..1
  pings?: {p: V3; t0: number; flat?: boolean}[];                  // expanding sound rings (frame t0 = first ring)
  line?: number;                                                  // hydrophone line depth 0..1
  screen?: number;                                                // read-out laptop waveform 0..1
  layers?: {p: V3; k: number; stage: number; labels: number};     // exploded-box board: 1 chip, 2 insulation, 3 steel
  cards?: {id: string; p: V3; k: number; s?: number; r?: number}[];
};
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string, alpha = false) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, transparent: alpha, alphaTest: alpha ? 0.4 : 0, side: THREE.DoubleSide}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const bm = (c: string, o = 1) => { let m = MAT.get('b' + c + o); if (!m) { m = new THREE.MeshBasicMaterial({color: c, transparent: o < 1, opacity: o, fog: false, depthWrite: o >= 1}); MAT.set('b' + c + o, m); } return m; };
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3; sc?: number}> = ({m, p, s, r = [0, 0, 0], sc = 1}) => sc <= 0.001 ? null : <mesh geometry={PLANE} material={m} position={p} rotation={r} scale={[s[0] * sc, s[1] * sc, 1]} />;
const Bx: React.FC<{c: string; p: V3; s: V3; r?: V3}> = ({c, p, s, r = [0, 0, 0]}) => <mesh geometry={BOX} material={cm(c)} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const Cy: React.FC<{c: string; p: V3; s: V3; r?: V3}> = ({c, p, s, r = [0, 0, 0]}) => <mesh geometry={CYL} material={cm(c)} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** the flight recorder: orange box (bottom at p), white reflective bands, label, the beacon cylinder on its end, a carry handle */
export const BoxM: React.FC<{b: BoxP; f: number}> = ({b, f}) => {
  const s = b.s ?? 1, soot = b.soot ?? 0, col = soot > 0.5 ? '#a8501a' : ORANGE, {L, H, D} = BB;
  const on = b.blink && Math.floor(f / 6) % 5 === 0;
  return <group position={b.p} rotation={[b.rx ?? 0, b.ry ?? 0, b.rz ?? 0]} scale={s}>
    <Bx c={col} p={[0, H / 2, 0]} s={[L, H, D]} />
    {[-0.2, 0.2].map((x) => <Bx key={x} c={soot > 0.5 ? '#8a8478' : '#fbf3e0'} p={[x, H / 2, 0]} s={[0.05, H + 0.004, D + 0.004]} />)}
    <Q m={tm(bbLabel(), 'bb-label')} p={[0, H / 2, D / 2 + 0.003]} s={[0.34, 0.17]} />
    <Cy c={'#2a2e36'} p={[L / 2 + 0.07, H * 0.45, 0]} s={[0.07, 0.14, 0.07]} r={[0, 0, Math.PI / 2]} />
    <mesh geometry={SPH} material={on ? bm('#7fffe0') : cm('#3a6a6a')} position={[L / 2 + 0.15, H * 0.45, 0]} scale={0.04} />
    <Bx c={'#2a2e36'} p={[0, H + 0.05, 0]} s={[0.26, 0.03, 0.04]} />{[-1, 1].map((e) => <Bx key={e} c={'#2a2e36'} p={[e * 0.12, H + 0.025, 0]} s={[0.03, 0.05, 0.04]} />)}
    {soot > 0 && <mesh geometry={SPH} material={bm('#1a1416', 0.55)} position={[-0.1, H * 0.7, D / 2 + 0.01]} scale={[0.18 * soot, 0.08 * soot, 0.01]} />}
    {(b.glow ?? 0) > 0 && <mesh geometry={SPH} material={bm('#ffb050', 0.22)} position={[0, H / 2, 0]} scale={[0.6 * (b.glow ?? 0), 0.45 * (b.glow ?? 0), 0.45 * (b.glow ?? 0)]} />}
  </group>;
};
/** exploded-box board: chip -> insulation -> steel shell (labels 1..3) */
const layersTex = (stage: number, labels: number) => card(`layers:${stage}:${labels}`, 1024, 1024, (g, w, h) => {
  const cx = w / 2, cy = h / 2 + 30;
  if (stage >= 3) { g.fillStyle = '#8a929c'; g.beginPath(); g.roundRect(cx - 330, cy - 250, 660, 500, 40); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx - 290, cy - 200); g.lineTo(cx - 120, cy - 200); g.stroke();
    for (const [x, y] of [[-300, -220], [300, -220], [-300, 220], [300, 220]]) { g.fillStyle = '#5a626c'; g.beginPath(); g.arc(cx + x, cy + y, 14, 0, 7); g.fill(); } }
  if (stage >= 2) { g.fillStyle = '#f2b8c8'; g.beginPath(); g.roundRect(cx - 230, cy - 160, 460, 320, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = 'rgba(200,110,140,.6)'; g.lineWidth = 6; for (let x = -200; x <= 200; x += 40) { g.beginPath(); g.moveTo(cx + x, cy - 150); g.lineTo(cx + x + 20, cy + 150); g.stroke(); } }
  g.fillStyle = '#2a6a4a'; g.beginPath(); g.roundRect(cx - 110, cy - 70, 220, 140, 14); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#1a1e24'; g.fillRect(cx - 50, cy - 40, 100, 80); g.fillStyle = '#d8b040'; for (let i = -3; i <= 3; i++) { g.fillRect(cx + i * 14 - 3, cy - 62, 6, 20); g.fillRect(cx + i * 14 - 3, cy + 42, 6, 20); }
  const lab = (t: string, x: number, y: number, tx: number, ty: number) => { g.strokeStyle = '#fbf3e0'; g.lineWidth = 16; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
    const s = fit(g, t, 420, 60), tw = g.measureText(t).width + 40; g.fillStyle = '#f6d21a'; g.fillRect(x - tw / 2, y - s * 0.72, tw, s * 1.44); g.lineWidth = 6; g.strokeRect(x - tw / 2, y - s * 0.72, tw, s * 1.44); g.fillStyle = INK; g.fillText(t, x, y + 4); };
  if (labels >= 1) lab('MEMORY CHIP', cx, 110, cx, cy - 72);
  if (labels >= 2) lab('INSULATION', cx - 250, h - 90, cx - 160, cy + 140);
  if (labels >= 3) lab('STEEL KAVACH', cx + 250, h - 90, cx + 300, cy + 230);
});
type CardDef = {w: number; h: number; draw: (g: CanvasRenderingContext2D, w: number, h: number) => void};
const board = (lines: [string, string, number][], bg = '#fbf3e0', w = 768, h = 512): CardDef => ({w, h, draw: (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  const total = lines.reduce((a, l) => a + l[2], 0); let y = (h - total) / 2;
  for (const [t, col, sz] of lines) { g.fillStyle = col; fit(g, t, w - 80, sz * 0.82); g.fillText(t, w / 2, y + sz / 2 + 4); y += sz; }
}});
const icon = (g: CanvasRenderingContext2D, kind: string, cx: number, cy: number, s: number) => {
  g.lineWidth = 10; g.strokeStyle = INK; g.lineCap = 'round';
  if (kind === 'mic') { g.fillStyle = '#5a6a7a'; g.beginPath(); g.roundRect(cx - s * 0.2, cy - s * 0.62, s * 0.4, s * 0.8, s * 0.2); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx, cy - s * 0.05, s * 0.34, 0.1, Math.PI - 0.1); g.stroke(); g.beginPath(); g.moveTo(cx, cy + s * 0.3); g.lineTo(cx, cy + s * 0.55); g.moveTo(cx - s * 0.2, cy + s * 0.55); g.lineTo(cx + s * 0.2, cy + s * 0.55); g.stroke();
    g.strokeStyle = '#2a8a4a'; for (const r of [0.5, 0.68]) { g.beginPath(); g.arc(cx, cy - s * 0.2, s * r, -0.5, 0.5); g.stroke(); g.beginPath(); g.arc(cx, cy - s * 0.2, s * r, Math.PI - 0.5, Math.PI + 0.5); g.stroke(); } }
  else if (kind === 'graph') { g.fillStyle = '#1e2a3a'; g.fillRect(cx - s * 0.62, cy - s * 0.48, s * 1.24, s * 0.96); g.strokeRect(cx - s * 0.62, cy - s * 0.48, s * 1.24, s * 0.96);
    [['#4ad84a', 0], ['#f2c21a', 1.7], ['#e84a3a', 3.1]].forEach(([c, ph]) => { g.strokeStyle = c as string; g.lineWidth = 8; g.beginPath(); for (let x = -0.55; x <= 0.55; x += 0.05) g.lineTo(cx + x * s, cy + Math.sin(x * 9 + (ph as number)) * s * 0.2 + ((ph as number) - 1.6) * s * 0.07); g.stroke(); }); }
  else if (kind === 'speed' || kind === 'alt') { g.fillStyle = '#1e2a3a'; g.beginPath(); g.arc(cx, cy, s * 0.6, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fbf3e0'; g.lineWidth = 6;
    for (let i = 0; i < 10; i++) { const a = -2.4 + i * 0.53; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 0.42, cy + Math.sin(a) * s * 0.42); g.lineTo(cx + Math.cos(a) * s * 0.54, cy + Math.sin(a) * s * 0.54); g.stroke(); }
    g.strokeStyle = kind === 'speed' ? '#e84a3a' : '#4ad84a'; g.lineWidth = 12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(kind === 'speed' ? -0.6 : -2.0) * s * 0.45, cy + Math.sin(kind === 'speed' ? -0.6 : -2.0) * s * 0.45); g.stroke();
    if (kind === 'alt') { g.fillStyle = '#4ad84a'; g.beginPath(); g.moveTo(cx - s * 0.18, cy + s * 0.32); g.lineTo(cx, cy + s * 0.12); g.lineTo(cx + s * 0.18, cy + s * 0.32); g.fill(); } }
  else if (kind === 'engine') { g.fillStyle = '#d8dce4'; g.beginPath(); g.arc(cx, cy, s * 0.6, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a2e36'; g.beginPath(); g.arc(cx, cy, s * 0.46, 0, 7); g.fill();
    g.fillStyle = '#8a929c'; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, s * 0.44, a, a + 0.32); g.closePath(); g.fill(); } g.fillStyle = '#fbf3e0'; g.beginPath(); g.arc(cx, cy, s * 0.1, 0, 7); g.fill(); g.stroke(); }
};
const iconCard = (kind: string, label: string): CardDef => ({w: 512, h: 600, draw: (g, w) => {
  g.fillStyle = '#fbf3e0'; g.beginPath(); g.arc(w / 2, 240, 226, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  icon(g, kind, w / 2, 244, 300);
  g.fillStyle = '#f6d21a'; g.fillRect(40, 486, w - 80, 104); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(40, 486, w - 80, 104); g.fillStyle = INK; fit(g, label, w - 120, 80); g.fillText(label, w / 2, 542);
}});
const recCard = (kind: string, title: string, sub: string): CardDef => ({w: 768, h: 420, draw: (g, w, h) => {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  icon(g, kind, 170, h / 2, 230); g.fillStyle = '#c8432a'; fit(g, title, 420, 140); g.fillText(title, 520, h / 2 - 60); g.fillStyle = INK; fit(g, sub, 420, 64); g.fillText(sub, 520, h / 2 + 70);
}});
const noBlack: CardDef = {w: 768, h: 512, draw: (g, w, h) => {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = '#16161c'; g.fillRect(120, 70, 528, 210); g.fillStyle = '#fbf3e0'; fit(g, 'BLACK', 440, 150); g.fillText('BLACK', w / 2, 180);
  g.strokeStyle = '#c8202a'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(100, 300); g.lineTo(668, 60); g.stroke();
  g.fillStyle = '#c8202a'; fit(g, 'NAHI!', w - 160, 150); g.fillText('NAHI!', w / 2, 400);
}};
const CARD_DEFS: Record<string, {def: CardDef; size: [number, number]; alpha?: boolean}> = {
  title: {def: board([['BLACK BOX', '#fbf3e0', 200]], '#16161c', 900, 300), size: [1.5, 0.5]},
  cvr: {def: recCard('mic', 'CVR', 'COCKPIT KI AWAAZ'), size: [1.3, 0.71]}, fdr: {def: recCard('graph', 'FDR', 'FLIGHT DATA'), size: [1.3, 0.71]},
  speed: {def: iconCard('speed', 'SPEED'), size: [0.6, 0.7], alpha: false}, alt: {def: iconCard('alt', 'UNCHAI'), size: [0.6, 0.7]}, engine: {def: iconCard('engine', 'ENGINE'), size: [0.6, 0.7]},
  sec: {def: board([['100s', '#c8202a', 150], ['HAR SECOND', INK, 110]], '#f6d21a', 640, 360), size: [1.0, 0.56]},
  poonch: {def: board([['POONCH', '#c8202a', 160], ['SABSE KAM', INK, 100], ['TOOTTI HAI', '#2a5f9a', 100]]), size: [1.5, 1.0]},
  g3400: {def: board([['3400 G', '#c8202a', 220], ['KA JHATKA', INK, 120]], '#f6d21a', 700, 440), size: [1.15, 0.72]},
  c1100: {def: board([['1100°C', '#c8202a', 210], ['1 GHANTA', INK, 130]], '#f6d21a', 700, 440), size: [1.15, 0.72]},
  m6000: {def: board([['6000 M', '#2a5f9a', 210], ['GEHRAAI', INK, 130]], '#bfe3f0', 700, 440), size: [1.15, 0.72]},
  din30: {def: board([['30 DIN', '#c8202a', 200], ['PING... PING...', '#2a5f9a', 110]], '#fbf3e0', 700, 440), size: [1.5, 0.94]},
  sabak: {def: board([['SABAK', '#2a8a4a', 170], ['= SURAKSHIT', INK, 110], ['FLIGHTS', '#2a5f9a', 120]]), size: [1.5, 1.0]},
  notblack: {def: noBlack, size: [1.5, 1.0]},
  orangec: {def: board([['ORANGE!', ORANGE, 210], ['DOOR SE DIKHE', INK, 110]]), size: [1.5, 1.0]},
};
const cardTex = (id: string) => { const d = CARD_DEFS[id]; return card('c:' + id, d.def.w, d.def.h, d.def.draw); };
export const cardSize = (id: string) => CARD_DEFS[id]?.size ?? [1, 1];

const SMOKE_SRC: V3[] = [[FUSE_A[0] - 5.4, 1.6, FUSE_A[2]], [FUSE_B[0] + 2.8, 1.4, FUSE_B[2]], [WING_C[0] + 1, 0.4, WING_C[2]]];
export const BlackBoxProps: React.FC<{fx: BlackBoxFx; f: number}> = ({fx, f}) => {
  const plane = useMemo(() => { const t = new Build(); planeBuild(t); const g = new THREE.Group(); meshesOf(t, MATS()).forEach((m) => g.add(m)); return g; }, []);
  const water = useMemo(() => { const t = paintWater(); t.repeat.set(30, 12); return new THREE.MeshBasicMaterial({color: '#3f8ac8', map: t, fog: true}); }, []);
  const sea = useMemo(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(420, 160), water); m.rotation.x = -Math.PI / 2; m.position.set((SEA.x0 + SEA.x1) / 2, -0.02, -40); return m; }, [water]);
  if (water.map) water.map.offset.set(f * 0.0009, f * 0.0004);
  const pl = fx.plane, xr = pl?.xray ?? 0;
  return (<>
    {pl && <group position={pl.p} rotation={[0, 0, pl.pitch ?? 0]}><primitive object={plane} />
      {xr > 0 && <group>
        <mesh geometry={CYL} material={cm('#1a2238')} position={[-7.0, FUS_Y + 0.15, FUS_R * 0.93]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15 * pop(xr), 0.2, 0.9 * pop(xr)]} />
        <mesh geometry={TOR} material={cm('#f2c21a')} position={[-7.0, FUS_Y + 0.15, FUS_R * 0.93 + 0.11]} scale={[1.18 * pop(xr), 0.92 * pop(xr), 1]} />
      </group>}
    </group>}
    <primitive object={sea} />
    {(fx.boxes ?? []).map((b, i) => <BoxM key={'b' + i} b={b} f={f} />)}
    {(fx.smoke ?? 0) > 0 && SMOKE_SRC.map((s, j) => Array.from({length: 10}, (_, i) => { const ph = ((f * 0.005 + i / 10 + j * 0.31) % 1), k = fx.smoke ?? 0;
      return <mesh key={`s${j}-${i}`} geometry={SPH} material={bm(ph < 0.25 ? '#4a4448' : '#7a7478', Math.round(12 * Math.min(1, ph * 6) * (1 - ph)) / 20)} position={[s[0] + ph * 2.6 + Math.sin(i * 2 + f * 0.02) * 0.35, s[1] + ph * 7.5, s[2] - ph * 1.0]} scale={(0.5 + ph * 1.5) * k} />; }))}
    {(fx.fire ?? 0) > 0 && Array.from({length: 14}, (_, i) => { const ph = ((f * 0.05 + i / 14) % 1), k = fx.fire ?? 0, x = FURNACE[0] - 0.6 + (i % 7) * 0.2;
      return <mesh key={'fl' + i} geometry={SPH} material={bm(ph < 0.4 ? '#fff0a0' : ph < 0.7 ? '#ffa030' : '#e8402a')} position={[x + Math.sin(f * 0.3 + i) * 0.05, 0.75 + ph * 1.0, FURNACE[2] + 0.25 + (i % 3) * 0.08]} scale={(0.22 - ph * 0.16) * k} />; })}
    {(fx.fire ?? 0) > 0 && <pointLight position={[FURNACE[0], 1.3, FURNACE[2] + 1.0]} intensity={12 * (fx.fire ?? 0)} distance={6} decay={1.4} color={'#ff9a40'} />}
    {fx.puff && fx.puff.k > 0 && fx.puff.k < 1 && Array.from({length: 9}, (_, i) => { const a = i / 9 * Math.PI * 2, k = fx.puff!.k;
      return <mesh key={'p' + i} geometry={SPH} material={cm('#e8e4dc')} position={[fx.puff!.p[0] + Math.cos(a) * k * 0.6, fx.puff!.p[1] + Math.sin(a) * k * 0.6, fx.puff!.p[2] + 0.1]} scale={0.18 * (1 - k) + 0.05} />; })}
    <group position={[TANK[0] + 0.55, 2.2, TANK[2] + 0.72]} rotation={[0, 0, -2.2 + 4.4 * (fx.gauge ?? 0)]}><mesh geometry={BOX} material={cm('#c8202a')} position={[0, 0.08, 0]} scale={[0.02, 0.16, 0.01]} /></group>
    {(fx.bubbles ?? 0) > 0 && Array.from({length: 16}, (_, i) => { const ph = ((f * 0.012 + i / 16) % 1), deep = i < 10, base: V3 = deep ? [BOX_DEEP_X + (i % 5 - 2) * 0.9, 0.2, 0.2 + (i % 3) * 0.5] : [TANK[0] + (i % 3 - 1) * 0.15, 0.9, TANK[2] + 0.88];
      return <mesh key={'bu' + i} geometry={SPH} material={bm('#e8fbff', 0.8)} position={[base[0] + Math.sin(f * 0.08 + i) * 0.06, base[1] + ph * (deep ? 6 : 0.7), base[2]]} scale={(deep ? 0.06 : 0.03) * (fx.bubbles ?? 0)} />; })}
    {(fx.pings ?? []).map((pg, j) => Array.from({length: 3}, (_, i) => { const age = (f - pg.t0 - i * 10) % 30; if (f - pg.t0 - i * 10 < 0) return null; const k = age / 30;
      return <mesh key={`pg${j}-${i}`} geometry={TOR} material={bm('#7fffe0', 0.9 * (1 - k))} position={pg.p} rotation={pg.flat ? [Math.PI / 2, 0, 0] : [0, 0, 0]} scale={[0.2 + k * 2.6, 0.2 + k * 2.6, 1]} />; }))}
    {(fx.line ?? 0) > 0 && <mesh geometry={CYL} material={cm('#2a2e36')} position={[SHIP_P[0] - SHIP_L / 2 + 0.5, DECK_Y + 3.95 - 3.0 * (fx.line ?? 0), SHIP_P[2]]} scale={[0.02, 6.0 * (fx.line ?? 0), 0.02]} />}
    {(fx.screen ?? 0) > 0 && <group position={[DESK2[0] - 0.3, DESK2_H + 0.19, DESK2[2] - 0.1]} rotation={[-0.2, 0, 0]}>
      <mesh geometry={PLANE} material={bm('#0e1a2a')} scale={[0.46, 0.3, 1]} />
      {Array.from({length: 22}, (_, i) => { const hgt = 0.02 + Math.abs(Math.sin(i * 1.7 + f * 0.25)) * 0.2 * (fx.screen ?? 0); return <mesh key={i} geometry={PLANE} material={bm('#4ad84a')} position={[-0.21 + i * 0.02, 0, 0.002]} scale={[0.012, hgt, 1]} />; })}
    </group>}
    {fx.layers && fx.layers.k > 0 && <Q m={tm(layersTex(fx.layers.stage, fx.layers.labels), `layers:${fx.layers.stage}:${fx.layers.labels}`, true)} p={fx.layers.p} s={[1.5, 1.5]} sc={pop(fx.layers.k)} />}
    {(fx.cards ?? []).map((c) => { const d = CARD_DEFS[c.id]; if (!d || c.k <= 0) return null; const s = c.s ?? 1;
      return <Q key={c.id} m={tm(cardTex(c.id), 'card:' + c.id, d.alpha)} p={c.p} s={[d.size[0] * s, d.size[1] * s]} r={[0, c.r ?? 0, 0]} sc={pop(c.k)} />; })}
  </>);
};
const BOX_DEEP_X = 249.6;
