// Train kit (engine v3): "Aakhri local train" - a night suburban platform with the last local standing at it, and the inside
// of its last coach (transverse benches, open doorways, tube lights, ceiling fans, grab poles). The world outside the windows is
// a painted scenery loop that scrolls past (platforms and the dark city). Same language as the other kits: flat toon solids
// with vertex colours, painted canvas textures, dark ink. Layout = trainData.ts. Dynamic bits come from the story's stage fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {PLAT, RAKE_Z, RAKE_W, RAKE_H, RCAR_L, RAKE_X0, BOARD, PCLOCK, PILLARS, CO, BAYS, SEAT_Y, DOOR, WIN_Y0, WIN_Y1, LOOP, PLAT_LEN, type V3} from './trainData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

// ---------------- painted textures ----------------
function speck(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, r = 2, rgb = '0,0,0') {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rgb},${a * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (0.4 + rnd()), 0, 7); g.fill(); } }
function paintTiles(seed: number, grout = 'rgba(60,50,60,.28)', n = 4) { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(seed); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.05})`; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = grout; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  speck(g, 512, 512, 300, 0.08, rnd, 1.5); return tex(c, true); }
/** ribbed rubber floor of the coach */
function paintRibs() { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y + 10, 256, 4); } speck(g, 256, 256, 200, 0.08, R(9), 1.4); return tex(c, true); }
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep = false) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c, rep); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number, font = FONT, w = 900) => { let s = size; g.font = `${w} ${s}px ${font}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `${w} ${s}px ${font}`; } return s; };
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, maxW: number, size: number, col: string, font = FONT) => { g.fillStyle = col; fit(g, t, maxW, size, font); g.fillText(t, x, y); };
/** station name board: yellow with black letters (Roman script, a made-up station) */
const boardTex = () => card('board', 1024, 256, (g, w, h) => {
  g.fillStyle = '#f2c21a'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12); txt(g, 'SHANTI NAGAR', w / 2, h / 2 + 8, w - 90, 140, '#1a1614'); });
const clockTex = () => card('clock1240', 256, 256, (g, w) => {
  g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(w / 2, w / 2, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(w / 2 + Math.sin(a) * 96 - 4, w / 2 - Math.cos(a) * 96 - 8, 8, 16); }
  g.lineCap = 'round'; const hand = (a: number, r: number, lw: number) => { g.lineWidth = lw; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.sin(a) * r, w / 2 - Math.cos(a) * r); g.stroke(); };
  hand((0 + 40 / 60) / 12 * 2 * Math.PI, 58, 12); hand(40 / 60 * 2 * Math.PI, 92, 8); });   // 12:40
/** Ravi's face as a black-and-white newspaper photo */
function photo(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  g.fillStyle = '#9a968c'; g.fillRect(x, y, w, h); const cx = x + w / 2, s = w / 200;
  g.fillStyle = '#4a4844'; g.beginPath(); g.moveTo(cx - 80 * s, y + h); g.quadraticCurveTo(cx, y + h - 70 * s, cx + 80 * s, y + h); g.fill();   // shoulders
  g.fillStyle = '#d8d4ca'; g.beginPath(); g.moveTo(cx - 22 * s, y + h - 36 * s); g.lineTo(cx, y + h - 14 * s); g.lineTo(cx + 22 * s, y + h - 36 * s); g.fill();   // collar
  g.fillStyle = '#c4beb2'; g.beginPath(); g.ellipse(cx, y + h * 0.46, 46 * s, 54 * s, 0, 0, 7); g.fill();   // face
  g.fillStyle = '#1e1c1a'; g.beginPath(); g.ellipse(cx, y + h * 0.46 - 30 * s, 50 * s, 32 * s, 0, Math.PI, 2 * Math.PI); g.fill();   // hair
  g.beginPath(); g.moveTo(cx - 50 * s, y + h * 0.46 - 30 * s); g.quadraticCurveTo(cx - 10 * s, y + h * 0.46 - 6 * s, cx + 12 * s, y + h * 0.46 - 34 * s); g.lineTo(cx + 50 * s, y + h * 0.46 - 30 * s); g.fill();   // the side part
  g.fillStyle = '#1e1c1a'; for (const e of [-1, 1]) { g.beginPath(); g.arc(cx + e * 17 * s, y + h * 0.48, 5 * s, 0, 7); g.fill(); g.fillRect(cx + e * 17 * s - 9 * s, y + h * 0.48 - 13 * s, 18 * s, 3.5 * s); }
  g.lineWidth = 3 * s; g.strokeStyle = '#1e1c1a'; g.beginPath(); g.moveTo(cx - 12 * s, y + h * 0.6 + 8 * s); g.lineTo(cx + 12 * s, y + h * 0.6 + 8 * s); g.stroke();
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.06 * Math.random()})`; g.fillRect(x + Math.random() * w, y + Math.random() * h, 2, 2); }   // grain (cached, drawn once)
  g.lineWidth = 3; g.strokeStyle = '#2a2826'; g.strokeRect(x, y, w, h);
}
const lines = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, step = 12) => { g.fillStyle = 'rgba(40,38,34,.38)'; for (let yy = y; yy < y + h - 4; yy += step) g.fillRect(x, yy, w * (0.75 + 0.25 * ((yy * 7) % 5) / 5), 4); };
/** the newspaper front page: masthead, today's date, the headline, Ravi's photo */
export const paperFront = () => card('paperfront', 768, 560, (g, w, h) => {
  g.fillStyle = '#ebe5d4'; g.fillRect(0, 0, w, h);
  txt(g, 'DAINIK SAMACHAR', w / 2, 46, w - 80, 64, '#1a1816', SERIF);
  g.fillStyle = '#1a1816'; g.fillRect(24, 84, w - 48, 4); g.fillRect(24, 118, w - 48, 2);
  g.textAlign = 'left'; g.font = `700 22px ${SERIF}`; g.fillText('24 DECEMBER 2026', 30, 102); g.textAlign = 'right'; g.fillText('MUMBAI', w - 30, 102); g.textAlign = 'center';
  txt(g, 'AAKHRI LOCAL MEIN', w / 2, 168, w - 60, 62, '#b21f1a');
  txt(g, 'YAATRI KI MAUT', w / 2, 232, w - 60, 62, '#b21f1a');
  photo(g, 34, 280, 230, 240); g.textAlign = 'left'; g.fillStyle = '#1a1816'; g.font = `700 18px ${SERIF}`; g.fillText('RAVI (26)', 40, 538); g.textAlign = 'center';
  lines(g, 290, 286, 210, 250); lines(g, 520, 286, 214, 250);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(w / 2 - 1, 280, 2, 260);
  g.lineWidth = 4; g.strokeStyle = 'rgba(60,56,50,.5)'; g.strokeRect(2, 2, w - 4, h - 4);
});
const paperBack = () => card('paperback', 768, 560, (g, w, h) => {
  g.fillStyle = '#e4dece'; g.fillRect(0, 0, w, h); txt(g, 'SHEHAR', w * 0.25, 40, 300, 34, '#2a2826', SERIF); txt(g, 'KHEL', w * 0.75, 40, 300, 34, '#2a2826', SERIF);
  for (const x of [26, 210, 404, 588]) lines(g, x, 70, 160, 470, 13); g.fillStyle = '#a8a294'; g.fillRect(404, 300, 340, 150);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(w / 2 - 1, 0, 2, h); });
/** the scenery loop (LOOP m wide, 3.3 m tall from y -0.4): a lit platform (PLAT_LEN m) then the dark city / track side */
const SC_W = 8192, SC_H = 340, PXM = SC_W / LOOP, Y0 = -0.4, SC_HM = 3.3;
export const sceneryTex = (day: boolean) => card(day ? 'scen-day' : 'scen-night', SC_W, SC_H, (g, w, h) => {
  const rnd = R(day ? 41 : 43), Y = (m: number) => h - (m - Y0) / SC_HM * h, X = (m: number) => m * PXM;
  // sky
  const gr = g.createLinearGradient(0, 0, 0, h); if (day) { gr.addColorStop(0, '#bcd4e8'); gr.addColorStop(1, '#e8e2d2'); } else { gr.addColorStop(0, '#0c1024'); gr.addColorStop(1, '#1e2440'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // far buildings with windows (whole loop)
  for (let x = 0; x < w;) { const bw = (3 + rnd() * 6) * PXM, bh = (1.6 + rnd() * 1.6); g.fillStyle = day ? (rnd() < 0.5 ? '#a8a49c' : '#b8b0a2') : (rnd() < 0.5 ? '#161a2c' : '#1c2034');
    g.fillRect(x, Y(bh + 1.0), bw, h); for (let wy = 1.3; wy < bh + 0.8; wy += 0.32) for (let wx = x + 8; wx < x + bw - 14; wx += 26) if (rnd() < (day ? 0.25 : 0.3)) {
      g.fillStyle = day ? 'rgba(70,80,96,.6)' : (rnd() < 0.7 ? '#f2c66a' : '#cfe0ff'); g.fillRect(wx, Y(wy + 0.12), 12, 0.14 * PXM); }
    x += bw + rnd() * 1.5 * PXM; }
  // track-side wall + poles (night section)
  g.fillStyle = day ? '#8a8478' : '#20222c'; g.fillRect(X(PLAT_LEN), Y(0.9), X(LOOP - PLAT_LEN), h);
  for (let m = PLAT_LEN + 3; m < LOOP; m += 7) { g.fillStyle = day ? '#5a5a60' : '#2c2e38'; g.fillRect(X(m), Y(2.9), 10, h); if (!day) { g.fillStyle = '#ffd89a'; g.beginPath(); g.arc(X(m) + 5, Y(2.75), 9, 0, 7); g.fill(); } }
  // the platform: floor edge, back wall, pillars, lamps, benches, a board
  g.fillStyle = day ? '#d8d0bc' : '#c8c0aa'; g.fillRect(0, Y(2.9), X(PLAT_LEN), h);   // back wall (lit)
  g.fillStyle = day ? '#a89e88' : '#8a826e'; g.fillRect(0, Y(0.25), X(PLAT_LEN), h);  // platform floor
  g.fillStyle = '#f2c21a'; g.fillRect(0, Y(0.28), X(PLAT_LEN), 0.06 * PXM);           // yellow edge line
  g.fillStyle = '#5a6a5a'; g.fillRect(0, Y(2.9), X(PLAT_LEN), 0.25 * PXM);            // canopy edge
  for (let m = 2.5; m < PLAT_LEN; m += 5) { g.fillStyle = '#3f5a4a'; g.fillRect(X(m), Y(2.7), 0.3 * PXM, (2.45) * PXM);
    if (!day) { g.fillStyle = '#fff6d8'; g.fillRect(X(m + 1.2), Y(2.62), 1.4 * PXM, 0.1 * PXM); } }
  for (let m = 6; m < PLAT_LEN - 2; m += 10) { g.fillStyle = '#5a6a7a'; g.fillRect(X(m), Y(0.75), 1.6 * PXM, 0.08 * PXM); g.fillRect(X(m), Y(1.05), 1.6 * PXM, 0.3 * PXM); }
  g.fillStyle = '#f2c21a'; g.fillRect(X(13), Y(2.3), 3.4 * PXM, 0.55 * PXM); g.fillStyle = '#1a1614'; g.font = `900 ${0.36 * PXM}px ${FONT}`; g.fillText('SHANTI NAGAR', X(14.7), Y(2.02));
  if (!day) { g.fillStyle = 'rgba(255,240,200,.10)'; g.fillRect(0, 0, X(PLAT_LEN), h); }
  speck(g, w, h, 4000, 0.12, rnd, 1.6);
}, true);

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), SPH = new THREE.SphereGeometry(1, 16, 12);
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
const NOSHADE = ['tile', 'noshade', 'lit', 'ribs'];
const MATS = () => ({col: lookToon({vertexColors: true}), noshade: lookToon({vertexColors: true}),
  tile: lookToon({map: paintTiles(5, 'rgba(60,50,60,.3)', 6), vertexColors: true}), ribs: lookToon({map: paintRibs(), vertexColors: true}),
  lit: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, fog: false})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !NOSHADE.includes(k); m.receiveShadow = k !== 'lit'; m.frustumCulled = false; out.push(m); }
  return out;
}

// ---------------- the local train seen from outside (3 cars, the last one at RAKE_X0) ----------------
const CREAM = '#efe6cf', MAROON = '#7a3a6a';
function rakeBuild(b: Build) {
  const zf = RAKE_Z + RAKE_W / 2;
  for (let i = 0; i < 3; i++) { const x = RAKE_X0 - i * RCAR_L, L = RCAR_L - 0.5;
    b.box('col', '#3a3a40', [x, -0.75, RAKE_Z], [L - 1.6, 0.7, RAKE_W - 0.4]);
    for (const e of [-L / 2 + 1.6, L / 2 - 1.6]) for (const d of [-0.6, 0.6]) b.add('col', CYL, '#2a2a30', [x + e + d, -0.85, zf - 0.32], [0.32, 0.12, 0.32], [Math.PI / 2, 0, 0]);
    b.box('col', CREAM, [x, 1.55, RAKE_Z], [L, RAKE_H, RAKE_W]);
    b.box('col', MAROON, [x, 0.25, zf + 0.004], [L, 0.7, 0.02]); b.box('col', MAROON, [x, 2.75, zf + 0.004], [L, 0.22, 0.02]);
    b.box('col', '#c8c4c0', [x, 3.32, RAKE_Z], [L, 0.22, RAKE_W - 0.3]);
    const doors = [-L / 2 + 1.6, L / 2 - 2.0];
    for (const dx of doors) { b.box('lit', '#e8dcb0', [x + dx, 1.25, zf + 0.012], [1.3, 2.3, 0.02]); for (const e of [-0.55, 0.55]) b.box('col', '#f2c21a', [x + dx + e, 1.3, zf + 0.04], [0.05, 1.8, 0.05]);
      b.box('col', '#8a8478', [x + dx, 0.12, zf + 0.03], [1.3, 0.06, 0.06]); }
    for (let k = 0; k < 7; k++) { const wx = -L / 2 + 2.4 + k * ((L - 4.8) / 6); if (doors.some((d) => Math.abs(d - wx) < 1.1)) continue;
      b.box('lit', i === 0 ? '#f4e8b8' : '#4a5468', [x + wx, 1.85, zf + 0.012], [1.0, 0.75, 0.02]); for (let j = -2; j <= 2; j++) b.box('col', '#5a5a64', [x + wx, 1.85 + j * 0.15, zf + 0.03], [1.0, 0.025, 0.03]); }
    if (i === 0) { b.box('col', MAROON, [x + L / 2 + 0.05, 1.55, RAKE_Z], [0.12, RAKE_H, RAKE_W]);
      b.add('lit', SPH, '#ff3a2a', [x + L / 2 + 0.14, 0.9, RAKE_Z + 0.9], [0.1, 0.1, 0.1]); b.add('lit', SPH, '#ff3a2a', [x + L / 2 + 0.14, 0.9, RAKE_Z - 0.9], [0.1, 0.1, 0.1]); }
  }
}

// ---------------- static world ----------------
export const TrainWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(17);
    // ===== the platform (outside, night) =====
    { const {x0, x1, edge, z1} = PLAT;
      b.bb('col', '#3a3630', x0 - 20, x1 + 10, -1.45, -1.3, -16, z1 + 4);                        // track bed / ground (below everything)
      b.bb('tile', '#b8b0a0', x0, x1, -1.3, 0, edge, z1, [1.2, 1.2]);                            // platform slab
      b.bb('noshade', '#f2c21a', x0, x1, 0.001, 0.004, edge + 0.05, edge + 0.3);                  // yellow edge line (lifted)
      for (const z of [RAKE_Z - 0.75, RAKE_Z + 0.75]) b.bb('col', '#7a7a82', x0 - 20, x1 + 10, -1.3, -1.18, z - 0.04, z + 0.04);   // rails
      for (let x = x0 - 20; x < x1 + 10; x += 0.7) b.bb('col', '#4a4038', x - 0.12, x + 0.12, -1.3, -1.24, RAKE_Z - 1.1, RAKE_Z + 1.1);   // sleepers
      b.bb('col', '#5a5650', x0, x1, 0, 2.6, z1, z1 + 0.3);                                       // back wall
      b.bb('col', '#3f5a4a', x0 - 1, x1 + 1, 4.2, 4.35, -1.6, z1 + 0.3);                          // canopy
      for (const x of PILLARS) b.bb('col', '#3f5a4a', x - 0.18, x + 0.18, 0, 4.2, 2.82, 3.18);
      for (let x = x0 + 3; x < x1; x += 6) { b.bb('col', '#3a3a40', x - 0.02, x + 0.02, 3.7, 4.2, 1.3, 1.34); b.bb('lit', '#fff2c8', x - 0.6, x + 0.6, 3.62, 3.7, 1.25, 1.39); }   // tube lamps
      for (const x of [-56, -40, -28]) { b.box('col', '#5a6a7a', [x, 0.45, 5.6], [1.8, 0.08, 0.45]); b.box('col', '#5a6a7a', [x, 0.75, 5.82], [1.8, 0.5, 0.06]); for (const e of [-0.8, 0.8]) b.box('col', '#3a3a40', [x + e, 0.22, 5.6], [0.06, 0.44, 0.4]); }
      b.bb('col', '#3a3a40', BOARD[0] - 0.03, BOARD[0] + 0.03, BOARD[1] + 0.32, 4.2, BOARD[2] - 0.02, BOARD[2] + 0.02);
      b.bb('col', '#3a3a40', PCLOCK[0] - 0.03, PCLOCK[0] + 0.03, PCLOCK[1] + 0.3, 4.2, PCLOCK[2] - 0.02, PCLOCK[2] + 0.02);
      b.add('col', CYL, '#2a2a30', [PCLOCK[0], PCLOCK[1], PCLOCK[2] - 0.04], [0.32, 0.06, 0.32], [Math.PI / 2, 0, 0]);
      // across the track: an empty far platform and the dark city
      b.bb('col', '#8a8270', x0 - 20, x1 + 10, -1.3, 0, -14, -7); b.bb('col', '#2a2c36', x0 - 20, x1 + 10, 0, 2.4, -14.3, -14);
      for (let x = x0 - 20; x < x1 + 10;) { const w = 4 + rnd() * 8, h = 5 + rnd() * 14; b.bb('col', rnd() < 0.5 ? '#1a1e30' : '#202438', x, x + w, 0, h, -30, -22);
        for (let y = 2; y < h - 1; y += 1.6) for (let wx = x + 0.6; wx < x + w - 0.8; wx += 1.4) if (rnd() < 0.22) b.bb('lit', rnd() < 0.7 ? '#e8b860' : '#a8c0f0', wx, wx + 0.6, y, y + 0.8, -21.99, -21.95);
        x += w + rnd() * 2; }
    }
    // ===== the coach interior =====
    { const {x0, x1, z0, z1, ceil} = CO, T = 0.12, WALL = '#d6d8c2', LOW = '#4f6a5e';
      b.bb('ribs', '#6a6660', x0, x1, -0.12, 0, z0, z1, [1.2, 1.2]);                              // floor
      b.bb('noshade', '#d8dad0', x0 - T, x1 + T, ceil, ceil + 0.12, z0 - T, z1 + T);               // ceiling
      b.bb('col', '#b8bcb0', x0 - T, x0, 0, ceil, z0, z1); b.bb('col', '#b8bcb0', x1, x1 + T, 0, ceil, z0, z1);   // end walls
      b.bb('col', '#2a3040', x0 + 0.001, x0 + 0.02, 0.9, 1.9, -0.45, 0.45); b.bb('col', '#2a3040', x1 - 0.02, x1 - 0.001, 0.9, 1.9, -0.45, 0.45);   // gangway door glass (dark)
      // side walls with a window band and the open doorways (both sides)
      const wins: [number, number][] = []; for (const bx of BAYS) { wins.push([bx - 0.85, bx - 0.1]); wins.push([bx + 0.1, bx + 0.85]); }
      wins.push([DOOR.x1 + 0.4, DOOR.x1 + 1.15]); wins.push([DOOR.x1 + 1.35, x1 - 0.3]);
      for (const [za, zb, s] of [[z0 - T, z0, 1], [z1, z1 + T, -1]] as [number, number, number][]) {
        const zi = s > 0 ? zb : za;   // the inside face
        const solid = (a: number, c: number) => { b.bb('col', LOW, a, c, 0, WIN_Y0, za, zb); b.bb('col', WALL, a, c, WIN_Y1, ceil, za, zb); };
        solid(x0, DOOR.x0); solid(DOOR.x1, x1);
        b.bb('col', WALL, DOOR.x0, DOOR.x1, 2.1, ceil, za, zb);                                   // door lintel
        // window piers: the wall band between the windows (everything in x0..x1 that is not a window or the doorway)
        { const holes = [...wins, [DOOR.x0, DOOR.x1] as [number, number]].sort((p, q) => p[0] - q[0]); let last = x0;
          for (const [a, c] of holes) { if (a > last + 0.001) b.bb('col', WALL, last, a, WIN_Y0, WIN_Y1, za, zb); last = Math.max(last, c); }
          if (x1 > last + 0.001) b.bb('col', WALL, last, x1, WIN_Y0, WIN_Y1, za, zb); }
        for (const [a, c] of wins) { for (const y of [1.2, 1.42, 1.62]) b.bb('col', '#8a8e96', a, c, y - 0.012, y + 0.012, zi - s * 0.05 - 0.012, zi - s * 0.05 + 0.012);   // window bars
          b.bb('col', '#9a9c94', a - 0.02, c + 0.02, WIN_Y0 - 0.03, WIN_Y0, zi - (s > 0 ? 0 : 0.06), zi + (s > 0 ? 0.06 : 0)); }   // sill
        for (const e of [DOOR.x0, DOOR.x1]) { b.bb('col', '#f2c21a', e - 0.03, e + 0.03, 0.3, 1.9, zi - 0.1, zi + 0.1); }   // yellow door handles
        b.bb('col', '#8a8478', DOOR.x0, DOOR.x1, -0.12, 0.0, za, zb);                              // door step
      }
      // benches (blue cushions on steel frames), shared backrests
      const BEN = '#7a4a36', FR = '#5a5e66';
      for (const [i, bx] of BAYS.entries()) for (const [za, zb] of [[z0 + 0.02, -0.3], [0.3, z1 - 0.02]]) {
        b.bb('col', BEN, bx - 0.92, bx - 0.48, SEAT_Y - 0.08, SEAT_Y, za, zb); b.bb('col', BEN, bx + 0.48, bx + 0.92, SEAT_Y - 0.08, SEAT_Y, za, zb);
        b.bb('col', FR, bx - 0.9, bx - 0.5, 0, SEAT_Y - 0.08, za + 0.04, za + 0.08); b.bb('col', FR, bx + 0.5, bx + 0.9, 0, SEAT_Y - 0.08, za + 0.04, za + 0.08);
        b.bb('col', FR, bx - 0.9, bx - 0.5, 0, SEAT_Y - 0.08, zb - 0.08, zb - 0.04); b.bb('col', FR, bx + 0.5, bx + 0.9, 0, SEAT_Y - 0.08, zb - 0.08, zb - 0.04);
        b.bb('col', BEN, bx - 0.98, bx - 0.92, SEAT_Y, 1.15, za, zb); if (i === BAYS.length - 1) b.bb('col', BEN, bx + 0.92, bx + 0.98, SEAT_Y, 1.15, za, zb);
        b.bb('col', FR, bx - 0.99, bx - 0.91, 0, SEAT_Y, (za + zb) / 2 - 0.03, (za + zb) / 2 + 0.03);
        if (i === BAYS.length - 1) b.bb('col', FR, bx + 0.91, bx + 0.99, 0, SEAT_Y, (za + zb) / 2 - 0.03, (za + zb) / 2 + 0.03);
        b.bb('col', '#e8e4dc', bx - 0.97, bx - 0.93, 1.15, 1.19, za, zb);                           // backrest top rail
      }
      // grab poles at the aisle ends of the backrests, overhead rails with hanging handles
      const POLE = '#c0c4cc';
      for (const bx of [...BAYS.map((x) => x - 0.95), BAYS[BAYS.length - 1] + 0.95]) for (const z of [-0.32, 0.32]) b.add('col', CYL, POLE, [bx, ceil / 2, z], [0.022, ceil, 0.022]);
      for (const z of [-0.42, 0.42]) { b.add('col', CYL, POLE, [(x0 + x1) / 2, ceil - 0.22, z], [0.02, x1 - x0 - 0.4, 0.02], [0, 0, Math.PI / 2]);
        for (let x = x0 + 0.8; x < x1 - 0.5; x += 0.55) { b.bb('col', '#9a9ea6', x - 0.008, x + 0.008, ceil - 0.42, ceil - 0.22, z - 0.008, z + 0.008); b.add('col', CYL, '#f2c21a', [x, ceil - 0.46, z], [0.05, 0.02, 0.05], [Math.PI / 2, 0, 0]); } }
      for (const z of [-0.9, 0.9]) b.bb('col', '#9a9ea6', x0 + 0.3, x1 - 0.3, 1.9, 1.94, z0 < 0 && z < 0 ? z0 + 0.12 : z1 - 0.32, z0 < 0 && z < 0 ? z0 + 0.32 : z1 - 0.12);   // luggage racks
      // tube light housings (the tubes themselves are dynamic: they flicker and go out)
      for (const z of [-0.75, 0.75]) for (let x = x0 + 1.2; x < x1 - 0.6; x += 2.4) b.bb('col', '#b8b8c0', x - 0.65, x + 0.65, ceil - 0.05, ceil, z - 0.08, z + 0.08);
      // fan housings (blades are dynamic)
      for (const x of [3.4, 7.2, 11.0]) { b.add('col', CYL, '#4a6a5a', [x, ceil - 0.06, 0], [0.18, 0.12, 0.18]); }
      b.bb('noshade', '#c8432a', x1 - 0.02, x1 - 0.005, 2.0, 2.18, 0.6, 1.1);   // a red alarm-chain sign
    }
    void tod; return meshesOf(b, MATS());
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props (driven by the story's stage fx) ----------------
export type Paper = {p: V3; yaw: number; lift?: number; flat?: boolean; hands?: boolean; skin?: string; out?: 'front' | 'back'};   // out: the page facing away from the reader
export type TrainFx = {
  lights?: number;             // coach lights 0..1 (0 = out)
  run?: number;                // metres travelled (the scenery outside the windows scrolls)
  day?: boolean;               // the next morning (scenery + light)
  rakeDx?: number;             // the outside train pulled along x (leaving the platform)
  papers?: Paper[];            // newspapers: held up in front of a face, or lying flat on a seat
};
const MAT = new Map<string, THREE.Material>();
const bm = (c: string, key = c) => { let m = MAT.get('b' + key); if (!m) { m = new THREE.MeshBasicMaterial({color: c, fog: false, toneMapped: false}); MAT.set('b' + key, m); } return m; };
const lt = (t: THREE.Texture, key: string) => { let m = MAT.get('lt' + key); if (!m) { m = lookToon({map: t, side: THREE.FrontSide}); MAT.set('lt' + key, m); } return m; };
const SCEN = new Map<string, THREE.Texture>();
/** one scrolling copy of the scenery per window side (offsets differ: the far side scrolls the other way in its own uv) */
const scen = (day: boolean, side: number) => { const k = `${day}:${side}`; let t = SCEN.get(k); if (!t) { t = sceneryTex(day).clone(); t.needsUpdate = true; t.repeat.set((CO.x1 - CO.x0 + 6) / LOOP, 1); SCEN.set(k, t); } return t; };
const SCM = new Map<string, THREE.Material>();
const scenMat = (t: THREE.Texture, k: string) => { let m = SCM.get(k); if (!m) { m = new THREE.MeshBasicMaterial({map: t, fog: false, toneMapped: false}); SCM.set(k, m); } return m; };
const SKIN = '#9a9690';
let RAKE: THREE.Group | null = null;
const rakeG = () => { if (!RAKE) { const t = new Build(); rakeBuild(t); RAKE = new THREE.Group(); meshesOf(t, MATS()).forEach((m) => RAKE!.add(m)); } return RAKE; };
/** a newspaper: front page toward `yaw` (0 = facing +z), held at p (centre), lowered by `lift` metres */
const PaperMesh: React.FC<{pp: Paper}> = ({pp}) => {
  const W = 0.64, Hh = 0.47, F0 = lt(paperFront(), 'pf'), B0 = lt(paperBack(), 'pb'), front = pp.out === 'back' ? B0 : F0, back = pp.out === 'back' ? F0 : B0;
  if (pp.flat) return <group position={pp.p} rotation={[-Math.PI / 2, 0, pp.yaw]}>
    <mesh geometry={PLANE} material={front} scale={[W * 0.62, Hh * 0.62, 1]} /></group>;
  return <group position={[pp.p[0], pp.p[1] - (pp.lift ?? 0), pp.p[2]]} rotation={[0, pp.yaw, 0]}>
    <mesh geometry={PLANE} material={front} position={[0, 0, 0.004]} scale={[W, Hh, 1]} />
    <mesh geometry={PLANE} material={back} rotation={[0, Math.PI, 0]} position={[0, 0, -0.004]} scale={[W, Hh, 1]} />
    {pp.hands !== false && [-1, 1].map((e) => <mesh key={e} geometry={SPH} material={lt(card('skin' + (pp.skin ?? SKIN), 4, 4, (g) => { g.fillStyle = pp.skin ?? SKIN; g.fillRect(0, 0, 4, 4); }), 'skin' + (pp.skin ?? SKIN))}
      position={[e * (W / 2 - 0.02), -0.04, 0.03]} scale={[0.045, 0.06, 0.035]} />)}
  </group>;
};
export const TrainProps: React.FC<{fx: TrainFx; f: number; cam: THREE.Vector3}> = ({fx, f, cam}) => {
  const lights = fx.lights ?? 1, day = !!fx.day, run = fx.run ?? 0, inCoach = cam.x > CO.x0 - 3 && cam.x < CO.x1 + 3;
  const A = scen(day, 1), B = scen(day, -1); A.offset.x = run / LOOP; B.offset.x = -run / LOOP;
  const tube = lights > 0.5 ? '#f4f8ff' : lights > 0.05 ? '#8a90a0' : '#3a3e48';
  const W = CO.x1 - CO.x0 + 6, cx = (CO.x0 + CO.x1) / 2;
  return (<group>
    {/* the world outside the coach windows (both sides) */}
    {inCoach && <mesh geometry={PLANE} material={scenMat(A, 'A' + day)} position={[cx, Y0 + SC_HM / 2, CO.z0 - 1.0]} scale={[W, SC_HM, 1]} />}
    {inCoach && <mesh geometry={PLANE} material={scenMat(B, 'B' + day)} position={[cx, Y0 + SC_HM / 2, CO.z1 + 1.0]} rotation={[0, Math.PI, 0]} scale={[W, SC_HM, 1]} />}
    {/* coach tube lights */}
    {[-0.75, 0.75].map((z) => Array.from({length: 7}, (_, i) => CO.x0 + 1.2 + i * 2.4).filter((x) => x < CO.x1 - 0.6).map((x) =>
      <mesh key={z + ':' + x} geometry={BOX} material={bm(tube)} position={[x, CO.ceil - 0.075, z]} scale={[1.2, 0.05, 0.08]} />))}
    {/* fan blades (turning) */}
    {[3.4, 7.2, 11.0].map((x) => <group key={'fan' + x} position={[x, CO.ceil - 0.14, 0]} rotation={[0, f * 0.55 + x, 0]}>
      {[0, 1, 2].map((k) => <mesh key={k} geometry={BOX} material={bm('#3e5a4c', 'fanb')} position={[Math.cos(k * 2.094) * 0.32, 0, Math.sin(k * 2.094) * 0.32]} rotation={[0, -k * 2.094, 0]} scale={[0.5, 0.012, 0.11]} />)}</group>)}
    {/* the outside train (moves when it leaves) */}
    {!inCoach && <primitive object={rakeG()} position={[fx.rakeDx ?? 0, 0, 0]} />}
    {(fx.papers ?? []).map((pp, i) => <PaperMesh key={i} pp={pp} />)}
    {/* practical lights: the coach tubes (fixed positions), the platform lamps */}
    {inCoach && [2.4, 6.6, 10.8, 15.0].map((x) => <pointLight key={'pl' + x} position={[x, CO.ceil - 0.3, 0]} intensity={(day ? 1.5 : 4.2) * lights} distance={6} decay={1.3} color={day ? '#fff6e8' : '#eef3ff'} />)}
    {inCoach && day && <pointLight position={[6, 1.6, CO.z0 - 0.4]} intensity={6} distance={9} decay={1.2} color={'#ffe8c0'} />}
    {!inCoach && <pointLight position={[cam.x < -38 ? -44 : -28, 3.4, 2.0]} intensity={5} distance={16} decay={1.2} color={'#fff0cc'} />}
  </group>);
};
/** the boards on the platform (station name + clock) */
export const PlatformSigns: React.FC = () => (<group>
  <mesh geometry={PLANE} material={lt(boardTex(), 'board')} position={[BOARD[0], BOARD[1], BOARD[2] + 0.025]} scale={[2.6, 0.65, 1]} />
  <mesh geometry={PLANE} material={lt(boardTex(), 'board')} position={[BOARD[0], BOARD[1], BOARD[2] - 0.025]} rotation={[0, Math.PI, 0]} scale={[2.6, 0.65, 1]} />
  <mesh geometry={PLANE} material={lt(clockTex(), 'pclock')} position={[PCLOCK[0], PCLOCK[1], PCLOCK[2] + 0.002]} scale={0.6} />
</group>);
void RAKE_H;
