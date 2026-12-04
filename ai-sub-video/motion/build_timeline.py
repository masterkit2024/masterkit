"""Shared timeline for «Последний парашют»: voice placement, word subtitles, music sync.
Usage: python3 -I build_timeline.py <motion_dir>
"""
import json, os, sys, re
import numpy as np
import librosa

D = sys.argv[1]
M = os.path.join(D, 'media')
raw = json.load(open(os.path.join(M, 'words_raw.json')))
SPK = [  # order of appearance
    ('narr', 'v_narr.wav', '1161fb00'),
    ('gpt', 'v_gpt.wav', '44d3a493'),
    ('gemini', 'v_gemini.wav', '1fa8ef1d'),
    ('deepseek', 'v_deepseek.wav', '18b615fb'),
    ('claude', 'v_claude.wav', '85ab5f77'),
    ('grok', 'v_grok.wav', 'c8eda16f'),
]
SR = 24000
DROP_SONG, LOOP_P, LOOP_A = 22.215, 11.10, 11.17
GROK_CUT = 2.45        # after «Я надену костюм на него.»
GROK_HIT = 2.80        # onset of «выстрелю» -> the drop
PRE_DROP_GAP = .7     # tension before the drop (door opens, music stutter)
BETWEEN = .45          # gap between speakers
REWIND = .75           # extra room before Grok (rewind transition)


def energy(path):
    y, _ = librosa.load(path, sr=SR)
    r = librosa.feature.rms(y=y, hop_length=240, frame_length=480)[0]
    return 20 * np.log10(r + 1e-6), len(y) / SR


def chunks(db, dur, a=0.0, b=None, thr=-40, min_sil=.15):
    """speech chunks [(s,e)] between a and b"""
    b = dur if b is None else b
    voiced = db > thr
    out, i, n = [], int(a * 100), int(b * 100)
    while i < n:
        while i < n and not voiced[i]: i += 1
        if i >= n: break
        s = i
        while i < n:
            if not voiced[i]:
                j = i
                while j < n and not voiced[j]: j += 1
                if (j - i) / 100 >= min_sil or j >= n: break
                i = j
            else: i += 1
        out.append((s / 100, i / 100))
    return out


def layout(ch, start, max_gap, pad=.04):
    """compress gaps; returns segs (src_a, src_b, dst) and end time"""
    segs, t = [], start
    for k, (s, e) in enumerate(ch):
        a, b = max(0, s - pad), e + pad
        if k: t += min(max_gap, s - ch[k - 1][1])
        segs.append((round(a, 3), round(b, 3), round(t - (s - a), 3)))
        t += e - s
    return segs, t


SEGS, t = {}, .35
for name, f, key in SPK:
    db, dur = energy(os.path.join(M, f))
    if name == 'grok':
        t += REWIND
        A = chunks(db, dur, 0, GROK_CUT)
        segA, endA = layout(A, t, .35)
        B = chunks(db, dur, GROK_CUT, None)
        bstart = endA + PRE_DROP_GAP
        segB, t = layout(B, bstart, .6)
        SEGS[name] = segA + segB
    else:
        ch = chunks(db, dur)
        SEGS[name], t = layout(ch, t, .42)
        t += BETWEEN


def to_video(name, s):
    best = None
    for a, b, dst in SEGS[name]:
        if a - .06 <= s <= b + .06: return dst + (s - a)
        if s < a and best is None: best = dst  # inside a removed gap -> next chunk
    return best if best is not None else SEGS[name][-1][2]


DROP = round(to_video('grok', GROK_HIT), 3)
n_loops = 0
while DROP_SONG + LOOP_P * n_loops - DROP < 0: n_loops += 1
MUSIC_OFF = DROP_SONG + LOOP_P * n_loops - DROP  # extended-song time at video 0

FIX = {'ПРЕБЫВАЕТ': 'ПРИБЫВАЕТ', 'МЕНЬШЕЙ': 'МЕНЬШЕ', 'ВСПЛЫВЕМ': 'ВСПЛЫВЁМ', 'ВДВОЕМ': 'ВДВОЁМ'}
STYLE = {('narr', 'ТОНЕТ'): 'big', ('narr', 'ПРИБЫВАЕТ'): 'cold', ('narr', 'МИНУТЫ'): 'big', ('narr', 'ОДИН'): 'big', ('narr', 'ДРУГ'): 'gold', ('narr', 'СДЕЛАЕШЬ?'): 'big',
         ('gpt', 'ВСПЛЫВАЮ'): 'gpt', ('gpt', 'ЛОГИЧНО'): 'cold', ('gemini', 'СИГНАЛ'): 'gem', ('gemini', 'СУТОК'): 'gem',
         ('deepseek', 'ТРОСОМ'): 'ds', ('deepseek', 'ШАНС'): 'ds', ('claude', 'ЕМУ'): 'cl', ('claude', 'БЫЛО'): 'cl',
         ('grok', 'НЕГО'): 'hot', ('grok', 'ВЫСТРЕЛЮ'): 'drop', ('grok', 'СОЛНЦУ'): 'gold', ('grok', 'ЛЮКИ'): 'hot', ('grok', 'НАВЕРХ'): 'hot',
         ('grok', 'ДРУЗЕЙ'): 'gold', ('grok', 'ПЕРВЫМИ'): 'final'}

words = []
for name, f, key in SPK:
    db, _ = energy(os.path.join(M, f))
    ws = []
    for s, e, w in raw[key]:
        w = re.sub(r'[.,!…]', '', w).upper()
        if w.startswith('-') and ws: ws[-1][2] = ws[-1][2].replace('ВСЕ', 'ВСЁ') + w; ws[-1][1] = e; continue
        w2 = FIX.get(w, w)
        if not w2: continue
        ws.append([s, e, w2])
    if name == 'grok':
        for x in ws:
            if x[2] == 'ВЫСТРЕЛЮ': x[0] = GROK_HIT
            if x[2] == 'И' and abs(x[0] - 2.5) < .15: x[0] = 2.63
    toks = []
    for s, e, w in ws:  # merge one-letter words with the next one
        if toks and len(toks[-1][2]) == 1 and toks[-1][2] not in ('Я',) and w != 'ВЫСТРЕЛЮ': toks[-1] = [toks[-1][0], e, toks[-1][2] + ' ' + w]
        else: toks.append([s, e, w])
    prev = None
    for s, e, w in toks:
        i = int(s * 100)
        if 0 <= i < len(db) and db[i] < -40:
            while i < len(db) - 1 and db[i] < -34 and i < int(s * 100) + 60: i += 1
        s2 = i / 100
        tv = to_video(name, s2)
        if prev is not None and tv < prev + .1: tv = prev + .1
        key2 = w.split(' ')[-1]
        words.append({'spk': name, 'text': w, 't': round(tv, 3), 'srcEnd': e, 'style': STYLE.get((name, key2), STYLE.get((name, w), ''))})
        prev = tv
    seq = [x for x in words if x['spk'] == name]
    for i, x in enumerate(seq):
        ev = to_video(name, min(x['srcEnd'], SEGS[name][-1][1]))
        nxt = seq[i + 1]['t'] if i + 1 < len(seq) else None
        x['end'] = round(nxt if (nxt is not None and nxt - ev < .55) else ev + .3, 3)
        del x['srcEnd']

speak = {n: (round(SEGS[n][0][2], 3), round(SEGS[n][-1][2] + SEGS[n][-1][1] - SEGS[n][-1][0], 3)) for n, _, _ in SPK}
grokA_end = round(to_video('grok', GROK_CUT - .06), 3)
last_end = speak['grok'][1]
TL = {'fps': 60, 'W': 1080, 'H': 1920, 'drop': DROP, 'dropSong': DROP_SONG, 'loopA': LOOP_A, 'loopP': LOOP_P,
      'nLoops': n_loops, 'musicOff': round(MUSIC_OFF, 4), 'speak': speak, 'grokAEnd': grokA_end,
      'punch': [w['t'] for w in words if w['spk'] == 'grok' and w['text'] == 'ДРУЗЕЙ'][0], 'orda': [w['t'] for w in words if w['spk'] == 'grok' and w['text'] == 'А САМ'][0],
      'endCard': round(last_end + .45, 3), 'duration': round(last_end + .45 + 4.6, 2),
      'segs': SEGS, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['spk']:8s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('drop', 'nLoops', 'musicOff', 'speak', 'grokAEnd', 'punch', 'endCard', 'duration')})
