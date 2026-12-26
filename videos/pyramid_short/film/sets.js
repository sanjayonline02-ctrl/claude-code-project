// Pieces of the pyramid short. Lengths are metres: the Great Pyramid is 230 m wide and was about 146 m high.
import {THREE,rng,NOISE,scene,B,M,pm,U,hash,lerp,cl,ss} from '../../pehli_train/film/kit.js';
import {palm} from '../../pehli_train/film/pieces.js';
import {seaM,PAPERS} from '../../bombay_dhamaka/film/sets.js';
const H=Math.PI/2,PI=Math.PI,F={};
export const HB=115,HT=146.6,CH=2.1,NC=69;const half=y=>HB*(1-y/HT);
const LIME=[.50,.39,.245];
// ---- sand
const rip=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),d=g.createImageData(512,512),r=rng(5);const n=[...Array(6)].map((_,i)=>[1+Math.floor(r()*3),1+Math.floor(r()*3),r()*6]);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const X=x/512*2*PI,Y=y/512*2*PI;let w=0;for(const[a,b,p]of n)w+=Math.sin(a*X+b*Y+p);const v=128+62*Math.sin(Y*16+w*.9)+34*(r()-.5);const i=(y*512+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;})();
const sandM=pm({roughness:1,bumpMap:rip,bumpScale:1.6},.30,.05),sandFar=pm({roughness:1},.35,.012);
const sandGeo=(w,n,uv,hf,c=[.52,.345,.180])=>{const g=new THREE.PlaneGeometry(w,w,n,n);g.rotateX(-H);const p=g.attributes.position,u=g.attributes.uv,k=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hf(x,z);p.setY(i,y);u.setXY(i,x/uv,z/uv);const q=1+.05*Math.sin(x*.13)*Math.sin(z*.11);k.set([c[0]*q,c[1]*q,c[2]*q],i*3);}g.setAttribute('color',new THREE.BufferAttribute(k,3));g.computeVertexNormals();return g;};
const dune=(x,z)=>Math.sin(x*.011+Math.sin(z*.007)*1.7)*Math.sin(z*.013+Math.sin(x*.006)*1.3);
const land=(g,m)=>{const o=new THREE.Mesh(g,m);o.receiveShadow=true;return o;};
Object.assign(F,{
 // wide desert: flat round the pyramid, dunes further out
 land(){return land(sandGeo(4200,210,6,(x,z)=>{const d=Math.hypot(x,z);return -.05+ss((d-190)/260)*(dune(x,z)*11+3)+ss((d-120)/200)*dune(x*4,z*4)*1.1;}),sandFar);},
 sand(){const G=new THREE.Group();G.add(land(sandGeo(120,150,5,(x,z)=>{const d=Math.max(0,Math.abs(z)-4);return .05*Math.sin(x*.7+z*.3)*Math.sin(z*.9)*.5+ss(d/14)*(dune(x*7,z*7)*.8+.25);}),sandM));const f=land(sandGeo(3000,60,8,(x,z)=>-.6+ss((Math.hypot(x,z)-70)/300)*(dune(x,z)*8+5)),sandFar);G.add(f);return G;},
});
// ---- the pyramid, stone by stone, sorted from the bottom up so that count = how much is built
const box1=()=>new B().box(1,1,1,[1,1,1],[0,0,0]).geo();
const stoneM=pm({},.42,.35);
function pyramid(o={}){const T=[],N=o.n||NC,r=rng(o.seed||9),st=[0],LW=o.lw||3.1;for(let j=0;j<N;j++){const y=(j+.5)*CH,h=half(j*CH),z0=o.cut?-h/2:0;T.push([0,y-.04,o.cut?-(h-1.6)/2:0,2*(h-1.6),CH*.96,o.cut?(h-1.6):2*(h-1.6),.80]);const n=Math.max(1,Math.round(2*h/LW)),w=2*h/n;for(let s=0;s<4;s++){if(o.cut&&s===0)continue;for(let i=0;i<n;i++){const a=-h+(i+.5)*w+(r()-.5)*.2,d=h-1.35+(r()-.5)*.55,gone=o.worn&&r()<.03?.8:0;let x,z,ry;if(s===0){x=a;z=d-gone;ry=0;}if(s===1){x=d-gone;z=a;ry=1;}if(s===2){x=a;z=-d+gone;ry=0;}if(s===3){x=-d+gone;z=a;ry=1;}if(o.cut&&z>-w*.4)continue;const l=w*.965,q=2.7;T.push([x,y+(r()-.5)*.10,z,ry?q:l,CH*(.93+.05*r()),ry?l:q,.80+.34*r()]);}}st.push(T.length);}
 const m=new THREE.InstancedMesh(box1(),stoneM,T.length),O=new THREE.Object3D(),C=new THREE.Color(),L=o.c||LIME;T.forEach((t,i)=>{O.position.set(t[0],t[1],t[2]);O.scale.set(t[3],t[4],t[5]);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.setRGB(L[0]*t[6],L[1]*t[6],L[2]*t[6]*(.94+.1*hash(i))));});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData={st,T};return m;}
// ---- the inside, seen as if the front half were taken away
export const secU={heat:{value:0},glow:{value:1},day:{value:1},cool:{value:1},way:{value:1}};
const secM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...secU,nz:{value:NOISE},time:U.time},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float heat,glow,day,cool,way,time;uniform sampler2D nz;
 float seg(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));}float bx(vec2 q,vec2 c,vec2 h){vec2 d=abs(q-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
 float h1(vec2 v){return fract(sin(dot(v,vec2(12.99,78.23)))*43758.5);}
 void main(){vec2 q=p.xy;float row=floor(q.y/2.1),wd=2.6+1.6*h1(vec2(row,3.)),cx=q.x/wd+h1(vec2(row,1.));float id=floor(cx);vec2 f=vec2(fract(cx)*wd,fract(q.y/2.1)*2.1);float e=min(min(f.x,wd-f.x),min(f.y,2.1-f.y));float jn=smoothstep(.02,.16,e);float n=texture2D(nz,q*.06).r,n2=texture2D(nz,q*.31).r;
 vec3 c=vec3(.42,.33,.215)*(.72+.42*h1(vec2(id,row)))*(.75+.5*n)*(.85+.3*n2)*mix(.42,1.,jn);
 float D=(115.-abs(q.x)-q.y*.7844)*.787;c*=mix(.62,1.,smoothstep(60.,0.,D))*day;
 float hk=exp(-max(D,0.)/max(heat,.01))*step(.02,heat);float fl=.85+.15*sin(time*3.+q.y*.3+n*9.);c=mix(c,vec3(1.25,.30,.05)*(.55+.6*jn)*fl,clamp(hk*1.15,0.,.92));c+=vec3(1.,.55,.12)*pow(hk,3.)*.7;
 float w=min(min(seg(q,vec2(101.7,17.),vec2(76.,4.)),seg(q,vec2(76.,4.),vec2(41.6,21.6)))-1.5,min(seg(q,vec2(41.6,21.),vec2(6.,21.))-1.4,bx(q,vec2(0.,23.),vec2(4.,3.6))));
 float gg=max(seg(q,vec2(41.6,24.),vec2(0.,44.8))-3.6,-1.);w=min(w,gg);float k=bx(q,vec2(-12.5,46.5),vec2(7.5,4.6));w=min(w,seg(q,vec2(0.,43.2),vec2(-6.,43.2))-1.3);
 float in1=1.-smoothstep(-.25,.25,w);c=mix(c,vec3(.075,.055,.04)+vec3(.55,.33,.12)*way*(.35+.3*n),in1);c+=vec3(.9,.5,.18)*way*exp(-max(w,0.)*.55)*.10;
 float in2=1.-smoothstep(-.25,.25,k);c=mix(c,vec3(.10,.42,.62)*(.8+.5*n)*(.9+.1*sin(time*2.)),in2*glow);c+=vec3(.10,.46,.72)*cool*glow*(exp(-max(k,0.)*.10)*.55+exp(-max(k,0.)*.45)*.5)*(1.-in2);
 gl_FragColor=vec4(c,1.);}`});
const tri=()=>{const s=new THREE.Shape();s.moveTo(-HB,0);for(let j=0;j<NC;j++){const h=half(j*CH);s.lineTo(-h,j*CH);s.lineTo(-h,(j+1)*CH);}const e=half(NC*CH);s.lineTo(e,NC*CH);for(let j=NC-1;j>=0;j--){const h=half(j*CH);s.lineTo(h,(j+1)*CH);s.lineTo(h,j*CH);}s.closePath();return new THREE.ShapeGeometry(s);};
// a road that climbs: boxes from point to point
const road=(pts,w,c)=>{const b=new B();for(let i=0;i<pts.length-1;i++){const a=new THREE.Vector3(...pts[i]),e=new THREE.Vector3(...pts[i+1]),d=e.clone().sub(a),L=d.length(),m=a.clone().add(e).multiplyScalar(.5);const g=new THREE.BoxGeometry(L+w*.4,2.6,w),o=new THREE.Object3D();o.position.copy(m);o.rotation.order='YZX';o.rotation.y=Math.atan2(-d.z,d.x);o.rotation.z=Math.asin(d.y/L);o.updateMatrix();g.applyMatrix4(o.matrix);b.add(g,c);}return b;};
export const RT=25,RH=RT*CH,RL=300,RS=Math.atan2(RH,RL),RZ=()=>half(RH)-2;// the straight ramp: height, length, slope
const wedge=(w,c)=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(RL,0);s.lineTo(0,RH);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(-H);g.translate(0,0,RZ());return new B().add(g,c);};
const gM=()=>{const m=pm({emissive:0x6a3c08},.25,.2);return m;};
Object.assign(F,{
 pyr(){return pyramid({worn:1});},pyw(){return pyramid({c:[.62,.53,.39],seed:4});},
 pyc(){return pyramid({cut:1,seed:9});},sec(){return new THREE.Mesh(tri(),secM);},
 trunc(){return pyramid({n:RT,seed:12,c:[.60,.50,.35]});},
 ramp(){const m=wedge(22,[.44,.31,.18]).mesh(stoneM);return m;},
 r1(){return wedge(20,[.95,.60,.20]).mesh(gM());},
 r2(){const p=[],n=5,z=y=>half(y)+4;for(let i=0;i<=n;i++){const y=RH*i/n,x=(i%2?1:-1)*(half(y)-14);p.push([x,Math.max(.5,y),z(y)]);}return road(p,9,[.95,.60,.20]).mesh(gM());},
 r3(){const p=[],n=7;for(let i=0;i<=n;i++){const y=RH*i/n,h=half(y)+4,k=i%4,s=[[-1,1],[1,1],[1,-1],[-1,-1]][k];p.push([s[0]*h,Math.max(.5,y),s[1]*h]);}return road(p,9,[.95,.60,.20]).mesh(gM());},
});
// ---- sledge, stone, ropes
export const block=(b,x,y,z,s=[2.0,1.25,1.35],c=[.54,.45,.32])=>{const g=new THREE.BoxGeometry(s[0],s[1],s[2],6,4,4),p=g.attributes.position,r=(X,Y,Z)=>(hash(X*31+Y*57+Z*91)-.5)*.045;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),e=[X/s[0],Y/s[1],Z/s[2]].filter(v=>Math.abs(v)>.49).length;const k=e>=2?.975:1;p.setXYZ(i,X*k+r(X,Y,Z),Y*k+r(Y,Z,X),Z*k+r(Z,X,Y));}g.computeVertexNormals();return b.add(g,c,[x,y,z]);};
const WOOD=[.26,.145,.07];
const sled=()=>{const G=new THREE.Group(),b=new B();for(const z of[-.55,.55]){b.box(3.0,.17,.20,WOOD,[0,.10,z]).box(.55,.17,.20,WOOD,[1.68,.23,z],[0,0,.50]);}for(const x of[-1.2,-.4,.4,1.2])b.box(.16,.12,1.4,WOOD,[x,.24,0]);G.add(b.mesh(M.paint));const s=new B();block(s,-.05,.93,0);G.add(s.mesh(stoneM));const r=new B(),R=[.42,.31,.17];for(const x of[-.6,.5]){r.box(.05,.05,1.42,R,[x,1.575,0]);for(const z of[-.70,.70])r.box(.05,1.3,.05,R,[x,.92,z]);}G.add(r.mesh(M.cloth));return G;};
export const PULL=1.15;// distance between two pullers
const line=n=>{const b=new B(),R=[.46,.34,.19],a=[1.7,.42,0],L=2.3+n*PULL;const pt=[a,[2.6,.98,0],[L,1.0,0]];for(let i=0;i<2;i++){const p=pt[i],q=pt[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]);b.cyl(.028,.028,l,R,[(p[0]+q[0])/2,(p[1]+q[1])/2,0],[0,0,Math.atan2(q[1]-p[1],q[0]-p[0])-H],7);}return b.mesh(M.cloth);};
const wetM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{nz:{value:NOISE},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D nz;uniform float k;void main(){float n=texture2D(nz,u*vec2(3.,.8)).r;float e=min(u.y,1.-u.y)*2.;float a=smoothstep(.10,.45,e+(n-.5)*.7)*smoothstep(0.,.03,u.x)*smoothstep(k,k-.04,u.x+(n-.5)*.05);gl_FragColor=vec4(vec3(.085,.052,.026),a*.74);}'});
Object.assign(F,{sled,sled2:sled,sled3:sled,sled4:sled,rope10:()=>line(10),rope8:()=>line(8),rope4:()=>line(4),ropeB:()=>line(8),ropeC:()=>line(8),
 wet(){const g=new THREE.PlaneGeometry(60,2.7,60,6);g.rotateX(-H);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.03+.05*Math.sin(x*.7+z*.3)*Math.sin(z*.9)*.5);}const m=new THREE.Mesh(g,wetM);m.userData.m=wetM;return m;},
 wetL(){const g=new THREE.PlaneGeometry(60,3.4);g.rotateX(-H);const m=wetM.clone();m.uniforms.nz.value=NOISE;m.uniforms.k.value=1.1;const o=new THREE.Mesh(g,m);o.position.y=.10;return o;},
 // stones that drop into place
 wall(){const T=[];for(let j=0;j<7;j++)for(let i=0;i<5;i++)T.push([(i-2)*2.12+(j%2?1.06:0),.62+j*1.27,-j*.62,.85+.3*hash(i*7+j)]);const b=new B();block(b,0,0,0,[2.08,1.25,1.9],[1,1,1]);const m=new THREE.InstancedMesh(b.geo(),stoneM,T.length),C=new THREE.Color();T.forEach((t,i)=>m.setColorAt(i,C.setRGB(.50*t[3],.40*t[3],.27*t[3])));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.T=T;return m;},
 back(){const b=new B();for(let j=0;j<8;j++)b.box(16,1.27,3,[.34,.27,.18],[0,.62+j*1.27,-2.3-j*.62]);return b.mesh(stoneM);},
});
// ---- the king's chamber: red granite, flat ceiling, a stone box
const GR=[.300,.165,.120];
Object.assign(F,{
 kings(){const b=new B(),r=rng(3),X=5.25,Z=2.6,Y=5.8,h=Y/5;const wall=(len,put)=>{for(let j=0;j<5;j++){let a=-len;while(a<len-.01){let w=1.1+r()*1.7;if(len-a-w<.8)w=len-a;const k=.72+.5*r();put(a+w/2,h*(j+.5),w-.018,h-.018,GR.map(v=>v*k));a+=w;}}};
  wall(X,(a,y,w,q,c)=>b.box(w,q,.6,c,[a,y,-Z-.3]));wall(X,(a,y,w,q,c)=>b.box(w,q,.6,c,[a,y,Z+.3]));wall(Z,(a,y,w,q,c)=>b.box(.6,q,w,c,[-X-.3,y,a]));wall(Z,(a,y,w,q,c)=>b.box(.6,q,w,c,[X+.3,y,a]));
  for(let i=0;i<9;i++){const w=2*X/9,k=.6+.35*r();b.box(w-.02,.6,2*Z+.8,GR.map(v=>v*k),[-X+w*(i+.5),Y+.3,0]);}for(let i=0;i<6;i++)for(let j=0;j<3;j++){const k=.7+.4*r();b.box(1.73,.3,1.72,GR.map(v=>v*k),[-X+1.75*(i+.5),-.15,-Z+1.733*(j+.5)]);}
  b.box(12,.1,7,[.03,.02,.02],[0,-.32,0]);
  const S=[.20,.105,.080],q=[-3.5,0];b.box(.98,.24,2.28,S,[q[0],.12,q[1]]).box(.15,.82,2.28,S,[q[0]-.415,.64,q[1]]).box(.15,.82,2.28,S,[q[0]+.415,.64,q[1]]).box(.68,.82,.15,S,[q[0],.64,q[1]-1.065]).box(.68,.70,.15,S,[q[0],.58,q[1]+1.065]);return b.mesh(pm({roughness:.55},.55,.5));},
 // a tall narrow gallery whose walls step inwards
 hall(){const b=new B(),r=rng(8),L=17,c=[.44,.35,.235];for(const s of[-1,1])for(let j=0;j<8;j++){let a=-L;while(a<L){const w=1.6+r()*1.6,k=.72+.42*r(),y0=j?1.8+(j-1)*.86:0,h=j?.86:1.8;b.box(w-.02,h-.015,1.0,c.map(v=>v*k),[a+w/2,y0+h/2,s*(1.55-j*.10)]);a+=w;}}
  b.box(2*L,.3,3,[.26,.20,.13],[0,-.15,0]).box(2*L,.5,3,[.22,.17,.11],[0,8.05,0]);b.box(.4,9,4,[.05,.04,.03],[-L,4,0]).box(.4,9,4,[.05,.04,.03],[L,4,0]);for(let i=-16;i<17;i++)b.box(.05,.05,1.1,[.10,.07,.045],[i,.03,0]);for(const s of[-1,1])b.cyl(.022,.022,2*L,[.35,.30,.22],[0,.95,s*.92],[0,0,H],8);return b.mesh(pm({roughness:.8},.45,.6));},
 // the dark way in
 door(){const b=new B(),r=rng(6),c=[.52,.40,.25],h=1.3;for(let j=0;j<16;j++){let a=-15;while(a<15){let w=1.5+r()*1.5;const y=j*h,k=.75+.4*r(),z=-j*1.02+(r()-.5)*.16;let x0=a,x1=a+w;a=x1;if(y<2.6){if(x0<.95&&x1>-.95){if(x0<-.95)x1=-.95;else if(x1>.95&&x0>=-.95)x0=.95;else continue;if(x1-x0<.15)continue;}}b.box(x1-x0-.03,h-.03,2.6,c.map(v=>v*k),[(x0+x1)/2,y+h/2,z-1.3]);}}
  b.box(3.6,.62,.9,[.60,.47,.30],[0,2.9,.08]).box(.5,2.62,.7,[.56,.44,.28],[-1.2,1.31,.10]).box(.5,2.62,.7,[.56,.44,.28],[1.2,1.31,.10]);for(let i=0;i<7;i++)b.box(.3,2.62,2,[.30,.22,.14].map(v=>v*(1-i*.09)),[-1.1,1.31,-1-i*2]).box(.3,2.62,2,[.30,.22,.14].map(v=>v*(1-i*.09)),[1.1,1.31,-1-i*2]).box(2,.3,2,[.26,.19,.12],[0,2.75,-1-i*2]).box(2,.1,2,[.24,.18,.11],[0,0,-1-i*2]);b.box(3,3,.3,[.01,.01,.01],[0,1.4,-14.5]);
  for(const s of[-1,1])b.cyl(.035,.05,.8,[.16,.09,.05],[s*1.62,2.0,.62],[.35,0,0],8);return b.mesh(stoneM);},
});
// ---- the Nile and the boat
const Hw=x=>2.35*Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/11,2.6)),.6),Hy=x=>.85+.0165*x*x+.00012*x*x*x*x*.5;
Object.assign(F,{
 nile(){const g=new THREE.PlaneGeometry(900,700,180,140);g.rotateX(-H);const m=new THREE.Mesh(g,seaM);m.position.set(0,0,-180);return m;},
 bank(){const G=new THREE.Group();const g=sandGeo(1600,120,8,(x,z)=>-1.6+ss((-z+470)/60)*3.4+ss((-z+380)/200)*(dune(x*2,z*2)*4+4));const m=land(g,sandFar);m.position.z=-540;G.add(m);const b=new B(),r=rng(12);for(let i=0;i<34;i++)palm(b,-170+i*10+r()*7,-72-r()*22,7+r()*6,r);const p=b.mesh(M.two);p.position.y=.6;G.add(p);return G;},
 boat(){const G=new THREE.Group(),v=[],ix=[],n=48,m=12;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=-11+22*i/n,a=(j/m-.5)*PI,w=Hw(x),y1=Hy(x),y0=-.9+.0135*x*x;v.push(x,y0+(y1-y0)*(1-Math.pow(Math.cos(a),.8)),Math.sin(a)*w);}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,b,a+1,b,b+1,a+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const b=new B();b.add(g,[.34,.20,.095]);
  for(let i=0;i<40;i++){const x=-9.6+i*.49,w=Hw(x);b.box(.46,.10,2*w*.95,[.30,.18,.09].map(q=>q*(.8+.4*hash(i))),[x,Hy(x)-.42,0]);}for(const s of[-1,1])for(let i=0;i<46;i++){const x=-10.4+i*.462,x2=x+.47;b.box(.50,.13,.13,[.24,.13,.06],[(x+x2)/2,(Hy(x)+Hy(x2))/2,s*(Hw(x)+Hw(x2))/2],[0,-s*Math.atan2(Hw(x2)-Hw(x),.47),Math.atan2(Hy(x2)-Hy(x),.47)]);}G.add(b.mesh(M.two));const s=new B();for(const[x,z]of[[-2.9,.0],[-.55,.0],[1.8,0]])block(s,x,1.18,z,[2.0,1.25,1.5],[.62,.57,.47]);G.add(s.mesh(stoneM));return G;},
 oars(){const b=new B();b.cyl(.035,.035,4.4,[.30,.18,.09],[0,0,1.6],[H,0,0],7).box(.24,.03,.9,[.30,.18,.09],[0,0,3.7]);const m=new THREE.InstancedMesh(b.geo(),M.paint,10);m.castShadow=true;m.frustumCulled=false;return m;},
});
// ---- the scale: one stone against two cars
const car=(c)=>{const b=new B(),s=new THREE.Shape();s.moveTo(-1.78,.38);s.lineTo(-1.80,.82);s.quadraticCurveTo(-1.72,.98,-1.50,1.02);s.quadraticCurveTo(-1.18,1.46,-.72,1.48);s.lineTo(.28,1.48);s.quadraticCurveTo(.62,1.44,.98,1.00);s.quadraticCurveTo(1.62,.94,1.76,.76);s.lineTo(1.80,.38);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1.36,bevelEnabled:true,bevelSize:.07,bevelThickness:.12,bevelSegments:4,curveSegments:10});g.translate(0,0,-.68);b.add(g,c);
 const w=new THREE.Shape();w.moveTo(-1.26,1.04);w.quadraticCurveTo(-1.05,1.38,-.70,1.40);w.lineTo(.26,1.40);w.quadraticCurveTo(.52,1.36,.80,1.04);w.closePath();const g2=new THREE.ExtrudeGeometry(w,{depth:1.625,bevelEnabled:false});g2.translate(0,0,-.8125);b.add(g2,[.030,.040,.055]);b.box(.07,.42,1.66,c,[-.24,1.22,0]);const g3=new THREE.BoxGeometry(.03,.50,1.22);b.add(g3,[.030,.040,.055],[.80,1.22,0],[0,0,.70]);
 for(const x of[-1.08,1.10])for(const z of[-.72,.72])b.cyl(.31,.31,.22,[.025,.025,.027],[x,.31,z],[H,0,0],22).cyl(.17,.17,.24,[.45,.46,.48],[x,.31,z],[H,0,0],14);for(const z of[-.52,.52])b.box(.05,.14,.30,[1.1,1.0,.8],[1.80,.74,z]).box(.05,.13,.24,[.7,.05,.03],[-1.84,.80,z]);return b.mesh(pm({roughness:.35,metalness:.15},.06,.5));};
Object.assign(F,{
 scale(){const G=new THREE.Group(),b=new B(),W=[.30,.17,.08],br=[.70,.45,.16];b.cyl(.22,.34,7.6,W,[0,3.8,0],[0,0,0],18).cyl(1.7,1.9,.35,W,[0,.17,0],[0,0,0],36).sph(.36,br,[0,7.7,0]);G.add(b.mesh(M.paint));const bm=new B();bm.box(5.5,.30,.34,W,[0,0,0]).cyl(.10,.10,.6,br,[-2.55,0,0],[H,0,0],12).cyl(.10,.10,.6,br,[2.55,0,0],[H,0,0],12);const beam=bm.mesh(M.paint);beam.position.y=7.7;G.add(beam);
  const pan=()=>{const g=new THREE.Group(),p=new B();p.box(3.9,.14,3.9,W,[0,0,0]);for(const x of[-1.85,1.85])for(const z of[-1.85,1.85]){const L=Math.hypot(1.85,1.85,4.6),o=new THREE.Object3D();const d=new THREE.Vector3(-x,4.6,-z).normalize();o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);const e=new THREE.Euler().setFromQuaternion(o.quaternion);p.cyl(.03,.03,L,[.48,.35,.20],[x/2,2.3,z/2],[e.x,e.y,e.z],7);}g.add(p.mesh(M.paint));return g;};
  const a=pan(),c=pan(),s=new B();block(s,0,.60,0,[1.35,1.05,.95],[.68,.60,.46]);a.add(s.mesh(stoneM));const c1=car([.62,.055,.035]),c2=car([.05,.20,.46]);c1.position.set(-.93,.07,0);c2.position.set(.93,.07,0);c1.rotation.y=c2.rotation.y=-H;c.add(c1,c2);G.add(a,c);G.userData={beam,a,c};return G;},
});
// ---- papyrus: columns of made-up strokes, only the look of an old logbook
PAPERS.papyrus=()=>{const c=document.createElement('canvas');c.width=1500;c.height=1900;const g=c.getContext('2d'),r=rng(44);g.fillStyle='#b98f55';g.fillRect(0,0,1500,1900);for(let i=0;i<1500;i++){g.globalAlpha=.10+.12*r();g.strokeStyle=r()<.5?'#7c5426':'#e0bb80';g.lineWidth=1+r()*3;g.beginPath();if(i%2){const x=r()*1500;g.moveTo(x,0);g.lineTo(x+(r()-.5)*26,1900);}else{const y=r()*1900;g.moveTo(0,y);g.lineTo(1500,y+(r()-.5)*22);}g.stroke();}
 for(let i=0;i<34;i++){const x=r()*1500,y=r()*1900,R=40+r()*170,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(70,38,12,.5)');q.addColorStop(1,'rgba(70,38,12,0)');g.globalAlpha=.35;g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);}
 g.lineCap='round';for(let col=0;col<9;col++){const X=1400-col*155;g.globalAlpha=.55;g.strokeStyle='#4a2a14';g.lineWidth=2;g.beginPath();g.moveTo(X+58,90);g.lineTo(X+58,1810);g.stroke();for(let k=0;k<25;k++){const y=130+k*67+r()*8,red=k===0||r()<.05;g.strokeStyle=g.fillStyle=red?'#8f2413':'#1d120b';g.globalAlpha=.86;const m=Math.floor(r()*8);g.lineWidth=5+r()*3;const L=(...p)=>{g.beginPath();g.moveTo(X+p[0],y+p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(X+p[i],y+p[i+1]);g.stroke();},A=(x,yy,R,a,b)=>{g.beginPath();g.arc(X+x,y+yy,R,a,b);g.stroke();};
  if(m===0){L(-36,8,-18,0,0,10,18,0,36,8);L(-30,28,30,26);}if(m===1){A(-14,12,14,.4,5.6);L(10,-4,14,34);L(26,0,24,32);}if(m===2){L(-32,30,-20,-6,-4,-8,2,10,30,34);L(-10,12,-14,34);}if(m===3){for(let i=0;i<4;i++)L(-30+i*18,2,-32+i*18,30);}if(m===4){A(0,14,17,0,6.28);g.beginPath();g.arc(X,y+14,5,0,7);g.fill();}if(m===5){L(-34,0,34,-3);L(-34,16,34,13);L(-6,16,-8,36);}if(m===6){L(-30,-4,-26,32,28,30);A(14,10,11,3.1,6.6);}if(m===7){L(-34,14,-16,2,4,16,20,2,36,14);L(20,16,16,36);L(-18,18,-22,36);}}}
 g.globalAlpha=1;g.globalCompositeOperation='destination-out';for(let s=0;s<4;s++)for(let i=0;i<60;i++){const u=i/60,R=6+r()*r()*34;g.beginPath();const x=s===0?u*1500:s===1?1500:s===2?u*1500:0,y=s===0?0:s===1?u*1900:s===2?1900:u*1900;g.ellipse(x,y,s%2?R:R+20,s%2?R+20:R,0,0,7);g.fill();}for(const[x,y,a,b]of[[520,700,26,60],[1010,1300,40,22],[260,1420,30,52],[880,420,18,34]]){g.beginPath();for(let i=0;i<22;i++){const t=i/22*6.283,q=.7+.5*r();g.lineTo(x+Math.cos(t)*a*q,y+Math.sin(t)*b*q);}g.fill();}
 const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;};
const built={};export function piece(n){if(!built[n]){if(!F[n])throw new Error('no piece '+n);const o=F[n]();o.visible=false;built[n]=o;scene.add(o);}return built[n];}
export function show(l){for(const k in built)built[k].visible=false;for(const n of l)piece(n).visible=true;}
// crisp eyes, brows, nose and mouth for a person close to the camera; put it where the head is, facing +x
const face=(skin,hair)=>{const b=new B();for(const q of[-1,1]){const e=new THREE.SphereGeometry(1,16,12);e.scale(.010,.0125,.0185);b.add(e,[.80,.78,.74],[.086,.012,q*.036]);const p=new THREE.SphereGeometry(1,14,10);p.scale(.006,.0085,.0085);b.add(p,[.035,.018,.010],[.0935,.011,q*.0355]);const l=new THREE.SphereGeometry(1,16,10);l.scale(.0125,.008,.0215);b.add(l,skin,[.0855,.0235,q*.036]);b.box(.010,.0065,.036,hair,[.089,.041,q*.037],[q*.10,q*.25,0]);}
 const n=new THREE.SphereGeometry(1,14,12);n.scale(.016,.020,.014);b.add(n,skin,[.096,-.018,0]);const m=new THREE.SphereGeometry(1,16,10);m.scale(.009,.0085,.021);b.add(m,[.055,.018,.014],[.099,-.055,0]);const u=new THREE.TorusGeometry(.0185,.0048,8,20);u.scale(1,.55,1);u.rotateY(H);b.add(u,skin.map((v,i)=>v*(i?.55:.80)),[.103,-.055,0]);return b.mesh(M.paint);};
Object.assign(F,{f0(){return face([.47,.29,.18],[.03,.022,.018]);}});
