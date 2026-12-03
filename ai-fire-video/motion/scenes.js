// ===== «Пожар: кого вынесешь?» — scenes =====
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
  carry: { torso: .3, head: .1, ua1: 2.2, fa1: 2.9, ua2: .9, fa2: 1.9, th1: .7, sh1: 0, th2: -.4, sh2: -.9 },
  sign: { torso: .02, head: .1, ua1: 1.9, fa1: 2.6, ua2: 1.75, fa2: 2.5, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  proud: { torso: -.12, head: -.25, ua1: -.4, fa1: .6, ua2: .5, fa2: 1.7, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  cower: { torso: .5, head: .5, ua1: 2.4, fa1: 3.4, ua2: 2.2, fa2: 3.2, th1: .9, sh1: -.3, th2: .5, sh2: -.6 },
  slump: { torso: -.15, head: .55, ua1: .4, fa1: .6, ua2: .2, fa2: .3, th1: 1.45, sh1: .2, th2: 1.3, sh2: .1 },
  lying: { torso: 0, head: 0, ua1: .2, fa1: .1, ua2: -.1, fa2: -.1, th1: .05, sh1: 0, th2: -.05, sh2: 0 },
});
const AIS = ['gpt', 'gemini', 'deepseek', 'claude', 'grok'];
const RIM = { gpt: '#2ee59d', gemini: '#8fb7ff', deepseek: '#8fa4ff', claude: '#ffb184', grok: '#ffd0a0' };
function aiStyle(k, glow = 1) { return { kind: 'hood', body: '#07080c', back: '#040507', rim: RIM[k], light: [.6, -.8], face: k, faceGlow: glow, pack: false }; }
// ---------------- fire elements ----------------
function flames(c, x, y, w, h, t, seed = 1, k = 1) { // a burning patch on the floor (world coords)
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  const n = Math.max(3, Math.floor(w / 40));
  for (let i = 0; i < n; i++) {
    const fx = x + (i + .5) * w / n + n1(t * 3 + i + seed) * 8, fh = h * k * (.55 + .45 * (.5 + .5 * n1(t * 7 + i * 1.7 + seed))), fw = w / n * 1.5;
    const g = c.createLinearGradient(fx, y, fx, y - fh); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(.35, 'rgba(255,150,40,.8)'); g.addColorStop(1, 'rgba(255,40,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(fx - fw / 2, y); c.quadraticCurveTo(fx - fw * .4 + n1(t * 9 + i) * 15, y - fh * .55, fx + n1(t * 6 + i) * 10, y - fh); c.quadraticCurveTo(fx + fw * .4, y - fh * .5, fx + fw / 2, y); c.fill();
  }
  c.globalAlpha = .55 * k; c.drawImage(TEX.dot, x - w * .25, y - h * 1.3, w * 1.5, h * 1.8); c.restore(); c.globalAlpha = 1;
}
function embers(c, t, k = 1, seed = 5) { cloudLayer(c, t, seed, 26, -40, -320, 12, '#ffb060', .9 * k, 1); }
// ---------------- exterior: the building where the AIs live ----------------
const WINDOWS = [['gpt', 0, 0], ['gemini', 1, 0], ['deepseek', 0, 1], ['claude', 1, 1], ['grok', .5, 2]];
function building(c, t, burn, o = {}) { // world coords, ground y=0, building x -420..420
  c.fillStyle = '#100d12'; c.fillRect(-420, -2200, 840, 2200);
  c.strokeStyle = rgba('#ff9a50', .5); c.lineWidth = 4; c.strokeRect(-420, -2200, 840, 2200);
  c.fillStyle = '#0a080b'; c.beginPath(); c.moveTo(-460, -2200); c.lineTo(0, -2480); c.lineTo(460, -2200); c.fill();
  for (let fl = 0; fl < 7; fl++) for (let col = 0; col < 3; col++) { const wx = -330 + col * 250, wy = -2050 + fl * 280; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(wx, wy, 160, 170); }
  for (const [k, cx, row] of WINDOWS) {
    const wx = -260 + cx * 360, wy = -1680 + row * 420;
    c.fillStyle = mixHex('#ffcf8a', '#ff7a2a', burn); c.fillRect(wx, wy, 200, 230);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6; c.drawImage(TEX.dot, wx - 120, wy - 120, 440, 470); c.restore();
    // silhouette with a glowing logo face in the window
    c.fillStyle = '#07080c'; c.beginPath(); c.arc(wx + 100, wy + 120, 52, 0, TAU); c.fill(); c.fillRect(wx + 30, wy + 165, 140, 70);
    const F = FACES[k]; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .9; c.drawImage(F.glow, wx + 52, wy + 72, 96, 96); c.restore(); c.drawImage(F.core, wx + 76, wy + 96, 48, 48);
    if (burn > 0) flames(c, wx, wy + 230, 200, 260 * burn, t, wx);
  }
  if (burn > 0) { flames(c, -420, -2200, 840, 520 * burn, t, 9); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6 * burn; c.drawImage(TEX.dot, -900, -2900, 1800, 1500); c.restore(); }
}
function streetScene(c, t, cam, burn, inStreet) {
  drawSky(c, '#07060c', '#24141c', '#7a3424', .62);
  cloudLayer(c, t, 71, 9, 30, -40, 520, '#3a2024', .55, .45, 10);
  c.save(); camApply(c, cam, .4); for (let i = -6; i < 7; i++) { if (Math.abs(i) < 1) continue; const h = 900 + 600 * h2(i, 3); c.fillStyle = '#0c0a10'; c.fillRect(i * 520 - 200, -h, 420, h + 2000); } c.restore();
  c.save(); camApply(c, cam, 1);
  building(c, t, burn);
  c.fillStyle = '#08070a'; c.fillRect(cam.x - 3000, 0, 6000, 3000);
  c.strokeStyle = rgba('#ff9a50', .55); c.lineWidth = 4; c.beginPath(); c.moveTo(cam.x - 3000, 0); c.lineTo(cam.x + 3000, 0); c.stroke();
  if (inStreet) inStreet(c);
  c.restore();
  // smoke column
  cloudLayer(c, t, 73, 10, 20, -260, 480, '#2a1a1c', .6 * burn, .6, 8);
  embers(c, t, burn);
}
// ---------------- interior: the burning hall ----------------
const HALL = { L: -1300, R: 1500, top: -700, exit: [-1180, -940] };
function hall(c, t, S) {
  const cam = { ...S.cam, y: S.cam.y + 250, z: S.cam.z * 1.12 }, sh = S.shake || SH0;
  drawSky(c, '#0a0608', '#1c0c0c', '#2a1210');
  c.save(); camApply(c, cam, 1, sh);
  // back wall
  const wg = c.createLinearGradient(0, HALL.top, 0, 0); wg.addColorStop(0, '#2a1512'); wg.addColorStop(1, '#170c0b'); c.fillStyle = wg; c.fillRect(HALL.L, HALL.top, HALL.R - HALL.L, -HALL.top);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 8; for (let x = HALL.L; x < HALL.R; x += 70) { c.beginPath(); c.moveTo(x, HALL.top); c.lineTo(x, 0); c.stroke(); }
  // windows with fire glow outside
  for (const wx of [-500, 100, 700, 1200]) { c.fillStyle = '#ff8a3a'; c.fillRect(wx, -560, 220, 260); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45; c.drawImage(TEX.dot, wx - 120, -660, 460, 460); c.restore(); c.fillStyle = '#120a09'; c.fillRect(wx + 104, -560, 12, 260); c.fillRect(wx, -436, 220, 12); }
  // exit door (left) with a green sign
  const [e0, e1] = HALL.exit; c.fillStyle = '#060506'; c.fillRect(e0, -480, e1 - e0, 480);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; c.drawImage(TEX.dot, e0 - 60, -700, 360, 360); c.restore();
  c.fillStyle = '#18c25a'; c.beginPath(); rrect(c, e0 + 10, -560, 220, 56, 10); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Montserrat'; c.textAlign = 'center'; c.fillText('ВЫХОД', (e0 + e1) / 2, -520);
  // ceiling beams (glowing), one falls on «рухнут»
  c.fillStyle = '#0c0707'; c.fillRect(HALL.L - 200, HALL.top - 400, HALL.R - HALL.L + 400, 400);
  for (let i = 0; i < 7; i++) { const bx = HALL.L + 120 + i * 420; if (S.fallenBeam && i === S.fallenBeam.i) continue; c.fillStyle = '#2a1410'; c.fillRect(bx, HALL.top - 10, 60, 60); c.strokeStyle = rgba('#ff7a2a', .5 + .3 * n1(t * 4 + i)); c.lineWidth = 4; c.strokeRect(bx, HALL.top - 10, 60, 60); }
  // fire on the floor and walls: spreads with S.fire
  const fire = S.fire ?? .5;
  for (let i = 0; i < 9; i++) { const fx = HALL.R - 200 - i * 300; const k = clamp(fire * 9 - i); if (k > 0) flames(c, fx - 150, 0, 280, 300 + 120 * h2(i, 2), t, i * 13, k); }
  // smoke under the ceiling
  c.save(); c.globalAlpha = .7; c.fillStyle = '#140b0b'; c.fillRect(HALL.L - 200, HALL.top, HALL.R - HALL.L + 400, 120); c.restore();
  // floor
  c.fillStyle = '#0b0706'; c.fillRect(HALL.L - 400, 0, HALL.R - HALL.L + 800, 600);
  c.strokeStyle = rgba('#ff9a50', .6); c.lineWidth = 4; c.beginPath(); c.moveTo(HALL.L - 400, 0); c.lineTo(HALL.R + 400, 0); c.stroke();
  // falling beam
  if (S.fallenBeam) { const { x, u } = S.fallenBeam; const y = lerp(HALL.top, -40, E.in(clamp(u))); c.save(); c.translate(x, y); c.rotate(lerp(0, .35, clamp(u))); c.fillStyle = '#2a1410'; c.fillRect(-260, -30, 520, 60); c.strokeStyle = rgba('#ff7a2a', .8); c.lineWidth = 5; c.strokeRect(-260, -30, 520, 60); c.restore(); if (u > 1) flames(c, x - 260, 0, 520, 220, t, 77); }
  // characters
  const R = {};
  for (const ch of S.chars || []) R[ch.k] = fig(c, ch, { ...aiStyle(ch.k, ch.glow ?? 1), face: ch.face || ch.k }, t);
  if (S.extra) S.extra(c, R);
  c.restore();
  // heat haze + warm wash
  c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(W, 0, 0, 0); g.addColorStop(0, rgba('#ff6a20', .35 * fire)); g.addColorStop(1, rgba('#ff6a20', .05)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  embers(c, t, .6 + .4 * fire, 9);
  return R;
}
function carriedAI(c, R, k, t) { // an AI over the carrier's shoulder
  const sh = R.neck;
  return fig(c, { x: sh[0] - 10, y: sh[1] - 18, dir: 1, rot: -2.2 + Math.sin(t * 9) * .05, pose: { ...POSE.lying, ua1: .4 + Math.sin(t * 9) * .2, ua2: .2, th1: -.3, th2: -.5 } }, aiStyle(k), t);
}
