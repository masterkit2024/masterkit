#!/bin/bash
# usage: sheet.sh outdir name t1 t2 ...  -> out/<name>.jpg (contact sheet of snapshots)
D=$1; N=$2; shift 2
NODE_PATH=$(npm root -g) node snap.mjs $D "$@" 2>&1 | grep -iv "^    at\|ms$" | head -5
python3 -c "
from PIL import Image; import glob,sys
fs=sorted(glob.glob('$D/t*.jpg')); ims=[Image.open(f).resize((360,640)) for f in fs]; n=len(ims); cols=min(n,6); rows=(n+cols-1)//cols
W=Image.new('RGB',(360*cols,640*rows)); [W.paste(im,((i%cols)*360,(i//cols)*640)) for i,im in enumerate(ims)]; W.save('out/$N.jpg',quality=85)"
