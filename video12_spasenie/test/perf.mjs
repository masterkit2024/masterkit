import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root='/home/user/masterkit/video12_spasenie';
const types={'.html':'text/html','.js':'text/javascript'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:process.env.ARGS?process.env.ARGS.split(' '):[]});
for(const s of [1,.66]){const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log(e.message));
await p.goto(`http://localhost:${srv.address().port}/test/gl.html?s=${s}`);await p.waitForFunction(()=>window.READY);
console.log(await p.evaluate(()=>{const c=document.querySelector('canvas').getContext('webgl2');const x=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(x.UNMASKED_RENDERER_WEBGL)}));
const t0=Date.now();for(let i=0;i<10;i++)await p.evaluate(t=>{go(t);return document.querySelector('canvas').toDataURL('image/jpeg',.9).length},i/10);console.log('scale',s,(Date.now()-t0)/10,'ms/frame');
if(s==1){const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.8));fs.writeFileSync(root+'/test/gl.jpg',Buffer.from(d.split(',')[1],'base64'));}
await p.close();}
await b.close();srv.close();
