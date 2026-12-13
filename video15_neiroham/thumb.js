// 3:4 cover (top 1080×1440 of the canvas): Нейрохам in glasses with knife and sausage over the ep1 cliff
'use strict';
function chipT(c, txt, x, y, size, bg, fg) { c.font = `900 ${size}px Montserrat`; const w = c.measureText(txt).width + size * 1.2, h = size * 1.6; c.fillStyle = bg; c.beginPath(); rrect(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 3); }
function big(c, s, x, y, size, fill, glow, max = 1000) {
  c.save(); c.font = `900 ${size}px Unbounded`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width; if (w > max) { c.translate(x, y); c.scale(max / w, max / w); c.translate(-x, -y); }
  c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = 'rgba(0,0,0,.9)'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30; c.strokeText(s, x, y); c.shadowColor = glow; c.shadowBlur = 40; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
}
function renderAt(t) {
  const c = document.getElementById('c').getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.filter = 'brightness(.62) saturate(1.1) blur(2px)'; c.drawImage(BG, -120, -260, 1350, 2400); c.filter = 'none';
  const g = c.createLinearGradient(0, 0, 0, 1440); g.addColorStop(0, 'rgba(5,8,20,.85)'); g.addColorStop(.35, 'rgba(5,8,20,.1)'); g.addColorStop(.8, 'rgba(5,8,20,.15)'); g.addColorStop(1, 'rgba(5,8,20,.9)'); c.fillStyle = g; c.fillRect(0, 0, W, 1440);
  const gl = c.createRadialGradient(700, 900, 50, 700, 900, 600); gl.addColorStop(0, 'rgba(61,139,255,.45)'); gl.addColorStop(1, 'rgba(61,139,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, 1440);
  const st = { expr: 'smug', glasses: 1, armL: [1.7, .4], armR: [2.2, -.5], tilt: -.08, mouth: 0 };
  st.hold = (c, hL, hR) => {
    c.save(); c.translate(hR.x, hR.y); c.rotate(-.5); c.fillStyle = '#1a1d24'; c.beginPath(); rrect(c, -14, -10, 28, 70, 10); c.fill(); const bl = c.createLinearGradient(0, -130, 12, 0); bl.addColorStop(0, '#fff'); bl.addColorStop(1, '#9aa6bd'); c.fillStyle = bl; c.beginPath(); c.moveTo(-10, -8); c.lineTo(-6, -130); c.lineTo(12, -20); c.closePath(); c.fill(); c.restore();
    c.save(); c.translate(hL.x, hL.y); c.rotate(-.35); c.fillStyle = '#b8453a'; c.beginPath(); capsule(c, -100, 0, 38, 100, 0, 38); c.fill(); c.fillStyle = 'rgba(255,220,200,.35)'; c.beginPath(); capsule(c, -80, -16, 9, 80, -16, 9); c.fill(); c.fillStyle = '#f3d6c8'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(-70 + i * 15, 8 + (i % 2) * 9, 4.5, 0, TAU); c.fill(); } c.restore();
  };
  drawNH(c, 600, 1590, 1.22, st, 0);
  // chat bubble
  c.save(); c.translate(40, 1170); c.rotate(-.04); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26; c.fillStyle = '#fff'; c.beginPath(); rrect(c, 0, 0, 500, 150, 34); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#3d8bff'; c.font = '800 30px Montserrat'; c.textAlign = 'left'; c.fillText('Нейрохам', 30, 46); c.fillStyle = '#11141b'; c.font = '800 44px Montserrat'; c.fillText('Режем… колбасу.', 30, 110); c.restore();
  chipT(c, 'ВЫ ПРОСИЛИ — МЫ ДОБАВИЛИ', 540, 90, 40, '#e3262b', '#fff');
  big(c, 'НЕЙРОХАМ', 540, 250, 150, '#ffffff', 'rgba(61,139,255,1)');
  big(c, 'РАЗНЁС СЕРИЮ', 540, 420, 100, '#ffd23d', 'rgba(255,180,20,1)', 980);
  chipT(c, 'РАЗБОР №1', 900, 1383, 32, '#e3262b', '#fff');
}
window.READY = (async () => {
  await Promise.all([['Montserrat', 900], ['Montserrat', 800], ['Unbounded', 900]].map(([f, w]) => document.fonts.load(`${w} 64px ${f}`, 'АБВабвABC0')));
  await loadImages(); window.BG = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'media/ep1/0270.jpg'; }); window.renderAt = renderAt; return true;
})();
