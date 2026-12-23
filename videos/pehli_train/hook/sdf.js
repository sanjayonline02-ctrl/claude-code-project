// Organic figures: signed-distance bodies turned into meshes with surface nets.
import * as THREE from 'three';
const {sqrt,max,min,abs,sin,cos,PI,floor,hypot}=Math;
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// a primitive: tapered capsule {a,b,ra,rb,c(region),k(blend)} or ellipsoid {e:[x,y,z],r:[..],c}
function dPrim(p,x,y,z){
  if(p.e){const dx=(x-p.e[0])/p.r[0],dy=(y-p.e[1])/p.r[1],dz=(z-p.e[2])/p.r[2];const l=sqrt(dx*dx+dy*dy+dz*dz);return (l-1)*p.m;}
  const A=p.a,B=p.b,bx=p.bx,by=p.by,bz=p.bz;const px=x-A[0],py=y-A[1],pz=z-A[2];
  const h=cl((px*bx+py*by+pz*bz)*p.il,0,1);const qx=px-bx*h,qy=py-by*h,qz=pz-bz*h;
  let R=p.ra+(p.rb-p.ra)*h;if(p.f)R+=p.f*(sin(Math.atan2(qz,qx)*p.n+h*3.+(p.o||0))+.6*sin(Math.atan2(qz,qx)*(p.n*1.7)+2.-h*5.));return sqrt(qx*qx+qy*qy+qz*qz)-R;
}
export function mesh(prims,vox,colors){
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const p of prims){
    if(p.e){p.m=min(...p.r);for(let i=0;i<3;i++){lo[i]=min(lo[i],p.e[i]-p.r[i]);hi[i]=max(hi[i],p.e[i]+p.r[i]);}}
    else{p.bx=p.b[0]-p.a[0];p.by=p.b[1]-p.a[1];p.bz=p.b[2]-p.a[2];p.il=1/(p.bx*p.bx+p.by*p.by+p.bz*p.bz+1e-12);
      for(let i=0;i<3;i++){lo[i]=min(lo[i],p.a[i]-p.ra,p.b[i]-p.rb);hi[i]=max(hi[i],p.a[i]+p.ra,p.b[i]+p.rb);}}
    p.k=p.k??.05;
  }
  for(let i=0;i<3;i++){lo[i]-=vox*2.5;hi[i]+=vox*2.5;}
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/vox)+1),[nx,ny,nz]=n;
  const f=(x,y,z)=>{let d=1e3;for(const p of prims){const e=dPrim(p,x,y,z),k=p.k;if(e-d>k)continue;if(d-e>k){d=e;continue;}const h=max(k-abs(d-e),0)/k;d=min(d,e)-h*h*k*.25;}return d;};
  const v=new Float32Array(nx*ny*nz);let i=0;
  // coarse skip: evaluate every cell only when near the surface
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){let skip=0;for(let x=0;x<nx;x++,i++){if(skip>0){skip--;v[i]=1;continue;}const d=f(lo[0]+x*vox,lo[1]+y*vox,lo[2]+z*vox);v[i]=d;if(d>vox*3)skip=floor(d/vox-2.2);}}
  const idx=new Int32Array(nx*ny*nz).fill(-1),pos=[],ind=[];const o=[1,nx,nx*ny];
  const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];const g=new Float32Array(8);
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
    const c=x+y*nx+z*nx*ny;let m=0;for(let q=0;q<8;q++){g[q]=v[c+(q&1)+((q>>1)&1)*nx+((q>>2)&1)*nx*ny];if(g[q]<0)m|=1<<q;}
    if(m===0||m===255)continue;let sx=0,sy=0,sz=0,k=0;
    for(const[a,b]of E){if(((m>>a)&1)===((m>>b)&1))continue;const t=g[a]/(g[a]-g[b]);sx+=(a&1)+((b&1)-(a&1))*t;sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t;sz+=((a>>2)&1)+(((b>>2)&1)-((a>>2)&1))*t;k++;}
    idx[c]=pos.length/3;pos.push(lo[0]+(x+sx/k)*vox,lo[1]+(y+sy/k)*vox,lo[2]+(z+sz/k)*vox);
    for(let a=0;a<3;a++){const u=(a+1)%3,w=(a+2)%3;const co=[x,y,z];if(co[u]===0||co[w]===0)continue;const s=v[c],s2=v[c+o[a]];if((s<0)===(s2<0))continue;
      const A=idx[c],B=idx[c-o[u]],C=idx[c-o[u]-o[w]],D=idx[c-o[w]];if(s<0)ind.push(A,B,C,A,C,D);else ind.push(A,C,B,A,D,C);}
  }
  const N=new Float32Array(pos.length),Cc=new Float32Array(pos.length),h=vox*.6;
  for(let q=0;q<pos.length;q+=3){const x=pos[q],y=pos[q+1],z=pos[q+2];
    const gx=f(x+h,y,z)-f(x-h,y,z),gy=f(x,y+h,z)-f(x,y-h,z),gz=f(x,y,z+h)-f(x,y,z-h),l=hypot(gx,gy,gz)||1;N[q]=gx/l;N[q+1]=gy/l;N[q+2]=gz/l;
    // nearest region gives the colour; a one-voxel blend with the next region keeps the edge smooth
    let bd=1e9,bc=0,b2=1e9,c2=0;for(const p of prims){const e=dPrim(p,x,y,z),c=p.c||0;if(e<bd){if(c!==bc){b2=bd;c2=bc;}bd=e;bc=c;}else if(c!==bc&&e<b2){b2=e;c2=c;}}
    const w=.5+.5*min(1,max(0,(b2-bd)/(vox*1.1))),A=colors[bc]??colors[0],B=colors[c2]??colors[0];for(let i=0;i<3;i++)Cc[q+i]=(A.length?A[i]:A)*w+(B.length?B[i]:B)*(1-w);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(Cc,3));G.setIndex(ind);return G;
}
export const cap=(a,b,ra,rb,c=0,k=.05)=>({a,b,ra,rb,c,k});export const ell=(e,r,c=0,k=.03)=>({e,r,c,k});
export function ik(h,f,l1,l2,bend){const dx=f[0]-h[0],dy=f[1]-h[1],dz=f[2]-h[2];let d=hypot(dx,dy,dz);const D=min(d,(l1+l2)*.999);const a=(l1*l1-l2*l2+D*D)/(2*D),hh=sqrt(max(l1*l1-a*a,0));const ux=dx/d,uy=dy/d,uz=dz/d;
  let bx=bend[0],by=bend[1],bz=bend[2];const t=bx*ux+by*uy+bz*uz;bx-=t*ux;by-=t*uy;bz-=t*uz;const L=hypot(bx,by,bz)||1;return [h[0]+ux*a+bx/L*hh,h[1]+uy*a+by/L*hh,h[2]+uz*a+bz/L*hh];}
export const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
// regions: 0 skin, 1 cloth, 2 turban, 3 dark cloth
export const COL=[.085,.36,.46,.10];
export const STRIDE=.62; // metres of ground covered per cycle step pair
export function worker(ph,variant,side){
  const KN=[];const P=[],lean=.62+.05*sin(ph*4*PI),hip=[-.12,.80+.018*cos(ph*4*PI),0];
  const up=[sin(lean),cos(lean),0],sh=add(hip,up,.47),nk=add(hip,up,.56);
  const foot=q=>{q=((q%1)+1)%1;const dut=.62;if(q<dut){const t=q/dut;return [.30-t*.68,.045+max(0,t-.72)*.28,max(0,t-.72)*2.6];}const t=(q-dut)/(1-dut),e=t*t*(3-2*t);return [-.38+.68*e,.05+.13*sin(PI*t)+.06*(1-t),.8*(1-e)-.35*sin(PI*t)];};
  for(const s of[-1,1]){const fo=foot(ph+(s>0?.5:0)),h=add(hip,[0,-.02,s*.095]),an=[hip[0]+fo[0],fo[1]+.04,s*.10];const kn=ik(h,an,.41,.41,[1,.25,s*.12]);
    P.push(cap(h,kn,.092,.062,1,.05),cap(kn,add(an,[0,.02,0]),.056,.034,0,.03),cap(add(kn,[-.02,-.03,0]),add(kn,[(an[0]-kn[0])*.45-.03,(an[1]-kn[1])*.45,0]),.05,.034,0,.04));
    const t=fo[2];P.push(cap(add(an,[-.04,-.035,0]),add(an,[.15*cos(t*.9),-.05-.15*sin(t*.9)*.6,s*.015]),.032,.026,0,.025));
    const hem=[kn[0]+(an[0]-kn[0])*.22-.015,kn[1]+(an[1]-kn[1])*.22,kn[2]*.9];P.push({...cap(add(h,[0,-.03,0]),add(kn,[-.01,.03,0]),.100,.100,1,.09),f:.007,n:7,o:s},{...cap(add(kn,[-.01,.03,0]),hem,.100,.106,1,.05),f:.010,n:7,o:s});KN.push(kn);}
  // dhoti back fold
  const mk=[(KN[0][0]+KN[1][0])/2,(KN[0][1]+KN[1][1])/2,0];P.push({...cap(add(hip,[.02,-.06,0]),[mk[0]*.8+hip[0]*.2,mk[1]+.05,0],.10,.07,1,.12),f:.008,n:6});
  P.push(ell(add(hip,[.02,.0,0]),[.125,.12,.15],1,.09),cap(add(hip,up,.06),add(hip,up,.30),.125,.145,variant==1?1:0,.08),cap(add(sh,[-.02,-.06,-.10]),add(sh,[-.02,-.06,.10]),.115,.115,variant==1?1:0,.08));
  P.push(cap(add(hip,up,.03),add(hip,up,.07),.150,.150,1,.03));
  const hd=add(nk,[.115,.105,0]);P.push(cap(add(nk,[-.02,-.03,0]),add(nk,[.08,.07,0]),.064,.056,0,.06),ell(hd,[.098,.118,.082],0,.03),ell(add(hd,[.095,-.015,0]),[.022,.03,.018],0,.02),ell(add(hd,[.06,-.085,0]),[.045,.035,.045],0,.03),ell(add(hd,[-.005,-.02,.085]),[.02,.03,.012],0,.01),ell(add(hd,[-.005,-.02,-.085]),[.02,.03,.012],0,.01));
  if(variant!=2)P.push(ell(add(hd,[-.02,.065,0]),[.135,.072,.125],2,.02),ell(add(hd,[-.045,.115,.01]),[.095,.055,.09],2,.03));else{P.push(ell(add(hd,[-.02,.035,0]),[.103,.10,.09],3,.01));for(let i=0;i<8;i++){const a=i/8*6.283,b2=(i+1)/8*6.283;P.push(cap(add(hd,[-.01+.1*cos(a),.045+.03*cos(a),.09*sin(a)]),add(hd,[-.01+.1*cos(b2),.045+.03*cos(b2),.09*sin(b2)]),.027,.027,2,.012));}}
  // both hands on the rope, rope lies at z=side*.30, y~1.0
  const rz=side*.27,H1=[.42,1.0,rz],H2=[.06,.985,rz];const s1=add(sh,[.02,-.01,side*.19]),s2=add(sh,[.02,-.01,-side*.19]);
  for(const[S,H,b]of[[s1,H2,[-.5,-.5,side*.6]],[s2,H1,[-.1,-1,-side*.9]]]){const e=ik(S,H,.30,.29,b);P.push(ell(S,[.075,.075,.075],variant==1?1:0,.05),cap(S,e,.056,.043,variant==1?1:0,.04),cap(e,H,.043,.028,0,.03),ell(H,[.05,.045,.045],0,.02));}
  return P;
}
export function bystander(v){
  const P=[],T=v%8;const long=T==1||T==4||T==6;
  if(T==2){ // sari, veil
    P.push({...cap([0,.08,0],[0,.75,0],.20,.15,1,.08),f:.008,n:9},cap([0,.8,0],[0,1.22,0],.14,.145,1,.1),cap([0,1.25,-.1],[0,1.25,.1],.09,.09,1,.08),ell([.02,1.47,0],[.09,.115,.082],0,.02),ell([-.03,1.49,0],[.115,.135,.112],1,.02),cap([-.05,1.42,0],[-.09,.85,0],.12,.11,1,.08),cap([.02,1.22,.15],[.12,1.0,.17],.045,.04,1,.04),cap([.12,1.0,.17],[.17,1.2,.04],.036,.03,0,.03));return P;}
  if(T==5){ // child
    P.push(cap([0,.05,.05],[0,.5,.05],.04,.055,0),cap([.03,.05,-.06],[0,.5,-.05],.04,.055,0),cap([0,.48,0],[0,.82,0],.1,.1,1,.06),ell([.02,1.03,0],[.095,.11,.09],0,.03),cap([0,.82,.1],[.1,.62,.16],.035,.028,0),cap([0,.82,-.1],[.26,.98,-.12],.035,.025,0));return P;}
  const lean=T==3?.12:.03;
  for(const s of[-1,1]){P.push(cap([s*.03,.05,s*.09],[0,.46,s*.09],.038,.055,long?1:0),cap([0,.46,s*.09],[0,.86,s*.085],.065,.09,1),cap([-.03+s*.03,.03,s*.09],[.15+s*.03,.02,s*.1],.034,.026,0,.02));}
  P.push({...cap([0,long?.36:.56,0],[0,.95,0],long?.175:.155,.135,1,.05),f:.011,n:9},{...cap([0,long?.27:.5,0],[0,long?.36:.56,0],long?.185:.16,long?.175:.155,1,.03),f:.012,n:9},cap([0,.95,0],[lean*.5,1.27,0],.125,.14,T==4?3:1,.08),cap([lean*.5,1.36,-.11],[lean*.5,1.36,.11],.085,.085,T==4?3:1,.08));
  const hd=[lean+.02,1.64,0];P.push(cap([lean*.5,1.38,0],[lean,1.52,0],.068,.058,0,.06),cap([-.03,1.34,-.06],[.05,.62,.13],.10,.06,T%2?2:1,.05),ell(hd,[.098,.12,.083],0,.03),ell(add(hd,[.085,-.03,0]),[.03,.045,.03],0,.03));
  if(T!=7)P.push(ell(add(hd,[-.015,.07,0]),[.145,.075,.135],2,.02),ell(add(hd,[-.04,.125,.015]),[.1,.06,.095],2,.03));
  if(T==0){P.push(cap([-.08,1.5,-.06],[-.12,1.0,-.1],.04,.03,2,.04));}
  const S=s=>[lean*.5,1.37,s*.2];
  if(T==3){P.push(cap(S(1),[.26,1.42,.26],.05,.042,1),cap([.26,1.42,.26],[.52,1.55,.24],.038,.026,0),cap([.52,1.55,.24],[.62,1.59,.23],.025,.012,0));}
  else P.push(cap(S(1),[-.02,1.1,.28],.052,.042,1),cap([-.02,1.1,.28],[.12,.9,.22],.038,.028,0));
  if(T==7){P.push(cap(S(-1),[.16,1.5,-.32],.05,.04,0),cap([.16,1.5,-.32],[.12,1.72,-.13],.037,.028,0));}
  else if(T==4||T==6)P.push(cap(S(-1),[.05,1.12,-.24],.055,.045,T==4?3:1),cap([.05,1.12,-.24],[.17,1.2,.05],.045,.035,T==4?3:1));
  else P.push(cap(S(-1),[-.03,1.1,-.27],.052,.042,1),cap([-.03,1.1,-.27],[.03,.85,-.27],.038,.028,0));
  return P;
}
// A fist closed round a rope that runs along x (rope radius R). dir=+1/-1 mirrors along x.
export function fist(R,dir=1,o={}){
  const P=[],fr=.0098,W=.0205,at=(a,x,r)=>[x*dir,sin(a)*r,cos(a)*r];
  for(let i=0;i<4;i++){const x=(i-1.5)*W,f=fr*[.97,1.05,1,.86][i],r=R+f*.92;const a=[1.95,1.0,-.05,-1.0,-1.75].map((q,j)=>q+[.02,.08,.04,-.1][i]*(j?1:.4));
    const pr=a.map((q,j)=>at(q,x+(j-2)*.0008*(i-1.5),r+(j===1?.0045:j===2?.002:0)));
    P.push(cap(pr[0],pr[1],f*1.12,f*1.1,0,.004),cap(pr[1],pr[2],f*1.06,f,0,.003),cap(pr[2],pr[3],f,f*.94,0,.003),cap(pr[3],pr[4],f*.94,f*.82,0,.003));
    P.push(ell(pr[1],[f*1.16,f*1.16,f*1.16],0,.004),ell(pr[2],[f*1.08,f*1.08,f*1.08],0,.003));
    P.push(cap(pr[0],[(x*.8-.004)*dir,R+.030,-.044],f*1.05,.011,0,.007));}
  // back of hand, heel, thumb
  P.push(cap([-.026*dir,R+.024,-.038],[.024*dir,R+.024,-.036],.0165,.0165,0,.012),cap([-.024*dir,R+.016,-.062],[.018*dir,R+.018,-.062],.0185,.018,0,.014));
  P.push(cap([.030*dir,R+.004,-.056],[.044*dir,-.004,-.036],.0155,.0135,0,.012),cap([.044*dir,-.004,-.036],[.040*dir,-R-.008,-.008],.0125,.0108,0,.005),cap([.040*dir,-R-.008,-.008],[.024*dir,-R-.007,.016],.0106,.0088,0,.004));
  const w=o.wrist||[-.02*dir,R+.03,-.115],el=o.elbow||[-.10*dir,.085,-.36];
  P.push(cap([0,R+.018,-.066],w,.021,.0225,0,.02),cap(w,add(w,[(el[0]-w[0])*.55,(el[1]-w[1])*.55,(el[2]-w[2])*.55]),.0235,.038,0,.02),cap(add(w,[(el[0]-w[0])*.5,(el[1]-w[1])*.5,(el[2]-w[2])*.5]),el,.038,.042,0,.02));
  P.push(ell(add(w,[.014*dir,.012,.004]),[.009,.008,.011],0,.012));
  // tendons
  for(let i=0;i<4;i++)P.push(cap([((i-1.5)*W*.85)*dir,R+.0375,-.036],[((i-1.5)*W*.5-.004)*dir,R+.0365,-.075],.0035,.0028,0,.006));
  return P;
}
