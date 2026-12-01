// ===== «Зомби» — scenes =====
'use strict';
const BEAT = 60 / 173 * 2;
const SH0 = { x: 0, y: 0, r: 0 };
Object.assign(POSE, {
  brace: { torso: .05, head: .1, ua1: .35, fa1: .2, ua2: -.25, fa2: -.15, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  sitFloor: { torso: -.25, head: .35, ua1: .9, fa1: 1.9, ua2: .4, fa2: 1.3, th1: 1.35, sh1: .4, th2: 1.2, sh2: -.2 },
  zombie: { torso: .3, head: .35, ua1: 1.45, fa1: 1.6, ua2: 1.3, fa2: 1.5, th1: .25, sh1: 0, th2: -.15, sh2: -.05 },
  zombieB: { torso: .38, head: .2, ua1: 1.3, fa1: 1.55, ua2: 1.5, fa2: 1.65, th1: -.15, sh1: -.05, th2: .3, sh2: 0 },
  runA: { torso: .35, head: .1, ua1: -.6, fa1: .4, ua2: .9, fa2: 1.9, th1: 1.0, sh1: .05, th2: -.5, sh2: -1.3 },
  runB: { torso: .35, head: .1, ua1: .9, fa1: 1.9, ua2: -.6, fa2: .4, th1: -.5, sh1: -1.3, th2: 1.0, sh2: .05 },
  kneel: { torso: .25, head: .4, ua1: .3, fa1: .2, ua2: .6, fa2: 1.0, th1: 1.45, sh1: 0, th2: .2, sh2: -1.45 },
  phone: { torso: .05, head: .45, ua1: 1.0, fa1: 2.3, ua2: .2, fa2: .1, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  lead: { torso: .15, head: 0, ua1: 1.4, fa1: 1.5, ua2: .2, fa2: .1, th1: .4, sh1: -.05, th2: -.3, sh2: -.1 },
  limp: { torso: .3, head: .45, ua1: .3, fa1: .4, ua2: 1.2, fa2: 1.6, th1: .3, sh1: -.1, th2: -.2, sh2: -.1 },
  lying: { torso: 0, head: 0, ua1: .2, fa1: .1, ua2: -.1, fa2: -.1, th1: .05, sh1: 0, th2: -.05, sh2: 0 },
});
const GREEN = '#5dff8a';
function heroStyle(face, glow, rim = '#ffb070', extra = {}) { return { kind: 'hood', body: '#07080c', back: '#040507', rim, light: [.6, -.8], face, faceGlow: glow, pack: false, ...extra }; }
function friendStyle(rim = '#ffb070', extra = {}) { return { kind: 'helmet', body: '#07080c', back: '#040507', rim, light: [.6, -.8], jacket: '#2f63c4', jacketA: .6, scarf: '#d8312c', helmet: '#2a2a33', pack: false, ...extra }; }
function zStyle(rim = '#4dff86') { return { kind: 'helmet', body: '#0a0d0b', back: '#060807', rim, rimW: 4, light: [.4, -.9], helmet: '#0a0d0b', pack: false }; }
function fig(c, f, st, t) {
  c.save(); c.translate(f.x, f.y); c.rotate(f.rot || 0);
  const ik = f.ik ? { ...f.ik, h1: f.ik.h1 && [f.ik.h1[0] - f.x, f.ik.h1[1] - f.y], h2: f.ik.h2 && [f.ik.h2[0] - f.x, f.ik.h2[1] - f.y] } : null;
  const R = drawFigure(c, { x: 0, y: 0, s: f.s || 1, dir: f.dir, pose: f.pose, style: st, ik }, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function eyes(c, R, s = 1, a = 1, dir = 1) { // glowing zombie eyes at head
  const h = R.head; c.save(); c.globalCompositeOperation = 'lighter';
  for (const dx of [6, 18]) { c.globalAlpha = a; c.fillStyle = GREEN; c.beginPath(); c.arc(h[0] + dx * s * dir, h[1] - 2 * s, 6 * s, 0, TAU); c.fill(); c.globalAlpha = a * .7; c.drawImage(TEX.dot, h[0] + dx * s * dir - 28 * s, h[1] - 30 * s, 56 * s, 56 * s); }
  c.restore(); c.globalAlpha = 1;
}
function bite(c, R, k = 1, t = 0) { // glowing bite mark on the friend's forearm
  if (k <= 0) return; const p = [lerp(R.el1[0], R.ha1[0], .45), lerp(R.el1[1], R.ha1[1], .45)];
  const pul = .75 + .25 * Math.sin(t * 5);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * pul; c.drawImage(TEX.dot, p[0] - 40, p[1] - 40, 80, 80);
  c.fillStyle = GREEN; c.beginPath(); c.arc(p[0], p[1], 7, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1;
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
function mixP(a, b, k) { const o = {}; for (const key in a) o[key] = mixHex(a[key], b[key], clamp(k)); return o; }
const NIGHT = { skyT: '#060818', skyM: '#1d2140', skyB: '#7a3a30', fire: '#ff7a2a', bld1: '#0d0e18', bld2: '#191b2e', bld3: '#272a44', smoke: '#3a3048', ground: '#0a0a10' };
const DAWNZ = { skyT: '#18234a', skyM: '#8a5a7a', skyB: '#ffb37a', fire: '#ffb070', bld1: '#141225', bld2: '#2a2440', bld3: '#4a3a58', smoke: '#9a7a8a', ground: '#0e0c14' };

// ---------------- city (world coords, x along the street, ground y = 0) ----------------
const BLD = (() => { const out = []; for (let L = 0; L < 3; L++) { const r = rng(50 + L), a = []; let x = -3000; while (x < 30000) { const w = 220 + r() * 380, h = [900, 1300, 1800][L] * (.5 + r() * .6); a.push({ x, w, h, fire: r() < .18, seed: r() * 1000 }); x += w + r() * 40; } out.push(a); } return out; })();
function drawCity(c, t, cam, P, o = {}) {
  drawSky(c, P.skyT, P.skyM, P.skyB, .6);
  // moon / sun glow
  const sg = c.createRadialGradient(W * .72, H * .2, 0, W * .72, H * .2, 520);
  sg.addColorStop(0, rgba(o.dawn ? '#fff0d0' : '#cfe0ff', o.dawn ? .9 : .35)); sg.addColorStop(1, rgba('#cfe0ff', 0)); c.fillStyle = sg; c.fillRect(0, 0, W, H);
  if (!o.dawn) { c.fillStyle = 'rgba(230,240,255,.9)'; c.beginPath(); c.arc(W * .72, H * .2, 46, 0, TAU); c.fill(); }
  // fire glow on the horizon
  c.save(); c.globalCompositeOperation = 'screen'; const fg = c.createLinearGradient(0, H * .35, 0, H * .75); fg.addColorStop(0, rgba(P.fire, 0)); fg.addColorStop(1, rgba(P.fire, o.dawn ? .15 : .35)); c.fillStyle = fg; c.fillRect(0, 0, W, H); c.restore();
  const par = [.25, .5, .78];
  for (let L = 0; L < 3; L++) {
    c.save(); camApply(c, cam, par[L]);
    const col = [P.bld3, P.bld2, P.bld1][L];
    for (const b of BLD[L]) {
      const sx = (b.x - cam.x * par[L]); if (sx < cam.x * par[L] - 2500 / Math.pow(cam.z, par[L]) && false) continue;
      c.fillStyle = col; c.fillRect(b.x, -b.h, b.w, b.h + 2000);
      // jagged broken roof
      c.beginPath(); c.moveTo(b.x, -b.h); c.lineTo(b.x + b.w * .3, -b.h - 30); c.lineTo(b.x + b.w * .45, -b.h + 10); c.lineTo(b.x + b.w * .7, -b.h - 50); c.lineTo(b.x + b.w, -b.h); c.fill();
      // windows: a few lit, a few burning
      const r = rng(Math.floor(b.seed) + L * 77);
      const ww = 26, hh = 40;
      for (let y = -b.h + 60; y < -80; y += 90) for (let x = b.x + 30; x < b.x + b.w - 40; x += 70) {
        const q = r(); if (q < .82) continue;
        c.fillStyle = q > .97 && b.fire ? rgba(P.fire, .95) : rgba(o.dawn ? '#ffd9a8' : '#ffcf7a', L === 2 ? .7 : .45); c.fillRect(x, y, ww, hh);
      }
      if (b.fire && L > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const fx = b.x + b.w * .5, fy = -b.h * .55; c.globalAlpha = .6 + .3 * n1(t * 6 + b.seed); c.drawImage(TEX.dot, fx - 220, fy - 220, 440, 440); c.restore(); }
    }
    c.restore();
  }
  // smoke drifting
  cloudLayer(c, t, 21, 8, 30, -40, 520, P.smoke, o.dawn ? .25 : .45, .5, 10);
  // street ground
  c.save(); camApply(c, cam, 1); c.fillStyle = P.ground; c.fillRect(cam.x - 4000, 0, 8000, 3000);
  c.strokeStyle = rgba(o.dawn ? '#ffcf9a' : '#ff9a5a', .5); c.lineWidth = 3; c.beginPath(); c.moveTo(cam.x - 4000, 0); c.lineTo(cam.x + 4000, 0); c.stroke();
  // toxic street-level fog behind the action
  c.save(); c.globalCompositeOperation = 'screen'; const sg2 = c.createLinearGradient(0, -420, 0, 0); sg2.addColorStop(0, rgba(o.dawn ? '#ffb070' : '#3dff7a', 0)); sg2.addColorStop(1, rgba(o.dawn ? '#ffb070' : '#3dff7a', o.dawn ? .12 : .16)); c.fillStyle = sg2; c.fillRect(cam.x - 4000, -420, 8000, 420); c.restore();
  if (o.inStreet) o.inStreet(c);
  c.restore();
}
// a wrecked burning car (world coords)
function car(c, x, t, fire = 1) {
  c.fillStyle = '#060608'; c.beginPath(); c.moveTo(x - 170, 0); c.lineTo(x - 170, -60); c.lineTo(x - 90, -70); c.lineTo(x - 40, -125); c.lineTo(x + 80, -125); c.lineTo(x + 130, -70); c.lineTo(x + 175, -60); c.lineTo(x + 175, 0); c.fill();
  c.strokeStyle = rgba('#ff9a5a', .7); c.lineWidth = 3; c.stroke();
  c.fillStyle = '#020203'; for (const dx of [-100, 110]) { c.beginPath(); c.arc(x + dx, -6, 30, 0, TAU); c.fill(); }
  if (fire > 0) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) { const h = (90 + 60 * n1(t * 8 + k + x)) * fire, w = 30 + 10 * k % 3; const fx = x - 40 + k * 22;
      const g = c.createLinearGradient(fx, -120, fx, -120 - h); g.addColorStop(0, 'rgba(255,230,150,.9)'); g.addColorStop(.4, 'rgba(255,140,40,.7)'); g.addColorStop(1, 'rgba(255,40,0,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(fx - w / 2, -118); c.quadraticCurveTo(fx + n1(t * 9 + k) * 20, -120 - h * .6, fx, -120 - h); c.quadraticCurveTo(fx + w / 2, -120 - h * .4, fx + w / 2, -118); c.fill(); }
    c.globalAlpha = .7; c.drawImage(TEX.dot, x - 200, -320, 400, 400); c.restore(); }
}
function horde(c, t, x0, x1, n, seed, near = 1, eyeOnly = false) { // shambling crowd (world coords on the street)
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()) + n1(t * .7 + i) * 30, s = (.75 + r() * .4) * near, ph = t * 2.2 + r() * 10;
    if (eyeOnly) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = GREEN; const y = -250 * s + Math.sin(ph) * 4; c.beginPath(); c.arc(x, y, 3.5 * s, 0, TAU); c.arc(x + 12 * s, y, 3.5 * s, 0, TAU); c.fill(); c.globalAlpha = .4; c.drawImage(TEX.dot, x - 16 * s, y - 20 * s, 40 * s, 40 * s); c.restore(); continue; }
    const p = lerpPose(POSE.zombie, POSE.zombieB, Math.sin(ph) * .5 + .5);
    const R = fig(c, { x, y: -130 * s, s, dir: 1, pose: p }, zStyle(), t); eyes(c, R, s);
  }
}

// ---------------- the apartment (cross-section) ----------------
const ROOM = { L: -1100, R: 1200, top: -640, door: [820, 1040], window: [-420, -40], side: [-1000, -800] };
function drawRoom(c, t, S) {
  const cam = { ...S.cam, x: S.cam.x * .75, y: S.cam.y + 250, z: S.cam.z * 1.12 }, sh = S.shake;
  drawSky(c, '#020306', '#06080f', '#0c0d16');
  c.save(); camApply(c, cam, 1, sh);
  // window: outside night city & green glow, then planks
  const [w0, w1] = ROOM.window, wy0 = -520, wy1 = -170;
  c.save(); c.beginPath(); c.rect(w0, wy0, w1 - w0, wy1 - wy0); c.clip();
  const og = c.createLinearGradient(0, wy0, 0, wy1); og.addColorStop(0, '#0a1020'); og.addColorStop(1, '#2a1a1a'); c.fillStyle = og; c.fillRect(w0, wy0, w1 - w0, wy1 - wy0);
  for (let i = 0; i < 6; i++) { c.fillStyle = '#05060a'; c.fillRect(w0 + i * 70, wy0 + 140 - 60 * h2(i, 2), 60, 400); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; c.drawImage(TEX.dot, w0 + 120, wy0 + 120, 300, 300); c.restore();
  c.restore();
  // wall (with window & side-door holes)
  c.beginPath(); c.rect(ROOM.L, ROOM.top, ROOM.R - ROOM.L, -ROOM.top); c.rect(w0, wy0, w1 - w0, wy1 - wy0);
  const wg = c.createLinearGradient(0, ROOM.top, 0, 0); wg.addColorStop(0, '#1a1b22'); wg.addColorStop(1, '#0d0e13'); c.fillStyle = wg; c.fill('evenodd');
  c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 10; for (let x = ROOM.L; x < ROOM.R; x += 60) { c.beginPath(); c.moveTo(x, ROOM.top); c.lineTo(x, 0); c.stroke(); } // wallpaper stripes
  // cracks
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(300, -600); c.lineTo(340, -520); c.lineTo(320, -470); c.lineTo(380, -400); c.stroke();
  // planks over the window (break apart during Gemini)
  const brk = S.windowBreak || 0;
  for (let i = 0; i < 4; i++) {
    const y = wy0 + 30 + i * 85, a = (i % 2 ? -.08 : .07) + brk * (i % 2 ? -.9 : .8) * (i < 2 ? 1 : .4), dy = brk * 260 * (i < 2 ? 1 : .3);
    c.save(); c.translate((w0 + w1) / 2 + brk * (i % 2 ? -140 : 140), y + dy); c.rotate(a);
    c.fillStyle = '#3a2a1c'; c.fillRect(-260, -22, 520, 44); c.strokeStyle = 'rgba(255,200,140,.25)'; c.lineWidth = 3; c.strokeRect(-260, -22, 520, 44);
    c.fillStyle = '#9aa0aa'; c.beginPath(); c.arc(-230, 0, 5, 0, TAU); c.arc(230, 0, 5, 0, TAU); c.fill(); c.restore();
  }
  // hands scratching between the planks
  const hands = S.hands ?? .5;
  if (hands > 0) {
    for (let i = 0; i < 3; i++) {
      const x = w0 + 90 + i * 120, reach = hands * (60 + 40 * Math.sin(t * 3 + i * 2)) + brk * 220;
      c.fillStyle = '#050607'; c.beginPath(); capsule(c, x, wy0 + 120 + i * 70, 16, x + reach * .9, wy0 + 140 + i * 70 + reach * .3, 13); c.fill();
      c.strokeStyle = rgba('#3dff7a', .5); c.lineWidth = 2; c.stroke();
      for (let f = 0; f < 4; f++) { c.beginPath(); c.moveTo(x + reach * .9, wy0 + 140 + i * 70 + reach * .3 - 12 + f * 8); c.lineTo(x + reach * .9 + 26, wy0 + 138 + i * 70 + reach * .3 - 18 + f * 12); c.lineWidth = 6; c.strokeStyle = '#050607'; c.stroke(); }
    }
    if (brk > .3) horde(c, t, w0 + 40, w1 - 40, 3, 9, .7, true);
  }
  // green moonlight leaking from the window
  c.save(); c.globalCompositeOperation = 'screen'; const lg = c.createLinearGradient(w0, wy1, w0 + 500, 0); lg.addColorStop(0, rgba('#3dff7a', .12 + brk * .2)); lg.addColorStop(1, rgba('#3dff7a', 0));
  c.fillStyle = lg; c.beginPath(); c.moveTo(w0, wy0); c.lineTo(w1, wy0); c.lineTo(w1 + 400, 0); c.lineTo(w0 + 150, 0); c.fill(); c.restore();
  // side room door (left) — ChatGPT locks the friend in there
  const [s0, s1] = ROOM.side; c.fillStyle = '#0a0b0f'; c.fillRect(s0, -470, s1 - s0, 470);
  const sOpen = S.sideOpen ?? 0;
  c.save(); c.translate(s1, -470); c.scale(1 - sOpen * .85, 1); c.fillStyle = '#2a2018'; c.fillRect(-(s1 - s0), 0, s1 - s0, 470); c.fillStyle = 'rgba(160,190,210,.25)'; c.fillRect(-(s1 - s0) + 50, 60, s1 - s0 - 100, 120); c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(-30, 250, 9, 0, TAU); c.fill(); c.restore();
  if (S.palmOnGlass) { c.save(); c.globalAlpha = S.palmOnGlass; c.fillStyle = 'rgba(20,24,30,.9)'; c.beginPath(); c.ellipse(s0 + 100, -380, 26, 34, 0, 0, TAU); c.fill(); for (let f = 0; f < 4; f++) { c.beginPath(); c.ellipse(s0 + 80 + f * 13, -420, 6, 18, 0, 0, TAU); c.fill(); } bite(c, { el1: [s0 + 100, -350], ha1: [s0 + 100, -370] }, S.palmOnGlass, t); c.restore(); }
  // front door with the wardrobe barricade (thumps from outside)
  const [d0, d1] = ROOM.door, thump = S.thump || 0;
  c.fillStyle = '#1a140f'; c.save(); c.translate(thump * 10, 0); c.fillRect(d0, -500, d1 - d0, 500); c.restore();
  const wx = S.wardrobeX ?? (d0 - 60), wr = S.wardrobeR ?? 0;
  c.save(); c.translate(wx + 150, 0); c.rotate(wr); c.translate(-150, 0);
  c.translate(thump * 6, 0); c.fillStyle = '#241a12'; c.fillRect(0, -560, 300, 560); c.strokeStyle = 'rgba(255,190,130,.35)'; c.lineWidth = 4; c.strokeRect(0, -560, 300, 560);
  c.beginPath(); c.moveTo(150, -540); c.lineTo(150, -20); c.stroke(); c.fillStyle = '#b08a3a'; c.fillRect(130, -300, 10, 40); c.fillRect(160, -300, 10, 40); c.restore();
  if (S.doorBlown) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(d1, 0, d0 - 700, 0); g.addColorStop(0, rgba('#ff9a4a', .55 * S.doorBlown)); g.addColorStop(1, rgba('#ff9a4a', 0)); c.fillStyle = g; c.fillRect(d0 - 700, -520, 900, 520); c.restore(); }
  // table + candle (warm light)
  c.fillStyle = '#0b0a0c'; c.fillRect(-660, -170, 260, 22); c.fillRect(-640, -150, 18, 150); c.fillRect(-440, -150, 18, 150);
  const fl = .85 + .15 * n1(t * 9);
  c.fillStyle = '#e8e0d0'; c.fillRect(-540, -215, 18, 45);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,200,110,.95)'; c.beginPath(); c.ellipse(-531, -228 + n1(t * 12) * 2, 6, 12, 0, 0, TAU); c.fill();
  c.globalAlpha = .8 * fl * (S.candle ?? 1); c.drawImage(TEX.dot, -531 - 520, -228 - 520, 1040, 1040); c.restore(); c.globalAlpha = 1;
  // floor
  c.fillStyle = '#060608'; c.fillRect(ROOM.L - 300, 0, ROOM.R - ROOM.L + 600, 500); c.fillRect(ROOM.L - 300, ROOM.top - 500, ROOM.R - ROOM.L + 600, 500);
  c.strokeStyle = rgba('#ffb070', .55); c.lineWidth = 4; c.beginPath(); c.moveTo(ROOM.L - 300, 0); c.lineTo(ROOM.R + 300, 0); c.stroke();
  // characters
  const R = {};
  if (S.friend) { R.friend = fig(c, S.friend, friendStyle(S.rimF || '#ffb070'), t); bite(c, R.friend, S.biteK ?? 1, t); }
  if (S.hero) R.hero = fig(c, S.hero, heroStyle(S.face, S.faceGlow ?? 1, S.rimH || '#ffb070'), t);
  if (S.extra) S.extra(c, R);
  c.restore();
  // ambient: dark blue + candle warm
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(150,160,200,.55)'; c.fillRect(0, 0, W, H); c.restore();
  return R;
}
