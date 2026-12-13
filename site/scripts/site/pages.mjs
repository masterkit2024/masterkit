// Содержимое страниц. Тексты можно править здесь, затем npm run build.
import { BRAND, DELIVERY, INSTALLMENT, PAYMENT, SIZES } from '../../src/config.js';
import { MATERIALS } from '../../src/catalog.js';
import { MODELS } from '../../src/models.js';
import { esc, pageHead } from './layout.mjs';

const BASE_NAME = { spr: 'Пружинные', ppu: 'Беспружинные', top: 'Топперы' };
const fmtT = (n) => `${Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ')} ₸`;

// ---------- общие блоки ----------
const LAYERS = [
  ['Стёганый жаккард', 'Плотная ткань, простёганная ромбами вместе с тонким слоем ППУ. Орнамент «қошқар мүйіз», бараний рог, вплетён прямо в полотно, тон в тон.'],
  ['Мягкий слой ППУ', 'Пенополиуретан плотностью 20 кг/м³. Повторяет изгибы тела и снимает давление с плеч и бёдер. Чем толще слой, тем мягче первое касание.'],
  ['Кокосовая койра', 'Волокно кокосового ореха, проклеенное латексом. Делает поверхность ровной и упругой и хорошо пропускает воздух. Кокос отвечает за жёсткость.'],
  ['Термовойлок', 'Плотная прослойка над пружинами. Не даёт пружинам продавливать мягкие слои и продлевает жизнь матраса.'],
  ['Пружинный блок', 'Сотни стальных пружин в рамке из ППУ. Держат вес, возвращают форму и не дают матрасу проседать по краям.'],
];
const HOTSPOTS = [[0.148, 0, 'Чехол'], [0.237, 1, 'ППУ'], [0.306, 2, 'Кокос'], [0.356, 3, 'Войлок'], [0.454, 4, 'Пружины'], [0.519, 3, 'Войлок'], [0.565, 2, 'Кокос'], [0.636, 1, 'ППУ'], [0.705, 0, 'Чехол']];

export function insideSection(p, { id = 'inside', eyebrow = 'Что внутри', title = 'Девять слоёв, которые вы не видите', more = true } = {}) {
  return `<section class="inside" id="${id}" aria-labelledby="${id}-h">
      <div class="wrap inside-wrap">
        <div class="inside-text">
          <p class="eyebrow">${eyebrow}</p>
          <h2 id="${id}-h">${title}</h2>
          <p class="inside-lead">Матрас собран зеркально: сверху и снизу одинаковые слои вокруг пружинного блока. Нажмите на слой, чтобы узнать, зачем он нужен.</p>
          <ol class="inside-list" id="inside-list">
            ${LAYERS.map(([t, d], i) => `<li><button type="button" data-layer="${i}" aria-pressed="${i === 0}"><span class="il-n">0${i + 1}</span><span class="il-t">${t}</span></button><p>${d}</p></li>`).join('\n            ')}
          </ol>
          ${more ? `<a class="link link-light inside-more" href="${p}inside.html">Подробнее о материалах и производстве</a>` : ''}
        </div>
        <figure class="inside-fig">
          <div class="inside-img">
            <img src="${p}media/layers.jpg" alt="Матрас, разложенный на девять слоёв" width="1920" height="1080" loading="lazy" />
            ${HOTSPOTS.map(([y, c, l]) => `<button type="button" class="hs" data-layer="${c}" style="--x:0.8;--y:${y}" aria-label="${l}"><span></span></button>`).join('\n            ')}
          </div>
          <figcaption>Слои показаны раздвинутыми. В готовом матрасе они склеены и прошиты по периметру.</figcaption>
        </figure>
      </div>
    </section>`;
}

// Главная: матрас раскладывается на слои при прокрутке (3D)
const XP = [
  ['cover', 'Стёганый жаккард', 'Плотная ткань, простёганная вместе с тонким слоем ППУ. Рисунок вплетён в полотно, тон в тон.'],
  ['foam', 'Мягкий ППУ', 'Повторяет изгибы тела и снимает давление с плеч и бёдер. Чем толще слой, тем мягче первое касание.'],
  ['coir', 'Кокосовая койра', 'Волокно кокосового ореха. Задаёт жёсткость: один слой — средняя, два — выше средней, три — жёсткая.'],
  ['felt', 'Термовойлок', 'Плотная прослойка над пружинами: не даёт им продавливать мягкие слои.'],
  ['springs', 'Пружинный блок', 'Сотни стальных пружин в рамке из ППУ. Держат вес и не дают краям проседать.'],
];
export function explodeSection(p) {
  return `<section class="xp" id="inside" aria-labelledby="xp-h">
      <div class="xp-pin">
        <div class="xp-stage" aria-hidden="true"><img class="xp-fallback" src="${p}media/layers.jpg" alt="" width="1920" height="1080" loading="lazy" /><canvas class="xp-canvas"></canvas></div>
        <svg class="xp-line" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0" /><circle r="5" cx="0" cy="0" /></svg>
        <div class="wrap xp-ui">
          <div class="xp-intro">
            <p class="eyebrow">Что внутри</p>
            <h2 id="xp-h">Девять слоёв, которые вы&nbsp;не&nbsp;видите</h2>
            <p class="xp-lead">Листайте вниз, и матрас разберётся на слои.</p>
          </div>
          <ol class="xp-caps">
            ${XP.map(([t, n, d], i) => `<li data-type="${t}"><span class="xp-n">0${i + 1} / 0${XP.length}</span><h3>${n}</h3><p>${d}</p></li>`).join('\n            ')}
          </ol>
          <div class="xp-foot"><span class="xp-bar"><i></i></span><a class="link link-light" href="${p}inside.html">Материалы и производство</a></div>
        </div>
      </div>
    </section>`;
}

// Главная: ткань крупным планом, свет идёт за курсором
export function fabricSection(p) {
  return `<section class="sec fab" id="fabric" aria-labelledby="fab-h">
        <div class="wrap fab-wrap">
          <div class="fab-text">
            <p class="eyebrow eyebrow-ink">Ткань вблизи</p>
            <h2 id="fab-h">Проведите рукой по&nbsp;жаккарду</h2>
            <p class="sec-lead">Стёжка, рельеф рисунка и витой кант. Наведите курсор или проведите пальцем: свет скользит по ткани, как днём у окна.</p>
            <div class="fab-opts">
              <p class="fab-label">Рисунок <b data-out="pattern">Қошқар мүйіз</b></p>
              <div class="chips" data-group="pattern"></div>
              <p class="fab-label">Цвет ткани <b data-out="color">Жемчуг</b></p>
              <div class="swatches" data-group="color"></div>
            </div>
            <a class="btn btn-dark" href="${p}configurator.html">Собрать свой в 3D</a>
          </div>
          <div class="fab-view"><canvas class="fab-canvas" aria-label="Крупный план стёганой ткани матраса"></canvas><span class="fab-hint">Наведите курсор</span></div>
        </div>
      </section>`;
}

const STEPS = [
  ['Собираете в 3D', 'Или присылаете размеры, и менеджер подберёт модель.'],
  ['Подтверждаем', 'Проверяем размер и состав, фиксируем цену и срок.'],
  ['Шьём', `Раскрой, сборка слоёв, стёжка чехла — ${BRAND.productionDays}.`],
  ['Привозим', 'По Алматы бесплатно, по Казахстану транспортной компанией.'],
  ['Спите', `Гарантия ${BRAND.warrantyYears} года на пружинный блок и швы.`],
];
const stepsSection = (title = 'От заказа до спальни') => `<section class="sec process" aria-labelledby="process-h">
        <div class="wrap">
          <header class="sec-head"><h2 id="process-h">${title}</h2></header>
          <ol class="steps-line">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
        </div>
      </section>`;

const finalSection = (p, title = 'Хорошая ночь начинается здесь', text = 'Соберите матрас за пару минут. Если сомневаетесь, напишите нам — подскажем.') => `<section class="final" aria-labelledby="final-h">
        <div class="wrap final-wrap">
          <h2 id="final-h">${title}</h2>
          <div>
            <p>${text}</p>
            <div class="hero-cta">
              <a class="btn btn-light" href="${p}configurator.html">Открыть конструктор</a>
              <a class="link link-light" data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
            </div>
          </div>
        </div>
      </section>`;

const modelCard = (p, m, { lazy = true } = {}) => `<article class="mcard" data-slug="${m.slug}" data-base="${m.base}">
            <a class="mcard-img" href="${p}models/${m.slug}.html" tabindex="-1" aria-hidden="true"><img src="${p}media/models/${m.slug}.jpg" alt="" width="960" height="680" style="view-transition-name:m-${m.slug}"${lazy ? ' loading="lazy"' : ''} /></a>
            <div class="mcard-meta"><h3><a href="${p}models/${m.slug}.html">${m.name}</a></h3><span class="mcard-h">${m.H} см</span></div>
            <p class="mcard-kind">${m.kind}<span data-firm></span></p>
            <p>${esc(m.short)}</p>
            <div class="mcard-foot"><span data-price>&nbsp;</span><button type="button" class="btn btn-line btn-sm mcard-add" data-add="${m.slug}">В корзину</button></div>
          </article>`;

const waBtn = (text = 'Написать в WhatsApp', cls = 'btn btn-line') => `<a class="${cls}" data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">${text}</a>`;

// ---------- страницы ----------
export function pages() {
  const list = [];
  const add = (o) => list.push({ p: '', bodyClass: 'inner', ...o });

  // Главная
  add({
    id: 'home', file: 'index.html', entry: 'home', bodyClass: 'home',
    title: 'UYQY — матрасы, сшитые под вас. Алматы',
    description: 'Пружинные и беспружинные матрасы и топперы собственного производства в Алматы. Любой размер и высота, 3D-конструктор и цена сразу.',
    body: (p) => `
    <section class="hero" id="hero" aria-labelledby="hero-h">
      <picture class="hero-img">
        <source media="(max-width: 820px)" srcset="${p}media/hero-960.jpg" />
        <img src="${p}media/hero.jpg" alt="Матрас UYQY в утренней спальне" width="1920" height="1080" fetchpriority="high" />
      </picture>
      <div class="hero-copy" id="hero-copy">
        <h1 id="hero-h"><span class="ln"><span>Матрас, сшитый</span></span><span class="ln"><span>под вашу ночь</span></span></h1>
        <div class="hero-foot">
          <p class="hero-lead">Пружины, кокос и стёганый жаккард из нашего цеха в Алматы. Любой размер и высота: соберите матрас в 3D и сразу увидите цену.</p>
          <div class="hero-cta">
            <a class="btn btn-light" href="${p}configurator.html">Собрать в 3D</a>
            <a class="link link-light" href="${p}catalog.html">Смотреть каталог</a>
          </div>
        </div>
      </div>
      <ul class="hero-facts" aria-label="Коротко о нас">
        <li>Шьём за ${BRAND.productionDays}</li><li>Гарантия ${BRAND.warrantyYears} года</li><li>Любой размер и высота от 8 до 40 см</li><li>Бесплатная доставка по Алматы</li>
      </ul>
    </section>

    ${explodeSection(p)}

    <div class="paper">
      <section class="sec collection" aria-labelledby="collection-h">
        <div class="wrap">
          <header class="sec-head">
            <h2 id="collection-h">Популярные модели</h2>
            <div class="sec-lead"><p>Четыре характера: от упругого Элит до беспружинного Сникерс. Всего в каталоге ${MODELS.length} моделей.</p><a class="link" href="${p}catalog.html">Весь каталог</a></div>
          </header>
          <div class="mgrid mgrid-2">
          ${['elit', 'zima-leto', 'snikers', 'topper-memori'].map((s) => modelCard(p, MODELS.find((m) => m.slug === s))).join('\n          ')}
          </div>
        </div>
      </section>

      ${fabricSection(p)}

      <section class="sec ways" aria-labelledby="ways-h">
        <div class="wrap">
          <header class="sec-head"><h2 id="ways-h">Три способа выбрать</h2><p class="sec-lead">Начните с того, что ближе: собрать самому, ответить на вопросы или сразу узнать цену своего размера.</p></header>
          <div class="ways-grid">
            <a class="way" href="${p}configurator.html"><span class="way-n">01</span><h3>3D-конструктор</h3><p>Основа, высота, размер, ткань и цвет. Матрас меняется на глазах, цена пересчитывается сразу.</p><span class="way-go">Собрать матрас</span></a>
            <a class="way" href="${p}podbor.html"><span class="way-n">02</span><h3>Подбор за 4 вопроса</h3><p>Поза сна, вес, для кого матрас и что важнее. В конце готовая модель с ценой.</p><span class="way-go">Пройти подбор</span></a>
            <a class="way" href="${p}calculator.html"><span class="way-n">03</span><h3>Калькулятор цены</h3><p>Любая ширина, длина и высота от 8 до 40 см. Цена считается по расходу материалов.</p><span class="way-go">Посчитать</span></a>
          </div>
        </div>
      </section>

      ${stepsSection()}

      <section class="sec opt-teaser" aria-labelledby="optt-h">
        <div class="wrap opt-teaser-in">
          <div><p class="eyebrow eyebrow-ink">Для бизнеса</p><h2 id="optt-h">Матрасы оптом для гостиниц, хостелов и маркетплейсов</h2></div>
          <div><p class="sec-lead">Шьём партиями под ваши размеры и требования. Расчёт партии — на странице для бизнеса.</p><a class="btn btn-dark" href="${p}opt.html">Условия для бизнеса</a></div>
        </div>
      </section>

      ${finalSection(p)}
    </div>`,
  });

  // Каталог
  add({
    id: 'catalog', file: 'catalog.html', entry: 'catalog',
    title: 'Магазин: матрасы и топперы — UYQY',
    description: 'Все модели UYQY: пружинные, беспружинные матрасы и топперы. Жёсткость, высота, состав и цена за любой размер.',
    body: (p) => `${pageHead(p, { title: 'Магазин', lead: `${MODELS.length} моделей собственного производства. Цена указана за 160×200 — любой размер, высоту и жёсткость настроите на странице модели или в 3D-конструкторе.` })}
    <section class="sec sec-tight">
      <div class="wrap">
        <div class="filters" id="filters" role="group" aria-label="Фильтры">
          <div class="chips" data-f="base">
            <button type="button" class="chip" data-v="all" aria-pressed="true">Все</button>
            ${Object.entries(BASE_NAME).map(([k, v]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="false">${v}</button>`).join('')}
          </div>
          <div class="chips" data-f="firm">
            <button type="button" class="chip" data-v="all" aria-pressed="true">Любая жёсткость</button>
            <button type="button" class="chip" data-v="soft" aria-pressed="false">Мягкие</button>
            <button type="button" class="chip" data-v="mid" aria-pressed="false">Средние</button>
            <button type="button" class="chip" data-v="hard" aria-pressed="false">Жёсткие</button>
          </div>
          <label class="sort">Сортировка <select id="sort"><option value="pop">Сначала популярные</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option></select></label>
        </div>
        <p class="filters-count" id="count" aria-live="polite"></p>
        <div class="mgrid" id="mgrid">
          ${MODELS.map((m) => modelCard(p, m)).join('\n          ')}
        </div>
        <p class="empty" id="empty" hidden>Под эти фильтры ничего не подошло. Сбросьте один из них.</p>
      </div>
    </section>
    <div class="paper">${finalSection(p, 'Не нашли подходящий?', 'Соберите свой матрас в конструкторе: любая высота, размер и ткань. Или напишите нам.')}</div>`,
  });

  // Страницы моделей
  for (const m of MODELS) {
    const others = MODELS.filter((x) => x !== m && x.base === m.base).slice(0, 3);
    const rel = others.length < 3 ? [...others, ...MODELS.filter((x) => x.base !== m.base).slice(0, 3 - others.length)] : others;
    add({
      id: 'catalog', file: `models/${m.slug}.html`, entry: 'model', p: '../', dataset: { model: m.slug },
      title: `${m.name} — ${m.kind.toLowerCase()}${m.base === 'top' ? '' : ' матрас'}, любой размер | UYQY Алматы`,
      description: `${m.name}: ${m.short} Цены за все размеры, состав, жёсткость. Шьём в Алматы за ${BRAND.productionDays}.`,
      body: (p) => `<section class="model-hero">
      <div class="wrap">
        <nav class="crumbs" aria-label="Вы здесь"><a href="${p}index.html">Главная</a><span aria-hidden="true">/</span><a href="${p}catalog.html">Магазин</a><span aria-hidden="true">/</span><a href="${p}catalog.html#base=${m.base}">${BASE_NAME[m.base]}</a><span aria-hidden="true">/</span><span aria-current="page">${m.name}</span></nav>
        <div class="model-grid">
          <figure class="model-img"><img src="${p}media/models/${m.slug}.jpg" alt="${m.name}, снимок 3D-модели" width="960" height="680" fetchpriority="high" style="view-transition-name:m-${m.slug}" /></figure>
          <div class="model-buy" id="buy">
            <p class="eyebrow eyebrow-ink">${m.kind}</p>
            <h1>${m.name}</h1>
            <p class="model-short">${esc(m.short)}</p>
            <div class="model-firm" id="m-firm"></div>
            <div class="model-opts" id="m-opts"></div>
            <div class="model-price"><span id="m-price" aria-live="polite">&nbsp;</span><small id="m-sub"></small></div>
            <div class="model-ctas">
              <button class="btn btn-bordo" id="m-cart" type="button">В корзину</button>
              <a class="btn btn-dark" id="m-3d" href="${p}configurator.html">Изменить в 3D</a>
              <a class="btn btn-line" id="m-wa" data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">Заказать в WhatsApp</a>
            </div>
            <ul class="model-facts"><li>Шьём за ${BRAND.productionDays}</li><li>Гарантия ${BRAND.warrantyYears} года</li><li>Доставка по Алматы бесплатно</li></ul>
          </div>
        </div>
      </div>
    </section>
    <div class="paper">
      <section class="sec">
        <div class="wrap model-about">
          <div><h2>О модели</h2></div>
          <div><p class="sec-lead">${esc(m.about)}</p>
            <h3 class="model-sub">Кому подойдёт</h3>
            <ul class="ticks">${m.forWho.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        </div>
      </section>
      ${`<section class="sec">
        <div class="wrap model-about">
          <div><h2>Состав</h2><p class="meta" id="m-comp-note"></p></div>
          <div class="model-comp" id="m-comp"></div>
        </div>
      </section>`}
      <section class="sec">
        <div class="wrap">
          <header class="sec-head"><h2>Цены по размерам</h2><p class="sec-lead">Длина 200 см. Любой размер от 40×70 до 250×250 см и любую высоту посчитайте выше.</p></header>
          <div class="ptable-wrap"><table class="ptable" id="m-table"></table></div>
        </div>
      </section>
      <section class="sec">
        <div class="wrap">
          <header class="sec-head"><h2>Похожие модели</h2><a class="link" href="${p}compare.html">Сравнить модели</a></header>
          <div class="mgrid">${rel.map((x) => modelCard(p, x)).join('')}</div>
        </div>
      </section>
      ${finalSection(p, `Соберите свой ${m.name}`, 'В конструкторе выберете ткань, рисунок, цвет и канта. Матрас покажем в 3D и в вашей комнате.')}
    </div>`,
    });
  }

  // Корзина
  add({
    id: 'cart', file: 'cart.html', entry: 'cart',
    title: 'Корзина — UYQY',
    description: 'Ваши матрасы и топперы: состав, размеры и цена. Заказ уходит менеджеру в WhatsApp.',
    body: (p) => `${pageHead(p, { title: 'Корзина', lead: 'Цены пересчитываются по актуальному прайсу. Заказ уходит менеджеру в WhatsApp — он подтвердит размеры и срок изготовления.' })}
    <section class="sec sec-tight">
      <div class="wrap cart-grid">
        <div id="cart-list" class="cart-list" aria-live="polite"></div>
        <aside class="cart-side" id="cart-side">
          <h2 class="cart-h">Оформление</h2>
          <form id="cart-form" class="cart-form">
            <label>Город доставки<select name="city">${DELIVERY.map((d) => `<option value="${d.id}">${d.name} — ${d.price === null ? 'по запросу' : d.price ? `${d.price.toLocaleString('ru-RU')} ₸` : 'бесплатно'}</option>`).join('')}</select></label>
            <label>Имя<input name="name" required autocomplete="name" placeholder="Как к вам обращаться" /></label>
            <label>Телефон<input name="phone" required type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 7__ ___ __ __" pattern="[+0-9 ()\\-]{10,}" /></label>
            <label>Комментарий<textarea name="note" rows="2" placeholder="Адрес, этаж, удобное время"></textarea></label>
            <ul class="cart-sum" id="cart-sum"></ul>
            <button class="btn btn-bordo cart-go" type="submit">Отправить заказ в WhatsApp</button>
            <p class="meta">Оплата после согласования с менеджером. Изготовление — ${BRAND.productionDays}.</p>
          </form>
        </aside>
      </div>
    </section>`,
  });

  // Админка цен: служебная страница, в меню её нет
  add({
    id: 'admin', file: 'admin.html', entry: 'admin', noindex: true, bare: true, bodyClass: 'admin',
    title: 'Цены сайта — управление',
    description: 'Служебная страница.',
    body: () => `<div class="adm" id="adm"></div>`,
  });

  // Подбор
  add({
    id: 'podbor', file: 'podbor.html', entry: 'podbor',
    title: 'Подбор матраса за 4 вопроса — UYQY',
    description: 'Ответьте на 4 вопроса о том, как вы спите, и получите подходящую модель матраса с ценой.',
    body: (p) => `${pageHead(p, { title: 'Подбор матраса', lead: 'Четыре вопроса о том, как вы спите. В конце будет готовая конфигурация с ценой, её можно открыть в конструкторе.' })}
    <section class="sec sec-tight match">
      <div class="wrap"><div class="quiz quiz-page" id="quiz" aria-live="polite"></div>
        <p class="meta quiz-note">Подбор — подсказка, а не диагноз. Если есть проблемы со спиной, посоветуйтесь с врачом, а мы подберём жёсткость под его рекомендации. Подробнее — в разделе <a href="${p}guide.html">«Как выбрать»</a>.</p></div>
    </section>`,
  });

  // Калькулятор
  add({
    id: 'calculator', file: 'calculator.html', entry: 'calculator',
    title: 'Калькулятор цены матраса — любой размер и высота | UYQY',
    description: 'Цена матраса для любой ширины, длины и высоты от 8 до 40 см. Считается по расходу материалов, как на производстве.',
    body: (p) => `${pageHead(p, { title: 'Калькулятор цены', lead: 'Любой размер и любая высота от 8 до 40 см. Цена считается по расходу материалов, как на производстве.' })}
    <section class="sec sec-tight calc-sec">
      <div class="wrap calc-wrap">
        <div>
          <h2 class="h-sm">Как считаем</h2>
          <ul class="ticks">
            <li>Для каждой модели известен расход кокоса, ППУ, пружин, ткани и работы на ширины от 80 до 200 см.</li>
            <li>Для вашей ширины расход пересчитывается пропорционально, для длины — по площади и периметру.</li>
            <li>Высота меняет толщину ППУ. Пружинный матрас бывает от 18 см, беспружинный — от 8 см.</li>
          </ul>
          <p class="meta">Ткань, молнию, ручки и доставку добавите в <a href="${p}configurator.html">конструкторе</a>.</p>
        </div>
        <form class="qcalc" id="qcalc" aria-label="Калькулятор цены">
          <label>Основа<select name="base"></select></label>
          <label>Модель<select name="variant"></select></label>
          <label>Ширина, см<input name="w" type="number" inputmode="numeric" min="${SIZES.custom.minW}" max="${SIZES.custom.maxW}" value="160" /></label>
          <label>Длина, см<input name="l" type="number" inputmode="numeric" min="${SIZES.custom.minL}" max="${SIZES.custom.maxL}" value="200" /></label>
          <label>Высота, см<input name="h" type="number" inputmode="numeric" min="2" max="40" value="20" /><small class="qcalc-hint" id="qcalc-hint"></small></label>
          <label>Количество<select name="qty"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <div class="qcalc-out">
            <span class="qcalc-price" id="qcalc-price" aria-live="polite">—</span>
            <span class="qcalc-sub" id="qcalc-sub"></span>
            <a class="btn btn-dark" id="qcalc-go" href="${p}configurator.html">Настроить в 3D</a>
          </div>
        </form>
      </div>
    </section>`,
  });

  // Сравнение
  add({
    id: 'compare', file: 'compare.html', entry: 'compare',
    title: 'Сравнение матрасов — UYQY',
    description: 'Сравните модели матрасов рядом: слои, жёсткость каждой стороны, состав и цена в выбранной ширине.',
    body: (p) => `${pageHead(p, { title: 'Сравнение моделей', lead: 'Поставьте модели рядом: слои, жёсткость каждой стороны, состав и цена в выбранной ширине.', aside: '<label class="cmp-w">Ширина <select id="cmp-w"></select></label>' })}
    <section class="sec sec-tight compare"><div class="wrap"><div id="cmp"></div></div></section>`,
  });

  // Что внутри и производство
  add({
    id: 'inside', file: 'inside.html', entry: 'inside', bodyClass: 'inner dark-top',
    title: 'Что внутри матраса и как мы его шьём — UYQY',
    description: 'Из чего состоит матрас UYQY: стёганый жаккард, ППУ, кокосовая койра, термовойлок, пружинный блок. Как шьём в цехе в Алматы.',
    body: (p) => `<div class="inside-top">${pageHead(p, { title: 'Что внутри', lead: 'Материалы, из которых собраны наши матрасы, и как мы их шьём.' })}</div>
    ${insideSection(p, { id: 'layers', eyebrow: 'Разрез', title: 'Девять слоёв пружинного матраса', more: false })}
    <div class="paper">
      <section class="sec">
        <div class="wrap">
          <header class="sec-head"><h2>Материалы</h2><p class="sec-lead">Из этих пяти материалов собирается любой матрас и топпер. Меняется только их порядок и толщина.</p></header>
          <div class="mat-grid">
            ${Object.values(MATERIALS).map((x) => `<article class="mat"><span class="mat-sw" style="background:${x.color}"></span><h3>${x.name}</h3><p>${x.text}</p></article>`).join('')}
          </div>
        </div>
      </section>
      <section class="sec">
        <div class="wrap">
          <header class="sec-head"><h2>Как мы шьём</h2><p class="sec-lead">Каждый матрас делаем под заказ в нашем цехе в Алматы.</p></header>
          <ol class="steps-line">
            <li><h3>Раскрой</h3><p>Режем ППУ, кокос и войлок точно под ваш размер.</p></li>
            <li><h3>Сборка</h3><p>Склеиваем слои вокруг пружинного блока или ППУ-основы.</p></li>
            <li><h3>Стёжка</h3><p>Стегаем жаккард вместе с тонким слоем ППУ.</p></li>
            <li><h3>Обшивка</h3><p>Шьём чехол, бортик и кант, ставим ручки.</p></li>
            <li><h3>Проверка</h3><p>Проверяем размер, швы и упаковываем.</p></li>
          </ol>
        </div>
      </section>
      <section class="sec gallery" id="gallery" hidden>
        <div class="wrap"><header class="sec-head"><h2>Цех и шоурум</h2></header><div class="gal" id="gal"></div></div>
      </section>
      ${finalSection(p)}
    </div>`,
  });

  // Как выбрать
  add({
    id: 'guide', file: 'guide.html', entry: 'info',
    title: 'Как выбрать матрас: жёсткость, высота, размер — UYQY',
    description: 'Памятка по выбору матраса: жёсткость по позе сна, высота по весу, размер под кровать.',
    body: (p) => `${pageHead(p, { crumbs: [], title: 'Как выбрать матрас', lead: 'Короткая памятка, которую мы проговариваем в шоуруме. Если остались сомнения, пройдите подбор или напишите нам.', aside: `<a class="btn btn-dark" href="${p}podbor.html">Пройти подбор</a>` })}
    <section class="sec sec-tight guide">
      <div class="wrap">
        <div class="guide-grid">
          <article>
            <h3>Жёсткость по позе сна</h3>
            <dl class="pose">
              <div><dt>На боку</dt><dd>Плечо и бедро должны немного утопать. Мягкая сторона без кокоса или с мемори: <a href="${p}models/standart.html">Стандарт</a> 25–30, <a href="${p}models/zima-leto-memori.html">Зима-лето Мемори</a>.</dd></div>
              <div><dt>На спине</dt><dd>Ровная поддержка поясницы, средняя жёсткость: Стандарт, Элит, <a href="${p}models/miks-kokos.html">Микс Кокос</a>.</dd></div>
              <div><dt>На животе</dt><dd>Поясница не должна проваливаться. Жёсткий матрас с кокосом: <a href="${p}models/terapiya-2.html">Терапия New II</a>, <a href="${p}models/snikers.html">Сникерс</a>.</dd></div>
            </dl>
          </article>
          <article>
            <h3>Вес и высота</h3>
            <dl class="pose">
              <div><dt>До 60 кг</dt><dd>Мягче и тоньше: беспружинный 10–20 см или пружинный с ППУ сверху.</dd></div>
              <div><dt>60–90 кг</dt><dd>Средняя жёсткость, высота 20–25 см.</dd></div>
              <div><dt>От 90 кг</dt><dd>Пружинный 25–30 см или с кокосом с двух сторон.</dd></div>
              <div><dt>Пара с разным весом</dt><dd>Ориентируйтесь на более тяжёлого, мягкость добавьте <a href="${p}catalog.html">топпером</a>.</dd></div>
            </dl>
          </article>
          <article>
            <h3>Размер</h3>
            <table class="sizes-t">
              <caption class="sr-only">Размеры</caption>
              <tbody>
                <tr><th scope="row">80–90 × 200</th><td>один взрослый, подросток</td></tr>
                <tr><th scope="row">120–140 × 200</th><td>один с запасом, пара на узкой кровати</td></tr>
                <tr><th scope="row">160–180 × 200</th><td>двуспальный, самый частый выбор</td></tr>
                <tr><th scope="row">200 × 200</th><td>пара с ребёнком или питомцем</td></tr>
              </tbody>
            </table>
            <p class="guide-note">Длина — ваш рост плюс 15–20 см. Измерьте кровать изнутри: зазор не больше 1–2 см. Шьём любой размер от ${SIZES.custom.minW}×${SIZES.custom.minL} до ${SIZES.custom.maxW}×${SIZES.custom.maxL} см.</p>
          </article>
        </div>
        <div class="guide-more">
          <article><h3>Пружинный или беспружинный</h3><p>Пружинный выше, лучше держит вес и края, хорошо вентилируется. Беспружинный — монолит из ППУ: легче, бесшумный, удобен для детей, дачи и раскладных кроватей.</p></article>
          <article><h3>Зачем кокос</h3><p>Кокосовая койра делает поверхность ровной и жёсткой. Чем больше кокоса, тем жёстче матрас. Двусторонние модели с кокосом с одной стороны дают две разные жёсткости в одном матрасе.</p></article>
          <article><h3>Когда хватит топпера</h3><p>Если матрас или диван ещё держит форму, но стал неудобным, топпер 5–8 см обойдётся дешевле нового матраса.</p></article>
        </div>
      </div>
    </section>
    <div class="paper">${finalSection(p, 'Посмотрите матрас вживую', 'В конструкторе видно каждый слой, а кнопка «В вашей комнате» поставит матрас на ваш пол через камеру телефона.')}</div>`,
  });

  // Доставка и оплата
  add({
    id: 'delivery', file: 'delivery.html', entry: 'info',
    title: 'Доставка и оплата матрасов — UYQY',
    description: `Доставка матрасов по Алматы бесплатно, по Казахстану — транспортной компанией. Рассрочка на ${INSTALLMENT.terms.join(', ')} месяцев.`,
    body: (p) => `${pageHead(p, { title: 'Доставка и оплата', lead: `Шьём под заказ за ${BRAND.productionDays}, затем привозим. По Алматы — бесплатно.` })}
    <section class="sec sec-tight">
      <div class="wrap info-grid">
        <div><h2 class="h-sm">Доставка</h2></div>
        <div>
          <table class="info-t">
            <thead><tr><th scope="col">Куда</th><th scope="col">Стоимость</th><th scope="col">Срок после изготовления</th></tr></thead>
            <tbody>${DELIVERY.map((d) => `<tr><th scope="row">${esc(d.name)}</th><td>${d.price === null ? 'по запросу' : d.price === 0 ? 'бесплатно' : fmtT(d.price)}</td><td>${esc(d.note)}</td></tr>`).join('')}</tbody>
          </table>
          <p class="meta">Матрас приезжает в плотной упаковке. Пружинный матрас не сворачиваем и не сгибаем.</p>
        </div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap info-grid">
        <div><h2 class="h-sm">Оплата</h2></div>
        <div class="pay-grid">${PAYMENT.map((x) => `<article><h3>${esc(x.name)}</h3><p>${esc(x.note)}</p></article>`).join('')}</div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap info-grid">
        <div><h2 class="h-sm">Рассрочка</h2></div>
        <div>
          <table class="info-t">
            <thead><tr><th scope="col">Срок</th><th scope="col">Переплата</th></tr></thead>
            <tbody>${INSTALLMENT.terms.map((t) => `<tr><th scope="row">${t} мес</th><td>${INSTALLMENT.rate[t] ? `${Math.round(INSTALLMENT.rate[t] * 100)}% — наценка банка` : 'без переплаты'}</td></tr>`).join('')}</tbody>
          </table>
          <p class="meta">Ежемесячный платёж для вашей конфигурации показывает <a href="${p}configurator.html">конструктор</a>.</p>
        </div>
      </div>
    </section>
    <div class="paper">${stepsSection('Как проходит заказ')}${finalSection(p)}</div>`,
  });

  // Гарантия и уход
  add({
    id: 'warranty', file: 'warranty.html', entry: 'info',
    title: 'Гарантия и уход за матрасом — UYQY',
    description: `Гарантия ${BRAND.warrantyYears} года на пружинный блок и швы. Как ухаживать за матрасом, чтобы он служил дольше.`,
    body: (p) => `${pageHead(p, { title: 'Гарантия и уход', lead: `Гарантия ${BRAND.warrantyYears} года на пружинный блок и швы. И несколько простых правил, чтобы матрас служил дольше.` })}
    <section class="sec sec-tight">
      <div class="wrap info-grid">
        <div><h2 class="h-sm">Гарантия</h2></div>
        <div class="prose">
          <p>Мы отвечаем за пружинный блок и швы ${BRAND.warrantyYears} года с момента получения. Если пружина прорвала слои, разошёлся шов или матрас просел больше чем на 2–3 см без внешней причины — напишите нам, приедем и посмотрим.</p>
          <h3>Гарантия не распространяется на</h3>
          <ul class="ticks">
            <li>механические повреждения, порезы, прожоги, следы от животных;</li>
            <li>пятна и намокание;</li>
            <li>деформацию от неподходящего основания: прогнувшихся ламелей, щелей шире 8 см, сгибания при переноске;</li>
            <li>естественное уплотнение мягких слоёв в первые месяцы.</li>
          </ul>
          <p class="meta">Чтобы воспользоваться гарантией, напишите в WhatsApp: номер заказа, фото матраса и описание проблемы.</p>
          ${waBtn('Написать по гарантии')}
        </div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap info-grid">
        <div><h2 class="h-sm">Уход</h2></div>
        <div class="care-grid">
          <article><h3>Переворачивайте</h3><p>Первые полгода — каждые 2–3 месяца. У двусторонних моделей меняйте сторону, у остальных — изголовье и изножье.</p></article>
          <article><h3>Ровное основание</h3><p>Ламели не реже чем через 8 см или сплошное основание. На прогнувшемся основании прогнётся и матрас.</p></article>
          <article><h3>Наматрасник</h3><p>Защитит чехол от пятен и пыли. Его проще постирать, чем чистить матрас.</p></article>
          <article><h3>Проветривайте</h3><p>Раз в сезон оставляйте матрас без белья на несколько часов. Кокос и ППУ любят воздух.</p></article>
          <article><h3>Чистка</h3><p>Пятна — влажной тканью с мягким средством, без замачивания. Съёмный чехол на молнии стирается деликатно при 30°.</p></article>
          <article><h3>Не сгибайте</h3><p>Пружинный матрас переносите вдвоём за ручки, не сгибая. Ручки — для переворота, не для переноса тяжёлого матраса одним человеком.</p></article>
        </div>
      </div>
    </section>
    <div class="paper">${finalSection(p)}</div>`,
  });

  // Вопросы
  const FAQ = [
    ['Цена на сайте окончательная?', 'Да. Цена считается по расходу материалов для вашего размера и высоты. Для нестандартного размера менеджер ещё раз проверит замеры, но цена без вашего согласия не вырастет.'],
    ['Можно сделать матрас под нестандартную кровать?', `Да, любая ширина от ${SIZES.custom.minW} до ${SIZES.custom.maxW} см и длина от ${SIZES.custom.minL} до ${SIZES.custom.maxL} см. Цену сразу покажут <a href="calculator.html">калькулятор</a> и конструктор.`],
    ['А нестандартную высоту?', 'Да. Пружинный — от 14 до 40 см, беспружинный — от 8 до 40 см, топпер — от 2 до 10 см. Обычно 20–25 см. Пружинный блок подбираем по высоте: 12, 14 или 17 см.'],
    ['Сколько ждать?', `Шьём за ${BRAND.productionDays}, по Алматы привозим за 1–2 дня после изготовления. Сроки по другим городам — на странице <a href="delivery.html">доставки</a>.`],
    ['Как посмотреть матрас у себя в комнате?', 'В конструкторе нажмите «В вашей комнате». На iPhone и Android с поддержкой AR матрас встанет на пол в натуральную величину, вокруг него можно обойти.'],
    ['Чем пружинный матрас отличается от беспружинного?', 'Пружинный выше, лучше держит вес и края, хорошо вентилируется. Беспружинный — монолит из ППУ: легче, бесшумный, удобен для детей, дачи и раскладных кроватей.'],
    ['Зачем нужен топпер?', 'Топпер — тонкий матрас 2–8 см поверх основного. Он делает жёсткий матрас мягче, выравнивает продавленный диван и продлевает жизнь старого матраса.'],
    ['Есть рассрочка?', `Да, на ${INSTALLMENT.terms.filter((t) => !INSTALLMENT.rate[t]).join(', ')} месяцев без переплаты${INSTALLMENT.terms.some((t) => INSTALLMENT.rate[t]) ? `, на ${INSTALLMENT.terms.filter((t) => INSTALLMENT.rate[t]).join(', ')} — с наценкой банка` : ''}. Ежемесячный платёж конструктор показывает сразу.`],
    ['Как привыкнуть к новому матрасу?', 'Телу обычно нужно 2–4 недели. Первые дни новый матрас может казаться жёстче: слои ППУ и кокоса разминаются со временем.'],
    ['Какая гарантия?', `${BRAND.warrantyYears} года на пружинный блок и швы. Условия — на странице <a href="warranty.html">гарантии</a>.`],
    ['Продаёте оптом?', 'Да, для гостиниц, хостелов, арендных квартир и продавцов на маркетплейсах. Условия — на странице <a href="opt.html">для бизнеса</a>.'],
  ];
  add({
    id: 'faq', file: 'faq.html', entry: 'info',
    title: 'Вопросы и ответы о матрасах — UYQY',
    description: 'Ответы на частые вопросы: цена, нестандартные размеры, сроки, доставка, рассрочка, гарантия.',
    body: (p) => `${pageHead(p, { title: 'Вопросы и ответы', lead: 'Не нашли ответ? Напишите нам — ответим в течение рабочего дня.', aside: waBtn() })}
    <section class="sec sec-tight faq">
      <div class="wrap"><div class="faq-list faq-page">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a.replace(/href="([a-z]+\.html)"/g, `href="${p}$1"`)}</p></details>`).join('')}</div></div>
    </section>`,
  });

  // Отзывы
  add({
    id: 'reviews', file: 'reviews.html', entry: 'reviews',
    title: 'Отзывы покупателей — UYQY',
    description: 'Отзывы покупателей матрасов UYQY.',
    body: (p) => `${pageHead(p, { title: 'Отзывы' })}
    <section class="sec sec-tight">
      <div class="wrap">
        <div class="rev" id="rev"></div>
        <div class="rev-empty" id="rev-empty" hidden>
          <p class="sec-lead">Мы недавно открылись и собираем первые отзывы. Публикуем только настоящие — с именем и моделью.</p>
          <p class="sec-lead">Уже спите на нашем матрасе? Расскажите, как он вам.</p>
          ${waBtn('Оставить отзыв в WhatsApp', 'btn btn-dark')}
        </div>
      </div>
    </section>`,
  });

  // О нас
  add({
    id: 'about', file: 'about.html', entry: 'info', bodyClass: 'inner dark-top',
    title: 'О нас — UYQY, матрасы из Алматы',
    description: 'UYQY — матрасное ателье в Алматы. Шьём пружинные и беспружинные матрасы под заказ.',
    body: (p) => `<section class="about-hero">
      <img src="${p}media/hero.jpg" alt="" width="1920" height="1080" />
      <div class="wrap about-hero-in">
        <nav class="crumbs" aria-label="Вы здесь"><a href="${p}index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">О нас</span></nav>
        <h1>ұйқы — «сон»</h1>
        <p class="sec-lead">UYQY — матрасное ателье в ${esc(BRAND.city === 'Алматы' ? 'Алматы' : BRAND.city)}. Мы шьём матрасы под заказ: под вашу кровать, ваш вес и привычки.</p>
      </div>
    </section>
    <div class="paper">
      <section class="sec">
        <div class="wrap about-grid">
          <article><span class="way-n">01</span><h3>Своё производство</h3><p>Каждый матрас собираем в нашем цехе: режем, клеим, стегаем и обшиваем сами. Поэтому можем сделать любой размер и высоту.</p></article>
          <article><span class="way-n">02</span><h3>Честный состав</h3><p>На сайте видно каждый слой: толщину ППУ, кокос, войлок, пружинный блок. Что показали в разрезе — то и внутри.</p></article>
          <article><span class="way-n">03</span><h3>Цена без сюрпризов</h3><p>Цена считается по расходу материалов для вашего размера. Её видно сразу в конструкторе и калькуляторе.</p></article>
          <article><span class="way-n">04</span><h3>Свой орнамент</h3><p>На жаккарде — казахский орнамент «қошқар мүйіз», бараний рог. Вплетён в ткань тон в тон, не печать.</p></article>
        </div>
      </section>
      ${stepsSection('Как мы работаем')}
      ${finalSection(p, 'Приходите в шоурум', `${esc(BRAND.address)}. ${esc(BRAND.hours)}. Можно полежать на каждой модели.`)}
    </div>`,
  });

  // Контакты
  add({
    id: 'contacts', file: 'contacts.html', entry: 'info',
    title: 'Контакты и шоурум — UYQY Алматы',
    description: `Шоурум UYQY в ${BRAND.city}: адрес, телефон, WhatsApp, часы работы.`,
    body: (p) => `${pageHead(p, { title: 'Контакты', lead: 'Приходите в шоурум полежать на матрасах или напишите — подберём модель по фото кровати.' })}
    <section class="sec sec-tight">
      <div class="wrap contacts-grid">
        <dl class="contacts">
          <div><dt>Телефон</dt><dd><a href="tel:${BRAND.phone.replace(/\s/g, '')}">${esc(BRAND.phone)}</a></dd></div>
          <div><dt>WhatsApp</dt><dd><a data-wa href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">Написать</a></dd></div>
          <div><dt>Instagram</dt><dd><a href="https://instagram.com/${esc(BRAND.instagram)}" target="_blank" rel="noopener">@${esc(BRAND.instagram)}</a></dd></div>
          <div><dt>Шоурум</dt><dd>${esc(BRAND.address)}</dd></div>
          <div><dt>Часы работы</dt><dd>${esc(BRAND.hours)}</dd></div>
        </dl>
        <div class="map" id="map">
          ${BRAND.mapUrl ? `<iframe src="${esc(BRAND.mapUrl)}" title="Шоурум на карте" loading="lazy"></iframe>` : '<div class="map-empty"><p>Карта появится, когда будет точный адрес шоурума.</p></div>'}
        </div>
      </div>
    </section>
    <div class="paper">${finalSection(p, 'Подберём по фото кровати', 'Пришлите в WhatsApp фото и размеры кровати — предложим модель и посчитаем цену.')}</div>`,
  });

  // Оптом
  add({
    id: 'opt', file: 'opt.html', entry: 'opt',
    title: 'Матрасы оптом для гостиниц, хостелов и маркетплейсов — UYQY',
    description: 'Матрасы и топперы оптом от производителя в Алматы: для гостиниц, хостелов, арендных квартир, общежитий и продавцов на маркетплейсах.',
    body: (p) => `${pageHead(p, { title: 'Оптом и для бизнеса', lead: 'Шьём партии матрасов и топперов под ваши размеры: для гостиниц, хостелов, арендных квартир, общежитий и продавцов на маркетплейсах.' })}
    <section class="sec sec-tight">
      <div class="wrap">
        <div class="opt-who">
          <article><h3>Гостиницы и апарт-отели</h3><p>Пружинные матрасы 20–30 см, двусторонние модели, которые можно переворачивать между заездами. Наматрасники в комплект.</p></article>
          <article><h3>Хостелы и общежития</h3><p>Беспружинные Микс и Микс Кокос 10–20 см: лёгкие, тихие, подходят для двухъярусных кроватей любого размера.</p></article>
          <article><h3>Арендные квартиры</h3><p>Стандарт и Элит под размеры ваших кроватей, топперы и наматрасники, чтобы матрас служил дольше.</p></article>
          <article><h3>Маркетплейсы</h3><p>Wildberries, Kaspi, Ozon и другие: шьём партиями ходовых размеров, упаковываем под требования площадки. Условия обсуждаем.</p></article>
        </div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap info-grid">
        <div><h2 class="h-sm">Почему с нами удобно</h2></div>
        <ul class="ticks ticks-big">
          <li>Своё производство в Алматы — любые размеры и высоты, без наценки посредников.</li>
          <li>Цена считается по расходу материалов, расчёт партии — за один день.</li>
          <li>Модели можно посмотреть и проверить в шоуруме до заказа партии.</li>
          <li>Оплату, документы и график поставок обсуждаем индивидуально.</li>
        </ul>
      </div>
    </section>
    <section class="sec opt-calc-sec">
      <div class="wrap calc-wrap">
        <div>
          <h2 class="h-sm">Заявка на партию</h2>
          <p class="sec-lead">Заполните, что нужно, — менеджер пришлёт оптовую цену и сроки. Розничная стоимость показана для ориентира: оптовая цена ниже и зависит от объёма.</p>
        </div>
        <form class="qcalc opt-form" id="opt-form" aria-label="Заявка на оптовую партию">
          <label>Компания или имя<input name="company" type="text" autocomplete="organization" required /></label>
          <label>Телефон<input name="phone" type="tel" autocomplete="tel" required /></label>
          <label>Тип бизнеса<select name="type"><option>Гостиница</option><option>Хостел или общежитие</option><option>Арендные квартиры</option><option>Маркетплейс</option><option>Другое</option></select></label>
          <label>Модель<select name="model"></select></label>
          <label>Ширина, см<input name="w" type="number" inputmode="numeric" min="${SIZES.custom.minW}" max="${SIZES.custom.maxW}" value="160" /></label>
          <label>Длина, см<input name="l" type="number" inputmode="numeric" min="${SIZES.custom.minL}" max="${SIZES.custom.maxL}" value="200" /></label>
          <label>Количество, шт<input name="qty" type="number" inputmode="numeric" min="1" value="20" /></label>
          <label>Комментарий<input name="note" type="text" placeholder="Сроки, город, особые требования" /></label>
          <div class="qcalc-out">
            <span class="qcalc-price" id="opt-price" aria-live="polite">—</span>
            <span class="qcalc-sub" id="opt-sub"></span>
            <button class="btn btn-dark" type="submit">Отправить в WhatsApp</button>
          </div>
        </form>
      </div>
    </section>`,
  });

  return list;
}
