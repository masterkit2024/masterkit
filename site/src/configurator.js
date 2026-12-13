import '@fontsource-variable/noto-serif-display/standard.css';
import '@fontsource-variable/noto-serif-display/standard-italic.css';
import '@fontsource-variable/onest';
import './styles/base.css';
import './styles/configurator.css';

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Stage } from './three/stage.js';
import { Mattress } from './three/mattress.js';
import { fabricSet } from './three/textures.js';
import { Bedroom } from './three/room.js';
import { openAR } from './ar.js';
import { compareTable, allVariants, idOf } from './compare.js';
import { BRAND, SIZES, FABRICS, PATTERNS, COLORS, PIPING, OPTIONS, DELIVERY, INSTALLMENT } from './config.js';
import { BASES, PRESETS, presetsOf, presetById, MATERIALS, DEFAULT_CONFIG, FIRM, SPR, LIM, normalize, resolve, heightRange, encodeConfig, decodeConfig, firmnessLabel, sideOf, parseSide, composition } from './catalog.js';
import { quote, fmt, basePrice, minPrice } from './pricing.js';
import { addToCart, cartCount } from './cart.js';
import { esc, stackSVG, firmMeter, countTo, toast } from './ui.js';

const $ = (s) => document.querySelector(s);
const STEPS = [
  { id: 'base', name: 'Основа' },
  { id: 'model', name: 'Модель' },
  { id: 'firm', name: 'Жёсткость' },
  { id: 'size', name: 'Размер' },
  { id: 'cover', name: 'Чехол' },
  { id: 'details', name: 'Детали' },
  { id: 'summary', name: 'Итог' },
];

// ---------- состояние ----------
function initialConfig() {
  const hash = location.hash.replace(/^#/, '');
  if (hash) return normalize(decodeConfig(hash));
  try {
    const saved = JSON.parse(localStorage.getItem('uyqy:cfg'));
    if (saved) return normalize(saved);
  } catch { /* пусто */ }
  return normalize(DEFAULT_CONFIG);
}
let cfg = initialConfig();
let step = 'base';
let customSize = !(SIZES.widths.includes(cfg.w) && cfg.l === SIZES.length);
const view = { cut: false, dims: true, spin: false, room: true };

// ---------- 3D ----------
const stage = new Stage($('#cfg-canvas'), { fov: 30, background: 0xe7e5e0 });
const mattress = new Mattress({ quality: stage.low ? 'low' : 'high' });
stage.scene.add(mattress);
const room = new Bedroom({ linens: false, low: stage.low });
stage.scene.add(room);
let roomSize = '';
const studioKey = stage.key.position.clone();
function applyRoom() {
  const r = resolve(cfg);
  const W = r.cfg.w / 100, L = r.cfg.l / 100;
  room.visible = view.room;
  stage.ground.visible = !view.room;
  if (view.room) {
    const key = `${W}x${L}`;
    if (key !== roomSize) { room.fit(W, L); roomSize = key; }
    mattress.position.y = room.bedTop;
    room.setTime(0.88, stage);
    stage.key.position.set(-(W / 2 + 4.5), 3.4, 0.9);
    stage.scene.background.set(0x2a2825);
  } else {
    mattress.position.y = 0;
    stage.key.color.set(0xfff3e4); stage.key.intensity = 2.0; stage.fill.intensity = 0.55; stage.scene.environmentIntensity = 0.7;
    stage.key.position.copy(studioKey);
    stage.scene.background.set(0xe7e5e0);
  }
  stage.aoEnabled = !view.cut;
  $('#t-room').setAttribute('aria-pressed', String(view.room));
  $('#t-room').textContent = view.room ? 'Студия' : 'В спальне';
  document.body.classList.toggle('in-room', view.room);
  $('#stage-cap').textContent = view.room ? 'Вечер, свет из окна и от лампы' : 'Студийный свет';
}
const controls = new OrbitControls(stage.camera, stage.canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 1.2;
controls.maxDistance = 7;
controls.maxPolarAngle = Math.PI * 0.49;
controls.autoRotateSpeed = 1.2;

let camAnim = null;
function frame() {
  const r = resolve(cfg);
  const W = r.cfg.w / 100, L = r.cfg.l / 100, H = r.height / 100;
  return { W, L, H, size: Math.max(W * 1.1, L), y0: view.room ? room.bedTop || 0.34 : 0 };
}
function viewPose(name) {
  const { H, size, y0 } = frame();
  const wide = stage.camera.aspect < 1 ? 1 / stage.camera.aspect : 1;
  const d = (size * 2.05 + 0.7) * Math.min(1.9, Math.pow(wide, 0.8)) * (view.room ? 1.12 : 1) * (stage.camera.aspect < 1.3 ? 1.15 : 1);
  const target = new THREE.Vector3(0, y0 + H * 0.45 - size * 0.05, 0);
  const poses = {
    hero: new THREE.Vector3(d * 0.62, d * 0.5, d * 0.68),
    top: new THREE.Vector3(0.001, d * 1.12, 0.02),
    side: new THREE.Vector3(d * 1.0, H * 0.7 + 0.15, 0.001),
    cut: new THREE.Vector3(d * 0.55, d * 0.42, d * 0.62),
  };
  if (name === 'detail') {
    const { W, L } = frame();
    return { pos: new THREE.Vector3(W * 0.35, y0 + H + 0.35, L / 2 + 0.75 + H * 2), target: new THREE.Vector3(0, y0 + H * 0.5, L / 2) };
  }
  const pos = (poses[name] || poses.hero).clone();
  pos.y += y0;
  return { pos, target };
}
function goView(name, instant = false) {
  const p = viewPose(name);
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.camera.position.copy(p.pos); controls.target.copy(p.target); controls.update(); return;
  }
  camAnim = { from: stage.camera.position.clone(), fromT: controls.target.clone(), to: p.pos, toT: p.target, t: 0 };
}
controls.addEventListener('start', () => { camAnim = null; });

stage.onTick((dt) => {
  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt / 1.1);
    const e = 1 - Math.pow(1 - camAnim.t, 3);
    stage.camera.position.lerpVectors(camAnim.from, camAnim.to, e);
    controls.target.lerpVectors(camAnim.fromT, camAnim.toT, e);
    if (camAnim.t >= 1) camAnim = null;
  }
  controls.autoRotate = view.spin;
  controls.update();
  mattress.tick(dt);
  drawDims();
});

function syncMattress() {
  const r = resolve(cfg);
  const fabric = FABRICS.find((f) => f.id === cfg.fabric);
  mattress.set({
    w: cfg.w, l: cfg.l, h: r.height,
    layers: r.layers,
    color: (COLORS.find((c) => c.id === cfg.color) || COLORS[0]).hex,
    piping: (PIPING.find((c) => c.id === cfg.piping) || PIPING[0]).hex,
    fabric: { sheen: fabric.sheen, rough: fabric.rough },
    pattern: cfg.pattern,
    zipper: cfg.zipper, handles: cfg.handles,
    embroidery: cfg.embroidery.trim(),
    cut: view.cut && r.layers.length > 0,
    flipped: !!cfg.flipped && !!r.twoSided,
  });
  const flip = $('#t-flip');
  const two = r.twoSided;
  flip.hidden = !two;
  flip.setAttribute('aria-pressed', String(!!cfg.flipped));
  $('#t-cut').disabled = r.layers.length === 0;
  applyRoom();
  const side = cfg.flipped && two ? 1 : 0;
  $('#stage-firm').innerHTML = (two
    ? `<b>Сторона ${side ? 'Б' : 'А'}</b> ${r.firmNames[side].toLowerCase()}`
    : `<b>Жёсткость</b> ${r.firmNames[0].toLowerCase()}`) + (r.spring ? `<br><b>Пружина</b> ${r.spring} см` : '');
}

// ---------- размеры на сцене ----------
const dimsSvg = $('#dims');
function drawDims() {
  const show = view.dims && !mattress.flipT && mattress.grow >= 1;
  dimsSvg.style.opacity = show ? 1 : 0;
  for (const id of ['#dim-w', '#dim-l', '#dim-h']) $(id).style.opacity = show ? 1 : 0;
  if (!show || !mattress.state) return;
  const { W, L, H } = mattress.dims();
  const off = view.room ? 0.035 : 0.09;
  const y0 = mattress.position.y;
  const P = (x, y, z) => stage.project(new THREE.Vector3(x, y + y0, z));
  const lines = [
    [P(-W / 2, 0, L / 2 + off), P(W / 2, 0, L / 2 + off), '#dim-w', `${cfg.w} см`],
    [P(W / 2 + off, 0, L / 2), P(W / 2 + off, 0, -L / 2), '#dim-l', `${cfg.l} см`],
    [P(W / 2 + off * 0.7, 0, L / 2 + off * 0.7), P(W / 2 + off * 0.7, H + mattress.puff * 2, L / 2 + off * 0.7), '#dim-h', `${resolve(cfg).height} см`],
  ];
  let svg = '';
  for (const [a, b, id, text] of lines) {
    svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><circle cx="${a.x}" cy="${a.y}" r="3"/><circle cx="${b.x}" cy="${b.y}" r="3"/>`;
    const el = $(id);
    el.textContent = text;
    el.style.transform = `translate(${(a.x + b.x) / 2}px, ${(a.y + b.y) / 2}px) translate(-50%, -50%)`;
    const len = Math.hypot(a.x - b.x, a.y - b.y);
    el.style.visibility = len < 26 ? 'hidden' : 'visible';
  }
  dimsSvg.innerHTML = svg;
}

// ---------- клики по матрасу ----------
const ray = new THREE.Raycaster();
const ptr = new THREE.Vector2();
const PART_INFO = {
  fabric: { label: 'Ткань и цвет чехла', step: 'cover' },
  piping: { label: 'Цвет канта', step: 'cover', focus: 'piping' },
  handles: { label: 'Ручки', step: 'details' },
  zipper: { label: 'Молния съёмного чехла', step: 'details' },
  embroidery: { label: 'Вышивка', step: 'details', focus: 'emb' },
};
function pick(e) {
  const rect = stage.canvas.getBoundingClientRect();
  ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ptr, stage.camera);
  const hits = ray.intersectObject(mattress, true);
  for (const h of hits) {
    if (!h.object.visible) continue;
    // точки в вырезанном углу чехла не считаем
    if (mattress.state.cut && h.object.userData.part) {
      const local = mattress.body.worldToLocal(h.point.clone());
      const c = mattress.cutCorner();
      if (local.x > c.x && local.z > c.z) continue;
    }
    let o = h.object;
    while (o && !o.userData.part && o.userData.index === undefined) o = o.parent;
    if (!o) continue;
    if (o.userData.part) return { ...PART_INFO[o.userData.part], part: o.userData.part };
    const t = o.userData.type;
    return { label: `${MATERIALS[t].name} — подробнее`, step: 'firm', focus: 'layers' };
  }
  return null;
}
const tip = $('#tip');
let down = null;
stage.canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
stage.canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || e.buttons) { tip.hidden = true; return; }
  const p = pick(e);
  stage.canvas.style.cursor = p ? 'pointer' : 'grab';
  tip.hidden = !p;
  if (p) {
    tip.textContent = p.label;
    const r = stage.canvas.getBoundingClientRect();
    tip.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`;
  }
});
stage.canvas.addEventListener('pointerleave', () => { tip.hidden = true; });
stage.canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  const p = pick(e);
  if (p) { setStep(p.step, p.focus); $('#hint').classList.add('gone'); }
});

// ---------- панель ----------
const body = $('#step-body');

function renderSteps() {
  const i = STEPS.findIndex((s) => s.id === step);
  $('#steps').innerHTML = STEPS.map((s, j) => `
    <button type="button" data-step="${s.id}" aria-current="${s.id === step ? 'step' : 'false'}" class="${j < i ? 'done' : ''}">
      <span class="n">${j + 1}</span><span class="t">${s.name}</span>
    </button>`).join('');
  $('#steps').querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('#prev').disabled = i === 0;
  const next = $('#next');
  next.innerHTML = i === STEPS.length - 1 ? 'В корзину' : `Далее<span class="nx">: ${STEPS[i + 1].name}</span>`;
  next.setAttribute('aria-label', i === STEPS.length - 1 ? 'Добавить в корзину' : `Далее: ${STEPS[i + 1].name.toLowerCase()}`);
  next.className = i === STEPS.length - 1 ? 'btn btn-bordo' : 'btn btn-dark';
}

const chip = (attr, val, label, pressed, extra = '') =>
  `<button type="button" class="chip" data-${attr}="${esc(val)}" aria-pressed="${pressed}" ${extra}>${label}</button>`;

function renderBase() {
  return `<h2 class="step-h">С чего начнём</h2>
  <p class="step-p">Основа определяет высоту, жёсткость и то, как матрас держит вес.</p>
  <div class="cards">${BASES.map((b) => {
    const list = presetsOf(b.id);
    const sample = resolve({ ...DEFAULT_CONFIG, base: b.id, model: list[b.id === 'top' ? 1 : 2].id, a: null, b: null, firmFoam: null, height: list[b.id === 'top' ? 1 : 2].H });
    const from = Math.min(...list.map((p) => minPrice(p.id)));
    return `<button type="button" class="card" data-base="${b.id}" aria-pressed="${cfg.base === b.id}">
      ${stackSVG(sample.layers, { w: 120, h: b.id === 'top' ? 16 : 46, label: b.name })}
      <span class="card-t">${b.name}</span><span class="card-n">${b.note} · ${list.length} моделей</span><span class="card-p">от ${fmt(from)}</span>
    </button>`;
  }).join('')}</div>`;
}

function layerList(r) {
  const rows = [...r.layers].reverse().map((l) => `<li><i style="background:${l.type === 'springs' ? '#b8bec7' : MATERIALS[l.type].color}"></i><span><b>${MATERIALS[l.type].name}${l.type === 'foam' && l.density ? ', повышенной жёсткости' : ''}</b> · ${l.type === 'springs' ? r.spring : l.cm} см<br><small>${MATERIALS[l.type].text}</small></span></li>`);
  rows.unshift(`<li><i style="background:${COLORS.find((c) => c.id === cfg.color).hex}"></i><span><b>Стёганый чехол</b> · 1 см с каждой стороны<br><small>${MATERIALS.cover.text}</small></span></li>`);
  return `<details class="layers" id="layers"><summary>Состав сверху вниз</summary><ol>${rows.join('')}</ol></details>`;
}

function firmBlock(r) {
  const two = r.twoSided;
  return `<div class="firm-wrap">${two ? firmMeter(r.firm[0], `Сторона А — ${r.firmNames[0].toLowerCase()}`) + firmMeter(r.firm[1], `Сторона Б — ${r.firmNames[1].toLowerCase()}`) : firmMeter(r.firm[0], `Жёсткость — ${r.firmNames[0].toLowerCase()}`)}</div>
  ${two ? '<p class="step-note">Стороны разные. Кнопка «Перевернуть» на сцене покажет вторую сторону.</p>' : ''}`;
}

const springNote = (r) => r.spring ? `<p class="spring-note"><b>Пружинный блок ${r.spring} см</b> — подобран по высоте ${r.height} см (${SPR[r.spring].note}).${r.foam > 0.05 ? ` Поролон добирает ${String(r.foam).replace('.', ',')} см.` : ''}</p>` : (r.foam > 0.05 ? `<p class="spring-note">Поролон (ППУ) — ${String(r.foam).replace('.', ',')} см, добирает высоту.</p>` : '');
const warnBox = (r) => r.warn.length ? `<p class="warn">${r.warn.map(esc).join('<br>')}</p>` : '';

// Высота: быстрые кнопки из прайс-листа и ползунок на любую высоту
function heightControl(r) {
  const range = heightRange(cfg);
  const quick = (cfg.base === 'top' ? [3, 5, 8, 10] : [16, 19, 20, 23, 25, 30]).filter((h) => h >= range.min && h <= range.max);
  return `<h3 class="step-sub">Высота</h3>
    <div class="chips">${quick.map((h) => chip('height', h, `${h} см`, cfg.height === h)).join('')}</div>
    <label class="range"><span>Своя высота <output id="oh">${cfg.height} см</output></span>
      <input type="range" id="rh" min="${range.min}" max="${range.max}" step="1" value="${cfg.height}" /></label>
    <p class="step-note">От ${range.min} до ${range.max} см${cfg.base === 'spr' ? ', обычно 20–25 см' : ''}. Ткань, кокос, мемори и латекс — фиксированной толщины, остальное добирает поролон.</p>
    ${springNote(r)}`;
}

function renderModel() {
  const r = resolve(cfg);
  return `<h2 class="step-h">Модель</h2>
  <p class="step-p">${{ spr: 'Пружинные', ppu: 'Беспружинные', top: 'Топперы' }[cfg.base]} — по карточкам нашего производства. Состав каждой можно изменить на следующем шаге.</p>
  <div class="list">${presetsOf(cfg.base).map((p) => {
    const x = resolve({ ...DEFAULT_CONFIG, base: p.base, model: p.id, height: p.H, a: null, b: null, firmFoam: null });
    return `<button type="button" class="row" data-model="${p.id}" aria-pressed="${cfg.model === p.id}">
      ${stackSVG(x.layers, { w: 64, h: p.base === 'top' ? 14 : 30, label: p.name })}
      <span><span class="row-t">${p.name}<small> · ${p.H} см</small></span><span class="row-n">${p.note}${p.kg ? ` · до ${p.kg.split('–')[1]} кг` : ''}</span></span>
      <span class="row-p">от ${fmt(minPrice(p.id))}</span>
    </button>`;
  }).join('')}</div>
  ${heightControl(r)}
  <div class="model-info">${firmBlock(r)}${layerList(r)}</div>`;
}

// Одна сторона: кокос 0–3 (жёсткость), мемори, латекс, поролон под тканью
function sideEditor(key, title) {
  const x = parseSide(cfg[key]);
  const t = (k, label, on, hint) => `<button type="button" class="chip chk" data-lay="${key}:${k}" aria-pressed="${on}" title="${esc(hint)}">${label}</button>`;
  return `<div class="side-ed">
    <h3 class="step-sub">${title}</h3>
    <div class="firm-pick" role="radiogroup" aria-label="${esc(title)}">${FIRM.map((n, i) => `<button type="button" role="radio" class="fp" data-coco="${key}:${i}" aria-checked="${x.k === i}">
      <span class="fp-coco" aria-hidden="true">${i ? '<i></i>'.repeat(i) : '<em>—</em>'}</span><b>${n}</b><small>${i ? `кокос ${i} сл.` : 'без кокоса'}</small></button>`).join('')}</div>
    <div class="chips">${t('m', 'Мемори 3 см', x.m, MATERIALS.memory.text)}${t('l', 'Латекс 2 см', x.l, MATERIALS.latex.text)}${t('p', 'Поролон под тканью', x.p, MATERIALS.foam.text)}</div>
    ${x.m ? `<p class="mat-note"><b>Мемори.</b> ${MATERIALS.memory.text}</p>` : ''}${x.l ? `<p class="mat-note"><b>Латекс.</b> ${MATERIALS.latex.text}</p>` : ''}
  </div>`;
}

function renderFirm() {
  const r = resolve(cfg);
  const top = cfg.base === 'top';
  return `<h2 class="step-h">Жёсткость и состав</h2>
  <p class="step-p">Жёсткость задаёт кокосовая койра: без кокоса — низкая, 1 слой — средняя, 2 — выше средней, 3 — жёсткая. Мемори и латекс — премиальные слои под тканью.</p>
  ${top ? '' : `<div class="seg2" role="radiogroup" aria-label="Стороны">
    <button type="button" role="radio" data-same="1" aria-checked="${cfg.same}"><b>Стороны одинаковые</b><small>Матрас можно переворачивать</small></button>
    <button type="button" role="radio" data-same="0" aria-checked="${!cfg.same}"><b>Стороны разные</b><small>Как «Зима-лето»: жёстче и мягче</small></button>
  </div>`}
  ${sideEditor('a', top ? 'Топпер' : cfg.same ? 'Обе стороны' : 'Сторона А (верх)')}
  ${!top && !cfg.same ? sideEditor('b', 'Сторона Б (низ)') : ''}
  ${cfg.base === 'ppu' ? `<h3 class="step-sub">Поролон</h3><div class="chips">${chip('foamh', 0, 'Обычный', !cfg.firmFoam)}${chip('foamh', 1, 'Повышенной жёсткости', cfg.firmFoam)}</div>` : ''}
  <div class="model-info">${firmBlock(r)}${springNote(r)}${layerList(r)}</div>
  ${r.custom ? `<button type="button" class="link" data-reset>Вернуть состав модели «${esc(r.preset.name)}»</button>` : ''}`;
}

function renderSize() {
  const r = resolve(cfg);
  return `<h2 class="step-h">Размер</h2>
  <p class="step-p">Длина — ваш рост плюс 15–20 см. Ширина на одного — от 80 см, на двоих — от 160 см.</p>
  <div class="sizes">${SIZES.widths.map((w) => `<button type="button" class="size" data-w="${w}" aria-pressed="${!customSize && cfg.w === w && cfg.l === 200}">
      <span class="size-box" style="--w:${w / 200}"></span>
      <span class="size-t">${w}×200</span><span class="size-n">${SIZES.names[w]}</span><span class="size-p">${fmt(basePrice(r, w, 200).price)}</span>
    </button>`).join('')}</div>
  <button type="button" class="chip custom-toggle" id="custom-toggle" aria-pressed="${customSize}">Свой размер</button>
  <div class="custom" ${customSize ? '' : 'hidden'}>
    <div class="size-inputs">
      <label>Ширина, см<input type="number" inputmode="numeric" id="nw" min="${LIM.W[0]}" max="${LIM.W[1]}" value="${cfg.w}" /></label>
      <button type="button" class="swap" id="swap" aria-label="Поменять ширину и длину местами" title="Поменять местами">⇄</button>
      <label>Длина, см<input type="number" inputmode="numeric" id="nl" min="${LIM.L[0]}" max="${LIM.L[1]}" value="${cfg.l}" /></label>
    </div>
    <label class="range"><span>Ширина <output id="ow">${cfg.w} см</output></span>
      <input type="range" id="rw" min="${LIM.W[0]}" max="${LIM.W[1]}" step="1" value="${cfg.w}" /></label>
    <label class="range"><span>Длина <output id="ol">${cfg.l} см</output></span>
      <input type="range" id="rl" min="${LIM.L[0]}" max="${LIM.L[1]}" step="1" value="${cfg.l}" /></label>
    <p class="step-note">Ширина от ${LIM.W[0]} до ${LIM.W[1]} см, длина от ${LIM.L[0]} до ${LIM.L[1]} см — детские и нестандартные тоже. Обычно до 200×200 см; больше — под заказ.</p>
  </div>
  <div id="size-warn">${warnBox(r)}</div>`;
}

function swatches(list, key, name) {
  return `<div class="swatches" role="radiogroup" aria-label="${name}">${list.map((c) => `
    <button type="button" role="radio" class="sw" data-${key}="${c.id}" aria-checked="${cfg[key] === c.id}" title="${c.name}" style="--c:${c.hex}"><span class="sr-only">${c.name}</span></button>`).join('')}
    <span class="sw-name">${list.find((c) => c.id === cfg[key]).name}</span></div>`;
}

const patternThumbs = {};
function patternThumb(id) {
  if (!patternThumbs[id]) patternThumbs[id] = fabricSet(id).thumb.toDataURL('image/jpeg', 0.7);
  return patternThumbs[id];
}

function renderCover() {
  const col = COLORS.find((c) => c.id === cfg.color).hex;
  const r = resolve(cfg);
  return `<h2 class="step-h">Чехол</h2>
  <h3 class="step-sub">Ткань</h3>
  <div class="list">${FABRICS.map((f) => {
    const x = resolve({ ...cfg, fabric: f.id });
    const d = x.price - r.price;
    return `<button type="button" class="row row-compact" data-fabric="${f.id}" aria-pressed="${cfg.fabric === f.id}">
      <span><span class="row-t">${f.name}${f.top ? ' <small class="tag">популярная</small>' : ''}</span><span class="row-n">${f.d}</span></span>
      <span class="row-p">${d ? `${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}` : 'выбрано'}</span>
    </button>`;
  }).join('')}</div>
  <h3 class="step-sub">Узор стёжки</h3>
  <div class="patterns">${PATTERNS.map((p) => `
    <button type="button" class="pat" data-pattern="${p.id}" aria-pressed="${cfg.pattern === p.id}">
      <span class="pat-img" style="background-image:url(${patternThumb(p.id)});background-color:${col}"></span>
      <span class="pat-t">${p.name}</span>
    </button>`).join('')}</div>
  <p class="step-note">${PATTERNS.find((p) => p.id === cfg.pattern)?.note || ''}. Фото тканей пришлём в WhatsApp перед пошивом.</p>
  <h3 class="step-sub">Цвет ткани</h3>${swatches(COLORS, 'color', 'Цвет ткани')}
  <h3 class="step-sub" id="piping">Цвет канта</h3>${swatches(PIPING, 'piping', 'Цвет канта')}`;
}

function toggleRow(key, r) {
  const o = OPTIONS[key];
  const area = (cfg.w / 100) * (cfg.l / 100);
  const price = Math.round((o.base + o.perM2 * area) / 100) * 100;
  const off = !o.for.includes(cfg.base);
  return `<label class="toggle ${off ? 'off' : ''}">
    <input type="checkbox" data-opt="${key}" ${cfg[key] && !off ? 'checked' : ''} ${off ? 'disabled' : ''} />
    <span class="toggle-ui" aria-hidden="true"></span>
    <span><span class="row-t">${o.name}</span><span class="row-n">${off ? 'Недоступно для топпера' : o.note}</span></span>
    <span class="row-p">+${fmt(price)}</span>
  </label>`;
}

function renderDetails() {
  const r = resolve(cfg);
  return `<h2 class="step-h">Детали</h2>
  <div class="toggles">${toggleRow('zipper', r)}${toggleRow('handles', r)}</div>
  <h3 class="step-sub" id="emb">Вышивка на бортике</h3>
  <p class="step-p">Имя, инициалы или короткая надпись нитью цвета канта. Посмотрите на торец матраса.</p>
  <div class="emb-field"><input id="emb-input" maxlength="14" placeholder="Например, Айгерим" value="${esc(cfg.embroidery)}" aria-label="Текст вышивки" />
  <span class="row-p">+${fmt(OPTIONS.embroidery.base)}</span></div>
  ${cfg.base === 'top' ? '<p class="step-note">Резинки по углам для крепления к матрасу — в комплекте.</p>' : ''}`;
}

function renderSummary() {
  const q = quote(cfg);
  const fabric = FABRICS.find((f) => f.id === cfg.fabric);
  return `<h2 class="step-h">Ваш матрас</h2>${warnBox(q.r)}
  <ul class="spec">
    <li><span>Модель</span><b>${esc(q.r.title)}, ${esc(q.r.sub.toLowerCase())}</b></li>
    <li><span>Размер</span><b>${cfg.w}×${cfg.l} см</b></li>
    <li><span>Жёсткость</span><b>${q.r.twoSided ? `${q.r.firmNames[0].toLowerCase()} / ${q.r.firmNames[1].toLowerCase()}` : q.r.firmNames[0].toLowerCase()}${q.r.spring ? `, пружина ${q.r.spring} см` : ''}</b></li>
    <li><span>Состав</span><b>${esc(composition(q.r))}</b></li>
    <li><span>Чехол</span><b>${fabric.name}, ${PATTERNS.find((p) => p.id === cfg.pattern).name.toLowerCase()}, ${COLORS.find((c) => c.id === cfg.color).name.toLowerCase()}</b></li>
    <li><span>Кант</span><b>${PIPING.find((c) => c.id === cfg.piping).name.toLowerCase()}</b></li>
  </ul>
  <h3 class="step-sub">Расчёт</h3>
  <ul class="calc">${q.lines.map((l) => `<li><span>${esc(l.label)}<small>${esc(l.note)}</small></span><b>${fmt(l.amount)}</b></li>`).join('')}
    <li class="qty-row"><span>Количество</span>
      <span class="stepper"><button type="button" data-qty="-1" aria-label="Меньше">−</button><output>${cfg.qty}</output><button type="button" data-qty="1" aria-label="Больше">+</button></span></li>
  </ul>
  <h3 class="step-sub">Доставка</h3>
  <label class="select"><select id="city" aria-label="Город доставки">${DELIVERY.map((d) => `<option value="${d.id}" ${cfg.city === d.id ? 'selected' : ''}>${d.name} — ${d.price === null ? 'по запросу' : d.price ? fmt(d.price) : 'бесплатно'}</option>`).join('')}</select></label>
  <p class="step-note">${q.city.note}. Изготовление — ${BRAND.productionDays}.</p>
  <h3 class="step-sub">Рассрочка</h3>
  <div class="chips">${INSTALLMENT.terms.map((t) => chip('term', t, `${t} мес <small>${INSTALLMENT.rate[t] ? `+${Math.round(INSTALLMENT.rate[t] * 100)}%` : '0%'}</small>`, cfg.term === t)).join('')}</div>
  <div class="total">
    <div><span>Итого</span><b>${fmt(q.total)}</b>${q.delivery === null ? '<small>+ доставка по запросу</small>' : ''}</div>
    <div><span>В рассрочку на ${q.term} мес</span><b>${fmt(q.monthly)} / мес</b></div>
  </div>
  <div class="sum-actions">
    <button type="button" class="btn btn-dark btn-sm" id="order-now">Оформить сразу</button>
    <button type="button" class="btn btn-line btn-sm" id="copy-link">Скопировать ссылку</button>
    <a class="btn btn-line btn-sm" href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">Задать вопрос</a>
  </div>`;
}

const RENDER = { base: renderBase, model: renderModel, firm: renderFirm, size: renderSize, cover: renderCover, details: renderDetails, summary: renderSummary };

function render(keepScroll = true) {
  const top = body.scrollTop;
  body.innerHTML = RENDER[step]();
  if (keepScroll) body.scrollTop = top;
  renderSteps();
  updatePrice();
  document.documentElement.style.setProperty('--stack-cover', COLORS.find((c) => c.id === cfg.color).hex);
}

function updatePrice() {
  const q = quote(cfg);
  countTo($('#price'), q.total, fmt);
  $('#price-sub').textContent = `или ${fmt(q.monthly)} / мес на ${q.term} мес`;
  const r = q.r;
  $('#model-title').textContent = r.title;
  $('#model-sub').textContent = `${r.sub} · ${cfg.w}×${cfg.l}`;
  const sw = $('#size-warn'); if (sw) sw.innerHTML = warnBox(r);
}

function setStep(id, focus) {
  step = id;
  render(false);
  body.scrollTop = 0;
  if (id === 'size') view.dims = true;
  $('#t-dims').setAttribute('aria-pressed', String(view.dims));
  if (id === 'details' && cfg.embroidery) goView('detail');
  if (focus === 'layers') { const d = $('#layers'); if (d) { d.open = true; d.scrollIntoView({ block: 'nearest' }); } }
  else if (focus) document.getElementById(focus)?.scrollIntoView({ block: 'start' });
}

let saveTimer;
function update(patch, { rerender = true, camera = false } = {}) {
  const before = resolve(cfg);
  cfg = normalize({ ...cfg, ...patch });
  syncMattress();
  if (rerender) render(); else updatePrice();
  const after = resolve(cfg);
  if (camera || before.height !== after.height || before.cfg.w !== after.cfg.w || before.cfg.l !== after.cfg.l) {
    if (!view.cut) goView(document.querySelector('[data-view][aria-pressed="true"]')?.dataset.view || 'hero');
  }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    history.replaceState(null, '', `#${encodeConfig(cfg)}`);
    try { localStorage.setItem('uyqy:cfg', JSON.stringify(cfg)); } catch { /* приватный режим */ }
  }, 250);
}

// делегирование событий панели
document.addEventListener('click', (e) => {
  const b = e.target.closest('button, [data-step]');
  if (!b) return;
  const d = b.dataset;
  if (d.step) return setStep(d.step);
  if (d.base) return update({ base: d.base, flipped: false });
  if (d.model) { const p = presetById(d.model); return update({ model: d.model, a: null, b: null, firmFoam: null, height: p.H, flipped: false }); }
  if (d.height) return update({ height: +d.height });
  if (d.same !== undefined) return update(d.same === '1' ? { b: cfg.a, flipped: false } : { b: cfg.b === cfg.a ? (cfg.a.includes('k') ? cfg.a.replace('k', '') || 'p' : `${cfg.a}k`) : cfg.b });
  if (d.coco || d.lay) {
    const [key, v] = (d.coco || d.lay).split(':');
    const x = parseSide(cfg[key]);
    if (d.coco) x.k = +v; else x[v] = !x[v];
    if (d.lay && v === 'm' && x.m) x.l = false;
    if (d.lay && v === 'l' && x.l) x.m = false;
    const side = sideOf(x);
    const patch = { [key]: side, height: cfg.height };
    if (key === 'a' && cfg.same) patch.b = side;
    const lo = heightRange({ ...cfg, ...patch }).min;
    if (lo > cfg.height) { patch.height = lo; toast(`Высота увеличена до ${lo} см — слои должны поместиться`); }
    return update(patch);
  }
  if (d.foamh !== undefined) return update({ firmFoam: d.foamh === '1' });
  if ('reset' in d) return update({ a: null, b: null, firmFoam: null });
  if (d.w) { customSize = false; return update({ w: +d.w, l: SIZES.length }); }
  if (d.fabric) return update({ fabric: d.fabric });
  if (d.pattern) return update({ pattern: d.pattern });
  if (d.color) return update({ color: d.color });
  if (d.piping) return update({ piping: d.piping });
  if (d.term) return update({ term: +d.term });
  if (d.qty) return update({ qty: cfg.qty + +d.qty });
  if (d.view) { view.spin = false; $('#t-spin').setAttribute('aria-pressed', 'false'); return goView(d.view); }
  if (b.id === 'custom-toggle') { customSize = !customSize; return render(); }
  if (b.id === 'copy-link' || b.id === 'share') return share();
  if (b.id === 'swap') return update({ w: cfg.l, l: cfg.w });
  if (b.id === 'order-now') return openOrder();
  if (b.dataset.zoom) return zoom(+b.dataset.zoom);
});

body.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'rw' || t.id === 'rl') {
    $(t.id === 'rw' ? '#ow' : '#ol').textContent = `${t.value} см`;
    update(t.id === 'rw' ? { w: +t.value } : { l: +t.value }, { rerender: false });
    const n = $(t.id === 'rw' ? '#nw' : '#nl'); if (n) n.value = t.value;
  }
  if (t.id === 'rh') {
    $('#oh').textContent = `${t.value} см`;
    update({ height: +t.value }, { rerender: false });
  }
  if (t.id === 'emb-input') update({ embroidery: t.value }, { rerender: false });
});
body.addEventListener('change', (e) => {
  if (e.target.id === 'rh') return render();
  if (e.target.id === 'nw' || e.target.id === 'nl') return update(e.target.id === 'nw' ? { w: +e.target.value } : { l: +e.target.value });
  const t = e.target;
  if (t.dataset.opt) update({ [t.dataset.opt]: t.checked });
  if (t.id === 'city') update({ city: t.value });
  if (t.id === 'rw' || t.id === 'rl') render();
  if (t.id === 'emb-input' && t.value) goView('detail');
});

$('#prev').addEventListener('click', () => {
  const i = STEPS.findIndex((s) => s.id === step);
  if (i > 0) setStep(STEPS[i - 1].id);
});
$('#next').addEventListener('click', () => {
  const i = STEPS.findIndex((s) => s.id === step);
  if (i < STEPS.length - 1) setStep(STEPS[i + 1].id);
  else toCart();
});

$('#t-cut').addEventListener('click', (e) => {
  view.cut = !view.cut;
  e.currentTarget.setAttribute('aria-pressed', String(view.cut));
  syncMattress();
  goView(view.cut ? 'cut' : 'hero');
});
$('#t-room').addEventListener('click', () => {
  view.room = !view.room;
  syncMattress();
  goView('hero');
});

// ---------- AR ----------
async function startAR(btn) {
  const r = resolve(cfg);
  btn.disabled = true;
  try { await openAR(mattress, { title: r.title, sub: `${cfg.w}×${cfg.l} см · ${r.sub}` }); }
  catch (err) { console.error(err); toast('Не удалось подготовить модель для AR'); }
  finally { btn.disabled = false; }
}
document.querySelectorAll('[data-ar]').forEach((b) => b.addEventListener('click', () => startAR(b)));

// ---------- сравнение ----------
const cmpDlg = $('#compare');
let cmpIds = [];
function renderCompare() {
  $('#compare-body').innerHTML = compareTable(cmpIds, cfg.w, { onPickLabel: 'Собрать эту' });
}
function openCompare() {
  const cur = idOf(cfg);
  const all = allVariants().map((v) => v.id);
  const pref = ['elit', 'terapia', 'ppuk2', 'standart', 'zimaleto'];
  cmpIds = [cur, ...pref.filter((id) => id !== cur && all.includes(id))].slice(0, 3);
  while (cmpIds.length < 3) cmpIds.push(all.find((id) => !cmpIds.includes(id)));
  renderCompare();
  cmpDlg.showModal();
}
$('#t-compare').addEventListener('click', openCompare);
cmpDlg.addEventListener('change', (e) => {
  const sel = e.target.closest('[data-cmp]');
  if (!sel) return;
  cmpIds[Number(sel.dataset.cmp)] = sel.value;
  renderCompare();
});
cmpDlg.addEventListener('click', (e) => {
  if (e.target === cmpDlg || e.target.closest('.sheet-x')) { cmpDlg.close(); return; }
  const pick = e.target.closest('[data-pick]');
  if (!pick) return;
  const v = allVariants().find((x) => x.id === pick.dataset.pick);
  if (!v) return;
  cmpDlg.close();
  update(v.patch, { rerender: true });
  goView('hero');
  toast(`Выбрано: ${v.label}`);
});
$('#t-dims').addEventListener('click', (e) => { view.dims = !view.dims; e.currentTarget.setAttribute('aria-pressed', String(view.dims)); });
$('#t-spin').addEventListener('click', (e) => { view.spin = !view.spin; e.currentTarget.setAttribute('aria-pressed', String(view.spin)); });
$('#t-flip').addEventListener('click', () => update({ flipped: !cfg.flipped }, { rerender: step === 'model' }));

// ---------- поделиться, картинка, заказ ----------
function shareUrl() { return `${location.origin}${location.pathname}#${encodeConfig(cfg)}`; }
async function share() {
  const url = shareUrl();
  const r = resolve(cfg);
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: `Мой матрас ${r.title}`, url }); return; } catch { /* отмена */ }
  }
  try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована'); } catch { prompt('Ссылка на конфигурацию', url); }
}
$('#snap').addEventListener('click', () => {
  const a = document.createElement('a');
  const was = view.dims; view.dims = false; drawDims();
  a.href = stage.snapshot();
  view.dims = was;
  a.download = `baluya-${resolve(cfg).title.toLowerCase().replace(/\s+/g, '-')}-${cfg.w}x${cfg.l}.png`;
  a.click();
  toast('Картинка сохранена');
});

const dlg = $('#order');
function openOrder() {
  const q = quote(cfg);
  $('#order-sum').innerHTML = `<b>${esc(q.r.title)}</b>, ${cfg.w}×${cfg.l} см · ${cfg.qty} шт.<span>${fmt(q.total)}</span>`;
  dlg.showModal();
}
$('#order-form').addEventListener('submit', (e) => {
  if (e.submitter?.value !== 'send') return;
  const f = new FormData(e.target);
  const q = quote(cfg);
  const fabric = FABRICS.find((x) => x.id === cfg.fabric);
  const opts = q.lines.filter((l) => !['base', 'fabric'].includes(l.id)).map((l) => l.label);
  const text = [
    'Здравствуйте! Хочу заказать матрас:',
    `${q.r.title} (${q.r.sub.toLowerCase()}), ${cfg.w}×${cfg.l} см`,
    `Чехол: ${fabric.name}, рисунок «${PATTERNS.find((p) => p.id === cfg.pattern).name}», цвет ${COLORS.find((c) => c.id === cfg.color).name.toLowerCase()}, кант ${PIPING.find((c) => c.id === cfg.piping).name.toLowerCase()}`,
    opts.length ? `Опции: ${opts.join('; ')}` : '',
    `Количество: ${cfg.qty}`,
    `Доставка: ${q.city.name}`,
    `Сумма по калькулятору: ${fmt(q.total)}${q.term ? ` (рассрочка ${q.term} мес — ${fmt(q.monthly)}/мес)` : ''}`,
    `Конфигурация: ${shareUrl()}`,
    '',
    `Имя: ${f.get('name')}`,
    `Телефон: ${f.get('phone')}`,
    f.get('note') ? `Комментарий: ${f.get('note')}` : '',
  ].filter((x) => x !== '').join('\n');
  window.open(`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  toast('Открываем WhatsApp');
});

// ---------- корзина ----------
function paintCart() { document.querySelectorAll('[data-cart-count]').forEach((el) => { const n = cartCount(); el.textContent = n || ''; el.hidden = !n; }); }
addEventListener('uyqy:cart', paintCart);
paintCart();
function toCart() {
  addToCart(cfg);
  const r = resolve(cfg);
  toast(`${r.title} ${cfg.w}×${cfg.l} — в корзине`);
  $('#cart-sheet-t').textContent = `${r.title}, ${cfg.w}×${cfg.l}×${r.height} см`;
  $('#cart-sheet').showModal();
}
$('#cart-sheet').addEventListener('click', (e) => { if (e.target === e.currentTarget || e.target.closest('[data-close]')) e.currentTarget.close(); });

// приблизить / отдалить камеру кнопками
function zoom(k) {
  camAnim = null;
  const dir = stage.camera.position.clone().sub(controls.target);
  const len = Math.min(controls.maxDistance, Math.max(controls.minDistance, dir.length() * (k > 0 ? 0.8 : 1.25)));
  camAnim = { from: stage.camera.position.clone(), fromT: controls.target.clone(), to: controls.target.clone().add(dir.setLength(len)), toT: controls.target.clone(), t: 0 };
}

// ---------- старт ----------
syncMattress();
render();
goView('hero', true);
const startPose = viewPose('hero');
stage.camera.position.copy(startPose.pos).multiplyScalar(1.35);
goView('hero');
requestAnimationFrame(() => $('#loader').classList.add('gone'));
if (new URLSearchParams(location.search).get('step')) setStep(new URLSearchParams(location.search).get('step'));
window.__uyqy = { get cfg() { return cfg; }, update, setStep, goView, view, stage, mattress };
