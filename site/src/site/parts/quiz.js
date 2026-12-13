// Подбор матраса за 4 вопроса
import { $, cfgLink } from '../layout.js';
import { PRESETS, DEFAULT_CONFIG, resolve } from '../../catalog.js';
import { basePrice, fmt } from '../../pricing.js';
import { esc, stackSVG, firmMeter } from '../../ui.js';
import { MODELS } from '../../models.js';
import { P } from '../layout.js';

// страница модели для рекомендации
const slugFor = (c) => MODELS.find((m) => m.preset === c.model)?.slug;

const Q = [
  { id: 'pose', q: 'Как вы чаще спите?', a: [['side', 'На боку'], ['back', 'На спине'], ['belly', 'На животе'], ['mixed', 'По-разному']] },
  { id: 'weight', q: 'Ваш вес?', a: [['light', 'До 60 кг'], ['mid', '60–90 кг'], ['heavy', 'Больше 90 кг']] },
  { id: 'who', q: 'Для кого матрас?', a: [['one', 'Для одного'], ['two', 'Для двоих'], ['kid', 'Для ребёнка'], ['refresh', 'Освежить старый матрас или диван']] },
  { id: 'prio', q: 'Что для вас важнее?', a: [['support', 'Ровная, упругая поддержка'], ['soft', 'Мягкость'], ['two', 'Две стороны разной жёсткости'], ['price', 'Разумная цена']] },
];

function candidates() {
  return PRESETS.filter((p) => p.base !== 'top').map((p) => {
    const patch = { base: p.base, model: p.id, height: p.H, a: null, b: null, firmFoam: null };
    const v = resolve({ ...DEFAULT_CONFIG, ...patch });
    return { patch, v, two: v.twoSided, h: p.H };
  });
}

function recommend(a) {
  const w = a.who === 'two' ? 160 : a.who === 'kid' ? 80 : 90;
  if (a.who === 'refresh') {
    const model = a.prio === 'support' || a.pose === 'belly' ? 'tkok' : a.prio === 'price' ? 'tppu' : a.pose === 'side' ? 'tmem' : 'tlat';
    return { patch: { base: 'top', model, height: PRESETS.find((p) => p.id === model).H, a: null, b: null, w: 160 }, why: 'Топпер обновит спальное место без покупки нового матраса.' };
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
  const score = (c) => Math.abs(c.v.firm[0] - target) * 10 + (a.prio === 'price' ? c.v.price / 10000 : 0) - (a.weight === 'heavy' ? c.h / 10 : 0);
  list.sort((x, y) => score(x) - score(y));
  const best = list[0];
  const why = [];
  why.push({ side: 'Спите на боку — плечу и бедру нужна мягкость сверху.', back: 'Спите на спине — нужна ровная поддержка поясницы.', belly: 'Спите на животе — поясница не должна проваливаться, нужен жёсткий матрас.', mixed: 'Позы меняются — лучше всего универсальная средняя жёсткость.' }[a.pose]);
  if (a.weight === 'heavy') why.push('При весе от 90 кг выбираем пружинный блок — он не проседает.');
  if (a.who === 'kid') why.push('Для ребёнка — беспружинный с кокосом: ровно и без металла.');
  if (a.prio === 'two') why.push('Две стороны разной жёсткости — можно перевернуть, если захочется по-другому.');
  return { patch: { ...best.patch, w }, why: why.join(' ') };
}


export function mountQuiz(box) {
  if (!box) return;
  const answers = {};
  let qi = 0;
  function renderQuiz() {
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
    const price = basePrice(r, r.cfg.w, r.cfg.l).price;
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
          ${slugFor(r.cfg) ? `<a class="link" href="${P}models/${slugFor(r.cfg)}.html">О модели</a>` : ''}
          <button type="button" class="link" data-restart>Пройти заново</button></div>
        </div>
      </div>`;
  }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a) { answers[Q[qi].id] = b.dataset.a; qi++; }
    if ('back' in b.dataset) qi = Math.max(0, qi - 1);
    if ('restart' in b.dataset) { qi = 0; for (const k in answers) delete answers[k]; }
    renderQuiz();
    box.querySelector('button')?.focus({ preventScroll: true });
  });
  renderQuiz();
}
