// ===== episode №1 frames (1080×1920 jpg, 30 fps), lazy-loaded, adjacent frames blended =====
'use strict';
const EP1 = { n: 1081, fps: 30 };
const FR = new Map();
const epKey = i => String(clamp(Math.round(i), 0, EP1.n - 1)).padStart(4, '0');
async function epLoad(k) {
  if (FR.has(k)) return; const im = new Image(); im.src = 'media/ep1/' + k + '.jpg'; FR.set(k, im);
  try { await im.decode(); } catch (e) { console.log('ep1 fail', k); }
  if (FR.size > 48) { const it = FR.keys(); for (let j = 0; j < 12; j++) FR.delete(it.next().value); }
}
window.PREP = async t => { const need = window.EP_NEED ? EP_NEED(t) : []; const ks = []; for (const s of need) { const f = s * EP1.fps; ks.push(epKey(Math.floor(f)), epKey(Math.floor(f) + 1)); } await Promise.all(ks.map(epLoad)); };
// draw ep1 at time s (seconds of episode) full-screen, zoom k around focus (fx, fy) in frame px placed at (sx, sy)
function drawEp(c, s, k = 1, fx = 540, fy = 960, sx = 540, sy = 960, alpha = 1) {
  const f = s * EP1.fps, a = FR.get(epKey(Math.floor(f))), b = FR.get(epKey(Math.floor(f) + 1)), u = f - Math.floor(f);
  const x = sx - fx * k, y = sy - fy * k;
  c.save(); c.globalAlpha = alpha; if (a && a.complete) c.drawImage(a, x, y, 1080 * k, 1920 * k);
  if (b && b.complete && u > .02) { c.globalAlpha = alpha * u; c.drawImage(b, x, y, 1080 * k, 1920 * k); }
  c.restore();
}
