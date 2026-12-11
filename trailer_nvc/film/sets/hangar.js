// Hangar: seven shells in a row, a spotlight clicks on over each one, partners (2D) beside them.
import * as THREE from 'three';
import { canvasTex, R, V, billboard, faceCam, glowSprite, clamp, smooth } from '../core.js';
import { buildShell, idlePose, SPECS } from '../shells.js';
import { CAST, paintHero, idle2D } from '../people.js';

export const ORDER = ['gpt', 'grok', 'cl', 'gem', 'ds', 'al', 'dv'];
export function build() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color('#0b0e14'), .02); scene.background = new THREE.Color('#030407');
  const concrete = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#6a6a68'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) { const v = 100 + R(-30, 30) | 0; g.fillStyle = `rgba(${v},${v},${v - 4},${R(.05, .18)})`; g.beginPath(); g.arc(R(0, w), R(0, h), R(1, 18), 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(20,18,16,${R(.05, .15)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(20, 120), R(10, 60), R(0, 3), 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,30,30,.7)'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); }
  }, true, [8, 8]);
  const concreteR = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#909090'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(20,20,20,${R(.2, .6)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(5, 60), R(3, 30), R(0, 3), 0, 7); g.fill(); } }, false, [10, 10]);
  const corrug = canvasTex(512, 512, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 40 + 26 * Math.sin(x / w * Math.PI * 2 * 16) | 0; g.fillStyle = `rgb(${v},${v + 2},${v + 6})`; g.fillRect(x, 0, 1, h); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,40,25,${R(.05, .2)})`; g.fillRect(R(0, w), R(0, h), R(2, 6), R(20, 120)); } }, true, [6, 2]);
  const add = (geo, mat, pos, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m; };
  const floor = add(new THREE.PlaneGeometry(120, 80), new THREE.MeshStandardMaterial({ map: concrete, roughnessMap: concreteR, roughness: 1, metalness: 0 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); floor.castShadow = false;
  const wallMat = new THREE.MeshStandardMaterial({ map: corrug, roughness: .6, metalness: .6 });
  add(new THREE.PlaneGeometry(120, 30), wallMat, [0, 15, 9], [0, Math.PI, 0]);
  const beamMat = new THREE.MeshStandardMaterial({ color: '#2c2e33', roughness: .5, metalness: .8 });
  for (let x = -30; x <= 30; x += 6) add(new THREE.BoxGeometry(.4, 24, .4), beamMat, [x, 12, 8.6]);
  for (let x = -30; x <= 30; x += 3.4) add(new THREE.BoxGeometry(.25, .5, 30), beamMat, [x, 13, -5]);
  add(new THREE.BoxGeometry(70, .6, .4), beamMat, [0, 12.5, 2]); add(new THREE.BoxGeometry(70, .6, .4), beamMat, [0, 12.5, -6]);
  const markMat = new THREE.MeshStandardMaterial({ color: '#b8a040', roughness: .7 });
  scene.add(new THREE.HemisphereLight('#3a4560', '#0a0a0c', .25));
  const key = new THREE.DirectionalLight('#9ab0ff', .35); key.position.set(-8, 10, -12); scene.add(key);
  // environment for reflections
  { const renderer = null; }
  const SPACE = 3.9, units = [];
  ORDER.forEach((id, i) => {
    const x = (3 - i) * SPACE, z = (i % 2) * 1.1;
    const sh = buildShell(id); sh.root.position.set(x, 0, z); sh.root.rotation.y = (i - 3) * .07; scene.add(sh.root);
    const s = new THREE.SpotLight('#fff1e0', 0, 22, .34, .55, 1.6); s.position.set(x, 12.2, z - .6); s.target.position.set(x, 0, z); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.0004; scene.add(s, s.target);
    const coneMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { col: { value: new THREE.Color('#fff1e0') }, k: { value: 0 } },
      vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 col; uniform float k; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float t = clamp((vY + 6.) / 12., 0., 1.); float edge = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(col * .05 * k * edge * (.25 + .75 * t), 1.); }` });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.1, 12, 48, 1, true), coneMat); cone.position.set(x, 6.2, z - .3); scene.add(cone);
    add(new THREE.CylinderGeometry(.35, .5, .5, 24), beamMat, [x, 12.4, z - .6]);
    const lens = new THREE.MeshBasicMaterial({ color: '#000' }); add(new THREE.CylinderGeometry(.42, .42, .02, 24), lens, [x, 12.14, z - .6]);
    const rim = new THREE.PointLight(SPECS[id].glow, 0, 7, 2); rim.position.set(x - .8, 2.6, z + 1.6); scene.add(rim);
    for (let k = 0; k < 2; k++) add(new THREE.BoxGeometry(2.6, .005, .1), markMat, [x, .003, z + (k ? 1.4 : -1.4)]);
    const bb = billboard(768, 2.6); bb.mesh.position.set(x - 1.55, 0, z - .95); scene.add(bb.mesh);
    units.push({ id, sh, spot: s, coneMat, lens, rim, bb, x, z });
  });
  // haze
  { const n = 3000, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = R(-16, 16); pos[i * 3 + 1] = R(0, 11); pos[i * 3 + 2] = R(-6, 6); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#c8d0e0', size: .014, transparent: true, opacity: .3, depthWrite: false }))); }

  // on[i] = time the i-th light clicked on (seconds, shot-local) or null; link = neuro-link flash 0..1; t = local time
  function update(t, on, link = 0) {
    units.forEach((u, i) => {
      const k = on[i] == null ? 0 : clamp((t - on[i]) / .06) * (1 + .25 * Math.exp(-(t - on[i]) * 6));   // snap on + slight overshoot
      const flick = on[i] != null && t - on[i] < .25 ? (Math.sin((t - on[i]) * 90) > .2 ? 1 : .35) : 1;
      u.spot.intensity = 1100 * k * flick; u.coneMat.uniforms.k.value = k * flick; u.lens.color.setScalar(6 * k * flick);
      const wake = on[i] == null ? 0 : smooth(.15, .9, t - on[i]);
      u.rim.intensity = 14 * wake;
      u.sh.M.glow.emissiveIntensity = 7 * wake * (1 + link * 1.5); u.sh.M.glowSoft.emissiveIntensity = 2.5 * wake * (1 + link);
      u.sh.M.logo.opacity = wake; u.sh.glowLight.intensity = 1.2 * wake;
      u.sh.pose(idlePose(t + i, { head: [.06 * (1 - wake), 0, 0] }));
      const P = idle2D(u.id, t + i * .7); const vis = k > .02 ? 1 : 0; u.bb.mesh.visible = !!vis;
      if (vis) { paintHero(u.bb, CAST[u.id], P, 2.6, { rim: CAST[u.id].glow }); u.bb.light(.35 + .5 * k + link * .4); faceCam(u.bb.mesh); }
    });
  }
  return { scene, units, update };
}
