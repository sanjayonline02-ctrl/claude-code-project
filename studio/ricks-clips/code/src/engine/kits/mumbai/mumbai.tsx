// Mumbai dabbawala kit (engine v3): an Andheri lane of chawl houses, the Andheri and Churchgate suburban platforms with a
// Western-line local train (cream + purple), an office street in Fort and an office interior. Same language as the other kits:
// flat toon solids with vertex colours, painted canvas textures, dark ink (the ink pass outlines everything). Layout = mumbaiData.ts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {HOUSES, HDEPTH, EDGE, TRAIN_Z, TRAIN_W, TRAIN_H, CAR_L, CARS, STA_A, STA_C, SIGN_A, SIGN_C, PILLARS_A, PILLARS_C, TRAIN_C_X, LUG_DOOR_DX,
  BLDGS, OFF, DESK, DESK_W, DESK_D, DESK_H, FAN, type House, type V3} from './mumbaiData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };

// ---------------- painted textures ----------------
function speck(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, r = 2, rgb = '0,0,0') {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rgb},${a * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (0.4 + rnd()), 0, 7); g.fill(); } }
function paintPlaster() {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(3); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,90,60,${0.03 + rnd() * 0.05})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 20 + rnd() * 50, 10 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  speck(g, 256, 256, 500, 0.08, rnd, 1.5);
  g.strokeStyle = 'rgba(60,40,30,.22)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { let x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 30; y += rnd() * 18; g.lineTo(x, y); } g.stroke(); }
  return tex(c, true);
}
function paintRoad() {   // 4 m tile: patched tar road with dust
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,80,90' : '255,245,225'},${0.05 + rnd() * 0.07})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  speck(g, 512, 512, 1200, 0.18, rnd, 2, '60,50,60'); speck(g, 512, 512, 400, 0.25, rnd, 2.2, '255,250,235');
  return tex(c, true);
}
function paintTiles() {   // 1 m: grey platform paving / office tiles
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(23); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 0.88 + rnd() * 0.12; g.fillStyle = `rgb(${255 * v | 0},${255 * v | 0},${250 * v | 0})`; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(40,30,40,.3)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); }
  speck(g, 256, 256, 300, 0.12, rnd, 1.5); return tex(c, true);
}
function paintBallast() { const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(41); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const v = 120 + rnd() * 120; g.fillStyle = `rgba(${v},${v * 0.95},${v * 0.9},.8)`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 3 + rnd() * 4, 2 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); }
  return tex(c, true); }
type SkyK = 'day' | 'golden';
const SKIES: Record<SkyK, {stops: [number, string][]; cloud: string; shade: string; city: [string, string]}> = {
  day: {stops: [[0, '#2f6fd0'], [0.4, '#5f9ae2'], [0.7, '#a9cdf0'], [0.86, '#d8e8f6'], [1, '#e2e8ee']], cloud: 'rgba(255,255,255,.96)', shade: 'rgba(160,178,222,.5)', city: ['rgba(150,170,205,.78)', 'rgba(120,140,180,.88)']},
  golden: {stops: [[0, '#3f52b0'], [0.38, '#7a74c0'], [0.62, '#d08aa4'], [0.78, '#f6a070'], [0.9, '#ffc884'], [1, '#f2b890']], cloud: 'rgba(255,214,186,.95)', shade: 'rgba(196,128,150,.5)', city: ['rgba(140,96,130,.78)', 'rgba(96,66,104,.9)']},
};
function paintSky(k: SkyK) {   // Mumbai skyline: towers, water tanks, a few old domes
  const SK = SKIES[k], c = cv(2048, 512), g = c.getContext('2d')!, rnd = R(5), gr = g.createLinearGradient(0, 0, 0, 512);
  SK.stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 18; i++) { const x = rnd() * 2048, y = 40 + rnd() * 180, s = 0.6 + rnd() * 1.2; g.fillStyle = SK.cloud;
    for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x + j * 34 * s, y - Math.sin(j / 5 * Math.PI) * 18 * s, 44 * s, 26 * s, 0, 0, 7); g.fill(); } g.fillStyle = SK.shade; g.fillRect(x - 40 * s, y + 8 * s, 240 * s, 10 * s); }
  SK.city.forEach((col, li) => { g.fillStyle = col; let x = 0; while (x < 2048) { const w = 30 + rnd() * 60, h = (li ? 40 : 80) + rnd() * (li ? 90 : 150); g.fillRect(x, 470 - h, w, h + 60);
    if (rnd() < 0.25) { g.fillRect(x + w * 0.3, 470 - h - 14, 10, 14); g.fillRect(x + w * 0.2, 470 - h - 26, 24, 12); }   // rooftop water tank
    if (li === 0 && rnd() < 0.08) { g.beginPath(); g.arc(x + w / 2, 470 - h, w * 0.45, Math.PI, 0); g.fill(); }
    x += w + rnd() * 8; } });
  return tex(c, true);
}
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const signTex = (t: string, bg: string, fg: string, border = true) => card(`sign:${t}:${bg}`, 1024, 192, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.lineWidth = 12; g.strokeStyle = fg; g.strokeRect(14, 14, w - 28, h - 28); } g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = fg; fit(g, t, w - 90, 112); g.fillText(t, w / 2, h / 2 + 6); });
const stationSign = (t: string) => card('station:' + t, 1024, 256, (g, w, h) => {   // Indian Railways: yellow board, black letters
  g.fillStyle = '#f6d21a'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = INK; fit(g, t, w - 80, 150); g.fillText(t, w / 2, h / 2 + 8); });
const posterTex = (i: number) => card('ad' + i, 512, 320, (g, w, h) => {
  const A = [['CHAI', 'GARMA GARAM', '#c8432a'], ['SABUN', 'NAHAO JHAKAAS', '#2a5f9a'], ['FILM', 'HOUSEFULL!', '#8a3a5a'], ['TOOTHPASTE', 'CHAMKAO', '#3f8a5a']][i % 4];
  g.fillStyle = A[2]; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf3e0'; g.fillRect(24, 24, w - 48, h - 48); g.fillStyle = A[2]; fit(g, A[0], w - 80, 110); g.fillText(A[0], w / 2, h * 0.42);
  g.fillStyle = INK; fit(g, A[1], w - 90, 50); g.fillText(A[1], w / 2, h * 0.75); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); });

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 14, 10);
const TOR = new THREE.TorusGeometry(1, 0.09, 8, 28);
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
const MATS = () => ({col: lookToon({vertexColors: true}), plaster: lookToon({map: paintPlaster(), vertexColors: true}), road: lookToon({map: paintRoad(), vertexColors: true}),
  tiles: lookToon({map: paintTiles(), vertexColors: true}), ballast: lookToon({map: paintBallast(), vertexColors: true})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !['road', 'tiles', 'ballast'].includes(k); m.receiveShadow = true; m.frustumCulled = false; out.push(m); }
  return out;
}

/** chawl house / office block facing +z */
function house(b: Build, s: House, office = false) {
  const w = s.x1 - s.x0, cx = (s.x0 + s.x1) / 2, rnd = R(Math.round(cx * 17 + 500));
  b.box('plaster', s.wall, [cx, s.h / 2, -HDEPTH / 2], [w, s.h, HDEPTH], undefined, [2, 2]);
  b.box('col', s.trim, [cx, s.h - 0.12, 0.08], [w + 0.1, 0.24, 0.3]); b.box('col', dark(s.trim, 0.85), [cx, s.h + 0.12, -0.2], [w + 0.1, 0.24, 0.6]);
  b.box('col', dark(s.wall, 0.75), [cx, 0.25, 0.04], [w, 0.5, 0.1]);
  if (s.door !== undefined) { const dx = s.door; b.box('col', '#5a3a2a', [dx, 1.15, 0.03], [1.2, 2.3, 0.06]); b.box('col', office ? '#3a4a5a' : '#7a4a2a', [dx - 0.29, 1.15, 0.115], [0.54, 2.15, 0.04]); b.box('col', office ? '#3a4a5a' : '#7a4a2a', [dx + 0.29, 1.15, 0.115], [0.54, 2.15, 0.04]);
    b.box('col', s.trim, [dx, 2.38, 0.08], [1.5, 0.16, 0.16]); for (const e of [-1, 1]) b.box('col', s.trim, [dx + e * 0.67, 1.15, 0.08], [0.12, 2.3, 0.14]);
    b.box('col', '#c8b890', [dx, 0.07, 0.45], [1.6, 0.14, 0.9]); }
  const floors = Math.max(1, Math.floor((s.h - 0.6) / 3));
  for (let fl = 0; fl < floors; fl++) {
    const y = 1.6 + fl * 3, n = Math.max(1, Math.round(w / (office ? 2.0 : 2.6)));
    for (let i = 0; i < n; i++) { const x = s.x0 + (w * (i + 0.5)) / n; if (fl === 0 && s.door !== undefined && Math.abs(x - s.door) < 1.4) continue;
      b.box('col', '#2c3a4a', [x, y, 0.02], [office ? 1.1 : 0.95, 1.15, 0.04]); for (let k = -2; k <= 2; k++) b.box('col', '#3a3a40', [x + k * 0.18, y, 0.06], [0.035, 1.15, 0.035]);
      b.box('col', s.trim, [x, y + 0.66, 0.08], [1.2, 0.14, 0.16]); b.box('col', s.trim, [x, y - 0.62, 0.1], [1.2, 0.1, 0.2]);
      if (!office && rnd() < 0.55) b.box('col', ['#c8432a', '#2f6f73', '#f2b234', '#8a3a5a'][Math.floor(rnd() * 4)], [x - 0.28, y + 0.05, 0.09], [0.3, 1.0, 0.02]); }
    if (s.balc && fl === 1) {   // balcony slab + railing + washing on the line
      b.box('col', dark(s.wall, 0.9), [cx, y - 0.9, 0.55], [w - 0.6, 0.14, 1.1]); b.box('col', '#4a4a52', [cx, y - 0.3, 1.08], [w - 0.6, 0.05, 0.05]);
      for (let x = s.x0 + 0.5; x < s.x1 - 0.3; x += 0.35) b.box('col', '#4a4a52', [x, y - 0.58, 1.08], [0.03, 0.56, 0.03]);
      for (let k = 0; k < 4; k++) b.box('col', ['#f2b234', '#c8432a', '#5b7fb5', '#f4f0e4'][k], [s.x0 + 1 + k * 0.7 + rnd() * 0.2, y - 0.5, 1.12], [0.5, 0.5, 0.02]);
    }
  }
  if (rnd() < 0.7 && !office) b.box('col', '#3a4a5a', [s.x1 - 0.5, 2.0, 0.05], [0.35, 0.45, 0.1]);
}
/** a suburban station: platform paving, edge, track bed, rails, back wall with posters, canopy, pillars */
function station(b: Build, st: {x0: number; x1: number}, pillars: number[]) {
  const cx = (st.x0 + st.x1) / 2, w = st.x1 - st.x0 + 4;
  b.box('tiles', '#c8c4bc', [cx, -0.6, (EDGE + 16) / 2], [w, 1.2, 16 - EDGE], undefined, [1, 1]);
  b.box('col', '#f2c21a', [cx, 0.004, EDGE + 0.22], [w, 0.012, 0.3]);   // yellow safety line (raised, no z-fight)
  b.box('col', '#a8a49c', [cx, -0.6, EDGE - 0.04], [w, 1.2, 0.08]);
  b.box('ballast', '#9a948a', [cx, -1.25, (EDGE - 7) / 2], [w, 0.1, 7 + EDGE + 0.0001 + 0.0], undefined, [1, 1]);
  for (let x = st.x0 - 2; x < st.x1 + 2; x += 0.6) b.box('col', '#6a5a4a', [x, -1.17, TRAIN_Z], [0.22, 0.08, 2.2]);
  for (const e of [-0.72, 0.72]) b.box('col', '#7a7a84', [cx, -1.08, TRAIN_Z + e], [w, 0.1, 0.08]);
  b.box('plaster', '#d8d0c0', [cx, 0.7, -6.9], [w, 4.0, 0.4], undefined, [2, 2]);   // back wall beyond the tracks
  for (let x = st.x0 + 2, i = 0; x < st.x1 - 2; x += 6, i++) b.box('col', '#4a4a52', [x, 1.4, -6.68], [3.2, 2.0, 0.06]);
  // canopy: deep green roof on pillars along the platform edge
  b.box('col', '#3f6a5a', [cx, 6.0, 0.6], [w, 0.16, 4.0]); b.box('col', '#e8e0cc', [cx, 5.88, 0.6], [w, 0.08, 3.8]); b.box('col', '#3f6a5a', [cx, 5.75, 2.55], [w, 0.4, 0.1]);
  for (const x of pillars) { b.box('col', '#3f6a5a', [x, 2.95, -0.87], [0.32, 5.9, 0.32]); b.box('col', '#f2c21a', [x, 0.5, -0.7], [0.34, 1.0, 0.02]); }
  // benches against the pillars' line, far from the action
  for (const x of [st.x0 + 1.5, st.x1 - 1.5]) { b.box('col', '#5a6a7a', [x, 0.45, -0.5], [1.6, 0.08, 0.45]); for (const e of [-0.7, 0.7]) b.box('col', '#3a3a40', [x + e, 0.22, -0.5], [0.06, 0.44, 0.4]); }
}
/** one local-train rake (CARS cars) built around x = 0; the first car's centre at x = 0, the others at -CAR_L, -2 CAR_L */
function trainBuild(b: Build) {
  const zf = TRAIN_Z + TRAIN_W / 2;
  for (let i = 0; i < CARS; i++) { const x = -i * CAR_L, L = CAR_L - 0.5;
    b.box('col', '#3a3a40', [x, -0.75, TRAIN_Z], [L - 1.6, 0.7, TRAIN_W - 0.4]);
    for (const e of [-L / 2 + 1.6, L / 2 - 1.6]) for (const d of [-0.6, 0.6]) b.add('col', CYL, '#2a2a30', [x + e + d, -0.85, zf - 0.32], [0.32, 0.12, 0.32], [Math.PI / 2, 0, 0]);
    b.box('col', '#efe6cf', [x, 1.55, TRAIN_Z], [L, 3.3, TRAIN_W]);
    b.box('col', '#7a3a6a', [x, 0.25, zf + 0.004], [L, 0.7, 0.02]); b.box('col', '#7a3a6a', [x, 2.75, zf + 0.004], [L, 0.22, 0.02]);
    b.box('col', '#c8c4c0', [x, 3.32, TRAIN_Z], [L, 0.22, TRAIN_W - 0.3]);
    const doors = [-L / 2 + 1.4, -L / 2 + 1.4 + LUG_DOOR_DX * 0 + (L - 2.8) / 2, L / 2 - 1.4];
    doors.forEach((dx, di) => { b.box('col', '#1e1a22', [x + dx, 1.25, zf + 0.012], [1.3, 2.4, 0.02]); for (const e of [-0.55, 0.55]) b.box('col', '#f2c21a', [x + dx + e, 1.3, zf + 0.04], [0.05, 1.8, 0.05]);
      void di; });
    for (let k = 0; k < 6; k++) { const wx = -L / 2 + 2.6 + k * ((L - 5.2) / 5); if (doors.some((d) => Math.abs(d - wx) < 1.0)) continue;
      b.box('col', '#2c3a4a', [x + wx, 1.85, zf + 0.012], [1.0, 0.8, 0.02]); for (let j = -2; j <= 2; j++) b.box('col', '#8a8a94', [x + wx + j * 0.18, 1.85, zf + 0.03], [0.03, 0.8, 0.03]); }
    if (i === 0) { b.box('col', '#7a3a6a', [x + L / 2 + 0.05, 1.55, TRAIN_Z], [0.12, 3.3, TRAIN_W]); b.box('col', '#2c3a4a', [x + L / 2 + 0.12, 2.2, TRAIN_Z], [0.04, 0.9, TRAIN_W - 0.8]);
      b.add('col', SPH, '#fff3c0', [x + L / 2 + 0.14, 0.9, TRAIN_Z + 0.9], [0.12, 0.12, 0.12]); b.add('col', SPH, '#fff3c0', [x + L / 2 + 0.14, 0.9, TRAIN_Z - 0.9], [0.12, 0.12, 0.12]); }
  }
}
/** the luggage door of a car: the middle door; returns its world x for a rake whose first car centre is at x0 */
export const luggageDoorX = (x0: number, car = 0) => x0 - car * CAR_L;
const SKY = new Map<SkyK, THREE.Texture>();
const skyTex = (k: SkyK) => { let t = SKY.get(k); if (!t && typeof document !== 'undefined') { t = paintSky(k); SKY.set(k, t); } return t ?? null; };

export const Mumbai: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build();
    for (const s of HOUSES) house(b, s);
    for (const s of BLDGS) house(b, s, true);
    // fillers between zones so wide shots never see the void
    b.box('plaster', '#d8c8a8', [-10, 3, -4], [4.2, 6, 6], undefined, [2, 2]); b.box('plaster', '#c8c0b0', [32, 3, -5], [12, 6, 4], undefined, [2, 2]);
    b.box('plaster', '#c8c0b0', [78, 3, -5], [12, 6, 4], undefined, [2, 2]); b.box('plaster', '#d8d0c0', [112, 3, -4], [8, 6, 6], undefined, [2, 2]);
    // ground: tar lane + office street; stations have their own paving
    b.box('road', '#b4aaa0', [-29, -0.06, 12], [40, 0.1, 24], undefined, [4, 4]);
    b.box('road', '#a8a4a4', [96, -0.06, 12], [32, 0.1, 24], undefined, [4, 4]);
    b.box('road', '#b4aaa0', [32, -0.07, 12], [14, 0.1, 24], undefined, [4, 4]); b.box('road', '#b4aaa0', [78, -0.07, 12], [14, 0.1, 24], undefined, [4, 4]);
    b.box('col', '#d8d0c4', [96, 0.06, 1.6], [24, 0.12, 3.2]);   // pavement in front of the offices
    b.box('col', '#d8d0c4', [-29, 0.05, 1.2], [34, 0.1, 2.4]);
    station(b, STA_A, PILLARS_A); station(b, STA_C, PILLARS_C);
    // office interior: cream walls, tiled floor, window, calendar, fan, desk, chair, files
    { const {x0, x1, z1, h} = OFF, cx = (x0 + x1) / 2;
      b.box('plaster', '#f0e6cc', [cx, h / 2, -0.2], [x1 - x0, h, 0.4], undefined, [2, 2]); b.box('plaster', '#6a8aa0', [cx, 0.55, -0.0], [x1 - x0, 1.1, 0.04], undefined, [2, 2]);
      for (const e of [x0 - 0.1, x1 + 0.1]) b.box('plaster', '#f0e6cc', [e, h / 2, z1 / 2], [0.2, h, z1], undefined, [2, 2]);
      b.box('tiles', '#d8d4c8', [cx, -0.04, z1 / 2], [x1 - x0, 0.08, z1], undefined, [1, 1]);
      b.box('col', '#e8e0cc', [cx, h + 0.1, z1 / 2], [x1 - x0 + 0.4, 0.2, z1]);
      b.box('col', '#8ac0e8', [x0 + 2.2, 2.2, 0.03], [1.8, 1.4, 0.04]); for (let k = -3; k <= 3; k++) b.box('col', '#3a3a40', [x0 + 2.2 + k * 0.25, 2.2, 0.07], [0.04, 1.4, 0.04]); b.box('col', '#f4ead6', [x0 + 2.2, 1.45, 0.1], [2.0, 0.1, 0.2]);
      b.box('col', '#7a5a3a', [x1 - 1.4, 1.1, 0.35], [1.6, 2.2, 0.6]); for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) b.box('col', ['#e8d8b0', '#c8432a', '#5b7fb5', '#f2b234'][(k + j) % 4], [x1 - 1.95 + j * 0.37, 0.55 + k * 0.6, 0.66], [0.3, 0.42, 0.04]);
      const [dx, , dz] = DESK; b.box('col', '#5a3a2a', [dx, DESK_H - 0.03, dz], [DESK_W, 0.06, DESK_D]); b.box('col', '#4a3024', [dx, DESK_H / 2 - 0.05, dz + DESK_D / 2 - 0.05], [DESK_W - 0.05, DESK_H - 0.1, 0.04]);
      b.box('col', '#2f4f6a', [dx, 0.46, dz - 0.82], [0.55, 0.06, 0.5]); b.box('col', '#2f4f6a', [dx, 0.88, dz - 1.08], [0.55, 0.8, 0.06]); for (const [a, c] of [[-0.24, -1.05], [0.24, -1.05], [-0.24, -0.6], [0.24, -0.6]]) b.box('col', '#3a3a40', [dx + a, 0.23, dz + c], [0.05, 0.46, 0.05]);
      for (const e of [-1, 1]) b.box('col', '#4a3024', [dx + e * (DESK_W / 2 - 0.05), DESK_H / 2 - 0.05, dz], [0.08, DESK_H - 0.1, DESK_D - 0.04]);
      for (let k = 0; k < 4; k++) b.box('col', ['#e8d8b0', '#d8c090', '#f0e4c8'][k % 3], [dx - 0.62, DESK_H + 0.04 + k * 0.07, dz - 0.18], [0.4, 0.06, 0.3], [0, (k % 3 - 1) * 0.1, 0]);
      b.box('col', '#2f4f6a', [dx + 0.6, DESK_H + 0.1, dz - 0.25], [0.3, 0.2, 0.06]);   // phone
      b.add('col', CYL, '#3a3a40', [FAN[0], (FAN[1] + h) / 2 + 0.1, FAN[2]], [0.025, h - FAN[1] + 0.2, 0.025]); b.add('col', CYL, '#e8e4dc', [FAN[0], FAN[1], FAN[2]], [0.16, 0.14, 0.16]);
      b.box('col', '#3a3a40', [cx, h + 0.0, FAN[2]], [x1 - x0, 0.1, 0.1]);
    }
    const mats = MATS(), meshes = meshesOf(b, mats);
    // the parked Churchgate train
    { const t = new Build(); trainBuild(t); const g = new THREE.Group(); meshesOf(t, mats).forEach((m) => g.add(m)); g.position.x = TRAIN_C_X; meshes.push(g); }
    const q = (t: THREE.Texture, p: V3, s: [number, number], r: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(PLANE, lookToon({map: t})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); m.receiveShadow = true; meshes.push(m); };
    for (const [st, sp] of [[STA_A, SIGN_A], [STA_C, SIGN_C]] as const) { q(stationSign(st.name), [sp[0], sp[1], sp[2] + 0.02], [3.0, 0.75]);
      const rod = new THREE.Mesh(BOX, lookToon({color: '#3a3a40'})); rod.scale.set(2.4, 0.06, 0.06); rod.position.set(sp[0], 5.8, sp[2]); meshes.push(rod);
      for (const e of [-1.1, 1.1]) { const r2 = new THREE.Mesh(BOX, lookToon({color: '#3a3a40'})); r2.scale.set(0.04, 2.45, 0.04); r2.position.set(sp[0] + e, 4.6, sp[2]); meshes.push(r2); }
      for (let x = st.x0 + 2, i = 0; x < st.x1 - 2; x += 6, i++) q(posterTex(i + (st === STA_C ? 2 : 0)), [x, 1.4, -6.64], [3.0, 1.85]); }
    for (const s of [...HOUSES, ...BLDGS]) if (s.sign) { const big = s.h > 8; q(signTex(s.sign, s.signBg!, s.signFg!), [(s.x0 + s.x1) / 2, big ? 3.0 : 2.85, 0.13], [big ? 6.2 : s.x1 - s.x0 - 0.8, big ? 0.8 : 0.6]); }
    for (let i = 0; i < CARS; i++) q(signTex('LUGGAGE', '#7a3a6a', '#fbf3e0', false), [TRAIN_C_X - i * CAR_L, 2.72, TRAIN_Z + TRAIN_W / 2 + 0.03], [1.25, 0.24]);
    q(card('office-cal', 384, 512, (g, w, h) => { g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fbf3e0'; fit(g, 'CALENDAR', w - 40, 60); g.fillText('CALENDAR', w / 2, 64);
      g.fillStyle = INK; g.font = `900 40px ${FONT}`; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) g.fillText(String(1 + r * 6 + c), 40 + c * 60, 180 + r * 66); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); }),
      [OFF.x0 + 4.6, 2.3, 0.03], [0.9, 1.2]);
    const sk = tod === 'golden' ? 'golden' : 'day';
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(200, 200, 150, 48, 1, true), new THREE.MeshBasicMaterial({map: skyTex(sk), side: THREE.BackSide, fog: false})); sky.position.set(40, 55, 10); meshes.push(sky);
    const sm = (sky.material as THREE.MeshBasicMaterial).map; if (sm) sm.repeat.set(2, 1);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(200, 32), new THREE.MeshBasicMaterial({color: sk === 'golden' ? '#3f52b0' : '#2f6fd0', side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(40, 130, 10); meshes.push(cap);
    return meshes;
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props (driven by the story's stage fx) ----------------
export type Tiffin = {p: V3; c?: string; ry?: number; s?: number; open?: boolean};
export type Crate = {p: V3; ry?: number; n?: number; tilt?: number};
export type MumbaiFx = {
  trainX?: number;                                   // Andheri rake: first car centre x (undefined = no train)
  tiffins?: Tiffin[]; crates?: Crate[];
  cycle?: {p: V3; ry: number; n: number};            // the dabbawala's bicycle with n tiffins hanging
  cards?: {id: string; p: V3; k: number; s?: number; r?: number}[];
  lid?: {p: V3; k: number; stage: number; labels: number; s?: number};
  steam?: number; fan?: number;
};
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string, alpha = false) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, transparent: alpha, alphaTest: alpha ? 0.4 : 0, side: THREE.DoubleSide}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3; sc?: number}> = ({m, p, s, r = [0, 0, 0], sc = 1}) => sc <= 0.001 ? null : <mesh geometry={PLANE} material={m} position={p} rotation={r} scale={[s[0] * sc, s[1] * sc, 1]} />;
const Bx: React.FC<{c: string; p: V3; s: V3; r?: V3}> = ({c, p, s, r = [0, 0, 0]}) => <mesh geometry={BOX} material={cm(c)} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const Cy: React.FC<{c: string; p: V3; s: V3; r?: V3}> = ({c, p, s, r = [0, 0, 0]}) => <mesh geometry={CYL} material={cm(c)} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** steel tiffin: three tiers, a painted lid mark, a carry handle (bottom at p) */
const TiffinM: React.FC<{t: Tiffin}> = ({t}) => {
  const s = t.s ?? 1, c = t.c ?? '#c8202a';
  if (t.open) return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={s}>
    {[[-0.2, '#f2b234'], [0, '#5f9a44'], [0.2, '#c8782a']].map(([x, food], i) => <group key={i} position={[x as number, 0, 0]}>
      <Cy c={'#c9ced6'} p={[0, 0.04, 0]} s={[0.085, 0.08, 0.085]} /><Cy c={food as string} p={[0, 0.081, 0]} s={[0.07, 0.004, 0.07]} /></group>)}
    {[0, 1, 2].map((i) => <Cy key={'r' + i} c={'#ecd8a8'} p={[0.0 + (i - 1) * 0.03, 0.006 + i * 0.012, 0.17]} s={[0.075, 0.01, 0.075]} />)}
  </group>;
  return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={s}>
    {[0, 1, 2].map((i) => <Cy key={i} c={'#c9ced6'} p={[0, 0.045 + i * 0.082, 0]} s={[0.085, 0.076, 0.085]} />)}
    {[1, 2].map((i) => <Cy key={'b' + i} c={'#8a909a'} p={[0, 0.006 + i * 0.082, 0]} s={[0.089, 0.012, 0.089]} />)}
    <Cy c={'#b8bec8'} p={[0, 0.255, 0]} s={[0.088, 0.02, 0.088]} />
    <Bx c={c} p={[0, 0.267, 0]} s={[0.16, 0.006, 0.05]} /><Bx c={c} p={[0, 0.18, 0.086]} s={[0.05, 0.06, 0.004]} />
    {[-1, 1].map((e) => <Bx key={e} c={'#7a808a'} p={[e * 0.07, 0.29, 0]} s={[0.012, 0.09, 0.012]} />)}
    <Bx c={'#7a808a'} p={[0, 0.335, 0]} s={[0.15, 0.014, 0.014]} />
  </group>;
};
const COLS = ['#c8202a', '#2a5f9a', '#3f8a5a', '#f2b234', '#8a3a5a', '#e86a2a'];
/** long wooden crate full of tiffins (bottom at p, long axis along local x) */
const CrateM: React.FC<{c: Crate}> = ({c}) => {
  const n = c.n ?? 12, L = 1.3, D = 0.42;
  return <group position={c.p} rotation={[c.tilt ?? 0, c.ry ?? 0, 0]}>
    <Bx c={'#a8794a'} p={[0, 0.03, 0]} s={[L, 0.06, D]} />
    {[-1, 1].map((e) => <Bx key={e} c={'#8a5a32'} p={[0, 0.1, e * (D / 2 - 0.02)]} s={[L, 0.14, 0.04]} />)}
    {[-1, 1].map((e) => <Bx key={'e' + e} c={'#8a5a32'} p={[e * (L / 2 - 0.02), 0.1, 0]} s={[0.04, 0.14, D]} />)}
    {Array.from({length: n}, (_, i) => <TiffinM key={i} t={{p: [-L / 2 + 0.12 + (Math.floor(i / 2)) * 0.2, 0.05, (i % 2 ? 1 : -1) * 0.1], c: COLS[(i * 7 + 3) % COLS.length], s: 0.95}} />)}
  </group>;
};
/** a heavy black bicycle with tiffins on the handlebar and the carrier (ground contact at p, facing local +x) */
const CycleM: React.FC<{p: V3; ry: number; n: number}> = ({p, ry, n}) => {
  const W = 0.32, hb: V3[] = [[0.55, 0.78, 0.22], [0.55, 0.78, -0.22], [0.42, 0.78, 0.3], [0.42, 0.78, -0.3]], car: V3[] = [[-0.62, 0.62, 0.22], [-0.62, 0.62, -0.22], [-0.38, 0.62, 0.22], [-0.38, 0.62, -0.22]];
  const spots = [...hb, ...car];
  return <group position={p} rotation={[0, ry, 0]}>
    {[-0.5, 0.5].map((x) => <mesh key={x} geometry={TOR} material={cm('#1e1a22')} position={[x, W, 0]} scale={[W, W, W * 1.2]} castShadow />)}
    {[-0.5, 0.5].map((x) => <Cy key={'h' + x} c={'#9a9aa4'} p={[x, W, 0]} s={[0.04, 0.06, 0.04]} r={[Math.PI / 2, 0, 0]} />)}
    <Bx c={'#1e1a22'} p={[0, 0.55, 0]} s={[0.95, 0.04, 0.04]} r={[0, 0, 0.12]} /><Bx c={'#1e1a22'} p={[-0.12, 0.45, 0]} s={[0.05, 0.5, 0.04]} r={[0, 0, 0.35]} />
    <Bx c={'#1e1a22'} p={[0.46, 0.55, 0]} s={[0.04, 0.5, 0.04]} r={[0, 0, -0.25]} /><Bx c={'#1e1a22'} p={[-0.32, 0.42, 0]} s={[0.4, 0.04, 0.04]} r={[0, 0, -0.5]} />
    <Bx c={'#1e1a22'} p={[0.52, 0.82, 0]} s={[0.05, 0.05, 0.62]} /><Bx c={'#3a2a24'} p={[-0.2, 0.72, 0]} s={[0.22, 0.06, 0.14]} />
    <Bx c={'#3a3a40'} p={[-0.5, 0.6, 0]} s={[0.36, 0.03, 0.3]} />
    {spots.slice(0, Math.min(n, spots.length)).map((s, i) => <TiffinM key={i} t={{p: [s[0], s[1] - 0.36, s[2]], c: COLS[(i * 5 + 1) % COLS.length], s: 0.9}} />)}
  </group>;
};
/** big painted lid close-up: stage 1 rang, 2 akshar, 3 numbers; labels 1..4 station / dabbawala / building / manzil */
const lidTex = (stage: number, labels: number) => card(`lid:${stage}:${labels}`, 1024, 1024, (g, w, h) => {
  const cx = w / 2, cy = h / 2 + 40, r = 300;
  g.fillStyle = '#b8bec8'; g.beginPath(); g.arc(cx, cy, r + 26, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#d8dde4'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, r - 40, 3.6, 4.4); g.stroke();
  if (stage >= 1) { g.save(); g.translate(cx, cy); g.rotate(-0.5); g.fillStyle = '#c8202a'; g.fillRect(-r * 0.9, -34, r * 1.8, 68); g.fillStyle = '#2a7a4a'; g.fillRect(-36, -r * 0.85, 72, r * 0.5); g.restore(); }
  g.fillStyle = INK;
  if (stage >= 2) { g.font = `900 170px ${FONT}`; g.fillText('CG', cx - 40, cy + 120); g.font = `900 120px ${FONT}`; g.fillStyle = '#2a5f9a'; g.fillText('K', cx + 170, cy - 130); }
  if (stage >= 3) { g.fillStyle = INK; g.font = `900 150px ${FONT}`; g.fillText('9', cx - 170, cy - 120); g.font = `900 110px ${FONT}`; g.fillText('12', cx + 190, cy + 140); }
  const lab = (t: string, x: number, y: number, tx: number, ty: number) => { g.strokeStyle = '#fbf3e0'; g.lineWidth = 16; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
    const s = fit(g, t, 300, 56), tw = g.measureText(t).width + 36; g.fillStyle = '#f6d21a'; g.fillRect(x - tw / 2, y - s * 0.7, tw, s * 1.4); g.lineWidth = 6; g.strokeRect(x - tw / 2, y - s * 0.7, tw, s * 1.4); g.fillStyle = INK; g.fillText(t, x, y + 4); };
  if (labels >= 1) lab('STATION', cx - 300, 90, cx - 60, cy + 60);
  if (labels >= 2) lab('DABBAWALA', cx + 290, 90, cx + 170, cy - 180);
  if (labels >= 3) lab('BUILDING', cx - 320, h - 70, cx - 170, cy - 60);
  if (labels >= 4) lab('MANZIL', cx + 320, h - 70, cx + 190, cy + 180);
});
type CardDef = {w: number; h: number; draw: (g: CanvasRenderingContext2D, w: number, h: number) => void};
const icon = (g: CanvasRenderingContext2D, kind: string, cx: number, cy: number, s: number) => {
  g.lineWidth = 10; g.strokeStyle = INK;
  if (kind === 'app') { g.fillStyle = '#3a3a48'; g.beginPath(); g.roundRect(cx - s * 0.42, cy - s * 0.72, s * 0.84, s * 1.44, 30); g.fill(); g.stroke(); g.fillStyle = '#8ac0e8'; g.fillRect(cx - s * 0.34, cy - s * 0.58, s * 0.68, s * 1.12);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { g.fillStyle = COLS[(i + j) % COLS.length]; g.fillRect(cx - s * 0.28 + i * s * 0.2, cy - s * 0.5 + j * s * 0.24, s * 0.15, s * 0.15); } }
  else if (kind === 'gps') { g.fillStyle = '#c8202a'; g.beginPath(); g.arc(cx, cy - s * 0.2, s * 0.42, Math.PI * 0.85, Math.PI * 0.15); g.lineTo(cx, cy + s * 0.65); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fbf3e0'; g.beginPath(); g.arc(cx, cy - s * 0.2, s * 0.16, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'scan') { g.fillStyle = '#fbf3e0'; g.fillRect(cx - s * 0.6, cy - s * 0.42, s * 1.2, s * 0.84); g.strokeRect(cx - s * 0.6, cy - s * 0.42, s * 1.2, s * 0.84); g.fillStyle = INK; for (let x = -0.5, i = 0; x < 0.5; x += 0.06, i++) g.fillRect(cx + x * s, cy - s * 0.3, s * (i % 3 ? 0.02 : 0.04), s * 0.6); g.strokeStyle = '#c8202a'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - s * 0.7, cy); g.lineTo(cx + s * 0.7, cy); g.stroke(); }
  else if (kind === 'pc') { g.fillStyle = '#3a3a48'; g.fillRect(cx - s * 0.65, cy - s * 0.55, s * 1.3, s * 0.85); g.strokeRect(cx - s * 0.65, cy - s * 0.55, s * 1.3, s * 0.85); g.fillStyle = '#8ac0e8'; g.fillRect(cx - s * 0.55, cy - s * 0.46, s * 1.1, s * 0.66); g.fillStyle = '#3a3a48'; g.fillRect(cx - s * 0.12, cy + s * 0.3, s * 0.24, s * 0.22); g.fillRect(cx - s * 0.4, cy + s * 0.5, s * 0.8, s * 0.1); }
  else if (kind === 'rang') { [[-0.3, -0.2, '#c8202a'], [0.28, -0.25, '#2a5f9a'], [-0.1, 0.3, '#3f8a5a'], [0.35, 0.3, '#f2b234']].forEach(([x, y, c]) => { g.fillStyle = c as string; g.beginPath(); g.arc(cx + (x as number) * s, cy + (y as number) * s, s * 0.26, 0, 7); g.fill(); g.stroke(); }); }
  else if (kind === 'num') { g.fillStyle = INK; g.font = `900 ${s * 0.95}px ${FONT}`; g.fillText('9·12', cx, cy + 10); }
  else if (kind === 'time') { g.fillStyle = '#1e2a3a'; g.fillRect(cx - s * 0.7, cy - s * 0.5, s * 1.4, s); g.strokeRect(cx - s * 0.7, cy - s * 0.5, s * 1.4, s); g.fillStyle = '#f6d21a'; g.font = `900 ${s * 0.2}px ${FONT}`;
    ['9:08  CHURCHGATE', '9:14  CHURCHGATE', '9:21  CHURCHGATE'].forEach((t, i) => { fit(g, t, s * 1.2, s * 0.2); g.fillText(t, cx, cy - s * 0.28 + i * s * 0.28); }); }
};
const iconCard = (kind: string, ok: boolean): CardDef => ({w: 512, h: 512, draw: (g, w, h) => {
  g.fillStyle = '#fbf3e0'; g.beginPath(); g.arc(w / 2, h / 2, 236, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = ok ? '#2a8a4a' : INK; g.stroke();
  icon(g, kind, w / 2, h / 2 + 6, 220);
  if (!ok) { g.strokeStyle = '#c8202a'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 110); g.lineTo(402, 402); g.moveTo(402, 110); g.lineTo(110, 402); g.stroke(); }
  else { g.fillStyle = '#2a8a4a'; g.beginPath(); g.arc(w - 100, 100, 62, 0, 7); g.fill(); g.strokeStyle = '#fbf3e0'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(w - 128, 100); g.lineTo(w - 106, 124); g.lineTo(w - 70, 78); g.stroke(); }
}});
const board = (lines: [string, string, number][], bg = '#fbf3e0', w = 768, h = 512): CardDef => ({w, h, draw: (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  const total = lines.reduce((a, l) => a + l[2], 0); let y = (h - total) / 2;
  for (const [t, col, sz] of lines) { g.fillStyle = col; fit(g, t, w - 80, sz * 0.82); g.fillText(t, w / 2, y + sz / 2 + 4); y += sz; }
}});
const clockCard = (hh: number, mm: number, label: string): CardDef => ({w: 512, h: 640, draw: (g, w) => {
  const cx = w / 2, cy = 260, r = 210; g.fillStyle = '#fbf3e0'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 6 : 14; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.78, cy - Math.cos(a) * r * 0.78); g.lineTo(cx + Math.sin(a) * r * 0.92, cy - Math.cos(a) * r * 0.92); g.stroke(); }
  const ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, am = mm / 60 * Math.PI * 2; g.lineCap = 'round';
  g.lineWidth = 20; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * r * 0.5, cy - Math.cos(ah) * r * 0.5); g.stroke();
  g.lineWidth = 12; g.strokeStyle = '#c8202a'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * r * 0.75, cy - Math.cos(am) * r * 0.75); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.fill();
  g.fillStyle = '#f6d21a'; g.fillRect(40, 500, w - 80, 120); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(40, 500, w - 80, 120); g.fillStyle = INK; fit(g, label, w - 120, 90); g.fillText(label, cx, 564);
}});
const relayCard: CardDef = {w: 1024, h: 420, draw: (g, w, h) => {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = INK; fit(g, 'RELAY', w - 80, 92); g.fillText('RELAY', w / 2, 70);
  const steps = ['GHAR', 'STATION', 'TRAIN', 'STATION', 'DAFTAR'], cols = ['#e9c27a', '#f6d21a', '#c8a0c0', '#f6d21a', '#8ac0e8'];
  steps.forEach((s, i) => { const x = 110 + i * 201, y = 250; g.fillStyle = cols[i]; g.beginPath(); g.arc(x, y, 72, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; fit(g, s, 130, 40); g.fillText(s, x, y + 2);
    if (i < 4) { g.lineWidth = 10; g.beginPath(); g.moveTo(x + 80, y); g.lineTo(x + 122, y); g.stroke(); g.beginPath(); g.moveTo(x + 122, y - 14); g.lineTo(x + 136, y); g.lineTo(x + 122, y + 14); g.closePath(); g.fillStyle = INK; g.fill(); } });
}};
const CARD_DEFS: Record<string, {def: CardDef; size: [number, number]; alpha?: boolean}> = {
  nope_app: {def: iconCard('app', false), size: [0.62, 0.62], alpha: true}, nope_gps: {def: iconCard('gps', false), size: [0.62, 0.62], alpha: true},
  nope_scan: {def: iconCard('scan', false), size: [0.62, 0.62], alpha: true}, nope_pc: {def: iconCard('pc', false), size: [0.62, 0.62], alpha: true},
  ok_rang: {def: iconCard('rang', true), size: [0.62, 0.62], alpha: true}, ok_num: {def: iconCard('num', true), size: [0.62, 0.62], alpha: true}, ok_time: {def: iconCard('time', true), size: [0.62, 0.62], alpha: true},
  clock9: {def: clockCard(9, 0, '9:00 AM'), size: [0.72, 0.9]}, clock1230: {def: clockCard(12, 30, '12:30 PM'), size: [0.72, 0.9]}, clock_eve: {def: clockCard(5, 30, 'SHAAM'), size: [0.72, 0.9]},
  relay: {def: relayCard, size: [1.9, 0.78]},
  lakhon: {def: board([['LAAKHON', '#c8202a', 150], ['TIFFIN', INK, 130], ['HAR DIN', '#2a5f9a', 110]]), size: [1.35, 0.9]},
  kg60: {def: board([['60 KG', '#c8202a', 220], ['TAK!', INK, 120]], '#f6d21a', 640, 420), size: [0.95, 0.62]},
  galti: {def: board([['GALTI?', '#c8202a', 140], ['LAAKHON MEIN', INK, 100], ['KAHIN 1', '#2a8a4a', 150]]), size: [1.3, 0.87]},
  saal130: {def: board([['130+', '#c8202a', 200], ['SAAL', INK, 130], ['AAJ BHI CHALU', '#2a5f9a', 90]]), size: [1.3, 0.87]},
};
const cardTex = (id: string) => { const d = CARD_DEFS[id]; return card('c:' + id, d.def.w, d.def.h, d.def.draw); };
export const cardSize = (id: string) => CARD_DEFS[id]?.size ?? [1, 1];

export const MumbaiProps: React.FC<{fx: MumbaiFx; f: number}> = ({fx, f}) => {
  const train = useMemo(() => { const t = new Build(); trainBuild(t); const mats = MATS(); const g = new THREE.Group(); meshesOf(t, mats).forEach((m) => g.add(m));
    for (let i = 0; i < CARS; i++) { const m = new THREE.Mesh(PLANE, lookToon({map: signTex('LUGGAGE', '#7a3a6a', '#fbf3e0', false)})); m.position.set(-i * CAR_L, 2.72, TRAIN_Z + TRAIN_W / 2 + 0.03); m.scale.set(1.25, 0.24, 1); g.add(m); }
    return g; }, []);
  return (<>
    {fx.trainX !== undefined && <primitive object={train} position={[fx.trainX, 0, 0]} />}
    {(fx.tiffins ?? []).map((t, i) => <TiffinM key={'t' + i} t={t} />)}
    {(fx.crates ?? []).map((c, i) => <CrateM key={'c' + i} c={c} />)}
    {fx.cycle && <CycleM {...fx.cycle} />}
    {(fx.cards ?? []).map((c) => { const d = CARD_DEFS[c.id]; if (!d || c.k <= 0) return null; const s = c.s ?? 1;
      return <Q key={c.id} m={tm(cardTex(c.id), 'card:' + c.id, d.alpha)} p={c.p} s={[d.size[0] * s, d.size[1] * s]} r={[0, c.r ?? 0, 0]} sc={pop(c.k)} />; })}
    {fx.lid && fx.lid.k > 0 && <Q m={tm(lidTex(fx.lid.stage, fx.lid.labels), `lid:${fx.lid.stage}:${fx.lid.labels}`, true)} p={fx.lid.p} s={[1.5 * (fx.lid.s ?? 1), 1.5 * (fx.lid.s ?? 1)]} sc={pop(fx.lid.k)} />}
    {(fx.steam ?? 0) > 0 && Array.from({length: 5}, (_, i) => { const ph = ((f * 0.018 + i / 5) % 1), x = DESK[0] + 0.05 + Math.sin(i * 2.1 + f * 0.05) * 0.12 - 0.2 + (i % 3) * 0.2;
      return <mesh key={'s' + i} geometry={SPH} material={cm('#ffffff')} position={[x, DESK_H + 0.14 + ph * 0.45, DESK[2] + 0.2]} scale={(0.018 + ph * 0.03) * (1 - ph) * (fx.steam ?? 0)} />; })}
    <group position={[FAN[0], FAN[1] - 0.06, FAN[2]]} rotation={[0, (fx.fan ?? 1) * f * 0.35, 0]}>
      {[0, 1, 2].map((i) => <mesh key={i} geometry={BOX} material={cm('#e8e4dc')} position={[Math.cos(i * 2.094) * 0.42, 0, Math.sin(i * 2.094) * 0.42]} rotation={[0, -i * 2.094, 0.06]} scale={[0.72, 0.015, 0.13]} />)}
    </group>
  </>);
};
