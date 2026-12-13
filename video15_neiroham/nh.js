// ===== Нейрохам: chat-avatar head (rounded square, glowing screen face), backwards cap, hoodie silhouette =====
'use strict';
const NHC = { head0: '#3a56d6', head1: '#1b2a7a', edge: '#0b1240', scr: '#060b26', face: '#8fe9ff', faceGlow: '#2fd0ff', rim: '#5fa8ff', cap: '#e8342c', capD: '#a51d18', body: '#0c0e16' };
// st: { expr: 'smug'|'angry'|'wide'|'chew'|'wink'|'bored'|'happy', mouth: 0..1, look: -1..1, lookY, blink: 0..1, armL: [sh, el], armR: [sh, el], glasses: 0..1, lean, squash, hold: fn(c, hand) }
function drawNH(c, x, y, s, st = {}, t = 0) {
  const sq = st.squash || 0, lean = st.lean || 0;
  c.save(); c.translate(x, y); c.scale(s * (1 + sq * .12), s * (1 - sq * .12)); if (st.flip) c.scale(-1, 1);
  if (!st.sit) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, 150, 22, 0, 0, TAU); c.fill(); }
  c.rotate(lean * .12);
  const bodyTop = -330, hx = 0, hy = bodyTop - 150;
  // legs
  const legs = st.legs || [0, 0];
  if (st.sit) for (const [i, sx] of [[0, -40], [1, 56]]) { // seated: thighs forward, shins dangling
    const sw = st.sit === 'dangle' ? Math.sin(t * 3.2 + i * 1.7) * .35 : 0, kx = sx + 110, ky = -140, fx = kx + Math.sin(sw) * 130, fy = ky + Math.cos(sw) * 130;
    c.fillStyle = NHC.body; c.beginPath(); capsule(c, sx, -160, 32, kx, ky, 28); c.fill(); c.beginPath(); capsule(c, kx, ky, 28, fx, fy, 26); c.fill();
    c.fillStyle = '#e9edf7'; c.beginPath(); c.ellipse(fx + 22, fy + 6, 46, 22, sw, 0, TAU); c.fill(); c.fillStyle = '#151a28'; c.beginPath(); c.ellipse(fx + 22, fy - 2, 42, 15, sw, Math.PI, TAU); c.fill();
  }
  else for (const [i, sx] of [[0, -48], [1, 48]]) {
    const a = legs[i]; const kx = sx + Math.sin(a) * 70, ky = -Math.cos(a) * 70;
    c.fillStyle = NHC.body; c.beginPath(); capsule(c, sx, -150, 30, kx, ky - 20, 28); c.fill();
    c.fillStyle = '#e9edf7'; c.beginPath(); c.ellipse(kx + sx * .25, ky - 10, 48, 22, 0, 0, TAU); c.fill();
    c.fillStyle = '#151a28'; c.beginPath(); c.ellipse(kx + sx * .25, ky - 18, 44, 16, 0, Math.PI, TAU); c.fill();
  }
  // arms behind body if raised back? draw after body for front
  // hoodie body
  const bw0 = 120, bw1 = 150;
  c.fillStyle = NHC.body; c.beginPath(); c.moveTo(-bw0, bodyTop + 20); c.quadraticCurveTo(-bw0 - 10, bodyTop - 10, -bw0 + 40, bodyTop - 18);
  c.lineTo(bw0 - 40, bodyTop - 18); c.quadraticCurveTo(bw0 + 10, bodyTop - 10, bw0, bodyTop + 20); c.lineTo(bw1, -150); c.quadraticCurveTo(0, -120, -bw1, -150); c.closePath(); c.fill();
  // rim on right side
  c.save(); c.clip(); c.strokeStyle = rgba(NHC.rim, .85); c.lineWidth = 10; c.shadowColor = NHC.rim; c.shadowBlur = 18;
  c.beginPath(); c.moveTo(bw0 - 30, bodyTop - 16); c.quadraticCurveTo(bw0 + 8, bodyTop - 8, bw0 - 2, bodyTop + 20); c.lineTo(bw1 - 2, -152); c.stroke();
  // pocket + strings
  c.shadowBlur = 0; c.strokeStyle = 'rgba(120,150,255,.22)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-80, -200); c.quadraticCurveTo(0, -180, 80, -200); c.stroke();
  c.strokeStyle = 'rgba(230,235,255,.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, bodyTop - 6); c.lineTo(-30, bodyTop + 70); c.moveTo(26, bodyTop - 6); c.lineTo(30, bodyTop + 66); c.stroke();
  // chest print
  c.fillStyle = 'rgba(95,168,255,.9)'; c.font = '900 40px Unbounded'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); if (st.flip) c.scale(-1, 1); c.fillText('НХ', 0, bodyTop + 120); c.restore();
  c.restore();
  // arms
  const arm = (side, ang) => {
    const [a1, a2] = ang || [0.2, 0.3]; const sx = side * 112, sy = bodyTop + 10;
    const ex = sx + side * Math.sin(a1) * 120, ey = sy + Math.cos(a1) * 120, hx2 = ex + side * Math.sin(a1 + a2) * 110, hy2 = ey + Math.cos(a1 + a2) * 110;
    c.fillStyle = NHC.body; c.beginPath(); capsule(c, sx, sy, 34, ex, ey, 28); c.fill(); c.beginPath(); capsule(c, ex, ey, 28, hx2, hy2, 26); c.fill();
    c.strokeStyle = rgba(NHC.rim, side > 0 ? .7 : .25); c.lineWidth = 5; c.beginPath(); c.arc(hx2, hy2, 38, 0, TAU); c.stroke();
    c.fillStyle = '#121624'; c.beginPath(); c.arc(hx2, hy2, 36, 0, TAU); c.fill();
    return { x: hx2, y: hy2, a: a1 + a2 };
  };
  const hL = arm(-1, st.armL), hR = arm(1, st.armR);
  if (st.hold) st.hold(c, hL, hR);
  // head
  c.save(); c.translate(hx + (st.look || 0) * 10, hy + (st.lookY || 0) * 6); c.rotate((st.tilt || 0) * .2);
  const HW = 300, HH = 272;
  // cap (behind top)
  const cap = st.cap === undefined ? 1 : st.cap;
  if (cap > 0) {
    c.save(); c.translate(0, -HH / 2 + 18);
    c.fillStyle = NHC.capD; c.beginPath(); c.ellipse(-120, 14, 92, 26, -.18, 0, TAU); c.fill(); // visor pointing back-left
    c.fillStyle = NHC.cap; c.beginPath(); c.ellipse(4, 6, 150, 98, 0, Math.PI, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-30, -54, 60, 22, -.2, 0, TAU); c.fill();
    c.fillStyle = NHC.capD; c.fillRect(-148, 0, 300, 14); c.restore();
  }
  // head block
  const g = c.createLinearGradient(-HW / 2, -HH / 2, HW / 2, HH / 2); g.addColorStop(0, NHC.head0); g.addColorStop(1, NHC.head1);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = g; c.beginPath(); rrect(c, -HW / 2, -HH / 2, HW, HH, 62); c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0; c.lineWidth = 8; c.strokeStyle = NHC.edge; c.stroke();
  c.strokeStyle = rgba(NHC.rim, .9); c.lineWidth = 6; c.shadowColor = NHC.rim; c.shadowBlur = 16; c.beginPath(); c.moveTo(HW / 2 - 4, -HH / 2 + 70); c.lineTo(HW / 2 - 4, HH / 2 - 70); c.stroke(); c.shadowBlur = 0;
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-80, -96, 64, 18, -.25, 0, TAU); c.fill();
  // screen
  const SW = 236, SH = 176; c.fillStyle = NHC.scr; c.beginPath(); rrect(c, -SW / 2, -SH / 2 + 14, SW, SH, 40); c.fill();
  c.save(); c.beginPath(); rrect(c, -SW / 2, -SH / 2 + 14, SW, SH, 40); c.clip();
  // scanlines
  c.fillStyle = 'rgba(47,208,255,.05)'; for (let i = -SH / 2 + 14; i < SH / 2 + 14; i += 8) c.fillRect(-SW / 2, i, SW, 3);
  drawNHFace(c, st, t);
  c.restore();
  c.strokeStyle = 'rgba(143,233,255,.25)'; c.lineWidth = 3; c.beginPath(); rrect(c, -SW / 2, -SH / 2 + 14, SW, SH, 40); c.stroke();
  // sunglasses
  const gl = st.glasses || 0;
  if (gl > 0) { c.save(); c.translate(0, lerp(-200, 0, gl)); c.globalAlpha = clamp(gl * 3);
    c.fillStyle = '#05060a'; c.beginPath(); rrect(c, -112, -16, 100, 54, 16); rrect(c, 12, -16, 100, 54, 16); c.fill(); c.fillRect(-14, -8, 28, 10);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-96, -6); c.lineTo(-70, -6); c.lineTo(-90, 30); c.lineTo(-104, 30); c.fill(); c.beginPath(); c.moveTo(28, -6); c.lineTo(54, -6); c.lineTo(34, 30); c.lineTo(20, 30); c.fill();
    c.restore(); }
  c.restore();
  c.restore();
  return { hL, hR };
}
function drawNHFace(c, st, t) {
  const ex = st.expr || 'smug', m = clamp(st.mouth || 0), lk = (st.look || 0) * 14, ly = (st.lookY || 0) * 8, bl = clamp(st.blink || 0);
  c.save(); c.translate(lk, ly + 10); c.fillStyle = NHC.face; c.strokeStyle = NHC.face; c.shadowColor = NHC.faceGlow; c.shadowBlur = 22; c.lineCap = 'round'; c.lineJoin = 'round';
  const eye = (x, side) => {
    let h = 34, lid = 0, ang = 0;
    if (ex === 'smug' || ex === 'bored') lid = ex === 'bored' ? .62 : .48;
    if (ex === 'angry') { lid = .3; ang = side * .35; }
    if (ex === 'wide') h = 46;
    if (ex === 'happy') { c.lineWidth = 11; c.beginPath(); c.arc(x, -10, 22, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    if (ex === 'wink' && side > 0) { c.lineWidth = 10; c.beginPath(); c.moveTo(x - 22, -8); c.lineTo(x + 22, -12); c.stroke(); return; }
    h *= 1 - bl * .9;
    c.save(); c.translate(x, -12); c.rotate(ang);
    c.beginPath(); rrect(c, -22, -h / 2, 44, h, 14); c.fill();
    if (lid > 0) { c.fillStyle = NHC.scr; c.shadowBlur = 0; c.fillRect(-30, -h / 2 - 6, 60, h * lid + 6); c.fillStyle = NHC.face; c.shadowBlur = 22; c.fillRect(-26, -h / 2 + h * lid - 4, 52, 6); }
    c.restore();
  };
  eye(-50, -1); eye(50, 1);
  if (ex === 'angry') { c.lineWidth = 9; c.beginPath(); c.moveTo(-78, -50); c.lineTo(-26, -34); c.moveTo(78, -50); c.lineTo(26, -34); c.stroke(); }
  if (ex === 'smug' || ex === 'wink') { c.lineWidth = 7; c.beginPath(); c.moveTo(22, -48); c.lineTo(76, -56); c.stroke(); }
  // mouth
  c.lineWidth = 9;
  if (m > .08) {
    const w = ex === 'chew' ? 46 : 58, h = 8 + m * 34;
    c.beginPath(); rrect(c, -w / 2 + 8, 40 - h / 2, w, h, Math.min(h / 2, 14)); c.fill();
    c.fillStyle = NHC.scr; c.shadowBlur = 0; c.beginPath(); rrect(c, -w / 2 + 16, 40 - h / 2 + 7, w - 16, Math.max(0, h - 14), 8); c.fill();
  } else if (ex === 'wide') { c.beginPath(); c.arc(8, 42, 14, 0, TAU); c.stroke(); }
  else if (ex === 'angry') { c.beginPath(); c.moveTo(-30, 50); c.lineTo(42, 44); c.stroke(); }
  else if (ex === 'happy') { c.beginPath(); c.arc(6, 26, 36, .2, Math.PI - .2); c.stroke(); }
  else { c.beginPath(); c.moveTo(-34, 42); c.quadraticCurveTo(10, 50, 44, 30); c.stroke(); } // smirk
  c.restore();
}

// ===== the friend from episode №1: dark climber, blue jacket, red scarf, helmet =====
function drawFriend(c, x, y, s, st = {}, t = 0) {
  // origin = hands grip point when hanging, or seat when sitting
  c.save(); c.translate(x, y); c.scale(s * (st.sx || 1), s * (st.sy || 1)); c.rotate(st.rot || 0);
  const D = '#151924', J = '#2f63b8', JL = '#5a8ee0', SC = '#d8312c';
  const limb = (x1, y1, x2, y2, r, col = D) => { c.fillStyle = col; c.beginPath(); capsule(c, x1, y1, r, x2, y2, r * .9); c.fill(); };
  if (st.pose === 'sit') {
    limb(-20, 20, 70, 26, 22); limb(70, 26, 76, 150, 20); limb(10, 20, 96, 30, 22); limb(96, 30, 102, 150, 20);
    c.fillStyle = J; c.beginPath(); rrect(c, -46, -170, 96, 200, 40); c.fill(); c.fillStyle = JL; c.fillRect(30, -160, 12, 170);
    const ar = st.arm || 0; limb(20, -140, 90 + ar * 20, -60 - ar * 60, 18, J); limb(90 + ar * 20, -60 - ar * 60, 140, -70 - ar * 90, 15, D);
    c.fillStyle = SC; c.beginPath(); rrect(c, -40, -180, 90, 34, 14); c.fill(); c.beginPath(); c.moveTo(-34, -160); c.lineTo(-70, -96 + Math.sin(t * 5) * 6); c.lineTo(-44, -100); c.fill();
    c.save(); c.translate(6, -236 + (st.headDrop || 0) * 40); c.rotate((st.headDrop || 0) * .5); c.fillStyle = D; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.fill(); c.fillStyle = '#e8b52a'; c.beginPath(); c.arc(0, -8, 58, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.fillRect(-62, -14, 124, 12);
    c.strokeStyle = 'rgba(150,190,255,.7)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 54, -.9, .9); c.stroke(); c.restore();
  } else { // hanging: hands at origin, body below
    const sw = st.swing || 0, kick = Math.sin(t * 9) * (st.kick || 0);
    limb(-14, 0, -24, 120, 17); limb(14, 0, 22, 120, 17); // arms up
    c.fillStyle = J; c.beginPath(); rrect(c, -50, 110, 100, 190, 40); c.fill(); c.fillStyle = JL; c.fillRect(28, 120, 12, 160);
    c.fillStyle = SC; c.beginPath(); rrect(c, -44, 104, 88, 30, 13); c.fill(); c.beginPath(); c.moveTo(30, 120); c.lineTo(80 + Math.sin(t * 6) * 10, 170); c.lineTo(52, 178); c.fill();
    c.save(); c.translate(0, 70); c.fillStyle = D; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); c.fillStyle = '#e8b52a'; c.beginPath(); c.arc(0, -8, 54, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.fillRect(-58, -14, 116, 11);
    if (st.mouth > .1) { c.fillStyle = '#ff9a8a'; c.beginPath(); c.ellipse(4, 24, 14, 6 + st.mouth * 14, 0, 0, TAU); c.fill(); }
    c.restore();
    limb(-22, 290, -30 - kick * 30, 440 + kick * 10, 20); limb(22, 290, 30 + kick * 30, 440 - kick * 10, 20);
    c.fillStyle = '#e9edf7'; c.beginPath(); c.ellipse(-36 - kick * 30, 452, 34, 16, 0, 0, TAU); c.ellipse(36 + kick * 30, 452, 34, 16, 0, 0, TAU); c.fill();
  }
  c.restore();
}
