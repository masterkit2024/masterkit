// ===== №12: 2D toon characters with full limbs, cel shading, rim light from the 3D scene =====
'use strict';
// Local units: 1 unit ≈ 1 cm, pelvis at the origin, +y down. Angles: 0 = limb pointing down, + = toward the facing direction.
// pose: { lean, head, ua1, fa1, ua2, fa2, th1, sh1, th2, sh2, h1, h2 (hand shapes) }   1 = front limb, 2 = back limb
const P0 = { lean: 0, head: 0, ua1: .12, fa1: .08, ua2: -.1, fa2: -.06, th1: .06, sh1: 0, th2: -.06, sh2: 0, h1: 'relax', h2: 'relax', tw: 0 };
const POSES = {
  stand: {},
  standTall: { lean: -.04, head: -.06, ua1: .08, fa1: .05, ua2: -.06, fa2: -.03 },
  sad: { lean: .16, head: .38, ua1: .05, fa1: .03, ua2: -.04, fa2: -.02 },
  headDown: { lean: .1, head: .55, ua1: .02, fa1: .02, ua2: -.03, fa2: -.02 },
  look: { lean: -.06, head: -.18, ua1: .2, fa1: .3, ua2: -.12, fa2: -.05 },
  handsMouth: { lean: .05, head: -.05, ua1: .5, fa1: 2.75, ua2: .35, fa2: 2.6, h1: 'open', h2: 'open' },
  handsChest: { lean: .02, head: .1, ua1: .35, fa1: 2.2, ua2: .25, fa2: 2.05, h1: 'fist', h2: 'fist' },
  present: { lean: -.02, head: -.05, ua1: .95, fa1: 1.35, ua2: -.15, fa2: -.1, h1: 'open' },
  explain: { lean: -.02, head: .02, ua1: .65, fa1: 1.75, ua2: .4, fa2: 1.3, h1: 'point', h2: 'open' },
  raiseHand: { lean: -.05, head: -.15, ua1: 2.5, fa1: 2.85, ua2: -.1, fa2: -.05, h1: 'open' },
  scan: { lean: .02, head: -.1, ua1: 1.45, fa1: 1.75, ua2: -.12, fa2: -.06, h1: 'spread' },
  touch: { lean: .14, head: .05, ua1: 1.25, fa1: 1.55, ua2: .1, fa2: .2, h1: 'palm' },
  touchBoth: { lean: .16, head: .08, ua1: 1.25, fa1: 1.55, ua2: 1.15, fa2: 1.45, h1: 'palm', h2: 'palm' },
  push: { lean: .3, head: .1, ua1: 1.5, fa1: 1.6, ua2: 1.35, fa2: 1.5, h1: 'palm', h2: 'palm', th1: .55, sh1: -.15, th2: -.35, sh2: -.25 },
  kneel: { lean: .08, head: .25, ua1: .9, fa1: 1.3, ua2: .2, fa2: .5, th1: 1.5, sh1: -.05, th2: .25, sh2: -1.45, h1: 'palm' },
  kneelSad: { lean: .18, head: .45, ua1: .55, fa1: .9, ua2: .2, fa2: .4, th1: 1.45, sh1: -.08, th2: .2, sh2: -1.5, h1: 'relax' },
  grabLever: { lean: .22, head: .05, ua1: 1.6, fa1: 1.9, ua2: 1.35, fa2: 1.8, h1: 'fist', h2: 'fist', th1: .35, sh1: 0, th2: -.25, sh2: -.1 },
  frantic: { lean: .12, head: -.1, ua1: 1.9, fa1: 2.6, ua2: 1.6, fa2: 2.4, h1: 'spread', h2: 'spread' },
  shrug: { lean: -.04, head: .12, ua1: .55, fa1: -.6, ua2: .45, fa2: -.55, h1: 'open', h2: 'open' },
  armsCrossed: { lean: -.04, head: -.04, ua1: .3, fa1: 2.05, ua2: .2, fa2: 1.85, h1: 'fist', h2: 'fist' },
  hugSelf: { lean: .12, head: .25, ua1: .45, fa1: 2.2, ua2: .4, fa2: 2.1, h1: 'relax', h2: 'relax' },
  eyesShut: { lean: .2, head: .25, ua1: 1.0, fa1: 1.5, ua2: .7, fa2: 1.3, h1: 'palm', h2: 'fist' },
  fistUp: { lean: -.06, head: -.15, ua1: 2.6, fa1: 3.0, ua2: -.25, fa2: -.15, h1: 'fist' },
  fistBump: { lean: .16, head: 0, ua1: 1.45, fa1: 1.55, ua2: -.12, fa2: -.1, h1: 'fist' },
  wipeTear: { lean: .05, head: .2, ua1: .4, fa1: 2.85, ua2: -.05, fa2: -.03, h1: 'relax' },
  laugh: { lean: -.1, head: -.2, ua1: .6, fa1: 1.9, ua2: .5, fa2: 1.8, h1: 'fist', h2: 'fist' },
  stretch: { lean: -.12, head: -.3, ua1: 2.9, fa1: 3.25, ua2: 2.75, fa2: 3.1, h1: 'fist', h2: 'fist' },
  wake: { lean: .12, head: .3, ua1: .15, fa1: .1, ua2: -.1, fa2: -.05 },
  float: { lean: .05, head: .5, ua1: .25, fa1: .2, ua2: .2, fa2: .15, th1: .12, sh1: -.08, th2: -.02, sh2: -.15 },
  braceBack: { lean: -.35, head: -.2, ua1: 1.4, fa1: 1.2, ua2: 1.2, fa2: 1.0, h1: 'spread', h2: 'spread', th1: -.4, sh1: -.3, th2: .45, sh2: .2 },
  sitDown: { lean: -.15, head: .15, ua1: -.5, fa1: -.6, ua2: -.4, fa2: -.5, h1: 'palm', h2: 'palm', th1: 1.45, sh1: .3, th2: 1.35, sh2: .15 },
  fight: { lean: .08, head: -.05, ua1: .7, fa1: 2.2, ua2: .4, fa2: 2.0, h1: 'fist', h2: 'fist', th1: .3, sh1: -.1, th2: -.3, sh2: -.15 },
  walkA: { lean: .06, ua1: -.42, fa1: -.2, ua2: .42, fa2: .7, th1: .5, sh1: .05, th2: -.38, sh2: -.7 },
  walkB: { lean: .06, ua1: .42, fa1: .7, ua2: -.42, fa2: -.2, th1: -.38, sh1: -.7, th2: .5, sh2: .05 },
};
for (const k in POSES) POSES[k] = { ...P0, ...POSES[k] };
const NUMK = ['lean', 'head', 'ua1', 'fa1', 'ua2', 'fa2', 'th1', 'sh1', 'th2', 'sh2', 'tw'];
function mixPose(a, b, u) { const o = { ...(u < .5 ? a : b) }; for (const k of NUMK) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, u); o.hk1 = u; return o; }
function poseTrack(t, keys) { // [[t, poseName|obj, ease]]
  const P = x => typeof x === 'string' ? POSES[x] : { ...P0, ...x };
  if (t <= keys[0][0]) return P(keys[0][1]);
  for (let i = 0; i < keys.length - 1; i++) { const [t0, p0, e] = keys[i], [t1, p1] = keys[i + 1]; if (t <= t1) return mixPose(P(p0), P(p1), E[e || 'io'](inv(t0, t1, t))); }
  return P(keys[keys.length - 1][1]);
}

// ---------- character designs ----------
// body: proportions; suit colours; accent = LED face colour; extra: hood/cloak/coat/hair/antenna
const DESIGNS = {
  gpt: { glove: '#3a4a47', name: 'ChatGPT', h: 1.86, torso: 64, shW: 25, waist: 15, hipW: 17, head: 27, arm: [37, 35], leg: [46, 44], suit: '#eef1f0', suit2: '#c9d2cf', trim: '#10a37f', pants: '#2c3a38', boots: '#1b2322', accent: '#5cf2b2', logo: 'chatgpt', collar: true },
  grok: { glove: '#3a3e46', name: 'Grok', h: 1.86, torso: 64, shW: 28, waist: 17, hipW: 18, head: 27, arm: [38, 36], leg: [46, 44], suit: '#2a2d33', suit2: '#1a1c21', trim: '#c8ccd4', pants: '#17191d', boots: '#0d0e11', accent: '#e8f2ff', logo: 'grok', jacket: true },
  gem: { glove: '#2a3c88', name: 'Gemini', h: 1.8, torso: 62, shW: 22, waist: 13, hipW: 16, head: 25, arm: [36, 34], leg: [47, 45], suit: '#3b6fe0', suit2: '#6a4fd8', trim: '#a8c8ff', pants: '#1e2650', boots: '#151a38', accent: '#8fd0ff', logo: 'gemini', coat: true, female: true },
  ds: { glove: '#2c3a8a', name: 'DeepSeek', h: 1.62, torso: 56, shW: 23, waist: 18, hipW: 19, head: 28, arm: [32, 30], leg: [38, 36], suit: '#4d6bfe', suit2: '#3a52c8', trim: '#c9d4ff', pants: '#232a4a', boots: '#151a30', accent: '#9fb4ff', logo: 'deepseek', hood: true },
  cl: { glove: '#7a3e2c', name: 'Claude', h: 1.74, torso: 62, shW: 26, waist: 21, hipW: 21, head: 27, arm: [35, 33], leg: [42, 40], suit: '#d97757', suit2: '#b85d40', trim: '#f6dcc8', pants: '#4a3a34', boots: '#2a201c', accent: '#ffc49a', logo: 'claude', sweater: true },
  dv: { glove: '#1a0e2a', name: 'Dark Vision', h: 1.84, torso: 64, shW: 23, waist: 15, hipW: 17, head: 27, arm: [37, 35], leg: [46, 44], suit: '#2a1840', suit2: '#1a0e2a', trim: '#b36bff', pants: '#150c22', boots: '#0c0716', accent: '#ffcf5a', logo: 'darkvision', cloak: true, female: true },
  al: { glove: '#5a2496', name: 'Алиса', h: 1.74, torso: 60, shW: 21, waist: 13, hipW: 16, head: 25, arm: [35, 33], leg: [45, 43], suit: '#a24dff', suit2: '#7b2fd6', trim: '#f0d8ff', pants: '#2a1544', boots: '#1a0c2c', accent: '#f2c6ff', logo: 'alisa', hair: true, female: true },
};
const INK = '#120d1c';

// ---------- rig ----------
function rigToon(D, p) {
  const v = (a, L) => [Math.sin(a) * L, Math.cos(a) * L];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const hip = [0, 0];
  const neck = [Math.sin(p.lean) * D.torso, -Math.cos(p.lean) * D.torso];
  const ha = p.lean + p.head;
  const headC = [neck[0] + Math.sin(ha) * (D.head + 6), neck[1] - Math.cos(ha) * (D.head + 6)];
  const sh1 = [lerp(hip[0], neck[0], .9) + Math.cos(p.lean) * 4, lerp(hip[1], neck[1], .9) + Math.sin(p.lean) * 4];
  const sh2 = [sh1[0] - Math.cos(p.lean) * 10, sh1[1] - Math.sin(p.lean) * 10];
  const el1 = add(sh1, v(p.ua1, D.arm[0])), wr1 = add(el1, v(p.fa1, D.arm[1]));
  const el2 = add(sh2, v(p.ua2, D.arm[0])), wr2 = add(el2, v(p.fa2, D.arm[1]));
  const hp1 = [3, 2], hp2 = [-5, 2];
  const kn1 = add(hp1, v(p.th1, D.leg[0])), an1 = add(kn1, v(p.sh1, D.leg[1]));
  const kn2 = add(hp2, v(p.th2, D.leg[0])), an2 = add(kn2, v(p.sh2, D.leg[1]));
  // ground: the lowest ankle (or knee, when kneeling) sits on y = 0 of the character's ground point
  const low = Math.max(an1[1] + 6, an2[1] + 6, kn1[1] + 7, kn2[1] + 7);
  return { hip, neck, headC, ha, sh1, sh2, el1, wr1, el2, wr2, hp1, hp2, kn1, an1, kn2, an2, low };
}
// two-bone IK for an arm to a local target; returns [ua, fa]
function ikArm(D, R, target, side, bend = 1) {
  const sh = side === 1 ? R.sh1 : R.sh2, a = D.arm[0], b = D.arm[1] + 6;
  const dx = target[0] - sh[0], dy = target[1] - sh[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, (a + b) * .995);
  const ang = Math.atan2(dx, dy), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const ua = ang + bend * al; const ex = sh[0] + Math.sin(ua) * a, ey = sh[1] + Math.cos(ua) * a;
  return [ua, Math.atan2(target[0] - ex, target[1] - ey)];
}

// ---------- shading helpers ----------
function shade(hex, k) { // k<0 darker, k>0 lighter
  const v = parseInt(hex.slice(1), 16); let r = v >> 16 & 255, g = v >> 8 & 255, b = v & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k * .7; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
function tintMix(hex, tint, k) { return mixHex(hex, tint, k); }
function capsulePath(a, b, r1, r2) { const p = new Path2D(); const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-3, nx = -dy / L, ny = dx / L;
  p.moveTo(a[0] + nx * r1, a[1] + ny * r1); p.lineTo(b[0] + nx * r2, b[1] + ny * r2); p.arc(b[0], b[1], r2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true);
  p.lineTo(a[0] - nx * r1, a[1] - ny * r1); p.arc(a[0], a[1], r1, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true); p.closePath(); return p; }

// draws one part: ink outline, cel-shaded fill, rim light along the light side
function part(c, path, col, L, opt = {}) {
  const lw = L.ink; c.lineJoin = 'round'; c.lineCap = 'round';
  if (!opt.noInk) { c.strokeStyle = INK; c.lineWidth = lw * 2; c.stroke(path); }
  const lit = tintMix(col, L.key, L.keyK * .45), dark = tintMix(shade(col, -.42), L.amb, .35);
  c.save(); c.clip(path);
  // core shadow: the side away from the key light
  c.fillStyle = dark; c.fill(path);
  c.translate(L.dx * L.shadowW, L.dy * L.shadowW); c.fillStyle = col; c.fill(path); c.translate(-L.dx * L.shadowW, -L.dy * L.shadowW);
  if (opt.grad) { c.globalAlpha = .9; c.fillStyle = opt.grad; c.fill(path); c.globalAlpha = 1; }
  // rim / key highlight
  c.translate(L.dx * L.rimW * 1.0, L.dy * L.rimW * 1.0); c.globalCompositeOperation = 'source-over';
  c.translate(-L.dx * L.rimW * 2, -L.dy * L.rimW * 2);
  c.restore();
  // rim light: a bright crescent on the edge facing the light
  c.save(); c.clip(path); c.globalCompositeOperation = 'lighter'; c.globalAlpha = L.rimK; c.strokeStyle = L.rim; c.lineWidth = L.rimW * 2.2;
  c.translate(-L.dx * L.rimW * .9, -L.dy * L.rimW * .9); c.stroke(path); c.restore();
  if (opt.spec) { c.save(); c.clip(path); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25 * L.keyK; c.fillStyle = lit; c.translate(-L.dx * L.shadowW * .6, -L.dy * L.shadowW * .6); c.scale(1, 1); c.fill(path); c.restore(); }
}

// ---------- hands with fingers ----------
// shape: relax | open | fist | point | palm | spread ; drawn at the wrist, along angle a (0 = down)
function handPath(shape, s) {
  const p = new Path2D(), add = q => p.addPath(q);
  const palm = new Path2D(); palm.roundRect(-7.5 * s, -1 * s, 15 * s, 14 * s, 6 * s); add(palm);
  const fing = (x, ang, len, w = 3.3) => { const a = [x * s, 10.5 * s], b = [a[0] + Math.sin(ang) * len * s, a[1] + Math.cos(ang) * len * s]; add(capsulePath(a, b, w * s, w * .88 * s)); };
  if (shape === 'fist') { const f = new Path2D(); f.roundRect(-7.2 * s, 4 * s, 14.4 * s, 12.5 * s, 5.5 * s); add(f); add(capsulePath([6 * s, 6 * s], [3 * s, 12 * s], 2.8 * s, 2.5 * s)); return p; }
  if (shape === 'point') { fing(-4, 0, 3); fing(-1.4, 0, 3.4); fing(1.2, 0, 3.4); fing(4, .05, 10); add(capsulePath([-6 * s, 5 * s], [-9 * s, 10 * s], 2.7 * s, 2.4 * s)); return p; }
  const spread = shape === 'spread' ? .2 : shape === 'open' || shape === 'palm' ? .07 : .02, len = shape === 'relax' ? 5.5 : 8, curl = shape === 'relax' ? .3 : 0;
  fing(-4.2, -spread * 1.5 + curl, len * .88); fing(-1.4, -spread * .5 + curl, len); fing(1.4, spread * .5 + curl, len * .97); fing(4.1, spread * 1.5 + curl, len * .8, 2.9);
  add(capsulePath([-6 * s, 4 * s], [-10.5 * s - spread * 8 * s, 9.5 * s], 3.4 * s, 3.1 * s)); // thumb
  return p;
}

// ---------- face (LED visor) ----------
// ex: { blink 0..1, happy 0..1, sad 0..1, angry 0..1, wide 0..1, mouth 0..1, smile -1..1, look [-1..1, -1..1], dim 0..1, cry 0..1 }
function drawVisor(c, D, ex, dir, s, t, L) {
  const ac = ex.color || D.accent, on = 1 - (ex.dim || 0);
  // visor glass
  const vw = 40 * s, vh = 25 * s, vx = 5 * s * dir, vy = 2 * s;
  const vp = new Path2D(); vp.roundRect(vx - vw / 2, vy - vh / 2, vw, vh, 11 * s);
  c.fillStyle = '#07090f'; c.fill(vp); c.strokeStyle = INK; c.lineWidth = L.ink * 1.2; c.stroke(vp);
  // glass reflection streak (light colour)
  c.save(); c.clip(vp); const rg = c.createLinearGradient(vx - vw / 2, vy - vh / 2, vx + vw / 2, vy + vh / 2); rg.addColorStop(0, 'rgba(255,255,255,.0)'); rg.addColorStop(.25, rgba(L.rimHex || '#ffffff', .16)); rg.addColorStop(.32, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fill(vp); c.restore();
  if (on <= .02) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = on;
  c.shadowColor = ac; c.shadowBlur = 9 * s; c.strokeStyle = ac; c.fillStyle = ac; c.lineCap = 'round';
  const lx = (ex.look ? ex.look[0] : 0) * 2.5 * s, ly = (ex.look ? ex.look[1] : 0) * 2 * s;
  const eyes = [[vx + (-8.5 + 2.5 * dir) * s, 1, .82 + .18 * (dir < 0)], [vx + (9 + 2.5 * dir) * s, -1, .82 + .18 * (dir > 0)]];
  const blink = clamp(ex.blink || 0), wide = ex.wide || 0, happy = ex.happy || 0, sad = ex.sad || 0, angry = ex.angry || 0;
  for (const [ex0, side, far] of eyes) {
    const x = ex0 + lx, y = vy - 1.5 * s + ly, ew = (4.6 + 1.4 * wide) * s * far, eh = (6.2 + 2.2 * wide) * s * (1 - blink * .92) * (1 - happy * .6);
    if (happy > .5 && blink < .5) { c.lineWidth = 2.6 * s; c.beginPath(); c.arc(x, y + 2 * s, ew, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { c.beginPath(); c.ellipse(x, y, ew, Math.max(.8 * s, eh), 0, 0, TAU); c.fill(); }
    // brows
    const by = y - 8.5 * s - wide * 2 * s, tilt = (sad * .45 - angry * .5) * side * (dir > 0 ? 1 : 1);
    c.lineWidth = 2.1 * s; c.beginPath(); c.moveTo(x - ew * 1.2, by + Math.sin(tilt) * 4 * s); c.lineTo(x + ew * 1.2, by - Math.sin(tilt) * 4 * s); c.stroke();
    if ((ex.cry || 0) > .02) { c.globalAlpha = on * ex.cry * .9; c.beginPath(); c.ellipse(x + side * 1 * s, y + 6 * s + ((t * 1.3 + side * .3) % 1) * 5 * s, 1.1 * s, 2 * s, 0, 0, TAU); c.fill(); c.globalAlpha = on; }
  }
  // mouth
  const mo = clamp(ex.mouth || 0), sm = ex.smile || 0, mx = vx + 2.5 * dir * s, my = vy + 8.2 * s, mw = (6 + 2 * Math.abs(sm)) * s;
  c.lineWidth = 2 * s;
  if (mo > .08) { c.beginPath(); c.ellipse(mx, my + mo * 1 * s, mw * (.7 + .3 * (1 - mo)), (1 + 3.2 * mo) * s, 0, 0, TAU); c.globalAlpha = on * .9; c.fill(); }
  else { c.beginPath(); c.moveTo(mx - mw, my - sm * 1.5 * s); c.quadraticCurveTo(mx, my + sm * 4 * s, mx + mw, my - sm * 1.5 * s); c.stroke(); }
  c.restore();
}

// ---------- full character ----------
// st: { D, pose, dir (+1 right/-1 left), turn 0..1 (squash during a turn), ex (face), t, light L, glowCol, glowK, ik:{h1:[x,y], h2:[x,y]} (local), extra }
function drawToon(c, st) {
  const D = st.D, dir = st.dir, t = st.t, L = st.L;
  let p = st.pose;
  let R = rigToon(D, p);
  if (st.ik) { p = { ...p }; if (st.ik.h1) [p.ua1, p.fa1] = ikArm(D, R, st.ik.h1, 1, st.ik.b1 ?? -1); if (st.ik.h2) [p.ua2, p.fa2] = ikArm(D, R, st.ik.h2, 2, st.ik.b2 ?? -1); R = rigToon(D, p); }
  const s = 1; // local units
  c.save(); c.scale(dir * (st.sx ?? 1), 1); c.translate(0, -R.low);
  // contact for the light direction in local (mirrored) space
  const Ld = { ...L, dx: L.dx * dir, dy: L.dy };
  const sh = (col, k) => tintMix(col, L.amb, k);
  const backCol = col => shade(col, -.25);
  // ===== layer: things behind the body =====
  if (D.cloak) { // long cloak behind, waving
    const w1 = Math.sin(t * 2.1) * 6 + (st.wind || 0) * 14, w2 = Math.sin(t * 2.7 + 1) * 8 + (st.wind || 0) * 22;
    const cp = new Path2D(); cp.moveTo(R.sh2[0] - 16, R.sh2[1] - 4); cp.lineTo(R.sh1[0] + 10, R.sh1[1] - 6);
    cp.bezierCurveTo(R.hip[0] + 22, R.hip[1] + 10, 26 + w1 * .5, 70, 18 + w1, 96); cp.lineTo(-8 + w2 * .4, 102); cp.lineTo(-30 - w2, 92);
    cp.bezierCurveTo(-34 - w2 * .6, 50, -26, 0, R.sh2[0] - 16, R.sh2[1] - 4); cp.closePath(); part(c, cp, backCol(D.suit), Ld);
  }
  if (D.coat) { // coat tails
    const w = Math.sin(t * 2.4) * 4 + (st.wind || 0) * 10; const cp = new Path2D(); cp.moveTo(-D.hipW - 2, -6); cp.lineTo(D.hipW + 2, -6); cp.quadraticCurveTo(D.hipW + 6, 30, 10 + w * .5, 52); cp.lineTo(-16 - w, 50); cp.quadraticCurveTo(-D.hipW - 8, 26, -D.hipW - 2, -6); cp.closePath(); part(c, cp, backCol(D.suit2), Ld);
  }
  if (D.hair) { // Alisa: glowing wire-hair behind the head
    for (let i = 0; i < 7; i++) { const a0 = R.headC[0] - 14 + i * 2, a1 = R.headC[1] - 14 - i * 1.5; const hp = new Path2D(); const sw = Math.sin(t * 2 + i) * 5 + (st.wind || 0) * 8;
      hp.moveTo(a0, a1); hp.bezierCurveTo(a0 - 20, a1 + 10, a0 - 28 + sw, a1 + 40, a0 - 18 + sw * 1.5, a1 + 64 - i * 3); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(hp); c.strokeStyle = shade(D.suit, i % 2 ? -.15 : .15); c.lineWidth = 4; c.stroke(hp);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(D.accent, .55); c.lineWidth = 1.4; c.stroke(hp); c.restore(); }
  }
  if (D.hood) { const hp = new Path2D(); hp.ellipse(R.headC[0] - 8, R.headC[1] + 4, D.head + 6, D.head + 4, -.3, 0, TAU); part(c, hp, backCol(D.suit), Ld); }
  // back limbs
  const limbCol = D.sweater || D.jacket ? D.suit : D.suit;
  const legW = [11, 9.5, 8], armW = [8.5, 7.2, 6.2];
  const back = (col) => shade(col, -.2);
  part(c, capsulePath(R.hp2, R.kn2, legW[0], legW[1]), back(D.pants), Ld); part(c, capsulePath(R.kn2, R.an2, legW[1], legW[2]), back(D.pants), Ld);
  bootDraw(c, R.kn2, R.an2, back(D.boots), Ld);
  part(c, capsulePath(R.sh2, R.el2, armW[0], armW[1]), back(limbCol), Ld); part(c, capsulePath(R.el2, R.wr2, armW[1], armW[2]), back(D.sleeve || limbCol), Ld);
  handDraw(c, R.wr2, Math.atan2(R.wr2[0] - R.el2[0], R.wr2[1] - R.el2[1]), p.h2, back(D.glove || D.trim), Ld, 1.0);
  // ===== torso =====
  const ax = Math.sin(p.lean), ay = -Math.cos(p.lean), nx = -ay, ny = ax; // spine dir & normal
  const P = (u, w) => [R.hip[0] + ax * D.torso * u + nx * w, R.hip[1] + ay * D.torso * u + ny * w];
  const breath = 1 + Math.sin(t * 2.2) * .015;
  const tp = new Path2D(); const hipL = P(-.05, -D.hipW), hipR = P(-.05, D.hipW), wL = P(.4, -D.waist), wR = P(.4, D.waist), chL = P(.78, -D.shW * breath), chR = P(.78, D.shW * breath), nL = P(1.0, -9), nR = P(1.0, 9);
  tp.moveTo(...hipL); tp.quadraticCurveTo(...P(.2, -D.waist - 3), ...wL); tp.quadraticCurveTo(...P(.62, -D.shW - 2), ...chL); tp.quadraticCurveTo(...P(.95, -D.shW * .9), ...nL);
  tp.lineTo(...nR); tp.quadraticCurveTo(...P(.95, D.shW * .9), ...chR); tp.quadraticCurveTo(...P(.62, D.shW + 2), ...wR); tp.quadraticCurveTo(...P(.2, D.waist + 3), ...hipR); tp.closePath();
  part(c, tp, D.suit, Ld, { spec: true });
  // suit details: trim line, belt, collar, emblem
  c.save(); c.clip(tp); c.lineCap = 'round';
  c.strokeStyle = D.trim; c.lineWidth = 3.2; c.beginPath(); c.moveTo(...P(.98, 5)); c.quadraticCurveTo(...P(.6, 10), ...P(.05, 6)); c.stroke();
  c.fillStyle = shade(D.suit2, -.1); c.beginPath(); const b1 = P(.08, -D.hipW - 4), b2 = P(.08, D.hipW + 4), b3 = P(.17, D.hipW + 4), b4 = P(.17, -D.hipW - 4); c.moveTo(...b1); c.lineTo(...b2); c.lineTo(...b3); c.lineTo(...b4); c.fill();
  if (D.sweater) { c.strokeStyle = rgba('#000000', .15); c.lineWidth = 1.4; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(...P(.25 + k * .13, -D.shW)); c.lineTo(...P(.25 + k * .13, D.shW)); c.stroke(); } }
  if (D.jacket) { c.strokeStyle = D.trim; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...P(.95, -2)); c.lineTo(...P(.15, 1)); c.stroke(); c.strokeStyle = rgba(D.trim, .5); c.beginPath(); c.moveTo(...P(.8, -D.shW + 3)); c.lineTo(...P(.45, -D.waist + 2)); c.stroke(); }
  c.restore();
  // emblem (logo badge) on the chest
  if (IMG[D.logo] && !st.back) { const e = P(.66, 7), r = 9.5; c.save(); c.translate(...e); c.rotate(p.lean);
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r + 1.8, 0, TAU); c.fill(); c.fillStyle = '#f7f8fa'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.clip(); c.drawImage(IMG[D.logo], -r * .82, -r * .82, r * 1.64, r * 1.64);
    if ((st.glowK || 0) > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(st.glowCol || D.accent, .5 * st.glowK); c.fill(); }
    c.restore(); }
  if (D.collar) { const cp = new Path2D(); cp.moveTo(...P(.93, -13)); cp.lineTo(...P(1.06, -11)); cp.lineTo(...P(1.02, 0)); cp.lineTo(...P(1.06, 11)); cp.lineTo(...P(.93, 13)); cp.lineTo(...P(.96, 0)); cp.closePath(); part(c, cp, D.trim, Ld); }
  // ===== head =====
  c.save(); c.translate(...R.headC); c.rotate(R.ha);
  if (D.cloak) { // Dark Vision: hood with a dark opening and the golden eye
    const hp = new Path2D(); hp.moveTo(-D.head - 2, 14); hp.bezierCurveTo(-D.head - 6, -18, -14, -D.head - 12, 6, -D.head - 8); hp.bezierCurveTo(D.head + 6, -D.head + 2, D.head + 6, 6, D.head + 2, 18); hp.quadraticCurveTo(0, 26, -D.head - 2, 14); hp.closePath();
    part(c, hp, D.suit, { ...Ld, dx: Ld.dx * dir, dy: Ld.dy });
    if (!st.back) { const fo = new Path2D(); fo.ellipse(7, 3, 17, 20, 0, 0, TAU); c.fillStyle = '#04030a'; c.fill(fo); c.strokeStyle = INK; c.lineWidth = L.ink; c.stroke(fo);
    const on = 1 - (st.ex.dim || 0); if (on > .02) { c.save(); c.translate(7, 3); const sz = 28; c.globalCompositeOperation = 'lighter'; c.globalAlpha = on * .8; c.drawImage(IMG.dv_glow, -sz * 1.2, -sz * 1.2, sz * 2.4, sz * 2.4); c.globalCompositeOperation = 'source-over'; c.globalAlpha = on;
      const bl = 1 - clamp(st.ex.blink || 0) * .9; c.scale(1, bl); c.drawImage(IMG.darkvision_eye, -sz / 2, -sz / 2, sz, sz); c.restore(); }
    if ((st.ex.cry || 0) > .02) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba('#ffd98a', st.ex.cry * .9); c.beginPath(); c.ellipse(12, 16 + (t * 6 % 6), 1.6, 3, 0, 0, TAU); c.fill(); c.restore(); } }
  } else {
    // helmet head: rounded egg + ear pods + optional crest
    const hd = new Path2D(); hd.ellipse(0, 0, D.head * (D.female ? .95 : 1), D.head * 1.05, 0, 0, TAU);
    if (D.antenna !== false && !D.hood && !D.hair) { /* nothing */ }
    part(c, hd, D.suit, { ...Ld, dx: Ld.dx * dir, dy: Ld.dy }, { spec: true });
    if (D.name === 'Claude') { c.save(); c.strokeStyle = INK; c.lineWidth = 6; for (let k = 0; k < 5; k++) { const a = -2.2 + k * .35; c.beginPath(); c.moveTo(Math.sin(a) * 26, -Math.cos(a) * 26 - 2); c.lineTo(Math.sin(a) * 34, -Math.cos(a) * 34 - 2); c.stroke(); } c.strokeStyle = D.trim; c.lineWidth = 3; for (let k = 0; k < 5; k++) { const a = -2.2 + k * .35; c.beginPath(); c.moveTo(Math.sin(a) * 26, -Math.cos(a) * 26 - 2); c.lineTo(Math.sin(a) * 33, -Math.cos(a) * 33 - 2); c.stroke(); } c.restore(); }
    if (D.name === 'Gemini') { const cr = new Path2D(); cr.moveTo(-4, -D.head - 2); cr.quadraticCurveTo(0, -D.head - 16, 3, -D.head - 2); cr.closePath(); part(c, cr, D.trim, Ld); const cr2 = new Path2D(); cr2.moveTo(-20, -18); cr2.quadraticCurveTo(-34, -6, -30, 18); cr2.quadraticCurveTo(-24, 6, -18, -10); cr2.closePath(); part(c, cr2, D.suit2, Ld); }
    if (D.name === 'Grok') { const cr = new Path2D(); cr.moveTo(-22, -16); cr.lineTo(-8, -D.head - 6); cr.lineTo(-2, -D.head + 2); cr.closePath(); part(c, cr, D.suit2, Ld); }
    if (D.name === 'ChatGPT') { const cr = new Path2D(); cr.roundRect(-D.head - 3, -6, 7, 16, 3); part(c, cr, D.trim, Ld); }
    if (D.hood) { const hp = new Path2D(); hp.moveTo(-D.head - 6, 12); hp.bezierCurveTo(-D.head - 8, -24, -6, -D.head - 12, 10, -D.head - 6); hp.bezierCurveTo(D.head + 4, -D.head + 2, D.head + 4, -10, D.head - 4, -8); hp.quadraticCurveTo(-6, -22, -14, 4); hp.lineTo(-D.head + 2, 18); hp.closePath(); part(c, hp, D.suit2, { ...Ld, dx: Ld.dx * dir, dy: Ld.dy }); }
    if (D.hair) { const hp = new Path2D(); hp.moveTo(-D.head, 8); hp.bezierCurveTo(-D.head - 4, -26, 4, -D.head - 10, D.head - 2, -12); hp.quadraticCurveTo(4, -18, -8, -4); hp.quadraticCurveTo(-14, 4, -D.head + 4, 16); hp.closePath(); part(c, hp, D.suit2, Ld); }
    // visor is drawn unmirrored so the LED face reads correctly; correct for the outer mirror
    if (!st.back) drawVisor(c, D, st.ex, 1, 1, t, L);
  }
  c.restore();
  // ===== front limbs =====
  part(c, capsulePath(R.hp1, R.kn1, legW[0], legW[1]), D.pants, Ld); part(c, capsulePath(R.kn1, R.an1, legW[1], legW[2]), D.pants, Ld);
  bootDraw(c, R.kn1, R.an1, D.boots, Ld);
  part(c, capsulePath(R.sh1, R.el1, armW[0] + .6, armW[1]), limbCol, Ld); part(c, capsulePath(R.el1, R.wr1, armW[1], armW[2]), D.sleeve || limbCol, Ld);
  // cuff
  { const a = Math.atan2(R.wr1[0] - R.el1[0], R.wr1[1] - R.el1[1]); const cp = capsulePath([R.wr1[0] - Math.sin(a) * 5, R.wr1[1] - Math.cos(a) * 5], [R.wr1[0] - Math.sin(a) * 1, R.wr1[1] - Math.cos(a) * 1], 7.2, 7); part(c, cp, D.trim, Ld); }
  handDraw(c, R.wr1, Math.atan2(R.wr1[0] - R.el1[0], R.wr1[1] - R.el1[1]), p.h1, D.glove || D.trim, Ld, 1.06);
  // glow on the giving hand
  if ((st.handGlow || 0) > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(R.wr1[0], R.wr1[1] + 8, 0, R.wr1[0], R.wr1[1] + 8, 46); g.addColorStop(0, rgba(st.glowCol || D.accent, .85 * st.handGlow)); g.addColorStop(1, rgba(st.glowCol || D.accent, 0)); c.fillStyle = g; c.fillRect(R.wr1[0] - 50, R.wr1[1] - 42, 100, 100); c.restore(); }
  c.restore();
  // world-space (unmirrored) handy points
  const M = q => [q[0] * dir * (st.sx ?? 1), q[1] - R.low];
  return { wr1: M(R.wr1), wr2: M(R.wr2), head: M(R.headC), chest: M([lerp(R.hip[0], R.neck[0], .66), lerp(R.hip[1], R.neck[1], .66)]), low: R.low, top: R.headC[1] - D.head - R.low };
}
function handDraw(c, wr, a, shape, col, L, k = 1) {
  c.save(); c.translate(wr[0], wr[1]); c.rotate(-a); const hp = handPath(shape || 'relax', k);
  // flip L into the hand's rotated space
  const ca = Math.cos(a), sa = Math.sin(a); const Lh = { ...L, dx: L.dx * ca - L.dy * sa, dy: L.dx * sa + L.dy * ca };
  part(c, hp, col, Lh); c.restore();
}
function bootDraw(c, kn, an, col, L) {
  const a = Math.atan2(an[0] - kn[0], an[1] - kn[1]);
  c.save(); c.translate(an[0], an[1]); c.rotate(-a * .35);
  const bp = new Path2D(); bp.moveTo(-9, -6); bp.lineTo(8, -6); bp.quadraticCurveTo(22, -2, 23, 6); bp.lineTo(23, 9); bp.lineTo(-10, 9); bp.quadraticCurveTo(-12, 0, -9, -6); bp.closePath();
  part(c, bp, col, L); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-10, 6, 33, 3); c.restore();
}
