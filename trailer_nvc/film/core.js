// Trailer engine core: WebGL renderer + GPU post (MSAA HDR -> bloom -> ACES/grade/vignette/grain), camera helpers, textures, 2D billboards.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export const W = 1920, H = 804;          // 2.39:1 scope frame; letterboxed into 1920x1080 by main.js
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const R = (a, b) => a + (b - a) * rnd();
export const reseed = s => { seed = s; };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const smooth = (a, b, t) => ease((t - a) / (b - a));
export function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }

export const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

export const camera = new THREE.PerspectiveCamera(40, W / H, .1, 6000);
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
const renderPass = new RenderPass(new THREE.Scene(), camera); composer.addPass(renderPass);
export const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .55, .6, 1.0); composer.addPass(bloom);
export const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, expo: { value: 1 }, sat: { value: 1 }, contrast: { value: 1.05 }, tintSh: { value: V(-.01, .005, .03) }, tintHi: { value: V(.02, .006, -.02) },
    vig: { value: .45 }, grain: { value: .035 }, time: { value: 0 }, ca: { value: .0012 }, lift: { value: 0 }, fade: { value: 0 }, flash: { value: V(0, 0, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float expo, sat, contrast, vig, grain, time, ca, lift, fade; uniform vec3 tintSh, tintHi, flash; varying vec2 vUv;
  vec3 aces(vec3 x){ x *= .6; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*.731) * 43758.5453); }
  void main(){
    vec2 d = vUv - .5; float r2 = dot(d,d);
    vec3 c = vec3(texture2D(tDiffuse, vUv - d*ca*r2*8.).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + d*ca*r2*8.).b);
    c = aces(c * expo + flash);
    float L = dot(c, vec3(.2126,.7152,.0722));
    c = mix(vec3(L), c, sat);
    c += tintSh * (1. - smoothstep(0., .45, L)) + tintHi * smoothstep(.4, 1., L);
    c = (c - .5) * contrast + .5 + lift;
    c *= 1. - clamp(r2 * vig * 2.2, 0., .8);
    c = pow(clamp(c, 0., 1.), vec3(1./2.2));
    c += (h(vUv * 1000.) - .5) * grain;
    c *= 1. - fade;
    gl_FragColor = vec4(c, 1.);
  }` });
composer.addPass(grade);

// Render a scene through the post chain. post = { expo, bloom:[strength,radius,threshold], sat, contrast, vig, grain, ca, fade, flash:[r,g,b] }
export function renderScene(scene, t, post = {}) {
  renderPass.scene = scene;
  const b = post.bloom || [.55, .6, 1.0]; bloom.strength = b[0]; bloom.radius = b[1]; bloom.threshold = b[2];
  const u = grade.uniforms; u.expo.value = post.expo ?? 1; u.sat.value = post.sat ?? 1; u.contrast.value = post.contrast ?? 1.05; u.vig.value = post.vig ?? .45;
  u.grain.value = post.grain ?? .035; u.time.value = t; u.ca.value = post.ca ?? .0012; u.lift.value = post.lift ?? 0; u.fade.value = post.fade ?? 0;
  const f = post.flash || [0, 0, 0]; u.flash.value.set(f[0], f[1], f[2]);
  const ts = post.tintSh || [-.01, .005, .03], th = post.tintHi || [.02, .006, -.02]; u.tintSh.value.set(...ts); u.tintHi.value.set(...th);
  composer.render();
}

// camera: position, target, focal length (mm), roll (rad), handheld shake amount
export function setCam(pos, look, mm = 35, roll = 0, shake = 0, t = 0) {
  camera.position.copy(pos);
  if (shake) camera.position.add(V(noise1(t * 7.1) * shake, noise1(t * 6.3 + 9) * shake, noise1(t * 5.7 + 3) * shake * .5));
  camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(look);
  if (shake) { camera.rotateZ(noise1(t * 4.3 + 17) * shake * .05); }
  camera.setFocalLength(mm); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

// ---------- procedural textures ----------
export function canvasTex(w, h, draw, srgb = false, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function radialTex(stops = [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']], n = 256) {
  return canvasTex(n, n, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [o, c] of stops) r.addColorStop(o, c); g.fillStyle = r; g.fillRect(0, 0, w, h); }, true);
}
// soft smoke puff texture (noise blob)
export const smokeTex = canvasTex(256, 256, (g, w, h) => {
  for (let i = 0; i < 60; i++) { const x = w / 2 + R(-50, 50), y = h / 2 + R(-50, 50), r = R(30, 80); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${R(.06, .14)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}, true);
export const glowTex = radialTex([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);

// ---------- sprites: glow / smoke / fire ----------
export function glowSprite(col, size, k = 4, tex = glowTex) {
  const m = new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(col).multiplyScalar(k), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}
export function smokeSprite(col, size, op = .6) {
  const m = new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(col), depthWrite: false, transparent: true, opacity: op });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}

// ---------- 2D billboard (cartoon humans inside the 3D world) ----------
// draw(ctx, w, h) paints the character with feet at (w/2, h*foot). Plane height = metres.
export function billboard(px = 1024, metres = 2.4, foot = .92) {
  const c = document.createElement('canvas'); c.width = px; c.height = px; const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .35, side: THREE.DoubleSide, fog: true, toneMapped: false });
  const geo = new THREE.PlaneGeometry(metres, metres); geo.translate(0, metres * (.5 - (1 - foot)), 0);
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true;
  // shadow-only depth via customDepthMaterial so the cutout casts a proper shadow
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .35 });
  return { mesh, ctx, tex, c, px, foot, light: k => mat.color.setScalar(k), paint(fn) { ctx.clearRect(0, 0, px, px); fn(ctx, px, px); tex.needsUpdate = true; } };
}
// keep a billboard facing the camera (yaw only)
export function faceCam(mesh) { const p = new THREE.Vector3(); mesh.getWorldPosition(p); mesh.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }

// image-based light from a tiny procedural sky (top colour, horizon colour, bright strip)
export function envFrom(top = '#1a1e26', strip = [4, 4, 4.4], stripY = 8) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(); s.background = new THREE.Color(top);
  const l = new THREE.Mesh(new THREE.PlaneGeometry(10, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(...strip), side: THREE.DoubleSide })); l.position.set(0, stripY, 0); l.rotation.x = Math.PI / 2; s.add(l);
  const t = pm.fromScene(s, .04).texture; pm.dispose(); return t;
}
