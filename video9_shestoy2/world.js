// ===== «Шестой лишний. Часть 2» — the tower (cutaway): lift shaft, floors, night city; shared rig styles =====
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

Object.assign(POSE, {
  grip: { torso: .08, head: -.35, ua1: 2.9, fa1: 3.05, ua2: 2.55, fa2: 2.9, th1: .75, sh1: -.55, th2: -.35, sh2: -.3 },
  grip2: { torso: .2, head: -.15, ua1: 2.75, fa1: 2.95, ua2: 2.35, fa2: 2.75, th1: 1.0, sh1: -.85, th2: -.2, sh2: -.45 },
  type: { torso: .12, head: .3, ua1: .95, fa1: 1.55, ua2: .8, fa2: 1.45, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  palm: { torso: .1, head: -.1, ua1: 1.45, fa1: 1.5, ua2: -.2, fa2: -.1, th1: .9, sh1: -.4, th2: .2, sh2: -.1 },
  sitRoof: { torso: .35, head: .4, ua1: .6, fa1: 1.1, ua2: .5, fa2: 1.0, th1: 1.55, sh1: .6, th2: 1.35, sh2: .4 },
  edge: { torso: .3, head: .45, ua1: .45, fa1: .3, ua2: -.35, fa2: -.2, th1: .45, sh1: -.2, th2: -.15, sh2: -.08 },
});

// ---------------- tower geometry (world units, +y down) ----------------
const FH = 320;                       // floor-to-floor height
const FY = f => (100 - f) * FH;       // floor surface y of floor f (floor 100 at y = 0)
const SH = { x0: -170, x1: 170, railX: 122, ladX: 146 };   // shaft
const CAB = { w: 250, h: 290 };       // lift cabin; its bottom sits on y = cab
const PULLEY = { x: 0, y: -700, r: 92 };
const TOWER = { x0: -1500, x1: 1500 };
const floorAt = y => 100 - y / FH;

// ---------- night city behind the glass ----------
const SKY = (() => { const r = rng(31), a = []; for (let k = 0; k < 3; k++) { const L = []; let x = -1900;
  while (x < 3000) { const w = 90 + r() * 260, h = 260 + Math.pow(r(), 1.6) * (900 - k * 160); const win = []; const cols = Math.floor(w / 26), rows = Math.floor(h / 34);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (r() > .62) win.push([x + 10 + i * 26, j * 34 + 14, r() > .8 ? '#9fd0ff' : r() > .4 ? '#ffd28a' : '#ffefcf', r() * 9]);
    L.push({ x, w, h, win, spire: r() > .85, blink: r() * 6 }); x += w + r() * 30; }
  a.push(L); } return a; })();
function city(c, t, cam) {
  drawSky(c, '#020309', '#0a0f22', '#1d1830', .78);
  // the horizon sinks toward street level as the camera goes down the tower
  const hz = 1250 - cam.y * .042;
  const gl = c.createLinearGradient(0, hz - 520, 0, hz + 40); gl.addColorStop(0, 'rgba(255,140,80,0)'); gl.addColorStop(1, 'rgba(255,150,90,.22)'); c.fillStyle = gl; c.fillRect(0, hz - 520, W, 560);
  SKY.forEach((L, k) => {
    const p = .05 + k * .05, base = hz + 260 + k * 120, sx = -cam.x * p * .6 - 300 + k * 120;
    c.save(); c.translate(sx, 0);
    for (const b of L) { const top = base - b.h; c.fillStyle = ['#0a0c18', '#080a14', '#05060d'][k]; c.fillRect(b.x, top, b.w, 3000);
      if (b.spire) { c.fillRect(b.x + b.w / 2 - 4, top - 120, 8, 120); c.fillStyle = Math.sin(t * 3 + b.blink) > .6 ? '#ff3b30' : '#5a1512'; c.fillRect(b.x + b.w / 2 - 5, top - 128, 10, 10); }
      c.globalCompositeOperation = 'lighter';
      for (const [x, y, col, ph] of b.win) { c.globalAlpha = (.3 + .3 * k) * (.6 + .4 * Math.sin(t * .7 + ph)); c.fillStyle = col; c.fillRect(x, top + y, 12, 18); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    c.restore();
    c.save(); c.globalAlpha = .16; c.drawImage(tintPuff('#6b4f8f'), -200, base - 180, W + 400, 360); c.restore();
  });
}
// ---------- floors left and right of the shaft ----------
const FLOORS = {}; // per-floor props, generated on demand
function floorProps(f) {
  if (FLOORS[f]) return FLOORS[f]; const r = rng(500 + f), lit = r() > .35;
  const desks = []; for (let i = 0; i < 6; i++) desks.push([(r() > .5 ? 1 : -1) * (300 + r() * 1000), r() > .5 ? 'desk' : r() > .5 ? 'plant' : 'shelf']);
  return (FLOORS[f] = { lit, warm: r() > .4, desks, strip: r() });
}
function floors(c, cam, t, sh = SH0, land = {}) {
  const top = cam.y - (H / 2 + 300) / cam.z, bot = cam.y + (H / 2 + 400) / cam.z;
  const f0 = Math.ceil(floorAt(bot)) - 1, f1 = Math.floor(floorAt(top)) + 1;
  c.save(); camApply(c, cam, 1, sh);
  for (let f = Math.max(1, f0); f <= Math.min(101, f1); f++) {
    const y = FY(f), ceil = y - FH + 34, P = floorProps(f);
    for (const side of [-1, 1]) {
      const xa = side < 0 ? TOWER.x0 : SH.x1 + 20, xb = side < 0 ? SH.x0 - 20 : TOWER.x1;
      // glass tint + pillars + sill: the city stays visible through the panes
      c.fillStyle = 'rgba(14,22,44,.38)'; c.fillRect(xa, ceil, xb - xa, y - ceil);
      c.fillStyle = '#080b14'; for (let x = xa + (side < 0 ? 40 : 0); x < xb; x += 300) c.fillRect(x, ceil, 34, y - ceil);
      c.fillStyle = 'rgba(8,11,20,.92)'; c.fillRect(xa, y - 58, xb - xa, 58);
      // ceiling light strip
      if (P.lit) { const col = P.warm ? '#ffd8a0' : '#cfe6ff'; c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createLinearGradient(0, ceil, 0, ceil + 220); g.addColorStop(0, rgba(col, .22)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(xa, ceil, xb - xa, 220);
        c.fillStyle = rgba(col, .8); for (let x = xa + 120; x < xb - 60; x += 300) c.fillRect(x, ceil + 2, 120, 5); c.restore(); }
      // furniture silhouettes
      c.fillStyle = '#04060b';
      for (const [dx, kind] of P.desks) { if (Math.sign(dx) !== side) continue; const x = dx;
        if (kind === 'desk') { c.fillRect(x - 70, y - 92, 140, 10); c.fillRect(x - 64, y - 92, 8, 92); c.fillRect(x + 56, y - 92, 8, 92); c.fillRect(x - 20, y - 150, 50, 40); if (P.lit) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,180,255,.35)'; c.fillRect(x - 16, y - 146, 42, 30); c.restore(); c.fillStyle = '#04060b'; } }
        else if (kind === 'plant') { c.fillRect(x - 16, y - 50, 32, 50); c.beginPath(); c.ellipse(x, y - 90, 40, 52, 0, 0, TAU); c.fill(); }
        else { c.fillRect(x - 50, y - 200, 100, 200); } }
    }
    // slab (cut by the shaft)
    for (const [xa, xb] of [[TOWER.x0, SH.x0 - 20], [SH.x1 + 20, TOWER.x1]]) {
      c.fillStyle = '#141925'; c.fillRect(xa, y, xb - xa, 40); c.fillStyle = 'rgba(170,190,230,.28)'; c.fillRect(xa, y, xb - xa, 2.5);
      c.fillStyle = '#0b0e16'; c.fillRect(xa, y + 40, xb - xa, 8);
    }
    // landing glow strips at the two story floors
    if (land[f]) { c.save(); c.globalCompositeOperation = 'lighter'; const lc = land[f]; const g = c.createRadialGradient(0, y - 80, 0, 0, y - 80, 900); g.addColorStop(0, rgba(lc, .16)); g.addColorStop(1, rgba(lc, 0)); c.fillStyle = g; c.fillRect(-900, y - 900, 1800, 1000); c.restore(); }
  }
  c.restore();
}
// ---------- the shaft ----------
function shaftBack(c, cam, t, S, sh = SH0) {
  const top = cam.y - (H / 2 + 300) / cam.z, bot = cam.y + (H / 2 + 300) / cam.z;
  c.save(); camApply(c, cam, 1, sh);
  const g = c.createLinearGradient(SH.x0, 0, SH.x1, 0); g.addColorStop(0, '#07080c'); g.addColorStop(.5, '#10131b'); g.addColorStop(1, '#07080c');
  c.fillStyle = g; c.fillRect(SH.x0, Math.max(top, PULLEY.y - 260), SH.x1 - SH.x0, bot - Math.max(top, PULLEY.y - 260));
  // panel seams + floor numbers on the back wall
  const f0 = Math.ceil(floorAt(bot)) - 1, f1 = Math.floor(floorAt(top)) + 1;
  for (let f = Math.max(1, f0); f <= Math.min(100, f1); f++) { const y = FY(f);
    c.fillStyle = 'rgba(160,180,220,.07)'; c.fillRect(SH.x0, y, SH.x1 - SH.x0, 3); c.fillRect(SH.x0, y - FH / 2, SH.x1 - SH.x0, 1.5);
    c.font = '900 54px Unbounded'; c.textAlign = 'center'; c.textBaseline = 'middle'; const hl = S.hlFloor === f ? 1 : 0;
    c.fillStyle = hl ? rgba(COL.dv, .95) : 'rgba(200,215,240,.16)'; if (hl) { c.shadowColor = COL.dv; c.shadowBlur = 24; } c.fillText(String(f), -40, y - 170); c.shadowBlur = 0; }
  // walls of the shaft
  c.fillStyle = '#05060a'; c.fillRect(SH.x0 - 20, top, 20, bot - top); c.fillRect(SH.x1, top, 20, bot - top);
  c.fillStyle = 'rgba(150,170,210,.18)'; c.fillRect(SH.x0 - 2, top, 2, bot - top); c.fillRect(SH.x1, top, 2, bot - top);
  // guide rails with brackets
  for (const x of [-SH.railX, SH.railX]) { c.fillStyle = '#2a303c'; c.fillRect(x - 6, top, 12, bot - top); c.fillStyle = 'rgba(210,225,255,.35)'; c.fillRect(x - 6, top, 2, bot - top);
    c.fillStyle = '#1a1e27'; for (let y = Math.floor(top / 160) * 160; y < bot; y += 160) c.fillRect(Math.min(x, x + Math.sign(x) * 40) - (x > 0 ? 0 : 0), y, 40 * Math.sign(x) || 40, 14); }
  // ladder on the right wall
  c.strokeStyle = '#3a404c'; c.lineWidth = 5; c.beginPath(); c.moveTo(SH.ladX - 14, top); c.lineTo(SH.ladX - 14, bot); c.moveTo(SH.ladX + 14, top); c.lineTo(SH.ladX + 14, bot); c.stroke();
  c.lineWidth = 4; c.beginPath(); for (let y = Math.floor(top / 44) * 44; y < bot; y += 44) { c.moveTo(SH.ladX - 14, y); c.lineTo(SH.ladX + 14, y); } c.stroke();
  // machine room: pulley + brake clamp
  if (top < PULLEY.y + 200) {
    c.fillStyle = '#0b0d13'; c.fillRect(SH.x0 - 120, PULLEY.y - 230, SH.x1 - SH.x0 + 240, 40);
    c.save(); c.translate(PULLEY.x, PULLEY.y); c.rotate(S.pulleyA || 0);
    c.fillStyle = '#1c212c'; c.beginPath(); c.arc(0, 0, PULLEY.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(210,225,255,.4)'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = '#3a4150'; c.lineWidth = 10; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); c.stroke(); }
    c.fillStyle = '#2a303c'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.restore();
    // brake shoes (yellow) — open = disabled
    const op = S.brakeOpen ?? 1;
    for (const s of [-1, 1]) { c.save(); c.translate(PULLEY.x + s * (PULLEY.r + 22 + op * 26), PULLEY.y); c.fillStyle = '#d6a21e'; c.fillRect(-12, -46, 24, 92); c.fillStyle = '#1a1406'; for (let k = -40; k < 40; k += 16) c.fillRect(-12, k, 24, 6); c.restore(); }
  }
  c.restore();
}
function cables(c, cam, t, S, sh = SH0) {
  const cabTop = S.cab - CAB.h; c.save(); camApply(c, cam, 1, sh);
  for (const dx of [-22, 0, 22]) {
    c.strokeStyle = '#8a93a6'; c.lineWidth = 5; c.beginPath(); c.moveTo(dx * .5 + PULLEY.x - PULLEY.r * .0, PULLEY.y + 10); c.lineTo(dx, cabTop - 30); c.stroke();
    // running texture while the cable slides
    if (S.cableV) { c.strokeStyle = 'rgba(20,22,30,.8)'; c.lineWidth = 3; c.setLineDash([10, 22]); c.lineDashOffset = -S.cableRun; c.beginPath(); c.moveTo(dx * .5, PULLEY.y + 10); c.lineTo(dx, cabTop - 30); c.stroke(); c.setLineDash([]); }
  }
  // the fraying point: strands sticking out
  const fy = PULLEY.y + 230, fr = S.fray ?? 0;
  if (fr > 0 && fy < cabTop - 40) { c.strokeStyle = '#c8cfdc'; c.lineWidth = 2; for (let i = 0; i < 14 * fr; i++) { const a = h2(i, 3) * TAU, L = 14 + h2(i, 5) * 34 * fr; const x0 = (h2(i, 7) - .5) * 44;
    c.beginPath(); c.moveTo(x0, fy + (h2(i, 9) - .5) * 30); c.lineTo(x0 + Math.cos(a) * L + Math.sin(t * 9 + i) * 2, fy + Math.sin(a) * L * .6); c.stroke(); } }
  // cabin hanger
  c.fillStyle = '#1b1f29'; c.fillRect(-50, cabTop - 34, 100, 34); c.restore();
}
function cabin(c, cam, t, S, sh = SH0, inside) {
  const x0 = -CAB.w / 2, y1 = S.cab, y0 = y1 - CAB.h; c.save(); camApply(c, cam, 1, sh);
  // safety shoes on the rails (sparks come from here)
  c.fillStyle = '#d6a21e'; for (const s of [-1, 1]) c.fillRect(s * SH.railX - 12 + (s > 0 ? -6 : 6), y0 + 10, 24, 34);
  // interior: warm light
  c.fillStyle = '#120d0a'; c.fillRect(x0, y0, CAB.w, CAB.h);
  const ig = c.createLinearGradient(0, y0, 0, y1); ig.addColorStop(0, S.cabLight ? 'rgba(255,214,150,.55)' : 'rgba(255,214,150,.15)'); ig.addColorStop(1, 'rgba(120,70,30,.25)'); c.fillStyle = ig; c.fillRect(x0 + 10, y0 + 14, CAB.w - 20, CAB.h - 24);
  if (S.cabLight) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,236,200,.9)'; c.fillRect(x0 + 50, y0 + 16, CAB.w - 100, 5); c.restore(); }
  if (inside) { c.save(); c.beginPath(); c.rect(x0 + 10, y0 + 14, CAB.w - 20, CAB.h - 24); c.clip(); inside(c); c.restore(); }
  // doors (glass) — open: slide apart
  const op = S.doors ?? 0, dw = (CAB.w - 20) / 2;
  for (const s of [-1, 1]) { const dx = s < 0 ? x0 + 10 - op * dw : x0 + 10 + dw + op * dw;
    c.save(); c.beginPath(); c.rect(x0 + 10, y0 + 14, CAB.w - 20, CAB.h - 24); c.clip();
    c.fillStyle = 'rgba(170,200,240,.10)'; c.fillRect(dx, y0 + 14, dw, CAB.h - 24); c.strokeStyle = 'rgba(220,235,255,.35)'; c.lineWidth = 3; c.strokeRect(dx + 2, y0 + 16, dw - 4, CAB.h - 28);
    c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.moveTo(dx + 10, y0 + 30); c.lineTo(dx + 30, y0 + 30); c.lineTo(dx + 6, y0 + 140); c.lineTo(dx - 14 + 10, y0 + 140); c.fill(); c.restore(); }
  // frame
  c.strokeStyle = '#2b313d'; c.lineWidth = 14; c.strokeRect(x0 + 3, y0 + 3, CAB.w - 6, CAB.h - 6);
  c.strokeStyle = 'rgba(220,230,255,.45)'; c.lineWidth = 2; c.strokeRect(x0, y0, CAB.w, CAB.h);
  c.fillStyle = '#1b1f29'; c.fillRect(x0 - 8, y0 - 12, CAB.w + 16, 14); c.fillRect(x0 - 8, y1 - 4, CAB.w + 16, 16);
  // floor indicator above the doors
  c.fillStyle = '#05060a'; c.fillRect(-38, y0 + 18, 76, 30); c.fillStyle = S.indCol || '#ff5a3c'; c.font = '900 22px Unbounded'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.max(1, Math.round(floorAt(y1)))), 0, y0 + 34);
  c.restore();
}
function stoppers(c, cam, k, t, sh = SH0) { // purple pistons out of the shaft walls at floor 40
  if (k <= 0) return; const y = FY(40) + 6; c.save(); camApply(c, cam, 1, sh);
  for (const s of [-1, 1]) { const xw = s < 0 ? SH.x0 : SH.x1, len = 92 * k;
    c.fillStyle = '#16101f'; c.fillRect(s < 0 ? xw - 24 : xw, y - 8, 24, 70);
    c.fillStyle = '#2a1d3d'; c.fillRect(s < 0 ? xw : xw - len, y, len, 44); c.fillStyle = COL.dv; c.shadowColor = COL.dv; c.shadowBlur = 30;
    c.fillRect(s < 0 ? xw + len - 10 : xw - len, y - 4, 10, 52); c.shadowBlur = 0; c.fillStyle = 'rgba(230,210,255,.6)'; c.fillRect(s < 0 ? xw : xw - len, y, len, 3); }
  glowDot(c, 0, y + 20, 260 * k, COL.dv, .35 * k); c.restore();
}
// sparks: emitted at a point that moves with the cabin, fly up relative to it (the cabin falls past them)
function sparks(c, cam, t, S, pts, rate, sh = SH0) {
  if (rate <= 0) return; c.save(); camApply(c, cam, 1, sh); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const fr = Math.floor(t * 60);
  for (let k = 0; k < 30; k++) { const born = fr - k, age = (t * 60 - born) / 60; if (age > .5) break;
    pts.forEach(([px, py], j) => { for (let i = 0; i < Math.round(3 * rate); i++) { const r1 = h2(born * 7 + i, j + 1), r2 = h2(born * 3 + i, j + 7);
      const vx = (r1 - .5) * 900, vy = -(500 + r2 * 900) * (S.fall ?? 1) + 300, x = px + vx * age, y = S.cab - CAB.h + py + vy * age + 1400 * age * age;
      const a = (1 - age / .5); c.strokeStyle = `rgba(255,${190 + r1 * 60},${90 + r2 * 80},${a})`; c.lineWidth = 3 * a + 1;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - vx * .02, y - (vy + 2800 * age) * .02); c.stroke(); } }); }
  for (const [px, py] of pts) glowDot(c, px, S.cab - CAB.h + py, 120, '#ffb347', .6 * Math.min(1, rate));
  c.restore();
}
function speedLines(c, cam, t, k) {
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const x = h2(i, 1) * W, L = 200 + h2(i, 2) * 600, y = ((h2(i, 3) * H * 2 - t * 4200 * (0.6 + h2(i, 4))) % (H * 2) + H * 2) % (H * 2) - L;
    c.fillStyle = `rgba(200,220,255,${.07 * k * (.5 + h2(i, 5))})`; c.fillRect(x, y, 2 + h2(i, 6) * 3, L); }
  c.restore();
}
function dust(c, cam, t, k = 1) {
  c.save(); camApply(c, cam, 1.3); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const x = (h2(i, 1) - .5) * 1600, y = cam.y * 1.3 + (h2(i, 2) - .5) * 2600 + Math.sin(t * .3 + i) * 40; glowDot(c, x + Math.sin(t * .2 + i) * 30, y, 10 + h2(i, 3) * 26, h2(i, 4) > .5 ? '#ffd8a8' : '#b9a0ff', .12 * k); }
  c.restore();
}
// ---------- the void (hook): Dark Vision in the dark, code glyphs drifting ----------
function voidBack(c, t, k = 1) {
  c.fillStyle = '#030206'; c.fillRect(0, 0, W, H);
  glowDot(c, W / 2, H * .44, 900, '#3b1a66', .55 * k); glowDot(c, W / 2, H * .6, 600, COL.dv, .18 * k);
  c.save(); c.font = '700 30px Montserrat'; c.textAlign = 'center';
  const G = ['{', '}', '<>', '01', '=>', ';', '//', '[]', 'fn', '0x'];
  for (let i = 0; i < 60; i++) { const z = .4 + h2(i, 1) * 1.4, x = W / 2 + (h2(i, 2) - .5) * 1400 * z, y = ((h2(i, 3) * H + t * 40 * z) % (H + 200)) - 100;
    c.globalAlpha = .12 * k * z; c.fillStyle = h2(i, 4) > .7 ? '#ffd98a' : '#c9a6ff'; c.font = `700 ${Math.round(22 * z)}px Montserrat`; c.fillText(G[i % G.length], x, y); }
  c.restore(); c.globalAlpha = 1;
}
const _pc = {};
function tintPuff(col) { if (_pc[col]) return _pc[col]; const cc = mkCanvas(256, 256), g = cc.getContext('2d'); g.drawImage(TEX.puff, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 256, 256); return (_pc[col] = cc); }
