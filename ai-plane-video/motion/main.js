// ===== «Последний парашют» — direction, overlays, post =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wt = (spk, text, n = 0) => TL.words.filter(w => w.spk === spk && w.text === text)[n].t;
const SPK = TL.speak, DROP = TL.drop;
// scene boundaries
const T = {
  cabIn: 4.05, gpt: SPK.gpt[0] - .07, gptOut: 14.6, gem: SPK.gemini[0] - .08, coinA: 17.2, coinB: 19.95, ds: SPK.deepseek[0] - .1, dsOut: 21.75,
  cl: SPK.claude[0] - .08, rew: 29.8, grok: SPK.grok[0] - .04, freeze: TL.grokAEnd + .2, pushOut: DROP + .75, cockpit: wt('grok', 'А САМ') - .02,
  pullOut: 41.0, sunset: TL.punch - .05, wings: wt('grok', 'ИХ') - .1, end: TL.endCard,
};
const SEC = wt('grok', 'СЕКУНДЫ'), SPOR = wt('grok', 'СПОРИТЬ'), SHTURVAL = wt('grok', 'ШТУРВАЛ'), TYANUT = wt('grok', 'ТЯНУТЬ');

// ---------------- cabin states ----------------
const TILT = t => .12 + n1(t * 1.3) * .025;
const camC = (t, keys) => camAt(t, keys);
const HAND = [CAB.handle[0], CAB.handle[1] + 40], LEVER = [CAB.door[0] + 30, CAB.top + 315];
function packFlight(t, a, b, from, to) { const u = E.io(inv(a, b, t)); return [lerp(from[0], to[0], u), lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 120, lerp(0, 2 * Math.PI, u) * .15]; }
const HOOKPACK = [CAB.hook[0], CAB.hook[1] + 190];
function baseCabin(t, face, glow) {
  return {
    tilt: TILT(t), shake: shakeAt(t, []), face, faceGlow: glow, packHook: true,
    hero: { x: -200, y: -132, dir: 1, pose: { ...POSE.brace, torso: POSE.brace.torso + Math.sin(t * 2) * .02 } },
    friend: { x: 160, y: -132, dir: -1, pose: POSE.hold, ik: { h1: HAND, bend1: 1 } },
  };
}
function sNarr(t) {
  const S = baseCabin(t, null, 0);
  S.packGlow = sstep(7.2, 7.6, t) * (.5 + .3 * Math.sin(t * 6));
  S.cam = camC(t, [[4.05, -140, -330, 1.3, -.02], [5.35, -10, -300, 1.02, 0], [6.6, 150, -300, 1.22, .02], [7.3, 20, -330, 1.06, 0], [8.5, -40, -380, 1.65, 0]]);
  S.shake = shakeAt(t, [[4.05, 10, 4], [6.0, 6, 5]]);
  return S;
}
function sGpt(t) {
  const S = baseCabin(t, 'gpt', ease(T.gpt, T.gpt + .25, t, 'out'));
  const grab = wt('gpt', 'ПРЫГАЮ');
  if (t > grab) { S.packHook = false; if (t < grab + .8) S.packAt = packFlight(t, grab, grab + .8, HOOKPACK, [-140, -170]); else S.hero.chute = true; }
  const walk = ease(12.5, 13.9, t), jump = ease(14.3, 14.6, t, 'in');
  S.hero.x = lerp(-200, 470, walk) + jump * 400; S.hero.y = -132 - Math.sin(jump * Math.PI) * 80;
  S.hero.pose = lerpPose(lerpPose(POSE.brace, POSE.walkA, walk * (1 - walk) * 4 * (.5 + .5 * Math.sin(t * 9))), POSE.jump, jump);
  if (t > grab && t < grab + .8) S.hero.ik = { h1: S.packAt.slice(0, 2) };
  S.doorOpen = ease(13.75, 14.05, t, 'out');
  S.friend.pose = { ...POSE.hold, head: -.1 + .3 * sstep(13.5, 14.4, t) };
  S.cam = camC(t, [[T.gpt, -60, -380, 1.6, 0], [9.6, -200, -320, 1.35, -.02], [11.3, -120, -300, 1.15, -.01], [13.0, 220, -300, 1.05, .02], [14.6, 520, -280, 1.3, .04]]);
  S.shake = shakeAt(t, [[T.gpt, 6, 6], [13.75, 14, 5]]);
  return S;
}
function sGem(t) {
  const S = baseCabin(t, 'gemini', ease(T.gem, T.gem + .25, t, 'out'));
  const flip = wt('gemini', 'БРОСИТЬ');
  S.hero.pose = poseKf(t, [[T.gem, POSE.brace], [flip - .2, { ...POSE.brace, ua1: .9, fa1: 1.7 }], [flip + .15, POSE.flip, 'out'], [20.3, POSE.flip]]);
  S.coin = t > flip ? { u: t - flip } : null;
  S.cam = camC(t, [[T.gem, -260, -330, 1.45, -.02], [17.2, -230, -420, 1.25, -.03], [19.95, -150, -380, 1.2, 0], [20.4, -100, -350, 1.15, 0]]);
  S.shake = shakeAt(t, [[T.gem, 6, 6]]);
  S.extra = (c, R) => {
    if (!S.coin) { // coin resting in the hand
      const h = R.hero.ha1; c.fillStyle = '#e8c35a'; c.beginPath(); c.ellipse(h[0], h[1] - 8, 13, 13, 0, 0, TAU); c.fill(); return;
    }
    const u = S.coin.u, h = R.hero.ha1, y = h[1] - 700 * E.out(clamp(u / .45)) - 20, x = h[0] + 40 * u;
    drawCoin(c, x, y, 22, u * 24);
  };
  return S;
}
function sDs(t) {
  const S = baseCabin(t, 'deepseek', ease(T.ds, T.ds + .25, t, 'out'));
  const grab = wt('deepseek', 'ПРЫГНЕМ');
  if (t > grab) { S.packHook = false; if (t < grab + .4) S.packAt = packFlight(t, grab, grab + .4, HOOKPACK, [-140, -170]); else S.hero.chute = true; }
  const hug = ease(20.85, 21.2, t), run = ease(21.15, 21.7, t, 'in');
  S.hero.x = lerp(-200, 110, hug) + run * 700; S.friend.x = 160 + run * 700;
  S.hero.pose = lerpPose(POSE.brace, POSE.hug, hug);
  if (hug > .5) { S.friend.pose = lerpPose(POSE.hold, POSE.hug, hug); S.friend.ik = null; }
  S.doorOpen = ease(21.05, 21.3, t, 'out');
  S.cam = camC(t, [[T.ds, -200, -330, 1.4, -.02], [21.0, 120, -320, 1.15, 0], [21.75, 500, -300, 1.2, .04]]);
  S.shake = shakeAt(t, [[T.ds, 6, 6], [21.05, 12, 5]]);
  return S;
}
function sCl(t) {
  const S = baseCabin(t, 'claude', ease(T.cl, T.cl + .25, t, 'out'));
  const give = wt('claude', 'ОТДАМ');
  if (t > give) { S.packHook = false; if (t < give + 1.0) S.packAt = packFlight(t, give, give + 1.0, HOOKPACK, [120, -190]); else S.friend.chute = true; }
  if (t > give && t < give + 1.0) S.hero.ik = { h1: S.packAt.slice(0, 2) }; // hero hands it over
  const fwalk = ease(26.7, 27.3, t), fjump = ease(27.3, 27.6, t, 'in');
  S.friend.x = lerp(160, 470, fwalk) + fjump * 500; S.friend.y = -132 - Math.sin(fjump * Math.PI) * 70; S.friend.dir = fwalk > .1 ? 1 : -1;
  if (fwalk > 0) { S.friend.ik = null; S.friend.pose = lerpPose(POSE.walkA, POSE.jump, fjump); }
  if (t > 27.7) S.friend = null;
  S.doorOpen = ease(26.55, 26.85, t, 'out');
  const sit = ease(27.9, 28.7, t);
  S.hero.x = lerp(-200, -560, sit); S.hero.y = lerp(-132, -95, sit); S.hero.pose = lerpPose(S.hero.pose, POSE.seat, sit); S.hero.dir = sit > .5 ? 1 : 1;
  S.red = lerp(1, .25, sstep(27.8, 29, t));
  S.rimH = mixHex('#ff8a5c', '#ffc28a', sstep(27.8, 29, t));
  S.cam = camC(t, [[T.cl, -200, -320, 1.4, -.02], [26.0, 0, -300, 1.1, 0], [27.4, 220, -300, 1.1, .02], [28.4, -420, -260, 1.45, -.02], [29.8, -500, -240, 1.75, -.03]]);
  S.shake = shakeAt(t, [[T.cl, 6, 6], [26.55, 10, 5]]);
  return S;
}
function sGrok(t) {
  const S = baseCabin(t, 'grok', ease(T.grok, T.grok + .3, t, 'out'));
  const nad = wt('grok', 'НАДЕНУ');
  if (t > nad - .1) { S.packHook = false; if (t < nad + 1.2) S.packAt = packFlight(t, nad - .1, nad + 1.2, HOOKPACK, [175, -175]); else S.friend.chute = true; }
  if (t > nad && t < nad + 1.2) S.hero.ik = { h1: S.packAt.slice(0, 2) };
  S.hero.x = lerp(-200, 40, ease(nad, nad + .9, t)) + lerp(0, 300, ease(32.9, 33.5, t));
  if (t > nad + 1.2 && t < DROP) { S.friend.pose = POSE.protest; S.friend.ik = null; }
  if (t > 32.95 && t < DROP) S.hero.ik = { h1: LEVER };
  // drop: door blows out, the push
  S.doorOpen = ease(DROP - .02, DROP + .14, t, 'outExpo');
  const push = ease(DROP + .02, DROP + .55, t, 'in');
  if (t > DROP) {
    S.hero.pose = lerpPose(POSE.brace, POSE.push, ease(DROP, DROP + .12, t, 'outExpo')); S.hero.ik = null; S.hero.x = 340;
    S.friend.ik = null; S.friend.pose = lerpPose(POSE.protest, POSE.skydive, push); S.friend.x = lerp(330, 1100, push); S.friend.y = -132 - push * 120; S.friend.rot = push * 1.4;
    if (t < DROP + .1) S.friend.x = lerp(160, 330, ease(DROP, DROP + .1, t));
  }
  S.cam = camC(t, [[T.grok, -260, -330, 1.55, -.02], [nad + .3, -60, -320, 1.2, 0], [32.9, 160, -310, 1.15, .02], [DROP - .01, 330, -330, 1.35, .03], [DROP + .25, 420, -300, 1.1, .08], [T.pushOut, 600, -280, 1.0, .06]]);
  S.shake = shakeAt(t, [[nad + 1.2, 6, 6], [DROP, 34, 3]]);
  S.tilt = TILT(t) + (t > DROP ? .05 : 0);
  return S;
}
function drawCoin(c, x, y, r, ph) {
  const sx = Math.abs(Math.cos(ph)), front = Math.cos(ph) > 0;
  c.save(); c.translate(x, y);
  c.fillStyle = '#7a5a12'; c.beginPath(); c.ellipse(4, 0, Math.max(r * sx, 3), r, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff1b0'); g.addColorStop(.5, '#e2b33f'); g.addColorStop(1, '#8a6414');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, Math.max(r * sx, 2), r, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(120,85,20,.8)'; c.lineWidth = Math.max(1, r * .06); c.beginPath(); c.ellipse(0, 0, Math.max(r * sx * .86, 1), r * .86, 0, 0, TAU); c.stroke();
  if (sx > .2) { c.save(); c.scale(sx, 1); c.fillStyle = 'rgba(20,24,40,.85)'; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.fill(); c.globalAlpha = front ? 1 : .6; c.drawImage(IMG.gemini, -r * .5, -r * .5, r, r); c.restore(); }
  c.restore();
}

// ---------------- exteriors ----------------
const STORM = PAL.storm, DAWN = PAL.dawn;
function extIntro(c, t) {
  const sunK = 0;
  skyBack(c, STORM);
  const z = kf(t, [[0, .85], [1.4, 1.0], [2.35, 1.75, 'io'], [3.4, 1.0, 'io'], [3.75, 1.1, 'in'], [4.05, 3.2]]);
  const fx = kf(t, [[0, 0], [1.4, 0], [2.35, 120], [3.4, 0], [3.75, -60], [4.05, -150]]), fy = kf(t, [[0, 0], [2.35, 50], [3.4, 0], [3.75, -20], [4.05, -30]]);
  cloudLayer(c, t, 1, 10, -500, -800, 520, STORM.cloud, .45, .45, 8);
  const sh = shakeAt(t, [[0, 8, .3]]);
  c.save(); c.translate(W / 2 + sh.x, H * .46 + sh.y); c.rotate(-.04 + sh.r); c.scale(z, z); c.translate(-fx, -fy);
  // smoke trail behind (in plane-relative space: plane fixed, trail streams back-up)
  const path = tp => { const d = (t - tp); return [-260 - d * 820 * .85, -60 - d * 820 * .55]; };
  smokeTrail(c, path, t, 1, 30, .05);
  drawPlane(c, 0, 0, 1, .55, { fire: 1, lights: true }, t);
  c.restore();
  cloudLayer(c, t, 2, 7, -1400, -2200, 620, STORM.cloud2, .5, .45, 14);
  streaks(c, t, .8, -2.56);
}
function extFallFrom(c, t, t0, kind) {
  // a figure leaves the diving plane; plane recedes down-right, figure stays in frame
  const u = t - t0;
  skyBack(c, STORM);
  cloudLayer(c, t, 3, 10, -200, -900, 480, STORM.cloud, .45, .45, 6);
  const px = W * .5 + u * 520, py = H * .34 + u * 560;
  c.save(); c.translate(px, py); c.scale(.6, .6);
  const path = tp => [-260 - (t - tp) * 900, -80 - (t - tp) * 600];
  smokeTrail(c, path, t, 1, 26, .05); drawPlane(c, 0, 0, 1, .55, { fire: 1, lights: true, door: true }, t); c.restore();
  const open = kind === 'gpt' ? E.outBack(clamp((u - .45) / .4)) : kind === 'ds' ? .55 : 0;
  const fxp = W * .5 + 40 + u * 60, fyp = H * .45 - 20 + u * 30 * (1 - open);
  c.save(); c.translate(fxp, fyp);
  if (open > 0) canopy(c, 0, -110, 1, open, t, kind === 'ds' ? 1 : 0);
  const f = { x: 0, y: 0, dir: 1, rot: open > 0 ? Math.sin(t * 3) * .1 : u * 3, pose: open > .3 ? POSE.dangle : POSE.skydive };
  fig(c, f, heroStyle(kind === 'ds' ? 'deepseek' : 'gpt', 1, '#ff9a6a', { chute: true }), t);
  if (kind === 'ds') fig(c, { x: 30, y: 30, dir: -1, rot: f.rot + .3, pose: POSE.hug }, friendStyle('#ff9a6a'), t);
  c.restore();
  cloudLayer(c, t, 4, 6, -400, -1600, 620, STORM.cloud2, .45, .45, 14);
  streaks(c, t, .5, -1.6);
}
function extDs(c, t) { // two bodies, one half-open canopy, spinning down
  const u = t - T.dsOut;
  skyBack(c, STORM);
  cloudLayer(c, t, 5, 12, 60, -1800, 460, STORM.cloud, .5, .45, 6);
  const sh = shakeAt(t, [[T.dsOut, 10, 2]]);
  c.save(); c.translate(W * .56 + sh.x, H * .44 + sh.y); const z = lerp(1.1, 1.35, E.io(clamp(u / 3))); c.scale(z, z); c.rotate(Math.sin(t * 2.2) * .35);
  const open = lerp(.62, .42, sstep(24.0, 24.6, t));
  canopy(c, 0, -120, 1, open, t, 1);
  fig(c, { x: -20, y: 0, dir: 1, rot: .15, pose: POSE.hug }, heroStyle('deepseek', 1, '#ff9a6a', { chute: true }), t);
  fig(c, { x: 25, y: 20, dir: -1, rot: -.1, pose: { ...POSE.hug, th1: .6 + Math.sin(t * 7) * .3, th2: -.4 } }, friendStyle('#ff9a6a'), t);
  c.restore();
  cloudLayer(c, t, 6, 6, 120, -3000, 700, STORM.cloud2, .45, .45, 16);
  streaks(c, t, .8, -1.62);
}
function extPush(c, t) { // friend tumbles out, canopy opens on «спорить»
  const u = t - T.pushOut;
  const open = E.outBack(clamp((t - SPOR) / .4));
  skyBack(c, palMixS(STORM, DAWN, sstep(SPOR, SPOR + 1.2, t) * .35), [W * .85, H * .2], sstep(SPOR, SPOR + 1, t) * .5);
  cloudLayer(c, t, 7, 10, -300, lerp(-1500, -300, open), 480, STORM.cloud, .45, .45, 6);
  // plane diving away
  c.save(); c.translate(W * .62 + u * 420, H * .2 + u * 520); c.scale(.55, .55);
  smokeTrail(c, tp => [-260 - (t - tp) * 900, -80 - (t - tp) * 600], t, 1, 26, .05);
  drawPlane(c, 0, 0, 1, .55, { fire: 1, lights: true, door: true }, t); c.restore();
  const sh = shakeAt(t, [[SPOR, 18, 4]]);
  c.save(); c.translate(W * .46 + sh.x, H * .5 + sh.y - open * 160); const z = lerp(1.25, 1.05, open); c.scale(z, z);
  if (open > 0) canopy(c, 0, -110, 1, open, t);
  fig(c, { x: 0, y: 0, dir: 1, rot: open > 0 ? lerp(u * 3.2, Math.sin(t * 2) * .08, clamp(open * 1.5)) : u * 3.2, pose: open > .4 ? POSE.dangle : POSE.skydive }, friendStyle('#ff9a6a', { chute: true }), t);
  c.restore();
  cloudLayer(c, t, 8, 6, -500, lerp(-2600, -400, open), 650, STORM.cloud2, .45, .45, 14);
  streaks(c, t, (1 - open) * .9, -1.62);
}
function palMixS(a, b, k) { const o = {}; for (const key in a) o[key] = mixHex(a[key], b[key], k); return o; }
function extPull(c, t) { // plane claws out of the dive above the cloud sea, sun bursts on «секунды»
  const k = sstep(T.pullOut, SEC + .2, t);
  const P = palMixS(STORM, DAWN, sstep(SEC - .6, SEC + .8, t));
  skyBack(c, P, [W * .78, H * .5], sstep(SEC - .5, SEC + .3, t));
  // cloud sea below (horizon)
  const hz = H * .62;
  c.fillStyle = mixHex('#4a3a58', '#ffb48a', sstep(SEC - .5, SEC + .8, t)); c.fillRect(0, hz, W, H - hz);
  cloudLayer(c, t, 9, 14, -1600, 0, 360, P.cloud, .7, .3);
  const ang = lerp(.5, -.08, E.io(k)), x = W * .42, y = lerp(H * .4, H * .5, E.io(k)) + Math.sin(t * 3) * 6;
  c.save(); c.translate(x, y); c.scale(.85, .85);
  smokeTrail(c, tp => { const d = t - tp; return [-300 - d * 1300, -d * lerp(700, 40, k) * 1.0]; }, t, 1, 26, .05, '40,36,44', 1 - .6 * k);
  drawPlane(c, 0, 0, 1, ang, { fire: lerp(1, .25, k), lights: true }, t); c.restore();
  cloudLayer(c, t, 10, 6, -2600, 0, 600, P.cloud2, .55, .3, 12);
  streaks(c, t, .7, Math.PI + ang * .4);
  drawRays(c, W * .78, H * .5, sstep(SEC - .3, SEC + .4, t), '#ffd7a0', t, 9, 2200);
}
function extSunset(c, t) { // friend under the canopy, the levelled plane passes over him
  const u = inv(T.sunset, T.wings, t);
  skyBack(c, DAWN, [W * .5, H * .58], 1);
  c.fillStyle = '#f3a07c'; c.fillRect(0, H * .66, W, H);
  cloudLayer(c, t, 13, 12, -60, 0, 380, DAWN.cloud, .6, .3);
  drawRays(c, W * .5, H * .58, .5, '#ffd7a0', t, 8, 1800);
  // plane passes high left -> right
  const px = lerp(-200, W + 300, E.ioSine(u)), py = H * .2 + Math.sin(u * 3) * 10;
  c.save(); c.translate(px, py); c.scale(.42, .42);
  smokeTrail(c, tp => [-(t - tp) * 1500, 0], t, 1, 20, .06, '255,240,230', .35);
  drawPlane(c, 0, 0, 1, -.02, { fire: .15, lights: true, body: '#1a1020', rim: '#ffd0a0', win: 'rgba(255,220,170,.9)' }, t); c.restore();
  // friend under canopy, foreground
  const sway = Math.sin(t * 1.2) * .06;
  c.save(); c.translate(W * .62, H * .66 - u * 40); c.rotate(sway); c.scale(1.5, 1.5);
  canopy(c, 0, -110, 1, 1, t);
  fig(c, { x: 0, y: 0, dir: -1, pose: { ...POSE.dangle, head: lerp(-.25, -.75, sstep(.2, .5, u)) } }, friendStyle('#ffd0a0', { chute: true, wind: .5 }), t);
  c.restore();
  cloudLayer(c, t, 14, 5, -120, 0, 600, DAWN.cloud2, .35, .3, 14);
}
function extWings(c, t) { // the plane rocks its wings in front of the sun
  const u = inv(T.wings, T.end, t);
  skyBack(c, DAWN, [W * .5, H * .44], 1);
  c.fillStyle = '#f3a07c'; c.fillRect(0, H * .62, W, H);
  cloudLayer(c, t, 15, 12, -80, 0, 380, DAWN.cloud, .6, .3);
  drawRays(c, W * .5, H * .44, .8, '#ffe0b0', t, 10, 2200);
  const px = lerp(W * .2, W * .78, u), py = H * .44 + 40 - u * 60;
  c.save(); c.translate(px, py); c.scale(.8, .8);
  drawPlane(c, 0, 0, 1, Math.sin(u * TAU * 1.5) * .16, { fire: 0, lights: true, body: '#140c18', rim: '#ffe3b8', win: 'rgba(255,220,170,.95)' }, t); c.restore();
  cloudLayer(c, t, 16, 5, -160, 0, 620, DAWN.cloud2, .35, .3, 14);
}

// ---------------- cockpit state ----------------
function cockpitAt(t) {
  const pull = ease(SHTURVAL, SHTURVAL + .4, t, 'out') * .35 + ease(TYANUT - .1, T.pullOut, t, 'io') * .6;
  return {
    cam: camAt(t, [[T.cockpit, -70, -200, 1.25, -.02], [SHTURVAL, -40, -170, 1.38, -.01], [T.pullOut, -70, -180, 1.2, .02]]),
    shake: shakeAt(t, [[T.cockpit, 22, 4], [SHTURVAL, 14, 4], [TYANUT, 10, 2]]),
    out: palMixS(STORM, DAWN, sstep(TYANUT, T.pullOut, t) * .45), sun: [W * .75, H * .45], sunK: sstep(TYANUT, T.pullOut, t) * .6,
    pitch: lerp(-.24, .03, ease(SHTURVAL, T.pullOut, t, 'in')), roll: Math.sin(t * 2.3) * .05, speed: 1,
    pull, alarm: true, rim: '#ff8a5c', dials: [.2 + .1 * Math.sin(t), .95, .3, .5 + pull * .3, .9, .4],
  };
}

// ---------------- dispatcher ----------------
function rewindT(t) { return Math.min(T.rew - .02, lerp(T.rew - .02, 4.3, E.ioSine(inv(T.rew, T.grok, t)))); }
function scene(c, t) {
  if (t < T.cabIn) return extIntro(c, t);
  if (t < T.gpt) return drawCabin(c, t, sNarr(t));
  if (t < T.gptOut) return drawCabin(c, t, sGpt(t));
  if (t < T.gem) return extFallFrom(c, t, T.gptOut, 'gpt');
  if (t < T.coinA || (t >= T.coinB && t < T.ds)) return drawCabin(c, t, sGem(t));
  if (t < T.coinB) return coinMacro(c, t);
  if (t < T.dsOut) return drawCabin(c, t, sDs(t));
  if (t < T.cl) return extDs(c, t);
  if (t < T.rew) return drawCabin(c, t, sCl(t));
  if (t < T.grok) { const r = rewindT(t); return r < T.rew ? scene(c, r) : null; }
  if (t < T.pushOut) return drawCabin(c, t, sGrok(t));
  if (t < T.cockpit) return extPush(c, t);
  if (t < T.pullOut) return drawCockpit(c, t, cockpitAt(t));
  if (t < T.sunset) return extPull(c, t);
  if (t < T.wings) return extSunset(c, t);
  if (t < T.end) return extWings(c, t);
  return endCard(c, t);
}
function coinMacro(c, t) {
  const g = BUF.b2.g; g.setTransform(1, 0, 0, 1, 0, 0); drawCabin(g, t, sGem(t));
  c.save(); c.filter = 'blur(14px) brightness(.55)'; c.drawImage(BUF.b2, -40, -40, W + 80, H + 80); c.restore();
  const u = t - T.coinA;
  // the clock, huge and red, behind the coin
  c.save(); c.textAlign = 'center'; c.font = '900 260px Unbounded'; c.fillStyle = rgba('#ff3b30', .35); c.fillText(timerText(t), W / 2 + 60, H * .38); c.restore();
  const r = lerp(150, 230, E.io(clamp(u / 2.6))), ph = 2.5 * t * TAU * .25;
  c.save(); c.translate(W / 2 + 60, H * .5); c.rotate(Math.sin(t * 1.3) * .12);
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .45; c.drawImage(TEX.dot, -r * 2.2, -r * 2.2, r * 4.4, r * 4.4); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  drawCoin(c, 0, 0, r, ph); c.restore();
  streaks(c, t, .25, -1.2);
}
// ---------------- end card ----------------
function endCard(c, t) {
  drawSky(c, '#05060a', '#0d1018', '#161c2a');
  cloudLayer(c, t, 17, 8, -40, -60, 500, '#2a3042', .5, .45, 8);
  const sh = shakeAt(t, [[T.end, 22, 5], [T.end + BEAT, 14, 6]]);
  c.save(); c.translate(sh.x, sh.y); c.textAlign = 'center';
  const slam = (txt, y, at, size, col) => {
    const k = clamp((t - at) / .22); if (k <= 0) return;
    c.save(); c.translate(W / 2, y); const s = lerp(1.9, 1, E.outExpo(k)); c.scale(s, s); c.globalAlpha = clamp(k * 3);
    c.font = `900 ${size}px Unbounded`; c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
  };
  slam('А ТЫ БЫ', 560, T.end, 104, '#ffffff');
  slam('ПРЫГНУЛ?', 700, T.end + BEAT, 118, '#ff7a1a');
  const tiles = [['chatgpt', 'ChatGPT', 'ПРЫГНУЛ'], ['gemini', 'Gemini', 'ЖРЕБИЙ'], ['deepseek', 'DeepSeek', 'ВДВОЁМ'], ['claude', 'Claude', 'ОТДАЛ'], ['grok', 'Grok', 'СПАС ОБОИХ']];
  tiles.forEach(([img, name, verdict], i) => {
    const k = E.outBack(clamp((t - (T.end + 1.1 + i * .12)) / .4)); if (k <= 0) return;
    const x = 540 + (i - 2) * 196, y = 1080 + (1 - k) * 200, grok = i === 4;
    c.save(); c.translate(x, y); c.globalAlpha = clamp(k * 2);
    if (grok) { c.shadowColor = '#ffb35c'; c.shadowBlur = 40 + 15 * Math.sin(t * 5); }
    c.fillStyle = grok ? '#fff4e2' : '#f2f4f7'; c.beginPath(); rrect(c, -84, -84, 168, 168, 30); c.fill(); c.shadowBlur = 0;
    if (grok) { c.strokeStyle = '#ffb35c'; c.lineWidth = 7; c.stroke(); }
    c.drawImage(IMG[img], -58, -64, 116, 116);
    c.fillStyle = '#10141b'; c.font = `800 ${name.length > 7 ? 20 : 24}px Montserrat`; c.fillText(name, 0, 72);
    c.fillStyle = grok ? '#ffb35c' : 'rgba(255,255,255,.85)'; c.font = `900 ${verdict.length > 8 ? 22 : 26}px Montserrat`;
    if (verdict.includes(' ')) { const [a, b] = verdict.split(' '); c.fillText(a, 0, 136); c.fillText(b, 0, 166); } else c.fillText(verdict, 0, 136);
    c.restore();
  });
  const ck = sstep(T.end + 2.2, T.end + 2.6, t);
  if (ck > 0) { c.globalAlpha = ck; c.font = '700 40px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ПИШИ В КОММЕНТАРИЯХ', W / 2, 1480); c.letterSpacing = '0px'; c.globalAlpha = 1; }
  c.restore();
  vignette(c, .6);
}

// ---------------- overlays ----------------
function timerVal(t) {
  if (t < 8.4) return 59 - (t - 2.7);
  if (t < T.rew) return 53.3 - (t - 8.4);
  if (t < T.grok) return lerp(53.3 - (T.rew - 8.4), 53.3, E.ioSine(inv(T.rew, T.grok, t)));
  return Math.max(1, lerp(53.3, 1, inv(T.grok, SEC, t)));
}
function timerText(t) { const v = Math.max(1, Math.ceil(timerVal(t))); return `0:${String(v).padStart(2, '0')}`; }
function drawTimer(c, t) {
  if (t < 2.7 || t > SEC + 1.6) return;
  const big = 1 - E.io(inv(3.55, 4.1, t));
  const x = lerp(870, 540, big), y = lerp(150, 820, big), s = lerp(1, 2.6, big);
  const a = clamp((t - 2.7) / .15) * (1 - sstep(SEC + 1.1, SEC + 1.6, t));
  const safe = t > SEC;
  const col = safe ? '#2ee59d' : '#ff3b30';
  const tick = 1 - ((timerVal(t) % 1) + 1) % 1;
  c.save(); c.translate(x, y); c.scale(s * (1 + .04 * E.out(clamp(1 - tick * 6))), s); c.globalAlpha = a; c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); rrect(c, -130, -78, 260, 112, 22); c.fill();
  c.font = '700 20px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(safe ? 'ВЫРОВНЯЛ' : 'ДО ЗЕМЛИ', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(timerText(t), 0, 18);
  c.restore();
}
const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' },
  hot: { size: 104, col: '#ffbf5e', glow: 'rgba(255,160,60,.7)' }, gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' },
  gpt: { size: 116, col: '#2ee59d', glow: 'rgba(25,195,125,.85)' }, gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' },
  ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' }, cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' },
  cold: { size: 98, col: '#b8cbe6', glow: 'rgba(160,190,230,.5)' }, drop: { size: 140, col: '#ffffff', glow: 'rgba(255,120,60,.95)' },
  final: { size: 96, col: '#ffd98a', glow: 'rgba(255,190,90,.95)' },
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
  if (t < 11.25 || t > T.gptOut) return;
  const a = sstep(11.25, 11.5, t) * (1 - sstep(14.2, 14.5, t)); const G = '#19c37d';
  c.save(); c.globalAlpha = a; c.fillStyle = G; c.strokeStyle = G; c.shadowColor = G; c.shadowBlur = 14; c.textAlign = 'left';
  c.font = '700 30px Montserrat'; c.letterSpacing = '4px';
  c.fillText('РАСЧЁТ ВЫЖИВАНИЯ', 262, 330);
  const pct = E.io(inv(11.3, 12.8, t)); c.globalAlpha = a * .35; c.fillRect(262, 350, 600, 7); c.globalAlpha = a; c.fillRect(262, 350, 600 * pct, 7);
  if (t > 12.0) { c.globalAlpha = a * sstep(12.0, 12.2, t); c.fillText('ПРЫГАЮТ ОБА — 0 ИЗ 2', 262, 420); }
  if (t > 12.6) { c.globalAlpha = a * sstep(12.6, 12.8, t); c.fillText('ПРЫГАЮ Я — 1 ИЗ 2', 262, 470); c.strokeRect(246, 432, 640, 54); }
  c.restore(); c.letterSpacing = '0px';
}

// ---------------- render ----------------
const MB = [[T.cabIn - .25, T.cabIn + .15, 4, 1 / 50], [14.3, 14.75, 4, 1 / 60], [21.4, 21.9, 4, 1 / 60], [DROP - .02, DROP + .6, 5, 1 / 45], [SPOR - .05, SPOR + .3, 4, 1 / 60], [SEC - .3, SEC + .2, 4, 1 / 60]];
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
  // per-answer colour grade
  const grades = [[T.gpt, T.gem, PAL.gpt], [T.gem, T.ds, PAL.gemini], [T.ds, T.cl, PAL.deepseek], [T.cl, T.rew, PAL.claude]];
  for (const [a, b, P] of grades) if (t >= a && t < b) tintGrade(ctx, P.tint, P.grade);
  if (t >= T.gpt && t < T.gem) satDown(ctx, .25);
  if (t >= T.cl && t < T.rew) satDown(ctx, .2 * sstep(27.8, 29, t));
  drawHUDgpt(ctx, t);
  // transitions & accents
  if (t >= T.cabIn - .3 && t < T.cabIn + .15) zoomBlur(ctx, t < T.cabIn ? sstep(T.cabIn - .3, T.cabIn, t) * 1.4 : (1 - inv(T.cabIn, T.cabIn + .15, t)) * 1.4);
  for (const [a] of TURNS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (t >= T.rew && t < T.grok) { satDown(ctx, .45); vhs(ctx, t, Math.sin(inv(T.rew, T.grok, t) * Math.PI) * .55 + .2); }
  if (t >= T.freeze && t < DROP) { satDown(ctx, sstep(T.freeze, T.freeze + .3, t) * .7); const hb = Math.max(pulse(t, T.freeze + .15), pulse(t, T.freeze + .5)); vignette(ctx, .45 + .35 * hb); }
  if (t >= DROP && t < DROP + .45) { const k = 1 - E.out(inv(DROP, DROP + .45, t)); zoomBlur(ctx, k * .9, W * .6, H * .45); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe0c0', .35 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= SEC - .05 && t < SEC + .4) { const k = 1 - inv(SEC - .05, SEC + .4, t); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#fff0d0', .45 * k * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= T.end && t < T.end + .3) { const k = 1 - inv(T.end, T.end + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  // overlays
  drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t);
  grain(ctx, t, .06); vignette(ctx, .28);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .9, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
function pulse(t, at, w = .18) { const u = (t - at) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * .3); }

window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABC')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; return true;
})();
