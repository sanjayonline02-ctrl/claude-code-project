import { THREE, Post, makeChar, U, clamp, lerp, inv, smooth, easeOut, easeIO, back, noise, hash, plastic, rbox } from './engine.js';
import { station, courtyard, window_, viaduct, photo } from './sets.js';
import { LINES, KICKS } from './lyrics.js';
const q = new URLSearchParams(location.search), SC = +(q.get('s') || 1), W = Math.round(1080 * SC / 4) * 4, H = Math.round(1920 * SC / 4) * 4;
const gl = document.createElement('canvas'), out = document.getElementById('out'); out.width = W; out.height = H; const o2 = out.getContext('2d');
await Promise.all(['800 40px "Baloo 2"', '700 40px Pixelify', '400 40px Press'].map((f) => document.fonts.load(f, 'यादपुर Aa')));
const ENV = await (await fetch('./env.json')).json(), env = (t) => { const x = clamp(t * 30, 0, ENV.length - 1.01), i = x | 0; return lerp(ENV[i], ENV[i + 1], x - i); };
const post = new Post(gl, W, H), cam = new THREE.PerspectiveCamera(45, W / H, .1, 900);
export const DUR = 33.7, SONG = 30.6;
const words = LINES.flat(); const singing = (t) => { const w = words.find((x) => t >= x[1] - .03 && t < x[2]); if (!w) return 0; const a = (t - w[1]), d = w[2] - w[1]; return clamp(smooth(-.03, .07, a) * (1 - smooth(d - .1, d, a) * .7) * (.35 + .75 * env(t))); };
const beat = (t) => { let b = 0; for (const k of KICKS) if (t >= k) b = Math.max(b, Math.exp(-(t - k) * 9)); return b; };
const blinkAt = (t, list) => { let b = 0; for (const x of list) b = Math.max(b, 1 - Math.abs(t - x) / .09); return clamp(b); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function look(p, a, fov, t, shake = 1, roll = 0) { cam.fov = fov; cam.updateProjectionMatrix(); const h = .02 * shake; cam.position.set(p[0] + noise(t * .9, 1) * h, p[1] + noise(t * 1.1, 2) * h, p[2] + noise(t * .8, 3) * h); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(a[0] + noise(t * .7, 4) * h, a[1] + noise(t * .9, 5) * h, a[2]); }
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// ---- sets are built on first use; one girl and one boy per set
const made = {}, set = (n) => made[n] ||= (() => { const s = { A: station, B: () => courtyard(W, H), C: window_, D: () => viaduct(W, H), E: photo }[n](); if ('AB'.includes(n)) { s.girl = makeChar('girl'); s.world.add(s.girl.root); } if ('AC'.includes(n)) { s.boy = makeChar('boy'); s.world.add(s.boy.root); }
  if (n === 'A') { const b = new THREE.Group(); b.add(rbox(.72, .5, .26, .05, plastic('#8d4a22'))); for (const x of [-.22, .22]) { const k = rbox(.07, .52, .28, .01, plastic('#ffc23a')); k.position.x = x; b.add(k); } const h = rbox(.24, .07, .07, .02, plastic('#4a2613')); h.position.y = .29; b.add(h); b.position.set(.02, -.75, 0); b.rotation.y = Math.PI / 2; s.boy.arms[1].e.add(b); s.bag = b; }
  return s; })();

const TB = 13.97, DROP = 20.55;
const SHOTS = [
  { t: 0, set: 'A', f(t, s, d) { // sunset, he walks to the train
    s.shadow(0, 2, 3, 13); const x = 0; s.train.position.set(4.75, .28, 0); s.smoke.update(t + 6, () => [4.75 + s.train.chimney.x, 4.5, 0], { drift: [-1.6, 1.3, -.4], size: .7 });
    const k = t / 2.5, wz = lerp(6.0, 3.0, clamp(k * 1.02)), st = Math.sin(t * 8.4); s.boy.pose({ x: lerp(1.0, 1.3, k), y: 1, z: wz, ry: Math.PI - .22, legL: st * .62, legR: -st * .62, armL: [-st * .5, .08, .2], armR: [.05, .1, .05], bob: Math.abs(Math.cos(t * 8.4)) * .05, head: [.12, 0, 0] }, t);
    s.girl.pose({ x: -1.15, y: 1, z: 6.2, ry: Math.PI - .28, armL: [-.25, .06, .5], armR: [-.55 * smooth(1.2, 2.2, t), .1, .45], head: [.02, .1, Math.sin(t) * .03], wind: .75, sw: [Math.sin(t * 2) * .06 - .08, 0] }, t); s.moteUp(t, 0, 3, 6);
    const e = easeOut(k); look([lerp(-.5, .1, e), lerp(4.1, 3.0, e), lerp(21.5, 17.0, e)], [.12, lerp(5.6, 4.5, e), 0], 48, t); d.focus = lerp(15.5, 10.5, e); d.blur = .01; d.ex = 1.02; d.bloom = .5; } },
  { t: 2.51, set: 'A', f(t, s, d) { // she turns away and sings, he boards behind her
    s.shadow(0, 2, 4, 9); s.train.position.set(4.75, .28, 0); s.smoke.update(t + 6, () => [4.75 + s.train.chimney.x, 4.5, 0], {});
    const k = (t - 2.51) / 3.53, st = Math.sin(t * 7), wk = 1 - smooth(.35, .5, k); s.boy.pose({ x: 1.3, y: 1 + .15 * smooth(.35, .5, k), z: lerp(3.0, .75, smooth(0, .5, k)), ry: Math.PI + Math.PI * .95 * smooth(.52, .72, k), legL: st * .5 * wk, legR: -st * .5 * wk, armL: [-st * .3 * wk, .08, .2], armR: [.05, .1, .05], head: [.18, 0, 0], face: { sad: 1, gy: .3 } }, t);
    s.girl.pose({ x: -.25, y: 1, z: 6.4, ry: .16 + .1 * Math.sin(t * .8), armL: [-.3 - .12 * Math.sin(t * 1.78), -.28, 1.6], armR: [-.3 - .12 * Math.sin(t * 1.78), -.28, 1.6], head: [.1 - .12 * singing(t) + .05 * Math.sin(t * 3.5), -.12 + .1 * Math.sin(t * 1.3), .07 * Math.sin(t * 1.78)], wind: .7, tear: smooth(4.2, 4.9, t), sw: [-.06, 0], face: { open: singing(t), sad: 1, blink: blinkAt(t, [2.9, 4.4, 5.6]) + .12, gx: .25 * Math.sin(t * .9), gy: .25, wet: smooth(3.2, 4.6, t) } }, t); s.moteUp(t, 0, 3, 5.5);
    look([lerp(.7, .35, k), lerp(3.0, 2.9, k), lerp(12.3, 10.7, easeOut(k))], [lerp(.12, -.02, k), lerp(2.85, 2.72, k), 6.2], 38, t, 1, .015); d.focus = cam.position.z - 6.8; d.blur = .035; d.ex = 1.08; } },
  { t: 6.04, set: 'A', f(t, s, d) { // the train pulls out, she runs after it
    const T = t - 6.04, tx = 3.2 + T * 1.5 + T * T * .92; s.shadow(tx * .4, 2, 3, 13); s.train.position.set(tx + 9.3, .28, 0); s.smoke.update(t, (te) => { const q = Math.max(-1, te - 6.04), a = 3.2 + q * 1.5 + q * Math.abs(q) * .92; return [a + 9.3 + s.train.chimney.x, 4.5, 0]; }, { rate: 14, drift: [-.8, 1.6, .2], size: .85 });
    const door = tx + 9.3 - 9.3 + (6.5 - 30) * .15; s.boy.pose({ x: door - .1, y: 1.18, z: 1.62, ry: -Math.PI / 2 + .5, armL: [-1.5 - .1 * Math.sin(t * 5), .25, .1], armR: [-.3, .5, .4], head: [.05, -.25, 0], lean: .1, face: { sad: 1, gx: -.3 } }, t); s.bag.visible = s.board.visible = false;
    const run = 1 - smooth(2.2, 3.1, T), gx = -1.9 + 2.55 * T - .36 * T * T, st = Math.sin(t * 13); s.girl.pose({ x: gx, y: 1, z: 4.05, ry: Math.PI / 2 + .3, lean: .16 * run, legL: st * .5 * run, legR: -st * .5 * run, bob: Math.abs(Math.cos(t * 13)) * .1 * run, armL: [-1.45 - .12 * st * run, .1, .1], armR: [.5 * st * run - .2, .15, .7], head: [-.08, .12, 0], wind: .42 + .3 * run, fl: .12, sw: [0, -.16 * run] }, t); s.moteUp(t, gx + 2, 3, 4);
    look([gx - 6.3 + T * .3, 3.1 + .12 * T, 3.3], [gx + 4.5, 2.7 + .1 * T, 2.6], 50, t, 2.2, -.02); d.focus = 7.5; d.blur = .012; d.ex = 1.02; } },
  { t: 9.57, set: 'A', f(t, s, d) { // tears, very close
    s.shadow(0, 2, 5, 6); s.train.position.x = 90; s.smoke.update(t, () => [60, 4, 0], {}); const k = (t - 9.57) / 2.2; s.girl.pose({ x: 0, y: 1, z: 6, ry: .08, armL: [-.2, .05, .3], armR: [-.2, .05, .3], head: [.1 - .06 * singing(t), .05 * Math.sin(t * 1.2), .05 * Math.sin(t * 1.78)], wind: .6, tear: .8, face: { open: singing(t), sad: 1, blink: clamp(.18 + blinkAt(t, [9.75, 10.9])), gx: -.15, gy: .35 - .5 * smooth(.3, .6, k), wet: 1 } }, t); s.moteUp(t, 0, 3, 5);
    look([lerp(-.55, -.2, easeOut(k)), 2.95, lerp(9.0, 8.45, easeOut(k))], [.02, 2.9, 6.3], 34, t, .7, .03); d.focus = cam.position.z - 6.5; d.blur = .045; d.ex = 1.1; } },
  { t: 11.77, set: 'E', f(t, s, d) { const k = (t - 11.77) / 1.33; s.shadow(0, 0, 0, 5); s.drUp(t, 11.72); s.ph.rotation.set(.05 + .02 * Math.sin(t * 9), .06 * Math.sin(t * 1.7), 0); s.ph.position.y = .02 * Math.sin(t * 7); look([lerp(.12, .0, k), lerp(4.0, 3.5, k), lerp(1.15, .85, k)], [0, 0, .08], 40, t, .6, -.05); d.focus = 3.55; d.blur = .03; d.ex = .66; d.vg = .5; } },
  { t: 13.1, set: 'A', f(t, s, d) { // the heart
    dusk(s, 1); s.shadow(0, 2, 2, 11); s.train.position.x = 200; s.smoke.update(t, () => [200, 4, 0], {}); s.heart.visible = true; s.heartUp(t, 6.6, 1.2, TB); const fl = t > TB ? Math.exp(-(t - TB) * 5) : 0, T = Math.max(0, t - TB); s.heartLight.position.set(0, 6, 3.4); s.heartLight.intensity = 26 * (1 - .75 * smooth(0, 1.6, T)) + 90 * fl;
    const f = smooth(.1, .8, T); s.girl.pose({ x: 0, y: 1 - .0 * f, z: 4.6, ry: Math.PI, armL: [-.9 * (1 - f) - .1, .25 + .5 * fl, .5 + .9 * f], armR: [-.9 * (1 - f) - .1, .25 + .5 * fl, .5 + .9 * f], head: [-.32 + .75 * smooth(.7, 1.6, T), 0, 0], sit: .62 * smooth(.5, 1.1, T), wind: .5 + fl, sw: [.04, .1 * fl] }, t); s.moteUp(t, 0, 3, 5);
    const k = (t - 13.1) / 3.3; look([.4 * Math.sin(k * 2), lerp(2.3, 1.95, k), lerp(18.6, 16.4, easeOut(k * 1.2)) + fl * .3], [0, lerp(5.2, 4.5, k), 1.2], 46, t, 1 + 9 * fl, .0); d.focus = 14; d.blur = .006; d.ex = 1.12; d.bloom = .75; d.flash = .22 * Math.exp(-T * 14) * (t > TB); d.ab = .012 * fl; } },
  { t: 16.45, set: 'B', f(t, s, d) { // the swing at blue hour, the storm gathers
    const T = t - 16.45, k = T / 3.61; s.shadow(0, 2, 0, 10); s.rain.visible = false; s.boats.forEach((b) => b.visible = false); s.swing.visible = true; const a = .2 * Math.sin(T * 1.78 + .6); s.swing.rotation.x = a; s.swing.add(s.girl.root);
    s.girl.pose({ x: 0, y: -5.45 - .27, z: .02, sit: 1, armL: [-.35, .3, 2.15], armR: [-.35, .3, 2.15], head: [-.16 - .1 * singing(t) - .3 * smooth(2.7, 3.3, T), .22 * Math.sin(t * .9), .08 * Math.sin(t * 1.78)], wind: .55 + .35 * Math.sin(T * 1.78), sw: [0, a * .5], tear: .8, legL: .25 * Math.sin(T * 1.78), legR: .22 * Math.sin(T * 1.78 + .4), face: { open: singing(t), sad: 1, blink: clamp(.1 + blinkAt(t, [17.3, 18.6])), gx: .3 * Math.sin(t), gy: .1 - .9 * smooth(2.6, 3.2, T), wet: .8 } }, t);
    s.clouds.forEach((c, i) => { c.position.x = (i - 4) * lerp(20, 13, smooth(0, 1, k)) + (i % 2) * 6; }); look([lerp(-2.5, 1.1, easeIO(k * .5 + .25) * 1.2), lerp(2.0, 2.3, k), lerp(9.6, 7.7, k)], [.05, lerp(2.5, 2.25, k), 0], 44, t, 1); d.focus = cam.position.z; d.blur = .02; d.ex = 1.12; d.wet = .55; d.tint = [.98, 1, 1.05]; } },
  { t: 20.06, set: 'B', f(t, s, d) { // the sky opens, she spins with open arms
    const T = t - DROP, on = smooth(0, .3, T); s.shadow(0, 2, 2.5, 9); s.world.add(s.girl.root); s.swing.rotation.x = .1 * Math.sin(t * 1.8); s.rain.visible = T > -.05; s.rain.update(t, { cz: 2.5, amt: clamp(.12 + on), slant: .1 }); s.boats.forEach((b, i) => { b.visible = true; b.position.set([-1.6, 1.75, -.5][i] + .16 * T, .03 + .02 * Math.sin(t * 5 + i), [4.5, 3.9, 5.1][i] + .1 * Math.sin(t + i)); b.rotation.set(.06 * Math.sin(t * 4 + i), .5 + i + .3 * Math.sin(t * .8 + i), .08 * Math.sin(t * 3.4 + i)); b.scale.setScalar(1); });
    const sp = smooth(.12, .9, T), ang = T > 0 ? 5.6 * (T - .35 * smooth(0, .8, T)) * sp : 0, up = smooth(-.1, .35, T); s.girl.pose({ x: 0, y: 0, z: 2.6, ry: ang + .1, armL: [-.25 * up, .15 + 1.4 * up, .15], armR: [-.25 * up, .15 + 1.4 * up, .15], head: [-.38 * up, 0, .08 * Math.sin(t * 3)], wind: .35 + .5 * sp, fl: .5 * sp, bob: .05 * Math.abs(Math.sin(t * 7.1)) * sp, legL: .2 * Math.sin(t * 7.1) * sp, legR: -.2 * Math.sin(t * 7.1) * sp, tear: 0, face: { open: singing(t) * .9, sad: .8, blink: up > .5 ? 1 : .1, gy: -.7, wet: 1 } }, t);
    const k = (t - 20.06) / 2.3; look([lerp(-5.2, .9, easeIO(k * .85 + .15)), lerp(.9, 2.6, easeIO(k)), lerp(8.4, 11.6, k)], [0, lerp(1.9, 2.4, k), 1.6], 45, t, 1.2 + 4 * Math.exp(-Math.max(0, T) * 6) * (T > 0)); lightning(s, d, t, [DROP - .05, DROP + .22]); d.focus = cam.position.z - 2.9; d.blur = .012; d.wet = clamp(.55 + .45 * on); d.ex = 1.12; } },
  { t: 22.36, set: 'B', f(t, s, d) { // rain on her face
    s.shadow(0, 2, 2.5, 6); s.world.add(s.girl.root); const k = (t - 22.36) / 1.5; s.rain.visible = true; s.rain.update(t, { cz: 3, amt: 1, slant: .1 }); s.girl.pose({ x: 0, y: 0, z: 2.6, ry: -.25 + .3 * k, armL: [-.1, 1.15, .3], armR: [-.1, 1.15, .3], head: [-.3 + .16 * k, 0, .1 - .16 * k], wind: .5, fl: .1, tear: 1, face: { open: singing(t) * .75, sad: 1, blink: 1, smile: 0, wet: 1 } }, t); s.boats.forEach((b) => b.visible = false);
    look([lerp(.7, .35, k), lerp(1.45, 1.6, k), lerp(6.4, 5.9, k)], [0, 1.9, 2.8], 38, t, 1); lightning(s, d, t, [22.42]); d.focus = cam.position.z - 3.0; d.blur = .035; d.wet = 1; d.ex = 1.12; } },
  { t: 23.85, set: 'C', f(t, s, d) { // the train window at night
    const T = t - 23.85, k = T / 3.45; s.shadow(0, 2, 1, 5); s.rain.update(t, { cz: 2.7, amt: .4, slant: .62, speed: 17, floor: -9, len: .7 }); s.beadUp(t); const j = .014 * Math.sin(t * 27) + .012 * Math.sin(t * 17); s.coach.position.y = 0; const pz = ((t * 1.05) % 1); s.pass.position.set(lerp(7, -7, pz), 4.3, 3.8); s.pass.intensity = 7 * Math.exp(-Math.pow((pz - .5) * 5, 2)); s.pole.visible = false;
    s.boy.pose({ x: .28, y: .74 + j * .4, z: .5, ry: .1 + .32 * smooth(.25, .6, k), armL: [-1.0, -.3, 1.25], armR: [-1.05, -.2, 1.5], head: [.2 - .5 * smooth(.45, .72, k), .25 - .1 * k, .06 * Math.sin(t * 1.8)], face: { sad: 1, blink: clamp(.2 + blinkAt(t, [24.5, 25.5])), gx: .4, gy: .5 - 1.35 * smooth(.42, .62, k), wet: .55 * smooth(.3, .7, k), open: 0 } }, t);
    look([lerp(1.35, .75, easeIO(k)), lerp(2.55, 2.66, k) + j, lerp(6.6, 4.9, easeOut(k))], [lerp(.42, .3, k), 2.72 + j, 1.2], 42, t, 1); lightning(s, d, t, [25.9]); d.focus = cam.position.z - 1.05; d.blur = .03; d.ex = 1.15; d.bloom = .6; } },
  { t: 27.3, set: 'D', f(t, s, d) { // the whole sky is her
    const T = t - 27.3; s.shadow(0, 8, -34, 40); s.train.position.x = -6 + T * 4.3; s.smoke.update(t, (te) => [-6 + (te - 27.3) * 4.3 + s.train.chimney.x, 15, -34], { rate: 11, size: 1, sc: 1.1, drift: [-.6, .75, -.4], life: 2.3 });
    s.faceUp(t, 26.6, 28.72); s.tearUp(t, 29.1); s.rain.update(t, { cz: 3, amt: 1, slant: .1, floor: .02, R: 9 });  s.face.rotation.set(.04 * Math.sin(t * .7) + .06, .07 * Math.sin(t * .5), .025 * Math.sin(t * .9)); s.clouds.forEach((c, i) => { c.position.x += 0; c.rotation.y = .02 * Math.sin(t + i); });
    const k = easeIO(inv(0, 2.1, T)); look([0, lerp(3.2, 4.4, k), lerp(15, 18.5, k)], [0, lerp(12, 51, k), -150], 50, t, 1); lightning(s, d, t, [27.33, 28.72, 32.1]); d.focus = 90; d.blur = 0; d.wet = 1; d.ex = 1.12 + .1 * k; d.bloom = .6; } },
];
function dusk(s, on) { // later light for the heart shot
  const u = s.sky.u, A = on ? ['#1b1850', '#7a2f86', '#ff6a55'] : ['#4a3f9a', '#f0719a', '#ffb45a']; u.a.value.set(A[0]); u.b.value.set(A[1]); u.c.value.set(A[2]); s.scene.fog.color.set(on ? '#c4567a' : '#ff9e6a'); s.hemi.intensity = on ? .95 : 1.55; s.hemi.color.set(on ? '#b79aff' : '#ffb9c8'); s.sun.intensity = on ? 2.4 : 4.2; s.fill.intensity = on ? .6 : 1.75; s.sunDisc.position.y = on ? 34 : 74; s.heart.visible = !!on; if (!on) s.heartLight.intensity = 0;
}
function lightning(s, d, t, list) { let f = 0; for (const x of list) { const a = t - x; if (a >= 0) f = Math.max(f, Math.exp(-a * 7) * (a > .07 && a < .12 ? .3 : 1)); } s.sky.u.fl.value = f * .34; s.hemiBase ??= s.hemi.intensity; s.hemi.intensity = s.hemiBase * (1 + .8 * f); d.flash = Math.max(d.flash || 0, .035 * f); }

// ---------------------------------------------------------------- captions (Roman), pixel letters, word by word
const CH = [[0, 3], [3, 5], [0, 2], [2, 5], [0, 2], [2, 4], [0, 1], [1, 3], [3, 5], [0, 4], [4, 6], [0, 3], [0, 3], [3, 5], [5, 6], [0, 4]], LI = [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 6, 6, 6, 7];
const CHUNKS = LI.map((l, i) => LINES[l].slice(...CH[i])).map((w, i, a) => ({ w, a: w[0][1], b: Math.min(w.at(-1)[2] + .12, a[i + 1] ? a[i + 1][0][1] - .01 : 99) }));
function pxText(g, s, x, y, size, col, out = '#150a14', press = false) { g.font = press ? `400 ${size}px Press` : `700 ${size}px Pixelify`; g.lineJoin = 'miter'; g.miterLimit = 2; g.fillStyle = out; const o = size * .075; g.strokeStyle = out; g.lineWidth = o * 2; g.strokeText(s, x, y); g.strokeText(s, x + o * .5, y + o * 1.25); g.fillStyle = col; g.fillText(s, x, y); }
function captions(g, t) {
  const c = CHUNKS.find((x) => t >= x.a - .03 && t < x.b); if (!c) return; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const big = c.w.some((w) => w[3] === 2);
  const rows = big ? [c.w.slice(0, 1), c.w.slice(1, 2), c.w.slice(2)] : [c.w]; let y = big ? 1290 : 1420;
  for (const r of rows) {
    let S = r.map((w) => (w[3] === 2 ? 126 : w[3] === 1 ? 118 : 96)); const ws = () => r.map((w, i) => { g.font = w[3] === 2 ? `400 ${S[i]}px Press` : `700 ${S[i]}px Pixelify`; return g.measureText(w[0]).width; }); let m = ws(), gap = 30, tot = m.reduce((a, b) => a + b, 0) + gap * (r.length - 1); if (tot > 940) { S = S.map((x) => x * 940 / tot); m = ws(); tot = m.reduce((a, b) => a + b, 0) + gap * (r.length - 1); }
    let x = 540 - tot / 2; if (r[0][3] === 2) y += 38; r.forEach((w, i) => { const a = t - w[1] + .03; if (a >= 0) { const e = back(a / .16), on = t < w[2] + .02; g.save(); g.translate(x + m[i] / 2, y - S[i] * .3); g.scale(.6 + .4 * e, .6 + .4 * e); g.globalAlpha = clamp(a / .05); pxText(g, w[0], -m[i] / 2, S[i] * .3, S[i], w[3] === 2 ? '#8fe3ff' : on ? '#ffd23c' : '#ffffff', '#150a14', w[3] === 2); g.restore(); } x += m[i] + gap; }); y += big ? 118 : 0;
  }
}
// ---------------------------------------------------------------- end card
const ICON = { like: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'], share: ['0001000', '0001100', '1111110', '1111111', '1111110', '0001100', '0001000'], sub: ['0010000', '0011000', '0011100', '0011110', '0011100', '0011000', '0010000'] };
function endCard(g, t) {
  const T = t - SONG; if (T < 0) return; g.fillStyle = `rgba(4,10,30,${.34 * smooth(0, .4, T)})`; g.fillRect(0, 0, 1080, 1920);
  const B = [['like', 'LIKE', '#e8264a', .15], ['share', 'SHARE', '#1f9d6b', .4], ['sub', 'SUBSCRIBE', '#f0381f', .65]]; B.forEach(([ic, tx, col, d], i) => { const e = back((T - d) / .28), y = 1215 + i * 165; if (T < d) return; const pr = T > 1.5 + i * .22 && T < 1.62 + i * .22 ? 10 : 0, w = [390, 440, 660][i], x = -w / 2, p = 12; g.save(); g.translate(540, y); g.scale(e, e); const R = (a, b, c, h, k) => { g.fillStyle = k; g.fillRect(a, b, c, h); };
    R(x - p, -62, w + 2 * p, 124 + 14, '#150a14'); R(x, -62 - p, w, 124 + 2 * p + 14, '#150a14'); g.translate(0, pr); R(x, -62, w, 124, col); R(x, -62, w, 14, 'rgba(255,255,255,.35)'); R(x, 44, w, 18, 'rgba(0,0,0,.28)'); const s = 9; ICON[ic].forEach((row, j) => [...row].forEach((c, k) => { if (c === '1') R(x + 34 + k * s, -30 + j * s, s + .5, s + .5, '#fff'); })); g.textAlign = 'left'; g.textBaseline = 'middle'; pxText(g, tx, x + 122, 6, 54, '#fff', '#150a14', true); g.restore(); });
}
window.renderAt = (t) => {
  let i = SHOTS.length - 1; while (i && t < SHOTS[i].t - 1e-4) i--; const sh = SHOTS[i], s = set(sh.set), d = { t }; U.t.value = t; if (sh.set === 'A') dusk(s, 0); if (s.bag) s.bag.visible = s.board.visible = true; if (s.hemiBase) s.hemi.intensity = s.hemiBase;
  sh.f(t, s, d); s.sky.position.copy(cam.position); s.sky.position.y = 0; const cut = t - sh.t; d.zoom = 1 + .035 * (i ? Math.exp(-cut * 16) : 0) + (t < SONG ? .006 * beat(t) : 0); post.render(s, cam, d);
  o2.setTransform(1, 0, 0, 1, 0, 0); o2.drawImage(gl, 0, 0); o2.setTransform(W / 1080, 0, 0, H / 1920, 0, 0); captions(o2, t); endCard(o2, t); const fo = smooth(DUR - .35, DUR - .03, t); if (fo) { o2.fillStyle = `rgba(0,0,0,${fo})`; o2.fillRect(0, 0, 1080, 1920); }
};
window.grab = (t, ql) => { window.renderAt(t); return out.toDataURL('image/jpeg', ql); };
window.READY = true;
