import { SPRING_MODELS, PPU_MATRIX, TOPPERS, DEFAULT_CONFIG, resolve, MATERIALS } from './catalog.js';
import { basePrice, fmt } from './pricing.js';
import { esc, stackSVG, firmMeter } from './ui.js';

// Все варианты, которые можно сравнить
export function allVariants() {
  const list = [];
  for (const m of SPRING_MODELS) for (const h of Object.keys(m.heights)) list.push({ id: `spr-${m.id}-${h}`, patch: { base: 'spr', model: m.id, height: +h } });
  for (const [h, row] of Object.entries(PPU_MATRIX)) for (const c of Object.keys(row)) list.push({ id: `ppu-${h}-${c}`, patch: { base: 'ppu', height: +h, coir: +c } });
  for (const t of TOPPERS) list.push({ id: `top-${t.id}`, patch: { base: 'top', topper: t.id } });
  return list.map((v) => {
    const r = resolve({ ...DEFAULT_CONFIG, ...v.patch });
    return { ...v, r, label: `${r.title}, ${r.height} см` };
  });
}

export function idOf(cfg) {
  if (cfg.base === 'spr') return `spr-${cfg.model}-${cfg.height}`;
  if (cfg.base === 'ppu') return `ppu-${cfg.height}-${cfg.coir}`;
  return `top-${cfg.topper}`;
}

const composition = (r) => [...r.layers].reverse().map((l) => `${MATERIALS[l.type].short} ${l.cm}`).join(' · ') || 'только стёганый чехол';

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
      <tr><th scope="row">Цена ${w}×200</th>${cell((c) => `<span class="cmp-price">${fmt(basePrice(c.r.group, w, 200).price)}</span>`)}</tr>
      <tr><th scope="row"></th>${cell((c) => `<button type="button" class="btn btn-line btn-sm" data-pick="${c.id}">${onPickLabel}</button>`)}</tr>
    </tbody></table></div>`;
}
