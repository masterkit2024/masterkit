// full render: node film/render.mjs <outdir> <f0> <f1>  -> outdir/f_00000.jpg … (24 fps, resumable)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MT = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const [out, a, b] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', e => console.log('pageerror', e.message));
await p.goto(`http://localhost:${srv.address().port}/film.html`);
await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const t0 = Date.now(); let n = 0;
for (let f = +a; f <= +b; f++) {
  const fn = path.join(out, `f_${String(f).padStart(5, '0')}.jpg`); if (fs.existsSync(fn)) continue;
  const name = await p.evaluate(t => window.renderAt(t), f / 24);
  const data = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .94));
  fs.writeFileSync(fn + '.tmp', Buffer.from(data.split(',')[1], 'base64')); fs.renameSync(fn + '.tmp', fn); n++;
  if (f % 48 === 0) console.log(f, name, ((Date.now() - t0) / n / 1000).toFixed(2), 's/frame');
}
console.log('done', a, b); await br.close(); srv.close();
