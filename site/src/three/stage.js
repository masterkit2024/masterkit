import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const isLowEnd = () =>
  matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 4) <= 4;

// «Студия»: рендерер, свет, мягкие тени, затенение в складках (AO) и цикл с паузой вне экрана
export class Stage {
  constructor(canvas, { alpha = false, shadows = true, fov = 32, background = 0xe9e7e3, post = true } = {}) {
    this.canvas = canvas;
    this.low = isLowEnd();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.low ? 1.5 : 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.VSMShadowMap;

    this.scene = new THREE.Scene();
    if (!alpha) this.scene.background = new THREE.Color(background);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    this.scene.environmentIntensity = 0.7;

    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 80);

    this.key = new THREE.DirectionalLight(0xfff3e4, 2.0);
    this.key.position.set(2.2, 4.6, 2.6);
    this.key.castShadow = shadows;
    this.key.shadow.mapSize.set(this.low ? 1024 : 2048, this.low ? 1024 : 2048);
    this.key.shadow.radius = 9;
    this.key.shadow.blurSamples = 16;
    this.key.shadow.bias = -0.0006;
    const sc = this.key.shadow.camera;
    sc.left = sc.bottom = -2.8; sc.right = sc.top = 2.8; sc.near = 0.5; sc.far = 14;
    this.fill = new THREE.DirectionalLight(0xdfe6ff, 0.55);
    this.fill.position.set(-3, 2, -2.5);
    this.scene.add(this.key, this.fill);

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.18 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.ao = post && !this.low;
    if (this.ao) {
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
      this.composer = new EffectComposer(this.renderer, target);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.gtao = new GTAOPass(this.scene, this.camera, 1, 1);
      this.gtao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: 16 });
      this.gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      this.gtao.blendIntensity = 0.85;
      this.composer.addPass(this.gtao);
      this.composer.addPass(new OutputPass());
    }
    this.aoEnabled = true;

    this.callbacks = new Set();
    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this.visible = true;
    this.paused = false;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
    this.renderer.setAnimationLoop((t) => this.loop(t));
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    for (const cb of this.callbacks) cb.resize?.(w, h);
  }

  onTick(fn) { this.callbacks.add({ tick: fn }); }
  onResize(fn) { this.callbacks.add({ resize: fn }); }

  render() {
    if (this.composer && this.aoEnabled) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  loop(t) {
    this.timer.update(t);
    if (!this.visible || this.paused || document.hidden) return;
    const dt = Math.min(0.05, this.timer.getDelta());
    for (const cb of this.callbacks) cb.tick?.(dt, this.timer.getElapsed());
    this.render();
  }

  project(v) {
    const p = v.clone().project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (-p.y * 0.5 + 0.5) * this.canvas.clientHeight, behind: p.z > 1 };
  }

  snapshot(type = 'image/png', q) {
    this.render();
    return this.canvas.toDataURL(type, q);
  }
}
