// «Ткань вблизи»: угол матраса крупным планом. Свет и камера идут за курсором,
// рисунок и цвет ткани меняются кнопками.
import * as THREE from 'three';
import { Stage } from '../../three/stage.js';
import { Mattress } from '../../three/mattress.js';
import { mattressState } from '../../state.js';
import { PATTERNS, COLORS } from '../../config.js';
import { reduced } from '../layout.js';

export function mountFabric(root) {
  const canvas = root.querySelector('.fab-canvas');
  const view = root.querySelector('.fab-view');
  let stage;
  try {
    stage = new Stage(canvas, { alpha: false, background: 0xdcd8d0, fov: 26 });
  } catch {
    root.classList.add('fab-static');
    return;
  }
  stage.scene.environmentIntensity = 0.32;
  stage.fill.intensity = 0.25;
  stage.key.intensity = 1.5;
  const lamp = new THREE.PointLight(0xfff0dc, 2.2, 3, 1.6);
  stage.scene.add(lamp);

  const cfg = { pattern: 'ornament', color: 'pearl' };
  const m = new Mattress({ quality: 'high' });
  const apply = () => {
    m.set(mattressState({ base: 'spr', model: 'elit', height: 30, a: null, b: null, piping: 'gold', ...cfg }).state);
  };
  apply();
  m.rotation.y = -0.35;
  stage.scene.add(m);
  m.tick(1);

  // угол с кантом: точка в мире, вокруг которой ходит камера
  const { W, L, H } = m.dims();
  const corner = new THREE.Vector3(W / 2 - 0.12, H + 0.02, L / 2 - 0.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), m.rotation.y);
  const look = corner.clone().add(new THREE.Vector3(-0.22, -0.06, -0.12));

  if (matchMedia('(hover: none)').matches) root.querySelector('.fab-hint').textContent = 'Проведите пальцем';
  const target = new THREE.Vector2(0.15, -0.1), cur = target.clone();
  let touched = false;
  const move = (x, y) => {
    const r = view.getBoundingClientRect();
    target.set(((x - r.left) / r.width) * 2 - 1, ((y - r.top) / r.height) * 2 - 1);
    if (!touched) { touched = true; view.classList.add('touched'); }
  };
  view.addEventListener('pointermove', (e) => move(e.clientX, e.clientY));
  view.addEventListener('pointerdown', (e) => move(e.clientX, e.clientY));

  stage.onTick((dt, t) => {
    if (!touched && !reduced) target.set(Math.sin(t * 0.5) * 0.7, Math.sin(t * 0.33) * 0.5 - 0.1);
    cur.lerp(target, 1 - Math.exp(-dt * 5));
    const ang = 0.35 + cur.x * 0.22;
    const dist = 0.95;
    stage.camera.position.set(
      corner.x + Math.sin(ang) * dist,
      corner.y + 0.42 - cur.y * 0.16,
      corner.z + Math.cos(ang) * dist,
    );
    stage.camera.lookAt(look);
    lamp.position.set(corner.x - 0.3 + cur.x * 0.7, corner.y + 0.32, corner.z - 0.25 - cur.y * 0.6);
    m.tick(dt);
  });

  // кнопки рисунка и цвета
  const chips = root.querySelector('[data-group="pattern"]');
  const sw = root.querySelector('[data-group="color"]');
  const out = (k, v) => { root.querySelector(`[data-out="${k}"]`).textContent = v; };
  chips.innerHTML = PATTERNS.map((x) => `<button type="button" data-v="${x.id}" aria-pressed="${x.id === cfg.pattern}">${x.name}</button>`).join('');
  sw.innerHTML = COLORS.map((x) => `<button type="button" data-v="${x.id}" aria-pressed="${x.id === cfg.color}" aria-label="${x.name}" title="${x.name}" style="--c:${x.hex}"></button>`).join('');
  const bind = (box, key, list) => box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    cfg[key] = b.dataset.v;
    box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    out(key, list.find((x) => x.id === cfg[key]).name);
    apply();
  });
  bind(chips, 'pattern', PATTERNS);
  bind(sw, 'color', COLORS);
  root.classList.add('fab-live');
}
