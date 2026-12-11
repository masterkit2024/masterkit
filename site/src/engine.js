// Цена любого размера и высоты по рецептам прайс-калькулятора.
//
// Для каждой модели калькулятор знает расход материалов на ширины 80…200 при длине 200.
// Ширина: каждая статья (кокос, ППУ, пружина, ткань, работа…) берётся по рецепту, между
//   известными ширинами — пропорционально, за краями — продолжением крайнего отрезка.
// Длина: листовые материалы (кокос, ППУ) — по площади; боковая лента и боковина ППУ — по периметру;
//   пружина, войлок и жаккард режутся поперёк рулона и до 200 см длины не меняются.
// Высота: между высотами из прайса (например 20 и 30 см) — пропорционально;
//   выше или ниже — добавляется или убирается ППУ, лента бортика дорожает после 25 см.
import ENGINE from './data/engine.json';

const lerp = (a, b, t) => a + (b - a) * t;

function atWidth(widths, values, w) {
  if (widths.length === 1) return values[0] * (w / widths[0]);
  let i = widths.findIndex((x) => x >= w);
  if (i === -1) i = widths.length - 1;
  if (i === 0) i = 1;
  const [w0, w1] = [widths[i - 1], widths[i]];
  return Math.max(0, lerp(values[i - 1], values[i], (w - w0) / (w1 - w0)));
}

const bandFactor = (h) => (h <= 25 ? 1 : 1 + (h - 25) * 0.07);

function lengthFactor(kind, w, l) {
  switch (kind) {
    case 'area': return l / 200;
    case 'roll': return Math.max(1, l / 200);
    case 'spring': return Math.max(1, (l - 16) / 189);
    case 'band': return (2 * (w + l) + 20) / (2 * (w + 200) + 20);
    case 'strip': return (2 * l + 2 * (w - 16)) / (400 + 2 * (w - 16));
    default: return 1;
  }
}

// Розничная стоимость модели из прайса (группы) при размере w×l и высоте бортика h
export function groupRetail(group, w, l, h, h0 = h) {
  const g = ENGINE.groups[group];
  if (!g) throw new Error(`Нет рецепта для «${group}»`);
  let sum = 0;
  for (const c of g.comps) {
    let v = atWidth(g.widths, c.v, w) * lengthFactor(c.kind, w, l);
    if (c.kind === 'band') v *= bandFactor(h) / bandFactor(h0);
    sum += v;
  }
  return sum;
}

const foamCm = (group, w, l) => {
  const g = ENGINE.groups[group];
  return atWidth(g.widths, g.foamCm, w) * (l / 200);
};

// line: [{ h, group }] — высоты модели, для которых есть рецепт
export function lineRetail(line, h, w, l) {
  const pts = [...line].sort((a, b) => a.h - b.h);
  const hit = pts.find((p) => p.h === h);
  if (hit) return groupRetail(hit.group, w, l, h);
  const lo = pts.filter((p) => p.h < h).at(-1);
  const hi = pts.find((p) => p.h > h);
  if (lo && hi) return lerp(groupRetail(lo.group, w, l, lo.h), groupRetail(hi.group, w, l, hi.h), (h - lo.h) / (hi.h - lo.h));
  const base = lo || hi;
  return groupRetail(base.group, w, l, h, base.h) + foamCm(base.group, w, l) * (h - base.h);
}

export function roundRetail(n) {
  const step = ENGINE.roundTo || 100;
  const r = Math.ceil(n / step) * step;
  return ENGINE.endWith ? r - (step - ENGINE.endWith) : r;
}

export const hasRecipe = (group) => !!ENGINE.groups[group];
