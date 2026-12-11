// Sky above the clouds at sunset: GPT's jet chased by Argus's jet. Everything flies along -z; clouds wrap around the camera.
import * as THREE from 'three';
import { R, V, reseed, clamp, smooth, hash, noise1, smokeTex, glowSprite, envFrom, camera } from '../core.js';
import { buildJet } from '../argus.js';
import { explosion, tracers, trail } from '../fx.js';

export function build() {
  reseed(21);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(new THREE.Color('#9a5a48'), 700, 3200);
  const skyU = { sun: { value: V(.9, .1, -.6).normalize() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 sun; varying vec3 vD; void main(){ float h = vD.y; vec3 top = vec3(.05,.08,.22), mid = vec3(.55,.25,.18), low = vec3(.8,.42,.26);
      vec3 c = mix(low, mid, smoothstep(-.02, .12, h)); c = mix(c, top, smoothstep(.1, .6, h)); float s = max(0., dot(vD, sun)); c += vec3(3.,1.6,.8) * pow(s, 60.) * 3. + vec3(1.,.5,.25) * pow(s, 6.) * .8; gl_FragColor = vec4(c, 1.); }` }));
  scene.add(dome);
  scene.environment = envFrom('#a06050', [5, 3, 2]); scene.environmentIntensity = .8;
  const sunL = new THREE.DirectionalLight('#ffc890', 4); sunL.position.set(900, 100, -600); scene.add(sunL);
  scene.add(new THREE.HemisphereLight('#6a80c0', '#e09070', .6));
  // cloud sea below + scattered cumulus (sprites), positions wrap relative to the camera
  const clouds = []; const cm = (op, col) => new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(col), transparent: true, depthWrite: false, opacity: op });
  for (let i = 0; i < 220; i++) { const low = i < 170; const s = new THREE.Sprite(cm(low ? .85 : .6, low ? '#b07868' : '#c89080')); const sc = low ? R(160, 320) : R(60, 160); s.scale.set(sc, sc * .55, 1); scene.add(s); clouds.push({ s, x: low ? R(-1200, 1200) : (hash(i * 3) < .5 ? -1 : 1) * R(90, 1200), y: low ? R(-170, -120) : R(-60, 90) + (hash(i) < .5 ? -1 : 1) * 0, z: R(0, 2400), low }); }
  const gpt = buildJet('gpt'), arg = buildJet('arg'); scene.add(gpt, arg);
  const tr = tracers(scene, '#ff4a2a', 60), mTrail = trail(scene, 40, '#e8e0d8', 3, .55), fTrail = trail(scene, 60, '#2a2422', 9, .7);
  const missile = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 2.6, 12), new THREE.MeshStandardMaterial({ color: '#ddd', metalness: .5, roughness: .4 })); b.rotation.x = Math.PI / 2; missile.add(b); const f = glowSprite('#ffb060', 4, 6); f.position.z = 1.6; missile.add(f); } scene.add(missile);
  const booms = [];
  // o: { gpt: {pos, rot:[x,y,z]}, arg: {...}, shots, missile: {path, t0, hit}, boom, fall }
  function update(t, o) {
    const cz = camera.position.z, cx = camera.position.x;
    clouds.forEach(c => { const z = ((c.z - cz) % 2400 + 2400) % 2400 - 2000 + cz; const x = ((c.x - cx) % 2400 + 3600) % 2400 - 1200 + cx; c.s.position.set(x, c.y, z); });
    for (const [j, k] of [[gpt, 'gpt'], [arg, 'arg']]) { const s = o[k]; j.visible = !!s; if (!s) continue; j.position.copy(s.pos); j.rotation.set(...(s.rot || [0, 0, 0])); j.userData.flame.forEach(f => f.scale.set(1, (s.burn ?? 1) * (1 + .2 * noise1(t * 30)), 1)); }
    tr.update(t, o.shots || [], 600, 14);
    if (o.missile) { const m = o.missile; missile.visible = t >= m.t0 && t < m.hit; if (missile.visible) { missile.position.copy(m.path(t)); missile.lookAt(m.path(t + .01)); missile.rotateY(Math.PI); } mTrail.update(Math.min(t, m.hit), m.path, m.t0, .9); } else missile.visible = false;
    if (o.fall) fTrail.update(t, o.fall.path, o.fall.t0, 2.2);
    booms.forEach(b => b.update(t));
  }
  function boom(p, t0, s) { const e = explosion(scene, p, t0, s, { n: 26, smoke: 14, light: .3 }); booms.push(e); return e; }
  return { scene, update, boom, gpt, arg };
}
