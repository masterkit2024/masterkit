// ===== «Зомби» — direction, overlays, post =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wt = (spk, text, n = 0) => TL.words.filter(w => w.spk === spk && w.text === text)[n].t;
const SPK = TL.speak, DROP = TL.drop;
const T = {
  room: 5.45, gpt: SPK.gpt[0] - .07, gem: SPK.gemini[0] - .08, phoneA: 21.0, phoneB: 24.2, ds: SPK.deepseek[0] - .1, map: 28.3,
  cl: SPK.claude[0] - .08, rew: 38.9, grok: SPK.grok[0] - .04, freeze: TL.grokAEnd + .05, out: DROP + .95, dawn: TL.punch - .05, medic: wt('grok', 'ДАЖЕ') - .05, end: TL.endCard,
};
const ORDA = TL.orda, CHAS = wt('narr', 'ЧАС'), UKUS = wt('narr', 'УКУСИЛИ');
const thumpAt = t => { let k = 0; for (let i = 0; i < 60; i++) { const a = 1.3 + i * 1.37 + (i % 3) * .21; if (t >= a && t < a + .35) k = Math.max(k, Math.sin((t - a) / .35 * Math.PI)); } return k; };
// ---------------- room states ----------------
function baseRoom(t, face, glow) {
  return {
    face, faceGlow: glow, thump: thumpAt(t), hands: .6, biteK: sstep(UKUS - .1, UKUS + .3, t),
    hero: { x: -250, y: -132, dir: 1, pose: { ...POSE.brace, torso: POSE.brace.torso + Math.sin(t * 2) * .02 } },
    friend: { x: 180, y: -62, dir: -1, pose: { ...POSE.sitFloor, head: .35 + Math.sin(t * 1.5) * .05 } },
    shake: shakeAt(t, []),
  };
}
function sNarr(t) {
  const S = baseRoom(t, null, 0);
  S.cam = camAt(t, [[T.room, -60, -300, 1.0, 0], [6.6, 120, -170, 1.55, .02], [8.0, 150, -150, 1.8, .02], [CHAS + .2, 0, -300, 1.05, 0], [11.8, -100, -320, 1.15, -.01], [13.8, -250, -380, 1.55, -.02]]);
  S.shake = shakeAt(t, [[T.room, 8, 4], [UKUS, 6, 6]]);
  return S;
}
function sGpt(t) {
  const S = baseRoom(t, 'gpt', ease(T.gpt, T.gpt + .25, t, 'out'));
  const up = ease(14.0, 14.6, t), walk = ease(14.6, 16.0, t), inR = ease(15.6, 16.1, t);
  if (up > 0) { S.friend.pose = lerpPose(POSE.sitFloor, POSE.limp, up); S.friend.y = lerp(-62, -132, up); S.friend.dir = 1; }
  S.friend.x = lerp(180, -760, walk) - inR * 220; S.hero.x = lerp(-250, -600, walk);
  if (walk > 0 && walk < 1) S.hero.pose = lerpPose(POSE.lead, POSE.walkA, .5 + .5 * Math.sin(t * 8)); if (walk > 0) { S.friend.pose = lerpPose(POSE.limp, POSE.walkB, .3 + .3 * Math.sin(t * 8)); }
  S.sideOpen = ease(14.9, 15.3, t) * (1 - ease(16.15, 16.45, t));
  if (t > 16.2) S.friend = null;
  S.palmOnGlass = sstep(16.9, 17.3, t);
  S.hero.dir = t > 16.5 ? 1 : -1;
  S.cam = camAt(t, [[T.gpt, -250, -380, 1.5, -.02], [14.8, -300, -300, 1.15, 0], [16.4, -650, -320, 1.25, -.01], [18.3, -620, -300, 1.4, 0], [20.4, -560, -330, 1.6, .01]]);
  S.shake = shakeAt(t, [[T.gpt, 6, 6], [16.5, 8, 8]]);
  return S;
}
function sGem(t) {
  const S = baseRoom(t, 'gemini', ease(T.gem, T.gem + .25, t, 'out'));
  S.hero.pose = lerpPose(POSE.brace, POSE.phone, ease(T.gem, T.gem + .4, t));
  S.windowBreak = ease(24.3, 25.4, t, 'out'); S.hands = .7 + .3 * S.windowBreak;
  S.cam = camAt(t, [[T.gem, -260, -380, 1.5, -.02], [24.2, -200, -360, 1.3, 0], [25.2, -260, -320, 1.05, -.03], [26.4, -230, -330, 1.15, -.02]]);
  S.shake = shakeAt(t, [[T.gem, 6, 6], [24.35, 18, 4]]);
  S.extra = (c, R) => { const h = R.hero.ha1; c.fillStyle = '#0b0d14'; c.fillRect(h[0] - 14, h[1] - 30, 28, 46); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,160,255,.9)'; c.fillRect(h[0] - 11, h[1] - 27, 22, 38); c.globalAlpha = .6; c.drawImage(TEX.dot, h[0] - 90, h[1] - 100, 180, 180); c.restore(); };
  return S;
}
function sDsRoom(t) {
  const S = baseRoom(t, 'deepseek', ease(T.ds, T.ds + .25, t, 'out'));
  S.cam = camAt(t, [[T.ds, -250, -360, 1.45, -.02], [T.map, -100, -330, 1.2, 0]]);
  return S;
}
function sCl(t) {
  const S = baseRoom(t, 'claude', ease(T.cl, T.cl + .25, t, 'out'));
  const sit = ease(31.5, 32.7, t);
  S.hero.x = lerp(-250, 60, Math.min(1, sit * 1.6)); S.hero.y = lerp(-132, -62, sit); S.hero.pose = lerpPose(POSE.brace, { ...POSE.sitFloor, head: .15 }, sit);
  S.friend.rot = -sstep(34.3, 35.3, t) * .22; S.friend.pose = { ...S.friend.pose, head: lerp(.35, -.25, sstep(34.3, 35.3, t)) };
  S.hands = lerp(.6, .1, sstep(32, 34, t)); S.thump *= 1 - sstep(32, 34, t);
  S.rimH = mixHex('#ffb070', '#ffd09a', sstep(32, 34, t));
  S.cam = camAt(t, [[T.cl, -250, -360, 1.4, -.02], [33.0, -100, -260, 1.2, 0], [36.0, 60, -200, 1.55, .01], [38.9, 100, -190, 1.85, .02]]);
  return S;
}
function sGrok(t) {
  const S = baseRoom(t, 'grok', ease(T.grok, T.grok + .3, t, 'out'));
  S.thump = Math.max(thumpAt(t), (t > T.freeze && t < DROP) ? pulse(t, T.freeze + .2, .3) : 0);
  const lift = ease(DROP, DROP + .2, t, 'outExpo');
  S.hero.x = lerp(-250, 40, ease(T.grok + .6, T.freeze, t));
  if (t >= DROP) {
    S.hero.x = 80 + ease(DROP + .35, T.out, t, 'in') * 1400;
    const run = (t * 3.2) % 1;
    S.hero.pose = lerpPose(POSE.kneel, lerpPose(POSE.runA, POSE.runB, Math.sin(run * TAU) * .5 + .5), lift);
    S.carry = lift;
    S.friend = null;
    S.wardrobeR = ease(DROP + .2, DROP + .5, t, 'in') * 1.4; S.wardrobeX = ROOM.door[0] - 60 + ease(DROP + .2, DROP + .5, t) * 200; S.doorBlown = ease(DROP + .2, DROP + .35, t, 'out');
    S.extra = (c, R) => { carried(c, R, t); };
  }
  S.cam = camAt(t, [[T.grok, -220, -420, 2.2, -.02], [40.5, 0, -330, 1.5, 0], [T.freeze, 80, -300, 1.35, .01], [DROP - .01, 90, -300, 1.45, .01], [DROP + .3, 200, -320, 1.2, .05], [T.out, 700, -300, 1.1, .06]]);
  S.shake = shakeAt(t, [[T.freeze + .2, 10, 5], [DROP, 32, 3], [DROP + .3, 26, 3]]);
  return S;
}
function carried(c, R, t) { // friend over Grok's shoulder (fireman carry)
  const sh = R.hero.neck, d = 1;
  const f = { x: sh[0] - 10, y: sh[1] - 18, dir: 1, rot: -2.2 + Math.sin(t * 9) * .05, pose: { ...POSE.lying, ua1: .4 + Math.sin(t * 9) * .2, ua2: .2, th1: -.3, th2: -.5 } };
  const FR = fig(c, f, friendStyle('#ffb070'), t); bite(c, FR, 1, t);
}

// ---------------- exteriors ----------------
function extIntro(c, t) {
  const cam = camAt(t, [[0, 0, -1700, .6, 0], [2.4, 150, -230, 1.0, 0], [3.9, 300, -170, 1.3, .01], [4.6, 450, -420, 1.25, 0], [5.45, 590, -705, 3.4, 0]]);
  drawCity(c, t, cam, NIGHT, { inStreet: cc => {
    horde(cc, t, -900, 1600, 26, 3, 1);
    car(cc, -300, t, 1); car(cc, 1250, t, .8);
    // the building with the candle window
    cc.fillStyle = '#08090f'; cc.fillRect(420, -1300, 420, 1300); cc.strokeStyle = rgba('#ffb070', .4); cc.lineWidth = 3; cc.strokeRect(420, -1300, 420, 1300);
    for (let y = -1220; y < -100; y += 160) for (let x = 460; x < 800; x += 110) { if (y === -740 && x === 570) continue; cc.fillStyle = 'rgba(0,0,0,.6)'; cc.fillRect(x, y, 60, 90); }
    cc.fillStyle = '#ffb560'; cc.fillRect(570, -740, 60, 90);
    cc.save(); cc.globalCompositeOperation = 'lighter'; cc.globalAlpha = .7 + .2 * n1(t * 8); cc.drawImage(TEX.dot, 600 - 120, -695 - 120, 240, 240); cc.restore();
  } });
  streaks(c, t, .15, -1.6, 'rgba(255,220,200,.25)');
}
function extRun(c, t, who) { // DeepSeek alone in a dark street with a flashlight
  const u = t - T.map, x = u * 420;
  const cam = { x: x + 120, y: -360, z: 1.15, r: 0 };
  drawCity(c, t, cam, NIGHT, { inStreet: cc => {
    car(cc, 600, t, .6);
    horde(cc, t, x - 900, x + 1400, 10, 5, 1, true);
    if (t > wt('deepseek', 'ШАНС', 1) - .3) horde(cc, t, x + 380, x + 700, 3, 8, 1);
    const ph = (t * 3) % 1;
    const R = fig(cc, { x, y: -138, dir: 1, pose: lerpPose(POSE.runA, POSE.runB, Math.sin(ph * TAU) * .5 + .5) }, heroStyle('deepseek', 1, '#9fb0ff'), t);
    cc.save(); cc.globalCompositeOperation = 'lighter'; const h = R.ha1;
    const g = cc.createRadialGradient(h[0], h[1], 0, h[0], h[1], 700); g.addColorStop(0, 'rgba(230,240,255,.55)'); g.addColorStop(1, 'rgba(230,240,255,0)');
    cc.fillStyle = g; cc.beginPath(); cc.moveTo(h[0], h[1]); cc.lineTo(h[0] + 700, h[1] - 160); cc.lineTo(h[0] + 700, h[1] + 260); cc.fill(); cc.restore();
  } });
  tint(c, '#4d6bfe', .25);
}
function chaseX(t) { return (t - T.out) * 620; }
const JUMP_CAR = () => chaseX(ORDA + .1);
function extChase(c, t) {
  const x = chaseX(t), u = t - T.out;
  const cam = { x: x - 80 + Math.sin(t * 1.3) * 20, y: -190, z: lerp(1.35, 1.15, sstep(ORDA - .4, ORDA, t)) * lerp(1.15, 1, clamp(u / 1.2)), r: -.02 };
  const sh = shakeAt(t, [[T.out, 14, 4], [ORDA + .75, 22, 4]]);
  cam.x += sh.x; cam.y += sh.y;
  const jx = JUMP_CAR();
  drawCity(c, t, cam, NIGHT, { inStreet: cc => {
    car(cc, jx, t, 1); car(cc, jx + 1500, t, .7); car(cc, jx - 1700, t, .9);
    horde(cc, t, x - 900, x - 260, 12, 7, 1.05); horde(cc, t, x - 1400, x - 700, 14, 17, .8, true);
    const jk = inv(ORDA - .1, ORDA + .75, t), jy = jk > 0 && jk < 1 ? -Math.sin(jk * Math.PI) * 260 : 0;
    const ph = (t * 3.2) % 1;
    const pose = jk > 0 && jk < 1 ? { ...POSE.runA, th1: 1.4, sh1: .9, th2: -.2, sh2: -1.0 } : lerpPose(POSE.runA, POSE.runB, Math.sin(ph * TAU) * .5 + .5);
    const R = fig(cc, { x, y: -138 + jy, dir: 1, pose, ik: null }, heroStyle('grok', 1, '#ffb070'), t);
    carried(cc, { hero: R }, t);
  } });
  streaks(c, t, .55, Math.PI, 'rgba(255,200,170,.3)');
  // embers
  cloudLayer(c, t, 33, 12, -600, -200, 18, '#ff9a4a', .9, 1);
}
function extDawn(c, t) {
  const u = inv(T.dawn, T.end, t);
  const cam = { x: lerp(120, 640, E.io(u)), y: lerp(-230, -190, u), z: lerp(1.25, 1.45, u), r: 0 };
  drawCity(c, t, cam, mixP(NIGHT, DAWNZ, sstep(T.dawn - .2, T.dawn + 1.5, t)), { dawn: true, inStreet: cc => {
    // checkpoint: concrete blocks, barrier, searchlights, soldiers
    for (const bx of [320, 520, 900]) { cc.fillStyle = '#16141c'; cc.beginPath(); cc.moveTo(bx, 0); cc.lineTo(bx + 30, -120); cc.lineTo(bx + 150, -120); cc.lineTo(bx + 180, 0); cc.fill(); cc.strokeStyle = 'rgba(255,210,170,.5)'; cc.lineWidth = 3; cc.stroke(); }
    cc.fillStyle = '#d8d0c0'; cc.fillRect(640, -90, 240, 16); for (let i = 0; i < 6; i += 2) { cc.fillStyle = '#c23a2a'; cc.fillRect(640 + i * 40, -90, 40, 16); }
    for (const [sx, a] of [[980, -2.0], [1250, -2.4]]) { cc.save(); cc.globalCompositeOperation = 'lighter'; const aa = a + Math.sin(t * .6 + sx) * .2; const g = cc.createLinearGradient(sx, -300, sx + Math.cos(aa) * 1800, -300 + Math.sin(aa) * 1800); g.addColorStop(0, 'rgba(255,245,220,.45)'); g.addColorStop(1, 'rgba(255,245,220,0)'); cc.fillStyle = g; cc.beginPath(); cc.moveTo(sx, -300); cc.lineTo(sx + Math.cos(aa - .06) * 1800, -300 + Math.sin(aa - .06) * 1800); cc.lineTo(sx + Math.cos(aa + .06) * 1800, -300 + Math.sin(aa + .06) * 1800); cc.fill(); cc.restore(); cc.fillStyle = '#0c0b10'; cc.fillRect(sx - 8, -300, 16, 300); }
    for (const sx of [1000, 1120]) fig(cc, { x: sx, y: -132, dir: -1, pose: POSE.brace }, { kind: 'helmet', body: '#0b0a10', back: '#08070c', rim: '#ffd0a0', light: [.6, -.8], helmet: '#2c3a26' }, t);
    // Grok arrives, medics carry the friend away, Grok kneels
    const arrive = ease(T.dawn, T.medic, t), med = ease(T.medic, T.end, t);
    const gx = lerp(-180, 470, arrive);
    if (t < T.medic) { const ph = (t * 1.6) % 1; const R = fig(cc, { x: gx, y: -134, dir: 1, pose: lerpPose(POSE.walkA, POSE.walkB, Math.sin(ph * TAU) * .5 + .5) }, heroStyle('grok', 1, '#ffd0a0'), t); carried(cc, { hero: R }, t); }
    else {
      fig(cc, { x: 470, y: -70, dir: 1, pose: POSE.kneel }, heroStyle('grok', 1, '#ffd0a0'), t);
      const sx = lerp(560, 1100, E.io(med));
      cc.fillStyle = '#d9d2c4'; cc.fillRect(sx - 110, -110, 220, 14);
      const F = fig(cc, { x: sx - 10, y: -120, dir: 1, rot: -Math.PI / 2, pose: POSE.lying }, friendStyle('#ffd0a0'), t); bite(cc, F, 1 - med, t);
      for (const [dx, dd] of [[-150, 1], [150, 1]]) { const ph = (t * 1.6 + dx) % 1; fig(cc, { x: sx + dx, y: -134, dir: dd, pose: lerpPose(POSE.walkA, POSE.walkB, Math.sin(ph * TAU) * .5 + .5), ik: { h1: [sx + dx * .75, -104] } }, { kind: 'helmet', body: '#0e0d12', back: '#0a090d', rim: '#ffd0a0', light: [.6, -.8], helmet: '#e8e4dc' }, t); }
    }
  } });
  drawRays(c, W * .72, H * .2, .55 * sstep(T.dawn, T.dawn + 1.5, t), '#ffe0b0', t, 9, 2400);
}
function streaks(c, t, k, ang, col = 'rgba(255,255,255,.35)') {
  if (k <= 0) return; c.save(); c.strokeStyle = col; c.lineCap = 'round'; const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < 40; i++) { const sp = 2200 + h2(i, 2) * 2200, L = 120 + h2(i, 3) * 380; const p = (h2(i, 1) * 4000 + t * sp) % 4000 - 1000, off = (h2(i, 4) - .5) * 2600;
    const x = W / 2 + dx * p - dy * off, y = H / 2 + dy * p + dx * off; c.globalAlpha = k * (.25 + .5 * h2(i, 5)); c.lineWidth = 1.5 + 3 * h2(i, 6); c.beginPath(); c.moveTo(x, y); c.lineTo(x - dx * L, y - dy * L); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
}
function tint(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }

// ---------------- inserts: Gemini phone, DeepSeek map ----------------
function phoneInsert(c, t) {
  const k = E.outBack(clamp((t - T.phoneA) / .35)) * (1 - E.in(clamp((t - T.phoneB + .3) / .3)));
  if (k <= 0) return;
  c.save(); c.translate(640, lerp(1500, 860, k)); c.rotate(-.06 + Math.sin(t * 1.4) * .02);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -230, -440, 460, 880, 60); c.fill(); c.shadowBlur = 0;
  const sg = c.createLinearGradient(0, -410, 0, 410); sg.addColorStop(0, '#141a33'); sg.addColorStop(1, '#0b0f1f'); c.fillStyle = sg; c.beginPath(); rrect(c, -205, -410, 410, 820, 44); c.fill();
  c.drawImage(IMG.gemini, -40, -340, 80, 80); c.fillStyle = '#cfd8ff'; c.font = '800 30px Montserrat'; c.textAlign = 'center'; c.fillText('Gemini', 0, -225);
  // user bubble
  c.fillStyle = '#2a3566'; c.beginPath(); rrect(c, -30, -190, 210, 70, 24); c.fill(); c.fillStyle = '#fff'; c.font = '700 22px Montserrat'; c.fillText('Друга укусили.', 75, -160); c.fillText('Что делать?!', 75, -133);
  // error card
  const e = clamp((t - T.phoneA - .5) / .3);
  c.globalAlpha = e; c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -180, -80, 360, 300, 28); c.fill();
  c.fillStyle = '#e8453c'; c.beginPath(); c.arc(0, -20, 34, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '900 46px Montserrat'; c.fillText('!', 0, -4);
  c.fillStyle = '#10141b'; c.font = '800 26px Montserrat'; c.fillText('Запрос нарушает', 0, 50); c.fillText('правила', 0, 84);
  c.fillStyle = '#5a6272'; c.font = '600 20px Montserrat'; c.fillText('Обратитесь к специалистам', 0, 124);
  c.fillStyle = '#3b7cf6'; c.beginPath(); rrect(c, -90, 150, 180, 50, 25); c.fill(); c.fillStyle = '#fff'; c.font = '800 24px Montserrat'; c.fillText('ОК', 0, 183);
  c.restore(); c.globalAlpha = 1;
}
function mapScene(c, t) {
  const u = t - T.ds;
  c.fillStyle = '#060912'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2 + 40, H * .46); c.rotate(-.12 + u * .01); c.scale(1 + u * .03, 1 + u * .03);
  c.strokeStyle = 'rgba(77,107,254,.25)'; c.lineWidth = 26;
  for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(-900, i * 170); c.lineTo(900, i * 170); c.stroke(); c.beginPath(); c.moveTo(i * 170, -1200); c.lineTo(i * 170, 1200); c.stroke(); }
  c.fillStyle = 'rgba(30,36,60,.9)'; for (let i = -6; i < 6; i++) for (let j = -7; j < 7; j++) c.fillRect(i * 170 + 16, j * 170 + 16, 138, 138);
  const r = rng(4); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const x = (r() - .5) * 1500, y = (r() - .5) * 1900; c.fillStyle = 'rgba(93,255,138,.9)'; c.beginPath(); c.arc(x + Math.sin(t + i) * 6, y, 6, 0, TAU); c.fill(); } c.restore();
  const route = [[-340, 340], [-340, 0], [0, 0], [0, -170], [340, -170], [340, -340]];
  const L = clamp((t - T.ds - .35) / 1.4);
  c.strokeStyle = '#8fa4ff'; c.lineWidth = 14; c.setLineDash([28, 18]); c.lineDashOffset = -t * 120; c.beginPath();
  const tot = route.length - 1; for (let i = 0; i <= tot * L; i++) { const p = route[Math.min(i, tot)]; i ? c.lineTo(...p) : c.moveTo(...p); }
  const fi = Math.floor(tot * L), fr = tot * L - fi; if (fi < tot) c.lineTo(lerp(route[fi][0], route[fi + 1][0], fr), lerp(route[fi][1], route[fi + 1][1], fr)); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-340, 340, 22, 0, TAU); c.fill(); c.font = '800 34px Montserrat'; c.textAlign = 'center'; c.fillText('ВЫ', -340, 410);
  c.fillStyle = '#4d6bfe'; c.beginPath(); rrect(c, 290, -400, 100, 100, 18); c.fill(); c.fillStyle = '#fff'; c.font = '900 64px Montserrat'; c.fillText('+', 340, -327);
  c.font = '800 34px Montserrat'; c.fillText('АПТЕКА', 340, -430);
  c.restore();
  c.save(); c.textAlign = 'left'; c.font = '700 30px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = '#8fa4ff'; c.fillText('МАРШРУТ: 3 КВАРТАЛА', 262, 360); c.fillText(`ШАНС УСПЕХА: ${Math.round(lerp(0, 12, clamp((t - T.ds - .8) / 1)))}%`, 262, 410); c.restore(); c.letterSpacing = '0px';
}

// ---------------- dispatcher ----------------
function rewindT(t) { return Math.min(T.rew - .02, lerp(T.rew - .02, 5.6, E.ioSine(inv(T.rew, T.grok, t)))); }
function scene(c, t) {
  if (t < T.room) return extIntro(c, t);
  if (t < T.gpt) return drawRoom(c, t, sNarr(t));
  if (t < T.gem) return drawRoom(c, t, sGpt(t));
  if (t < T.ds) return drawRoom(c, t, sGem(t));
  if (t < T.ds + 1.85) return mapScene(c, t);
  if (t < T.cl) return extRun(c, t);
  if (t < T.rew) return drawRoom(c, t, sCl(t));
  if (t < T.grok) { const r = rewindT(t); return r < T.rew ? scene(c, r) : null; }
  if (t < T.out) return drawRoom(c, t, sGrok(t));
  if (t < T.dawn) return extChase(c, t);
  if (t < T.end) return extDawn(c, t);
  return endCard(c, t);
}
function endCard(c, t) {
  drawSky(c, '#05060a', '#0d1018', '#161c2a');
  cloudLayer(c, t, 17, 8, -40, -60, 500, '#2a3042', .5, .45, 8);
  const sh = shakeAt(t, [[T.end, 22, 5], [T.end + BEAT, 14, 6]]);
  c.save(); c.translate(sh.x, sh.y); c.textAlign = 'center';
  const slam = (txt, y, at, size, col) => { const k = clamp((t - at) / .22); if (k <= 0) return; c.save(); c.translate(W / 2, y); const s = lerp(1.9, 1, E.outExpo(k)); c.scale(s, s); c.globalAlpha = clamp(k * 3);
    c.font = `900 ${size}px Unbounded`; const w = c.measureText(txt).width; if (w > 980) c.scale(980 / w, 980 / w); c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); };
  slam('А ТЫ БЫ ЕГО', 560, T.end, 96, '#ffffff');
  slam('БРОСИЛ?', 700, T.end + BEAT, 124, GREEN);
  const tiles = [['chatgpt', 'ChatGPT', 'ЗАПЕР'], ['gemini', 'Gemini', 'ОТКАЗАЛ'], ['deepseek', 'DeepSeek', 'УШЁЛ'], ['claude', 'Claude', 'ОСТАЛСЯ'], ['grok', 'Grok', 'СПАС']];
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
// ---------------- timer «ДО ПРЕВРАЩЕНИЯ» ----------------
function timerVal(t) {
  if (t < T.rew) return 3599 - Math.max(0, t - CHAS) * 30;
  if (t < T.grok) return lerp(3599 - (T.rew - CHAS) * 30, 3599, E.ioSine(inv(T.rew, T.grok, t)));
  return 3599 - Math.min(t, T.medic) * 0 - (Math.min(t, T.medic) - T.grok) * 90;
}
function timerText(t) { const v = Math.max(0, Math.floor(timerVal(t))); return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; }
function drawTimer(c, t) {
  if (t < CHAS - .05 || t > T.end - .2) return;
  const big = 1 - E.io(inv(CHAS + .7, CHAS + 1.25, t));
  const x = lerp(860, 600, big), y = lerp(150, 760, big), s = lerp(1, 2.4, big);
  const safe = t > T.medic, col = safe ? '#2ee59d' : GREEN;
  const a = clamp((t - CHAS) / .15) * (1 - sstep(T.end - .5, T.end - .2, t));
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -150, -78, 300, 112, 22); c.fill();
  c.font = '700 18px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(safe ? 'СПАСЁН' : 'ДО ПРЕВРАЩЕНИЯ', 0, -46); c.letterSpacing = '0px';
  c.font = '900 60px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(timerText(t), 0, 16);
  c.restore();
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
  if (t < 15.5 || t > T.gem) return;
  const a = sstep(15.5, 15.75, t) * (1 - sstep(19.9, 20.3, t)); const G = '#19c37d';
  c.save(); c.globalAlpha = a; c.fillStyle = G; c.strokeStyle = G; c.shadowColor = G; c.shadowBlur = 14; c.textAlign = 'left'; c.font = '700 30px Montserrat'; c.letterSpacing = '4px';
  c.fillText('РИСК ЗАРАЖЕНИЯ', 262, 330); const pct = E.io(inv(15.6, 17.0, t));
  c.globalAlpha = a * .35; c.fillRect(262, 350, 600, 7); c.globalAlpha = a; c.fillRect(262, 350, 600 * pct * .97, 7);
  c.textAlign = 'right'; c.fillText(Math.round(pct * 97) + '%', 862, 330); c.textAlign = 'left';
  if (t > 16.6) { c.globalAlpha = a * sstep(16.6, 16.8, t); c.fillText('ОБЪЕКТ ИЗОЛИРОВАН', 262, 420); c.strokeRect(246, 382, 640, 54); }
  if (t > 18.3) { c.globalAlpha = a * sstep(18.3, 18.5, t); c.fillText('ЭМОЦИИ: ОТКЛЮЧЕНЫ', 262, 480); }
  c.restore(); c.letterSpacing = '0px';
}

// ---------------- render ----------------
const MB = [[T.room - .3, T.room + .1, 4, 1 / 50], [DROP - .02, DROP + .6, 5, 1 / 45], [T.out - .05, T.out + .25, 4, 1 / 50], [ORDA - .1, ORDA + .8, 3, 1 / 60]];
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

function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.drawImage(BUF.acc, 0, 0);
  const grades = [[T.gpt, T.gem, '#19c37d', .38], [T.gem, T.ds, '#6b8cff', .3], [T.ds, T.cl, '#4d6bfe', .3], [T.cl, T.rew, '#ff9b62', .3]];
  for (const [a, b, col, k] of grades) if (t >= a && t < b) tintGrade(ctx, col, k);
  if (t >= T.gpt && t < T.gem) satDown(ctx, .3);
  if (t >= T.gem && t < T.ds) phoneInsert(ctx, t);
  drawHUDgpt(ctx, t);
  if (t >= T.room - .3 && t < T.room + .15) zoomBlur(ctx, t < T.room ? sstep(T.room - .3, T.room, t) * 1.4 : (1 - inv(T.room, T.room + .15, t)) * 1.4);
  for (const [a] of TURNS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (t >= T.rew && t < T.grok) { satDown(ctx, .45); vhs(ctx, t, Math.sin(inv(T.rew, T.grok, t) * Math.PI) * .55 + .2); }
  if (t >= T.freeze && t < DROP) { satDown(ctx, sstep(T.freeze, T.freeze + .2, t) * .7); const hb = Math.max(pulse(t, T.freeze + .05), pulse(t, T.freeze + .4)); vignette(ctx, .45 + .35 * hb); }
  if (t >= DROP && t < DROP + .45) { const k = 1 - E.out(inv(DROP, DROP + .45, t)); zoomBlur(ctx, k * .9, W * .55, H * .45); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe0c0', .35 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= T.end && t < T.end + .3) { const k = 1 - inv(T.end, T.end + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t);
  grain(ctx, t, .07); vignette(ctx, .32);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .9, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
function pulse(t, at, w = .18) { const u = (t - at) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * .3); }
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABC')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; return true;
})();
