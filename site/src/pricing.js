import PRICES from './data/prices.json';
import { SIZES, FABRICS, OPTIONS, DELIVERY, INSTALLMENT } from './config.js';
import { resolve } from './catalog.js';
import { lineRetail, roundRetail } from './engine.js';

const round100 = (n) => Math.round(n / 100) * 100;

export const fmt = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/ | /g, ' ')} ₸`;

// Цена модели: r — результат resolve() (любая высота) или название строки прайса.
// Считается по рецептам калькулятора (src/engine.js), для размеров из прайса совпадает с ним.
export function basePrice(r, w, l = SIZES.length) {
  const line = typeof r === 'string' ? [{ h: 20, group: r }] : r.line;
  const h = typeof r === 'string' ? 20 : r.height;
  const standard = SIZES.widths.includes(w) && l === SIZES.length;
  let p = lineRetail(line, h, w, l);
  if (!standard) p *= 1 + SIZES.customSurcharge;
  return { price: roundRetail(p), standard, exact: standard && (typeof r === 'string' || !!r.exact) };
}

export function minPrice(group) {
  return Math.min(...Object.values(PRICES[group]));
}

export function quote(cfg) {
  const r = resolve(cfg);
  const c = r.cfg;
  const area = (c.w / 100) * (c.l / 100);
  const lines = [];
  const b = basePrice(r, c.w, c.l);
  const base = b.price;
  lines.push({ id: 'base', label: `${r.title} · ${c.w}×${c.l} см`, note: b.standard || !SIZES.customSurcharge ? r.sub : `${r.sub}, нестандартный размер (+${Math.round(SIZES.customSurcharge * 100)}%)`, amount: base });

  const fabric = FABRICS.find((f) => f.id === c.fabric) || FABRICS[0];
  if (fabric.k) lines.push({ id: 'fabric', label: fabric.name, note: `+${Math.round(fabric.k * 100)}% к цене модели`, amount: round100(base * fabric.k) });

  for (const key of ['zipper', 'handles']) {
    const o = OPTIONS[key];
    if (c[key] && o.for.includes(c.base)) lines.push({ id: key, label: o.name, note: o.note, amount: round100(o.base + o.perM2 * area) });
  }
  if (c.embroidery.trim()) lines.push({ id: 'embroidery', label: `${OPTIONS.embroidery.name}: «${c.embroidery.trim()}»`, note: OPTIONS.embroidery.note, amount: OPTIONS.embroidery.base });

  const unit = lines.reduce((s, x) => s + x.amount, 0);
  const goods = unit * c.qty;
  const city = DELIVERY.find((d) => d.id === c.city) || DELIVERY[0];
  const delivery = city.price;
  const total = goods + (delivery || 0);
  const rate = INSTALLMENT.rate[c.term] ?? 0;
  const monthly = Math.ceil((total * (1 + rate)) / c.term / 10) * 10;
  return { r, lines, unit, qty: c.qty, goods, city, delivery, total, term: c.term, rate, monthly, area };
}
