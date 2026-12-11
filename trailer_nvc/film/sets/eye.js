// Extreme close-up of Argus's eye on a giant LED screen (pixel grid visible), then the eye "splits" into the network.
import * as THREE from 'three';
import { V, clamp, smooth, ease, noise1, hash } from '../core.js';
import { drawEye } from '../argus.js';

export function build() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#000');
  const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const u = { map: { value: tex }, k: { value: 3 }, grid: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float k, grid; varying vec2 vUv;
    void main(){ vec2 px = vUv * vec2(640., 360.); vec2 f = fract(px); vec2 cell = (floor(px) + .5) / vec2(640., 360.);
      vec3 c = texture2D(map, mix(vUv, cell, grid)).rgb; c = pow(c, vec3(2.2));
      float m = smoothstep(.0, .18, f.x) * smoothstep(1., .82, f.x) * smoothstep(.0, .18, f.y) * smoothstep(1., .82, f.y);
      vec3 sub = vec3(smoothstep(.0,.33,f.x)*smoothstep(.45,.33,f.x), smoothstep(.33,.5,f.x)*smoothstep(.75,.6,f.x), smoothstep(.6,.75,f.x)*smoothstep(1.,.85,f.x));
      c *= mix(vec3(1.), (m * .6 + .4) * (sub * 1.8 + .25), grid);
      gl_FragColor = vec4(c * k, 1.); }` });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), mat); scene.add(screen);
  // network flash: red lines racing outward on a dark grid (shown at the end of the shot)
  const lines = []; const lm = new THREE.LineBasicMaterial({ color: new THREE.Color(8, .6, .3), transparent: true, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 160; i++) { const a = hash(i) * 6.283, pts = [V(0, 0, .05)]; let p = V(0, 0, .05); for (let k = 0; k < 8; k++) { const step = .5 + hash(i * 3 + k) * .9; const turn = (k % 2 ? 0 : 1); p = p.clone().add(turn ? V(Math.cos(a) * step, 0, 0) : V(0, Math.sin(a) * step, 0)); pts.push(p); }
    const geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setDrawRange(0, 0); const l = new THREE.Line(geo, lm); scene.add(l); lines.push({ l, n: pts.length, d: hash(i * 7) * .25 }); }
  function update(t, o = {}) {
    drawEye(g, 1600, 900, o.open ?? 1, o.pupil ?? .5, t, { lookX: o.lookX || 0, scan: false, rx: .42, ry: .36 });
    tex.needsUpdate = true; u.k.value = (o.bright ?? 3) * (1 + .03 * noise1(t * 20)); u.grid.value = o.grid ?? 1;
    const sp = o.split ?? -1; lines.forEach(L => { const k = sp < 0 ? 0 : clamp((sp - L.d) * 2.2); L.l.geometry.setDrawRange(0, Math.floor(k * L.n)); L.l.visible = k > 0; });
    lm.opacity = sp < 0 ? 0 : 1;
  }
  return { scene, update };
}
