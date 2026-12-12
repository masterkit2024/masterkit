"""voice_raw -> voice: first take only, trim edges; + draft read-through (pauses squeezed). Usage: python3 -I prep_voice.py <dir>"""
import sys, os, numpy as np, soundfile as sf
D = sys.argv[1]; sys.path.insert(0, D); from lines import LINES  # noqa
M = os.path.join(D, 'media'); sr = 24000
CUT = {'dv1': (0, 10.62), 'dv3': (0, 5.75), 'gem1': (0, 9.3)}
def squeeze(y, maxp=.45, thr=.012):
    env = np.convolve(np.abs(y), np.ones(480) / 480, 'same'); loud = env > thr; res = []; i = 0; n = len(y)
    while i < n:
        j = i
        while j < n and loud[j] == loud[i]: j += 1
        seg = y[i:j]
        if not loud[i] and (j - i) / sr > maxp and i > 0 and j < n: k = int(maxp * sr / 2); seg = np.concatenate([seg[:k], seg[-k:]])
        res.append(seg); i = j
    return np.concatenate(res)
TEMPO = {'narr1': 1.05, 'narr2': 1.1, 'dv1': 1.12, 'gpt1': 1.1, 'dv2': 1.08, 'cl1': 1.05, 'ds1': 1.12, 'gem1': 1.12, 'gr1': 1.08, 'dv3': 1.1, 'al1': 1.12, 'gpt2': 1.12, 'dv4': 1.12, 'gem2': 1.08, 'arg1': 1.1, 'gr2': 1.06}
import subprocess
out = []
for lid, spk, f, *_ in LINES:
    y, s = sf.read(os.path.join(M, 'voice_raw', f + '.wav')); assert s == sr
    a, b = CUT.get(f, (0, len(y) / sr)); y = y[int(a * sr):int(b * sr)]
    env = np.convolve(np.abs(y), np.ones(240) / 240, 'same'); nz = np.where(env > .01)[0]; y = y[max(0, nz[0] - 1200):min(len(y), nz[-1] + 2400)]
    p = os.path.join(M, 'voice', f + '.wav'); sf.write(p, y, sr)
    if f in TEMPO:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', f'atempo={TEMPO[f]}', '-ar', str(sr), p + '.t.wav'], check=True); os.replace(p + '.t.wav', p); y, _ = sf.read(p)
    y2 = squeeze(y); out += [y2, np.zeros(int(.4 * sr))]; print(lid, f, round(len(y) / sr, 1), '->', round(len(y2) / sr, 1))
y = np.concatenate(out); sf.write(os.path.join(M, 'черновик_озвучки.wav'), y, sr); print('total', round(len(y) / sr, 1))
