// Desert canyon: a mesa edge at z = 0 (ground for z > 0), a kilometre-deep gorge beyond (z < 0), the far wall at z = -140.
import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { canvasTex, R, V, reseed, clamp, hash, noise1, envFrom, smokeSprite, billboard } from '../core.js';
import { explosion, embers } from '../fx.js';
import { buildShell } from '../shells.js';
import { buildMech } from '../argus.js';

export function build() {
  reseed(33);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#d89a68'); scene.fog = new THREE.Fog(new THREE.Color('#d8a070'), 120, 1600);
  scene.environment = envFrom('#c08060', [6, 4.6, 3.4]); scene.environmentIntensity = .7;
  const pn = new ImprovedNoise();
  const rock = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b06a40'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { const v = 150 + 40 * Math.sin(y * .09) + R(-20, 20) | 0; g.fillStyle = `rgba(${v},${v * .6 | 0},${v * .38 | 0},.55)`; g.fillRect(0, y, w, 3); } for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(60,30,20,${R(.05, .2)})`; g.fillRect(R(0, w), R(0, h), R(1, 4), R(1, 4)); } }, true, [6, 6]);
  const mat = new THREE.MeshStandardMaterial({ map: rock, roughness: .95, vertexColors: false });
  function terrain(w, d, seg, fn, pos) { const g = new THREE.PlaneGeometry(w, d, seg, seg); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + pos.x, z = p.getZ(i) + pos.z; p.setY(i, fn(x, z)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.copy(pos); m.position.y = 0; m.receiveShadow = m.castShadow = true; scene.add(m); return m; }
  // near mesa (z > 0) with the cliff edge; far wall (z < -140); canyon floor far below
  terrain(600, 400, 160, (x, z) => z < 2 ? -300 * Math.min(1, (2 - z) / 6) + pn.noise(x * .05, 0, z * .05) * 3 : pn.noise(x * .02, 1, z * .02) * 2.5 + Math.max(0, (z - 120)) * .15, V(0, 0, 200));
  terrain(800, 400, 120, (x, z) => z > -142 ? -300 * Math.min(1, (z + 142) / 8) + pn.noise(x * .04, 2, z * .04) * 6 : 8 + pn.noise(x * .02, 3, z * .02) * 10, V(0, 0, -340));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 300), new THREE.MeshStandardMaterial({ color: '#6a3a24', roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -620, -70); scene.add(floor);
  // canyon walls: stacked rock shelves down the cliff (front face visible from the jump)
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(R(20, 60), R(20, 80), R(6, 14)), mat); b.position.set(R(-260, 260), -R(20, 560), -R(140, 150)); b.castShadow = true; scene.add(b); const c = b.clone(); c.position.set(R(-260, 260), -R(20, 560), R(-4, 2)); scene.add(c); }
  // distant mesas
  for (let i = 0; i < 18; i++) { const h = R(60, 220); const m = new THREE.Mesh(new THREE.CylinderGeometry(R(30, 80), R(50, 110), h, 9), mat); m.position.set(R(-900, 900), h / 2 - 30, R(-500, -1300)); scene.add(m); }
  const sun = new THREE.DirectionalLight('#ffe0b0', 4.2); sun.position.set(-160, 200, 120); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 700 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#a8c0ff', '#b07040', 1.1));
  const dust = embers(scene, [120, 30, 120], 1200, '#e8c8a0', V(0, 0, 30)); dust.pts.material.size = .06; dust.pts.material.blending = THREE.NormalBlending; dust.pts.material.color.set('#c8a080');
  const grok = buildShell('grok'); scene.add(grok.root);
  const mechs = []; for (let i = 0; i < 4; i++) { const m = buildMech(); scene.add(m.root); mechs.push(m); }
  const dan = billboard(768, 2.6); scene.add(dan.mesh);
  const booms = []; function boom(p, t0, s, o) { const e = explosion(scene, p, t0, s, Object.assign({ smokeCol: '#5a4030', light: .5 }, o)); booms.push(e); return e; }
  function update(t, o = {}) { sun.target.position.copy(o.focus || V(0, 0, 20)); sun.position.copy(sun.target.position).add(V(-160, 200, 120)); dust.update(t); booms.forEach(b => b.update(t)); }
  return { scene, update, grok, mechs, dan, boom };
}
