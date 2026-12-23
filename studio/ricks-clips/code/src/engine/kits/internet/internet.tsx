// Internet-band kit (engine v3): a bedroom, a phone on a table (screen inserts), an Indian market street (chai stall with a QR
// stand, an ATM booth, shops, a billboard, a taxi and a delivery scooter), an office, an airport check-in hall, a hospital room,
// an evening park, a rooftop, and space (the Earth with its internet links + a GPS satellite). Same language as the other kits:
// flat toon solids with vertex colours, painted canvas textures, dark ink. Layout = internetData.ts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon, type Tod} from '../../look/look';
import {TABLE, TABLE_H, PHONE_T, PHONE_W, PHONE_L, HOME, BED, SIDE_TABLE, ROUTER, HOME_WIN, PAVE, ROAD_Z1, STREET, CHAI, COUNTER, QR, ATM, ATM_MACHINE,
  SHOPS, BILLBOARD, SCOOTER, TAXI, OFFICE, DESKS, DESK_H, OFFICE_TV, AIR, DEP_BOARD, CHECKIN, SEATS_Z, HOSP, HBED, HDESK, MONITOR, PARK, SWING, SLIDE, BENCH,
  ROOF, TANK, DADI_CHAIR, CHARPAI, SPACE, EARTH, EARTH_R, type V3} from './internetData';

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
  speck(g, 512, 512, 1400, 0.16, rnd, 1.4); speck(g, 512, 512, 300, 0.2, rnd, 1.2, '255,255,255'); return tex(c, true); }
function paintTiles(seed: number, grout = 'rgba(60,50,60,.28)', n = 4) { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(seed); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.05})`; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = grout; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  speck(g, 512, 512, 300, 0.08, rnd, 1.5); return tex(c, true); }
function paintGrass() { const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '60,110,40' : '160,200,90'},${0.08 + rnd() * 0.1})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(40,80,30,.35)'; g.lineWidth = 2; for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 5 - rnd() * 8); g.stroke(); }
  return tex(c, true); }
function paintWood() { const c = cv(512, 256), g = c.getContext('2d')!, rnd = R(21); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(90,50,20,${0.08 + rnd() * 0.14})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); const y = rnd() * 256; g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 5); g.stroke(); }
  return tex(c, true); }
function paintSky() {   // open city sky: soft clouds, a band of far towers
  const c = cv(2048, 512), g = c.getContext('2d')!, rnd = R(5), gr = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#2f6fd0'], [0.4, '#5f9ae2'], [0.72, '#a9cdf0'], [0.88, '#d8e8f6'], [1, '#e8ecee']].forEach(([s, col]) => gr.addColorStop(s as number, col as string)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 20; i++) { const x = rnd() * 2048, y = 40 + rnd() * 200, s = 0.6 + rnd() * 1.3; g.fillStyle = 'rgba(255,255,255,.96)';
    for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x + j * 34 * s, y - Math.sin(j / 5 * Math.PI) * 18 * s, 44 * s, 26 * s, 0, 0, 7); g.fill(); } }
  for (let x = 0; x < 2048; x += 14 + rnd() * 30) { const h = 20 + rnd() * 70, w = 16 + rnd() * 30; g.fillStyle = `rgba(${110 + rnd() * 30},${135 + rnd() * 30},${160 + rnd() * 20},.75)`; g.fillRect(x, 512 - 30 - h, w, h + 30); }
  return tex(c, true);
}
function paintStars() { const c = cv(2048, 1024), g = c.getContext('2d')!, rnd = R(77); g.fillStyle = '#02030c'; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 2600; i++) { const r = rnd() < 0.04 ? 2.4 : 0.5 + rnd() * 1.1; g.fillStyle = `rgba(255,${235 + rnd() * 20},${210 + rnd() * 45},${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * 2048, rnd() * 1024, r, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { const x = rnd() * 2048, y = rnd() * 1024, r = g.createRadialGradient(x, y, 0, x, y, 260); r.addColorStop(0, 'rgba(90,70,160,.16)'); r.addColorStop(1, 'rgba(90,70,160,0)'); g.fillStyle = r; g.fillRect(x - 260, y - 260, 520, 520); }
  return tex(c, true); }
/** the Earth: deep ocean, stylised continents (India facing the camera at u = 0.5), cloud wisps */
function paintEarth() { const c = cv(2048, 1024), g = c.getContext('2d')!, rnd = R(13); g.fillStyle = '#1f5fb0'; g.fillRect(0, 0, 2048, 1024);
  const land = '#4f9a4a', land2 = '#8ab05a', sand = '#c8b070';
  const blob = (pts: [number, number][], col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; g.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); } g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(20,40,30,.5)'; g.stroke(); };
  // India (centre u .5 -> x 1024, lat 20N -> y ~400): a downward triangle
  blob([[920, 300], [1010, 270], [1110, 300], [1150, 360], [1100, 420], [1050, 500], [1020, 560], [995, 500], [950, 420], [900, 360]], land);
  blob([[1020, 560], [1035, 580], [1028, 600], [1015, 585]], land);   // Sri Lanka
  // Asia / Middle East / Africa / Europe / SE Asia / Australia
  blob([[700, 160], [900, 120], [1150, 110], [1420, 150], [1560, 220], [1500, 300], [1380, 330], [1250, 320], [1150, 300], [1010, 270], [900, 290], [800, 280], [720, 240]], land2);
  blob([[700, 300], [820, 290], [900, 340], [860, 420], [780, 400], [720, 360]], sand);
  blob([[560, 330], [700, 320], [760, 420], [740, 560], [690, 700], [620, 740], [570, 640], [530, 480], [500, 380]], land);
  blob([[560, 150], [700, 140], [720, 230], [640, 270], [560, 240]], land2);
  blob([[1240, 360], [1330, 380], [1380, 450], [1320, 480], [1260, 430]], land);
  blob([[1420, 600], [1560, 580], [1620, 650], [1580, 730], [1460, 730], [1410, 670]], sand);
  blob([[0, 200], [180, 160], [300, 260], [220, 380], [120, 360], [0, 300]], land2);       // Americas wrap at the back
  blob([[1850, 180], [2048, 160], [2048, 320], [1950, 360], [1860, 280]], land2);
  blob([[160, 480], [260, 470], [280, 600], [220, 760], [170, 700]], land);
  g.fillStyle = '#eef4fa'; g.fillRect(0, 0, 2048, 50); g.fillRect(0, 980, 2048, 44);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.35})`; g.beginPath(); g.ellipse(rnd() * 2048, 80 + rnd() * 860, 40 + rnd() * 120, 8 + rnd() * 16, rnd() * 0.4, 0, 7); g.fill(); }
  return tex(c); }
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number, w = 900) => { let s = size; g.font = `${w} ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `${w} ${s}px ${FONT}`; } return s; };
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, maxW: number, size: number, col: string) => { g.fillStyle = col; fit(g, t, maxW, size); g.fillText(t, x, y); };
const signTex = (t: string, bg: string, fg: string) => card(`sign:${t}:${bg}`, 1024, 192, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8); txt(g, t, w / 2, h / 2 + 6, w - 90, 112, fg); });
const windowsTex = (seed: number) => card('win' + seed, 512, 512, (g, w, h) => { const rnd = R(seed); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const x = 40 + k * 160, y = 50 + r * 160; g.fillStyle = INK; g.fillRect(x - 6, y - 6, 112, 102);
    g.fillStyle = rnd() < 0.3 ? '#f6d890' : '#7a9ab8'; g.fillRect(x, y, 100, 90); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 6, y + 6, 26, 78); g.fillStyle = '#5a4a42'; g.fillRect(x - 10, y + 92, 120, 10); }
  });
// ---- screens (each state its own cached texture) ----
export type ScreenK = 'off' | 'nonet' | 'chat' | 'upi' | 'map' | 'call' | 'status' | 'back' | 'home';
const wifi = (g: CanvasRenderingContext2D, x: number, y: number, s: number, col: string, slash: boolean) => {
  g.strokeStyle = col; g.lineCap = 'round'; for (let i = 1; i <= 3; i++) { g.lineWidth = s * 0.12; g.beginPath(); g.arc(x, y, s * i * 0.32, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.arc(x, y, s * 0.1, 0, 7); g.fill();
  if (slash) { g.strokeStyle = '#e8483a'; g.lineWidth = s * 0.13; g.beginPath(); g.moveTo(x - s * 0.95, y - s * 1.05); g.lineTo(x + s * 0.95, y + s * 0.25); g.stroke(); } };
const bars = (g: CanvasRenderingContext2D, x: number, y: number, col: string) => { g.fillStyle = col; for (let i = 0; i < 4; i++) g.fillRect(x + i * 14, y - 8 - i * 7, 9, 8 + i * 7); };
const smiley = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.fillStyle = '#f6c21a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = r * 0.12; g.strokeStyle = INK; g.stroke();
  g.lineWidth = r * 0.14; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.2, r * 0.18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(x + r * 0.35, y - r * 0.2, r * 0.18, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.fillStyle = '#8a2a2a'; g.beginPath(); g.arc(x, y + r * 0.12, r * 0.5, 0, Math.PI); g.fill(); g.fillStyle = '#4ab8f0'; g.beginPath(); g.ellipse(x - r * 0.75, y + r * 0.05, r * 0.12, r * 0.2, 0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + r * 0.75, y + r * 0.05, r * 0.12, r * 0.2, -0.3, 0, 7); g.fill(); };
export const phoneScreen = (k: ScreenK) => card('screen:' + k, 360, 744, (g, w, h) => {
  const top = (dark = false) => { g.fillStyle = dark ? '#10141c' : '#f4f6f8'; g.fillRect(0, 0, w, 44); const c = dark ? '#e8eef4' : '#1a2230'; txt(g, '8:00', 44, 23, 70, 24, c); bars(g, 250, 32, c);
    if (k === 'back') wifi(g, 330, 34, 26, c, false); };
  if (k === 'off') { g.fillStyle = '#0a0c12'; g.fillRect(0, 0, w, h); return; }
  if (k === 'home') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a6ad0'); gr.addColorStop(1, '#8a4ac0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); top(true);
    txt(g, '8:00', w / 2, 170, w - 60, 110, '#ffffff'); return; }
  if (k === 'nonet' || k === 'back') { g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h); top();
    if (k === 'nonet') { wifi(g, w / 2, 330, 150, '#5a6474', true); txt(g, 'No internet', w / 2, 420, w - 50, 46, '#1a2230'); txt(g, 'connection', w / 2, 470, w - 50, 40, '#1a2230');
      g.fillStyle = '#2a6ad0'; g.beginPath(); g.roundRect(80, 560, 200, 66, 33); g.fill(); txt(g, 'TRY AGAIN', w / 2, 594, 170, 30, '#ffffff'); }
    else { wifi(g, w / 2, 300, 150, '#2f9a5a', false); txt(g, 'Connected', w / 2, 380, w - 50, 46, '#1a2230');
      for (let i = 0; i < 4; i++) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(24, 430 + i * 70, w - 48, 58, 12); g.fill(); g.fillStyle = ['#e8483a', '#2f9a5a', '#2a6ad0', '#f2a020'][i]; g.beginPath(); g.arc(56, 459 + i * 70, 16, 0, 7); g.fill();
        g.fillStyle = '#c8ccd4'; g.fillRect(84, 448 + i * 70, 180, 10); g.fillRect(84, 466 + i * 70, 120, 8); }
      g.fillStyle = '#e8483a'; g.beginPath(); g.roundRect(240, 404, 96, 44, 22); g.fill(); txt(g, '99+', 288, 427, 80, 28, '#ffffff'); }
    return; }
  if (k === 'chat') { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f8a6a'; g.fillRect(0, 0, w, 130); top(true);
    txt(g, 'Connecting...', w / 2, 92, w - 60, 40, '#ffffff');
    for (let i = 0; i < 5; i++) { const me = i % 2 === 1, y = 180 + i * 100, x0 = me ? 110 : 20; g.fillStyle = me ? '#d8f6c8' : '#ffffff'; g.beginPath(); g.roundRect(x0, y, 230, 72, 14); g.fill();
      g.fillStyle = '#b8bcc4'; g.fillRect(x0 + 18, y + 20, 160, 10); g.fillRect(x0 + 18, y + 40, 110, 10);
      g.strokeStyle = '#8a9098'; g.lineWidth = 4; g.beginPath(); g.arc(x0 + 206, y + 52, 10, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x0 + 206, y + 52); g.lineTo(x0 + 206, y + 45); g.moveTo(x0 + 206, y + 52); g.lineTo(x0 + 212, y + 52); g.stroke(); }
    return; }
  if (k === 'upi') { g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h); top(); txt(g, 'Paying CHAI POINT', w / 2, 110, w - 50, 30, '#5a6474'); txt(g, '\u20B9 10', w / 2, 175, w - 80, 70, '#1a2230');
    g.fillStyle = '#e8483a'; g.beginPath(); g.arc(w / 2, 350, 92, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w / 2 - 38, 312); g.lineTo(w / 2 + 38, 388); g.moveTo(w / 2 + 38, 312); g.lineTo(w / 2 - 38, 388); g.stroke();
    txt(g, 'PAYMENT', w / 2, 498, w - 60, 52, '#e8483a'); txt(g, 'FAILED', w / 2, 556, w - 60, 52, '#e8483a'); txt(g, 'Server not reachable', w / 2, 630, w - 60, 26, '#5a6474'); return; }
  if (k === 'map') { g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, w, h); const rnd = R(4);
    g.fillStyle = '#c8e0b0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(rnd() * w, 100 + rnd() * 600, 40 + rnd() * 50, 30 + rnd() * 40, 0, 0, 7); g.fill(); }
    g.fillStyle = '#a8d0f0'; g.beginPath(); g.moveTo(0, 520); g.bezierCurveTo(120, 480, 200, 600, 360, 560); g.lineTo(360, 610); g.bezierCurveTo(200, 650, 120, 530, 0, 570); g.fill();
    g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const [a, b, c, d, lw] of [[0, 200, 360, 260, 22], [120, 0, 160, 744, 20], [0, 420, 360, 380, 16], [260, 0, 300, 744, 14], [0, 650, 360, 700, 14]] as number[][]) { g.lineWidth = lw; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    g.strokeStyle = '#2a6ad0'; g.lineWidth = 12; g.beginPath(); g.moveTo(140, 640); g.lineTo(150, 418); g.lineTo(282, 392); g.lineTo(272, 210); g.stroke();
    g.fillStyle = '#e8483a'; g.beginPath(); g.arc(272, 190, 22, Math.PI, 0); g.lineTo(272, 236); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(272, 190, 8, 0, 7); g.fill();
    g.fillStyle = 'rgba(42,106,208,.25)'; g.beginPath(); g.arc(140, 640, 40, 0, 7); g.fill(); g.fillStyle = '#2a6ad0'; g.beginPath(); g.arc(140, 640, 16, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#10141c'; g.fillRect(0, 0, w, 44); txt(g, '8:00', 44, 23, 70, 24, '#e8eef4'); bars(g, 250, 32, '#e8eef4');
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(20, 60, w - 40, 70, 14); g.fill(); txt(g, 'OFFLINE MAP', w / 2, 96, w - 90, 32, '#2f9a5a'); return; }
  if (k === 'call') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a3a4a'); gr.addColorStop(1, '#0e1c26'); g.fillStyle = gr; g.fillRect(0, 0, w, h); top(true);
    g.fillStyle = '#e8b030'; g.beginPath(); g.arc(w / 2, 250, 80, 0, 7); g.fill(); txt(g, 'M', w / 2, 255, 120, 90, '#ffffff');
    txt(g, 'MAA', w / 2, 390, w - 60, 54, '#ffffff'); txt(g, 'Calling...', w / 2, 446, w - 60, 30, '#a8c0cc');
    g.fillStyle = '#e8483a'; g.beginPath(); g.arc(w / 2, 640, 44, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, 652, 24, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
  // status
  g.fillStyle = '#7a3ac8'; g.fillRect(0, 0, w, h); top(true);
  txt(g, 'Kal internet', w / 2, 230, w - 50, 44, '#ffffff'); txt(g, 'band tha...', w / 2, 284, w - 50, 44, '#ffffff'); txt(g, 'bada maza', w / 2, 360, w - 50, 50, '#f6d21a'); txt(g, 'aaya!', w / 2, 418, w - 50, 50, '#f6d21a');
  smiley(g, w / 2, 530, 52); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(100, 640, 160, 60, 30); g.fill(); txt(g, 'POST', w / 2, 671, 130, 30, '#7a3ac8');
});
const atmScreen = (off: boolean) => card('atm:' + off, 320, 240, (g, w, h) => { g.fillStyle = off ? '#1a2a5a' : '#2a6ad0'; g.fillRect(0, 0, w, h);
  if (off) { txt(g, 'SORRY!', w / 2, 70, w - 40, 44, '#f6d21a'); txt(g, 'OUT OF', w / 2, 130, w - 40, 40, '#ffffff'); txt(g, 'SERVICE', w / 2, 180, w - 40, 40, '#ffffff'); }
  else { txt(g, 'WELCOME', w / 2, 90, w - 40, 46, '#ffffff'); txt(g, 'Insert card', w / 2, 160, w - 60, 30, '#d8e8ff'); } });
const monitorTex = () => card('mon', 320, 200, (g, w, h) => { g.fillStyle = '#e8ecf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a4a8a'; g.fillRect(0, 0, w, 22);
  g.fillStyle = '#8aa0c0'; g.beginPath(); g.arc(130, 92, 30, Math.PI, 0); g.arc(170, 82, 36, Math.PI, 0); g.arc(206, 98, 24, Math.PI * 1.3, Math.PI * 0.5); g.lineTo(120, 122); g.arc(118, 104, 18, Math.PI * 0.5, Math.PI * 1.5); g.fill();
  g.strokeStyle = '#e8483a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(148, 76); g.lineTo(186, 112); g.moveTo(186, 76); g.lineTo(148, 112); g.stroke();
  txt(g, "Can't connect", w / 2, 160, w - 40, 26, '#1a2230'); });
const tvTex = () => card('tv', 640, 360, (g, w, h) => { g.fillStyle = '#1a1e28'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const x = 20 + (i % 2) * 310, y = 20 + Math.floor(i / 2) * 140; g.fillStyle = ['#4a6a8a', '#6a5a7a', '#5a7a6a', '#7a6a4a'][i]; g.fillRect(x, y, 290, 125);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x + 145, y + 52, 26, 0, 7); g.fill(); g.fillRect(x + 105, y + 82, 80, 40); }
  g.fillStyle = 'rgba(10,12,20,.72)'; g.fillRect(0, 300, w, 60); txt(g, 'Reconnecting...', w / 2, 330, w - 80, 34, '#ffffff'); });
const depTex = () => card('dep', 1400, 520, (g, w, h) => { g.fillStyle = '#121620'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6d21a'; g.textAlign = 'left';
  g.font = `900 46px ${FONT}`; g.fillText('DEPARTURES', 40, 52); g.fillStyle = '#8a92a0'; g.font = `900 30px ${FONT}`; ['FLIGHT', 'TO', 'TIME', 'STATUS'].forEach((t, i) => g.fillText(t, [40, 300, 760, 1010][i], 118));
  const rows = [['XQ 101', 'MUMBAI', '08:40'], ['ZR 220', 'DELHI', '09:05'], ['KN 318', 'DUBAI', '09:30'], ['PL 442', 'KOLKATA', '09:55'], ['XQ 517', 'CHENNAI', '10:20']];
  rows.forEach((r, i) => { const y = 180 + i * 70; g.fillStyle = '#e8eef4'; g.font = `900 40px ${FONT}`; g.fillText(r[0], 40, y); g.fillText(r[1], 300, y); g.fillText(r[2], 760, y);
    g.fillStyle = '#e8483a'; g.fillText('DELAYED', 1010, y); }); g.textAlign = 'center'; });
const sysDown = () => card('sysdown', 320, 200, (g, w, h) => { g.fillStyle = '#1a3a8a'; g.fillRect(0, 0, w, h); txt(g, 'SYSTEM', w / 2, 72, w - 40, 46, '#ffffff'); txt(g, 'DOWN', w / 2, 128, w - 40, 46, '#f6d21a'); });
const recTex = () => card('rec', 320, 200, (g, w, h) => { g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f8a6a'; g.fillRect(0, 0, w, 30); txt(g, 'PATIENT RECORDS', w / 2, 16, w - 40, 18, '#ffffff');
  txt(g, 'OFFLINE', w / 2, 100, w - 60, 50, '#e8483a'); txt(g, 'Server not reachable', w / 2, 152, w - 60, 20, '#5a6474'); });
const vitalTex = () => card('vital', 256, 192, (g, w, h) => { g.fillStyle = '#0a1410'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3ae07a'; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x <= w; x += 4) { const p = (x % 80) / 80, y = p > 0.4 && p < 0.47 ? 40 : p > 0.47 && p < 0.52 ? 140 : 96 + Math.sin(x * 0.2) * 3; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  g.textAlign = 'right'; txt(g, '72', w - 20, 30, 80, 34, '#3ae07a'); g.textAlign = 'center'; });
const qrTex = () => card('qr', 256, 320, (g, w, h) => { const rnd = R(8); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a6ad0'; g.fillRect(0, 0, w, 56); txt(g, 'SCAN & PAY', w / 2, 30, w - 30, 30, '#ffffff');
  g.fillStyle = INK; for (let i = 0; i < 17; i++) for (let j = 0; j < 17; j++) if (rnd() < 0.5) g.fillRect(34 + i * 11, 78 + j * 11, 11, 11);
  for (const [x, y] of [[34, 78], [167, 78], [34, 211]]) { g.fillRect(x, y, 55, 55); g.fillStyle = '#ffffff'; g.fillRect(x + 9, y + 9, 37, 37); g.fillStyle = INK; g.fillRect(x + 18, y + 18, 19, 19); }
  txt(g, 'CHAI POINT', w / 2, 296, w - 30, 26, INK); });
const billTex = (k: 'ad' | 'loss') => card('bill:' + k, 1040, 560, (g, w, h) => {
  if (k === 'ad') { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#e8483a'); gr.addColorStop(1, '#f2a020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    txt(g, 'SUPER FAST', w / 2, 170, w - 120, 130, '#ffffff'); txt(g, 'INTERNET', w / 2, 320, w - 120, 150, '#fff3c0'); txt(g, '5G PLANS', w / 2, 460, w - 300, 80, INK); }
  else { g.fillStyle = '#10141c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let x = 80; x < w; x += 80) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, h - 30); g.stroke(); }
    txt(g, 'DUNIYA KA NUKSAAN', w / 2, 70, w - 100, 70, '#ffffff');
    g.strokeStyle = '#e8483a'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); const P = [[60, 160], [180, 190], [280, 170], [380, 260], [480, 240], [580, 330], [700, 320], [820, 430], [940, 500]];
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.fillStyle = '#e8483a'; g.beginPath(); g.moveTo(985, 530); g.lineTo(900, 520); g.lineTo(960, 455); g.fill();
    txt(g, '$ ARBON', 300, 440, 440, 110, '#f6d21a'); }
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14); });
const glowTex = () => card('glow', 128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const sheetTex = () => card('sheet', 256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,90,160,.35)'; g.lineWidth = 10; for (let x = -h; x < w; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); } });
const posterTex = () => card('poster', 256, 340, (g, w, h) => { g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2a020'; g.beginPath(); g.arc(w / 2, 140, 70, 0, 7); g.fill();
  g.fillStyle = '#1a2440'; g.beginPath(); g.moveTo(0, 260); g.lineTo(90, 190); g.lineTo(150, 230); g.lineTo(210, 170); g.lineTo(w, 220); g.lineTo(w, h); g.lineTo(0, h); g.fill(); txt(g, 'DREAM BIG', w / 2, 300, w - 30, 30, '#ffffff'); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); });
const clockTex = () => card('clock', 128, 128, (g, w) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 22); g.moveTo(64, 64); g.lineTo(34, 64); g.stroke(); g.fillStyle = '#e8483a'; g.beginPath(); g.arc(64, 64, 6, 0, 7); g.fill(); void w; });
const homeWinTex = () => card('homewin', 256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd0f6'); gr.addColorStop(1, '#f6e8c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,150,170,.7)'; g.fillRect(20, 150, 60, 106); g.fillRect(100, 120, 50, 136); g.fillRect(170, 170, 70, 86); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(200, 70, 26, 0, 7); g.fill();
  g.strokeStyle = '#f4f2ea'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
const planeView = () => card('planeview', 2048, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fa8e8'); gr.addColorStop(0.7, '#cfe2f4'); gr.addColorStop(0.7, '#8a9098'); gr.addColorStop(1, '#6a7078'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4f6f8'; g.beginPath(); g.ellipse(1100, 300, 520, 62, 0, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(980, 310); g.lineTo(1260, 310); g.lineTo(880, 440); g.lineTo(760, 440); g.closePath(); g.fillStyle = '#dfe4ea'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(620, 290); g.lineTo(520, 150); g.lineTo(600, 150); g.lineTo(720, 270); g.closePath(); g.fillStyle = '#2a6ad0'; g.fill(); g.stroke();
  g.fillStyle = '#2a3a5a'; for (let x = 760; x < 1500; x += 46) { g.beginPath(); g.ellipse(x, 290, 12, 15, 0, 0, 7); g.fill(); } g.fillStyle = '#2a6ad0'; g.fillRect(620, 316, 960, 14);
  for (let x = 0; x < w; x += 256) { g.strokeStyle = '#3a3f48'; g.lineWidth = 22; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });

// ---------------- geometry builder (merged by material, vertex colours) ----------------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 16, 12);
const TOR = new THREE.TorusGeometry(1, 0.12, 6, 24), CONE = new THREE.CylinderGeometry(0, 1, 1, 14);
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
const NOSHADE = ['road', 'tile', 'grass', 'noshade', 'pave'];
const MATS = () => ({col: lookToon({vertexColors: true}), noshade: lookToon({vertexColors: true}), road: lookToon({map: paintAsphalt(), vertexColors: true}),
  pave: lookToon({map: paintTiles(5, 'rgba(60,50,60,.3)', 6), vertexColors: true}), tile: lookToon({map: paintTiles(7, 'rgba(80,80,90,.22)', 4), vertexColors: true}),
  grass: lookToon({map: paintGrass(), vertexColors: true}), wood: lookToon({map: paintWood(), vertexColors: true})} as Record<string, THREE.Material>);
function meshesOf(b: Build, mats: Record<string, THREE.Material>) {
  const out: THREE.Object3D[] = [];
  for (const [k, list] of Object.entries(b.B)) { const geo = mergeGeometries(list.map((g) => { if (g.attributes.uv1) g.deleteAttribute('uv1'); return g; }))!; const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = !NOSHADE.includes(k); m.receiveShadow = true; m.frustumCulled = false; out.push(m); }
  return out;
}
function tree(b: Build, x: number, z: number, s: number, rnd: () => number) {
  b.add('col', CYL, '#5a3a26', [x, 1.3 * s, z], [0.16 * s, 2.6 * s, 0.16 * s]);
  const greens = ['#3f8a3a', '#4f9a42', '#2f7a36'];
  for (let i = 0; i < 3; i++) b.add('col', SPH, greens[i], [x + (rnd() - 0.5) * 1.4 * s, (2.8 + i * 0.7 + rnd() * 0.4) * s, z + (rnd() - 0.5) * 1.2 * s], [(1.5 - i * 0.25) * s, (1.15 - i * 0.15) * s, (1.4 - i * 0.2) * s]);
}
/** an open-front room: floor, back wall, left wall (+ optional right wall) */
function room(b: Build, x0: number, x1: number, z1: number, h: number, wall: string, floor: string, floorK = 'tile', right = false) {
  b.bb(floorK, floor, x0 - 0.25, x1 + 0.25, -0.08, 0, -0.25, z1, [2, 2]);
  b.bb('col', wall, x0, x1, 0, h, -0.25, 0); b.bb('col', wall, x0 - 0.25, x0, 0, h, 0, z1);
  if (right) b.bb('col', wall, x1, x1 + 0.25, 0, h, 0, z1);
  b.bb('col', '#f4f2ea', x0, x1, 0, 0.1, 0, 0.02); b.bb('col', '#f4f2ea', x0, x0 + 0.02, 0, 0.1, 0, z1);   // skirting
}
function chair(b: Build, x: number, z: number, col: string, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx: number, dz: number): [number, number] => [x + dx * c + dz * s, z - dx * s + dz * c];
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const [px, pz] = P(dx, dz); b.add('col', CYL, '#3a3a42', [px, 0.22, pz], [0.025, 0.44, 0.025]); }
  b.box('col', col, [x, 0.46, z], [0.48, 0.06, 0.48], [0, ry, 0]); const [bx, bz] = P(0, -0.22); b.box('col', col, [bx, 0.75, bz], [0.46, 0.5, 0.05], [0, ry, 0]);
}

// ---------------- static world ----------------
const SKYT = {t: null as THREE.Texture | null, s: null as THREE.Texture | null};
export const InternetWorld: React.FC<{tod?: Tod}> = ({tod = 'day'}) => {
  const out = useMemo(() => {
    const b = new Build(), rnd = R(17);
    // a big plain ground under everything (each zone lays its own floor on top)
    b.box('col', '#9a9a86', [80, -0.12, 0], [420, 0.1, 140]);
    // ===== phone table (inserts): wooden top, a glass of chai, a wall behind =====
    { const [x, , z] = TABLE; b.bb('wood', '#9a7a5c', x - 0.65, x + 0.65, TABLE_H - 0.05, TABLE_H, z - 0.4, z + 0.4, [1.2, 0.6]);
      for (const e of [-0.58, 0.58]) for (const f of [-0.33, 0.33]) b.bb('col', '#6a4024', x + e - 0.03, x + e + 0.03, 0, TABLE_H - 0.05, z + f - 0.03, z + f + 0.03);
      b.add('col', CYL, '#e8f0f4', [x + 0.32, TABLE_H + 0.05, z - 0.12], [0.035, 0.1, 0.035]); b.add('col', CYL, '#b8743a', [x + 0.32, TABLE_H + 0.04, z - 0.12], [0.032, 0.07, 0.032]);
      b.bb('col', '#d8c8a8', x - 4, x + 4, 0, 3, -1.0, -0.8); b.bb('tile', '#c8b89a', x - 4, x + 4, -0.08, 0, -1.0, 4, [1.5, 1.5]);
      b.bb('col', '#e8e4d8', x - 0.5, x - 0.18, TABLE_H, TABLE_H + 0.012, z - 0.02, z + 0.22); }
    // ===== bedroom =====
    { const {x0, x1, z1, h} = HOME; room(b, x0, x1, z1, h, '#e8c8a0', '#c8a888', 'wood');
      b.bb('col', '#d4b088', x0, x1, 2.2, h, -0.27, -0.24);
      const {x0: bx0, x1: bx1, z1: bz1, top} = BED; b.bb('col', '#7a4a2a', bx0, bx1, 0.0, 0.32, 0.05, bz1); b.bb('col', '#7a4a2a', bx0 - 0.06, bx0, 0, 1.1, 0.05, bz1);
      b.bb('col', '#f4f2ea', bx0, bx1, 0.32, top, 0.08, bz1 - 0.04); b.box('col', '#f6f6f0', [bx0 + 0.45, top + 0.08, 1.05], [0.5, 0.16, 0.75]);
      const [sx, , sz] = SIDE_TABLE; b.bb('wood', '#8a5a32', sx - 0.3, sx + 0.3, 0, 0.62, sz - 0.3, sz + 0.3, [0.6, 0.6]); b.bb('col', '#5a3a22', sx - 0.26, sx + 0.26, 0.2, 0.24, sz + 0.3, sz + 0.31);
      b.box('col', '#f4f4f0', [ROUTER[0], ROUTER[1] - 0.02, ROUTER[2]], [0.24, 0.05, 0.16]); for (const e of [-0.08, 0.08]) b.box('col', '#2a2a2e', [ROUTER[0] + e, ROUTER[1] + 0.08, ROUTER[2] - 0.05], [0.015, 0.18, 0.015]);
      b.add('col', CYL, '#e8d8a0', [sx - 0.14, 0.75, sz - 0.08], [0.06, 0.26, 0.06]); b.add('col', CONE, '#f6e8c0', [sx - 0.14, 0.98, sz - 0.08], [0.16, 0.22, 0.16]);
      b.bb('col', '#5a3a22', HOME_WIN[0] - 0.85, HOME_WIN[0] + 0.85, HOME_WIN[1] - 0.85, HOME_WIN[1] + 0.85, -0.04, 0.01);   // window frame (picture on top)
      b.bb('col', '#c84a4a', HOME_WIN[0] - 1.25, HOME_WIN[0] - 0.85, 0.6, 2.75, 0.0, 0.06); b.bb('col', '#c84a4a', HOME_WIN[0] + 0.85, HOME_WIN[0] + 1.25, 0.6, 2.75, 0.0, 0.06);   // curtains
      b.bb('col', '#6a7a9a', x1 - 2.4, x1 - 0.6, 0, 1.9, 0.02, 0.55); b.bb('col', '#5a6a8a', x1 - 1.52, x1 - 1.48, 0.1, 1.8, 0.55, 0.56);   // almirah
      b.bb('col', '#a8603a', x0 + 1.0, x0 + 2.6, 0.0, 0.03, 2.6, 4.2); }   // rug
    // ===== market street =====
    { const {x0, x1} = STREET, mx = (x0 + x1) / 2, L = x1 - x0;
      b.bb('pave', '#c8c0b0', x0 - 4, x1 + 4, -0.06, 0.08, -0.25, PAVE, [1.2, 1.2]); b.bb('col', '#8a8478', x0 - 4, x1 + 4, -0.06, 0.12, PAVE - 0.16, PAVE + 0.012);
      b.bb('road', '#4a4a52', x0 - 4, x1 + 4, -0.08, 0.0, PAVE, ROAD_Z1, [4, 4]);
      for (let x = x0; x < x1; x += 5) b.box('noshade', '#e8e8e0', [x + 1.25, 0.002, (PAVE + ROAD_Z1) / 2], [2.5, 0.006, 0.14]);
      b.bb('pave', '#c8c0b0', x0 - 4, x1 + 4, -0.06, 0.08, ROAD_Z1, ROAD_Z1 + 3, [1.2, 1.2]);
      // building row behind the shops: upper floors from 2.98 m (facade at z -0.02); the ground floor is the shop / stall / ATM fronts,
      // with a recessed back wall behind them (no face shares a plane with the shop walls)
      b.bb('col', '#cdbfa8', x0 - 4, x1 + 4, 0, 3.0, -0.62, -0.47);
      const cols = ['#e8c87a', '#c8d8e8', '#e8a888', '#b8d8b0', '#e8d8c0', '#d8b8d8'];
      for (let x = x0 - 4, i = 0; x < x1 + 4; x += 7, i++) { const hh = 6.5 + (i % 3) * 1.4; b.bb('col', cols[i % cols.length], x, x + 7, 2.98, hh, -6, -0.02); b.bb('col', '#8a7a6a', x - 0.05, x + 7.05, hh, hh + 0.25, -6.1, 0.15);
        for (const y of [3.6, 5.4]) if (y < hh - 0.8) { b.bb('col', '#6a5a4a', x + 0.8, x + 6.2, y - 0.08, y, 0, 0.7); b.bb('col', '#5a4a3a', x + 0.8, x + 6.2, y, y + 0.7, 0.64, 0.7); } }
      // chai stall: open front, back wall shelves, counter, stove + kettle, jars, a bench outside
      { const {x0: c0, x1: c1} = CHAI; b.bb('col', '#f2d080', c0, c1, 0, 3.0, -0.4, -0.02); b.bb('col', '#c8432a', c0 - 0.1, c1 + 0.1, 2.95, 3.15, -0.3, 1.9);   // awning slab
        for (const x of [c0, c1]) b.bb('col', '#8a5a32', x - 0.06, x + 0.06, 0, 2.95, 1.8, 1.9);
        const [kx, , kz] = COUNTER; b.bb('col', '#2f8a9a', kx - 1.6, kx + 1.6, 0, 0.75, kz - 0.3, kz + 0.3); b.bb('col', '#b8bcc4', kx - 1.65, kx + 1.65, 0.75, 0.8, kz - 0.33, kz + 0.33);
        b.add('col', CYL, '#2a2a2e', [kx - 1.15, 0.86, kz - 0.1], [0.16, 0.12, 0.16]); b.add('col', CYL, '#c8ccd4', [kx - 1.15, 1.00, kz - 0.1], [0.12, 0.18, 0.12]); b.add('col', CYL, '#c8ccd4', [kx - 1.01, 1.04, kz - 0.1], [0.022, 0.12, 0.022], [0, 0, -0.8]);
        for (let i = 0; i < 3; i++) { b.add('col', CYL, '#a8c8d8', [kx - 1.45 + i * 0.2, 0.89, kz + 0.16], [0.07, 0.18, 0.07]); b.add('col', CYL, ['#e0a93c', '#c8432a', '#e8d8a0'][i], [kx - 1.45 + i * 0.2, 0.87, kz + 0.16], [0.06, 0.11, 0.06]); }
        for (let i = 0; i < 5; i++) b.add('col', CYL, '#f4ecd8', [kx + 0.45 + i * 0.09, 0.84, kz + 0.14], [0.03, 0.08, 0.03]);
        for (const y of [1.6, 2.2]) { b.bb('col', '#6a4a32', c0 + 0.4, c1 - 0.4, y, y + 0.05, -0.03, 0.27); for (let i = 0; i < 9; i++) b.add('col', CYL, ['#c8432a', '#2a5f9a', '#e0a93c', '#2f8a4a'][i % 4], [c0 + 0.8 + i * 0.66, y + 0.16, 0.13], [0.09, 0.22, 0.09]); }
        b.bb('wood', '#8a5a32', c0 + 0.6, c0 + 2.6, 0.42, 0.48, 2.9, 3.3, [0.6, 0.6]); for (const e of [0.7, 2.5]) b.bb('col', '#5a3a22', c0 + e - 0.04, c0 + e + 0.04, 0, 0.42, 3.0, 3.2);
        b.bb('col', '#f4f4f0', QR[0] - 0.12, QR[0] + 0.12, QR[1], QR[1] + 0.02, QR[2] - 0.06, QR[2] + 0.06);
        b.box('col', '#2a2a32', [QR[0] - 0.5, QR[1] + 0.05, QR[2] + 0.05], [0.09, 0.05, 0.16]); }   // card machine
      // ATM booth: two side walls, roof, glass front (frame), the machine inside
      { const {x0: a0, x1: a1, d} = ATM; b.bb('col', '#e8eef4', a0, a0 + 0.1, 0, 2.8, 0, d); b.bb('col', '#e8eef4', a1 - 0.1, a1, 0, 2.8, 0, d); b.bb('col', '#2a5f9a', a0 - 0.05, a1 + 0.05, 2.8, 3.3, -0.1, d + 0.05);
        b.bb('col', '#e8eef4', a0, a1, 0, 2.8, -0.3, -0.02); for (const x of [a0 + 0.1, a1 - 0.1]) b.bb('col', '#8a9098', x - 0.04, x + 0.04, 0, 2.8, d - 0.06, d);
        b.bb('col', '#8a9098', a0, a1, 2.7, 2.8, d - 0.06, d); const [mx2, , mz] = ATM_MACHINE; b.bb('col', '#5a6270', mx2 - 0.4, mx2 + 0.4, 0, 1.6, mz - 0.4, mz + 0.35); b.bb('col', '#3a404a', mx2 - 0.42, mx2 + 0.42, 0.95, 1.05, mz + 0.3, mz + 0.5); }
      // shops with awnings + shutters
      for (const s of SHOPS) { b.bb('col', '#d8d4cc', s.x0, s.x1, 0, 3.0, -0.35, -0.02); b.bb('col', s.awn, s.x0 - 0.05, s.x1 + 0.05, 2.75, 2.9, -0.1, 1.2, undefined); b.box('col', s.awn, [(s.x0 + s.x1) / 2, 2.55, 1.15], [s.x1 - s.x0 + 0.1, 0.5, 0.06]);
        b.bb('col', '#7a8088', s.x0 + 0.4, s.x1 - 0.4, 0, 2.2, -0.04, 0.0); for (let y = 0.15; y < 2.2; y += 0.18) b.bb('col', '#5a6068', s.x0 + 0.4, s.x1 - 0.4, y, y + 0.02, 0.0, 0.01);
        b.bb('col', '#e8e4d8', s.x0 + 0.6, s.x1 - 0.6, 0, 0.9, 0.0, 0.5); for (let i = 0; i < 6; i++) b.box('col', ['#c8432a', '#2a5f9a', '#e0a93c', '#2f8a4a', '#8a4ac0', '#f4f2ea'][i], [s.x0 + 1.0 + i * (s.x1 - s.x0 - 2) / 5, 1.0, 0.25], [0.3, 0.2, 0.25]); }
      // billboard on two posts (panel faces +z), poles + wires, trees on the far pavement, parked bikes
      { const [x, y, z] = BILLBOARD; for (const e of [-1.8, 1.8]) b.bb('col', '#5a5a62', x + e - 0.1, x + e + 0.1, 0, y - 1.4, z - 0.15, z + 0.05); b.bb('col', '#3a3a42', x - 2.7, x + 2.7, y - 1.5, y + 1.5, z - 0.14, z - 0.04); }
      for (let x = x0 + 2; x < x1 + 2; x += 12) { b.add('col', CYL, '#6a6a72', [x, 3.8, PAVE - 0.4], [0.08, 7.6, 0.08]); b.box('col', '#5a5a62', [x, 7.3, PAVE - 0.4], [1.4, 0.08, 0.08]); }
      void mx; void L; }
    // ===== office =====
    { const {x0, x1, z1, h} = OFFICE; room(b, x0, x1, z1, h, '#dfe6ee', '#b8c0c8', 'tile');
      b.bb('col', '#8ab0d0', x0 + 1, x1 - 5, 1.2, 2.8, -0.27, -0.24); for (let x = x0 + 1; x <= x1 - 5; x += 2) b.bb('col', '#5a6270', x - 0.04, x + 0.04, 1.2, 2.8, -0.24, -0.2);
      b.bb('col', '#5a6270', x0 + 1, x1 - 5, 1.16, 1.22, -0.24, -0.16); b.bb('col', '#5a6270', x0 + 1, x1 - 5, 2.78, 2.84, -0.24, -0.2);
      for (const [x, , z] of DESKS) { b.bb('col', '#e8e4dc', x - 0.75, x + 0.75, DESK_H - 0.04, DESK_H, z - 0.375, z + 0.375); for (const e of [-0.7, 0.7]) b.bb('col', '#5a6270', x + e - 0.03, x + e + 0.03, 0, DESK_H - 0.04, z - 0.35, z + 0.35);
        b.bb('col', '#2a2e36', x - 0.32, x + 0.32, DESK_H + 0.12, DESK_H + 0.52, z - 0.22, z - 0.18); b.bb('col', '#2a2e36', x - 0.03, x + 0.03, DESK_H, DESK_H + 0.14, z - 0.24, z - 0.2);
        b.bb('col', '#3a3e46', x - 0.22, x + 0.22, DESK_H, DESK_H + 0.02, z - 0.05, z + 0.1); chair(b, x, z + 0.68, '#2a4a7a', Math.PI); }
      b.bb('col', '#1a1e26', OFFICE_TV[0] - 1.35, OFFICE_TV[0] + 1.35, OFFICE_TV[1] - 0.8, OFFICE_TV[1] + 0.8, 0, 0.05);
      b.add('col', CYL, '#a8d0e8', [x1 - 1.0, 1.25, 0.5], [0.16, 0.4, 0.16]); b.bb('col', '#e8eef4', x1 - 1.25, x1 - 0.75, 0, 1.05, 0.25, 0.75);
      b.add('col', CYL, '#6a4a2a', [x0 + 0.6, 0.3, 0.6], [0.22, 0.6, 0.22]); b.add('col', SPH, '#3f8a3a', [x0 + 0.6, 1.0, 0.6], [0.45, 0.55, 0.45]); }
    // ===== airport hall =====
    { const {x0, x1, z1, h} = AIR; room(b, x0, x1, z1, h, '#e8ecf0', '#d8dce0', 'tile', true);
      b.bb('col', '#c8ccd4', x0, x1, h - 0.4, h, -0.3, -0.24);
      for (const [x, , z] of CHECKIN) { b.bb('col', '#2a5f9a', x - 1.2, x + 1.2, 0, 1.0, z - 0.35, z + 0.35); b.bb('col', '#e8eef4', x - 1.25, x + 1.25, 1.0, 1.05, z - 0.38, z + 0.38);
        b.bb('col', '#2a2e36', x - 0.35, x + 0.35, 1.05, 1.5, z - 0.12, z - 0.08); b.bb('col', '#3a3e46', x - 1.25, x - 0.9, 0.2, 0.55, z + 0.38, z + 1.0); b.bb('col', '#2a2e36', x - 0.05, x + 0.05, 1.5, 2.6, z - 0.3, z - 0.24);
        b.bb('col', '#2a5f9a', x - 0.6, x + 0.6, 2.6, 2.95, z - 0.32, z - 0.22); }
      for (let x = x0 + 3; x < x1 - 2; x += 0.75) { b.bb('col', '#5a6270', x - 0.02, x + 0.02, 0, 0.42, SEATS_Z - 0.2, SEATS_Z + 0.2); b.bb('col', '#3a7aa8', x - 0.34, x + 0.34, 0.42, 0.48, SEATS_Z - 0.24, SEATS_Z + 0.24); b.bb('col', '#3a7aa8', x - 0.34, x + 0.34, 0.48, 0.9, SEATS_Z - 0.26, SEATS_Z - 0.2); }
      for (const x of [x0 + 0.4, x1 - 0.4]) b.bb('col', '#c8ccd4', x - 0.2, x + 0.2, 0, h, 3.0, 3.4); }
    // ===== hospital room =====
    { const {x0, x1, z1, h} = HOSP; room(b, x0, x1, z1, h, '#cde8dc', '#e4ece8', 'tile');
      const [x, , z] = HBED; b.bb('col', '#c8ccd4', x - 1.0, x + 1.0, 0.45, 0.55, z - 0.5, z + 0.5); for (const e of [-0.9, 0.9]) for (const f of [-0.42, 0.42]) b.bb('col', '#8a9098', x + e - 0.03, x + e + 0.03, 0, 0.45, z + f - 0.03, z + f + 0.03);
      b.bb('col', '#f6f6f2', x - 0.98, x + 0.98, 0.55, 0.72, z - 0.48, z + 0.48); b.bb('col', '#8ab0d0', x - 0.2, x + 0.98, 0.72, 0.78, z - 0.49, z + 0.49);
      b.bb('col', '#c8ccd4', x - 1.05, x - 0.98, 0.45, 1.25, z - 0.5, z + 0.5); b.box('col', '#ffffff', [x - 0.75, 0.84, z], [0.4, 0.12, 0.6]);
      b.add('col', CYL, '#a8acb4', [x - 1.35, 1.0, z + 0.7], [0.02, 2.0, 0.02]); b.box('col', '#e8f4ff', [x - 1.35, 1.8, z + 0.7], [0.14, 0.24, 0.06]);
      b.add('col', CYL, '#8a9098', [MONITOR[0], 0.7, MONITOR[2]], [0.03, 1.4, 0.03]); b.bb('col', '#2a2e36', MONITOR[0] - 0.24, MONITOR[0] + 0.24, MONITOR[1] - 0.18, MONITOR[1] + 0.18, MONITOR[2] - 0.08, MONITOR[2] - 0.02);
      const [dx, , dz] = HDESK; b.bb('col', '#e8e4dc', dx - 0.7, dx + 0.7, 0.72, 0.76, dz - 0.35, dz + 0.35); for (const e of [-0.65, 0.65]) b.bb('col', '#8a9098', dx + e - 0.03, dx + e + 0.03, 0, 0.72, dz - 0.3, dz + 0.3);
      b.bb('col', '#2a2e36', dx - 0.3, dx + 0.3, 0.88, 1.26, dz - 0.2, dz - 0.16); b.bb('col', '#2a2e36', dx - 0.03, dx + 0.03, 0.76, 0.9, dz - 0.22, dz - 0.18);
      for (let i = 0; i < 3; i++) b.box('col', '#fbf8f0', [dx + 0.42, 0.765 + i * 0.006, dz + 0.1], [0.21, 0.006, 0.29], [0, 0.1 * i, 0]);
      b.bb('col', '#2f8a6a', x0 + 4.8, x0 + 7.4, 2.3, 2.75, -0.03, 0.0); }
    // ===== park =====
    { const {x0, x1} = PARK; b.bb('grass', '#6aa84a', x0, x1, -0.08, 0, -8, 12, [3, 3]);
      b.bb('pave', '#d8c8a8', x0, x1, -0.07, 0.005, 3.6, 5.0, [1.2, 1.2]);
      for (let x = x0; x < x1; x += 0.5) b.bb('col', '#3a5a3a', x, x + 0.06, 0, 1.0, -6.0, -5.94); b.bb('col', '#3a5a3a', x0, x1, 0.95, 1.0, -6.02, -5.92); b.bb('col', '#3a5a3a', x0, x1, 0.4, 0.45, -6.02, -5.92);
      for (let x = x0 + 2; x < x1; x += 4 + rnd() * 3) tree(b, x, -7.5 - rnd() * 3, 1.0 + rnd() * 0.5, rnd);
      for (let x = x0 - 6; x < x1 + 6; x += 6) { const hh = 9 + rnd() * 8; b.bb('col', ['#d8c8b0', '#c8d0d8', '#e0c0a8'][Math.floor(rnd() * 3)], x, x + 5.6, 0, hh, -22, -16); }
      const [sx, , sz] = SWING; for (const e of [-1.1, 1.1]) { b.box('col', '#c8432a', [sx + e, 1.25, sz - 0.4], [0.08, 2.6, 0.08], [0.3, 0, 0]); b.box('col', '#c8432a', [sx + e, 1.25, sz + 0.4], [0.08, 2.6, 0.08], [-0.3, 0, 0]); }
      b.add('col', CYL, '#c8432a', [sx, 2.45, sz], [0.06, 2.4, 0.06], [0, 0, Math.PI / 2]);
      const [lx, , lz] = SLIDE; b.box('col', '#2a6ad0', [lx, 0.9, lz - 1.3], [0.7, 1.8, 0.08]); b.box('col', '#f2b234', [lx, 0.95, lz + 0.1], [0.6, 0.06, 2.9], [-0.58, 0, 0]);
      for (const e of [-0.3, 0.3]) b.box('col', '#8a9098', [lx + e, 0.9, lz - 1.5], [0.05, 1.8, 0.05]); for (let y = 0.3; y < 1.8; y += 0.3) b.box('col', '#8a9098', [lx, y, lz - 1.5], [0.6, 0.04, 0.04]);
      const [bx, , bz] = BENCH; b.bb('wood', '#8a5a32', bx - 0.9, bx + 0.9, 0.42, 0.48, bz - 0.22, bz + 0.22, [0.6, 0.6]); b.bb('wood', '#8a5a32', bx - 0.9, bx + 0.9, 0.55, 0.9, bz - 0.26, bz - 0.2, [0.6, 0.6]);
      for (const e of [-0.8, 0.8]) b.bb('col', '#3a3a42', bx + e - 0.04, bx + e + 0.04, 0, 0.42, bz - 0.2, bz + 0.2);
      for (let i = 0; i < 14; i++) b.add('col', SPH, ['#e84a6a', '#f2b234', '#f4f2ea', '#8a4ac0'][i % 4], [x0 + 2 + i * 2.5, 0.12, -4.6 + rnd() * 0.6], [0.22, 0.14, 0.22]); }
    // ===== rooftop =====
    { const {x0, x1, z0, z1} = ROOF; b.bb('tile', '#c8b8a0', x0, x1, -0.08, 0, z0, z1, [1.4, 1.4]);
      b.bb('col', '#e8d0b0', x0, x1, 0, 1.0, z0 - 0.2, z0); b.bb('col', '#e8d0b0', x0 - 0.2, x0, 0, 1.0, z0, z1); b.bb('col', '#e8d0b0', x1, x1 + 0.2, 0, 1.0, z0, z1);
      b.bb('col', '#c8a888', x0 - 0.25, x1 + 0.25, 1.0, 1.08, z0 - 0.25, z0 + 0.05);
      const [tx, , tz] = TANK; b.bb('col', '#a89888', tx - 0.8, tx + 0.8, 0, 0.6, tz - 0.8, tz + 0.8); b.add('col', CYL, '#2a2a2e', [tx, 1.6, tz], [0.65, 2.0, 0.65]); b.add('col', CYL, '#3a3a42', [tx, 2.65, tz], [0.4, 0.12, 0.4]);
      for (const x of [x0 + 6, x0 + 13]) b.add('col', CYL, '#6a6a72', [x, 1.0, z0 + 0.3], [0.03, 2.0, 0.03]); b.box('col', '#3a3a42', [x0 + 9.5, 1.95, z0 + 0.3], [7, 0.01, 0.01]);
      for (let i = 0; i < 6; i++) b.box('col', ['#e84a3a', '#2a6ad0', '#f2b234', '#f4f2ea', '#2f8a4a', '#8a4ac0'][i], [x0 + 6.8 + i * 1.05, 1.6, z0 + 0.3], [0.6, 0.7, 0.02]);
      const [cx2, , cz2] = CHARPAI; for (const e of [-0.95, 0.95]) for (const f of [-0.45, 0.45]) b.add('col', CYL, '#6a4a32', [cx2 + e, 0.21, cz2 + f], [0.05, 0.42, 0.05]);
      for (const f of [-0.47, 0.47]) b.box('col', '#7a5a3a', [cx2, 0.4, cz2 + f], [2.0, 0.07, 0.07]); for (const e of [-0.97, 0.97]) b.box('col', '#7a5a3a', [cx2 + e, 0.4, cz2], [0.07, 0.07, 1.0]);
      b.box('col', '#d8c090', [cx2, 0.41, cz2], [1.88, 0.02, 0.9]);
      chair(b, DADI_CHAIR[0], DADI_CHAIR[2] - 0.05, '#c8432a');
      for (let i = 0; i < 4; i++) b.add('col', CYL, ['#c8432a', '#e8b030', '#8a4ac0', '#2f8a4a'][i], [x1 - 1.2 - i * 0.6, 0.2, z0 + 0.4], [0.18, 0.4, 0.18]);
      // neighbouring rooftops all around (a little lower / higher), with parapets and tanks
      const nb: [number, number, number, number, number][] = [[x0 - 14, x0 - 2, -16, -6, -0.4], [x0 - 1, x0 + 11, -18, -8, 0.6], [x0 + 12, x1 + 2, -17, -7, -0.6], [x1 + 4, x1 + 16, -12, 2, 0.3], [x0 - 16, x0 - 4, -4, 8, -0.8]];
      for (const [a0, a1, c0, c1, y] of nb) { b.bb('col', ['#e8c8a8', '#d8d0c0', '#e0b898'][Math.floor(rnd() * 3)], a0, a1, -1, y, c0, c1); b.bb('col', '#c8b8a0', a0, a1, y, y + 0.9, c1 - 0.15, c1);
        b.bb('col', '#c8b8a0', a0, a1, y, y + 0.9, c0, c0 + 0.15); b.add('col', CYL, '#2a2a2e', [a0 + 1.2, y + 1.0, c0 + 1.2], [0.5, 1.6, 0.5]); }
      for (let i = 0; i < 8; i++) tree(b, x0 - 8 + i * 6 + rnd() * 2, -26 - rnd() * 6, 1.2 + rnd() * 0.5, rnd); }
    const mats = MATS(), meshes = meshesOf(b, mats);
    const q = (t: THREE.Texture, p: V3, s: [number, number], r: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(PLANE, lookToon({map: t})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.rotation.set(...r); m.receiveShadow = true; meshes.push(m); };
    // bedroom pictures
    q(homeWinTex(), [HOME_WIN[0], HOME_WIN[1], 0.015], [1.6, 1.6]); q(posterTex(), [HOME.x0 + 1.6, 1.9, 0.01], [0.75, 1.0]); q(clockTex(), [-68.7, 2.45, 0.01], [0.45, 0.45]);
    q(sheetTex(), [(BED.x0 + BED.x1) / 2 + 0.4, BED.top + 0.004, (BED.z0 + BED.z1) / 2 + 0.05], [3.0, 1.9], [-Math.PI / 2, 0, 0]);
    // street signs / screens
    q(signTex('CHAI POINT', '#c8432a', '#fbf3e0'), [(CHAI.x0 + CHAI.x1) / 2, 3.45, 1.92], [5.2, 0.98]);
    { const m = new THREE.Mesh(BOX, lookToon({color: '#6a3a22'})); m.position.set((CHAI.x0 + CHAI.x1) / 2, 3.45, 1.86); m.scale.set(5.35, 1.1, 0.08); meshes.push(m); }
    q(signTex('ATM 24x7', '#2a5f9a', '#ffffff'), [(ATM.x0 + ATM.x1) / 2, 3.05, ATM.d + 0.07], [4.0, 0.5]);
    q(qrTex(), [QR[0], QR[1] + 0.17, QR[2]], [0.22, 0.28], [-0.15, 0, 0]);
    for (const s of SHOPS) { q(signTex(s.name, s.col, '#ffffff'), [(s.x0 + s.x1) / 2, 3.4, 0.03], [s.x1 - s.x0 - 0.4, 0.8]); }
    for (let x = STREET.x0 - 4, i = 0; x < STREET.x1 + 4; x += 7, i++) { const hh = 6.5 + (i % 3) * 1.4; q(windowsTex(i + 2), [x + 3.5, Math.min(hh - 0.9, 5.6), 0.01], [5.4, Math.min(3.2, hh - 3.6)]); }
    // office / airport / hospital screens
    for (const [x, , z] of DESKS) q(monitorTex(), [x, DESK_H + 0.32, z - 0.175], [0.6, 0.37]);
    q(tvTex(), [OFFICE_TV[0], OFFICE_TV[1], 0.055], [2.6, 1.48]);
    q(signTex('CLOUD SOLUTIONS PVT LTD', '#2a4a8a', '#ffffff'), [66, 3.2, 0.01], [6, 0.6]);
    q(planeView(), [(AIR.x0 + AIR.x1) / 2, 2.1, 0.005], [AIR.x1 - AIR.x0 - 0.6, 3.6]);
    q(depTex(), [DEP_BOARD[0], DEP_BOARD[1] + 0.35, DEP_BOARD[2]], [7.2, 2.7]);
    { const m = new THREE.Mesh(BOX, lookToon({color: '#1a1e26'})); m.position.set(DEP_BOARD[0], DEP_BOARD[1] + 0.35, 0.03); m.scale.set(7.5, 3.0, 0.06); meshes.push(m); }
    for (const [x, , z] of CHECKIN) { q(sysDown(), [x, 1.28, z - 0.075], [0.62, 0.38]); q(signTex('CHECK-IN', '#2a5f9a', '#ffffff'), [x, 2.775, z - 0.215], [1.15, 0.3]); }
    q(signTex('DEPARTURES', '#f2b234', INK), [AIR.x0 + 4.5, 5.0, 0.01], [5, 0.8]);
    q(recTex(), [HDESK[0], 1.07, HDESK[2] - 0.155], [0.56, 0.35]); q(vitalTex(), [MONITOR[0], MONITOR[1], MONITOR[2] - 0.015], [0.44, 0.32]);
    q(signTex('CITY HOSPITAL', '#2f8a6a', '#ffffff'), [HOSP.x0 + 6.1, 2.52, 0.015], [2.5, 0.42]);
    // sky + the space sphere (stars, high above the world)
    if (!SKYT.t && typeof document !== 'undefined') { SKYT.t = paintSky(); SKYT.s = paintStars(); }
    if (SKYT.t) SKYT.t.repeat.set(3, 1);
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 200, 48, 1, true), new THREE.MeshBasicMaterial({map: SKYT.t, side: THREE.BackSide, fog: false})); sky.position.set(80, 70, 0); meshes.push(sky);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(330, 32), new THREE.MeshBasicMaterial({color: '#2f6fd0', side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(80, 169, 0); meshes.push(cap);
    if (SKYT.s) SKYT.s.repeat.set(2, 1);
    const stars = new THREE.Mesh(new THREE.SphereGeometry(34, 40, 24), new THREE.MeshBasicMaterial({map: SKYT.s, side: THREE.BackSide, fog: false})); stars.position.set(...SPACE); meshes.push(stars);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 64, 40), lookToon({map: paintEarth()})); earth.position.set(...EARTH); earth.rotation.copy(EROT); meshes.push(earth);
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.08, 48, 32), new THREE.MeshBasicMaterial({color: '#7ab8ff', transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false, fog: false})); atmo.position.set(...EARTH); meshes.push(atmo);
    void tod; return meshes;
  }, [tod]);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- dynamic props (driven by the story's stage fx) ----------------
export type InternetFx = {
  screen?: ScreenK;            // the phone on the table (inserts)
  router?: 'off' | 'on';       // bedroom wifi router LEDs
  atmOff?: boolean;            // ATM screen: OUT OF SERVICE
  bill?: 'ad' | 'loss';        // street billboard
  net?: number;                // 0..1 the Earth's internet links (city lights + arcs)
  sat?: {a: number; beam: number};   // GPS satellite orbit angle (rad) + beam to India 0..1
  swing?: boolean;             // the park swing swings
  taxi?: boolean; scooter?: boolean;
};
const MAT = new Map<string, THREE.Material>();
const bm = (c: string, o = 1) => { let m = MAT.get('b' + c + o); if (!m) { m = new THREE.MeshBasicMaterial({color: c, transparent: o < 1, opacity: o, fog: false, depthWrite: o >= 1}); MAT.set('b' + c + o, m); } return m; };
const am = (c: string, o: number, key: string, map: THREE.Texture) => { const k = 'a' + key + c + o; let m = MAT.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: c, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide}); MAT.set(k, m); } return m; };
const tm = (t: THREE.Texture, key: string) => { let m = MAT.get(key); if (!m) { m = new THREE.MeshBasicMaterial({map: t, fog: false, toneMapped: false}); MAT.set(key, m); } return m; };
const q20 = (x: number) => Math.round(cl(x) * 20) / 20;
/** lat/lon (deg) on the Earth -> world point. Same mapping as three's SphereGeometry UVs on paintEarth (India, lon 78, at
 *  u 0.5) and the mesh rotation Euler(0.35, -PI/2, 0): India faces the camera on +z. */
const EROT = new THREE.Euler(0.35, -Math.PI / 2, 0);
export function earthPt(lat: number, lon: number, r = EARTH_R): V3 {
  const th = (90 - lat) * Math.PI / 180, ang = 2 * Math.PI * (0.5 + (lon - 78) / 360);
  const v = new THREE.Vector3(-r * Math.cos(ang) * Math.sin(th), r * Math.cos(th), r * Math.sin(ang) * Math.sin(th)).applyEuler(EROT);
  return [EARTH[0] + v.x, EARTH[1] + v.y, EARTH[2] + v.z];
}
const CITIES: [number, number][] = [[28.6, 77.2], [19.1, 72.9], [13.1, 80.3], [22.6, 88.4], [25.2, 55.3], [51.5, -0.1], [1.35, 103.8], [35.7, 139.7], [31.2, 121.5], [-33.9, 151.2], [30.0, 31.2], [-1.3, 36.8], [55.8, 37.6], [12.97, 77.6]];
const LINKS: [number, number][] = [[0, 1], [1, 4], [4, 5], [0, 3], [3, 6], [6, 7], [6, 8], [2, 6], [1, 10], [10, 11], [0, 12], [12, 5], [6, 9], [13, 2], [13, 1], [8, 7]];
const ARCS = (() => LINKS.map(([a, b2]) => { const A = new THREE.Vector3(...earthPt(...CITIES[a])), B = new THREE.Vector3(...earthPt(...CITIES[b2])), C = new THREE.Vector3(...EARTH);
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const t = i / 24, p = A.clone().lerp(B, t), d = p.clone().sub(C); const lift = 1 + 0.16 * Math.sin(Math.PI * t) * A.distanceTo(B) / EARTH_R; pts.push(C.clone().add(d.setLength(EARTH_R * lift))); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 6, false); }))();
let SAT: THREE.Group | null = null;
function satellite() { if (SAT) return SAT; const b = new Build(); b.box('col', '#d8b040', [0, 0, 0], [0.5, 0.5, 0.7]); b.box('col', '#c8ccd4', [0, 0, 0.42], [0.36, 0.36, 0.14]);
  for (const s of [1, -1]) { b.box('col', '#8a9098', [s * 0.5, 0, 0], [0.5, 0.04, 0.04]); b.box('col', '#2a4a9a', [s * 1.25, 0, 0], [1.1, 0.03, 0.55]); for (let i = 0; i < 4; i++) b.box('col', '#c8ccd4', [s * (0.78 + i * 0.28), 0.02, 0], [0.012, 0.01, 0.55]); }
  b.add('col', CONE, '#e8eef4', [0, -0.42, 0], [0.22, 0.25, 0.22], [Math.PI, 0, 0]);
  SAT = new THREE.Group(); meshesOf(b, MATS()).forEach((m) => SAT!.add(m)); return SAT; }
let CARS: {taxi: THREE.Group; scooter: THREE.Group} | null = null;
function vehicles() { if (CARS) return CARS;
  const t = new Build(); t.bb('col', '#1a1a1e', -2.0, 2.0, 0.3, 0.95, -0.85, 0.85); t.bb('col', '#f2c21a', -1.1, 1.0, 0.95, 1.55, -0.8, 0.8); t.bb('col', '#8ab0d0', -1.05, 0.95, 1.0, 1.48, -0.82, 0.82);
  for (const x of [-0.42, 0.42]) t.bb('col', '#f2c21a', x - 0.05, x + 0.05, 1.0, 1.5, -0.83, 0.83); t.bb('col', '#f2c21a', -2.02, -1.0, 0.55, 0.95, -0.86, 0.86); t.bb('col', '#f2c21a', 1.0, 2.02, 0.55, 0.95, -0.86, 0.86);
  for (const x of [-1.3, 1.3]) for (const s of [1, -1]) t.add('col', CYL, '#18181c', [x, 0.32, s * 0.8], [0.32, 0.2, 0.32], [Math.PI / 2, 0, 0]);
  t.box('col', '#f4f4f0', [-2.03, 0.75, 0.55], [0.02, 0.14, 0.24]); t.box('col', '#f4f4f0', [-2.03, 0.75, -0.55], [0.02, 0.14, 0.24]); t.box('col', '#2a2a2e', [0, 1.62, 0], [0.5, 0.14, 0.3]);
  const s = new Build(); s.add('col', CYL, '#18181c', [-0.62, 0.24, 0], [0.24, 0.12, 0.24], [Math.PI / 2, 0, 0]); s.add('col', CYL, '#18181c', [0.6, 0.24, 0], [0.24, 0.14, 0.24], [Math.PI / 2, 0, 0]);
  s.box('col', '#e84a3a', [0.35, 0.5, 0], [0.75, 0.35, 0.42]); s.box('col', '#1a1a1e', [0.3, 0.72, 0], [0.62, 0.1, 0.36]); s.box('col', '#e84a3a', [-0.55, 0.62, 0], [0.18, 0.75, 0.38], [0, 0, -0.25]);
  s.box('col', '#2a2a2e', [-0.68, 1.05, 0], [0.06, 0.06, 0.62]); s.box('col', '#e84a3a', [0.72, 1.05, 0], [0.55, 0.5, 0.55]); s.box('col', '#f4f2ea', [0.72, 1.05, 0.28], [0.4, 0.2, 0.01]);
  const g1 = new THREE.Group(), g2 = new THREE.Group(); meshesOf(t, MATS()).forEach((m) => g1.add(m)); meshesOf(s, MATS()).forEach((m) => g2.add(m)); CARS = {taxi: g1, scooter: g2}; return CARS; }

export const InternetProps: React.FC<{fx: InternetFx; f: number; cam: THREE.Vector3}> = ({fx, f, cam}) => {
  const sat = useMemo(() => satellite(), []), veh = useMemo(() => vehicles(), []);
  const net = fx.net ?? 1, nodes: React.ReactNode[] = [];
  CITIES.forEach((c, i) => { const p = earthPt(c[0], c[1], EARTH_R * 1.004), o = q20(net * (0.7 + 0.3 * Math.sin(f * 0.2 + i)));
    if (o > 0.02) nodes.push(<mesh key={'c' + i} geometry={PLANE} material={am('#ffd27a', o, 'g', glowTex())} position={p} rotation={[0, Math.atan2(cam.x - p[0], cam.z - p[2]), 0]} scale={0.55} />); });
  LINKS.forEach((_, i) => { const o = q20(net * (0.45 + 0.4 * Math.sin(f * 0.15 + i * 1.7) ** 2)); if (o > 0.02) nodes.push(<mesh key={'l' + i} geometry={ARCS[i]} material={bm('#8ae0ff', o)} />); });
  const s = fx.sat, sp: V3 = s ? [EARTH[0] + Math.sin(s.a) * 8.2, EARTH[1] + 2.6 + Math.cos(s.a) * 1.2, EARTH[2] + Math.cos(s.a) * 8.2] : [0, -80, 0];
  const india = earthPt(22, 79, EARTH_R);
  const beam = s && s.beam > 0.02 ? (() => { const A = new THREE.Vector3(...sp), B = new THREE.Vector3(...india), L = A.distanceTo(B), mid = A.clone().add(B).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return <mesh geometry={CONE} material={bm('#9ff0ff', q20(0.6 * s.beam))} position={[mid.x, mid.y, mid.z]} quaternion={q} scale={[0.9, L, 0.9]} />; })() : null;
  const ledOn = fx.router === 'on', blink = Math.floor(f / 8) % 2 === 0;
  const swingA = fx.swing ? 0.5 * Math.sin(f * 0.14) : 0;
  return (<group>
    {/* the phone on the table */}
    <group position={PHONE_T} rotation={[0, 0.12, 0]}>
      <mesh geometry={BOX} material={bm('#1a1e26')} position={[0, 0.0045, 0]} scale={[PHONE_W + 0.006, 0.009, PHONE_L + 0.006]} />
      <mesh geometry={PLANE} material={tm(phoneScreen(fx.screen ?? 'home'), 'scr:' + (fx.screen ?? 'home'))} position={[0, 0.0095, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[PHONE_W - 0.004, PHONE_L - 0.008, 1]} />
    </group>
    {/* router LEDs */}
    {[0, 1, 2].map((i) => <mesh key={'led' + i} geometry={SPH} material={bm(ledOn ? '#3ae07a' : i === 0 ? (blink ? '#e8483a' : '#5a2020') : '#3a2a2a')} position={[ROUTER[0] - 0.06 + i * 0.06, ROUTER[1] + 0.005, ROUTER[2] + 0.082]} scale={0.012} />)}
    {/* ATM screen + billboard */}
    <mesh geometry={PLANE} material={tm(atmScreen(!!fx.atmOff), 'atm:' + !!fx.atmOff)} position={[ATM_MACHINE[0], 1.28, ATM_MACHINE[2] + 0.36]} rotation={[-0.25, 0, 0]} scale={[0.42, 0.3, 1]} />
    <mesh geometry={PLANE} material={lookToonMap(billTex(fx.bill ?? 'ad'), 'bill:' + (fx.bill ?? 'ad'))} position={[BILLBOARD[0], BILLBOARD[1], BILLBOARD[2] - 0.035]} scale={[5.2, 2.8, 1]} />
    {/* vehicles */}
    {fx.taxi !== false && <primitive object={veh.taxi} position={TAXI} />}
    {fx.scooter !== false && <primitive object={veh.scooter} position={SCOOTER} rotation={[0, Math.PI, 0]} />}
    {/* swing seat (ropes + plank), pivot at the top bar */}
    <group position={[SWING[0], 2.45, SWING[2]]} rotation={[swingA, 0, 0]}>
      {[-0.32, 0.32].map((e) => <mesh key={e} geometry={BOX} material={bm('#3a3a42')} position={[e, -0.95, 0]} scale={[0.02, 1.9, 0.02]} />)}
      <mesh geometry={BOX} material={bm('#8a5a32')} position={[0, -1.9, 0]} scale={[0.8, 0.06, 0.32]} />
    </group>
    {/* Earth: city lights + links; the GPS satellite and its beam */}
    {nodes}
    {s && <primitive object={sat} position={sp} rotation={[0.3, s.a + Math.PI / 2, 0.2]} />}
    {beam}
  </group>);
};
const lookToonMap = (t: THREE.Texture, key: string) => { let m = MAT.get('lt' + key); if (!m) { m = lookToon({map: t}); MAT.set('lt' + key, m); } return m; };
void DADI_CHAIR; void TOR;
