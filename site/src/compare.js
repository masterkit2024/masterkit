import { PRESETS, DEFAULT_CONFIG, resolve, composition } from './catalog.js';
import { basePrice, fmt } from './pricing.js';
import { esc, stackSVG, firmMeter } from './ui.js';

// Все модели, которые можно сравнить (каждая — в своей высоте по умолчанию)
export function allVariants() {
  return PRESETS.map((p) => {
    const patch = { base: p.base, model: p.id, height: p.H, a: null, b: null, firmFoam: null };
    const r = resolve({ ...DEFAULT_CONFIG, ...patch });
    return { id: p.id, patch, r, label: `${p.name}, ${p.H} см` };
  });
}

export function idOf(cfg) { return cfg.model; }

// Таблица сравнения 2–3 моделей при выбранном размере
export function compareTable(ids, w, { onPickLabel = 'Выбрать' } = {}) {
  const all = allVariants();
  const cols = ids.map((id) => all.find((v) => v.id === id)).filter(Boolean);
  const opts = (sel) => all.map((v) => `<option value="${v.id}" ${v.id === sel ? 'selected' : ''}>${esc(v.label)}</option>`).join('');
  const cell = (fn) => cols.map((c, i) => `<td>${fn(c, i)}</td>`).join('');
  return `<div class="cmp-wrap"><table class="cmp">
    <thead><tr><th scope="col"><span class="sr-only">Параметр</span></th>${cols.map((c, i) => `<th scope="col"><label class="sr-only" for="cmp-${i}">Модель ${i + 1}</label><select id="cmp-${i}" data-cmp="${i}">${opts(c.id)}</select></th>`).join('')}</tr></thead>
    <tbody>
      <tr><th scope="row">Разрез</th>${cell((c) => stackSVG(c.r.layers, { w: 220, h: c.r.height < 10 ? 18 : Math.max(30, c.r.height * 2.4), label: c.label }))}</tr>
      <tr><th scope="row">Высота</th>${cell((c) => `${c.r.height} см`)}</tr>
      <tr><th scope="row">Жёсткость</th>${cell((c) => c.r.firm[0] !== c.r.firm[1] ? firmMeter(c.r.firm[0], 'Сторона А') + firmMeter(c.r.firm[1], 'Сторона Б') : firmMeter(c.r.firm[0], 'Обе стороны'))}</tr>
      <tr><th scope="row">Состав сверху вниз</th>${cell((c) => esc(composition(c.r)))}</tr>
      <tr><th scope="row">Цена ${w}×200</th>${cell((c) => `<span class="cmp-price">${fmt(basePrice(c.r, w, 200).price)}</span>`)}</tr>
      <tr><th scope="row"></th>${cell((c) => `<button type="button" class="btn btn-line btn-sm" data-pick="${c.id}">${onPickLabel}</button>`)}</tr>
    </tbody></table></div>`;
}
