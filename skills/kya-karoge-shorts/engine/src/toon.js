// toon look: soft-stepped shading + constant-width ink outlines (inverted hull)
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
const ramp = new THREE.DataTexture(new Uint8Array([70, 70, 95, 150, 165, 225, 245, 255]), 8, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true;
const cache = new Map();
export function toon(color, o = {}) {
  const key = color + JSON.stringify(o, (k, v) => v?.uuid || v);
  if (!cache.has(key)) cache.set(key, new THREE.MeshToonMaterial({color, gradientMap: ramp, ...o}));
  return cache.get(key);
}
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({color, ...o});
const inks = new Map();
function inkMat(w, color) {
  const key = w + color; if (inks.has(key)) return inks.get(key);
  const m = new THREE.MeshBasicMaterial({color, side: THREE.BackSide});
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 onormal;\n' + s.vertexShader.replace('#include <project_vertex>',
      `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
       mvPosition.xyz += normalize(normalMatrix * onormal) * ${(w * 0.0021).toFixed(5)} * clamp(-mvPosition.z, 0.15, 5.0) * (1.0 / projectionMatrix[1][1]) * 1.9;
       gl_Position = projectionMatrix * mvPosition;`);
  };
  inks.set(key, m); return m;
}
function smoothNormals(g) {   // averaged normals per position, so hard-edged boxes keep a closed outline
  if (g.attributes.onormal) return; const p = g.attributes.position, n = g.attributes.normal, map = new Map(), k = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  for (let i = 0; i < p.count; i++) { const v = map.get(k(i)) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); map.set(k(i), v); }
  const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = map.get(k(i)), l = Math.hypot(...v) || 1; a.set([v[0] / l, v[1] / l, v[2] / l], i * 3); }
  g.setAttribute('onormal', new THREE.BufferAttribute(a, 3));
}
/** mesh with an ink outline. ink: 0 = none, 1 = normal */
export function M(geo, mat, {ink = 1, inkColor = '#0b0a14', cast = true, receive = true, p, r, s} = {}) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive;
  if (ink) { smoothNormals(geo); const o = new THREE.Mesh(geo, inkMat(ink, inkColor)); m.add(o); m.userData.ink = o; }
  if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
  return m;
}
export const G = (...c) => { const g = new THREE.Group(); c.forEach((x) => g.add(x)); return g; };
export const box = (w, h, d, mat, o = {}) => M(new RoundedBoxGeometry(w, h, d, 2, Math.min(o.round ?? 0.012, w / 2.1, h / 2.1, d / 2.1)), mat, o);
export const ball = (r, mat, o = {}) => M(new THREE.SphereGeometry(r, 32, 24), mat, o);
export const cyl = (a, b, h, mat, o = {}) => M(new THREE.CylinderGeometry(a, b, h, 24), mat, o);
export const pill = (r, l, mat, o = {}) => M(new THREE.CapsuleGeometry(r, l, 6, 16), mat, o);
/** canvas texture; draw(ctx, w, h) */
export function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let glowT; export function glow(color, size, opacity = 1) {
  glowT ||= tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); s.scale.setScalar(size); return s;
}
