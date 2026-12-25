// Gaon kit (engine v3): "Sindoor wala gaon" - a village house in Kesharpur (made-up village): the open courtyard (aangan) with an
// old brick well, tulsi chaura and a charpai; the new bride's room (mirror over a dressing table, palang, wall clock, a door that
// gets knocked); the lane outside with neighbours' houses, trees and the village name board. Same language as the other kits:
// flat toon solids with vertex colours, painted canvas textures, dark ink. Layout = gaonData.ts. Dynamic bits come from stage fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {AAN, WALL_H, T, RM, RDOOR, GATE, LANE, KUAN, KUAN_R, KUAN_H, TULSI, CHARPAI, MIRROR, TABLE, BED, CLOCK, LANTERN_A, LANTERN_R, BOARD, TREES, NEIGH, OPP, type V3} from './gaonData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

// ---------------- painted textures (white-based: multiplied by the vertex colour) ----------------
function speck(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, r = 2, rgb = '0,0,0') {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rgb},${a * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (0.4 + rnd()), 0, 7); g.fill(); } }
function paintMud() { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(7); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.05})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  speck(g, 512, 512, 900, 0.14, rnd, 1.6); speck(g, 512, 512, 140, 0.12, rnd, 3.5, '90,60,40'); return tex(c, true); }
function paintPlaster() { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(13); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.04})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 40 + rnd() * 90, 30 + rnd() * 60, 0, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, 380, 0, 512); gr.addColorStop(0, 'rgba(60,40,20,0)'); gr.addColorStop(1, 'rgba(60,40,20,.22)'); g.fillStyle = gr; g.fillRect(0, 380, 512, 132);   // damp at the base
  g.strokeStyle = 'rgba(40,30,30,.22)'; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { let x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 40; y += rnd() * 26; g.lineTo(x, y); } g.stroke(); }
  speck(g, 512, 512, 500, 0.08, rnd, 1.4); return tex(c, true); }
function paintBrick() { const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(21); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const x = k * 64 + (r % 2) * 32; g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.1})`; g.fillRect(x + 2, r * 32 + 2, 60, 28); }
  g.fillStyle = 'rgba(40,24,20,.32)'; for (let r = 0; r <= 8; r++) g.fillRect(0, r * 32 - 1, 256, 3); for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) g.fillRect(k * 64 + (r % 2) * 32 - 1, r * 32, 3, 32);
  speck(g, 256, 256, 200, 0.1, rnd, 1.2); return tex(c, true); }
function paintWood() { const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(29); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.07})`; g.fillRect(x, 0, 32, 256); g.fillStyle = 'rgba(30,16,10,.4)'; g.fillRect(x, 0, 2, 256); }
  g.strokeStyle = 'rgba(40,20,10,.16)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const x = rnd() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 80, x - 6, 170, x + 3, 256); g.stroke(); }
  return tex(c, true); }
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } };
/** village name board (Roman script, made-up village) */
const boardTex = () => card('kboard', 1024, 400, (g, w, h) => {
  g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, w, h); g.lineWidth = 22; g.strokeStyle = '#2a5f9a'; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = '#1a1614'; fit(g, 'KESHARPUR', w - 120, 170); g.fillText('KESHARPUR', w / 2, h * 0.44);
  g.fillStyle = '#2a5f9a'; fit(g, 'GRAM PANCHAYAT', w - 300, 56); g.fillText('GRAM PANCHAYAT', w / 2, h * 0.78);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,60,40,${0.12 * Math.random()})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
/** round wall clock at 12:00 */
const clockTex = () => card('clock1200', 256, 256, (g, w) => {
  g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(w / 2, w / 2, 118, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#6a3a1e'; g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(w / 2 + Math.sin(a) * 94 - 4, w / 2 - Math.cos(a) * 94 - 9, 8, 18); }
  g.lineCap = 'round'; g.strokeStyle = INK; for (const [r, lw] of [[60, 13], [92, 8]]) { g.lineWidth = lw; g.beginPath(); g.moveTo(w / 2, w / 2 + 10); g.lineTo(w / 2, w / 2 - r); g.stroke(); }
  g.fillStyle = '#b21f1a'; g.beginPath(); g.arc(w / 2, w / 2, 9, 0, 7); g.fill(); });
/** the mirror glass: cool silver with a soft sheen */
const glassTex = () => card('glass', 256, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9aa6b8'); gr.addColorStop(0.45, '#cfd8e4'); gr.addColorStop(0.55, '#b4c0d0'); gr.addColorStop(1, '#7a8496'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(w * 0.15, 0); g.lineTo(w * 0.32, 0); g.lineTo(w * 0.05, h * 0.45); g.lineTo(w * 0, h * 0.4); g.fill(); });

// ---------------- merged static geometry ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 14, 10), CONE = new THREE.ConeGeometry(1, 1, 10);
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
  bb(k: string, col: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, uvs?: [number, number]) { this.add(k, BOX, col, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], undefined, uvs); }
}
const NOSHADE = ['noshade', 'lit'];
const MATS = () => ({col: lookToon({vertexColors: true}), noshade: lookToon({vertexColors: true}),
  mud: lookToon({map: paintMud(), vertexColors: true}), plaster: lookToon({map: paintPlaster(), vertexColors: true}),
  brick: lookToon({map: paintBrick(), vertexColors: true}), wood: lookToon({map: paintWood(), vertexColors: true}),
  lit: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, fog: false})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !NOSHADE.includes(k); m.receiveShadow = k !== 'lit'; m.frustumCulled = false; out.push(m); }
  return out;
}
const LIME = '#eadfc8', DADO = '#a8643e', FACADE = '#d9a45a', ROOMW = '#b9cad6', ROOMD = '#4f6386', DARK = '#1a1410', WOOD = '#7a4a2a';

function tree(b: Build, p: V3, rnd: () => number) {
  const h = 2.6 + rnd() * 1.2; b.add('col', CYL, '#5a3a24', [p[0], h / 2, p[2]], [0.26, h, 0.26]);
  for (let i = 0; i < 5; i++) { const r = 1.1 + rnd() * 0.8; b.add('col', SPH, i % 2 ? '#3f6a3a' : '#4f7a42', [p[0] + (rnd() - 0.5) * 2.2, h + 0.6 + rnd() * 1.4, p[2] + (rnd() - 0.5) * 2.2], [r, r * 0.8, r]); }
}
/** a house front facing +z (fz = facade z) or -z: door, windows, a chajja over the door, a parapet */
function facade(b: Build, x0: number, x1: number, h: number, col: string, fz: number, dir: 1 | -1, rnd: () => number) {
  const zf = fz + dir * 0.012, zf2 = fz + dir * 0.03;
  const dx = x0 + (x1 - x0) * (0.3 + rnd() * 0.4);
  b.bb('noshade', DARK, dx - 0.55, dx + 0.55, 0, 2.05, Math.min(zf, zf2), Math.max(zf, zf2));
  b.bb('col', WOOD, dx - 0.65, dx + 0.65, 2.05, 2.15, Math.min(fz, zf2 + dir * 0.02), Math.max(fz, zf2 + dir * 0.02));
  b.bb('col', '#8a7a66', dx - 0.9, dx + 0.9, 2.3, 2.38, Math.min(fz, fz + dir * 0.7), Math.max(fz, fz + dir * 0.7));   // chajja
  for (let x = x0 + 1.0; x < x1 - 1.0; x += 2.6) if (Math.abs(x - dx) > 1.4) { b.bb('noshade', '#2a2a36', x - 0.4, x + 0.4, 1.1, 1.8, Math.min(zf, zf2), Math.max(zf, zf2));
    for (const bx of [-0.2, 0, 0.2]) b.bb('col', '#4a4a52', x + bx - 0.015, x + bx + 0.015, 1.1, 1.8, Math.min(zf2, zf2 + dir * 0.03), Math.max(zf2, zf2 + dir * 0.03)); }
  b.bb('col', '#ffffff', x0, x1, h, h + 0.22, Math.min(fz, fz + dir * 0.06), Math.max(fz, fz + dir * 0.06)); void col;
}

export const GaonWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(31), {x0, x1, z0, z1} = AAN;
    // ===== ground: lane + village (mud), courtyard floor (lime-washed mud), room floor (red oxide) =====
    b.bb('mud', '#a8865e', LANE.x0 - 20, LANE.x1 + 20, -0.06, 0, -30, 40, [4, 4]);
    b.bb('mud', '#c8b48e', x0, x1, 0, 0.02, z0, z1, [3, 3]);
    b.bb('col', '#8a3a2a', RM.x0, RM.x1 - T, 0, 0.025, RM.z0, RM.z1);
    // ===== courtyard walls (lime wash inside, a brown dado band), parapets, doorways of the other rooms =====
    const W = (x0_: number, x1_: number, za: number, zb: number) => b.bb('plaster', LIME, x0_, x1_, 0, WALL_H, za, zb, [3, 3]);
    W(RM.x0 - T, x1 + T, z0 - T, z0);                                        // north
    b.bb('plaster', LIME, x1, x1 + T, 0, WALL_H, z0, z1, [3, 3]);           // east
    W(RM.x0 - T, GATE.x0, z1, z1 + T); W(GATE.x1, x1 + T, z1, z1 + T); b.bb('plaster', LIME, GATE.x0, GATE.x1, GATE.h, WALL_H, z1, z1 + T, [3, 3]);   // south
    b.bb('plaster', LIME, x0 - T, x0, 0, WALL_H, z0, RDOOR.z0, [3, 3]); b.bb('plaster', LIME, x0 - T, x0, 0, WALL_H, RDOOR.z1, z1, [3, 3]); b.bb('plaster', LIME, x0 - T, x0, RDOOR.h, WALL_H, RDOOR.z0, RDOOR.z1, [3, 3]);
    b.bb('plaster', LIME, RM.x0 - T, RM.x0, 0, WALL_H, z0, z1, [3, 3]);
    // dado band on the courtyard side
    b.bb('col', DADO, x0 + 0.004, x1 - 0.004, 0.02, 0.85, z0 + 0.004, z0 + 0.014);
    b.bb('col', DADO, x1 - 0.014, x1 - 0.004, 0.02, 0.85, z0 + 0.004, z1 - 0.004);
    b.bb('col', DADO, x0 + 0.004, GATE.x0, 0.02, 0.85, z1 - 0.014, z1 - 0.004); b.bb('col', DADO, GATE.x1, x1 - 0.004, 0.02, 0.85, z1 - 0.014, z1 - 0.004);
    b.bb('col', DADO, x0 + 0.004, x0 + 0.014, 0.02, 0.85, z0 + 0.004, RDOOR.z0); b.bb('col', DADO, x0 + 0.004, x0 + 0.014, 0.02, 0.85, RDOOR.z1, z1 - 0.004);
    // parapets
    for (const [a, c, za, zb] of [[RM.x0 - T - 0.05, x1 + T + 0.05, z0 - T - 0.05, z0 + 0.05], [x1 - 0.05, x1 + T + 0.05, z0, z1], [RM.x0 - T - 0.05, x1 + T + 0.05, z1 - 0.05, z1 + T + 0.05], [x0 - T - 0.05, x0 + 0.05, z0, z1], [RM.x0 - T - 0.05, RM.x0 + 0.05, z0, z1]] as [number, number, number, number][])
      b.bb('col', '#c8b89a', a, c, WALL_H, WALL_H + 0.16, za, zb);
    // doorways of the other rooms (dark, wooden frames) + a niche with a diya
    for (const dx of [-2.6, 1.0]) { b.bb('noshade', DARK, dx - 0.5, dx + 0.5, 0.02, 2.0, z0 + 0.016, z0 + 0.03); b.bb('col', WOOD, dx - 0.6, dx + 0.6, 2.0, 2.12, z0, z0 + 0.06);
      for (const e of [-0.56, 0.56]) b.bb('col', WOOD, dx + e - 0.05, dx + e + 0.05, 0.02, 2.0, z0, z0 + 0.06); }
    b.bb('noshade', DARK, x1 - 0.03, x1 - 0.016, 0.02, 2.0, -1.2, -0.2); b.bb('col', WOOD, x1 - 0.06, x1, 2.0, 2.12, -1.3, -0.1);
    // gate: open wooden leaves, the house front facade (ochre) outside
    for (const s of [-1, 1]) b.add('wood', BOX, '#8a5a32', [s * (GATE.x1 + 0.02) , GATE.h / 2 - 0.05, z1 + T + 0.45], [0.06, GATE.h - 0.1, 0.85], [0, 0, 0], [1, 1]);
    b.bb('col', WOOD, GATE.x0 - 0.12, GATE.x1 + 0.12, GATE.h, GATE.h + 0.14, z1 + T, z1 + T + 0.05);
    b.bb('plaster', FACADE, RM.x0 - T, GATE.x0, 0, WALL_H, z1 + T, z1 + T + 0.012, [3, 3]); b.bb('plaster', FACADE, GATE.x1, x1 + T, 0, WALL_H, z1 + T, z1 + T + 0.012, [3, 3]);
    b.bb('plaster', FACADE, GATE.x0, GATE.x1, GATE.h + 0.14, WALL_H, z1 + T, z1 + T + 0.012, [3, 3]);
    for (let i = 0; i < 9; i++) b.add('col', SPH, i % 2 ? '#f2992a' : '#f2c21a', [GATE.x0 + (i + 0.5) * (GATE.x1 - GATE.x0) / 9, GATE.h - 0.06 - 0.12 * Math.sin((i + 0.5) / 9 * Math.PI), z1 + T + 0.04], [0.05, 0.05, 0.05]);   // marigold toran
    // ===== Kavya's room =====
    { const {x0: a, x1: c, z0: za, z1: zb, h} = RM, ci = c - T;
      b.bb('noshade', '#d4d8dc', a - 0.1, c + 0.05, h, h + 0.1, za - 0.1, zb + 0.1);                       // ceiling
      for (let x = a + 0.8; x < ci; x += 1.3) b.bb('wood', '#5a3a24', x - 0.07, x + 0.07, h - 0.16, h, za, zb, [1, 1]);   // beams
      b.bb('plaster', LIME, a, ci, 0, WALL_H, za - T, za, [3, 3]); b.bb('plaster', LIME, a, ci, 0, WALL_H, zb, zb + T, [3, 3]);
      // blue-washed inner skins + dark dado (offset from the walls, no coplanar faces)
      b.bb('plaster', ROOMW, a + 0.004, a + 0.014, 0.025, h, za, zb, [3, 3]);
      b.bb('plaster', ROOMW, a, ci, 0.025, h, za + 0.004, za + 0.014, [3, 3]); b.bb('plaster', ROOMW, a, ci, 0.025, h, zb - 0.014, zb - 0.004, [3, 3]);
      b.bb('plaster', ROOMW, ci - 0.014, ci - 0.004, 0.025, h, za, RDOOR.z0, [3, 3]); b.bb('plaster', ROOMW, ci - 0.014, ci - 0.004, 0.025, h, RDOOR.z1, zb, [3, 3]); b.bb('plaster', ROOMW, ci - 0.014, ci - 0.004, RDOOR.h, h, RDOOR.z0, RDOOR.z1, [3, 3]);
      b.bb('col', ROOMD, a + 0.016, a + 0.022, 0.025, 0.8, za + 0.016, zb - 0.016); b.bb('col', ROOMD, a + 0.016, ci - 0.016, 0.025, 0.8, za + 0.016, za + 0.022); b.bb('col', ROOMD, a + 0.016, ci - 0.016, 0.025, 0.8, zb - 0.022, zb - 0.016);
      b.bb('col', ROOMD, ci - 0.022, ci - 0.016, 0.025, 0.8, za + 0.016, RDOOR.z0); b.bb('col', ROOMD, ci - 0.022, ci - 0.016, 0.025, 0.8, RDOOR.z1, zb - 0.016);
      // door frame (inside) + a marigold string over the door
      b.bb('col', WOOD, ci - 0.05, ci - 0.016, 0.025, RDOOR.h + 0.1, RDOOR.z0 - 0.1, RDOOR.z0); b.bb('col', WOOD, ci - 0.05, ci - 0.016, 0.025, RDOOR.h + 0.1, RDOOR.z1, RDOOR.z1 + 0.1);
      b.bb('col', WOOD, ci - 0.05, ci - 0.016, RDOOR.h, RDOOR.h + 0.1, RDOOR.z0, RDOOR.z1);
      for (let i = 0; i < 11; i++) b.add('col', SPH, i % 2 ? '#f2992a' : '#f2c21a', [ci - 0.06, RDOOR.h + 0.02 - 0.16 * Math.sin((i + 0.5) / 11 * Math.PI), RDOOR.z0 - 0.15 + (i + 0.5) * (RDOOR.z1 - RDOOR.z0 + 0.3) / 11], [0.045, 0.045, 0.045]);
      // mirror (wooden frame, glass is a textured plane in GaonSigns) + dressing table + sindoor dibbi
      b.bb('wood', '#5a2f1a', MIRROR[0] - 0.5, MIRROR[0] + 0.5, MIRROR[1] - 0.66, MIRROR[1] + 0.66, za + 0.014, za + 0.07, [1, 1]);
      b.add('col', SPH, '#c89a48', [MIRROR[0], MIRROR[1] + 0.68, za + 0.05], [0.1, 0.1, 0.03]);
      b.bb('wood', '#6a3a22', TABLE[0] - 0.55, TABLE[0] + 0.55, 0.7, 0.8, TABLE[2] - 0.22, TABLE[2] + 0.22, [1, 1]);
      b.bb('wood', '#5a3020', TABLE[0] - 0.5, TABLE[0] + 0.5, 0.18, 0.7, TABLE[2] - 0.2, TABLE[2] + 0.12, [1, 1]);
      for (const e of [-0.5, 0.5]) b.bb('col', '#4a2818', TABLE[0] + e - 0.04, TABLE[0] + e + 0.04, 0, 0.18, TABLE[2] - 0.2, TABLE[2] + 0.2);
      for (const e of [-0.25, 0.25]) b.add('col', SPH, '#c89a48', [TABLE[0] + e, 0.45, TABLE[2] + 0.125], [0.025, 0.025, 0.012]);   // drawer knobs
      b.add('col', CYL, '#3a6a8a', [TABLE[0] + 0.32, 0.9, TABLE[2] - 0.05], [0.04, 0.2, 0.04]);   // a bottle
      // palang (bed) with a red sheet and pillows
      b.bb('wood', '#6a3a22', BED[0] - 1.0, BED[0] + 1.0, 0.3, 0.42, BED[2] - 0.95, BED[2] + 0.95, [1, 1]);
      for (const ex of [-0.95, 0.95]) for (const ez of [-0.9, 0.9]) b.bb('col', '#4a2818', BED[0] + ex - 0.05, BED[0] + ex + 0.05, 0, 0.42 + (ex < 0 ? 0.5 : 0.1), BED[2] + ez - 0.05, BED[2] + ez + 0.05);
      b.bb('col', '#a8202a', BED[0] - 0.96, BED[0] + 0.96, 0.42, 0.55, BED[2] - 0.92, BED[2] + 0.92);
      b.bb('wood', '#6a3a22', BED[0] - 1.02, BED[0] - 0.94, 0.42, 0.95, BED[2] - 0.92, BED[2] + 0.92, [1, 1]);
      for (const ez of [-0.45, 0.45]) b.add('col', SPH, '#f4e6d0', [BED[0] - 0.7, 0.62, BED[2] + ez], [0.22, 0.09, 0.32]);
      // the clock's rim, a trunk, a window with bars (south wall, moonlight)
      b.add('col', CYL, '#6a3a1e', [CLOCK[0] + 0.02, CLOCK[1], CLOCK[2]], [0.3, 0.04, 0.3], [0, 0, Math.PI / 2]);
      b.bb('wood', '#3a4a6a', a + 0.3, a + 1.2, 0.025, 0.55, za + 0.3, za + 0.9, [1, 1]); b.bb('col', '#c89a48', a + 0.3, a + 1.2, 0.5, 0.53, za + 0.29, za + 0.91);
      b.bb('noshade', '#1c2440', -8.6, -7.6, 1.3, 2.1, zb - 0.02, zb - 0.015);
      for (const x of [-8.4, -8.1, -7.8]) b.bb('col', '#3a3a42', x - 0.015, x + 0.015, 1.3, 2.1, zb - 0.03, zb - 0.02);
      b.bb('col', WOOD, -8.7, -7.5, 1.22, 1.3, zb - 0.1, zb - 0.014);
    }
    // ===== courtyard things: the old well, tulsi chaura, charpai, matkas, a clothes line =====
    { const [kx, , kz] = KUAN;
      b.add('brick', CYL, '#b0603e', [kx, KUAN_H / 2, kz], [KUAN_R, KUAN_H, KUAN_R], [0, 0, 0], [0.6, 0.4]);
      b.add('col', CYL, '#9a8a78', [kx, KUAN_H + 0.04, kz], [KUAN_R + 0.04, 0.08, KUAN_R + 0.04]);
      b.add('noshade', CYL, '#07060a', [kx, KUAN_H + 0.045, kz], [KUAN_R - 0.16, 0.08, KUAN_R - 0.16]);
      for (const s of [-1, 1]) b.bb('wood', '#5a3a24', kx + s * (KUAN_R + 0.02) - 0.07, kx + s * (KUAN_R + 0.02) + 0.07, 0, 1.95, kz - 0.07, kz + 0.07, [1, 1]);
      b.add('wood', CYL, '#6a4a2a', [kx, 1.85, kz], [0.05, 2 * KUAN_R + 0.3, 0.05], [0, 0, Math.PI / 2], [1, 1]);
      b.add('col', CYL, '#4a3020', [kx, 1.85, kz], [0.16, 0.08, 0.16], [Math.PI / 2, 0, 0]);
      b.bb('col', '#c8b48a', kx + 0.15 - 0.008, kx + 0.15 + 0.008, 0.6, 1.85, kz - 0.008, kz + 0.008);   // rope into the well
      b.add('col', CYL, '#b08a40', [kx - 0.55, KUAN_H + 0.2, kz + 0.45], [0.16, 0.24, 0.16]);           // brass bucket on the rim
      // a broken bangle and an old red chunri caught on the post (the bride's)
      b.bb('col', '#7a1018', kx + KUAN_R + 0.1, kx + KUAN_R + 0.14, 0.9, 1.5, kz - 0.18, kz + 0.06);
    }
    { const [tx, , tz] = TULSI; b.bb('plaster', '#e8d8b8', tx - 0.4, tx + 0.4, 0, 0.9, tz - 0.4, tz + 0.4, [1, 1]); b.bb('col', '#b2391f', tx - 0.42, tx + 0.42, 0.9, 0.98, tz - 0.42, tz + 0.42);
      for (let i = 0; i < 6; i++) b.add('col', SPH, i % 2 ? '#3f7a3a' : '#4f8a42', [tx + (rnd() - 0.5) * 0.4, 1.1 + rnd() * 0.35, tz + (rnd() - 0.5) * 0.4], [0.16, 0.2, 0.16]);
      b.add('col', SPH, '#f2c21a', [tx, 0.6, tz + 0.405], [0.06, 0.06, 0.01]); }
    { const [cx, , cz] = CHARPAI; for (const ex of [-0.92, 0.92]) for (const ez of [-0.42, 0.42]) b.add('col', CYL, '#5a3a24', [cx + ex, 0.2, cz + ez], [0.05, 0.4, 0.05]);
      b.bb('wood', '#6a4a2a', cx - 0.95, cx + 0.95, 0.36, 0.42, cz - 0.45, cz + 0.45, [1, 1]); b.bb('col', '#d8c490', cx - 0.88, cx + 0.88, 0.4, 0.44, cz - 0.38, cz + 0.38); }
    for (const [mx, mz, r] of [[4.4, -4.4, 0.3], [3.8, -4.5, 0.24], [-4.4, 4.4, 0.28]] as [number, number, number][]) { b.add('col', SPH, '#a8582e', [mx, r * 0.9, mz], [r, r * 0.95, r]); b.add('col', CYL, '#8a4422', [mx, r * 1.75, mz], [r * 0.4, r * 0.3, r * 0.4]); }
    b.bb('col', '#3a3a3a', -4.95, 4.95, 2.45, 2.465, 3.8, 3.815);   // clothes line
    // ===== the lane: neighbours, opposite houses, trees, the village board =====
    for (const [a, c, h, col] of NEIGH) { b.bb('plaster', col, a, c, 0, h, -2, 5, [3, 3]); facade(b, a, c, h, col, 5, 1, rnd); }
    for (const [a, c, h, col] of OPP) { b.bb('plaster', col, a, c, 0, h, 21, 26, [3, 3]); facade(b, a, c, h, col, 21, -1, rnd); }
    b.bb('plaster', '#c8b494', -40, 40, 0, 2.6, -12.2, -12); b.bb('plaster', '#c8b494', -40, 40, 0, 2.2, 31, 31.2);   // far walls / fields' edge
    for (const t of TREES) tree(b, t, rnd);
    for (let x = -36; x < 36; x += 4.5 + rnd() * 3) tree(b, [x, 0, -15 - rnd() * 4], rnd);
    for (let x = -36; x < 36; x += 4.5 + rnd() * 3) tree(b, [x, 0, 33 + rnd() * 4], rnd);
    for (const e of [-0.8, 0.8]) b.bb('col', '#3a3a42', BOARD[0] + e - 0.05, BOARD[0] + e + 0.05, 0, 2.15, BOARD[2] - 0.14, BOARD[2] - 0.065);
    b.bb('col', '#2a5f9a', BOARD[0] - 0.92, BOARD[0] + 0.92, 1.3, 2.12, BOARD[2] - 0.06, BOARD[2] - 0.02);
    // lanterns (bodies; the glow is dynamic)
    b.bb('col', '#3a3a42', LANTERN_A[0] - 0.012, LANTERN_A[0] + 0.012, LANTERN_A[1] + 0.12, LANTERN_A[1] + 0.3, LANTERN_A[2] - 0.08, LANTERN_A[2] - 0.05);
    b.add('col', CYL, '#3a3a42', [LANTERN_A[0], LANTERN_A[1] + 0.13, LANTERN_A[2]], [0.1, 0.04, 0.1]);
    b.add('col', CYL, '#3a3a42', [LANTERN_R[0], LANTERN_R[1] - 0.11, LANTERN_R[2]], [0.09, 0.03, 0.09]);
    void tod; return meshesOf(b, MATS());
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props (driven by the story's stage fx) ----------------
export type GaonFx = {
  night?: boolean;        // lanterns lit
  door?: number;          // room door open angle (rad, 0 = shut)
  knock?: number;         // 0..1 knock shake of the door (decays per knock)
  spill?: boolean;        // the sindoor dibbi lies spilled on the charpai (hook)
  dibbi?: boolean;        // the dibbi stands open on the dressing table
  fire?: number;          // flashback fire glow 0..1
  embers?: boolean;
};
const MAT = new Map<string, THREE.Material>();
const bm = (c: string, key = c) => { let m = MAT.get('b' + key); if (!m) { m = new THREE.MeshBasicMaterial({color: c, fog: false, toneMapped: false}); MAT.set('b' + key, m); } return m; };
const tm = (c: string) => { let m = MAT.get('t' + c); if (!m) { m = lookToon({color: c}); MAT.set('t' + c, m); } return m; };
const lt = (t: THREE.Texture, key: string) => { let m = MAT.get('lt' + key); if (!m) { m = lookToon({map: t, side: THREE.FrontSide}); MAT.set('lt' + key, m); } return m; };
let WOODMAT: THREE.Material | null = null, GLASSM: THREE.Material | null = null;
let CLOCKM: THREE.Material | null = null;
const clockM = () => (CLOCKM ??= lookToon({map: clockTex(), transparent: true, alphaTest: 0.5}));
const glassM = () => (GLASSM ??= new THREE.MeshBasicMaterial({map: glassTex(), toneMapped: false, fog: false}));
const woodM = () => (WOODMAT ??= lookToon({map: paintWood(), color: '#8a5a32'}));
const fl = (f: number, s: number) => 0.88 + 0.07 * Math.sin(f * 0.9 + s) + 0.05 * Math.sin(f * 2.3 + s * 3);   // lantern flicker
export const GaonProps: React.FC<{fx: GaonFx; f: number}> = ({fx, f}) => {
  const night = !!fx.night, ang = (fx.door ?? 0) + (fx.knock ?? 0) * 0.035 * Math.sin(f * 2.4), fire = fx.fire ?? 0;
  const DW = RDOOR.z1 - RDOOR.z0, hx = AAN.x0 - T / 2;
  return (<group>
    {/* the room door: two plank leaves hinged at the frame (it shakes when knocked) */}
    <group position={[hx, 0, RDOOR.z0]} rotation={[0, -ang, 0]}>
      <mesh geometry={BOX} material={woodM()} position={[0, RDOOR.h / 2, DW / 4]} scale={[0.06, RDOOR.h - 0.02, DW / 2 - 0.01]} castShadow receiveShadow />
      <mesh geometry={SPH} material={tm('#c89a48')} position={[-0.05, 1.05, DW / 2 - 0.06]} scale={0.025} />
    </group>
    <group position={[hx, 0, RDOOR.z1]} rotation={[0, ang, 0]}>
      <mesh geometry={BOX} material={woodM()} position={[0, RDOOR.h / 2, -DW / 4]} scale={[0.06, RDOOR.h - 0.02, DW / 2 - 0.01]} castShadow receiveShadow />
      <mesh geometry={SPH} material={tm('#c89a48')} position={[-0.05, 1.05, -DW / 2 + 0.06]} scale={0.025} />
    </group>
    {/* lanterns: glass glow + practical light (night only) */}
    {[LANTERN_A, LANTERN_R].map((p, i) => <mesh key={'lg' + i} geometry={CYL} material={bm(night ? '#ffcf70' : '#b8a890', night ? 'lon' : 'loff')} position={[p[0], p[1], p[2]]} scale={[0.07, 0.18, 0.07]} />)}
    {night && <pointLight position={[LANTERN_A[0], LANTERN_A[1] - 0.1, LANTERN_A[2] + 0.4]} intensity={7 * fl(f, 1)} distance={12} decay={1.25} color={'#ffb868'} />}
    {night && <pointLight position={[LANTERN_R[0], LANTERN_R[1] + 0.1, LANTERN_R[2] + 0.4]} intensity={4.2 * fl(f, 2)} distance={7} decay={1.2} color={'#ffb060'} />}
    {/* the sindoor dibbi: open on the dressing table, or spilled on the charpai */}
    {fx.dibbi && <group position={[TABLE[0] - 0.2, 0.8, TABLE[2] + 0.02]}>
      <mesh geometry={CYL} material={tm('#c89a48')} position={[0, 0.03, 0]} scale={[0.05, 0.06, 0.05]} />
      <mesh geometry={CYL} material={bm('#e8361f', 'sind')} position={[0, 0.061, 0]} scale={[0.042, 0.004, 0.042]} />
      <mesh geometry={CYL} material={tm('#c89a48')} position={[0.11, 0.012, 0.02]} scale={[0.055, 0.02, 0.055]} />
    </group>}
    {fx.spill && <group position={[CHARPAI[0] + 0.3, 0.445, CHARPAI[2] + 0.05]}>
      <mesh geometry={CYL} material={tm('#c89a48')} position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.1, 0.05]} />
      <mesh geometry={CYL} material={bm('#d8301a', 'sind2')} position={[0.14, 0.004, 0.02]} scale={[0.16, 0.006, 0.11]} />
      <mesh geometry={CYL} material={bm('#d8301a', 'sind2')} position={[0.32, 0.004, -0.04]} scale={[0.06, 0.006, 0.05]} />
    </group>}
    {/* flashback fire: orange glow from below + rising embers */}
    {fire > 0 && <pointLight position={[KUAN[0] - 1.2, 0.5, KUAN[2] + 2.6]} intensity={7 * fire * (0.8 + 0.2 * Math.sin(f * 1.7) * Math.sin(f * 0.63))} distance={7} decay={1.4} color={'#ff6a1a'} />}
    {fire > 0.05 && Array.from({length: 15}, (_, i) => { const x = -1.2 + i * 0.26, fl2 = 0.75 + 0.25 * Math.sin(f * (0.5 + (i % 3) * 0.17) + i * 1.9), h = (0.8 + ((i * 7) % 5) * 0.22) * fire * fl2;
      return (<group key={'fl' + i} position={[x, 0, -1.7 - ((i * 3) % 4) * 0.12]}>
        <mesh geometry={CONE} material={bm('#ff6a1a', 'fl0')} position={[0, h / 2, 0]} scale={[0.2, h, 0.2]} />
        <mesh geometry={CONE} material={bm('#ffd04a', 'fl1')} position={[0, h * 0.32, 0.06]} scale={[0.11, h * 0.62, 0.11]} /></group>); })}
    {fx.embers && Array.from({length: 26}, (_, i) => { const t = ((f * (0.012 + (i % 5) * 0.003) + i * 0.137) % 1); return (
      <mesh key={'em' + i} geometry={SPH} material={bm(i % 3 ? '#ff9a3a' : '#ffd070', 'em' + (i % 3))} position={[KUAN[0] - 3.4 + ((i * 0.618) % 1) * 3.6 + Math.sin(f * 0.05 + i) * 0.2, 0.1 + t * 3.2, KUAN[2] + 0.6 + ((i * 0.37) % 1) * 1.8]} scale={0.03 * (1 - t) + 0.008} />); })}
  </group>);
};
/** painted signs: the village board, the clock, the mirror glass */
export const GaonSigns: React.FC = () => (<group>
  <mesh geometry={PLANE} material={lt(boardTex(), 'kboard')} position={[BOARD[0], 1.71, BOARD[2] + 0.002 - 0.02]} scale={[1.8, 0.78, 1]} />
  <mesh geometry={PLANE} material={clockM()} position={[CLOCK[0] + 0.045, CLOCK[1], CLOCK[2]]} rotation={[0, Math.PI / 2, 0]} scale={0.5} />
  <mesh geometry={PLANE} material={glassM()} position={[MIRROR[0], MIRROR[1], RM.z0 + 0.075]} scale={[0.86, 1.18, 1]} />
</group>);
void WALL_H;
