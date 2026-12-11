"""voice_raw -> media/voice: cut the wanted take, trim silence, optional tempo. Usage: python3 -I prep_voice.py <dir>"""
import sys, os, subprocess, numpy as np, soundfile as sf
D = sys.argv[1]; sys.path.insert(0, D); from lines import LINES  # noqa
M = os.path.join(D, 'media'); os.makedirs(os.path.join(M, 'voice'), exist_ok=True); sr = 24000
CUT = {'arg1': (29.5, 35.5)}
TEMPO = {'narr1': 1.04}
for lid, spk, f, *_ in LINES:
    y, s = sf.read(os.path.join(M, 'voice_raw', f + '.wav')); assert s == sr
    a, b = CUT.get(f, (0, len(y) / sr)); y = y[int(a * sr):int(b * sr)]
    env = np.convolve(np.abs(y), np.ones(240) / 240, 'same'); nz = np.where(env > .01)[0]; y = y[max(0, nz[0] - 600):min(len(y), nz[-1] + 2400)]
    p = os.path.join(M, 'voice', f + '.wav'); sf.write(p, y, sr)
    if f in TEMPO:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', f'atempo={TEMPO[f]}', '-ar', str(sr), p + '.t.wav'], check=True); os.replace(p + '.t.wav', p); y, _ = sf.read(p)
    print(lid, f, round(len(y) / sr, 2))
