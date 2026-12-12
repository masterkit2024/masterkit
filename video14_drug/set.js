// ===== №14: the set — ruined high-rise floor at night: city + Argus beams, broken wall, roof hole with rain, fire barrel =====
'use strict';
const SET = {
  floor: 0, barrel: [-60, 0], hole: [420, 640], door: [1150, 1330], scarf: [540, -560], beam: [[-1350, -600], [-420, -455]],
  wallTop: -1500, win: [-980, 260, -1320, -330],
};
const LAY = {};
const RS = 1.35; // prerender resolution
function buildSet() {
  // ---------- city (far, p .3) ----------
  { const w = 3400, h = 1500, c = mkCanvas(w, h), g = c.getContext('2d'), r = rng(77);
    const lay = (n, y0, hMin, hMax, col, win, k) => {
      let x = -40; while (x < w) { const bw = 60 + r() * 140, bh = hMin + r() * (hMax - hMin); const top = y0 - bh;
        g.fillStyle = col; g.beginPath(); g.moveTo(x, h); g.lineTo(x, top);
        if (r() < .45) { const cuts = 3 + (r() * 4 | 0); for (let i = 1; i <= cuts; i++) g.lineTo(x + bw * i / cuts, top + (r() - .2) * 60 * k); } else { g.lineTo(x + bw * .3, top); g.lineTo(x + bw * .3, top - r() * 30); g.lineTo(x + bw * .36, top - r() * 30); g.lineTo(x + bw, top); }
        g.lineTo(x + bw, h); g.closePath(); g.fill();
        if (win) for (let yy = top + 14; yy < h - 10; yy += 22) for (let xx = x + 8; xx < x + bw - 10; xx += 18) { const q = r(); if (q < .035) { g.fillStyle = q < .012 ? 'rgba(255,90,60,.75)' : 'rgba(255,200,140,.45)'; g.fillRect(xx, yy, 7, 10); } }
        x += bw + r() * 20; }
    };
    lay(0, 900, 200, 620, '#120a10', false, 1); lay(1, 1050, 180, 560, '#0b070b', true, 1.5); lay(2, 1200, 120, 420, '#060407', true, 2);
    // fires in the city
    for (let i = 0; i < 9; i++) { const x = r() * w, y = 900 + r() * 300, R = 40 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(255,120,40,.55)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    LAY.city = { c, w, h, x0: -w / 2, y0: -1950 };
  }
  // ---------- back wall + ceiling (p .92), holes cut out ----------
  { const w = 3800, h = 3200, x0 = -1900, y0 = -2700, c = mkCanvas(w * RS | 0, h * RS | 0), g = c.getContext('2d'); g.scale(RS, RS); g.translate(-x0, -y0);
    const pat = g.createPattern(TEX.rock, 'repeat');
    g.fillStyle = '#17161b'; g.fillRect(x0, y0, w, h);
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .75; g.fillStyle = pat; g.fillRect(x0, y0, w, h); g.restore();
    // concrete panels & stains
    const r = rng(9);
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; for (let x = -1800; x < 1900; x += 420) { g.beginPath(); g.moveTo(x, -1500); g.lineTo(x, 0); g.stroke(); }
    for (let i = 0; i < 40; i++) { const x = x0 + r() * w, y = -1500 + r() * 1500, L = 80 + r() * 400; const gr = g.createLinearGradient(x, y, x, y + L); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, 6 + r() * 30, L); }
    // pillars
    for (const px of [-1240, 360, 1000]) { g.fillStyle = '#1e1d23'; g.fillRect(px - 70, -1500, 140, 1500); g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(px - 70, -1500, 18, 1500); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 40, -1500, 30, 1500); }
    // ceiling slab and the upper ruined floor
    g.fillStyle = '#0d0c10'; g.fillRect(x0, -1700, w, 200); g.fillStyle = '#26242b'; g.fillRect(x0, -1510, w, 14);
    // cut the window (jagged) and the roof hole
    g.globalCompositeOperation = 'destination-out';
    const [wx0, wx1, wy0, wy1] = SET.win; const jag = (a, b, y, amp, sd) => { const q = rng(sd); const pts = []; for (let x = a; x <= b; x += 30 + q() * 40) pts.push([x, y + (q() - .5) * amp]); return pts; };
    g.beginPath(); const top = jag(wx0, wx1, wy0, 120, 3), bot = jag(wx0, wx1, wy1, 60, 4).reverse();
    g.moveTo(...top[0]); for (const p of top) g.lineTo(...p); g.lineTo(wx1 + 40, (wy0 + wy1) / 2); for (const p of bot) g.lineTo(...p); g.lineTo(wx0 - 60, (wy0 + wy1) / 2 + 60); g.closePath(); g.fill();
    // roof hole
    const [hx0, hx1] = SET.hole; g.beginPath(); const rt = jag(hx0 - 80, hx1 + 80, -1700, 40, 8), rb = jag(hx0 - 40, hx1 + 40, -1500, 50, 9).reverse(); g.moveTo(...rt[0]); for (const p of rt) g.lineTo(...p); for (const p of rb) g.lineTo(...p); g.closePath(); g.fill();
    // upper sky above the slab
    g.fillRect(x0, y0, w, -1700 - y0 - 120);
    g.globalCompositeOperation = 'source-over';
    // upper floor ruins silhouette
    { const q = rng(21); g.fillStyle = '#09080b'; g.beginPath(); g.moveTo(x0, -1690); let x = x0; while (x < x0 + w) { g.lineTo(x, -1820 - q() * 260); x += 60 + q() * 160; g.lineTo(x, -1820 - q() * 260); } g.lineTo(x0 + w, -1690); g.closePath(); g.fill();
      g.strokeStyle = '#09080b'; g.lineWidth = 6; for (let i = 0; i < 26; i++) { const xx = x0 + q() * w; g.beginPath(); g.moveTo(xx, -1900); g.lineTo(xx + (q() - .5) * 90, -2100 - q() * 200); g.stroke(); } }
    // rebar on the window edges
    g.strokeStyle = '#0a090c'; g.lineWidth = 5; { const q = rng(31); for (let i = 0; i < 26; i++) { const x = wx0 + q() * (wx1 - wx0), y = q() < .5 ? wy0 + 30 : wy1 - 10; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (q() - .5) * 60, y + (y < -800 ? 60 : -60), x + (q() - .5) * 100, y + (y < -800 ? 110 + q() * 80 : -90 - q() * 60)); g.stroke(); } }
    // nail for the scarf
    g.fillStyle = '#4a4650'; g.beginPath(); g.arc(SET.scarf[0], SET.scarf[1], 6, 0, TAU); g.fill();
    // floor base: the wall meets the floor
    const fg = g.createLinearGradient(0, -220, 0, 0); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = fg; g.fillRect(x0, -220, w, 220);
    LAY.wall = { c, w, h, x0, y0 };
  }
  // ---------- floor band (p 1) ----------
  { const w = 3800, h = 900, x0 = -1900, y0 = -6, c = mkCanvas(w * RS | 0, h * RS | 0), g = c.getContext('2d'); g.scale(RS, RS); g.translate(-x0, -y0);
    const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#1d1a1e'); gr.addColorStop(.25, '#0e0c10'); gr.addColorStop(1, '#050406'); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .6; g.fillStyle = g.createPattern(TEX.rock, 'repeat'); g.fillRect(x0, y0, w, h); g.restore();
    const r = rng(41); // cracks, debris
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { let x = x0 + r() * w, y = 10 + r() * 300; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - .3) * 60; y += r() * 20; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 140; i++) { const x = x0 + r() * w, y = 6 + Math.pow(r(), 1.6) * 500, s = 3 + r() * 14 * (1 + y / 300); g.fillStyle = r() < .5 ? '#0a090c' : '#242128'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y - s * .4); g.lineTo(x + s * 1.3, y + s * .3); g.lineTo(x + s * .2, y + s * .5); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x0, -6, w, 6);
    LAY.floor = { c, w, h, x0, y0 };
  }
}
function drawLayer(c, L) { c.drawImage(L.c, L.x0, L.y0, L.w, L.h); }

// ---------- dynamic pieces ----------
function drawSky(c, t, M) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#030205'); g.addColorStop(.45, mixHex('#0c060c', '#3a0606', M.red * .6)); g.addColorStop(.8, mixHex('#1c080c', '#5a0808', M.red * .6)); g.addColorStop(1, '#070305');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
// Argus searchlights sweeping the sky over the city (drawn in city parallax space)
function drawBeams(c, t, k, red = 0) {
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  const src = [[-1300, -700], [-200, -650], [900, -720], [1700, -660]];
  src.forEach(([x, y], i) => {
    const a = -Math.PI / 2 + Math.sin(t * (.21 + i * .07) + i * 2.1) * .55, L = 2400, w = .05 + .02 * Math.sin(t * .5 + i);
    const g = c.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L); g.addColorStop(0, rgba('#ff2a1e', .38 * k)); g.addColorStop(1, rgba('#ff2a1e', 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - w) * L, y + Math.sin(a - w) * L); c.lineTo(x + Math.cos(a + w) * L, y + Math.sin(a + w) * L); c.closePath(); c.fill();
    glowDot(c, x, y, 60, '#ff3a2a', .5 * k);
  });
  // distant war flashes on the horizon
  for (let i = 0; i < 6; i++) { const T0 = i * 5.3 + 1.7, ph = ((t - T0) % 9.4 + 9.4) % 9.4; if (ph < 1.4) { const kk = Math.exp(-ph * 3.2) * (ph < .05 ? ph / .05 : 1); glowDot(c, -1500 + h2(i, 4) * 3000, -560 + h2(i, 7) * 100, 260 + 200 * h2(i, 2), '#ff8a3a', .7 * kk * k); } }
  c.restore();
}
function drawRainFar(c, t, k) { // screen-space faint rain over everything far
  if (k <= 0) return; c.save(); c.strokeStyle = `rgba(170,180,210,${.12 * k})`; c.lineWidth = 1.2; c.beginPath();
  for (let i = 0; i < 160; i++) { const x = (h2(i, 1) * W * 1.2 + t * 90) % (W * 1.2) - 60, y = (h2(i, 2) * H + t * 1700 * (.8 + .4 * h2(i, 3))) % (H + 200) - 100; c.moveTo(x, y); c.lineTo(x - 7, y + 46); }
  c.stroke(); c.restore();
}
// rain column through the roof hole (world space) + splashes + puddle
function drawRainHole(c, t, k = 1) {
  const [x0, x1] = SET.hole; c.save();
  const gl = c.createLinearGradient(0, -1600, 0, 0); gl.addColorStop(0, 'rgba(150,160,200,.10)'); gl.addColorStop(1, 'rgba(150,160,200,.02)'); c.fillStyle = gl; c.fillRect(x0 - 60, -1600, x1 - x0 + 120, 1600);
  c.strokeStyle = `rgba(190,200,230,${.35 * k})`; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 120; i++) { const x = x0 - 40 + h2(i, 11) * (x1 - x0 + 80), sp = 1900 + 500 * h2(i, 12), y = ((h2(i, 13) * 1700 + t * sp) % 1700) - 1600; c.moveTo(x, y); c.lineTo(x - 4, y + 60); }
  c.stroke();
  // puddle + splashes
  c.fillStyle = 'rgba(120,130,170,.10)'; c.beginPath(); c.ellipse((x0 + x1) / 2, 14, (x1 - x0) * .7, 18, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(200,210,240,.5)'; c.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) { const ph = (t * 2.2 + h2(i, 5)) % 1, x = x0 + h2(i, 6 + Math.floor(t * 2.2 + h2(i, 5))) * (x1 - x0), r = 4 + ph * 22; c.globalAlpha = (1 - ph) * .7 * k; c.beginPath(); c.ellipse(x, 10 + h2(i, 9) * 18, r, r * .25, 0, 0, TAU); c.stroke(); }
  c.restore();
}
// fire barrel
function drawBarrel(c, t, K) {
  const [bx, by] = SET.barrel, s = 1; c.save();
  // barrel body
  const w = 92, h = 130; const g = c.createLinearGradient(bx - w / 2, 0, bx + w / 2, 0); g.addColorStop(0, '#120b08'); g.addColorStop(.35, '#3a1d10'); g.addColorStop(.6, '#1c0f09'); g.addColorStop(1, '#0a0605');
  c.fillStyle = g; c.beginPath(); rrect(c, bx - w / 2, by - h, w, h, 8); c.fill();
  c.fillStyle = 'rgba(0,0,0,.45)'; for (const yy of [-100, -62, -24]) c.fillRect(bx - w / 2, by + yy, w, 6);
  c.fillStyle = 'rgba(255,140,60,.35)'; c.fillRect(bx - w / 2 + 3, by - h, 5, h); // rim from inside fire light
  // holes glowing
  for (let i = 0; i < 5; i++) { const x = bx - 30 + i * 15, y = by - 48 + (i % 2) * 22; glowDot(c, x, y, 16, '#ff7a2a', .55 + .3 * n1(t * 9 + i)); c.fillStyle = '#ffb060'; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
  // flames
  const bend = K.draft || 0;
  c.globalCompositeOperation = 'lighter';
  for (let L = 0; L < 4; L++) {
    const col = ['#a8200a', '#ff5a14', '#ff9a30', '#ffe0a0'][L], hh = [170, 140, 100, 56][L] * (1 + .12 * n1(t * 3 + L)) * (K.fireK ?? 1), ww = [48, 40, 30, 18][L];
    c.fillStyle = rgba(col, [.55, .6, .7, .85][L]); c.beginPath(); c.moveTo(bx - ww, by - h + 4);
    const N = 7; for (let i = 0; i <= N; i++) { const u = i / N, x = bx - ww + 2 * ww * u, peak = Math.sin(u * Math.PI); const f = n1(t * (5 + L) + i * 1.7 + L * 9); c.lineTo(x + (f * 10 + bend * 60) * peak, by - h - hh * peak * (.55 + .45 * Math.abs(n1(t * 4 + i * 2.3 + L))) ); }
    c.lineTo(bx + ww, by - h + 4); c.closePath(); c.fill();
  }
  // sparks
  for (let i = 0; i < 18; i++) { const ph = (t * .7 + h2(i, 31)) % 1, x = bx + (h2(i, 32) - .5) * 60 + n1(t * 2 + i) * 30 * ph + bend * 120 * ph, y = by - h - ph * 520; c.fillStyle = rgba('#ffb060', (1 - ph) * .9); c.beginPath(); c.arc(x, y, 2.2 * (1 - ph) + .6, 0, TAU); c.fill(); }
  c.restore();
}
function fireFlicker(t) { return .82 + .1 * n1(t * 7.3) + .08 * n1(t * 15.1 + 4); }
// fire light pool on floor/wall (additive)
function drawFireLight(c, t, K) {
  const [bx, by] = SET.barrel, f = fireFlicker(t) * (K.fireK ?? 1); c.save(); c.globalCompositeOperation = 'lighter';
  let g = c.createRadialGradient(bx, by - 200, 0, bx, by - 200, 1500); g.addColorStop(0, `rgba(255,130,50,${.16 * f})`); g.addColorStop(.35, `rgba(255,90,30,${.05 * f})`); g.addColorStop(1, 'rgba(255,60,20,0)');
  c.fillStyle = g; c.fillRect(bx - 1600, by - 1800, 3200, 2200); c.restore();
}
// a crate
function crate(c, x, y, w, h, lit) { c.fillStyle = '#16110e'; c.fillRect(x - w / 2, y - h, w, h); c.strokeStyle = '#2a201a'; c.lineWidth = 4; c.strokeRect(x - w / 2 + 4, y - h + 4, w - 8, h - 8); c.beginPath(); c.moveTo(x - w / 2 + 4, y - 4); c.lineTo(x + w / 2 - 4, y - h + 4); c.stroke(); c.fillStyle = rgba('#ff8a40', .25 * lit); c.fillRect(x - w / 2, y - h, 5, h); }
function drawProps(c, t, K) {
  // fallen I-beam where Dark Vision sits
  const [a, b] = SET.beam; c.save(); c.strokeStyle = '#0c0b0e'; c.lineWidth = 30; c.lineCap = 'butt'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  c.strokeStyle = 'rgba(255,140,70,.22)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1] + 14); c.lineTo(b[0], b[1] + 14); c.stroke(); c.restore();
  c.fillStyle = '#0c0b0e'; c.fillRect(b[0] - 10, b[1], 20, -b[1]); // support post
  // crates
  crate(c, -360, 0, 110, 74, .8); crate(c, 980, 0, 120, 70, .3); crate(c, 900, 0, 70, 50, .25); crate(c, -980, 0, 140, 60, .2);
  // rubble piles
  c.fillStyle = '#0b0a0d'; c.beginPath(); c.moveTo(-1500, 0); c.quadraticCurveTo(-1350, -140, -1180, 0); c.fill(); c.beginPath(); c.moveTo(1240, 0); c.quadraticCurveTo(1330, -60, 1420, 0); c.fill();
}
// door in the right wall: open 0..1
function drawDoor(c, t, open, light, shake = 0) {
  const [x0, x1] = SET.door, h = 520, w = x1 - x0;
  c.save(); c.translate(shake, 0);
  // a dim lamp above the door
  glowDot(c, (x0 + x1) / 2, -h - 60, 120, '#ffb070', .35); c.fillStyle = '#ffd0a0'; c.fillRect((x0 + x1) / 2 - 14, -h - 64, 28, 6);
  // frame + corridor light behind
  c.fillStyle = '#060508'; c.fillRect(x0 - 26, -h - 26, w + 52, h + 26);
  if (open > 0) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, rgba('#c8d4ff', .55 * light)); g.addColorStop(1, rgba('#7f8cc8', .25 * light)); c.fillStyle = g; c.fillRect(x0, -h, w, h); }
  // light leaking around the closed door
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba('#b8c8ff', .5 * light); c.fillRect(x0, -6, w, 6); c.fillRect(x0 - 3, -h, 3, h); glowDot(c, (x0 + x1) / 2, 0, 160, '#9fb4ff', .35 * light); c.restore();
  // door leaf (rotating away: shrinks toward the hinge on the right)
  const lw = w * (1 - open * .82); c.fillStyle = '#17141a'; c.fillRect(x1 - lw, -h, lw, h); c.strokeStyle = '#27232c'; c.lineWidth = 4; c.strokeRect(x1 - lw + 10, -h + 14, lw - 20, h - 28);
  c.fillStyle = '#3a3440'; c.fillRect(x1 - lw + 14, -h * .5, 10, 30);
  // light spill on the floor
  if (open > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(x0, 0, x0 - 600, 0); g.addColorStop(0, rgba('#c8d4ff', .3 * light * open)); g.addColorStop(1, 'rgba(200,210,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.lineTo(x0 - 700, 120); c.lineTo(x0 - 900, 40); c.closePath(); c.fill(); }
  c.restore();
}
// the old red scarf on the nail
function drawWallScarf(c, t, k = 1, glow = 0) {
  const [x, y] = SET.scarf; c.save(); c.translate(x, y); c.scale(1.7, 1.7); glowDot(c, 0, 100, 200, '#ff3a2a', .12);
  c.fillStyle = '#b8231e'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-34 + n1(t * .7) * 3, 90, -30, 230); c.lineTo(-6, 236); c.quadraticCurveTo(-12, 110, 6, 4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(30, 70, 22, 170); c.lineTo(42, 176); c.quadraticCurveTo(46, 60, 10, -4); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(-20, 120); c.lineTo(-30, 230); c.lineTo(-18, 232); c.closePath(); c.fill();
  c.fillStyle = '#d8312c'; for (let i = 0; i < 5; i++) c.fillRect(-30 + i * 2.5, 230, 1.6, 12 + i % 2 * 5); for (let i = 0; i < 5; i++) c.fillRect(24 + i * 3, 172, 1.6, 10 + (i % 2) * 6);
  // drip
  const ph = (t * .9) % 1; c.fillStyle = 'rgba(220,120,120,.8)'; c.beginPath(); c.arc(-24, 244 + ph * ph * 400, 2.4, 0, TAU); c.fill();
  if (glow > 0) { glowDot(c, 0, 110, 260, '#ff2a1e', glow * .7); }
  c.restore();
}
// foreground girders/cables (p ~1.3)
function drawFG(c, t, K) {
  c.save(); c.fillStyle = '#030204';
  c.beginPath(); c.moveTo(-2600, -2400); c.lineTo(-1700, -2400); c.lineTo(-1780, 600); c.lineTo(-2600, 600); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1900, -2400); c.lineTo(2600, -2400); c.lineTo(2600, 600); c.lineTo(1960, 600); c.closePath(); c.fill();
  c.strokeStyle = '#030204'; c.lineWidth = 10; c.beginPath(); c.moveTo(-1500, -1650); c.bezierCurveTo(-1100, -1300 + n1(t * .3) * 20, -700, -1350, -520, -1700); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(-200, -1700); c.quadraticCurveTo(-140 + n1(t * .5) * 15, -1300, -120 + n1(t * .4) * 25, -1180); c.stroke();
  c.restore();
}
// floating dust / embers lit by the fire (world)
function drawMotes(c, t, k = 1) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) { const x = -1300 + h2(i, 51) * 2600 + n1(t * .2 + i) * 60, y = -1300 + ((h2(i, 52) * 1300 - t * 18 * (.5 + h2(i, 53))) % 1300 + 1300) % 1300 + n1(t * .3 + i * 2) * 40;
    const d = Math.abs(x - SET.barrel[0]) / 1400, a = clamp(1 - d) * .5 * k; if (a <= .02) continue; c.fillStyle = rgba('#ffb070', a); c.beginPath(); c.arc(x, y, 1.6 + h2(i, 54) * 1.6, 0, TAU); c.fill(); }
  c.restore();
}
// lens rain drops (screen space)
function drawLensDrops(c, t, k = 1) {
  if (k <= 0) return; c.save();
  for (let i = 0; i < 12; i++) { const life = 3 + h2(i, 61) * 4, ph = ((t + h2(i, 62) * life) % life) / life, x = h2(i, 63 + Math.floor((t + h2(i, 62) * life) / life)) * W, y = h2(i, 64) * H * .9 + ph * ph * 160;
    const r = 6 + h2(i, 65) * 16, a = Math.sin(ph * Math.PI) * .22 * k; c.strokeStyle = `rgba(220,225,255,${a})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.fillStyle = `rgba(255,255,255,${a * .5})`; c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .25, 0, TAU); c.fill(); }
  c.restore();
}
