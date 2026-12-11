// Карточки моделей: цена за 160×200 и жёсткость считаются из каталога
import { $, $$ } from '../layout.js';
import { DEFAULT_CONFIG, resolve, firmnessLabel } from '../../catalog.js';
import { basePrice, fmt } from '../../pricing.js';
import { modelBySlug } from '../../models.js';

export function modelInfo(m) {
  const rs = m.heights.map((h) => resolve({ ...DEFAULT_CONFIG, ...m.patch, height: h, w: 160, l: 200 }));
  const prices = rs.map((r) => basePrice(r, 160, 200).price);
  const firm = Math.round(rs.reduce((s, r) => s + (r.firm[0] + r.firm[1]) / 2, 0) / rs.length);
  return { rs, from: Math.min(...prices), firm, firmGroup: firm <= 4 ? 'soft' : firm <= 6 ? 'mid' : 'hard' };
}

export function fillCards(root = document) {
  for (const card of $$('.mcard', root)) {
    const m = modelBySlug(card.dataset.slug);
    if (!m) continue;
    const info = modelInfo(m);
    card.dataset.price = info.from;
    card.dataset.firm = info.firmGroup;
    $('[data-price]', card).innerHTML = `${m.heights.length > 1 ? 'от ' : ''}${fmt(info.from)} <small>за 160×200</small>`;
    $('[data-firm]', card).textContent = ` · ${firmnessLabel(info.firm)}`;
    const img = $('img', card);
    const done = () => img.classList.add('in');
    if (img.complete) done(); else img.addEventListener('load', done, { once: true });
  }
}
