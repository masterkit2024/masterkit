// usage: node shot.mjs out.png "w=960&h=540&sub=2"
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname);
const T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const [out, qs, page = "index.html"] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 400, height: 300 } });
p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('pageerror', e.message));
await p.goto(`http://localhost:${srv.address().port}/${page}?${qs || ''}`);
await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const ms = await p.evaluate(() => window.RENDER());
const data = await p.evaluate(() => document.getElementById('out').toDataURL('image/png'));
fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); console.log('ok', out, Math.round(ms), 'ms');
await b.close(); srv.close();
