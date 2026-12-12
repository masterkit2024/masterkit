// Style-test reel: 3 styles × 4 s run, then all three side by side, then the run-cycle breakdown.
import { pose, drawDan, STYLES, CYCLE_DIST, mix, V } from './runner.js';
const W = 1920, H = 1080, FPS = 24, CYC = 12 / FPS;          // one run cycle = 12 frames = 0.5 s
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
const SEG = [['flat', 0, 4], ['anime', 4, 8], ['comic', 8, 12], ['all', 12, 17], ['keys', 17, 21]];
export const DUR = 21;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

function bg(g, st, x0, y0, w, h, scroll, S) {
  const groundY = y0 + h * .8;
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  if (st === STYLES.flat) {
    g.fillStyle = '#8fd3f4'; g.fillRect(x0, y0, w, h);
    for (let L = 0; L < 2; L++) { const sp = [.15, .4][L], col = ['#bfe6f7', '#6fb7d8'][L];
      for (let i = -2; i < 30; i++) { const bx = x0 + ((i * 140 - scroll * sp * S) % (w + 400) + w + 400) % (w + 400) - 200, bh = 120 + hash(i + L * 50) * 260 * (L + 1) * .7, bw = 100 + hash(i * 3) * 60;
        g.fillStyle = col; g.fillRect(bx, groundY - bh, bw, bh); if (L === 1) { g.fillStyle = '#ffffff55'; for (let r = 0; r < bh / 40 - 1; r++) for (let c = 0; c < 3; c++) g.fillRect(bx + 14 + c * 30, groundY - bh + 18 + r * 40, 14, 18); } } }
    g.fillStyle = '#5a6272'; g.fillRect(x0, groundY, w, h); g.fillStyle = '#7a8292'; g.fillRect(x0, groundY, w, 8);
    g.fillStyle = '#f4f0d0'; for (let i = -1; i < 20; i++) { const dx = x0 + ((i * 220 - scroll * S) % 2200 + 2200) % 2200 - 200; g.fillRect(dx, groundY + 60, 110, 10); }
  } else if (st === STYLES.anime) {
    const sky = g.createLinearGradient(0, y0, 0, groundY); sky.addColorStop(0, '#2a2f6a'); sky.addColorStop(.55, '#d8607a'); sky.addColorStop(1, '#ffb070');
    g.fillStyle = sky; g.fillRect(x0, y0, w, h);
    // cel clouds (2 tones)
    for (let i = 0; i < 7; i++) { const cx = x0 + ((i * 420 - scroll * .05 * S) % (w + 600) + w + 600) % (w + 600) - 300, cy = y0 + 120 + hash(i) * 200;
      g.fillStyle = '#f7a0a8'; for (const [dx, dy, r] of [[0, 0, 60], [60, -20, 70], [130, 0, 55], [70, 20, 60]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r * .9, 0, 7); g.fill(); }
      g.fillStyle = '#ffd2c0'; for (const [dx, dy, r] of [[0, -8, 50], [60, -30, 58], [130, -8, 44]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r * .8, 0, 7); g.fill(); } }
    g.save(); g.globalAlpha = .9; g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x0 + w * .78, groundY - h * .22, 70, 0, 7); g.fill(); g.restore();
    for (let L = 0; L < 3; L++) { const sp = [.12, .3, .6][L], col = ['#7a4a7a', '#4a2f5a', '#2a1c3a'][L];
      for (let i = -2; i < 40; i++) { const bx = x0 + ((i * (120 + L * 40) - scroll * sp * S) % (w + 500) + w + 500) % (w + 500) - 250, bh = 140 + hash(i + L * 77) * 220 * (L * .5 + 1), bw = 90 + hash(i * 5 + L) * 80;
        g.fillStyle = col; g.fillRect(bx, groundY - bh, bw, bh);
        g.fillStyle = mix(col, '#ff9a70', .35); g.fillRect(bx + bw - 10, groundY - bh, 10, bh);        // sunset rim on building edges
        if (L === 2) { g.fillStyle = '#ffd27a'; for (let r = 0; r < bh / 34 - 1; r++) for (let c = 0; c < 3; c++) if (hash(i * 9 + r * 3 + c) > .55) g.fillRect(bx + 12 + c * 26, groundY - bh + 16 + r * 34, 12, 16); } } }
    g.fillStyle = '#251a2e'; g.fillRect(x0, groundY, w, h); g.fillStyle = '#ff9a70'; g.fillRect(x0, groundY, w, 4);
    g.strokeStyle = '#3a2a44'; g.lineWidth = 4; for (let i = -1; i < 24; i++) { const dx = x0 + ((i * 160 - scroll * S) % 2400 + 2400) % 2400 - 200; g.beginPath(); g.moveTo(dx, groundY + 4); g.lineTo(dx - 90, y0 + h); g.stroke(); }
    // speed lines
    g.strokeStyle = 'rgba(255,240,220,.35)'; for (let i = 0; i < 14; i++) { const ly = y0 + hash(i * 7 + Math.floor(scroll / 30)) * h * .75, lx = x0 + hash(i * 3 + Math.floor(scroll / 30)) * w; g.lineWidth = 2 + hash(i) * 3; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 200 + hash(i * 11) * 300, ly); g.stroke(); }
  } else {
    g.fillStyle = '#ffe14a'; g.fillRect(x0, y0, w, h);
    g.save(); g.fillStyle = '#f0782a'; const dot = 14; for (let yy = y0; yy < groundY; yy += dot) for (let xx = x0 + ((yy / dot) % 2) * dot / 2; xx < x0 + w; xx += dot) { const r = 1 + 4 * (yy - y0) / (groundY - y0); g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); } g.restore();
    // radial speed burst from behind the runner
    g.save(); g.translate(x0 + w * .52, y0 + h * .45); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + hash(i) * .1; g.beginPath(); g.moveTo(Math.cos(a) * 260, Math.sin(a) * 260); g.lineTo(Math.cos(a + .03) * 1400, Math.sin(a + .03) * 1400); g.lineTo(Math.cos(a - .03) * 1400, Math.sin(a - .03) * 1400); g.fill(); } g.restore();
    for (let i = -2; i < 30; i++) { const bx = x0 + ((i * 170 - scroll * .35 * S) % (w + 400) + w + 400) % (w + 400) - 200, bh = 160 + hash(i) * 300, bw = 120 + hash(i * 3) * 60;
      g.fillStyle = '#e8402a'; g.fillRect(bx, groundY - bh, bw, bh); g.lineWidth = 6; g.strokeStyle = '#0e0a14'; g.strokeRect(bx, groundY - bh, bw, bh);
      g.fillStyle = '#0e0a14'; for (let r = 0; r < bh / 50 - 1; r++) for (let c = 0; c < 3; c++) g.fillRect(bx + 16 + c * 36, groundY - bh + 20 + r * 50, 18, 26); }
    g.fillStyle = '#2a6ae0'; g.fillRect(x0, groundY, w, h); g.lineWidth = 8; g.strokeStyle = '#0e0a14'; g.beginPath(); g.moveTo(x0, groundY); g.lineTo(x0 + w, groundY); g.stroke();
    g.fillStyle = '#0e0a14'; for (let i = -1; i < 20; i++) { const dx = x0 + ((i * 260 - scroll * S) % 2600 + 2600) % 2600 - 200; g.fillRect(dx, groundY + 70, 140, 12); }
  }
  g.restore(); return groundY;
}

function runner(g, st, t, cx, groundY, S) {
  const tt = st.twos ? Math.floor(t * 12) / 12 : Math.floor(t * 24) / 24;     // twos: every drawing held 2 frames
  const p = tt / CYC, J = pose(p);
  // ground shadow
  g.save(); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, groundY, 18 * S * (1 - J.hip.y * -.0) , 2.6 * S, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(cx, groundY); g.scale(S, S); drawDan(g, J, st, t); g.restore();
  return J.gx;
}
function label(g, st, x, y, big = 1) {
  g.save(); g.font = `800 ${46 * big}px "DejaVu Sans", sans-serif`; g.lineWidth = 8 * big; g.strokeStyle = '#0b0b12'; g.fillStyle = '#ffffff'; g.strokeText(st.name, x, y); g.fillText(st.name, x, y);
  g.font = `600 ${24 * big}px "DejaVu Sans", sans-serif`; g.lineWidth = 6 * big; g.strokeText(st.sub, x, y + 40 * big); g.fillStyle = '#ffe9a0'; g.fillText(st.sub, x, y + 40 * big); g.restore();
}

export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  const seg = SEG.find(s => t >= s[1] && t < s[2]) || SEG[SEG.length - 1], lt = t - seg[1];
  if (seg[0] in STYLES) {
    const st = STYLES[seg[0]], S = 5.6, tt = st.twos ? Math.floor(lt * 12) / 12 : lt;
    const gx = pose(tt / CYC).gx; const gy = bg(ctx, st, 0, 0, W, H, gx, S);
    runner(ctx, st, lt, W * .5, gy, S); label(ctx, st, 60, 100);
    ctx.save(); ctx.font = '600 26px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#ffffffcc'; ctx.fillText(`${['flat', 'anime', 'comic'].indexOf(seg[0]) + 1} / 3`, W - 120, 70); ctx.restore();
  } else if (seg[0] === 'all') {
    const keys = ['flat', 'anime', 'comic'];
    keys.forEach((k, i) => { const st = STYLES[k], x0 = i * W / 3, S = 3.6, tt = st.twos ? Math.floor(lt * 12) / 12 : lt, gx = pose(tt / CYC).gx;
      const gy = bg(ctx, st, x0, 0, W / 3, H, gx, S); ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W / 3, H); ctx.clip(); runner(ctx, st, lt, x0 + W / 6, gy, S); ctx.restore();
      ctx.save(); ctx.font = '800 40px "DejaVu Sans", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = '#0b0b12'; ctx.fillStyle = '#fff'; ctx.strokeText(`${i + 1}. ${st.name}`, x0 + W / 6, 80); ctx.fillText(`${i + 1}. ${st.name}`, x0 + W / 6, 80); ctx.restore(); });
    ctx.fillStyle = '#0b0b12'; ctx.fillRect(W / 3 - 3, 0, 6, H); ctx.fillRect(2 * W / 3 - 3, 0, 6, H);
  } else {
    // run-cycle breakdown: 8 drawings of one cycle (anime style), key poses named
    const st = STYLES.anime; ctx.fillStyle = '#f3efe6'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#c9c2b4'; ctx.lineWidth = 2; for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const names = ['КОНТАКТ', 'ОСЕДАНИЕ', 'ТОЛЧОК', 'ПОЛЁТ', 'КОНТАКТ', 'ОСЕДАНИЕ', 'ТОЛЧОК', 'ПОЛЁТ'], gy = 820, S = 3.3;
    ctx.save(); ctx.font = '800 48px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#1a1220'; ctx.fillText('Цикл бега: 12 кадров = 0,5 с, по 6 кадров на шаг', 60, 90);
    ctx.font = '600 26px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#5a4a6a'; ctx.fillText('нога в опоре стоит на земле неподвижно · в полёте обе ноги в воздухе · руки — против ног · волосы запаздывают', 60, 136); ctx.restore();
    ctx.fillStyle = '#9a8f7c'; ctx.fillRect(0, gy, W, 4);
    for (let i = 0; i < 8; i++) { const p = i / 8 * 0 + [0, .125, .25, .375, .5, .625, .75, .875][i], J = pose(p), x = 140 + i * 235;
      ctx.save(); ctx.translate(x, gy); ctx.scale(S, S); drawDan(ctx, J, st, 1); ctx.restore();
      ctx.save(); ctx.font = '800 24px "DejaVu Sans", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = i % 4 === 0 ? '#d0402a' : '#1a1220'; ctx.fillText(names[i], x, gy + 60);
      ctx.font = '600 20px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#6a5a7a'; ctx.fillText(`кадр ${Math.round(p * 12) + 1}`, x, gy + 90); ctx.restore();
      // hip height marker (the bob)
      ctx.fillStyle = '#d0402a'; ctx.beginPath(); ctx.arc(x, gy + J.hip.y * S, 6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#d0402a'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); for (let i = 0; i <= 80; i++) { const p = i / 80, x = 140 + p * 8 * 235, J = pose(p); i ? ctx.lineTo(x, gy + J.hip.y * S) : ctx.moveTo(x, gy + J.hip.y * S); } ctx.stroke(); ctx.setLineDash([]);
  }
}
window.frame = frame; window.DUR = DUR; window.READY = true;
