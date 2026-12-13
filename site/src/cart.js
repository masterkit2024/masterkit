// Корзина: хранится в браузере покупателя (localStorage), заказ уходит менеджеру в WhatsApp.
import { resolve, encodeConfig } from './catalog.js';
import { FABRICS, COLORS, PATTERNS, PIPING } from './config.js';
import { quote } from './pricing.js';

const KEY = 'uyqy:cart';
export function cartItems() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* приватный режим */ }
  dispatchEvent(new CustomEvent('uyqy:cart', { detail: list }));
}
export const cartCount = () => cartItems().reduce((s, x) => s + x.qty, 0);

// Позиция корзины: конфигурация и её описание. Цена пересчитывается при каждом открытии корзины.
export function addToCart(cfg, qty = cfg.qty || 1) {
  const c = { ...resolve(cfg).cfg, qty: 1, city: 'almaty', term: 12 };
  const id = encodeConfig(c);
  const list = cartItems();
  const hit = list.find((x) => x.id === id);
  if (hit) hit.qty = Math.min(50, hit.qty + qty); else list.push({ id, cfg: c, qty });
  save(list);
  return list;
}
export function setQty(id, qty) {
  const list = cartItems().map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(50, qty)) } : x));
  save(list);
}
export function removeItem(id) { save(cartItems().filter((x) => x.id !== id)); }
export function clearCart() { save([]); }

// Описание позиции для корзины и сообщения менеджеру
export function describe(item) {
  const q = quote(item.cfg);
  const r = q.r, c = r.cfg;
  const fab = FABRICS.find((f) => f.id === c.fabric);
  const parts = [
    `${c.w}×${c.l}×${r.height} см`,
    r.spring ? `пружина ${r.spring} см` : '',
    r.twoSided ? `стороны: ${r.firmNames[0].toLowerCase()} / ${r.firmNames[1].toLowerCase()}` : `жёсткость ${r.firmNames[0].toLowerCase()}`,
    `${fab.name.toLowerCase()}, ${PATTERNS.find((p) => p.id === c.pattern)?.name.toLowerCase() || ''}, ${COLORS.find((x) => x.id === c.color)?.name.toLowerCase() || ''}`,
    `кант ${PIPING.find((x) => x.id === c.piping)?.name.toLowerCase() || ''}`,
    ...q.lines.filter((l) => l.id !== 'base').map((l) => l.label.toLowerCase()),
  ].filter(Boolean);
  return { title: r.title, sub: r.sub, text: parts.join(' · '), unit: q.unit, r };
}
