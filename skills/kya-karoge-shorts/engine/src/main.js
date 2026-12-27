// renderer: 3D scene (story.js) + optional peephole lens + HUD, composited on one 1080x1920 canvas
import {THREE} from './toon.js';
import * as hud from './hud.js';
const q = new URLSearchParams(location.search), W = 1080, H = 1920, dir = q.get('story') || '../example/doorbell/';
const gl = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NoToneMapping;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.append(out); const g = out.getContext('2d');
await Promise.all(['900 40px N', '800 40px N'].map((f) => document.fonts.load(f)));
const words = await (await fetch(dir + 'words.json')).json(), story = (await import(new URL(dir + 'story.js', location.href))).default({words, THREE});
const cam = new THREE.PerspectiveCamera(40, W / H, .03, 60);
// peephole: square render, equidistant fisheye inside a circle
const RT = new THREE.WebGLRenderTarget(1100, 1100, {samples: 4, type: THREE.HalfFloatType}), pcam = new THREE.PerspectiveCamera(118, 1, .02, 60), quad = new THREE.Scene(), qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const lens = new THREE.ShaderMaterial({uniforms: {m: {value: RT.texture}, dark: {value: 0}, off: {value: new THREE.Vector2()}, rad: {value: 520}}, depthTest: false,
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D m; uniform float dark, rad; uniform vec2 off;
  void main(){ vec2 p=(gl_FragCoord.xy-vec2(540.,960.)-off)/rad; float r=length(p); vec3 c=vec3(.002,.002,.006);
    if(r<1.){ float a=r*1.02, k=tan(a)/tan(1.03); vec2 u=.5+.5*(r>1e-4? p/r*k: p); c=texture2D(m,u).rgb; c*=mix(1.,.12,smoothstep(.62,1.,r)); c=mix(c,vec3(.0),dark); }
    else if(r<1.09){ float s=.5+.5*sin(atan(p.y,p.x)*1.+.8); c=mix(vec3(.12,.07,.02),vec3(.75,.5,.18),s)*(.5+.5*smoothstep(1.09,1.03,r)); if(r<1.012||r>1.08) c=vec3(.01); }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`}); quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lens));
const DUR = story.duration;
function shotAt(t) { let s = story.shots[0]; for (const k of story.shots) if (t >= k.t0 - 1e-6) s = k; return s; }
window.renderAt = (t) => {
  const s = shotAt(t); story.reset(t); const r = s.update(t, t - s.t0) || {}, c = r.peep ? pcam : cam; c.position.set(...r.pos); c.up.set(0, 1, 0); c.lookAt(...r.look); c.rotateZ(r.roll || 0); if (r.fov) c.fov = r.fov; c.updateProjectionMatrix();
  if (r.peep) { lens.uniforms.dark.value = r.dark || 0; lens.uniforms.off.value.set(...(r.off || [0, 0])); lens.uniforms.rad.value = r.rad || 500; gl.setRenderTarget(RT); gl.render(story.scene, pcam); gl.setRenderTarget(null); gl.render(quad, qcam); } else gl.render(story.scene, cam);
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = r.blur ? `blur(${r.blur}px)` : 'none'; g.drawImage(gl.domElement, 0, 0); if (r.blur) g.drawImage(gl.domElement, 0, 0); g.filter = 'none'; story.hud(g, t, hud, r); return s.name;
};
window.grab = (t, qual = .93) => { window.renderAt(t); return out.toDataURL('image/jpeg', qual).slice(23); };
window.info = {duration: DUR, shots: story.shots.map((s) => [s.name, +s.t0.toFixed(3)]), cues: story.cues || [], muffle: story.muffle || [], music: story.music || {}};
window.ready = true;
if (!q.has('render')) { const t0 = performance.now(), au = new Audio(dir + 'voice.wav'); document.onclick = () => au.play(); (function f() { window.renderAt(q.has('t') ? +q.get('t') : au.paused ? ((performance.now() - t0) / 1000) % DUR : au.currentTime); requestAnimationFrame(f); })(); }
