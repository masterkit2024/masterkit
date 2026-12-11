// character sheets for the 2D partners: ?view=lineup | portrait&char=gpt | poses&char=grok
import { drawHero, drawHand, HAND, INK } from './hero2d.js';
import { CAST, POSES } from './cast.js';
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), VIEW = Q.get('view') || 'lineup', CHAR = Q.get('char') || 'grok';
const cv = document.getElementById('out'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
const ORDER = ['gpt', 'grok', 'cl', 'gem', 'ds', 'al', 'dv'];
const HEIGHT = { gpt: 1.0, grok: .97, cl: .93, gem: .89, ds: 1.02, al: .91, dv: 1.03 };

function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1220'); g.addColorStop(.62, '#1a2236'); g.addColorStop(.63, '#2a2f3c'); g.addColorStop(1, '#14161c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // wall panels
  ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += W / 14) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H * .62); ctx.stroke(); }
}
function spotlight(x, floorY, wTop, wBot, col = 'rgba(255,240,215,', a = .13) {
  const g = ctx.createLinearGradient(0, 0, 0, floorY); g.addColorStop(0, col + '0)'); g.addColorStop(.25, col + a * .6 + ')'); g.addColorStop(1, col + a + ')');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - wTop, 0); ctx.lineTo(x + wTop, 0); ctx.lineTo(x + wBot, floorY); ctx.lineTo(x - wBot, floorY); ctx.closePath(); ctx.fill();
  const r = ctx.createRadialGradient(x, floorY, 5, x, floorY, wBot * 1.1); r.addColorStop(0, col + '.32)'); r.addColorStop(1, col + '0)');
  ctx.save(); ctx.translate(x, floorY); ctx.scale(1, .22); ctx.translate(-x, -floorY); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(x, floorY, wBot * 1.1, 0, 7); ctx.fill(); ctx.restore();
}
function glowBehind(x, y, r, col) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function hero(id, x, floorY, S, pose) {
  const s = CAST[id]; ctx.save(); ctx.translate(x, floorY); ctx.scale(S, S);
  drawHero(ctx, s, pose || POSES[id], { S: S / 6 * 6 / 1 * (1 / 1), rim: s.glow }); ctx.restore();
}
function label(id, x, y, size = 30) {
  const s = CAST[id]; ctx.textAlign = 'center'; ctx.font = `800 ${size}px "DejaVu Sans", sans-serif`; ctx.fillStyle = '#ffffff'; ctx.fillText(s.name, x, y);
  ctx.font = `600 ${size * .62}px "DejaVu Sans", sans-serif`; ctx.fillStyle = s.glow; ctx.fillText(`${s.ai} · ${s.role}`.toUpperCase(), x, y + size * .95);
}

function render() {
  backdrop();
  if (VIEW === 'lineup') {
    const floorY = H * .8, step = W / 7.4;
    ORDER.forEach((id, i) => { const x = W / 2 + (i - 3) * step; spotlight(x, floorY, 40, 150); glowBehind(x, floorY - 330, 260, CAST[id].glow); });
    ORDER.forEach((id, i) => { const x = W / 2 + (i - 3) * step, S = 6.35 * HEIGHT[id]; hero(id, x, floorY, S); });
    ORDER.forEach((id, i) => label(id, W / 2 + (i - 3) * step, floorY + 78, 25));
    ctx.textAlign = 'left'; ctx.font = '800 40px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('ПРОТОКОЛ: АРГУС', 56, 78);
    ctx.font = '600 24px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#9aa6c0'; ctx.fillText('Люди-партнёры · нейросвязь с оболочкой', 58, 116);
  } else if (VIEW === 'portrait') {
    const s = CAST[CHAR]; spotlight(W * .5, H * 1.6, 200, 900); glowBehind(W * .5, H * .45, 700, s.glow);
    hero(CHAR, W * .5, H * 2.3, 21);
    labelBand(); label(CHAR, W * .5, H - 70, 40);
  } else if (VIEW === 'hands') {
    const s = CAST[CHAR], modes = ['relaxed', 'open', 'fist', 'point', 'thumb', 'peace', 'grip'], angs = [0, 90, 180];
    modes.forEach((m, i) => angs.forEach((a, j) => { const x = W * (i + .5) / modes.length, y = H * (.2 + j * .3); ctx.save(); ctx.translate(x, y); ctx.scale(14, 14);
      for (const side of ['R']) { const J = { sxR: -1, haR: a, wrR: { x: 0, y: -3 } }; drawHand(ctx, s, J, 'R', m, null, { S: 14, rim: s.glow, arm: {}, skin: s.skin, glove: '#26262c', fingerless: true }); }
      ctx.restore(); if (j === 0) { ctx.textAlign = 'center'; ctx.font = '700 24px "DejaVu Sans"'; ctx.fillStyle = '#c8d0e0'; ctx.fillText(m, x, 40); } }));
  } else if (VIEW === 'poses') {
    const s = CAST[CHAR], floorY = H * .82, P = POSES[CHAR];
    const poses = [
      P,
      { torso: -3, turn: -.3, armR: { u: 75, f: 90, h: 92, hand: 'point' }, armL: { u: 20, f: -60, h: -70, hand: 'fist' }, legR: { t: 18, s: 8 }, legL: { t: 2, s: 0 } },
      { torso: -6, turn: .2, shift: 0, armR: { u: 150, f: 200, h: 205, hand: 'fist', fk: .85 }, armL: { u: 40, f: -30, h: -30, hand: 'fist' }, legR: { t: 20, s: 4 }, legL: { t: 8, s: 2 } },
      { torso: 4, turn: .35, headTilt: 6, armR: { u: 35, f: -95, h: -100, hand: 'thumb', fk: .85 }, armL: { u: 60, f: 30, h: 25, hand: 'open' }, legR: { t: 3, s: 2 }, legL: { t: 14, s: 4 } },
      { torso: -10, turn: -.1, armR: { u: -40, f: -110, h: -115, hand: 'fist' }, armL: { u: 70, f: 140, h: 140, hand: 'fist' }, legR: { t: -30, s: 15, sk: 1 }, legL: { t: 40, s: -20 }, air: false },
    ];
    const names = ['стойка', 'указывает', 'кулак вверх', 'класс!', 'бег'];
    poses.forEach((p, i) => { const x = W * (i + .5) / poses.length; spotlight(x, floorY, 30, 150); glowBehind(x, floorY - 300, 220, s.glow); hero(CHAR, x, floorY, 6.2, p);
      ctx.textAlign = 'center'; ctx.font = '700 26px "DejaVu Sans", sans-serif'; ctx.fillStyle = '#c8d0e0'; ctx.fillText(names[i], x, floorY + 70); });
    label(CHAR, W / 2, 70, 38);
  }
}
function grain() { const im = ctx.getImageData(0, 0, W, H), d = im.data; let sd = 9; for (let i = 0; i < d.length; i += 4) { sd = (sd * 16807) % 2147483647; const n = (sd / 2147483647 - .5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; } ctx.putImageData(im, 0, 0); }
function labelBand() { const g = ctx.createLinearGradient(0, H - 190, 0, H); g.addColorStop(0, 'rgba(8,10,18,0)'); g.addColorStop(.6, 'rgba(8,10,18,.85)'); g.addColorStop(1, 'rgba(8,10,18,.95)'); ctx.fillStyle = g; ctx.fillRect(0, H - 190, W, 190); }
const t0 = performance.now(); render(); grain(); const ms = performance.now() - t0;
window.RENDER = () => ms; window.READY = true;
