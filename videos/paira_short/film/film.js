// Draws any moment of the straw bed short (1080x1920): window.render(seconds)
import {THREE,R,U,post,scene,cam,sunL,hemi,fill,pts,gChr,people,put,puffs,glow,rain,hideTrain,fr,pm4,lerp,cl,ss,v3,dir,D,hash,groundM,B,M,avoid} from '../../pehli_train/film/kit.js';
import './folk.js';
import {seaU,uLit,goldM} from '../../bombay_dhamaka/film/sets.js';
import {piece,show} from './sets.js';
import {SHOTS} from './shots.js';
import {DUR} from './timeline.js';
import {ctxFx,jets} from '../../bombay_dhamaka/film/fx.js';
import './captions.js';
const sn=Math.sin,cs=Math.cos,H=Math.PI/2;
window.SHOTS=SHOTS.map(s=>({id:s.id,t0:s.t0,t1:s.t1,w:s.w}));window.DUR=DUR;hideTrain();
const mcam=new THREE.PerspectiveCamera(36,9/16,.1,100),mscene=new THREE.Scene();{const tb=new THREE.Mesh(new THREE.PlaneGeometry(80,60),new THREE.MeshBasicMaterial({color:0x0a0807}));tb.position.z=-.06;mscene.add(tb);}
export const shotAt=t=>SHOTS.find(s=>t>=s.t0&&t<s.t1)||SHOTS.at(-1);
const P3=new THREE.Vector3();
window.render=t=>{const s=shotAt(t),lt=t-s.t0+(s.off||0),f=Math.round(t*24),d=s.D||s.t1-s.t0,u=(t-s.t0)/(s.t1-s.t0);
 U.seed.value=(f*7.13)%97;U.time.value=t;const gt=s.o.gr??.8;U.gate.value.set((sn(f*2.3)+sn(f*1.1))*.00012*gt,(sn(f*1.7)+sn(f*.53))*.0002*gt);
 let fd=1;if(s.o.fin)fd*=ss(lt/s.o.fin);if(s.o.fout)fd*=1-ss((lt-(d-s.o.fout))/s.o.fout);U.fade.value=fd*(.99+.012*sn(f*1.9)*sn(f*.7));
 const k=Object.assign({chr:.7,cloud:.5,gr:.7,big:14,tH:[1,1,1],tZ:[1,1,1],tS:[1,1,1]},s.look,s.o.k||{});
 const c={t,lt,d,u:lt/d,v:u,s,k,used:[],mcam};ctxFx(c);
 const nm=s.w.split(' ').filter(Boolean);show(nm);for(const p of pts){p.intensity=0;p.distance=30;p.decay=1.6;}
 people.begin();puffs.begin();glow.begin();jets.begin();seaU.fc.value.set(0,0,0);seaU.amp.value=.12;seaU.chop.value=1;seaU.deep.value.set(.028,.045,.050);uLit.value=k.lit||0;
 const setLook=()=>{U.chroma.value=k.chroma??1.2;U.gr.value=k.gr;U.cloud.value=k.cloud;const L=a=>a.map(v=>1+(v-1)*k.chr);U.tH.value.set(...L(k.tH));U.tZ.value.set(...L(k.tZ));U.tS_.value.set(...L(k.tS));gChr.value=k.chr;};
 if(s.look.map){U.paper.value=1;U.dof.value=0;U.rays.value=0;U.expo.value=1;U.vig.value=.72;cam.layers.set(0);s.fn(c);setLook();for(const o of mscene.children)if(o.isMesh&&o.geometry.parameters.width!==80)o.visible=false;if(!c.map.mesh.parent)mscene.add(c.map.mesh);c.map.mesh.visible=true;mcam.updateMatrixWorld();mcam.updateProjectionMatrix();U.chroma.value=.95;window.caps(t,()=>null);post.render(mscene,mcam);return s.id;}
 const[p0,p1,l0,l1,f0,f1]=s.cam,e=s.o.ease===0?u:ss(u)*.55+u*.45;let p=v3(p0,p1,e*((s.o.macro||s.o.one)?1:1.22)),l=v3(l0,l1,e);const sh=(s.o.shake??1)*.010;const n1=sn(t*1.7)+sn(t*2.9+1),n2=sn(t*2.1+2)+sn(t*3.3);const mac=s.o.macro||0;const shk=mac?.05*mac:1;let q1=0,q2=0;if(s.o.quake){const a=s.o.quake(lt)*(mac?.03:.10);q1=a*(sn(t*61)+sn(t*47+1));q2=a*(sn(t*53+2)+sn(t*71));}
 cam.fov=lerp(f0,f1??f0,e);cam.position.set(p[0]+n1*sh*.4*shk+q1*.6,p[1]+n2*sh*.6*shk+q2*.7,p[2]);cam.up.set(0,1,0);cam.lookAt(l[0]+n2*sh*shk+q2,l[1]+n1*sh*shk+q1,l[2]);cam.near=mac?.01:(s.o.near||.12);cam.far=s.o.far||2600;cam.updateProjectionMatrix();cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 avoid.on=s.o.clear!==0&&!mac;avoid.a=p0;avoid.b=p1;avoid.r=s.o.clear||1.3;s.fn(c);avoid.on=0;people.end();puffs.end();glow.end(t);jets.end(t,...[1,.98,.94].map((v,i)=>v*Math.min(1,.34+1.1*k.lo)*(k.tH?.8+.2*k.tH[i]:1)));setLook();
 const sd=dir(k.az*D,k.el*D);U.sun.value.copy(sd);U.glow.value=k.glow;U.skyLo.value=k.lo;U.skyHi.value=k.hi;U.dens.value=k.dens;U.fh.value=k.fh||4;U.rays.value=k.rays;U.expo.value=k.expo;U.dof.value=s.o.dof||0;U.focus.value=c.foc??s.o.foc??4;U.paper.value=k.dens>0?0:1;U.vig.value=k.vig??.72;puffs.m.uniforms.sv.value.copy(sd).transformDirection(cam.matrixWorldInverse);
 const big=s.o.big||k.big,fx=new THREE.Vector3(...l);{const dd=new THREE.Vector3(...l).sub(new THREE.Vector3(...p));const L=dd.length();fx.set(...p).addScaledVector(dd.normalize(),Math.min(L,big*.85));if(!mac)fx.y=Math.max(0,Math.min(fx.y,big*.4));if(s.o.fx)fx.set(...s.o.fx);}
 const tex=big*2/2048;fx.x=Math.round(fx.x/tex/8)*tex*8;fx.z=Math.round(fx.z/tex/8)*tex*8;sunL.position.copy(fx).addScaledVector(sd,Math.max(60,big*2));sunL.target.position.copy(fx);const sc=sunL.shadow.camera;sc.left=sc.bottom=-big;sc.right=sc.top=big;sc.near=1;sc.far=Math.max(140,big*5);sc.updateProjectionMatrix();sunL.shadow.normalBias=big<1?.0006:big<4?.002:.02+big*.0012;sunL.shadow.bias=big<4?-.00005:-.0005;
 sunL.intensity=k.sun*.62;sunL.color.setRGB(...(k.sc||[1,1,1]).map(v=>1+(v-1)*k.chr));sunL.castShadow=k.sun>.3;hemi.intensity=k.hemi;hemi.color.setRGB(...(k.hc||k.tZ.map(v=>.5+.5*v)));hemi.groundColor.setRGB(...(k.hg||[.40,.35,.28]));fill.intensity=k.fill;fill.position.copy(cam.position).add(new THREE.Vector3(1,2,1));fill.target.position.copy(fx);
 rain.o.visible=!!s.o.rain;if(s.o.rain){rain.m.uniforms.time.value=t;rain.m.uniforms.c.value.copy(cam.position);rain.m.uniforms.l.value=s.o.rain;}
 goldM.envMapIntensity=k.genv??1.25;
 window.caps(t,a=>{P3.set(...a).project(cam);return[(P3.x*.5+.5)*1080,(.5-P3.y*.5)*1920];});
 post.render(scene,cam);for(const o of c.used)o.visible=false;return s.id;};
window.ready=true;
