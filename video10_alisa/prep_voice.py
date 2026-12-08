"""voice_raw -> voice: first take only, trim edges; + draft read-through (pauses squeezed). Usage: python3 -I prep_voice.py <dir>"""
import sys, os, numpy as np, soundfile as sf
D = sys.argv[1]; sys.path.insert(0, D); from lines import LINES  # noqa
M = os.path.join(D, 'media'); sr = 24000
CUT = {'narr1': (0, 5.0), 'gem6': (0, 8.6), 'gem2': (0, 8.6), 'gem5': (0, 4.75)}  # the model sometimes repeats the line or adds its own words
def squeeze(y, maxp=.45, thr=.012):
    env = np.convolve(np.abs(y), np.ones(480) / 480, 'same'); loud = env > thr; res = []; i = 0; n = len(y)
    while i < n:
        j = i
        while j < n and loud[j] == loud[i]: j += 1
        seg = y[i:j]
        if not loud[i] and (j - i) / sr > maxp and i > 0 and j < n: k = int(maxp * sr / 2); seg = np.concatenate([seg[:k], seg[-k:]])
        res.append(seg); i = j
    return np.concatenate(res)
TEMPO = {'gem1': 1.15, 'gem2': 1.25, 'gem3': 1.1, 'gem4': 1.3, 'gem5': 1.25, 'gem6': 1.15}  # Gemini 10 speaks very slowly: speed up, pitch kept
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
