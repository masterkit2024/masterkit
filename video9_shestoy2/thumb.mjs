// 3:4 preview: node thumb.mjs <frame.jpg relative to this dir> <out.png>   (run with NODE_PATH=$(npm root -g))
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200); r.end(d); }); }).listen(0);
const [bg, out] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1440 } });
await p.goto(`http://localhost:${srv.address().port}/thumb.html?bg=${encodeURIComponent(bg)}`); await p.evaluate(() => window.DONE);
const data = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); await b.close(); srv.close(); console.log('thumb', out);
