// Style test: Dan (Grok's partner) in PROFILE, a proper cartoon run cycle, rendered in three 2D styles.
// Run cycle = 12 frames at 24 fps (6 frames per step — Williams' "run" timing), keys per leg:
// contact (heel strike) → down (weight, knee bends) → push-off (leg extends) → trail → passing (heel to butt) → knee drive → reach → contact.
// Stance foot is pinned to the ground: the world scrolls by exactly what the stance foot slides, so the feet never skate.
// Overlap/follow-through: hair spikes and jacket hem lag behind the vertical bob.

const D2R = Math.PI / 180;
export const V = (x, y) => ({ x, y });
const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
const rot = (p, a) => V(p.x * Math.cos(a) - p.y * Math.sin(a), p.x * Math.sin(a) + p.y * Math.cos(a));
const dirA = a => V(Math.sin(a * D2R), Math.cos(a * D2R));          // 0° = straight down, + = forward (+x)
function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
export function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

// ── periodic Catmull-Rom through 8 keys ──
function cyc(keys, q) {
  const n = keys.length, x = ((q % 1) + 1) % 1 * n, i = Math.floor(x), t = x - i;
  const p0 = keys[(i - 1 + n) % n], p1 = keys[i], p2 = keys[(i + 1) % n], p3 = keys[(i + 2) % n];
  return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
}
//            contact down  push  trail  pass  pass2 drive reach
const THIGH = [ 30,    14,  -26,  -40,   -22,  22,   58,   46];
const KNEE  = [ 10,    56,    6,   80,   118,  112,  72,   26];
const FOOT  = [-14,     0,   34,   44,    30,  12,   -6,  -16];       // + = toe down
const L1 = 23, L2 = 22, ANK = 3.2;

function legAt(hip, q) { const t = cyc(THIGH, q), k = cyc(KNEE, q), f = cyc(FOOT, q);
  const kn = add(hip, mul(dirA(t), L1)), an = add(kn, mul(dirA(t - k), L2)); return { hip, kn, an, f }; }

// one cycle of root motion, precomputed: hip height + ground travel, so the stance foot is pinned
const NS = 480, ROOT = []; let STRIDE = 0;
(function build() {
  const rel = q => legAt(V(0, 0), q).an;        // ankle relative to hip
  const hipY = [], gx = [];
  const yA = rel(.25).y + ANK, yB = rel(.0).y + ANK;   // end of stance / next contact (symmetric)
  let x = 0;
  for (let i = 0; i <= NS; i++) {
    const p = i / NS, h = p % .5, stR = (p % 1) < .5;
    let y;
    if (h <= .25) y = (stR ? rel(p) : rel(p + .5)).y + ANK;
    else { const u = (h - .25) / .25; y = yA + (yB - yA) * u + 6.5 * 4 * u * (1 - u); }     // flight: ballistic arc
    hipY.push(y);
    if (i > 0) { const pp = (i - 1) / NS, hp = pp % .5, sR = (pp % 1) < .5;
      if (hp < .25) { const a0 = (sR ? rel(pp) : rel(pp + .5)).x, a1 = (sR ? rel(p) : rel(p + .5)).x; x += -(a1 - a0); }
      else x += ROOT.vFlight / NS; }
    if (i === Math.round(NS * .25)) { const a0 = rel(.25 - 1 / NS).x, a1 = rel(.25).x; ROOT.vFlight = -(a1 - a0) * NS; }
    gx.push(x);
  }
  ROOT.hipY = hipY; ROOT.gx = gx; STRIDE = x;
})();
export const CYCLE_DIST = STRIDE;
function rootAt(p) { const f = ((p % 1) + 1) % 1 * NS, i = Math.floor(f), t = f - i; return { y: ROOT.hipY[i] * (1 - t) + ROOT.hipY[i + 1] * t, gx: Math.floor(p) * STRIDE + ROOT.gx[i] * (1 - t) + ROOT.gx[i + 1] * t }; }

// ── full pose for cycle phase p (0 = right/near foot contact) ──
export function pose(p) {
  const r = rootAt(p), r2 = rootAt(p - .06);                         // r2: a moment ago → lag for hair/hem
  const vy = (r.y - rootAt(p - .02).y) / .02;                          // vertical velocity (units / cycle)
  const lean = (13 + 3 * Math.sin(p * 4 * Math.PI + .6)) * D2R;
  const hip = V(0, -r.y);
  const B = q => add(hip, rot(q, lean));                              // body frame → world
  const J = { hip, lean, gx: r.gx, vy, lag: (r.y - r2.y) };
  J.legN = legAt(add(hip, V(.8, 0)), p); J.legF = legAt(add(hip, V(-.8, 0)), p + .5);
  J.sh = B(V(.5, -31)); J.neck = B(V(1.2, -33.5));
  J.head = add(J.neck, rot(V(1.8, -10.5), lean * .35 + .05 * Math.sin(p * 4 * Math.PI - .4)));
  const arm = (q, s) => { const U = 4 - 52 * Math.cos(2 * Math.PI * q), F = U + 92 + 14 * Math.sin(2 * Math.PI * q);
    const sh = add(J.sh, V(s * .6, 0)), el = add(sh, mul(dirA(U + lean / D2R), 15)), wr = add(el, mul(dirA(F + lean / D2R), 13.5)); return { sh, el, wr, F: F + lean / D2R }; };
  J.armN = arm(p + .5, 1); J.armF = arm(p, -1);
  return J;
}

// ── shapes ──
function capsule(p0, p1, w0, w1, bulge = 0) {
  const d = sub(p1, p0), L = Math.hypot(d.x, d.y) || 1e-6, u = mul(d, 1 / L), n = V(-u.y, u.x), p = new Path2D();
  const m = add(p0, mul(d, .4)), wm = (w0 + w1) / 2 + bulge, ang = Math.atan2(n.y, n.x);
  const a0 = add(p0, mul(n, w0)), a1 = add(p1, mul(n, w1)), ca = add(m, mul(n, wm)), cb = add(m, mul(n, -wm)), b0 = add(p0, mul(n, -w0));
  p.moveTo(a0.x, a0.y); p.quadraticCurveTo(ca.x, ca.y, a1.x, a1.y); p.arc(p1.x, p1.y, w1, ang, ang + Math.PI, true);
  p.quadraticCurveTo(cb.x, cb.y, b0.x, b0.y); p.arc(p0.x, p0.y, w0, ang + Math.PI, ang, true); p.closePath(); return p;
}
function blob(pts) { const p = new Path2D(), n = pts.length; p.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    p.bezierCurveTo(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6, p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6, p2.x, p2.y); }
  p.closePath(); return p; }
function poly(pts) { const p = new Path2D(); p.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(q => p.lineTo(q.x, q.y)); p.closePath(); return p; }
function spike(root, tip, w, bend) { const d = sub(tip, root), L = Math.hypot(d.x, d.y), n = V(-d.y / L, d.x / L), m = add(mul(add(root, tip), .5), mul(n, bend)), p = new Path2D();
  p.moveTo(root.x + n.x * w, root.y + n.y * w); p.quadraticCurveTo(m.x + n.x * w * .9, m.y + n.y * w * .9, tip.x, tip.y);
  p.quadraticCurveTo(m.x - n.x * w * .9, m.y - n.y * w * .9, root.x - n.x * w, root.y - n.y * w); p.closePath(); return p; }

// ── palette ──
export const DAN = { skin: '#eeb48c', hair: '#c88a3e', jacket: '#e08a26', jacketD: '#b8661a', pants: '#363c4c', boots: '#5a3a24', glove: '#25252b', pad: '#2c3038', eye: '#5f9a3a', glow: '#ffb340', mouth: '#5a1e26' };

// ── style renderer: every part goes through paint() ──
// st: { name, line, ink, shade: 'none'|'cel'|'tone', rim, light:[x,y], sd, far }
let OFF = null;
function off(c) { if (!OFF || OFF.width !== c.width || OFF.height !== c.height) { OFF = document.createElement('canvas'); OFF.width = c.width; OFF.height = c.height; } return OFF.getContext('2d'); }
let TONE = null;
function tonePattern(g, col) {               // halftone dots (Ben-Day) for the comic style
  const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'); x.fillStyle = col; x.beginPath(); x.arc(4.5, 4.5, 2.6, 0, 7); x.fill();
  const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().rotate(22)); return p; }
export function paint(ctx, paths, col, st, o = {}) {
  const far = o.far, base = far ? mix(col, '#1c1a3a', st.farK ?? .32) : col, m = ctx.getTransform(), k = 1 / Math.hypot(m.a, m.b);
  const lw = (o.lw ?? 1) * st.line * k;
  if (lw > 0) { ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = st.ink; ctx.lineWidth = lw * 2; paths.forEach(p => ctx.stroke(p)); ctx.restore(); }
  if (st.shade === 'none') { ctx.save(); ctx.fillStyle = base; paths.forEach(p => ctx.fill(p)); ctx.restore(); return; }
  const g = off(ctx.canvas); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(m);
  const L = st.light, sd = (o.sd ?? 1) * st.sd, rw = (st.rim && !far ? .55 : 0), rd = st.rimDir || [-1, -.3];
  const shadeCol = mix(base, st.shadeTint || '#3a1d5a', st.shadeK ?? .38);
  g.fillStyle = (st.rim && !far) ? st.rim : shadeCol; paths.forEach(p => g.fill(p));
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = shadeCol; g.save(); g.translate(-rd[0] * rw, -rd[1] * rw); paths.forEach(p => g.fill(p)); g.restore();
  if (st.shade === 'tone') { g.fillStyle = base; g.save(); g.translate(-rd[0] * rw + L[0] * sd, -rd[1] * rw + L[1] * sd); paths.forEach(p => g.fill(p)); g.restore(); }
  else { g.fillStyle = base; g.save(); g.translate(-rd[0] * rw + L[0] * sd, -rd[1] * rw + L[1] * sd); paths.forEach(p => g.fill(p)); g.restore(); }
  if (st.hi && !far && o.hi !== false) { g.fillStyle = mix(base, '#fff6e0', .35); g.save(); g.translate(L[0] * sd * 2.2, L[1] * sd * 2.2); g.globalCompositeOperation = 'source-atop';
    g.save(); paths.forEach(p => g.clip(p)); g.translate(-L[0] * sd * 3.2, -L[1] * sd * 3.2); g.globalCompositeOperation = 'destination-out'; g.restore(); g.restore(); }
  g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g.canvas, 0, 0); ctx.restore();
  if (st.shade === 'tone') {     // dots over the shadow side only: shadow = shape minus shape shifted towards light
    ctx.save(); const sh = new Path2D(); paths.forEach(p => sh.addPath(p)); ctx.clip(sh);
    const g2 = off(ctx.canvas); g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, g2.canvas.width, g2.canvas.height);
    g2.fillStyle = tonePattern(g2, mix(base, '#200a20', .55)); g2.fillRect(0, 0, g2.canvas.width, g2.canvas.height);
    g2.globalCompositeOperation = 'destination-out'; g2.fillStyle = '#000'; g2.setTransform(m); g2.translate(L[0] * sd * 1.0, L[1] * sd * 1.0); paths.forEach(p => g2.fill(p)); g2.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g2.canvas, 0, 0); ctx.restore();
  }
}
function stroke(ctx, pts, w, col, st) { const m = ctx.getTransform(), k = 1 / Math.hypot(m.a, m.b); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w * k * (st.lineK ?? 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); if (pts.length === 3) ctx.quadraticCurveTo(pts[1].x, pts[1].y, pts[2].x, pts[2].y); else pts.slice(1).forEach(q => ctx.lineTo(q.x, q.y)); ctx.stroke(); ctx.restore(); }

// ── draw Dan ──
function leg(ctx, L, st, far, C) {
  const th = capsule(L.hip, L.kn, 4.6, 3.6, .6), sh = capsule(L.kn, L.an, 3.6, 2.6, .5);
  paint(ctx, [th, sh], C.pants, st, { far });
  paint(ctx, [blob([add(L.kn, V(-2.4, -2.6)), add(L.kn, V(3.4, -2.2)), add(L.kn, V(3.6, 2.6)), add(L.kn, V(-2.2, 2.8))])], C.pad, st, { far, lw: .8, sd: .5 });
  // boot: shaft + sole, rotated by foot angle
  const a = (L.f) * D2R, B = q => add(L.an, rot(q, a));
  const boot = blob([B(V(-3.4, -5.2)), B(V(3.0, -5.2)), B(V(3.4, -.8)), B(V(8.6, 0)), B(V(9.4, 2.4)), B(V(8.2, 3.6)), B(V(-3.4, 3.6)), B(V(-4.0, .6))]);
  paint(ctx, [boot], C.boots, st, { far, sd: .7 });
  stroke(ctx, [B(V(-3.6, 3.1)), B(V(8.6, 3.1))], 2.2, mix(C.boots, '#000000', .6), st);
}
function arm(ctx, A, st, far, C) {
  const up = capsule(A.sh, A.el, 3.4, 2.7, .4), mid = add(A.sh, mul(sub(A.el, A.sh), .55));
  paint(ctx, [capsule(mid, A.el, 2.8, 2.5, .2), capsule(A.el, A.wr, 2.5, 2.0, .3)], C.skin, st, { far, sd: .6 });
  paint(ctx, [capsule(add(A.sh, V(0, -1)), mid, 4.4, 3.8, .3)], C.jacket, st, { far, sd: .8 });          // short sleeve
  const fa = A.F * D2R, F = q => add(A.wr, rot(q, -fa));                                                 // fist (glove)
  paint(ctx, [blob([F(V(-3, -.5)), F(V(3, -.5)), F(V(3.4, 3.2)), F(V(2.4, 6.0)), F(V(-2.4, 6.0)), F(V(-3.4, 3.2))])], C.glove, st, { far, sd: .5 });
}
function head(ctx, J, st, C, t) {
  const hc = J.head, a = J.lean * .35, H = q => add(hc, rot(q, a));
  const lag = J.lag;
  // back hair (behind the skull)
  const spikesBack = [[V(-6, -6), V(-17, -9), 2.6], [V(-7, -1), V(-17, 1.5), 2.4], [V(-5, 3), V(-13, 8), 2.0], [V(-3, -8.5), V(-13, -15), 2.4]];
  paint(ctx, spikesBack.map(([r, tp, w]) => spike(H(r), H(add(tp, V(0, lag * .9 + Math.sin(t * 9) * .3))), w, .8)), mix(C.hair, '#5a3a20', .15), st, { sd: .6 });
  // neck
  paint(ctx, [capsule(J.neck, add(hc, rot(V(-.5, 5), a)), 2.6, 2.4)], C.skin, st, { sd: .8 });
  // skull + face profile (one silhouette)
  const skull = new Path2D(); const sc = H(V(-.6, -1)); skull.arc(sc.x, sc.y, 9.4, 0, 7);
  const face = blob([H(V(3, -8)), H(V(7.4, -5.0)), H(V(8.2, -1.4)), H(V(9.8, 1.4)), H(V(8.4, 2.6)), H(V(8.6, 4.0)), H(V(7.6, 7.0)), H(V(4.0, 8.8)), H(V(-1.5, 7.2)), H(V(-4, 2))]);
  paint(ctx, [skull, face], C.skin, st, { sd: .9 });
  // ear
  paint(ctx, [blob([H(V(-2.6, -1.6)), H(V(.2, -1.2)), H(V(.4, 2.6)), H(V(-2.2, 3.4)), H(V(-3.4, 1))])], C.skin, st, { lw: .7, sd: .4 });
  // blush
  if (st.shade !== 'tone') { ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#ff6a6a'; const b = H(V(4.6, 3.2)); ctx.beginPath(); ctx.ellipse(b.x, b.y, 2.2, 1.1, a, 0, 7); ctx.fill(); ctx.restore(); }
  // eye (anime profile wedge)
  const e = H(V(5.6, -.4)), blink = (t % 3.1) < .08 ? .15 : 1;
  const white = poly([H(V(3.6, -2.4)), H(V(7.2, -2.0 * blink)), H(V(6.6, 1.6 * blink)), H(V(3.8, 1.8 * blink))]);
  ctx.save(); ctx.fillStyle = '#fbfaf6'; ctx.fill(white); ctx.clip(white);
  ctx.fillStyle = C.eye; ctx.beginPath(); ctx.ellipse(e.x + .5, e.y, 1.7, 2.6, a, 0, 7); ctx.fill();
  ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.ellipse(e.x + .7, e.y + .2, .8, 1.4, a, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(e.x + 1.1, e.y - .9, .55, 0, 7); ctx.fill(); ctx.restore();
  stroke(ctx, [H(V(3.2, -2.6)), H(V(5.6, -3.0)), H(V(7.6, -2.1))], 2.0 * (st.line > 0 ? 1 : .8), '#1a1220', st);              // upper lid
  stroke(ctx, [H(V(3.0, -5.0)), H(V(5.4, -6.0)), H(V(7.8, -5.0))], 3.0, mix(C.hair, '#3a2010', .5), st);              // brow (determined)
  // mouth: open grin while running (breathing)
  const mo = poly([H(V(6.0, 4.2)), H(V(8.6, 3.8)), H(V(8.2, 5.6)), H(V(6.4, 5.6))]);
  ctx.save(); ctx.fillStyle = C.mouth; ctx.fill(mo); ctx.restore(); stroke(ctx, [H(V(5.8, 4.1)), H(V(8.7, 3.7))], 1.0, '#1a1220', st);
  // front hair: spikes swept back, lagging the bob (follow-through)
  const L2 = lag * 1.3;
  const spikes = [[V(4, -8), V(9.5, -13), 2.6, -.4], [V(1, -9.5), V(3, -17.5 + L2), 3.0, -1], [V(-2.5, -9.6), V(-6.5, -18 + L2), 3.0, -1], [V(-5.5, -8), V(-13, -14 + L2), 2.8, -.8],
    [V(5.6, -6.5), V(10.6, -7.2), 1.8, .5], [V(3.5, -7.5), V(7.2, -3.4), 1.8, .4]];
  const cap = blob([H(V(-9.2, -2)), H(V(-8.8, -7)), H(V(-4.5, -10.8)), H(V(1.5, -11.4)), H(V(6.2, -9.0)), H(V(7.8, -5.6)), H(V(4.5, -6.2)), H(V(0, -6.4)), H(V(-3.4, -4.2)), H(V(-6.4, -.4))]);
  paint(ctx, [cap, ...spikes.map(([r, tp, w, b]) => spike(H(r), H(tp), w, b))], C.hair, st, { sd: .8 });
  if (st.hi) { ctx.save(); ctx.globalAlpha = .55; stroke(ctx, [H(V(-5, -8.6)), H(V(-1, -10.4)), H(V(3, -9.8))], 1.6, mix(C.hair, '#fff6e0', .6), st); ctx.restore(); }
}
export function drawDan(ctx, J, st, t, C = DAN) {
  arm(ctx, J.armF, st, true, C);
  leg(ctx, J.legF, st, true, C);
  // pants seat + torso (jacket)
  const B = q => add(J.hip, rot(q, J.lean));
  paint(ctx, [blob([B(V(-6.6, -3)), B(V(5.6, -3)), B(V(6.4, 3.4)), B(V(.6, 5.2)), B(V(-6.8, 3.6))])], C.pants, st, { sd: .7 });
  const hem = J.lag * .5;
  const torso = blob([B(V(-6.4, 1.5 + hem)), B(V(-7.2, -9)), B(V(-7.8, -22)), B(V(-5.4, -31)), B(V(.6, -34.6)), B(V(5.6, -31.5)), B(V(8.2, -23)), B(V(7.0, -11)), B(V(6.8, 1.5 + hem))]);
  paint(ctx, [torso], C.jacket, st, { sd: 1.1 });
  stroke(ctx, [B(V(5.2, -31)), B(V(5.8, -18)), B(V(5.2, 0))], 1.4, C.jacketD, st);                         // zip seam
  const belt = blob([B(V(-6.8, -2.2)), B(V(7.0, -2.2)), B(V(7.2, .8)), B(V(-7.0, .8))]); paint(ctx, [belt], '#2a2420', st, { lw: .7, sd: .4 });
  if (st.glowLine) { ctx.save(); ctx.shadowColor = C.glow; ctx.shadowBlur = 10; stroke(ctx, [B(V(-6.0, -8)), B(V(-6.6, -21)), B(V(-4.6, -29))], 1.2, C.glow, st); ctx.restore(); }
  paint(ctx, [blob([B(V(-3, -33.6)), B(V(2.6, -35.4)), B(V(5.2, -32.2)), B(V(1.4, -31)), B(V(-2.6, -31.4))])], C.jacketD, st, { lw: .8, sd: .4 });   // collar
  leg(ctx, J.legN, st, false, C);
  head(ctx, J, st, C, t);
  arm(ctx, J.armN, st, false, C);
}

// ── the three styles ──
export const STYLES = {
  flat: { name: 'Плоский мульт', sub: 'тонкий контур, без теней — как Cartoon Network / Kurzgesagt', line: 1.4, ink: '#1e1a2a', shade: 'none', twos: false },
  anime: { name: 'Аниме cel-shade', sub: 'двухтоновые тени, контровой свет, блик на волосах — объём при повороте', line: 1.9, ink: '#1a1220', shade: 'cel',
    light: [.75, -.66], sd: 3.4, rim: '#ffd88a', rimDir: [-1, -.25], hi: true, shadeTint: '#3a1d5a', shadeK: .4, glowLine: true, twos: false },
  comic: { name: 'Комикс / «Spider-Verse»', sub: 'жирный контур, растровые точки, анимация «на двойках» (12 к/с)', line: 3.2, ink: '#0e0a14', shade: 'tone',
    light: [.75, -.66], sd: 2.4, shadeK: .18, twos: true, farK: .25 },
};
