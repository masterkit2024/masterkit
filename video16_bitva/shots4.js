// ===== №16 shots 4: short circuit -> Argus in the dark -> the rocket -> title =====
'use strict';
// ---------- short circuit ----------
shot(MK.GLITCH, MK.ARGUS, (c, t, u, lt) => {
  const blink = (Math.floor(t * 23) % 3 === 0) || u > .55;
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const h = h2(i, Math.floor(t * 12)); if (h > .55) continue; const x = h2(i + 3, Math.floor(t * 12)) * W, y = h2(i + 7, Math.floor(t * 12)) * H;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,60,40,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 6; k++) c.lineTo(x + (h2(i, k) - .5) * 300, y + k * 40); c.stroke(); c.restore(); }
  glitch(c, .9 * (1 - u * .6), t, 7);
  if (u > .3) txt(c, 'СИГНАЛ ПЕРЕХВАЧЕН', W / 2, 960, 46, '#ff3a2a', { glow: '#ff1a0a', gb: 30, ls: 6, a: (Math.floor(t * 10) % 2) ? 1 : .4 });
  scanlines(c, .2);
});
// ---------- Argus speaks from the dark ----------
const TURN = st('A2') - .4; // camera starts to move behind him
shot(MK.ARGUS, TURN, (c, t, u, lt) => {
  c.fillStyle = '#030202'; c.fillRect(0, 0, W, H);
  const k = ease(MK.ARGUS, MK.ARGUS + 1.6, t), S = lerp(3.4, 4.1, E.io(u));
  glow(c, 540, 820, 900, '#ff1a0a', .22 * k);
  smoke(c, 540, 1500, 1500, 900, t, 13, '40,8,6', .5 * k, 30);
  soldierHip(c, 'argus', 560, 1500 + (S - 3.4) * 60, S, -1, { ...PZ.stand, head: -.06 + Math.sin(t * .7) * .03, torso: .03, ua1: .25, el1: .5, ua2: .05, el2: .3 }, t,
    { style: who('argus', '#ff2a1e', { rimW: 3, faceGlow: .7 + talk(['A1', 'A2'], t) * 1.2 }) });
  if (k < 1) flash(c, 1 - k, '#030202');
  const e = talk(['A1', 'A2'], t); glow(c, 520, 560 + (S - 3.4) * -40, 260 + 200 * e, '#ff2a1e', .25 + .4 * e);
  if (Math.floor(t * 7) % 9 === 0) glitch(c, .25, t, 11);
  chroma(c, .3 + e * .6);
});
// ---------- behind him: the lab and the rocket ----------
shot(TURN, DUR + 1, (c, t, u, lt) => {
  const q = E.io(clamp((t - TURN) / 4.2)), tilt = ease(TURN + 1.2, MK.TITLE + 1.6, t);
  const cam = [lerp(4, 0, q), lerp(2.2, 3.5, q), lerp(14, 2, q)], look = [0, lerp(3, 40, tilt), -70];
  const img = W3.render('lab', t, { cam, look, fov: lerp(55, 48, q), bloom: .6, exposure: .85 });
  c.drawImage(img, 0, 0, W, H);
  // Argus silhouette from behind, leaving frame bottom-left as the camera passes
  const ak = 1 - ease(TURN + 1.6, TURN + 2.6, t), S = lerp(4.4, 6, q);
  if (ak > 0) { c.save(); c.globalAlpha = ak; soldierHip(c, 'argus', lerp(420, -200, q), 1560 + q * 400, S, 1, { ...PZ.stand, head: -.1 }, t, { style: who('argus', '#ff2a1e', { rimW: 4, faceGlow: 0, face: null }) }); c.restore(); }
  // the warning on the rocket
  const wk = ease(MK.ROCKET, MK.ROCKET + .5, t, 'out');
  if (wk > 0) { c.save(); c.globalAlpha = wk * (.7 + .3 * Math.sin(t * 8)); c.fillStyle = 'rgba(40,0,0,.7)'; c.beginPath(); rrect(c, 140, 300, 800, 90, 14); c.fill(); c.strokeStyle = '#ff2a1e'; c.lineWidth = 3; c.stroke();
    txt(c, '⚠ ЯДЕРНЫЙ ЗАРЯД · ЗАПУСК: —:—', 540, 345, 38, '#ff5a3a', { ls: 2 }); c.restore(); }
  // title
  const tk = ease(MK.TITLE, MK.TITLE + .6, t, 'out');
  if (tk > 0) { c.save(); c.globalAlpha = tk; const g = c.createLinearGradient(0, 1150, 0, 1700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = g; c.fillRect(0, 1150, W, 770); c.restore();
    txt(c, 'ПРОТОКОЛ:', 540, 1330, 64, '#fff', { a: tk, ls: 10, stroke: 8 });
    txt(c, 'АРГУС', 540, 1440, 150 * lerp(1.2, 1, tk), '#ff2a1e', { a: tk, ls: 14, glow: '#ff1a0a', gb: 40 });
    const k2 = ease(MK.TITLE + 1.2, MK.TITLE + 1.8, t); txt(c, 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ…', 540, 1560, 40, '#ffd2c0', { a: k2, ls: 6 }); }
  if (t < TURN + .25) flash(c, 1 - (t - TURN) / .25, '#000');
});
