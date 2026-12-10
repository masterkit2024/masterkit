import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root='/home/user/masterkit/video12_spasenie'; const types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log(e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?t=0`); await p.evaluate(()=>READY);
console.log(await p.evaluate(process.argv[2]));
await b.close(); srv.close();
