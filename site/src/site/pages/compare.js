import { $, initLayout, cfgLink } from '../layout.js';
import { SIZES } from '../../config.js';
import { compareTable, allVariants } from '../../compare.js';

initLayout();
const w = $('#cmp-w');
w.innerHTML = SIZES.widths.map((x) => `<option value="${x}" ${x === 160 ? 'selected' : ''}>${x} см</option>`).join('');
const ids = ['spr-elite-30', 'spr-therapy-20', 'ppu-20-2'];
const render = () => { $('#cmp').innerHTML = compareTable(ids, +w.value, { onPickLabel: 'Открыть в 3D' }); };
w.addEventListener('change', render);
$('#cmp').addEventListener('change', (e) => { const s = e.target.closest('[data-cmp]'); if (s) { ids[+s.dataset.cmp] = s.value; render(); } });
$('#cmp').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pick]');
  const v = b && allVariants().find((x) => x.id === b.dataset.pick);
  if (v) location.href = cfgLink({ ...v.patch, w: +w.value });
});
render();
