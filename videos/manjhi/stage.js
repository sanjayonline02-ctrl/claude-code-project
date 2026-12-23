// Stage for a vertical 1080x1920 sheet: plate frame, camera, print pass, margin type
import * as WC from './engine/index.js';
export const W = 1080, H = 1920;
export const IMG = { x: 54, y: 90, w: 972, h: 1340 };          // the printed plate; the paper margin below holds the captions
export const PW = IMG.w, PH = IMG.h;
export const RED = '#C42A1C';
export const [M, m] = WC.canvas(W, H);                          // carve mask (white = cut)
export const [C, c] = WC.canvas(W, H);                          // sindoor plate (alpha)
let P = null;
export function begin(cam = {}, jolt = [0, 0]) {
  const z = cam.z ?? 1, r = cam.r ?? 0, x = cam.x ?? PW / 2, y = cam.y ?? PH / 2, cs = Math.cos(r) * z, sn = Math.sin(r) * z;
  for (const g of [m, c]) g.setTransform(1, 0, 0, 1, 0, 0);
  m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); c.clearRect(0, 0, W, H);
  for (const g of [m, c]) {
    g.save(); g.beginPath(); g.rect(IMG.x + jolt[0], IMG.y + jolt[1], IMG.w, IMG.h); g.clip();
    g.transform(cs, sn, -sn, cs, IMG.x + jolt[0] + IMG.w / 2 - (cs * x - sn * y), IMG.y + jolt[1] + IMG.h / 2 - (sn * x + cs * y));
  }
  m.fillStyle = '#000'; m.fillRect(-9000, -9000, 18000, 18000);
}
export function end() { m.restore(); c.restore(); for (const g of [m, c]) g.setTransform(1, 0, 0, 1, 0, 0); }
export function type(text, y, size, a = 1, font = 'IM Fell English') {
  if (!text || a <= 0) return;
  m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.textAlign = 'center'; m.textBaseline = 'middle';
  m.font = `400 ${size}px "${font}"`; while (m.measureText(text).width > 950 && size > 20) m.font = `400 ${--size}px "${font}"`;
  m.fillStyle = `rgba(0,0,0,${a})`; m.fillText(text, W / 2, y); m.restore();
}
export function print(g, o = {}) { P ||= WC.makePrinter(W, H); g.drawImage(P.render(M, C, { plate: RED, seed: 3, reg: [3, 2], ...o }), 0, 0); }
