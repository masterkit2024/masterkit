// Конструктор матраса: состав и розничная цена любого размера, высоты и состава.
// Логика — как в калькуляторе для сотрудников:
//   • высота = ткань с двух сторон + кокос + мемори + латекс + пружина; всё остальное добирает поролон (ППУ);
//   • пружина подбирается по высоте: до 15 см — 12 см, 16–23 см — 14 см, выше — 17 см;
//   • жёсткость стороны задаёт кокос: без кокоса — низкая, 1 слой — средняя, 2 — выше средней, 3 — жёсткая;
//   • мемори (3 см) и латекс (2 см) — премиальные слои под тканью, с одной или с двух сторон.
// Цены единиц в src/data/shop.json уже розничные (себестоимость в браузер не попадает).
// При открытии сайт подгружает свежий data/shop.json — его правит админка (admin.html).
import BUNDLED from './data/shop.json' with { type: 'json' };

export const SHOP = structuredClone(BUNDLED);

// Свежие цены из data/shop.json рядом с сайтом. Если файла нет или он не успел загрузиться — цены из сборки.
export const shopReady = (async () => {
  if (typeof fetch === 'undefined' || typeof location === 'undefined' || location.protocol === 'file:') return;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 1800);
    const res = await fetch(new URL('../data/shop.json', import.meta.url), { cache: 'no-cache', signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return;
    const j = await res.json();
    if (j && j.units) applyShop(j);
  } catch { /* остаются цены из сборки */ }
})();

export function applyShop(j) {
  for (const k of ['units', 'cat', 'th', 'roundTo', 'endWith', 'updated']) if (j[k] !== undefined) SHOP[k] = structuredClone(j[k]);
}

export const CATS = { spr: 'Пружинный', ppu: 'Беспружинный', top: 'Топпер' };
export const LIM = {
  W: [40, 250], Wn: [80, 200], L: [70, 250], Ln: [186, 200],
  H: { spr: [14, 40], ppu: [8, 40], top: [2, 10] },
  Hn: { spr: [16, 30], ppu: [10, 30], top: [3, 10] },
};
export const SPR = {
  12: { unit: 'spring12', rng: [14, 18], note: 'для невысоких матрасов 14–15 см' },
  14: { unit: 'spring14', rng: [16, 23], note: 'самая ходовая, для матрасов 16–23 см' },
  17: { unit: 'spring17', rng: [18, 30], max: 40, note: 'для матрасов 24–40 см' },
};
export const FIRM = ['Низкая', 'Средняя', 'Выше средней', 'Жёсткая'];
export const autoSpring = (H) => (H < 16 ? 12 : H <= 23 ? 14 : 17);

const r1 = (x) => Math.round(x * 10) / 10;
const cnt = (a, t) => a.filter((x) => x === t).length;
const FAB_UNIT = { syn: 'fabSyn', jac: 'fabJac', vis: 'fabVis' };

// Сторона из настроек: кокос 0–3, мемори, латекс, поролон под тканью. Запись «снаружи внутрь».
export function sideOf(o) {
  const a = [];
  if (o.l) a.push('l');
  if (o.m) a.push('m');
  if (o.p) a.push('p');
  for (let i = 0; i < (o.k || 0); i++) a.push('k');
  return a.join('');
}
export const parseSide = (s = '') => ({ k: cnt([...s], 'k'), m: s.includes('m'), l: s.includes('l'), p: s.includes('p') });

// o: { cat, W, L, H, top:'pk', bot:'pk', fab, firmFoam } → состав и цена
export function construct(o, shop = SHOP) {
  const th = shop.th, u = shop.units;
  const cat = o.cat, W = +o.W, L = +o.L, H = +o.H;
  const warn = [];
  let top = [...(o.top || '')], bot = cat === 'top' ? [] : [...(o.bot || '')];
  let err = '';
  if (!(W >= LIM.W[0] && W <= LIM.W[1])) err = `Ширина: от ${LIM.W[0]} до ${LIM.W[1]} см`;
  else if (!(L >= LIM.L[0] && L <= LIM.L[1])) err = `Длина: от ${LIM.L[0]} до ${LIM.L[1]} см`;
  else if (!(H >= LIM.H[cat][0] && H <= LIM.H[cat][1])) err = `Высота: от ${LIM.H[cat][0]} до ${LIM.H[cat][1]} см`;
  if (err) return { err };
  if (W > LIM.Wn[1] || L > LIM.Ln[1]) warn.push('Больше 200 см — под заказ. Обычно делаем до 200×200 см.');
  if (W > L) warn.push('Ширина больше длины — возможно, значения перепутаны местами.');
  else if (W < LIM.Wn[0] || L < LIM.Ln[0]) warn.push('Детский или нестандартный размер — проверьте ширину и длину.');
  if (H > LIM.Hn[cat][1]) warn.push(cat === 'spr' ? 'Выше 30 см — для глубоких кроватей. Оптимально 20–25 см.' : `Выше обычного (обычно до ${LIM.Hn[cat][1]} см).`);

  const S = cat === 'spr' ? autoSpring(H) : 0;
  const all = top.concat(bot), nk = cnt(all, 'k'), nm = cnt(all, 'm'), nl = cnt(all, 'l');
  const fixed = 2 * th.fab + nk * th.coco + nm * th.mem + nl * th.lat + S;
  let foam = r1(H - fixed);
  if (foam < -0.05) return { err: `Слои занимают ${r1(fixed)} см — увеличьте высоту или уберите слой`, min: Math.ceil(fixed) };
  foam = Math.max(0, foam);
  // поролон — в слоты «p» модели; у пружинных без слотов — по обе стороны пружины, у беспружинных — в середину
  const core = cat !== 'spr';
  let slots = cnt(all, 'p') + (core ? 1 : 0);
  if (!slots && foam > 0.05) { top.push('p'); if (bot.length || cat === 'spr') bot.push('p'); slots = cnt(top.concat(bot), 'p'); }
  const slot = slots ? foam / slots : 0;
  const thk = (t) => (t === 'k' ? th.coco : t === 'm' ? th.mem : t === 'l' ? th.lat : slot);

  const area = (W / 100) * (L / 100), per = (2 * (W + L)) / 100, kL = L / 200;
  let sum = 0;
  if (cat === 'spr') {
    sum += ((W - 16) / 100) * kL * u[SPR[S].unit];
    sum += ((2 * W) / 100) * kL * u.felt;
    sum += Math.max(3, Math.round(per / 1.85)) * u.frame;
  }
  sum += (nk * area) / 3.2 * u.coco;
  sum += (foam / 100) * area * (o.firmFoam ? u.foamHard : u.foam);
  sum += ((nm * th.mem) / 100) * area * u.memory;
  sum += ((nl * th.lat) / 100) * area * u.latex;
  sum += ((2 * (W + 5)) / 100) * kL * u[FAB_UNIT[o.fab] || 'fabJac'];
  sum += (per + 0.2) * u.band * Math.max(1, H / 25);
  const tp = cat === 'top';
  sum += u.piping + u.glue * (tp ? 0.5 : 1.5) + (tp ? u.elastic : 0) + u.pack * (tp ? 0.5 : 1);
  sum += tp ? u.workTop + u.prodTop : u.workMat + u.prodMat;
  const price = roundRetail(sum * (shop.cat[cat] || 1), shop);

  // слои сверху вниз (для списка) и снизу вверх (для 3D)
  const down = [];
  top.forEach((t) => down.push([t, thk(t)]));
  if (cat === 'spr') down.push(['f', 0.8], ['s', S - 1], ['f', 0.8]);
  else if (core && slot > 0.05) down.push(['p', slot]);
  [...bot].reverse().forEach((t) => down.push([t, thk(t)]));
  const layers = down.filter((x) => x[0] === 'f' || x[0] === 's' || x[1] > 0.05);
  return { price, warn, foam, spring: S || null, down: layers, fixed, top: top.join(''), bot: bot.join('') };
}

export function roundRetail(n, shop = SHOP) {
  const step = shop.roundTo || 100;
  const r = Math.ceil(n / step) * step;
  return shop.endWith ? r - (step - shop.endWith) : r;
}

// Наименьшая высота, при которой слои помещаются
export function minHeight(cat, top = '', bot = '', shop = SHOP) {
  const th = shop.th;
  const all = [...top, ...(cat === 'top' ? '' : bot)];
  const base = 2 * th.fab + cnt(all, 'k') * th.coco + cnt(all, 'm') * th.mem + cnt(all, 'l') * th.lat;
  let h = Math.max(LIM.H[cat][0], Math.ceil(base));
  if (cat === 'spr') while (h < LIM.H.spr[1] && base + autoSpring(h) > h) h++;
  return h;
}

// страницы ждут свежие цены (не дольше 1,8 с), чтобы не мигали старые
if (typeof window !== "undefined") await shopReady;
