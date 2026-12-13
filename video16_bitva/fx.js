// ===== №16: effects — fire, smoke, embers, keyed explosion footage, tracers, lasers, heal/EMP pulses, scope, glitch, grade =====
'use strict';
const BOOM = []; // keyed explosion footage frames (30 fps), media/boom/001..225.png
const BOOM_N = 225;
function loadBoom() {
  return Promise.all([...Array(BOOM_N).keys()].map(i => new Promise(res => { const im = new Image(); im.onload = () => { BOOM[i] = im; res(); }; im.onerror = () => res(); im.src = `media/boom/${String(i + 1).padStart(3, '0')}.png`; })));
}
// explosion: footage + flash + shockwave + debris. age in seconds since detonation. size = footage width in px.
function boom(c, x, y, size, age, o = {}) {
  if (age < 0 || age > 7) return;
  const k = o.speed || 1, f = Math.floor(age * 30 * k) + (o.skip || 0);
  // white-hot flash
  if (age < .35) {
    const a = 1 - age / .35; c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y - size * .2, 0, x, y - size * .2, size * 1.2);
    g.addColorStop(0, `rgba(255,245,210,${.95 * a})`); g.addColorStop(.25, `rgba(255,170,60,${.6 * a})`); g.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = g; c.fillRect(x - size * 1.3, y - size * 1.5, size * 2.6, size * 2.6); c.restore();
  }
  // shockwave ring on the ground
  if (age < .6 && !o.noRing) { const u = age / .6; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,220,170,${.5 * (1 - u)})`; c.lineWidth = 10 * (1 - u) + 2;
    c.beginPath(); c.ellipse(x, y, size * (.2 + 1.4 * u), size * (.05 + .3 * u), 0, 0, TAU); c.stroke(); c.restore(); }
  const im = BOOM[Math.min(BOOM_N - 1, f)];
  if (im && f < BOOM_N) {
    const w = size, h = size * im.height / im.width;
    c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.flip) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
    c.drawImage(im, x - w / 2, y - h * .96, w, h);
    // extra additive pass on the bright core early on
    if (age < 1.6) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45 * (1 - age / 1.6) * (o.alpha ?? 1); c.drawImage(im, x - w / 2, y - h * .96, w, h); }
    c.restore();
  }
  // flying debris
  if (!o.noDebris && age < 2.2) { c.save(); for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (h2(i, x | 0) - .5) * 2.4, v = size * (.9 + 1.3 * h2(i, 7)), tt = age;
    const px = x + Math.cos(a) * v * tt, py = y - size * .15 + Math.sin(a) * v * tt + 900 * tt * tt * (size / 600);
    const r = (3 + 7 * h2(i, 3)) * size / 500; c.fillStyle = i % 3 ? '#14110f' : `rgba(255,${150 + 80 * h2(i, 1) | 0},60,${clamp(1 - tt / 1.2)})`;
    c.save(); c.translate(px, py); c.rotate(tt * 9 * (h2(i, 4) - .5)); c.fillRect(-r, -r * .6, r * 2, r * 1.2); c.restore();
  } c.restore(); }
}
// procedural fire: flickering tongues. (x,y) = base centre, w = width, h = height
function fire(c, x, y, w, h, t, seed = 0, k = 1) {
  if (k <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g0 = c.createRadialGradient(x, y - h * .3, 0, x, y - h * .3, Math.max(w, h) * 1.2);
  g0.addColorStop(0, `rgba(255,140,40,${.35 * k})`); g0.addColorStop(1, 'rgba(255,60,10,0)');
  c.fillStyle = g0; c.fillRect(x - w * 1.5, y - h * 1.6, w * 3, h * 2);
  const N = 7;
  for (let i = 0; i < N; i++) {
    const u = (i + .5) / N - .5, ph = t * (2.2 + h2(i, seed) * 1.6) + seed * 3 + i * 1.7;
    const hh = h * (.55 + .45 * (1 - Math.abs(u) * 1.6)) * (.75 + .35 * n1(ph)), ww = w / N * 1.9;
    const bx = x + u * w, sway = n1(ph * .7 + 40) * ww * .8;
    for (const [col, sc] of [[`rgba(255,70,15,${.55 * k})`, 1], [`rgba(255,150,40,${.6 * k})`, .7], [`rgba(255,230,150,${.55 * k})`, .38]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(bx - ww * sc / 2, y);
      c.bezierCurveTo(bx - ww * sc * .7, y - hh * sc * .45, bx + sway * .6 - ww * sc * .15, y - hh * sc * .8, bx + sway, y - hh * sc);
      c.bezierCurveTo(bx + sway * .5 + ww * sc * .2, y - hh * sc * .7, bx + ww * sc * .7, y - hh * sc * .4, bx + ww * sc / 2, y); c.fill();
    }
  }
  c.restore();
}
// rising smoke column made of soft puffs (dark), drift = wind
function smoke(c, x, y, w, h, t, seed = 0, col = '20,16,16', a = .55, drift = 60) {
  c.save();
  for (let i = 0; i < 14; i++) {
    const life = ((t * .12 + i / 14 + h2(i, seed)) % 1), r = w * (.4 + life * 1.4);
    const px = x + n1(i * 3.1 + seed + t * .3) * w * .3 + drift * life * life * 3, py = y - life * h;
    c.globalAlpha = a * Math.sin(life * Math.PI) * .8;
    c.drawImage(TINT.smoke(col), px - r, py - r, r * 2, r * 2);
  }
  c.restore();
}
const TINT = { _s: {}, smoke(col) { if (!this._s[col]) { const cc = mkCanvas(128, 128), g = cc.getContext('2d'); const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, `rgba(${col},1)`); rg.addColorStop(.5, `rgba(${col},.6)`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); this._s[col] = cc; } return this._s[col]; } };
// embers / ash drifting up (screen space)
function embers(c, t, n = 60, area = [0, 0, W, H], seed = 1, col = [255, 150, 60], up = 160) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const life = (t * (.15 + .1 * h2(i, seed)) + h2(i, seed + 1)) % 1;
    const x = area[0] + h2(i, seed + 2) * area[2] + n1(t * .8 + i) * 40, y = area[1] + area[3] - life * (area[3] + up);
    const r = 1.2 + 2.6 * h2(i, seed + 3), fl = .5 + .5 * n1(t * 9 + i * 3);
    c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${.85 * fl * Math.sin(life * Math.PI)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.restore();
}
function ash(c, t, n = 80, seed = 3, a = .5) { // grey falling ash
  c.save();
  for (let i = 0; i < n; i++) { const life = (t * (.05 + .05 * h2(i, seed)) + h2(i, seed + 1)) % 1;
    const x = (h2(i, seed + 2) * W + n1(t * .4 + i) * 80 + t * 20) % W, y = -20 + life * (H + 40), r = 1.5 + 3 * h2(i, seed + 3);
    c.fillStyle = `rgba(150,140,135,${a * (.4 + .6 * h2(i, 9))})`; c.beginPath(); c.ellipse(x, y, r, r * .6, t + i, 0, TAU); c.fill(); }
  c.restore();
}
function tracer(c, x1, y1, x2, y2, u, col = '255,200,120', w = 4) { // bullet streak travelling a->b (u = 0..1)
  if (u < 0 || u > 1) return;
  const L = .18, a = clamp(u - L), b = u;
  const ax = lerp(x1, x2, a), ay = lerp(y1, y2, a), bx = lerp(x1, x2, b), by = lerp(y1, y2, b);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  c.strokeStyle = `rgba(${col},.35)`; c.lineWidth = w * 3.5; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
  c.strokeStyle = `rgba(255,255,235,.95)`; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.restore();
}
function laser(c, x1, y1, x2, y2, k, t, col = '#5b7bff') { // thick energy beam
  if (k <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const j = n1(t * 40) * 3;
  for (const [w, a, cc] of [[70, .18, col], [38, .35, col], [18, .8, '#cfe0ff'], [7, 1, '#ffffff']]) {
    c.strokeStyle = rgba(cc, a * k); c.lineWidth = w * k + j; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  // crawling energy along the beam
  const L = Math.hypot(x2 - x1, y2 - y1), nx = (x2 - x1) / L, ny = (y2 - y1) / L;
  c.strokeStyle = rgba('#ffffff', .7 * k); c.lineWidth = 2;
  for (let i = 0; i < 6; i++) { c.beginPath(); for (let s = 0; s <= 20; s++) { const d = s / 20 * L, o = n1(t * 25 + i * 7 + s * .7) * 22 * k; const px = x1 + nx * d - ny * o, py = y1 + ny * d + nx * o; s ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  const g = c.createRadialGradient(x2, y2, 0, x2, y2, 160 * k); g.addColorStop(0, rgba('#ffffff', .9 * k)); g.addColorStop(.3, rgba(col, .6 * k)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x2 - 200, y2 - 200, 400, 400);
  c.restore();
}
function pulseRing(c, x, y, u, R, col, w = 30, squash = .35) { // expanding ring (heal / EMP), u = 0..1
  if (u <= 0 || u >= 1) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [k, a] of [[1, .25], [.55, .55], [.2, .9]]) { c.strokeStyle = rgba(col, a * (1 - u)); c.lineWidth = w * k * (1 - u * .5); c.beginPath(); c.ellipse(x, y, R * E.o3(u), R * E.o3(u) * squash, 0, 0, TAU); c.stroke(); }
  c.restore();
}
function glow(c, x, y, r, col, a = 1) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.4, rgba(col, a * .35)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
// ---- aircraft (2D silhouettes) ----
function jet2d(c, x, y, s, dir, t, o = {}) { // Argus bomber/fighter silhouette with red eye + engine glow
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.rotate(o.rot || 0);
  c.fillStyle = o.col || '#0b0a0c';
  c.beginPath(); c.moveTo(120, 0); c.lineTo(70, -12); c.lineTo(-90, -14); c.lineTo(-120, -40); c.lineTo(-140, -40); c.lineTo(-120, -6); c.lineTo(-130, 10); c.lineTo(-90, 12); c.lineTo(60, 14); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(20, 4); c.lineTo(-40, 60); c.lineTo(-70, 60); c.lineTo(-40, 4); c.fill(); // wing
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = 'rgba(255,40,20,.95)'; c.beginPath(); c.ellipse(86, -3, 8, 4, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(-135, 2, 0, -135, 2, 60); g.addColorStop(0, 'rgba(255,190,120,.9)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(-200, -50, 120, 100);
  if (o.fire) { c.globalCompositeOperation = 'source-over'; c.restore(); fire(c, x - 40 * s * dir, y, 70 * s, 110 * s, t, 9); smoke(c, x - 60 * s * dir, y - 20 * s, 50 * s, 300 * s, t, 3, '30,26,26', .5, -200 * dir); return; }
  c.restore();
}
function drone2d(c, x, y, s, t, k = 1) { // Argus quad drone with red eye
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#0c0b0d'; c.beginPath(); rrect(c, -40, -12, 80, 24, 10); c.fill();
  for (const sx of [-1, 1]) { c.fillRect(sx * 30 - 4, -22, 8, 14); c.globalAlpha = .55; c.beginPath(); c.ellipse(sx * 32, -24, 34, 4 + 2 * Math.sin(t * 60 + sx), 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,40,20,${k})`; c.beginPath(); c.arc(0, 2, 7, 0, TAU); c.fill(); glow(c, 0, 2, 40, '#ff2a14', .6 * k);
  c.restore();
}
// ---- screen effects ----
function grade(c, lift = '#1a0a06', gain = '#ffb070', k = .25) { // simple split-tone grade
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = k; c.fillStyle = gain; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighten'; c.globalAlpha = .5; c.fillStyle = lift; c.fillRect(0, 0, W, H); c.restore();
}
const GBUF = mkCanvas(W, H), GG = GBUF.getContext('2d');
function glitch(c, k, t, seed = 0) { // tear the frame into shifted slices with RGB split
  if (k <= 0) return;
  GG.clearRect(0, 0, W, H); GG.drawImage(c.canvas, 0, 0);
  const fr = Math.floor(t * 30);
  for (let i = 0; i < 10 * k; i++) { const y = h2(fr, i + seed) * H, hh = 10 + 120 * h2(fr, i + 50), dx = (h2(fr, i + 90) - .5) * 220 * k;
    c.drawImage(GBUF, 0, y, W, hh, dx, y, W, hh); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 * k;
  c.drawImage(GBUF, 12 * k, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ff3030'; c.globalAlpha = .12 * k; c.fillRect(0, 0, W, H); c.restore();
}
function chroma(c, k) { if (k <= 0) return; GG.clearRect(0, 0, W, H); GG.drawImage(c.canvas, 0, 0);
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .28 * k; c.drawImage(GBUF, -8 * k, 0, W + 16 * k, H); c.restore(); }
function flash(c, k, col = '#ffffff') { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
function bars(c, k) { if (k <= 0) return; const h = 150 * k; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }
function speedLines(c, cx, cy, t, k = 1, col = '255,255,255') { // anime focus lines toward a point
  if (k <= 0) return; c.save(); const fr = Math.floor(t * 30);
  for (let i = 0; i < 70; i++) { const a = h2(i, fr) * TAU, r0 = 380 + 260 * h2(i, fr + 1), r1 = 1500, w = 2 + 9 * h2(i, fr + 2);
    c.fillStyle = `rgba(${col},${(.12 + .3 * h2(i, fr + 3)) * k})`; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    c.lineTo(cx + Math.cos(a + w / r1) * r1, cy + Math.sin(a + w / r1) * r1); c.lineTo(cx + Math.cos(a - w / r1) * r1, cy + Math.sin(a - w / r1) * r1); c.fill(); }
  c.restore();
}
function scanlines(c, k = .08) { c.save(); c.fillStyle = `rgba(0,0,0,${k})`; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2); c.restore(); }
// ---- text ----
function txt(c, s, x, y, size, col = '#fff', o = {}) {
  c.save(); c.font = `${o.w || 900} ${size}px ${o.f || 'Montserrat'}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle';
  if (o.ls) c.letterSpacing = o.ls + 'px';
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.gb || 24; }
  if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || 'rgba(0,0,0,.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.globalAlpha = o.a ?? 1; c.fillStyle = col; c.fillText(s, x, y); c.restore();
}
function chip(c, x, y, label, sub, col, k = 1, icon) { // role / speaker plate that slides in
  if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); const off = (1 - E.oBack(clamp(k))) * -60;
  c.translate(x + off, y); c.font = '900 34px Montserrat'; const w1 = c.measureText(label).width; c.font = '800 24px Montserrat'; const w2 = sub ? c.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + (icon ? 110 : 50), h = sub ? 96 : 62;
  c.fillStyle = 'rgba(6,8,12,.78)'; c.beginPath(); rrect(c, 0, 0, w, h, 14); c.fill();
  c.fillStyle = col; c.fillRect(0, 0, 8, h);
  c.strokeStyle = rgba(col, .6); c.lineWidth = 2; c.beginPath(); rrect(c, 0, 0, w, h, 14); c.stroke();
  if (icon) { const sz = 58; c.drawImage(icon, 26, (h - sz) / 2, sz, sz); }
  const tx = icon ? 98 : 26;
  txt(c, label, tx, sub ? 32 : h / 2, 34, '#fff', { al: 'left' }); if (sub) txt(c, sub, tx, 68, 24, col, { al: 'left', w: 800, ls: 2 });
  c.restore();
}
const LBUF = mkCanvas(W / 4, H / 4), LG = LBUF.getContext('2d');
function blurred(c, draw, k = 4) { LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(0, 0, W, H); LG.setTransform(1 / k, 0, 0, 1 / k, 0, 0); draw(LG); c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(LBUF, 0, 0, W, H); c.restore(); }
