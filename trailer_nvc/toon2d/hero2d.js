// «Протокол: Аргус» — 2D cartoon humans (the seven partners).
// Vector rig drawn with Canvas2D: pelvis → spine → neck → head; shoulder → upper arm → elbow → forearm → wrist → palm → 5 fingers × 3 phalanges;
// hip → thigh → knee → shin → ankle → foot. Cel shading (base / shade / rim in the AI's colour), ink outline, expressive faces, hair from locks.
// Units: 1 u ≈ 1.86 cm on the tallest hero; feet at (0,0), y grows downward like canvas.

export const INK = '#1a1220';
const D2R = Math.PI / 180;
let OFF = null;                                     // offscreen canvas for cel-shaded parts
function off(ctx) { const c = ctx.canvas; if (!OFF || OFF.width !== c.width || OFF.height !== c.height) { OFF = document.createElement('canvas'); OFF.width = c.width; OFF.height = c.height; } return OFF.getContext('2d'); }

// ---------- colour helpers ----------
function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
function rgb(a) { return `rgb(${a.map(v => Math.max(0, Math.min(255, v | 0))).join(',')})`; }
export function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const shadeOf = (c, k = .28, tint = '#3a2a6a') => mix(c, tint, k);

// ---------- cel-shaded part: union of paths, ink outline, base + shade + rim ----------
// paths are in the current transform of ctx; S = px per unit (for line widths)
function part(ctx, paths, base, o = {}) {
  const S = o.S || 1, lw = (o.lw ?? 1.1) * S * .4, shade = o.shade || shadeOf(base), rim = o.rim, m = ctx.getTransform();
  // outline: stroke every path twice as wide, the fill covers the inner halves → one clean outline around the union
  if (lw > 0) { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = o.ink || INK; ctx.lineWidth = lw * 2 / Math.hypot(m.a, m.b); paths.forEach(p => ctx.stroke(p)); ctx.restore(); }
  const g = off(ctx); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(m);
  const k = 1 / Math.hypot(m.a, m.b);                // device px → units
  const L = o.light || [-1, -1.15], sd = (o.sd ?? 2.2) * S * k * .42, rw = (o.rw ?? 1.3) * S * k * .3, rimDir = o.rimDir || [1, -.15];
  g.globalCompositeOperation = 'source-over'; g.fillStyle = rim || shade; paths.forEach(p => g.fill(p));
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = shade; g.save(); g.translate(-rimDir[0] * rw, -rimDir[1] * rw); paths.forEach(p => g.fill(p)); g.restore();
  g.fillStyle = base; g.save(); g.translate(-rimDir[0] * rw + L[0] * sd * .7, -rimDir[1] * rw + L[1] * sd); paths.forEach(p => g.fill(p)); g.restore();
  if (o.hi) { g.fillStyle = o.hi; g.save(); g.translate(-rimDir[0] * rw + L[0] * sd * 1.6 - 0, -rimDir[1] * rw + L[1] * sd * 2.2); g.globalAlpha = .0; g.restore(); }
  if (o.after) o.after(g);
  g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g.canvas, 0, 0); ctx.restore();
}

// ---------- geometry helpers ----------
const V = (x, y) => ({ x, y });
const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
const dirA = a => V(Math.sin(a * D2R), Math.cos(a * D2R));          // 0° = down, +° = towards +x
const perp = d => V(-d.y, d.x);
// tapered limb with a muscle bulge: p0 → p1, half widths w0, w1, bulge at t
function limb(p0, p1, w0, w1, bulge = 0, bt = .35, cap0 = true, cap1 = true) {
  const d = sub(p1, p0), L = Math.hypot(d.x, d.y) || 1e-6, u = mul(d, 1 / L), n = perp(u), p = new Path2D();
  const wm = (w0 * (1 - bt) + w1 * bt) + bulge;
  const a0 = add(p0, mul(n, w0)), a1 = add(p1, mul(n, w1)), b1 = add(p1, mul(n, -w1)), b0 = add(p0, mul(n, -w0));
  const ca = add(add(p0, mul(d, bt)), mul(n, wm)), cb = add(add(p0, mul(d, bt)), mul(n, -wm * .92));
  p.moveTo(a0.x, a0.y); p.quadraticCurveTo(ca.x, ca.y, a1.x, a1.y);
  const ang = Math.atan2(n.y, n.x);
  if (cap1) p.arc(p1.x, p1.y, w1, ang, ang + Math.PI, true); else p.lineTo(b1.x, b1.y);
  p.quadraticCurveTo(cb.x, cb.y, b0.x, b0.y);
  if (cap0) p.arc(p0.x, p0.y, w0, ang + Math.PI, ang + 2 * Math.PI, true);
  p.closePath(); return p;
}
function blob(pts, close = true) {                      // smooth closed curve through points (Catmull-Rom → bezier)
  const p = new Path2D(), n = pts.length; p.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < (close ? n : n - 1); i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    p.bezierCurveTo(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6, p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6, p2.x, p2.y); }
  if (close) p.closePath(); return p;
}
const P = a => a.map(([x, y]) => V(x, y));
function line(ctx, pts, w, col = INK, S = 1) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w * S / Math.hypot(ctx.getTransform().a, ctx.getTransform().b); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else if (pts.length === 4) ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); else pts.slice(1).forEach(q => ctx.lineTo(q[0], q[1])); ctx.stroke(); ctx.restore(); }

// ---------- the rig ----------
// spec: proportions + look; pose: angles in degrees. Arms/legs use a mirrored frame: 0° = down, + = away from the body (outward), 180° = up.
// side 'R' = character's right = screen left (front view).
export function solve(spec, pose) {
  const s = spec, J = {};
  const hipY = -50 * s.leg, pelvis = V(pose.shift || 0, hipY + (pose.dip || 0));
  J.pelvis = pelvis;
  const tilt = (pose.torso || 0) * D2R;
  const rotP = (q) => { const dx = q.x, dy = q.y; return add(pelvis, V(dx * Math.cos(tilt) - dy * Math.sin(tilt), dx * Math.sin(tilt) + dy * Math.cos(tilt))); };
  const torsoL = 28 * s.torso;
  J.chest = rotP(V(0, -torsoL * .72)); J.neck = rotP(V(0, -torsoL - 2.2)); J.waist = rotP(V(0, -torsoL * .3));
  for (const side of ['R', 'L']) {
    const sx = side === 'R' ? -1 : 1, A = pose['arm' + side], Lg = pose['leg' + side];
    J['sh' + side] = rotP(V(sx * s.sh, -torsoL + 1.2 + (pose['shrug' + side] || 0)));
    const ua = (a) => V(Math.sin(a * D2R) * sx, Math.cos(a * D2R));
    J['el' + side] = add(J['sh' + side], mul(ua(A.u + (pose.torso || 0) * sx), 15.5 * s.arm * (A.uk ?? 1)));
    J['wr' + side] = add(J['el' + side], mul(ua(A.f + (pose.torso || 0) * sx), 14 * s.arm * (A.fk ?? 1)));
    J['ha' + side] = A.h ?? A.f;
    J['hip' + side] = add(pelvis, V(sx * s.hip, 0));
    J['kn' + side] = add(J['hip' + side], mul(ua(Lg.t), 23 * s.leg * (Lg.tk ?? 1)));
    J['an' + side] = add(J['kn' + side], mul(ua(Lg.s), 23.5 * s.leg * (Lg.sk ?? 1)));
    J['ua' + side] = A.u; J['fa' + side] = A.f; J['sx' + side] = sx;
  }
  // feet stay on the ground unless lifted
  const g = Math.max(J.anR.y, J.anL.y), lift = -3.6;
  if (!pose.air) { const dy = lift - g; for (const k in J) if (J[k] && J[k].y !== undefined) J[k] = V(J[k].x, J[k].y + dy); }
  J.head = add(J.neck, V((pose.headX || 0), -9.2 * s.headK));
  return J;
}

// ---------- hands: palm + 4 fingers × 3 phalanges + thumb × 3, each joint bends on its own ----------
// presets: bends in degrees for [index, middle, ring, pinky] × [knuckle, middle joint, tip joint], thumb [base, mid, tip]
export const HAND = {
  relaxed: { f: [[14, 20, 12], [18, 24, 14], [22, 28, 16], [26, 30, 18]], th: [-4, -10, -6] },
  open:    { f: [[-4, 2, 2], [-2, 2, 2], [0, 2, 2], [2, 2, 2]], th: [-35, 5, 5], spread: 11 },
  fist:    { f: [[88, 102, 70], [90, 104, 70], [92, 104, 70], [94, 104, 70]], th: [-18, -55, -25] },
  point:   { f: [[0, 0, 0], [90, 104, 70], [92, 104, 70], [94, 104, 70]], th: [-18, -55, -25] },
  thumb:   { f: [[88, 102, 70], [90, 104, 70], [92, 104, 70], [94, 104, 70]], th: [-75, -8, -5], thumbUp: true },
  grip:    { f: [[60, 72, 40], [62, 72, 42], [64, 74, 44], [66, 76, 46]], th: [-10, -35, -15] },
  peace:   { f: [[-4, 2, 2], [4, 2, 2], [92, 104, 70], [94, 104, 70]], th: [-15, -50, -25], spread: 12 },
};
export function drawHand(ctx, spec, J, side, mode, col, o) {
  const sx = J['sx' + side], ang = J['ha' + side], wr = J['wr' + side], S = o.S, A = o.arm || {};
  const H = typeof mode === 'string' ? HAND[mode] : mode, hs = spec.hand, face = A.view === 'face' || mode === 'open' || mode === 'peace';
  const u = V(Math.sin(ang * D2R) * sx, Math.cos(ang * D2R));
  // palm side: for a side-view hand the fingers curl towards the body front / midline; mirror for the other hand
  let n = perp(u); const want = A.palm ?? -sx; if (n.x * want < 0 || (Math.abs(n.x) < .15 && n.y > 0)) n = mul(n, -1);
  const at = (a, b) => add(add(wr, mul(u, a)), mul(n, b));
  const palmL = 4.2 * hs, palmW = (face ? 2.2 : 1.55) * hs;
  const skinC = o.skin, gloveC = o.glove, fingerless = o.fingerless, full = o.full;
  const palmCol = (full || fingerless) ? gloveC : skinC, tipCol = full ? gloveC : skinC;
  const lens = [[2.3, 1.55, 1.2], [2.55, 1.7, 1.25], [2.35, 1.6, 1.2], [1.9, 1.3, 1.05]].map(r => r.map(v => v * hs)), wd = [.62, .66, .62, .54].map(v => v * hs);
  const base = Math.atan2(u.y, u.x), curlSign = Math.sign(u.x * n.y - u.y * n.x) || 1;      // + rotates u towards n
  const fingers = [];
  for (let f = 0; f < 4; f++) {
    let p, a = base;
    if (face) { const off = (f - 1.5) / 1.5; p = at(palmL - .15, -off * palmW * .78); a += -off * (H.spread || 4) * D2R * curlSign * 0 + off * (H.spread || 4) * D2R * -curlSign; }
    else { p = at(palmL - .3 - f * .12, (.5 - f * .3) * palmW * .5); a += (f - 1.5) * -2 * D2R * curlSign; }
    const segs = [];
    for (let k = 0; k < 3; k++) {
      const bend = H.f[f][k] * D2R;
      let L = lens[f][k];
      if (face) L *= Math.max(.25, Math.cos(bend * .9)); else a += bend * curlSign;      // face-on: curl foreshortens; side: it rotates
      const q = add(p, V(Math.cos(a) * L, Math.sin(a) * L)); segs.push([p, q, wd[f] * (1 - k * .1)]); p = q;
    }
    fingers.push(segs);
  }
  // thumb: from the palm root on the palm side; thumbs-up points to the sky
  let ta = base + (face ? 42 : 24) * D2R * curlSign, tp = at(palmL * .22, palmW * .8);
  const tsegs = [];
  for (let k = 0; k < 3; k++) { const L = [1.55, 1.25, 1.05][k] * hs;
    if (H.thumbUp) ta = k === 0 ? Math.atan2(-1, sx * .25) : ta; else ta += H.th[k] * D2R * curlSign;
    const q = add(tp, V(Math.cos(ta) * L, Math.sin(ta) * L)); tsegs.push([tp, q, [.82, .76, .7][k] * hs]); tp = q; }
  const palm = blob([at(-.3, palmW * .7), at(palmL * .5, palmW * 1.02), at(palmL, palmW * .9), at(palmL + .2, 0), at(palmL, -palmW * .9), at(palmL * .5, -palmW * 1.02), at(-.3, -palmW * .7)]);
  const op = { S, rim: o.rim, lw: .9, sd: 1.0, rw: .8 };
  const fp = (segs, from = 0, to = 3) => segs.slice(from, to).map(([a, b, w]) => limb(a, b, w, w * .93));
  // back fingers (side view: ring + pinky are behind the palm)
  const order = face ? [0, 1, 2, 3] : [3, 2, 1, 0];
  if (!face) order.slice(0, 2).forEach(f => { if (fingerless) part(ctx, fp(fingers[f], 0, 1), gloveC, op); part(ctx, fp(fingers[f], fingerless ? 1 : 0), tipCol, op); });
  part(ctx, [palm], palmCol, { ...op, sd: 1.3 });
  if (fingerless) { const cuff = limb(at(-.4, 0), at(palmL * .15, 0), palmW * .95, palmW * 1.0, 0, .5, false, false); part(ctx, [cuff], mix(gloveC, '#000000', .25), { ...op, lw: .7 }); }
  (face ? order : order.slice(2)).forEach(f => { if (fingerless) part(ctx, fp(fingers[f], 0, 1), gloveC, op); part(ctx, fp(fingers[f], fingerless ? 1 : 0), tipCol, op); });
  part(ctx, fp(tsegs, 0, 1), palmCol, op); part(ctx, fp(tsegs, 1), tipCol, op);
  // nails / knuckle creases
  if (!full) fingers.concat([tsegs]).forEach(segs => { const [a, b, w] = segs[2]; const m = add(a, mul(sub(b, a), .62)), d = mul(sub(b, a), 1 / (Math.hypot(b.x - a.x, b.y - a.y) || 1)), nn = perp(d);
    line(ctx, [[m.x + nn.x * w * .5, m.y + nn.y * w * .5], [m.x - nn.x * w * .5, m.y - nn.y * w * .5]], .22, shadeOf(skinC, .45, '#6a2a3a'), S); });
}

// ---------- head ----------
function drawHead(ctx, spec, pose, J, o) {
  const s = spec, F = s.face, S = o.S, hk = s.headK, turn = pose.turn || 0, tilt = (pose.headTilt || 0) * D2R;
  ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(tilt); ctx.scale(hk, hk);
  const skin = s.skin, sk2 = shadeOf(skin, .3, '#8a3a5a'), rim = o.rim;
  const tx = turn * 1.3;
  // back hair (behind head/neck)
  if (s.hair.back) s.hair.back(ctx, { part, S, V, P, blob, limb, line, col: s.hair.col, rim, turn, mix });
  // ears
  const ear = x => blob(P([[x * 6.05, -.6], [x * 7.3, -.2], [x * 7.5, 2.0], [x * 6.6, 3.9], [x * 5.6, 3.6]]));
  part(ctx, [ear(-1), ear(1)], skin, { S, shade: sk2, rim, lw: .9, sd: .9 });
  // head shape
  const fem = s.fem, jw = F.jaw ?? (fem ? 4.3 : 5.0), cw = F.cheek ?? 6.3, chin = F.chin ?? (fem ? 8.3 : 8.6);
  const head = blob(P([[0, -8.9], [4.8, -7.6], [6.5, -4], [cw, 0.4], [cw - .4, 3.2], [jw + .2, 6.1], [1.9, chin - .1], [0, chin + .15], [-1.9, chin - .1], [-jw - .2, 6.1], [-cw + .4, 3.2], [-cw, 0.4], [-6.5, -4], [-4.8, -7.6]]));
  part(ctx, [head], skin, { S, shade: sk2, rim, lw: 1.05, sd: 1.5, rw: 1.0 });
  // soft cheek blush + jaw shadow
  ctx.save(); ctx.clip(head);
  ctx.globalAlpha = .11; ctx.fillStyle = '#ff5a6a'; for (const x of [-3.8, 3.8]) { ctx.beginPath(); ctx.ellipse(x + tx * .6, 4.0, 1.5, .8, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore();
  if (s.stubble) { ctx.save(); ctx.clip(head); ctx.globalAlpha = s.stubble; ctx.fillStyle = s.hair.col; const st = blob(P([[-jw - .5, 3.2], [-2.5, 5.0 + 0], [0, 5.6], [2.5, 5.0], [jw + .5, 3.2], [jw + .6, 6.2], [1.9, chin + .5], [-1.9, chin + .5], [-jw - .6, 6.2]])); ctx.fill(st); ctx.globalAlpha = 1; ctx.restore(); }
  // eyes
  const ex = 2.75, ey = 1.35, eW = F.eyeW ?? (fem ? 1.85 : 1.7), eH = F.eyeH ?? (fem ? 1.28 : 1.08);
  for (const sd of [-1, 1]) {
    const cx = sd * ex + tx * (sd === Math.sign(turn) ? .8 : 1), sq = 1 - Math.max(0, -turn * sd) * .25;
    ctx.save(); ctx.translate(cx, ey); ctx.scale(sq, 1);
    const top = F.lid ?? 0;
    const eye = new Path2D(); eye.moveTo(-eW, .15); eye.bezierCurveTo(-eW * .6, -eH * (1.15 - top), eW * .55, -eH * (1.2 - top), eW, -.1 + sd * 0); eye.bezierCurveTo(eW * .6, eH * .85, -eW * .55, eH * .9, -eW, .15); eye.closePath();
    ctx.fillStyle = '#fbfbff'; ctx.fill(eye);
    ctx.save(); ctx.clip(eye);
    const ix = (F.look ?? 0) * .5 + turn * .35, iy = (F.lookY ?? 0) * .45, ir = F.iris ?? 1.05;
    const gr = ctx.createRadialGradient(ix, iy - .2, .1, ix, iy + .1, ir); gr.addColorStop(0, mix(s.eye, '#ffffff', .25)); gr.addColorStop(.75, s.eye); gr.addColorStop(1, mix(s.eye, '#000000', .55));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ix, iy + .05, ir, 0, 7); ctx.fill();
    ctx.fillStyle = '#0a0608'; ctx.beginPath(); ctx.arc(ix, iy + .1, ir * .48, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(40,20,60,.28)'; ctx.fillRect(-eW, -eH * 1.2, eW * 2, eH * .55);                       // upper-lid shadow
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix + .38, iy - .35, .3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix - .35, iy + .42, .13, 0, 7); ctx.fill();
    ctx.restore();
    // lids: heavy upper line + lashes, thin lower line
    line(ctx, [[-eW - .1, .2], [-eW * .55, -eH * (1.18 - top)], [eW * .5, -eH * (1.22 - top)], [eW + .15, -.15]], fem ? .75 : .6, INK, S);
    if (fem) { line(ctx, [[eW + .05, -.15], [eW + .6, -.55]], .5, INK, S); line(ctx, [[eW * .55, -eH * 1.0], [eW * .85, -eH * 1.35]], .35, INK, S); }
    line(ctx, [[-eW * .6, eH * .72], [0, eH * .95], [eW * .6, eH * .65]], .28, shadeOf(skin, .5, '#5a2030'), S);
    ctx.restore();
    // brow
    const by = F.browY ?? -1.15, ba = (F.brow ?? 0) * sd, bw = F.browW ?? (fem ? .55 : .85);
    ctx.save(); ctx.translate(cx, by); ctx.scale(sq, 1);
    const br = new Path2D(); br.moveTo(-sd * 2.1, .35 + ba * -.4); br.quadraticCurveTo(sd * -.3, -.55 - bw * .3, sd * 2.0, -.05 + ba * .5); br.quadraticCurveTo(sd * -.2, -.55 + bw * .9, -sd * 2.1, .35 + ba * -.4 + bw * .5); br.closePath();
    ctx.fillStyle = s.brow || s.hair.col; ctx.fill(br); ctx.restore();
  }
  // nose
  const nx = tx * 1.1;
  line(ctx, [[nx + .25, 1.6], [nx + .75, 3.6], [nx + .1, 4.35]], .38, shadeOf(skin, .55, '#6a2a3a'), S);
  ctx.fillStyle = shadeOf(skin, .22, '#8a3a5a'); ctx.beginPath(); ctx.ellipse(nx - .35, 4.15, .8, .38, 0, 0, 7); ctx.fill();
  if (s.beard) s.beard(ctx, { part, S, V, P, blob, line, col: s.hair.col, rim, mix });
  // mouth by expression
  const my = 6.0, mx = tx * .9, M = F.mouth || 'smile';
  if (M === 'smile') { line(ctx, [[mx - 1.6, my - .25], [mx, my + .75], [mx + 1.7, my - .35]], .5, INK, S); line(ctx, [[mx - .6, my + 1.35], [mx + .6, my + 1.35]], .3, shadeOf(skin, .4, '#6a2a3a'), S); }
  if (M === 'smirk') { line(ctx, [[mx - 1.3, my + .1], [mx + .2, my + .45], [mx + 1.6, my - .45]], .5, INK, S); line(ctx, [[mx + 1.45, my - .2], [mx + 1.75, my - .6]], .3, INK, S); }
  if (M === 'calm') { line(ctx, [[mx - 1.2, my + .2], [mx, my + .45], [mx + 1.2, my + .15]], .48, INK, S); }
  if (M === 'grin' || M === 'open') {
    const mo = new Path2D(); mo.moveTo(mx - 2.1, my - .35); mo.quadraticCurveTo(mx, my + (M === 'grin' ? .2 : -.1), mx + 2.1, my - .45); mo.quadraticCurveTo(mx + .3, my + 3.0, mx - 2.1, my - .35); mo.closePath();
    ctx.fillStyle = '#4a1420'; ctx.fill(mo); ctx.save(); ctx.clip(mo); ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - 2.2, my - 1, 4.4, 1.25); ctx.fillStyle = '#d8606a'; ctx.beginPath(); ctx.ellipse(mx + .1, my + 2.3, 1.3, .8, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.lineWidth = .5 * S / Math.hypot(ctx.getTransform().a, ctx.getTransform().b); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(mo); ctx.restore(); }
  if (s.lips) { ctx.fillStyle = s.lips; ctx.globalAlpha = .55; ctx.beginPath(); ctx.ellipse(mx, my + .95, 1.1, .42, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  // front hair
  s.hair.front(ctx, { part, S, V, P, blob, limb, line, col: s.hair.col, rim, turn, mix, shadeOf });
  // neural link at the right temple (screen-left)
  if (!s.noLink) { const lx = -6.1, ly = -1.2; ctx.save(); ctx.shadowColor = s.glow; ctx.shadowBlur = 14 * S / 6;
  ctx.fillStyle = '#2a2c34'; ctx.beginPath(); ctx.ellipse(lx, ly, .75, 1.05, 0, 0, 7); ctx.fill(); ctx.lineWidth = .3 * S / Math.hypot(ctx.getTransform().a, ctx.getTransform().b); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = s.glow; ctx.beginPath(); ctx.arc(lx, ly, .38, 0, 7); ctx.fill();
  ctx.strokeStyle = s.glow; ctx.lineWidth = .22 * S / Math.hypot(ctx.getTransform().a, ctx.getTransform().b); ctx.beginPath(); ctx.moveTo(lx + .3, ly - .8); ctx.quadraticCurveTo(lx + 1.4, ly - 2.2, lx + 2.8, ly - 2.0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx + .1, ly + .9); ctx.quadraticCurveTo(lx + .6, ly + 2.4, lx + 1.0, ly + 3.0); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// ---------- full character ----------
export function drawHero(ctx, spec, pose, o = {}) {
  const s = spec, J = solve(s, pose), S = o.S || 6, rim = o.rim || s.glow, O = s.outfit;
  const op = { S, rim };
  const sideOrder = pose.front === 'L' ? ['R', 'L'] : ['L', 'R'];
  // ground shadow
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(J.pelvis.x, 0, 13 * s.hip / 6, 2.2, 0, 0, 7); ctx.fill(); ctx.restore();
  // legs (pants) + boots
  const legW = s.limb * (O.cargo ? 1.08 : 1);
  for (const side of sideOrder) {
    const hip = J['hip' + side], kn = J['kn' + side], an = J['an' + side], sx = J['sx' + side];
    const th = limb(add(hip, V(-sx * .4, -1)), kn, 3.9 * legW, 2.8 * legW, .4, .3), sh = limb(kn, an, 2.8 * legW, 2.2 * legW, .35, .3);
    part(ctx, [th, sh], O.pants, { ...op, sd: 2.0 });
    // knee pad / cargo pocket
    if (O.kneepad) part(ctx, [blob(P([[kn.x - 2.6, kn.y - 2.2], [kn.x + 2.6, kn.y - 2.2], [kn.x + 2.4, kn.y + 2.6], [kn.x - 2.4, kn.y + 2.6]]))], O.kneepad, { ...op, lw: .8, sd: 1 });
    if (O.cargo) { const m = add(hip, mul(sub(kn, hip), .55)); part(ctx, [blob(P([[m.x + sx * 1.2, m.y - 2.6], [m.x + sx * 4.4, m.y - 2.4], [m.x + sx * 4.3, m.y + 2.6], [m.x + sx * 1.3, m.y + 2.8]]))], shadeOf(O.pants, .12), { ...op, lw: .7, sd: .8 }); }
    // boot: shaft + toe
    const fdir = sx * (pose['leg' + side].toe ?? 1);
    const tx2 = an.x + fdir * .9; const boot = blob(P([[an.x - 2.8, an.y - 5.5], [an.x + 2.8, an.y - 5.5], [an.x + 3.0, an.y + .2], [tx2 + 3.6, an.y + 1.6], [tx2 + 3.4, an.y + 3.5], [tx2, an.y + 3.8], [tx2 - 3.4, an.y + 3.5], [tx2 - 3.6, an.y + 1.6], [an.x - 3.0, an.y + .2]]));
    part(ctx, [boot], O.boots, { ...op, sd: 1.4 });
    line(ctx, [[tx2 - 3.5, an.y + 3.3], [tx2, an.y + 3.65], [tx2 + 3.5, an.y + 3.3]], 1.1, mix(O.boots, '#000000', .55), S);
    line(ctx, [[an.x - 2.9, an.y - 4.2], [an.x + 2.9, an.y - 4.2]], .5, mix(O.boots, '#ffffff', .15), S);
  }
  // torso
  const sh = s.sh, nk = J.neck, ch = J.chest, pv = J.pelvis, wst = J.waist, hw = s.hip + 2.8, cw = sh - (s.fem ? 1.6 : .4), ww = s.fem ? s.hip + .2 : s.hip + 1.4;
  const torso = blob([add(nk, V(-2.6, .4)), add(J.shR, V(-.5, .2)), add(J.shR, V(-1.6, 3.4)), add(ch, V(-cw, 1.6)), add(wst, V(-ww, 0)), add(pv, V(-hw, 1.2)), add(pv, V(0, 2.6)), add(pv, V(hw, 1.2)), add(wst, V(ww, 0)), add(ch, V(cw, 1.6)), add(J.shL, V(1.6, 3.4)), add(J.shL, V(.5, .2)), add(nk, V(2.6, .4))]);
  // neck first (behind collar)
  part(ctx, [limb(add(nk, V(0, 1.5)), add(nk, V(0, -5.5)), 2.5 * s.neck, 2.3 * s.neck, 0, .5, false, false)], s.skin, { ...op, shade: shadeOf(s.skin, .35, '#8a3a5a') });
  part(ctx, [torso], O.jacket, { ...op, sd: 2.6 });
  // jacket details: collar, zip, chest panel, piping in AI colour, shoulder patch
  const zipTop = add(nk, V(0, 1.6)), zipBot = add(pv, V(0, 1.4));
  if (O.vest) { const vest = blob([add(ch, V(-cw + 1.2, -7.2)), add(ch, V(-1.2, -5.0)), add(ch, V(1.2, -5.0)), add(ch, V(cw - 1.2, -7.2)), add(ch, V(cw - .3, 3)), add(wst, V(ww - .8, 2.2)), add(wst, V(-ww + .8, 2.2)), add(ch, V(-cw + .3, 3))]);
    part(ctx, [vest], O.vest, { ...op, sd: 2.0 });
    line(ctx, [[ch.x - cw + 2.2, ch.y + 1.2], [ch.x - 1.6, ch.y + 2.0]], .35, shadeOf(O.vest, .45), S); line(ctx, [[ch.x + cw - 2.2, ch.y + 1.2], [ch.x + 1.6, ch.y + 2.0]], .35, shadeOf(O.vest, .45), S);
  } else line(ctx, [[zipTop.x, zipTop.y + 1], [zipBot.x, zipBot.y - 1]], .5, shadeOf(O.jacket, .5), S);
  const col = blob([add(nk, V(-3.6, -.6)), add(nk, V(-2.2, -2.0)), add(nk, V(2.2, -2.0)), add(nk, V(3.6, -.6)), add(nk, V(2.0, 2.6)), add(nk, V(0, 1.4)), add(nk, V(-2.0, 2.6))]);
  part(ctx, [col], O.collar || shadeOf(O.jacket, .15), { ...op, lw: .9, sd: 1.0 });
  ctx.save(); ctx.shadowColor = s.glow; ctx.shadowBlur = 6; line(ctx, [[J.shR.x + 1.6, J.shR.y + 3.0], [ch.x - cw + 1.6, ch.y + 3], [wst.x - ww + 1.2, wst.y + .5]], .3, s.glow, S); line(ctx, [[J.shL.x - 1.6, J.shL.y + 3.0], [ch.x + cw - 1.6, ch.y + 3], [wst.x + ww - 1.2, wst.y + .5]], .3, s.glow, S); ctx.restore();
  // belt
  const belt = blob([add(pv, V(-hw + .1, -2.6)), add(pv, V(hw - .1, -2.6)), add(pv, V(hw + .1, .2)), add(pv, V(-hw - .1, .2))]);
  part(ctx, [belt], O.belt || '#2a2420', { ...op, lw: .8, sd: .8 });
  part(ctx, [blob(P([[pv.x - 1.5, pv.y - 2.9], [pv.x + 1.5, pv.y - 2.9], [pv.x + 1.5, pv.y + .5], [pv.x - 1.5, pv.y + .5]]))], '#b8bcc4', { ...op, lw: .6, sd: .6 });
  // head
  drawHead(ctx, s, pose, J, op);
  // arms (sleeves → gloves / hands), drawn front-most
  for (const side of sideOrder) {
    const S0 = J['sh' + side], E = J['el' + side], W = J['wr' + side], sx = J['sx' + side], A = pose['arm' + side];
    const aw = s.limb * s.armW;
    const up = limb(S0, E, 2.7 * aw, 2.15 * aw, .4, .3), fo = limb(E, add(W, mul(sub(W, E), -.06)), 2.2 * aw, 1.75 * aw, .4, .25);
    const sleeveShort = O.sleeves === 'short';
    if (sleeveShort) {
      part(ctx, [limb(add(S0, mul(sub(E, S0), .5)), E, 2.6 * aw, 2.3 * aw, .3, .3), fo], s.skin, { ...op, shade: shadeOf(s.skin, .32, '#8a3a5a') });
      part(ctx, [limb(add(S0, V(sx * -1.2, .4)), add(S0, mul(sub(E, S0), .5)), 3.4 * aw, 2.9 * aw, .2, .3)], O.jacket, { ...op, sd: 1.6 });
    } else part(ctx, [up, fo], O.sleeve || O.jacket, { ...op, sd: 2.0 });
    // cuff
    const cu = add(E, mul(sub(W, E), .86)); const dd = mul(perp(mul(sub(W, E), 1 / Math.hypot(W.x - E.x, W.y - E.y))), 2.25 * aw);
    if (!sleeveShort) part(ctx, [limb(cu, add(cu, mul(sub(W, E), .1)), 2.25 * aw, 2.15 * aw, 0, .5, false, false)], shadeOf(O.jacket, .2), { ...op, lw: .8, sd: .7 });
    // elbow crease
    if (!sleeveShort && Math.abs(A.f - A.u) > 25) { const k = add(E, mul(perp(mul(sub(E, S0), 1 / Math.hypot(E.x - S0.x, E.y - S0.y))), -Math.sign(A.f - A.u) * sx * 1.2)); line(ctx, [[k.x - .6, k.y - .3], [k.x + .6, k.y + .3]], .4, shadeOf(O.jacket, .5), S); }
    drawHand(ctx, s, J, side, A.hand || 'relaxed', null, { ...op, arm: A, skin: s.skin, glove: O.glove || '#26262c', full: O.gloves === 'full', fingerless: O.gloves === 'fingerless' });
  }
  return J;
}
