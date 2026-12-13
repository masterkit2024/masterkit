'use strict';
function renderAt(t) {
  const c = document.getElementById('c').getContext('2d'); c.fillStyle = '#2a3348'; c.fillRect(0, 0, W, H);
  const ex = ['smug', 'angry', 'wide', 'happy', 'wink', 'bored'];
  ex.forEach((e, i) => drawNH(c, 220 + (i % 3) * 330, 860 + Math.floor(i / 3) * 900, .5, { expr: e, mouth: i === 1 ? .7 : 0, glasses: i === 5 ? 1 : 0, armR: i === 2 ? [2.6, .4] : undefined }, t));
}
window.READY = (async () => { await document.fonts.load('900 40px Unbounded'); await loadImages(); window.renderAt = renderAt; return true; })();
