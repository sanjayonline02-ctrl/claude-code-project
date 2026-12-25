// YouTube thumbnails (1920x1080 canvas), drawn with the story's own puppets
CAST.sethRed = { ...CAST.seth, skin: '#e4623d', skin2: '#b93f20' };
function rays(c, x, y, a, b) { for (let i = 0; i < 28; i++) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 2400, i * TAU / 28, (i + 1) * TAU / 28); c.fill(); } }
function word(c, s, x, y, size, col, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `800 ${size}px Baloo`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.strokeStyle = '#fff'; c.lineWidth = size * .3; if (o.white) c.strokeText(s, 0, 0); c.strokeStyle = o.ink || '#160805'; c.lineWidth = size * .19; c.strokeText(s, 0, size * .035); c.fillStyle = col; c.fillText(s, 0, 0); c.restore();
}
function glow(c, col, blur, f) { const o = new OffscreenCanvas(W, H), g = o.getContext('2d'); f(g); c.save(); c.shadowColor = col; c.shadowBlur = blur; for (let i = 0; i < 4; i++) c.drawImage(o, 0, 0); c.restore(); }
function steam(c, x, y, s) { for (const d of [-1, 1]) [[0, 0, 30], [44, -26, 44], [104, -62, 60]].forEach(([a, b, r]) => { const X = x + d * (s + a), Y = y + b; part(c, P(`M ${X + r} ${Y} a ${r} ${r} 0 1 0 -.1 .1 Z`), '#fff', '#d5dde4', { lw: 5 }); }); }
function bigKulfi(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.translate(-90, -22); kulfi(c); c.restore(); }
const THUMBS = {
  A(c) {      // rivals: furious trader against the proud kulfi seller
    c.save(); c.filter = 'blur(7px) saturate(1.25)'; c.drawImage(BG.bazaar, -60, -60, W + 120, H + 120); c.restore();
    c.save(); c.globalAlpha = .62; c.beginPath(); c.moveTo(0, 0); c.lineTo(1010, 0); c.lineTo(850, H); c.lineTo(0, H); c.clip(); rays(c, 430, 480, '#b3120c', '#e02a12'); c.restore();
    c.save(); c.globalAlpha = .62; c.beginPath(); c.moveTo(1010, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(850, H); c.clip(); rays(c, 1470, 480, '#ffb400', '#ffd83a'); c.restore();
    line(c, 'M 1010 -10 L 850 1090', 26, '#fff');
    glow(c, '#fff', 26, g => put(g, 'sethRed', 400, 1815, 1.68, { near: { a: .1, b: 1.75, h: 'fist' }, far: { a: .62, b: 1.35, h: 'fist' }, face: { mood: 'angry', m: 0, gx: .9, tilt: .05 } }, false, 0));
    steam(c, 420, 235, 235);
    glow(c, '#fff', 26, g => put(g, 'gopal', 1530, 1890, 1.72, { near: { a: .1, b: 1.6, h: 'fist' }, far: { a: .95, b: 1.25, h: 'fist', r: .35, hold: q => kulfi(q, 2.1) }, face: { mood: 'happy', m: 5, gx: .7, tilt: -.04 } }, true, 0));
    word(c, 'सेठ का घमंड', 830, 805, 176, '#ffffff', { rot: -.03 }); word(c, 'चकनाचूर!', 830, 990, 212, '#ffe11f', { rot: -.03 });
  },
  B(c) {      // before / after
    c.save(); c.beginPath(); c.rect(0, 0, 960, H); c.clip(); c.filter = 'blur(5px) grayscale(.55) brightness(.62)'; c.drawImage(BG.shop, -520, -60, W + 120, H + 120); c.restore();
    c.save(); c.beginPath(); c.rect(960, 0, 960, H); c.clip(); c.filter = 'blur(5px) saturate(1.3) brightness(1.08)'; c.drawImage(BG.bazaar, 300, -60, W + 120, H + 120); c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, 960, H); c.clip(); glow(c, '#8fd0ff', 22, g => put(g, 'gopal', 450, 1880, 1.6, { near: { a: .1, b: 1.9, h: 'palm' }, far: { a: .35, b: .5, h: 'palm' }, face: { mood: 'sad', m: 2, gx: .2, gy: .5, tilt: .1, tear: .28 } }, false, 0)); c.restore();
    c.save(); c.beginPath(); c.rect(960, 0, 960, H); c.clip(); glow(c, '#fff', 26, g => { put(g, 'radha', 1770, 1700, 1.22, { near: HOLD, far: CHEST, face: { mood: 'happy', m: 5, gx: .5 } }, true, 0); put(g, 'gopal', 1180, 1850, 1.6, { near: { a: .1, b: 1.7, h: 'fist' }, far: { a: .55, b: 1.75, h: 'fist', r: .75, hold: q => kulfi(q, 1.55) }, face: { mood: 'happy', m: 5, gx: .4, tilt: -.04 } }, false, 0); }); c.restore();
    line(c, 'M 960 -10 L 960 1090', 24, '#fff');
    word(c, 'ठेला बंद?', 470, 980, 180, '#ff4a2e', { white: 1, rot: -.03 }); word(c, '1 नुस्खा...', 1400, 980, 180, '#ffe11f', { rot: -.03 });
  },
};
