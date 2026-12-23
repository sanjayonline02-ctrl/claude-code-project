import * as THREE from 'three';
const N=1600,R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(N,N);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.getElementById('c').appendChild(R.domElement);
const S=new THREE.Scene(),C=new THREE.OrthographicCamera(-1,1,1,-1,.1,20);C.position.z=6;
const RR=.845,TW=26,a=.052,b=.030;
class Y extends THREE.Curve{constructor(s,y){super();this.s=s;this.y=y;}getPoint(t){const u=t*Math.PI*2,p=u*TW+this.s*Math.PI*2/3,q=-u*TW*2.0+this.y*Math.PI*2/8;const r=a*Math.cos(p)+b*Math.cos(q+p),z=a*Math.sin(p)+b*Math.sin(q+p);return new THREE.Vector3((RR+r)*Math.cos(u),(RR+r)*Math.sin(u),z);}}
const G=new THREE.Group();for(let s=0;s<3;s++)for(let y=0;y<8;y++){const k=.86+.28*((s*5+y*3)%8)/8;const m=new THREE.Mesh(new THREE.TubeGeometry(new Y(s,y),2600,.0145,7,true),new THREE.MeshStandardMaterial({color:new THREE.Color(.93*k,.55*k,.15*k),roughness:.62}));m.castShadow=m.receiveShadow=true;G.add(m);}
S.add(G);const L=new THREE.DirectionalLight(0xffe2b0,4.2);L.position.set(-3,4,4);L.castShadow=true;L.shadow.mapSize.set(4096,4096);Object.assign(L.shadow.camera,{left:-1.1,right:1.1,top:1.1,bottom:-1.1,near:.1,far:12});L.shadow.bias=-.0006;S.add(L);const L2=new THREE.DirectionalLight(0xff8a30,1.1);L2.position.set(4,-3,2);S.add(L2);S.add(new THREE.AmbientLight(0xffd9a0,.35));
R.render(S,C);document.fonts.ready.then(()=>window.ready=1);
