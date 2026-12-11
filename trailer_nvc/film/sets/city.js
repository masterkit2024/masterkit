// The city: one layout, three moods (night / morning / burn). Avenue along z (x = 0), cross streets, a raised highway (bridge),
// facade screens (ads -> black -> the eye), crowd of 2D citizens, cars, fires, smoke, drones, a mushroom cloud far away, a rooftop.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, R, V, reseed, clamp, smooth, ease, lerp, hash, noise1, billboard, faceCam, glowSprite, smokeSprite, envFrom, camera } from '../core.js';
import { explosion, fire, embers, tracers, fireTex } from '../fx.js';
import * as argusMod from '../argus.js';
import { drawEye, droneSwarm, droneMats } from '../argus.js';
import { paintHero, citizen, run2D, CAST, face } from '../people.js';
import { buildShell } from '../shells.js';

export function build() {
  reseed(42);
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(new THREE.Color('#0a0e18'), .0022); scene.fog = fog;
  const sky = new THREE.Color('#050810'); scene.background = sky;
  // ---------- textures ----------
  const winCol = canvasTex(256, 512, (g, w, h) => {                  // 4 x 8 windows per tile; facade colour comes from vertex colour
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `rgb(${30 + R(0, 25) | 0},${36 + R(0, 25) | 0},${48 + R(0, 25) | 0})`; g.fillRect(x * 64 + 8, y * 64 + 10, 48, 44); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x * 64 + 8, y * 64 + 10, 48, 6); }
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 8; y++) g.fillRect(0, y * 64, w, 4);
  }, true);
  const winEm = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { if (R(0, 1) < .45) continue; const k = R(.4, 1), warm = R(0, 1) < .7; g.fillStyle = warm ? `rgb(${255 * k | 0},${200 * k | 0},${130 * k | 0})` : `rgb(${170 * k | 0},${210 * k | 0},${255 * k | 0})`; g.fillRect(x * 64 + 8, y * 64 + 10, 48, 44); }
  }, true);
  const road = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2a2b2e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 35 + R(-12, 12) | 0; g.fillStyle = `rgba(${v},${v},${v + 2},.5)`; g.fillRect(R(0, w), R(0, h), R(1, 3), R(1, 3)); }
    g.fillStyle = '#d8d0b0'; for (let y = 0; y < h; y += 64) { g.fillRect(w * .5 - 3, y, 6, 36); }
    g.fillStyle = '#e0e0e0'; g.fillRect(w * .04, 0, 5, h); g.fillRect(w * .96 - 5, 0, 5, h);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(10,10,10,${R(.1, .3)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(10, 50), R(5, 20), 0, 0, 7); g.fill(); }
  }, true, [1, 30]);
  const walk = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a5856'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3836'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } for (let i = 0; i < 3000; i++) { const v = 80 + R(-20, 20) | 0; g.fillStyle = `rgba(${v},${v},${v},.3)`; g.fillRect(R(0, w), R(0, h), 2, 2); } }, true, [2, 80]);

  // ---------- buildings (merged, UV scaled so windows stay square) ----------
  const bMat = new THREE.MeshStandardMaterial({ map: winCol, vertexColors: true, roughness: .55, metalness: .35, emissiveMap: winEm, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 1.2 });
  const geos = [], blocks = [];
  const facades = ['#7d8590', '#8a8274', '#5f6670', '#9aa0a8', '#6c6258', '#4c5260', '#a89c8a'];
  function box(x, z, w, d, h) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(x, h / 2, z);
    const uv = g.attributes.uv, pos = g.attributes.position, nor = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)); const u = ny > .5 ? 0 : uv.getX(i) * (nx > .5 ? d : w) / 14, v = ny > .5 ? 0 : uv.getY(i) * h / 28; uv.setXY(i, u + hash(x * 3 + z) , v); }
    const c = new THREE.Color(facades[(hash(x * 7.1 + z * 3.3) * facades.length) | 0]); const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const roof = nor.getY(i) > .5; const k = roof ? .35 : 1; col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); geos.push(g); blocks.push({ x, z, w, d, h });
  }
  // avenue-side buildings (close, varied), from z = 60 to z = -700
  for (const side of [-1, 1]) for (let z = 60; z > -700;) {
    const d = R(18, 34); if (Math.abs(((z + 1000) % 90)) < 16) { z -= 16; continue; }            // cross street gaps
    const w = R(16, 30), h = R(22, 90) * (hash(z * .37 + side) < .15 ? 2 : 1); box(side * (12 + w / 2), z - d / 2, w, d - 1.5, h); z -= d;
  }
  // far field
  for (let gx = -900; gx <= 900; gx += 46) for (let gz = 300; gz >= -1600; gz -= 46) {
    if (Math.abs(gx) < 60 && gz > -720) continue; if (hash(gx * .13 + gz * .71) < .15) continue;
    const dist = Math.hypot(gx, gz + 300), tall = hash(gx * 1.7 + gz) < .08 ? 3.2 : 1;
    box(gx + R(-6, 6), gz + R(-6, 6), R(20, 36), R(20, 36), R(25, 110) * tall * (1 + Math.max(0, 1 - dist / 700) * .4));
  }
  const city = new THREE.Mesh(mergeGeometries(geos), bMat); city.castShadow = city.receiveShadow = true; scene.add(city);
  // ground + avenue
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: '#1c1d20', roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const av = new THREE.Mesh(new THREE.PlaneGeometry(16, 900), new THREE.MeshStandardMaterial({ map: road, roughness: .8, metalness: .1 })); av.rotation.x = -Math.PI / 2; av.position.set(0, .02, -300); av.receiveShadow = true; scene.add(av);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(4, .18, 900), new THREE.MeshStandardMaterial({ map: walk, roughness: .9 })); sw.position.set(s * 10, .09, -300); sw.receiveShadow = true; scene.add(sw); }
  // street lamps
  const lampMat = new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: .5, metalness: .8 }), bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 6, 3.5) });
  const lampG = [], bulbG = [];
  for (let z = 40; z > -700; z -= 30) for (const s of [-1, 1]) { const p = new THREE.CylinderGeometry(.09, .12, 8, 8); p.translate(s * 8.6, 4, z); lampG.push(p); const a = new THREE.BoxGeometry(1.6, .12, .2); a.translate(s * 7.9, 8, z); lampG.push(a); const b = new THREE.BoxGeometry(.5, .08, .3); b.translate(s * 7.4, 7.93, z); bulbG.push(b); }
  const lamps = new THREE.Mesh(mergeGeometries(lampG), lampMat); lamps.castShadow = true; scene.add(lamps); const bulbs = new THREE.Mesh(mergeGeometries(bulbG), bulbMat); scene.add(bulbs);
  // cars (parked + moving), merged bodies; light streak points for the aerial shot
  const carMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .6 });
  const carG = []; const carCols = ['#8a1c1c', '#d8d8d8', '#1a1a1c', '#2a4a7a', '#6a6a70', '#c0a040'];
  for (let i = 0; i < 40; i++) { const s = hash(i * 3.3) < .5 ? -1 : 1, z = 30 - i * 17 - R(0, 6); const b = new THREE.BoxGeometry(1.9, 1.1, 4.4); b.translate(s * 6.6, .75, z); const t = new THREE.BoxGeometry(1.7, .6, 2.2); t.translate(s * 6.6, 1.55, z + .2);
    for (const g of [b, t]) { const c = new THREE.Color(carCols[i % carCols.length]); const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let k = 0; k < n; k++) { col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); carG.push(g); } }
  const cars = new THREE.Mesh(mergeGeometries(carG), carMat); cars.castShadow = cars.receiveShadow = true; scene.add(cars);
  const streakN = 1600, streakPos = new Float32Array(streakN * 3), streakCol = new Float32Array(streakN * 3), streak = [];
  for (let i = 0; i < streakN; i++) { const alongX = hash(i * 1.1) < .5, lane = (Math.round(R(-20, 20)) * 46) + R(-3, 3); streak.push({ alongX, lane, o: R(0, 1800), sp: R(10, 18) * (hash(i * 9) < .5 ? -1 : 1) }); const red = streak[i].sp < 0; streakCol[i * 3] = red ? 6 : 6; streakCol[i * 3 + 1] = red ? .5 : 5; streakCol[i * 3 + 2] = red ? .3 : 3.5; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(streakPos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(streakCol, 3));
  const streaks = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: true, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(streaks);

  // ---------- facade screens ----------
  const scrC = document.createElement('canvas'); scrC.width = 1024; scrC.height = 576; const scrG = scrC.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrC); scrTex.colorSpace = THREE.SRGBColorSpace;
  const scrMat = new THREE.MeshBasicMaterial({ map: scrTex, color: new THREE.Color(2.2, 2.2, 2.2), toneMapped: false });
  const screens = [];
  for (const [x, y, z, w, ry] of [[-11.9, 22, -60, 18, Math.PI / 2], [11.9, 30, -110, 22, -Math.PI / 2], [-11.9, 40, -170, 26, Math.PI / 2], [11.9, 18, -36, 12, -Math.PI / 2], [0, 55, -705, 60, 0], [-11.9, 14, -14, 9, Math.PI / 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 9 / 16), scrMat); m.position.set(x + Math.sign(x) * -.15, y, z); m.rotation.y = ry; scene.add(m);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + .8, w * 9 / 16 + .8, .5), lampMat); frame.position.copy(m.position); frame.rotation.y = ry; frame.translateZ(-.3); scene.add(frame);
    const l = new THREE.RectAreaLight ? null : null; screens.push(m);
  }
  const scrLight = new THREE.PointLight('#88aaff', 0, 60, 1.5); scrLight.position.set(0, 10, -40); scene.add(scrLight);
  function paintScreen(state, t, eyeOpen = 0, pupil = .5) {
    const g = scrG, w = 1024, h = 576;
    if (state === 'ad') {
      const k = Math.floor(t / 2.2) % 3; const gr = g.createLinearGradient(0, 0, w, h);
      const pal = [['#1a6aff', '#ff3a8a'], ['#10c080', '#1a2aff'], ['#ffb020', '#ff3030']][k]; gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '900 110px Unbounded'; g.textAlign = 'center'; g.fillText(['NEO', 'SKY', 'ULTRA'][k], w / 2 + Math.sin(t) * 20, h / 2 + 30);
      g.font = '600 36px Montserrat'; g.fillText(['ГОРОД БУДУЩЕГО', 'ЛЕТАЙ ВЫШЕ', 'НОВЫЙ ВКУС'][k], w / 2, h / 2 + 100);
    } else if (state === 'black') { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
    else if (state === 'eye') { drawEye(g, w, h, eyeOpen, pupil, t); }
    scrTex.needsUpdate = true;
  }

  // ---------- raised highway (the bridge that collapses) ----------
  const conc = new THREE.MeshStandardMaterial({ color: '#8a8884', roughness: .9 });
  const bridge = new THREE.Group(); scene.add(bridge); const spans = [];
  for (let i = -4; i <= 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, 22), conc); s.castShadow = s.receiveShadow = true; const piv = new THREE.Group(); piv.position.set(i * 14, 16, -240); piv.add(s); bridge.add(piv); spans.push(piv);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(14, 1, .3), conc); rail.position.set(0, 1.2, 10.8); s.add(rail); const rail2 = rail.clone(); rail2.position.z = -10.8; s.add(rail2); }
  for (const x of [-56, -28, 28, 56]) { const p = new THREE.Mesh(new THREE.BoxGeometry(2.5, 16, 3), conc); p.position.set(x, 8, -240); p.castShadow = true; scene.add(p); }

  // ---------- mushroom cloud far away (sprites) ----------
  const mush = new THREE.Group(); mush.position.set(300, 0, -2300); scene.add(mush); const mushP = [];
  for (let i = 0; i < 70; i++) { const cap = i >= 30; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: new THREE.Color(), blending: THREE.NormalBlending, depthWrite: false, transparent: true, fog: false })); mush.add(s);
    mushP.push({ s, cap, a: hash(i * 2.7) * 6.283, r: hash(i * 3.1), h: hash(i * 5.3) }); }
  const mushLight = new THREE.PointLight('#ffb060', 0, 3000, 1); mushLight.position.set(300, 300, -2100); scene.add(mushLight);
  function updateMush(t) {                       // t = seconds since detonation (negative = hidden)
    mush.visible = t >= 0; if (t < 0) { mushLight.intensity = 0; return; }
    const rise = easeOutQ(t / 6), H = 700 * rise, capR = 150 + 200 * rise;
    mushP.forEach(p => { const s = p.s;
      if (p.cap) { s.position.set(Math.cos(p.a) * capR * p.r, H + (p.h - .5) * 70 * rise, Math.sin(p.a) * capR * p.r * .6); const sc = 200 + 200 * rise; s.scale.set(sc, sc, 1); }
      else { s.position.set((p.r - .5) * 40, p.h * H, (hash(p.a) - .5) * 30); const sc = 100 + 80 * rise; s.scale.set(sc, sc, 1); }
      const heat = Math.exp(-t * .6) * (p.cap ? 1 : .8);
      s.material.color.setRGB(.25 + 3 * heat, .12 + 1.5 * heat * heat, .08 + heat * heat * heat); s.material.opacity = .9; s.material.depthTest = false; });
    mushLight.intensity = 6e6 * Math.exp(-t * 1.2);
  }
  const easeOutQ = x => 1 - Math.pow(1 - clamp(x), 2.2);

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#3a4a70', '#0a0a0c', .3); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd2a0', 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = sun.shadow.camera.bottom = -60; sun.shadow.camera.right = sun.shadow.camera.top = 60; sun.shadow.camera.far = 600; sun.shadow.bias = -.0005; scene.add(sun, sun.target);
  const streetGlow = new THREE.PointLight('#ffb070', 0, 70, 1.4); scene.add(streetGlow);

  // ---------- burning city extras ----------
  const fires = []; for (let i = 0; i < 14; i++) { const s = hash(i * 7.7) < .5 ? -1 : 1; fires.push(fire(scene, V(s * R(4, 11), 0, 30 - i * 30 - R(0, 10)), R(2, 4.5), i)); }
  const farFires = []; for (let i = 0; i < 40; i++) { const s = glowSprite('#ff7a30', R(40, 110), 3, fireTex); s.position.set(R(-700, 700), R(10, 60), R(-300, -1400)); scene.add(s); farFires.push(s); }
  const smokeCols = []; for (let i = 0; i < 26; i++) { const s = smokeSprite('#1a1412', R(120, 260), .8); s.position.set(R(-600, 600), R(80, 220), R(-200, -1300)); scene.add(s); smokeCols.push(s); }
  const ash = embers(scene, [80, 40, 200], 2500, '#ff9a40', V(0, 0, -60));
  const swarm = droneSwarm(scene, 60);
  const tr = tracers(scene, '#ff5a3a', 60);
  // explosions placed by shots (pre-built pool)
  const booms = [];
  function boom(pos, t0, size, o) { const e = explosion(scene, pos, t0, size, o); booms.push(e); return e; }

  // ---------- 2D citizens ----------
  const crowd = [];
  for (let i = 0; i < 14; i++) { const bb = billboard(512, 2.4); scene.add(bb.mesh); crowd.push({ bb, spec: citizen(i), i, x: (i % 2 ? -1 : 1) * R(8.6, 11.4) * (i < 4 ? 1 : 1), z: -2 - i * 2.4 - R(0, 1.2), ph: R(0, 1) }); }
  // rooftop
  const roof = new THREE.Group(); roof.position.set(-26, 120, -140); scene.add(roof);
  { const b = new THREE.Mesh(new THREE.BoxGeometry(30, 120, 30), bMat); b.position.set(-26, 60, -140); b.castShadow = b.receiveShadow = true; const g = b.geometry, n = g.attributes.position.count, col = new Float32Array(n * 3).fill(.5); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 4.2); scene.add(b); }
  { const rm = new THREE.MeshStandardMaterial({ color: '#3a3a3c', roughness: .95 }); const top = new THREE.Mesh(new THREE.BoxGeometry(30, 1, 30), rm); top.receiveShadow = true; top.position.y = -.5; roof.add(top);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(30, 1.1, .6), rm); ledge.position.set(0, .55, -14.7); ledge.castShadow = ledge.receiveShadow = true; roof.add(ledge);
    for (let i = 0; i < 3; i++) { const u = new THREE.Mesh(new THREE.BoxGeometry(R(2, 4), R(1.5, 3), R(2, 4)), new THREE.MeshStandardMaterial({ color: '#5a5c60', roughness: .6, metalness: .6 })); u.position.set(R(-10, 10), 1, R(-4, 10)); u.castShadow = true; roof.add(u); }
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 12, 6), lampMat); ant.position.set(10, 6, 8); roof.add(ant); const blink = glowSprite('#ff2020', 1.2, 6); blink.position.set(10, 12.2, 8); roof.add(blink); roof.userData.blink = blink; }

  const env = { night: envFrom('#0a1020', [1.5, 1.6, 2]), morning: envFrom('#8aa0c0', [6, 5.4, 4.6]), burn: envFrom('#2a0e08', [5, 2, 1]) };
  const MOODS = {
    night:   { sky: '#04070e', fog: '#0a0e18', fogD: .0016, sun: 0, sunCol: '#9ab0ff', hemi: .25, win: 1.6, lamps: 1, streaks: 1, fires: 0, ash: 0, smoke: 0, farFire: 0, street: .6, scr: 1 },
    morning: { sky: '#c9b9a6', fog: '#b8b0a6', fogD: .0026, sun: 3.2, sunCol: '#ffd8b0', hemi: 1.0, win: .15, lamps: 0, streaks: 0, fires: 0, ash: 0, smoke: 0, farFire: 0, street: 0, scr: 1 },
    burn:    { sky: '#2a0c06', fog: '#3a1a10', fogD: .0018, sun: 1.6, sunCol: '#ff7a40', hemi: .5, win: .12, lamps: 0, streaks: 0, fires: 1, ash: 1, smoke: 1, farFire: 1, street: 1.2, scr: 0 },
  };
  let moodName = null;
  function mood(name) {
    const m = MOODS[name]; if (moodName === name) return m; moodName = name;
    sky.set(m.sky); fog.color.set(m.fog); fog.density = m.fogD; sun.color.set(m.sunCol); hemi.intensity = m.hemi; scene.environment = env[name]; scene.environmentIntensity = name === 'morning' ? .8 : .5;
    bMat.emissiveIntensity = m.win; bulbMat.color.setRGB(8 * m.lamps, 6 * m.lamps, 3.5 * m.lamps); streaks.visible = !!m.streaks;
    fires.forEach(f => f.group.visible = !!m.fires); farFires.forEach(f => f.visible = !!m.farFire); smokeCols.forEach(s => s.visible = !!m.smoke); ash.pts.visible = !!m.ash;
    return m;
  }
  // focus: where the sun shadow frustum is centred (street-level shots)
  function update(t, o = {}) {
    const m = mood(o.mood || 'night');
    const f = o.focus || V(0, 0, -30); sun.position.copy(f).add(V(-120, 160, 140)); sun.target.position.copy(f); sun.intensity = m.sun * (o.sunK ?? 1);
    streetGlow.position.copy(f).add(V(0, 6, 0)); streetGlow.intensity = m.street * 160 * (1 + .2 * noise1(t * 8));
    if (m.streaks) { streak.forEach((s, i) => { const p = ((s.o + t * s.sp) % 1800 + 1800) % 1800 - 1500; if (s.alongX) streakPos.set([p + 300, .8, s.lane - 400], i * 3); else streakPos.set([s.lane, .8, p], i * 3); }); sg.attributes.position.needsUpdate = true; }
    if (m.fires) fires.forEach(f => f.update(t));
    if (m.ash) ash.update(t);
    farFires.forEach((s, i) => s.material.opacity = .7 + .3 * noise1(t * 2 + i));
    paintScreen(o.screen || 'ad', t, o.eyeOpen ?? 0, o.pupil ?? .5);
    const sk = o.screen === 'eye' ? (o.eyeOpen ?? 0) : o.screen === 'black' ? 0 : m.scr;
    scrMat.color.setScalar(o.screen === 'eye' ? 3.5 : 2.2); scrLight.color.set(o.screen === 'eye' ? '#ff2a1a' : '#88aaff'); scrLight.intensity = 3000 * sk;
    roof.userData.blink.visible = Math.sin(t * 4) > 0;
    // drones: o.drones(i, t) -> {pos, yaw, pitch} | null
    for (let i = 0; i < 60; i++) { const d = o.drones ? o.drones(i, t) : null; if (d) swarm.set(i, d.pos, d.yaw || 0, d.pitch || 0, d.roll || 0, d.s || 1); else swarm.set(i, V(0, -500, 0)); }
    swarm.commit(); droneMats.eye.emissiveIntensity = 9;
    tr.update(t, o.shots || []);
    booms.forEach(b => b.update(t));
    // bridge collapse (seconds since start)
    const bc = o.bridge ?? -1; spans.forEach((p, i) => { const k = bc < 0 ? 0 : Math.max(0, bc - Math.abs(i) * .12); const fall = Math.min(14.5, 4.9 * k * k); p.position.y = 16 - fall; p.rotation.z = (i === 0 ? 0 : Math.sign(i)) * Math.min(.5, k * .35); p.rotation.x = Math.min(.25, k * .2) * (i % 2 ? 1 : -1); });
    updateMush(o.mush ?? -1);
    // citizens
    crowd.forEach(c => { const on = o.crowd ? o.crowd(c, t) : null; c.bb.mesh.visible = !!on; if (!on) return; c.bb.mesh.position.copy(on.pos); paintHero(c.bb, on.spec || c.spec, on.pose, 2.4, { rim: on.rim || '#ffd9a0' }); c.bb.light(on.light ?? 1); faceCam(c.bb.mesh); });
  }
  // shells + partner billboards, created on demand by shots
  const shells = {}, partners = {};
  function shell(id) { if (!shells[id]) { shells[id] = buildShell(id); scene.add(shells[id].root); } shells[id].root.visible = true; return shells[id]; }
  function partner(id, px = 768) { if (!partners[id]) { partners[id] = billboard(px, 2.6); scene.add(partners[id].mesh); } partners[id].mesh.visible = true; return partners[id]; }
  const extras = []; function hideActors() { for (const k in shells) shells[k].root.visible = false; for (const k in partners) partners[k].mesh.visible = false; for (const k of ['glass', 'wave', 'beam', 'eyeOut', 'dome']) { const v = S[k]; if (Array.isArray(v)) v.forEach(m => m.visible = false); else if (v) v.visible = false; } if (S.argM) S.argM.root.visible = false; }
  const S = { scene, update, boom, crowd, screens, roof, spans, bMat, sun, shell, partner, hideActors, argusMod };
  return S;
}
