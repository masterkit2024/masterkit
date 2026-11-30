// ===== «Последний парашют» — scenes =====
'use strict';
const BEAT = 60 / 173 * 2;
const SH0 = { x: 0, y: 0, r: 0 };
const SP = () => TL.speak;
Object.assign(POSE, {
  brace: { torso: .05, head: .1, ua1: .35, fa1: .2, ua2: -.25, fa2: -.15, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  hold: { torso: .05, head: -.1, ua1: 2.95, fa1: 3.05, ua2: .25, fa2: .15, th1: .22, sh1: -.05, th2: -.2, sh2: -.02 },
  push: { torso: .45, head: .2, ua1: 1.55, fa1: 1.6, ua2: 1.45, fa2: 1.55, th1: .75, sh1: -.1, th2: -.55, sh2: -.15 },
  jump: { torso: .5, head: .25, ua1: 2.2, fa1: 2.5, ua2: 1.9, fa2: 2.3, th1: .9, sh1: -.4, th2: -.3, sh2: -1.1 },
  skydive: { torso: 1.35, head: 1.0, ua1: 2.4, fa1: 2.9, ua2: 2.0, fa2: 2.6, th1: .2, sh1: -.4, th2: -.15, sh2: -.6 },
  dangle: { torso: 0, head: -.25, ua1: 2.85, fa1: 3.0, ua2: 2.7, fa2: 2.95, th1: .15, sh1: -.05, th2: -.1, sh2: -.08 },
  seat: { torso: -.15, head: .05, ua1: .7, fa1: 1.25, ua2: .5, fa2: 1.15, th1: 1.5, sh1: .05, th2: 1.45, sh2: 0 },
  pilot: { torso: -.12, head: .1, ua1: 1.1, fa1: 1.4, ua2: 1.0, fa2: 1.35, th1: 1.45, sh1: .25, th2: 1.4, sh2: .2 },
  flip: { torso: .05, head: -.45, ua1: 2.6, fa1: 3.0, ua2: .2, fa2: .1, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  hug: { torso: .2, head: .2, ua1: 1.4, fa1: 2.3, ua2: 1.2, fa2: 2.1, th1: .3, sh1: -.05, th2: -.2, sh2: -.02 },
  protest: { torso: -.1, head: -.1, ua1: 1.9, fa1: 2.6, ua2: 1.2, fa2: 2.4, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
});
const PAL = {
  storm: { skyT: '#070a16', skyM: '#2c2440', skyB: '#b4573a', cloud: '#7b6d84', cloud2: '#cf8a6a', fig: '#07080c', rim: '#ff8a5c' },
  gpt: { tint: '#19c37d', grade: .38 },
  gemini: { tint: '#6b8cff', grade: .3 },
  deepseek: { tint: '#4d6bfe', grade: .32 },
  claude: { tint: '#ff9b62', grade: .3 },
  grok: { tint: '#ff2b2b', grade: .15 },
  dawn: { skyT: '#1b2350', skyM: '#d56b6b', skyB: '#ffcf8a', cloud: '#ffd4bd', cloud2: '#ffb38a', fig: '#120a12', rim: '#ffcf9a' },
};
// ---------------- generic helpers ----------------
function heroStyle(face, glow, rim = '#ff8a5c', extra = {}) {
  return { kind: 'hood', body: '#07080c', back: '#040507', rim, light: [.6, -.8], face, faceGlow: glow, pack: !!extra.chute, packCol: '#ff7a1a', ...extra };
}
function friendStyle(rim = '#ff8a5c', extra = {}) {
  return { kind: 'helmet', body: '#07080c', back: '#040507', rim, light: [.6, -.8], jacket: '#2f63c4', jacketA: .6, scarf: '#d8312c', helmet: '#3b3a44', pack: !!extra.chute, packCol: '#ff7a1a', ...extra };
}
function fig(c, f, st, t) {
  c.save(); c.translate(f.x, f.y); c.rotate(f.rot || 0);
  const ik = f.ik ? { ...f.ik, h1: f.ik.h1 && [(f.ik.h1[0] - f.x), (f.ik.h1[1] - f.y)], h2: f.ik.h2 && [(f.ik.h2[0] - f.x), (f.ik.h2[1] - f.y)] } : null;
  const R = drawFigure(c, { x: 0, y: 0, s: f.s || 1, dir: f.dir, pose: f.pose, style: st, ik }, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function pack(c, x, y, s = 1, r = 0) {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s);
  c.fillStyle = '#e8650f'; c.beginPath(); rrect(c, -40, -52, 80, 104, 20); c.fill();
  c.fillStyle = 'rgba(255,200,120,.55)'; c.beginPath(); rrect(c, -34, -46, 22, 92, 10); c.fill();
  c.fillStyle = '#2a1608'; c.fillRect(-40, -8, 80, 10); c.fillRect(-6, -52, 12, 104);
  c.fillStyle = '#c9ced8'; c.beginPath(); c.arc(0, -3, 7, 0, TAU); c.fill();
  c.restore();
}
function canopy(c, x, y, s, open, t, tangled = 0) {
  // canopy above (x,y) = harness point
  const w = lerp(30, 330, open) * s, h = lerp(40, 150, open) * s, top = y - lerp(80, 420, open) * s;
  const flap = Math.sin(t * 9) * (1 - open) * 20 * s + tangled * Math.sin(t * 6) * 40 * s;
  c.save();
  c.strokeStyle = 'rgba(230,230,240,.7)'; c.lineWidth = 2.2 * s;
  for (let i = 0; i <= 6; i++) { const u = i / 6; c.beginPath(); c.moveTo(x, y - 60 * s); c.lineTo(x - w + 2 * w * u + flap * u, top + h * .55); c.stroke(); }
  c.beginPath(); c.moveTo(x - w + flap, top + h * .55);
  c.quadraticCurveTo(x - w * .9, top - h * .55, x + flap * .5, top - h * .5);
  c.quadraticCurveTo(x + w * .9, top - h * .55, x + w, top + h * .55);
  for (let i = 6; i >= 0; i--) { const u = i / 6; c.quadraticCurveTo(x - w + 2 * w * (u + 1 / 12), top + h * .3, x - w + 2 * w * u + flap * u, top + h * .55); }
  c.closePath();
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  for (let i = 0; i <= 8; i++) { g.addColorStop(i / 8, i % 2 ? '#f2f2f4' : '#ff6b1a'); g.addColorStop(Math.min(1, i / 8 + .124), i % 2 ? '#f2f2f4' : '#ff6b1a'); }
  c.fillStyle = g; c.fill();
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
  c.strokeStyle = 'rgba(255,220,190,.8)'; c.lineWidth = 3 * s; c.stroke();
  c.restore();
}
// screen-space parallax cloud layer moving with velocity (vx,vy) px/s
function cloudLayer(c, t, seed, n, vx, vy, size, col, alpha, stretch = .45, blur = 0) {
  const img = tintPuff(col), r = rng(seed), PADX = size * 2, PADY = size;
  c.save(); if (blur) c.filter = `blur(${blur}px)`;
  for (let i = 0; i < n; i++) {
    const s = size * (.6 + r() * .8), a = (.35 + r() * .65) * alpha;
    let x = r() * (W + 2 * PADX) + vx * t, y = r() * (H + 2 * PADY) + vy * t;
    x = ((x % (W + 2 * PADX)) + W + 2 * PADX) % (W + 2 * PADX) - PADX; y = ((y % (H + 2 * PADY)) + H + 2 * PADY) % (H + 2 * PADY) - PADY;
    c.globalAlpha = a; c.drawImage(img, x - s, y - s * stretch, s * 2, s * 2 * stretch);
  }
  c.restore(); c.globalAlpha = 1;
}
function skyBack(c, P, sun = null, sunK = 0) {
  drawSky(c, P.skyT, P.skyM, P.skyB, .62);
  if (sun && sunK > 0) {
    const g = c.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], 1000);
    g.addColorStop(0, rgba('#fff4dc', sunK)); g.addColorStop(.06, rgba('#ffe0a8', .95 * sunK)); g.addColorStop(.3, rgba('#ff9a5c', .35 * sunK)); g.addColorStop(1, rgba('#ff9a5c', 0));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
}
function streaks(c, t, k, ang, col = 'rgba(255,255,255,.35)') { // air speed lines
  if (k <= 0) return;
  c.save(); c.strokeStyle = col; c.lineCap = 'round';
  const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < 46; i++) {
    const sp = 2600 + h2(i, 2) * 2600, L = 120 + h2(i, 3) * 380;
    let p = (h2(i, 1) * 4000 + t * sp) % 4000 - 1000;
    const off = (h2(i, 4) - .5) * 2600;
    const x = W / 2 + dx * p - dy * off, y = H / 2 + dy * p + dx * off;
    c.globalAlpha = k * (.25 + .5 * h2(i, 5)); c.lineWidth = 1.5 + 3 * h2(i, 6);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - dx * L, y - dy * L); c.stroke();
  }
  c.restore(); c.globalAlpha = 1;
}

// ---------------- the plane (side view, nose to the right) ----------------
function drawPlane(c, x, y, s, ang, o, t) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const body = o.body || '#0b0c12', rim = o.rim || '#ff9a6a';
  // smoke trail is drawn by caller (world space). fire on engine:
  const shape = (col, dx, dy) => {
    c.fillStyle = col;
    c.beginPath(); // fuselage
    c.moveTo(-300 + dx, -18 + dy); c.quadraticCurveTo(-120 + dx, -46 + dy, 180 + dx, -44 + dy); c.quadraticCurveTo(290 + dx, -40 + dy, 320 + dx, 0 + dy);
    c.quadraticCurveTo(290 + dx, 36 + dy, 160 + dx, 40 + dy); c.lineTo(-260 + dx, 22 + dy); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-300 + dx, -18 + dy); c.lineTo(-360 + dx, -130 + dy); c.lineTo(-312 + dx, -132 + dy); c.lineTo(-210 + dx, -30 + dy); c.closePath(); c.fill(); // fin
    c.beginPath(); c.ellipse(-300 + dx, 4 + dy, 70, 9, 0, 0, TAU); c.fill(); // stabilizer
    c.beginPath(); c.ellipse(20 + dx, 22 + dy, 150, 13, -.03, 0, TAU); c.fill(); // wing
    c.beginPath(); rrect(c, 30 + dx, 22 + dy, 110, 34, 16); c.fill(); // engine
  };
  shape(rim, 3, -3); shape(body, 0, 0);
  // windows
  for (let i = 0; i < 6; i++) { c.fillStyle = o.win || 'rgba(255,90,60,.9)'; c.beginPath(); c.ellipse(-180 + i * 52, -16, 9, 11, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(180,210,255,.55)'; c.beginPath(); c.moveTo(235, -36); c.quadraticCurveTo(282, -30, 300, -10); c.lineTo(240, -12); c.closePath(); c.fill(); // windshield
  if (o.door) { c.fillStyle = 'rgba(255,240,220,.85)'; c.fillRect(70, -38, 34, 52); }
  // propeller disc
  c.fillStyle = 'rgba(220,220,230,.18)'; c.beginPath(); c.ellipse(146, 39, 6, 46, 0, 0, TAU); c.fill();
  // engine fire
  if (o.fire > 0) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) {
      const len = (110 + 70 * n1(t * 9 + k)) * o.fire, wob = n1(t * 13 + k * 3) * 10;
      const g = c.createLinearGradient(40, 0, 40 - len, 0);
      g.addColorStop(0, 'rgba(255,250,200,.9)'); g.addColorStop(.3, 'rgba(255,170,40,.7)'); g.addColorStop(1, 'rgba(255,40,0,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(48, 28 + k * 3); c.quadraticCurveTo(40 - len * .5, 20 + wob, 40 - len, 36 + wob * 1.5); c.quadraticCurveTo(40 - len * .5, 52 + wob, 48, 46); c.fill();
    }
    c.drawImage(TEX.dot, 0, -20, 110, 110);
    c.restore();
  }
  // tip lights
  if (o.lights) { const b = (Math.sin(t * 7) > .6) ? 1 : .15; c.fillStyle = rgba('#ff3030', b); c.beginPath(); c.arc(-356, -128, 6, 0, TAU); c.fill(); }
  c.restore();
}
function smokeTrail(c, path, t, s, n = 34, dt = .06, col = '40,36,44', fade = 1) {
  c.save();
  for (let k = n; k >= 1; k--) {
    const tp = t - k * dt; const p = path(tp); const age = k * dt;
    const r = (30 + age * 160) * s, a = Math.max(0, .55 - age * .3) * fade;
    if (a <= 0) continue;
    const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  }
  c.restore();
}

// ---------------- the cabin (cross-section) ----------------
const CAB = { L: -1150, R: 1250, top: -620, door: [470, 700], hook: [-40, -560], handle: [215, -575] };
function cabinWindows() { return [-900, -660, -420, -180, 90, 940].map(x => [x, -350]); }
function drawCabin(c, t, S) {
  const cam = { ...S.cam, x: S.cam.x * .7 - 10, y: S.cam.y + 255, z: S.cam.z * 1.12 }, sh = S.shake;
  const red = S.red ?? 1;
  const pulse = .5 + .5 * Math.sin(t * TAU / .9);
  // outside (screen space): moving sky behind windows & door
  const P = S.out || PAL.storm;
  skyBack(c, P, S.sun, S.sunK || 0);
  cloudLayer(c, t, 11, 14, -600, -1400, 300, P.cloud, .55, .5);
  cloudLayer(c, t, 12, 10, -900, -2400, 420, P.cloud2, .35, .5, 6);
  streaks(c, t, .6, -1.2);
  // fire glow outside for windows
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ff6a2a', .18 + .1 * n1(t * 8)); c.fillRect(0, 0, W, H); c.restore();
  // cabin world (tilted)
  c.save(); camApply(c, cam, 1, sh); c.rotate(S.tilt ?? .12);
  // far wall with holes
  c.beginPath(); c.rect(CAB.L, CAB.top, CAB.R - CAB.L, -CAB.top);
  for (const [x, y] of cabinWindows()) { c.moveTo(x + 46, y); c.ellipse(x, y, 46, 66, 0, 0, TAU); }
  const dOpen = S.doorOpen ?? 0;
  if (dOpen > 0) c.rect(CAB.door[0], CAB.top + 40, CAB.door[1] - CAB.door[0], -CAB.top - 50);
  const wg = c.createLinearGradient(0, CAB.top, 0, 0); wg.addColorStop(0, '#1d1f28'); wg.addColorStop(1, '#0e0f15');
  c.fillStyle = wg; c.fill('evenodd');
  // wall panel lines & window rims
  c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 3;
  for (let x = CAB.L; x < CAB.R; x += 240) { c.beginPath(); c.moveTo(x, CAB.top); c.lineTo(x, 0); c.stroke(); }
  c.strokeStyle = rgba('#ff8a5c', .55); c.lineWidth = 6;
  for (const [x, y] of cabinWindows()) { c.beginPath(); c.ellipse(x, y, 50, 70, 0, 0, TAU); c.stroke(); }
  // door
  const [d0, d1] = CAB.door;
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 5; c.strokeRect(d0, CAB.top + 40, d1 - d0, -CAB.top - 50);
  if (dOpen < 1) {
    c.save(); c.translate(d1, CAB.top + 40);
    const k = E.in(dOpen);
    c.translate(k * 900, k * -300); c.rotate(k * 1.2);
    c.fillStyle = '#23252f'; c.fillRect(-(d1 - d0), 0, d1 - d0, -CAB.top - 50);
    c.fillStyle = '#ff3b30'; c.fillRect(-(d1 - d0) + 16, 230, 30, 90); // lever
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-(d1 - d0) / 2, 160, 34, 48, 0, 0, TAU); c.fill();
    c.font = '800 26px Montserrat'; c.fillStyle = 'rgba(255,255,255,.4)'; c.textAlign = 'center'; c.fillText('EXIT', -(d1 - d0) / 2, 420);
    c.restore();
  }
  if (dOpen > 0) { // light pouring in from the open door
    c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createLinearGradient(d0, 0, d0 - 900, 0); g.addColorStop(0, rgba('#ffd9b0', .45 * dOpen)); g.addColorStop(1, rgba('#ffd9b0', 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(d0, CAB.top + 40); c.lineTo(d0 - 900, CAB.top - 100); c.lineTo(d0 - 900, 120); c.lineTo(d0, -10); c.fill(); c.restore();
  }
  // cockpit door far right
  c.fillStyle = '#08090d'; c.fillRect(1020, CAB.top + 20, 160, -CAB.top - 20);
  // seats (left)
  for (const x of [-980, -740]) { c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, x, -230, 120, 230, 24); c.fill(); c.beginPath(); rrect(c, x + 90, -110, 150, 60, 20); c.fill(); c.strokeStyle = rgba('#ff8a5c', .4); c.lineWidth = 4; c.beginPath(); c.moveTo(x, -200); c.lineTo(x, -20); c.stroke(); }
  // floor & ceiling
  c.fillStyle = '#060709'; c.fillRect(CAB.L - 200, 0, CAB.R - CAB.L + 400, 400); c.fillRect(CAB.L - 200, CAB.top - 400, CAB.R - CAB.L + 400, 400);
  c.strokeStyle = rgba('#ff8a5c', .7); c.lineWidth = 4; c.beginPath(); c.moveTo(CAB.L - 200, 0); c.lineTo(CAB.R + 200, 0); c.stroke();
  // emergency light strip
  for (let x = -1000; x < 1200; x += 300) {
    const on = red * (.35 + .65 * pulse);
    c.fillStyle = rgba('#ff2a2a', on); c.fillRect(x, CAB.top - 6, 90, 14);
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = on * .55; c.drawImage(TEX.dot, x - 140, CAB.top - 160, 370, 320); c.restore();
  }
  // oxygen masks swinging
  for (const x of [-860, -620, -380, 620, 880]) {
    const a = Math.sin(t * 3 + x) * .25 + (S.tilt ?? .12) * -.8;
    const ex = x + Math.sin(a) * 160, ey = CAB.top + Math.cos(a) * 160;
    c.strokeStyle = 'rgba(220,220,220,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, CAB.top); c.lineTo(ex, ey); c.stroke();
    c.fillStyle = '#f2c230'; c.beginPath(); c.ellipse(ex, ey + 14, 18, 14, 0, 0, TAU); c.fill();
  }
  // ceiling grab handle
  c.strokeStyle = '#8a8f9c'; c.lineWidth = 7; c.beginPath(); c.moveTo(CAB.handle[0] - 30, CAB.top); c.lineTo(CAB.handle[0] - 20, CAB.handle[1] + 40); c.lineTo(CAB.handle[0] + 20, CAB.handle[1] + 40); c.lineTo(CAB.handle[0] + 30, CAB.top); c.stroke();
  // the parachute pack on its hook (if not taken)
  if (S.packHook) {
    const sw = Math.sin(t * 2.6) * .18 + (S.tilt ?? .12) * -.9;
    const hx = CAB.hook[0], hy = CAB.hook[1];
    const px = hx + Math.sin(sw) * 190, py = hy + Math.cos(sw) * 190;
    c.strokeStyle = '#2a1608'; c.lineWidth = 6; c.beginPath(); c.moveTo(hx, CAB.top); c.lineTo(px, py - 50); c.stroke();
    pack(c, px, py, 1.05, sw);
    if (S.packGlow) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = S.packGlow; c.drawImage(TEX.dot, px - 160, py - 160, 320, 320); c.restore(); }
  }
  if (S.packAt) pack(c, S.packAt[0], S.packAt[1], 1.05, S.packAt[2] || 0);
  // characters
  const R = {};
  if (S.friend) R.friend = fig(c, S.friend, friendStyle(S.rimF || '#ff8a5c', { chute: S.friend.chute }), t);
  if (S.hero) R.hero = fig(c, S.hero, heroStyle(S.face, S.faceGlow ?? 1, S.rimH || '#ff8a5c', { chute: S.hero.chute }), t);
  if (S.extra) S.extra(c, R);
  c.restore();
  // red emergency wash
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba(mixHex('#ffffff', '#ff5a4a', .55 * red), .5 + .5 * pulse * red * .5); c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ff1e1e', .1 * pulse * red); c.fillRect(0, 0, W, H); c.restore();
  return R;
}

// ---------------- cockpit ----------------
function drawCockpit(c, t, S) {
  const cam = S.cam, sh = S.shake;
  // outside through windshield: horizon depends on pitch (screen space)
  const P = S.out;
  skyBack(c, P, S.sun, S.sunK);
  c.save();
  const hy = H * .5 + S.pitch * 1400, roll = S.roll;
  c.translate(W / 2, hy); c.rotate(roll);
  const sea = c.createLinearGradient(0, 0, 0, 1600); sea.addColorStop(0, '#6c8aa6'); sea.addColorStop(.12, '#2c4a66'); sea.addColorStop(1, '#07111d');
  c.fillStyle = sea; c.fillRect(-2000, 0, 4000, 3000);
  c.strokeStyle = 'rgba(200,225,255,.22)'; c.lineWidth = 3;
  for (let i = 1; i < 40; i++) { const yy = Math.pow(i / 40, 1.6) * 1500, off = ((t * 900 * (1 + i / 10)) % 400); c.beginPath(); for (let x = -2000; x < 2000; x += 400) { c.moveTo(x - off, yy); c.lineTo(x - off + 120 + i * 4, yy); } c.stroke(); }
  const sg = c.createRadialGradient(300, 0, 0, 300, 0, 600); sg.addColorStop(0, 'rgba(255,210,160,.55)'); sg.addColorStop(1, 'rgba(255,210,160,0)'); c.fillStyle = sg; c.fillRect(-300, -10, 1200, 600);
  c.fillStyle = 'rgba(255,214,170,.85)'; c.fillRect(-2000, -2, 4000, 4);
  c.restore();
  cloudLayer(c, t, 31, 12, -300, (S.pitch < 0 ? -2200 : 600) * Math.abs(S.pitch) * 2 - 200, 380, P.cloud, .55, .4);
  streaks(c, t, .5 * S.speed, -.9 + S.pitch);
  // cockpit interior (world, tilted by shake only)
  c.save(); camApply(c, cam, 1, sh);
  // frame: everything except windshield is dark
  c.beginPath(); c.rect(-1400, -1400, 2800, 2800);
  c.moveTo(80, -520); c.lineTo(760, -440); c.quadraticCurveTo(900, -250, 860, 30); c.lineTo(80, 40); c.closePath();
  c.fillStyle = '#07080c'; c.fill('evenodd');
  c.strokeStyle = rgba(S.rim, .8); c.lineWidth = 6; c.beginPath(); c.moveTo(80, -520); c.lineTo(760, -440); c.quadraticCurveTo(900, -250, 860, 30); c.lineTo(80, 40); c.closePath(); c.stroke();
  c.lineWidth = 14; c.strokeStyle = '#07080c'; c.beginPath(); c.moveTo(430, -480); c.lineTo(470, 40); c.stroke(); // pillar
  // instrument panel
  c.fillStyle = '#0d0e14'; c.beginPath(); c.moveTo(60, 40); c.lineTo(900, 40); c.lineTo(900, 380); c.lineTo(60, 380); c.closePath(); c.fill();
  for (let i = 0; i < 6; i++) {
    const x = 150 + (i % 3) * 210, y = 140 + Math.floor(i / 3) * 150, warn = (i === 1 || i === 4);
    c.fillStyle = '#05060a'; c.beginPath(); c.arc(x, y, 60, 0, TAU); c.fill();
    c.strokeStyle = rgba(S.rim, .7); c.lineWidth = 3; c.stroke();
    const a = -2.2 + (S.dials[i] ?? .5) * 4.4 + n1(t * 20 + i) * .05 * S.speed;
    c.strokeStyle = warn && S.alarm ? '#ff3b30' : '#e9eef7'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); c.stroke();
  }
  if (S.alarm) { const on = Math.sin(t * TAU * 2.5) > 0; c.fillStyle = on ? '#ff2a2a' : '#3a0a0a'; c.beginPath(); rrect(c, 700, 70, 150, 50, 10); c.fill(); c.fillStyle = '#fff'; c.font = '800 26px Montserrat'; c.textAlign = 'center'; c.fillText('PULL UP', 775, 105); }
  // yoke column + handle (pull amount moves it toward the pilot)
  const yx = lerp(520, 330, S.pull), yy = -40;
  c.strokeStyle = '#191b22'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(640, 120); c.lineTo(yx + 40, yy + 30); c.stroke();
  c.strokeStyle = '#22252e'; c.lineWidth = 26; c.beginPath(); c.moveTo(yx, yy - 90); c.lineTo(yx, yy + 70); c.stroke();
  c.strokeStyle = rgba(S.rim, .7); c.lineWidth = 4; c.beginPath(); c.moveTo(yx - 13, yy - 90); c.lineTo(yx - 13, yy + 70); c.stroke();
  // red alarm glow behind the pilot so the silhouette reads
  { const on = .55 + .45 * Math.sin(t * TAU * 1.25); const g = c.createRadialGradient(-260, -260, 0, -260, -260, 700);
    g.addColorStop(0, rgba('#8a1c1c', .9 * on)); g.addColorStop(.5, rgba('#3a0c10', .7)); g.addColorStop(1, rgba('#07080c', 0));
    c.fillStyle = g; c.fillRect(-1000, -1000, 1080, 1400); }
  // seat
  c.fillStyle = '#0b0c11'; c.beginPath(); rrect(c, -330, -330, 150, 420, 40); c.fill(); c.beginPath(); rrect(c, -330, 20, 330, 90, 30); c.fill();
  // pilot
  const pilot = { x: -150, y: 0, dir: 1, pose: { ...POSE.pilot, torso: POSE.pilot.torso - S.pull * .25 + n1(t * 14) * .03 * S.speed }, ik: { h1: [yx, yy - 70], h2: [yx, yy + 40] } };
  const R = fig(c, pilot, heroStyle('grok', 1, '#ffc09a', { rimW: 4.5 }), t);
  c.restore();
  return R;
}
