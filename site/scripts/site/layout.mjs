// Общий каркас всех страниц: <head>, шапка с меню, подвал.
import { BRAND } from '../../src/config.js';
import { MODELS } from '../../src/models.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const NAV = [
  { id: 'configurator', href: 'configurator.html', label: '3D-конструктор' },
  { id: 'podbor', href: 'podbor.html', label: 'Подбор' },
  { id: 'calculator', href: 'calculator.html', label: 'Калькулятор' },
  {
    id: 'about-mattress', label: 'О матрасах', children: [
      { id: 'inside', href: 'inside.html', label: 'Что внутри и производство' },
      { id: 'guide', href: 'guide.html', label: 'Как выбрать' },
      { id: 'compare', href: 'compare.html', label: 'Сравнение моделей' },
      { id: 'warranty', href: 'warranty.html', label: 'Гарантия и уход' },
      { id: 'faq', href: 'faq.html', label: 'Вопросы и ответы' },
      { id: 'reviews', href: 'reviews.html', label: 'Отзывы' },
      { id: 'about', href: 'about.html', label: 'О нас' },
    ],
  },
  { id: 'delivery', href: 'delivery.html', label: 'Доставка и оплата' },
  { id: 'opt', href: 'opt.html', label: 'Оптом' },
  { id: 'contacts', href: 'contacts.html', label: 'Контакты' },
];

const FOOT = [
  ['Покупателям', [['catalog.html', 'Магазин'], ['configurator.html', '3D-конструктор'], ['podbor.html', 'Подбор матраса'], ['calculator.html', 'Калькулятор цены'], ['compare.html', 'Сравнение моделей'], ['cart.html', 'Корзина']]],
  ['О матрасах', [['inside.html', 'Что внутри'], ['guide.html', 'Как выбрать'], ['warranty.html', 'Гарантия и уход'], ['faq.html', 'Вопросы и ответы'], ['reviews.html', 'Отзывы']]],
  ['Компания', [['about.html', 'О нас'], ['delivery.html', 'Доставка и оплата'], ['opt.html', 'Оптом и для бизнеса'], ['contacts.html', 'Контакты']]],
];

const CATS = [['spr', 'Пружинные матрасы', 'catalog.html#base=spr'], ['ppu', 'Беспружинные матрасы', 'catalog.html#base=ppu'], ['top', 'Топперы', 'catalog.html#base=top']];
const I = {
  cart: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 4h2l2.2 11h11.3L21 7H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="19.5" r="1.5" fill="currentColor"/><circle cx="17" cy="19.5" r="1.5" fill="currentColor"/></svg>',
  grid: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  shop: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  cube: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.8 8.6c.3 2.9 2.6 5.3 5.6 5.8l1.1-1.2-1.8-.9-.8.7c-1-.4-1.9-1.3-2.3-2.3l.7-.8-.9-1.8z" fill="currentColor"/></svg>',
};

function header(p, current) {
  const link = (n) => `<a href="${p}${n.href}"${n.id === current ? ' aria-current="page"' : ''}>${n.label}</a>`;
  const desk = NAV.map((n) => n.children
    ? `<div class="dd"><button type="button" class="dd-btn" aria-expanded="false" aria-haspopup="true"${n.children.some((c) => c.id === current) ? ' data-current' : ''}>${n.label}</button><div class="dd-menu">${n.children.map(link).join('')}</div></div>`
    : link(n)).join('');
  const mob = NAV.map((n) => n.children
    ? `<p class="menu-cap">${n.label}</p>${n.children.map(link).join('')}`
    : link(n)).join('');
  const mega = CATS.map(([base, name, href]) => `<div class="mega-col"><a class="mega-cap" href="${p}${href}">${name}</a>${MODELS.filter((m) => m.base === base).map((m) => `<a href="${p}models/${m.slug}.html">${m.name}<small>${m.H} см</small></a>`).join('')}</div>`).join('');
  const phone = BRAND.phone.replace(/\s/g, '');
  return `<a class="skip" href="#main">К содержанию</a>
  <div class="hdr-util"><div class="hdr-row">
      <span>${esc(BRAND.city)} · ${esc(BRAND.hours)}</span>
      <nav class="util-links" aria-label="Покупателям"><a href="${p}delivery.html">Доставка и оплата</a><a href="${p}opt.html">Оптом</a><a href="${p}warranty.html">Гарантия</a><a href="${p}contacts.html">Контакты</a></nav>
      <span class="util-end"><a href="tel:${phone}">${esc(BRAND.phone)}</a><a class="util-wa" data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">${I.wa}WhatsApp</a></span>
    </div></div>
  <header class="hdr" id="top">
    <div class="hdr-main"><div class="hdr-row">
      <a class="logo" href="${p}index.html" aria-label="${esc(BRAND.name)} — на главную"><img class="logo-mark" src="${p}brand/mark.png" alt="" width="70" height="64" /><img class="logo-word" src="${p}brand/word.png" alt="BALUYA" width="382" height="64" /></a>
      <div class="shop-dd">
        <button type="button" class="shop-btn" id="shop-btn" aria-expanded="false" aria-controls="mega"${current === 'catalog' ? ' data-current' : ''}>${I.shop}<span>Магазин</span></button>
        <div class="mega" id="mega" hidden>
          <div class="mega-in">${mega}
            <div class="mega-col mega-side"><a class="mega-cap" href="${p}catalog.html">Все модели</a><a href="${p}configurator.html">Собрать свой в 3D</a><a href="${p}podbor.html">Подбор за 4 вопроса</a><a href="${p}compare.html">Сравнить модели</a><a href="${p}calculator.html">Калькулятор цены</a></div>
          </div>
        </div>
      </div>
      <nav class="top-nav" aria-label="Основное меню">${desk}</nav>
      <div class="top-end">
        <a class="cart-link" href="${p}cart.html" aria-label="Корзина"${current === 'cart' ? ' aria-current="page"' : ''}>${I.cart}<span class="cart-t">Корзина</span><span class="cart-n" data-cart-count hidden></span></a>
        <a class="top-cta btn btn-bordo" href="${p}configurator.html">${I.cube}Собрать матрас</a>
        <button type="button" class="burger" id="burger" aria-label="Меню" aria-expanded="false" aria-controls="menu"><span></span></button>
      </div>
    </div></div>
  </header>
  <nav class="tabbar" aria-label="Быстрое меню">
    <a href="${p}index.html"${current === 'home' ? ' aria-current="page"' : ''}>${I.home}<span>Главная</span></a>
    <a href="${p}catalog.html"${current === 'catalog' ? ' aria-current="page"' : ''}>${I.shop}<span>Магазин</span></a>
    <a class="tab-main" href="${p}configurator.html">${I.cube}<span>Собрать</span></a>
    <a href="${p}cart.html"${current === 'cart' ? ' aria-current="page"' : ''}>${I.cart}<span>Корзина</span><span class="cart-n" data-cart-count hidden></span></a>
    <button type="button" data-menu>${I.menu}<span>Меню</span></button>
  </nav>
  <div class="menu" id="menu" hidden>
    <nav class="menu-in" aria-label="Меню">
      <p class="menu-cap">Магазин</p>${CATS.map(([, name, href]) => `<a href="${p}${href}">${name}</a>`).join('')}<a href="${p}catalog.html">Все модели</a>
      ${mob}
      <a class="btn btn-light menu-cta" href="${p}configurator.html">Собрать матрас в 3D</a>
    </nav>
  </div>`;
}

function footer(p) {
  const phone = BRAND.phone.replace(/\s/g, '');
  return `<footer class="foot">
    <div class="wrap">
      <div class="foot-grid">
        <div class="foot-brand">
          <a class="logo logo-light" href="${p}index.html" aria-label="${esc(BRAND.name)}"><img class="logo-mark" src="${p}brand/mark-light.png" alt="" width="70" height="64" /><img class="logo-word" src="${p}brand/word-light.png" alt="BALUYA" width="382" height="64" /></a>
          <p class="foot-meaning">${esc(BRAND.tagline)}. Собственное производство, ${esc(BRAND.city)}.</p>
          <a class="btn btn-line btn-sm" data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
        </div>
        ${FOOT.map(([cap, links]) => `<nav class="foot-col" aria-label="${cap}"><p class="foot-cap">${cap}</p>${links.map(([h, t]) => `<a href="${p}${h}">${t}</a>`).join('')}</nav>`).join('')}
        <address class="foot-col">
          <p class="foot-cap">Контакты</p>
          <a href="tel:${phone}">${esc(BRAND.phone)}</a>
          <span>${esc(BRAND.address)}</span>
          <span>${esc(BRAND.hours)}</span>
          ${BRAND.instagram ? `<a href="https://instagram.com/${esc(BRAND.instagram)}" target="_blank" rel="noopener">Instagram @${esc(BRAND.instagram)}</a>` : ''}
        </address>
      </div>
      <p class="foot-legal">© ${new Date().getFullYear()} ${esc(BRAND.name)}. Матрасы собственного производства, ${esc(BRAND.city)}.</p>
    </div>
  </footer>`;
}

// Шапка внутренней страницы: хлебные крошки, заголовок, вводный текст
export function pageHead(p, { crumbs = [], title, lead = '', aside = '' }) {
  const trail = [['index.html', 'Главная'], ...crumbs];
  return `<section class="page-head">
    <div class="wrap">
      <nav class="crumbs" aria-label="Вы здесь">${trail.map(([h, t]) => `<a href="${p}${h}">${t}</a>`).join('<span aria-hidden="true">/</span>')}<span aria-hidden="true">/</span><span aria-current="page">${title}</span></nav>
      <div class="page-head-row">
        <h1>${title}</h1>
        ${lead || aside ? `<div class="page-lead">${lead ? `<p>${lead}</p>` : ''}${aside}</div>` : ''}
      </div>
    </div>
  </section>`;
}

export function layout({ p = '', id, title, description, entry, bodyClass = 'inner', body, dataset = {}, noindex = false, bare = false }) {
  const data = Object.entries(dataset).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#101113" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="ru_RU" />
  <link rel="icon" href="${p}brand/icon.png" type="image/png" />
  <link rel="apple-touch-icon" href="${p}brand/icon.png" />${noindex ? '\n  <meta name="robots" content="noindex, nofollow" />' : ''}
</head>
<body class="${bodyClass}" data-page="${id}"${data}>
  ${bare ? '' : header(p, id)}
  <main id="main">
${body}
  </main>
  ${bare ? '' : footer(p)}
  <script type="module" src="/src/site/pages/${entry}.js"></script>
</body>
</html>
`;
}
