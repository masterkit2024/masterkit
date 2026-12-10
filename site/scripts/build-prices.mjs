// Generates src/data/prices.json (retail prices only) from data/costs.json (cost prices).
// Cost prices never reach the browser bundle. Edit the coefficients below or in data/pricing.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const root = new URL('..', import.meta.url);
if (!existsSync(new URL('data/costs.json', root))) {
  console.log('data/costs.json нет — используем готовый src/data/prices.json');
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
const out = {};
for (const [group, g] of Object.entries(costs.groups)) {
  const k = rules.markupByGroup?.[group] ?? rules.markupByCategory[g.cat] ?? rules.markup;
  out[group] = {};
  for (const [size, cost] of Object.entries(g.sizes)) out[group][size] = roundRetail(cost * k);
}
writeFileSync(new URL('src/data/prices.json', root), JSON.stringify(out, null, 1));
console.log(`prices.json: ${Object.keys(out).length} groups`);
