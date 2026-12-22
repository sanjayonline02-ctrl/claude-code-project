// Highway kit (engine v3): a two-lane night highway (moon, stars, trees, poles, a milestone), an Indian truck with an open cab
// (driver seat, back seat, rear-view mirror, radio), headlight beams, the SONPUR board, a roadside dhaba with warm bulbs, and a
// small village house for the flashback. Same language as the other kits: flat toon solids with vertex colours, painted canvas
// textures, dark ink. Layout = highwayData.ts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {ROAD, LANE, TRK, MIRROR_L, RADIO_L, DUP_L, MILE, BOARD, DHABA, COUNTER, CHARPAI, HOUSE, type V3} from './highwayData';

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
  speck(g, 512, 512, 1400, 0.18, rnd, 1.4); speck(g, 512, 512, 300, 0.2, rnd, 1.2, '255,255,255');
  g.strokeStyle = 'rgba(30,30,40,.25)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (rnd() - 0.5) * 60; y += rnd() * 40; g.lineTo(x, y); } g.stroke(); }
  return tex(c, true); }
function paintDirt() { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,110,60' : '150,120,80'},${0.08 + rnd() * 0.12})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(60,80,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 700; i++) { const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 5 - rnd() * 8); g.stroke(); }
  speck(g, 512, 512, 500, 0.15, rnd, 1.6); return tex(c, true); }
function paintSky() {   // night: deep navy to the fog colour at the horizon, stars, a far treeline
  const c = cv(2048, 512), g = c.getContext('2d')!, rnd = R(5), gr = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#05081a'], [0.45, '#0b1230'], [0.8, '#152048'], [0.93, '#1a2350'], [1, '#1a2350']].forEach(([s, col]) => gr.addColorStop(s as number, col as string)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 900; i++) { const y = rnd() * 400, a = (0.35 + rnd() * 0.65) * (1 - y / 460); g.fillStyle = `rgba(255,250,235,${a})`; const r = rnd() < 0.06 ? 2.2 : 0.6 + rnd() * 0.9; g.beginPath(); g.arc(rnd() * 2048, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 5; i++) { const x = rnd() * 2048, y = 60 + rnd() * 180; g.fillStyle = 'rgba(70,90,150,.18)'; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + j * 50, y + Math.sin(j) * 8, 90, 16, 0, 0, 7); g.fill(); } }
  g.fillStyle = '#0c1028'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 12) g.lineTo(x, 474 - 10 * Math.sin(x / 90) - 8 * Math.abs(Math.sin(x / 23)) - (rnd() < 0.2 ? 6 : 0)); g.lineTo(2048, 512); g.fill();
  return tex(c, true);
}
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const mileTex = () => card('mile', 256, 320, (g, w, h) => { g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = INK; fit(g, 'SONPUR', w - 30, 64); g.fillText('SONPUR', w / 2, 110); fit(g, '40 KM', w - 50, 80); g.fillText('40 KM', w / 2, 210); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); });
const boardTex = () => card('board', 1024, 420, (g, w, h) => { g.fillStyle = '#1f6a3a'; g.fillRect(0, 0, w, h); g.lineWidth = 22; g.strokeStyle = '#f4f2ea'; g.strokeRect(24, 24, w - 48, h - 48);
  g.fillStyle = '#f4f2ea'; fit(g, 'SONPUR', w - 160, 210); g.fillText('SONPUR', w / 2, h * 0.44); fit(g, 'GRAM - 0 KM', w - 300, 70); g.fillText('GRAM - 0 KM', w / 2, h * 0.78); });
const dhabaSign = () => card('dhaba', 1024, 220, (g, w, h) => { g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6d21a'; g.fillRect(0, h - 34, w, 34); g.fillRect(0, 0, w, 20);
  g.fillStyle = '#fbf3e0'; fit(g, 'HIGHWAY DHABA', w - 90, 120); g.fillText('HIGHWAY DHABA', w / 2, h / 2 - 4); });
const menuTex = () => card('menu', 512, 640, (g, w, h) => { g.fillStyle = '#2a3a2a'; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#8a5a32'; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#f4f2ea'; const L = ['CHAI  10', 'PARATHA  40', 'DAL  60', 'ROTI  8']; L.forEach((t, i) => { fit(g, t, w - 80, 70); g.fillText(t, w / 2, 110 + i * 140); }); });
const artTex = () => card('truckart', 1024, 400, (g, w, h) => {   // the cargo box side: painted panels, flowers, a slogan
  g.fillStyle = '#e8b030'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, 36); g.fillRect(0, h - 36, w, 36);
  g.fillStyle = '#2a5f9a'; for (let x = 0; x < w; x += 48) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x + 24, 64); g.lineTo(x + 48, 36); g.fill(); }
  for (const [x, c] of [[150, '#2f8a4a'], [w - 150, '#2a5f9a']] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, h / 2, 110, 110, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.fillStyle = k % 2 ? '#f2e3c0' : '#e84a6a'; g.beginPath(); g.arc(x + Math.cos(a) * 62, h / 2 + Math.sin(a) * 62, 26, 0, 7); g.fill(); } g.fillStyle = '#f6d21a'; g.beginPath(); g.arc(x, h / 2, 30, 0, 7); g.fill(); }
  g.fillStyle = '#7a1f2a'; fit(g, 'SAFAR SUHANA', 520, 92); g.fillText('SAFAR SUHANA', w / 2, h / 2); });
const hornTex = () => card('horn', 512, 512, (g, w, h) => { g.fillStyle = '#e8b030'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, 40); g.fillRect(0, h - 40, w, 40);
  g.fillStyle = '#2a5f9a'; fit(g, 'HORN', w - 80, 150); g.fillText('HORN', w / 2, 150); g.fillStyle = '#c8432a'; fit(g, 'OK', w - 80, 120); g.fillText('OK', w / 2, 260); g.fillStyle = INK; fit(g, 'PLEASE', w - 80, 110); g.fillText('PLEASE', w / 2, 370); });
/** what the driver sees in the rear-view mirror: the back seat, a white hooded figure, no face */
const mirrorTex = (who: boolean) => card('mirror:' + who, 384, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2036'); gr.addColorStop(1, '#0c0e1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a1a22'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, w, 10);
  if (who) { const cx = w * 0.56; g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(cx, 14); g.bezierCurveTo(cx + 40, 12, cx + 48, 50, cx + 46, 70); g.quadraticCurveTo(cx + 62, 110, cx + 70, h); g.lineTo(cx - 70, h); g.quadraticCurveTo(cx - 62, 110, cx - 46, 70); g.bezierCurveTo(cx - 48, 50, cx - 40, 12, cx, 14); g.fill();
    g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(cx, 58, 25, 32, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,140,190,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, 54, 30, 36, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  g.fillStyle = 'rgba(200,220,255,.10)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.3, 0); g.lineTo(w * 0.1, h); g.lineTo(0, h); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#141218'; g.strokeRect(0, 0, w, h); });
const frostTex = () => card('frost', 512, 256, (g, w, h) => { const rnd = R(41); g.clearRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const e = rnd(), side = Math.floor(rnd() * 4); let x = rnd() * w, y = rnd() * h; const d = Math.pow(e, 2.2) * 0.45;
    if (side === 0) y = d * h; else if (side === 1) y = h - d * h; else if (side === 2) x = d * w * 0.6; else x = w - d * w * 0.6;
    g.strokeStyle = `rgba(235,245,255,${0.15 + rnd() * 0.35})`; g.lineWidth = 1 + rnd(); const a = rnd() * 6.28, l = 3 + rnd() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const r = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.6); r.addColorStop(0, 'rgba(230,240,255,0)'); r.addColorStop(1, 'rgba(230,240,255,.55)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowTex = () => card('glow', 128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const beamTex = () => card('beam', 64, 256, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(0.5, 'rgba(255,255,255,.25)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
const ropeTex = () => card('rope', 256, 128, (g, w, h) => { g.fillStyle = '#d8c090'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,80,40,.6)'; g.lineWidth = 4; for (let x = -h; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); } });

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 14, 10);
const CONE = new THREE.CylinderGeometry(0, 1, 1, 10), TOR = new THREE.TorusGeometry(1, 0.12, 6, 24), HALF = new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, 0, Math.PI);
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
  /** axis-aligned box from min/max corners */
  bb(k: string, col: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) { this.add(k, BOX, col, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0]); }
}
const NOSHADE = ['ground', 'road', 'noshade'];
const MATS = () => ({col: lookToon({vertexColors: true}), noshade: lookToon({vertexColors: true}), ground: lookToon({map: paintDirt(), vertexColors: true}),
  road: lookToon({map: paintAsphalt(), vertexColors: true})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !NOSHADE.includes(k); m.receiveShadow = true; m.frustumCulled = false; out.push(m); }
  return out;
}
const quad = (out: THREE.Object3D[], t: THREE.Texture, p: V3, s: [number, number], r: V3 = [0, 0, 0], alpha = false) => {
  const m = new THREE.Mesh(PLANE, lookToon({map: t, transparent: alpha, alphaTest: alpha ? 0.4 : 0})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); m.receiveShadow = true; out.push(m); };

function tree(b: Build, x: number, z: number, s: number, rnd: () => number) {
  b.add('col', CYL, '#3a2a22', [x, 1.3 * s, z], [0.16 * s, 2.6 * s, 0.16 * s]);
  const greens = ['#24402f', '#2f4a3a', '#1e3628'];
  for (let i = 0; i < 3; i++) b.add('col', SPH, greens[i], [x + (rnd() - 0.5) * 1.4 * s, (2.8 + i * 0.7 + rnd() * 0.4) * s, z + (rnd() - 0.5) * 1.2 * s], [(1.5 - i * 0.25) * s, (1.15 - i * 0.15) * s, (1.4 - i * 0.2) * s]);
}

// ---------------- static world ----------------
const SKYT = {t: null as THREE.Texture | null};
export const HighwayWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(17), L = ROAD.x1 - ROAD.x0, cx = (ROAD.x0 + ROAD.x1) / 2;
    // ground, shoulders, road, markings
    b.box('ground', '#6a7a4a', [cx, -0.07, 0], [L + 60, 0.1, 140], undefined, [5, 5]);
    for (const s of [1, -1]) b.box('ground', '#a08a62', [cx, -0.035, s * (ROAD.hw + 0.9)], [L, 0.04, 1.8], undefined, [3, 3]);
    b.box('road', '#4a4a52', [cx, -0.02, 0], [L, 0.04, ROAD.hw * 2], undefined, [4, 4]);
    for (const s of [1, -1]) b.box('noshade', '#e8e8e0', [cx, 0.003, s * (ROAD.hw - 0.2)], [L, 0.006, 0.12]);
    for (let x = ROAD.x0; x < ROAD.x1; x += 6) b.box('noshade', '#e8e8e0', [x + 1.5, 0.003, 0], [3, 0.006, 0.14]);
    // trees: dense on the far side, a few far back on the near side; bushes on both shoulders
    const keep = (x: number, z: number) => !(z < 0 && x > DHABA.x0 - 6 && x < -86 && z > -18) && !(z < 0 && x > HOUSE[0] - 8 && x < HOUSE[0] + 8 && z > -16);
    for (let x = ROAD.x0; x < ROAD.x1; x += 4 + rnd() * 5) { const z = -7.5 - rnd() * 14; if (keep(x, z)) tree(b, x, z, 0.9 + rnd() * 0.7, rnd); }
    for (let x = ROAD.x0; x < ROAD.x1; x += 9 + rnd() * 9) tree(b, x, 26 + rnd() * 16, 1.0 + rnd() * 0.6, rnd);
    for (let x = ROAD.x0; x < ROAD.x1; x += 3 + rnd() * 6) for (const s of [1, -1]) { const z = s * (ROAD.hw + 2.4 + rnd() * 2.5); if (s > 0 && Math.abs(x - 30) < 8) continue; if (!keep(x, z)) continue;
      b.add('col', SPH, ['#2f4a2a', '#3a5a32', '#26402a'][Math.floor(rnd() * 3)], [x, 0.15, z], [0.4 + rnd() * 0.5, 0.3 + rnd() * 0.3, 0.4 + rnd() * 0.4]); }
    // electric poles along the far side
    for (let x = ROAD.x0 + 10; x < ROAD.x1; x += 34) { if (x > DHABA.x0 - 4 && x < DHABA.x1 + 4) continue; b.add('col', CYL, '#5a5a5a', [x, 3.6, -5.6], [0.09, 7.2, 0.09]); b.box('col', '#4a4a4a', [x, 7.0, -5.6], [0.1, 0.1, 1.4]); }
    // milestone: white block, yellow top
    { const [x, , z] = MILE; b.box('col', '#f4f2ea', [x, 0.35, z], [0.5, 0.7, 0.24]); b.add('col', CYL, '#f2c21a', [x, 0.7, z], [0.25, 0.22, 0.25], [Math.PI / 2, 0, 0]); }   // yellow round top: lower half hides inside the block, caps 1 cm inside its faces
    // SONPUR board on two posts (front faces +z)
    { const [x, , z] = BOARD; for (const e of [-1.3, 1.3]) b.box('col', '#8a8a8a', [x + e, 0.65, z - 0.065], [0.12, 1.3, 0.12]); b.box('col', '#2a2a2e', [x, 2.0, z - 0.06], [3.4, 1.4, 0.08]); }
    // ===== dhaba =====
    { const {x0, x1, z0, z1, h} = DHABA, mx = (x0 + x1) / 2;
      b.bb('col', '#8a8278', x0 - 0.2, x1 + 0.2, -0.08, 0.0, z0, z1 + 1.0);                     // floor slab (top at 0, ground top -0.02)
      b.bb('col', '#c8a858', x0, x1, 0, h, z0, z0 + 0.3);                                           // back wall
      b.bb('col', '#4f7a5a', x0 + 0.3, x1 - 0.3, 0, 1.1, z0 + 0.3, z0 + 0.34);                     // painted dado
      for (const x of [x0, x1 - 0.3]) b.bb('col', '#c8a858', x, x + 0.3, 0, h, z0, z1 - 1.2);     // side walls
      b.bb('col', '#6a5a4a', x0 - 0.4, x1 + 0.4, h, h + 0.16, z0 - 0.2, z1 + 1.2);                 // roof slab with overhang
      b.bb('col', '#c8432a', x0 - 0.4, x1 + 0.4, h - 0.22, h, z1 + 1.12, z1 + 1.2);               // red fascia
      for (const x of [x0 + 0.2, mx, x1 - 0.2]) b.add('col', CYL, '#6a4a32', [x, h / 2, z1 + 0.9], [0.08, h, 0.08]);
      // tea counter: brick box, steel top, stove + kettle, glass jars
      const [kx, , kz] = COUNTER; b.bb('col', '#a8603a', kx - 1.4, kx + 1.4, 0, 0.95, kz - 0.45, kz + 0.45); b.bb('col', '#b8bcc4', kx - 1.45, kx + 1.45, 0.95, 1.0, kz - 0.5, kz + 0.5);
      b.add('col', CYL, '#2a2a2e', [kx + 0.7, 1.08, kz - 0.1], [0.22, 0.16, 0.22]); b.add('col', CYL, '#c8ccd4', [kx + 0.7, 1.28, kz - 0.1], [0.16, 0.26, 0.16]); b.add('col', CYL, '#c8ccd4', [kx + 0.88, 1.34, kz - 0.1], [0.025, 0.16, 0.025], [0, 0, -0.8]);
      for (let i = 0; i < 4; i++) { b.add('col', CYL, '#a8c8d8', [kx - 1.1 + i * 0.32, 1.13, kz + 0.1], [0.11, 0.26, 0.11]); b.add('col', CYL, ['#e0a93c', '#c8432a', '#e8d8a0', '#7a4a2a'][i], [kx - 1.1 + i * 0.32, 1.1, kz + 0.1], [0.095, 0.16, 0.095]); b.add('col', CYL, '#c8432a', [kx - 1.1 + i * 0.32, 1.27, kz + 0.1], [0.08, 0.03, 0.08]); }
      // shelves on the back wall with tins, a calendar shape
      for (const y of [1.5, 2.1]) { b.bb('col', '#6a4a32', x0 + 1.0, x0 + 6.0, y, y + 0.05, z0 + 0.3, z0 + 0.62); for (let i = 0; i < 8; i++) b.add('col', CYL, ['#c8432a', '#2a5f9a', '#e0a93c', '#2f8a4a'][i % 4], [x0 + 1.3 + i * 0.6, y + 0.17, z0 + 0.46], [0.1, 0.26, 0.1]); }
      // tables + benches inside, a water matka, plastic chairs in the yard
      for (const x of [x1 - 4.2, x1 - 2.0]) { b.bb('col', '#7a5a3a', x - 0.6, x + 0.6, 0.72, 0.78, z0 + 1.6, z0 + 2.4); for (const e of [-0.5, 0.5]) for (const f of [-0.3, 0.3]) b.bb('col', '#5a4028', x + e - 0.03, x + e + 0.03, 0, 0.72, z0 + 2.0 + f - 0.03, z0 + 2.0 + f + 0.03); }
      b.add('col', SPH, '#a8502a', [x1 - 0.8, 0.32, z1 - 0.2], [0.3, 0.32, 0.3]); b.add('col', CYL, '#a8502a', [x1 - 0.8, 0.62, z1 - 0.2], [0.12, 0.1, 0.12]);
      // charpai (rope cot) in the yard
      const [cx2, , cz2] = CHARPAI; for (const e of [-0.95, 0.95]) for (const f of [-0.45, 0.45]) b.add('col', CYL, '#6a4a32', [cx2 + e, 0.22, cz2 + f], [0.05, 0.44, 0.05]);
      for (const f of [-0.47, 0.47]) b.box('col', '#7a5a3a', [cx2, 0.4, cz2 + f], [2.0, 0.07, 0.07]); for (const e of [-0.97, 0.97]) b.box('col', '#7a5a3a', [cx2 + e, 0.4, cz2], [0.07, 0.07, 1.0]);
      // bulb strings: wire along the fascia (glowing bulbs are dynamic)
      b.box('col', '#1a1a1e', [mx, h - 0.3, z1 + 1.16], [x1 - x0 + 0.6, 0.015, 0.015]);
      // an old car tyre + oil drums near the truck stop
      b.add('col', TOR, '#1a1a1e', [x1 + 2.2, 0.32, -5.0], [0.32, 0.32, 0.6], [Math.PI / 2, 0, 0]);
      for (const e of [0, 0.62]) b.add('col', CYL, '#2a5f9a', [x1 + 3.0 + e, 0.45, -6.2], [0.29, 0.9, 0.29]);
    }
    // ===== village house (flashback): mud walls, flat roof, door + window (window light is dynamic) =====
    { const [x, , z] = HOUSE; b.box('col', '#c89a6a', [x, 1.6, z], [6, 3.2, 5]); b.box('col', '#8a6a4a', [x, 3.3, z], [6.4, 0.2, 5.4]);
      b.box('col', '#5a3a22', [x - 1.2, 1.0, z + 2.52], [1.0, 2.0, 0.06]); b.box('col', '#3a2418', [x + 1.4, 1.75, z + 2.505], [1.3, 1.0, 0.03]);
      b.box('col', '#e8d8b8', [x, 0.12, z + 2.9], [6.4, 0.24, 0.8]); for (let i = 0; i < 6; i++) b.add('col', CYL, '#a8502a', [x - 2.6 + i * 0.3, 3.5, z + 2.6], [0.1, 0.25, 0.1]);
      b.add('col', CYL, '#4a3a2a', [x + 4.2, 1.4, z + 1.5], [0.18, 2.8, 0.18]); b.add('col', SPH, '#2f4a3a', [x + 4.2, 3.4, z + 1.5], [1.8, 1.4, 1.8]); }
    const mats = MATS(), meshes = meshesOf(b, mats);
    quad(meshes, mileTex(), [MILE[0], 0.33, MILE[2] + 0.125], [0.44, 0.55]);
    quad(meshes, boardTex(), [BOARD[0], 2.0, BOARD[2] - 0.015], [3.3, 1.35]);
    quad(meshes, dhabaSign(), [(DHABA.x0 + DHABA.x1) / 2, DHABA.h + 0.62, DHABA.z1 + 1.25], [7.5, 1.6]);
    { const s = new THREE.Mesh(BOX, lookToon({color: '#6a5a4a'})); s.position.set((DHABA.x0 + DHABA.x1) / 2, DHABA.h + 0.62, DHABA.z1 + 1.2); s.scale.set(7.7, 1.7, 0.06); meshes.push(s); }
    quad(meshes, menuTex(), [DHABA.x1 - 1.6, 1.9, DHABA.z0 + 0.31], [1.1, 1.38]);
    quad(meshes, ropeTex(), [CHARPAI[0], 0.441, CHARPAI[2]], [1.86, 0.88], [-Math.PI / 2, 0, 0]);
    // sky + moon
    if (!SKYT.t && typeof document !== 'undefined') SKYT.t = paintSky();
    if (SKYT.t) SKYT.t.repeat.set(3, 1);
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 220, 48, 1, true), new THREE.MeshBasicMaterial({map: SKYT.t, side: THREE.BackSide, fog: false})); sky.position.set(50, 80, 0); meshes.push(sky);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(330, 32), new THREE.MeshBasicMaterial({color: '#05081a', side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(50, 189, 0); meshes.push(cap);
    for (const [mx, my, mz] of [[40, 92, -260], [160, 92, 255], [300, 46, -117]]) {
      const moon = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({color: '#f4f0dc', fog: false})); moon.position.set(mx, my, mz); moon.scale.setScalar(9); meshes.push(moon);
      const halo = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({color: '#9fb4ff', map: glowTex(), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}));
      halo.position.set(mx * 0.98, my, mz * 0.98); halo.scale.setScalar(70); halo.rotation.y = Math.atan2(80 - mx, 0 - mz); meshes.push(halo); }
    void tod; return meshes;
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- the truck (local frame, heading -x; built once) ----------------
function truckBuild(b: Build) {
  const T = TRK, CAB = '#d8502a', CAB2 = '#2a5f9a', IN = '#3a3444', SEAT = '#6a2a30', w = T.hw;
  // chassis, wheels, fuel tank, mudflaps
  b.bb('col', '#26262c', T.front + 0.1, T.back - 0.1, 0.55, 1.0, -w + 0.25, w - 0.25);
  for (const x of [-3.2, 2.0, 3.4]) for (const s of [1, -1]) { b.add('col', CYL, '#18181c', [x, 0.5, s * (w - 0.12)], [0.5, 0.34, 0.5], [Math.PI / 2, 0, 0]); b.add('col', CYL, '#9a9aa2', [x, 0.5, s * (w + 0.06)], [0.22, 0.04, 0.22], [Math.PI / 2, 0, 0]); }
  b.add('col', CYL, '#8a8a92', [-0.6, 0.72, w - 0.35], [0.28, 1.0, 0.28], [0, 0, Math.PI / 2]);
  for (const s of [1, -1]) b.box('col', '#1a1a1e', [3.95, 0.55, s * (w - 0.1)], [0.04, 0.5, 0.36]);
  // ===== cab shell (openings: windscreen, near-side windows) =====
  b.bb('col', IN, T.front, T.cabBack, 1.0, T.floorY, -w, w);                                            // floor
  b.bb('col', CAB, T.front - 0.15, T.cabBack, T.roofY - 0.1, T.roofY, -w, w);                            // roof
  b.bb('col', CAB2, T.front - 0.18, T.front - 0.02, T.roofY - 0.16, T.roofY - 0.06, -w - 0.03, w + 0.03);   // sun visor strip
  b.bb('col', CAB, T.front, T.front + 0.12, 1.0, T.wsY0, -w, w);                                         // front wall below the windscreen
  b.bb('col', CAB, T.front, T.front + 0.12, T.wsY1, T.roofY - 0.1, -w, w);                               // above it
  for (const s of [1, -1]) b.bb('col', CAB, T.front, T.front + 0.12, T.wsY0, T.wsY1, s > 0 ? w - 0.15 : -w, s > 0 ? w : -w + 0.15);   // pillars
  b.bb('col', CAB2, T.front - 0.03, T.front, 1.0, 1.42, -w + 0.05, w - 0.05);                            // blue lower panel
  for (let i = 0; i < 5; i++) b.bb('col', '#c8ccd4', T.front - 0.07, T.front - 0.03, 1.05 + i * 0.07, 1.09 + i * 0.07, -0.55, 0.55);   // grille bars
  b.bb('col', '#c8ccd4', T.front - 0.16, T.front + 0.02, 0.82, 1.02, -w - 0.05, w + 0.05);                // bumper
  for (const s of [1, -1]) b.add('col', CYL, '#e8e4d0', [T.front - 0.05, 1.3, s * 0.88], [0.15, 0.08, 0.15], [0, 0, Math.PI / 2]);   // headlight housings
  // near side (+z) wall around the two windows
  const nz0 = w - 0.08, nz1 = w;
  b.bb('col', CAB, T.front, T.cabBack, 1.0, T.winY0, nz0, nz1); b.bb('col', CAB, T.front, T.cabBack, T.winY1, T.roofY - 0.1, nz0, nz1);
  b.bb('col', CAB, T.front, T.winA[0], T.winY0, T.winY1, nz0, nz1); b.bb('col', CAB, T.winA[1], T.winB[0], T.winY0, T.winY1, nz0, nz1); b.bb('col', CAB, T.winB[1], T.cabBack, T.winY0, T.winY1, nz0, nz1);
  b.bb('col', CAB2, T.front + 0.05, T.cabBack, 1.0, 1.4, nz1, nz1 + 0.02);                                // blue band
  b.bb('col', '#f6d21a', T.front + 0.05, T.cabBack, 1.42, 1.48, nz1, nz1 + 0.02);                         // yellow pinstripe
  b.bb('col', '#3a1a12', T.winA[0] - 0.04, T.winA[0] - 0.01, 1.1, T.winY0, nz1, nz1 + 0.03);             // door seam
  b.bb('col', '#c8ccd4', -3.4, -3.2, 1.6, 1.66, nz1, nz1 + 0.05);                                       // door handle
  b.bb('col', '#2a2a2e', T.front - 0.12, T.front - 0.05, 2.1, 2.5, nz1 + 0.05, nz1 + 0.1);                // wing mirror
  // far wall (with a dark window panel inside) + back wall
  b.bb('col', CAB, T.front, T.cabBack, 1.0, T.roofY - 0.1, -w, -w + 0.08); b.bb('col', '#141826', T.front + 0.3, T.cabBack - 0.3, T.winY0, T.winY1, -w + 0.08, -w + 0.085);
  b.bb('col', IN, T.cabBack - 0.1, T.cabBack, T.floorY, T.roofY - 0.1, -w + 0.08, w - 0.08);
  b.bb('col', '#4a4458', T.front + 0.12, T.cabBack - 0.1, T.roofY - 0.13, T.roofY - 0.1, -w + 0.08, w - 0.08);   // headliner
  // ===== interior =====
  b.bb('col', '#2a2630', T.front + 0.12, T.front + 0.45, 1.45, 1.78, -w + 0.08, w - 0.08);               // dashboard
  b.bb('col', '#141218', T.front + 0.12, T.front + 0.42, 1.78, 1.8, -0.9, 0.0);                          // dash cowl over the gauges
  b.add('col', TOR, '#1a1a20', [-3.72, 1.8, -0.45], [0.2, 0.2, 0.2], [Math.PI / 2, 0, -0.55]);   // steering wheel: almost flat (bus style), below his face
  b.add('col', CYL, '#1a1a20', [-3.88, 1.66, -0.45], [0.035, 0.36, 0.035], [0, 0, -0.9]);
  b.bb('col', SEAT, -3.55, -2.95, T.floorY, 1.55, -0.8, -0.1); b.bb('col', SEAT, -2.98, -2.86, 1.55, 2.35, -0.8, -0.1);   // driver seat
  b.bb('col', SEAT, -2.45, -1.78, T.floorY, 1.65, -w + 0.1, w - 0.1); b.bb('col', SEAT, -1.82, -1.7, 1.65, 2.6, -w + 0.1, w - 0.1);   // back bench
  for (let i = 0; i < 4; i++) b.bb('col', '#4a1a20', -2.45, -1.78, 1.651, 1.655, -0.95 + i * 0.6, -0.9 + i * 0.6);   // bench piping
  b.bb('col', '#2a2630', RADIO_L[0] - 0.08, RADIO_L[0] + 0.12, 1.78, 1.88, RADIO_L[2] - 0.17, RADIO_L[2] + 0.17);   // radio body
  // rear-view mirror stalk + back
  b.add('col', CYL, '#1a1a20', [MIRROR_L[0], MIRROR_L[1] + 0.12, MIRROR_L[2]], [0.015, 0.16, 0.015]); b.bb('col', '#1a1a20', MIRROR_L[0] - 0.05, MIRROR_L[0] + 0.03, MIRROR_L[1] - 0.075, MIRROR_L[1] + 0.075, MIRROR_L[2] - 0.21, MIRROR_L[2] + 0.21);
  // a marigold string on the dash + nimbu-mirchi under the bumper
  for (let i = 0; i < 9; i++) b.add('col', SPH, i % 2 ? '#f2992a' : '#f6c21a', [T.front + 0.16, T.wsY1 - 0.04 - Math.sin(i / 8 * Math.PI) * 0.18, -0.8 + i * 0.2], [0.04, 0.04, 0.04]);
  b.add('col', CYL, '#1a1a1e', [T.front - 0.12, 0.7, 0.3], [0.006, 0.24, 0.006]); b.add('col', SPH, '#e8d83a', [T.front - 0.12, 0.6, 0.3], [0.05, 0.06, 0.05]);
  for (const e of [-0.05, 0.05]) b.add('col', CONE, '#2f8a3a', [T.front - 0.12, 0.5, 0.3 + e], [0.025, 0.14, 0.025], [Math.PI, 0, 0]);
  // ===== cargo body =====
  b.bb('col', '#e0a93c', T.cabBack + 0.1, T.back, 1.0, 3.6, -w, w);
  b.bb('col', '#c8432a', T.cabBack + 0.1, T.back, 3.55, 3.68, -w - 0.02, w + 0.02);
  b.add('col', HALF, '#3a6a4a', [(T.cabBack + 0.1 + T.back) / 2, 3.66, 0], [w, T.back - T.cabBack - 0.15, 0.4], [0, 0, Math.PI / 2]);   // tarp hump
  b.bb('col', '#e84a3a', T.back, T.back + 0.04, 1.1, 1.3, w - 0.35, w - 0.1); b.bb('col', '#e84a3a', T.back, T.back + 0.04, 1.1, 1.3, -w + 0.1, -w + 0.35);   // tail lights
  b.bb('col', '#e84a3a', T.back - 0.02, T.cabBack + 0.1 + 6.1, 3.2, 3.22, w, w + 0.01);   // side reflector strip
}

export type TruckFx = {p: V3; lights?: number; dash?: number; radio?: number; frost?: number; breath?: V3 | null; dupatta?: number; drips?: boolean; mirror?: number; mirrorWho?: boolean; inner?: number};
export type CarFx = {p: V3; dir: number; lights?: number};
export type HighwayFx = {truck?: TruckFx; car?: CarFx; bulbs?: number; houseLight?: number; roadDup?: V3};

const MAT = new Map<string, THREE.Material>();
const bm = (c: string, o = 1) => { let m = MAT.get('b' + c + o); if (!m) { m = new THREE.MeshBasicMaterial({color: c, transparent: o < 1, opacity: o, fog: false, depthWrite: o >= 1}); MAT.set('b' + c + o, m); } return m; };
const am = (c: string, o: number, key: string, map: THREE.Texture) => { const k = 'a' + key + c + o; let m = MAT.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: c, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide}); MAT.set(k, m); } return m; };
const tm = (t: THREE.Texture, key: string) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t}); MAT.set(key, m); } return m; };
const q20 = (x: number) => Math.round(cl(x) * 20) / 20;
const BEAMG = (() => { const g = new THREE.CylinderGeometry(0.12, 2.6, 18, 20, 1, true); g.rotateZ(-Math.PI / 2); g.translate(-9, 0, 0); return g; })();   // narrow end at x 0, opens toward -x

/** a camera-facing glow sprite at p (in the parent's frame); w = its world position (default p) for the yaw */
const Glow: React.FC<{p: V3; w?: V3; s: number; c: string; o: number; cam: THREE.Vector3}> = ({p, w = p, s, c, o, cam}) => o <= 0.01 ? null :
  <mesh geometry={PLANE} material={am(c, q20(o), 'g', glowTex())} position={p} rotation={[0, Math.atan2(cam.x - w[0], cam.z - w[2]), 0]} scale={s} />;

/** headlights: two glows, two beam cones and two spot lights aimed down the road (-x in the local frame) */
const Headlights: React.FC<{x: number; y: number; zs: number[]; on: number; p: V3; cam: THREE.Vector3; beam?: boolean; warm?: string}> = ({x, y, zs, on, p, cam, beam = true, warm = '#fff2cc'}) => {
  const tg = useMemo(() => zs.map(() => new THREE.Object3D()), [zs.length]);
  return <>{zs.map((z, i) => <group key={i}>
    <primitive object={tg[i]} position={[x - 24, 0, z * 1.4]} />
    <spotLight position={[x - 0.1, y, z]} target={tg[i]} angle={0.42} penumbra={0.6} decay={1.3} distance={46} intensity={on * 60} color={warm} />
    {beam && on > 0.05 && <mesh geometry={BEAMG} material={am(warm, q20(0.09 * on), 'beam', beamTex())} position={[x - 0.05, y, z]} rotation={[0, 0, -0.05]} />}
  </group>)}
  {zs.map((z, i) => <Glow key={'g' + i} p={[x - 0.12, y, z]} w={[p[0] + x - 0.12, p[1] + y, p[2] + z]} s={1.1} c={warm} o={on} cam={cam} />)}
  </>;
};

export const HighwayProps: React.FC<{fx: HighwayFx; f: number; cam: THREE.Vector3}> = ({fx, f, cam}) => {
  const truck = useMemo(() => { const t = new Build(); truckBuild(t); const g = new THREE.Group(); meshesOf(t, MATS()).forEach((m) => g.add(m));
    const add = (tx: THREE.Texture, p: V3, s: [number, number], r: V3) => { const m = new THREE.Mesh(PLANE, lookToon({map: tx})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); g.add(m); };
    add(artTex(), [(TRK.cabBack + 0.1 + TRK.back) / 2, 2.25, TRK.hw + 0.006], [6.0, 2.3], [0, 0, 0]);
    add(artTex(), [(TRK.cabBack + 0.1 + TRK.back) / 2, 2.25, -TRK.hw - 0.006], [6.0, 2.3], [0, Math.PI, 0]);
    add(hornTex(), [TRK.back + 0.006, 2.3, 0], [2.0, 2.0], [0, Math.PI / 2, 0]);
    return g; }, []);
  const tr = fx.truck, car = fx.car, P = tr?.p ?? [0, -50, 0];
  const lights = tr ? tr.lights ?? 1 : 0, dash = tr?.dash ?? 0, radio = tr?.radio ?? 0, inner = tr?.inner ?? 0.6;
  const puffs: React.ReactNode[] = [];
  if (tr?.breath) for (let i = 0; i < 3; i++) { const ph = ((f + i * 22) % 66) / 66, o = Math.round(10 * Math.min(1, ph * 5) * (1 - ph)) / 20; if (o <= 0) continue;
    const b = tr.breath; puffs.push(<mesh key={'b' + i} geometry={SPH} material={bm('#e8f0ff', o)} position={[b[0] - 0.08 - ph * 0.5, b[1] + ph * 0.18, b[2] + Math.sin(ph * 4 + i) * 0.04]} scale={[0.05 + ph * 0.16, 0.04 + ph * 0.11, 0.05 + ph * 0.14]} />); }
  const drips: React.ReactNode[] = [];
  if (tr?.drips && (tr.dupatta ?? 0) > 0) for (let i = 0; i < 4; i++) { const ph = ((f + i * 11) % 26) / 26; drips.push(<mesh key={'d' + i} geometry={SPH} material={bm('#bcd4ff')} position={[DUP_L[0] - 0.36, 1.62 - ph * 0.5, DUP_L[2] - 0.3 + i * 0.2]} scale={[0.014, 0.024, 0.014]} />); }
  const bulbs = fx.bulbs ?? 0, hl = fx.houseLight ?? 0;
  return (<>
    <group position={P}>
      <primitive object={truck} />
      <Headlights x={TRK.front} y={1.3} zs={[0.88, -0.88]} on={lights} p={P} cam={cam} />
      {lights > 0.05 && [1, -1].map((s) => <mesh key={s} geometry={PLANE} material={bm('#ff4a3a')} position={[TRK.back + 0.045, 1.2, s * (TRK.hw - 0.22)]} rotation={[0, Math.PI / 2, 0]} scale={[0.22, 0.18, 1]} />)}
      {/* cab interior: radio glow (green), a cold blue fill so the faces read */}
      <pointLight position={[RADIO_L[0] + 0.35, 2.0, RADIO_L[2] - 0.2]} intensity={2.6 * radio + 1.2 * dash} distance={3.2} decay={1.4} color={'#8fe0b0'} />
      <pointLight position={[-2.6, 2.9, 0.6]} intensity={2.2 * inner} distance={4.5} decay={1.4} color={'#8ea6ff'} />
      {radio > 0.02 && <mesh geometry={PLANE} material={bm('#7fffb0')} position={[RADIO_L[0] + 0.125, 1.835, RADIO_L[2]]} rotation={[0, Math.PI / 2, 0]} scale={[0.22, 0.05, 1]} />}
      {radio > 0.02 && <Glow p={[RADIO_L[0] + 0.1, 1.86, RADIO_L[2]]} w={[P[0] + RADIO_L[0] + 0.1, P[1] + 1.86, P[2] + RADIO_L[2]]} s={0.5} c={'#7fffb0'} o={0.6 * radio} cam={cam} />}
      {(tr?.mirror ?? 0) > 0 && <mesh geometry={PLANE} material={tm(mirrorTex(!!tr?.mirrorWho), 'mirror:' + !!tr?.mirrorWho)} position={[MIRROR_L[0] + 0.032, MIRROR_L[1], MIRROR_L[2]]} rotation={[0, Math.PI / 2, 0]} scale={[0.4, 0.14, 1]} />}
      {(tr?.frost ?? 0) > 0.02 && <mesh geometry={PLANE} material={am('#dbe8ff', q20(0.4 * (tr?.frost ?? 0)), 'frost', frostTex())} position={[TRK.front + 0.13, (TRK.wsY0 + TRK.wsY1) / 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[2.2, TRK.wsY1 - TRK.wsY0, 1]} />}
      {(tr?.dupatta ?? 0) > 0 && <group position={DUP_L}>
        <mesh geometry={PLANE} material={bm('#2a1a22')} position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.62, 1.0, 1]} />
        {[[0, 0.035, 0, 0.26, 0.05, 0.36, 0.1], [-0.1, 0.06, 0.16, 0.18, 0.06, 0.2, -0.3], [0.08, 0.055, -0.2, 0.16, 0.05, 0.18, 0.5], [0.12, 0.04, 0.12, 0.14, 0.04, 0.22, 1.2]].map(([x, y, z, sx, sy, sz, r], i) =>
          <mesh key={i} geometry={SPH} material={tm(card('wht', 4, 4, (g) => { g.fillStyle = '#f2f4fa'; g.fillRect(0, 0, 4, 4); }), 'wht')} position={[x, y, z]} rotation={[0, r, 0]} scale={[sx, sy, sz]} castShadow />)}
        <mesh geometry={BOX} material={tm(card('wht', 4, 4, (g) => { g.fillStyle = '#f2f4fa'; g.fillRect(0, 0, 4, 4); }), 'wht')} position={[-0.36, -0.14, 0.05]} rotation={[0, 0, 0.12]} scale={[0.03, 0.3, 0.24]} />
      </group>}
      {drips}
    </group>
    {puffs}
    {/* a passing / approaching car: dark body, round lights */}
    {car && <group position={car.p} rotation={[0, car.dir > 0 ? Math.PI : 0, 0]}>
      <mesh geometry={BOX} material={tm(card('carb', 4, 4, (g) => { g.fillStyle = '#d8d4c8'; g.fillRect(0, 0, 4, 4); }), 'carb')} position={[0, 0.75, 0]} scale={[4.0, 0.7, 1.7]} castShadow />
      <mesh geometry={BOX} material={tm(card('carc', 4, 4, (g) => { g.fillStyle = '#1e2232'; g.fillRect(0, 0, 4, 4); }), 'carc')} position={[0.3, 1.3, 0]} scale={[2.0, 0.55, 1.5]} />
      {[-1.3, 1.3].map((x) => [0.75, -0.75].map((z) => <mesh key={x + ':' + z} geometry={CYL} material={bm('#121216')} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.36, 0.22, 0.36]} />))}
      <Headlights x={-2.0} y={0.8} zs={[0.6, -0.6]} on={car.lights ?? 1} p={car.dir > 0 ? [car.p[0] + 4.0, car.p[1], car.p[2]] : car.p} cam={cam} />
    </group>}
    {/* dhaba bulbs + their warm light (lights stay mounted: their count never changes) */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = DHABA.x0 + 0.6 + i * (DHABA.x1 - DHABA.x0 - 1.2) / 6, p: V3 = [x, DHABA.h - 0.42, DHABA.z1 + 1.16];
      return bulbs > 0 ? <group key={i}><mesh geometry={SPH} material={bm('#ffd890')} position={p} scale={0.07} /><Glow p={[p[0], p[1], p[2] + 0.05]} s={0.9} c={'#ffc070'} o={0.75 * bulbs} cam={cam} /></group> : null; })}
    <pointLight position={[DHABA.x0 + 4, DHABA.h - 0.6, DHABA.z1 + 0.6]} intensity={9 * bulbs} distance={11} decay={1.3} color={'#ffb868'} />
    <pointLight position={[DHABA.x1 - 3, DHABA.h - 0.6, DHABA.z1 + 0.6]} intensity={9 * bulbs} distance={11} decay={1.3} color={'#ffb868'} />
    {/* the dupatta left on the road (flashback, nothing else) */}
    {fx.roadDup && <group position={fx.roadDup}>{[[0, 0.02, 0, 0.42, 0.04, 0.24, 0.3], [0.3, 0.03, 0.12, 0.26, 0.05, 0.16, -0.4], [-0.35, 0.025, -0.1, 0.28, 0.04, 0.14, 0.8], [0.1, 0.02, -0.2, 0.3, 0.03, 0.12, 1.4]].map(([x, y, z, sx, sy, sz, r], i) =>
      <mesh key={i} geometry={SPH} material={tm(card('wht', 4, 4, (g) => { g.fillStyle = '#f2f4fa'; g.fillRect(0, 0, 4, 4); }), 'wht')} position={[x, y + i * 0.004, z]} rotation={[0, r, 0]} scale={[sx, sy, sz]} />)}</group>}
    {/* her house window */}
    <mesh geometry={PLANE} material={hl > 0.05 ? bm('#ffc870') : bm('#141018')} position={[HOUSE[0] + 1.4, 1.75, HOUSE[2] + 2.53]} scale={[1.15, 0.85, 1]} />
    {hl > 0.05 && <Glow p={[HOUSE[0] + 1.4, 1.75, HOUSE[2] + 2.7]} s={2.4} c={'#ffb050'} o={0.7 * hl} cam={cam} />}
    <pointLight position={[HOUSE[0] + 1.4, 1.8, HOUSE[2] + 3.6]} intensity={6 * hl} distance={8} decay={1.4} color={'#ffb060'} />
  </>);
};
export {LANE};
