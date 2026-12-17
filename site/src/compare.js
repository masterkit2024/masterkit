import { PRESETS, DEFAULT_CONFIG, resolve } from './catalog.js';
import { basePrice, fmt } from './pricing.js';
import { esc, layerCut } from './ui.js';
import { firmnessLabel } from './catalog.js';

// Все модели, которые можно сравнить (каждая — в своей высоте по умолчанию)
export function allVariants() {
  return PRESETS.map((p) => {
    const patch = { base: p.base, model: p.id, height: p.H, a: null, b: null, firmFoam: null };
    const r = resolve({ ...DEFAULT_CONFIG, ...patch });
    return { id: p.id, patch, r, label: `${p.name}, ${p.H} см` };
  });
}

export function idOf(cfg) { return cfg.model; }

// Простыми словами: кому подходит, плюсы и минусы каждой модели
const INFO = {
  comfort: { who: 'Для дачи, гостевой комнаты или съёмной квартиры, вес до 100 кг.', plus: ['Самая доступная цена', 'Пружины — упругий, держит форму'], minus: ['Мягкий: при большом весе спина может «провисать»', 'Служит 3–5 лет'] },
  standart: { who: 'Для тех, кто любит мягко, и для подростков.', plus: ['Мягкий с обеих сторон — удобно с первой ночи', 'Недорогой'], minus: ['Мало поддержки для спины', 'Вес до 100 кг'] },
  zimaleto: { who: 'Если не уверены в жёсткости: одна сторона твёрже, другая мягче.', plus: ['Две разные стороны — переверните, если захочется другой', 'Кокос хорошо проветривается'], minus: ['Мягкая сторона — обычный поролон'] },
  zimalat: { who: 'Для тех, кто хочет жёсткую сторону и упругую латексную.', plus: ['Латекс упругий, дышит и долго служит', 'Две разные стороны'], minus: ['Дороже обычного «Зима-лето»'] },
  zimamem: { who: 'Для тех, у кого затекают плечи и бёдра при сне на боку.', plus: ['Мемори «обнимает» тело и снимает давление', 'Вторая сторона — жёсткая, с кокосом'], minus: ['Мемори теплее и медленно возвращает форму'] },
  elit: { who: 'Золотая середина: не мягкий и не жёсткий, вес до 140 кг.', plus: ['Средняя жёсткость с обеих сторон', 'Держит большой вес'], minus: ['Дороже базовых моделей'] },
  elitlat: { who: 'Для тех, кто хочет максимум комфорта и срок службы.', plus: ['Латекс + кокос с обеих сторон: упругий и дышит', 'Служит 5–7 лет, вес до 140 кг'], minus: ['Одна из самых дорогих моделей'] },
  terapia: { who: 'Для любителей жёсткой ровной поверхности.', plus: ['Ровный и жёсткий — спина не прогибается', 'Одинаковый с обеих сторон'], minus: ['С непривычки может показаться твёрдым'] },
  terapia2: { who: 'Для тех, кому нужен очень жёсткий матрас.', plus: ['Самый жёсткий из пружинных: два слоя кокоса', 'Держит вес до 140 кг'], minus: ['Лёгким людям и детям может быть слишком твёрдым'] },
  mix: { who: 'Для тех, кто не любит пружины, вес до 100 кг.', plus: ['Без пружин — не скрипит', 'Лёгкий, удобно переносить'], minus: ['Мягкий, мало поддержки', 'Служит 3–5 лет'] },
  mixcoco: { who: 'Беспружинный с выбором: одна сторона мягкая, другая твёрже.', plus: ['Не скрипит', 'Две разные стороны'], minus: ['Вес до 100 кг'] },
  ppuk2: { who: 'Беспружинный средней жёсткости, вес до 120 кг.', plus: ['Не скрипит', 'Одинаковый с обеих сторон — можно переворачивать'], minus: ['Тяжелее обычного «Микса»'] },
  snickers: { who: 'Для тех, кто хочет жёстко, но не «как доска».', plus: ['Слои кокоса и поролона: жёсткий, но мягко пружинит', 'Не скрипит'], minus: ['Дороже других беспружинных'] },
  ppuh: { who: 'Беспружинный для большого веса — до 140 кг.', plus: ['Плотный поролон держит большой вес', 'Не скрипит'], minus: ['Жёсткий — не для любителей мягкого'] },
  tppu: { who: 'Если матрас или диван жёсткий и хочется мягче.', plus: ['Добавляет мягкость', 'Самый доступный топпер'], minus: ['Не выравнивает продавленные места'] },
  tkok: { who: 'Если диван или старый матрас продавлен.', plus: ['Выравнивает поверхность', 'Кокос хорошо проветривается'], minus: ['Жёсткий'] },
  tmem: { who: 'Чтобы сон был мягче и снять давление с плеч и бёдер.', plus: ['Мемори «обнимает» тело', 'Кокос снизу держит ровно'], minus: ['Теплее других топперов'] },
  tlat: { who: 'Упругий топпер, который долго служит.', plus: ['Латекс упругий и дышит', 'Кокос снизу держит ровно'], minus: ['Дороже топпера из поролона'] },
};

const cap = (x) => x[0].toUpperCase() + x.slice(1);
const LEVELS = ['Мягкий', 'Средний', 'Жёсткий'];

// Шкала жёсткости: одна точка или две (сторона А и Б)
function firmScale(r) {
  const pos = (n) => Math.max(4, Math.min(96, ((n - 1) / 9) * 100));
  const two = r.twoSided && r.firm[0] !== r.firm[1];
  const dots = two
    ? `<i class="fs-dot" style="left:${pos(r.firm[0])}%">А</i><i class="fs-dot fs-b" style="left:${pos(r.firm[1])}%">Б</i>`
    : `<i class="fs-dot" style="left:${pos(r.firm[0])}%"></i>`;
  const text = two
    ? `<p class="fs-t"><b>Две разные стороны</b><br>А — ${firmnessLabel(r.firm[0])}, Б — ${firmnessLabel(r.firm[1])}</p>`
    : `<p class="fs-t"><b>${cap(firmnessLabel(r.firm[0]))}</b>${r.cfg.base === 'top' ? '' : ' — одинаковая с обеих сторон'}</p>`;
  return `<div class="fscale" role="img" aria-label="Жёсткость: ${two ? `сторона А ${r.firm[0]} из 10, сторона Б ${r.firm[1]} из 10` : `${r.firm[0]} из 10`}">
    <div class="fs-bar">${dots}</div>
    <div class="fs-l">${LEVELS.map((x) => `<span>${x}</span>`).join('')}</div>
  </div>${text}`;
}

// Сравнение 2–3 моделей при выбранном размере — карточки рядом
export function compareTable(ids, w, { onPickLabel = 'Выбрать' } = {}) {
  const all = allVariants();
  const cols = ids.map((id) => all.find((v) => v.id === id)).filter(Boolean);
  const opts = (sel) => all.map((v) => `<option value="${v.id}" ${v.id === sel ? 'selected' : ''}>${esc(v.label)}</option>`).join('');
  const prices = cols.map((c) => basePrice(c.r, w, 200).price);
  const firmAvg = cols.map((c) => (c.r.firm[0] + c.r.firm[1]) / 2);
  const badge = (i) => {
    const b = [];
    if (cols.length > 1 && prices[i] === Math.min(...prices)) b.push('Дешевле');
    if (cols.length > 1 && firmAvg[i] === Math.max(...firmAvg) && new Set(firmAvg).size > 1) b.push('Самый жёсткий');
    if (cols.length > 1 && firmAvg[i] === Math.min(...firmAvg) && new Set(firmAvg).size > 1) b.push('Самый мягкий');
    return b.map((x) => `<span class="cc-badge">${x}</span>`).join('');
  };
  return `<div class="cmp-cards" style="--n:${cols.length}">${cols.map((c, i) => {
    const p = c.r.preset, info = INFO[c.id] || { who: p.note, plus: [], minus: [] };
    return `<article class="cc">
      <label class="sr-only" for="cmp-${i}">Модель ${i + 1}</label>
      <select class="cc-sel" id="cmp-${i}" data-cmp="${i}">${opts(c.id)}</select>
      <div class="cc-badges">${badge(i)}</div>
      <p class="cc-note">${esc(p.note)}</p>
      <p class="cc-price"><span>${fmt(prices[i])}</span><small>за ${w}×200 см</small></p>
      <h4 class="cc-h">Жёсткость</h4>
      ${firmScale(c.r)}
      <h4 class="cc-h">Кому подойдёт</h4>
      <p class="cc-who">${esc(info.who)}</p>
      <ul class="cc-pm">${info.plus.map((x) => `<li class="pl">${esc(x)}</li>`).join('')}${info.minus.map((x) => `<li class="mn">${esc(x)}</li>`).join('')}</ul>
      <h4 class="cc-h">Что внутри <small>сверху вниз</small></h4>
      ${layerCut(c.r)}
      <dl class="cc-facts">
        <div><dt>Высота</dt><dd>${c.r.height} см</dd></div>
        ${p.kg ? `<div><dt>Вес на место</dt><dd>до ${p.kg.split('–')[1]} кг</dd></div>` : ''}
        ${p.life ? `<div><dt>Служит</dt><dd>${p.life} лет</dd></div>` : ''}
      </dl>
      <button type="button" class="btn btn-line cc-go" data-pick="${c.id}">${onPickLabel}</button>
    </article>`;
  }).join('')}</div>`;
}
