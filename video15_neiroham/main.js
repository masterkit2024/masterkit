// ===== №15 «Нейрохам разбирает: Нож и верёвка» =====
'use strict';
const SP = TL.speak, DUR = TL.duration;
const nrm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/g, '');
const WT = (line, text, n = 0, end = false) => { const a = TL.words.filter(w => w.line === line && nrm(w.text) === nrm(text)); if (!a[n]) throw new Error('no word ' + line + ' ' + text); return end ? a[n].end : a[n].t; };
const K = (a, b, t, e = 'io') => E[e](clamp((t - a) / (b - a)));
const win = (t, a, b, fi = .2, fo = .2) => clamp((t - a) / fi) * clamp((b - t) / fo);

// ---------- marks ----------
const STOP = SP.G0[1] + .12, REW0 = STOP + .22, REW1 = SP.H1[0] - .22, LAND = SP.H1[0] - .1;
const H1_ST = [WT('H1', 'Стоп.'), WT('H1', 'Стоп-стоп-стоп.'), WT('H1', 'Перемотай.')];
const H2_DAR = WT('H2', 'Дарова.'), H2_NH = WT('H2', 'Нейрохам.'), H2_POL = WT('H2', 'полтыщи'), H2_RAD = WT('H2', 'Радуйтесь.');
const H3_SL = WT('H3', 'Слышь,'), H3_TRI = WT('H3', 'три'), H3_SEK = WT('H3', 'секунду.'), H3_IGN = WT('H3', 'игнор');
const H4_GOR = WT('H4', 'гору,'), H4_GEN = WT('H4', 'гений.');
const FF1 = SP.H3[0] - .45;                        // fast-forward to ChatGPT
const FF2 = SP.R0[0] - .55;                        // fast-forward to Grok
const H5_GER = WT('H5', 'герой'), H5_NOG = WT('H5', 'ног'), H5_WF = WT('H5', 'Вайфаем?');
const H6_ZAR = WT('H6', 'зарядку');
const CLIFF = SP.H7[0] - .35;
const H7_NOZH = WT('H7', 'Нож'), H7_EST = WT('H7', 'Есть.'), H7_REZ = WT('H7', 'Режем…'), H7_KOL = WT('H7', 'колбасу.'), H7_SAD = WT('H7', 'Садимся,'), H7_DRUG = WT('H7', 'Друг'), H7_SPIN = WT('H7', 'спину');
const H9_VYT = WT('H9', 'вытаскиваю.'), HOME = WT('H9', 'Всё,') + .05, H9_SH = WT('H9', 'шахматы.'), H9_VYI = WT('H9', 'выиграю.'), H9_NECH = WT('H9', 'Нечестно,');
const CARD = TL.card, H10_SAM = WT('H10', 'самолёт.'), H10_GEN = WT('H10', 'Гении.'), H10_RAZ = WT('H10', 'Разберём.');
const SHAKES = [[LAND, 26, 7], [H1_ST[0], 10, 9], [H1_ST[1], 8, 9], [SP.R0[0] + .2, 22, 6], [H4_GEN, 10, 8], [SP.F1[0], 14, 7], [H9_VYT + .35, 18, 7], [H9_VYI, 16, 7], [CARD, 10, 7]];

// ---------- which episode frame is on screen ----------
// returns { s: episode time, paused, ff } or null when we're in our own scenes
function epState(t) {
  if (t < SP.N0[1] + .1) return { s: 1.0 + t * (11.6 / (SP.N0[1] + .1)) };
  if (t < STOP) return { s: lerp(12.6, 15.2, clamp((t - SP.N0[1] - .1) / (STOP - SP.N0[1] - .1))) };
  if (t < REW0) return { s: 15.2, paused: 1 };
  if (t < REW1) return { s: lerp(15.2, 4.4, E.io(clamp((t - REW0) / (REW1 - REW0)))), rew: 1 };
  if (t < FF1) return { s: 4.4 + (t - REW1) * .012, paused: 1 };
  if (t < FF1 + .45) return { s: lerp(4.6, 19.2, E.io(clamp((t - FF1) / .45))), ff: 1 };
  if (t < FF2) return { s: 19.2 + (t - FF1 - .45) * .07, paused: 1 };
  if (t < FF2 + .5) return { s: lerp(20.2, 28.62, E.io(clamp((t - FF2) / .5))), ff: 1 };
  const gEnd = FF2 + .5 + 3.2;
  if (t < gEnd) return { s: 28.62 + (t - FF2 - .5) };
  if (t < CLIFF) return { s: 31.82 + (t - gEnd) * .006, paused: 1 };
  return null;
}
window.EP_NEED = t => { const e = epState(t); return e ? [e.s] : []; };

// ---------- lip sync ----------
function mouthOf(spk, t) {
  for (const lid in SP) { if (TL.spk[lid] !== spk) continue; const [a, b] = SP[lid]; if (t < a || t > b) continue;
    const e = TL.env[lid], i = (t - a) * 60, j = Math.floor(i), v = lerp(e[j] || 0, e[j + 1] || 0, i - j); return clamp((v - .12) * 1.25); }
  return 0;
}
const talking = (spk, t) => { for (const lid in SP) if (TL.spk[lid] === spk && t >= SP[lid][0] && t <= SP[lid][1]) return true; return false; };
const blinkAt = t => { const p = (t * .37) % 1, q = ((t + 1.3) * .29) % 1; return Math.max(p < .05 ? Math.sin(p / .05 * Math.PI) : 0, q < .04 ? Math.sin(q / .04 * Math.PI) : 0); };

// ---------- chat bubbles ----------
const WHO = {
  nh: { name: 'Нейрохам', col: '#3d8bff' }, narr: { name: 'Ведущий', col: '#e0a43a' }, gpt: { name: 'ChatGPT', col: '#10a37f' },
  grok: { name: 'Grok', col: '#8a8f99' }, friend: { name: 'Друг', col: '#d8312c' },
};
const MSGS = Object.keys(SP).filter(l => !['N0', 'G0', 'R0'].includes(l)).map(l => ({ lid: l, who: TL.spk[l], a: SP[l][0], b: SP[l][1] }));
const CLEARS = [CLIFF, HOME, CARD];
const lineText = lid => TL.words.filter(w => w.line === lid);
function wrapWords(c, ws, maxW) {
  const lines = [[]]; let cur = 0; const sp = c.measureText(' ').width;
  for (const w of ws) { const ww = c.measureText(w.text).width; if (cur + ww > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; } lines[lines.length - 1].push({ w, ww, x: cur }); cur += ww + sp; }
  return lines;
}
function bubbleSize(c, m) {
  c.font = '700 46px Montserrat'; const ls = wrapWords(c, lineText(m.lid), 700); let mw = 0; for (const L of ls) { const l = L[L.length - 1]; mw = Math.max(mw, l.x + l.ww); }
  return { ls, w: Math.max(mw, 230) + 64, h: 66 + ls.length * 58 + 26 };
}
function drawAvatar(c, who, x, y, r, t) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = who === 'gpt' ? '#ffffff' : who === 'grok' ? '#ffffff' : who === 'narr' ? '#2a2f3d' : who === 'friend' ? '#2f63b8' : '#16204f'; c.fill(); c.clip();
  if (who === 'nh') drawNH(c, x, y + r * 2.15, r / 205, { expr: 'smug', blink: blinkAt(t) }, t);
  else if (who === 'gpt') c.drawImage(IMG.chatgpt, x - r * .8, y - r * .8, r * 1.6, r * 1.6);
  else if (who === 'grok') c.drawImage(IMG.grok, x - r * .8, y - r * .8, r * 1.6, r * 1.6);
  else if (who === 'narr') { c.fillStyle = '#e0a43a'; c.beginPath(); rrect(c, x - r * .22, y - r * .55, r * .44, r * .7, r * .22); c.fill(); c.strokeStyle = '#e0a43a'; c.lineWidth = r * .1; c.beginPath(); c.arc(x, y - r * .05, r * .36, .1, Math.PI - .1); c.moveTo(x, y + r * .32); c.lineTo(x, y + r * .55); c.stroke(); }
  else if (who === 'friend') { c.fillStyle = '#151924'; c.beginPath(); c.arc(x, y + r * .25, r * .62, 0, TAU); c.fill(); c.fillStyle = '#e8b52a'; c.beginPath(); c.arc(x, y + r * .12, r * .66, Math.PI, TAU); c.fill(); }
  c.restore(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
}
function drawChat(c, t, anchorY, x0 = 40) {
  let clr = 0; for (const k of CLEARS) if (t >= k) clr = k;
  const vis = MSGS.filter(m => t >= m.a - .05 && (m.a >= clr || m.b > clr + .5) && !(m.lid === 'H10'));
  const show = vis.slice(-2); if (!show.length) return;
  const sizes = show.map(m => bubbleSize(c, m));
  // positions: newest at bottom; older pushed up as newer enters
  let y = anchorY;
  for (let i = show.length - 1; i >= 0; i--) {
    const m = show[i], sz = sizes[i], ent = E.outBack(clamp((t - m.a + .05) / .32)), entA = clamp((t - m.a + .05) / .15);
    const newer = show.slice(i + 1); let off = 0; newer.forEach((n, j) => { off += (sizes[i + 1 + j].h + 22) * E.out(clamp((t - n.a + .05) / .3)); });
    const by = anchorY - sz.h - off; const old = i < show.length - 1 ? .82 : 1;
    const fadeOld = vis.length > 2 && i === 0 ? 1 - clamp((t - show[show.length - 1].a) / .3) * 0 : 1;
    c.save(); c.globalAlpha = entA * fadeOld; c.translate(x0 + 50, by + sz.h); c.scale(lerp(.6, 1, ent) * old, lerp(.6, 1, ent) * old); c.translate(-(x0 + 50), -(by + sz.h));
    // avatar
    drawAvatar(c, m.who, x0 + 46, by + sz.h - 46, 44, t);
    const bx = x0 + 104, w = sz.w, h = sz.h;
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 26; c.shadowOffsetY = 8; c.fillStyle = m.who === 'nh' ? '#ffffff' : '#f2f4f8';
    c.beginPath(); rrect(c, bx, by, w, h, 34); c.fill(); c.beginPath(); c.moveTo(bx + 4, by + h - 40); c.quadraticCurveTo(bx - 6, by + h - 4, bx - 26, by + h - 2); c.quadraticCurveTo(bx + 18, by + h - 6, bx + 34, by + h - 18); c.fill();
    c.shadowBlur = 0; c.shadowOffsetY = 0;
    const who = WHO[m.who]; c.fillStyle = who.col; c.font = '800 32px Montserrat'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(who.name, bx + 32, by + 50);
    c.font = '700 46px Montserrat';
    sz.ls.forEach((L, li) => L.forEach(({ w: wd, x }) => {
      const on = clamp((t - wd.t + .04) / .1), hot = t >= wd.t - .02 && t <= wd.end + .05;
      c.fillStyle = hot ? (m.who === 'nh' ? '#1f6dff' : '#0b0d12') : '#11141b'; c.globalAlpha = entA * fadeOld * lerp(.28, 1, on);
      c.fillText(wd.text, bx + 32 + x, by + 112 + li * 58); }));
    c.globalAlpha = entA * fadeOld * .45; c.fillStyle = '#6b7385'; c.font = '600 24px Montserrat'; c.textAlign = 'right'; c.fillText('20:4' + (m.lid.length % 9) + (m.who === 'nh' ? ' ✓✓' : ''), bx + w - 24, by + h - 18);
    c.restore();
  }
}
// typing chip before Нейрохам lines
function drawTyping(c, t, y) {
  for (const m of MSGS) { if (m.who !== 'nh') continue; const u = m.a - t; if (u < 0 || u > .5) continue; const k = clamp((.5 - u) / .12) * clamp(u / .08);
    c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(10,14,30,.75)'; c.beginPath(); rrect(c, 150, y - 60, 330, 54, 27); c.fill(); c.fillStyle = '#8fc4ff'; c.font = '700 26px Montserrat'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Нейрохам печатает', 176, y - 33);
    for (let i = 0; i < 3; i++) { c.globalAlpha = k * (.4 + .6 * Math.max(0, Math.sin(t * 12 - i * .9))); c.beginPath(); c.arc(430 + i * 16, y - 33, 5, 0, TAU); c.fill(); } c.restore(); }
}

// ---------- big subtitles for the episode replay (N0, G0, R0) ----------
const SUBCOL = { narr: '#ffffff', gpt: '#5ff0b5', grok: '#ffd27a' };
function drawBigSubs(c, t) {
  let cur = null; for (const w of TL.words) if (['N0', 'G0', 'R0'].includes(w.line) && /[а-яa-z0-9]/i.test(w.text) && t >= w.t - .02) cur = w;
  if (!cur || t > cur.end + .25) return; const d = t - cur.t, s = lerp(1.25, 1, E.outExpo(clamp(d / .16)));
  const txt = cur.text.replace(/[.,:…—!?«»]/g, '').toUpperCase(), hot = /НОЖ|ПЕРЕРЕЖЕТЕ|СРЫВАЕТСЯ|ВЦЕПЛЮСЬ|КОЛЕБАНИЙ/.test(txt);
  c.save(); c.translate(540, 1330); c.scale(s, s); c.font = '900 96px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; const mw = c.measureText(txt).width; if (mw > 900) c.scale(900 / mw, 900 / mw);
  c.globalAlpha = clamp(d / .05); c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(txt, 0, 0);
  c.shadowColor = hot ? '#ff3a2a' : 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillStyle = hot ? '#ff5a4a' : SUBCOL[cur.spk] || '#fff'; c.fillText(txt, 0, 0); c.restore();
}

// ---------- stickers / pops ----------
function sticker(c, t, a, b, x, y, rot, draw, from = .4) {
  if (t < a || t > b) return; const k = E.outBack(clamp((t - a) / .3)), o = 1 - E.in(clamp((t - (b - .25)) / .25));
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(lerp(from, 1, k) * (1 - o * 0) , lerp(from, 1, k)); c.globalAlpha = clamp((t - a) / .08) * o; draw(c); c.restore();
}
function chip(c, txt, bg, fg = '#fff', size = 44, pad = 26) {
  c.font = `900 ${size}px Montserrat`; const w = c.measureText(txt).width + pad * 2, h = size * 1.55;
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = bg; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 3);
}
function stamp(c, txt, col, size = 120) {
  c.font = `900 ${size}px Unbounded`; const w = c.measureText(txt).width + 60, h = size * 1.4;
  c.strokeStyle = col; c.lineWidth = 12; c.shadowColor = col; c.shadowBlur = 20; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 24); c.stroke();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 6);
}
function redCircle(c, x, y, rx, ry, k, t) {
  c.save(); c.strokeStyle = '#ff2a22'; c.lineWidth = 12; c.lineCap = 'round'; c.shadowColor = '#ff2a22'; c.shadowBlur = 16; c.beginPath();
  for (let j = 0; j <= 80; j++) { const a = -2 + TAU * 1.08 * k * j / 80, wob = 1 + .05 * Math.sin(a * 3); const px = x + Math.cos(a) * rx * wob, py = y + Math.sin(a) * ry * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
}
function wifi(c, k, t) {
  c.strokeStyle = '#7fd0ff'; c.lineCap = 'round'; c.shadowColor = '#3fb0ff'; c.shadowBlur = 24;
  for (let i = 0; i < 3; i++) { const on = (Math.floor(t * 6) % 4) > i ? 1 : .25; c.globalAlpha *= 1; c.lineWidth = 22; c.strokeStyle = rgba('#7fd0ff', on); c.beginPath(); c.arc(0, 60, 50 + i * 50, -Math.PI * .78, -Math.PI * .22); c.stroke(); }
  c.fillStyle = '#7fd0ff'; c.beginPath(); c.arc(0, 60, 16, 0, TAU); c.fill();
}
function battery(c, t) {
  c.lineWidth = 12; c.strokeStyle = '#fff'; c.beginPath(); rrect(c, -110, -56, 200, 112, 20); c.stroke(); c.fillStyle = '#fff'; c.fillRect(94, -22, 20, 44);
  c.fillStyle = Math.floor(t * 4) % 2 ? '#ff2a22' : '#ff7a6a'; c.fillRect(-94, -40, 18, 80); c.font = '900 50px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff2a22'; c.fillText('1%', 10, 4);
}
const COMMENTS = ['ДОБАВЬТЕ НЕЙРОХАМА!!', 'где нейрохам???', 'нейрохама в серию 🙏', 'без нейрохама не смотрю', 'НЕЙРОХАМ ТОП', 'пусть он всех разнесёт 😂'];
function drawComments(c, t) {
  const a = H2_POL - .15; if (t < a || t > H2_RAD + .9) return;
  COMMENTS.forEach((txt, i) => {
    const s = a + i * .16, u = t - s; if (u < 0) return; const k = E.outBack(clamp(u / .3)), o = 1 - clamp((t - H2_RAD - .5) / .4);
    const x = [300, 760, 330, 720, 380, 700][i], y = [360, 430, 505, 575, 650, 720][i] - u * 10, r = [-.06, .05, .04, -.05, -.03, .06][i];
    c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.globalAlpha = clamp(u / .1) * o;
    c.font = '800 34px Montserrat'; const w = c.measureText(txt).width + 110; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; c.fillStyle = '#ffffff'; c.beginPath(); rrect(c, -w / 2, -40, w, 80, 40); c.fill(); c.shadowBlur = 0;
    c.fillStyle = ['#ff6a3d', '#3d8bff', '#b36bff', '#19c37d', '#ffb02a', '#ff3d8b'][i]; c.beginPath(); c.arc(-w / 2 + 42, 0, 24, 0, TAU); c.fill();
    c.fillStyle = '#11141b'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, -w / 2 + 78, 2); c.restore();
  });
  const k = E.outBack(clamp((t - a - .2) / .35)) * (1 - clamp((t - H2_RAD - .5) / .4));
  if (k > 0) { c.save(); c.translate(540, 250); c.scale(k, k); chip(c, '💬 500+ КОММЕНТОВ', '#3d8bff', '#fff', 46); c.restore(); }
}
function confetti(c, t, t0, cx, cy) {
  const u = t - t0; if (u < 0 || u > 2.2) return; const r = rng(77);
  for (let i = 0; i < 70; i++) { const a = r() * TAU, v = 600 + r() * 900, x = cx + Math.cos(a) * v * u, y = cy + Math.sin(a) * v * u * .8 + 900 * u * u, s = 10 + r() * 14;
    c.save(); c.translate(x, y); c.rotate(u * 8 * (r() - .5) * 4); c.globalAlpha = clamp(1 - u / 2.2); c.fillStyle = ['#ff3d5a', '#ffd23d', '#3d8bff', '#19c37d', '#b36bff'][i % 5]; c.fillRect(-s / 2, -s / 4, s, s / 2); c.restore(); }
}

// ---------- Нейрохам on top of the episode ----------
function nhState(t) {
  const st = { expr: 'smug', mouth: mouthOf('nh', t), blink: blinkAt(t), look: -.3, armL: [.18, .25], armR: [.18, .25] };
  const say = talking('nh', t);
  // H1: stop gesture, angry
  if (t >= LAND && t < SP.H1[1] + .2) { st.expr = 'angry'; const p = K(H1_ST[0] - .15, H1_ST[0] + .1, t); st.armR = [lerp(.18, 2.7, p), lerp(.25, -.3, p)]; if (t > H1_ST[2] - .1) { st.armR = [lerp(2.7, 1.2, K(H1_ST[2] - .1, H1_ST[2] + .2, t)), .6]; } }
  if (t >= SP.N1[0] - .1 && t < SP.H2[0]) { st.expr = 'wide'; st.lookY = -1; st.look = .2; }
  if (t >= SP.H2[0] && t < SP.H2[1] + .3) { st.expr = t > H2_RAD - .05 ? 'happy' : 'smug'; const wv = win(t, H2_DAR - .1, H2_NH, .15, .2); st.armR = [lerp(.18, 2.6, wv), lerp(.25, -.4 + Math.sin(t * 16) * .35, wv)];
    st.glasses = K(H2_NH - .2, H2_NH + .25, t, 'out') * (1 - K(H3_SL - .1, H3_SL + .2, t)); if (t > H2_RAD - .1) { st.armL = [2.4, .3]; st.armR = [2.4, .3]; st.squash = -.15 * Math.max(0, Math.sin((t - H2_RAD) * 12)) * clamp(1 - (t - H2_RAD) / .8); } }
  if (t >= SP.H3[0] - .1 && t < SP.H4[1]) { st.glasses = 1 - K(H3_SL - .1, H3_SL + .2, t); const pt = win(t, H3_SL, SP.H3[1] - .4, .2, .3); st.armL = [lerp(.18, 2.0, pt), lerp(.25, .05, pt)]; st.look = lerp(-.3, -.9, pt); if (t > H3_IGN - .3 && t < SP.H3[1]) st.expr = 'angry'; }
  if (t >= SP.G1[0] - .05 && t < SP.H4[0]) { st.expr = 'bored'; st.lookY = -.8; st.look = .4; st.armL = [.18, .25]; }
  if (t >= SP.H4[0] && t < SP.H4[1] + .5) { st.expr = t > H4_GEN - .1 ? 'smug' : 'bored'; const cl = win(t, H4_GEN - .1, SP.H4[1] + .5, .1, .2); const ph = Math.abs(Math.sin((t - H4_GEN) * 11)); st.armL = [lerp(.18, 1.25, cl), lerp(.25, .5 + ph * .5, cl)]; st.armR = [lerp(.18, 1.25, cl), lerp(.25, .5 + ph * .5, cl)]; }
  if (t >= SP.H5[0] - .3 && t < SP.H6[1] + .3) { st.expr = t < H5_NOG ? 'bored' : 'smug'; st.look = -.7; if (t > H5_WF - .3 && t < SP.H5[1] + .2) { st.expr = 'happy'; } }
  if (t >= SP.R1[0] && t < SP.H6[0]) { st.expr = 'wink'; }
  if (t >= SP.H6[0]) { st.expr = t < H6_ZAR ? 'smug' : 'bored'; }
  if (say) st.tilt = Math.sin(t * 3.1) * .15;
  return st;
}
function nhPos(t) { // world on top of episode frames (screen coords): drop-in, dodge during Grok replay
  let y = 1880, x = 790, s = 1.02;
  const drop = clamp((t - (LAND - .45)) / .45); if (t < LAND) y = lerp(-900, 1880, E.in(drop));
  const out = K(SP.R0[0] - .3, SP.R0[0] + .1, t, 'in') * (1 - K(SP.H5[0] - .45, SP.H5[0] - .05, t, 'outBack')); y += out * 900;
  const sq = t >= LAND ? Math.exp(-(t - LAND) * 9) * Math.cos((t - LAND) * 22) * .5 : 0;
  return { x, y, s, sq };
}

// ---------- episode layer ----------
function drawEpisode(c, t) {
  const e = epState(t); if (!e) return;
  // camera on the frame: slight push-in, zoom on ChatGPT / Grok while paused
  let k = 1, fx = 540, fy = 960;
  if (t > FF1 && t < FF2) { const z = K(FF1 + .4, FF1 + 1.6, t); k = lerp(1, 1.22, z); fx = lerp(540, 600, z); fy = lerp(960, 900, z); }
  if (t > SP.R0[1] && t < CLIFF) { const z = K(SP.R0[1], SP.R0[1] + 1.2, t); k = lerp(1, 1.18, z); fx = lerp(540, 470, z); fy = lerp(960, 900, z); }
  k *= 1 + .02 * Math.sin(t * .7);
  c.save(); if (e.paused || e.rew) c.filter = `saturate(${e.rew ? .5 : .82}) brightness(${t > STOP ? .78 : 1})`;
  drawEp(c, e.s, k, fx, fy); c.filter = 'none'; c.restore();
  if (e.rew || e.ff) { // VHS
    c.save(); c.globalAlpha = .5; for (let i = 0; i < 9; i++) { const y = (h2(Math.floor(t * 30), i) * H) | 0; c.fillStyle = i % 2 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.3)'; c.fillRect(0, y, W, 6 + h2(i, Math.floor(t * 30)) * 18); }
    c.restore(); rgbSplit(c, 10);
    c.save(); c.fillStyle = '#fff'; c.font = '900 64px Montserrat'; c.textAlign = 'left'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.fillText(e.rew ? '◀◀ ПЕРЕМОТКА' : '▶▶', 60, 200); c.restore();
  }
  if (e.paused && t > STOP) { c.save(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 0, W, H); c.restore(); }
}
function rgbSplit(c, d) {
  const cv = c.canvas; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25; c.filter = 'url(#none)';
  c.drawImage(cv, d, 0); c.drawImage(cv, -d, 0); c.restore();
}
function hudTag(c, t) { // "СЕРИЯ №1" tag + pause state
  const e = epState(t); if (!e) return; const k = E.out(clamp(t / .5));
  c.save(); c.globalAlpha = k; c.translate(40, 70); c.fillStyle = 'rgba(8,10,18,.72)'; c.beginPath(); rrect(c, 0, 0, 470, 78, 39); c.fill();
  c.fillStyle = e.paused ? '#ffd23d' : e.rew || e.ff ? '#3d8bff' : '#ff3a2a';
  if (e.paused) { c.fillRect(30, 22, 12, 34); c.fillRect(50, 22, 12, 34); } else if (!e.rew && !e.ff) { c.beginPath(); c.arc(46, 39, 15 * (.85 + .15 * Math.sin(t * 8)), 0, TAU); c.fill(); }
  else { c.beginPath(); c.moveTo(30, 39); c.lineTo(50, 24); c.lineTo(50, 54); c.fill(); }
  c.fillStyle = '#fff'; c.font = '800 30px Montserrat'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(e.paused ? 'ПАУЗА · СЕРИЯ №1' : 'СЕРИЯ №1 · НОЖ И ВЕРЁВКА', 82, 41); c.restore();
}
function episodeOverlays(c, t) {
  // "ВЫ ПРОСИЛИ — МЫ ДОБАВИЛИ"
  sticker(c, t, LAND + .05, LAND + 2.6, 540, 300, -.04, c => { chip(c, 'ВЫ ПРОСИЛИ — МЫ ДОБАВИЛИ', '#e3262b', '#fff', 46); });
  for (let i = 0; i < 2; i++) sticker(c, t, H1_ST[i], H1_ST[i] + .9, 540 + (i ? 60 : -40), 520 + i * 150, i ? .08 : -.07, c => { stamp(c, i ? 'СТОП-СТОП!' : 'СТОП!', '#ff2a22', i ? 92 : 130); });
  drawComments(c, t); confetti(c, t, H2_RAD, 700, 1000);
  // ChatGPT: time chips + blocked card
  sticker(c, t, H3_TRI - .05, SP.H3[1] + .3, 330, 260, -.05, c => chip(c, '⏱ 3 ЧАСА ВМЕСТЕ', '#2b3245', '#fff', 42));
  sticker(c, t, H3_SEK - .1, SP.H3[1] + .3, 700, 360, .05, c => chip(c, '✂ 1 СЕКУНДА', '#e3262b', '#fff', 42));
  sticker(c, t, H3_IGN - .15, SP.G1[0] + .2, 560, 520, -.03, c => {
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.fillStyle = '#fff'; c.beginPath(); rrect(c, -330, -70, 660, 140, 30); c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#2f63b8'; c.beginPath(); c.arc(-250, 0, 44, 0, TAU); c.fill(); c.fillStyle = '#11141b'; c.font = '800 40px Montserrat'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Друг', -186, -22);
    c.fillStyle = '#e3262b'; c.font = '700 30px Montserrat'; c.fillText('🚫 вы заблокировали', -186, 24); });
  sticker(c, t, H4_GOR - .25, SP.H4[1] + .5, 330, 330, -.05, c => { c.fillStyle = '#9aa7c0'; c.beginPath(); c.moveTo(-110, 60); c.lineTo(-20, -70); c.lineTo(20, -20); c.lineTo(50, -50); c.lineTo(120, 60); c.fill();
    c.strokeStyle = '#ff2a22'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, -70); c.lineTo(100, 80); c.moveTo(100, -70); c.lineTo(-90, 80); c.stroke(); });
  sticker(c, t, H4_GEN - .05, SP.H4[1] + .7, 600, 640, -.12, c => stamp(c, 'ГЕНИЙ', '#ffd23d', 110), 2.2);
  // Grok: legs + wifi + battery
  if (t > H5_NOG - .1 && t < SP.H5[1] + .3) { redCircle(c, 560, 860, 190, 90, K(H5_NOG - .1, H5_NOG + .4, t, 'out'), t); sticker(c, t, H5_NOG + .1, SP.H5[1] + .3, 600, 990, .05, c => chip(c, 'НОГИ: 0 шт.', '#e3262b', '#fff', 40)); }
  sticker(c, t, H5_WF - .1, SP.R1[1], 400, 330, 0, c => { c.scale(1.4, 1.4); wifi(c, 1, t); });
  sticker(c, t, H6_ZAR - .15, SP.H6[1] + .5, 430, 330, .04, c => { battery(c, t); c.translate(0, 120); chip(c, 'ЗАРЯДКА НЕ НАЙДЕНА', '#2b3245', '#fff', 36); });
}

// ---------- the cliff: «как надо» ----------
const CL = { edge: 140, rope0: [-260, -18], fr: [210, 1050] };
function cliffCam(t) {
  const keys = [[CLIFF, -40, -470, 1.0], [H7_DRUG - .25, 0, -440, 1.08], [H7_DRUG + .7, 170, 1180, 1.0], [SP.F1[0], 190, 1220, 1.05], [SP.F1[1] + .1, 200, 1240, 1.15],
    [SP.H8[0] - .05, 90, -330, 1.55], [SP.H8[1] + .3, 90, -330, 1.62], [SP.H9[0] + .25, -80, -120, .74], [HOME, -80, -150, .76]];
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, x0, y0, z0] = keys[i], [b, x1, y1, z1] = keys[i + 1];
  const cut = (b === SP.H8[0] - .05 || a === SP.H8[1] + .3 && false); const u = cut && false ? 1 : E.io(clamp((t - a) / (b - a)));
  if (t >= SP.H8[0] - .05 && t < SP.H8[1] + .3) return { x: 90, y: -330, z: lerp(1.55, 1.62, clamp((t - SP.H8[0]) / 2)), r: 0 }; // hard cut close-up
  return { x: lerp(x0, x1, u), y: lerp(y0, y1, u), z: lerp(z0, z1, u), r: 0 };
}
function friendPos(t) { // hanging point (rope end) + pull-up
  const pull = K(H9_VYT - .05, H9_VYT + .55, t, 'in');
  const hx = CL.fr[0] + Math.sin(t * 1.6) * 22 * (1 - pull), hy = CL.fr[1];
  if (pull <= 0) return { x: hx, y: hy, rot: Math.sin(t * 1.6) * .05, fly: 0 };
  const land = [-430, -330]; const u = pull; return { x: lerp(hx, land[0], u), y: lerp(hy, land[1], u) - Math.sin(u * Math.PI) * 600, rot: u * 6.2, fly: u };
}
function drawCliff(c, t) {
  const cam = cliffCam(t), sh = shakeAt(t, SHAKES);
  // sky
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#53627f'); g.addColorStop(.6, '#3a4561'); g.addColorStop(1, '#232a3d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // far mountains (parallax)
  c.save(); camApply(c, cam, .25, sh); c.fillStyle = '#6f7d99'; c.beginPath(); c.moveTo(-1800, 900); for (let x = -1800; x <= 1800; x += 120) c.lineTo(x, 300 - 260 * Math.abs(Math.sin(x * .0021)) - 120 * n1(x * .004)); c.lineTo(1800, 2400); c.lineTo(-1800, 2400); c.fill();
  c.fillStyle = '#56637e'; c.beginPath(); c.moveTo(-1800, 1300); for (let x = -1800; x <= 1800; x += 100) c.lineTo(x, 800 - 300 * Math.abs(Math.sin(x * .0016 + 1)) - 90 * n1(x * .006 + 3)); c.lineTo(1800, 2600); c.lineTo(-1800, 2600); c.fill(); c.restore();
  // fog band
  c.save(); camApply(c, cam, .6, sh); const fg = c.createLinearGradient(0, 600, 0, 1400); fg.addColorStop(0, 'rgba(200,210,230,0)'); fg.addColorStop(.5, 'rgba(200,210,230,.22)'); fg.addColorStop(1, 'rgba(200,210,230,0)'); c.fillStyle = fg; c.fillRect(-3000, 600, 6000, 800); c.restore();
  c.save(); camApply(c, cam, 1, sh);
  // cliff rock: top ledge y=0 from far left to edge, face going down
  const RK = [[-2400, 0], [-700, -6], [-300, 4], [CL.edge - 40, -4], [CL.edge + 20, 30], [CL.edge - 10, 160], [CL.edge - 70, 300], [CL.edge + 10, 470], [CL.edge + 50, 640], [CL.edge - 40, 820], [CL.edge - 110, 1000], [CL.edge - 60, 1240], [CL.edge + 20, 1500], [CL.edge - 30, 1800], [CL.edge - 160, 2200], [CL.edge - 80, 2700], [CL.edge - 200, 3400]];
  const rg = c.createLinearGradient(-900, 0, CL.edge + 60, 0); rg.addColorStop(0, '#0f121a'); rg.addColorStop(.8, '#1c2130'); rg.addColorStop(1, '#2a3042');
  c.fillStyle = rg; c.beginPath(); c.moveTo(RK[0][0], RK[0][1]); for (const p of RK) c.lineTo(p[0], p[1]); c.lineTo(-2400, 3400); c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 5; for (let i = 0; i < 14; i++) { const y0 = 120 + i * 230, x0 = CL.edge - 60 - h2(i, 3) * 300; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - 120 - h2(i, 4) * 200, y0 + 60 + h2(i, 5) * 90); c.lineTo(x0 - 260, y0 + 40); c.stroke(); } c.restore();
  c.strokeStyle = 'rgba(190,210,255,.6)'; c.lineWidth = 6; c.shadowColor = 'rgba(160,190,255,.6)'; c.shadowBlur = 12; c.beginPath(); c.moveTo(RK[0][0], RK[0][1] + 2); for (const p of RK.slice(1)) c.lineTo(p[0], p[1]); c.stroke(); c.shadowBlur = 0;
  c.fillStyle = 'rgba(235,240,255,.75)'; for (let i = 0; i < 9; i++) { const x = -800 + i * 100; c.beginPath(); c.ellipse(x, -2, 40 + h2(i, 9) * 30, 7, 0, Math.PI, TAU); c.fill(); } // snow on the ledge
  for (let i = 0; i < 26; i++) { const x = -1600 + i * 66, w = 18 + h2(i, 1) * 30; c.fillStyle = '#1e2330'; c.beginPath(); c.ellipse(x, 4, w, 10, 0, Math.PI, TAU); c.fill(); } // pebbles
  // rope anchor rock
  c.fillStyle = '#1c212c'; c.beginPath(); c.ellipse(CL.rope0[0], -20, 60, 44, 0, Math.PI, TAU); c.fill(); c.strokeStyle = 'rgba(190,210,255,.4)'; c.lineWidth = 4; c.stroke();
  // rope: anchor -> edge -> friend
  const fp = friendPos(t), hang = fp.fly < .05;
  c.strokeStyle = '#d9b77a'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(CL.rope0[0], -22); c.lineTo(CL.edge - 4, 2);
  if (hang) { c.quadraticCurveTo(CL.edge + 30, 300, fp.x, fp.y); } else { c.lineTo(fp.x + 20, fp.y); } c.stroke();
  c.strokeStyle = 'rgba(120,80,40,.5)'; c.lineWidth = 3; c.setLineDash([10, 12]); c.stroke(); c.setLineDash([]);
  // Нейрохам sitting on the edge
  const st = { expr: 'smug', mouth: mouthOf('nh', t), blink: blinkAt(t), sit: 'dangle', armL: [.6, .9], armR: [.4, .8], look: .2 };
  const knife = K(H7_NOZH - .1, H7_NOZH + .25, t, 'outBack'), toRope = win(t, H7_EST - .05, H7_REZ + .45, .25, .2), saus = t > H7_KOL - .12, eat = t > H7_SAD - .1;
  st.armR = [lerp(.4, 1.6, knife), lerp(.8, .3, knife)];
  if (toRope > 0) { st.armR = [lerp(1.6, .9, toRope), lerp(.3, .9, toRope)]; st.look = lerp(.2, .9, toRope); st.lookY = toRope; st.expr = 'angry'; }
  if (saus) { st.armL = [1.2, .9]; st.expr = 'smug'; }
  const chewing = eat && !talking('nh', t) || (t > SP.H8[0] - .2 && t < SP.H8[1] + 1.5);
  if (eat) { st.expr = 'chew'; st.mouth = Math.max(st.mouth, chewing ? .3 + .3 * Math.sin(t * 14) : 0); st.armL = [lerp(1.2, 2.2, .5 + .5 * Math.sin(t * 2.5)), .9]; }
  if (t > SP.F1[0] && t < SP.H8[1]) { st.expr = 'bored'; st.look = .6; st.lookY = .6; }
  if (t > SP.H9[0]) { st.expr = t > H9_VYT ? 'angry' : 'bored'; const pl = K(H9_VYT - .2, H9_VYT + .3, t); st.armR = [lerp(.9, 2.6, pl), .2]; st.armL = [lerp(1.2, 2.6, pl), .2]; st.look = lerp(.6, -.4, pl); }
  st.hold = (c, hL, hR) => {
    if (knife > 0) { c.save(); c.translate(hR.x, hR.y); c.rotate(-.9 + (toRope > 0 ? -.4 : 0) + (saus ? Math.sin(t * 10) * .25 * (t < H7_SAD) : 0)); c.scale(knife, knife);
      c.fillStyle = '#1a1d24'; c.beginPath(); rrect(c, -14, -10, 28, 70, 10); c.fill(); const bl = c.createLinearGradient(0, -120, 12, 0); bl.addColorStop(0, '#ffffff'); bl.addColorStop(1, '#9aa6bd'); c.fillStyle = bl;
      c.beginPath(); c.moveTo(-10, -8); c.lineTo(-6, -120); c.lineTo(12, -20); c.closePath(); c.fill(); if (t > H7_NOZH && t < H7_NOZH + .4) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(0, -100, 18 * (1 - (t - H7_NOZH) / .4), 0, TAU); c.fill(); } c.restore(); }
    if (saus) { const k2 = E.outBack(clamp((t - H7_KOL + .12) / .3)); c.save(); c.translate(hL.x, hL.y); c.rotate(-.5); c.scale(k2, k2);
      c.fillStyle = '#b8453a'; c.beginPath(); capsule(c, -90, 0, 34, 90, 0, 34); c.fill(); c.fillStyle = 'rgba(255,220,200,.35)'; c.beginPath(); capsule(c, -70, -14, 8, 70, -14, 8); c.fill();
      c.fillStyle = '#f3d6c8'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-60 + i * 15, 6 + (i % 2) * 8, 4, 0, TAU); c.fill(); }
      const bites = clamp((t - H7_SAD) / 3) * 3 | 0; c.fillStyle = '#3a4561'; for (let i = 0; i < bites; i++) { c.beginPath(); c.arc(98 - i * 24, -10 + i * 6, 26, 0, TAU); c.fill(); } c.restore(); }
  };
  drawNH(c, 40, 150 * .82 - 6, .82, st, t);
  // sausage slices flying
  if (t > H7_KOL && t < H7_KOL + 1.4) { const r = rng(5); for (let i = 0; i < 5; i++) { const u = t - H7_KOL - i * .1; if (u < 0) continue; c.save(); c.translate(200 + u * 280 * (r() + .3), -380 - u * 500 + u * u * 1200); c.rotate(u * 9); c.fillStyle = '#c05040'; c.beginPath(); c.ellipse(0, 0, 26, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#f0c0b0'; c.beginPath(); c.ellipse(0, -2, 16, 6, 0, 0, TAU); c.fill(); c.restore(); } }
  // friend
  const stretch = K(H7_SPIN - .1, H7_SPIN + .5, t, 'outBack') * (1 - K(H9_VYT - .1, H9_VYT + .2, t));
  drawFriend(c, fp.x, fp.y, .95, { swing: 0, kick: t > SP.F1[0] - .1 && t < SP.F1[1] + .3 ? 1 : .15, sy: 1 + stretch * .32, sx: 1 - stretch * .08, rot: fp.rot, mouth: t > SP.F1[0] && t < SP.F1[1] ? .7 + .3 * Math.sin(t * 20) : 0 }, t);
  if (stretch > .05) { c.save(); c.translate(fp.x + 200, fp.y + 300); c.globalAlpha = clamp(stretch * 2) * (1 - K(SP.F1[0] + .5, SP.F1[0] + .8, t)); c.scale(1.3, 1.3); chip(c, '+10 СМ РОСТА', '#19c37d', '#fff', 40); c.restore(); }
  c.restore();
  // snow
  c.save(); const r = rng(9); c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 90; i++) { const x = (r() * W + t * (30 + r() * 40) + Math.sin(t + i) * 20) % W, y = (r() * H + t * (80 + r() * 90)) % H, s = 1.5 + r() * 3.5; c.globalAlpha = .3 + r() * .5; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } c.restore();
  // «Э!» shout
  sticker(c, t, SP.F1[0], SP.F1[0] + 1.1, 700, 420, -.08, c => stamp(c, 'ЭЭЭ!', '#ff3a2a', 140));
  sticker(c, t, H7_KOL - .1, H7_SAD + .4, 540, 300, .04, c => chip(c, '🔪 → 🥩 КОЛБАСА', '#ffd23d', '#11141b', 50));
}

// ---------- home: chess ----------
function drawHome(c, t) {
  const u = t - HOME, cam = { x: 0, y: -300, z: lerp(1.08, 1.0, E.out(clamp(u / 3))), r: 0 }, sh = shakeAt(t, SHAKES);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2d2140'); g.addColorStop(.6, '#3d2a3c'); g.addColorStop(1, '#1d1622'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); camApply(c, cam, 1, sh);
  // window with mountains (no more mountains for us)
  c.fillStyle = '#1a2440'; c.beginPath(); rrect(c, -380, -1250, 520, 560, 20); c.fill(); c.save(); c.clip(); c.fillStyle = '#56637e'; c.beginPath(); c.moveTo(-400, -700); c.lineTo(-250, -980); c.lineTo(-120, -820); c.lineTo(20, -1060); c.lineTo(160, -700); c.fill();
  c.fillStyle = '#f3f0d8'; c.beginPath(); c.arc(60, -1150, 40, 0, TAU); c.fill(); c.restore(); c.strokeStyle = '#6b4a3a'; c.lineWidth = 22; c.beginPath(); rrect(c, -380, -1250, 520, 560, 20); c.moveTo(-120, -1250); c.lineTo(-120, -690); c.moveTo(-380, -970); c.lineTo(140, -970); c.stroke();
  sticker(c, t, HOME + .8, HOME + 3.6, -120, -560, -.05, c => { chip(c, 'ГОРЫ: НЕТ 🙅', '#e3262b', '#fff', 36); });
  // lamp glow
  const lg = c.createRadialGradient(420, -900, 10, 420, -900, 700); lg.addColorStop(0, 'rgba(255,190,110,.55)'); lg.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = lg; c.fillRect(-300, -1600, 1400, 1400);
  c.fillStyle = '#ffd59a'; c.beginPath(); c.moveTo(360, -1000); c.lineTo(480, -1000); c.lineTo(450, -900); c.lineTo(390, -900); c.fill(); c.fillStyle = '#2a1f2c'; c.fillRect(415, -900, 10, 400);
  // floor
  c.fillStyle = '#221a26'; c.fillRect(-1400, 120, 2800, 1400);
  // table
  c.fillStyle = '#5a3a2a'; c.beginPath(); rrect(c, -330, -80, 660, 40, 12); c.fill(); c.fillStyle = '#3e281d'; c.fillRect(-300, -40, 30, 170); c.fillRect(270, -40, 30, 170);
  // board (side-ish view)
  c.save(); c.translate(0, -84); c.scale(1.35, 1.35); c.fillStyle = '#e8d9b8'; c.beginPath(); c.moveTo(-240, 0); c.lineTo(240, 0); c.lineTo(200, -46); c.lineTo(-200, -46); c.closePath(); c.fill();
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { const y0 = -j * 23, y1 = y0 - 23, sx0 = lerp(-240, -200, j / 2), sx1 = lerp(-240, -200, (j + 1) / 2); const w0 = -sx0 * 2 / 8, w1 = -sx1 * 2 / 8; c.fillStyle = '#7a5a3a'; c.beginPath(); c.moveTo(sx0 + i * w0, y0); c.lineTo(sx0 + (i + 1) * w0, y0); c.lineTo(sx1 + (i + 1) * w1, y1); c.lineTo(sx1 + i * w1, y1); c.fill(); }
  // pieces: friend's (white) left, Нейрохам's (black) right; mega-knight slam scatters white pieces
  const slam = K(H9_VYI - .35, H9_VYI, t, 'in'), hit = t > H9_VYI;
  const pawn = (x, y, col, s = 1) => { c.fillStyle = col; c.beginPath(); c.arc(x, y - 38 * s, 13 * s, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 16 * s, y); c.lineTo(x + 16 * s, y); c.lineTo(x + 7 * s, y - 30 * s); c.lineTo(x - 7 * s, y - 30 * s); c.fill(); };
  for (let i = 0; i < 4; i++) { const u2 = hit ? t - H9_VYI : 0, r = rng(30 + i); const x = -170 + i * 40 + u2 * (-500 - r() * 600), y = -20 - u2 * 900 + u2 * u2 * 2400; c.save(); c.translate(x, y); c.rotate(u2 * 10 * (r() - .5)); pawn(0, 0, '#f4f1ea'); c.restore(); }
  for (let i = 0; i < 3; i++) pawn(80 + i * 45, -20, '#1a1a22');
  if (slam > 0) { c.save(); c.translate(20, lerp(-900, -10, slam)); const s = 2.3; c.scale(s, s); c.fillStyle = '#ffcc3d'; c.shadowColor = '#ffcc3d'; c.shadowBlur = 30 * (hit ? Math.exp(-(t - H9_VYI) * 3) + .3 : .3);
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.lineTo(18, -16); c.lineTo(10, -20); c.quadraticCurveTo(26, -40, 14, -70); c.quadraticCurveTo(0, -84, -16, -70); c.lineTo(-24, -52); c.lineTo(-10, -48); c.lineTo(-18, -20); c.lineTo(-24, -16); c.closePath(); c.fill(); c.restore(); }
  c.restore(); c.restore();
  // characters
  const fst = { pose: 'sit', headDrop: K(H9_NECH - .1, H9_NECH + .4, t, 'outBack'), arm: win(t, H9_SH - .2, H9_VYI - .3, .2, .2) * .6 };
  { const [fx, fy] = toScr(cam, -400, -60); drawFriend(c, fx, fy, 1.15 * cam.z, fst, t); }
  const st = { expr: t > H9_NECH - .1 ? 'wink' : t > H9_VYI - .4 ? 'angry' : 'smug', mouth: mouthOf('nh', t), blink: blinkAt(t), sit: 'still', flip: true, look: .4 };
  const sl = win(t, H9_VYI - .45, H9_VYI + .4, .15, .3); st.armR = [lerp(.3, 2.6, sl), lerp(.5, -.2, sl)];
  const [px, py] = toScr(cam, 400, -60); drawNH(c, px, py + 150 * .85 * cam.z, .85 * cam.z, st, t);
  if (t > H9_VYI && t < H9_VYI + .2) { c.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - H9_VYI) / .2)})`; c.fillRect(0, 0, W, H); }
  sticker(c, t, H9_VYI - .05, SP.H9[1] + .6, 540, 330, -.06, c => stamp(c, 'МЕГАКОНЬ', '#ffcc3d', 96));
  sticker(c, t, H9_NECH - .05, SP.H9[1] + .6, 540, 520, .05, c => chip(c, 'ЧЕСТНОСТЬ: 0%', '#e3262b', '#fff', 44));
}
function toScr(cam, x, y) { const p = worldToScreen(cam, x, y); return [p.x, p.y]; }

// ---------- card ----------
function drawCard(c, t) {
  const u = t - CARD; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1020'); g.addColorStop(1, '#05060c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .07; c.strokeStyle = '#3d8bff'; c.lineWidth = 2; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = (u * 30) % 60; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
  const k0 = E.outBack(clamp(u / .4)); c.save(); c.translate(540, 210); c.scale(k0, k0); c.font = '900 110px Unbounded'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.shadowColor = '#3d8bff'; c.shadowBlur = 40; c.fillText('КТО ПРАВ?', 0, 0); c.restore();
  const tiles = [['chatgpt', 'ChatGPT', 'РЕЖЕТ', '#10a37f'], ['grok', 'Grok', 'ДЕРЖИТ', '#ffb02a'], ['nh', 'Нейрохам', 'КОЛБАСА', '#3d8bff']];
  tiles.forEach(([img, name, verdict, col], i) => {
    const k = E.outBack(clamp((u - .25 - i * .14) / .35)); if (k <= 0) return; const x = 190 + i * 350, y = 470;
    c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.fillStyle = '#fff'; c.beginPath(); rrect(c, -140, -140, 280, 280, 50); c.fill(); c.shadowBlur = 0;
    if (img === 'nh') { c.save(); c.beginPath(); rrect(c, -140, -140, 280, 280, 50); c.clip(); c.fillStyle = '#16204f'; c.fillRect(-140, -140, 280, 280); drawNH(c, 0, 470, .7, { expr: 'smug', blink: blinkAt(t), mouth: mouthOf('nh', t) }, t); c.restore(); }
    else c.drawImage(IMG[img], -100, -100, 200, 200);
    c.fillStyle = '#fff'; c.font = '800 40px Montserrat'; c.textAlign = 'center'; c.fillText(name, 0, 200); c.fillStyle = col; c.font = '900 46px Montserrat'; c.fillText(verdict, 0, 262); c.restore();
  });
  // next episode
  const k2 = E.outBack(clamp((t - H10_SAM + .4) / .45)); if (k2 > 0) {
    c.save(); c.translate(540, 1230); c.scale(k2, k2); c.rotate(-.02);
    c.fillStyle = '#e3262b'; c.font = '900 46px Montserrat'; c.textAlign = 'center'; c.fillText('СЛЕДУЮЩИЙ РАЗБОР', 0, -310);
    c.save(); c.beginPath(); rrect(c, -210, -270, 420, 560, 32); c.clip(); c.drawImage(IMG.ep2, -210, -270, 420, 560); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); rrect(c, -210, -270, 420, 560, 32); c.stroke();
    c.fillStyle = '#fff'; c.font = '900 46px Montserrat'; c.fillText('№2 «ПОСЛЕДНИЙ ПАРАШЮТ»', 0, 360); c.restore();
  }
  sticker(c, t, H10_GEN - .05, DUR, 760, 1380, -.15, c => stamp(c, 'ГЕНИИ', '#ffd23d', 100));
  // Нейрохам bottom-left, talking
  const nk = E.outBack(clamp((u - .6) / .4)); drawNH(c, 150, lerp(2300, 1940, nk), .5, { expr: t > H10_RAZ - .1 ? 'wink' : 'smug', mouth: mouthOf('nh', t), blink: blinkAt(t), armR: t > H10_RAZ - .2 ? [2.5, -.3] : [.2, .3] }, t);
  const k3 = clamp((t - H10_RAZ - .3) / .3); if (k3 > 0) { c.save(); c.globalAlpha = k3; c.translate(620, 1760); chip(c, 'КАКУЮ СЕРИЮ РАЗОБРАТЬ? 👇', '#3d8bff', '#fff', 34); c.restore(); }
}

// ---------- transitions ----------
function whiteFlash(c, t, at, d = .18, a = .8) { const u = t - at; if (u < 0 || u > d) return; c.fillStyle = `rgba(255,255,255,${a * (1 - u / d)})`; c.fillRect(0, 0, W, H); }
function wipe(c, t, at, col = '#3d8bff') { const u = (t - at + .2) / .4; if (u < 0 || u > 1) return; const x = lerp(-W * 1.3, W * 1.3, E.io(u)); c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x - 300, 0); c.lineTo(x + W * .6, 0); c.lineTo(x + W * .6 - 300, H); c.lineTo(x - 600, H); c.fill(); c.restore(); }

// ---------- render ----------
function renderAt(t) {
  const cv = document.getElementById('c'), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (t < CLIFF) {
    const sh = shakeAt(t, SHAKES); c.save(); c.translate(sh.x, sh.y); drawEpisode(c, t); c.restore();
    if (t < STOP + .1) drawBigSubs(c, t);
    if (t > SP.R0[0] - .1 && t < SP.R0[1] + .3) drawBigSubs(c, t);
    if (t > LAND - .5) { const p = nhPos(t); c.save(); c.translate(sh.x, sh.y); drawNH(c, p.x, p.y, p.s, Object.assign(nhState(t), { squash: p.sq }), t); c.restore(); }
    if (t > LAND && t < LAND + .5) { const u = (t - LAND) / .5; c.save(); c.globalAlpha = 1 - u; c.fillStyle = 'rgba(220,230,255,.8)'; for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI; c.beginPath(); c.arc(790 + Math.cos(a) * u * 380, 1880 + Math.sin(a) * u * 120, 26 * (1 - u) + 6, 0, TAU); c.fill(); } c.restore(); }
    episodeOverlays(c, t);
    if (t > LAND) { drawChat(c, t, 1120); drawTyping(c, t, 1150); }
    hudTag(c, t);
    if (t > STOP && t < STOP + .25) { c.save(); c.globalAlpha = 1 - (t - STOP) / .25; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
  } else if (t < HOME) {
    drawCliff(c, t); { const low = t > SP.H8[0] - .05 && t < SP.H8[1] + .3; drawChat(c, t, low ? 1780 : 820); drawTyping(c, t, low ? 1810 : 850); }
  } else if (t < CARD) {
    drawHome(c, t); drawChat(c, t, 760);
  } else drawCard(c, t);
  wipe(c, t, CLIFF); wipe(c, t, HOME, '#ffd23d'); wipe(c, t, CARD, '#e3262b');
  whiteFlash(c, t, LAND, .2, .6);
  // vignette
  const vg = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  // fiction label + watermark
  c.save(); c.globalAlpha = .5; c.fillStyle = '#fff'; c.font = '700 24px Montserrat'; c.textAlign = 'right'; c.fillText('protocol_ttb', W - 40, 120); c.restore();
  if (t < 4) { c.save(); c.globalAlpha = .6 * clamp((4 - t) / .4); c.fillStyle = '#fff'; c.font = '700 22px Montserrat'; c.textAlign = 'center'; c.fillText('ВЫМЫШЛЕННАЯ ИСТОРИЯ', W / 2, H - 70); c.restore(); }
  const fo = clamp((t - (DUR - .5)) / .5); if (fo > 0) { c.fillStyle = `rgba(0,0,0,${fo})`; c.fillRect(0, 0, W, H); }
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Montserrat', 700], ['Montserrat', 600], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабвABC0')));
  await loadImages(); IMG.ep2 = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'assets/img/ep2.png'; });
  window.renderAt = renderAt; return true;
})();
