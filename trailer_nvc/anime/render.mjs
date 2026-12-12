// node anime/render.mjs snap <prefix> t…  |  node anime/render.mjs video <out.mp4>   (served from the repo root)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const MT = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const [mode, out, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/trailer_nvc/anime_boj.html`); await p.waitForFunction(() => window.READY, null, { timeout: 300000 });
const grab = async t => { const n = await p.evaluate(t => window.frame(t), t); const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .93)); return [Buffer.from(d.split(',')[1], 'base64'), n]; };
if (mode === 'snap') for (const t of ts) { const t0 = Date.now(); const [buf, n] = await grab(+t); fs.writeFileSync(`${out}_${t}.jpg`, buf); console.log(t, n, Date.now() - t0, 'ms'); }
else { const dur = await p.evaluate(() => window.DUR), n = Math.round(dur * 24);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < n; f++) { const [buf] = await grab(f / 24); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 48 === 0) console.log('frame', f); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('video', out, n); }
await b.close(); srv.close();
