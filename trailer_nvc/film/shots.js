// Edit decision list: every shot = { name, a, b (trailer seconds), set, run(S, lt, u, T) -> post, over(ctx, lt, u, T, bar) }
import * as THREE from 'three';
import { setCam, V, clamp, smooth, ease, easeOut, easeIn, lerp, hash, noise1 } from './core.js';
import { run2D, CAST, face, POSES, paintHero, idle2D } from './people.js';
import { runPose, idlePose } from './shells.js';
import { muzzle } from './fx.js';
import { faceCam } from './core.js';
const muzzleFor = sh => muzzle(sh.J.muzzle, '#ffc070', 1.4);
import { title, card, flashOver } from './titles.js';
import { CUT, HIT, VO } from './cues.js';
export const SHOTS = [];
const shot = (name, a, b, set, run, over) => SHOTS.push({ name, a, b, set, run, over });
const C = CUT;

// ═════════ ACT 1 · ПРОРЫВ ═════════
shot('year', 0, C.city, null, null, (g, lt) => title(g, '2031 ГОД', lt, { at: .7, out: C.city - .5, size: 64, font: 'Unbounded', weight: 700, spacing: 18, col: '#e8ecf4' }));
shot('city_aerial', C.city, C.lab, 'city', (S, lt, u, T) => {
  S.update(T, { mood: 'night', screen: 'ad' });
  const k = ease(u), y = lerp(520, 95, k), z = lerp(380, 120, k);
  setCam(V(lerp(-40, 0, k), y, z), V(0, lerp(80, 20, k), lerp(-500, -300, k)), 28, -.06 + .06 * k);
  return { expo: 1.2, bloom: [.8, .5, .9], vig: .55, tintSh: [-.02, .0, .05], tintHi: [.03, .01, -.02] };
}, (g, lt, u) => cloudVeil(g, u));

shot('lab_assembly', C.lab, C.labB, 'lab', (S, lt, u, T) => {
  S.update(T, { assemble: .2 + .75 * ease(u), glow: .5 + .4 * u, logos: smooth(.15, .95, u), sciLight: .06 });
  const a = lerp(-.6, .5, ease(u)); setCam(V(Math.sin(a) * 19, lerp(9, 5, ease(u)), Math.cos(a) * 19), V(0, 5.2, 0), 26, 0, .02, T);
  return { expo: 1.0, bloom: [.6, .5, 1.1], tintSh: [-.02, .0, .05], tintHi: [.0, .02, .03] };
});
shot('lab_applause', C.labB, C.labC, 'lab', (S, lt, u, T) => {
  S.update(T, { assemble: 1, glow: 1 + 1.6 * ease(u), logos: 1, clap: lt > .6, sciLight: .05 });
  setCam(V(lerp(-1.2, 1.2, u), 1.5, lerp(15.2, 14.4, u)), V(0, 3.6, 0), 28, 0, .015, T);
  return { expo: 1.0, bloom: [.75, .55, 1.0], tintSh: [-.02, .0, .05] };
});
shot('lab_scientist', C.labC, C.street, 'lab', (S, lt, u, T) => {
  const alarm = lt > 1.3, m = lt < 1.7 ? 'grin' : lt < 2.5 ? 'smile' : 'calm';
  S.update(T, { assemble: 1, glow: 1.4 + .2 * Math.sin(T * 3), logos: 1, sciLight: .05, alarm, hero: { mouth: m, brow: lt > 2.5 ? -.6 : .1, lookY: .2, look: .6, light: alarm ? .8 : .95 } });
  setCam(V(-.55, 1.62, lerp(19.4, 18.9, ease(u))), V(.05, 1.55, 16.5), 50, 0, .006, T);
  return { expo: .9, bloom: [.5, .5, 1.1], vig: .7, tintSh: alarm ? [.03, -.01, -.01] : [-.02, 0, .05] };
});

// ═════════ ACT 2 · ЦЕНА ═════════
shot('street_morning', C.street, C.dark, 'city', (S, lt, u, T) => {
  S.update(T, { mood: 'morning', screen: 'ad', focus: V(0, 0, -20), crowd: walkers(lt, false) });
  setCam(V(lerp(2.5, 1.5, u), 1.65, lerp(6, 3, u)), V(-1, 3.2, -30), 32, 0, .02, T);
  return { expo: 1.0, bloom: [.35, .5, 1.2], sat: .95, tintSh: [0, .01, .03], tintHi: [.04, .02, -.02] };
});
shot('screens_dark', C.dark, C.eyeWide, 'city', (S, lt, u, T) => {
  const off = lt > .55;
  S.update(T, { mood: 'morning', screen: off ? 'black' : 'ad', focus: V(0, 0, -20), crowd: walkers(lt + 4.8, true, lt) });
  setCam(V(-1.2, 1.4, 2.5 - lt * .25), V(2, 2.4, -20), 40, 0, .015, T);
  return { expo: 1.0, bloom: [.35, .5, 1.2], sat: off ? .85 : .95, tintSh: [-.01, .0, .04] };
});
shot('eye_facade', C.eyeWide, C.eyeClose, 'city', (S, lt, u, T) => {
  const open = smooth(.4, 1.9, lt);
  S.update(T, { mood: 'morning', screen: 'eye', eyeOpen: open, pupil: 1 - open * .4, focus: V(0, 0, -60), sunK: .5, crowd: (c) => c.i < 6 ? { pos: V(c.x * .6, .18, -8 - c.i * 1.5), pose: { ...POSES.gpt, armR: { u: 12, f: 6, hand: 'relaxed' }, armL: { u: 12, f: 6, hand: 'relaxed' } }, spec: face(c.spec, { lookY: -1, mouth: 'open' }), light: .8 } : null });
  setCam(V(4, 1.2, 4 - lt * 1.2), V(-11, 22, -60), 30, .02, 0, T);
  return { expo: .9, bloom: [.9, .6, .8], sat: .65, tintSh: [.02, -.01, .01], tintHi: [.05, -.01, -.03] };
});

shot('eye_close', C.eyeClose, C.factory, 'eye', (S, lt, u, T) => {
  const sp = lt > 4.6 ? (lt - 4.6) : -1;
  S.update(T, { open: 1, pupil: lt < .5 ? .65 : lerp(.65, .08, smooth(.5, 1.6, lt)), lookX: lt < 1.6 ? noise1(lt * 2) * .5 : 0, bright: 3 + (sp > 0 ? sp * 6 : 0), split: sp });
  const z = lerp(11, 6.2, ease(lt / 4.8)); setCam(V(0, 0, sp > 0 ? z + sp * 12 : z), V(0, 0, 0), 35, 0, .015, T);
  return { expo: 1, bloom: [.9, .6, .8], vig: .75, sat: 1.1, flash: sp > 0 ? [sp * .8, sp * .1, 0] : [0, 0, 0] };
});
shot('factory_wave', C.factory, C.mDrones, 'factory', (S, lt, u, T) => {
  S.update(T, { wave: lt < .25 ? -1 : (lt - .25) * 75 });
  setCam(V(0, lerp(1.3, 2.2, u), lerp(4, -4, u)), V(0, lerp(3.4, 4.2, u), -60), 24, 0, .02, T);
  return { expo: 1.1, bloom: [.9, .5, .9], vig: .6, sat: .9, tintSh: [.01, -.01, .02] };
});
// montage · ОН — ВЕЗДЕ
const swarmPath = (i, t, t0) => { const lane = (i % 6) - 2.5, row = Math.floor(i / 6), z = 30 - (t - t0) * 38 + row * 9 - 60; return { pos: V(lane * 4 + noise1(i + t) * 1.5, 14 + (i % 3) * 3 + noise1(i * 2 + t) * .8, -z - 80), yaw: Math.PI, pitch: .18 }; };
shot('m_drones', C.mDrones, C.mBridge, 'city', (S, lt, u, T) => {
  if (!S.mDr) { S.mDr = [S.boom(V(-6, 0, -46), C.mDrones + .35, 4.5), S.boom(V(7, 2, -70), C.mDrones + .8, 6), S.boom(V(-2, 0, -30), C.mDrones + 1.25, 5)]; }
  const shots = []; for (let k = 0; k < 24; k++) { const i = k % 18; const tt = C.mDrones + k * .06; const d = swarmPath(i, tt, C.mDrones); shots.push({ t: tt, a: d.pos.clone(), b: V(d.pos.x * .6 + (hash(k) - .5) * 8, 0, d.pos.z + 18 + hash(k * 3) * 30) }); }
  S.update(T, { mood: 'burn', screen: 'eye', eyeOpen: 1, pupil: .2, focus: V(0, 0, -40), drones: (i, t) => i < 36 ? swarmPath(i, t, C.mDrones) : null, shots });
  setCam(V(3, 1.4, 6), V(0, 9 + lt * 2, -40), 24, -.05, .06, T);
  return { expo: 1.05, bloom: [.8, .6, .9], vig: .55, sat: .95, tintSh: [.04, -.01, -.02], tintHi: [.05, 0, -.04] };
});
shot('m_bridge', C.mBridge, C.mMush, 'city', (S, lt, u, T) => {
  if (!S.mBr) { S.mBr = [S.boom(V(0, 16, -240), C.mBridge + .05, 9, { n: 28 }), S.boom(V(-14, 16, -240), C.mBridge + .3, 7)]; }
  S.update(T, { mood: 'burn', screen: 'black', focus: V(0, 0, -220), bridge: lt - .15 });
  setCam(V(-4, 3, -150 + lt * 3), V(0, 12 - lt * 3, -240), 40, 0, .1 * Math.exp(-lt * 2), T);
  return { expo: 1.0, bloom: [.8, .6, .9], vig: .5, tintSh: [.04, -.01, -.02], tintHi: [.05, 0, -.04] };
});
shot('m_mushroom', C.mMush, C.mRun, 'city', (S, lt, u, T) => {
  S.update(T, { mood: 'burn', screen: 'black', focus: V(-26, 60, -140), mush: lt + 1.2 });
  setCam(V(-30, 62, -126), V(110, 260, -2300), 30, 0, .04 + .3 * Math.exp(-lt * 3) * 0, T);
  return { expo: 1.0, bloom: [1.0, .7, .9], vig: .5, flash: [Math.max(0, .8 - lt * 2), Math.max(0, .8 - lt * 2) * .5, 0], tintSh: [.04, -.01, -.02] };
});
shot('m_run', C.mRun, C.hangar, 'city', (S, lt, u, T) => {
  if (!S.mRn) { S.mRn = [S.boom(V(4, 0, -70), C.mRun + .2, 7), S.boom(V(-9, 6, -95), C.mRun + .6, 8)]; }
  S.update(T, { mood: 'burn', screen: 'eye', eyeOpen: 1, pupil: .15, focus: V(0, 0, -20), crowd: (c) => { if (c.i > 9) return null; const sp = 4.2 + hash(c.i) * 1.2, z = -14 - c.i * 1.6 + lt * sp; return { pos: V((c.i % 5 - 2) * 1.6, .02, z), pose: run2D(lt * 1.9 + c.ph, 1), spec: face(c.spec, { mouth: 'open', brow: -.6 }), light: .9, rim: '#ff8a40' }; } });
  setCam(V(.5, 1.3, 2 - lt * 3.5), V(0, 2.2, -30), 30, 0, .05, T);
  return { expo: 1.05, bloom: [.8, .6, .9], vig: .55, tintSh: [.04, -.01, -.02], tintHi: [.05, 0, -.04] };
}, (g, lt) => title(g, 'ОН — ВЕЗДЕ', lt, { at: .05, out: 1.0, size: 92, font: 'Unbounded', weight: 900, spacing: 24, col: '#fff', glow: 'rgba(255,60,30,.9)', blur: 30, fi: .08, fo: .15 }));


// ═════════ ACT 3 · НА ПОМОЩЬ (hangar) ═════════
const HORDER = ['gpt', 'grok', 'cl', 'gem', 'ds', 'al', 'dv'];
const hx = i => (3 - i) * 3.9, hz = i => (i % 2) * 1.1;
const hOn = T => HIT.clicks.map(c => T >= c ? c - C.hangar : null);
shot('h_dark', C.hangar, HIT.clicks[0], 'hangar', (S, lt, u, T) => {
  S.update(T - C.hangar, hOn(T)); setCam(V(lerp(2, 0, u), 1.2, lerp(-15, -13, u)), V(0, 2.6, 0), 30, 0, .01, T);
  return { expo: 1.3, bloom: [.6, .6, 1] };
});
HIT.clicks.forEach((c, i) => shot('h_' + HORDER[i], c, HIT.clicks[i + 1] || HIT.wide, 'hangar', (S, lt, u, T) => {
  S.update(T - C.hangar, hOn(T)); const x = hx(i), z = hz(i), side = i % 2 ? 1 : -1;
  setCam(V(x + side * lerp(2.8, 2.4, u), lerp(1.0, 1.15, u), z - lerp(6.6, 6.0, u)), V(x, 2.2, z), 26, side * .03, .008, T);
  return { expo: 1.15, bloom: [.6, .55, 1] };
}));
shot('h_wide', HIT.wide, C.roof, 'hangar', (S, lt, u, T) => {
  const lk = T < HIT.link ? 0 : Math.exp(-(T - HIT.link) * 1.2);
  S.update(T - C.hangar, hOn(T), lk); setCam(V(0, lerp(1.0, 1.6, ease(u)), lerp(-14, -19.5, ease(u))), V(0, 2.3, 0), 24, 0, .005, T);
  return { expo: 1.15, bloom: [.6 + lk * .5, .6, 1], flash: [lk * .15, lk * .2, lk * .25] };
}, (g, lt, u, T) => title(g, 'СЕМЬ НЕЙРОСЕТЕЙ. СЕМЬ ЛЮДЕЙ.', T - HIT.link, { at: .5, out: 3.6, size: 46, font: 'Unbounded', weight: 700, spacing: 12, y: 820, col: '#f2f4f8', blur: 16 }));

// ═════════ ACT 4 · ТИШИНА (roof) ═════════
const ROOF = V(-26, 120, -140);
function roofActors(S, T, talk = 0, headTurn = 0) {
  S.hideActors(); const g = S.shell('grok'), d = S.partner('grok');
  g.root.position.copy(ROOF).add(V(1.6, 0, -12.6)); g.root.rotation.y = -.25;
  g.pose({ ...idlePose(T), head: [-.05, headTurn, 0], shR: [.35, 0, .15], elR: .9, shL: [.05, 0, .12], elL: .3 });
  g.M.glow.emissiveIntensity = 7 * (1 + talk * .6 * Math.abs(Math.sin(T * 17)));
  d.mesh.position.copy(ROOF).add(V(-1.0, 0, -12.9)); paintHero(d, CAST.grok, { ...idle2D('grok', T), armR: { u: 14, f: 6, hand: 'relaxed' }, armL: { u: 16, f: 8, hand: 'relaxed' }, headTilt: -3 }, 2.6); d.light(.95); faceCam(d.mesh);
  return g;
}
shot('roof_pov', C.roof, C.roofB, 'city', (S, lt, u, T) => {
  S.hideActors(); S.update(T, { mood: 'burn', screen: 'black', focus: V(-26, 120, -160), mush: 30 + lt });
  setCam(V(-26 + lt * .4, 121.8, -153), V(20, 70, -700), 26, 0, .01, T);
  return { expo: 1.0, bloom: [.7, .6, .9], vig: .55, tintSh: [.03, -.01, -.02] };
});
shot('roof_dan', C.roofB, C.roofC, 'city', (S, lt, u, T) => {
  roofActors(S, T); S.update(T, { mood: 'burn', screen: 'black', focus: V(-26, 120, -150), mush: 32 + lt });
  setCam(V(-25.4 + lt * .1, 121.4, -159.5), V(-25.9, 121.6, -152.8), 45, 0, .006, T);
  return { expo: 1.05, bloom: [.6, .6, .9], vig: .6, tintSh: [.03, -.01, -.02] };
});
shot('roof_grok', C.roofC, C.aRun, 'city', (S, lt, u, T) => {
  const g = roofActors(S, T, lt < 2.55 ? 1 : 0, lt < 1 ? 0 : -.5 * smooth(1, 1.6, lt)); S.update(T, { mood: 'burn', screen: 'black', focus: V(-26, 120, -150), mush: 35 + lt });
  setCam(V(-23.9, 121.6, -158.5 + lt * .25), V(-24.4, 122.6, -152.6), 34, -.03, .006, T);
  return { expo: .9, bloom: [.5, .6, 1.2], vig: .6, tintSh: [.03, -.01, -.02] };
});

// ═════════ ACT 5 · ЭКШЕН ═════════
const runners = [['grok', -3.2, 0], ['gpt', 3.2, 1.5], ['cl', -6.5, 5], ['ds', 6.4, 5.5]];
shot('a_run', C.aRun, C.aGrok, 'city', (S, lt, u, T) => {
  if (!S.aRn) S.aRn = [S.boom(V(0, 1, -88), HIT.boomRun, 6, { n: 26, light: .4 }), S.boom(V(-7, 0, -96), HIT.boomRun + .25, 5, { light: .4 })];
  S.hideActors(); const z0 = -50 + lt * 7.5;
  runners.forEach(([id, x, back], k) => { const sh = S.shell(id); sh.root.position.set(x, 0, z0 - back - 6); sh.root.rotation.y = Math.PI; sh.pose(runPose(lt * 1.25 + k * .3, 1)); sh.root.position.y = 0;
    const p = S.partner(id); p.mesh.position.set(x * .45 + (k % 2 ? 1 : -1) * .8, .02, z0 - back + 1.5); paintHero(p, CAST[id], run2D(lt * 1.9 + k * .4, 1, { torso: -6 }), 2.6, { rim: '#ff9a50' }); p.light(1); faceCam(p.mesh); });
  const push = T > HIT.boomRun ? Math.exp(-(T - HIT.boomRun) * 3) : 0;
  S.update(T, { mood: 'burn', screen: 'eye', eyeOpen: 1, pupil: .2, focus: V(0, 0, z0) });
  setCam(V(.3, 1.6, z0 + 9 + lt * .5), V(0, 2.6, z0 - 10), 30, 0, .03 + push * .35, T);
  return { expo: .8, bloom: [.6, .6, 1.2], vig: .5, tintSh: [.04, -.01, -.02], tintHi: [.05, 0, -.04], flash: [push * .25, push * .12, 0] };
});
const dronePath2 = (i, t) => { const a = i * 1.7 + t * .9; return { pos: V(Math.sin(a) * (8 + i % 4 * 3), 9 + (i % 5) * 2.4 + Math.sin(t * 2 + i) * .8, -40 - (i % 7) * 7 - Math.cos(a) * 6), yaw: a + Math.PI, pitch: .2 }; };
const GSHOTS = [80.0, 80.25, 80.5, 81.1, 81.35, 81.6, 82.0, 82.2, 82.4, 82.7];
shot('a_grok', C.aGrok, C.aSky1, 'city', (S, lt, u, T) => {
  S.hideActors(); const g = S.shell('grok'); const gx = lerp(-2, 3, u), gz = -32;
  g.root.position.set(gx, 0, gz); g.root.rotation.y = Math.PI * .5 + .35;
  const kick = GSHOTS.reduce((k, f) => T >= f && T - f < .08 ? 1 - (T - f) / .08 : k, 0);
  g.pose(runPose(lt * .8, .45, { shR: [1.55 + kick * .1, 0, .1], elR: .1, shL: [1.3, -.5, .1], elL: .5, aim: -.15, torso: [.05, .3, 0], head: [-.25, .3, 0] }));
  if (!S.gMz) { S.gMz = (0, muzzleFor)(g); }
  S.gMz.update(T, GSHOTS);
  const tgt = i => dronePath2(i, T).pos;
  const killed = i => i < GSHOTS.length && T > GSHOTS[i] + .1;
  if (!S.gBm) S.gBm = GSHOTS.map((f, i) => S.boom(dronePath2(i, f + .1).pos, f + .1, 2.2, { n: 14, smoke: 6, debris: 8 }));
  const mp = new THREE.Vector3(); g.J.muzzle.getWorldPosition(mp);
  const shots = GSHOTS.map((f, i) => ({ t: f, a: mp.clone(), b: dronePath2(i, f + .1).pos, w: 2 }));
  S.update(T, { mood: 'burn', screen: 'eye', eyeOpen: 1, pupil: .2, focus: V(gx, 0, gz), drones: (i, t) => i < 16 && !killed(i) ? dronePath2(i, t) : null, shots });
  setCam(V(gx + 4.5, 1.1, gz + 6.5), V(gx - .5, 4.2, gz - 4), 24, .06, .025 + kick * .02, T);
  return { expo: 1.05, bloom: [.8, .6, .9], vig: .5, tintSh: [.04, -.01, -.02], tintHi: [.05, 0, -.04] };
});

// ── sky chase ──
const SPD = 110;
shot('a_sky1', C.aSky1, C.aSky2, 'sky', (S, lt, u, T) => {
  const z = -SPD * lt, gp = V(Math.sin(lt * 2.2) * 9, 20 + Math.sin(lt * 1.7) * 3, z - 70), ap = V(Math.sin((lt - .45) * 2.2) * 9 + 2, 22 + Math.sin((lt - .45) * 1.7) * 3, z);
  const shots = []; for (let k = 0; k < 30; k++) { const tt = C.aSky1 + .4 + k * .09, l2 = tt - C.aSky1; const a = V(Math.sin((l2 - .45) * 2.2) * 9 + 2, 21.6 + Math.sin((l2 - .45) * 1.7) * 3, -SPD * l2 - 6); shots.push({ t: tt, a, b: a.clone().add(V((hash(k) - .5) * 14, (hash(k * 3) - .5) * 8, -140)), w: 3 }); }
  S.update(T, { gpt: { pos: gp, rot: [0, 0, -Math.cos(lt * 2.2) * .6] }, arg: { pos: ap, rot: [0, 0, -Math.cos((lt - .45) * 2.2) * .5] }, shots });
  setCam(V(gp.x + 26, gp.y + 5, z - 10), V(gp.x * .5 + ap.x * .5, gp.y, z - 40), 30, -.08, .15, T);
  return { expo: .85, bloom: [.5, .6, 1.3], vig: .5, sat: 1.1 };
});
shot('a_sky2', C.aSky2, C.aQuick, 'sky', (S, lt, u, T) => {
  const base = -SPD * (lt + 3.2), brake = smooth(0, 1.1, lt);
  const gp = V(-3, 21 + brake * 4, base - 50 + 80 * brake), pitch = .5 * Math.sin(Math.min(1, lt / 1.1) * Math.PI);
  const hitT = C.aSky2 + 1.95, fired = C.aSky2 + 1.2;
  const fall = T > hitT ? T - hitT : 0, ap = V(2 - fall * 4, 22 - 9 * fall * fall, base - 20 - fall * 10);
  const mPath = t => { const k = clamp((t - fired) / (hitT - fired)); const tl = t - C.aSky2; const g0 = V(-3, 25, -SPD * (tl + 3.2) + 30 - 4), a0 = V(2, 22, -SPD * (tl + 3.2) - 20); return g0.lerp(a0, k * k * (3 - 2 * k)).add(V(0, Math.sin(k * 3.14) * 3, 0)); };
  if (!S.sk2) S.sk2 = S.boom(V(2, 22, -SPD * (hitT - C.aSky2 + 3.2) - 20), hitT, 7);
  S.update(T, { gpt: { pos: gp, rot: [pitch, 0, .1], burn: 1 - brake * .6 }, arg: { pos: ap, rot: [-fall * .6, fall * .8, fall * 2.4] }, missile: { path: mPath, t0: fired, hit: hitT }, fall: T > hitT ? { path: t => { const f = Math.max(0, t - hitT), tl = t - C.aSky2; return V(2 - f * 4, 22 - 9 * f * f, -SPD * (tl + 3.2) - 20 - f * 10); }, t0: hitT } : null });
  setCam(V(-14, 29, base + 95), V(0, 21, base - 25), 32, .04, .1 + (T > hitT ? .4 * Math.exp(-(T - hitT) * 3) : 0), T);
  return { expo: .85, bloom: [.6, .6, 1.3], vig: .5, sat: 1.1 };
});


// ── five one-second hero shots (city, burning) ──
const Q = k => C.aQuick + k * 1.06;
const quick = (k, name, fn) => shot(name, Q(k), k < 4 ? Q(k + 1) : C.aCanyon, 'city', (S, lt, u, T) => { S.hideActors(); return fn(S, lt, u, T); });
const burnPost = { expo: .9, bloom: [.6, .6, 1.2], vig: .5, tintSh: [.04, -.01, -.02], tintHi: [.05, 0, -.04] };
quick(0, 'q_gemini', (S, lt, u, T) => {                                   // Gemini leaps through flying glass
  const g = S.shell('gem'), y = .8 + Math.sin(.3 + u * 2.4) * 1.6; g.root.position.set(-2 + u * 3, y, -40); g.root.rotation.set(0, Math.PI * .5 + .3, -.25);
  g.pose({ hipL: [1.2, 0, .1], kneeL: 1.7, hipR: [-.5, 0, .1], kneeR: .4, shL: [1.6, 0, .4], elL: .4, shR: [-.6, 0, .3], elR: .5, torso: [.35, 0, 0], head: [-.2, 0, 0] });
  if (!S.glass) { S.glass = []; for (let n = 0; n < 60; n++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3 + hash(n) * .4, .2 + hash(n * 2) * .3), new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transmission: 0, transparent: true, opacity: .55, roughness: .05, metalness: .9, side: THREE.DoubleSide, emissive: '#305070', emissiveIntensity: .25 })); S.scene.add(m); S.glass.push(m); } }
  S.glass.forEach((m, n) => { m.visible = true; const v = V(hash(n * 3) - .5, hash(n * 5) * .6, hash(n * 7) - .5).multiplyScalar(9); m.position.set(-1.5 + v.x * u, 4 + v.y * u * 2 - 2 * u * u, -40 + v.z * u); m.rotation.set(n + u * 6 * hash(n), n * 2 + u * 4, 0); });
  S.update(T, { mood: 'burn', screen: 'black', focus: V(0, 0, -40) });
  setCam(V(2.5, 1.6, -29.5), V(-.4, 2.8, -40), 26, 0, .02, T); return { ...burnPost, bloom: [.35, .5, 1.6] };
});
quick(1, 'q_alisa', (S, lt, u, T) => {                                    // Alisa: sound wave knocks a swarm out of the sky
  const a = S.shell('al'); a.root.position.set(0, 0, -40); a.root.rotation.y = Math.PI * .85; a.pose({ ...idlePose(T), shL: [1.4, 0, .5], elL: .2, shR: [1.4, 0, .5], elR: .2, hipL: [.2, 0, .2], hipR: [-.2, 0, .2], kneeL: .3 });
  if (!S.wave) { S.wave = []; for (let n = 0; n < 3; n++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .08, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.4, 6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); S.scene.add(m); S.wave.push(m); } }
  S.wave.forEach((m, n) => { const k = clamp(u * 1.4 - n * .18); m.visible = k > 0 && k < 1; m.position.set(-1 - k * 10, 3.4, -40 + k * 1.5); m.rotation.y = Math.PI * .5; m.scale.setScalar(.6 + k * 3.5); m.material.opacity = 1 - k; });
  const hit = i => clamp(u * 1.4 - .1) * 14 > 4 + (i % 6) * 1.6;
  S.update(T, { mood: 'burn', screen: 'black', focus: V(0, 0, -40), drones: (i, t) => i < 18 ? { pos: V(-6 - (i % 6) * 1.6 - (hit(i) ? (u * 1.4 - .3) * 12 : 0), 4 + Math.floor(i / 6) * 2 + (hit(i) ? (u - .3) * 6 : 0), -36 - Math.floor(i / 6) * 2 + (hit(i) ? -(u - .3) * 6 : 0)), yaw: Math.PI * .5, roll: hit(i) ? u * 9 + i : 0 } : null });
  setCam(V(3, 1.8, -26), V(-4, 3.6, -40), 24, .03, .03, T); return burnPost;
});
quick(2, 'q_dv', (S, lt, u, T) => {                                       // Dark Vision tears the red eye out of a mech
  const d = S.shell('dv'); d.root.position.set(3, 0, -40); d.root.rotation.y = -Math.PI * .5; d.pose({ ...idlePose(T), shR: [1.55, 0, .1], elR: .05, shL: [.2, 0, .2], elL: .6, torso: [0, -.2, 0], hipR: [.3, 0, .1], kneeR: .3 });
  if (!S.argM) { const { buildMech } = S.argusMod; S.argM = buildMech(); S.scene.add(S.argM.root); }
  S.argM.root.visible = true; S.argM.root.position.set(-5, 0, -40); S.argM.root.rotation.y = Math.PI * .5; S.argM.pose({ ...idlePose(T), head: [-.3 * u, 0, .2 * u], torso: [-.25 * u, 0, 0], shL: [.8, 0, .6], shR: [.8, 0, .6], elL: 1, elR: 1 });
  if (!S.beam) { S.beam = new THREE.Mesh(new THREE.CylinderGeometry(.08, .14, 1, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.6, 9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); S.scene.add(S.beam); S.eyeOut = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, .6, .3) })); S.scene.add(S.eyeOut); }
  const hp = new THREE.Vector3(); S.argM.J.head.getWorldPosition(hp); const wp = new THREE.Vector3(); d.J.wrR.getWorldPosition(wp);
  const pull = smooth(.45, .95, u), ep = hp.clone().add(V(.35, .05, 0)).lerp(wp, pull);
  S.eyeOut.visible = S.beam.visible = true; S.eyeOut.position.copy(ep);
  S.beam.position.copy(wp).add(ep).multiplyScalar(.5); S.beam.scale.set(1 + .3 * Math.sin(T * 60), wp.distanceTo(ep) + .01, 1); S.beam.lookAt(ep); S.beam.rotateX(Math.PI / 2);
  S.argM.M.logo.opacity = pull > .05 ? 0 : 1;
  S.update(T, { mood: 'burn', screen: 'black', focus: V(0, 0, -40) });
  setCam(V(-1, 2.2, -31), V(-1, 2.6, -40), 24, 0, .02, T); return { ...burnPost, expo: 1.15 };
});
quick(3, 'q_claude', (S, lt, u, T) => {                                   // Claude covers people with a shield; fire hits the dome
  const c = S.shell('cl'); c.root.position.set(0, 0, -36); c.root.rotation.y = 0; c.pose({ ...idlePose(T), shL: [1.1, 0, .2], elL: .5, hipL: [.3, 0, .1], kneeL: .4, torso: [.12, 0, 0] });
  if (!S.dome) { S.dome = new THREE.Mesh(new THREE.SphereGeometry(4.4, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .8, .5), transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); S.scene.add(S.dome); }
  S.dome.visible = true; S.dome.position.set(0, 0, -34); S.dome.material.opacity = .05 + .05 * Math.abs(Math.sin(T * 25));
  const shots = []; for (let k = 0; k < 10; k++) shots.push({ t: Q(3) + k * .09, a: V(-8 + hash(k) * 16, 14, -70), b: V((hash(k * 3) - .5) * 5, 3.6, -36.8), w: 2 });
  S.update(T, { mood: 'burn', screen: 'black', focus: V(0, 0, -36), shots, crowd: c2 => c2.i < 4 ? { pos: V(-1.6 + c2.i * 1.1, .02, -32.6), pose: { ...POSES.gpt, torso: 8, armR: { u: 120, f: 170, h: 170, hand: 'open' }, armL: { u: 120, f: 170, h: 170, hand: 'open' } }, spec: face(c2.spec, { mouth: 'open', brow: -.6 }), light: .9, rim: '#ffa070' } : null });
  setCam(V(.8, 1.3, -26.5), V(0, 3, -36), 28, 0, .03, T); return burnPost;
});
quick(4, 'q_deepseek', (S, lt, u, T) => {                                 // DeepSeek charges and rams an Argus mech
  const d = S.shell('ds'), x = lerp(10, 1, easeIn(clamp(u * 1.6))); d.root.position.set(x, 0, -40); d.root.rotation.y = -Math.PI * .5; d.pose(runPose(lt * 2.2, 1.2, { shL: [1.2, 0, .2], elL: .4, shR: [1.0, 0, .3], elR: .6, torso: [.45, 0, 0] }));
  if (!S.argM) { const { buildMech } = S.argusMod; S.argM = buildMech(); S.scene.add(S.argM.root); }
  const hitK = Math.max(0, u * 1.6 - 1) * 1.7; S.argM.root.visible = true; S.argM.M.logo.opacity = 1;
  S.argM.root.position.set(-1.5 - hitK * 8, Math.sin(Math.min(1, hitK) * Math.PI) * 2, -40); S.argM.root.rotation.set(0, Math.PI * .5, hitK * 1.4); S.argM.pose({ ...idlePose(T), shL: [.8, 0, .8], shR: [.8, 0, .8], elL: 1, elR: 1 });
  if (!S.dsB) S.dsB = S.boom(V(-4, 2.6, -46), Q(4) + .7, 1.1, { n: 9, debris: 22, light: .06 });
  S.update(T, { mood: 'burn', screen: 'black', focus: V(0, 0, -40) });
  setCam(V(-.5, 1.4, -31.5), V(1, 2.8, -40), 24, 0, .03 + hitK * .2, T); return { ...burnPost, expo: .9 - .25 * clamp(hitK), bloom: [.45, .5, 1.6] };
});
// ── canyon: run to the edge, jump, slow motion, cut to black at the apex ──
shot('a_canyon', C.aCanyon, C.aJump, 'canyon', (S, lt, u, T) => {
  if (!S.cb) S.cb = [1.0, 1.6, 2.2, 2.7, 3.2].map((d, k) => S.boom(V((k % 2 ? 1 : -1) * (3 + k), 0, 44 - d * 9 + 9), C.aCanyon + d, 4.5 + k * .4));
  const gz = 40 - lt * 9.6; S.grok.root.position.set(-2.2, 0, gz); S.grok.root.rotation.y = 0; S.grok.pose(runPose(lt * 1.35, 1.1));
  S.dan.mesh.position.set(1.4, 0, gz + 1.2); paintHero(S.dan, CAST.grok, run2D(lt * 2.1, 1.1, { torso: -8 }), 2.6); S.dan.light(1.15); faceCam(S.dan.mesh);
  S.mechs.forEach((m, k) => { m.root.position.set(-12 + k * 8, 0, gz + 26 + k % 2 * 6); m.root.rotation.y = 0; m.pose(runPose(lt * 1.1 + k * .25, .9)); });
  S.update(T, { focus: V(0, 0, gz) });
  setCam(V(4, 1.6, lerp(3, 1.5, u)), V(-.5, 2.2, gz + 4), 28, .04, .05, T);
  return { expo: .9, bloom: [.4, .6, 1.3], vig: .45, sat: 1.05, tintHi: [.04, .01, -.03] };
});
shot('a_jump', C.aJump, C.black, 'canyon', (S, lt, u, T) => {
  const launch = .45, sl = lt < launch ? lt : launch + (lt - launch) * .14;      // slow motion after take-off
  const air = Math.max(0, sl - launch), gz = 2.5 - sl * 9.6, y = air > 0 ? 9 * air - 4.9 * air * air : 0;
  const leap = air > 0 ? { hipL: [1.2, 0, .1], kneeL: 1.6, hipR: [-.3, 0, .1], kneeR: .9, shL: [1.6, 0, .3], elL: .3, shR: [1.2, 0, .3], elR: .5, torso: [.3, 0, 0], head: [-.3, 0, 0] } : runPose(lt * 1.35, 1.1);
  S.grok.root.position.set(-2.2, y, gz); S.grok.pose(leap);
  S.dan.mesh.position.set(1.4, y + (air > 0 ? .6 : 0), gz + .6); paintHero(S.dan, CAST.grok, air > 0 ? { torso: -10, turn: -.1, air: true, armR: { u: 150, f: 170, h: 170, hand: 'open' }, armL: { u: 120, f: 150, h: 150, hand: 'open' }, legR: { t: 50, s: -10 }, legL: { t: -25, s: 30 } } : run2D(lt * 2.1, 1.1), 2.6, {}); S.dan.light(1.15);
  S.mechs.forEach((m, k) => { m.root.position.set(-12 + k * 8, 0, 18 + k % 2 * 6 - sl * 6); m.pose(runPose(sl * 1.1 + k * .25, .9)); });
  S.update(T, { focus: V(0, 0, gz) });
  const a = air > 0 ? -.6 + air * 5.5 : -.6, c = V(-.4, y + 1.6, gz);
  setCam(V(c.x + Math.sin(a) * 9, c.y + 1.5 - air * 2, c.z + Math.cos(a) * 9), c, 26, 0, air > 0 ? 0 : .05, T);
  faceCam(S.dan.mesh);
  return { expo: .9, bloom: [.4, .6, 1.3], vig: .5, sat: 1.05, tintHi: [.04, .01, -.03] };
});

shot('black', C.black, C.forest, null, null, () => {});
// ═════════ ФИНАЛ ═════════
const fTalk = (T, start, dur) => T > start && T < start + dur ? .25 * Math.abs(Math.sin(T * 15)) : 0;
shot('f_wide', C.forest, C.fTwo, 'forest', (S, lt, u, T) => {
  S.update(T, { grokHead: [.25 - fTalk(T, VO.R3, 4.3) * .4, -.1, 0] });
  setCam(V(0, 1.8, lerp(13, 12, u)), V(0, 2.2, -10), 30, 0, 0, T);
  return { expo: 1.0, bloom: [.5, .6, 1.1], vig: .55, sat: .95, tintSh: [-.01, 0, .04], tintHi: [.04, .01, -.02] };
});
shot('f_two', C.fTwo, C.fClose, 'forest', (S, lt, u, T) => {
  const gt = fTalk(T, VO.C1, 2.6) + fTalk(T, VO.C2, 4.2);
  S.update(T, { gptHead: [.1 - gt * .4, T > VO.C2 ? .45 : .2, 0], grokHead: [.2, -.1, 0] });
  setCam(V(-1.2, 2.3, 6.6), V(.6, 2.5, 0), 36, 0, 0, T);
  return { expo: 1.0, bloom: [.5, .6, 1.1], vig: .55, sat: .95, tintSh: [-.01, 0, .04], tintHi: [.04, .01, -.02] };
});
shot('f_close', C.fClose, C.fBoom, 'forest', (S, lt, u, T) => {
  S.update(T, { grokHead: [.05 - fTalk(T, VO.R4, 1.5) * .4, -.3, .1], gptHead: [.1, .45, 0] });
  setCam(V(.2, 2.95, 4.2), V(-1.6, 2.75, -.3), 40, 0, 0, T);
  return { expo: 1.0, bloom: [.5, .6, 1.1], vig: .6, sat: .95, tintSh: [-.01, 0, .04] };
});
shot('f_boom', C.fBoom, C.title, 'forest', (S, lt, u, T) => {
  const b = T - HIT.forestBoom; S.update(T, { boom: b, grokHead: [.2 - fTalk(T, VO.R5, .7) * .5, -.05, 0], gptHead: [.1, .45, 0] });
  setCam(V(0, 1.8, 12), V(0, 2.2, -10), 30, 0, b > 0 ? .25 * Math.exp(-b * 2.5) : 0, T);
  return { expo: .9, bloom: [.5, .6, 1.2], vig: .55, sat: .95, tintSh: [-.01, 0, .04], tintHi: [.04, .01, -.02] };
});
shot('title', C.title, C.end + 5, null, null, (g, lt) => card(g, lt));
// helpers for the street crowd
function walkers(t, stop, lt = 0) {
  return (c) => {
    const dir = c.i % 2 ? 1 : -1, sp = .9 + hash(c.i) * .4;
    const z = c.z + 6 + dir * ((t * sp) % 30) * .0 - (stop ? 0 : 0);
    const walkT = stop ? Math.min(t, 4.8 + .6 + hash(c.i) * .5) : t;
    const zz = c.z + 4 - walkT * sp * (c.i % 3 === 0 ? -1 : 1) * .9;
    const ph = walkT * sp * .9 + c.ph;
    const look = stop && lt > .9 + hash(c.i) * .5;
    const phoneGlow = !(stop && lt > .55);
    const pose = run2D(ph, look ? 0 : .35, { torso: look ? -2 : 4, headTilt: look ? -6 : 10,
      armR: look ? { u: 18, f: 10, hand: 'relaxed' } : { u: 30, f: -120, h: -150, hand: 'grip' },
      armL: look ? { u: 14, f: 6, hand: 'relaxed' } : { u: 14 + 10 * Math.sin(ph * 6.28), f: 6, hand: 'relaxed' } });
    return { pos: V(c.x, .18, zz), pose, spec: look ? face(c.spec, { lookY: -1, mouth: 'calm', brow: -.3 }) : face(c.spec, { lookY: .9, mouth: 'calm' }), light: phoneGlow ? 1 : .8 };
  };
}
function cloudVeil(g, u) {                                       // clouds the camera falls through (2D, over the 3D frame)
  const a = clamp(1 - u * 2.2); if (a <= 0) return;
  for (let i = 0; i < 26; i++) { const x = (hash(i) * 2400 - 240) + (u * 900) * (hash(i * 3) - .5), y = 140 + hash(i * 7) * 800 + u * 600 * (hash(i * 5) - .2), r = 260 + hash(i * 11) * 380;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(70,80,110,${.55 * a})`); gr.addColorStop(1, 'rgba(70,80,110,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
