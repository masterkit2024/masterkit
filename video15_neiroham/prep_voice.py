"""Нейрохам: вырезает реплики из озвучки автора (без номеров), сжимает длинные паузы, ускоряет (+чуть выше тон).
Голоса серии: подрезка тишины и темп. -> media/voice/<id>.wav (48 кГц, моно)"""
import subprocess, os, numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(D, 'media'); SR = 48000
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def squeeze(y, maxgap=.28, thr=.012):
    """long pauses -> maxgap"""
    w = int(.02 * SR); e = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same')); quiet = e < thr
    out, i, n = [], 0, len(y)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            g = j - i; keep = min(g, int(maxgap * SR)); out.append(y[i:i + keep // 2]); out.append(y[j - keep // 2:j]); i = j
        else:
            j = i
            while j < n and not quiet[j]: j += 1
            out.append(y[i:j]); i = j
    return np.concatenate(out)
def speed(y, tempo, pitch=1.0):
    sf.write('/tmp/_in.wav', y, SR)
    f = f'asetrate={int(SR * pitch)},aresample={SR},atempo={tempo / pitch:.4f}' if pitch != 1 else f'atempo={tempo}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_in.wav', '-af', f, '-ar', str(SR), '/tmp/_out.wav'], check=True)
    return sf.read('/tmp/_out.wav')[0]
def fade(y, a=.01, b=.04): y = y.copy(); y[:int(a * SR)] *= np.linspace(0, 1, int(a * SR)); y[-int(b * SR):] *= np.linspace(1, 0, int(b * SR)); return y
NH = {'nh1': [('a', .80, 5.70)], 'nh2': [('a', 7.62, 16.90)], 'nh3': [('a', 18.66, 27.62), ('a', 28.10, 31.30)], 'nh4': [('b', 1.34, 5.98)],
      'nh5': [('b', 7.16, 17.22)], 'nh6': [('b', 18.56, 24.12)], 'nh7': [('c', .86, 14.90)], 'nh8': [('c', 16.98, 19.26)], 'nh9': [('c', 21.58, 37.72)],
      'nh10': [('d', 1.16, 11.02)]}
SRC = {k: load(os.path.join(M, 'nh_src', k + '.mp3')) for k in 'abcd'}
os.makedirs(os.path.join(M, 'voice'), exist_ok=True)
for name, parts in NH.items():
    y = np.concatenate([fade(SRC[s][int(a * SR):int(b * SR)]) for s, a, b in parts])
    y = speed(squeeze(y, .22), 1.32, 1.035); y = fade(y)
    sf.write(os.path.join(M, 'voice', name + '.wav'), y.astype(np.float32), SR); print(name, round(len(y) / SR, 2))
TEMPO = {'narr1': 1.32, 'gpt1': 1.05, 'narr2': 1.1, 'gpt2': 1.12, 'gr1': 1.08, 'gr2': 1.05, 'fr1': 1.1}
for f, t in TEMPO.items():
    y = load(os.path.join(M, 'voice_raw', f + '.wav')); nz = np.where(np.abs(y) > .01)[0]; y = y[max(0, nz[0] - 1200):nz[-1] + 2400]
    y = fade(speed(squeeze(y, .35), t)); sf.write(os.path.join(M, 'voice', f + '.wav'), y.astype(np.float32), SR); print(f, round(len(y) / SR, 2))
