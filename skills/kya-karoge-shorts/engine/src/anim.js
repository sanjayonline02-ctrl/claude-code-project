// time helpers: every pose must depend only on t (frames are rendered in parallel, in any order)
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
export const ease = {
  io: (k) => k * k * (3 - 2 * k), out: (k) => 1 - (1 - k) ** 3, in: (k) => k ** 3,
  back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  cam: (k) => 1 - (1 - k ** 1.35) ** 2.2,            // camera: speed peaks at ~40 % of the move, long settle
};
export const prog = (t, a, b, e = ease.io) => e(clamp((t - a) / (b - a)));
/** keyframes: kf(t, [[time, value, easing?], ...]); value = number or array */
export function kf(t, K) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (K[i][2] || ease.io)((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return K[K.length - 1][1];
}
export const wob = (t, s = 0) => Math.sin(t * 1.7 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.1) * 0.4;      // slow handheld drift
export const shake = (t, a) => [Math.sin(t * 71) * a, Math.cos(t * 83) * a];
export const blink = (t, s = 0) => { const p = (t + s) % 2.7; return p < 0.13 ? Math.sin(p / 0.13 * Math.PI) : 0; };
/** mouth opening while the words [a..b] are spoken */
export const talk = (t, W, a, b) => { for (let i = a; i <= b; i++) if (t >= W[i].s - 0.03 && t < W[i].e + 0.05) { const k = (t - W[i].s) / Math.max(0.08, W[i].e - W[i].s); return 0.3 + 0.7 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round(W[i].w.length / 3)))); } return 0; };
