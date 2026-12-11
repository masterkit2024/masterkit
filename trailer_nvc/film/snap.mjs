// still frames: node film/snap.mjs out_prefix t1 t2 ...  -> out_prefix_<t>.png (1920x1080)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const [pre, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('pageerror', e.message));
await p.goto(`http://localhost:${srv.address().port}/film.html`);
await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
for (const t of ts) {
  const t0 = Date.now(); const name = await p.evaluate(t => window.renderAt(t), +t);
  const data = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  const f = `${pre}_${t}.png`; fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); console.log(f, name, Date.now() - t0, 'ms');
}
await b.close(); srv.close();
