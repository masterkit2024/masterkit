'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = { tmp: mkCanvas(W, H), b2: mkCanvas(W, H) }; for (const k in BUF) BUF[k].g = BUF[k].getContext('2d');
function glowDot(c, x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
function renderAt(t) {
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = '#1a1416'; ctx.fillRect(0,0,W,H);
  const ids = ['gpt','grok','cl','gem','ds','al','dv','friend'];
  const modes = ['aim','port','pistol','low','low','low','aim','none'];
  ids.forEach((id,i) => { const row = i<4?0:1, col = i%4; 
    drawHero(ctx, { id, x: 150 + col*260, y: 820 + row*800, s: 1.25, dir: (i%2?-1:1) * (Q.has('d0')? .2:1), pose: poseTrack(t, [[0, POSE.brace]], 1, i), wp: { mode: modes[i], glow: 1 }, glow: 1, light: [.6,-.8], warm: .6, eye: id==='friend'? (Q.has('eye')?1:0):0 }, t);
  });
}
const Q = new URLSearchParams(location.search);
window.READY = (async () => { await Promise.all([['Montserrat',900]].map(([f,w])=>document.fonts.load(`${w} 64px ${f}`))); await loadImages(); buildTextures(); window.renderAt = renderAt; return true; })();
