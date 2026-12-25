// quick look at one page: node shot.js <html> <out.jpg>
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto('file://' + path.resolve(process.argv[2])); await p.addStyleTag({ content: 'body{margin:0}' }); await p.screenshot({ path: process.argv[3], type: 'jpeg', quality: 92 }); await b.close(); })();
