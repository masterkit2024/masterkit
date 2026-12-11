// Forest at dusk: a fallen log, Grok and ChatGPT sitting on it, an old warehouse ~50 m behind them (it explodes).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, R, V, reseed, clamp, hash, noise1, envFrom, glowSprite } from '../core.js';
import { explosion, embers } from '../fx.js';
import { buildShell } from '../shells.js';

export function build() {
  reseed(77);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2a3048'); scene.fog = new THREE.FogExp2(new THREE.Color('#3a3a50'), .012);
  scene.environment = envFrom('#2a3048', [3, 2.4, 2]); scene.environmentIntensity = .5;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vD; void main(){ float h = vD.y; vec3 c = mix(vec3(1.1,.55,.35), vec3(.25,.28,.5), smoothstep(0., .35, h)); c = mix(c, vec3(.06,.08,.2), smoothstep(.35, .9, h)); gl_FragColor = vec4(c, 1.); }' }));
  scene.add(sky);
  const grass = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2e3a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${R(30, 80) | 0},${R(60, 110) | 0},${R(20, 50) | 0},.5)`; g.fillRect(R(0, w), R(0, h), 2, R(3, 8)); } }, true, [40, 40]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: grass, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // trees: trunks + stacked cones, merged
  const trunkG = [], leafG = [];
  for (let i = 0; i < 260; i++) { const x = R(-160, 160), z = R(-160, 120); if (Math.abs(x) < 16 && z > -62 && z < 40) continue; if (Math.abs(x) < 30 && z > 0 && z < 30) continue; if (Math.abs(x - 2) < 12 && z < -40 && z > -75) continue;
    const h = R(9, 18); const t = new THREE.CylinderGeometry(.25, .4, h * .4, 7); t.translate(x, h * .2, z); trunkG.push(t);
    for (let k = 0; k < 3; k++) { const c = new THREE.ConeGeometry(h * (.32 - k * .07), h * .42, 8); c.translate(x, h * (.35 + k * .2), z); leafG.push(c); } }
  const trees = new THREE.Mesh(mergeGeometries(trunkG), new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 1 })); trees.castShadow = true; scene.add(trees);
  const leaves = new THREE.Mesh(mergeGeometries(leafG), new THREE.MeshStandardMaterial({ color: '#1e3424', roughness: .9 })); leaves.castShadow = true; leaves.receiveShadow = true; scene.add(leaves);
  // log
  const bark = new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 1 });
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.55, .6, 9, 14), bark); log.rotation.z = Math.PI / 2; log.position.set(0, .55, 0); log.castShadow = log.receiveShadow = true; scene.add(log);
  // warehouse ~50 m behind (z = -55)
  const wh = new THREE.Group(); wh.position.set(2, 0, -56); scene.add(wh);
  const corr = canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 70 + 30 * Math.sin(x / 4) | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.fillRect(x, 0, 1, h); } for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(90,40,20,${R(.1, .4)})`; g.fillRect(R(0, w), R(0, h), R(3, 12), R(10, 60)); } }, true, [4, 1]);
  const whMat = new THREE.MeshStandardMaterial({ map: corr, roughness: .8, metalness: .3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(22, 8, 14), whMat); body.position.y = 4; body.castShadow = true; wh.add(body);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.4, 22.4, 16, 1, false, 0, Math.PI), whMat); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.position.y = 8; roof.castShadow = true; wh.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(6, 5.5), new THREE.MeshStandardMaterial({ color: '#2a2620' })); door.position.set(0, 2.75, 7.02); wh.add(door);
  const lamp = glowSprite('#ffc070', 1.4, 3); lamp.position.set(0, 6.2, 7.3); wh.add(lamp);
  const parts = [body, roof, door];
  // lights
  const sun = new THREE.DirectionalLight('#ffb080', 2.2); sun.position.set(-60, 30, -120); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 400 }); scene.add(sun);
  scene.add(new THREE.HemisphereLight('#7080c0', '#2a2418', .8));
  const fill = new THREE.PointLight('#ffb070', 160, 30, 1.5); fill.position.set(3, 4, 7); scene.add(fill); const fill2 = new THREE.DirectionalLight('#8090d0', .9); fill2.position.set(-10, 8, 20); scene.add(fill2);
  const flies = embers(scene, [40, 4, 40], 120, '#d8ff80', V(0, .5, -10)); flies.pts.material.size = .12;
  const grok = buildShell('grok'), gpt = buildShell('gpt'); scene.add(grok.root, gpt.root);
  grok.root.position.set(-1.6, 0, -.25); gpt.root.position.set(1.8, 0, -.25); grok.root.rotation.y = Math.PI + .12; gpt.root.rotation.y = Math.PI - .12;
  const big = explosion(scene, V(2, 2, -56), 0, 16, { n: 34, smoke: 22, debris: 26, light: .5 });
  const big2 = explosion(scene, V(-6, 6, -54), 0, 11, { n: 24, smoke: 14 });
  // o: { boom (s since detonation or <0), grok:{head, slump}, gpt:{head} }
  function update(t, o = {}) {
    flies.update(t);
    const sit = (hd, k) => ({ hipL: [1.45, 0, .12], hipR: [1.45, 0, .12], kneeL: 1.5, kneeR: 1.5, footL: 0, footR: 0, shL: [.35, 0, .2], shR: [.35, 0, .2], elL: 1.1, elR: 1.1, torso: [.18 + k, 0, 0], head: hd, drop: .42 + k * .2 });
    grok.pose(sit(o.grokHead || [.15, -.15, 0], o.slump ?? .12)); gpt.pose(sit(o.gptHead || [.1, .15, 0], .05));
    grok.root.position.y = 0; gpt.root.position.y = 0;
    const b = o.boom ?? -1; big.update(b < 0 ? -1 : b); big2.update(b < 0 ? -1 : b - .18);
    parts.forEach(p => p.visible = b < .05); lamp.visible = b < .05;
  }
  return { scene, update, grok, gpt };
}
