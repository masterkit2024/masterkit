import { $, initLayout } from '../layout.js';
import { mountInside } from '../parts/inside.js';
import { fillCards } from '../parts/cards.js';

initLayout();
mountInside($('#inside'));
fillCards();
