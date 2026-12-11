// Factory: endless rows of Argus mechs and racks of drones. A red wave runs through them: every eye lights up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { R, V, reseed, clamp, smooth, hash, noise1, envFrom, canvasTex } from '../core.js';
import { buildMech, droneSwarm, droneMats } from '../argus.js';
import { LOGO } from '../shells.js';

function instancify(root, n, scene) {         // root (static) -> one InstancedMesh per material
  root.updateMatrixWorld(true); const by = new Map();
  root.traverse(o => { if (!o.isMesh) return; let g = o.geometry.clone().applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) return; g = g.index ? g.toNonIndexed() : g; (by.get(o.material) || by.set(o.material, []).get(o.material)).push(g); });
  const list = []; for (const [m, gs] of by) { const im = new THREE.InstancedMesh(mergeGeometries(gs), m, n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); list.push(im); }
  return list;
}
export function build() {
  reseed(9);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#020203'); scene.fog = new THREE.FogExp2(new THREE.Color('#06060a'), .018);
  scene.environment = envFrom('#08080c', [1.4, 1.3, 1.2]); scene.environmentIntensity = .5;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#16171a', roughness: .35, metalness: .7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const beam = new THREE.MeshStandardMaterial({ color: '#202226', roughness: .5, metalness: .8 });
  for (let z = 0; z > -260; z -= 12) { const b = new THREE.Mesh(new THREE.BoxGeometry(120, .8, .8), beam); b.position.set(0, 22, z); scene.add(b); for (const x of [-30, 30]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1, 22, 1), beam); p.position.set(x, 11, z); scene.add(p); } }
  // mechs: 7 rows x 24 deep, posed static, eyes are a separate instanced mesh we can colour
  const mech = buildMech(); mech.pose({ hipL: [0, 0, .08], hipR: [0, 0, .08], kneeL: 0, kneeR: 0, shL: [0, 0, .18], shR: [0, 0, .18], elL: .25, elR: .25, head: [.15, 0, 0] });
  const eyeMat = mech.M.logo; mech.root.traverse(o => { if (o.isMesh && (o.material === eyeMat || o.material === mech.M.glow || o.material === mech.M.glowSoft)) o.visible = false; });
  const gone = []; mech.root.traverse(o => { if (o.isMesh && !o.visible) gone.push(o); }); gone.forEach(o => o.parent.remove(o)); mech.root.traverse(o => { if (o.isLight) gone.push(o); });
  const ROWS = [-15, -9, -3, 3, 9, 15], DEEP = 22, N = ROWS.length * DEEP;
  const ims = instancify(mech.root, N, scene);
  const eyeGeo = new THREE.SphereGeometry(.2, 12, 8); eyeGeo.scale(1.6, .7, .5);
  const eyes = new THREE.InstancedMesh(eyeGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), N); eyes.frustumCulled = false; scene.add(eyes);
  const slots = []; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = V(1, 1, 1);
  ROWS.forEach((x, r) => { for (let d = 0; d < DEEP; d++) { const p = V(x + R(-.3, .3), 0, -8 - d * 9 + (r % 2) * 4.5), yaw = x < 0 ? -.03 : .03; q.setFromAxisAngle(V(0, 1, 0), yaw + Math.PI); m4.compose(p, q, s1); const i = slots.length; ims.forEach(im => im.setMatrixAt(i, m4)); slots.push({ p, yaw, dist: Math.hypot(x * .2, p.z + 8) }); } });
  // eye position in mech space: head is high on the rig; measure from the built rig
  const hp = new THREE.Vector3(); mech.J.head.getWorldPosition(hp);
  slots.forEach((s, i) => { m4.compose(V(s.p.x - hp.x, hp.y + .24 * 1.18 * (3.9 / 3.6), s.p.z - hp.z + .42), q.setFromAxisAngle(V(0, 1, 0), s.yaw), s1); eyes.setMatrixAt(i, m4); eyes.setColorAt(i, new THREE.Color(0, 0, 0)); });
  // drone racks overhead
  const sw = droneSwarm(scene, 120); for (let i = 0; i < 120; i++) { const row = i % 4, d = Math.floor(i / 4); sw.set(i, V(-21 + row * 14, 15 + (d % 2) * 1.5, -6 - d * 8.5), 0, 0, 0, 1.3); } sw.commit();
  const droneEye = droneMats.eye;
  // lights: a few cold industrial lamps + red wave lights
  scene.add(new THREE.HemisphereLight('#4a5670', '#080808', .9));
  const lamps = []; for (let z = -10; z > -200; z -= 24) { const l = new THREE.SpotLight('#b8c8ff', 2600, 60, .6, .7, 1.4); l.position.set(0, 21, z); l.target.position.set(0, 0, z); scene.add(l, l.target); lamps.push(l); }
  lamps[0].castShadow = true; lamps[0].shadow.mapSize.set(1024, 1024);
  const red = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ff2a14', 0, 40, 1.4); l.position.set(0, 5, 0); scene.add(l); red.push(l); }
  // wave: front position along -z (metres from start), eyes behind the front are lit
  function update(t, o = {}) {
    const f = o.wave ?? -1, c = new THREE.Color();
    slots.forEach((s, i) => { const k = f < 0 ? 0 : clamp((f - s.dist) / 6); const flick = k > 0 && k < 1 ? (hash(i + Math.floor(t * 30)) > .4 ? 1 : .2) : 1; c.setRGB(3.5 * k * flick, .25 * k * flick, .12 * k * flick); eyes.setColorAt(i, c); });
    eyes.instanceColor.needsUpdate = true;
    droneEye.emissiveIntensity = f < 0 ? 0 : 9 * clamp(f / 120);
    red.forEach((l, i) => { l.position.set((i - 1.5) * 12, 4, -8 - Math.max(0, f - 8) - i * 3); l.intensity = f < 0 ? 0 : 2500; });
  }
  return { scene, update };
}
