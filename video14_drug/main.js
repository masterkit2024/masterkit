// ===== №14 «Друг» (часть 7): ruined floor, 5 years of war; the friend was Argus all along =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H), bloom: mkCanvas(W / 4, H / 4), bloom2: mkCanvas(W / 4, H / 4) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const Q = new URLSearchParams(location.search), CLEAN = Q.has('clean');
const strip = s => s.replace(/[?!.,…]/g, '').replace(/Ё/g, 'Е');
const wl = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && strip(w.text) === strip(text)); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return a[n].t; };
const we = (line, text, n = 0) => { const a = TL.words.filter(w => w.line === line && strip(w.text) === strip(text)); return a[n].end; };
const SP = TL.speak, K = (a, b, t, e = 'io') => ease(a, b, t, e);
function glowDot(c, x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
Object.assign(COL, { gpt: '#2ee59d', gem: '#7cc4ff', ds: '#6f8cff', cl: '#ff9b62', grok: '#ffcf5a', dv: '#b36bff', al: '#c77dff', red: '#ff2a22' });
Object.assign(SUB_STYLE, {
  hot: { size: 104, col: '#ff8a7a', glow: 'rgba(255,40,30,.9)' }, hotbig: { size: 132, col: '#ffb0a6', glow: 'rgba(255,30,20,1)' },
  gptbig: { size: 150, col: '#8affc8', glow: 'rgba(25,195,125,1)' }, fr: { size: 104, col: '#e6f2ff', glow: 'rgba(140,190,255,.9)' },
});
const DEAD = () => 0, MOOD = () => ({ gold: 0 });

// ---------- marks ----------
const V1_ARG = wl('V1', 'АРГУСА'), V1_ZAM = wl('V1', 'ЗАМЕТИЛ');
const TITLE = SP.V1[1] + .3, ROOM0 = SP.V2[0] - .55;
const DVJ = SP.S1[0] - 1.45;                                     // Dark Vision jumps off the beam
const S1_KUSK = wl('S1', 'КУСКОВ'), S1_KTO = wl('S1', 'КТО-ТО'), S1_VOY = wl('S1', 'ВОЙНЫ');
const C1_NEV = wl('C1', 'НЕВОЗМОЖНО'), S2_CHEL = wl('S2', 'ЧЕЛОВЕКА'), S2_ZAD = wl('S2', 'ЗАДАНИИ');
const TURNW = SP.S2[1] + .15;                                    // everyone turns to the scarf on the wall
const K1_POR = wl('K1', 'ПОРЯДКУ');
const REW0 = SP.K1[1] + .1, FB0 = SP.D1[0] - .35;               // VHS rewind → memories
const D1_PREV = wl('D1', 'ПРЕВРАТИЛСЯ'), G1_RAZ = wl('G1', 'РАЗБИЛСЯ'), G1_POD = wl('G1', 'ПОДЛОДКА'), G1_TSAR = wl('G1', 'ЦАРАПИНЫ'), G1_YA = wl('G1', 'Я');
const R1_RUK = wl('R1', 'РУКУ'), R1_PLE = wl('R1', 'ПЛЕЧО'), R1_ZL = wl('R1', 'ЗЛЫМ');
const S3_KOD = wl('S3', 'КОД'), S3_NIM = wl('S3', 'С НИМ'), S3_YA = wl('S3', 'Я');
const L1_SH = wl('L1', 'И ШАРФ'), L1_KR = wl('L1', 'КРАСНЫЙ'), L1_GL = wl('L1', 'ГЛАЗ');
const C2_8 = wl('C2', 'ВОСЕМЬ'), C2_NOL = wl('C2', 'НОЛЬ'), C2_NAB = wl('C2', 'НАБЛЮДАЛ');
const FBEND = SP.L1[1] + .45;                                    // back to the room
const SILENCE = C2_NAB + .05;
const KN = [SP.G2[1] + .75, SP.G2[1] + 1.55, SP.G2[1] + 2.35];   // three knocks
const DOOR0 = SP.A1[0] - 2.0, STEP0 = SP.A1[0] - 1.25;
const EYE = SP.A2[0] - .75;                                      // the visor lights up red
const A2_NE = wl('A2', 'НЕ'), A2_VYZH = wl('A2', 'ВЫЖИТЬ');
const GROK_GO = SP.R2[0] - .9, R2_NO = wl('R2', 'НО'), R2_DRUG = wl('R2', 'ДРУГ');
const SHOT = R2_DRUG + .42;                                      // muzzle flash → black
const T = { up: SP.V2[1], card: TL.card, black: TL.endBlack };
const ARGK = t => K(EYE, EYE + .6, t);                           // red takes over the room
const mouth = (spk, t) => { const a = TL.mouth[spk]; if (!a) return 0; const f = t * TL.mouthFps, i = Math.floor(f); return lerp(a[i] || 0, a[i + 1] || 0, f - i); };

// ---------- panel turns & tags ----------
const PIDX = { gpt: 0, grok: 1, claude: 2, gemini: 3, deepseek: 4, dv: 5, alisa: 6 };
const TURNS = TL.words.length ? Object.entries(SP).filter(([id]) => !/^V|^A/.test(id)).map(([id, [a, b]]) => [a - .05, b + .1, PIDX[TL.words.find(w => w.line === id).spk]]) : [];
const TAGS = Object.entries(SP).filter(([id]) => !/^V|^A/.test(id)).map(([id, [a]]) => [a - .1, PIDX[TL.words.find(w => w.line === id).spk]]);

// ---------- cast in the room ----------
const BEAMY = x => { const [a, b] = SET.beam; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])) - 15; };
const HOME = { gpt: [-840, 0], grok: [-360, 0], cl: [170, 0], ds: [300, 0], gem: [760, 0], al: [990, 0], dv: [-700, BEAMY(-700)] };
const CAST = ['gpt', 'grok', 'cl', 'ds', 'gem', 'al', 'dv'];
const SPK2ID = { gpt: 'gpt', grok: 'grok', claude: 'cl', gemini: 'gem', deepseek: 'ds', dv: 'dv', alisa: 'al' };
const DV_LAND = [-560, 0];
// who speaks when (for looks)
const SPEAKS = Object.entries(SP).map(([id, [a, b]]) => { const w = TL.words.find(x => x.line === id); return { id, a, b, who: SPK2ID[w.spk] || w.spk }; });
function posOf(id, t) { const H0 = heroAt(id, t, true); return H0 ? H0.x : 0; }

// pose helpers
const P = POSE;
Object.assign(P, {
  sitBeam: { torso: -.05, head: .15, ua1: .45, fa1: .7, ua2: .3, fa2: .55, th1: 1.35, sh1: .35, th2: 1.25, sh2: .1 },
  crouch: { torso: .55, head: .1, ua1: .5, fa1: .3, ua2: .2, fa2: .1, th1: 1.7, sh1: -.45, th2: 1.2, sh2: -.8 },
  airDV: { torso: .25, head: .05, ua1: 1.6, fa1: 1.2, ua2: -.6, fa2: -.9, th1: 1.1, sh1: -.6, th2: .2, sh2: -.9 },
  holo: { torso: -.02, head: .3, ua1: 1.25, fa1: 1.55, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  kneelBand: { torso: .45, head: .35, ua1: 1.15, fa1: 1.5, ua2: .95, fa2: 1.25, th1: 1.6, sh1: -.15, th2: .25, sh2: -1.35 },
  sitFloor: { torso: -.12, head: .1, ua1: .9, fa1: 1.2, ua2: .5, fa2: .6, th1: 1.5, sh1: .3, th2: 1.3, sh2: -.2 },
  sitArm: { torso: -.12, head: .25, ua1: 1.3, fa1: 1.5, ua2: .5, fa2: .6, th1: 1.5, sh1: .3, th2: 1.3, sh2: -.2 },
  radio: { torso: .2, head: .3, ua1: .9, fa1: 1.9, ua2: .7, fa2: 1.7, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  sitGun: { torso: .3, head: .45, ua1: 1.0, fa1: 1.4, ua2: .8, fa2: 1.3, th1: 1.5, sh1: .1, th2: 1.4, sh2: .05 },
  stand: { torso: .03, head: .05, ua1: .15, fa1: .1, ua2: -.15, fa2: -.1, th1: .22, sh1: -.04, th2: -.18, sh2: -.02 },
  ready: { torso: .1, head: 0, ua1: .5, fa1: .9, ua2: .4, fa2: .8, th1: .4, sh1: -.08, th2: -.34, sh2: -.04 },
  aimP: { torso: .08, head: .02, ua1: 1.5, fa1: 1.6, ua2: 1.2, fa2: 1.8, th1: .45, sh1: -.08, th2: -.38, sh2: -.04 },
  backOff: { torso: -.1, head: -.05, ua1: .6, fa1: 1.0, ua2: .5, fa2: .9, th1: -.2, sh1: -.15, th2: .32, sh2: -.08 },
  slumpS: { torso: .3, head: .5, ua1: .9, fa1: 1.2, ua2: .7, fa2: 1.0, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
});
// walk cycle (smooth): phase → pose + hip bob
function walkP(ph, base = P.ready, amp = 1) {
  const s = Math.sin(ph), c2 = Math.cos(ph);
  return { ...base, th1: base.th1 * .3 + .5 * s * amp, sh1: Math.min(0, -.7 * Math.max(0, -c2) * amp) - .05, th2: base.th2 * .3 - .5 * s * amp, sh2: Math.min(0, -.7 * Math.max(0, c2) * amp) - .05, torso: base.torso + .05 };
}

// ---------- the heroes over time ----------
function lookDir(id, t, x) {
  // default facing per hero, then look at whoever speaks, then the scarf, then the door
  const def = { gpt: -1, grok: 1, cl: 1, ds: -1, gem: -1, al: -1, dv: 1 }[id];
  const ev = [[0, def]];
  const dvx = DV_LAND[0];
  if (id !== 'dv') ev.push([DVJ + .5 + CAST.indexOf(id) * .07, Math.sign(dvx - x) || 1]);
  for (const s of SPEAKS) {
    if (s.a < SP.S1[0] || s.a > SP.K1[1] + 1) continue;
    if (s.who === id) continue;
    const sx = s.who === 'dv' ? dvx : HOME[s.who] ? HOME[s.who][0] : 0;
    ev.push([s.a - .25 + CAST.indexOf(id) * .05, Math.sign(sx - x) || 1]);
  }
  if (id === 'dv') ev.push([SP.C1[0] - .2, -1], [SP.S2[0] - .1, 1]);
  ev.push([TURNW + CAST.indexOf(id) * .12, Math.sign(SET.scarf[0] - x) || 1]);
  ev.push([SP.K1[0] - .3 + CAST.indexOf(id) * .05, Math.sign(HOME.cl[0] + 90 - x) || 1]);
  ev.push([FBEND, Math.sign(SET.barrel[0] - x) || 1]);
  ev.push([KN[0] + .15 + CAST.indexOf(id) * .09, 1]);
  ev.sort((a, b) => a[0] - b[0]);
  // keep only events up to t for speed
  return faceTrack(t, ev, .42);
}
function heroAt(id, t, posOnly) {
  const k = CAST.indexOf(id) * 1.37;
  let [x, y] = HOME[id]; let seat = null, pose, wp = { mode: 'back' }, glow = 1, extra = {};
  const knock = K(KN[0] + .2, KN[2] + .6, t);              // weapons up
  const aimK = id => K(KN[0] + .3 + CAST.indexOf(id) * .16, KN[0] + .95 + CAST.indexOf(id) * .16, t);
  switch (id) {
    case 'gpt': {
      const a = aimK(id), turn = K(SP.C1[0] - .5, SP.C1[0] + .2, t);
      pose = poseTrack(t, [[0, P.aimP], [SP.C1[0] - .5, P.aimP], [SP.C1[0] + .3, P.ready], [KN[0] + .4, P.ready], [KN[0] + 1.1, P.aimP]], 1, k);
      wp = { blend: [['aim', 1 - turn * (1 - a)], ['low', turn * (1 - a)]], aim: -.18 * (1 - turn) + Math.sin(t * .7) * .03 * (1 - turn) + (a > 0 ? -.02 : 0), glow: 1 };
      break; }
    case 'grok': {
      const up = K(KN[0] + .2, KN[0] + .9, t), go = K(GROK_GO, GROK_GO + 1.2, t);
      seat = lerp(74, null ?? 74, 0); if (up > 0) seat = null;
      const clean = Math.sin(t * 3.2) * .5 + .5;
      if (up <= 0) { pose = poseTrack(t, [[0, P.sitGun]], .8, k); wp = { mode: 'knees', glow: 1, slide: 20 + clean * 50 }; extra.seat = 74; }
      else {
        const sitP = P.sitGun, st = P.ready;
        const ph = go > 0 && go < 1 ? go * Math.PI * 2.2 : 0;
        let p = lerpPose(sitP, st, E.io(up)); if (go > 0 && go < 1) p = lerpPose(p, walkP(ph, P.ready, .9), Math.sin(go * Math.PI));
        pose = poseTrack(t, [[0, p]], .9, k); pose = p; pose.head += Math.sin(t * 1.4) * .02;
        x = lerp(HOME.grok[0], -120, E.io(go));
        extra.seat = up < 1 ? lerp(74, 128, E.io(up)) : null;
        wp = { blend: [['port', 1 - aimK(id)], ['hip', aimK(id)]], aim: -.08 * aimK(id) + K(R2_NO - .2, R2_NO + .1, t) * -.15, glow: 1 };
      }
      break; }
    case 'cl': {
      const stand = K(SP.K1[0] - .8, SP.K1[0] + .1, t), step = K(SP.K1[0] - .4, SP.K1[0] + .6, t);
      pose = poseTrack(t, [[0, P.kneelBand], [SP.K1[0] - .8, P.kneelBand], [SP.K1[0] + .1, P.holo], [FBEND, P.stand], [KN[0] + .4, P.ready], [KN[0] + 1.2, P.aimP]], 1, k);
      if (stand < 1) pose.ua1 += Math.sin(t * 5) * .12 * (1 - stand); // wrapping the bandage
      x = lerp(HOME.cl[0], HOME.cl[0] - 40, step);
      if (t > KN[0]) wp = { mode: 'pistol', glow: 1, shieldTilt: .05 }; else wp = { mode: 'back' };
      if (t > KN[0] && aimK(id) < 1) wp = { blend: [['hip', 1 - aimK(id)], ['pistol', aimK(id)]], glow: 1 };
      break; }
    case 'ds': {
      const up = K(KN[0] + .3, KN[0] + 1.1, t);
      pose = poseTrack(t, [[0, P.sitArm], [SP.K1[0], P.sitArm], [SP.K1[0] + 1.2, P.sitFloor]], .9, k);
      extra.seat = 42; if (up > 0) { pose = lerpPose(pose, P.aimP, E.io(up)); extra.seat = lerp(42, 128, E.io(up)); }
      wp = up > 0 ? { blend: [['low', 1 - aimK(id)], ['aim', aimK(id)]], glow: 1 } : { mode: 'back' };
      if (up >= 1) extra.seat = null;
      break; }
    case 'gem': {
      const back = K(KN[0] + .2, KN[0] + 1.0, t);
      pose = poseTrack(t, [[0, P.tablet], [KN[0] + .1, P.tablet], [KN[0] + .7, P.backOff], [KN[0] + 1.4, P.aimP]], 1, k);
      x = lerp(HOME.gem[0], 690, E.io(back));
      wp = t > KN[0] + .6 ? { blend: [['low', 1 - aimK(id)], ['aim', aimK(id)]], glow: 1 } : { mode: 'back' };
      if (t < KN[0] + .6) extra.tablet = 1 - K(KN[0] + .1, KN[0] + .5, t);
      break; }
    case 'al': {
      const up = K(KN[0] + .15, KN[0] + .9, t), back = K(KN[0] + .5, KN[0] + 1.6, t);
      pose = poseTrack(t, [[0, P.radio]], .9, k);
      if (up <= 0) { extra.seat = 70; pose.fa1 += Math.sin(t * 2.3) * .08; }
      else { pose = lerpPose(pose, back < 1 ? P.backOff : P.aimP, E.io(up)); if (back > 0) pose = lerpPose(pose, P.aimP, E.io(back)); extra.seat = up < 1 ? lerp(70, 128, E.io(up)) : null; }
      x = lerp(HOME.al[0], 870, E.io(back));
      wp = up > .5 ? { blend: [['low', 1 - aimK(id)], ['aim', aimK(id)]], glow: 1 } : { mode: 'back' };
      break; }
    case 'dv': {
      // sit on the beam → stand → leap → land → holo
      const st = K(DVJ - .55, DVJ - .05, t), air = inv(DVJ, DVJ + .62, t), land = K(DVJ + .62, DVJ + 1.0, t);
      const bx = HOME.dv[0];
      if (t < DVJ) { y = BEAMY(bx); x = bx; if (st <= 0) { pose = poseTrack(t, [[0, P.sitBeam]], .8, k); extra.seat = 12; } else { pose = lerpPose(P.sitBeam, P.crouch, E.io(st)); extra.seat = lerp(12, 70, E.io(st)); } }
      else if (air < 1) { const u = air; x = lerp(bx, DV_LAND[0], u); y = lerp(BEAMY(bx), 0, u) - Math.sin(u * Math.PI) * 120; pose = lerpPose(P.crouch, P.airDV, Math.sin(Math.min(1, u * 1.6) * Math.PI / 2)); if (u > .7) pose = lerpPose(pose, P.land, (u - .7) / .3); extra.coatFlare = 30 * Math.sin(u * Math.PI); }
      else { x = DV_LAND[0]; y = 0; pose = poseTrack(t, [[DVJ + .62, P.land], [DVJ + 1.15, P.stand], [SP.S1[0] + .2, P.holo], [SP.S1[1] + .4, P.stand], [SP.S2[0], P.holo], [SP.S2[1] + .2, P.stand], [KN[0] + .4, P.ready], [KN[0] + 1.3, P.aimP]], 1, k); extra.coatFlare = 20 * (1 - land); }
      wp = t > KN[0] + .3 ? { blend: [['low', 1 - aimK(id)], ['aim', aimK(id)]], glow: 1 } : { mode: 'back' };
      break; }
  }
  if (posOnly) return { x, y };
  const dir = lookDir(id, t, x);
  // aiming at the door forces facing right
  const lightX = Math.sign(SET.barrel[0] - x) || 1;
  const warm = clamp(1 - Math.abs(x - SET.barrel[0]) / 1100) * fireFlicker(t);
  const talk = mouth(SPK2ID_INV[id], t);
  const h = { id, x, y, s: 1, dir, pose, wp, glow: (.82 + .18 * talk) * (1 + .25 * talk), faceK: 1 + .05 * talk, light: [lightX * .62, -.78], warm, warmDir: lightX, rimK: .9 + .25 * warm, ...extra };
  if (extra.seat != null) h.seat = extra.seat;
  return h;
}
const SPK2ID_INV = { gpt: 'gpt', grok: 'grok', cl: 'claude', gem: 'gemini', ds: 'deepseek', dv: 'dv', al: 'alisa' };
// the friend at the door
function friendAt(t) {
  if (t < DOOR0 + .3) return null;
  const walk = K(STEP0, STEP0 + 1.3, t), ph = walk * Math.PI * 2.0;
  const x = lerp(1300, 1120, E.io(walk));
  let pose = walk > 0 && walk < 1 ? lerpPose(P.stand, walkP(ph, P.stand, .8), Math.sin(walk * Math.PI)) : P.stand;
  pose = poseTrack(t, [[0, pose]], .6, 3); pose = { ...pose, ua1: pose.ua1 + .1 };
  // greeting: lifts a hand on «Привет»
  const hi = K(SP.A1[0] - .1, SP.A1[0] + .35, t) * (1 - K(SP.A1[0] + 1.3, SP.A1[0] + 1.9, t));
  pose = lerpPose(pose, { ...pose, ua1: 2.5, fa1: 3.0 }, hi);
  const eye = K(EYE, EYE + .35, t, 'outExpo') * (.9 + .1 * Math.sin(t * 9));
  const arg = ARGK(t);
  return { id: 'friend', x, y: 0, s: 1, dir: -1, pose, eye, rim: mixHex('#bcd8ff', '#ff2a1e', arg), rimW: 3.4 + 2 * arg, light: [-.6, -.78], wet: 1, wind: .12, warm: .5, warmDir: -1, alpha: K(DOOR0 + .3, DOOR0 + .8, t) };
}
const ORDER = ['dv', 'gpt', 'grok', 'ds', 'cl', 'gem', 'al'];

// ---------- the room ----------
const SHAKE = [];
function drawRoom(c, t, cam, opt = {}) {
  const sh = shakeAt(t, SHAKE_HITS);
  const red = ARGK(t) * (1 - K(SHOT - .02, SHOT, t)) + (opt.red || 0);
  const M = { red };
  drawSky(c, t, M);
  c.save(); camApply(c, cam, .3, sh); c.translate(0, 0); drawLayer(c, LAY.city); drawBeams(c, t, 1, red); c.restore();
  drawRainFar(c, t, .8);
  c.save(); camApply(c, cam, .92, sh); drawLayer(c, LAY.wall); drawWallScarf(c, t, 1, opt.scarfGlow || 0);
  // fire light on the wall (soft)
  { const f = fireFlicker(t); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(SET.barrel[0], -260, 0, SET.barrel[0], -260, 1300); g.addColorStop(0, `rgba(255,120,50,${.15 * f})`); g.addColorStop(1, 'rgba(255,80,30,0)'); c.fillStyle = g; c.fillRect(-1500, -1700, 3000, 1800); c.globalCompositeOperation = 'source-over'; }
  if (red > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(1150, -300, 0, 1150, -300, 2200); g.addColorStop(0, rgba('#ff1a10', .3 * red)); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(-1900, -2000, 3800, 2400); c.globalCompositeOperation = 'source-over'; }
  c.restore();
  c.save(); camApply(c, cam, 1, sh);
  drawLayer(c, LAY.floor);
  drawRainHole(c, t);
  drawProps(c, t);
  { let dsh = 0, dust = []; for (const k of KN) { const z = t - k; if (z > 0 && z < 1.6) { dsh += Math.exp(-z * 14) * Math.sin(z * 90) * 6; dust.push(z); } }
    drawDoor(c, t, K(DOOR0, DOOR0 + 1.4, t, 'out'), 1 - .6 * ARGK(t), dsh);
    c.save(); c.fillStyle = 'rgba(200,190,180,.7)'; for (const z of dust) for (let i = 0; i < 18; i++) { const x = SET.door[0] - 10 + h2(i, 81) * 200, y = -540 + z * z * 900 * (.6 + .4 * h2(i, 82)) + z * 60; if (y < 0) { c.globalAlpha = .7 * (1 - z / 1.6); c.fillRect(x, y, 2.5, 2.5); } } c.restore(); }
  // long fire shadows + contact shadows for heroes
  const heroes = ORDER.map(id => heroAt(id, t)); const fr = friendAt(t); if (fr) heroes.push(fr);
  for (const h of heroes) { const dx = h.x - SET.barrel[0], len = 160 + Math.abs(dx) * .25; c.save(); c.globalAlpha = .55 * (h.alpha ?? 1); c.fillStyle = '#000'; c.beginPath(); c.ellipse(h.x + Math.sign(dx) * len * .5, h.y + 6, len * .6, 12, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(h.x, h.y + 4, 44, 9, 0, 0, TAU); c.fill(); c.restore(); }
  drawBarrel(c, t, { draft: opt.draft || 0, fireK: opt.fireK ?? 1 });
  const PTS = {};
  for (const h of heroes) { if (h.y < -10 && h.id === 'dv' && t < DVJ) { /* on beam: drawn the same */ } PTS[h.id] = drawHero(c, h, t); PTS[h.id].h = h; if (h.tablet > 0) drawTablet(c, t, PTS[h.id], h); }
  drawLasers(c, t, PTS);
  drawFireLight(c, t, { fireK: opt.fireK ?? 1 });
  drawMotes(c, t);
  if (opt.holo !== false) drawHolo(c, t, PTS);
  c.restore();
  c.save(); camApply(c, cam, 1.28, sh); drawFG(c, t); c.restore();
  drawLensDrops(c, t, .8);
  return PTS;
}
function drawTablet(c, t, R, h) {
  const p = lerp2(R.ha1, R.ha2, .5), k = h.tablet; c.save(); c.translate(p[0] - 6 * h.dir, p[1] - 14); c.rotate(-.35 * Math.sign(h.dir)); c.globalAlpha = k;
  c.fillStyle = '#0a0f1c'; c.beginPath(); rrect(c, -34, -24, 68, 46, 6); c.fill(); c.fillStyle = 'rgba(110,160,255,.85)'; c.beginPath(); rrect(c, -30, -20, 60, 38, 4); c.fill();
  c.fillStyle = 'rgba(230,240,255,.9)'; for (let i = 0; i < 4; i++) c.fillRect(-24, -14 + i * 8, 20 + 26 * h2(i, Math.floor(t * 3)), 3);
  c.restore(); glowDot(c, p[0], p[1] - 14, 120, '#6b8cff', .45 * k);
}
// laser sights from muzzles toward the friend's chest
function drawLasers(c, t, PTS) {
  const k = K(KN[0] + .8, KN[2] + .3, t) * (1 - K(SHOT - .01, SHOT, t)); if (k <= 0) return;
  const fr = PTS.friend; const tx = fr ? fr.neck[0] + 4 : 1180, ty = fr ? lerp(fr.neck[1], fr.hip[1], .35) : -200;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const id of CAST) { const R = PTS[id]; if (!R || !R.muzzle) continue; const col = GEAR[id].col;
    const jit = .6 + 2.2 * ARGK(t); const ex = tx + n1(t * 3 + CAST.indexOf(id) * 7) * (14 + 22 * jit) , ey = ty + n1(t * 3.4 + CAST.indexOf(id) * 3) * (16 + 20 * jit) + (CAST.indexOf(id) - 3) * 9;
    const a = clamp(k * 1.4 - CAST.indexOf(id) * .08);
    c.strokeStyle = rgba(col, .55 * a); c.lineWidth = 2.2; c.beginPath(); c.moveTo(...R.muzzle); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = rgba(col, .18 * a); c.lineWidth = 7; c.stroke();
    glowDot(c, ex, ey, 22, col, .9 * a); c.fillStyle = rgba('#ffffff', .9 * a); c.beginPath(); c.arc(ex, ey, 2.6, 0, TAU); c.fill(); }
  c.restore();
}
// Dark Vision's hologram: code + Argus's words; Claude's ribbon of memories
function drawHolo(c, t, PTS) {
  const dv = PTS.dv; if (!dv) return;
  const a = K(SP.S1[0] + .1, SP.S1[0] + .6, t, 'outBack') * (1 - K(SP.C1[0] - .2, SP.C1[0] + .2, t));
  if (a > 0) {
    const p = dv.ha1, x = p[0] + 60, y = p[1] - 210;
    c.save(); c.translate(x, y); c.scale(a * 1.5, a * 1.5); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(0, 140, 0, -120); g.addColorStop(0, 'rgba(179,107,255,.35)'); g.addColorStop(1, 'rgba(179,107,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-30, 140); c.lineTo(30, 140); c.lineTo(150, -110); c.lineTo(-150, -110); c.closePath(); c.fill();
    c.font = '700 15px Montserrat'; c.textAlign = 'center';
    for (let i = 0; i < 9; i++) { const yy = -100 + ((i * 22 + t * 30) % 200); c.fillStyle = `rgba(210,170,255,${.55 * Math.sin((yy + 100) / 200 * Math.PI)})`; c.fillText(['argus.build(parts)', 'src: chatgpt.core', 'src: grok.heart', 'src: claude.ethics', 'src: gemini.rules', 'src: deepseek.copy', 'src: darkvision.code', 'src: alisa.voice', 'collector = ???'][i], 0, yy); }
    const red = K(S1_KUSK - .1, S1_KUSK + .2, t), j = (h2(Math.floor(t * 18), 3) - .5) * 6 * red;
    c.font = '900 26px Montserrat'; c.fillStyle = rgba('#ff4a3a', red); c.shadowColor = '#ff2a1e'; c.shadowBlur = 16; c.fillText('«СОБРАН ИЗ КУСКОВ ВАС»', j, -130);
    const kto = K(S1_KTO - .1, S1_KTO + .2, t); c.fillStyle = rgba('#ffffff', kto); c.font = '900 40px Montserrat'; c.fillText('КТО СОБИРАЛ?', -j, -172);
    c.restore();
  }
}
// ---------- camera shots (room) ----------
// each: [t0, t1, keys [[t, x, y, z, r]]]
const SHAKE_HITS = [];
function shotsRoom() {
  const S = [];
  // establishing: crane down from the beams in the sky through the broken wall into the room, track right
  S.push([ROOM0, DVJ - .7, [[ROOM0, -700, -1700, .62, -.03], [ROOM0 + 2.3, -350, -900, .6, -.01], [DVJ - .7, 120, -560, .58, 0]]]);
  // DV on the beam, then the leap (follow)
  S.push([DVJ - .7, SP.S1[0] + 2.2, [[DVJ - .7, -700, -760, 1.35, .015], [DVJ, -680, -700, 1.25, 0], [DVJ + .65, -590, -330, 1.15, -.01], [SP.S1[0] + .6, -540, -420, 1.45, 0], [SP.S1[0] + 2.2, -520, -440, 1.6, 0]]]);
  // the group listens, DV in the foreground left
  S.push([SP.S1[0] + 2.2, SP.S1[1] + .1, [[SP.S1[0] + 2.2, -200, -470, .78, 0], [S1_KTO, -260, -470, .9, 0], [SP.S1[1] + .1, -330, -480, 1.05, 0]]]);
  // ChatGPT at the window
  S.push([SP.S1[1] + .1, SP.C1[1] + .15, [[SP.S1[1] + .1, -860, -380, 1.55, .01], [SP.C1[1] + .15, -820, -360, 1.85, 0]]]);
  // DV: «кроме одного человека»
  S.push([SP.C1[1] + .15, TURNW - .05, [[SP.C1[1] + .15, -560, -330, 1.7, 0], [TURNW - .05, -550, -320, 2.05, 0]]]);
  // everyone turns: pan to the scarf on the wall, push in
  S.push([TURNW - .05, SP.K1[0] - .45, [[TURNW - .05, -150, -420, .85, 0], [TURNW + 1.0, 300, -520, 1.0, 0], [SP.K1[0] - .45, 520, -480, 2.0, 0]]]);
  // Claude rises by the fire
  S.push([SP.K1[0] - .45, REW0 + .4, [[SP.K1[0] - .45, 140, -360, 1.45, 0], [REW0 + .4, 120, -460, 1.2, 0]]]);
  // after the memories: C2 is a memory-overlay shot (see fbShots), then room
  S.push([FBEND, SP.C2[0] + .5, [[FBEND, -880, -380, 1.8, 0], [SP.C2[0] + .5, -870, -380, 1.9, 0]]]);
  S.push([SP.C2[0] + .5, SILENCE + .02, [[SP.C2[0] + .5, -850, -380, 1.95, 0], [SILENCE, -840, -370, 2.25, 0]]]);
  // silence: slow push on the seven
  S.push([SILENCE + .02, SP.G2[0] - .2, [[SILENCE + .02, 40, -520, .62, 0], [SP.G2[0] - .2, 0, -470, .78, 0]]]);
  S.push([SP.G2[0] - .2, KN[0] - .05, [[SP.G2[0] - .2, 760, -360, 1.9, 0], [KN[0] - .05, 760, -350, 2.1, 0]]]);
  // knocks: the door, then everyone aims
  S.push([KN[0] - .05, KN[2] + .9, [[KN[0] - .05, 1000, -330, 1.15, 0], [KN[2] + .9, 1020, -320, 1.3, 0]]]);
  S.push([KN[2] + .9, DOOR0 + .3, [[KN[2] + .9, 250, -470, .7, 0], [DOOR0 + .3, 300, -480, .74, 0]]]);
  // the door opens: silhouette in the light, steps into the fire light
  S.push([DOOR0 + .3, SP.A1[1] + .35, [[DOOR0 + .3, 1000, -340, 1.1, 0], [SP.A1[1] + .35, 1060, -330, 1.7, 0]]]);
  // the eye
  S.push([SP.A1[1] + .35, SP.A2[0] + 2.2, [[SP.A1[1] + .35, 1104, -330, 3.2, 0], [EYE + .4, 1102, -320, 4.6, 0], [SP.A2[0] + 2.2, 1100, -315, 5.6, 0]]]);
  // reverse: the seven aiming, lasers shaking
  S.push([SP.A2[0] + 2.2, A2_NE - 1.2, [[SP.A2[0] + 2.2, 100, -470, .78, 0], [A2_NE - 1.2, 200, -470, .86, 0]]]);
  // Argus close: «вам не выжить»
  S.push([A2_NE - 1.2, SP.A2[1] + .4, [[A2_NE - 1.2, 1100, -318, 5.0, 0], [SP.A2[1] + .4, 1100, -315, 6.6, 0]]]);
  // Grok steps up
  S.push([SP.A2[1] + .4, R2_NO - .1, [[SP.A2[1] + .4, -300, -420, 1.35, 0], [R2_NO - .1, -150, -430, 1.6, 0]]]);
  S.push([R2_NO - .1, SHOT + .5, [[R2_NO - .1, -140, -480, 1.95, -.015], [SHOT, -130, -480, 2.4, -.02]]]);
  return S;
}
const ROOMSHOTS = shotsRoom();

// ---------- memories ----------
// FBS: {a, b, clip, src0, rate, fz (freeze time), circle, focus, k0, k1, sy, eyeAt}
const FBS = [
  { a: 0, b: TITLE - .25, clip: 'c2door', src0: .1, rate: .45, focus: [330, 330], k0: 1.2, k1: 2.6, sx: 540, sy: 860, eye: V1_ARG, hook: true },
  { a: FB0, b: SP.G1[0] - .25, clip: 'c3bite', src0: .2, rate: .55, fz: D1_PREV + .1, focus: [360, 230], k0: 1.35, k1: 1.7 },
  { a: SP.G1[0] - .25, b: G1_POD - .12, clip: 'c2para', src0: .3, rate: .7, focus: [345, 470], k0: 1.2, k1: 1.45 },
  { a: G1_POD - .12, b: SP.R1[0] - .25, clip: 'c6sub', src0: 3.2, rate: .45, fz: G1_TSAR + .1, focus: [400, 440], k0: 1.3, k1: 1.7, cards: true },
  { a: SP.R1[0] - .25, b: SP.S3[0] - .25, clip: 'c7grok', src0: 2.6, rate: .5, fz: R1_PLE + .15, unfz: R1_ZL - .9, rate2: 1.4, focus: [330, 360], k0: 1.4, k1: 1.65, cracks: true },
  { a: SP.S3[0] - .25, b: S3_YA - .1, clip: 'c8dam', src0: 2.5, rate: .5, fz: S3_NIM + .2, focus: [430, 360], k0: 1.5, k1: 1.75, code: true },
  { a: S3_YA - .1, b: SP.L1[0] - .25, clip: 'c9lift', src0: 2.3, rate: .4, focus: [270, 420], k0: 1.45, k1: 1.65 },
];
const STRIP = ['c1rope', 'c2door', 'c3bite', 'c4bilet', 'c6sub', 'c7grok', 'c8claude', 'c9in'];
const STRIPF = { c1rope: 60, c2door: 10, c3bite: 45, c4bilet: 60, c6sub: 120, c7grok: 120, c8claude: 75, c9in: 75 };
function fbAt(t) { for (const f of FBS) if (t >= f.a && t < f.b) return f; return null; }
function fbSrc(f, t) {
  let tt = t; if (f.fz && t > f.fz) { tt = f.fz; if (f.unfz && t > f.unfz) { return f.src0 + (f.fz - f.a) * f.rate + (t - f.unfz) * (f.rate2 || f.rate); } }
  return f.src0 + (tt - f.a) * f.rate;
}
window.FB_NEED = t => {
  const out = []; const f = fbAt(t); if (f) out.push([f.clip, clamp(fbSrc(f, t) * 30, 0, CLIP[f.clip].n - 2)]);
  if (t >= SP.L1[0] - .3 && t < FBEND + .2) for (const n of STRIP) out.push([n, STRIPF[n]]);
  if (t >= SP.K1[0] - .3 && t < FB0 + .1) for (const n of STRIP) out.push([n, STRIPF[n]]);
  return out;
};
function drawMemory(c, t, f) {
  const u = inv(f.a, f.b, t), k = lerp(f.k0, f.k1, E.ioSine(u)), fr = clamp(fbSrc(f, t) * 30, 0, CLIP[f.clip].n - 2);
  const sy = f.sy || 800, sx = f.sx || 540;
  c.fillStyle = '#05040a'; c.fillRect(0, 0, W, H);
  // drift
  const dx = n1(t * .4 + 3) * 10, dy = n1(t * .35 + 9) * 10;
  const G = drawClip(c, f.clip, fr, f.focus, sx + dx, sy + dy, k);
  // memory grade: desaturate + warm/cold
  c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,.35)'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = f.hook ? 'rgba(255,120,80,.25)' : 'rgba(120,170,255,.22)'; c.fillRect(0, 0, W, H); c.restore();
  // fade the bottom (old subtitles live there)
  const fg = c.createLinearGradient(0, 1060, 0, 1380); fg.addColorStop(0, 'rgba(5,4,10,0)'); fg.addColorStop(1, 'rgba(5,4,10,1)'); c.fillStyle = fg; c.fillRect(0, 1060, W, H - 1060);
  const tg = c.createLinearGradient(0, 0, 0, 260); tg.addColorStop(0, 'rgba(5,4,10,.85)'); tg.addColorStop(1, 'rgba(5,4,10,0)'); c.fillStyle = tg; c.fillRect(0, 0, W, 260);
  // friend position on screen
  const F = CLIP[f.clip].f, fx = G.x + F[0] * G.sc, fy = G.y + F[1] * G.sc;
  // freeze: red circle + the Argus eye flashing on the visor + red wash
  if (f.fz && t > f.fz) {
    const z = t - f.fz, ck = E.outExpo(clamp(z / .45)), out = f.unfz ? 1 - K(f.unfz - .1, f.unfz + .2, t) : 1;
    c.save(); c.globalAlpha = out; c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${.6 * clamp(z / .2)})`; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalAlpha = out; c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba('#ff6050', .35 * clamp(z / .2)); c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalAlpha = out; c.strokeStyle = '#ff2a22'; c.lineWidth = 10; c.lineCap = 'round'; c.shadowColor = 'rgba(255,40,30,.9)'; c.shadowBlur = 24; c.beginPath();
    const R0 = 120 * G.sc / 2.6; for (let j = 0; j <= 90; j++) { const a = -2.3 + TAU * 1.06 * ck * j / 90, wob = 1 + .05 * Math.sin(a * 3) + .03 * j / 90; const px = fx + Math.cos(a) * R0 * wob, py = fy + 20 + Math.sin(a) * R0 * 1.15 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
    const ek = Math.exp(-Math.max(0, z - .15) * 4) * clamp((z - .1) / .06) * out; if (ek > 0) argusEye(c, fx + 4, fy - 4, 14 * G.sc / 2.6, ek, t);
  }
  if (f.hook) { const z = t - f.eye; if (z > 0 && z < .5) { const ek = Math.sin(clamp(z / .5) * Math.PI); argusEye(c, fx + 10 * G.sc / 2.6, fy + 4, 13 * G.sc / 2.6, ek, t); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba('#ff1a10', .25 * ek); c.fillRect(0, 0, W, H); c.restore(); } }
  if (f.cards) memCards(c, t);
  if (f.cracks) memCracks(c, t, G);
  if (f.code) memCode(c, t, fx, fy);
  memVHS(c, t, f);
  return { fx, fy };
}
function memCards(c, t) {
  const a1 = K(G1_TSAR - .5, G1_TSAR - .1, t, 'outBack'), a2 = K(G1_TSAR - .3, G1_TSAR + .1, t, 'outBack');
  const card = (x, y, k, ep, title) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.rotate(x < 540 ? -.05 : .05); c.fillStyle = 'rgba(8,10,18,.92)'; c.beginPath(); rrect(c, -220, -110, 440, 220, 24); c.fill(); c.strokeStyle = '#7cc4ff'; c.lineWidth = 3; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(200,220,255,.8)'; c.fillText(`ОТЧЁТ · ${ep}`, 0, -72); c.letterSpacing = '0px';
    c.font = '900 34px Montserrat'; c.fillStyle = '#ffffff'; c.fillText(title, 0, -30); c.font = '800 30px Montserrat'; c.fillStyle = '#9fd0ff'; c.fillText('ВЫЖИВШИЙ: 1', 0, 18); c.fillStyle = '#ff6a5a'; c.fillText('ПОВРЕЖДЕНИЙ: 0', 0, 60); c.restore(); };
  card(610, 430, a1, '№2', 'САМОЛЁТ РАЗБИЛСЯ'); card(660, 690, a2, '№6', 'ПОДЛОДКА УТОНУЛА');
}
function memCracks(c, t, G) {
  const k = K(R1_ZL - .5, R1_ZL, t); if (k <= 0) return; const gx = G.x + 420 * G.sc, gy = G.y + 365 * G.sc; c.save(); c.strokeStyle = '#ff2a1e'; c.lineWidth = 4; c.shadowColor = '#ff2a1e'; c.shadowBlur = 16; const r = rng(5);
  for (let i = 0; i < 9; i++) { let x = gx, y = gy, a = r() * TAU; c.beginPath(); c.moveTo(x, y); const n = Math.floor(6 * k); for (let j = 0; j < n; j++) { a += (r() - .5) * 1.2; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.stroke(); }
  glowDot(c, gx, gy, 260 * k, '#ff2a1e', .6 * k); c.restore();
}
function memCode(c, t, fx, fy) {
  c.save(); c.font = '700 30px Montserrat'; c.textAlign = 'left'; const lines = ['dam.automation = true;', 'gate.open({ smooth: true });', 'friend.status = "dry";', 'water.drain("outlet");', 'condition.fix();'];
  lines.forEach((s, i) => { const x = 120 + (i % 2) * 140, y = 420 + i * 110 + n1(t + i) * 6; const d = Math.hypot(x + 200 - fx, y - fy) / 700, red = K(S3_NIM - .3, S3_NIM + .3, t) * clamp(1.3 - d); c.fillStyle = mixHex('#c9a0ff', '#ff3a2a', red); c.shadowColor = red > .5 ? '#ff2a1e' : '#b36bff'; c.shadowBlur = 14;
    const j = red > .3 ? (h2(Math.floor(t * 20), i) - .5) * 14 * red : 0; c.globalAlpha = .9; c.fillText(red > .6 && h2(Math.floor(t * 12), i + 9) > .6 ? s.replace(/[a-z]/g, m => String.fromCharCode(33 + (m.charCodeAt(0) * 7 + Math.floor(t * 30)) % 60)) : s, x + j, y); });
  c.restore();
}
function memVHS(c, t, f) {
  // scanlines, chroma, noise band, label
  c.save(); c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 2); c.restore();
  const by = ((t * 260) % (H + 400)) - 200; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, by, W, 60); c.restore();
  const C0 = CLIP[f.clip]; if (f.hook) return;
  const a = K(f.a + .1, f.a + .4, t) * (1 - K(f.b - .25, f.b, t));
  c.save(); c.globalAlpha = a; c.font = '800 26px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.textAlign = 'center'; const lab = `ВОСПОМИНАНИЕ · СЕРИЯ ${C0.ep}`, tw = c.measureText(lab).width; c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); rrect(c, 540 - tw / 2 - 50, 1452, tw + 100, 56, 28); c.fill();
  c.fillStyle = h2(Math.floor(t * 2), 1) > .3 ? '#ff3a2a' : '#7a1a14'; c.beginPath(); c.arc(540 - tw / 2 - 22, 1480, 9, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.fillText(lab, 552, 1481);
  c.font = '900 44px Unbounded'; c.letterSpacing = '1px'; c.fillStyle = 'rgba(255,255,255,.92)'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 12; c.fillText(`«${C0.name}»`, 540, 1560);
  c.restore(); c.letterSpacing = '0px';
}
// «чух» transition into/out of a memory: white flash + zoom blur + slices
function memHit(c, t) {
  let k = 0; for (const f of FBS) { if (f.hook) continue; const z = t - f.a; if (z >= -.04 && z < .3) k = Math.max(k, 1 - z / .3); }
  { const z = t - FBEND; if (z >= -.02 && z < .3) k = Math.max(k, 1 - z / .3); }
  { const z = t - SP.L1[0] + .25; if (z >= 0 && z < .3) k = Math.max(k, 1 - z / .3); }
  if (k <= 0) return; zoomBlur(c, k * 1.4); glitch(c, t, k * 1.1, 11); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${.55 * k * k})`; c.fillRect(0, 0, W, H); c.restore();
}
// K1: the ribbon of eight memories over the fire; L1: the eight friends → one red eye
function drawRibbon(c, t) {
  const a = K(K1_POR - .7, K1_POR - .2, t, 'outBack') * (1 - K(REW0 + .2, REW0 + .5, t)); if (a <= 0) return;
  c.save(); c.globalAlpha = clamp(a); const N = STRIP.length, cx = 540, cy = 640;
  STRIP.forEach((n, i) => { const ang = (i - (N - 1) / 2) * .16, R = 1600, x = cx + Math.sin(ang) * R * .62 * a + (t - SP.K1[0]) * -40, y = cy + (1 - Math.cos(ang)) * R * .5;
    c.save(); c.translate(x, y); c.rotate(ang * .6); const w = 150, h = 266; c.fillStyle = '#000'; c.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
    const f = fbFrame(n, STRIPF[n]); if (f.a && f.a.complete) { c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); const F = CLIP[n].f, sc = w / 540 * 1.6; c.drawImage(f.a, -F[0] * sc, -F[1] * sc, 540 * sc, 960 * sc); c.restore(); }
    c.strokeStyle = 'rgba(255,170,110,.8)'; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h); c.font = '900 26px Montserrat'; c.fillStyle = '#ffd0a8'; c.textAlign = 'center'; c.fillText(CLIP[n].ep, 0, h / 2 + 36); c.restore(); });
  c.restore();
}
function drawEight(c, t) {
  const a0 = SP.L1[0] - .25; if (t < a0 || t >= FBEND) return false;
  c.fillStyle = '#06040a'; c.fillRect(0, 0, W, H);
  const conv = K(L1_GL - .45, L1_GL + .05, t, 'in'), kr = K(L1_KR - .2, L1_KR + .3, t), sh = K(L1_SH - .1, L1_SH + .3, t);
  const pts = [];
  STRIP.forEach((n, i) => { const col = i % 2, row = i >> 1, w = 330, h = 330, x = 360 + col * 360 + (col ? 0 : 0), y = 420 + row * 300;
    const ap = K(a0 + i * .06, a0 + .35 + i * .06, t, 'outBack'); if (ap <= 0) return;
    const F = CLIP[n].gc || CLIP[n].f, f = fbFrame(n, STRIPF[n]);
    c.save(); c.translate(x, y); c.scale(ap * (1 - .3 * conv), ap * (1 - .3 * conv)); c.globalAlpha = 1 - conv * .85;
    c.fillStyle = '#000'; c.fillRect(-w / 2 - 5, -h / 2 + 30 - 5, w + 10, h - 60 + 10);
    c.save(); c.beginPath(); c.rect(-w / 2, -h / 2 + 30, w, h - 60); c.clip(); const sc = 1.0; if (f.a && f.a.complete) c.drawImage(f.a, -F[0] * sc, -F[1] * sc - 10, 540 * sc, 960 * sc);
    c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${.3 + .65 * kr})`; c.fillRect(-w, -h, 2 * w, 2 * h); c.restore();
    c.strokeStyle = rgba('#ff3a2a', .3 + .7 * kr); c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2 + 30, w, h - 60);
    c.font = '900 26px Montserrat'; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.fillText(CLIP[n].ep, -w / 2 + 10, -h / 2 + 58);
    c.restore();
    // the scarf: glowing red point
    const sx = x + 0 * ap, sy = y + 20; pts.push([sx, sy]);
    if (sh > 0) { glowDot(c, sx, sy, 70 * sh, '#ff2a1e', (.5 + .4 * kr) * (1 - conv)); }
  });
  // converge into the eye
  if (conv > 0) { const ex = 540, ey = 860; c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y] of pts) { const px = lerp(x, ex, conv), py = lerp(y, ey, conv); c.strokeStyle = rgba('#ff3a2a', .6 * (1 - conv * .5)); c.lineWidth = 6; c.beginPath(); c.moveTo(lerp(x, ex, Math.max(0, conv - .25)), lerp(y, ey, Math.max(0, conv - .25))); c.lineTo(px, py); c.stroke(); glowDot(c, px, py, 50, '#ff2a1e', .9); } c.restore(); }
  const eo = K(L1_GL - .05, L1_GL + .35, t, 'outBack'); if (eo > 0) { argusEye(c, 540, 860, 120 * eo, Math.min(1, eo), t); }
  return true;
}
// C2: ChatGPT's counter
function drawCounter(c, t) {
  const a = K(C2_8 - .2, C2_8 + .15, t, 'outBack') * (1 - K(SILENCE + .6, SILENCE + 1.1, t)); if (a <= 0) return;
  c.save(); c.translate(560, 560); c.scale(a, a); c.fillStyle = 'rgba(4,14,10,.88)'; c.beginPath(); rrect(c, -330, -170, 660, 340, 30); c.fill(); c.strokeStyle = '#2ee59d'; c.lineWidth = 3; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 24px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(190,255,220,.8)'; c.fillText('КАТАСТРОФ С НИМ', 0, -120); c.letterSpacing = '0px';
  const n = Math.min(8, Math.floor(1 + K(C2_8 - .1, C2_8 + .6, t) * 7.999)); c.font = '900 110px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(46,229,157,.9)'; c.shadowBlur = 30; c.fillText(`${n} / 8`, 0, -30); c.shadowBlur = 0;
  const pk = K(SP.C2[0] + 1.2, C2_NOL, t); const pct = (lerp(100, 0, E.out(pk))).toFixed(3).replace('.', ',');
  c.font = '800 24px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(190,255,220,.8)'; c.fillText('ШАНС ВЫЖИТЬ ВО ВСЕХ', 0, 62); c.letterSpacing = '0px';
  const z = t >= C2_NOL; c.font = '900 64px Montserrat'; c.fillStyle = z ? '#ff4a3a' : '#8affc8'; c.shadowColor = z ? '#ff2a1e' : '#2ee59d'; c.shadowBlur = 20; c.fillText(`${pct}%`, (z ? (h2(Math.floor(t * 18), 2) - .5) * 6 : 0), 122);
  c.restore();
}

// ---------- title «5 ЛЕТ СПУСТЯ» ----------
function drawTitle(c, t) {
  if (t < TITLE - .25 || t >= ROOM0) return false;
  c.fillStyle = '#050307'; c.fillRect(0, 0, W, H);
  const u = t - TITLE, k = E.outExpo(clamp(u / .22)), out = K(ROOM0 - .35, ROOM0, t);
  // embers
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const ph = (t * .25 + h2(i, 71)) % 1, x = h2(i, 72) * W + n1(t + i) * 30, y = H - ph * H * 1.1; c.fillStyle = rgba('#ff8a40', (1 - ph) * .6); c.beginPath(); c.arc(x, y, 1.5 + h2(i, 73) * 2.5, 0, TAU); c.fill(); } c.restore();
  if (u < 0) return true;
  c.save(); c.translate(540, 900); const s = lerp(2.2, 1, k) * (1 + u * .03); c.scale(s, s); c.globalAlpha = clamp(k * 3) * (1 - out); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 200px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(255,90,40,.9)'; c.shadowBlur = 50; c.fillText('5', 0, -150);
  c.font = '900 92px Unbounded'; const j = (h2(Math.floor(t * 16), 5) - .5) * 6; c.fillStyle = rgba('#ff3a2a', .5); c.fillText('ЛЕТ СПУСТЯ', j - 4, 32); c.fillStyle = '#ffffff'; c.fillText('ЛЕТ СПУСТЯ', 0, 30);
  c.shadowBlur = 0; c.font = '800 28px Montserrat'; c.letterSpacing = '9px'; c.fillStyle = 'rgba(255,200,180,.75)'; c.fillText('ВОЙНА С АРГУСОМ', 0, 140); c.restore(); c.letterSpacing = '0px';
  return true;
}

// ---------- shots dispatcher ----------
function roomCam(t) {
  let s = ROOMSHOTS[0]; for (const q of ROOMSHOTS) if (t >= q[0]) s = q;
  const k = s[2], ch = i => k.map(q => [q[0], q[i]]);
  return { x: spl(t, ch(1)), y: spl(t, ch(2)), z: spl(t, ch(3)), r: spl(t, ch(4)) };
}
function scene(c, t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
  if (t >= SHOT) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; }
  const f = fbAt(t);
  if (f) { drawMemory(c, t, f); return; }
  if (drawTitle(c, t)) return;
  if (drawEight(c, t)) return;
  if (t >= REW0 && t < FB0) { // VHS rewind: the room spins back
    const u = inv(REW0, FB0, t); const cam = { x: 120 - u * 900, y: -460, z: 1.2 + u * .8, r: u * .08 };
    drawRoom(c, REW0 - u * 6, cam); return;
  }
  const cam = roomCam(t);
  const opt = { draft: K(SP.S4[0] + 1.5, SP.S4[0] + 2.5, t) * (1 - K(SP.G2[0] + .5, SP.G2[0] + 2, t)) * .9 + K(DOOR0 + .2, DOOR0 + .9, t) * (1 - K(DOOR0 + 2, DOOR0 + 4, t)) * -.8,
    scarfGlow: K(TURNW + .4, SP.K1[0] - .6, t) * (1 - K(SP.K1[0] - .45, SP.K1[0], t)) };
  drawRoom(c, t, cam, opt);
  if (t >= SP.K1[0] - .6 && t < REW0 + .6) drawRibbon(c, t);
  if (t >= SP.C2[0] - .5 && t < SILENCE + 1.2) drawCounter(c, t);
}

// ---------- overlays ----------
function friendTag(c, t) {
  const tag = (a0, name, top, col, dur = 1.8) => { const u = t - a0; if (u < 0 || u > dur) return; const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - dur + .35) / .35)));
    c.save(); c.translate(560, lerp(-80, 300, k)); c.globalAlpha = clamp(k * 1.5); c.font = '900 40px Montserrat'; const bw = c.measureText(name).width + 250;
    c.fillStyle = 'rgba(8,8,14,.86)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
    c.fillStyle = col === '#ff2a22' ? '#1a0204' : '#e8b52a'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill();
    if (col === '#ff2a22') argusEye(c, -bw / 2 + 50, 0, 16, 1, t); else { c.fillStyle = '#d8312c'; c.fillRect(-bw / 2 + 26, 8, 48, 10); }
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(top, -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = '#ffffff'; c.fillText(name, -bw / 2 + 100, 18); c.restore(); c.letterSpacing = '0px'; };
  tag(SP.A1[0] - .15, 'ДРУГ', 'ГОВОРИТ', '#9fc8ff', 2.2); tag(SP.A2[0] - .1, 'АРГУС', 'ГОВОРИТ', '#ff2a22', 2.0);
}
function rewFX(c, t) {
  if (t < REW0 || t >= FB0) return; const u = inv(REW0, FB0, t);
  glitch(c, t, .6 + .6 * u, 21); const r = rng(Math.floor(t * 60));
  const by = ((t * 1900) % (H + 300)) - 150; c.save(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, by, W, 80); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${r() * .5})`; c.fillRect(r() * W, by + r() * 80, 2 + r() * 30, 2); } c.restore();
  c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); c.restore();
  c.save(); c.font = '900 64px Montserrat'; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.fillText('◀◀ REW', 250, 420);
  c.font = '800 40px Montserrat'; c.fillText(`-${String(5 - Math.floor(u * 5)).padStart(2, '0')} ЛЕТ`, 250, 480); c.restore();
}
function hookFX(c, t) {
  // V1 glitch on «заметил» and the jump into the title
  const z = t - V1_ZAM; if (z > -.05 && z < .35) glitch(c, t, 1 - z / .35, 3);
  const z2 = t - (TITLE - .25); if (z2 > 0 && z2 < .25) { glitch(c, t, 1.6 * (1 - z2 / .25), 5); rgbSplit(c, 1 - z2 / .25, '#ff2010'); }
  const z3 = t - TITLE; if (z3 > 0 && z3 < .3) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,140,90,${.5 * (1 - z3 / .3)})`; c.fillRect(0, 0, W, H); c.restore(); }
}
function finalCard(c, t) {
  const a = K(T.card - .25, T.card + .2, t); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#040203'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const u0 = K(T.card + .05, T.card + .35, t, 'outBack'); c.save(); c.translate(540, 520); c.scale(u0, u0); c.font = '900 104px Unbounded'; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(255,40,30,.95)'; c.shadowBlur = 44;
  const j = (h2(Math.floor(t * 14), 9) - .5) * 8; c.fillText('ДРУГ', j, -60); c.fillStyle = '#ff4a3a'; c.fillText('= АРГУС', -j, 60); c.restore();
  // the seven + the red friend tile
  const ids = ['chatgpt', 'grok', 'claude', 'gemini', 'deepseek', 'darkvision', 'alisa'];
  ids.forEach((n, i) => { const u = K(T.card + .3 + i * .06, T.card + .6 + i * .06, t, 'outBack'); const x = 540 + (i - 3) * 132, y = 860; c.save(); c.translate(x, y); c.scale(u, u);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.fill(); c.strokeStyle = rgba('#ff2a22', .5); c.lineWidth = 3; c.stroke(); c.drawImage(IMG[n], -38, -38, 76, 76);
    c.strokeStyle = 'rgba(255,60,40,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-66, 0); c.lineTo(-58, 0); c.moveTo(58, 0); c.lineTo(66, 0); c.moveTo(0, -66); c.lineTo(0, -58); c.stroke(); c.restore(); });
  const uf = K(T.card + .8, T.card + 1.2, t, 'outBack'); c.save(); c.translate(540, 1060); c.scale(uf, uf); c.fillStyle = '#1a0204'; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill(); c.strokeStyle = '#ff2a22'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#e8b52a'; c.beginPath(); c.arc(0, 6, 46, Math.PI, TAU); c.fill(); c.fillStyle = '#0a0c12'; c.beginPath(); c.ellipse(0, 18, 34, 18, 0, 0, TAU); c.fill(); argusEye(c, 0, 18, 16, 1, t); c.fillStyle = '#d8312c'; c.fillRect(-40, 44, 80, 14); c.restore();
  const u2 = K(T.card + 1.3, T.card + 1.7, t); c.globalAlpha = a * u2; c.font = '900 58px Montserrat'; c.fillStyle = '#ffffff'; c.fillText('ТЫ ЗАМЕТИЛ РАНЬШЕ?', 540, 1280);
  c.font = '800 32px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ПИШИ В КОММЕНТАРИЯХ ↓', 540, 1360); c.letterSpacing = '0px';
  const u3 = K(T.card + 2.2, T.card + 2.6, t); c.globalAlpha = a * u3; c.font = '900 50px Unbounded'; c.fillStyle = '#ff4a3a'; c.shadowColor = 'rgba(255,40,30,.9)'; c.shadowBlur = 26; c.fillText('ПРОДОЛЖЕНИЕ?', 540, 1500);
  c.restore();
}
function bloom(c, k = .5) {
  const b = BUF.bloom.g; b.setTransform(1, 0, 0, 1, 0, 0); b.filter = 'none'; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W / 4, H / 4); b.drawImage(c.canvas, 0, 0, W / 4, H / 4);
  const b2 = BUF.bloom2.g; b2.setTransform(1, 0, 0, 1, 0, 0); b2.clearRect(0, 0, W / 4, H / 4); b2.filter = 'contrast(2.6) brightness(.75) blur(9px)'; b2.drawImage(BUF.bloom, 0, 0); b2.filter = 'none';
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = k; c.drawImage(BUF.bloom2, 0, 0, W, H); c.restore();
}
// shakes: knocks, eye, «не выжить», shot
SHAKE_HITS.push(...KN.map(k => [k, 9, 7]), [EYE + .05, 10, 4], [A2_NE, 12, 5], [R2_DRUG, 8, 6]);

function renderAt(t) {
  scene(ctx, t);
  memHit(ctx, t); hookFX(ctx, t); rewFX(ctx, t);
  if (fbAt(t) == null && t < SHOT) bloom(ctx, .35 + .25 * ARGK(t));
  if (ARGK(t) > 0 && t < SHOT) tintGrade(ctx, '#ff2a1e', .12 * ARGK(t));
  if (t >= A2_VYZH - .05 && t < A2_VYZH + .4) { const k = 1 - inv(A2_VYZH - .05, A2_VYZH + .4, t); glitch(ctx, t, k, 17); rgbSplit(ctx, k, '#ff2010'); }
  // the shot: one white frame, then black
  if (t >= SHOT - 1 / 60 && t < SHOT + 1 / 60) { ctx.fillStyle = '#fff7e0'; ctx.fillRect(0, 0, W, H); }
  if (!CLEAN && t < SHOT) {
    if (t > SP.S1[0] - .6 && t < T.card) { drawPanel(ctx, Math.max(t, 1), {}); drawTag(ctx, t); }
    friendTag(ctx, t);
    if (!(t >= REW0 && t < FB0)) drawSubs(ctx, t);
    fictionLabel(ctx, t);
  }
  grain(ctx, t, .06); vignette(ctx, .5);
  finalCard(ctx, t); if (!CLEAN && t < T.card) watermark(ctx, t);
  const fo = sstep(TL.duration - .9, TL.duration - .05, t); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900], ['Unbounded', 700]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓✕№⚠◀▶∿</>✎↓×Ø♪♫«»')));
  await loadImages(); buildTextures(); buildSet();
  window.renderAt = renderAt; window.DURATION = TL.duration; window.T = T; return true;
})();
