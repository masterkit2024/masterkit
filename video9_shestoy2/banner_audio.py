"""Audio for the banner variant: the mix stops dead at the freeze, the banner plays with its own sound, the mix resumes.
Usage: python3 -I banner_audio.py <out_dir> FZ HOLD BIN OUT  ->  out/mix_banner.wav"""
import os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal
O = sys.argv[1]; FZ, HOLD, BIN, OUT = map(float, sys.argv[2:6]); SR = 48000; rng = np.random.default_rng(5)
T = lambda t: int(round(t * SR))
mix, sr = sf.read(os.path.join(O, 'mix.wav'), always_2d=True); mix = mix.T
bn_path = os.path.join(O, 'banner_norm.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(O, '..', 'media', 'banner2.mp4'), '-vn', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', bn_path], check=True)
bn, _ = sf.read(bn_path, always_2d=True); bn = bn.T
def whoosh(d, f0, f1, rise):
    n = T(d); x = rng.standard_normal(n); fc = np.geomspace(f0, f1, n); a = np.exp(-2 * np.pi * fc / SR); y = np.zeros(n); s = 0.
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    u = np.linspace(0, 1, n); e = np.sin(np.pi * u) ** 1.5 if rise is None else (u ** 2 if rise else (1 - u) ** 2)
    y *= e; return y / (np.abs(y).max() + 1e-9)
def thump(d, f, kk): n = T(d); fr = np.geomspace(f * 1.6, f, n); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-np.arange(n) / SR * kk)
a, b = mix[:, :T(FZ)].copy(), mix[:, T(FZ):].copy()
a[:, -T(.03):] *= np.linspace(1, 0, T(.03)); b[:, :T(.06)] *= np.linspace(0, 1, T(.06))
mid = np.zeros((2, T(HOLD)))
def put(x, t, g):
    i = T(t); j = min(mid.shape[1], i + x.shape[-1]); mid[:, i:j] += (x if x.ndim == 2 else np.stack([x, x]))[:, :j - i] * g
put(thump(.35, 55, 12), 0, .5)                      # the stop
put(whoosh(.45, 500, 6000, None), BIN - .05, .32)   # banner in
put(bn, BIN, 1.0)
put(whoosh(.4, 5000, 500, None), OUT - .02, .3)     # banner out
out = np.concatenate([a, mid, b], axis=1)
put_tail = whoosh(.35, 400, 4000, True); i = T(FZ + HOLD) - put_tail.shape[0]; out[:, i:i + put_tail.shape[0]] += put_tail * .22   # back into the story
out = np.clip(out, -.98, .98)
sf.write(os.path.join(O, 'mix_banner.wav'), out.T.astype(np.float32), SR); print('banner mix', out.shape[1] / SR)
