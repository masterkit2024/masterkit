// ===== №16: 2D sets — burning city skyline, ruined street, warehouse interior, DV capsule room, HQ =====
'use strict';
const SET = {};
function buildSets() {
  // ---- war sky clouds (tileable-ish band) ----
  { const cw = 1600, ch = 1100, cc = mkCanvas(cw, ch), g = cc.getContext('2d'), id = g.createImageData(cw / 2, ch / 2), d = id.data;
    for (let y = 0; y < ch / 2; y++) for (let x = 0; x < cw / 2; x++) {
      const u = x / (cw / 2) * 5, v = y / (ch / 2) * 4; let n = fbm2(u, v * 1.3, 5); n = clamp((n - .35) * 2.2);
      const i = (y * cw / 2 + x) * 4; d[i] = 30 + n * 60; d[i + 1] = 14 + n * 22; d[i + 2] = 12 + n * 14; d[i + 3] = 255 * clamp(n * 1.3); }
    const tmp = mkCanvas(cw / 2, ch / 2); tmp.getContext('2d').putImageData(id, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(tmp, 0, 0, cw, ch); SET.clouds = cc; }
  // ---- skyline layers ----
  SET.sky = [];
  const L = [{ n: 34, hmin: 260, hmax: 820, col: '#3a1712', win: .1, y: 0, seed: 11, w: [70, 180] }, { n: 26, hmin: 360, hmax: 1100, col: '#1e0d0b', win: .16, seed: 22, w: [110, 240] }, { n: 18, hmin: 500, hmax: 1300, col: '#0b0607', win: .22, seed: 33, w: [160, 320] }];
  for (const l of L) {
    const r = rng(l.seed), cw = 3600, ch = 1500, cc = mkCanvas(cw, ch), g = cc.getContext('2d'), B = []; let x = -40;
    while (x < cw) { const w = l.w[0] + r() * (l.w[1] - l.w[0]), h = l.hmin + r() * (l.hmax - l.hmin), broken = r() < .45, fireOn = r() < .35;
      B.push({ x, w, h, broken, fire: fireOn, fx: x + w * (.2 + .6 * r()), seed: r() * 100 });
      g.fillStyle = l.col; g.beginPath(); g.moveTo(x, ch);
      if (broken) { const steps = 6; g.lineTo(x, ch - h * (.7 + .3 * r())); for (let k = 1; k <= steps; k++) g.lineTo(x + w * k / steps, ch - h * (.55 + .45 * r())); }
      else { g.lineTo(x, ch - h); if (r() < .4) { g.lineTo(x + w * .45, ch - h); g.lineTo(x + w * .5, ch - h - 60 - r() * 80); g.lineTo(x + w * .55, ch - h); } g.lineTo(x + w, ch - h); }
      g.lineTo(x + w, ch); g.fill();
      // windows
      const cols = Math.floor(w / 26), rows = Math.floor(h / 34);
      for (let i = 0; i < cols; i++) for (let j = 1; j < rows; j++) { const q = r();
        if (q < l.win) { g.fillStyle = q < l.win * .35 ? 'rgba(255,170,70,.85)' : 'rgba(255,90,40,.5)'; g.fillRect(x + 8 + i * 26, ch - h + j * 34, 12, 16); }
        else if (q > .985) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x + 8 + i * 26, ch - h + j * 34, 12, 16); } }
      // structural holes
      if (broken && r() < .7) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); const hx = x + w * (.2 + .5 * r()), hy = ch - h * (.5 + .3 * r()); g.ellipse(hx, hy, w * .18, 40 + r() * 40, r(), 0, TAU); g.fill(); g.restore(); }
      x += w + (r() < .3 ? 20 + r() * 60 : 2); }
    SET.sky.push({ c: cc, B, col: l.col });
  }
  // ---- ruined street strip (foreground ground line at y=360 in a 900px strip) ----
  { const cw = 4200, ch = 900, cc = mkCanvas(cw, ch), g = cc.getContext('2d'), r = rng(5);
    const gr = g.createLinearGradient(0, 360, 0, ch); gr.addColorStop(0, '#2a1d19'); gr.addColorStop(1, '#0c0909'); g.fillStyle = gr; g.fillRect(0, 360, cw, ch - 360);
    g.strokeStyle = 'rgba(255,190,120,.14)'; g.lineWidth = 6; g.setLineDash([80, 70]); g.beginPath(); g.moveTo(0, 560); g.lineTo(cw, 560); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(0,0,0,${.3 + .4 * r()})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let px = r() * cw, py = 370 + r() * 500; g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - .5) * 60; py += (r() - .3) * 20; g.lineTo(px, py); } g.stroke(); }
    // craters
    for (let i = 0; i < 9; i++) { const x = r() * cw, y = 420 + r() * 300, w = 90 + r() * 160; g.fillStyle = '#080606'; g.beginPath(); g.ellipse(x, y, w, w * .22, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,140,80,.15)'; g.lineWidth = 3; g.stroke(); }
    // rubble chunks
    for (let i = 0; i < 380; i++) { const x = r() * cw, y = 360 + Math.pow(r(), 2) * 520, s = 4 + r() * 24 * (y / 600); g.fillStyle = `rgb(${20 + r() * 30 | 0},${16 + r() * 20 | 0},${14 + r() * 16 | 0})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y - s * .6); g.lineTo(x + s * 1.6, y + s * .1); g.lineTo(x + s * .4, y + s * .5); g.fill(); }
    SET.street = cc; }
  // street props: burned cars, broken poles, barriers (drawn dynamically so they parallax)
  SET.props = []; { const r = rng(9); for (let i = 0; i < 26; i++) SET.props.push({ x: i * 420 + r() * 200, k: ['car', 'pole', 'barrier', 'car', 'slab', 'pole'][Math.floor(r() * 6)], s: .8 + r() * .5, fire: r() < .45, seed: r() * 50 }); }
  // ---- warehouse interior ----
  { const cw = 2400, ch = 1920, cc = mkCanvas(cw, ch), g = cc.getContext('2d'), r = rng(44);
    const gr = g.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, '#0d0f12'); gr.addColorStop(.6, '#15181c'); gr.addColorStop(1, '#0a0b0d'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
    for (let x = 0; x < cw; x += 300) { g.fillStyle = '#0a0b0e'; g.fillRect(x, 0, 34, ch); g.fillStyle = 'rgba(120,130,150,.08)'; g.fillRect(x + 34, 0, 4, ch); }
    for (let i = 0; i < 4; i++) { // shelving racks
      const x0 = 80 + i * 600, y0 = 520; g.fillStyle = '#20252d'; g.fillRect(x0, y0, 12, 900); g.fillRect(x0 + 440, y0, 12, 900);
      for (let k = 0; k < 4; k++) { const y = y0 + 60 + k * 220; g.fillStyle = '#2b3038'; g.fillRect(x0, y, 452, 12);
        let cx = x0 + 16; while (cx < x0 + 420) { const bw = 60 + r() * 80, bh = 60 + r() * 120; g.fillStyle = ['#3a2e22', '#2f3a2c', '#2a2f3a', '#40301c'][Math.floor(r() * 4)]; g.fillRect(cx, y - bh, bw, bh);
          g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx, y - bh, bw, 8); if (r() < .4) { g.fillStyle = 'rgba(255,210,120,.25)'; g.fillRect(cx + 8, y - bh + 20, bw * .5, 10); } cx += bw + 6; } } }
    const fl = g.createLinearGradient(0, 1420, 0, ch); fl.addColorStop(0, '#1d2024'); fl.addColorStop(1, '#0b0c0e'); g.fillStyle = fl; g.fillRect(0, 1420, cw, ch - 1420);
    g.strokeStyle = 'rgba(255,200,60,.35)'; g.lineWidth = 10; g.setLineDash([60, 40]); g.beginPath(); g.moveTo(0, 1500); g.lineTo(cw, 1500); g.stroke(); g.setLineDash([]);
    SET.ware = cc; }
}
function drawWarSky(c, t, o = {}) {
  const k = o.red ?? 1;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e0506'); g.addColorStop(.45, mixHex('#2a1010', '#5a1a0e', k)); g.addColorStop(.75, mixHex('#3a2018', '#b03a14', k)); g.addColorStop(1, '#ff7a2a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const cx = ((o.x || 0) * .1 + t * 14) % 1600;
  c.save(); c.globalAlpha = .9;
  for (const [yy, sc, a] of [[-120, 1.2, .9], [260, 1, .7]]) { c.globalAlpha = a; for (let i = -1; i < 2; i++) c.drawImage(SET.clouds, i * 1600 * sc - cx * sc + (o.y || 0) * 0, yy + (o.y || 0) * .05, 1600 * sc, 1100 * sc); }
  c.restore();
  // fire glow under the clouds
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const x = ((i * 397 + 200) % W), y = H * .5 + i * 60; glow(c, x, y, 500, '#ff5a1a', .22 * (.7 + .3 * n1(t * 2 + i))); }
  c.restore();
}
// skyline layer i (0 far .. 2 near), screen offset ox, baseline y (screen), scale
function drawSkyline(c, i, ox, base, sc, t, o = {}) {
  const L = SET.sky[i], cw = L.c.width, ch = L.c.height, w = cw * sc, x0 = ((-ox % w) + w) % w - w;
  for (let x = x0; x < W; x += w) c.drawImage(L.c, x, base - ch * sc, w, ch * sc);
  // haze
  const hz = c.createLinearGradient(0, base - 500 * sc, 0, base); hz.addColorStop(0, 'rgba(255,90,30,0)'); hz.addColorStop(1, `rgba(255,90,30,${[.35, .22, .12][i]})`);
  c.fillStyle = hz; c.fillRect(0, base - 500 * sc, W, 500 * sc);
  if (o.noFire) return;
  for (const B of L.B) { if (!B.fire) continue; for (let x = x0; x < W; x += w) { const bx = x + B.fx * sc, by = base - B.h * sc * (B.broken ? .75 : 1);
    if (bx < -200 || bx > W + 200) continue;
    smoke(c, bx, by, 60 * sc * (i + 1), 900 * sc, t, B.seed, '18,12,12', .45 + i * .1, 120);
    fire(c, bx, by + 10 * sc, 70 * sc * (i + 1), 90 * sc * (i + 1), t, B.seed, .9); } }
}
function drawStreet(c, ox, top, sc, t, o = {}) { // ground strip with props; top = screen y of the horizon line of the strip
  const S = SET.street, w = S.width * sc, x0 = ((-ox % w) + w) % w - w;
  for (let x = x0; x < W; x += w) c.drawImage(S, x, top - 360 * sc, w, S.height * sc);
  if (o.noProps) return;
  for (const p of SET.props) { const px = ((p.x * sc - ox) % w + w) % w - 200; if (px < -400 || px > W + 400) continue; propS(c, px, top + 60 * sc, sc * p.s, p, t); }
}
function propS(c, x, y, s, p, t) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#0a0808';
  if (p.k === 'car') { c.beginPath(); c.moveTo(-150, 0); c.lineTo(-140, -50); c.lineTo(-80, -60); c.lineTo(-50, -100); c.lineTo(60, -102); c.lineTo(100, -60); c.lineTo(150, -52); c.lineTo(155, 0); c.fill();
    c.fillStyle = '#050404'; for (const wx of [-95, 95]) { c.beginPath(); c.arc(wx, 0, 26, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,120,50,.25)'; c.fillRect(-40, -92, 40, 30); }
  else if (p.k === 'pole') { c.save(); c.rotate(.35); c.fillRect(-6, -380, 12, 380); c.fillRect(-6, -380, 90, 10); c.restore(); }
  else if (p.k === 'barrier') { for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-160 + i * 110, 0); c.lineTo(-140 + i * 110, -70); c.lineTo(-80 + i * 110, -70); c.lineTo(-60 + i * 110, 0); c.fill(); } }
  else { c.save(); c.rotate(-.2); c.fillRect(-120, -60, 240, 60); c.fillStyle = '#151010'; for (let i = 0; i < 5; i++) c.fillRect(-110 + i * 48, -66, 6, 18); c.restore(); }
  c.restore();
  if (p.fire) fire(c, x + (p.k === 'car' ? 0 : 20) * s, y - 40 * s, 120 * s, 150 * s, t, p.seed, .9);
}
// cinematic rim-lit rubble pile in the extreme foreground (depth)
function foreRubble(c, x, y, s, t, col = '#ff7a30') {
  c.save(); c.translate(x, y); c.scale(s, s); const r = rng(77);
  c.fillStyle = '#040303'; c.beginPath(); c.moveTo(-400, 200); for (let i = 0; i <= 16; i++) c.lineTo(-400 + i * 50, -40 - 140 * Math.sin(i / 16 * Math.PI) * (.6 + .4 * r())); c.lineTo(400, 200); c.fill();
  c.strokeStyle = rgba(col, .35); c.lineWidth = 3; c.stroke();
  c.fillStyle = '#050404'; c.fillRect(-120, -260, 14, 220); c.save(); c.rotate(.5); c.fillRect(0, -200, 10, 200); c.restore();
  c.restore();
}
// ---- DV capsule room ----
function drawDVRoom(c, t, k = 1, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07050c'); g.addColorStop(1, '#0d0816'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // wall of monitors with live drone feeds
  const fr = Math.floor(t * 12);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) {
    const x = 40 + i * 255, y = 120 + j * 170, w = 235, h = 150, on = h2(i + j * 4, 3) > .1;
    c.fillStyle = '#020204'; c.fillRect(x - 6, y - 6, w + 12, h + 12);
    if (!on) continue;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const rr = rng(i * 7 + j * 31); c.fillStyle = '#1a0a08'; c.fillRect(x, y, w, h);
    for (let b = 0; b < 8; b++) { const bx = x + rr() * w, bh = 30 + rr() * 90; c.fillStyle = '#0b0606'; c.fillRect(bx, y + h - bh, 20 + rr() * 30, bh); }
    if ((i + j) % 3 === 0) { const ex = x + (t * 30 + i * 50) % w, ey = y + 40 + 20 * Math.sin(t + i); c.fillStyle = '#ff2a14'; c.beginPath(); c.arc(ex, ey, 4, 0, TAU); c.fill(); glow(c, ex, ey, 20, '#ff2a14', .8); }
    if ((i + j) % 4 === 1) fire(c, x + w * .6, y + h, 60, 50, t, i + j, .8);
    c.fillStyle = 'rgba(180,120,255,.10)'; for (let s = 0; s < h; s += 3) c.fillRect(x, y + s, w, 1);
    c.fillStyle = 'rgba(200,170,255,.9)'; c.font = '700 14px Montserrat'; c.fillText(`CAM ${String(i + j * 4 + 1).padStart(2, '0')}  ●REC`, x + 8, y + 18);
    if (h2(fr, i + j * 4) > .93) { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(x, y, w, h); }
    c.restore();
    c.strokeStyle = 'rgba(179,107,255,.35)'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
  }
  // cables to the capsule
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const sx = 60 + i * 120, ex = 300 + i * 60, a = .5 + .5 * Math.sin(t * 4 - i);
    c.strokeStyle = '#120c1c'; c.lineWidth = 14; c.beginPath(); c.moveTo(sx, 1150); c.bezierCurveTo(sx, 1350, ex, 1300, ex, 1460); c.stroke();
    c.strokeStyle = `rgba(179,107,255,${.35 + .4 * a})`; c.lineWidth = 3; c.stroke(); }
  c.restore();
}
function capsule3(c, x, y, w, h, t, k = 1) { // glass pod (drawn over DV lying inside)
  c.save(); c.translate(x, y);
  c.fillStyle = '#100a18'; c.beginPath(); rrect(c, -w / 2 - 30, h / 2 - 10, w + 60, 70, 20); c.fill();
  c.strokeStyle = 'rgba(179,107,255,.8)'; c.lineWidth = 3; c.stroke();
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(190,150,255,.20)'); g.addColorStop(1, 'rgba(120,60,200,.08)');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(220,200,255,.6)'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 6; c.beginPath(); c.ellipse(-w * .1, -h * .15, w * .36, h * .3, 0, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
  for (let i = 0; i < 12; i++) { const u = ((t * .3 + i / 12) % 1); c.fillStyle = `rgba(200,160,255,${.5 * Math.sin(u * Math.PI)})`; c.beginPath(); c.arc(-w * .4 + h2(i, 3) * w * .8, h * .3 - u * h * .6, 3, 0, TAU); c.fill(); }
  c.restore();
}
// ---- HQ command room (the host) ----
function drawHQ(c, t, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05080c'); g.addColorStop(1, '#0b1118'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const x = i * 170 - 40; c.fillStyle = '#04070a'; c.fillRect(x, 200, 150, 700); c.fillStyle = 'rgba(80,160,255,.06)'; c.fillRect(x + 10, 220, 130, 660); }
  // big holo table
  const cx = W / 2, cy = 1380;
  c.fillStyle = '#081018'; c.beginPath(); c.ellipse(cx, cy + 40, 520, 110, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(110,190,255,.6)'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 500, 100, 0, 0, TAU); c.stroke();
  c.save(); c.globalCompositeOperation = 'lighter';
  const bg = c.createLinearGradient(0, cy - 600, 0, cy); bg.addColorStop(0, 'rgba(80,170,255,0)'); bg.addColorStop(1, 'rgba(80,170,255,.18)');
  c.fillStyle = bg; c.beginPath(); c.moveTo(cx - 480, cy); c.lineTo(cx - 380, cy - 600); c.lineTo(cx + 380, cy - 600); c.lineTo(cx + 480, cy); c.fill();
  c.restore();
}
