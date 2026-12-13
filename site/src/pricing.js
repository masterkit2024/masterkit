import { SIZES, FABRICS, OPTIONS, DELIVERY, INSTALLMENT } from './config.js';
import { resolve, PRESETS, DEFAULT_CONFIG } from './catalog.js';

const round100 = (n) => Math.round(n / 100) * 100;

export const fmt = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/ | /g, ' ')} ₸`;

// Цена матраса из конструктора (src/engine.js) при размере w×l
export function basePrice(r, w = r.cfg.w, l = r.cfg.l) {
  const x = w === r.cfg.w && l === r.cfg.l ? r : resolve({ ...r.cfg, w, l });
  return { price: x.price, standard: SIZES.widths.includes(w) && l === SIZES.length, exact: true };
}

// Самая низкая цена модели (ширина 80 см)
export function minPrice(model) {
  const p = PRESETS.find((x) => x.id === model);
  return resolve({ ...DEFAULT_CONFIG, base: p.base, model: p.id, height: p.H, a: null, b: null, w: 80, l: 200 }).price;
}

export function quote(cfg) {
  const r = resolve(cfg);
  const c = r.cfg;
  const area = (c.w / 100) * (c.l / 100);
  const lines = [];
  const fabric = FABRICS.find((f) => f.id === c.fabric) || FABRICS[0];
  lines.push({ id: 'base', label: `${r.title} · ${c.w}×${c.l}×${c.height} см`, note: `${r.sub}, ткань ${fabric.name.toLowerCase()}`, amount: r.price });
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
