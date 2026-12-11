// Достаёт себестоимость всех моделей из файла прайс-калькулятора (PWA, index.html)
// и сохраняет в data/costs.json. Запуск: npm run import -- ../calculator/index.html
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2];
if (!src) { console.error('Укажите путь к index.html калькулятора'); process.exit(1); }
const html = readFileSync(src, 'utf8');
const start = html.indexOf('const DATA=') + 'const DATA='.length;
if (start < 11) { console.error('В файле не найден блок DATA калькулятора'); process.exit(1); }
// JSON идёт до первой точки с запятой после сбалансированных скобок
let depth = 0, end = start;
for (let i = start; i < html.length; i++) {
  const c = html[i];
  if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } continue; }
  if (c === '{') depth++;
  if (c === '}' && --depth === 0) { end = i + 1; break; }
}
const data = JSON.parse(html.slice(start, end));
const raw = Object.fromEntries(data.raw.map((r) => [r.id, r.price]));
const groups = {};
for (const v of data.variants) {
  const cost = v.comps.reduce((s, c) => s + c.c + Object.entries(c.t).reduce((a, [id, k]) => a + k * raw[id], 0), 0);
  (groups[v.group] ||= { cat: v.cat, sizes: {} }).sizes[v.size.replace('*', 'x')] = Math.round(cost);
}
// raw + variants — рецепты (расход материалов по размерам): по ним сайт считает любой размер и высоту
writeFileSync(new URL('../data/costs.json', import.meta.url), JSON.stringify({ source: 'Прайс-калькулятор матрасов (PWA), себестоимость в тенге', groups, raw: data.raw, variants: data.variants }, null, 1));
console.log(`data/costs.json: ${Object.keys(groups).length} моделей`);
