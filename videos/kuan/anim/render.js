// node render.js <outdir> all [workers]  |  node render.js <outdir> 12.5,20 (still frames at video seconds)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [out,what='all',nw='4']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const font=fs.readFileSync(path.join(__dirname,'oswald-600.woff2')).toString('base64');
const html=`<style>@font-face{font-family:Osw;font-weight:600;src:url(data:font/woff2;base64,${font})}</style><script>${fs.readFileSync(path.join(__dirname,'scene.js'))}</script>`;
(async()=>{const mk=async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(html);await p.evaluate(()=>init());return{b,p}};
 const w0=await mk();const n=await w0.p.evaluate(()=>FRAMES);fs.writeFileSync(path.join(out,'cues.json'),JSON.stringify(await w0.p.evaluate(()=>cues())));
 let list=what==='all'?[...Array(n).keys()]:what.split(',').map(s=>Math.round(+s*30));const name=f=>path.join(out,`f${String(f).padStart(5,'0')}.jpg`);if(what==='all')list=list.filter(f=>!fs.existsSync(name(f)));
 const ws=[w0];while(ws.length<Math.min(+nw,list.length))ws.push(await mk());let i=0;const t0=Date.now();
 await Promise.all(ws.map(async({b,p})=>{while(i<list.length){const f=list[i++];const d=await p.evaluate(f=>frame(f),f);fs.writeFileSync(name(f),Buffer.from(d,'base64'));if(i%100===0)console.log(i,'/',list.length,((Date.now()-t0)/1000).toFixed(0)+'s')}await b.close()}));console.log('done',list.length,'of',n)})();
