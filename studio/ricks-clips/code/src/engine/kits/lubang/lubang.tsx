// Lubang Island 1944-1974 kit (Hiroo Onoda story): beach + sea, jungle camp, trail, nipa village, Suzuki's camp and a 1974
// Tokyo bookshop interior. Same language as the other kits: flat toon solids with vertex colours, painted canvas
// textures, dark ink outlines from the ink pass. Layout = lubangData.ts. Story props are driven by stage fx (LubangFx).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {BEACH, BOAT, TENT_ARMY, BEACH_SIGN, SCAMP, SFIRE, HUT, PIT, TALLY, FOOD, GRAVES, NIPA, SHOP, COUNTER, COUNTER_W, COUNTER_H, PALMS, BANANAS, BUSHES, type V3} from './lubangData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };

// ---------------- painted textures ----------------
function speck(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, r = 2, rgb = '0,0,0') {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rgb},${a * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (0.4 + rnd()), 0, 7); g.fill(); } }
function paintGrass() {   // 4 m tile: jungle floor - grass tufts, leaf litter, dark damp patches
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(7); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '40,70,30' : '210,230,160'},${0.06 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512; g.strokeStyle = `rgba(${rnd() < 0.2 ? '120,90,40' : '30,70,25'},${0.25 + rnd() * 0.3})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 6 - rnd() * 8); g.stroke(); }
  return tex(c, true);
}
function paintSand() {   // 4 m tile: beach sand with ripples and shells
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(19); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(170,130,80,.18)'; g.lineWidth = 3; for (let y = 10; y < 512; y += 26) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 5); g.stroke(); }
  speck(g, 512, 512, 900, 0.18, rnd, 1.6, '150,110,70'); speck(g, 512, 512, 200, 0.5, rnd, 2.2, '255,255,250');
  return tex(c, true);
}
function paintSea() {   // 8 m tile: wave crests
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(29); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const x = rnd() * 512, y = rnd() * 512, w = 30 + rnd() * 60; g.strokeStyle = `rgba(255,255,255,${0.35 + rnd() * 0.4})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 8, x + w, y); g.stroke(); }
  return tex(c, true);
}
function paintWood() {   // 1 m: floor boards
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(37); for (let i = 0; i < 8; i++) { const v = 0.86 + rnd() * 0.14; g.fillStyle = `rgb(${255 * v | 0},${235 * v | 0},${205 * v | 0})`; g.fillRect(0, i * 32, 256, 32); }
  g.fillStyle = 'rgba(60,40,30,.35)'; for (let i = 0; i <= 8; i++) g.fillRect(0, i * 32 - 1, 256, 3); speck(g, 256, 256, 200, 0.1, rnd, 1.5, '90,60,40'); return tex(c, true);
}
function paintThatch() { const c = cv(128, 128), g = c.getContext('2d')!, rnd = R(31); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(120,80,30,${0.2 + rnd() * 0.3})`; g.lineWidth = 1.5; const x = rnd() * 128, y = rnd() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y + 10 + rnd() * 10); g.stroke(); }
  return tex(c, true); }
type SkyK = 'day' | 'golden';
const SKY: Record<SkyK, {stops: [number, string][]; cloud: string; shade: string; hills: [string, string]; sun?: string}> = {
  day: {stops: [[0, '#2f78d0'], [0.45, '#6fb0e8'], [0.75, '#bfe0f2'], [1, '#eef4ea']], cloud: 'rgba(255,255,255,.96)', shade: 'rgba(160,184,222,.5)', hills: ['rgba(96,150,110,.8)', 'rgba(64,118,80,.92)']},
  golden: {stops: [[0, '#3f52b0'], [0.38, '#7a74c0'], [0.62, '#d08aa4'], [0.78, '#f6a070'], [0.9, '#ffc884'], [1, '#f2b890']], cloud: 'rgba(255,214,186,.95)', shade: 'rgba(196,128,150,.5)', hills: ['rgba(120,80,110,.8)', 'rgba(80,56,90,.92)'], sun: '#ffe2a0'},
};
function paintSky(k: SkyK) {
  const S = SKY[k], c = cv(2048, 512), g = c.getContext('2d')!, rnd = R(5), gr = g.createLinearGradient(0, 0, 0, 512);
  S.stops.forEach(([a, col]) => gr.addColorStop(a, col)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  if (S.sun) for (const x of [520, 1544]) { const rg = g.createRadialGradient(x, 380, 10, x, 380, 160); rg.addColorStop(0, 'rgba(255,240,200,.95)'); rg.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = rg; g.fillRect(x - 170, 210, 340, 300); g.fillStyle = S.sun; g.beginPath(); g.arc(x, 380, 46, 0, 7); g.fill(); }
  for (let i = 0; i < 18; i++) { const x = rnd() * 2048, y = 40 + rnd() * 190, s = 0.6 + rnd() * 1.2; g.fillStyle = S.cloud;
    for (let q = 0; q < 6; q++) { g.beginPath(); g.ellipse(x + q * 34 * s, y - Math.sin(q / 5 * Math.PI) * 18 * s, 44 * s, 26 * s, 0, 0, 7); g.fill(); } g.fillStyle = S.shade; g.fillRect(x - 40 * s, y + 8 * s, 240 * s, 10 * s); }
  // distant volcanic island hills + jungle canopy line
  for (const [top, col, amp] of [[330, S.hills[0], 70], [400, S.hills[1], 26]] as [number, string, number][]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 512);
    for (let x = 0; x <= 2048; x += 16) g.lineTo(x, top + Math.sin(x * 0.004 + top) * amp + Math.sin(x * 0.019) * amp * 0.25 - (rnd() * 6)); g.lineTo(2048, 512); g.fill(); }
  return tex(c);
}

const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
/** a paper with a title and a few lines (all Roman script) */
function paperTex(key: string, title: string, lines: string[], o: {bg?: string; stamp?: string; w?: number; h?: number; titleCol?: string} = {}) {
  return card('paper:' + key, o.w ?? 512, o.h ?? 640, (g, w, h) => {
    g.fillStyle = o.bg ?? '#ece2c8'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = o.titleCol ?? INK; fit(g, title, w - 60, 72); g.fillText(title, w / 2, 80); g.fillStyle = INK; g.fillRect(40, 130, w - 80, 5);
    lines.forEach((l, i) => { fit(g, l, w - 80, 52); g.fillText(l, w / 2, 200 + i * 78); });
    g.fillStyle = 'rgba(36,23,38,.16)'; for (let y = 200 + lines.length * 78; y < h - 40; y += 34) g.fillRect(46, y, w - 92, 3);
    if (o.stamp) { g.save(); g.translate(w / 2, h * 0.78); g.rotate(-0.18); g.strokeStyle = '#9a0010'; g.fillStyle = '#9a0010'; g.lineWidth = 12; const s = fit(g, o.stamp, w * 0.62, 90), tw = Math.min(w * 0.8, g.measureText(o.stamp).width + 40);
      g.strokeRect(-tw / 2, -s * 0.75, tw, s * 1.5); g.fillText(o.stamp, 0, 4); g.restore(); }
  });
}

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), SPH = new THREE.SphereGeometry(1, 14, 10), CONE = new THREE.ConeGeometry(1, 1, 14);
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
const LEAF = ['#3f8a3a', '#4f9a40', '#2f7a34', '#5aa848'];
function palm(b: Build, x: number, z: number, h: number, lean: number) {
  const n = 7; let px = x, py = 0;
  for (let i = 0; i < n; i++) { const t = i / n, dx = lean * 0.55 * (t + 0.1) * (t + 0.1) * 2, seg = h / n;
    b.add('col', CYL, i % 2 ? '#8a6a46' : '#7a5a3a', [px + dx * 0.5, py + seg / 2, z], [0.17 - t * 0.05, seg * 1.02, 0.17 - t * 0.05], [0, 0, -lean * 0.35 * t]); px += dx * 0.5; py += seg; }
  const rnd = R(Math.round(x * 37 + z * 11 + 777));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + rnd() * 0.4, droop = 0.5 + rnd() * 0.35, L = 1.9 + rnd() * 0.6;
    b.add('col', BOX, LEAF[i % 4], [px + Math.cos(a) * L * 0.45, py - 0.25, z + Math.sin(a) * L * 0.45], [L, 0.05, 0.42], [0, -a, -droop]); }
  for (let i = 0; i < 3; i++) b.add('col', SPH, '#6a4a2a', [px + Math.cos(i * 2.1) * 0.18, py - 0.25, z + Math.sin(i * 2.1) * 0.18], [0.16, 0.18, 0.16]);   // coconuts
}
function banana(b: Build, p: V3, k = 1) {
  b.add('col', CYL, '#7aa04a', [p[0], 0.7 * k, p[2]], [0.13 * k, 1.4 * k, 0.13 * k]);
  const rnd = R(Math.round(p[0] * 13 + p[2] * 29 + 51));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + rnd(); b.add('col', BOX, LEAF[(i + 1) % 4], [p[0] + Math.cos(a) * 0.6 * k, 1.55 * k, p[2] + Math.sin(a) * 0.6 * k], [1.3 * k, 0.04, 0.5 * k], [0, -a, -0.55]); }
}
function bush(b: Build, p: V3, k = 1) {
  const rnd = R(Math.round(p[0] * 17 + p[2] * 3 + 91));
  for (let i = 0; i < 5; i++) { const a = rnd() * 6.28, r = rnd() * 0.5 * k; b.add('col', SPH, LEAF[i % 4], [p[0] + Math.cos(a) * r, (0.35 + rnd() * 0.3) * k, p[2] + Math.sin(a) * r * 0.7], [0.7 * k, 0.55 * k, 0.6 * k]); }
}
function fern(b: Build, p: V3) { for (let i = 0; i < 5; i++) { const a = i * 1.26; b.add('col', BOX, LEAF[i % 4], [p[0] + Math.cos(a) * 0.32, 0.22, p[2] + Math.sin(a) * 0.32], [0.75, 0.03, 0.18], [0, -a, -0.5]); } }
function nipaHut(b: Build, p: V3) {
  const [x, , z] = p;
  for (const [dx, dz] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]]) b.add('col', CYL, '#7a5a3a', [x + dx, 0.6, z + dz], [0.09, 1.2, 0.09]);
  b.box('col', '#a07a4a', [x, 1.25, z], [3.2, 0.12, 2.6]);
  b.box('bamboo', '#e0c890', [x, 2.1, z], [3.0, 1.6, 2.4], undefined, [1, 1]);
  b.add('thatch', CONE, '#c8a050', [x, 3.4, z], [2.6, 1.4, 2.2], [0, Math.PI / 4, 0]);
  b.box('col', '#5a3a2a', [x + 0.5, 1.95, z + 1.215], [0.7, 1.3, 0.04]); b.box('col', '#3a2a24', [x - 0.7, 2.25, z + 1.215], [0.6, 0.5, 0.04]);
  for (let i = 0; i < 4; i++) b.box('col', '#8a6a46', [x + 0.5, 0.15 + i * 0.3, z + 1.5 + i * -0.08], [0.6, 0.05, 0.12]);   // ladder rungs
}

// ---------------- the static set ----------------
const SKYT: Partial<Record<SkyK, THREE.Texture>> = {};
const skyTex = (k: SkyK) => (SKYT[k] ??= paintSky(k));
export const Lubang: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build();
    // ground: jungle floor everywhere, beach sand on the left, a dark trodden patch around the camp
    b.box('grass', '#7fae4a', [10, -0.05, 10], [140, 0.1, 140], undefined, [4, 4]);
    b.box('sand', '#ecd2a0', [(BEACH.x0 + BEACH.x1) / 2 - 6, -0.035, 10], [BEACH.x1 - BEACH.x0 + 12, 0.1, 30], undefined, [4, 4]);
    b.box('sea', '#2f8fb8', [-44, -0.03, BEACH.shore - 60], [52, 0.1, 120], undefined, [8, 8]);
    b.box('col', '#bfe8ee', [-44, -0.02, BEACH.shore - 0.25], [52, 0.1, 0.5]);   // surf line
    b.box('col', '#a08a5a', [HUT[0] + 0.6, -0.025, HUT[2] + 2.2], [6.5, 0.1, 4.6]);   // trodden earth (sits 1 cm above the grass)
    b.box('col', '#a08a5a', [SCAMP[0] + 0.8, -0.025, SCAMP[2] + 1.6], [4.0, 0.1, 3.6]);
    // beach: landing boat, army tent, sign post
    { const [x, , z] = BOAT; b.box('col', '#5a6a6e', [x, 0.45, z], [4.4, 0.9, 1.6]); b.box('col', '#4a585c', [x + 2.25, 0.6, z], [0.3, 1.1, 1.5]); b.box('col', '#6a7a7e', [x - 0.2, 0.92, z], [3.6, 0.06, 1.3]); b.box('col', '#3a4448', [x - 1.4, 1.2, z], [0.6, 0.5, 0.6]); }
    { const [x, , z] = TENT_ARMY; b.add('col', CONE, '#7a7048', [x, 1.0, z], [1.6, 2.0, 1.4], [0, Math.PI / 4, 0]); b.box('col', '#3a3420', [x, 0.5, z + 0.98], [0.5, 1.0, 0.04]); }
    { const [x, , z] = BEACH_SIGN; b.box('col', '#6a4a2a', [x, 0.8, z], [0.1, 1.6, 0.1]); b.box('col', '#8a6a46', [x, 1.45, z + 0.06], [1.5, 0.55, 0.06]); }
    // Suzuki's camp: a small orange 70s tent
    { const [x, , z] = SCAMP; b.add('col', CONE, '#e8742a', [x, 0.6, z], [1.0, 1.2, 0.9], [0, Math.PI / 4, 0]); b.box('col', '#3a2a24', [x, 0.35, z + 0.66], [0.32, 0.6, 0.03]); b.box('col', '#3a5a8a', [x + 1.05, 0.22, z + 0.2], [0.45, 0.44, 0.3]); }
    { const [x, , z] = SFIRE; for (let i = 0; i < 7; i++) { const a = i * 0.9; b.box('col', '#8a8278', [x + Math.cos(a) * 0.38, 0.06, z + Math.sin(a) * 0.38], [0.18, 0.12, 0.14], [0, a, 0]); } }
    // Onoda's camp: bamboo lean-to with a palm-thatch roof, fire pit, tally tree, food
    { const [x, , z] = HUT; for (const dx of [-1.45, 1.45]) { b.add('col', CYL, '#c8a868', [x + dx, 1.05, z + 0.85], [0.07, 2.1, 0.07]); b.add('col', CYL, '#c8a868', [x + dx, 0.55, z - 0.85], [0.07, 1.1, 0.07]); }
      b.add('thatch', BOX, '#c89a4a', [x, 1.6, z], [3.3, 0.12, 2.3], [-0.42, 0, 0]); b.add('col', CYL, '#b89858', [x, 2.1, z + 0.85], [0.06, 3.1, 0.06], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 6; i++) b.add('col', CYL, '#d0b070', [x - 1.25 + i * 0.5, 0.55, z - 0.95], [0.05, 1.1, 0.05]);   // back wall poles
      b.box('col', '#a08050', [x + 0.4, 0.2, z - 0.2], [1.8, 0.1, 0.9]); b.box('col', '#7a6a3a', [x + 0.4, 0.27, z - 0.2], [1.6, 0.05, 0.8]); }   // bamboo bed + blanket
    { const [x, , z] = PIT; for (let i = 0; i < 8; i++) { const a = i * 0.785; b.box('col', '#8a8278', [x + Math.cos(a) * 0.42, 0.06, z + Math.sin(a) * 0.42], [0.2, 0.12, 0.15], [0, a, 0]); }
      b.box('col', '#3a2a20', [x, 0.03, z], [0.6, 0.04, 0.6]); b.add('col', CYL, '#6a4a2a', [x, 0.12, z], [0.04, 0.6, 0.04], [Math.PI / 2, 0.6, 0]); b.add('col', CYL, '#6a4a2a', [x, 0.12, z], [0.04, 0.6, 0.04], [Math.PI / 2, -0.6, 0]); }
    { const [x, , z] = TALLY; b.add('col', CYL, '#7a5a3a', [x, 2.5, z], [0.24, 5.0, 0.24]); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.add('col', SPH, LEAF[i % 4], [x + Math.cos(a) * 0.9, 5.0 + (i % 2) * 0.4, z + Math.sin(a) * 0.7], [1.2, 0.8, 1.0]); } }
    // vegetation
    for (const [x, z, h, l] of PALMS) palm(b, x, z, h, l);
    BANANAS.forEach((p, i) => banana(b, p, 0.85 + (i % 3) * 0.12));
    BUSHES.forEach((p, i) => bush(b, p, 0.9 + (i % 2) * 0.3));
    { const rnd = R(99); for (let i = 0; i < 46; i++) { const x = -20 + rnd() * 52, z = -6 + rnd() * 4.2; if (Math.abs(x - HUT[0]) < 2.2 && z > -4) continue; fern(b, [x, 0, z]); } }
    // the trail: denser undergrowth behind the graves
    for (let i = 0; i < 6; i++) bush(b, [10 + i * 1.6, 0, -3.2 - (i % 2) * 0.8], 1.1);
    // village: two nipa huts on stilts, a fence, a cooking pot
    NIPA.forEach((p) => nipaHut(b, p));
    for (let x = 22.6; x < 31.5; x += 0.55) b.add('col', CYL, '#b89858', [x, 0.35, -0.6], [0.035, 0.7, 0.035]); b.box('col', '#b89858', [27, 0.55, -0.6], [9, 0.05, 0.05]);
    b.add('col', CYL, '#2a2a2e', [26.8, 0.25, 0.6], [0.32, 0.36, 0.32]);
    // bookshop interior (Tokyo, 1974): back wall of shelves, side wall, wooden floor, counter, a lamp, stacks of books
    { const {x0, x1, z1, h} = SHOP, cx = (x0 + x1) / 2;
      b.box('wood', '#d8c8a8', [cx, 0.004, z1 / 2], [x1 - x0, 0.02, z1], undefined, [1, 1]);
      b.box('col', '#e8dcc0', [cx, 5, -0.25], [x1 - x0 + 0.6, 10, 0.3]); b.box('col', '#e8dcc0', [x0 - 0.15, 5, z1 / 2], [0.3, 10, z1]); b.box('col', '#e8dcc0', [x1 + 0.15, 5, z1 / 2], [0.3, 10, z1]);
      b.box('col', '#b8a888', [cx, h + 0.1, 0.0], [x1 - x0, 0.2, 0.5]); b.box('col', '#d8ccb0', [cx, h + 0.4, -0.05], [x1 - x0, 0.06, 0.2]);
      b.box('col', '#6a4a32', [cx, 0.08, -0.05], [x1 - x0, 0.16, 0.12]);
      const bc = ['#c8432a', '#2f6f73', '#f2b234', '#3d4a66', '#7a3b22', '#5f8a4a', '#e8dcc0', '#8f6aa8'], rnd = R(41);
      for (const sx of [x0 + 0.3, cx - 1.0, cx + 1.6]) { const sw = 2.4; b.box('col', '#7a5a3a', [sx + sw / 2, 1.4, 0.05], [sw, 2.8, 0.06]);
        for (let r = 0; r < 5; r++) { const y = 0.3 + r * 0.52; b.box('col', '#6a4a32', [sx + sw / 2, y, 0.25], [sw, 0.05, 0.4]);
          let bx = sx + 0.1; while (bx < sx + sw - 0.12) { const bw = 0.06 + rnd() * 0.06, bh = 0.32 + rnd() * 0.12; b.box('col', bc[Math.floor(rnd() * bc.length)], [bx + bw / 2, y + 0.03 + bh / 2, 0.24], [bw - 0.008, bh, 0.28]); bx += bw; } } }
      const [qx, , qz] = COUNTER; b.box('col', '#7a5a3a', [qx, COUNTER_H / 2, qz], [COUNTER_W, COUNTER_H, 0.6]); b.box('col', '#5a3a24', [qx, COUNTER_H + 0.02, qz], [COUNTER_W + 0.1, 0.04, 0.7]);
      for (let k = 0; k < 4; k++) b.box('col', bc[(k * 3) % 8], [qx - 0.7, COUNTER_H + 0.08 + k * 0.07, qz + 0.05], [0.34, 0.065, 0.24], [0, (k % 2) * 0.15, 0]);
      b.add('col', CYL, '#3a3a40', [qx + 0.75, COUNTER_H + 0.2, qz - 0.1], [0.02, 0.4, 0.02]); b.add('col', CONE, '#2f6f73', [qx + 0.75, COUNTER_H + 0.45, qz - 0.1], [0.16, 0.16, 0.16]);
      for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) b.box('col', bc[(k + j * 2) % 8], [x1 - 1.0 + (k % 2) * 0.1, 0.05 + j * 0.09, 3.2 + k * 0.6], [0.4, 0.08, 0.3], [0, j * 0.1, 0]); }
    const MATS: Record<string, THREE.Material> = {
      col: lookToon({vertexColors: true}), grass: lookToon({map: paintGrass(), vertexColors: true}), sand: lookToon({map: paintSand(), vertexColors: true}),
      sea: lookToon({map: paintSea(), vertexColors: true}), wood: lookToon({map: paintWood(), vertexColors: true}), thatch: lookToon({map: paintThatch(), vertexColors: true}),
      bamboo: lookToon({map: paintThatch(), vertexColors: true}),
    };
    const meshes: THREE.Object3D[] = [];
    for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, MATS[k]);
      m.castShadow = !['grass', 'sand', 'sea', 'wood'].includes(k); m.receiveShadow = true; m.frustumCulled = false; meshes.push(m); }
    const q = (t: THREE.Texture, p: V3, s: [number, number], r: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(PLANE, lookToon({map: t})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); m.receiveShadow = true; meshes.push(m); };
    q(card('beachsign', 768, 280, (g, w, h) => { g.fillStyle = '#c8a46a'; g.fillRect(0, 0, w, h); g.fillStyle = INK; fit(g, 'LUBANG ISLAND', w - 60, 110); g.fillText('LUBANG ISLAND', w / 2, h / 2 - 34); g.fillStyle = '#7a2f1c'; g.font = `900 70px ${FONT}`; g.fillText('PHILIPPINES', w / 2, h / 2 + 66); }),
      [BEACH_SIGN[0], 1.45, BEACH_SIGN[2] + 0.095], [1.42, 0.5]);
    q(card('shopsign', 1024, 220, (g, w, h) => { g.fillStyle = '#2f4f3a'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = '#f2e3c0'; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#f2e3c0'; fit(g, 'TANIGUCHI BOOKS  ·  TOKYO', w - 80, 96); g.fillText('TANIGUCHI BOOKS  ·  TOKYO', w / 2, h / 2 + 4); }),
      [(SHOP.x0 + SHOP.x1) / 2 + 0.5, 3.05, -0.08], [4.4, 0.95]);
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(190, 190, 150, 48, 1, true), new THREE.MeshBasicMaterial({map: skyTex(tod === 'golden' ? 'golden' : 'day'), side: THREE.BackSide, fog: false})); sky.position.set(0, 55, 10); meshes.push(sky);
    (sky.material as THREE.MeshBasicMaterial).map!.repeat.set(2, 1); (sky.material as THREE.MeshBasicMaterial).map!.wrapS = THREE.RepeatWrapping;
    const cap = new THREE.Mesh(new THREE.CircleGeometry(190, 32), new THREE.MeshBasicMaterial({color: tod === 'golden' ? '#3f52b0' : '#2f78d0', side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(0, 130, 10); meshes.push(cap);
    return meshes;
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props ----------------
export type Rifle = {p: V3; r: V3};
export type LubangFx = {
  rifles?: Rifle[];                       // Arisaka rifles placed in the world (slung on backs / leaning / laid down)
  leaf?: number; leafAt?: V3;             // leaflets falling 0..1 around a point
  held?: V3; heldK?: number; torn?: number;   // the leaflet in Onoda's hand (pop 0..1), torn in two 0..1
  order?: number; orderAt?: V3; orderTxt?: 'stay' | 'end';   // the order paper
  news?: number; newsAt?: V3;             // 1945 newspaper board
  year?: string;                          // year on the tally-tree plank
  graves?: number;                        // two helmets on sticks
  fire?: number; sfire?: number;          // camp fire / Suzuki's campfire flicker on
  food?: number;                          // bananas + coconuts by the hut
  ycard?: number; ycardAt?: V3; ycardTxt?: string;   // a big year card popping in the set (1944 / 1974)
};
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, side: THREE.DoubleSide}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const em = (c: string) => { let m = MAT.get('e' + c); if (!m) { m = new THREE.MeshBasicMaterial({color: c}); MAT.set('e' + c, m); } return m; };
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3; sc?: number}> = ({m, p, s, r = [0, 0, 0], sc = 1}) => sc <= 0.001 ? null : <mesh geometry={PLANE} material={m} position={p} rotation={r} scale={[s[0] * sc, s[1] * sc, 1]} />;
const Bx: React.FC<{c: string; p: V3; s: V3; r?: V3}> = ({c, p, s, r = [0, 0, 0]}) => <mesh geometry={BOX} material={cm(c)} position={p} scale={s} rotation={r} castShadow receiveShadow />;

/** Arisaka-style rifle, 1.28 m long along local +x, centred */
const RifleM: React.FC<Rifle> = ({p, r}) => (<group position={p} rotation={r}>
  <Bx c={'#7a4a2a'} p={[-0.28, 0, 0]} s={[0.72, 0.075, 0.05]} />
  <Bx c={'#6a3e22'} p={[-0.58, -0.04, 0]} s={[0.14, 0.14, 0.05]} r={[0, 0, 0.2]} />
  <mesh geometry={CYL} material={cm('#2e2c30')} position={[0.3, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.016, 0.66, 0.016]} />
  <Bx c={'#3a3840'} p={[-0.02, 0.05, 0]} s={[0.12, 0.03, 0.035]} />
  <Bx c={'#8a7a5a'} p={[-0.1, -0.02, 0.028]} s={[0.9, 0.012, 0.006]} />
</group>);
const Flames: React.FC<{p: V3; f: number; k?: number}> = ({p, f, k = 1}) => (<group position={p} scale={k}>
  {[0, 1, 2, 3].map((i) => { const s = 0.85 + 0.15 * Math.sin(f * 0.7 + i * 1.7); return <mesh key={i} geometry={CONE} material={em(['#ff9a2a', '#ffcf4a', '#ff6a1a', '#ffe08a'][i])}
    position={[Math.cos(i * 1.6) * 0.1, 0.22 * s + (i === 3 ? 0.05 : 0), Math.sin(i * 1.6) * 0.1]} scale={[0.13 - i * 0.02, 0.42 * s - i * 0.05, 0.13 - i * 0.02]} />; })}
  <pointLight position={[0, 0.5, 0]} intensity={3 + Math.sin(f * 0.9) * 0.6} distance={4} decay={1.6} color={'#ffb060'} />
</group>);

const LEAFLET = () => paperTex('leaflet', 'WAR OVER!', ['WAR KHATM', 'GHAR LAUT AAO', '1945'], {bg: '#f6f0e0', titleCol: '#b2391f'});
export const LubangProps: React.FC<{fx: LubangFx; f: number}> = ({fx, f}) => {
  const T = (k: keyof LubangFx) => (fx[k] as number | undefined) ?? 0;
  return (<>
    {(fx.rifles ?? []).map((r, i) => <RifleM key={i} {...r} />)}
    {/* year plank nailed to the tally tree (cache key = the year) */}
    {fx.year && <Q m={tm(card('year:' + fx.year, 384, 200, (g, w, h) => { g.fillStyle = '#c8a46a'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8);
      g.strokeStyle = 'rgba(36,23,38,.45)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(26 + i * 14, 24); g.lineTo(26 + i * 14 + (i % 5 === 4 ? -40 : 0), 58); g.stroke(); }
      g.fillStyle = INK; fit(g, fx.year!, w - 40, 110); g.fillText(fx.year!, w / 2, h / 2 + 28); }), 'year:' + fx.year)} p={[TALLY[0], 1.55, TALLY[2] + 0.26]} s={[0.78, 0.41]} />}
    {/* food by the hut */}
    {T('food') > 0 && <group position={[FOOD[0], 0, FOOD[2]]} scale={pop(T('food'))}>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={CYL} material={cm('#f2c23a')} position={[i * 0.07 - 0.14, 0.09, 0]} rotation={[0.3, 0, 0.5 + i * 0.06]} scale={[0.035, 0.22, 0.035]} />)}
      {[0, 1, 2].map((i) => <mesh key={'c' + i} geometry={SPH} material={cm('#6a4a2a')} position={[0.35 + i * 0.2, 0.1, 0.1 - (i % 2) * 0.12]} scale={0.1} />)}
    </group>}
    {/* fires */}
    {T('fire') > 0 && <Flames p={[PIT[0], 0.02, PIT[2]]} f={f} />}
    {T('sfire') > 0 && <Flames p={[SFIRE[0], 0.02, SFIRE[2]]} f={f} k={0.9} />}
    {/* graves: two helmets on sticks */}
    {T('graves') > 0 && [0, 1].map((i) => <group key={i} position={[GRAVES[0] + (i - 0.5) * 1.1, 0, GRAVES[2]]} scale={pop(cl(T('graves') * 1.6 - i * 0.6))}>
      <mesh geometry={CYL} material={cm('#6a4a2a')} position={[0, 0.45, 0]} scale={[0.03, 0.9, 0.03]} />
      <mesh geometry={SPH} material={cm('#6e6a3a')} position={[0, 0.88, 0]} scale={[0.17, 0.12, 0.19]} />
      <Bx c={'#a08a5a'} p={[0, 0.03, 0.25]} s={[0.5, 0.06, 0.9]} />
    </group>)}
    {/* leaflets: 22 papers falling from the sky around leafAt, landing flat */}
    {T('leaf') > 0 && fx.leafAt && Array.from({length: 40}, (_, i) => {
      const rnd = R(i * 97 + 13), dx = (rnd() - 0.5) * 4.4, dz = (rnd() - 0.5) * 2.4 + 0.9, d = rnd() * 0.45, u = cl((T('leaf') - d) / 0.55);
      if (u <= 0) return null; const y = 0.015 + (1 - u) * (3.6 + rnd() * 1.6), land = u >= 1, sw = Math.sin(f * 0.12 + i) * (land ? 0 : 0.35);
      return <Q key={i} m={tm(LEAFLET(), 'leaflet')} p={[fx.leafAt![0] + dx + sw, y + i * 0.0006, fx.leafAt![2] + dz]} s={[0.32, 0.4]}
        r={land ? [-Math.PI / 2, 0, rnd() * 3] : [Math.sin(f * 0.2 + i) * 0.8, f * 0.05 + i, Math.cos(f * 0.17 + i) * 0.6]} />;
    })}
    {/* the leaflet in his hand, then torn */}
    {T('heldK') > 0 && fx.held && (T('torn') < 0.01
      ? <Q m={tm(LEAFLET(), 'leaflet')} p={fx.held} s={[0.36, 0.45]} sc={pop(T('heldK'))} />
      : [-1, 1].map((e) => <group key={e} position={[fx.held![0] + e * 0.12 * T('torn'), fx.held![1] - 0.25 * T('torn') * T('torn'), fx.held![2]]} rotation={[0, 0, e * 0.5 * T('torn')]}>
          <mesh geometry={PLANE} material={tm(LEAFLET(), 'leaflet')} position={[e * 0.09, 0, 0]} scale={[0.18, 0.45, 1]} />
        </group>))}
    {/* the order paper */}
    {T('order') > 0 && fx.orderAt && <Q m={tm(fx.orderTxt === 'end'
      ? paperTex('order-end', 'ORDER', ['LT. HIROO ONODA', 'MISSION KHATM', 'GHAR LAUT AAO'], {bg: '#f4ecd6', stamp: '1974'})
      : paperTex('order-stay', 'ORDER', ['SURRENDER NAHI', 'JAAN NAHI DENI', 'HUM WAPAS AAYENGE'], {bg: '#f4ecd6', stamp: '1944'}), 'order-' + (fx.orderTxt ?? 'stay'))}
      p={fx.orderAt} s={[0.52, 0.65]} sc={pop(T('order'))} />}
    {/* year card */}
    {T('ycard') > 0 && fx.ycardAt && fx.ycardTxt && <Q m={tm(card('ycard:' + fx.ycardTxt, 640, 360, (g, w, h) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = '#b2391f'; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = INK; fit(g, fx.ycardTxt!, w - 90, 200); g.fillText(fx.ycardTxt!, w / 2, h / 2 + 10); }), 'ycard:' + fx.ycardTxt)} p={fx.ycardAt} s={[1.6, 0.9]} sc={pop(T('ycard'))} />}
    {/* 1945 newspaper board */}
    {T('news') > 0 && fx.newsAt && <Q m={tm(card('news45', 768, 960, (g, w, h) => { g.fillStyle = '#efe8d8'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = INK; fit(g, 'THE DAILY NEWS', w - 80, 70); g.fillText('THE DAILY NEWS', w / 2, 70); g.fillRect(40, 120, w - 80, 6); g.font = `900 44px ${FONT}`; g.fillText('15 AUGUST 1945', w / 2, 170);
      g.fillStyle = '#b2391f'; fit(g, 'WAR OVER!', w - 70, 200); g.fillText('WAR OVER!', w / 2, 330); g.fillStyle = INK; fit(g, 'JAPAN NE SURRENDER KIYA', w - 80, 60); g.fillText('JAPAN NE SURRENDER KIYA', w / 2, 470);
      g.fillStyle = 'rgba(36,23,38,.25)'; for (let y = 540; y < h - 50; y += 36) { g.fillRect(40, y, w / 2 - 60, 14); g.fillRect(w / 2 + 20, y, w / 2 - 60, 14); } }), 'news45')}
      p={fx.newsAt} s={[1.5, 1.88]} sc={pop(T('news'))} />}
  </>);
};
