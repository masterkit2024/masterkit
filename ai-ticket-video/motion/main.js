// ===== «Последний билет» — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wt = (spk, text, n = 0) => TL.words.filter(w => w.spk === spk && w.text === text)[n].t;
const SPK = TL.speak, DROP = TL.drop;
const T = {
  ticket: wt('narr', 'БИЛЕТ') - .03, gate: wt('narr', 'А ТВОЙ') - .1, gpt: SPK.gpt[0] - .07, gem: SPK.gemini[0] - .08, ds: SPK.deepseek[0] - .1,
  cl: SPK.claude[0] - .08, rew: 39.75, grok: SPK.grok[0] - .04, freeze: TL.grokAEnd + .1, lift: wt('grok', 'И ПОЛЕЧУ') + .1, debris: wt('grok', 'СКВОЗЬ'),
  clouds: wt('grok', 'ПЛЕВАТЬ'), space: TL.punch - .05, dock: wt('grok', 'ДОГОНЮ'), end: TL.endCard,
};
const MINUTA = wt('narr', 'МИНУТУ'), OBLOMKI = TL.orda, RISK = wt('deepseek', 'РИСК');
// launch moment of the ark in each version of events
const LAUNCH = { gpt: 21.0, gem: 27.6, cl: 38.35, grok: 44.55 };
function arkLift(t, at) { return at && t > at ? E.in(clamp((t - at) / 3.2)) * 5200 : 0; }

// ---------------- gate world ----------------
function drawGate(c, t, S) {
  const cam = S.cam, sh = S.shake || SH0;
  fireSky(c, t); meteors(c, t, 7, 1);
  skyline(c, t, cam);
  // the ark far behind the fence
  c.save(); camApply(c, cam, .45, sh);
  const lift = S.arkLift || 0;
  tower(c, 820, t);
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .5; c.drawImage(TEX.dot, 120, -1250 - lift * .3, 1000, 1000); c.restore();
  ark(c, 600, 80 - lift, .78, t, { fire: lift > 0 ? 1 : 0, friend: S.arkFriend });
  if (lift > 0) cloudLayer(c, t, 55, 0, 0, 0, 10, '#000', 0);
  c.restore();
  if (lift > 0 && lift < 2600) { c.save(); camApply(c, cam, .45, sh); const sm = tintPuff('#8a6a60'); for (let i = 0; i < 14; i++) { const r = 200 + i * 60, a = .5 * (1 - i / 14); c.globalAlpha = a; c.drawImage(sm, 600 - r * 1.6 + n1(i + t) * 80, -r * .4 + 80, r * 3.2, r * 1.1); } c.restore(); c.globalAlpha = 1; }
  if (lift > 0) { // launch: blinding glow & billowing smoke above the fence
    const k = clamp(lift / 400) * (1 - clamp((lift - 3500) / 1500));
    c.save(); camApply(c, cam, .45, sh); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .85 * k; c.drawImage(TEX.dot, 600 - 900, 80 - lift * .25 - 900, 1800, 1800); c.restore();
    c.save(); camApply(c, cam, .45, sh); const sm = tintPuff('#d09070'); for (let i = 0; i < 18; i++) { const r = 160 + i * 70, a2 = .55 * (1 - i / 18) * clamp(lift / 600); c.globalAlpha = a2; c.drawImage(sm, 600 - r * 1.8 + n1(i * 3 + t) * 120, -r * .55 - 120, r * 3.6, r * 1.2); } c.restore(); c.globalAlpha = 1;
  }
  // ground layer
  c.save(); camApply(c, cam, 1, sh);
  c.fillStyle = '#0a0607'; c.fillRect(cam.x - 3000, 0, 6000, 3000);
  const behind = [S.hero, S.friend].filter(f => f && f.behind), front = [S.hero, S.friend].filter(f => f && !f.behind);
  const R = {};
  const draw = f => { const isH = f === S.hero; const r = fig(c, f, isH ? heroStyle(S.face, S.faceGlow ?? 1, S.rimH) : friendStyle(), t); R[isH ? 'hero' : 'friend'] = r; };
  behind.forEach(draw);
  fence(c, t);
  if (S.crowd !== false) crowd(c, t, -1700, -350, 11, 4);
  front.forEach(draw);
  if (S.ticket && R[S.ticket]) ticketIn(c, R[S.ticket], t);
  if (S.extra) S.extra(c, R);
  c.strokeStyle = rgba('#ff9a50', .55); c.lineWidth = 4; c.beginPath(); c.moveTo(cam.x - 3000, 0); c.lineTo(cam.x + 3000, 0); c.stroke();
  c.restore();
  cloudLayer(c, t, 57, 14, -60, -260, 14, '#ff9a4a', .8, 1); // embers
  return R;
}
function ticketIn(c, R, t) { const h = R.ha1; c.save(); c.translate(h[0] + 6, h[1] - 14); c.rotate(-.3);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7 + .2 * Math.sin(t * 6); c.drawImage(TEX.dot, -60, -50, 120, 100); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.fillStyle = GOLD; c.beginPath(); rrect(c, -22, -14, 44, 28, 5); c.fill(); c.fillStyle = '#7a4a10'; c.fillRect(-14, -4, 28, 3); c.restore(); }
const HX = 120, FX = 300;
function baseGate(t, face, glow) {
  return { face, faceGlow: glow, shake: shakeAt(t, []), ticket: 'hero',
    hero: { x: HX, y: -132, dir: 1, pose: { ...POSE.brace, torso: POSE.brace.torso + Math.sin(t * 2) * .02 } },
    friend: { x: FX, y: -132, dir: -1, pose: { ...POSE.brace, head: .2 } } };
}
function sIntro(t) { const S = baseGate(t, null, 0); S.hero = null; S.friend = null; S.ticket = null; S.crowd = true;
  S.cam = camAt(t, [[0, 900, -3300, .5, -.02], [3.5, 900, -2300, .55, 0], [6.8, 950, -1250, .62, .01], [T.ticket, 700, -700, .8, 0]]); return S; }
function sGateNarr(t) { const S = baseGate(t, null, 0);
  S.cam = camAt(t, [[T.gate, 200, -330, 1.05, 0], [wt('narr', 'ДРУГ'), 330, -300, 1.4, .02], [13.3, 230, -330, 1.15, 0], [T.gpt, 140, -380, 1.55, -.01]]);
  S.shake = shakeAt(t, [[T.gate, 6, 5]]); return S; }
function sGpt(t) { const S = baseGate(t, 'gpt', ease(T.gpt, T.gpt + .25, t, 'out'));
  const walk = ease(15.5, 19.5, t, 'io'); S.hero.x = lerp(HX, 1400, walk); S.hero.behind = S.hero.x > GATE[0] + 20;
  if (walk > 0 && walk < 1) S.hero.pose = lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * 8));
  S.friend.pose = t > 16.2 ? { ...POSE.window, head: lerp(-.1, -.7, sstep(LAUNCH.gpt, LAUNCH.gpt + 1, t)) } : S.friend.pose;
  if (t > 16.2) { S.friend.dir = 1; S.friend.x = lerp(FX, GATE[0] - 40, ease(16.2, 16.8, t)); S.friend.ik = { h1: [GATE[0] - 10, -330] }; }
  S.arkLift = arkLift(t, LAUNCH.gpt);
  S.cam = camAt(t, [[T.gpt, 140, -380, 1.5, -.01], [17.5, 420, -330, 1.1, 0], [20.0, 380, -520, .95, 0], [22.4, 320, -760, .9, 0]]);
  S.shake = shakeAt(t, [[T.gpt, 6, 6], [LAUNCH.gpt, 16, 1.4]]); return S; }
function sGem(t) { const S = baseGate(t, 'gemini', ease(T.gem, T.gem + .25, t, 'out')); S.ticket = null;
  S.hero.pose = lerpPose(POSE.brace, POSE.tablet, ease(T.gem, T.gem + .4, t));
  S.friend.pose = { ...POSE.look, head: lerp(.2, -.7, sstep(LAUNCH.gem, LAUNCH.gem + 1, t)) };
  S.arkLift = arkLift(t, LAUNCH.gem);
  S.extra = (c, R) => { const h = R.hero.ha1; c.fillStyle = '#0b0d14'; c.fillRect(h[0] - 30, h[1] - 40, 60, 46); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,160,255,.9)'; c.fillRect(h[0] - 26, h[1] - 36, 52, 38); c.restore(); };
  S.cam = camAt(t, [[T.gem, 140, -380, 1.45, -.01], [24.5, 220, -400, 1.2, 0], [27.4, 300, -600, .95, 0], [30.3, 280, -760, .9, 0]]);
  S.shake = shakeAt(t, [[T.gem, 6, 6], [LAUNCH.gem, 16, 1.4]]); return S; }
function sCl(t) { const S = baseGate(t, 'claude', ease(T.cl, T.cl + .25, t, 'out'));
  const give = wt('claude', 'ОТДАМ');
  S.ticket = t < give + .6 ? 'hero' : 'friend';
  if (t > give - .2 && t < give + .7) S.hero.pose = POSE.give;
  const go = ease(36.7, 38.2, t); S.friend.x = lerp(FX, 1300, go); S.friend.behind = S.friend.x > GATE[0] + 20; if (go > 0) { S.friend.dir = 1; S.friend.pose = lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * 8)); }
  if (go >= 1) S.friend = null;
  S.arkFriend = t > 38.0; S.arkLift = arkLift(t, LAUNCH.cl);
  if (t > 37.6) S.hero.pose = { ...POSE.look, head: -.75 };
  S.rimH = mixHex('#ffa060', '#ffd0a0', sstep(37, 38.5, t));
  S.cam = camAt(t, [[T.cl, 140, -380, 1.45, -.01], [36.4, 230, -330, 1.2, 0], [38.2, 180, -560, 1.0, 0], [39.8, 150, -720, .95, 0]]);
  S.shake = shakeAt(t, [[T.cl, 6, 6], [LAUNCH.cl, 14, 1.4]]); return S; }
function sGrokGate(t) { const S = baseGate(t, 'grok', ease(T.grok, T.grok + .3, t, 'out'));
  const give = wt('grok', 'ОТДАМ'), shove = wt('grok', 'БИЛЕТ');
  S.ticket = t < give + .3 ? 'hero' : 'friend';
  S.hero.pose = t > give - .1 && t < shove ? POSE.give : (t >= shove ? lerpPose(POSE.push, POSE.brace, ease(shove + .4, T.freeze, t)) : S.hero.pose);
  const go = ease(shove, shove + .7, t, 'out'); S.friend.x = lerp(FX, GATE[1] + 120, go); S.friend.behind = go > .55; if (go > 0) { S.friend.dir = 1; S.friend.pose = POSE.push; }
  if (t > T.freeze) { S.hero.dir = -1; S.hero.pose = lerpPose(POSE.brace, POSE.runA, sstep(T.freeze, DROP, t) * .4); }
  S.cam = camAt(t, [[T.grok, 100, -420, 2.0, -.02], [41.2, 200, -360, 1.4, 0], [T.freeze, 160, -360, 1.3, 0], [DROP, 120, -380, 1.45, -.02]]);
  S.shake = shakeAt(t, [[shove, 10, 6]]); return S; }

// ---------------- inserts ----------------
function ticketInsert(c, t) {
  const g = BUF.b2.g; g.setTransform(1, 0, 0, 1, 0, 0); drawGate(g, t, sIntro(T.ticket));
  c.save(); c.filter = 'blur(16px) brightness(.5)'; c.drawImage(BUF.b2, -40, -40, W + 80, H + 80); c.restore();
  const u = t - T.ticket, k = E.outBack(clamp(u / .45));
  const turn = Math.cos(lerp(Math.PI * .9, 0, E.out(clamp(u / .9)))) , sx = Math.max(.08, Math.abs(turn));
  c.save(); c.translate(W / 2 + 60, H * .47); c.rotate(-.1 + Math.sin(t * .8) * .03); c.scale(sx * k, k);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; c.drawImage(TEX.dot, -520, -420, 1040, 840); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  const cg = c.createLinearGradient(-330, -200, 330, 200); cg.addColorStop(0, '#ffe7a0'); cg.addColorStop(.5, '#f2b640'); cg.addColorStop(1, '#a86a12');
  c.fillStyle = cg; c.beginPath(); rrect(c, -330, -200, 660, 400, 34); c.fill();
  // holographic sweep
  const sw = ((t * .6) % 1) * 900 - 450; const hg = c.createLinearGradient(sw - 90, 0, sw + 90, 0); hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(.5, 'rgba(255,255,255,.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = hg; c.beginPath(); rrect(c, -330, -200, 660, 400, 34); c.fill();
  if (turn > 0) {
    c.fillStyle = '#4a2a06'; c.textAlign = 'left'; c.font = '800 26px Montserrat'; c.letterSpacing = '5px'; c.fillText('ПОСАДОЧНЫЙ ТАЛОН', -290, -140); c.letterSpacing = '0px';
    c.font = '900 64px Unbounded'; c.fillText('КОВЧЕГ-1', -290, -60);
    c.font = '700 28px Montserrat'; c.fillText('РЕЙС: ПОСЛЕДНИЙ', -290, 10); c.fillText('ВЫЛЕТ: 0:59', -290, 50);
    c.font = '900 34px Montserrat'; c.fillText('МЕСТО', 120, 10); c.font = '900 96px Unbounded'; c.fillText(t > wt('narr', 'ОДИН') ? '1/1' : '1', 120, 110);
    for (let i = 0; i < 30; i++) { c.fillStyle = '#4a2a06'; c.fillRect(-290 + i * 13, 100, (i * 7) % 3 + 3, 70); }
    c.setLineDash([10, 10]); c.strokeStyle = 'rgba(74,42,6,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, -180); c.lineTo(80, 180); c.stroke(); c.setLineDash([]);
  }
  c.restore();
  cloudLayer(c, t, 57, 14, -60, -260, 14, '#ff9a4a', .8, 1);
}
function tabletInsert(c, t) {
  const a = 23.0, b = 29.9, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .3) / .3))); if (k <= 0) return;
  c.save(); c.translate(660, lerp(1700, 1180, k)); c.rotate(-.05 + Math.sin(t * 1.2) * .015);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -330, -250, 660, 500, 40); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#f4f6fb'; c.beginPath(); rrect(c, -305, -225, 610, 450, 26); c.fill();
  c.drawImage(IMG.gemini, -280, -205, 44, 44); c.fillStyle = '#10141b'; c.textAlign = 'left'; c.font = '800 26px Montserrat'; c.fillText('Заявка на доп. место', -226, -173);
  const fields = [['Имя', 'Друг'], ['Причина', 'Остаётся на Земле'], ['Срочность', 'Очень срочно!!!']];
  fields.forEach(([l, v], i) => { const y = -120 + i * 78, typed = clamp((t - a - .3 - i * .6) / .6);
    c.fillStyle = '#6a7080'; c.font = '600 18px Montserrat'; c.fillText(l, -270, y); c.fillStyle = '#e6eaf3'; c.beginPath(); rrect(c, -275, y + 8, 550, 44, 12); c.fill();
    c.fillStyle = '#10141b'; c.font = '700 22px Montserrat'; c.fillText(v.slice(0, Math.floor(v.length * typed)), -260, y + 38); });
  const st = t > 27.0;
  c.textAlign = 'center';
  if (!st) { c.save(); c.translate(0, 160); c.rotate(t * 6); c.strokeStyle = '#3b7cf6'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 1.5); c.stroke(); c.restore(); c.fillStyle = '#3b7cf6'; c.font = '700 20px Montserrat'; c.fillText('Обработка…', 0, 210); }
  else { c.fillStyle = '#3b7cf6'; c.beginPath(); rrect(c, -250, 120, 500, 90, 20); c.fill(); c.fillStyle = '#fff'; c.font = '800 22px Montserrat'; c.fillText('Заявка принята ✓', 0, 155); c.font = '600 19px Montserrat'; c.fillText('Срок рассмотрения: 3 рабочих дня', 0, 188); }
  c.restore();
}
// ---------------- DeepSeek: cargo hatch at the ship base ----------------
function cargoScene(c, t) {
  const u = t - T.ds, caught = t > RISK;
  const cam = camAt(t, [[T.ds, -120, -330, 1.25, 0], [RISK, 80, -320, 1.35, .02], [T.cl, 60, -330, 1.5, .01]]);
  fireSky(c, t); meteors(c, t, 5, .8, 9);
  c.save(); camApply(c, cam, 1, shakeAt(t, [[RISK, 18, 4]]));
  // ship hull wall
  const hg = c.createLinearGradient(0, -2000, 0, 0); hg.addColorStop(0, '#1d1a22'); hg.addColorStop(1, '#100e14'); c.fillStyle = hg; c.fillRect(260, -2400, 2000, 2400);
  c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 4; for (let y = -2400; y < 0; y += 160) { c.beginPath(); c.moveTo(260, y); c.lineTo(2260, y); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.12)'; for (let y = -2380; y < 0; y += 80) c.fillRect(270, y, 8, 8);
  c.strokeStyle = rgba('#ff9a50', .6); c.lineWidth = 4; c.beginPath(); c.moveTo(260, -2400); c.lineTo(260, 0); c.stroke();
  // open cargo hatch (warm light)
  c.fillStyle = '#ffd9a0'; c.fillRect(420, -330, 260, 330); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6; c.drawImage(TEX.dot, 300, -520, 500, 500); c.restore();
  c.fillStyle = '#2a2018'; for (const [x, w, h] of [[-200, 160, 140], [-30, 120, 110], [-120, 120, 90]]) { c.fillRect(x, -h, w, h); c.strokeStyle = rgba('#ff9a50', .4); c.lineWidth = 3; c.strokeRect(x, -h, w, h); }
  c.fillStyle = '#0a0607'; c.fillRect(-3000, 0, 6000, 2000);
  const sneak = ease(T.ds + .2, RISK, t);
  const hx = lerp(-480, 250, sneak), fx = hx - 140;
  const pose = caught ? POSE.raise : lerpPose(POSE.crouch, { ...POSE.crouch, th1: .9, th2: 1.1 }, .5 + .5 * Math.sin(t * 7));
  const yb = caught ? -132 : -95;
  fig(c, { x: fx, y: yb, dir: 1, pose }, friendStyle(), t);
  const R = fig(c, { x: hx, y: yb, dir: 1, pose }, heroStyle('deepseek', ease(T.ds, T.ds + .25, t, 'out'), '#9fb0ff'), t);
  // searchlight snaps on them
  if (caught) { c.save(); c.globalCompositeOperation = 'lighter'; const k = clamp((t - RISK) / .08);
    const g = c.createLinearGradient(hx + 400, -1400, hx, 0); g.addColorStop(0, `rgba(255,255,245,${.15 * k})`); g.addColorStop(1, `rgba(255,255,245,${.55 * k})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(hx + 420, -1500); c.lineTo(hx - 320, 40); c.lineTo(hx + 200, 40); c.lineTo(hx + 470, -1500); c.fill(); c.restore(); }
  c.restore();
  if (caught) { const on = Math.sin(t * TAU * 2) > 0; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ff1e1e', on ? .22 : .06); c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.textAlign = 'center'; c.font = '900 60px Unbounded'; c.fillStyle = on ? '#ff3b30' : '#8a1a14'; c.fillText('НАРУШИТЕЛИ', W / 2 + 60, 380); c.restore(); }
}
// ---------------- Grok: shuttle sequence ----------------
function shuttleAlt(t) { return t < T.lift ? 0 : E.in(clamp((t - T.lift) / 1.6)) * 1600 + Math.max(0, t - T.lift - 1.6) * 1100; }
function shuttleSeq(c, t) {
  const alt = shuttleAlt(t), sy = -260 - alt;
  const roll = t > T.debris ? Math.sin((t - T.debris) * 3.2) * .35 * (1 - sstep(T.clouds, T.space, t)) : 0;
  const sx = t > T.debris ? Math.sin((t - T.debris) * 2.1) * 120 : 0;
  const zoom = lerp(1.25, .85, sstep(T.lift, T.lift + 1.5, t));
  const cam = { x: lerp(-120, sx, sstep(T.lift, T.lift + .6, t)) + 40, y: lerp(-330, sy + 120, sstep(DROP, T.lift + .8, t)), z: zoom, r: roll * .25 };
  const spaceK = sstep(T.clouds, T.space, t);
  fireSky(c, t);
  if (spaceK > 0) { c.fillStyle = rgba('#02030a', spaceK); c.fillRect(0, 0, W, H); }
  meteors(c, t, t > T.debris ? 12 : 6, 1 - spaceK, 5);
  skyline(c, t, { x: cam.x, y: Math.max(cam.y, -2500), z: cam.z, r: cam.r });
  const shk = shakeAt(t, [[DROP, 30, 3], [DROP + .75, 26, 2.2], [T.lift, 20, .8], [OBLOMKI, 24, 4]]);
  // the ark launches ahead of us
  c.save(); camApply(c, cam, .45, shk); ark(c, 600, 80 - arkLift(t, LAUNCH.grok), .78, t, { fire: t > LAUNCH.grok ? 1 : 0, friend: true }); c.restore();
  c.save(); camApply(c, cam, 1, shk);
  c.fillStyle = '#0a0607'; c.fillRect(cam.x - 3000, 0, 6000, 3000);
  // pad
  c.fillStyle = '#16121a'; c.fillRect(-260, -40, 520, 40); tower(c, -330, t);
  // Grok runs and leaps into the hatch
  const run = ease(DROP - .05, DROP + .45, t), leap = ease(DROP + .3, DROP + .6, t);
  if (t < DROP + .62) {
    const gx = lerp(-700, -40, run), gy = -132 - Math.sin(leap * Math.PI) * 140 - leap * 30;
    const ph = (t * 3.4) % 1;
    fig(c, { x: gx, y: gy, dir: 1, pose: leap > 0 ? POSE.leap : lerpPose(POSE.runA, POSE.runB, Math.sin(ph * TAU) * .5 + .5) }, heroStyle('grok', 1, '#ffb070'), t);
  }
  const ign = ease(DROP + .7, DROP + 1.0, t, 'out');
  if (ign > 0 && alt < 600) { const sm = tintPuff('#7a5a50'); for (let i = 0; i < 16; i++) { const r = 120 + i * 50 * ign; c.globalAlpha = .6 * (1 - i / 16); c.drawImage(sm, -r * 1.7 + n1(i + t * 2) * 40, -r * .5, r * 3.4, r * 1.1); } c.globalAlpha = 1; }
  shuttle(c, sx, sy, 1.15, roll, t, { fire: ign * (1 + .4 * sstep(T.lift, T.lift + .5, t)), hatch: t > DROP + .45 && t < DROP + .75 ? 1 : 0, pilot: t > DROP + .55 });
  // debris & a big burning chunk on «обломки»
  if (t > T.debris) { const r = rng(12); for (let i = 0; i < 9; i++) { const dx = (r() - .5) * 1500, vy = 900 + r() * 900; const y = sy - 1400 + ((t - T.debris) * vy + r() * 1800) % 2600; c.fillStyle = '#1a1010'; c.save(); c.translate(sx + dx, y); c.rotate(t * (r() - .5) * 6); c.beginPath(); c.moveTo(-40, -30); c.lineTo(50, -20); c.lineTo(30, 40); c.lineTo(-30, 30); c.fill(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; c.drawImage(TEX.dot, -60, -60, 120, 120); c.restore(); } }
  if (t > OBLOMKI - .4 && t < OBLOMKI + .5) { const u = (t - OBLOMKI + .4) / .9; const y = sy - 900 + u * 1700; c.save(); c.translate(sx - 200 + u * 120, y); c.rotate(u * 4); c.fillStyle = '#140c0c'; c.beginPath(); c.moveTo(-120, -80); c.lineTo(140, -60); c.lineTo(100, 110); c.lineTo(-90, 90); c.fill(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7; c.drawImage(TEX.dot, -200, -200, 400, 400); c.restore(); }
  c.restore();
  if (t > T.clouds - .2) cloudLayer(c, t, 61, 12, 0, 2600, 520, '#c09a90', (1 - spaceK) * .8, .45, 6);
  streaks(c, t, sstep(T.lift, T.lift + .6, t) * (1 - spaceK) * .8, Math.PI / 2, 'rgba(255,220,190,.35)');
  cloudLayer(c, t, 57, 14, -60, 300, 14, '#ff9a4a', .8 * (1 - spaceK), 1);
}
// ---------------- space finale ----------------
const STARS = (() => { const r = rng(77), a = []; for (let i = 0; i < 260; i++) a.push([r() * W, r() * H, r() * 1.6 + .3, r()]); return a; })();
function spaceScene(c, t) {
  const u = inv(T.space, T.end, t);
  c.fillStyle = '#02030a'; c.fillRect(0, 0, W, H);
  for (const [x, y, s, p] of STARS) { c.fillStyle = `rgba(255,255,255,${.35 + .5 * p * (.7 + .3 * Math.sin(t * 2 + p * 10))})`; c.fillRect(x - u * 40 * s, y, s * 2, s * 2); }
  // burning Earth below
  const ey = H * 1.32 - u * 80;
  c.save(); const eg = c.createRadialGradient(W * .5, ey, 900, W * .5, ey, 1120); eg.addColorStop(0, 'rgba(255,120,40,0)'); eg.addColorStop(.85, 'rgba(255,120,40,.55)'); eg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = eg; c.fillRect(0, 0, W, H);
  c.fillStyle = '#120808'; c.beginPath(); c.arc(W * .5, ey, 1000, 0, TAU); c.fill();
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (h2(i, 1) - .5) * 1.3; c.globalAlpha = .5; c.drawImage(TEX.dot, W * .5 + Math.cos(a) * 940 - 90, ey + Math.sin(a) * 940 - 90, 180, 180); } c.restore(); c.globalAlpha = 1;
  // the ark (now horizontal in orbit) and the shuttle catching up
  const dock = clamp((t - T.dock) / .25);
  c.save(); c.translate(W * .58, H * .34); c.rotate(Math.PI / 2 - .12); ark(c, 0, 0, .42, t, { fire: .35, friend: true, rim: '#ffd0a0' }); c.restore();
  const appr = E.out(clamp((t - T.space) / (T.dock - T.space)));
  const shx = lerp(-200, W * .58 - 520, appr), shy = lerp(H * .78, H * .34 + 60, appr);
  c.save(); shuttle(c, shx, shy, .55, Math.PI / 2 - .12 + (1 - appr) * .3, t, { fire: 1 - dock * .8, pilot: true, rim: '#ffd0a0' }); c.restore();
  if (dock > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - dock) * .9 + .2; c.drawImage(TEX.dot, shx + 60 - 160, shy - 30 - 160, 320, 320); c.restore(); }
  drawRays(c, W * .9, H * .1, .35, '#ffe0b0', t, 7, 2200);
}

const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' },
  hot: { size: 104, col: '#ffbf5e', glow: 'rgba(255,160,60,.7)' }, gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' },
  gpt: { size: 116, col: '#2ee59d', glow: 'rgba(25,195,125,.85)' }, gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' },
  ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' }, cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' },
  cold: { size: 98, col: '#b8cbe6', glow: 'rgba(160,190,230,.5)' }, drop: { size: 140, col: '#ffffff', glow: 'rgba(255,120,60,.95)' },
  final: { size: 96, col: '#ffd98a', glow: 'rgba(255,190,90,.95)' }, tox: { size: 108, col: '#7dffa4', glow: 'rgba(60,255,120,.9)' },
};
function drawSubs(c, t) {
  if (t >= T.end) return;
  let cur = null; for (const w of TL.words) if (t >= w.t) cur = w;
  if (!cur || t > cur.end + (cur.style === 'final' ? Math.max(.1, T.end - .1 - cur.end) : .07)) return;
  const w = cur, st = SUB_STYLE[w.style] || SUB_STYLE[''], d = t - w.t;
  const a = clamp(d / .05);
  const s = lerp(w.style === 'drop' ? 1.7 : 1.22, 1, E.outExpo(clamp(d / .16)));
  c.save(); c.translate(636, 1250); c.scale(s, s);
  c.font = `900 ${st.size}px Montserrat`; c.letterSpacing = '2px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const mw = c.measureText(w.text).width, lim = 800 / s; if (mw > lim) c.scale(lim / mw, lim / mw);
  c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(w.text, 0, 4);
  c.shadowOffsetY = 0; c.shadowColor = st.glow; c.shadowBlur = 34; c.fillStyle = st.col; c.fillText(w.text, 0, 0);
  c.restore(); c.letterSpacing = '0px';
}
const PANEL = [['chatgpt', 'ChatGPT', '#10a37f'], ['grok', 'Grok', '#111111'], ['claude', 'Claude', '#d97757'], ['gemini', 'Gemini', '#3b7cf6'], ['deepseek', 'DeepSeek', '#4d6bfe']];
const TURNS = [[T.gpt, T.gem, 0], [T.gem, T.ds, 3], [T.ds, T.cl, 4], [T.cl, T.rew, 2], [T.grok, T.end - .3, 1]];
function drawPanel(c, t) {
  const k = E.outExpo(inv(.35, .85, t)) * (1 - E.in(inv(T.end - .3, T.end, t))); if (k <= 0) return;
  const x = lerp(-230, 24, k), y = 470, w = 184, rowH = 176, h = rowH * 5 + 20;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 10;
  c.fillStyle = 'rgba(250,251,253,.97)'; c.beginPath(); rrect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  let act = -1, p = 0, at = 0;
  for (const [a, b, i] of TURNS) if (t >= a && t < b) { act = i; at = a; p = E.out(inv(a + .05, a + .38, t)) * (1 - E.in(inv(b - .2, b, t))); }
  PANEL.forEach(([img, name, col], i) => {
    const cy = y + 18 + i * rowH, on = i === act ? p : 0, sc = 1 + on * .1 + on * .03 * Math.sin(t * 6);
    c.save(); c.translate(x + w / 2, cy + 70); c.scale(sc, sc); c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.drawImage(IMG[img], -54, -54, 108, 108); c.restore();
    c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.fillStyle = col; c.font = `800 ${name.length > 7 ? 25 : 30}px Montserrat`; c.textAlign = 'center'; c.fillText(name, x + w / 2, cy + 156); c.globalAlpha = 1;
  });
  if (act >= 0 && p > 0) {
    const cx = x + w / 2, cy = y + 18 + act * rowH + 84;
    c.strokeStyle = '#e3262b'; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = 'rgba(227,38,43,.5)'; c.shadowBlur = 10; c.beginPath();
    for (let j = 0; j <= 80; j++) { const a = -2.2 + TAU * 1.08 * p * j / 80, wob = 1 + .045 * Math.sin(a * 3 + act) + .02 * j / 80; const px = cx + Math.cos(a) * 104 * wob, py = cy + Math.sin(a) * 98 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  c.restore();
}
function drawTag(c, t) { // «ОТВЕЧАЕТ …» chip at the start of each answer
  for (const [a, , i] of TURNS) {
    const u = t - a; if (u < 0 || u > 1.6) continue;
    const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - 1.25) / .35)));
    const [img, name, col] = PANEL[i];
    c.save(); c.translate(560, lerp(-80, 290, k)); c.globalAlpha = clamp(k * 1.5);
    c.font = '900 40px Montserrat'; const tw = c.measureText(name.toUpperCase()).width;
    const bw = tw + 250; c.fillStyle = 'rgba(8,10,16,.82)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill();
    c.strokeStyle = col === '#111111' ? '#ffffff' : col; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill(); c.drawImage(IMG[img], -bw / 2 + 24, -26, 52, 52);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('ОТВЕЧАЕТ', -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = '#ffffff'; c.fillText(name.toUpperCase(), -bw / 2 + 100, 18);
    c.restore(); c.letterSpacing = '0px';
  }
}
function drawHUDgpt(c, t) {
  if (t < 16.4 || t > T.gem) return;
  const a = sstep(16.4, 16.7, t) * (1 - sstep(21.9, 22.3, t)); const G = '#19c37d';
  c.save(); c.globalAlpha = a; c.fillStyle = G; c.strokeStyle = G; c.shadowColor = G; c.shadowBlur = 14; c.textAlign = 'left'; c.font = '700 30px Montserrat'; c.letterSpacing = '4px';
  c.fillText('ВЫЖИВАНИЕ ВИДА', 262, 330); c.textAlign = 'right'; c.fillText('ПРИОРИТЕТ', 900, 330); c.textAlign = 'left';
  const pct = E.io(inv(16.5, 18.2, t)); c.globalAlpha = a * .35; c.fillRect(262, 350, 640, 7); c.globalAlpha = a; c.fillRect(262, 350, 640 * pct, 7);
  if (t > 19.8) { c.globalAlpha = a * sstep(19.8, 20.0, t); c.fillText('ЭМОЦИИ: 0%', 262, 420); c.strokeRect(246, 382, 400, 54); }
  c.restore(); c.letterSpacing = '0px';
}

// ---------------- render ----------------
const MB = [[T.ticket - .25, T.ticket + .1, 4, 1 / 50], [DROP - .02, DROP + .6, 5, 1 / 45], [T.lift, T.lift + .8, 4, 1 / 50], [OBLOMKI - .3, OBLOMKI + .5, 4, 1 / 50], [T.clouds - .1, T.space + .1, 3, 1 / 50]];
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
function zoomBlur(c, k, cx = W / 2, cy = H / 2) {
  if (k <= 0) return; const g = BUF.tmp.g; g.globalAlpha = 1; g.drawImage(cv, 0, 0);
  for (let i = 1; i <= 4; i++) { const s = 1 + .025 * i * k; c.globalAlpha = .22 * k; c.drawImage(BUF.tmp, cx - cx * s, cy - cy * s, W * s, H * s); } c.globalAlpha = 1;
}
function glitch(c, t, k, seed) {
  if (k <= 0) return; const g = BUF.tmp.g; g.drawImage(cv, 0, 0); const r = rng(Math.floor(t * 30) + seed);
  for (let i = 0; i < 12; i++) { const y = r() * H, h = 10 + r() * 80, dx = (r() - .5) * 140 * k; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .4 * k; c.drawImage(BUF.tmp, 10 * k, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function satDown(c, amount) { if (amount <= 0) return; const g = BUF.tmp.g; g.filter = `saturate(${1 - amount}) brightness(${1 - amount * .15})`; g.drawImage(cv, 0, 0); g.filter = 'none'; c.drawImage(BUF.tmp, 0, 0); }
function tintGrade(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function vhs(c, t, k) {
  glitch(c, t, k * .6, 7);
  c.fillStyle = `rgba(0,0,0,${.18 * k})`; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2);
  c.globalAlpha = k; c.fillStyle = '#ffffff'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10;
  c.beginPath(); for (let j = 0; j < 2; j++) { const ox = 820 + j * 46; c.moveTo(ox + 40, 300); c.lineTo(ox, 325); c.lineTo(ox + 40, 350); c.closePath(); } c.fill();
  c.font = '700 34px Montserrat'; c.textAlign = 'left'; c.fillText('REW', 820, 400); c.shadowBlur = 0; c.globalAlpha = 1;
}


// ---------------- dispatcher ----------------
function rewindT(t) { return Math.min(T.rew - .02, lerp(T.rew - .02, T.gate + .2, E.ioSine(inv(T.rew, T.grok, t)))); }
function scene(c, t) {
  if (t < T.ticket) return drawGate(c, t, sIntro(t));
  if (t < T.gate) return ticketInsert(c, t);
  if (t < T.gpt) return drawGate(c, t, sGateNarr(t));
  if (t < T.gem) return drawGate(c, t, sGpt(t));
  if (t < T.ds) return drawGate(c, t, sGem(t));
  if (t < T.cl) return cargoScene(c, t);
  if (t < T.rew) return drawGate(c, t, sCl(t));
  if (t < T.grok) { const r = rewindT(t); return r < T.rew ? scene(c, r) : null; }
  if (t < DROP) return drawGate(c, t, sGrokGate(t));
  if (t < T.space) return shuttleSeq(c, t);
  if (t < T.end) return spaceScene(c, t);
  return endCard(c, t);
}
function endCard(c, t) {
  drawSky(c, '#05060a', '#0d1018', '#1a1218');
  for (const [x, y, s, p] of STARS) { c.fillStyle = `rgba(255,255,255,${.25 + .4 * p})`; c.fillRect(x, y, s * 2, s * 2); }
  const sh = shakeAt(t, [[T.end, 22, 5], [T.end + BEAT, 14, 6]]);
  c.save(); c.translate(sh.x, sh.y); c.textAlign = 'center';
  const slam = (txt, y, at, size, col) => { const k = clamp((t - at) / .22); if (k <= 0) return; c.save(); c.translate(W / 2, y); const s = lerp(1.9, 1, E.outExpo(k)); c.scale(s, s); c.globalAlpha = clamp(k * 3);
    c.font = `900 ${size}px Unbounded`; const w = c.measureText(txt).width; if (w > 980) c.scale(980 / w, 980 / w); c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); };
  slam('А ТЫ БЫ ОТДАЛ', 560, T.end, 92, '#ffffff');
  slam('БИЛЕТ?', 710, T.end + BEAT, 140, GOLD);
  const tiles = [['chatgpt', 'ChatGPT', 'УЛЕТЕЛ'], ['gemini', 'Gemini', 'ЗАЯВКА'], ['deepseek', 'DeepSeek', 'ПОЙМАН'], ['claude', 'Claude', 'ОТДАЛ'], ['grok', 'Grok', 'ДОГНАЛ']];
  tiles.forEach(([img, name, verdict], i) => {
    const k = E.outBack(clamp((t - (T.end + 1.1 + i * .12)) / .4)); if (k <= 0) return;
    const x = 540 + (i - 2) * 196, y = 1080 + (1 - k) * 200, grok = i === 4;
    c.save(); c.translate(x, y); c.globalAlpha = clamp(k * 2);
    if (grok) { c.shadowColor = '#ffb35c'; c.shadowBlur = 40 + 15 * Math.sin(t * 5); }
    c.fillStyle = grok ? '#fff4e2' : '#f2f4f7'; c.beginPath(); rrect(c, -84, -84, 168, 168, 30); c.fill(); c.shadowBlur = 0;
    if (grok) { c.strokeStyle = '#ffb35c'; c.lineWidth = 7; c.stroke(); }
    c.drawImage(IMG[img], -58, -64, 116, 116);
    c.fillStyle = '#10141b'; c.font = `800 ${name.length > 7 ? 20 : 24}px Montserrat`; c.fillText(name, 0, 72);
    c.fillStyle = grok ? '#ffb35c' : 'rgba(255,255,255,.85)'; c.font = '900 26px Montserrat'; c.fillText(verdict, 0, 136);
    c.restore();
  });
  const ck = sstep(T.end + 2.2, T.end + 2.6, t);
  if (ck > 0) { c.globalAlpha = ck; c.font = '700 40px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ПИШИ В КОММЕНТАРИЯХ', W / 2, 1480); c.letterSpacing = '0px'; c.globalAlpha = 1; }
  c.restore(); vignette(c, .6);
}
// ---------------- timer «ДО СТАРТА» (runs out at the launch of each version) ----------------
function uniLaunch(t) {
  if (t < T.gpt) return [MINUTA, 59, 59 - (T.gpt - MINUTA) * 1.0, T.gpt];
  if (t < T.gem) return [T.gpt, 49, 0, LAUNCH.gpt];
  if (t < T.ds) return [T.gem, 49, 0, LAUNCH.gem];
  if (t < T.cl) return [T.ds, 49, 49 - (RISK - T.ds) * 3, RISK, true];
  if (t < T.rew) return [T.cl, 49, 0, LAUNCH.cl];
  if (t < T.grok) return null;
  return [T.grok, 49, 0, LAUNCH.grok];
}
function timerVal(t) {
  const u = uniLaunch(t); if (!u) return 49;
  const [a, v0, v1, b, frozen] = u;
  if (t >= b) return frozen ? v1 : 0;
  return lerp(v0, v1, (t - a) / (b - a));
}
function timerText(t) { const v = Math.max(0, Math.ceil(timerVal(t))); return `0:${String(v).padStart(2, '0')}`; }
function drawTimer(c, t) {
  if (t < MINUTA - .05 || t >= T.space) return;
  const big = 1 - E.io(inv(MINUTA + .8, MINUTA + 1.3, t));
  const x = lerp(860, 600, big), y = lerp(150, 760, big), s = lerp(1, 2.4, big);
  const v = timerVal(t), zero = v <= 0, caught = t > RISK && t < T.cl;
  const col = zero ? '#ffffff' : caught ? '#ff3b30' : GOLD;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((t - MINUTA) / .15); c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -130, -78, 260, 112, 22); c.fill();
  c.font = '700 20px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(zero ? 'СТАРТ' : 'ДО СТАРТА', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(timerText(t), 0, 18);
  c.restore();
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.drawImage(BUF.acc, 0, 0);
  const grades = [[T.gpt, T.gem, '#19c37d', .38], [T.gem, T.ds, '#6b8cff', .3], [T.ds, T.cl, '#4d6bfe', .3], [T.cl, T.rew, '#ff9b62', .25]];
  for (const [a, b, col, k] of grades) if (t >= a && t < b) tintGrade(ctx, col, k);
  if (t >= T.gpt && t < T.gem) satDown(ctx, .3);
  if (t >= T.gem && t < T.ds) tabletInsert(ctx, t);
  drawHUDgpt(ctx, t);
  for (const [a] of TURNS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (t >= T.rew && t < T.grok) { satDown(ctx, .45); vhs(ctx, t, Math.sin(inv(T.rew, T.grok, t) * Math.PI) * .55 + .2); }
  if (t >= T.freeze && t < DROP) { satDown(ctx, sstep(T.freeze, T.freeze + .2, t) * .7); const hb = Math.max(pulse(t, T.freeze + .1, .2), pulse(t, T.freeze + .5, .2)); vignette(ctx, .45 + .35 * hb); }
  if (t >= DROP && t < DROP + .45) { const k = 1 - E.out(inv(DROP, DROP + .45, t)); zoomBlur(ctx, k * .9, W * .5, H * .5); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe0c0', .35 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= T.space - .15 && t < T.space + .35) { const k = 1 - inv(T.space - .15, T.space + .35, t); ctx.fillStyle = rgba('#ffffff', .55 * k * k); ctx.fillRect(0, 0, W, H); }
  if (t >= T.end && t < T.end + .3) { const k = 1 - inv(T.end, T.end + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t);
  grain(ctx, t, .06); vignette(ctx, .3);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .9, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
function pulse(t, at, w = .18) { const u = (t - at) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * .3); }
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABC✓')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; return true;
})();
