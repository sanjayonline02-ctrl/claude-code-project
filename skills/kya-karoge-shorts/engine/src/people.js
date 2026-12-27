// poseable toon person. Faces +z, feet at y = 0, about 1.8 m tall. person.pose({...}) sets everything from scratch.
import {THREE, toon, M, G, ball, pill, box} from './toon.js';
const V = (a) => new THREE.Vector3(...a), UP = new THREE.Vector3(0, 1, 0), INK = '#0b0a14';
const cylG = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true);

export function makeHand(skin) {     // fingers along +y, palm faces +z, thumb on +x
  const g = new THREE.Group(); g.add(box(.074, .082, .032, skin, {p: [0, .04, 0], round: .015}));
  const F = [-.028, -.0095, .0095, .028].map((x, i) => { const L = [.027, .034, .036, .031][i], a = new THREE.Group(), b = new THREE.Group();
    a.position.set(x, .08, 0); a.add(pill(.0098, L, skin, {p: [0, L / 2, 0], ink: .7})); b.position.y = L; b.add(pill(.0092, L * .85, skin, {p: [0, L / 2, 0], ink: .7})); a.add(b); g.add(a); return [a, b]; });
  const t = new THREE.Group(); t.position.set(.034, .022, .006); t.rotation.z = -.75; t.add(pill(.0115, .042, skin, {p: [0, .026, 0], ink: .7})); g.add(t);
  /** curl: 0 open .. 1 fist; point: index finger stays straight */
  g.curl = (c, point = false) => { F.forEach(([a, b], i) => { const k = point && i === 3 ? 0 : c; a.rotation.x = k * 1.45; b.rotation.x = k * 1.6; }); t.rotation.set(c * .7, 0, -.75 + c * .55); };
  g.curl(.25); return g;
}

function drawFace(c, f, o) {
  const g = c.getContext('2d'), S = c.width; g.clearRect(0, 0, S, S); g.save(); g.scale(S / 100, S / 100); g.lineCap = g.lineJoin = 'round';
  const ell = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), r, 0, 7); };
  const [lx, ly] = f.look || [0, 0], wide = f.wide ?? 1;
  if (o.mask) { g.fillStyle = o.mask; g.beginPath(); g.moveTo(-5, 52); g.quadraticCurveTo(50, 66, 105, 52); g.lineTo(105, 105); g.lineTo(-5, 105); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
  for (const s of [-1, 1]) {
    const x = 50 + s * 17.5, y = 42, rx = 11.2 * (.94 + .06 * wide), ry = 14 * wide;
    g.save(); ell(x, y, rx, ry); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
    const px = x + lx * 4.6 - s * .8, py = y + ly * 5.4, pr = o.pupil ?? 6.4;
    ell(px, py, pr, pr * 1.06); g.fillStyle = '#4a2a18'; g.fill(); ell(px, py, pr * .66, pr * .7); g.fillStyle = '#0c0808'; g.fill();
    ell(px - 2.1, py - 2.5, 2, 2); g.fillStyle = '#fff'; g.fill(); ell(px + 2.2, py + 2.4, .95, .95); g.fill();
    const lid = Math.max(f.lid || 0, 0);
    if (lid > 0) { g.fillStyle = o.lid; g.beginPath(); const yb = y - ry + lid * ry * 2, tilt = (f.brow || 0) * -3.4 * s; g.rect(x - 14, y - 22, 28, 0); g.moveTo(x - 14, y - 22); g.lineTo(x + 14, y - 22); g.lineTo(x + 14, yb + tilt); g.lineTo(x - 14, yb - tilt); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 14, yb - tilt); g.lineTo(x + 14, yb + tilt); g.stroke(); }
    g.restore(); ell(x, y, rx, ry); g.strokeStyle = INK; g.lineWidth = 1.25; g.stroke();
    // brow: f.brow < 0 worried (inner ends up), > 0 angry (inner ends down); f.up lifts
    const by = 23 - (f.up || 0) * 5 - (wide - 1) * 14, b = f.brow || 0; g.strokeStyle = o.hair; g.lineWidth = o.browW || 3.6;
    g.beginPath(); g.moveTo(x - s * 8.5, by + b * 5.5); g.quadraticCurveTo(x, by - 2.6, x + s * 9.5, by - b * 4 + 1); g.stroke();
  }
  if (!o.mask) {
    g.strokeStyle = INK; g.lineWidth = 1; ell(50, 57, 3.7, 5); g.fillStyle = o.nose; g.fill(); g.stroke();
    const op = f.open || 0, sm = f.smile || 0, my = 76, mw = (f.mw ?? 10) * (1 - .12 * op);
    if (op > .06) { const h = 2 + op * (f.big ? 15 : 9);
      g.save(); g.beginPath(); g.moveTo(50 - mw, my - sm * 2); g.bezierCurveTo(50 - mw * .5, my - h * .5, 50 + mw * .5, my - h * .5, 50 + mw, my - sm * 2); g.bezierCurveTo(50 + mw * 1.02, my + h * .85, 50 + mw * .55, my + h, 50, my + h); g.bezierCurveTo(50 - mw * .55, my + h, 50 - mw * 1.02, my + h * .85, 50 - mw, my - sm * 2); g.closePath();
      g.fillStyle = '#4a0f14'; g.fill(); g.clip(); g.fillStyle = '#e4565c'; ell(50, my + h * 1.02, mw * .6, h * .42); g.fill(); g.fillStyle = '#fff'; g.fillRect(30, my - h, 40, h * .85 + Math.min(3.4, h * .28)); g.restore();
      g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
    } else if (f.grin) { g.beginPath(); g.moveTo(50 - 13, my - 5); g.quadraticCurveTo(50, my + 1, 50 + 13, my - 5); g.quadraticCurveTo(50, my + 13, 50 - 13, my - 5); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.4; g.stroke(); g.lineWidth = .8; for (const x of [42, 47, 53, 58]) { g.beginPath(); g.moveTo(x, my - 3); g.lineTo(x, my + 4); g.stroke(); } }
    else { g.strokeStyle = '#7c2f28'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(50 - mw * .8, my - sm * 3); g.quadraticCurveTo(50, my + sm * 6, 50 + mw * .8, my - sm * 3); g.stroke(); }
    if (o.tache) { g.fillStyle = o.hair; g.beginPath(); g.moveTo(50, 63.5); g.quadraticCurveTo(62, 62, 68, 71); g.quadraticCurveTo(58, 70, 50, 68.5); g.quadraticCurveTo(42, 70, 32, 71); g.quadraticCurveTo(38, 62, 50, 63.5); g.fill(); }
  }
  for (const [x, y] of (f.sweat ? [[14, 30], [86, 36], [82, 60]].slice(0, f.sweat) : [])) { g.beginPath(); g.moveTo(x, y - 5); g.quadraticCurveTo(x + 4.5, y + 3, x, y + 4); g.quadraticCurveTo(x - 4.5, y + 3, x, y - 5); g.fillStyle = '#bfe9ff'; g.fill(); g.lineWidth = .8; g.strokeStyle = INK; g.stroke(); }
  g.restore();
}

/** o: skin, lid, nose, hair (colours), shirt, sleeve ('short'|'long'), pants, shoe, head ('hair'|'cap'|'hood'|'bun'), cap, tache, mask, vest */
export function makePerson(o) {
  o = {skin: '#d98a4e', lid: '#c67a42', nose: '#cf7f45', hair: '#1b1420', shirt: '#f08a24', sleeve: 'short', pants: '#3b4668', shoe: '#e8e2d6', head: 'hair', ...o};
  const skin = toon(o.skin), shirt = toon(o.shirt), pants = toon(o.pants), hair = toon(o.hair), root = new THREE.Group(), R = .2;
  const body = new THREE.Group(); body.position.y = .84; root.add(body);
  const prof = [[0, -.03], [.15, -.03], [.172, .06], [.166, .2], [.186, .36], [.188, .44], [.14, .515], [.062, .55], [0, .555]].map((p) => new THREE.Vector2(...p));
  body.add(M(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(28), 32), shirt, {s: [1, 1, .68]}));
  if (o.vest) { const v = toon(o.vest); body.add(M(new THREE.LatheGeometry(new THREE.SplineCurve(prof.slice(1, 7)).getPoints(20), 32, .42, Math.PI * 2 - .84), v, {s: [1.07, 1, .75], ink: .8})); }
  if (o.collar) body.add(M(new THREE.TorusGeometry(.064, .017, 10, 24), toon(o.collar), {p: [0, .55, 0], r: [Math.PI / 2, 0, 0], ink: .8}));
  body.add(pill(.052, .12, skin, {p: [0, .6, 0]}));
  const head = new THREE.Group(), H = new THREE.Group(); head.position.y = .665; body.add(head); head.add(H); H.position.y = .15;
  H.add(ball(R, skin, {s: [.95, 1.08, .96]}));
  const fc = document.createElement('canvas'); fc.width = fc.height = 1024; const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4;
  const a = 1.12, fmat = new THREE.MeshBasicMaterial({map: ft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
  const face = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 40, 40, Math.PI / 2 - a, 2 * a, Math.PI / 2 - a * .92, a * 1.92), fmat); face.scale.set(.95, 1.08, .96); face.renderOrder = 2; H.add(face);
  if (o.head !== 'hood') for (const s of [-1, 1]) H.add(ball(.042, skin, {p: [s * .19, -.02, -.01], s: [.55, 1, .8]}));
  if (o.head === 'hair' || o.head === 'bun') {
    H.add(M(new THREE.SphereGeometry(R * 1.05, 40, 24, 0, 7, 0, 1.42), hair, {s: [.97, 1.09, 1], r: [-.5, 0, 0], p: [0, .004, -.012]}));
    if (o.head === 'hair') [[-.12, .15, .085, .75, .05], [-.06, .182, .098, .45, .055], [.02, .19, .102, .15, .058], [.1, .165, .09, -.35, .05], [.02, .225, .0, .2, .06]].forEach(([x, y, z, r, k]) => H.add(ball(k, hair, {p: [x, y, z], r: [.35, 0, r], s: [1.15, .62, .8], ink: .8})));
    else H.add(ball(.075, hair, {p: [0, .1, -.2]}));
  }
  if (o.head === 'cap') { const cap = toon(o.cap); H.add(M(new THREE.SphereGeometry(R * 1.07, 40, 20, 0, 7, 0, 1.36), cap, {s: [.97, 1.02, 1], p: [0, .035, -.005], r: [-.12, 0, 0]}));
    H.add(M(new THREE.CylinderGeometry(.15, .15, .016, 32, 1, false, -1.25, 2.5), cap, {p: [0, .098, .105], r: [.13, 0, 0], s: [1, 1, 1.15]})); H.add(ball(.02, cap, {p: [0, .255, -.02]}));
    H.add(M(new THREE.SphereGeometry(R * 1.03, 32, 16, 0, 7, 1.1, .75), hair, {s: [.96, 1.06, .97], p: [0, .01, -.028], ink: .6})); }
  if (o.head === 'hood') { const h = toon(o.shirt, {side: THREE.DoubleSide}); H.add(M(new THREE.SphereGeometry(R * 1.2, 40, 24, Math.PI / 2 + .98, Math.PI * 2 - 1.96, 0, 2.5), h, {s: [1, 1.12, 1.02], p: [0, .012, -.022]})); H.add(M(new THREE.SphereGeometry(R * 1.2, 32, 8, 0, 7, 0, .74), h, {s: [1, 1.12, 1.02], p: [0, .012, -.022], ink: .6})); }

  const seg = (r, mat) => { const m = M(cylG, mat); m.userData.r = r; root.add(m); return m; }, joint = (r, mat) => { const m = ball(r, mat, {ink: .8}); root.add(m); return m; };
  const put = (m, a, b, r = m.userData.r) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.scale.set(r, l, r); };
  const long = o.sleeve === 'long', fore = long ? shirt : skin;
  const arm = [0, 1].map(() => ({u: seg(.05, shirt), f: seg(.039, fore), s: joint(.066, shirt), e: joint(long ? .049 : .043, long ? shirt : skin), w: joint(.036, fore), hand: makeHand(skin)}));
  if (!long) arm.forEach((x) => { x.uu = seg(.041, skin); });
  arm.forEach((x, i) => { root.add(x.hand); if (i === 0) x.hand.scale.x = -1; x.hand.scale.multiplyScalar(1.22); });
  const leg = [0, 1].map(() => ({u: seg(.078, pants), f: seg(.062, pants), k: joint(.07, pants), h: joint(.085, pants), foot: G(M(new THREE.SphereGeometry(.07, 24, 16), toon(o.shoe), {s: [.75, .62, 1.6], p: [0, .042, .045]}))}));
  leg.forEach((x) => root.add(x.foot));
  function ik(A, B, l1, l2, hint) { const d = B.clone().sub(A); let l = d.length(); const mx = (l1 + l2) * .995; if (l > mx) { B = A.clone().addScaledVector(d, mx / l); l = mx; } d.normalize();
    const c = (l1 * l1 + l * l - l2 * l2) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - c * c)), n = hint.clone().addScaledVector(d, -hint.dot(d)).normalize(); return [A.clone().addScaledVector(d, c).addScaledVector(n, h), B]; }
  let last = '';
  const person = {root, H, hands: arm.map((x) => x.hand), faceMat: fmat};
  /** p: pos, ry, dy (crouch, negative = lower), lean, tilt, twist, head [pitch, yaw, roll], hl/hr = hand targets in the person's own space (left hand = -x side as seen from the front of the model),
   *  el/er elbow hints, curl [l, r], point [l, r], ql/qr hand rotation (euler) override, fl/fr feet, face {look, lid, brow, up, wide, open, big, smile, grin, sweat} */
  person.pose = (p = {}) => {
    root.position.set(...(p.pos || [0, 0, 0])); root.rotation.y = p.ry || 0; root.visible = true;
    body.position.y = .84 + (p.dy || 0); body.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0); head.rotation.set(p.head?.[0] || 0, p.head?.[1] || 0, p.head?.[2] || 0); body.updateMatrix();
    [0, 1].forEach((i) => { const s = i ? 1 : -1, x = arm[i], A = V([s * .195, .455, 0]).applyMatrix4(body.matrix);
      const T = V((i ? p.hr : p.hl) || [s * .27, .78 + (p.dy || 0), .06]), [E, B] = ik(A, T, .28, .27, V((i ? p.er : p.el) || [s * .5, -.4, -.6]));
      x.s.position.copy(A); x.e.position.copy(E); if (x.uu) { put(x.uu, A, E); put(x.u, A, A.clone().lerp(E, .72), .058); } else put(x.u, A, E); put(x.f, E, B);
      x.w.position.copy(B); x.hand.position.copy(B); const q = i ? p.qr : p.ql;
      if (q) x.hand.rotation.set(...q); else { const d = B.clone().sub(E).normalize(), z = V([0, 0, 1]).addScaledVector(d, -d.z), zz = z.length() < .25 ? V([0, -1, 0]).addScaledVector(d, d.y) : z; zz.normalize(); const xx = d.clone().cross(zz); x.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, d, zz)); }
      x.hand.curl(p.curl?.[i] ?? .3, p.point?.[i]); });
    [0, 1].forEach((i) => { const s = i ? 1 : -1, x = leg[i], A = V([s * .085, .84 + (p.dy || 0), 0]), F = V((i ? p.fr : p.fl) || [s * .11, 0, 0]), [K, B] = ik(A, F.clone().add(V([0, .07, 0])), .4, .4, V([s * .1, 0, 1]));
      x.h.position.copy(A); x.k.position.copy(K); put(x.u, A, K); put(x.f, K, B); x.foot.position.copy(B).add(V([0, -.07, 0])); });
    const f = p.face || {}, key = JSON.stringify(f, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v); if (key !== last) { last = key; drawFace(fc, f, o); ft.needsUpdate = true; }
    return person;
  };
  return person.pose();
}
