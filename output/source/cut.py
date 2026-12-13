import sys, os, subprocess, numpy as np
from rembg import new_session, remove
from PIL import Image, ImageFilter
src, outdir, part, nparts = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
os.makedirs(outdir, exist_ok=True)
s = new_session('isnet-general-use')
W,H=720,1280
p = subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf','fps=30,scale=720:1280','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
i=0
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    if i % nparts == part and not os.path.exists(f'{outdir}/{i:05d}.webp'):
        im=Image.fromarray(np.frombuffer(b,np.uint8).reshape(H,W,3))
        m=remove(im,session=s,only_mask=True)
        a=np.asarray(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)/255
        a=np.clip((a-0.06)/0.9,0,1)
        rgba=np.dstack([np.asarray(im),(a*255).astype(np.uint8)])
        Image.fromarray(rgba,'RGBA').save(f'{outdir}/{i:05d}.webp',quality=90,method=2)
    i+=1
print('done',i)
