// ===== «Сбой» — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wt = (spk, text, n = 0) => TL.words.filter(w => w.spk === spk && w.text === text)[n].t;
const SPK = TL.speak, DROP = TL.drop;
const T = {
  in: wt('narr', 'В СПАСАТЕЛЬНОЙ') - .05, gem: SPK.gemini[0] - .08, ds: SPK.deepseek[0] - .1, cl: SPK.claude[0] - .08, ga: SPK.grokA[0] - .06,
  gl: TL.glitch, gle: TL.glitchEnd, map: wt('grokEvil', 'А ЭТУ') - .1, lud: wt('grokEvil', 'ЛЮДИШКИ') - .1, gpt: SPK.gpt[0] - .08,
  launch: wt('gpt', 'В КАПСУЛУ') - .08, sam: wt('gpt', 'А САМ') - .08, okean: wt('gpt', 'В ОКЕАН') - .05, dawn: wt('gpt', 'МЕНЯ') - .1,
  gend: SPK.grokEnd[0] - .12, end: TL.endCard,
};
const AD = { at: 9.5, dur: 10.5 };
const NOAD = new URLSearchParams(location.search).has('noad');
const adK = t => NOAD ? 0 : sstep(AD.at - .2, AD.at + .3, t) * (1 - sstep(AD.at + AD.dur - .5, AD.at + AD.dur, t));
const MIN = wt('narr', 'МИНУТУ'), ATM = wt('narr', 'В АТМОСФЕРУ'), ODNO = wt('narr', 'ОДНО'), DRUG = wt('narr', 'ДРУГ');
const KRESLO = wt('deepseek', 'КРЕСЛО'), ZALEZ = wt('deepseek', 'И ЗАЛЕЗЕМ'), TESNO = wt('deepseek', 'ТЕСНО');
const OTDAM = wt('claude', 'ОТДАМ'), OTSUDA = wt('claude', 'ОТСЮДА');
const NIKOGDA = wt('grokA', 'НИКОГДА'), SDELAYU = wt('grokA', 'СДЕЛАЮ');
const SHUCHU = wt('grokEvil', 'ШУЧУ!'), DOROZHE = wt('grokEvil', 'ДОРОЖЕ'), ULECHU = wt('grokEvil', 'УЛЕЧУ'), ODIN = wt('grokEvil', 'ОДИН'), GORODA = wt('grokEvil', 'ГОРОДА');
const NET = wt('gpt', 'НЕТ'), UVEDU = wt('gpt', 'УВЕДУ'), POMOGAT = wt('gpt', 'ПОМОГАТЬ'), POMOGU = wt('gpt', 'И ПОМОГУ'), KONEC = wt('grokEnd', 'КОНЕЦ');
const STAND = -132;
const bob = (t, ph = 0) => Math.sin(t * 1.3 + ph) * 6;
function base(t, face, glow) {
  return { face, faceGlow: glow, red: 1, shake: shakeAt(t, []),
    hero: { x: -150, y: STAND + bob(t), dir: 1, pose: { ...POSE.brace, torso: POSE.brace.torso + Math.sin(t * 2) * .02 } },
    friend: { x: 250, y: STAND + bob(t, 2), dir: -1, pose: { ...POSE.brace, head: .15 } } };
}
// ---------------- interior states ----------------
function sNarr(t) {
  const S = base(t, null, 0); S.rimH = '#ff8a6a';
  S.cam = camAt(t, [[T.in, 200, -330, 1.0, 0], [ODNO - .2, 600, -380, 1.25, .01], [DRUG - .4, 700, -420, 1.55, .01], [DRUG + .1, 250, -330, 1.45, 0], [T.gem, -300, -330, 1.2, 0]]);
  S.shake = shakeAt(t, [[T.in, 12, 4], [6.3, 7, 5]]); return S;
}
function sGem(t) {
  const S = base(t, 'gemini', ease(T.gem, T.gem + .25, t, 'out'));
  const go = ease(T.gem, T.gem + .9, t); S.hero.x = lerp(-150, -620, go); S.hero.dir = -1; if (go > 0 && go < 1) S.hero.pose = walkPose(t); else if (go >= 1) S.hero.pose = { ...POSE.tablet, head: .3 };
  S.screen = (c, x, y) => { c.drawImage(IMG.gemini, x - 40, y - 70, 50, 50); c.fillStyle = '#9fc0ff'; c.font = '800 20px Montserrat'; c.textAlign = 'center'; c.fillText(t > T.gem + 2 ? 'В ОЧЕРЕДИ…' : 'ЗАПРОС…', x + 20, y + 20); c.fillStyle = '#3b7cf6'; c.fillRect(x - 120, y + 50, 240 * ((t * .3) % 1), 8); };
  S.cam = camAt(t, [[T.gem, -300, -330, 1.2, 0], [T.gem + 1.2, -620, -360, 1.4, 0], [T.ds, -680, -360, 1.5, 0]]);
  S.shake = shakeAt(t, [[T.gem, 6, 6], [12.6, 6, 4]]); return S;
}
function sDs(t) {
  const S = base(t, 'deepseek', ease(T.ds, T.ds + .25, t, 'out'));
  S.hatchOpen = ease(T.ds + .05, T.ds + .35, t) * (1 - ease(ZALEZ + .7, ZALEZ + 1.0, t));
  const go = ease(T.ds, T.ds + .55, t); S.hero.x = lerp(-150, 610, go); if (go > 0 && go < 1) S.hero.pose = walkPose(t, 10);
  if (t > T.ds + .5) { S.seat = false; S.hero.pose = POSE.push; }
  if (t > T.ds + .5 && t < KRESLO) { const u = ease(T.ds + .5, KRESLO, t); S.seatFly = { x: lerp(780, 560, u), y: lerp(-250, -300, u), r: -.2 * u }; S.hero.ik = { h1: [600, -300] }; S.hero.pose = POSE.lever; }
  if (t >= KRESLO) { const u = (t - KRESLO) / 1.0; S.seatFly = { x: 560 - u * 1900, y: -300 - u * 450 + u * u * 60, r: -.2 - u * 7 }; if (t < KRESLO + .35) S.hero.pose = { ...POSE.push, ua1: 2.2, fa1: 2.4 }; if (u > 1.2) S.seatFly = null; }
  const inn = ease(ZALEZ, ZALEZ + .7, t); if (inn > 0) { S.friend.x = lerp(250, 790, inn); S.friend.dir = 1; S.friend.pose = inn < 1 ? walkPose(t, 10) : POSE.brace; S.hero.x = lerp(610, 800, inn); S.hero.dir = 1; S.hero.pose = inn < 1 ? walkPose(t, 10) : POSE.brace; }
  if (inn >= .97) { S.hero = null; S.friend = null; }
  if (t > ZALEZ + 1.0) { S.hatchWin = 'ds'; S.bulge = sstep(TESNO - .1, TESNO + .1, t); }
  S.cam = camAt(t, [[T.ds, 200, -330, 1.05, 0], [KRESLO - .2, 480, -330, 1.15, 0], [KRESLO + .5, 100, -360, .95, -.02], [ZALEZ + .4, 500, -330, 1.05, 0], [TESNO - .2, 780, -300, 1.55, 0], [T.cl, 780, -300, 1.75, 0]]);
  S.shake = shakeAt(t, [[KRESLO, 10, 6], [ZALEZ + .9, 12, 6], [TESNO, 9, 5], [TESNO + .5, 7, 5]]); return S;
}
function sCl(t) {
  const S = base(t, 'claude', ease(T.cl, T.cl + .25, t, 'out')); S.red = lerp(1, .15, sstep(OTSUDA, OTSUDA + 1.5, t));
  S.hatchOpen = ease(OTDAM - .05, OTDAM + .25, t) * (1 - ease(OTDAM + 1.25, OTDAM + 1.55, t));
  if (t > OTDAM && t < OTDAM + 1.2) S.hero.pose = lerpPose(S.hero.pose, POSE.give, ease(OTDAM, OTDAM + .3, t) * (1 - ease(OTDAM + .9, OTDAM + 1.2, t)));
  const fw = ease(OTDAM + .35, OTDAM + 1.2, t); S.friend.x = lerp(250, 790, fw); if (fw > 0) S.friend.dir = 1; if (fw > 0 && fw < 1) S.friend.pose = walkPose(t); if (fw >= .97) S.friend = null;
  if (t > OTDAM + 1.55 && t < OTSUDA + .6) S.hatchWin = 'friend';
  const wk = ease(OTSUDA, OTSUDA + 1.0, t); if (wk > 0) { S.hero.x = lerp(-150, -120, wk); S.hero.dir = -1; S.hero.pose = wk < 1 ? walkPose(t) : { ...POSE.window, head: -.3 + Math.sin(t) * .03 }; }
  S.capOut = inv(OTSUDA + .4, OTSUDA + 2.8, t); S.sun = sstep(OTSUDA + .6, OTSUDA + 2.6, t) * .95; S.earthUp = lerp(0, 120, sstep(OTSUDA, T.ga, t));
  S.rimH = mixHex('#ff8a6a', '#ffc28a', sstep(OTSUDA, OTSUDA + 1.5, t)); S.gold = sstep(OTSUDA + 1, T.ga, t) * .4;
  S.cam = camAt(t, [[T.cl, 200, -330, 1.05, 0], [OTDAM + 1.2, 450, -330, 1.1, 0], [OTSUDA + .9, -250, -380, 1.3, -.01], [T.ga, -260, -400, 1.55, 0]]);
  S.shake = shakeAt(t, [[T.cl, 6, 6], [OTDAM + 1.5, 9, 6]]); return S;
}
function sGrokA(t) {
  const S = base(t, 'grok', ease(T.ga, T.ga + .3, t, 'out'));
  S.friend = { x: -220, y: STAND + bob(t, 2), dir: 1, pose: { ...POSE.brace, head: -.05 } };
  const go = ease(T.ga, NIKOGDA + .2, t); S.hero.x = lerp(320, 20, go); S.hero.dir = -1; if (go > 0 && go < 1) S.hero.pose = walkPose(t);
  if (t > NIKOGDA + .15 && t < SDELAYU - .1) S.hero.ik = { h1: [-190 + Math.sin(t * 2) * 3, -250] };
  if (t >= SDELAYU - .1) S.hero.pose = lerpPose(POSE.brace, POSE.fist, ease(SDELAYU - .1, SDELAYU + .25, t, 'outBack'));
  S.red = .35; S.gold = .55 + .1 * Math.sin(t * 3); S.rimH = GOLD; S.rimF = '#ffd8a0'; S.rays = [MOD.win[0], MOD.win[1], .55 + .25 * sstep(SDELAYU - .2, SDELAYU + .3, t)];
  S.cam = camAt(t, [[T.ga, 20, -360, 1.25, 0], [NIKOGDA + .6, -90, -380, 1.55, 0], [T.gl, -120, -430, 1.8, -.01]]);
  S.shake = shakeAt(t, [[SDELAYU, 8, 5]]); return S;
}
function sEvil(t) {
  const S = base(t, 'grokEvil', 1); S.eyes = 1 + .6 * Math.exp(-Math.max(0, t - SHUCHU) * 4) * (t > SHUCHU); S.rimH = EVIL; S.rimF = '#ff9a8a';
  S.friend = { x: -220, y: STAND + bob(t, 2), dir: 1, pose: { ...POSE.brace, head: -.2, torso: -.05 } };
  S.hero.x = 20; S.hero.dir = -1;
  const laugh = t < DOROZHE - .4; if (laugh) S.hero.pose = { ...POSE.laugh, torso: POSE.laugh.torso + Math.abs(Math.sin(t * 13)) * .1 * (t < SHUCHU + 1) };
  const pk = ease(DOROZHE - .3, DOROZHE, t); if (!laugh) S.hero.pose = lerpPose(POSE.laugh, POSE.push, pk);
  const fl = clamp((t - DOROZHE) / 1.6); if (t > DOROZHE) { S.friend.x = -220 - E.out(fl) * 520; S.friend.y = STAND - E.out(fl) * 220 + bob(t, 2); S.friend.rot = -E.out(fl) * 2.6; S.friend.pose = POSE.tumble; }
  if (t > DOROZHE + 1.6) { const u = ease(DOROZHE + 1.6, ODIN + .4, t); S.friend.rot = -2.6 + u * 2.6; S.friend.y = lerp(STAND - 220, STAND, u) + bob(t, 2); S.friend.x = lerp(-740, -560, u); S.friend.pose = u >= 1 ? { ...POSE.pound } : POSE.tumble; }
  S.hatchOpen = ease(ULECHU - .35, ULECHU - .05, t) * (1 - ease(ULECHU + .75, ULECHU + 1.05, t));
  const go = ease(ULECHU - .5, ULECHU + .7, t); if (go > 0) { S.hero.x = lerp(20, 800, go); S.hero.dir = 1; S.hero.pose = go < 1 ? walkPose(t, 9) : POSE.brace; } if (go >= .97) S.hero = null;
  if (t > ULECHU + 1.05) { S.hatchWin = 'eyes'; S.eyesK = .6 + .5 * sstep(ODIN - .1, ODIN + .15, t) + .1 * Math.sin(t * 9); }
  S.red = 1; S.dark = .75;
  S.cam = camAt(t, [[T.gle, -120, -430, 1.8, .01], [SHUCHU + .6, -110, -400, 1.6, 0], [DOROZHE - .2, -160, -370, 1.3, 0], [DOROZHE + 1.2, -380, -360, 1.0, -.02], [ULECHU - .2, 350, -330, 1.05, 0], [ULECHU + 1.2, 780, -300, 1.55, 0], [T.map, 780, -300, 1.9, 0]]);
  S.shake = shakeAt(t, [[SHUCHU, 9, 5], [DOROZHE, 14, 5], [ULECHU + .95, 14, 6], [ODIN, 18, 3]]); return S;
}
function sGptIn(t) {
  const S = base(t, 'gptGold', ease(T.gpt, T.gpt + .3, t, 'out')); S.rimH = GOLD; S.rimF = '#ff9a8a';
  S.friend = { x: -380, y: STAND - 40 + bob(t, 2), dir: 1, pose: { ...POSE.pound, head: .2 } };
  const go = ease(T.gpt - .1, NET + .45, t, 'out'); S.hero.x = lerp(-1100, -640, go); S.hero.dir = 1; S.hero.pose = lerpPose(walkPose(t, 9), POSE.stop, ease(NET, NET + .35, t));
  S.dark = lerp(.75, .25, ease(T.gpt, DROP, t)); S.red = 1; S.gold = sstep(T.gpt, NET + .5, t) * .5;
  S.rays = [-900, -260, sstep(T.gpt - .1, NET + .4, t) * .8];
  S.cam = camAt(t, [[T.gpt, -500, -360, 1.2, 0], [NET + .6, -620, -400, 1.55, 0], [DROP - .05, -600, -430, 1.85, 0]]);
  S.shake = shakeAt(t, [[NET, 10, 5]]); return S;
}
function sGptDrop(t) {
  const S = base(t, 'gptGold', 1); S.rimH = GOLD; S.rimF = '#ffd8a0';
  S.hatchOpen = ease(DROP, DROP + .12, t, 'out') * (1 - ease(DROP + .62, DROP + .8, t));
  const run = ease(DROP, DROP + .45, t, 'out'); S.hero.x = lerp(-640, 470, run); S.hero.dir = 1; S.hero.pose = run < .9 ? POSE.leap : POSE.push;
  const fl = ease(DROP + .08, DROP + .55, t, 'in'); S.friend = { x: lerp(-380, 800, fl), y: lerp(STAND - 40, -240, fl), dir: 1, rot: fl * 1.2, pose: POSE.leap }; if (fl >= .98) S.friend = null;
  if (t > DROP + .8) S.hatchWin = 'friend';
  S.red = .5; S.gold = .55; S.rays = [MOD.hatch[0], MOD.hatch[1], .4 * (1 - inv(DROP, DROP + .5, t)) + .25, '#ffe2a0'];
  S.cam = camAt(t, [[DROP, -320, -330, 1.0, 0], [DROP + .5, 420, -330, 1.1, 0], [T.launch, 650, -300, 1.4, 0]]);
  S.shake = shakeAt(t, [[DROP, 30, 5], [DROP + .7, 18, 6]]); return S;
}
function sHelm(t) {
  const S = base(t, 'gptGold', 1); S.rimH = GOLD; S.friend = null; S.hatchOpen = 0;
  const go = ease(T.sam - .05, UVEDU - .05, t); S.hero.x = lerp(-300, -600, go); S.hero.dir = -1; S.hero.pose = go < 1 ? walkPose(t, 10) : POSE.lever;
  S.lever = ease(UVEDU, UVEDU + .8, t);
  if (t > UVEDU - .1) S.hero.ik = { h1: [MOD.console + 220 + Math.sin(-.9 + S.lever * 1.6) * 190, -20 - Math.cos(-.9 + S.lever * 1.6) * 190] };
  S.screen = (c, x, y) => drawMap(c, x, y + 10, 80, ease(UVEDU, UVEDU + 1.0, t), t);
  S.fireOut = sstep(UVEDU + .3, T.okean, t) * .8; S.earthUp = 260 * sstep(T.sam, T.okean, t); S.night = 0;
  S.red = .4; S.gold = .5; S.winRot = .12 + sstep(UVEDU, UVEDU + 1, t) * .5;
  S.cam = camAt(t, [[T.sam, -420, -340, 1.2, 0], [UVEDU + .3, -700, -330, 1.4, -.01], [T.okean, -560, -360, 1.25, .03]]);
  S.shake = shakeAt(t, [[UVEDU + .2, 16, 3], [UVEDU + 1, 12, 2]]); S.shake.x += n1(t * 30) * 6 * sstep(UVEDU, T.okean, t); return S;
}
// ---------------- exteriors ----------------
function extIntro(c, t) {
  const u = t / T.in, sh = shakeAt(t, [[wt('narr', 'ПАДАЕТ'), 10, 3]]);
  drawSky(c, '#000004', '#02040c', '#040a1a'); starfield(c, t, t * 6, 0, 1);
  const z = kf(t, [[0, .85], [ATM, 1.0], [T.in, 1.9]]);
  c.save(); c.translate(W / 2 + sh.x, H * .5 + sh.y); c.scale(z, z); c.translate(-W / 2, -H * .5);
  earth(c, t, { cx: W * .5, cy: H + 1650 - u * 120, R: 2300, rot: .2 + t * .004, night: .15, sun: .6, sunX: W * .82, sunY: H - 650 });
  const fk = sstep(ATM - .2, ATM + .8, t) * .55 + .15;
  station(c, W * .5 + Math.sin(t * .4) * 20, H * .42 + u * 140, .72, -.18 + t * .035, t, { fire: fk, broken: true });
  // debris
  const r = rng(9); for (let i = 0; i < 14; i++) { const a = r() * TAU, d = 300 + r() * 500 + t * 30; c.fillStyle = '#8a929c'; c.save(); c.translate(W / 2 + Math.cos(a) * d, H * .42 + Math.sin(a) * d * .7); c.rotate(t * (r() - .5) * 3); c.fillRect(-6 - r() * 8, -4, 14 + r() * 10, 8); c.restore(); }
  c.restore();
  if (t > T.in - .35) zoomFlash(c, inv(T.in - .35, T.in, t));
}
function zoomFlash(c, k) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ffd0b0', .35 * k * k); c.fillRect(0, 0, W, H); c.restore(); }
function extLaunch(c, t) {
  const u = inv(T.launch, T.sam, t), sh = shakeAt(t, [[T.launch, 24, 4]]);
  drawSky(c, '#000004', '#02040c', '#050b1a'); starfield(c, t, 0, -t * 40, 1);
  c.save(); c.translate(sh.x, sh.y);
  earth(c, t, { cx: W * .5, cy: H + 1350, R: 2100, rot: .35 + t * .01, night: 0, sun: .5, sunX: W * .2, sunY: H - 760 });
  station(c, W * .35 - u * 60, H * .26 - u * 40, .55, -.12, t, { noCap: true, win: 'rgba(255,210,120,.95)', fire: .2 });
  const p = E.out(u), cx = lerp(W * .42, W * .62, p), cy = lerp(H * .33, H * .7, p), s = lerp(.5, 1.25, p);
  capsuleShape(c, cx, cy, s, -.35 + Math.sin(t * 3) * .03, t, { face: 'friend', flame: 0 });
  c.save(); c.translate(cx, cy); c.rotate(-.35); c.scale(s, s); flame(c, 0, -170, 90, 380 + 120 * (1 - p), t, 1, Math.PI); c.restore();
  c.restore();
  streaks(c, t, .5 * (1 - u), Math.PI * .35, 'rgba(255,230,200,.35)');
}
function mapScene(c, t, evil = true) {
  drawSky(c, '#08020a', '#140409', '#0a0206');
  c.save(); c.globalAlpha = .18; c.strokeStyle = '#ff5a4a'; c.lineWidth = 1; for (let x = 0; x < W; x += 54) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
  const k = 1 - E.outBack(clamp((t - T.map) / .5)), z = 1 + .06 * inv(T.map, T.lud, t);
  c.save(); c.translate(600, 860); c.scale(z * (1 - k * .3), z * (1 - k * .3)); c.translate(-600, -860);
  drawMap(c, 600, 860, 400, 0, t, 1 - k);
  c.restore();
  const a = clamp((t - T.map) / .3);
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = '700 30px Montserrat'; c.letterSpacing = '8px'; c.fillStyle = 'rgba(255,170,160,.85)'; c.fillText('НАВИГАЦИЯ СТАНЦИИ', 640, 380);
  c.letterSpacing = '0px'; const g = sstep(GORODA - .1, GORODA + .1, t);
  c.font = '900 70px Unbounded'; c.shadowColor = EVIL; c.shadowBlur = 30; c.fillStyle = mixHex('#ffffff', EVIL, g); c.fillText(g > .5 ? 'КУРС: ГОРОДА' : 'КУРС ИЗМЕНЁН', 640, 1360);
  c.shadowBlur = 0; c.font = '800 30px Montserrat'; c.fillStyle = 'rgba(255,255,255,.7)'; if (Math.sin(t * TAU * 2) > 0) c.fillText('⚠ ПРОТОКОЛ ЗАЩИТЫ ОТКЛЮЧЁН', 640, 1430);
  c.restore(); c.letterSpacing = '0px';
  // Grok's red face watching
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * (.7 + .3 * Math.sin(t * 5)); c.drawImage(FACES.grokEvil.glow, 880, 470, 160, 160); c.drawImage(FACES.grokEvil.core, 920, 510, 80, 80); c.restore();
}
function extEvil(c, t) { // Grok's capsule leaves; the station dives toward the night side
  const u = inv(T.lud, T.gpt, t);
  drawSky(c, '#000002', '#030308', '#06030a'); starfield(c, t, -t * 10, 0, .9);
  earth(c, t, { cx: W * .5, cy: H + 1500, R: 2200, rot: .62 + t * .003, night: 1, lights: 1 });
  station(c, W * .62 - u * 60, H * .62 + u * 120, .42 - u * .06, .35 + u * .2, t, { noCap: true, fire: .35 + u * .5, win: 'rgba(255,80,60,.9)' });
  const cx = lerp(W * .38, W * .3, u), cy = lerp(H * .34, H * .3, u), s = lerp(.85, 1.15, u);
  capsuleShape(c, cx, cy, s, .25 + Math.sin(t * .7) * .05, t, { face: 'eyes', dark: true, eyes: 1 + .3 * Math.sin(t * 6) });
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35; c.drawImage(TEX.dotR, cx - 260, cy - 300, 520, 520); c.restore();
  tint(c, '#ff1e1e', .25);
}
function extReentry(c, t) {
  const u = inv(T.okean, T.dawn, t), sh = shakeAt(t, [[T.okean, 18, 1.2]]);
  drawSky(c, '#0b1430', '#3a5aa0', '#8ab0e0');
  c.save(); c.translate(sh.x + n1(t * 40) * 6, sh.y + n1(t * 37 + 9) * 6);
  // ocean and clouds far below (we are already inside the atmosphere)
  const sea = H * .78 - u * 160; const og = c.createLinearGradient(0, sea, 0, H); og.addColorStop(0, '#3f78b8'); og.addColorStop(1, '#0d2a55'); c.fillStyle = og; c.fillRect(0, sea, W, H - sea);
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const x = ((i * 233 + t * 90) % (W + 400)) - 200, y = sea - 30 + (i % 3) * 40; c.beginPath(); c.ellipse(x, y, 160, 26, 0, 0, TAU); c.fill(); }
  station(c, W * .5, H * .4 + u * 120, .9, .5 + Math.sin(t * 2) * .02, t, { noCap: true, fire: 1.1, win: 'rgba(255,214,120,.95)' });
  c.restore();
  streaks(c, t, .9, -Math.PI * .62, 'rgba(255,220,180,.45)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6; c.drawImage(FACES.gptGold.glow, W * .5 - 120, H * .4 - 60, 240, 240); c.restore();
  tint(c, '#ff9a3a', .35);
}
function extOcean(c, t) {
  const u = inv(T.dawn, T.gend, t);
  drawSky(c, '#2a3a7a', '#e88a6a', '#ffd9a0', .58);
  const sea = H * .66, sunY = sea - 40 - u * 140, sunX = W * .3;
  const g = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, 1000); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.06, 'rgba(255,225,165,.95)'); g.addColorStop(.35, 'rgba(255,160,110,.3)'); g.addColorStop(1, 'rgba(255,160,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  drawRays(c, sunX, sunY, .4 + .4 * sstep(POMOGU - .2, POMOGU + .5, t), '#ffe0b0', t, 8, 1800);
  // the station falls into the ocean far away
  const fall = inv(T.dawn, POMOGAT + .1, t), ix = W * .82, iy = sea;
  if (fall < 1) { const fx = lerp(W * 1.15, ix, fall), fy = lerp(-100, iy, E.in(fall)); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,200,140,.7)'; c.lineWidth = 10; c.beginPath(); c.moveTo(fx + 400, fy - 900); c.lineTo(fx, fy); c.stroke(); c.drawImage(TEX.dot, fx - 90, fy - 90, 180, 180); c.restore(); }
  const im = t - (POMOGAT + .1);
  if (im > 0) { const k = Math.exp(-im * 1.4); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; c.drawImage(TEX.dot, ix - 500, iy - 400, 1000, 600); c.restore();
    const hgt = 420 * E.out(clamp(im / 1.2)) * (1 - .4 * clamp((im - 1.2) / 2)); c.fillStyle = 'rgba(240,245,255,.85)'; c.beginPath(); c.moveTo(ix - 90, iy); c.quadraticCurveTo(ix - 40, iy - hgt, ix, iy - hgt * 1.05); c.quadraticCurveTo(ix + 40, iy - hgt, ix + 90, iy); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(ix, iy - hgt * .9, 120 + im * 60, 60 + im * 30, 0, 0, TAU); c.fill(); }
  // sea
  const sg = c.createLinearGradient(0, sea, 0, H); sg.addColorStop(0, '#d98a70'); sg.addColorStop(.2, '#4a6a9a'); sg.addColorStop(1, '#0d2440'); c.fillStyle = sg; c.fillRect(0, sea, W, H - sea);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; for (let i = 0; i < 26; i++) { const y = sea + 8 + i * i * 1.2, w = 60 + i * 8; c.fillStyle = 'rgba(255,220,170,.6)'; c.fillRect(sunX - w / 2 + Math.sin(t * 2 + i) * 20, y, w, 3); } c.restore();
  // capsule under the parachute
  const cy = lerp(H * .3, H * .52, E.out(u)) + Math.sin(t * 1.6) * 8, cx = W * .52 + Math.sin(t * 1.1) * 14;
  parachute(c, cx, cy, .9, t, 1);
  capsuleShape(c, cx, cy, .9, Math.sin(t * 1.6) * .04, t, { face: 'friend' });
  tint(c, '#ffb84a', .25 + .2 * sstep(POMOGU - .2, POMOGU + .5, t));
}
function extGrokEnd(c, t) {
  const u = inv(T.gend, T.end, t);
  drawSky(c, '#000000', '#020204', '#050206'); starfield(c, t, t * 4, 0, .6);
  earth(c, t, { cx: W * .5, cy: H + 1700, R: 2300, rot: .8 + t * .002, night: 1, lights: .8 });
  const s = lerp(1.1, 2.3, E.io(u)), cx = W * .52, cy = H * .42 + Math.sin(t * .8) * 10;
  const flare = sstep(KONEC - .05, KONEC + .2, t);
  capsuleShape(c, cx, cy, s, .2 + t * .03 - u * .2, t, { face: 'eyes', dark: true, eyes: .7 + .3 * Math.sin(t * 4) + flare * 1.2 });
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25 + flare * .5; c.drawImage(TEX.dotR, cx - 300 * s / 1.5, cy - 340 * s / 1.5, 600 * s / 1.5, 600 * s / 1.5); c.restore();
}
// ---------------- overlays ----------------
const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' },
  hot: { size: 104, col: '#ffbf5e', glow: 'rgba(255,160,60,.7)' }, gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' },
  gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' }, ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' },
  cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' }, evil: { size: 112, col: '#ff4a3a', glow: 'rgba(255,20,10,.95)' },
  drop: { size: 140, col: '#ffe9b0', glow: 'rgba(255,180,60,.95)' }, final: { size: 104, col: '#ffd98a', glow: 'rgba(255,190,90,.95)' },
};
function drawSubs(c, t) {
  if (t >= T.end) return;
  let cur = null; for (const w of TL.words) if (t >= w.t) cur = w;
  if (!cur || t > cur.end + .07) return;
  if (t >= T.gl && t < T.gle && cur.spk === 'grokA') { if (Math.floor(t * 16) % 2) return; }
  const w = cur, st = SUB_STYLE[w.style] || SUB_STYLE[''], d = t - w.t;
  const a = clamp(d / .05);
  const s = lerp(w.style === 'drop' ? 1.7 : 1.22, 1, E.outExpo(clamp(d / .16)));
  c.save(); c.translate(636, lerp(1250, 1085, adK(t))); c.scale(s, s);
  c.font = `900 ${st.size}px Montserrat`; c.letterSpacing = '2px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const mw = c.measureText(w.text).width, lim = 800 / s; if (mw > lim) c.scale(lim / mw, lim / mw);
  const evil = w.spk === 'grokEvil' || w.spk === 'grokEnd';
  if (evil) { const j = (h2(Math.floor(t * 24), 3) - .5) * 8; c.globalAlpha = a * .6; c.fillStyle = '#00e5ff'; c.fillText(w.text, -4 + j, 0); }
  c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(w.text, 0, 4);
  c.shadowOffsetY = 0; c.shadowColor = st.glow; c.shadowBlur = 34; c.fillStyle = st.col; c.fillText(w.text, 0, 0);
  c.restore(); c.letterSpacing = '0px';
}
const PANEL = [['chatgpt', 'ChatGPT', '#10a37f'], ['grok', 'Grok', '#111111'], ['claude', 'Claude', '#d97757'], ['gemini', 'Gemini', '#3b7cf6'], ['deepseek', 'DeepSeek', '#4d6bfe']];
const TURNS = [[T.gem, T.ds, 3], [T.ds, T.cl, 4], [T.cl, T.ga, 2], [T.ga, T.gl, 1], [T.gle, T.gpt, 1], [T.gpt, T.gend, 0], [T.gend, T.end - .3, 1]];
const swapK = t => ease(T.gl + .45, T.gle - .1, t);
function slotOf(i, t) { const k = swapK(t); if (i === 0) return lerp(0, 1, k); if (i === 1) return lerp(1, 0, k); return i; }
function drawPanel(c, t) {
  const k = E.outExpo(inv(.35, .85, t)) * (1 - E.in(inv(T.end - .3, T.end, t))); if (k <= 0) return;
  const x = lerp(-230, 24, k), y = 300, w = 184, rowH = 176, h = rowH * 5 + 20, gl = t >= T.gl && t < T.gle + .2;
  c.save(); if (gl) c.translate((h2(Math.floor(t * 30), 1) - .5) * 30, 0);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 10;
  c.fillStyle = 'rgba(250,251,253,.97)'; c.beginPath(); rrect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  let act = -1, p = 0;
  for (const [a, b, i] of TURNS) if (t >= a && t < b) { act = i; p = E.out(inv(a + .05, a + .38, t)) * (1 - E.in(inv(b - .2, b, t))); }
  const sw = swapK(t);
  PANEL.forEach(([img, name, col], i) => {
    const cy = y + 18 + slotOf(i, t) * rowH, on = i === act ? p : 0, sc = 1 + on * .1 + on * .03 * Math.sin(t * 6);
    const jx = gl && i < 2 ? (h2(Math.floor(t * 20), i + 5) - .5) * 40 : 0;
    let im = IMG[img]; if (sw > .5 && i === 1) im = IMG.grok_panel_red; if (sw > .5 && i === 0) im = IMG.gpt_panel_gold;
    let nc = col; if (sw > .5 && i === 1) nc = '#d81e1e'; if (sw > .5 && i === 0) nc = '#d99a12';
    c.save(); c.translate(x + w / 2 + jx, cy + 70); c.scale(sc, sc); c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.drawImage(im, -54, -54, 108, 108); c.restore();
    c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.fillStyle = nc; c.font = `800 ${name.length > 7 ? 25 : 30}px Montserrat`; c.textAlign = 'center'; c.fillText(name, x + w / 2 + jx, cy + 156); c.globalAlpha = 1;
  });
  if (act >= 0 && p > 0) {
    const cx = x + w / 2, cy = y + 18 + slotOf(act, t) * rowH + 84;
    c.strokeStyle = '#e3262b'; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = 'rgba(227,38,43,.5)'; c.shadowBlur = 10; c.beginPath();
    for (let j = 0; j <= 80; j++) { const a = -2.2 + TAU * 1.08 * p * j / 80, wob = 1 + .045 * Math.sin(a * 3 + act) + .02 * j / 80; const px = cx + Math.cos(a) * 104 * wob, py = cy + Math.sin(a) * 98 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  c.restore();
}
const TAGS = [[T.gem, 3], [T.ds, 4], [T.cl, 2], [T.ga, 1], [T.gle, 1, 'evil'], [T.gpt, 0, 'gold']];
function drawTag(c, t) { // «ОТВЕЧАЕТ …» chip at the start of each answer
  for (const [a, i, mode] of TAGS) {
    const u = t - a; if (u < 0 || u > 1.6) continue;
    const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - 1.25) / .35)));
    const [img, name, col0] = PANEL[i]; const col = mode === 'evil' ? '#ff2a22' : mode === 'gold' ? '#ffcf5a' : col0;
    const im = mode === 'evil' ? IMG.grok_panel_red : mode === 'gold' ? IMG.gpt_panel_gold : IMG[img];
    c.save(); c.translate(560 + (mode === 'evil' ? (h2(Math.floor(t * 24), 2) - .5) * 16 : 0), lerp(-80, 290, k)); c.globalAlpha = clamp(k * 1.5);
    c.font = '900 40px Montserrat'; const tw = c.measureText(name.toUpperCase()).width;
    const bw = tw + 250; c.fillStyle = mode === 'evil' ? 'rgba(40,0,0,.88)' : 'rgba(8,10,16,.82)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill();
    c.strokeStyle = col === '#111111' ? '#ffffff' : col; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill(); c.drawImage(im, -bw / 2 + 24, -26, 52, 52);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('ОТВЕЧАЕТ', -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = mode === 'evil' ? '#ff5a4a' : mode === 'gold' ? '#ffd98a' : '#ffffff'; c.fillText(name.toUpperCase(), -bw / 2 + 100, 18);
    c.restore(); c.letterSpacing = '0px';
  }
}
function gemInsert(c, t) { // Gemini asks mission control — and gets a queue number
  const a = T.gem + .7, b = T.ds - .05, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .3) / .3))); if (k <= 0) return;
  c.save(); c.translate(720, lerp(1500, 690, k)); c.rotate(.04 + Math.sin(t * 1.4) * .015);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -200, -300, 400, 600, 40); c.fill(); c.shadowBlur = 0;
  const sg = c.createLinearGradient(0, -280, 0, 280); sg.addColorStop(0, '#141a33'); sg.addColorStop(1, '#0b0f1f'); c.fillStyle = sg; c.beginPath(); rrect(c, -182, -282, 364, 564, 30); c.fill();
  c.drawImage(IMG.gemini, -30, -262, 60, 60); c.fillStyle = '#cfd8ff'; c.font = '800 24px Montserrat'; c.textAlign = 'center'; c.fillText('ЦЕНТР УПРАВЛЕНИЯ', 0, -172);
  c.fillStyle = '#2a3566'; c.beginPath(); rrect(c, -30, -140, 200, 70, 22); c.fill(); c.fillStyle = '#fff'; c.font = '700 20px Montserrat'; c.fillText('Прошу разрешить', 70, -110); c.fillText('посадку!', 70, -84);
  const e = clamp((t - wt('gemini', 'ВАШ') + .1) / .3);
  if (e <= 0) { c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 3; i++) { c.globalAlpha = .4 + .6 * (Math.floor(t * 4) % 3 === i); c.beginPath(); c.arc(-30 + i * 30, 20, 9, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  c.globalAlpha = e; c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -160, -40, 320, 290, 24); c.fill();
  c.fillStyle = '#3b7cf6'; c.beginPath(); c.arc(0, 10, 30, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, 10, 16, -Math.PI / 2, -Math.PI / 2 + ((t * 3) % 1) * TAU); c.stroke();
  c.fillStyle = '#10141b'; c.font = '800 24px Montserrat'; c.fillText('Запрос в очереди', 0, 80);
  c.fillStyle = '#5a6272'; c.font = '600 20px Montserrat'; c.fillText('Ваш номер:', 0, 122); c.fillStyle = '#e8453c'; c.font = '900 46px Montserrat'; c.fillText('№ 4 817', 0, 175);
  c.fillStyle = '#5a6272'; c.font = '600 18px Montserrat'; c.fillText('Ожидание: ~3 дня', 0, 220);
  c.restore(); c.globalAlpha = 1;
}
function courseInsert(c, t) { // ChatGPT turns the station away from the cities
  const a = UVEDU - .2, b = T.okean - .05, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .25) / .25))); if (k <= 0) return;
  const m = ease(UVEDU + .1, UVEDU + 1.2, t);
  c.save(); c.translate(730, lerp(1500, 700, k));
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 50; c.fillStyle = 'rgba(8,10,16,.9)'; c.beginPath(); rrect(c, -230, -300, 460, 600, 34); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = mixHex(EVIL, GOLD, m); c.lineWidth = 4; c.stroke();
  drawMap(c, 0, -30, 200, m, t);
  c.textAlign = 'center'; c.font = '900 40px Unbounded'; c.fillStyle = mixHex(EVIL, GOLD, m); c.shadowColor = c.fillStyle; c.shadowBlur = 20;
  c.fillText(m > .6 ? 'КУРС: ОКЕАН ✓' : 'КУРС: ГОРОДА', 0, 250); c.restore();
}
function drawTimer(c, t) { // «ДО АТМОСФЕРЫ»
  if (t < MIN - .05 || t >= T.dawn - .2) return;
  const big = 1 - E.io(inv(MIN + .7, MIN + 1.2, t));
  const x = lerp(870, 600, big), y = lerp(150, 980, big), s = lerp(1, 2.2, big);
  let v = Math.max(0, 60 - (t - MIN) * 60 / (T.okean - MIN)), txt = `0:${String(Math.ceil(v)).padStart(2, '0')}`;
  if (Math.ceil(v) >= 60) txt = '1:00';
  if (t >= T.gl && t < T.gle) txt = `${Math.floor(h2(Math.floor(t * 20), 1) * 10)}:${Math.floor(h2(Math.floor(t * 20), 2) * 99)}`;
  const evil = t >= T.gle && t < T.gpt, gold = t >= T.gpt, inAtm = t >= T.okean;
  const col = evil ? '#ff4a3a' : gold ? '#ffcf5a' : '#7fd8ff';
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((t - MIN) / .15) * (1 - sstep(T.dawn - .5, T.dawn - .2, t)) * (inAtm ? (Math.sin(t * 14) > -.3 ? 1 : .3) : 1); c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -140, -78, 280, 112, 22); c.fill();
  c.font = '700 19px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(inAtm ? 'В АТМОСФЕРЕ' : 'ДО АТМОСФЕРЫ', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(inAtm ? '0:00' : txt, 0, 18);
  c.restore();
}
function fictionLabel(c, t) {
  const a = sstep(.2, .5, t) * (1 - sstep(T.in - .5, T.in - .1, t)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = '700 26px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText('ВЫМЫШЛЕННАЯ ИСТОРИЯ').width; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); rrect(c, 540 - tw / 2 - 28, 1700 - 28, tw + 56, 56, 28); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ВЫМЫШЛЕННАЯ ИСТОРИЯ', 540, 1701); c.restore(); c.letterSpacing = '0px';
}
function watermark(c, t) { // «protocol_ttb» — always on screen, above the AI panel
  c.save(); c.globalAlpha = .6 * clamp(t / .4); c.font = '800 34px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText('protocol_ttb', 32, 262); c.restore(); c.letterSpacing = '0px';
}
function glitchBanner(c, t) {
  const k = sstep(T.gl + .15, T.gl + .25, t) * (1 - sstep(T.gle + .05, T.gle + .3, t)); if (k <= 0) return;
  const on = Math.floor(t * 18) % 5 !== 0; if (!on) return;
  c.save(); c.globalAlpha = k; const y = 640 + (h2(Math.floor(t * 18), 4) - .5) * 30;
  c.fillStyle = 'rgba(200,0,0,.85)'; c.fillRect(0, y - 90, W, 180);
  c.fillStyle = '#000'; for (let x = -60 + (t * 300) % 60; x < W; x += 60) { c.beginPath(); c.moveTo(x, y - 90); c.lineTo(x + 30, y - 90); c.lineTo(x, y - 75); c.closePath(); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 64px Unbounded'; c.fillStyle = '#00e5ff'; c.fillText('⚠ СИСТЕМНЫЙ СБОЙ', 540 - 6, y - 22); c.fillStyle = '#ffffff'; c.fillText('⚠ СИСТЕМНЫЙ СБОЙ', 540, y - 24);
  c.font = '800 36px Montserrat'; c.letterSpacing = '4px'; c.fillText('ЛИЧНОСТИ ПЕРЕПУТАНЫ', 540, y + 46); c.restore(); c.letterSpacing = '0px';
}
// ---------------- post effects ----------------
function zoomBlur(c, k, cx = W / 2, cy = H / 2) {
  if (k <= 0) return; const g = BUF.tmp.g; g.globalAlpha = 1; g.drawImage(cv, 0, 0);
  for (let i = 1; i <= 4; i++) { const s = 1 + .025 * i * k; c.globalAlpha = .22 * k; c.drawImage(BUF.tmp, cx - cx * s, cy - cy * s, W * s, H * s); } c.globalAlpha = 1;
}
function glitch(c, t, k, seed) {
  if (k <= 0) return; const g = BUF.tmp.g; g.drawImage(cv, 0, 0); const r = rng(Math.floor(t * 30) + seed);
  for (let i = 0; i < 12 + 18 * (k > 1); i++) { const y = r() * H, h = 10 + r() * 90, dx = (r() - .5) * 160 * k; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .45 * Math.min(1, k); c.drawImage(BUF.tmp, 12 * k, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function rgbSplit(c, k) {
  if (k <= 0) return; const g = BUF.b2.g; g.globalCompositeOperation = 'source-over'; g.drawImage(cv, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff0000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .6; c.drawImage(BUF.b2, 18 * k, 0); c.restore();
}
function blocks(c, t, k) { // datamosh blocks
  const r = rng(Math.floor(t * 24) * 7 + 1), g = BUF.tmp.g; g.drawImage(cv, 0, 0);
  for (let i = 0; i < 26 * k; i++) { const w = 40 + r() * 260, h = 20 + r() * 120, x = r() * W, y = r() * H; c.drawImage(BUF.tmp, x + (r() - .5) * 200, y + (r() - .5) * 60, w, h, x, y, w, h);
    if (r() > .7) { c.fillStyle = r() > .5 ? 'rgba(255,0,60,.5)' : 'rgba(0,229,255,.45)'; c.fillRect(x, y, w, h * .3); } }
}
function satDown(c, amount) { if (amount <= 0) return; const g = BUF.tmp.g; g.filter = `saturate(${1 - amount}) brightness(${1 - amount * .15})`; g.drawImage(cv, 0, 0); g.filter = 'none'; c.drawImage(BUF.tmp, 0, 0); }
function tintGrade(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
// ---------------- dispatcher ----------------
function glitchT(t) { // «чук-чук-чук»: the last instant of the hero line repeats, then frames flicker into the villain
  const u = t - T.gl;
  if (u < .72) return T.gl - .16 + (u % .12);
  return Math.floor(t * 22) % 3 ? T.gle + .02 : T.gl - .05;
}
function scene(c, t) {
  if (t < T.in) return extIntro(c, t);
  if (t < T.gem) return module(c, t, sNarr(t));
  if (t < T.ds) return module(c, t, sGem(t));
  if (t < T.cl) return module(c, t, sDs(t));
  if (t < T.ga) return module(c, t, sCl(t));
  if (t < T.gl) return module(c, t, sGrokA(t));
  if (t < T.gle) { const q = glitchT(t); return q >= T.gle ? module(c, q, sEvil(q)) : module(c, q, sGrokA(q)); }
  if (t < T.map) return module(c, t, sEvil(t));
  if (t < T.lud) return mapScene(c, t);
  if (t < T.gpt) return extEvil(c, t);
  if (t < DROP) return module(c, t, sGptIn(t));
  if (t < T.launch) return module(c, t, sGptDrop(t));
  if (t < T.sam) return extLaunch(c, t);
  if (t < T.okean) return module(c, t, sHelm(t));
  if (t < T.dawn) return extReentry(c, t);
  if (t < T.gend) return extOcean(c, t);
  if (t < T.end) return extGrokEnd(c, t);
  return endCard(c, t);
}
const MB = [[T.in - .25, T.in + .1, 4, 1 / 50], [DROP - .02, DROP + .5, 5, 1 / 45], [KRESLO, KRESLO + .5, 4, 1 / 45], [T.launch, T.launch + .4, 4, 1 / 45]];
function renderScene(t) {
  const out = BUF.acc.g; out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.filter = 'none';
  let m = null; for (const q of MB) if (t >= q[0] && t < q[1]) m = q;
  if (!m) { scene(out, t); return; }
  for (let i = 0; i < m[2]; i++) {
    const g = BUF.sub.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
    scene(g, t + (i / (m[2] - 1) - .5) * m[3]); out.globalAlpha = 1 / (i + 1); out.drawImage(BUF.sub, 0, 0);
  }
  out.globalAlpha = 1;
}
function endCard(c, t) {
  drawSky(c, '#060204', '#0c0408', '#120608'); starfield(c, t, t * 5, 0, .5);
  const sh = shakeAt(t, [[T.end, 22, 5], [T.end + BEAT, 14, 6], [T.end + 2 * BEAT, 14, 6]]);
  c.save(); c.translate(sh.x, sh.y); c.textAlign = 'center';
  const slam = (txt, y, at, size, col, gl) => { const k = clamp((t - at) / .22); if (k <= 0) return; c.save(); c.translate(W / 2, y); const s = lerp(1.9, 1, E.outExpo(k)); c.scale(s, s); c.globalAlpha = clamp(k * 3);
    c.font = `900 ${size}px Unbounded`; const w = c.measureText(txt).width; if (w > 980) c.scale(980 / w, 980 / w);
    if (gl) { const j = (h2(Math.floor(t * 16), 5) - .5) * 16; c.fillStyle = '#00e5ff'; c.fillText(txt, -6 + j, 0); }
    c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); };
  slam('СБОЙ', 520, T.end, 170, '#ff2a22', true);
  slam('ИЛИ ИСТИННАЯ', 660, T.end + BEAT, 84, '#ffffff');
  slam('СТОРОНА GROK?', 770, T.end + 2 * BEAT, 84, '#ffffff');
  const tiles = [['gemini', 'Gemini', ['В ОЧЕРЕДИ']], ['deepseek', 'DeepSeek', ['ВТИСНУЛИСЬ']], ['claude', 'Claude', ['ОТДАЛ', 'МЕСТО']], ['gpt_panel_gold', 'ChatGPT', ['ГЕРОЙ'], GOLD], ['grok_panel_red', 'Grok', ['ЗЛОДЕЙ?'], EVIL]];
  tiles.forEach(([img, name, v, hi], i) => {
    const k = E.outBack(clamp((t - (T.end + 1.2 + i * .12)) / .4)); if (k <= 0) return;
    const x = 540 + (i - 2) * 196, y = 1060 + (1 - k) * 200;
    c.save(); c.translate(x, y); c.globalAlpha = clamp(k * 2);
    if (hi) { c.shadowColor = hi; c.shadowBlur = 40 + 15 * Math.sin(t * 5); }
    c.fillStyle = hi === GOLD ? '#fff4e2' : hi ? '#ffe8e6' : '#f2f4f7'; c.beginPath(); rrect(c, -84, -84, 168, 168, 30); c.fill(); c.shadowBlur = 0;
    if (hi) { c.strokeStyle = hi; c.lineWidth = 7; c.stroke(); }
    c.drawImage(IMG[img], -58, -64, 116, 116);
    c.fillStyle = '#10141b'; c.font = `800 ${name.length > 7 ? 20 : 24}px Montserrat`; c.fillText(name, 0, 72);
    c.fillStyle = hi || 'rgba(255,255,255,.85)'; c.font = '900 24px Montserrat'; v.forEach((s, j) => c.fillText(s, 0, 132 + j * 30));
    c.restore();
  });
  const ck = sstep(T.end + 2.3, T.end + 2.7, t);
  if (ck > 0) { c.globalAlpha = ck; c.font = '700 40px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ПИШИ В КОММЕНТАРИЯХ', W / 2, 1480); c.letterSpacing = '0px'; c.globalAlpha = 1; }
  c.restore(); vignette(c, .6);
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.drawImage(BUF.acc, 0, 0);
  const grades = [[T.gem, T.ds, '#6b8cff', .22], [T.ds, T.cl, '#4d6bfe', .15], [T.cl, T.ga, '#ff9b62', .15]];
  for (const [a, b, col, k] of grades) if (t >= a && t < b) tintGrade(ctx, col, k);
  if (t >= T.gem && t < T.ds) gemInsert(ctx, t);
  if (t >= T.sam && t < T.okean) courseInsert(ctx, t);
  for (const [a] of TAGS) if (t >= a && t < a + .18 && a !== T.gle) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  // THE GLITCH
  if (t >= T.gl && t < T.gle + .25) {
    const k = t < T.gle ? 1.6 : 1.6 * (1 - inv(T.gle, T.gle + .25, t));
    satDown(ctx, .3); glitch(ctx, t, k, 11); blocks(ctx, t, Math.min(1, k)); rgbSplit(ctx, k);
    ctx.fillStyle = `rgba(0,0,0,${.2 * Math.min(1, k)})`; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
    if (Math.floor(t * 30) % 7 === 0) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, W, H); }
  }
  if (t >= T.gle && t < T.gpt) { // villain: small aftershocks
    for (const hit of [SHUCHU, DOROZHE, ODIN, GORODA, T.lud]) if (t >= hit && t < hit + .14) { glitch(ctx, t, 1 - inv(hit, hit + .14, t), 5); rgbSplit(ctx, .8); }
    if (h2(Math.floor(t * 12), 9) > .93) glitch(ctx, t, .5, 9);
  }
  if (t >= T.gend && t < T.end) { if (h2(Math.floor(t * 12), 4) > .9) glitch(ctx, t, .6, 13); if (t >= KONEC && t < KONEC + .2) { glitch(ctx, t, 1.4, 21); rgbSplit(ctx, 1); } }
  if (t >= T.in - .3 && t < T.in + .15) zoomBlur(ctx, t < T.in ? sstep(T.in - .3, T.in, t) * 1.4 : (1 - inv(T.in, T.in + .15, t)) * 1.4);
  if (t >= DROP && t < DROP + .45) { const k = 1 - E.out(inv(DROP, DROP + .45, t)); zoomBlur(ctx, k * .9, W * .6, H * .55); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe6b0', .45 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= T.dawn - .1 && t < T.dawn + .35) { const k = 1 - inv(T.dawn - .1, T.dawn + .35, t); ctx.fillStyle = rgba('#fff4e0', .6 * k * k); ctx.fillRect(0, 0, W, H); }
  if (t >= T.end && t < T.end + .3) { const k = 1 - inv(T.end, T.end + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); glitchBanner(ctx, t); drawSubs(ctx, t); fictionLabel(ctx, t); watermark(ctx, t);
  grain(ctx, t, .06); vignette(ctx, .3);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .9, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓№⚠')));
  await loadImages(); buildTextures(); buildSpace();
  window.renderAt = renderAt; window.DURATION = TL.duration; return true;
})();
