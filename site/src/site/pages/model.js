// Страница модели: выбор высоты и размера, цена, состав, таблица цен
import { $, initLayout, cfgLink } from '../layout.js';
import { BRAND, SIZES, INSTALLMENT } from '../../config.js';
import { DEFAULT_CONFIG, MATERIALS, normalize, resolve, heightRange } from '../../catalog.js';
import { addToCart } from '../../cart.js';
import { toast } from '../../ui.js';
import { basePrice, fmt } from '../../pricing.js';
import { esc, stackSVG, firmMeter } from '../../ui.js';
import { modelBySlug } from '../../models.js';
import { fillCards } from '../parts/cards.js';

initLayout();
fillCards();
const m = modelBySlug(document.body.dataset.model);
let cfg = normalize({ ...DEFAULT_CONFIG, ...m.patch, ...m.look, w: 160, l: 200 });
// высоты из прайс-листа: матрасы 19–30 см, топперы 3–8 см
const HS = (() => { const lo = heightRange(cfg).min; const list = m.base === 'top' ? [3, 5, 8] : [19, 20, 23, 25, 30]; return [...new Set([...list, m.H])].filter((h) => h >= lo).sort((a, b) => a - b); })();
let custom = false;
const term = Math.max(...INSTALLMENT.terms.filter((t) => !INSTALLMENT.rate[t]));

const chip = (attr, val, label, on) => `<button type="button" class="chip" data-${attr}="${val}" aria-pressed="${on}">${label}</button>`;

function renderOpts() {
  const range = heightRange(cfg);
  $('#m-opts').innerHTML = `${range ? `<div class="opt-row"><p class="opt-cap">Высота</p>
      <div class="chips">${HS.map((h) => chip('h', h, `${h} см`, cfg.height === h)).join('')}</div>
      <label class="range"><span>Своя высота <output id="oh">${cfg.height} см</output></span>
        <input type="range" id="rh" min="${range.min}" max="${range.max}" step="1" value="${cfg.height}" /></label></div>` : ''}
    <div class="opt-row"><p class="opt-cap">Размер</p>
      <div class="chips">${SIZES.widths.map((w) => chip('w', w, `${w}×200`, !custom && cfg.w === w)).join('')}${chip('custom', 1, 'Свой размер', custom)}</div>
      <div class="size-inputs" ${custom ? '' : 'hidden'}>
        <label>Ширина, см<input type="number" inputmode="numeric" id="nw" min="${SIZES.custom.minW}" max="${SIZES.custom.maxW}" value="${cfg.w}" /></label>
        <span aria-hidden="true">×</span>
        <label>Длина, см<input type="number" inputmode="numeric" id="nl" min="${SIZES.custom.minL}" max="${SIZES.custom.maxL}" value="${cfg.l}" /></label>
      </div></div>`;
}

function renderInfo() {
  const r = resolve(cfg);
  const price = basePrice(r, cfg.w, cfg.l).price;
  $('#m-price').textContent = fmt(price);
  $('#m-sub').textContent = `${cfg.w}×${cfg.l} см, высота ${r.height} см · или ${fmt(Math.ceil(price / term / 10) * 10)} / мес на ${term} мес`;
  const two = r.twoSided;
  $('#m-firm').innerHTML = (two ? firmMeter(r.firm[0], `Сторона А — ${r.firmNames[0].toLowerCase()}`) + firmMeter(r.firm[1], `Сторона Б — ${r.firmNames[1].toLowerCase()}`) : firmMeter(r.firm[0], `Жёсткость — ${r.firmNames[0].toLowerCase()}`))
    + `<p class="m-facts">${r.spring ? `Пружинный блок ${r.spring} см · ` : ''}${m.kg ? `нагрузка ${m.kg} кг на место · срок службы ${m.life} лет` : `высота ${r.height} см`}</p>`
    + (r.warn.length ? `<p class="warn">${esc(r.warn.join(' '))}</p>` : '');
  $('#m-3d').href = cfgLink({ ...m.patch, ...m.look, height: r.height, w: cfg.w, l: cfg.l });
  $('#m-cart').onclick = () => { addToCart(cfg); toast(`${m.name} ${cfg.w}×${cfg.l} — в корзине`); };
  const msg = `Здравствуйте! Хочу заказать матрас ${m.name}: ${cfg.w}×${cfg.l} см, высота ${r.height} см. Цена на сайте ${fmt(price)}.`;
  $('#m-wa').href = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(msg)}`;
  const comp = $('#m-comp');
  if (comp) {
    $('#m-comp-note').textContent = `Для высоты ${r.height} см, сверху вниз`;
    const rows = [...r.layers].reverse().map((l) => `<li><i style="background:${MATERIALS[l.type].color}"></i><span><b>${MATERIALS[l.type].name}${l.type === 'foam' && l.density ? ', повышенной жёсткости' : ''}</b> · ${l.type === 'springs' ? r.spring : l.cm} см<br><small>${MATERIALS[l.type].text}</small></span></li>`);
    comp.innerHTML = `<div class="comp-art">${stackSVG(r.layers, { w: 320, h: r.height < 10 ? 40 : 120, label: `Разрез: ${m.name}` })}</div>
      <ol class="comp-list"><li><i style="background:var(--stack-cover)"></i><span><b>Стёганый чехол</b><br><small>${MATERIALS.cover.text}</small></span></li>${rows.join('')}</ol>`;
  }
}

function renderTable() {
  const hs = HS;
  const row = (w) => `<tr${w === cfg.w && cfg.l === 200 ? ' class="on"' : ''}><th scope="row">${w}×200 <small>${SIZES.names[w]}</small></th>${hs.map((h) => {
    const r = resolve({ ...cfg, height: h, w, l: 200 });
    return `<td>${fmt(basePrice(r, w, 200).price)}</td>`;
  }).join('')}</tr>`;
  $('#m-table').innerHTML = `<thead><tr><th scope="col">Размер</th>${hs.map((h) => `<th scope="col">${h} см</th>`).join('')}</tr></thead>
    <tbody>${SIZES.widths.map(row).join('')}</tbody>`;
}

function update(patch, { opts = true } = {}) {
  cfg = normalize({ ...cfg, ...patch });
  if (opts) renderOpts();
  renderInfo();
  renderTable();
}

$('#m-opts').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  if (b.dataset.h) update({ height: +b.dataset.h });
  if (b.dataset.w) { custom = false; update({ w: +b.dataset.w, l: 200 }); }
  if (b.dataset.custom) { custom = !custom; renderOpts(); }
});
$('#m-opts').addEventListener('input', (e) => {
  if (e.target.id === 'rh') { $('#oh').textContent = `${e.target.value} см`; update({ height: +e.target.value }, { opts: false }); }
});
$('#m-opts').addEventListener('change', (e) => {
  if (e.target.id === 'rh') renderOpts();
  if (e.target.id === 'nw') update({ w: +e.target.value });
  if (e.target.id === 'nl') update({ l: +e.target.value });
});
update({});
