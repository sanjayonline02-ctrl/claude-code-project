// props drawn in the same units and line style as the puppets
function kulfi(c, L = 1, bite = 0) {      // held in a fist, points along +x of the hand
  c.save(); c.translate(0, 22); c.scale(L, L); part(c, P('M -26 -5 L 46 -5 L 46 5 L -26 5 Z'), '#e8c48a', 0, { lw: 3 });
  const b = P('M 40 -20 C 36 -10 36 10 40 20 L 138 33 C 152 30 156 -30 138 -33 Z'); part(c, b, '#fff1c4', '#ecd08c', { dx: 2, dy: -8, lw: 3.5 });
  c.save(); c.clip(b); [[60, -8, '#79a840'], [80, 10, '#c98a3a'], [98, -14, '#79a840'], [112, 12, '#79a840'], [126, -6, '#c98a3a'], [72, -2, '#d9603a'], [104, 2, '#d9603a']].forEach(([x, y, k]) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, 5, 3, x, 0, TAU); c.fill(); });
  if (bite) { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(150, -8, 22, 0, TAU); c.fill(); } c.restore(); c.restore();
}
function wheel(c, x, y, r, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 24; c.beginPath(); c.arc(0, 0, r - 12, 0, TAU); c.stroke(); c.strokeStyle = '#4a4a52'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, r - 15, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); line(c, `M 0 14 L 0 ${r - 22}`, 5, i % 2 ? '#8b8e98' : '#6d707a'); }
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.fillStyle = '#e0482e'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.fillStyle = '#ffd23e'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.restore();
}
function pot(c, x, y, s, cloth) {      // matka, base on (x,y)
  c.save(); c.translate(x, y); c.scale(s, s); part(c, P('M -46 -182 C -130 -160 -132 -20 -58 0 L 58 0 C 132 -20 130 -160 46 -182 Z'), '#c9602f', '#9c4319', { dx: -14, dy: -8 });
  line(c, 'M -104 -96 C -50 -78 50 -78 104 -96 M -102 -80 C -50 -62 50 -62 102 -80', 3, '#7c3210'); for (let i = -3; i <= 3; i++) { c.fillStyle = '#ffe6c4'; c.beginPath(); c.arc(i * 26, -74 - Math.abs(i) * 3, 4.5, 0, TAU); c.fill(); }
  if (cloth) { part(c, P('M -64 -206 C -78 -180 -92 -150 -98 -128 L -78 -138 L -58 -120 L -36 -136 L -12 -118 L 12 -136 L 34 -118 L 58 -136 L 78 -122 L 98 -130 C 92 -152 78 -182 64 -206 C 40 -222 -40 -222 -64 -206 Z'), '#d92f36', '#a81e29', { dx: -10 }); line(c, 'M -70 -184 C -30 -170 30 -170 70 -184', 9); line(c, 'M -70 -184 C -30 -170 30 -170 70 -184', 5, '#ffd23e'); }
  else { part(c, P('M -70 -196 C -70 -214 70 -214 70 -196 C 70 -178 -70 -178 -70 -196 Z'), '#e6f5fc', '#bfe0ef'); [[-40, -200], [-10, -206], [24, -202], [46, -196], [-22, -192], [8, -194]].forEach(([a, b], i) => part(c, P(`M ${a - 12} ${b - 6} l 12 -8 l 14 6 l -2 14 l -14 6 l -11 -7 Z`), i % 2 ? '#ffffff' : '#d2ecf7', 0, { lw: 2.4 })); [[-32, -208], [14, -212]].forEach(([a, b]) => { part(c, P(`M ${a - 16} ${b - 36} L ${a + 16} ${b - 36} L ${a + 10} ${b + 8} L ${a - 10} ${b + 8} Z`), '#d5d9df', '#a2a8b2', { lw: 3 }); part(c, P(`M ${a - 19} ${b - 46} h 38 v 11 h -38 Z`), '#eef0f3', '#b9bec7', { lw: 3 }); }); }
  c.restore();
}
function plate(c, x, y, n = 5) {
  part(c, P(`M ${x - 105} ${y - 10} C ${x - 90} ${y + 8} ${x + 90} ${y + 8} ${x + 105} ${y - 10} Z`), '#dfe3e8', '#a9afb9', { lw: 3 });
  for (let i = 0; i < n; i++) { c.save(); c.translate(x - 72 + i * (144 / Math.max(1, n - 1)), y - 8); c.rotate(-Math.PI / 2 + (i - (n - 1) / 2) * .09); c.translate(-46, -22 * .66); c.scale(.66, .66); c.translate(20, 0); kulfi(c); c.restore(); }
}
function cartBack(c) {      // roof poles behind the seller
  [-400, 400].forEach(x => limb(c, [[x, -400], [x, -1190]], [11, 11], '#a8683a', '#7e4a24'));
}
function cartFront(c, o = {}) {
  const ang = o.a || 0, sw = Math.sin((o.t || 0) * 5) * (o.move ? 5 : 2);
  wheel(c, -285, -150, 150, ang); wheel(c, 285, -150, 150, ang);
  line(c, 'M -285 -150 L 285 -150', 20); line(c, 'M -285 -150 L 285 -150', 12, '#7e4a24');
  const pan = P('M -440 -410 L 440 -410 L 440 -196 L -440 -196 Z'); part(c, pan, '#1677c9', '#0f5a9c', { dx: -10, dy: -10 });
  line(c, 'M -424 -394 L 424 -394 L 424 -212 L -424 -212 Z', 5, '#ffd23e');
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const big = o.sign || ['ठंडी मलाई', 'कुल्फी'];
  c.font = '800 66px Baloo'; c.lineWidth = 12; c.strokeStyle = '#0a2f57'; c.strokeText(big[0], -92, -318); c.fillStyle = '#fff'; c.fillText(big[0], -92, -318); c.font = '800 88px Baloo'; c.strokeText(big[1], -92, -234); c.fillStyle = '#ffdf45'; c.fillText(big[1], -92, -234); c.restore();
  [[200, 0], [278, .12], [356, .24]].forEach(([x, r], i) => { c.save(); c.translate(x, -226); c.rotate(-Math.PI / 2 - .12 + r); c.scale(1.02, 1.02); c.translate(0, -22); kulfi(c); c.restore(); });
  part(c, P('M -470 -436 L 470 -436 L 470 -404 L -470 -404 Z'), '#b8743c', '#8b5226', { dy: -12, dx: 0 });
  line(c, 'M -470 -424 L -560 -452', 22); line(c, 'M -470 -424 L -560 -452', 14, '#8b5226');
  pot(c, -290, -436, .98, true); if (o.pots) pot(c, 300, -436, .8, true); else { part(c, P('M 262 -436 L 262 -560 C 262 -572 338 -572 338 -560 L 338 -436 Z'), '#e8edf2', '#b5bcc7'); part(c, P('M 256 -560 h 88 v -20 h -88 Z'), '#d92f36', '#a81e29'); c.fillStyle = '#7fae45'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(272 + (i * 37 % 58), -446 - (i * 23 % 84), 6, 4, i, 0, TAU); c.fill(); } }
  if (!o.noPlate) plate(c, 128, -440, o.n ?? 5);
  // roof
  c.save(); c.translate(0, -1190); c.rotate(sw * .0009); const W = 520, n = 10, w = W * 2 / n;
  part(c, P(`M ${-W + 70} -120 L ${W - 70} -120 L ${W} 0 L ${-W} 0 Z`), '#fff4dc', 0);
  for (let i = 0; i < n; i++) { const x0 = -W + i * w, k = (W - 70) / W, r = i % 2 === 0; if (r) part(c, P(`M ${x0 * k} -120 L ${(x0 + w) * k} -120 L ${x0 + w} 0 L ${x0} 0 Z`), '#e8402f', '#c22d20', { lw: 3, dx: 0, dy: -10 }); }
  for (let i = 0; i < n; i++) { const x0 = -W + i * w; part(c, P(`M ${x0} 0 L ${x0 + w} 0 L ${x0 + w} 30 Q ${x0 + w / 2 + sw} 84 ${x0} 30 Z`), i % 2 ? '#fff4dc' : '#e8402f', i % 2 ? '#e2d2ac' : '#c22d20', { lw: 3.5, dx: 0, dy: -9 }); } c.restore();
  c.save(); c.translate(-400, -1060); c.rotate(sw * .05); line(c, 'M 0 -60 L 0 0', 4); part(c, P('M -8 0 C -30 6 -30 44 -40 54 L 40 54 C 30 44 30 6 8 0 Z'), '#f2b824', '#c98a10'); c.fillStyle = INK; c.beginPath(); c.arc(sw * 1.5, 60, 9, 0, TAU); c.fill(); c.restore();
}
function shadow(c, x, y, w, a = .26) { c.save(); c.translate(x, y); c.scale(1, .16); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(60,30,10,${a})`); g.addColorStop(.7, `rgba(60,30,10,${a * .8})`); g.addColorStop(1, 'rgba(60,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); }
function sparkle(c, x, y, r, a) { if (r <= 0) return; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * TAU / 8, R = i % 2 ? r * .22 : r; c.lineTo(R * Math.cos(q), R * Math.sin(q)); } c.fill(); c.restore(); }
function bulb(c, x, y, s) {
  if (s <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 9; i++) { c.save(); c.rotate(-Math.PI / 2 + (i - 4) * .48); line(c, 'M 78 0 L 108 0', 13); line(c, 'M 78 0 L 108 0', 7, '#ffd23e'); c.restore(); }
  part(c, P('M -24 34 C -28 14 -54 4 -54 -26 C -54 -58 -28 -76 0 -76 C 28 -76 54 -58 54 -26 C 54 4 28 14 24 34 Z'), '#ffe34d', '#ffbf1f', { lw: 5 }); part(c, P('M -24 36 h 48 v 26 c -8 14 -40 14 -48 0 Z'), '#c8ccd4', '#979da8', { lw: 5 }); line(c, 'M -14 30 L -16 -14 L -4 4 L 6 -14 L 16 4 L 14 30', 4, '#c4780a'); c.restore();
}
function bird(c, x, y, s, ph, col = '#f0563a') { c.save(); c.translate(x, y); c.scale(s, s); const w = Math.sin(ph) * 26; part(c, P(`M -6 -4 C -18 ${-20 - w} -40 ${-30 - w} -52 ${-26 - w} C -42 ${-8 - w * .5} -24 6 0 6 Z`), '#2a6fc4', 0, { lw: 3 }); part(c, P('M -44 4 C -22 -12 22 -14 36 -4 L 50 0 L 36 6 C 20 16 -20 14 -44 4 L -64 12 L -58 0 Z'), col, '#c23a22', { lw: 3 }); part(c, P(`M 6 -4 C -4 ${-20 - w} -22 ${-34 - w} -34 ${-32 - w} C -26 ${-10 - w * .5} -10 6 10 6 Z`), '#3f8be0', 0, { lw: 3 }); c.restore(); }
function mist(c, x, y, w, t, n = 9, a = .5) { for (let i = 0; i < n; i++) { const k = (t * .32 + i / n) % 1, px = x + Math.sin(i * 2.4) * w + Math.sin(t * 1.3 + i) * 26, r = 40 + 110 * k; c.globalAlpha = a * Math.sin(k * Math.PI) * .55; const g = c.createRadialGradient(px, y - k * 230, 0, px, y - k * 230, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, y - k * 230, r, 0, TAU); c.fill(); } c.globalAlpha = 1; }
