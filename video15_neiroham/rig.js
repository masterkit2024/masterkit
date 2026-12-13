// ===== №13: silhouette rig styles & poses (from part 3/4) =====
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
Object.assign(POSE, {
  kneel: { torso: .5, head: .35, ua1: .5, fa1: .1, ua2: 1.1, fa2: .6, th1: 1.6, sh1: -.15, th2: .25, sh2: -1.35 },
  slump: { torso: .22, head: .55, ua1: .08, fa1: .02, ua2: -.05, fa2: -.02, th1: .15, sh1: -.05, th2: -.12, sh2: -.02 },
  palms: { torso: -.04, head: .02, ua1: 1.0, fa1: 1.75, ua2: .85, fa2: 1.6, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
  offer: { torso: .06, head: .05, ua1: 1.35, fa1: 1.45, ua2: -.2, fa2: -.15, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  rise: { torso: -.08, head: -.15, ua1: 2.5, fa1: 2.9, ua2: 2.3, fa2: 2.7, th1: .2, sh1: -.05, th2: -.18, sh2: -.02 },
  command: { torso: .05, head: .1, ua1: 2.2, fa1: 2.0, ua2: 2.0, fa2: 1.8, th1: .25, sh1: -.05, th2: -.2, sh2: -.02 },
  snapUp: { torso: -.06, head: -.12, ua1: 2.7, fa1: 3.3, ua2: .45, fa2: -.6, th1: .32, sh1: -.05, th2: -.25, sh2: -.02 },
  dance: { torso: -.1, head: -.2, ua1: 2.4, fa1: 2.9, ua2: 2.2, fa2: 2.7, th1: .4, sh1: -.2, th2: -.3, sh2: -.05 },
  freeze: { torso: .1, head: .65, ua1: .5, fa1: 1.4, ua2: .4, fa2: 1.3, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
});
Object.assign(COL, { gx: '#7cc4ff', al: '#a24dff', al2: '#6a2bff', blue: '#3f8cff' });
function alisaStyle(glow = 1, extra = {}) { return { kind: 'hood', body: '#08050f', back: '#04030a', rim: '#b46bff', rimW: 3.8, light: [.5, -.85], face: 'alisa', faceGlow: glow, coat: true, faceScale: 1.15, ...extra }; }
function gemStyle(glow = 1, extra = {}) { return { kind: 'hood', body: '#060a14', back: '#03060c', rim: COL.gx, rimW: 3.6, light: [0, -1], face: 'gemini', faceGlow: glow, ...extra }; }
Object.assign(POSE, {
  runA: { torso: .32, head: -.1, ua1: -.9, fa1: -.2, ua2: 1.1, fa2: 2.0, th1: 1.05, sh1: -.2, th2: -.55, sh2: -1.3 },
  runB: { torso: .32, head: -.1, ua1: 1.1, fa1: 2.0, ua2: -.9, fa2: -.2, th1: -.55, sh1: -1.3, th2: 1.05, sh2: -.2 },
  cower: { torso: .5, head: .4, ua1: 2.6, fa1: 3.5, ua2: 2.4, fa2: 3.4, th1: .9, sh1: -.6, th2: .4, sh2: -.9 },
  headGrab: { torso: .1, head: .25, ua1: 2.5, fa1: 3.6, ua2: 2.3, fa2: 3.5, th1: .3, sh1: -.05, th2: -.25, sh2: -.02 },
  backstep: { torso: -.2, head: -.3, ua1: 1.3, fa1: 1.9, ua2: .9, fa2: 1.4, th1: -.25, sh1: -.1, th2: .35, sh2: -.15 },
  powerUp: { torso: -.12, head: -.25, ua1: .8, fa1: .55, ua2: .7, fa2: .45, th1: .32, sh1: -.15, th2: -.3, sh2: -.1 },
  hover: { torso: -.05, head: -.2, ua1: .9, fa1: .7, ua2: .8, fa2: .6, th1: .25, sh1: -.4, th2: -.05, sh2: -.5 },
  castUp: { torso: -.2, head: -.5, ua1: 2.75, fa1: 2.9, ua2: 2.55, fa2: 2.75, th1: .25, sh1: -.4, th2: -.05, sh2: -.5 },
  strain: { torso: -.1, head: -.45, ua1: 2.6, fa1: 2.65, ua2: 2.45, fa2: 2.5, th1: .4, sh1: -.6, th2: -.1, sh2: -.7 },
  limp: { torso: .1, head: .6, ua1: -.3, fa1: -.5, ua2: .2, fa2: .1, th1: .1, sh1: .2, th2: -.2, sh2: .3 },
  lieDown: { torso: 0, head: .15, ua1: .3, fa1: .5, ua2: -.3, fa2: -.6, th1: .1, sh1: .05, th2: -.12, sh2: .1 },
  kneelBy: { torso: .55, head: .45, ua1: 1.1, fa1: .7, ua2: .4, fa2: .2, th1: 1.6, sh1: -.15, th2: .25, sh2: -1.35 },
  reachOut: { torso: .25, head: .15, ua1: 1.45, fa1: 1.4, ua2: -.2, fa2: -.15, th1: .45, sh1: -.08, th2: -.32, sh2: -.05 },
  armUp: { torso: .02, head: -.25, ua1: 2.6, fa1: 2.75, ua2: -.15, fa2: -.1, th1: .28, sh1: -.05, th2: -.22, sh2: -.02 },
});
Object.assign(COL, { red: '#ff2a1e', fire: '#ff7a2a', hot: '#ffd27a', portal: '#ffc84a', sky: '#0c1838' });
