// ===== №13: 3D world (three.js) — night city under Argus; rooftop where the seven stand =====
// Exposes window.W3 = { render(t, cam, P), project(x,y,z), canvas, screenTex }.
// Units: metres. Roof top at y=0, capsule at origin, the default camera looks toward -z (the skyline).
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const RS = +(Q.get('rs') || .8);               // 3D render scale (background is softened by DOF anyway)
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setPixelRatio(1); renderer.setSize(Math.round(W * RS), Math.round(H * RS), false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, .1, 4000);
const fog = new THREE.FogExp2(0x8090a8, .0042); scene.fog = fog;

// ---------- helpers ----------
const rnd = (() => { let a = 12345; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
const C = h => new THREE.Color(h);
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g: c.getContext('2d'), t }; }
function noiseTex(size, fn) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), id = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = fn(x / size, y / size), i = (y * size + x) * 4; id.data[i] = v[0]; id.data[i + 1] = v[1]; id.data[i + 2] = v[2]; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y) => { let s = 0, a = .5, f = 1; for (let k = 0; k < 5; k++) { s += a * vn(x * f, y * f); f *= 2.03; a *= .5; } return s; };

// ---------- sky dome ----------
const skyU = { top: { value: C('#3a4a66') }, hor: { value: C('#9aa8bc') }, sunDir: { value: new THREE.Vector3(0, .2, -1).normalize() }, sunCol: { value: C('#ffd8a0') },
  sunK: { value: .3 }, cloud: { value: .9 }, cloudCol: { value: C('#5a6680') }, cloudLit: { value: C('#c8d0e0') }, open: { value: 0 }, time: { value: 0 }, red: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w; }`,
  fragmentShader: `uniform vec3 top,hor,sunDir,sunCol,cloudCol,cloudLit; uniform float sunK,cloud,open,time,red; varying vec3 vD;
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float s=0.,a=.5; for(int k=0;k<6;k++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
  void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.);
    vec3 col = mix(hor, top, pow(smoothstep(-.02,.75,y),.7));
    float sd = max(dot(d, sunDir), 0.); col += sunCol * (pow(sd, 8.) * .55 + pow(sd, 120.) * 2.5 + pow(sd, 2.) * .12) * sunK;
    vec2 uv = d.xz / (y + .12) * .9 + vec2(time * .012, time * .004);
    float c = fbm(uv * 1.3) * .75 + fbm(uv * 4.1 + 3.) * .35;
    float hole = smoothstep(open * 1.25 - .35, open * 1.25 + .05, length(d.xz / (y + .35)) * .55 + (fbm(uv * 2.) - .5) * .5);
    float cov = cloud * mix(1., hole, step(.001, open));
    float cl = smoothstep(.62 - cov * .55, .95 - cov * .45, c) * smoothstep(-.05, .12, d.y);
    vec3 cc = mix(cloudCol, cloudLit, smoothstep(.4, 1., c) * .6 + pow(sd, 4.) * .6 * sunK);
    col = mix(col, cc, cl * .96);
    col = mix(col, vec3(.55,.05,.06) * (.6 + .4 * c), red * .75 * (.5 + .5 * smoothstep(.0,.4,y)));
    gl_FragColor = vec4(col, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }));
sky.renderOrder = -1; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x9aaac8, 0x2a3040, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b8, 1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 160 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun); scene.add(sun.target);
const coreLight = new THREE.PointLight(0xffc060, 0, 14, 1.6); coreLight.position.set(0, 1.6, 0); scene.add(coreLight);
const boomLight = new THREE.PointLight(0xff7a30, 0, 0, 0); scene.add(boomLight);
const fillLight = new THREE.PointLight(0x6080ff, 0, 18, 1.4); fillLight.position.set(0, 3, 4); scene.add(fillLight);

// ---------- materials ----------
const concreteMap = noiseTex(256, (u, v) => { const n = fbm(u * 10, v * 10), s = fbm(u * 40 + 5, v * 40) * .35, k = Math.round((.55 + n * .4 + s * .2 - .2) * 150); return [k, k + 3, k + 8]; });
concreteMap.repeat.set(6, 6); concreteMap.colorSpace = THREE.SRGBColorSpace;
const wetMap = noiseTex(256, (u, v) => { const n = fbm(u * 6 + 2, v * 6), k = Math.round((n > .52 ? .12 : .72 - (n - .3) * .8) * 255); return [k, k, k]; }); wetMap.repeat.set(3, 3);
const roofMat = new THREE.MeshStandardMaterial({ color: 0x8a8f99, map: concreteMap, roughness: .7, roughnessMap: wetMap, metalness: .05 });
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: .35, metalness: .8 });
const midMetal = new THREE.MeshStandardMaterial({ color: 0x6a707c, roughness: .45, metalness: .7 });
const paint = new THREE.MeshStandardMaterial({ color: 0xa8adb6, roughness: .6, metalness: .2 });
const rust = new THREE.MeshStandardMaterial({ color: 0x5c4a3e, roughness: .8, metalness: .3 });
const cableMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: .4, metalness: .2 });
const emitMat = (c, k = 2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: C(c), emissiveIntensity: k });

// ---------- roof ----------
const ROOF = { x0: -13, x1: 13, z0: -11, z1: 13 };
const roofW = ROOF.x1 - ROOF.x0, roofD = ROOF.z1 - ROOF.z0, rcx = (ROOF.x0 + ROOF.x1) / 2, rcz = (ROOF.z0 + ROOF.z1) / 2;
const roof = new THREE.Mesh(new THREE.BoxGeometry(roofW, 1, roofD), roofMat); roof.position.set(rcx, -.5, rcz); roof.receiveShadow = true; scene.add(roof);
// the building itself under the roof (seen in aerial shots)
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5b616c, roughness: .8 });
const body = new THREE.Mesh(new THREE.BoxGeometry(roofW, 90, roofD), bodyMat); body.position.set(rcx, -46, rcz); scene.add(body);
// parapet + metal coping
function parapet(x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), g = new THREE.BoxGeometry(L, 1.05, .32), m = new THREE.Mesh(g, roofMat); m.position.set((x0 + x1) / 2, .52, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.castShadow = m.receiveShadow = true; scene.add(m);
  const cp = new THREE.Mesh(new THREE.BoxGeometry(L + .1, .08, .44), midMetal); cp.position.set(m.position.x, 1.09, m.position.z); cp.rotation.y = m.rotation.y; scene.add(cp);
}
parapet(ROOF.x0, ROOF.z0, ROOF.x1, ROOF.z0); parapet(ROOF.x0, ROOF.z1, ROOF.x1, ROOF.z1); parapet(ROOF.x0, ROOF.z0, ROOF.x0, ROOF.z1); parapet(ROOF.x1, ROOF.z0, ROOF.x1, ROOF.z1);
// rooftop clutter: HVAC units, water tank, access hut, antenna, pipes, vents, cable trays
function box(w, h, d, x, y, z, m = paint, ry = 0) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; scene.add(b); return b; }
function cyl(r, h, x, y, z, m = paint, seg = 24, r2 = r) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), m); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; }
// HVAC row (back-left)
for (let i = 0; i < 3; i++) { const x = -10.6 + i * 2.5, z = -8.6; box(2.1, 1.5, 1.6, x, 0, z, paint); cyl(.62, .08, x, 1.5, z, darkMetal); for (let k = 0; k < 5; k++) box(1.9, .05, .04, x, .3 + k * .22, z + .81, darkMetal); }
// water tank on legs (back-right)
for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.16, 3, .16, 9 + dx * 1.1, 0, -7.5 + dz * 1.1, rust);
cyl(1.75, 3.2, 9, 3, -7.5, rust, 32); cyl(1.85, .9, 9, 6.2, -7.5, rust, 32, 1.2); for (let k = 0; k < 4; k++) cyl(1.78, .08, 9, 3.3 + k * .8, -7.5, darkMetal, 32);
// access hut (front-right)
const hut = box(3.4, 2.8, 3, 10.4, 0, 9.6, paint); box(3.6, .15, 3.2, 10.4, 2.8, 9.6, darkMetal); box(1, 2.1, .06, 9.4, 0, 8.08, midMetal);
const hutLamp = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), emitMat('#ffd9a0', 6)); hutLamp.position.set(9.4, 2.35, 8.0); scene.add(hutLamp);
// antenna mast (back-left corner) with blinking light
cyl(.07, 11, -11.6, 0, -9.7, midMetal, 8); for (let k = 0; k < 5; k++) box(.9 - k * .12, .04, .04, -11.6, 2 + k * 2, -9.7, midMetal);
const beacon = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8), emitMat('#ff2a20', 0)); beacon.position.set(-11.6, 11.1, -9.7); scene.add(beacon);
// pipes along the left parapet
for (const y of [.25, .55]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 18, 10), midMetal); p.rotation.x = Math.PI / 2; p.position.set(-12.4, y, 1); p.castShadow = true; scene.add(p); }
// vents
for (const [x, z] of [[-5, 8], [5.5, -9.2], [-7.5, 3.5], [6.5, 4.8]]) { cyl(.22, .7, x, 0, z, midMetal, 12); cyl(.36, .18, x, .7, z, darkMetal, 12); }
// skylight boxes
box(2.2, .5, 1.4, -6.5, 0, -2.6, paint); const sl = box(2, .04, 1.2, -6.5, .5, -2.6, new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: .05, metalness: .9 }));

// ---------- capsule (Grok's pod) & ICU equipment ----------
const CAP = { r: 1.0, y0: .5, y1: 2.95 };
const capsule = new THREE.Group(); scene.add(capsule);
const cbase = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, .5, 48), darkMetal); cbase.position.y = .25; cbase.castShadow = cbase.receiveShadow = true; capsule.add(cbase);
const cstep = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.75, .12, 48), midMetal); cstep.position.y = .06; cstep.receiveShadow = true; capsule.add(cstep);
const ringMat = emitMat('#7fb0ff', 2.2), ringMat2 = emitMat('#7fb0ff', 2.2);
const cring = new THREE.Mesh(new THREE.TorusGeometry(1.36, .035, 8, 64), ringMat); cring.rotation.x = Math.PI / 2; cring.position.y = .42; capsule.add(cring);
const ccap = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.25, .38, 48), darkMetal); ccap.position.y = CAP.y1 + .19; ccap.castShadow = true; capsule.add(ccap);
const ccap2 = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.0, .3, 48), midMetal); ccap2.position.y = CAP.y1 + .5; ccap2.castShadow = true; capsule.add(ccap2);
const cring2 = new THREE.Mesh(new THREE.TorusGeometry(1.14, .03, 8, 64), ringMat2); cring2.rotation.x = Math.PI / 2; cring2.position.y = CAP.y1 + .03; capsule.add(cring2);
// glass rails (thin metal posts holding the glass)
for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .26, p = new THREE.Mesh(new THREE.BoxGeometry(.06, CAP.y1 - CAP.y0, .06), darkMetal); p.position.set(Math.sin(a) * 1.03, (CAP.y0 + CAP.y1) / 2, Math.cos(a) * 1.03); p.rotation.y = a; p.castShadow = true; capsule.add(p); }
// monitors (left & right), on stands, facing the front
const ecg = canvasTex(512, 320), holo = canvasTex(512, 320);
function monitor(x, z, ry, tex) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.35, 10), midMetal); st.position.y = .68; st.castShadow = true; g.add(st);
  const ft = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, .06, 20), darkMetal); ft.position.y = .03; g.add(ft);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(1.16, .78, .09), darkMetal); fr.position.y = 1.62; fr.rotation.x = -.12; fr.castShadow = true; g.add(fr);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.06, .68), new THREE.MeshBasicMaterial({ map: tex.t, toneMapped: false })); sc.position.set(0, 1.62, .048); sc.rotation.x = -.12; g.add(sc);
  // rack box under the screen
  const rk = new THREE.Mesh(new THREE.BoxGeometry(.7, .9, .5), darkMetal); rk.position.set(0, .45, -.18); rk.castShadow = true; g.add(rk);
  for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, .01), emitMat(k % 2 ? '#3dff9a' : '#7fb0ff', 3)); l.position.set(-.24 + k * .08, .78, .07); g.add(l); }
  return g;
}
const monL = monitor(-2.35, -.6, .55, ecg), monR = monitor(2.35, -.6, -.55, holo); monL.visible = monR.visible = false;
// cables from racks to the pod, lying on the roof
function cable(pts, r = .045) { return; const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 64, r, 8), cableMat); m.castShadow = true; scene.add(m); }
cable([[-2.2, .3, -.9], [-1.9, .04, -.6], [-1.5, .04, -.4], [-1.25, .2, -.2]]); cable([[-2.3, .2, -.8], [-2.0, .03, -.2], [-1.6, .03, .3], [-1.3, .15, .35]], .035);
cable([[2.2, .3, -.9], [1.9, .04, -.6], [1.5, .04, -.4], [1.25, .2, -.2]]); cable([[2.3, .2, -.8], [2.1, .03, -1.6], [1.0, .03, -1.9], [.4, .2, -1.3]], .035);
cable([[-2.4, .1, -.9], [-3.5, .03, -2.5], [-6, .03, -3], [-10, .03, -8]], .05);

// puddles (mirror-like patches)
const puddleMat = new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: .04, metalness: .9, transparent: true, opacity: .9 });
for (const [x, z, sx, sz] of [[-3.8, 4.2, 2.4, 1.3], [2.8, 6.2, 1.8, 1], [-1, 7.8, 3, 1.4], [5, 1.8, 1.4, .9], [-6.5, 6.5, 1.6, 1.1], [4.4, -3.6, 2, 1.1]]) {
  const p = new THREE.Mesh(new THREE.CircleGeometry(1, 40), puddleMat); p.scale.set(sx, sz, 1); p.rotation.x = -Math.PI / 2; p.position.set(x, .006, z); p.receiveShadow = true; scene.add(p);
}

// ---------- city (instanced buildings with procedural windows) ----------
const winU = { lit: { value: .55 }, warm: { value: .8 }, darkR: { value: 99999 }, redK: { value: 0 }, winK: { value: 1.6 }, time: { value: 0 } };
function cityMaterial(baseCol) {
  const m = new THREE.MeshStandardMaterial({ color: baseCol, roughness: .75, metalness: .15 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, winU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying float vSeed;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      vec4 wp4 = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp4 = instanceMatrix * wp4; vSeed = fract(sin(instanceMatrix[3].x * 12.9898 + instanceMatrix[3].z * 78.233) * 43758.5453);
        vWN = normalize(mat3(instanceMatrix) * objectNormal);
      #else
        vSeed = .5; vWN = objectNormal;
      #endif
      vWP = (modelMatrix * wp4).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float lit, warm, darkR, redK, winK, time; varying vec3 vWP; varying vec3 vWN; varying float vSeed;
      float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        vec3 an = abs(vWN); float isSide = step(an.y, .5);
        vec2 q = an.x > an.z ? vec2(vWP.z, vWP.y) : vec2(vWP.x, vWP.y);
        vec2 cell = vec2(2.4 + vSeed * 1.8, 3.1 + fract(vSeed * 7.3) * .9); vec2 id = floor(q / cell); vec2 f = fract(q / cell);
        float win = step(.18, f.x) * step(f.x, .82) * step(.22, f.y) * step(f.y, .8);
        float r = hh(id + vSeed * 91.);
        float on = step(1. - lit * (.35 + 1.3 * fract(vSeed * 13.7)), r) * isSide;
        float dist = length(vWP.xz);
        on *= step(dist, darkR);
        vec3 wc = mix(vec3(.55, .72, 1.), vec3(1., .78, .45), step(.35, hh(id * 1.7 + 3.)) * warm);
        wc *= .55 + .9 * hh(id + 7.);
        totalEmissiveRadiance += win * on * wc * winK;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .35 + vec3(.03,.04,.06), win * isSide);
        // red screen glow on the dark city (teaser)
        totalEmissiveRadiance += win * isSide * redK * vec3(1., .06, .04) * step(.7, hh(id + 13.)) * (.6 + .4 * sin(time * 9. + r * 30.));
      }`);
  };
  return m;
}
const cityMats = [cityMaterial(0x6d7480), cityMaterial(0x857c72), cityMaterial(0x5a6270)];
const bgeo = new THREE.BoxGeometry(1, 1, 1); bgeo.translate(0, .5, 0);
const BASE_Y = -92;
{
  const per = [[], [], []]; const o = new THREE.Object3D();
  for (let i = 0; i < 1400; i++) {
    const a = rnd() * Math.PI * 2, r = 38 + Math.pow(rnd(), .8) * 900; const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Math.abs(x) < 30 && Math.abs(z) < 30) continue;
    const near = r < 110; let h = near ? 30 + rnd() * 75 : 45 + Math.pow(rnd(), 2.2) * 210;
    if (rnd() < .06 && r > 150) h += 120;                 // towers
    const w = 14 + rnd() * 22, d = 14 + rnd() * 22;
    o.position.set(x, BASE_Y, z); o.rotation.y = Math.round(rnd() * 3) * .02; o.scale.set(w, h, d); o.updateMatrix();
    per[i % 3].push(o.matrix.clone());
    if (h > 120 && rnd() < .5) { o.position.set(x, BASE_Y + h, z); o.scale.set(w * .6, 8 + rnd() * 18, d * .6); o.updateMatrix(); per[(i + 1) % 3].push(o.matrix.clone()); }
  }
  per.forEach((list, k) => { const im = new THREE.InstancedMesh(bgeo, cityMats[k], list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = false; im.receiveShadow = false; scene.add(im); });
  const street = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: .9 })); street.rotation.x = -Math.PI / 2; street.position.y = BASE_Y; scene.add(street);
}
// a couple of hero towers close to the roof with spires and red aviation lights
const aviation = [];
for (const [x, z, w, h] of [[-70, -95, 26, 175], [85, -140, 30, 230], [-160, -260, 34, 300], [30, -320, 40, 260]]) {
  const t = new THREE.Mesh(bgeo, cityMats[aviation.length % 3]); t.scale.set(w, h, w * .9); t.position.set(x, BASE_Y, z); scene.add(t);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.4, 1.2, 28, 8), midMetal); sp.position.set(x, BASE_Y + h + 14, z); scene.add(sp);
  const l = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), emitMat('#ff2a20', 0)); l.position.set(x, BASE_Y + h + 29, z); scene.add(l); aviation.push(l);
}
// big screens on building faces (one shared canvas texture)
const screenTex = canvasTex(512, 288);
const screens = [];
for (const [x, y, z, w, ry] of [[-58, -20, -82, 34, .35], [70, -5, -126, 40, -.3], [-140, 40, -244, 60, .25], [22, 30, -300, 70, 0], [140, 10, -200, 52, -.5], [-95, -35, 60, 30, 2.4]]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .5625), new THREE.MeshBasicMaterial({ map: screenTex.t, toneMapped: false, fog: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); screens.push(m);
}

// ---------- environment for reflections (two moods, swapped on the revival flash) ----------
const pmrem = new THREE.PMREMGenerator(renderer);
function envFor(top, hor, sunCol, sunK, cloud) {
  const s2 = new THREE.Scene(); const u = THREE.UniformsUtils.clone(skyU); u.top.value = C(top); u.hor.value = C(hor); u.sunCol.value = C(sunCol); u.sunK.value = sunK; u.cloud.value = cloud;
  const m = sky.material.clone(); m.uniforms = u; s2.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), m)); return pmrem.fromScene(s2, .02).texture;
}
const ENV = { dawn: envFor('#2c3a55', '#8a99b2', '#ffd0a0', .2, .95), gold: envFor('#4f7fd0', '#ffd0a0', '#fff0c0', 1.2, .3), red: envFor('#120608', '#3a0c10', '#ff3020', .3, .9) };
scene.environment = ENV.dawn;

// ---------- per-frame ----------
const _v = new THREE.Vector3();
function project(x, y, z) { _v.set(x, y, z).project(camera); const vz = _v.z; const p = new THREE.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse); return { x: (_v.x * .5 + .5) * W, y: (-_v.y * .5 + .5) * H, d: -p.z, ok: vz < 1 && -p.z > .05 }; }
function pxPerMetre(d) { return H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d); }
// P: mood params (see main.js MOOD)
function render(t, cam, P) {
  camera.fov = cam.fov; camera.position.set(cam.x, cam.y, cam.z); camera.up.set(Math.sin(cam.roll || 0), Math.cos(cam.roll || 0), 0);
  camera.lookAt(cam.tx, cam.ty, cam.tz); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  skyU.top.value.set(P.skyTop); skyU.hor.value.set(P.skyHor); skyU.sunCol.value.set(P.sunCol); skyU.sunK.value = P.sunK; skyU.cloud.value = P.cloud; skyU.open.value = P.open;
  skyU.cloudCol.value.set(P.cloudCol); skyU.cloudLit.value.set(P.cloudLit); skyU.time.value = t; skyU.red.value = P.red;
  skyU.sunDir.value.set(P.sunDir[0], P.sunDir[1], P.sunDir[2]).normalize();
  fog.color.set(P.fogCol); fog.density = P.fogD;
  hemi.color.set(P.hemiSky); hemi.groundColor.set(P.hemiGnd); hemi.intensity = P.hemiK;
  sun.color.set(P.sunLight); sun.intensity = P.sunLightK; sun.position.set(P.sunDir[0] * 60, Math.max(8, P.sunDir[1] * 60), P.sunDir[2] * 60); sun.target.position.set(0, 0, 0);
  coreLight.color.set(P.coreCol); coreLight.intensity = P.coreK; fillLight.color.set(P.fillCol); fillLight.intensity = P.fillK;
  ringMat.emissive.set(P.ringCol); ringMat.emissiveIntensity = P.ringK; ringMat2.emissive.set(P.ringCol); ringMat2.emissiveIntensity = P.ringK;
  winU.lit.value = P.lit; winU.warm.value = P.warm; winU.darkR.value = P.darkR; winU.redK.value = P.redScreens; winU.winK.value = P.winK; winU.time.value = t;
  roofMat.roughness = P.wet ? .85 : .9; roofMat.roughnessMap = P.wet > .5 ? wetMap : null; roofMat.envMapIntensity = P.envK; puddleMat.envMapIntensity = P.envK * 1.4; puddleMat.opacity = .25 + .65 * P.wet;
  scene.environment = ENV[P.env] || ENV.dawn;
  const bk = (Math.sin(t * 3.1) > .6 ? 1 : 0); beacon.material.emissiveIntensity = 8 * bk; for (const l of aviation) l.material.emissiveIntensity = 6 * (Math.sin(t * 2.4 + l.position.x) > .5 ? 1 : 0) * (1 - P.redScreens * 0);
  hutLamp.material.emissiveIntensity = 6 * P.lamps;
  if (P.drawEcg) P.drawEcg(ecg.g, 512, 320); ecg.t.needsUpdate = true;
  if (P.drawHolo) P.drawHolo(holo.g, 512, 320); holo.t.needsUpdate = true;
  if (P.drawScreen) P.drawScreen(screenTex.g, 512, 288); screenTex.t.needsUpdate = true;
  capsule.visible = P.capsule !== false; ccap.position.y = CAP.y1 + .19 + P.capLift; ccap2.position.y = CAP.y1 + .5 + P.capLift; cring2.position.y = CAP.y1 + .03 + P.capLift;
  boomLight.color.set(P.boomCol || '#ff7a30'); boomLight.intensity = P.boomK || 0; if (P.boomPos) boomLight.position.set(P.boomPos[0], P.boomPos[1], P.boomPos[2]);
  renderer.render(scene, camera);
  return renderer.domElement;
}
window.W3 = { render, project, pxPerMetre, canvas: renderer.domElement, CAP, ROOF, camera, RS };
window.W3READY = true;
