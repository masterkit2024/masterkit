import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { oakSet, plasterSet, woolSet, linenSet } from './textures.js';

// Спальня вокруг матраса: пол, стены, окно, кровать с изголовьем, тумба с лампой, ковёр, подушки и плед.
// setTime(0..1) меняет свет от ночи (горит лампа, за окном луна) до утра (солнце из окна).

const BED_H = 0.34; // высота основания кровати — на нём лежит матрас

function pillowGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 24, 6, 16);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2), z = p.getZ(i) / (d / 2);
    const k = (1 - x * x * x * x) * (1 - z * z * z * z);
    p.setXYZ(i, p.getX(i) * (1 - 0.06 * (1 - k)), p.getY(i) * (0.25 + 0.75 * Math.sqrt(Math.max(0, k))), p.getZ(i) * (1 - 0.04 * Math.abs(y)));
  }
  g.computeVertexNormals();
  return g;
}

// плед, свисающий с краёв матраса
function throwGeometry(W, depth, drop) {
  const span = W + drop * 2;
  const g = new THREE.PlaneGeometry(span, depth, 60, 18);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const over = Math.abs(x) - W / 2;
    let y = 0.012 + Math.sin(z * 18 + x * 3) * 0.004;
    let nx = x;
    if (over > 0) { y = -Math.min(over, drop) + 0.01; nx = Math.sign(x) * (W / 2 + 0.018 + Math.sin(over * 9) * 0.01); }
    p.setXYZ(i, nx, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export class Bedroom extends THREE.Group {
  constructor({ linens = true, low = false } = {}) {
    super();
    this.linens = linens;
    this.low = low;
    const oak = oakSet(), plaster = plasterSet(), wool = woolSet(), linen = linenSet();
    this.mat = {
      floor: new THREE.MeshStandardMaterial({ ...oak, roughness: 0.48, color: 0xffffff }),
      wall: new THREE.MeshStandardMaterial({ color: 0xb9b2a7, roughness: 0.95, normalMap: plaster.normalMap }),
      wall2: new THREE.MeshStandardMaterial({ color: 0xa9a196, roughness: 0.95, normalMap: plaster.normalMap }),
      uph: new THREE.MeshPhysicalMaterial({ color: 0x5b5752, roughness: 0.9, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x8a857e), map: linen.map, normalMap: linen.normalMap }),
      wood: new THREE.MeshStandardMaterial({ ...oak, color: 0x9c8a74, roughness: 0.5 }),
      sheet: new THREE.MeshPhysicalMaterial({ color: 0xf4f3ef, roughness: 0.92, sheen: 1, sheenRoughness: 0.6, map: linen.map, normalMap: linen.normalMap }),
      throw: new THREE.MeshPhysicalMaterial({ color: 0x6b2633, roughness: 1, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xb06070), ...wool, normalScale: new THREE.Vector2(0.6, 0.6) }),
      rug: new THREE.MeshStandardMaterial({ ...wool, color: 0xd8d2c8, roughness: 1 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: 0x2c2b29, roughness: 0.35, clearcoat: 0.6 }),
      shade: new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffb45c, emissiveIntensity: 0 }),
      sky: new THREE.MeshBasicMaterial({ color: 0x1b2440, toneMapped: false }),
      frame: new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.6, metalness: 0.3 }),
    };
    this.static = new THREE.Group();
    this.bed = new THREE.Group();
    this.add(this.static, this.bed);

    this.lamp = new THREE.PointLight(0xffb066, 0, 5.5, 1.7);
    this.moon = new THREE.DirectionalLight(0x9fb4ff, 0);
    this.add(this.lamp, this.moon, this.moon.target);
  }

  // перестроить кровать под размер матраса (метры)
  fit(W, L) {
    for (const g of [this.static, this.bed]) for (const c of [...g.children]) { g.remove(c); c.geometry?.dispose(); }
    const m = this.mat;
    const cast = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
    const backZ = -L / 2 - 0.2;
    const winX = -(W / 2 + 1.75);

    // пол и ковёр
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), m.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const rug = new THREE.Mesh(new RoundedBoxGeometry(W + 1.5, 0.012, L * 0.75, 2, 0.006), m.rug);
    rug.position.set(0, 0.006, L * 0.18);
    rug.receiveShadow = true;
    // стены
    const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.4), m.wall);
    back.position.set(0, 1.7, backZ);
    back.receiveShadow = true;
    // левая стена с окном: четыре куска вокруг проёма
    const side = new THREE.Group();
    const wz0 = -0.2, wz1 = 1.4, wy0 = 0.6, wy1 = 2.55;
    const piece = (z0, z1, y0, y1) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, y1 - y0, z1 - z0), m.wall2); b.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2); b.receiveShadow = b.castShadow = true; return b; };
    side.add(piece(backZ, wz0, 0, 3.4), piece(wz1, 6, 0, 3.4), piece(wz0, wz1, 0, wy0), piece(wz0, wz1, wy1, 3.4));
    for (const z of [wz0, (wz0 + wz1) / 2, wz1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, wy1 - wy0, 0.035), m.frame); f.position.set(0.02, (wy0 + wy1) / 2, z); f.castShadow = true; side.add(f); }
    for (const y of [wy0, (wy0 + wy1) * 0.42 + wy1 * 0.16, wy1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, wz1 - wz0), m.frame); f.position.set(0.02, y, (wz0 + wz1) / 2); f.castShadow = true; side.add(f); }
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(wz1 - wz0 + 0.4, wy1 - wy0 + 0.4), m.sky);
    sky.rotation.y = Math.PI / 2;
    sky.position.set(-0.9, (wy0 + wy1) / 2, (wz0 + wz1) / 2);
    side.add(sky);
    side.position.x = winX;
    this.static.add(floor, rug, back, side);

    // кровать: основание, ножки, изголовье с вертикальными каналами
    const bw = W + 0.14, bl = L + 0.12;
    const base = cast(new THREE.Mesh(new RoundedBoxGeometry(bw, BED_H - 0.08, bl, 4, 0.03), m.uph));
    base.position.set(0, 0.08 + (BED_H - 0.08) / 2, 0);
    this.bed.add(base);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.08, 16), m.wood));
      leg.position.set(sx * (bw / 2 - 0.08), 0.04, sz * (bl / 2 - 0.08));
      this.bed.add(leg);
    }
    const hbH = 1.05, hbZ = -bl / 2 - 0.05;
    const n = Math.max(5, Math.round(bw / 0.2));
    const cw = bw / n;
    const channel = new RoundedBoxGeometry(cw * 0.98, hbH, 0.12, 4, Math.min(0.05, cw * 0.45));
    for (let i = 0; i < n; i++) {
      const c = cast(new THREE.Mesh(channel, m.uph));
      c.position.set(-bw / 2 + cw * (i + 0.5), BED_H + hbH / 2 - 0.12, hbZ);
      this.bed.add(c);
    }
    // тумба с лампой справа
    const ns = new THREE.Group();
    const stand = cast(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.5, 0.42, 3, 0.012), m.wood));
    stand.position.y = 0.25;
    const lampBase = cast(new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 20), m.ceramic));
    lampBase.scale.y = 1.35; lampBase.position.y = 0.62;
    const stem = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8), m.frame));
    stem.position.y = 0.82;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.2, 40, 1, true), m.shade);
    shade.position.y = 0.95;
    ns.add(stand, lampBase, stem, shade);
    ns.position.set(bw / 2 + 0.42, 0, -bl / 2 + 0.3);
    this.static.add(ns);
    this.lamp.position.set(ns.position.x, 0.95, ns.position.z);
    this.moon.position.set(winX - 3, 3.6, 0.6);
    this.moon.target.position.set(0, 0, 0.2);

    // бельё
    if (this.linensGroup) { this.remove(this.linensGroup); this.linensGroup.traverse((o) => o.geometry?.dispose()); }
    this.linensGroup = new THREE.Group();
    this.add(this.linensGroup);
    if (this.linens) {
      const pc = W >= 1.35 ? 2 : 1;
      const pw = Math.min(0.68, (W - 0.12) / pc);
      for (let i = 0; i < pc; i++) {
        const p = cast(new THREE.Mesh(pillowGeometry(pw, 0.16, 0.42), m.sheet));
        p.position.set(pc === 1 ? 0 : (i - 0.5) * (pw + 0.04), 0.08, -L / 2 + 0.3);
        p.rotation.x = -0.32;
        this.linensGroup.add(p);
      }
      const t = cast(new THREE.Mesh(throwGeometry(W, 0.62, 0.22), m.throw));
      t.position.set(0, 0, L / 2 - 0.45);
      this.linensGroup.add(t);
    }
    this.bedTop = BED_H;
    return BED_H;
  }

  // бельё лежит на матрасе высотой h (м); a — видимость 0..1
  placeLinens(h, a = 1) {
    if (!this.linensGroup) return;
    this.linensGroup.position.y = BED_H + h;
    this.linensGroup.visible = a > 0.01;
    for (const m of [this.mat.sheet, this.mat.throw]) {
      const t = a < 0.999;
      if (m.transparent !== t) { m.transparent = t; m.depthWrite = !t; m.needsUpdate = true; }
      m.opacity = a;
    }
    this.linensGroup.traverse((o) => { if (o.isMesh) o.castShadow = a > 0.5; });
  }

  // 0 — ночь, 1 — утро. Управляет лампой, окном и общим светом сцены
  setTime(t, stage) {
    const night = 1 - t;
    this.lamp.intensity = 2.6 * Math.pow(night, 1.5);
    this.mat.shade.emissiveIntensity = 1.4 * Math.pow(night, 1.5);
    this.moon.intensity = 0.9 * night;
    const skyNight = new THREE.Color(0x18213c), skyDawn = new THREE.Color(0xf3c9a0), skyDay = new THREE.Color(0xdde8f2);
    this.mat.sky.color.copy(t < 0.6 ? skyNight.clone().lerp(skyDawn, t / 0.6) : skyDawn.clone().lerp(skyDay, (t - 0.6) / 0.4)).multiplyScalar(0.4 + t * 1.4);
    if (stage) {
      stage.key.color.setHSL(0.08, 0.55 - t * 0.25, 0.6 + t * 0.2);
      stage.key.intensity = 0.15 + 3.4 * Math.pow(t, 1.3);
      stage.fill.intensity = 0.05 + 0.5 * t;
      stage.scene.environmentIntensity = 0.12 + 0.55 * t;
    }
  }
}
