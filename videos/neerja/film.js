import { init, E } from './lib.js';
import * as A from './sets1.js';
import * as B from './sets2.js';
const TL = await (await fetch('timeline.json')).json(); A.setTL(TL); B.setTL(TL);
await document.fonts.load('600 60px "EB Garamond"'); await document.fonts.load('700 60px "EB Garamond"');
init(document.getElementById('c'), +(new URLSearchParams(location.search).get('ss') || 2));
const SH = { candle: A.candle, apron: A.apron, stairs: A.stairs, search: A.search, passports: A.passports, night: B.night, door: B.door, empty: B.empty, city: B.city }, ids = Object.keys(TL.shots);
const cap = document.getElementById('cap'), yrs = document.getElementById('yrs'), shade = document.getElementById('shade');
// ?from=&to= (seconds) renders only that stretch
const qs = new URLSearchParams(location.search), T0 = +(qs.get('from') || 0);
window.DUR = +(qs.get('to') || TL.dur) - T0; window.EV = [];
window.render = t => {
  t += T0;
  const id = ids.find(k => t >= TL.shots[k][0] - 1e-6 && t < TL.shots[k][1] - 1e-6) || ids.at(-1);
  E.begin([.1, .12, .18]); const post = SH[id](t); E.finish({ ground: [.1, .12, .18], ...post });
  const c = TL.caps.find(([a, b]) => t >= a && t < b), o = c ? Math.min(1, (t - c[0]) / .12, (c[1] - t) / .12) : 0;
  cap.innerHTML = c ? c.slice(2).filter(Boolean).join('<br>') : ''; cap.style.opacity = o; cap.style.top = c && !c[3] ? '1510px' : '1476px'; shade.style.opacity = id == 'city' ? o : .9;
  const y = Math.max(0, Math.min(1, (t - TL.hits.title - .9) / .3)); yrs.textContent = '1963 – 1986'; yrs.style.opacity = y;
};
window.TEXTS = t => t + T0 >= TL.hits.title + .95 ? [{ id: 'title', text: 'NEERJA BHANOT', x0: 100, y0: 200, x1: 980, y1: 600 }] : [];
render(0); window.READY = true;
