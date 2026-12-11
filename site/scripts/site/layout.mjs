// Общий каркас всех страниц: <head>, шапка с меню, подвал.
import { BRAND } from '../../src/config.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const NAV = [
  { id: 'catalog', href: 'catalog.html', label: 'Каталог' },
  { id: 'configurator', href: 'configurator.html', label: 'Конструктор' },
  { id: 'podbor', href: 'podbor.html', label: 'Подбор' },
  {
    id: 'about-mattress', label: 'О матрасах', children: [
      { id: 'inside', href: 'inside.html', label: 'Что внутри и производство' },
      { id: 'guide', href: 'guide.html', label: 'Как выбрать' },
      { id: 'compare', href: 'compare.html', label: 'Сравнение моделей' },
      { id: 'calculator', href: 'calculator.html', label: 'Калькулятор цены' },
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
  ['Покупателям', [['catalog.html', 'Каталог'], ['configurator.html', '3D-конструктор'], ['podbor.html', 'Подбор матраса'], ['calculator.html', 'Калькулятор цены'], ['compare.html', 'Сравнение моделей']]],
  ['О матрасах', [['inside.html', 'Что внутри'], ['guide.html', 'Как выбрать'], ['warranty.html', 'Гарантия и уход'], ['faq.html', 'Вопросы и ответы'], ['reviews.html', 'Отзывы']]],
  ['Компания', [['about.html', 'О нас'], ['delivery.html', 'Доставка и оплата'], ['opt.html', 'Оптом и для бизнеса'], ['contacts.html', 'Контакты']]],
];

function header(p, current) {
  const link = (n) => `<a href="${p}${n.href}"${n.id === current ? ' aria-current="page"' : ''}>${n.label}</a>`;
  const desk = NAV.map((n) => n.children
    ? `<div class="dd"><button type="button" class="dd-btn" aria-expanded="false" aria-haspopup="true"${n.children.some((c) => c.id === current) ? ' data-current' : ''}>${n.label}</button><div class="dd-menu">${n.children.map(link).join('')}</div></div>`
    : link(n)).join('');
  const mob = NAV.map((n) => n.children
    ? `<p class="menu-cap">${n.label}</p>${n.children.map(link).join('')}`
    : link(n)).join('');
  return `<a class="skip" href="#main">К содержанию</a>
  <header class="top" id="top">
    <a class="wordmark" href="${p}index.html" aria-label="UYQY — на главную">UYQY</a>
    <nav class="top-nav" aria-label="Основное меню">${desk}</nav>
    <div class="top-end">
      <a class="top-cta" href="${p}configurator.html">Собрать матрас</a>
      <button type="button" class="burger" id="burger" aria-label="Меню" aria-expanded="false" aria-controls="menu"><span></span></button>
    </div>
  </header>
  <div class="menu" id="menu" hidden>
    <nav class="menu-in" aria-label="Меню">${mob}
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
          <a class="wordmark" href="${p}index.html">UYQY</a>
          <p class="foot-meaning">${esc(BRAND.name)} — ${esc(BRAND.meaning)}. ${esc(BRAND.tagline)}.</p>
          <a class="btn btn-line btn-sm" data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
        </div>
        ${FOOT.map(([cap, links]) => `<nav class="foot-col" aria-label="${cap}"><p class="foot-cap">${cap}</p>${links.map(([h, t]) => `<a href="${p}${h}">${t}</a>`).join('')}</nav>`).join('')}
        <address class="foot-col">
          <p class="foot-cap">Контакты</p>
          <a href="tel:${phone}">${esc(BRAND.phone)}</a>
          <span>${esc(BRAND.address)}</span>
          <span>${esc(BRAND.hours)}</span>
          <a href="https://instagram.com/${esc(BRAND.instagram)}" target="_blank" rel="noopener">Instagram @${esc(BRAND.instagram)}</a>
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

export function layout({ p = '', id, title, description, entry, bodyClass = 'inner', body, dataset = {} }) {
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
  <link rel="icon" href="${p}logo.svg" type="image/svg+xml" />
</head>
<body class="${bodyClass}" data-page="${id}"${data}>
  ${header(p, id)}
  <main id="main">
${body}
  </main>
  ${footer(p)}
  <script type="module" src="/src/site/pages/${entry}.js"></script>
</body>
</html>
`;
}
