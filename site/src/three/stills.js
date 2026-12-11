import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Mattress } from './mattress.js';

// «Предметная съёмка»: один невидимый рендерер по очереди снимает матрасы
// в студийном свете и отдаёт картинки (dataURL). После съёмки контекст освобождается.
export async function shootStills(list, { width = 960, height = 680, background = '#e4e2dd' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environmentIntensity = 0.65;
  const key = new THREE.DirectionalLight(0xfff1df, 2.2);
  key.position.set(-2.6, 4.2, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 10; key.shadow.blurSamples = 16; key.shadow.bias = -0.0006;
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 12 });
  const rim = new THREE.DirectionalLight(0xe4e9ff, 0.7);
  rim.position.set(3, 1.6, -3);
  scene.add(key, rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(24, width / height, 0.05, 50);
  const out = [];
  for (const item of list) {
    const m = new Mattress({ quality: 'high' });
    m.set(item.state);
    m.rotation.y = item.turn ?? -0.62;
    if (item.explode) m.setExplode(item.explode);
    scene.add(m);
    m.tick(1);
    const W = item.state.w / 100, L = item.state.l / 100, H = item.state.h / 100;
    const size = Math.max(W, L);
    const d = size * (item.dist ?? 1.95) + 0.35;
    camera.position.set(d * 0.5, d * 0.36 + H, d * 0.82);
    camera.lookAt(0, H * 0.55 + (item.explode ? 0.12 : 0), 0);
    renderer.render(scene, camera);
    out.push(canvas.toDataURL('image/jpeg', 0.9));
    scene.remove(m);
    m.traverse((o) => { o.geometry?.dispose(); });
    // дать браузеру отрисовать страницу между кадрами
    await new Promise((r) => (window.requestIdleCallback || setTimeout)(r, { timeout: 120 }));
  }
  pmrem.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
}
