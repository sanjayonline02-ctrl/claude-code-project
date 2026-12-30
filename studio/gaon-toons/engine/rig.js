// gaon-toons rig: flat vector cut-out puppets (thin ink line, one colour + one shade), drawn on canvas.
// Units: feet at (0,0), y up is negative, an adult is about 1000 units tall and faces right (+x). flip mirrors it.
const INK = '#1d1310', TAU = Math.PI * 2;
const P = s => new Path2D(s), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
function part(c, path, base, shade, o = {}) {
  const { dx = -9, dy = -5, lw = 4 } = o;
  if (shade) { c.fillStyle = shade; c.fill(path); c.save(); c.clip(path); c.translate(dx, dy); c.fillStyle = base; c.fill(path); c.restore(); }
  else { c.fillStyle = base; c.fill(path); }
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(path); }
}
function line(c, s, lw = 3, col = INK) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(typeof s === 'string' ? P(s) : s); }
function capsules(pts, rad, e = 0) {
  const p = new Path2D();
  pts.forEach(([x, y], i) => { const r = rad[i] + e; p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, ra = rad[i] + e, rb = rad[i + 1] + e;
    p.moveTo(ax - nx * ra, ay - ny * ra); p.lineTo(bx - nx * rb, by - ny * rb); p.lineTo(bx + nx * rb, by + ny * rb); p.lineTo(ax + nx * ra, ay + ny * ra); p.closePath();
  }
  return p;
}
function limb(c, pts, rad, base, shade, lw = 4) {
  c.fillStyle = INK; c.fill(capsules(pts, rad, lw / 2)); const p = capsules(pts, rad, -lw / 2);
  c.fillStyle = shade || base; c.fill(p); if (shade) { c.save(); c.clip(p); c.translate(-7, -3); c.fillStyle = base; c.fill(p); c.restore(); }
}
// ---------- hands: wrist at (0,0), fingers go to +y, thumb on +x (thumb is on top when the arm is raised forward)
const HANDS = {
  relax: { f: 'M 14 -8 C 17 8 21 24 18 42 C 17 56 10 66 0 67 C -10 66 -18 56 -19 42 C -23 24 -20 8 -14 -8', t: 'M 14 2 C 25 12 30 26 26 42 C 22 48 14 44 13 30', l: ['M -7 46 L -6 64', 'M 5 46 L 5 64'] },
  palm: { f: 'M 14 -8 C 18 8 17 24 14 40 L 17 72 C 17 82 8 83 6 74 L 3 52 L 4 82 C 3 92 -7 92 -8 82 L -9 52 L -12 76 C -14 84 -23 82 -22 73 L -20 40 C -23 22 -18 8 -14 -8', t: 'M 14 2 C 28 6 40 16 46 30 C 47 39 38 41 32 34 C 26 28 20 28 14 30', l: ['M 10 34 C 4 26 -4 24 -12 26'] },
  point: { f: 'M 14 -8 C 20 8 22 24 17 38 L 16 84 C 14 93 4 93 3 84 L 1 50 C -8 54 -20 48 -21 36 C -24 20 -19 6 -14 -8', t: 'M 13 4 C 25 10 28 24 22 34 C 16 40 6 36 2 30', l: ['M -20 34 C -12 30 -4 30 2 34', 'M -8 50 C -6 42 -6 38 -8 32'] },
  fist: { f: 'M 14 -8 C 22 6 27 20 22 36 C 16 50 -14 50 -21 38 C -27 22 -20 4 -14 -8', t: 'M 16 6 C 27 14 26 28 14 31 C 4 33 -4 31 -6 26', l: ['M -8 47 C -7 40 -8 36 -10 32', 'M 4 48 C 5 42 4 38 3 34'] },
};
function hand(c, type, sk, sh, hold) {
  const H = HANDS[type]; if (hold && type === 'fist') hold(c); if (hold && hold.palm) { hand(c, type, sk, sh); hold(c); return; }
  const f = P(H.f), t = P(H.t); c.fillStyle = sh; c.fill(f); c.save(); c.clip(f); c.translate(-6, -3); c.fillStyle = sk; c.fill(f); c.restore(); line(c, f, 4);
  c.fillStyle = sk; c.fill(t); line(c, t, 4); H.l.forEach(s => line(c, s, 2.6));
}
function arm(c, S, A, ch, side) {      // A = {a: raise, b: bend, h: hand, r: hand turn, hold}
  const u = ch.armU || 132, f = ch.armF || 122, a = A.a, w = a + A.b, th = ch.armR || 1;
  const E = [S[0] + u * Math.sin(a), S[1] + u * Math.cos(a)], W = [E[0] + f * Math.sin(w), E[1] + f * Math.cos(w)];
  limb(c, [S, E, W], [26 * th, 22 * th, 16 * th], ch.skin, ch.skin2);
  c.save(); c.translate(W[0], W[1]); c.rotate(-w + (A.r || 0)); c.scale(th * 1.04, th * 1.04); hand(c, A.h || 'relax', ch.skin, ch.skin2, A.hold); c.restore();
  if (ch.bangles) for (let i = 0; i < 4; i++) { const k = .74 + i * .05, x = lerp(E[0], W[0], k), y = lerp(E[1], W[1], k), nx = Math.cos(w), ny = -Math.sin(w); line(c, `M ${x - nx * 19} ${y - ny * 19} L ${x + nx * 19} ${y + ny * 19}`, 8); line(c, `M ${x - nx * 18} ${y - ny * 18} L ${x + nx * 18} ${y + ny * 18}`, 5, i % 2 ? '#ffd23e' : '#e23a5a'); }
  if (ch.watch && side === 'far') { const x = lerp(E[0], W[0], .86), y = lerp(E[1], W[1], .86), nx = Math.cos(w), ny = -Math.sin(w); line(c, `M ${x - nx * 18} ${y - ny * 18} L ${x + nx * 18} ${y + ny * 18}`, 13); line(c, `M ${x - nx * 17} ${y - ny * 17} L ${x + nx * 17} ${y + ny * 17}`, 8, '#f2b824'); }
  if (ch.ribbon && side === 'far') { const x = lerp(E[0], W[0], .84), y = lerp(E[1], W[1], .84), nx = Math.cos(w), ny = -Math.sin(w); line(c, `M ${x - nx * 19} ${y - ny * 19} L ${x + nx * 19} ${y + ny * 19}`, 18); line(c, `M ${x - nx * 18} ${y - ny * 18} L ${x + nx * 18} ${y + ny * 18}`, 12, ch.ribbon); c.save(); c.translate(x - nx * 16, y - ny * 16); part(c, P('M 0 0 C -30 -26 -44 -12 -34 0 C -44 14 -28 26 0 0 M 0 0 L -30 40 L -14 44 L 4 4'), ch.ribbon, 0, { lw: 4 }); c.restore(); }
  const sl = ch.sleeve; if (sl > 0) {
    let pts, rad; if (sl <= 1) { const M = [lerp(S[0], E[0], sl), lerp(S[1], E[1], sl)]; pts = [S, M]; rad = [36 * th, 33 * th]; } else { const k = sl - 1, M = [lerp(E[0], W[0], k), lerp(E[1], W[1], k)]; pts = [S, E, M]; rad = [36 * th, 32 * th, 26 * th]; }
    limb(c, pts, rad, ch.sleeveC || ch.top, ch.sleeveC2 || ch.top2);
    const n = pts.length, A1 = pts[n - 1], A0 = pts[n - 2], L = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), dx = (A1[0] - A0[0]) / L, dy = (A1[1] - A0[1]) / L, r = rad[n - 1] - 4;
    if (ch.cuff) line(c, `M ${A1[0] - dy * r + dx * r * .2} ${A1[1] + dx * r + dy * r * .2} Q ${A1[0] + dx * r * .9} ${A1[1] + dy * r * .9} ${A1[0] + dy * r + dx * r * .2} ${A1[1] - dx * r + dy * r * .2}`, 7, ch.cuff);
  }
}
function leg(c, H, L, ch, far) {      // L = {a: thigh, k: knee bend back, f: foot turn}
  const T = ch.legU || 165, S = ch.legF || 160, a = L.a, w = a - L.k;
  const K = [H[0] + T * Math.sin(a), H[1] + T * Math.cos(a)], F = [K[0] + S * Math.sin(w), K[1] + S * Math.cos(w)], bare = ch.legBare ?? .82;
  c.save(); c.translate(F[0], F[1]); c.rotate(-w * .5 + (L.f || 0));      // foot
  if (ch.shoe) part(c, P('M -22 -10 C -28 6 -30 20 -24 27 L 52 27 C 60 20 50 6 30 2 C 16 -2 16 -8 18 -14 Z'), ch.shoe, ch.shoe2, { lw: 4 });
  else { part(c, P('M -17 -10 C -26 6 -28 18 -20 23 L 50 23 C 58 15 46 6 28 2 C 16 -2 15 -8 16 -14 Z'), ch.skin, ch.skin2, { lw: 4 }); if (ch.bare) line(c, 'M 30 10 L 34 18 M 39 10 L 43 18 M 21 8 L 25 16', 2.6, ch.skin2); else { part(c, P('M -25 19 L 55 19 C 60 24 58 29 52 29 L -20 29 C -27 28 -28 23 -25 19 Z'), ch.sandal || '#6b3a1e', 0, { lw: 3 }); line(c, 'M 14 20 C 16 8 26 4 38 8', 8, INK); line(c, 'M 14 20 C 16 8 26 4 38 8', 4.5, ch.sandal || '#6b3a1e'); } }
  c.restore();
  const M = [lerp(K[0], F[0], bare), lerp(K[1], F[1], bare)];
  limb(c, [K, F], [24, 17], ch.skin, ch.skin2); const r = ch.legR || [58, 46, 36];
  limb(c, [H, K, M], r, far ? ch.bot2 : ch.bot, ch.bot2); line(c, `M ${K[0] - 14} ${K[1] + 6} Q ${lerp(K[0], M[0], .4) + 6} ${lerp(K[1], M[1], .4)} ${M[0] - 8} ${M[1] + 6}`, 2.4, ch.botL || INK);
}
// ---------- head: origin at the neck joint, chin near y=-8, crown near y=-262
const MOUTH = {     // drawn at (40,-46)
  0: null, 1: 'M -20 -3 C -8 -8 8 -8 20 -4 C 14 8 -12 9 -20 -3 Z', 2: 'M -23 -6 C -8 -11 10 -11 23 -7 C 20 14 -14 17 -23 -6 Z', 3: 'M -25 -8 C -8 -13 12 -13 25 -9 C 24 26 -14 30 -25 -8 Z', 4: 'M -11 -8 C -4 -14 8 -14 12 -7 C 16 6 8 14 0 14 C -10 13 -15 2 -11 -8 Z', 5: 'M -31 -12 C -12 -3 14 -3 31 -13 C 27 17 -20 21 -31 -12 Z'
};
function mouth(c, m, mood, lip, x = 38, y = -45) {
  c.save(); c.translate(x, y);
  if (!m) { const k = mood === 'happy' ? 17 : mood === 'sad' ? -9 : mood === 'angry' ? -7 : 2; if (lip) { part(c, P(`M -18 0 C -8 -9 -2 -8 2 -5 C 7 -9 14 -7 21 0 C 12 ${8 + k * .5} -8 ${10 + k * .5} -18 0 Z`), lip, 0, { lw: 0 }); line(c, `M -20 ${-k * .3} Q 1 ${k} 22 ${-k * .3}`, 3); } else line(c, `M ${-20 - (k > 9 ? 6 : 0)} ${-k * .5} Q 1 ${k} ${22 + (k > 9 ? 6 : 0)} ${-k * .5}`, 4.5, '#7c2f26'); }
  else { const p = P(MOUTH[m]); if (lip) { c.strokeStyle = lip; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(p); } c.fillStyle = '#6e1620'; c.fill(p); c.save(); c.clip(p); if (m !== 4) { c.fillStyle = '#fff'; c.fillRect(-32, -16, 64, m === 1 ? 9 : m === 5 ? 20 : 13); } if (c.GAP && m !== 4) { c.fillStyle = '#4a0d14'; c.fillRect(1, -16, 13, m === 1 ? 9 : 14); } c.fillStyle = '#e2626a'; c.beginPath(); c.ellipse(2, m === 3 ? 21 : 15, 17, 9, 0, 0, TAU); c.fill(); c.restore(); if (!lip) line(c, p, 3.4); }
  c.restore();
}
function eyes(c, f, ch) {
  const { mood, blink = 0, gx = 0, gy = 0 } = f, k = ch.eyeS || 1;
  [[2, -136, 27, 19], [66, -138, 20, 18]].forEach(([x, y, rx, ry], i) => {
    rx *= k; ry *= k * (mood === 'shock' ? 1.22 : mood === 'angry' ? .86 : 1);
    if (f.eye === 'smile') { line(c, `M ${x - rx} ${y + 5} Q ${x} ${y - ry * 1.15} ${x + rx} ${y + 5}`, 6); return; }
    const top = lerp(-ry * 1.35, ry * .55, blink), p = P(`M ${x - rx} ${y + 3} Q ${x - 2} ${y + top} ${x + rx} ${y + 1} Q ${x + 2} ${y + ry * 1.3} ${x - rx} ${y + 3} Z`);
    c.fillStyle = '#fff'; c.fill(p); c.save(); c.clip(p); const ix = x + gx * rx * .45 + 2, iy = y + gy * ry * .4 - 1, r = 13.5 * k * (i ? .93 : 1) * (mood === 'shock' ? .78 : 1);
    c.fillStyle = '#4a2413'; c.beginPath(); c.arc(ix, iy, r, 0, TAU); c.fill(); c.fillStyle = '#120806'; c.beginPath(); c.arc(ix, iy, r * .58, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - r * .34, iy - r * .4, r * .27, 0, TAU); c.fill(); c.restore();
    line(c, `M ${x - rx} ${y + 3} Q ${x - 2} ${y + top} ${x + rx} ${y + 1}`, ch.female ? 6.5 : 5); line(c, `M ${x - rx * .7} ${y + ry * .5} Q ${x + 2} ${y + ry * .95} ${x + rx * .75} ${y + ry * .45}`, 1.8);
    if (ch.female) line(c, i ? `M ${x + rx - 2} ${y} l 8 -7` : `M ${x - rx + 1} ${y + 2} l -9 -6`, 4);
  });
  const B = { calm: [0, 0], happy: [-13, -9], sad: [-3, -13], angry: [9, 13], shock: [-17, 2], sly: [2, 8] }[mood] || [0, 0], t = B[1], bw = ch.browW || 8, col = ch.browC || INK;      // + tilt: inner ends down (angry)
  const br = (x0, y0, xm, ym, x1, y1) => { c.fillStyle = col; c.fill(P(`M ${x0} ${y0} Q ${xm} ${ym - bw} ${x1} ${y1} Q ${xm} ${ym + bw * .6} ${x0} ${y0} Z`)); line(c, `M ${x0} ${y0} Q ${xm} ${ym - bw * .2} ${x1} ${y1}`, bw * .55, col); };
  const y = -170 + B[0]; br(-28, y + 6 - t * .75, 2, y - 11, 27, y + 3 + t); br(49, y + 2 + t, 66, y - 12, 86, y + 5 - t * .6);
}
const HAIR = {
  man: ['M -82 -104 C -104 -168 -96 -252 -30 -270 C 40 -290 104 -258 96 -190 C 88 -206 78 -216 60 -222 C 24 -206 -16 -206 -44 -214 C -52 -194 -56 -172 -58 -146 L -66 -122 Z', 'M -30 -262 C -10 -272 14 -274 36 -266 M -70 -222 C -60 -244 -46 -252 -32 -256'],
  side: ['M -82 -104 C -106 -170 -92 -256 -22 -272 C 48 -286 106 -246 94 -184 C 86 -198 74 -208 56 -210 C 60 -218 58 -226 54 -230 C 26 -206 -20 -196 -48 -204 C -54 -186 -56 -168 -58 -146 L -66 -122 Z', 'M -8 -262 C -30 -250 -44 -236 -50 -218'],
  boy: ['M -82 -110 C -108 -176 -94 -250 -40 -266 L -30 -284 L -8 -270 L 12 -290 L 28 -270 L 54 -278 L 62 -258 C 98 -244 104 -212 94 -182 L 78 -204 L 60 -188 L 36 -206 L 10 -188 L -16 -206 L -44 -190 C -54 -178 -56 -164 -58 -146 L -66 -122 Z', ''],
  old: ['M -82 -98 C -100 -140 -98 -186 -78 -216 C -66 -206 -60 -190 -58 -160 L -58 -146 L -66 -118 Z', ''],
  lady: ['M -80 -104 C -108 -176 -92 -256 -20 -272 C 54 -284 104 -246 92 -168 C 84 -198 62 -218 34 -230 C 8 -206 -38 -190 -58 -146 L -66 -118 Z', 'M 34 -230 C 22 -246 8 -258 -8 -266 M 4 -214 C -20 -226 -44 -224 -64 -206'],
};
function head(c, f, ch) {
  const sk = ch.skin, s2 = ch.skin2; c.save(); c.rotate(f.tilt || 0); const hs = ch.headS || 1; c.scale(hs, hs);
  if (f.back) {
    part(c, P('M -70 -150 C -72 -60 -40 -14 4 -12 C 48 -14 78 -60 76 -150 Z'), sk, s2);
    part(c, P('M -76 -128 a 14 22 0 1 0 2 40 Z'), sk, 0); part(c, P('M 82 -128 a 14 22 0 1 1 -2 40 Z'), sk, 0);
    part(c, P(ch.female ? 'M -84 -110 C -112 -180 -84 -270 4 -272 C 92 -270 118 -180 90 -110 C 84 -60 50 -34 4 -34 C -42 -34 -78 -60 -84 -110 Z' : 'M -84 -110 C -110 -180 -84 -268 4 -270 C 92 -268 116 -180 90 -110 C 80 -66 60 -48 40 -52 L 4 -44 L -32 -52 C -54 -48 -74 -66 -84 -110 Z'), ch.hairC || '#1c1210', ch.hairC2 || '#33241d', { dx: 8, dy: 6 });
    if (ch.female) part(c, P('M -36 -70 a 42 38 0 1 0 82 0 a 42 38 0 1 0 -82 0 Z'), ch.hairC || '#1c1210', '#33241d', { dx: 6, dy: 5 });
    if (ch.hat) HATS[ch.hat](c, ch, true); c.restore(); return;
  }
  const hc = ch.hairC || '#1c1210', h2 = ch.hairC2 || '#372720';
  if (ch.female) { part(c, P('M -150 -118 a 44 46 0 1 0 88 -6 a 44 46 0 1 0 -88 6 Z'), hc, h2, { dx: 7, dy: 7 }); line(c, 'M -140 -136 C -122 -122 -104 -108 -76 -110', 2.5, '#5a4238'); }
  if (ch.pigtail) { part(c, P('M -78 -176 C -150 -200 -170 -120 -140 -66 C -128 -84 -120 -86 -108 -84 C -116 -120 -104 -140 -74 -146 Z'), hc, h2, { dx: 7, dy: 6 }); if (ch.pigtail !== 2) part(c, P('M -92 -178 l -20 -16 l 2 30 l -14 14 l 32 -4 Z'), '#ff4f7b', 0, { lw: 3 }); }
  const face = P(ch.face || 'M -72 -170 C -76 -112 -66 -66 -44 -40 C -24 -18 8 -8 36 -10 C 60 -13 78 -42 85 -84 C 90 -112 92 -156 86 -192 C 76 -238 -58 -240 -72 -170 Z');
  part(c, face, sk, s2, { dx: 9, dy: -4 });
  if (ch.cheek) { c.globalAlpha *= .35; c.fillStyle = ch.cheek; c.beginPath(); c.ellipse(-22, -86, 20, 13, 0, 0, TAU); c.ellipse(76, -88, 9, 11, 0, 0, TAU); c.fill(); c.globalAlpha /= .35; }
  if (ch.wrinkle) line(c, 'M -22 -198 Q 20 -206 60 -198 M -12 -186 Q 20 -193 52 -186', 2, s2);
  part(c, P('M -64 -146 C -92 -160 -104 -128 -92 -104 C -84 -90 -70 -92 -64 -100 Z'), sk, 0); line(c, 'M -72 -136 C -84 -138 -88 -122 -78 -108', 2.6);
  if (ch.earring) { c.fillStyle = '#ffcf33'; c.beginPath(); c.arc(-82, -86, 9, 0, TAU); c.fill(); line(c, 'M -73 -86 a 9 9 0 1 0 -18 0 a 9 9 0 1 0 18 0', 2.5); }
  if (ch.beard) part(c, P('M -64 -110 C -60 -50 -34 22 30 26 C 74 22 86 -44 88 -96 C 80 -74 70 -70 60 -72 C 40 -80 20 -78 6 -66 C -20 -62 -46 -78 -64 -110 Z'), ch.beard, ch.beard2, { dx: -6, dy: -8 });
  eyes(c, f, ch);
  if (ch.nose) { part(c, P('M 40 -130 C 52 -114 74 -100 72 -86 C 70 -72 46 -74 34 -82'), ch.skin, 0, { lw: 0 }); line(c, 'M 40 -130 C 52 -114 74 -100 72 -86 C 70 -72 46 -74 34 -82', 3.8); } else line(c, ch.kid ? 'M 46 -104 C 54 -98 54 -90 46 -88 C 42 -87 38 -89 36 -91' : ch.female ? 'M 44 -120 C 50 -108 56 -96 52 -90 C 48 -86 42 -86 38 -88' : 'M 40 -128 C 50 -112 62 -96 58 -86 C 53 -78 40 -78 32 -82', ch.female ? 3 : 3.6);
  c.GAP = f.gap; mouth(c, f.m || 0, f.mood === 'happy' || f.eye === 'smile' ? 'happy' : f.mood, ch.lip, 38, ch.mouthY || -43);
  const mu = ch.mus; if (mu === 'thin') { c.fillStyle = hc; c.fill(P('M 40 -72 C 22 -78 2 -68 -10 -54 C 6 -58 24 -58 40 -62 C 54 -58 66 -58 78 -56 C 70 -68 56 -78 40 -72 Z')); }
  if (mu === 'thick') part(c, P('M 40 -74 C 20 -84 -6 -70 -20 -44 C -2 -52 22 -50 40 -58 C 54 -50 70 -52 86 -46 C 78 -70 60 -84 40 -74 Z'), hc, h2, { dx: 0, dy: 6, lw: 3 });
  if (mu === 'curl') { part(c, P('M 40 -76 C 16 -90 -8 -66 -26 -58 C -44 -52 -54 -62 -48 -76 C -62 -70 -64 -48 -46 -40 C -22 -30 14 -50 40 -56 C 58 -50 74 -44 92 -52 C 108 -62 104 -82 94 -86 C 98 -74 92 -66 84 -68 C 68 -74 58 -86 40 -76 Z'), hc, h2, { dx: 0, dy: 7, lw: 3 }); }
  if (mu === 'white') part(c, P('M 40 -74 C 20 -84 -6 -70 -20 -44 C -2 -52 22 -50 40 -58 C 54 -50 70 -52 86 -46 C 78 -70 60 -84 40 -74 Z'), '#f4f1ea', '#cfc8bd', { dx: 0, dy: -5, lw: 3 });
  if (ch.hair) { const h = HAIR[ch.hair]; part(c, P(h[0]), hc, h2, { dx: 8, dy: 7 }); if (h[1]) line(c, h[1], 2.6, ch.hairL || '#5a4238'); }
  if (ch.sindoor) line(c, 'M 34 -230 L 24 -243', 7, '#d8232a');
  if (ch.bindi) { c.fillStyle = '#d8232a'; c.beginPath(); c.arc(40, -172, 7, 0, TAU); c.fill(); }
  if (ch.tilak) { c.fillStyle = '#d8232a'; c.fill(P('M 35 -206 L 47 -206 L 43 -168 L 39 -168 Z')); }
  if (ch.glass) { line(c, 'M -34 -138 a 34 31 0 1 0 68 0 a 34 31 0 1 0 -68 0 M 42 -139 a 25 29 0 1 0 50 0 a 25 29 0 1 0 -50 0 M 34 -142 Q 38 -148 42 -142 M -34 -142 L -70 -134', 7, INK); line(c, 'M -34 -138 a 34 31 0 1 0 68 0 a 34 31 0 1 0 -68 0 M 42 -139 a 25 29 0 1 0 50 0 a 25 29 0 1 0 -50 0 M 34 -142 Q 38 -148 42 -142 M -34 -142 L -70 -134', 3.4, '#e6b437'); }
  if (ch.mask) { c.save(); c.globalCompositeOperation = 'source-over'; const m = P('M -74 -170 C -20 -182 50 -182 92 -168 L 90 -112 C 60 -98 48 -104 38 -118 C 20 -98 -30 -96 -72 -116 Z M -27 -136 a 29 21 0 1 0 58 0 a 29 21 0 1 0 -58 0 M 45 -138 a 21 20 0 1 0 42 0 a 21 20 0 1 0 -42 0'); c.fillStyle = '#17151c'; c.fill(m, 'evenodd'); c.restore(); }
  if (ch.nath) { line(c, 'M 42 -88 a 12 13 0 1 0 12 -4', 3.6, '#e8b020'); }
  if (ch.hat) HATS[ch.hat](c, ch);
  if (ch.sehra) for (let i = 0; i < 0; i++) ;
  if (f.soot) { c.save(); c.globalAlpha *= .72; c.fillStyle = '#2b2522'; [[-26, -84, 24, 13, .3], [66, -70, 16, 10, -.4], [18, -196, 26, 9, .1], [10, -22, 20, 9, 0], [56, -112, 8, 14, .4]].forEach(([x, y, a, b, r]) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + a, y + b * .6, a * .4, b * .4, r, 0, TAU); c.fill(); }); c.restore(); }
  if (f.tear) { const k = f.tear % 1; c.globalAlpha *= 1 - k * k; part(c, P(`M -4 ${-112 + k * 62} c -9 15 -5 22 1 22 c 7 0 9 -8 -1 -22 Z`), '#9fdcff', 0, { lw: 2.5 }); c.globalAlpha /= (1 - k * k) || 1; }
  c.restore();
}
const HATS = {
  pagdi(c, ch, back) {      // wrapped cloth turban
    const a = ch.hatC, b = ch.hatC2; if (!back) part(c, P('M -96 -196 C -134 -168 -140 -110 -126 -64 C -114 -72 -104 -72 -96 -68 C -104 -112 -96 -148 -78 -172 Z'), a, b);
    part(c, P('M -94 -178 C -112 -252 -66 -312 6 -314 C 82 -314 118 -258 100 -186 C 70 -222 -40 -226 -94 -178 Z'), a, b);
    part(c, P('M -98 -170 C -108 -196 -100 -216 -84 -226 C -30 -254 66 -248 104 -200 C 108 -188 106 -178 100 -172 C 60 -212 -44 -214 -98 -170 Z'), a, b, { dy: -7, dx: -3 });
    line(c, 'M -84 -262 C -30 -286 60 -262 102 -214 M -56 -294 C 4 -300 72 -278 100 -236 M -96 -196 C -40 -230 60 -226 104 -188', 2.8);
  },
  topi(c, ch) { part(c, P('M -90 -196 C -94 -234 -84 -276 -70 -290 C -20 -304 58 -302 84 -284 C 98 -262 100 -230 96 -200 C 60 -218 -40 -220 -90 -196 Z'), ch.hatC, ch.hatC2); line(c, 'M -88 -212 C -40 -234 60 -232 97 -214', 7, ch.hatB || '#d9a321'); line(c, 'M -70 -290 C -20 -276 50 -276 84 -284', 2.6); },
  pallu(c, ch, back) { part(c, P('M 84 -256 C 60 -262 34 -252 20 -240 C -20 -222 -46 -186 -50 -130 C -52 -90 -58 -50 -54 16 L -128 40 C -118 -60 -134 -186 -92 -244 C -48 -302 52 -304 84 -256 Z'), ch.hatC, ch.hatC2, { dx: 7, dy: -5 }); line(c, 'M 84 -256 C 60 -262 34 -252 20 -240 C -20 -222 -46 -186 -50 -130 C -52 -90 -58 -50 -54 16', 9, ch.hatB || '#ffd23e'); line(c, 'M -98 -150 C -90 -90 -96 -30 -92 24 M -74 -190 C -78 -120 -78 -40 -74 14', 2.4); },
  gamcha(c, ch) { part(c, P('M -94 -186 C -98 -222 -70 -254 6 -258 C 80 -256 102 -220 98 -186 C 60 -214 -40 -216 -94 -186 Z'), ch.hatC, ch.hatC2, { dy: -6 }); line(c, 'M -92 -206 C -40 -236 50 -234 97 -204', 3); },
};
// ---------- bodies
function checks(c, path, col, step = 17) { c.save(); c.clip(path); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let i = -400; i < 400; i += step) { c.moveTo(i, -900); c.lineTo(i + 30, 0); c.moveTo(-400, i * 1.5 - 450); c.lineTo(400, i * 1.5 - 456); } c.stroke(); c.restore(); }
const TORSO = {
  kurta(c, ch, back) {
    part(c, P('M -50 -716 C -82 -710 -100 -692 -101 -660 L -97 -490 C -98 -430 -106 -380 -112 -318 C -52 -300 52 -300 110 -318 C 106 -380 96 -436 92 -492 L 95 -660 C 93 -692 74 -710 50 -716 C 24 -700 -24 -700 -50 -716 Z'), ch.top, ch.top2);
    line(c, 'M -84 -500 C -60 -480 -40 -478 -22 -482 M 80 -470 C 66 -458 50 -454 40 -456 M -70 -360 C -66 -390 -62 -410 -54 -430 M 62 -352 C 62 -384 58 -410 50 -436', 2.6);
    if (!back) { part(c, P('M -6 -704 L 34 -704 L 30 -586 L 10 -586 Z'), ch.top, ch.top2, { lw: 3 }); c.fillStyle = '#fff'; [-676, -646, -616].forEach(y => { c.beginPath(); c.arc(19, y, 4.6, 0, TAU); c.fill(); line(c, `M 23.6 ${y} a 4.6 4.6 0 1 0 -9.2 0 a 4.6 4.6 0 1 0 9.2 0`, 1.8); }); }
  },
  patch(c, x, y, w, h, col, r = 0) { c.save(); c.translate(x, y); c.rotate(r); part(c, P(`M ${-w} ${-h} L ${w} ${-h + 4} L ${w - 3} ${h} L ${-w + 3} ${h - 3} Z`), col, 0, { lw: 3 }); c.setLineDash([7, 6]); line(c, `M ${-w + 7} ${-h + 7} L ${w - 7} ${-h + 10} L ${w - 9} ${h - 7} L ${-w + 9} ${h - 9} Z`, 2.2, '#fff6dd'); c.setLineDash([]); c.restore(); },
  scarf(c, ch) {      // gamcha round the neck
    const L = P('M -54 -722 C -72 -690 -76 -640 -74 -590 L -78 -474 L -30 -470 L -24 -590 C -24 -640 -16 -680 4 -700 C -10 -716 -30 -724 -54 -722 Z'), R = P('M 54 -722 C 74 -690 76 -640 72 -590 L 78 -512 L 38 -506 L 30 -590 C 32 -640 22 -680 4 -700 C 18 -716 36 -724 54 -722 Z');
    part(c, L, ch.scarf, ch.scarf2); checks(c, L, ch.scarfL); line(c, L, 4); part(c, R, ch.scarf, ch.scarf2); checks(c, R, ch.scarfL); line(c, R, 4);
    for (let i = 0; i < 5; i++) { line(c, `M ${-76 + i * 11} -472 l 0 13`, 3, ch.scarf2); line(c, `M ${40 + i * 9} -508 l 0 12`, 3, ch.scarf2); }
  },
  seth(c, ch) {      // round belly: long kurta, open waistcoat, gold chains
    part(c, P('M -58 -716 C -112 -704 -128 -668 -134 -600 C -158 -520 -162 -440 -140 -372 C -136 -340 -138 -318 -140 -300 C -60 -280 70 -280 146 -300 C 144 -322 146 -346 152 -376 C 182 -446 174 -530 136 -606 C 128 -672 108 -706 58 -716 C 28 -700 -28 -700 -58 -716 Z'), ch.top, ch.top2);
    line(c, 'M -100 -372 C -30 -348 70 -348 120 -376 M 30 -590 L 34 -420', 2.8);
    part(c, P('M -58 -718 C -112 -704 -128 -668 -134 -600 C -160 -520 -162 -440 -142 -368 C -118 -358 -84 -354 -58 -356 C -44 -440 -40 -560 -14 -690 C -30 -700 -44 -708 -58 -718 Z'), ch.vest, ch.vest2); part(c, P('M 58 -718 C 108 -706 128 -672 136 -606 C 174 -530 182 -446 154 -372 C 142 -364 128 -360 114 -360 C 112 -450 88 -570 48 -690 C 50 -700 54 -710 58 -718 Z'), ch.vest, ch.vest2);
    [-560, -500, -440].forEach(y => { c.fillStyle = '#f7c93a'; c.beginPath(); c.arc(-62 + (y + 560) * -.02, y, 7, 0, TAU); c.fill(); line(c, `M -55 ${y} a 7 7 0 1 0 -14 0 a 7 7 0 1 0 14 0`, 2); });
    line(c, 'M -32 -706 C -28 -620 10 -570 24 -570 C 44 -572 62 -630 50 -704', 9, INK); line(c, 'M -32 -706 C -28 -620 10 -570 24 -570 C 44 -572 62 -630 50 -704', 5.5, '#ffcf33');
    line(c, 'M -24 -704 C -16 -650 10 -626 22 -626 C 34 -628 44 -660 42 -702', 7, INK); line(c, 'M -24 -704 C -16 -650 10 -626 22 -626 C 34 -628 44 -660 42 -702', 4, '#ffcf33');
    part(c, P('M 12 -574 h 26 v 26 l -13 12 l -13 -12 Z'), '#ffcf33', '#d89a14', { lw: 3, dx: -4 });
  },
  saree(c, ch, back) {
    if (!SIT) { part(c, P('M -92 -440 C -104 -300 -122 -140 -128 -22 C -60 0 66 0 128 -22 C 120 -150 100 -310 88 -440 Z'), ch.sari, ch.sari2);      // skirt
    line(c, 'M -128 -26 C -60 -4 66 -4 128 -26', 17, INK); line(c, 'M -127 -28 C -60 -6 66 -6 127 -28', 12, ch.border);
    line(c, 'M 20 -430 C 16 -300 14 -150 10 -34 M 38 -430 C 40 -300 42 -150 44 -34 M 56 -426 C 64 -300 72 -160 78 -40 M -50 -400 C -66 -270 -74 -160 -80 -40', 2.6); }
    part(c, P('M -46 -716 C -76 -710 -92 -690 -90 -656 C -84 -600 -78 -560 -78 -520 L -92 -436 C -40 -420 40 -420 90 -436 L 72 -520 C 80 -570 88 -610 88 -656 C 86 -690 70 -710 46 -716 C 24 -694 -20 -694 -46 -716 Z'), ch.top, ch.top2);
    if (!back) { part(c, P('M -78 -530 C -40 -516 40 -516 74 -530 L 82 -486 C 40 -470 -40 -470 -84 -486 Z'), ch.skin, ch.skin2, { lw: 3 }); }
    part(c, P(back ? 'M -60 -716 C -90 -640 -100 -460 -84 -360 L 90 -420 C 70 -520 30 -640 6 -712 Z' : 'M -48 -718 C -84 -712 -98 -690 -96 -650 C -92 -600 -74 -540 -96 -430 C -30 -400 50 -410 92 -444 C 92 -470 84 -500 76 -520 C 40 -560 10 -640 0 -700 Z'), ch.sari, ch.sari2);
    line(c, back ? 'M 6 -712 C 30 -640 70 -520 90 -420' : 'M 0 -700 C 10 -640 40 -560 76 -520 C 84 -500 92 -470 92 -444', 14, INK); line(c, back ? 'M 6 -712 C 30 -640 70 -520 90 -420' : 'M 0 -700 C 10 -640 40 -560 76 -520 C 84 -500 92 -470 92 -444', 9, ch.border);
    c.fillStyle = ch.border; [[-62, -650], [-40, -590], [-60, -520], [-20, -520], [10, -470], [-50, -454], ...(SIT ? [] : [[-92, -330], [-30, -320], [-100, -210], [-40, -190], [-104, -90], [-50, -80], [94, -200], [96, -100]])].forEach(([x, y]) => { for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + 6 * Math.cos(i * 1.257), y + 6 * Math.sin(i * 1.257), 3, 0, TAU); c.fill(); } });
    if (!back && ch.mangal) { line(c, 'M -30 -708 C -14 -650 14 -640 24 -640 C 36 -642 46 -664 46 -706', 5); c.fillStyle = '#ffcf33'; c.beginPath(); c.arc(22, -634, 9, 0, TAU); c.fill(); line(c, 'M 31 -634 a 9 9 0 1 0 -18 0 a 9 9 0 1 0 18 0', 2.4); }
  },
  shirt(c, ch, back) {
    part(c, P('M -50 -716 C -82 -710 -100 -692 -101 -660 L -96 -490 L -94 -392 C -50 -380 50 -380 90 -392 L 92 -490 L 95 -660 C 93 -692 74 -710 50 -716 C 24 -700 -24 -700 -50 -716 Z'), ch.top, ch.top2);
    if (ch.stripe) { c.save(); c.clip(P('M -98 -660 L -94 -395 L 88 -395 L 93 -660 Z')); c.fillStyle = ch.stripe; for (let y = -650; y < -390; y += 52) c.fillRect(-120, y, 240, 22); c.restore(); line(c, 'M -50 -716 C -82 -710 -100 -692 -101 -660 L -96 -490 L -94 -392 C -50 -380 50 -380 90 -392 L 92 -490 L 95 -660 C 93 -692 74 -710 50 -716', 4); }
    else if (!back) { line(c, 'M 22 -698 L 20 -390', 3); c.fillStyle = '#fff'; [-650, -590, -530, -470].forEach(y => { c.beginPath(); c.arc(28, y, 4.6, 0, TAU); c.fill(); }); part(c, P('M -40 -720 L 20 -696 L -20 -664 L -58 -706 Z'), ch.top, 0, { lw: 3 }); part(c, P('M 46 -720 L 22 -696 L 52 -668 L 66 -706 Z'), ch.top, 0, { lw: 3 }); }
    line(c, 'M -84 -480 C -60 -462 -46 -460 -30 -464 M 80 -450 C 66 -440 54 -438 44 -440', 2.6);
  },
  frock(c, ch) {
    if (SIT) { c.save(); c.beginPath(); c.rect(-300, -900, 600, 900 - 262); c.clip(); }
    part(c, P('M -46 -716 C -76 -710 -90 -690 -88 -656 L -80 -500 C -110 -420 -140 -320 -156 -230 C -70 -206 80 -206 160 -230 C 140 -330 110 -420 82 -500 L 88 -656 C 86 -690 70 -710 46 -716 C 24 -700 -24 -700 -46 -716 Z'), ch.top, ch.top2);
    line(c, 'M -82 -502 C -40 -488 40 -488 84 -502', 18, INK); line(c, 'M -82 -502 C -40 -488 40 -488 84 -502', 12, ch.stripe || '#fff'); line(c, 'M -40 -480 C -56 -400 -70 -310 -78 -230 M 10 -484 L 6 -222 M 52 -480 C 66 -400 76 -310 84 -226', 2.6); if (SIT) c.restore();
  },
};
const NEUTRAL = { near: { a: -.08, b: .12, h: 'relax' }, far: { a: .1, b: .14, h: 'relax' }, legs: [{ a: -.07, k: .02 }, { a: .1, k: .02 }] };
// pose: near/far arms, legs, bob, lean, face {mood,m,blink,gx,gy,tilt,eye,back,tear}
let SIT = false;
function character(c, ch, p = {}) {
  const f = p.face || {}, back = f.back, near = p.near || NEUTRAL.near, far = p.far || NEUTRAL.far, legs = p.legs || NEUTRAL.legs, sx = ch.shX || 80, sy = -668;
  c.save(); c.translate(0, (p.bob || 0) + (p.sit ? 268 : 0)); SIT = !!p.sit;
  if (p.sit) { const lp = ch.lap || (ch.body === 'saree' ? ch.sari : ch.body === 'frock' ? ch.top : ch.bot), l2 = ch.body === 'saree' ? ch.sari2 : ch.body === 'frock' ? ch.top2 : ch.bot2; p.lapDraw = () => { const k = ch.body === 'seth' ? 1.2 : 1; c.save(); if (p.lean) { c.translate(0, -352); c.rotate(-p.lean); c.translate(0, 352); } c.translate(0, -268); c.scale(k, 1); part(c, P('M -186 -34 C -200 -92 -110 -128 0 -118 C 110 -128 200 -92 186 -34 C 180 4 120 8 40 0 L -40 0 C -120 8 -180 4 -186 -34 Z'), lp, l2); line(c, 'M -150 -84 C -80 -64 -20 -40 40 -4 M 150 -84 C 110 -70 60 -52 22 -28', 3); if (ch.border) { line(c, 'M -178 -14 C -110 10 110 10 178 -14', 12); line(c, 'M -178 -14 C -110 10 110 10 178 -14', 7, ch.border); } c.restore(); }; }
  else if (ch.body !== 'saree') { const hy = -352, hx = ch.hipX || 40; if (ch.body === 'frock') { c.save(); } leg(c, [hx, hy], legs[1], ch, true); leg(c, [-hx, hy], legs[0], ch); if (ch.body === 'frock') c.restore(); }
  else { part(c, P('M 20 -26 L 84 -26 C 96 -10 92 2 80 3 L 24 3 Z'), ch.skin, ch.skin2, { lw: 3.5 }); part(c, P('M -70 -26 L -8 -26 C 6 -10 4 2 -8 3 L -66 3 Z'), ch.skin, ch.skin2, { lw: 3.5 }); }
  c.save(); c.translate(0, -352); c.rotate(p.lean || 0); c.translate(0, 352);
  if (!p.farFront) arm(c, [sx, sy], far, ch, 'far');
  const nk = P('M -30 -742 L -34 -700 C -20 -676 34 -676 44 -700 L 40 -742 Z'); part(c, nk, ch.skin2, 0, { lw: 4 });
  if (p.sit && ch.body === 'saree') part(c, P('M -88 -452 L 86 -452 L 104 -340 L -104 -340 Z'), ch.sari, ch.sari2, { lw: 5 });      // waist of a sitting saree
  TORSO[ch.body](c, ch, back); if (ch.body !== 'seth' && !back) { part(c, P('M -28 -722 L -30 -708 C -14 -684 28 -684 40 -708 L 38 -722 Z'), ch.skin, ch.skin2, { lw: 0 }); line(c, 'M -30 -708 C -14 -684 28 -684 40 -708', 3.4); }
  if (ch.scarf && !back) TORSO.scarf(c, ch);
  if (ch.extra && !back) ch.extra(c, p);
  if (p.sit) p.lapDraw();
  if (p.farFront) arm(c, [sx, sy], far, ch, 'far');
  if (p.mid) p.mid(c);
  c.save(); c.translate(4 + (f.hx || 0), -722 + (f.hy || 0)); head(c, f, ch); c.restore();
  if (!p.nearBack) arm(c, [-sx, sy], near, ch, 'near');
  c.restore(); c.restore();
}
function walkLegs(ph, A = .42) { const L = q => { const s = Math.sin(q); return { a: A * s, k: .1 + .62 * Math.max(0, Math.cos(q)) * .9, f: s > 0 ? -.12 * s : -.35 * s * .6 }; }; return [L(ph), L(ph + Math.PI)]; }
