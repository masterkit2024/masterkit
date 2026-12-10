import '@fontsource/unbounded/500.css';
import '@fontsource/unbounded/600.css';
import '@fontsource-variable/manrope';
import './styles/base.css';
import './styles/home.css';

import * as THREE from 'three';
import Lenis from 'lenis';
import { Stage } from './three/stage.js';
import { Mattress } from './three/mattress.js';
import { BRAND, SIZES, COLORS, PIPING, FABRICS } from './config.js';
import { BASES, SPRING_MODELS, PPU_MATRIX, TOPPERS, DEFAULT_CONFIG, resolve, encodeConfig, firmnessLabel } from './catalog.js';
import { basePrice, minPrice, fmt } from './pricing.js';
import { esc, stackSVG, firmMeter, countTo } from './ui.js';

const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const cfgLink = (patch) => `configurator.html#${encodeConfig({ ...DEFAULT_CONFIG, ...patch })}`;

// ---------- плавный скролл ----------
const lenis = reduced ? null : new Lenis({ lerp: 0.11, smoothWheel: true });
if (lenis) {
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
    const el = document.querySelector(id);
    if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: id === '#inside' ? innerHeight * 0.2 : -70 }); }
  }));
}

// ---------- небо: ночь → рассвет → день ----------
const SKY = [
  [0, '#141a33'], [0.18, '#18204a'], [0.5, '#2e3870'], [0.72, '#6f6a9e'], [0.86, '#d9b8a6'], [0.95, '#efe3d7'], [1, '#f6f5f9'],
].map(([p, c]) => [p, new THREE.Color(c)]);
const skyColor = new THREE.Color();
function sky(p) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [a, ca] = SKY[i], [b, cb] = SKY[i + 1];
    if (p <= b) return skyColor.copy(ca).lerp(cb, (p - a) / (b - a)).getStyle();
  }
  return SKY.at(-1)[1].getStyle();
}

// ---------- 3D-сцена героя и истории ----------
const canvas = $('#hero-canvas');
const stage = new Stage(canvas, { fov: 28 });
stage.ground.material.opacity = 0.35;
const mattress = new Mattress({ quality: stage.low ? 'low' : 'high' });
const heroCfg = { base: 'spr', model: 'elite', height: 30, w: 160, l: 200 };
const heroR = resolve({ ...DEFAULT_CONFIG, ...heroCfg });
mattress.set({
  w: 160, l: 200, h: 30, layers: heroR.layers,
  color: COLORS.find((c) => c.id === 'indigo').hex, piping: PIPING.find((c) => c.id === 'gold').hex,
  fabric: { sheen: FABRICS[1].sheen, rough: FABRICS[1].rough }, pattern: 'ornament',
  zipper: false, handles: true, embroidery: '', cut: false, flipped: false,
});
const holder = new THREE.Group();
holder.add(mattress);
stage.scene.add(holder);

const lamp = new THREE.PointLight(0xffb84a, 6, 6, 1.6);
lamp.position.set(-1.4, 1.1, 1.2);
stage.scene.add(lamp);

// индексы слоёв Элит 30 (снизу вверх): ППУ, кокос, войлок, пружины, войлок, кокос, ППУ
const CHAPTER_LAYER = { cover: 'cover', foam: 6, coir: 5, felt: 4, springs: 3 };
const chapters = [...document.querySelectorAll('.chapter')];
const dots = [...document.querySelectorAll('#story-progress li')];
const story = $('.story');
const leader = $('#leader'), line = $('#leader-line'), dot = $('#leader-dot');

const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; });

const camHero = new THREE.Vector3(), camStory = new THREE.Vector3(), look = new THREE.Vector3(), lookHero = new THREE.Vector3(), lookNow = new THREE.Vector3();
function layout() {
  const mobile = innerWidth < 820;
  // на широком экране матрас справа от текста, на телефоне — под текстом
  holder.position.set(mobile ? 0 : 1.2, mobile ? -0.15 : 0, mobile ? 0 : -0.3);
  camHero.set(mobile ? 3.4 : 4.6, mobile ? 3.0 : 2.9, mobile ? 7.4 : 5.1);
  camStory.set(mobile ? 3.6 : 4.6, mobile ? 1.6 : 1.55, mobile ? 6.2 : 4.7);
  look.set(mobile ? 0 : 0.45, mobile ? 0.45 : 0.38, 0);
  lookHero.set(mobile ? 0 : 0.45, mobile ? 1.35 : 0.38, 0);
}
layout();
addEventListener('resize', layout);

let activeChapter = -1;
let storyP = 0;
stage.onTick((dt, t) => {
  const rect = story.getBoundingClientRect();
  storyP = clamp(-rect.top / (rect.height - innerHeight));
  const enter = smooth(innerHeight, 0, rect.top); // история въезжает в экран
  const leave = smooth(innerHeight * 0.95, innerHeight * 0.25, rect.bottom);

  // небо
  const skyP = clamp(enter * 0.12 + storyP * 0.86 + leave * 0.02);
  document.body.style.setProperty('--sky', sky(skyP));
  document.body.classList.toggle('is-day', skyP > 0.8);
  document.body.style.setProperty('--stars', String(1 - smooth(0.5, 0.82, skyP)));
  lamp.intensity = 6 * (1 - smooth(0.5, 0.9, skyP));
  stage.key.intensity = 1.4 + smooth(0.4, 1, skyP) * 1.2;

  // разлёт слоёв
  const ex = smooth(0.03, 0.2, storyP) * (1 - smooth(0.9, 1, storyP));
  const wantCut = ex > 0.04;
  if (wantCut !== !!mattress.state.cut) mattress.set({ ...mattress.state, cut: wantCut });
  mattress.setExplode(ex);

  // камера и вращение
  pointer.x += (pointer.tx - pointer.x) * 0.05;
  pointer.y += (pointer.ty - pointer.y) * 0.05;
  const k = smooth(0, 0.2, storyP + enter * 0.05);
  stage.camera.position.lerpVectors(camHero, camStory, k);
  stage.camera.position.x += pointer.x * 0.35 * (1 - k * 0.6);
  stage.camera.position.y -= pointer.y * 0.25 * (1 - k * 0.6);
  stage.camera.lookAt(lookNow.lerpVectors(lookHero, look, k));
  const idle = reduced ? 0 : Math.sin(t * 0.35) * 0.08 * (1 - k);
  holder.rotation.y = THREE.MathUtils.lerp(-0.5 + idle, -0.12, k);
  holder.position.y = (innerWidth < 820 ? -0.15 : 0) + (reduced ? 0 : Math.sin(t * 0.8) * 0.02 * (1 - k)) + k * 0.05;

  // главы
  const ch = storyP < 0.1 ? -1 : Math.min(4, Math.floor((storyP - 0.1) / 0.15));
  if (ch !== activeChapter) {
    activeChapter = ch;
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch));
    dots.forEach((d, i) => d.classList.toggle('on', i <= ch));
    const key = ch >= 0 ? chapters[ch].dataset.layer : null;
    mattress.setHighlight(key ? CHAPTER_LAYER[key] : -1);
  }
  mattress.tick(dt);

  // линия-выноска от текста к слою
  const showLeader = ch >= 0 && ex > 0.7 && innerWidth >= 820;
  leader.style.opacity = showLeader ? 1 : 0;
  if (showLeader) {
    const key = CHAPTER_LAYER[chapters[ch].dataset.layer];
    const anchors = mattress.anchors();
    const a = key === 'cover' ? anchors.at(-1) : anchors[key];
    const leftEdge = mattress.body.localToWorld(new THREE.Vector3(-mattress.dims().W / 2, mattress.body.worldToLocal(a.pos.clone()).y, 0));
    const p = stage.project(leftEdge);
    const card = chapters[ch].getBoundingClientRect();
    const x1 = card.right + 10, y1 = card.top + card.height * 0.28;
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', p.x); line.setAttribute('y2', p.y);
    dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
  }
});

// канвас гаснет после истории и перестаёт рендериться
function gate() {
  const r = story.getBoundingClientRect();
  const leave = smooth(innerHeight * 0.95, innerHeight * 0.25, r.bottom);
  canvas.style.opacity = String(1 - leave);
  stage.paused = leave >= 1;
  if (stage.paused) {
    document.body.style.setProperty('--sky', sky(1));
    document.body.classList.add('is-day');
  }
}
addEventListener('scroll', gate, { passive: true });
gate();

// ---------- модели ----------
const allGroups = {
  spr: SPRING_MODELS.flatMap((m) => Object.values(m.heights).map((h) => h.group)),
  ppu: Object.values(PPU_MATRIX).flatMap((h) => Object.values(h).map((x) => x.group)),
  top: TOPPERS.map((t) => t.group),
};
const LINEUP_TEXT = {
  spr: { layers: SPRING_MODELS[3].heights[30].layers, heights: '20, 25 и 30 см', models: 'Стандарт, Зима-лето, Терапия, Элит', text: 'Стальные пружины в ППУ-рамке, сверху кокос и ППУ. Держат вес, не проседают по краям, хорошо проветриваются.' },
  ppu: { layers: PPU_MATRIX[20][2].layers, heights: '10 и 20 см', models: 'Монолит, Монолит Кокос, Монолит Кокос Дуо', text: 'Цельный ППУ без металла, по желанию с кокосом с одной или двух сторон. Лёгкий и бесшумный.' },
  top: { layers: TOPPERS[3].layers, heights: '2, 5 и 8 см', models: 'Без наполнителя, ППУ 5, ППУ 8, Кокос 5', text: 'Тонкий матрас поверх основного или дивана. Делает спальное место мягче или ровнее.' },
};
$('#lineup-grid').innerHTML = BASES.map((b) => {
  const t = LINEUP_TEXT[b.id];
  return `<article class="lu">
    <div class="lu-art">${stackSVG(t.layers, { w: 300, h: b.id === 'top' ? 26 : 96, label: `Слои: ${b.name}` })}</div>
    <h3>${b.name}</h3>
    <p>${t.text}</p>
    <dl><div><dt>Высота</dt><dd>${t.heights}</dd></div><div><dt>Модели</dt><dd>${t.models}</dd></div></dl>
    <div class="lu-foot"><span>от <b>${fmt(Math.min(...allGroups[b.id].map(minPrice)))}</b></span>
    <a class="btn btn-ink btn-sm" href="${cfgLink({ base: b.id, model: 'standard', height: b.id === 'ppu' ? 20 : 20, coir: 1, topper: 'coir5', w: 160 })}">Собрать</a></div>
  </article>`;
}).join('');

// ---------- подбор ----------
const Q = [
  { id: 'pose', q: 'Как вы чаще спите?', a: [['side', 'На боку'], ['back', 'На спине'], ['belly', 'На животе'], ['mixed', 'По-разному']] },
  { id: 'weight', q: 'Ваш вес?', a: [['light', 'До 60 кг'], ['mid', '60–90 кг'], ['heavy', 'Больше 90 кг']] },
  { id: 'who', q: 'Для кого матрас?', a: [['one', 'Для одного'], ['two', 'Для двоих'], ['kid', 'Для ребёнка'], ['refresh', 'Освежить старый матрас или диван']] },
  { id: 'prio', q: 'Что для вас важнее?', a: [['support', 'Ровная, упругая поддержка'], ['soft', 'Мягкость'], ['two', 'Две стороны разной жёсткости'], ['price', 'Разумная цена']] },
];
const answers = {};
let qi = 0;

function candidates() {
  const list = [];
  for (const m of SPRING_MODELS) for (const [h, v] of Object.entries(m.heights)) list.push({ patch: { base: 'spr', model: m.id, height: +h }, v, two: v.firm[0] !== v.firm[1], h: +h });
  for (const [h, row] of Object.entries(PPU_MATRIX)) for (const [c, v] of Object.entries(row)) list.push({ patch: { base: 'ppu', height: +h, coir: +c }, v, two: v.firm[0] !== v.firm[1], h: +h });
  return list;
}

function recommend(a) {
  const w = a.who === 'two' ? 160 : a.who === 'kid' ? 80 : 90;
  if (a.who === 'refresh') {
    const topper = a.prio === 'support' || a.pose === 'belly' ? 'coir5' : a.prio === 'price' ? 'foam5' : 'foam8';
    return { patch: { base: 'top', topper, w: 160 }, why: 'Топпер обновит спальное место без покупки нового матраса.' };
  }
  let target = { side: 4, back: 6, belly: 8, mixed: 6 }[a.pose];
  target += { light: -1, mid: 0, heavy: 1 }[a.weight];
  target += { support: 1, soft: -1, two: 0, price: 0 }[a.prio];
  if (a.who === 'kid') target = Math.max(target, 6);
  let list = candidates();
  if (a.who === 'kid') list = list.filter((c) => c.patch.base === 'ppu');
  if (a.prio === 'two') list = list.filter((c) => c.two);
  if (a.weight === 'heavy') list = list.filter((c) => c.patch.base === 'spr');
  if (a.weight === 'light' && a.who !== 'kid' && a.prio !== 'two') list = list.filter((c) => c.h <= 25);
  const score = (c) => Math.abs(c.v.firm[0] - target) * 10 + (a.prio === 'price' ? minPrice(c.v.group) / 10000 : 0) - (a.weight === 'heavy' ? c.h / 10 : 0);
  list.sort((x, y) => score(x) - score(y));
  const best = list[0];
  const why = [];
  why.push({ side: 'Спите на боку — плечу и бедру нужна мягкость сверху.', back: 'Спите на спине — нужна ровная поддержка поясницы.', belly: 'Спите на животе — поясница не должна проваливаться, нужен жёсткий матрас.', mixed: 'Позы меняются — лучше всего универсальная средняя жёсткость.' }[a.pose]);
  if (a.weight === 'heavy') why.push('При весе от 90 кг выбираем пружинный блок — он не проседает.');
  if (a.who === 'kid') why.push('Для ребёнка — беспружинный с кокосом: ровно и без металла.');
  if (a.prio === 'two') why.push('Две стороны разной жёсткости — можно перевернуть, если захочется по-другому.');
  return { patch: { ...best.patch, w }, why: why.join(' ') };
}

function renderQuiz() {
  const box = $('#quiz');
  if (qi < Q.length) {
    const q = Q[qi];
    box.innerHTML = `<div class="quiz-head"><span>Вопрос ${qi + 1} из ${Q.length}</span><span class="quiz-bar"><i style="width:${(qi / Q.length) * 100}%"></i></span></div>
      <h3>${q.q}</h3>
      <div class="quiz-opts">${q.a.map(([v, t]) => `<button type="button" class="quiz-opt" data-a="${v}" aria-pressed="${answers[q.id] === v}">${t}</button>`).join('')}</div>
      ${qi ? '<button type="button" class="quiz-back" data-back>Назад</button>' : ''}`;
    return;
  }
  const rec = recommend(answers);
  const cfg = { ...DEFAULT_CONFIG, ...rec.patch };
  const r = resolve(cfg);
  const price = basePrice(r.group, r.cfg.w, 200).price;
  const two = r.firm[0] !== r.firm[1];
  box.innerHTML = `<div class="quiz-head"><span>Ваш матрас</span><span class="quiz-bar"><i style="width:100%"></i></span></div>
    <div class="rec">
      <div class="rec-art">${stackSVG(r.layers, { w: 220, h: r.height < 10 ? 26 : 80, label: r.title })}</div>
      <div>
        <h3>${esc(r.title)}</h3>
        <p class="rec-sub">${esc(r.sub)}, ${r.cfg.w}×200 см</p>
        ${two ? firmMeter(r.firm[0], 'Сторона А') + firmMeter(r.firm[1], 'Сторона Б') : firmMeter(r.firm[0], 'Жёсткость')}
        <p class="rec-why">${esc(rec.why)}</p>
        <p class="rec-price">${fmt(price)}</p>
        <div class="rec-btns"><a class="btn btn-lamp" href="${cfgLink(rec.patch)}">Открыть в 3D-конструкторе</a>
        <button type="button" class="btn btn-ghost" data-restart>Пройти заново</button></div>
      </div>
    </div>`;
}
$('#quiz').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.a) { answers[Q[qi].id] = b.dataset.a; qi++; }
  if ('back' in b.dataset) qi = Math.max(0, qi - 1);
  if ('restart' in b.dataset) { qi = 0; for (const k in answers) delete answers[k]; }
  renderQuiz();
  $('#quiz').querySelector('button')?.focus({ preventScroll: true });
});
renderQuiz();

// ---------- быстрый калькулятор ----------
const form = $('#qcalc');
function variants(base) {
  if (base === 'spr') return SPRING_MODELS.flatMap((m) => Object.keys(m.heights).map((h) => ({ label: `${m.name}, ${h} см`, patch: { model: m.id, height: +h } })));
  if (base === 'ppu') return [[10, 0], [10, 1], [20, 0], [20, 1], [20, 2]].map(([h, c]) => ({ label: `${['Монолит', 'Монолит Кокос', 'Монолит Кокос Дуо'][c]}, ${h} см`, patch: { height: h, coir: c } }));
  return TOPPERS.map((t) => ({ label: `${t.name}, ${t.height} см`, patch: { topper: t.id } }));
}
form.base.innerHTML = BASES.map((b) => `<option value="${b.id}">${b.name}</option>`).join('');
form.w.innerHTML = SIZES.widths.map((w) => `<option value="${w}" ${w === 160 ? 'selected' : ''}>${w}×200 — ${SIZES.names[w].toLowerCase()}</option>`).join('');
function fillVariants() {
  form.variant.innerHTML = variants(form.base.value).map((v, i) => `<option value="${i}">${v.label}</option>`).join('');
}
function calc() {
  const v = variants(form.base.value)[+form.variant.value || 0];
  const patch = { base: form.base.value, ...v.patch, w: +form.w.value, qty: +form.qty.value };
  const r = resolve({ ...DEFAULT_CONFIG, ...patch });
  const total = basePrice(r.group, r.cfg.w, 200).price * r.cfg.qty;
  countTo($('#qcalc-price'), total, fmt);
  $('#qcalc-sub').textContent = `${firmnessLabel(r.firm[0])} · или ${fmt(Math.ceil(total / 12 / 10) * 10)} / мес на 12 мес`;
  $('#qcalc-go').href = cfgLink(patch);
}
form.addEventListener('change', (e) => { if (e.target.name === 'base') fillVariants(); calc(); });
form.addEventListener('submit', (e) => e.preventDefault());
fillVariants();
form.variant.value = '6';
calc();

// ---------- контакты ----------
$('#wa-link').href = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent('Здравствуйте! Хочу подобрать матрас.')}`;
$('#foot-meaning').textContent = `${BRAND.name} — ${BRAND.meaning}. ${BRAND.tagline}.`;
$('#foot-contacts').innerHTML = `<a href="tel:${BRAND.phone.replace(/\s/g, '')}">${esc(BRAND.phone)}</a><span>${esc(BRAND.address)}</span><span>${esc(BRAND.hours)}</span><a href="https://instagram.com/${esc(BRAND.instagram)}" target="_blank" rel="noopener">Instagram @${esc(BRAND.instagram)}</a>`;

// шапка становится плотнее после первого экрана
const top = $('#top');
addEventListener('scroll', () => top.classList.toggle('solid', scrollY > innerHeight * 0.6), { passive: true });
document.body.classList.add('ready');
