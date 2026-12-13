// Общее для всех страниц: шрифты и стили, плавный скролл, шапка и меню, появление блоков.
import '@fontsource-variable/noto-serif-display/standard.css';
import '@fontsource-variable/noto-serif-display/standard-italic.css';
import '@fontsource-variable/onest';
import '../styles/base.css';
import '../styles/home.css';
import '../styles/pages.css';
import Lenis from 'lenis';
import '../styles/nav.css';
import { DEFAULT_CONFIG, encodeConfig } from '../catalog.js';
import { cartCount } from '../cart.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// путь к корню сайта: страницы моделей лежат в models/
export const P = location.pathname.includes('/models/') ? '../' : '';
export const cfgLink = (patch) => `${P}configurator.html#${encodeConfig({ ...DEFAULT_CONFIG, ...patch })}`;

let lenis = null;
export function initLayout() {
  lenis = reduced ? null : new Lenis({ lerp: 0.1, smoothWheel: true });
  if (lenis) {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: -70 }) : scrollTo(0, el.getBoundingClientRect().top + scrollY - 70);
  }));

  // шапка: тень после прокрутки
  const top = $('#top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // счётчик корзины
  const paintCart = () => $$('[data-cart-count]').forEach((el) => { const n = cartCount(); el.textContent = n || ''; el.hidden = !n; });
  addEventListener('uyqy:cart', paintCart);
  addEventListener('storage', paintCart);
  paintCart();

  // «Магазин»: категории и модели
  const shopBtn = $('#shop-btn'), mega = $('#mega');
  const setMega = (open) => { shopBtn.setAttribute('aria-expanded', String(open)); mega.hidden = !open; document.body.classList.toggle('mega-open', open); };
  shopBtn.addEventListener('click', () => setMega(mega.hidden));
  document.addEventListener('click', (e) => { if (!mega.hidden && !e.target.closest('.shop-dd')) setMega(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mega.hidden) { setMega(false); shopBtn.focus(); } });
  mega.addEventListener('click', (e) => { if (e.target.closest('a')) setMega(false); });

  // выпадающее меню «О матрасах»
  $$('.dd').forEach((dd) => {
    const btn = $('.dd-btn', dd);
    const set = (open) => { dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(!dd.classList.contains('open')));
    dd.addEventListener('mouseenter', () => matchMedia('(hover: hover)').matches && set(true));
    dd.addEventListener('mouseleave', () => set(false));
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  });

  // мобильное меню
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('on')); lenis?.stop(); }
    else { menu.classList.remove('on'); lenis?.start(); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, 350); }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $('[data-menu]')?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  // появление блоков
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.sec-head, .mcard, .guide-grid article, .steps-line li, .faq-list details, .final-wrap, .inside-text, .inside-fig, .way, .mat, .opt-who article, .about-grid article').forEach((el) => io.observe(el));

  requestAnimationFrame(() => document.body.classList.add('ready'));
}
