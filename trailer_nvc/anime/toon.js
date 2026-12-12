// Anime look for 3D: hard 2-tone cel ramp (MeshToonMaterial + gradient map), screen-space inverted-hull outlines,
// flat emissive glows, 2D painted FX as camera-facing sprites whose canvases are redrawn every frame.
import * as THREE from 'three';

export const RAMP = (() => { const d = new Uint8Array([70, 70, 70, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
// 2 tones: shadow (70/255 of the light) and lit; ambient fills the shadow with a purple tint → anime shadow colour

export const OUTLINE = new THREE.ShaderMaterial({
  uniforms: { uPx: { value: 2.6 }, uRes: { value: new THREE.Vector2(1920, 1080) }, uCol: { value: new THREE.Color('#160d1c') } },
  vertexShader: `uniform float uPx; uniform vec2 uRes;
    void main(){ vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal); vec2 d = (projectionMatrix * vec4(n, 0.0)).xy; float l = length(d);
      if (l > 1e-5) c.xy += d / l * uPx * 2.0 / uRes * c.w; c.z += 0.0004 * c.w; gl_Position = c; }`,
  fragmentShader: `uniform vec3 uCol; void main(){ gl_FragColor = vec4(uCol, 1.0); }`,
  side: THREE.BackSide,
});

const cache = new Map();
function toonOf(m) {
  if (cache.has(m)) return cache.get(m);
  let n;
  const e = m.emissive ? m.emissive.clone().multiplyScalar(m.emissiveIntensity ?? 1) : null;
  if (m.isMeshBasicMaterial || m.isShaderMaterial || m.isSpriteMaterial || m.isMeshToonMaterial) n = m;
  else if (e && Math.max(e.r, e.g, e.b) > .8) n = new THREE.MeshBasicMaterial({ color: m.emissive.clone().offsetHSL(0, 0, .12) });   // glows = flat bright paint
  else n = new THREE.MeshToonMaterial({ color: m.color.clone(), map: m.map || null, gradientMap: RAMP, transparent: m.transparent, opacity: m.opacity });
  cache.set(m, n); return n;
}
// convert a whole object: toon materials + outline hull children
export function toonify(root, o = {}) {
  const list = []; root.traverse(x => { if (x.isMesh && !x.userData.outline) list.push(x); });
  for (const x of list) {
    const old = x.material; x.material = Array.isArray(old) ? old.map(toonOf) : toonOf(old);
    x.castShadow = o.shadow ?? true; x.receiveShadow = true;
    const glow = x.material.isMeshBasicMaterial, small = x.geometry.boundingSphere ? x.geometry.boundingSphere.radius : (x.geometry.computeBoundingSphere(), x.geometry.boundingSphere.radius);
    if (o.outline !== false && !x.material.transparent && !(glow && small < .05) && !x.isInstancedMesh) {
      const h = new THREE.Mesh(x.geometry, OUTLINE); h.userData.outline = true; h.castShadow = false; h.frustumCulled = x.frustumCulled; x.add(h);
    }
    if (x.isInstancedMesh && o.outline !== false) { const h = new THREE.InstancedMesh(x.geometry, OUTLINE, x.count); h.instanceMatrix = x.instanceMatrix; h.userData.outline = true; h.frustumCulled = false; x.parent.add(h); }
  }
  return root;
}

// ---- 2D painted FX in 3D: a sprite with its own canvas ----
export function fxSprite(px = 512, size = 4) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); sp.scale.set(size, size, 1);
  return { sp, g, tex, px, draw(fn) { g.clearRect(0, 0, px, px); fn(g, px); tex.needsUpdate = true; } };
}
const rr = n => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5; return s - Math.floor(s); };
// anime explosion, cel-painted: white core → yellow → orange → red rim; then purple smoke puffs; debris strokes. lt = seconds since detonation
export function drawBoom(g, px, lt, seed = 1, o = {}) {
  if (lt < 0) return; const c = px / 2, dur = o.dur || 1.4, k = Math.min(1, lt / dur);
  const grow = 1 - Math.pow(1 - Math.min(1, lt / .25), 3), R = px * .36 * (.35 + .65 * grow);
  const puff = (cx, cy, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); };
  const lobes = n => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + rr(seed + i) * .5; return [Math.cos(a), Math.sin(a) * .85 - .1, .5 + rr(seed * 3 + i) * .35]; });
  // smoke (after the fire)
  if (lt > .25) { const sk = Math.min(1, (lt - .25) / (dur - .25)), sr = R * (1 + sk * .7);
    g.globalAlpha = 1 - Math.max(0, (sk - .6) / .4);
    for (const [dx, dy, s] of lobes(9)) { puff(c + dx * sr * .7, c + dy * sr * .7 - sk * R * .6, sr * s * .62, '#3a2440'); }
    for (const [dx, dy, s] of lobes(9)) { puff(c + dx * sr * .62 - sr * .06, c + dy * sr * .62 - sk * R * .6 - sr * .08, sr * s * .5, '#5c3a5a'); }
    g.globalAlpha = 1; }
  // fire: 4 nested cel layers, shrinking & cooling
  const heat = Math.max(0, 1 - lt / (dur * .55));
  if (heat > 0) {
    const layers = [['#b8201a', 1.0], ['#f06a1c', .82], ['#ffc83a', .62], ['#fffbe8', .38]];
    layers.forEach(([col, s], li) => { if (li >= 2 && heat < .35 * li - .3) return;
      for (const [dx, dy, ls] of lobes(8)) puff(c + dx * R * s * .55, c + dy * R * s * .55 - (1 - heat) * R * .3, R * s * ls * .62 * (.7 + .3 * heat), col); });
    // ink rim on the outer fire
    g.strokeStyle = '#2a0c10'; g.lineWidth = px * .008;
  }
  // debris streaks
  if (lt < .6) { g.strokeStyle = '#1a0c10'; g.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = rr(seed * 7 + i) * Math.PI * 2, d0 = R * (.6 + lt * 3), d1 = d0 + px * .06; g.lineWidth = px * .012;
    g.beginPath(); g.moveTo(c + Math.cos(a) * d0, c + Math.sin(a) * d0 - lt * px * .1); g.lineTo(c + Math.cos(a) * d1, c + Math.sin(a) * d1 - lt * px * .1); g.stroke(); } }
  // first two frames: white star flash
  if (lt < .09) { g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? R * .3 : R * 1.15; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.fill(); }
}
// muzzle flash star
export function drawFlash(g, px, k, col = '#ffe070') {
  if (k <= 0) return; const c = px / 2; g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = (i % 2 ? .12 : (.3 + rr(i) * .2)) * px * k; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(c, c, px * .08 * k, 0, 7); g.fill();
}
// dust ring for landings
export function drawDust(g, px, lt) {
  if (lt < 0 || lt > 1.2) return; const c = px / 2, k = lt / 1.2, R = px * (.15 + .33 * (1 - Math.pow(1 - k, 2)));
  g.globalAlpha = 1 - k; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.fillStyle = i % 2 ? '#8a7a8a' : '#a8949c'; g.beginPath(); g.ellipse(c + Math.cos(a) * R, c + 60 + Math.sin(a) * R * .3, px * .07 * (1 - k * .5), px * .05, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
}
