// YouTube thumbnails drawn with the story's own puppets
function rays(c, x, y, a, b) { for (let i = 0; i < 28; i++) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 2400, i * TAU / 28, (i + 1) * TAU / 28); c.fill(); } }
const word = (c, s, x, y, px, f, r = 0) => { text(c, s, x, y + px * .05, px, { r, st: '#1a0508', sw: px * .34 }); text(c, s, x, y, px, { r, st: '#fff', sw: px * .2 }); text(c, s, x, y, px, { r, f, st: '#1a0508', sw: px * .06 }); };
CAST.laal = { ...CAST.harpal, skin: '#e4623d', skin2: '#b93f20' };
const halo = (c, f) => { const o = new OffscreenCanvas(W, H), g = o.getContext('2d'); f(g); c.save(); c.shadowColor = '#fff'; c.shadowBlur = 26; for (let i = 0; i < 4; i++) c.drawImage(o, 0, 0); c.restore(); };
const THUMBS = {
  A(c) {      // terrified seth in the pot, furious father of the groom
    c.save(); c.filter = 'blur(7px) brightness(.75) saturate(1.3)'; c.drawImage(BG.shaadi, -40, -30, W + 80, H + 60); c.restore(); glow(c, 1300, 520, 900, 'rgba(255,190,60,.75)');
    halo(c, g => { g.save(); g.translate(1290, 1130); g.scale(1.45, 1.35); patilaBack(g); g.restore(); g.save(); g.beginPath(); g.rect(0, -200, W, 200 + 640); g.clip(); put(g, 'kala', 1290, 1840, 1.62, { near: { a: .55, b: 2.05, h: 'palm' }, far: { a: .9, b: 1.85, h: 'palm' }, face: { mood: 'shock', m: 3, soot: 1, gx: -.9 } }, false, 0); g.restore(); g.save(); g.translate(1290, 1130); g.scale(1.45, 1.35); patilaFront(g); g.restore(); });
    halo(c, g => put(g, 'laal', 330, 1500, 1.32, { near: { a: -.05, b: 1.5, h: 'fist' }, far: { a: 1.35, b: .1, h: 'point' }, face: { mood: 'angry', m: 3, gx: .9, tilt: .05 } }, false, 0));
    word(c, '300 मेहमान', 610, 860, 190, '#ffffff', -.04); word(c, 'खाना ZERO!', 640, 1010, 180, '#ffe11a', -.03); burst(c, 1720, 210, 170, 'छुप जा!', 1);
  },
  B(c) {      // the closed red bundle and the frightened miser
    rays(c, 1300, 600, '#4a1030', '#6d1740'); glow(c, 1330, 600, 900, 'rgba(255,170,60,.95)');
    halo(c, g => put(g, 'kaudi', 420, 1480, 1.36, { near: { a: .5, b: 2.1, h: 'palm' }, far: { a: 1.0, b: 1.6, h: 'palm' }, face: { mood: 'shock', m: 3, gx: .95, tear: .5 } }, false, 0)); halo(c, g => at(g, 1330, 1000, 3.5, q => potli(q), .03)); for (let i = 0; i < 10; i++) sparkle(c, 950 + i * 95, 220 + (i * 173 % 640), 34, i);
    word(c, '15 साल से बंद!', 1230, 170, 200, '#ffe11a', -.03); word(c, 'इसमें क्या है?', 1330, 960, 150, '#ffffff', .02);
  },
};
