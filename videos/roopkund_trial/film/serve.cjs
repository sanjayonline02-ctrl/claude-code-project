// tiny static server: film folder at /, work folder at /w/
const http=require('http'),fs=require('fs'),path=require('path');
module.exports=(W)=>new Promise(r=>{const M={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'};
 const s=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);const w=u.startsWith('/w/');const root=w?W:__dirname;const f=path.join(root,path.normalize(w?u.slice(3):u));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end();}a.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a);}).listen(0,'127.0.0.1',()=>r(s));});
