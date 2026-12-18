import * as THREE from 'three';

// Все текстуры рисуются кодом: цвет, рельеф (normal map) и блеск (roughness map).
// Так сайт не тянет тяжёлые картинки, а рисунок ткани меняется мгновенно.

const cache = new Map();
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };

function canvas(w = 512, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
}

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function tex(c, { srgb = true, repeat = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
}

// Карта высот → карта нормалей (оператор Собеля, с заворачиванием краёв для бесшовности)
function heightToNormal(hc, strength = 2) {
  const w = hc.width, h = hc.height;
  const src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const [c, ctx] = canvas(w, h);
  const out = ctx.createImageData(w, h);
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
    let nx = -dx * strength, ny = -dy * strength, nz = 1;
    const l = Math.hypot(nx, ny, nz);
    const i = (y * w + x) * 4;
    out.data[i] = ((nx / l) * 0.5 + 0.5) * 255;
    out.data[i + 1] = ((ny / l) * 0.5 + 0.5) * 255;
    out.data[i + 2] = ((nz / l) * 0.5 + 0.5) * 255;
    out.data[i + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

// Мелкое саржевое плетение — основа любой ткани
function twill(ctx, size, rand, amp) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const t = ((x + y) % 6) < 3 ? 1 : -1;
    const v = (t * 0.6 + (rand() - 0.5) * 0.8) * amp;
    d[i] += v; d[i + 1] += v; d[i + 2] += v;
  }
  ctx.putImageData(img, 0, 0);
}

function ramHorn(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.55);
    ctx.bezierCurveTo(0, s * 0.1, s * 0.08, -s * 0.25, s * 0.38, -s * 0.32);
    ctx.bezierCurveTo(s * 0.62, -s * 0.36, s * 0.72, -s * 0.08, s * 0.55, s * 0.04);
    ctx.bezierCurveTo(s * 0.42, s * 0.12, s * 0.3, s * 0.0, s * 0.36, -s * 0.1);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, s * 0.55); ctx.lineTo(0, s * 0.72); ctx.lineTo(s * 0.12, s * 0.55);
  ctx.stroke();
  ctx.restore();
}

// рисунок жаккарда: белые линии на чёрном (маска)
function drawPattern(ctx, size, pattern) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const k = size / 512;
  if (pattern === 'ornament') {
    const step = size / 2;
    ctx.lineWidth = 7 * k;
    for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) {
      ramHorn(ctx, x * step + step / 2, y * step + step / 2, step * 0.62);
      ramHorn(ctx, x * step, y * step, step * 0.3);
    }
  } else if (pattern === 'diamond') {
    ctx.lineWidth = 4 * k;
    const n = 4, s = size / n;
    for (let i = -n; i <= n * 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s + size, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * s, size); ctx.lineTo(i * s + size, 0); ctx.stroke();
    }
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { ctx.beginPath(); ctx.arc(x * s, y * s + s / 2, 6 * k, 0, Math.PI * 2); ctx.fill(); }
  } else if (pattern === 'wave') {
    ctx.lineWidth = 5 * k;
    for (let j = 0; j < 8; j++) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 4) {
        const y = j * (size / 8) + Math.sin((x / size) * Math.PI * 4) * 14 * k;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}

// Ткань чехла: цвет (тон-в-тон), рельеф рисунка и плетения, блеск рисунка
export function fabricSet(pattern = 'ornament') {
  return memo(`fabric:${pattern}`, () => {
    const size = 1024;
    const [mask, mctx] = canvas(size);
    drawPattern(mctx, size, pattern);
    const blurred = document.createElement('canvas');
    blurred.width = blurred.height = size;
    const bctx = blurred.getContext('2d', { willReadFrequently: true });
    bctx.filter = 'blur(2px)';
    bctx.drawImage(mask, 0, 0);

    const rand = rng(17);
    // цвет: светлая основа, рисунок чуть светлее
    const [col, cctx] = canvas(size);
    cctx.fillStyle = '#d9d9d9'; cctx.fillRect(0, 0, size, size);
    cctx.globalAlpha = 0.22; cctx.drawImage(blurred, 0, 0); cctx.globalAlpha = 1;
    twill(cctx, size, rand, 10);
    // высота: плетение + рельефный рисунок
    const [hgt, hctx] = canvas(size);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, size, size);
    hctx.globalAlpha = 0.55; hctx.drawImage(blurred, 0, 0); hctx.globalAlpha = 1;
    twill(hctx, size, rand, 26);
    // шероховатость: рисунок блестит сильнее основы
    const [rgh, rctx] = canvas(size);
    rctx.fillStyle = '#e0e0e0'; rctx.fillRect(0, 0, size, size);
    rctx.globalCompositeOperation = 'difference'; rctx.globalAlpha = 0.45; rctx.drawImage(blurred, 0, 0);
    rctx.globalCompositeOperation = 'source-over'; rctx.globalAlpha = 1;

    return {
      map: tex(col),
      normalMap: tex(heightToNormal(hgt, 2.4), { srgb: false }),
      roughnessMap: tex(rgh, { srgb: false }),
      thumb: col,
    };
  });
}

// Бортик: продольные стёжки и полосы
export function sideSet() {
  return memo('side', () => {
    const size = 512;
    const rand = rng(3);
    const [col, cctx] = canvas(size);
    cctx.fillStyle = '#d6d6d6'; cctx.fillRect(0, 0, size, size);
    const [hgt, hctx] = canvas(size);
    hctx.fillStyle = '#808080'; hctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 64) {
      hctx.fillStyle = '#3a3a3a'; hctx.fillRect(0, y + 30, size, 3); // стёжка-канавка
      for (let x = 0; x < size; x += 12) { hctx.fillStyle = '#c8c8c8'; hctx.fillRect(x, y + 30, 7, 2); cctx.fillStyle = 'rgba(255,255,255,0.35)'; cctx.fillRect(x, y + 30, 7, 2); }
      cctx.fillStyle = 'rgba(0,0,0,0.06)'; cctx.fillRect(0, y + 29, size, 5);
    }
    twill(cctx, size, rand, 9);
    twill(hctx, size, rand, 24);
    return { map: tex(col), normalMap: tex(heightToNormal(hgt, 2), { srgb: false }) };
  });
}

// Тень в канавках стёжки и сами стежки — во втором UV-канале квадрата стёжки
export function quiltAO() {
  return memo('quiltAO', () => {
    const size = 256;
    const [c, ctx] = canvas(size);
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = Math.min(x, size - x) / size, v = Math.min(y, size - y) / size;
      const d = Math.min(u, v);
      let a = 1 - 0.55 * Math.exp(-d * 34);
      const onLine = d < 0.012;
      const dash = ((u < v ? y : x) % 14) < 8;
      if (onLine && dash) a *= 0.55;
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = a * 255; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = tex(c, { srgb: false });
    t.channel = 1;
    return t;
  });
}

// Витой кант
export function pipingNormal() {
  return memo('piping', () => {
    const [h, ctx] = canvas(64);
    const g = ctx.createLinearGradient(0, 0, 64, 64);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#202020' : '#f0f0f0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return tex(heightToNormal(h, 3), { srgb: false });
  });
}

function fibers(ctx, size, rand, colors, count, len, width, alpha = 0.55) {
  for (let i = 0; i < count; i++) {
    ctx.strokeStyle = colors[(rand() * colors.length) | 0];
    ctx.lineWidth = width * (0.5 + rand());
    ctx.globalAlpha = alpha + rand() * (1 - alpha);
    const x = rand() * size, y = rand() * size, a = rand() * Math.PI * 2, l = len * (0.4 + rand());
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function material(key, draw, size, strength) {
  return memo(key, () => {
    const [c, ctx] = canvas(size);
    draw(ctx, size);
    const [g, gctx] = canvas(size);
    gctx.filter = 'grayscale(1) contrast(1.4)';
    gctx.drawImage(c, 0, 0);
    return { map: tex(c), normalMap: tex(heightToNormal(g, strength), { srgb: false }) };
  });
}

export const coirSet = () => material('coir', (ctx, s) => {
  const rand = rng(11);
  ctx.fillStyle = '#4f321b'; ctx.fillRect(0, 0, s, s);
  fibers(ctx, s, rand, ['#8a5a33', '#a26c3c', '#6d4426', '#b9834e', '#3e2614'], 3200, 70, 2.2);
}, 512, 3);

export const foamSet = () => material('foam', (ctx, s) => {
  const rand = rng(5);
  ctx.fillStyle = '#efe4bd'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) {
    const r = 0.6 + rand() * 2.6;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(150,120,60,0.3)' : 'rgba(255,255,240,0.55)';
    ctx.beginPath(); ctx.arc(rand() * s, rand() * s, r, 0, Math.PI * 2); ctx.fill();
  }
}, 512, 1.6);

export const feltSet = () => material('felt', (ctx, s) => {
  const rand = rng(9);
  ctx.fillStyle = '#8c8d92'; ctx.fillRect(0, 0, s, s);
  fibers(ctx, s, rand, ['#a8a9ae', '#76777d', '#bdbdc1', '#66676c'], 4200, 24, 1, 0.4);
}, 512, 1.4);

// ---------- интерьер ----------
export const oakSet = () => memo('oak', () => {
  const W = 1024, H = 1024, rand = rng(21);
  const [c, ctx] = canvas(W, H);
  const plankW = W / 6;
  for (let i = 0; i < 6; i++) {
    let y = -rand() * H;
    while (y < H) {
      const len = H * (0.45 + rand() * 0.5);
      const base = 150 + rand() * 30;
      const g = ctx.createLinearGradient(i * plankW, 0, (i + 1) * plankW, 0);
      g.addColorStop(0, `rgb(${base},${base * 0.78},${base * 0.58})`);
      g.addColorStop(1, `rgb(${base - 12},${(base - 12) * 0.78},${(base - 12) * 0.58})`);
      ctx.fillStyle = g;
      ctx.fillRect(i * plankW, y, plankW, len);
      for (let k = 0; k < 26; k++) {
        ctx.strokeStyle = `rgba(80,50,25,${0.05 + rand() * 0.12})`;
        ctx.lineWidth = 0.6 + rand() * 1.6;
        const x0 = i * plankW + rand() * plankW;
        ctx.beginPath(); ctx.moveTo(x0, y);
        ctx.bezierCurveTo(x0 + (rand() - 0.5) * 18, y + len * 0.3, x0 + (rand() - 0.5) * 18, y + len * 0.7, x0 + (rand() - 0.5) * 10, y + len);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(40,25,12,0.55)'; ctx.fillRect(i * plankW, y + len - 1.5, plankW, 1.5);
      y += len;
    }
    ctx.fillStyle = 'rgba(40,25,12,0.5)'; ctx.fillRect(i * plankW, 0, 1.5, H);
  }
  const [g, gctx] = canvas(W, H);
  gctx.filter = 'grayscale(1) contrast(1.6)'; gctx.drawImage(c, 0, 0);
  return { map: tex(c, { repeat: [3, 3] }), normalMap: tex(heightToNormal(g, 1.2), { srgb: false, repeat: [3, 3] }) };
});

export const plasterSet = () => memo('plaster', () => {
  const s = 512, rand = rng(31);
  const [c, ctx] = canvas(s);
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 1400; i++) {
    const v = (rand() * 60 + 98) | 0;
    ctx.fillStyle = `rgba(${v},${v},${v},0.18)`;
    ctx.beginPath(); ctx.ellipse(rand() * s, rand() * s, 4 + rand() * 30, 2 + rand() * 14, rand() * 3, 0, Math.PI * 2); ctx.fill();
  }
  return { normalMap: tex(heightToNormal(c, 0.8), { srgb: false, repeat: [3, 3] }) };
});

export const woolSet = () => material('wool', (ctx, s) => {
  const rand = rng(41);
  ctx.fillStyle = '#b9b2a6'; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 6) for (let x = 0; x < s; x += 6) {
    const v = 160 + rand() * 40;
    ctx.fillStyle = `rgb(${v},${v * 0.96},${v * 0.9})`;
    ctx.beginPath(); ctx.arc(x + 3, y + 3, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}, 512, 2.2);

export const linenSet = () => memo('linen', () => {
  const s = 512, rand = rng(51);
  const [c, ctx] = canvas(s);
  ctx.fillStyle = '#ececea'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < s; i += 2) {
    ctx.fillStyle = `rgba(0,0,0,${rand() * 0.06})`; ctx.fillRect(0, i, s, 1);
    ctx.fillStyle = `rgba(0,0,0,${rand() * 0.06})`; ctx.fillRect(i, 0, 1, s);
  }
  const [g, gctx] = canvas(s);
  gctx.filter = 'contrast(3)'; gctx.drawImage(c, 0, 0);
  return { map: tex(c, { repeat: [4, 4] }), normalMap: tex(heightToNormal(g, 1.5), { srgb: false, repeat: [4, 4] }) };
});

// Мягкая контактная тень под предметом (затемнённый скруглённый прямоугольник с размытием)
export function contactShadow(aspect = 1) {
  return memo(`shadow:${aspect.toFixed(2)}`, () => {
    const w = 256, h = Math.round(256 / aspect);
    const [c, ctx] = canvas(w + 80, h + 80);
    ctx.filter = 'blur(18px)';
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.beginPath(); ctx.roundRect(40, 40, w, h, 18); ctx.fill();
    const t = new THREE.CanvasTexture(c);
    return t;
  });
}

export function embroideryTexture(text, color = '#c9a24e', aspect = 1) {
  // тканая этикетка, вшитая в шов: сверху полоса бренда, ниже вышитое имя
  const W = 1024, H = Math.round(W / aspect);
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#f7f6f2'; ctx.fillRect(0, 0, W, H);
  // фактура сатина
  ctx.globalAlpha = 0.06; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
  for (let y = 2; y < H; y += 3) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // полоса бренда
  const band = H * 0.3;
  ctx.fillStyle = '#74071d'; ctx.fillRect(0, 0, W, band);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 ${band * 0.42}px "Noto Serif Display Variable", "Noto Serif Display", Georgia, serif`;
  ctx.fillText('BALUYA', W / 2, band * 0.56);
  // тень от шва сверху
  const g = ctx.createLinearGradient(0, 0, 0, band * 0.35);
  g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, band * 0.35);
  if (text) {
    const hex = new THREE.Color(color).getHex(THREE.SRGBColorSpace);
    const thread = (((hex >> 16) & 255) * 0.3 + ((hex >> 8) & 255) * 0.59 + (hex & 255) * 0.11) / 255 > 0.5 ? '#74071d' : color;
    let fs = (H - band) * 0.42;
    const font = (f) => `500 ${f}px "Noto Serif Display Variable", "Noto Serif Display", Georgia, serif`;
    ctx.font = font(fs);
    const max = W * 0.84, tw = ctx.measureText(text).width;
    if (tw > max) { fs *= max / tw; ctx.font = font(fs); }
    const cy = band + (H - band) / 2;
    const [tc, tx] = canvas(W, H);
    tx.font = ctx.font; tx.textAlign = 'center'; tx.textBaseline = 'middle';
    tx.fillStyle = thread; tx.fillText(text, W / 2, cy);
    tx.globalCompositeOperation = 'source-atop';
    tx.strokeStyle = 'rgba(255,255,255,0.25)'; tx.lineWidth = 2;
    for (let x = -H; x < W; x += 5) { tx.beginPath(); tx.moveTo(x, 0); tx.lineTo(x + H, H); tx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillText(text, W / 2 + 2, cy + 3);
    ctx.drawImage(tc, 0, 0);
  }
  // мягкий край ткани
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, W - 4, H - 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
