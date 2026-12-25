// Runs a film: reads timeline.json, calls the shot that is on at time t, puts paper, screen graphics and captions together.
// start({ shotName(t, k) { ...draw with k.S...; return { vig: .2 } } })   k = everything a shot needs (see references/drawing.md)
import { Pen, Paper, nz, cl, lin, io, out, inn, mix, back, C } from './pen.js'; import { makeMap } from './map3.js'; import * as G from './graphics.js';
export const CREAM = '#F3EADB', DARK = [11, 14, 17], NIGHT = [44, 58, 92], RED = [150, 34, 32];
export async function start(shots) {
  const q = new URLSearchParams(location.search), ss = +(q.get('ss') || 1), T0 = +(q.get('from') || 0), el = i => document.getElementById(i), TL = await (await fetch('timeline.json')).json(), H = TL.hits || {};
  await Promise.all(['700 40px Caveat', '700 40px Kalam', '40px Barlow', '20px Plex'].map(f => document.fonts.load(f, 'Aझ1')));
  const S = new Pen(1080, 1920, ss), paper = new Paper(el('gl'), 1080, 1920, ss), ui = el('ui'); ui.width = 1080 * ss; ui.height = 1920 * ss; const u = ui.getContext('2d'), m1 = el('map'), m2 = el('map2'); m1.style.display = m2.style.display = 'none';
  const maps = { 1: await makeMap(m1, 1, 'map1/'), 2: await makeMap(m2, 1, 'map2/') }, ids = Object.keys(TL.shots); let later = [];
  for (const id of ids) if (!shots[id]) throw Error(`timeline.json names a shot "${id}" that film.js does not have`);
  const k = { S, u, H, TL, map: null, shake: 0, C, ui: f => later.push(f),
    // sum of decaying bumps after each hit: use for shake, flash, recoil
    pulse: (t, a, d = 9) => [].concat(a).reduce((s, h) => s + (t >= h ? Math.exp(-(t - h) * d) : 0), 0),
    // camera: page point (x, y) shown at screen (sx, sy), zoom z, turn r. Set k.shake first
    cam: (t, x = 540, y = 720, z = 1, r = 0, sx = 540, sy = 700) => S.cam(x, y, z, r + k.shake * .006 * nz(t * 23, 5), sx + k.shake * 16 * nz(t * 26, 1), sy + k.shake * 16 * nz(t * 29, 2)),
    // the usual cut: the new page whips in from the right during the first .23 s. Use as camera x
    whip: (t, x = 540) => x + 1100 * (1 - out(lin(t, k.a, k.a + .23))),
    useMap: n => { k.map = maps[n]; k.showMap = () => { (n == 1 ? m1 : m2).style.display = 'block'; }; } };
  for (const n of ['chip', 'clock', 'clockCell', 'slam', 'title']) k[n] = (...a) => G[n](u, ...a);
  for (const n of ['cells', 'shatter', 'rays', 'petals', 'speed', 'dust', 'ground']) k[n] = (...a) => G[n](S, ...a);
  k.mapShot = (t, o) => G.mapShot(k, t, o);
  window.DUR = +(q.get('to') || TL.dur) - T0; window.TL = TL;
  window.render = t => { t = Math.min(t + T0, TL.dur - 1e-4); const id = ids.find(n => t >= TL.shots[n][0] - 1e-6 && t < TL.shots[n][1] - 1e-6) || ids.at(-1); [k.a, k.b] = TL.shots[id]; k.p = lin(t, k.a, k.b); later = []; k.shake = 0; m1.style.display = m2.style.display = 'none'; u.setTransform(ss, 0, 0, ss, 0, 0); u.clearRect(0, 0, 1080, 1920);
    S.begin(1 + Math.floor(t * 8) % 5); const post = shots[id](t, k); if (post) paper.draw(S, post); for (const f of later) f(); if (!(TL.hide || []).some(([a, b]) => t >= a && t < b)) G.caption(u, TL.caps || [], t, TL.caption_y); const f = lin(t, TL.dur - .55, TL.dur - .05); if (f > 0 && TL.fade !== false) { u.fillStyle = `rgba(6,8,10,${f})`; u.fillRect(0, 0, 1080, 1920); } };
  render(0); window.READY = true;
}
