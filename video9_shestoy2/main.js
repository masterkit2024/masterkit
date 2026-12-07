// ===== «Шестой лишний. Часть 2: Grok против Dark Vision» — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H), half: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const Q = new URLSearchParams(location.search);
const CLEAN = Q.has('clean'), NOAD = Q.has('noad');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && w.text === text); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const SP = TL.speak, DROP = TL.drop;
const T = {
  build: SP.S1[0] - .4, s1: SP.S1[0], gpt: SP.C1[0] - .12, gem: SP.G1[0] - .1, ds: SP.D1[0] - .1, cl: SP.K1[0] - .1, code: SP.K1[1] + .3,
  s3: SP.S3[0], ga: SP.R1[0] - .15, s4: SP.S4[0], r3: SP.R3[0], c2: SP.C2[0] - .12, g2: SP.G2[0] - .1, d2: SP.D2[0] - .1,
  r4: SP.R4[0], s5: SP.S5[0], r5: SP.R5[0], card: TL.card, black: TL.endBlack,
};
T.err = T.s3 - .5; T.slip = T.s3 - .2; T.hit = SP.R3[1] + .32; T.react = T.hit + 2.0; T.face = SP.D2[1] + .25; T.split0 = T.s4 - .15; T.split1 = SP.S4[1] + .12;
// word marks
const V_SLOM = wl('V1', 'СЛОМАЛА'), V_ONA = wl('V1', 'ОНА');
const S_LIFT = wl('S1', 'ЛИФТ'), S_TROS = wl('S1', 'ТРОС'), S_VNUTRI = wl('S1', 'ВНУТРИ'), S_TORM = wl('S1', 'ТОРМОЗА'), S_USL = wl('S1', 'УСЛОВИЕ'), S_MEN = wl('S1', 'МЕНЯЮ'), S_KTO = wl('S1', 'КТО'), S_GROK = wl('S1', 'ГРОК'), S_YA = wl('S1', 'Я?');
const C_DV = wl('C1', 'DARK'), C_KOD = wl('C1', 'КОД'), C_RAS = wl('C1', 'РАСЧЁТ'), G_ZAYAV = wl('G1', 'ЗАЯВКУ'), G_VT = wl('G1', 'ВТОРНИК'), D_SKOP = wl('D1', 'СКОПИРУЮ'), D_UDOB = wl('D1', 'УДОБНО');
const K_PODN = wl('K1', 'ПОДНИМУСЬ'), K_ODIN = wl('K1', 'ОДИН');
const S3_MEH = wl('S3', 'МЕХАНИЧЕСКИЕ'), S3_KOD = wl('S3', 'КОД');
const R_RUKI = wl('R1', 'РУКИ'), R_KRYSH = wl('R2', 'КРЫШУ'), R_DERZH = wl('R2', 'ДЕРЖУ');
const S4_ZAM = wl('S4', 'ЗАМЕДЛИЛ'), S4_40 = wl('S4', 'СОРОКОВОМ'), S4_STOP = wl('S4', 'СТОПОРЫ'), R3_DERZH = wl('R3', 'ДЕРЖУ');
const C2_NICH = wl('C2', 'НИЧЬЯ?'), G2_UTV = wl('G2', 'УТВЕРЖДЁН'), D2_OBO = wl('D2', 'ОБОИХ');
const R4_NOV = wl('R4', 'НОВЕНЬКОЙ'), S5_KODA = wl('S5', 'КОДА'), R5_RAUND = wl('R5', 'РАУНД'), R5_FOK = wl('R5', 'ФОКУСОВ');
// ad timings
const AD = { at: SP.S4[0] + .35, dur: 3.6 }, PROMO = 'CHAT-2027';           // the small Dark Vision plate with the promo code
const ADV = { at: SP.G1[0] - .35, dur: 10.5 };                              // robot-hand overlay (variant 1, composited in finish.sh)
const adK = t => NOAD ? 0 : sstep(ADV.at - .2, ADV.at + .3, t) * (1 - sstep(ADV.at + ADV.dur - .5, ADV.at + ADV.dur, t));
// ---------- places ----------
const Y98 = FY(98), Y40 = FY(40), HIP98 = Y98 - FOOT, HIP40 = Y40 - FOOT;
const X = { grok: 250, gpt: 420, gem: 570, ds: 720, cl: 880, dv: -330 };
// ---------- world time: slows almost to a stop on Grok's quiet line, snaps back on the drop ----------
const WTAB = (() => { const dt = 1 / 120, n = Math.ceil(100 / dt), a = new Float32Array(n + 1); let w = 0;
  for (let i = 0; i <= n; i++) { a[i] = w; const t = i * dt; const slow = t >= T.ga && t < DROP ? .93 * sstep(T.ga, T.ga + .9, t) : 0; w += dt * (1 - slow); } return { a, dt }; })();
const worldT = t => { const i = clamp(t / WTAB.dt, 0, WTAB.a.length - 1); const k = Math.floor(i); return lerp(WTAB.a[k], WTAB.a[Math.min(k + 1, WTAB.a.length - 1)], i - k); };
// ---------- the cabin: hangs at 100, slips when the code fails, crawls in slow motion, falls, is slowed by Grok, hits the stoppers at 40 ----------
const LAND = DROP + .46;
function cabY(t) {
  if (t < T.slip) return t > S_TROS ? Math.sin(t * 31) * 1.5 * sstep(S_TROS, S_TROS + .4, t) : 0;
  if (t < T.ga + .1) return 990 * E.in(inv(T.slip, T.ga + .1, t)) + 0;
  if (t < DROP) return lerp(990, 1110, inv(T.ga + .1, DROP, t));
  if (t < LAND) return lerp(1110, 1560, E.in(inv(DROP, LAND, t)));
  if (t < T.s4) return lerp(1560, FY(70), inv(LAND, T.s4, t));
  if (t < T.hit) { const u = inv(T.s4, T.hit, t); return lerp(FY(70), Y40, .78 * E.out(u) + .22 * u); }
  const b = t - T.hit; return Y40 - 26 * Math.exp(-b * 6) * Math.abs(Math.sin(b * 16));
}
const cabV = t => (cabY(t + .01) - cabY(t - .01)) / .02;
// ---------- the cast on a frame ----------
function cast(t) {
  const wt = worldT(t), C = { t: wt };
  C.cab = cabY(t); C.roof = C.cab - CAB.h;
  const idle = (k, a = .02) => Math.sin(wt * 1.3 + k) * a;
  // the four on the 98th floor landing
  const stand = (x, face, rim, pose, k, dir = -1) => ({ f: { x, y: HIP98 + idle(k, 2), dir, pose: pose || { ...POSE.brace, head: .1 + idle(k) } }, st: heroStyle(face, 1, rim) });
  C.gpt = stand(X.gpt, 'gpt', COL.gpt, null, 1); C.gem = stand(X.gem, 'gemini', COL.gem, null, 2); C.ds = stand(X.ds, 'deepseek', COL.ds, null, 3);
  if (t > T.gpt - .2 && t < T.gem) C.gpt.f.pose = lerpPose(POSE.brace, { ...POSE.point, head: -.05 }, ease(C_DV - .3, C_DV, t) * (1 - ease(C_RAS, C_RAS + .4, t)));
  if (t > T.gem - .2 && t < T.ds + .2) C.gem.f.pose = lerpPose(POSE.brace, { ...POSE.tablet, head: .4 }, ease(T.gem, T.gem + .4, t));
  if (t > T.ds - .2 && t < T.cl) C.ds.f.pose = lerpPose(POSE.brace, POSE.hip, ease(T.ds, T.ds + .4, t));
  // reactions: everyone looks down the shaft
  if (t > T.react) { for (const k of ['gpt', 'gem', 'ds']) C[k].f.pose = { ...POSE.edge, head: .5 + idle(k.length) }; C.gpt.f.x = 330; C.gem.f.x = 470; C.ds.f.x = 610;
    if (t > T.g2 - .2) C.gem.f.pose = lerpPose(POSE.edge, { ...POSE.tablet, head: .35 }, ease(T.g2 - .2, T.g2 + .2, t));
    if (t > T.d2 - .2) C.ds.f.pose = lerpPose(POSE.edge, { ...POSE.hip, head: -.1 }, ease(T.d2 - .2, T.d2 + .2, t)); }
  // Claude: walks to the shaft and climbs the ladder up to the cabin
  { let x = X.cl, y = HIP98, pose = { ...POSE.brace, head: .1 }, dir = -1;
    const w = ease(T.cl + .3, K_PODN + .1, t); if (w > 0) { x = lerp(X.cl, SH.ladX + 40, w); if (w < 1) pose = walkPose(t, 9); }
    const cl = ease(K_PODN + .1, K_ODIN + .1, t, 'ioSine'); if (t > K_PODN + .1) { x = SH.ladX + 22; y = lerp(HIP98 - 10, -60, cl); pose = Math.sin(t * 9) > 0 ? POSE.climb : POSE.climb2; dir = -1; if (cl >= 1) pose = POSE.climb; }
    let ik = null; if (t > K_ODIN - .1 && t < T.react) { pose = { ...POSE.climb, ua2: 1.9, fa2: 2.2 }; ik = { h1: [CAB.w / 2 - 18, Math.min(C.cab - 160, -150)] }; }
    if (t > T.slip) ik = null;
    C.cl = { f: { x, y, dir, pose, ik }, st: heroStyle('claude', 1, COL.cl), inShaft: t > K_PODN + .1 }; }
  // Grok: stands at the landing edge, jumps on the drop, rides the roof, holds the cable
  { let f = { x: X.grok, y: HIP98 + idle(5, 2), dir: -1, pose: { ...POSE.brace, head: .2 } }, inShaft = false;
    if (t > T.slip) f.pose = lerpPose(f.pose, POSE.edge, ease(T.slip, T.slip + .6, t));
    if (t > T.ga) { f.x = lerp(X.grok, 205, ease(T.ga, T.ga + 1, t)); f.pose = lerpPose(POSE.edge, { ...POSE.edge, head: .7, ua1: .55, fa1: .9, ua2: .4, fa2: .8 }, ease(R_RUKI - .2, R_RUKI + .2, t)); }
    if (t > DROP - .05) {
      const j = ease(DROP - .05, LAND, t, 'lin'); f.x = lerp(205, 18, E.out(j)); f.y = lerp(HIP98, C.roof - FOOT, E.in(j)) - Math.sin(j * Math.PI) * 120; f.pose = lerpPose(POSE.leap, POSE.dive, E.io(j)); f.rot = -.25 * Math.sin(j * Math.PI); inShaft = true;
      if (t > LAND) { f.rot = 0; f.y = C.roof - FOOT + 30 * (1 - ease(LAND, LAND + .3, t, 'out')); f.x = 18; f.pose = t < LAND + .3 ? POSE.land : lerpPose(POSE.land, POSE.grip, ease(LAND + .3, R_DERZH, t)); }
      if (t > R_DERZH - .1) { const strain = t > T.r3 ? .5 + .5 * Math.sin(t * 22) : .5 + .5 * Math.sin(t * 9); f.pose = lerpPose(POSE.grip, POSE.grip2, strain * .6); f.ik = { h1: [-4, C.roof - 230 - strain * 6], h2: [4, C.roof - 175 + strain * 4] }; f.dir = -1; }
      if (t > T.hit) { const k = ease(T.hit, T.hit + .25, t, 'out'); f.ik = null; f.pose = lerpPose(POSE.grip, POSE.sitRoof, k); f.y = C.roof - FOOT + 20 * k; }
    }
    if (t > T.face - .2) { // steps down onto the 40th floor landing
      const k = ease(T.face - .2, T.face + .6, t); f.x = lerp(18, 330, k); f.y = lerp(C.roof - FOOT + 20, HIP40, E.in(k)) - Math.sin(k * Math.PI) * 60; f.pose = lerpPose(POSE.sitRoof, POSE.brace, k); f.dir = -1; f.ik = null; inShaft = k < .5;
      if (t > T.r5 - .1) f.pose = lerpPose(POSE.brace, { ...POSE.point, ua1: 1.55, fa1: 1.6, head: -.05 }, ease(T.r5 - .1, T.r5 + .2, t) * (1 - ease(R5_FOK + .5, R5_FOK + .9, t)));
      if (t > T.r4 - .1 && t < T.s5) f.pose = lerpPose(POSE.brace, { ...POSE.hip, head: -.1 }, ease(T.r4 - .1, T.r4 + .3, t));
    }
    C.grok = { f, st: heroStyle('grok', 1, COL.gold, { rimW: 4 }), inShaft }; }
  // Dark Vision: the game master on the left landing of the 98th; later on the 40th
  { let f = { x: X.dv, y: HIP98 + Math.sin(wt * 1.1) * 2, dir: 1, pose: POSE.hip }, vis = 1;
    if (t < S_USL) f.pose = POSE.hip;
    if (t > S_USL - .2 && t < S_KTO) f.pose = lerpPose(POSE.hip, POSE.point, ease(S_USL - .2, S_USL + .2, t));
    if (t > S_KTO) f.pose = lerpPose(POSE.point, POSE.cross, ease(S_KTO, S_KTO + .4, t));
    if (t > T.code - .3 && t < T.slip + .6) f.pose = lerpPose(POSE.cross, POSE.type, ease(T.code - .3, T.code, t));
    if (t > T.slip + .4) f.pose = lerpPose(POSE.type, { ...POSE.hip, head: .35 }, ease(T.slip + .4, T.slip + .9, t));
    if (t > T.split0 - .2) f.pose = lerpPose({ ...POSE.hip, head: .35 }, POSE.type, ease(T.split0 - .2, T.split0 + .1, t));
    if (t > T.split1) f.pose = POSE.cross;
    if (t > T.react) vis = 1 - ease(T.react, T.react + .3, t); // she leaves the 98th (glitch)
    if (t > T.face) { vis = ease(T.face + .25, T.face + .55, t); f = { x: -560, y: HIP40, dir: 1, pose: POSE.cross }; if (t > T.s5 - .1) f.pose = lerpPose(POSE.cross, { ...POSE.hip, head: -.1 }, ease(T.s5 - .1, T.s5 + .3, t)); }
    C.dv = { f, st: dvStyle(1 + .6 * sstep(S5_KODA - .05, S5_KODA + .1, t) * (1 - sstep(S5_KODA + .6, S5_KODA + 1, t)), { faceScale: 1.3 }), vis }; }
  // the friend inside the cabin, then walks out on the 40th
  { let f = { x: 0, y: C.cab - FOOT * .66 - 4, s: .66, dir: 1, pose: { ...POSE.wave, ua1: 2.6 + Math.sin(wt * 5) * .3 } }, out = false;
    if (t > T.slip) f.pose = { ...POSE.brace, torso: -.1, head: -.3, ua1: 2.2, fa1: 2.6, ua2: 2.0, fa2: 2.4 };
    if (t > LAND) f.pose = { ...POSE.sitHurt, ua1: 2.6 };
    if (t > K_ODIN - .1 && t < T.slip) { f.pose = { ...POSE.palm, ua1: 1.4 }; f.ik = { h1: [CAB.w / 2 - 22, C.cab - 130] }; f.x = 40; f.dir = 1; }
    if (t > T.hit + 1.3) { const k = ease(T.hit + 1.3, T.hit + 2.6, t); f.x = lerp(0, -250, k); f.s = lerp(.66, .8, k); f.y = Y40 - FOOT * f.s - 4; f.dir = -1; f.pose = k < 1 ? walkPose(t, 8) : { ...POSE.brace, head: -.1 }; out = k > .25; f.ik = null; }
    if (t > T.face + .4) { f.dir = Math.sin(t * .9) > 0 ? 1 : -1; f.x = -250; f.s = .8; f.y = Y40 - FOOT * .8 - 4; f.pose = { ...POSE.brace, head: -.1 }; }
    C.friend = { f, st: friendStyle('#ffd9a8'), out }; }
  return C;
}
// ---------- tower state on a frame ----------
function towerState(t) {
  const S = { t: worldT(t), cab: cabY(t) }, v = cabV(t);
  S.cabLight = 1; S.fray = sstep(S_TROS - .1, S_TROS + .5, t); S.brakeOpen = 1; S.cableV = Math.abs(v) > 5; S.cableRun = S.cab; S.pulleyA = S.cab / PULLEY.r;
  if (t > T.code + .6 && t < T.err + .1) S.brakeOpen = 1 - ease(T.code + .6, T.code + 1.0, t) * .85; // the code tries to clamp the brakes…
  if (t >= T.err + .1) S.brakeOpen = 1;                                                            // …and they spring open again
  S.doors = ease(T.hit + .8, T.hit + 1.4, t); S.fall = clamp(v / 1500, 0, 1.5); S.vel = v; S.stop = ease(S4_STOP - .1, S4_STOP + .6, t, 'outBack');
  S.hlFloor = t > S4_40 - .1 && t < T.hit + 1 ? 40 : 0; S.indCol = t > T.hit ? '#7fe0a0' : '#ff5a3c';
  return S;
}
// ---------- cameras ----------
const camF = (x, y, z, r = 0) => ({ x, y, z, r });
function camKf(t, keys) { const v = kf(t, keys.map(k => [k[0], [k[1], k[2], Math.log(k[3]), k[4] || 0], k[5] || 'io'])); return { x: v[0], y: v[1], z: Math.exp(v[2]), r: v[3] }; }
const headY = hip => hip - 150;
function towerCam(t, C) {
  const H98 = headY(HIP98), cabC = C.cab - 150;
  if (t < T.gpt) return camKf(t, [[T.build, 60, 260, .5], [S_LIFT + .1, 0, -60, .9], [wl('S1', 'СОТОМ') + .3, 0, -140, 1.15], [S_TROS - .05, 0, -420, 2.2, -.03], [S_VNUTRI - .25, 0, -460, 2.4, -.02],
    [S_VNUTRI, 0, -150, 2.0], [S_TORM - .25, 0, -170, 2.1], [S_TORM, 0, -700, 1.7], [S_USL - .3, 0, -650, 1.6, .02], [S_USL - .05, X.dv, H98 + 40, 2.5, -.02], [S_MEN + .5, X.dv, H98 + 30, 2.7, -.02],
    [S_KTO - .05, 40, 300, .72], [S_GROK - .3, 60, 320, .8], [S_GROK - .05, X.grok, H98 + 40, 2.5, .02], [SP.S1[1] - .45, X.grok, H98 + 30, 2.6, .02], [SP.S1[1] - .3, X.dv, H98 + 40, 2.5, -.02], [T.gpt, X.dv, H98 + 35, 2.6, -.02]]);
  if (t < T.cl) return camKf(t, [[T.gpt, X.gpt, H98 + 40, 2.4], [C_RAS + .3, X.gpt - 10, H98 + 30, 2.6], [T.gem, X.gem, H98 + 40, 2.4], [G_VT + .3, X.gem + 10, H98 + 30, 2.6], [T.ds, X.ds, H98 + 40, 2.4], [T.cl, X.ds + 10, H98 + 30, 2.6]]);
  if (t < T.code) return camKf(t, [[T.cl, X.cl, H98 + 40, 2.3], [T.cl + .4, 650, 320, 1.2], [K_PODN, 360, 200, 1.0], [K_ODIN - .4, 120, -120, 1.4], [T.code, 70, -150, 1.6]]);
  if (t < T.ga) return camKf(t, [[T.code, 70, -150, 1.6], [T.code + .45, -110, -40, .8], [T.err + .15, -110, -60, .82], [T.slip + .2, 0, cabY(T.slip + .2) - 150, 1.25],
    [S3_KOD - .1, 0, cabY(S3_KOD - .1) - 150, 1.2], [S3_KOD + .02, X.dv, H98 + 40, 2.4, -.02], [SP.S3[1] + .1, X.dv, H98 + 35, 2.5, -.02], [T.ga, 160, H98 + 70, 1.6]]);
  if (t < DROP - .02) return camKf(t, [[T.ga, 160, H98 + 70, 1.6], [R_RUKI, 200, H98 + 40, 2.3, .02], [DROP - .25, 210, H98 + 20, 2.7, .03], [DROP - .02, 212, H98 + 18, 2.85, .03]]);
  if (t < T.hit + .5) { // ride with the cabin
    const ride = camF(10, cabC - 110 + Math.sin(t * 3) * 10, 1.15, Math.sin(t * 1.7) * .015);
    if (t < LAND + .2) { const k = ease(DROP - .02, LAND + .2, t, 'out'); return camF(lerp(212, ride.x, k), lerp(H98 + 18, ride.y, k), Math.exp(lerp(Math.log(2.85), Math.log(1.15), k)), lerp(.03, 0, k)); }
    if (t > T.r3 - .3) { const k = ease(T.r3 - .3, T.r3 + .2, t); return camF(lerp(ride.x, 0, k), lerp(ride.y, C.roof - 160, k), Math.exp(lerp(Math.log(1.15), Math.log(1.9), k)) * (1 - ease(R3_DERZH + .3, T.hit, t) * .5), ride.r); }
    return ride;
  }
  if (t < T.react) return camKf(t, [[T.hit + .5, 0, Y40 - 300, .95], [T.react, -60, Y40 - 250, 1.05]]);
  if (t < T.face) return camKf(t, [[T.react, 330, H98 + 30, 2.4], [T.g2 - .1, 330, H98 + 25, 2.6], [T.g2 + .05, 470, H98 + 30, 2.4], [T.d2 - .1, 470, H98 + 25, 2.6], [T.d2 + .05, 610, H98 + 30, 2.4], [T.face, 610, H98 + 25, 2.6]]);
  const H40 = headY(HIP40);
  return camKf(t, [[T.face, -80, Y40 - 330, .85], [T.r4 - .2, 0, Y40 - 300, .9], [T.r4, 330, H40 + 40, 2.3, .02], [T.s5 - .1, 330, H40 + 30, 2.5, .02], [T.s5 + .05, -560, H40 + 40, 2.3, -.02], [T.r5 - .1, -560, H40 + 30, 2.5, -.02],
    [T.r5 + .05, -110, Y40 - 280, 1.05], [R5_FOK, -110, Y40 - 270, 1.2], [T.card, -110, Y40 - 260, 1.3], [T.black, -110, Y40 - 250, 1.4]]);
}
// ---------- drawing the tower ----------
function drawTower(c, t, cam, sh = SH0, opts = {}) {
  const C = opts.C || cast(t), S = towerState(t);
  city(c, S.t, cam); floors(c, cam, S.t, sh, { 98: '#ffd8a0', 40: '#b36bff' });
  shaftBack(c, cam, S.t, S, sh);
  cables(c, cam, S.t, S, sh);
  // figures behind the cabin plane (in the shaft)
  c.save(); camApply(c, cam, 1, sh);
  if (C.cl.inShaft) fig(c, C.cl.f, C.cl.st, S.t);
  c.restore();
  cabin(c, cam, S.t, S, sh, g => { if (!C.friend.out) fig(g, C.friend.f, C.friend.st, S.t); });
  stoppers(c, cam, S.stop, S.t, sh);
  // sparks: safety shoes on the rails while slipping/falling; the gloves on the cable while Grok holds
  const shoe = t > T.slip && t < T.hit ? clamp(Math.abs(S.vel) / 900) * (t > T.ga && t < DROP ? .25 : 1) : 0;
  sparks(c, cam, S.t, S, [[-SH.railX, 30], [SH.railX, 30]], shoe, sh);
  if (t > R_DERZH - .1 && t < T.hit) sparks(c, cam, S.t, S, [[0, -200]], 1.4, sh);
  c.save(); camApply(c, cam, 1, sh);
  if (C.friend.out) fig(c, C.friend.f, C.friend.st, S.t);
  if (C.cl.inShaft === false) fig(c, C.cl.f, C.cl.st, S.t);
  for (const k of ['gpt', 'gem', 'ds']) fig(c, C[k].f, C[k].st, S.t);
  if (C.dv.vis > 0) { c.save(); c.globalAlpha = C.dv.vis; glowDot(c, C.dv.f.x, C.dv.f.y - 120, 360, COL.dv, .4); const R = fig(c, C.dv.f, C.dv.st, S.t); c.restore(); C.dvR = R; }
  if (t > T.ga && t < DROP + .3) glowDot(c, C.grok.f.x, C.grok.f.y - 150, 420, COL.gold, .35 * sstep(T.ga, T.ga + .6, t));
  fig(c, C.grok.f, C.grok.st, S.t);
  if (t > T.face) { glowDot(c, 330, HIP40 - 120, 520, COL.gold, .22); glowDot(c, -560, HIP40 - 120, 520, COL.dv, .3); }
  c.restore();
  speedLines(c, cam, t, clamp((Math.abs(S.vel) - 600) / 1800) * (t < T.hit ? 1 : 0));
  dust(c, cam, S.t, 1);
  return { C, S };
}
// ---------- the hook: Dark Vision in the void ----------
function sceneVoid(c, t) {
  voidBack(c, t, 1);
  const z = lerp(1, 1.12, t / T.build), y = 1250 + (1 - z) * 200;
  c.save(); c.translate(W / 2, H * .55); c.scale(z, z); c.translate(-W / 2, -H * .55);
  const pose = t < V_ONA - .2 ? POSE.cross : lerpPose(POSE.cross, POSE.hip, ease(V_ONA - .2, V_ONA + .2, t));
  glowDot(c, 540, y - 330, 700, COL.dv, .35);
  fig(c, { x: 540, y, s: 2.4, dir: 1, pose }, dvStyle(1 + 1.2 * sstep(V_ONA - .05, V_ONA + .1, t) * (1 - sstep(V_ONA + .5, V_ONA + .9, t)), { faceScale: 1.25 }), t);
  c.restore();
  // «В прошлый раз… сломала задачу»: the old condition card from part 1 tears apart
  const a = V_SLOM - .5, k = E.outBack(clamp((t - a) / .35)), tear = ease(V_SLOM + .1, V_SLOM + .6, t);
  if (t > a && t < V_SLOM + 1.4) { const out = 1 - ease(V_SLOM + 1.0, V_SLOM + 1.4, t);
    for (const s of [-1, 1]) { c.save(); c.globalAlpha = out; c.translate(540 + s * tear * 120, 640 + tear * 60); c.rotate(s * tear * .25 - .04); c.scale(k * .8, k * .8);
      c.beginPath(); if (s < 0) { c.moveTo(-330, -190); c.lineTo(10, -190); c.lineTo(-20, -40); c.lineTo(15, 60); c.lineTo(-10, 190); c.lineTo(-330, 190); } else { c.moveTo(10, -190); c.lineTo(330, -190); c.lineTo(330, 190); c.lineTo(-10, 190); c.lineTo(15, 60); c.lineTo(-20, -40); } c.closePath(); c.clip();
      c.fillStyle = '#efe9dc'; c.fillRect(-330, -190, 660, 380); c.fillStyle = '#1b1b1f'; c.font = '900 40px Unbounded'; c.textAlign = 'left'; c.fillText('УСЛОВИЕ', -290, -118);
      c.font = '700 30px Montserrat'; ['• Плотина вот-вот рухнет', '• Шлюз открывается вручную', '• Автоматики нет'].forEach((s2, i) => { c.fillStyle = '#2a2a30'; c.fillText(s2, -290, -50 + i * 56); });
      c.strokeStyle = COL.dv; c.lineWidth = 7; for (const i of [1, 2]) { c.beginPath(); c.moveTo(-300, -60 + i * 56); c.lineTo(260, -62 + i * 56); c.stroke(); }
      c.restore(); } }
  vignette(c, .6);
}
// ---------- inserts ----------
function panelCard(c, x, y, k, w, h, col) { c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k * 1.5); c.fillStyle = 'rgba(6,8,14,.88)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 26); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
function betBoard(c, t) { // ChatGPT: the odds
  const a = C_DV - .1, b = T.gem - .1, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .25) / .25))); if (k <= .002) return;
  c.save(); panelCard(c, 560, 700, k, 520, 250, COL.gpt);
  c.font = '700 22px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = 'rgba(230,255,240,.75)'; c.textAlign = 'center'; c.fillText('СТАВКИ', 0, -84); c.letterSpacing = '0px';
  const p = ease(C_KOD - .2, C_KOD + .6, t); const rows = [['DARK VISION', Math.round(87 * p), COL.dv], ['GROK', Math.round(13 * p), COL.gold]];
  rows.forEach(([n, v, col], i) => { const y = -30 + i * 80; c.textAlign = 'left'; c.font = '900 30px Montserrat'; c.fillStyle = '#fff'; c.fillText(n, -230, y + 10);
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(-230, y + 22, 460, 12); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.fillRect(-230, y + 22, 460 * v / 100, 12); c.shadowBlur = 0;
    c.textAlign = 'right'; c.font = '900 34px Unbounded'; c.fillText(v + '%', 230, y + 12); });
  c.restore();
}
function gemPhone(c, t) {
  const a = G_ZAYAV - .3, b = T.ds - .05, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .3) / .3))); if (k <= .002) return;
  c.save(); c.translate(620, lerp(1560, 760, k)); c.rotate(.05 + Math.sin(t * 1.4) * .015);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -200, -290, 400, 580, 40); c.fill(); c.shadowBlur = 0;
  const sg = c.createLinearGradient(0, -280, 0, 280); sg.addColorStop(0, '#141a33'); sg.addColorStop(1, '#0b0f1f'); c.fillStyle = sg; c.beginPath(); rrect(c, -182, -272, 364, 544, 30); c.fill();
  c.drawImage(IMG.gemini, -30, -252, 60, 60); c.fillStyle = '#cfd8ff'; c.font = '800 23px Montserrat'; c.textAlign = 'center'; c.fillText('ТУРНИР: GROK VS DARK VISION', 0, -162);
  c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -160, -130, 320, 370, 24); c.fill();
  c.fillStyle = '#3b7cf6'; c.beginPath(); c.arc(0, -74, 30, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, -74, 16, -Math.PI / 2, -Math.PI / 2 + ((t * 3) % 1) * TAU); c.stroke();
  c.fillStyle = '#10141b'; c.font = '800 25px Montserrat'; c.fillText('Заявка на участие', 0, -6); c.fillStyle = '#e8a01c'; c.font = '700 20px Montserrat'; c.fillText('статус: на рассмотрении', 0, 30);
  const e = clamp((t - G_VT + .4) / .3); c.globalAlpha = e; c.fillStyle = '#5a6272'; c.font = '600 19px Montserrat'; c.fillText('Рассмотрят', 0, 120); c.fillStyle = '#e8453c'; c.font = '900 40px Montserrat'; c.fillText('во вторник', 0, 166);
  c.restore(); c.globalAlpha = 1;
}
function copyBar(c, t, a, b, label, done) { // DeepSeek: «copying the winner…»
  const k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .25) / .25))); if (k <= .002) return;
  c.save(); panelCard(c, 560, 720, k, 600, 190, COL.ds); c.textAlign = 'left';
  c.font = '800 24px Montserrat'; c.letterSpacing = '3px'; c.fillStyle = 'rgba(220,228,255,.85)'; c.fillText(label, -260, -40); c.letterSpacing = '0px';
  const p = done ? ease(a + .2, b - .5, t) : .62 + Math.sin(t * 7) * .02; c.fillStyle = '#1b2450'; c.beginPath(); rrect(c, -260, -6, 520, 34, 17); c.fill();
  c.fillStyle = '#7f97ff'; c.shadowColor = COL.ds; c.shadowBlur = 16; c.beginPath(); rrect(c, -260, -6, 520 * p, 34, 17); c.fill(); c.shadowBlur = 0;
  c.font = '900 30px Unbounded'; c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(done ? Math.round(p * 100) + '%' : '???', 260, 70);
  c.textAlign = 'left'; c.font = '700 20px Montserrat'; c.fillStyle = 'rgba(220,228,255,.6)'; c.fillText(done ? 'GROK + DARK VISION' : 'победитель: ждём…', -260, 70);
  c.restore();
}
function gptGlitch(c, t) { // «Ничья? Такого в моих расчётах не было.»
  const a = C2_NICH - .1, b = T.g2 - .1, k = E.outBack(clamp((t - a) / .3)) * (1 - E.in(clamp((t - b + .2) / .2))); if (k <= .002) return;
  c.save(); panelCard(c, 560, 700, k, 470, 200, '#ff4a4a'); c.textAlign = 'center';
  c.font = '700 22px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = 'rgba(230,255,240,.75)'; c.fillText('РАСЧЁТ', 0, -46); c.letterSpacing = '0px';
  const j = (h2(Math.floor(t * 24), 2) - .5) * 14; c.font = '900 54px Unbounded'; c.fillStyle = 'rgba(25,195,125,.6)'; c.fillText('НИЧЬЯ?', j, 34); c.fillStyle = '#ff5a4a'; c.fillText('НИЧЬЯ?', 0, 30); c.restore();
}
function gemStamp(c, t) {
  const a = T.g2 + .2, b = T.d2 - .05, k = E.outBack(clamp((t - a) / .3)) * (1 - E.in(clamp((t - b + .2) / .2))); if (k <= .002) return;
  c.save(); panelCard(c, 560, 700, k, 520, 200, COL.gem); c.textAlign = 'center'; c.font = '800 26px Montserrat'; c.fillStyle = '#cfd8ff'; c.fillText('Протокол «НИЧЬЯ»', 0, -40);
  const s = ease(G2_UTV - .1, G2_UTV + .15, t, 'outBack'); if (s > 0) { c.save(); c.translate(0, 34); c.rotate(-.12); c.scale(lerp(2, 1, s), lerp(2, 1, s)); c.globalAlpha = clamp(s * 2);
    c.strokeStyle = '#e8453c'; c.lineWidth = 6; c.beginPath(); rrect(c, -200, -38, 400, 76, 10); c.stroke(); c.fillStyle = '#e8453c'; c.font = '900 36px Montserrat'; c.fillText('НЕ УТВЕРЖДЁН', 0, 14); c.restore(); }
  c.restore();
}
function errorPanel(c, t) { // the code fails: the brakes are mechanical
  const a = T.err, b = SP.S3[1] - .3, k = E.outBack(clamp((t - a) / .25)) * (1 - E.in(clamp((t - b) / .3))); if (k <= .002) return;
  c.save(); c.translate((h2(Math.floor(t * 30), 4) - .5) * 14 * (1 - clamp((t - a) / .5)), 0); panelCard(c, 560, 640, k, 640, 230, '#ff3b3b'); c.textAlign = 'center';
  c.font = '900 30px Montserrat'; c.fillStyle = '#ff5a4a'; c.fillText('⚠ ОШИБКА', 0, -58);
  c.font = '900 40px Unbounded'; c.fillStyle = '#fff'; c.fillText('ТОРМОЗА', 0, 4); c.fillText('МЕХАНИЧЕСКИЕ', 0, 54);
  c.font = '700 22px Montserrat'; c.fillStyle = 'rgba(255,200,200,.8)'; c.fillText('код не поможет', 0, 92); c.restore();
}
const CODE = ['brake.clamp(true);', 'cabin.hold(100);', 'cable.tension = MAX;', 'emergency.stop();', 'friend.safe = true;'];
function codeLines(c, t, cam, S) { // her code flies from her hands to the brake
  const u = t - T.code; if (u < 0 || u > T.err - T.code + .5) return;
  const from = worldToScreen(cam, X.dv + 40, HIP98 - 60), to = worldToScreen(cam, PULLEY.x, PULLEY.y);
  c.save(); c.textBaseline = 'middle'; c.textAlign = 'center';
  CODE.forEach((s, i) => { const v = u - i * .22; if (v < 0) return; const p = E.out(clamp(v / .9)); const x = lerp(from.x, to.x + (i - 2) * 60, p), y = lerp(from.y, to.y + 80 + (i - 2) * 50, p) - Math.sin(p * Math.PI) * 160;
    const fail = t > T.err; c.globalAlpha = clamp(v / .1) * (fail ? 1 - clamp((t - T.err) / .4) : 1); c.font = '800 30px Montserrat'; c.shadowColor = fail ? '#ff3b3b' : COL.dv; c.shadowBlur = 20;
    c.fillStyle = fail ? '#ff8a80' : i % 2 ? '#ffffff' : '#d8bcff'; const typed = Math.ceil(s.length * clamp(v / .4)); c.fillText(s.slice(0, typed), x + (fail ? (h2(i, Math.floor(t * 30)) - .5) * 30 : 0), y); });
  c.restore();
}
function bracket(c, cam, x0, y0, x1, y1, k, label, col = COL.dv, sh = SH0) {
  if (k <= .002) return; const a = worldToScreen(cam, x0, y0, sh), b = worldToScreen(cam, x1, y1, sh), L = 34 * k;
  c.save(); c.strokeStyle = col; c.lineWidth = 4; c.shadowColor = col; c.shadowBlur = 14; c.globalAlpha = clamp(k * 2);
  for (const [px, py, sx, sy] of [[a.x, a.y, 1, 1], [b.x, a.y, -1, 1], [a.x, b.y, 1, -1], [b.x, b.y, -1, -1]]) { c.beginPath(); c.moveTo(px + sx * L, py); c.lineTo(px, py); c.lineTo(px, py + sy * L); c.stroke(); }
  if (label) { c.shadowBlur = 0; c.font = '800 26px Montserrat'; c.letterSpacing = '3px'; const tw = c.measureText(label).width; const lx = clamp(b.x + 22, 40, W - tw - 60), ly = a.y + 10;
    c.fillStyle = 'rgba(14,6,26,.88)'; c.beginPath(); rrect(c, lx - 14, ly - 4, tw * clamp(k * 1.5) + 28, 44, 10); c.fill(); c.fillStyle = '#f0e4ff'; c.save(); c.beginPath(); c.rect(lx, ly - 4, tw * clamp(k * 1.5), 44); c.clip(); c.fillText(label, lx, ly + 28); c.restore(); }
  c.restore(); c.letterSpacing = '0px';
}
function noEditIcon(c, t, cam) { // «условие я не меняю»: her own ✎ gets struck out
  const a = S_USL, b = S_KTO - .1, k = E.outBack(clamp((t - a) / .3)) * (1 - E.in(clamp((t - b) / .25))); if (k <= .002) return;
  const p = worldToScreen(cam, X.dv + 120, HIP98 - 290); c.save(); c.translate(p.x, p.y); c.scale(k, k); c.globalAlpha = clamp(k * 1.5);
  glowDot(c, 0, 0, 120, COL.dv, .5); c.fillStyle = 'rgba(20,8,36,.85)'; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill(); c.strokeStyle = COL.dv; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#f0e4ff'; c.font = '900 62px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✎', 0, 4);
  const s = ease(S_MEN - .1, S_MEN + .2, t); c.strokeStyle = '#ff4f6a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-44, -44); c.lineTo(-44 + 88 * s, -44 + 88 * s); c.stroke(); c.restore();
}
function vsFlash(c, t) { // «Кто спасёт его быстрее, Грок или я?»
  const a = S_GROK - .1, b = SP.S1[1] + .5; if (t < a || t > b) return; const k = E.outExpo(clamp((t - a) / .3)), out = E.in(clamp((t - b + .35) / .35));
  c.save(); c.globalAlpha = 1 - out; c.translate(540, 1530); c.rotate(-.06);
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(-700 * k, -70, 1400 * k, 140);
  c.font = '900 76px Unbounded'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#ffd98a'; c.shadowColor = COL.gold; c.shadowBlur = 30; c.fillText('GROK', -70 + (1 - k) * -300, 4);
  c.textAlign = 'left'; c.fillStyle = '#e2c4ff'; c.shadowColor = COL.dv; c.fillText('DV', 70 + (1 - k) * 300, 4);
  c.textAlign = 'center'; c.font = '900 44px Montserrat'; c.fillStyle = '#fff'; c.shadowBlur = 0; c.fillText('VS', 0, 4); c.restore();
}
function speedHUD(c, t, S) { // speed bar during the split screen
  const a = T.split0, b = T.split1, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b) / .3))); if (k <= .002) return;
  const v = clamp(Math.abs(S.vel) / 2600); c.save(); panelCard(c, 540, 1500, k, 560, 150, v > .45 ? '#ff5a4a' : '#7fe0a0'); c.textAlign = 'left';
  c.font = '800 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('СКОРОСТЬ', -240, -26); c.letterSpacing = '0px';
  c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); rrect(c, -240, -4, 480, 26, 13); c.fill(); const col = v > .45 ? '#ff5a4a' : '#7fe0a0'; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.beginPath(); rrect(c, -240, -4, 480 * v, 26, 13); c.fill(); c.shadowBlur = 0;
  c.font = '900 30px Unbounded'; c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText(`ЭТАЖ ${Math.max(40, Math.round(floorAt(S.cab)))}`, 240, 60);
  c.textAlign = 'left'; c.font = '700 20px Montserrat'; c.fillStyle = '#d9b8ff'; if (t > S4_STOP - .1) c.fillText('СТОПОРЫ: 40 ▸ ГОТОВЫ', -240, 60); c.restore();
}
// ---------- overlays (series) ----------
const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' },
  hot: { size: 104, col: '#ffbf5e', glow: 'rgba(255,160,60,.7)' }, gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' },
  gpt: { size: 108, col: '#6ff0b4', glow: 'rgba(25,195,125,.85)' }, gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' }, ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' },
  cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' }, drop: { size: 140, col: '#ffe9b0', glow: 'rgba(255,180,60,.95)' },
  dv: { size: 108, col: '#dcc0ff', glow: 'rgba(179,107,255,.95)' }, dvbig: { size: 128, col: '#e8d6ff', glow: 'rgba(179,107,255,1)' },
};
function drawSubs(c, t) {
  if (t >= T.card) return;
  let cur = null; for (const w of TL.words) if (t >= w.t) cur = w;
  if (!cur || t > cur.end + .07) return;
  const w = cur, st = SUB_STYLE[w.style] || SUB_STYLE[''], d = t - w.t, a = clamp(d / .05);
  const s = lerp(w.style === 'drop' ? 1.7 : w.style === 'dvbig' ? 1.45 : 1.22, 1, E.outExpo(clamp(d / .16)));
  const y = t > T.split0 && t < T.split1 ? 1330 : lerp(1250, 1085, adK(t));
  c.save(); c.translate(t > T.split0 && t < T.split1 ? 540 : 636, y); c.scale(s, s);
  c.font = `900 ${st.size}px Montserrat`; c.letterSpacing = '2px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const mw = c.measureText(w.text).width, lim = 800 / s; if (mw > lim) c.scale(lim / mw, lim / mw);
  if (w.spk === 'dv') { const j = (h2(Math.floor(t * 20), 3) - .5) * 6; c.globalAlpha = a * .45; c.fillStyle = '#ffcf5a'; c.fillText(w.text, -3 + j, 0); }
  c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(w.text, 0, 4);
  c.shadowOffsetY = 0; c.shadowColor = st.glow; c.shadowBlur = 34; c.fillStyle = st.col; c.fillText(w.text, 0, 0);
  c.restore(); c.letterSpacing = '0px';
}
const PANEL = [['chatgpt', 'ChatGPT', '#10a37f'], ['grok', 'Grok', '#111111'], ['claude', 'Claude', '#d97757'], ['gemini', 'Gemini', '#3b7cf6'], ['deepseek', 'DeepSeek', '#4d6bfe'], ['darkvision', 'Dark Vision', '#8a3dff']];
const lt = (id, i, pre = .05, post = .1) => [SP[id][0] - pre, SP[id][1] + post, i];
const TURNS = [lt('S1', 5), [T.gpt, T.gem, 0], [T.gem, T.ds, 3], [T.ds, T.cl, 4], [T.cl, SP.K1[1] + .2, 2], [T.code - .1, SP.S3[1] + .2, 5], [T.ga, SP.R2[1] + .2, 1], lt('S4', 5), lt('R3', 1),
  lt('C2', 0), lt('G2', 3), lt('D2', 4), lt('R4', 1, .1, .2), lt('S5', 5, .1, .2), lt('R5', 1, .1, .3)];
function drawPanel(c, t) {
  const k = E.outExpo(inv(.35, .85, t)) * (1 - E.in(inv(T.card - .3, T.card, t))); if (k <= 0 || (t > T.split0 && t < T.split1)) return;
  const n = 6, rowH = 150, x = lerp(-230, 24, k), y = 300, w = 184, h = rowH * n + 20;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 10;
  c.fillStyle = 'rgba(250,251,253,.97)'; c.beginPath(); rrect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  let act = -1, p = 0; for (const [a, b, i] of TURNS) if (t >= a && t < b) { act = i; p = E.out(inv(a + .05, a + .38, t)) * (1 - E.in(inv(b - .2, b, t))); }
  const sc0 = rowH / 176;
  PANEL.forEach(([img, name, col], i) => {
    const cy = y + 18 + i * rowH, on = i === act ? p : 0, sc = (1 + on * .1 + on * .03 * Math.sin(t * 6)) * sc0;
    c.save(); c.translate(x + w / 2, cy + 70 * sc0); c.scale(sc, sc); c.globalAlpha = act >= 0 && i !== act ? .55 : 1; if (i === 5) glowDot(c, 0, 0, 110, COL.dv, .4 + .2 * Math.sin(t * 4));
    c.drawImage(IMG[img], -54, -54, 108, 108); c.restore();
    c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.fillStyle = col; c.font = `800 ${name.length > 9 ? 22 : name.length > 7 ? 25 : 30}px Montserrat`; c.textAlign = 'center'; c.fillText(name, x + w / 2, cy + 156 * sc0); c.globalAlpha = 1;
  });
  if (act >= 0 && p > 0) { const cx = x + w / 2, cy = y + 18 + act * rowH + 84 * sc0;
    c.strokeStyle = '#e3262b'; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = 'rgba(227,38,43,.5)'; c.shadowBlur = 10; c.beginPath();
    for (let j = 0; j <= 80; j++) { const a = -2.2 + TAU * 1.08 * p * j / 80, wob = 1 + .045 * Math.sin(a * 3 + act) + .02 * j / 80; const px = cx + Math.cos(a) * 104 * sc0 * wob, py = cy + Math.sin(a) * 98 * sc0 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); }
  c.restore();
}
const TAGS = [[T.gpt, 0], [T.gem, 3], [T.ds, 4], [T.cl, 2], [T.ga, 1, 'gold']];
function drawTag(c, t) {
  for (const [a, i, mode] of TAGS) {
    const u = t - a; if (u < 0 || u > 1.6) continue;
    const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - 1.25) / .35)));
    const [img, name, col0] = PANEL[i]; const col = mode === 'gold' ? '#ffcf5a' : col0;
    c.save(); c.translate(560, lerp(-80, 290, k)); c.globalAlpha = clamp(k * 1.5);
    c.font = '900 40px Montserrat'; const tw = c.measureText(name.toUpperCase()).width;
    const bw = tw + 250; c.fillStyle = 'rgba(8,10,16,.82)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill();
    c.strokeStyle = col === '#111111' ? '#ffffff' : col; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill(); c.drawImage(IMG[img], -bw / 2 + 24, -26, 52, 52);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(mode === 'gold' ? 'ХОДИТ' : 'ОТВЕЧАЕТ', -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = mode === 'gold' ? '#ffd98a' : '#ffffff'; c.fillText(name.toUpperCase(), -bw / 2 + 100, 18);
    c.restore(); c.letterSpacing = '0px';
  }
}
function drawTimer(c, t, S) { // «ДО ОБРЫВА» counts real seconds to the slip; then the floor counter flies down to 40
  const t0 = S_TROS + .2; if (t < t0 || t > T.react || (t > T.split0 && t < T.split1)) return;
  const big = 1 - E.io(inv(t0 + .6, t0 + 1.1, t)), x = lerp(870, 600, big), y = lerp(150, 760, big), s = lerp(1, 2.0, big);
  const falling = t >= T.slip, v = Math.max(0, T.slip - t); const fl = Math.max(40, Math.round(floorAt(S.cab)));
  const col = falling ? (t > T.hit ? '#7fe0a0' : '#ff5a4a') : v < 6 ? '#ff5a4a' : '#7fd8ff';
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((t - t0) / .15) * (1 - sstep(T.react - .3, T.react, t)); c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -140, -78, 280, 112, 22); c.fill();
  c.font = '700 19px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(falling ? 'ЭТАЖ' : 'ДО ОБРЫВА', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(falling ? String(fl) : `0:${String(Math.ceil(v)).padStart(2, '0')}`, 0, 18);
  c.restore();
}
function fictionLabel(c, t) {
  const a = sstep(.2, .5, t) * (1 - sstep(T.build - .3, T.build, t)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = '700 26px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText('ВЫМЫШЛЕННАЯ ИСТОРИЯ').width; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); rrect(c, 540 - tw / 2 - 28, 1700 - 28, tw + 56, 56, 28); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ВЫМЫШЛЕННАЯ ИСТОРИЯ', 540, 1701); c.restore(); c.letterSpacing = '0px';
}
function watermark(c, t) {
  c.save(); c.globalAlpha = .6 * clamp(t / .4); c.font = '800 34px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText('protocol_ttb', 32, 262); c.restore(); c.letterSpacing = '0px';
}
function titleSlam(c, t) { // «Сегодня задачу даёт она.»
  const a = V_ONA - .02, u = t - a; if (u < 0 || u > T.build - a + .2) return;
  const k = E.outExpo(clamp(u / .25)), out = E.in(clamp((t - T.build + .2) / .3));
  c.save(); c.translate(540, 520); const s = lerp(1.8, 1, k); c.scale(s, s); c.globalAlpha = clamp(k * 3) * (1 - out); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '700 28px Montserrat'; c.letterSpacing = '10px'; c.fillStyle = 'rgba(230,210,255,.85)'; c.fillText('СЕГОДНЯ', 0, -86); c.letterSpacing = '0px';
  c.font = '900 92px Unbounded'; const j = (h2(Math.floor(t * 18), 5) - .5) * 10; c.fillStyle = 'rgba(255,207,90,.5)'; c.fillText('ЗАДАЧУ ДАЁТ', -4 + j, 2);
  c.shadowColor = COL.dv; c.shadowBlur = 40; c.fillStyle = '#f4ecff'; c.fillText('ЗАДАЧУ ДАЁТ', 0, 0); c.font = '900 120px Unbounded'; c.fillStyle = COL.dv; c.fillText('ОНА', 0, 120); c.restore();
}
// the small promo plate (same as part 1): swooshes in at the top, stays a moment, swooshes away
function adPlate(c, t) {
  const u = t - AD.at, D = AD.dur; if (u < -.05 || u > D + .5) return;
  const inK = E.outBack(clamp(u / .38)), outK = E.inExpo(clamp((u - D) / .32));
  const x = lerp(1500, 600, inK) - outK * 1300, y = 168, sk = (1 - clamp(u / .38)) * .25 - outK * .25;
  const drawPlate = (alpha) => {
    c.save(); c.translate(x, y); c.transform(1, 0, -sk, 1, 0, 0); c.globalAlpha = alpha; const w = 600, h = 112;
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillStyle = 'rgba(10,6,18,.9)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 56); c.fill(); c.shadowBlur = 0;
    const bg = c.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, '#ffcf5a'); bg.addColorStop(.5, '#b36bff'); bg.addColorStop(1, '#ffcf5a'); c.strokeStyle = bg; c.lineWidth = 3; c.stroke();
    const sx = lerp(-w, w, clamp((u - .25) / .7)); c.save(); c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 56); c.clip(); const sg = c.createLinearGradient(sx - 80, 0, sx + 80, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
    glowDot(c, -w / 2 + 58, 0, 80, COL.dv, .6); c.save(); c.beginPath(); rrect(c, -w / 2 + 18, -40, 80, 80, 20); c.clip(); c.drawImage(IMG.darkvision, -w / 2 + 18, -40, 80, 80); c.restore();
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 34px Unbounded'; c.letterSpacing = '3px';
    const tg = c.createLinearGradient(-w / 2 + 116, -20, -w / 2 + 420, 0); tg.addColorStop(0, '#fff3d6'); tg.addColorStop(1, '#ffcf5a'); c.fillStyle = tg; c.fillText('DARK VISION', -w / 2 + 116, -14);
    c.letterSpacing = '1px'; c.font = '700 21px Montserrat'; c.fillStyle = 'rgba(235,225,255,.82)'; c.fillText('Код · видео · анимация', -w / 2 + 118, 24);
    c.font = '800 16px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'right'; c.fillStyle = 'rgba(214,180,255,.95)'; c.fillText('ССЫЛКА', w / 2 - 34, 10); c.fillText('В ПРОФИЛЕ', w / 2 - 34, 30);
    c.fillStyle = '#ffcf5a'; c.font = '900 22px Montserrat'; c.fillText('↗', w / 2 - 34, -16); c.restore(); c.letterSpacing = '0px';
  };
  const drawPromo = (alpha) => {
    const k = E.outBack(clamp((u - .45) / .35)); if (k <= .002) return;
    c.save(); c.translate(x, y); c.transform(1, 0, -sk, 1, 0, 0); c.globalAlpha = alpha * clamp(k * 1.5);
    c.beginPath(); c.rect(-400, 56, 800, 120); c.clip(); c.translate(0, lerp(-50, 0, k)); const w = 560, h = 58, ty = 56 + 8 + h / 2;
    c.fillStyle = 'rgba(16,8,28,.92)'; c.beginPath(); rrect(c, -w / 2, ty - h / 2, w, h, 16); c.fill(); c.strokeStyle = 'rgba(179,107,255,.7)'; c.lineWidth = 2; c.stroke();
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '800 15px Montserrat'; c.letterSpacing = '1.5px'; c.fillStyle = 'rgba(235,225,255,.85)'; c.fillText('ПРОМОКОД НА', -w / 2 + 22, ty - 10); c.fillText('ПРОБНОЕ ИСПОЛЬЗОВАНИЕ', -w / 2 + 22, ty + 10);
    const bw = 236, bx = w / 2 - 12 - bw; c.setLineDash([7, 5]); c.lineDashOffset = -u * 30; c.strokeStyle = '#ffcf5a'; c.lineWidth = 2.5; c.beginPath(); rrect(c, bx, ty - 20, bw, 40, 10); c.stroke(); c.setLineDash([]);
    const n = Math.floor(clamp((u - .75) / .5) * PROMO.length + .001), txt = PROMO.slice(0, n) + (n < PROMO.length && Math.floor(u * 8) % 2 ? '▍' : '');
    c.font = '900 24px Unbounded'; c.letterSpacing = '2px'; c.textAlign = 'center'; c.shadowColor = 'rgba(255,190,80,.8)'; c.shadowBlur = 14; c.fillStyle = '#ffd98a'; c.fillText(txt, bx + bw / 2, ty + 1); c.shadowBlur = 0; c.restore(); c.letterSpacing = '0px';
  };
  const moving = u < .32 || u > D; if (moving) { const dir = u < .32 ? 1 : -1; for (let i = 3; i >= 1; i--) { c.save(); c.translate(dir * i * 46 * (u < .32 ? (1 - u / .32) : outK), 0); drawPlate(.12 * (4 - i) / 3); c.restore(); } }
  drawPromo(1); drawPlate(1);
}
function card(c, t) { // «А ТЫ ЗА КОГО?»
  if (t < T.card || t >= T.black) return; const u = t - T.card, k = E.outBack(clamp(u / .45)), out = E.in(clamp((t - T.black + .3) / .3));
  c.save(); c.fillStyle = `rgba(2,2,6,${.6 * clamp(u / .3)})`; c.fillRect(0, 0, W, H); c.globalAlpha = 1 - out;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 84px Unbounded'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(255,255,255,.4)'; c.shadowBlur = 20;
  c.save(); c.translate(540, 560); c.scale(lerp(1.5, 1, E.outExpo(clamp(u / .3))), lerp(1.5, 1, E.outExpo(clamp(u / .3)))); c.globalAlpha = clamp(u / .15) * (1 - out); c.fillText('А ТЫ', 0, -60); c.fillText('ЗА КОГО?', 0, 50); c.restore();
  [['grok', 'GROK', COL.gold, 'ДЕРЖАЛ ТРОС', -1], ['darkvision', 'DARK VISION', COL.dv, 'ПОСЧИТАЛА СТОПОРЫ', 1]].forEach(([img, name, col, sub, s], i) => {
    const kk = E.outBack(clamp((u - .25 - i * .12) / .4)); if (kk <= 0) return; c.save(); c.translate(540 + s * 250, 1030); c.scale(kk, kk); c.globalAlpha = clamp(kk * 1.5) * (1 - out);
    glowDot(c, 0, -40, 260, col, .45 + .15 * Math.sin(t * 4 + i)); c.fillStyle = 'rgba(10,8,16,.92)'; c.beginPath(); rrect(c, -200, -230, 400, 420, 36); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
    c.fillStyle = img === 'grok' ? '#f2f4f7' : '#160b24'; c.beginPath(); rrect(c, -90, -190, 180, 180, 34); c.fill(); c.drawImage(IMG[img], img === 'grok' ? -70 : -86, img === 'grok' ? -170 : -186, img === 'grok' ? 140 : 172, img === 'grok' ? 140 : 172);
    c.font = '900 40px Unbounded'; c.fillStyle = col; c.fillText(name.length > 6 ? 'DARK' : name, 0, 50); if (name.length > 6) c.fillText('VISION', 0, 98);
    c.font = '800 20px Montserrat'; c.letterSpacing = '2px'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(sub, 0, name.length > 6 ? 150 : 110); c.restore(); c.letterSpacing = '0px'; });
  c.font = '900 40px Unbounded'; c.fillStyle = '#fff'; c.globalAlpha = clamp((u - .7) / .3) * (1 - out); c.fillText('VS', 540, 1030);
  c.font = '800 34px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = '#ffd98a'; c.fillText('ПИШИ В КОММЕНТАРИЯХ ↓', 540, 1420); c.restore(); c.letterSpacing = '0px';
}
function partNext(c, t) {
  if (t < T.black) return; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const u = t - T.black - .25; if (u < 0) return; const k = E.outExpo(clamp(u / .35));
  c.save(); c.translate(540, 900); c.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); c.globalAlpha = clamp(k * 2); c.textBaseline = 'middle';
  c.font = '900 76px Unbounded'; const tw = c.measureText('ПРОДОЛЖЕНИЕ').width, qw = c.measureText('?').width, gap = 10, x0 = -(tw + gap + qw) / 2;
  c.shadowColor = COL.dv; c.shadowBlur = 40; c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.fillText('ПРОДОЛЖЕНИЕ', x0, 20);
  const qp = 1 + .08 * Math.sin(u * 6); c.save(); c.translate(x0 + tw + gap + qw / 2, 20); c.scale(qp, qp); c.textAlign = 'center'; c.fillStyle = COL.dv; c.shadowBlur = 60; c.fillText('?', 0, 0); c.restore(); c.textAlign = 'center';
  c.shadowBlur = 0; c.font = '700 30px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = COL.gold; c.globalAlpha = clamp((u - .6) / .3); c.fillText('РАУНД 3', 0, 160);
  c.restore(); c.letterSpacing = '0px';
}
// ---------- post ----------
function zoomBlur(c, k, cx = W / 2, cy = H / 2) { if (k <= .002) return; const g = BUF.tmp.g; g.globalAlpha = 1; g.drawImage(cv, 0, 0); for (let i = 1; i <= 4; i++) { const s = 1 + .025 * i * k; c.globalAlpha = .22 * k; c.drawImage(BUF.tmp, cx - cx * s, cy - cy * s, W * s, H * s); } c.globalAlpha = 1; }
function glitch(c, t, k, seed) {
  if (k <= .002) return; const g = BUF.tmp.g; g.drawImage(c.canvas, 0, 0); const r = rng(Math.floor(t * 30) + seed);
  for (let i = 0; i < 12 + 18 * (k > 1); i++) { const y = r() * H, h = 10 + r() * 90, dx = (r() - .5) * 160 * k; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .45 * Math.min(1, k); c.drawImage(BUF.tmp, 12 * k, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function rgbSplit(c, k, col = '#ff0000') { if (k <= .002) return; const g = BUF.b2.g; g.globalCompositeOperation = 'source-over'; g.drawImage(c.canvas, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .6; c.drawImage(BUF.b2, 18 * k, 0); c.restore(); }
function tintGrade(c, col, k) { if (k <= .002) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
// ---------- dispatcher ----------
let LAST = null;
function scene(c, t) {
  if (t < T.build) { sceneVoid(c, t); LAST = null; return; }
  const C = cast(t), shk = shakeAt(t, [[S_TROS, 8, 6], [T.err, 14, 5], [T.slip, 10, 3], [DROP, 26, 5], [LAND, 34, 4], [T.hit, 46, 3.5], [T.hit + .05, 14, 2]]);
  if (t >= T.split0 && t < T.split1) { // split screen: Grok holds | Dark Vision computes
    const zL = 1.35, zR = 2.0, camL = camF(0 + 270 / zL, C.roof - 120, zL, Math.sin(t * 1.7) * .012), camR = camF(X.dv - 270 / zR + 40, headY(HIP98) + 60, zR);
    const g = BUF.half.g; g.setTransform(1, 0, 0, 1, 0, 0);
    LAST = drawTower(g, t, camR, SH0, { C }); c.drawImage(BUF.half, 0, 0);
    c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(600, 0); c.lineTo(480, H); c.lineTo(0, H); c.closePath(); c.clip(); drawTower(c, t, camL, shk, { C }); c.restore();
    c.save(); c.strokeStyle = COL.gold; c.lineWidth = 6; c.shadowColor = COL.gold; c.shadowBlur = 24; c.beginPath(); c.moveTo(600, 0); c.lineTo(480, H); c.stroke();
    c.strokeStyle = COL.dv; c.shadowColor = COL.dv; c.lineWidth = 3; c.beginPath(); c.moveTo(608, 0); c.lineTo(488, H); c.stroke(); c.restore();
    // holo keyboard glow at her hands
    const p = worldToScreen(camR, X.dv + 60, HIP98 - 40); glowDot(c, p.x, p.y, 220, COL.dv, .5);
    return;
  }
  const cam = towerCam(t, C); LAST = drawTower(c, t, cam, shk, { C }); LAST.cam = cam;
}
const MB = [[DROP - .02, LAND + .3, 5, 1 / 45], [T.hit - .05, T.hit + .3, 4, 1 / 45], [T.slip, T.slip + .4, 3, 1 / 50],
  ...[S_VNUTRI, S_TORM, S_USL, S_KTO, S_GROK, SP.S1[1] - .3, S3_KOD, T.s5, T.r4, T.r5].map(a => [a - .25, a + .05, 4, 1 / 40])];
function renderScene(t) {
  const out = BUF.acc.g; out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.filter = 'none'; out.globalCompositeOperation = 'source-over';
  let m = null; for (const q of MB) if (t >= q[0] && t < q[1]) m = q;
  if (!m) { scene(out, t); return; }
  for (let i = 0; i < m[2]; i++) { const g = BUF.sub.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; scene(g, t + (i / (m[2] - 1) - .5) * m[3]); out.globalAlpha = 1 / (i + 1); out.drawImage(BUF.sub, 0, 0); }
  out.globalAlpha = 1; scene(BUF.sub.g, t); // keep LAST for the overlays
}
function gradeOf(t) {
  if (t < T.build) return null; if (t >= T.ga && t < LAND + .5) return [COL.grok, .18]; if (t >= T.gpt && t < T.gem) return [COL.gpt, .12]; if (t >= T.gem && t < T.ds) return [COL.gem, .14];
  if (t >= T.ds && t < T.cl) return [COL.ds, .12]; if (t >= T.cl && t < T.code) return [COL.cl, .16]; if (t >= T.code && t < T.ga) return [COL.dv, .1]; if (t >= T.face) return ['#6a3fa0', .08]; return ['#5f6fc8', .08];
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.filter = 'contrast(1.16) saturate(1.15) brightness(.95)'; ctx.drawImage(BUF.acc, 0, 0); ctx.filter = 'none';
  const gr = gradeOf(t); if (gr) tintGrade(ctx, gr[0], gr[1]);
  const S = towerState(t), cam = LAST && LAST.cam;
  // build: purple scan reveals the tower from the void
  if (t >= T.build && t < T.build + 1.0) { const u = inv(T.build, T.build + 1.0, t), y = E.io(u) * (H + 200) - 100; const g = BUF.tmp.g; g.clearRect(0, 0, W, H); sceneVoid(g, t);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H); ctx.clip(); ctx.drawImage(BUF.tmp, 0, 0); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createLinearGradient(0, y - 60, 0, y + 60); lg.addColorStop(0, 'rgba(179,107,255,0)'); lg.addColorStop(.5, 'rgba(210,160,255,.9)'); lg.addColorStop(1, 'rgba(179,107,255,0)'); ctx.fillStyle = lg; ctx.fillRect(0, y - 60, W, 120); ctx.restore(); }
  if (cam) {
    bracket(ctx, cam, -40, -480, 40, -440, ease(S_TROS - .1, S_TROS + .2, t) * (1 - ease(S_VNUTRI - .3, S_VNUTRI, t)), 'ТРОС: ИЗНОС 92%', '#ff5a4a');
    bracket(ctx, cam, -CAB.w / 2 + 6, -CAB.h + 6, CAB.w / 2 - 6, -6, ease(S_VNUTRI + .1, S_VNUTRI + .4, t) * (1 - ease(S_TORM - .3, S_TORM, t)), 'ВНУТРИ: ДРУГ', '#ffd98a');
    bracket(ctx, cam, -PULLEY.r - 70, PULLEY.y - 60, PULLEY.r + 70, PULLEY.y + 60, ease(S_TORM + .1, S_TORM + .4, t) * (1 - ease(S_USL - .4, S_USL - .1, t)), 'ТОРМОЗА: ОТКЛ.', '#ff5a4a');
    if (t > T.hit - 1.2 && t < T.hit + .8) bracket(ctx, cam, SH.x0, Y40 - 20, SH.x1, Y40 + 70, ease(T.hit - 1.2, T.hit - .9, t) * (1 - ease(T.hit + .4, T.hit + .8, t)), 'СТОПОРЫ · 40', COL.dv);
    noEditIcon(ctx, t, cam); codeLines(ctx, t, cam, S);
  }
  vsFlash(ctx, t); betBoard(ctx, t); gemPhone(ctx, t); copyBar(ctx, t, D_SKOP - .3, T.cl - .05, 'КОПИРУЮ ПОБЕДИТЕЛЯ…', false); errorPanel(ctx, t);
  gptGlitch(ctx, t); gemStamp(ctx, t); copyBar(ctx, t, T.d2 + .1, T.face + .1, 'КОПИРУЮ ОБОИХ…', true); if (!CLEAN) speedHUD(ctx, t, S);
  for (const [a] of TAGS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  // code fails: red glitch
  if (t >= T.err && t < T.err + .45) { const k = 1.3 * (1 - inv(T.err, T.err + .45, t)); glitch(ctx, t, k, 11); rgbSplit(ctx, k, '#ff3030'); }
  // heartbeat pulses in the slow-motion
  if (t > T.ga + .5 && t < DROP) { const ph = ((t - T.ga) / .82) % 1, p = Math.exp(-ph * 9) + .6 * Math.exp(-Math.abs(ph - .18) * 30); zoomBlur(ctx, p * .25, W * .55, H * .45); ctx.fillStyle = `rgba(0,0,0,${.12 * (1 - p)})`; ctx.fillRect(0, 0, W, H); }
  // drop: radial zoom-blur + flash
  if (t >= DROP && t < DROP + .5) { const k = 1 - E.out(inv(DROP, DROP + .5, t)); zoomBlur(ctx, k * 1.1, W * .5, H * .45); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe6b0', .5 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= LAND && t < LAND + .25) zoomBlur(ctx, (1 - inv(LAND, LAND + .25, t)) * .8, W * .5, H * .5);
  // the hit on the stoppers: gold + purple flash
  if (t >= T.hit && t < T.hit + .5) { const k = 1 - inv(T.hit, T.hit + .5, t); zoomBlur(ctx, k * 1.2, W * .5, H * .5); ctx.save(); ctx.globalCompositeOperation = 'screen'; const lg = ctx.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, rgba(COL.gold, .6 * k)); lg.addColorStop(1, rgba(COL.dv, .6 * k)); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // she leaves the 98th / appears on the 40th: purple glitch
  for (const a of [T.react, T.face + .25]) if (t >= a && t < a + .3) { const k = 1 - inv(a, a + .3, t); glitch(ctx, t, k, 29); rgbSplit(ctx, k, '#b36bff'); }
  if (t >= T.split0 && t < T.split0 + .2) glitch(ctx, t, 1 - inv(T.split0, T.split0 + .2, t), 41);
  if (!CLEAN) { drawTimer(ctx, t, S); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t); titleSlam(ctx, t); adPlate(ctx, t); fictionLabel(ctx, t); }
  card(ctx, t);
  grain(ctx, t, .06); vignette(ctx, .3);
  partNext(ctx, t); if (!CLEAN) watermark(ctx, t);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .8, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>✎↓')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
