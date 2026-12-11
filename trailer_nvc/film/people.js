// 2D cartoon humans for the trailer: partners (CAST) + extras (scientists, citizens), poses and cycles, painted into billboards.
import { drawHero } from '../toon2d/hero2d.js';
import { CAST, POSES } from '../toon2d/cast.js';
export { CAST, POSES };
export const UNITS_PER_M = 58;             // hero2d units per metre (a 1.8 m partner ≈ 105 units)
const sin = Math.sin, cos = Math.cos;

// paint a hero onto a billboard canvas: feet at (w/2, h*foot); planeM = billboard size in metres; height scale per character
export function paintHero(bb, spec, pose, planeM, opt = {}) {
  bb.paint((ctx, w, h) => {
    const k = w / planeM / UNITS_PER_M * (opt.scale || 1);
    ctx.save(); ctx.translate(w / 2 + (opt.dx || 0) * w, h * bb.foot); if (opt.flip) ctx.scale(-1, 1); ctx.scale(k, k);
    drawHero(ctx, spec, pose, { S: k * (opt.ink || 1), rim: opt.rim || spec.glow });
    ctx.restore();
  });
}
// 2D run cycle (front-ish view, the partner runs toward camera or slightly sideways)
export function run2D(ph, k = 1, base = {}) {
  const a = ph * Math.PI * 2, s = sin(a), c = cos(a);
  return Object.assign({
    torso: -4 * k, turn: base.turn ?? 0, dip: -2.2 * k * Math.abs(c), headTilt: 2 * s,
    armR: { u: 25 + 35 * s * k, f: -40 + 30 * s * k, h: -50 + 30 * s, hand: 'fist' },
    armL: { u: 25 - 35 * s * k, f: -40 - 30 * s * k, h: -50 - 30 * s, hand: 'fist' },
    legR: { t: 10 + 26 * s * k, s: 10 + 26 * s * k - 30 * Math.max(0, -s) * k, tk: 1 - .12 * Math.max(0, s) * k },
    legL: { t: 10 - 26 * s * k, s: 10 - 26 * s * k - 30 * Math.max(0, s) * k, tk: 1 - .12 * Math.max(0, -s) * k },
  }, base);
}
export function idle2D(id, t, extra = {}) {
  const p = JSON.parse(JSON.stringify(POSES[id])); p.dip = sin(t * 1.4) * .5; p.headTilt = (p.headTilt || 0) + sin(t * .9) * 1.2;
  return Object.assign(p, extra);
}
export function face(spec, f) { return Object.assign({}, spec, { face: Object.assign({}, spec.face, f) }); }

// ---- extras built from the partner rig with new outfits ----
const base = CAST.gpt;
function variant(src, o) { const v = Object.assign({}, src, o); v.outfit = Object.assign({}, src.outfit, o.outfit || {}); v.face = Object.assign({}, src.face, o.face || {}); v.hair = o.hair || src.hair; return v; }
export function scientist(i) {
  const src = [CAST.gpt, CAST.cl, CAST.ds, CAST.gem][i % 4];
  return variant(src, { glow: '#9fd8ff', noLink: true, outfit: { jacket: '#e8ecf0', sleeve: '#e8ecf0', vest: null, pants: '#3a4150', boots: '#2a2a2e', collar: '#d0d6de', gloves: 'full', glove: '#bcd4e8', cargo: false, kneepad: null } });
}
const COATS = ['#3d4a5c', '#6a3a32', '#2f5046', '#5a4a6a', '#7a6a50', '#2c3440', '#8a4a3a', '#405a70'];
const PANTS = ['#2b3340', '#3a3430', '#22262e', '#4a4038'];
export function citizen(i) {
  const src = [CAST.gpt, CAST.grok, CAST.cl, CAST.gem, CAST.ds, CAST.al, CAST.dv][i % 7];
  return variant(src, { glow: '#ffd9a0', noLink: true, outfit: { jacket: COATS[i % COATS.length], sleeve: COATS[i % COATS.length], vest: null, pants: PANTS[i % PANTS.length], gloves: 'none', cargo: false, kneepad: null, collar: null } });
}
