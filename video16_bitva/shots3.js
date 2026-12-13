// ===== №16 shots 3: the battle for the warehouse =====
'use strict';
const AB = (r, k) => [r.f.x + r.R[k][0], r.f.y + r.R[k][1]]; // rig joint -> screen
const MECHX = (t, i) => -7 + i * 4.2, MECHZ = (t, i) => 34 + i * 3.5 - (t - MK.ENTRY) * 2.6;
// prepare a soldier frame without drawing (same rules as soldierAt)
function prepS(id, x, gy, s, dir, pose, o = {}) {
  const f = { x, y: 0, s, dir, pose, ...o, style: styleOf(id, o) };
  if (o.gait) { const g = gaitPose(o.gait, o.phase || 0); f.pose = { ...g.pose, ...(o.upper || {}) }; f.y = gy - g.rootY * s; }
  else { const R = sRig({ ...f, ik: null }); f.y = gy - Math.max(R.an1[1], R.an2[1]) - 10 * s; }
  return f;
}
// a carrier with a rescued person on the back (rider drawn first, behind the body)
const RIDE = { torso: 1.05, head: -1.0, ua1: 1.9, el1: .9, ua2: 1.6, el2: 1.1, th1: 1.75, kn1: 1.7, th2: 1.5, kn2: 1.9 };
function carrier(c, id, x, gy, s, dir, pose, t, o, ci) {
  const f = prepS(id, x, gy, s, dir, pose, o), R = sRig({ ...f, ik: null });
  const bx = f.x + lerp(R.hip[0], R.neck[0], .62) - 30 * s * dir, by = f.y + lerp(R.hip[1], R.neck[1], .62) + 4 * s;
  const rp = { ...RIDE, torso: RIDE.torso + (f.pose.torso - PZ.carry.torso) * .6 + Math.sin(t * 9) * .03 };
  soldierHip(c, null, bx, by, s * .9, dir, rp, t, { style: civ(ci, (o.style && o.style.rim) || '#ffb070') });
  return { R: drawSoldier(c, f, t), f };
}
const STRIDE = (() => gaitRoot('run', 1).gx - gaitRoot('run', 0).gx)();
function runTeam(c, t, lt, gy, ids, o = {}) { // side-scrolling run; the camera tracks the group
  const out = {}, s = o.s || 1.3;
  ids.forEach((id, i) => { const ph = lt * 1.45 + i * .29, rel = gaitRoot('run', ph).gx - ph * STRIDE;
    const x = (o.x0 || 860) - i * (o.gap || 180) + rel * s, gy2 = gy + (i % 2) * 18, si = s * (1 - .02 * i);
    const oo = { gait: 'run', phase: ph, upper: (o.upper && o.upper[id]) || {}, style: who(id, o.rim || '#ff8a40'), ...((o.opt && o.opt[id]) || {}) };
    out[id] = o.carry && o.carry[id] != null ? carrier(c, id, x, gy2, si, 1, null, t, { ...oo, upper: PZ.carry }, o.carry[id]) : soldierAt(c, id, x, gy2, si, 1, null, t, oo);
  });
  return out;
}
// ---------- charge: 2D firefight run ----------
shot(MK.DROP, MK.ENTRY, (c, t, u, lt) => {
  const s = 1.5, camX = lt * 1.45 * STRIDE * s + 7000, sh = shakeAt(t, [[MK.DROP, 26, 4], [MK.DROP + 1.2, 14, 5]]);
  c.save(); c.translate(sh.x, sh.y);
  battleBG(c, t, camX, 1500);
  boom(c, 250, 1420, 760, t - MK.DROP + .15); boom(c, 880, 1380, 480, t - MK.DROP - .9);
  const fire = on('C3', t, .1, .5);
  const R = runTeam(c, t, lt, 1740, ['gpt', 'grok', 'gem', 'ds', 'cl'], { x0: 930, gap: 190, s,
    upper: fire ? { gpt: { ua1: 1.3, el1: .25, ua2: 1.35, el2: .2, torso: .12 } } : {}, opt: { gpt: fire ? { aimA: -.25, flash: (Math.floor(t * 22) % 2) * .9 } : {} } });
  [[990, 780], [880, 900], [1010, 1010]].forEach(([x, y], i) => { const tb = st('C3') + .3 + i * .22;
    if (t < tb) drone2d(c, x + Math.sin(t * 2 + i) * 18, y, .8, t); else boom(c, x, y, 300, t - tb, { noRing: true });
    if (fire && t < tb) { const m = gunTip(R.gpt.f) || AB(R.gpt, 'ha1'); tracer(c, m[0], m[1], x, y, ((t * 4 + i * .33) % 1), '150,255,200', 5); } });
  ash(c, t, 60, 81, .5); embers(c, t, 70, [0, 700, W, 1100], 81);
  c.restore();
  flash(c, 1 - ease(MK.DROP, MK.DROP + .25, t), '#ffffff');
  speedLines(c, W * .75, H * .5, t, .35, '255,220,180');
});
// ---------- 3D: run into the warehouse, DeepSeek stays at the gate ----------
const RUNZ = (t, i) => lerp(11 + i * 2.0, -26, E.lin(clamp((t - MK.ENTRY + .1) / 3.1)));
shot(MK.ENTRY, MK.LASER, (c, t, u, lt) => {
  const camZ = lerp(19, 2, E.io(clamp(lt / 3.8))), dsStop = st('D2') - .7;
  const img = W3.render('entry', t, { cam: [3.2, 1.5, camZ], look: [-.3, 2.2, camZ - 30], fov: 50, bloom: .8, mechWalk: true, mechT0: MK.ENTRY });
  c.drawImage(img, 0, 0, W, H);
  const list = [];
  ['grok', 'gpt', 'gem', 'cl', 'ds'].forEach((id, i) => { let z = RUNZ(t, i); const x = [1.6, -1.4, .3, -2.4, .9][i];
    const stop = id === 'ds' && z < -10; if (stop) z = -10; if (z < -23 || z > camZ - 1.5) return;
    const P = W3.project(x, 0, z); if (P.behind) return; list.push({ id, P, z, i, stop }); });
  list.sort((a, b) => a.z - b.z).forEach(({ id, P, z, i, stop }) => { const s = P.ppm * 1.95 / 316;
    c.save(); c.globalAlpha = clamp((z + 23) / 2);
    if (stop) { const k = ease(dsStop, dsStop + .5, t); soldierAt(c, 'ds', P.x, P.y, s, -1, sLerp(PZ.ready, { ...PZ.stand, head: -.15 }, k), t, { style: who('ds', '#ffa050'), faceGlow: 1 + talk('D2', t) * .6 }); }
    else soldierAt(c, id, P.x, P.y, s, -1, null, t, { gait: 'run', phase: lt * 1.6 + i * .3, style: who(id, '#ffa050') });
    c.restore(); });
  ash(c, t, 50, 91, .5);
});
// ---------- close-up: DeepSeek's arm becomes a cannon ----------
const LZ = MK.LASER;
shot(LZ, LZ + 1.0, (c, t, u, lt) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120806'); g.addColorStop(1, '#3a1a0c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  smoke(c, 540, 1300, 1400, 900, t, 3, '40,24,20', .5); glow(c, 300, 900, 700, '#ff8a40', .3);
  const S = 3.4, m = ease(LZ + .05, LZ + .6, t, 'oBack');
  const r = soldierHip(c, 'ds', 700, 1460, S, -1, { ...PZ.point, ua1: 1.52, el1: .04, head: .08, torso: .1 }, t, { style: who('ds', '#ffa050', { rimW: 4 }), morph: m, charge: ease(LZ + .5, LZ + 1, t), faceGlow: 1.4 });
  const p = r.f._tip || AB(r, 'ha1');
  if (t < LZ + .65) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const a = h2(i, 3) * TAU, rr = 60 + 180 * h2(i, 4) * (1 - m);
    c.fillStyle = rgba(COLS.ds, .85); c.fillRect(p[0] + Math.cos(a) * rr - 5, p[1] + Math.sin(a) * rr - 5, 10, 10); } c.restore(); }
  glow(c, p[0], p[1], 200 + 300 * ease(LZ + .5, LZ + 1, t), COLS.ds, .6);
  speedLines(c, p[0], p[1], t, .35 * m, '140,170,255');
});
// ---------- 3D: the beam sweeps the mechs (over DeepSeek's shoulder, back down the street) ----------
const DEAD = [LZ + 1.45, LZ + 1.7, LZ + 1.95, LZ + 2.2];
shot(LZ + 1.0, MK.STAIRS, (c, t, u, lt) => {
  const cam = [lerp(1.2, .6, E.io(u)), lerp(1.5, 1.8, u), lerp(-17, -16.2, E.io(u))];
  const sh = shakeAt(t, DEAD.map(d => [d, 12, 5]));
  const img = W3.render('entry', t, { cam, look: [-2.5, 2.4, 20], fov: 40, bloom: 1.0, mechWalk: true, mechT0: MK.ENTRY, dead: DEAD });
  c.save(); c.translate(sh.x, sh.y); c.drawImage(img, 0, 0, W, H);
  const k = ease(LZ + 1.15, LZ + 1.3, t) * (1 - ease(LZ + 2.35, LZ + 2.7, t));
  const sw = clamp((t - LZ - 1.2) / 1.1), fi = Math.min(3, sw * 3.2), i0 = Math.min(3, Math.floor(fi)), fr = fi - i0, i1 = Math.min(3, i0 + 1);
  const Q0 = W3.project(MECHX(t, i0), 2.2, MECHZ(t, i0)), Q1 = W3.project(MECHX(t, i1), 2.2, MECHZ(t, i1));
  DEAD.forEach((td, i) => { const Q = W3.project(MECHX(td, i), 1.4, MECHZ(td, i)); boom(c, Q.x, Q.y, Q.ppm * 9, t - td); });
  const P = W3.project(-.6, 0, -10), s = P.ppm * 1.95 / 316;
  const r = soldierAt(c, 'ds', P.x, P.y, s, -1, { ...PZ.point, ua1: 1.45, el1: .04, torso: .14, th1: .5, kn1: .4, th2: -.4 }, t, { style: who('ds', '#8aa0ff', { rimW: 4 }), morph: 1, charge: 1, faceGlow: 1 + k, aimA: .1 });
  const tip = r.f._tip || AB(r, 'ha1');
  if (k > 0) { laser(c, tip[0], tip[1], lerp(Q0.x, Q1.x, fr), lerp(Q0.y, Q1.y, fr), k, t, COLS.ds); glow(c, tip[0], tip[1], 300, COLS.ds, .8 * k); }
  c.restore();
  ash(c, t, 50, 95, .5);
});
// ---------- warehouse: stairs, scared people, Claude's medkit ----------
function wareBG(c, t, ox) { c.drawImage(SET.ware, -ox, 0); const fl = .5 + .5 * Math.sin(t * 5);
  glow(c, 820 - ox * .2, 300, 600, '#ff2a14', .2 + .2 * fl);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,40,20,${.04 + .05 * fl})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) { const x = 200 + i * 360 - ox * .3, g = c.createLinearGradient(x, 0, x + 300, H); g.addColorStop(0, 'rgba(255,220,180,.10)'); g.addColorStop(1, 'rgba(255,220,180,0)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 80, 0); c.lineTo(x + 420, H); c.lineTo(x + 240, H); c.fill(); } c.restore(); }
function stairs(c, x0, y0, x1, y1) { c.save(); const n = 12, dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const x = x0 + i * dx, y = y0 + i * dy; c.fillStyle = '#262a31'; c.fillRect(x, y + 10, dx, H); c.fillStyle = '#3a404b'; c.fillRect(x, y, dx + 2, 10); c.fillStyle = '#1b1e24'; c.fillRect(x + dx - 3, y + 10, 6, dy); }
  c.strokeStyle = '#4a515d'; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0 - 110); c.lineTo(x1, y1 - 110); c.stroke();
  for (let i = 0; i <= 6; i++) { const x = lerp(x0, x1, i / 6), y = lerp(y0, y1, i / 6); c.fillStyle = '#4a515d'; c.fillRect(x - 3, y - 110, 6, 110); } c.restore(); }
function civGroup(c, t, healK, x0, gy, s) {
  for (let i = 0; i < 6; i++) { const pose = sLerp(i % 3 === 0 ? PZ.sitHurt : PZ.cower, i % 2 ? PZ.look : PZ.stand, clamp(healK * 1.4 - i * .08));
    soldierAt(c, null, x0 + (i % 3) * 150 + Math.floor(i / 3) * 70, gy + Math.floor(i / 3) * 50, s * (1 + Math.floor(i / 3) * .08), i % 2 ? -1 : 1, pose, t, { style: civ(i, healK > .1 ? '#ffb070' : '#ff5a40') }); } }
const THROW = st('K3') + .55, LAND = THROW + .7;
shot(MK.STAIRS, MK.CARRY, (c, t, u, lt) => {
  const ox = lerp(0, 600, E.io(u)); wareBG(c, t, ox);
  const SX0 = 40 - ox, SY0 = 900, SX1 = 860 - ox, SY1 = 1560, GY = 1700;
  const healK = ease(LAND, LAND + 1.2, t);
  civGroup(c, t, healK, 1240 - ox, 1720, 1.25);
  stairs(c, SX0, SY0, SX1, SY1);
  ['gem', 'grok', 'gpt', 'ds', 'cl'].forEach((id, i) => { const t0 = MK.STAIRS + i * .3, p = clamp((t - t0) / 1.7);
    let x = lerp(SX0 + 30, SX1 + 180 - i * 40, p), y = p < .82 ? lerp(SY0, SY1, p / .82) : lerp(SY1, GY, (p - .82) / .18);
    let pose = null, o = { gait: 'jog', phase: (t - t0) * 1.6 };
    if (p >= 1) { pose = PZ.ready; o = {}; }
    if (id === 'cl' && t > THROW - .45) { x = SX1 + 170; y = GY; pose = t < THROW ? sLerp(PZ.stand, PZ.throw0, ease(THROW - .45, THROW - .1, t)) : sLerp(PZ.throw0, PZ.throw1, ease(THROW, THROW + .15, t)); o = { holdKit: t < THROW }; }
    soldierAt(c, id, x, y, 1.2, 1, pose, t, { style: who(id, '#ff8060'), faceGlow: 1 + (id === 'cl' ? talk('K3', t) * .7 : 0), ...o }); });
  const KX = 1400 - ox, KY = 1700;
  if (t > THROW && t < LAND) { const q = (t - THROW) / (LAND - THROW), x = lerp(SX1 + 230, KX, q), y = lerp(GY - 220, KY, q) - Math.sin(q * Math.PI) * 380;
    c.save(); c.translate(x, y); c.rotate(q * 9); kitS(c, 2.3, t, 1); c.restore(); }
  if (t >= LAND) { c.save(); c.translate(KX, KY); kitS(c, 2.3, t, 1); c.restore();
    for (let k = 0; k < 3; k++) pulseRing(c, KX, KY + 20, (t - LAND - k * .3) / 1.1, 700, COLS.cl, 40);
    glow(c, KX, KY - 60, 640 * healK + 1, COLS.cl, .4 * (1 - ease(LAND + 1, LAND + 2, t)) + .12);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ph = ((t - LAND) * .8 + h2(i, 3)) % 1, x = KX - 300 + h2(i, 4) * 600, y = KY - ph * 620;
      txt(c, '+', x, y, 30 + 22 * h2(i, 5), '#ffd2a0', { glow: COLS.cl, a: Math.sin(ph * Math.PI) }); } c.restore();
    bar(c, 140, 520, 520, 'ЛЮДИ · ЗДОРОВЬЕ', lerp(.25, 1, healK), COLS.cl, ease(LAND + .2, LAND + .6, t)); }
  ash(c, t, 30, 101, .35);
});
// ---------- Grok and ChatGPT carry people ----------
shot(MK.CARRY, MK.EXIT, (c, t, u, lt) => {
  wareBG(c, t, 700 + lt * 25);
  const lift = ease(MK.CARRY + .2, MK.CARRY + 1.1, t), S = 1.75;
  for (let k = 0; k < 4; k++) soldierAt(c, null, 720 + k * 115, 1690 + (k % 2) * 30, 1.25, -1, k % 2 ? PZ.look : PZ.stand, t, { style: civ(k + 2, '#ffb070') });
  soldierAt(c, 'cl', 1000, 1760, 1.5, -1, PZ.look, t, { style: who('cl', '#ff9a60') });
  [['gpt', 560, 1], ['grok', 270, 0]].forEach(([id, x, ci]) => {
    const st0 = { style: who(id, '#ff9a60'), faceGlow: 1 + (id === 'grok' ? talk('G10', t) * .6 : 0) };
    if (lift < .02) { soldierAt(c, null, x - 140, 1800, 1.35, 1, PZ.sitHurt, t, { style: civ(ci, '#ffb070') }); soldierAt(c, id, x, 1800, S, -1, PZ.crouch, t, st0); }
    else carrier(c, id, x, 1800, S, 1, sLerp(PZ.crouch, PZ.carry, lift), t, st0, ci); });
});
// ---------- Gemini finds the exit; DeepSeek catches up ----------
shot(MK.EXIT, MK.WALL, (c, t, u, lt) => {
  wareBG(c, t, 1300 + lt * 30);
  const dx = 840, dy = 1700; c.fillStyle = '#05070a'; c.fillRect(dx - 120, dy - 380, 240, 380);
  const og = c.createLinearGradient(0, dy - 380, 0, dy); og.addColorStop(0, 'rgba(180,255,200,.25)'); og.addColorStop(1, 'rgba(180,255,200,.05)'); c.fillStyle = og; c.fillRect(dx - 110, dy - 370, 220, 370);
  c.fillStyle = '#0a3a1e'; c.fillRect(dx - 100, dy - 460, 200, 56); txt(c, 'ВЫХОД', dx, dy - 432, 38, '#6aff9a', { glow: '#2aff7a', gb: 30 }); glow(c, dx, dy - 432, 220, '#2aff7a', .35);
  const wave = on('M2', t, .1, .3);
  soldierAt(c, 'gem', 640, 1740, 1.6, -1, wave ? sLerp(PZ.stand, PZ.armUp, .5 + .5 * Math.sin(t * 9)) : PZ.ready, t, { style: who('gem', '#6aff9a'), faceGlow: 1 + talk('M2', t) * .6 });
  carrier(c, 'grok', 190, 1790, 1.5, 1, PZ.carry, t, { style: who('grok', '#ff9a60') }, 0);
  const tr = st('D3') - .7, p = ease(tr, tr + 1.1, t, 'out');
  if (t > tr) { const x = lerp(-240, 420, p), run = p < .95;
    const r = soldierAt(c, 'ds', x, 1770, 1.6, 1, run ? null : { ...PZ.stand, ua1: .5, el1: .3 }, t, { style: who('ds', '#ff9a60'), morph: 1, faceGlow: 1 + talk('D3', t) * .6, ...(run ? { gait: 'run', phase: (t - tr) * 1.6, upper: { ua1: .9, el1: .3 } } : {}) });
    if (r.f._tip) smoke(c, r.f._tip[0], r.f._tip[1] - 60, 30, 220, t, 5, '120,120,130', .45, 40); }
});
// ---------- dead end: Claude's "code break" ----------
const BRK = st('K5') + .2, WALLX = 650, WALLW = 430, WALLY = 260, WALLH = 1620;
function codeWall(c, t) {
  const cols = 10, rows = 38, cw = WALLW / cols, rh = WALLH / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = WALLX + i * cw, y = WALLY + j * rh, d = Math.hypot(x - WALLX, y - 1250) / 900, tt = t - BRK - d * .3;
    if (tt > 0) { if (tt > 1.3) continue; const a = h2(i, j) * TAU, v = 250 + 500 * h2(i + 9, j);
      c.save(); c.globalCompositeOperation = 'lighter';
      txt(c, h2(i, j + 3) > .5 ? '1' : '0', x + Math.cos(a) * v * tt + 500 * tt, y + Math.sin(a) * v * tt - 100 * tt, 30, '#ffb070', { glow: COLS.cl, gb: 14, a: 1 - tt / 1.3 }); c.restore(); continue; }
    c.fillStyle = (i + j) % 2 ? '#3a3632' : '#34302c'; c.fillRect(x, y, cw - 2, rh - 2);
    if (tt > -.25) { c.fillStyle = `rgba(255,160,90,${clamp((tt + .25) / .25)})`; c.fillRect(x, y, cw - 2, rh - 2); }
  } }
shot(MK.WALL, MK.CRUMBLE, (c, t, u, lt) => {
  const sh = shakeAt(t, [[BRK, 30, 3]]), cl = st('K4') - .2, power = t > cl, rel = t > BRK - .4;
  c.save(); c.translate(sh.x, sh.y);
  c.fillStyle = '#0b0c0e'; c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = '#15171b'; c.beginPath(); c.moveTo(-40, 200); c.lineTo(WALLX, WALLY); c.lineTo(WALLX, WALLY + WALLH); c.lineTo(-40, H + 40); c.fill();
  c.fillStyle = '#101215'; c.fillRect(WALLX + WALLW, -40, W, H + 80); c.fillStyle = '#1d2025'; c.fillRect(-40, 1790, W + 80, 200);
  const ok = ease(BRK, BRK + .6, t);
  if (ok > 0) { const g = c.createRadialGradient(WALLX + 200, 1150, 0, WALLX + 200, 1150, 900); g.addColorStop(0, `rgba(255,230,200,${ok})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(WALLX, WALLY, WALLW, WALLH); }
  codeWall(c, t);
  glow(c, 120, 1200, 700, '#ff2a14', .3 + .1 * Math.sin(t * 7));
  for (let i = 2; i >= 0; i--) { const x = lerp(-320, 90, ease(MK.WALL, MK.WALL + 6, t)) - i * 120;
    soldierAt(c, 'mech', x, 1800 - i * 40, 1.6 - i * .2, 1, PZ.aim, t, { style: who('mech', '#ff3020', { faceGlow: .7 + .3 * Math.sin(t * 6 + i) }), aimA: 0, flash: Math.floor(t * 12 + i) % 4 === 0 ? .8 : 0 }); }
  if (t < BRK) for (let i = 0; i < 4; i++) tracer(c, 180, 1300 + i * 30, 1000, 1180 + i * 60, ((t * 2.2 + i * .25) % 1), '255,80,40', 3);
  carrier(c, 'grok', 860, 1790, 1.55, -1, PZ.carry, t, { style: who('grok', '#ff6040') }, 0);
  carrier(c, 'gpt', 990, 1820, 1.55, -1, PZ.carry, t, { style: who('gpt', '#ff6040'), faceGlow: 1 + talk('C4', t) * .6 }, 1);
  soldierAt(c, 'gem', 470, 1830, 1.6, -1, PZ.aim, t, { style: who('gem', '#ff6040'), aimA: 0, flash: Math.floor(t * 14) % 3 === 0 ? .7 : 0 });
  soldierAt(c, 'ds', 330, 1860, 1.7, -1, { ...PZ.point, ua1: 1.52, el1: 0 }, t, { style: who('ds', '#ff6040'), morph: 1, charge: .4 });
  const cpose = !power ? PZ.look : rel ? sLerp(PZ.power, PZ.release, ease(BRK - .4, BRK - .2, t)) : PZ.power;
  const cr = soldierAt(c, 'cl', 640, 1880, 1.85, 1, cpose, t, { style: who('cl', '#ffb070', { rimW: 4 }), faceGlow: 1 + talk(['K4', 'K5'], t) * .8 + (power ? .5 : 0), holdKit: !rel });
  const e = ease(st('K4') + 1.2, en('K4'), t);
  if (power && t < BRK) { const h = AB(cr, 'ha2'); glow(c, h[0], h[1], 240 * (.5 + e), COLS.cl, .5 + .4 * e);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const a = h2(i, 2) * TAU + t * 3, r = 220 - ((t * 200 + i * 40) % 220);
      c.fillStyle = rgba(COLS.cl, .9); c.beginPath(); c.arc(h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r * .6, 4, 0, TAU); c.fill(); } c.restore(); }
  if (rel && t < BRK) { const q = clamp((t - (BRK - .2)) / .2), h = AB(cr, 'ha1'); c.save(); c.translate(lerp(h[0], WALLX + 60, q), lerp(h[1], 1250, q)); c.rotate(q * 8); kitS(c, 2.4, t, 1); c.restore(); }
  c.restore();
  const hk = Math.min(ease(st('K4') + .4, st('K4') + .8, t, 'out'), 1 - ease(BRK, BRK + .3, t));
  if (hk > 0) { c.save(); c.globalAlpha = hk; c.fillStyle = 'rgba(20,10,4,.85)'; c.beginPath(); rrect(c, 120, 500, 620, 170, 18); c.fill(); c.strokeStyle = COLS.cl; c.lineWidth = 3; c.stroke(); c.restore();
    bar(c, 150, 545, 560, 'ЭНЕРГИЯ', lerp(.5, 1, e), COLS.cl, hk); txt(c, t > st('K5') ? 'РАЗРЫВ КОДА' : 'ЗАРЯД…', 150, 635, 30, '#fff', { al: 'left', w: 800, a: hk, ls: 3 }); }
  flash(c, t > BRK ? (1 - ease(BRK, BRK + .35, t)) * .7 : 0, '#ffe0c0');
});
// ---------- chase + EMP backpack ----------
const EMP = st('K6') + .95;
shot(MK.CRUMBLE, MK.PLANE, (c, t, u, lt) => {
  const s = 1.45, camX = lt * 1.45 * STRIDE * s + 12000, sh = shakeAt(t, [[EMP, 24, 3]]);
  c.save(); c.translate(sh.x, sh.y);
  battleBG(c, t, camX, 1500);
  const ek = ease(EMP, EMP + .8, t);
  if (ek > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(80,95,140)'; c.globalAlpha = .7 * ek; c.fillRect(-40, -40, W + 80, H + 80); c.restore(); }
  for (let i = 0; i < 3; i++) { const td = EMP + .05 + i * .1, dead = t > td, x = 40 - i * 170;
    if (!dead) soldierAt(c, 'mech', x, 1700 + i * 10, 1.25, 1, null, t, { gait: 'run', phase: lt * 1.45 + i * .3, upper: { ua1: 1.3, el1: .25, ua2: 1.35, el2: .2 }, style: who('mech', '#ff3020'), aimA: -.05, flash: Math.floor(t * 12 + i) % 3 === 0 ? .7 : 0 });
    else { const k = ease(td, td + .5, t); soldierAt(c, 'mech', x - (t - td) * 420, 1700 + i * 10, 1.25, 1, sLerp(PZ.stagger, PZ.lie, k), t, { style: who('mech', '#556070', { faceGlow: 0 }) }); } }
  for (let i = 0; i < 4; i++) { const dead = t > EMP + .15 + i * .08, y = 700 + i * 50 + (dead ? (t - EMP - .15) ** 2 * 2000 : Math.sin(t * 3 + i) * 15); drone2d(c, 150 + i * 220, y, .7, t, dead ? 0 : 1); }
  if (t < EMP) for (let i = 0; i < 4; i++) tracer(c, 120, 1400 + i * 30, 1000, 1280 + i * 40, ((t * 2 + i * .25) % 1), '255,80,40', 3);
  const turn = st('K6') - .1;
  runTeam(c, t, lt, 1720, ['gem', 'grok', 'gpt', 'ds'], { x0: 1010, gap: 175, s, carry: { grok: 0, gpt: 1 }, opt: { ds: { morph: 1 } } });
  if (t < turn) soldierAt(c, 'cl', 330, 1720, s, 1, null, t, { gait: 'run', phase: lt * 1.45 + 1.4, style: who('cl', '#ff8a40') });
  else { const slam = ease(EMP - .3, EMP - .05, t);
    soldierAt(c, 'cl', 330, 1720, s * 1.05, -1, sLerp(PZ.brace, { ...PZ.crouch, ua1: -.4, el1: 2.2 }, slam), t, { style: who('cl', '#9fdcff', { rimW: 4 }), faceGlow: 1 + talk('K6', t) * .7 + slam });
    if (t < EMP) glow(c, 300, 1450, 200 + 300 * ease(turn, EMP, t), '#9fdcff', .6); }
  for (let k = 0; k < 3; k++) pulseRing(c, 300, 1500, (t - EMP - k * .12) / 1.2, 1500, '#bfe4ff', 60, .55);
  if (t > EMP && t < EMP + .6) glitch(c, 1 - (t - EMP) / .6, t, 3);
  ash(c, t, 60, 111, .5);
  c.restore();
  flash(c, t > EMP ? (1 - ease(EMP, EMP + .35, t)) * .8 : 0, '#dff2ff');
});
// ---------- 3D: the dropship lands, Alisa on the ramp, everyone boards ----------
const PL = MK.PLANE, RAMPOPEN = .33, RAMPUP = -Math.PI / 2;
function shipP(t) { // ship height + ramp: descend, open, close, lift off
  const land = ease(PL, PL + 2.2, t, 'out'), lift = ease(MK.RAMP + .5, MK.FLY + 1.6, t, 'in');
  const open = ease(PL + 1.3, PL + 2.4, t) * (1 - ease(MK.RAMP, MK.RAMP + 1.0, t));
  return { sx: 0, sy: lerp(22, 4.6, land) + lift * 18, sz: lerp(-20, 0, land) - lift * 40, pitch: -.05 * (1 - land) + lift * .12, ramp: lerp(RAMPUP, RAMPOPEN, open) };
}
function rampPt(p, d) { const a = p.ramp; return [p.sx, p.sy - 2.3 - Math.sin(a) * d, p.sz + 9.2 + Math.cos(a) * d]; } // d = 0 hinge .. 7 tip
shot(PL, MK.FLY, (c, t, u, lt) => {
  const p = shipP(t), cam = [lerp(6, 2.5, E.io(u)), lerp(1.3, 1.9, u), lerp(30, 23, E.io(u))];
  const img = W3.render('plane', t, { ...p, cam, look: [0, lerp(8, 3.5, ease(PL, PL + 2.4, t)), 0], fov: 50, bloom: .9 });
  c.drawImage(img, 0, 0, W, H);
  const path = (q, gx) => { if (q < .55) return [gx, 0, lerp(22, 15.8, q / .55)]; const r = rampPt(p, lerp(7, 0, (q - .55) / .45)); r[0] = gx; return r; };
  const list = [];
  ['gem', 'grok', 'gpt', 'ds', 'cl'].forEach((id, i) => { const t0 = MK.BOARD - 1.6 + i * .25, q = (t - t0) / 2.2; if (q < 0 || q > 1.05) return;
    const w = path(Math.min(q, 1), [-.5, .5, -.8, .8, 0][i]); list.push({ id, i, P: W3.project(...w), z: w[2], q }); });
  for (let k = 0; k < 4; k++) { const t0 = MK.BOARD - 2.6 + k * .22, q = (t - t0) / 2.2; if (q < 0 || q > 1.05) continue;
    const w = path(Math.min(q, 1), (k - 1.5) * .45); list.push({ id: null, i: k, P: W3.project(...w), z: w[2], q }); }
  if (t > PL + 2.0 && t < MK.RAMP + .4) { const w = rampPt(p, .3), P = W3.project(.9, w[1], w[2] - .3);
    soldierAt(c, 'al', P.x, P.y, P.ppm * 1.85 / 316, 1, on('L2', t, 0, .2) ? sLerp(PZ.stand, PZ.armUp, .5 + .5 * Math.sin(t * 8)) : PZ.stand, t, { style: who('al', '#c08aff'), faceGlow: 1 + talk('L2', t) * .7 }); }
  list.filter(o => o.z < cam[2] - 1.5).sort((a, b) => a.z - b.z).forEach(({ id, i, P, q }) => { const s = P.ppm * (id ? 1.95 : 1.75) / 316;
    const o = { gait: 'run', phase: (t - MK.BOARD) * 1.6 + i * .3, style: id ? who(id, '#ffb070') : civ(i + 2, '#ffb070'), ...(id === 'ds' ? { morph: 1 } : {}) };
    c.save(); c.globalAlpha = q > .9 ? clamp((1.05 - q) / .15) : 1;
    if (id === 'grok' || id === 'gpt') carrier(c, id, P.x, P.y, s, -1, null, t, { ...o, upper: PZ.carry }, id === 'grok' ? 0 : 1); else soldierAt(c, id, P.x, P.y, s, -1, null, t, o);
    c.restore(); });
});
// ---------- 3D: lift off ----------
shot(MK.FLY, st('G11') - .3, (c, t, u, lt) => {
  const p = shipP(t);
  const img = W3.render('plane', t, { ...p, yaw: lerp(0, .5, E.i2(u)), cam: [-6, 1.2, 30], look: [p.sx, p.sy + 1, p.sz], fov: 46, bloom: 1.0 });
  c.drawImage(img, 0, 0, W, H);
  smoke(c, 540, 1750, 1600, 500, t, 9, '90,70,60', .4 * (1 - u));
});
// ---------- cabin: "everyone alive?" + mission complete ----------
shot(st('G11') - .3, MK.GLITCH, (c, t, u, lt) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0d12'); g.addColorStop(1, '#151a22'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = 60 + i * 200; c.fillStyle = '#1e232c'; c.fillRect(x, 0, 26, H); c.fillStyle = 'rgba(160,180,220,.06)'; c.fillRect(x + 26, 0, 4, H); }
  c.fillStyle = '#20252e'; c.fillRect(0, 1180, W, 40); c.fillStyle = '#0d0f13'; c.fillRect(0, 1760, W, 160);
  glow(c, 540, 300, 500, '#a24dff', .25); glow(c, 900, 600, 300, '#3a8aff', .2);
  c.save(); c.translate(0, Math.sin(t * 3) * 6);
  soldierAt(c, null, 330, 1660, 1.3, 1, PZ.sitHurt, t, { style: civ(0, '#a8b8ff') });
  soldierAt(c, null, 500, 1670, 1.3, 1, PZ.sitHurt, t, { style: civ(1, '#a8b8ff') });
  soldierAt(c, 'gem', 970, 1770, 1.4, -1, PZ.stand, t, { style: who('gem', '#a8b8ff') });
  soldierAt(c, 'cl', 760, 1800, 1.65, -1, { ...PZ.sitHurt, head: .1 }, t, { style: who('cl', '#a8b8ff'), faceGlow: 1 + talk('K7', t) * .7 });
  soldierAt(c, 'grok', 170, 1810, 1.75, 1, { ...PZ.sitHurt, head: -.1 }, t, { style: who('grok', '#a8b8ff'), faceGlow: 1 + talk('G11', t) * .7 });
  c.restore();
  const k = ease(MK.DONE - .9, MK.DONE - .6, t, 'oBack');
  if (k > 0) { c.save(); c.translate(540, 760); c.rotate(-.08); c.scale(1.6 - .6 * k, 1.6 - .6 * k); c.globalAlpha = clamp(k);
    c.fillStyle = 'rgba(10,30,16,.8)'; c.beginPath(); rrect(c, -420, -90, 840, 180, 16); c.fill(); c.strokeStyle = '#3aff8a'; c.lineWidth = 8; c.stroke();
    txt(c, 'МИССИЯ ВЫПОЛНЕНА', 0, 0, 74, '#7aff9a', { glow: '#2aff7a', gb: 30, w: 900 }); c.restore(); }
});
