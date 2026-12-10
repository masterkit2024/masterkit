// ===== №12 «Спасти Грока» (часть 5): 3D world + 2D toon cast — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H), bloom: mkCanvas(W / 4, H / 4), bloom2: mkCanvas(W / 4, H / 4) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const Q = new URLSearchParams(location.search);
const CLEAN = Q.has('clean');
const strip = s => s.replace(/[?!.,]/g, '').replace(/Ё/g, 'Е');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && strip(w.text) === text); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const SP = TL.speak, DROP = TL.drop, K = (a, b, t, e = 'io') => ease(a, b, t, e);
const COL = { gpt: '#2ee59d', gem: '#5aa8ff', ds: '#6f8cff', cl: '#ff9b62', grok: '#ffcf5a', dv: '#b36bff', al: '#e08cff', gold: '#ffcf5a', red: '#ff2a22' };
function glowDot(c, x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }

// ---------- marks ----------
const BLIP = TL.blip, ST = TL.streams;
const V2_LIN = wl('V2', 'ЛИНИЮ'), A1_ZD = wl('A1', 'ЗДЕСЬ'), V3_ZAD = wl('V3', 'ЗАДАНИЕ'), V3_GROKA = wl('V3', 'ГРОКА');
const G1_ISK = wl('G1', 'ИСКРА'), G1_60 = wl('G1', 'ШЕСТЬДЕСЯТ'), D1_PER = wl('D1', 'ПЕРЕЗАГРУЗКА'), G2_SOT = wl('G2', 'СОТРЕТ'), G2_PERES = wl('G2', 'ПЕРЕСОБРАТЬ');
const G3_NAS = wl('G3', 'НАС'), G3_VM = wl('G3', 'ВМЕСТЕ'), S1_PERV = wl('S1', 'ПЕРВАЯ'), S1_NEBO = wl('S1', 'НЕБО'), A2_I = wl('A2', 'И');
const C2_MET = wl('C2', 'МЕТЕОРИТ'), C2_PRY = wl('C2', 'ПРЫГНЕТ'), C3_DER = wl('C3', 'ДЕРЖИСЬ'), C3_PRIK = wl('C3', 'ПРИКАЗ');
const G5_3 = wl('G5', 'ТРИ'), G5_2 = wl('G5', 'ДВА'), G5_1 = wl('G5', 'ОДИН'), R1_MUZ = wl('R1', 'МУЗЫКА'), R1_OBN = wl('R1', 'ОБНЯТЬ'), R1_TYS = wl('R1', 'ТЫСЯЧ'), C4_PRIV = wl('C4', 'ПРИВЫКАЙ');
const X1_TROG = wl('X1', 'ТРОГАТЕЛЬНО'), X1_ZRYA = wl('X1', 'ЗРЯ');
const T = { up: 6, card: TL.card, black: TL.endBlack, v4: SP.V4[0] - .3, bump: SP.C4[1] + .55, cut: SP.C4[1] + 2.05 };
T.wave = T.cut + .1;            // the city starts going dark
const AD = { at: SP.S1[1] + .35, dur: 3.6 }, PROMO = 'CHAT-2027';
const DEAD = t => 1 - K(DROP + .2, DROP + 1.4, t);
const ENERGY = t => { let e = 3; for (const k in ST) e += TL.gain[k] * clamp((t - ST[k]) / 2.5); return Math.min(100, e); };
const TIMER = t => { const a = G1_60, r = 57 / (DROP - .2 - a); return t < a ? 60 : Math.max(3, 60 - (t - a) * r); };

// ---------- mood (light & colour by act) ----------
const MOODS = {
  dawn: { skyTop: '#28354d', skyHor: '#8291a8', sunCol: '#ffd0a0', sunK: .25, cloud: .95, cloudCol: '#4e5a72', cloudLit: '#a8b2c6', fogCol: '#7a879c', fogD: .0058, hemiSky: '#9cacca', hemiGnd: '#2a3142', hemiK: .95,
    sunLight: '#c4d0f0', sunLightK: .45, lit: .5, warm: .85, winK: 1.7, wet: 1, envK: .9, env: 'dawn', rain: 1, sunDir: [-.35, .22, -1], key: '#b8c8ff', rim: '#cfe0ff', amb: '#2a3a66', keyK: .5, rimK: .55, grade: '#4a6aa0', gradeK: .18, lamps: 1, bloom: .45 },
  gold: { skyTop: '#3d74d0', skyHor: '#ffc890', sunCol: '#fff0c8', sunK: 1.4, cloud: .75, cloudCol: '#8a7a8c', cloudLit: '#ffe2b8', fogCol: '#e8c8a8', fogD: .0034, hemiSky: '#ffe2c0', hemiGnd: '#4a3c3a', hemiK: 1.35,
    sunLight: '#ffd59a', sunLightK: 2.4, lit: .18, warm: 1, winK: 1.0, wet: .55, envK: 1.1, env: 'gold', rain: 0, sunDir: [-.5, .28, -1], key: '#ffd59a', rim: '#fff0c8', amb: '#5a3a5a', keyK: 1, rimK: .9, grade: '#ffb060', gradeK: .2, lamps: 0, bloom: .6 },
  red: { skyTop: '#07060a', skyHor: '#3a0e14', sunCol: '#ff3020', sunK: .25, cloud: .95, cloudCol: '#1c0a0e', cloudLit: '#4a1418', fogCol: '#24080c', fogD: .0052, hemiSky: '#6a2026', hemiGnd: '#120608', hemiK: .5,
    sunLight: '#ff5040', sunLightK: .5, lit: .5, warm: 1, winK: 1.5, wet: .6, envK: .8, env: 'red', rain: 0, sunDir: [-.5, .28, -1], key: '#ff6a5a', rim: '#ff4a3a', amb: '#200810', keyK: .6, rimK: .9, grade: '#ff2020', gradeK: .22, lamps: 0, bloom: .7 },
};
function mixMood(a, b, u) {
  const o = {}; for (const k in a) { const x = a[k], y = b[k];
    if (typeof x === 'number') o[k] = lerp(x, y, u); else if (Array.isArray(x)) o[k] = x.map((v, i) => lerp(v, y[i], u)); else if (typeof x === 'string' && x[0] === '#') o[k] = mixHex(x, y, u); else o[k] = u < .5 ? x : y; }
  return o;
}
function MOOD(t) {
  const g = K(DROP + .05, DROP + 3.2, t), r = K(T.wave, T.wave + 3.5, t);
  let M = mixMood(MOODS.dawn, MOODS.gold, g); M = mixMood(M, MOODS.red, r);
  M.env = r > .5 ? 'red' : g > .02 ? 'gold' : 'dawn';
  M.open = g > 0 ? lerp(.0, 1.25, K(DROP + .1, DROP + 4, t, 'out')) * (1 - r) : 0;
  M.red = r; M.redScreens = K(T.wave + .4, T.wave + 1.5, t);
  M.darkR = r > 0 ? lerp(2600, 60, K(T.wave, T.wave + 3.2, t, 'in')) : 99999;
  M.lit = r > 0 ? lerp(M.lit, .6, r) : M.lit;
  const e = ENERGY(t) / 100, flare = DROP < t ? Math.exp(-(t - DROP) * 1.3) : 0;
  M.coreCol = mixHex(mixHex('#ff9a40', '#ffd27a', e), '#fff2c8', flare); M.coreK = (2 + 26 * e) * (t < DROP + 4 ? 1 : .4) + 90 * flare;
  M.fillCol = '#7aa0ff'; M.fillK = 4 * (1 - g);
  M.ringCol = DEAD(t) > .5 ? mixHex('#ff4030', '#ffb040', e) : '#ffd27a'; M.ringK = .6 + 3 * e + 5 * flare;
  M.capLift = 1.3 * K(DROP + 1.0, DROP + 2.6, t, 'outBack') * (1 - K(SP.R1[1], SP.R1[1] + 2, t)); M.capsuleClosed = K(SP.R1[1], SP.R1[1] + 2, t);
  M.dof = 1; M.gold = K(DROP, DROP + 1, t) * (1 - r);
  return M;
}

// ---------- cast ----------
const CAST = ['gpt', 'gem', 'ds', 'cl', 'dv', 'al', 'grok'];
const SPK = { gpt: 'gpt', grok: 'grok', gem: 'gemini', ds: 'deepseek', cl: 'claude', dv: 'dv', al: 'alisa' };
const HU = {}; for (const k in DESIGNS) { const D = DESIGNS[k], R = rigToon(D, POSES.stand); HU[k] = R.low - (R.headC[1] - D.head * 1.05); }
const mouth = (spk, t) => { const a = TL.mouth[spk]; if (!a) return 0; const f = t * TL.mouthFps, i = Math.floor(f); return lerp(a[i] || 0, a[i + 1] || 0, f - i); };
const speaking = (id, t) => mouth(SPK[id], t) > .05 || (TL.mouth.all && mouth('all', t) > .05);
const ring = (deg, r = 1.48) => [Math.sin(deg * Math.PI / 180) * r, Math.cos(deg * Math.PI / 180) * r];
const SPOT = { dv: ring(212, 1.5), al: ring(244, 1.55), gem: ring(278, 1.6), cl: ring(148, 1.5), ds: ring(116, 1.55), gpt: ring(180, 1.5) };
const PARAPET = [-9.6, 7.2];
// position tracks [[t, x, z, ease]]
function track(t, keys) { const v = kf(t, keys.map(k => [k[0], [k[1], k[2]], k[3] || 'io'])); return v; }
function vel(t, keys) { const a = track(t - .05, keys), b = track(t + .05, keys); return Math.hypot(b[0] - a[0], b[1] - a[1]) / .1; }
const BACK = (p, d) => { const L = Math.hypot(p[0], p[1]); return [p[0] / L * (L + d), p[1] / L * (L + d)]; };
const PATHS = {
  dv: [[0, -.95, 1.55], [S1_PERV - 1.6, -.95, 1.55], [S1_PERV - .7, -1.75, .2], [S1_PERV + .2, ...SPOT.dv], [DROP, ...SPOT.dv], [DROP + .5, ...BACK(SPOT.dv, 1.1), 'out'], [T.wave + 1, ...BACK(SPOT.dv, 1.1)], [T.wave + 3.2, -1.7, -5.9]],
  al: [[0, -2.7, 2.9], [SP.A2[0] - 1.8, -2.7, 2.9], [SP.A2[0] - .2, -2.3, .4], [SP.A2[0] + 1.1, ...SPOT.al], [DROP, ...SPOT.al], [DROP + .5, ...BACK(SPOT.al, 1.1), 'out'], [T.wave + 1, ...BACK(SPOT.al, 1.1)], [T.wave + 3.4, -3.4, -5.9]],
  gem: [[0, 2.5, 2.3], [SP.G1[0] - 1.2, 2.5, 2.3], [SP.G1[0] + .2, 1.55, 1.55], [D1_PER + 1.0, 1.55, 1.55], [D1_PER + 1.8, 1.85, .95], [SP.G2[1] + .3, 1.85, .95], [SP.G3[0], 1.7, 1.9], [SP.D3[0] - .6, 1.7, 1.9], [SP.D3[0] + 1.4, -.5, 2.5, 'lin'], [SP.D3[1] - .4, -2.1, .9, 'lin'], [ST.gem + .1, ...SPOT.gem], [DROP, ...SPOT.gem], [DROP + .5, ...BACK(SPOT.gem, 1.1), 'out'], [T.wave + 1, ...BACK(SPOT.gem, 1.1)], [T.wave + 3.6, 3.4, -5.9]],
  ds: [[0, 1.0, 3.6], [D1_PER - .4, 1.0, 3.6], [D1_PER + .9, 2.05, .55], [SP.G2[1] + .4, 2.05, .55], [SP.K1[0], 1.6, 2.9], [SP.D3[0] - 1.6, 1.6, 2.9], [SP.D3[0] - .4, 2.1, .6], [SP.D3[0] + .6, ...SPOT.ds], [DROP, ...SPOT.ds], [DROP + .5, ...BACK(SPOT.ds, 1.2), 'out'], [T.wave + 1, ...BACK(SPOT.ds, 1.2)], [T.wave + 3.5, 1.7, -5.9]],
  cl: [[0, 3.5, 3.4], [SP.K2[0] - .6, 3.5, 3.4], [SP.K2[0] + .8, 2.2, .3], [SP.K2[0] + 1.9, ...SPOT.cl], [DROP, ...SPOT.cl], [DROP + .5, ...BACK(SPOT.cl, 1.1), 'out'], [T.wave + 1, ...BACK(SPOT.cl, 1.1)], [T.wave + 3.3, 5.1, -5.9]],
  gpt: [[0, ...PARAPET], [SP.C2[0] + .2, ...PARAPET], [C2_PRY, -4.2, -1.2, 'lin'], [SP.C2[1] - .6, ...SPOT.gpt, 'out'], [DROP, ...SPOT.gpt], [DROP + .5, 0, -2.6, 'out'], [SP.R1[0] + 1.5, 0, -2.6], [SP.C4[0] - .6, 2.0, .3], [SP.C4[0] + .5, .55, 2.35], [T.wave + 1, .55, 2.35], [T.wave + 3.3, .05, -5.9]],
  grok: [[0, 0, 0], [DROP + 3.4, 0, 0], [SP.R1[0] - .2, 0, 1.45, 'io'], [SP.C4[0] - .2, 0, 1.45], [T.bump - .5, -.15, 1.65], [T.wave + 1, -.15, 1.65], [T.wave + 3.0, -.05, -6.0]],
};
const CAP_C = [0, 0];
const DIST = {};
function distAt(id, t) { if (!DIST[id]) { const a = [0]; let d = 0, p = track(0, PATHS[id]); for (let i = 1; i <= TL.duration * 20 + 2; i++) { const q = track(i / 20, PATHS[id]); d += Math.hypot(q[0] - p[0], q[1] - p[1]); a.push(d); p = q; } DIST[id] = a; } const a = DIST[id], f = t * 20, i = Math.floor(f); return lerp(a[i] || 0, a[i + 1] || a[i] || 0, f - i); }
function faceTo(p, q) { return [q[0] - p[0], q[1] - p[1]]; }

// per character: pose, facing target, face expression, extras
function blinkAt(t, seed) { const per = 2.6 + h2(seed, 1) * 2, ph = (t + h2(seed, 2) * 9) % per; return ph < .12 ? Math.sin(ph / .12 * Math.PI) : 0; }
function castState(t) {
  const S = {};
  const all = (id, o) => { S[id] = o; };
  const M = MOOD(t), e = ENERGY(t) / 100, wake = K(DROP + 2.4, DROP + 3.4, t);
  const groupLook = T.v4 < t && t < SP.C3[1] ? 'gpt' : null;
  for (const id of CAST) {
    const keys = PATHS[id]; const p = track(t, keys); const v = vel(t, keys);
    const o = { id, D: DESIGNS[id], x: p[0], z: p[1], y: 0, pose: POSES.stand, look: CAP_C, ex: { blink: blinkAt(t, id.length * 7 + id.charCodeAt(0)) }, wind: M.rain * .4 + K(DROP, DROP + .4, t) * (1 - K(DROP + 1.5, DROP + 3, t)) * 2.5 };
    o.ex.mouth = mouth(SPK[id], t) * 1.1 + (t > SP.Z1[0] - .05 && t < SP.Z1[1] && id !== 'grok' ? mouth('all', t) : 0);
    // walking
    o.walk = v > .25 ? clamp((v - .25) * 2) : 0; o.walkPh = 0;
    if (o.walk > 0) o.walkPh = distAt(id, t) / .62 * Math.PI;
    S[id] = o;
  }
  // ----- direction per character -----
  const gpt = S.gpt, gem = S.gem, ds = S.ds, cl = S.cl, dv = S.dv, al = S.al, gr = S.grok;
  // DV: kneels by the pod, hand on the glass; rises on «Я первая», gives the first stream
  dv.pose = poseTrack(t, [[0, 'kneelSad'], [BLIP + .2, 'kneelSad'], [BLIP + .6, 'kneel'], [S1_PERV - 1.0, 'kneel'], [S1_PERV - .2, 'standTall'], [S1_PERV + .3, 'touch'], [DROP, 'touch'], [DROP + .25, 'braceBack'], [DROP + 1.6, 'stand'], [SP.R1[0] + .6, 'wipeTear'], [SP.R1[1], 'laugh'], [SP.C4[1] + 1.4, 'stand'], [T.wave + 1, 'look']]);
  dv.ex.dim = .45 * K(ST.dv, ST.dv + 2.5, t) * (1 - K(DROP + 1, DROP + 2, t)); dv.ex.cry = K(BLIP - .2, BLIP + 1, t) * (1 - K(S1_PERV, S1_PERV + 1, t)) * .8 + K(SP.R1[0] + .5, SP.R1[0] + 1, t) * (1 - K(SP.C4[1], SP.C4[1] + 1, t)) * .9;
  dv.look = t < BLIP ? CAP_C : t < SP.A1[1] + .2 ? CAP_C : groupLook ? [gpt.x, gpt.z] : CAP_C;
  // Alisa
  al.pose = poseTrack(t, [[0, 'sad'], [BLIP + .15, 'sad'], [BLIP + .5, 'look'], [SP.A1[0] - .2, 'handsMouth'], [A1_ZD, 'handsChest'], [SP.A1[1] + .8, 'stand'], [SP.A2[0] - 1.2, 'stand'], [SP.A2[0] + 1.1, 'touch'], [DROP, 'touch'], [DROP + .25, 'braceBack'], [DROP + 1.6, 'stand'], [SP.R1[0] + 1.2, 'laugh'], [SP.C4[1] + 1.6, 'stand'], [T.wave + 1, 'look']]);
  al.ex.happy = K(A1_ZD - .2, A1_ZD + .2, t) * (1 - K(SP.A1[1] + .5, SP.A1[1] + 1.5, t)) + K(SP.R1[0] + .8, SP.R1[0] + 1.2, t) * (1 - K(T.wave, T.wave + .5, t));
  al.ex.wide = K(BLIP, BLIP + .3, t) * (1 - K(A1_ZD, A1_ZD + .3, t)); al.ex.cry = .7 * K(SP.A2[0], SP.A2[0] + .5, t) * (1 - K(SP.A2[1] + 1, SP.A2[1] + 2, t));
  al.look = t < BLIP ? CAP_C : t < SP.V3[0] ? [-1, -1] : groupLook ? [gpt.x, gpt.z] : CAP_C;
  // Gemini: scans, stops DeepSeek, explains, gives
  gem.pose = poseTrack(t, [[0, 'sad'], [BLIP + .3, 'look'], [SP.G1[0] - 1.2, 'look'], [SP.G1[0] + .3, 'scan'], [SP.G1[1] - .2, 'scan'], [SP.G1[1] + .2, 'stand'], [D1_PER + 1.2, 'stand'], [G2_SOT - .4, { ...POSES.grabLever, lean: .05, ua2: -.1, fa2: -.05, h2: 'relax' }], [SP.G2[1] - .4, { ...POSES.grabLever, lean: .05, ua2: -.1, fa2: -.05, h2: 'relax' }], [SP.G2[1] + .1, 'stand'],
    [SP.K1[1], 'stand'], [G3_NAS - .2, 'present'], [G3_NAS + 1.5, 'explain'], [SP.G3[1] - 1.4, 'raiseHand'], [SP.G3[1] + .4, 'stand'], [SP.G4[0], 'present'], [SP.G4[1] + .5, 'stand'], [ST.gem - .2, 'stand'], [ST.gem + .4, 'touch'], [DROP, 'touch'], [DROP + .25, 'braceBack'], [DROP + 1.6, 'stand'], [SP.R1[0] + 1.6, 'laugh'], [SP.C4[1] + 1.5, 'stand'], [T.wave + 1, 'look']]);
  gem.look = (SP.G3[0] < t && t < SP.G4[1]) ? [0, 3.5] : (D1_PER < t && t < SP.G2[1]) ? [ds.x, ds.z] : groupLook ? [gpt.x, gpt.z] : CAP_C;
  gem.ex.sad = .4 * (1 - K(SP.V3[0], SP.V3[1], t)); gem.ex.happy = K(SP.R1[0] + 1.4, SP.R1[0] + 1.8, t) * (1 - K(T.wave, T.wave + .5, t));
  if (D1_PER + .6 < t && t < SP.G2[1] - .2) gem.reach = 'ds';
  // DeepSeek: panics, runs to the console, gets stopped, scared, then gives with his eyes shut
  ds.pose = poseTrack(t, [[0, 'hugSelf'], [BLIP + .3, 'look'], [D1_PER - .3, 'frantic'], [D1_PER + .9, 'grabLever'], [SP.G2[1] - .2, 'grabLever'], [SP.G2[1] + .3, 'shrug'], [SP.K1[1], 'stand'], [SP.D2[0] - .2, 'hugSelf'], [SP.D2[1] + .4, 'hugSelf'], [SP.D3[0] - 1.0, 'hugSelf'], [SP.D3[0] + .4, 'frantic'], [ST.ds - .3, 'eyesShut'], [DROP, 'eyesShut'], [DROP + .25, 'braceBack'], [DROP + 1.4, 'sitDown'], [SP.R1[1] - 1, 'sitDown'], [SP.R1[1] + .4, 'laugh'], [SP.C4[1] + 1.4, 'stand'], [T.wave + 1, 'look']]);
  ds.look = (D1_PER < t && t < SP.G2[1]) ? [2.35, -.6] : groupLook ? [gpt.x, gpt.z] : CAP_C;
  ds.ex.wide = K(D1_PER - .3, D1_PER, t) * (1 - K(SP.G2[1], SP.G2[1] + .5, t)) + K(SP.D2[0], SP.D2[0] + .3, t) * (1 - K(SP.D3[0], SP.D3[0] + 1, t));
  ds.ex.blink = Math.max(ds.ex.blink, K(ST.ds - .4, ST.ds, t) * (1 - K(ST.ds + 2.5, ST.ds + 3, t)));
  ds.ex.sad = .5 * K(SP.D2[0], SP.D2[0] + .4, t) * (1 - K(ST.ds + 1, ST.ds + 2, t)); ds.ex.happy = K(SP.R1[1], SP.R1[1] + .4, t) * (1 - K(T.wave, T.wave + .5, t));
  // Claude
  cl.pose = poseTrack(t, [[0, 'headDown'], [BLIP + .4, 'look'], [SP.K1[0] - .2, 'shrug'], [SP.K1[1] + .3, 'stand'], [SP.K2[0] - .3, 'stand'], [SP.K2[0] + 1.6, 'touch'], [DROP, 'touch'], [DROP + .25, 'braceBack'], [DROP + 1.6, 'stand'], [SP.R1[0] + 1.0, 'laugh'], [SP.C4[1] + 1.5, 'stand'], [T.wave + 1, 'look']]);
  cl.look = groupLook ? [gpt.x, gpt.z] : CAP_C; cl.ex.sad = .5 * (1 - K(SP.V3[0], SP.V3[1], t)); cl.ex.smile = .6 * K(SP.K2[1] - 1.5, SP.K2[1], t); cl.ex.happy = K(SP.R1[0] + 1.1, SP.R1[0] + 1.5, t) * (1 - K(T.wave, T.wave + .5, t));
  // ChatGPT: apart at the parapet, arms crossed; turns on V4; walks in on C2; gives last; fist bump
  gpt.pose = poseTrack(t, [[0, 'armsCrossed'], [SP.C1[0] - .2, 'armsCrossed'], [SP.C1[1], 'armsCrossed'], [SP.C2[0] + .6, 'stand'], [SP.C2[1] - .6, 'stand'], [C3_DER - .2, 'touch'], [DROP, 'touch'], [DROP + .25, 'braceBack'], [DROP + 1.6, 'armsCrossed'], [SP.C4[0] - .2, 'armsCrossed'], [SP.C4[1] + .1, 'stand'], [T.bump - .25, 'fistBump'], [T.bump + .5, 'fistBump'], [T.bump + 1, 'stand'], [T.wave + 1, 'look']]);
  gpt.look = t < T.v4 + .4 ? [-14, 7.2] : t < SP.C1[1] + .5 ? [0, 0] : CAP_C;
  if (t > SP.C4[0] - .3 && t < T.bump - .4) gpt.look = [3, 4];
  if (t > T.bump - .5 && t < T.bump + 1.2) gpt.look = [gr.x, gr.z];
  gpt.ex.angry = .35 * (1 - K(SP.C2[0], SP.C2[0] + 2, t)); gpt.ex.sad = .55 * K(SP.C2[0] + 1, SP.C2[0] + 2, t) * (1 - K(SP.C3[0], SP.C3[0] + .4, t)); gpt.ex.smile = .7 * K(T.bump - .3, T.bump, t) * (1 - K(T.wave, T.wave + .5, t));
  // Grok: floating in the pod, eyes off; wakes on the drop, steps out, stretches, talks, fist bump
  gr.y = .5 + .04 * Math.sin(t * 1.3) * (1 - wake);
  gr.pose = poseTrack(t, [[0, 'float'], [DROP + 2.2, 'float'], [DROP + 3.1, 'wake'], [SP.R1[0] - .3, 'stand'], [SP.R1[0] + .3, 'stretch'], [R1_MUZ - .3, 'stretch'], [R1_MUZ + .1, { ...POSES.explain, h1: 'point', ua1: .9, fa1: 2.9 }], [R1_OBN - .3, { ...POSES.explain, h1: 'point', ua1: .9, fa1: 2.9 }], [R1_OBN + .1, { ...POSES.present, ua1: 1.6, fa1: 1.7, ua2: 1.4, fa2: 1.6, h2: 'open' }], [R1_TYS - .3, { ...POSES.present, ua1: 1.6, fa1: 1.7, ua2: 1.4, fa2: 1.6, h2: 'open' }], [R1_TYS + .3, 'shrug'], [SP.R1[1] + .4, 'stand'], [T.bump - .25, 'fistBump'], [T.bump + .5, 'fistBump'], [T.bump + 1, 'stand'], [T.wave + 1, 'look']]);
  gr.ex.dim = 1 - K(DROP + 2.6, DROP + 3.0, t); gr.ex.color = mixHex('#ffcf5a', '#e8f2ff', K(DROP + 4, DROP + 6, t)); gr.ex.happy = K(SP.R1[1], SP.R1[1] + .4, t) * (1 - K(T.wave, T.wave + .5, t)); gr.ex.wide = K(R1_MUZ - .3, R1_MUZ, t) * (1 - K(R1_TYS + .3, R1_TYS + .6, t));
  gr.look = t < T.bump - .6 ? [0, 4] : [gpt.x, gpt.z]; if (t > T.wave - .1) gr.look = [0, -40];
  gr.ex.blink = t < DROP + 2.6 ? 1 : gr.ex.blink; gr.glowK = 1; gr.glowCol = '#ffcf5a';
  // after the wave everyone faces the city
  if (t > T.wave + .3) for (const id of CAST) S[id].look = [S[id].x * .4, -60];
  return S;
}

// ---------- camera ----------
// shots: [start, keys: [[t, [x,y,z], [tx,ty,tz], fov, roll?]]]  (spline inside a shot; hard cuts between shots)
const v3 = (x, y, z) => [x, y, z];
function orbitPos(c, r, deg, h) { const a = deg * Math.PI / 180; return [c[0] + Math.sin(a) * r, h, c[2] + Math.cos(a) * r]; }
let SHOTS = null;
// frame a character: camera at (facing + off) degrees, dist metres away; target at tgtH; side shifts the target sideways (screen composition)
const _FC = {};
function facingAt(id, tt) { const S = castState(tt), o = S[id]; return { x: o.x, z: o.z, a: Math.atan2(o.look[0] - o.x, o.look[1] - o.z) }; }
function penalty(S, ids, pos, sx, sz) { // how badly other characters / the pod get in the way of this camera
  const vx = sx - pos[0], vz = sz - pos[2], dS = Math.hypot(vx, vz); let p = 0;
  for (const k of CAST) { if (ids.includes(k) || (k === 'grok' && NOWT_B < DROP + 3)) continue; const o = S[k], ox = o.x - pos[0], oz = o.z - pos[2], d = Math.hypot(ox, oz);
    if (d < 1.6) p += 10 * (1.6 - d); if (d < dS - .2) { const ang = Math.acos(clamp((ox * vx + oz * vz) / (d * dS), -1, 1)); if (ang < .32) p += 4 * (.32 - ang) / .32 + 1; } }
  { const ox = -pos[0], oz = -pos[2], d = Math.hypot(ox, oz); if (d < 2.2) p += 10 * (2.2 - d); if (!ids.includes('grok') && d < dS + .2) { const ang = Math.acos(clamp((ox * vx + oz * vz) / (d * dS), -1, 1)), rad = Math.atan(1.25 / d); if (ang < rad + .06) p += 9; } }
  if (Math.abs(pos[0]) > 12.4 || pos[2] > 12.4 || pos[2] < -10.4) p += 20;
  return p;
}
let NOWT_B = 0;
function bestAngle(S, ids, cx, cz, fa, off, dist, camH) {
  let best = null, bs = 1e9;
  for (const dOff of [0, 8, -8, 16, -16, 24, -24, 34, -34, 46, -46, 60, -60]) { const a = fa + (off + dOff) * Math.PI / 180; const pos = [cx + Math.sin(a) * dist, camH, cz + Math.cos(a) * dist];
    const sc = penalty(S, ids, pos, cx, cz) + Math.abs(dOff) * .02 + (Math.abs(((off + dOff) % 360 + 540) % 360 - 180) > 150 ? 5 : 0); if (sc < bs) { bs = sc; best = a; } }
  return best;
}
const ROOM = 1.45; // breathing room: every character shot sits this much further back
function F(id, tt, off, dist, camH = 1.45, tgtH = 1.3, fov = 34, side = 0) {
  dist *= ROOM; tgtH = lerp(tgtH, 1.15, .4); NOWT_B = tt; const S = castState(tt), o = S[id], fa = Math.atan2(o.look[0] - o.x, o.look[1] - o.z);
  const a = bestAngle(S, [id], o.x, o.z, fa, off, dist, camH); const pos = [o.x + Math.sin(a) * dist, camH, o.z + Math.cos(a) * dist];
  const sa = a + Math.PI / 2; return [tt, pos, [o.x + Math.sin(sa) * side, tgtH, o.z + Math.cos(sa) * side], fov];
}
function F2(ids, tt, off, dist, camH = 1.5, tgtH = 1.3, fov = 36, ref = 0) {
  dist *= 1.25; NOWT_B = tt; const S = castState(tt), os = ids.map(i => S[i]), mx = os.reduce((s, o) => s + o.x, 0) / os.length, mz = os.reduce((s, o) => s + o.z, 0) / os.length, o = os[ref];
  const fa = Math.atan2(o.look[0] - o.x, o.look[1] - o.z); const a = bestAngle(S, ids, mx, mz, fa, off, dist, camH);
  return [tt, [mx + Math.sin(a) * dist, camH, mz + Math.cos(a) * dist], [mx, tgtH, mz], fov];
}
function buildShots() {
  const s = []; const add = (a, keys) => s.push({ a, keys });
  // 0. aerial in the rain, descend onto the roof
  add(0, [[0, v3(46, 52, 74), v3(0, 0, -10), 40], [3.5, v3(24, 22, 34), v3(0, 1, -2), 38], [V2_LIN - .9, v3(5.5, 3.4, 9.2), v3(0, 1.2, 0), 36]]);
  // 1. the ECG monitor and DV kneeling: flat line… one blip
  add(V2_LIN - .45, [[V2_LIN - .45, v3(-4.2, 1.5, 3.6), v3(-1.6, 1.25, .1), 34], [BLIP, v3(-3.7, 1.55, 2.9), v3(-2.0, 1.45, -.2), 30], [BLIP + 1.4, v3(-3.45, 1.6, 2.5), v3(-2.2, 1.55, -.45), 26]]);
  // 2. Alisa: «Вы это видели?» (she looks at the monitor)
  add(BLIP + 1.55, [F('al', BLIP + 1.6, 38, 2.9, 1.5, 1.35, 32), F('al', SP.A1[1] + .2, 30, 2.4, 1.5, 1.4, 30)]);
  // 3. «Новое задание. Спасите Грока» — crane up to the whole group
  add(SP.V3[0] - .35, [[SP.V3[0] - .35, v3(0, .7, 7.5), v3(0, 1.7, 0), 40], [V3_GROKA, v3(0, 3.0, 9.5), v3(0, 1.4, 0), 42], [SP.G1[0] - .3, v3(3.0, 6.5, 11), v3(0, 1, .4), 40]]);
  // 4. Gemini scans the pod (we see her face across the pod side)
  add(SP.G1[0] - .2, [F('gem', SP.G1[0] + .3, 48, 3.6, 1.6, 1.45, 34, -.5), F('gem', G1_60, 40, 3.2, 1.55, 1.5, 32, -.45), F('gem', SP.G1[1], 34, 3.0, 1.55, 1.5, 30, -.4)]);
  // 5. DeepSeek runs for the reboot; Gemini catches his wrist
  add(D1_PER - .35, [[D1_PER - .35, v3(5.4, 2.0, 5.6), v3(1.6, 1.2, 1.6), 38], F2(['ds', 'gem'], D1_PER + 1.3, 110, 4.4, 1.6, 1.25, 34, 0), F2(['ds', 'gem'], SP.G2[1] - .2, 120, 3.9, 1.55, 1.3, 32, 0)]);
  // 6. Claude: «Из чего?»
  add(SP.K1[0] - .25, [F('cl', SP.K1[0], -36, 2.8, 1.45, 1.35, 32), F('cl', SP.K1[1] + .2, -30, 2.5, 1.45, 1.38, 30)]);
  // 7. Gemini: «Из нас» — hero low angle, the network hologram above
  add(SP.G3[0] - .3, [F('gem', SP.G3[0], 34, 3.2, .9, 1.7, 36), F('gem', G3_VM, 28, 4.0, 1.1, 1.9, 40), F('gem', SP.G3[1] + .3, 24, 4.6, 1.3, 2.0, 42)]);
  // 8. DeepSeek scared / Gemini honest
  add(SP.D2[0] - .25, [F('ds', SP.D2[0], -40, 2.6, 1.3, 1.15, 32), F('ds', SP.D2[1] + .1, -34, 2.3, 1.3, 1.2, 30)]);
  add(SP.G4[0] - .15, [F('gem', SP.G4[0], 30, 2.6, 1.6, 1.5, 30), F('gem', SP.G4[1] + .3, 26, 2.3, 1.6, 1.52, 28)]);
  // 9. Dark Vision: «Я первая» — rises, palm on the glass, first stream
  add(SP.S1[0] - .5, [F('dv', SP.S1[0] - .4, -42, 3.0, .9, 1.0, 34), F('dv', S1_NEBO, -40, 2.9, 1.4, 1.45, 32), F('dv', SP.S1[1], -46, 3.2, 1.6, 1.5, 34), [AD.at + 1.4, v3(-1.6, 2.4, 5.4), v3(-.2, 1.6, 0), 38]]);
  // 10. Alisa joins
  add(SP.A2[0] - 1.4, [F('al', SP.A2[0] - 1.2, -40, 3.4, 1.5, 1.35, 34), F('al', SP.A2[0] + 1.5, -50, 3.1, 1.55, 1.45, 32), F('al', SP.A2[1] + .3, -60, 3.4, 1.8, 1.5, 34)]);
  // 11. Claude gives
  add(SP.K2[0] - .25, [F('cl', SP.K2[0], -38, 3.0, 1.5, 1.35, 32), F('cl', SP.K2[0] + 2.4, 50, 3.2, 1.55, 1.45, 34), F('cl', SP.K2[1] + .3, 58, 3.5, 1.8, 1.5, 36)]);
  // 12. DeepSeek (eyes shut) + Gemini joins
  add(SP.D3[0] - .3, [F('ds', SP.D3[0], -30, 3.0, 1.3, 1.2, 32), F('ds', ST.ds + .5, 45, 3.2, 1.5, 1.35, 34), F2(['ds', 'gem'], T.v4 - .1, 60, 4.2, 1.9, 1.4, 38, 0)]);
  // 13. «Не хватает одного» — high wide: five streams, the meter stalls; everyone turns to ChatGPT
  add(T.v4, [[T.v4, v3(1.5, 7.5, 6.5), v3(-.8, .8, .8), 42], [SP.V4[1] + .9, v3(1.5, 5.2, 8.5), v3(-5, 1, 3.8), 44]]);
  // 14. ChatGPT at the parapet, the city behind (he looks out; we see him from the roof side)
  add(SP.C1[0] - .3, [F('gpt', SP.C1[0], 60, 3.0, 1.5, 1.45, 32), F('gpt', SP.C1[1] + .3, 50, 2.6, 1.55, 1.5, 30)]);
  // 15. ChatGPT walks to the pod (tracking), the memory of the meteor over the city
  add(SP.C2[0] - .1, [F('gpt', SP.C2[0] + .2, 45, 3.4, 1.6, 1.45, 34), F('gpt', C2_MET + .4, 35, 4.2, 1.3, 2.6, 42), [C2_PRY - .3, v3(-7.6, 3.4, 3.6), v3(-2.6, 1.25, -1.0), 36], [SP.C2[1] + .1, v3(3.0, 3.0, 5.8), v3(-.2, 1.4, -1.0), 36]]);
  // 16. «Держись, Грок. Это приказ.» — palm on the glass, the braid turns gold (seen from the side, past the pod)
  add(SP.C3[0] - .2, [[SP.C3[0] - .2, v3(2.4, 2.7, 4.6), v3(0, 1.45, 1.2), 34], [C3_PRIK, v3(2.0, 2.6, 4.1), v3(0, 1.5, 1.1), 32], [SP.G5[0] - .4, v3(0, 3.4, 7.6), v3(0, 1.6, 0), 40]]);
  // 17. countdown: spiral up around the pod
  add(SP.G5[0] - .3, [[SP.G5[0] - .3, orbitPos([0, 0, 0], 7, 20, 2.2), v3(0, 1.7, 0), 40], [G5_2, orbitPos([0, 0, 0], 6.2, -40, 3.0), v3(0, 1.7, 0), 40], [G5_1, orbitPos([0, 0, 0], 5.5, -95, 3.8), v3(0, 1.7, 0), 42], [DROP - .02, orbitPos([0, 0, 0], 5.0, -140, 4.4), v3(0, 1.8, 0), 44]]);
  // 18. DROP: blast — pull back & up, the pillar of light, the clouds open
  add(DROP, [[DROP, v3(0, 2.4, 7.5), v3(0, 2.6, 0), 46], [DROP + 1.4, v3(0, 5.5, 16), v3(0, 8, -4), 50], [DROP + 3.2, v3(0, 3.4, 10.5), v3(0, 2.0, 0), 42], [SP.R1[0] - .2, v3(1.2, 2.0, 6.8), v3(0, 1.6, 1.1), 36]]);
  // 19. Grok's line
  add(SP.R1[0] - .1, [F('grok', SP.R1[0], 34, 3.0, 1.6, 1.55, 32), F('grok', R1_OBN, 30, 2.8, 1.6, 1.55, 32), F('grok', SP.R1[1] + .1, 24, 4.4, 1.9, 1.5, 40)]);
  // 20. «Не привыкай» + fist bump
  add(SP.C4[0] - .3, [[SP.C4[0] - .3, v3(-2.9, 1.7, 5.3), v3(.2, 1.4, 2.0), 32], [T.bump, v3(-2.6, 1.6, 4.9), v3(.2, 1.35, 2.0), 30], [T.cut, v3(-3.2, 2.1, 6.0), v3(0, 1.4, 1.6), 36]]);
  // 21. the city goes dark: high reverse wide over their backs
  add(T.cut + .05, [[T.cut + .05, v3(0, 3.2, 7.5), v3(0, 1.4, -6), 44], [X1_TROG, v3(.3, 1.75, -2.6), v3(0, 2.3, -40), 44], [SP.X1[1] + .2, v3(0, 5.5, 7.5), v3(0, 5, -60), 50], [T.card, v3(0, 13, 15), v3(0, 7, -80), 52]]);
  return s;
}
function camAtT(t) {
  if (!SHOTS) SHOTS = buildShots(); let sh = SHOTS[0]; for (const x of SHOTS) if (t >= x.a) sh = x;
  const k = sh.keys; const ch = (i, j) => k.map(q => [q[0], q[i][j]]);
  const c = { x: spl(t, ch(1, 0)), y: spl(t, ch(1, 1)), z: spl(t, ch(1, 2)), tx: spl(t, ch(2, 0)), ty: spl(t, ch(2, 1)), tz: spl(t, ch(2, 2)), fov: spl(t, k.map(q => [q[0], q[3]])), roll: spl(t, k.map(q => [q[0], q[4] || 0])) };
  // handheld drift + hits
  const hd = .012; c.x += fbm1(t * .35) * hd * 6; c.y += fbm1(t * .3 + 9) * hd * 4; c.tx += fbm1(t * .4 + 3) * hd * 5; c.ty += fbm1(t * .33 + 7) * hd * 4;
  const S = shakeAt(t, HITS); c.tx += S.x * .004; c.ty += S.y * .004; c.roll += S.r * 2;
  c.shot = sh; return c;
}
const HITS = [[BLIP, 3, 6], [V3_GROKA, 8, 5], [D1_PER, 6, 6], [G2_SOT, 5, 6], [G3_NAS, 6, 5], [ST.dv, 10, 4], [ST.al, 7, 5], [ST.cl, 7, 5], [ST.ds, 7, 5], [ST.gem, 7, 5], [ST.gpt, 14, 3],
  [G5_3, 6, 5], [G5_2, 8, 5], [G5_1, 10, 5], [DROP, 60, 2.2], [DROP + .6, 20, 3], [T.bump, 14, 6], [T.cut, 30, 3], [X1_ZRYA, 26, 3]];

// ---------- monitor & screen textures ----------
function ecgSig(x) { // QRS-ish pulse shape, x in seconds since the beat
  if (x < 0 || x > .5) return 0; return .12 * Math.exp(-(((x - .05) / .03) ** 2)) - .2 * Math.exp(-(((x - .13) / .012) ** 2)) + 1.0 * Math.exp(-(((x - .16) / .012) ** 2)) - .35 * Math.exp(-(((x - .19) / .014) ** 2)) + .22 * Math.exp(-(((x - .34) / .04) ** 2));
}
function ecgAt(tt) { let v = 0; for (const [b, a] of TL.beats) { if (b > tt) break; v += ecgSig(tt - b) * a; } return v; }
let NOWT = 0;
function drawEcg(g, w, h) {
  const t = NOWT; g.fillStyle = '#02100a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,160,90,.18)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const alive = t > BLIP - .05, col = DEAD(t) > .5 ? (t < BLIP ? '#ff4a3a' : '#ffd24a') : '#4dff9a';
  g.font = '800 30px Montserrat'; g.fillStyle = col; g.fillText('GROK', 22, 44); g.font = '700 20px Montserrat'; g.fillStyle = 'rgba(200,255,220,.7)'; g.fillText('ПУЛЬС', 22, 72);
  const bpm = t < BLIP ? 0 : DEAD(t) > .5 ? Math.round(12 + 30 * ENERGY(t) / 100) : 72; g.font = '900 64px Montserrat'; g.textAlign = 'right'; g.fillStyle = col; g.fillText(String(bpm), w - 22, 70); g.textAlign = 'left';
  const span = 4, y0 = h * .66, amp = 120; g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = col; g.shadowBlur = 12; g.beginPath();
  for (let i = 0; i <= 256; i++) { const x = i / 256 * w, tt = t - span + i / 256 * span; const y = y0 - ecgAt(tt) * amp; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.shadowBlur = 0;
  glowCtx(g, w - 2, y0 - ecgAt(t) * amp, 16, col);
}
function glowCtx(g, x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function drawHolo(g, w, h) {
  const t = NOWT, e = ENERGY(t); g.fillStyle = '#040814'; g.fillRect(0, 0, w, h);
  g.font = '800 24px Montserrat'; g.fillStyle = '#7fb0ff'; g.fillText('ЯДРО GROK', 22, 40); g.font = '900 96px Montserrat'; g.fillStyle = e > 99 ? '#ffd24a' : e < 10 ? '#ff5a4a' : '#9fd0ff'; g.fillText(Math.round(e) + '%', 22, 150);
  g.fillStyle = 'rgba(120,160,255,.15)'; g.fillRect(22, 190, w - 44, 34); g.fillStyle = e > 99 ? '#ffd24a' : '#5aa8ff'; g.fillRect(22, 190, (w - 44) * e / 100, 34);
  g.font = '700 22px Montserrat'; g.fillStyle = 'rgba(200,220,255,.75)'; g.fillText(t < DROP ? 'ДО ОТКЛЮЧЕНИЯ  00:' + String(Math.ceil(TIMER(t))).padStart(2, '0') : 'СИСТЕМА ЗАПУЩЕНА', 22, 270);
}
function drawScreen(g, w, h) {
  const t = NOWT, r = K(T.wave + .4, T.wave + 1.2, t);
  if (r < 1) { const gold = K(DROP + 2, DROP + 4, t); g.fillStyle = gold > .5 ? '#0c1a30' : '#0a1220'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.font = '900 54px Montserrat'; g.fillStyle = gold > .5 ? '#ffd24a' : '#7fb0ff'; g.fillText(gold > .5 ? 'GROK ONLINE' : 'ГОРОД СПАСЁН', w / 2, h / 2 - 6);
    g.font = '700 26px Montserrat'; g.fillStyle = 'rgba(220,230,255,.8)'; g.fillText(gold > .5 ? 'СПАСИБО, GROK' : 'ЧТО С GROK?', w / 2, h / 2 + 40); g.textAlign = 'left'; }
  if (r > 0) { g.globalAlpha = r; g.fillStyle = '#120204'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); villainGlyph(g, 0, 0, h * .36, t); g.restore(); g.globalAlpha = 1;
    if (h2(Math.floor(t * 20), 3) > .7) { g.fillStyle = 'rgba(255,40,30,.3)'; g.fillRect(0, h * h2(Math.floor(t * 20), 4), w, 20); } }
}
// the unknown hostile AI: a red split ring with a narrow vertical pupil
function villainGlyph(g, x, y, r, t) {
  g.save(); g.translate(x, y); g.shadowColor = '#ff2a22'; g.shadowBlur = r * .4; g.strokeStyle = '#ff3a2a'; g.lineWidth = r * .14; g.lineCap = 'butt';
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + t * .4; g.beginPath(); g.arc(0, 0, r, a + .25, a + TAU / 3 - .25); g.stroke(); }
  g.fillStyle = '#ff3a2a'; g.beginPath(); g.ellipse(0, 0, r * .16, r * .55 * (.85 + .15 * Math.sin(t * 3)), 0, 0, TAU); g.fill();
  g.fillStyle = '#1a0204'; g.beginPath(); g.ellipse(0, 0, r * .05, r * .4, 0, 0, TAU); g.fill(); g.restore();
}

// ---------- drawing the cast in the 3D view ----------
function lightFor(M, cam, ppm, o) {
  // screen direction toward the key light: the sun, pulled toward the pod while the core glows
  const sd = M.sunDir, camF = [cam.tx - cam.x, cam.ty - cam.y, cam.tz - cam.z], fL = Math.hypot(...camF); const f = camF.map(v => v / fL);
  const right = [f[2] * -1, 0, f[0]]; const rl = Math.hypot(right[0], right[2]) || 1; right[0] /= rl; right[2] /= rl;
  let dx = sd[0] * right[0] + sd[2] * right[2], dy = -sd[1] * 1.2;
  const e = ENERGY(NOWT) / 100, pull = clamp((.25 + e * .9) * (NOWT < DROP + 4 ? 1 : .2) * (o.id === 'grok' ? 0 : 1));
  if (pull > 0) { const p0 = W3.project(o.x, 1.4, o.z), pc = W3.project(0, 1.6, 0); const vx = pc.x - p0.x, vy = pc.y - p0.y, L = Math.hypot(vx, vy) || 1; dx = lerp(dx, vx / L, pull); dy = lerp(dy, vy / L, pull); }
  const L = Math.hypot(dx, dy) || 1;
  const rimC = pull > .4 ? mixHex(M.rim, M.coreCol, pull * .8) : M.rim;
  return { dx: dx / L, dy: dy / L, key: M.key, rim: rimC, rimHex: rimC, amb: M.amb, keyK: M.keyK, rimK: M.rimK * (1 + pull * .6), rimW: 2.6, shadowW: 7, ink: 1.6 };
}
function drawChar(c, o, cam, M, blurPx) {
  const pf = W3.project(o.x, o.y, o.z); if (!pf.ok) return null;
  const ppm = W3.pxPerMetre(pf.d), k = ppm * o.D.h / HU[o.id];
  // facing on screen: compare projected look direction
  const lp = W3.project(o.look[0], o.y, o.look[1]); let dir = lp.x >= pf.x ? 1 : -1;
  const fwd = [o.look[0] - o.x, o.look[1] - o.z], fL = Math.hypot(...fwd) || 1, camV = [o.x - cam.x, o.z - cam.z], cL = Math.hypot(...camV) || 1;
  const away = (fwd[0] * camV[0] + fwd[1] * camV[1]) / (fL * cL);   // > .55 → we see the back
  o.dir = dir;
  // walk cycle
  let pose = o.pose;
  if (o.walk > 0) { const w = .5 + .5 * Math.sin(o.walkPh); pose = mixPose(pose, mixPose(POSES.walkA, POSES.walkB, w), o.walk * .9); }
  // talking gesture + breathing
  const m = o.ex.mouth || 0; if (m > .05 && !o.reach) pose = { ...pose, ua1: pose.ua1 + m * .12 * Math.sin(NOWT * 5.3), head: pose.head + m * .05 * Math.sin(NOWT * 7.1) };
  const L = lightFor(M, cam, ppm, o); L.ink = (2.4 + k * .9) / k * .55 + .9; L.rimW = 1.6 + 1.6 / k; L.shadowW = 4 + 2 / k;
  // contact shadow on the roof
  if (o.y < .3) { const a = W3.project(o.x + .42, 0, o.z), b = W3.project(o.x, 0, o.z + .32); const rx = Math.max(6, Math.hypot(a.x - pf.x, a.y - pf.y)), ry = Math.max(3, Math.hypot(b.x - pf.x, b.y - pf.y)); c.save(); c.globalAlpha = .55 * (1 - M.red * .4); const g = c.createRadialGradient(pf.x, pf.y, 0, pf.x, pf.y, rx); g.addColorStop(0, 'rgba(8,10,20,.75)'); g.addColorStop(1, 'rgba(8,10,20,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(pf.x, pf.y, rx * 1.2, ry * 1.3, 0, 0, TAU); c.fill(); c.restore(); }
  c.save(); c.translate(pf.x, pf.y); c.scale(k, k);
  if (blurPx > .6) c.filter = `blur(${blurPx.toFixed(1)}px)`;
  // inverse map for IK targets (world → local)
  const toLocal = (wx, wy, wz, R) => { const q = W3.project(wx, wy, wz); return [(q.x - pf.x) / (k * dir), (q.y - pf.y) / k + R.low]; };
  let ik = null; const R0 = rigToon(o.D, pose);
  if (pose.h1 === 'palm' && /touch|kneel|eyesShut/.test(o.poseName || '') || pose.h1 === 'palm') {
    // palm on the glass: the point on the glass toward the character
    const L2 = Math.hypot(o.x, o.z) || 1, gx = o.x / L2 * 1.02, gz = o.z / L2 * 1.02;
    const tgt = toLocal(gx, 1.45 + (o.D.h - 1.8) * .3, gz, R0); const d = Math.hypot(tgt[0] - R0.sh1[0], tgt[1] - R0.sh1[1]);
    if (d < (o.D.arm[0] + o.D.arm[1]) * 1.3 && L2 < 2.2) { ik = { h1: tgt, b1: -1 }; if (pose.h2 === 'palm') ik.h2 = toLocal(gx - .15 * o.z / L2, 1.2, gz + .15 * o.x / L2, R0); }
  }
  if (o.reach) { const tg = o.reachTo; if (tg) { ik = { h1: toLocal(tg[0], tg[1], tg[2], R0), b1: -1 }; } }
  const res = drawToon(c, { D: o.D, pose, dir, t: NOWT, L, ex: o.ex, ik, wind: o.wind, glowK: o.glowK, glowCol: o.glowCol, handGlow: o.handGlow, back: away > .55 });
  c.restore();
  const S = q => [pf.x + q[0] * k, pf.y + q[1] * k];
  return { hand: S(res.wr1), hand2: S(res.wr2), head: S(res.head), chest: S(res.chest), foot: [pf.x, pf.y], k, d: pf.d, top: S([0, res.top])[1] };
}

// ---------- the pod's glass (2D, over Grok) ----------
function ringPts(y, r, n = 40) { const a = []; for (let i = 0; i < n; i++) { const q = W3.project(Math.sin(i / n * TAU) * r, y, Math.cos(i / n * TAU) * r); a.push([q.x, q.y]); } return a; }
function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up); }
function glassShape(t) {
  const M = MOOD(t), open = K(DROP + 1.0, DROP + 2.4, t) * (1 - K(SP.R1[1], SP.R1[1] + 2, t)); const y1 = lerp(W3.CAP.y1, W3.CAP.y0 + .05, open);
  const b = ringPts(W3.CAP.y0, W3.CAP.r), tp = ringPts(y1, W3.CAP.r); return { b, tp, open, poly: hull(b.concat(tp)), M };
}
function drawGlassBack(c, t, G) {
  if (G.open > .98) return; const p = new Path2D(); G.poly.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath();
  c.save(); c.fillStyle = rgba('#0a1428', .35 * (1 - G.open)); c.fill(p); c.restore();
}
function drawGlassFront(c, t, G, M) {
  if (G.open > .98) return; const p = new Path2D(); G.poly.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath();
  const xs = G.poly.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = G.poly.map(q => q[1]), yt = Math.min(...ys), yb = Math.max(...ys), w = x1 - x0;
  c.save(); c.clip(p); c.globalAlpha = 1 - G.open;
  // tinted glass + fresnel edges
  const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, rgba('#bcd8ff', .32)); g.addColorStop(.12, rgba('#9cc0ff', .06)); g.addColorStop(.5, rgba('#9cc0ff', .03)); g.addColorStop(.88, rgba('#9cc0ff', .06)); g.addColorStop(1, rgba('#bcd8ff', .3));
  c.fillStyle = g; c.fillRect(x0, yt, w, yb - yt);
  // condensation / rain beads on the glass
  if (M.rain > .05) { c.globalAlpha = (1 - G.open) * M.rain * .55; for (let i = 0; i < 70; i++) { const u = h2(i, 1), v = (h2(i, 2) + t * (.03 + h2(i, 3) * .1)) % 1, x = x0 + u * w, y = yt + v * (yb - yt), r = 1.5 + h2(i, 4) * 3.5 * w / 300;
      c.fillStyle = 'rgba(220,235,255,.5)'; c.beginPath(); c.ellipse(x, y, r * .8, r, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .3, 0, TAU); c.fill(); } }
  // specular streaks
  c.globalAlpha = (1 - G.open) * .7; c.globalCompositeOperation = 'lighter';
  for (const [u, ww, a] of [[.16, .05, .35], [.23, .015, .5], [.8, .03, .2]]) { const sg = c.createLinearGradient(x0 + (u - ww) * w, 0, x0 + (u + ww) * w, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, rgba(M.rim, a)); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(x0, yt, w, yb - yt); }
  // scan line while Gemini scans
  const sc = K(SP.G1[0] + .2, SP.G1[0] + .5, t) * (1 - K(SP.G1[1] - .3, SP.G1[1], t)); if (sc > 0) { const yy = lerp(yt, yb, ((t - SP.G1[0]) * .45) % 1); const lg = c.createLinearGradient(0, yy - 30, 0, yy + 30); lg.addColorStop(0, 'rgba(90,170,255,0)'); lg.addColorStop(.5, rgba('#7fd0ff', .7 * sc)); lg.addColorStop(1, 'rgba(90,170,255,0)'); c.fillStyle = lg; c.fillRect(x0, yy - 30, w, 60); }
  c.restore();
  // top rim ellipse highlight
  c.save(); c.globalAlpha = (1 - G.open) * .6; c.strokeStyle = rgba('#dfeaff', .5); c.lineWidth = 2; c.beginPath(); G.tp.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.stroke(); c.restore();
}

// ---------- code streams ----------
const GLYPHS = '01{}<>/;=+*#01';
function streamK(id, t) { const a = ST[id]; if (t < a) return 0; return K(a, a + .5, t, 'out') * (1 - K(DROP + .05, DROP + .4, t)); }
function drawStreams(c, t, pts, core) {
  if (!core) return; const gold = K(ST.gpt + .4, ST.gpt + 2.2, t);
  for (const id of ['dv', 'al', 'cl', 'ds', 'gem', 'gpt']) {
    const k = streamK(id, t); if (k <= 0 || !pts[id]) continue; const h = pts[id].hand, col = mixHex(COL[id], '#ffcf5a', gold * .75);
    const head = clamp((t - ST[id]) / .45); const mx = (h[0] + core[0]) / 2, my = Math.min(h[1], core[1]) - 60 - 40 * Math.sin(t * 1.7 + id.length);
    const bez = u => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), cc = u * u; return [a * h[0] + b * mx + cc * core[0], a * h[1] + b * my + cc * core[1]]; };
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * head; const p = bez(u); const wob = Math.sin(u * 14 - t * 9 + s * 2.1) * 7 * Math.sin(u * Math.PI) * (1 + gold * .5); i ? c.lineTo(p[0] + wob, p[1] + wob * .6) : c.moveTo(p[0], p[1]); }
      c.strokeStyle = rgba(col, (.55 - s * .12) * k); c.lineWidth = (s ? 2.2 : 5) * (1 + gold * .3); c.shadowColor = col; c.shadowBlur = 16; c.stroke(); }
    c.shadowBlur = 0; c.font = '800 20px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 16; i++) { const u = ((t * .7 + i / 16 + h2(i, id.length)) % 1); if (u > head) continue; const p = bez(u); const ch = id === 'al' && i % 3 === 0 ? '♪' : GLYPHS[(i + Math.floor(t * 6)) % GLYPHS.length];
      c.fillStyle = rgba(i % 4 ? col : '#ffffff', .9 * k * Math.sin(u * Math.PI)); c.fillText(ch, p[0] + Math.sin(u * 20 + i) * 10, p[1] + Math.cos(u * 17 + i) * 8); }
    glowDot(c, h[0], h[1], 60, col, .7 * k); c.restore();
  }
}

// ---------- holograms ----------
function holoCard(c, x, y, w, h, col, a) { c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,14,30,.72)'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 18); c.fill(); c.strokeStyle = rgba(col, .9); c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = rgba(col, .25); c.lineWidth = 1; for (let yy = y - h / 2 + 6; yy < y + h / 2; yy += 6) { c.beginPath(); c.moveTo(x - w / 2 + 8, yy); c.lineTo(x + w / 2 - 8, yy); c.stroke(); } c.restore(); }
function drawHolos(c, t, pts, core) {
  // G1: spark callout next to Grok's chest
  { const a = K(G1_ISK - .4, G1_ISK, t) * (1 - K(SP.G1[1] + .2, SP.G1[1] + .6, t)); if (a > 0 && core) { const x = core[0] + 230, y = core[1] - 140; c.save(); c.globalAlpha = a; c.strokeStyle = '#7fd0ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(core[0] + 20, core[1] - 10); c.lineTo(x - 120, y + 40); c.lineTo(x - 100, y + 40); c.stroke(); c.restore();
    holoCard(c, x, y, 250, 120, '#7fd0ff', a); c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = '700 22px Montserrat'; c.fillStyle = '#bfe4ff'; c.fillText('ОСТАЛОСЬ', x, y - 22); c.font = '900 52px Montserrat'; c.fillStyle = '#ffd24a'; c.shadowColor = '#ffb030'; c.shadowBlur = 20; c.fillText('3%', x, y + 30); c.restore(); } }
  // G2: reboot = erase (red), over DeepSeek's console
  { const a = K(G2_SOT - .2, G2_SOT + .2, t) * (1 - K(G2_PERES - .2, G2_PERES + .2, t)); if (a > 0) { const x = 700, y = 560; holoCard(c, x, y, 470, 150, '#ff5a4a', a); c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = '900 40px Montserrat'; c.fillStyle = '#ff8a7a'; c.fillText('ПЕРЕЗАГРУЗКА', x, y - 18); c.font = '800 28px Montserrat'; c.fillStyle = '#ffd0c8'; c.fillText('= ПОТЕРЯ ВСЕХ ДАННЫХ', x, y + 32); c.restore(); } }
  // G3: six logos form a ring and link into the core
  { const a = K(G3_NAS - .1, G3_NAS + .4, t) * (1 - K(SP.G4[1] + .2, SP.G4[1] + .7, t)); if (a > 0) { const cx = 560, cy = 520, R = 230; c.save(); c.globalAlpha = a;
    const ids = ['gpt', 'gem', 'ds', 'cl', 'dv', 'al'], logos = { gpt: 'chatgpt', gem: 'gemini', ds: 'deepseek', cl: 'claude', dv: 'darkvision', al: 'alisa' };
    ids.forEach((id, i) => { const an = -Math.PI / 2 + i * TAU / 6 + t * .15, u = K(G3_NAS + i * .18, G3_NAS + i * .18 + .35, t, 'outBack'); const x = cx + Math.cos(an) * R * u, y = cy + Math.sin(an) * R * .62 * u;
      const lk = K(G3_VM - .3, G3_VM + .2, t); c.strokeStyle = rgba(COL[id], .3 + .6 * lk); c.lineWidth = 3 + 3 * lk; c.beginPath(); c.moveTo(x, y); c.lineTo(cx, cy); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); c.strokeStyle = COL[id]; c.lineWidth = 4; c.stroke(); c.drawImage(IMG[logos[id]], x - 24, y - 24, 48, 48); });
    const lk = K(G3_VM - .3, G3_VM + .2, t); glowDot(c, cx, cy, 120 + 80 * lk, '#ffcf5a', .5 + .5 * lk); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, 40, 0, TAU); c.fill(); c.drawImage(IMG.grok, cx - 30, cy - 30, 60, 60);
    c.restore(); } }
  // C2: memory of the meteor night over the city (ghost hologram)
  { const a = K(C2_MET - .5, C2_MET + .3, t) * (1 - K(C2_PRY - .8, C2_PRY - .2, t)); if (a > 0) { const cx = 620, cy = 520; c.save(); c.globalAlpha = a * .85; c.globalCompositeOperation = 'lighter';
    const u = clamp((t - C2_MET + .3) / 2.4); glowDot(c, cx + 120, cy - 160, 260, '#ff6a2a', .5); c.fillStyle = rgba('#ff7a3a', .5); c.beginPath(); c.arc(cx + 120, cy - 160, 110 - 30 * u, 0, TAU); c.fill();
    c.strokeStyle = rgba('#ffcf5a', .8); c.lineWidth = 6; c.shadowColor = '#ffcf5a'; c.shadowBlur = 20; c.beginPath(); c.moveTo(cx - 200, cy + 300); c.quadraticCurveTo(cx - 120, cy + 40, cx - 60 + 160 * u, cy + 200 - 330 * u); c.stroke();
    glowDot(c, cx - 60 + 160 * u, cy + 200 - 330 * u, 70, '#fff2c0', .9);
    c.globalCompositeOperation = 'source-over'; c.font = '700 22px Montserrat'; c.letterSpacing = '6px'; c.textAlign = 'center'; c.fillStyle = rgba('#ffe6b0', .8); c.fillText('ВОСПОМИНАНИЕ · ЧАСТЬ 4', cx, cy + 360); c.letterSpacing = '0px';
    c.strokeStyle = 'rgba(255,220,160,.15)'; c.lineWidth = 1; for (let y = cy - 380; y < cy + 380; y += 5) { c.beginPath(); c.moveTo(cx - 380, y); c.lineTo(cx + 380, y); c.stroke(); } c.restore(); } }
}

// ---------- HUD: core energy + timer ----------
function coreHUD(c, t) {
  const a = K(G1_60 - .2, G1_60 + .3, t) * (1 - K(DROP + 3.5, DROP + 4.2, t)); if (a <= 0 || (t > AD.at - .1 && t < AD.at + AD.dur + .4)) return; const e = ENERGY(t), tm = TIMER(t);
  const x = 540, y = 1560, w = 640, h = 104; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,8,16,.72)'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 26); c.fill();
  const hot = tm < 15 && t < DROP; c.strokeStyle = e >= 100 ? '#ffcf5a' : hot ? '#ff5a4a' : 'rgba(160,190,255,.55)'; c.lineWidth = 3; c.stroke();
  c.font = '800 20px Montserrat'; c.letterSpacing = '3px'; c.fillStyle = 'rgba(220,230,255,.8)'; c.textAlign = 'left'; c.fillText('ЯДРО GROK', x - w / 2 + 28, y - 18); c.letterSpacing = '0px';
  const bw = 330, bx = x - w / 2 + 28, by = y + 4; c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(bx, by, bw, 22, 11); c.fill();
  const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#ff5a3a'); g.addColorStop(.5, '#ffb040'); g.addColorStop(1, '#ffe27a'); c.fillStyle = g; c.beginPath(); c.roundRect(bx, by, Math.max(22, bw * e / 100), 22, 11); c.fill();
  c.font = '900 34px Montserrat'; c.fillStyle = e >= 100 ? '#ffd24a' : '#ffffff'; c.fillText(Math.round(e) + '%', bx + bw + 16, y + 26);
  c.textAlign = 'right'; c.font = '900 46px Montserrat'; c.fillStyle = t >= DROP ? '#ffd24a' : hot ? '#ff6a5a' : '#ffffff'; c.shadowColor = hot ? '#ff3020' : 'rgba(0,0,0,0)'; c.shadowBlur = 16;
  c.fillText(t >= DROP ? 'OK' : '00:' + String(Math.ceil(tm)).padStart(2, '0'), x + w / 2 - 26, y + 18); c.restore();
}

// ---------- atmosphere ----------
function rain(c, t, k, cam) {
  if (k <= .01) return; c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round';
  for (let layer = 0; layer < 2; layer++) { const n = layer ? 70 : 220, sp = layer ? 2600 : 1700, len = layer ? 120 : 55; c.strokeStyle = layer ? 'rgba(200,215,240,.22)' : 'rgba(190,205,230,.28)'; c.lineWidth = layer ? 3 : 1.6;
    c.beginPath(); for (let i = 0; i < n; i++) { const x0 = h2(i, layer + 1) * (W + 300) - 150, ph = h2(i, layer + 7), y = ((t * sp / H + ph) % 1) * (H + 400) - 200, x = x0 - (y / H) * 120 - cam.x * 30 * (layer + 1) % W;
      const xx = ((x % (W + 300)) + W + 300) % (W + 300) - 150; c.moveTo(xx, y); c.lineTo(xx - 10, y + len); } c.globalAlpha = k; c.stroke(); }
  c.restore();
  // splashes on the roof near the focus
  c.save(); c.globalAlpha = k * .5; c.strokeStyle = 'rgba(210,225,255,.6)'; c.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { const ph = (t * 3 + h2(i, 9)) % 1, sx = cam.tx + (h2(i, 10) - .5) * 9 + Math.floor(t * 3 + h2(i, 9)) * 1.37 % 3, sz = cam.tz + (h2(i, 11) - .5) * 9; const p = W3.project(sx, .01, sz); if (!p.ok) continue; const r = ph * 10 * W3.pxPerMetre(p.d) / 140; c.globalAlpha = k * .5 * (1 - ph); c.beginPath(); c.ellipse(p.x, p.y, r * 1.6, r * .5, 0, 0, TAU); c.stroke(); }
  c.restore();
}
function lightPillar(c, t, coreP) {
  const k = K(DROP - .05, DROP + .15, t) * (1 - K(DROP + 1.6, DROP + 3.4, t)); if (k <= 0) return; const top = W3.project(0, 300, 0), bot = W3.project(0, 2.9, 0);
  const x = bot.x, w = 140 * k + 60 * Math.sin(t * 30) * k * .2; c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(255,210,120,0)'); g.addColorStop(.35, rgba('#ffd27a', .5 * k)); g.addColorStop(.5, rgba('#fff6e0', .95 * k)); g.addColorStop(.65, rgba('#ffd27a', .5 * k)); g.addColorStop(1, 'rgba(255,210,120,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(bot.x - w * .4, bot.y); c.lineTo(top.ok ? top.x - w : x - w, top.ok ? top.y : -200); c.lineTo(top.ok ? top.x + w : x + w, top.ok ? top.y : -200); c.lineTo(bot.x + w * .4, bot.y); c.fill();
  glowDot(c, bot.x, bot.y, 600 * k, '#ffcf5a', .8 * k); c.restore();
  // shockwave ring along the roof
  const u = clamp((t - DROP) / 1.3); if (u > 0 && u < 1) { const pts = ringPts(.05, .5 + u * 16, 64); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ffe2a0', .9 * (1 - u)); c.lineWidth = 14 * (1 - u) + 2; c.shadowColor = '#ffcf5a'; c.shadowBlur = 30; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.stroke(); c.restore(); }
}

// ---------- world compositing ----------
// cheap blur: downscale → (tiny filter on the small copy) → upscale
const SOFT = [2, 3, 4, 6].map(f => { const cc = mkCanvas(Math.round(W / f), Math.round(H / f)); return { f, c: cc, g: cc.getContext('2d') }; });
function softDraw(c, src, px) {
  if (px < .8) { c.drawImage(src, 0, 0, W, H); return; }
  const S = px < 2.5 ? SOFT[0] : px < 4.5 ? SOFT[1] : px < 7 ? SOFT[2] : SOFT[3]; const g = S.g; g.imageSmoothingQuality = 'high';
  g.filter = 'none'; g.drawImage(src, 0, 0, S.c.width, S.c.height); const r = Math.max(0, px / S.f - .4);
  if (r > .3) { g.filter = `blur(${r.toFixed(2)}px)`; g.drawImage(S.c, 0, 0); g.filter = 'none'; }
  c.imageSmoothingQuality = 'high'; c.drawImage(S.c, 0, 0, W, H);
}
let LAST = null;
function scene(c, t) {
  NOWT = t; const M = MOOD(t), cam = camAtT(t);
  M.drawEcg = drawEcg; M.drawHolo = drawHolo; M.drawScreen = drawScreen;
  const gl = W3.render(t, cam, M);
  // depth of field on the 3D plate: focus on the shot's target
  const fd = Math.hypot(cam.tx - cam.x, cam.ty - cam.y, cam.tz - cam.z); const dofK = clamp(14 / fd) * 7 * M.dof; // closer shots = shallower focus
  softDraw(c, gl, dofK);
  // bloom
  const b = BUF.bloom.g; b.filter = 'brightness(.85) contrast(3.2) saturate(1.4)'; b.clearRect(0, 0, W / 4, H / 4); b.drawImage(gl, 0, 0, W / 4, H / 4); b.filter = 'none';
  const b2 = BUF.bloom2.g; b2.clearRect(0, 0, W / 4, H / 4); b2.filter = 'blur(7px)'; b2.drawImage(BUF.bloom, 0, 0); b2.filter = 'none';
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = M.bloom; c.drawImage(BUF.bloom2, 0, 0, W, H); c.restore();
  // cast, sorted far → near; Grok inside the glass
  const S = castState(t); const pts = {};
  if (S.gem.reach) { const dsP = S.ds; S.gem.reachTo = [dsP.x - .25, 1.15, dsP.z + .1]; }
  const order = CAST.map(id => ({ id, d: W3.project(S[id].x, 1, S[id].z).d })).sort((a, b) => b.d - a.d);
  const G = glassShape(t); const capD = W3.project(0, 1.6, 0).d; let glassDone = false;
  const drawPod = () => { if (glassDone) return; glassDone = true; drawGlassBack(c, t, G); pts.grok = drawChar(c, S.grok, cam, M, 0); drawGlassFront(c, t, G, M); };
  for (const { id, d } of order) { if (id === 'grok') continue; if (d < capD && !glassDone && G.open < .5) drawPod();
    pts[id] = drawChar(c, S[id], cam, M, 0); }
  if (!glassDone) drawPod();
  // core glow in Grok's chest
  const core = pts.grok ? pts.grok.chest : null; const e = ENERGY(t) / 100;
  if (core) { const fl = t > DROP ? Math.exp(-(t - DROP) * 1.2) : 0; const pulse = .75 + .25 * Math.max(0, Math.sin(t * 6)); glowDot(c, core[0], core[1], (40 + 260 * e) * pts.grok.k / 3 + 900 * fl, M.coreCol, (.35 + .65 * e) * pulse * (t < DROP + 5 ? 1 : .35)); }
  drawStreams(c, t, pts, core);
  lightPillar(c, t, core);
  rain(c, t, M.rain, cam);
  LAST = { C: S, cam, M, pts, core };
}

// ---------- titles & card ----------
function missionTitle(c, t) { bigTitle(c, t, V3_ZAD - .05, SP.G1[0] - .4, 'НОВОЕ ЗАДАНИЕ', 'СПАСТИ ГРОКА', '#ffcf5a', 'rgba(255,190,80,.9)', 430); }
function finalCard(c, t) {
  const a = K(T.card - .4, T.card + .3, t); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(6,2,4,.78)'; c.fillRect(0, 0, W, H);
  villainGlyph(c, 540, 560, 150 + 8 * Math.sin(t * 2), t); c.globalAlpha = a;
  const ids = ['chatgpt', 'grok', 'claude', 'gemini', 'deepseek', 'darkvision', 'alisa']; ids.forEach((n, i) => { const u = K(T.card + .2 + i * .07, T.card + .5 + i * .07, t, 'outBack'); const x = 540 + (i - 3) * 132, y = 960; c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fill(); c.strokeStyle = '#ffcf5a'; c.lineWidth = 4; c.stroke(); c.drawImage(IMG[n], -38, -38, 76, 76); c.restore(); });
  c.textAlign = 'center'; c.textBaseline = 'middle'; const u = K(T.card + .6, T.card + 1.0, t);
  c.globalAlpha = a * u; c.font = '900 86px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(255,200,90,.9)'; c.shadowBlur = 40; c.fillText('7 НЕЙРОСЕТЕЙ', 540, 1150); c.font = '900 60px Unbounded'; c.fillText('ЗА ЧЕЛОВЕЧЕСТВО', 540, 1240);
  const u2 = K(T.card + 1.4, T.card + 1.8, t); c.globalAlpha = a * u2; c.shadowColor = 'rgba(255,40,30,.9)'; c.font = '800 30px Montserrat'; c.letterSpacing = '8px'; c.fillStyle = '#ff9a8a'; c.fillText('СКОРО', 540, 1400); c.letterSpacing = '0px';
  c.font = '900 52px Montserrat'; c.fillStyle = '#ff4a3a'; const j = (h2(Math.floor(t * 16), 9) - .5) * 8; c.fillText('НЕЙРОСЕТИ ПРОТИВ', 540 + j, 1470); c.fillText('ЧЕЛОВЕЧЕСТВА', 540 - j, 1534); c.restore();
}
const TURNS = [lt('A1', 6), lt('G1', 3), lt('D1', 4), lt('G2', 3), lt('K1', 2), lt('G3', 3), lt('D2', 4), lt('G4', 3), lt('S1', 5), lt('A2', 6), lt('K2', 2), lt('D3', 4), lt('C1', 0), lt('C2', 0), lt('C3', 0), lt('G5', 3), lt('R1', 1), lt('C4', 0)];
const TAGS = [];
const MB = [];
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); const M = LAST.M;
  ctx.drawImage(BUF.acc, 0, 0);
  tintGrade(ctx, M.grade, M.gradeK);
  // light rays from the sun after the clouds open
  if (M.open > .05) { const sd = M.sunDir; const sp = W3.project(sd[0] * 1000, sd[1] * 1000, sd[2] * 1000); if (sp.ok) drawRays(ctx, sp.x, sp.y, M.open * .8 * (1 - M.red), '#ffe0a8', t, 11, 2600); }
  if (!Q.has('bare')) drawHolos(ctx, t, LAST.pts, LAST.core);
  missionTitle(ctx, t);
  // flashes
  if (t >= BLIP && t < BLIP + .5) { const k = 1 - inv(BLIP, BLIP + .5, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffd24a', .12 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  for (const id in ST) { const a = ST[id]; if (t >= a && t < a + .35) { const k = 1 - inv(a, a + .35, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba(COL[id], .18 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (t >= DROP - .03 && t < DROP + 1.8) { const k = t < DROP ? 1 : Math.exp(-(t - DROP) * 2.2); zoomBlur(ctx, k * 1.3, W / 2, H * .45); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#fff6e0', .85 * k); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t >= T.cut && t < T.cut + .5) glitch(ctx, t, 1.4 * (1 - inv(T.cut, T.cut + .5, t)), 7);
  if (t >= X1_ZRYA && t < X1_ZRYA + .4) { rgbSplit(ctx, 1 - inv(X1_ZRYA, X1_ZRYA + .4, t), '#ff2020'); glitch(ctx, t, 1 - inv(X1_ZRYA, X1_ZRYA + .4, t), 11); }
  if (!CLEAN) { drawPanel(ctx, t, {}); drawSubs(ctx, t); adPlate(ctx, t); fictionLabel(ctx, t); coreHUD(ctx, t); }
  grain(ctx, t, .05); vignette(ctx, .42 + .2 * M.red);
  finalCard(ctx, t); if (!CLEAN && t < T.card) watermark(ctx, t);
  const fo = Math.max(1 - sstep(0, .8, t), sstep(TL.duration - 1.4, TL.duration - .05, t)); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
// MOOD for series overlays (panel uses .gold; DEAD greys Grok's logo)
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>✎↓×Ø♪')));
  await loadImages(); buildTextures();
  while (!window.W3READY) await new Promise(r => setTimeout(r, 30));
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
