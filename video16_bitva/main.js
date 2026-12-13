// ===== №16 «Битва за склад»: timeline, overlays (subtitles, role chips, watermark), shot dispatcher =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const MK = TL.marks, SP = TL.speak, DUR = TL.duration;
const QS = new URLSearchParams(location.search), CLEAN = QS.has('clean');
const env = (id, t) => { const s = SP[id], e = TL.env[id]; if (!s || !e || t < s[0] || t > s[1]) return 0; return e[Math.min(e.length - 1, Math.floor((t - s[0]) * 60))] || 0; };
const talk = (ids, t) => Math.max(0, ...[].concat(ids).map(i => env(i, t)));
const on = (id, t, pre = 0, post = 0) => SP[id] && t >= SP[id][0] - pre && t <= SP[id][1] + post;
const st = id => SP[id][0], en = id => SP[id][1];
const SPK = { narr: ['', '#ffffff'], host: ['ВЕДУЩИЙ', '#9fc8ff'], grok: ['GROK', COLS.grok], gpt: ['CHATGPT', COLS.gpt], gem: ['GEMINI', COLS.gem], ds: ['DEEPSEEK', COLS.ds], cl: ['CLAUDE', COLS.cl], dv: ['DARK VISION', COLS.dv], al: ['АЛИСА', COLS.al], argus: ['АРГУС', COLS.arg] };
// ---- ep1 archive frames (lazy, small LRU) ----
const EP1 = new Map();
function ep1Frame(sec) { const i = clamp(Math.round(sec * 30), 0, 399); if (EP1.has(i)) return EP1.get(i);
  const im = new Image(); im.src = `media/ep1/${String(i).padStart(4, '0')}.jpg`; EP1.set(i, im); if (EP1.size > 40) EP1.delete(EP1.keys().next().value); return im; }
async function ep1Ready(sec) { const im = ep1Frame(sec); if (!im.complete) await new Promise(r => { im.onload = r; im.onerror = r; }); return im; }
// PREP(t): make sure archive frames needed around t are decoded (awaited by render/snap before renderAt)
const EPMAP = []; // [t0, t1, s0, s1] global time -> ep1 seconds
function epAt(t) { for (const [a, b, s0, s1] of EPMAP) if (t >= a && t < b) return lerp(s0, s1, (t - a) / (b - a)); return null; }
window.PREP = async t => { const s = epAt(t) ?? (t >= MK.BURN && t < MK.WAR ? EPMAP.length && EPMAP[EPMAP.length - 1][3] : null); if (s == null) return;
  await ep1Ready(s); await ep1Ready(s + 1 / 30); };
// ---- subtitles: one word at a time, series style ----
function subtitles(c, t) {
  let w = null; for (const x of TL.words) { if (t >= x.t - .02 && t < x.end + .12) w = x; if (x.t > t) break; }
  if (!w) return;
  const [, col] = SPK[w.spk] || ['', '#fff'], age = t - w.t, pop = 1 + .12 * Math.exp(-age * 18);
  const text = w.text.replace(/[«»"]/g, '').toUpperCase();
  c.save(); c.translate(W / 2, 1420); c.scale(pop, pop);
  txt(c, text, 0, 0, text.length > 12 ? 62 : 76, w.spk === 'narr' ? '#ffffff' : '#ffffff', { stroke: 14, sc: 'rgba(0,0,0,.9)', glow: rgba(col, .9), gb: 30 });
  if (w.spk !== 'narr') { c.globalCompositeOperation = 'source-atop'; }
  c.restore();
  // coloured underline of the speaker
  if (w.spk !== 'narr') { c.save(); c.globalAlpha = .9; c.fillStyle = col; const ww = Math.min(420, 30 * text.length); c.fillRect(W / 2 - ww / 2, 1472, ww, 6); c.restore(); }
}
// role chips: [time, label, sub, colorKey, logoKey, dur]
const ROLE = [];
function roleChips(c, t) { for (const [t0, label, sub, col, icon, d = 3.2, y = 300] of ROLE) { const k = Math.min(ease(t0, t0 + .35, t, 'out'), 1 - ease(t0 + d - .3, t0 + d, t)); if (k > 0) chip(c, 56, y, label, sub, col, k, icon && IMG[icon]); } }
function watermark(c, t) {
  txt(c, 'protocol_ttb', 40, 70, 30, 'rgba(255,255,255,.55)', { al: 'left', w: 800 });
  const k = 1 - ease(4.2, 5, t); if (k > 0) { c.save(); c.globalAlpha = k * .85; c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); rrect(c, W / 2 - 190, 1770, 380, 50, 25); c.fill(); txt(c, 'ВЫМЫШЛЕННАЯ ИСТОРИЯ', W / 2, 1796, 24, '#fff', { w: 800, ls: 3 }); c.restore(); }
}
// ---- shot list ----
const SHOTS = []; // [t0, t1, fn]
function shot(t0, t1, fn) { SHOTS.push([t0, t1, fn]); }
function renderAt(t) {
  const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  for (const [a, b, fn] of SHOTS) if (t >= a && t < b) { c.save(); fn(c, t, (t - a) / (b - a), t - a); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  post(c, t);
  if (!CLEAN) { roleChips(c, t); subtitles(c, t); watermark(c, t); }
  const fo = ease(DUR - 1.2, DUR, t); if (fo > 0) flash(c, fo, '#000');
}
function post(c, t) { vignette(c, .6); grain(c, t, .085); }
window.READY = (async () => {
  await document.fonts.load('900 40px Montserrat'); await document.fonts.load('900 40px Unbounded'); await document.fonts.load('800 40px Montserrat');
  await loadImages(); buildTextures(); buildSets(); await loadBoom();
  while (!window.W3READY) await new Promise(r => setTimeout(r, 30));
})();
