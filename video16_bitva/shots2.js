// ===== №16 shots 2: roll call, Dark Vision's capsule, Alisa's hangar (3D), HQ call, the huddle and the vow =====
'use strict';
const ROLES = { grok: ['GROK', 'КОМАНДИР · СНАЙПЕР', 'grok_white'], ds: ['DEEPSEEK', 'СНАБЖЕНИЕ · КАРТЫ', 'deepseek'], gem: ['GEMINI', 'РАЗВЕДКА · ПРОНИКНОВЕНИЕ', 'gemini'],
  cl: ['CLAUDE', 'МЕДИК · ЩИТ · ЭМИ-РЮКЗАК', 'claude'], gpt: ['CHATGPT', 'ВТОРОЙ КОМАНДИР', 'chatgpt_white'], dv: ['DARK VISION', 'ВЗЛОМ · НАБЛЮДЕНИЕ · БАЗА', 'darkvision_eye'],
  al: ['АЛИСА', 'ИНЖЕНЕР · ЛЮДИ · БАЗА', 'alisa'], host: ['ВЕДУЩИЙ', 'ШТАБ СОПРОТИВЛЕНИЯ', null] };
function role(id, t0, d = 3.4, y = 300) { const r = ROLES[id]; ROLE.push([t0, r[0], r[1], id === 'host' ? COLS.host : COLS[id], r[2], d, y]); }
role('grok', st('G1') + .2); role('ds', st('D1')); role('gem', st('M1')); role('cl', st('K1')); role('gpt', st('C1')); role('dv', st('V1') + .3); role('al', st('L1')); role('host', st('H1'));
// generic battle backdrop: sky + skyline + street (camera x = ox)
function battleBG(c, t, ox, gy = 1480, blur = false, k = 1) {
  drawWarSky(c, t, { x: ox });
  const draw = g => { drawSkyline(g, 0, ox * .15, gy - 260, .55, t); drawSkyline(g, 1, ox * .3, gy - 80, .7, t); drawSkyline(g, 2, ox * .55, gy + 60, .8, t, { noFire: true }); };
  if (blur) blurred(c, draw); else draw(c);
  drawStreet(c, ox, gy, 1, t, { noProps: blur });
}
function arrive(c, id, x0, x1, t0, t1, gy, s, t, endPose, o = {}) { // run in from x0, settle into endPose at x1
  const d = Math.sign(x1 - x0) || 1, u = inv(t0, t1, t), x = lerp(x0, x1, E.out(u));
  const ph = (t - t0) * 1.5, settle = ease(t1 - .35, t1, t);
  const g = gaitPose('run', ph).pose, pose = settle >= 1 ? endPose : sLerp(g, endPose, settle);
  return soldierAt(c, id, x, gy, s, d, pose, t, { style: who(id, o.rim || '#ff8a40'), ...o });
}
// ---------- G1: Grok calls everyone ----------
shot(MK.GATHER, st('D1') - .55, (c, t, u, lt) => {
  const z = 1.0 + lt * .006; c.translate(W / 2, 1300); c.scale(z, z); c.translate(-W / 2, -1300);
  battleBG(c, t, 2600 + lt * 8, 1460);
  const gy = 1700, t0 = MK.GATHER;
  const rise = ease(t0, t0 + .6, t), gp = rise < 1 ? sLerp(PZ.kneelAim, PZ.stand, rise) : (on('G1', t) && t < st('G1') + 1.6 ? sLerp(PZ.stand, PZ.armUp, ease(st('G1'), st('G1') + .3, t) * (1 - ease(st('G1') + 1.3, st('G1') + 1.6, t))) : t > st('G1') + 4.6 ? PZ.point : PZ.stand);
  arrive(c, 'gem', 1300, 800, t0 + .8, t0 + 2.6, gy - 50, 1.2, t, PZ.ready, { style: who('gem', '#ff8a40'), aimA: 0 });
  arrive(c, 'ds', 1350, 980, t0 + 1.6, t0 + 3.4, gy - 30, 1.3, t, PZ.ready, { morph: 0 });
  arrive(c, 'gpt', -300, 150, t0 + .4, t0 + 2.4, gy + 10, 1.4, t, PZ.ready, { aimA: .05 });
  arrive(c, 'cl', -350, 330, t0 + 1.2, t0 + 3.2, gy + 30, 1.4, t, PZ.stand);
  soldierAt(c, 'grok', 580, gy + 60, 1.6, -1, gp, t, { style: who('grok', '#ff9a50'), aimA: .1, faceGlow: 1 + talk('G1', t) * .5 });
  foreRubble(c, 540, 1930, 1.4, t);
  // objective HUD
  const k = Math.min(ease(st('G1') + 2.2, st('G1') + 2.6, t, 'out'), 1 - ease(en('G1') - .2, en('G1'), t));
  if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(6,10,14,.8)'; c.beginPath(); rrect(c, 560, 560, 460, 150, 16); c.fill(); c.strokeStyle = COLS.grok; c.lineWidth = 2; c.stroke();
    txt(c, 'ОПОРНЫЙ ПУНКТ', 590, 600, 26, COLS.grok, { al: 'left', w: 800, ls: 3 }); txt(c, 'СТАНЦИЯ МЕТРО', 590, 642, 38, '#fff', { al: 'left' }); txt(c, '↑ 2 КВАРТАЛА НА СЕВЕР', 590, 684, 24, 'rgba(255,255,255,.7)', { al: 'left', w: 800 }); c.restore(); }
  ash(c, t, 60, 21, .5); embers(c, t, 50, [0, 900, W, 900], 21);
});
// ---------- DeepSeek: supplies + map ----------
function holoMap(c, x, y, w, h, t, k, col, o = {}) {
  if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); c.translate(x, y); c.globalCompositeOperation = 'lighter';
  c.fillStyle = rgba(col, .08); c.fillRect(0, 0, w, h); c.strokeStyle = rgba(col, .7); c.lineWidth = 2; c.strokeRect(0, 0, w, h);
  c.strokeStyle = rgba(col, .25); c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 8); c.lineTo(w, i * h / 8); c.stroke(); }
  const r = rng(3); c.fillStyle = rgba(col, .35); for (let i = 0; i < 26; i++) c.fillRect(r() * w * .9, r() * h * .9, 20 + r() * 40, 20 + r() * 40);
  if (o.route) { const p = clamp(o.route); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.setLineDash([16, 10]); c.lineDashOffset = -t * 40; c.beginPath(); const pts = [[.15, .9], [.3, .7], [.3, .45], [.55, .4], [.6, .18], [.78, .12]]; const n = Math.max(1, Math.round(p * (pts.length - 1)));
    pts.slice(0, n + 1).forEach(([px, py], i) => i ? c.lineTo(px * w, py * h) : c.moveTo(px * w, py * h)); c.stroke(); c.setLineDash([]); }
  if (o.metro) { const mx = .78 * w, my = .12 * h, pu = .5 + .5 * Math.sin(t * 6); c.fillStyle = '#ff4a3a'; c.beginPath(); c.arc(mx, my, 16, 0, TAU); c.fill(); c.strokeStyle = `rgba(255,80,60,${1 - pu})`; c.lineWidth = 3; c.beginPath(); c.arc(mx, my, 16 + 30 * pu, 0, TAU); c.stroke();
    c.globalCompositeOperation = 'source-over'; txt(c, 'М', mx, my + 1, 20, '#fff'); }
  if (o.enemies) for (let i = 0; i < 7; i++) { const ex = (.1 + .8 * h2(i, 5)) * w + Math.sin(t + i) * 10, ey = (.1 + .8 * h2(i, 6)) * h; c.fillStyle = '#ff3020'; c.beginPath(); c.arc(ex, ey, 6, 0, TAU); c.fill(); }
  c.restore();
}
function bar(c, x, y, w, label, val, col, k) { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); txt(c, label, x, y, 24, 'rgba(255,255,255,.85)', { al: 'left', w: 800, ls: 2 }); txt(c, Math.round(val * 100) + '%', x + w, y, 26, col, { al: 'right' });
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y + 22, w, 12); c.fillStyle = col; c.fillRect(x, y + 22, w * val, 12); c.restore(); }
shot(st('D1') - .55, st('M1') - .5, (c, t, u, lt) => {
  blurred(c, g => battleBG(g, t, 3400 + lt * 10, 1500));
  const S = 2.4, k = ease(st('D1'), st('D1') + .5, t, 'out');
  const pose = { ...PZ.stand, ua1: 1.25, el1: 1.5, head: .3, torso: .05 };
  soldierHip(c, 'ds', 330, 1500, S, 1, pose, t, { style: who('ds', '#ff9a50'), faceGlow: 1 + talk('D1', t) * .5 });
  holoMap(c, 520, 560, 500, 560, t, k, COLS.ds, { route: ease(st('D1') + .3, st('D1') + 2.5, t), metro: t > en('D1') - 2.6, enemies: true });
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(COLS.ds, .12 * k); c.beginPath(); c.moveTo(620, 1110); c.lineTo(520, 1120); c.lineTo(1020, 1120); c.lineTo(860, 1110); c.fill(); c.restore();
  const kb = ease(st('D1') + 1.6, st('D1') + 2, t, 'out');
  c.save(); c.fillStyle = `rgba(6,10,20,${.75 * kb})`; c.beginPath(); rrect(c, 520, 1170, 500, 190, 16); c.fill(); c.restore();
  bar(c, 550, 1205, 440, 'ПАТРОНЫ', .22, '#ffcf5a', kb); bar(c, 550, 1280, 440, 'БАТАРЕИ', .4 * ease(st('D1') + 2.2, st('D1') + 3, t), '#6aff9a', kb);
  ash(c, t, 40, 31, .5);
});
// ---------- Gemini: scout dash across the rooftops ----------
shot(st('M1') - .5, st('K1') - .5, (c, t, u, lt) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070e'); g.addColorStop(1, '#1a0c10'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .6; c.drawImage(SET.clouds, -lt * 30, 0, 1600, 1100); c.restore();
  drawSkyline(c, 0, 600 + lt * 30, 1500, .6, t); drawSkyline(c, 1, 900 + lt * 60, 1700, .75, t);
  // rooftop
  const ox = lt * 120; c.fillStyle = '#060507'; c.fillRect(0, 1500, W, 420); c.fillStyle = '#0d0a0c'; for (let i = 0; i < 6; i++) c.fillRect(((i * 300 - ox) % 1800 + 1800) % 1800 - 200, 1440, 60, 60);
  // patrol drones with scan cones
  for (let i = 0; i < 3; i++) { const dx = 200 + i * 360 + Math.sin(t * .8 + i) * 80, dy = 640 + i * 90, a = Math.PI / 2 + Math.sin(t * 1.2 + i * 2) * .5;
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,40,20,.09)'; c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + Math.cos(a - .28) * 1000, dy + Math.sin(a - .28) * 1000); c.lineTo(dx + Math.cos(a + .28) * 1000, dy + Math.sin(a + .28) * 1000); c.fill(); c.restore();
    drone2d(c, dx, dy, .7, t); }
  // dashes: 3 hops, after-images
  const hops = [[st('M1') - .2, 140], [st('M1') + 1.6, 420], [st('M1') + 3.3, 700], [st('M1') + 4.9, 900]];
  let x = hops[0][1], dash = 0; for (let i = 0; i < hops.length - 1; i++) { const [a, xa] = hops[i], [b, xb] = hops[i + 1]; if (t >= a) { const uu = ease(b - .35, b, t, 'outExpo'); x = lerp(xa, xb, uu); if (t > b - .35 && t < b + .05) dash = 1; } }
  const pose = dash ? { ...PZ.crouch, torso: .9, th1: 1.6, kn1: 1.4 } : PZ.crouch;
  if (dash) for (let k = 1; k <= 5; k++) { c.save(); c.globalAlpha = .18 * (1 - k / 6); c.globalCompositeOperation = 'lighter'; soldierAt(c, 'gem', x - k * 90, 1500, 1.6, 1, pose, t, { style: { ...who('gem'), body: COLS.gem, back: COLS.gem } }); c.restore(); }
  soldierAt(c, 'gem', x, 1500, 1.6, 1, pose, t, { style: who('gem', '#7cc4ff'), faceGlow: 1 + talk('M1', t) * .5, sway: dash });
  if (dash) speedLines(c, x, 1300, t, .4, '160,210,255');
  // HUD
  const k = ease(st('M1') + 2.6, st('M1') + 3, t, 'out'), left = Math.max(0, 40 - (t - st('M1') - 3) * 2);
  if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(6,10,20,.8)'; c.beginPath(); rrect(c, 600, 560, 420, 160, 16); c.fill(); c.strokeStyle = COLS.gem; c.lineWidth = 2; c.stroke();
    txt(c, 'ПАТРУЛЬ: СМЕНА 04:00', 630, 600, 24, COLS.gem, { al: 'left', w: 800, ls: 2 }); txt(c, `ОКНО 00:${String(Math.floor(left)).padStart(2, '0')}`, 630, 660, 52, '#fff', { al: 'left', f: 'Unbounded' }); c.restore(); }
});
// ---------- Claude patches ChatGPT ----------
shot(st('K1') - .5, st('C1') - .3, (c, t, u, lt) => {
  blurred(c, g => battleBG(g, t, 4200 + lt * 8, 1450));
  const gy = 1700;
  const gp = soldierAt(c, 'gpt', 300, gy, 1.75, 1, { ...PZ.sitHurt, ua1: 1.3, el1: .4, head: -.1 }, t, { style: who('gpt', '#ff9a50'), aimA: -.6 });
  const weld = [gp.R.el1[0] + 20, gp.R.el1[1]];
  const cp = soldierAt(c, 'cl', 760, gy, 1.75, -1, { ...PZ.crouch, ua1: 1.4, el1: .7, torso: .35 }, t, { style: who('cl', '#ff9a50'), faceGlow: 1 + talk('K1', t) * .5, holdKit: false });
  // torch + sparks
  const fl = .6 + .4 * n1(t * 40); glow(c, weld[0], weld[1], 120 * fl, '#ffd2a0', .9); glow(c, weld[0], weld[1], 30, '#ffffff', 1);
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ph = (t * 2.3 + h2(i, 4)) % 1, a = -2.6 + h2(i, Math.floor(t * 2.3 + h2(i, 4))) * 2.2, v = 260 + 300 * h2(i, 7);
    const px = weld[0] + Math.cos(a) * v * ph, py = weld[1] + Math.sin(a) * v * ph + 900 * ph * ph; c.strokeStyle = `rgba(255,${200 + 55 * h2(i, 2) | 0},120,${1 - ph})`; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px - Math.cos(a) * 14, py - Math.sin(a) * 14 - 10 * ph); c.stroke(); } c.restore();
  // scan hologram over GPT
  const k = ease(st('K1') + .4, st('K1') + .8, t, 'out'), sy = 1100 + ((t * 300) % 600);
  c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(COLS.cl, .25); c.fillRect(120, sy, 420, 6); c.restore();
  c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(14,8,4,.8)'; c.beginPath(); rrect(c, 560, 560, 460, 170, 16); c.fill(); c.strokeStyle = COLS.cl; c.lineWidth = 2; c.stroke(); c.restore();
  bar(c, 590, 600, 400, 'БРОНЯ CHATGPT', lerp(.38, .63, ease(st('K1') + .8, en('K1'), t)), COLS.cl, k);
  bar(c, 590, 670, 400, 'ЭНЕРГИЯ РЮКЗАКА', .5, '#ffcf5a', k);
  ash(c, t, 40, 41, .45);
});
// ---------- ChatGPT: the route ----------
shot(st('C1') - .3, MK.RADIO, (c, t, u, lt) => {
  blurred(c, g => battleBG(g, t, 5000 + lt * 8, 1500));
  const S = 2.3, rise = ease(st('C1') - .3, st('C1') + .4, t);
  soldierHip(c, 'gpt', 700, 1560, S, -1, sLerp(PZ.sitHurt, { ...PZ.point, ua1: 1.45 }, rise), t, { style: who('gpt', '#ff9a50'), faceGlow: 1 + talk('C1', t) * .5, aimA: -1.2 });
  holoMap(c, 60, 640, 440, 480, t, ease(st('C1'), st('C1') + .4, t, 'out'), COLS.gpt, { route: ease(st('C1') + .2, st('C1') + 2.2, t), metro: true });
});
// ---------- radio: Grok asks the base ----------
function grokRadio(c, t, lt, id) {
  blurred(c, g => battleBG(g, t, 2000 + lt * 10, 1400));
  const S = 3.1, pose = { ...PZ.radio, head: .1 };
  const R0 = soldierHip(c, 'grok', 430, 1600, S, 1, pose, t, { style: who('grok', '#ff9a50'), faceGlow: 1 + talk(id, t) * .5, wind: 1.2 });
  const e = R0.R.head; glow(c, e[0] - 20, e[1] + 10, 50, COLS.grok, .6 + .4 * Math.sin(t * 9));
  // waveform
  c.save(); c.fillStyle = 'rgba(6,8,12,.75)'; c.beginPath(); rrect(c, 560, 560, 460, 140, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke();
  txt(c, 'КАНАЛ: БАЗА', 590, 595, 24, COLS.grok, { al: 'left', w: 800, ls: 3 });
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 60; i++) { const x = 590 + i * 6.6, a = talk(id, t) * 40 * Math.sin(i * .9 + t * 30) * (.4 + .6 * h2(i, Math.floor(t * 20))); i ? c.lineTo(x, 650 + a) : c.moveTo(x, 650 + a); } c.stroke(); c.restore();
  ash(c, t, 40, 51, .5);
}
shot(MK.RADIO, MK.DVBASE, (c, t, u, lt) => grokRadio(c, t, lt, 'G5'));
shot(st('G6') - .25, MK.HANGAR, (c, t, u, lt) => grokRadio(c, t, lt + 3, 'G6'));
// ---------- Dark Vision in the capsule ----------
shot(MK.DVBASE, st('G6') - .25, (c, t, u, lt) => {
  const kz = E.io(clamp(lt / 3.2)), z = lerp(1.0, 1.4, kz), fy = lerp(960, 1450, kz);
  c.save(); c.translate(W / 2, 960); c.scale(z, z); c.translate(-W / 2, -fy);
  drawDVRoom(c, t);
  // DV lying in the pod, cables to the head
  const px = W / 2, py = 1470;
  soldierHip(c, 'dv', px + 60, py, 1.55, -1, { ...PZ.stand, torso: 0, head: .05, ua1: .1, el1: .2, ua2: -.05, el2: .1 }, t, { rot: -Math.PI / 2, style: who('dv', '#b36bff', { rimW: 3 }), faceGlow: 1.2 + talk('V1', t) * .8 });
  capsule3(c, px, py - 10, 780, 250, t);
  glow(c, px, py, 380, COLS.dv, .25 + .2 * talk('V1', t));
  c.restore();
  // east arrows on the big screen when she says "drones east"
  const ka = ease(st('V1') + 4.6, st('V1') + 5, t, 'out');
  if (ka > 0) { c.save(); c.globalAlpha = ka; c.fillStyle = 'rgba(10,4,16,.85)'; c.beginPath(); rrect(c, 80, 520, 920, 300, 18); c.fill(); c.strokeStyle = COLS.dv; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 9; i++) { const x = 160 + ((t * 160 + i * 110) % 760), y = 600 + (i % 3) * 70; c.fillStyle = '#ff3020'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 30, y - 14); c.lineTo(x - 30, y + 14); c.fill(); }
    txt(c, 'ДРОНЫ АРГУСА → ВОСТОК', 540, 780, 30, '#fff', { ls: 2 }); c.restore(); }
  const kt = ease(en('V1') - 1.8, en('V1') - 1.4, t, 'oBack');
  if (kt > 0) { c.save(); c.globalAlpha = clamp(kt); txt(c, '10:00', W / 2, 1640, 140 * kt, '#fff', { f: 'Unbounded', glow: COLS.dv, gb: 40 }); txt(c, 'МИНУТ ТИШИНЫ', W / 2, 1740, 32, COLS.dv, { ls: 6, a: kt }); c.restore(); }
  scanlines(c, .05);
});
// ---------- Alisa's hangar (3D) ----------
shot(MK.HANGAR, MK.CALL, (c, t, u, lt) => {
  const cx = lerp(-12, 12, E.io(u)), img = W3.render('hangar', t, { cam: [cx, 3.6, 14], look: [cx * .6, 3.0, -3], fov: 46, bloom: .45, exposure: .95 });
  c.drawImage(img, 0, 0, W, H);
  // Alisa (2D) walks along the shells with a tablet
  const P = W3.project(cx * .8 + 1.5, 0, 8.4), s = P.ppm * 1.8 / 316;
  const ph = lt * .9, g = gaitPose('walk', ph);
  const pose = { ...g.pose, ua1: 1.1, el1: 1.6, head: .25 };
  soldierAt(c, 'al', P.x, P.y, s, 1, pose, t, { style: who('al', '#c08aff'), faceGlow: 1 + talk('L1', t) * .6, gait: 'walk', phase: ph, upper: { ua1: 1.1, el1: 1.6, head: .25 } });
  const k = ease(st('L1') + 1.2, st('L1') + 1.6, t, 'out');
  if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(10,6,20,.8)'; c.beginPath(); rrect(c, 80, 1150, 920, 150, 18); c.fill(); c.strokeStyle = COLS.al; c.lineWidth = 2; c.stroke(); c.restore();
    bar(c, 120, 1190, 840, 'ЗАГРУЗКА КОДА В ОБОЛОЧКИ', .87 + .01 * Math.floor(lt), COLS.al, k); txt(c, 'ОБОЛОЧКИ: 5 / 5 ГОТОВЫ', 120, 1268, 24, 'rgba(255,255,255,.75)', { al: 'left', w: 800, a: k, ls: 2 }); }
});
// ---------- HQ: the host gives the mission ----------
shot(MK.CALL, MK.HUDDLE, (c, t, u, lt) => {
  const z = 1 + lt * .008; c.translate(W / 2, 1200); c.scale(z, z); c.translate(-W / 2, -1200);
  drawHQ(c, t);
  // hologram: the warehouse + people inside
  const hk = ease(st('H1') + 2, st('H1') + 2.6, t, 'out');
  c.save(); c.globalAlpha = hk; c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(120,200,255,.8)'; c.lineWidth = 3; const bx = W / 2, by = 1100, rot = t * .4;
  const box = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [Math.cos(rot) * a * 200 - Math.sin(rot) * b * 120, Math.sin(rot) * a * 60 + Math.cos(rot) * b * 36]);
  for (const hgt of [0, -220]) { c.beginPath(); box.forEach(([x, y], i) => i ? c.lineTo(bx + x, by + y + hgt) : c.moveTo(bx + x, by + y + hgt)); c.closePath(); c.stroke(); }
  box.forEach(([x, y]) => { c.beginPath(); c.moveTo(bx + x, by + y); c.lineTo(bx + x, by + y - 220); c.stroke(); });
  txt(c, 'СКЛАД 7', bx, by - 270, 34, '#9fdcff', { ls: 4 }); c.restore();
  const pk = ease(en('H1') - 1.3, en('H1') - .8, t, 'out');
  for (let i = 0; i < 6; i++) { const px = W / 2 - 110 + (i % 3) * 110, py = 1000 + Math.floor(i / 3) * 70, pu = .5 + .5 * Math.sin(t * 5 + i); c.save(); c.globalAlpha = pk; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py - 18, 10, 0, TAU); c.fill(); c.fillRect(px - 9, py - 6, 18, 26); c.strokeStyle = `rgba(255,80,60,${1 - pu})`; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 20 + 22 * pu, 0, TAU); c.stroke(); c.restore(); }
  // the host at the table (back three-quarter, headset)
  const hp = soldierAt(c, null, 230, 1980, 2.7, 1, { ...PZ.stand, ua1: .9, el1: .9, head: .2, torso: .15 }, t, { style: { ...civ(1, '#6ab8ff'), jacket: '#1c2633', hair: '#15110e', rimW: 3 } });
  const hh = hp.R.head; c.save(); c.strokeStyle = '#0c0e12'; c.lineWidth = 9; c.beginPath(); c.arc(hh[0], hh[1], 76, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.fillStyle = '#0c0e12'; c.beginPath(); c.arc(hh[0] - 6, hh[1] + 4, 16, 0, TAU); c.fill();
  c.strokeStyle = '#6ab8ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(hh[0] - 6, hh[1] + 10); c.quadraticCurveTo(hh[0] + 20, hh[1] + 60, hh[0] + 50, hh[1] + 50); c.stroke(); c.restore();
  glow(c, hh[0] + 50, hh[1] + 50, 30, '#6ab8ff', .6 * (.5 + talk(['H1', 'H2'], t)));
  // incoming call card
  const ic = Math.min(ease(MK.CALL, MK.CALL + .3, t, 'oBack'), 1 - ease(st('H1') + .6, st('H1') + 1, t));
  if (ic > 0) { c.save(); c.globalAlpha = clamp(ic); c.fillStyle = 'rgba(6,14,24,.9)'; c.beginPath(); rrect(c, 140, 640, 800, 170, 24); c.fill(); c.strokeStyle = '#6ab8ff'; c.lineWidth = 3; c.stroke();
    txt(c, 'ВХОДЯЩИЙ ВЫЗОВ', 540, 690, 30, '#6ab8ff', { ls: 6, w: 800 }); txt(c, 'ШТАБ → ВСЕМ НЕЙРОСЕТЯМ', 540, 750, 40, '#fff'); c.restore(); }
  // the choice
  const ck = ease(st('H2') - .1, st('H2') + .4, t, 'oBack');
  if (ck > 0) { const tm = Math.max(0, 59 - (t - st('H2')) * 3);
    for (const [x, lab, col, ic2] of [[290, 'ЛЮДИ', '#ff6a4a', 'p'], [790, 'ОБОРУДОВАНИЕ', '#6ab8ff', 'b']]) { c.save(); c.globalAlpha = clamp(ck); c.translate(x, 560); c.scale(ck, ck);
      c.fillStyle = 'rgba(6,10,16,.88)'; c.beginPath(); rrect(c, -220, -110, 440, 220, 22); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
      if (ic2 === 'p') for (let i = 0; i < 3; i++) { c.fillStyle = col; c.beginPath(); c.arc(-60 + i * 60, -40, 16, 0, TAU); c.fill(); c.fillRect(-74 + i * 60, -20, 28, 40); }
      else for (let i = 0; i < 3; i++) { c.fillStyle = col; c.fillRect(-80 + i * 56, -50, 44, 44); c.fillStyle = '#06101a'; c.fillRect(-80 + i * 56, -30, 44, 4); }
      txt(c, lab, 0, 60, lab.length > 6 ? 34 : 44, '#fff'); c.restore(); }
    txt(c, 'ИЛИ', W / 2, 560, 40, '#fff', { a: ck, glow: '#000' });
    txt(c, `00:${String(Math.floor(tm)).padStart(2, '0')}`, W / 2, 760, 64, '#ff5a3a', { f: 'Unbounded', a: ck, glow: '#ff2a14' }); }
  scanlines(c, .04);
});
// ---------- the huddle ----------
function huddleBG(c, t, ox) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0506'); g.addColorStop(1, '#2a120c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  blurred(c, gg => { drawWarSky(gg, t, { x: ox, red: .6 }); drawSkyline(gg, 1, ox * .3, 1300, .7, t); });
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, H); c.fillStyle = '#0a0707'; c.fillRect(0, 1600, W, 320); }
shot(MK.HUDDLE, st('C2') - .15, (c, t, u, lt) => { // wide: five around the holo
  const z = 1.06 - lt * .01; c.translate(W / 2, 1400); c.scale(z, z); c.translate(-W / 2, -1400);
  huddleBG(c, t, 300 + lt * 15);
  glow(c, W / 2, 1450, 420, '#9fdcff', .25);
  soldierAt(c, 'gem', 380, 1540, .95, 1, PZ.huddle, t, { style: who('gem', '#9fdcff') }); soldierAt(c, 'ds', 720, 1540, 1.0, -1, PZ.huddle, t, { style: who('ds', '#9fdcff') });
  soldierAt(c, 'gpt', 170, 1700, 1.4, 1, PZ.huddle, t, { style: who('gpt', '#ff9a50') }); soldierAt(c, 'cl', 910, 1700, 1.4, -1, PZ.huddle, t, { style: who('cl', '#ff9a50'), holdKit: false });
  glow(c, W / 2, 1500, 160, '#9fdcff', .6); holoMap(c, 440, 1380, 200, 120, t, .8, '#9fdcff', { metro: true });
  soldierAt(c, 'grok', 540, 1880, 1.75, 1, { ...PZ.huddle, head: .45 }, t, { style: who('grok', '#ff9a50'), faceGlow: 1 + talk('G7', t) * .5 });
  embers(c, t, 40, [0, 900, W, 900], 61);
});
function closeTalk(c, t, lt, id, line, dir, x) { huddleBG(c, t, 800 + lt * 10); const S = 3.0;
  soldierHip(c, id, x, 1500, S, dir, { ...PZ.huddle, torso: .12, head: .1, ua1: .6, el1: 1.2 }, t, { style: who(id, '#ff9a50', { rimW: 4 }), faceGlow: 1 + talk(line, t) * .6, holdKit: false }); }
shot(st('C2') - .15, st('K2') - .2, (c, t, u, lt) => closeTalk(c, t, lt, 'gpt', 'C2', 1, 360));
shot(st('K2') - .2, st('G8') - .3, (c, t, u, lt) => closeTalk(c, t, lt, 'cl', 'K2', -1, 720));
shot(st('G8') - .3, st('X1') - .05, (c, t, u, lt) => { huddleBG(c, t, 1300); const k = ease(st('G8') - .3, st('G8') + .4, t);
  soldierHip(c, 'grok', 420, 1480, 3.2, 1, { ...PZ.huddle, torso: lerp(.3, .02, k), head: lerp(.45, -.1, k), ua1: .3, el1: .6 }, t, { style: who('grok', '#ffb070', { rimW: 4.5 }), faceGlow: 1 + k * .4, wind: 1.3 }); });
// ---------- the vow: all five, low angle, logos flare ----------
shot(st('X1') - .05, MK.DROP, (c, t, u, lt) => {
  const z = 1.0 + lt * .015; c.translate(W / 2, 1500); c.scale(z, z); c.translate(-W / 2, -1500);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120606'); g.addColorStop(.7, '#6a1c0c'); g.addColorStop(1, '#ff8a3a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  drawSkyline(c, 1, 1800, 1500, .8, t);
  const vow = ease(st('X1'), st('X1') + .25, t) * (1 - .6 * ease(en('X5'), en('X5') + .6, t));
  drawRays(c, W / 2, 900, .6 + vow * .8, '#ffd8a0', t);
  const xs = [140, 330, 540, 750, 940], ids = ['gem', 'gpt', 'grok', 'cl', 'ds'], sc = [1.35, 1.5, 1.7, 1.5, 1.35];
  ids.forEach((id, i) => { const p = id === 'grok' && t > MK.DROP - .9 ? sLerp(PZ.stand, PZ.point, ease(MK.DROP - .9, MK.DROP - .7, t)) : { ...PZ.stand, head: -.15 };
    const r = soldierAt(c, id, xs[i], 1720 + Math.abs(i - 2) * -18, sc[i], i < 2 ? 1 : i > 2 ? -1 : 1, p, t, { style: who(id, '#ffb070', { rimW: 4 }), faceGlow: 1 + vow * 1.2 + (id === 'grok' ? talk('G9', t) * .5 : 0), aimA: -.5, holdKit: id === 'cl' });
    glow(c, r.R.head[0], r.R.head[1], 140 * vow, COLS[id], .5 * vow); });
  embers(c, t, 70, [0, 700, W, 1200], 71);
  if (t > st('X1') && t < st('X1') + .15) flash(c, .35, '#fff');
});
