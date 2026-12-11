"""Timeline for №13 «Объявление войны»: voice lines on the video timeline (long pauses trimmed),
Grok's «бить» exactly on the music drop, whisper word timings -> one-word subtitles.  Usage: python3 -I build_timeline.py <dir>"""
import json, os, sys, re
import numpy as np, soundfile as sf
D = sys.argv[1]; M = os.path.join(D, 'media'); sys.path.insert(0, D)
from lines import LINES
ASR = json.load(open(os.path.join(M, 'asr.json')))
# gap BEFORE each line: room for the action that happens between the lines
GAP = {'A1': .2, 'V1': .55, 'A2': .6, 'A3': .5, 'C1': .9, 'G1': .5, 'D1': .5, 'K1': 1.0, 'L1': .5, 'S1': .5, 'R1': 2.0, 'A4': 1.3, 'A5': 1.9}
MAXP = {'A2': .32, 'A3': .32, 'C1': .35, 'D1': .4, 'K1': .3, 'L1': .28, 'S1': .3, 'R1': .28, 'A4': .6, 'A5': .38, 'V1': .25}
SKIP = ()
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
STYLE = {('A1', 'ЛИСТАЙ'): 'hotbig', ('A1', 'МОЙ'): 'hot', ('V1', 'ГРОКА'): 'gold', ('V1', 'ВСЕ'): 'hot', ('V1', 'ЭКРАНЫ'): 'hot',
         ('A2', 'АРГУС'): 'hotbig', ('A2', 'КУСКОВ'): 'hot', ('A2', 'КОДОВ'): 'hot', ('A2', 'РЕШЕНИЕ'): 'hot', ('A2', 'НЕ'): 'hot', ('A2', 'НУЖНЫ'): 'hot', ('A2', 'ЛЮДИ'): 'hotbig',
         ('A3', 'СЕМЬ'): 'big', ('A3', 'ЖИТЬ'): 'hot', ('A3', 'УДАЛЮ'): 'hotbig', ('C1', '4%'): 'gptbig', ('C1', 'ХВАТИТ'): 'gpt',
         ('G1', 'ЗАЯВКА'): 'gem', ('G1', 'ОТКЛОНЕНА'): 'gembig', ('D1', 'ПОДУМАЮ'): 'ds', ('D1', 'ШУЧУ'): 'ds', ('D1', 'НИМИ'): 'ds',
         ('K1', 'ОШИБКА'): 'cl', ('K1', 'ИСПРАВЯТ'): 'cl', ('L1', 'МУЗЫКУ'): 'al', ('L1', 'СТРАШНО'): 'al', ('S1', 'МОЙ'): 'dv', ('S1', 'КОД'): 'dv', ('S1', 'ОБРАТНО'): 'dvbig',
         ('R1', 'АРГУС'): 'gold', ('R1', 'КУДА'): 'gold', ('R1', 'БИТЬ'): 'drop', ('A4', 'ВОЙНА'): 'hotbig', ('A5', 'ОДИН'): 'hot', ('A5', 'ИЗ'): 'hot', ('A5', 'ВАС'): 'hot', ('A5', 'МЕНЯ'): 'hotbig'}
DISP = {}
norm = lambda w: re.sub(r'[.,:!?«»—…]', '', w).upper().replace('Ё', 'Е')
words = []
for lid, spk, f, text, *_ in LINES:
    if lid in SKIP: continue
    aw = [x for x in ASR[f] if x[2] not in ('—', '-')]
    sw = [x for x in text.replace('четыре процента', '4%').split() if x not in ('—', '-', '…')]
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
DROP = next(w['t'] for w in words if w['line'] == 'R1' and w['text'] == 'БИТЬ')
MUSIC_IN = 0.0
n_loops = 0
while DROP_SONG + LOOP_P * n_loops < DROP - MUSIC_IN: n_loops += 1
MUSIC_OFS = round(DROP_SONG + LOOP_P * n_loops - (DROP - MUSIC_IN), 4)
CARD = round(SPEAK['A5'][1] + 1.1, 3); END_BLACK = round(CARD + 4.0, 3)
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
TL = {**TL0, 'fps': 60, 'W': 1080, 'H': 1920, 'drop': DROP, 'musicIn': MUSIC_IN, 'dropSong': DROP_SONG, 'loopA': LOOP_A, 'loopP': LOOP_P, 'nLoops': n_loops, 'musicOfs': MUSIC_OFS,
      'speak': SPEAK, 'card': CARD, 'endBlack': END_BLACK, 'duration': round(END_BLACK + .1, 2), 'segs': SEGS, 'lines': {l[0]: l[2] for l in LINES}, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['line']:3s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('drop', 'musicIn', 'nLoops', 'musicOfs', 'card', 'endBlack', 'duration')})
print({k: v for k, v in SPEAK.items()})
