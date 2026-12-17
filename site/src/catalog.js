// Модельный ряд и состав матраса. Модели — по карточкам производства (как в калькуляторе для сотрудников).
// Состав стороны записан «снаружи внутрь»: k — кокос, p — поролон (ППУ), m — мемори, l — латекс.
// Любую модель можно изменить: высоту, жёсткость каждой стороны, мемори и латекс, ткань.
import { construct, minHeight, sideOf, parseSide, LIM, FIRM, SPR, CATS } from './engine.js';

export { LIM, FIRM, SPR, CATS, sideOf, parseSide };

export const MATERIALS = {
  coir: { name: 'Кокосовая койра', short: 'Кокос', color: '#8A5A33', text: 'Волокно кокосового ореха, 1 см. Задаёт жёсткость: чем больше слоёв, тем твёрже сторона. Хорошо проветривается.' },
  foam: { name: 'Поролон (ППУ)', short: 'ППУ', color: '#EBD9A3', text: 'Пенополиуретан. Добирает высоту матраса и отвечает за мягкость.' },
  memory: { name: 'Мемори', short: 'Мемори', color: '#EEF0F3', text: 'Пена с памятью формы, 3 см. Медленно принимает форму тела и так же медленно возвращается — «обнимает» и снимает давление с плеч и бёдер.' },
  latex: { name: 'Латекс', short: 'Латекс', color: '#E9D49B', text: 'Натуральный латекс, 2 см. Упругий, немного «резиновый» на ощупь: сразу пружинит обратно, хорошо проветривается и долго служит.' },
  felt: { name: 'Термовойлок', short: 'Войлок', color: '#9A9AA0', text: 'Плотный слой над пружинами. Не даёт пружинам продавливать мягкие слои.' },
  springs: { name: 'Пружинный блок', short: 'Пружины', color: '#B8BEC7', text: 'Стальные пружины в ППУ-каркасе. Высота блока подбирается по высоте матраса.' },
  cover: { name: 'Стёганый чехол', short: 'Чехол', color: '#2E3A6B', text: 'Ткань, простёганная с тонким слоем ППУ. Ткань, узор и цвет выбираете вы.' },
};
const TYPE = { k: 'coir', p: 'foam', m: 'memory', l: 'latex', f: 'felt', s: 'springs' };

export const BASES = [
  { id: 'spr', name: 'Пружинный', note: 'Высота 14–40 см, держит любой вес', icon: 'spr' },
  { id: 'ppu', name: 'Беспружинный', note: 'Цельный ППУ 8–40 см, бесшумный', icon: 'ppu' },
  { id: 'top', name: 'Топпер', note: '2–10 см поверх матраса или дивана', icon: 'top' },
];

// a — верхняя сторона, b — нижняя. kg — нагрузка на спальное место, life — срок службы, лет.
export const PRESETS = [
  { id: 'comfort', base: 'spr', name: 'Комфорт', a: '', b: '', H: 18, kg: '80–100', life: '3–5', note: 'Пружины и поролон, самый доступный' },
  { id: 'standart', base: 'spr', name: 'Стандарт', a: 'p', b: 'p', H: 20, kg: '80–100', life: '3–5', note: 'Мягкий поролон с двух сторон' },
  { id: 'zimaleto', base: 'spr', name: 'Зима-лето', a: 'k', b: 'p', H: 20, kg: '100–120', life: '3–5', note: 'Кокос с одной стороны, поролон с другой' },
  { id: 'zimalat', base: 'spr', name: 'Зима-лето Латекс', a: 'k', b: 'l', H: 20, kg: '100–120', life: '5–7', note: 'Кокос с одной стороны, латекс с другой' },
  { id: 'zimamem', base: 'spr', name: 'Зима-лето Мемори', a: 'm', b: 'k', H: 22, kg: '100–120', life: '5–7', note: 'Мемори с одной стороны, кокос с другой' },
  { id: 'elit', base: 'spr', name: 'Элит', a: 'pk', b: 'pk', H: 23, kg: '120–140', life: '5–7', note: 'Кокос и поролон с двух сторон' },
  { id: 'elitlat', base: 'spr', name: 'Элит Латекс', a: 'lk', b: 'lk', H: 23, kg: '120–140', life: '5–7', note: 'Кокос и латекс с двух сторон' },
  { id: 'terapia', base: 'spr', name: 'Терапия', a: 'k', b: 'k', H: 20, kg: '120–140', life: '5–7', note: 'Кокос с двух сторон, ровный и жёсткий' },
  { id: 'terapia2', base: 'spr', name: 'Терапия New II', a: 'kk', b: 'kk', H: 22, kg: '120–140', life: '5–7', note: 'Два слоя кокоса с каждой стороны' },
  { id: 'mix', base: 'ppu', name: 'Микс', a: '', b: '', H: 20, kg: '80–100', life: '3–5', note: 'Цельный поролон, без пружин' },
  { id: 'mixcoco', base: 'ppu', name: 'Микс Кокос', a: 'k', b: '', H: 20, kg: '80–100', life: '3–5', note: 'Поролон и кокос с одной стороны' },
  { id: 'ppuk2', base: 'ppu', name: 'Микс Кокос Дуо', a: 'k', b: 'k', H: 20, kg: '100–120', life: '5–7', note: 'Поролон и кокос с двух сторон' },
  { id: 'snickers', base: 'ppu', name: 'Сникерс', a: 'kpk', b: 'kpk', H: 21, kg: '100–120', life: '5–7', note: 'Слои кокоса и поролона, как в батончике' },
  { id: 'ppuh', base: 'ppu', name: 'Микс Жёсткий', a: 'k', b: 'k', H: 20, firmFoam: true, kg: '120–140', life: '5–7', note: 'Поролон повышенной жёсткости и кокос' },
  { id: 'tppu', base: 'top', name: 'Топпер ППУ', a: '', b: '', H: 5, note: 'Мягкость для жёсткого дивана' },
  { id: 'tkok', base: 'top', name: 'Топпер Кокос', a: 'k', b: '', H: 5, note: 'Выровняет продавленный диван' },
  { id: 'tmem', base: 'top', name: 'Топпер Мемори', a: 'mk', b: '', H: 8, note: 'Мемори и кокос, «обнимает» тело' },
  { id: 'tlat', base: 'top', name: 'Топпер Латекс', a: 'lk', b: '', H: 5, note: 'Латекс и кокос, упругий' },
];
export const presetById = (id) => PRESETS.find((p) => p.id === id);
export const presetsOf = (base) => PRESETS.filter((p) => p.base === base);

export const DEFAULT_CONFIG = {
  base: 'spr',
  model: 'elit',
  height: 23,
  a: null, // состав сторон; null — как у модели
  b: null,
  same: true, // стороны одинаковые
  firmFoam: null, // поролон повышенной жёсткости; null — как у модели
  w: 160,
  l: 200,
  fabric: 'jac',
  pattern: 'ornament',
  color: 'pearl',
  piping: 'gold',
  zipper: false,
  handles: true,
  embroidery: '',
  flipped: false,
  city: 'astana',
  qty: 1,
  term: 12,
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Приводит конфигурацию в допустимое состояние после любого изменения
export function normalize(cfg) {
  const c = { ...DEFAULT_CONFIG, ...cfg };
  if (!CATS[c.base]) c.base = 'spr';
  let p = presetById(c.model);
  if (!p || p.base !== c.base) { p = presetsOf(c.base)[0]; c.model = p.id; c.a = null; c.b = null; c.height = p.H; c.firmFoam = !!p.firmFoam; }
  if (c.a == null) c.a = p.a;
  if (c.b == null) c.b = p.b;
  c.a = String(c.a).replace(/[^kpml]/g, '');
  c.b = c.base === 'top' ? '' : String(c.b).replace(/[^kpml]/g, '');
  c.firmFoam = c.base === 'spr' ? false : c.firmFoam == null ? !!p.firmFoam : !!c.firmFoam;
  c.same = c.base !== 'top' && c.a === c.b;
  c.w = clamp(Math.round(+c.w) || 160, LIM.W[0], LIM.W[1]);
  c.l = clamp(Math.round(+c.l) || 200, LIM.L[0], LIM.L[1]);
  const lo = minHeight(c.base, c.a, c.b);
  c.height = clamp(Math.round(+c.height) || p.H, lo, LIM.H[c.base][1]);
  c.qty = clamp(+c.qty || 1, 1, 50);
  c.embroidery = String(c.embroidery || '').slice(0, 14);
  if (c.base === 'top') { c.zipper = false; c.handles = false; }
  if (!['syn', 'jac', 'vis'].includes(c.fabric)) c.fabric = 'jac';
  return c;
}

export function heightRange(cfg) {
  const c = normalize(cfg);
  return { min: minHeight(c.base, c.a, c.b), max: LIM.H[c.base][1] };
}

// Жёсткость стороны по шкале 1–10 и её название по количеству кокоса
function sideFirm(base, s, firmFoam) {
  const x = parseSide(s);
  let n = (base === 'top' ? 3 : 4) + x.k * 2 + (firmFoam ? 1.5 : 0) - (x.p ? 1 : 0) - (x.m ? 1.5 : 0) - (x.l ? 0.5 : 0);
  return clamp(Math.round(n), 1, 10);
}
export const firmName = (s) => FIRM[Math.min(3, parseSide(s).k)];

// Всё, что нужно 3D-сцене, калькулятору и страницам о выбранном варианте
export function resolve(cfg) {
  const c = normalize(cfg);
  const p = presetById(c.model);
  const k = construct({ cat: c.base, W: c.w, L: c.l, H: c.height, top: c.a, bot: c.b, fab: c.fabric, firmFoam: c.firmFoam });
  const layers = (k.down || []).slice().reverse().map(([t, cm]) => ({ type: TYPE[t], cm: Math.round(cm * 10) / 10, ...(t === 'p' && c.firmFoam ? { density: 30 } : {}) }));
  const firm = [sideFirm(c.base, c.a, c.firmFoam), c.base === 'top' ? sideFirm(c.base, c.a, c.firmFoam) : sideFirm(c.base, c.b, c.firmFoam)];
  const custom = c.a !== p.a || c.b !== p.b || c.firmFoam !== !!p.firmFoam;
  const title = custom ? `${p.name} (свой состав)` : p.name;
  const sub = `${CATS[c.base]}, ${c.height} см`;
  return {
    cfg: c, preset: p, layers, firm, firmNames: [firmName(c.a), firmName(c.b)], twoSided: c.base !== 'top' && c.a !== c.b,
    height: c.height, spring: k.spring, foam: k.foam, warn: k.warn || [], err: k.err, price: k.price, title, sub, custom, exact: true,
  };
}

export function firmnessLabel(n) {
  if (n <= 3) return 'мягкая';
  if (n <= 4) return 'средне-мягкая';
  if (n <= 5) return 'средняя';
  if (n <= 6) return 'выше средней';
  if (n <= 7) return 'жёсткая';
  return 'очень жёсткая';
}

// Состав словами: «кокос 1 · ППУ 5 · пружины 14 …» сверху вниз
export const composition = (r) => [...r.layers].reverse().map((l) => `${MATERIALS[l.type].short} ${l.type === 'springs' ? r.spring : l.cm}`).join(' · ');

// Конфигурация ⇄ короткая строка для ссылки «поделиться»
const KEYS = ['base', 'model', 'height', 'a', 'b', 'firmFoam', 'w', 'l', 'fabric', 'pattern', 'color', 'piping', 'zipper', 'handles', 'embroidery', 'city', 'qty', 'term'];
export function encodeConfig(c) {
  const p = new URLSearchParams();
  const pr = presetById(c.model);
  for (const k of KEYS) {
    const v = c[k];
    if (v == null) continue;
    if ((k === 'a' || k === 'b') && pr && v === pr[k]) continue;
    if (k === 'firmFoam' && pr && v === !!pr.firmFoam) continue;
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
    const d = DEFAULT_CONFIG[k];
    c[k] = typeof d === 'boolean' || k === 'firmFoam' ? v === '1' : typeof d === 'number' ? Number(v) : v;
  }
  return c;
}
