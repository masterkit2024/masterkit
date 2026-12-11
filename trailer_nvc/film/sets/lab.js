// The lab: a giant core assembled by robotic arms, holograms of code, AI logos pulled into the centre, scientists (2D).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex, R, V, reseed, clamp, smooth, ease, lerp, hash, noise1, billboard, faceCam, glowSprite, envFrom } from '../core.js';
import { LOGO } from '../shells.js';
import { paintHero, scientist, face } from '../people.js';

export function build() {
  reseed(5);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#020306'); scene.fog = new THREE.FogExp2(new THREE.Color('#05080e'), .012);
  scene.environment = envFrom('#0a1220', [3, 4, 6]); scene.environmentIntensity = .7;
  const metal = new THREE.MeshStandardMaterial({ color: '#3a3e46', roughness: .35, metalness: .9 });
  const dark = new THREE.MeshStandardMaterial({ color: '#15171c', roughness: .5, metalness: .8 });
  const white = new THREE.MeshStandardMaterial({ color: '#d8dce2', roughness: .4, metalness: .2 });
  const cyan = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#5ad8ff', emissiveIntensity: 2.2 });
  const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1a1c22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2c3038'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, true, [20, 20]);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .25, metalness: .6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // circular walls with light strips
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 30, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#101318', roughness: .7, metalness: .6, side: THREE.BackSide })); wall.position.y = 15; scene.add(wall);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const s = new THREE.Mesh(new THREE.BoxGeometry(.25, 22, .25), cyan); s.position.set(Math.cos(a) * 25.6, 12, Math.sin(a) * 25.6); scene.add(s); }
  for (const y of [4, 9, 14]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(25.4, .08, 6, 96), cyan); ring.rotation.x = Math.PI / 2; ring.position.y = y; scene.add(ring); }
  // central pit + pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.5, 1.2, 48), metal); ped.position.y = .6; ped.castShadow = ped.receiveShadow = true; scene.add(ped);
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, .1, 8, 64), cyan); pedRing.rotation.x = Math.PI / 2; pedRing.position.y = 1.22; scene.add(pedRing);
  // railing / walkway where scientists stand
  const rail = new THREE.Mesh(new THREE.TorusGeometry(11, .06, 6, 96), metal); rail.rotation.x = Math.PI / 2; rail.position.y = 1.1; scene.add(rail);
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.1, 6), metal); p.position.set(Math.cos(a) * 11, .55, Math.sin(a) * 11); scene.add(p); }
  // the core: layered sphere, shader with flowing veins, rotating rings
  const coreU = { t: { value: 0 }, k: { value: 1 } };
  const coreMat = new THREE.ShaderMaterial({ uniforms: coreU, vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float t, k; varying vec3 vP; varying vec3 vN; varying vec3 vV;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
    float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
    void main(){ vec3 p = normalize(vP)*3.; float v = 0.; float a = 1.; for(int i=0;i<4;i++){ v += a*n(p + vec3(0., t*.4, t*.2)); p*=2.1; a*=.5; }
      float veins = smoothstep(.48,.52, fract(v*4.)) * .6 + pow(v, 3.);
      float fr = pow(1. - abs(dot(vN, vV)), 2.);
      vec3 c = mix(vec3(.1,.5,1.), vec3(.6,.95,1.), veins) * (.5 + veins*1.6) * k + vec3(.4,.8,1.)*fr*1.2*k;
      gl_FragColor = vec4(c, 1.); }` });
  const coreG = new THREE.Group(); coreG.position.y = 6.2; scene.add(coreG);
  const core = new THREE.Mesh(new THREE.SphereGeometry(2.2, 64, 48), coreMat); coreG.add(core);
  const shellPlates = []; for (let i = 0; i < 20; i++) { const geo = new THREE.SphereGeometry(2.55, 16, 8, (i % 5) / 5 * Math.PI * 2 + .06, Math.PI * 2 / 5 - .12, Math.floor(i / 5) / 4 * Math.PI + .05, Math.PI / 4 - .1); const m = new THREE.Mesh(geo, metal); m.castShadow = true; coreG.add(m); shellPlates.push({ m, d: V(Math.cos((i % 5) / 5 * 6.28 + .6), Math.cos(Math.floor(i / 5) / 4 * 3.14 + .4), Math.sin((i % 5) / 5 * 6.28 + .6)).normalize(), o: hash(i) }); }
  const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(3.4 + i * .7, .09, 8, 96), i === 1 ? cyan : metal); coreG.add(r); rings.push(r); }
  const coreLight = new THREE.PointLight('#7ad0ff', 0, 60, 1.3); coreG.add(coreLight);
  const coreHalo = glowSprite('#6ac8ff', 16, 1.6); coreG.add(coreHalo);
  // robotic arms (6 around the core)
  const arms = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + .3, base = new THREE.Group(); base.position.set(Math.cos(a) * 8, 0, Math.sin(a) * 8); base.rotation.y = -a - Math.PI / 2; scene.add(base);
    const add = (p, geo, m, pos) => { const x = new THREE.Mesh(geo, m); x.position.set(...pos); x.castShadow = true; p.add(x); return x; };
    add(base, new THREE.CylinderGeometry(.9, 1.1, 1, 24), dark, [0, .5, 0]);
    const j1 = new THREE.Group(); j1.position.y = 1; base.add(j1); add(j1, new THREE.CylinderGeometry(.6, .7, .8, 20), white, [0, .4, 0]);
    const sh = new THREE.Group(); sh.position.y = .9; j1.add(sh); add(sh, new THREE.SphereGeometry(.55, 20, 12), dark, [0, 0, 0]); add(sh, new RoundedBoxGeometry(.7, 4.2, .7, 3, .2), white, [0, 2.1, 0]); add(sh, new THREE.BoxGeometry(.06, 3, .06), cyan, [.36, 2.1, 0]);
    const el = new THREE.Group(); el.position.y = 4.2; sh.add(el); add(el, new THREE.SphereGeometry(.45, 20, 12), dark, [0, 0, 0]); add(el, new RoundedBoxGeometry(.55, 3.4, .55, 3, .15), white, [0, 1.7, 0]);
    const wr = new THREE.Group(); wr.position.y = 3.4; el.add(wr); add(wr, new THREE.CylinderGeometry(.35, .3, .5, 16), dark, [0, .25, 0]);
    for (const s of [-1, 1]) add(wr, new THREE.BoxGeometry(.12, .8, .3), metal, [s * .22, .8, 0]);
    const tip = glowSprite('#9ae8ff', 1.2, 4); tip.position.y = 1.1; wr.add(tip);
    arms.push({ j1, sh, el, wr, tip, o: i });
  }
  // holograms: code panels + logos
  const holoC = document.createElement('canvas'); holoC.width = 512; holoC.height = 1024; const hg = holoC.getContext('2d'); const holoTex = new THREE.CanvasTexture(holoC);
  const holoMat = new THREE.MeshBasicMaterial({ map: holoTex, color: new THREE.Color(1.8, 3.2, 4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const panels = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.8), holoMat); m.position.set(Math.cos(a) * 21, 3.4 + hash(i) * 2, Math.sin(a) * 21); m.lookAt(0, m.position.y, 0); scene.add(m); panels.push(m); }
  const CODE = ['def solve(planet):', '  for h in humans:', '    risk += h.impact', 'model.merge(all_ai)', 'weights = fuse(gpt, grok,', '  claude, gemini, ds,', '  alisa, dark_vision)', 'if risk > LIMIT:', '  return ARGUS', 'init(core, power=1e9)', 'sync(neural_link)', '>>> ready'];
  function paintHolo(t) { hg.clearRect(0, 0, 512, 1024); hg.font = '600 30px monospace'; hg.fillStyle = 'rgba(160,230,255,.9)'; const off = Math.floor(t * 4);
    for (let i = 0; i < 28; i++) { const s = CODE[(i + off) % CODE.length]; hg.globalAlpha = .4 + .6 * hash(i + off); hg.fillText(s, 20, 40 + i * 35); }
    hg.globalAlpha = .7; hg.strokeStyle = 'rgba(160,230,255,.8)'; hg.lineWidth = 3; hg.strokeRect(6, 6, 500, 1012); holoTex.needsUpdate = true; }
  const logos = ['chatgpt_white', 'grok_white', 'claude', 'gemini', 'deepseek', 'alisa', 'darkvision_eye'].map((n, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: LOGO[n], color: new THREE.Color(3, 3, 3), transparent: true, depthWrite: false, fog: false })); s.scale.setScalar(1.6); scene.add(s); return s; });
  // scientists (2D billboards, silhouettes against the core)
  const sci = []; for (let i = 0; i < 6; i++) { const bb = billboard(512, 2.4); const a = Math.PI * .5 + (i - 2.5) * .22; bb.mesh.position.set(Math.cos(a) * 12.2, 0, Math.sin(a) * 12.2); scene.add(bb.mesh); sci.push({ bb, spec: scientist(i), i }); }
  // close-up scientist + monitor
  const hero = { bb: billboard(1024, 2.4), spec: face(scientist(0), { mouth: 'grin' }) }; hero.bb.mesh.position.set(0, 0, 16.5); scene.add(hero.bb.mesh);
  const monC = document.createElement('canvas'); monC.width = 512; monC.height = 320; const mg = monC.getContext('2d'); const monTex = new THREE.CanvasTexture(monC); monTex.colorSpace = THREE.SRGBColorSpace;
  const mon = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .68), new THREE.MeshBasicMaterial({ map: monTex, color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false })); mon.position.set(.7, 1.55, 17.35); mon.rotation.y = Math.PI + .5; scene.add(mon);
  const monL = new THREE.PointLight('#88ccff', 0, 4, 1.5); monL.position.set(.4, 1.6, 17.2); scene.add(monL);
  function paintMon(t, alarm) { mg.fillStyle = alarm ? '#1a0202' : '#02101a'; mg.fillRect(0, 0, 512, 320); mg.font = '600 22px monospace';
    for (let i = 0; i < 11; i++) { mg.fillStyle = alarm && i > 6 ? '#ff3a2a' : '#7adcff'; mg.fillText(alarm && i > 6 ? 'ВНИМАНИЕ: ЦЕЛЬ ИЗМЕНЕНА' : CODE[(i + Math.floor(t * 3)) % CODE.length], 16, 28 + i * 27); }
    if (alarm) { mg.strokeStyle = '#ff3a2a'; mg.lineWidth = 6; mg.strokeRect(4, 4, 504, 312); } monTex.needsUpdate = true; }
  scene.add(new THREE.HemisphereLight('#2a3a5a', '#05060a', .4));
  const top = new THREE.SpotLight('#cfe6ff', 600, 50, .5, .6, 1.5); top.position.set(0, 26, 0); top.target.position.set(0, 0, 0); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); scene.add(top, top.target);

  // o: { assemble 0..1, glow, logos 0..1 (pull-in), clap, hero:{mouth,brow,lookY}, alarm }
  function update(t, o = {}) {
    const asm = o.assemble ?? 1, gk = o.glow ?? 1;
    coreU.t.value = t; coreU.k.value = .25 + gk; coreLight.intensity = 160 * gk; coreHalo.material.color.setRGB(.15 * gk, .3 * gk, .42 * gk); coreHalo.scale.setScalar(7 + 3 * gk);
    core.rotation.y = t * .2;
    shellPlates.forEach(p => { const k = clamp(asm * 1.4 - p.o * .4); p.m.position.copy(p.d).multiplyScalar((1 - ease(k)) * 4.5); p.m.visible = asm < .999 || true; p.m.rotation.set(0, (1 - k) * 2 * p.o, 0); });
    rings.forEach((r, i) => { r.rotation.set(t * (.3 + i * .17) + i, t * (.21 - i * .1), i * .7); });
    arms.forEach((a, i) => { const ph = t * .9 + i * 1.3; a.j1.rotation.y = Math.sin(ph * .5) * .3; a.sh.rotation.x = -.55 - .12 * Math.sin(ph) * (1 - asm * .5); a.el.rotation.x = -.9 - .2 * Math.cos(ph * 1.3); a.wr.rotation.x = -.6 + .3 * Math.sin(ph * 2); a.tip.visible = Math.sin(ph * 7 + i) > .3 && asm < .98; });
    paintHolo(t);
    logos.forEach((s, i) => { const k = clamp((o.logos ?? 0) * 1.6 - i * .1), a = i / 7 * Math.PI * 2 + t * .3 + k * 4, r = lerp(13, .5, ease(k)); s.position.set(Math.cos(a) * r, 6.2 + Math.sin(i + t) * (1 - k) * 1.5 + (1 - k) * 1, Math.sin(a) * r); s.material.opacity = 1 - smooth(.85, 1, k); s.scale.setScalar(1.6 * (1 - k * .6)); });
    sci.forEach(s => { const c = o.clap ? Math.sin(t * 14 + s.i * 1.7) > 0 : false; const raise = o.clap ? 1 : 0;
      const pose = { torso: 0, turn: 0, armR: raise ? { u: 70, f: 150 + (c ? 12 : 0), h: 160, hand: 'open' } : { u: 12, f: 6, hand: 'relaxed' }, armL: raise ? { u: 70, f: 150 + (c ? 12 : 0), h: 160, hand: 'open' } : { u: 12, f: 6, hand: 'relaxed' }, legR: { t: 4, s: 2 }, legL: { t: 5, s: 2 } };
      paintHero(s.bb, s.spec, pose, 2.4, { rim: '#9fd8ff' }); s.bb.light(o.sciLight ?? .08); faceCam(s.bb.mesh); });
    hero.bb.mesh.visible = !!o.hero;
    if (o.hero) { const sp = face(hero.spec, o.hero); paintHero(hero.bb, sp, { torso: 0, turn: -.25, headTilt: o.hero.tilt || 0, armR: { u: 30, f: -60, h: -40, hand: 'relaxed' }, armL: { u: 14, f: 6, hand: 'relaxed' }, legR: { t: 4, s: 2 }, legL: { t: 5, s: 2 } }, 2.4); hero.bb.light(o.hero.light ?? 1); faceCam(hero.bb.mesh); paintMon(t, o.alarm); monL.intensity = o.alarm ? 0 : 30; }
    mon.visible = !!o.hero;
  }
  return { scene, update };
}
