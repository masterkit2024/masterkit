"""Word timings for every voice file (faster-whisper small, script text as the prompt). Usage: HF_HUB_DISABLE_XET=1 python3 -I asr.py <dir>"""
import sys, json, os, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
D = sys.argv[1]; sys.path.insert(0, D)
from lines import LINES
m = WhisperModel('small', device='cpu', compute_type='int8'); out = json.load(open(os.path.join(D, 'media/asr.json'))) if os.path.exists(os.path.join(D, 'media/asr.json')) else {}; ONLY = set(sys.argv[2:])
for lid, spk, f, text, *_ in LINES:
    if ONLY and lid not in ONLY: continue
    y, sr = sf.read(os.path.join(D, 'media/voice', f + '.wav')); y = resample_poly(y, 16000, sr).astype('float32')
    segs, _ = m.transcribe(y, language='ru', word_timestamps=True, initial_prompt=text)
    segs = list(segs)
    nw = len([x for x in text.split() if x not in ('—', '-', '…')])
    if any('Редактор' in x.text or 'субтитр' in x.text for x in segs) or sum(len(x.words) for x in segs) != nw:  # prompt hallucination / dropped words
        segs = list(m.transcribe(y, language='ru', word_timestamps=True)[0])
    out[f] = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for s in segs for w in s.words]; print(lid, ' '.join(x[2] for x in out[f]), flush=True)
json.dump(out, open(os.path.join(D, 'media/asr.json'), 'w'), ensure_ascii=False, indent=1)
