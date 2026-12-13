// ===== №16 shots 1: prologue, archive, burn, war montage, run, Grok aims, scope POV =====
'use strict';
const TEAM = ['grok', 'gpt', 'gem', 'ds', 'cl'];
function bigEye(c, x, y, r, open, t, a = 1) { // Argus eye in the sky / on screens
  if (open <= 0 || a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y);
  glow(c, 0, 0, r * 2.6, '#ff2a14', .55 * open);
  c.save(); c.beginPath(); c.ellipse(0, 0, r, r * .52 * open, 0, 0, TAU); c.clip();
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#ff8a3a'); g.addColorStop(.35, '#e01a0e'); g.addColorStop(.8, '#5a0404'); g.addColorStop(1, '#1a0000');
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
  c.strokeStyle = 'rgba(255,160,90,.35)'; c.lineWidth = r * .01; for (let i = 0; i < 40; i++) { const a2 = i / 40 * TAU + t * .05; c.beginPath(); c.moveTo(Math.cos(a2) * r * .15, Math.sin(a2) * r * .15); c.lineTo(Math.cos(a2) * r * .9, Math.sin(a2) * r * .9); c.stroke(); }
  const pw = r * (.07 + .03 * Math.sin(t * 1.3)); c.fillStyle = '#080000'; c.beginPath(); c.ellipse(0, 0, pw, r * .5, 0, 0, TAU); c.fill();
  c.restore();
  c.strokeStyle = `rgba(255,90,50,${.8 * open})`; c.lineWidth = r * .025; c.beginPath(); c.ellipse(0, 0, r, r * .52 * open, 0, 0, TAU); c.stroke();
  c.restore();
}
function logoOrb(c, key, x, y, r, k, t) { // glowing logo light
  if (k <= 0) return; const F = FACES[key]; c.save(); c.globalAlpha = clamp(k);
  c.globalCompositeOperation = 'lighter'; c.drawImage(F.glow, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
  c.globalCompositeOperation = F.add ? 'lighter' : 'source-over'; if (F.tint) c.drawImage(F.tint, x - r / 2, y - r / 2, r, r); c.drawImage(F.core, x - r / 2, y - r / 2, r, r);
  c.restore();
}
const FKEY = { grok: 'grok', gpt: 'gpt', gem: 'gemini', ds: 'deepseek', cl: 'claude', al: 'alisa', dv: 'dv' };
// ---------- 1. 2031: the lab where Argus is born ----------
shot(0, st('P2') - .05, (c, t, u, lt) => {
  const z = 1 + lt * .02; c.translate(W / 2, 980); c.scale(z, z); c.translate(-W / 2, -980);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02040a'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200);
  const red = ease(6.3, 7.4, t); const coreCol = mixHex('#8fd0ff', '#ff3a1e', red);
  // floor + rings
  c.fillStyle = '#05080e'; c.fillRect(-100, 1300, W + 200, 800);
  for (let i = 0; i < 5; i++) { c.strokeStyle = rgba(coreCol, .5 - i * .08); c.lineWidth = 3; c.beginPath(); c.ellipse(W / 2, 1300, 160 + i * 90, 34 + i * 18, 0, 0, TAU); c.stroke(); }
  // code rings around the core
  c.save(); c.translate(W / 2, 900); c.font = '700 22px Montserrat'; c.fillStyle = rgba(coreCol, .6);
  for (let k = 0; k < 3; k++) { const R = 220 + k * 70; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU + t * (.3 - k * .12); c.save(); c.rotate(a); c.fillText(h2(i, k) > .5 ? '1' : '0', R, 0); c.restore(); } }
  c.restore();
  // logos pulled into the core
  const keys = ['gpt', 'grok', 'claude', 'gemini', 'deepseek', 'alisa', 'dv'];
  keys.forEach((k, i) => { const p = ease(1.2 + i * .45, 3.6 + i * .45, t, 'in'); if (p >= 1) return; const a = i / 7 * TAU + p * 2.2, r = 520 * (1 - p);
    logoOrb(c, k, W / 2 + Math.cos(a) * r, 900 + Math.sin(a) * r * .8, 90 * (1 - p * .6), (1 - p) * ease(.6 + i * .3, 1.4 + i * .3, t), t); });
  // core
  const pulse = 1 + .05 * Math.sin(t * 6) + .25 * ease(4.5, 6.2, t);
  glow(c, W / 2, 900, 520 * pulse, coreCol, .55); glow(c, W / 2, 900, 200 * pulse, '#ffffff', .6 * (1 - red * .6));
  c.fillStyle = mixHex('#dff4ff', '#ff6a3a', red); c.beginPath(); c.arc(W / 2, 900, 120 * pulse, 0, TAU); c.fill();
  bigEye(c, W / 2, 900, 118 * pulse, ease(6.4, 7.3, t, 'out'), t);
  // scientists (backs to camera, silhouettes)
  for (let i = 0; i < 6; i++) { const x = 120 + i * 170 + (i > 2 ? 60 : 0), sc = .95 + (i % 2) * .15; soldierAt(c, null, x, 1420 + (i % 2) * 40, sc, i < 3 ? 1 : -1, PZ.look, t, { style: { ...civ(i, coreCol), jacket: '#c9d2da', hair: '#1a1410' } }); }
  fogBand(c, 1250, coreCol, .25);
  txt(c, '2031', W / 2, 330, 150, '#fff', { f: 'Unbounded', glow: rgba(coreCol, .8), gb: 40, a: ease(.5, 1.6, t) * (1 - ease(5.6, 6.6, t)) });
  if (t > 6.4 && t < 7.0) glitch(c, 1 - (t - 6.4) / .6, t);
});
function fogBand(c, y, col, a) { const g = c.createLinearGradient(0, y - 300, 0, y + 300); g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, y - 300, W, 600); c.restore(); }
// ---------- 2. the city turns red, Argus declares war ----------
shot(st('P2') - .05, MK.LIGHTS, (c, t, u, lt) => {
  const z = 1.05 + lt * .012; c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  const red = ease(st('P2') + .3, st('P2') + 4.5, t);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02030a'); g.addColorStop(.6, mixHex('#0a1428', '#3a0806', red)); g.addColorStop(1, mixHex('#1a2a48', '#8a1a0c', red)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .5 + .3 * red; c.drawImage(SET.clouds, -lt * 20, -60, 1600, 1100); c.restore();
  bigEye(c, W / 2, 520, 300, ease(st('P2') + 1.2, st('P2') + 3.4, t, 'out'), t, .95);
  for (let i = 0; i < 3; i++) { drawSkyline(c, i, 300 + i * 500 + lt * (8 + i * 10), [1500, 1680, 1900][i], [.55, .7, .9][i], t, { noFire: t < en('P2') - .6 });
    c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); }
  // red wave over the city
  c.save(); c.globalCompositeOperation = 'multiply'; const rr = 2200 * red; const rg = c.createRadialGradient(W / 2, 1500, rr * .7, W / 2, 1500, rr + 1);
  rg.addColorStop(0, 'rgba(255,60,40,1)'); rg.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.restore();
  // drones rising out of the city
  for (let i = 0; i < 16; i++) { const k = ease(st('P2') + 3 + i * .12, st('P2') + 7 + i * .12, t); if (k <= 0) continue; drone2d(c, 80 + h2(i, 4) * 920, 1600 - k * (900 + 400 * h2(i, 5)), .45 + .3 * h2(i, 6), t, 1); }
  // first strike
  const tb = en('P2') - .5; if (t > tb) { boom(c, 760, 1520, 520, t - tb); flash(c, .6 * (1 - ease(tb, tb + .4, t)), '#ffb070'); }
  embers(c, t, 40 * red, [0, 900, W, 1000], 3);
});
// ---------- 3. seven lights ----------
shot(MK.LIGHTS, MK.MEM, (c, t, u, lt) => {
  c.fillStyle = '#020204'; c.fillRect(0, 0, W, H);
  const order = ['grok', 'gpt', 'cl', 'gem', 'ds', 'al', 'dv'], names = ['GROK', 'CHATGPT', 'CLAUDE', 'GEMINI', 'DEEPSEEK', 'АЛИСА', 'DARK VISION'];
  const t0 = st('P3') - .1, dt = (en('P3') - st('P3')) / 7.5;
  order.forEach((id, i) => { const k = ease(t0 + i * dt, t0 + i * dt + .25, t, 'out'), a = Math.PI * (1.12 + i / 6 * .76);
    const x = W / 2 + Math.cos(a) * 420, y = 1050 + Math.sin(a) * 420 * .9 + 120;
    const fl = .9 + .1 * n1(t * 7 + i * 3);
    glow(c, x, y, 260 * k, COLS[id], .5 * k * fl); logoOrb(c, FKEY[id], x, y, 120 * (.6 + .4 * k), k * fl, t);
    txt(c, names[i], x, y + 108, 26, COLS[id], { w: 800, ls: 3, a: k }); });
  embers(c, t, 50, [0, 600, W, 1200], 7);
  txt(c, '7', W / 2, 1180, 260, 'rgba(255,255,255,.06)', { f: 'Unbounded' });
});
// ---------- 4. archive: episode 1 ----------
EPMAP.push([MK.MEM, st('P5') + .3, 1.4, 4.9], [st('P5') + .3, st('P5') + 2.4, 5.0, 9.4], [st('P5') + 2.4, MK.BURN, 10.6, 12.5]);
function archive(c, t, s) {
  const im = ep1Frame(s); const j = n1(t * 30) * 3;
  if (im.complete && im.naturalWidth) { c.save(); c.filter = 'grayscale(.55) sepia(.35) contrast(1.1) brightness(.9)'; c.drawImage(im, j, n1(t * 27 + 5) * 3, W, H); c.restore(); }
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(120,170,255,.25)'; c.fillRect(0, 0, W, H); c.restore();
  scanlines(c, .1);
  c.save(); c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) { if (h2(Math.floor(t * 24), i) > .7) c.fillRect(h2(Math.floor(t * 24), i + 9) * W, 0, 2, H); } c.restore();
  c.save(); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); rrect(c, 60, 230, 620, 96, 14); c.fill(); c.restore();
  txt(c, 'АРХИВ · ГОД 2026', 90, 258, 26, '#ff5a4a', { al: 'left', w: 800, ls: 3 }); txt(c, 'СЕРИЯ №1 «НОЖ И ВЕРЁВКА»', 90, 298, 30, '#fff', { al: 'left' });
  if (Math.floor(t * 2) % 2) { c.fillStyle = '#ff3030'; c.beginPath(); c.arc(1000, 278, 12, 0, TAU); c.fill(); }
}
shot(MK.MEM, MK.BURN, (c, t, u, lt) => { archive(c, t, epAt(t)); flash(c, 1 - ease(MK.MEM, MK.MEM + .35, t), '#fff'); });
// ---------- 5. the frame burns away -> war ----------
const BURN = (() => { const w = 270, h = 480, n = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) n[y * w + x] = fbm2(x / 40, y / 40, 4) * .7 + (1 - Math.hypot(x / w - .5, (y / h - .62) * 1.2)) * .5; const cv2 = mkCanvas(w, h), cv3 = mkCanvas(w, h); return { w, h, n, m: cv2, e: cv3 }; })();
const FBUF = mkCanvas(W, H), FB = FBUF.getContext('2d');
shot(MK.BURN, MK.WAR, (c, t, u, lt) => {
  warWide(c, t, MK.WAR - .2);
  const th = 1.05 - u * 1.25; // pixels with noise > th are burned
  const { w, h, n, m, e } = BURN, mg = m.getContext('2d'), eg = e.getContext('2d'), mi = mg.createImageData(w, h), ei = eg.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const v = n[i] - th; mi.data[i * 4 + 3] = v > 0 ? 255 : 0; const ed = clamp(1 - Math.abs(v + .012) / .018); ei.data[i * 4] = 255; ei.data[i * 4 + 1] = 90 + 130 * ed * ed; ei.data[i * 4 + 2] = 30 + 60 * ed * ed * ed; ei.data[i * 4 + 3] = ed * 235; }
  mg.putImageData(mi, 0, 0); eg.putImageData(ei, 0, 0);
  FB.globalCompositeOperation = 'source-over'; FB.clearRect(0, 0, W, H); archive(FB, t, EPMAP[2][3]);
  FB.globalCompositeOperation = 'destination-out'; FB.imageSmoothingQuality = 'high'; FB.drawImage(m, 0, 0, W, H);
  c.drawImage(FBUF, 0, 0);
  c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingQuality = 'high'; c.drawImage(e, 0, 0, W, H); c.globalAlpha = .6; c.drawImage(e, -6, -6, W + 12, H + 12); c.restore();
  embers(c, t, 80, [0, 0, W, H], 11);
});
// ---------- 6. war montage ----------
const BOMBS = [[0, 820, 1480, 560], [.5, 320, 1500, 420], [.9, 1000, 1440, 380], [1.5, 560, 1520, 700], [2.1, 180, 1470, 460], [2.6, 880, 1500, 520], [3.2, 440, 1480, 640]];
function warWide(c, t, t0) {
  const lt = t - t0, sh = shakeAt(t, BOMBS.map(b => [t0 + b[0] + .05, 16 * b[3] / 600, 5]));
  c.save(); c.translate(sh.x, sh.y);
  const z = 1.04 + lt * .01; c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  drawWarSky(c, t, { x: lt * 30 });
  // searchlights
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + Math.sin(t * .6 + i * 2) * .5, x = 200 + i * 340;
    c.fillStyle = 'rgba(255,230,200,.05)'; c.beginPath(); c.moveTo(x, 1500); c.lineTo(x + Math.cos(a - .05) * 1800, 1500 + Math.sin(a - .05) * 1800); c.lineTo(x + Math.cos(a + .05) * 1800, 1500 + Math.sin(a + .05) * 1800); c.fill(); } c.restore();
  drawSkyline(c, 0, 200 + lt * 10, 1400, .6, t);
  // AA tracers arcing up
  for (let i = 0; i < 14; i++) { const ph = (t * .9 + h2(i, 2)) % 1, x0 = 100 + h2(i, 3) * 900; tracer(c, x0, 1500, x0 + (h2(i, 4) - .5) * 600, 300 + h2(i, 5) * 300, ph, '255,120,60', 3); }
  drawSkyline(c, 1, 600 + lt * 18, 1620, .72, t);
  // bombers pass and drop bombs
  for (let i = 0; i < 3; i++) { const x = W + 300 - (lt + .4 * i) * 420, y = 420 + i * 120; jet2d(c, x, y, .9 - i * .15, -1, t); }
  for (const [d, bx, by, bs] of BOMBS) { const tb = t0 + d, fall = t - (tb - .7); if (fall > 0 && fall < .7) { const y = lerp(500, by - 80, E.in(fall / .7)); c.fillStyle = '#0a0606'; c.beginPath(); c.ellipse(bx, y, 7, 18, 0, 0, TAU); c.fill(); }
    boom(c, bx, by, bs, t - tb); }
  drawSkyline(c, 2, 1100 + lt * 30, 1940, .95, t);
  ash(c, t, 70, 3, .45); embers(c, t, 70, [0, 700, W, 1300], 5);
  c.restore();
}
shot(MK.WAR, MK.WAR3, (c, t) => { warWide(c, t, MK.WAR - .2); });
shot(MK.WAR3, MK.RUN, (c, t, u, lt) => { // street level: a tower collapses, a close blast
  const tb = MK.WAR3 + .9, sh = shakeAt(t, [[tb, 34, 3.5], [MK.WAR3 + .1, 10, 4]]);
  c.save(); c.translate(sh.x, sh.y);
  drawWarSky(c, t, { x: 400 });
  drawSkyline(c, 1, 300 + lt * 40, 1350, .8, t);
  // collapsing tower
  const cu = ease(MK.WAR3, MK.WAR3 + 2.2, t, 'in');
  c.save(); c.translate(620, 1450 + cu * 500); c.rotate(cu * .35); c.fillStyle = '#0c0707'; c.fillRect(-150, -1100, 300, 1100);
  c.fillStyle = 'rgba(255,140,60,.5)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 30; j++) if (h2(i, j) < .18) c.fillRect(-130 + i * 30, -1080 + j * 36, 14, 18); c.restore();
  smoke(c, 620, 1500, 280, 900, t * 1.5, 4, '60,48,44', .7 * cu, 0);
  drawStreet(c, 800 + lt * 60, 1500, 1.1, t);
  boom(c, 380, 1640, 900, t - tb);
  // civilians fleeing in the foreground
  for (let i = 0; i < 4; i++) { const g = gaitPose('run', lt * 1.6 + i * .27); const x = 1100 - (lt * 380 + i * 160) % 1400; soldierAt(c, null, x, 1760 + i * 12, .62, -1, null, t, { gait: 'run', phase: lt * 1.6 + i * .27, style: civ(i, '#ff7a30'), upper: i % 2 ? { ua1: 2.5, el1: 1.6 } : {} }); }
  ash(c, t, 90, 4, .55); embers(c, t, 90, [0, 600, W, 1300], 6);
  c.restore();
  flash(c, .7 * (1 - ease(tb, tb + .3, t)) * (t > tb), '#ffd0a0');
});
// ---------- 7. the five run, Grok stops ----------
const RUNSP = 1.45; // gait cycles per second
shot(MK.RUN, MK.AIM, (c, t, u, lt) => {
  const s = 1.3, gx = gaitRoot('run', lt * RUNSP).gx * s; // Grok's ground travel
  const stop = MK.RUN + 1.85, stopK = ease(stop - .2, stop + .35, t);
  const camX = gaitRoot('run', Math.min(lt, stop - MK.RUN + .3 * stopK) * RUNSP).gx * s, sh = shakeAt(t, [[MK.RUN + .6, 14, 4], [MK.RUN + 1.7, 18, 4]]);
  c.save(); c.translate(sh.x, sh.y);
  drawWarSky(c, t, { x: camX });
  drawSkyline(c, 0, camX * .15, 1250, .55, t); drawSkyline(c, 1, camX * .3, 1420, .7, t);
  boom(c, 900 - camX * .3 % 600, 1420, 520, t - MK.RUN - .5, { noDebris: true });
  drawSkyline(c, 2, camX * .55, 1560, .8, t, { noFire: true });
  drawStreet(c, camX, 1480, 1, t);
  const gy = 1600;
  TEAM.slice(1).forEach((id, i) => { const ph = lt * RUNSP + .2 + i * .23;
    const xx = 560 - i * 190 + (gaitRoot('run', ph).gx - gaitRoot('run', lt * RUNSP).gx) * s * 1.3 + (t > stop ? (t - stop) * 520 : 0);
    soldierAt(c, id, xx, gy + (i % 2) * 18, s * (1 - .03 * i), 1, null, t, { gait: 'run', phase: ph, style: who(id, '#ff8a40') }); });
  // Grok in front: runs, skids, drops into a kneeling aim
  const gp = gaitPose('run', Math.min(lt, stop - MK.RUN) * RUNSP).pose;
  const pose = t < stop ? gp : sLerp(gp, PZ.kneelAim, E.out(inv(stop, stop + .45, t)));
  soldierAt(c, 'grok', 800, gy + 20, s * 1.08, 1, pose, t, { style: who('grok', '#ff8a40'), aimA: .3 * stopK, gait: t < stop ? 'run' : null, phase: lt * RUNSP, wind: 1.4 });
  if (t > stop && t < stop + .5) smoke(c, 820, gy + 30, 60, 120, t * 4, 2, '90,70,60', .6 * (1 - (t - stop) / .5), -200);
  for (let i = 0; i < 6; i++) tracer(c, 1200, 900 + i * 80, -100, 1300 + i * 40, ((t * 1.3 + i * .17) % 1), '255,90,40', 3);
  ash(c, t, 60, 8, .5); embers(c, t, 60, [0, 800, W, 1100], 8);
  c.restore();
  speedLines(c, W / 2, H / 2, t, .35 * (1 - stopK), '255,220,180');
});
// ---------- 8. close-up: Grok with the sniper rifle ----------
shot(MK.AIM, MK.SCOPE, (c, t, u, lt) => {
  const zin = ease(MK.SCOPE - .45, MK.SCOPE, t, 'in');
  const z = 1 + lt * .03 + zin * 5;
  drawWarSky(c, t, { x: 900 });
  blurred(c, g => drawSkyline(g, 1, 900, 1500, .7, t, { noFire: false }));
  // bokeh embers
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = h2(i, 1) * W, y = (h2(i, 2) * H - t * 40 * (1 + h2(i, 3))) % H + H * (h2(i, 2) * H - t * 40 * (1 + h2(i, 3)) < 0); c.globalAlpha = .25 + .3 * h2(i, 4); c.drawImage(TEX.dot, x - 30, y - 30, 60 + 40 * h2(i, 5), 60 + 40 * h2(i, 5)); } c.restore();
  // scope eyepiece target point in screen space (zoom into it)
  const S = 4.3, pose = { ...PZ.kneelAim, head: .32, torso: .22 };
  const hx = 330 + lt * 6, hy = 1560, R0 = sRig({ x: 0, y: 0, s: S, dir: 1, pose }), ex = hx + R0.head[0] + 60, ey = hy + R0.head[1] - 40;
  c.save(); c.translate(ex, ey); c.scale(z, z); c.translate(-ex, -ey);
  soldierHip(c, 'grok', hx, hy, S, 1, pose, t, { style: who('grok', '#ff9a50', { rimW: 4 }), aimA: .16, twoHand: true, gripAt: [R0.sh[0] + 14 * S, R0.sh[1] + 16 * S], wind: 1.6 });
  c.restore();
  ash(c, t, 50, 12, .6);
  flash(c, zin * .9, '#000');
});
// ---------- 9. scope POV: down the bomber ----------
shot(MK.SCOPE, MK.GATHER, (c, t, u, lt) => {
  const ts = MK.SHOT, hit = ts + .28;
  const kick = t > ts ? Math.exp(-(t - ts) * 7) : 0;
  const sway = [n1(t * .8) * 18, n1(t * .7 + 9) * 14 - kick * 120];
  // magnified world: bomber flies across; when hit -> burns and falls
  c.save(); c.translate(sway[0], sway[1]);
  c.translate(W / 2, H / 2); c.scale(1.9, 1.9); c.translate(-W / 2, -H / 2);
  drawWarSky(c, t, { x: lt * 40 });
  drawSkyline(c, 0, 400 + lt * 15, 1700, .6, t);
  const jx = W / 2 + 160 - Math.min(lt, hit - MK.SCOPE) * 120 - Math.max(0, t - hit) * 220, jy = H / 2 - 40 + Math.max(0, t - hit) ** 2 * 260;
  jet2d(c, jx, jy, .55, -1, t, { rot: Math.max(0, t - hit) * .5, fire: t > hit });
  if (t > hit) boom(c, jx, jy + 30, 300, t - hit, { noRing: true });
  if (t > ts && t < hit) tracer(c, W / 2, H / 2 + 500, jx, jy, (t - ts) / (hit - ts) + .18, '255,210,140', 3);
  c.restore();
  // scope mask + reticle
  const cx = W / 2, cy = H / 2, R = 470;
  c.save(); c.fillStyle = '#000'; c.beginPath(); c.rect(0, 0, W, H); c.arc(cx, cy, R, 0, TAU, true); c.fill();
  const vg = c.createRadialGradient(cx, cy, R * .75, cx, cy, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = vg; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(10,10,10,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx - 40, cy); c.moveTo(cx + 40, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy - R); c.lineTo(cx, cy - 40); c.moveTo(cx, cy + 40); c.lineTo(cx, cy + R); c.stroke();
  c.lineWidth = 10; c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx - 180, cy); c.moveTo(cx + 180, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy + 180); c.lineTo(cx, cy + R); c.stroke();
  for (let i = -4; i <= 4; i++) if (i) { c.fillStyle = 'rgba(10,10,10,.9)'; c.beginPath(); c.arc(cx + i * 36, cy, 4, 0, TAU); c.arc(cx, cy + i * 36, 4, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(255,60,40,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.stroke();
  c.restore();
  txt(c, `ДИСТ ${Math.round(1240 - lt * 30)} М`, cx + 250, cy + 330, 26, 'rgba(255,200,120,.9)', { w: 800, ls: 2 });
  txt(c, 'ВЕТЕР 4 М/С', cx - 250, cy + 330, 26, 'rgba(255,200,120,.9)', { w: 800, ls: 2 });
  if (t > hit + .5) { const k = ease(hit + .5, hit + .8, t, 'oBack'); c.save(); c.globalAlpha = clamp(k); c.translate(cx, cy - 330); c.scale(k, k); txt(c, 'ЦЕЛЬ ПОРАЖЕНА', 0, 0, 48, '#ff5a3a', { glow: '#ff2a14', ls: 4 }); c.restore(); }
  flash(c, kick * .6, '#fff2d0');
  flash(c, 1 - ease(MK.SCOPE, MK.SCOPE + .25, t), '#000');
});
