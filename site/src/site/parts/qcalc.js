// Калькулятор цены: любой размер и высота
import { $, cfgLink } from '../layout.js';
import { BASES, SPRING_MODELS, TOPPERS, DEFAULT_CONFIG, resolve, firmnessLabel, heightRange } from '../../catalog.js';
import { basePrice, fmt } from '../../pricing.js';
import { countTo } from '../../ui.js';

function variants(base) {
  if (base === 'spr') return SPRING_MODELS.map((m) => ({ label: m.name, patch: { model: m.id } }));
  if (base === 'ppu') return [0, 1, 2].map((c) => ({ label: ['Монолит, без кокоса', 'Монолит Кокос, кокос с одной стороны', 'Монолит Кокос Дуо, кокос с двух сторон'][c], patch: { coir: c } }));
  return TOPPERS.map((t) => ({ label: `${t.name}, ${t.height} см`, patch: { topper: t.id } }));
}

export function mountQcalc(form) {
  if (!form) return;
  form.base.innerHTML = BASES.map((b) => `<option value="${b.id}">${b.name}</option>`).join('');
  function fillVariants() {
    form.variant.innerHTML = variants(form.base.value).map((v, i) => `<option value="${i}">${v.label}</option>`).join('');
  }
  function calc(e) {
    const v = variants(form.base.value)[+form.variant.value || 0];
    const patch = { base: form.base.value, ...v.patch, w: +form.w.value, l: +form.l.value, height: +form.h.value, qty: +form.qty.value };
    const r = resolve({ ...DEFAULT_CONFIG, ...patch });
    const range = heightRange(r.cfg);
    form.h.disabled = !range;
    if (range) { form.h.min = range.min; form.h.max = range.max; }
    // поле поправляем, когда человек закончил ввод (change), а не на каждой цифре
    if (!e || e.type === 'change') {
      form.w.value = r.cfg.w; form.l.value = r.cfg.l; form.h.value = r.height;
    }
    $('#qcalc-hint').textContent = range ? `от ${range.min} до ${range.max}` : 'у топпера высота фиксированная';
    const total = basePrice(r, r.cfg.w, r.cfg.l).price * r.cfg.qty;
    countTo($('#qcalc-price'), total, fmt);
    $('#qcalc-sub').textContent = `${r.title}, ${r.cfg.w}×${r.cfg.l}×${r.height} см · ${firmnessLabel(r.firm[0])} · или ${fmt(Math.ceil(total / 12 / 10) * 10)} / мес на 12 мес`;
    $('#qcalc-go').href = cfgLink({ ...patch, w: r.cfg.w, l: r.cfg.l, height: r.height });
  }
  form.addEventListener('change', (e) => {
    if (e.target.name === 'base') { fillVariants(); if (form.base.value === 'ppu' && +form.h.value < 10) form.h.value = 20; }
    calc(e);
  });
  form.addEventListener('input', (e) => { if (e.target.type === 'number' && e.target.value.length >= 2) calc(e); });
  form.addEventListener('submit', (e) => e.preventDefault());
  fillVariants();
  form.variant.value = '0';
  calc();
}
