"""Black-background removal for the ad overlay: only black connected to the frame border becomes
transparent (dark details inside the hand/device stay opaque), soft unpremultiplied edges.
Usage: python3 -I key_ad.py <in.mp4> <out_dir_png> [test_png]"""
import sys, os, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage

def key(rgb):
    im = rgb.astype(np.float32); mx = im.max(2)
    opaque = mx > 12
    closed = ndimage.binary_closing(opaque, structure=np.ones((3, 3)), iterations=5)
    lab, n = ndimage.label(~closed)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    solid = ~bg
    core = ndimage.binary_erosion(solid, iterations=2)
    soft = np.clip((mx - 5) / 14, 0, 1)
    a = np.where(core, 1.0, soft * solid)
    a = ndimage.gaussian_filter(a, .7)
    a = np.where(core, 1.0, a)
    un = np.where(a[..., None] > .02, np.minimum(im / np.maximum(a[..., None], 1e-3), 255), 0)
    rgbo = np.where(core[..., None], im, un)
    return np.dstack([rgbo, a * 255]).clip(0, 255).astype(np.uint8)

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    if len(sys.argv) > 3:  # test a single png
        rgba = key(np.array(Image.open(src).convert('RGB'))); Image.fromarray(rgba).save(out); sys.exit()
    os.makedirs(out, exist_ok=True)
    W, H = 1080, 1920
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    i = 0
    while True:
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        Image.fromarray(key(np.frombuffer(buf, np.uint8).reshape(H, W, 3))).save(os.path.join(out, f'a{i:04d}.png'), compress_level=1)
        i += 1
    print('frames', i)
