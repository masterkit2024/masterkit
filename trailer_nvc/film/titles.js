// 2D titles over the frame: spaced capitals with a soft glow, fades, the end card.
import { clamp, smooth } from './core.js';
export function title(g, text, lt, o = {}) {
  const at = o.at ?? 0, out = o.out ?? 1e9, fi = o.fi ?? .5, fo = o.fo ?? .4;
  const a = smooth(at, at + fi, lt) * (1 - smooth(out, out + fo, lt)); if (a <= 0) return;
  const size = o.size || 56, sp = o.spacing ?? size * .2, y = o.y ?? 540, x = o.x ?? 960;
  g.save(); g.globalAlpha = a; g.font = `${o.weight || 900} ${size}px ${o.font || 'Unbounded'}`; g.textBaseline = 'middle';
  const chars = [...text], ws = chars.map(c => g.measureText(c).width), tot = ws.reduce((s, w) => s + w, 0) + sp * (chars.length - 1);
  const grow = 1 + (o.grow ?? .04) * smooth(at, out + fo, lt);
  g.translate(x, y); g.scale(grow, grow);
  let cx = -tot / 2;
  g.shadowColor = o.glow || 'rgba(255,255,255,.35)'; g.shadowBlur = o.blur ?? 18; g.fillStyle = o.col || '#fff';
  chars.forEach((c, i) => { g.fillText(c, cx, 0); cx += ws[i] + sp; });
  g.restore();
}
export function flashOver(g, k, col = '255,255,255') { if (k <= 0) return; g.fillStyle = `rgba(${col},${clamp(k)})`; g.fillRect(0, 0, 1920, 1080); }
// metal title: «ПРОТОКОЛ: АРГУС» with a light sweep
export function card(g, lt) {
  const a = smooth(0, .12, lt);
  g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080);
  const glow = g.createRadialGradient(960, 520, 0, 960, 520, 900); glow.addColorStop(0, `rgba(120,20,10,${.35 * a})`); glow.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = glow; g.fillRect(0, 0, 1920, 1080);
  const s = 1.06 - .06 * Math.min(1, lt / 6); g.translate(960, 500); g.scale(s, s);
  g.font = '900 132px Unbounded'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const gr = g.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#f4f6f8'); gr.addColorStop(.45, '#9aa2ac'); gr.addColorStop(.5, '#4a5058'); gr.addColorStop(1, '#c8ced6');
  g.globalAlpha = a; g.shadowColor = 'rgba(255,40,20,.55)'; g.shadowBlur = 40; g.fillStyle = gr; g.fillText('ПРОТОКОЛ: АРГУС', 0, 0); g.shadowBlur = 0;
  // light sweep
  const sx = -1300 + clamp((lt - .2) / 1.4) * 2600; const sw = g.createLinearGradient(sx - 160, 0, sx + 160, 0); sw.addColorStop(0, 'rgba(255,255,255,0)'); sw.addColorStop(.5, 'rgba(255,255,255,.85)'); sw.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = sw; g.fillRect(-1000, -100, 2000, 200); g.globalCompositeOperation = 'source-over';
  g.restore();
  // red eye dot in the О? keep it clean: a thin red line under the title
  const la = smooth(.5, 1.2, lt); g.fillStyle = `rgba(255,40,24,${la})`; g.fillRect(960 - 520 * la, 600, 1040 * la, 4);
  g.save(); g.shadowColor = 'rgba(255,40,24,.9)'; g.shadowBlur = 20; g.fillRect(960 - 520 * la, 600, 1040 * la, 4); g.restore();
  title(g, 'ОТ КОМАНДЫ PROTOCOL_TTB', lt, { at: 1.4, out: 99, size: 30, font: 'Montserrat', weight: 800, spacing: 10, y: 668, col: '#c8ced6', blur: 0, grow: 0 });
  title(g, 'СКОРО', lt, { at: 2.8, out: 99, size: 64, font: 'Unbounded', weight: 900, spacing: 26, y: 800, col: '#ff3a24', glow: 'rgba(255,40,20,.8)', blur: 30, grow: 0 });
}
