import { $, initLayout } from '../layout.js';
import { fillCards } from '../parts/cards.js';

initLayout();
fillCards();

// 3D-блоки грузятся, только когда до них долистали (главный экран остаётся лёгким)
const lazy = (el, load) => {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    load().then((fn) => fn(el)).catch(() => el.classList.add('static'));
  }, { rootMargin: '120% 0px' });
  io.observe(el);
};
lazy($('#inside'), () => import('../parts/explode3d.js').then((m) => m.mountExplode));
lazy($('#fabric'), () => import('../parts/fabric3d.js').then((m) => m.mountFabric));
