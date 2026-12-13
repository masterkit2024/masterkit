"""Порядок реплик, паузы под экшен, ускорение голосов -> media/timeline.json + timeline.js (тайминги слов через faster-whisper).
Элементы: ('L', id, gap[, tempo]) — реплика; ('M', name, dur) — метка + пауза без голоса; ('X', [ids], gap) — хор (все голоса разом)."""
import json, os, re, sys, subprocess, difflib, numpy as np, soundfile as sf, scipy.signal as ss
from faster_whisper import WhisperModel
D = sys.argv[1] if len(sys.argv) > 1 else '.'; sys.path.insert(0, D); from lines import LINES  # noqa
BY = {l[0]: l for l in LINES}; V = os.path.join(D, 'media', 'voice'); VT = os.path.join(D, 'media', 'voice_t'); os.makedirs(VT, exist_ok=True)
T0 = 1.12  # общее ускорение (динамичнее, как в кино-трейлере)
SEQ = [
    ('M', 'OPEN', .7), ('L', 'P1', 0, 1.1), ('L', 'P2', .45, 1.1), ('M', 'LIGHTS', .1), ('L', 'P3', .3, 1.04), ('M', 'MEM', .5), ('L', 'P4', 0, 1.04), ('L', 'P5', .3, 1.04),
    ('M', 'BURN', .7), ('L', 'P6', 0, 1.0),
    ('M', 'WAR', .6), ('M', 'WAR2', 3.0), ('M', 'WAR3', 2.2), ('M', 'RUN', 2.6), ('M', 'AIM', 2.3), ('M', 'SCOPE', 1.25), ('M', 'SHOT', 2.2),
    ('M', 'GATHER', .1), ('L', 'G1', 0), ('L', 'G2', .3), ('L', 'D1', .2), ('L', 'G3', .3), ('L', 'M1', .2), ('L', 'G4', .3), ('L', 'K1', .2), ('L', 'C1', .3),
    ('M', 'RADIO', .4), ('L', 'G5', 0), ('M', 'DVBASE', .3), ('L', 'V1', .2, 1.16), ('L', 'G6', .4), ('M', 'HANGAR', .2), ('L', 'L1', .3),
    ('M', 'CALL', .7), ('L', 'H1', .5, 1.1), ('L', 'H2', .35, 1.06), ('M', 'HUDDLE', .6), ('L', 'G7', 0), ('L', 'C2', .45), ('L', 'K2', .4), ('L', 'G8', .7, 1.0),
    ('X', ['X1', 'X2', 'X3', 'X4', 'X5'], .3), ('L', 'G9', .35, 1.04), ('M', 'DROP', 0),
    ('M', 'CHARGE', .2), ('L', 'C3', 1.0), ('M', 'ENTRY', 1.0), ('L', 'D2', 1.6), ('M', 'LASER', .3), ('M', 'LASEREND', 2.7),
    ('M', 'STAIRS', 0), ('L', 'K3', 1.2), ('M', 'HEAL', .1), ('M', 'CARRY', 1.2), ('L', 'G10', .2), ('M', 'EXIT', .2), ('L', 'M2', 0), ('L', 'D3', .3),
    ('M', 'WALL', .5), ('L', 'C4', .3), ('L', 'K4', .4, 1.08), ('L', 'K5', .3, 1.0), ('M', 'CRUMBLE', 0), ('M', 'CHASE', 1.8), ('L', 'K6', .9), ('M', 'EMP', 0),
    ('M', 'PLANE', 1.8), ('L', 'L2', .4), ('M', 'BOARD', 1.3), ('M', 'RAMP', 1.3), ('M', 'FLY', 1.2), ('L', 'G11', .4), ('L', 'K7', .3), ('M', 'DONE', .3),
    ('M', 'GLITCH', 1.4), ('M', 'ARGUS', .9), ('L', 'A1', .2, 1.0), ('L', 'A2', .5, 1.0), ('M', 'ROCKET', .5), ('M', 'TITLE', 2.7),
]
TAIL = 1.4
m = WhisperModel('small', compute_type='int8')
norm = lambda s: re.sub(r'[^а-яёa-z0-9]', '', s.lower().replace('ё', 'е'))
def prep(lid, tempo):
    f = BY[lid][2]; src = os.path.join(V, f + '.wav'); dst = os.path.join(VT, f + '.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atempo={tempo:.4f}', '-ar', '24000', dst], check=True)
    return dst
def words_of(lid, y, sr, a):
    text = BY[lid][3]; y16 = ss.resample_poly(y, 2, 3).astype(np.float32)
    segs, _ = m.transcribe(y16, language='ru', word_timestamps=True)
    aw = [(w.start, w.end, w.word) for s in segs for w in s.words if norm(w.word)]
    sw = text.replace('—', ' ').split(); sw = [w for w in sw if norm(w)]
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
    dur = len(y) / sr
    for i in range(len(sw)):  # numbers etc. not matched: spread between neighbours
        if st0[i] is None:
            prv = next((en0[j] for j in range(i - 1, -1, -1) if en0[j] is not None), 0)
            nxt = next((st0[j] for j in range(i + 1, len(sw)) if st0[j] is not None), dur)
            k = sum(1 for j in range(i, len(sw)) if st0[j] is None and (j == i or st0[j - 1] is None)) or 1
            st0[i] = prv + .02; en0[i] = min(nxt, prv + (nxt - prv) / k)
    return [{'line': lid, 'spk': BY[lid][1], 'text': tok, 't': round(a + st0[i], 3), 'end': round(a + en0[i], 3)} for i, tok in enumerate(sw)]
def envelope(y, sr):
    hop = sr // 60; e = np.sqrt(np.convolve(y ** 2, np.ones(hop) / hop, 'same'))[::hop]
    return [round(float(v), 2) for v in np.clip(e / (np.percentile(e, 95) + 1e-6), 0, 1.2)]
t = 0; speak = {}; files = {}; words = []; env = {}; marks = {}; spk = {}
for it in SEQ:
    if it[0] == 'M': marks[it[1]] = round(t, 3); t += it[2]; continue
    if it[0] == 'X':
        t += it[2]; a = t; ys = {}
        for lid in it[1]: p = prep(lid, T0); y, sr = sf.read(p); ys[lid] = y
        L = max(len(y) for y in ys.values())
        for lid, y in ys.items(): speak[lid] = [round(a, 3), round(a + len(y) / sr, 3)]; files[lid] = BY[lid][2]; spk[lid] = BY[lid][1]; env[lid] = envelope(y, sr)
        words += words_of(it[1][0], ys[it[1][0]], sr, a); t = a + L / sr; continue
    _, lid, gap, *tp = it; tempo = tp[0] if tp else T0
    t += gap; a = t; p = prep(lid, tempo); y, sr = sf.read(p)
    speak[lid] = [round(a, 3), round(a + len(y) / sr, 3)]; files[lid] = BY[lid][2]; spk[lid] = BY[lid][1]
    words += words_of(lid, y, sr, a); env[lid] = envelope(y, sr); t = a + len(y) / sr
dur = t + TAIL
drop = next(w['t'] for w in words if w['line'] == 'G9' and norm(w['text']) == 'вперед')
TL = {'fps': 60, 'W': 1080, 'H': 1920, 'duration': round(dur, 3), 'speak': speak, 'files': files, 'spk': spk, 'words': words, 'env': env, 'marks': marks, 'drop': drop}
json.dump(TL, open(os.path.join(D, 'media', 'timeline.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for k, v in marks.items(): print('M', k, v)
for k, v in speak.items(): print(k, v)
print('drop', drop, 'duration', round(dur, 2))
