import { $, initLayout } from '../layout.js';
import { REVIEWS } from '../../config.js';
import { esc } from '../../ui.js';

initLayout();
if (REVIEWS.length) {
  $('#rev').innerHTML = REVIEWS.map((r) => `<blockquote><p>${esc(r.text)}</p><footer>${esc(r.name)}${r.model ? ` · ${esc(r.model)}` : ''}${r.date ? ` · ${esc(r.date)}` : ''}</footer></blockquote>`).join('');
} else $('#rev-empty').hidden = false;
