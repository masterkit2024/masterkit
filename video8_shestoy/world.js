// ===== «Шестой лишний» — the dam (cutaway), the round-table room, shared rig styles =====
'use strict';
const BEAT = 60 / 173 * 2;
const SH0 = { x: 0, y: 0, r: 0 };
const FOOT = 128; // hip height above the feet
Object.assign(POSE, {
  brace: { torso: .05, head: .1, ua1: .35, fa1: .2, ua2: -.25, fa2: -.15, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  push: { torso: .45, head: .2, ua1: 1.55, fa1: 1.6, ua2: 1.45, fa2: 1.55, th1: .75, sh1: -.1, th2: -.55, sh2: -.15 },
  shoulder: { torso: .62, head: .05, ua1: .35, fa1: 1.2, ua2: 1.85, fa2: 2.4, th1: .95, sh1: .05, th2: -.65, sh2: -.25 },
  leap: { torso: .7, head: .4, ua1: 2.3, fa1: 2.4, ua2: 1.8, fa2: 2.1, th1: 1.2, sh1: .2, th2: -.4, sh2: -1.2 },
  dive: { torso: .25, head: -.2, ua1: 2.95, fa1: 3.1, ua2: 2.8, fa2: 3.05, th1: .15, sh1: .05, th2: -.25, sh2: -.15 },
  land: { torso: .55, head: .3, ua1: .9, fa1: .5, ua2: -.4, fa2: -.6, th1: 1.7, sh1: -.4, th2: .4, sh2: -.9 },
  tablet: { torso: .05, head: .45, ua1: 1.0, fa1: 2.0, ua2: .9, fa2: 1.9, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  lever: { torso: .25, head: .25, ua1: 1.6, fa1: 1.8, ua2: 1.3, fa2: 1.7, th1: .45, sh1: -.1, th2: -.35, sh2: -.08 },
  climb: { torso: -.05, head: -.25, ua1: 2.7, fa1: 3.0, ua2: 2.1, fa2: 2.6, th1: .9, sh1: -.4, th2: .2, sh2: -.1 },
  climb2: { torso: -.05, head: -.25, ua1: 2.1, fa1: 2.6, ua2: 2.7, fa2: 3.0, th1: .2, sh1: -.1, th2: .9, sh2: -.4 },
  wheel: { torso: .3, head: .15, ua1: 1.45, fa1: 1.9, ua2: 1.2, fa2: 1.6, th1: .55, sh1: -.15, th2: -.4, sh2: -.1 },
  sitHurt: { torso: -.25, head: -.35, ua1: 2.5, fa1: 2.8, ua2: .9, fa2: .3, th1: 1.55, sh1: .1, th2: 1.3, sh2: -.2 },
  wave: { torso: -.1, head: -.45, ua1: 2.9, fa1: 3.2, ua2: .3, fa2: .2, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  look: { torso: -.05, head: -.4, ua1: .3, fa1: .2, ua2: -.2, fa2: -.1, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  point: { torso: .02, head: .05, ua1: 1.7, fa1: 1.75, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  snap: { torso: -.04, head: -.1, ua1: 2.15, fa1: 2.9, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  hip: { torso: -.05, head: .12, ua1: .7, fa1: -.9, ua2: -.25, fa2: -.15, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  cross: { torso: -.08, head: -.05, ua1: .75, fa1: 2.1, ua2: .65, fa2: 2.0, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  sitT: { torso: .05, head: .05, ua1: .9, fa1: 1.55, ua2: .75, fa2: 1.5, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  sitLeanIn: { torso: .3, head: .1, ua1: 1.1, fa1: 1.6, ua2: .9, fa2: 1.55, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  fistUp: { torso: -.05, head: -.1, ua1: 2.8, fa1: 3.3, ua2: .8, fa2: 1.5, th1: 1.5, sh1: .2, th2: 1.42, sh2: .15 },
  slam: { torso: .45, head: .2, ua1: 1.25, fa1: 1.55, ua2: .8, fa2: 1.5, th1: 1.2, sh1: .1, th2: .9, sh2: .05 },
  standUp: { torso: .2, head: .05, ua1: 1.2, fa1: 1.55, ua2: .3, fa2: .2, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
});
const COL = { gpt: '#19c37d', gem: '#6b8cff', ds: '#4d6bfe', cl: '#ff9b62', grok: '#ffb35c', dv: '#b36bff', gold: '#ffcf5a' };
function walkPose(t, sp = 8) { return lerpPose(POSE.walkA, POSE.walkB, .5 + .5 * Math.sin(t * sp)); }
function heroStyle(face, glow, rim = '#9fc8ff', extra = {}) { return { kind: 'hood', body: '#07080c', back: '#040507', rim, light: [.6, -.8], face, faceGlow: glow, ...extra }; }
function friendStyle(rim = '#9fc8ff', extra = {}) { return { kind: 'helmet', body: '#0a0b10', back: '#05060a', rim, light: [.6, -.8], jacket: '#2a5298', jacketA: .82, scarf: '#d8312c', helmet: '#e8b52a', ...extra }; }
function dvStyle(glow = 1, extra = {}) { return { kind: 'hood', body: '#06040a', back: '#030206', rim: COL.dv, rimW: 4.2, light: [-.5, -.85], face: 'dv', faceGlow: glow, coat: true, ...extra }; }
function fig(c, f, st, t) {
  c.save(); c.translate(f.x, f.y); c.rotate(f.rot || 0);
  const ik = f.ik ? { ...f.ik, h1: f.ik.h1 && [f.ik.h1[0] - f.x, f.ik.h1[1] - f.y], h2: f.ik.h2 && [f.ik.h2[0] - f.x, f.ik.h2[1] - f.y] } : null;
  const R = drawFigure(c, { x: 0, y: 0, s: f.s || 1, dir: f.dir, pose: f.pose, style: st, ik }, t);
  c.restore();
  const cs = Math.cos(f.rot || 0), sn = Math.sin(f.rot || 0), o = {};
  for (const k in R) if (Array.isArray(R[k])) o[k] = [f.x + R[k][0] * cs - R[k][1] * sn, f.y + R[k][0] * sn + R[k][1] * cs];
  return o;
}
function tint(c, col, k) { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); }
function glowDot(c, x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, 1)); g.addColorStop(.25, rgba(col, .45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }

// ---------------- dam geometry (world units; +y is down) ----------------
const DAM = { crest: -400, shL: 160, shR: 320, chL: -40, chR: 560, chT: 900, chB: 1300, gateT: 1030, inT: 1060, outT: 1100, base: 1500, wl: -318,
  lever: [60, -400], house: [-250, -110], win: [-232, -575, 96, 88], lampL: [-190, -655], lampR: [300, -520] };
const upX = y => -260 - Math.max(0, y + 400) * .045;
const dsX = y => 260 + Math.max(0, y + 400) * .72;
const BOX = { x0: -440, y0: -760, x1: 1720, y1: 1600 };
const CRACKS = (() => { // polylines that grow with the «crack» parameter
  const r = rng(31), out = [];
  const mk = (x, y, ang, n, len) => { const p = [[x, y]]; let a = ang; for (let i = 0; i < n; i++) { a += (r() - .5) * .9; x += Math.cos(a) * len * (.6 + r() * .6); y += Math.sin(a) * len * (.6 + r() * .6); p.push([x, y]); } return p; };
  out.push({ p: mk(-250, -330, .9, 14, 46), at: 0 }); out.push({ p: mk(-240, -120, .3, 12, 50), at: .15 }); out.push({ p: mk(-230, 260, .1, 13, 48), at: .3 });
  out.push({ p: mk(420, -260, 1.4, 12, 50), at: .2 }); out.push({ p: mk(700, 200, 1.9, 14, 46), at: .4 }); out.push({ p: mk(-220, 600, -.1, 12, 50), at: .55 });
  out.push({ p: mk(980, 650, 2.1, 12, 46), at: .6 }); out.push({ p: mk(340, -380, 1.2, 10, 40), at: .7 });
  for (const c of out) { c.br = []; for (let i = 3; i < c.p.length; i += 4) c.br.push({ i, p: mk(c.p[i][0], c.p[i][1], (r() - .5) * 6, 4, 26) }); }
  return out;
})();
function buildDam() {
  const w = BOX.x1 - BOX.x0, h = BOX.y1 - BOX.y0, ox = -BOX.x0, oy = -BOX.y0;
  // ---- interior back wall (seen through the cut) ----
  const back = mkCanvas(w, h), b = back.getContext('2d'); b.translate(ox, oy);
  const holes = (g) => {
    g.beginPath(); g.rect(DAM.shL, DAM.crest - 2, DAM.shR - DAM.shL, DAM.chT - DAM.crest + 4);
    g.rect(DAM.chL, DAM.chT, DAM.chR - DAM.chL, DAM.chB - DAM.chT);
    g.rect(upX(DAM.chB) - 60, DAM.inT, DAM.chL - upX(DAM.chB) + 62, DAM.chB - DAM.inT);
    g.rect(DAM.chR - 2, DAM.outT, dsX(DAM.chB) - DAM.chR + 4, DAM.chB - DAM.outT);
    g.rect(-180, 1410, 1500, 70);
  };
  b.save(); holes(b); b.clip();
  const bg = b.createLinearGradient(0, DAM.crest, 0, DAM.chB); bg.addColorStop(0, '#1c2430'); bg.addColorStop(1, '#0b0f16'); b.fillStyle = bg; b.fillRect(-600, -800, 2600, 2600);
  b.globalAlpha = .35; b.globalCompositeOperation = 'overlay'; b.fillStyle = b.createPattern(TEX.rock, 'repeat'); b.fillRect(-600, -800, 2600, 2600); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1;
  b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 3; for (let y = DAM.crest; y < DAM.chB; y += 90) { b.beginPath(); b.moveTo(-600, y); b.lineTo(2000, y); b.stroke(); }
  // pipes along the chamber ceiling + shaft
  b.fillStyle = '#2a3442'; b.fillRect(DAM.chL, DAM.chT + 28, DAM.chR - DAM.chL, 22); b.fillRect(DAM.shL + 18, DAM.crest, 16, DAM.chT - DAM.crest);
  b.fillStyle = 'rgba(255,255,255,.08)'; b.fillRect(DAM.chL, DAM.chT + 30, DAM.chR - DAM.chL, 4); b.fillRect(DAM.shL + 20, DAM.crest, 4, DAM.chT - DAM.crest);
  // hazard stripes on chamber floor edge
  for (let x = DAM.chL; x < DAM.chR; x += 40) { b.fillStyle = (x / 40) % 2 ? '#c9a21a' : '#15181d'; b.beginPath(); b.moveTo(x, DAM.chB - 16); b.lineTo(x + 40, DAM.chB - 16); b.lineTo(x + 30, DAM.chB); b.lineTo(x - 10, DAM.chB); b.fill(); }
  // ladder (right side of the shaft, down into the chamber)
  const lx = DAM.shR - 52;
  b.fillStyle = '#5d6772'; b.fillRect(lx, DAM.crest - 40, 7, DAM.chB - DAM.crest + 40); b.fillRect(lx + 38, DAM.crest - 40, 7, DAM.chB - DAM.crest + 40);
  for (let y = DAM.crest; y < DAM.chB; y += 34) { b.fillRect(lx, y, 45, 5); }
  b.fillStyle = 'rgba(255,255,255,.18)'; b.fillRect(lx, DAM.crest - 40, 2, DAM.chB - DAM.crest + 40);
  for (let x = -140; x < 1300; x += 170) { const lg = b.createRadialGradient(x, 1420, 0, x, 1420, 120); lg.addColorStop(0, 'rgba(255,210,160,.22)'); lg.addColorStop(1, 'rgba(255,210,160,0)'); b.fillStyle = lg; b.fillRect(x - 120, 1400, 240, 90); b.fillStyle = '#ffd9a0'; b.fillRect(x - 8, 1414, 16, 5); }
  b.fillStyle = '#26303c'; b.fillRect(-180, 1460, 1500, 12);
  // gate guides
  b.fillStyle = '#1a1f27'; b.fillRect(DAM.chL - 10, DAM.inT - 260, 26, 560);
  b.restore();
  TEX.damBack = back;
  // ---- concrete body with holes ----
  const body = mkCanvas(w, h), g = body.getContext('2d'); g.translate(ox, oy);
  g.beginPath(); g.moveTo(upX(DAM.crest), DAM.crest); g.lineTo(dsX(DAM.crest), DAM.crest);
  g.lineTo(dsX(DAM.base), DAM.base); g.lineTo(BOX.x1, DAM.base); g.lineTo(BOX.x1, BOX.y1); g.lineTo(BOX.x0, BOX.y1); g.lineTo(BOX.x0, DAM.base + 40); g.lineTo(upX(DAM.base + 40), DAM.base + 40); g.closePath();
  g.save(); g.clip();
  const cg = g.createLinearGradient(0, DAM.crest, 0, DAM.base); cg.addColorStop(0, '#5d6878'); cg.addColorStop(.35, '#3e4858'); cg.addColorStop(1, '#262d39'); g.fillStyle = cg; g.fillRect(BOX.x0, BOX.y0, w, h);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = .55; g.fillStyle = g.createPattern(TEX.rock, 'repeat'); g.fillRect(BOX.x0, BOX.y0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // pour lines + vertical joints
  g.strokeStyle = 'rgba(10,14,20,.45)'; g.lineWidth = 3;
  for (let y = DAM.crest + 110; y < DAM.base; y += 110) { g.beginPath(); g.moveTo(BOX.x0, y); g.lineTo(BOX.x1, y); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; for (let y = DAM.crest + 112; y < DAM.base; y += 110) { g.beginPath(); g.moveTo(BOX.x0, y); g.lineTo(BOX.x1, y); g.stroke(); }
  const r = rng(5);
  for (let i = 0; i < 70; i++) { // seepage stains
    const x = BOX.x0 + r() * w, y = DAM.crest + r() * 1700, L = 60 + r() * 260; const sg = g.createLinearGradient(0, y, 0, y + L); sg.addColorStop(0, 'rgba(8,12,16,.35)'); sg.addColorStop(1, 'rgba(8,12,16,0)'); g.fillStyle = sg; g.fillRect(x, y, 6 + r() * 22, L); }
  // downstream face steps (spillway texture)
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let y = DAM.crest + 40; y < DAM.base; y += 60) { const x = dsX(y); g.beginPath(); g.moveTo(x - 120, y); g.lineTo(x, y); g.stroke(); }
  // crest parapet
  g.fillStyle = '#7a8494'; g.fillRect(upX(DAM.crest) - 4, DAM.crest - 4, dsX(DAM.crest) - upX(DAM.crest) + 8, 14);
  g.restore();
  // cut out the interior (the «x-ray» cut)
  g.globalCompositeOperation = 'destination-out'; holes(g); g.fill(); g.globalCompositeOperation = 'source-over';
  // inner edge light on the cut (stylised cutaway rim) + inner shadow
  g.save(); holes(g); g.clip();
  g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 40; g.filter = 'blur(14px)'; holes(g); g.stroke(); g.filter = 'none'; g.restore();
  g.save(); g.strokeStyle = 'rgba(150,200,255,.55)'; g.lineWidth = 3; holes(g); g.stroke(); g.restore();
  TEX.damBody = body;
  // control house (crest, left)
  const hs = mkCanvas(220, 260), hg = hs.getContext('2d');
  hg.fillStyle = '#2b323d'; hg.fillRect(10, 40, 200, 220); hg.fillStyle = '#3d4655'; hg.fillRect(0, 26, 220, 20);
  hg.globalCompositeOperation = 'overlay'; hg.globalAlpha = .5; hg.fillStyle = hg.createPattern(TEX.rock, 'repeat'); hg.fillRect(0, 0, 220, 260); hg.globalAlpha = 1; hg.globalCompositeOperation = 'source-over';
  hg.fillStyle = '#05070b'; hg.fillRect(28, 85, 96, 88); hg.fillStyle = '#5a6372'; hg.fillRect(24, 81, 104, 6); hg.fillRect(24, 173, 104, 6); hg.fillRect(74, 85, 4, 88);
  hg.fillStyle = '#11151c'; hg.fillRect(150, 140, 46, 120);
  TEX.house = hs;
}
function damCrack(c, k, t) { // k 0..1
  if (k <= 0) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const cr of CRACKS) {
    const u = clamp((k - cr.at) / .35); if (u <= 0) continue; const n = Math.max(2, Math.floor(cr.p.length * u));
    for (const pass of [[8, 'rgba(0,0,0,.55)'], [3, '#05070a'], [1.2, 'rgba(160,210,255,.25)']]) {
      c.lineWidth = pass[0]; c.strokeStyle = pass[1]; c.beginPath(); c.moveTo(...cr.p[0]); for (let i = 1; i < n; i++) c.lineTo(...cr.p[i]); c.stroke();
      for (const br of cr.br) if (br.i < n) { c.lineWidth = pass[0] * .6; c.beginPath(); c.moveTo(...br.p[0]); for (let i = 1; i < br.p.length * clamp((n - br.i) / 4); i++) c.lineTo(...br.p[i]); c.stroke(); }
    }
  }
  c.restore();
}
function seepJets(c, k, t) { // thin water jets from the deepest cracks
  if (k <= .45) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  CRACKS.forEach((cr, i) => {
    if (cr.at > k - .35) return; const p = cr.p[Math.floor(cr.p.length * .6)], dir = p[0] < 260 ? -1 : 1;
    const a = clamp((k - cr.at - .35) / .2) * (.6 + .4 * n1(t * 3 + i));
    for (let j = 0; j < 14; j++) { const u = ((t * 1.6 + j / 14 + i * .37) % 1); const x = p[0] + dir * (u * 140), y = p[1] + u * u * 260; c.globalAlpha = a * (1 - u) * .7; c.fillStyle = '#bfe2ff'; c.beginPath(); c.arc(x, y, 3 + u * 5, 0, TAU); c.fill(); }
  });
  c.restore();
}
// ---------- reservoir ----------
let S_SPEED = 1;
const SLAMS = (() => { const a = []; for (let t = .6; t < 120; t += 1.7 + h2(t * 7, 3) * 1.1) a.push(t); return a; })();
function waveY(x, t) { return DAM.wl + Math.sin(x * .006 + t * 1.6) * 16 + Math.sin(x * .017 - t * 2.3) * 8 + n1(x * .004 + t * .7) * 14; }
function reservoir(c, t, cam) {
  const x1 = upX(DAM.wl), x0 = cam.x - W / cam.z - 400;
  c.save();
  c.beginPath(); c.moveTo(x0, waveY(x0, t)); for (let x = x0; x <= x1; x += 18) c.lineTo(x, waveY(x, t) - Math.max(0, 1 - (x1 - x) / 240) * 28 * (.5 + .5 * Math.sin(t * 3)));
  c.lineTo(x1, DAM.base + 200); c.lineTo(x0, DAM.base + 200); c.closePath();
  const g = c.createLinearGradient(0, DAM.wl - 40, 0, DAM.base); g.addColorStop(0, '#1d4d66'); g.addColorStop(.08, '#0d2b3d'); g.addColorStop(1, '#03080d'); c.fillStyle = g; c.fill();
  c.clip();
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = .18; // caustic streaks
  for (let i = 0; i < 18; i++) { const y = DAM.wl + 30 + i * 70 + n1(i + t * .3) * 20; c.fillStyle = 'rgba(120,200,255,.5)'; c.fillRect(x0 + ((i * 197 + t * 40) % 900), y, 260 + h2(i, 2) * 300, 3); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const x = x1 - 120 - i * 22 - h2(i, 7) * 30, y = waveY(x, t) + 10 + h2(i, 3) * 60 + Math.sin(t * 3 + i) * 4; c.globalAlpha = .25 + .35 * Math.max(0, Math.sin(t * 4 + i * 1.7)); c.fillStyle = '#dfeaff'; c.fillRect(x, y, 14 + h2(i, 5) * 30, 2.5); } c.restore();
  // foam line
  c.save(); c.strokeStyle = 'rgba(220,240,255,.75)'; c.lineWidth = 4; c.beginPath(); for (let x = x0; x <= x1; x += 14) { const y = waveY(x, t); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  c.strokeStyle = 'rgba(220,240,255,.25)'; c.lineWidth = 10; c.stroke(); c.restore();
  // intake tunnel water (always full)
  c.fillStyle = '#0a2131'; c.fillRect(upX(DAM.chB) - 80, DAM.inT, DAM.chL - upX(DAM.chB) + 80, DAM.chB - DAM.inT);
}
function spray(c, t, freezeAt = null) { // slam spray thrown over the crest
  const x1 = upX(DAM.crest);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const s of SLAMS) {
    const u = t - s; if (u < 0 || u > 1.6) continue;
    const r = rng(Math.floor(s * 100));
    for (let i = 0; i < 90; i++) {
      const vx = 40 + r() * 560, vy = -(300 + r() * 820), sz = 1.2 + Math.pow(r(), 3) * 5;
      const x = x1 - 30 + vx * u, y = DAM.wl + vy * u + 620 * u * u, vyy = vy + 1240 * u;
      const a = (1 - u / 1.6) * (.25 + r() * .6); c.globalAlpha = a; c.strokeStyle = '#d8efff'; c.lineWidth = sz; c.lineCap = 'round';
      const sp = S_SPEED ?? 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x - vx * .018 * sp, y - vyy * .018 * sp + .01); c.stroke();
    }
    for (let i = 0; i < 6; i++) { const k = Math.exp(-u * 1.8); const sx = x1 - 200 + i * 60 + u * 200 * (i % 3), sy = DAM.wl - 80 - u * (300 + i * 60); c.globalAlpha = .16 * k; c.drawImage(tintPuff('#cfe6ff'), sx - 220, sy - 160, 440, 320); }
  }
  c.restore();
}
// ---------- sky, mountains, city ----------
const CLOUDS2 = (() => { const r = rng(12), a = []; for (let i = 0; i < 26; i++) a.push({ x: r() * 3200 - 1200, y: -1500 + r() * 900, s: 300 + r() * 600, v: 6 + r() * 14 }); return a; })();
function nightSky(c, t, cam, flash = 0, sat = 1) {
  drawSky(c, '#03050b', '#0b1424', '#16233a', .7);
  const mx = W * .78 - cam.x * .05, my = 300 - cam.y * .05;
  glowDot(c, mx, my, 420, '#9cc0ff', .35); c.fillStyle = '#e8f0ff'; c.beginPath(); c.arc(mx, my, 46, 0, TAU); c.fill();
  c.save(); camApply(c, cam, .12);
  for (const cl of CLOUDS2) { const x = ((cl.x + t * cl.v) % 3600 + 3600) % 3600 - 1400; c.globalAlpha = .55; c.drawImage(tintPuff('#1b2537'), x - cl.s, cl.y - cl.s * .4, cl.s * 2, cl.s * .8); }
  c.restore(); c.globalAlpha = 1;
  if (flash > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#bcd4ff', .5 * flash); c.fillRect(0, 0, W, H); c.restore(); }
}
const _pc = {};
function tintPuff(col) { if (_pc[col]) return _pc[col]; const cc = mkCanvas(256, 256), g = cc.getContext('2d'); g.drawImage(TEX.puff, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 256, 256); return (_pc[col] = cc); }
const RIDGE = (() => { const a = []; for (let k = 0; k < 2; k++) { const r = rng(70 + k), p = []; for (let x = -2400; x <= 4400; x += 60) p.push([x, -180 + k * 140 - fbm1(x * .0012 + k * 9) * (380 - k * 120) - r() * 14]); a.push(p); } return a; })();
const CITY = (() => { const r = rng(4), a = []; for (let i = 0; i < 160; i++) { const x = 300 + r() * 1700, y = 520 + Math.pow(r(), 2) * 260; a.push([x, y, 1 + r() * 2.6, r() > .75 ? '#ffd28a' : r() > .5 ? '#ffe9c4' : '#9fd0ff', r() * 10]); } return a; })();
function valley(c, t, cam, cityK = 1) {
  RIDGE.forEach((p, k) => { c.save(); camApply(c, cam, .16 + k * .1); c.fillStyle = k ? '#0b1220' : '#0e1726'; c.beginPath(); c.moveTo(p[0][0], 2000); for (const q of p) c.lineTo(q[0], q[1]); c.lineTo(p[p.length - 1][0], 2000); c.fill(); c.restore(); });
  c.save(); camApply(c, cam, .35);
  c.fillStyle = '#070b13'; c.fillRect(-2000, 560, 6000, 3000);
  // river
  c.fillStyle = 'rgba(90,140,190,.25)'; c.beginPath(); c.moveTo(150, 600); c.quadraticCurveTo(900, 620, 2200, 760); c.lineTo(2200, 790); c.quadraticCurveTo(900, 650, 150, 618); c.fill();
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, s, col, ph] of CITY) { c.globalAlpha = cityK * (.55 + .45 * Math.sin(t * 2 + ph)); c.fillStyle = col; c.fillRect(x, y, s * 2, s * 1.3); }
  c.globalAlpha = .45 * cityK; c.drawImage(tintPuff('#ffb060'), 300, 440, 1800, 420);
  c.restore(); c.globalAlpha = 1;
}
// ---------- the dam, assembled ----------
// S: { t (world time), crack, lever (0 up..1 down), gate (0..1 open), water (chamber level 0..1), flow (0..1 jet), pistons (0..1), house window teaser k }
function drawDam(c, cam, S, shake = SH0) {
  const t = S.t;
  c.save(); camApply(c, cam, 1, shake);
  reservoir(c, t, cam);
  // interior
  c.drawImage(TEX.damBack, BOX.x0, BOX.y0);
  // work lamps in the shaft/chamber
  for (const [x, y] of [[240, -150], [240, 350], [240, 760], [120, 960], [430, 960]]) { glowDot(c, x, y, 160, S.lampCol || '#ffd9a0', .5); c.fillStyle = '#fff2d0'; c.fillRect(x - 10, y - 4, 20, 8); }
  // gate (steel door, rises with S.gate)
  const gh = DAM.chB - DAM.gateT, gy = DAM.gateT - S.gate * (gh - 30);
  // water jet under the gate
  if (S.flow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const u = (t * 2.2 + i / 30) % 1; const y = DAM.chB - 10 - h2(i, 2) * (DAM.chB - gy - gh) * .9; c.globalAlpha = S.flow * (1 - u) * .55; c.fillStyle = '#cfeaff'; c.fillRect(DAM.chL + u * 520 * S.flow, y - 4, 40 + u * 80, 6 + u * 6); } c.restore(); }
  c.save(); c.translate(DAM.chL - 14, gy);
  const sg = c.createLinearGradient(0, 0, 40, 0); sg.addColorStop(0, '#39424f'); sg.addColorStop(.5, '#6f7c8d'); sg.addColorStop(1, '#2a313b'); c.fillStyle = sg; c.fillRect(0, 0, 40, gh);
  for (let y = 18; y < gh; y += 34) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(10, y, 3, 0, TAU); c.arc(30, y, 3, 0, TAU); c.fill(); }
  for (let y = 0; y < 36; y += 12) { c.fillStyle = (y / 12) % 2 ? '#d8a91c' : '#101317'; c.fillRect(0, gh - 36 + y, 40, 12); }
  c.restore();
  // hand wheel on the gate frame
  c.save(); c.translate(DAM.chL + 70, DAM.gateT + 60); c.rotate(S.wheel || 0); c.strokeStyle = '#a7b2c0'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.stroke();
  for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(34, 0); c.stroke(); } c.restore();
  // pistons that Dark Vision's code «prints»
  if (S.pistons > 0) {
    const k = S.pistons; c.save();
    for (const px of [DAM.chL + 4, DAM.chL + 26]) {
      const top = DAM.gateT - 300, len = gy - top;
      c.globalAlpha = clamp(k * 2); c.strokeStyle = COL.dv; c.lineWidth = 2; c.setLineDash([10, 8]); c.strokeRect(px - 9, top, 18, len * clamp(k * 1.6)); c.setLineDash([]);
      c.globalAlpha = clamp(k * 2 - .6); c.fillStyle = '#2a2140'; c.fillRect(px - 8, top, 16, len); c.fillStyle = '#c9a6ff'; c.fillRect(px - 2, top, 4, len);
    }
    c.globalAlpha = clamp(k * 2 - .5); glowDot(c, DAM.chL + 15, DAM.gateT - 300, 90, COL.dv, .8); c.restore();
  }
  // chamber water
  if (S.water > 0) {
    const top = lerp(DAM.chB, DAM.chT + 40, S.water);
    c.save(); c.beginPath(); c.rect(DAM.chL, DAM.chT, DAM.chR - DAM.chL + 600, DAM.chB - DAM.chT); c.rect(DAM.shL, DAM.crest, DAM.shR - DAM.shL, DAM.chT - DAM.crest + 2); c.clip();
    c.beginPath(); c.moveTo(DAM.chL, top); for (let x = DAM.chL; x <= DAM.chR + 600; x += 16) c.lineTo(x, top + Math.sin(x * .03 + t * 5) * 6 * (S.choppy ?? 1) + n1(x * .02 + t * 2) * 6 * (S.choppy ?? 1));
    c.lineTo(DAM.chR + 600, DAM.chB + 10); c.lineTo(DAM.chL, DAM.chB + 10); c.closePath();
    const wg = c.createLinearGradient(0, top, 0, DAM.chB); wg.addColorStop(0, 'rgba(70,150,200,.75)'); wg.addColorStop(1, 'rgba(8,30,50,.92)'); c.fillStyle = wg; c.fill();
    c.strokeStyle = 'rgba(230,245,255,.8)'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  c.restore();
}
function drawDamFront(c, cam, S, shake = SH0) { // body (with the cut), cracks, crest props — drawn after the interior figures
  const t = S.t; c.save(); camApply(c, cam, 1, shake);
  c.drawImage(TEX.damBody, BOX.x0, BOX.y0);
  damCrack(c, S.crack, t); seepJets(c, S.crack, t);
  // control house + teaser window
  c.drawImage(TEX.house, DAM.house[0] - 10, DAM.crest - 260);
  const [wx, wy, ww, wh] = DAM.win;
  if (S.teaser > 0) { c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); glowDot(c, wx + ww / 2, wy + wh * .55, 90, COL.dv, .7 * S.teaser); c.fillStyle = '#000'; c.beginPath(); c.arc(wx + ww / 2, wy + 40, 20, 0, TAU); c.fill(); c.fillRect(wx + ww / 2 - 22, wy + 52, 44, 60); c.restore();
    c.save(); c.globalAlpha = S.teaser; c.drawImage(IMG.dv_eye, wx + ww / 2 - 10, wy + 32, 20, 20); c.restore(); }
  // lamp posts + lever console
  for (const [x, y] of [DAM.lampL, DAM.lampR]) { c.fillStyle = '#1c222b'; c.fillRect(x - 5, y, 10, DAM.crest - y); glowDot(c, x, y, 120, '#dfeaff', .7); c.fillStyle = '#fff'; c.fillRect(x - 14, y - 6, 28, 10); }
  const [lx, ly] = DAM.lever;
  c.fillStyle = '#2a313b'; c.fillRect(lx - 34, ly - 70, 68, 70); c.fillStyle = '#4a5462'; c.fillRect(lx - 38, ly - 78, 76, 10);
  c.fillStyle = S.lever > .95 ? '#ff4040' : S.lever > .4 ? '#ffc040' : '#40ff90'; c.fillRect(lx - 24, ly - 56, 12, 8);
  const la = -1.0 + S.lever * 2.0; c.save(); c.translate(lx + 8, ly - 74); c.rotate(la); c.fillStyle = '#9aa6b5'; c.fillRect(-4, -110, 8, 110); c.fillStyle = '#d33b2c'; c.beginPath(); c.arc(0, -112, 14, 0, TAU); c.fill(); c.restore();
  // railing around the shaft opening
  c.strokeStyle = '#c9a21a'; c.lineWidth = 6; c.beginPath(); c.moveTo(DAM.shL - 6, DAM.crest); c.lineTo(DAM.shL - 6, DAM.crest - 70); c.lineTo(DAM.shL - 40, DAM.crest - 70); c.moveTo(DAM.shR + 6, DAM.crest); c.lineTo(DAM.shR + 6, DAM.crest - 70); c.lineTo(DAM.shR + 60, DAM.crest - 70); c.stroke();
  c.restore();
}
function spotBeams(c, cam, t, k = 1, shake = SH0) {
  if (k <= 0) return;
  c.save(); camApply(c, cam, 1, shake); c.globalCompositeOperation = 'lighter';
  for (const [[x, y], ph] of [[DAM.lampL, 0], [DAM.lampR, 2]]) {
    const a = -1.9 + Math.sin(t * .35 + ph) * .55, L = 2600, w = .075;
    const g = c.createRadialGradient(x, y, 0, x, y, L); g.addColorStop(0, rgba('#cfe0ff', .16 * k)); g.addColorStop(.5, rgba('#9fb8e8', .05 * k)); g.addColorStop(1, rgba('#cfe0ff', 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - w) * L, y + Math.sin(a - w) * L); c.lineTo(x + Math.cos(a + w) * L, y + Math.sin(a + w) * L); c.closePath(); c.fill();
  }
  c.restore();
}
function fogBands(c, cam, t, k = 1, col = '#5d7396') {
  c.save(); camApply(c, cam, 1.15); const pf = tintPuff(col);
  for (let i = 0; i < 10; i++) { const x = ((i * 410 + t * (20 + i * 3)) % 3200) - 1200, y = (i % 2 ? DAM.wl - 40 : 1450) + Math.sin(i) * 60; c.globalAlpha = .11 * k; c.drawImage(pf, x, y - 120, 900, 240); }
  c.restore(); c.globalAlpha = 1;
}
const RAIN = (() => { const r = rng(808), a = []; for (let i = 0; i < 260; i++) a.push([r(), r(), .4 + r() * 1.2, r()]); return a; })();
function rain(c, t, cam, k = 1, freeze = null, speed = 1) {
  if (k <= 0) return; const tt = freeze ?? t; if (freeze !== null) speed = 0;
  c.save(); c.strokeStyle = 'rgba(190,215,255,.35)'; c.lineCap = 'round';
  for (const [x0, y0, d, p] of RAIN) {
    const x = ((x0 * W * 1.3 - cam.x * .3 * d + tt * 160 * d) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * .15, y = ((y0 * H - cam.y * .3 * d + tt * 1500 * d) % H + H) % H;
    c.globalAlpha = k * (.25 + .5 * p); c.lineWidth = 1 + d; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8 * d * speed - .5, y - (70 * speed + 4) * d); c.stroke();
  }
  c.restore(); c.globalAlpha = 1;
}

// ---------------- the round-table room ----------------
const ROOM = { cx: 0, cy: 250, rx: 430, ry: 120, lamp: [0, -760] };
const SEATS = { gpt: [-325, 0, 1.0, 1], gem: [-128, 0, .93, 1], cl: [128, 0, .93, -1], ds: [325, 0, 1.0, -1], grok: [440, 540, 1.38, -1] };
const seatHip = k => { const [x, , s] = SEATS[k]; return ROOM.cy - ROOM.ry * Math.sqrt(1 - (x / ROOM.rx) ** 2) + 14; };
function drawRoomBack(c, cam, t, swing, shake, dvRim = 0) {
  c.save(); c.fillStyle = '#020204'; c.fillRect(0, 0, W, H); camApply(c, cam, 1, shake);
  const [lx, ly] = ROOM.lamp, ax = lx + Math.sin(swing) * 520, cone = ROOM.cy - 40;
  // light pool on the floor and the haze cone
  c.save(); c.globalCompositeOperation = 'lighter';
  const fl = c.createRadialGradient(ax * .6, ROOM.cy + 240, 0, ax * .6, ROOM.cy + 240, 1100); fl.addColorStop(0, 'rgba(255,226,180,.20)'); fl.addColorStop(1, 'rgba(255,226,180,0)'); c.fillStyle = fl; c.beginPath(); c.ellipse(ax * .6, ROOM.cy + 260, 1200, 380, 0, 0, TAU); c.fill();
  const cg = c.createLinearGradient(0, ly, 0, cone + 200); cg.addColorStop(0, 'rgba(255,230,190,.22)'); cg.addColorStop(1, 'rgba(255,230,190,.02)'); c.fillStyle = cg;
  c.beginPath(); c.moveTo(lx + Math.sin(swing) * 60 - 40, ly + 40); c.lineTo(lx + Math.sin(swing) * 60 + 40, ly + 40); c.lineTo(ax * .6 + 760, cone + 200); c.lineTo(ax * .6 - 760, cone + 200); c.closePath(); c.fill();
  // dust in the beam
  for (let i = 0; i < 60; i++) { const u = h2(i, 1), v = (h2(i, 2) + t * .02 * (1 + h2(i, 3))) % 1; const y = lerp(ly + 60, cone, v), half = lerp(40, 700, v); const x = lerp(-half, half, u) + Math.sin(swing) * 60 * (1 - v); c.globalAlpha = .5 * (1 - Math.abs(u - .5) * 2) * (.3 + .7 * h2(i, 4)); c.fillStyle = '#fff1d8'; c.fillRect(x, y, 3, 3); }
  c.restore();
  if (dvRim > 0) { glowDot(c, 0, -60, 520, COL.dv, .35 * dvRim); }
  // lamp
  c.strokeStyle = '#0d0d10'; c.lineWidth = 4; c.beginPath(); c.moveTo(lx, -2000); c.lineTo(lx + Math.sin(swing) * 60, ly); c.stroke();
  c.save(); c.translate(lx + Math.sin(swing) * 60, ly); c.rotate(-swing * .6); c.fillStyle = '#16161b'; c.beginPath(); c.moveTo(-90, 40); c.lineTo(90, 40); c.lineTo(36, -20); c.lineTo(-36, -20); c.closePath(); c.fill();
  glowDot(c, 0, 44, 140, '#ffe2b0', .9); c.fillStyle = '#fff6e0'; c.beginPath(); c.ellipse(0, 40, 60, 10, 0, 0, TAU); c.fill(); c.restore();
  c.restore();
}
function drawTable(c, cam, t, swing, shake, jolt = 0) {
  c.save(); camApply(c, cam, 1, shake);
  const { cx, cy, rx, ry } = ROOM, y = cy - jolt * 10;
  c.fillStyle = '#050507'; c.beginPath(); c.moveTo(cx - rx, y); c.lineTo(cx - rx, y + 70); c.ellipse(cx, y + 70, rx, ry, 0, Math.PI, 0, true); c.lineTo(cx + rx, y); c.fill();
  const tg = c.createRadialGradient(cx + Math.sin(swing) * 300, y - 20, 20, cx, y, rx * 1.1); tg.addColorStop(0, '#3a2e24'); tg.addColorStop(.6, '#17120f'); tg.addColorStop(1, '#0a0807'); c.fillStyle = tg; c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,214,160,.55)'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, y, rx, ry, 0, Math.PI * .05, Math.PI * .95); c.stroke();
  // engraved ring + the six-sided glyph in the middle (one side dark: the «sixth»)
  c.strokeStyle = 'rgba(255,214,160,.12)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, y, rx * .6, ry * .6, 0, 0, TAU); c.stroke();
  c.restore();
}

const FG = (() => { const r = rng(616), a = []; for (let i = 0; i < 26; i++) a.push({ x: r() * 2600 - 700, y: r() * 2600 - 900, s: 10 + r() * 40, col: r() > .55 ? '#ffd29a' : '#9cc6ff', ph: r() * 9 }); return a; })();
function foreground(c, cam, t, k = 1, sh = SH0) {
  if (k <= 0) return;
  c.save(); camApply(c, cam, 1.55, sh); c.globalCompositeOperation = 'lighter';
  for (const b of FG) { const a = k * (.10 + .08 * Math.sin(t * .8 + b.ph)); glowDot(c, b.x + Math.sin(t * .3 + b.ph) * 30, b.y + Math.cos(t * .25 + b.ph) * 20, b.s * 2.2, b.col, a); }
  c.restore();
  c.save(); camApply(c, cam, 1.8, sh); c.filter = 'blur(10px)'; c.fillStyle = '#020305';
  for (const x of [-620, 1180]) { c.beginPath(); c.moveTo(x, -3000); c.bezierCurveTo(x + 60, -900, x - 70, 400, x + 30, 3000); c.lineWidth = 34; c.strokeStyle = '#020305'; c.stroke(); }
  c.filter = 'none'; c.restore();
}
