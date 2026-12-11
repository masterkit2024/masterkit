// Собирает из data/costs.json (себестоимость, рецепты из прайс-калькулятора) данные для браузера:
//   src/data/prices.json — розничные цены стандартных размеров (как раньше);
//   src/data/engine.json — розничная стоимость каждой статьи рецепта по ширинам.
// По engine.json сайт считает цену любого размера и высоты (см. src/engine.js).
// Наценка уже вшита в каждую статью, поэтому себестоимость и цены сырья в браузер не попадают.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const root = new URL('..', import.meta.url);
if (!existsSync(new URL('data/costs.json', root))) {
  console.log('data/costs.json нет — используем готовые src/data/prices.json и engine.json');
  process.exit(0);
}
const costs = JSON.parse(readFileSync(new URL('data/costs.json', root)));
const rulesFile = existsSync(new URL('data/pricing.json', root)) ? 'data/pricing.json' : 'data/pricing.example.json';
const rules = JSON.parse(readFileSync(new URL(rulesFile, root)));
const roundRetail = (n) => {
  const step = rules.roundTo || 100;
  const r = Math.ceil(n / step) * step;
  return rules.endWith ? r - (step - rules.endWith) : r; // e.g. 49 900
};
const markup = (group, cat) => rules.markupByGroup?.[group] ?? rules.markupByCategory[cat] ?? rules.markup;

const out = {};
for (const [group, g] of Object.entries(costs.groups)) {
  const k = markup(group, g.cat);
  out[group] = {};
  for (const [size, cost] of Object.entries(g.sizes)) out[group][size] = roundRetail(cost * k);
}
writeFileSync(new URL('src/data/prices.json', root), JSON.stringify(out, null, 1));
console.log(`prices.json: ${Object.keys(out).length} groups`);

if (!costs.raw || !costs.variants) {
  console.log('В data/costs.json нет рецептов — перезапустите npm run import, engine.json не обновлён');
  process.exit(0);
}

// Как статья меняется с длиной матраса (по ширине — интерполяция по рецептам калькулятора)
const AREA = new Set(['B1', 'B2', 'B23', 'B24', 'B25', 'B26', 'B27', 'B28', 'B29', 'B30']);
function kindOf(comp) {
  const ids = Object.keys(comp.t);
  if (/бок мата/i.test(comp.name) || ids.includes('B8')) return 'band';
  if (ids.includes('B31')) return 'strip';
  if (ids.includes('B11') || ids.includes('B12')) return 'spring';
  if (ids.includes('B13') || ids.includes('B5')) return 'roll';
  if (ids.some((id) => AREA.has(id))) return 'area';
  return 'fixed';
}
const rawPrice = Object.fromEntries(costs.raw.map((r) => [r.id, r.price]));
const compCost = (c) => c.c + Object.entries(c.t).reduce((a, [id, q]) => a + q * rawPrice[id], 0);

// 1 см ППУ (плотность 20) по ширине: лист 8 см 1,5×2 м и типовой расход листа на ширину
const FOAM_SHEET = { 80: 0.6, 90: 0.7, 120: 0.9, 140: 1.0, 160: 1.2, 180: 1.3, 200: 1.4 };
const foamPerCm = rawPrice.B30 / 8;

const engine = { roundTo: rules.roundTo || 100, endWith: rules.endWith || 0, groups: {} };
const byGroup = {};
for (const v of costs.variants) (byGroup[v.group] ||= []).push(v);
for (const [group, vs] of Object.entries(byGroup)) {
  const k = markup(group, vs[0].cat);
  vs.sort((a, b) => parseInt(a.size) - parseInt(b.size));
  const widths = vs.map((v) => parseInt(v.size));
  const comps = vs[0].comps.map((c, i) => ({
    kind: kindOf(c),
    v: vs.map((v) => Math.round(compCost(v.comps[i] || { c: 0, t: {} }) * k * 100) / 100),
  }));
  // проверка: рецепты всех размеров группы должны совпадать по составу статей
  for (const v of vs) if (v.comps.length !== vs[0].comps.length) console.warn(`! ${group} ${v.size}: другой состав статей`);
  engine.groups[group] = {
    cat: vs[0].cat, widths, comps,
    foamCm: widths.map((w) => Math.round(foamPerCm * (FOAM_SHEET[w] ?? w / 100 * 0.72) * k * 100) / 100),
  };
}
writeFileSync(new URL('src/data/engine.json', root), JSON.stringify(engine));
console.log(`engine.json: ${Object.keys(engine.groups).length} groups`);
