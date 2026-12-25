// STORY=<folder in stories/> node render.js ...   (default kulfi)
// node render.js <build_dir> <first> <last> [workers]        -> build/f/00000.jpg ...
// node render.js <build_dir> sheet t1,t2,... <out.jpg> [cols] [width]  -> contact sheet for review
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [B, A1, A2, A3, A4, A5] = process.argv.slice(2), TL = JSON.parse(fs.readFileSync(path.join(B, 'timeline.json'))), ST = process.env.STORY || 'kulfi', bgs = path.join(__dirname, '../stories', ST, 'bg');
async function page(b) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(__dirname, 'render.html') + '?s=' + ST); const im = Object.fromEntries(fs.readdirSync(bgs).map(f => [f.replace('.jpg', ''), 'data:image/jpeg;base64,' + fs.readFileSync(path.join(bgs, f)).toString('base64')]));
  await p.evaluate(async ([tl, im]) => { TL = tl; for (const k in im) { const i = new Image(); i.src = im[k]; await i.decode(); BG[k] = await createImageBitmap(i); } await document.fonts.load('800 40px Baloo', 'क'); await document.fonts.load('800 40px Baloo', 'A'); window.C = document.getElementById('c').getContext('2d'); C.imageSmoothingQuality = 'high'; }, [TL, im]); return p;
}
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  if (A1 === 'sheet') { const p = await page(b), ts = A2.split(',').map(Number), w = +(A5 || 640); const u = await p.evaluate(([ts, cols, w]) => { const h = w * 9 / 16, o = document.createElement('canvas'); o.width = cols * w; o.height = Math.ceil(ts.length / cols) * h; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; ts.forEach((t, i) => { frame(C, t); C.setTransform(1, 0, 0, 1, 0, 0); const x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(C.canvas, x, y, w, h); g.font = '20px sans-serif'; g.fillStyle = '#000'; g.fillRect(x, y, 62, 24); g.fillStyle = '#ff0'; g.fillText(t.toFixed(2), x + 5, y + 18); }); return o.toDataURL('image/jpeg', .9); }, [ts, +(A4 || 3), w]); fs.writeFileSync(A3, Buffer.from(u.split(',')[1], 'base64')); }
  else { const out = path.join(B, process.env.FRAMES || 'f'); fs.mkdirSync(out, { recursive: true }); let n = +A1; const last = +A2, t0 = Date.now(); await Promise.all(Array.from({ length: +(A3 || 4) }, async () => { const p = await page(b); for (;;) { const i = n++; if (i > last) break; const u = await p.evaluate(t => { frame(C, t); return C.canvas.toDataURL('image/jpeg', .95); }, i / TL.fps); fs.writeFileSync(path.join(out, String(i).padStart(5, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); } })); console.log('frames', +A1, '-', last, ((Date.now() - t0) / 1000).toFixed(1) + ' s'); }
  await b.close();
})();
