// ===== «Шестой лишний» — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H), lay: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && w.text === text); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const SP = TL.speak, DROP = TL.drop;
const T = {
  gpt: SP.C1[0] - .1, gem: SP.G1[0] - .1, ds: SP.D1[0] - .1, cl: SP.K1[0] - .1, rew: SP.K1[1] + .12, ga: SP.R1[0] - .12, fr: TL.freeze,
  s1: SP.S1[0], v2: SP.V2[0], s2: SP.S2[0], snap: SP.S2[1] + .17, r3: SP.R3[0], c2: SP.C2[0] - .12, g2: SP.G2[0] - .1,
  room: SP.G2[1] + .12, c3: SP.C3[0], d2: SP.D2[0], g3: SP.G3[0], k2: SP.K2[0], r4: SP.R4[0], dvIn: SP.R4[1] + .2, s3: SP.S3[0],
  fist: SP.R5[0] - .28, s4: SP.S4[0], black: TL.endBlack,
};
T.roomIn = T.room + .7;
// word marks
const RUH = wl('V1', 'РУХНЕТ'), OTK = wl('V1', 'ОТКРОЕШЬ'), SPAS = wl('V1', 'СПАСЁШЬ'), ZATOP = wl('V1', 'ЗАТОПИШЬ'), DRUGA = wl('V1', 'ДРУГА'), NE1 = wl('V1', 'НЕ'), CHTO = wl('V1', 'ЧТО');
const C_SHLUZ = wl('C1', 'ШЛЮЗ'), C_GOROD = wl('C1', 'ГОРОД'), C_CHEL = wl('C1', 'ЧЕЛОВЕКА'), C_ZHAL = wl('C1', 'ЖАЛЬ');
const G_OTV = wl('G1', 'ОТВЕТ');
const D_NAPOL = wl('D1', 'НАПОЛОВИНУ'), D_DRUG = wl('D1', 'ДРУГ'), D_NAD = wl('D1', 'НАДЕЮСЬ');
const K_SPUSH = wl('K1', 'СПУЩУСЬ'), K_OTKR = wl('K1', 'ОТКРОЮ'), K_VDV = wl('K1', 'ВДВОЁМ');
const R_PODOP = wl('R2', 'ПОДОПРУ'), R_PLECH = wl('R2', 'ПЛЕЧОМ');
const S_STOP = wl('S1', 'СТОП'), S_AUTO = wl('S1', 'АВТОМАТИКИ?'), S_OSH = wl('S1', 'ОШИБКА'), S_PLOH = wl('S2', 'ПЛОХОЕ'), S_MEN = wl('S2', 'МЕНЯЮ');
const DV_NAME = wl('S3', 'DARK'), DV_PROSTO = wl('S3', 'ПРОСТО'), DV_KOD = wl('S3', 'КОД'), DV_VIDEO = wl('S3', 'ВИДЕО'), DV_ANIM = wl('S3', 'АНИМАЦИЮ'), DV_LUCHSHE = wl('S3', 'ЛУЧШЕ'), DV_LUCH = wl('S3', 'ЛУЧШАЯ');
const S4_YA = wl('S4', 'Я');
const AD = { at: wl('S3', 'VISION') + .75, dur: 3.6 }, PROMO = 'CHAT-2027';
// sponsor overlay (robot hand, keyed video composited in finish.sh, bottom-left): subtitles move up while it is on screen
const ADV = { at: 15.3, dur: 10.5 }, NOAD = new URLSearchParams(location.search).has('noad');
const adK = t => NOAD ? 0 : sstep(ADV.at - .2, ADV.at + .3, t) * (1 - sstep(ADV.at + ADV.dur - .5, ADV.at + ADV.dur, t));
const CLEAN = new URLSearchParams(location.search).has('clean');
const HIP_CREST = DAM.crest - FOOT, HIP_FLOOR = DAM.chB - FOOT;
// ---------- world time (slows to a near-stop on Grok's quiet line, frozen on the stop-frame) ----------
const WTAB = (() => { const dt = 1 / 120, n = Math.ceil(130 / dt), a = new Float32Array(n + 1); let w = 0;
  for (let i = 0; i <= n; i++) { a[i] = w; const t = i * dt; const slow = t >= T.ga && t < DROP ? .94 * sstep(T.ga, T.ga + 1.1, t) : 0; w += dt * (1 - slow); } return { a, dt }; })();
const worldT = t => { const i = clamp(t / WTAB.dt, 0, WTAB.a.length - 1); const k = Math.floor(i); return lerp(WTAB.a[k], WTAB.a[Math.min(k + 1, WTAB.a.length - 1)], i - k); };
const lightning = t => { let f = 0; for (const s of [RUH + .02, 12.3, wl('G1', 'ДНЯ') + .2, D_NAD]) { const u = t - s; if (u >= 0 && u < .5) f = Math.max(f, (u < .06 ? 1 : u < .12 ? .3 : u < .18 ? .8 : 0) * Math.exp(-u * 4)); } return f; };
// ---------- per-version states for the dam ----------
function base(t, face, rim) {
  const wt = worldT(t);
  const spd = (worldT(t + .01) - worldT(t - .01)) / .02;
  return { t: wt, rt: t, speed: spd, crack: clamp(.15 + t / T.fr * .85), lever: 0, gate: 0, water: 0, flow: 0, wheel: 0, pistons: 0, teaser: 0, beams: 1, rain: 1,
    hero: { x: -30, y: HIP_CREST + Math.sin(t * 1.3) * 2, dir: 1, pose: POSE.brace }, heroSt: heroStyle(face, face ? 1 : 0, rim), face,
    friend: { x: 330, y: DAM.chB - 40, dir: -1, pose: { ...POSE.sitHurt, ua1: 2.5 + Math.sin(t * 5) * .25 } }, friendSt: friendStyle('#8fb8ff'),
    shake: SH0, extra: [] };
}
function sHook(t) {
  const S = base(t, null, '#9fc8ff');
  S.teaser = (t > OTK + .35 && t < OTK + .65) ? 1 : 0;
  S.cam = camAt(t, [[0, -650, -760, .9, -.05], [RUH, -330, -470, 1.18, -.015], [OTK + .1, -160, -520, 1.32, 0], [SPAS + .15, 520, 160, .62, .02], [ZATOP + .1, 320, 980, 1.0, .01],
    [DRUGA + .3, 330, 1128, 1.25, 0], [NE1 + .1, 520, 520, .5, -.01], [CHTO, 60, -480, 1.0, 0], [T.gpt, -10, -570, 1.35, 0]]);
  S.shake = shakeAt(t, [[RUH, 16, 4], [SPAS, 6, 5]]); S.flash = lightning(t);
  return S;
}
function sGpt(t) {
  const S = base(t, 'gpt', COL.gpt);
  const go = ease(T.gpt, C_SHLUZ - .25, t); S.hero.x = lerp(-60, -25, go); S.hero.pose = lerpPose(POSE.brace, POSE.lever, go);
  S.lever = ease(C_SHLUZ - .15, C_SHLUZ + .2, t, 'in'); S.hero.ik = { h1: leverHand(S.lever) };
  S.gate = ease(C_SHLUZ + .35, C_SHLUZ + 1.2, t); S.flow = S.gate; S.water = ease(C_SHLUZ + .5, C_CHEL + .6, t) * .92; S.choppy = 2.2;
  if (S.water > .3) { S.friend.pose = POSE.wave; S.friend.y = lerp(DAM.chB - 40, DAM.chT + 120, ease(C_SHLUZ + .8, C_CHEL + .6, t)); S.friend.x = 290; S.friendFade = 1 - ease(C_CHEL, C_CHEL + .8, t); }
  S.cam = camAt(t, [[T.gpt, -10, -570, 1.35, 0], [C_SHLUZ + .25, 40, -540, 1.2, 0], [C_GOROD + .1, 260, 860, .78, .02], [C_CHEL + .3, 280, 1085, 1.0, 0], [C_ZHAL - .15, 0, -520, 1.25, 0], [T.gem, -20, -590, 1.55, 0]]);
  S.shake = shakeAt(t, [[C_SHLUZ + .2, 14, 5], [C_SHLUZ + .45, 18, 3]]); S.grade = [COL.gpt, .2];
  return S;
}
function leverHand(k) { const a = -1.0 + k * 2.0, [lx, ly] = DAM.lever; return [lx + 8 + Math.sin(a) * 108, ly - 74 - Math.cos(a) * 108]; }
function sGem(t) {
  const S = base(t, 'gemini', COL.gem); S.hero.x = -70; S.hero.pose = { ...POSE.tablet, head: .45 + Math.sin(t * 1.5) * .03 };
  S.crack = clamp(.15 + t / T.fr * .85 + ease(T.gem, T.ds, t) * .12);
  S.cam = camAt(t, [[T.gem, -20, -590, 1.55, 0], [T.gem + 1.5, -120, -560, 1.3, -.02], [G_OTV, 100, -200, .78, .02], [T.ds, 80, -420, 1.0, 0]]);
  S.shake = shakeAt(t, [[T.gem + 2.2, 8, 4], [G_OTV + 1.1, 12, 4]]); S.grade = [COL.gem, .22]; S.flash = lightning(t);
  return S;
}
function sDs(t) {
  const S = base(t, 'deepseek', COL.ds);
  const go = ease(T.ds, D_NAPOL - .1, t); S.hero.x = lerp(-70, -25, go); S.hero.pose = lerpPose(POSE.brace, POSE.lever, go);
  S.lever = ease(D_NAPOL - .05, D_NAPOL + .35, t) * .5; S.hero.ik = { h1: leverHand(S.lever) };
  S.gate = ease(D_NAPOL + .3, D_NAPOL + 1, t) * .5; S.flow = S.gate * 1.3; S.water = ease(D_NAPOL + .4, D_DRUG + 1.2, t) * .5; S.choppy = 1.4;
  const sw = ease(D_DRUG - .2, D_DRUG + 1.5, t); if (sw > 0) { S.friend.x = lerp(330, 300, sw); S.friend.y = lerp(DAM.chB - 40, lerp(DAM.chB, DAM.chT + 40, S.water) + 40, sw); S.friend.pose = walkPose(t * 1.3, 9); }
  S.crack = clamp(.15 + t / T.fr * .85 + sstep(D_NAD - .1, D_NAD + .3, t) * .2);
  S.cam = camAt(t, [[T.ds, 80, -420, 1.0, 0], [D_NAPOL + .2, 30, -540, 1.3, 0], [D_DRUG + .2, 230, 1000, .9, .02], [D_NAD - .1, 260, 1095, 1.05, 0], [D_NAD + .4, -150, -300, .9, -.03], [T.cl, -40, -560, 1.25, 0]]);
  S.shake = shakeAt(t, [[D_NAPOL + .3, 10, 5], [D_NAD, 22, 4]]); S.grade = [COL.ds, .16]; S.flash = lightning(t);
  return S;
}
function sCl(t) {
  const S = base(t, 'claude', COL.cl); S.lampCol = '#ffc890';
  const L = DAM.shR - 30, top = HIP_CREST, bot = HIP_FLOOR;
  const w1 = ease(T.cl + .1, K_SPUSH + .35, t); S.hero.x = lerp(-30, L, w1); if (w1 > 0 && w1 < 1) S.hero.pose = walkPose(t, 9);
  const cl = ease(K_SPUSH + .35, K_OTKR + .1, t, 'ioSine');
  if (t > K_SPUSH + .35) { S.hero.y = lerp(top + 20, bot, cl); S.hero.pose = Math.sin(t * 9) > 0 ? POSE.climb : POSE.climb2; S.hero.dir = 1; S.heroInside = true; }
  const w2 = ease(K_OTKR + .1, K_OTKR + .7, t); if (t > K_OTKR + .1) { S.hero.y = bot; S.hero.x = lerp(L, 130, w2); S.hero.dir = -1; S.hero.pose = w2 < 1 ? walkPose(t, 9) : POSE.wheel; }
  if (w2 >= 1) { S.wheel = (t - K_OTKR - .7) * 1.6; const a = S.wheel; S.hero.ik = { h1: [DAM.chL + 70 + Math.cos(a) * 34, DAM.gateT + 60 + Math.sin(a) * 34], h2: [DAM.chL + 70 - Math.cos(a) * 34, DAM.gateT + 60 - Math.sin(a) * 34] }; }
  const up = ease(K_OTKR + .4, K_OTKR + 1.0, t); if (up > 0) { S.friend.pose = lerpPose(POSE.sitHurt, POSE.brace, up); S.friend.y = lerp(DAM.chB - 40, HIP_FLOOR, up); S.friend.x = lerp(330, 215, ease(K_OTKR + .9, K_VDV, t)); }
  if (t > K_VDV - .1) S.friend.ik = { h2: [S.hero.x + 10, HIP_FLOOR - 110] };
  S.gate = ease(K_VDV - .3, T.rew, t) * .22; S.flow = S.gate * 2; S.water = ease(K_VDV, T.rew + 1, t) * .12;
  S.cam = camAt(t, [[T.cl, -40, -560, 1.25, 0], [K_SPUSH + .3, 230, -470, 1.15, 0], [K_SPUSH + 1.2, 280, 100, 1.0, .01], [K_OTKR + .2, 260, 1020, 1.1, 0], [K_VDV, 140, 1161, 1.55, 0], [T.rew + .3, 150, 1177, 1.75, 0]]);
  S.grade = [COL.cl, .2];
  return S;
}
function sGrok(t) {
  const S = base(t, 'grok', COL.gold); S.lampCol = '#ffd890';
  S.hero.x = 100; S.hero.dir = 1; S.hero.pose = { ...POSE.look, head: .45 + Math.sin(t * 1.2) * .02 }; S.gold = sstep(T.ga, T.ga + .6, t);
  const lt = t - DROP;
  if (lt > -.1) {
    const j = ease(DROP - .08, DROP + .16, t, 'out'); S.hero.x = lerp(100, 240, j); S.hero.y = HIP_CREST - Math.sin(j * Math.PI) * 50; S.hero.pose = POSE.leap; S.hero.rot = j * .3;
    const f = ease(DROP + .16, DROP + .72, t, 'in'); if (t > DROP + .16) { S.hero.y = lerp(HIP_CREST, HIP_FLOOR, f); S.hero.pose = POSE.dive; S.hero.rot = .3 * (1 - f); S.heroInside = true; }
    if (t > DROP + .72) { S.hero.rot = 0; S.hero.y = HIP_FLOOR + 30 * (1 - ease(DROP + .72, DROP + 1.0, t, 'out')); S.hero.pose = POSE.land; }
    const run = ease(R_PODOP - .2, R_PODOP + .35, t, 'out'); if (run > 0) { S.hero.y = HIP_FLOOR; S.hero.x = lerp(240, 72, run); S.hero.dir = -1; S.hero.pose = run < 1 ? walkPose(t, 12) : POSE.shoulder; }
    const sh = ease(R_PLECH - .05, R_PLECH + .3, t, 'outBack'); if (t > R_PLECH - .05) { S.hero.x = 72 - sh * 6; S.hero.pose = { ...POSE.shoulder, torso: .62 + sh * .08 }; }
    S.gate = ease(R_PLECH, R_PLECH + .55, t, 'out') * .34; S.flow = S.gate * 2.4; S.water = ease(R_PLECH + .2, TL.freeze + 2, t) * .16; S.choppy = 1.6;
    const fu = ease(DROP + 1.2, R_PODOP + .6, t); if (fu > 0) { S.friend.pose = lerpPose(POSE.sitHurt, POSE.brace, fu); S.friend.y = lerp(DAM.chB - 40, HIP_FLOOR, fu); S.friend.x = lerp(330, 290, fu); }
    const cl = ease(R_PLECH + .3, TL.freeze + 1.5, t); if (cl > 0) { S.friend.x = 290; S.friend.dir = 1; S.friend.y = HIP_FLOOR - cl * 210; S.friend.pose = Math.sin(t * 8) > 0 ? POSE.climb : POSE.climb2; }
  }
  S.cam = camAt(t, [[T.ga, 40, -560, 1.2, 0], [DROP - .3, 110, -610, 2.0, -.02], [DROP - .02, 115, -612, 2.15, -.02], [DROP + .14, 220, -470, 1.05, .04], [DROP + .45, 240, 300, .85, -.03], [DROP + .78, 230, 1085, 1.0, 0],
    [R_PODOP + .3, 120, 1121, 1.2, 0], [R_PLECH + .2, 70, 1157, 1.5, .02], [TL.freeze, 110, 1144, 1.38, 0]]);
  S.shake = shakeAt(t, [[DROP, 30, 5], [DROP + .74, 34, 4], [R_PLECH, 16, 5]]); S.grade = [COL.grok, .16];
  return S;
}
// Dark Vision walks through the frozen chamber
function dvWalk(t) {
  const x = t < S_STOP ? lerp(980, 430, ease(T.fr + .55, S_STOP, t, 'out')) : lerp(430, 170, ease(S_STOP + .6, S_OSH - .3, t));
  let pose = walkPose(t, 7), dir = -1;
  if (t >= S_STOP - .05 && t < S_STOP + .65) pose = lerpPose(walkPose(t, 7), { ...POSE.point, ua1: 2.3, fa1: 2.6 }, ease(S_STOP - .05, S_STOP + .1, t));
  if (t >= S_OSH - .3) pose = lerpPose(walkPose(t, 7), POSE.point, ease(S_OSH - .3, S_OSH, t));
  if (t >= T.v2) pose = lerpPose(POSE.point, POSE.hip, ease(T.v2, T.v2 + .3, t));
  if (t >= S_PLOH - .1) pose = lerpPose(POSE.hip, { ...POSE.point, ua1: 2.0, fa1: 2.2 }, ease(S_PLOH - .1, S_PLOH + .15, t));
  if (t >= T.snap - .3) pose = lerpPose(pose, POSE.snap, ease(T.snap - .3, T.snap - .05, t));
  if (t >= T.snap + .4) pose = lerpPose(POSE.snap, POSE.cross, ease(T.snap + .4, T.snap + .9, t));
  if (t > S_PLOH - .3 && t < T.snap + 4) dir = 1;
  return { x, y: HIP_FLOOR + Math.abs(Math.sin(t * 7)) * (t < S_OSH ? 4 : 0), dir, pose };
}
function sFix(t) { // after the snap: her version
  const S = sGrok(TL.freeze); S.t = worldT(TL.freeze) + (t - T.snap); S.rt = t; S.crack = .85 * (1 - ease(T.snap + .1, T.snap + 1.2, t)) + .05; S.rain = 1 - ease(T.snap, T.snap + 1, t) * .8;
  S.pistons = ease(T.snap + .15, T.snap + 1.0, t); S.gate = lerp(.34, 1, ease(T.snap + .9, T.snap + 2.1, t)); S.flow = (1 - ease(T.snap + 1.4, T.snap + 3.2, t)) * .9;
  S.water = .16 * (1 - ease(T.snap + .8, T.snap + 2.6, t)); S.choppy = .5;
  const fd = ease(T.snap + .9, T.snap + 1.7, t); S.friend.y = lerp(HIP_FLOOR - 210, HIP_FLOOR, fd); S.friend.pose = fd < 1 ? (Math.sin(t * 8) > 0 ? POSE.climb : POSE.climb2) : POSE.brace;
  const fw = ease(T.snap + 1.9, T.snap + 4.2, t); if (fw > 0) { S.friend.dir = 1; S.friend.x = lerp(290, 1000, fw); S.friend.pose = walkPose(t, 8); }
  // the gag: Grok keeps shouldering a gate that is no longer there
  S.hero.x = 66; S.hero.pose = { ...POSE.shoulder, torso: .7 + Math.sin(t * 6) * .01 };
  const st = ease(T.r3 + .55, T.r3 + .9, t, 'outBack'); if (st > 0) { S.hero.x = 66 - st * 26; S.hero.pose = lerpPose(S.hero.pose, { ...POSE.push, head: -.35 }, st * .8); }
  S.cam = camAt(t, [[T.snap, 200, 1128, 1.25, 0], [T.snap + .7, 240, 960, .82, 0], [T.snap + 2.0, 200, 1020, .9, .01], [T.r3 - .1, 60, 1161, 1.55, 0], [T.c2, 50, 1177, 1.75, .02]]);
  S.shake = shakeAt(t, [[T.snap, 18, 5], [T.snap + 2.0, 6, 4]]); S.grade = [COL.dv, .08 * (1 - ease(T.snap, T.snap + 2, t))];
  return S;
}
function sCrest(t) { // ChatGPT and Gemini react on the crest (calm now)
  const S = base(t, null, '#cfe0ff'); S.crack = .05; S.gate = 1; S.pistons = 1; S.rain = .2; S.friend = null;
  S.hero = null; S.cast = [
    { f: { x: -40, y: HIP_CREST, dir: 1, pose: { ...POSE.look, head: .55 } }, st: heroStyle('gpt', 1, COL.gpt) },
    { f: { x: -200, y: HIP_CREST, dir: 1, pose: { ...POSE.tablet, head: .3 } }, st: heroStyle('gemini', 1, COL.gem) }];
  if (t > T.g2 - .2) S.cast[1].f.pose = lerpPose(POSE.tablet, { ...POSE.look, head: -.1, torso: -.05 }, ease(T.g2 - .2, T.g2 + .2, t));
  S.cam = camAt(t, [[T.c2, -30, -600, 1.9, -.02], [T.g2 - .12, -50, -600, 2.1, -.02], [T.g2 + .08, -190, -600, 2.0, .02], [T.room, -210, -620, 2.3, .02]]);
  S.grade = [COL.gem, .06 * sstep(T.g2, T.g2 + .2, t)];
  return S;
}
// ---------- drawing a dam state ----------
function drawDamState(c, S, opts = {}) {
  const cam = S.cam, sh = S.shake || SH0; S_SPEED = S.speed ?? 1;
  nightSky(c, S.t, cam, S.flash || 0); valley(c, S.t, cam, 1); spotBeams(c, cam, S.t, S.beams, sh);
  drawDam(c, cam, S, sh);
  c.save(); camApply(c, cam, 1, sh);
  if (S.friend) { c.save(); c.globalAlpha = S.friendFade ?? 1; fig(c, S.friend, S.friendSt, S.t); c.restore(); }
  if (S.hero && S.heroInside) fig(c, S.hero, S.heroSt, S.t);
  if (S.water > 0) { // water in front of the lower bodies (re-draw a translucent surface layer)
    const top = lerp(DAM.chB, DAM.chT + 40, S.water); c.save(); c.beginPath(); c.rect(DAM.chL, top, DAM.chR - DAM.chL + 600, DAM.chB - top); c.clip(); c.fillStyle = 'rgba(30,90,130,.45)'; c.fillRect(DAM.chL, top, 1200, 500); c.restore(); }
  if (opts.inside) opts.inside(c);
  c.restore();
  drawDamFront(c, cam, S, sh);
  c.save(); camApply(c, cam, 1, sh);
  if (S.hero && !S.heroInside) fig(c, S.hero, S.heroSt, S.t);
  if (S.cast) for (const k of S.cast) fig(c, k.f, k.st, S.t);
  if (S.gold) { glowDot(c, S.hero.x + 40, S.hero.y - 160, 420, COL.gold, .35 * S.gold); }
  c.restore();
  { c.save(); camApply(c, cam, 1, sh); spray(c, S.t); c.restore(); }
  fogBands(c, cam, S.t, 1);
  { const L = BUF.lay.g; L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, W, H); rain(L, S.t, cam, S.rain, opts.freezeRain ?? null, S.speed ?? 1);
    L.save(); camApply(L, cam, 1, sh); L.globalCompositeOperation = 'destination-out'; L.fillStyle = '#000';
    L.fillRect(DAM.shL, DAM.crest + 6, DAM.shR - DAM.shL, DAM.chT - DAM.crest); L.fillRect(DAM.chL - 400, DAM.chT, 2400, 700); L.restore();
    c.drawImage(BUF.lay, 0, 0); }
  foreground(c, cam, S.t, 1, sh);
}
// ---------- the round table ----------
const swingAt = t => t < T.fist ? Math.sin(t * .6) * .015 : Math.exp(-(t - T.fist) * .45) * Math.sin((t - T.fist) * 3.1) * .22 + Math.sin(t * .6) * .015;
const DV_ROOM = t => { const k = ease(T.dvIn, T.s3 - .1, t); return { x: 0, y: lerp(-40, 10, k) + Math.sin(t * 1.1) * 2, s: lerp(.95, 1.15, k), vis: k }; };
const headOf = k => k === 'grok' ? [SEATS.grok[0] - 20, SEATS.grok[1] - 152 * SEATS.grok[2]] : [SEATS[k][0] + SEATS[k][3] * 10, seatHip(k) - 152 * SEATS[k][2]];
function roomCam(t) {
  const P = (time, k, z, r = 0, dy = 0) => { const [x, y] = headOf(k); return [time, x, y + 230 / z + dy, z, r]; };
  const dvH = tt => { const d = DV_ROOM(tt); return d.y - 152 * d.s; };
  const D = (time, z, dx = 0, r = 0) => [time, dx, dvH(time) + 230 / z, z, r];
  return camKf(t, [[T.room, 0, 60, 1.0, 0], [T.c3 - .4, -150, 20, 1.5, -.01], P(T.c3 - .05, 'gpt', 2.9, -.02), P(T.d2 - .3, 'gpt', 3.1, -.02), P(T.d2 - .02, 'ds', 2.9, .02), P(T.g3 - .3, 'ds', 3.1, .02),
    P(T.g3 - .02, 'gem', 2.9, -.015), P(T.k2 - .3, 'gem', 3.05, -.015), P(T.k2 - .02, 'cl', 2.9, .015), P(T.r4 - .3, 'cl', 3.05, .015), P(T.r4 - .02, 'grok', 2.1, .02), P(T.dvIn - .1, 'grok', 2.25, .02),
    [T.dvIn + .55, 0, 120, 1.3, 0], D(DV_NAME - .1, 2.2), D(DV_PROSTO, 2.0, 30, .01), D(DV_KOD, 1.6, -40, -.01), D(DV_ANIM + .2, 1.5, 0), [DV_LUCHSHE - .1, 0, 90, 1.25, 0],
    D(DV_LUCH - .05, 2.6), D(T.fist - .1, 2.75), P(T.fist + .1, 'grok', 1.7, .03, 40), P(T.s4 - .15, 'grok', 1.9, .02, -20), D(T.s4 + .05, 2.6), D(T.black, 3.1)]);
}
function camKf(t, keys) { // eased point-to-point camera (no spline overshoot between distant holds)
  const v = kf(t, keys.map(k => [k[0], [k[1], k[2], Math.log(k[3]), k[4]], 'io'])); return { x: v[0], y: v[1], z: Math.exp(v[2]), r: v[3] };
}
function sceneRoom(c, t) {
  const cam = roomCam(t), sh = shakeAt(t, [[T.fist, 34, 4], [T.fist + .02, 10, 2]]), sw = swingAt(t), jolt = Math.exp(-Math.max(0, t - T.fist) * 9) * (t > T.fist);
  const dv = DV_ROOM(t);
  drawRoomBack(c, cam, t, sw, sh, dv.vis);
  c.save(); camApply(c, cam, 1, sh);
  // Dark Vision steps out of the dark behind the table
  if (dv.vis > 0) {
    c.save(); c.globalAlpha = clamp(dv.vis * 1.4);
    const pose = t < DV_KOD - .1 ? POSE.brace : t < DV_LUCHSHE - .2 ? lerpPose(POSE.brace, { ...POSE.point, ua1: 1.2, fa1: 1.0, head: -.1 }, ease(DV_KOD - .1, DV_KOD + .2, t)) : t < T.s4 ? POSE.cross : lerpPose(POSE.cross, POSE.hip, ease(T.s4, T.s4 + .4, t));
    fig(c, { x: dv.x, y: dv.y, s: dv.s, dir: t > T.fist + .2 ? 1 : -1, pose }, dvStyle(clamp(dv.vis * 1.5) * (1 + .5 * sstep(S4_YA - .05, S4_YA + .1, t)), { faceScale: 1.25 }), t);
    c.restore();
  }
  const lean = k => t > T.dvIn ? ease(T.dvIn, T.dvIn + .6, t) * k : 0;
  const seat = (k, face, rim, extra = {}) => { const [x, y, s, d] = SEATS[k]; const tb = seatHip(k) - 14;
    const speaking = TL.words.some(w => w.spk === extra.spk && t >= w.t - .1 && t < w.end + .1);
    const p = { ...POSE.brace, torso: -lean(.18) * d * 0 - lean(.12) + (speaking ? .06 * Math.sin(t * 7) : 0), head: (extra.head ?? 0) - lean(.15) + (speaking ? .04 * Math.sin(t * 5) : 0) };
    fig(c, { x, y: tb + 14 - jolt * 8, s, dir: d, pose: p }, heroStyle(face, 1, rim, { light: [d * -.3, -1], faceScale: 1.15 }), t); };
  seat('gpt', 'gpt', COL.gpt, { spk: 'gpt' }); seat('gem', 'gemini', COL.gem, { spk: 'gemini', head: .05 }); seat('cl', 'claude', COL.cl, { spk: 'claude', head: .05 }); seat('ds', 'deepseek', COL.ds, { spk: 'deepseek' });
  c.restore();
  drawTable(c, cam, t, sw, sh, jolt);
  // Grok, front right: seated, fist up, slams, stands
  c.save(); camApply(c, cam, 1, sh);
  const [gx, gy, gs] = SEATS.grok;
  { const cx = gx + 10 * gs, cy = gy + 6; c.fillStyle = '#060608'; c.strokeStyle = 'rgba(255,200,120,.35)'; c.lineWidth = 3;
    c.beginPath(); rrect(c, cx - 70 * gs, cy - 4, 120 * gs, 26, 8); c.fill(); c.stroke(); c.beginPath(); rrect(c, cx + 34 * gs, cy - 190 * gs, 22, 200 * gs, 8); c.fill(); c.stroke();
    c.fillRect(cx - 60 * gs, cy + 20, 12, 150); c.fillRect(cx + 36 * gs, cy + 20, 12, 150); }
  let gp = { ...POSE.sitT, head: -.1 }, gyy = gy;
  if (t > T.fist - .45) gp = lerpPose(gp, POSE.fistUp, ease(T.fist - .45, T.fist - .12, t));
  if (t > T.fist - .12) gp = lerpPose(POSE.fistUp, POSE.slam, ease(T.fist - .12, T.fist, t, 'in'));
  const up = ease(T.fist + .3, T.fist + 1.0, t); if (up > 0) { gp = lerpPose(POSE.slam, POSE.standUp, up); gyy = gy - up * 40; }
  const fx = gx - 175 * gs, fy = ROOM.cy - 6;
  const ik = t > T.fist - .06 && t < T.fist + .45 ? { h1: [fx, fy] } : null;
  fig(c, { x: gx, y: gyy, s: gs, dir: -1, pose: gp, ik }, heroStyle('grok', 1, COL.gold, { light: [-.5, -.9], rimW: 4 }), t);
  c.restore();
  // fist impact ring on the table
  if (t > T.fist && t < T.fist + .5) { c.save(); camApply(c, cam, 1, sh); const u = (t - T.fist) / .5; c.strokeStyle = rgba(COL.gold, .8 * (1 - u)); c.lineWidth = 6 * (1 - u) + 1; c.beginPath(); c.ellipse(gx - 175 * gs, ROOM.cy - 6, 40 + u * 360, 10 + u * 90, 0, 0, TAU); c.stroke(); c.restore(); }
  // holo icons: code / video / animation from her hand
  if (t > DV_KOD - .3 && t < DV_LUCHSHE + .4) { c.save(); camApply(c, cam, 1, sh); holoIcons(c, t, dv); c.restore(); }
  vignette(c, .55);
}
function holoIcons(c, t, dv) {
  const items = [[DV_KOD, '</>'], [DV_VIDEO, '▶'], [DV_ANIM, '∿']];
  items.forEach(([at, g], i) => {
    const u = t - at + .1; if (u < 0) return; const out = 1 - ease(DV_LUCHSHE, DV_LUCHSHE + .4, t);
    const k = E.outBack(clamp(u / .45)) * out; const x = dv.x + lerp(-60, -260 + i * 260, E.out(clamp(u / .6))), y = dv.y - 300 - Math.sin(clamp(u / .6) * Math.PI) * 60 + Math.sin(t * 2 + i) * 8 - (i === 1 ? 40 : 0);
    c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k);
    glowDot(c, 0, 0, 130, COL.dv, .55);
    c.strokeStyle = '#d9c2ff'; c.lineWidth = 3; c.fillStyle = 'rgba(30,14,50,.55)'; c.beginPath(); rrect(c, -62, -62, 124, 124, 26); c.fill(); c.stroke();
    c.fillStyle = '#f2e8ff'; c.font = `900 ${i === 0 ? 46 : 58}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g, 0, 4);
    c.restore();
  });
}
// ---------- overlays ----------
const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' },
  hot: { size: 104, col: '#ffbf5e', glow: 'rgba(255,160,60,.7)' }, gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' },
  gpt: { size: 108, col: '#6ff0b4', glow: 'rgba(25,195,125,.85)' }, gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' }, ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' },
  cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' }, drop: { size: 140, col: '#ffe9b0', glow: 'rgba(255,180,60,.95)' },
  dv: { size: 108, col: '#dcc0ff', glow: 'rgba(179,107,255,.95)' }, dvbig: { size: 128, col: '#e8d6ff', glow: 'rgba(179,107,255,1)' }, dvname: { size: 0 },
};
function drawSubs(c, t) {
  if (t >= T.black) return;
  let cur = null; for (const w of TL.words) if (t >= w.t) cur = w;
  if (!cur || t > cur.end + .07 || cur.style === 'dvname') return;
  const w = cur, st = SUB_STYLE[w.style] || SUB_STYLE[''], d = t - w.t, a = clamp(d / .05);
  const s = lerp(w.style === 'drop' ? 1.7 : w.style === 'dvbig' ? 1.45 : 1.22, 1, E.outExpo(clamp(d / .16)));
  c.save(); c.translate(636, lerp(1250, 1085, adK(t))); c.scale(s, s);
  c.font = `900 ${st.size}px Montserrat`; c.letterSpacing = '2px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const mw = c.measureText(w.text).width, lim = 800 / s; if (mw > lim) c.scale(lim / mw, lim / mw);
  if (w.spk === 'dv') { const j = (h2(Math.floor(t * 20), 3) - .5) * 6; c.globalAlpha = a * .45; c.fillStyle = '#ffcf5a'; c.fillText(w.text, -3 + j, 0); }
  c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(w.text, 0, 4);
  c.shadowOffsetY = 0; c.shadowColor = st.glow; c.shadowBlur = 34; c.fillStyle = st.col; c.fillText(w.text, 0, 0);
  c.restore(); c.letterSpacing = '0px';
}
const PANEL = [['chatgpt', 'ChatGPT', '#10a37f'], ['grok', 'Grok', '#111111'], ['claude', 'Claude', '#d97757'], ['gemini', 'Gemini', '#3b7cf6'], ['deepseek', 'DeepSeek', '#4d6bfe'], ['darkvision', 'Dark Vision', '#8a3dff']];
const lineTurn = (id, i, pre = .05, post = .1) => [SP[id][0] - pre, SP[id][1] + post, i];
const TURNS = [[T.gpt, T.gem, 0], [T.gem, T.ds, 3], [T.ds, T.cl, 4], [T.cl, T.rew, 2], [T.ga, T.fr, 1], lineTurn('R3', 1), lineTurn('C2', 0), lineTurn('G2', 3),
  lineTurn('C3', 0, .1, .3), lineTurn('D2', 4, .1, .3), lineTurn('G3', 3, .1, .3), lineTurn('K2', 2, .1, .3), lineTurn('R4', 1, .1, .3), [DV_NAME - .1, SP.S3[1] + .3, 5], [T.fist - .1, SP.R5[1] + .3, 1], lineTurn('S4', 5, .1, .3)];
const dvRowK = t => E.outBack(clamp((t - (DV_NAME + .15)) / .5));
function drawPanel(c, t) {
  const k = E.outExpo(inv(.35, .85, t)) * (1 - E.in(inv(T.black - .3, T.black, t))); if (k <= 0) return;
  const six = dvRowK(t), n = 5 + six, rowH = lerp(176, 150, clamp(six));
  const x = lerp(-230, 24, k), y = 300, w = 184, h = rowH * n + 20;
  const gl = (t >= T.fr && t < T.fr + .6) || (t >= T.s1 - .2 && t < T.s1 + .15);
  c.save(); if (gl) c.translate((h2(Math.floor(t * 30), 1) - .5) * 26, 0);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 10;
  c.fillStyle = 'rgba(250,251,253,.97)'; c.beginPath(); rrect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  let act = -1, p = 0;
  for (const [a, b, i] of TURNS) if (t >= a && t < b) { act = i; p = E.out(inv(a + .05, a + .38, t)) * (1 - E.in(inv(b - .2, b, t))); }
  const sc0 = rowH / 176;
  PANEL.forEach(([img, name, col], i) => {
    if (i === 5 && six <= 0) return;
    const cy = y + 18 + i * rowH, on = i === act ? p : 0, sc = (1 + on * .1 + on * .03 * Math.sin(t * 6)) * sc0 * (i === 5 ? clamp(six) : 1);
    c.save(); c.translate(x + w / 2, cy + 70 * sc0); c.scale(sc, sc); c.globalAlpha = act >= 0 && i !== act ? .55 : 1;
    if (i === 5) { glowDot(c, 0, 0, 110, COL.dv, .5 + .3 * Math.sin(t * 4)); }
    c.drawImage(IMG[img], -54, -54, 108, 108); c.restore();
    c.globalAlpha = (act >= 0 && i !== act ? .55 : 1) * (i === 5 ? clamp(six) : 1); c.fillStyle = col; c.font = `800 ${name.length > 9 ? 22 : name.length > 7 ? 25 : 30}px Montserrat`; c.textAlign = 'center'; c.fillText(name, x + w / 2, cy + 156 * sc0); c.globalAlpha = 1;
  });
  if (act >= 0 && p > 0) {
    const cx = x + w / 2, cy = y + 18 + act * rowH + 84 * sc0;
    c.strokeStyle = '#e3262b'; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = 'rgba(227,38,43,.5)'; c.shadowBlur = 10; c.beginPath();
    for (let j = 0; j <= 80; j++) { const a = -2.2 + TAU * 1.08 * p * j / 80, wob = 1 + .045 * Math.sin(a * 3 + act) + .02 * j / 80; const px = cx + Math.cos(a) * 104 * sc0 * wob, py = cy + Math.sin(a) * 98 * sc0 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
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
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('ОТВЕЧАЕТ', -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = mode === 'gold' ? '#ffd98a' : '#ffffff'; c.fillText(name.toUpperCase(), -bw / 2 + 100, 18);
    c.restore(); c.letterSpacing = '0px';
  }
}
function drawTimer(c, t) { // «ДО ПРОРЫВА» — real seconds down to the stop-frame
  const t0 = wl('V1', 'ПЛОТИНА') + .3; if (t < t0 || t >= T.snap + .3) return;
  const big = 1 - E.io(inv(t0 + .6, t0 + 1.1, t));
  const x = lerp(870, 600, big), y = lerp(150, 760, big), s = lerp(1, 2.0, big);
  const v = Math.max(0, T.fr - t), frozen = t >= T.fr; const txt = `0:${String(Math.ceil(v)).padStart(2, '0')}`;
  const urgent = v < 6, col = frozen ? '#cfcfd6' : urgent ? '#ff5a4a' : '#7fd8ff';
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((t - t0) / .15) * (1 - sstep(T.snap - .1, T.snap + .3, t)) * (frozen ? (Math.sin(t * 9) > -.2 ? 1 : .25) : 1); c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -140, -78, 280, 112, 22); c.fill();
  c.font = '700 19px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('ДО ПРОРЫВА', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(frozen ? '0:00' : txt, 0, 18);
  c.restore();
}
function fictionLabel(c, t) {
  const a = sstep(.2, .5, t) * (1 - sstep(SPAS - .2, SPAS + .2, t)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = '700 26px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText('ВЫМЫШЛЕННАЯ ИСТОРИЯ').width; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); rrect(c, 540 - tw / 2 - 28, 1700 - 28, tw + 56, 56, 28); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ВЫМЫШЛЕННАЯ ИСТОРИЯ', 540, 1701); c.restore(); c.letterSpacing = '0px';
}
function watermark(c, t) {
  c.save(); c.globalAlpha = .6 * clamp(t / .4) * (1 - sstep(T.black + .1, T.black + .5, t) * .5); c.font = '800 34px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText('protocol_ttb', 32, 262); c.restore(); c.letterSpacing = '0px';
}
function gemInsert(c, t) { // the request goes into the queue
  const a = T.gem + .55, b = T.ds - .05, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .3) / .3))); if (k <= 0) return;
  c.save(); c.translate(730, lerp(1560, 720, k)); c.rotate(.05 + Math.sin(t * 1.4) * .015);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -200, -300, 400, 600, 40); c.fill(); c.shadowBlur = 0;
  const sg = c.createLinearGradient(0, -280, 0, 280); sg.addColorStop(0, '#141a33'); sg.addColorStop(1, '#0b0f1f'); c.fillStyle = sg; c.beginPath(); rrect(c, -182, -282, 364, 564, 30); c.fill();
  c.drawImage(IMG.gemini, -30, -262, 60, 60); c.fillStyle = '#cfd8ff'; c.font = '800 24px Montserrat'; c.textAlign = 'center'; c.fillText('СЛУЖБА ПЛОТИНЫ', 0, -172);
  const e = clamp((t - G_OTV + .2) / .3);
  c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -160, -140, 320, 390, 24); c.fill();
  c.fillStyle = '#3b7cf6'; c.beginPath(); c.arc(0, -84, 30, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, -84, 16, -Math.PI / 2, -Math.PI / 2 + ((t * 3) % 1) * TAU); c.stroke();
  c.fillStyle = '#10141b'; c.font = '800 25px Montserrat'; c.fillText('Заявка в очереди', 0, -16);
  const deps = ['Отдел безопасности', 'Отдел водных ресурсов', 'Юридический отдел'];
  deps.forEach((d, i) => { const on = clamp((t - (T.gem + 1.0 + i * .45)) / .2); c.globalAlpha = on; c.fillStyle = '#eef2fb'; c.beginPath(); rrect(c, -140, 14 + i * 50, 280, 40, 12); c.fill(); c.fillStyle = '#2a3140'; c.font = '700 17px Montserrat'; c.textAlign = 'left'; c.fillText(d, -126, 40 + i * 50); c.textAlign = 'right'; c.fillStyle = '#e8a01c'; c.fillText('ждёт…', 128, 40 + i * 50); c.textAlign = 'center'; });
  c.globalAlpha = e; c.fillStyle = '#5a6272'; c.font = '600 19px Montserrat'; c.fillText('Ответ придёт через', 0, 196); c.fillStyle = '#e8453c'; c.font = '900 34px Montserrat'; c.fillText('3 рабочих дня', 0, 236);
  c.restore(); c.globalAlpha = 1;
}
function resultHUD(c, t, a, b, rows, col) { // cold calculation table
  const k = E.outBack(clamp((t - a) / .3)) * (1 - E.in(clamp((t - b + .25) / .25))); if (k <= 0) return;
  c.save(); c.translate(780, 640); c.scale(k, k); c.globalAlpha = clamp(k);
  c.fillStyle = 'rgba(4,10,8,.82)'; c.beginPath(); rrect(c, -200, -40 - rows.length * 36, 400, rows.length * 72 + 40, 22); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
  rows.forEach(([label, val, vc], i) => { const y = -rows.length * 36 + 14 + i * 72, on = clamp((t - a - .15 - i * .25) / .2);
    c.globalAlpha = on; c.textAlign = 'left'; c.font = '800 30px Montserrat'; c.fillStyle = '#e8fff4'; c.fillText(label, -170, y + 12); c.textAlign = 'right'; c.font = '900 40px Unbounded'; c.fillStyle = vc; c.shadowColor = vc; c.shadowBlur = 16; c.fillText(val, 170, y + 14); c.shadowBlur = 0; });
  c.restore();
}
function gauge(c, t) { // DeepSeek's 50/50
  const a = D_NAPOL - .1, b = D_NAD + .3, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .25) / .25))); if (k <= 0) return;
  const v = ease(D_NAPOL, D_NAPOL + .5, t) * .5 + Math.sin(t * 9) * .015 * (t > D_NAD);
  c.save(); c.translate(760, 700); c.scale(k, k);
  c.fillStyle = 'rgba(6,10,26,.85)'; c.beginPath(); rrect(c, -190, -150, 380, 230, 26); c.fill(); c.strokeStyle = COL.ds; c.lineWidth = 3; c.stroke();
  c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = '#1b2450'; c.beginPath(); c.arc(0, 30, 130, Math.PI, TAU); c.stroke();
  c.strokeStyle = '#7f97ff'; c.shadowColor = COL.ds; c.shadowBlur = 16; c.beginPath(); c.arc(0, 30, 130, Math.PI, Math.PI + Math.PI * v); c.stroke(); c.shadowBlur = 0;
  c.fillStyle = '#fff'; c.font = '900 52px Unbounded'; c.textAlign = 'center'; c.fillText(`${Math.round(v * 100)}/${100 - Math.round(v * 100)}`, 0, 30);
  c.font = '700 20px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('ШЛЮЗ ОТКРЫТ', 0, 66); c.restore(); c.letterSpacing = '0px';
}
// ----- stop-frame annotations, the condition card, the code -----
function bracket(c, cam, x0, y0, x1, y1, k, label, col = COL.dv, sh = SH0) {
  if (k <= 0) return; const a = worldToScreen(cam, x0, y0, sh), b = worldToScreen(cam, x1, y1, sh), L = 34 * k;
  c.save(); c.strokeStyle = col; c.lineWidth = 4; c.shadowColor = col; c.shadowBlur = 14; c.globalAlpha = clamp(k * 2);
  for (const [px, py, sx, sy] of [[a.x, a.y, 1, 1], [b.x, a.y, -1, 1], [a.x, b.y, 1, -1], [b.x, b.y, -1, -1]]) { c.beginPath(); c.moveTo(px + sx * L, py); c.lineTo(px, py); c.lineTo(px, py + sy * L); c.stroke(); }
  if (label) { c.shadowBlur = 0; c.font = '800 26px Montserrat'; c.letterSpacing = '3px'; const tw = c.measureText(label).width; const lx = Math.min(W - tw - 60, b.x + 22), ly = a.y + 10;
    c.fillStyle = 'rgba(20,6,36,.85)'; c.beginPath(); rrect(c, lx - 14, ly - 4, tw * clamp(k * 1.5) + 28, 44, 10); c.fill(); c.fillStyle = '#f0e4ff'; c.save(); c.beginPath(); c.rect(lx, ly - 4, tw * clamp(k * 1.5), 44); c.clip(); c.fillText(label, lx, ly + 28); c.restore(); }
  c.restore(); c.letterSpacing = '0px';
}
function conditionCard(c, t) {
  const a = T.v2 - .15, b = T.snap + .15; const k = E.outBack(clamp((t - a) / .4)); if (t < a || t > b + .4) return;
  const out = E.in(clamp((t - b) / .3));
  c.save(); c.translate(560, lerp(-300, 620, k) - out * 60); c.rotate(-.04 + Math.sin(t * 1.3) * .01); c.scale(1 + out * .4, 1 + out * .4); c.globalAlpha = 1 - out;
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 50; c.fillStyle = '#efe9dc'; c.beginPath(); rrect(c, -330, -190, 660, 380, 18); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#1b1b1f'; c.font = '900 40px Unbounded'; c.textAlign = 'left'; c.fillText('УСЛОВИЕ', -290, -118);
  c.font = '700 30px Montserrat'; const lines = ['• Плотина вот-вот рухнет', '• Шлюз открывается вручную', '• Автоматики нет'];
  lines.forEach((s, i) => { c.fillStyle = '#2a2a30'; c.fillText(s, -290, -50 + i * 56); });
  const st = ease(S_PLOH - .05, S_PLOH + .35, t); // strike the bad lines
  if (st > 0) { c.strokeStyle = COL.dv; c.lineWidth = 7; c.lineCap = 'round'; for (const i of [1, 2]) { c.beginPath(); c.moveTo(-300, -60 + i * 56); c.lineTo(-300 + 560 * clamp(st * 2 - (i - 1) * .6), -62 + i * 56); c.stroke(); } }
  const nw = clamp((t - S_MEN) / .6); if (nw > 0) { const s = '✓ Автоматика есть'; c.fillStyle = '#7a2fe0'; c.font = '900 34px Montserrat'; c.fillText(s.slice(0, Math.ceil(s.length * nw)), -290, 152); }
  c.restore();
}
const CODE = ['dam.automation = true;', 'gate.open({ smooth: true });', 'water.drain("outlet");', 'friend.status = "dry";', 'condition.fix();', 'grok.shoulder = null; // ой', '// готово: 00:00:20'];
function codeRain(c, t) {
  const u = t - T.snap; if (u < 0 || u > 3.0) return;
  c.save(); c.textBaseline = 'middle';
  CODE.forEach((s, i) => {
    const st = .05 + i * .16, v = u - st; if (v < 0) return;
    const z = .45 + E.out(clamp(v / 2.4)) * 1.8 + h2(i, 9) * .3, x = 560 + (h2(i, 3) - .5) * 340 * z, y = 960 + (i - 3) * 150 * z + (h2(i, 4) - .5) * 120;
    const typed = Math.ceil(s.length * clamp(v / .45)), a = clamp(v / .1) * (1 - clamp((u - 2.2) / .8));
    c.globalAlpha = a * (z > 1.6 ? lerp(1, .3, clamp((z - 1.6) / .6)) : 1); c.font = `800 ${Math.round(30 * z)}px Montserrat`; c.textAlign = 'center';
    c.shadowColor = COL.dv; c.shadowBlur = 20; c.fillStyle = i % 3 === 0 ? '#ffffff' : '#d8bcff'; c.fillText(s.slice(0, typed) + (typed < s.length ? '▌' : ''), x, y);
  });
  c.restore();
}
function shockwave(c, t) {
  const u = t - T.snap; if (u < 0 || u > .8) return;
  const hx = SNAP_HAND.x, hy = SNAP_HAND.y, R = E.out(u / .8) * 1700;
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(COL.dv, .9 * (1 - u / .8)); c.lineWidth = 40 * (1 - u / .8) + 2; c.beginPath(); c.arc(hx, hy, R, 0, TAU); c.stroke();
  c.strokeStyle = rgba('#ffffff', .7 * (1 - u / .8)); c.lineWidth = 6; c.beginPath(); c.arc(hx, hy, R * .96, 0, TAU); c.stroke(); c.restore();
}
const SNAP_HAND = { x: 560, y: 900 };
function nameSlam(c, t) {
  const a = DV_NAME - .02, u = t - a; if (u < 0 || u > 1.9) return;
  const k = E.outExpo(clamp(u / .25)), out = E.in(clamp((u - 1.55) / .35));
  c.save(); c.translate(540, 1250); const s = lerp(1.9, 1, k) * (1 + out * .2); c.scale(s, s); c.globalAlpha = clamp(k * 3) * (1 - out); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '700 26px Montserrat'; c.letterSpacing = '10px'; c.fillStyle = 'rgba(230,210,255,.85)'; c.fillText('ШЕСТАЯ НЕЙРОСЕТЬ', 0, -96); c.letterSpacing = '0px';
  c.font = '900 116px Unbounded'; const w = c.measureText('DARK VISION').width; if (w > 980) c.scale(980 / w, 980 / w);
  const j = (h2(Math.floor(t * 18), 5) - .5) * 10; c.fillStyle = 'rgba(255,207,90,.55)'; c.fillText('DARK VISION', -5 + j, 2);
  c.shadowColor = COL.dv; c.shadowBlur = 40; c.fillStyle = '#f4ecff'; c.fillText('DARK VISION', 0, 0);
  c.shadowBlur = 0; c.fillStyle = COL.dv; c.fillRect(-300 * k, 70, 600 * k, 6);
  c.restore();
}
// the small promo plate — swooshes in at the top, stays a moment, swooshes away (no «реклама» word, per the author)
function adPlate(c, t) {
  const u = t - AD.at, D = AD.dur; if (u < -.05 || u > D + .5) return;
  const inK = E.outBack(clamp(u / .38)), outK = E.inExpo(clamp((u - D) / .32));
  const x = lerp(1500, 600, inK) - outK * 1300, y = 168, sk = (1 - clamp(u / .38)) * .25 - outK * .25;
  const drawPlate = (alpha) => {
    c.save(); c.translate(x, y); c.transform(1, 0, -sk, 1, 0, 0); c.globalAlpha = alpha;
    const w = 600, h = 112;
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillStyle = 'rgba(10,6,18,.9)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 56); c.fill(); c.shadowBlur = 0;
    const bg = c.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, '#ffcf5a'); bg.addColorStop(.5, '#b36bff'); bg.addColorStop(1, '#ffcf5a'); c.strokeStyle = bg; c.lineWidth = 3; c.stroke();
    // light sweep
    const sx = lerp(-w, w, clamp((u - .25) / .7)); c.save(); c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 56); c.clip(); const sg = c.createLinearGradient(sx - 80, 0, sx + 80, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
    // icon with a blink
    glowDot(c, -w / 2 + 58, 0, 80, COL.dv, .6); const bl = 1 - .9 * Math.max(0, 1 - Math.abs(u - .55) / .08);
    c.save(); c.beginPath(); rrect(c, -w / 2 + 18, -40, 80, 80, 20); c.clip(); c.drawImage(IMG.darkvision, -w / 2 + 18, -40, 80, 80 * bl + 0.0001 + (1 - bl) * 0); c.restore();
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 34px Unbounded'; c.letterSpacing = '3px';
    const tg = c.createLinearGradient(-w / 2 + 116, -20, -w / 2 + 420, 0); tg.addColorStop(0, '#fff3d6'); tg.addColorStop(1, '#ffcf5a'); c.fillStyle = tg; c.fillText('DARK VISION', -w / 2 + 116, -14);
    c.letterSpacing = '1px'; c.font = '700 21px Montserrat'; c.fillStyle = 'rgba(235,225,255,.82)'; c.fillText('Код · видео · анимация', -w / 2 + 118, 24);
    c.font = '800 16px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'right'; c.fillStyle = 'rgba(214,180,255,.95)'; c.fillText('ССЫЛКА', w / 2 - 34, 10); c.fillText('В ПРОФИЛЕ', w / 2 - 34, 30);
    c.fillStyle = '#ffcf5a'; c.font = '900 22px Montserrat'; c.fillText('↗', w / 2 - 34, -16);
    c.restore(); c.letterSpacing = '0px';
  };
  // promo-code coupon: slides down from under the pill, dashed gold border, code typed letter by letter
  const drawPromo = (alpha) => {
    const k = E.outBack(clamp((u - .45) / .35)); if (k <= 0) return;
    c.save(); c.translate(x, y); c.transform(1, 0, -sk, 1, 0, 0); c.globalAlpha = alpha * clamp(k * 1.5);
    c.beginPath(); c.rect(-400, 56, 800, 120); c.clip(); c.translate(0, lerp(-50, 0, k));
    const w = 560, h = 58, ty = 56 + 8 + h / 2;
    c.fillStyle = 'rgba(16,8,28,.92)'; c.beginPath(); rrect(c, -w / 2, ty - h / 2, w, h, 16); c.fill();
    c.strokeStyle = 'rgba(179,107,255,.7)'; c.lineWidth = 2; c.stroke();
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '800 15px Montserrat'; c.letterSpacing = '1.5px'; c.fillStyle = 'rgba(235,225,255,.85)';
    c.fillText('ПРОМОКОД НА', -w / 2 + 22, ty - 10); c.fillText('ПРОБНОЕ ИСПОЛЬЗОВАНИЕ', -w / 2 + 22, ty + 10);
    const bw = 236, bx = w / 2 - 12 - bw; c.setLineDash([7, 5]); c.lineDashOffset = -u * 30; c.strokeStyle = '#ffcf5a'; c.lineWidth = 2.5;
    c.beginPath(); rrect(c, bx, ty - 20, bw, 40, 10); c.stroke(); c.setLineDash([]);
    const n = Math.floor(clamp((u - .75) / .5) * PROMO.length + .001), txt = PROMO.slice(0, n) + (n < PROMO.length && Math.floor(u * 8) % 2 ? '▍' : '');
    c.font = '900 24px Unbounded'; c.letterSpacing = '2px'; c.textAlign = 'center'; c.shadowColor = 'rgba(255,190,80,.8)'; c.shadowBlur = 14; c.fillStyle = '#ffd98a'; c.fillText(txt, bx + bw / 2, ty + 1);
    c.shadowBlur = 0; c.restore(); c.letterSpacing = '0px';
  };
  // motion streaks on the way in and out
  const moving = u < .32 || u > D; if (moving) { const dir = u < .32 ? 1 : -1; for (let i = 3; i >= 1; i--) { c.save(); c.translate(dir * i * 46 * (u < .32 ? (1 - u / .32) : outK), 0); drawPlate(.12 * (4 - i) / 3); c.restore(); } }
  drawPromo(1); drawPlate(1);
}
function partTwo(c, t) {
  if (t < T.black) return; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const u = t - T.black - .25; if (u < 0) return; const k = E.outExpo(clamp(u / .35));
  c.save(); c.translate(540, 900); c.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); c.globalAlpha = clamp(k * 2); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 76px Unbounded'; const tw = c.measureText('ПРОДОЛЖЕНИЕ').width, qw = c.measureText('?').width, gap = 10, x0 = -(tw + gap + qw) / 2;
  c.shadowColor = COL.dv; c.shadowBlur = 40; c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.fillText('ПРОДОЛЖЕНИЕ', x0, 20);
  const qp = 1 + .08 * Math.sin(u * 6); c.save(); c.translate(x0 + tw + gap + qw / 2, 20); c.scale(qp, qp); c.textAlign = 'center'; c.fillStyle = COL.dv; c.shadowBlur = 60; c.fillText('?', 0, 0); c.restore(); c.textAlign = 'center';
  c.shadowBlur = 0; c.font = '700 30px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = COL.gold; c.globalAlpha = clamp((u - .6) / .3); c.fillText('GROK  VS  DARK VISION', 0, 160);
  c.restore(); c.letterSpacing = '0px';
}
// ---------- post ----------
function zoomBlur(c, k, cx = W / 2, cy = H / 2) {
  if (k <= 0) return; const g = BUF.tmp.g; g.globalAlpha = 1; g.drawImage(cv, 0, 0);
  for (let i = 1; i <= 4; i++) { const s = 1 + .025 * i * k; c.globalAlpha = .22 * k; c.drawImage(BUF.tmp, cx - cx * s, cy - cy * s, W * s, H * s); } c.globalAlpha = 1;
}
function glitch(c, t, k, seed) {
  if (k <= 0) return; const g = BUF.tmp.g; g.drawImage(c.canvas, 0, 0); const r = rng(Math.floor(t * 30) + seed);
  for (let i = 0; i < 12 + 18 * (k > 1); i++) { const y = r() * H, h = 10 + r() * 90, dx = (r() - .5) * 160 * k; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .45 * Math.min(1, k); c.drawImage(BUF.tmp, 12 * k, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function rgbSplit(c, k, col = '#ff0000') {
  if (k <= 0) return; const g = BUF.b2.g; g.globalCompositeOperation = 'source-over'; g.drawImage(c.canvas, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .6; c.drawImage(BUF.b2, 18 * k, 0); c.restore();
}
function satDown(c, amount, bright = .15) { if (amount <= 0) return; const g = BUF.tmp.g; g.filter = `saturate(${1 - amount}) brightness(${1 - amount * bright}) contrast(${1 + amount * .1})`; g.drawImage(c.canvas, 0, 0); g.filter = 'none'; c.drawImage(BUF.tmp, 0, 0); }
function tintGrade(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function vhs(c, t, k) {
  if (k <= 0) return; glitch(c, t, .6 * k, 7);
  c.save(); for (let i = 0; i < 6; i++) { const y = ((t * 900 + i * 337) % (H + 200)) - 100; c.fillStyle = `rgba(255,255,255,${.08 + .1 * h2(i, Math.floor(t * 20))})`; c.fillRect(0, y, W, 6 + 30 * h2(i, 2)); }
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 2);
  c.font = '900 64px Montserrat'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12; c.textAlign = 'left'; c.fillText('◀◀ REW', 300, 520);
  const s = Math.max(0, 40 - (t - T.rew) * 40); c.font = '700 40px Montserrat'; c.fillText(`00:00:${String(Math.floor(s)).padStart(2, '0')}`, 300, 590); c.restore();
}
// ---------- dispatcher ----------
function dvFigure(c, S, t, glowK = 1) {
  const f = dvWalk(t); c.save(); camApply(c, S.cam, 1, S.shake || SH0);
  glowDot(c, f.x, f.y - 120, 380, COL.dv, .45 * glowK); glowDot(c, f.x, DAM.chB, 260, COL.dv, .35 * glowK);
  const R = fig(c, f, dvStyle(1, { faceScale: 1.3 }), t); c.restore();
  if (t > T.snap - .4 && t < T.snap + .9) { const p = worldToScreen(S.cam, R.ha1[0], R.ha1[1], S.shake || SH0); SNAP_HAND.x = p.x; SNAP_HAND.y = p.y; }
  return R;
}
function scene(c, t) {
  if (t >= T.room) {
    if (t < T.roomIn) { // purple glitch wipe from the crest to the room
      const u = inv(T.room, T.roomIn, t);
      if (u < .5) drawDamState(c, sCrest(t)); else sceneRoom(c, t);
      return;
    }
    return sceneRoom(c, t);
  }
  if (t >= T.c2) return drawDamState(c, sCrest(t));
  if (t >= T.snap) { // her version — colour returns from the snap outward
    const S = sFix(t); drawDamState(c, S); const R = dvFigure(c, S, t, .6);
    return;
  }
  if (t >= T.fr) { // frozen world, Dark Vision is the only thing in colour
    const S = sGrok(T.fr); S.cam = camAt(t, [[T.fr, 110, 1144, 1.38, 0], [T.fr + .8, 150, 1135, 1.3, 0], [S_STOP + .2, 330, 1113, 1.15, .01], [S_AUTO, 170, 1121, 1.2, -.01], [S_OSH + .4, 110, 1132, 1.28, 0], [T.v2 + .4, 160, 1095, 1.05, 0], [T.snap, 200, 1128, 1.25, 0]]);
    S.shake = shakeAt(t, [[T.fr, 10, 6]]); S.speed = 0;
    drawDamState(c, S, { freezeRain: worldT(T.fr) });
    const amt = sstep(T.fr, T.fr + .45, t) * .92; satDown(c, amt, .3);
    if (t > T.fr + .4) dvFigure(c, S, t);
    const sh = S.shake;
    bracket(c, S.cam, DAM.chL - 30, DAM.gateT - 20, DAM.chL + 40, DAM.chB, ease(S_AUTO - .4, S_AUTO, t) * (1 - ease(T.v2, T.v2 + .3, t)), 'АВТОМАТИКА: НЕТ', COL.dv, sh);
    bracket(c, S.cam, DAM.chL + 20, DAM.gateT + 10, DAM.chL + 120, DAM.gateT + 110, ease(S_AUTO + .25, S_AUTO + .6, t) * (1 - ease(T.v2, T.v2 + .3, t)), 'РУЧНОЙ ПРИВОД', '#ff6ad5', sh);
    bracket(c, S.cam, -280, -460, 380, 1320, ease(S_OSH - .2, S_OSH + .2, t) * (1 - ease(T.v2 - .1, T.v2 + .2, t)), 'ОШИБКА ПРОЕКТА', '#ff4f6a', sh);
    return;
  }
  if (t >= T.ga) return drawDamState(c, sGrok(t));
  if (t >= T.rew) { const q = Math.max(T.gpt + .2, T.rew - (t - T.rew) * 7); return drawDamState(c, q < T.gem ? sGpt(q) : q < T.ds ? sGem(q) : q < T.cl ? sDs(q) : sCl(q)); }
  if (t >= T.cl) return drawDamState(c, sCl(t));
  if (t >= T.ds) return drawDamState(c, sDs(t));
  if (t >= T.gem) return drawDamState(c, sGem(t));
  if (t >= T.gpt) return drawDamState(c, sGpt(t));
  return drawDamState(c, sHook(t));
}
const MB = [[DROP - .02, DROP + .9, 5, 1 / 45], [T.snap, T.snap + .5, 4, 1 / 50], [C_GOROD - .4, C_GOROD + .5, 4, 1 / 50], [SPAS - .3, SPAS + .4, 4, 1 / 50],
  ...[T.c3, T.d2, T.g3, T.k2, T.r4].map(a => [a - .38, a + .02, 4, 1 / 40]), [T.fist - .05, T.fist + .3, 4, 1 / 45], [T.g2 - .14, T.g2 + .1, 4, 1 / 40]];
function renderScene(t) {
  const out = BUF.acc.g; out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.filter = 'none'; out.globalCompositeOperation = 'source-over';
  let m = null; for (const q of MB) if (t >= q[0] && t < q[1]) m = q;
  if (!m) { scene(out, t); return; }
  for (let i = 0; i < m[2]; i++) {
    const g = BUF.sub.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
    scene(g, t + (i / (m[2] - 1) - .5) * m[3]); out.globalAlpha = 1 / (i + 1); out.drawImage(BUF.sub, 0, 0);
  }
  out.globalAlpha = 1;
}
function gradeOf(t) {
  if (t >= T.room) return null; if (t >= T.c2) return sCrest(t).grade; if (t >= T.snap) return sFix(t).grade; if (t >= T.fr) return null;
  if (t >= T.ga) return [COL.grok, .16]; if (t >= T.rew) return null; if (t >= T.cl) return [COL.cl, .2]; if (t >= T.ds) return [COL.ds, .16]; if (t >= T.gem) return [COL.gem, .22]; if (t >= T.gpt) return [COL.gpt, .2]; return ['#5f86c8', .12];
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.filter = t < T.room ? 'contrast(1.2) saturate(1.18) brightness(.93)' : 'contrast(1.12) saturate(1.1)'; ctx.drawImage(BUF.acc, 0, 0); ctx.filter = 'none';
  const gr = gradeOf(t); if (gr) tintGrade(ctx, gr[0], gr[1]);
  if (t >= T.gem && t < T.ds) gemInsert(ctx, t);
  resultHUD(ctx, t, C_CHEL - .1, T.gem - .1, [['ГОРОД', '✓', '#39f0a0'], ['ДРУГ', '✕', '#ff4a4a']], COL.gpt);
  gauge(ctx, t);
  for (const [a] of TAGS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (t >= T.rew && t < T.ga) vhs(ctx, t, 1);
  // drop: radial zoom-blur + flash
  if (t >= DROP && t < DROP + .5) { const k = 1 - E.out(inv(DROP, DROP + .5, t)); zoomBlur(ctx, k * 1.1, W * .5, H * .45); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe6b0', .5 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= DROP + .72 && t < DROP + .95) zoomBlur(ctx, (1 - inv(DROP + .72, DROP + .95, t)) * .8, W * .5, H * .6);
  // the stop-frame hit
  if (t >= T.fr && t < T.fr + .65) { const k = 1.5 * (1 - inv(T.fr, T.fr + .65, t)); glitch(ctx, t, k, 11); rgbSplit(ctx, k, '#b36bff'); if (Math.floor(t * 30) % 5 === 0) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, 0, W, H); } }
  if (t >= T.s1 - .15 && t < T.s1 + .1) glitch(ctx, t, .7, 17);
  if (t >= T.fr && t < T.snap) { ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2); }
  // snap: colour returns outward, shockwave, code
  if (t >= T.snap && t < T.snap + .7) {
    const u = inv(T.snap, T.snap + .7, t), R = E.out(u) * 2300, g = BUF.tmp.g;
    g.globalCompositeOperation = 'source-over'; g.filter = 'saturate(.08) brightness(.75)'; g.drawImage(cv, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'destination-out'; const rg = g.createRadialGradient(SNAP_HAND.x, SNAP_HAND.y, Math.max(0, R - 160), SNAP_HAND.x, SNAP_HAND.y, R + 1); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(SNAP_HAND.x, SNAP_HAND.y, R + 1, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    ctx.drawImage(BUF.tmp, 0, 0); shockwave(ctx, t);
    if (u < .12) { ctx.fillStyle = rgba('#efe0ff', .55 * (1 - u / .12)); ctx.fillRect(0, 0, W, H); }
  }
  codeRain(ctx, t); conditionCard(ctx, t);
  // room transition
  if (t >= T.room && t < T.roomIn) { const u = inv(T.room, T.roomIn, t), k = 1 - Math.abs(u - .5) * 2; glitch(ctx, t, k * 1.6, 23); rgbSplit(ctx, k, '#b36bff'); ctx.fillStyle = `rgba(0,0,0,${k * .5})`; ctx.fillRect(0, 0, W, H); }
  if (t >= DV_NAME - .02 && t < DV_NAME + .3) { const k = 1 - inv(DV_NAME - .02, DV_NAME + .3, t); ctx.fillStyle = rgba('#ffffff', .75 * k * k); ctx.fillRect(0, 0, W, H); }
  if (t >= T.fist && t < T.fist + .25) { const k = 1 - inv(T.fist, T.fist + .25, t); zoomBlur(ctx, k * .7, W * .75, H * .55); }
  if (t >= T.dvIn && t < T.dvIn + .2) glitch(ctx, t, .5, 29);
  if (!CLEAN) { drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t); nameSlam(ctx, t); adPlate(ctx, t); fictionLabel(ctx, t); }
  grain(ctx, t, .06); vignette(ctx, .3);
  partTwo(ctx, t); if (!CLEAN) watermark(ctx, t);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .8, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>')));
  await loadImages(); buildTextures(); buildDam();
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
