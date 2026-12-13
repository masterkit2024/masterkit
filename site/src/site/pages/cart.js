// Корзина: позиции, количество, итог и заказ в WhatsApp
import { $, initLayout, cfgLink } from '../layout.js';
import { BRAND, DELIVERY } from '../../config.js';
import { cartItems, setQty, removeItem, describe, clearCart } from '../../cart.js';
import { fmt } from '../../pricing.js';
import { esc, stackSVG, toast } from '../../ui.js';
import { modelOfPreset } from '../../models.js';

initLayout();
const list = $('#cart-list'), form = $('#cart-form');

function render() {
  const items = cartItems();
  $('#cart-side').hidden = !items.length;
  if (!items.length) {
    list.innerHTML = `<div class="cart-empty"><h2>В корзине пока пусто</h2><p>Выберите модель в магазине или соберите свой матрас в 3D.</p>
      <div class="hero-cta"><a class="btn btn-bordo" href="catalog.html">В магазин</a><a class="btn btn-line" href="configurator.html">Собрать в 3D</a></div></div>`;
    return;
  }
  list.innerHTML = items.map((it) => {
    const d = describe(it);
    const m = modelOfPreset(it.cfg.model);
    return `<article class="cart-item">
      <a class="cart-art" href="${cfgLink(it.cfg)}" aria-label="Открыть в конструкторе">${m ? `<img src="media/models/${m.slug}.jpg" alt="" width="240" height="170" loading="lazy" />` : stackSVG(d.r.layers, { w: 120, h: 50 })}</a>
      <div class="cart-info">
        <h3>${esc(d.title)}</h3>
        <p class="cart-sub">${esc(d.sub)}</p>
        <p class="cart-desc">${esc(d.text)}</p>
        <div class="cart-acts"><a class="link" href="${cfgLink(it.cfg)}">Изменить в 3D</a><button type="button" class="link" data-del="${esc(it.id)}">Удалить</button></div>
      </div>
      <div class="cart-qty">
        <span class="stepper"><button type="button" data-q="${esc(it.id)}" data-d="-1" aria-label="Меньше">−</button><output>${it.qty}</output><button type="button" data-q="${esc(it.id)}" data-d="1" aria-label="Больше">+</button></span>
        <b class="cart-price">${fmt(d.unit * it.qty)}</b>${it.qty > 1 ? `<small>${fmt(d.unit)} за шт</small>` : ''}
      </div>
    </article>`;
  }).join('') + '<button type="button" class="link cart-clear" data-clear>Очистить корзину</button>';
  sum();
}

function totals() {
  const items = cartItems();
  const goods = items.reduce((s, it) => s + describe(it).unit * it.qty, 0);
  const city = DELIVERY.find((d) => d.id === form.city.value) || DELIVERY[0];
  return { items, goods, city, total: goods + (city.price || 0), n: items.reduce((s, x) => s + x.qty, 0) };
}
function sum() {
  const t = totals();
  $('#cart-sum').innerHTML = `<li><span>Товары, ${t.n} шт</span><b>${fmt(t.goods)}</b></li>
    <li><span>Доставка: ${esc(t.city.name)}</span><b>${t.city.price === null ? 'по запросу' : t.city.price ? fmt(t.city.price) : 'бесплатно'}</b></li>
    <li class="cart-total"><span>Итого</span><b>${fmt(t.total)}</b></li>`;
}

list.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.q) { const it = cartItems().find((x) => x.id === b.dataset.q); setQty(it.id, it.qty + +b.dataset.d); }
  if (b.dataset.del) removeItem(b.dataset.del);
  if ('clear' in b.dataset && confirm('Очистить корзину?')) clearCart();
  render();
});
form.city.addEventListener('change', sum);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const t = totals();
  const lines = t.items.map((it, i) => { const d = describe(it); return `${i + 1}. ${d.title} — ${d.text}. ${it.qty} шт × ${fmt(d.unit)} = ${fmt(d.unit * it.qty)}`; });
  const text = [
    'Здравствуйте! Хочу оформить заказ с сайта:',
    ...lines,
    `Товары: ${fmt(t.goods)}`,
    `Доставка: ${t.city.name}${t.city.price ? ` — ${fmt(t.city.price)}` : t.city.price === 0 ? ' — бесплатно' : ' — по запросу'}`,
    `Итого: ${fmt(t.total)}`,
    '',
    `Имя: ${form.name.value}`,
    `Телефон: ${form.phone.value}`,
    form.note.value ? `Комментарий: ${form.note.value}` : '',
  ].filter((x) => x !== '').join('\n');
  window.open(`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  toast('Открываем WhatsApp');
});
render();
