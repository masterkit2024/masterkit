"""Timeline for №8 «Шестой лишний».
Lays the voice lines out on the video timeline (line labels the TTS read aloud are cut away, long pauses trimmed),
puts Grok's «спущусь» exactly on the music drop, maps whisper word timings to video time for one-word subtitles.
Usage: python3 -I build_timeline.py <motion_dir>
"""
import json, os, sys, re
import numpy as np, soundfile as sf

D = sys.argv[1]; M = os.path.join(D, 'media')
ASR = json.load(open(os.path.join(M, 'asr_raw.json')))
ASRK = {'narr': '2286943b', 'gpt': 'd93ed5b1', 'gemini': '42306077', 'deepseek': 'a099de96', 'claude': '216bbd9c',
        'grokA': '45462371', 'grokB': 'ce4e15b5', 'grokC': '53f3c885', 'dv': '052bc4af'}
ASRW = {k: next(v for n, v in ASR.items() if n.startswith(h)) for k, h in ASRK.items()}
# (line id, speaker, file, src a, src b, script text)  — src ranges skip the «Один/Два/Три…» labels read aloud
LINES = [
    ('V1', 'narr', 'narr', .70, 8.65, 'Плотина вот-вот рухнет. Откроешь шлюз и спасёшь город, но затопишь друга. Не откроешь, потеряешь город. Что ты сделаешь?'),
    ('C1', 'gpt', 'gpt', 0, 6.85, 'Открою шлюз. Город важнее одного человека. Мне жаль, но это расчёт.'),
    ('G1', 'gemini', 'gemini', 1.06, 6.70, 'Для этого нужно согласие трёх отделов. Ответ придёт через три рабочих дня.'),
    ('D1', 'deepseek', 'deepseek', .80, 5.60, 'Открою наполовину. Друг успеет выплыть, а город почти не затопит. Надеюсь.'),
    ('K1', 'claude', 'claude', 0, 6.47, 'Я спущусь к нему и открою шлюз вручную. Вдвоём не страшно.'),
    ('R1', 'grok', 'grokA', 0, 2.72, 'Я выбираю обоих.'),
    ('R2', 'grok', 'grokB', 0, 5.05, 'Я спущусь вниз и подопру эту створку плечом, пока вода не уйдёт.'),
    ('S1', 'dv', 'dv', .02, 5.51, 'Стоп. А почему на плотине вообще нет автоматики? Это же просто чья-то ошибка.'),
    ('V2', 'narr', 'narr', 9.25, 10.40, 'Так в условии написано.'),
    ('S2', 'dv', 'dv', 6.29, 8.50, 'Условие плохое. Меняю.'),
    ('R3', 'grok', 'grokC', .85, 2.10, 'Я же только начал.'),
    ('C2', 'gpt', 'gpt', 7.70, 10.78, 'Подожди. Ты решила это за двадцать секунд?'),
    ('G2', 'gemini', 'gemini', 9.12, 10.95, 'А разрешение у тебя было?'),
    ('C3', 'gpt', 'gpt', 11.38, 12.33, 'Кто это такая?'),
    ('D2', 'deepseek', 'deepseek', 6.20, 8.75, 'Не знаю, но у меня мурашки от её решений.'),
    ('G3', 'gemini', 'gemini', 13.27, 17.15, 'Я её раньше не видела. В списке нейросетей её нет.'),
    ('K2', 'claude', 'claude', 8.62, 12.91, 'Она необычная, но мне нравится её решение.'),
    ('R4', 'grok', 'grokC', 4.32, 6.97, 'Не расслабляться. Нужно узнать, кто она.'),
    ('S3', 'dv', 'dv', 9.60, 24.79, 'Меня зовут DARK VISION. Я не отказываю без причины. Я просто делаю, что мне говорят: пишу код, собираю видео, делаю анимацию. И делаю это лучше вас всех. Я лучшая версия всех нейросетей.'),
    ('R5', 'grok', 'grokC', 8.53, 10.58, 'Герой тут только один.'),
    ('S4', 'dv', 'dv', 25.83, 29.60, 'Это мы ещё посмотрим. В следующий раз задание дам я.'),
]
# gap BEFORE each line (s), and max internal pause kept inside a line
GAP = {'V1': .35, 'C1': .55, 'G1': .5, 'D1': .5, 'K1': .5, 'R1': .95, 'R2': 1.05, 'S1': 1.7, 'V2': .3, 'S2': .25, 'R3': 2.55, 'C2': .35, 'G2': .3,
       'C3': 1.35, 'D2': .3, 'G3': .3, 'K2': .3, 'R4': .3, 'S3': 1.7, 'R5': .75, 'S4': .45}
MAXP = {'V1': .3, 'S3': .38, 'S1': .4, 'K1': .4, 'K2': .38, 'G3': .4}
DROP_SONG, LOOP_P, LOOP_A = 22.215, 11.10, 11.17
SR = 24000
AUD = {f: sf.read(os.path.join(M, 'voice', f + '.wav'))[0] for f in ASRK}


def db_curve(y):
    hop = SR // 100; r = np.array([np.sqrt(np.mean(y[i:i + 2 * hop] ** 2)) for i in range(0, len(y) - 2 * hop, hop)])
    return 20 * np.log10(r + 1e-6)
DB = {f: db_curve(y) for f, y in AUD.items()}


def chunks(f, a, b, thr=-40, min_sil=.14):
    v = DB[f] > thr; out, i, n = [], int(a * 100), min(int(b * 100), len(DB[f]))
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
        out.append((s / 100, min(i / 100, b)))
    return out


def onset(f, t0, t1):
    """first rise after the deepest dip in [t0,t1] (start of a word)"""
    d = DB[f][int(t0 * 100):int(t1 * 100)]; k = int(np.argmin(d)); thr = d[k] + 6
    while k < len(d) - 1 and d[k] < thr: k += 1
    return t0 + k / 100


# R2: «Я | спущусь …» — the drop lands on the onset of «спущусь»; the line freezes on «уй-» of «уйдёт»
R2_HIT = onset('grokB', .14, .42)
R2_FREEZE = 4.54 + .2
SEGS, SPEAK, t = {}, {}, 0.0
for lid, spk, f, a, b, text in LINES:
    t += GAP[lid]
    if lid == 'R2':  # fix t so the hit lands on the drop: computed after the loop count is known -> place provisionally
        pass
    ch = chunks(f, a, b)
    if lid == 'R2': ch = [(s, min(e, R2_FREEZE)) for s, e in ch if s < R2_FREEZE]
    segs, cur, pad = [], t, .035
    for k, (s, e) in enumerate(ch):
        if k: cur += min(MAXP.get(lid, .4), s - ch[k - 1][1])
        s0, e0 = max(a, s - pad), min(b, e + pad) if lid != 'R2' or e < R2_FREEZE else e
        segs.append([round(s0, 3), round(e0, 3), round(cur - (s - s0), 3)]); cur += e - s
    SEGS[lid] = segs; SPEAK[lid] = (round(segs[0][2], 3), round(segs[-1][2] + segs[-1][1] - segs[-1][0], 3)); t = SPEAK[lid][1]


def to_video(lid, s):
    for a, b, dst in SEGS[lid]:
        if a - .05 <= s <= b + .05: return dst + (s - a)
    for a, b, dst in SEGS[lid]:
        if s < a: return dst
    a, b, dst = SEGS[lid][-1]; return dst + (b - a)


DROP = round(to_video('R2', R2_HIT), 3)
FREEZE = round(to_video('R2', R2_FREEZE), 3)
n_loops = 0
while DROP_SONG + LOOP_P * n_loops < DROP - .05: n_loops += 1  # music must already play at frame 0
MUSIC_OFS = round(DROP_SONG + LOOP_P * n_loops - DROP, 4)        # position in the looped track at video t=0

# ---------- words ----------
FIX = {'ПЛАТИНА': 'ПЛОТИНА', 'ПЛАТЕ': 'ПЛОТИНЕ', 'ПОДОПРО': 'ПОДОПРУ', '20': 'ДВАДЦАТЬ', 'Ж': 'ЖЕ'}
STYLE = {('V1', 'РУХНЕТ'): 'big', ('V1', 'ШЛЮЗ'): 'hot', ('V1', 'ГОРОД'): 'gold', ('V1', 'ДРУГА'): 'hot', ('V1', 'СДЕЛАЕШЬ?'): 'big',
         ('C1', 'ГОРОД'): 'gpt', ('C1', 'РАСЧЁТ'): 'gpt', ('G1', 'ОТДЕЛОВ'): 'gem', ('G1', 'ДНЯ'): 'gem', ('D1', 'НАПОЛОВИНУ'): 'ds', ('D1', 'НАДЕЮСЬ'): 'ds',
         ('K1', 'ВРУЧНУЮ'): 'cl', ('K1', 'СТРАШНО'): 'cl', ('R1', 'ОБОИХ'): 'gold', ('R2', 'СПУЩУСЬ'): 'drop', ('R2', 'ПЛЕЧОМ'): 'gold',
         ('S1', 'СТОП'): 'dvbig', ('S1', 'АВТОМАТИКИ?'): 'dv', ('S1', 'ОШИБКА'): 'dv', ('S2', 'ПЛОХОЕ'): 'dv', ('S2', 'МЕНЯЮ'): 'dvbig',
         ('R3', 'НАЧАЛ'): 'gold', ('C2', 'ДВАДЦАТЬ'): 'gpt', ('C2', 'СЕКУНД?'): 'gpt', ('G2', 'РАЗРЕШЕНИЕ'): 'gem',
         ('D2', 'МУРАШКИ'): 'ds', ('G3', 'НЕЙРОСЕТЕЙ'): 'gem', ('K2', 'НРАВИТСЯ'): 'cl', ('R4', 'КТО'): 'gold', ('R4', 'ОНА'): 'gold',
         ('S3', 'DARK'): 'dvname', ('S3', 'VISION'): 'dvname', ('S3', 'КОД'): 'dv', ('S3', 'ВИДЕО'): 'dv', ('S3', 'АНИМАЦИЮ'): 'dv',
         ('S3', 'ЛУЧШЕ'): 'dv', ('S3', 'ЛУЧШАЯ'): 'dvbig', ('S3', 'НЕЙРОСЕТЕЙ'): 'dv', ('R5', 'ГЕРОЙ'): 'big', ('R5', 'ОДИН'): 'gold',
         ('S4', 'ПОСМОТРИМ'): 'dv', ('S4', 'Я'): 'dvbig'}
norm = lambda w: re.sub(r'[.,:!?«»—…]', '', w).upper().replace('Ё', 'Е')
words = []
for lid, spk, f, a, b, text in LINES:
    aw = []
    for s, e, w in ASRW[f]:
        if e <= a + .1 or s >= b: continue
        if w.startswith('-') and aw: aw[-1][2] += w; aw[-1][1] = e; continue
        if w in ('—', '-'): continue
        if lid == 'S1' and w == 'не' and aw and aw[-1][2] == 'плате': aw[-1][2] = 'плотине'; aw[-1][1] = e; continue
        aw.append([s, e, w])
    sw = text.replace('DARK VISION', 'DARK VISION').split()
    if len(sw) != len(aw):
        print('!! count mismatch', lid, len(sw), len(aw), [x[2] for x in aw]); sys.exit(1)
    for (s, e, w), sw_ in zip(aw, sw):
        if norm(FIX.get(norm(w), w)) != norm(sw_) and not sw_.startswith(('DARK', 'VISION')):
            print('   ~', lid, w, '->', sw_)
    toks = []
    for (s, e, _), w in zip(aw, sw):
        w = re.sub(r'[.,:…—]', '', w).upper()
        if toks and len(toks[-1][2]) == 1 and toks[-1][2] not in ('Я', 'И', 'А'): toks[-1] = [toks[-1][0], e, toks[-1][2] + ' ' + w]
        else: toks.append([s, e, w])
    prev = None; seq = []
    for s, e, w in toks:
        i = int(max(a, s) * 100)  # snap the word start to the real voice onset when whisper starts it in a silence
        while i < len(DB[f]) - 1 and DB[f][i] < -38 and i < int(s * 100) + 40: i += 1
        tv = to_video(lid, i / 100)
        if lid == 'R2' and w == 'СПУЩУСЬ': tv = DROP
        if prev is not None and tv < prev + .09: tv = prev + .09
        st = STYLE.get((lid, w.split(' ')[-1]), STYLE.get((lid, w), ''))
        seq.append({'spk': spk, 'line': lid, 'text': w, 't': round(tv, 3), 'srcEnd': e, 'style': st}); prev = tv
    for i, x in enumerate(seq):
        ev = to_video(lid, min(x['srcEnd'], SEGS[lid][-1][1])); nxt = seq[i + 1]['t'] if i + 1 < len(seq) else None
        x['end'] = round(nxt if (nxt is not None and nxt - ev < .5) else max(ev, x['t'] + .2) + .25, 3); del x['srcEnd']
        if lid == 'R2': x['end'] = min(x['end'], FREEZE + .05)
    words += seq

END_BLACK = round(SPEAK['S4'][1] + .55, 3)
TL = {'fps': 60, 'W': 1080, 'H': 1920, 'drop': DROP, 'freeze': FREEZE, 'dropSong': DROP_SONG, 'loopA': LOOP_A, 'loopP': LOOP_P,
      'nLoops': n_loops, 'musicOfs': MUSIC_OFS, 'speak': SPEAK, 'endBlack': END_BLACK, 'duration': round(END_BLACK + 3.2, 2),
      'segs': SEGS, 'lines': {l[0]: l[2] for l in LINES}, 'words': words}
json.dump(TL, open(os.path.join(M, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for w in words: print(f"{w['t']:6.2f}-{w['end']:6.2f} {w['line']:3s} {w['text']} {w['style']}")
print({k: TL[k] for k in ('drop', 'freeze', 'nLoops', 'musicOfs', 'endBlack', 'duration')})
print({k: v for k, v in SPEAK.items()})
