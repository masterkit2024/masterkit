"""Timeline for «Сбой»: Gemini, DeepSeek, Claude, Grok (hero) -> GLITCH -> Grok (villain, silence)
-> ChatGPT (hero, music drop on «Я посажу») -> «Это ещё не конец» -> card.
Usage: python3 -I build_timeline.py <motion_dir>
"""
import json, os, sys, re
import numpy as np
import librosa

D = sys.argv[1]; M = os.path.join(D, 'media')
raw = json.load(open(os.path.join(M, 'words_raw.json')))
SR = 24000
SPK = [('narr', 'v_narr.wav', '71e964f7'), ('gemini', 'v_gemini.wav', '04ed7205'), ('deepseek', 'v_deepseek.wav', 'd7fcbc86'),
       ('claude', 'v_claude.wav', 'e719ade9'), ('grokA', 'v_grokA.wav', '4fc107d3'), ('grokEvil', 'v_grokEvil.wav', '334e5765'),
       ('gpt', 'v_gpt.wav', '145031b9'), ('grokEnd', 'v_grokEnd.wav', '39a0f0ee')]
GPT_CUT, GPT_HIT = 2.05, 2.71          # «Нет. Не сегодня.» | «Я посажу» = the music drop
DROP_SONG, LOOP_P, LOOP_A = 22.215, 11.10, 11.17
GLITCH = 1.25                           # length of the glitch break between hero-Grok and villain-Grok


def energy(path):
    y, _ = librosa.load(path, sr=SR); r = librosa.feature.rms(y=y, hop_length=240, frame_length=480)[0]
    return 20 * np.log10(r + 1e-6), len(y) / SR


def chunks(db, dur, a=0.0, b=None, thr=-40, min_sil=.15):
    b = dur if b is None else b; v = db > thr; out, i, n = [], int(a * 100), int(b * 100)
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


def layout(ch, start, max_gap, pad=.04):
    segs, t = [], start
    for k, (s, e) in enumerate(ch):
        a, b = max(0, s - pad), e + pad
        if k: t += min(max_gap, s - ch[k - 1][1])
        segs.append((round(a, 3), round(b, 3), round(t - (s - a), 3))); t += e - s
    return segs, t


SEGS, MARK, t = {}, {}, .35
for name, f, key in SPK:
    db, dur = energy(os.path.join(M, f))
    if name == 'grokEvil':
        t += GLITCH; MARK['glitch'] = round(t - GLITCH + .05, 3)
        SEGS[name], t = layout(chunks(db, dur), t, .75)
        t += .5
    elif name == 'gpt':
        A, endA = layout(chunks(db, dur, 0, GPT_CUT), t, .4)
        B, t = layout(chunks(db, dur, GPT_CUT, None), endA + .55, .5)
        SEGS[name] = A + B; t += .9
    elif name == 'grokEnd':
        SEGS[name], t = layout(chunks(db, dur), t, .4)
    else:
        SEGS[name], t = layout(chunks(db, dur), t, .42 if name != 'grokA' else .3)
        t += .45 if name != 'grokA' else 0


def to_video(name, s):
    for a, b, dst in SEGS[name]:
        if a - .06 <= s <= b + .06: return dst + (s - a)
    for a, b, dst in SEGS[name]:
        if s < a: return dst
    return SEGS[name][-1][2]


DROP = round(to_video('gpt', GPT_HIT), 3)
FIX = {'ЗАЛЕТИМ': 'ЗАЛЕЗЕМ', 'ВДВОНЕМ': 'ВДВОЁМ', 'КЕСТНО': 'ТЕСНО', 'КРЕСЛА': 'КРЕСЛО', 'УЛИЧУ': 'УЛЕЧУ', 'ЕЩЕ': 'ЕЩЁ', 'ВОЙДЕТ': 'ВОЙДЁТ', 'ЗЕМЛЮ': 'ЗЕМЛЮ', 'ВСЕ': 'ВСЁ'}
STYLE = {('narr', 'ПАДАЕТ'): 'big', ('narr', 'АТМОСФЕРУ'): 'hot', ('narr', 'МЕСТО'): 'big', ('narr', 'ДРУГ'): 'gold', ('narr', 'СДЕЛАЕШЬ?'): 'big',
         ('gemini', 'ОЧЕРЕДЬ'): 'gem', ('deepseek', 'ВДВОЁМ'): 'ds', ('deepseek', 'ДОЛЕТИМ!'): 'ds', ('claude', 'ДРУГУ'): 'cl', ('claude', 'ХВАТИТ'): 'cl',
         ('grokA', 'НИКОГДА'): 'gold', ('grokA', 'БРОШУ'): 'gold', ('grokEvil', 'ШУЧУ!'): 'evil', ('grokEvil', 'ДОРОЖЕ'): 'evil', ('grokEvil', 'ГОРОДА'): 'evil',
         ('grokEvil', 'ЛЮДИШКИ'): 'evil', ('grokEvil', 'НУЖНЫ'): 'evil', ('gpt', 'НЕТ'): 'big', ('gpt', 'ПОСАЖУ'): 'drop', ('gpt', 'ОКЕАН'): 'hot',
         ('gpt', 'ПОМОГАТЬ'): 'gold', ('gpt', 'ПОМОГУ'): 'final', ('grokEnd', 'КОНЕЦ'): 'evil'}
words = []
for name, f, key in SPK:
    db, _ = energy(os.path.join(M, f)); ws = []
    for s, e, w in raw[key]:
        w = re.sub(r'[.,…]', '', w).upper()
        if w.startswith('-') and ws: ws[-1][2] += w; ws[-1][1] = e; continue
        ws.append([s, e, FIX.get(w, w)])
    if name == 'gpt':
        for x in ws:
            if x[2] == 'Я' and abs(x[0] - 2.54) < .2: x[0] = GPT_HIT
    toks = []
    for s, e, w in ws:
        if toks and len(toks[-1][2]) == 1 and toks[-1][2] not in ('Я',): toks[-1] = [toks[-1][0], e, toks[-1][2] + ' ' + w]
        else: toks.append([s, e, w])
    if name == 'gpt':  # «Я ПОСАЖУ» as one punch on the drop
        for i, x in enumerate(toks):
            if x[2] == 'Я' and abs(x[0] - GPT_HIT) < .01 and i + 1 < len(toks): toks[i] = [x[0], toks[i + 1][1], 'Я ПОСАЖУ']; del toks[i + 1]; break
    prev = None
    for s, e, w in toks:
        i = int(s * 100)
        if 0 <= i < len(db) and db[i] < -40:
            while i < len(db) - 1 and db[i] < -34 and i < int(s * 100) + 60: i += 1
        tv = to_video(name, i / 100)
        if name == 'gpt' and w == 'Я ПОСАЖУ': tv = DROP
        if prev is not None and tv < prev + .1: tv = prev + .1
        k2 = w.split(' ')[-1]
        words.append({'spk': name, 'text': w, 't': round(tv, 3), 'srcEnd': e, 'style': STYLE.get((name, k2), STYLE.get((name, w), ''))}); prev = tv
    seq = [x for x in words if x['spk'] == name]
    for i, x in enumerate(seq):
        ev = to_video(name, min(x['srcEnd'], SEGS[name][-1][1])); nxt = seq[i + 1]['t'] if i + 1 < len(seq) else None
        x['end'] = round(nxt if (nxt is not None and nxt - ev < .55) else ev + .3, 3); del x['srcEnd']
for x in words:  # the hero-Grok sentence is cut by the glitch
    if x['spk'] == 'grokA': x['end'] = min(x['end'], MARK['glitch'])

speak = {n: (round(SEGS[n][0][2], 3), round(SEGS[n][-1][2] + SEGS[n][-1][1] - SEGS[n][-1][0], 3)) for n, _, _ in SPK}
end_card = round(speak['grokEnd'][1] + .7, 3)
# music: part 1 = intro (loops) from frame 0 until the glitch; part 2 = enters before the drop on «Я посажу»
n_loops = 0
while DROP_SONG + LOOP_P * n_loops < MARK['glitch'] + 1.0: n_loops += 1
TL = {'fps': 60, 'W': 1080, 'H': 1920, 'drop': DROP, 'dropSong': DROP_SONG, 'loopA': LOOP_A, 'loopP': LOOP_P, 'nLoops': n_loops,
      'glitch': MARK['glitch'], 'glitchEnd': round(MARK['glitch'] + GLITCH - .05, 3), 'speak': speak, 'gptStart': speak['gpt'][0],
      'endCard': end_card, 'duration': round(end_card + 4.6, 2), 'segs': SEGS, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['spk']:8s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('drop', 'glitch', 'glitchEnd', 'nLoops', 'speak', 'gptStart', 'endCard', 'duration')})
