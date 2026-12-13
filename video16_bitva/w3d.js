// ===== №16: 3D sets (three.js) — warehouse gate street, Alisa's hangar with shells, VTOL dropship, Argus lab with the rocket =====
// window.W3 = { render(name, t, p) -> canvas, project(x,y,z) -> {x, y, ppm, z} in 1080x1920 screen space }
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildShell, SPECS, LOGO, logoP, runPose, idlePose, setPose } from './shells.js';

const W = 1080, H = 1920, RS = +(new URLSearchParams(location.search).get('rs') || .72);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(Math.round(W * RS), Math.round(H * RS), false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 3000);
const composer = new EffectComposer(renderer); const rp = new RenderPass(new THREE.Scene(), camera); composer.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * RS, H * RS), .7, .55, .85); composer.addPass(bloom); composer.addPass(new OutputPass());
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const R = (a, b) => a + (b - a) * rnd();
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, sm = t => (t = clamp(t), t * t * (3 - 2 * t));
function ctex(w, h, draw, srgb = true, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
const mesh = (geo, mat, par, p = [0, 0, 0], r = [0, 0, 0], sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = sh; par.add(m); return m; };
const RB = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 3, r);
const std = (o) => new THREE.MeshStandardMaterial(o);
const emi = (col, k = 4) => std({ color: '#000', emissive: col, emissiveIntensity: k });
// ---- shared textures ----
const asphalt = ctex(1024, 1024, (g, w, h) => { g.fillStyle = '#3a3634'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) { const v = 40 + R(-20, 25) | 0; g.fillStyle = `rgba(${v},${v - 2},${v - 4},${R(.1, .4)})`; g.fillRect(R(0, w), R(0, h), R(1, 4), R(1, 4)); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(10,8,8,${R(.4, .8)})`; g.lineWidth = R(1, 4); g.beginPath(); let x = R(0, w), y = R(0, h); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += R(-40, 40); y += R(-40, 40); g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 25; i++) { g.fillStyle = `rgba(0,0,0,${R(.2, .5)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(30, 120), R(20, 70), R(0, 3), 0, 7); g.fill(); } }, true, [10, 10]);
const concrete = ctex(512, 512, (g, w, h) => { g.fillStyle = '#5a5654'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = 70 + R(-30, 30) | 0; g.fillStyle = `rgba(${v},${v},${v - 3},${R(.08, .3)})`; g.beginPath(); g.arc(R(0, w), R(0, h), R(1, 10), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(20,16,14,.35)'; for (let i = 0; i < 30; i++) g.fillRect(R(0, w), R(0, h), R(2, 6), R(40, 200)); }, true, [3, 3]);
const windowsTex = ctex(512, 1024, (g, w, h) => { g.fillStyle = '#16120f'; g.fillRect(0, 0, w, h); for (let y = 20; y < h; y += 64) for (let x = 16; x < w; x += 52) { const q = R(0, 1);
  g.fillStyle = q < .12 ? '#ffae5a' : q < .2 ? '#a8401c' : q < .5 ? '#0c0908' : '#221a16'; g.fillRect(x, y, 30, 40); } }, true);
const winEmi = ctex(512, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); seed = 77; for (let y = 20; y < h; y += 64) for (let x = 16; x < w; x += 52) { const q = R(0, 1); if (q < .2) { g.fillStyle = q < .12 ? '#ff9a40' : '#7a2a10'; g.fillRect(x, y, 30, 40); } } }, true);
const flameTex = ctex(128, 256, (g, w, h) => { const gr = g.createRadialGradient(64, 200, 0, 64, 170, 120); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.25, 'rgba(255,170,60,.9)'); gr.addColorStop(.6, 'rgba(230,70,20,.45)'); gr.addColorStop(1, 'rgba(120,20,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(10, 250); g.quadraticCurveTo(20, 60, 64, 0); g.quadraticCurveTo(108, 60, 118, 250); g.fill(); }, true);
const smokeTex = ctex(256, 256, (g, w, h) => { for (let i = 0; i < 30; i++) { const x = 128 + R(-50, 50), y = 128 + R(-50, 50), r = R(30, 80), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }, true);
function skyDome(top, mid, hor) { return new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(hor) } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w; }',
  fragmentShader: `uniform vec3 a,b,c; varying vec3 vD; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){ float y = vD.y; vec3 col = y > .25 ? mix(b, a, smoothstep(.25,.8,y)) : mix(c, b, smoothstep(-.02,.25,y)); vec2 uv = vD.xz/(y+.2)*2.; float cl = n(uv)*.6+n(uv*2.3)*.4; col *= .65 + .5*cl; gl_FragColor = vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); }
// fire billboards (flickering sprites), smoke sprites
function fireSprite(par, pos, s) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, color: new THREE.Color(3, 2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  m.position.set(...pos); m.scale.set(s, s * 2, 1); m.userData = { s, ph: R(0, 10), base: pos[1] }; par.add(m); const l = new THREE.PointLight('#ff7a2a', 8 * s, 16 * s, 1.6); l.position.set(pos[0], pos[1] + s * .5, pos[2]); par.add(l); m.userData.light = l; return m; }
function smokeSprite(par, pos, s, col = '#2a2220') { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(col), depthWrite: false, transparent: true, opacity: .85 }));
  m.position.set(...pos); m.scale.set(s, s, 1); m.userData = { s, ph: R(0, 1), base: [...pos] }; par.add(m); return m; }
function animFX(list, t) { for (const m of list) { const u = m.userData;
  if (u.light !== undefined) { const f = .75 + .25 * Math.sin(t * 11 + u.ph) * Math.sin(t * 7.3 + u.ph * 2); m.scale.set(u.s * (.9 + .15 * f), u.s * 2 * (.85 + .3 * f), 1); m.position.y = u.base + u.s * .7; u.light.intensity = 8 * u.s * f; }
  else { const l = (t * .08 + u.ph) % 1; m.position.set(u.base[0] + l * 6, u.base[1] + l * 22, u.base[2]); m.scale.setScalar(u.s * (.6 + l * 1.8)); m.material.opacity = .8 * Math.sin(l * Math.PI); } } }
// burned car
function car(par, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const m = std({ color: '#14100e', roughness: .9, metalness: .3 });
  mesh(RB(4.2, 1.1, 1.9, .2), m, g, [0, .75, 0]); mesh(RB(2.4, .9, 1.7, .2), m, g, [-.2, 1.6, 0]); for (const [a, b] of [[-1.4, .9], [1.4, .9], [-1.4, -.9], [1.4, -.9]]) mesh(new THREE.CylinderGeometry(.42, .42, .3, 14), std({ color: '#080707' }), g, [a, .42, b], [Math.PI / 2, 0, 0]); return g; }
// Argus eye logo + mech spec
LOGO.argus_eye = ctex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 120); gr.addColorStop(0, 'rgba(255,80,40,1)'); gr.addColorStop(.5, 'rgba(255,20,10,.6)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff3a1e'; g.beginPath(); g.ellipse(128, 128, 90, 46, 0, 0, 7); g.fill(); g.fillStyle = '#120000'; g.beginPath(); g.ellipse(128, 128, 12, 42, 0, 0, 7); g.fill(); }, true);
SPECS.arg = { name: 'Argus', h: 3.2, bulk: 1.15, main: '#2a2c30', second: '#0c0d10', accent: '#5a1010', glow: '#ff2a1a', logo: 'argus_eye', logoK: 3, head: 'visor', shoulder: 'heavy', weapon: 'fists', back: 'reactor', pose: 'ready' };

const S = {};
// ================= ENTRY: street in front of the warehouse =================
function buildEntry() {
  const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2('#3a1a12', .018); sc.add(skyDome('#120607', '#4a1610', '#b8461a'));
  sc.add(new THREE.HemisphereLight('#ff9a6a', '#1a0c0a', .55));
  const moon = new THREE.DirectionalLight('#ffb48a', 1.4); moon.position.set(-30, 40, 20); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 150 }); sc.add(moon);
  const gnd = mesh(new THREE.PlaneGeometry(400, 400), std({ map: asphalt, roughness: .85, color: '#9a8a82' }), sc, [0, 0, 0], [-Math.PI / 2, 0, 0]); gnd.castShadow = false;
  // warehouse with an open gate at x=0, z=-22
  const ware = new THREE.Group(); ware.position.set(0, 0, -22); sc.add(ware);
  const wm = std({ map: concrete, color: '#8a8078', roughness: .9 }), dark = std({ color: '#0c0a09', roughness: .9 });
  mesh(new THREE.BoxGeometry(12, 14, 24), wm, ware, [-10, 7, -12]); mesh(new THREE.BoxGeometry(12, 14, 24), wm, ware, [10, 7, -12]); mesh(new THREE.BoxGeometry(8, 7, 24), wm, ware, [0, 10.5, -12]);
  mesh(new THREE.BoxGeometry(8, 7, 1), dark, ware, [0, 3.5, -23]); // inner back wall
  const inside = mesh(new THREE.PlaneGeometry(7.6, 6.8), std({ color: '#000', emissive: '#ff7a30', emissiveIntensity: .35 }), ware, [0, 3.45, -16]); inside.castShadow = false;
  const gl = new THREE.PointLight('#ffa050', 40, 30, 1.5); gl.position.set(0, 4, -4); ware.add(gl);
  mesh(new THREE.BoxGeometry(8.6, .5, .8), std({ color: '#222', metalness: .6, roughness: .4 }), ware, [0, 7.2, .2]);
  const sign = ctex(512, 128, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf5a'; g.font = '900 78px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СКЛАД 7', w / 2, h / 2 + 4); });
  mesh(new THREE.PlaneGeometry(5, 1.25), std({ map: sign, emissive: '#ffffff', emissiveMap: sign, emissiveIntensity: .6 }), ware, [0, 8.6, .61]);
  for (const x of [-4.4, 4.4]) mesh(new THREE.BoxGeometry(.5, 7, .5), std({ color: '#ffcf3a', roughness: .6 }), ware, [x, 3.5, .2]);
  // street buildings both sides
  const bm = std({ map: windowsTex, emissive: '#ffffff', emissiveMap: winEmi, emissiveIntensity: 1.2, roughness: .9 });
  seed = 3; for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, h = R(14, 40), w = R(10, 16), z = -60 + Math.floor(i / 2) * 14 + R(-2, 2); const b = mesh(new THREE.BoxGeometry(w, h, 12), bm, sc, [side * (24 + w / 2 + R(0, 6)), h / 2, z]); b.rotation.y = R(-.05, .05); }
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(R(14, 22), R(40, 90), 14), bm, sc, [R(-80, 80), 30, -120 - i * 20]);
  const fx = [];
  for (const [x, z, r] of [[-9, 6, .4], [11, 2, -.7], [-14, -6, 1.1], [7, 14, .2]]) { car(sc, x, z, r); fx.push(fireSprite(sc, [x, 1.4, z], 2.4)); fx.push(smokeSprite(sc, [x, 4, z], 6)); }
  for (const [x, z] of [[-30, -40], [28, -55], [-12, -90]]) { fx.push(fireSprite(sc, [x, 8, z], 7)); fx.push(smokeSprite(sc, [x, 14, z], 18, '#1a1412')); }
  // rubble
  const rm = std({ map: concrete, color: '#6a5e58', roughness: 1 }); seed = 9; for (let i = 0; i < 90; i++) { const s = R(.2, 1.4); const m = mesh(new THREE.DodecahedronGeometry(s, 0), rm, sc, [R(-20, 20), s * .4, R(-12, 30)], [R(0, 3), R(0, 3), R(0, 3)]); m.scale.y = R(.4, 1); }
  // Argus mechs coming from the left (for DeepSeek's laser)
  const mechs = []; for (let i = 0; i < 4; i++) { const s = buildShell('arg', 'ready'); s.root.position.set(-7 + i * 4.2, 0, 34 + i * 3.5); s.root.scale.setScalar(1.35); sc.add(s.root); mechs.push(s); }
  S.entry = { sc, fx, mechs, update(t, p) { animFX(fx, t);
    mechs.forEach((m, i) => { const dead = p.dead && p.dead[i] != null && t > p.dead[i]; m.root.visible = !dead;
      const walk = p.mechWalk ? (t - (p.mechT0 || 0)) * 2.6 : 0; m.root.position.z = 34 + i * 3.5 - walk; m.pose(runPose(t * .9 + i * .3, .55)); }); } };
}
// ================= HANGAR: Alisa's base with the new shells =================
function buildHangar() {
  const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2('#0a0814', .02); sc.background = new THREE.Color('#05040a');
  sc.add(new THREE.HemisphereLight('#6a5aa0', '#0a0810', .5));
  const fl = mesh(new THREE.PlaneGeometry(200, 200), std({ map: concrete, color: '#4a4650', roughness: .35, metalness: .3 }), sc, [0, 0, 0], [-Math.PI / 2, 0, 0]); fl.castShadow = false;
  mesh(new THREE.BoxGeometry(80, 30, 1), std({ map: concrete, color: '#2a2630', roughness: .9 }), sc, [0, 15, -9]);
  for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(.8, 30, .8), std({ color: '#141218', metalness: .6, roughness: .5 }), sc, [-32 + i * 8, 15, -8]);
  const ids = ['gpt', 'grok', 'cl', 'gem', 'ds'], cols = ['#19c37d', '#ffb35c', '#ff9b62', '#7cc4ff', '#5b7bff'], shells = [], rings = [];
  ids.forEach((id, i) => { const x = (i - 2) * 7.5;
    const s = buildShell(id); s.root.position.set(x, .6, -3); sc.add(s.root); s.pose(idlePose(0)); shells.push(s);
    mesh(new THREE.CylinderGeometry(2.4, 2.6, .6, 40), std({ color: '#1a1820', metalness: .7, roughness: .35 }), sc, [x, .3, -3]);
    const ring = mesh(new THREE.TorusGeometry(2.5, .06, 8, 64), emi(cols[i], 6), sc, [x, .62, -3], [Math.PI / 2, 0, 0], false); rings.push(ring);
    const sp = new THREE.SpotLight('#ffe8d0', 140, 30, .42, .55, 1.4); sp.position.set(x, 14, 2); sp.target.position.set(x, 1.5, -3); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sc.add(sp, sp.target);
    const cl = new THREE.PointLight(cols[i], 14, 8, 2); cl.position.set(x, 2, -1); sc.add(cl);
    for (const dx of [-.8, .8]) { const curve = new THREE.CatmullRomCurve3([V3(x + dx * 3, 16, -6), V3(x + dx * 1.6, 9, -5), V3(x + dx * .5, 4.2, -3.6)]); mesh(new THREE.TubeGeometry(curve, 20, .09, 8), std({ color: '#111', roughness: .6 }), sc); }
  });
  // volumetric beams (cheap cones)
  const beams = ids.map((_, i) => { const m = mesh(new THREE.ConeGeometry(4.2, 14, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#c8c0ff', transparent: true, opacity: .025, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), sc, [(i - 2) * 7.5, 7, -2.6], [0, 0, 0], false); return m; });
  S.hangar = { sc, shells, rings, update(t, p) { shells.forEach((s, i) => { s.pose(idlePose(t + i)); s.root.rotation.y = Math.sin(t * .3 + i) * .05; });
    rings.forEach((r, i) => { r.material.emissiveIntensity = 3 + 4 * (.5 + .5 * Math.sin(t * 3 + i)); }); } };
}
// ================= DROPSHIP: VTOL transport over the burning street =================
function buildPlane() {
  const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2('#2a120c', .016); sc.add(skyDome('#0c0506', '#3a120c', '#a03a14'));
  sc.add(new THREE.HemisphereLight('#ff9a70', '#120808', .5));
  const key = new THREE.DirectionalLight('#ffc0a0', 1.2); key.position.set(20, 40, 30); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 160 }); sc.add(key);
  const gnd = mesh(new THREE.PlaneGeometry(400, 400), std({ map: asphalt, roughness: .85, color: '#9a8a82' }), sc, [0, 0, 0], [-Math.PI / 2, 0, 0]); gnd.castShadow = false;
  const bm = std({ map: windowsTex, emissive: '#ffffff', emissiveMap: winEmi, emissiveIntensity: 1.2, roughness: .9 });
  seed = 21; for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, h = R(16, 50), w = R(10, 16); mesh(new THREE.BoxGeometry(w, h, 14), bm, sc, [side * (26 + w / 2), h / 2, -70 + Math.floor(i / 2) * 15]); }
  const fx = []; for (const [x, z, s] of [[-14, -10, 3], [16, 4, 2.6], [-20, -40, 6], [24, -60, 7]]) { car(sc, x, z, R(0, 3)); fx.push(fireSprite(sc, [x, 1.5, z], s)); fx.push(smokeSprite(sc, [x, 5, z], s * 3)); }
  // the ship (nose = -z). body length 22
  const ship = new THREE.Group(); sc.add(ship);
  const hull = std({ color: '#5a6068', metalness: .6, roughness: .45, map: concrete }), hull2 = std({ color: '#15171a', metalness: .5, roughness: .5 }), al = std({ color: '#a24dff', emissive: '#a24dff', emissiveIntensity: 3 });
  const body = mesh(new THREE.CapsuleGeometry(3, 16, 8, 24), hull, ship, [0, 0, 0], [Math.PI / 2, 0, 0]); body.scale.set(1.15, 1, .95);
  mesh(new THREE.SphereGeometry(2.8, 24, 16), std({ color: '#0a0c10', metalness: .2, roughness: .05 }), ship, [0, 1.2, -10.2]).scale.set(.9, .55, .7);
  mesh(new THREE.BoxGeometry(30, .5, 4.5), hull, ship, [0, 2.6, -1]);
  for (const s of [-1, 1]) { const eng = new THREE.Group(); eng.position.set(s * 13, 2.6, -1); ship.add(eng); mesh(new THREE.CylinderGeometry(1.8, 1.6, 4, 24), hull2, eng, [0, 0, 0]);
    mesh(new THREE.CylinderGeometry(1.5, 1.5, .1, 24), std({ color: '#000', emissive: '#ffb060', emissiveIntensity: 6 }), eng, [0, -2.05, 0]);
    const jl = new THREE.PointLight('#ffa050', 60, 20, 1.6); jl.position.set(0, -4, 0); eng.add(jl); }
  mesh(new THREE.BoxGeometry(.5, 6, 4), hull, ship, [0, 5, 10]); mesh(new THREE.BoxGeometry(12, .4, 3), hull, ship, [0, 7.6, 10.5]);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.2, .2, 18), al, ship, [s * 3.3, -.4, 0]);
  const logo = ctex(256, 256, (g, w, h) => { g.fillStyle = '#a24dff'; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 150px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('А', 128, 138); });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: logo, transparent: true }), ship, [s * 3.48, .8, -3], [0, s * Math.PI / 2, 0], false);
  // rear ramp, hinged at the bottom rear (z = 9.5, y = -2.3)
  const hinge = new THREE.Group(); hinge.position.set(0, -2.3, 9.2); ship.add(hinge);
  const ramp = mesh(new THREE.BoxGeometry(5.2, .3, 7), hull2, hinge, [0, 0, 3.5]);
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(5, .08, .15), std({ color: '#ffcf3a', roughness: .6 }), ramp, [0, .2, -3 + i * 1.1], [0, 0, 0], false);
  const bay = mesh(new THREE.PlaneGeometry(5, 4.4), std({ color: '#000', emissive: '#ffd0a0', emissiveIntensity: 2.2 }), ship, [0, -.1, 9.0], [0, 0, 0], false);
  const bayL = new THREE.PointLight('#ffd0a0', 50, 18, 1.6); bayL.position.set(0, 0, 11); ship.add(bayL);
  const search = new THREE.SpotLight('#fff4e0', 1500, 80, .25, .4, 1.2); search.position.set(0, -3, -8); search.castShadow = true; ship.add(search); ship.add(search.target); search.target.position.set(0, -30, -14);
  const cone = mesh(new THREE.ConeGeometry(7, 30, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: .06, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), ship, [0, -17, -10], [0, 0, 0], false);
  const dust = []; for (let i = 0; i < 5; i++) dust.push(smokeSprite(sc, [R(-14, 14), 1, R(-10, 4)], 7, '#5a4a40'));
  const fill = new THREE.DirectionalLight('#ffb08a', 1.6); fill.position.set(-12, 10, 60); sc.add(fill); const rim = new THREE.DirectionalLight('#9a7aff', 1.2); rim.position.set(30, 20, -40); sc.add(rim);
  S.plane = { sc, ship, hinge, fx, dust, update(t, p) { animFX(fx, t); animFX(dust, t * 3);
    ship.position.set(p.sx ?? 0, (p.sy ?? 6) + Math.sin(t * 1.7) * .25, p.sz ?? 0); ship.rotation.set(Math.sin(t * 1.3) * .02 + (p.pitch || 0), p.yaw ?? 0, Math.sin(t * 1.1) * .025);
    hinge.rotation.x = p.ramp ?? 0; } };
}
// ================= LAB: Argus factory with the rocket =================
function buildLab() {
  const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2('#0a0303', .012); sc.background = new THREE.Color('#030101');
  sc.add(new THREE.HemisphereLight('#ff5a4a', '#050202', .35));
  const fl = mesh(new THREE.PlaneGeometry(400, 400), std({ map: concrete, color: '#3a2a28', roughness: .3, metalness: .5 }), sc, [0, 0, 0], [-Math.PI / 2, 0, 0]); fl.castShadow = false;
  const grid = new THREE.GridHelper(400, 100, '#5a0a06', '#2a0503'); grid.position.y = .02; sc.add(grid);
  const wallm = std({ color: '#140a0a', metalness: .6, roughness: .5 });
  for (let i = 0; i < 16; i++) { if (i >= 3 && i <= 5) continue; const a = i / 16 * Math.PI * 2; mesh(new THREE.BoxGeometry(2, 90, 2), wallm, sc, [Math.cos(a) * 60, 45, -70 + Math.sin(a) * 60]); mesh(new THREE.BoxGeometry(.3, 80, .3), emi('#ff2010', 5), sc, [Math.cos(a) * 58.5, 45, -70 + Math.sin(a) * 58.5], [0, 0, 0], false); }
  for (let k = 0; k < 4; k++) mesh(new THREE.TorusGeometry(56, .6, 8, 96), wallm, sc, [0, 15 + k * 18, -70], [Math.PI / 2, 0, 0]);
  // rocket
  const rk = new THREE.Group(); rk.position.set(0, 0, -70); sc.add(rk);
  for (const [x, col] of [[-22, '#ff5a3a'], [22, '#ffd0a0']]) { const sp = new THREE.SpotLight(col, 3500, 140, .35, .5, 1.3); sp.position.set(x, 4, -40); sp.target.position.set(0, 38, -70); sc.add(sp, sp.target); }
  { const pl = new THREE.PointLight('#ff3a1a', 400, 60, 1.5); pl.position.set(0, 20, -55); sc.add(pl); }
  const body = std({ color: '#c8c4c0', metalness: .3, roughness: .4, map: concrete }), dark = std({ color: '#1a1414', metalness: .6, roughness: .4 });
  mesh(new THREE.CylinderGeometry(5, 5, 52, 48), body, rk, [0, 30, 0]); mesh(new THREE.ConeGeometry(5, 14, 48), body, rk, [0, 63, 0]);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const f = mesh(new THREE.BoxGeometry(.6, 10, 6), dark, rk, [Math.cos(a) * 6.5, 7, Math.sin(a) * 6.5], [0, -a, 0]); }
  for (const y of [12, 26, 46]) mesh(new THREE.CylinderGeometry(5.05, 5.05, 1.2, 48), dark, rk, [0, y, 0]);
  const tref = ctex(512, 512, (g, w, h) => { g.fillStyle = '#ffcf1a'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fill(); g.fillStyle = '#111';
    for (let i = 0; i < 3; i++) { const a0 = -Math.PI / 2 + i * Math.PI * 2 / 3 - Math.PI / 6; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 200, a0, a0 + Math.PI / 3); g.closePath(); g.fill(); }
    g.fillStyle = '#ffcf1a'; g.beginPath(); g.arc(256, 256, 52, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(256, 256, 36, 0, 7); g.fill(); });
  mesh(new THREE.CylinderGeometry(5.08, 5.08, 9, 48, 1, true, -.7, 1.4), std({ map: tref, transparent: true, roughness: .5, emissive: '#ffffff', emissiveMap: tref, emissiveIntensity: .06 }), rk, [0, 36, 0], [0, 0, 0], false);
  const eyeM = mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: LOGO.argus_eye, transparent: true, color: new THREE.Color(3, 3, 3), toneMapped: false }), rk, [0, 52, 5.1], [0, 0, 0], false);
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; const tw = new THREE.Group(); tw.position.set(s * 12, 0, 0); rk.add(tw);
    for (let y = 0; y < 60; y += 6) { mesh(new THREE.BoxGeometry(4, .4, 4), dark, tw, [0, y, 0]); for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) mesh(new THREE.BoxGeometry(.3, 6, .3), dark, tw, [dx, y + 3, dz]); mesh(new THREE.SphereGeometry(.3, 8, 6), emi('#ff2010', 8), tw, [s * -2, y + 5.6, 2], [0, 0, 0], false); }
    mesh(new THREE.BoxGeometry(6, .5, 1), dark, tw, [s * -4, 40, 0]); }
  const up = new THREE.SpotLight('#ff4020', 4000, 120, .5, .6, 1.2); up.position.set(0, 0, -50); up.target.position.set(0, 60, -70); sc.add(up, up.target);
  const up2 = new THREE.SpotLight('#ffe0c0', 2500, 140, .35, .5, 1.2); up2.position.set(30, 70, -30); up2.target.position.set(0, 30, -70); up2.castShadow = true; sc.add(up2, up2.target);
  // assembly line of mechs
  const mechs = []; for (let i = 0; i < 8; i++) { const s = buildShell('arg', 'ready'); const side = i % 2 ? 1 : -1; s.root.position.set(side * (14 + (i >> 1) * 0), 0, -20 - (i >> 1) * 9); s.root.rotation.y = side > 0 ? -Math.PI / 2 + .3 : Math.PI / 2 - .3; sc.add(s.root); s.pose(idlePose(i)); mechs.push(s);
    const arm = new THREE.Group(); arm.position.set(side * 18, 0, s.root.position.z); sc.add(arm); mesh(new THREE.CylinderGeometry(.5, .7, 7, 12), dark, arm, [0, 3.5, 0]); const a2 = mesh(new THREE.BoxGeometry(.6, .6, 5), dark, arm, [-side * 2, 7, 0], [0, Math.PI / 2, 0]); mesh(new THREE.SphereGeometry(.25, 8, 6), emi('#ffaa40', 10), arm, [-side * 4.4, 6.4, 0], [0, 0, 0], false); }
  const fx = []; for (let i = 0; i < 14; i++) fx.push(smokeSprite(sc, [R(-14, 14), 2, -60 + R(-10, 10)], 14, '#3a2a28'));
  S.lab = { sc, rk, fx, update(t, p) { animFX(fx, t * .6); eyeM.material.color.setScalar(2.5 + 1.2 * Math.sin(t * 2)); } };
}
// ================= API =================
function setCam(pos, look, fov = 40, roll = 0) { camera.fov = fov; camera.position.set(...pos); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(...look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
const tmp = new THREE.Vector3();
window.W3 = {
  canvas: renderer.domElement,
  render(name, t, p = {}) { const s = S[name]; s.update(t, p); setCam(p.cam, p.look, p.fov || 40, p.roll || 0); rp.scene = s.sc;
    bloom.strength = p.bloom ?? .7; renderer.toneMappingExposure = p.exposure ?? 1; composer.render(); return renderer.domElement; },
  project(x, y, z) { tmp.set(x, y, z).project(camera); const d = camera.position.distanceTo(V3(x, y, z)), ppm = H / (2 * Math.tan(camera.fov * Math.PI / 360) * d);
    return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, ppm, z: tmp.z, behind: tmp.z > 1 }; },
};
await Promise.all(logoP);
buildEntry(); buildHangar(); buildPlane(); buildLab();
// warm-up compile
for (const k in S) { setCam([0, 3, 20], [0, 3, 0]); rp.scene = S[k].sc; S[k].update(0, { cam: [0, 3, 20], look: [0, 3, 0], ramp: 0 }); renderer.compile(S[k].sc, camera); }
window.W3READY = true;
