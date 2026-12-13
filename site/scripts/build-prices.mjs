// Собирает из data/costs.json (цены сырья из калькулятора, коммерческая тайна) и data/pricing.json
// розничные цены единиц для сайта: src/data/shop.json (вшивается в сборку) и public/data/shop.json
// (его сайт подгружает при открытии и его же правит админка). Себестоимость в браузер не попадает:
// каждая цена уже умножена на наценку.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const out = [new URL('src/data/shop.json', root), new URL('public/data/shop.json', root)];
if (!existsSync(new URL('data/costs.json', root)) || !existsSync(new URL('data/pricing.json', root))) {
  console.log('Нет data/costs.json или data/pricing.json — используем готовый src/data/shop.json');
  mkdirSync(new URL('public/data/', root), { recursive: true });
  writeFileSync(out[1], readFileSync(out[0]));
  process.exit(0);
}
const costs = JSON.parse(readFileSync(new URL('data/costs.json', root)));
const rules = JSON.parse(readFileSync(new URL('data/pricing.json', root)));
const raw = Object.fromEntries(costs.raw.map((r) => [r.id, r.price]));
Object.assign(raw, rules.extra);

// единица сайта ← позиция сырья
const MAP = {
  spring12: 'X_S12', spring14: 'B11', spring17: 'B12', felt: 'B13', frame: 'B31', coco: 'B1',
  foam: 'X_PPU', foamHard: 'X_PPUH', memory: 'X_MEM', latex: 'X_LAT',
  fabSyn: 'X_FS', fabJac: 'B5', fabVis: 'X_FV', band: 'B8', piping: 'B14', glue: 'B32', elastic: 'B4', pack: 'B3',
  workMat: 'B18', workTop: 'B15', prodMat: 'B19', prodTop: 'B16',
};
const units = {};
for (const [k, id] of Object.entries(MAP)) {
  if (!(id in raw)) throw new Error(`Нет цены сырья ${id} для ${k}`);
  units[k] = Math.round(raw[id] * rules.factor);
}
const prev = existsSync(out[0]) ? JSON.parse(readFileSync(out[0])) : {};
const shop = { ...prev, units, cat: rules.cat, roundTo: rules.roundTo, endWith: rules.endWith };
const json = JSON.stringify(shop, null, 1);
mkdirSync(new URL('public/data/', root), { recursive: true });
for (const f of out) writeFileSync(f, json);
console.log('shop.json: розничные цены единиц обновлены');
