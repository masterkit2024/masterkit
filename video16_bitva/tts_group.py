"""Озвучка группами: все реплики одного голоса (или пары голосов) одним запросом — экономит дневной лимит API.
Usage: python3 -I tts_group.py <video_dir> <key_file> [group...]  ->  media/voice_grp/<group>.wav
Ключ читается из файла вне репозитория и уходит только в заголовок x-goog-api-key."""
import json, sys, os, time, base64, wave, urllib.request, urllib.error
D, KEYF = sys.argv[1], sys.argv[2]; only = set(sys.argv[3:])
sys.path.insert(0, D); from lines import LINES, GROUPS  # noqa
KEY = open(KEYF).read().strip(); OUT = os.path.join(D, 'media', 'voice_grp'); os.makedirs(OUT, exist_ok=True)
MODEL = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
BY = {l[0]: l for l in LINES}
def req(body):
    for attempt in range(4):
        r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent", data=json.dumps(body).encode(),
                                   headers={"x-goog-api-key": KEY, "content-type": "application/json"})
        try: return json.load(urllib.request.urlopen(r, timeout=300))
        except urllib.error.HTTPError as e:
            msg = e.read()[:400]; print('  HTTP', e.code, msg[:300], flush=True)
            if e.code in (500, 503): time.sleep(15); continue
            return None
        except (ConnectionError, TimeoutError, urllib.error.URLError) as e: print('  net', e, flush=True); time.sleep(10)
for g, ids, general in GROUPS:
    if only and g not in only: continue
    out = os.path.join(OUT, g + '.wav')
    if os.path.exists(out) and not os.environ.get('FORCE'): continue
    voices = []
    for i in ids:
        if BY[i][4] not in voices: voices.append(BY[i][4])
    multi = len(voices) > 1
    notes = [general, '', 'Acting for each line, in order:']
    import lines as L
    pref = [general] + [getattr(L, n) for n in ('FILM', 'NARR', 'GROK', 'GPT', 'GEM', 'DS', 'CL', 'DV', 'AL', 'HOST', 'ARG')]
    for k, i in enumerate(ids):
        n = BY[i][5]
        for p in sorted(pref, key=len, reverse=True): n = n.replace(p, '')
        n = n.replace(L.FILM, '')
        notes.append(f'Line {k + 1}: {n.strip() or "as described"}')
    notes.append('Leave a clear pause of about two seconds of silence between lines. Read every line exactly once, word for word, in Russian.')
    spk = {v: f'Speaker{n + 1}' for n, v in enumerate(voices)}
    tr = '\n\n'.join((f'{spk[BY[i][4]]}: ' if multi else '') + BY[i][3] for i in ids)
    body = {"contents": [{"parts": [{"text": "### DIRECTOR'S NOTES (do not read aloud)\n" + '\n'.join(notes) + "\n\n### TRANSCRIPT (read only this)\n" + tr}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": (
                {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [{"speaker": spk[v], "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for v in voices]}}
                if multi else {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voices[0]}}})}}
    d = req(body)
    if not d or 'content' not in d['candidates'][0]: print(g, 'FAILED', str(d)[:200], flush=True); continue
    data = base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data)
    print(g, len(ids), 'lines', round(len(data) / 48000, 1), 's', flush=True); time.sleep(25)
