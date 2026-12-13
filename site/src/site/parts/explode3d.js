// «Что внутри»: при прокрутке матрас поднимается, слои расходятся,
// а подписи по очереди показывают каждый слой с линией-выноской.
import * as THREE from 'three';
import { Stage } from '../../three/stage.js';
import { Mattress } from '../../three/mattress.js';
import { mattressState } from '../../state.js';
import { reduced } from '../layout.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function mountExplode(root) {
  const canvas = root.querySelector('.xp-canvas');
  const caps = [...root.querySelectorAll('.xp-caps li')];
  const line = root.querySelector('.xp-line line');
  const dot = root.querySelector('.xp-line circle');
  const bar = root.querySelector('.xp-bar i');
  const pin = root.querySelector('.xp-pin');

  let stage;
  try {
    stage = new Stage(canvas, { alpha: true, post: true, fov: 30 });
  } catch {
    root.classList.add('xp-static');
    return;
  }
  stage.ground.material.opacity = 0.35;
  stage.scene.environmentIntensity = 0.55;
  stage.key.intensity = 2.4;
  const rim = new THREE.DirectionalLight(0xffe2c0, 1.1);
  rim.position.set(-3, 2.2, -3.5);
  stage.scene.add(rim);

  const m = new Mattress({ quality: stage.low ? 'low' : 'high' });
  const { state } = mattressState({ base: 'spr', model: 'elit', height: 30, a: null, b: null, color: 'pearl', piping: 'gold', pattern: 'ornament' });
  m.set(state);
  m.rotation.y = -0.42;
  stage.scene.add(m);
  m.tick(1);

  // слой для каждой подписи: верхний из одинаковых (матрас собран зеркально)
  const capIndex = caps.map((li) => {
    const type = li.dataset.type;
    if (type === 'cover') return -1;
    let best = -1;
    m.layerMeshes.forEach((g, i) => { if (g.userData.type === type) best = i; });
    return best;
  });

  const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  const POSE = {
    whole: [new THREE.Vector3(2.9, 1.9, 3.3), new THREE.Vector3(0, 0.15, 0)],
    open: [new THREE.Vector3(4.3, 2.05, 3.1), new THREE.Vector3(0, 0.6, 0)],
  };
  let mobile = false, vw = 1, vh = 1;
  const layout = (w, h) => {
    mobile = w < 820; vw = w; vh = h;
    stage.camera.fov = mobile ? 44 : 30;
    stage.camera.updateProjectionMatrix();
  };
  // сдвиг кадра: в начале матрас справа от заголовка, после разлёта — слева от подписей
  const frame = (k) => {
    if (mobile) stage.camera.setViewOffset(vw, vh, 0, vh * (-0.13 + 0.29 * k), vw, vh);
    else stage.camera.setViewOffset(vw, vh, vw * (-0.13 + 0.3 * k), vh * 0.03 * (1 - k), vw, vh);
  };
  stage.onResize(layout);
  layout(canvas.clientWidth, canvas.clientHeight);

  const tmp = new THREE.Vector3();
  let shown = -2, explode = 0, p = 0;
  const progress = () => {
    const r = root.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  };

  stage.onTick((dt, t) => {
    p += (progress() - p) * (1 - Math.exp(-dt * 9));
    const e = smooth(0.06, 0.34, p);
    explode = e;
    m.setExplode(e);

    const k = smooth(0.02, 0.4, p);
    cam.pos.lerpVectors(POSE.whole[0], POSE.open[0], k);
    cam.look.lerpVectors(POSE.whole[1], POSE.open[1], k);
    if (mobile) cam.pos.multiplyScalar(1.32);
    frame(k);
    // лёгкое «дыхание» камеры, пока человек не листает
    if (!reduced) cam.pos.x += Math.sin(t * 0.35) * 0.06, cam.pos.y += Math.sin(t * 0.27) * 0.03;
    stage.camera.position.copy(cam.pos);
    stage.camera.lookAt(cam.look);
    m.rotation.y = -0.42 - (reduced ? 0 : p * 0.22);
    m.tick(dt);

    // подписи: после разлёта, по очереди
    const span = (0.97 - 0.38) / caps.length;
    const idx = p < 0.36 ? -2 : Math.min(caps.length - 1, Math.floor((p - 0.38) / span));
    if (idx !== shown) {
      shown = idx;
      caps.forEach((li, i) => li.classList.toggle('on', i === Math.max(0, idx) && idx > -2));
      m.setHighlight(idx < 0 ? -1 : capIndex[idx] === -1 ? 'cover' : capIndex[idx]);
      pin.classList.toggle('xp-reading', idx > -2);
    }
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    pin.style.setProperty('--intro', String(1 - smooth(0.12, 0.3, p)));

    // выноска от подписи к слою
    if (idx > -2) {
      // точка на ближнем к подписи краю слоя
      const ci = capIndex[Math.max(0, idx)];
      const { W, L } = m.dims();
      const g = ci === -1 ? m.top : m.layerMeshes[ci];
      const y = ci === -1 ? m.top.position.y + m.puff * 0.5 : g.userData.base + g.userData.thickness / 2 + g.position.y;
      let s = null;
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [a * (W / 2 - 0.09), b * (L / 2 - 0.004)])) {
        const q = stage.project(m.body.localToWorld(tmp.set(x, y, z)));
        if (!s || q.x > s.x) s = q;
      }
      const li = caps[Math.max(0, idx)].getBoundingClientRect(), pr = pin.getBoundingClientRect();
      const x2 = mobile ? li.right - pr.left - 18 : li.left - pr.left - 18;
      const y2 = mobile ? li.top - pr.top - 14 : li.top - pr.top + 14;
      line.setAttribute('x1', s.x); line.setAttribute('y1', s.y);
      line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      dot.setAttribute('cx', s.x); dot.setAttribute('cy', s.y);
    }
  });
  root.classList.add('xp-live');
}
