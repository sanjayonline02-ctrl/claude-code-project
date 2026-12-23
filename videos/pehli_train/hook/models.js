import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const M=(g,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(...s)));return g;};
const cyl=(r1,r2,h,n=40)=>new THREE.CylinderGeometry(r1,r2,h,n),box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),sph=(r,n=12)=>new THREE.SphereGeometry(r,n,n),tor=(r,t,n=48)=>new THREE.TorusGeometry(r,t,8,n);
export function wheel(R,sp,w=.12){const a=[M(tor(R-.05,.055)),M(cyl(R-.03,R-.03,w,48),[0,0,0],[Math.PI/2,0,0],[1,1,1])];
  // open rim: use a lathe ring rather than the solid disc
  const pts=[[R-.10,-w/2],[R,-w/2],[R,w/2-.02],[R+.035,w/2-.02],[R+.035,w/2],[R-.10,w/2],[R-.10,-w/2]].map(p=>new THREE.Vector2(...p));a[1]=M(new THREE.LatheGeometry(pts,56),[0,0,0],[Math.PI/2,0,0]);
  a.push(M(cyl(.15,.15,w*1.5,24),[0,0,0],[Math.PI/2,0,0]),M(cyl(.07,.07,w*2.2,16),[0,0,0],[Math.PI/2,0,0]));
  for(let i=0;i<sp;i++){const t=i/sp*Math.PI*2;a.push(M(box(.05,R-.12,.055),[Math.sin(t)*(R/2+.02),Math.cos(t)*(R/2+.02),0],[0,0,-t]));}
  return mergeGeometries(a.map(strip));}
const strip=g=>{for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);return g;};
export function locomotive(){ // faces +x. returns {body, bright, wheels:[{x,r,geo}]}
  const b=[],br=[];const H=Math.PI/2,by=1.86,bR=.60;
  b.push(M(cyl(bR,bR,3.3,56),[.15,by,0],[0,0,H]));           // boiler
  b.push(M(cyl(bR+.07,bR+.07,.85,56),[2.2,by,0],[0,0,H]));    // smokebox
  b.push(M(box(.85,.9,1.2),[2.2,1.35,0]));
  for(const x of[-1.1,-.35,.4,1.15,1.72])br.push(M(cyl(bR+.018,bR+.018,.06,56),[x,by,0],[0,0,H]));
  // smokebox front: door, ring, hinges, dart
  b.push(M(new THREE.SphereGeometry(.95,40,12,0,Math.PI*2,0,.58),[1.86,by,0],[0,0,-H]));
  br.push(M(tor(.53,.022),[2.645,by,0],[0,H,0]));b.push(M(tor(.655,.03),[2.63,by,0],[0,H,0]));
  for(const y of[-.2,.2])b.push(M(box(.035,.06,.75),[2.76,by+y,-.08]));br.push(M(cyl(.05,.05,.14,16),[2.84,by,0],[0,0,H]),M(box(.03,.3,.035),[2.88,by-.08,0],[.35,0,0]));
  for(let i=0;i<28;i++){const t=i/28*6.2832;b.push(M(sph(.02,6),[2.64,by+Math.cos(t)*.605,Math.sin(t)*.605]));}
  // chimney with flared cap
  const ch=[[.30,0],[.23,.12],[.2,.3],[.19,1.05],[.205,1.35],[.26,1.42],[.33,1.52],[.31,1.6],[.23,1.6],[.17,1.5],[.17,.3]].map(p=>new THREE.Vector2(...p));b.push(M(new THREE.LatheGeometry(ch,44),[2.2,by+.58,0]));br.push(M(tor(.325,.02),[2.2,by+2.1,0],[H,0,0]));
  // dome + safety valves
  const dm=[[.36,0],[.29,.08],[.27,.42],[.25,.55],[.17,.68],[.06,.74],[.001,.75]].map(p=>new THREE.Vector2(...p));br.push(M(new THREE.LatheGeometry(dm,40),[.45,by+.52,0]));
  // raised firebox (haystack)
  b.push(M(box(1.2,1.5,1.24),[-1.95,1.6,0]));b.push(M(cyl(.70,.70,1.2,48),[-1.95,by+.18,0],[0,0,H]));
  for(const x of[-1.38,-2.52])br.push(M(cyl(.715,.715,.05,48),[x,by+.18,0],[0,0,H]));
  br.push(M(cyl(.07,.09,.5,16),[-1.95,by+1.05,.16]),M(cyl(.07,.09,.5,16),[-1.95,by+1.05,-.16]),M(box(.05,.04,.62),[-1.95,by+1.32,0]));
  // frames, footplate, buffer beam
  for(const s of[-1,1]){b.push(M(box(6.0,.34,.06),[-.05,1.0,s*.92]),M(box(6.3,.05,.42),[0,1.24,s*.9]));
    br.push(M(cyl(.017,.017,4.0,8),[.35,by+.32,s*.71],[0,0,H]));for(const x of[-1.2,.2,1.6])br.push(M(cyl(.014,.014,.12,6),[x,by+.32,s*.66],[H,0,0]));
    b.push(M(cyl(.24,.24,.95,30),[2.25,.9,s*.80],[0,0,H]),M(cyl(.27,.27,.05,30),[2.74,.9,s*.80],[0,0,H]),M(cyl(.27,.27,.05,30),[1.76,.9,s*.80],[0,0,H]));
    br.push(M(cyl(.03,.03,1.0,12),[1.3,.88,s*.80],[0,0,H]));
    // buffers
    b.push(M(cyl(.13,.17,.34,24),[3.28,1.06,s*.78],[0,0,-H]),M(cyl(.21,.21,.06,30),[3.56,1.06,s*.78],[0,0,H]),M(cyl(.06,.06,.3,14),[3.4,1.06,s*.78],[0,0,H]));
    for(const x of[-1.75,.05])b.push(M(new THREE.CylinderGeometry(.86,.86,.3,40,1,true,Math.PI-1.15,2.3),[x,.79,s*.88],[H,0,s>0?0:0].map((q,i)=>i===0?H:q)));
    for(let i=0;i<14;i++)b.push(M(sph(.018,6),[-2.8+i*.42,1.1,s*.955]));
    // lamp irons / lamps
    br.push(M(cyl(.09,.10,.24,18),[3.05,1.45,s*.62]),M(cyl(.075,.075,.03,18),[3.17,1.46,s*.62],[0,0,H]),M(cyl(.02,.07,.09,14),[3.05,1.62,s*.62]));}
  b.push(M(box(.14,.38,2.15),[3.1,1.06,0]),M(box(1.2,.06,1.9),[-3.0,1.2,0]));
  for(let i=0;i<13;i++)for(const y of[.93,1.19])b.push(M(sph(.02,6),[3.18,y,-.96+i*.16]));
  b.push(M(tor(.07,.024,20),[3.24,.98,.0],[0,H,0]));
  // backhead fire door
  b.push(M(cyl(.24,.24,.05,30),[-2.58,1.45,0],[0,0,H]));
  return{body:mergeGeometries(b.map(strip)),bright:mergeGeometries(br.map(strip)),wheels:[{x:-1.75,r:.79,geo:wheel(.79,16)},{x:.05,r:.79,geo:wheel(.79,16)},{x:2.0,r:.53,geo:wheel(.53,11)}]};
}
export function rope(pts,R,{seg=600,rad=24,twist=9,lobes=3}={}){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'centripetal');const L=c.getLength(),pos=[],nor=[],ind=[],col=[];const up=new THREE.Vector3(0,1,0);
  for(let i=0;i<=seg;i++){const p=c.getPointAt(i/seg),t=c.getTangentAt(i/seg),n=new THREE.Vector3().crossVectors(up,t).normalize(),bn=new THREE.Vector3().crossVectors(t,n);const s=i/seg*L;
    for(let j=0;j<=rad;j++){const a=j/rad*6.28318,q=(a*lobes/2+s*twist/R*.13),cu=Math.abs(Math.cos(q)),r=R*(.70+.30*Math.pow(cu,.62));const e=.02,cu2=Math.abs(Math.cos(q+e)),dr=R*.30*(Math.pow(cu2,.62)-Math.pow(cu,.62))/e*lobes/2;
      const ca=Math.cos(a),sa=Math.sin(a);const d=n.clone().multiplyScalar(ca).addScaledVector(bn,sa),tg=n.clone().multiplyScalar(-sa).addScaledVector(bn,ca);pos.push(p.x+d.x*r,p.y+d.y*r,p.z+d.z*r);const N=d.clone().addScaledVector(tg,-THREE.MathUtils.clamp(dr/r,-1.6,1.6)).normalize();nor.push(N.x,N.y,N.z);const o=.35+.65*Math.pow(cu,.5);col.push(o,o,o);
      if(i<seg&&j<rad){const A=i*(rad+1)+j;ind.push(A,A+rad+1,A+1,A+1,A+rad+1,A+rad+2);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ind);g.userData={curve:c,L};return g;}
export function fibres(curve,R,n,seed,len=.02){const r=rng(seed),pos=[],up=new THREE.Vector3(0,1,0);for(let i=0;i<n;i++){const u=r(),p=curve.getPointAt(u),t=curve.getTangentAt(u),nn=new THREE.Vector3().crossVectors(up,t).normalize(),bn=new THREE.Vector3().crossVectors(t,nn);const a=r()*6.283,d=nn.multiplyScalar(Math.cos(a)).addScaledVector(bn,Math.sin(a));const l=len*(.3+r()*r()*1.6),w=R*.014*(.6+r());
    const q=p.clone().addScaledVector(d,R*.92);const dir=d.clone().multiplyScalar(.45+r()*.5).addScaledVector(t,(r()-.3)*1.8).normalize();const m=q.clone().addScaledVector(dir,l*.55),e=m.clone().addScaledVector(dir.addScaledVector(t,(r()-.5)*1.3).add(new THREE.Vector3(0,-.35*r(),0)).normalize(),l*.5);const s=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(.3,.2,1)).normalize().multiplyScalar(w);
    const v=(x,k)=>[x.x+s.x*k,x.y+s.y*k,x.z+s.z*k];pos.push(...v(q,1),...v(q,-1),...v(m,.8),...v(q,-1),...v(m,-.8),...v(m,.8),...v(m,.8),...v(m,-.8),...v(e,0));}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;}
export function street(){ // old Bombay house fronts on both sides, palms; road runs along x
  const r=rng(11),out=[];
  for(const s of[-1,1]){const a=[];let x=-75;while(x<120){const w=6+r()*6,h=5+r()*5.5,d=8,z=s*(15+r()*1.5+d/2);a.push(M(box(w,h,d),[x+w/2,h/2,z]));
      const sh=new THREE.Shape([[-d/2-.7,0],[d/2+.7,0],[0,2.2+r()*1.2]].map(p=>new THREE.Vector2(...p)));a.push(M(new THREE.ExtrudeGeometry(sh,{depth:w+.5,bevelEnabled:false}),[x-.25,h,z],[0,Math.PI/2,0]).toNonIndexed());
      const f=z-s*d/2;const fl=Math.floor(h/3);for(let k=1;k<=fl;k++){if(r()<.75){const y=k*2.9;a.push(M(box(w*.9,.12,1.3),[x+w/2,y,f-s*.6]),M(box(w*.9,.07,.07),[x+w/2,y+.95,f-s*1.2]),M(box(w*.96,.09,1.7),[x+w/2,y+2.35,f-s*.75],[s*.22,0,0]));for(let q=0;q<=6;q++)a.push(M(box(.1,2.4,.1),[x+w*.05+q*w*.15,y+1.2,f-s*1.2]));for(let q=0;q<w*3.4;q++)a.push(M(box(.035,.95,.035),[x+w*.05+q*.27,y+.48,f-s*1.2]));}}
      x+=w+(r()<.3?2.5:.15);}
    for(let i=0;i<11;i++){const x0=-60+i*16+r()*8,z0=s*(12.6+r()*1.5),h=8+r()*5,ln=(r()-.5)*.18;let px=x0,py=0;for(let k=0;k<8;k++){const an=ln*(1+k*.25);a.push(M(cyl(.13-.006*k,.14-.006*k,h/8*1.04,8),[px+Math.sin(an)*h/16,py+h/16,z0],[0,0,-an]));px+=Math.sin(an)*h/8;py+=h/8;}
      const tri=[];for(let k=0;k<19;k++){const t=k/19*6.283+r()*.5,L=2.3+r()*1.1;let q=[px,py,z0],e=.95-r()*1.25;const st=11;for(let u=0;u<st;u++){const l=L/st,dx=Math.cos(t)*Math.cos(e)*l,dy=Math.sin(e)*l,dz=Math.sin(t)*Math.cos(e)*l,n=[q[0]+dx,q[1]+dy,q[2]+dz];const w=.03*(1-u/st)+.008;tri.push(q[0],q[1]+w,q[2],q[0],q[1]-w,q[2],...n);
        const ll=(.62*Math.sin((u+1.6)/(st+1.4)*Math.PI)+.1);for(const sd of[-1,1])for(const h of[.0,.5]){const b=[q[0]+dx*h,q[1]+dy*h,q[2]+dz*h],lx=-Math.sin(t)*sd,lz=Math.cos(t)*sd;tri.push(...b,b[0]+dx*.42,b[1]+dy*.42,b[2]+dz*.42,b[0]+lx*ll*.72+dx*1.5,b[1]-ll*(.45+r()*.25)+dy,b[2]+lz*ll*.72+dz*1.5);}q=n;e-=.2+r()*.05;}}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(tri,3));G.computeVertexNormals();a.push(G);}
    out.push(mergeGeometries(a.map(strip)));}
  return out;}

