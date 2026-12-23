import * as THREE from 'three';
import {mesh,worker,bystander,fist,COL} from './sdf.js';
import {locomotive,rope,fibres,street,rng} from './models.js';
import {Post,NOISE,skyGL} from './post.js';
import {makeMap} from './map.js';
const W=1920,H=1080,q=new URLSearchParams(location.search),S=+(q.get('s')||1);
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W*S,H*S,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;
document.body.prepend(R.domElement);const post=new Post(R,W*S,H*S),U=post.u;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.03,400);
const sunL=new THREE.DirectionalLight(0xffffff,4);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;scene.add(sunL,sunL.target);
const hemi=new THREE.HemisphereLight(0xffffff,0x555555,.5);scene.add(hemi);const fill=new THREE.DirectionalLight(0xffffff,.0);scene.add(fill,fill.target);
// reflections for the iron
{const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=p.y;float c=h>0.?mix(.9,.18,pow(h,.5)):.05;c+=smoothstep(.93,.99,dot(p,normalize(vec3(0.,.35,-1.))))*3.;gl_FragColor=vec4(vec3(c),1.);}'})));const pm=new THREE.PMREMGenerator(R);var ENV=pm.fromScene(es,.02).texture;}
const cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});
const iron=new THREE.MeshStandardMaterial({color:0x1b1b1b,roughness:.42,metalness:.55,envMap:ENV,envMapIntensity:.55}),brass=new THREE.MeshStandardMaterial({color:0x8a8a8a,roughness:.28,metalness:.9,envMap:ENV,envMapIntensity:.9}),wood=new THREE.MeshStandardMaterial({color:0x4a4a4a,roughness:.95});
const bump=(m,sc,am)=>{m.onBeforeCompile=s=>{s.uniforms.nz2={value:NOISE};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp_;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp_=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D nz2;varying vec3 wp_;float hh(vec3 p){return texture2D(nz2,p.xy*'+sc+').r+texture2D(nz2,p.zy*'+sc+'+.3).r+.5*texture2D(nz2,p.xz*'+sc+'*3.).g;}')
  .replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float b0=hh(wp_);float bx=dFdx(b0),by=dFdy(b0);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);normal=normalize(abs(de)*normal-sign(de)*(bx*r1+by*r2)*'+am+');}').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.62+.5*hh(wp_)*.5;');};return m;};
const skin=bump(new THREE.MeshStandardMaterial({color:0x6b6b6b,roughness:.55,vertexColors:false}),'3.4','.0016');
const GOLD=new THREE.Color(.74,.40,.10);const ropeM=bump(new THREE.MeshStandardMaterial({vertexColors:true,color:GOLD,roughness:.82}),'3.0','.0026'),fibM=new THREE.MeshStandardMaterial({color:new THREE.Color(1,.68,.28),roughness:.7,side:THREE.DoubleSide,emissive:new THREE.Color(.10,.055,.015)});
const sat=(k)=>{const l=.56;const c=new THREE.Color(l+(GOLD.r-l)*k,l+(GOLD.g-l)*k,l+(GOLD.b-l)*k);ropeM.color.copy(c);fibM.color.setRGB(c.r*1.15,c.g*1.15,c.b*1.15);};
// ground
const gm=new THREE.PlaneGeometry(260,60,520,150);gm.rotateX(-Math.PI/2);{const p=gm.attributes.position,d=NOISE.image.data,n=(x,z)=>d[(((Math.floor(z*8)%256+256)%256)*256+((Math.floor(x*8)%256+256)%256))*4]/255;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,(n(x*.5,z*.5)-.5)*.16-.05-(Math.abs(Math.abs(z)-1.35)<.35?.03:0));}gm.computeVertexNormals();}
const ground=new THREE.Mesh(gm,bump(new THREE.MeshStandardMaterial({color:0x5c5c5c,roughness:1}),'.16','.018'));ground.receiveShadow=true;scene.add(ground);
const stM=new THREE.MeshStandardMaterial({color:0x3c3c3c,roughness:1,side:THREE.DoubleSide}),[strF,strN]=street().map(g=>{const m=new THREE.Mesh(g,stM);scene.add(m);return m;});
// engine
const K=1.28,eng=new THREE.Group();{const L=locomotive();const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;eng.add(o);return o;};add(L.body,iron);add(L.bright,brass);eng.userData.w=[];for(const w of L.wheels)for(const s of[-1,1]){const o=add(w.geo,iron);o.position.set(w.x,w.r,s*.80);eng.userData.w.push([o,w.r]);if(w.r>.7){const a=add(new THREE.BoxGeometry(.13,.46,.07).translate(0,.16,0),iron);a.position.set(w.x,w.r,s*1.0);const h=add(new THREE.CylinderGeometry(.09,.09,.26,20).rotateX(Math.PI/2),iron);h.position.set(w.x,w.r,s*.96);eng.userData.w.push([a,w.r]);const pn=add(new THREE.CylinderGeometry(.055,.055,.18,16).rotateX(Math.PI/2).translate(0,.34,s*.07),brass);pn.position.set(w.x,w.r,s*1.0);eng.userData.w.push([pn,w.r]);}}
  const rod=add(new THREE.BoxGeometry(1.8,.09,.05),iron);eng.userData.rod=rod;const dk=new THREE.Mesh(new THREE.CircleGeometry(.215,40),new THREE.MeshBasicMaterial({color:0x000000}));dk.position.set(-2.612,1.45,0);dk.rotation.y=-Math.PI/2;eng.add(dk);const rg=add(new THREE.TorusGeometry(.225,.02,10,48),brass);rg.position.set(-2.61,1.45,0);rg.rotation.y=Math.PI/2;
  const door=add(new THREE.CylinderGeometry(.22,.22,.03,36),iron);door.rotation.set(0,0,Math.PI/2);door.position.set(-2.78,1.45,.38);door.rotation.y=.9;}
eng.scale.setScalar(K);scene.add(eng);
const plank=new THREE.InstancedMesh(new THREE.BoxGeometry(.24,.10,3.4),wood,16);{const r=rng(5),o=new THREE.Object3D();for(let i=0;i<16;i++){o.position.set(-5.0+i*.72+(r()-.5)*.1,-.02,(r()-.5)*.2);o.rotation.y=(r()-.5)*.09;o.updateMatrix();plank.setMatrixAt(i,o.matrix);}}plank.receiveShadow=true;scene.add(plank);
const baulk=[];for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(11.6,.07,.26),wood);b.position.set(.6,.045,s*.80*K);b.receiveShadow=true;scene.add(b);baulk.push(b);}
const EY=.08;
// figures: baked on demand, instanced per (kind, level)
const cache=new Map(),VOX=[.02,.034,.055],NP=72;const MAXI=260;
function geo(kind,v,ph,lod){const k=kind+v+'_'+ph+'_'+lod;let m=cache.get(k);if(!m){const P=kind==='b'?bystander(v):worker(ph/NP,v,kind==='R'||kind==='r'?1:-1);if(kind==='r'){/* bare wrists for close-ups */for(const p of P)if(p.e&&Math.abs(p.e[1]-1)<.03&&p.r[0]===.05)p.r=[.012,.012,.012];}
    m=new THREE.InstancedMesh(mesh(P,VOX[lod],COL),cloth,MAXI);m.castShadow=lod<2;m.receiveShadow=lod===0;m.frustumCulled=false;m.count=0;scene.add(m);cache.set(k,m);}return m;}
const V=1.097;// metres per walk cycle
const men=[];{const r=rng(3);for(let row=0;row<50;row++)for(const rp of[-1,1])for(const sd of[-1,1]){men.push({x:5.6+row*1.17+(r()-.5)*.25,rp,sd,v:[0,0,2,1,0,2][Math.floor(r()*6)],ph:r()*.35+row*.13+(sd>0?.5:0),s:.94+r()*.12,y:0});}}
const crowd=[];{const r=rng(8);for(const s of[-1,1])for(let i=0;i<900;i++){const d=r();const z=s*(4.9+Math.pow(r(),1.2)*7.2);const v=[0,1,2,3,4,5,6,7,0,1,4,6,0,2][Math.floor(r()*14)];crowd.push({x:-42+i*.168+(r()-.5)*.5,z,v,rot:(s>0?1:-1)*Math.PI/2*(1)+(r()-.5)*.9,s:.92+r()*.17,p:r()*6.28,f:.25+r()*.4,d});}}
const O=new THREE.Object3D(),fr=new THREE.Frustum(),pm4=new THREE.Matrix4(),sp=new THREE.Sphere(new THREE.Vector3(),1.6);
function put(kind,v,ph,x,y,z,ry,s,rz,lodBias=0){sp.center.set(x,y+.9,z);const d=cam.position.distanceTo(sp.center);sp.radius=2.2;if(!fr.intersectsSphere(sp)&&d>6)return;if(d>75)return;const f=40/cam.fov;let l=d<7*f?0:d<17*f?1:2;l=Math.min(2,Math.max(0,l+lodBias));const m=geo(kind,v,ph,l);if(m.count>=MAXI)return;O.position.set(x,y,z);O.rotation.set(0,ry,rz);O.scale.setScalar(s);O.updateMatrix();m.setMatrixAt(m.count++,O.matrix);m.instanceMatrix.needsUpdate=true;}
// ropes
const RZ=1.35;const ropes=new THREE.Group();scene.add(ropes);for(const s of[-1,1]){const g=rope([[4.55,1.40,s*.99],[5.0,1.3,s*1.1],[5.7,1.07,s*RZ],[8,1.0,s*RZ],[30,1.0,s*RZ],[64,1.0,s*RZ],[65.5,.7,s*RZ]],.03,{seg:1500,rad:9,twist:9});const m=new THREE.Mesh(g,ropeM);m.castShadow=true;ropes.add(m);}
// close-up rope with real strands
const mac=new THREE.Group();scene.add(mac);const MR=.024;{const g=rope([[-9,0,0],[-4,0,0],[0,0,0],[2,0,0]],MR,{seg:4400,rad:40,twist:10});const m=new THREE.Mesh(g,ropeM);m.castShadow=m.receiveShadow=true;mac.add(m);const f=new THREE.Mesh(fibres(g.userData.curve,MR,9000,4,.016),fibM);mac.add(f);mac.userData.f=f;}
const fists=new THREE.Group();mac.add(fists);function mkF(x,rot,dir,o){const m=new THREE.Mesh(mesh(fist(MR,dir,o),.0016,[1]),skin);m.geometry.deleteAttribute('color');m.castShadow=m.receiveShadow=true;m.position.x=x;m.rotation.x=rot;fists.add(m);}
if(!q.has('nofist')){mkF(.0,.0,1,{});mkF(.36,-.10,1,{});mkF(-.56,.08,1,{});mkF(-.92,-.04,1,{});mkF(1.16,0,1,{});}
// dust
const dg=new THREE.PlaneGeometry(1,1),dustM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{nz:{value:NOISE},lum:{value:.6}},vertexShader:'attribute vec4 a;varying vec2 u;varying float o,sd;void main(){u=uv;sd=a.x*3.7+a.z;vec4 p=modelViewMatrix*vec4(a.xyz,1.);o=a.w*smoothstep(1.,4.,-p.z);float s=1.1+fract(sd)*1.5;p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D nz;uniform float lum;varying vec2 u;varying float o,sd;void main(){vec2 c=u-.5;float n=texture2D(nz,u*.35+sd).r;float a=smoothstep(.5,.05,length(c))*smoothstep(.28,.75,n)*o;gl_FragColor=vec4(vec3(lum),a);}'});
const ig=new THREE.InstancedBufferGeometry();ig.index=dg.index;ig.setAttribute('position',dg.attributes.position);ig.setAttribute('uv',dg.attributes.uv);const DN=260,da=new Float32Array(DN*4);const dat=new THREE.InstancedBufferAttribute(da,4);ig.setAttribute('a',dat);ig.instanceCount=DN;const dust=new THREE.Mesh(ig,dustM);dust.frustumCulled=false;scene.add(dust);
// floating motes for macro shots
const mg=new THREE.BufferGeometry();{const r=rng(9),p=[];for(let i=0;i<260;i++)p.push((r()-.5)*2.4,(r()-.5)*.9,(r()-.5)*1.4);mg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));}const motes=new THREE.Points(mg,new THREE.PointsMaterial({size:.0032,color:0xffffff,transparent:true,opacity:.55}));scene.add(motes);
// one bird
const bird=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x050505,side:THREE.DoubleSide}));scene.add(bird);
const map=makeMap(R,ropeM);
const lerp=(a,b,t)=>a+(b-a)*t,ss=(t)=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);},v3=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t)),dir=(az,el)=>new THREE.Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az));
const D=Math.PI/180;
// shots: a,b seconds; u = 0..1 inside the shot; sun azimuth 0=+x (ahead of the engine), 180=behind it, -90=far side
export const SHOTS=[
 {n:'hands',a:0,b:6.1,macro:1,men:'r'},{n:'crowd',a:6.1,b:9.0},{n:'loom',a:9.0,b:13.5},{n:'fire',a:13.5,b:15.3},{n:'chimney',a:15.3,b:16.7},{n:'wheel',a:16.7,b:19.35},
 {n:'feet',a:19.35,b:21.3},{n:'line',a:21.3,b:24.7},{n:'engine',a:24.7,b:27.9},{n:'map',a:27.9,b:32.9},{n:'men',a:32.9,b:36.95},{n:'rope',a:36.95,b:46}];
window.DUR=46;
function setup(s,u,t){const c={p:[0,1.6,5],l:[0,1.5,0],f:40,az:-90,el:14,glow:1.1,lo:.5,hi:.10,dens:.03,fh:3.5,rays:.7,expo:1,dof:0,focus:5,sun:4,hemi:.35,men:1,eng:1,crowd:1,rope:1,sat:.30,fill:0,shake:1,spd:.36};
 switch(s.n){
 case'hands':Object.assign(c,{p:v3([.27,1.05,.50],[.12,1.10,.74],ss(u)),l:v3([.22,1.012,0],[.13,1.05,0],ss(u)),f:33,az:-64,el:26,glow:.8,lo:.34,dens:.05,dof:.34,focus:lerp(.50,.74,ss(u)),sun:4.6,hemi:.16,fill:.35,rays:.45,sat:.85,crowd:0,eng:0,rope:0,shake:.35,expo:1.15});break;
 case'crowd':Object.assign(c,{p:v3([14,1.5,1.3],[16.6,1.62,.7],u),l:v3([40,2.6,-9],[40,2.6,-7],u),f:42,az:3,el:11,glow:.72,lo:.36,dens:.02,men:0,eng:0,rope:0,sun:6,hemi:.10,rays:.6,expo:.95});break;
 case'loom':Object.assign(c,{p:v3([15.8,.55,1.5],[13.4,.62,1.25],ss(u)),l:v3([3,2.2,0],[3,2.75,0],u),f:39,az:181,el:15,glow:.62,lo:.30,hi:.07,dens:lerp(.09,.024,ss(u*1.25)),fh:5,men:0,rope:0,rays:.55,expo:.85,spd:.55});break;
 case'fire':Object.assign(c,{p:v3([-5.5,2.15,1.0],[-4.7,2.05,.62],ss(u)),l:[-3.2,1.95,.05],f:34,az:120,el:28,glow:.6,lo:.3,dens:.02,men:0,rope:0,dof:.25,focus:lerp(2.4,1.5,ss(u)),hemi:.75,fill:1.2,sun:3,rays:.3,expo:1.05});break;
 case'chimney':Object.assign(c,{p:v3([5.7,2.2,3.0],[5.6,2.35,2.8],u),l:[2.75,4.55,0],f:34,az:-138,el:28,glow:.6,lo:.5,hi:.2,dens:.010,men:0,rope:0,crowd:0,sun:5,rays:.6});break;
 case'wheel':Object.assign(c,{p:v3([1.6,.62,3.1],[1.25,.66,2.85],u),l:[-.35,.98,1.0],f:36,az:-28,el:20,glow:.7,lo:.3,dens:.016,men:0,rope:0,sun:6,hemi:.4,fill:.8,rays:.4,spd:.16,expo:1.1});break;
 case'feet':Object.assign(c,{p:v3([24.6,.34,5.2],[25.3,.36,5.0],u),l:v3([22.4,.52,0],[23.1,.52,0],u),f:29,az:-104,el:9,glow:.8,lo:.36,dens:.02,fh:1.4,crowd:1,rays:.9,dof:.5,focus:4.3,sun:6});break;
 case'line':{const k=ss(u*1.04);Object.assign(c,{p:v3([19,1.75,5.6],[24.5,8.2,16.5],k),l:v3([14,1.1,0],[12.5,.9,0],k),f:lerp(40,58,k),az:-112,el:13,glow:.8,lo:.4,dens:.012,fh:3,rays:.8,sun:5});break;}
 case'engine':Object.assign(c,{p:v3([8.6,1.15,5.9],[7.2,1.35,6.7],ss(u)),l:v3([.9,2.3,0],[.3,2.25,0],u),f:44,az:-128,el:17,glow:.75,lo:.36,dens:.014,men:1,rays:.8,sun:6,hemi:.42,fill:.55,expo:1.08});break;
 case'men':Object.assign(c,{p:v3([22.3,.85,.3],[20.6,1.0,-.1],ss(u)),l:v3([6,2.0,0],[5,2.45,0],u),f:lerp(29,27,u),az:180,el:19,glow:.62,lo:.30,hi:.07,dens:.017,fh:4,rays:.5,expo:.85,sun:6,menMax:15.2,dof:.6,focus:6.5,shake:.6,sat:.55});break;
 case'rope':{const k=ss(u);Object.assign(c,{p:v3([.42,1.028,.26],[-.55,1.05,.115],k),l:v3([-.05,1.0,0],[-1.75,.995,-.015],k),f:lerp(30,27,k),az:lerp(-108,-172,k),el:13,glow:lerp(.34,.30,k),lo:lerp(.09,.018,k),hi:.01,dens:.022,dof:.055,focus:lerp(.42,.46,k),sun:4.2,hemi:.12,fill:.22,men:0,eng:0,crowd:0,rope:0,sat:lerp(.6,1.1,ss(u*2.2)),shake:.3,rays:.5,expo:1.2});break;}}
 return c;}
window.render=(t)=>{
 let s=SHOTS.find(s=>t>=s.a&&t<s.b)||SHOTS.at(-1);const u=(t-s.a)/(s.b-s.a),lt=t-s.a,f=Math.round(t*24);U.seed.value=(f*7.13)%97;U.time.value=t;U.gate.value.set((Math.sin(f*2.3)+Math.sin(f*1.1))*.00022,(Math.sin(f*1.7)+Math.sin(f*.53))*.00035);
 U.fade.value=Math.min(1,.25+t/.4)*(1-ss((t-43.9)/1.7))*(.985+.02*Math.sin(f*1.9)*Math.sin(f*.7));
 document.getElementById('cap').className='';window.caps(t);
 if(s.n==='map'){U.paper.value=1;U.dof.value=0;U.rays.value=0;U.expo.value=1.0;map.render(post,u,lt);return s.n;}
 U.paper.value=0;const c=setup(s,u,t);const sh=c.shake*.012*(s.macro||s.n==='rope'?.12:1);const n1=Math.sin(t*1.7)+Math.sin(t*2.9+1),n2=Math.sin(t*2.1+2)+Math.sin(t*3.3);
 cam.fov=c.f;cam.position.set(c.p[0]+n1*sh*.4,c.p[1]+n2*sh*.6,c.p[2]);cam.lookAt(c.l[0]+n2*sh,c.l[1]+n1*sh,c.l[2]);cam.near=s.macro||s.n==='rope'?.02:.15;cam.updateProjectionMatrix();cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const sd=dir(c.az*D,c.el*D);U.sun.value.copy(sd);U.glow.value=c.glow;U.skyLo.value=c.lo;U.skyHi.value=c.hi;U.dens.value=c.dens;U.fh.value=c.fh;U.rays.value=c.rays;U.expo.value=c.expo;U.dof.value=c.dof;U.focus.value=c.focus;
 const fx=new THREE.Vector3(...c.l),big=s.macro||s.n==='rope'?1.2:s.n==='line'?24:s.n==='men'?12:11;if(s.n==='line')fx.set(14,0,0);if(s.n==='men')fx.set(16,0,0);sunL.position.copy(fx).addScaledVector(sd,60);sunL.target.position.copy(fx);const sc=sunL.shadow.camera;sc.left=sc.bottom=-big;sc.right=sc.top=big;sc.near=1;sc.far=130;sc.updateProjectionMatrix();sunL.intensity=c.sun*.62;const mc=s.macro||s.n==='rope';sunL.shadow.normalBias=mc?.0022:.03;sunL.shadow.bias=mc?-.00004:-.0006;plank.visible=!mc;ground.material.color.setScalar(s.n==='rope'?lerp(.2,.05,ss(u*1.3)):.36);for(const b of baulk)b.visible=!mc;hemi.intensity=c.hemi;fill.intensity=c.fill;fill.position.copy(cam.position).add(new THREE.Vector3(1,2,1));fill.target.position.copy(fx);
 sat(c.sat);const adv=lt*c.spd;eng.visible=!!c.eng;eng.position.set(adv,EY,0);for(const[o,r]of eng.userData.w)o.rotation.z=-(adv/K)/r-.6;{const a=-(adv/K)/.79-.6;eng.userData.rod.position.set(-.85-Math.sin(a)*.34,.79+Math.cos(a)*.34,1.08);}
 ropes.visible=!!c.rope||!!s.macro;ropes.children[1].visible=!s.macro;ropes.position.z=s.macro?-1.52:0;ropes.position.x=s.macro?-30:adv;ropes.position.y=Math.sin(t*2.1)*.008;const close=s.macro||s.n==='rope';mac.visible=!!close;motes.visible=s.n==='rope';strN.visible=s.n!=='line';dust.visible=!close;
 for(const m of cache.values())m.count=0;
 if(c.men&&!s.macro)for(const m of men){const x=m.x+adv;if(c.menMax&&x-adv>c.menMax)continue;const ph=(((x/V+m.ph)%1)+1)%1;put(m.sd>0?'R':'L',m.v,Math.floor(ph*NP),x,m.y,m.rp*RZ-m.sd*.27,0,1,0,s.n==='men'?-1:0);}
 if(close){mac.position.set(0,1.0,0);const st=Math.sin(t*2.6)*.0016+Math.sin(t*6.1)*.0006;mac.position.y+=st;mac.rotation.x=lt*.05;fists.visible=!!s.macro;fists.rotation.x=-lt*.05;motes.position.set(lt*.02,1.0+Math.sin(t*.5)*.02,0);
  if(s.macro){const wph=(lt*.30);for(const[x,o,v]of[[-.06,0,0],[1.1,.42,1],[-.98,.3,2]]){const ph=((wph+o)%1);put('r',v,Math.floor(ph*NP),x,0,-.30,0,1,0,0);}
   for(let i=0;i<4;i++){put('L',[2,0,0,1][i],Math.floor(((wph+i*.27)%1)*NP),-1.6+i*1.17,0,-2.6,0,1,0,0);}}}
 if(c.crowd)for(const b of crowd){if(s.n==='line'&&b.z>12.0)continue;if(s.n==='line'&&b.z>0){const k=Math.min(1,Math.max(0,((b.x-19)*2.6+(b.z-5.6)*5.2)/33.8));if(Math.hypot(b.x-19-2.6*k,b.z-5.6-5.2*k)<2.3)continue;}if((s.n==='feet')&&b.z>0)continue;if(s.n==='engine'&&b.z>0)continue;if(s.n==='wheel'&&b.z>0)continue;const back=0;put('b',b.v,0,b.x,b.v==5&&0,b.z,b.rot,b.s,Math.sin(t*b.f*2.2+b.p)*.022,0);}
 if(dust.visible){const r=rng(21);for(let i=0;i<DN;i++){const life=((t*.33+r())%1),base=(s.n==='loom'||s.n==='wheel'||s.n==='engine')&&r()<.5?-3+r()*8:5+r()*45;const z=(r()-.5)*4.6;da[i*4]=base+adv-life*.9;da[i*4+1]=.12+life*.75;da[i*4+2]=z;da[i*4+3]=Math.sin(life*Math.PI)*(c.men||s.n==='loom'?.30:.10);}dat.needsUpdate=true;dustM.uniforms.lum.value=c.az<-150||Math.abs(c.az)>150||s.n==='feet'||s.n==='line'?.42:.3;}
 bird.visible=s.n==='chimney';if(bird.visible){const x=lerp(5.2,-3.5,u),y=6.9+u*.6,z=-4,fl=Math.sin(t*15)*.22;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x-.13,y,z,x+.15,y,z,x+.04,y+fl,z+.42, x-.13,y,z,x+.15,y,z,x+.04,y+fl,z-.42, x-.13,y,z,x-.3,y+.02,z+.05,x-.3,y+.02,z-.05, x+.15,y-.03,z,x+.24,y+.02,z,x+.15,y+.05,z],3));bird.geometry.dispose();bird.geometry=g;}
 post.render(scene,cam);return s.n;};
window.ready=true;
