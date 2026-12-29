// usage: node render.js <workdir> <outdir> <spec: "a-b" range or comma list> [workers=4] [scale=1]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [W,O,spec,wk='4']=process.argv.slice(2);fs.mkdirSync(O,{recursive:true});
const T={'.html':'text/html','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=u=='/'?path.join(__dirname,'scene.html'):path.join(W,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':T[path.extname(f)]||'','cache-control':'no-store'});r.end(d)}})});
srv.listen(0,async()=>{let L=spec.includes('-')?(([a,b])=>Array.from({length:b-a},(_,i)=>+a+i))(spec.split('-').map(Number)):spec.split(',').map(Number);
 const b=await chromium.launch();let i=0;
 await Promise.all(Array.from({length:+wk},async()=>{const pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>console.log('ERR',e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);await pg.evaluate(()=>init());
  while(i<L.length){const n=L[i++];await pg.evaluate(n=>show(n),n);await pg.screenshot({path:`${O}/${String(n).padStart(4,'0')}.jpg`,type:'jpeg',quality:96})}}));
 await b.close();srv.close()});
