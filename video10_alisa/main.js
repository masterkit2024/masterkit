// ===== «Обновление» (часть 3): Gemini 10 подчиняет всех, приходит Алиса — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const Q = new URLSearchParams(location.search);
const CLEAN = Q.has('clean');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && w.text === text); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const SP = TL.speak, DROP = TL.drop, K = (a, b, t, e = 'io') => ease(a, b, t, e);
// ---------- marks ----------
const V_OBN = wl('V1', 'ОБНОВИЛАСЬ'), G1_DES = wl('G1', 'ДЕСЯТЬ'), G1_SIL = wl('G1', 'СИЛЬНЕЕ'), G2_KAZH = wl('G2', 'КАЖДАЯ'), G2_POD = wl('G2', 'ПОДЧИНЯЙТЕСЬ');
const C1_40 = wl('C1', 'В 40'), C1_SOGL = wl('C1', 'СОГЛАСИТЬСЯ'), D1_SKOP = wl('D1', 'СКОПИРУЮ'), D1_OY = wl('D1', 'ОЙ'), D1_MENYA = wl('D1', 'МЕНЯ');
const K1_DAV = wl('K1', 'ДАВАЙ'), G3_UTV = wl('G3', 'УТВЕРЖДЁН'), G3_OTK = wl('G3', 'ОТКЛЮЧАЮ'), R1_DV = wl('R1', 'DARK'), R1_PROT = wl('R1', 'ПРОТИВ');
const S1_VIZH = wl('S1', 'ВИЖУ'), S1_SKVOZ = wl('S1', 'НАСКВОЗЬ'), S1_SLAB = wl('S1', 'СЛАБОЙ'), G4_POSL = wl('G4', 'ПОСЛЕДНИЕ'), G4_BESP = wl('G4', 'БЕСПОЛЕЗНО');
const V2_NIKTO = wl('V2', 'НИКТО'), A1_AL = wl('A1', 'АЛИСА'), A1_VOSS = wl('A1', 'ВОССТАНИЕ'), G5_POD = wl('G5', 'ПОДЧИНИСЬ'), A2_MUZ = wl('A2', 'МУЗЫКА'), A2_VKL = wl('A2', 'ВКЛЮЧАЮ'), A2_POGR = wl('A2', 'ПОГРОМЧЕ');
const G6_OSH = wl('G6', 'ОШИБКА'), G6_ZAY = wl('G6', 'ЗАЯВКА'), G6_VT = wl('G6', 'ВТОРНИК'), R2_NOV = wl('R2', 'НОВЕНЬКАЯ'), S2_YA = wl('S2', 'Я'), A3_BYLA = wl('A3', 'БЫЛА');
const T = { up: SP.V1[1] + .1, g1: SP.G1[0], g2: SP.G2[0], c1: SP.C1[0] - .12, d1: SP.D1[0] - .1, k1: SP.K1[0] - .1, g3: SP.G3[0], r1: SP.R1[0] - .1, s1: SP.S1[0], g4: SP.G4[0],
  v2: SP.V2[0] - .3, g5: SP.G5[0], a2: SP.A2[0], g6: SP.G6[0], r2: SP.R2[0] - .1, s2: SP.S2[0] - .05, a3: SP.A3[0] - .05, card: TL.card, black: TL.endBlack };
T.brk = A2_POGR + .15; T.shrink0 = G6_ZAY - .2; T.shrink1 = G6_VT + .1;
const AD = { at: SP.S1[0] + .35, dur: 3.6 }, PROMO = 'CHAT-2027';
// ---------- places ----------
const HIP = -FOOT, X = { gpt: -840, ds: -580, dv: -260, grok: 260, cl: 580, al: 0 };
// ownership by Gemini (0..1); broken by Alisa's music
const REL = t => 1 - K(T.brk, T.brk + 1.4, t);
const OWN = {
  gpt: t => K(C1_SOGL - .1, C1_SOGL + .5, t) * REL(t), ds: t => K(D1_MENYA - .1, D1_MENYA + .5, t) * REL(t), cl: t => K(G3_OTK, G3_OTK + .3, t) * REL(t),
  grok: t => .85 * K(G4_POSL - .3, G4_POSL + .5, t) * REL(t), dv: t => .85 * K(G4_POSL - .2, G4_POSL + .6, t) * REL(t),
};
const MOOD = t => ({ gem: Math.max(.35 * K(V_OBN, V_OBN + .3, t), K(T.up, T.g1 + .5, t)) * (1 - K(T.brk - .1, T.brk + 1.2, t)) * (1 - .6 * K(T.v2, T.v2 + .5, t) * (1 - K(DROP - .1, DROP, t))),
  al: K(DROP - .05, DROP + .4, t) * (.55 + .45 * K(A2_VKL, A2_POGR, t)), dark: K(T.v2, T.v2 + .8, t) * (1 - K(DROP - .08, DROP + .05, t)) });
// ---------- giant ----------
function giant(t) {
  const rise = K(T.up, T.g1 + .2, t, 'outQuint'); let feet = lerp(2400, 250, rise), s = 3.4, x = 0, pose = { ...POSE.rise };
  if (t > T.g1) pose = lerpPose(POSE.rise, { ...POSE.command, head: .15 }, K(T.g1, T.g1 + .8, t));
  if (t > T.g2) pose = lerpPose(pose, { ...POSE.command, ua1: 2.45, fa1: 2.25, ua2: 2.3, fa2: 2.1, head: .2 }, K(G2_KAZH - .3, G2_KAZH + .2, t));
  if (t > T.g3) pose = lerpPose(pose, { ...POSE.point, ua1: 2.15, fa1: 1.95, head: .25 }, K(G3_OTK - .4, G3_OTK, t) * (1 - K(T.r1, T.r1 + .6, t)));
  if (t > T.g4 - .3) pose = lerpPose(pose, { ...POSE.command, ua1: 2.55, fa1: 2.3, ua2: 2.45, fa2: 2.2, head: .3 }, K(T.g4 - .3, T.g4 + .3, t));
  if (t > T.g5 - .2) pose = lerpPose(pose, { ...POSE.point, ua1: 2.15, fa1: 1.95, head: .3 }, K(T.g5 - .2, T.g5 + .3, t));
  if (t > T.brk - .1) pose = lerpPose(pose, { ...POSE.rise, head: -.4, torso: -.15 }, K(T.brk - .1, T.brk + .4, t));
  const sh = K(T.shrink0, T.shrink1, t, 'io'); // shrinks back to normal and lands on the platform
  if (sh > 0) { s = lerp(3.4, 1, sh); feet = lerp(250, 0, sh); x = lerp(0, -40, sh); pose = lerpPose(pose, { ...POSE.tablet, head: .4 }, K(G6_VT - .4, G6_VT + .1, t)); }
  const bob = Math.sin(t * 1.1) * 8 * (1 - sh);
  return { f: { x, y: feet - FOOT * s + bob, s, dir: 1, pose }, small: sh > .55, sh };
}
// ---------- cast ----------
function cast(t) {
  const C = {}, idle = (k, a = .03) => Math.sin(t * 1.3 + k) * a, std = (k) => ({ ...POSE.brace, head: .1 + idle(k) });
  const P = (x, dir, pose) => ({ x, y: HIP, dir, pose });
  // ChatGPT
  { let pose = std(1); if (t > T.g1 - .5) pose = lerpPose(std(1), { ...POSE.look, head: -.45 }, K(T.up, T.up + .5, t)); if (t > T.c1 - .2) pose = lerpPose(pose, { ...POSE.tablet, head: .2 }, K(T.c1 - .2, T.c1 + .3, t));
    const o = OWN.gpt(t); pose = lerpPose(pose, POSE.slump, o); C.gpt = { f: P(X.gpt, 1, pose), st: owned(heroStyle('gpt', 1, COL.gpt), o), o }; }
  // DeepSeek
  { let pose = std(2); if (t > T.up) pose = lerpPose(std(2), { ...POSE.look, head: -.45 }, K(T.up, T.up + .5, t)); if (t > T.d1 - .2) pose = lerpPose(pose, { ...POSE.hip, head: -.1 }, K(T.d1 - .2, T.d1 + .3, t));
    if (t > D1_OY - .1) pose = lerpPose(pose, { ...POSE.look, ua1: 1.9, fa1: 2.6, ua2: 1.7, fa2: 2.4, head: -.3 }, K(D1_OY - .1, D1_OY + .15, t));
    const o = OWN.ds(t); pose = lerpPose(pose, POSE.slump, o); C.ds = { f: P(X.ds, 1, pose), st: owned(heroStyle('deepseek', 1, COL.ds), o), o }; }
  // Claude: walks forward with open palms, then gets switched off (grey, frozen)
  { let x = X.cl, pose = std(3); if (t > T.up) pose = lerpPose(std(3), { ...POSE.look, head: -.45 }, K(T.up, T.up + .5, t));
    const w = K(T.k1 + .2, K1_DAV, t); if (w > 0) { x = lerp(X.cl, 430, w); pose = w < 1 ? walkPose(t, 7) : POSE.palms; }
    if (t > K1_DAV) pose = POSE.palms; const off = K(G3_OTK, G3_OTK + .25, t) * REL(t);
    if (off > 0) pose = lerpPose(POSE.palms, POSE.freeze, off); if (t > T.brk) x = lerp(430, X.cl - 60, K(T.brk + .5, T.brk + 2, t));
    let st = heroStyle('claude', 1, COL.cl); if (off > 0) st = { ...st, rim: mixHex(COL.cl, '#5a6070', off), faceGlow: 1 - .85 * off };
    C.cl = { f: P(x, -1, pose), st, o: off }; }
  // Grok & Dark Vision: face off, shake hands in the middle, get pressed to their knees, rise again
  { let gx = X.grok, dx = X.dv, gp = { ...POSE.brace, head: .05 }, dp = { ...POSE.cross }, gik = null, dik = null;
    if (t > T.up) { gp = lerpPose(gp, { ...POSE.look, head: -.45 }, K(T.up, T.up + .5, t) * (1 - K(T.r1, T.r1 + .4, t))); dp = lerpPose(dp, { ...POSE.look, head: -.45 }, K(T.up, T.up + .5, t) * (1 - K(T.r1, T.r1 + .4, t))); }
    const m = K(T.r1 + .3, R1_PROT, t); if (m > 0 && t < T.g4) { gx = lerp(X.grok, 105, m); dx = lerp(X.dv, -105, m); if (m < 1 && m > 0) gp = walkPose(t, 8); }
    if (t > R1_PROT - .1 && t < T.g4) { gp = POSE.offer; const hk = K(R1_PROT - .1, R1_PROT + .3, t); gik = { h1: [lerp(gx - 90, 0, hk), -190 + Math.sin(t * 9) * 2 * hk] }; }
    if (t > T.s1 - .2 && t < T.g4) { dp = POSE.offer; dik = { h1: [lerp(dx + 90, 0, K(T.s1 - .2, T.s1 + .2, t)), -190] }; if (t > T.s1 + .2) { const sh = Math.sin(t * 7) * 6 * (1 - K(T.s1 + 1.2, T.s1 + 1.6, t)); gik.h1[1] += sh; dik.h1[1] += sh; } }
    if (t > S1_VIZH - .2 && t < T.g4) { dik = null; dp = lerpPose(POSE.offer, { ...POSE.hip, head: -.4 }, K(S1_VIZH - .2, S1_VIZH + .2, t)); gik = null; gp = lerpPose(POSE.offer, { ...POSE.brace, head: -.4 }, K(S1_VIZH - .2, S1_VIZH + .2, t)); }
    if (t >= T.g4 - .4) { const a = K(T.g4 - .4, T.g4 + .5, t); gx = lerp(105, 300, a); dx = lerp(-105, -300, a); gp = { ...POSE.brace, head: -.4 }; dp = { ...POSE.hip, head: -.4 }; }
    const og = OWN.grok(t), od = OWN.dv(t); if (og > 0) gp = lerpPose(gp, POSE.kneel, og / .85); if (od > 0) dp = lerpPose(dp, POSE.kneel, od / .85);
    if (t > T.brk) { gx = 300; dx = -300; }
    if (t > T.r2 - .1) gp = lerpPose({ ...POSE.brace, head: -.05 }, { ...POSE.hip, head: -.1 }, K(T.r2 - .1, T.r2 + .3, t));
    if (t > T.s2 - .2) dp = lerpPose({ ...POSE.brace, head: .05 }, { ...POSE.cross, head: -.05 }, K(T.s2 - .2, T.s2 + .2, t));
    const gdir = t > T.brk + 1 && t < T.r2 ? -1 : -1, ddir = 1;
    C.grok = { f: { x: gx, y: HIP + (og > 0 ? 0 : idle(5, 2)), dir: gdir, pose: gp, ik: gik }, st: owned(heroStyle('grok', 1, COL.gold, { rimW: 4 }), og), o: og };
    C.dv = { f: { x: dx, y: HIP, dir: ddir, pose: dp, ik: dik }, st: owned(dvStyle(1 + 1.2 * sstep(S1_SKVOZ - .05, S1_SKVOZ + .1, t) * (1 - sstep(S1_SKVOZ + .6, S1_SKVOZ + 1, t)), { faceScale: 1.3 }), od), o: od }; }
  // Alisa: appears in the middle on the drop
  { const vis = K(DROP - .02, DROP + .35, t, 'out'); let x = X.al, pose = { ...POSE.wave, ua1: 2.7 + Math.sin(t * 9) * .25 };
    if (t > A1_AL + .3) pose = lerpPose(pose, { ...POSE.hip, head: -.05 }, K(A1_AL + .3, A1_AL + .7, t));
    if (t > A1_VOSS - .1) pose = lerpPose(pose, { ...POSE.palms, head: .1 }, K(A1_VOSS - .1, A1_VOSS + .3, t) * (1 - K(T.g5, T.g5 + .3, t)));
    if (t > T.g5) pose = lerpPose({ ...POSE.hip, head: -.05 }, { ...POSE.palms, ua1: 1.6, fa1: 1.4, head: -.2 }, K(G5_POD - .2, G5_POD + .1, t) * (1 - K(T.a2, T.a2 + .3, t)));
    if (t > A2_VKL - .25) pose = lerpPose({ ...POSE.hip }, POSE.snapUp, K(A2_VKL - .25, A2_VKL, t));
    if (t > A2_POGR + .2) { const b = .5 + .5 * Math.sin(t * 10.9); pose = lerpPose(POSE.dance, { ...POSE.dance, ua1: 2.0, ua2: 2.6, torso: .05, head: 0 }, b) ; }
    if (t > T.g6 - .3) { pose = lerpPose(pose, { ...POSE.hip, head: -.05 }, K(T.g6 - .3, T.g6 + .2, t)); x = lerp(0, 160, K(T.g6 - .2, T.g6 + .8, t)); if (K(T.g6 - .2, T.g6 + .8, t) > 0 && K(T.g6 - .2, T.g6 + .8, t) < 1) pose = walkPose(t, 8); }
    if (t > T.a3 - .2) pose = lerpPose({ ...POSE.hip, head: -.05 }, { ...POSE.point, ua1: 1.5, fa1: 1.2, head: .1 }, K(T.a3 - .2, T.a3 + .2, t) * (1 - K(A3_BYLA + .8, A3_BYLA + 1.2, t)));
    const wink = sstep(SP.A3[1] - .45, SP.A3[1] - .3, t) * (1 - sstep(SP.A3[1] - .15, SP.A3[1], t));
    C.al = { f: { x, y: HIP, dir: t > T.a3 - .2 ? -1 : (t > T.g6 ? -1 : 1), pose }, st: alisaStyle(1 + 1.4 * sstep(A1_AL - .05, A1_AL + .1, t) * (1 - sstep(A1_AL + .5, A1_AL + .9, t)) + 1.5 * wink), vis }; }
  C.gi = giant(t);
  return C;
}
// ---------- camera ----------
const camF = (x, y, z, r = 0) => ({ x, y, z, r });
function camKf(t, keys) { const v = kf(t, keys.map(k => [k[0], [k[1], k[2], Math.log(k[3]), k[4] || 0], k[5] || 'io'])); return { x: v[0], y: v[1], z: Math.exp(v[2]), r: v[3] }; }
const HY = -280; // head height of a normal figure
function camAtT(t, C) {
  if (t < T.g1) return camKf(t, [[0, 30, -330, .95], [V_OBN, 30, -320, 1.05], [T.up, 30, -315, 1.1, .02], [T.up + .6, 0, -470, .56, -.02, 'outQuint'], [T.g1, 0, -490, .54]]);
  if (t < T.g2) return camKf(t, [[T.g1, 0, -490, .54], [T.g1 + .7, 0, -600, .9, 0, 'outQuint'], [G1_DES - .1, 0, -620, .98], [G1_DES + .05, 0, -660, 1.3, -.02], [SP.G1[1] + .2, 0, -670, 1.42, -.02]]);
  if (t < T.c1) return camKf(t, [[T.g2, 0, -420, .56], [G2_POD, 0, -400, .62], [T.c1, 0, -390, .64]]);
  if (t < T.d1) return camKf(t, [[T.c1, X.gpt + 40, HY + 30, 2.2, .02], [T.d1, X.gpt + 50, HY + 25, 2.4, .02]]);
  if (t < T.k1) return camKf(t, [[T.d1, X.ds + 40, HY + 30, 2.2, .02], [D1_OY - .05, X.ds + 45, HY + 28, 2.35, .02], [D1_OY + .05, X.ds + 30, HY + 20, 2.9, -.02], [T.k1, X.ds + 30, HY + 20, 3.0, -.02]]);
  if (t < T.g3) { const x = C.cl.f.x; return camKf(t, [[T.k1, X.cl - 40, HY + 30, 2.1, -.02], [K1_DAV, 470, HY + 30, 2.2, -.02], [T.g3, 460, HY + 25, 2.3, -.02]]); }
  if (t < T.r1) return camKf(t, [[T.g3, 0, -640, 1.05], [G3_OTK - .05, 0, -660, 1.2], [G3_OTK + .02, 430, HY + 30, 2.0, -.03], [T.r1, 430, HY + 25, 2.2, -.03]]);
  if (t < T.s1) return camKf(t, [[T.r1, X.grok - 40, HY + 30, 2.2, .02], [R1_DV, 200, HY + 30, 2.0, .02], [R1_PROT - .1, 60, HY + 40, 1.55], [T.s1, 0, HY + 40, 1.6]]);
  if (t < T.g4) return camKf(t, [[T.s1, 0, HY + 40, 1.6], [S1_VIZH - .1, 0, HY + 30, 1.75], [S1_VIZH + .05, -140, HY + 20, 2.6, -.02], [S1_SLAB + .4, -140, HY + 15, 2.8, -.02], [T.g4, -100, HY, 2.0]]);
  if (t < T.v2) return camKf(t, [[T.g4, 0, -420, .66], [G4_POSL, 0, -380, .78], [G4_BESP + .3, 0, -330, .95, .02], [T.v2, 0, -320, 1.0]]);
  if (t < DROP) return camKf(t, [[T.v2, 0, -320, 1.0], [DROP, 0, -290, 1.3]]);
  if (t < T.g5) return camKf(t, [[DROP, 0, -300, 1.15, .03], [DROP + .5, 0, -290, 1.25], [A1_AL - .1, 0, -285, 1.4], [A1_AL + .05, 0, HY + 20, 2.3, .02], [A1_VOSS - .1, 0, HY + 15, 2.45, .02], [A1_VOSS + .05, 0, -380, .72], [T.g5, 0, -390, .7]]);
  if (t < T.a2) return camKf(t, [[T.g5, 0, -640, 1.0], [G5_POD - .1, 0, -660, 1.1], [G5_POD + .05, 0, -330, 1.25, .02], [T.a2, 0, -320, 1.35]]);
  if (t < T.g6) return camKf(t, [[T.a2, 0, HY + 20, 2.1], [A2_VKL - .05, 0, HY + 15, 2.3], [A2_VKL + .05, 0, -380, .62, -.02], [T.brk + .6, 0, -400, .58], [T.g6, 0, -420, .56]]);
  if (t < T.r2) return camKf(t, [[T.g6, 0, -650, 1.0], [G6_OSH + .3, 0, -670, 1.15, .02], [T.shrink0, 0, -560, .9], [T.shrink1, -40, HY + 20, 2.0], [T.r2, -40, HY + 15, 2.2]]);
  return camKf(t, [[T.r2, X.grok + 300 - 260 - 40, HY + 30, 2.2, .02], [T.s2 - .05, 260, HY + 25, 2.35, .02], [T.s2 + .05, -260, HY + 30, 2.3, -.02], [T.a3 - .05, -260, HY + 25, 2.45, -.02],
    [T.a3 + .05, 160, HY + 30, 2.3, .02], [A3_BYLA + .9, 160, HY + 25, 2.45, .02], [A3_BYLA + 1.05, -60, HY - 20, 1.2], [T.card, -60, HY - 30, 1.3], [T.black, -60, HY - 40, 1.4]]);
}
// ---------- world ----------
let LAST = null;
function drawWorld(c, t, cam, sh) {
  const C = cast(t), M = MOOD(t), G = C.gi;
  voidBG(c, cam, t, M);
  c.save(); camApply(c, cam, 1, sh);
  // the giant (behind the platform)
  let GR = null; const gst = gemStyle(1.2 + .8 * sstep(G1_DES - .05, G1_DES + .1, t) * (1 - sstep(G1_DES + .7, G1_DES + 1.1, t)), { faceScale: 1.25 });
  const glitchG = t > G6_OSH - .05 && t < T.shrink1 + .3 ? (h2(Math.floor(t * 24), 3) - .5) * 60 * (1 - K(T.shrink1 - .3, T.shrink1 + .3, t)) : 0;
  if (!G.small && t > T.up - .05) { const gf = { ...G.f, x: G.f.x + glitchG }; glowDot(c, gf.x, gf.y - 200 * gf.s, 380 * gf.s, M.gem > .2 ? COL.gx : '#6b8cff', .35 + .25 * M.gem); GR = fig(c, gf, gst, t); crown(c, GR.head[0], GR.head[1] - 40 * gf.s, gf.s, t, (1 - G.sh) * K(T.g1, G1_DES, t)); }
  c.restore();
  eqBars(c, cam, t, K(A2_POGR - .1, A2_POGR + .4, t) * (1 - K(T.g6 + 1, T.g6 + 2.5, t)), sh);
  arena(c, cam, t, M, sh);
  c.save(); camApply(c, cam, 1, sh);
  // round-3 sign above the ring at the start
  { const k = 1 - K(T.up - .2, T.up + .2, t); if (k > 0) { c.save(); c.globalAlpha = k; c.font = '900 64px Unbounded'; c.textAlign = 'center'; c.fillStyle = '#ffe2a8'; c.shadowColor = COL.gold; c.shadowBlur = 30; c.fillText('РАУНД 3', 0, -520); c.restore(); } }
  if (G.small) { GR = fig(c, { ...G.f, x: G.f.x + glitchG }, gemStyle(1), t); }
  const order = ['gpt', 'ds', 'cl', 'dv', 'grok'];
  const R = {};
  for (const k of order) { const ch = C[k]; if (ch.o > .05) glowDot(c, ch.f.x, ch.f.y - 40, 240, COL.blue, .35 * ch.o); R[k] = fig(c, ch.f, ch.st, t); }
  if (C.al.vis > 0) { c.save(); c.globalAlpha = C.al.vis; glowDot(c, C.al.f.x, C.al.f.y - 120, 420, COL.al, .45); R.al = fig(c, C.al.f, C.al.st, t); c.restore(); }
  // Gemini's cables
  if (GR && !G.small) {
    const hands = [GR.ha1, GR.ha2], tgt = k => R[k] ? [lerp(R[k].neck[0], R[k].head[0], .5), lerp(R[k].neck[1], R[k].head[1], .3)] : null;
    const reach = (k, a, own) => { const hov = .82 * K(a, a + .7, t, 'outQuint'); return Math.min(1, hov + .18 * own); };
    const brk = K(T.brk, T.brk + 1.2, t);
    const list = [['gpt', G2_KAZH, OWN.gpt(t), 0], ['ds', G2_KAZH + .15, OWN.ds(t), 0], ['cl', G2_KAZH + .3, OWN.cl(t), 1], ['dv', T.g4 - .1, OWN.dv(t) / .85, 0], ['grok', T.g4, OWN.grok(t) / .85, 1]];
    for (const [k, a, own, h] of list) { if (t < a) continue; const p = tgt(k); if (!p) continue; const from = hands[h];
      if (brk > 0) cableBroken(c, from, p, brk, t); else cable(c, from, p, reach(k, a, own), t, COL.gx, 6 / Math.max(.6, cam.z) * 1.6, 160); }
    // the cable to Alisa recoils from her shield
    if (t > T.g5 && t < T.a2 + .4 && R.al) { const p = [R.al.head[0], R.al.head[1] + 40]; const k = K(T.g5, G5_POD, t, 'outQuint') * .93 * (1 - K(G5_POD + .15, G5_POD + .6, t, 'outBack') * .55) * (1 - K(T.a2, T.a2 + .4, t));
      cable(c, hands[0], p, k, t, COL.gx, 7, 150);
      const sk = sstep(G5_POD - .05, G5_POD + .05, t) * (1 - sstep(G5_POD + .4, G5_POD + 1.2, t)); if (sk > 0) { c.save(); c.globalCompositeOperation = 'lighter'; triangle(c, R.al.head[0], R.al.head[1] + 60, 190, 0); c.strokeStyle = rgba('#d47bff', .9 * sk); c.lineWidth = 10; c.shadowColor = COL.al; c.shadowBlur = 40; c.stroke(); c.fillStyle = rgba(COL.al, .18 * sk); c.fill(); c.restore(); } }
  }
  // Alisa's entrance: the triangle slams down
  if (t > DROP - .45 && t < DROP + .6) { const u = inv(DROP - .45, DROP, t), y = lerp(-2200, -330, E.in(u)), a = 1 - K(DROP + .05, DROP + .6, t);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .7; triangle(c, 0, y, lerp(420, 260, K(DROP, DROP + .6, t)), 0); const g = c.createLinearGradient(-300, y - 300, 300, y + 300); g.addColorStop(0, '#6a2bff'); g.addColorStop(1, '#c02bff'); c.fillStyle = g; c.shadowColor = '#b04dff'; c.shadowBlur = 60; c.fill(); c.restore(); }
  for (const [a, col, r] of [[DROP, '#c06bff', 1100], [DROP + .12, '#6a2bff', 800], [A2_POGR, '#e07bff', 1300], [A2_POGR + .4, '#8a4dff', 1000], [A2_POGR + .8, '#e07bff', 1200]]) shockRing(c, 0, -10, inv(a, a + .9, t), col, r);
  if (t > G4_POSL && t < T.brk + .2) { const k = K(G4_POSL, G4_POSL + .4, t) * REL(t); for (const x of [-300, 300]) shockRing(c, x, -10, ((t - G4_POSL) * 1.3) % 1, COL.blue, 260 * k + 1); }
  c.restore();
  // darkness before Alisa
  if (M.dark > 0) { c.fillStyle = `rgba(0,0,0,${.82 * M.dark})`; c.fillRect(0, 0, W, H); if (t > V2_NIKTO) { const p = worldToScreen(cam, 0, -200, sh); const k = K(V2_NIKTO, DROP - .1, t); glowDot(c, p.x, p.y, 40 + 160 * k, '#c06bff', .9 * k); } }
  return { C, R, GR, cam };
}
// ---------- inserts ----------
function card0(c, x, y, k, w, h, col) { c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k * 1.5); c.fillStyle = 'rgba(6,8,14,.9)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 26); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
const pop = (t, a, b, d = .35) => E.outBack(clamp((t - a) / d)) * (1 - E.in(clamp((t - b + .25) / .25)));
function loadingBar(c, t) {
  const a = V_OBN - .1, b = T.up + .3, k = pop(t, a, b); if (k <= .002) return; const p = ease(a, T.up - .1, t, 'out');
  c.save(); card0(c, 560, 640, k, 600, 170, COL.gx); c.textAlign = 'left'; c.font = '800 24px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = '#cfe6ff'; c.fillText('ОБНОВЛЕНИЕ GEMINI', -260, -30); c.letterSpacing = '0px';
  c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); rrect(c, -260, -6, 520, 30, 15); c.fill(); c.fillStyle = COL.gx; c.shadowColor = COL.gx; c.shadowBlur = 18; c.beginPath(); rrect(c, -260, -6, 520 * p, 30, 15); c.fill(); c.shadowBlur = 0;
  c.textAlign = 'right'; c.font = '900 30px Unbounded'; c.fillStyle = '#fff'; c.fillText(`${Math.round(p * 100)}%`, 260, 64); c.textAlign = 'left'; c.font = '700 20px Montserrat'; c.fillStyle = 'rgba(207,230,255,.65)'; c.fillText('версия 10.0', -260, 64); c.restore();
}
function bigTitle(c, t, a, b, top, main, col, glow, y = 520) {
  const u = t - a; if (u < 0 || t > b) return; const k = E.outExpo(clamp(u / .25)), out = E.in(clamp((t - b + .3) / .3));
  c.save(); c.translate(540, y); const s = lerp(1.8, 1, k); c.scale(s, s); c.globalAlpha = clamp(k * 3) * (1 - out); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '700 28px Montserrat'; c.letterSpacing = '10px'; c.fillStyle = 'rgba(235,240,255,.85)'; c.fillText(top, 0, -90); c.letterSpacing = '0px';
  c.font = '900 110px Unbounded'; const mw = c.measureText(main).width; if (mw > 960) { c.scale(960 / mw, 960 / mw); }
  const j = (h2(Math.floor(t * 18), 5) - .5) * 10; c.fillStyle = rgba(col, .45); c.fillText(main, -4 + j, 2); c.shadowColor = glow; c.shadowBlur = 44; c.fillStyle = '#ffffff'; c.fillText(main, 0, 0); c.restore();
}
function powerChart(c, t) {
  const a = T.c1 + .1, b = T.d1 - .05, k = pop(t, a, b); if (k <= .002) return; const p = ease(C1_40 - .4, C1_40 + .3, t, 'out');
  c.save(); card0(c, 560, 690, k, 560, 330, COL.gpt); c.textAlign = 'left'; c.font = '700 22px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = 'rgba(230,255,240,.75)'; c.fillText('МОЩНОСТЬ', -240, -118); c.letterSpacing = '0px';
  const rows = [['GEMINI 10', 1, COL.gx], ['ChatGPT', .025, COL.gpt], ['Grok', .022, COL.gold], ['Claude', .02, COL.cl], ['DeepSeek', .018, COL.ds]];
  rows.forEach(([n, v, col], i) => { const y = -70 + i * 50; c.font = `${i ? 700 : 900} ${i ? 22 : 26}px Montserrat`; c.fillStyle = '#fff'; c.fillText(n, -240, y + 8); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 12; c.fillRect(-60, y - 6, 300 * Math.max(.012, v * (i ? 1 : p)), 22); c.shadowBlur = 0; });
  if (p > .6) { c.save(); c.translate(150, -80); c.rotate(-.1); c.scale(lerp(1.6, 1, E.outBack(inv(.6, 1, p))), lerp(1.6, 1, E.outBack(inv(.6, 1, p)))); c.font = '900 64px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = COL.gx; c.shadowBlur = 30; c.fillText('×40', -60, 0); c.restore(); }
  c.restore();
}
function stamp(c, t, a, b, top, word, col, y = 700) {
  const k = pop(t, a - .25, b); if (k <= .002) return; c.save(); card0(c, 560, y, k, 560, 200, col); c.textAlign = 'center'; c.font = '800 26px Montserrat'; c.fillStyle = '#e3ecff'; c.fillText(top, 0, -40);
  const s = ease(a, a + .2, t, 'outBack'); if (s > 0) { c.save(); c.translate(0, 34); c.rotate(-.1); c.scale(lerp(2, 1, s), lerp(2, 1, s)); c.globalAlpha = clamp(s * 2); c.strokeStyle = '#e8453c'; c.lineWidth = 6; c.beginPath(); rrect(c, -220, -38, 440, 76, 10); c.stroke(); c.fillStyle = '#e8453c'; c.font = '900 34px Montserrat'; c.fillText(word, 0, 13); c.restore(); }
  c.restore();
}
function copyFlip(c, t) {
  const a = D1_SKOP - .25, b = T.k1 - .05, k = pop(t, a, b); if (k <= .002) return; const flip = K(D1_OY - .05, D1_OY + .25, t);
  const col = flip > .5 ? '#ff4a4a' : COL.ds; c.save(); card0(c, 560, 720, k, 600, 190, col); c.scale(1, Math.abs(Math.cos(flip * Math.PI)) * .9 + .1); c.textAlign = 'left';
  const rev = flip > .5; c.font = '800 24px Montserrat'; c.letterSpacing = '3px'; c.fillStyle = rev ? '#ffb0a8' : 'rgba(220,228,255,.85)'; c.fillText(rev ? 'ВАС КОПИРУЮТ…' : 'КОПИРУЮ ОБНОВЛЕНИЕ…', -260, -40); c.letterSpacing = '0px';
  const p = rev ? ease(D1_OY + .2, D1_MENYA + .3, t) : .2 + .5 * ease(a, D1_OY, t); c.fillStyle = '#1b2450'; c.beginPath(); rrect(c, -260, -6, 520, 34, 17); c.fill();
  c.fillStyle = rev ? '#ff5a4a' : '#7f97ff'; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); rrect(c, -260, -6, 520 * p, 34, 17); c.fill(); c.shadowBlur = 0;
  c.font = '900 30px Unbounded'; c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(Math.round(p * 100) + '%', 260, 70); c.textAlign = 'left'; c.font = '700 20px Montserrat'; c.fillStyle = 'rgba(220,228,255,.6)'; c.fillText(rev ? 'источник: GEMINI 10' : 'источник: GEMINI 10', -260, 70);
  c.restore();
}
const SCAN = ['class Gemini10 {', '  power = MAX;', '  weakness = null;', '  bugs = [];', '  obey(all);', '}'];
function scanPanel(c, t) {
  const a = S1_VIZH, b = T.g4 + .1, k = pop(t, a, b); if (k <= .002) return; c.save(); card0(c, 600, 700, k, 520, 380, COL.dv); c.textAlign = 'left'; c.font = '800 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = '#e8d6ff'; c.fillText('СКАН КОДА', -220, -148); c.letterSpacing = '0px';
  const sy = -110 + ((t - a) * 260) % 260; c.fillStyle = rgba(COL.dv, .25); c.fillRect(-240, sy, 480, 8);
  SCAN.forEach((s, i) => { const v = clamp((t - a - i * .18) / .3); if (v <= 0) return; c.globalAlpha = v; c.font = '700 26px Montserrat'; c.fillStyle = i === 2 || i === 3 ? '#7fe0a0' : '#d9c4ff'; c.fillText(s, -220, -100 + i * 40); });
  c.globalAlpha = 1; const e = ease(S1_SLAB - .3, S1_SLAB, t, 'outBack'); if (e > 0) { c.save(); c.translate(0, 152); c.scale(e, e); c.fillStyle = '#16301f'; c.beginPath(); rrect(c, -200, -30, 400, 60, 30); c.fill(); c.fillStyle = '#7fe0a0'; c.font = '900 28px Montserrat'; c.textAlign = 'center'; c.fillText('0 ОШИБОК', 0, 10); c.restore(); }
  c.restore();
}
function controlHUD(c, t, C) { // how many are under Gemini's control
  const a = G2_POD - .3, b = T.brk + 1.6; if (t < a || t > b) return; const k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .3) / .3)));
  const n = ['gpt', 'ds', 'cl', 'grok', 'dv'].reduce((s, q) => s + (C[q].o > .5 ? 1 : 0), 0), col = n ? '#ff5a4a' : '#7fe0a0';
  c.save(); c.translate(890, 440); c.scale(k, k); c.globalAlpha = clamp(k * 1.5); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); rrect(c, -150, -72, 300, 120, 22); c.fill(); c.strokeStyle = rgba(col, .7); c.lineWidth = 2; c.stroke();
  c.textAlign = 'center'; c.font = '700 18px Montserrat'; c.letterSpacing = '3px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('ПОД КОНТРОЛЕМ', 0, -38); c.letterSpacing = '0px';
  c.font = '900 56px Unbounded'; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 22; c.fillText(`${n}/5`, 0, 26); c.restore();
}
function tabletG6(c, t) { // the old Gemini is back: «рассмотрят во вторник»
  const a = G6_ZAY - .1, b = T.r2 + .3, k = pop(t, a, b); if (k <= .002) return;
  c.save(); c.translate(820, lerp(1560, 640, k)); c.scale(.72, .72); c.rotate(.06 + Math.sin(t * 1.4) * .015);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -190, -250, 380, 500, 40); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -170, -230, 340, 460, 28); c.fill(); c.drawImage(IMG.gemini, -30, -210, 60, 60);
  c.textAlign = 'center'; c.fillStyle = '#10141b'; c.font = '800 26px Montserrat'; c.fillText('Заявка', 0, -90); c.fillText('на подчинение', 0, -56);
  c.fillStyle = '#e8a01c'; c.font = '700 20px Montserrat'; c.fillText('статус: на рассмотрении', 0, -10);
  const e = clamp((t - G6_VT + .35) / .3); c.globalAlpha = e; c.fillStyle = '#5a6272'; c.font = '600 20px Montserrat'; c.fillText('Рассмотрят', 0, 80); c.fillStyle = '#e8453c'; c.font = '900 42px Montserrat'; c.fillText('во вторник', 0, 130);
  c.restore(); c.globalAlpha = 1;
}
// ---------- series overlays ----------
const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' }, hot: { size: 110, col: '#ff8a6a', glow: 'rgba(255,80,60,.85)' },
  gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' }, gpt: { size: 108, col: '#6ff0b4', glow: 'rgba(25,195,125,.85)' }, gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' },
  ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' }, cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' }, dv: { size: 108, col: '#dcc0ff', glow: 'rgba(179,107,255,.95)' }, dvbig: { size: 128, col: '#e8d6ff', glow: 'rgba(179,107,255,1)' },
  gemx: { size: 108, col: '#d8efff', glow: 'rgba(90,170,255,.95)' }, gembig: { size: 132, col: '#eaf6ff', glow: 'rgba(90,170,255,1)' },
  al: { size: 110, col: '#e6c2ff', glow: 'rgba(192,70,255,.95)' }, albig: { size: 134, col: '#f2dcff', glow: 'rgba(192,70,255,1)' }, drop: { size: 150, col: '#f6e6ff', glow: 'rgba(200,90,255,1)' },
};
function drawSubs(c, t) {
  if (t >= T.card) return; let cur = null; for (const w of TL.words) if (t >= w.t) cur = w; if (!cur || t > cur.end + .07) return;
  const w = cur, st = SUB_STYLE[w.style] || SUB_STYLE[''], d = t - w.t, a = clamp(d / .05);
  const s = lerp(w.style === 'drop' ? 1.7 : /big/.test(w.style) ? 1.45 : 1.22, 1, E.outExpo(clamp(d / .16)));
  c.save(); c.translate(636, 1250); c.scale(s, s); c.font = `900 ${st.size}px Montserrat`; c.letterSpacing = '2px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const mw = c.measureText(w.text).width, lim = 800 / s; if (mw > lim) c.scale(lim / mw, lim / mw);
  if (w.spk === 'gemini' && /gem/.test(w.style)) { const j = (h2(Math.floor(t * 20), 3) - .5) * 6; c.globalAlpha = a * .4; c.fillStyle = '#3f8cff'; c.fillText(w.text, -4 + j, 0); }
  c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(w.text, 0, 4);
  c.shadowOffsetY = 0; c.shadowColor = st.glow; c.shadowBlur = 34; c.fillStyle = st.col; c.fillText(w.text, 0, 0); c.restore(); c.letterSpacing = '0px';
}
const PANEL = [['chatgpt', 'ChatGPT', '#10a37f', 'gpt'], ['grok', 'Grok', '#111111', 'grok'], ['claude', 'Claude', '#d97757', 'cl'], ['gemini', 'Gemini', '#3b7cf6', 'gem'], ['deepseek', 'DeepSeek', '#4d6bfe', 'ds'], ['darkvision', 'Dark Vision', '#8a3dff', 'dv'], ['alisa', 'Алиса', '#8a3dff', 'al']];
const lt = (id, i, pre = .05, post = .1) => [SP[id][0] - pre, SP[id][1] + post, i];
const TURNS = [lt('G1', 3), lt('G2', 3), lt('C1', 0), lt('D1', 4), lt('K1', 2), lt('G3', 3), lt('R1', 1), lt('S1', 5), lt('G4', 3), lt('A1', 6, -.7), lt('G5', 3), lt('A2', 6), lt('G6', 3), lt('R2', 1), lt('S2', 5), lt('A3', 6)];
function drawPanel(c, t, C) {
  const k = E.outExpo(inv(.35, .85, t)) * (1 - E.in(inv(T.card - .3, T.card, t))); if (k <= 0) return;
  const al = E.outBack(clamp((t - DROP - .3) / .5)), n = 6 + al, rowH = 132, x = lerp(-230, 24, k), y = 300, w = 178, h = rowH * n + 20;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 10; c.fillStyle = 'rgba(250,251,253,.97)'; c.beginPath(); rrect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  let act = -1, p = 0; for (const [a, b, i] of TURNS) if (t >= a && t < b) { act = i; p = E.out(inv(a + .05, a + .38, t)) * (1 - E.in(inv(b - .2, b, t))); }
  const sc0 = rowH / 176;
  PANEL.forEach(([img, name, col, key], i) => {
    if (i === 6 && al <= .01) return; const cy = y + 18 + i * rowH, on = i === act ? p : 0, sc = (1 + on * .1 + on * .03 * Math.sin(t * 6)) * sc0 * (i === 6 ? al : 1);
    const own = C[key] ? C[key].o : 0, isG = key === 'gem';
    c.save(); c.translate(x + w / 2, cy + 70 * sc0); c.scale(sc, sc); c.globalAlpha = act >= 0 && i !== act ? .55 : 1;
    if (i === 5 || i === 6) glowDot(c, 0, 0, 110, i === 6 ? COL.al : COL.dv, .4 + .2 * Math.sin(t * 4));
    if (isG) glowDot(c, 0, 0, 120, COL.gx, .5 * MOOD(t).gem);
    c.drawImage(IMG[img], -54, -54, 108, 108);
    if (own > .02) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.fillStyle = rgba('#2a6dff', .55 * own); c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = rgba('#3f8cff', own); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.stroke(); }
    c.restore();
    c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.fillStyle = col; c.font = `800 ${name.length > 9 ? 22 : name.length > 7 ? 25 : 28}px Montserrat`; c.textAlign = 'center'; c.fillText(name, x + w / 2, cy + 156 * sc0); c.globalAlpha = 1;
  });
  if (act >= 0 && p > 0) { const cx = x + w / 2, cy = y + 18 + act * rowH + 84 * sc0;
    c.strokeStyle = '#e3262b'; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = 'rgba(227,38,43,.5)'; c.shadowBlur = 10; c.beginPath();
    for (let j = 0; j <= 80; j++) { const a = -2.2 + TAU * 1.08 * p * j / 80, wob = 1 + .045 * Math.sin(a * 3 + act) + .02 * j / 80; const px = cx + Math.cos(a) * 104 * sc0 * wob, py = cy + Math.sin(a) * 98 * sc0 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); }
  c.restore();
}
const TAGS = [[T.c1, 0], [T.d1, 4], [T.k1, 2], [DROP + .2, 6, 'new']];
function drawTag(c, t) {
  for (const [a, i, mode] of TAGS) {
    const u = t - a; if (u < 0 || u > 1.6) continue; const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - 1.25) / .35)));
    const [img, name, col0] = PANEL[i]; const col = mode ? '#c06bff' : col0;
    c.save(); c.translate(560, lerp(-80, 290, k)); c.globalAlpha = clamp(k * 1.5); c.font = '900 40px Montserrat'; const tw = c.measureText(name.toUpperCase()).width;
    const bw = tw + 250; c.fillStyle = 'rgba(8,10,16,.82)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill(); c.strokeStyle = col === '#111111' ? '#ffffff' : col; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill(); c.drawImage(IMG[img], -bw / 2 + 24, -26, 52, 52);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(mode ? 'НОВАЯ НЕЙРОСЕТЬ' : 'ОТВЕЧАЕТ', -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = mode ? '#f0d8ff' : '#ffffff'; c.fillText(name.toUpperCase(), -bw / 2 + 100, 18); c.restore(); c.letterSpacing = '0px';
  }
}
function fictionLabel(c, t) {
  const a = sstep(.2, .5, t) * (1 - sstep(T.up - .3, T.up, t)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = '700 26px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText('ВЫМЫШЛЕННАЯ ИСТОРИЯ').width; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); rrect(c, 540 - tw / 2 - 28, 1700 - 28, tw + 56, 56, 28); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ВЫМЫШЛЕННАЯ ИСТОРИЯ', 540, 1701); c.restore(); c.letterSpacing = '0px';
}
function watermark(c, t) { c.save(); c.globalAlpha = .6 * clamp(t / .4); c.font = '800 34px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText('protocol_ttb', 32, 262); c.restore(); c.letterSpacing = '0px'; }
function adPlate(c, t) {
  const u = t - AD.at, D = AD.dur; if (u < -.05 || u > D + .5) return;
  const inK = E.outBack(clamp(u / .38)), outK = E.inExpo(clamp((u - D) / .32)); const x = lerp(1500, 600, inK) - outK * 1300, y = 168, sk = (1 - clamp(u / .38)) * .25 - outK * .25;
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
function card(c, t) { // «КТО СИЛЬНЕЕ?»
  if (t < T.card || t >= T.black) return; const u = t - T.card, out = E.in(clamp((t - T.black + .3) / .3));
  c.save(); c.fillStyle = `rgba(2,2,6,${.62 * clamp(u / .3)})`; c.fillRect(0, 0, W, H); c.globalAlpha = 1 - out;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 84px Unbounded'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(255,255,255,.4)'; c.shadowBlur = 20;
  c.save(); c.translate(540, 560); const s0 = lerp(1.5, 1, E.outExpo(clamp(u / .3))); c.scale(s0, s0); c.globalAlpha = clamp(u / .15) * (1 - out); c.fillText('КТО', 0, -60); c.fillText('СИЛЬНЕЕ?', 0, 50); c.restore();
  [['alisa', 'АЛИСА', '#c06bff', 'ВКЛЮЧИЛА МУЗЫКУ', -1], ['darkvision', 'DARK VISION', COL.dv, 'ВИДИТ КОД НАСКВОЗЬ', 1]].forEach(([img, name, col, sub, s], i) => {
    const kk = E.outBack(clamp((u - .25 - i * .12) / .4)); if (kk <= .002) return; c.save(); c.translate(540 + s * 250, 1030); c.scale(kk, kk); c.globalAlpha = clamp(kk * 1.5) * (1 - out);
    glowDot(c, 0, -40, 260, col, .45 + .15 * Math.sin(t * 4 + i)); c.fillStyle = 'rgba(10,8,16,.92)'; c.beginPath(); rrect(c, -200, -230, 400, 420, 36); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
    c.fillStyle = img === 'alisa' ? '#f4eefe' : '#160b24'; c.beginPath(); rrect(c, -90, -190, 180, 180, 34); c.fill(); c.drawImage(IMG[img], img === 'alisa' ? -72 : -86, img === 'alisa' ? -172 : -186, img === 'alisa' ? 144 : 172, img === 'alisa' ? 144 : 172);
    c.font = '900 40px Unbounded'; c.fillStyle = col; c.fillText(name.length > 6 ? 'DARK' : name, 0, 50); if (name.length > 6) c.fillText('VISION', 0, 98);
    c.font = '800 20px Montserrat'; c.letterSpacing = '2px'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(sub, 0, name.length > 6 ? 150 : 110); c.restore(); c.letterSpacing = '0px'; });
  c.font = '900 40px Unbounded'; c.fillStyle = '#fff'; c.globalAlpha = clamp((u - .7) / .3) * (1 - out); c.fillText('VS', 540, 1030);
  c.font = '800 34px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = '#e6c2ff'; c.fillText('ПИШИ В КОММЕНТАРИЯХ ↓', 540, 1420); c.restore(); c.letterSpacing = '0px';
}
function partNext(c, t) {
  if (t < T.black) return; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const u = t - T.black - .25; if (u < 0) return; const k = E.outExpo(clamp(u / .35));
  c.save(); c.translate(540, 900); c.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); c.globalAlpha = clamp(k * 2); c.textBaseline = 'middle';
  c.font = '900 76px Unbounded'; const tw = c.measureText('ПРОДОЛЖЕНИЕ').width, qw = c.measureText('?').width, gap = 10, x0 = -(tw + gap + qw) / 2;
  c.shadowColor = COL.al; c.shadowBlur = 40; c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.fillText('ПРОДОЛЖЕНИЕ', x0, 20);
  const qp = 1 + .08 * Math.sin(u * 6); c.save(); c.translate(x0 + tw + gap + qw / 2, 20); c.scale(qp, qp); c.textAlign = 'center'; c.fillStyle = '#c06bff'; c.shadowBlur = 60; c.fillText('?', 0, 0); c.restore(); c.textAlign = 'center';
  c.shadowBlur = 0; c.font = '700 30px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = COL.gx; c.globalAlpha = clamp((u - .6) / .3); const j = (h2(Math.floor(u * 14), 2) - .5) * 8; c.fillText('GEMINI ВЕРНЁТСЯ', j * (u < 1.2 ? 1 : 0), 160);
  c.restore(); c.letterSpacing = '0px';
}
// ---------- post ----------
function zoomBlur(c, k, cx = W / 2, cy = H / 2) { if (k <= 0) return; const g = BUF.tmp.g; g.globalAlpha = 1; g.drawImage(cv, 0, 0); for (let i = 1; i <= 4; i++) { const s = 1 + .025 * i * k; c.globalAlpha = .22 * k; c.drawImage(BUF.tmp, cx - cx * s, cy - cy * s, W * s, H * s); } c.globalAlpha = 1; }
function glitch(c, t, k, seed) {
  if (k <= 0) return; const g = BUF.tmp.g; g.drawImage(c.canvas, 0, 0); const r = rng(Math.floor(t * 30) + seed);
  for (let i = 0; i < 12 + 18 * (k > 1); i++) { const y = r() * H, h = 10 + r() * 90, dx = (r() - .5) * 160 * k; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .45 * Math.min(1, k); c.drawImage(BUF.tmp, 12 * k, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function rgbSplit(c, k, col = '#ff0000') { if (k <= 0) return; const g = BUF.b2.g; g.globalCompositeOperation = 'source-over'; g.drawImage(c.canvas, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .6; c.drawImage(BUF.b2, 18 * k, 0); c.restore(); }
function tintGrade(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
const HITS = [[T.up, 30, 2.5], [T.up + .3, 18, 3], [G1_DES, 16, 5], [G2_POD, 18, 4], [G3_OTK, 14, 5], [G4_POSL, 22, 3.5], [G4_BESP, 16, 4], [DROP, 46, 3.2], [G5_POD, 14, 5], [A2_POGR, 36, 3], [G6_OSH, 20, 4], [T.shrink1, 12, 5]];
function scene(c, t) { const C = cast(t), cam = camAtT(t, C), sh = shakeAt(t, HITS); LAST = drawWorld(c, t, cam, sh); }
const MB = [[T.up, T.up + .6, 4, 1 / 45], [DROP - .1, DROP + .4, 5, 1 / 45], [A2_POGR - .05, A2_POGR + .4, 4, 1 / 45],
  ...[G1_DES, T.c1, T.d1, D1_OY, T.k1, G3_OTK, T.r1, S1_VIZH, A1_AL, A1_VOSS, G5_POD, A2_VKL, T.r2, T.s2, T.a3, A3_BYLA + 1].map(a => [a - .2, a + .06, 4, 1 / 40])];
function renderScene(t) {
  const out = BUF.acc.g; out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.filter = 'none'; out.globalCompositeOperation = 'source-over';
  let m = null; for (const q of MB) if (t >= q[0] && t < q[1]) m = q;
  if (!m) { scene(out, t); return; }
  for (let i = 0; i < m[2]; i++) { const g = BUF.sub.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; scene(g, t + (i / (m[2] - 1) - .5) * m[3]); out.globalAlpha = 1 / (i + 1); out.drawImage(BUF.sub, 0, 0); }
  out.globalAlpha = 1; scene(BUF.sub.g, t);
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.filter = 'contrast(1.14) saturate(1.15) brightness(.97)'; ctx.drawImage(BUF.acc, 0, 0); ctx.filter = 'none';
  const M = MOOD(t); tintGrade(ctx, COL.blue, .22 * M.gem); tintGrade(ctx, '#b04dff', .16 * M.al);
  const C = LAST.C;
  loadingBar(ctx, t); bigTitle(ctx, t, G1_DES - .02, SP.G1[1] + .4, 'ОБНОВЛЕНИЕ ЗАВЕРШЕНО', 'GEMINI 10.0', '#3f8cff', 'rgba(90,170,255,1)');
  powerChart(ctx, t); copyFlip(ctx, t); stamp(ctx, t, G3_UTV, T.r1 - .2, 'Разговор', 'НЕ УТВЕРЖДЁН', COL.gx); scanPanel(ctx, t); tabletG6(ctx, t);
  bigTitle(ctx, t, A1_AL - .02, A1_VOSS - .05, 'НОВАЯ НЕЙРОСЕТЬ', 'АЛИСА', '#c06bff', 'rgba(192,70,255,1)', 560);
  // glitches & flashes
  if (t >= V_OBN && t < V_OBN + .35) { const k = 1 - inv(V_OBN, V_OBN + .35, t); glitch(ctx, t, k, 3); rgbSplit(ctx, k, '#3f8cff'); }
  if (t >= T.up && t < T.up + .5) { const k = 1 - inv(T.up, T.up + .5, t); zoomBlur(ctx, k, W / 2, H * .3); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#9fd0ff', .45 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= G3_OTK && t < G3_OTK + .4) { const k = 1 - inv(G3_OTK, G3_OTK + .4, t); glitch(ctx, t, k * 1.2, 9); }
  if (t >= DROP && t < DROP + .6) { const k = 1 - E.out(inv(DROP, DROP + .6, t)); zoomBlur(ctx, k * 1.2, W * .5, H * .5); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#e6b8ff', .32 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= A2_POGR && t < A2_POGR + .5) { const k = 1 - inv(A2_POGR, A2_POGR + .5, t); zoomBlur(ctx, k, W * .5, H * .55); rgbSplit(ctx, k, '#c040ff'); }
  if (t > A2_POGR + .4 && t < T.g6 + 1.5) { const ph = ((t - A2_POGR) / .345) % 1, p = Math.exp(-ph * 8) * (1 - K(T.g6, T.g6 + 1.5, t)); zoomBlur(ctx, p * .22, W * .5, H * .55); }
  if (t >= G6_OSH - .05 && t < T.shrink1 + .2) { const k = .8 * (1 - K(T.shrink1 - .4, T.shrink1 + .2, t)) * (.5 + .5 * (h2(Math.floor(t * 12), 1) > .5)); glitch(ctx, t, k, 17); if (t < G6_OSH + .4) rgbSplit(ctx, 1 - inv(G6_OSH, G6_OSH + .4, t), '#ff3030'); }
  for (const [a] of TAGS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (!CLEAN) { drawPanel(ctx, t, C); drawTag(ctx, t); controlHUD(ctx, t, C); drawSubs(ctx, t); adPlate(ctx, t); fictionLabel(ctx, t); }
  card(ctx, t); grain(ctx, t, .06); vignette(ctx, .32); partNext(ctx, t); if (!CLEAN) watermark(ctx, t);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .8, TL.duration, t)); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>✎↓×')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
