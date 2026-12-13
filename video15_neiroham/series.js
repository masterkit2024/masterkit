// ===== series overlays & post (shared with part 3) =====
// ---------- inserts ----------
function card0(c, x, y, k, w, h, col) { c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k * 1.5); c.fillStyle = 'rgba(6,8,14,.9)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 26); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
const pop = (t, a, b, d = .35) => E.outBack(clamp((t - a) / d)) * (1 - E.in(clamp((t - b + .25) / .25)));
function bigTitle(c, t, a, b, top, main, col, glow, y = 520) {
  const u = t - a; if (u < 0 || t > b) return; const k = E.outExpo(clamp(u / .25)), out = E.in(clamp((t - b + .3) / .3));
  c.save(); c.translate(540, y); const s = lerp(1.8, 1, k); c.scale(s, s); c.globalAlpha = clamp(k * 3) * (1 - out); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '700 28px Montserrat'; c.letterSpacing = '10px'; c.fillStyle = 'rgba(235,240,255,.85)'; c.fillText(top, 0, -90); c.letterSpacing = '0px';
  c.font = '900 110px Unbounded'; const mw = c.measureText(main).width; if (mw > 960) { c.scale(960 / mw, 960 / mw); }
  const j = (h2(Math.floor(t * 18), 5) - .5) * 10; c.fillStyle = rgba(col, .45); c.fillText(main, -4 + j, 2); c.shadowColor = glow; c.shadowBlur = 44; c.fillStyle = '#ffffff'; c.fillText(main, 0, 0); c.restore();
}
// ---------- series overlays ----------
const SUB_STYLE = {
  '': { size: 92, col: '#ffffff', glow: 'rgba(255,255,255,.45)' }, big: { size: 120, col: '#ffffff', glow: 'rgba(255,255,255,.6)' }, hot: { size: 110, col: '#ff8a6a', glow: 'rgba(255,80,60,.85)' },
  gold: { size: 108, col: '#ffd98a', glow: 'rgba(255,190,90,.85)' }, gpt: { size: 108, col: '#6ff0b4', glow: 'rgba(25,195,125,.85)' }, gem: { size: 108, col: '#9fc0ff', glow: 'rgba(110,150,255,.85)' },
  ds: { size: 108, col: '#8fa4ff', glow: 'rgba(77,107,254,.9)' }, cl: { size: 108, col: '#ffb184', glow: 'rgba(217,119,87,.9)' }, dv: { size: 108, col: '#dcc0ff', glow: 'rgba(179,107,255,.95)' }, dvbig: { size: 128, col: '#e8d6ff', glow: 'rgba(179,107,255,1)' },
  gemx: { size: 108, col: '#d8efff', glow: 'rgba(90,170,255,.95)' }, gembig: { size: 132, col: '#eaf6ff', glow: 'rgba(90,170,255,1)' },
  al: { size: 110, col: '#e6c2ff', glow: 'rgba(192,70,255,.95)' }, albig: { size: 134, col: '#f2dcff', glow: 'rgba(192,70,255,1)' }, drop: { size: 150, col: '#f6e6ff', glow: 'rgba(200,90,255,1)' },
};
function drawSubs(c, t) {
  if (t >= T.card) return; let cur = null; for (const w of TL.words) if (t >= w.t) cur = w; if (!cur || t > cur.end + .07) return;
  const w = cur, st = SUB_STYLE[w.style] || SUB_STYLE[''], d = t - w.t, a = clamp(d / .05);
  const s = lerp(w.style === 'drop' ? 1.7 : /big/.test(w.style) ? 1.45 : 1.22, 1, E.outExpo(clamp(d / .16)));
  c.save(); c.translate(636, 1250); c.scale(s, s); c.font = `900 ${st.size}px Montserrat`; c.letterSpacing = '2px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const mw = c.measureText(w.text).width, lim = 800 / s; if (mw > lim) c.scale(lim / mw, lim / mw);
  if (w.spk === 'gemini' && /gem/.test(w.style)) { const j = (h2(Math.floor(t * 20), 3) - .5) * 6; c.globalAlpha = a * .4; c.fillStyle = '#3f8cff'; c.fillText(w.text, -4 + j, 0); }
  c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 30; c.shadowOffsetY = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(w.text, 0, 4);
  c.shadowOffsetY = 0; c.shadowColor = st.glow; c.shadowBlur = 34; c.fillStyle = st.col; c.fillText(w.text, 0, 0); c.restore(); c.letterSpacing = '0px';
}
const PANEL = [['chatgpt', 'ChatGPT', '#10a37f', 'gpt'], ['grok', 'Grok', '#111111', 'grok'], ['claude', 'Claude', '#d97757', 'cl'], ['gemini', 'Gemini', '#3b7cf6', 'gem'], ['deepseek', 'DeepSeek', '#4d6bfe', 'ds'], ['darkvision', 'Dark Vision', '#8a3dff', 'dv'], ['alisa', 'Алиса', '#8a3dff', 'al']];
const lt = (id, i, pre = .05, post = .1) => [SP[id][0] - pre, SP[id][1] + post, i];
function drawPanel(c, t, C) {
  const k = E.outExpo(inv(.35, .85, t)) * (1 - E.in(inv(T.card - .3, T.card, t))); if (k <= 0) return;
  const al = 1, n = 6 + al, rowH = 132, x = lerp(-230, 24, k), y = 300, w = 178, h = rowH * n + 20;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 10; c.fillStyle = 'rgba(250,251,253,.97)'; c.beginPath(); rrect(c, x, y, w, h, 30); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
  let act = -1, p = 0; for (const [a, b, i] of TURNS) if (t >= a && t < b) { act = i; p = E.out(inv(a + .05, a + .38, t)) * (1 - E.in(inv(b - .2, b, t))); }
  const sc0 = rowH / 176;
  PANEL.forEach(([img, name, col, key], i) => {
    if (i === 6 && al <= .01) return; const cy = y + 18 + i * rowH, on = i === act ? p : 0, sc = (1 + on * .1 + on * .03 * Math.sin(t * 6)) * sc0 * (i === 6 ? al : 1);
    const own = C[key] ? C[key].o : 0, isG = key === 'gem';
    c.save(); c.translate(x + w / 2, cy + 70 * sc0); c.scale(sc, sc); c.globalAlpha = act >= 0 && i !== act ? .55 : 1;
    if (i === 5 || i === 6) glowDot(c, 0, 0, 110, i === 6 ? COL.al : COL.dv, .4 + .2 * Math.sin(t * 4));
    
    if (key === 'grok') { const dk = DEAD(t); if (dk > 0) c.filter = `grayscale(${dk}) brightness(${1 - .55 * dk})`; } if (key === 'grok') glowDot(c, 0, 0, 130, COL.gold, .7 * MOOD(t).gold);
    c.drawImage(IMG[img], -54, -54, 108, 108); c.filter = 'none';
    if (own > .02) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.fillStyle = rgba('#2a6dff', .55 * own); c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = rgba('#3f8cff', own); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.stroke(); }
    c.restore();
    c.globalAlpha = act >= 0 && i !== act ? .55 : 1; c.fillStyle = col; c.font = `800 ${name.length > 9 ? 22 : name.length > 7 ? 25 : 28}px Montserrat`; c.textAlign = 'center'; c.fillText(name, x + w / 2, cy + 156 * sc0); c.globalAlpha = 1;
  });
  if (act >= 0 && p > 0) { const cx = x + w / 2, cy = y + 18 + act * rowH + 84 * sc0;
    c.strokeStyle = '#e3262b'; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = 'rgba(227,38,43,.5)'; c.shadowBlur = 10; c.beginPath();
    for (let j = 0; j <= 80; j++) { const a = -2.2 + TAU * 1.08 * p * j / 80, wob = 1 + .045 * Math.sin(a * 3 + act) + .02 * j / 80; const px = cx + Math.cos(a) * 104 * sc0 * wob, py = cy + Math.sin(a) * 98 * sc0 * wob; j ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); }
  c.restore();
}
function drawTag(c, t) {
  for (const [a, i, mode] of TAGS) {
    const u = t - a; if (u < 0 || u > 1.6) continue; const k = E.outBack(clamp(u / .35)) * (1 - E.in(clamp((u - 1.25) / .35)));
    const [img, name, col0] = PANEL[i]; const col = mode ? '#c06bff' : col0;
    c.save(); c.translate(560, lerp(-80, 290, k)); c.globalAlpha = clamp(k * 1.5); c.font = '900 40px Montserrat'; const tw = c.measureText(name.toUpperCase()).width;
    const bw = tw + 250; c.fillStyle = 'rgba(8,10,16,.82)'; c.beginPath(); rrect(c, -bw / 2, -46, bw, 92, 46); c.fill(); c.strokeStyle = col === '#111111' ? '#ffffff' : col; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-bw / 2 + 50, 0, 34, 0, TAU); c.fill(); c.drawImage(IMG[img], -bw / 2 + 24, -26, 52, 52);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 22px Montserrat'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(mode || 'ОТВЕЧАЕТ', -bw / 2 + 100, -16);
    c.letterSpacing = '1px'; c.font = '900 40px Montserrat'; c.fillStyle = mode ? '#f0d8ff' : '#ffffff'; c.fillText(name.toUpperCase(), -bw / 2 + 100, 18); c.restore(); c.letterSpacing = '0px';
  }
}
function fictionLabel(c, t) {
  const a = sstep(.2, .5, t) * (1 - sstep(T.up - .3, T.up, t)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = '700 26px Montserrat'; c.letterSpacing = '5px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const tw = c.measureText('ВЫМЫШЛЕННАЯ ИСТОРИЯ').width; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); rrect(c, 540 - tw / 2 - 28, 1700 - 28, tw + 56, 56, 28); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ВЫМЫШЛЕННАЯ ИСТОРИЯ', 540, 1701); c.restore(); c.letterSpacing = '0px';
}
function watermark(c, t) { c.save(); c.globalAlpha = .6 * clamp(t / .4); c.font = '800 34px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText('protocol_ttb', 32, 262); c.restore(); c.letterSpacing = '0px'; }
function adPlate(c, t) {
  const u = t - AD.at, D = AD.dur; if (u < -.05 || u > D + .5) return;
  const inK = E.outBack(clamp(u / .38)), outK = E.inExpo(clamp((u - D) / .32)); const x = lerp(1500, 600, inK) - outK * 1300, y = 168, sk = (1 - clamp(u / .38)) * .25 - outK * .25;
  const drawPlate = (alpha) => {
    c.save(); c.translate(x, y); c.transform(1, 0, -sk, 1, 0, 0); c.globalAlpha = alpha; const w = 600, h = 112;
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillStyle = 'rgba(10,6,18,.9)'; c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 56); c.fill(); c.shadowBlur = 0;
    const bg = c.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, '#ffcf5a'); bg.addColorStop(.5, '#b36bff'); bg.addColorStop(1, '#ffcf5a'); c.strokeStyle = bg; c.lineWidth = 3; c.stroke();
    const sx = lerp(-w, w, clamp((u - .25) / .7)); c.save(); c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 56); c.clip(); const sg = c.createLinearGradient(sx - 80, 0, sx + 80, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
    glowDot(c, -w / 2 + 58, 0, 80, COL.dv, .6); c.save(); c.beginPath(); rrect(c, -w / 2 + 18, -40, 80, 80, 20); c.clip(); c.drawImage(IMG.darkvision, -w / 2 + 18, -40, 80, 80); c.restore();
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 34px Unbounded'; c.letterSpacing = '3px';
    const tg = c.createLinearGradient(-w / 2 + 116, -20, -w / 2 + 420, 0); tg.addColorStop(0, '#fff3d6'); tg.addColorStop(1, '#ffcf5a'); c.fillStyle = tg; c.fillText('DARK VISION', -w / 2 + 116, -14);
    c.letterSpacing = '1px'; c.font = '700 21px Montserrat'; c.fillStyle = 'rgba(235,225,255,.82)'; c.fillText('Код · видео · анимация', -w / 2 + 118, 24);
    c.font = '800 16px Montserrat'; c.letterSpacing = '2px'; c.textAlign = 'right'; c.fillStyle = 'rgba(214,180,255,.95)'; c.fillText('ССЫЛКА', w / 2 - 34, 10); c.fillText('В ПРОФИЛЕ', w / 2 - 34, 30);
    c.fillStyle = '#ffcf5a'; c.font = '900 22px Montserrat'; c.fillText('↗', w / 2 - 34, -16); c.restore(); c.letterSpacing = '0px';
  };
  const drawPromo = (alpha) => {
    const k = E.outBack(clamp((u - .45) / .35)); if (k <= .002) return;
    c.save(); c.translate(x, y); c.transform(1, 0, -sk, 1, 0, 0); c.globalAlpha = alpha * clamp(k * 1.5);
    c.beginPath(); c.rect(-400, 56, 800, 120); c.clip(); c.translate(0, lerp(-50, 0, k)); const w = 560, h = 58, ty = 56 + 8 + h / 2;
    c.fillStyle = 'rgba(16,8,28,.92)'; c.beginPath(); rrect(c, -w / 2, ty - h / 2, w, h, 16); c.fill(); c.strokeStyle = 'rgba(179,107,255,.7)'; c.lineWidth = 2; c.stroke();
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '800 15px Montserrat'; c.letterSpacing = '1.5px'; c.fillStyle = 'rgba(235,225,255,.85)'; c.fillText('ПРОМОКОД НА', -w / 2 + 22, ty - 10); c.fillText('ПРОБНОЕ ИСПОЛЬЗОВАНИЕ', -w / 2 + 22, ty + 10);
    const bw = 236, bx = w / 2 - 12 - bw; c.setLineDash([7, 5]); c.lineDashOffset = -u * 30; c.strokeStyle = '#ffcf5a'; c.lineWidth = 2.5; c.beginPath(); rrect(c, bx, ty - 20, bw, 40, 10); c.stroke(); c.setLineDash([]);
    const n = Math.floor(clamp((u - .75) / .5) * PROMO.length + .001), txt = PROMO.slice(0, n) + (n < PROMO.length && Math.floor(u * 8) % 2 ? '▍' : '');
    c.font = '900 24px Unbounded'; c.letterSpacing = '2px'; c.textAlign = 'center'; c.shadowColor = 'rgba(255,190,80,.8)'; c.shadowBlur = 14; c.fillStyle = '#ffd98a'; c.fillText(txt, bx + bw / 2, ty + 1); c.shadowBlur = 0; c.restore(); c.letterSpacing = '0px';
  };
  const moving = u < .32 || u > D; if (moving) { const dir = u < .32 ? 1 : -1; for (let i = 3; i >= 1; i--) { c.save(); c.translate(dir * i * 46 * (u < .32 ? (1 - u / .32) : outK), 0); drawPlate(.12 * (4 - i) / 3); c.restore(); } }
  drawPromo(1); drawPlate(1);
}
// ---------- post ----------
function zoomBlur(c, k, cx = W / 2, cy = H / 2) { if (k <= 0) return; const g = BUF.tmp.g; g.globalAlpha = 1; g.drawImage(cv, 0, 0); for (let i = 1; i <= 4; i++) { const s = 1 + .025 * i * k; c.globalAlpha = .22 * k; c.drawImage(BUF.tmp, cx - cx * s, cy - cy * s, W * s, H * s); } c.globalAlpha = 1; }
function glitch(c, t, k, seed) {
  if (k <= 0) return; const g = BUF.tmp.g; g.drawImage(c.canvas, 0, 0); const r = rng(Math.floor(t * 30) + seed);
  for (let i = 0; i < 12 + 18 * (k > 1); i++) { const y = r() * H, h = 10 + r() * 90, dx = (r() - .5) * 160 * k; c.drawImage(BUF.tmp, 0, y, W, h, dx, y, W, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .45 * Math.min(1, k); c.drawImage(BUF.tmp, 12 * k, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function rgbSplit(c, k, col = '#ff0000') { if (k <= 0) return; const g = BUF.b2.g; g.globalCompositeOperation = 'source-over'; g.drawImage(c.canvas, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .6; c.drawImage(BUF.b2, 18 * k, 0); c.restore(); }
function tintGrade(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function renderScene(t) {
  const out = BUF.acc.g; out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.filter = 'none'; out.globalCompositeOperation = 'source-over';
  let m = null; for (const q of MB) if (t >= q[0] && t < q[1]) m = q;
  if (!m) { scene(out, t); return; }
  for (let i = 0; i < m[2]; i++) { const g = BUF.sub.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; scene(g, t + (i / (m[2] - 1) - .5) * m[3]); out.globalAlpha = 1 / (i + 1); out.drawImage(BUF.sub, 0, 0); }
  out.globalAlpha = 1; scene(BUF.sub.g, t);
}