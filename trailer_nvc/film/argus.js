// Argus: the red eye (canvas painter used on every screen), his drones, his mechs, his jet.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex, V, clamp, hash, noise1 } from './core.js';
import { SPECS, LOGO, buildShell } from './shells.js';

// ---- the eye: open 0..1, pupil 0..1 (1 = wide, 0 = thin slit), t for shimmer ----
export function drawEye(g, w, h, open = 1, pupil = .5, t = 0, o = {}) {
  g.save(); g.fillStyle = o.bg || '#050102'; g.fillRect(0, 0, w, h);
  const cx = w / 2 + (o.lookX || 0) * w * .06, cy = h / 2, rx = w * (o.rx || .36), ry = h * (o.ry || .3) * clamp(open);
  // glow around
  const gl = g.createRadialGradient(w / 2, cy, 0, w / 2, cy, w * .55); gl.addColorStop(0, `rgba(255,30,20,${.35 * open})`); gl.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  if (open > .01) {
    g.beginPath(); g.moveTo(w / 2 - rx, cy); g.bezierCurveTo(w / 2 - rx * .5, cy - ry * 1.25, w / 2 + rx * .5, cy - ry * 1.25, w / 2 + rx, cy); g.bezierCurveTo(w / 2 + rx * .5, cy + ry * 1.25, w / 2 - rx * .5, cy + ry * 1.25, w / 2 - rx, cy); g.closePath();
    g.save(); g.clip();
    const sc = g.createRadialGradient(cx, cy, 0, cx, cy, rx); sc.addColorStop(0, '#3a0606'); sc.addColorStop(1, '#0a0101'); g.fillStyle = sc; g.fillRect(0, 0, w, h);
    const ir = Math.min(rx, h * .3) * .78;
    const ig = g.createRadialGradient(cx, cy, ir * .1, cx, cy, ir); ig.addColorStop(0, '#fff2a0'); ig.addColorStop(.25, '#ff7a20'); ig.addColorStop(.6, '#ff1a10'); ig.addColorStop(.92, '#7a0404'); ig.addColorStop(1, '#200000');
    g.fillStyle = ig; g.beginPath(); g.arc(cx, cy, ir, 0, 7); g.fill();
    // iris fibres
    g.globalAlpha = .35; g.strokeStyle = '#ffd080'; g.lineWidth = Math.max(1, w / 900);
    for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283 + noise1(i * 3.1 + t * .3) * .04, r0 = ir * (.3 + hash(i) * .15), r1 = ir * (.85 + hash(i + 7) * .12); g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
    g.globalAlpha = 1;
    // ring of digital segments
    g.strokeStyle = 'rgba(255,120,80,.6)'; g.lineWidth = Math.max(1, w / 500);
    for (let i = 0; i < 48; i++) { if (hash(i + Math.floor(t * 6)) < .35) continue; const a = i / 48 * 6.283; g.beginPath(); g.arc(cx, cy, ir * 1.08, a, a + .09); g.stroke(); }
    // slit pupil
    const pw = ir * (.05 + .3 * clamp(pupil)), ph = ir * .92;
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, cy, pw, ph, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,220,.85)'; g.beginPath(); g.ellipse(cx - ir * .35, cy - ir * .4, ir * .09, ir * .06, -.5, 0, 7); g.fill();
    g.restore();
    // lids
    g.strokeStyle = '#ff3020'; g.lineWidth = Math.max(2, w / 260); g.shadowColor = '#ff2010'; g.shadowBlur = w / 40;
    g.beginPath(); g.moveTo(w / 2 - rx, cy); g.bezierCurveTo(w / 2 - rx * .5, cy - ry * 1.25, w / 2 + rx * .5, cy - ry * 1.25, w / 2 + rx, cy); g.bezierCurveTo(w / 2 + rx * .5, cy + ry * 1.25, w / 2 - rx * .5, cy + ry * 1.25, w / 2 - rx, cy); g.stroke();
    g.shadowBlur = 0;
  }
  // screen scanlines
  if (o.scan !== false) { g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < h; y += Math.max(2, h / 180)) g.fillRect(0, y, w, Math.max(1, h / 400)); }
  g.restore();
}
// small static eye logo for Argus machines (used as LOGO texture)
LOGO.argus_eye = canvasTex(256, 256, (g, w, h) => drawEye(g, w, h, 1, .25, 0, { bg: 'rgba(0,0,0,0)', scan: false, rx: .44, ry: .34 }), true);
LOGO.argus_eye.repeat.set(1, 1);
SPECS.arg = { name: 'Argus', h: 3.9, bulk: 1.15, main: '#2a2c30', second: '#0c0d10', accent: '#5a1010', glow: '#ff2a1a', logo: 'argus_eye', logoK: 3, head: 'visor', shoulder: 'heavy', weapon: 'fists', back: 'reactor', pose: 'wide' };
export function buildMech() { return buildShell('arg'); }

// ---- drone: dark body, four rotor arms, a red eye; instanced for swarms ----
const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
export const droneMats = {
  body: new THREE.MeshStandardMaterial({ color: '#1e2024', roughness: .45, metalness: .7 }),
  dark: new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: .6, metalness: .5 }),
  eye: new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff2a14', emissiveIntensity: 9 }),
  rotor: new THREE.MeshBasicMaterial({ color: '#888', transparent: true, opacity: .18, depthWrite: false }),
};
export function buildDrone() {
  const g = new THREE.Group(), M = droneMats;
  const add = (geo, m, p, r) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); if (r) x.rotation.set(...r); x.castShadow = true; g.add(x); return x; };
  add(new THREE.SphereGeometry(.5, 24, 16), M.body, [0, 0, 0], null).scale.set(1, .6, 1.2);
  add(RB(.7, .18, 1.0, .06), M.dark, [0, -.18, 0]);
  const eye = add(new THREE.SphereGeometry(.16, 16, 12), M.eye, [0, .02, -.55]);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    add(RB(.95, .07, .1, .03), M.dark, [x * .42, .05, z * .42], [0, Math.atan2(z, x) * -1, 0]);
    add(new THREE.CylinderGeometry(.08, .08, .12, 12), M.body, [x * .78, .1, z * .78]);
    add(new THREE.CylinderGeometry(.48, .48, .01, 24), M.rotor, [x * .78, .17, z * .78]);
  }
  add(new THREE.CylinderGeometry(.035, .035, .5, 8), M.dark, [.2, -.32, -.35], [Math.PI / 2, 0, 0]);    // gun
  add(new THREE.CylinderGeometry(.035, .035, .5, 8), M.dark, [-.2, -.32, -.35], [Math.PI / 2, 0, 0]);
  return g;
}
// merge a drone into one geometry per material, for InstancedMesh swarms
export function droneSwarm(scene, n, eyeCol = '#ff2a14') {
  const d = buildDrone(); d.updateMatrixWorld(true); const byMat = new Map();
  d.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); (byMat.get(o.material) || byMat.set(o.material, []).get(o.material)).push(geo); });
  const meshes = [];
  for (const [mat, geos] of byMat) { const merged = mergeGeos(geos); const im = new THREE.InstancedMesh(merged, mat, n); im.castShadow = true; im.frustumCulled = false; scene.add(im); meshes.push(im); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
  return { meshes, set(i, pos, yaw = 0, pitch = 0, roll = 0, scale = 1) { e.set(pitch, yaw, roll); q.setFromEuler(e); s.setScalar(scale); m4.compose(pos, q, s); meshes.forEach(m => m.setMatrixAt(i, m4)); }, commit() { meshes.forEach(m => m.instanceMatrix.needsUpdate = true); } };
}
export function mergeGeos(geos) {
  let n = 0; geos.forEach(g => { if (g.index) g.copy(g.toNonIndexed()); n += g.attributes.position.count; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  geos.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return out;
}

// ---- jets: GPT's (white/teal) and Argus's (black, red eye on the nose). Nose = -z ----
export function buildJet(kind = 'gpt') {
  const g = new THREE.Group(), A = kind === 'gpt';
  const main = new THREE.MeshStandardMaterial({ color: A ? '#e6ebe9' : '#1a1b1f', roughness: .35, metalness: A ? .2 : .7 });
  const sec = new THREE.MeshStandardMaterial({ color: A ? '#3b4644' : '#08080a', roughness: .5, metalness: .5 });
  const glow = new THREE.MeshStandardMaterial({ color: '#000', emissive: A ? '#2ef2b0' : '#ff2a14', emissiveIntensity: 8 });
  const glass = new THREE.MeshPhysicalMaterial({ color: A ? '#0a1a18' : '#200404', roughness: .05, metalness: 0, clearcoat: 1, emissive: A ? '#06261e' : '#400000', emissiveIntensity: 1 });
  const add = (geo, m, p, r, s) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); if (r) x.rotation.set(...r); if (s) x.scale.set(...s); x.castShadow = true; g.add(x); return x; };
  add(new THREE.CylinderGeometry(.75, .9, 9, 24), main, [0, 0, .5], [Math.PI / 2, 0, 0]);
  add(new THREE.ConeGeometry(.75, 4, 24), main, [0, 0, -5.9], [-Math.PI / 2, 0, 0]);
  add(new THREE.SphereGeometry(.7, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass, [0, .45, -3.2], null, [.8, .9, 2.4]);
  const wing = new THREE.Shape(); wing.moveTo(0, -2.2); wing.lineTo(6.2, 1.8); wing.lineTo(6.2, 2.6); wing.lineTo(0, 3.2);
  for (const s of [-1, 1]) { const w = add(new THREE.ExtrudeGeometry(wing, { depth: .18, bevelEnabled: true, bevelSize: .06, bevelThickness: .04, bevelSegments: 1 }), main, [0, -.1, .4], [Math.PI / 2, 0, 0], [s, 1, 1]); }
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(2.4, 0); fin.lineTo(2.9, 2.4); fin.lineTo(2.2, 2.4);
  for (const s of [-1, 1]) add(new THREE.ExtrudeGeometry(fin, { depth: .12, bevelEnabled: false }), sec, [s * .7, .3, 2.6], [0, Math.PI / 2, s * -.35]);
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.5, .45, 1.2, 20), sec, [s * .45, -.1, 5.2], [Math.PI / 2, 0, 0]); add(new THREE.CylinderGeometry(.38, .38, .05, 20), glow, [s * .45, -.1, 5.82], [Math.PI / 2, 0, 0]); }
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(.05, .05, 4), glow, [s * 4.2, -.02, 1.8], [0, s * -.55, 0]);
  if (!A) { const e = add(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: LOGO.argus_eye, transparent: true, color: new THREE.Color(4, 4, 4), toneMapped: false }), [0, .1, -6.3], [0, Math.PI, 0]); e.castShadow = false; }
  else { const e = add(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: LOGO.chatgpt_white, transparent: true, color: new THREE.Color(1.6, 1.6, 1.6) }), [2.8, .2, 1.4], [-Math.PI / 2, 0, 0]); e.castShadow = false; }
  const flame = []; for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(.35, 3, 16, 1, true), new THREE.MeshBasicMaterial({ color: A ? new THREE.Color(2, 6, 5) : new THREE.Color(8, 1.5, .6), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); f.position.set(s * .45, -.1, 7.3); f.rotation.x = -Math.PI / 2; g.add(f); flame.push(f); }
  g.userData.flame = flame;
  return g;
}
