function drawSky(c, top, mid, bot, midAt = .55) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(midAt, mid); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
const RAYBUF = (() => { const cc = mkCanvas(W / 6, H / 6); return { c: cc, g: cc.getContext('2d') }; })();
function drawRays(c, sx, sy, k, col, t, n = 9, len = 2600) {
  if (k <= 0) return;
  const g = RAYBUF.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0);
  raysInto(g, sx, sy, k * .55, col, t, n, len);
  c.save(); c.globalCompositeOperation = 'screen'; c.imageSmoothingQuality = 'high'; c.drawImage(RAYBUF.c, 0, 0, W, H); c.restore();
}
function raysInto(c, sx, sy, k, col, t, n, len) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = 1.9 + i * .16 + n1(t * .2 + i * 3) * .05, w = .035 + .03 * h2(i, 3);
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, len);
    g.addColorStop(0, rgba(col, .32 * k)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(sx, sy);
    c.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len); c.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len); c.fill();
  }
  const g2 = c.createRadialGradient(sx, sy, 0, sx, sy, 700);
  g2.addColorStop(0, rgba(col, .55 * k)); g2.addColorStop(1, rgba(col, 0));
  c.fillStyle = g2; c.fillRect(0, 0, W, H);
  c.restore();
}
function vignette(c, k = .55, col = '#000000') {
  const g = c.createRadialGradient(W / 2, H * .48, H * .25, W / 2, H * .5, H * .78);
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, k));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function grain(c, t, k = .07) {
  const f = TEX.grain[Math.floor(t * 24) % TEX.grain.length];
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = k;
  const ox = Math.floor(h2(Math.floor(t * 24), 1) * 384), oy = Math.floor(h2(Math.floor(t * 24), 2) * 384);
  c.translate(-ox, -oy); c.fillStyle = c.createPattern(f, 'repeat'); c.fillRect(0, 0, W + 384, H + 384);
  c.restore();
}
