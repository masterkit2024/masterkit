import { $, $$, initLayout } from '../layout.js';
import { fillCards } from '../parts/cards.js';

initLayout();
fillCards();
const grid = $('#mgrid');
const cards = $$('.mcard', grid);
const state = { base: 'all', firm: 'all', sort: 'pop' };
// фильтры можно передать ссылкой: catalog.html#base=spr
const fromHash = () => { for (const [k, v] of new URLSearchParams(location.hash.slice(1))) if (k in state) state[k] = v; };
fromHash();
addEventListener('hashchange', () => { fromHash(); apply(); });

function apply() {
  $$('#filters [data-f]').forEach((g) => $$('.chip', g).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === state[g.dataset.f]))));
  $('#sort').value = state.sort;
  const shown = cards.filter((c) => {
    const ok = (state.base === 'all' || c.dataset.base === state.base) && (state.firm === 'all' || c.dataset.firm === state.firm);
    c.hidden = !ok;
    return ok;
  });
  const order = state.sort === 'pop' ? cards : [...cards].sort((a, b) => (state.sort === 'asc' ? 1 : -1) * (a.dataset.price - b.dataset.price));
  order.forEach((c) => grid.append(c));
  $('#count').textContent = `${shown.length} ${shown.length === 1 ? 'модель' : shown.length < 5 ? 'модели' : 'моделей'}`;
  $('#empty').hidden = shown.length > 0;
  cards.forEach((c) => c.classList.add('in'));
}
$('#filters').addEventListener('click', (e) => {
  const c = e.target.closest('.chip');
  if (!c) return;
  state[c.closest('[data-f]').dataset.f] = c.dataset.v;
  apply();
});
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; apply(); });
apply();
