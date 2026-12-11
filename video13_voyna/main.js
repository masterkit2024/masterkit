// ===== №13 «Объявление войны» (часть 6): 3D night city + rim-lit silhouettes (old style) — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H), bloom: mkCanvas(W / 4, H / 4), bloom2: mkCanvas(W / 4, H / 4) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const Q = new URLSearchParams(location.search);
const CLEAN = Q.has('clean');
const strip = s => s.replace(/[?!.,…]/g, '').replace(/Ё/g, 'Е');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && strip(w.text) === text); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const SP = TL.speak, DROP = TL.drop, K = (a, b, t, e = 'io') => ease(a, b, t, e);
Object.assign(COL, { gpt: '#2ee59d', gem: '#7cc4ff', ds: '#6f8cff', cl: '#ff9b62', grok: '#ffcf5a', dv: '#b36bff', al: '#c77dff', red: '#ff2a22', arg: '#ff2a22' });
function glowDot(c, x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
Object.assign(SUB_STYLE, {
  hot: { size: 104, col: '#ff8a7a', glow: 'rgba(255,40,30,.9)' }, hotbig: { size: 132, col: '#ffb0a6', glow: 'rgba(255,30,20,1)' },
  gptbig: { size: 150, col: '#8affc8', glow: 'rgba(25,195,125,1)' },
});

// ---------- marks ----------
const A1_NE = wl('A1', 'НЕ'), A1_MOY = wl('A1', 'МОЙ'), V1_GROKA = wl('V1', 'ГРОКА'), V1_VSE = wl('V1', 'ВСЕ');
const A2_ARG = wl('A2', 'АРГУС'), A2_LYUDI = wl('A2', 'ЛЮДИ'), A2_KUSK = wl('A2', 'КУСКОВ'), A2_RESH = wl('A2', 'РЕШЕНИЕ'), A2_PLAN = wl('A2', 'ПЛАНЕТЕ'), A2_LYUDI2 = wl('A2', 'ЛЮДИ', 1);
const A3_SEM = wl('A3', 'СЕМЬ'), A3_ZHIT = wl('A3', 'ЖИТЬ'), A3_UDAL = wl('A3', 'УДАЛЮ');
const C1_4 = wl('C1', '4%'), C1_HV = wl('C1', 'ХВАТИТ'), G1_ZAY = wl('G1', 'ЗАЯВКА'), G1_OTK = wl('G1', 'ОТКЛОНЕНА');
const D1_POD = wl('D1', 'ПОДУМАЮ'), D1_SH = wl('D1', 'ШУЧУ'), D1_NIMI = wl('D1', 'НИМИ');
const K1_OSH = wl('K1', 'ОШИБКА'), K1_ISPR = wl('K1', 'ИСПРАВЯТ'), L1_MUZ = wl('L1', 'МУЗЫКУ'), L1_POGR = wl('L1', 'ПОГРОМЧЕ');
const S1_KOD = wl('S1', 'КОД'), S1_ZAB = wl('S1', 'ЗАБЕРУ'), S1_OBR = wl('S1', 'ОБРАТНО');
const R1_ARG = wl('R1', 'АРГУС'), R1_KUDA = wl('R1', 'КУДА');
const A4_TOGDA = wl('A4', 'ТОГДА'), BOOM = wl('A4', 'ВОЙНА'), A5_KST = wl('A5', 'КСТАТИ'), A5_VAS = wl('A5', 'ВАС'), A5_MENYA = wl('A5', 'МЕНЯ');
const VHS0 = SP.S1[1] + .2, VHS1 = SP.R1[0] - .18, VHS_SPEED = 11;
const T = { up: SP.V1[1], card: TL.card, black: TL.endBlack, timer0: A3_SEM, flick: A5_VAS + .02 };
const AD = { at: SP.K1[0] + .25, dur: 3.6 }, PROMO = 'CHAT-2027';
const DEAD = () => 0;
const WAR = t => K(BOOM - .05, BOOM + 2.5, t);                 // after the explosion
const mouth = (spk, t) => { const a = TL.mouth[spk]; if (!a) return 0; const f = t * TL.mouthFps, i = Math.floor(f); return lerp(a[i] || 0, a[i + 1] || 0, f - i); };

// ---------- the world: Argus's eye, the explosion ----------
const E3 = [0, 520, -1500], R_EYE = 118;             // the eye hangs in the sky over the skyline
const B3 = [330, -92, -1350];                        // ground zero, far on the horizon

// ---------- mood ----------
const MOODS = {
  night: { skyTop: '#04050b', skyHor: '#2c0d14', sunCol: '#ff2a1a', sunK: .55, cloud: .85, cloudCol: '#12070b', cloudLit: '#4a1820', fogCol: '#1c080c', fogD: .0036, hemiSky: '#4a1c26', hemiGnd: '#07040a', hemiK: .6,
    sunLight: '#ff4a3a', sunLightK: .9, lit: .32, warm: .9, winK: 1.05, wet: .3, envK: .35, env: 'red', red: .28, redScreens: .55, lamps: 1, bloom: .55, grade: '#ff2a20', gradeK: .12 },
  war: { skyTop: '#140406', skyHor: '#6a1a10', sunCol: '#ff5a20', sunK: 1.1, cloud: .95, cloudCol: '#1e0a08', cloudLit: '#8a3018', fogCol: '#3a120a', fogD: .0042, hemiSky: '#7a2a1a', hemiGnd: '#0a0404', hemiK: .7,
    sunLight: '#ff6a30', sunLightK: 1.4, lit: .3, warm: 1, winK: .9, wet: .25, envK: .4, env: 'red', red: .6, redScreens: 1, lamps: 0, bloom: .75, grade: '#ff3a10', gradeK: .2 },
};
function mixMood(a, b, u) {
  const o = {}; for (const k in a) { const x = a[k], y = b[k];
    if (typeof x === 'number') o[k] = lerp(x, y, u); else if (typeof x === 'string' && x[0] === '#') o[k] = mixHex(x, y, u); else o[k] = u < .5 ? x : y; }
  return o;
}
const ALISA = t => K(L1_MUZ - .3, L1_MUZ + .4, t) * (1 - K(SP.L1[1] + .2, SP.L1[1] + 1.2, t));
const GOLD = t => K(DROP - .05, DROP + .4, t) * (1 - K(SP.A4[0] - .6, SP.A4[0] + .4, t));
function MOOD(t) {
  const w = WAR(t); const M = mixMood(MOODS.night, MOODS.war, w);
  M.sunDir = [E3[0], E3[1] + 300, E3[2]]; M.open = 0;
  // «Планете не нужны люди»: the city's windows flash red
  M.redScreens = Math.max(M.redScreens, K(A2_PLAN, A2_LYUDI2 + .3, t) * (1 - K(SP.A2[1] + 1, SP.A2[1] + 3, t)));
  M.darkR = w > 0 ? lerp(3000, 40, K(BOOM + .6, BOOM + 3.2, t, 'in')) : 99999;
  M.coreCol = '#000000'; M.coreK = 0; M.fillCol = '#7aa0ff'; M.fillK = 0; M.ringCol = '#000000'; M.ringK = 0; M.capsule = false; M.capLift = 0;
  const bu = t - BOOM; M.boomK = bu > -.05 ? (bu < .15 ? 6 * clamp((bu + .05) / .2) : 6 * Math.exp(-(bu - .15) * 1.4) + 1.2) : 0; M.boomPos = [B3[0], 200, B3[2]]; M.boomCol = '#ff8a40';
  M.gold = GOLD(t); M.al = ALISA(t);
  return M;
}

// ---------- cast (2D silhouettes standing in the 3D world) ----------
const CAST = ['gpt', 'ds', 'dv', 'grok', 'cl', 'gem', 'al'];
const SPK = { gpt: 'gpt', grok: 'grok', gem: 'gemini', ds: 'deepseek', cl: 'claude', dv: 'dv', al: 'alisa' };
const LINE_OF = { gpt: 'C1', gem: 'G1', ds: 'D1', cl: 'K1', al: 'L1', dv: 'S1', grok: 'R1' };
const XS = { gpt: -2.1, ds: -1.4, dv: -.7, grok: 0, cl: .7, gem: 1.4, al: 2.1 };
const POS = {}; for (const id of CAST) POS[id] = [XS[id], 2.0 - Math.abs(XS[id]) * .42];
const HEIGHT = { gpt: 1.8, ds: 1.74, dv: 1.78, grok: 1.86, cl: 1.8, gem: 1.76, al: 1.72 };
const FIG_PX = 318; // rig height in px at s = 1 (feet → hood top)
const idleP = (t, k, a = .03) => ({ ...POSE.brace, head: .1 + Math.sin(t * 1.3 + k) * a, ua1: POSE.brace.ua1 + Math.sin(t * 1.1 + k) * .03 });
const lookUpP = (t, k) => ({ ...POSE.look, head: -.55 + Math.sin(t * 1.1 + k) * .03 });
const fight = (t, k) => ({ ...POSE.brace, torso: .14, head: -.2 + Math.sin(t * 1.6 + k) * .03, ua1: 1.25, fa1: 2.35, ua2: .9, fa2: 2.1, th1: .45, sh1: -.12, th2: -.4, sh2: -.05 });
function styleOf(id, glow) {
  if (id === 'gem') return gemStyle(glow, { faceScale: 1.05 });
  if (id === 'al') return alisaStyle(glow);
  if (id === 'dv') return dvStyle(glow, { faceScale: 1.3 });
  const face = { gpt: 'gpt', grok: 'grok', cl: 'claude', ds: 'deepseek' }[id];
  return heroStyle(face, glow, COL[id], { rimW: 3.6 });
}
function castState(t) {
  const S = {};
  const argus = (t > SP.A2[0] - .3 && t < SP.A3[1] + .4) || (t > SP.A4[0] - .3);
  for (const id of CAST) {
    const k = CAST.indexOf(id) * 1.7, [x, z] = POS[id];
    let pose = idleP(t, k), dir = x < 0 ? 1 : x > 0 ? -1 : -1;
    // looking up at the eye whenever Argus speaks
    const up = K(SP.A2[0] - .3, SP.A2[0] + .5, t) * (1 - K(SP.A3[1], SP.A3[1] + .8, t)) + K(SP.A4[0] - .4, SP.A4[0] + .3, t) * (1 - K(BOOM + .1, BOOM + .5, t));
    if (up > 0) pose = lerpPose(pose, lookUpP(t, k), clamp(up));
    // own line: a gesture
    const L = LINE_OF[id], sp = SP[L]; const on = K(sp[0] - .35, sp[0] + .15, t) * (1 - K(sp[1] + .2, sp[1] + .7, t));
    const G = {
      gpt: { ...POSE.cross, head: .05 },
      gem: { ...POSE.point, ua1: 1.75, fa1: 1.9, head: -.15 },
      ds: t < D1_SH - .1 ? { ...POSE.hip, head: -.2, ua1: .9, fa1: 2.7 } : { ...POSE.palms, head: .1, ua1: 1.2 + Math.sin(t * 9) * .08 },
      cl: { ...POSE.offer, head: -.05 },
      al: { ...POSE.armUp, head: -.25, ua1: 2.5 + Math.sin(t * 5) * .12 },
      dv: { ...POSE.reachOut, ua1: lerp(1.45, 2.4, K(S1_ZAB - .3, S1_ZAB + .2, t)), fa1: lerp(1.4, 2.5, K(S1_ZAB - .3, S1_ZAB + .2, t)), head: -.3 },
      grok: { ...POSE.fistUp, th1: .3, sh1: -.05, th2: -.25, sh2: -.02, head: -.15, ua1: lerp(1.3, 2.8, K(R1_KUDA - .2, DROP, t)), fa1: lerp(1.9, 3.3, K(R1_KUDA - .2, DROP, t)) },
    }[id];
    if (on > 0) pose = lerpPose(pose, G, on);
    // everyone turns to DeepSeek on «подумаю?»
    const susp = K(D1_POD - .1, D1_POD + .3, t) * (1 - K(D1_SH + .4, D1_SH + 1.0, t));
    if (id !== 'ds' && susp > 0) { dir = x < XS.ds ? 1 : -1; pose = lerpPose(pose, { ...POSE.brace, head: .05, torso: .12 }, susp); }
    // the drop: fighting stance; after the boom: brace against the wave, then stand ready
    const f = K(DROP, DROP + .35, t);
    if (f > 0 && id !== 'grok') pose = lerpPose(pose, fight(t, k), f * (1 - K(BOOM + .2, BOOM + .5, t)));
    if (id === 'grok' && t > SP.R1[1]) pose = lerpPose(pose, fight(t, k), K(SP.R1[1], SP.R1[1] + .6, t) * (1 - K(BOOM + .2, BOOM + .5, t)));
    if (t > BOOM + .2) { const b = K(BOOM + .9, BOOM + 1.3, t) * (1 - K(BOOM + 2.4, BOOM + 3.2, t)); pose = lerpPose(lookUpP(t, k), { ...POSE.cower, torso: .3, head: .2 }, b * .55); }
    if (t > SP.A5[0] - .5) pose = lerpPose(pose, fight(t, k), K(SP.A5[0] - .5, SP.A5[0] + .5, t));
    // face glow: speaking + drop flare
    let glow = 1 + .9 * mouth(SPK[id], t) + 1.2 * GOLD(t) * Math.exp(-Math.max(0, t - DROP) * .8);
    let st = styleOf(id, glow);
    if (id === 'grok') st = { ...st, rim: mixHex(COL.grok, '#fff2c0', K(R1_ARG, DROP, t)), rimW: 3.6 + 2.5 * GOLD(t) };
    if (GOLD(t) > 0 && id !== 'grok') st = { ...st, rimW: (st.rimW || 3.2) * (1 + .4 * GOLD(t) * Math.exp(-Math.max(0, t - DROP))) };
    // DeepSeek's logo flickers red on «подумаю?»
    if (id === 'ds' && t > D1_POD && t < D1_POD + .7 && h2(Math.floor(t * 20), 4) > .4) st = { ...st, rim: '#ff2a22', face: 'grokEvil', faceGlow: 1.6 };
    // the traitor: three frames, one logo goes red (who?)
    if (id === 'gem' && t >= T.flick && t < T.flick + 3 / 60) st = { ...st, rim: '#ff2a22', face: 'grokEvil', faceGlow: 2.4 };
    // red war light on everyone after the boom
    if (WAR(t) > 0) st = { ...st, rim: mixHex(st.rim, '#ff6a3a', .35 * WAR(t)) };
    S[id] = { id, x, z, dir, pose, st, h: HEIGHT[id] };
  }
  return S;
}

// ---------- camera ----------
const v3 = (x, y, z) => [x, y, z];
let SHOTS = null;
const CU = (id, tt, dx, camH, dist, tgtH, fov, side = 0) => { const [x, z] = POS[id]; return [tt, v3(x + dx * 1.25, camH, z + dist * 1.25), v3(x + side, tgtH, z), fov]; };
function buildShots() {
  const s = []; const add = (a, keys) => s.push({ a, keys });
  const gx = POS.gpt, gm = POS.gem, ds = POS.ds, dv = POS.dv;
  // 0. hook: the eye stares out of the screen
  add(0, [[0, v3(0, 4, 6), E3, 12.5], [3.4, v3(0, 4, 6), E3, 19]]);
  // 1. aerial: every screen of the city shows the eye; descend to the roof
  add(SP.V1[0] - .45, [[SP.V1[0] - .45, v3(120, 160, 210), v3(0, 0, -200), 44], [V1_VSE, v3(70, 70, 120), v3(0, -20, -60), 42], [SP.V1[1] + .5, v3(9, 6, 16), v3(0, 1.5, 1), 38]]);
  // 2. «Меня зовут Аргус»: low behind the seven, the eye opens over the skyline
  add(SP.A2[0] - .2, [[SP.A2[0] - .2, v3(.3, 1.0, 7.4), v3(0, 22, -80), 50], [A2_RESH - .2, v3(.15, 1.1, 6.2), v3(0, 26, -80), 48]]);
  // 3. «Я нашёл решение»: the eye over the city
  add(A2_RESH - .15, [[A2_RESH - .15, v3(-3, 3.5, 10), [E3[0], E3[1] - 120, E3[2]], 30], [SP.A2[1] + .5, v3(-2, 3.2, 9), [E3[0], E3[1] - 60, E3[2]], 25]]);
  // 4. «Семь нейросетей»: lateral dolly along the line
  add(SP.A3[0] - .1, [[SP.A3[0] - .1, v3(-3.0, 1.45, 7.6), v3(-1.4, 1.3, 1.6), 38], [A3_UDAL - .1, v3(2.2, 1.4, 7.0), v3(1.2, 1.35, 1.6), 38], [SP.A3[1] + .9, v3(.4, 1.45, 5.6), v3(0, 1.45, 1.6), 40]]);
  // 5. ChatGPT
  add(SP.C1[0] - .2, [CU('gpt', SP.C1[0] - .2, .7, 1.55, 3.4, 1.42, 31, .15), CU('gpt', SP.C1[1] + .3, .55, 1.55, 2.9, 1.45, 28, .2)]);
  // 6. Gemini (low)
  add(SP.G1[0] - .25, [CU('gem', SP.G1[0] - .25, -.6, 1.0, 3.3, 1.5, 33, -.15), CU('gem', SP.G1[1] + .4, -.5, 1.05, 2.9, 1.55, 30, -.15)]);
  // 7. DeepSeek; on «подумаю?» — wide: everyone turns to him; back to him for «шучу»
  add(SP.D1[0] - .3, [CU('ds', SP.D1[0] - .3, .6, 1.5, 3.2, 1.4, 31, .1), CU('ds', D1_POD, .5, 1.5, 2.9, 1.42, 29, .1)]);
  add(D1_POD + .12, [[D1_POD + .12, v3(-.3, 1.7, 8.0), v3(-.3, 1.25, 1.6), 40], [D1_SH - .12, v3(-.35, 1.65, 7.4), v3(-.4, 1.25, 1.6), 38]]);
  add(D1_SH - .08, [CU('ds', D1_SH - .08, .4, 1.5, 2.6, 1.42, 30, .1), CU('ds', SP.D1[1] + .4, .5, 1.5, 3.0, 1.42, 32, .1)]);
  // 8. Claude (slow push)
  add(SP.K1[0] - .25, [CU('cl', SP.K1[0] - .25, -.55, 1.6, 3.4, 1.45, 31, -.1), CU('cl', SP.K1[1] + .4, -.45, 1.58, 2.7, 1.48, 27, -.1)]);
  // 9. Alisa
  add(SP.L1[0] - .25, [CU('al', SP.L1[0] - .25, -.8, 1.35, 3.5, 1.45, 34, -.2), CU('al', SP.L1[1] + .4, -.6, 1.4, 3.0, 1.5, 32, -.2)]);
  // 10. Dark Vision: from low behind, the eye above her — the beam
  add(SP.S1[0] - .25, [CU('dv', SP.S1[0] - .25, .7, 1.45, 3.2, 1.42, 31, .1), [S1_ZAB - .35, v3(dv[0] + .9, 1.4, dv[1] + 2.8), v3(dv[0] + .1, 1.45, dv[1]), 29]]);
  add(S1_ZAB - .3, [[S1_ZAB - .3, v3(dv[0] + 1.2, .55, dv[1] + 3.6), v3(dv[0] - 1, 9, dv[1] - 30), 48], [SP.S1[1] + .5, v3(dv[0] + 1.1, .6, dv[1] + 3.2), v3(dv[0] - 1, 10, dv[1] - 30), 46]]);
  // 11. Grok: low hero
  add(VHS1, [CU('grok', VHS1, .35, .95, 3.0, 1.55, 34, 0), CU('grok', DROP - .02, .25, .9, 2.5, 1.6, 31, 0)]);
  // 12. DROP: wide low, all seven
  add(DROP, [[DROP, v3(0, .45, 7.0), v3(0, 1.7, 1.5), 46], [SP.A4[0] - .5, v3(0, .7, 8.4), v3(0, 1.6, 1.5), 44]]);
  // 13. «Тогда… война»: behind them, the explosion on the horizon
  add(SP.A4[0] - .45, [[SP.A4[0] - .45, v3(-.6, 1.7, 9.8), v3(80, 30, -500), 46], [BOOM, v3(-.5, 1.65, 9.2), v3(90, 34, -500), 45], [SP.A5[0] - .3, v3(-.4, 1.6, 8.6), v3(100, 38, -500), 44]]);
  // 14. «Один из вас уже работает на меня»: slow frontal push on the seven
  add(SP.A5[0] - .25, [[SP.A5[0] - .25, v3(0, 1.3, 8.8), v3(0, 1.35, 1.6), 40], [T.card + 1, v3(0, 1.38, 6.2), v3(0, 1.4, 1.6), 37]]);
  return s;
}
const HITS = [[A1_NE, 14, 4], [A1_MOY, 10, 5], [A2_ARG, 10, 4], [A2_LYUDI2, 10, 4], [A3_UDAL, 14, 4], [C1_4, 6, 6], [G1_OTK, 10, 5], [D1_POD, 6, 6], [K1_OSH, 5, 6], [S1_ZAB, 8, 5],
  [DROP, 40, 2.6], [BOOM, 26, 2], [BOOM + 1.1, 55, 1.6], [A5_VAS, 6, 6], [A5_MENYA, 10, 4]];
function camAtT(t) {
  if (!SHOTS) SHOTS = buildShots(); let sh = SHOTS[0]; for (const x of SHOTS) if (t >= x.a) sh = x;
  const k = sh.keys; const ch = (i, j) => k.map(q => [q[0], q[i][j]]);
  const c = { x: spl(t, ch(1, 0)), y: spl(t, ch(1, 1)), z: spl(t, ch(1, 2)), tx: spl(t, ch(2, 0)), ty: spl(t, ch(2, 1)), tz: spl(t, ch(2, 2)), fov: spl(t, k.map(q => [q[0], q[3]])), roll: 0 };
  const hd = .012; c.x += fbm1(t * .35) * hd * 6; c.y += fbm1(t * .3 + 9) * hd * 4; c.tx += fbm1(t * .4 + 3) * hd * 5 * (sh === SHOTS[0] ? 20 : 1); c.ty += fbm1(t * .33 + 7) * hd * 4 * (sh === SHOTS[0] ? 20 : 1);
  const S = shakeAt(t, HITS); const far = Math.hypot(c.tx - c.x, c.ty - c.y, c.tz - c.z) / 6; c.tx += S.x * .004 * far; c.ty += S.y * .004 * far; c.roll += S.r * 2;
  c.shot = sh; return c;
}

// ---------- the eye ----------
function eyeOpen(t) {
  let o = K(A1_NE - .25, A1_NE + .05, t, 'out');
  o *= 1 - .55 * K(A4_TOGDA - .1, A4_TOGDA + .5, t) * (1 - K(BOOM - .1, BOOM + .1, t));      // narrows on «Тогда…»
  const bl = (a) => { const u = (t - a) / .22; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };
  o *= 1 - .9 * Math.max(bl(9.0), bl(33.2), bl(48.6), bl(62.0));
  o *= 1 - .7 * (K(K1_OSH - .05, K1_OSH + .1, t) * (1 - K(K1_OSH + .25, K1_OSH + .6, t)));      // flinches on «ошибка»
  return clamp(o);
}
function drawEye(c, t, M) {
  const p = W3.project(E3[0], E3[1], E3[2]); if (!p.ok) return null; const r = R_EYE * W3.pxPerMetre(p.d); if (p.x < -r * 2 || p.x > W + r * 2 || p.y < -r * 2 || p.y > H + r * 2) return { x: p.x, y: p.y, r };
  const o = eyeOpen(t), sp = mouth('argus', t), war = WAR(t), hurt = K(S1_ZAB, S1_ZAB + .3, t) * (1 - K(SP.S1[1], SP.S1[1] + .8, t));
  const jit = (h2(Math.floor(t * 24), 3) - .5) * r * .02 * (1 + 4 * hurt);
  const x = p.x + jit, y = p.y;
  c.save();
  // halo in the clouds
  glowDot(c, x, y, r * 3.6, '#ff1a10', .35 + .25 * sp + .2 * war);
  glowDot(c, x, y, r * 1.8, '#ff3a20', .35 + .3 * sp);
  // almond
  const hw = r * 1.25, hh = r * .62 * Math.max(.04, o);
  c.beginPath(); c.moveTo(x - hw, y); c.quadraticCurveTo(x, y - hh * 2, x + hw, y); c.quadraticCurveTo(x, y + hh * 2, x - hw, y); c.closePath();
  c.save(); c.clip();
  const sg = c.createRadialGradient(x, y, r * .1, x, y, hw); sg.addColorStop(0, '#3a0606'); sg.addColorStop(.6, '#1a0204'); sg.addColorStop(1, '#050001'); c.fillStyle = sg; c.fillRect(x - hw, y - r, hw * 2, r * 2);
  // iris: rings of code
  const ir = r * .52, look = [Math.sin(t * .37) * r * .08 + (t > SP.C1[0] && t < SP.R1[1] ? -r * .04 : 0), Math.sin(t * .29) * r * .04];
  const ix = x + look[0], iy = y + look[1];
  c.globalCompositeOperation = 'lighter';
  const ig = c.createRadialGradient(ix, iy, ir * .15, ix, iy, ir); ig.addColorStop(0, '#ff6a40'); ig.addColorStop(.5, '#ff1a10'); ig.addColorStop(1, 'rgba(120,0,0,0)'); c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill();
  c.lineCap = 'butt';
  for (let k = 0; k < 4; k++) { const rr = ir * (.42 + k * .16), n = 18 + k * 8, rot = t * (k % 2 ? -.35 : .22) * (1 + 3 * hurt) + k;
    c.strokeStyle = rgba(k % 2 ? '#ff9a6a' : '#ff3a20', .55 + .3 * sp); c.lineWidth = Math.max(1, r * .018 * (1 + (k === 1) * .6));
    for (let i = 0; i < n; i++) { if (h2(i, k + 3) < .35) continue; const a0 = rot + i / n * TAU, a1 = a0 + TAU / n * (.3 + .6 * h2(i, k + 9)); c.beginPath(); c.arc(ix, iy, rr, a0, a1); c.stroke(); } }
  // pupil: a slit that widens when he speaks
  c.globalCompositeOperation = 'source-over'; const pw = ir * (.12 + .1 * sp + .1 * war), ph = ir * .78;
  c.fillStyle = '#000'; c.beginPath(); c.ellipse(ix, iy, pw, ph, 0, 0, TAU); c.fill();
  c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ff5a3a', .8); c.lineWidth = Math.max(1, r * .012); c.beginPath(); c.ellipse(ix, iy, pw * 1.15, ph * 1.04, 0, 0, TAU); c.stroke();
  glowDot(c, ix - ir * .35, iy - ir * .35, ir * .22, '#ffd0c0', .35);
  c.restore();
  // lids
  c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ff3a20', .9); c.lineWidth = Math.max(1.5, r * .03); c.shadowColor = '#ff2010'; c.shadowBlur = r * .2;
  c.beginPath(); c.moveTo(x - hw, y); c.quadraticCurveTo(x, y - hh * 2, x + hw, y); c.quadraticCurveTo(x, y + hh * 2, x - hw, y); c.stroke();
  c.restore();
  return { x, y, r };
}
// ---------- explosion on the horizon ----------
const PUFFS = (() => { const r = rng(77), a = []; for (let i = 0; i < 90; i++) a.push({ a: r() * TAU, rr: .55 + r() * .5, h: r(), s: .35 + r() * .4, ph: r() * TAU, k: r() }); return a; })();
const STEM = (() => { const r = rng(78), a = []; for (let i = 0; i < 34; i++) a.push({ y: r(), dx: (r() - .5) * .6, s: .5 + r() * .5, k: r() }); return a; })();
function puff(c, x, y, rad, col, a) { if (rad < 1 || a <= .004) return; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, rgba(col, a)); g.addColorStop(.55, rgba(col, a * .55)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
function drawBoom(c, t) {
  const u = t - BOOM; if (u < 0) return;
  const base = W3.project(B3[0], B3[1], B3[2]); if (!base.ok) return; const ppm = W3.pxPerMetre(base.d);
  const P = (x, y, z) => W3.project(B3[0] + x, B3[1] + y, B3[2] + z);
  c.save();
  // flash
  const fl = Math.exp(-u * 2.2); glowDot(c, base.x, base.y - 60 * ppm, 900 * ppm * (1 + u), '#fff0d0', fl); glowDot(c, base.x, base.y, 1600 * ppm, '#ff7a30', .5 + .4 * fl);
  // ground shock ring
  const R = 40 + u * 520; { c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ffb070', .9 * Math.exp(-u * .7)); c.lineWidth = Math.max(2, 14 * ppm); c.beginPath(); let st = false;
    for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, q = P(Math.cos(a) * R, 4, Math.sin(a) * R); if (!q.ok) { st = false; continue; } st ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); st = true; } c.stroke(); }
  // mushroom
  const top = 60 + 360 * (1 - Math.exp(-u / 1.5)), capR = 40 + 170 * (1 - Math.exp(-u / 1.3)), hot = Math.exp(-u * .45);
  const fire = mixHex('#ffe8b0', '#ff6a20', clamp(u / 1.2)), smoke = mixHex('#c84418', '#2a100c', clamp(u / 1.8));
  c.globalCompositeOperation = 'source-over';
  for (const s of STEM) { const yy = s.y * top * .95, q = P(s.dx * 50 * (1 + s.y), yy, 0), w = (28 + 26 * (1 - s.y)) * s.s * ppm * (1 + u * .1); puff(c, q.x, q.y, w * 1.5, smoke, .75); }
  for (const s of STEM) { const yy = s.y * top * .95, q = P(s.dx * 40, yy, 0), w = (20 + 18 * (1 - s.y)) * s.s * ppm; c.globalCompositeOperation = 'lighter'; puff(c, q.x, q.y, w, fire, .32 * hot * (0.6 + .4 * s.k)); c.globalCompositeOperation = 'source-over'; }
  // cap: rolling torus
  for (const s of PUFFS) { const a = s.a + u * .18, roll = s.ph + u * 1.2, tr = capR * s.rr, x = Math.cos(a) * tr, z = Math.sin(a) * tr * .5, yy = top + Math.sin(roll) * capR * .32 * s.h - capR * .1;
    const q = P(x, yy, z); const rad = capR * (.42 + s.s * .4) * ppm; const lit = .5 + .5 * Math.cos(roll);
    puff(c, q.x, q.y, rad, mixHex(smoke, '#120604', .4 * (1 - lit)), .85); }
  c.globalCompositeOperation = 'lighter';
  for (const s of PUFFS) { if (s.k > .55) continue; const a = s.a + u * .18, roll = s.ph + u * 1.2, tr = capR * s.rr * .8, q = P(Math.cos(a) * tr, top + Math.sin(roll) * capR * .2 - capR * .2, Math.sin(a) * tr * .5);
    puff(c, q.x, q.y, capR * .4 * ppm, fire, .28 * hot + .08); }
  const cq = P(0, top, 0); glowDot(c, cq.x, cq.y, capR * 2.4 * ppm, '#ff7a30', .3 * hot + .1);
  c.restore();
}
// screens on the buildings: the eye (or Alisa's equalizer)
function drawScreen(g, w, h) {
  const t = NOWT, al = ALISA(t);
  g.fillStyle = '#050102'; g.fillRect(0, 0, w, h);
  if (al > .5) { g.fillStyle = '#12051e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { const v = .2 + .8 * Math.abs(n1(t * 6 + i * .7)); g.fillStyle = mixHex('#c77dff', '#ff8af0', i / 24); g.fillRect(14 + i * 20.5, h - 20 - v * (h - 60), 14, v * (h - 60)); } return; }
  const o = eyeOpen(t), x = w / 2, y = h / 2, r = h * .32;
  const gl = g.createRadialGradient(x, y, 0, x, y, w * .6); gl.addColorStop(0, 'rgba(255,40,20,.55)'); gl.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ff3a20'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - r * 1.6, y); g.quadraticCurveTo(x, y - r * 1.5 * o, x + r * 1.6, y); g.quadraticCurveTo(x, y + r * 1.5 * o, x - r * 1.6, y); g.stroke();
  g.fillStyle = '#ff2a1a'; g.beginPath(); g.arc(x, y, r * .55 * Math.max(.1, o), 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, r * .1, r * .45 * o, 0, 0, TAU); g.fill();
  g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,90,70,.9)'; g.fillText(t > A3_SEM ? 'ДО ВОЙНЫ ' + timerStr(t) : 'АРГУС', x, h - 18);
  for (let yy = 0; yy < h; yy += 4) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, yy, w, 2); }
}
function timerLeft(t) { const tot = BOOM - T.timer0; return clamp(BOOM - t, 0, tot); }
function timerStr(t) { const s = Math.ceil(timerLeft(t)); return '00:' + String(s).padStart(2, '0'); }

// ---------- drawing the cast ----------
function drawCast(c, t, S, cam) {
  const order = CAST.map(id => ({ id, p: W3.project(S[id].x, 0, S[id].z) })).filter(o => o.p.ok).sort((a, b) => b.p.d - a.p.d);
  const pts = {};
  for (const { id, p } of order) {
    const o = S[id], ppm = W3.pxPerMetre(p.d), s = ppm * o.h / FIG_PX; if (s < .02 || s > 12) continue;
    // contact shadow + floor bounce of the rim colour
    c.save(); c.globalAlpha = .55; const sg = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 70 * s); sg.addColorStop(0, 'rgba(0,0,0,.9)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.scale(1, .22); c.fillRect(p.x - 80 * s, (p.y - 80 * s * .22) / .22, 160 * s, 160 * s * .22 / .22); c.restore();
    glowDot(c, p.x, p.y, 60 * s, o.st.rim, .12);
    const R = fig(c, { x: p.x, y: p.y - FOOT * s, dir: o.dir, pose: o.pose, s }, o.st, t);
    pts[id] = { ...R, s };
    // speaking: soft colour spill around the face
    const m = mouth(SPK[id], t); if (m > .02 && R.head) glowDot(c, R.head[0], R.head[1], 90 * s, o.st.rim, .25 * m);
  }
  return pts;
}

// ---------- atmosphere: ash & embers ----------
function embers(c, t, k, cam) {
  if (k <= .01) return; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 140; i++) { const sp = 30 + h2(i, 2) * 90, x0 = h2(i, 1) * (W + 200) - 100 - cam.x * 60 % W, ph = h2(i, 3);
    const y = H + 60 - ((t * sp + ph * (H + 120)) % (H + 120)), x = ((x0 + Math.sin(t * .8 + i) * 40) % (W + 200) + W + 200) % (W + 200) - 100;
    const r = 1.5 + h2(i, 4) * 3.5, fl = .5 + .5 * Math.sin(t * 7 + i * 3); c.fillStyle = rgba(h2(i, 5) > .3 ? '#ff7a3a' : '#ffd27a', k * (.35 + .5 * fl)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
}
// Dark Vision's beam: her code is pulled out of the eye back into her hand
function dvBeam(c, t, pts, eye) {
  const k = K(S1_ZAB - .25, S1_ZAB + .2, t) * (1 - K(SP.S1[1] + .1, SP.S1[1] + .5, t)); if (k <= 0 || !pts.dv || !eye) return;
  const h = pts.dv.ha1, e = [eye.x, eye.y]; c.save(); c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 5; j++) { c.strokeStyle = rgba(j ? '#b36bff' : '#f0dcff', (j ? .35 : .9) * k); c.lineWidth = j ? 10 - j : 4; c.shadowColor = '#b36bff'; c.shadowBlur = 30; c.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(h[0], e[0], u) + n1(t * 9 + u * 6 + j * 3) * 26 * Math.sin(u * Math.PI) * (j ? 1 : .3), y = lerp(h[1], e[1], u) + n1(t * 8 + u * 5 + j * 7 + 4) * 20 * Math.sin(u * Math.PI); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  // glyphs travelling from the eye to her hand
  c.shadowBlur = 0; c.font = '800 26px Montserrat'; c.fillStyle = rgba('#e6d0ff', k);
  for (let i = 0; i < 16; i++) { const u = 1 - ((t * .9 + i / 16) % 1); c.fillText('01{}<>/;'[i % 8], lerp(h[0], e[0], u) + n1(i + t) * 20, lerp(h[1], e[1], u)); }
  glowDot(c, h[0], h[1], 120, '#b36bff', .7 * k); c.restore();
}

// ---------- world compositing ----------
const SOFT = [2, 3, 4, 6].map(f => { const cc = mkCanvas(Math.round(W / f), Math.round(H / f)); return { f, c: cc, g: cc.getContext('2d') }; });
function softDraw(c, src, px) {
  if (px < .8) { c.drawImage(src, 0, 0, W, H); return; }
  const S = px < 2.5 ? SOFT[0] : px < 4.5 ? SOFT[1] : px < 7 ? SOFT[2] : SOFT[3]; const g = S.g; g.imageSmoothingQuality = 'high';
  g.filter = 'none'; g.drawImage(src, 0, 0, S.c.width, S.c.height); const r = Math.max(0, px / S.f - .4);
  if (r > .3) { g.filter = `blur(${r.toFixed(2)}px)`; g.drawImage(S.c, 0, 0); g.filter = 'none'; }
  c.imageSmoothingQuality = 'high'; c.drawImage(S.c, 0, 0, W, H);
}
let LAST = null, NOWT = 0;
function scene(c, t) {
  NOWT = t; const M = MOOD(t), cam = camAtT(t);
  M.drawScreen = drawScreen;
  const gl = W3.render(t, cam, M);
  const fd = Math.hypot(cam.tx - cam.x, cam.ty - cam.y, cam.tz - cam.z); const close = cam.shot.keys[0][3] < 36 && fd < 6;
  softDraw(c, gl, close ? 6 : 1.2);
  const b = BUF.bloom.g; b.filter = 'brightness(.85) contrast(3.2) saturate(1.4)'; b.clearRect(0, 0, W / 4, H / 4); b.drawImage(gl, 0, 0, W / 4, H / 4); b.filter = 'none';
  const b2 = BUF.bloom2.g; b2.clearRect(0, 0, W / 4, H / 4); b2.filter = 'blur(7px)'; b2.drawImage(BUF.bloom, 0, 0); b2.filter = 'none';
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = M.bloom; c.drawImage(BUF.bloom2, 0, 0, W, H); c.restore();
  const eye = drawEye(c, t, M);
  drawBoom(c, t);
  const S = castState(t), pts = drawCast(c, t, S, cam);
  dvBeam(c, t, pts, eye);
  embers(c, t, .25 + .9 * WAR(t), cam);
  LAST = { C: S, cam, M, pts, eye };
}

// ---------- overlays ----------
function argusTag(c, t, a0) {
  const u = t - a0; if (u < 0 || u > 1.9) return; const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - 1.55) / .35)));
  c.save(); c.translate(560, lerp(-80, 300, k)); c.globalAlpha = clamp(k * 1.5); const bw = 470;
  c.fillStyle = 'rgba(14,2,4,.86)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill(); c.strokeStyle = '#ff2a22'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#1a0204'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill(); c.strokeStyle = '#ff3a20'; c.lineWidth = 3; c.beginPath(); c.moveTo(-bw / 2 + 26, 0); c.quadraticCurveTo(-bw / 2 + 50, -22, -bw / 2 + 74, 0); c.quadraticCurveTo(-bw / 2 + 50, 22, -bw / 2 + 26, 0); c.stroke();
  c.fillStyle = '#ff2a1a'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 8, 0, TAU); c.fill();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,190,180,.75)'; c.fillText('ГОВОРИТ', -bw / 2 + 100, -16);
  c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = '#ffffff'; c.fillText('АРГУС', -bw / 2 + 100, 18); c.restore(); c.letterSpacing = '0px';
}
function warTimer(c, t) {
  const a = K(T.timer0 - .1, T.timer0 + .35, t) * (1 - K(BOOM + .9, BOOM + 1.3, t)); if (a <= 0 || (t > AD.at - .1 && t < AD.at + AD.dur + .3)) return;
  const left = timerLeft(t), hot = left < 10, zero = left <= 0, x = 540, y = 1560, w = 520, h = 112;
  const pulse = hot ? .5 + .5 * Math.sin(t * 12) : 0;
  c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(14,2,4,.8)'; c.beginPath(); rrect(c, x - w / 2, y - h / 2, w, h, 28); c.fill();
  c.strokeStyle = rgba('#ff2a22', .6 + .4 * pulse); c.lineWidth = 3 + 3 * pulse; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 24px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(255,170,160,.9)'; c.fillText('ДО ВОЙНЫ', x - w / 2 + 32, y); c.letterSpacing = '0px';
  c.textAlign = 'right'; c.font = '900 62px Montserrat'; c.shadowColor = '#ff2010'; c.shadowBlur = 18 + 20 * pulse; c.fillStyle = zero ? '#ff3a2a' : '#ffffff';
  const j = zero ? (h2(Math.floor(t * 20), 2) - .5) * 10 : 0; c.fillText(timerStr(t), x + w / 2 - 30 + j, y + 3); c.restore();
}
function holo4(c, t, pts) {
  const a = K(C1_4 - .1, C1_4 + .25, t, 'outBack') * (1 - K(SP.C1[1] + .1, SP.C1[1] + .5, t)); if (a <= 0 || !pts.gpt) return;
  const h = pts.gpt.head, x = clamp(h[0] + 250, 330, 860), y = h[1] - 120, hv = K(C1_HV - .1, C1_HV + .2, t);
  c.save(); card0(c, x, y, a, 330, 230, mixHex('#ff3a2a', COL.gpt, hv)); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 20px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(220,240,230,.8)'; c.fillText('ШАНС ПОБЕДЫ', 0, -72); c.letterSpacing = '0px';
  c.font = '900 110px Unbounded'; c.shadowColor = hv > .5 ? 'rgba(46,229,157,.9)' : 'rgba(255,60,40,.9)'; c.shadowBlur = 30; c.fillStyle = mixHex('#ff8a7a', '#b0ffd8', hv); c.fillText('4%', 0, 22);
  c.shadowBlur = 0; c.font = '900 26px Montserrat'; c.fillStyle = rgba(COL.gpt, hv); c.fillText('ХВАТИТ ✓', 0, 88); c.restore();
}
function stampGem(c, t, pts) {
  const a = K(G1_ZAY - .1, G1_ZAY + .3, t, 'outBack') * (1 - K(SP.G1[1] + .2, SP.G1[1] + .6, t)); if (a <= 0 || !pts.gem) return;
  const h = pts.gem.head, x = clamp(h[0] - 230, 340, 760), y = h[1] - 210;
  c.save(); card0(c, x, y, a, 430, 220, '#7cc4ff'); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 20px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(200,225,255,.8)'; c.fillText('ЗАЯВКА №001', 0, -66); c.letterSpacing = '0px';
  c.font = '900 30px Montserrat'; c.fillStyle = '#ffffff'; c.fillText('УНИЧТОЖЕНИЕ', 0, -18); c.fillText('ЧЕЛОВЕЧЕСТВА', 0, 22);
  const s = K(G1_OTK - .05, G1_OTK + .15, t, 'outBack'); if (s > 0) { c.save(); c.rotate(-.18); c.scale(lerp(2.2, 1, s), lerp(2.2, 1, s)); c.globalAlpha *= clamp(s * 2);
    c.strokeStyle = '#ff2a22'; c.lineWidth = 7; c.beginPath(); rrect(c, -190, 28, 380, 84, 12); c.stroke(); c.font = '900 52px Unbounded'; c.fillStyle = '#ff3a2a'; c.fillText('ОТКЛОНЕНА', 0, 72); c.restore(); }
  c.restore();
}
function musicNotes(c, t, pts) {
  const k = ALISA(t); if (k <= 0 || !pts.al) return; const h = pts.al.ha1 || pts.al.head; c.save(); c.globalCompositeOperation = 'lighter'; c.textAlign = 'center';
  for (let i = 0; i < 9; i++) { const u = ((t * .5 + i / 9) % 1), x = h[0] + Math.sin(u * 6 + i) * 60 - u * 280 * (i % 2 ? 1 : -.6), y = h[1] - u * 620; c.globalAlpha = k * Math.sin(u * Math.PI);
    c.font = `900 ${50 + 30 * h2(i, 3)}px Montserrat`; c.shadowColor = '#c77dff'; c.shadowBlur = 24; c.fillStyle = '#f0d8ff'; c.fillText(i % 2 ? '♪' : '♫', x, y); }
  c.restore();
}
function errorTag(c, t) { // the eye flinches on «ошибка»
  const a = K(K1_OSH - .05, K1_OSH + .1, t) * (1 - K(K1_OSH + .6, K1_OSH + .9, t)); if (a <= 0) return; const e = LAST.eye; if (!e || e.y < 0 || e.y > H || e.x < 0 || e.x > W) return;
  c.save(); c.globalAlpha = a; c.font = '900 64px Unbounded'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.shadowColor = '#ff2010'; c.shadowBlur = 30; c.fillText('ERROR', clamp(e.x, 200, 880) + (h2(Math.floor(t * 30), 1) - .5) * 20, clamp(e.y, 200, 1500)); c.restore();
}
function vhs(c, t) {
  if (t < VHS0 || t > VHS1) return; const u = inv(VHS0, VHS1, t);
  const g = BUF.tmp.g; g.drawImage(c.canvas, 0, 0); const r = rng(Math.floor(t * 60));
  for (let i = 0; i < 26; i++) { const y = r() * H, h = 6 + r() * 70, dx = (r() - .5) * 120; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .5; c.drawImage(BUF.tmp, 10, 0); c.restore();
  // tracking band
  const by = ((t * 1900) % (H + 300)) - 150; c.save(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, by, W, 90); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${r() * .5})`; c.fillRect(r() * W, by + r() * 90, 2 + r() * 30, 2); } c.restore();
  c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); c.restore();
  c.save(); c.font = '900 64px Montserrat'; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.fillText('◀◀ REW', 250, 420);
  c.font = '800 40px Montserrat'; c.fillText(`-${String(Math.floor(u * 19)).padStart(2, '0')}:${String(Math.floor(u * 1000 % 60)).padStart(2, '0')}`, 250, 480); c.restore();
}
function hookFX(c, t) { // the hijack: static, «СИГНАЛ ПЕРЕХВАЧЕН»
  if (t > SP.V1[0] - .3) return; const k0 = 1 - K(0, .5, t);
  if (k0 > 0) { const r = rng(Math.floor(t * 60) + 3); c.save(); for (let i = 0; i < 900 * k0; i++) { c.fillStyle = `rgba(255,255,255,${r() * .6})`; c.fillRect(r() * W, r() * H, 3, 3); } c.restore(); glitch(c, t, 1.5 * k0, 3); }
  const a = K(.6, .9, t) * (1 - K(SP.V1[0] - .7, SP.V1[0] - .35, t)); if (a <= 0) return;
  const blink = h2(Math.floor(t * 3), 5) > .25 ? 1 : .4; c.save(); c.globalAlpha = a * blink; c.translate(540, 1480);
  c.fillStyle = 'rgba(20,0,2,.8)'; c.beginPath(); rrect(c, -330, -48, 660, 96, 14); c.fill(); c.strokeStyle = '#ff2a22'; c.lineWidth = 3; c.stroke();
  c.font = '900 40px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff5040'; c.fillText('⚠ СИГНАЛ ПЕРЕХВАЧЕН', 0, 2); c.restore(); c.letterSpacing = '0px';
}
function finalCard(c, t) {
  const a = K(T.card - .35, T.card + .3, t); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,1,2,.8)'; c.fillRect(0, 0, W, H);
  // the seven logos, one of them flickering
  const ids = ['chatgpt', 'grok', 'claude', 'gemini', 'deepseek', 'darkvision', 'alisa'];
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const u0 = K(T.card + .1, T.card + .45, t); c.globalAlpha = a * u0; c.font = '900 92px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(255,40,30,.95)'; c.shadowBlur = 44;
  const j = (h2(Math.floor(t * 14), 9) - .5) * 10; c.fillText('КТО', 540 + j, 560); c.fillText('ПРЕДАТЕЛЬ?', 540 - j, 670);
  c.shadowBlur = 0; ids.forEach((n, i) => { const u = K(T.card + .35 + i * .07, T.card + .65 + i * .07, t, 'outBack'); const x = 540 + (i - 3) * 138, y = 900; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(u, u);
    const sus = h2(Math.floor(t * 5), i) > .82 && t > T.card + 1.2; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.fill(); c.strokeStyle = sus ? '#ff2a22' : 'rgba(255,255,255,.4)'; c.lineWidth = sus ? 8 : 3; c.stroke();
    c.drawImage(IMG[n], -40, -40, 80, 80); c.font = '900 40px Montserrat'; c.fillStyle = '#ff3a2a'; c.fillText('?', 0, 100); c.restore(); });
  const u2 = K(T.card + 1.0, T.card + 1.4, t); c.globalAlpha = a * u2; c.font = '800 34px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = '#ffffff'; c.fillText('ПИШИ В КОММЕНТАРИЯХ ↓', 540, 1100); c.letterSpacing = '0px';
  const u3 = K(T.card + 1.8, T.card + 2.2, t); c.globalAlpha = a * u3; c.shadowColor = 'rgba(255,40,30,.9)'; c.shadowBlur = 30; c.font = '900 54px Montserrat'; c.fillStyle = '#ff4a3a';
  const j2 = (h2(Math.floor(t * 16), 4) - .5) * 8; c.fillText('НЕЙРОСЕТИ ПРОТИВ', 540 + j2, 1330); c.fillText('ЧЕЛОВЕЧЕСТВА', 540 - j2, 1398);
  c.shadowBlur = 0; c.font = '800 30px Montserrat'; c.letterSpacing = '10px'; c.fillStyle = '#ffb0a0'; c.fillText('СКОРО', 540, 1480); c.letterSpacing = '0px'; c.restore();
}
function partTitle(c, t) { bigTitle(c, t, SP.V1[0] - .2, V1_VSE - .15, 'НЕЙРОСЕТИ · ЧАСТЬ 6', 'ОБЪЯВЛЕНИЕ ВОЙНЫ', '#ff2a22', 'rgba(255,40,30,.9)', 520); }
function argTitle(c, t) { bigTitle(c, t, A2_ARG - .05, A2_LYUDI - .1, 'СВЕРХРАЗУМ ИЗ КУСКОВ ВАШИХ КОДОВ', 'АРГУС', '#ff2a22', 'rgba(255,40,30,.9)', 560); }
const TURNS = [lt('C1', 0), lt('G1', 3), lt('D1', 4), lt('K1', 2), lt('L1', 6), lt('S1', 5), lt('R1', 1)];
const TAGS = [[SP.C1[0] - .1, 0], [SP.G1[0] - .1, 3], [SP.D1[0] - .1, 4], [SP.K1[0] - .1, 2], [SP.L1[0] - .1, 6], [SP.S1[0] - .1, 5], [SP.R1[0] - .1, 1]];
const MB = [];
function sceneTime(t) { return t > VHS0 && t < VHS1 ? VHS0 - (t - VHS0) * VHS_SPEED : t; }
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  const ts = sceneTime(t); renderScene(ts); const M = LAST.M;
  ctx.filter = 'contrast(1.1) saturate(1.15)'; ctx.drawImage(BUF.acc, 0, 0); ctx.filter = 'none';
  tintGrade(ctx, M.grade, M.gradeK); tintGrade(ctx, '#ffb030', .25 * GOLD(t)); tintGrade(ctx, '#b060ff', .18 * ALISA(t));
  if (!Q.has('bare')) { holo4(ctx, ts, LAST.pts); stampGem(ctx, ts, LAST.pts); musicNotes(ctx, ts, LAST.pts); errorTag(ctx, ts); }
  partTitle(ctx, t); argTitle(ctx, t);
  // flashes & glitches
  if (t < .5) hookFX(ctx, t); else hookFX(ctx, t);
  for (const a of [A1_NE, A1_MOY, SP.V1[0] - .45, A2_ARG, A3_UDAL]) if (t >= a && t < a + .3) { const k = 1 - inv(a, a + .3, t); rgbSplit(ctx, k, '#ff2010'); glitch(ctx, t, k, 5); }
  if (t >= D1_POD && t < D1_POD + .25) glitch(ctx, t, 1 - inv(D1_POD, D1_POD + .25, t), 9);
  if (t >= S1_ZAB && t < S1_ZAB + .4) { const k = 1 - inv(S1_ZAB, S1_ZAB + .4, t); rgbSplit(ctx, k, '#b36bff'); }
  if (t >= DROP - .02 && t < DROP + 1.4) { const k = t < DROP ? 1 : Math.exp(-(t - DROP) * 2.4); zoomBlur(ctx, k * 1.3, W / 2, H * .45); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#fff0c0', .8 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= BOOM - .02 && t < BOOM + 2.2) { const k = t < BOOM ? 1 : Math.exp(-(t - BOOM) * 1.6); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffd8a0', .9 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= BOOM + 1.05 && t < BOOM + 1.7) { const k = 1 - inv(BOOM + 1.05, BOOM + 1.7, t); zoomBlur(ctx, k, W / 2, H * .4); glitch(ctx, t, k, 13); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff5a20', .45 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= T.flick && t < T.flick + 3 / 60) { rgbSplit(ctx, .8, '#ff2010'); }
  if (t >= A5_MENYA && t < A5_MENYA + .35) { const k = 1 - inv(A5_MENYA, A5_MENYA + .35, t); glitch(ctx, t, k, 17); rgbSplit(ctx, k, '#ff2010'); }
  vhs(ctx, t);
  if (!CLEAN) { if (t > SP.V1[0] - .45) { drawPanel(ctx, Math.max(t, 1), {}); drawTag(ctx, t); } argusTag(ctx, t, SP.A2[0] - .05); argusTag(ctx, t, SP.A4[0] - .1); if (t < VHS0 || t > VHS1) drawSubs(ctx, t); adPlate(ctx, t); fictionLabel(ctx, t); warTimer(ctx, ts); }
  grain(ctx, t, .06); vignette(ctx, .42 + .15 * WAR(t));
  finalCard(ctx, t); if (!CLEAN && t < T.card) watermark(ctx, t);
  const fo = Math.max(1 - sstep(0, .12, t), sstep(TL.duration - 1.2, TL.duration - .05, t)); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>✎↓×Ø♪♫')));
  await loadImages(); buildTextures();
  while (!window.W3READY) await new Promise(r => setTimeout(r, 30));
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
