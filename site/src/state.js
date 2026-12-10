import { FABRICS, COLORS, PIPING } from './config.js';
import { DEFAULT_CONFIG, resolve } from './catalog.js';

// Конфигурация покупателя → состояние 3D-модели матраса
export function mattressState(patch, extra = {}) {
  const r = resolve({ ...DEFAULT_CONFIG, ...patch });
  const c = r.cfg;
  const fabric = FABRICS.find((f) => f.id === c.fabric) || FABRICS[0];
  return {
    r,
    state: {
      w: c.w, l: c.l, h: r.height, layers: r.layers,
      color: (COLORS.find((x) => x.id === c.color) || COLORS[0]).hex,
      piping: (PIPING.find((x) => x.id === c.piping) || PIPING[0]).hex,
      fabric: { sheen: fabric.sheen, rough: fabric.rough },
      pattern: c.pattern, zipper: !!c.zipper, handles: !!c.handles && c.base !== 'top',
      embroidery: '', cut: false, flipped: false,
      ...extra,
    },
  };
}
