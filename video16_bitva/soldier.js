// ===== №16: armored war rig (side view silhouettes with rim light, armor, weapons, battle damage) =====
// Pose angles in radians. Limbs: 0 = pointing down, + = toward facing direction.
// Legs: th = thigh angle, kn = knee bend (>= 0, shin swings back -> knee always points forward).
// Arms: ua = upper arm angle, el = elbow bend (>= 0, forearm swings forward/up).
'use strict';
const SD = { torso: 106, neck: 12, head: 31, ua: 56, fa: 52, th: 70, sh: 68, ft: 14 };
const PZ = {
  stand: { torso: .02, head: 0, ua1: .12, el1: .15, ua2: -.1, el2: .12, th1: .1, kn1: .05, th2: -.08, kn2: .03 },
  ready: { torso: .12, head: -.05, ua1: .5, el1: 1.1, ua2: .3, el2: 1.2, th1: .35, kn1: .4, th2: -.2, kn2: .25 },
  aim: { torso: .1, head: .12, ua1: 1.2, el1: .3, ua2: 1.35, el2: .2, th1: .4, kn1: .45, th2: -.25, kn2: .2 },
  kneelAim: { torso: .2, head: .1, ua1: 1.2, el1: .3, ua2: 1.35, el2: .2, th1: 1.5, kn1: 1.55, th2: .2, kn2: 2.5 },
  crouch: { torso: .45, head: -.2, ua1: .6, el1: 1.0, ua2: .4, el2: 1.1, th1: 1.3, kn1: 2.2, th2: .5, kn2: 1.8 },
  point: { torso: .04, head: .05, ua1: 1.6, el1: .1, ua2: -.1, el2: .2, th1: .2, kn1: .08, th2: -.15, kn2: .05 },
  radio: { torso: .02, head: .15, ua1: .55, el1: 2.4, ua2: -.05, el2: .25, th1: .15, kn1: .05, th2: -.12, kn2: .04 },
  armUp: { torso: -.05, head: -.2, ua1: 2.6, el1: .3, ua2: -.1, el2: .2, th1: .2, kn1: .1, th2: -.15, kn2: .05 },
  throw0: { torso: -.15, head: -.1, ua1: -.9, el1: 1.2, ua2: .9, el2: .5, th1: .45, kn1: .35, th2: -.35, kn2: .1 },
  throw1: { torso: .35, head: .1, ua1: 1.9, el1: .1, ua2: -.4, el2: .4, th1: .55, kn1: .5, th2: -.45, kn2: .3 },
  brace: { torso: .3, head: -.1, ua1: 1.4, el1: .3, ua2: 1.3, el2: .4, th1: .7, kn1: .9, th2: -.5, kn2: .15 },
  power: { torso: -.12, head: -.3, ua1: .75, el1: .3, ua2: .6, el2: .35, th1: .4, kn1: .4, th2: -.35, kn2: .2 },
  release: { torso: .4, head: .1, ua1: 1.6, el1: 0, ua2: 1.5, el2: .05, th1: .8, kn1: .9, th2: -.6, kn2: .1 },
  huddle: { torso: .32, head: .25, ua1: .9, el1: .9, ua2: .6, el2: .7, th1: .35, kn1: .35, th2: -.2, kn2: .2 },
  look: { torso: -.02, head: -.25, ua1: .2, el1: .4, ua2: -.1, el2: .3, th1: .15, kn1: .05, th2: -.12, kn2: .04 },
  carry: { torso: .38, head: -.05, ua1: -.35, el1: 2.0, ua2: -.25, el2: 2.1, th1: .4, kn1: .4, th2: -.25, kn2: .2 },
  sitHurt: { torso: -.15, head: .3, ua1: .4, el1: 1.3, ua2: .2, el2: 1.1, th1: 1.5, kn1: 1.6, th2: 1.3, kn2: 1.2 },
  cower: { torso: .55, head: .5, ua1: 2.1, el1: 2.3, ua2: 1.9, el2: 2.2, th1: 1.4, kn1: 2.4, th2: .9, kn2: 2.3 },
  salute: { torso: 0, head: -.05, ua1: 1.0, el1: 2.6, ua2: -.05, el2: .2, th1: .1, kn1: .05, th2: -.08, kn2: .03 },
  fistUp: { torso: -.05, head: -.25, ua1: 2.9, el1: .4, ua2: .3, el2: 1.2, th1: .2, kn1: .1, th2: -.15, kn2: .05 },
  stagger: { torso: -.3, head: -.4, ua1: 1.2, el1: .6, ua2: -.6, el2: .8, th1: -.2, kn1: .3, th2: .4, kn2: .5 },
  lie: { torso: -1.45, head: .2, ua1: -1.2, el1: .4, ua2: -1.4, el2: .3, th1: -1.4, kn1: .1, th2: -1.5, kn2: .2 },
};
const sLerp = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k] ?? a[k], t); return o; };
function sKf(t, keys) { // [[t, pose, ease]]
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, p0, e] = keys[i], [t1, p1] = keys[i + 1]; if (t <= t1) return sLerp(p0, p1, E[e || 'io'](inv(t0, t1, t))); }
  return keys[keys.length - 1][1];
}
// ---- run & walk cycles: periodic Catmull-Rom through 8 keys per leg (contact, down, push, trail, pass, pass2, drive, reach) ----
function cyc(keys, q) { const n = keys.length, x = ((q % 1) + 1) % 1 * n, i = Math.floor(x), t = x - i;
  const p0 = keys[(i - 1 + n) % n], p1 = keys[i], p2 = keys[(i + 1) % n], p3 = keys[(i + 2) % n];
  return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t); }
const D2R = Math.PI / 180;
const GAIT = {
  run: { th: [30, 14, -26, -40, -22, 22, 58, 46], kn: [10, 56, 6, 80, 118, 112, 72, 26], lean: 14, arm: 52, el: 92, flight: 9 },
  jog: { th: [26, 12, -20, -32, -16, 18, 44, 36], kn: [8, 40, 6, 58, 90, 86, 54, 18], lean: 9, arm: 40, el: 80, flight: 5 },
  walk: { th: [24, 14, 0, -16, -22, -6, 14, 26], kn: [2, 14, 6, 6, 30, 58, 34, 4], lean: 4, arm: 22, el: 25, flight: -1 },
};
const GROOT = {};
function legRel(g, q) { // ankle position relative to hip (s=1, facing +x)
  const th = cyc(g.th, q) * D2R, kn = cyc(g.kn, q) * D2R, sh = th - kn;
  return [Math.sin(th) * SD.th + Math.sin(sh) * SD.sh, Math.cos(th) * SD.th + Math.cos(sh) * SD.sh];
}
for (const name in GAIT) { // precompute hip height + ground travel so the stance foot never skates
  const g = GAIT[name], NS = 400, hipY = [], gx = []; let x = 0;
  const stanceY = q => Math.max(legRel(g, q)[1], legRel(g, q + .5)[1]);
  const yA = stanceY(.25), yB = stanceY(0);
  let vFl = 0;
  for (let i = 0; i <= NS; i++) {
    const p = i / NS, h = p % .5, stR = (p % 1) < .5;
    let y;
    if (g.flight < 0 || h <= .25) y = stanceY(p);
    else { const u = (h - .25) / .25; y = lerp(yA, yB, u) + g.flight * 4 * u * (1 - u); }
    hipY.push(y);
    if (i > 0) { const pp = (i - 1) / NS, hp = pp % .5;
      if (g.flight < 0 || hp < .25) { const lo = q => legRel(g, q)[1] >= legRel(g, q + .5)[1] ? legRel(g, q)[0] : legRel(g, q + .5)[0];
        const st = legRel(g, pp)[1] >= legRel(g, pp + .5)[1] ? 0 : .5; const a0 = legRel(g, pp + st)[0], a1 = legRel(g, p + st)[0]; x += -(a1 - a0); vFl = -(a1 - a0) * NS; }
      else x += vFl / NS; }
    gx.push(x);
  }
  GROOT[name] = { hipY, gx, NS, stride: x };
}
function gaitRoot(name, p) { const R = GROOT[name], f = ((p % 1) + 1) % 1 * R.NS, i = Math.floor(f), t = f - i;
  return { y: lerp(R.hipY[i], R.hipY[i + 1], t), gx: Math.floor(p) * R.stride + lerp(R.gx[i], R.gx[i + 1], t) }; }
function gaitPose(name, p, extra = {}) { // returns pose + rootY (hip above ground) + gx (ground travel at s=1)
  const g = GAIT[name], r = gaitRoot(name, p);
  const q = 2 * Math.PI * p, lean = (g.lean + 3 * Math.sin(q * 2 + .6)) * D2R;
  const U = a => (4 - g.arm * Math.cos(a)) * D2R, F = a => (g.el + 14 * Math.sin(a)) * D2R;
  return { pose: { torso: lean, head: -lean * .6 + .03 * Math.sin(q * 2 - .4), ua1: U(q + Math.PI), el1: F(q + Math.PI), ua2: U(q), el2: F(q),
    th1: cyc(g.th, p) * D2R, kn1: cyc(g.kn, p) * D2R, th2: cyc(g.th, p + .5) * D2R, kn2: cyc(g.kn, p + .5) * D2R, ...extra }, rootY: r.y, gx: r.gx, bob: r.y };
}
// ---- rig ----
function sRig(f) {
  const s = f.s, d = f.dir, p = f.pose;
  const v = (a, L) => [Math.sin(a) * L * s * d, Math.cos(a) * L * s];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const hip = [0, 0];
  const neck = [Math.sin(p.torso) * SD.torso * s * d, -Math.cos(p.torso) * SD.torso * s];
  const ha = p.torso + p.head;
  const head = [neck[0] + Math.sin(ha) * (SD.neck + SD.head) * s * d, neck[1] - Math.cos(ha) * (SD.neck + SD.head) * s];
  const sh = [lerp(hip[0], neck[0], .88), lerp(hip[1], neck[1], .88)];
  let { ua1, el1, ua2, el2 } = p; let fa1 = ua1 + el1, fa2 = ua2 + el2;
  const solve = (T, bend) => { // T relative to hip
    const dx = T[0] - sh[0], dy = T[1] - sh[1], a = SD.ua * s, b = SD.fa * s;
    const D = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, (a + b) * .999);
    const ang = Math.atan2(dx * d, dy), al = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1));
    const ua = ang + bend * al, ex = sh[0] + Math.sin(ua) * a * d, ey = sh[1] + Math.cos(ua) * a;
    return [ua, Math.atan2((T[0] - ex) * d, T[1] - ey)];
  };
  if (f.ik) { if (f.ik.h1) [ua1, fa1] = solve(f.ik.h1, f.ik.b1 ?? -1); if (f.ik.h2) [ua2, fa2] = solve(f.ik.h2, f.ik.b2 ?? -1); }
  const el1p = add(sh, v(ua1, SD.ua)), ha1 = add(el1p, v(fa1, SD.fa));
  const el2p = add(sh, v(ua2, SD.ua)), ha2 = add(el2p, v(fa2, SD.fa));
  const kn1 = add(hip, v(p.th1, SD.th)), an1 = add(kn1, v(p.th1 - p.kn1, SD.sh));
  const kn2 = add(hip, v(p.th2, SD.th)), an2 = add(kn2, v(p.th2 - p.kn2, SD.sh));
  return { hip, neck, head, sh, el1: el1p, ha1, el2: el2p, ha2, kn1, an1, kn2, an2, ha, fa1, fa2, ua1, ua2, sa1: p.th1 - p.kn1, sa2: p.th2 - p.kn2 };
}
// ---- drawing helpers ----
function cap(c, A, B, r1, r2) { capsule(c, A[0], A[1], r1, B[0], B[1], r2); }
function polyAt(c, o, a, pts, s, d) { // pts in local (x along facing, y down), rotated by a around o
  const cs = Math.cos(a), sn = Math.sin(a); c.beginPath();
  pts.forEach(([x, y], i) => { const X = x * s * d, Y = y * s; const px = o[0] + X * cs - Y * sn * d, py = o[1] + X * sn * d + Y * cs; i ? c.lineTo(px, py) : c.moveTo(px, py); });
  c.closePath();
}
const ARM = { dark: '#0b0c10', back: '#06070a', plate: '#262a32', plate2: '#353a44', edge: '#5d6676', soot: 'rgba(0,0,0,.35)' };
// style: { col (accent), rim, rimW, light:[x,y], face, faceGlow, helmet:'grok'|'gpt'|'hood'|'cap'|'med'|'none', pack, weapon, dmg (0..1), scar, bandana, civ, mech, argus }
function drawSoldier(c, f, t) {
  const st = f.style, s = f.s, d = f.dir;
  const R = sRig(f);
  c.save(); c.translate(f.x, f.y); if (f.rot) c.rotate(f.rot);
  const L = st.light || [.7, -.7], rw = (st.rimW ?? 3.4) * s;
  const body = st.body || ARM.dark, backC = st.back || ARM.back;
  const T = st.thin ? .82 : st.mech ? 1.35 : 1;
  const sil = (col, colB, o) => { // full silhouette (used for rim + base)
    c.save(); c.translate(o[0], o[1]);
    c.fillStyle = colB;
    c.beginPath(); cap(c, R.sh, R.el2, 11 * s * T, 9.5 * s * T); cap(c, R.el2, R.ha2, 9.5 * s * T, 8.5 * s * T); c.fill();
    c.beginPath(); c.arc(R.ha2[0], R.ha2[1], 9 * s * T, 0, TAU); c.fill();
    c.beginPath(); cap(c, R.hip, R.kn2, 14.5 * s * T, 12 * s * T); cap(c, R.kn2, R.an2, 12 * s * T, 9 * s * T); c.fill();
    bootS(c, R.an2, R.sa2, s * T, d);
    c.fillStyle = col;
    if (st.pack) packS(c, R, f, st, t);
    c.beginPath(); cap(c, R.hip, R.neck, 23 * s * T, 26 * s * T); c.fill();
    if (!st.civ) vestS(c, R, f, T);
    c.beginPath(); cap(c, R.hip, R.kn1, 15 * s * T, 12.5 * s * T); cap(c, R.kn1, R.an1, 12.5 * s * T, 9.5 * s * T); c.fill();
    bootS(c, R.an1, R.sa1, s * T, d);
    headS(c, R, f, st, t);
    c.beginPath(); cap(c, R.sh, R.el1, 12 * s * T, 10 * s * T); cap(c, R.el1, R.ha1, 10 * s * T, 9 * s * T); c.fill();
    c.beginPath(); c.arc(R.ha1[0], R.ha1[1], 10 * s * T, 0, TAU); c.fill();
    if (!st.civ) { // shoulder pauldron silhouette
      polyAt(c, R.sh, R.ua1 * d * 0, [[-20, -14], [16, -16], [24, 4], [14, 26], [-16, 24], [-24, 4]].map(([x, y]) => [x * T, y * T]), s, d); c.fill(); }
    c.restore();
  };
  if (st.rim) sil(st.rim, st.rim, [L[0] * rw, L[1] * rw]);
  sil(body, backC, [0, 0]);
  if (!st.civ) armorDetail(c, R, f, st, t, T);
  else civDetail(c, R, f, st, t);
  faceS(c, R, f, st, t);
  if (st.weapon) weaponS(c, R, f, st, t);
  if (st.dmg) damageS(c, R, f, st, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function bootS(c, an, a, s, d) {
  c.save(); c.translate(an[0], an[1]); c.rotate(-a * d * .35);
  c.beginPath(); rrect(c, d > 0 ? -12 * s : -26 * s, -9 * s, 38 * s, 20 * s, 6 * s); c.fill();
  c.restore();
}
function vestS(c, R, f, T) { // plate carrier bulk
  const s = f.s, d = f.dir, a = f.pose.torso;
  const m = [lerp(R.hip[0], R.neck[0], .58), lerp(R.hip[1], R.neck[1], .58)];
  polyAt(c, m, a, [[-30, -46], [26, -48], [34, -20], [34, 30], [24, 46], [-28, 44], [-33, 10]].map(([x, y]) => [x * T, y * T]), s, d); c.fill();
}
function packS(c, R, f, st, t) {
  const s = f.s, d = f.dir, a = f.pose.torso, m = [lerp(R.hip[0], R.neck[0], .6), lerp(R.hip[1], R.neck[1], .6)];
  const big = st.pack === 'emp' ? 1.25 : st.pack === 'cloak' ? 0 : 1;
  if (st.pack === 'cloak') { // Gemini: scout cloak flowing behind
    const fl = Math.sin(t * 3.1) * 8 * s, sw = (f.sway || 0) * 40 * s;
    c.beginPath(); c.moveTo(R.neck[0] - 10 * s * d, R.neck[1]); c.quadraticCurveTo(R.hip[0] - 50 * s * d - sw * d, R.hip[1], R.hip[0] - 70 * s * d - sw * d + fl, R.hip[1] + 70 * s);
    c.lineTo(R.hip[0] - 20 * s * d, R.hip[1] + 60 * s); c.lineTo(R.hip[0], R.hip[1]); c.fill(); return; }
  polyAt(c, m, a, [[-30, -40], [-62 * big, -44], [-70 * big, 34], [-34, 40]], s, d); c.fill();
}
function headS(c, R, f, st, t) {
  const s = f.s, d = f.dir, h = R.head, T = st.mech ? 1.15 : 1;
  c.beginPath(); c.arc(h[0], h[1], 33 * s * T, 0, TAU); c.fill();
  const kind = st.helmet || 'gpt';
  c.save(); c.translate(h[0], h[1]); c.rotate(R.ha * d); c.scale(d, 1);
  if (kind === 'hood') { c.beginPath(); c.moveTo(-34 * s, -4 * s); c.quadraticCurveTo(-30 * s, -50 * s, 8 * s, -40 * s); c.lineTo(14 * s, -20 * s); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-30 * s, 10 * s); c.quadraticCurveTo(-52 * s, 34 * s, -40 * s, 56 * s); c.lineTo(-10 * s, 30 * s); c.fill(); }
  else if (kind === 'cap') { c.beginPath(); rrect(c, -30 * s, -40 * s, 56 * s, 22 * s, 9 * s); c.fill(); c.beginPath(); rrect(c, 10 * s, -24 * s, 34 * s, 8 * s, 4 * s); c.fill(); }
  else if (kind !== 'none') { // combat helmet dome + brim
    c.beginPath(); c.ellipse(-2 * s, -8 * s, 38 * s * T, 33 * s * T, 0, Math.PI, TAU); c.lineTo(36 * s * T, 0); c.lineTo(-40 * s * T, 6 * s); c.closePath(); c.fill();
    if (st.mech) { c.beginPath(); c.moveTo(-10 * s, -38 * s); c.lineTo(-2 * s, -58 * s); c.lineTo(8 * s, -38 * s); c.fill(); }
  }
  if (kind === 'gpt' || kind === 'med') { c.beginPath(); rrect(c, -20 * s, -50 * s, 4 * s, 22 * s, 2 * s); c.fill(); } // antenna
  c.restore();
}
function armorDetail(c, R, f, st, t, T) {
  const s = f.s, d = f.dir, a = f.pose.torso, col = st.col || '#ffffff', L = st.light || [.7, -.7];
  const lit = (col0, k = 1) => { const g = c.createLinearGradient(-L[0] * 40, -L[1] * 40, L[0] * 40, L[1] * 40); return col0; };
  const plate = (o, ang, pts, fill = ARM.plate, edge = true) => {
    polyAt(c, o, ang, pts, s * T, d); c.fillStyle = fill; c.fill();
    if (edge) { c.strokeStyle = rgba(st.rim || col, .55); c.lineWidth = 1.6 * s; c.stroke(); }
  };
  const mid = (A, B, k = .5) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
  const ang = (A, B) => Math.atan2(B[0] - A[0], B[1] - A[1]) * -1; // rotation so local +y follows A->B
  const along = (A, B) => -Math.atan2((B[0] - A[0]), (B[1] - A[1])) * d;
  // far leg: shin guard (dark)
  plate(mid(R.kn2, R.an2, .45), along(R.kn2, R.an2), [[6, -26], [15, -22], [14, 26], [4, 30]], '#14161b', false);
  // torso armor: chest plate, abdomen segments, pouches, accent strip
  const m = mid(R.hip, R.neck, .6);
  plate(m, a, [[-24, -40], [22, -42], [30, -18], [30, 14], [-26, 12], [-28, -16]], ARM.plate2);
  plate(m, a, [[-22, 18], [28, 18], [27, 30], [-22, 30]], ARM.plate);
  plate(m, a, [[-20, 34], [24, 34], [22, 44], [-20, 44]], ARM.plate);
  for (let i = 0; i < 3; i++) plate(m, a, [[30, -6 + i * 15], [40, -4 + i * 15], [40, 8 + i * 15], [30, 10 + i * 15]], '#1b1e24');
  polyAt(c, m, a, [[-18, -30], [16, -31], [16, -27], [-18, -26]], s * T, d); c.fillStyle = col; c.globalAlpha = .9; c.fill();
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35; c.lineWidth = 6 * s; c.strokeStyle = col; c.stroke(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  // grenades on the belt
  if (st.nades !== false) for (let i = 0; i < 2; i++) { const g = [R.hip[0] + (8 + i * 13) * s * d, R.hip[1] - 4 * s]; c.fillStyle = '#2f3a2c'; c.beginPath(); c.arc(g[0], g[1], 6.5 * s, 0, TAU); c.fill(); c.fillStyle = '#8a8f80'; c.fillRect(g[0] - 2 * s, g[1] - 10 * s, 4 * s, 4 * s); }
  // near leg: thigh pouch, knee pad, shin guard
  plate(mid(R.hip, R.kn1, .5), along(R.hip, R.kn1), [[4, -16], [18, -14], [18, 12], [4, 14]], '#1b1e24');
  plate(R.kn1, along(R.kn1, R.an1), [[2, -14], [16, -10], [18, 8], [6, 14], [-4, 6]], ARM.plate2);
  plate(mid(R.kn1, R.an1, .52), along(R.kn1, R.an1), [[5, -24], [14, -20], [13, 24], [3, 28]], ARM.plate);
  polyAt(c, mid(R.kn1, R.an1, .52), along(R.kn1, R.an1), [[8, -16], [11, -15], [11, 10], [8, 11]], s * T, d); c.fillStyle = rgba(col, .85); c.fill();
  // near arm: pauldron + gauntlet
  plate(R.sh, 0, [[-18, -12], [15, -14], [22, 4], [12, 22], [-14, 20], [-21, 3]], ARM.plate2);
  polyAt(c, R.sh, 0, [[-14, 8], [16, 8], [14, 12], [-13, 12]], s * T, d); c.fillStyle = rgba(col, .8); c.fill();
  plate(mid(R.el1, R.ha1, .5), along(R.el1, R.ha1), [[-9, -16], [10, -16], [9, 16], [-8, 16]], ARM.plate);
  // soot / weathering wash over the whole figure
}
function civDetail(c, R, f, st, t) { // civilians: hoodie/jacket colour patches, no armor
  const s = f.s, d = f.dir, a = f.pose.torso;
  c.fillStyle = st.jacket || '#3a3f4a'; c.globalAlpha = .9;
  c.beginPath(); cap(c, R.hip, R.neck, 21 * s, 23 * s); c.fill();
  c.beginPath(); cap(c, R.sh, R.el1, 9.5 * s, 8.5 * s); cap(c, R.el1, R.ha1, 8.5 * s, 7.5 * s); c.fill();
  c.globalAlpha = 1;
  if (st.hair) { c.fillStyle = st.hair; c.beginPath(); c.arc(R.head[0] - 5 * s * d, R.head[1] - 4 * s, 26 * s, Math.PI * 1.0, Math.PI * 2.0); c.closePath(); c.fill(); c.beginPath(); c.ellipse(R.head[0] - 16 * s * d, R.head[1] + 2 * s, 12 * s, 18 * s, 0, 0, TAU); c.fill(); }
  // face skin hint (lit side)
  c.fillStyle = st.skin || '#c99a7a'; c.globalAlpha = .85; c.beginPath(); c.ellipse(R.head[0] + 12 * s * d, R.head[1] + 4 * s, 14 * s, 22 * s, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(R.head[0] + 18 * s * d, R.head[1] - 2 * s, 2.6 * s, 0, TAU); c.fill();
}
function faceS(c, R, f, st, t) {
  if (st.civ) return;
  const s = f.s, d = f.dir, h = R.head;
  const fx = h[0] + Math.sin(R.ha + 1.0) * 11 * s * d, fy = h[1] - Math.cos(R.ha + 1.0) * 11 * s + 5 * s;
  c.save(); c.translate(fx, fy); c.rotate(R.ha * d * .6);
  // visor opening
  c.fillStyle = '#040508'; c.beginPath(); c.ellipse(0, 2 * s, 22 * s, 24 * s, 0, 0, TAU); c.fill();
  c.strokeStyle = rgba(st.col || '#fff', .5); c.lineWidth = 2 * s; c.stroke();
  const fg = st.faceGlow ?? 1, flick = st.dmg ? (.85 + .15 * n1(t * 13 + (st.seed || 0))) * (h2(Math.floor(t * 20), (st.seed || 0)) > .985 ? .3 : 1) : 1;
  if (st.face === 'argus') eyeFace(c, s, t, fg);
  else if (st.face && fg > 0) {
    const F = FACES[st.face], sz = 38 * s * (st.faceScale || 1);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = fg * .8 * flick; c.drawImage(F.glow, -sz * 1.25, -sz * 1.25, sz * 2.5, sz * 2.5);
    c.globalCompositeOperation = F.add ? 'lighter' : 'source-over';
    if (F.tint) { c.globalAlpha = fg * .9 * flick; c.drawImage(F.tint, -sz / 2, -sz / 2, sz, sz); }
    c.globalAlpha = fg * flick; c.drawImage(F.core, -sz / 2 + 1, -sz / 2 + 1, sz - 2, sz - 2);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
  if (st.scar) { // Grok: red scar across the visor, burnt edges
    c.save(); c.rotate(-.75); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(-30 * s, 0, 30 * s, 0); g.addColorStop(0, 'rgba(255,40,20,0)'); g.addColorStop(.2, 'rgba(255,50,30,.9)'); g.addColorStop(.8, 'rgba(255,50,30,.9)'); g.addColorStop(1, 'rgba(255,40,20,0)');
    c.fillStyle = g; c.fillRect(-30 * s, -2.6 * s, 60 * s, 5.2 * s);
    c.globalAlpha = .35; c.fillRect(-30 * s, -7 * s, 60 * s, 14 * s); c.restore();
    c.strokeStyle = '#1a0606'; c.lineWidth = 1.2 * s; for (let i = -3; i <= 3; i++) { c.beginPath(); const x = i * 7 * s * .7, y = -i * 7 * s * .7; c.moveTo(x - 3 * s, y - 3 * s); c.lineTo(x + 3 * s, y + 3 * s); c.stroke(); }
  }
  c.restore();
  if (st.bandana) bandanaS(c, R, f, st, t);
}
function eyeFace(c, s, t, k) { // Argus: red slit eye
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 40 * s); g.addColorStop(0, `rgba(255,60,30,${.9 * k})`); g.addColorStop(.4, `rgba(255,20,10,${.4 * k})`); g.addColorStop(1, 'rgba(255,0,0,0)');
  c.fillStyle = g; c.fillRect(-40 * s, -40 * s, 80 * s, 80 * s);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = `rgba(255,${60 + 40 * Math.sin(t * 3)},40,${k})`; c.beginPath(); c.ellipse(0, 0, 17 * s, 9 * s, 0, 0, TAU); c.fill();
  c.fillStyle = '#100000'; c.beginPath(); c.ellipse(0, 0, 2.6 * s, 8 * s, 0, 0, TAU); c.fill();
  c.restore();
}
function bandanaS(c, R, f, st, t) { // red, burnt, ash-covered band around the helmet with two fluttering tails
  const s = f.s, d = f.dir, h = R.head, a = R.ha * d;
  c.save(); c.translate(h[0], h[1]); c.rotate(a); c.scale(d, 1);
  c.translate(0, -14 * s); c.fillStyle = '#9e1a14'; c.beginPath(); c.moveTo(-38 * s, -14 * s); c.quadraticCurveTo(0, -26 * s, 36 * s, -16 * s); c.lineTo(37 * s, -6 * s); c.quadraticCurveTo(0, -15 * s, -38 * s, -3 * s); c.closePath(); c.fill();
  const wind = f.wind ?? 1;
  for (let k = 0; k < 2; k++) {
    c.beginPath(); const pts = [];
    for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push([-38 * s - u * (62 + k * 12) * s * wind, -8 * s + u * (20 + k * 10) * s + n1(t * 5.5 - i * .8 + k * 9) * 12 * s * u]); }
    c.moveTo(pts[0][0], pts[0][1] - 6 * s); for (const p of pts) c.lineTo(p[0], p[1] - (6 - 3 * (p === pts[7])) * s);
    for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0] + (i % 2 ? 2 : -2) * s, pts[i][1] + 5 * s);
    c.closePath(); c.fillStyle = k ? '#7a1410' : '#a81d16'; c.fill();
  }
  // burnt edge + ash specks
  c.strokeStyle = '#2a0a06'; c.lineWidth = 2.2 * s; c.beginPath(); c.moveTo(-38 * s, -3 * s); c.quadraticCurveTo(0, -15 * s, 37 * s, -6 * s); c.stroke();
  c.fillStyle = 'rgba(60,55,50,.75)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((-30 + i * 7.5) * s, (-12 + 4 * h2(i, 3)) * s, (1 + 1.5 * h2(i, 5)) * s, 0, TAU); c.fill(); }
  c.restore();
}
// ---- weapons ----
function weaponS(c, R, f, st, t) {
  const s = f.s, d = f.dir, w = st.weapon, col = st.col || '#fff';
  if (w === 'medkit' && f.holdKit !== false) { const p = R.ha2; c.save(); c.translate(p[0], p[1] + 14 * s); kitS(c, s, t, 1); c.restore(); return; }
  if (w === 'cannon') { cannonS(c, R, f, st, t); return; }
  if (!['sniper', 'rifle', 'smg'].includes(w)) return;
  const g = R.ha1, aim = f.aimA ?? (f.pose.ua1 + f.pose.el1 - Math.PI / 2); // weapon angle: 0 = horizontal forward
  c.save(); c.translate(g[0], g[1]); c.rotate(-aim * d); c.scale(d * s, s);
  const L = w === 'sniper' ? 1.5 : w === 'rifle' ? 1.08 : .78;
  c.fillStyle = '#16181d'; c.strokeStyle = rgba(st.rim || col, .6); c.lineWidth = 1.4;
  // stock, receiver, barrel
  c.beginPath(); c.moveTo(-46, -6); c.lineTo(-10, -10); c.lineTo(-10, 8); c.lineTo(-40, 14); c.lineTo(-50, 12); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); rrect(c, -12, -12, 70 * L * .55 + 10, 18, 4); c.fill(); c.stroke();
  c.fillRect(0, 4, 9, 20); // grip
  c.fillStyle = '#0e1013'; c.fillRect(40 * L * .55 + 10, -7, 90 * L, 7);
  if (w === 'sniper') { c.fillRect(40 * L * .55 + 10 + 90 * L - 6, -10, 16, 13); // muzzle brake
    c.fillStyle = '#20232a'; c.beginPath(); rrect(c, 4, -30, 50, 13, 6); c.fill(); c.stroke(); // scope
    c.fillStyle = '#0a0b0e'; c.fillRect(14, -18, 6, 7); c.fillRect(38, -18, 6, 7);
    c.fillStyle = rgba(col, .95); c.beginPath(); c.arc(56, -23.5, 4.5, 0, TAU); c.fill();
    c.strokeStyle = '#1a1c21'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, 0); c.lineTo(84, 24); c.moveTo(74, 0); c.lineTo(92, 20); c.stroke(); }
  else { c.fillStyle = '#20232a'; c.fillRect(8, -20, 22, 8); c.fillStyle = rgba(col, .95); c.fillRect(26, -19, 4, 6);
    c.fillStyle = '#16181d'; c.fillRect(18, 6, 10, 18); } // magazine
  c.fillStyle = rgba(col, .9); c.fillRect(-6, -2, 40 * L * .55, 2.5); // glow strip
  if (f.flash) { // muzzle flash
    const mx = 40 * L * .55 + 10 + 90 * L + 12; c.globalCompositeOperation = 'lighter';
    const gr = c.createRadialGradient(mx, -3, 0, mx, -3, 60); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.3, 'rgba(255,190,80,.8)'); gr.addColorStop(1, 'rgba(255,120,20,0)');
    c.fillStyle = gr; c.beginPath(); c.moveTo(mx - 6, -3); for (let i = 0; i < 9; i++) { const aa = i / 9 * TAU, r = (i % 2 ? 22 : 58) * f.flash; c.lineTo(mx + Math.cos(aa) * r * (Math.cos(aa) > 0 ? 1.4 : .5), -3 + Math.sin(aa) * r * .55); } c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  f._muzzle = null;
}
function gunTip(f) { // world position of the muzzle (for tracers/flash) — matches weaponS geometry
  const R = sRig(f), s = f.s, d = f.dir, w = f.style.weapon, L = w === 'sniper' ? 1.5 : w === 'rifle' ? 1.08 : .78;
  const aim = f.aimA ?? (f.pose.ua1 + f.pose.el1 - Math.PI / 2), len = (40 * L * .55 + 10 + 90 * L + 12) * s;
  return [f.x + R.ha1[0] + Math.cos(aim) * len * d, f.y + R.ha1[1] - Math.sin(aim) * len - 3 * s];
}
function gripTargets(f) { // hand targets for two-handed weapons, relative to hip
  const R0 = sRig({ ...f, ik: null }), s = f.s, d = f.dir, aim = f.aimA ?? 0;
  const g = [R0.sh[0] + (st => st)(28) * s * d, R0.sh[1] + 30 * s];
  const g0 = f.gripAt || g, w = f.style.weapon, fl = (w === 'sniper' ? 72 : w === 'rifle' ? 58 : 36) * s;
  return { h1: g0, h2: [g0[0] + Math.cos(aim) * fl * d, g0[1] - Math.sin(aim) * fl + 4 * s], b1: -1, b2: -1 };
}
function kitS(c, s, t, k) { // Claude's orange medkit
  c.save(); c.scale(s * k, s * k);
  c.fillStyle = '#ff7a1a'; c.beginPath(); rrect(c, -22, -16, 44, 32, 7); c.fill();
  c.fillStyle = '#c24f08'; c.fillRect(-22, 6, 44, 10);
  c.fillStyle = '#fff4e0'; c.fillRect(-4, -12, 8, 20); c.fillRect(-10, -6, 20, 8);
  c.fillStyle = '#2a1608'; c.fillRect(-8, -22, 16, 6);
  c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 50); g.addColorStop(0, 'rgba(255,150,60,.45)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(-50, -50, 100, 100);
  c.restore();
}
function cannonS(c, R, f, st, t) { // DeepSeek: forearm unfolds into a laser cannon (f.morph 0..1)
  const k = f.morph ?? 0; if (k <= 0) return;
  const s = f.s, d = f.dir, A = R.el1, B = R.ha1, a = Math.atan2(B[1] - A[1], B[0] - A[0]);
  c.save(); c.translate(A[0], A[1]); c.rotate(a);
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const sp = E.oBack ? E.oBack(k) : k;
  c.fillStyle = '#1b2030'; c.strokeStyle = rgba(st.col, .8); c.lineWidth = 2 * s;
  for (let i = 0; i < 3; i++) { const r = (16 - i * 2) * s * sp, x0 = L * .2 + i * 22 * s * sp; c.beginPath(); rrect(c, x0, -r, 26 * s * sp, r * 2, 5 * s); c.fill(); c.stroke(); }
  const bx = L * .2 + 66 * s * sp; c.fillRect(bx, -7 * s * sp, 46 * s * sp, 14 * s * sp);
  // rotating rings
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { c.strokeStyle = rgba(st.col, .9 * k); c.lineWidth = 3 * s; c.beginPath(); c.ellipse(L * .2 + 12 * s + i * 22 * s * sp, 0, 5 * s, (17 - i * 2) * s * sp, 0, 0, TAU); c.stroke(); }
  const ch = f.charge || 0;
  if (ch > 0) { const tip = bx + 50 * s * sp, g = c.createRadialGradient(tip, 0, 0, tip, 0, 70 * s * ch); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, rgba(st.col, .9)); g.addColorStop(1, rgba(st.col, 0)); c.fillStyle = g; c.fillRect(tip - 80 * s, -80 * s, 160 * s, 160 * s); }
  c.restore();
  f._tip = [f.x + A[0] + Math.cos(a) * (L * .2 + 116 * s * sp), f.y + A[1] + Math.sin(a) * (L * .2 + 116 * s * sp)];
}
function damageS(c, R, f, st, t) { // scratches, scorch, torn plate, sparks from a broken joint
  const s = f.s, d = f.dir, k = st.dmg, seed = st.seed || 1;
  const m = [lerp(R.hip[0], R.neck[0], .6), lerp(R.hip[1], R.neck[1], .6)];
  c.save(); c.strokeStyle = `rgba(200,205,215,${.55 * k})`; c.lineWidth = 1.3 * s;
  for (let i = 0; i < 7; i++) { const x = m[0] + (h2(i, seed) * 44 - 20) * s * d, y = m[1] + (h2(i, seed + 3) * 70 - 40) * s, a = h2(i, seed + 7) * 1.2 - .6, l = (8 + 14 * h2(i, seed + 9)) * s;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  // scorch marks
  c.fillStyle = `rgba(0,0,0,${.45 * k})`; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(m[0] + (h2(i, seed + 11) * 40 - 18) * s * d, m[1] + (h2(i, seed + 13) * 60 - 30) * s, 9 * s, 6 * s, h2(i, 2) * 3, 0, TAU); c.fill(); }
  // torn notch on the pauldron
  c.fillStyle = ARM.back; c.beginPath(); const p = R.sh; c.moveTo(p[0] + 12 * s * d, p[1] - 14 * s); c.lineTo(p[0] + 20 * s * d, p[1] - 6 * s); c.lineTo(p[0] + 6 * s * d, p[1] - 4 * s); c.fill();
  // exposed wiring + sparks at the far elbow
  const sp = R.el2, ph = (t * 1.3 + seed * .37) % 1;
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = 'rgba(255,160,60,.75)'; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(sp[0], sp[1]); c.lineTo(sp[0] + 5 * s, sp[1] + 7 * s); c.stroke();
  if (ph < .22 && k > .4) for (let i = 0; i < 7; i++) {
    const u = ph / .22, a = -1.2 + h2(i, Math.floor(t * 1.3 + seed)) * 2.2, v = (40 + 70 * h2(i, 9)) * s;
    const x = sp[0] + Math.cos(a) * v * u, y = sp[1] + Math.sin(a) * v * u + 60 * s * u * u;
    c.strokeStyle = `rgba(255,${200 + 55 * h2(i, 4) | 0},120,${1 - u})`; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * 9 * s, y - Math.sin(a) * 9 * s); c.stroke();
  }
  c.restore();
}
// ---- cast ----
const COLS = { grok: '#ffb35c', gpt: '#19c37d', gem: '#7cc4ff', ds: '#5b7bff', cl: '#ff9b62', dv: '#b36bff', al: '#a24dff', arg: '#ff2a1e', host: '#9fc8ff' };
const CAST = {
  grok: { col: COLS.grok, face: 'grok', helmet: 'grok', scar: true, bandana: true, weapon: 'sniper', dmg: .9, seed: 3 },
  gpt: { col: COLS.gpt, face: 'gpt', helmet: 'gpt', weapon: 'rifle', dmg: .7, seed: 5 },
  gem: { col: COLS.gem, face: 'gemini', helmet: 'hood', pack: 'cloak', weapon: 'smg', dmg: .5, seed: 7, thin: true, nades: false },
  ds: { col: COLS.ds, face: 'deepseek', helmet: 'cap', pack: 'pack', weapon: 'cannon', dmg: .75, seed: 9 },
  cl: { col: COLS.cl, face: 'claude', helmet: 'med', pack: 'emp', weapon: 'medkit', dmg: .6, seed: 11 },
  dv: { col: COLS.dv, face: 'dv', helmet: 'hood', dmg: 0, seed: 13, thin: true, nades: false },
  al: { col: COLS.al, face: 'alisa', helmet: 'hood', dmg: 0, seed: 15, thin: true, nades: false, faceScale: 1.1 },
  mech: { col: COLS.arg, face: 'argus', helmet: 'grok', mech: true, weapon: 'rifle', dmg: .3, seed: 17, body: '#0d0a0a', nades: false },
  argus: { col: COLS.arg, face: 'argus', helmet: 'grok', mech: true, dmg: 0, seed: 19, body: '#070505', nades: false },
};
function who(id, rim, extra = {}) { return { ...CAST[id], rim: rim === undefined ? CAST[id].col : rim, ...extra }; }
function civ(i, rim = '#ff9a50') { const J = ['#5a3a2a', '#2f4a6a', '#6a5a2a', '#4a2f5a', '#2a5a4a', '#6a2f2f'], Hh = ['#2a1a10', '#1a1410', '#4a3020', '#0e0c0a', '#6a4a2a'];
  return { civ: true, rim, rimW: 2.6, jacket: J[i % J.length], hair: Hh[i % Hh.length], skin: ['#c99a7a', '#a87a5a', '#e0b090', '#8a5a3a'][i % 4], body: '#101114', thin: true }; }
// convenience: place on ground (feet at y), returns joints
function styleOf(id, o) { const st = { ...(o.style || who(id, o.rim)) }; if (o.faceGlow != null) st.faceGlow = o.faceGlow; return st; }
function soldierAt(c, id, x, gy, s, dir, pose, t, o = {}) {
  const f = { x, y: 0, s, dir, pose, ...o, style: styleOf(id, o) };
  if (o.gait) { const g = gaitPose(o.gait, o.phase || 0, o.poseX); f.pose = { ...g.pose, ...(o.upper || {}) }; f.y = gy - g.rootY * s; }
  else { const R = sRig({ ...f, ik: null }); const lo = Math.max(R.an1[1], R.an2[1]) + 10 * s; f.y = gy - lo; }
  if (o.twoHand) f.ik = gripTargets(f);
  return { R: drawSoldier(c, f, t), f };
}
function soldierHip(c, id, x, hy, s, dir, pose, t, o = {}) { const f = { x, y: hy, s, dir, pose, ...o, style: styleOf(id, o) }; if (o.twoHand) f.ik = gripTargets(f); return { R: drawSoldier(c, f, t), f }; }
