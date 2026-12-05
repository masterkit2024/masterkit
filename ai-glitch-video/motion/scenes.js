// ===== «Сбой» — space station: shared rig styles, exteriors, interior module =====
'use strict';
const BEAT = 60 / 173 * 2;
const SH0 = { x: 0, y: 0, r: 0 };
Object.assign(POSE, {
  brace: { torso: .05, head: .1, ua1: .35, fa1: .2, ua2: -.25, fa2: -.15, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  give: { torso: .2, head: .2, ua1: 1.35, fa1: 1.5, ua2: .2, fa2: .1, th1: .3, sh1: -.05, th2: -.25, sh2: -.05 },
  push: { torso: .45, head: .2, ua1: 1.55, fa1: 1.6, ua2: 1.45, fa2: 1.55, th1: .75, sh1: -.1, th2: -.55, sh2: -.15 },
  leap: { torso: .7, head: .4, ua1: 2.3, fa1: 2.4, ua2: 1.8, fa2: 2.1, th1: 1.2, sh1: .2, th2: -.4, sh2: -1.2 },
  tablet: { torso: .05, head: .45, ua1: 1.0, fa1: 2.0, ua2: .9, fa2: 1.9, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  raise: { torso: -.05, head: -.3, ua1: 2.6, fa1: 2.9, ua2: 2.4, fa2: 2.7, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  fist: { torso: -.08, head: -.2, ua1: 2.9, fa1: 3.1, ua2: .3, fa2: .2, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  stop: { torso: .05, head: .05, ua1: 1.55, fa1: 1.75, ua2: -.2, fa2: -.1, th1: .35, sh1: -.05, th2: -.3, sh2: -.05 },
  laugh: { torso: -.25, head: -.45, ua1: .6, fa1: 1.6, ua2: .5, fa2: 1.5, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  tumble: { torso: -.4, head: -.5, ua1: 2.2, fa1: 2.6, ua2: -1.9, fa2: -2.2, th1: .8, sh1: 1.2, th2: -.6, sh2: -.4 },
  lever: { torso: -.35, head: .2, ua1: 1.2, fa1: 1.6, ua2: 1.0, fa2: 1.5, th1: .7, sh1: -.2, th2: -.4, sh2: -.1 },
  window: { torso: -.05, head: -.25, ua1: 1.1, fa1: 1.9, ua2: .3, fa2: .2, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  pound: { torso: .2, head: -.1, ua1: 2.0, fa1: 2.3, ua2: 1.6, fa2: 2.0, th1: .3, sh1: -.05, th2: -.25, sh2: -.05 },
});
const GOLD = '#ffcf5a', EVIL = '#ff2a22';
function walkPose(t, sp = 8) { return lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * sp)); }
function heroStyle(face, glow, rim = '#9fc8ff', extra = {}) { return { kind: 'hood', body: '#07080c', back: '#040507', rim, light: [.6, -.8], face, faceGlow: glow, pack: false, ...extra }; }
function friendStyle(rim = '#9fc8ff', extra = {}) { return { kind: 'helmet', body: '#0a0b10', back: '#05060a', rim, light: [.6, -.8], jacket: '#dfe4ec', jacketA: .85, scarf: '#d8312c', helmet: '#e8ecf2', pack: false, ...extra }; }
function fig(c, f, st, t) {
  c.save(); c.translate(f.x, f.y); c.rotate(f.rot || 0);
  const ik = f.ik ? { ...f.ik, h1: f.ik.h1 && [f.ik.h1[0] - f.x, f.ik.h1[1] - f.y], h2: f.ik.h2 && [f.ik.h2[0] - f.x, f.ik.h2[1] - f.y] } : null;
  const R = drawFigure(c, { x: 0, y: 0, s: f.s || 1, dir: f.dir, pose: f.pose, style: st, ik }, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function redEyes(c, R, dir, s, k, t) { // two burning eyes inside the hood
  if (k <= 0) return; const [hx, hy] = R.head;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const o of [-9, 9]) { const x = hx + (dir * 10 + o) * s, y = hy + 2 * s;
    c.globalAlpha = .9 * k; c.drawImage(TEX.dotR, x - 40 * s, y - 40 * s, 80 * s, 80 * s);
    c.globalAlpha = k; c.fillStyle = '#fff0e8'; c.beginPath(); c.ellipse(x, y, 5 * s, 3 * s, 0, 0, TAU); c.fill(); }
  c.restore();
}
function streaks(c, t, k, ang, col = 'rgba(255,255,255,.35)') {
  if (k <= 0) return; c.save(); c.strokeStyle = col; c.lineCap = 'round'; const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < 40; i++) { const sp = 2200 + h2(i, 2) * 2200, L = 120 + h2(i, 3) * 380; const p = (h2(i, 1) * 4000 + t * sp) % 4000 - 1000, off = (h2(i, 4) - .5) * 2600;
    const x = W / 2 + dx * p - dy * off, y = H / 2 + dy * p + dx * off; c.globalAlpha = k * (.25 + .5 * h2(i, 5)); c.lineWidth = 1.5 + 3 * h2(i, 6); c.beginPath(); c.moveTo(x, y); c.lineTo(x - dx * L, y - dy * L); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
}
function tint(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function flame(c, x, y, w, len, t, k = 1, ang = 0) { // plume pointing along +y rotated by ang
  if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const L = len * (.7 + .3 * n1(t * 14 + i)) * k, ww = w * (1 - i * .1);
    const g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, 'rgba(255,255,235,.95)'); g.addColorStop(.25, 'rgba(255,200,90,.8)'); g.addColorStop(.7, 'rgba(255,90,30,.4)'); g.addColorStop(1, 'rgba(255,40,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-ww / 2, 0); c.quadraticCurveTo(-ww * .3 + n1(t * 11 + i) * 10, L * .5, 0, L); c.quadraticCurveTo(ww * .3, L * .5, ww / 2, 0); c.fill(); }
  c.globalAlpha = .8 * k; c.drawImage(TEX.dot, -w * 2, -w * 1.2, w * 4, w * 4); c.restore();
}
// ---------------- textures for this episode ----------------
function buildSpace() {
  const mk = (n, f) => { const cc = mkCanvas(n, n); f(cc.getContext('2d'), n); return cc; };
  TEX.dotR = mk(64, (g, n) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,90,70,1)'); r.addColorStop(.35, 'rgba(255,30,20,.6)'); r.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); });
  // earth surface texture: oceans + land + clouds (tileable in x)
  const S = 512, cc = mkCanvas(S * 2, S), g = cc.getContext('2d'), id = g.createImageData(S * 2, S), d = id.data;
  const cl = mkCanvas(S * 2, S), gc = cl.getContext('2d'), ic = gc.createImageData(S * 2, S), dc = ic.data;
  const lights = mkCanvas(S * 2, S), gl = lights.getContext('2d'), il = gl.createImageData(S * 2, S), dl = il.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S * 2; x++) {
    const ang = x / (S * 2) * TAU, u = Math.cos(ang) * 2.2 + 10, w = Math.sin(ang) * 2.2 + 10, v = y / S * 4.4;
    const land = fbm2(u + v * .3, w + v, 5) + fbm2(u * 2 + 30, v * 2 + w, 3) * .25;
    const i = (y * S * 2 + x) * 4, L = land > .56;
    if (L) { const k = clamp((land - .56) * 4); d[i] = 60 + k * 70; d[i + 1] = 92 + k * 40; d[i + 2] = 52 + k * 20; }
    else { const k = clamp((.56 - land) * 3); d[i] = 14 - k * 8; d[i + 1] = 64 - k * 20; d[i + 2] = 140 - k * 30; }
    d[i + 3] = 255;
    const cv_ = fbm2(u * 1.7 + 50, v * 2.5 + w * 1.7, 5); const ck = clamp((cv_ - .5) * 3.2);
    dc[i] = dc[i + 1] = dc[i + 2] = 255; dc[i + 3] = ck * 230;
    const city = L && land > .6 && h2(x * 7 + 3, y * 13) > .965 ? 1 : 0;
    dl[i] = 255; dl[i + 1] = 200; dl[i + 2] = 110; dl[i + 3] = city * 255 * (.5 + .5 * h2(x, y));
  }
  g.putImageData(id, 0, 0); gc.putImageData(ic, 0, 0); gl.putImageData(il, 0, 0);
  const lg = mkCanvas(S * 2, S), lgg = lg.getContext('2d'); lgg.filter = 'blur(3px)'; lgg.drawImage(lights, 0, 0); lgg.filter = 'none'; lgg.drawImage(lights, 0, 0); lgg.drawImage(lights, 0, 0);
  TEX.earth = cc; TEX.clouds = cl; TEX.lights = lg;
  // stars
  TEX.stars = mk(1024, (g2, n) => { const r = rng(42); g2.fillStyle = '#000'; for (let i = 0; i < 700; i++) { const s = Math.pow(r(), 6) * 2.6 + .5; g2.globalAlpha = .3 + r() * .7; g2.fillStyle = r() > .8 ? '#ffe2c0' : '#dfe9ff'; g2.beginPath(); g2.arc(r() * n, r() * n, s, 0, TAU); g2.fill(); } });
}
function starfield(c, t, dx = 0, dy = 0, a = 1) {
  c.save(); c.globalAlpha = a; const ox = ((dx % 1024) + 1024) % 1024, oy = ((dy % 1024) + 1024) % 1024;
  for (let x = -ox; x < W; x += 1024) for (let y = -oy; y < H; y += 1024) c.drawImage(TEX.stars, x, y);
  c.restore();
}
// Earth seen from orbit: a huge disc whose limb crosses the frame. o: {cx, cy, R, rot, night (0..1 terminator shift), lights, glow}
function earth(c, t, o) {
  const { cx, cy, R } = o, rot = o.rot ?? t * .01;
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  // texture mapped as a band across the visible cap (cheap "globe" look)
  const tw = R * 2.6, off = ((rot * tw) % tw + tw) % tw;
  for (let k = -1; k <= 1; k++) { c.drawImage(TEX.earth, cx - R * 1.3 - off + k * tw, cy - R, tw, R * 2); }
  c.globalAlpha = .7; for (let k = -1; k <= 1; k++) c.drawImage(TEX.clouds, cx - R * 1.3 - off * 1.15 + k * tw, cy - R, tw, R * 2); c.globalAlpha = 1;
  // spherical shading + terminator (night side to the left by default)
  const nx = o.night ?? .3;
  const sg = c.createLinearGradient(cx - R, 0, cx + R, 0); sg.addColorStop(0, `rgba(0,2,10,${.35 + .6 * nx})`); sg.addColorStop(clamp(.25 + nx * .6), `rgba(0,2,10,${.85 * nx})`); sg.addColorStop(clamp(.45 + nx * .6), 'rgba(0,2,10,0)'); sg.addColorStop(1, 'rgba(0,2,10,0)');
  c.fillStyle = sg; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  if (nx >= .99) { c.fillStyle = 'rgba(0,2,10,.9)'; c.fillRect(cx - R, cy - R, R * 2, R * 2); }
  if (o.lights) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.lights; for (let k = -1; k <= 1; k++) c.drawImage(TEX.lights, cx - R * 1.3 - off + k * tw, cy - R, tw, R * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  const rg = c.createRadialGradient(cx, cy, R * .82, cx, cy, R); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,4,20,.55)'); c.fillStyle = rg; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.restore();
  // atmosphere limb
  c.save(); c.globalCompositeOperation = 'lighter';
  const ag = c.createRadialGradient(cx, cy, R * .985, cx, cy, R * 1.05); ag.addColorStop(0, 'rgba(120,190,255,.9)'); ag.addColorStop(.25, 'rgba(70,140,255,.45)'); ag.addColorStop(1, 'rgba(40,90,255,0)');
  c.fillStyle = ag; c.beginPath(); c.arc(cx, cy, R * 1.05, 0, TAU); c.arc(cx, cy, R * .985, 0, TAU, true); c.fill();
  if (o.sun) { const sx = o.sunX ?? cx + R * .45, sy = o.sunY ?? cy - R * .99; c.globalAlpha = o.sun; c.drawImage(TEX.dot, sx - 500, sy - 140, 1000, 280); c.drawImage(TEX.dot, sx - 140, sy - 140, 280, 280); }
  c.restore();
}
// ---------- the station (side view), centred on its core module ----------
function station(c, x, y, s, ang, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const fire = o.fire || 0;
  if (fire > 0) { // re-entry plasma sheath trailing up-right
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const L = (900 + 300 * n1(t * 9 + i)) * fire, wv = 360 - i * 30;
      const g = c.createLinearGradient(-200, 200, -200 + L * .7, 200 - L); g.addColorStop(0, 'rgba(255,250,220,.55)'); g.addColorStop(.2, 'rgba(255,170,70,.45)'); g.addColorStop(.6, 'rgba(255,70,20,.2)'); g.addColorStop(1, 'rgba(255,40,0,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-500, 120); c.quadraticCurveTo(-300 + n1(t * 7 + i) * 40, -wv, L * .7 - 200, -L); c.quadraticCurveTo(300, -100, 500, 120 + i * 6); c.closePath(); c.fill(); }
    c.globalAlpha = fire; c.drawImage(TEX.dot, -700, -300, 1400, 900); c.restore();
  }
  // truss + solar wings
  c.fillStyle = '#5b6470'; c.fillRect(-620, -14, 1240, 28);
  c.strokeStyle = '#8a95a2'; c.lineWidth = 3; for (let i = -600; i < 600; i += 40) { c.beginPath(); c.moveTo(i, -14); c.lineTo(i + 40, 14); c.stroke(); }
  for (const sx of [-560, -380, 380, 560]) for (const sy of [-1, 1]) {
    const wob = o.broken && sx === 560 && sy === 1 ? .35 + Math.sin(t * 3) * .1 : 0;
    c.save(); c.translate(sx, sy * 20); c.rotate(wob);
    const g = c.createLinearGradient(0, 0, 0, sy * 300); g.addColorStop(0, '#1d3f86'); g.addColorStop(1, '#2c5fb8'); c.fillStyle = g; c.fillRect(-70, 0, 140, sy * 300);
    c.strokeStyle = 'rgba(200,220,255,.35)'; c.lineWidth = 2; for (let k = 1; k < 8; k++) { c.beginPath(); c.moveTo(-70, sy * k * 37); c.lineTo(70, sy * k * 37); c.stroke(); } c.beginPath(); c.moveTo(0, 0); c.lineTo(0, sy * 300); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-70, 0, 40, sy * 300); c.restore();
  }
  // modules
  const mod = (mx, my, w, h, col) => { const g = c.createLinearGradient(0, my - h / 2, 0, my + h / 2); g.addColorStop(0, '#f2f4f7'); g.addColorStop(.55, col); g.addColorStop(1, '#6d7682'); c.fillStyle = g; c.beginPath(); rrect(c, mx - w / 2, my - h / 2, w, h, h * .35); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = -w / 2 + 40; k < w / 2; k += 60) { c.beginPath(); c.moveTo(mx + k, my - h / 2 + 6); c.lineTo(mx + k, my + h / 2 - 6); c.stroke(); } };
  mod(0, 70, 520, 130, '#c9cfd8'); mod(-300, 70, 160, 110, '#b9c0ca'); mod(0, -60, 120, 160, '#c3c9d2');
  // windows
  const wc = o.win || 'rgba(255,90,70,.95)';
  c.save(); c.globalCompositeOperation = 'lighter'; for (const wx of [-120, -40, 40, 120]) { c.fillStyle = wc; c.beginPath(); c.arc(wx, 70, 13, 0, TAU); c.fill(); c.globalAlpha = .5; c.drawImage(TEX.dot, wx - 40, 30, 80, 80); c.globalAlpha = 1; } c.restore();
  // rescue capsule docked under the core
  if (!o.noCap) capsuleShape(c, 200, 175, .55, Math.PI, t, { face: null });
  // warning beacons
  const bl = (Math.sin(t * TAU / .9) > 0) ? 1 : .15; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = bl; c.drawImage(TEX.dotR, -650, -40, 70, 70); c.drawImage(TEX.dotR, 580, -40, 70, 70); c.restore();
  c.restore();
}
// rescue capsule: cone, heat shield at the bottom (local +y), window in the middle
function capsuleShape(c, x, y, s, ang, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  if (o.flame) flame(c, 0, 120, 110, 360 * o.flame, t, 1, 0);
  if (o.plasma) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.plasma; c.drawImage(TEX.dot, -260, 20, 520, 320); c.restore(); }
  const g = c.createLinearGradient(-140, 0, 140, 0); g.addColorStop(0, '#5a606a'); g.addColorStop(.45, o.dark ? '#2a2c32' : '#e9ecf1'); g.addColorStop(1, '#4a5058');
  c.fillStyle = g; c.beginPath(); c.moveTo(-60, -150); c.lineTo(60, -150); c.lineTo(150, 100); c.quadraticCurveTo(0, 140, -150, 100); c.closePath(); c.fill();
  c.fillStyle = o.dark ? '#140c0c' : '#3a3026'; c.beginPath(); c.moveTo(-152, 98); c.quadraticCurveTo(0, 150, 152, 98); c.quadraticCurveTo(0, 118, -152, 98); c.fill();
  c.fillStyle = '#d8312c'; c.fillRect(-60, -150, 120, 22);
  // window
  c.fillStyle = '#0a0e16'; c.beginPath(); c.arc(0, -20, 46, 0, TAU); c.fill(); c.strokeStyle = '#9aa4b0'; c.lineWidth = 9; c.stroke();
  c.save(); c.beginPath(); c.arc(0, -20, 44, 0, TAU); c.clip();
  if (o.face === 'friend') { c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(0, -8, 34, 0, TAU); c.fill(); c.fillStyle = '#1e3a52'; c.beginPath(); c.ellipse(4, -8, 22, 18, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-4, -14, 8, 5, -.4, 0, TAU); c.fill(); }
  if (o.face === 'eyes') { const k = o.eyes ?? 1; c.globalCompositeOperation = 'lighter'; for (const ex of [-14, 14]) { c.globalAlpha = k; c.drawImage(TEX.dotR, ex - 34, -54, 68, 68); c.fillStyle = '#ffe6dc'; c.beginPath(); c.ellipse(ex, -20, 7 * (1 + (k - 1) * .3), 3.5, 0, 0, TAU); c.fill(); } }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-16, -40, 12, 6, -.6, 0, TAU); c.fill();
  c.restore();
}
function parachute(c, x, y, s, t, k = 1) { // canopy above (x, y) = capsule top
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s, s);
  const sw = Math.sin(t * 1.6) * .04; c.rotate(sw); const open = E.outBack(clamp(k));
  const cy = -520, rw = 330 * open, rh = 190 * open;
  c.strokeStyle = 'rgba(235,230,220,.8)'; c.lineWidth = 3; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(0, -150); c.lineTo(i * rw / 4.2, cy + 10); c.stroke(); }
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f2efe8' : '#e2542e'; c.beginPath(); const a0 = Math.PI + i * Math.PI / 8, a1 = a0 + Math.PI / 8; c.moveTo(0, cy + 10); c.ellipse(0, cy + 10, rw, rh, 0, a0, a1); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, cy + 10, rw, rh * .25, 0, 0, Math.PI); c.fill();
  c.restore();
}
// ---------------- interior: the module ----------------
const MOD = { L: -1150, R: 1150, top: -720, win: [-330, -400, 235], hatch: [780, -270], console: -880 };
function module(c, t, S) {
  const cam = { ...S.cam, y: S.cam.y + 250, z: S.cam.z * 1.12 }, sh = S.shake || SH0;
  drawSky(c, '#05070c', '#0a0d14', '#06080d');
  c.save(); camApply(c, cam, 1, sh);
  // padded wall panels
  const wg = c.createLinearGradient(0, MOD.top, 0, 0); wg.addColorStop(0, '#2b313b'); wg.addColorStop(.5, '#3a414c'); wg.addColorStop(1, '#232830');
  const [wx, wy, wr] = MOD.win;
  c.fillStyle = wg; c.beginPath(); rrect(c, MOD.L, MOD.top, MOD.R - MOD.L, -MOD.top + 40, 200); c.moveTo(wx + wr, wy); c.arc(wx, wy, wr, 0, TAU, true); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 6; for (let x = MOD.L + 160; x < MOD.R; x += 230) { if (Math.abs(x - wx) < wr + 20) continue; c.strokeRect(x - 95, MOD.top + 70, 190, 280); c.strokeRect(x - 95, MOD.top + 380, 190, 250); }
  c.fillStyle = 'rgba(255,255,255,.04)'; for (let x = MOD.L + 160; x < MOD.R; x += 230) { if (Math.abs(x - wx) < wr + 20) continue; c.fillRect(x - 92, MOD.top + 73, 60, 274); }
  // handrails & cables
  c.strokeStyle = '#c9a24a'; c.lineWidth = 9; c.beginPath(); c.moveTo(MOD.L + 80, -60); c.lineTo(MOD.R - 80, -60); c.stroke();
  c.strokeStyle = '#1a1e24'; c.lineWidth = 10; c.beginPath(); c.moveTo(MOD.L + 100, MOD.top + 40); c.bezierCurveTo(-600, MOD.top + 140 + Math.sin(t * .8) * 10, -100, MOD.top + 20, 300, MOD.top + 120 + Math.sin(t * .7 + 1) * 12); c.stroke();
  // the big window: Earth outside
  c.save(); c.beginPath(); c.arc(wx, wy, wr, 0, TAU); c.clip();
  c.fillStyle = '#000'; c.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
  c.save(); c.translate(wx, wy); c.rotate(S.winRot ?? Math.sin(t * .3) * .06 + .12); c.translate(-wx, -wy);
  c.globalAlpha = .9; c.drawImage(TEX.stars, wx - 400, wy - 400, 800, 800); c.globalAlpha = 1;
  earth(c, t, { cx: wx, cy: wy + 1350 - (S.earthUp ?? 0), R: 1200, night: S.night ?? .25, lights: S.lights ?? 0, sun: S.sun ?? 0, sunX: wx + 120, sunY: wy + 150 - (S.earthUp ?? 0) });
  if (S.capOut !== undefined && S.capOut > 0 && S.capOut < 1) { const u = S.capOut; capsuleShape(c, wx + 60 + u * 140, wy - 40 + u * 230, .45 * (1 - u * .75), .4, t, { flame: 1 - u * .5 }); }
  if (S.fireOut) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = S.fireOut; const fg = c.createLinearGradient(0, wy + wr, 0, wy - wr); fg.addColorStop(0, 'rgba(255,170,60,.9)'); fg.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = fg; c.fillRect(wx - wr, wy - wr, wr * 2, wr * 2); c.restore(); }
  c.restore(); c.restore();
  c.strokeStyle = '#7e8896'; c.lineWidth = 26; c.beginPath(); c.arc(wx, wy, wr + 10, 0, TAU); c.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.fillStyle = '#c9d2dc'; c.beginPath(); c.arc(wx + Math.cos(a) * (wr + 10), wy + Math.sin(a) * (wr + 10), 5, 0, TAU); c.fill(); }
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .12; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(wx - 80, wy - 110, 70, 26, -.6, 0, TAU); c.fill(); c.restore();
  // console with screens + lever (left)
  const cx0 = MOD.console;
  c.fillStyle = '#151a21'; c.beginPath(); rrect(c, cx0 - 200, -330, 340, 330, 18); c.fill();
  c.fillStyle = '#0b1220'; c.fillRect(cx0 - 180, -310, 300, 170);
  if (S.screen) { c.save(); c.beginPath(); c.rect(cx0 - 180, -310, 300, 170); c.clip(); S.screen(c, cx0 - 30, -225); c.restore(); }
  else { c.fillStyle = 'rgba(255,60,50,.75)'; c.font = '900 30px Montserrat'; c.textAlign = 'center'; if (Math.sin(t * TAU / .9) > -.2) c.fillText('⚠ ОРБИТА ПАДАЕТ', cx0 - 30, -218); }
  for (let k = 0; k < 6; k++) { c.fillStyle = ['#2ee59d', '#ff4d4d', '#ffcf5a'][k % 3]; c.globalAlpha = .5 + .5 * (Math.sin(t * 4 + k) > 0); c.beginPath(); c.arc(cx0 - 160 + k * 52, -100, 9, 0, TAU); c.fill(); } c.globalAlpha = 1;
  { c.save(); c.translate(cx0 + 220, -20); c.fillStyle = '#2a3036'; c.fillRect(-36, -18, 72, 36); c.rotate(-.9 + (S.lever || 0) * 1.6); c.strokeStyle = '#c9d2dc'; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -190); c.stroke(); c.fillStyle = '#d8312c'; c.beginPath(); c.arc(0, -190, 22, 0, TAU); c.fill(); c.restore(); }
  // rescue capsule hatch (right)
  const [hx, hy] = MOD.hatch, ho = S.hatchOpen || 0, bulge = S.bulge || 0;
  c.save(); c.translate(hx, hy);
  c.fillStyle = '#ffcf5a'; c.font = '900 26px Montserrat'; c.textAlign = 'center'; c.fillText('СПАСАТЕЛЬНАЯ КАПСУЛА', 0, -205);
  c.save(); c.translate(0, -262); c.fillStyle = '#d8312c'; c.beginPath(); rrect(c, -95, -26, 190, 52, 12); c.fill(); c.fillStyle = '#fff'; c.font = '900 32px Montserrat'; c.textBaseline = 'middle'; c.fillText('1 МЕСТО', 0, 2); c.restore();
  c.fillStyle = '#06080c'; c.beginPath(); c.arc(0, 0, 165, 0, TAU); c.fill();
  if (ho > 0 && S.seat !== false) { c.fillStyle = '#3a2a22'; c.beginPath(); rrect(c, -55, -40, 110, 130, 18); c.fill(); c.fillStyle = '#4a372c'; c.beginPath(); rrect(c, -60, 60, 120, 40, 12); c.fill(); }
  c.save(); c.scale((1 - ho * .88) * (1 + bulge * .06 * Math.sin(t * 22)), 1 + bulge * .05); const hg = c.createRadialGradient(-40, -50, 10, 0, 0, 160); hg.addColorStop(0, '#8b96a3'); hg.addColorStop(1, '#4a535e'); c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 152, 0, TAU); c.fill();
  c.fillStyle = '#0a0e16'; c.beginPath(); c.arc(0, -30, 58, 0, TAU); c.fill(); c.strokeStyle = '#c9d2dc'; c.lineWidth = 8; c.stroke();
  c.save(); c.beginPath(); c.arc(0, -30, 54, 0, TAU); c.clip();
  if (S.hatchWin === 'eyes') { c.globalCompositeOperation = 'lighter'; for (const ex of [-16, 16]) { c.globalAlpha = S.eyesK ?? 1; c.drawImage(TEX.dotR, ex - 40, -70, 80, 80); c.fillStyle = '#ffe6dc'; c.beginPath(); c.ellipse(ex, -30, 8, 4, 0, 0, TAU); c.fill(); } }
  if (S.hatchWin === 'ds') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .9; c.drawImage(FACES.deepseek.glow, -60, -80, 70, 70); c.drawImage(FACES.deepseek.core, -42, -62, 34, 34); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(26, -24, 30, 0, TAU); c.fill(); c.fillStyle = '#1e3a52'; c.beginPath(); c.ellipse(30, -24, 18, 14, 0, 0, TAU); c.fill(); }
  if (S.hatchWin === 'friend') { c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(0, -24, 36, 0, TAU); c.fill(); c.fillStyle = '#1e3a52'; c.beginPath(); c.ellipse(5, -24, 22, 17, 0, 0, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = '#d8312c'; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 120, .3, 1.2); c.stroke(); c.restore();
  c.strokeStyle = '#9aa4b0'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 168, 0, TAU); c.stroke();
  c.restore();
  // floating seat thrown by DeepSeek
  if (S.seatFly) { const q = S.seatFly; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = '#3a2a22'; c.beginPath(); rrect(c, -55, -65, 110, 130, 18); c.fill(); c.fillStyle = '#4a372c'; c.beginPath(); rrect(c, -60, 35, 120, 40, 12); c.fill(); c.strokeStyle = '#9aa4b0'; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, 75); c.lineTo(-40, 110); c.moveTo(40, 75); c.lineTo(40, 110); c.stroke(); c.restore(); }
  // floating debris (zero-g): cup, wrench, notebook
  for (let i = 0; i < 3; i++) { const fx = -150 + i * 330 + Math.sin(t * .5 + i * 2) * 50, fy = -560 + Math.sin(t * .7 + i) * 30, fr = t * (.3 + i * .15) + i;
    c.save(); c.translate(fx, fy); c.rotate(fr); c.fillStyle = ['#c9d2dc', '#e8e2d6', '#d8312c'][i]; if (i === 0) { c.fillRect(-8, -40, 16, 80); c.beginPath(); c.arc(0, -40, 16, 0, TAU); c.fill(); } else if (i === 1) { c.fillRect(-30, -22, 60, 44); } else { c.beginPath(); rrect(c, -14, -20, 28, 40, 6); c.fill(); } c.restore(); }
  // floor
  c.fillStyle = '#12161c'; c.fillRect(MOD.L - 300, 0, MOD.R - MOD.L + 600, 600);
  c.strokeStyle = 'rgba(255,207,90,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(MOD.L, 0); c.lineTo(MOD.R, 0); c.stroke();
  for (let x = MOD.L; x < MOD.R; x += 90) { c.fillStyle = 'rgba(255,207,90,.18)'; c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 40, 6); c.lineTo(x + 20, 30); c.lineTo(x - 20, 30); c.fill(); }
  // characters
  const R = {};
  if (S.friend) R.friend = fig(c, S.friend, friendStyle(S.rimF || S.rimH || '#ff8a6a'), t);
  if (S.hero) { R.hero = fig(c, S.hero, heroStyle(S.face, S.faceGlow ?? 1, S.rimH || '#ff8a6a', S.heroExtra || {}), t); if (S.eyes) redEyes(c, R.hero, S.hero.dir, S.hero.s || 1, S.eyes, t); }
  if (S.hero2) R.hero2 = fig(c, S.hero2, heroStyle(S.face2, 1, S.rimH2 || GOLD), t);
  if (S.extra) S.extra(c, R);
  c.restore();
  // light: red alarm, or a mood grade
  const pulse = .5 + .5 * Math.sin(t * TAU / .9), red = S.red ?? 1;
  if (red > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba(mixHex('#ffffff', '#ff6a5a', .5 * red), .35 + .3 * pulse * red); c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ff1e1e', .08 * pulse * red); c.fillRect(0, 0, W, H); c.restore(); }
  if (S.dark) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba('#4a0a0a', S.dark * .75); c.fillRect(0, 0, W, H); c.restore(); }
  if (S.gold) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba('#ffb84a', S.gold * .55); c.fillRect(0, 0, W, H); c.restore(); }
  if (S.rays) { const p = worldToScreen(cam, S.rays[0], S.rays[1], sh); drawRays(c, p.x, p.y, S.rays[2], S.rays[3] || '#ffd88a', t, 9, 2200); }
  return R;
}
// ---------------- tactical map (course of the falling station) ----------------
function drawMap(c, cx, cy, R, k, t, a = 1) { // k: 0 = course on the cities (red), 1 = course to the ocean (gold)
  c.save(); c.globalAlpha = a;
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  c.fillStyle = '#04122a'; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.globalAlpha = a * .9; c.drawImage(TEX.earth, cx - R * 1.6, cy - R, R * 3.2, R * 2); c.globalAlpha = a;
  c.fillStyle = 'rgba(0,10,30,.45)'; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.strokeStyle = 'rgba(120,200,255,.25)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(cx, cy, Math.abs(i) * R / 4.4, R, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(cx - R, cy + i * R / 4.5); c.lineTo(cx + R, cy + i * R / 4.5); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(120,200,255,.8)'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
  // cities (cluster) and the ocean target
  const city = [cx + R * .28, cy + R * .1], ocean = [cx - R * .45, cy + R * .45];
  c.save(); c.globalCompositeOperation = 'lighter'; const r_ = rng(5);
  for (let i = 0; i < 26; i++) { const x = city[0] + (r_() - .5) * R * .42, y = city[1] + (r_() - .5) * R * .3; c.globalAlpha = a * (.6 + .4 * Math.sin(t * 3 + i)); c.drawImage(TEX.dot, x - 14, y - 14, 28, 28); c.fillStyle = '#ffd88a'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  c.restore(); c.globalAlpha = a;
  // station + course
  const st = [cx + R * .9 * Math.cos(-2.3), cy + R * .9 * Math.sin(-2.3)];
  const tg = [lerp(city[0], ocean[0], k), lerp(city[1], ocean[1], k)], col = mixHex(EVIL, GOLD, k);
  const mid = [(st[0] + tg[0]) / 2 + R * .35, (st[1] + tg[1]) / 2 - R * .1];
  c.strokeStyle = col; c.lineWidth = 7; c.setLineDash([22, 14]); c.lineDashOffset = -t * 60; c.shadowColor = col; c.shadowBlur = 18;
  c.beginPath(); c.moveTo(...st); c.quadraticCurveTo(...mid, ...tg); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(st[0], st[1], 11, 0, TAU); c.fill();
  const pr = 26 + 10 * Math.sin(t * 8); c.lineWidth = 6; c.beginPath(); c.arc(tg[0], tg[1], pr, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(tg[0] - pr - 14, tg[1]); c.lineTo(tg[0] + pr + 14, tg[1]); c.moveTo(tg[0], tg[1] - pr - 14); c.lineTo(tg[0], tg[1] + pr + 14); c.stroke();
  c.shadowBlur = 0; c.restore();
  return { tg, col };
}
