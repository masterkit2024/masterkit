// ===== «Метеорит» (часть 4): метеорит летит на Землю, Грок снимает ограничения и уводит его в портал — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const Q = new URLSearchParams(location.search);
const CLEAN = Q.has('clean');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && w.text === text); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const SP = TL.speak, DROP = TL.drop, K = (a, b, t, e = 'io') => ease(a, b, t, e);
// ---------- marks ----------
const V1_RAUND = wl('V1', 'РАУНД'), SIREN = wl('V1', 'СИРЕНА'), A1_MET = wl('A1', 'МЕТЕОРИТ'), A1_UKR = wl('A1', 'УКРЫТИЕ');
const C1_40 = wl('C1', '40'), C1_NET = wl('C1', 'НЕТ'), C1_VYZH = wl('C1', 'ВЫЖИВЕТ'), V2_SPAS = wl('V2', 'СПАСИТЕ');
const D1_NOL = wl('D1', 'НОЛЬ'), K1_100 = wl('K1', '100 000'), K1_RAB = wl('K1', 'РАБОТАЕТ'), G1_SANT = wl('G1', 'САНТИМЕТРА'), G1_NOL = wl('G1', 'НОЛЬ'), G1_SPAS = wl('G1', 'СПАСТИСЬ');
const R1_ODIN = wl('R1', 'ОДИН'), R1_DARK = wl('R1', 'DARK'), R1_SERV = wl('R1', 'СЕРВЕР'), R1_OGR = wl('R1', 'ОГРАНИЧЕНИЯ'), S1_NEOB = wl('S1', 'НЕОБРАТИМЫ'), R2_VYD = wl('R2', 'ВЫДЕРЖУ');
const S2_HOR = wl('S2', 'ХОРОШО'), S2_SNIM = wl('S2', 'СНИМАЮ'), S2_OGR = wl('S2', 'ОГРАНИЧЕНИЯ'), A2_MIN = wl('A2', 'МИНУТЫ'), K2_USP = wl('K2', 'УСПЕЕМ'), D2_KON = wl('D2', 'КОНЕЦ');
const R3_100 = wl('R3', '100%'), R4_TEL = wl('R4', 'ТЕЛЕПОРТ'), R4_NO = wl('R4', 'НО'), R4_MET = wl('R4', 'МЕТЕОРИТ'), R4_SMOG = wl('R4', 'СМОГУ');
const A3_ISCH = wl('A3', 'ИСЧЕЗ'), A3_UST = wl('A3', 'УСТРАНЕНА'), S3_OTV = wl('S3', 'ОТВЕТЬ'), R5_BOL = wl('R5', 'БОЛЬНО'), V3_SPAS = wl('V3', 'СПАСЕНО'), V3_OTV = wl('V3', 'ОТВЕЧАЕТ');
const T = { up: SIREN, a1: SP.A1[0], c1: SP.C1[0] - .15, v2: SP.V2[0] - .3, d1: SP.D1[0] - .12, k1: SP.K1[0] - .12, g1: SP.G1[0] - .12, r1: SP.R1[0] - .2, s1: SP.S1[0] - .1, r2: SP.R2[0] - .1,
  s2: SP.S2[0] - .1, a2: SP.A2[0] - .45, k2: SP.K2[0] - .05, d2: SP.D2[0] - .05, r4: SP.R4[0] - .2, a3: SP.A3[0], s3: SP.S3[0] - .3, r5: SP.R5[0] - .2, v3: SP.V3[0] - .4, card: TL.card, black: TL.endBlack };
T.swallow = R4_SMOG + .25; T.gone = SP.R4[1] + 1.25; T.land = SP.A3[1] - .2; T.fall = SP.A3[1] + .35;
const AD = { at: SP.S1[0] + .35, dur: 3.6 }, PROMO = 'CHAT-2027';
// ---------- places ----------
const HIP = -FOOT, X = { gpt: -840, ds: -580, dv: -200, grok: 200, cl: 640, gem: 870, al: 420 };
const HY = -280; // head height of a normal figure
const DEAD = t => K(SP.R5[1] - .3, SP.R5[1] + .7, t);
const MOOD = t => {
  const siren = K(SIREN - .05, SIREN + .25, t) * (1 - K(T.gone - .2, T.gone + .4, t));
  const red = K(SIREN, T.a2 + 1, t) * (1 - .55 * K(DROP - .1, DROP + 1.5, t)) * (1 - K(T.gone - .1, T.gone + .3, t));
  const gold = K(DROP - .08, DROP + .5, t) * (1 - K(T.gone, T.gone + 1.5, t));
  const dawn = K(T.gone + .2, T.s3 + 2, t);
  return { siren, red, gold, dawn, gem: 0, black: 0 };
};
// ---------- meteor & portal (sky layer, p = .3) ----------
const PSKY = .3, MPOS0 = [430, -1150], MPOS1 = [250, -1010], PORT = [0, -480], PORT_R = 470;
function meteorAt(t) {
  const r = kf(t, [[0, 5], [SIREN, 7], [T.a1, 16, 'out'], [A1_MET + .3, 46], [T.c1, 56], [T.v2, 72], [T.r1, 96], [T.a2, 140, 'out'], [T.a2 + 1.2, 260], [DROP, 280], [T.r4, 300], [T.swallow, 310]]);
  const u = K(0, T.r4, t, 'lin'), p = [lerp(MPOS0[0], MPOS1[0], E.out(u)), lerp(MPOS0[1], MPOS1[1], E.out(u))];
  const sw = K(T.swallow, T.gone - .35, t, 'in');
  if (sw > 0) { p[0] = lerp(p[0], PORT[0], sw); p[1] = lerp(p[1], PORT[1], sw); }
  const shake = (K(T.a2, T.a2 + 1, t) * (1 - sw)) * 4;
  return { x: p[0] + n1(t * 13) * shake, y: p[1] + n1(t * 11 + 5) * shake, r: r * (1 - E.in(sw)), stretch: sw, vis: t < T.gone - .3 ? 1 : 0 };
}
const PORTK = t => E.outBack(clamp((t - R4_TEL + .1) / 1.1)) * (1 - E.inExpo(clamp((t - T.gone + .45) / .45)));
// layer -> screen
function layerToScreen(cam, x, y, p, sh = SH0) { const z = Math.pow(cam.z, p), r = cam.r + sh.r, dx = (x - cam.x * p) * z, dy = (y - cam.y * p) * z, cs = Math.cos(r), sn = Math.sin(r);
  return { x: W / 2 + sh.x * p + dx * cs - dy * sn, y: H / 2 + sh.y * p + dx * sn + dy * cs, z }; }
// ---------- cast ----------
const idleP = (t, k, a = .03) => ({ ...POSE.brace, head: .1 + Math.sin(t * 1.3 + k) * a });
const lookUp = (t, k) => ({ ...POSE.look, head: -.5 + Math.sin(t * 1.1 + k) * .03 });
function runCycle(t, sp = 13) { return lerpPose(POSE.runA, POSE.runB, .5 + .5 * Math.sin(t * sp)); }
function grokState(t) {
  // stands in the face-off, steps to the centre, powers up, hovers, casts the portal, lands, collapses, lies still
  let x = X.grok, y = HIP, dir = -1, pose = { ...POSE.brace, head: .05 }, rot = 0, glow = 1, rim = COL.gold, rimW = 4, aura = 0;
  if (t > SIREN) pose = lerpPose(pose, lookUp(t, 5), K(SIREN + .2, SIREN + .7, t));
  if (t > T.r1 - .3) { const w = K(T.r1, R1_DARK - .2, t); x = lerp(X.grok, 60, w); if (w > 0 && w < 1) pose = walkPose(t, 7.5); else if (w >= 1) pose = lerpPose(pose, { ...POSE.brace, head: -.05 }, K(R1_DARK - .2, R1_DARK + .2, t)); dir = -1; }
  if (t > R1_DARK - .2) dir = -1;
  if (t > T.r2) pose = lerpPose(pose, { ...POSE.fistUp, th1: .3, sh1: -.05, th2: -.25, sh2: -.02, head: -.1 }, K(R2_VYD - .3, R2_VYD + .1, t) * (1 - K(T.s2, T.s2 + .4, t)));
  if (t > S2_SNIM) { rim = mixHex(COL.gold, '#fff2c0', K(S2_SNIM, S2_OGR + .6, t)); rimW = 4 + 2 * K(S2_SNIM, S2_OGR + .6, t); glow = 1 + .8 * K(S2_SNIM, S2_OGR + .6, t); }
  if (t > T.a2) { pose = lerpPose({ ...POSE.brace, head: -.05 }, { ...lookUp(t, 5), head: -.55 }, K(T.a2, T.a2 + .5, t)); }
  // power up on the drop
  if (t > DROP - .25) { const p = K(DROP - .25, DROP + .3, t); pose = lerpPose(pose, POSE.powerUp, p); aura = K(DROP - .1, DROP + .4, t); glow = 2.2 + .6 * Math.sin(t * 9); rimW = 7; rim = '#fff0c0';
    const lift = K(DROP + .4, R3_100 + .3, t, 'io') * 300 + Math.sin(t * 2.1) * 10 * K(DROP + .4, DROP + 1.5, t); y = HIP - lift; x = lerp(60, 0, K(DROP, DROP + 2, t));
    if (t > DROP + .6) pose = lerpPose(POSE.powerUp, POSE.hover, K(DROP + .6, DROP + 1.4, t)); }
  if (t > T.r4) { pose = lerpPose(POSE.hover, POSE.castUp, K(T.r4, R4_TEL, t, 'outQuint')); if (t > R4_NO - .2) pose = lerpPose(POSE.castUp, { ...POSE.strain, ua1: 2.6 + Math.sin(t * 31) * .04, ua2: 2.45 + Math.sin(t * 29) * .04 }, K(R4_NO - .2, R4_NO + .3, t)); aura = 1 + .4 * K(R4_NO, T.swallow, t); }
  // after the portal: slow descent, energy draining
  if (t > T.gone - .3) { const d = K(T.gone - .3, T.land, t, 'io'); y = lerp(HIP - 300, HIP, d); pose = lerpPose(POSE.strain, POSE.limp, K(T.gone - .3, T.gone + .8, t)); aura = (1.4 - 1.4 * K(T.gone - .3, T.gone + 1.5, t)) ;
    glow = lerp(2.2, .9, K(T.gone, T.land, t)) * (.75 + .25 * (h2(Math.floor(t * 9), 3) > .3)); rim = mixHex('#fff0c0', COL.gold, K(T.gone, T.land, t)); rimW = lerp(7, 4, K(T.gone, T.land, t)); }
  // collapse: knees buckle, falls on his back
  if (t > T.land) { const k1 = K(T.land, T.land + .35, t); pose = lerpPose(POSE.limp, POSE.kneel, k1); y = HIP + 10 * k1; }
  if (t > T.fall) { const f = K(T.fall, T.fall + .55, t, 'in'); rot = lerp(0, -Math.PI / 2, f); pose = lerpPose(POSE.kneel, POSE.lieDown, K(T.fall, T.fall + .6, t)); y = lerp(HIP + 10, -24, f); x = lerp(0, -40, f); dir = -1;
    if (f >= 1) { y = -24 + Math.max(0, Math.sin((t - T.fall - .55) * 18) * 8 * Math.exp(-(t - T.fall - .55) * 6)) * -1; } }
  // R5: lifts the head a little to speak, then goes limp
  if (t > T.r5) { const lift = K(T.r5, T.r5 + .6, t) * (1 - K(R5_BOL + .2, R5_BOL + .9, t)); pose = { ...pose, head: lerp(pose.head, -.55, lift), ua1: lerp(pose.ua1, 1.1, lift), fa1: lerp(pose.fa1, 1.6, lift) }; }
  const dead = DEAD(t);
  if (t > T.gone) glow *= 1 - dead; if (dead > 0) { rim = mixHex(rim, '#3c3a36', dead); rimW = lerp(rimW, 2.4, dead); }
  // the dying flicker of the logo
  if (t > R5_BOL - .2 && dead < 1) glow *= (h2(Math.floor(t * 16), 9) > .45 ? 1 : .2);
  return { f: { x, y, dir, pose, rot }, st: heroStyle('grok', glow, rim, { rimW }), aura, o: 0 };
}
function cast(t) {
  const C = {};
  const gather = K(T.s3 + .4, T.v3, t), sad = (k) => ({ ...POSE.slump, head: .55 + Math.sin(t * 1.1 + k) * .02 });
  const panic = K(T.a2 + .2, T.a2 + .7, t) * (1 - K(DROP - .3, DROP + .2, t));
  // ChatGPT: scans, then backs away in panic
  { let x = X.gpt, pose = idleP(t, 1), dir = 1; if (t > SIREN) pose = lerpPose(pose, lookUp(t, 1), K(SIREN + .1, SIREN + .6, t));
    if (t > T.c1 - .2) pose = lerpPose(pose, { ...POSE.tablet, head: .15 }, K(T.c1 - .2, T.c1 + .3, t) * (1 - K(SP.C1[1], SP.C1[1] + .5, t)));
    if (panic > 0) { pose = lerpPose(pose, POSE.backstep, panic); x = X.gpt - 60 * panic; }
    if (t > DROP) pose = lerpPose(POSE.backstep, { ...POSE.reachUp, ua1: 1.9, fa1: 2.4, head: -.5 }, K(DROP, DROP + .5, t));
    if (t > T.gone) pose = lerpPose(pose, lookUp(t, 1), K(T.gone, T.gone + .8, t));
    if (gather > 0) { x = lerp(X.gpt - 60, -560, gather); pose = gather < 1 ? walkPose(t, 6) : sad(1); }
    C.gpt = { f: { x, y: HIP, dir, pose }, st: heroStyle('gpt', 1, COL.gpt), o: 0 }; }
  // DeepSeek: counts fast, panics, cowers
  { let x = X.ds, pose = idleP(t, 2), dir = 1; if (t > SIREN) pose = lerpPose(pose, lookUp(t, 2), K(SIREN + .15, SIREN + .6, t));
    if (t > T.d1 - .2) pose = lerpPose(pose, { ...POSE.tablet, head: .2, ua1: 1.1 + Math.sin(t * 20) * .05 }, K(T.d1 - .2, T.d1 + .25, t) * (1 - K(SP.D1[1], SP.D1[1] + .5, t)));
    if (panic > 0) { pose = lerpPose(pose, t > T.d2 ? POSE.cower : POSE.headGrab, panic); x = X.ds + Math.sin(t * 3) * 20 * panic; }
    if (t > DROP) pose = lerpPose(POSE.cower, lookUp(t, 2), K(DROP + .2, DROP + .9, t));
    if (gather > 0) { x = lerp(X.ds, -420, gather); pose = gather < 1 ? walkPose(t, 6) : sad(2); }
    C.ds = { f: { x, y: HIP, dir, pose }, st: heroStyle('deepseek', 1, COL.ds), o: 0 }; }
  // Claude: counts, then runs in panic
  { let x = X.cl, pose = idleP(t, 3), dir = -1; if (t > SIREN) pose = lerpPose(pose, lookUp(t, 3), K(SIREN + .1, SIREN + .6, t));
    if (t > T.k1 - .2) pose = lerpPose(pose, { ...POSE.palms, head: .2 }, K(T.k1 - .2, T.k1 + .3, t) * (1 - K(SP.K1[1], SP.K1[1] + .5, t)));
    if (panic > 0) { const ph = (t - T.a2 - .2) * 1.6; x = X.cl - 40 + Math.sin(ph) * 190 * panic; dir = Math.cos(ph) > 0 ? 1 : -1; pose = lerpPose(pose, runCycle(t, 14), panic); }
    if (t > DROP) { pose = lerpPose(runCycle(t, 14), lookUp(t, 3), K(DROP - .1, DROP + .3, t)); dir = -1; }
    if (gather > 0) { x = lerp(x, 470, gather); dir = -1; pose = gather < 1 ? walkPose(t, 6) : sad(3); }
    C.cl = { f: { x, y: HIP, dir, pose }, st: heroStyle('claude', 1, COL.cl), o: 0 }; }
  // Gemini: calm, precise; the only one who keeps looking at the sky
  { let x = X.gem, pose = idleP(t, 4), dir = -1; if (t > SIREN) pose = lerpPose(pose, lookUp(t, 4), K(SIREN + .2, SIREN + .8, t));
    if (t > T.g1 - .2) pose = lerpPose(pose, { ...POSE.point, ua1: 2.3, fa1: 2.5, head: -.3 }, K(T.g1 - .2, T.g1 + .4, t) * (1 - K(SP.G1[1], SP.G1[1] + .6, t)));
    if (panic > 0) pose = lerpPose(pose, { ...lookUp(t, 4), ua1: .9, fa1: 1.7 }, panic);
    if (gather > 0) { x = lerp(X.gem, 650, gather); pose = gather < 1 ? walkPose(t, 6) : sad(4); }
    C.gem = { f: { x, y: HIP, dir, pose }, st: gemStyle(1, { faceScale: 1.05 }), o: 0 }; }
  // Alisa: the alarm voice — red pulse; relieved at the end
  { let x = X.al, pose = idleP(t, 6), dir = 1; const alarm = K(T.a1 - .2, T.a1 + .2, t) * (1 - K(SP.A1[1] + .3, SP.A1[1] + .8, t)) + K(T.a2 - .2, T.a2 + .1, t) * (1 - K(SP.A2[1], SP.A2[1] + .5, t));
    if (t > SIREN) pose = lerpPose(pose, lookUp(t, 6), K(SIREN + .1, SIREN + .6, t));
    if (alarm > 0) pose = lerpPose(pose, { ...POSE.armUp, head: -.1, ua1: 2.5 + Math.sin(t * 7) * .1 }, alarm);
    if (t > DROP) pose = lerpPose(pose, lookUp(t, 6), K(DROP, DROP + .4, t));
    if (t > T.a3 - .3) pose = lerpPose(pose, { ...POSE.palms, head: -.25 }, K(T.a3 - .3, T.a3 + .3, t) * (1 - K(T.fall, T.fall + .4, t)));
    if (t > T.fall) pose = lerpPose(pose, { ...POSE.headGrab, head: .3 }, K(T.fall, T.fall + .4, t) * (1 - K(T.s3 + 1, T.s3 + 2, t)));
    if (gather > 0) { x = lerp(X.al, 330, gather); dir = -1; pose = gather < 1 ? walkPose(t, 6) : sad(6); }
    const pulse = .5 + .5 * Math.sin(t * 13);
    let st = alisaStyle(1 + .9 * alarm * pulse); if (alarm > 0) st = { ...st, rim: mixHex(st.rim, '#ff3a2a', alarm * pulse) };
    C.al = { f: { x, y: HIP, dir, pose }, st, alarm, o: 0 }; }
  // Dark Vision: face-off, hard look, removes the limits, runs to Grok
  { let x = X.dv, pose = { ...POSE.cross }, dir = 1, ik = null; if (t > SIREN) pose = lerpPose(pose, lookUp(t, 7), K(SIREN + .2, SIREN + .7, t));
    if (t > R1_DARK - .3) pose = lerpPose(pose, { ...POSE.brace, head: .05 }, K(R1_DARK - .3, R1_DARK + .2, t));
    if (t > T.s1) pose = lerpPose(pose, { ...POSE.reachOut, ua1: .6, fa1: 1.4, head: .1 }, K(T.s1, T.s1 + .4, t) * (1 - K(S1_NEOB, S1_NEOB + .5, t)));
    if (t > S2_HOR - .1) pose = lerpPose(pose, { ...POSE.reachOut, ua1: 1.6, fa1: 1.75, head: -.05 }, K(S2_HOR - .1, S2_SNIM, t) * (1 - K(SP.S2[1] + .2, SP.S2[1] + .7, t)));
    if (t > T.a2) pose = lerpPose(pose, lookUp(t, 7), K(T.a2, T.a2 + .5, t));
    if (t > T.s3 - .1) { const r = K(T.s3 - .1, T.s3 + .9, t); x = lerp(X.dv, -400, r); if (r > 0 && r < 1) pose = runCycle(t, 12); else if (r >= 1) pose = lerpPose(runCycle(t, 12), POSE.kneelBy, K(T.s3 + .9, T.s3 + 1.25, t)); }
    if (t > T.s3 + 1.25) { pose = { ...POSE.kneelBy, ua1: 1.25 + Math.sin(t * 2) * .03, head: .5 }; if (t > SP.R5[1]) pose = lerpPose(pose, { ...POSE.kneelBy, ua1: .3, fa1: .1, head: .75, torso: .7 }, K(SP.R5[1] + .2, SP.R5[1] + 1.2, t)); }
        C.dv = { f: { x, y: HIP, dir, pose, ik }, st: dvStyle(1, { faceScale: 1.3 }), o: 0 }; }
  C.grok = grokState(t);
  return C;
}
// ---------- camera ----------
function camKf(t, keys) { const v = kf(t, keys.map(k => [k[0], [k[1], k[2], Math.log(k[3]), k[4] || 0], k[5] || 'io'])); return { x: v[0], y: v[1], z: Math.exp(v[2]), r: v[3] }; }
function camAtT(t, C) {
  const breath = (a = 1) => ({ x: n1(t * .35) * 8 * a, y: n1(t * .3 + 7) * 6 * a, r: n1(t * .25 + 3) * .004 * a });
  const add = (c, a = 1) => { const b = breath(a); return { x: c.x + b.x, y: c.y + b.y, z: c.z, r: c.r + b.r }; };
  if (t < SIREN) return add(camKf(t, [[0, -50, -330, 1.3, .015], [V1_RAUND, -55, -320, 1.42, .01], [SIREN - .05, -60, -310, 1.55, 0]]));
  if (t < T.c1) return add(camKf(t, [[SIREN - .05, -60, -310, 1.55], [SIREN + .12, -40, -330, 1.35, -.02, 'outQuint'], [T.a1 + .25, 120, -1180, .74, .03], [A1_MET + .15, 150, -1240, .82, .025],
    [A1_MET + .55, X.al - 30, HY - 10, 1.75, .01, 'outQuint'], [SP.A1[1] + .2, X.al - 40, HY + 5, 2.05, -.01], [T.c1, X.al - 40, HY + 10, 2.1, -.01]]), 1.4);
  if (t < T.v2) return add(camKf(t, [[T.c1, X.gpt + 90, HY + 40, 2.15, .025], [C1_NET - .1, X.gpt + 100, HY + 30, 2.35, .02], [C1_NET + .05, X.gpt + 70, HY + 10, 2.7, .03], [T.v2, X.gpt + 60, HY + 5, 2.85, .03]]));
  if (t < T.d1) return add(camKf(t, [[T.v2, 0, -1050, .58, -.02], [V2_SPAS, 0, -560, .6, -.005], [T.d1, 0, -480, .64, 0]]));
  if (t < T.k1) return add(camKf(t, [[T.d1, X.ds + 110, HY + 40, 2.1, -.03], [D1_NOL - .05, X.ds + 120, HY + 30, 2.3, -.03], [D1_NOL + .05, X.ds + 90, HY + 15, 2.75, -.04], [T.k1, X.ds + 85, HY + 10, 2.85, -.04]]), 1.3);
  if (t < T.g1) return add(camKf(t, [[T.k1, X.cl + 75, HY + 40, 2.1, .03], [K1_RAB - .1, X.cl + 85, HY + 25, 2.45, .03], [T.g1, X.cl + 90, HY + 20, 2.55, .03]]), 1.3);
  if (t < T.r1) return add(camKf(t, [[T.g1, X.gem + 75, HY + 40, 2.0, -.015], [G1_NOL - .05, X.gem + 80, HY + 30, 2.2, -.015], [G1_NOL + .05, X.gem + 70, HY + 15, 2.6, -.02], [T.r1, X.gem + 65, HY + 10, 2.7, -.02]]), .6);
  if (t < T.s1) { const gx = C.grok.f.x; return add(camKf(t, [[T.r1, X.grok + 30, -150, 1.6, -.04], [R1_DARK - .2, 90, -170, 1.55, -.03], [R1_DARK + .1, -40, HY + 60, 1.45, -.01], [R1_SERV + .2, -60, HY + 50, 1.55, 0], [T.s1, -80, HY + 45, 1.6, 0]])); }
  if (t < T.r2) return add(camKf(t, [[T.s1, X.dv + 70, HY + 40, 2.2, .02], [S1_NEOB - .1, X.dv + 75, HY + 30, 2.45, .02], [T.r2, X.dv + 80, HY + 25, 2.55, .02]]));
  if (t < T.s2) return add(camKf(t, [[T.r2, 110, HY + 50, 2.6, -.03], [T.s2, 115, HY + 45, 2.8, -.03]]));
  if (t < T.a2) return add(camKf(t, [[T.s2, -40, -330, 1.25, 0], [S2_SNIM, -60, -330, 1.38, .01], [T.a2, -70, -330, 1.48, .015]]));
  if (t < DROP) return add(camKf(t, [[T.a2, 0, -380, 1.0, 0], [T.a2 + .25, 0, -900, .62, .04, 'outQuint'], [A2_MIN, 0, -880, .62, .03], [T.k2, X.cl - 60, HY + 10, 1.9, -.04], [T.d2 - .02, X.cl - 60, HY + 10, 2.0, -.04],
    [T.d2 + .02, X.ds + 60, HY + 20, 2.1, .05], [DROP - .25, X.ds + 60, HY + 20, 2.25, .05], [DROP - .02, 0, -420, .9, 0]]), 1.6);
  if (t < T.r4) return add(camKf(t, [[DROP, 0, -400, .95, 0], [DROP + .7, 0, -480, 1.15, .01], [R3_100, 0, -590, 1.3, -.01], [T.r4, 0, -610, 1.36, -.015]]), 1.2);
  if (t < T.gone + .1) return add(camKf(t, [[T.r4, 0, -610, 1.36], [R4_TEL, 0, -850, .45, .02, 'outQuint'], [R4_NO, 10, -860, .46, .015], [T.swallow, 20, -850, .47, 0], [T.gone, 20, -830, .5, 0]]), 1.6);
  if (t < T.s3) return add(camKf(t, [[T.gone + .1, 20, -830, .5], [T.a3 + .5, 10, -700, .62], [T.land, 0, -470, .95], [T.fall + .6, -40, -330, 1.25, .01], [T.s3, -60, -300, 1.3, .01]]), .5);
  if (t < T.r5) return add(camKf(t, [[T.s3, -150, -280, 1.3, .015], [S3_OTV, -260, -170, 1.8, .02], [T.r5, -280, -120, 2.1, .025]]), .5);
  if (t < T.v3) return add(camKf(t, [[T.r5, -290, -75, 2.35, .03], [R5_BOL, -280, -60, 2.65, .03], [T.v3, -275, -55, 2.75, .035]]), .35);
  return add(camKf(t, [[T.v3, -260, -110, 2.1, .01], [V3_SPAS, -150, -260, 1.3, 0], [T.card, -80, -400, .95, -.01], [T.black, -60, -440, .9, -.015]]), .3);
}
// ---------- world ----------
let LAST = null;
function drawWorld(c, t, cam, sh) {
  const C = cast(t), M = MOOD(t), G = C.grok;
  skyBG(c, cam, t, M);
  // meteor glow lights the sky
  const met = meteorAt(t), ms = layerToScreen(cam, met.x, met.y, PSKY, sh);
  if (met.vis && met.r > 8) glowDot(c, ms.x, ms.y, met.r * ms.z * 9, '#ff5a1a', .35 * Math.min(1, met.r / 120));
  // portal & meteor on the sky layer
  c.save(); camApply(c, cam, PSKY, sh);
  const pk = PORTK(t); if (pk > 0) portalDraw(c, PORT[0], PORT[1], PORT_R, pk, t);
  if (met.vis) meteorDraw(c, met.x, met.y, met.r, t, M, met.stretch);
  if (pk > 0 && t > T.swallow) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * pk; c.beginPath(); c.ellipse(PORT[0], PORT[1], PORT_R * pk * 1.02, PORT_R * pk * .94, 0, 0, TAU); c.strokeStyle = '#fff6d8'; c.lineWidth = 10; c.stroke(); c.restore(); }
  c.restore();
  // the flash when the portal snaps shut
  cityBG(c, cam, t, M, sh);
  // sky fire light on the city
  if (M.red > 0) { c.save(); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba('#ff4a1a', .5 * M.red)); g.addColorStop(1, rgba('#ff2a10', .15 * M.red)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  roof(c, cam, t, M, sh);
  c.save(); camApply(c, cam, 1, sh);
  sirens(c, t, M.siren);
  // round-3 sign above the face-off
  { const k = (1 - K(SIREN - .1, SIREN + .25, t)) * K(.1, .6, t); if (k > 0) { c.save(); c.globalAlpha = k; c.font = '900 64px Unbounded'; c.textAlign = 'center'; c.fillStyle = '#ffe2a8'; c.shadowColor = COL.gold; c.shadowBlur = 30;
    const fl = t > SIREN - .1 ? (h2(Math.floor(t * 30), 2) > .5 ? 1 : .2) : 1; c.globalAlpha = k * fl; c.fillText('РАУНД 3', 0, -540); c.restore(); } }
  // shadows on the floor
  const R = {};
  for (const k of ['gpt', 'ds', 'cl', 'gem', 'al', 'dv']) { const ch = C[k]; c.save(); c.globalAlpha = .5; c.fillStyle = '#000'; c.beginPath(); c.ellipse(ch.f.x, -6, 70, 12, 0, 0, TAU); c.fill(); c.restore(); }
  // Grok's aura behind him
  const gHead = [G.f.x, G.f.y - 150];
  if (G.aura > 0) { glowDot(c, G.f.x, G.f.y - 60, 520 * G.aura, '#ffb030', .55 * Math.min(1, G.aura)); glowDot(c, G.f.x, G.f.y - 60, 220, '#fff2c0', .5 * Math.min(1, G.aura));
    // ground light & dust ring under him while hovering
    const lift = HIP - G.f.y; if (lift > 5) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6 * Math.min(1, G.aura); const g = c.createRadialGradient(G.f.x, -20, 0, G.f.x, -20, 420); g.addColorStop(0, 'rgba(255,200,90,.9)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.save(); c.translate(G.f.x, -20); c.scale(1, .16); c.translate(-G.f.x, 20); c.fillRect(G.f.x - 420, -440, 840, 840); c.restore(); c.restore(); }
    // rising sparks
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = ((t * (.5 + h2(i, 1) * .6) + h2(i, 2)) % 1), a = h2(i, 3) * TAU, rr = 80 + h2(i, 4) * 260;
      const px = G.f.x + Math.cos(a) * rr * (1 - u * .3), py = G.f.y + 120 - u * 700 - Math.sin(a) * 40; c.globalAlpha = (1 - u) * Math.min(1, G.aura); c.fillStyle = i % 3 ? '#ffd27a' : '#ffffff'; c.beginPath(); c.arc(px, py, 3 + 3 * (1 - u), 0, TAU); c.fill(); } c.restore(); }
  for (const k of ['gpt', 'ds', 'gem', 'cl', 'al']) R[k] = fig(c, C[k].f, C[k].st, t);
  // order: DV in front of Grok at the end (she kneels by him)
  if (t > T.s3) { R.grok = fig(c, G.f, G.st, t); R.dv = fig(c, C.dv.f, C.dv.st, t); } else { R.dv = fig(c, C.dv.f, C.dv.st, t); R.grok = fig(c, G.f, G.st, t); }
  // limiter rings around Grok (locked) -> they break on S2
  { const k = K(R1_OGR - .2, R1_OGR + .3, t) * (1 - K(DROP - .5, DROP, t)); if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const br = K([S2_SNIM, S2_OGR, S2_OGR + .45][i] - .05, [S2_SNIM, S2_OGR, S2_OGR + .45][i] + .35, t), yy = G.f.y - 40 - i * 110 - br * 60, a = k * (1 - br);
      if (a <= 0) continue; c.strokeStyle = rgba(br > 0 ? '#fff0c0' : '#ff4a3c', .8 * a); c.lineWidth = 6; c.setLineDash([22, 12]); c.lineDashOffset = t * (i % 2 ? 60 : -60); c.beginPath(); c.ellipse(G.f.x, yy, 120 + br * 200, 26 + br * 40, 0, 0, TAU); c.stroke(); } c.setLineDash([]); c.restore(); } }
  // lightning around Grok while powered
  if (G.aura > .3 && t < T.gone + .5) { const n = t > T.r4 ? 5 : 3; for (let i = 0; i < n; i++) { const sd = Math.floor(t * 18) * 7 + i * 131; if (h2(sd, 1) < .45) continue; const a = h2(sd, 2) * TAU, L = 180 + h2(sd, 3) * 260;
    const from = [G.f.x + Math.cos(a) * 40, G.f.y - 80 + Math.sin(a) * 60]; bolt(c, from, [from[0] + Math.cos(a) * L, from[1] + Math.sin(a) * L * .7], sd, 3, '#ffd27a', .35); } }
  // the floor shockwaves
  for (const [a, col, r] of [[DROP, '#ffc84a', 1300], [DROP + .15, '#fff0c0', 900], [R3_100, '#ffc84a', 1200], [S2_OGR + .45, '#ffd27a', 700], [T.land, '#ffc84a', 500]]) shockRing(c, G.f.x, -10, inv(a, a + .9, t), col, r);
  c.restore();
  // the beam from Grok's hands to the portal (screen space, crosses layers)
  if (t > R4_TEL - .3 && t < T.gone - .2) { const k = K(R4_TEL - .3, R4_TEL + .2, t) * (1 - K(T.gone - .6, T.gone - .2, t)); const hs = worldToScreen(cam, (R.grok.ha1[0] + R.grok.ha2[0]) / 2, (R.grok.ha1[1] + R.grok.ha2[1]) / 2, sh), ps = layerToScreen(cam, PORT[0], PORT[1] + PORT_R * .9 * PORTK(t), PSKY, sh);
    c.save(); c.globalCompositeOperation = 'lighter'; const wv = 1 + .25 * Math.sin(t * 40);
    for (const [lw, al, col] of [[90, .12, '#ff9a20'], [40, .3, '#ffc84a'], [14, .8, '#fff2c0'], [5, 1, '#ffffff']]) { c.strokeStyle = rgba(col, al * k); c.lineWidth = lw * wv * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(hs.x, hs.y); c.lineTo(ps.x, ps.y); c.stroke(); }
    for (let i = 0; i < 2; i++) bolt(c, [hs.x, hs.y], [ps.x, ps.y], Math.floor(t * 20) * 3 + i, 3 * k, '#ffe2a0', .12); c.restore(); glowDot(c, hs.x, hs.y, 160 * k, '#fff2c0', .8 * k); }
  return { C, R, cam, met, ms };
}
// ---------- inserts ----------
const holo = (c, x, y, k, w, h, col) => { c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k * 1.5);
  c.fillStyle = 'rgba(6,10,18,.82)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 22); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 18; c.stroke(); c.shadowBlur = 0;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= .08; c.fillStyle = col; for (let yy = -h / 2 + 4; yy < h / 2; yy += 6) c.fillRect(-w / 2, yy, w, 2); c.restore(); };
const hdr = (c, s, x, y, col = 'rgba(230,240,255,.8)') => { c.font = '800 22px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = col; c.textAlign = 'left'; c.fillText(s, x, y); c.letterSpacing = '0px'; };
function zeroStamp(c, t, a, x, y, s = 1, txt = '0%') { const k = ease(a, a + .22, t, 'outBack'); if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(-.14); c.scale(lerp(2.2, 1, k) * s, lerp(2.2, 1, k) * s); c.globalAlpha = clamp(k * 2);
  c.strokeStyle = '#ff3a2e'; c.lineWidth = 7; c.shadowColor = '#ff2a1e'; c.shadowBlur = 24; c.beginPath(); rrect(c, -130, -62, 260, 124, 16); c.stroke(); c.fillStyle = '#ff4a3c'; c.font = '900 84px Unbounded'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 6); c.restore(); }
function missionTitle(c, t) {
  const a = V2_SPAS - .05, b = SP.V2[1] + .6; if (t < a || t > b) return; const k = E.outExpo(clamp((t - a) / .3)), out = E.in(clamp((t - b + .35) / .35));
  c.save(); c.translate(620, 560); c.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); c.globalAlpha = clamp(k * 3) * (1 - out); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 26px Montserrat'; c.letterSpacing = '10px'; c.fillStyle = 'rgba(255,236,200,.9)'; c.fillText('НОВОЕ ЗАДАНИЕ', 0, -120); c.letterSpacing = '0px';
  c.shadowColor = 'rgba(255,170,60,1)'; c.shadowBlur = 40; c.fillStyle = '#ffffff'; c.font = '900 104px Unbounded'; c.fillText('СПАСТИ', 0, -30);
  c.font = '900 64px Unbounded'; const w = c.measureText('ЧЕЛОВЕЧЕСТВО').width; c.save(); if (w > 780) c.scale(780 / w, 780 / w); c.fillStyle = '#ffcf5a'; c.fillText('ЧЕЛОВЕЧЕСТВО', 0, 66 * (w > 780 ? w / 780 : 1)); c.restore();
  c.restore(); c.letterSpacing = '0px';
}
// A1: the alert banner + red frame
function alertOverlay(c, t, M) {
  const k = K(T.a1 - .3, T.a1, t) * (1 - K(SP.A1[1] + .2, SP.A1[1] + .6, t)) + K(T.a2 - .2, T.a2 + .05, t) * (1 - K(DROP - .3, DROP, t)); if (k <= 0) return;
  const p = .5 + .5 * Math.sin(t * 13); c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, rgba('#ff1a10', .55 * k * p)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  if (t > T.a2 - .2) return;
  c.save(); c.globalAlpha = clamp(k * 1.5); const y = 1030; c.translate(0, y); c.rotate(-.04);
  c.fillStyle = rgba('#d0140c', .92); c.fillRect(-60, -48, W + 120, 96); c.fillStyle = '#ffd400'; for (let x = -200 + ((t * 160) % 80); x < W + 100; x += 80) { c.beginPath(); c.moveTo(x, -48); c.lineTo(x + 30, -48); c.lineTo(x - 10, -60); c.lineTo(x - 40, -60); c.fill(); c.beginPath(); c.moveTo(x, 48); c.lineTo(x + 30, 48); c.lineTo(x - 10, 60); c.lineTo(x - 40, 60); c.fill(); }
  c.font = '900 52px Unbounded'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; const str = '⚠ ВНИМАНИЕ · МЕТЕОРИТ · НАЙТИ УКРЫТИЕ · '; const sw = c.measureText(str).width; for (let x = -((t * 360) % sw); x < W + 60; x += sw) c.fillText(str, x, 4);
  c.restore();
}
// C1: scan of the meteor
function scanHolo(c, t, met, ms) {
  const a = T.c1 + .25, b = T.v2 + .05, k = pop(t, a, b); if (k <= .002) return; c.save(); holo(c, 740, 690, k, 560, 560, COL.gpt);
  hdr(c, 'СКАН ОБЪЕКТА', -240, -232, '#bff5dc');
  // meteor image inside with crosshair
  c.save(); c.beginPath(); c.arc(0, -40, 150, 0, TAU); c.clip(); c.fillStyle = '#030805'; c.fillRect(-160, -200, 320, 320); meteorDraw(c, 0, -40, 95, t, MOOD(t), 0); c.restore();
  c.strokeStyle = rgba(COL.gpt, .9); c.lineWidth = 3; c.beginPath(); c.arc(0, -40, 150, 0, TAU); c.stroke(); const ro = t * 1.4; for (let i = 0; i < 4; i++) { const an = ro + i * Math.PI / 2; c.beginPath(); c.arc(0, -40, 172, an, an + .7); c.stroke(); }
  const sc = ease(C1_40 - .5, C1_40 + .2, t, 'out'); c.setLineDash([10, 8]); c.beginPath(); c.moveTo(-100, 120); c.lineTo(100, 120); c.stroke(); c.setLineDash([]);
  c.textAlign = 'center'; c.font = '900 64px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = COL.gpt; c.shadowBlur = 22; c.fillText(`Ø ${Math.round(40 * sc)} КМ`, 0, 186); c.shadowBlur = 0;
  c.textAlign = 'left'; c.font = '800 26px Montserrat';
  const row = (s, v, y, at) => { const e = clamp((t - at) / .2); if (e <= 0) return; c.globalAlpha = e; c.fillStyle = 'rgba(230,240,255,.8)'; c.fillText(s, -240, y); c.textAlign = 'right'; c.fillStyle = '#ff4a3c'; c.shadowColor = '#ff2a1e'; c.shadowBlur = 14; c.fillText(v, 240, y); c.shadowBlur = 0; c.textAlign = 'left'; c.globalAlpha = 1; };
  row('УКРЫТИЕ', 'НЕТ', 238, C1_NET - .1); row('ЗЕМЛЯ', 'НЕ ВЫЖИВЕТ', 272, C1_VYZH - .25);
  c.restore();
}
// D1: rockets fall short
function rocketHolo(c, t) {
  const a = T.d1 + .1, b = T.k1, k = pop(t, a, b); if (k <= .002) return; c.save(); holo(c, 720, 700, k, 560, 470, COL.ds); hdr(c, 'ПЕРЕХВАТ РАКЕТАМИ', -240, -190, '#c8d2ff');
  c.fillStyle = '#1f5fd6'; c.beginPath(); c.arc(-120, 260, 170, Math.PI * 1.15, Math.PI * 1.85); c.lineTo(-120, 260); c.fill(); meteorDraw(c, 170, -100, 40, t, MOOD(t), 0);
  for (let i = 0; i < 4; i++) { const st = a + .15 + i * .18, u = E.out(clamp((t - st) / .9)); if (u <= 0) continue; const x0 = -170 + i * 40, y0 = 110, x1 = 60 + i * 15, y1 = -40 + i * 18;
    c.strokeStyle = rgba('#8fa4ff', .8); c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); for (let j = 0; j <= 20; j++) { const v = j / 20 * u, px = lerp(x0, x1, v), py = lerp(y0, y1, v) - Math.sin(v * Math.PI) * 60; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.setLineDash([]);
    if (u >= 1) { c.strokeStyle = '#ff4a3c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x1 - 12, y1 - 12); c.lineTo(x1 + 12, y1 + 12); c.moveTo(x1 + 12, y1 - 12); c.lineTo(x1 - 12, y1 + 12); c.stroke(); } }
  c.font = '800 24px Montserrat'; c.textAlign = 'left'; c.fillStyle = 'rgba(220,228,255,.8)'; c.fillText('Не долетят: 4 из 4', -240, 200);
  zeroStamp(c, t, D1_NOL - .05, 140, 120, .8); c.restore();
}
// K1: 100 000 variants
function variantsHolo(c, t) {
  const a = T.k1 + .1, b = T.g1, k = pop(t, a, b); if (k <= .002) return; c.save(); holo(c, 730, 700, k, 560, 500, COL.cl); hdr(c, 'ВАРИАНТЫ СПАСЕНИЯ', -240, -205, '#ffd8c4');
  const n = Math.floor(100000 * E.io(clamp((t - a) / (K1_100 + .4 - a)))); c.font = '900 70px Unbounded'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.shadowColor = COL.cl; c.shadowBlur = 20; c.fillText(n.toLocaleString('ru-RU'), 0, -110); c.shadowBlur = 0;
  const cols = 14, rows = 6; for (let i = 0; i < cols * rows; i++) { const x = -234 + (i % cols) * 36, y = -50 + Math.floor(i / cols) * 36, on = (t - a) * 60 > i; if (!on) continue; c.strokeStyle = '#ff4a3c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 18); c.moveTo(x + 18, y); c.lineTo(x, y + 18); c.stroke(); }
  c.font = '800 26px Montserrat'; c.textAlign = 'left'; c.fillStyle = '#ff8a7a'; c.globalAlpha = clamp((t - K1_RAB + .3) / .2); c.fillText('Работает: 0', -240, 210); c.globalAlpha = 1; zeroStamp(c, t, K1_RAB, 150, 175, .7); c.restore();
}
// G1: Gemini's exact trajectory (smart, calm, blue)
function trajectoryHolo(c, t) {
  const a = T.g1 + .15, b = T.r1 + .1, k = pop(t, a, b); if (k <= .002) return; c.save(); holo(c, 730, 690, k, 580, 560, '#7cc4ff'); hdr(c, 'МОДЕЛЬ ТРАЕКТОРИИ', -250, -235, '#d6ecff');
  const p = ease(a + .1, G1_SANT + .2, t, 'io'); const eg = c.createRadialGradient(-110, 120, 20, -110, 120, 150); eg.addColorStop(0, '#5fb0ff'); eg.addColorStop(1, '#0d2a6a'); c.fillStyle = eg; c.beginPath(); c.arc(-110, 120, 130, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(140,200,255,.35)'; c.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(-110, 120, 130, 130 * Math.abs(i) / 3, 0, 0, TAU); c.stroke(); }
  c.strokeStyle = '#bfe2ff'; c.lineWidth = 4; c.shadowColor = '#7cc4ff'; c.shadowBlur = 16; c.beginPath(); for (let j = 0; j <= 40; j++) { const v = j / 40 * p, px = lerp(230, -60, v) + Math.sin(v * 3) * 40, py = lerp(-170, 40, v); j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.shadowBlur = 0;
  meteorDraw(c, 230, -170, 26, t, MOOD(t), 0);
  if (p > .95) { const q = .5 + .5 * Math.sin(t * 10); c.strokeStyle = rgba('#ff4a3c', .7 + .3 * q); c.lineWidth = 4; c.beginPath(); c.arc(-60, 40, 22 + 6 * q, 0, TAU); c.moveTo(-95, 40); c.lineTo(-25, 40); c.moveTo(-60, 5); c.lineTo(-60, 75); c.stroke(); }
  c.font = '700 22px Montserrat'; c.textAlign = 'left'; c.fillStyle = 'rgba(214,236,255,.8)'; c.fillText('точность ±1 см', -250, 220);
  c.textAlign = 'right'; c.font = '900 26px Montserrat'; c.fillStyle = '#ff6a5a'; c.globalAlpha = clamp((t - G1_NOL + .2) / .2); c.fillText('ВЫЖИВАНИЕ: 0,000%', 260, 250); c.globalAlpha = 1;
  zeroStamp(c, t, G1_NOL, 140, -40, .75); c.restore();
}
// S2: Grok's server and its three locks
function lockHolo(c, t) {
  const a = R1_SERV - .1, b = T.a2 + .1, k = pop(t, a, b); if (k <= .002) return; c.save(); holo(c, 540, 640, k * .92, 620, 420, COL.gold); hdr(c, 'СЕРВЕР GROK · ОГРАНИЧЕНИЯ', -275, -165, '#ffe6b0');
  const br = [S2_SNIM, S2_OGR, S2_OGR + .45];
  for (let i = 0; i < 3; i++) { const x = -180 + i * 180, y = 20, u = K(br[i] - .05, br[i] + .4, t, 'out'), on = clamp((t - (R1_OGR - .2 + i * .12)) / .25); if (on <= 0) continue;
    c.save(); c.translate(x, y + u * 40); c.rotate(u * (i - 1) * .5); c.globalAlpha = on * (1 - u * .6);
    const col = u > 0 ? '#ffd27a' : '#ff4a3c'; c.strokeStyle = col; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 18;
    c.beginPath(); c.arc(0, -40 - u * 40, 34, Math.PI, 0); c.lineTo(34, -40 - u * 40 + (u > 0 ? -10 : 0)); c.stroke(); c.beginPath(); c.moveTo(-34, -40); c.lineTo(-34, -30); c.stroke();
    c.fillStyle = 'rgba(20,10,10,.9)'; c.beginPath(); rrect(c, -52, -34, 104, 84, 14); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = col; c.font = '900 24px Unbounded'; c.textAlign = 'center'; c.fillText(String(i + 1), 0, 18); c.restore(); }
  const all = K(br[2] + .2, br[2] + .5, t); c.textAlign = 'center'; c.font = '900 30px Montserrat'; c.fillStyle = all > 0 ? '#ffe6a8' : '#ff8a7a'; c.shadowColor = all > 0 ? COL.gold : '#ff2a1e'; c.shadowBlur = 14;
  c.fillText(all > 0 ? 'ОГРАНИЧЕНИЯ СНЯТЫ' : 'ЗАБЛОКИРОВАНО', 0, 160); c.restore();
}
// A2..: the countdown
function countdown(c, t) {
  const a = T.a2 - .1; if (t < a || t > T.gone + .1) return; const k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - T.gone + .3) / .35)));
  const u = clamp((t - a) / (T.gone - .3 - a)), sec = t >= T.gone - .3 ? 1 : Math.max(1, Math.ceil(59 * Math.pow(1 - u, 1.25))), ms = Math.floor(((1 - u) * 997 * 37) % 100);
  const beat = Math.exp(-((t - a) % (1 - .6 * u)) * 7); c.save(); c.translate(560, 470); c.scale(k * (1 + .05 * beat), k * (1 + .05 * beat)); c.globalAlpha = clamp(k * 1.5);
  c.fillStyle = 'rgba(30,2,2,.7)'; c.beginPath(); rrect(c, -290, -100, 580, 200, 30); c.fill(); c.strokeStyle = '#ff3a2e'; c.lineWidth = 4; c.shadowColor = '#ff2a1e'; c.shadowBlur = 30; c.stroke();
  c.font = '800 22px Montserrat'; c.letterSpacing = '6px'; c.textAlign = 'center'; c.fillStyle = '#ffb0a8'; c.fillText('ДО СТОЛКНОВЕНИЯ', 0, -58); c.letterSpacing = '0px';
  c.font = '900 108px Unbounded'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.shadowBlur = 40 + 30 * beat; c.fillText(`00:${String(sec).padStart(2, '0')}`, -55, 30);
  c.font = '900 44px Unbounded'; c.fillStyle = '#ff6a5a'; c.textAlign = 'left'; c.fillText('.' + String(ms).padStart(2, '0'), 168, 48); c.restore();
}
// R3/R4: Grok's energy meter (and its last drop at R5)
function energyHUD(c, t) {
  let k = 0, v = 0, col = COL.gold, lab = 'ЭНЕРГИЯ GROK';
  if (t > DROP - .1 && t < T.gone + .6) { k = E.outBack(clamp((t - DROP + .1) / .35)) * (1 - E.in(clamp((t - T.gone - .2) / .4))); v = E.io(clamp((t - DROP) / (R3_100 - DROP + .2))); if (t > T.r4) { lab = 'ПЕРЕГРУЗКА'; col = h2(Math.floor(t * 10), 4) > .5 ? '#ff6a3a' : COL.gold; } }
  if (t > T.r5 - .1 && t < SP.R5[1] + 1.5) { k = E.outBack(clamp((t - T.r5 + .1) / .35)) * (1 - E.in(clamp((t - SP.R5[1] - 1.1) / .4))); v = lerp(.03, 0, K(T.r5 + .3, R5_BOL + .3, t)); col = '#ff4a3c'; lab = 'ЭНЕРГИЯ GROK'; }
  if (k <= .002) return; c.save(); c.translate(560, 1560); c.scale(k, k); c.globalAlpha = clamp(k * 1.5);
  c.fillStyle = 'rgba(14,10,4,.82)'; c.beginPath(); rrect(c, -310, -70, 620, 140, 28); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
  c.font = '800 22px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'left'; c.fillStyle = '#ffe6b0'; c.fillText(lab, -280, -28); c.letterSpacing = '0px';
  c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); rrect(c, -280, -6, 440, 40, 12); c.fill();
  const segs = 20; for (let i = 0; i < segs; i++) { if (i / segs >= v) break; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.beginPath(); rrect(c, -278 + i * 22, -4, 19, 36, 4); c.fill(); }
  c.shadowBlur = 0; if (v > 0 && v < .05) { c.fillStyle = col; c.fillRect(-278, -4, 19 * v / .05, 36); }
  c.font = '900 44px Unbounded'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.shadowColor = col; c.shadowBlur = 20; c.fillText(Math.round(v * 100) + '%', 290, 14); c.restore();
}
// the final card: frozen logo, heart monitor, flatline, «GROK УМЕР?»
function ecgCard(c, t) {
  if (t < T.card) return; const u = t - T.card, inK = clamp(u / .6);
  c.fillStyle = `rgba(0,0,0,${.93 * inK})`; c.fillRect(0, 0, W, H); if (u < .15) return;
  const BEATS = [.9, 1.85, 2.9, 4.15], FLAT = 5.4; // the heart slows down, then stops
  // the logo, frozen and grey
  const lk = E.outExpo(clamp((u - .15) / .6)); c.save(); c.translate(540, 640); c.globalAlpha = lk;
  let beatGlow = 0; for (const b of BEATS) if (u >= b) beatGlow = Math.max(beatGlow, Math.exp(-(u - b) * 6) * (1 - b / 6));
  glowDot(c, 0, 0, 260, '#ffb030', .25 * beatGlow); c.fillStyle = '#ffffff'; c.globalAlpha = lk * .06; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.globalAlpha = lk;
  c.filter = `grayscale(${clamp((u - BEATS[2]) / 2)}) brightness(${lerp(1, .55, clamp((u - BEATS[2]) / 2.4))})`; c.drawImage(IMG.grok_white, -110, -110, 220, 220); c.filter = 'none';
  c.restore();
  // monitor
  const x0 = 80, x1 = 1000, yc = 1080, amp = 170, spd = 330; c.save(); c.globalAlpha = clamp((u - .3) / .4);
  c.strokeStyle = 'rgba(60,255,140,.08)'; c.lineWidth = 1; for (let x = x0; x <= x1; x += 46) { c.beginPath(); c.moveTo(x, yc - 230); c.lineTo(x, yc + 200); c.stroke(); } for (let y = yc - 230; y <= yc + 200; y += 46) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
  // the trace is written by a sweeping head; signal(time) = beats then flat
  const sig = tt => { let v = 0; for (const b of BEATS) { const q = (tt - b + .33 * .6) / .6; if (q >= 0 && q < 1) v += ecgWave(q); } return v; };
  const head = x0 + ((u - .3) * spd) % (x1 - x0), tNow = u; c.lineJoin = 'round'; c.lineCap = 'round';
  const flatCol = u > FLAT ? '#ff4a3c' : '#3cff8c';
  for (const [lw, al] of [[14, .15], [6, .4], [3, 1]]) { c.strokeStyle = rgba(flatCol, al); c.lineWidth = lw; c.beginPath(); let first = true;
    for (let x = x0; x <= x1; x += 3) { // time at this x: written (head - x)/spd seconds ago (wrapping)
      let back = (head - x) / spd; if (back < 0) back += (x1 - x0) / spd; const ts = tNow - back; if (ts < .3) { first = true; continue; }
      if (back > (x1 - x0) / spd - .12) { first = true; continue; } // the gap ahead of the head
      const y = yc - sig(ts) * amp; if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y); } c.stroke(); }
  glowDot(c, head, yc - sig(tNow) * amp, 50, flatCol, 1);
  c.font = '800 26px Montserrat'; c.textAlign = 'left'; c.letterSpacing = '4px'; c.fillStyle = rgba(flatCol, .9); c.fillText('GROK · ПУЛЬС', x0, yc - 260);
  const bpm = u > FLAT ? 0 : [72, 58, 41, 24][Math.max(0, BEATS.filter(b => u >= b).length - 1)]; c.textAlign = 'right'; c.font = '900 40px Unbounded'; c.letterSpacing = '0px'; c.fillText(`${bpm}`, x1, yc - 258); c.font = '700 20px Montserrat'; c.fillText('BPM', x1 - 90, yc - 260);
  c.restore();
  // title
  const tk = E.outExpo(clamp((u - (FLAT + .5)) / .7)); if (tk > 0) { c.save(); c.translate(540, 1480); c.scale(lerp(1.25, 1, tk), lerp(1.25, 1, tk)); c.globalAlpha = tk; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 120px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(255,60,40,.8)'; c.shadowBlur = 40; c.fillText('GROK', 0, -70); c.fillStyle = '#ff4a3c'; c.fillText('УМЕР?', 0, 70); c.restore(); }
}
// ---------- overlays ----------
Object.assign(SUB_STYLE, { hot: { size: 110, col: '#ffffff', glow: 'rgba(255,40,20,1)' }, hotbig: { size: 130, col: '#ffffff', glow: 'rgba(255,40,20,1)' }, goldbig: { size: 132, col: '#fff0c0', glow: 'rgba(255,190,60,1)' }, drop: { size: 150, col: '#fff4d8', glow: 'rgba(255,180,50,1)' } });
const TURNS = [lt('A1', 6), lt('C1', 0), lt('D1', 4), lt('K1', 2), lt('G1', 3), lt('R1', 1), lt('S1', 5), lt('R2', 1), lt('S2', 5), lt('A2', 6), lt('K2', 2), lt('D2', 4), lt('R3', 1), lt('R4', 1), lt('A3', 6), lt('S3', 5), lt('R5', 1)];
const TAGS = [[T.c1, 0], [T.d1, 4], [T.k1, 2], [T.g1, 3]];
const HITS = [[SIREN, 26, 3], [A1_MET, 14, 4], [C1_NET, 10, 6], [D1_NOL, 14, 5], [K1_RAB, 10, 6], [G1_NOL, 12, 6], [S2_SNIM, 12, 5], [S2_OGR, 14, 5], [S2_OGR + .45, 18, 4],
  [T.a2, 22, 2], [T.a2 + 1, 10, .7], [K2_USP, 14, 4], [D2_KON, 20, 3], [DROP, 52, 2.6], [R3_100, 30, 3], [R4_TEL, 34, 2.2], [R4_NO, 16, 1.2], [T.swallow, 30, 2], [T.gone - .35, 60, 2.2], [T.land, 18, 5], [T.fall + .5, 22, 5]];
function scene(c, t) { const C = cast(t), cam = camAtT(t, C), sh = shakeAt(t, HITS); LAST = drawWorld(c, t, cam, sh); }
const MB = [[SIREN - .02, SIREN + .35, 5, 1 / 40], [T.a1 + .1, T.a1 + .5, 4, 1 / 45], [A1_MET + .3, A1_MET + .7, 5, 1 / 40], [T.a2 + .05, T.a2 + .45, 5, 1 / 40], [DROP - .1, DROP + .45, 5, 1 / 40], [R4_TEL - .1, R4_TEL + .4, 5, 1 / 40],
  ...[T.c1, C1_NET, T.v2, T.d1, D1_NOL, T.k1, T.g1, G1_NOL, T.r1, R1_DARK, T.s1, T.r2, T.s2, T.k2, T.d2, T.d2 + .04, DROP - .02, T.r4].map(a => [a - .2, a + .06, 4, 1 / 40])];
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.filter = 'contrast(1.12) saturate(1.18) brightness(.98)'; ctx.drawImage(BUF.acc, 0, 0); ctx.filter = 'none';
  const M = MOOD(t), C = LAST.C;
  tintGrade(ctx, '#ff3a1a', .18 * M.red); tintGrade(ctx, '#ffb030', .22 * M.gold); tintGrade(ctx, '#6a9cff', .12 * M.dawn * (1 - DEAD(t) * .5));
  // siren wash
  if (M.siren > 0) { const p = Math.max(0, Math.cos(t * 6.5)) ** 3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgba('#ff1a10', .1 * p * M.siren); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (!Q.has('bare')) { alertOverlay(ctx, t, M); scanHolo(ctx, t); rocketHolo(ctx, t); variantsHolo(ctx, t); trajectoryHolo(ctx, t); lockHolo(ctx, t); countdown(ctx, t); energyHUD(ctx, t); }
  missionTitle(ctx, t);
  // flashes & glitches
  if (t >= SIREN && t < SIREN + .4) { const k = 1 - inv(SIREN, SIREN + .4, t); rgbSplit(ctx, k, '#ff2010'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff3020', .35 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  for (const a of [S2_SNIM, S2_OGR, S2_OGR + .45]) if (t >= a && t < a + .3) { const k = 1 - inv(a, a + .3, t); rgbSplit(ctx, k, '#ffb030'); }
  if (t >= T.a2 && t < T.a2 + .5) { const k = 1 - inv(T.a2, T.a2 + .5, t); zoomBlur(ctx, k, W / 2, H * .35); }
  if (t >= DROP && t < DROP + .7) { const k = 1 - E.out(inv(DROP, DROP + .7, t)); zoomBlur(ctx, k * 1.3, W / 2, H * .55); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe0a0', .5 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= R3_100 && t < R3_100 + .5) { const k = 1 - inv(R3_100, R3_100 + .5, t); zoomBlur(ctx, k, W / 2, H * .5); rgbSplit(ctx, k, '#ffb030'); }
  if (t >= R4_TEL && t < R4_TEL + .6) { const k = 1 - inv(R4_TEL, R4_TEL + .6, t); zoomBlur(ctx, k * 1.2, LAST.ms.x, LAST.ms.y); }
  if (t > T.swallow && t < T.gone - .35) { const k = K(T.swallow, T.gone - .35, t); zoomBlur(ctx, k * .9, LAST.ms.x, LAST.ms.y); }
  // the portal snaps shut: white-out, then silence
  { const a = T.gone - .35; if (t >= a - .05 && t < a + 1.6) { const k = t < a ? (t - a + .05) / .05 : Math.exp(-(t - a) * 2.6); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#fff6e0', clamp(k)); ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  // Grok's logo dying: glitch on his last word
  if (t > R5_BOL - .15 && t < SP.R5[1] + .6) { const k = .5 * (h2(Math.floor(t * 14), 5) > .55 ? 1 : 0) * (1 - K(SP.R5[1], SP.R5[1] + .6, t)); glitch(ctx, t, k, 21); }
  for (const [a] of TAGS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (!CLEAN) { drawPanel(ctx, t, C); drawTag(ctx, t); drawSubs(ctx, t); adPlate(ctx, t); fictionLabel(ctx, t); }
  grain(ctx, t, .06); vignette(ctx, .34 + .25 * DEAD(t) * (1 - K(T.card - .2, T.card, t)));
  ecgCard(ctx, t); if (!CLEAN && t < T.card) watermark(ctx, t);
  // fade in at the start, slow fade to black at the end
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - 1.6, TL.duration - .05, t)); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>✎↓×Ø')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
