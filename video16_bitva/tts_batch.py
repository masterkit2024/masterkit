"""Озвучка всех реплик через Gemini TTS (Google AI Studio).
Usage: python3 -I tts_batch.py <video_dir> <key_file> [ids...]  ->  media/voice_raw/<file>.wav
Ключ читается из файла вне репозитория и уходит только в заголовок x-goog-api-key."""
import json, sys, os, time, base64, wave, urllib.request, urllib.error
D, KEYF = sys.argv[1], sys.argv[2]; only = set(sys.argv[3:])
sys.path.insert(0, D); from lines import LINES  # noqa
KEY = open(KEYF).read().strip(); OUT = os.path.join(D, 'media', 'voice_raw'); os.makedirs(OUT, exist_ok=True)
MODEL = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
def say(text, voice, style, out):
    body = {"contents": [{"parts": [{"text": f"### DIRECTOR'S NOTES (do not read aloud)\n{style}\n\n### TRANSCRIPT (read only this, in Russian)\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    for attempt in range(6):
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent", data=json.dumps(body).encode(),
                                     headers={"x-goog-api-key": KEY, "content-type": "application/json"})
        try: d = json.load(urllib.request.urlopen(req, timeout=180)); break
        except urllib.error.HTTPError as e:
            msg = e.read()[:300]; print('  HTTP', e.code, msg[:160]);
            if e.code in (429, 500, 503): time.sleep(20 * (attempt + 1)); continue
            raise
        except (ConnectionError, TimeoutError, urllib.error.URLError) as e: print('  net', e); time.sleep(10); continue
    if 'content' not in d['candidates'][0]: print('  no content', str(d)[:200]); return False
    data = base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    if data[:4] == b'RIFF': open(out, 'wb').write(data)
    else:
        with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data)
for lid, spk, f, text, voice, style in LINES:
    if only and lid not in only: continue
    out = os.path.join(OUT, f + '.wav')
    if os.path.exists(out) and not os.environ.get('FORCE'): continue
    if say(text, voice, style, out) is False: continue
    with wave.open(out) as w: print(lid, f, voice, round(w.getnframes() / w.getframerate(), 2), 's')
    time.sleep(4)
