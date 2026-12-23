// Mall kit (engine v3): a big city mall at night - the street front (shutter down, the sign lit), the GATE 1 hall with its
// glass doors, a food court, a staircase, the corridor to the SECURITY door, and the guard room with its 2 x 4 CCTV monitor
// wall. Same language as the other kits: flat toon solids with vertex colours, painted canvas textures, dark ink.
// Layout = mallData.ts. Dynamic bits (monitor feeds, lights, chair, cap on the floor) come from the story's stage fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {H, FACADE, ENTRY, PAVE, ROAD_Z1, GATE, GLASS, PILLAR, FOOD, STALLS, TABLES, STAIR, COR, SEC_DOOR, ROOM, MON, monAt, DESK, CHAIR, DOOR, LATCH,
  CAP_FLOOR, CLOCK, CCTV8, type V3} from './mallData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------------- painted textures ----------------
function speck(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, r = 2, rgb = '0,0,0') {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rgb},${a * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (0.4 + rnd()), 0, 7); g.fill(); } }
function paintAsphalt() { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(3); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '40,40,50' : '255,255,255'},${0.05 + rnd() * 0.06})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 20 + rnd() * 40, rnd() * 3, 0, 7); g.fill(); }
  speck(g, 512, 512, 1400, 0.16, rnd, 1.4); return tex(c, true); }
function paintTiles(seed: number, grout = 'rgba(60,50,60,.28)', n = 4) { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(seed); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.05})`; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = grout; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  speck(g, 512, 512, 300, 0.08, rnd, 1.5); return tex(c, true); }
function paintShutter() { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y + 11, 256, 5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, y + 1, 256, 3); }
  return tex(c, true); }
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number, w = 900) => { let s = size; g.font = `${w} ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `${w} ${s}px ${FONT}`; } return s; };
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, maxW: number, size: number, col: string) => { g.fillStyle = col; fit(g, t, maxW, size); g.fillText(t, x, y); };
const signTex = (t: string, bg: string, fg: string) => card(`sign:${t}:${bg}`, 1024, 192, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); txt(g, t, w / 2, h / 2 + 6, w - 90, 112, fg); });
/** the big lit mall sign: white letters with a warm glow on a dark band */
const mallSign = () => card('mallsign', 2048, 360, (g, w, h) => {
  g.fillStyle = '#1c1a2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3656'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  g.shadowColor = 'rgba(255,190,90,.95)'; g.shadowBlur = 40; txt(g, 'CITY CENTRE MALL', w / 2, h / 2 + 10, w - 160, 230, '#fff3d6'); g.shadowBlur = 0; });
/** the glass doors of GATE 1: dark glass, steel frames, a push bar, reflections */
const glassTex = () => card('glass', 640, 560, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1e2c48'); gr.addColorStop(0.5, '#2c3e62'); gr.addColorStop(1, '#16203a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (const x of [60, 390]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 90, 0); g.lineTo(x - 60, h); g.lineTo(x - 150, h); g.closePath(); g.fill(); }
  g.strokeStyle = '#8a92a2'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2 - 120, h * 0.5); g.lineTo(w / 2 - 30, h * 0.5); g.moveTo(w / 2 + 30, h * 0.5); g.lineTo(w / 2 + 120, h * 0.5); g.stroke();
  g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(2, 2, w - 4, h - 4); });
const posterTex = (k: number) => card('poster' + k, 400, 560, (g, w, h) => {
  const B = [['#d0532f', '#fff3d6', 'SALE', '50% OFF'], ['#2f6f73', '#f2e3c0', 'NEW', 'ARRIVALS'], ['#5b4a9a', '#f2e3c0', 'FOOD', 'FEST']][k % 3];
  g.fillStyle = B[0]; g.fillRect(0, 0, w, h); txt(g, B[2], w / 2, h * 0.38, w - 50, 140, B[1]); txt(g, B[3], w / 2, h * 0.66, w - 60, 70, B[1]);
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); });
const clockTex = () => card('clock3', 256, 256, (g, w) => {
  g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(w / 2, w / 2, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(w / 2 + Math.sin(a) * 96 - 4, w / 2 - Math.cos(a) * 96 - 8, 8, 16); }
  g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + 62, w / 2); g.stroke();   // 3 o'clock
  g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2, w / 2 - 92); g.stroke(); });

// ---------------- CCTV monitor feeds (one painted card per camera + state) ----------------
/** what a feed shows: '' empty | 'g' her, small, back turned | 'gn' her, near | 'r' him at the desk | 'rg' her behind him |
 *  'gf' her face turned to the camera | 'two' two people walking away | 'noise' static */
export type Feed = '' | 'g' | 'gn' | 'r' | 'rg' | 'gf' | 'two' | 'noise';
function girl(g: CanvasRenderingContext2D, x: number, y: number, s: number, face = false) {
  g.fillStyle = '#e8e8ec'; g.beginPath(); g.moveTo(x - 9 * s, y); g.lineTo(x - 6 * s, y - 30 * s); g.lineTo(x + 6 * s, y - 30 * s); g.lineTo(x + 9 * s, y); g.closePath(); g.fill();
  g.beginPath(); g.arc(x, y - 37 * s, 7.5 * s, 0, 7); g.fillStyle = face ? '#f0eef0' : '#121014'; g.fill();
  g.fillStyle = '#121014'; g.fillRect(x - 8 * s, y - 40 * s, 16 * s, face ? 4 * s : 20 * s);
  if (face) { g.fillRect(x - 9 * s, y - 38 * s, 3 * s, 18 * s); g.fillRect(x + 6 * s, y - 38 * s, 3 * s, 18 * s); g.fillStyle = '#121014'; g.fillRect(x - 4 * s, y - 39 * s, 2.4 * s, 2.4 * s); g.fillRect(x + 1.6 * s, y - 39 * s, 2.4 * s, 2.4 * s);
    g.lineWidth = 1.6 * s; g.strokeStyle = '#121014'; g.beginPath(); g.arc(x, y - 36 * s, 3.6 * s, 0.25, Math.PI - 0.25); g.stroke(); }
}
function guard(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.fillStyle = '#3a4660'; g.fillRect(x - 9 * s, y - 24 * s, 18 * s, 20 * s); g.beginPath(); g.arc(x, y - 31 * s, 7 * s, 0, 7); g.fillStyle = '#d8d6da'; g.fill(); g.fillStyle = '#26304a'; g.fillRect(x - 8 * s, y - 39 * s, 16 * s, 5 * s);
}
export const feedTex = (cam: number, st: Feed, n = 0) => card(`feed:${cam}:${st}:${st === 'noise' ? n % 3 : 0}`, 384, 256, (g, w, h) => {
  const rnd = R(cam * 31 + n * 7 + 3);
  if (st === 'noise') { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 60 + rnd() * 160; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }
  else {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a4048'); gr.addColorStop(1, '#5c626a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(200,210,210,.45)'; g.lineWidth = 2; const vx = w * 0.5, vy = h * 0.36;
    const ray = (x: number, y: number) => { g.beginPath(); g.moveTo(vx, vy); g.lineTo(x, y); g.stroke(); };
    ray(0, h); ray(w, h); ray(0, 0); ray(w, 0);
    g.fillStyle = 'rgba(20,24,30,.55)'; g.fillRect(vx - 40, vy - 30, 80, 60);   // the far end
    if (cam === 1) { g.fillStyle = 'rgba(40,60,90,.8)'; g.fillRect(vx - 34, vy - 26, 68, 52); g.strokeStyle = 'rgba(200,210,220,.7)'; g.strokeRect(vx - 34, vy - 26, 68, 52); g.beginPath(); g.moveTo(vx, vy - 26); g.lineTo(vx, vy + 26); g.stroke(); }
    if (cam === 3) for (const [x, y] of [[0.3, 0.72], [0.7, 0.72], [0.38, 0.55], [0.62, 0.55]]) { g.fillStyle = 'rgba(30,30,36,.6)'; g.beginPath(); g.ellipse(w * x, h * y, 22, 8, 0, 0, 7); g.fill(); }
    if (cam === 5) for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(210,210,215,.5)'; g.beginPath(); g.moveTo(w * (0.3 + i * 0.02), h * (0.95 - i * 0.07)); g.lineTo(w * (0.7 - i * 0.02), h * (0.95 - i * 0.07)); g.stroke(); }
    if (cam === 7) { g.fillStyle = 'rgba(90,70,50,.85)'; g.fillRect(vx - 14, vy - 22, 28, 50); }
    if (cam === 8) { g.fillStyle = 'rgba(30,34,40,.8)'; g.fillRect(w * 0.18, h * 0.42, w * 0.5, h * 0.1); g.fillStyle = 'rgba(120,150,170,.6)'; for (let i = 0; i < 4; i++) g.fillRect(w * (0.2 + i * 0.12), h * 0.2, w * 0.1, h * 0.08); }
    if (st === 'g') girl(g, w * 0.5, h * 0.62, 0.9);
    if (st === 'gn') girl(g, w * 0.5, h * 0.92, 1.9);
    if (st === 'r' || st === 'rg') guard(g, w * 0.44, h * 0.7, 1.4);
    if (st === 'rg') girl(g, w * 0.56, h * 0.95, 2.0);
    if (st === 'gf') girl(g, w * 0.52, h * 0.96, 2.2, true);
    if (st === 'two') { girl(g, w * 0.46, h * 0.6, 0.85); guard(g, w * 0.56, h * 0.62, 0.95); }
    speck(g, w, h, 900, 0.18, rnd, 1.2, '255,255,255');
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
  }
  g.textAlign = 'left'; g.font = `900 26px ${FONT}`; g.fillStyle = '#f4f4f0'; g.fillText(`CAM ${cam}`, 14, 26);
  g.font = `700 18px monospace`; g.fillText('03:0' + (cam % 6) + ':' + String(10 + cam * 6).padStart(2, '0'), 14, h - 16);
  g.fillStyle = '#e8483a'; g.beginPath(); g.arc(w - 22, 22, 8, 0, 7); g.fill();
});

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 16, 12);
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
  bb(k: string, col: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, uvs?: [number, number]) { this.add(k, BOX, col, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], undefined, uvs); }
}
const NOSHADE = ['road', 'tile', 'noshade', 'pave', 'lit'];
const MATS = () => ({col: lookToon({vertexColors: true}), noshade: lookToon({vertexColors: true}), road: lookToon({map: paintAsphalt(), vertexColors: true}),
  pave: lookToon({map: paintTiles(5, 'rgba(60,50,60,.3)', 6), vertexColors: true}), tile: lookToon({map: paintTiles(7, 'rgba(80,80,90,.22)', 4), vertexColors: true}),
  shutter: lookToon({map: paintShutter(), vertexColors: true}), lit: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, fog: false})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !NOSHADE.includes(k); m.receiveShadow = k !== 'lit'; m.frustumCulled = false; out.push(m); }
  return out;
}
/** an open-front hall: floor, back wall, side walls, skirting */
function hall(b: Build, x0: number, x1: number, z1: number, wall: string, floor: string) {
  b.bb('tile', floor, x0 - 0.25, x1 + 0.25, -0.08, 0, -0.25, z1, [2.4, 2.4]);
  b.bb('col', wall, x0, x1, 0, H, -0.25, 0); b.bb('col', wall, x0 - 0.25, x0, 0, H, 0, z1); b.bb('col', wall, x1, x1 + 0.25, 0, H, 0, z1);
  b.bb('col', '#5a5662', x0, x1, 0, 0.12, 0, 0.02);
}
function tube(b: Build, x: number, y: number, z: number, along: 'x' | 'z' = 'x') {   // a ceiling tube light (lit)
  b.bb('col', '#b8b8c0', along === 'x' ? x - 0.65 : x - 0.09, along === 'x' ? x + 0.65 : x + 0.09, y + 0.03, y + 0.08, along === 'x' ? z - 0.09 : z - 0.65, along === 'x' ? z + 0.09 : z + 0.65);
  b.bb('lit', '#f4f8ff', along === 'x' ? x - 0.6 : x - 0.05, along === 'x' ? x + 0.6 : x + 0.05, y - 0.02, y + 0.03, along === 'x' ? z - 0.05 : z - 0.6, along === 'x' ? z + 0.05 : z + 0.6);
}
function plasticChair(b: Build, x: number, z: number, col: string, ry: number) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx: number, dz: number): [number, number] => [x + dx * c + dz * s, z - dx * s + dz * c];
  for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const [px, pz] = P(dx, dz); b.add('col', CYL, '#9a9aa2', [px, 0.22, pz], [0.02, 0.44, 0.02]); }
  b.box('col', col, [x, 0.45, z], [0.44, 0.05, 0.44], [0, ry, 0]); const [bx, bz] = P(0, -0.21); b.box('col', col, [bx, 0.72, bz], [0.42, 0.45, 0.04], [0, ry, 0]);
}

// ---------------- static world ----------------
export const MallWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(17);
    b.box('col', '#3a3a40', [20, -0.14, 0], [260, 0.1, 80]);   // a plain ground under everything
    // ===== outside: the street front =====
    { const {x0, x1, h, z0} = FACADE, ex = ENTRY[0];
      b.bb('col', '#d8d2c4', x0, x1, 0, h, z0, 0);                                   // the building
      b.bb('col', '#bfb6a4', x0 - 0.2, x1 + 0.2, h - 0.6, h, z0, 0.3);               // parapet
      for (let fl = 0; fl < 2; fl++) { const y0 = 4.2 + fl * 3.4; b.bb('col', '#23304e', x0 + 1, x1 - 1, y0, y0 + 2.2, -0.04, 0.06);   // glass bands
        for (let x = x0 + 1; x < x1 - 1; x += 2.4) { b.bb('col', '#8a8a92', x - 0.06, x + 0.06, y0, y0 + 2.2, 0.0, 0.12); if (rnd() < 0.18) b.bb('lit', '#6a7aa8', x + 0.2, x + 2.2, y0 + 0.1, y0 + 2.1, 0.07, 0.08); } }
      b.bb('col', '#6a6470', ex - 4.4, ex + 4.4, 3.2, 3.6, 0.0, 1.6);              // entrance canopy
      b.bb('shutter', '#9a9ca6', ex - 3.6, ex + 3.6, 0, 3.2, 0.02, 0.12, [1.2, 0.8]);   // shutter down
      for (const s of [-1, 1]) b.bb('col', '#5a5662', ex + s * 3.8 - 0.2, ex + s * 3.8 + 0.2, 0, 3.2, 0.0, 0.3);
      for (const s of [-1, 1]) b.bb('shutter', '#8a8c96', ex + s * 14 - 4, ex + s * 14 + 4, 0, 3.0, 0.02, 0.1, [1.2, 0.8]);   // shop shutters
      b.bb('pave', '#a8a49a', x0 - 30, x1 + 12, -0.06, 0.08, 0, PAVE, [1.2, 1.2]); b.bb('col', '#78746c', x0 - 30, x1 + 12, -0.06, 0.12, PAVE - 0.16, PAVE + 0.01);
      b.bb('road', '#3a3a42', x0 - 30, x1 + 12, -0.08, 0.0, PAVE, ROAD_Z1, [4, 4]);
      for (let x = x0 - 30; x < x1 + 12; x += 5) b.box('noshade', '#d8d8d0', [x + 1.25, 0.002, (PAVE + ROAD_Z1) / 2], [2.5, 0.006, 0.14]);
      for (const x of [ex - 18, ex - 6, ex + 6, ex + 18]) { b.add('col', CYL, '#4a4a52', [x, 2.8, PAVE - 0.5], [0.08, 5.6, 0.08]); b.bb('col', '#4a4a52', x - 0.05, x + 0.05, 5.5, 5.6, PAVE - 0.5, PAVE + 0.6);
        b.bb('lit', '#ffd89a', x - 0.25, x + 0.25, 5.38, 5.48, PAVE + 0.35, PAVE + 0.7); }
      b.bb('col', '#1a1828', x0 - 60, x1 + 60, 0, 22, z0 - 30, z0 - 29); }   // far dark backdrop
    // ===== GATE 1 hall =====
    { const {x0, x1} = GATE, gx = GLASS[0];
      hall(b, x0, x1, 12, '#d8d0c2', '#cfc6b6');
      b.bb('col', '#8a8e9a', gx - 1.85, gx + 1.85, 0, 3.0, -0.02, 0.06);                 // door frame (glass on top)
      b.bb('col', '#2f6f73', gx - 1.2, gx + 1.2, 3.05, 3.15, 0.0, 0.05);
      b.add('col', CYL, '#c8c0b2', [PILLAR[0], H / 2, PILLAR[2]], [0.35, H, 0.35]);
      for (const x of [x0 + 2.5, x1 - 2.5]) { b.add('col', CYL, '#8a5a32', [x, 0.3, 2.0], [0.4, 0.6, 0.4]); b.add('col', SPH, '#3f8a3a', [x, 0.95, 2.0], [0.55, 0.55, 0.55]); }   // planters
      b.bb('col', '#5a5662', -4.5, -2.5, 0, 1.0, 3.0, 3.8);   // info counter
      tube(b, gx - 4, H - 0.15, 3, 'x'); tube(b, gx + 4, H - 0.15, 3, 'x'); tube(b, gx, H - 0.15, 7, 'x'); }
    // ===== food court =====
    { const {x0, x1} = FOOD; hall(b, x0, x1, 12, '#e0d4bc', '#c9bfae');
      const cols = ['#c8432a', '#2f8a7a', '#d08a2a', '#5b4a9a', '#3f8a3a'];
      STALLS.forEach(([x], i) => { b.bb('col', cols[i], x - 2.4, x + 2.4, 0, 1.05, 0.0, 1.0); b.bb('col', '#f4f0e6', x - 2.45, x + 2.45, 1.05, 1.1, -0.02, 1.05);
        b.bb('shutter', '#a8aab4', x - 2.3, x + 2.3, 1.2, 2.6, -0.02, 0.06, [1.2, 0.8]); });
      TABLES.forEach(([x, z], i) => { b.add('col', CYL, '#e8e4dc', [x, 0.74, z], [0.5, 0.04, 0.5]); b.add('col', CYL, '#6a6a72', [x, 0.37, z], [0.05, 0.72, 0.05]);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.3 * (i % 2); plasticChair(b, x + Math.sin(a) * 0.78, z + Math.cos(a) * 0.78, '#d84a3a', a + Math.PI); } });
      for (let x = x0 + 3; x < x1; x += 6) tube(b, x, H - 0.15, 3.5, 'x'); for (let x = x0 + 3; x < x1; x += 6) tube(b, x, H - 0.15, 8.5, 'x'); }
    // ===== stairs =====
    { const {x0, x1, zb, zt, top, n} = STAIR, d = (zb - zt) / n;
      hall(b, 50, 62, 12, '#d4ccbe', '#c4bcae');
      for (let i = 0; i < n; i++) { const z1 = zb - i * d; b.bb('col', i % 2 ? '#bcb4a6' : '#c8c0b2', x0, x1, 0, (i + 1) * top / n, z1 - d, z1); b.bb('col', '#8a8478', x0, x1, (i + 1) * top / n - 0.02, (i + 1) * top / n + 0.01, z1 - 0.06, z1 + 0.01); }
      b.bb('col', '#c8c0b2', x0 - 0.2, x1 + 0.2, 0, top, -0.25, zt);   // the landing
      for (const x of [x0 - 0.2, x1]) { b.bb('col', '#8a8e9a', x, x + 0.2, 0, top * 0.25, zt, zb); for (let k = 0; k <= 6; k++) { const z = zb - k * (zb - zt) / 6; b.bb('col', '#8a8e9a', x + 0.07, x + 0.13, 0, (top * k / 6) + 1.0, z - 0.03, z + 0.03); }
        b.add('col', BOX, '#6a6e7a', [x + 0.1, top / 2 + 1.0, (zb + zt) / 2], [0.08, 0.08, Math.hypot(zb - zt, top)], [Math.atan2(top, zb - zt), 0, 0]); }
      b.bb('col', '#e0d8c8', 50, 62, top, H + top, -0.25, 0); tube(b, 56, H + top - 0.2, 0.6, 'x'); tube(b, 56, H - 0.15, 9, 'x');
      b.bb('noshade', '#2f6f73', 51, 53.6, 2.0, 2.6, 0.01, 0.03); }
    // ===== corridor =====
    { const {x0, x1, z1} = COR, dx = SEC_DOOR[0];
      b.bb('tile', '#bdb8b0', x0 - 0.25, x1 + 0.25, -0.08, 0, -0.25, z1, [1.6, 1.6]);
      b.bb('col', '#cfc8ba', x0 - 0.25, x0, 0, H, 0, z1); b.bb('col', '#cfc8ba', x1, x1 + 0.25, 0, H, 0, z1); b.bb('col', '#cfc8ba', x0, x1, 0, H, -0.25, 0);
      b.bb('col', '#8a8478', x0, x0 + 0.02, 0, 0.12, 0, z1); b.bb('col', '#8a8478', x1 - 0.02, x1, 0, 0.12, 0, z1);
      b.bb('col', '#6a4a32', dx - 0.6, dx + 0.6, 0, 2.3, -0.02, 0.05); b.bb('col', '#8a6040', dx - 0.5, dx + 0.5, 0, 2.2, 0.0, 0.07);   // the door
      b.add('col', SPH, '#d8b040', [dx + 0.36, 1.05, 0.1], [0.05, 0.05, 0.05]);
      for (let z = 2; z < z1; z += 3.2) tube(b, (x0 + x1) / 2, H - 0.12, z, 'z');
      for (let z = 4; z < z1 - 2; z += 5) b.bb('noshade', '#e8483a', x0 + 0.01, x0 + 0.03, 1.4, 1.6, z, z + 0.3); }   // fire-alarm boxes
    // ===== guard room (closed: the cameras stand inside) =====
    { const {x0, x1, z0, z1} = ROOM;
      b.bb('tile', '#9a968c', x0 - 0.25, x1 + 0.25, -0.08, 0, z0 - 0.25, z1 + 0.25, [1.2, 1.2]);
      b.bb('col', '#b8bcb0', x0, x1, 0, H, z0 - 0.25, z0); b.bb('col', '#c4c6ba', x0 - 0.25, x0, 0, H, z0, z1); b.bb('col', '#c4c6ba', x0, x1, 0, H, z1, z1 + 0.25);
      b.bb('col', '#c4c6ba', x1, x1 + 0.25, 0, H, z0, DOOR.z0); b.bb('col', '#c4c6ba', x1, x1 + 0.25, DOOR.h, H, DOOR.z0, DOOR.z1); b.bb('col', '#c4c6ba', x1, x1 + 0.25, 0, H, DOOR.z1, z1);
      b.bb('noshade', '#5a5a5e', x0 - 0.25, x1 + 0.25, H, H + 0.1, z0 - 0.25, z1 + 0.25);   // ceiling (casts no shadow)
      b.bb('col', '#6a4a32', x1 - 0.03, x1 + 0.03, 0, DOOR.h + 0.05, DOOR.z0 - 0.06, DOOR.z1 + 0.06); b.bb('col', '#8a6040', x1 - 0.05, x1 - 0.01, 0, DOOR.h, DOOR.z0, DOOR.z1);   // door
      b.add('col', SPH, '#d8b040', [x1 - 0.07, 1.05, DOOR.z1 - 0.12], [0.045, 0.045, 0.045]);
      // the monitor wall: a dark rack + bezels (the feeds are dynamic)
      const W = 4 * MON.w + 3 * MON.gap, HH = 2 * MON.h + MON.gap;
      b.bb('col', '#2a2a30', MON.cx - W / 2 - 0.08, MON.cx + W / 2 + 0.08, MON.y0 - 0.08, MON.y0 + HH + 0.08, 0.0, MON.z - 0.012);
      // desk, keyboard, register, tea glass
      b.bb('col', '#7a5a42', DESK.x0, DESK.x1, DESK.y - 0.05, DESK.y, DESK.z0, DESK.z1); b.bb('col', '#5a4232', DESK.x0 + 0.05, DESK.x1 - 0.05, 0, DESK.y - 0.05, DESK.z0, DESK.z0 + 0.05);
      for (const x of [DESK.x0 + 0.05, DESK.x1 - 0.1]) b.bb('col', '#5a4232', x, x + 0.05, 0, DESK.y - 0.05, DESK.z0, DESK.z1);
      b.bb('col', '#2a2a30', 92.6, 93.4, DESK.y, DESK.y + 0.025, 0.55, 0.75); b.bb('col', '#2f4f8a', 91.4, 91.9, DESK.y, DESK.y + 0.04, 0.5, 0.85); b.bb('col', '#f4f0e6', 91.42, 91.88, DESK.y + 0.04, DESK.y + 0.045, 0.52, 0.83);
      b.add('col', CYL, '#e8f0f4', [94.4, DESK.y + 0.06, 0.6], [0.035, 0.12, 0.035]); b.add('col', CYL, '#b8743a', [94.4, DESK.y + 0.05, 0.6], [0.032, 0.08, 0.032]);
      b.bb('col', '#4a5a4a', x0 + 0.05, x0 + 0.5, 0, 1.6, 3.6, 4.6);   // a steel cupboard
      b.bb('noshade', '#f2b234', x0 + 0.01, x0 + 0.03, 1.5, 2.0, 1.0, 1.6);   // duty roster
      tube(b, (x0 + x1) / 2, H - 0.1, 3.0, 'x'); }
    void tod; return meshesOf(b, MATS());
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props (driven by the story's stage fx) ----------------
export type MallFx = {
  feeds?: Feed[];              // the 8 monitor feeds (cam 1..8)
  hi?: number;                 // monitor index ringed in red (-1 = none)
  tube?: number;               // corridor + room tube light level (flicker) 0..1
  night?: number;              // 1 = night (practical lights on, monitor glow), 0 = morning
  chairYaw?: number;           // his chair (rad; 0 = backrest toward +z)
  cap?: boolean;               // his cap + wireless lying on the floor (morning)
  walkieDesk?: boolean;        // the wireless set lies on the desk
  latched?: boolean;           // the latch on the room door is shut
};
const MAT = new Map<string, THREE.Material>();
const bm = (c: string, o = 1) => { let m = MAT.get('b' + c + o); if (!m) { m = new THREE.MeshBasicMaterial({color: c, transparent: o < 1, opacity: o, fog: false, depthWrite: o >= 1}); MAT.set('b' + c + o, m); } return m; };
const tm = (t: THREE.Texture, key: string) => { let m = MAT.get(key); if (!m) { m = new THREE.MeshBasicMaterial({map: t, fog: false, toneMapped: false}); MAT.set(key, m); } return m; };
const lt = (t: THREE.Texture, key: string) => { let m = MAT.get('lt' + key); if (!m) { m = lookToon({map: t}); MAT.set('lt' + key, m); } return m; };
let CHAIRG: THREE.Group | null = null;
function officeChair() { if (CHAIRG) return CHAIRG; const b = new Build();
  for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; b.box('col', '#2a2a30', [Math.sin(a) * 0.17, 0.05, Math.cos(a) * 0.17], [0.05, 0.04, 0.34], [0, a, 0]); }
  b.add('col', CYL, '#3a3a42', [0, 0.25, 0], [0.03, 0.4, 0.03]); b.box('col', '#2c3448', [0, 0.47, 0], [0.48, 0.07, 0.46]);
  b.box('col', '#2c3448', [0, 0.7, 0.24], [0.46, 0.38, 0.06], [-0.08, 0, 0]);
  CHAIRG = new THREE.Group(); meshesOf(b, MATS()).forEach((m) => CHAIRG!.add(m)); return CHAIRG; }
let SMALL: {cap: THREE.Group; walkie: THREE.Group} | null = null;
function smallProps() { if (SMALL) return SMALL;
  const c = new Build(); c.add('col', SPH, '#26304a', [0, 0.0, 0], [0.13, 0.07, 0.13]); c.box('col', '#1e2638', [0.0, -0.02, 0.13], [0.2, 0.015, 0.12]); c.box('col', '#c8a040', [0, 0.04, 0.12], [0.05, 0.03, 0.01]);
  const w = new Build(); w.box('col', '#26262c', [0, 0.02, 0], [0.07, 0.04, 0.16]); w.box('col', '#2a2a30', [0.02, 0.02, -0.13], [0.015, 0.015, 0.11]); w.box('lit', '#8fd0a8', [0, 0.042, 0.03], [0.045, 0.004, 0.04]);
  const g1 = new THREE.Group(), g2 = new THREE.Group(); meshesOf(c, MATS()).forEach((m) => g1.add(m)); meshesOf(w, MATS()).forEach((m) => g2.add(m)); SMALL = {cap: g1, walkie: g2}; return SMALL; }

/** the hall light for the area the camera is in: fixed positions, so the light never slides with a camera move */
const FOOD_LANE_X = 31.5;
const hallLight = (x: number): [number, number, number] => x < 10 ? [GLASS[0], H - 0.3, 4.5] : x < 50 ? [FOOD_LANE_X, H - 0.3, 7] : x < 65 ? [56, H + 0.3, 5] : [COR.x0 + 1.5, H - 0.3, 6];
export const MallProps: React.FC<{fx: MallFx; f: number; cam: THREE.Vector3}> = ({fx, f, cam}) => {
  const chair = useMemo(() => officeChair(), []), sp = useMemo(() => smallProps(), []);
  const night = fx.night ?? 1, tubeK = fx.tube ?? 1, feeds = fx.feeds ?? ['', '', '', '', '', '', '', ''];
  const inRoom = cam.x > ROOM.x0 - 2 && cam.x < ROOM.x1 + 2, inCor = cam.x > COR.x0 - 6 && cam.x < COR.x1 + 6;
  void inCor;
  return (<group>
    {/* signs, glass doors, posters, the clock */}
    <mesh geometry={PLANE} material={tm(mallSign(), 'mallsign')} position={[ENTRY[0], 9.4, 0.14]} scale={[22, 3.9, 1]} />
    <mesh geometry={PLANE} material={lt(signTex('GATE 1', '#2f6f73', '#f4f0e6'), 'gate1')} position={[GLASS[0], 3.1, 0.07]} scale={[2.2, 0.42, 1]} />
    <mesh geometry={PLANE} material={tm(glassTex(), 'glass')} position={[GLASS[0], 1.42, 0.07]} scale={[3.5, 2.8, 1]} />
    {[[-17, 0], [-3.2, 1]].map(([x, k]) => <mesh key={'p' + x} geometry={PLANE} material={lt(posterTex(k), 'poster' + k)} position={[x, 1.7, 0.03]} scale={[1.1, 1.55, 1]} />)}
    {STALLS.map(([x, t]) => <mesh key={t} geometry={PLANE} material={lt(signTex(t, '#f4f0e6', '#c8432a'), 'stall' + t)} position={[x, 2.85, 0.03]} scale={[3.2, 0.6, 1]} />)}
    <mesh geometry={PLANE} material={lt(signTex('SECURITY', '#c8432a', '#f4f0e6'), 'secsign')} position={[SEC_DOOR[0], 2.55, 0.03]} scale={[1.5, 0.3, 1]} />
    <mesh geometry={PLANE} material={lt(signTex('STAFF ONLY', '#f2b234', INK), 'staff')} position={[SEC_DOOR[0], 1.55, 0.08]} scale={[0.7, 0.14, 1]} />
    <mesh geometry={PLANE} material={lt(clockTex(), 'clock')} position={CLOCK} rotation={[0, Math.PI / 2, 0]} scale={0.42} />
    {/* the monitor wall (bright feeds) + a red ring on the one that matters */}
    {feeds.map((st, i) => { const p = monAt(i), n = Math.floor(f / 3); const key = `feed:${i + 1}:${st}:${st === 'noise' ? n % 3 : 0}`;
      return <mesh key={'m' + i} geometry={PLANE} material={tm(feedTex(i + 1, st, n), key)} position={p} scale={[MON.w, MON.h, 1]} />; })}
    {fx.hi !== undefined && fx.hi >= 0 && (() => { const p = monAt(fx.hi); return <group position={[p[0], p[1], p[2] + 0.004]}>
      {[[0, MON.h / 2], [0, -MON.h / 2]].map(([x, y], k) => <mesh key={'h' + k} geometry={PLANE} material={bm('#e8483a')} position={[x, y, 0]} scale={[MON.w + 0.04, 0.025, 1]} />)}
      {[[MON.w / 2, 0], [-MON.w / 2, 0]].map(([x, y], k) => <mesh key={'v' + k} geometry={PLANE} material={bm('#e8483a')} position={[x, y, 0]} scale={[0.025, MON.h + 0.04, 1]} />)}</group>; })()}
    {/* his chair, the latch, the cap and wireless */}
    <primitive object={chair} position={CHAIR} rotation={[0, fx.chairYaw ?? 0, 0]} />
    <mesh geometry={BOX} material={bm('#b8b8c0')} position={[LATCH[0], LATCH[1], LATCH[2] + (fx.latched ? 0.0 : 0.09)]} scale={[0.03, 0.03, 0.16]} />
    <mesh geometry={BOX} material={bm('#9a9aa2')} position={[LATCH[0], LATCH[1], LATCH[2] - 0.1]} scale={[0.035, 0.06, 0.04]} />
    {fx.cap && <primitive object={sp.cap} position={CAP_FLOOR} rotation={[0.2, 0.7, 0.1]} />}
    {fx.cap && <primitive object={sp.walkie} position={[CAP_FLOOR[0] - 0.55, 0.02, CAP_FLOOR[2] + 0.25]} rotation={[0, 1.2, 0]} />}
    {fx.walkieDesk && <primitive object={sp.walkie} position={[94.0, DESK.y, 0.7]} rotation={[0, 0.3, 0]} />}
    <mesh geometry={SPH} material={bm('#2a2a30')} position={CCTV8} scale={[0.07, 0.06, 0.07]} />
    {/* practical lights */}
    {inRoom && <pointLight position={[MON.cx, 1.9, 1.0]} intensity={(4.5 * night + 1.0)} distance={6} decay={1.4} color={'#a8c8ff'} />}
    {inRoom && <pointLight position={[(ROOM.x0 + ROOM.x1) / 2, H - 0.3, 3.0]} intensity={(night ? 3.2 : 6) * tubeK} distance={8} decay={1.3} color={night ? '#e8eeff' : '#fff2dc'} />}
    {!inRoom && <pointLight position={hallLight(cam.x)} intensity={3.5 * tubeK * night + 2 * (1 - night)} distance={12} decay={1.2} color={'#dfe8ff'} />}
    {cam.x < -30 && <pointLight position={[ENTRY[0], 8, 4]} intensity={10} distance={18} decay={1.2} color={'#ffcf8a'} />}
  </group>);
};
void cl;
