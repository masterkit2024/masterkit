// ===== «Последний билет» — scenes =====
'use strict';
const BEAT = 60 / 173 * 2;
const SH0 = { x: 0, y: 0, r: 0 };
Object.assign(POSE, {
  brace: { torso: .05, head: .1, ua1: .35, fa1: .2, ua2: -.25, fa2: -.15, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  look: { torso: -.05, head: -.6, ua1: .25, fa1: .15, ua2: -.2, fa2: -.1, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  give: { torso: .2, head: .2, ua1: 1.35, fa1: 1.5, ua2: .2, fa2: .1, th1: .3, sh1: -.05, th2: -.25, sh2: -.05 },
  push: { torso: .45, head: .2, ua1: 1.55, fa1: 1.6, ua2: 1.45, fa2: 1.55, th1: .75, sh1: -.1, th2: -.55, sh2: -.15 },
  runA: { torso: .35, head: .1, ua1: -.6, fa1: .4, ua2: .9, fa2: 1.9, th1: 1.0, sh1: .05, th2: -.5, sh2: -1.3 },
  runB: { torso: .35, head: .1, ua1: .9, fa1: 1.9, ua2: -.6, fa2: .4, th1: -.5, sh1: -1.3, th2: 1.0, sh2: .05 },
  leap: { torso: .7, head: .4, ua1: 2.3, fa1: 2.4, ua2: 1.8, fa2: 2.1, th1: 1.2, sh1: .2, th2: -.4, sh2: -1.2 },
  tablet: { torso: .05, head: .45, ua1: 1.0, fa1: 2.0, ua2: .9, fa2: 1.9, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  crouch: { torso: .7, head: .3, ua1: .9, fa1: 1.3, ua2: .6, fa2: 1.0, th1: 1.3, sh1: -.2, th2: .6, sh2: -.9 },
  raise: { torso: -.05, head: -.3, ua1: 2.6, fa1: 2.9, ua2: 2.4, fa2: 2.7, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  window: { torso: 0, head: -.1, ua1: 2.2, fa1: 2.6, ua2: .2, fa2: .1, th1: .2, sh1: 0, th2: -.2, sh2: 0 },
});
const GOLD = '#ffcf5a';
function heroStyle(face, glow, rim = '#ffa060', extra = {}) { return { kind: 'hood', body: '#07080c', back: '#040507', rim, light: [.6, -.8], face, faceGlow: glow, pack: false, ...extra }; }
function friendStyle(rim = '#ffa060', extra = {}) { return { kind: 'helmet', body: '#07080c', back: '#040507', rim, light: [.6, -.8], jacket: '#2f63c4', jacketA: .6, scarf: '#d8312c', helmet: '#2a2a33', pack: false, ...extra }; }
function crowdStyle(rim = '#ff8a50') { return { kind: 'helmet', body: '#0a0809', back: '#070506', rim, rimW: 2.6, light: [.6, -.8], helmet: '#0a0809', pack: false }; }
function fig(c, f, st, t) {
  c.save(); c.translate(f.x, f.y); c.rotate(f.rot || 0);
  const ik = f.ik ? { ...f.ik, h1: f.ik.h1 && [f.ik.h1[0] - f.x, f.ik.h1[1] - f.y], h2: f.ik.h2 && [f.ik.h2[0] - f.x, f.ik.h2[1] - f.y] } : null;
  const R = drawFigure(c, { x: 0, y: 0, s: f.s || 1, dir: f.dir, pose: f.pose, style: st, ik }, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function cloudLayer(c, t, seed, n, vx, vy, size, col, alpha, stretch = .45, blur = 0) {
  const img = tintPuff(col), r = rng(seed), PX = size * 2, PY = size;
  c.save(); if (blur) c.filter = `blur(${blur}px)`;
  for (let i = 0; i < n; i++) {
    const s = size * (.6 + r() * .8), a = (.35 + r() * .65) * alpha;
    let x = r() * (W + 2 * PX) + vx * t, y = r() * (H + 2 * PY) + vy * t;
    x = ((x % (W + 2 * PX)) + W + 2 * PX) % (W + 2 * PX) - PX; y = ((y % (H + 2 * PY)) + H + 2 * PY) % (H + 2 * PY) - PY;
    c.globalAlpha = a; c.drawImage(img, x - s, y - s * stretch, s * 2, s * 2 * stretch);
  }
  c.restore(); c.globalAlpha = 1;
}
function streaks(c, t, k, ang, col = 'rgba(255,255,255,.35)') {
  if (k <= 0) return; c.save(); c.strokeStyle = col; c.lineCap = 'round'; const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < 40; i++) { const sp = 2200 + h2(i, 2) * 2200, L = 120 + h2(i, 3) * 380; const p = (h2(i, 1) * 4000 + t * sp) % 4000 - 1000, off = (h2(i, 4) - .5) * 2600;
    const x = W / 2 + dx * p - dy * off, y = H / 2 + dy * p + dx * off; c.globalAlpha = k * (.25 + .5 * h2(i, 5)); c.lineWidth = 1.5 + 3 * h2(i, 6); c.beginPath(); c.moveTo(x, y); c.lineTo(x - dx * L, y - dy * L); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
}
function tint(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function flame(c, x, y, w, len, t, k = 1, dir = 1) { // engine plume pointing down (dir=1)
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const L = len * (.7 + .3 * n1(t * 14 + i)) * k, ww = w * (1 - i * .1);
    const g = c.createLinearGradient(x, y, x, y + L * dir); g.addColorStop(0, 'rgba(255,255,235,.95)'); g.addColorStop(.25, 'rgba(255,200,90,.8)'); g.addColorStop(.7, 'rgba(255,90,30,.4)'); g.addColorStop(1, 'rgba(255,40,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - ww / 2, y); c.quadraticCurveTo(x - ww * .3 + n1(t * 11 + i) * 10, y + L * .5 * dir, x, y + L * dir); c.quadraticCurveTo(x + ww * .3, y + L * .5 * dir, x + ww / 2, y); c.fill(); }
  c.globalAlpha = .8 * k; c.drawImage(TEX.dot, x - w * 2, y - w * 1.2, w * 4, w * 4); c.restore();
}

// ---------------- burning sky ----------------
const FIRE = { skyT: '#14060a', skyM: '#5a1a14', skyB: '#ff7a2a', bld1: '#0a0606', bld2: '#1a0c0c', bld3: '#2c1412', smoke: '#3a1a18' };
function fireSky(c, t, k = 1) {
  drawSky(c, FIRE.skyT, FIRE.skyM, FIRE.skyB, .66);
  c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(W * .3, H * .75, 0, W * .3, H * .75, 1300); g.addColorStop(0, 'rgba(255,140,50,.5)'); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  cloudLayer(c, t, 41, 9, 25, 0, 560, '#5a2018', .55, .35, 10);
}
function meteors(c, t, n = 7, k = 1, seed = 3) { // streaking fireballs
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const per = 2.2 + h2(i, seed) * 2.2, ph = ((t + h2(i, seed + 1) * per) % per) / per;
    const x0 = h2(i, seed + 2) * W * 1.4 - W * .1, y0 = -200, ang = 1.05 + h2(i, seed + 3) * .25, L = 2400 * ph;
    const x = x0 - Math.cos(ang) * L * .2 + Math.cos(ang) * L * .0 - L * .35, y = y0 + Math.sin(ang) * L;
    const tail = 260 + 200 * h2(i, seed + 4);
    const g = c.createLinearGradient(x, y, x + tail * .6, y - tail); g.addColorStop(0, `rgba(255,240,200,${.95 * k})`); g.addColorStop(.3, `rgba(255,150,50,${.6 * k})`); g.addColorStop(1, 'rgba(255,60,0,0)');
    c.strokeStyle = g; c.lineWidth = 6 + 6 * h2(i, seed + 5); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + tail * .6, y - tail); c.stroke();
    c.globalAlpha = k * .8; c.drawImage(TEX.dot, x - 40, y - 40, 80, 80); c.globalAlpha = 1;
  }
  c.restore();
}
const BLDS = (() => { const out = []; for (let L = 0; L < 2; L++) { const r = rng(90 + L), a = []; let x = -4000; while (x < 6000) { const w = 200 + r() * 360, h = [1100, 700][L] * (.4 + r() * .7); a.push({ x, w, h, fire: r() < .35, s: r() * 100 }); x += w + r() * 60; } out.push(a); } return out; })();
function skyline(c, t, cam) {
  [.3, .55].forEach((p, L) => {
    c.save(); camApply(c, cam, p);
    for (const b of BLDS[L]) {
      c.fillStyle = L ? FIRE.bld1 : FIRE.bld2;
      c.beginPath(); c.moveTo(b.x, 600); c.lineTo(b.x, -b.h); c.lineTo(b.x + b.w * .4, -b.h - 40 * h2(b.s, 1)); c.lineTo(b.x + b.w * .6, -b.h + 30); c.lineTo(b.x + b.w, -b.h - 10); c.lineTo(b.x + b.w, 600); c.fill();
      c.strokeStyle = rgba('#ff8a40', .35); c.lineWidth = 3; c.stroke();
      if (b.fire) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55 + .3 * n1(t * 5 + b.s); c.drawImage(TEX.dot, b.x + b.w / 2 - 260, -b.h - 200, 520, 520); c.restore(); }
    }
    c.restore();
  });
}
// ---------------- the ark ship ----------------
function ark(c, x, y, s, t, o = {}) { // vertical rocket, base at (x,y)
  c.save(); c.translate(x, y); c.scale(s, s);
  const rim = o.rim || '#ffb070';
  const body = (dx, col) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(-170 + dx, 0); c.lineTo(-170 + dx, -1500); c.quadraticCurveTo(-170 + dx, -1900, dx, -2150); c.quadraticCurveTo(170 + dx, -1900, 170 + dx, -1500); c.lineTo(170 + dx, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-170 + dx, -60); c.lineTo(-330 + dx, 120); c.lineTo(-330 + dx, 200); c.lineTo(-170 + dx, 120); c.fill();
    c.beginPath(); c.moveTo(170 + dx, -60); c.lineTo(330 + dx, 120); c.lineTo(330 + dx, 200); c.lineTo(170 + dx, 120); c.fill();
  };
  body(6, rim); body(0, '#14121a');
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 1; i < 9; i++) c.fillRect(-170, -i * 170, 340, 6);
  for (let i = 0; i < 12; i++) { const wy = -300 - i * 110; c.fillStyle = rgba('#ffd9a0', .55 + .35 * (h2(i, 4) > .5)); c.beginPath(); c.arc(-70, wy, 14, 0, TAU); c.arc(70, wy, 14, 0, TAU); c.fill(); }
  const b = (Math.sin(t * 5) > .3) ? 1 : .2; c.fillStyle = rgba('#ff3030', b); c.beginPath(); c.arc(0, -2140, 10, 0, TAU); c.fill();
  if (o.friend) { c.fillStyle = '#ffe6b0'; c.beginPath(); c.arc(70, -630, 26, 0, TAU); c.fill(); c.fillStyle = '#07080c'; c.beginPath(); c.arc(70, -630, 14, 0, TAU); c.fill(); }
  flame(c, -80, 120, 120, 900, t, o.fire || 0); flame(c, 80, 120, 120, 900, t + 3, o.fire || 0);
  c.restore();
}
function tower(c, x, t) { // launch tower lattice (world coords, ground 0)
  c.strokeStyle = '#1a1416'; c.lineWidth = 16; c.beginPath(); c.moveTo(x - 60, 0); c.lineTo(x - 60, -2000); c.moveTo(x + 60, 0); c.lineTo(x + 60, -2000); c.stroke();
  c.lineWidth = 6; for (let y = 0; y > -2000; y -= 120) { c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x + 60, y - 120); c.moveTo(x + 60, y); c.lineTo(x - 60, y - 120); c.stroke(); }
  c.strokeStyle = rgba('#ff9a50', .5); c.lineWidth = 3; c.beginPath(); c.moveTo(x + 66, 0); c.lineTo(x + 66, -2000); c.stroke();
  const b = (Math.sin(t * 4) > .4) ? 1 : .2; c.fillStyle = rgba('#ff3030', b); c.beginPath(); c.arc(x, -2010, 9, 0, TAU); c.fill();
}
// ---------------- the shuttle (side view, nose up when launching) ----------------
function shuttle(c, x, y, s, ang, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const sh = (dx, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-60 + dx, 140); c.lineTo(-60 + dx, -120); c.quadraticCurveTo(-60 + dx, -230, dx, -260); c.quadraticCurveTo(60 + dx, -230, 60 + dx, -120); c.lineTo(60 + dx, 140); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-60 + dx, 20); c.lineTo(-150 + dx, 150); c.lineTo(-60 + dx, 130); c.fill(); c.beginPath(); c.moveTo(60 + dx, 20); c.lineTo(150 + dx, 150); c.lineTo(60 + dx, 130); c.fill(); };
  sh(4, o.rim || '#ffb070'); sh(0, '#1b1a22');
  c.fillStyle = 'rgba(150,200,255,.75)'; c.beginPath(); c.ellipse(0, -170, 26, 34, 0, 0, TAU); c.fill();
  if (o.pilot) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .9; c.drawImage(IMG.grok_glow, -34, -204, 68, 68); c.drawImage(IMG.grok_white, -14, -184, 28, 28); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-60, -60, 120, 8); c.fillRect(-60, 40, 120, 8);
  c.fillStyle = '#ff8a2a'; c.font = '900 34px Unbounded'; c.textAlign = 'center'; c.save(); c.translate(0, -10); c.rotate(-Math.PI / 2); c.fillText('CARGO', 0, 12); c.restore();
  if (o.hatch) { c.fillStyle = rgba('#ffd9a0', o.hatch); c.fillRect(-40, -110, 80, 90); }
  flame(c, 0, 140, 90, 520, t, o.fire || 0);
  c.restore();
}
// ---------------- gate / fence ----------------
const GATE = [380, 560];
function fence(c, t) { // world coords, ground 0
  c.fillStyle = '#0a0708';
  for (let x = -2400; x < 3000; x += 46) { if (x > GATE[0] && x < GATE[1]) continue; c.fillRect(x, -420, 10, 420); }
  c.fillRect(-2400, -430, GATE[0] + 2400, 14); c.fillRect(GATE[1], -430, 2000, 14); c.fillRect(-2400, -230, GATE[0] + 2400, 10); c.fillRect(GATE[1], -230, 2000, 10);
  c.strokeStyle = rgba('#ff9a50', .55); c.lineWidth = 3; c.beginPath(); c.moveTo(-2400, -430); c.lineTo(GATE[0], -430); c.moveTo(GATE[1], -430); c.lineTo(3000, -430); c.stroke();
  // razor wire
  c.strokeStyle = 'rgba(180,170,170,.45)'; c.lineWidth = 2; c.beginPath(); for (let x = -2400; x < 3000; x += 30) { c.moveTo(x, -440); c.arc(x + 15, -455, 15, Math.PI, 0); } c.stroke();
  // gate posts + scanner light
  c.fillStyle = '#16121a'; c.fillRect(GATE[0] - 30, -520, 40, 520); c.fillRect(GATE[1] - 10, -520, 40, 520); c.fillRect(GATE[0] - 30, -540, GATE[1] - GATE[0] + 80, 40);
  c.fillStyle = '#ffcf5a'; c.font = '900 26px Montserrat'; c.textAlign = 'center'; c.fillText('ПОСАДКА', (GATE[0] + GATE[1]) / 2, -510);
}
function crowd(c, t, x0, x1, n, seed, s = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), ss = (.8 + r() * .35) * s, ph = t * 2 + r() * 10;
    const p = lerpPose(POSE.raise, POSE.brace, .5 + .5 * Math.sin(ph));
    fig(c, { x, y: -132 * ss, s: ss, dir: r() > .5 ? 1 : -1, pose: p }, crowdStyle(), t);
  }
}
