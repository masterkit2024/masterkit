import '@fontsource-variable/noto-serif-display/standard.css';
import '@fontsource-variable/noto-serif-display/standard-italic.css';
import '@fontsource-variable/onest';
import './styles/base.css';
import './styles/home.css';

import * as THREE from 'three';
import Lenis from 'lenis';
import { Stage } from './three/stage.js';
import { Mattress } from './three/mattress.js';
import { Bedroom } from './three/room.js';
import { BRAND, SIZES, REVIEWS, PHOTOS } from './config.js';
import { BASES, SPRING_MODELS, PPU_MATRIX, TOPPERS, DEFAULT_CONFIG, resolve, encodeConfig, firmnessLabel } from './catalog.js';
import { basePrice, minPrice, fmt } from './pricing.js';
import { esc, stackSVG, firmMeter, countTo } from './ui.js';
import { compareTable, allVariants } from './compare.js';
import { mattressState } from './state.js';

const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const cfgLink = (patch) => `configurator.html#${encodeConfig({ ...DEFAULT_CONFIG, ...patch })}`;
const mobile = () => innerWidth < 820;

// ---------- плавный скролл ----------
const lenis = reduced ? null : new Lenis({ lerp: 0.1, smoothWheel: true });
if (lenis) {
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  e.preventDefault();
  if (id.length < 2) { lenis ? lenis.scrollTo(0) : scrollTo(0, 0); return; }
  const el = document.querySelector(id);
  if (!el) return;
  const offset = id === '#inside' ? innerHeight * 0.9 : 0;
  lenis ? lenis.scrollTo(el, { offset }) : scrollTo(0, el.getBoundingClientRect().top + scrollY + offset);
}));

// ---------- спальня: ночь → утро ----------
const canvas = $('#scene');
const stage = new Stage(canvas, { fov: 30, background: 0x101113 });
stage.ground.visible = false;
const HERO = { base: 'spr', model: 'elite', height: 30, w: 160, l: 200, color: 'indigo', piping: 'gold', pattern: 'ornament', fabric: 'jacquard-plus', handles: true };
const hero = mattressState(HERO);
const mattress = new Mattress({ quality: stage.low ? 'low' : 'high' });
mattress.set(hero.state);
const room = new Bedroom({ linens: true, low: stage.low });
room.fit(1.6, 2.0);
const H = hero.r.height / 100;
room.placeLinens(H + 0.04, 1);
stage.scene.add(room, mattress);
stage.key.position.set(-(0.8 + 4.5), 3.4, 0.9);
stage.key.target.position.set(0, 0.4, 0);
stage.scene.add(stage.key.target);
mattress.position.y = room.bedTop;

// Элит 30 (снизу вверх): ППУ, кокос, войлок, пружины, войлок, кокос, ППУ
const CHAPTER_LAYER = { cover: 'cover', foam: 6, coir: 5, felt: 4, springs: 3 };
const chapters = [...document.querySelectorAll('.chapter')];
const dots = [...document.querySelectorAll('#story-progress li')];
const story = $('.story');
const leader = $('#leader'), line = $('#leader-line'), dot = $('#leader-dot');
const clock = $('#story-clock');
const scrim = $('#scrim');

const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; });

// позы камеры: [позиция, точка взгляда]
const POSE = {
  hero: [new THREE.Vector3(), new THREE.Vector3()],
  story: [new THREE.Vector3(), new THREE.Vector3()],
};
function layout() {
  stage.camera.fov = mobile() ? 44 : 30;
  stage.camera.updateProjectionMatrix();
  if (mobile()) {
    POSE.hero[0].set(3.3, 2.3, 5.6); POSE.hero[1].set(-0.15, -0.2, -0.25);
    POSE.story[0].set(4.6, 3.7, 7.0); POSE.story[1].set(0.0, 0.5, 0);
  } else {
    POSE.hero[0].set(2.75, 1.3, 3.7); POSE.hero[1].set(-0.75, 0.55, -0.45);
    POSE.story[0].set(3.6, 2.1, 3.4); POSE.story[1].set(-0.75, 1.12, 0.1);
  }
}
layout();
addEventListener('resize', layout);

const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let activeChapter = -2;
let lastTime = -1;
function storyProgress() {
  const rect = story.getBoundingClientRect();
  return { p: clamp(-rect.top / (rect.height - innerHeight)), rect };
}
const timeLabel = (t) => {
  const m = Math.round((23 * 60 + 40 + t * (7 * 60 + 35)) % (24 * 60));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

stage.onTick((dt, t) => {
  const { p, rect } = storyProgress();
  const enter = smooth(innerHeight, 0, rect.top);

  // свет: ночь с лампой → утро из окна
  const tod = 0.03 + 0.97 * smooth(0.05, 0.9, p);
  if (Math.abs(tod - lastTime) > 0.001) { room.setTime(tod, stage); lastTime = tod; }
  clock.textContent = timeLabel(tod);

  // бельё уходит, матрас поднимается с кровати и раскрывается
  room.placeLinens(H + 0.04, 1 - smooth(0.0, 0.08, p));
  const lift = smooth(0.04, 0.2, p);
  const ex = smooth(0.14, 0.3, p) * (1 - smooth(0.93, 1, p));
  const wantCut = ex > 0.04;
  if (wantCut !== !!mattress.state.cut) mattress.set({ ...mattress.state, cut: wantCut });
  mattress.setExplode(ex);
  const float = reduced ? 0 : Math.sin(t * 0.9) * 0.012 * lift;
  mattress.position.y = room.bedTop + lift * 0.42 + float;
  mattress.rotation.y = -0.22 * lift;

  // камера
  pointer.x += (pointer.tx - pointer.x) * 0.04;
  pointer.y += (pointer.ty - pointer.y) * 0.04;
  const k = smooth(0, 0.22, p + enter * 0.04);
  camPos.lerpVectors(POSE.hero[0], POSE.story[0], k);
  camLook.lerpVectors(POSE.hero[1], POSE.story[1], k);
  const drift = reduced ? 0 : Math.sin(t * 0.12) * 0.05 * (1 - k);
  camPos.x += pointer.x * 0.22 * (1 - k * 0.7) + drift;
  camPos.y -= pointer.y * 0.12 * (1 - k * 0.7);
  stage.camera.position.copy(camPos);
  stage.camera.lookAt(camLook);

  // затемнение под текстом
  scrim.style.setProperty('--hero', String(1 - k));
  scrim.style.setProperty('--story', String(smooth(0.08, 0.2, p) * (1 - smooth(0.96, 1, p))));

  // главы
  const ch = p < 0.24 ? -1 : Math.min(4, Math.floor((p - 0.24) / 0.142));
  if (ch !== activeChapter) {
    activeChapter = ch;
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch));
    dots.forEach((d, i) => d.classList.toggle('on', i <= ch));
    const key = ch >= 0 ? chapters[ch].dataset.layer : null;
    mattress.setHighlight(key ? CHAPTER_LAYER[key] : -1);
  }
  mattress.tick(dt);

  // выноска от текста к слою
  const showLeader = ch >= 0 && ex > 0.7 && !mobile();
  leader.style.opacity = showLeader ? 1 : 0;
  if (showLeader) {
    const key = CHAPTER_LAYER[chapters[ch].dataset.layer];
    const anchors = mattress.anchors();
    const a = key === 'cover' ? anchors.at(-1) : anchors[key];
    const local = mattress.body.worldToLocal(a.pos.clone());
    const edge = mattress.body.localToWorld(new THREE.Vector3(-mattress.dims().W / 2, local.y, local.z));
    const s = stage.project(edge);
    const card = chapters[ch].getBoundingClientRect();
    const x1 = card.right + 24, y1 = card.top + 18;
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', s.x); line.setAttribute('y2', s.y);
    dot.setAttribute('x', s.x - 3.5); dot.setAttribute('y', s.y - 3.5);
    dot.setAttribute('transform', `rotate(45 ${s.x} ${s.y})`);
  }
});

// после истории сцена гаснет и перестаёт рендериться
const top = $('#top');
function gate() {
  const r = story.getBoundingClientRect();
  const leave = smooth(innerHeight * 0.9, innerHeight * 0.1, r.bottom);
  canvas.style.opacity = String(1 - leave);
  scrim.style.opacity = String(1 - leave);
  stage.paused = leave >= 1;
  document.body.classList.toggle('on-paper', r.bottom < innerHeight * 0.12);
  top.classList.toggle('scrolled', scrollY > 40);
}
addEventListener('scroll', gate, { passive: true });
gate();

// ---------- коллекция: снимки из той же 3D-модели ----------
const COLLECTION = [
  { patch: HERO, line: 'Пружины, кокос с двух сторон и мягкий ППУ сверху. Самый высокий в коллекции.' },
  { patch: { base: 'spr', model: 'therapy', height: 20, w: 160, color: 'pearl', piping: 'graphite', pattern: 'diamond', fabric: 'jacquard', handles: true }, line: 'Кокос с обеих сторон. Ровный и жёсткий — для спины и сна на животе.' },
  { patch: { base: 'ppu', height: 20, coir: 2, w: 160, color: 'sage', piping: 'snow', pattern: 'wave', fabric: 'knit', handles: true }, line: 'Монолит без металла, кокос с двух сторон. Бесшумный, подходит детям.' },
  { patch: { base: 'top', topper: 'coir5', w: 160, color: 'sand', piping: 'steppe', pattern: 'plain', fabric: 'jacquard-plus' }, line: 'Тонкий слой поверх дивана или старого матраса: выравнивает и освежает.' },
];
const coll = $('#coll');
coll.innerHTML = COLLECTION.map((c, i) => {
  const { r } = mattressState(c.patch);
  const price = basePrice(r.group, 160, 200).price;
  return `<article class="piece">
    <a class="piece-img" href="${cfgLink(c.patch)}" aria-label="${esc(r.title)} — открыть в конструкторе"><img alt="${esc(r.title)}, ${r.height} см, 3D-снимок" data-i="${i}" width="960" height="680" /></a>
    <div class="piece-meta">
      <h3>${esc(r.title)}</h3>
      <span class="piece-h">${r.height} см</span>
    </div>
    <p>${esc(c.line)}</p>
    <div class="piece-foot"><span>${fmt(price)} <small>за 160×200</small></span><a class="link" href="${cfgLink(c.patch)}">Собрать</a></div>
  </article>`;
}).join('');
let shot = false;
new IntersectionObserver(async ([e], obs) => {
  if (!e.isIntersecting || shot) return;
  shot = true; obs.disconnect();
  const { shootStills } = await import('./three/stills.js');
  const imgs = await shootStills(COLLECTION.map((c, i) => ({ state: mattressState(c.patch).state, turn: [-0.62, -0.5, -0.7, -0.55][i] })));
  imgs.forEach((src, i) => { const img = coll.querySelector(`img[data-i="${i}"]`); img.src = src; img.decode?.().catch(() => {}).finally(() => img.classList.add('in')); });
}, { rootMargin: '900px 0px' }).observe(coll);

// ---------- сравнение ----------
const cmpW = $('#cmp-w');
cmpW.innerHTML = SIZES.widths.map((w) => `<option value="${w}" ${w === 160 ? 'selected' : ''}>${w} см</option>`).join('');
let cmpIds = ['spr-elite-30', 'spr-therapy-20', 'ppu-20-2'];
function renderCmp() { $('#cmp').innerHTML = compareTable(cmpIds, +cmpW.value, { onPickLabel: 'Открыть в 3D' }); }
cmpW.addEventListener('change', renderCmp);
$('#cmp').addEventListener('change', (e) => {
  const s = e.target.closest('[data-cmp]');
  if (s) { cmpIds[+s.dataset.cmp] = s.value; renderCmp(); }
});
$('#cmp').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pick]');
  if (!b) return;
  const v = allVariants().find((x) => x.id === b.dataset.pick);
  if (v) location.href = cfgLink({ ...v.patch, w: +cmpW.value });
});
renderCmp();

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
    box.innerHTML = `<div class="quiz-head"><span>${qi + 1} / ${Q.length}</span><span class="quiz-bar"><i style="width:${(qi / Q.length) * 100}%"></i></span></div>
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
        <div class="rec-btns"><a class="btn btn-dark" href="${cfgLink(rec.patch)}">Открыть в 3D-конструкторе</a>
        <button type="button" class="link" data-restart>Пройти заново</button></div>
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

// ---------- фото и отзывы: только настоящие ----------
if (PHOTOS.length) {
  $('#gallery').hidden = false;
  $('#gal').innerHTML = PHOTOS.map((p) => `<figure><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy" /><figcaption>${esc(p.caption)}</figcaption></figure>`).join('');
}
if (REVIEWS.length) {
  $('#reviews').hidden = false;
  $('#rev').innerHTML = REVIEWS.map((r) => `<blockquote><p>${esc(r.text)}</p><footer>${esc(r.name)}${r.model ? ` · ${esc(r.model)}` : ''}</footer></blockquote>`).join('');
}

// ---------- контакты ----------
$('#wa-link').href = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent('Здравствуйте! Хочу подобрать матрас.')}`;
$('#foot-meaning').textContent = `${BRAND.name} — ${BRAND.meaning}. ${BRAND.tagline}.`;
$('#foot-contacts').innerHTML = `<a href="tel:${BRAND.phone.replace(/\s/g, '')}">${esc(BRAND.phone)}</a><span>${esc(BRAND.address)}</span><span>${esc(BRAND.hours)}</span><a href="https://instagram.com/${esc(BRAND.instagram)}" target="_blank" rel="noopener">Instagram @${esc(BRAND.instagram)}</a>`;

// появление блоков
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.sec-head, .piece, .guide-grid article, .steps-line li, .faq-list details, .final-wrap').forEach((el) => io.observe(el));

window.__home = { stage, mattress, room };
requestAnimationFrame(() => document.body.classList.add('ready'));
