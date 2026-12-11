// «Нейросети против человечества» — test still: giant Grok mech in a dark city, a huge explosion on the horizon.
// HDR render to a float target, N jittered sub-frames (AA + depth of field), CPU tone map + bloom + grade.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), SUB = +(Q.get('sub') || 10);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + (b - a) * rnd();

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const FOG = new THREE.Color('#3a2418');
scene.fog = new THREE.FogExp2(FOG, 0.0028);

// ---------- placement ----------
const v3q = (k, d) => Q.get(k) ? new THREE.Vector3(...Q.get(k).split(',').map(Number)) : d;
const BOOM = v3q('boom', new THREE.Vector3(22, 0, -1330));            // explosion ground zero
const BOOM_S = +(Q.get('bs') || 480);                                       // mushroom scale (m)
const CAM = v3q('cam', new THREE.Vector3(12, 3.6, 31)), LOOK = v3q('look', new THREE.Vector3(5.2, 10.2, -2)), FOCUS_D = +(Q.get('fd') || 31);

// ---------- procedural textures ----------
function canvasTex(w, h, draw, srgb = false, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// armour grime: roughness variation, scratches, panel seams
const armourRough = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const v = 110 + R(-40, 40) | 0; g.fillStyle = `rgba(${v},${v},${v},${R(.05, .2)})`; const r = R(2, 14); g.beginPath(); g.arc(R(0, w), R(0, h), r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,200,200,.5)'; for (let i = 0; i < 260; i++) { g.lineWidth = R(.5, 1.6); g.beginPath(); const x = R(0, w), y = R(0, h), a = R(0, 6.3), l = R(8, 70); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.strokeStyle = 'rgba(30,30,30,.9)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const y = R(0, h); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); const x = R(0, w); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
});
const armourBump = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { const v = 128 + R(-25, 25) | 0; g.fillStyle = `rgba(${v},${v},${v},.3)`; g.fillRect(R(0, w), R(0, h), R(2, 14), R(2, 14)); }
  g.strokeStyle = '#3a3a3a'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const y = R(0, h); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); const x = R(0, w); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = '#b0b0b0'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(R(0, w), R(0, h), 4, 0, 7); g.fill(); }   // bolts
});
const armourCol = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#8a8e94'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = R(-10, 10); g.fillStyle = `rgba(${138 + v | 0},${142 + v | 0},${148 + v | 0},.35)`; g.fillRect(R(0, w), R(0, h), R(1, 6), R(1, 6)); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${R(40, 70) | 0},${R(36, 60) | 0},${R(30, 50) | 0},${R(.04, .1)})`; g.beginPath(); g.arc(R(0, w), R(0, h), R(6, 26), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(30,24,18,.28)'; for (let i = 0; i < 30; i++) { const x = R(0, w); g.fillRect(x, R(0, h), R(2, 5), R(30, 140)); }   // soot streaks
  g.strokeStyle = 'rgba(200,202,206,.45)'; for (let i = 0; i < 320; i++) { g.lineWidth = R(.5, 1.4); g.beginPath(); const x = R(0, w), y = R(0, h); g.moveTo(x, y); g.lineTo(x + R(-30, 30), y + R(-8, 8)); g.stroke(); }
  g.fillStyle = 'rgba(190,192,196,.5)'; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 256, w, 3); g.fillRect(i * 256, 0, 3, h); }       // worn edges at UV borders
}, true);

const M = {
  armour: new THREE.MeshStandardMaterial({ map: armourCol, color: '#e4e8ee', metalness: 0, roughness: .5, roughnessMap: armourRough, bumpMap: armourBump, bumpScale: 1.4, envMapIntensity: 1.0 }),
  armourDark: new THREE.MeshStandardMaterial({ map: armourCol, color: '#7a8088', metalness: 0, roughness: .55, roughnessMap: armourRough, bumpMap: armourBump, bumpScale: 1.0 }),
  joint: new THREE.MeshStandardMaterial({ color: '#3a3d42', metalness: 1, roughness: .38, roughnessMap: armourRough }),
  rubber: new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0, roughness: .85 }),
  piston: new THREE.MeshStandardMaterial({ color: '#d8d8dc', metalness: 1, roughness: .18 }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9973e', metalness: 1, roughness: .32, roughnessMap: armourRough }),
  glow: new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffb340', emissiveIntensity: 9 }),
  glowSoft: new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff9a2a', emissiveIntensity: 3.5 }),
  visor: new THREE.MeshPhysicalMaterial({ color: '#05070a', metalness: 0, roughness: .08, clearcoat: 1, clearcoatRoughness: .05 }),
  cable: new THREE.MeshStandardMaterial({ color: '#1c1c1e', metalness: 0, roughness: .6 }),
};

// ---------- the robot ----------
const robot = new THREE.Group(); scene.add(robot);
function P(geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); if (scl) m.scale.set(...scl);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const G = (parent, pos = [0, 0, 0], rot = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); parent.add(g); return g; };
const RB = (w, h, d, r = .12, s = 4) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
const CY = (rt, rb, h, n = 48) => new THREE.CylinderGeometry(rt, rb, h, n, 1);
const SP = (r, a = 1) => new THREE.SphereGeometry(r, 48, 32, 0, Math.PI * 2, 0, Math.PI * a);
function plateShape(w, h, chamfer) { const s = new THREE.Shape(); const c = chamfer; s.moveTo(-w / 2 + c, -h / 2); s.lineTo(w / 2 - c, -h / 2); s.lineTo(w / 2, -h / 2 + c); s.lineTo(w / 2, h / 2 - c); s.lineTo(w / 2 - c * 1.6, h / 2); s.lineTo(-w / 2 + c * 1.6, h / 2); s.lineTo(-w / 2, h / 2 - c); s.lineTo(-w / 2, -h / 2 + c); return s; }
const PLATE = (w, h, t, c = .2) => new THREE.ExtrudeGeometry(plateShape(w, h, c), { depth: t, bevelEnabled: true, bevelThickness: t * .35, bevelSize: Math.min(.06, t * .5), bevelSegments: 3, steps: 1 });
function piston(parent, a, b, r = .09) {   // a,b local points: sleeve + rod
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), mid = A.clone().add(B).multiplyScalar(.5);
  const g = new THREE.Group(); g.position.copy(mid); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(g);
  P(CY(r * 1.6, r * 1.6, L * .55, 24), M.joint, g, [0, L * .2, 0]); P(CY(r, r, L * .6, 24), M.piston, g, [0, -L * .2, 0]);
  P(CY(r * 2, r * 2, .12, 24), M.armourDark, g, [0, L * .48, 0]); P(CY(r * 2, r * 2, .12, 24), M.armourDark, g, [0, -L * .48, 0]);
}
function cable(parent, pts, r = .06) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); P(new THREE.TubeGeometry(c, 40, r, 10), M.cable, parent); }

function taper(geo, bot, top, zb = bot, zt = top) { geo.computeBoundingBox(); const bb = geo.boundingBox, p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y); p.setX(i, p.getX(i) * (bot + (top - bot) * t)); p.setZ(i, p.getZ(i) * (zb + (zt - zb) * t)); }
  geo.computeVertexNormals(); return geo; }
const TB = (w, h, d, bot, top, r = .2, zb, zt) => taper(RB(w, h, d, r, 4), bot, top, zb, zt);

const pelvis = G(robot, [0, 7.5, 0]);
P(TB(2.3, 1.1, 1.7, .8, 1, .3), M.armourDark, pelvis);
P(PLATE(1.0, 1.1, .2, .25), M.armour, pelvis, [0, -.4, -.95], [.18, 0, 0]);
P(PLATE(1.6, 1.0, .2, .25), M.armour, pelvis, [0, -.2, .9], [-.15, 0, 0]);
for (const s of [-1, 1]) P(PLATE(.9, 1.4, .18, .2), M.armour, pelvis, [s * 1.3, -.5, 0], [0, s * 1.5, s * -.12]);
P(RB(1.6, .2, .2, .06), M.gold, pelvis, [0, .4, -.86]);

function leg(side) {
  const hip = G(pelvis, [side * 1.05, -.3, 0], [side > 0 ? -.06 : .1, 0, side * .06]);
  P(SP(.55), M.joint, hip);
  P(CY(.42, .36, 2.8, 32), M.joint, hip, [0, -1.6, 0]);
  P(TB(1.4, 2.6, .55, .72, 1, .2), M.armour, hip, [0, -1.45, -.48], [.04, 0, 0]);
  P(TB(.45, 2.4, 1.3, .8, 1, .14), M.armourDark, hip, [side * .66, -1.5, .0]);
  P(TB(1.3, 2.2, .5, .7, 1, .18), M.armour, hip, [0, -1.4, .48], [-.05, 0, 0]);
  P(RB(.06, 1.6, .06, .02), M.glow, hip, [side * .78, -1.5, -.25]);
  piston(hip, [side * -.25, -.5, .55], [side * -.22, -2.9, .45], .09);
  const knee = G(hip, [0, -3.3, 0], [side > 0 ? .12 : -.05, 0, 0]);
  P(SP(.5), M.joint, knee); P(PLATE(.9, 1.0, .3, .25), M.armour, knee, [0, .1, -.5], [-.25, 0, 0]);
  P(CY(.22, .22, .1, 32), M.gold, knee, [0, .1, -.84], [Math.PI / 2 - .25, 0, 0]);
  P(TB(1.45, 3.7, 1.7, .62, 1, .32, .7, 1), M.armour, knee, [0, -1.85, .05]);            // shin, flared at the top
  P(TB(1.65, 1.2, 1.2, .85, 1, .26), M.armour, knee, [0, -.9, .55], [.08, 0, 0]);       // calf armour flare
  P(TB(.9, 1.6, .3, .7, 1, .1), M.armourDark, knee, [0, -2.4, -.78], [-.05, 0, 0]);
  for (let k = 0; k < 4; k++) P(RB(.7 - k * .05, .06, .05, .02), M.joint, knee, [0, -2.0 - k * .2, -.95]);
  for (let k = 0; k < 3; k++) P(RB(.9, .05, .05, .02), M.glowSoft, knee, [0, -1.0 - k * .22, 1.18]);   // calf vents (seen from behind)
  piston(knee, [side * .55, -.4, .5], [side * .45, -3.0, .35], .09);
  const ankle = G(knee, [0, -3.7, 0], [side > 0 ? -.12 : -.02, side * .14, 0]);
  P(SP(.42), M.joint, ankle);
  P(TB(1.35, .55, 2.5, 1, .85, .2), M.armour, ankle, [0, -.3, -.5]);
  P(TB(1.2, .32, .8, 1, .8, .12), M.armourDark, ankle, [0, -.42, -1.85], [.18, 0, 0]);
  P(TB(1.0, .55, .8, 1, .7, .15), M.armour, ankle, [0, -.25, .9]);
  P(RB(1.45, .14, 2.6, .05), M.rubber, ankle, [0, -.6, -.5]);
}
leg(-1); leg(1);

// waist: narrow mechanical spine
const waist = G(pelvis, [0, .6, 0], [.06, .2, 0]);
P(CY(.6, .75, 1.6, 40), M.joint, waist, [0, .7, .1]);
for (let i = 0; i < 4; i++) P(TB(1.7 - i * .05, .3, 1.2, 1, .95, .1), i % 2 ? M.armour : M.armourDark, waist, [0, .15 + i * .36, -.25]);
for (const s of [-1, 1]) piston(waist, [s * .8, -.1, .5], [s * .9, 1.5, .55], .08);
P(CY(.22, .22, 1.5, 24), M.glowSoft, waist, [0, .75, .82]);                                  // glowing spine core
cable(waist, [[.5, -.1, -.5], [.95, .7, -.7], [.8, 1.5, -.6]], .08); cable(waist, [[-.5, -.1, -.5], [-.95, .7, -.75], [-.8, 1.5, -.6]], .08);

// chest: wide V-shaped torso
const chest = G(waist, [0, 1.6, 0], [-.05, .12, 0]);
P(TB(4.7, 2.9, 2.5, .66, 1, .45, .85, 1), M.armour, chest, [0, 1.35, 0]);
P(TB(4.9, .8, 2.2, .95, .85, .3), M.armourDark, chest, [0, 2.75, .1]);                         // collar ring
for (const s of [-1, 1]) {
  P(PLATE(1.9, 1.8, .32, .4), M.armour, chest, [s * 1.1, 1.55, -1.25], [-.12, s * -.22, s * .05]);  // pecs
  P(RB(.07, 1.4, .07, .02), M.glow, chest, [s * 2.05, 1.45, -1.0]);
  P(PLATE(1.2, 1.6, .25, .3), M.armour, chest, [s * 2.2, 1.2, .2], [0, s * Math.PI / 2, 0]);        // side plates
}
const emb = G(chest, [0, 1.0, -1.42], [-.1, 0, 0]);
P(new THREE.TorusGeometry(.36, .06, 16, 64), M.glow, emb); P(RB(.08, .95, .08, .03), M.glow, emb, [0, 0, 0], [0, 0, -.7]);
P(CY(.52, .52, .08, 48), M.joint, emb, [0, 0, .05], [Math.PI / 2, 0, 0]);
// back: reactor hump, vents, twin exhausts, two dorsal fins (silhouette from behind)
const back = G(chest, [0, 1.45, 1.2]);
P(TB(3.2, 2.3, 1.1, .8, 1, .35), M.armourDark, back, [0, 0, .25]);
for (let i = 0; i < 6; i++) { P(RB(2.2, .09, .14, .03), M.joint, back, [0, -.75 + i * .27, .82]); P(RB(2.1, .05, .05, .02), M.glow, back, [0, -.66 + i * .27, .76]); }
for (const s of [-1, 1]) {
  P(CY(.34, .42, .9, 32), M.armourDark, back, [s * 1.35, .8, .35], [-.45, 0, s * -.15]);
  P(CY(.25, .25, .06, 32), M.glow, back, [s * 1.4, 1.2, .55], [-.45, 0, s * -.15]);
  const df = new THREE.Shape(); df.moveTo(0, 0); df.lineTo(1.3, 0); df.lineTo(.3, 2.1); df.lineTo(0, 1.9);
  P(new THREE.ExtrudeGeometry(df, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }), M.armour, back, [s * .55, .6, .9], [-.35, s > 0 ? Math.PI / 2 - .25 : Math.PI / 2 + .25, 0], [1, 1, s]);
}
P(RB(1.5, .3, .3, .1), M.gold, back, [0, 1.0, .62]);
const stencil = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 96px sans-serif'; g.fillStyle = '#d9a64a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GR-01', w / 2, h / 2 + 4); }, true);
P(new THREE.PlaneGeometry(1.4, .35), new THREE.MeshStandardMaterial({ map: stencil, transparent: true, metalness: 0, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }), back, [0, -.95, .82], [0, Math.PI, 0]);

function arm(side, pose) {
  const sh = G(chest, [side * 2.75, 2.3, .15], pose.sh);
  P(SP(.65), M.joint, sh);
  // layered angular pauldron
  P(TB(2.1, 1.0, 2.3, 1, .72, .3, 1, .8), M.armour, sh, [side * .35, .45, 0], [0, 0, side * -.28]);
  for (let k = 0; k < 3; k++) P(TB(1.9 - k * .2, .32, 2.1 - k * .15, 1, .9, .1), k % 2 ? M.armourDark : M.armour, sh, [side * (.75 + k * .12), -.15 - k * .3, 0], [0, 0, side * -(.55 + k * .12)]);
  P(TB(.35, .9, 1.4, 1, .5, .1), M.armourDark, sh, [side * .1, 1.05, .2], [0, 0, side * -.1]);
  P(RB(1.1, .08, .08, .03), M.gold, sh, [side * .5, 1.0, -.55], [0, 0, side * -.3]);
  P(RB(.06, .06, 1.1, .02), M.glow, sh, [side * 1.35, -.2, 0]);
  const up = G(sh, [side * .25, -.5, 0]);
  P(CY(.4, .36, 2.4, 32), M.joint, up, [0, -1.2, 0]); P(TB(1.0, 1.7, .9, .85, 1, .2), M.armour, up, [side * .12, -1.15, -.05]);
  piston(up, [side * -.32, -.2, .42], [side * -.3, -2.2, .42], .07);
  const el = G(up, [0, -2.55, 0], pose.el);
  P(SP(.46), M.joint, el); P(PLATE(.7, .8, .22, .2), M.armour, el, [0, 0, .45], [.25, 0, 0]);
  P(TB(1.45, 2.9, 1.5, .78, 1, .32), M.armour, el, [0, -1.55, 0]);                            // gauntlet flares toward the elbow
  P(RB(1.52, .1, 1.55, .03), M.gold, el, [0, -1.1, 0]);
  P(RB(.06, 1.8, .06, .02), M.glow, el, [side * .66, -1.7, -.25]);
  P(TB(.5, 1.4, .3, .6, 1, .1), M.armourDark, el, [side * .55, -1.6, .45]);
  const wr = G(el, [0, -3.2, 0], pose.wr);
  P(SP(.34), M.joint, wr);
  P(RB(.95, .9, .45, .12), M.armourDark, wr, [0, -.58, 0]);
  const curl = pose.curl;
  for (let f = 0; f < 4; f++) {
    let p = G(wr, [(f - 1.5) * .23, -1.0, -.02], [curl * .9, 0, (f - 1.5) * .04]);
    for (let k = 0; k < 3; k++) { P(RB(.19, .3 - k * .05, .23, .06), k ? M.armourDark : M.joint, p, [0, -.15 + k * .02, 0]); p = G(p, [0, -.28 + k * .03, 0], [curl * (k ? .9 : 1), 0, 0]); }
  }
  let th = G(wr, [side * -.46, -.5, -.12], [0, 0, side * .6]);
  for (let k = 0; k < 2; k++) { P(RB(.21, .32, .25, .07), M.armourDark, th, [0, -.16, 0]); th = G(th, [0, -.31, 0], [curl * .5, 0, side * .2]); }
}
arm(-1, { sh: [.1, 0, -.12], el: [-.3, 0, .06], wr: [0, .3, 0], curl: 1.25 });
arm(1, { sh: [-.08, 0, .1], el: [-.22, 0, -.06], wr: [.1, -.2, 0], curl: .6 });

const neck = G(chest, [0, 2.9, -.25], [.05, -.42, 0]);
P(CY(.48, .6, .8, 32), M.joint, neck, [0, .2, 0]);
for (const s of [-1, 1]) piston(neck, [s * .42, -.1, .15], [s * .32, .65, .2], .05);
const head = G(neck, [0, .6, 0], [-.06, -.12, 0]);
P(TB(1.75, 1.45, 2.0, 1, .86, .42), M.armour, head, [0, .72, 0]);
P(TB(1.85, .55, 1.4, .9, 1, .22), M.armourDark, head, [0, .2, .15]);
P(RB(1.45, .52, .16, .1), M.visor, head, [0, .82, -.98]);
for (const s of [-1, 1]) {
  P(RB(.38, .14, .05, .04), M.glow, head, [s * .33, .84, -1.07]);
  P(TB(.24, .85, 1.1, 1, .8, .08), M.armourDark, head, [s * .95, .62, .1]); P(CY(.2, .2, .1, 32), M.glowSoft, head, [s * 1.07, .62, .1], [0, 0, Math.PI / 2]);
}
const fs = new THREE.Shape(); fs.moveTo(-1.05, 0); fs.lineTo(.85, 0); fs.quadraticCurveTo(1.05, .45, .65, 1.3); fs.lineTo(.3, 1.3); fs.quadraticCurveTo(.25, .5, -1.05, 0);
P(new THREE.ExtrudeGeometry(fs, { depth: .16, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 2 }), M.armour, head, [-.08, 1.3, .1], [0, Math.PI / 2, 0]);
P(RB(.05, .05, 1.6, .02), M.glow, head, [0, 1.42, .05]);
cable(chest, [[.6, 2.7, 1.0], [.4, 3.3, 1.2], [.2, 3.5, .5]], .07); cable(chest, [[-.6, 2.7, 1.0], [-.45, 3.25, 1.15], [-.22, 3.5, .5]], .07);

// ---------- ground: wet asphalt with puddles, lane marks, cracks ----------
const asphaltCol = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#26262a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = R(15, 60) | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(R(0, w), R(0, h), R(1, 3), R(1, 3)); }
  g.strokeStyle = 'rgba(8,8,8,.9)'; for (let i = 0; i < 26; i++) { g.lineWidth = R(1, 3); g.beginPath(); let x = R(0, w), y = R(0, h); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += R(-40, 40); y += R(-40, 40); g.lineTo(x, y); } g.stroke(); }
}, true, [24, 24]);
const asphaltRough = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = R(0, w), y = R(0, h), r = R(20, 120); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(10,10,10,1)'); gr.addColorStop(.7, 'rgba(10,10,10,.9)'); gr.addColorStop(1, 'rgba(10,10,10,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * R(.4, .9), R(0, 3), 0, 7); g.fill(); }
}, false, [24, 24]);
const ground = P(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: asphaltCol, roughnessMap: asphaltRough, roughness: 1, metalness: 0, color: '#9a9aa0', envMapIntensity: 1.6 }), scene, [0, 0, -500], [-Math.PI / 2, 0, 0]);
ground.castShadow = false;
const lane = new THREE.MeshStandardMaterial({ color: '#b8b090', roughness: .6 });
for (let z = 30; z > -420; z -= 9) P(new THREE.PlaneGeometry(.22, 4.2), lane, scene, [4.5 + R(-.05, .05), .012, z], [-Math.PI / 2, 0, 0]).castShadow = false;
for (const x of [-13, 13]) P(RB(2.6, .32, 900, .05), new THREE.MeshStandardMaterial({ color: '#4a4846', roughness: .9 }), scene, [x + Math.sign(x) * .2, .16, -420]);   // kerbs

// ---------- city: façades with window textures (dark / lit / burning) ----------
function facadeTex(seedv, burn) {
  seed = seedv; return canvasTex(512, 1024, (g, w, h) => {
    const base = [R(46, 70) | 0, R(42, 62) | 0, R(40, 58) | 0];
    g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const v = R(-14, 14); g.fillStyle = `rgba(${base.map(c => c + v | 0)},.35)`; g.fillRect(R(0, w), R(0, h), R(4, 40), R(4, 40)); }
    const cols = 5 + (rnd() * 4 | 0), rows = 14 + (rnd() * 8 | 0), cw = w / cols, chh = h / rows;
    for (let y = 0; y < rows; y++) {
      g.fillStyle = `rgba(${base.map(c => c + 18 | 0)},1)`; g.fillRect(0, y * chh + chh * .86, w, chh * .14);           // floor slab band
      for (let x = 0; x < cols; x++) {
        const X = x * cw + cw * .16, Y = y * chh + chh * .14, ww = cw * .68, hh = chh * .62, r = rnd();
        g.fillStyle = '#1a1c20'; g.fillRect(X - 3, Y - 3, ww + 6, hh + 6);                                                   // frame
        let glass = `rgb(${R(10, 22) | 0},${R(14, 26) | 0},${R(20, 34) | 0})`;
        if (r < .025) glass = '#8a6a48'; else if (burn && r < burn) { glass = ['#ff7a20', '#ff5a10', '#ffa040'][rnd() * 3 | 0];
          const gr = g.createLinearGradient(0, Y - chh * .9, 0, Y); gr.addColorStop(0, 'rgba(8,6,5,0)'); gr.addColorStop(1, 'rgba(8,6,5,.85)'); g.fillStyle = gr; g.fillRect(X - cw * .1, Y - chh * .9, ww + cw * .2, chh * .9); }   // soot above burning windows
        else if (r > .93) glass = '#050505';                                                                                   // blown out
        g.fillStyle = glass; g.fillRect(X, Y, ww, hh);
        g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(X, Y, ww * .5, hh);                                                // glass sheen
        g.fillStyle = '#1a1c20'; g.fillRect(X + ww / 2 - 1.5, Y, 3, hh);                                                    // mullion
      }
    }
    for (let i = 0; i < 6; i++) { const x = R(0, w); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(10,8,6,.0)'); gr.addColorStop(R(.2, .8), 'rgba(10,8,6,.35)'); gr.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = gr; g.fillRect(x, 0, R(10, 50), h); }  // grime streaks
  }, true);
}
function facadeEmi(tex) { return tex; }
const bldMats = []; for (let i = 0; i < 10; i++) { const t = facadeTex(100 + i * 31, i % 3 === 0 ? .1 : i % 3 === 1 ? .035 : .01); bldMats.push(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .5, roughness: .8, metalness: 0, color: '#b0b0b0' })); }
seed = 11;
const smokeSources = [], fires = [];
function building(x, z, w, d, h, broken) {
  const mi = rnd() * bldMats.length | 0, mat = bldMats[mi].clone(); mat.map = bldMats[mi].map.clone(); mat.map.repeat.set(Math.max(1, Math.round(w / 16)), Math.max(1, h / 52)); mat.map.needsUpdate = true; mat.emissiveMap = mat.map;
  const b = P(RB(w, h, d, .4, 2), mat, scene, [x, h / 2, z]);
  if (broken) {   // ragged broken top: a few chunks + exposed floor slabs
    for (let k = 0; k < 6; k++) P(RB(R(2, w * .5), R(1, 5), R(2, d * .5), .2, 2), M.armourDark, scene, [x + R(-w / 3, w / 3), h + R(-1, 2), z + R(-d / 3, d / 3)], [R(-.3, .3), R(0, 3), R(-.3, .3)]);
    smokeSources.push([x, h + 2, z, R(.7, 1.3)]); if (rnd() < .7) fires.push([x + R(-w / 3, w / 3), h - R(0, 6), z + (Math.abs(x) > 0 ? 0 : 0), R(.6, 1.2)]);
  }
  return b;
}
for (const s of [-1, 1]) {
  let z = 40;
  while (z > -520) { const d = R(14, 30), w = R(14, 26), ruin = s < 0 && z < -25 && z > -170; const h = ruin ? R(7, 16) : R(18, 62) * (z < -120 ? Math.max(.35, 1 + (z + 120) / 420) : 1); building(s * (14 + w / 2 + R(0, 3)), z - d / 2, w, d, h, ruin || rnd() < .35); z -= d + R(1, 6); }
  for (let z2 = 30; z2 > -520; z2 -= R(18, 32)) building(s * R(48, 70), z2, R(16, 26), R(16, 26), (s < 0 && z2 < -10 && z2 > -200 ? .3 : 1) * R(30, 95) * (z2 < -120 ? Math.max(.35, 1 + (z2 + 120) / 420) : 1), rnd() < .3);
}
// far skyline silhouettes
const farMat = new THREE.MeshStandardMaterial({ color: '#16110f', roughness: 1 });
for (let i = 0; i < 160; i++) { const a = R(-1.3, 1.1), r = R(520, 900); const h = R(14, 60); P(new THREE.BoxGeometry(R(20, 60), h, R(20, 60)), i % 4 ? farMat : bldMats[i % 10], scene, [Math.sin(a) * r, h / 2, -Math.cos(a) * r - 80]).castShadow = false; }

// street props: wrecked cars, rubble, a bent lamp post, a traffic light
const carMat = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: .45, roughnessMap: armourRough, clearcoat: .4, clearcoatRoughness: .4 });
function car(x, z, ry, c, flip) {
  const g = G(scene, [x, flip ? 1.25 : .55, z], [flip ? Math.PI * .95 : 0, ry, flip ? .1 : R(-.03, .03)]);
  P(RB(1.9, .7, 4.4, .2), carMat(c), g, [0, .2, 0]); P(RB(1.7, .6, 2.2, .25), carMat(c), g, [0, .78, .2]);
  P(RB(1.62, .5, 2.1, .2), new THREE.MeshPhysicalMaterial({ color: '#0a0c10', roughness: .1, metalness: 0, clearcoat: 1 }), g, [0, .8, .2]);
  for (const sx of [-1, 1]) for (const sz of [-1.4, 1.4]) P(CY(.36, .36, .28, 24), M.rubber, g, [sx * .86, -.15, sz], [0, 0, Math.PI / 2]);
  return g;
}
car(-9.5, 6, .35, '#5a1c18'); car(-7.8, -14, -.6, '#2a3a4a', true); car(-10.5, 16, 1.2, '#6a6a62'); car(8.6, -32, .3, '#3a2a1c'); car(-8.4, -48, -.2, '#1d2a22', true); car(2, -70, 1.2, '#4a4a50');
fires.push([-10.5, 1.0, 16, 1.0], [-7.8, 1.2, -14, .9], [8.6, 1.0, -32, .7], [-8.4, 1.2, -48, .8]);
const rubbleMat = new THREE.MeshStandardMaterial({ color: '#4a4542', roughness: .95, roughnessMap: armourRough });
const rebar = new THREE.MeshStandardMaterial({ color: '#5a3a28', metalness: 1, roughness: .7 });
for (let i = 0; i < 260; i++) { const x = R(-12.5, 12.5), z = R(-140, 26); if (Math.abs(x) < 3.2 && Math.abs(z) < 3.5) continue; const big = rnd() < .12, s = R(.12, .7) * (big ? 2.6 : 1);
  const m = P(RB(s * R(.8, 1.8), s * R(.4, .9), s * R(.8, 1.6), s * .12, 2), rubbleMat, scene, [x, s * .25, z], [R(-.4, .4), R(0, 3), R(-.4, .4)]);
  if (big) for (let k = 0; k < 3; k++) P(CY(.025, .025, s * R(1, 2), 6), rebar, m, [R(-.3, .3) * s, s * .4, R(-.3, .3) * s], [R(-.8, .8), 0, R(-.8, .8)]); }
// craters/cracked slabs near the robot's feet
for (let i = 0; i < 14; i++) P(RB(R(1, 3), .25, R(1, 3), .05), rubbleMat, scene, [R(-5, 5), .05, R(-3, 4)], [R(-.15, .15), R(0, 3), R(-.15, .15)]);
const poleMat = new THREE.MeshStandardMaterial({ color: '#2a2b2e', metalness: 1, roughness: .5 });
for (const [x, z, bend] of [[-12, 10, .0], [12, -12, .5], [-12, -34, .0], [12, -58, 0], [-12, -82, .9]]) {
  const g = G(scene, [x, 0, z], [0, 0, Math.sign(x) * bend * .5]);
  P(CY(.12, .18, 9, 16), poleMat, g, [0, 4.5, 0]); P(RB(1.8, .15, .15, .05), poleMat, g, [-Math.sign(x) * .9, 9, 0]);
  if (!bend) { const l = P(RB(.6, .15, .3, .05), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffd6a0', emissiveIntensity: 6 }), g, [-Math.sign(x) * 1.7, 8.9, 0]); }
}
{ const g = G(scene, [17.2, 0, 21], [0, .5, -.08]); P(CY(.14, .18, 7, 16), poleMat, g, [0, 3.5, 0]); P(RB(1.6, .16, .16, .05), poleMat, g, [-.8, 3.2, 0]);
  const box = P(RB(.5, 1.4, .45, .08), new THREE.MeshStandardMaterial({ color: '#202124', roughness: .6 }), g, [-1.4, 2.5, 0], [0, -.5, .05]);
  P(CY(.13, .13, .06, 24), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff2a10', emissiveIntensity: 5 }), box, [0, .42, -.24], [Math.PI / 2, 0, 0]);
  for (const yy of [0, -.42]) P(CY(.13, .13, .06, 24), new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .3 }), box, [0, yy, -.24], [Math.PI / 2, 0, 0]); }
// power lines sagging across the street
for (const z of [-20, -64]) for (let k = 0; k < 3; k++) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-14, 11 + k * .4, z), new THREE.Vector3(0, 7.5 + k * .4, z + 1), new THREE.Vector3(14, 11 + k * .4, z)); P(new THREE.TubeGeometry(c, 40, .025, 6), M.cable, scene).castShadow = false; }

// ---------- lights ----------
const boomDir = BOOM.clone().setY(130).sub(new THREE.Vector3(0, 0, 0)).normalize();
const key = new THREE.DirectionalLight('#ff9a4a', 9);   // the blast
key.position.copy(boomDir.clone().multiplyScalar(120)); key.target.position.set(0, 6, 0); scene.add(key.target);
key.castShadow = true; key.shadow.mapSize.set(4096, 4096); const sc = key.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 10; sc.far = 400; key.shadow.bias = -.0004; key.shadow.normalBias = .04;
scene.add(key);
scene.add(new THREE.HemisphereLight('#3a4a70', '#3a2416', .9));                 // cold night sky vs warm ground bounce
const moon = new THREE.DirectionalLight('#86a4e0', 3.2); moon.position.set(-60, 90, 70); scene.add(moon);   // cool rim from behind-left
const rimFire = new THREE.PointLight('#ff6a20', 380, 40, 2); rimFire.position.set(-8, 2, -14); scene.add(rimFire);
const rimFire2 = new THREE.PointLight('#ff7a30', 220, 30, 2); rimFire2.position.set(8.6, 2, -32); scene.add(rimFire2);
const carFire = new THREE.PointLight('#ff7428', 900, 45, 2); carFire.position.set(-8.5, 3, 13); scene.add(carFire);
const chestGlow = new THREE.PointLight('#ffb040', 30, 6, 2); chestGlow.position.set(0, 10.8, -2.6); scene.add(chestGlow);
const backGlow = new THREE.PointLight('#ff9a2a', 25, 5, 2); backGlow.position.set(0, 12, 3.2); scene.add(backGlow);
for (let i = 0; i < fires.length; i++) { if (i > 6) break; const [x, y, z, s] = fires[i]; const l = new THREE.PointLight('#ff6a1a', 400 * s, 60, 2); l.position.set(x, y + 2, z); scene.add(l); }

// ---------- sky dome: night, smoke clouds lit orange from the blast ----------
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 64, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { bdir: { value: BOOM.clone().setY(150).normalize() } },
  vertexShader: `varying vec3 vd; void main(){ vd=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform vec3 bdir; varying vec3 vd;
  void main(){ vec3 d=normalize(vd); float h=max(d.y,0.);
    vec3 col=mix(vec3(.10,.06,.05),vec3(.012,.016,.03),pow(h,.45));
    float g=max(dot(d,normalize(vec3(bdir.x,0.,bdir.z))),0.);
    float glow=pow(g,6.)*exp(-h*3.)*6.+pow(g,40.)*exp(-h*2.)*14.;
    col+=vec3(1.,.42,.12)*glow*.35;
    float c=fbm(vec3(d.xz/(d.y+.25)*1.6,1.3)); float cl=smoothstep(.35,.8,c)*smoothstep(.0,.12,d.y);
    vec3 lit=vec3(.55,.2,.06)*(.25+glow*.5)+vec3(.04,.03,.03);
    col=mix(col,lit*(.4+c),cl*.85);
    gl_FragColor=vec4(col,1.); }` }));
scene.add(sky);

// ---------- the explosion: ray-marched mushroom cloud (stem, rolling cap, base surge) ----------
const boomMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: false, side: THREE.BackSide,
  uniforms: { C: { value: BOOM }, S: { value: BOOM_S } },
  vertexShader: `varying vec3 wp; void main(){ vec4 w=modelMatrix*vec4(position,1.); wp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 C; uniform float S; varying vec3 wp;
  float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}
  float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
  float shape(vec3 q, out float core){
    vec3 cp=q-vec3(0.,.98,0.);
    float cap=length(cp/vec3(.5,.3,.5))*.3-.3;
    float ring=sdTorus(cp+vec3(0.,.06,0.),vec2(.34,.17));
    float stem=max(length(q.xz)-(.085+.05*(1.-q.y)+.04*smoothstep(.7,.95,q.y)),abs(q.y-.45)-.47);
    float base=length((q-vec3(0.,.02,0.))/vec3(.75,.09,.75))*.09-.09;
    float skirt=sdTorus(q-vec3(0.,.35,0.),vec2(.16,.035));
    float d=smin(smin(cap,ring,.08),stem,.12); d=min(d,base); d=smin(d,skirt,.05);
    core=smoothstep(.05,-.12,min(cap,stem+.04));
    return d;
  }
  void main(){
    vec3 ro=cameraPosition, rd=normalize(wp-cameraPosition);
    vec3 oc=(ro-(C+vec3(0.,.6*S,0.)))/S; float b=dot(oc,rd), c=dot(oc,oc)-1.1*1.1, h=b*b-c; if(h<0.) discard;
    float t0=max(-b-sqrt(h),0.), t1=-b+sqrt(h);
    vec3 acc=vec3(0.); float T=1.; const int N=72; float dt=(t1-t0)/float(N);
    for(int i=0;i<N;i++){
      float t=t0+(float(i)+.5)*dt; vec3 q=(ro/S-C/S)+rd*t; float core;
      float d=shape(q,core);
      float n=fbm(q*9.+vec3(0.,-q.y*2.,0.))-.5; float n2=fbm(q*26.)-.5;
      d+=n*.09+n2*.03;
      if(d<0.){
        float dens=clamp(-d*70.,0.,1.)*12.;
        float temp=clamp(core*1.2+(.35-q.y*.15)*smoothstep(.0,.9,q.y)*0.+fbm(q*14.)*.35-.1,0.,1.);
        temp*=mix(1.,.55,smoothstep(1.05,1.3,q.y));
        vec3 fire=mix(vec3(1.,.25,.04),vec3(1.,.62,.22),smoothstep(.35,.7,temp)); fire=mix(fire,vec3(1.,.92,.7),smoothstep(.75,1.,temp));
        vec3 smoke=vec3(.08,.045,.03)*(1.+ (q.y-.5)*.3);
        float glowAmt=pow(temp,1.6)*14.+.6*smoothstep(.2,0.,q.y);
        vec3 em=mix(smoke,fire*glowAmt,smoothstep(.12,.45,temp));
        em+=vec3(.9,.35,.1)*.35*smoothstep(.9,.4,q.y);       // underside lit by the fireball
        float a=1.-exp(-dens*dt*S*.012);
        acc+=T*a*em; T*=1.-a; if(T<.01) break;
      }
    }
    gl_FragColor=vec4(acc,1.-T);
  }` });
const boomVol = new THREE.Mesh(new THREE.SphereGeometry(1.12 * BOOM_S, 48, 32), boomMat); boomVol.position.copy(BOOM).add(new THREE.Vector3(0, .6 * BOOM_S, 0)); boomVol.renderOrder = 2; scene.add(boomVol);
// shock-lit haze around ground zero
const haloMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  vertexShader: `varying vec2 uv0; void main(){ uv0=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec2 uv0; void main(){ vec2 p=uv0-.5; p.y*=1.6; float r=length(p); gl_FragColor=vec4(vec3(1.,.45,.15)*exp(-r*r*14.)*.6,1.); }` });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1500, 900), haloMat); halo.position.copy(BOOM).add(new THREE.Vector3(0, 120, 60)); halo.lookAt(CAM); halo.renderOrder = 1; scene.add(halo);

// ---------- smoke plumes from burning buildings & flames ----------
const plumeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 }, sd: { value: 0 } },
  vertexShader: `varying vec2 uv0; void main(){ uv0=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float k, sd; varying vec2 uv0; void main(){ vec2 p=uv0; float w=mix(.12,.46,p.y); float x=(p.x-.5-sin(p.y*4.+sd)*.08*p.y)/w;
    float n=fbm(vec3(p.x*4.,p.y*3.-sd,sd)); float a=smoothstep(1.,.2,abs(x)+(n-.5)*1.2)*smoothstep(0.,.08,p.y)*smoothstep(1.,.6,p.y);
    vec3 col=mix(vec3(.5,.18,.05)*1.6,vec3(.05,.035,.03),smoothstep(0.,.35,p.y)); gl_FragColor=vec4(col,a*.65*k); }` });
smokeSources.filter(([x, y, z]) => z > -260).slice(0, 14).forEach(([x, y, z, s], i) => { const m = plumeMat.clone(); m.uniforms.sd.value = i * 3.7; const pl = new THREE.Mesh(new THREE.PlaneGeometry(36 * s, 90 * s), m); pl.position.set(x + Math.sign(x) * 8 * s, y + 42 * s, z); pl.lookAt(CAM.x, pl.position.y, CAM.z); pl.rotation.z = -.2; pl.renderOrder = 3; scene.add(pl); });
const flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sd: { value: 0 } },
  vertexShader: `varying vec2 uv0; void main(){ uv0=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float sd; varying vec2 uv0; void main(){ vec2 p=uv0; float n=fbm(vec3(p.x*5.,p.y*4.-sd*2.,sd));
    float w=mix(.42,.05,p.y); float a=smoothstep(w,w*.3,abs(p.x-.5)+(n-.5)*.35)*smoothstep(1.,.0,p.y+(n-.5)*.5);
    vec3 col=mix(vec3(1.,.85,.5),vec3(1.,.3,.05),p.y)*a*7.; gl_FragColor=vec4(col,1.); }` });
fires.forEach(([x, y, z, s], i) => { const m = flameMat.clone(); m.uniforms.sd.value = i * 1.9; const f = new THREE.Mesh(new THREE.PlaneGeometry(3.5 * s, 5 * s), m); f.position.set(x, y + 2.3 * s, z); f.lookAt(CAM.x, f.position.y, CAM.z); f.renderOrder = 4; scene.add(f); });

// ---------- embers / ash in the air ----------
seed = 99;
{ const NP = 900, emb = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 uv0; varying vec3 ic; void main(){ uv0=uv; ic=instanceColor; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 uv0; varying vec3 ic; void main(){ vec2 p=uv0-.5; p.x*=3.; float a=exp(-dot(p,p)*18.); gl_FragColor=vec4(ic*a,1.); }` }), NP);
  const m4 = new THREE.Matrix4(), o = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < NP; i++) { o.position.set(R(-25, 40), R(.3, 28), R(-70, 24)); o.lookAt(CAM); o.rotateZ(R(-1.2, -.6)); const s = R(.02, .06); o.scale.set(s, s * R(2, 5), 1); o.updateMatrix(); emb.setMatrixAt(i, o.matrix);
    const hot = rnd() < .6; col.setRGB(...(hot ? [6, 1.8, .35] : [.25, .22, .2])); emb.setColorAt(i, col); }
  emb.renderOrder = 5; scene.add(emb); }
// ---------- environment for reflections: the scene itself (no robot) ----------
const pmrem = new THREE.PMREMGenerator(renderer);
robot.visible = false; const envRT = pmrem.fromScene(scene, 0, 1, 1000); robot.visible = true;
scene.environment = envRT.texture; scene.environmentIntensity = .9;

// ---------- camera ----------
const camera = new THREE.PerspectiveCamera(40, W / H, .3, 4000);
camera.setFocalLength(Q.get('mm') ? +Q.get('mm') : 28);

// ---------- render: N jittered sub-frames into a float target, averaged on the CPU ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: true, samples: 0 });
const acc = new Float32Array(W * H * 4), buf = new Float32Array(W * H * 4);
const up = new THREE.Vector3(0, 1, 0);
function frame() {
  const fwd = LOOK.clone().sub(CAM).normalize(), rgt = fwd.clone().cross(up).normalize(), upv = rgt.clone().cross(fwd);
  const focus = CAM.clone().add(fwd.clone().multiplyScalar(FOCUS_D)); const AP = +(Q.get('ap') || .05);
  for (let k = 0; k < SUB; k++) {
    const a = k * 2.39996, r = Math.sqrt((k + .5) / SUB) * AP;            // golden-angle aperture disc
    const off = rgt.clone().multiplyScalar(Math.cos(a) * r).add(upv.clone().multiplyScalar(Math.sin(a) * r));
    camera.position.copy(CAM).add(off); camera.up.copy(up); camera.lookAt(focus.clone().add(upv.clone().multiplyScalar(-.9)));
    camera.rotateZ(.018);
    camera.setViewOffset(W, H, ((k * .618) % 1) - .5, ((k * .382 + .25) % 1) - .5, W, H);
    camera.updateMatrixWorld();
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf);
    for (let i = 0; i < acc.length; i++) acc[i] += buf[i];
  }
  renderer.setRenderTarget(null);
  for (let i = 0; i < acc.length; i++) acc[i] /= SUB;
  post();
}
// CPU post: bloom (multi-radius), ACES, grade (teal shadows / orange highlights), CA, vignette, grain
function blur(src, w, h, r) { const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) { let s = 0; for (let x = -r; x <= r; x++) s += src[(y * w + Math.min(w - 1, Math.max(0, x))) * 3 + c];
    for (let x = 0; x < w; x++) { tmp[(y * w + x) * 3 + c] = s / (2 * r + 1); s += src[(y * w + Math.min(w - 1, x + r + 1)) * 3 + c] - src[(y * w + Math.max(0, x - r)) * 3 + c]; } }
  for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[(Math.min(h - 1, Math.max(0, y)) * w + x) * 3 + c];
    for (let y = 0; y < h; y++) { out[(y * w + x) * 3 + c] = s / (2 * r + 1); s += tmp[(Math.min(h - 1, y + r + 1) * w + x) * 3 + c] - tmp[(Math.max(0, y - r) * w + x) * 3 + c]; } }
  return out; }
function post() {
  const s = 4, w = W / s | 0, h = H / s | 0, bright = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let v = 0; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) v += acc[(((H - 1 - (y * s + j)) * W) + x * s + i) * 4 + c]; v /= s * s; bright[(y * w + x) * 3 + c] = Math.max(0, v - 1.0); }
  const b1 = blur(blur(bright, w, h, 3), w, h, 3), b2 = blur(blur(bright, w, h, 14), w, h, 14), b3 = blur(blur(bright, w, h, 48), w, h, 48);
  const out = document.getElementById('out'); out.width = W; out.height = H; const g = out.getContext('2d'); const im = g.createImageData(W, H), d = im.data;
  const EXPO = +(Q.get('ex') || 1.05);
  const aces = v => { v *= .6; return Math.min(1, Math.max(0, (v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14))); };
  seed = 5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W - .5, v = y / H - .5, rr = u * u + v * v; const fx = Math.min(w - 1.001, Math.max(0, x / s - .5)), fy = Math.min(h - 1.001, Math.max(0, y / s - .5)), ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy;
    const bl = (B, c) => { const i0 = (iy * w + ix) * 3 + c, i1 = i0 + w * 3; return (B[i0] * (1 - ax) + B[i0 + 3] * ax) * (1 - ay) + (B[i1] * (1 - ax) + B[i1 + 3] * ax) * ay; };
    const ca = 1 + rr * .006, xr = Math.min(W - 1, Math.max(0, Math.round(W / 2 + (x - W / 2) * ca))), xb = Math.min(W - 1, Math.max(0, Math.round(W / 2 + (x - W / 2) / ca)));
    const src = (xx) => ((H - 1 - y) * W + xx) * 4;
    let col = [acc[src(xr)], acc[src(x) + 1], acc[src(xb) + 2]];
    for (let c = 0; c < 3; c++) col[c] += bl(b1, c) * .25 + bl(b2, c) * .3 + bl(b3, c) * .35;
    col = col.map(c => aces(c * EXPO));
    const L = .2126 * col[0] + .7152 * col[1] + .0722 * col[2];
    const sh = Math.max(0, 1 - L * 2.2), hi = Math.max(0, L * 1.6 - .4);         // split tone
    col[0] += -.012 * sh + .03 * hi; col[1] += .004 * sh + .006 * hi; col[2] += .03 * sh - .03 * hi;
    const vig = 1 - Math.min(.55, rr * 1.15);
    const gr = (rnd() - .5) * .035;
    for (let c = 0; c < 3; c++) d[(y * W + x) * 4 + c] = Math.max(0, Math.min(255, Math.pow(Math.max(0, col[c] * vig + gr), 1 / 2.2) * 255));
    d[(y * W + x) * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
window.RENDER = () => { const t0 = performance.now(); frame(); return performance.now() - t0; };
window.READY = true;
