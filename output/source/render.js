// usage: node render.js <projDir> <mode> ...
//  stills: node render.js proj stills out.jpg t1 t2 ...   -> contact sheet frames saved individually
//  video:  node render.js proj video out.mp4 startFrame endFrame
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const {chromium}=require('playwright');
const [,,root,mode,out,...rest]=process.argv;
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.webp':'image/webp','.wav':'audio/wav'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d);});});
srv.listen(0,async()=>{
  const port=srv.address().port;
  const b=await chromium.launch({args:['--disable-web-security']});
  const pg=await b.newPage({viewport:{width:1080,height:1920}});
  pg.on('console',m=>{if(m.type()==='error')console.error('PAGE',m.text())});
  pg.on('pageerror',e=>console.error('PAGEERR',e.message));
  await pg.goto(`http://127.0.0.1:${port}/index.html`);
  await pg.waitForFunction(()=>window.READY===true,null,{timeout:60000});
  if(mode==='stills'){
    for(const t of rest){
      await pg.evaluate(t=>window.renderAt(t),+t);
      const d=await pg.evaluate(()=>window.frameJPEG(.9));
      fs.writeFileSync(out.replace('%',String(t).padStart(5,'0')),Buffer.from(d.split(',')[1],'base64'));
    }
  } else {
    const [a,z]=rest.map(Number);
    const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-r','60',out],{stdio:['pipe','inherit','inherit']});
    const t0=Date.now();
    for(let i=a;i<z;i++){
      await pg.evaluate(t=>window.renderAt(t),i/60);
      const d=await pg.evaluate(()=>window.frameJPEG(.95));
      if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64'))) await new Promise(r=>ff.stdin.once('drain',r));
      if((i-a)%120===0) console.log(out,i,((Date.now()-t0)/(i-a+1)).toFixed(0)+'ms/f');
    }
    ff.stdin.end(); await new Promise(r=>ff.on('close',r));
  }
  await b.close(); srv.close();
});
