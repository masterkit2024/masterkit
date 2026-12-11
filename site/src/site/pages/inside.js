import { $, initLayout } from '../layout.js';
import { mountInside } from '../parts/inside.js';
import { PHOTOS } from '../../config.js';
import { esc } from '../../ui.js';

initLayout();
mountInside($('#layers'));
if (PHOTOS.length) {
  $('#gallery').hidden = false;
  $('#gal').innerHTML = PHOTOS.map((p) => `<figure><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy" /><figcaption>${esc(p.caption)}</figcaption></figure>`).join('');
}
