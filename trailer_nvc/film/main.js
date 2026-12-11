// «ПРОТОКОЛ: АРГУС» — trailer. renderAt(t) draws one 1920x1080 frame: 3D shot (2.39:1) + 2D titles + letterbox.
import * as THREE from 'three';
import { W, H, glc, renderScene, setCam, V, clamp, smooth, ease, lerp, envFrom } from './core.js';
import { logoP } from './shells.js';
import { SHOTS } from './shots.js';
const out = document.getElementById('c'), ctx = out.getContext('2d');
const BAR = (1080 - H) / 2;
const sets = {}; window.SETS = sets;
async function getSet(name) {
  if (!sets[name]) { const m = await import(`./sets/${name}.js`); sets[name] = m.build(); }
  return sets[name];
}
let cur = null;
window.renderAt = async (T) => {
  const sh = SHOTS.find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1];
  const lt = T - sh.a, u = lt / (sh.b - sh.a);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  if (sh.set) {
    const S = await getSet(sh.set);
    const post = sh.run(S, lt, u, T) || {};
    renderScene(S.scene, T, post);
    ctx.drawImage(glc, 0, BAR);
  } else if (sh.run) sh.run(null, lt, u, T);
  if (sh.over) { ctx.save(); ctx.beginPath(); ctx.rect(0, BAR, 1920, H); ctx.clip(); sh.over(ctx, lt, u, T, BAR); ctx.restore(); }
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, BAR); ctx.fillRect(0, 1080 - BAR, 1920, BAR);
  return sh.name;
};
await logoP; await Promise.all(['900 40px Unbounded', '700 40px Unbounded', '800 40px Montserrat', '600 40px Montserrat'].map(f => document.fonts.load(f, 'АБВ abc')));
window.READY = true;
const q = new URLSearchParams(location.search); if (q.has('t')) window.renderAt(+q.get('t'));
