// node render.mjs snap <prefix> t1 t2 …   |   node render.mjs video <out.mp4>
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const root = path.dirname(new URL(import.meta.url).pathname);
const MT = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const [mode, out, ...ts] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => console.log('console', m.text()));
await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction(() => window.READY);
const grab = async t => { await p.evaluate(t => window.frame(t), t); const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); return Buffer.from(d.split(',')[1], 'base64'); };
if (mode === 'snap') for (const t of ts) fs.writeFileSync(`${out}_${t}.png`, await grab(+t));
else { const dur = await p.evaluate(() => window.DUR), n = Math.round(dur * 24);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < n; f++) { const buf = await grab(f / 24); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('video', out, n, 'frames'); }
await b.close(); srv.close();
