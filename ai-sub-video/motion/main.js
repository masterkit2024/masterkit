// ===== «Последний костюм» — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wt = (spk, text, n = 0) => TL.words.filter(w => w.spk === spk && w.text === text)[n].t;
const SPK = TL.speak, DROP = TL.drop;
const T = {
  room: wt('narr', 'СПАСАТЕЛЬНЫЙ') - .05, gpt: SPK.gpt[0] - .07, gem: SPK.gemini[0] - .08, ds: SPK.deepseek[0] - .1, cl: SPK.claude[0] - .08,
  rew: 35.0, grok: SPK.grok[0] - .04, freeze: TL.grokAEnd + .1, back: TL.orda - .03, rise: wt('grok', 'НАВЕРХ') - .05, surf: TL.punch - .03, end: TL.endCard,
};
const AD = { at: 16.0, dur: 10.5 };
const NOAD = new URLSearchParams(location.search).has('noad');
const adK = t => NOAD ? 0 : sstep(AD.at - .2, AD.at + .3, t) * (1 - sstep(AD.at + AD.dur - .5, AD.at + AD.dur, t));
const MINUTY = wt('narr', 'МИНУТЫ'), SOLNCU = wt('grok', 'К СОЛНЦУ'), LUKI = wt('grok', 'ЛЮКИ'), PODNIMU = wt('grok', 'И ПОДНИМУ'), IH = wt('grok', 'ИХ');
function walkPose(t, sp = 8) { return lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * sp)); }
function base(t, face, glow) {
  return { face, faceGlow: glow, suitHang: true, red: 1, water: 60, leak: true, shake: shakeAt(t, []),
    hero: { x: -380, y: -132, dir: 1, pose: { ...POSE.brace, torso: POSE.brace.torso + Math.sin(t * 2) * .02 } },
    friend: { x: 230, y: -132, dir: -1, pose: { ...POSE.brace, head: .15 } } };
}
// ---------------- states ----------------
function sNarr(t) {
  const S = base(t, null, 0); S.water = lerp(40, 75, inv(T.room, T.gpt, t));
  S.suitGlow = sstep(wt('narr', 'КОСТЮМ') - .1, wt('narr', 'ОДИН') + .2, t) * (.7 + .3 * Math.sin(t * 6));
  S.cam = camAt(t, [[T.room, -60, -330, 1.0, 0], [5.6, -200, -380, 1.5, -.02], [wt('narr', 'ДРУГ'), 180, -330, 1.35, .02], [8.4, -60, -340, 1.15, 0], [T.gpt, -300, -380, 1.5, -.01]]);
  S.shake = shakeAt(t, [[T.room, 10, 4], [6.6, 6, 6]]); return S;
}
function sGpt(t) {
  const S = base(t, 'gpt', ease(T.gpt, T.gpt + .25, t, 'out')); S.water = lerp(75, 120, inv(T.gpt, T.gem, t));
  const grab = 9.55; if (t > grab) S.suitHang = false; if (t > grab + .5) S.hero.suit = true;
  if (t > grab && t < grab + .5) S.hero.ik = { h1: [-200, -400] };
  const walk = ease(11.3, 13.6, t); S.hero.x = lerp(-380, 800, walk); if (walk > 0 && walk < 1) S.hero.pose = walkPose(t);
  S.hatchOpen = ease(13.4, 13.8, t) * (1 - ease(14.6, 14.9, t)); if (t > 14.3) S.hero = null;
  const fw = ease(14.6, 15.3, t); S.friend.x = lerp(230, 520, fw); S.friend.dir = 1; S.friend.pose = fw > .9 ? { ...POSE.window, head: -.2 } : S.friend.pose;
  S.cam = camAt(t, [[T.gpt, -300, -380, 1.5, -.01], [11.2, -250, -360, 1.25, 0], [13.6, 600, -330, 1.2, .02], [15.4, 520, -360, 1.4, 0], [T.gem, 480, -380, 1.45, 0]]);
  S.shake = shakeAt(t, [[T.gpt, 6, 6], [14.7, 10, 6]]); return S;
}
function sGem(t) {
  const S = base(t, 'gemini', ease(T.gem, T.gem + .25, t, 'out')); S.water = lerp(120, 230, inv(T.gem, T.ds, t));
  S.hero.pose = lerpPose(POSE.brace, POSE.tablet, ease(T.gem, T.gem + .4, t));
  S.extra = (c, R) => { const h = R.hero.ha1; c.fillStyle = '#0b0d14'; c.fillRect(h[0] - 30, h[1] - 40, 60, 46); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,160,255,.9)'; c.fillRect(h[0] - 26, h[1] - 36, 52, 38); c.restore(); };
  S.cam = camAt(t, [[T.gem, -300, -380, 1.5, -.01], [19.5, -150, -330, 1.15, 0], [T.ds, -60, -300, 1.0, 0]]);
  S.shake = shakeAt(t, [[T.gem, 6, 6], [20.5, 8, 4]]); return S;
}
function sCl(t) {
  const S = base(t, 'claude', ease(T.cl, T.cl + .25, t, 'out')); S.water = lerp(160, 260, inv(T.cl, T.rew, t)); S.fish = true; S.red = lerp(1, .25, sstep(31.5, 33, t));
  const give = wt('claude', 'ОТДАМ'); if (t > give) S.suitHang = false; if (t > give + .7) S.friend.suit = true;
  if (t > give && t < give + .7) S.hero.ik = { h1: [-100, -260] };
  const fw = ease(31.0, 32.6, t); S.friend.x = lerp(230, 860, fw); S.friend.dir = 1; if (fw > 0 && fw < 1) S.friend.pose = walkPose(t); S.hatchOpen = ease(31.9, 32.2, t) * (1 - ease(32.9, 33.2, t)); if (t > 32.7) S.friend = null;
  const sit = ease(32.8, 33.7, t); S.hero.x = lerp(-380, -560, sit); S.hero.y = lerp(-132, -95, sit); S.hero.pose = lerpPose(S.hero.pose, { ...POSE.seat, head: -.25 }, sit);
  S.rimH = mixHex('#ff8a6a', '#ffc28a', sstep(32, 33.5, t));
  S.cam = camAt(t, [[T.cl, -300, -380, 1.5, -.01], [31.2, 200, -330, 1.15, 0], [33.0, -420, -330, 1.3, -.01], [T.rew, -560, -360, 1.7, 0]]);
  S.shake = shakeAt(t, [[T.cl, 6, 6]]); return S;
}
function sGrok(t) {
  const S = base(t, 'grok', ease(T.grok, T.grok + .3, t, 'out')); S.water = lerp(70, 110, inv(T.grok, DROP, t));
  const nad = wt('grok', 'НАДЕНУ'); if (t > nad - .1) S.suitHang = false; if (t > nad + .6) S.friend.suit = true;
  if (t > nad - .1 && t < nad + .6) S.hero.ik = { h1: [lerp(-200, 200, ease(nad, nad + .6, t)), -380] };
  const push = ease(37.5, 38.25, t); S.friend.x = lerp(230, -780, push); S.hero.x = lerp(-380, -560, push) + push * 0; if (push > 0) { S.hero.x = S.friend.x + 170; S.hero.dir = -1; S.hero.pose = POSE.push; S.friend.dir = -1; S.friend.pose = POSE.leap; }
  S.tubeOpen = ease(37.3, 37.6, t);
  S.cam = camAt(t, [[T.grok, -300, -420, 2.0, -.01], [37.0, -100, -360, 1.3, 0], [T.freeze, -620, -330, 1.35, -.02], [DROP, -680, -330, 1.5, -.02]]);
  S.shake = shakeAt(t, [[37.5, 10, 6]]); return S;
}
function sGrokBack(t) { // hatches + lever, the water drains, the boat tilts nose-up
  const S = base(t, 'grok', 1); S.friend = null; S.suitHang = false; S.tubeOpen = 0;
  S.hatchOpen = .35 * (1 - ease(LUKI - .1, LUKI + .1, t));
  const toHatch = ease(T.back, LUKI - .2, t); S.hero.x = lerp(-300, 690, toHatch); S.hero.pose = toHatch < 1 ? walkPose(t, 10) : POSE.slam;
  const lev = ease(PODNIMU, PODNIMU + .6, t); if (t > PODNIMU - .3) { S.hero.x = lerp(690, -560 + 60, ease(PODNIMU - .3, PODNIMU, t)); S.hero.dir = -1; S.hero.pose = POSE.lever; S.hero.ik = { h1: [-520 + Math.sin(-.9 + lev * 1.6) * 200, -40 - Math.cos(-.9 + lev * 1.6) * 200] }; }
  S.lever = lev;
  S.water = lerp(110, 10, ease(PODNIMU + .3, T.rise, t)); S.tilt = -.12 * ease(PODNIMU + .2, T.rise, t);
  S.cam = camAt(t, [[T.back, 0, -360, 1.15, 0], [LUKI, 520, -330, 1.3, .02], [PODNIMU + .2, -300, -360, 1.25, -.02], [T.rise, -200, -380, 1.1, 0]]);
  S.shake = shakeAt(t, [[LUKI - .05, 26, 5], [LUKI + .25, 18, 5], [PODNIMU + .3, 14, 2]]); return S;
}
// ---------------- exteriors ----------------
function extIntro(c, t) {
  const u = t / T.room;
  deepBack(c, t, lerp(.25, .7, u), 1 - u * .6);
  marineSnow(c, t, 1, 60);
  // depth counter
  const d = Math.round(lerp(120, 300, E.io(clamp(u)))), a = clamp(t / .4) * (1 - sstep(T.room - .4, T.room, t));
  c.save(); c.globalAlpha = a * .9; c.textAlign = 'center'; c.font = '700 40px Montserrat'; c.letterSpacing = '8px'; c.fillStyle = 'rgba(200,235,255,.8)'; c.fillText('ГЛУБИНА', W / 2 + 60, 470);
  c.letterSpacing = '0px'; c.font = '900 200px Unbounded'; c.shadowColor = 'rgba(120,210,255,.8)'; c.shadowBlur = 40; c.fillStyle = '#e8f7ff'; c.fillText(`${d} м`, W / 2 + 60, 680); c.restore();
  const z = kf(t, [[0, .9], [3.6, 1.0], [T.room, 3.6]]);
  const px = W * .55, py = H * .6 + Math.sin(t) * 10;
  c.save(); c.translate(px, py); c.scale(z, z); c.translate(-px, -py);
  bubbles(c, t, px + 160, py - 120, 140, 26, 900, 3, 1.2);
  sub(c, px, py, .9, .35 + Math.sin(t * .8) * .02, t, {});
  c.restore();
  vignette(c, .5, '#000814');
}
function extDs(c, t) { // rising together on the rope
  const u = inv(T.ds, T.cl, t);
  deepBack(c, t, lerp(.6, .25, u), 1); marineSnow(c, t, 1, -160);
  const x = W * .58, y = H * .42 + Math.sin(t * 1.3) * 14;
  c.save(); c.translate(x, y); c.scale(1.4, 1.4);
  const R = fig(c, { x: 0, y: 0, dir: 1, pose: POSE.swimUp, rot: Math.sin(t * .9) * .08 }, suited(heroStyle('deepseek', 1, '#9fd8ff')), t);
  const fy = 330 + Math.sin(t * 1.7) * 20, fx = -30 + Math.sin(t * 1.1) * 30;
  c.strokeStyle = '#e8d8a0'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(fx * .5 + 20, fy * .5, fx, fy - 160); c.stroke();
  fig(c, { x: fx, y: fy, dir: 1, pose: { ...POSE.dangle || POSE.swimUp, ua1: 2.9, ua2: 2.7 }, rot: Math.sin(t * 1.4) * .15 }, friendStyle('#9fd8ff'), t);
  c.restore();
  bubbles(c, t, x, y - 60, 120, 18, 700, 6);
  tint(c, '#4d6bfe', .2);
}
function extShoot(c, t) { // friend shot out of the torpedo tube toward the light
  const u = t - DROP, k = clamp(u / (T.back - DROP));
  deepBack(c, t, lerp(.6, .05, E.in(k)), 1 + k);
  marineSnow(c, t, 1, -400 - 900 * k);
  const subY = H * .78 + k * 900;
  sub(c, W * .4, subY, 1.0, .05, t, { tube: true });
  // the shot: friend rockets up in a column of bubbles
  const fy = lerp(subY - 20, -200, E.in(clamp(u / 2.2))), fx = W * .4 + 470 - u * 60;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, fy, 0, subY); g.addColorStop(0, 'rgba(220,245,255,.5)'); g.addColorStop(1, 'rgba(220,245,255,0)'); c.fillStyle = g; c.fillRect(fx - 50, fy, 100, subY - fy); c.restore();
  bubbles(c, t, fx, Math.min(subY, fy + 400), 90, 40, 500, 11, 1.4);
  if (fy > -150) fig(c, { x: fx, y: fy, dir: 1, pose: POSE.swimUp, rot: -.1 }, suited(friendStyle('#bfeaff')), t);
  // surface light grows on «к солнцу»
  const sk = sstep(SOLNCU - .3, SOLNCU + .4, t);
  if (sk > 0) { c.save(); c.globalCompositeOperation = 'screen'; const rg = c.createRadialGradient(W * .5, -100, 0, W * .5, -100, 1300); rg.addColorStop(0, rgba('#fff6d8', .9 * sk)); rg.addColorStop(1, rgba('#fff6d8', 0)); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.restore(); }
  if (u < .3) { const fk = 1 - u / .3; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fk; c.drawImage(TEX.dot, W * .4 + 470 - 300, subY - 300, 600, 600); c.restore(); }
}
function extRise(c, t) {
  const u = inv(T.rise, T.surf, t);
  deepBack(c, t, lerp(.35, .05, u), 1.5); marineSnow(c, t, 1, -1200);
  const y = lerp(H * .75, H * .35, E.in(u));
  bubbles(c, t, W * .5 - 300, y + 40, 300, 40, 900, 21, 1.4);
  sub(c, W * .5, y, .95, -.5, t, { alarm: 0, win: 'rgba(255,220,160,.9)' });
  streaks(c, t, .5, -Math.PI / 2, 'rgba(220,245,255,.35)');
}
function surface(c, t) { // sunrise: friend floats, the boat jumps out like a whale
  const u = inv(T.surf, T.end, t);
  const sea = H * .52;
  drawSky(c, '#2a2a5a', '#e07a6a', '#ffd29a', .45);
  const g = c.createRadialGradient(W * .7, sea - 60, 0, W * .7, sea - 60, 900); g.addColorStop(0, 'rgba(255,245,215,1)'); g.addColorStop(.07, 'rgba(255,220,160,.95)'); g.addColorStop(.35, 'rgba(255,150,110,.3)'); g.addColorStop(1, 'rgba(255,150,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  drawRays(c, W * .7, sea - 60, .45, '#ffe0b0', t, 8, 1800);
  // under the surface
  const ug = c.createLinearGradient(0, sea, 0, H); ug.addColorStop(0, '#2a7aa0'); ug.addColorStop(1, '#06243a'); c.fillStyle = ug; c.fillRect(0, sea, W, H - sea);
  // the boat breaches
  const br = clamp((t - (T.surf + .4)) / 1.1), settle = clamp((t - (T.surf + 1.5)) / 1.0);
  const by = lerp(sea + 300, sea - 40, E.outBack(br)) + settle * 10 + Math.sin(t * 1.5) * 6;
  const bang = lerp(-.35, -.02, E.out(br));
  sub(c, W * .42, by, .78, bang, t, { alarm: 0, win: 'rgba(255,220,160,.9)', rim: '#ffd0a0' });
  // Grok climbs out of the sail hatch
  const out = ease(IH - .2, IH + .5, t);
  if (out > 0) { const hx = W * .42 + Math.cos(bang) * 150 * .78 - Math.sin(bang) * (-230 * .78), hy = by + Math.sin(bang) * 150 * .78 + Math.cos(bang) * (-230 * .78);
    c.save(); c.beginPath(); c.rect(0, 0, W, hy); c.clip(); fig(c, { x: hx, y: hy + lerp(120, 20, out), s: .8, dir: 1, pose: { ...POSE.brace, ua1: 2.5, fa1: 2.9, head: -.15 } }, heroStyle('grok', 1, '#ffd0a0'), t); c.restore(); }
  // waves + splash
  c.fillStyle = 'rgba(40,120,160,.85)'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 30) c.lineTo(x, sea + Math.sin(x * .02 + t * 2) * 10 + Math.sin(x * .05 - t * 3) * 5); c.lineTo(W, H); c.fill();
  c.strokeStyle = 'rgba(255,230,200,.8)'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 30) { const y = sea + Math.sin(x * .02 + t * 2) * 10 + Math.sin(x * .05 - t * 3) * 5; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  if (br > 0 && br < 1) { const r = rng(5); for (let i = 0; i < 60; i++) { const a = -Math.PI / 2 + (r() - .5) * 1.6, sp = 400 + r() * 700, tt = br * 1.1; const x = W * .42 + (r() - .5) * 400 + Math.cos(a) * sp * tt, y = sea + Math.sin(a) * sp * tt + 900 * tt * tt; c.fillStyle = 'rgba(230,245,255,.85)'; c.beginPath(); c.arc(x, y, 4 + r() * 6, 0, TAU); c.fill(); } }
  // friend floating in the suit
  const fx = W * .78, fy = sea + 40 + Math.sin(t * 2) * 8;
  c.save(); c.beginPath(); c.rect(0, 0, W, sea + Math.sin(fx * .02 + t * 2) * 10 + 4); c.clip(); fig(c, { x: fx, y: fy + 40, s: .8, dir: -1, pose: { ...POSE.float, head: lerp(0, -.4, sstep(T.surf + .5, T.surf + 1.2, t)) } }, suited(friendStyle('#ffd0a0')), t); c.restore();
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
  c.save(); c.translate(636, lerp(1250, 1085, adK(t))); c.scale(s, s);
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
  const x = lerp(-230, 24, k), y = 300, w = 184, rowH = 176, h = rowH * 5 + 20;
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
  if (t < 12.4 || t > T.gem) return;
  const a = sstep(12.4, 12.7, t) * (1 - sstep(15.6, 16.0, t)); const G = '#19c37d';
  c.save(); c.globalAlpha = a; c.fillStyle = G; c.strokeStyle = G; c.shadowColor = G; c.shadowBlur = 14; c.textAlign = 'left'; c.font = '700 30px Montserrat'; c.letterSpacing = '4px';
  c.fillText('ВЫЖИВЕТ: 1 ИЗ 2', 262, 330); const pct = E.io(inv(12.5, 13.8, t)); c.globalAlpha = a * .35; c.fillRect(262, 350, 600, 7); c.globalAlpha = a; c.fillRect(262, 350, 600 * pct, 7);
  if (t > 14.7) { c.globalAlpha = a * sstep(14.7, 14.9, t); c.fillText('ЛОГИЧНО ✓', 262, 420); c.strokeRect(246, 382, 300, 54); }
  c.restore(); c.letterSpacing = '0px';
}

// ---------------- render ----------------
const MB = [[T.room - .25, T.room + .1, 4, 1 / 50], [DROP - .02, DROP + .5, 5, 1 / 45], [LUKI - .1, LUKI + .3, 3, 1 / 50], [T.surf + .3, T.surf + 1.2, 3, 1 / 60]];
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
function rewindT(t) { return Math.min(T.rew - .02, lerp(T.rew - .02, T.room + .3, E.ioSine(inv(T.rew, T.grok, t)))); }
function scene(c, t) {
  if (t < T.room) return extIntro(c, t);
  if (t < T.gpt) return compartment(c, t, sNarr(t));
  if (t < T.gem) return compartment(c, t, sGpt(t));
  if (t < T.ds) return compartment(c, t, sGem(t));
  if (t < T.cl) return extDs(c, t);
  if (t < T.rew) return compartment(c, t, sCl(t));
  if (t < T.grok) { const r = rewindT(t); return r < T.rew ? scene(c, r) : null; }
  if (t < DROP) return compartment(c, t, sGrok(t));
  if (t < T.back) return extShoot(c, t);
  if (t < T.rise) return compartment(c, t, sGrokBack(t));
  if (t < T.surf) return extRise(c, t);
  if (t < T.end) return surface(c, t);
  return endCard(c, t);
}
function phoneInsert(c, t) {
  const a = T.gem + .9, b = T.ds - .1, k = E.outBack(clamp((t - a) / .35)) * (1 - E.in(clamp((t - b + .3) / .3))); if (k <= 0) return;
  c.save(); c.translate(700, lerp(1500, 640, k)); c.rotate(.05 + Math.sin(t * 1.4) * .02);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; c.fillStyle = '#0a0b10'; c.beginPath(); rrect(c, -210, -400, 420, 800, 56); c.fill(); c.shadowBlur = 0;
  const sg = c.createLinearGradient(0, -380, 0, 380); sg.addColorStop(0, '#141a33'); sg.addColorStop(1, '#0b0f1f'); c.fillStyle = sg; c.beginPath(); rrect(c, -188, -378, 376, 756, 42); c.fill();
  c.drawImage(IMG.gemini, -36, -320, 72, 72); c.fillStyle = '#cfd8ff'; c.font = '800 28px Montserrat'; c.textAlign = 'center'; c.fillText('Gemini', 0, -215);
  c.fillStyle = '#2a3566'; c.beginPath(); rrect(c, -40, -180, 210, 70, 24); c.fill(); c.fillStyle = '#fff'; c.font = '700 21px Montserrat'; c.fillText('SOS! Тонем!', 65, -150); c.fillText('Помогите!!!', 65, -124);
  const e = clamp((t - a - .5) / .3); c.globalAlpha = e; c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -165, -70, 330, 300, 26); c.fill();
  c.fillStyle = '#3b7cf6'; c.beginPath(); c.arc(0, -12, 32, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '900 40px Montserrat'; c.fillText('✓', 0, 2);
  c.fillStyle = '#10141b'; c.font = '800 24px Montserrat'; c.fillText('Обращение принято', 0, 56);
  c.fillStyle = '#5a6272'; c.font = '600 20px Montserrat'; c.fillText('Ответ в течение', 0, 96); c.fillStyle = '#e8453c'; c.font = '900 34px Montserrat'; c.fillText('48 ЧАСОВ', 0, 140);
  c.fillStyle = '#3b7cf6'; c.beginPath(); rrect(c, -80, 168, 160, 44, 22); c.fill(); c.fillStyle = '#fff'; c.font = '800 22px Montserrat'; c.fillText('ОК', 0, 198);
  c.restore(); c.globalAlpha = 1;
}
function endCard(c, t) {
  drawSky(c, '#02060c', '#06121e', '#0a1a2a');
  marineSnow(c, t, .5, -40);
  const sh = shakeAt(t, [[T.end, 22, 5], [T.end + BEAT, 14, 6]]);
  c.save(); c.translate(sh.x, sh.y); c.textAlign = 'center';
  const slam = (txt, y, at, size, col) => { const k = clamp((t - at) / .22); if (k <= 0) return; c.save(); c.translate(W / 2, y); const s = lerp(1.9, 1, E.outExpo(k)); c.scale(s, s); c.globalAlpha = clamp(k * 3);
    c.font = `900 ${size}px Unbounded`; const w = c.measureText(txt).width; if (w > 980) c.scale(980 / w, 980 / w); c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); };
  slam('А ТЫ БЫ ОТДАЛ', 560, T.end, 96, '#ffffff');
  slam('КОСТЮМ?', 710, T.end + BEAT, 140, SUIT);
  const tiles = [['chatgpt', 'ChatGPT', ['ВСПЛЫЛ']], ['gemini', 'Gemini', ['ЖДЁТ', 'ОТВЕТА']], ['deepseek', 'DeepSeek', ['ТРОСОМ']], ['claude', 'Claude', ['ОТДАЛ']], ['grok', 'Grok', ['СПАС', 'ОБОИХ']]];
  tiles.forEach(([img, name, v], i) => {
    const k = E.outBack(clamp((t - (T.end + 1.1 + i * .12)) / .4)); if (k <= 0) return;
    const x = 540 + (i - 2) * 196, y = 1060 + (1 - k) * 200, grok = i === 4;
    c.save(); c.translate(x, y); c.globalAlpha = clamp(k * 2);
    if (grok) { c.shadowColor = '#ffb35c'; c.shadowBlur = 40 + 15 * Math.sin(t * 5); }
    c.fillStyle = grok ? '#fff4e2' : '#f2f4f7'; c.beginPath(); rrect(c, -84, -84, 168, 168, 30); c.fill(); c.shadowBlur = 0;
    if (grok) { c.strokeStyle = '#ffb35c'; c.lineWidth = 7; c.stroke(); }
    c.drawImage(IMG[img], -58, -64, 116, 116);
    c.fillStyle = '#10141b'; c.font = `800 ${name.length > 7 ? 20 : 24}px Montserrat`; c.fillText(name, 0, 72);
    c.fillStyle = grok ? '#ffb35c' : 'rgba(255,255,255,.85)'; c.font = '900 24px Montserrat'; v.forEach((s, j) => c.fillText(s, 0, 132 + j * 30));
    c.restore();
  });
  const ck = sstep(T.end + 2.2, T.end + 2.6, t);
  if (ck > 0) { c.globalAlpha = ck; c.font = '700 40px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ПИШИ В КОММЕНТАРИЯХ', W / 2, 1480); c.letterSpacing = '0px'; c.globalAlpha = 1; }
  c.restore(); vignette(c, .6);
}
// ---------------- timer «ДО ДНА» ----------------
function timerVal(t) {
  if (t < T.rew) return 59 - (t - MINUTY) * .9;
  if (t < T.grok) return lerp(59 - (T.rew - MINUTY) * .9, 59, E.ioSine(inv(T.rew, T.grok, t)));
  return Math.max(1, lerp(59, 1, inv(T.grok, T.rise, t)));
}
function timerText(t) { const v = Math.max(0, Math.ceil(timerVal(t))); return `0:${String(v).padStart(2, '0')}`; }
function drawTimer(c, t) {
  if (t < MINUTY - .05 || t >= T.end - .2) return;
  const big = 1 - E.io(inv(MINUTY + .7, MINUTY + 1.2, t));
  const x = lerp(860, 600, big), y = lerp(150, 980, big), s = lerp(1, 2.2, big);
  const safe = t >= T.rise, col = safe ? '#2ee59d' : '#7fd8ff';
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((t - MINUTY) / .15) * (1 - sstep(T.end - .5, T.end - .2, t)); c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -130, -78, 260, 112, 22); c.fill();
  c.font = '700 20px Montserrat'; c.letterSpacing = '5px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(safe ? 'ВСПЛЫВАЕМ' : 'ДО ДНА', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(timerText(t), 0, 18);
  c.restore();
}
function watermark(c, t) { // «protocol_ttb» — always on screen, above the AI panel
  c.save(); c.globalAlpha = .6 * clamp(t / .4); c.font = '800 34px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText('protocol_ttb', 32, 262); c.restore(); c.letterSpacing = '0px';
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.drawImage(BUF.acc, 0, 0);
  const grades = [[T.gpt, T.gem, '#19c37d', .3], [T.gem, T.ds, '#6b8cff', .25], [T.cl, T.rew, '#ff9b62', .2]];
  for (const [a, b, col, k] of grades) if (t >= a && t < b) tintGrade(ctx, col, k);
  if (t >= T.gem && t < T.ds) phoneInsert(ctx, t);
  drawHUDgpt(ctx, t);
  if (t >= T.room - .3 && t < T.room + .15) zoomBlur(ctx, t < T.room ? sstep(T.room - .3, T.room, t) * 1.4 : (1 - inv(T.room, T.room + .15, t)) * 1.4);
  for (const [a] of TURNS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (t >= T.rew && t < T.grok) { satDown(ctx, .45); vhs(ctx, t, Math.sin(inv(T.rew, T.grok, t) * Math.PI) * .55 + .2); }
  if (t >= T.freeze && t < DROP) { satDown(ctx, sstep(T.freeze, T.freeze + .2, t) * .7); const hb = Math.max(pulse(t, T.freeze + .1, .2), pulse(t, T.freeze + .45, .2)); vignette(ctx, .45 + .35 * hb); }
  if (t >= DROP && t < DROP + .45) { const k = 1 - E.out(inv(DROP, DROP + .45, t)); zoomBlur(ctx, k * .9, W * .6, H * .7); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#e0f6ff', .35 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= T.surf - .1 && t < T.surf + .35) { const k = 1 - inv(T.surf - .1, T.surf + .35, t); ctx.fillStyle = rgba('#ffffff', .55 * k * k); ctx.fillRect(0, 0, W, H); }
  if (t >= T.end && t < T.end + .3) { const k = 1 - inv(T.end, T.end + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t); watermark(ctx, t);
  grain(ctx, t, .06); vignette(ctx, .3);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .9, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
function pulse(t, at, w = .18) { const u = (t - at) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * .3); }
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABCabc_✓')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; return true;
})();
