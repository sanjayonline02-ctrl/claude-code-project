// Dance moves shared by the songs
import { lerp, easeOut, easeIO } from './engine.js';
const PI = Math.PI;
// ---- dance: every move is a function of the beat counter
export function dance(b, m, side = 1) {
  const f = b - Math.floor(b), k = Math.floor(b), alt = k % 2 ? 1 : -1, hop = Math.abs(Math.sin(b * PI)), sw = Math.sin(b * PI), e = easeOut(f * 2.2), prev = -alt, a = lerp(prev, alt, e) * side;
  if (m === 0) return { roll: a * .13, bob: hop * .1, armL: [-.2, 1.5 + a * 1.0, .5], armR: [-.2, 1.5 - a * 1.0, .5], head: [0, a * .22, -a * .16], legL: a > 0 ? -.35 * hop : .1, legR: a < 0 ? -.35 * hop : .1, sw: [-a * .2, 0], fl: .1, wind: .3, tailSw: -a, dx: a * .16 };
  if (m === 1) return { bob: hop * .3, roll: sw * .05, armL: [-.1, 2.55 + .3 * sw, .7 * hop], armR: [-.1, 2.55 - .3 * sw, .7 * hop], head: [-.12 * hop, 0, sw * .16], legL: k % 2 ? -.95 * hop : 0, legR: k % 2 ? 0 : -.95 * hop, fl: .22 * hop, sw: [0, 0], wind: .5, tailSw: sw, dx: 0 };
  if (m === 2) return { roll: a * .1, bob: Math.abs(Math.sin(b * 2 * PI)) * .08, armL: [-1.45, .35 + .35 * a, .3 + .5 * hop], armR: [-1.45, .35 - .35 * a, .3 + .5 * hop], head: [.05, a * .3, a * .12], legL: .12 * a, legR: -.12 * a, sw: [-a * .26, 0], fl: .08, wind: .3, tailSw: -a * 1.3, dx: a * .28 };
  return { ryAdd: f < .999 ? easeIO(f) * 2 * PI * side : 0, bob: hop * .12, armL: [-.1, 1.5, .1], armR: [-.1, 2.6, .2], head: [-.1, 0, 0], legL: 0, legR: 0, fl: .55 * Math.sin(f * PI) + .1, wind: .8, sw: [0, 0], tailSw: 1.5, dx: 0 };
}
export const move = (c, t, b, m, o, face, extra = {}) => { const d = dance(b, m, o.side || 1); c.pose({ ...d, x: o.x + d.dx, y: 0, z: o.z, ry: (o.ry || 0) + (d.ryAdd || 0), scale: o.s || 1, face, ...extra }, t); };
