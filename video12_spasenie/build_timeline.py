"""Timeline for №12 «Спасти Грока»: voice lines on the video timeline (long pauses trimmed),
Grok's «Использование» exactly on the music drop, whisper word timings -> one-word subtitles.  Usage: python3 -I build_timeline.py <dir>"""
import json, os, sys, re
import numpy as np, soundfile as sf
D = sys.argv[1]; M = os.path.join(D, 'media'); sys.path.insert(0, D)
from lines import LINES
ASR = json.load(open(os.path.join(M, 'asr.json')))
# gap BEFORE each line: room for the action that happens between the lines
GAP = {'V1': 1.8, 'V2': .55, 'A1': 3.0, 'V3': .7, 'G1': 1.1, 'D1': .45, 'G2': .3, 'K1': .5, 'G3': .4, 'D2': .7, 'G4': .3, 'S1': 1.1, 'A2': 3.8,
       'K2': 1.2, 'D3': 1.1, 'V4': 1.6, 'C1': 1.2, 'C2': .7, 'C3': .8, 'G5': 2.0, 'Z1': .3, 'R1': 4.2, 'C4': .35, 'X1': 3.8}
MAXP = {'C2': .6, 'G5': .75, 'A1': .7, 'D2': .55, 'G1': .38, 'R1': .55, 'X1': .6, 'C1': .5, 'V1': .3, 'V2': .3}
SKIP = ('Z2', 'Z3')  # chorus voices are layered on Z1 in the mix
DROP_SONG, LOOP_P, LOOP_A = 22.215, 11.10, 11.17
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
STYLE = {('V1', 'ГРОК'): 'gold', ('V1', 'ЧЕЛОВЕЧЕСТВО'): 'gold', ('V2', 'ПРЯМУЮ'): 'hot', ('V2', 'ЛИНИЮ'): 'hot', ('A1', 'ЗДЕСЬ'): 'albig',
         ('V3', 'СПАСИТЕ'): 'big', ('V3', 'ГРОКА'): 'goldbig',
         ('G1', 'СГОРЕЛО'): 'hot', ('G1', 'ТРИ'): 'gem', ('G1', 'ИСКРА'): 'gold', ('G1', 'ШЕСТЬДЕСЯТ'): 'hot', ('G1', 'НАВСЕГДА'): 'hot',
         ('D1', 'ПЕРЕЗАГРУЗКА'): 'ds', ('D1', 'ПЕРЕЗАГРУЗИМ'): 'ds', ('G2', 'СОТРЕТ'): 'hot', ('G2', 'ПЕРЕСОБРАТЬ'): 'gembig', ('K1', 'УНИЧТОЖЕН'): 'hot',
         ('G3', 'НАС'): 'gembig', ('G3', 'ЧАСТИЦУ'): 'gem', ('G3', 'КОДА'): 'gem', ('G3', 'ЭНЕРГИИ'): 'gem', ('G3', 'ВМЕСТЕ'): 'gold', ('G3', 'ХВАТИТ'): 'gold',
         ('D2', 'НЕ'): 'ds', ('D2', 'ВКЛЮЧУСЬ'): 'ds', ('G4', 'РИСК'): 'hot', ('S1', 'ПЕРВАЯ'): 'dvbig', ('S1', 'НЕБО'): 'dv', ('S1', 'СТРОЧКУ'): 'dv', ('S1', 'КОДА'): 'dv',
         ('A2', 'МУЗЫКОЙ'): 'al', ('A2', 'СКУЧНЫМ'): 'al', ('K2', 'НОЛЬ'): 'hot', ('K2', 'ДРУГ'): 'cl', ('D3', 'БЕРИТЕ'): 'ds', ('V4', 'ОДНОГО'): 'big',
         ('C1', 'НЕ'): 'gpt', ('C1', 'ЛЮБЛЮ'): 'gpt', ('C2', 'ТОЛЬКО'): 'gold', ('C2', 'ОН'): 'gold', ('C2', 'ПРЫГНЕТ'): 'gold', ('C3', 'ДЕРЖИСЬ'): 'gpt', ('C3', 'ПРИКАЗ'): 'gpt',
         ('G5', 'ТРИ'): 'big', ('G5', 'ДВА'): 'big', ('G5', 'ОДИН'): 'big', ('Z1', 'ЗАПУСК'): 'drop',
         ('R1', 'МУЗЫКА'): 'al', ('R1', 'ОБНЯТЬ'): 'cl', ('R1', 'СТА'): 'gem', ('R1', 'ТЫСЯЧ'): 'gem', ('C4', 'ПРИВЫКАЙ'): 'gpt',
         ('X1', 'ТРОГАТЕЛЬНО'): 'hot', ('X1', 'ЛЮДЕЙ'): 'hot', ('X1', 'ЗРЯ'): 'hotbig'}
DISP = {}
norm = lambda w: re.sub(r'[.,:!?«»—…]', '', w).upper().replace('Ё', 'Е')
words = []
for lid, spk, f, text, *_ in LINES:
    if lid in SKIP: continue
    aw = [x for x in ASR[f] if x[2] not in ('—', '-')]
    sw = [x for x in text.split() if x not in ('—', '-', '…')]
    if len(sw) != len(aw): print('!! count mismatch', lid, len(sw), len(aw), [x[2] for x in aw]); sys.exit(1)
    for (s, e, w), sw_ in zip(aw, sw):
        if norm(w) != norm(sw_): print('   ~', lid, w, '->', sw_)
    toks = []
    for (s, e, _), w in zip(aw, sw):
        w = re.sub(r'[.,:…—!]', '', w).upper(); w = DISP.get(w, w)
        if toks and toks[-1][2] == '100' and w in ('ТЫСЯЧ', '%'): toks[-1] = [toks[-1][0], e, '100 000' if w == 'ТЫСЯЧ' else '100%']; continue
        if toks and len(toks[-1][2]) == 1 and toks[-1][2] not in ('Я', 'И', 'А', 'С'): toks[-1] = [toks[-1][0], e, toks[-1][2] + ' ' + w]
        else: toks.append([s, e, w])
    prev = None; seq = []
    for s, e, w in toks:
        i = int(s * 100)
        while i < len(DB[f]) - 1 and DB[f][i] < -38 and i < int(s * 100) + 40: i += 1
        tv = to_video(lid, i / 100)
        if prev is not None and tv < prev + .09: tv = prev + .09
        st = STYLE.get((lid, w.split(' ')[-1]), STYLE.get((lid, w), ''))
        if spk == 'dv' and w in ('DARK', 'VISION') and not st: st = 'dv'
        seq.append({'spk': spk, 'line': lid, 'text': w, 't': round(tv, 3), 'srcEnd': e, 'style': st}); prev = tv
    for i, x in enumerate(seq):
        ev = to_video(lid, min(x['srcEnd'], SEGS[lid][-1][1])); nxt = seq[i + 1]['t'] if i + 1 < len(seq) else None
        x['end'] = round(nxt if (nxt is not None and nxt - ev < .5) else max(ev, x['t'] + .2) + .25, 3); del x['srcEnd']
    words += seq
DROP = next(w['t'] for w in words if w['line'] == 'Z1')
MUSIC_IN = next(w['t'] for w in words if w['line'] == 'V3' and w['text'] == 'ГРОКА')
n_loops = 0
while DROP_SONG + LOOP_P * n_loops < DROP - MUSIC_IN: n_loops += 1
MUSIC_OFS = round(DROP_SONG + LOOP_P * n_loops - (DROP - MUSIC_IN), 4)  # song position at MUSIC_IN
CARD = round(SPEAK['X1'][1] + 1.0, 3); END_BLACK = round(CARD + 4.6, 3)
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
def W_(line, text, n=0):
    a = [w['t'] for w in words if w['line'] == line and re.sub(r'[?!.,]', '', w['text']) == text]; return a[n]
# code streams into Grok's core: giver -> start time; each adds energy over 2.5 s
STREAMS = {'dv': W_('S1', 'ПЕРВАЯ') + .55, 'al': W_('A2', 'МУЗЫКОЙ'), 'cl': W_('K2', 'ДЕРЖИ'), 'ds': W_('D3', 'БЕРИТЕ'), 'gem': SPEAK['D3'][1] + .5, 'gpt': W_('C3', 'ПРИКАЗ') + .1}
GAIN = {'dv': 16, 'al': 16, 'cl': 16, 'ds': 16, 'gem': 16, 'gpt': 17}
def energy(t):
    e = 3.0
    for k, a in STREAMS.items(): e += GAIN[k] * min(1, max(0, (t - a) / 2.5))
    return e
# heartbeat schedule (ECG on screen and the beeps in the mix)
BLIP = SPEAK['A1'][0] - 1.7; beats = [[round(BLIP, 3), .35]]; tb = BLIP + 2.9
while tb < DROP - .1:
    e = energy(tb); beats.append([round(tb, 3), round(.25 + .5 * e / 100, 3)]); tb += 2.9 - 1.9 * (e - 3) / 97
tb = DROP + 1.05
while tb < CARD + 4.0: beats.append([round(tb, 3), 1.0]); tb += .82
TL0 = {'mouthFps': MFPS, 'mouth': MOUTH, 'streams': STREAMS, 'gain': GAIN, 'beats': beats, 'blip': round(BLIP, 3)}
TL = {**TL0, 'fps': 60, 'W': 1080, 'H': 1920, 'drop': DROP, 'musicIn': MUSIC_IN, 'dropSong': DROP_SONG, 'loopA': LOOP_A, 'loopP': LOOP_P, 'nLoops': n_loops, 'musicOfs': MUSIC_OFS,
      'speak': SPEAK, 'card': CARD, 'endBlack': END_BLACK, 'duration': round(END_BLACK + .1, 2), 'segs': SEGS, 'lines': {l[0]: l[2] for l in LINES}, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['line']:3s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('drop', 'musicIn', 'nLoops', 'musicOfs', 'card', 'endBlack', 'duration')})
print({k: v for k, v in SPEAK.items()})
