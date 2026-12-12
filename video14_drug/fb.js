// ===== №14: flashback clips from past episodes (540×960 jpg sequences, 30 fps), lazy-loaded per frame =====
'use strict';
const CLIP = {
  c1rope: { n: 106, base: 0, ep: '№1', name: 'НОЖ И ВЕРЁВКА', f: [341, 461] },
  c2door: { n: 121, base: 0, ep: '№2', name: 'ПОСЛЕДНИЙ ПАРАШЮТ', f: [340, 327] },
  c2para: { n: 121, base: 0, ep: '№2', name: 'ПОСЛЕДНИЙ ПАРАШЮТ', f: [355, 503] },
  c3bite: { n: 121, base: 0, ep: '№3', name: 'ЗОМБИ', f: [370, 170] },
  c3carry: { n: 106, base: 0, ep: '№3', name: 'ЗОМБИ', f: [300, 300] },
  c4bilet: { n: 106, base: 0, ep: '№4', name: 'ПОСЛЕДНИЙ БИЛЕТ', f: [246, 498] },
  c6sub: { n: 151, base: 0, ep: '№6', name: 'ПОСЛЕДНИЙ КОСТЮМ', f: [419, 490] },
  c7grok: { n: 270, base: 1, ep: '№7', name: 'СБОЙ', f: [175, 365], gc: [290, 365] },
  c8dam: { n: 150, base: 1, ep: '№8', name: 'ШЕСТОЙ ЛИШНИЙ', f: [510, 377] },
  c8claude: { n: 105, base: 1, ep: '№8', name: 'ШЕСТОЙ ЛИШНИЙ', f: [346, 377], gc: [330, 377] },
  c9lift: { n: 135, base: 1, ep: '№9', name: 'ШЕСТОЙ ЛИШНИЙ 2', f: [257, 451] },
  c9in: { n: 90, base: 1, ep: '№9', name: 'ШЕСТОЙ ЛИШНИЙ 2', f: [246, 461], gc: [290, 461] },
};
const FBC = new Map(); // key -> Image (decoded)
function fbKey(name, i) { const C = CLIP[name]; i = clamp(Math.round(i), 0, C.n - 1); return name + '/' + String(i + C.base).padStart(4, '0'); }
async function fbLoad(key) {
  if (FBC.has(key)) return; const im = new Image(); im.src = 'media/fb/' + key + '.jpg';
  FBC.set(key, im); try { await im.decode(); } catch (e) { console.log('fb fail', key); }
  if (FBC.size > 90) { const it = FBC.keys(); for (let k = 0; k < 20; k++) FBC.delete(it.next().value); }
}
// returns the [name, frameFloat] list needed at time t (filled by main.js: FB_NEED(t))
async function PREP(t) { const need = window.FB_NEED ? FB_NEED(t) : []; const ks = []; for (const [nm, fr] of need) { ks.push(fbKey(nm, Math.floor(fr)), fbKey(nm, Math.floor(fr) + 1)); } await Promise.all(ks.map(fbLoad)); }
window.PREP = PREP;
function fbFrame(name, fr) { const a = FBC.get(fbKey(name, Math.floor(fr))), b = FBC.get(fbKey(name, Math.floor(fr) + 1)); return { a, b, u: fr - Math.floor(fr) }; }
// draw a clip frame so that source point `focus` (540×960 px) lands at screen point (sx, sy) with zoom k (1 = full frame fills 1080 width)
function drawClip(c, name, fr, focus, sx, sy, k, alpha = 1) {
  const { a, b, u } = fbFrame(name, fr), sc = 2 * k;
  const x = sx - focus[0] * sc, y = sy - focus[1] * sc;
  c.save(); c.globalAlpha = alpha; if (a && a.complete) c.drawImage(a, x, y, 540 * sc, 960 * sc);
  if (b && b.complete && u > .01) { c.globalAlpha = alpha * u; c.drawImage(b, x, y, 540 * sc, 960 * sc); }
  c.restore(); return { x, y, sc };
}
