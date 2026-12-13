// Карточки моделей: цена за 160×200 и жёсткость считаются из каталога
import { $, $$ } from '../layout.js';
import { DEFAULT_CONFIG, resolve, firmnessLabel } from '../../catalog.js';
import { fmt } from '../../pricing.js';
import { modelBySlug } from '../../models.js';
import { addToCart } from '../../cart.js';
import { toast } from '../../ui.js';

// «В корзину» на карточке: модель в стандартном составе, 160×200
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  const m = b && modelBySlug(b.dataset.add);
  if (!m) return;
  addToCart({ ...DEFAULT_CONFIG, ...m.patch, ...m.look, w: 160, l: 200 });
  toast(`${m.name} 160×200 — в корзине`);
  b.textContent = 'В корзине ✓';
});

export function modelInfo(m) {
  const r = resolve({ ...DEFAULT_CONFIG, ...m.patch, fabric: m.look.fabric, w: 160, l: 200 });
  const firm = Math.max(r.firm[0], r.firm[1]);
  return { r, from: r.price, firm, firmGroup: firm <= 4 ? 'soft' : firm <= 7 ? 'mid' : 'hard' };
}

export function fillCards(root = document) {
  for (const card of $$('.mcard', root)) {
    const m = modelBySlug(card.dataset.slug);
    if (!m) continue;
    const info = modelInfo(m);
    card.dataset.price = info.from;
    card.dataset.firm = info.firmGroup;
    $('[data-price]', card).innerHTML = `${fmt(info.from)} <small>за 160×200</small>`;
    $('[data-firm]', card).textContent = info.r.twoSided ? ' · две стороны' : ` · жёсткость ${info.r.firmNames[0].toLowerCase()}`;
    const img = $('img', card);
    const done = () => img.classList.add('in');
    if (img.complete) done(); else img.addEventListener('load', done, { once: true });
  }
}
