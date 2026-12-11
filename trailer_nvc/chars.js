// «Протокол: Аргус» — character sheet: the seven combat shells (3–4 m) and their human partners, in the hangar.
// ?view=lineup (all seven under spotlights) | ?view=turn&char=gpt (front / side / back + partner)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), SUB = +(Q.get('sub') || 8), VIEW = Q.get('view') || 'lineup', CHAR = Q.get('char') || 'gpt';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const R = (a, b) => a + (b - a) * rnd();

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(new THREE.Color('#0b0e14'), .018);
scene.background = new THREE.Color('#05070a');

// ---------- procedural textures ----------
function canvasTex(w, h, draw, srgb = false, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const armourRough = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const v = 110 + R(-40, 40) | 0; g.fillStyle = `rgba(${v},${v},${v},${R(.05, .2)})`; const r = R(2, 14); g.beginPath(); g.arc(R(0, w), R(0, h), r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,200,200,.5)'; for (let i = 0; i < 260; i++) { g.lineWidth = R(.5, 1.6); g.beginPath(); const x = R(0, w), y = R(0, h), a = R(0, 6.3), l = R(8, 70); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
}, false, [2, 2]);
const armourBump = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { const v = 128 + R(-25, 25) | 0; g.fillStyle = `rgba(${v},${v},${v},.3)`; g.fillRect(R(0, w), R(0, h), R(2, 14), R(2, 14)); }
  g.strokeStyle = '#3a3a3a'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { const y = R(0, h); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); const x = R(0, w); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = '#b0b0b0'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(R(0, w), R(0, h), 4, 0, 7); g.fill(); }
}, false, [2, 2]);
const armourCol = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = R(-12, 12); g.fillStyle = `rgba(${216 + v | 0},${216 + v | 0},${216 + v | 0},.35)`; g.fillRect(R(0, w), R(0, h), R(1, 6), R(1, 6)); }
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${R(40, 70) | 0},${R(36, 60) | 0},${R(30, 50) | 0},${R(.04, .12)})`; g.beginPath(); g.arc(R(0, w), R(0, h), R(6, 30), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(30,24,18,.25)'; for (let i = 0; i < 30; i++) g.fillRect(R(0, w), R(0, h), R(2, 5), R(30, 140));
  g.strokeStyle = 'rgba(250,250,250,.5)'; for (let i = 0; i < 320; i++) { g.lineWidth = R(.5, 1.4); g.beginPath(); const x = R(0, w), y = R(0, h); g.moveTo(x, y); g.lineTo(x + R(-30, 30), y + R(-8, 8)); g.stroke(); }
}, true, [2, 2]);
const concrete = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#6a6a68'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14000; i++) { const v = 100 + R(-30, 30) | 0; g.fillStyle = `rgba(${v},${v},${v - 4},${R(.05, .18)})`; g.beginPath(); g.arc(R(0, w), R(0, h), R(1, 18), 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(20,18,16,${R(.05, .15)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(20, 120), R(10, 60), R(0, 3), 0, 7); g.fill(); }   // oil stains
  g.strokeStyle = 'rgba(30,30,30,.7)'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); }
}, true, [8, 8]);
const concreteR = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#909090'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(20,20,20,${R(.2, .6)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(5, 60), R(3, 30), R(0, 3), 0, 7); g.fill(); } }, false, [10, 10]);
const corrug = canvasTex(512, 512, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 40 + 26 * Math.sin(x / w * Math.PI * 2 * 16) | 0; g.fillStyle = `rgb(${v},${v + 2},${v + 6})`; g.fillRect(x, 0, 1, h); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,40,25,${R(.05, .2)})`; g.fillRect(R(0, w), R(0, h), R(2, 6), R(20, 120)); } }, true, [6, 2]);

// ---------- helpers ----------
function P(geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl) { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); if (scl) m.scale.set(...scl); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
const G = (parent, pos = [0, 0, 0], rot = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); parent.add(g); return g; };
const RB = (w, h, d, r = .05, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
const CY = (rt, rb, h, n = 32) => new THREE.CylinderGeometry(rt, rb, h, n, 1);
const SP = (r, a = 1) => new THREE.SphereGeometry(r, 32, 20, 0, Math.PI * 2, 0, Math.PI * a);
function plateShape(w, h, c) { const s = new THREE.Shape(); s.moveTo(-w / 2 + c, -h / 2); s.lineTo(w / 2 - c, -h / 2); s.lineTo(w / 2, -h / 2 + c); s.lineTo(w / 2, h / 2 - c); s.lineTo(w / 2 - c * 1.6, h / 2); s.lineTo(-w / 2 + c * 1.6, h / 2); s.lineTo(-w / 2, h / 2 - c); s.lineTo(-w / 2, -h / 2 + c); return s; }
const PLATE = (w, h, t, c = .08) => { const g = new THREE.ExtrudeGeometry(plateShape(w, h, c), { depth: t, bevelEnabled: true, bevelThickness: t * .35, bevelSize: Math.min(.025, t * .5), bevelSegments: 2, steps: 1 }); g.translate(0, 0, -t / 2); return g; };
function taper(geo, bot, top, zb = bot, zt = top) { geo.computeBoundingBox(); const bb = geo.boundingBox, p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y); p.setX(i, p.getX(i) * (bot + (top - bot) * t)); p.setZ(i, p.getZ(i) * (zb + (zt - zb) * t)); }
  geo.computeVertexNormals(); return geo; }
const TB = (w, h, d, bot, top, r = .06, zb, zt) => taper(RB(w, h, d, r, 3), bot, top, zb, zt);
function piston(M, parent, a, b, r = .035) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), mid = A.clone().add(B).multiplyScalar(.5);
  const g = new THREE.Group(); g.position.copy(mid); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(g);
  P(CY(r * 1.6, r * 1.6, L * .55, 16), M.joint, g, [0, L * .2, 0]); P(CY(r, r, L * .6, 16), M.piston, g, [0, -L * .2, 0]);
}
function cable(M, parent, pts, r = .025) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); P(new THREE.TubeGeometry(c, 24, r, 8), M.cable, parent); }
const texLoader = new THREE.TextureLoader();
const LOGO = {}; const logoP = ['chatgpt_white', 'grok_white', 'claude', 'gemini', 'deepseek', 'alisa', 'darkvision_eye'].map(n => new Promise(r => texLoader.load(`assets/logos/${n}.png`, t => { t.colorSpace = THREE.SRGBColorSpace; LOGO[n] = t; r(); })));

// ---------- the seven ----------
const SPECS = {
  gpt:  { name: 'ChatGPT', h: 3.6, bulk: 1.0, main: '#e9ecea', second: '#3b4644', accent: '#10a37f', glow: '#2ef2b0', logo: 'chatgpt_white', logoK: 2.4, head: 'round',  shoulder: 'pauldron', weapon: 'shieldArm', back: 'thrusters', pose: 'ready' },
  grok: { name: 'Grok',    h: 3.4, bulk: .9,  main: '#d9dce0', second: '#26282c', accent: '#c9973e', glow: '#ffb340', logo: 'grok_white',    logoK: 2.6, head: 'visor',  shoulder: 'sleek',    weapon: 'rifle',     back: 'fins',      pose: 'cocky' },
  cl:   { name: 'Claude',  h: 3.85, bulk: 1.18, main: '#efe4d6', second: '#5a3a2c', accent: '#d97757', glow: '#ffa070', logo: 'claude',     logoK: 1.6, head: 'dome',   shoulder: 'heavy',    weapon: 'towerShield', back: 'reactor', pose: 'guard' },
  gem:  { name: 'Gemini',  h: 3.3, bulk: .82, main: '#eef2fa', second: '#1d2a48', accent: '#4285f4', glow: '#7fb0ff', logo: 'gemini',      logoK: 1.6, head: 'angled', shoulder: 'sleek',    weapon: 'blades',    back: 'fins',      pose: 'agile' },
  ds:   { name: 'DeepSeek', h: 3.5, bulk: 1.28, main: '#3a52c8', second: '#141a33', accent: '#7f97ff', glow: '#9fb4ff', logo: 'deepseek',   logoK: 1.6, head: 'visor',  shoulder: 'ram',      weapon: 'fists',     back: 'reactor',   pose: 'wide' },
  al:   { name: 'Алиса',   h: 3.4, bulk: .95, main: '#2a1a40', second: '#120a1e', accent: '#8a3dff', glow: '#c77dff', logo: 'alisa',       logoK: 1.5, head: 'round',  shoulder: 'speaker',  weapon: 'none',      back: 'speakers',  pose: 'calm' },
  dv:   { name: 'Dark Vision', h: 3.6, bulk: .92, main: '#16141c', second: '#0a090d', accent: '#b36bff', glow: '#c08aff', logo: 'darkvision_eye', logoK: 1.5, head: 'hood', shoulder: 'cape', weapon: 'whip',   back: 'cape',      pose: 'cool' },
};
function mats(S) {
  const C = c => new THREE.Color(c);
  return {
    armour: new THREE.MeshStandardMaterial({ map: armourCol, color: C(S.main), metalness: 0, roughness: .5, roughnessMap: armourRough, bumpMap: armourBump, bumpScale: .6 }),
    second: new THREE.MeshStandardMaterial({ map: armourCol, color: C(S.second), metalness: .2, roughness: .55, roughnessMap: armourRough, bumpMap: armourBump, bumpScale: .4 }),
    accent: new THREE.MeshStandardMaterial({ map: armourCol, color: C(S.accent), metalness: .1, roughness: .45, roughnessMap: armourRough }),
    joint: new THREE.MeshStandardMaterial({ color: '#34373c', metalness: 1, roughness: .38, roughnessMap: armourRough }),
    piston: new THREE.MeshStandardMaterial({ color: '#d8d8dc', metalness: 1, roughness: .18 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#121212', roughness: .85 }),
    cable: new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: .6 }),
    glow: new THREE.MeshStandardMaterial({ color: '#000', emissive: C(S.glow), emissiveIntensity: 7 }),
    glowSoft: new THREE.MeshStandardMaterial({ color: '#000', emissive: C(S.glow), emissiveIntensity: 2.5 }),
    screen: new THREE.MeshPhysicalMaterial({ color: '#04060a', roughness: .1, clearcoat: 1, clearcoatRoughness: .05 }),
    logo: new THREE.MeshBasicMaterial({ map: LOGO[S.logo], transparent: true, color: new THREE.Color(S.logoK, S.logoK, S.logoK), toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }),
  };
}
const POSES = {
  ready: { shL: [.05, 0, .14], shR: [.1, 0, -.16], elL: -.5, elR: -.35, hipL: [0, 0, .05], hipR: [0, 0, -.06], kneeL: .1, kneeR: .06, head: [0, 0, 0], torso: [0, 0, 0] },
  cocky: { shL: [.0, 0, .1], shR: [.15, 0, -.2], elL: -.25, elR: -.9, hipL: [-.05, 0, .1], hipR: [.08, 0, -.04], kneeL: .2, kneeR: .02, head: [-.05, -.25, .08], torso: [0, .15, -.03] },
  guard: { shL: [-.25, 0, .25], shR: [.05, 0, -.12], elL: -1.1, elR: -.3, hipL: [0, 0, .1], hipR: [0, 0, -.1], kneeL: .12, kneeR: .12, head: [.08, 0, 0], torso: [.05, 0, 0] },
  agile: { shL: [.2, 0, .3], shR: [-.1, 0, -.35], elL: -.7, elR: -.6, hipL: [-.15, 0, .12], hipR: [.2, 0, -.1], kneeL: .35, kneeR: .25, head: [0, .2, 0], torso: [.08, -.2, 0] },
  wide:  { shL: [0, 0, .32], shR: [0, 0, -.32], elL: -.8, elR: -.8, hipL: [0, 0, .16], hipR: [0, 0, -.16], kneeL: .22, kneeR: .22, head: [.1, 0, 0], torso: [.1, 0, 0] },
  calm:  { shL: [.05, 0, .12], shR: [-.25, 0, -.18], elL: -.3, elR: -1.0, hipL: [0, 0, .04], hipR: [0, 0, -.04], kneeL: .05, kneeR: .12, head: [-.08, .15, -.06], torso: [0, 0, .02] },
  cool:  { shL: [0, 0, .08], shR: [.2, 0, -.08], elL: -.15, elR: -1.3, hipL: [0, 0, .06], hipR: [.05, 0, -.05], kneeL: .05, kneeR: .14, head: [.15, -.15, 0], torso: [0, -.1, 0] },
};

function buildShell(id) {
  const S = SPECS[id], M = mats(S), pz = POSES[S.pose], b = S.bulk;
  const root = new THREE.Group(); const rig = G(root); rig.scale.setScalar(S.h / 3.6);
  const glowLight = new THREE.PointLight(S.glow, 1.2, 3, 2); glowLight.position.set(0, 3.05, -.6); rig.add(glowLight);
  // pelvis
  const pelvis = G(rig, [0, 1.68, 0]);
  P(TB(.78 * b, .38, .58, .8, 1, .08), M.second, pelvis);
  P(PLATE(.36 * b, .38, .07), M.armour, pelvis, [0, -.14, -.31], [.18, 0, 0]);
  P(PLATE(.5 * b, .34, .07), M.armour, pelvis, [0, -.06, .31], [-.15, 0, 0]);
  for (const s of [-1, 1]) P(PLATE(.3, .46, .06), M.armour, pelvis, [s * .44 * b, -.16, 0], [0, s * 1.5, s * -.12]);
  P(RB(.5 * b, .05, .05, .02), M.accent, pelvis, [0, .14, -.3]);
  // legs
  for (const side of [-1, 1]) {
    const hp = side < 0 ? pz.hipL : pz.hipR, kn = side < 0 ? pz.kneeL : pz.kneeR;
    const hip = G(pelvis, [side * .34 * b, -.1, 0], [hp[0] + kn * .5, hp[1], hp[2]]);
    P(SP(.17), M.joint, hip);
    P(CY(.13, .11, .8, 20), M.joint, hip, [0, -.42, 0]);
    P(TB(.44 * b, .78, .2, .72, 1, .06), M.armour, hip, [0, -.4, -.16], [.04, 0, 0]);
    P(TB(.16, .7, .42, .8, 1, .04), M.second, hip, [side * .22 * b, -.42, 0]);
    P(TB(.42 * b, .66, .18, .7, 1, .05), M.armour, hip, [0, -.38, .16], [-.05, 0, 0]);
    P(RB(.025, .5, .025, .01), M.glow, hip, [side * .26 * b, -.42, -.1]);
    piston(M, hip, [side * -.08, -.12, .18], [side * -.07, -.78, .15]);
    const knee = G(hip, [0, -.86, 0], [kn, 0, 0]);
    P(SP(.15), M.joint, knee); P(PLATE(.3, .32, .1), M.accent, knee, [0, .03, -.16], [-.25, 0, 0]);
    P(TB(.46 * b, .9, .54, .62, 1, .1, .7, 1), M.armour, knee, [0, -.46, .02]);
    P(TB(.5 * b, .34, .4, .85, 1, .08), M.armour, knee, [0, -.22, .18], [.08, 0, 0]);
    P(TB(.3, .44, .1, .7, 1, .03), M.second, knee, [0, -.62, -.26], [-.05, 0, 0]);
    for (let k = 0; k < 3; k++) P(RB(.28, .015, .015, .005), M.glowSoft, knee, [0, -.3 - k * .07, .4]);
    piston(M, knee, [side * .18, -.1, .17], [side * .15, -.78, .12]);
    const ankle = G(knee, [0, -.92, 0], [-kn - (hp[0] + kn * .5), 0, 0]);
    P(SP(.12), M.joint, ankle);
    P(TB(.44 * b, .16, .78, 1, .85, .05), M.armour, ankle, [0, -.08, -.14]);
    P(TB(.38 * b, .1, .26, 1, .8, .03), M.second, ankle, [0, -.11, -.58], [.18, 0, 0]);
    P(RB(.46 * b, .045, .82, .015), M.rubber, ankle, [0, -.18, -.14]);
  }
  // waist + chest
  const waist = G(pelvis, [0, .2, 0], pz.torso);
  P(CY(.19 * b, .23 * b, .45, 24), M.joint, waist, [0, .2, .03]);
  for (let i = 0; i < 3; i++) P(TB(.52 * b - i * .02, .1, .38, 1, .95, .03), i % 2 ? M.armour : M.second, waist, [0, .06 + i * .12, -.08]);
  P(CY(.06, .06, .4, 16), M.glowSoft, waist, [0, .22, .25]);
  const chest = G(waist, [0, .44, 0], [-.04, 0, 0]);
  const cw = 1.42 * b;
  P(TB(cw, .86, .78, .66, 1, .12, .85, 1), M.armour, chest, [0, .42, 0]);
  P(TB(cw * 1.04, .24, .68, .95, .85, .08), M.second, chest, [0, .84, .03]);
  for (const s of [-1, 1]) {
    P(PLATE(.58 * b, .54, .1, .1), M.armour, chest, [s * .33 * b, .48, -.38], [-.12, s * -.22, s * .05]);
    P(RB(.022, .42, .022, .008), M.glow, chest, [s * .62 * b, .44, -.3]);
    P(PLATE(.36, .48, .08), M.second, chest, [s * .67 * b, .36, .06], [0, s * Math.PI / 2, 0]);
  }
  P(RB(.32 * b, .05, .05, .02), M.accent, chest, [0, .2, -.4]);
  const core = G(chest, [0, .34, -.43], [-.1, 0, 0]);
  P(new THREE.TorusGeometry(.1, .018, 12, 40), M.glow, core); P(CY(.15, .15, .03, 32), M.joint, core, [0, 0, .015], [Math.PI / 2, 0, 0]);
  // back
  const back = G(chest, [0, .44, .38]);
  if (S.back === 'thrusters') { P(TB(.9 * b, .7, .32, .8, 1, .08), M.second, back, [0, 0, .08]); for (const s of [-1, 1]) { P(CY(.1, .14, .42, 20), M.second, back, [s * .26, -.12, .26], [-.3, 0, 0]); P(CY(.08, .08, .02, 20), M.glow, back, [s * .26, -.34, .32], [-.3, 0, 0]); } }
  if (S.back === 'fins') { P(TB(.8 * b, .62, .3, .8, 1, .08), M.second, back, [0, 0, .06]); for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(.4, 0); f.lineTo(.1, .66); f.lineTo(0, .6); P(new THREE.ExtrudeGeometry(f, { depth: .035, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 1 }), M.accent, back, [s * .18, .15, .24], [-.35, s > 0 ? Math.PI / 2 - .25 : Math.PI / 2 + .25, 0], [1, 1, s]); } }
  if (S.back === 'reactor') { P(TB(1.0 * b, .72, .4, .8, 1, .1), M.second, back, [0, 0, .1]); P(CY(.16, .16, .1, 24), M.glow, back, [0, .02, .32], [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) P(RB(.7 * b, .02, .03, .01), M.joint, back, [0, -.26 + i * .13, .3]); }
  if (S.back === 'speakers') { P(TB(.86 * b, .66, .3, .8, 1, .08), M.second, back, [0, 0, .06]); for (const s of [-1, 1]) { P(CY(.2, .2, .1, 32), M.joint, back, [s * .24, .05, .24], [Math.PI / 2, 0, 0]); P(new THREE.TorusGeometry(.15, .015, 8, 40), M.glow, back, [s * .24, .05, .3]); P(SP(.08, .5), M.second, back, [s * .24, .05, .28], [-Math.PI / 2, 0, 0]); } }
  if (S.back === 'cape') { P(TB(.8 * b, .6, .28, .8, 1, .08), M.second, back, [0, 0, .04]); for (let i = -2; i <= 2; i++) P(TB(.26, 1.7, .04, 1, .7, .01), M.armour, back, [i * .2, -.85 - Math.abs(i) * .05, .2 + Math.abs(i) * .02], [.12, i * .12, i * -.04]); for (let i = -2; i <= 2; i++) P(RB(.012, 1.4, .012, .004), M.glowSoft, back, [i * .2, -.8, .23 + Math.abs(i) * .02], [.12, i * .12, i * -.04]); }
  // arms
  for (const side of [-1, 1]) {
    const shp = side < 0 ? pz.shL : pz.shR, elb = side < 0 ? pz.elL : pz.elR;
    const sh = G(chest, [side * .82 * b, .66, .04], [-shp[0], shp[1], shp[2]]);
    P(SP(.17), M.joint, sh);
    if (S.shoulder === 'pauldron' || S.shoulder === 'heavy') { const k = S.shoulder === 'heavy' ? 1.25 : 1; P(TB(.56 * k, .3 * k, .62 * k, 1, .72, .08, 1, .8), M.armour, sh, [side * .1, .12, 0], [0, 0, side * -.28]); for (let i = 0; i < 2; i++) P(TB((.5 - i * .06) * k, .1, (.56 - i * .05) * k, 1, .9, .03), i ? M.armour : M.accent, sh, [side * (.2 + i * .04) * k, -.06 - i * .09, 0], [0, 0, side * -(.55 + i * .12)]); }
    if (S.shoulder === 'sleek') { P(TB(.4, .22, .48, 1, .6, .06, 1, .7), M.armour, sh, [side * .08, .1, 0], [0, 0, side * -.35]); P(RB(.3, .025, .025, .01), M.accent, sh, [side * .1, .18, -.2], [0, 0, side * -.35]); }
    if (S.shoulder === 'ram') { P(TB(.64, .48, .7, 1, .8, .12), M.armour, sh, [side * .14, .1, 0], [0, 0, side * -.2]); P(RB(.5, .1, .72, .04), M.accent, sh, [side * .16, .36, 0], [0, 0, side * -.2]); P(TB(.3, .26, .3, 1, .5, .04), M.second, sh, [side * .44, .18, -.2], [0, 0, side * -.9]); }
    if (S.shoulder === 'speaker') { P(TB(.44, .26, .52, 1, .7, .07), M.armour, sh, [side * .08, .1, 0], [0, 0, side * -.3]); P(CY(.17, .17, .06, 32), M.joint, sh, [side * .26, .08, 0], [0, 0, side * (Math.PI / 2 - .3)]); P(new THREE.TorusGeometry(.13, .012, 8, 36), M.glow, sh, [side * .3, .1, 0], [0, side * Math.PI / 2, side * -.3]); }
    if (S.shoulder === 'cape') { P(TB(.46, .24, .56, 1, .6, .06, 1, .7), M.armour, sh, [side * .08, .1, 0], [0, 0, side * -.32]); P(TB(.4, .9, .05, 1, .7, .02), M.armour, sh, [side * .22, -.4, .1], [.05, 0, side * -.08]); }
    const up = G(sh, [side * .05, -.13, 0]);
    P(CY(.11, .1, .62, 20), M.joint, up, [0, -.32, 0]); P(TB(.28 * b, .46, .26, .85, 1, .06), M.armour, up, [side * .03, -.3, -.02]);
    piston(M, up, [side * -.09, -.05, .12], [side * -.08, -.58, .12], .025);
    const el = G(up, [0, -.68, 0], [-elb, 0, 0]);
    P(SP(.12), M.joint, el); P(PLATE(.2, .22, .06), M.armour, el, [0, 0, .13], [.25, 0, 0]);
    const big = S.weapon === 'fists' ? 1.35 : 1;
    P(TB(.38 * b * big, .76, .4 * big, .78, 1, .09), M.armour, el, [0, -.41, 0]);
    P(RB(.4 * b * big, .03, .42 * big, .01), M.accent, el, [0, -.3, 0]);
    P(RB(.018, .48, .018, .006), M.glow, el, [side * .18 * b * big, -.45, -.07]);
    const wr = G(el, [0, -.84, 0]);
    P(SP(.09), M.joint, wr); P(RB(.24 * big, .24 * big, .13 * big, .03), M.second, wr, [0, -.15, 0]);
    for (let f = 0; f < 4; f++) { let p = G(wr, [(f - 1.5) * .06 * big, -.27 * big, -.01], [.6, 0, 0]); for (let k = 0; k < 2; k++) { P(RB(.05 * big, .1 * big, .06 * big, .015), M.joint, p, [0, -.04, 0]); p = G(p, [0, -.08 * big, 0], [.7, 0, 0]); } }
    // weapons / gear
    if (S.weapon === 'shieldArm' && side < 0) { const sg = G(el, [side * .26, -.45, -.05], [0, 0, 0]); P(TB(.1, 1.0, .7, 1, .85, .04), M.armour, sg); P(RB(.11, .7, .05, .02), M.accent, sg, [0, 0, -.26]); P(RB(.115, .5, .015, .005), M.glow, sg, [0, 0, .2]); }
    if (S.weapon === 'towerShield' && side < 0) { const sg = G(el, [side * .1, -.5, -.42], [elb + shp[0], 0, 0]); P(TB(1.0, 1.9, .1, .85, 1, .05), M.armour, sg, [0, -.1, 0]); P(TB(.9, .14, .12, 1, 1, .02), M.accent, sg, [0, .5, -.02]); P(TB(.1, 1.5, .12, 1, 1, .02), M.accent, sg, [0, -.1, -.02]); P(RB(.05, 1.3, .02, .01), M.glow, sg, [0, -.1, -.08]); }
    if (S.weapon === 'rifle' && side > 0) { const rg = G(wr, [0, -.22, -.1], [elb + shp[0] - .05, .1, 0]); P(RB(.13, .2, 1.3, .03), M.second, rg, [0, 0, -.35]); P(CY(.035, .035, .7, 16), M.joint, rg, [0, .03, -1.3], [Math.PI / 2, 0, 0]); P(RB(.1, .26, .14, .02), M.second, rg, [0, -.18, -.05]); P(RB(.11, .04, .9, .01), M.accent, rg, [0, .11, -.35]); P(RB(.02, .02, .7, .005), M.glow, rg, [.07, .02, -.4]); }
    if (S.weapon === 'blades') { P(TB(.03, .9, .12, 1, .2, .01), M.glow, el, [side * .19, -.6, .02], [.15, 0, side * .05]); }
    if (S.weapon === 'whip' && side > 0) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([Math.sin(u * 5) * .25 * u, -.3 - u * 1.3, -.2 - Math.sin(u * 3) * .4]); } const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); P(new THREE.TubeGeometry(c, 40, .018, 8), M.glow, wr); }
  }
  // neck + head
  const neck = G(chest, [0, .9, -.04]);
  P(CY(.11, .15, .2, 20), M.joint, neck, [0, .05, 0]);
  const head = G(neck, [0, .16, 0], pz.head); head.scale.setScalar(1.18);
  const face = (w, h, y, z) => { P(RB(w, h, .04, .02), M.screen, head, [0, y, z]); const sz = Math.min(w, h) * .82; P(new THREE.PlaneGeometry(sz, sz), M.logo, head, [0, y, z - .025], [0, Math.PI, 0]); };
  if (S.head === 'round') { P(SP(.27), M.armour, head, [0, .22, .03], [0, 0, 0], [1, 1, 1.05]); P(CY(.28, .26, .1, 32), M.second, head, [0, .06, .02]); face(.32, .28, .22, -.26); P(RB(.04, .2, .14, .01), M.accent, head, [.27, .22, 0]); P(RB(.04, .2, .14, .01), M.accent, head, [-.27, .22, 0]); }
  if (S.head === 'visor') { P(TB(.46, .36, .52, 1, .86, .1), M.armour, head, [0, .2, 0]); P(TB(.5, .14, .4, .9, 1, .05), M.second, head, [0, .04, .04]); face(.38, .2, .22, -.27); const f = new THREE.Shape(); f.moveTo(-.28, 0); f.lineTo(.2, 0); f.quadraticCurveTo(.28, .12, .17, .3); f.lineTo(.08, .3); f.quadraticCurveTo(.06, .12, -.28, 0); P(new THREE.ExtrudeGeometry(f, { depth: .04, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 1 }), M.accent, head, [-.02, .36, .03], [0, Math.PI / 2, 0]); }
  if (S.head === 'dome') { P(SP(.31, .55), M.armour, head, [0, .12, 0]); P(CY(.31, .29, .16, 32), M.second, head, [0, .06, 0]); face(.34, .24, .2, -.29); P(new THREE.TorusGeometry(.31, .02, 8, 48), M.accent, head, [0, .14, 0], [Math.PI / 2, 0, 0]); }
  if (S.head === 'angled') { P(TB(.36, .38, .5, 1, .6, .06, 1, .9), M.armour, head, [0, .2, .02]); face(.28, .24, .2, -.24); for (const s of [-1, 1]) P(TB(.04, .36, .3, 1, .3, .01), M.accent, head, [s * .2, .32, .1], [-.5, 0, s * -.3]); }
  if (S.head === 'hood') { P(SP(.26), M.second, head, [0, .2, .02]); face(.28, .26, .2, -.22); P(new THREE.SphereGeometry(.34, 32, 20, 0, Math.PI, 0, Math.PI * .62), M.armour, head, [0, .2, -.06], [-.2, 0, 0], [1, 1.12, 1.1]); for (const s of [-1, 1]) P(TB(.05, .5, .3, 1, .6, .02), M.armour, head, [s * .3, .16, -.12], [0, s * .35, s * .12]); P(TB(.5, .2, .4, 1, .9, .05), M.armour, head, [0, -.02, .1]); }
  // human partner (1.8 m): dark gear, hood or helmet, glowing neuro-link at the temple
  return { root, S };
}
function buildPartner(S, kind = 0) {
  const g = new THREE.Group(); const cloth = new THREE.MeshStandardMaterial({ color: '#1c1e22', roughness: .9 }), cloth2 = new THREE.MeshStandardMaterial({ color: '#2c2f35', roughness: .85 }), skin = new THREE.MeshStandardMaterial({ color: '#2a201c', roughness: .7 });
  const link = new THREE.MeshStandardMaterial({ color: '#000', emissive: new THREE.Color(S.glow), emissiveIntensity: 6 });
  P(CY(.085, .07, .82, 12), cloth, g, [-.1, .43, 0]); P(CY(.085, .07, .82, 12), cloth, g, [.1, .43, 0]);
  P(RB(.12, .08, .26, .03), cloth2, g, [-.1, .04, -.04]); P(RB(.12, .08, .26, .03), cloth2, g, [.1, .04, -.04]);
  P(TB(.44, .62, .26, .85, 1, .08), cloth2, g, [0, 1.14, 0]);
  P(RB(.46, .1, .28, .04), cloth, g, [0, .88, 0]);
  for (const s of [-1, 1]) { P(CY(.06, .05, .62, 10), cloth2, g, [s * .27, 1.1, 0], [0, 0, s * .1]); P(SP(.05), skin, g, [s * .3, .78, 0]); }
  P(CY(.06, .07, .08, 12), skin, g, [0, 1.5, 0]);
  P(SP(.12), skin, g, [0, 1.63, -.01], [0, 0, 0], [.9, 1.1, 1]);
  P(SP(.15, .62), cloth, g, [0, 1.65, .03], [-.3, 0, 0], [1, 1.1, 1.1]);           // hood
  P(RB(.02, .05, .05, .01), link, g, [.11, 1.66, -.02]); P(RB(.02, .05, .05, .01), link, g, [-.11, 1.66, -.02]);
  P(RB(.3, .025, .02, .008), link, g, [0, 1.3, -.135]);                             // chest strap light
  return g;
}

// ---------- the hangar ----------
const floor = P(new THREE.PlaneGeometry(120, 80), new THREE.MeshStandardMaterial({ map: concrete, roughnessMap: concreteR, roughness: 1, metalness: 0, envMapIntensity: .6 }), scene, [0, 0, 0], [-Math.PI / 2, 0, 0]);
const markMat = new THREE.MeshStandardMaterial({ color: '#b8a040', roughness: .7 });
const wallMat = new THREE.MeshStandardMaterial({ map: corrug, roughness: .6, metalness: .6 });
P(new THREE.PlaneGeometry(120, 30), wallMat, scene, [0, 15, 9]).rotation.y = Math.PI;
const beamMat = new THREE.MeshStandardMaterial({ color: '#2c2e33', roughness: .5, metalness: .8 });
for (let x = -30; x <= 30; x += 6) { P(RB(.4, 24, .4, .02), beamMat, scene, [x, 12, 8.6]); }
for (let x = -30; x <= 30; x += 3.4) P(RB(.25, .5, 30, .02), beamMat, scene, [x, 13, -5]);
P(RB(70, .6, .4, .02), beamMat, scene, [0, 12.5, 2]); P(RB(70, .6, .4, .02), beamMat, scene, [0, 12.5, -6]);

const ORDER = ['gpt', 'grok', 'cl', 'gem', 'ds', 'al', 'dv'];
const spots = [];
function spot(x, z, col, k = 160) {
  const s = new THREE.SpotLight(col, k, 22, .34, .55, 1.6); s.position.set(x, 12.2, z - .6); s.target.position.set(x, 0, z); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.0004; scene.add(s, s.target); spots.push(s);
  // fake volumetric cone + lamp housing
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.1, 12, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { col: { value: new THREE.Color(col) } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 col; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float t = clamp((vY + 6.) / 12., 0., 1.); float edge = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(col * .045 * edge * (.25 + .75 * t), 1.); }` }));
  cone.position.set(x, 6.2, z - .3); scene.add(cone);
  P(CY(.35, .5, .5, 24), beamMat, scene, [x, 12.4, z - .6]); P(CY(.42, .42, .02, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(6) }), scene, [x, 12.14, z - .6]);
}
// haze particles
{ const n = 2500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = R(-16, 16); pos[i * 3 + 1] = R(0, 11); pos[i * 3 + 2] = R(-6, 6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#c8d0e0', size: .012, transparent: true, opacity: .25, depthWrite: false }))); }
scene.add(new THREE.HemisphereLight('#3a4560', '#0a0a0c', .5));

let CAM, LOOK, FOCUS_D, AP = .05, MM = 35;
await Promise.all(logoP);
if (VIEW === 'lineup') {
  const SPACE = 3.9;
  ORDER.forEach((id, i) => {
    const x = (3 - i) * SPACE, z = (i % 2) * 1.1;
    const { root, S } = buildShell(id); root.position.set(x, 0, z); root.rotation.y = (i - 3) * .07; scene.add(root);
    const p = buildPartner(S, i); p.position.set(x - 1.45, 0, z - .9); p.rotation.y = -.3; scene.add(p);
    spot(x, z, '#fff1e0', 1100);
    const rim = new THREE.PointLight(S.glow, 14, 7, 2); rim.position.set(x - .8, 2.6, z + 1.6); scene.add(rim);
    for (let k = 0; k < 2; k++) P(RB(2.6, .005, .1, .002), markMat, scene, [x, .003, z + (k ? 1.4 : -1.4)]);
  });
  CAM = new THREE.Vector3(0, 1.7, -20.5); LOOK = new THREE.Vector3(0, 2.5, 0); FOCUS_D = 20.5; MM = 24; AP = .03;
} else {
  const ids = [CHAR, CHAR, CHAR], rots = [0, -Math.PI / 2, Math.PI];
  ids.forEach((id, i) => { const { root, S } = buildShell(id); const x = (1 - i) * 3.4; root.position.set(x, 0, 0); root.rotation.y = rots[i]; scene.add(root); spot(x, 0, '#fff1e0', 1100); const rim = new THREE.PointLight(S.glow, 14, 7, 2); rim.position.set(x - .8, 2.6, 1.6); scene.add(rim); if (i === 0) { const p = buildPartner(S); p.position.set(x - 1.5, 0, -.2); p.rotation.y = -.2; scene.add(p); } });
  CAM = new THREE.Vector3(0, 1.9, -15); LOOK = new THREE.Vector3(0, 1.85, 0); FOCUS_D = 15; MM = 40; AP = .015;
}
const key = new THREE.DirectionalLight('#9ab0ff', .9); key.position.set(-8, 10, -12); scene.add(key);
const fill = new THREE.DirectionalLight('#ffe2c4', .5); fill.position.set(6, 3, -14); scene.add(fill);

// ---------- environment for reflections ----------
const pmrem = new THREE.PMREMGenerator(renderer); const envS = new THREE.Scene(); envS.background = new THREE.Color('#1a1e26');
const envL = new THREE.Mesh(new THREE.PlaneGeometry(10, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4.4), side: THREE.DoubleSide })); envL.position.set(0, 8, 0); envL.rotation.x = Math.PI / 2; envS.add(envL);
scene.environment = pmrem.fromScene(envS, .04).texture; scene.environmentIntensity = .6;

// ---------- render (same pipeline as the test frame) ----------
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 400); camera.setFocalLength(+(Q.get('mm') || MM));
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: true, samples: 0 });
const acc = new Float32Array(W * H * 4), buf = new Float32Array(W * H * 4); const upv0 = new THREE.Vector3(0, 1, 0);
function frame() {
  const fwd = LOOK.clone().sub(CAM).normalize(), rgt = fwd.clone().cross(upv0).normalize(), upv = rgt.clone().cross(fwd);
  const focus = CAM.clone().add(fwd.clone().multiplyScalar(FOCUS_D));
  for (let k = 0; k < SUB; k++) {
    const a = k * 2.39996, r = Math.sqrt((k + .5) / SUB) * AP;
    camera.position.copy(CAM).add(rgt.clone().multiplyScalar(Math.cos(a) * r)).add(upv.clone().multiplyScalar(Math.sin(a) * r)); camera.up.copy(upv0); camera.lookAt(focus);
    camera.setViewOffset(W, H, ((k * .618) % 1) - .5, ((k * .382 + .25) % 1) - .5, W, H); camera.updateMatrixWorld();
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf);
    for (let i = 0; i < acc.length; i++) { const v = buf[i]; if (v === v && v < 1e4) acc[i] += v; }
  }
  renderer.setRenderTarget(null); for (let i = 0; i < acc.length; i++) { const v = acc[i] / SUB; acc[i] = Number.isFinite(v) ? Math.min(v, 60) : 0; } post();
}
function blur(src, w, h, r) { const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) { let s = 0; for (let x = -r; x <= r; x++) s += src[(y * w + Math.min(w - 1, Math.max(0, x))) * 3 + c];
    for (let x = 0; x < w; x++) { tmp[(y * w + x) * 3 + c] = s / (2 * r + 1); s += src[(y * w + Math.min(w - 1, x + r + 1)) * 3 + c] - src[(y * w + Math.max(0, x - r)) * 3 + c]; } }
  for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[(Math.min(h - 1, Math.max(0, y)) * w + x) * 3 + c];
    for (let y = 0; y < h; y++) { out[(y * w + x) * 3 + c] = s / (2 * r + 1); s += tmp[(Math.min(h - 1, y + r + 1) * w + x) * 3 + c] - tmp[(Math.max(0, y - r) * w + x) * 3 + c]; } }
  return out; }
function post() {
  const s = 4, w = W / s | 0, h = H / s | 0, bright = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let v = 0; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) v += acc[(((H - 1 - (y * s + j)) * W) + x * s + i) * 4 + c]; v /= s * s; bright[(y * w + x) * 3 + c] = Math.max(0, v - 1.0); }
  const b1 = blur(blur(bright, w, h, 3), w, h, 3), b2 = blur(blur(bright, w, h, 12), w, h, 12), b3 = blur(blur(bright, w, h, 40), w, h, 40);
  const out = document.getElementById('out'); out.width = W; out.height = H; const g = out.getContext('2d'); const im = g.createImageData(W, H), d = im.data;
  const EXPO = +(Q.get('ex') || 1.1); const aces = v => { v *= .6; return Math.min(1, Math.max(0, (v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14))); };
  seed = 5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W - .5, v = y / H - .5, rr = u * u + v * v; const fx = Math.min(w - 1.001, Math.max(0, x / s - .5)), fy = Math.min(h - 1.001, Math.max(0, y / s - .5)), ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy;
    const bl = (B, c) => { const i0 = (iy * w + ix) * 3 + c, i1 = i0 + w * 3; return (B[i0] * (1 - ax) + B[i0 + 3] * ax) * (1 - ay) + (B[i1] * (1 - ax) + B[i1 + 3] * ax) * ay; };
    const src = ((H - 1 - y) * W + x) * 4; let col = [acc[src], acc[src + 1], acc[src + 2]];
    for (let c = 0; c < 3; c++) col[c] += bl(b1, c) * .25 + bl(b2, c) * .3 + bl(b3, c) * .3;
    col = col.map(c => aces(c * EXPO));
    const L = .2126 * col[0] + .7152 * col[1] + .0722 * col[2], sh = Math.max(0, 1 - L * 2.2), hi = Math.max(0, L * 1.6 - .4);
    col[0] += -.015 * sh + .02 * hi; col[1] += .006 * sh + .008 * hi; col[2] += .035 * sh - .02 * hi;
    const vig = 1 - Math.min(.5, rr * 1.1), gr = (rnd() - .5) * .03;
    for (let c = 0; c < 3; c++) d[(y * W + x) * 4 + c] = Math.max(0, Math.min(255, Math.pow(Math.max(0, col[c] * vig + gr), 1 / 2.2) * 255));
    d[(y * W + x) * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
window.RENDER = () => { const t0 = performance.now(); frame(); return performance.now() - t0; };
window.READY = true;
