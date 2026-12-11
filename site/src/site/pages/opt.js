// Оптом: заявка на партию уходит в WhatsApp, розничная сумма — для ориентира
import { $, initLayout } from '../layout.js';
import { BRAND } from '../../config.js';
import { DEFAULT_CONFIG, resolve } from '../../catalog.js';
import { basePrice, fmt } from '../../pricing.js';
import { MODELS } from '../../models.js';

initLayout();
const f = $('#opt-form');
f.model.innerHTML = MODELS.map((m) => `<option value="${m.slug}">${m.name}${m.heights.length > 1 ? `, ${m.heights.join('/')} см` : `, ${m.heights[0]} см`}</option>`).join('');
f.model.value = 'standard';

function calc() {
  const m = MODELS.find((x) => x.slug === f.model.value);
  const r = resolve({ ...DEFAULT_CONFIG, ...m.patch, w: +f.w.value, l: +f.l.value });
  const qty = Math.max(1, Math.round(+f.qty.value) || 1);
  const one = basePrice(r, r.cfg.w, r.cfg.l).price;
  $('#opt-price').textContent = fmt(one * qty);
  $('#opt-sub').textContent = `${qty} шт · ${m.name}, ${r.cfg.w}×${r.cfg.l}×${r.height} см · по рознице ${fmt(one)} за шт. Оптовую цену пришлёт менеджер.`;
  return { m, r, qty, one };
}
f.addEventListener('input', calc);
f.addEventListener('submit', (e) => {
  e.preventDefault();
  const { m, r, qty } = calc();
  const text = [
    'Здравствуйте! Заявка на оптовую партию.',
    `Компания: ${f.company.value}`,
    `Телефон: ${f.phone.value}`,
    `Тип бизнеса: ${f.type.value}`,
    `Модель: ${m.name}, ${r.cfg.w}×${r.cfg.l} см, высота ${r.height} см`,
    `Количество: ${qty} шт`,
    f.note.value && `Комментарий: ${f.note.value}`,
  ].filter(Boolean).join('\n');
  window.open(`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
calc();
