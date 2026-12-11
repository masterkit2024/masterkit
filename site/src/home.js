import '@fontsource-variable/noto-serif-display/standard.css';
import '@fontsource-variable/noto-serif-display/standard-italic.css';
import '@fontsource-variable/onest';
import './styles/base.css';
import './styles/home.css';

import Lenis from 'lenis';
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
  const offset = 0;
  lenis ? lenis.scrollTo(el, { offset }) : scrollTo(0, el.getBoundingClientRect().top + scrollY + offset);
}));

// ---------- фильм: ночь → утро → матрас раскрывается → собирается ----------
// Видео склеено из двух роликов по 8 с: 0–8 с ночь → утро, 8–16 с матрас поднимается и раскладывается.
// Прокрутка ведёт время видео; обратная сборка — то же видео назад.
const HERO = { base: 'spr', model: 'elite', height: 30, w: 160, l: 200, color: 'indigo', piping: 'gold', pattern: 'ornament', fabric: 'jacquard-plus', handles: true };
const film = $('#film');
const reel = $('#reel');
const heroCopy = $('#hero-copy');
const chapters = [...document.querySelectorAll('.chapter')];
const dots = [...document.querySelectorAll('#story-progress li')];
const leader = $('#leader'), line = $('#leader-line'), dot = $('#leader-dot');
const clock = $('#story-clock');
const scrim = $('#scrim');
const FRAME = { w: 1280, h: 720, layerX: 0.18 };
const T_MORNING = 8, T_OPEN = 15.9;

film.src = `media/reel-${innerWidth < 820 ? 960 : 1280}.mp4`;
film.load();

// кусочно-линейная функция по узлам [вход, выход]
const piecewise = (knots) => (x) => {
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1], [x1, y1] = knots[i];
    if (x <= x1) return y0 + (y1 - y0) * clamp((x - x0) / (x1 - x0));
  }
  return knots.at(-1)[1];
};
// момент, где чехол «сминается» (≈ 4,8–6,2 с второго ролика), проходим быстрее
const openCurve = piecewise([[0, 0], [0.55, 0.6], [0.62, 0.78], [1, 1]]);

function reelProgress() {
  const r = reel.getBoundingClientRect();
  return { p: clamp(-r.top / (r.height - innerHeight)), r };
}
function timeAt(p) {
  if (p < 0.3) return T_MORNING * (p / 0.3);                                          // ночь → утро
  if (p < 0.5) return T_MORNING + (T_OPEN - T_MORNING) * openCurve((p - 0.3) / 0.2); // раскладка
  if (p < 0.8) return T_OPEN;                                                       // слои с подписями
  if (p < 0.97) return T_OPEN - (T_OPEN - T_MORNING) * smooth(0.8, 0.97, p);        // сборка
  return T_MORNING;
}
const timeLabel = (t) => {
  const m = Math.round((23 * 60 + 40 + t * (7 * 60 + 35)) % (24 * 60));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
// координаты точки кадра на экране (видео растянуто как object-fit: cover)
function framePoint(fx, fy) {
  const s = Math.max(innerWidth / FRAME.w, innerHeight / FRAME.h);
  return { x: (innerWidth - FRAME.w * s) / 2 + fx * FRAME.w * s, y: (innerHeight - FRAME.h * s) / 2 + fy * FRAME.h * s };
}

let shown = 0, target = 0, activeChapter = -2, last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const { p, r } = reelProgress();
  target = timeAt(p);
  shown += (target - shown) * (reduced ? 1 : Math.min(1, dt * 9));
  if (film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - shown) > 0.015) {
    film.currentTime = Math.min(shown, (film.duration || 16) - 0.04);
  }

  heroCopy.style.opacity = String(1 - smooth(0.015, 0.08, p));
  heroCopy.style.transform = `translateY(${-smooth(0, 0.08, p) * 40}px)`;
  heroCopy.style.visibility = p > 0.09 ? 'hidden' : 'visible';
  clock.textContent = timeLabel(Math.min(1, shown / T_MORNING));
  clock.style.opacity = String(smooth(0.01, 0.05, p) * (1 - smooth(0.3, 0.36, p)));

  scrim.style.setProperty('--hero', String(1 - smooth(0.02, 0.12, p)));
  scrim.style.setProperty('--story', String(smooth(0.46, 0.52, p) * (1 - smooth(0.8, 0.84, p))));

  // главы: пока матрас разложен
  const ch = p >= 0.5 && p < 0.8 ? Math.min(4, Math.floor((p - 0.5) / 0.06)) : -1;
  if (ch !== activeChapter) {
    activeChapter = ch;
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch));
    dots.forEach((d, i) => d.classList.toggle('on', i <= ch));
  }
  $('#story-progress').style.opacity = ch >= 0 ? 1 : 0;

  // выноска: горизонтальная линия от текста к левому краю слоя
  const showLeader = ch >= 0 && !mobile() && Math.abs(shown - T_OPEN) < 0.25;
  leader.style.opacity = showLeader ? 1 : 0;
  if (showLeader) {
    const tgt = framePoint(FRAME.layerX, +chapters[ch].dataset.y);
    const card = chapters[ch].getBoundingClientRect();
    const x1 = card.left + 4, y1 = card.top - 16;
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', tgt.x - 10); line.setAttribute('y2', tgt.y);
    dot.setAttribute('x', tgt.x - 13.5); dot.setAttribute('y', tgt.y - 3.5);
    dot.setAttribute('transform', `rotate(45 ${tgt.x - 10} ${tgt.y})`);
  }

  // после фильма — светлые страницы
  const leave = smooth(innerHeight * 0.9, innerHeight * 0.1, r.bottom);
  film.parentElement.style.opacity = String(1 - leave);
  scrim.style.opacity = String(1 - leave);
  document.body.classList.toggle('on-paper', r.bottom < innerHeight * 0.12);
  top.classList.toggle('scrolled', scrollY > 40);
  requestAnimationFrame(frame);
}
const top = $('#top');
const mark = $('#inside');
const placeMark = () => { mark.style.top = `${(reel.offsetHeight - innerHeight) * 0.505}px`; };
placeMark();
addEventListener('resize', placeMark);
requestAnimationFrame(frame);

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

window.__home = { film, timeAt };
requestAnimationFrame(() => document.body.classList.add('ready'));
