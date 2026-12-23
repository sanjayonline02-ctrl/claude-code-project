import * as ST from './stage.js'; import * as S from './scenes.js'; import * as F from './figures.js'; import { buildHands } from './hands.js'; import { seg } from '/core/lib.js';
const g = document.getElementById('cv').getContext('2d'), qs = new URLSearchParams(location.search);
await document.fonts.load('60px "IM Fell English"'); await document.fonts.load('60px "IM Fell English SC"');
const TL = await (await fetch('timeline.json')).json(); S.setTL(TL);
const order = Object.keys(TL.shots); S.setHands(buildHands());
const CAPS = TL.vo.flatMap(v => v.caps.map(([a, b, text]) => ({ t0: v.t + a, t1: v.t + b, text })));
function draw(t) {
  const id = order.find(k => t >= TL.shots[k][0] - 1e-6 && t < TL.shots[k][1] - 1e-6) || order.at(-1), T = t - TL.shots[id][0], f = Math.round(T * 24), i = order.indexOf(id);
  const j = t < .01 ? [0, 0] : f === 0 ? [6, -4] : f === 1 ? [-2, 1] : [0, 0];
  S[id](t, T, j);
  const cap = CAPS.find(c => t >= c.t0 && t < c.t1);
  if (id === 'years') { ST.type(String(S.yearAt(t)), 1535, 150, 1); if (cap) ST.type(cap.text, 1655, 66, Math.min(seg(t, cap.t0, cap.t0 + .1), 1 - seg(t, cap.t1 - .12, cap.t1))); }
  else if (cap) ST.type(cap.text, 1540, 72, Math.min(seg(t, cap.t0, cap.t0 + .1), 1 - seg(t, cap.t1 - .12, cap.t1)));
  ST.print(g, { inkSeed: i * 3 + 1 });
}
window.DUR = TL.dur; window.EV = []; window.render = draw;
window.TEXTS = t => t >= TL.shots.road[0] + 1.9 ? [{ id: 'title', text: 'Dashrath Manjhi', x0: 100, y0: 1300, x1: 980, y1: 1400 }] : [];
if (qs.get('test') === 'figs') window.render = () => {
  ST.begin(); ST.m.fillStyle = '#fff'; ST.m.fillRect(0, 0, 972, 1340);
  F.worker(150, 620, .85, { u: 0, age: 0 }); F.worker(620, 620, .85, { u: 1, age: 1 }); F.womanSide(100, 1000, 1, 1); F.womanFront(300, 1000, 1, 1); F.child(420, 1000, 1, 0); F.seated(600, 1000, .8, { age: 1, bow: .1, hammer: true });
  F.head(130, 1180, 0, 1.5, { age: 0 }); F.head(330, 1180, 0, 1.5, { age: .5 }); F.head(530, 1180, 0, 1.5, { age: 1 }); F.head(760, 1180, 0, 1.5, { open: 1, turban: true, beard: false }); ST.end(); ST.print(g);
};
window.READY = true;
