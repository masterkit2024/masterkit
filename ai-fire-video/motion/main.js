// ===== «Пожар: кого вынесешь?» — direction =====
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { acc: mkCanvas(W, H), sub: mkCanvas(W, H), tmp: mkCanvas(W, H), b2: mkCanvas(W, H) };
for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
const wt = (spk, text, n = 0) => TL.words.filter(w => w.spk === spk && w.text === text)[n].t;
const SPK = TL.speak, DROP = TL.drop;
const T = {
  hall: wt('narr', 'ОГОНЬ') - .05, gpt: SPK.gpt[0] - .07, gem: SPK.gemini[0] - .08, ds: SPK.deepseek[0] - .1, cl: SPK.claude[0] - .08,
  rew: 31.6, grok: SPK.grok[0] - .04, freeze: TL.grokAEnd + .1, out: TL.punch - .05, end: TL.endCard,
};
const AD = { at: 12.9, dur: 10.5 };            // ad overlay window (composited in finish.sh)
const NOAD = new URLSearchParams(location.search).has('noad');   // version without the ad
const adK = t => NOAD ? 0 : sstep(AD.at - .2, AD.at + .3, t) * (1 - sstep(AD.at + AD.dur - .5, AD.at + AD.dur, t));
const GOREIT = wt('narr', 'ГОРИТ'), POVS = wt('narr', 'ПОВСЮДУ'), RUHNUT = wt('grok', 'РУХНУТ'), DAZHE = wt('grok', 'ДАЖЕ');
const POS = { gpt: -560, gemini: -280, deepseek: 0, claude: 280, grok: 560 };
const EXITX = -1060;
function walkPose(t, sp = 8) { return lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * sp)); }
function runPose(t) { const ph = (t * 3.3) % 1; return lerpPose(POSE.runA, POSE.runB, Math.sin(ph * TAU) * .5 + .5); }
function row(t, skip = []) { // the five standing in the hall
  return AIS.filter(k => !skip.includes(k)).map(k => ({ k, x: POS[k], y: -132, dir: k === 'grok' || k === 'claude' ? -1 : 1, pose: { ...POSE.brace, torso: POSE.brace.torso + Math.sin(t * 2 + POS[k]) * .02, head: .1 + Math.sin(t + POS[k]) * .05 } }));
}
const byK = (S, k) => S.chars.find(c => c.k === k);

// ---------------- states ----------------
function sNarr(t) {
  const S = { chars: row(t), fire: lerp(.2, .38, inv(T.hall, T.gpt, t)) };
  S.cam = camAt(t, [[T.hall, 0, -330, .95, 0], [5.9, -420, -330, 1.35, -.02], [6.9, 380, -330, 1.35, .02], [T.gpt, 0, -340, 1.1, 0]]);
  S.shake = shakeAt(t, [[T.hall, 10, 4]]);
  return S;
}
function sGpt(t) {
  const S = { chars: row(t), fire: lerp(.38, .5, inv(T.gpt, T.gem, t)) };
  const g = byK(S, 'gpt'); g.pose = POSE.proud;
  const walk = ease(11.4, 12.95, t, 'in'); g.x = lerp(POS.gpt, EXITX - 60, walk); if (walk > 0) g.pose = walkPose(t);
  for (const c of S.chars) if (c.k !== 'gpt') c.pose = { ...c.pose, head: .35 }, c.dir = -1;
  S.extra = (c, R) => { const k = sstep(10.4, 10.7, t); if (k > 0 && R.gpt) crown(c, R.gpt.head, k, t); };
  S.cam = camAt(t, [[T.gpt, -500, -380, 1.6, -.02], [11.3, -560, -360, 1.5, -.01], [T.gem, -820, -330, 1.15, -.02]]);
  return S;
}
function crown(c, h, k, t) {
  c.save(); c.translate(h[0], h[1] - 60 - 10 * (1 - k)); c.globalAlpha = k; c.scale(1 + .05 * Math.sin(t * 5), 1);
  c.fillStyle = '#ffcf4a'; c.beginPath(); c.moveTo(-34, 10); c.lineTo(-38, -26); c.lineTo(-16, -6); c.lineTo(0, -34); c.lineTo(16, -6); c.lineTo(38, -26); c.lineTo(34, 10); c.closePath(); c.fill();
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * .5; c.drawImage(TEX.dot, -60, -70, 120, 120); c.restore();
}
function sGem(t) {
  const S = { chars: row(t, ['gpt']), fire: lerp(.5, .72, inv(T.gem, T.ds, t)) };
  const g = byK(S, 'gemini'); g.pose = POSE.sign;
  const run = ease(18.1, 19.3, t, 'in'); g.x = lerp(POS.gemini, EXITX - 80, run); if (run > 0) { g.pose = runPose(t); g.dir = -1; }
  S.extra = (c, R) => { if (run < .05 && R.gemini) { const h = R.gemini.ha1; sign(c, h[0] + 10, h[1] - 40, t); } };
  S.cam = camAt(t, [[T.gem, -300, -420, 1.55, -.01], [16.0, -260, -400, 1.45, 0], [18.0, -300, -380, 1.3, .01], [T.ds, -560, -340, 1.05, -.02]]);
  return S;
}
function sign(c, x, y, t, txt = ['ЖДУ', 'РАЗРЕШЕНИЯ…']) {
  c.save(); c.translate(x, y); c.rotate(-.05 + Math.sin(t * 2) * .03);
  c.fillStyle = '#f4f6fb'; c.beginPath(); rrect(c, -150, -110, 300, 150, 16); c.fill(); c.strokeStyle = '#3b7cf6'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#10141b'; c.textAlign = 'center'; c.font = '900 34px Montserrat'; c.fillText(txt[0], 0, -58); c.font = '800 28px Montserrat'; c.fillText(txt[1], 0, -20);
  c.save(); c.translate(0, 14); c.rotate(t * 6); c.strokeStyle = '#3b7cf6'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 1.5); c.stroke(); c.restore();
  c.restore();
}
function sDs(t) {
  const S = { chars: row(t, ['gpt', 'gemini']), fire: lerp(.72, .82, inv(T.ds, T.cl, t)) };
  const d = byK(S, 'deepseek'), grab = ease(19.4, 20.0, t);
  const walk = ease(20.3, 26.3, t); d.x = lerp(POS.deepseek, EXITX - 40, walk); d.dir = -1; d.pose = walk > 0 ? walkPose(t, 6) : POSE.brace;
  const copied = t > wt('deepseek', 'И СТАНУ');
  d.face = copied ? 'gpt' : 'deepseek';
  S.extra = (c, R) => {
    if (grab > .5 && R.deepseek) carriedAI(c, R.deepseek, 'gpt', t);
    // copy bar above them
    const k = sstep(20.4, 20.7, t), p = clamp(inv(20.6, 23.0, t)); if (k <= 0 || !R.deepseek) return;
    const h = R.deepseek.head; c.save(); c.translate(h[0], h[1] - 150); c.globalAlpha = k;
    c.fillStyle = 'rgba(8,10,20,.85)'; c.beginPath(); rrect(c, -190, -50, 380, 96, 20); c.fill(); c.strokeStyle = '#8fa4ff'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 24px Montserrat'; c.fillText(t < 24.7 ? 'КОПИРУЮ CHATGPT…' : 'ГОТОВО. Я ЛУЧШЕ 😎', 0, -14);
    c.fillStyle = 'rgba(143,164,255,.3)'; c.fillRect(-160, 6, 320, 16); c.fillStyle = '#8fa4ff'; c.fillRect(-160, 6, 320 * p, 16); c.restore();
  };
  S.cam = camAt(t, [[T.ds, 0, -400, 1.5, 0], [21.5, -150, -380, 1.25, -.01], [24.0, -500, -370, 1.3, -.01], [T.cl, -800, -340, 1.15, -.02]]);
  return S;
}
function sCl(t) {
  const S = { chars: row(t, ['gpt', 'gemini', 'deepseek']), fire: lerp(.82, .9, inv(T.cl, T.rew, t)) };
  const c0 = byK(S, 'claude'); const walk = ease(27.4, 31.4, t); c0.x = lerp(POS.claude, EXITX - 40, walk); c0.dir = -1; c0.pose = walk > 0 ? walkPose(t, 6) : POSE.brace;
  S.extra = (c, R) => { if (t > 26.9 && R.claude) { const G = carriedAI(c, R.claude, 'gemini', t); sign(c, G.ha1[0], G.ha1[1] - 10, t, ['ЗАЯВКА', 'НА СПАСЕНИЕ']); } };
  S.cam = camAt(t, [[T.cl, 280, -400, 1.5, .01], [28.5, 0, -380, 1.3, 0], [T.rew, -650, -360, 1.25, -.02]]);
  return S;
}
// Grok: «никого выбирать не буду» -> drop -> carries everyone out one by one
const TRIPS = () => [[DROP, 37.0, 'claude'], [37.0, 38.15, 'gemini'], [38.15, DAZHE - .05, 'deepseek'], [DAZHE - .05, T.out - .1, 'gpt']];
function sGrok(t) {
  const S = { chars: row(t), fire: lerp(.85, 1, inv(T.grok, T.out, t)) };
  const gk = byK(S, 'grok'); gk.dir = -1;
  S.cam = camAt(t, [[T.grok, 560, -460, 2.1, 0], [34.0, 520, -420, 1.8, 0], [T.freeze, 480, -400, 1.5, 0], [DROP - .01, 470, -390, 1.6, 0]]);
  S.shake = shakeAt(t, [[T.freeze + .2, 8, 5]]);
  if (t < DROP) { gk.pose = lerpPose(POSE.brace, POSE.carry, sstep(T.freeze, DROP, t) * .2); return S; }
  // the trips
  const trips = TRIPS(); let tr = trips[trips.length - 1];
  for (const q of trips) if (t >= q[0] && t < q[1]) tr = q;
  const done = trips.filter(q => q[1] <= t).map(q => q[2]);
  const [a, b, k] = tr, u = clamp((t - a) / (b - a));
  S.chars = S.chars.filter(c => c.k === 'grok' || (c.k !== k && !done.includes(c.k)));
  for (const c of S.chars) if (c.k !== 'grok') { c.pose = POSE.cower; c.y = -100; }
  gk.x = lerp(POS[k] + 60, EXITX - 100, E.io(u)); gk.pose = runPose(t);
  S.extra = (c, R) => { if (R.grok) { const C = carriedAI(c, R.grok, k, t); if (k === 'gpt' && t > DAZHE + .4) guilty(c, C.head, t); } };
  if (t > RUHNUT - .35) S.fallenBeam = { i: 3, x: lerp(POS.deepseek + 60, EXITX - 100, E.io(clamp((RUHNUT - .25 - 38.15) / (DAZHE - .05 - 38.15)))) + 160, u: (t - (RUHNUT - .35)) / .4 };
  S.cam = { x: gk.x + 80, y: -360, z: 1.25, r: -.02 };
  S.shake = shakeAt(t, [[DROP, 30, 3.2], [37.0, 10, 6], [38.15, 10, 6], [RUHNUT + .05, 26, 3.5], [DAZHE - .05, 10, 6]]);
  return S;
}
function guilty(c, h, t) { c.save(); c.translate(h[0] + 40, h[1] - 80); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); rrect(c, -50, -34, 100, 56, 22); c.fill(); c.beginPath(); c.moveTo(-10, 20); c.lineTo(-22, 38); c.lineTo(6, 20); c.fill();
  c.fillStyle = '#10141b'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-24 + i * 24, -6, 6 + 2 * Math.max(0, Math.sin(t * 6 - i)), 0, TAU); c.fill(); } c.restore(); }

// ---------------- exteriors ----------------
function extIntro(c, t) {
  const burn = sstep(GOREIT - .05, GOREIT + .5, t);
  const cam = camAt(t, [[0, 0, -400, .55, 0], [GOREIT, 0, -1100, .6, 0], [3.3, -150, -1500, .8, -.01], [4.3, 120, -1300, .9, .01], [T.hall, 290, -1350, 2.8, 0]]);
  const sh = shakeAt(t, [[GOREIT, 24, 3]]); cam.x += sh.x * .5; cam.y += sh.y * .5;
  streetScene(c, t, cam, burn, null);
  if (t > GOREIT && t < GOREIT + .4) { const k = 1 - (t - GOREIT) / .4; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#ffb060', .5 * k); c.fillRect(0, 0, W, H); c.restore(); }
}
function extFinale(c, t) {
  const u = inv(T.out, T.end, t);
  const cam = { x: -30, y: lerp(-330, -380, u), z: lerp(1.2, 1.12, u), r: 0 };
  streetScene(c, t, cam, 1, cc => {
    // the roof sinks
    const sink = E.in(clamp((t - T.out - .6) / 1.8)) * 600;
    if (sink > 0) { cc.save(); cc.globalCompositeOperation = 'lighter'; cc.globalAlpha = .7; cc.drawImage(TEX.dot, -700, -2400 + sink, 1400, 1100); cc.restore(); }
    const lineup = [['gpt', -280, POSE.brace], ['gemini', -130, POSE.brace], ['grok', 40, POSE.slump], ['deepseek', 210, POSE.brace], ['claude', 360, POSE.brace]];
    for (const [k, x, p] of lineup) { const R = fig(cc, { x, y: k === 'grok' ? -70 : -132, dir: x < 0 ? 1 : -1, pose: { ...p, head: k === 'grok' ? .55 : .15 } }, aiStyle(k), t);
      if (k === 'grok') { cc.save(); cc.globalAlpha = .45; cc.fillStyle = '#000'; cc.beginPath(); cc.ellipse(R.head[0], R.head[1], 34, 36, 0, 0, TAU); cc.fill(); cc.restore(); } }
  });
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
function drawHUDgpt(c, t) {}

// ---------------- render ----------------
const MB = [[T.hall - .25, T.hall + .1, 4, 1 / 50], [DROP - .02, DROP + .5, 5, 1 / 45], [37.0 - .05, 37.0 + .15, 3, 1 / 50], [38.15 - .05, 38.15 + .15, 3, 1 / 50], [RUHNUT - .1, RUHNUT + .35, 4, 1 / 50]];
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
function rewindT(t) { return Math.min(T.rew - .02, lerp(T.rew - .02, T.hall + .3, E.ioSine(inv(T.rew, T.grok, t)))); }
function scene(c, t) {
  if (t < T.hall) return extIntro(c, t);
  if (t < T.gpt) return hall(c, t, sNarr(t));
  if (t < T.gem) return hall(c, t, sGpt(t));
  if (t < T.ds) return hall(c, t, sGem(t));
  if (t < T.cl) return hall(c, t, sDs(t));
  if (t < T.rew) return hall(c, t, sCl(t));
  if (t < T.grok) { const r = rewindT(t); return r < T.rew ? scene(c, r) : null; }
  if (t < T.out) return hall(c, t, sGrok(t));
  if (t < T.end) return extFinale(c, t);
  return endCard(c, t);
}
function endCard(c, t) {
  drawSky(c, '#05060a', '#0d1018', '#1a1010');
  embers(c, t, .5, 3);
  const sh = shakeAt(t, [[T.end, 22, 5], [T.end + BEAT, 14, 6]]);
  c.save(); c.translate(sh.x, sh.y); c.textAlign = 'center';
  const slam = (txt, y, at, size, col) => { const k = clamp((t - at) / .22); if (k <= 0) return; c.save(); c.translate(W / 2, y); const s = lerp(1.9, 1, E.outExpo(k)); c.scale(s, s); c.globalAlpha = clamp(k * 3);
    c.font = `900 ${size}px Unbounded`; const w = c.measureText(txt).width; if (w > 980) c.scale(980 / w, 980 / w); c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); };
  slam('А ТЫ КОГО', 560, T.end, 100, '#ffffff');
  slam('БЫ ВЫНЕС?', 700, T.end + BEAT, 120, '#ff8a3a');
  const tiles = [['chatgpt', 'ChatGPT', 'СЕБЯ'], ['gemini', 'Gemini', 'ЖДАЛА'], ['deepseek', 'DeepSeek', 'КОПИЮ'], ['claude', 'Claude', 'GEMINI'], ['grok', 'Grok', 'ВСЕХ']];
  tiles.forEach(([img, name, verdict], i) => {
    const k = E.outBack(clamp((t - (T.end + 1.1 + i * .12)) / .4)); if (k <= 0) return;
    const x = 540 + (i - 2) * 196, y = 1060 + (1 - k) * 200, grok = i === 4;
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
  if (ck > 0) { c.globalAlpha = ck; c.font = '700 40px Montserrat'; c.letterSpacing = '6px'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ПИШИ В КОММЕНТАРИЯХ', W / 2, 1460); c.letterSpacing = '0px'; c.globalAlpha = 1; }
  c.restore(); vignette(c, .6);
}
// ---------------- timer «ДО ОБРУШЕНИЯ» ----------------
function timerVal(t) {
  if (t < T.rew) return 30 - (t - POVS) * .6;
  if (t < T.grok) return lerp(30 - (T.rew - POVS) * .6, 30, E.ioSine(inv(T.rew, T.grok, t)));
  return Math.max(1, lerp(30, 1, inv(T.grok, T.out, t)));
}
function timerText(t) { const v = Math.max(0, Math.ceil(timerVal(t))); return `0:${String(v).padStart(2, '0')}`; }
function drawTimer(c, t) {
  if (t < POVS - .05 || t >= T.end - .2) return;
  const big = 1 - E.io(inv(POVS + .7, POVS + 1.2, t));
  const x = lerp(860, 600, big), y = lerp(150, 760, big), s = lerp(1, 2.4, big);
  const safe = t >= T.out, col = safe ? '#2ee59d' : '#ff6a2a';
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((t - POVS) / .15) * (1 - sstep(T.end - .5, T.end - .2, t)); c.textAlign = 'center';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); rrect(c, -140, -78, 280, 112, 22); c.fill();
  c.font = '700 19px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText(safe ? 'ВСЕ СПАСЕНЫ' : 'ДО ОБРУШЕНИЯ', 0, -46); c.letterSpacing = '0px';
  c.font = '900 64px Unbounded'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(timerText(t), 0, 18);
  c.restore();
}
function renderAt(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  renderScene(t); ctx.drawImage(BUF.acc, 0, 0);
  const grades = [[T.gpt, T.gem, '#19c37d', .3], [T.gem, T.ds, '#6b8cff', .25], [T.ds, T.cl, '#4d6bfe', .25], [T.cl, T.rew, '#ff9b62', .2]];
  for (const [a, b, col, k] of grades) if (t >= a && t < b) tintGrade(ctx, col, k);
  if (t >= T.hall - .3 && t < T.hall + .15) zoomBlur(ctx, t < T.hall ? sstep(T.hall - .3, T.hall, t) * 1.4 : (1 - inv(T.hall, T.hall + .15, t)) * 1.4);
  for (const [a] of TURNS) if (t >= a && t < a + .18) glitch(ctx, t, 1 - inv(a, a + .18, t), 3);
  if (t >= T.rew && t < T.grok) { satDown(ctx, .45); vhs(ctx, t, Math.sin(inv(T.rew, T.grok, t) * Math.PI) * .55 + .2); }
  if (t >= T.freeze && t < DROP) { satDown(ctx, sstep(T.freeze, T.freeze + .2, t) * .7); const hb = Math.max(pulse(t, T.freeze + .1, .2), pulse(t, T.freeze + .45, .2)); vignette(ctx, .45 + .35 * hb); }
  if (t >= DROP && t < DROP + .45) { const k = 1 - E.out(inv(DROP, DROP + .45, t)); zoomBlur(ctx, k * .9, W * .5, H * .5); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ffe0c0', .35 * k); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (t >= T.out - .1 && t < T.out + .3) { const k = 1 - inv(T.out - .1, T.out + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  if (t >= T.end && t < T.end + .3) { const k = 1 - inv(T.end, T.end + .3, t); ctx.fillStyle = rgba('#ffffff', .5 * k * k); ctx.fillRect(0, 0, W, H); }
  drawTimer(ctx, t); drawPanel(ctx, t); drawTag(ctx, t); drawSubs(ctx, t);
  grain(ctx, t, .06); vignette(ctx, .3);
  const fo = Math.max(1 - sstep(0, .3, t), sstep(TL.duration - .9, TL.duration, t));
  if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
function pulse(t, at, w = .18) { const u = (t - at) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * .3); }
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабв0123ABC…')));
  await loadImages(); buildTextures();
  window.renderAt = renderAt; window.DURATION = TL.duration; return true;
})();
