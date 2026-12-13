'use strict';
// ============ «Всё начинается с одной капли» — motion ролик 9:16 ============
const W = 1080, H = 1920, FPS = 60;
const C1 = 1.2, C1END = 30.38, C2 = 30.9, END = 57.0;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ---------- utils ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  lin: x => x,
  out2: x => 1 - (1 - x) * (1 - x),
  out3: x => 1 - (1 - x) ** 3,
  out5: x => 1 - (1 - x) ** 5,
  in2: x => x * x,
  in3: x => x * x * x,
  io2: x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2,
  io3: x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2,
  outExpo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x),
  inExpo: x => x <= 0 ? 0 : 2 ** (10 * x - 10),
  back: x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; },
  backS: x => { const c1 = 1.2, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; },
  elastic: x => x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI / 3)) + 1,
};
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAU = Math.PI * 2, DEG = Math.PI / 180;

// piecewise keys [[t, value, ease]] ; value number
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      return lerp(v0, v1, (e || E.io3)(P(t, t0, t1)));
    }
  }
  return keys[keys.length - 1][1];
}
// Hermite spline with continuous velocity, keys: [t, ...values]
function spline(t, keys) {
  const n = keys.length, dim = keys[0].length - 1;
  if (t <= keys[0][0]) return keys[0].slice(1);
  if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (keys[i + 1][0] < t) i++;
  const k0 = keys[i], k1 = keys[i + 1], h = k1[0] - k0[0], u = (t - k0[0]) / h;
  const tan = (j, d) => {
    const a = keys[Math.max(0, j - 1)], b = keys[Math.min(n - 1, j + 1)];
    if (j === 0 || j === n - 1) return 0;
    return (b[d] - a[d]) / (b[0] - a[0]) * 0.85;
  };
  const h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
  const out = [];
  for (let d = 1; d <= dim; d++) out.push(h00 * k0[d] + h10 * h * tan(i, d) + h01 * k1[d] + h11 * h * tan(i + 1, d));
  return out;
}
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
function mixHex(a, b, t) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const r = Math.round(lerp(A >> 16 & 255, B >> 16 & 255, t)), g = Math.round(lerp(A >> 8 & 255, B >> 8 & 255, t)), bb = Math.round(lerp(A & 255, B & 255, t));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bb).toString(16).slice(1);
}
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

const COL = { navy: '#061a33', navy2: '#030b18', ocean: '#0a4fd6', aqua: '#3fd0ff', ice: '#eef4f9', yellow: '#ffd23f', coral: '#ff5a4e', teal: '#0e7c66', white: '#ffffff', ink: '#0b1f3a' };

// ---------- camera ----------
const CAMKEYS = [
  [0, 0, -820, 1.9, -2],
  [1.25, 0, -90, 1.18, -0.5],
  [2.6, -10, 0, 1.06, 0],
  [4.4, 15, -10, 1.1, 0.8],
  [6.3, 0, -150, 1.2, 0],
  [6.9, 0, -230, 1.42, 0],
  [7.7, 0, -50, 1.08, -1.5],
  [10.5, 30, -20, 1.0, 1],
  [13, -20, -40, 1.04, -0.5],
  [15.4, 0, 0, 1.1, 0],
  [16.3, 30, 0, 1.0, 1],
  [18.3, -40, -60, 1.05, 0],
  [20.6, -30, 60, 1.08, -1],
  [23.5, -40, 60, 1.04, 0.5],
  [25.2, 0, -20, 1.03, 0],
  [27.0, 0, 60, 1.1, 0],
  [29.8, 0, 20, 1.16, -1],
  [30.4, 0, 0, 1.0, 0],
  [33, 20, 10, 1.05, 1],
  [35.3, -20, 0, 1.02, -0.5],
  [39, 20, 20, 1.06, 0.8],
  [43.3, 0, 0, 1.02, 0],
  [46.8, 10, -30, 1.08, -1],
  [50.0, 0, 0, 1.12, 0],
  [52.4, 0, -50, 1.16, 0],
  [57, 0, 0, 1.03, 0],
];
const SHAKES = [[2.68, 10], [3.40, 14], [6.76, 12], [22.52, 9], [26.0, 16], [28.96, 10], [30.4, 18], [35.05, 12], [47.32, 12], [47.88, 10], [52.38, 8]];
let CAM = { x: 0, y: 0, z: 1, r: 0 };
function computeCam(t) {
  const [x, y, z, r] = spline(t, CAMKEYS);
  let ex = 0, ey = 0, er = 0;
  // handheld drift
  ex += 6 * Math.sin(t * 0.7) + 4 * Math.sin(t * 1.31 + 2);
  ey += 5 * Math.sin(t * 0.93 + 1) + 3 * Math.sin(t * 1.7);
  er += 0.25 * Math.sin(t * 0.5 + .3);
  // whip up into the title
  if (t < 30.4) ey += -2300 * E.in3(P(t, 29.85, 30.4));
  else ey += 900 * (1 - E.out3(P(t, 30.4, 30.8)));
  for (const [ts, a] of SHAKES) {
    const d = t - ts; if (d < 0 || d > .45) continue;
    const k = Math.exp(-d * 10) * a;
    ex += k * Math.sin(d * 70); ey += k * Math.cos(d * 55); er += k * 0.04 * Math.sin(d * 60);
  }
  CAM = { x: x + ex, y: y + ey, z, r: r + er };
}
function layer(d, fn) {
  const s = Math.pow(CAM.z, 1 / d);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(CAM.r * DEG / d); ctx.scale(s, s);
  ctx.translate(-W / 2 - CAM.x / d, -H / 2 - CAM.y / d);
  fn();
  ctx.restore();
}

// ---------- text ----------
const F = {
  unb: s => `900 ${s}px Unb`, unb8: s => `800 ${s}px Unb`, unb5: s => `500 ${s}px Unb`,
  man: s => `800 ${s}px Man`, man7: s => `700 ${s}px Man`, man5: s => `500 ${s}px Man`,
  play: s => `italic 700 ${s}px Play`,
};
function fit(str, fontFn, maxW, maxS, ls = 0) {
  ctx.save(); ctx.font = fontFn(100);
  const w = ctx.measureText(str).width + ls * 100 * (str.length - 1);
  ctx.restore();
  return Math.min(maxS, 100 * maxW / w);
}
function glyphs(str, fontFn, size, ls = 0) {
  ctx.save(); ctx.font = fontFn(size);
  const out = []; let x = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]; const w = ctx.measureText(ch).width;
    out.push({ ch, x, w }); x += w + ls * size;
  }
  ctx.restore();
  return { g: out, w: x - ls * size };
}
// animated word. opt: {font,size,fill,stroke,ls,align,t0,dur,stagger,dy,dx,s0,blur,rot,ease,alpha,out:[t0,dur,dy], shadow}
function word(t, str, x, y, o) {
  const size = o.size, ls = o.ls || 0;
  const { g, w } = glyphs(str, o.font, size, ls);
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  const n = g.length;
  ctx.save(); ctx.font = o.font(size); ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < n; i++) {
    const st = (o.t0 || 0) + i * (o.stagger ?? 0.03) * (o.rev ? -1 : 1) + (o.rev ? (n - 1) * (o.stagger ?? .03) : 0);
    const p = (o.ease || E.out3)(P(t, st, st + (o.dur ?? .5)));
    let a = clamp(P(t, st, st + (o.dur ?? .5) * .45)) * (o.alpha ?? 1);
    let dy = (1 - p) * (o.dy ?? 60), dx = (1 - p) * (o.dx ?? 0), sc = lerp(o.s0 ?? 1, 1, p), bl = (1 - p) * (o.blur ?? 0), rr = (1 - p) * (o.rot ?? 0);
    if (o.out) {
      const [ot, od, ody] = o.out; const ost = ot + i * 0.02;
      const q = E.in3(P(t, ost, ost + od)); a *= 1 - q; dy += q * (ody ?? -60); bl += q * 10;
    }
    if (o.wobble) dy += Math.sin(t * 3 + i * .8) * o.wobble;
    if (a <= 0.003) continue;
    const ch = g[i];
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x0 + ch.x + ch.w / 2 + dx, y + dy);
    ctx.rotate(rr * DEG); ctx.scale(sc, sc);
    if (bl > .3) ctx.filter = `blur(${bl.toFixed(1)}px)`;
    if (o.shadow) { ctx.shadowColor = o.shadow[0]; ctx.shadowBlur = o.shadow[1]; ctx.shadowOffsetY = o.shadow[2] || 0; }
    ctx.fillStyle = typeof o.fill === 'function' ? o.fill(ctx, -ch.w / 2, size) : (o.fill || '#fff');
    ctx.textAlign = 'center';
    ctx.fillText(ch.ch, 0, 0);
    if (o.stroke) { ctx.shadowColor = 'transparent'; ctx.lineWidth = o.stroke[1]; ctx.strokeStyle = o.stroke[0]; ctx.strokeText(ch.ch, 0, 0); }
    ctx.restore();
  }
  ctx.restore();
  return { x0, w };
}
// text filled with rising water (wave). level 0..1
const tcv = mk(W + 400, 700), tctx = tcv.getContext('2d');
function liquidText(t, str, x, y, size, level, o = {}) {
  const font = o.font || F.unb;
  tctx.clearRect(0, 0, tcv.width, tcv.height);
  tctx.font = font(size); tctx.textAlign = 'center'; tctx.textBaseline = 'alphabetic';
  const ox = tcv.width / 2, oy = 520;
  tctx.globalCompositeOperation = 'source-over';
  tctx.fillStyle = '#fff';
  tctx.fillText(str, ox, oy);
  tctx.globalCompositeOperation = 'source-in';
  const capH = size * 0.74;
  const top = oy - capH - 30, bot = oy + 20;
  const ly = lerp(bot, top, level);
  const g = tctx.createLinearGradient(0, ly - 20, 0, bot);
  g.addColorStop(0, o.c1 || '#9ff0ff'); g.addColorStop(.25, o.c2 || COL.aqua); g.addColorStop(1, o.c3 || '#0a63e8');
  tctx.fillStyle = g;
  tctx.beginPath(); tctx.moveTo(0, tcv.height);
  for (let xx = 0; xx <= tcv.width; xx += 12) {
    tctx.lineTo(xx, ly + Math.sin(xx / 70 + t * 5) * 9 * (1 - level * .6) + Math.sin(xx / 31 - t * 7) * 4);
  }
  tctx.lineTo(tcv.width, tcv.height); tctx.closePath(); tctx.fill();
  tctx.globalCompositeOperation = 'source-atop';
  // foam line
  tctx.strokeStyle = 'rgba(255,255,255,.85)'; tctx.lineWidth = 4; tctx.beginPath();
  for (let xx = 0; xx <= tcv.width; xx += 12) {
    const yy = ly + Math.sin(xx / 70 + t * 5) * 9 * (1 - level * .6) + Math.sin(xx / 31 - t * 7) * 4;
    xx ? tctx.lineTo(xx, yy) : tctx.moveTo(xx, yy);
  }
  tctx.stroke();
  // highlight sheen
  const sh = tctx.createLinearGradient(0, top, 0, bot);
  sh.addColorStop(0, 'rgba(255,255,255,.25)'); sh.addColorStop(.5, 'rgba(255,255,255,0)');
  tctx.globalCompositeOperation = 'source-atop';
  tctx.fillStyle = sh; tctx.fillRect(0, 0, tcv.width, tcv.height);
  tctx.globalCompositeOperation = 'destination-over';
  tctx.fillStyle = o.empty || 'rgba(255,255,255,0.2)';
  tctx.fillText(str, ox, oy);
  tctx.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 40; }
  ctx.drawImage(tcv, x - ox, y - oy);
  ctx.shadowColor = 'transparent';
  ctx.font = font(size); ctx.textAlign = 'center';
  ctx.restore();
}

// ---------- shapes ----------
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function dropPath(c, x, y, r, st = 1) {
  c.beginPath();
  c.moveTo(x, y - r * 2.15 * st);
  c.bezierCurveTo(x + r * .3, y - r * 1.35 * st, x + r, y - r * .75, x + r, y);
  c.arc(x, y, r, 0, Math.PI);
  c.bezierCurveTo(x - r, y - r * .75, x - r * .3, y - r * 1.35 * st, x, y - r * 2.15 * st);
  c.closePath();
}
function drawDrop(x, y, r, o = {}) {
  if (r < .5) return;
  const st = o.st ?? 1;
  ctx.save(); ctx.globalAlpha = o.a ?? 1;
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = r * 1.5; }
  dropPath(ctx, x, y, r, st);
  const g = ctx.createRadialGradient(x - r * .35, y - r * .5, r * .1, x, y - r * .3, r * 1.9);
  g.addColorStop(0, o.c0 || '#d8fbff'); g.addColorStop(.35, o.c1 || '#53d6ff'); g.addColorStop(1, o.c2 || '#0b55d8');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(1, r * .06); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
  // specular
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath(); ctx.ellipse(x - r * .38, y - r * .35, r * .18, r * .32, -0.5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.ellipse(x + r * .4, y + r * .45, r * .12, r * .08, 0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function splash(t, t0, x, y, seed, o = {}) {
  const d = t - t0; if (d < 0 || d > 1.2) return;
  const n = o.n || 14, sp = o.speed || 1, col = o.col || '#8be9ff';
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (hash(seed + i) - .5) * (o.spread || 2.4);
    const v = (260 + hash(seed + i * 7) * 520) * sp;
    const px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + .5 * 2600 * d * d;
    const r = (3 + hash(seed + i * 3) * 6) * (o.size || 1) * clamp(1 - d / .75);
    if (r <= .3) continue;
    ctx.globalAlpha = clamp(1 - d / .75);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  }
  // ripples
  for (let k = 0; k < (o.rings || 2); k++) {
    const dd = d - k * .12; if (dd <= 0) continue;
    const rx = 20 + dd * (o.ring || 420), al = clamp(1 - dd / 1.0) * .8;
    if (al <= 0) continue;
    ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 4 * (1 - dd / 1.1) + 1;
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * (o.flat ?? .22), 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function tube(path, w, base, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const layers = [[w, '#3d4a57'], [w * .86, '#7f91a2'], [w * .66, '#b9c8d4'], [w * .42, '#e6eef4'], [w * .16, '#ffffff']];
  layers.forEach(([lw, c], i) => { ctx.save(); if (i >= 3) ctx.translate(-w * .08, -w * .12); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(path); ctx.restore(); });
  ctx.restore();
}
// faucet: outlet at (0,0) local, scaled s
function drawTap(x, y, s, handle = 0, alpha = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = alpha;
  // wall plate
  const pg = ctx.createLinearGradient(-430, 0, -380, 0); pg.addColorStop(0, '#5b6b7a'); pg.addColorStop(.5, '#e9f1f6'); pg.addColorStop(1, '#6f8090');
  ctx.fillStyle = pg; rr(ctx, -440, -200, 56, 160, 18); ctx.fill();
  const p = new Path2D(); p.moveTo(-400, -120); p.lineTo(-70, -120); p.quadraticCurveTo(0, -120, 0, -55); p.lineTo(0, -16);
  // soft shadow
  ctx.save(); ctx.globalAlpha = .25 * alpha; ctx.filter = 'blur(14px)'; ctx.translate(10, 26); ctx.lineWidth = 60; ctx.strokeStyle = '#000'; ctx.stroke(p); ctx.restore();
  tube(p, 62, 0, 1);
  // outlet ring
  const og = ctx.createLinearGradient(-38, 0, 38, 0); og.addColorStop(0, '#46525e'); og.addColorStop(.4, '#f3f8fb'); og.addColorStop(1, '#4b5865');
  ctx.fillStyle = og; rr(ctx, -40, -26, 80, 28, 8); ctx.fill();
  ctx.fillStyle = '#1b2733'; ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, TAU); ctx.fill();
  // handle stem
  const sg = ctx.createLinearGradient(-230, 0, -170, 0); sg.addColorStop(0, '#4d5a67'); sg.addColorStop(.45, '#f4f8fb'); sg.addColorStop(1, '#55636f');
  ctx.fillStyle = sg; rr(ctx, -226, -205, 52, 70, 10); ctx.fill();
  // cross handle (rotating about vertical axis)
  const hx = -200, hy = -215;
  const bars = [handle, handle + Math.PI / 2];
  bars.map(a => ({ a, depth: Math.sin(a) })).sort((u, v) => u.depth - v.depth).forEach(({ a }) => {
    const L = 95 * Math.cos(a);
    const bg = ctx.createLinearGradient(0, hy - 14, 0, hy + 14); bg.addColorStop(0, '#f6fbff'); bg.addColorStop(.5, '#9fb1c1'); bg.addColorStop(1, '#4a5865');
    ctx.fillStyle = bg; rr(ctx, hx - Math.abs(L), hy - 13, Math.abs(L) * 2, 26, 13); ctx.fill();
    // knobs
    [-1, 1].forEach(sgn => {
      const kx = hx + L * sgn; const kg = ctx.createRadialGradient(kx - 6, hy - 6, 2, kx, hy, 22);
      kg.addColorStop(0, '#ffffff'); kg.addColorStop(.6, '#a9bccb'); kg.addColorStop(1, '#4f5d6b');
      ctx.fillStyle = kg; ctx.beginPath(); ctx.ellipse(kx, hy, 21 * (.55 + .45 * Math.abs(Math.sin(a + Math.PI / 2))), 21, 0, 0, TAU); ctx.fill();
    });
  });
  const cg = ctx.createRadialGradient(hx - 8, hy - 10, 2, hx, hy, 30); cg.addColorStop(0, '#fff'); cg.addColorStop(.5, '#b7c7d4'); cg.addColorStop(1, '#55636f');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(hx, hy, 30, 22, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2f8cff'; ctx.beginPath(); ctx.ellipse(hx, hy - 2, 12, 8, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function stream(x, y, len, w, t, alpha = 1) {
  if (w <= .3 || len <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, 'rgba(40,150,255,.55)'); g.addColorStop(.35, 'rgba(200,245,255,.95)'); g.addColorStop(.6, 'rgba(90,200,255,.85)'); g.addColorStop(1, 'rgba(20,110,230,.6)');
  ctx.fillStyle = g; ctx.beginPath();
  const N = 24;
  for (let i = 0; i <= N; i++) { const yy = y + len * i / N, ww = w * (1 - .25 * i / N) + Math.sin(i * 1.3 + t * 30) * w * .12; ctx.lineTo(x + ww, yy); }
  for (let i = N; i >= 0; i--) { const yy = y + len * i / N, ww = w * (1 - .25 * i / N) + Math.sin(i * 1.7 - t * 26) * w * .12; ctx.lineTo(x - ww, yy); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function bubbles(t, x, y, w, h, n, seed, o = {}) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = 120 + hash(seed + i) * 260, r = (3 + hash(seed + i * 5) * 12) * (o.size || 1);
    const yy = y + h - ((hash(seed + i * 3) * h + t * sp) % h);
    const xx = x + hash(seed + i * 9) * w + Math.sin(t * 3 + i) * 10;
    ctx.globalAlpha = (o.a ?? .6) * clamp((yy - y) / 120) * clamp((y + h - yy) / 80);
    ctx.strokeStyle = 'rgba(220,250,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(xx - r * .35, yy - r * .35, r * .25, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function caustics(t, alpha, col = '#bff4ff') {
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = col; ctx.lineWidth = 3;
  for (let k = 0; k < 14; k++) {
    ctx.beginPath();
    for (let x = -100; x <= W + 100; x += 24) {
      const y = k * 150 - 100 + Math.sin(x / 140 + t * 1.3 + k) * 40 + Math.sin(x / 57 - t * 2.1 + k * 2) * 16;
      x === -100 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.globalAlpha = alpha * (.4 + .6 * (.5 + .5 * Math.sin(t * 1.7 + k)));
    ctx.stroke();
  }
  ctx.restore();
}
function waterBody(t, level, alpha, o = {}) {
  // full width water from y=level to bottom, in front layer
  if (level > H + 200) return;
  ctx.save();
  const surf = x => level + Math.sin(x / 110 + t * 4) * (o.amp ?? 16) + Math.sin(x / 47 - t * 6.3) * (o.amp ?? 16) * .4;
  ctx.beginPath(); ctx.moveTo(-300, H + 400);
  for (let x = -300; x <= W + 300; x += 15) ctx.lineTo(x, surf(x));
  ctx.lineTo(W + 300, H + 400); ctx.closePath();
  const g = ctx.createLinearGradient(0, level - 40, 0, level + 900);
  g.addColorStop(0, rgba('#4fd8ff', alpha * .75)); g.addColorStop(.2, rgba('#1f8fff', alpha * .7)); g.addColorStop(1, rgba('#0a2f8a', alpha * .9));
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  caustics(t, .12 * alpha);
  bubbles(t, 0, level, W, Math.max(0, H - level + 200), 26, 900, { a: .5 * alpha });
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = rgba('#ffffff', .85 * alpha); ctx.lineWidth = 5; ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 15) x === -300 ? ctx.moveTo(x, surf(x)) : ctx.lineTo(x, surf(x));
  ctx.stroke();
  ctx.restore();
}
function glass(x, y, w, h, r, o = {}) {
  ctx.save();
  ctx.globalAlpha = o.a ?? 1;
  ctx.shadowColor = 'rgba(0,10,40,.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
  rr(ctx, x, y, w, h, r); ctx.fillStyle = o.fill || 'rgba(255,255,255,.14)'; ctx.fill();
  ctx.shadowColor = 'transparent';
  if (o.blur !== false && SNAP.ready) {
    ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
    const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = (o.a ?? 1) * .9; ctx.filter = 'blur(26px) saturate(1.3)'; ctx.drawImage(SNAP.c, 0, 0);
    ctx.setTransform(m); ctx.filter = 'none';
    rr(ctx, x, y, w, h, r); ctx.fillStyle = o.fill || 'rgba(255,255,255,.14)'; ctx.globalAlpha = o.a ?? 1; ctx.fill();
    ctx.restore();
  }
  const g = ctx.createLinearGradient(x, y, x + w * .6, y + h);
  g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.4, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(255,255,255,.12)');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = o.stroke || 'rgba(255,255,255,.55)'; ctx.stroke();
  ctx.restore();
}
const SNAP = { c: mk(W, H), ready: false };
function snapshot() { const s = SNAP.c.getContext('2d'); s.clearRect(0, 0, W, H); s.drawImage(cv, 0, 0); SNAP.ready = true; }

function check(x, y, s, p, col = COL.yellow) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.globalAlpha = clamp(p * 3);
  ctx.beginPath(); ctx.arc(0, 0, 34 * E.back(clamp(p * 2)), 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = 70, q = E.out3(clamp(p * 1.6 - .5));
  ctx.setLineDash([L * q, 200]); ctx.beginPath(); ctx.moveTo(-15, 1); ctx.lineTo(-4, 13); ctx.lineTo(17, -12); ctx.stroke();
  ctx.restore();
}
function cross(x, y, s, rot, col = COL.yellow, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = col; rr(ctx, -40, -11, 80, 22, 11); ctx.fill(); rr(ctx, -11, -40, 22, 80, 11); ctx.fill();
  ctx.restore();
}
function pill(x, y, text, o = {}) {
  ctx.save(); ctx.font = (o.font || F.man)(o.size || 34);
  const tw = ctx.measureText(text).width, ph = (o.size || 34) * 1.9, pw = tw + (o.pad || 50) + (o.icon ? ph * .8 : 0);
  const sx = o.align === 'left' ? x : x - pw / 2;
  ctx.globalAlpha = o.a ?? 1;
  ctx.translate(sx + pw / 2, y); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.translate(-(sx + pw / 2), -y);
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,15,50,.3)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; }
  rr(ctx, sx, y - ph / 2, pw, ph, ph / 2); ctx.fillStyle = o.bg || '#fff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  if (o.border) { ctx.lineWidth = 2.5; ctx.strokeStyle = o.border; ctx.stroke(); }
  ctx.fillStyle = o.color || COL.ink; ctx.textBaseline = 'middle';
  let tx = sx + (o.pad || 50) / 2;
  if (o.icon) { o.icon(sx + ph * .55, y, ph * .3); tx += ph * .8; }
  ctx.fillText(text, tx, y + 2);
  ctx.restore();
  return pw;
}

// ---------- globe ----------
let GLOBE = [];
function initGlobe(data) {
  GLOBE = data.map(([lat, lon, land], i) => ({ lat: lat * DEG, lon: lon * DEG, land, h: hash(i * 1.37) }));
}
function drawGlobe(t, cx, cy, R, rot, o = {}) {
  const tilt = (o.tilt ?? 18) * DEG, a = o.a ?? 1;
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  // atmosphere
  const ag = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.35);
  ag.addColorStop(0, rgba('#3fd0ff', .35)); ag.addColorStop(1, rgba('#3fd0ff', 0));
  ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, TAU); ctx.fill();
  const bg = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
  bg.addColorStop(0, '#0f4fb4'); bg.addColorStop(.7, '#062a6e'); bg.addColorStop(1, '#03163d');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  const sT = Math.sin(tilt), cT = Math.cos(tilt);
  for (let i = 0; i < GLOBE.length; i++) {
    const d = GLOBE[i];
    const l = d.lon + rot, cl = Math.cos(d.lat);
    const X = cl * Math.sin(l), Y0 = Math.sin(d.lat), Z0 = cl * Math.cos(l);
    const Y = Y0 * cT - Z0 * sT, Z = Y0 * sT + Z0 * cT;
    if (Z < -0.05) continue;
    const px = cx + X * R, py = cy - Y * R;
    const sz = (o.dot || 4.2) * (.35 + .65 * Z);
    let col, al;
    if (d.land) {
      const warm = o.warm ? o.warm(d, i) : 0;
      if (warm > 0) { col = mixHex('#e8f4ff', '#ffd23f', warm); al = .75 + .25 * warm; }
      else { col = '#f2f9ff'; al = .9; }
    } else {
      const lit = o.lit ? o.lit(d) : 0;
      col = mixHex('#1c5fd0', '#5fe3ff', lit); al = .35 + .6 * lit;
    }
    ctx.globalAlpha = a * al * clamp(Z * 3 + .15);
    ctx.fillStyle = col;
    ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
    if (d.land && o.warm && o.warm(d, i) > .6 && d.h > .82) {
      ctx.globalAlpha = a * .35 * o.warm(d, i) * Z; ctx.beginPath(); ctx.arc(px, py, sz * 3, 0, TAU); ctx.fill();
    }
  }
  ctx.globalAlpha = a;
  // terminator shading + rim
  const sg = ctx.createRadialGradient(cx - R * .4, cy - R * .45, R * .2, cx, cy, R * 1.05);
  sg.addColorStop(0, 'rgba(255,255,255,.10)'); sg.addColorStop(.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,5,25,.55)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba('#8fe6ff', .5); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.restore();
}

// ---------- boy ----------
let BOYN = { 1: 0, 2: 0 };
const boyCache = new Map();
function boyKey(t) {
  if (t < C2) return [1, clamp(Math.floor((t - C1) * 30 + 1e-6), 0, BOYN[1] - 1)];
  return [2, clamp(Math.floor((t - C2) * 30 + 1e-6), 0, BOYN[2] - 1)];
}
function loadBoy(clip, idx) {
  const k = clip * 100000 + idx;
  if (boyCache.has(k)) return boyCache.get(k);
  const im = new Image(); im.src = `m${clip}/${String(idx).padStart(5, '0')}.webp`;
  const pr = im.decode().then(() => im).catch(() => null);
  boyCache.set(k, pr);
  if (boyCache.size > 90) boyCache.delete(boyCache.keys().next().value);
  return pr;
}
const BOYPOSE = { // [t, val, ease]  on-camera: intro, «посчитаем», «пора действовать», «контролируем», finale
  x: [[0, 540], [17.75, 540], [18.25, 1550, E.in3], [26.6, 1550], [26.62, 540, E.lin], [30.85, 540], [30.9, 720, E.lin], [35.0, 720], [35.42, -520, E.in3], [47.0, -520], [47.05, 540, E.lin]],
  b: [[0, 1945], [15.6, 1945], [15.62, 2900, E.lin], [16.25, 1945, E.out5], [26.7, 1945], [26.72, 2950, E.lin], [27.6, 1945, E.out3], [30.85, 1945], [30.9, 2900, E.lin], [31.3, 1945, E.out5], [53.4, 1945]],
  s: [[0, 1.3], [1.2, 1.32], [1.7, 1.25, E.out3], [6.8, 1.27], [7.35, 1.9, E.in3], [15.6, 1.15, E.lin], [26.7, 1.15], [27.6, 1.18], [30.85, 1.18], [30.9, 1.08, E.lin], [35.4, 1.08], [47.1, 1.5, E.lin], [47.55, 1.12, E.out3], [49.8, 1.2, E.io2], [50.6, 1.1, E.io3], [53.3, 1.1], [54.1, 1.16, E.in2]],
  a: [[0, 0], [1.18, 0], [1.55, 1, E.out3], [6.85, 1], [7.3, 0, E.in2], [15.6, 0], [15.62, 1, E.lin], [18.2, 1], [18.22, 0, E.lin], [26.7, 0], [26.72, 1, E.lin], [30.36, 1], [30.37, 0, E.lin], [30.9, 0], [30.91, 1, E.lin], [35.4, 1], [35.42, 0, E.lin], [47.12, 0], [47.5, 1, E.out3], [53.3, 1], [54.1, 0, E.in2]],
  blur: [[0, 24], [1.18, 24], [1.7, 0, E.out3], [6.85, 0], [7.3, 22, E.in2], [15.6, 0, E.lin], [47.05, 0], [47.1, 22, E.lin], [47.55, 0, E.out3], [53.3, 0], [54.1, 18, E.in2]],
};
function boyPose(t) { const o = {}; for (const k in BOYPOSE) o[k] = kf(t, BOYPOSE[k]); return o; }
const bc = mk(720, 1280), bctx = bc.getContext('2d');
const rimc = mk(720, 1280), rimx = rimc.getContext('2d');
function boyLook(t) {
  // [tint color, tint strength bottom, rim color, rim strength, glow color]
  if (t < 6.9) return ['#04122a', .38, '#6fe0ff', .9, 'rgba(63,208,255,.35)'];
  if (t < 15.8) return ['#041a40', .32, '#6fe0ff', .8, 'rgba(63,208,255,.3)'];
  if (t < 24.4) return ['#9bb3c9', .12, '#ffffff', .25, 'rgba(10,40,90,.25)'];
  if (t < 27.7) return ['#2c6fd8', .22, '#bff4ff', .4, 'rgba(10,40,90,.3)'];
  if (t < 30.4) return ['#0a3a9a', .45, '#7fe8ff', .8, 'rgba(63,208,255,.35)'];
  if (t < 35.2) return ['#053d33', .3, '#b6ffe9', .6, 'rgba(0,30,25,.35)'];
  if (t < 43.5) return ['#08307f', .3, '#bfe6ff', .6, 'rgba(0,20,70,.35)'];
  if (t < 47.3) return ['#041a40', .32, '#6fe0ff', .8, 'rgba(63,208,255,.3)'];
  return ['#04122a', .36, '#6fe0ff', .9, 'rgba(63,208,255,.35)'];
}
function drawBoy(t, img) {
  const p = boyPose(t);
  if (!img || p.a <= 0.002) return;
  const [tc, ts, rc, rs, glow] = boyLook(t);
  bctx.globalCompositeOperation = 'source-over'; bctx.filter = 'none';
  bctx.clearRect(0, 0, 720, 1280);
  bctx.filter = 'contrast(1.06) saturate(1.08)';
  bctx.drawImage(img, 0, 0); bctx.filter = 'none';
  bctx.globalCompositeOperation = 'source-atop';
  const g = bctx.createLinearGradient(0, 0, 0, 1280);
  g.addColorStop(0, rgba(tc, ts * .25)); g.addColorStop(.5, rgba(tc, ts * .45)); g.addColorStop(1, rgba(tc, ts * 1.4));
  bctx.fillStyle = g; bctx.fillRect(0, 0, 720, 1280);
  // rim light: silhouette minus shifted silhouette
  if (rs > 0) {
    rimx.globalCompositeOperation = 'source-over'; rimx.clearRect(0, 0, 720, 1280);
    rimx.drawImage(img, 0, 0);
    rimx.globalCompositeOperation = 'source-in'; rimx.fillStyle = rc; rimx.fillRect(0, 0, 720, 1280);
    rimx.globalCompositeOperation = 'destination-out'; rimx.filter = 'blur(5px)';
    rimx.drawImage(img, 7, 5); rimx.filter = 'none';
    bctx.globalAlpha = rs; bctx.globalCompositeOperation = 'lighter'; bctx.drawImage(rimc, 0, 0); bctx.globalAlpha = 1;
  }
  bctx.globalCompositeOperation = 'source-over';
  layer(1, () => {
    const w = 720 * p.s, h = 1280 * p.s;
    ctx.save(); ctx.globalAlpha = p.a;
    if (p.blur > .3) ctx.filter = `blur(${p.blur.toFixed(1)}px)`;
    ctx.shadowColor = glow; ctx.shadowBlur = 90; ctx.shadowOffsetY = 10;
    ctx.drawImage(bc, p.x - w / 2, p.b - h, w, h);
    ctx.restore();
  });
}

// ---------- background helpers ----------
function fillBg(c1, c2, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, -400, 0, H + 400); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(-800, -1200, W + 1600, H + 2400); ctx.restore();
}
function radial(x, y, r, col, a) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function dust(t, n, seed, col, a, size = 3) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = (hash(seed + i) * (W + 400) - 200 + Math.sin(t * .3 + i) * 30);
    const y = ((hash(seed + i * 2) * (H + 600)) - t * (10 + hash(i) * 25)) % (H + 600);
    const yy = y < -300 ? y + H + 600 : y;
    ctx.globalAlpha = a * (.3 + .7 * hash(seed + i * 4)) * (.6 + .4 * Math.sin(t * 2 + i));
    ctx.beginPath(); ctx.arc(x, yy - 300, size * (.4 + hash(seed + i * 6)), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function gridPaper(a) {
  ctx.save(); ctx.strokeStyle = rgba('#0b1f3a', a); ctx.lineWidth = 2;
  for (let x = -600; x < W + 600; x += 72) { ctx.beginPath(); ctx.moveTo(x, -1200); ctx.lineTo(x, H + 1200); ctx.stroke(); }
  for (let y = -1200; y < H + 1200; y += 72) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(W + 600, y); ctx.stroke(); }
  ctx.restore();
}
function waveClip(level, t, vertical = false, amp = 34) {
  ctx.beginPath();
  if (!vertical) {
    ctx.moveTo(-900, H + 1300);
    for (let x = -900; x <= W + 900; x += 20) ctx.lineTo(x, level + Math.sin(x / 120 + t * 7) * amp + Math.sin(x / 53 - t * 9) * amp * .4);
    ctx.lineTo(W + 900, H + 1300);
  } else {
    ctx.moveTo(W + 1300, -1300);
    for (let y = -1300; y <= H + 1300; y += 20) ctx.lineTo(level + Math.sin(y / 120 + t * 7) * amp + Math.sin(y / 53 - t * 9) * amp * .4, y);
    ctx.lineTo(W + 1300, H + 1300);
  }
  ctx.closePath();
}

// =====================================================================
// SCENES
// =====================================================================
const TAP1 = { x: 540, y: 170 };
function kaplyaLayout() {
  const size = 200; ctx.save(); ctx.font = F.play(size); const w = ctx.measureText('капля').width; ctx.restore();
  return { size, x: 540 - 40, y: 560, w, dx: 540 - 40 + w / 2 + 62, dy: 548 };
}
// drop falling helper: forms at (x,y0) during [tf, tr], released tr, lands at tl at y1
function fallingDrop(t, x, y0, y1, tf, tr, tl, r = 22) {
  if (t < tf || t > tl) return;
  if (t < tr) {
    const g = E.out2(P(t, tf, tr));
    drawDrop(x, y0 + r * 1.2 * g + 6, r * g, { st: 1 + .4 * g, glow: 'rgba(120,230,255,.6)' });
  } else {
    const u = P(t, tr, tl), y = lerp(y0 + r * 1.2 + 6, y1, u * u);
    drawDrop(x, y, r, { st: 1.25 + u * .5, glow: 'rgba(120,230,255,.6)' });
  }
}
// -------- S1 --------
const S1 = {
  bg(t) {
    fillBg('#0a2246', '#020812');
    radial(540, 300, 1100, '#1d63c9', .35);
    radial(540, 1200, 900, '#0a3a7a', .35);
    // light cone from tap
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, 160, 0, 1700); g.addColorStop(0, 'rgba(120,220,255,.16)'); g.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(480, 160); ctx.lineTo(600, 160); ctx.lineTo(980, 1900); ctx.lineTo(100, 1900); ctx.closePath(); ctx.fill();
    ctx.restore();
    dust(t, 70, 11, '#9fe8ff', .5, 3);
  },
  back(t) {
    const K = kaplyaLayout();
    // words КАП behind boy
    const kap = (tt, x, y, rot, size, seed) => {
      if (t < tt) return;
      const p = E.back(P(t, tt, tt + .32)), melt = E.in2(P(t, 4.15 + seed * .08, 4.85 + seed * .08));
      ctx.save(); ctx.translate(x, y + melt * 500); ctx.rotate(rot * DEG + melt * .3 * (seed ? 1 : -1)); const s = lerp(1.7, 1, p); ctx.scale(s, s);
      ctx.globalAlpha = clamp(P(t, tt, tt + .05)) * (1 - melt);
      if (melt > 0) ctx.filter = `blur(${(melt * 16).toFixed(1)}px)`;
      ctx.font = F.unb(size); ctx.textAlign = 'center';
      const g = ctx.createLinearGradient(0, -size * .8, 0, 0); g.addColorStop(0, '#e9fdff'); g.addColorStop(.45, '#5fe0ff'); g.addColorStop(1, '#1667ea');
      ctx.shadowColor = 'rgba(63,208,255,.65)'; ctx.shadowBlur = 50;
      ctx.fillStyle = g; ctx.fillText('КАП!', 0, 0);
      ctx.restore();
    };
    layer(1.6, () => {
      kap(2.68, 400, 470, -8, 190, 0);
      kap(3.40, 660, 840, 6, 230, 1);
      splash(t, 2.68, 540, 310, 5, { n: 16, ring: 300, flat: .3 });
      splash(t, 3.40, 540, 680, 9, { n: 18, ring: 340, flat: .3 });
    });
    layer(1.3, () => {
      // tap; slides up at the end of the scene
      const up = E.in3(P(t, 6.3, 6.9)) * 500;
      drawTap(TAP1.x, TAP1.y - up, 1.0, .4);
      fallingDrop(t, TAP1.x, TAP1.y, 1000, 0.05, 0.85, 1.2, 24);
      fallingDrop(t, TAP1.x, TAP1.y, 300, 1.75, 2.42, 2.68, 22);
      fallingDrop(t, TAP1.x, TAP1.y, 665, 2.5, 3.0, 3.40, 22);
      // ripple that reveals the boy
      splash(t, 1.2, TAP1.x, 1000, 1, { n: 22, ring: 900, flat: .28, rings: 3, size: 1.3 });
    });
    // кажется, всего лишь — капля.
    layer(1.2, () => {
      const out = [6.75, .35, -80];
      word(t, 'кажется, всего лишь', 540, 350, { font: F.man7, size: 56, t0: 4.44, stagger: .018, dur: .5, dy: 40, blur: 8, fill: 'rgba(255,255,255,.88)', out });
      word(t, 'капля', K.x, K.y, { font: F.play, size: K.size, t0: 5.62, stagger: .035, dur: .6, dy: 90, s0: .7, blur: 14, fill: '#ffffff', shadow: ['rgba(63,208,255,.6)', 40], out });
    });
  },
  front(t) {
    const K = kaplyaLayout();
    // the drop-period of "капля." — grows and we dive into it (handled by mask in S2)
    layer(1.2, () => {
      const p = E.back(P(t, 5.95, 6.3));
      const grow = E.inExpo(P(t, 6.85, 7.45));
      if (t > 5.95 && t < 7.5) drawDrop(K.dx, K.dy, 30 * p + grow * 1400, { glow: 'rgba(63,208,255,.7)', a: 1 - P(t, 7.3, 7.5) });
    });
    // НЕТ.
    layer(.9, () => {
      if (t > 6.7 && t < 7.6) {
        const p = E.back(P(t, 6.76, 6.98)), q = P(t, 7.15, 7.5);
        ctx.save(); ctx.translate(540, 1560); ctx.scale(lerp(1.8, 1, p) * (1 + q * .6), lerp(1.8, 1, p) * (1 + q * .6)); ctx.globalAlpha = clamp(P(t, 6.76, 6.8)) * (1 - q);
        ctx.font = F.unb(190); ctx.textAlign = 'center'; ctx.fillStyle = COL.coral; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30;
        ctx.fillText('НЕТ.', 0, 0); ctx.restore();
      }
    });
  },
};
// -------- S2: globe & 3% --------
const GRID = { cx: 540, cy: 860, pitch: 74 };
const FRESH = new Set([77, 88, 99]);
function gridPos(i) { const c = i % 10, r = Math.floor(i / 10); return [GRID.cx + (c - 4.5) * GRID.pitch, GRID.cy + (r - 4.5) * GRID.pitch]; }
const S2 = {
  mask(t) { // drop-shaped reveal from S1
    const K = kaplyaLayout(); const grow = E.inExpo(P(t, 6.85, 7.45));
    return { x: K.dx, y: K.dy, r: 30 + grow * 3200 };
  },
  bg(t) {
    fillBg('#072a5e', '#020a1c');
    radial(540, 560, 900, '#1a6fe0', .35);
    layer(4, () => { caustics(t, .05); });
    dust(t, 90, 23, '#8fe6ff', .45, 2.6);
  },
  back(t) {
    // ВОДА — liquid fill
    layer(1.8, () => {
      if (t > 8.3 && t < 12.6) {
        const a = clamp(P(t, 8.35, 8.55)) * (1 - P(t, 12.0, 12.5));
        const s = fit('ВОДА', F.unb, 900, 300);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 0); ctx.scale(lerp(1.25, 1, E.out3(P(t, 8.35, 8.9))), 1); ctx.translate(-540, 0);
        liquidText(t, 'ВОДА', 540, 330 - P(t, 12, 12.5) * 60, s, E.io2(P(t, 8.45, 10.6)) * .78 + .05, { alpha: a, glow: 'rgba(63,208,255,.4)' });
        ctx.restore();
      }
    });
    // globe
    layer(1.4, () => {
      const appear = E.out3(P(t, 6.95, 7.9));
      const morph = E.io3(P(t, 11.9, 12.7));
      const R = 450 * lerp(.35, 1, appear) * (1 - morph * .6);
      const rot = (-15 + (t - 9) * 8) * DEG + (1 - appear) * 1.2;
      const lit = d => { const h = P(t, 8.86, 10.9); const s = ((d.lat / DEG) + 90) / 180; return clamp((h * 1.25 - s) * 5); };
      if (t < 12.8) drawGlobe(t, 540, 860 + (1 - appear) * 120, R, rot, { lit, a: (1 - morph) * clamp(P(t, 6.9, 7.2)) });
      // 100 drops
      if (t > 11.9 && t < 16.2) {
        for (let i = 0; i < 100; i++) {
          const st = 11.95 + hash(i * 3.1) * .45;
          const p = E.backS(P(t, st, st + .55));
          if (p <= 0) continue;
          const sx = 540 + (hash(i * 7.7) - .5) * 380, sy = 860 + (hash(i * 5.3) - .5) * 380;
          const [gx, gy] = gridPos(i);
          let x = lerp(sx, gx, p), y = lerp(sy, gy, p);
          const fresh = FRESH.has(i);
          const salt = E.out3(P(t, 13.2 + (i % 10) * .03 + Math.floor(i / 10) * .02, 13.6 + (i % 10) * .03 + Math.floor(i / 10) * .02));
          // exit: fresh drops merge to one, salty fade
          const ex = E.io3(P(t, 15.35, 15.85));
          let r = 22;
          let a = 1;
          if (!fresh) { a = 1 - ex; r *= 1 - ex * .5; }
          else { x = lerp(x, 540, ex); y = lerp(y, 860, ex); r = lerp(22, 46, ex); }
          const pulse = fresh ? 1 + .12 * Math.sin((t - 14.3) * 9) * P(t, 14.3, 14.5) : 1;
          if (!fresh && salt > 0) {
            drawDrop(x, y, r, { a, c0: mixHex('#d8fbff', '#9aa9bb', salt), c1: mixHex('#53d6ff', '#566b85', salt), c2: mixHex('#0b55d8', '#2a3950', salt) });
          } else {
            drawDrop(x, y, r * pulse * (fresh ? 1 + .25 * P(t, 13.5, 13.9) : 1), { a, glow: fresh && t > 13.5 ? 'rgba(90,235,255,.95)' : null });
          }
        }
      }
    });
  },
  front(t) {
    layer(.85, () => {
      // 71%
      if (t > 8.8 && t < 12.4) {
        const c = Math.round(71 * E.out3(P(t, 8.9, 10.6)));
        const a = clamp(P(t, 8.86, 9.1)) * (1 - P(t, 11.9, 12.3));
        ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 1530); const s = lerp(.6, 1, E.back(P(t, 8.86, 9.2))); ctx.scale(s, s);
        ctx.font = F.unb(170); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(63,208,255,.8)'; ctx.shadowBlur = 40;
        ctx.fillText(c + '%', 0, 0); ctx.shadowBlur = 0;
        ctx.font = F.man7(34); ctx.fillStyle = 'rgba(200,240,255,.9)'; ctx.font = F.man7(46); ctx.fillText('поверхности Земли — вода', 0, 80);
        ctx.restore();
      }
      // 97% salty  /  <3% fresh
      if (t > 13.1 && t < 15.9) {
        const out = 1 - P(t, 15.3, 15.75);
        const a = clamp(P(t, 13.2, 13.45)) * out;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(270 - (1 - E.out3(P(t, 13.2, 13.7))) * 80, 1440);
        ctx.font = F.unb(110); ctx.textAlign = 'center'; ctx.fillStyle = '#a9b8cc'; ctx.fillText('97%', 0, 0);
        ctx.font = F.man7(44); ctx.fillStyle = 'rgba(200,215,235,.9)'; ctx.fillText('солёная', 0, 64); ctx.restore();
        const b = clamp(P(t, 14.3, 14.4)) * out;
        const p = E.back(P(t, 14.3, 14.62));
        ctx.save(); ctx.globalAlpha = b; ctx.translate(805, 1450); ctx.scale(lerp(1.9, 1, p), lerp(1.9, 1, p));
        ctx.font = F.unb(140); ctx.textAlign = 'center'; ctx.fillStyle = '#7ff0ff'; ctx.shadowColor = 'rgba(63,208,255,.95)'; ctx.shadowBlur = 50;
        ctx.fillText('<3%', 0, 0); ctx.shadowBlur = 0;
        ctx.font = F.man(46); ctx.fillStyle = '#fff'; ctx.fillText('пресная', 0, 72); ctx.restore();
        // small label: «меньше»
        word(t, 'меньше', 805, 1300, { font: F.play, size: 64, t0: 13.54, stagger: .03, dur: .4, dy: 30, blur: 6, fill: '#ffffff', out: [15.3, .3, -30] });
      }
      // "но пресной" title
      word(t, 'но пресной', 540, 1700, { font: F.man, size: 64, t0: 12.05, stagger: .025, dur: .45, dy: 40, blur: 8, fill: '#fff', out: [13.3, .3, 40], shadow: ['rgba(0,0,0,.5)', 20] });
    });
  },
};
// -------- S3/S4: let's count --------
const JAR = { x: 380, top: 1150, bot: 1780, w: 340 };
const DRIPS = [19.4, 20.4, 21.4, 22.4, 23.4];
const TAP2 = { x: 380, y: 640 };
function jarLevel(t) { return E.io2(P(t, 19.5, 24.0)) * .72 + .05 * P(t, 19.4, 19.6); }
const S3 = {
  bg(t) {
    fillBg('#f4f8fc', '#d6e4f1');
    layer(3, () => gridPaper(.055));
    radial(800, 500, 900, '#ffffff', .6);
  },
  back(t) {
    // ДАВАЙТЕ ПОСЧИТАЕМ -> header
    layer(1.5, () => {
      const hp = E.io3(P(t, 17.7, 18.3));
      ctx.save(); ctx.translate(540, lerp(0, -90, hp)); ctx.scale(lerp(1, .62, hp), lerp(1, .62, hp)); ctx.translate(-540, 0);
      const out = [24.25, .35, -60];
      word(t, 'давайте', 540, 360, { font: F.man, size: 70, t0: 16.02, stagger: .03, dur: .45, dy: 50, blur: 8, fill: COL.ocean, out });
      const s = fit('ПОСЧИТАЕМ', F.unb, 900, 140);
      word(t, 'ПОСЧИТАЕМ', 540, 520, { font: F.unb, size: s, t0: 16.5, stagger: .04, dur: .55, dy: -140, rot: -14, blur: 10, ease: E.back, fill: COL.ink, out });
      ctx.restore();
      // yellow math glyphs
      const ga = clamp(P(t, 16.5, 16.8)) * (1 - P(t, 24.2, 24.5));
      cross(980, 1640, .9 * E.back(P(t, 16.55, 16.9)), t * 1.3, COL.yellow, ga);
      cross(110, 230, .7 * E.back(P(t, 16.7, 17.05)), -t * 1.1 + .4, COL.yellow, ga);
      ctx.save(); ctx.globalAlpha = ga; ctx.font = F.unb(110); ctx.fillStyle = COL.aqua; ctx.textAlign = 'center';
      ctx.save(); ctx.translate(960, 230); ctx.rotate(Math.sin(t * 1.5) * .2); ctx.fillText('=', 0, 0); ctx.restore();
      ctx.save(); ctx.translate(1000, 600); ctx.rotate(t * .8); ctx.fillText('×', 0, 30); ctx.restore();
      ctx.restore();
    });
  },
  front(t) {
    const gone = E.in3(P(t, 24.25, 24.65));
    layer(.95, () => {
      ctx.save(); ctx.translate(-gone * 700, gone * 100); ctx.globalAlpha = 1 - gone;
      // tap enters
      const tp = E.back(P(t, 17.85, 18.4));
      drawTap(TAP2.x + (1 - tp) * -600, TAP2.y, .9, t * .0 + .4, 1, (1 - tp) * -.5);
      // jar
      const ja = E.out3(P(t, 18.2, 18.7));
      ctx.save(); ctx.translate(0, (1 - ja) * 400); ctx.globalAlpha *= ja;
      const L = jarLevel(t), wy = lerp(JAR.bot - 10, JAR.top + 30, L);
      // water in jar
      ctx.save(); rr(ctx, JAR.x - JAR.w / 2 + 8, JAR.top, JAR.w - 16, JAR.bot - JAR.top - 8, 40); ctx.clip();
      const wg = ctx.createLinearGradient(0, wy, 0, JAR.bot); wg.addColorStop(0, '#7fe6ff'); wg.addColorStop(1, '#1060e0');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(JAR.x - 200, JAR.bot + 50);
      for (let x = JAR.x - 200; x <= JAR.x + 200; x += 10) ctx.lineTo(x, wy + Math.sin(x / 30 + t * 8) * 5 * (1 + 2 * Math.max(0, ...DRIPS.map(d => Math.exp(-(t - d) * 6) * (t > d ? 1 : 0)))));
      ctx.lineTo(JAR.x + 200, JAR.bot + 50); ctx.closePath(); ctx.fill();
      bubbles(t, JAR.x - 130, wy, 260, JAR.bot - wy, 10, 77, { size: .6 });
      ctx.restore();
      // glass
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(11,31,58,.75)';
      ctx.beginPath(); ctx.moveTo(JAR.x - JAR.w / 2 - 14, JAR.top - 20); ctx.lineTo(JAR.x - JAR.w / 2, JAR.top); ctx.lineTo(JAR.x - JAR.w / 2, JAR.bot - 40);
      ctx.quadraticCurveTo(JAR.x - JAR.w / 2, JAR.bot, JAR.x - JAR.w / 2 + 40, JAR.bot); ctx.lineTo(JAR.x + JAR.w / 2 - 40, JAR.bot);
      ctx.quadraticCurveTo(JAR.x + JAR.w / 2, JAR.bot, JAR.x + JAR.w / 2, JAR.bot - 40); ctx.lineTo(JAR.x + JAR.w / 2, JAR.top); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(ctx, JAR.x - JAR.w / 2, JAR.top, JAR.w, JAR.bot - JAR.top, 40); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(ctx, JAR.x - JAR.w / 2 + 18, JAR.top + 30, 16, JAR.bot - JAR.top - 90, 8); ctx.fill();
      for (let k = 1; k <= 5; k++) { const yy = lerp(JAR.bot - 10, JAR.top + 30, k / 5 * .9); ctx.fillStyle = 'rgba(11,31,58,.6)'; ctx.fillRect(JAR.x + JAR.w / 2 - 60, yy, k % 5 ? 34 : 50, 5); }
      ctx.restore();
      // drips: form & fall into jar
      DRIPS.forEach((d, i) => {
        const wyy = lerp(JAR.bot - 10, JAR.top + 30, jarLevel(d));
        fallingDrop(t, TAP2.x, TAP2.y, wyy, d - .85, d - .32, d, 17);
        splash(t, d, TAP2.x, wyy, 40 + i * 13, { n: 8, ring: 140, flat: .25, size: .8 });
      });
      // chip 1 капля / сек
      if (t > 19.1) {
        const p = E.back(P(t, 19.15, 19.5));
        const beat = DRIPS.reduce((m, d) => Math.max(m, t >= d ? Math.exp(-(t - d) * 8) : 0), 0);
        pill(770, 640, '1 капля = 1 сек', { size: 34, s: p * (1 + beat * .06), a: p, bg: COL.ink, color: '#fff', icon: (x, y, r) => drawDrop(x, y + r * .4, r * .75) });
      }
      // counter 0 -> 20 л
      if (t > 20.9) {
        const v = Math.round(20 * E.out3(P(t, 21.06, 22.52)));
        const pop = E.back(P(t, 22.52, 22.8));
        ctx.save(); ctx.globalAlpha = clamp(P(t, 20.95, 21.15));
        ctx.translate(790, 1340); const s = 1 + .15 * Math.sin(P(t, 22.52, 22.8) * Math.PI); ctx.scale(s, s);
        ctx.font = F.unb(190); ctx.textAlign = 'right'; ctx.fillStyle = COL.ink;
        ctx.fillText(String(v), 30, 0);
        ctx.font = F.play(150); ctx.textAlign = 'left'; ctx.fillStyle = COL.ocean;
        ctx.globalAlpha *= clamp(P(t, 22.9, 23.1)); ctx.fillText('л', 50 - (1 - E.out3(P(t, 22.9, 23.2))) * 40, 0);
        ctx.restore();
        word(t, 'до', 560, 1160, { font: F.play, size: 80, t0: 21.06, dur: .4, dy: 20, fill: COL.ocean });
        // sparkle burst at 20
        if (t > 22.52 && t < 23.2) {
          const d = t - 22.52;
          for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; const r1 = 120 + d * 300, r2 = r1 + 30 * (1 - d / .7);
            ctx.save(); ctx.globalAlpha = 1 - d / .7; ctx.strokeStyle = COL.yellow; ctx.lineWidth = 8; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(740 + Math.cos(a) * r1, 1270 + Math.sin(a) * r1 * .7); ctx.lineTo(740 + Math.cos(a) * r2, 1270 + Math.sin(a) * r2 * .7); ctx.stroke(); ctx.restore(); }
        }
      }
      // в сутки (24 ч) clock chip
      if (t > 23.4) {
        const p = E.back(P(t, 23.46, 23.8));
        pill(760, 1480, 'в сутки', { size: 46, s: p, a: clamp(p), bg: COL.yellow, color: COL.ink, icon: (x, y, r) => {
          ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
          const a = -Math.PI / 2 + E.io3(P(t, 23.5, 24.2)) * TAU; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75); ctx.stroke(); ctx.restore(); } });
      }
      ctx.restore();
    });
  },
};
// -------- S5: month & flood --------
const S5 = {
  bg(t) {
    const k = E.io2(P(t, 26.0, 27.2));
    fillBg(mixHex('#f4f8fc', '#1e6fe0', k), mixHex('#d6e4f1', '#062a6e', k));
    layer(3, () => gridPaper(.055 * (1 - k)));
  },
  back(t) {
    // ≈600 л slam (behind boy, top)
    layer(1.6, () => {
      if (t > 25.9) {
        const p = E.back(P(t, 26.0, 26.3)), a = clamp(P(t, 26.0, 26.06)) * (1 - P(t, 27.6, 28.0));
        ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 470); ctx.scale(lerp(2.2, 1, p), lerp(2.2, 1, p));
        const s = fit('600 л', F.unb, 760, 250);
        ctx.font = F.unb(s); ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,20,80,.45)'; ctx.shadowBlur = 50; ctx.fillStyle = '#fff'; ctx.fillText('600 л', 0, 0);
        ctx.shadowBlur = 0; ctx.font = F.play(90); ctx.fillStyle = COL.yellow; ctx.fillText('≈', -s * 1.95, -s * .12);
        ctx.restore();
        word(t, 'сотни литров', 540, 640, { font: F.man, size: 58, t0: 26.1, dur: .45, stagger: .02, dy: 30, fill: '#ffffff', out: [27.6, .3, -40] });
      }
    });
  },
  front(t) {
    layer(.95, () => {
      // calendar card
      const enter = E.back(P(t, 24.45, 24.95)), gone = E.in3(P(t, 26.6, 27.1));
      if (t > 24.4 && t < 27.2) {
        const cx = 290 + (1 - enter) * -900, cy = 800 + gone * 900;
        ctx.save(); ctx.translate(540, 1080); ctx.scale(1.4, 1.4); ctx.translate(-540, -1080); ctx.translate(cx + 250, cy + 270); ctx.rotate((1 - enter) * -.3 + gone * .2); ctx.translate(-(cx + 250), -(cy + 270));
        ctx.shadowColor = 'rgba(0,30,80,.3)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
        rr(ctx, cx, cy, 500, 560, 44); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
        rr(ctx, cx, cy, 500, 110, [44, 44, 0, 0]); ctx.fillStyle = COL.ocean; ctx.fill();
        ctx.font = F.unb8(44); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('МЕСЯЦ', cx + 250, cy + 72);
        for (let i = 0; i < 30; i++) {
          const c = i % 6, r = Math.floor(i / 6), x = cx + 32 + c * 74, y = cy + 140 + r * 80;
          const f = E.back(P(t, 24.85 + i * .036, 24.85 + i * .036 + .18));
          rr(ctx, x, y, 62, 66, 14); ctx.fillStyle = '#e9f1f8'; ctx.fill();
          if (f > 0) { ctx.save(); ctx.translate(x + 31, y + 33); ctx.scale(f, f); rr(ctx, -31, -33, 62, 66, 14); ctx.fillStyle = COL.aqua; ctx.fill(); drawDrop(0, 8, 11, {}); ctx.restore(); }
        }
        ctx.restore();
        // ×30
        const p = E.back(P(t, 24.85, 25.15));
        ctx.save(); ctx.globalAlpha = clamp(p) * (1 - P(t, 25.85, 26.05)); ctx.translate(540, 560); ctx.rotate(-.08); ctx.scale(p, p);
        ctx.font = F.unb(170); ctx.textAlign = 'center'; ctx.fillStyle = COL.yellow; ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 20;
        ctx.fillText('×30', 0, 0); ctx.restore();
      }
    });
    // flood water in front of the boy
    layer(.9, () => {
      let lvl = lerp(H + 120, 1180, E.out3(P(t, 26.0, 27.1)));
      lvl = lerp(lvl, -400, E.io3(P(t, 27.75, 28.45)));
      if (t > 25.95 && t < 30.38) waterBody(t, lvl, 1 - .25 * P(t, 27.9, 28.5), { amp: 18 });
    });
  },
};
// -------- S6: underwater, «пора действовать» --------
const S6 = {
  front(t) {
    if (t < 27.9 || t > 30.42) return;
    layer(.8, () => {
      caustics(t, .12);
      bubbles(t, 0, -200, W, H + 400, 40, 300, { a: .7, size: 1.4 });
      // rush of bubbles before whip
      const rush = P(t, 29.3, 30.4);
      if (rush > 0) bubbles(t * (1 + rush * 3), 0, -200, W, H + 400, 60, 700, { a: .8 * rush, size: 1.1 });
    });
    layer(.85, () => {
      word(t, 'значит,', 540, 380, { font: F.man, size: 72, t0: 27.94, stagger: .03, dur: .5, dy: 60, blur: 10, fill: '#ffffff', wobble: 6 });
      const s1 = fit('ПОРА', F.unb, 700, 250);
      word(t, 'ПОРА', 540, 640, { font: F.unb, size: s1, t0: 28.96, stagger: .04, dur: .4, dy: 120, s0: 1.6, blur: 14, ease: E.back, fill: '#ffffff', wobble: 5, shadow: ['rgba(0,20,80,.5)', 30] });
      const s2 = fit('ДЕЙСТВОВАТЬ', F.unb, 850, 140);
      word(t, 'ДЕЙСТВОВАТЬ', 540, 820, { font: F.unb, size: s2, t0: 29.22, stagger: .025, dur: .35, dy: 90, s0: 1.5, blur: 12, ease: E.back, fill: COL.yellow, wobble: 5, shadow: ['rgba(0,20,80,.5)', 30] });
      // underline swoosh
      const u = E.out3(P(t, 29.6, 29.9));
      if (u > 0) { ctx.save(); ctx.strokeStyle = COL.yellow; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath();
        for (let k = 0; k <= 40 * u; k++) { const x = 100 + k * 22, y = 880 + Math.sin(k / 3 + t * 6) * 8; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
    });
  },
};
// -------- TITLE + S7: контролируем --------
function header(t, num, txt, tin, tout, col = '#fff') {
  // big title → header at top
  const big = 1 - E.io3(P(t, tin + .45, tin + .8));
  const s = fit(txt, F.unb, 860, 150);
  const y = lerp(170, 900, big), sc = lerp(.5, 1, big);
  const ot = tout ? E.in3(P(t, tout, tout + .35)) : 0;
  ctx.save(); ctx.translate(540 - ot * 1200, y); ctx.scale(sc, sc);
  const ap = E.out5(P(t, tin, tin + .25));
  ctx.globalAlpha = clamp(ap * 3);
  // number pill
  ctx.font = F.unb8(56); const nw = ctx.measureText(num).width + 60;
  rr(ctx, -nw / 2, -s - 110 + (1 - ap) * 200, nw, 84, 42); ctx.fillStyle = COL.yellow; ctx.fill();
  ctx.fillStyle = COL.ink; ctx.textAlign = 'center'; ctx.fillText(num, 0, -s - 47 + (1 - ap) * 200);
  ctx.restore();
  ctx.save(); ctx.translate(-ot * 1200, 0);
  ctx.translate(540, y); ctx.scale(sc, sc); ctx.translate(-540, -y);
  word(t, txt, 540, y, { font: F.unb, size: s, t0: tin, stagger: .018, dur: .3, dy: 320, s0: 1.3, blur: 18, ease: E.out5, fill: col, shadow: ['rgba(0,0,0,.25)', 30, 10] });
  ctx.restore();
}
function iconTap(x, y, s) { drawTap(x + 60 * s, y + 30 * s, .3 * s, .4); }
function iconChat(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = COL.coral; rr(ctx, -42, -36, 84, 64, 20); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-18, 26); ctx.lineTo(-30, 46); ctx.lineTo(2, 26); ctx.fill();
  ctx.fillStyle = '#fff'; rr(ctx, -5, -24, 10, 28, 5); ctx.fill(); ctx.beginPath(); ctx.arc(0, 15, 6, 0, TAU); ctx.fill();
  ctx.restore();
}
const S7 = {
  bg(t) {
    fillBg('#12937a', '#05463a');
    radial(300, 500, 900, '#3cf0c0', .22);
    layer(3, () => {
      ctx.save(); ctx.globalAlpha = .07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 60;
      for (let k = -6; k < 10; k++) { ctx.beginPath(); ctx.moveTo(k * 260 + t * 30, -1200); ctx.lineTo(k * 260 + 900 + t * 30, H + 1200); ctx.stroke(); }
      ctx.restore();
    });
    dust(t, 50, 61, '#c9fff0', .35, 2.4);
  },
  back(t) { },
  front(t) {
    layer(.9, () => {
      if (t < 35.6) header(t, '01', 'КОНТРОЛИРУЕМ', 30.4, 35.0);
      // checklist glass card
      const enter = E.back(P(t, 31.0, 31.45)), gone = E.in3(P(t, 35.0, 35.35));
      if (t > 30.95 && t < 35.5) {
        const x = 36 - (1 - enter) * 600 - gone * 800, y = 720;
        snapshot();
        glass(x, y, 560, 600, 44, { fill: 'rgba(255,255,255,.16)' });
        const it = (k, ti, tc, l1, l2, icon) => {
          const p = E.out3(P(t, ti, ti + .4));
          const yy = y + 90 + k * 270 + (1 - p) * 60;
          ctx.save(); ctx.globalAlpha = p;
          icon(x + 90, yy + 20, 1);
          ctx.font = F.man(44); ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
          ctx.fillText(l1, x + 170, yy + 10); if (l2) ctx.fillText(l2, x + 170, yy + 64);
          ctx.restore();
          check(x + 480, yy + 120, 1, P(t, tc, tc + .5));
          if (k === 0) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + 40, y + 300, 480 * p, 2); }
        };
        it(0, 31.05, 32.0, 'Проверяем', 'краны', (x, y) => drawTap(x + 40, y + 12, .22, .4));
        it(1, 32.9, 34.1, 'Сразу сообщаем', 'о протечках', (x, y) => iconChat(x, y, 1));
      }
      // toast notification
      if (t > 33.6 && t < 35.4) {
        const p = E.back(P(t, 33.7, 34.05)), q = E.in3(P(t, 34.95, 35.3));
        const y = lerp(-120, 330, p) - q * 400;
        snapshot();
        glass(60, y - 60, 960, 120, 60, { fill: 'rgba(255,255,255,.85)', stroke: 'rgba(255,255,255,.9)' });
        ctx.save(); ctx.font = F.man(38); ctx.fillStyle = COL.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        drawDrop(130, y + 12, 22, {});
        ctx.fillText('Протечка?', 180, y - 2); const tw = ctx.measureText('Протечка?').width; ctx.font = F.man5(34); ctx.fillStyle = '#3d5675'; ctx.fillText('сразу скажи взрослым', 180 + tw + 18, y);
        ctx.restore();
      }
    });
  },
};
// -------- S8: экономим --------
function card3d(t, tin, tout, fn) {
  if (t < tin - .05 || t > tout + .45) return;
  const pin = E.out5(P(t, tin, tin + .5)), pout = E.in3(P(t, tout, tout + .4));
  const ang = (1 - pin) * 70 - pout * 70;
  const xo = (1 - pin) * 1000 - pout * 1000;
  const cw = 580, ch = 700;
  ctx.save();
  ctx.translate(540 + xo, 1090); ctx.scale(1.42, 1.42);
  ctx.transform(Math.cos(ang * DEG), Math.sin(ang * DEG) * .12, 0, 1, 0, 0);
  ctx.translate(-cw / 2, -ch / 2);
  ctx.globalAlpha = clamp(pin * 2) * (1 - pout);
  ctx.shadowColor = 'rgba(0,10,50,.35)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  rr(ctx, 0, 0, cw, ch, 48); ctx.fillStyle = '#f7fbff'; ctx.fill(); ctx.shadowColor = 'transparent';
  fn(cw, ch);
  ctx.restore();
}
function iconBrush(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = COL.coral; rr(ctx, -110, -14, 170, 28, 14); ctx.fill();
  ctx.fillStyle = '#fff'; rr(ctx, 50, -16, 70, 32, 10); ctx.fill(); ctx.strokeStyle = '#9fb3c6'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = COL.aqua; for (let k = 0; k < 6; k++) rr(ctx, 56 + k * 10, -44, 7, 30, 3), ctx.fill();
  ctx.restore();
}
function bath(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 10; ctx.strokeStyle = COL.ink; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(90, -10); ctx.lineTo(80, 40); ctx.quadraticCurveTo(75, 60, 50, 60); ctx.lineTo(-50, 60); ctx.quadraticCurveTo(-75, 60, -80, 40); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, 60); ctx.lineTo(-60, 80); ctx.moveTo(50, 60); ctx.lineTo(60, 80); ctx.moveTo(-70, -10); ctx.lineTo(-70, -60); ctx.lineTo(-40, -60); ctx.stroke();
  ctx.restore();
}
function shower(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 10; ctx.strokeStyle = COL.ink; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, 70); ctx.lineTo(-60, -60); ctx.quadraticCurveTo(-60, -80, -30, -80); ctx.lineTo(0, -80); ctx.lineTo(0, -55); ctx.stroke();
  ctx.fillStyle = COL.ink; rr(ctx, -30, -55, 60, 18, 8); ctx.fill();
  ctx.strokeStyle = COL.aqua; ctx.lineWidth = 6;
  for (let k = 0; k < 4; k++) { const ph = ((t * 2.5 + k * .25) % 1); ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(-20 + k * 13, -30 + ph * 80); ctx.lineTo(-20 + k * 13 + 2, -18 + ph * 80); ctx.stroke(); }
  ctx.restore();
}
const S8 = {
  bg(t) {
    fillBg('#2a86ff', '#0a3a9e');
    radial(800, 400, 1000, '#7fd8ff', .3);
    layer(3, () => {
      ctx.save(); ctx.globalAlpha = .12; ctx.strokeStyle = '#d8f4ff'; ctx.lineWidth = 3;
      for (let k = 0; k < 16; k++) { ctx.beginPath(); for (let x = -600; x <= W + 600; x += 30) { const y = k * 140 - 300 + Math.sin(x / 200 + t * 1.2 + k * .7) * 50; x === -600 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.restore();
    });
    dust(t, 50, 81, '#e2f7ff', .35, 2.4);
  },
  front(t) {
    layer(.9, () => {
      if (t > 34.9 && t < 43.9) header(t, '02', 'ЭКОНОМИМ', 35.02, 43.3);
      // card A: tooth brushing
      card3d(t, 36.1, 38.95, (cw, ch) => {
        ctx.font = F.man(46); ctx.fillStyle = COL.ink; ctx.textAlign = 'left';
        ctx.fillText('Закрываем кран,', 44, 96); ctx.fillStyle = COL.ocean; ctx.fillText('пока чистим зубы', 44, 152);
        // sink
        ctx.fillStyle = '#dfe9f3'; rr(ctx, 60, 560, cw - 120, 70, 35); ctx.fill();
        const close = E.io3(P(t, 37.6, 38.3));
        drawTap(cw / 2 + 60, 330, .55, .4 + close * Math.PI * 1.5, 1);
        const sw = 14 * (1 - close);
        stream(cw / 2 + 60, 335, 225 * (1 - E.in2(P(t, 38.15, 38.4)) * 0) + 0, sw, t, clamp(1 - P(t, 38.1, 38.35)));
        if (close > .95) fallingDrop(t, cw / 2 + 60, 330, 560, 38.3, 38.6, 38.85, 10);
        iconBrush(150, 470, .9, -.25 + Math.sin(t * 14) * .08 * (1 - P(t, 38.3, 38.5)));
        check(cw - 70, ch - 70, 1, P(t, 38.35, 38.85));
        ctx.font = F.man7(30); ctx.fillStyle = '#58708c'; ctx.fillText(close > .5 ? 'вода не льётся зря' : 'вода льётся…', 44, ch - 60);
      });
      // card B: shower vs bath
      card3d(t, 39.1, 41.5, (cw, ch) => {
        ctx.font = F.man(46); ctx.fillStyle = COL.ink; ctx.textAlign = 'left';
        ctx.fillText('Душ', 44, 96); ctx.fillStyle = COL.ocean; ctx.font = F.play(52); ctx.fillText('вместо', 165, 96); ctx.font = F.man(46); ctx.fillStyle = COL.ink; ctx.fillText('ванны', 370, 96);
        const fb = E.io3(P(t, 39.5, 40.6)), fs = E.io3(P(t, 39.5, 40.2));
        const bar = (x, f, max, col, lbl, icon) => {
          ctx.fillStyle = '#e6eef6'; rr(ctx, x, 200, 150, 340, 30); ctx.fill();
          const hh = 340 * max * f; ctx.save(); rr(ctx, x, 200, 150, 340, 30); ctx.clip();
          const g = ctx.createLinearGradient(0, 540 - hh, 0, 540); g.addColorStop(0, '#8be9ff'); g.addColorStop(1, col);
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 560); for (let xx = x; xx <= x + 150; xx += 10) ctx.lineTo(xx, 540 - hh + Math.sin(xx / 20 + t * 7) * 5); ctx.lineTo(x + 150, 560); ctx.fill(); ctx.restore();
          icon(x + 75, 610); ctx.font = F.man(34); ctx.textAlign = 'center'; ctx.fillStyle = COL.ink; ctx.fillText(lbl, x + 75, 690);
        };
        bar(70, fs, .32, '#1a7af0', 'душ', (x, y) => shower(x, y - 10, .45, t));
        bar(cw - 220, fb, .95, '#0b3fa8', 'ванна', (x, y) => bath(x, y - 10, .5));
        check(145, 170, .9, P(t, 40.5, 41.0));
        if (t > 40.6) { const p = E.out3(P(t, 40.6, 40.9)); ctx.save(); ctx.strokeStyle = COL.coral; ctx.lineWidth = 12; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(cw - 205, 230); ctx.lineTo(cw - 205 + 120 * p, 230 + 280 * p); ctx.stroke(); ctx.restore(); }
      });
      // card C: don't waste
      card3d(t, 41.6, 43.3, (cw, ch) => {
        const s = fit('ЗРЯ', F.unb, 380, 170);
        ctx.font = F.man(52); ctx.fillStyle = COL.ink; ctx.textAlign = 'center'; ctx.fillText('не льём воду', cw / 2, 120);
        const p = E.back(P(t, 42.65, 42.95));
        ctx.save(); ctx.translate(cw / 2, 330); ctx.scale(lerp(1.6, 1, p), lerp(1.6, 1, p)); ctx.globalAlpha = clamp(p * 2);
        ctx.font = F.unb(s); ctx.fillStyle = COL.coral; ctx.fillText('ЗРЯ', 0, 0); ctx.restore();
        drawDrop(cw / 2, 540, 70, { glow: 'rgba(63,208,255,.6)' });
        // heart-ish shine ring
        ctx.save(); ctx.strokeStyle = COL.aqua; ctx.lineWidth = 6; ctx.globalAlpha = .6;
        const rr2 = 110 + 14 * Math.sin(t * 5); ctx.beginPath(); ctx.arc(cw / 2, 500, rr2, 0, TAU); ctx.stroke(); ctx.restore();
      });
    });
  },
};
// -------- S9: everyone --------
const S9 = {
  bg(t) {
    fillBg('#072a5e', '#020a1c');
    radial(540, 600, 900, '#1a6fe0', .38);
    dust(t, 90, 93, '#8fe6ff', .45, 2.6);
  },
  back(t) {
    layer(1.4, () => {
      const ap = E.out3(P(t, 43.35, 44.2)), ex = E.in3(P(t, 47.05, 47.45));
      const warm = (d, i) => clamp((P(t, 45.2, 46.9) * 1.3 - d.h * 1.0) * 6);
      drawGlobe(t, 540, 880 + (1 - ap) * 800 - ex * 200, 450 * (1 + ex * .5), (-20 + (t - 45.5) * 10) * DEG, { a: clamp(ap * 1.5) * (1 - ex), lit: () => .55, warm });
    });
  },
  front(t) {
    layer(.9, () => {
      const out = [47.0, .3, -60];
      const s = fit('ЭТО ПРОСТО.', F.unb, 860, 120);
      word(t, 'ЭТО ПРОСТО.', 540, 230, { font: F.unb, size: s, t0: 43.76, stagger: .03, dur: .45, dy: 80, blur: 12, ease: E.back, fill: '#fff', out, shadow: ['rgba(0,0,0,.35)', 30] });
      word(t, 'и это сможет', 540, 1470, { font: F.man, size: 64, t0: 44.66, stagger: .02, dur: .4, dy: 40, blur: 8, fill: '#fff', out, shadow: ['rgba(0,0,0,.6)', 30] });
      word(t, 'каждый', 540, 1650, { font: F.play, size: 190, t0: 45.28, stagger: .04, dur: .5, dy: 70, s0: .7, blur: 12, ease: E.back, fill: COL.yellow, out, shadow: ['rgba(0,0,0,.55)', 40] });
      word(t, 'во всём мире', 540, 1760, { font: F.man7, size: 46, t0: 46.12, stagger: .02, dur: .4, dy: 30, fill: 'rgba(255,255,255,.9)', out, shadow: ['rgba(0,0,0,.6)', 30] });
    });
  },
};
// -------- S10: берегите воду + final drop --------
const S10 = {
  bg(t) {
    fillBg('#0a2246', '#020812');
    radial(540, 400, 1100, '#1d63c9', .35 * (1 - .5 * P(t, 50, 50.8)));
    dust(t, 70, 101, '#9fe8ff', .5, 3);
    // final ripples across bg
    if (t > 52.38) {
      ctx.save();
      for (let k = 0; k < 6; k++) {
        const d = t - 52.38 - k * .35; if (d < 0) continue;
        const r = 30 + d * 520, a = clamp(1 - d / 3.2) * .5;
        ctx.globalAlpha = a; ctx.strokeStyle = '#7fe6ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(540, 640, r, r * .34, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  },
  back(t) {
    layer(1.7, () => {
      const out = 1 - P(t, 50.0, 50.6);
      if (t > 47.2 && t < 50.7) {
        const s = fit('БЕРЕГИТЕ', F.unb, 900, 220);
        const p1 = E.back(P(t, 47.32, 47.62)), p2 = E.back(P(t, 47.88, 48.18));
        ctx.save(); ctx.globalAlpha = out; ctx.translate(0, -P(t, 50, 50.6) * 120);
        if (t > 47.32) { ctx.save(); ctx.translate(540, 360); ctx.scale(lerp(1.6, 1, p1), lerp(1.6, 1, p1)); ctx.translate(-540, -360);
          liquidText(t, 'БЕРЕГИТЕ', 540, 360, s, .1 + .85 * E.io2(P(t, 47.4, 49.6)), { alpha: clamp(P(t, 47.32, 47.4)) * out, glow: 'rgba(63,208,255,.35)' }); ctx.restore(); }
        if (t > 47.88) { const s2 = fit('ВОДУ', F.unb, 800, 300); ctx.save(); ctx.translate(540, 640); ctx.scale(lerp(1.6, 1, p2), lerp(1.6, 1, p2)); ctx.translate(-540, -640);
          liquidText(t, 'ВОДУ', 540, 640, s2, .1 + .85 * E.io2(P(t, 47.95, 49.9)), { alpha: clamp(P(t, 47.88, 47.96)) * out, glow: 'rgba(63,208,255,.45)' }); ctx.restore(); }
        ctx.restore();
      }
    });
    // tap returns
    layer(1.3, () => {
      if (t > 50.0) {
        const d = E.out3(P(t, 50.1, 50.8));
        drawTap(TAP1.x, TAP1.y - (1 - d) * 500 - E.in3(P(t, 53.4, 54.0)) * 600, 1.0, .4);
        fallingDrop(t, TAP1.x, TAP1.y, 590, 50.9, 52.05, 52.38, 26);
      }
    });
  },
  front(t) {
    layer(.9, () => {
      if (t > 48.2 && t < 50.6) {
        const p = E.back(P(t, 48.3, 48.6));
        pill(800, 820, 'сейчас!', { size: 46, s: p, a: clamp(p) * (1 - P(t, 50.0, 50.4)), bg: COL.yellow, color: COL.ink, font: F.unb8 });
      }
      // ведь всё начинается / с одной капли
      word(t, 'ведь всё начинается', 540, 1560, { font: F.man, size: 58, shadow: ['rgba(0,0,0,.7)', 30], t0: 50.24, stagger: .018, dur: .5, dy: 40, blur: 8, fill: 'rgba(255,255,255,.9)', out: [53.6, .5, -40] });
      word(t, 'с одной', 540, 1680, { font: F.man, size: 76, shadow: ['rgba(0,0,0,.7)', 30], t0: 51.86, stagger: .03, dur: .45, dy: 40, blur: 8, fill: '#fff', out: [53.6, .5, -40] });
    });
    layer(1.1, () => {
      word(t, 'капли', 540, 690, { font: F.play, size: 180, t0: 52.38, stagger: .04, dur: .6, dy: -40, s0: .6, blur: 16, ease: E.back, fill: '#fff', shadow: ['rgba(63,208,255,.7)', 50], out: [53.6, .5, -40] });
    });
    layer(1.3, () => splash(t, 52.38, TAP1.x, 590, 77, { n: 24, ring: 700, rings: 3, flat: .3, size: 1.3 }));
    // END CARD
    if (t > 53.8) {
      layer(1.05, () => {
        const a = clamp(P(t, 53.9, 54.3)) * (1 - P(t, 56.3, 57));
        const p = E.back(P(t, 53.9, 54.4));
        ctx.save(); ctx.globalAlpha = a;
        drawDrop(540, 700 - (1 - p) * 200 + Math.sin(t * 2) * 8, 70 * p, { glow: 'rgba(63,208,255,.8)' });
        ctx.restore();
        const s = fit('БЕРЕГИТЕ', F.unb, 900, 170);
        ctx.save(); ctx.globalAlpha = a;
        liquidText(t, 'БЕРЕГИТЕ', 540, 980, s, .2 + .7 * E.io2(P(t, 54.1, 56.0)), { alpha: a });
        liquidText(t, 'ВОДУ', 540, 1150, fit('ВОДУ', F.unb, 600, 220), .2 + .7 * E.io2(P(t, 54.3, 56.2)), { alpha: a });
        ctx.restore();
        word(t, 'всё начинается с одной капли', 540, 1290, { font: F.man7, size: 44, t0: 54.5, stagger: .012, dur: .5, dy: 30, blur: 6, fill: rgba('#cfefff', a) });
      });
    }
  },
};
const SCENES = [
  { s: S1, a: 0, b: 7.5 },
  { s: S2, a: 6.85, b: 16.1, mask: 'drop' },
  { s: S3, a: 15.55, b: 24.7, mask: 'wave' },
  { s: S5, a: 24.3, b: 30.38 },
  { s: S6, a: 27.8, b: 30.38 },
  { s: S7, a: 30.38, b: 35.6 },
  { s: S8, a: 35.0, b: 43.9, mask: 'vwave' },
  { s: S9, a: 43.3, b: 47.5, mask: 'fade9' },
  { s: S10, a: 47.1, b: 57.1, mask: 'fade10' },
];
function applyMask(m, t) {
  if (m === 'drop') {
    const k = S2.mask(t); if (t >= 7.45) return true;
    layer(1.2, () => {}); // keep transform semantics
    const s = Math.pow(CAM.z, 1 / 1.2);
    ctx.translate(W / 2, H / 2); ctx.rotate(CAM.r * DEG / 1.2); ctx.scale(s, s); ctx.translate(-W / 2 - CAM.x / 1.2, -H / 2 - CAM.y / 1.2);
    dropPath(ctx, k.x, k.y, k.r); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(); return true;
  }
  if (m === 'wave') { const lv = lerp(H + 160, -260, E.io3(P(t, 15.55, 16.1))); waveClip(lv, t); ctx.clip(); return true; }
  if (m === 'vwave') { const lv = lerp(W + 160, -260, E.io3(P(t, 35.0, 35.45))); waveClip(lv, t, true); ctx.clip(); return true; }
  if (m === 'fade9') { ctx.globalAlpha = E.io2(P(t, 43.3, 43.75)); return true; }
  if (m === 'fade10') { ctx.globalAlpha = E.io2(P(t, 47.1, 47.45)); return true; }
  return true;
}
// background chain with masks, then back layers, boy, front
function drawScene(t, img) {
  computeCam(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  SNAP.ready = false;
  const act = SCENES.filter(S => t >= S.a && t < S.b);
  for (const S of act) {
    if (!S.s.bg) continue;
    ctx.save();
    if (S.mask) applyMask(S.mask, t);
    layer(4, () => S.s.bg(t));
    ctx.restore();
  }
  // for the drop-dive, S2's back lives inside the drop
  for (const S of act) {
    if (!S.s.back) continue;
    ctx.save();
    if (S.mask === 'drop' && t < 7.5) applyMask('drop', t);
    if (S.mask === 'fade9' || S.mask === 'fade10') applyMask(S.mask, t);
    S.s.back(t);
    ctx.restore();
  }
  drawBoy(t, img);
  for (const S of act) {
    if (!S.s.front) continue;
    ctx.save();
    if (S.mask === 'fade9' || S.mask === 'fade10') applyMask(S.mask, t);
    S.s.front(t);
    ctx.restore();
  }
}
// ---------- post ----------
const grainC = (() => { const c = mk(512, 512), g = c.getContext('2d'), d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
function post(t, fi) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  // vignette
  const g = ctx.createRadialGradient(W / 2, H * .45, H * .35, W / 2, H * .5, H * .85);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // grain
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .07;
  const ox = (fi * 137) % 512, oy = (fi * 251) % 512;
  for (let x = -ox; x < W; x += 512) for (let y = -oy; y < H; y += 512) ctx.drawImage(grainC, x, y);
  ctx.restore();
  // fade in/out
  const f = Math.max(1 - P(t, 0, .35), P(t, 56.5, 57));
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}
// motion-blur windows [a,b,samples]
const MB = [[17.7, 18.3, 4], [6.85, 7.55, 5], [15.5, 16.15, 4], [17.85, 18.3, 3], [24.3, 24.8, 4], [26.0, 26.3, 3], [29.75, 30.85, 6], [30.85, 31.35, 5], [34.95, 35.5, 5], [35.45, 35.9, 3], [38.9, 39.4, 4], [41.45, 41.9, 4], [43.25, 43.8, 4], [47.05, 47.5, 4]];
const acc = mk(W, H), actx = acc.getContext('2d');
async function renderFrame(t, fi = Math.round(t * FPS)) {
  const w = MB.find(m => t >= m[0] && t < m[1]);
  const n = w ? w[2] : 1;
  const shutter = 0.5 / FPS;
  if (n === 1) {
    const [clip, idx] = boyKey(t); const img = await loadBoy(clip, idx);
    drawScene(t, img);
  } else {
    actx.clearRect(0, 0, W, H);
    for (let k = 0; k < n; k++) {
      const tt = t - shutter / 2 + shutter * k / (n - 1);
      const [clip, idx] = boyKey(tt); const img = await loadBoy(clip, idx);
      drawScene(tt, img);
      actx.globalAlpha = 1 / (k + 1); actx.drawImage(cv, 0, 0);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  }
  post(t, fi);
}
// preload next frames
function prefetch(t) { for (let k = 1; k < 12; k++) { const [c, i] = boyKey(t + k / 30); loadBoy(c, i); } }

async function init() {
  await Promise.all(['900 10px Unb', '800 10px Unb', '800 10px Man', '700 10px Man', '500 10px Man', 'italic 700 10px Play'].map(f => document.fonts.load(f, 'АБВабв')));
  initGlobe(await (await fetch('globe.json')).json());
  BOYN = await (await fetch('frames.json')).json();
  window.READY = true;
}
window.renderAt = async (t) => { prefetch(t); await renderFrame(t); };
window.frameJPEG = (q = .95) => cv.toDataURL('image/jpeg', q);
window.addEventListener('load', async () => {
  await init();
  const qs = new URLSearchParams(location.search);
  if (qs.has('t')) { await window.renderAt(+qs.get('t')); window.DONE = true; }
  if (qs.has('play')) {
    document.body.classList.add('preview');
    const au = new Audio('mix.wav'); let t0 = performance.now(); au.play().catch(() => {});
    const loop = async () => { const t = au.currentTime || (performance.now() - t0) / 1000; await window.renderAt(t); if (t < END) requestAnimationFrame(loop); };
    loop();
  }
});
