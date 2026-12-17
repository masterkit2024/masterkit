import { MATERIALS, firmnessLabel } from './catalog.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Мини-разрез матраса: слои в пропорции их толщины
export function stackSVG(layers, { w = 132, h = 58, cover = true, label = '' } = {}) {
  const total = layers.reduce((a, l) => a + l.cm, 0) + (cover ? 2 : 0) || 2;
  const k = h / Math.max(total, 8);
  const H = total * k;
  let y = h;
  let out = '';
  const rect = (cm, fill, extra = '') => {
    const hh = cm * k;
    y -= hh;
    return `<rect x="0" y="${y.toFixed(1)}" width="${w}" height="${hh.toFixed(1)}" fill="${fill}" ${extra}/>`;
  };
  if (cover) out += rect(1, 'var(--stack-cover, #2E3A6B)');
  for (const l of layers) {
    if (l.type === 'springs') {
      const hh = l.cm * k, top = y - hh;
      out += `<rect x="0" y="${top.toFixed(1)}" width="${w}" height="${hh.toFixed(1)}" fill="#e7ebf2"/>`;
      let path = '';
      for (let x = 8; x < w - 4; x += 11) {
        path += `M${x} ${(top + hh - 1).toFixed(1)}`;
        const n = 5;
        for (let i = 1; i <= n; i++) path += ` L${x + (i % 2 ? 4 : 0)} ${(top + hh - 1 - (i * (hh - 2)) / n).toFixed(1)}`;
      }
      out += `<path d="${path}" stroke="#8b93a1" stroke-width="1.2" fill="none"/>`;
      y = top;
    } else out += rect(l.cm, l.type === 'foam' && l.density === 30 ? '#d9c27e' : MATERIALS[l.type].color);
  }
  if (cover) out += rect(1, 'var(--stack-cover, #2E3A6B)');
  return `<svg class="stack" viewBox="0 ${(h - H).toFixed(1)} ${w} ${H.toFixed(1)}" width="${w}" height="${H.toFixed(1)}" role="img" aria-label="${esc(label || 'Состав слоёв')}" preserveAspectRatio="none">${out}</svg>`;
}

// Разрез матраса: полосы слоёв с понятными подписями (сверху вниз)
const LY_NAME = { coir: 'Кокос', foam: 'Поролон', memory: 'Мемори', latex: 'Латекс', felt: 'Войлок', springs: 'Пружины' };
export function layerCut(r, { labels = true } = {}) {
  const rows = [{ type: 'cover', cm: 1, name: 'Чехол' }];
  for (const l of [...r.layers].reverse()) {
    if (l.cm < 0.05) continue;
    rows.push({ type: l.type, cm: l.type === 'springs' ? (r.spring || l.cm) : l.cm, name: l.type === 'foam' && l.density ? 'Жёсткий поролон' : LY_NAME[l.type] });
  }
  if (r.cfg.base !== 'top') rows.push({ type: 'cover', cm: 1, name: 'Чехол' });
  const cm = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  return `<div class="lcut${labels ? '' : ' lcut-mini'}" role="img" aria-label="Слои сверху вниз: ${esc(rows.map((x) => `${x.name} ${cm(x.cm)} см`).join(', '))}">${rows.map((x) =>
    `<div class="lc-row" style="--cm:${x.cm}"><span class="lc-b ly-${x.type}${x.type === 'foam' && x.name !== 'Поролон' ? ' ly-hard' : ''}"></span>${labels ? `<span class="lc-t">${x.name}<small>${cm(x.cm)} см</small></span>` : ''}</div>`).join('')}</div>`;
}

export function firmMeter(n, caption) {
  return `<div class="firm" role="img" aria-label="${esc(caption)}: ${n} из 10, ${firmnessLabel(n)}">
    <span class="firm-cap">${esc(caption)}</span>
    <span class="firm-bar"><i style="--v:${n / 10}"></i></span>
    <span class="firm-val">${firmnessLabel(n)}</span>
  </div>`;
}

// Плавный пересчёт числа (цена «докручивается» как счётчик)
export function countTo(el, value, format, ms = 450) {
  const from = Number(el.dataset.v || 0);
  el.dataset.v = value;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === 0) { el.textContent = format(value); return; }
  const t0 = performance.now();
  cancelAnimationFrame(el._raf);
  const step = (t) => {
    const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    el.textContent = format(from + (value - from) * e);
    if (p < 1) el._raf = requestAnimationFrame(step);
  };
  el._raf = requestAnimationFrame(step);
}

export function toast(text) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}
