// Shared stage helpers: worlds, camera list, lyric words hung square to the shot, flashes, ground shocks.
import { THREE, clamp, rng, wordCells } from 'voxel';
const P = Math.PI;
export const only = (V, parent, a, b) => { const g = new THREE.Group(); parent.add(g); V.on((t) => (g.visible = t >= a && t <= b)); return g; };
export function reel(V, { hot = [] } = {}) {
  const shots = [], envs = []; let last, w;
  const R = {
    shots, envs, get g() { return w.g; }, use(x) { w = x; },
    world(o, ...spans) { const g = V.set(); g.position.set(...o); V.on((t) => (g.visible = spans.some(([a, b]) => t >= a && t <= b))); return (w = { g, o }); },
    cam(t, pos, look, o = {}) { last = { t, pos, look, fov: 50, ...o }; shots.push({ whip: .24, ...o, t, pos: pos.map((v, i) => v + w.o[i]), look: look.map((v, i) => v + w.o[i]) }); },
    sky(t, k, until) { envs.push({ t, ...k }, { t: until, ...k }); },
    /** rows of [word, time, colour, scale]; d = distance from the lens, top = upper edge (-1..1), fill = width share, tall = height share. */
    say(rows, out, { d = 9, top = .86, x = 0, fill = .84, tall = .5, white = '#fbf6ea', ...o } = {}) {
      const len = Math.hypot(...last.look.map((v, i) => v - last.pos[i])), e = out - .1 - last.t, go = last.pos.map((v, i) => v + ((last.look[i] - v) / len * (last.push ?? 0) + (last.drift?.[i] ?? 0)) * e);
      const c = new THREE.PerspectiveCamera(last.fov, 9 / 16, .1, 9); c.position.set(...go); c.lookAt(...last.look); c.updateMatrixWorld();
      const h = Math.tan(last.fov * P / 360) * d, Q = rows.map((r) => r.map(([q, t, col, scale = 1, how]) => ({ w: q, t, color: col ?? white, scale, in: how ?? 'drop', ...(hot.includes(col) ? { glow: .42 } : {}), up: Math.max(...wordCells(q).cells.map((k) => k[1])) / 22 * scale }))), em = Q.map((r) => Math.max(...r.map((q) => q.scale))), wide = Math.max(...Q.map((r) => r.reduce((n, q) => n + wordCells(q.w).w / 22 * q.scale, .32 * (r.length - 1))));
      const up = Math.max(...Q[0].map((q) => q.up)), high = up + em.slice(1).reduce((n, k) => n + k * 1.12, .25), size = Math.min(h * 9 / 8 * fill / wide, h * 2 * tall / high), p = new THREE.Vector3(x * h * 9 / 16, top * h - up * size, -d).applyMatrix4(c.matrixWorld), r = new THREE.Euler().setFromQuaternion(c.quaternion);
      V.line(Q, { pos: p.toArray(), rot: [r.x, r.y, r.z], size, out, glow: .32, parent: w.g, leading: 1.12, exit: 'shrink', depth: 3, ...o });
    },
    flash(t, p, power = 300, color = '#dfe8ff', len = .5) { const l = V.lamp(p, { parent: w.g, power: 0, dist: 60, color }); V.on((T) => { const e = T - t; l.intensity = e < 0 || e > len ? 0 : power * Math.exp(-e * 7); }); },
    quake(t, at, { r = 9, c, n = 5 } = {}) { const S = rng(t * 100 | 0); for (let q = 0; q < n; q++) { const g = new THREE.Group(); w.g.add(g); const m = 8 + q * 6, d = 1.8 + q * r / n; V.blocks(Array.from({ length: m }, (_, i) => { const a = i / m * P * 2; return { p: [Math.cos(a) * d, -.45, Math.sin(a) * d], s: [d * 5 / m, .9, 1.1], r: [S.range(-.2, .2), -a + P / 2, S.range(-.2, .2)], c: S.pick(c) }; }), { parent: g }); V.on((T) => { const e = T - t - q * .055; g.visible = e > 0 && e < .75; g.position.set(at[0], at[1] + Math.sin(clamp(e / .7) * P) * (1.25 - q * .14) - .45, at[2]); }); } },
    done(o) { V.env(envs.sort((a, b) => a.t - b.t)); V.camera_(shots.sort((a, b) => a.t - b.t), o); },
  };
  return R;
}
