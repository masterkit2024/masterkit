import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js';
import { esc } from './ui.js';

// «Матрас у вас в комнате»: текущая конфигурация выгружается в GLB (Android) и USDZ (iPhone)
// и открывается в дополненной реальности в натуральную величину. Библиотека AR грузится только по клику.

function bake(mattress) {
  mattress.updateMatrixWorld(true);
  const rootInv = mattress.matrixWorld.clone().invert();
  const out = new THREE.Group();
  const mats = new Map();
  const conv = (m) => {
    if (!mats.has(m)) {
      mats.set(m, new THREE.MeshStandardMaterial({
        color: m.color.clone(), map: m.map || null, normalMap: m.normalMap || null,
        roughness: Math.max(0.5, m.roughness ?? 0.8), metalness: m.metalness ?? 0, side: THREE.DoubleSide,
      }));
    }
    return mats.get(m);
  };
  mattress.shell.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const g = o.geometry.clone();
    g.applyMatrix4(rootInv.clone().multiply(o.matrixWorld));
    if (g.attributes.uv1) g.deleteAttribute('uv1');
    const mesh = new THREE.Mesh(g, conv(o.material));
    if (o.userData.part === 'embroidery') mesh.material.transparent = true;
    out.add(mesh);
  });
  return out;
}

export async function openAR(mattress, { title, sub }) {
  let dlg = document.getElementById('ar-sheet');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'ar-sheet';
    dlg.className = 'sheet';
    document.body.append(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.sheet-x')) dlg.close(); });
  }
  dlg.innerHTML = `<div class="sheet-in">
    <button class="sheet-x" type="button" aria-label="Закрыть">×</button>
    <h2>${esc(title)} у вас дома</h2>
    <p class="ar-status" id="ar-status">Готовим модель в натуральную величину…</p>
    <div class="ar-stage"><div id="ar-view"></div>
      <div>
        <ol class="ar-steps">
          <li>Откройте эту страницу на телефоне.</li>
          <li>Нажмите «Поставить в комнате» и наведите камеру на пол.</li>
          <li>Матрас встанет в реальном размере — ${esc(sub)}. Обойдите его, посмотрите, как он смотрится с вашей кроватью.</li>
        </ol>
        <button class="btn btn-dark" type="button" id="ar-go" disabled>Поставить в комнате</button>
        <p class="meta" style="margin-top:1rem">Работает на iPhone и Android с поддержкой AR. На компьютере модель можно покрутить в окне слева.</p>
      </div>
    </div>
  </div>`;
  dlg.showModal();

  const group = bake(mattress);
  const [glb, usdz] = await Promise.all([
    new GLTFExporter().parseAsync(group, { binary: true }),
    new USDZExporter().parseAsync(group).catch(() => null),
    import('@google/model-viewer/dist/model-viewer.min.js'),
  ]);
  const src = URL.createObjectURL(new Blob([glb], { type: 'model/gltf-binary' }));
  const ios = usdz ? URL.createObjectURL(new Blob([usdz], { type: 'model/vnd.usdz+zip' })) : '';
  const mv = document.createElement('model-viewer');
  Object.entries({
    src, 'ios-src': ios, ar: '', 'ar-modes': 'webxr scene-viewer quick-look', 'ar-scale': 'fixed', 'ar-placement': 'floor',
    'camera-controls': '', 'touch-action': 'pan-y', 'shadow-intensity': '1', 'shadow-softness': '0.9', exposure: '1',
    'environment-image': 'neutral', alt: `3D-модель: ${title}`, 'camera-orbit': '35deg 65deg auto',
  }).forEach(([k, v]) => { if (k !== 'ios-src' || v) mv.setAttribute(k, v); });
  mv.innerHTML = '<span slot="ar-button" hidden></span>';
  dlg.querySelector('#ar-view').append(mv);
  const go = dlg.querySelector('#ar-go');
  const status = dlg.querySelector('#ar-status');
  mv.addEventListener('load', () => {
    go.disabled = false;
    status.textContent = mv.canActivateAR ? 'Модель готова.' : 'Модель готова. Для AR откройте страницу на телефоне.';
  });
  mv.addEventListener('ar-status', (e) => { if (e.detail.status === 'failed') status.textContent = 'Телефон не смог запустить AR. Попробуйте в Safari (iPhone) или Chrome (Android).'; });
  go.addEventListener('click', () => {
    if (mv.canActivateAR) mv.activateAR();
    else status.textContent = 'На этом устройстве AR недоступен. Откройте страницу на телефоне — ссылка сохраняет вашу конфигурацию.';
  });
  dlg.addEventListener('close', () => { URL.revokeObjectURL(src); if (ios) URL.revokeObjectURL(ios); }, { once: true });
}
