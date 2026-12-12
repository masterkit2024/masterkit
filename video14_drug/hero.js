// ===== №14: geared heroes — rim-lit silhouettes + colored jackets, armor, helmets, weapons =====
// Everything is continuous in time (no stepping): poses blend with eased splines, dir is a continuous
// value in [-1, 1] (passing through 0 reads as a turn to camera), cloth/scarves follow with lag.
'use strict';
const HB = { c: null, g: null, j: null, jg: null }; // offscreen buffers per hero draw
function hbuf() { if (!HB.c) { HB.c = mkCanvas(900, 1000); HB.g = HB.c.getContext('2d'); HB.j = mkCanvas(900, 1000); HB.jg = HB.j.getContext('2d'); } return HB; }

// ---------- gear specs ----------
const GEAR = {
  gpt: { col: '#19c37d', jacket: '#0f3d2a', jacketL: '#2a8c5e', vest: true, helmet: '#1a2420', visor: '#3dffb0', face: 'gpt', weapon: 'rifle', rim: '#2ee59d' },
  grok: { col: '#ffb35c', jacket: '#2a1a10', jacketL: '#6a4422', stripe: '#ffcf5a', bandana: '#c8962e', torn: true, face: 'grok', weapon: 'mg', rim: '#ffcf5a' },
  cl: { col: '#ff9b62', jacket: '#7a3214', jacketL: '#ff8a4a', patch: true, medkit: true, face: 'claude', weapon: 'pistol', shield: true, rim: '#ff9b62' },
  gem: { col: '#6b8cff', jacket: '#2d4fa8', jacketL: '#8fb4ff', clean: true, armband: true, face: 'gemini', weapon: 'smg', rim: '#7cc4ff' },
  ds: { col: '#4d6bfe', jacket: '#1c2752', jacketL: '#4d6bfe', patches: true, goggles: true, face: 'deepseek', weapon: 'diy', rim: '#6f8cff' },
  al: { col: '#a24dff', jacket: '#3e1d66', jacketL: '#b47cff', phones: true, radio: true, face: 'alisa', weapon: 'shotgun', rim: '#c77dff', faceScale: 1.15 },
  dv: { col: '#b36bff', jacket: '#120a1c', jacketL: '#6a3aa8', coat: true, lining: '#8a3dff', face: 'dv', weapon: 'sniper', rim: '#b36bff', faceScale: 1.3 },
  friend: { col: '#9fc8ff', jacket: '#3d6fb8', jacketL: '#8ec0ff', helmetY: '#e8b52a', scarf: '#d8312c', friend: true, rim: '#bcd8ff' },
};

// ---------- weapons (local coords: origin = rear grip, +x = muzzle direction, y down; px at s = 1) ----------
const WPN = {
  rifle: { fore: 50, muzzle: 104, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-44, -6); c.lineTo(-6, -9); c.lineTo(48, -9); c.lineTo(52, 2); c.lineTo(8, 3); c.lineTo(4, 16); c.lineTo(-4, 16); c.lineTo(-8, 4); c.lineTo(-44, 8); c.closePath(); c.fill();
    c.fillRect(48, -6, 56, 5); c.fillRect(16, 2, 9, 22); // barrel, mag
    c.beginPath(); rrect(c, 4, -21, 36, 10, 4); c.fill(); // scope
    c.fillStyle = k.mid; c.fillRect(-40, -3, 30, 3); c.fillRect(56, -5, 40, 2);
    glowDot(c, 40, -16, 16 * k.glow, k.col, .9 * k.glow); c.fillStyle = k.col; c.globalAlpha = k.glow; c.beginPath(); c.arc(39, -16, 3.2, 0, TAU); c.fill(); c.globalAlpha = 1;
  } },
  mg: { fore: 62, muzzle: 138, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-50, -4); c.lineTo(-8, -14); c.lineTo(66, -14); c.lineTo(70, 6); c.lineTo(10, 8); c.lineTo(6, 20); c.lineTo(-4, 20); c.lineTo(-10, 6); c.lineTo(-50, 12); c.closePath(); c.fill();
    c.beginPath(); rrect(c, 60, -11, 62, 14, 5); c.fill(); c.fillRect(120, -7, 18, 6); // shroud + muzzle
    c.beginPath(); rrect(c, 14, 6, 34, 30, 4); c.fill(); // ammo box
    c.fillStyle = k.mid; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(70 + i * 9, -4, 2.6, 0, TAU); c.fill(); }
    c.fillStyle = k.col; c.globalAlpha = .9; for (let i = 0; i < 7; i++) { c.fillRect(20 + i * 5 + Math.sin(i) * 2, 34 + i * 2.2, 3.5, 7); } c.globalAlpha = 1; // belt
    c.fillStyle = k.col; c.globalAlpha = .55; c.fillRect(-8, -13, 72, 2.5); c.globalAlpha = 1;
  } },
  pistol: { fore: 4, muzzle: 40, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-6, -10); c.lineTo(38, -10); c.lineTo(38, -1); c.lineTo(8, 0); c.lineTo(4, 18); c.lineTo(-6, 18); c.lineTo(-4, 0); c.closePath(); c.fill();
    c.fillStyle = k.mid; c.fillRect(0, -8, 34, 2);
  } },
  smg: { fore: 36, muzzle: 66, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-24, -4); c.lineTo(-4, -10); c.lineTo(48, -10); c.lineTo(48, 2); c.lineTo(10, 3); c.lineTo(6, 16); c.lineTo(-3, 16); c.lineTo(-6, 4); c.lineTo(-24, 6); c.closePath(); c.fill();
    c.fillRect(46, -7, 20, 5); c.fillRect(16, 2, 7, 24);
    c.fillStyle = k.col; c.globalAlpha = .8; c.fillRect(-2, -9, 46, 2); c.globalAlpha = 1;
  } },
  diy: { fore: 56, muzzle: 118, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-46, -2); c.lineTo(-30, -10); c.lineTo(-4, -8); c.lineTo(54, -11); c.lineTo(58, 3); c.lineTo(8, 4); c.lineTo(3, 18); c.lineTo(-5, 18); c.lineTo(-8, 5); c.lineTo(-46, 9); c.closePath(); c.fill();
    c.fillRect(54, -8, 64, 6); c.beginPath(); c.arc(112, -5, 5, 0, TAU); c.fill(); // pipe barrel
    c.fillRect(22, -24, 8, 14); c.fillRect(16, -26, 20, 5); // scrap sight
    c.fillStyle = k.col; c.globalAlpha = .85; c.fillRect(66, -9, 7, 8); c.fillRect(90, -9, 6, 8); c.fillRect(-26, -6, 6, 12); c.globalAlpha = 1; // tape
    c.strokeStyle = k.mid; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -6); c.bezierCurveTo(10, -30, 40, -30, 52, -8); c.stroke(); // wire
  } },
  shotgun: { fore: 52, muzzle: 108, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-44, 0); c.lineTo(-6, -8); c.lineTo(40, -8); c.lineTo(40, 3); c.lineTo(8, 4); c.lineTo(4, 16); c.lineTo(-5, 16); c.lineTo(-9, 5); c.lineTo(-44, 10); c.closePath(); c.fill();
    c.fillRect(38, -8, 70, 6); c.beginPath(); rrect(c, 40, 0, 34, 8, 3); c.fill(); // barrel + pump
    const st = ['#ff5ad1', '#ffd23a', '#5affc8', '#ffffff']; st.forEach((s, i) => { c.fillStyle = s; c.globalAlpha = .9; c.beginPath(); c.arc(-30 + i * 11, 2 + (i % 2) * 2, 3.2, 0, TAU); c.fill(); }); c.globalAlpha = 1;
  } },
  sniper: { fore: 70, muzzle: 168, draw(c, r, k) {
    c.fillStyle = k.body; c.beginPath(); c.moveTo(-56, -2); c.lineTo(-30, -9); c.lineTo(-6, -9); c.lineTo(70, -9); c.lineTo(74, 2); c.lineTo(10, 4); c.lineTo(4, 18); c.lineTo(-6, 18); c.lineTo(-10, 4); c.lineTo(-56, 12); c.closePath(); c.fill();
    c.fillRect(70, -6, 98, 4); c.fillRect(160, -8, 10, 7);
    c.beginPath(); rrect(c, 0, -25, 56, 12, 5); c.fill(); c.fillRect(-4, -23, 6, 8); c.fillRect(54, -24, 6, 10);
    glowDot(c, 58, -19, 18 * k.glow, k.col, .9 * k.glow); c.fillStyle = k.col; c.globalAlpha = k.glow; c.beginPath(); c.arc(58, -19, 3.5, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = k.body; c.lineWidth = 3; c.beginPath(); c.moveTo(110, 0); c.lineTo(118, 26); c.moveTo(112, 0); c.lineTo(104, 26); c.stroke(); // bipod
  } },
};

// ---------- the hero ----------
// h: {id, x, y(floor), s, dir, pose, wp:{mode, aim, glow}, glow, rimK, light:[lx,ly], seat (hip height above floor, optional), t}
function heroRig(h) {
  const p = { ...h.pose };
  // pass 1: find the shoulder / hip with no IK, then aim the weapon
  let R = rig({ x: 0, y: 0, s: h.s, dir: h.dir, pose: p });
  const lowFoot = Math.max(R.ft1[1], R.ft2[1]) + 9 * h.s;
  const hipY = h.seat != null ? -h.seat * h.s : -lowFoot;
  const sh = [R.sh[0], R.sh[1] + hipY];
  let ik = null, W = null;
  const wp = h.wp;
  if (wp && wp.mode !== 'none' && wp.mode !== 'back' && WPN[GEAR[h.id].weapon || 'rifle']) {
    const w = WPN[GEAR[h.id].weapon], d = h.dir, s = h.s;
    const M = { aim: [24, 16, -.02], low: [20, 50, .62], port: [6, 66, -.72], knees: [-8, 118, .06], hip: [10, 70, .2], pistol: [52, 20, 0] }; // grip offset from shoulder, angle
    const blend = wp.blend || [[wp.mode, 1]];
    let gx = 0, gy = 0, ga = 0, sw = 0;
    for (const [m, k] of blend) { if (k <= 0) continue; const q = M[m]; gx += q[0] * k; gy += q[1] * k; ga += q[2] * k; sw += k; }
    gx /= sw; gy /= sw; ga /= sw; ga += wp.aim || 0;
    const grip = [sh[0] + gx * s * d, sh[1] + gy * s];
    const ca = Math.cos(ga), sa = Math.sin(ga);
    const along = u => [grip[0] + ca * u * s * d, grip[1] + sa * u * s];
    W = { w, grip, ang: ga, along, kind: GEAR[h.id].weapon };
    const fore = wp.foreHand === false ? null : along(wp.slide != null ? wp.slide : w.fore);
    ik = { h2: [grip[0], grip[1] - hipY], bend2: -1 };
    if (fore) ik.h1 = [fore[0], fore[1] - hipY + 4 * s];
    if (GEAR[h.id].shield) { ik = { h2: [grip[0], grip[1] - hipY], bend2: -1 }; }
  }
  if (h.ik) ik = { ...(ik || {}), ...h.ik };
  R = rig({ x: 0, y: 0, s: h.s, dir: h.dir, pose: p, ik });
  for (const k in R) if (Array.isArray(R[k])) R[k] = [R[k][0], R[k][1] + hipY];
  return { R, W, hipY };
}

function drawHero(c, h, t) {
  const G = GEAR[h.id], s = h.s, d = h.dir, ad = Math.max(.08, Math.abs(d)), sd = d >= 0 ? 1 : -1;
  const { R, W } = heroRig(h);
  const L = h.light || [.6, -.8], rw = (h.rimW ?? 3.4) * s * (h.rimK ?? 1);
  const B = hbuf(), g = B.g, jg = B.jg, OX = 450, OY = 760, SC = 1; // buffer origin = hero floor point
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 900, 1000); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  jg.setTransform(1, 0, 0, 1, 0, 0); jg.clearRect(0, 0, 900, 1000); jg.globalCompositeOperation = 'source-over';
  const bodyCol = h.body || '#07080c', backCol = h.back || '#040507';
  // ---- silhouette (used twice: rim offset, then body) ----
  const sil = (cx, col, colBack, ox, oy, isRim) => {
    cx.save(); cx.translate(OX + ox, OY + oy);
    const limb = (a, b, r1, r2, cc) => { cx.fillStyle = cc; cx.beginPath(); capsule(cx, a[0], a[1], r1 * s, b[0], b[1], r2 * s); cx.fill(); };
    // weapon slung on the back
    if (h.wp && h.wp.mode === 'back' && G.weapon) { cx.save(); const bp = [lerp(R.hip[0], R.neck[0], .6) - 14 * s * d, lerp(R.hip[1], R.neck[1], .6)]; cx.translate(bp[0], bp[1]); cx.scale(s * d, s); cx.rotate(-1.15); WPN[G.weapon].draw(cx, R, { body: col, mid: col, col, glow: 0 }); cx.restore(); }
    if (G.radio) { cx.save(); const bp = [lerp(R.hip[0], R.neck[0], .55) - 26 * s * d, lerp(R.hip[1], R.neck[1], .55)]; cx.translate(bp[0], bp[1]); cx.rotate(h.pose.torso * d); cx.fillStyle = col; cx.beginPath(); rrect(cx, -16 * s, -34 * s, 32 * s, 58 * s, 7 * s); cx.fill(); cx.fillRect(-10 * s * d, -70 * s, 3 * s, 40 * s); cx.restore(); }
    limb(R.sh, R.el2, 11.5, 10, colBack); limb(R.el2, R.ha2, 10, 8.5, colBack); cx.fillStyle = colBack; cx.beginPath(); cx.arc(R.ha2[0], R.ha2[1], 9.5 * s, 0, TAU); cx.fill();
    limb(R.hip, R.kn2, 15, 12, colBack); limb(R.kn2, R.ft2, 12, 9.5, colBack); boot(cx, R.kn2, R.ft2, s, sd, colBack);
    if (G.coat) { // long coat, flaring with motion
      const k1 = R.kn1, k2 = R.kn2, sh = R.sh, hp = R.hip, fl = (n1(t * 1.7 + 3) * 7 + (h.coatFlare || 0)) * s;
      const lo = [(k1[0] + k2[0]) / 2, Math.max(k1[1], k2[1]) + 18 * s];
      cx.fillStyle = col; cx.beginPath(); cx.moveTo(sh[0] - 26 * s, sh[1]); cx.lineTo(sh[0] + 26 * s, sh[1]);
      cx.quadraticCurveTo(hp[0] + 36 * s, hp[1], lo[0] + 46 * s + fl, lo[1]); cx.lineTo(lo[0] - 50 * s - fl * 1.4, lo[1] + 6 * s); cx.quadraticCurveTo(hp[0] - 36 * s, hp[1], sh[0] - 26 * s, sh[1]); cx.fill();
    }
    cx.fillStyle = col; cx.beginPath(); capsule(cx, R.hip[0], R.hip[1], 23 * s, R.neck[0], R.neck[1], 26 * s); cx.fill();
    if (G.vest) { cx.save(); cx.translate(lerp(R.hip[0], R.neck[0], .58), lerp(R.hip[1], R.neck[1], .58)); cx.rotate(h.pose.torso * sd); cx.fillStyle = col; cx.beginPath(); rrect(cx, -30 * s * ad, -40 * s, 60 * s * ad, 78 * s, 10 * s); cx.fill(); cx.restore(); }
    if (G.medkit) { const p = [lerp(R.hip[0], R.neck[0], .12) - 22 * s * d, lerp(R.hip[1], R.neck[1], .12)]; cx.fillStyle = col; cx.beginPath(); rrect(cx, p[0] - 13 * s, p[1] - 11 * s, 26 * s, 22 * s, 4 * s); cx.fill(); }
    limb(R.hip, R.kn1, 15.5, 12.5, col); limb(R.kn1, R.ft1, 12.5, 10, col); boot(cx, R.kn1, R.ft1, s, sd, col);
    // head / hood
    const hr = (G.friend ? 31 : 35) * s;
    cx.beginPath(); cx.arc(R.head[0], R.head[1], hr, 0, TAU); cx.fill();
    if (!G.friend) { cx.save(); cx.translate(R.head[0], R.head[1]); cx.rotate(R.ha * sd); cx.scale(d, 1); cx.beginPath(); cx.moveTo(-31 * s, -8 * s); cx.quadraticCurveTo(-27 * s, -47 * s, 6 * s, -39 * s); cx.lineTo(10 * s, -20 * s); cx.closePath(); cx.fill(); cx.restore(); }
    if (G.helmet || G.friend) { cx.save(); cx.translate(R.head[0], R.head[1]); cx.rotate(R.ha * sd); cx.beginPath(); cx.arc(0, -6 * s, (G.friend ? 34 : 39) * s, Math.PI * 1.0, Math.PI * 2.0); cx.closePath(); cx.fill(); cx.fillRect(-40 * s, -8 * s, 80 * s, 7 * s); cx.restore(); }
    if (G.phones) { cx.save(); cx.translate(R.head[0], R.head[1]); cx.rotate(R.ha * sd); cx.lineWidth = 7 * s; cx.strokeStyle = col; cx.beginPath(); cx.arc(0, -2 * s, 41 * s, Math.PI * 1.08, Math.PI * 1.92); cx.stroke(); cx.beginPath(); rrect(cx, -12 * s * d - 10 * s, -8 * s, 20 * s, 30 * s, 8 * s); cx.fill(); cx.restore(); }
    if (G.scarf) { cx.beginPath(); cx.arc(R.neck[0], R.neck[1] + 2 * s, 17 * s, 0, TAU); cx.fill(); }
    // weapon in hands (between torso and front arm)
    if (W && !isRim) { /* drawn below with detail */ }
    if (W) { cx.save(); cx.translate(W.grip[0], W.grip[1]); cx.scale(s * d, s); cx.rotate(W.ang); W.w.draw(cx, R, { body: col, mid: col, col, glow: 0 }); cx.restore(); }
    if (G.shield && h.wp && h.wp.mode !== 'back') { cx.save(); const hp = R.ha1; cx.translate(hp[0] + 10 * s * d, hp[1] - 6 * s); cx.rotate((h.wp.shieldTilt || 0) * sd); cx.fillStyle = col; cx.beginPath(); rrect(cx, -34 * s * ad, -86 * s, 68 * s * ad, 150 * s, 16 * s); cx.fill(); cx.restore(); }
    limb(R.sh, R.el1, 12, 10.5, col); limb(R.el1, R.ha1, 10.5, 9, col); cx.beginPath(); cx.arc(R.ha1[0], R.ha1[1], 10 * s, 0, TAU); cx.fill();
    cx.restore();
  };
  const rimCol = h.rim || G.rim;
  sil(g, rimCol, rimCol, L[0] * rw, L[1] * rw, true);
  if (h.rim2) sil(g, h.rim2, h.rim2, -L[0] * rw * .6, L[1] * rw * .5, true);
  sil(g, bodyCol, backCol, 0, 0, false);
  // ---- colored jacket layer (cel-shaded), clipped to the jacket shapes ----
  const jac = (cx, col) => {
    cx.save(); cx.translate(OX, OY); cx.fillStyle = col;
    const lim = (a, b, r1, r2) => { cx.beginPath(); capsule(cx, a[0], a[1], r1 * s, b[0], b[1], r2 * s); cx.fill(); };
    cx.beginPath(); capsule(cx, R.hip[0], R.hip[1] - 4 * s, 21 * s, R.neck[0], R.neck[1], 24 * s); cx.fill();
    lim(R.sh, R.el1, 10.5, 9.5); lim(R.el1, lerp2(R.el1, R.ha1, .78), 9.5, 8.5);
    cx.restore();
  };
  const jk = h.jacketK ?? 1;
  if (jk > 0) {
    jac(jg, G.jacketL);                                   // lit color
    jg.globalCompositeOperation = 'source-atop';
    jg.save(); jg.translate(-L[0] * 5 * s, -L[1] * 5 * s); jac(jg, G.jacket); jg.restore(); // shade everywhere except the light-facing band
    // details
    jg.save(); jg.translate(OX, OY);
    const tp = u => [lerp(R.hip[0], R.neck[0], u), lerp(R.hip[1], R.neck[1], u)];
    const ta = Math.atan2(R.neck[0] - R.hip[0], -(R.neck[1] - R.hip[1]));
    if (G.stripe) { jg.strokeStyle = G.stripe; jg.lineWidth = 5 * s; jg.beginPath(); const a = tp(.1), b = tp(.95); jg.moveTo(a[0] + 9 * s * d, a[1]); jg.lineTo(b[0] + 9 * s * d, b[1]); jg.stroke(); }
    if (G.torn) { jg.fillStyle = '#07080c'; for (let i = 0; i < 3; i++) { const p = tp(.25 + i * .22); jg.beginPath(); jg.moveTo(p[0] - 18 * s * d, p[1]); jg.lineTo(p[0] - 4 * s * d, p[1] + 5 * s); jg.lineTo(p[0] - 14 * s * d, p[1] + 9 * s); jg.fill(); } }
    if (G.patch) { const p = tp(.68); jg.fillStyle = '#ffe6d2'; jg.beginPath(); jg.arc(p[0] + 4 * s * d, p[1], 7 * s, 0, TAU); jg.fill(); jg.fillStyle = '#d8402a'; jg.fillRect(p[0] + 4 * s * d - 1.6 * s, p[1] - 5 * s, 3.2 * s, 10 * s); jg.fillRect(p[0] + 4 * s * d - 5 * s, p[1] - 1.6 * s, 10 * s, 3.2 * s); const q = tp(.3); jg.fillStyle = 'rgba(255,240,200,.65)'; jg.fillRect(q[0] - 20 * s, q[1], 40 * s, 4 * s); }
    if (G.armband) { const a = lerp2(R.sh, R.el1, .55); jg.fillStyle = '#e8f2ff'; jg.beginPath(); capsule(jg, a[0] - 3 * s, a[1] - 7 * s, 10.5 * s, a[0] + 3 * s, a[1] + 4 * s, 10 * s); jg.fill(); jg.fillStyle = '#2d4fa8'; jg.fillRect(a[0] - 6 * s, a[1] - 2 * s, 12 * s, 2.4 * s); }
    if (G.patches) { const cs = ['#2b3a78', '#16204a', '#3a4c9e']; [.25, .55, .8].forEach((u, i) => { const p = tp(u); jg.fillStyle = cs[i]; jg.fillRect(p[0] - (8 + i * 4) * s, p[1] - 6 * s, 16 * s, 12 * s); jg.strokeStyle = 'rgba(160,180,255,.5)'; jg.lineWidth = 1.4 * s; jg.setLineDash([3 * s, 2.5 * s]); jg.strokeRect(p[0] - (8 + i * 4) * s, p[1] - 6 * s, 16 * s, 12 * s); jg.setLineDash([]); }); }
    if (G.clean) { const a = tp(.05), b = tp(.96); jg.strokeStyle = 'rgba(230,240,255,.7)'; jg.lineWidth = 2 * s; jg.beginPath(); jg.moveTo(a[0] + 12 * s * d, a[1]); jg.lineTo(b[0] + 12 * s * d, b[1]); jg.stroke(); }
    if (G.friend) { const a = tp(.05), b = tp(.96); jg.strokeStyle = 'rgba(20,30,60,.6)'; jg.lineWidth = 2.5 * s; jg.beginPath(); jg.moveTo(a[0] + 10 * s * d, a[1]); jg.lineTo(b[0] + 10 * s * d, b[1]); jg.stroke(); }
    if (G.coat) { jg.strokeStyle = G.lining; jg.lineWidth = 4 * s; jg.beginPath(); const a = tp(.0), b = tp(.98); jg.moveTo(a[0] + 14 * s * d, a[1] + 6 * s); jg.lineTo(b[0] + 12 * s * d, b[1]); jg.stroke(); }
    jg.restore();
    // wet / fire light: warm sheen on the fire side
    if (h.warm) { jg.save(); jg.translate(OX, OY); const gx = h.warmDir || 1, gr = jg.createLinearGradient(-60 * gx * s, 0, 60 * gx * s, 0); gr.addColorStop(0, 'rgba(255,120,40,0)'); gr.addColorStop(1, `rgba(255,150,60,${.35 * h.warm})`); jg.fillStyle = gr; jg.fillRect(-120 * s, -400 * s, 240 * s, 500 * s); jg.restore(); }
    jg.globalCompositeOperation = 'source-over';
    g.globalAlpha = jk; g.drawImage(B.j, 0, 0); g.globalAlpha = 1;
  }
  g.save(); g.translate(OX, OY);
  // vest plates, medkit, goggles, bandana, helmet visor: drawn as dark-mid with colored edge
  const tp = u => [lerp(R.hip[0], R.neck[0], u), lerp(R.hip[1], R.neck[1], u)];
  if (G.vest) { const p = tp(.58); g.save(); g.translate(p[0], p[1]); g.rotate(h.pose.torso * sd); g.fillStyle = '#151a1c'; g.beginPath(); rrect(g, -27 * s * ad, -37 * s, 54 * s * ad, 72 * s, 9 * s); g.fill(); g.fillStyle = '#20282a'; for (let i = 0; i < 3; i++) { g.beginPath(); rrect(g, -21 * s * ad, (8 + i * 9) * s, 13 * s * ad, 8 * s, 2 * s); g.fill(); g.beginPath(); rrect(g, 6 * s * ad, (8 + i * 9) * s, 13 * s * ad, 8 * s, 2 * s); g.fill(); } g.strokeStyle = rgba(G.col, .55); g.lineWidth = 2 * s; g.beginPath(); rrect(g, -27 * s * ad, -37 * s, 54 * s * ad, 72 * s, 9 * s); g.stroke(); g.restore(); }
  if (G.medkit) { const p = [lerp(R.hip[0], R.neck[0], .12) - 22 * s * d, lerp(R.hip[1], R.neck[1], .12)]; g.fillStyle = '#e8e0d6'; g.beginPath(); rrect(g, p[0] - 11 * s, p[1] - 9 * s, 22 * s, 18 * s, 3 * s); g.fill(); g.fillStyle = '#e0502a'; g.fillRect(p[0] - 1.8 * s, p[1] - 6 * s, 3.6 * s, 12 * s); g.fillRect(p[0] - 6 * s, p[1] - 1.8 * s, 12 * s, 3.6 * s); }
  // weapon detail
  if (W) { g.save(); g.translate(W.grip[0], W.grip[1]); g.scale(s * d, s); g.rotate(W.ang); W.w.draw(g, R, { body: '#0b0d12', mid: '#2a303c', col: G.col, glow: h.wp.glow ?? 1 }); g.restore(); }
  if (G.shield && h.wp && h.wp.mode !== 'back') { g.save(); const hp = R.ha1; g.translate(hp[0] + 10 * s * d, hp[1] - 6 * s); g.rotate((h.wp.shieldTilt || 0) * sd); g.fillStyle = '#101318'; g.beginPath(); rrect(g, -31 * s * ad, -83 * s, 62 * s * ad, 144 * s, 14 * s); g.fill(); g.fillStyle = 'rgba(180,220,255,.18)'; g.beginPath(); rrect(g, -22 * s * ad, -66 * s, 44 * s * ad, 18 * s, 6 * s); g.fill(); g.strokeStyle = rgba(G.col, .9); g.lineWidth = 2.5 * s; g.beginPath(); rrect(g, -31 * s * ad, -83 * s, 62 * s * ad, 144 * s, 14 * s); g.stroke(); g.fillStyle = rgba(G.col, .8); g.font = `900 ${11 * s}px Montserrat`; g.textAlign = 'center'; if (ad > .5) { g.save(); g.scale(ad, 1); g.fillText('SAFE', 0, 10 * s); g.restore(); } g.restore(); }
  // front arm redraw (over the weapon) — dark, with the sleeve
  if (W || (G.shield && h.wp && h.wp.mode !== 'back')) {
    const limb = (a, b, r1, r2, cc) => { g.fillStyle = cc; g.beginPath(); capsule(g, a[0], a[1], r1 * s, b[0], b[1], r2 * s); g.fill(); };
    limb(R.sh, R.el1, 12, 10.5, bodyCol); limb(R.el1, R.ha1, 10.5, 9, bodyCol); g.beginPath(); g.arc(R.ha1[0], R.ha1[1], 10 * s, 0, TAU); g.fill();
    g.globalAlpha = jk; const sl = (a, b, r1, r2, cc) => { g.fillStyle = cc; g.beginPath(); capsule(g, a[0], a[1], r1 * s, b[0], b[1], r2 * s); g.fill(); };
    sl(R.sh, R.el1, 10.5, 9.5, G.jacket); sl(R.el1, lerp2(R.el1, R.ha1, .78), 9.5, 8.5, G.jacket);
    g.globalAlpha = 1;
  }
  // head gear
  const H0 = R.head;
  if (G.bandana) { g.save(); g.translate(H0[0], H0[1]); g.rotate(R.ha * sd); g.fillStyle = G.bandana; g.beginPath(); g.ellipse(0, -18 * s, 34 * s, 9 * s, 0, Math.PI, TAU); g.lineTo(34 * s, -12 * s); g.ellipse(0, -12 * s, 34 * s, 7 * s, 0, 0, Math.PI, false); g.fill();
    const kx = -32 * s * d; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(kx, -16 * s); g.quadraticCurveTo(kx - (14 + i * 6) * s * d, (-6 + n1(t * 3 + i) * 4) * s, kx - (24 + i * 8) * s * d, (4 + i * 8 + n1(t * 2.4 + i * 5) * 5) * s); g.lineTo(kx - (18 + i * 8) * s * d, (6 + i * 8) * s); g.quadraticCurveTo(kx - 8 * s * d, -4 * s, kx, -10 * s); g.fill(); } g.restore(); }
  if (G.goggles) { g.save(); g.translate(H0[0], H0[1]); g.rotate(R.ha * sd); g.fillStyle = '#10141e'; g.beginPath(); rrect(g, -30 * s, -40 * s, 60 * s, 13 * s, 6 * s); g.fill(); for (const x of [-12, 12]) { g.fillStyle = '#1a2340'; g.beginPath(); g.arc(x * s * d, -34 * s, 9 * s, 0, TAU); g.fill(); g.strokeStyle = rgba(G.col, .9); g.lineWidth = 2.4 * s; g.stroke(); g.fillStyle = 'rgba(160,190,255,.5)'; g.beginPath(); g.arc((x - 3) * s * d, -37 * s, 3 * s, 0, TAU); g.fill(); } g.restore(); }
  if (G.phones) { g.save(); g.translate(H0[0], H0[1]); g.rotate(R.ha * sd); g.lineWidth = 5 * s; g.strokeStyle = '#2a1a44'; g.beginPath(); g.arc(0, -2 * s, 40 * s, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.fillStyle = '#2a1a44'; g.beginPath(); rrect(g, -12 * s * d - 9 * s, -6 * s, 18 * s, 27 * s, 7 * s); g.fill(); g.strokeStyle = rgba(G.col, .95); g.lineWidth = 2.2 * s; g.stroke(); glowDot(g, -12 * s * d, 8 * s, 14 * s, G.col, .5 + .3 * Math.sin(t * 5)); g.restore(); }
  if (G.helmet) { g.save(); g.translate(H0[0], H0[1]); g.rotate(R.ha * sd); g.fillStyle = G.helmet; g.beginPath(); g.arc(0, -6 * s, 37 * s, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.fillStyle = '#0c1210'; g.fillRect(-38 * s, -9 * s, 76 * s, 5 * s); g.strokeStyle = rgba(G.col, .6); g.lineWidth = 2 * s; g.beginPath(); g.arc(0, -6 * s, 37 * s, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.restore(); }
  // face
  if (!G.friend) {
    const fx = R.head[0] + Math.sin(R.ha + .9) * 12 * s * d, fy = R.head[1] - Math.cos(R.ha + .9) * 12 * s + 4 * s;
    g.save(); g.translate(fx, fy); g.rotate(R.ha * sd * .6);
    g.fillStyle = '#05070b'; g.beginPath(); g.ellipse(0, 2 * s, 21 * s * (.55 + .45 * ad), 25 * s, 0, 0, TAU); g.fill();
    const fg = h.glow ?? 1;
    if (fg > 0) {
      const F = FACES[G.face], sz = 40 * s * (G.faceScale || 1) * (h.faceK || 1);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = fg * .85; g.drawImage(F.glow, -sz * 1.25, -sz * 1.25, sz * 2.5, sz * 2.5);
      g.globalCompositeOperation = F.add ? 'lighter' : 'source-over';
      if (F.tint) { g.globalAlpha = fg * .9; g.drawImage(F.tint, -sz / 2 * ad, -sz / 2, sz * ad, sz); }
      g.globalAlpha = fg; g.drawImage(F.core, (-sz / 2 + 1) * ad, -sz / 2 + 1, (sz - 2) * ad, sz - 2);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (G.visor) { g.save(); g.rotate(-R.ha * sd * .6 + R.ha * sd); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(G.visor, .22 * fg); g.fillRect(-26 * s, -24 * s, 52 * s, 9 * s); g.fillStyle = rgba(G.visor, .7 * fg); g.fillRect(-26 * s, -21 * s, 52 * s, 2 * s); g.restore(); }
    g.restore();
  } else drawFriendHead(g, R, h, t, s, d, sd);
  g.restore();
  // scarf (friend) after head so it flows over the back
  if (G.scarf) drawScarf(g, R, h, t, s, d, OX, OY);
  // composite to the scene: the buffer is drawn at the hero's floor point
  c.save(); c.translate(h.x, h.y); if (h.rot) c.rotate(h.rot); c.globalAlpha = h.alpha ?? 1; if (h.filter) c.filter = h.filter;
  c.drawImage(B.c, -OX, -OY); c.restore();
  const o = {}; for (const k in R) if (Array.isArray(R[k])) o[k] = [h.x + R[k][0], h.y + R[k][1]];
  if (W) { o.muzzle = [h.x + W.along(W.w.muzzle)[0], h.y + W.along(W.w.muzzle)[1]]; o.wang = W.ang; }
  return o;
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function drawFriendHead(g, R, h, t, s, d, sd) {
  const G = GEAR.friend, H0 = R.head;
  g.save(); g.translate(H0[0], H0[1]); g.rotate(R.ha * sd);
  g.fillStyle = h.helmetCol || G.helmetY; g.beginPath(); g.arc(0, -6 * s, 34 * s, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-10 * s * d, -26 * s, 12 * s, 5 * s, -.4 * sd, 0, TAU); g.fill();
  g.fillStyle = '#6a4a10'; g.fillRect(-36 * s, -8 * s, 72 * s, 6 * s);
  // visor (dark glass) — the Argus eye lights up here
  const vx = 14 * s * d;
  g.fillStyle = '#0a0c12'; g.beginPath(); g.ellipse(vx, 6 * s, 20 * s * Math.max(.4, Math.abs(d)), 13 * s, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(160,200,255,.25)'; g.beginPath(); g.ellipse(vx - 6 * s * d, 1 * s, 8 * s, 3 * s, -.3, 0, TAU); g.fill();
  const ek = h.eye || 0;
  if (ek > 0) { argusEye(g, vx, 6 * s, 13 * s, ek, t); }
  g.restore();
}
function argusEye(g, x, y, r, k, t) {
  g.save(); g.globalCompositeOperation = 'lighter';
  glowDot(g, x, y, r * 6 * k, '#ff2a1e', .9 * k); glowDot(g, x, y, r * 2.2, '#ff5a3a', k);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 1.4);
  g.fillStyle = '#ff2a1e'; g.beginPath(); g.ellipse(x, y, r * 1.05, r * .72, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffe2c8'; g.beginPath(); g.ellipse(x, y, r * .62, r * .5, 0, 0, TAU); g.fill();
  g.fillStyle = '#1a0000'; const pw = r * (.16 + .06 * Math.sin(t * 2.1)); g.beginPath(); g.ellipse(x, y, pw, r * .48, 0, 0, TAU); g.fill();
  g.restore();
}
function drawScarf(g, R, h, t, s, d, OX, OY) {
  const n = [OX + R.neck[0], OY + R.neck[1]], wind = h.wind ?? .35, wet = h.wet ?? 1, col = GEAR.friend.scarf;
  g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(n[0], n[1] + 3 * s, 19 * s, 11 * s, 0, 0, TAU); g.fill();
  const pts = [], segs = 8;
  for (let i = 1; i <= segs; i++) {
    const u = i / segs, hang = u * 62 * s * (1 - wind * .6) * wet;
    pts.push([n[0] - d * (u * 30 * s + u * 60 * s * wind) + n1(t * 2.2 - i * .6) * 6 * s * u * (.4 + wind), n[1] + 4 * s + hang + n1(t * 2.9 - i * .8 + 30) * 6 * s * u * wind]);
  }
  g.beginPath(); g.moveTo(n[0] - 7 * s, n[1]);
  for (const p of pts) g.lineTo(p[0] - 7 * s, p[1]);
  for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + 7 * s, pts[i][1] + 2 * s);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(n[0] + 5 * s * d, n[1], 9 * s, 3 * s, 0, 0, TAU); g.fill();
  g.restore();
}

// ---------- motion helpers ----------
// smoothly blended pose track: keys [[t, poseObj]] with ease-in-out between, + breathing overlay
function poseTrack(t, keys, breath = 1, seed = 0) {
  const p = { ...poseKf(t, keys.map(k => [k[0], k[1], k[2] || 'io'])) };
  const b = Math.sin(t * 1.55 + seed) * breath, sway = n1(t * .35 + seed * 7) * breath;
  p.torso += b * .018 + sway * .015; p.head += -b * .02 + n1(t * .5 + seed * 3) * .025 * breath;
  p.ua1 += b * .025; p.ua2 += b * .02;
  return p;
}
// smoothed facing: keys [[t, dir]] → continuous, with a quick ease through 0 (a turn)
function faceTrack(t, keys, dur = .38) {
  let d = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [tk, v] = keys[i]; if (t >= tk) { const u = E.io(clamp((t - tk) / dur)); d = lerp(keys[i - 1][1], v, u); } }
  return d;
}
