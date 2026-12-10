import PRICES from './data/prices.json';
import { SIZES, FABRICS, OPTIONS, DELIVERY, INSTALLMENT } from './config.js';
import { resolve } from './catalog.js';

const round100 = (n) => Math.round(n / 100) * 100;

export const fmt = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/ | /g, ' ')} ₸`;

// Цена модели при ширине w и длине 200: точное значение из прайса,
// иначе — линейно между соседними ширинами (или продление крайнего отрезка).
function priceAt200(group, w) {
  const table = PRICES[group];
  const pts = Object.entries(table)
    .map(([k, v]) => [parseInt(k, 10), v])
    .sort((a, b) => a[0] - b[0]);
  const hit = pts.find((p) => p[0] === w);
  if (hit) return { price: hit[1], exact: true };
  let a, b;
  if (w < pts[0][0]) [a, b] = [pts[0], pts[1]];
  else if (w > pts.at(-1)[0]) [a, b] = [pts.at(-2), pts.at(-1)];
  else for (let i = 0; i < pts.length - 1; i++) if (w > pts[i][0] && w < pts[i + 1][0]) [a, b] = [pts[i], pts[i + 1]];
  const t = (w - a[0]) / (b[0] - a[0]);
  return { price: a[1] + (b[1] - a[1]) * t, exact: false };
}

export function basePrice(group, w, l) {
  const { price, exact } = priceAt200(group, w);
  const standard = SIZES.widths.includes(w) && l === SIZES.length;
  let p = price * (l / SIZES.length);
  if (!standard) p *= 1 + SIZES.customSurcharge;
  return { price: round100(p), standard, exact };
}

export function minPrice(group) {
  return Math.min(...Object.values(PRICES[group]));
}

export function quote(cfg) {
  const r = resolve(cfg);
  const c = r.cfg;
  const area = (c.w / 100) * (c.l / 100);
  const lines = [];
  const b = basePrice(r.group, c.w, c.l);
  const base = b.price;
  lines.push({ id: 'base', label: `${r.title} · ${c.w}×${c.l} см`, note: b.standard ? r.sub : `${r.sub}, нестандартный размер (+${Math.round(SIZES.customSurcharge * 100)}%)`, amount: base });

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
