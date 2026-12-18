import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fabricSet, sideSet, coirSet, foamSet, feltSet, quiltAO, pipingNormal, contactShadow, embroideryTexture } from './textures.js';

// Процедурная модель матраса. Оси: X — ширина, Z — длина, Y — высота. Единицы — метры.
// Матрас строится заново при смене размера, а затем плавно «дорастает» до новых габаритов.

const CORNER_R = 0.04;
const PIPE_R = 0.0075;
const BULGE = 0.009;
const SHELL = 0.009; // толщина стёганого слоя сверху и снизу
const ease = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function perimeter(W, L, r, n) {
  const s = new THREE.Shape();
  const w = W / 2, l = L / 2;
  s.moveTo(-w + r, -l);
  s.lineTo(w - r, -l); s.absarc(w - r, -l + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w, l - r); s.absarc(w - r, l - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w + r, l); s.absarc(-w + r, l - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w, -l + r); s.absarc(-w + r, -l + r, r, Math.PI, Math.PI * 1.5, false);
  return s.getSpacedPoints(n).slice(0, n); // Vector2(x, z)
}

function outwardNormals(pts) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    const nn = new THREE.Vector2(t.y, -t.x);
    if (nn.dot(p) < 0) nn.negate();
    return nn;
  });
}

// Проверяет, что треугольники смотрят наружу; при необходимости разворачивает индексы
function orient(geo, expected) {
  const idx = geo.index.array, pos = geo.attributes.position;
  const a = new THREE.Vector3().fromBufferAttribute(pos, idx[0]);
  const b = new THREE.Vector3().fromBufferAttribute(pos, idx[1]);
  const c = new THREE.Vector3().fromBufferAttribute(pos, idx[2]);
  const n = b.clone().sub(a).cross(c.clone().sub(a));
  if (n.dot(expected(a)) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    geo.index.needsUpdate = true;
  }
}

function sideWall(pts, normals, H) {
  const rows = 10, n = pts.length;
  const pos = [], nor = [], uv = [], index = [];
  let arc = 0;
  for (let i = 0; i <= n; i++) {
    const p = pts[i % n], nn = normals[i % n];
    if (i > 0) arc += p.distanceTo(pts[i - 1]);
    for (let j = 0; j <= rows; j++) {
      const v = j / rows, y = v * H;
      const off = BULGE * Math.sin(Math.PI * v);
      pos.push(p.x + nn.x * off, y, p.y + nn.y * off);
      const ny = -Math.cos(Math.PI * v) * BULGE * Math.PI / H;
      const len = Math.hypot(1, ny);
      nor.push(nn.x / len, ny / len, nn.y / len);
      uv.push(arc / 0.3, y / 0.3);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const a = i * (rows + 1) + j, b = (i + 1) * (rows + 1) + j;
    index.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  orient(g, (p) => new THREE.Vector3(p.x, 0, p.z));
  return g;
}

// Стёганая панель: ромбы-«подушки» между линиями строчки
function quiltPanel(W, L, puff, cell, quality) {
  const res = quality === 'low' ? 0.022 : 0.012;
  const nx = Math.min(180, Math.ceil(W / res)), nz = Math.min(220, Math.ceil(L / res));
  const g = new THREE.PlaneGeometry(W, L, nx, nz);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  const uv1 = new Float32Array(p.count * 2);
  const w = W / 2, l = L / 2, r = CORNER_R;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i);
    let edge = Math.min(w - Math.abs(x), l - Math.abs(z));
    if (Math.abs(x) > w - r && Math.abs(z) > l - r) {
      const cx = Math.sign(x) * (w - r), cz = Math.sign(z) * (l - r);
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
      if (d > r) { x = cx + (dx / d) * r; z = cz + (dz / d) * r; }
      edge = r - Math.min(r, Math.hypot(x - cx, z - cz));
    }
    const a = (x + z) / cell, b = (x - z) / cell;
    const fa = a - Math.round(a), fb = b - Math.round(b);
    const q = Math.max(0, (1 - 4 * fa * fa) * (1 - 4 * fb * fb));
    const f = smooth(0, 0.075, edge);
    const y = f * (puff * 0.4 + puff * 0.6 * Math.pow(q, 0.55));
    p.setXYZ(i, x, y, z);
    uv.setXY(i, x / 0.5, z / 0.5);
    uv1[i * 2] = a + 0.5; uv1[i * 2 + 1] = b + 0.5;
  }
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2));
  g.computeVertexNormals();
  orient(g, () => new THREE.Vector3(0, 1, 0));
  return g;
}

function ringTube(pts, normals, y, out, radius, radial = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p, i) => new THREE.Vector3(p.x + normals[i].x * out, y, p.y + normals[i].y * out)), true, 'centripetal');
  const g = new THREE.TubeGeometry(curve, pts.length, radius, radial, true);
  const uv = g.attributes.uv, len = curve.getLength();
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 0.012);
  return g;
}

// UV по мировым координатам, чтобы волокна не растягивались на тонких гранях
function worldUV(g, scale) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ay > 0.5) uv.setXY(i, p.getX(i) / scale, p.getZ(i) / scale);
    else if (ax > 0.5) uv.setXY(i, p.getZ(i) / scale, p.getY(i) / scale);
    else uv.setXY(i, p.getX(i) / scale, p.getY(i) / scale);
  }
  return g;
}

function box(x0, x1, y0, y1, z0, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}

// Плита слоя; в режиме разреза из неё вырезается угол
function slab(w, l, y0, y1, cut) {
  const parts = cut
    ? [box(-w, cut.x, y0, y1, -l, l), box(cut.x, w, y0, y1, -l, cut.z)]
    : [box(-w, w, y0, y1, -l, l)];
  return worldUV(parts.length > 1 ? mergeGeometries(parts) : parts[0], 0.35);
}

const springCache = new Map();
function springGeometry(h, quality) {
  const key = `${h.toFixed(3)}:${quality}`;
  if (springCache.has(key)) return springCache.get(key);
  const turns = 5, R = 0.027;
  class Helix extends THREE.Curve {
    getPoint(t, target = new THREE.Vector3()) {
      const a = t * turns * Math.PI * 2;
      const r = R * (0.78 + 0.22 * Math.sin(Math.PI * t)); // бочкообразная пружина
      return target.set(Math.cos(a) * r, t * h, Math.sin(a) * r);
    }
  }
  const g = new THREE.TubeGeometry(new Helix(), quality === 'low' ? 36 : 70, 0.0019, quality === 'low' ? 4 : 5, false);
  springCache.set(key, g);
  return g;
}

export class Mattress extends THREE.Group {
  constructor({ quality = 'high' } = {}) {
    super();
    this.quality = quality;
    this.flipper = new THREE.Group();
    this.body = new THREE.Group();
    this.shell = new THREE.Group();
    this.core = new THREE.Group();
    this.add(this.flipper);
    this.flipper.add(this.body);
    this.body.add(this.shell, this.core);
    this.state = null;
    this.explode = 0;
    this.highlight = -1;
    this.flipT = 0; this.flipTarget = 0;
    this.grow = 1;
    this.layerMeshes = [];

    const fs = fabricSet('ornament'), ss = sideSet();
    const fabric = new THREE.MeshPhysicalMaterial({ map: fs.map, normalMap: fs.normalMap, roughnessMap: fs.roughnessMap, normalScale: new THREE.Vector2(0.55, 0.55), aoMap: quiltAO(), aoMapIntensity: 1, roughness: 1, sheen: 0.6, sheenRoughness: 0.45, side: THREE.DoubleSide });
    const side = new THREE.MeshPhysicalMaterial({ map: ss.map, normalMap: ss.normalMap, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.85, sheen: 0.5, sheenRoughness: 0.5, side: THREE.DoubleSide });
    this.m = {
      fabric, side,
      pipe: new THREE.MeshPhysicalMaterial({ roughness: 0.55, sheen: 0.6, sheenRoughness: 0.4, normalMap: pipingNormal(), normalScale: new THREE.Vector2(0.8, 0.8) }),
      zip: new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.35, metalness: 0.6 }),
      emb: new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
      strap: new THREE.MeshPhysicalMaterial({ roughness: 0.7, sheen: 0.5, sheenRoughness: 0.5, normalMap: pipingNormal(), normalScale: new THREE.Vector2(0.5, 0.5), side: THREE.DoubleSide }),
      metal: new THREE.MeshStandardMaterial({ color: 0xc3c8d0, roughness: 0.32, metalness: 1 }),
    };
    this.layerMat = {
      coir: () => new THREE.MeshStandardMaterial({ ...coirSet(), roughness: 1 }),
      foam: () => new THREE.MeshStandardMaterial({ ...foamSet(), roughness: 0.95 }),
      felt: () => new THREE.MeshStandardMaterial({ ...feltSet(), roughness: 1 }),
      memory: () => new THREE.MeshStandardMaterial({ ...foamSet(), roughness: 0.9, color: 0xf2f4f7 }),
      latex: () => new THREE.MeshStandardMaterial({ ...foamSet(), roughness: 0.75, color: 0xf0d999 }),
      frame: () => new THREE.MeshStandardMaterial({ ...foamSet(), roughness: 0.95, color: 0xdfe3ea }),
    };
    this.target = { fabric: new THREE.Color(), pipe: new THREE.Color() };
    this.clipLocal = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
    this.clipWorld = this.clipLocal.map((p) => p.clone());
    for (const k of ['fabric', 'side', 'pipe', 'zip', 'emb', 'strap']) { this.m[k].clippingPlanes = this.clipWorld; this.m[k].clipIntersection = true; }
  }

  // state: { w, l, h (см), layers, color, piping, fabric:{sheen, rough}, pattern, zipper, handles, embroidery, cut, flipped, thin }
  set(s) {
    const prev = this.state;
    this.state = s;
    const geomKey = JSON.stringify([s.w, s.l, s.h, s.layers, s.zipper, s.handles, s.cut, s.embroidery || '']);
    if (!prev || prev.geomKey !== geomKey) {
      s.geomKey = geomKey;
      const sizeChanged = prev && (prev.w !== s.w || prev.l !== s.l || prev.h !== s.h);
      this.build();
      if (sizeChanged) {
        this.growFrom = new THREE.Vector3(prev.w / s.w, prev.h / s.h, prev.l / s.l);
        this.grow = 0;
      }
    } else s.geomKey = geomKey;

    if (!prev || prev.pattern !== s.pattern) {
      const t = fabricSet(s.pattern);
      Object.assign(this.m.fabric, { map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap });
      this.m.fabric.needsUpdate = true;
    }
    this.target.fabric.set(s.color);
    this.target.pipe.set(s.piping);
    if (!prev) { this.m.fabric.color.copy(this.target.fabric); this.m.side.color.copy(this.target.fabric); this.m.pipe.color.copy(this.target.pipe); }
    this.m.fabric.sheen = s.fabric?.sheen ?? 0.5;
    this.m.fabric.roughness = s.fabric?.rough ?? 0.82;
    this.m.fabric.sheenColor = new THREE.Color(s.color).lerp(new THREE.Color(0xffffff), 0.55);
    this.m.side.sheenColor = this.m.fabric.sheenColor;
    if (prev && prev.piping !== s.piping && s.embroidery && this.m.emb.map) {
      this.m.emb.map.dispose();
      this.m.emb.map = embroideryTexture(s.embroidery, s.piping, this.m.emb.map.image.width / this.m.emb.map.image.height);
      this.m.emb.needsUpdate = true;
    }
    this.m.strap.color.set(s.piping);
    this.flipTarget = s.flipped ? 1 : 0;
  }

  dims() {
    const s = this.state;
    return { W: s.w / 100, L: s.l / 100, H: s.h / 100 };
  }

  cutCorner() {
    const { W, L } = this.dims();
    return { x: W / 2 - Math.min(0.55, W * 0.42), z: L / 2 - 0.6 };
  }

  build() {
    for (const g of [this.shell, this.core]) {
      for (const c of [...g.children]) { g.remove(c); c.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    }
    this.layerMeshes = [];
    const s = this.state;
    const { W, L, H } = this.dims();
    const thin = H < 0.1;
    const puff = thin ? Math.min(0.012, H * 0.22) : 0.02;
    const pts = perimeter(W, L, CORNER_R, this.quality === 'low' ? 220 : 360);
    const nrm = outwardNormals(pts);
    const part = (mesh, name, shadow = true) => { mesh.userData.part = name; mesh.castShadow = shadow; mesh.receiveShadow = true; return mesh; };

    // чехол
    const wall = part(new THREE.Mesh(sideWall(pts, nrm, H), this.m.side), 'fabric');
    const quilt = quiltPanel(W, L, puff, thin ? 0.12 : 0.17, this.quality);
    const top = part(new THREE.Mesh(quilt, this.m.fabric), 'fabric');
    top.position.y = H;
    const bottom = part(new THREE.Mesh(quilt, this.m.fabric), 'fabric');
    bottom.scale.y = -1;
    this.top = top; this.bottom = bottom; this.wall = wall;
    const pipes = new THREE.Group();
    pipes.add(part(new THREE.Mesh(ringTube(pts, nrm, H, 0.0015, PIPE_R), this.m.pipe), 'piping'));
    pipes.add(part(new THREE.Mesh(ringTube(pts, nrm, 0, 0.0015, PIPE_R), this.m.pipe), 'piping'));
    this.pipes = pipes;
    this.shell.add(wall, top, bottom, pipes);

    // мягкая контактная тень на полу — без неё предмет «висит»
    if (this.shadowPlane) { this.remove(this.shadowPlane); this.shadowPlane.geometry.dispose(); }
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.32, L + 0.32), new THREE.MeshBasicMaterial({ map: contactShadow(W / L), transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }));
    sp.rotation.x = -Math.PI / 2;
    sp.position.y = 0.002;
    sp.renderOrder = -1;
    sp.raycast = () => {};
    this.shadowPlane = sp;
    this.add(sp);

    if (s.zipper && !thin) {
      const y = H - 0.028;
      const out = BULGE * Math.sin(Math.PI * (y / H)) + 0.0008;
      const zip = part(new THREE.Mesh(ringTube(pts, nrm, y, out, 0.0024, 6), this.m.zip), 'zipper', false);
      const pull = part(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.004), this.m.zip), 'zipper', false);
      pull.position.set(W * 0.28, y - 0.012, L / 2 + out + 0.003);
      this.shell.add(zip, pull);
    }
    if (s.handles && !thin) {
      // ручки для переворота: вертикальные ленты 4 см на боковине,
      // по две на каждой длинной стороне; в середине лента отходит — под руку
      const hw = 0.02, y0 = 0.012, y1 = H - 0.012, n = 40;
      const pos = [], uv = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, y = y0 + t * (y1 - y0);
        const out = BULGE * Math.sin(Math.PI * (y / H)) + 0.0015 + 0.012 * Math.pow(Math.sin(Math.PI * t), 1.5);
        pos.push(out, y, -hw, out, y, hw);
        uv.push(0, t * (y1 - y0) * 12, 1, t * (y1 - y0) * 12);
        if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const strap = new THREE.BufferGeometry();
      strap.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      strap.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      strap.setIndex(idx);
      strap.computeVertexNormals();
      for (const sx of [-1, 1]) for (const z of [-L * 0.25, L * 0.25]) {
        const h = part(new THREE.Mesh(strap, this.m.strap), 'handles');
        h.position.set(sx * (W / 2 - 0.0005), 0, z);
        if (sx < 0) h.rotation.y = Math.PI;
        this.shell.add(h);
      }
    }
    if (s.embroidery) {
      // вышивка — на тканой этикетке, вшитой в верхний шов торца в ногах
      const eh = Math.min(0.1, H * 0.62);
      const ew = Math.min(0.24, Math.max(0.085, eh * (0.35 + 0.16 * [...s.embroidery].length)));
      this.m.emb.map?.dispose();
      this.m.emb.map = embroideryTexture(s.embroidery, s.piping, ew / eh);
      this.m.emb.needsUpdate = true;
      const emb = part(new THREE.Mesh(new THREE.PlaneGeometry(ew, eh), this.m.emb), 'embroidery', false);
      // верх вшит в шов под кантом, низ лежит на выпуклой боковине
      const yTop = H - 0.002, yBot = yTop - eh;
      const zTop = PIPE_R * 0.6, zBot = BULGE * Math.sin(Math.PI * (yBot / H)) + 0.003;
      emb.position.set(0, (yTop + yBot) / 2, L / 2 + (zTop + zBot) / 2);
      emb.rotation.x = Math.atan2(zTop - zBot, eh);
      this.shell.add(emb);
    }

    // внутренние слои
    const layers = s.layers || [];
    const total = layers.reduce((a, x) => a + x.cm, 0);
    const inner = H - SHELL * 2;
    const k = total ? inner / total : 0;
    const w = W / 2 - 0.012, l = L / 2 - 0.012;
    const cut = s.cut ? this.cutCorner() : null;
    let y = SHELL;
    layers.forEach((layer, i) => {
      const t = layer.cm * k;
      const g = new THREE.Group();
      g.userData = { index: i, type: layer.type, base: y, thickness: t };
      if (layer.type === 'springs') {
        const fm = this.layerMat.frame();
        const fw = 0.045;
        const frames = cut
          ? [box(-w, -w + fw, y, y + t, -l, l), box(w - fw, w, y, y + t, -l, cut.z), box(-w, cut.x, y, y + t, l - fw, l), box(-w, w, y, y + t, -l, -l + fw)]
          : [box(-w, -w + fw, y, y + t, -l, l), box(w - fw, w, y, y + t, -l, l), box(-w, w, y, y + t, l - fw, l), box(-w, w, y, y + t, -l, -l + fw)];
        const frame = new THREE.Mesh(worldUV(mergeGeometries(frames), 0.35), fm);
        frame.receiveShadow = true;
        g.add(frame);
        const step = 0.068;
        const cols = Math.floor((2 * (w - fw)) / step), rows = Math.floor((2 * (l - fw)) / step);
        const ox = -((cols - 1) * step) / 2, oz = -((rows - 1) * step) / 2;
        const list = [];
        for (let cx = 0; cx < cols; cx++) for (let rz = 0; rz < rows; rz++) {
          const px = ox + cx * step, pz = oz + rz * step;
          if (cut && px > cut.x - 0.02 && pz > cut.z - 0.02) continue;
          list.push([px, pz]);
        }
        const inst = new THREE.InstancedMesh(springGeometry(t * 0.98, this.quality), this.m.metal, list.length);
        const mtx = new THREE.Matrix4();
        list.forEach(([px, pz], j) => inst.setMatrixAt(j, mtx.makeRotationY(j * 1.7).setPosition(px, y + t * 0.01, pz)));
        g.add(inst);
        g.userData.mats = [fm];
      } else {
        const mat = this.layerMat[layer.type]();
        if (layer.type === 'foam' && layer.density === 30) mat.color.set(0xd9c27e);
        const mesh = new THREE.Mesh(slab(w, l, y, y + t, cut), mat);
        mesh.receiveShadow = true; mesh.castShadow = true;
        g.add(mesh);
        g.userData.mats = [mat];
      }
      this.core.add(g);
      this.layerMeshes.push(g);
      y += t;
    });

    const c = this.cutCorner();
    this.clipLocal[0].constant = c.x;
    this.clipLocal[1].constant = c.z;
    this.flipper.position.y = H / 2 + puff;
    this.body.position.y = -H / 2;
    this.puff = puff;
    this.applyExplode();
  }

  setExplode(t) { this.explode = t; this.applyExplode(); }

  applyExplode() {
    if (!this.state) return;
    const t = this.explode, n = this.layerMeshes.length;
    const { H } = this.dims();
    const gap = 0.085;
    this.layerMeshes.forEach((g, i) => { g.position.y = (i + 1) * gap * t; });
    this.top.position.y = H + (n + 1.6) * gap * t;
    this.bottom.position.y = -gap * 0.6 * t;
    const shellOpacity = 1 - smooth(0, 0.6, t);
    for (const k of ['side', 'pipe', 'zip', 'emb']) {
      const m = this.m[k];
      m.transparent = k === 'emb' || shellOpacity < 1;
      m.opacity = shellOpacity;
      m.depthWrite = shellOpacity > 0.5;
    }
    this.wall.visible = this.pipes.visible = shellOpacity > 0.01;
    if (this.shadowPlane) this.shadowPlane.material.opacity = 0.62 * (1 - smooth(0, 0.4, t));
    for (const c of this.shell.children) if (c.userData.part === 'handles' || c.userData.part === 'zipper' || c.userData.part === 'embroidery') c.visible = shellOpacity > 0.01;
    this.core.visible = t > 0.001 || !!this.state.cut;
  }

  setHighlight(i) {
    this.highlight = i;
    this.layerMeshes.forEach((g, j) => {
      for (const m of g.userData.mats || []) m.emissive?.set(j === i ? 0x5a3a08 : 0x000000);
    });
    this.m.fabric.emissive.set(i === 'cover' ? 0x2a1c04 : 0x000000);
  }

  // мировые координаты правого края каждого слоя — для подписей в истории
  anchors() {
    const { W } = this.dims();
    const out = this.layerMeshes.map((g) => {
      const v = new THREE.Vector3(W / 2, g.userData.base + g.userData.thickness / 2 + g.position.y, 0);
      return { type: g.userData.type, pos: this.body.localToWorld(v) };
    });
    out.push({ type: 'cover', pos: this.body.localToWorld(new THREE.Vector3(W / 2, this.top.position.y + this.puff * 0.5, 0)) });
    return out;
  }

  tick(dt) {
    const k = 1 - Math.exp(-dt * 7);
    this.m.fabric.color.lerp(this.target.fabric, k);
    this.m.side.color.copy(this.m.fabric.color).multiplyScalar(0.94);
    this.m.pipe.color.lerp(this.target.pipe, k);

    if (this.grow < 1) {
      this.grow = Math.min(1, this.grow + dt / 0.7);
      const e = ease(this.grow);
      this.body.scale.set(
        THREE.MathUtils.lerp(this.growFrom.x, 1, e),
        THREE.MathUtils.lerp(this.growFrom.y, 1, e),
        THREE.MathUtils.lerp(this.growFrom.z, 1, e),
      );
    }

    if (this.flipT !== this.flipTarget) {
      const dir = Math.sign(this.flipTarget - this.flipT);
      this.flipT = Math.min(1, Math.max(0, this.flipT + dir * dt / 0.9));
      const e = this.flipT < 0.5 ? 4 * this.flipT ** 3 : 1 - (-2 * this.flipT + 2) ** 3 / 2;
      this.flipper.rotation.z = e * Math.PI;
      const { H } = this.dims();
      this.flipper.position.y = H / 2 + this.puff + Math.sin(e * Math.PI) * 0.28;
      if (this.shadowPlane) this.shadowPlane.material.opacity = 0.62 * (1 - Math.sin(e * Math.PI) * 0.7);
    }

    this.updateMatrixWorld();
    this.clipLocal.forEach((p, i) => this.clipWorld[i].copy(p).applyMatrix4(this.body.matrixWorld));
    if (!this.state?.cut) this.clipWorld.forEach((p) => { p.normal.set(0, -1, 0); p.constant = 100; });
  }
}
