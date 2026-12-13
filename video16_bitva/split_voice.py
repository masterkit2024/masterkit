"""media/voice_grp/<group>.wav -> media/voice/<file>.wav: режет групповые записи на реплики по распознаванию (faster-whisper)
и проверяет, что каждая реплика прочитана целиком. Usage: python3 split_voice.py <dir>"""
import sys, os, re, json, difflib, numpy as np, soundfile as sf, scipy.signal as ss
from faster_whisper import WhisperModel
D = sys.argv[1]; sys.path.insert(0, D); from lines import LINES, GROUPS  # noqa
BY = {l[0]: l for l in LINES}; M = os.path.join(D, 'media'); os.makedirs(os.path.join(M, 'voice'), exist_ok=True)
m = WhisperModel(os.environ.get('WM', 'medium'), compute_type='int8')
norm = lambda s: re.sub(r'[^а-яёa-z0-9]', '', s.lower().replace('ё', 'е'))
rep = {}
for g, ids, _ in GROUPS:
    y, sr = sf.read(os.path.join(M, 'voice_grp', g + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y16 = ss.resample_poly(y, 2, 3).astype(np.float32) if sr == 24000 else y.astype(np.float32)
    segs, _ = m.transcribe(y16, language='ru', word_timestamps=True)
    NUM = {'2031': 'двететысячитридцатьпервый', '50': 'пятьдесят', '%': 'процентов', '40': 'сорок', '10': 'десять', '4': 'четыре', '7': 'семь', '2': 'два'}
    def fixw(w):
        n = norm(w); out = n
        for k, v in NUM.items():
            if re.fullmatch(r'\d+', n) and n == k: out = v
        if '%' in w: out += 'процентов'
        out = {'дипсик': 'deepseek', 'дипсиг': 'deepseek', 'джемини': 'gemini', 'гемини': 'gemini', 'джеминай': 'gemini', 'клод': 'claude'}.get(out, out)
        return out
    aw = [(w.start, w.end, fixw(w.word)) for s in segs for w in s.words if fixw(w.word)]
    A = ''.join(norm(x[2]) for x in aw); owner = [i for i, x in enumerate(aw) for _ in norm(x[2])]
    S = ''; sl = []
    for i in ids: n = norm(BY[i][3]); sl.append((i, len(S), len(S) + len(n))); S += n
    mm = difflib.SequenceMatcher(None, S, A, autojunk=False); cmap = {}
    for bl in mm.get_matching_blocks():
        for k in range(bl.size): cmap[bl.a + k] = bl.b + k
    spans = []
    for i, a, b in sl:
        hit = [cmap[c] for c in range(a, b) if c in cmap]
        cov = len(hit) / max(1, b - a)
        if not hit: spans.append((i, None, None, 0, '')); continue
        w0, w1 = owner[min(hit)], owner[max(hit)]
        spans.append((i, aw[w0][0], aw[w1][1], cov, ' '.join(x[2] for x in aw[w0:w1 + 1])))
    env = np.sqrt(np.convolve(y ** 2, np.ones(240) / 240, 'same'))
    for k, (i, t0, t1, cov, heard) in enumerate(spans):
        rep[i] = (round(cov, 2), heard.strip())
        if t0 is None: print('MISSING', i); continue
        lo = (spans[k - 1][2] + t0) / 2 if k and spans[k - 1][2] else max(0, t0 - .4)
        hi = (t1 + spans[k + 1][1]) / 2 if k + 1 < len(spans) and spans[k + 1][1] else min(len(y) / sr, t1 + .6)
        a, b = int(max(lo, t0 - .3) * sr), int(min(hi, t1 + .45) * sr)
        seg = y[a:b]; e = env[a:b]; nz = np.where(e > .008)[0]
        if len(nz): seg = seg[max(0, nz[0] - 600):min(len(seg), nz[-1] + 1800)]
        fade = int(.01 * sr); seg = seg.copy(); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        sf.write(os.path.join(M, 'voice', BY[i][2] + '.wav'), seg, sr)
        print(f'{i:4s} {cov:4.2f} {len(seg) / sr:5.2f}s | {heard.strip()}')
json.dump(rep, open(os.path.join(M, 'split_report.json'), 'w'), ensure_ascii=False, indent=1)
