// Effects: explosions (fireball + smoke + flash light + debris), muzzle flashes, tracers, missiles with smoke trails, fire, embers.
// Everything is a pure function of time: build once, call update(t) every frame.
import * as THREE from 'three';
import { canvasTex, R, V, clamp, smooth, ease, easeOut, hash, noise1, smokeTex, glowTex } from './core.js';

export const fireTex = canvasTex(256, 256, (g, w, h) => {
  for (let i = 0; i < 70; i++) { const x = w / 2 + R(-45, 45), y = h / 2 + R(-45, 45), r = R(25, 70); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${R(.1, .25)})`); gr.addColorStop(.5, `rgba(255,255,255,${R(.04, .1)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}, true);
const FIRE = [[0, '#fff6d8', 7], [.12, '#ffd27a', 5], [.3, '#ff8a2a', 3], [.55, '#d0401a', 1.6], [.8, '#5a1a0a', .5], [1, '#1a0a06', .1]];
function fireCol(u, out) { u = clamp(u); for (let i = 1; i < FIRE.length; i++) if (u <= FIRE[i][0]) { const a = FIRE[i - 1], b = FIRE[i], k = (u - a[0]) / (b[0] - a[0]); out.set(a[1]).lerp(new THREE.Color(b[1]), k).multiplyScalar(a[2] + (b[2] - a[2]) * k); return out; } return out.set('#000'); }

// One explosion. size = radius in metres. t0 = start time. Returns { group, update(t) }
export function explosion(scene, pos, t0, size = 4, o = {}) {
  const g = new THREE.Group(); g.position.copy(pos); scene.add(g);
  const n = o.n || 22, puffs = [], smokes = [], debris = [], seed = o.seed ?? Math.floor(pos.x * 13 + pos.z * 7 + t0 * 31);
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: fireTex, color: new THREE.Color(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, rotation: hash(seed + i) * 6.28 });
    const s = new THREE.Sprite(m); g.add(s);
    const dir = V(hash(seed + i * 3) - .5, hash(seed + i * 3 + 1) * .9 - .15, hash(seed + i * 3 + 2) - .5).normalize();
    puffs.push({ s, dir, sp: .5 + hash(seed + i * 7) * .7, sz: .5 + hash(seed + i * 11) * .7, d: hash(seed + i * 5) * .12 });
  }
  for (let i = 0; i < (o.smoke ?? 16); i++) {
    const m = new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(o.smokeCol || '#2a2420'), depthWrite: false, transparent: true, opacity: 0, rotation: hash(seed + 99 + i) * 6.28 });
    const s = new THREE.Sprite(m); g.add(s);
    const dir = V(hash(seed + 50 + i) - .5, .4 + hash(seed + 60 + i) * .8, hash(seed + 70 + i) - .5);
    smokes.push({ s, dir, sz: .8 + hash(seed + 80 + i) * .8, d: .15 + hash(seed + 90 + i) * .3 });
  }
  const dm = new THREE.MeshStandardMaterial({ color: '#222', emissive: '#ff7a20', emissiveIntensity: 3, roughness: .8 });
  for (let i = 0; i < (o.debris ?? 14); i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), dm); m.castShadow = true; g.add(m);
    const v = V(hash(seed + 200 + i) - .5, .5 + hash(seed + 210 + i), hash(seed + 220 + i) - .5).normalize().multiplyScalar(size * (2 + hash(seed + 230 + i) * 3));
    debris.push({ m, v, s: size * (.03 + hash(seed + 240 + i) * .06), r: V(hash(seed + 250 + i), hash(seed + 260 + i), 0).multiplyScalar(12) });
  }
  const light = new THREE.PointLight(o.lightCol || '#ff9a40', 0, size * 14, 1.6); light.position.set(0, size * .4, 0); g.add(light);
  const col = new THREE.Color(), dur = o.dur || 2.6, slow = o.slow || 1;
  function update(t) {
    const lt = (t - t0) / slow; g.visible = lt >= 0;
    if (lt < 0) { light.intensity = 0; return; }
    const life = lt / dur;
    puffs.forEach(p => {
      const a = clamp((lt - p.d) / .9); const r = size * (.25 + 1.0 * easeOut(a * 1.4)) * p.sp;
      p.s.position.copy(p.dir).multiplyScalar(r); p.s.position.y += size * .5 * a * a;
      const sc = size * p.sz * (.6 + 1.4 * easeOut(a)); p.s.scale.set(sc, sc, 1);
      fireCol(a * 1.05 + life * .4, col); p.s.material.color.copy(col); p.s.material.opacity = lt < p.d ? 0 : 1 - smooth(.6, 1, a);
    });
    smokes.forEach(p => {
      const a = clamp((lt - p.d) / (dur * 1.6)); const sc = size * p.sz * (1 + 2.2 * easeOut(a));
      p.s.position.copy(p.dir).multiplyScalar(size * (.3 + 1.6 * easeOut(a))); p.s.position.y += size * 1.2 * a;
      p.s.scale.set(sc, sc, 1); p.s.material.opacity = (o.smokeOp ?? .75) * smooth(0, .12, a) * (1 - smooth(.6, 1, a));
    });
    debris.forEach(d => { const tt = Math.min(lt, 3); d.m.position.set(d.v.x * tt, d.v.y * tt - 4.9 * tt * tt, d.v.z * tt); if (d.m.position.y < -pos.y) d.m.position.y = -pos.y; d.m.scale.setScalar(d.s); d.m.rotation.set(d.r.x * tt, d.r.y * tt, 0); });
    dm.emissiveIntensity = 4 * Math.exp(-lt * 1.5);
    light.intensity = (o.light ?? 1) * size * size * 14 * Math.exp(-lt * 2.2) * (1 + .2 * noise1(lt * 30));
  }
  return { group: g, update, light };
}

// Muzzle flash at an Object3D (local -z forward). Fires at times[] (seconds).
export function muzzle(parent, col = '#ffc070', size = .9) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(col).multiplyScalar(8), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: new THREE.Color(col).multiplyScalar(5), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const l = new THREE.PointLight(col, 0, 12, 1.5); parent.add(s, s2, l); s.material.color.multiplyScalar(.4); s2.material.color.multiplyScalar(.5); s2.position.z = -size * .4;
  return { update(t, times) { let k = 0; for (const f of times) { const d = t - f; if (d >= 0 && d < .07) k = Math.max(k, 1 - d / .07); } s.visible = s2.visible = k > 0; s.scale.setScalar(size * (1 + hash(t * 100) * .5) * k + .001); s2.scale.set(size * .6 * k + .001, size * 1.4 * k + .001, 1); l.intensity = 60 * k; } };
}

// Tracer rounds: thin additive boxes flying from a to b. shots = [{t, a:Vector3, b:Vector3}]
export function tracers(scene, col = '#ffd080', n = 40) {
  const geo = new THREE.BoxGeometry(.06, .06, 1); const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(14), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const pool = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; scene.add(m); pool.push(m); }
  const tmp = V(0, 0, 0);
  return { update(t, shots, speed = 260, len = 7) {
    let k = 0; pool.forEach(m => m.visible = false);
    for (const s of shots) { const d = s.a.distanceTo(s.b), lt = t - s.t, tr = lt * speed; if (lt < 0 || tr > d + len || k >= n) continue;
      const m = pool[k++]; const head = Math.min(tr, d), tail = Math.max(0, tr - len); tmp.copy(s.b).sub(s.a).normalize();
      m.position.copy(s.a).addScaledVector(tmp, (head + tail) / 2); m.scale.set(s.w || 1, s.w || 1, Math.max(.01, head - tail)); m.lookAt(m.position.clone().add(tmp)); m.visible = true; }
  } };
}

// Smoke trail along a path function p(time) -> Vector3, sampled behind the head
export function trail(scene, n = 40, col = '#cfc8c0', size = 2.2, op = .5) {
  const pool = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(col), depthWrite: false, transparent: true, opacity: 0, rotation: i * 2.1 })); scene.add(s); pool.push(s); }
  return { update(t, path, t0, span = 1.6) {
    pool.forEach((s, i) => { const age = (i / n) * span, tt = t - age; if (tt < t0) { s.visible = false; return; } s.visible = true; s.position.copy(path(tt)); const sc = size * (.4 + age * 1.6); s.scale.set(sc, sc, 1); s.material.opacity = op * (1 - i / n); });
  } };
}

// Fire patch: cluster of flickering additive sprites (for burning cars, buildings)
export function fire(scene, pos, size = 2, seed = 1) {
  const g = new THREE.Group(); g.position.copy(pos); scene.add(g); const ps = [];
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: new THREE.Color(), blending: THREE.AdditiveBlending, depthWrite: false, fog: true })); g.add(s); ps.push({ s, o: hash(seed * 31 + i) }); }
  const l = new THREE.PointLight('#ff8a30', 0, size * 10, 1.8); l.position.y = size * .6; g.add(l); const col = new THREE.Color();
  return { group: g, update(t) {
    ps.forEach(({ s, o }, i) => { const a = ((t * (1.2 + o) + o * 7) % 1); s.position.set((o - .5) * size * .8 + noise1(t * 3 + i) * size * .1, a * size * 1.6, (hash(o * 9) - .5) * size * .5); const sc = size * (1.1 - a * .6); s.scale.set(sc, sc * 1.3, 1); fireCol(.1 + a * .75, col); s.material.color.copy(col).multiplyScalar(.35); s.material.opacity = 1 - a; });
    l.intensity = size * size * 5 * (1 + .25 * noise1(t * 12 + seed));
  } };
}

// Embers / ash: points drifting upward in a box
export function embers(scene, box = [40, 20, 40], n = 1500, col = '#ffa040', center = V(0, 0, 0)) {
  const pos = new Float32Array(n * 3), base = []; for (let i = 0; i < n; i++) base.push([R(-1, 1) * box[0] / 2, R(0, 1) * box[1], R(-1, 1) * box[2] / 2, R(.3, 1.2)]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: new THREE.Color(col).multiplyScalar(4), size: .08, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  pts.position.copy(center); scene.add(pts);
  return { pts, update(t) { base.forEach((b, i) => { pos[i * 3] = b[0] + Math.sin(t * .7 + i) * .8; pos[i * 3 + 1] = (b[1] + t * b[3] * 1.5) % box[1]; pos[i * 3 + 2] = b[2] + Math.cos(t * .5 + i) * .8; }); geo.attributes.position.needsUpdate = true; } };
}
