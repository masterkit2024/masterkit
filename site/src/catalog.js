// firm: [сторона А (верхняя), сторона Б (нижняя)], шкала 1–10.
// Модельный ряд. Каждая комбинация выбора указывает на строку прайс-калькулятора (group),
// а слои описывают реальный состав из калькулятора (снизу вверх, толщина в см).

export const MATERIALS = {
  coir: { name: 'Кокосовая койра', short: 'Кокос', color: '#8A5A33', text: 'Волокно кокосового ореха, проклеенное латексом. Жёсткое, упругое и хорошо проветривается — не даёт матрасу прогибаться.' },
  foam: { name: 'ППУ', short: 'ППУ', color: '#EBD9A3', text: 'Пенополиуретан. Принимает форму тела и распределяет нагрузку, отвечает за мягкость верхнего слоя.' },
  felt: { name: 'Термовойлок', short: 'Войлок', color: '#9A9AA0', text: 'Плотный нетканый слой над пружинами. Не даёт пружинам продавливать мягкие слои и защищает чехол.' },
  springs: { name: 'Пружинный блок', short: 'Пружины', color: '#B8BEC7', text: 'Стальные пружины в ППУ-боковине. Держат вес, возвращают форму и делают матрас «живым».' },
  cover: { name: 'Стёганый чехол', short: 'Чехол', color: '#2E3A6B', text: 'Жаккард, простёганный с тонким слоем ППУ. Рисунок, цвет ткани и кант выбираете вы.' },
};

const L = (type, cm, extra = {}) => ({ type, cm, ...extra });
const foam = (cm, density) => L('foam', cm, { density });

export const BASES = [
  { id: 'spr', name: 'Пружинный', note: 'Высота 20–30 см, держит любой вес', icon: 'spr' },
  { id: 'ppu', name: 'Беспружинный', note: 'Монолит ППУ 10–20 см, бесшумный', icon: 'ppu' },
  { id: 'top', name: 'Топпер', note: '2–8 см поверх матраса или дивана', icon: 'top' },
];

// Пружинные модели
export const SPRING_MODELS = [
  {
    id: 'standard', name: 'Стандарт', note: 'Сбалансированная средняя жёсткость',
    heights: {
      20: { group: 'Стандарт', layers: [L('felt', 1), L('springs', 14), L('felt', 1), foam(2, 20)], firm: [5, 6] },
      25: { group: 'Стандарт 25 см', layers: [foam(2, 20), L('felt', 1), L('springs', 14), L('felt', 1), foam(8, 20)], firm: [4, 5] },
      30: { group: 'Стандарт 30 см', layers: [foam(8, 20), L('felt', 1), L('springs', 14), L('felt', 1), foam(8, 20)], firm: [4, 4] },
    },
  },
  {
    id: 'zima', name: 'Зима-лето', note: 'Две стороны: кокос летом, ППУ зимой', twoSided: true,
    heights: {
      20: { group: 'Зима-лето', layers: [L('coir', 1.5), L('felt', 1), L('springs', 14), L('felt', 1), foam(2, 20)], firm: [5, 7] },
      25: { group: 'Зима-лето 25 см', layers: [L('coir', 1.5), L('felt', 1), L('springs', 14), L('felt', 1), foam(8, 20)], firm: [4, 7] },
    },
  },
  {
    id: 'therapy', name: 'Терапия', note: 'Кокос с двух сторон — жёсткий и ровный',
    heights: {
      20: { group: 'Терапия', layers: [L('coir', 1.5), L('felt', 1), L('springs', 14), L('felt', 1), L('coir', 1.5)], firm: [8, 8] },
    },
  },
  {
    id: 'elite', name: 'Элит', note: 'Кокос плюс мягкий слой ППУ сверху',
    heights: {
      20: { group: 'Элит', layers: [L('coir', 1.5), L('felt', 1), L('springs', 14), L('felt', 1), L('coir', 1.5), foam(2, 20)], firm: [6, 8] },
      30: { group: 'Элит 30 см', layers: [foam(8, 20), L('coir', 1.5), L('felt', 1), L('springs', 14), L('felt', 1), L('coir', 1.5), foam(8, 20)], firm: [6, 6] },
    },
  },
];

// Беспружинные: высота × кокос
export const PPU_MATRIX = {
  10: {
    0: { group: 'ППУ 10 см', layers: [foam(8, 20)], firm: [5, 5] },
    1: { group: 'ППУ 1 ст. кокос 10 см', layers: [foam(8, 20), L('coir', 1.5)], firm: [7, 5] },
  },
  20: {
    0: { group: 'ППУ 20 см', layers: [foam(15, 20), foam(2, 20)], firm: [5, 5] },
    1: { group: 'ППУ 1 ст. кокос 20 см', layers: [foam(15, 20), L('coir', 1.5), foam(2, 20)], firm: [6, 5] },
    2: { group: 'ППУ 2 ст. кокос 20 см', layers: [L('coir', 1.5), foam(15, 20), L('coir', 1.5), foam(2, 20)], firm: [6, 7] },
  },
};

export const TOPPERS = [
  { id: 'plain', title: 'Топпер-наматрасник', name: 'Без наполнителя', note: 'Стёганый наматрасник', height: 2, group: 'Топпер простой (без наполнителя)', layers: [], firm: [2, 2] },
  { id: 'foam5', title: 'Топпер ППУ 5', name: 'ППУ 5 см', note: 'Мягкость для жёсткого дивана', height: 5, group: 'Топпер 5 см ППУ', layers: [foam(3, 18)], firm: [3, 3] },
  { id: 'foam8', title: 'Топпер ППУ 8', name: 'ППУ 8 см', note: 'Обновит старый матрас', height: 8, group: 'Топпер 8 см ППУ', layers: [foam(1.5), foam(5, 18)], firm: [3, 3] },
  { id: 'coir5', title: 'Топпер Кокос 5', name: 'Кокос 5 см', note: 'Выровняет продавленный диван', height: 5, group: 'Топпер кокос 5 см', layers: [foam(3, 18), L('coir', 1.5)], firm: [6, 6] },
];

export const DEFAULT_CONFIG = {
  base: 'spr',
  model: 'elite',
  height: 20,
  coir: 1,
  topper: 'coir5',
  w: 160,
  l: 200,
  fabric: 'jacquard',
  pattern: 'ornament',
  color: 'indigo',
  piping: 'gold',
  zipper: false,
  handles: true,
  embroidery: '',
  flipped: false,
  city: 'almaty',
  qty: 1,
  term: 12,
};

// Высоты, для которых в прайсе есть точный рецепт (их показываем быстрыми кнопками)
export function heightsFor(cfg) {
  if (cfg.base === 'spr') return Object.keys(SPRING_MODELS.find((m) => m.id === cfg.model).heights).map(Number);
  if (cfg.base === 'ppu') return Object.keys(PPU_MATRIX).filter((h) => PPU_MATRIX[h][cfg.coir]).map(Number);
  return [];
}

export const MAX_H = 35;
export const coirOptions = () => [0, 1, 2];
const foamCm = (layers) => layers.filter((l) => l.type === 'foam').reduce((s, l) => s + l.cm, 0);

// Рецепты модели по высотам: [{ h, group, layers, firm }]
export function lineOf(cfg) {
  if (cfg.base === 'spr') {
    const m = SPRING_MODELS.find((x) => x.id === cfg.model);
    return Object.entries(m.heights).map(([h, v]) => ({ h: +h, ...v }));
  }
  if (cfg.base === 'ppu') return Object.entries(PPU_MATRIX).filter(([, row]) => row[cfg.coir]).map(([h, row]) => ({ h: +h, ...row[cfg.coir] }));
  return [];
}

// Любая высота: от самой низкой, которую можно собрать без ППУ-наполнителя, до 35 см
export function heightRange(cfg) {
  const line = lineOf(cfg);
  if (!line.length) return null;
  const min = Math.min(...line.map((v) => v.h - foamCm(v.layers)));
  return { min: Math.max(cfg.base === 'ppu' ? 8 : 18, Math.ceil(min)), max: MAX_H };
}

// Состав при произвольной высоте: берём ближайший рецепт снизу и меняем толщину ППУ
function layersAt(line, h) {
  const sorted = [...line].sort((a, b) => a.h - b.h);
  const base = sorted.filter((v) => v.h <= h).at(-1) || sorted[0];
  let d = h - base.h;
  const layers = base.layers.map((l) => ({ ...l }));
  if (d > 0) {
    const foams = layers.filter((l) => l.type === 'foam').sort((a, b) => b.cm - a.cm);
    if (foams.length) foams[0].cm += d; else layers.push(foam(d, 20));
  }
  while (d < 0) {
    const f = layers.filter((l) => l.type === 'foam').sort((a, b) => b.cm - a.cm)[0];
    if (!f) break;
    const take = Math.min(f.cm, -d);
    f.cm -= take; d += take;
    if (f.cm < 0.5) layers.splice(layers.indexOf(f), 1);
  }
  const near = sorted.reduce((a, b) => (Math.abs(b.h - h) < Math.abs(a.h - h) ? b : a));
  const hit = sorted.find((v) => v.h === h);
  return { layers, firm: near.firm, exact: !!hit, group: hit?.group ?? null };
}

// Приводит конфигурацию в допустимое состояние после любого изменения
export function normalize(cfg) {
  const c = { ...DEFAULT_CONFIG, ...cfg };
  if (!BASES.some((b) => b.id === c.base)) c.base = 'spr';
  if (c.base === 'spr') {
    if (!SPRING_MODELS.some((m) => m.id === c.model)) c.model = 'standard';
  } else if (c.base === 'ppu') {
    if (![0, 1, 2].includes(+c.coir)) c.coir = 1;
  } else if (!TOPPERS.some((t) => t.id === c.topper)) c.topper = 'coir5';
  c.coir = +c.coir;
  const range = heightRange(c);
  if (range) c.height = Math.max(range.min, Math.min(range.max, Math.round(+c.height) || 20));
  c.w = Math.max(60, Math.min(200, Math.round(+c.w) || 160));
  c.l = Math.max(160, Math.min(220, Math.round(+c.l) || 200));
  c.qty = Math.max(1, Math.min(20, +c.qty || 1));
  c.embroidery = String(c.embroidery || '').slice(0, 14);
  if (c.base === 'top') { c.zipper = false; c.handles = false; }
  return c;
}

// Всё, что нужно 3D-сцене и калькулятору о выбранном варианте
export function resolve(cfg) {
  const c = normalize(cfg);
  let v, title, sub;
  if (c.base === 'spr') {
    const m = SPRING_MODELS.find((x) => x.id === c.model);
    const line = lineOf(c);
    v = { ...layersAt(line, c.height), line, height: c.height, twoSided: !!m.twoSided };
    title = m.name; sub = `Пружинный, ${c.height} см`;
  } else if (c.base === 'ppu') {
    const line = lineOf(c);
    v = { ...layersAt(line, c.height), line, height: c.height };
    title = ['Монолит', 'Монолит Кокос', 'Монолит Кокос Дуо'][c.coir];
    sub = `Беспружинный, ${c.height} см`;
  } else {
    const t = TOPPERS.find((x) => x.id === c.topper);
    v = { ...t, line: [{ h: t.height, group: t.group }], exact: true };
    title = t.title; sub = `Топпер, ${t.height} см`;
  }
  return { cfg: c, ...v, title, sub };
}

export function firmnessLabel(n) {
  if (n <= 3) return 'мягкий';
  if (n <= 5) return 'средне-мягкий';
  if (n <= 6) return 'средний';
  if (n <= 7) return 'средне-жёсткий';
  return 'жёсткий';
}

// Конфигурация ⇄ короткая строка для ссылки «поделиться»
const KEYS = ['base', 'model', 'height', 'coir', 'topper', 'w', 'l', 'fabric', 'pattern', 'color', 'piping', 'zipper', 'handles', 'embroidery', 'city', 'qty', 'term'];
export function encodeConfig(c) {
  const p = new URLSearchParams();
  for (const k of KEYS) {
    const v = c[k];
    if (v === DEFAULT_CONFIG[k]) continue;
    p.set(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
  }
  return p.toString();
}
export function decodeConfig(str) {
  const p = new URLSearchParams(str);
  const c = {};
  for (const k of KEYS) {
    if (!p.has(k)) continue;
    const v = p.get(k);
    c[k] = typeof DEFAULT_CONFIG[k] === 'boolean' ? v === '1' : typeof DEFAULT_CONFIG[k] === 'number' ? Number(v) : v;
  }
  return c;
}
