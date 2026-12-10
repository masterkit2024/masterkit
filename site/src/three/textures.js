import * as THREE from 'three';

// Все текстуры рисуются кодом на canvas: сайт не тянет тяжёлые картинки,
// а рисунок ткани меняется мгновенно.

const cache = new Map();

function canvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')];
}

// детерминированный генератор, чтобы текстуры были одинаковыми при каждой загрузке
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function toTexture(c, { srgb = true, repeat = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function weave(ctx, size, rand, strength = 0.06) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const w = ((x + (y >> 1)) % 4 < 2 ? 1 : -1) * ((y % 3) === 0 ? 0.5 : 1);
      const n = (rand() - 0.5) * 0.6 + w * 0.4;
      const v = n * 255 * strength;
      d[i] += v; d[i + 1] += v; d[i + 2] += v;
    }
  }
  ctx.putImageData(img, 0, 0);
}

// «Қошқар мүйіз» — стилизованный бараний рог: две симметричные спирали от общего стебля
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
  ctx.moveTo(-s * 0.12, s * 0.55);
  ctx.lineTo(0, s * 0.72);
  ctx.lineTo(s * 0.12, s * 0.55);
  ctx.stroke();
  ctx.restore();
}

// Светлая основа с рисунком; цвет ткани задаёт material.color (умножение)
export function fabricTexture(pattern = 'ornament') {
  const key = `fabric:${pattern}`;
  if (cache.has(key)) return cache.get(key);
  const size = 512;
  const [c, ctx] = canvas(size);
  const rand = rng(7);
  ctx.fillStyle = '#e6e6e6';
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (pattern === 'ornament') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    const step = size / 2;
    for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) {
      ramHorn(ctx, x * step + step / 2, y * step + step / 2, step * 0.62);
      ramHorn(ctx, x * step, y * step + step * 0.02, step * 0.3);
    }
    ctx.strokeStyle = '#cfcfcf';
    ctx.lineWidth = 3;
    for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) ramHorn(ctx, x * step + step / 2, y * step + step / 2 + 4, step * 0.62);
  } else if (pattern === 'diamond') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    const n = 4, s = size / n;
    for (let i = -n; i <= n * 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s + size, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * s, size); ctx.lineTo(i * s + size, 0); ctx.stroke();
    }
    ctx.fillStyle = '#d2d2d2';
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) {
      ctx.beginPath(); ctx.arc(x * s, y * s + s / 2, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pattern === 'wave') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    for (let k = 0; k < 8; k++) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 4) {
        const y = k * (size / 8) + Math.sin((x / size) * Math.PI * 4) * 14;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  weave(ctx, size, rand, 0.05);
  const t = toTexture(c);
  cache.set(key, t);
  return t;
}

// Бортик матраса: продольные полосы жаккарда
export function sideTexture() {
  if (cache.has('side')) return cache.get('side');
  const [c, ctx] = canvas(256);
  const rand = rng(3);
  ctx.fillStyle = '#e2e2e2';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = '#f7f7f7';
    ctx.fillRect(0, y + 4, 256, 6);
    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(0, y + 18, 256, 2);
  }
  weave(ctx, 256, rand, 0.06);
  const t = toTexture(c);
  cache.set('side', t);
  return t;
}

function fibers(ctx, size, rand, colors, count, len, width) {
  for (let i = 0; i < count; i++) {
    ctx.strokeStyle = colors[(rand() * colors.length) | 0];
    ctx.lineWidth = width * (0.5 + rand());
    ctx.globalAlpha = 0.55 + rand() * 0.45;
    const x = rand() * size, y = rand() * size, a = rand() * Math.PI * 2, l = len * (0.4 + rand());
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function coirTexture() {
  if (cache.has('coir')) return cache.get('coir');
  const [c, ctx] = canvas(512);
  const rand = rng(11);
  ctx.fillStyle = '#5b3a20';
  ctx.fillRect(0, 0, 512, 512);
  fibers(ctx, 512, rand, ['#8a5a33', '#a26c3c', '#6d4426', '#b9834e', '#4a2e18'], 2600, 60, 2.2);
  const t = toTexture(c);
  cache.set('coir', t);
  return t;
}

export function foamTexture() {
  if (cache.has('foam')) return cache.get('foam');
  const [c, ctx] = canvas(256);
  const rand = rng(5);
  ctx.fillStyle = '#efe2b4';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const r = 0.6 + rand() * 2.4;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(170,140,70,0.28)' : 'rgba(255,255,235,0.5)';
    ctx.beginPath(); ctx.arc(rand() * 256, rand() * 256, r, 0, Math.PI * 2); ctx.fill();
  }
  const t = toTexture(c);
  cache.set('foam', t);
  return t;
}

export function feltTexture() {
  if (cache.has('felt')) return cache.get('felt');
  const [c, ctx] = canvas(256);
  const rand = rng(9);
  ctx.fillStyle = '#8f9096';
  ctx.fillRect(0, 0, 256, 256);
  fibers(ctx, 256, rand, ['#a8a9ae', '#7c7d83', '#b8b8bc', '#6c6d72'], 1800, 22, 1);
  const t = toTexture(c);
  cache.set('felt', t);
  return t;
}

// Подпись-вышивка на бортике: прозрачный фон, «нитки» цвета канта
export function embroideryTexture(text, color = '#c9a24e') {
  const [c, ctx] = canvas(1024);
  c.height = 160;
  ctx.clearRect(0, 0, 1024, 160);
  if (text) {
    ctx.font = '600 96px "Unbounded", "Manrope", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 6;
    ctx.strokeText(text, 512, 86);
    ctx.fillStyle = color;
    ctx.fillText(text, 512, 82);
    // стежки
    ctx.globalCompositeOperation = 'source-atop';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    for (let x = -160; x < 1024; x += 7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 160, 160); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
