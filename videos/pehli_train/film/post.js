import * as THREE from 'three';
const N=256;function noiseTex(){const g=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const layer=(n)=>{const a=Array.from({length:n*n},r);return(x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),v=h*h*(3-2*h),q=(a1,b)=>a[((b%n+n)%n)*n+((a1%n+n)%n)];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v;};};
  const L=[4,8,16,32,64].map(layer),d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,a=.5;for(const l of L){v+=l(x/N,y/N)*a;a*=.5;}const i=(y*N+x)*4;d[i]=v*255;d[i+1]=L[4](x/N,y/N)*255;d[i+2]=r()*255;d[i+3]=255;}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}
export const NOISE=noiseTex();
const vs=`varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const skyGL=`uniform vec3 sun;uniform float glow,skyLo,skyHi,cloud;uniform vec3 tH,tZ,tS_;uniform sampler2D nz;uniform float time;
vec3 sky(vec3 d,float disc){float h=clamp(d.y,0.,1.);float s=max(dot(d,sun),0.);float c=mix(skyLo,skyHi,pow(h,.55));float n=texture2D(nz,vec2(atan(d.z,d.x)*.32+time*.002,d.y*.9)).r;c*=1.+cloud*(n-.45);vec3 base=c*mix(tH,tZ,pow(h,.5));
 float g=glow*(pow(s,7.)*.42+pow(s,42.)*.7)+disc*glow*(pow(s,900.)*5.+pow(s,220.)*1.1);return base+g*tS_;}`;
export class Post{
  constructor(R,w,h,FW,FH){this.R=R;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};this.a=new THREE.WebGLRenderTarget(w,h,{...o,samples:4});this.a.depthTexture=new THREE.DepthTexture(w,h);this.a.depthTexture.type=THREE.UnsignedIntType;
    this.b=new THREE.WebGLRenderTarget(w,h,o);this.c=new THREE.WebGLRenderTarget(w/4,h/4,o);this.d=new THREE.WebGLRenderTarget(w/4,h/4,o);this.e=new THREE.WebGLRenderTarget(w/4,h/4,o);
    const U=this.u={tS:{value:this.a.texture},tD:{value:this.a.depthTexture},tB:{value:null},tR:{value:null},tG:{value:null},nz:{value:NOISE},ipv:{value:new THREE.Matrix4()},cam:{value:new THREE.Vector3()},fwd:{value:new THREE.Vector3()},sun:{value:new THREE.Vector3(0,.2,-1)},glow:{value:1},skyLo:{value:.55},skyHi:{value:.12},time:{value:0},dens:{value:.03},fh:{value:4},fogG:{value:1},dof:{value:0},focus:{value:3},sunS:{value:new THREE.Vector3()},rays:{value:.5},expo:{value:1},fade:{value:1},seed:{value:0},res:{value:new THREE.Vector2(w,h)},dir:{value:new THREE.Vector2()},gate:{value:new THREE.Vector2()},paper:{value:0},warm:{value:0},cloud:{value:.5},tH:{value:new THREE.Vector3(1,1,1)},tZ:{value:new THREE.Vector3(1,1,1)},tS_:{value:new THREE.Vector3(1,1,1)},chroma:{value:1.25},vig:{value:.72},gr:{value:1},fres:{value:new THREE.Vector2(FW,FH)}};
    const m=f=>new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:'varying vec2 uv_;'+f,depthTest:false,depthWrite:false});
    this.comp=m(skyGL+`uniform sampler2D tS,tD;uniform mat4 ipv;uniform vec3 cam,fwd;uniform float dens,fh,fogG,dof,focus,seed,paper;uniform vec2 res;
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
    float dist(vec2 u,out vec3 d,out float z){z=texture2D(tD,u).r;vec4 p=ipv*vec4(u*2.-1.,z*2.-1.,1.);vec3 q=p.xyz/p.w-cam;float l=length(q);d=q/l;return l;}
    void main(){vec3 d,d2;float z;float l=dist(uv_,d,z);float isSky=step(.99999,z);vec4 src=texture2D(tS,uv_);vec3 col=src.rgb;
      if(dof>0.){float lz=l*dot(d,fwd);float coc=clamp(abs(1./focus-1./max(lz,.02))*dof,0.,1.);float an=hash(gl_FragCoord.xy)*6.283;vec3 s=isSky>.5?src.rgb+sky(d,1.)*(1.-src.a):col;src.a=isSky>.5?0.:src.a;float w=1.;float R=max(coc,.0);
        for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.);float a=an+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r*vec2(res.y/res.x,1.)*.034;
          float zz;float l2=dist(uv_+o,d2,zz);float c2=zz>.99999?clamp(dof/focus,0.,1.):clamp(abs(1./focus-1./max(l2*dot(d2,fwd),.02))*dof,0.,1.);float use=(l2<l?c2:min(c2,R));float ww=smoothstep(r-.12,r+.04,use)+.0001;vec4 t4=texture2D(tS,uv_+o);vec3 t=zz>.99999?t4.rgb+sky(d2,1.)*(1.-t4.a):t4.rgb;s+=min(t,vec3(3.))*ww;w+=ww;}
        col=s/w;src.rgb=vec3(0.);}
      else if(isSky>.5)col=sky(d,1.);else if(src.a<.995)col=src.rgb+sky(d,1.)*(1.-src.a);
      if(paper<.5){float L=isSky>.5?90.:min(l,90.);float od=0.;float j=hash(gl_FragCoord.xy+7.);for(int i=0;i<5;i++){float t=(float(i)+j)/5.*L;vec3 p=cam+d*t;float n=texture2D(nz,p.xz*.021+vec2(time*.012,p.y*.05)).r*texture2D(nz,p.xz*.063+vec2(-time*.02,p.y*.13)).r*4.;od+=dens*exp(-max(p.y,0.)/fh)*(.35+n);}
        od*=L/5.;float T=exp(-od);vec3 fd=normalize(vec3(d.x,max(d.y,.02),d.z));col=col*T+sky(fd,0.)*fogG*(1.-T);if(isSky>.5)col=src.rgb+col*(1.-src.a);isSky*=T*(1.-src.a);}
      else if(isSky>.5)col=src.rgb+col*(1.-src.a);
      gl_FragColor=vec4(col,isSky);}`);
    this.ray=m(`uniform sampler2D tB;uniform vec3 sunS;uniform float seed;void main(){vec2 d=(sunS.xy-uv_);vec4 c=vec4(0.);float w=1.,ws=0.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.2))+seed)*43758.5);for(int i=0;i<28;i++){vec4 s=texture2D(tB,clamp(uv_+d*((float(i)+j)/28.)*.92,0.,1.));float f=exp(-3.*dot(d,d));c+=vec4(min(s.rgb,vec3(2.5))*s.a,1.)*w;ws+=w;w*=.955;}float e=length(d*vec2(1.6,1.));gl_FragColor=vec4(c.rgb/ws*exp(-e*1.5),1.);}`);
    this.blur=m(`uniform sampler2D tG;uniform vec2 dir;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/18.);c+=max(min(texture2D(tG,uv_+dir*float(i)).rgb,vec3(4.))-vec3(dir.y==0.?.62:0.),0.)*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`);
    this.fin=m(`uniform sampler2D tB,tR,tG,nz;uniform float rays,expo,fade,seed,time,warm,chroma,vig,gr;uniform vec2 res,gate;
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
      void main(){vec2 u=uv_+gate;vec2 px=1./res;vec3 c0=texture2D(tB,u).rgb,bl=(texture2D(tB,u+vec2(px.x,0.)).rgb+texture2D(tB,u-vec2(px.x,0.)).rgb+texture2D(tB,u+vec2(0.,px.y)).rgb+texture2D(tB,u-vec2(0.,px.y)).rgb)*.25;vec3 c=max(c0+clamp(c0-bl,-.10,.10)*.40,0.)+texture2D(tR,u).rgb*rays+texture2D(tG,u).rgb*.55;c*=expo;
        vec2 q=(uv_-.5)*vec2(1.,.86);float v=1.-smoothstep(.22,.78,length(q)*1.12)*vig;c*=v;
        c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);c=pow(c,vec3(1./2.2));
        float l=dot(c,vec3(.3,.59,.11));vec3 ch=c-l;l=mix(l,l*l*(3.-2.*l),.5);vec3 tone=mix(vec3(.93,.99,1.06),vec3(1.05,1.0,.915),smoothstep(.0,.6,l));c=l*tone+ch*chroma;
        float g=hash(floor(gl_FragCoord.xy/1.0))+hash(floor(gl_FragCoord.xy/2.)+3.)-1.;c+=g*.055*(1.-.55*l)*gr;
        vec2 du=uv_*vec2(2.1,1.2)+vec2(hash(vec2(1.,2.)),hash(vec2(3.,4.)));float sp=texture2D(nz,du*.9).g;c+=smoothstep(.972,.99,sp)*.22*gr*step(.6,hash(vec2(5.,5.)));
        float sx=hash(vec2(floor(time*3.),9.));c+=(1.-smoothstep(.0,.0009,abs(uv_.x-sx)))*.05*gr*step(.72,hash(vec2(8.,1.)));
        gl_FragColor=vec4(c*fade,1.);}`);
    this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.comp);this.q.frustumCulled=false;this.s=new THREE.Scene();this.s.add(this.q);this.oc=new THREE.Camera();}
  pass(m,t){this.q.material=m;this.R.setRenderTarget(t);this.R.render(this.s,this.oc);}
  render(scene,cam){const R=this.R,u=this.u;R.setRenderTarget(this.a);R.setClearColor(0,0);R.clear();R.render(scene,cam);
    u.ipv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();u.cam.value.copy(cam.position);cam.getWorldDirection(u.fwd.value);
    const s=u.sun.value.clone().multiplyScalar(500).add(cam.position).project(cam);const front=u.sun.value.dot(u.fwd.value)>0.05;u.sunS.value.set(s.x*.5+.5,s.y*.5+.5,0);const r0=u.rays.value;if(!front)u.rays.value=0;
    this.pass(this.comp,this.b);u.tB.value=this.b.texture;this.pass(this.ray,this.c);u.tR.value=this.c.texture;
    u.tG.value=this.b.texture;u.dir.value.set(1.6/480,0);this.pass(this.blur,this.d);u.tG.value=this.d.texture;u.dir.value.set(0,1.6/270);this.pass(this.blur,this.e);u.tG.value=this.e.texture;
    this.pass(this.fin,null);u.rays.value=r0;}
}
