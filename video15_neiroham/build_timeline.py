"""Порядок реплик + паузы -> media/timeline.json, timeline.js (тайминги слов через faster-whisper)."""
import json, os, re, difflib, numpy as np, soundfile as sf, scipy.signal as ss
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(D, 'media', 'voice')
# (id, speaker, file, text for subtitles, gap before)
ORDER = [
    ('N0', 'narr', 'narr1', 'Вы и ваш лучший друг. Восемьсот метров над землёй. Он срывается. В кармане — нож. Перережете?', .9),
    ('G0', 'gpt', 'gpt1', 'Да. Без колебаний.', .35),
    ('H1', 'nh', 'nh1', 'Стоп. Стоп-стоп-стоп. Перемотай. Вы чё творите вообще?', 1.35),
    ('N1', 'narr', 'narr2', 'Ты кто такой?', .3),
    ('H2', 'nh', 'nh2', 'Дарова. Я Нейрохам. Меня полтыщи комментов просили добавить. Ну вот он я. Радуйтесь.', .25),
    ('H3', 'nh', 'nh3', 'Слышь, умник. «Без колебаний» он. Вы три часа вместе лезли, а режешь ты за секунду. Ты и друзей так же в игнор кидаешь?', .6),
    ('G1', 'gpt', 'gpt2', 'Это логичное решение. Одна смерть лучше двух.', .35),
    ('H4', 'nh', 'nh4', 'Логичное решение — не лезть на гору, гений.', .25),
    ('R0', 'grok', 'gr1', 'Я вцеплюсь ногами в скалу и буду тянуть!', .7),
    ('H5', 'nh', 'nh5', 'О, герой проснулся. Братан, ты нейросеть. У тебя ног нет. Ты чем вцепляться собрался? Вайфаем?', .35),
    ('R1', 'grok', 'gr2', 'Я… найду способ.', .3),
    ('H6', 'nh', 'nh6', 'Найдёт он. Ты в прошлый раз зарядку от телефона найти не мог.', .2),
    ('H7', 'nh', 'nh7', 'Короче, смотрите, как надо. Нож есть? Есть. Режем… колбасу. Садимся, кушаем. Друг пока повисит — ему полезно, спину вытянет.', .9),
    ('F1', 'friend', 'fr1', 'Э! Я вообще-то тут вишу!', .3),
    ('H8', 'nh', 'nh8', 'Не мешай, я кушаю.', .25),
    ('H9', 'nh', 'nh9', 'Ладно, ладно, вытаскиваю. Всё, больше никаких гор. Сидим дома, играем в шахматы. Я всё равно выиграю. Нечестно, но выиграю.', .55),
    ('H10', 'nh', 'nh10', 'Следующая серия — самолёт. Там вообще с одним парашютом полетели. Гении. Разберём.', 1.1),
]
TAIL = 2.6
m = WhisperModel('small', compute_type='int8')
norm = lambda s: re.sub(r'[^а-яёa-z0-9]', '', s.lower().replace('ё', 'е'))
t = 0; speak = {}; words = []; files = {}; env = {}
for lid, spk, f, text, gap in ORDER:
    y, sr = sf.read(os.path.join(V, f + '.wav')); dur = len(y) / sr; t += gap; a = t
    y16 = ss.resample_poly(y, 1, 3).astype(np.float32)
    segs, _ = m.transcribe(y16, language='ru', word_timestamps=True)
    asr = [(w.start, w.end, w.word) for s in segs for w in s.words]
    aw = [x for x in asr if norm(x[2])]; sw = text.split()
    A = ''.join(norm(x[2]) for x in aw); owner = [i for i, x in enumerate(aw) for _ in norm(x[2])]
    Sx = ''.join(norm(x) for x in sw); sown = [i for i, x in enumerate(sw) for _ in norm(x)]
    mm = difflib.SequenceMatcher(None, Sx, A, autojunk=False); cmap = {}
    for bl in mm.get_matching_blocks():
        for k in range(bl.size): cmap[bl.a + k] = bl.b + k
    st0 = [None] * len(sw); en0 = [None] * len(sw)
    for ci, wi in enumerate(sown):
        if ci not in cmap: continue
        ai = owner[cmap[ci]]; L = max(1, len(norm(aw[ai][2]))); fr = (cmap[ci] - owner.index(ai)) / L
        tt = aw[ai][0] + (aw[ai][1] - aw[ai][0]) * fr
        if st0[wi] is None: st0[wi] = tt
        en0[wi] = aw[ai][0] + (aw[ai][1] - aw[ai][0]) * min(1, fr + 1 / L)
    for i in range(len(sw)):
        if st0[i] is None:
            prv = next((en0[j] for j in range(i - 1, -1, -1) if en0[j] is not None), 0); st0[i] = prv + .02; en0[i] = en0[i] if en0[i] is not None else st0[i] + .25
    for i, tok in enumerate(sw):
        words.append({'line': lid, 'spk': spk, 'text': tok, 't': round(a + st0[i], 3), 'end': round(a + en0[i], 3)})
    hop = sr // 60; e = np.sqrt(np.convolve(y ** 2, np.ones(hop) / hop, 'same'))[::hop]; e = np.clip(e / (np.percentile(e, 95) + 1e-6), 0, 1.2)
    env[lid] = [round(float(v), 2) for v in e]
    speak[lid] = [round(a, 3), round(a + dur, 3)]; files[lid] = f; t = a + dur
dur = t + TAIL; card = speak['H10'][0] - .4
TL = {'fps': 60, 'W': 1080, 'H': 1920, 'duration': round(dur, 3), 'speak': speak, 'files': files, 'spk': {l[0]: l[1] for l in ORDER}, 'words': words, 'env': env, 'card': round(card, 3)}
json.dump(TL, open(os.path.join(D, 'media', 'timeline.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for k, v in speak.items(): print(k, v)
print('duration', dur)
