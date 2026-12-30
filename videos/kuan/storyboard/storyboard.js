// Kuan storyboard: 6 key frames at 1080x1920 -> one contact sheet. Run: node storyboard.js
const { chromium } = require('playwright'); const path = require('path');
const GY=520, H=18, TOP=380, BOT=1290, CW=240, GAP=16, X0=36;           // 1 haath = 18 px
const COL=[['JOSH','#ff9f2e'],['AADAT','#35d6c0'],['JUNOON','#b48bff'],['GUSSA','#ff4d4d']];
const rnd=s=>{let x=Math.sin(s*91.7)*43758.5;return x-Math.floor(x)};
function man(cx,fy,c,p='dig'){ // about 104 px tall
  if(p==='sleep') return `<g stroke="#f4f1ea" stroke-width="9" stroke-linecap="round" fill="none"><path d="M${cx-45} ${fy-8}H${cx+22}"/><circle cx="${cx+38}" cy="${fy-15}" r="14" fill="#f4f1ea" stroke="none"/><path d="M${cx+27} ${fy-27}q12 -9 24 2" stroke="${c}" stroke-width="8"/></g><text x="${cx+44}" y="${fy-42}" fill="#cfd8ff" font-size="30">z z</text>`;
  const arm={dig:`M${cx} ${fy-66}L${cx+26} ${fy-50}L${cx+36} ${fy-70}`,up:`M${cx-30} ${fy-104}L${cx} ${fy-66}L${cx+30} ${fy-104}`,walk:`M${cx-14} ${fy-44}L${cx} ${fy-66}L${cx+16} ${fy-46}`,sad:`M${cx-10} ${fy-38}L${cx} ${fy-66}L${cx+10} ${fy-38}`}[p];
  const tool=p==='dig'?`<path d="M${cx+14} ${fy-38}L${cx+46} ${fy-88}" stroke="#a9743f" stroke-width="7"/><path d="M${cx+26} ${fy-96}Q${cx+52} ${fy-92} ${cx+62} ${fy-68}" stroke="#d9dee3" stroke-width="8"/>`:'';
  return `<g stroke="#f4f1ea" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M${cx-16} ${fy}L${cx} ${fy-34}L${cx+16} ${fy}M${cx} ${fy-34}V${fy-72}"/><path d="${arm}"/>${tool}<circle cx="${cx}" cy="${fy-88}" r="15" fill="#f4f1ea" stroke="none"/><path d="M${cx-15} ${fy-93}Q${cx} ${fy-112} ${cx+15} ${fy-93}" stroke="${c}" stroke-width="9"/></g>`;
}
function col(i,o){ const [n,c]=COL[i],x=X0+i*(CW+GAP),cx=x+CW/2,w=138,sx=cx-w/2,by=GY+o.d*H; let s='';
  s+=`<clipPath id="k${i}"><rect x="${x}" y="${TOP}" width="${CW}" height="${BOT-TOP}" rx="16"/></clipPath><g clip-path="url(#k${i})">`;
  s+=`<rect x="${x}" y="${TOP}" width="${CW}" height="${GY-TOP}" fill="${o.night?'#0d1430':'#2b2233'}"/>`;
  [['#6b4426',0,12],['#543319',12,26],['#40260f',26,39]].forEach(([f,a,b])=>s+=`<rect x="${x}" y="${GY+a*H}" width="${CW}" height="${(b-a)*H}" fill="${f}"/>`);
  for(let k=0;k<26;k++){s+=`<circle cx="${x+rnd(k+i*40)*CW}" cy="${GY+10+rnd(k*3+i*17)*37*H}" r="${3+rnd(k+9)*7}" fill="#000" opacity=".2"/>`}
  s+=`<rect x="${x}" y="${GY+39*H}" width="${CW}" height="${H}" fill="#8b8f98"/><rect x="${x}" y="${GY+40*H}" width="${CW}" height="${BOT-GY-40*H}" fill="${o.xray?'#1fa8ff':'#0b0705'}"/>`;
  if(!o.xray&&!o.water)s+=`<text x="${cx}" y="${GY+40*H+36}" text-anchor="middle" fill="#6d5a48" font-size="32">?</text>`;
  s+=`<rect x="${sx}" y="${GY}" width="${w}" height="${o.d*H}" fill="#0a0604"/>`;
  if(o.fill)s+=`<rect x="${sx}" y="${GY+o.fill*H}" width="${w}" height="${(o.d-o.fill)*H}" fill="#7d5230"/>`;
  if(o.brick)for(let y=GY;y<by-16;y+=18)s+=`<rect x="${sx}" y="${y}" width="15" height="15" fill="#c4553a"/><rect x="${sx+w-15}" y="${y}" width="15" height="15" fill="#c4553a"/>`;
  if(o.water)s+=`<rect x="${sx+15}" y="${by-o.water}" width="${w-30}" height="${o.water}" fill="#1fa8ff"/><path d="M${sx+15} ${by-o.water}h${w-30}" stroke="#c9efff" stroke-width="5"/>`;
  const fy=(o.fill?GY+o.fill*H:by);
  if(o.pose!=='gone')s+=man(cx+(o.dx||0),o.top?GY:fy,c,o.pose);
  if(o.left)s+=`<path d="M${cx-40} ${by-6}h70M${cx+30} ${by-26}q12 20 0 26" stroke="#d9dee3" stroke-width="7" fill="none"/>`;
  if(o.broken)s+=`<path d="M${cx-50} ${by-6}h34M${cx+22} ${by-8}l30 -12" stroke="#a9743f" stroke-width="7"/>`;
  s+=`</g><rect x="${x}" y="${TOP}" width="${CW}" height="${BOT-TOP}" rx="16" fill="none" stroke="${c}" stroke-width="${o.hot?7:3}"/>`;
  s+=`<text x="${cx}" y="${TOP-44}" text-anchor="middle" fill="${c}" font-size="40">${n}</text><text x="${cx}" y="${TOP-10}" text-anchor="middle" fill="#fff" font-size="28">${o.fill||o.d} haath</text>`;
  if(o.dim)s+=`<rect x="${x}" y="${TOP}" width="${CW}" height="${BOT-TOP}" rx="16" fill="#000" opacity=".55"/>`;
  return s}
function frame(f){ const z=f.zoom;
  return `<svg width="1080" height="1920" viewBox="0 0 1080 1920" font-family="DejaVu Sans" font-weight="700"><rect width="1080" height="1920" fill="#0a090c"/>
  <g ${z?`transform="translate(540 850) scale(${z.s}) translate(${-z.x} ${-z.y})"`:''}>${f.c.map((o,i)=>col(i,o)).join('')}</g>
  ${z?`<rect width="1080" height="285" fill="#0a090c"/><rect y="1290" width="1080" height="630" fill="#0a090c"/>`:''}
  <text x="540" y="185" text-anchor="middle" fill="#fff" font-size="50">PAANI TAK KAUN <tspan fill="#35b8ff">PAHUNCHEGA?</tspan></text><text x="540" y="262" text-anchor="middle" fill="#ffd36b" font-size="50">DIN ${f.day}</text>
  <text x="540" y="1375" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" font-size="60">${f.cap}</text></svg>`}
const jq={d:39,pose:'gone',left:1,dim:1}, jn={d:36,fill:9,pose:'sad',dim:1}, gs={d:39,pose:'sad',broken:1,dim:1};
const F=[
 {n:'Shot 2 · Din 1',day:1,cap:'AADAT NE SIRF 1',c:[{d:10,pose:'dig'},{d:1,pose:'dig',brick:1,hot:1},{d:8,pose:'dig'},{d:6,pose:'dig'}]},
 {n:'Shot 4 · Din 5',day:5,cap:'AUR CHALA GAYA',c:[{d:39,pose:'walk',top:1,dx:-88,left:1,hot:1},{d:5,pose:'dig',brick:1},{d:30,pose:'dig'},{d:24,pose:'dig'}]},
 {n:'Shot 5 · Din 7',day:7,cap:'SAB DHANS GAYA',c:[jq,{d:7,pose:'dig',brick:1},{...jn,dim:0,hot:1},{d:32,pose:'dig'}]},
 {n:'Shot 7 · Din 22',day:22,cap:'ROZ NEEND',c:[{...jq},{d:22,pose:'sleep',brick:1,night:1,hot:1},jn,gs]},
 {n:'Shot 8 · Din 40',day:40,cap:'PAANI AA GAYA!',c:[jq,{d:40,pose:'up',brick:1,water:46,hot:1},jn,gs]},
 {n:'Shot 9 · X-ray zoom',day:40,cap:'SIRF 1 HAATH DOOR',zoom:{s:3.1,x:284,y:1175},c:[{...jq,dim:0,xray:1,hot:1},{d:40,pose:'up',brick:1,water:50,xray:1},jn,gs]}];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1720,height:2090}});
 await p.setContent(`<body style="margin:0;background:#1b1a20;display:grid;grid-template-columns:repeat(3,540px);gap:25px;padding:25px;font:700 26px DejaVu Sans;color:#fff">${F.map(f=>`<div>${frame(f).replace('width="1080" height="1920" viewBox','width="540" height="960" viewBox')}<div style="padding-top:4px">${f.n}</div></div>`).join('')}</body>`.replace(/id="k(\d)"/g,'id="k$1"'));
 await p.screenshot({path:path.join(__dirname,'storyboard.png')});await b.close()})();
