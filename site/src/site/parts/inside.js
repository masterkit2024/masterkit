// «Что внутри»: точки на слоях и список с описаниями
import { $$, reduced } from '../layout.js';

export function mountInside(root) {
  if (!root) return;
  let auto = !reduced, i = 0, timer;
  const show = (n, manual) => {
    if (manual) auto = false;
    $$('.inside-list button', root).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.layer === n)));
    $$('.inside-list li', root).forEach((li, k) => li.classList.toggle('on', k === n));
    $$('.hs', root).forEach((h) => h.classList.toggle('on', +h.dataset.layer === n));
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-layer]'); if (b) show(+b.dataset.layer, true); });
  show(0);
  // пока человек ничего не нажал, слои подсвечиваются по очереди
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && auto) timer = setInterval(() => { if (!auto) return clearInterval(timer); i = (i + 1) % 5; show(i); }, 3600);
  }, { threshold: 0.4 }).observe(root);
}
