// Director: turns timeline.json (lines, beats, stage directions) + the scene table SC into frames.
const W = 1920, H = 1080; let TL, BG = {};
const HOLD = { a: .34, b: 1.75, h: 'fist', r: .5 }, NEAR0 = { a: -.08, b: .14, h: 'relax' }, FAR0 = { a: .1, b: .16, h: 'relax' };
const GEST = {
  rest: [NEAR0, FAR0], ask: [NEAR0, { a: .62, b: .95, h: 'palm' }], open: [{ a: .05, b: .5, h: 'palm' }, { a: .75, b: .7, h: 'palm' }], pt: [{ a: -.05, b: 1.3, h: 'fist' }, { a: 1.05, b: .42, h: 'point' }],
  up: [NEAR0, { a: .5, b: 2.0, h: 'point' }], chest: [{ a: .12, b: 1.75, h: 'palm' }, FAR0], two: [{ a: .45, b: 1.35, h: 'palm' }, { a: .85, b: 1.1, h: 'palm' }], fist: [{ a: -.05, b: 1.6, h: 'fist' }, { a: .35, b: 1.6, h: 'fist' }],
  hold: [NEAR0, HOLD], pray: [{ a: .3, b: 1.9, h: 'palm' }, { a: .02, b: 2.15, h: 'palm' }], hug: [{ a: 1.1, b: .5, h: 'palm' }, { a: 1.2, b: .5, h: 'palm' }], wave: [NEAR0, { a: 1.75, b: 1.0, h: 'palm' }], cross: [{ a: .3, b: 1.5, h: 'fist' }, { a: -.25, b: 1.75, h: 'fist' }], mouthc: [{ a: .44, b: 2.2, h: 'palm', r: .8 }, FAR0], nat: [NEAR0, FAR0],
};
const ALT = { open: 'chest', ask: 'open', up: 'open', chest: 'ask', two: 'ask', pt: 'up', rest: 'ask', nat: 'ask', fist: 'pt' };
const MOODS = ['calm', 'happy', 'sad', 'angry', 'shock', 'sly'];
function mix(x, y, k) { return typeof y === 'number' ? lerp(typeof x === 'number' ? x : 0, y, k) : typeof y === 'object' && y && !Array.isArray(y) ? Object.fromEntries(Object.keys(y).map(q => [q, mix(x?.[q], y[q], k)])) : k > .45 ? y : x; }
function kf(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) { const [a, A, d = .3] = K[i + 1], k = ease((t - (a - d)) / d); return k <= 0 ? K[i][1] : mix(K[i][1], A, k); } return K[K.length - 1][1]; }
const blink = (t, seed) => { const T = 2.9 + (seed % 5) * .23, q = (t + seed * 1.37) % T; return q < .16 ? Math.sin(q / .16 * Math.PI) : 0; };
const breathe = (t, s = 0) => Math.sin(t * 2.1 + s) * 2.2, hash = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) & 1023, 7);
const pop = k => { k = clamp(k); return k <= 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };
const say = (l, t) => l && t >= l.t0 && t < l.t1 ? l.m[Math.min(l.m.length - 1, Math.floor((t - l.t0) * TL.fps + 1e-6))] : 0;
function tint(c, col, a, mode = 'multiply') { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
function bgd(c, n, w = W, h = H, x = 0, y = 0) { c.drawImage(BG[n], x, y, w, h); }
const blurC = {}; function blurBg(c, n, px = 10, br = 1) { const k = n + px + br; if (!blurC[k]) { const o = blurC[k] = new OffscreenCanvas(W, H), g = o.getContext('2d'); g.filter = `blur(${px}px) brightness(${br})`; g.drawImage(BG[n], -40, -30, W + 80, H + 60); } c.drawImage(blurC[k], 0, 0); }
function put(c, n, x, y, s, p, flip, sh = 1) { const ch = typeof n === 'string' ? CAST[n] : n; if (sh) shadow(c, x, y, (p.sit ? 230 : 190) * s * (ch.body === 'seth' ? 1.25 : 1), .3); c.save(); c.translate(x, y); if (p.rot) c.rotate(p.rot); c.scale(flip ? -s : s, s); character(c, ch, p); c.restore(); }
// ---------- scene state
function view(sc) {      // lines and beats of one scene, prepared once
  if (sc.v) return sc.v; const lines = TL.lines.filter(l => l.sc === sc.id), def = SC[sc.id] || {}, cast = def.cast || {}, who = { K: 'kaudi', B: 'bhola', C: 'chanda', D: 'dadi', H: 'harpal', F: 'fufa', G: 'gangu', T: 'chor', V: 'ramu', S: 'suraj', ...(def.who || {}) };
  const v = sc.v = { id: sc.id, t0: sc.t0, t1: sc.t1, lines, def, cast, who, acts: {}, b: n => sc.beats[n] === undefined ? 1e9 : sc.beats[n] };
  for (const n in cast) { const mood0 = cast[n].mood || 'calm', g0 = cast[n].g || 'rest', M = [[-1e9, mood0]], G = [[sc.t0 - 1, g0]]; lines.forEach((l, i) => { const next = lines[i + 1];
      if (who[l.sp] === n) { const m = l.dir.find(d => MOODS.includes(d)) || mood0, g = l.dir.find(d => GEST[d]) || 'nat', D = l.t1 - l.t0; M.push([l.t0 - .05, m]); G.push([l.t0 + .18, g]); if (D > 2.6 && ALT[g]) { G.push([l.t0 + D * .45, ALT[g]]); if (D > 5) G.push([l.t0 + D * .72, g]); } if (g !== 'hold' && !(next && who[next.sp] === n)) G.push([l.t1 + .45, g0]); }
      l.dir.filter(d => d[0] === '@').forEach(d => { const [a, m] = d.slice(1).split('='); if (a === n) M.push([l.t0 + .25, m]); }); }); v.acts[n] = { M, G }; }
  return v;
}
function lineAt(v, t) { let l = null; for (const q of v.lines) if (t >= q.t0 - .08) l = q; return l; }
function actorBox(v, n, t) { const a = v.cast[n]; return { x: val(a.x, t, v), y: val(a.y, t, v), s: val(a.s, t, v) ?? .66, sit: val(a.sit, t, v), hx: 0 }; }
const val = (q, t, v) => typeof q === 'function' ? q(t, v) : q;
function drawActor(c, v, n, t) {
  const a = v.cast[n]; if (val(a.show, t, v) === false || a.draw === false) return; const { x, y, s, sit } = actorBox(v, n, t), l = lineAt(v, t), sp = l && v.who[l.sp], me = sp === n, on = me && t < l.t1, A = v.acts[n], seed = hash(n);
  let mood = A.M[0][1]; for (const [q, m] of A.M) if (t >= q) mood = m; mood = val(a.moodAt, t, v) || mood;
  const flip = !!val(a.f, t, v), held = val(a.item, t, v), hands = i => kf(t, A.G.map(([q, g]) => [q, GEST[g][i]])); let near = hands(0), far = hands(1);
  if (on) { far = { ...far, b: far.b + Math.sin(t * 5.3) * .09, a: far.a + Math.sin(t * 3.1) * .04 }; near = { ...near, b: near.b + Math.sin(t * 4.3) * .05 }; }
  if (held) { const H1 = { ...HOLD, ...(held.pose || {}), hold: held.draw }; if (held.hand === 'far') far = H1; else near = H1; }
  const lk = sp && !me && v.cast[sp] ? (val(v.cast[sp].x, t, v) > x ? 1 : -1) * (flip ? -1 : 1) * .75 : .45, m = me ? say(l, t) : 0, walk = val(a.walk, t, v), ph = t * (a.rate || 9), saree = ['saree', 'frock'].includes(CAST[val(a.as, t, v) || n].body), still = !me && (mood === 'happy') ? (Math.floor(t / 2.3 + seed) % 3 === 0 ? 5 : 0) : 0;
  const p = { bob: breathe(t, seed) - (walk ? Math.abs(Math.sin(ph)) * (walk > 1 ? 26 : 9) : 0), sit, near, far, lean: (walk > 1 ? .1 : 0) + (CAST[val(a.as, t, v) || n] === CAST.dadi ? .07 : 0), legs: walk && !saree ? walkLegs(ph, walk > 1 ? .55 : .38) : undefined, rot: val(a.rot, t, v),
    face: { mood, m: m || still, blink: mood === 'shock' ? 0 : blink(t, seed), gx: lk, gy: 0, tilt: (on ? Math.sin(t * 5.1) * .028 + (m === 3 ? -.018 : 0) : Math.sin(t * 1.4 + seed) * .012) + (mood === 'sad' && !on ? .06 : 0), hy: on ? -Math.abs(Math.sin(t * 6.3)) * 3 : 0, gap: a.gap && val(a.gap, t, v), tear: val(a.tear, t, v) ? t * .55 + .2 : 0, soot: a.soot } };
  if (walk > 1) { p.near = { a: Math.sin(ph) * .7, b: 1.2, h: 'fist' }; p.far = { a: -Math.sin(ph) * .7, b: 1.2, h: 'fist' }; }
  if (a.p) Object.assign(p, a.p(t, v, p) || {}); if (a.face) Object.assign(p.face, a.face(t, v, p) || {});
  const al = val(a.alpha, t, v), cy = val(a.clipY, t, v); c.save(); if (cy) { c.beginPath(); c.rect(-500, -900, 3000, 900 + cy); c.clip(); } if (al !== undefined) c.globalAlpha = al; put(c, val(a.as, t, v) || n, x, y, s, p, flip, a.sh ?? 1); c.restore(); if (a.after) a.after(c, t, v, { x, y, s, flip });
}
// ---------- camera: one shot per line, slow push inside every shot
function frameFor(v, i) {
  const l = v.lines[i], t = l.t0 + .3, sp = v.who[l.sp], tok = l.dir.find(d => ['w', 'cu', '2'].includes(d) || (d === 'hold' && l.sp === 'N') || d.startsWith('x:')) || 'w', wide = v.def.wide || [960, 540, 1.0], cu = (n, k = 1) => { const q = actorBox(v, n, l.t0 + (l.t1 - l.t0) * .5), dir = val(v.cast[n].f, t, v) ? -1 : 1, top = q.y - 1010 * q.s + (q.sit ? 268 * q.s : 0), big = CAST[n].body === 'seth' ? 1.14 : 1, z = Math.min(2.5, 1080 / (740 * big * q.s)) * k; return [q.x + dir * 60 * q.s, top + 1080 / z / 2 - 85 * q.s, z]; };
  if (v.def.cams && v.def.cams[l.id]) return v.def.cams[l.id];
  if (tok === 'hold' && i) { const [x, y, z] = frameFor(v, i - 1); return [x, y, z * 1.07]; }
  if (tok.startsWith('x:') && v.cast[tok.slice(2)]) return cu(tok.slice(2), .92);
  if (tok === 'cu' && v.cast[sp]) return cu(sp);
  if (tok === '2' && v.cast[sp]) { let o = null; for (let j = i - 1; j >= 0 && !o; j--) { const q = v.who[v.lines[j].sp]; if (q !== sp && v.cast[q]) o = q; } if (!o) for (let j = i + 1; j < v.lines.length && !o; j++) { const q = v.who[v.lines[j].sp]; if (q !== sp && v.cast[q]) o = q; } if (!o) return cu(sp, .8); const a = actorBox(v, sp, t), b = actorBox(v, o, t), s = Math.max(a.s, b.s), z = clamp(1920 / (Math.abs(a.x - b.x) + 700 * s), 1.05, 1.75); return [(a.x + b.x) / 2, Math.min(a.y - (a.sit ? 742 : 1010) * a.s, b.y - (b.sit ? 742 : 1010) * b.s) - 70 * s + 540 / z, z]; }
  return wide;
}
const inset = (v, t) => (v.def.ins || []).find(i => { const b = typeof i.at === 'function' ? i.at(v) : v.b(i.at); return t >= b + (i.from || 0) && t < b + val(i.to, t, v); });
function sceneFrame(c, sc, t) {
  const v = view(sc), D = v.def, ins = inset(v, t); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  if (ins) { const b = (typeof ins.at === 'function' ? ins.at(v) : v.b(ins.at)) + (ins.from || 0); cam(c, ins.cam || [960, 540, 1.02, 1.12], (t - b) / (Math.min(val(ins.to, t, v), v.t1 - b + (ins.from || 0)) - (ins.from || 0))); ins.draw(c, t - b, v, t); c.setTransform(1, 0, 0, 1, 0, 0); if (ins.top) ins.top(c, t, v); if (D.top && !ins.noTop) D.top(c, t, v); return; }
  let i = -1; v.lines.forEach((l, k) => { if (t >= l.t0 - .08) i = k; }); const l = v.lines[Math.max(0, i)], a = i <= 0 ? v.t0 : l.t0 - .08, b = i + 1 < v.lines.length && i >= 0 ? v.lines[i + 1].t0 - .08 : v.t1, k = clamp((t - a) / Math.max(.5, b - a)), f0 = D.camAt && D.camAt(t, v), f = f0 || frameFor(v, Math.max(0, i));
  const z = f0 ? f[2] : f[2] * (1 + Math.min(.09, .02 * (b - a)) * k) * 1.01; cam(c, [f[0], f[1], z, z], 0, v.def.bw); if (D.shake) { const q = D.shake(t, v); if (q) c.translate(Math.sin(t * 71) * q, Math.cos(t * 83) * q); }
  if (D.bg) typeof D.bg === 'function' ? D.bg(c, t, v) : bgd(c, D.bg); if (D.under) D.under(c, t, v);
  const names = Object.keys(v.cast).sort((p, q) => (v.cast[p].z ?? val(v.cast[p].y, t, v)) - (v.cast[q].z ?? val(v.cast[q].y, t, v))); let ov = D.mid ? D.mid : null; for (const n of names) { if (ov && (v.cast[n].z ?? val(v.cast[n].y, t, v)) > (D.midY ?? 0)) { ov(c, t, v); ov = null; } drawActor(c, v, n, t); } if (ov) ov(c, t, v);
  if (D.over) D.over(c, t, v); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (D.night) tint(c, '#5a5f9c', D.night); if (D.top) D.top(c, t, v);
}
function cam(c, [x, y, z0, z1 = z0], k, bw = W) { const z = lerp(z0, z1, ease(k) * .5 + clamp(k) * .5), X = clamp(x, W / 2 / z, bw - W / 2 / z), Y = clamp(y, H / 2 / z, H - H / 2 / z); c.setTransform(z, 0, 0, z, W / 2 - X * z, H / 2 - Y * z); }
function frame(c, t) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; let s = TL.scenes[0]; for (const q of TL.scenes) if (t >= q.t0 - 1e-4) s = q; sceneFrame(c, s, t); }
