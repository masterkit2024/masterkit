import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const isLowEnd = () =>
  matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 4) <= 4;

// Общая «студия»: рендерер, свет, мягкая тень, цикл анимации с паузой вне экрана
export class Stage {
  constructor(canvas, { alpha = true, shadows = true, fov = 32 } = {}) {
    this.canvas = canvas;
    this.low = isLowEnd();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.low, alpha, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.low ? 1.5 : 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.75;

    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 60);

    this.key = new THREE.DirectionalLight(0xfff4e6, 2.2);
    this.key.position.set(2.5, 4.2, 2.2);
    this.key.castShadow = shadows;
    this.key.shadow.mapSize.set(this.low ? 1024 : 2048, this.low ? 1024 : 2048);
    this.key.shadow.radius = 6;
    this.key.shadow.bias = -0.0004;
    const sc = this.key.shadow.camera;
    sc.left = sc.bottom = -2.2; sc.right = sc.top = 2.2; sc.near = 0.5; sc.far = 12;
    this.rim = new THREE.DirectionalLight(0xc8d4ff, 0.9);
    this.rim.position.set(-3, 2, -2.5);
    this.scene.add(this.key, this.rim);

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.22 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.callbacks = new Set();
    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this.visible = true;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
    this.renderer.setAnimationLoop((t) => this.loop(t));
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    for (const cb of this.callbacks) cb.resize?.(w, h);
  }

  onTick(fn) { this.callbacks.add({ tick: fn }); }
  onResize(fn) { this.callbacks.add({ resize: fn }); }

  loop(t) {
    this.timer.update(t);
    if (!this.visible || this.paused || document.hidden) return;
    const dt = Math.min(0.05, this.timer.getDelta());
    for (const cb of this.callbacks) cb.tick?.(dt, this.timer.getElapsed());
    this.renderer.render(this.scene, this.camera);
  }

  // проекция 3D-точки в CSS-пиксели канваса
  project(v) {
    const p = v.clone().project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (-p.y * 0.5 + 0.5) * this.canvas.clientHeight, behind: p.z > 1 };
  }

  snapshot() {
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  }
}
