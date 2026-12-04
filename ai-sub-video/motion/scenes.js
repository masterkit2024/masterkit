// ===== «Последний костюм» — scenes =====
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

Object.assign(POSE, {
  lying: { torso: 0, head: 0, ua1: .2, fa1: .1, ua2: -.1, fa2: -.1, th1: .05, sh1: 0, th2: -.05, sh2: 0 },
  seat: { torso: -.15, head: .05, ua1: .7, fa1: 1.25, ua2: .5, fa2: 1.15, th1: 1.5, sh1: .05, th2: 1.45, sh2: 0 },
  swimUp: { torso: 0, head: -.3, ua1: 2.9, fa1: 3.05, ua2: 2.7, fa2: 2.95, th1: .1, sh1: -.1, th2: -.12, sh2: -.15 },
  lever: { torso: -.35, head: .2, ua1: 1.2, fa1: 1.6, ua2: 1.0, fa2: 1.5, th1: .7, sh1: -.2, th2: -.4, sh2: -.1 },
  slam: { torso: .4, head: .2, ua1: 1.6, fa1: 1.7, ua2: .4, fa2: .3, th1: .6, sh1: -.1, th2: -.4, sh2: -.1 },
  float: { torso: 0, head: -.1, ua1: 1.7, fa1: 1.4, ua2: -1.6, fa2: -1.4, th1: .2, sh1: .1, th2: -.2, sh2: -.1 },
});
const SUIT = '#f2c230';
function suited(st) { return { ...st, jacket: SUIT, jacketA: .95 }; }
const AIS = ['gpt', 'gemini', 'deepseek', 'claude', 'grok'];
// ---------------- underwater ----------------
function deepBack(c, t, depth = .5, light = 1) { // depth 0 = near surface, 1 = abyss
  const top = mixHex('#2a8ab8', '#06203a', depth), mid = mixHex('#0e4a72', '#031426', depth), bot = mixHex('#05223a', '#010712', depth);
  drawSky(c, top, mid, bot, .55);
  if (light > 0) { // god rays from the surface
    c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 9; i++) { const x0 = W * (.1 + i * .11) + Math.sin(t * .4 + i) * 40, w = 40 + 60 * h2(i, 2);
      const g = c.createLinearGradient(0, 0, 0, H * .9); g.addColorStop(0, `rgba(170,230,255,${.22 * light * (1 - depth * .7)})`); g.addColorStop(1, 'rgba(170,230,255,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, -10); c.lineTo(x0 + w, -10); c.lineTo(x0 + w * 2.4 + 120, H); c.lineTo(x0 + 120 - w, H); c.fill(); }
    c.restore();
  }
}
function marineSnow(c, t, k = 1, vy = -30) { // drifting particles; vy<0 = camera sinking (particles rise)
  const r = rng(91); c.save(); c.fillStyle = 'rgba(200,235,255,.55)';
  for (let i = 0; i < 160; i++) { const d = .3 + r() * 1.2; let x = r() * W + Math.sin(t * .5 + i) * 20, y = (r() * (H + 200) - vy * d * t) % (H + 200); if (y < 0) y += H + 200; c.globalAlpha = k * (.25 + .5 * r()); c.beginPath(); c.arc(x, y - 100, 1.2 + d * 1.6, 0, TAU); c.fill(); }
  c.restore(); c.globalAlpha = 1;
}
function bubbles(c, t, x, y, spread, n, speed, seed = 1, size = 1) { // rising bubbles from (x,y), world or screen coords
  const r = rng(seed); c.save();
  for (let i = 0; i < n; i++) { const per = 1.2 + r() * 1.5, ph = ((t + r() * per) % per) / per, s = (3 + r() * 10) * size * (.6 + ph * .6);
    const bx = x + (r() - .5) * spread + Math.sin(t * 4 + i) * 8 * ph, by = y - ph * speed;
    c.globalAlpha = (1 - ph) * .9; c.strokeStyle = 'rgba(220,245,255,.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(bx, by, s, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx - s * .35, by - s * .35, s * .25, 0, TAU); c.fill(); }
  c.restore(); c.globalAlpha = 1;
}
function sub(c, x, y, s, ang, t, o = {}) { // submarine side view, nose to the right
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const rim = o.rim || '#7fd8ff';
  const hull = (dx, dy, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-520 + dx, dy); c.quadraticCurveTo(-520 + dx, -90 + dy, -360 + dx, -95 + dy); c.lineTo(380 + dx, -95 + dy); c.quadraticCurveTo(560 + dx, -90 + dy, 580 + dx, dy); c.quadraticCurveTo(560 + dx, 90 + dy, 380 + dx, 95 + dy); c.lineTo(-360 + dx, 95 + dy); c.quadraticCurveTo(-520 + dx, 90 + dy, -520 + dx, dy); c.fill();
    c.beginPath(); c.moveTo(40 + dx, -95 + dy); c.lineTo(70 + dx, -230 + dy); c.lineTo(230 + dx, -230 + dy); c.lineTo(260 + dx, -95 + dy); c.fill();   // sail
    c.beginPath(); c.moveTo(-520 + dx, dy); c.lineTo(-610 + dx, -110 + dy); c.lineTo(-640 + dx, -110 + dy); c.lineTo(-590 + dx, dy); c.lineTo(-640 + dx, 110 + dy); c.lineTo(-610 + dx, 110 + dy); c.closePath(); c.fill(); };
  hull(0, -5, rim); hull(0, 0, '#0b1a26');
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = -4; i < 6; i++) c.fillRect(i * 90, -90, 4, 180);
  for (let i = 0; i < 6; i++) { c.fillStyle = o.win || 'rgba(255,90,70,.9)'; c.beginPath(); c.arc(-300 + i * 110, -20, 14, 0, TAU); c.fill(); }
  const b = Math.sin(t * 5) > .3 ? 1 : .2; c.fillStyle = rgba('#ff3030', b * (o.alarm ?? 1)); c.beginPath(); c.arc(150, -238, 9, 0, TAU); c.fill();
  // propeller blur
  c.fillStyle = 'rgba(180,220,255,.2)'; c.beginPath(); c.ellipse(-640, 0, 10, 80, 0, 0, TAU); c.fill();
  if (o.tube) { c.fillStyle = '#05101a'; c.beginPath(); c.arc(520, 40, 26, 0, TAU); c.fill(); }
  c.restore();
}
// ---------------- the compartment (cross-section) ----------------
const ROOMS = { L: -1100, R: 1100, top: -680, locker: [-200, -40], hatch: 820, tube: -880 };
function compartment(c, t, S) {
  const cam = { ...S.cam, y: S.cam.y + 250, z: S.cam.z * 1.12 }, sh = S.shake || SH0;
  drawSky(c, '#03101c', '#061a2a', '#041220');
  c.save(); camApply(c, cam, 1, sh); c.rotate(S.tilt ?? 0);
  // hull interior with ribs
  const wg = c.createLinearGradient(0, ROOMS.top, 0, 0); wg.addColorStop(0, '#1b2731'); wg.addColorStop(1, '#0e171f');
  c.fillStyle = wg; c.beginPath(); rrect(c, ROOMS.L, ROOMS.top, ROOMS.R - ROOMS.L, -ROOMS.top + 40, 160);
  for (const px of [-560, 0, 560]) { c.moveTo(px + 70, -380); c.arc(px, -380, 70, 0, TAU); }
  c.fill('evenodd');
  // portholes: deep water outside, particles, fish
  for (const px of [-560, 0, 560]) {
    c.save(); c.beginPath(); c.arc(px, -380, 70, 0, TAU); c.clip();
    c.fillStyle = '#04304f'; c.fillRect(px - 80, -460, 160, 160);
    for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(200,235,255,.6)'; c.beginPath(); c.arc(px - 60 + ((i * 37 + t * 20) % 130), -440 + ((i * 53 - t * 40) % 140 + 140) % 140, 2, 0, TAU); c.fill(); }
    if (S.fish) { const fx = px + 120 - ((t * 60 + px) % 300); c.fillStyle = '#0a1a28'; c.beginPath(); c.ellipse(fx, -390, 26, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(fx + 24, -390); c.lineTo(fx + 40, -402); c.lineTo(fx + 40, -378); c.fill(); }
    c.restore();
    c.strokeStyle = '#8a98a6'; c.lineWidth = 14; c.beginPath(); c.arc(px, -380, 76, 0, TAU); c.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.fillStyle = '#c9d2dc'; c.beginPath(); c.arc(px + Math.cos(a) * 76, -380 + Math.sin(a) * 76, 4, 0, TAU); c.fill(); }
  }
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 18; for (let x = ROOMS.L + 120; x < ROOMS.R; x += 280) { c.beginPath(); c.moveTo(x, ROOMS.top + 30); c.lineTo(x, 0); c.stroke(); }
  // pipes & valves under the ceiling
  c.strokeStyle = '#3a4a56'; c.lineWidth = 22; c.beginPath(); c.moveTo(ROOMS.L + 100, ROOMS.top + 80); c.lineTo(ROOMS.R - 100, ROOMS.top + 80); c.stroke();
  c.strokeStyle = '#2a3640'; c.lineWidth = 14; c.beginPath(); c.moveTo(ROOMS.L + 100, ROOMS.top + 120); c.lineTo(ROOMS.R - 100, ROOMS.top + 120); c.stroke();
  for (const vx of [-700, -100, 420]) { c.strokeStyle = '#b08a40'; c.lineWidth = 8; c.beginPath(); c.arc(vx, ROOMS.top + 80, 26, 0, TAU); c.stroke(); }
  // spraying leak
  if (S.leak) { c.save(); c.globalAlpha = .8; for (let i = 0; i < 18; i++) { const u = ((t * 3 + i / 18) % 1); c.fillStyle = 'rgba(190,230,255,.8)'; c.beginPath(); c.arc(300 + u * 260, ROOMS.top + 100 + u * u * 520 + Math.sin(i) * 10, 3 + u * 3, 0, TAU); c.fill(); } c.restore(); }
  // locker with the suit
  const [l0, l1] = ROOMS.locker;
  c.fillStyle = '#0a1118'; c.fillRect(l0 - 120, -560, 240, 560); c.strokeStyle = '#5a6a78'; c.lineWidth = 6; c.strokeRect(l0 - 120, -560, 240, 560);
  if (S.suitHang) { c.save(); c.translate(l0, -470); const sw = Math.sin(t * 2) * .05; c.rotate(sw);
    c.fillStyle = SUIT; c.beginPath(); c.arc(0, -10, 42, 0, TAU); c.fill(); c.fillStyle = '#1e3a52'; c.beginPath(); c.ellipse(8, -10, 24, 28, 0, 0, TAU); c.fill();
    c.fillStyle = SUIT; c.beginPath(); rrect(c, -50, 30, 100, 190, 30); c.fill(); c.beginPath(); capsule(c, -46, 50, 16, -70, 190, 13); capsule(c, 46, 50, 16, 70, 190, 13); c.fill();
    c.beginPath(); capsule(c, -24, 210, 18, -26, 380, 15); capsule(c, 24, 210, 18, 26, 380, 15); c.fill();
    if (S.suitGlow) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = S.suitGlow; c.drawImage(TEX.dot, -220, -150, 440, 600); }
    c.restore(); }
  // airlock hatch (right) and torpedo tube (left)
  c.save(); c.translate(ROOMS.hatch, -260); const ho = S.hatchOpen || 0;
  c.fillStyle = '#04101a'; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill();
  c.fillStyle = '#4a5a68'; c.save(); c.scale(1 - ho * .85, 1); c.beginPath(); c.arc(0, 0, 140, 0, TAU); c.fill(); c.strokeStyle = '#c9a24a'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.stroke(); c.restore();
  c.strokeStyle = '#8a98a6'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.stroke(); c.restore();
  c.save(); c.translate(ROOMS.tube, -220); const to = S.tubeOpen || 0;
  c.fillStyle = '#02080e'; c.beginPath(); c.arc(0, 0, 110, 0, TAU); c.fill(); c.fillStyle = '#3a4a56'; c.save(); c.translate(-to * 160, 0); c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = '#8a98a6'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 110, 0, TAU); c.stroke();
  c.fillStyle = '#ffcf5a'; c.font = '900 26px Montserrat'; c.textAlign = 'center'; c.fillText('ТОРПЕДНАЯ ТРУБА', 0, -140); c.restore();
  if (S.lever !== undefined) { c.save(); c.translate(-520, -40); c.fillStyle = '#2a3640'; c.fillRect(-40, -20, 80, 40); c.rotate(-.9 + S.lever * 1.6); c.strokeStyle = '#c9d2dc'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -200); c.stroke(); c.fillStyle = '#c23a2a'; c.beginPath(); c.arc(0, -200, 22, 0, TAU); c.fill(); c.restore(); }
  // floor
  c.fillStyle = '#081018'; c.fillRect(ROOMS.L - 300, 0, ROOMS.R - ROOMS.L + 600, 600);
  c.strokeStyle = rgba('#7fd8ff', .45); c.lineWidth = 4; c.beginPath(); c.moveTo(ROOMS.L, 0); c.lineTo(ROOMS.R, 0); c.stroke();
  // characters
  const R = {};
  if (S.friend) R.friend = fig(c, S.friend, S.friend.suit ? suited(friendStyle('#7fd8ff')) : friendStyle('#ff8a6a'), t);
  if (S.hero) R.hero = fig(c, S.hero, S.hero.suit ? suited(heroStyle(S.face, S.faceGlow ?? 1, '#7fd8ff')) : heroStyle(S.face, S.faceGlow ?? 1, S.rimH || '#ff8a6a'), t);
  if (S.extra) S.extra(c, R);
  // water (in front: submerged parts look under water)
  const lvl = S.water || 0;
  if (lvl > 0) { const wy = -lvl;
    c.save(); const g = c.createLinearGradient(0, wy, 0, 0); g.addColorStop(0, 'rgba(60,150,200,.55)'); g.addColorStop(1, 'rgba(10,50,80,.78)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(ROOMS.L - 300, 600); for (let x = ROOMS.L - 300; x <= ROOMS.R + 300; x += 40) c.lineTo(x, wy + Math.sin(x * .012 + t * 3) * 8 + Math.sin(x * .03 - t * 5) * 4); c.lineTo(ROOMS.R + 300, 600); c.fill();
    c.strokeStyle = 'rgba(200,240,255,.7)'; c.lineWidth = 4; c.beginPath(); for (let x = ROOMS.L - 300; x <= ROOMS.R + 300; x += 40) { const y = wy + Math.sin(x * .012 + t * 3) * 8 + Math.sin(x * .03 - t * 5) * 4; x === ROOMS.L - 300 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.restore(); }
  c.restore();
  // red alarm wash
  const pulse = .5 + .5 * Math.sin(t * TAU / .9), red = S.red ?? 1;
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba(mixHex('#ffffff', '#ff6a5a', .5 * red), .45 + .35 * pulse * red); c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ff1e1e', .1 * pulse * red); c.fillRect(0, 0, W, H); c.restore();
  return R;
}
