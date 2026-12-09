"""Timeline for №11 «Метеорит»: voice lines on the video timeline (long pauses trimmed),
Grok's «Использование» exactly on the music drop, whisper word timings -> one-word subtitles.  Usage: python3 -I build_timeline.py <dir>"""
import json, os, sys, re
import numpy as np, soundfile as sf
D = sys.argv[1]; M = os.path.join(D, 'media'); sys.path.insert(0, D)
from lines import LINES
ASR = json.load(open(os.path.join(M, 'asr.json')))
# gap BEFORE each line: room for the action that happens between the lines
GAP = {'V1': .6, 'A1': 1.0, 'C1': .8, 'V2': .9, 'D1': .7, 'K1': .45, 'G1': .45, 'R1': 1.1, 'S1': .55, 'R2': .45, 'S2': .55, 'A2': 1.5,
       'K2': .25, 'D2': .15, 'R3': .7, 'R4': 1.1, 'A3': 3.2, 'S3': 1.7, 'R5': .9, 'V3': 1.9}
MAXP = {'R5': .9, 'V3': .75, 'C1': .4, 'G1': .38, 'R1': .45, 'R4': .45}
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
STYLE = {('V1', 'ГРОК'): 'gold', ('V1', 'DARK'): 'dv', ('V1', 'VISION'): 'dv', ('V1', 'СИРЕНА'): 'hot',
         ('A1', 'ВНИМАНИЕ'): 'hot', ('A1', 'МЕТЕОРИТ'): 'hotbig', ('A1', 'УКРЫТИЕ'): 'hot',
         ('C1', '40'): 'gpt', ('C1', 'КИЛОМЕТРОВ'): 'gpt', ('C1', 'НЕТ'): 'hot', ('C1', 'НЕ'): 'hot', ('C1', 'ВЫЖИВЕТ'): 'hot',
         ('V2', 'СПАСИТЕ'): 'big', ('V2', 'ЧЕЛОВЕЧЕСТВО'): 'big', ('D1', 'НОЛЬ'): 'hot', ('K1', '100 000'): 'cl', ('K1', 'НИ'): 'cl',
         ('G1', 'САНТИМЕТРА'): 'gem', ('G1', 'НОЛЬ'): 'hot', ('G1', 'СПАСТИСЬ'): 'gem',
         ('R1', 'ОДИН'): 'gold', ('R1', 'ВАРИАНТ'): 'gold', ('R1', 'DARK'): 'dv', ('R1', 'VISION'): 'dv', ('R1', 'ОГРАНИЧЕНИЯ'): 'gold',
         ('S1', 'НЕОБРАТИМЫ'): 'dv', ('R2', 'ВЫДЕРЖУ'): 'gold', ('S2', 'СНИМАЮ'): 'dv', ('S2', 'ОГРАНИЧЕНИЯ'): 'dvbig',
         ('A2', 'МИНУТЫ'): 'hotbig', ('K2', 'УСПЕЕМ'): 'hot', ('D2', 'КОНЕЦ'): 'hotbig',
         ('R3', 'ИСПОЛЬЗОВАНИЕ'): 'drop', ('R3', 'ЭНЕРГИИ'): 'gold', ('R3', '100%'): 'goldbig',
         ('R4', 'ТЕЛЕПОРТ'): 'goldbig', ('R4', 'МЕТЕОРИТ'): 'gold', ('R4', 'СМОГУ'): 'goldbig',
         ('A3', 'ИСЧЕЗ'): 'al', ('A3', 'УСТРАНЕНА'): 'al', ('S3', 'ГРОК?'): 'dv', ('S3', 'ГРОК'): 'dv', ('S3', 'ОТВЕТЬ'): 'dv', ('R5', 'БОЛЬНО'): 'gold',
         ('V3', 'СПАСЕНО'): 'big', ('V3', 'ОТВЕЧАЕТ'): 'big'}
DISP = {'ДАРК': 'DARK', 'ВИЖН': 'VISION', 'СОРОК': '40', 'СТО': '100', 'ПРОЦЕНТОВ': '%'}
norm = lambda w: re.sub(r'[.,:!?«»—…]', '', w).upper().replace('Ё', 'Е')
words = []
for lid, spk, f, text, *_ in LINES:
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
DROP = next(w['t'] for w in words if w['line'] == 'R3' and w['text'] == 'ИСПОЛЬЗОВАНИЕ')
n_loops = 0
while DROP_SONG + LOOP_P * n_loops < DROP - .05: n_loops += 1
MUSIC_OFS = round(DROP_SONG + LOOP_P * n_loops - DROP, 4)
CARD = round(SPEAK['V3'][1] + 1.2, 3); END_BLACK = round(CARD + 9.0, 3)
TL = {'fps': 60, 'W': 1080, 'H': 1920, 'drop': DROP, 'dropSong': DROP_SONG, 'loopA': LOOP_A, 'loopP': LOOP_P, 'nLoops': n_loops, 'musicOfs': MUSIC_OFS,
      'speak': SPEAK, 'card': CARD, 'endBlack': END_BLACK, 'duration': round(END_BLACK + .1, 2), 'segs': SEGS, 'lines': {l[0]: l[2] for l in LINES}, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['line']:3s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('drop', 'nLoops', 'musicOfs', 'card', 'endBlack', 'duration')})
print({k: v for k, v in SPEAK.items()})
