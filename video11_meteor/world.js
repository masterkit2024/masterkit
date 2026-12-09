// ===== «Обновление» (часть 3) — the arena in the data void; shared rig styles =====
'use strict';
const BEAT = 60 / 173 * 2;
const SH0 = { x: 0, y: 0, r: 0 };
const FOOT = 128; // hip height above the feet
Object.assign(POSE, {
  brace: { torso: .05, head: .1, ua1: .35, fa1: .2, ua2: -.25, fa2: -.15, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  push: { torso: .45, head: .2, ua1: 1.55, fa1: 1.6, ua2: 1.45, fa2: 1.55, th1: .75, sh1: -.1, th2: -.55, sh2: -.15 },
  shoulder: { torso: .62, head: .05, ua1: .35, fa1: 1.2, ua2: 1.85, fa2: 2.4, th1: .95, sh1: .05, th2: -.65, sh2: -.25 },
  leap: { torso: .7, head: .4, ua1: 2.3, fa1: 2.4, ua2: 1.8, fa2: 2.1, th1: 1.2, sh1: .2, th2: -.4, sh2: -1.2 },
  dive: { torso: .25, head: -.2, ua1: 2.95, fa1: 3.1, ua2: 2.8, fa2: 3.05, th1: .15, sh1: .05, th2: -.25, sh2: -.15 },
  land: { torso: .55, head: .3, ua1: .9, fa1: .5, ua2: -.4, fa2: -.6, th1: 1.7, sh1: -.4, th2: .4, sh2: -.9 },
  tablet: { torso: .05, head: .45, ua1: 1.0, fa1: 2.0, ua2: .9, fa2: 1.9, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  lever: { torso: .25, head: .25, ua1: 1.6, fa1: 1.8, ua2: 1.3, fa2: 1.7, th1: .45, sh1: -.1, th2: -.35, sh2: -.08 },
  climb: { torso: -.05, head: -.25, ua1: 2.7, fa1: 3.0, ua2: 2.1, fa2: 2.6, th1: .9, sh1: -.4, th2: .2, sh2: -.1 },
  climb2: { torso: -.05, head: -.25, ua1: 2.1, fa1: 2.6, ua2: 2.7, fa2: 3.0, th1: .2, sh1: -.1, th2: .9, sh2: -.4 },
  wheel: { torso: .3, head: .15, ua1: 1.45, fa1: 1.9, ua2: 1.2, fa2: 1.6, th1: .55, sh1: -.15, th2: -.4, sh2: -.1 },
  sitHurt: { torso: -.25, head: -.35, ua1: 2.5, fa1: 2.8, ua2: .9, fa2: .3, th1: 1.55, sh1: .1, th2: 1.3, sh2: -.2 },
  wave: { torso: -.1, head: -.45, ua1: 2.9, fa1: 3.2, ua2: .3, fa2: .2, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  look: { torso: -.05, head: -.4, ua1: .3, fa1: .2, ua2: -.2, fa2: -.1, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  point: { torso: .02, head: .05, ua1: 1.7, fa1: 1.75, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  snap: { torso: -.04, head: -.1, ua1: 2.15, fa1: 2.9, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  hip: { torso: -.05, head: .12, ua1: .7, fa1: -.9, ua2: -.25, fa2: -.15, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  cross: { torso: -.08, head: -.05, ua1: .75, fa1: 2.1, ua2: .65, fa2: 2.0, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  sitT: { torso: .05, head: .05, ua1: .9, fa1: 1.55, ua2: .75, fa2: 1.5, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  sitLeanIn: { torso: .3, head: .1, ua1: 1.1, fa1: 1.6, ua2: .9, fa2: 1.55, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  fistUp: { torso: -.05, head: -.1, ua1: 2.8, fa1: 3.3, ua2: .8, fa2: 1.5, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  slam: { torso: .45, head: .2, ua1: 1.25, fa1: 1.55, ua2: .8, fa2: 1.5, th1: 1.2, sh1: .1, th2: .9, sh2: .05 },
  standUp: { torso: .2, head: .05, ua1: 1.2, fa1: 1.55, ua2: .3, fa2: .2, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
});
const COL = { gpt: '#19c37d', gem: '#6b8cff', ds: '#4d6bfe', cl: '#ff9b62', grok: '#ffb35c', dv: '#b36bff', gold: '#ffcf5a' };
function walkPose(t, sp = 8) { return lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * sp)); }
function heroStyle(face, glow, rim = '#9fc8ff', extra = {}) { return { kind: 'hood', body: '#07080c', back: '#040507', rim, light: [.6, -.8], face, faceGlow: glow, ...extra }; }
function friendStyle(rim = '#9fc8ff', extra = {}) { return { kind: 'helmet', body: '#0a0b10', back: '#05060a', rim, light: [.6, -.8], jacket: '#2a5298', jacketA: .82, scarf: '#d8312c', helmet: '#e8b52a', ...extra }; }
function dvStyle(glow = 1, extra = {}) { return { kind: 'hood', body: '#06040a', back: '#030206', rim: COL.dv, rimW: 4.2, light: [-.5, -.85], face: 'dv', faceGlow: glow, coat: true, ...extra }; }
function fig(c, f, st, t) {
  c.save(); c.translate(f.x, f.y); c.rotate(f.rot || 0);
  const ik = f.ik ? { ...f.ik, h1: f.ik.h1 && [f.ik.h1[0] - f.x, f.ik.h1[1] - f.y], h2: f.ik.h2 && [f.ik.h2[0] - f.x, f.ik.h2[1] - f.y] } : null;
  const R = drawFigure(c, { x: 0, y: 0, s: f.s || 1, dir: f.dir, pose: f.pose, style: st, ik }, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function tint(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function glowDot(c, x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }

const _pc = {};
function tintPuff(col) { if (_pc[col]) return _pc[col]; const cc = mkCanvas(256, 256), g = cc.getContext('2d'); g.drawImage(TEX.puff, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 256, 256); return (_pc[col] = cc); }
// ===================== part 3: the arena =====================
Object.assign(POSE, {
  kneel: { torso: .5, head: .35, ua1: .5, fa1: .1, ua2: 1.1, fa2: .6, th1: 1.6, sh1: -.15, th2: .25, sh2: -1.35 },
  slump: { torso: .22, head: .55, ua1: .08, fa1: .02, ua2: -.05, fa2: -.02, th1: .15, sh1: -.05, th2: -.12, sh2: -.02 },
  palms: { torso: -.04, head: .02, ua1: 1.0, fa1: 1.75, ua2: .85, fa2: 1.6, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  offer: { torso: .06, head: .05, ua1: 1.35, fa1: 1.45, ua2: -.2, fa2: -.15, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  rise: { torso: -.08, head: -.15, ua1: 2.5, fa1: 2.9, ua2: 2.3, fa2: 2.7, th1: .2, sh1: -.05, th2: -.18, sh2: -.02 },
  command: { torso: .05, head: .1, ua1: 2.2, fa1: 2.0, ua2: 2.0, fa2: 1.8, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  snapUp: { torso: -.06, head: -.12, ua1: 2.7, fa1: 3.3, ua2: .45, fa2: -.6, th1: .32, sh1: -.05, th2: -.25, sh2: -.02 },
  dance: { torso: -.1, head: -.2, ua1: 2.4, fa1: 2.9, ua2: 2.2, fa2: 2.7, th1: .4, sh1: -.2, th2: -.3, sh2: -.05 },
  freeze: { torso: .1, head: .65, ua1: .5, fa1: 1.4, ua2: .4, fa2: 1.3, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
});
Object.assign(COL, { gx: '#7cc4ff', al: '#a24dff', al2: '#6a2bff', blue: '#3f8cff' });
function alisaStyle(glow = 1, extra = {}) { return { kind: 'hood', body: '#08050f', back: '#04030a', rim: '#b46bff', rimW: 3.8, light: [.5, -.85], face: 'alisa', faceGlow: glow, coat: true, faceScale: 1.15, ...extra }; }
function gemStyle(glow = 1, extra = {}) { return { kind: 'hood', body: '#060a14', back: '#03060c', rim: COL.gx, rimW: 3.6, light: [0, -1], face: 'gemini', faceGlow: glow, ...extra }; }
// subjugated: rim goes cold blue, face dims
function owned(st, k) { if (k <= 0) return st; return { ...st, rim: mixHex(st.rim, '#3f8cff', k), faceGlow: (st.faceGlow ?? 1) * (1 - .55 * k), rimW: (st.rimW || 3.2) * (1 + .2 * k) }; }
const RACKS = (() => { const a = []; for (let L = 0; L < 3; L++) { const r = rng(31 + L); for (let x = -3200; x < 3200; x += 150 + L * 40) { const h = 900 + r() * 1300, leds = []; for (let i = 0; i < 26; i++) leds.push([r() * .8 + .1, r(), r() * TAU, r() < .2]); a.push({ L, x, w: 110 + r() * 60 + L * 30, h, leds }); } } return a; })();
// mood: 0 neutral, gem = blue control 0..1, al = alisa purple 0..1
function voidBG(c, cam, t, M) {
  const g = c.createLinearGradient(0, 0, 0, H); const top = mixHex(mixHex('#07060f', '#020b1e', M.gem), '#12052a', M.al), bot = mixHex(mixHex('#140a26', '#06223f', M.gem), '#2a0a45', M.al);
  g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let L = 2; L >= 0; L--) {
    const p = [.18, .3, .45][L]; c.save(); camApply(c, cam, p); const base = 260;
    for (const R of RACKS) { if (R.L !== L) continue; const top2 = base - R.h - L * 120;
      c.fillStyle = ['#0b0e1c', '#090b16', '#06070f'][L]; c.fillRect(R.x, top2, R.w, R.h + 2000);
      c.globalCompositeOperation = 'lighter';
      for (const [u, v, ph, red] of R.leds) { const on = .5 + .5 * Math.sin(t * (2 + ph) + ph * 7); const col = red && M.gem > .5 ? '#ff3b4a' : mixHex(mixHex('#7c5cff', COL.blue, M.gem), '#d36bff', M.al);
        c.globalAlpha = (.25 + .55 * on) * (.6 + .4 * (1 - L / 3)); c.fillStyle = col; c.fillRect(R.x + u * R.w, top2 + 40 + v * (R.h - 80), 8, 4); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    c.restore();
  }
  // code rain
  c.save(); camApply(c, cam, .12); c.font = '700 22px Montserrat'; c.textAlign = 'center'; c.globalCompositeOperation = 'lighter';
  const r = rng(7); for (let i = 0; i < 60; i++) { const x = -1600 + r() * 3200, sp = 80 + r() * 160, y0 = r() * 3000, len = 6 + (r() * 10 | 0);
    for (let k = 0; k < len; k++) { const y = ((y0 + t * sp) % 3000) - 1700 - k * 30; c.globalAlpha = (.18 - k * .015) * (1 + M.gem * .5);
      c.fillStyle = mixHex(mixHex('#8a6bff', '#5fb0ff', M.gem), '#e07bff', M.al); c.fillText(String.fromCharCode(48 + ((i * 7 + k * 3 + Math.floor(t * 6)) % 42)), x, y); } }
  c.restore();
}
// the platform (feet at y = 0)
function arena(c, cam, t, M, sh = SH0) {
  c.save(); camApply(c, cam, 1, sh);
  const x0 = -1500, x1 = 1500, edge = mixHex(mixHex('#9a6bff', COL.blue, M.gem), '#d05bff', M.al);
  // top surface: a thin perspective strip with a grid
  const tg = c.createLinearGradient(0, -60, 0, 0); tg.addColorStop(0, '#0d0c1c'); tg.addColorStop(1, '#1a1730'); c.fillStyle = tg; c.fillRect(x0, -60, x1 - x0, 60);
  c.strokeStyle = rgba(edge, .25); c.lineWidth = 2; for (let x = x0; x <= x1; x += 120) { c.beginPath(); c.moveTo(x, -60); c.lineTo(x * 1.08, 0); c.stroke(); }
  c.beginPath(); c.moveTo(x0, -30); c.lineTo(x1, -30); c.stroke();
  // front face
  const fg = c.createLinearGradient(0, 0, 0, 260); fg.addColorStop(0, '#0a0814'); fg.addColorStop(1, '#030207'); c.fillStyle = fg; c.fillRect(x0, 0, x1 - x0, 1400);
  c.globalCompositeOperation = 'lighter'; c.shadowColor = edge; c.shadowBlur = 30; c.strokeStyle = edge; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.stroke();
  c.lineWidth = 2; c.globalAlpha = .6; c.beginPath(); c.moveTo(x0, -60); c.lineTo(x1, -60); c.stroke(); c.shadowBlur = 0;
  // chevrons on the face, running
  c.globalAlpha = .35; c.fillStyle = edge; for (let x = x0 + ((t * 120) % 160); x < x1; x += 160) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 40, 60); c.lineTo(x, 80); c.lineTo(x + 14, 60); c.closePath(); c.fill(); }
  c.restore();
}
// a cable of light from a to b (world), k = how far it has travelled, pulses run along it
function cable(c, a, b, k, t, col = COL.gx, w = 7, sag = 120) {
  if (k <= 0) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
  const P = u => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]];
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const [lw, al] of [[w * 3.2, .18], [w * 1.6, .45], [w * .6, 1]]) { c.strokeStyle = rgba(al === 1 ? '#e8f4ff' : col, al); c.lineWidth = lw; c.beginPath();
    for (let i = 0; i <= 40; i++) { const u = k * i / 40, p = P(u); const j = Math.sin(u * 30 - t * 14) * 3; i ? c.lineTo(p[0], p[1] + j) : c.moveTo(p[0], p[1] + j); } c.stroke(); }
  for (let i = 0; i < 4; i++) { const u = ((t * .9 + i / 4) % 1) * k, p = P(u); c.fillStyle = rgba('#ffffff', .9); c.beginPath(); c.arc(p[0], p[1], w * .9, 0, TAU); c.fill(); }
  const e = P(k); c.fillStyle = rgba(col, .5); c.beginPath(); c.arc(e[0], e[1], w * 2.4, 0, TAU); c.fill();
  c.restore();
}
// a broken cable: pieces fall away
function cableBroken(c, a, b, u, t, col = COL.gx, sag = 120) {
  if (u >= 1) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
  const P = v => [(1 - v) * (1 - v) * a[0] + 2 * (1 - v) * v * mx + v * v * b[0], (1 - v) * (1 - v) * a[1] + 2 * (1 - v) * v * my + v * v * b[1]];
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.globalAlpha = 1 - u;
  for (let i = 0; i < 10; i++) { const v0 = i / 10, v1 = v0 + .07, p0 = P(v0), p1 = P(v1), dy = u * u * (600 + i * 60), dx = (i - 5) * u * 30;
    c.strokeStyle = rgba(col, .8); c.lineWidth = 6; c.beginPath(); c.moveTo(p0[0] + dx, p0[1] + dy); c.lineTo(p1[0] + dx, p1[1] + dy); c.stroke(); }
  c.restore();
}
// the giant Gemini behind the platform
function crown(c, x, y, s, t, k) { // Gemini sparkles as a crown
  if (k <= 0) return; c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter';
  for (let i = -2; i <= 2; i++) { const a = i * .32, r = 70 * s, px = Math.sin(a) * r, py = -Math.cos(a) * r * .6 - 20 * s, sz = (i ? 18 : 30) * s * k * (1 + .1 * Math.sin(t * 4 + i));
    c.save(); c.translate(px, py); c.rotate(t * .5 + i); c.globalAlpha = .9 * k; c.drawImage(IMG.gemini, -sz, -sz, sz * 2, sz * 2); c.restore(); glowDot(c, px, py, sz * 2.5, COL.gx, .5 * k); }
  c.restore();
}
// equalizer bars along the back of the platform
function eqBars(c, cam, t, k, sh = SH0) {
  if (k <= 0) return; c.save(); camApply(c, cam, 1, sh); c.globalCompositeOperation = 'lighter';
  for (let x = -1400; x <= 1400; x += 64) { const v = .35 + .65 * Math.abs(Math.sin(t * 9.4 + x * .013) * Math.sin(t * 3.1 + x * .004)); const h = v * 520 * k;
    const g = c.createLinearGradient(0, -60, 0, -60 - h); g.addColorStop(0, rgba('#6a2bff', .7)); g.addColorStop(1, rgba('#e05bff', .15)); c.fillStyle = g; c.fillRect(x, -60 - h, 44, h); }
  c.restore();
}
function shockRing(c, x, y, u, col, maxR = 900) { if (u <= 0 || u >= 1) return; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(col, (1 - u) * .9); c.lineWidth = 30 * (1 - u) + 3; c.beginPath(); c.ellipse(x, y, maxR * E.out(u), maxR * .35 * E.out(u), 0, 0, TAU); c.stroke(); c.restore(); }
function triangle(c, x, y, r, rot = 0) { // Alisa's rounded triangle
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  c.moveTo(0, -r); c.bezierCurveTo(r * .45, -r * .85, r * 1.05, r * .2, r * .92, r * .62); c.bezierCurveTo(r * .7, r * 1.0, -r * .7, r * 1.0, -r * .92, r * .62); c.bezierCurveTo(-r * 1.05, r * .2, -r * .45, -r * .85, 0, -r);
  c.restore();
}
// ===================== part 4: the meteor =====================
Object.assign(POSE, {
  runA: { torso: .32, head: -.1, ua1: -.9, fa1: -.2, ua2: 1.1, fa2: 2.0, th1: 1.05, sh1: -.2, th2: -.55, sh2: -1.3 },
  runB: { torso: .32, head: -.1, ua1: 1.1, fa1: 2.0, ua2: -.9, fa2: -.2, th1: -.55, sh1: -1.3, th2: 1.05, sh2: -.2 },
  cower: { torso: .5, head: .4, ua1: 2.6, fa1: 3.5, ua2: 2.4, fa2: 3.4, th1: .9, sh1: -.6, th2: .4, sh2: -.9 },
  headGrab: { torso: .1, head: .25, ua1: 2.5, fa1: 3.6, ua2: 2.3, fa2: 3.5, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  backstep: { torso: -.2, head: -.3, ua1: 1.3, fa1: 1.9, ua2: .9, fa2: 1.4, th1: -.25, sh1: -.1, th2: .35, sh2: -.15 },
  powerUp: { torso: -.12, head: -.25, ua1: .8, fa1: .55, ua2: .7, fa2: .45, th1: .32, sh1: -.15, th2: -.3, sh2: -.1 },
  hover: { torso: -.05, head: -.2, ua1: .9, fa1: .7, ua2: .8, fa2: .6, th1: .25, sh1: -.4, th2: -.05, sh2: -.5 },
  castUp: { torso: -.2, head: -.5, ua1: 2.75, fa1: 2.9, ua2: 2.55, fa2: 2.75, th1: .25, sh1: -.4, th2: -.05, sh2: -.5 },
  strain: { torso: -.1, head: -.45, ua1: 2.6, fa1: 2.65, ua2: 2.45, fa2: 2.5, th1: .4, sh1: -.6, th2: -.1, sh2: -.7 },
  limp: { torso: .1, head: .6, ua1: -.3, fa1: -.5, ua2: .2, fa2: .1, th1: .1, sh1: .2, th2: -.2, sh2: .3 },
  lieDown: { torso: 0, head: .15, ua1: .3, fa1: .5, ua2: -.3, fa2: -.6, th1: .1, sh1: .05, th2: -.12, sh2: .1 },
  kneelBy: { torso: .55, head: .45, ua1: 1.1, fa1: .7, ua2: .4, fa2: .2, th1: 1.6, sh1: -.15, th2: .25, sh2: -1.35 },
  reachOut: { torso: .25, head: .15, ua1: 1.45, fa1: 1.4, ua2: -.2, fa2: -.15, th1: .45, sh1: -.08, th2: -.32, sh2: -.05 },
  armUp: { torso: .02, head: -.25, ua1: 2.6, fa1: 2.75, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
});
Object.assign(COL, { red: '#ff2a1e', fire: '#ff7a2a', hot: '#ffd27a', portal: '#ffc84a', sky: '#0c1838' });
// ---------- sky, stars, city ----------
const STARS = (() => { const r = rng(91), a = []; for (let i = 0; i < 420; i++) a.push([r() * 2400 - 1200, -r() * 2600 + 300, .4 + r() * 1.6, r() * TAU, r()]); return a; })();
const CITY = (() => { const out = []; for (let L = 0; L < 3; L++) { const r = rng(400 + L), arr = []; let x = -3000;
  while (x < 3000) { const w = 90 + r() * 160 - L * 10, h = (L === 0 ? 900 : L === 1 ? 700 : 520) * (.45 + r() * .75), win = []; const cols = Math.max(2, Math.floor(w / 26)), rows = Math.floor(h / 34);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (r() < .42) win.push([i, j, r(), r() < .1]);
    arr.push({ x, w, h, cols, rows, win, ant: r() < .25, roof: r() }); x += w + 6 + r() * 30; } out.push(arr); } return out; })();
// mood: red = meteor approach (0..1), siren 0..1, dawn 0..1, gold (Grok power) 0..1
function skyBG(c, cam, t, M) {
  const top = mixHex(mixHex(mixHex('#02040d', '#14030a', M.red), '#081634', M.dawn), '#1a1000', M.gold * .5),
    mid = mixHex(mixHex(mixHex('#0a1230', '#4a0e0a', M.red), '#2c3a70', M.dawn), '#5a3600', M.gold * .5),
    bot = mixHex(mixHex(mixHex('#1a2246', '#a3300c', M.red), '#f2a67a', M.dawn), '#ffb040', M.gold * .45);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(.42, mid); g.addColorStop(.78, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // stars
  c.save(); camApply(c, cam, .06); c.globalCompositeOperation = 'lighter'; const sa = (1 - .75 * M.red) * (1 - .85 * M.dawn);
  for (const [x, y, s, ph, b] of STARS) { const tw = .55 + .45 * Math.sin(t * (1 + b * 3) + ph); c.globalAlpha = sa * tw * (.35 + .65 * b); c.fillStyle = b > .9 ? '#ffe9c4' : '#cfe0ff'; c.fillRect(x, y, s * 2, s * 2); }
  c.restore();
}
function cityBG(c, cam, t, M, sh = SH0) {
  for (let L = 2; L >= 0; L--) {
    const p = [.22, .34, .5][L]; c.save(); camApply(c, cam, p, sh); const base = 700 - L * 120;
    // haze behind each layer
    const hz = c.createLinearGradient(0, base - 900, 0, base); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, rgba(mixHex(mixHex('#2a3c80', '#ff4a1a', M.red), '#ffb488', M.dawn), .22 + .1 * L)); c.fillStyle = hz; c.fillRect(-3200, base - 900, 6400, 900);
    const body = mixHex(['#0b1024', '#080c1b', '#05070f'][L], '#120406', M.red * .6);
    for (const B of CITY[L]) { const y0 = base - B.h; c.fillStyle = body; c.fillRect(B.x, y0, B.w, B.h + 1400);
      if (B.ant) { c.fillRect(B.x + B.w * .5 - 3, y0 - 90, 6, 90); const bl = (Math.sin(t * 3 + B.x) > .6) ? 1 : .15; glowDot(c, B.x + B.w * .5, y0 - 92, 22, '#ff3020', bl * (1 - M.dawn * .7)); }
      c.globalCompositeOperation = 'lighter';
      for (const [i, j, r, off] of B.win) { const lit = M.black > 0 ? (r > M.black ? 1 : 0) : 1; if (!lit) continue; const fl = off ? .5 + .5 * Math.sin(t * 7 + r * 40) : 1;
        c.globalAlpha = (.18 + .3 * r) * fl * (1 - .55 * M.dawn) * (1 - .25 * L); c.fillStyle = r > .8 ? '#9fd0ff' : mixHex('#ffcf7a', '#ff6a3a', M.red * .7); c.fillRect(B.x + 8 + i * 26, y0 + 14 + j * 34, 12, 18); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    c.restore();
  }
}
// ---------- meteor (lives on the sky layer, p = .1) ----------
function meteorDraw(c, x, y, r, t, M, stretch = 0) {
  if (r <= 1) return; c.save(); c.translate(x, y);
  const ang = -2.45; // trail goes up-left... meteor comes from up-right
  // trail
  c.save(); c.rotate(ang + Math.PI); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const L = r * (7 + i * 3) * (1 + stretch * 2), w = r * (1.05 - i * .2);
    const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, rgba(['#fff1c8', '#ff9a3a', '#ff3a1a'][i], .75 - i * .18)); g.addColorStop(1, rgba('#ff2a10', 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(L * .5, -w * .55 + Math.sin(t * 9 + i) * w * .1, L, 0); c.quadraticCurveTo(L * .5, w * .55, 0, w); c.closePath(); c.fill(); }
  // sparks shedding
  const rr = rng(Math.floor(t * 30)); for (let i = 0; i < 22; i++) { const u = ((t * .9 + i / 22) % 1), d = r * (1 + u * 9), off = (h2(i, 7) - .5) * r * 1.6 * (1 + u);
    c.globalAlpha = (1 - u) * .9; c.fillStyle = u < .3 ? '#fff0b8' : '#ff7a2a'; c.beginPath(); c.arc(d, off, r * .06 * (1 - u) + 1.5, 0, TAU); c.fill(); }
  c.restore();
  // coma glow
  glowDot(c, 0, 0, r * 3.4, '#ff6a20', .75); glowDot(c, 0, 0, r * 1.8, '#ffd28a', .55);
  // rock
  c.save(); c.rotate(t * .25); c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 + .09 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7)); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath();
  c.save(); c.clip(); c.drawImage(TEX.rock, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = '#3a2a2a'; c.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
  c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 7; i++) { const a = h2(i, 2) * TAU, d = h2(i, 3) * r * .7, cr = r * (.08 + h2(i, 4) * .14); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, cr, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,170,110,.18)'; c.lineWidth = r * .02; c.beginPath(); c.arc(Math.cos(a) * d - cr * .15, Math.sin(a) * d - cr * .15, cr, Math.PI * .9, Math.PI * 1.7); c.stroke(); }
  c.restore();
  c.restore();
  // heated leading edge (bottom-left, facing the Earth) + dark terminator
  const hg = c.createRadialGradient(-r * .55, r * .55, r * .2, -r * .2, r * .2, r * 1.35); hg.addColorStop(0, 'rgba(255,220,150,.95)'); hg.addColorStop(.35, 'rgba(255,110,30,.6)'); hg.addColorStop(1, 'rgba(255,60,10,0)');
  c.save(); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hg; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,190,110,.75)'; c.lineWidth = r * .07; c.beginPath(); c.arc(0, 0, r * 1.01, Math.PI * .35, Math.PI * 1.15); c.stroke(); c.restore();
  // heat shimmer ring
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ff8a40', .25 + .1 * Math.sin(t * 13)); c.lineWidth = r * .25; c.beginPath(); c.arc(0, 0, r * 1.25, 0, TAU); c.stroke(); c.restore();
  c.restore();
}
// ---------- the golden portal ----------
function portalDraw(c, x, y, R, k, t, inside = 1) {
  if (k <= 0) return; c.save(); c.translate(x, y); const r = R * k;
  glowDot(c, 0, 0, r * 2.6, '#ffb030', .55 * inside); 
  // inner void: deep swirl
  c.save(); c.beginPath(); c.ellipse(0, 0, r, r * .92, 0, 0, TAU); c.clip();
  const ig = c.createRadialGradient(0, 0, 0, 0, 0, r); ig.addColorStop(0, '#fff8e0'); ig.addColorStop(.12, '#ffd27a'); ig.addColorStop(.35, '#3a1a6a'); ig.addColorStop(.8, '#0a0620'); ig.addColorStop(1, '#ffb030');
  c.fillStyle = ig; c.fillRect(-r, -r, 2 * r, 2 * r); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { c.save(); c.rotate(t * (1.6 + i * .12) + i * .7); c.strokeStyle = rgba(i % 2 ? '#ffcf6a' : '#b48cff', .28); c.lineWidth = r * .05; c.beginPath();
    for (let j = 0; j <= 50; j++) { const u = j / 50, a = u * 4.5, d = r * (1 - u) * .98; j ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.stroke(); c.restore(); }
  c.restore();
  // rim: layered rotating energy ring with sparks
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [lw, al, col] of [[r * .2, .25, '#ff9a20'], [r * .09, .6, '#ffc84a'], [r * .03, 1, '#fff6d8']]) { c.strokeStyle = rgba(col, al); c.lineWidth = lw; c.beginPath(); c.ellipse(0, 0, r, r * .92, 0, 0, TAU); c.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU + t * (i % 2 ? 2.2 : -1.6), j = (h2(i, Math.floor(t * 20)) - .5) * r * .12; c.fillStyle = rgba(i % 3 ? '#ffd27a' : '#ffffff', .8);
    c.beginPath(); c.arc(Math.cos(a) * (r + j), Math.sin(a) * (r * .92 + j), r * .012 + 1.5, 0, TAU); c.fill(); }
  // runes
  c.font = `900 ${Math.max(8, r * .07)}px Unbounded`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = rgba('#fff0c0', .7);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - t * .6; c.save(); c.translate(Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.04); c.rotate(a + Math.PI / 2); c.fillText('01XAI'[i % 5], 0, 0); c.restore(); }
  c.restore(); c.restore();
}
// ---------- lightning ----------
function bolt(c, a, b, seed, w = 4, col = '#ffd27a', jag = .18) {
  const r = rng(seed), pts = [a], n = 12, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 1; i < n; i++) { const u = i / n, o = (r() - .5) * L * jag * Math.sin(u * Math.PI); pts.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]); } pts.push(b);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [lw, al, cl] of [[w * 4, .18, col], [w * 1.8, .5, col], [w * .6, 1, '#ffffff']]) { c.strokeStyle = rgba(cl, al); c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  c.restore();
}
// ---------- rooftop arena ----------
function roof(c, cam, t, M, sh = SH0) {
  c.save(); camApply(c, cam, 1, sh);
  const x0 = -1700, x1 = 1700, edge = mixHex(mixHex(mixHex('#6a8cff', '#ff3a2a', M.siren * .8 + M.red * .2), '#ffc84a', M.gold), '#a8c4ff', M.dawn * .6);
  const tg = c.createLinearGradient(0, -70, 0, 0); tg.addColorStop(0, '#0d0f1c'); tg.addColorStop(1, '#1b1c2e'); c.fillStyle = tg; c.fillRect(x0, -70, x1 - x0, 70);
  c.strokeStyle = rgba(edge, .22); c.lineWidth = 2; for (let x = x0; x <= x1; x += 120) { c.beginPath(); c.moveTo(x, -70); c.lineTo(x * 1.08, 0); c.stroke(); }
  c.beginPath(); c.moveTo(x0, -35); c.lineTo(x1, -35); c.stroke();
  // helipad ring on the floor
  c.save(); c.translate(0, -35); c.scale(1, .1); c.strokeStyle = rgba(edge, .35); c.lineWidth = 30; c.beginPath(); c.arc(0, 0, 520, 0, TAU); c.stroke(); c.restore();
  const fg = c.createLinearGradient(0, 0, 0, 300); fg.addColorStop(0, '#0a0a14'); fg.addColorStop(1, '#020206'); c.fillStyle = fg; c.fillRect(x0, 0, x1 - x0, 1600);
  // railing posts
  c.fillStyle = '#05060a'; for (let x = x0 + 40; x < x1; x += 220) { c.fillRect(x, -150, 8, 80); } c.fillRect(x0, -152, x1 - x0, 7);
  c.globalCompositeOperation = 'lighter'; c.shadowColor = edge; c.shadowBlur = 30; c.strokeStyle = edge; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.stroke(); c.shadowBlur = 0;
  c.globalAlpha = .35; c.fillStyle = edge; for (let x = x0 + ((t * 120) % 160); x < x1; x += 160) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 40, 60); c.lineTo(x, 80); c.lineTo(x + 14, 60); c.closePath(); c.fill(); }
  c.restore();
}
// rotating siren beacons on the roof (world space, drawn inside camApply)
function sirens(c, t, k) {
  if (k <= 0) return; for (const [x, ph] of [[-980, 0], [980, 1.6]]) {
    const a = t * 6.5 + ph; c.fillStyle = '#16080a'; c.fillRect(x - 26, -110, 52, 40); const on = .5 + .5 * Math.cos(a);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba('#ff3020', .6 + .4 * on); c.beginPath(); c.arc(x, -118, 24, Math.PI, 0); c.fill();
    glowDot(c, x, -118, 120 + 80 * on, '#ff2a1e', k * (.5 + .5 * on));
    // the sweeping beam
    const dir = Math.sin(a), len = 2600, sp = .18, base = Math.atan2(-1, dir * 1.2) ; c.globalAlpha = k * .35 * (.4 + .6 * Math.abs(dir));
    const g = c.createRadialGradient(x, -118, 0, x, -118, len); g.addColorStop(0, 'rgba(255,50,30,.7)'); g.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x, -118); c.lineTo(x + Math.cos(base - sp) * len, -118 + Math.sin(base - sp) * len); c.lineTo(x + Math.cos(base + sp) * len, -118 + Math.sin(base + sp) * len); c.fill(); c.restore(); }
}
// ---------- ECG ----------
function ecgWave(u) { // one beat over u in [0,1)
  const g = (m, s, a) => a * Math.exp(-((u - m) ** 2) / (2 * s * s));
  return g(.18, .025, .12) - g(.30, .008, .15) + g(.33, .012, 1) - g(.36, .01, .3) + g(.55, .04, .22);
}
