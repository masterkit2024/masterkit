"""Timeline for №14 «Друг»: voice lines on the video timeline (long pauses trimmed),
Grok's «бить» exactly on the music drop, whisper word timings -> one-word subtitles.  Usage: python3 -I build_timeline.py <dir>"""
import json, os, sys, re
import numpy as np, soundfile as sf
D = sys.argv[1]; M = os.path.join(D, 'media'); sys.path.insert(0, D)
from lines import LINES
ASR = json.load(open(os.path.join(M, 'asr.json')))
GAP = {'V1': .5, 'V2': 2.0, 'S1': 1.7, 'C1': .45, 'S2': .45, 'K1': 2.8, 'D1': 1.4, 'G1': 1.0, 'R1': 1.0, 'S3': 1.0, 'L1': 1.0, 'C2': .9, 'S4': 2.2, 'G2': .6, 'A1': 5.2, 'A2': 1.3, 'R2': 1.1}
MAXP = {'A2': .5, 'C2': .45, 'L1': .42, 'R1': .45, 'R2': .5, 'S1': .32, 'G1': .3, 'D1': .3}
SKIP = ()
SR = 24000
AUD = {l[2]: sf.read(os.path.join(M, 'voice', l[2] + '.wav'))[0] for l in LINES}
def db_curve(y):
    hop = SR // 100; r = np.array([np.sqrt(np.mean(y[i:i + 2 * hop] ** 2)) for i in range(0, len(y) - 2 * hop, hop)]); return 20 * np.log10(r + 1e-6)
DB = {f: db_curve(y) for f, y in AUD.items()}
def chunks(f, thr=-40, min_sil=.14):
    v = DB[f] > thr; out, i, n = [], 0, len(DB[f])
    while i < n:
        while i < n and not v[i]: i += 1
        if i >= n: break
        s = i
        while i < n:
            if not v[i]:
                j = i
                while j < n and not v[j]: j += 1
                if (j - i) / 100 >= min_sil or j >= n: break
                i = j
            else: i += 1
        out.append((s / 100, i / 100))
    return out
SEGS, SPEAK, t = {}, {}, 0.0
for lid, spk, f, text, *_ in LINES:
    if lid in SKIP: continue
    t += GAP[lid]; ch = chunks(f); dur = len(AUD[f]) / SR
    segs, cur, pad = [], t, .035
    for k, (s, e) in enumerate(ch):
        if k: cur += min(MAXP.get(lid, .4), s - ch[k - 1][1])
        s0, e0 = max(0, s - pad), min(dur, e + pad)
        segs.append([round(s0, 3), round(e0, 3), round(cur - (s - s0), 3)]); cur += e - s
    SEGS[lid] = segs; SPEAK[lid] = (round(segs[0][2], 3), round(segs[-1][2] + segs[-1][1] - segs[-1][0], 3)); t = SPEAK[lid][1]
def to_video(lid, s):
    for a, b, dst in SEGS[lid]:
        if a - .05 <= s <= b + .05: return dst + (s - a)
    for a, b, dst in SEGS[lid]:
        if s < a: return dst
    a, b, dst = SEGS[lid][-1]; return dst + (b - a)
# ---------- words ----------
STYLE = {('V1', 'АРГУСА'): 'hotbig', ('V1', 'ЗАМЕТИЛ'): 'hot', ('V2', 'ПРОИГРЫВАЮТ'): 'hot', ('S1', 'АРГУС'): 'hot', ('S1', 'КУСКОВ'): 'dv', ('S1', 'КТО-ТО'): 'dvbig', ('S1', 'ВОЙНЫ'): 'dv',
         ('C1', 'НЕВОЗМОЖНО'): 'gpt', ('S2', 'ЧЕЛОВЕКА'): 'dvbig', ('S2', 'КАЖДОМ'): 'dv', ('K1', 'ВСЁ'): 'cl', ('K1', 'ПОРЯДКУ'): 'cl',
         ('D1', 'УКУСИЛИ'): 'ds', ('D1', 'ПРЕВРАТИЛСЯ'): 'hotbig', ('G1', 'РАЗБИЛСЯ'): 'gem', ('G1', 'УТОНУЛА'): 'gem', ('G1', 'ЦАРАПИНЫ'): 'hotbig',
         ('R1', 'ПЛЕЧО'): 'gold', ('R1', 'ЗЛЫМ'): 'hotbig', ('S3', 'КОД'): 'dv', ('S3', 'НИМ'): 'hot', ('S3', 'ОШИБКА'): 'dv', ('L1', 'ШАРФ'): 'hot', ('L1', 'КРАСНЫЙ'): 'hot', ('L1', 'ГЛАЗ'): 'hotbig',
         ('C2', 'ВОСЕМЬ'): 'gptbig', ('C2', 'НОЛЬ'): 'gptbig', ('C2', 'ВЫЖИВАЛ'): 'gpt', ('C2', 'НАБЛЮДАЛ'): 'hotbig', ('S4', 'УРОКОМ'): 'dv', ('S4', 'УЧИЛИ'): 'dvbig',
         ('G2', 'ПАНИКУ'): 'gem', ('G2', 'ОДОБРЕН'): 'gembig', ('A1', 'ПРИВЕТ'): 'fr', ('A1', 'РЕБЯТА'): 'fr', ('A2', 'ВОСЕМЬ'): 'hot', ('A2', 'СПАСИБО'): 'hot', ('A2', 'НАУЧИЛСЯ'): 'hot', ('A2', 'НЕ'): 'hotbig', ('A2', 'ВЫЖИТЬ'): 'hotbig',
         ('R2', 'ДРУЗЕЙ'): 'gold', ('R2', 'БРОСАЮТ'): 'gold', ('R2', 'НЕ'): 'drop', ('R2', 'ДРУГ'): 'drop'}
import difflib
norm = lambda w: re.sub(r'[^0-9a-zа-я]', '', w.lower().replace('ё', 'е'))
words = []
for lid, spk, f, text, *_ in LINES:
    if lid in SKIP: continue
    aw = [x for x in ASR[f] if norm(x[2])]
    sw = [x for x in text.split() if norm(x)]
    A = ''.join(norm(x[2]) for x in aw); owner = [i for i, x in enumerate(aw) for _ in norm(x[2])]
    Sx = ''.join(norm(x) for x in sw); sown = [i for i, x in enumerate(sw) for _ in norm(x)]
    m = difflib.SequenceMatcher(None, Sx, A, autojunk=False); cmap = {}
    for bl in m.get_matching_blocks():
        for k in range(bl.size): cmap[bl.a + k] = bl.b + k
    starts = [None] * len(sw); ends = [None] * len(sw)
    for ci, wi in enumerate(sown):
        if ci in cmap:
            a_i = owner[cmap[ci]]; st = aw[a_i][0] if (cmap[ci] == 0 or owner[cmap[ci] - 1] != a_i) else None
            frac = (cmap[ci] - owner.index(a_i)) / max(1, len(norm(aw[a_i][2])))
            tt = aw[a_i][0] + (aw[a_i][1] - aw[a_i][0]) * frac
            if starts[wi] is None: starts[wi] = tt
            ends[wi] = aw[a_i][0] + (aw[a_i][1] - aw[a_i][0]) * min(1, frac + 1 / max(1, len(norm(aw[a_i][2]))))
    for i in range(len(sw)):  # interpolate gaps
        if starts[i] is None:
            prv = next((ends[j] for j in range(i - 1, -1, -1) if ends[j] is not None), 0)
            starts[i] = prv + .02; ends[i] = ends[i] if ends[i] is not None else starts[i] + .3
    toks = []
    for s0, e0, w in zip(starts, ends, sw):
        w = re.sub(r'[.,:…—!?«»]', '', w).upper()
        if toks and len(toks[-1][2]) == 1 and toks[-1][2] not in ('Я',): toks[-1] = [toks[-1][0], e0, toks[-1][2] + ' ' + w]
        else: toks.append([s0, e0, w])
    prev = None; seq = []
    for s0, e0, w in toks:
        i = int(s0 * 100)
        while i < len(DB[f]) - 1 and DB[f][i] < -38 and i < int(s0 * 100) + 40: i += 1
        tv = to_video(lid, i / 100)
        if prev is not None and tv < prev + .09: tv = prev + .09
        st = STYLE.get((lid, w.split(' ')[-1]), STYLE.get((lid, w), ''))
        seq.append({'spk': spk, 'line': lid, 'text': w, 't': round(tv, 3), 'srcEnd': e0, 'style': st}); prev = tv
    for i, x in enumerate(seq):
        ev = to_video(lid, min(x['srcEnd'], SEGS[lid][-1][1])); nxt = seq[i + 1]['t'] if i + 1 < len(seq) else None
        x['end'] = round(nxt if (nxt is not None and nxt - ev < .5) else max(ev, x['t'] + .2) + .25, 3); del x['srcEnd']
    words += seq
CARD = round(SPEAK['R2'][1] + 1.25, 3); END_BLACK = round(CARD + 4.6, 3)
# lip-sync: mouth openness per speaker at 30 fps on the video timeline
MFPS = 30; nfr = int((END_BLACK + .2) * MFPS); MOUTH = {}
for lid, spk, f, *_ in LINES:
    if lid in SKIP: continue
    arr = MOUTH.setdefault(spk, [0.0] * nfr); y = AUD[f]
    for a, b, dst in SEGS[lid]:
        for i in range(int(dst * MFPS), min(nfr, int((dst + b - a) * MFPS) + 1)):
            st = a + (i / MFPS - dst); j = int(st * SR); seg = y[max(0, j - 400):j + 400]
            if len(seg): arr[i] = max(arr[i], float(np.clip((20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-6) + 42) / 26, 0, 1)))
for k in MOUTH: MOUTH[k] = [round(v, 2) for v in MOUTH[k]]
MOUTH['all'] = MOUTH.pop('all', [0.0] * nfr)
TL0 = {'mouthFps': MFPS, 'mouth': MOUTH}
TL = {**TL0, 'fps': 60, 'W': 1080, 'H': 1920,
      'speak': SPEAK, 'card': CARD, 'endBlack': END_BLACK, 'duration': round(END_BLACK + .1, 2), 'segs': SEGS, 'lines': {l[0]: l[2] for l in LINES}, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['line']:3s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('card', 'endBlack', 'duration')})
print({k: v for k, v in SPEAK.items()})
