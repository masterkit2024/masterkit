// «Протокол: Аргус» — the seven human partners (2D cartoon). Proportions, faces, hair, outfits, default poses.
import { mix } from './hero2d.js';

// one hair lock = leaf shape from root to tip, width w, sideways bend b (units of the head frame, head centre = 0,0)
function lock(V, root, tip, w, b = 0, w2) {
  const p = new Path2D(), d = { x: tip[0] - root[0], y: tip[1] - root[1] }, L = Math.hypot(d.x, d.y) || 1, n = { x: -d.y / L, y: d.x / L }, m = [(root[0] + tip[0]) / 2 + n.x * b, (root[1] + tip[1]) / 2 + n.y * b];
  const wb = w2 ?? w;
  p.moveTo(root[0] + n.x * w, root[1] + n.y * w);
  p.quadraticCurveTo(m[0] + n.x * w * 1.1, m[1] + n.y * w * 1.1, tip[0], tip[1]);
  p.quadraticCurveTo(m[0] - n.x * wb * 1.1, m[1] - n.y * wb * 1.1, root[0] - n.x * wb, root[1] - n.y * wb);
  p.closePath(); return p;
}
const arc = (cx, cy, r, a) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];     // a = 0 → top
const shade = (c, k = .3) => mix(c, '#2a1a4a', k);
const hl = (c, k = .35) => mix(c, '#fff4e0', k);
// highlight strokes on hair (the anime/cartoon "shine band")
function shine(o, ctx, pts, w = .55, a = .55) { ctx.save(); ctx.globalAlpha = a; o.line(ctx, pts, w, hl(o.col, .45), o.S); ctx.restore(); }

export const CAST = {
  // ── ChatGPT · Командир. Макс Воронов, 35: собранный лидер, короткая стрижка с зачёсом вверх, лёгкая щетина
  gpt: {
    name: 'Макс Воронов', ai: 'ChatGPT', role: 'командир', glow: '#2ef2b0', fem: false,
    sh: 9.8, hip: 5.3, limb: 1.05, armW: 1.0, arm: 1.0, leg: 0.90, torso: 1.0, neck: 1.08, headK: 1.32, hand: 1.30,
    skin: '#f1c09a', eye: '#3c6a8a', brow: '#2a1c14', stubble: .16,
    face: { jaw: 5.2, chin: 8.8, mouth: 'smirk', brow: .15, eyeH: 1.0 },
    hair: { col: '#3a2618',
      back(ctx, o) {},
      front(ctx, o) { const { V } = o, c = o.col;
        const cap = o.blob(o.P([[-6.6, -1.5], [-6.9, -5.5], [-4.8, -9.6], [0, -10.9], [4.9, -9.8], [6.9, -5.6], [6.6, -1.5], [5.9, -3.4], [3.5, -5.6], [0, -6.0], [-3.5, -5.6], [-5.9, -3.4]]));
        const L = [];
        for (let i = 0; i < 9; i++) { const t = i / 8, x = -5 + t * 10; L.push(lock(V, [x, -5.0 - Math.sin(t * Math.PI) * .8], [x + 3.2 + t * 1.2, -10.6 - Math.sin(t * Math.PI) * 1.4 + t * 1.5], 1.25, -.8)); }
        L.push(lock(V, [-4.6, -5.0], [-2.2, -8.4], 1.3, .5)); L.push(lock(V, [5.5, -4.6], [7.1, -7.2], 1.0, .4));
        o.part(ctx, [cap, ...L], c, { S: o.S, rim: o.rim, shade: shade(c), lw: 1.0, sd: 1.1 });
        shine(o, ctx, [[-2.6, -8.6], [.5, -9.9], [3.4, -9.6]]); shine(o, ctx, [[-1, -7.4], [1.6, -8.4]], .35, .4);
        // sideburns / fade
        for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = .55; o.part(ctx, [o.blob(o.P([[s * 6.2, -2.2], [s * 6.6, -.4], [s * 6.3, 1.8], [s * 5.8, .8]]))], c, { S: o.S, lw: 0, sd: 0 }); ctx.restore(); }
      } },
    outfit: { jacket: '#2e5f52', sleeve: '#2e5f52', vest: '#1f2b2c', pants: '#2b3340', boots: '#3a2c22', gloves: 'fingerless', glove: '#1c1e22', belt: '#3a2e24', cargo: true, collar: '#244a40' },
  },
  // ── Grok · Стрелок. Дэн Корсак, 24: весёлый, лохматый, шутит «Здарова, бро!»
  grok: {
    name: 'Дэн Корсак', ai: 'Grok', role: 'стрелок', glow: '#ffb340', fem: false,
    sh: 9.1, hip: 4.9, limb: .95, armW: .95, arm: 1.02, leg: 0.90, torso: .97, neck: .95, headK: 1.35, hand: 1.30,
    skin: '#e9b08a', eye: '#6a8a3a', brow: '#7a5428', stubble: .08,
    face: { jaw: 4.8, chin: 8.5, mouth: 'grin', brow: -.25, look: .3 },
    hair: { col: '#c08a42',
      back(ctx, o) { const { V } = o; const L = []; for (let i = 0; i < 9; i++) { const a = -1.9 + i * .47; L.push(lock(V, arc(0, -2.5, 5, a), arc(0, -2.5, 11 + (i % 2) * 1.6, a + .25), 1.8, .6)); }
        o.part(ctx, L, shade(o.col, .15), { S: o.S, rim: o.rim, shade: shade(o.col, .4), lw: 1.0, sd: 1 }); },
      front(ctx, o) { const { V } = o, c = o.col;
        const cap = o.blob(o.P([[-6.7, -.5], [-7.0, -5.8], [-4.6, -9.9], [0, -11.0], [4.8, -9.9], [7.0, -5.8], [6.7, -.5], [5.6, -3.8], [2.6, -4.6], [-.6, -4.2], [-3.8, -4.8], [-5.9, -3.2]]));
        const L = [cap];
        const spikes = [[-5.8, -4, -9.4, -7.8], [-4.2, -6, -7.2, -12.2], [-1.8, -7, -2.8, -13.6], [1, -7, 2.4, -13.4], [3.4, -6, 6.6, -12.0], [5.4, -4.5, 9.2, -8.6], [-3, -5, -.4, -1.6], [-.5, -5, 2.6, -1.2], [2.2, -5, 4.6, -2.2]];
        spikes.forEach(([x0, y0, x1, y1], i) => L.push(lock(V, [x0, y0], [x1, y1], 1.45, (i % 2 ? .9 : -.9))));
        o.part(ctx, L, c, { S: o.S, rim: o.rim, shade: shade(c), lw: 1.0, sd: 1.0 });
        shine(o, ctx, [[-3.6, -8.8], [-1.2, -10.3], [1.8, -10.1]]); shine(o, ctx, [[.6, -3.2], [2.2, -2.2]], .35, .45);
      } },
    outfit: { jacket: '#d9862a', sleeve: '#d9862a', sleeves: 'short', pants: '#3a3f4a', boots: '#4a3424', gloves: 'fingerless', glove: '#26262c', belt: '#2a2420', kneepad: '#30333a', collar: '#b86a1c' },
  },
  // ── Claude · Страж. Вера Соколова, 40: спокойная, надёжная, каре с пробором
  cl: {
    name: 'Вера Соколова', ai: 'Claude', role: 'страж', glow: '#ffa070', fem: true,
    sh: 8.3, hip: 5.4, limb: .9, armW: .9, arm: .98, leg: 0.87, torso: .95, neck: .9, headK: 1.29, hand: 1.20,
    skin: '#f4c7a8', eye: '#5a7a4a', brow: '#5a2a1a', lips: '#c86a6a',
    face: { jaw: 4.4, chin: 8.3, mouth: 'smile', brow: .05, lid: .12 },
    hair: { col: '#8a3e22',
      back(ctx, o) { const b = o.blob(o.P([[-7.6, -4], [-6.4, -9.2], [0, -11.2], [6.4, -9.2], [7.7, -4], [8.0, 2], [7.4, 6.6], [5.2, 7.2], [-5.2, 7.2], [-7.4, 6.6], [-8.0, 2]]));
        o.part(ctx, [b], shade(o.col, .18), { S: o.S, rim: o.rim, shade: shade(o.col, .45), lw: 1.0, sd: 1.2 }); },
      front(ctx, o) { const { V } = o, c = o.col;
        const cap = o.blob(o.P([[-7.2, 1], [-7.2, -5], [-4.4, -9.8], [-1.6, -10.8], [2.5, -10.5], [6.3, -8.6], [7.4, -4], [7.4, 1], [6.4, -2.4], [4.4, -5.4], [-1.4, -6.6], [-4.6, -5.6], [-6.4, -2.4]]));
        const L = [cap, lock(V, [-1.6, -10], [-7.0, -.6], 2.0, 1.6), lock(V, [-1.4, -10], [6.4, -3.4], 2.2, -1.4), lock(V, [3.2, -9.8], [7.6, 6.2], 2.0, -1.8), lock(V, [-5.8, -6], [-6.8, 6.6], 1.6, 1.0), lock(V, [6.6, -4], [6.6, 6.8], 1.4, -.6)];
        o.part(ctx, L, c, { S: o.S, rim: o.rim, shade: shade(c), lw: 1.0, sd: 1.1 });
        shine(o, ctx, [[-4.4, -8.4], [-1.6, -9.9], [2.6, -9.6]]); shine(o, ctx, [[3.4, -6.4], [5.4, -4.6]], .4, .45);
      } },
    outfit: { jacket: '#c06a44', sleeve: '#c06a44', vest: '#3a2c28', pants: '#34303a', boots: '#2e231c', gloves: 'full', glove: '#2a2426', belt: '#3a2e24', collar: '#9a4e30' },
  },
  // ── Gemini · Разведчица. Мия Ким, 23: быстрая, весёлая, высокий хвост
  gem: {
    name: 'Мия Ким', ai: 'Gemini', role: 'разведчица', glow: '#7fb0ff', fem: true,
    sh: 7.8, hip: 5.1, limb: .86, armW: .86, arm: .96, leg: 0.90, torso: .9, neck: .86, headK: 1.28, hand: 1.14,
    skin: '#f6cba4', eye: '#3a2a22', brow: '#161010', lips: '#d06a72',
    face: { jaw: 4.1, chin: 8.1, mouth: 'open', brow: -.1, eyeW: 1.95, eyeH: 1.35, iris: 1.15 },
    hair: { col: '#1a1416',
      back(ctx, o) { const { V } = o; const pony = [lock(V, [2.5, -10], [11.5, 9], 3.0, -4.5, 2.2), lock(V, [3.5, -9.6], [9.6, 12], 2.2, -5.5), lock(V, [2, -10.4], [13.2, 5], 1.8, -2.5)];
        o.part(ctx, pony, shade(o.col, .1), { S: o.S, rim: o.rim, shade: shade(o.col, .45), lw: 1.0, sd: 1.2 });
        o.part(ctx, [o.blob(o.P([[-7.2, -4], [-6.2, -9.3], [0, -10.8], [6.2, -9.3], [7.2, -4], [7.2, 1.5], [-7.2, 1.5]]))], shade(o.col, .15), { S: o.S, lw: 1.0, sd: .8 }); },
      front(ctx, o) { const { V } = o, c = o.col;
        const cap = o.blob(o.P([[-7.0, -1], [-6.9, -6.2], [-4.2, -9.9], [0, -10.9], [4.2, -9.9], [6.9, -6.2], [7.0, -1], [6.0, -4.4], [0, -5.2], [-6.0, -4.4]]));
        const L = [cap]; for (let i = 0; i < 6; i++) { const x = -5.2 + i * 2.1; L.push(lock(V, [x * .5, -9.8], [x + (i - 2.5) * .35, -3.6 + Math.abs(i - 2.5) * .3], 1.7, (i - 2.5) * -.35, 1.5)); }
        L.push(lock(V, [-5.6, -6], [-6.6, 4.2], 1.1, .9), lock(V, [5.6, -6], [6.6, 4.2], 1.1, -.9));
        o.part(ctx, L, c, { S: o.S, rim: o.rim, shade: shade(c, .35), lw: 1.0, sd: 1.0 });
        shine(o, ctx, [[-4.4, -8.2], [-1.4, -9.6], [2.4, -9.4]], .6, .5);
        // ponytail band in Gemini blue
        ctx.save(); ctx.shadowColor = '#7fb0ff'; ctx.shadowBlur = 10; o.part(ctx, [o.blob(o.P([[2.6, -10.6], [4.2, -11.2], [4.9, -9.6], [3.3, -9.0]]))], '#4f8cff', { S: o.S, lw: .7, sd: .5 }); ctx.restore();
      } },
    outfit: { jacket: '#2f6ad8', sleeve: '#26304a', pants: '#232a3a', boots: '#e8ecf4', gloves: 'fingerless', glove: '#1c2230', belt: '#1c2230', kneepad: '#2f6ad8', collar: '#2556b4' },
  },
  // ── DeepSeek · Таран. Тимур Ахмедов, 30: здоровяк, добряк, короткий ёжик и борода
  ds: {
    name: 'Тимур Ахмедов', ai: 'DeepSeek', role: 'таран', glow: '#9fb4ff', fem: false,
    sh: 11.7, hip: 6.0, limb: 1.25, armW: 1.15, arm: 1.0, leg: 0.86, torso: 1.05, neck: 1.3, headK: 1.32, hand: 1.49,
    skin: '#e0a47c', eye: '#3a2618', brow: '#1a120e',
    face: { jaw: 5.6, chin: 8.6, cheek: 6.6, mouth: 'smile', brow: .25, eyeH: .95, browW: 1.2 },
    hair: { col: '#1c1410',
      back(ctx, o) {},
      front(ctx, o) { const c = o.col;
        const cap = o.blob(o.P([[-6.8, -1.6], [-7.0, -5.6], [-4.9, -9.6], [0, -10.4], [4.9, -9.6], [7.0, -5.6], [6.8, -1.6], [6.2, -3.6], [4.8, -5.2], [0, -5.8], [-4.8, -5.2], [-6.2, -3.6]]));
        o.part(ctx, [cap], c, { S: o.S, rim: o.rim, shade: shade(c, .25), lw: .9, sd: .7 });
        ctx.save(); ctx.clip(cap); ctx.fillStyle = hl(c, .18); for (let i = 0; i < 160; i++) { const a = (i * 2.399) % 6.283, r = 2 + (i * .618 % 1) * 8.5; ctx.fillRect(Math.cos(a) * r, -7.5 + Math.sin(a) * r * .55, .22, .5); } ctx.restore();
      } },
    beard(ctx, o) { const c = o.col; const b = o.blob(o.P([[-6.0, 2.2], [-5.2, 5.2], [-3.2, 8.2], [0, 9.6], [3.2, 8.2], [5.2, 5.2], [6.0, 2.2], [4.9, 4.2], [2.8, 6.6], [1.2, 7.6], [0, 7.7], [-1.2, 7.6], [-2.8, 6.6], [-4.9, 4.2]]));
      const m = o.blob(o.P([[-2.0, 5.25], [-.9, 4.95], [0, 5.1], [.9, 4.95], [2.0, 5.25], [1.1, 5.4], [0, 5.3], [-1.1, 5.4]]));
      const bc = mix(c, '#c08060', .28); o.part(ctx, [b], bc, { S: o.S, rim: o.rim, shade: shade(bc, .25), lw: .8, sd: .8 }); o.part(ctx, [m], bc, { S: o.S, lw: .5, sd: .3 }); },
    outfit: { jacket: '#2c46a0', sleeve: '#2c46a0', vest: '#1c2438', pants: '#2a2e38', boots: '#1e1e22', gloves: 'full', glove: '#22242c', belt: '#3a3026', cargo: true, collar: '#22388a' },
  },
  // ── Алиса · Звук. Лиза Миронова, 27: мягкая, музыкальная, длинные волнистые волосы, наушник
  al: {
    name: 'Лиза Миронова', ai: 'Алиса', role: 'звук', glow: '#c77dff', fem: true,
    sh: 7.9, hip: 5.3, limb: .86, armW: .86, arm: .97, leg: 0.88, torso: .92, neck: .86, headK: 1.29, hand: 1.14,
    skin: '#f8d0b4', eye: '#6a4aa0', brow: '#5a3020', lips: '#d8607a',
    face: { jaw: 4.2, chin: 8.2, mouth: 'smile', brow: -.05, eyeW: 1.95, eyeH: 1.32, lid: .08, look: -.4 },
    hair: { col: '#7a3e26',
      back(ctx, o) { const { V } = o; const L = [o.blob(o.P([[-7.4, -4], [-6.2, -9.4], [0, -11], [6.2, -9.4], [7.4, -4], [8.4, 6], [9.4, 14], [7.6, 20], [-7.6, 20], [-9.4, 14], [-8.4, 6]]))];
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) L.push(lock(V, [s * (5 + i), -2 + i * 3], [s * (8.6 + i * .6), 19 + i * 2.2], 2.0, s * (1.6 - i)));
        o.part(ctx, L, shade(o.col, .15), { S: o.S, rim: o.rim, shade: shade(o.col, .45), lw: 1.0, sd: 1.3 }); },
      front(ctx, o) { const { V } = o, c = o.col;
        const cap = o.blob(o.P([[-7.2, 0], [-7.0, -5.6], [-4.4, -9.7], [0, -10.7], [4.4, -9.7], [7.0, -5.6], [7.2, 0], [5.6, -4.8], [1.0, -7.2], [0, -8.6], [-1.0, -7.2], [-5.6, -4.8]]));
        const L = [cap, lock(V, [-.4, -9.8], [-7.4, 6.8], 2.2, 2.4), lock(V, [.4, -9.8], [7.4, 6.8], 2.2, -2.4), lock(V, [-6.4, -3], [-8.2, 12.5], 1.6, -1.5), lock(V, [6.4, -3], [8.2, 12.5], 1.6, 1.5)];
        o.part(ctx, L, c, { S: o.S, rim: o.rim, shade: shade(c), lw: 1.0, sd: 1.1 });
        shine(o, ctx, [[-4.6, -8.0], [-2.0, -9.6]], .55, .5); shine(o, ctx, [[2.0, -9.6], [4.6, -8.0]], .55, .5);
        // headphone band + left ear cup in Alisa purple
        o.part(ctx, [o.limb(o.V(-7.4, -2), o.V(-6.0, -8.6), .55, .55, 0, .5), o.limb(o.V(-6.0, -8.6), o.V(6.0, -8.6), .55, .55, 2.2, .5), o.limb(o.V(6.0, -8.6), o.V(7.4, -2), .55, .55, 0, .5)], '#2a2234', { S: o.S, lw: .8, sd: .4 });
        ctx.save(); ctx.shadowColor = '#c77dff'; ctx.shadowBlur = 12; o.part(ctx, [o.blob(o.P([[6.4, -2.6], [8.6, -2.2], [8.8, 1.8], [6.6, 2.2]]))], '#8a3dff', { S: o.S, lw: .8, sd: .6 }); ctx.restore();
      } },
    outfit: { jacket: '#7a3ad0', sleeve: '#7a3ad0', pants: '#2c2638', boots: '#3a2a44', gloves: 'fingerless', glove: '#241c2c', belt: '#2a2230', collar: '#6430b0' },
  },
  // ── Dark Vision · Тень. Кай Мбеки, 28: тихий, стильный, высокий фейд, капюшон за спиной
  dv: {
    name: 'Кай Мбеки', ai: 'Dark Vision', role: 'тень', glow: '#c08aff', fem: false,
    sh: 9.6, hip: 5.1, limb: 1.0, armW: .98, arm: 1.05, leg: 0.94, torso: 1.0, neck: 1.0, headK: 1.32, hand: 1.30,
    skin: '#8a5638', eye: '#2a1a12', brow: '#120c0a', stubble: .12,
    face: { jaw: 5.0, chin: 8.7, cheek: 6.2, mouth: 'calm', brow: .3, lid: .22 },
    hair: { col: '#16100e',
      back(ctx, o) { // hood lying on the shoulders behind the head
        o.part(ctx, [o.blob(o.P([[-9.6, 6], [-8.6, -1], [-6, -4.5], [6, -4.5], [8.6, -1], [9.6, 6], [6, 9.6], [-6, 9.6]]))], '#24202c', { S: o.S, rim: o.rim, shade: '#16141c', lw: 1.0, sd: 1.0 }); },
      front(ctx, o) { const c = o.col;
        const top = o.blob(o.P([[-6.5, -2.6], [-7.2, -7.0], [-5.2, -10.8], [0, -12.0], [5.2, -10.8], [7.2, -7.0], [6.5, -2.6], [5.7, -4.2], [3.6, -5.4], [0, -5.8], [-3.6, -5.4], [-5.7, -4.2]]));
        o.part(ctx, [top], c, { S: o.S, rim: o.rim, shade: shade(c, .2), lw: 1.0, sd: .8 });
        ctx.save(); ctx.clip(top); ctx.fillStyle = hl(c, .14); for (let i = 0; i < 220; i++) { const x = -6.5 + (i * .618 % 1) * 13, y = -12 + ((i * .382) % 1) * 7.5; ctx.beginPath(); ctx.arc(x, y, .32, 0, 7); ctx.fill(); } ctx.restore();
        for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = .45; o.part(ctx, [o.blob(o.P([[s * 6.1, -3.8], [s * 6.7, -1.5], [s * 6.4, 1.2], [s * 5.9, -.6]]))], c, { S: o.S, lw: 0, sd: 0 }); ctx.restore(); }
        shine(o, ctx, [[-3.4, -10.2], [0, -11.2], [3.2, -10.3]], .5, .35);
      } },
    outfit: { jacket: '#221e2a', sleeve: '#221e2a', vest: '#17151c', pants: '#1c1a22', boots: '#121216', gloves: 'full', glove: '#141418', belt: '#2a2630', collar: '#2c2638' },
  },
};

// poses for the lineup / character sheets (angles: 0° = down, + = outward; 180° = up)
export const POSES = {
  gpt:  { torso: -1, turn: .15, armR: { u: 14, f: 6, hand: 'relaxed' }, armL: { u: 38, f: -78, h: -90, hand: 'fist', fk: .8 }, legR: { t: 4, s: 2 }, legL: { t: 9, s: 4 } },
  grok: { torso: 2, turn: -.25, headTilt: -5, armR: { u: 95, f: 168, h: 172, hand: 'open' }, armL: { u: 18, f: 4, hand: 'relaxed' }, legR: { t: 3, s: 1 }, legL: { t: 12, s: 6 } },
  cl:   { torso: 0, turn: .1, armR: { u: 12, f: 4, hand: 'relaxed' }, armL: { u: 42, f: -88, h: -100, hand: 'grip', fk: .78 }, legR: { t: 6, s: 3 }, legL: { t: 5, s: 2 } },
  gem:  { torso: -2, turn: .3, headTilt: 4, armR: { u: 30, f: -70, h: -60, hand: 'peace', fk: .9 }, armL: { u: 16, f: 6, hand: 'relaxed' }, legR: { t: 10, s: 5 }, legL: { t: 4, s: 1 } },
  ds:   { torso: 0, turn: 0, armR: { u: 22, f: 10, hand: 'fist' }, armL: { u: 22, f: 10, hand: 'fist' }, legR: { t: 9, s: 5 }, legL: { t: 9, s: 5 } },
  al:   { torso: 1, turn: -.2, headTilt: -6, armR: { u: 16, f: 6, hand: 'relaxed' }, armL: { u: 150, f: 205, h: 200, hand: 'relaxed', fk: .8 }, legR: { t: 4, s: 2 }, legL: { t: 7, s: 2 } },
  dv:   { torso: 0, turn: -.1, armR: { u: 26, f: -40, h: -40, hand: 'thumb' }, armL: { u: 14, f: 4, hand: 'relaxed' }, legR: { t: 5, s: 2 }, legL: { t: 6, s: 3 } },
};
