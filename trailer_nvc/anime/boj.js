// Anime battle test (2D + 3D hybrid, the way Orange / Sanzigen / Ufotable mix them):
// 3D layout + free camera, cel-shaded 3D robots with ink outlines, a hand-drawn 2D hero (Dan) as a billboard,
// painted 2D FX, characters & FX animated on twos (12 fps) while the camera moves on ones, impact frames, speed lines.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildShell, runPose, idlePose, logoP } from '../film/shells.js';
import { buildMech, buildDrone } from '../film/argus.js';
import { toonify, OUTLINE, RAMP, fxSprite, drawBoom, drawFlash, drawDust } from './toon.js';
import { pose as danPose, drawDan, STYLES, CYCLE_DIST } from '../../stil2d/runner.js';

const W = 1920, H = 1080, D2R = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t * t * (3 - 2 * t)), easeOut = t => 1 - Math.pow(1 - clamp(t), 3), easeIn = t => Math.pow(clamp(t), 3);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const twos = t => Math.floor(t * 12 + 1e-6) / 12;

// ── renderer ──
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;          // hard shadow edges = anime
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 3000);
const out = document.getElementById('c'); out.width = W; out.height = H; const ctx = out.getContext('2d');
const scene = new THREE.Scene();

// ── light: low sunset sun + purple sky fill ──
scene.add(new THREE.HemisphereLight('#9a88d0', '#40304a', 1.5));
const sun = new THREE.DirectionalLight('#ffd2a0', 3.2); sun.position.set(-30, 26, 24); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 }); sun.shadow.bias = -.0006;
scene.add(sun, sun.target);

// ── sky: painted gradient + cel clouds ──
{ const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#1e1d4e'); gr.addColorStop(.32, '#5a3d86'); gr.addColorStop(.43, '#d0668a'); gr.addColorStop(.5, '#ffb27a'); gr.addColorStop(.52, '#ffd9a0'); gr.addColorStop(1, '#ffd9a0');
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 26; i++) { const cx = hash(i) * 2048, cy = 260 + hash(i * 3) * 220, s = 40 + hash(i * 7) * 70;
    for (let k = 0; k < 6; k++) { g.fillStyle = '#e08aa0'; g.beginPath(); g.ellipse(cx + (k - 3) * s * .7, cy + Math.sin(k * 2.1) * s * .2, s, s * .55, 0, 0, 7); g.fill(); }
    for (let k = 0; k < 5; k++) { g.fillStyle = '#ffc6b0'; g.beginPath(); g.ellipse(cx + (k - 2.5) * s * .7 + s * .2, cy - s * .22 + Math.sin(k * 2.1) * s * .2, s * .8, s * .38, 0, 0, 7); g.fill(); } }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }))); }
scene.fog = new THREE.Fog('#c87a98', 90, 420);

// ── street ──
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const road = tex(512, 512, (g, w, h) => { g.fillStyle = '#4c4560'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2e6c8'; g.fillRect(0, h / 2 - 6, w * .5, 12);
  g.fillStyle = '#3e3850'; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * w, hash(i * 2) * h, 30 + hash(i * 3) * 60, 3); }, [60, 1]);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 14), new THREE.MeshToonMaterial({ map: road, gradientMap: RAMP }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(1200, .25, 4), new THREE.MeshToonMaterial({ color: '#8a7f96', gradientMap: RAMP })); sw.position.set(0, .12, s * 9); sw.receiveShadow = true; scene.add(sw);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1200, 300), new THREE.MeshToonMaterial({ color: '#6a5f78', gradientMap: RAMP })); far.rotation.x = -Math.PI / 2; far.position.set(0, .01, s * 160); far.receiveShadow = true; scene.add(far); }
// buildings: rounded boxes (smooth normals → clean hull outlines), window maps that glow at dusk
const winCol = tex(256, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3050'; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) g.fillRect(18 + x * 60, 20 + y * 62, 36, 40); });
const winGlow = tex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) if (hash(x * 7 + y * 13) > .55) { g.fillStyle = '#ffcf7a'; g.fillRect(18 + x * 60, 20 + y * 62, 36, 40); } });
const PAL = ['#7a6a9a', '#9a7088', '#5f6f98', '#a08070', '#6e5a80', '#8a8aa8'];
const bmats = PAL.map(c => new THREE.MeshToonMaterial({ color: c, map: winCol, emissive: '#ffffff', emissiveMap: winGlow, emissiveIntensity: .9, gradientMap: RAMP }));
const city = new THREE.Group(); scene.add(city);
for (const side of [-1, 1]) for (let i = 0; i < 46; i++) {
  const w = 10 + hash(i * 3 + side) * 6, h = 14 + hash(i * 5 + side * 7) * 46, d = 10 + hash(i * 11) * 8, x = -180 + i * 16 + hash(i) * 3;
  const geo = new RoundedBoxGeometry(w, h, d, 2, .5); const m = bmats[(i * 7 + (side > 0 ? 3 : 0)) % PAL.length].clone(); m.map = winCol.clone(); m.map.repeat.set(w / 10, h / 18); m.emissiveMap = winGlow.clone(); m.emissiveMap.repeat.copy(m.map.repeat); m.map.needsUpdate = m.emissiveMap.needsUpdate = true;
  const b = new THREE.Mesh(geo, m); b.position.set(x, h / 2, side * (13 + d / 2 + hash(i * 13) * 3)); city.add(b);
  if (hash(i * 17) > .5) { const r = new THREE.Mesh(new RoundedBoxGeometry(w * .4, 3, d * .4, 2, .3), m); r.position.set(x, h + 1.5, b.position.z); city.add(r); }
}
for (let i = 0; i < 40; i++) for (const s of [-1, 1]) {           // lamp posts
  const g = new THREE.Group(), M = new THREE.MeshToonMaterial({ color: '#3c3450', gradientMap: RAMP });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, 6, 10), M); pole.position.y = 3; g.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 8), M); arm.rotation.x = Math.PI / 2; arm.position.set(0, 5.9, -s * .8); g.add(arm);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0' })); lamp.position.set(0, 5.75, -s * 1.5); g.add(lamp);
  g.position.set(-150 + i * 14, 0, s * 7.6); city.add(g);
}
toonify(city);

// ── cast ──
await Promise.all(logoP);
const grok = buildShell('grok'); toonify(grok.root); scene.add(grok.root);
const mech = buildMech(); mech.root.scale.setScalar(1.7); toonify(mech.root); scene.add(mech.root);
const drones = Array.from({ length: 6 }, () => { const d = buildDrone(); d.scale.setScalar(1.1); toonify(d); scene.add(d); return d; });
// Dan: hand-drawn 2D, painted into a canvas billboard every frame (anime cel style from stil2d/runner.js)
const UNIT = .0175;                                       // runner units → metres (Dan ≈ 1.9 m)
const danC = document.createElement('canvas'); danC.width = danC.height = 1024; const danG = danC.getContext('2d');
const danT = new THREE.CanvasTexture(danC); danT.colorSpace = THREE.SRGBColorSpace;
const DAN_PX = 7.2, DAN_FOOT = 960, DAN_M = 1024 / DAN_PX * UNIT;            // px per unit, foot row, plane size in m
const dan = new THREE.Mesh(new THREE.PlaneGeometry(DAN_M, DAN_M), new THREE.MeshBasicMaterial({ map: danT, alphaTest: .5, side: THREE.DoubleSide }));
dan.geometry.translate(0, DAN_M / 2 - (1024 - DAN_FOOT) / 1024 * DAN_M, 0); scene.add(dan);
const danShadow = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); danShadow.rotation.x = -Math.PI / 2; danShadow.scale.set(1.2, .5, 1); scene.add(danShadow);
function paintDan(p, t, flip) { danG.setTransform(1, 0, 0, 1, 0, 0); danG.clearRect(0, 0, 1024, 1024); danG.translate(512, DAN_FOOT); danG.scale(flip ? -DAN_PX : DAN_PX, DAN_PX);
  const J = danPose(p); drawDan(danG, J, { ...STYLES.anime, line: 1.6 }, t); danT.needsUpdate = true; return J; }
const DAN_CYC = 8 / 24, DAN_V = CYCLE_DIST * UNIT / DAN_CYC;                 // very fast run: 4 frames per step

// ── FX pool: painted sprites, beams ──
const FX = []; function fx(size) { const f = fxSprite(512, size); scene.add(f.sp); FX.push(f); return f; }
const booms = [], flashes = [];
function boom(pos, t0, size, dur = 1.4) { const f = fx(size); f.sp.position.copy(pos); booms.push({ f, t0, dur, seed: booms.length + 1 }); return f; }
const beamGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true); beamGeo.translate(0, .5, 0); beamGeo.rotateX(Math.PI / 2);
const beams = [];
function beam(col, w) { const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: col })); m.visible = false; scene.add(m); m.userData.w = w; beams.push(m); return m; }
function setBeam(m, a, b, k = 1) { m.visible = k > 0; if (!m.visible) return; m.position.copy(a); m.lookAt(b); m.scale.set(m.userData.w * k, m.userData.w * k, a.distanceTo(b)); }
const muzzleF = fx(1.6); const dust = fx(16);

// ── timeline ──
const S1 = 0, S2 = 3.0, S3 = 4.75, S4 = 7.1, END = 10.2;
export const DUR = END;
const X0 = 0;                                     // Dan's start x
const LASERS = [[.7, -3.5], [1.25, -5.5], [1.8, -4.2], [2.35, -6.0]];        // drone shots in S1: [time, z of hit]
const SHOTS2 = [3.95, 4.2, 4.45];                                           // Grok's shots in S2 (kill one drone each)
const SHOTS4 = [7.75, 7.92, 8.08, 8.25];                                    // burst into the mech
const HIT4 = 8.42, LAND = 5.35;
const laserBeams = LASERS.map(() => beam('#ff4a5a', .05)), tracerBeams = [...SHOTS2, ...SHOTS4].map(() => beam('#fff2a0', .07));
const XS = X0 + DAN_V * (S2 + .25);               // where Grok skids to a stop
const MECH_X = XS - 15;
// booms, scheduled up-front (positions known)
const droneHome = i => V(X0 - 14 - i * 3.5, 5 + (i % 3) * 1.6, -4.5 + (i % 3) * 1.6);
function dronePos(i, t) {
  const lead = Math.min(t, S2) * DAN_V;                                  // pursuers follow the runners
  const base = droneHome(i).add(V(lead, Math.sin(t * 2.1 + i) * .6, Math.cos(t * 1.7 + i) * .8));
  if (t > S2) base.x -= (t - S2) * 6 - Math.min(t - S2, .6) * 6;          // they brake when Grok turns
  return base;
}
LASERS.forEach(([t, z], k) => boom(V(X0 + DAN_V * t + 5 + k * 2, 1.2, z), t + .12, 5, 1.2));
const KILLS = SHOTS2.map((t, k) => ({ i: k, t: t + .07 }));
KILLS.forEach(K => { K.f = boom(V(0, 0, 0), K.t, 6.5, 1.5); });
const mechBoom = boom(V(MECH_X, 4.2, -1), HIT4, 14, 2.2);
const mechBoom2 = boom(V(MECH_X + 1.5, 2.2, .5), HIT4 + .25, 9, 1.8);

// ── camera ──
function setCam(pos, look, mm, roll = 0, shake = 0, t = 0) {
  camera.fov = 2 * Math.atan(12 / mm) / D2R * 1.0; camera.updateProjectionMatrix();
  const sh = V(Math.sin(t * 61) * shake, Math.sin(t * 47 + 1) * shake, 0);
  camera.position.copy(pos).add(sh); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(look.clone().add(sh));
}
function face(obj) { obj.rotation.y = Math.atan2(camera.position.x - obj.position.x, camera.position.z - obj.position.z); }

// ── the shots ──
function frame(T) {
  const t2 = twos(T);                              // character & FX clock (on twos)
  let impact = null, speed = 0, radial = 0, title = 0, slow = 1;
  booms.forEach(b => b.f.sp.visible = false); beams.forEach(b => b.visible = false); muzzleF.sp.visible = false; dust.sp.visible = false;
  dan.visible = danShadow.visible = false; mech.root.visible = false; drones.forEach(d => d.visible = true);
  let danX = X0, danFlip = false, danP = t2 / DAN_CYC;

  if (T < S2) {                                                        // S1: side tracking run, drones fire from behind
    danX = X0 + danPose(danP).gx * UNIT; dan.position.set(danX, 0, 1.0); dan.visible = danShadow.visible = true;
    const gx = X0 + DAN_V * t2 - 1.6; grok.root.position.set(gx, 0, -1.6); grok.root.rotation.set(0, -Math.PI / 2, 0); grok.pose(runPose(gx / 3.6, 1.15));
    const xc = X0 + DAN_V * T;
    setCam(V(xc + .4, 1.25, 6.6), V(xc + .9, 2.1, -1), 24, 0, .03, T);
    speed = .55;
    LASERS.forEach(([lt, z], k) => { const d = dronePos(k % 6, lt), hit = V(X0 + DAN_V * lt + 5 + k * 2, 0, z); setBeam(laserBeams[k], d, hit, T >= lt && T < lt + .14 ? 1 : 0); });
  } else if (T < S3) {                                                 // S2: Grok skids, turns, shoots three drones (over the shoulder)
    const lt = t2 - S2, skid = easeOut(lt / .45);
    const gx = XS - 1.6 + skid * 1.4; grok.root.position.set(gx, 0, -1.6);
    const turn = ease((lt - .15) / .4); grok.root.rotation.set(0, lerp(-Math.PI / 2, Math.PI / 2 + .12, turn), 0);
    const aimK = ease((lt - .45) / .3);
    grok.pose(lt < .45 ? { ...runPose(.25, 1), drop: .35 * (1 - skid) + .2, torso: [-.25, 0, 0], kneeL: .9, kneeR: .5, hipL: [.7, 0, .1], hipR: [-.3, 0, .1] }
      : { hipL: [.45, 0, .14], hipR: [-.25, 0, .12], kneeL: .55, kneeR: .35, drop: .22 * (1 - aimK) + .1, torso: [.1, -.25, 0], head: [.05, -.15, 0],
          shR: [lerp(.4, 1.5, aimK), -.1, .15], elR: lerp(.8, .15, aimK), shL: [lerp(.4, 1.25, aimK), .45, .35], elL: .55 });
    // camera: low over-the-shoulder, slow push; tiny kick on every shot
    let kick = 0; SHOTS2.forEach(s => { if (T >= s && T < s + .12) kick = 1 - (T - s) / .12; });
    setCam(V(gx + 3.4 - (T - S2) * .5, 2.6, 2.2), V(gx - 14, 4.4, -2), 30, -.03, .02 + kick * .12, T);
    SHOTS2.forEach((s, k) => { const m = new THREE.Vector3(); grok.J.muzzle.getWorldPosition(m); const tgt = dronePos(k, s);
      if (t2 >= s && t2 < s + .09) { muzzleF.sp.visible = true; muzzleF.sp.position.copy(m); muzzleF.draw((g, px) => drawFlash(g, px, 1)); }
      setBeam(tracerBeams[k], m, tgt, T >= s && T < s + .08 ? 1 : 0);
      if (T >= s + .07 && T < s + .07 + 2 / 24) impact = k === 2 ? 'neg' : 'bw'; });
  } else if (T < S4) {                                                 // S3: the Argus mech drops in, low wide angle
    const lt = T - S3; drones.forEach(d => d.visible = false);
    grok.root.position.set(XS - .2, 0, -1.2); grok.root.rotation.set(0, Math.PI / 2 + .25, 0);
    grok.pose({ ...idlePose(t2), shR: [1.2, -.1, .15], elR: .3, shL: [1.0, .45, .35], elL: .6, hipL: [.35, 0, .16], hipR: [-.2, 0, .14], kneeL: .4, kneeR: .3, drop: .15, head: [-.25 * ease((t2 - LAND) / .5), 0, 0] });
    mech.root.visible = true; const fall = clamp((t2 - S3 - .1) / (LAND - S3 - .1));
    const my = (1 - fall * fall) * 46, land = t2 - LAND, crouch = land > 0 ? Math.max(0, .9 - land * 1.2) : 0;
    mech.root.position.set(MECH_X, my, -1); mech.root.rotation.set(0, -Math.PI / 2 - .2, 0);
    mech.pose({ ...idlePose(t2), drop: crouch, kneeL: crouch * 1.6, kneeR: crouch * 1.4, hipL: [crouch * .9, 0, .2], hipR: [crouch * .7, 0, .2], torso: [crouch * .4, 0, 0],
      shL: [land > 0 ? .3 + crouch : 2.6, 0, .5], shR: [land > 0 ? .3 + crouch : 2.6, 0, .5], elL: .4, elR: .4, head: [land > .6 ? -.15 : .2, 0, 0] });
    dust.sp.visible = land > 0; dust.sp.position.set(MECH_X, 1.6, 1); dust.draw((g, px) => drawDust(g, px, land));
    const shake = land > 0 ? .35 * Math.exp(-land * 4) : 0;
    setCam(V(XS + 5.5 - lt * .4, .55, 5.2), V(lerp(XS - 6, MECH_X, ease(lt / 1.2)), lerp(9, 4.5, ease((lt - .3) / 1.0)), -1), 20, .06, .01 + shake, T);
    if (land >= 0 && land < 2 / 24) impact = 'neg'; else if (land >= 2 / 24 && land < 3 / 24) impact = 'red';
  } else {                                                             // S4: charge, orbit, burst, the big hit, slow-motion shockwave
    let lt = T - S4; drones.forEach(d => d.visible = false); mech.root.visible = true;
    const hitL = HIT4 - S4; if (lt > hitL + .2) { slow = .18; lt = hitL + .2 + (lt - hitL - .2) * slow; }
    const lt2 = twos(lt), run = clamp(lt2 / .8), gx = XS - .2 - easeIn(run) * 6 - Math.max(0, lt2 - .8) * 1.5;
    grok.root.position.set(gx, 0, -1.2); grok.root.rotation.set(0, Math.PI / 2, 0);
    const firing = lt2 > .6; grok.pose(firing ? { ...runPose(lt2 * 1.6, .5), shR: [1.5, -.1, .15], elR: .12, shL: [1.25, .45, .35], elL: .55, torso: [.25, -.2, 0], aim: 1.45 } : runPose(lt2 * 1.8, 1.2));
    const hit = lt - hitL, fallK = ease(hit / 1.6);
    mech.root.position.set(MECH_X + Math.max(0, hit) * 1.2, 0, -1); mech.root.rotation.set(-.5 * fallK, -Math.PI / 2 - .2, 0);
    mech.pose({ ...idlePose(lt2), shL: [1.4, 0, .4], elL: 1.1, shR: [.6, 0, .6], elR: .9, torso: [hit > 0 ? -.4 : 0, 0, 0], head: [hit > 0 ? -.5 : -.1, 0, 0], kneeL: .3, kneeR: .3, drop: .1 });
    if (hit > 0) mech.M.logo.opacity = Math.max(0, 1 - hit * 3);
    // camera: whip-orbit around Grok, then hold wide on the hit
    const a = lerp(-.9, 1.3, easeOut(lt / 1.1)), c = V(gx - 3, 2.4, -1.2);
    const hold = ease((lt - 1.05) / .3);
    const orbit = V(c.x + Math.sin(a) * 6.5, 1.6 + lt * .6, c.z + Math.cos(a) * 6.5);
    const wide = V(MECH_X + 16, 1.2, 11);
    setCam(orbit.lerp(wide, hold), c.clone().lerp(V(MECH_X, 4.5, -1), hold), lerp(22, 30, hold), .05 * (1 - hold), .03 + (hit > 0 && hit < .3 ? .4 : 0) * Math.exp(-Math.max(0, hit) * 6), T);
    SHOTS4.forEach((s, k) => { const m = new THREE.Vector3(); grok.J.muzzle.getWorldPosition(m); const tl = S4 + lt;
      if (twos(tl) >= s && twos(tl) < s + .09) { muzzleF.sp.visible = true; muzzleF.sp.position.copy(m); muzzleF.draw((g, px) => drawFlash(g, px, 1.2)); }
      setBeam(tracerBeams[SHOTS2.length + k], m, V(MECH_X + .3, 4.2 + k * .2, -1), tl >= s && tl < s + .08 ? 1 : 0); });
    // impact frame series on the big hit: white flash → negative → red
    const h24 = Math.floor((T - HIT4) * 24);
    if (h24 === 0) impact = 'white'; else if (h24 === 1 || h24 === 2) impact = 'neg'; else if (h24 === 3) impact = 'red';
    if (hit > 0) { radial = clamp(1 - hit * .9) ; }
    speed = lt < 1.0 ? .5 : 0;
    title = clamp((T - (END - 1.2)) / .4);
    // booms in slow motion: their clock is the slowed one
    mechBoom.sp.visible = true; mechBoom.draw((g, px) => drawBoom(g, px, twos(hit), 7, { dur: 2.2 }));
    mechBoom2.sp.visible = true; mechBoom2.draw((g, px) => drawBoom(g, px, twos(hit - .25), 9, { dur: 1.8 }));
  }
  // drones (S1/S2): alive until killed
  drones.forEach((d, i) => { const kill = KILLS.find(K => K.i === i); const p = dronePos(i, T); d.position.copy(p); d.lookAt(p.clone().add(V(1, -.1, 0))); d.rotateY(Math.PI);
    if (kill && T >= kill.t) { d.visible = false; kill.f.sp.position.copy(dronePos(i, kill.t)); } });
  // generic booms (S1 lasers, S2 kills)
  if (T < S3) booms.forEach(b => { if (b === mechBoom || b === mechBoom2) return; const l = t2 - b.t0; if (l >= 0 && l < b.dur) { b.f.sp.visible = true; b.f.draw((g, px) => drawBoom(g, px, l, b.seed, { dur: b.dur })); } });
  // Dan billboard
  if (dan.visible) { paintDan(danP, t2, danFlip); face(dan); danShadow.position.set(danX + .1, .02, dan.position.z); }
  // sun & shadow box follow the action
  const focus = grok.root.position; sun.position.set(focus.x - 30, 26, 24); sun.target.position.copy(focus);

  renderer.render(scene, camera);
  // ── 2D compositing: impact frames, speed lines, title ──
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none';
  if (impact === 'white') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'grayscale(1) contrast(12) brightness(1.6)'; ctx.drawImage(glc, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; }
  else if (impact === 'neg') { ctx.filter = 'grayscale(1) contrast(9) invert(1)'; ctx.drawImage(glc, 0, 0); ctx.filter = 'none'; }
  else if (impact === 'bw') { ctx.filter = 'grayscale(1) contrast(9)'; ctx.drawImage(glc, 0, 0); ctx.filter = 'none'; }
  else if (impact === 'red') { ctx.filter = 'grayscale(1) contrast(8)'; ctx.drawImage(glc, 0, 0); ctx.filter = 'none'; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#ff2030'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  else ctx.drawImage(glc, 0, 0);
  const seed = Math.floor(T * 12);                                       // speed lines redrawn on twos, like hand-drawn
  if (speed > 0) { ctx.strokeStyle = `rgba(255,245,235,${.5 * speed})`; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const y = hash(seed * 31 + i) * H, x = hash(seed * 17 + i * 3) * W * 1.2 - 200, L = 250 + hash(i + seed) * 500; ctx.lineWidth = 1.5 + hash(i * 7 + seed) * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.stroke(); } }
  if (radial > 0) { ctx.save(); ctx.translate(W * .5, H * .46); ctx.fillStyle = impact ? 'rgba(255,255,255,.9)' : `rgba(20,8,24,${.55 * radial})`;
    for (let i = 0; i < 70; i++) { const a = hash(seed * 13 + i) * Math.PI * 2, r0 = 330 + hash(i * 5 + seed) * 260, w = .006 + hash(i * 3) * .012;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a - w) * 1600, Math.sin(a - w) * 1600); ctx.lineTo(Math.cos(a + w) * 1600, Math.sin(a + w) * 1600); ctx.fill(); } ctx.restore(); }
  if (title > 0) { ctx.save(); ctx.globalAlpha = title; ctx.fillStyle = 'rgba(10,6,16,.55)'; ctx.fillRect(0, H * .78, W, 130); ctx.textAlign = 'center';
    ctx.font = '900 64px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('ТЕСТ: АНИМЕ-БОЙ · 2D + 3D', W / 2, H * .78 + 84); ctx.restore(); }
  return T < S2 ? 'S1' : T < S3 ? 'S2' : T < S4 ? 'S3' : 'S4';
}
window.frame = frame; window.DUR = DUR; window.READY = true;
