"""Audio for «Последний парашют»: voices on the timeline, the track from frame 0 (intro looped so the
drop lands on «ВЫТОЛКНУ»), synthesised plane SFX, ffmpeg mix to -14 LUFS.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav
"""
import json, os, sys, subprocess
import numpy as np, librosa, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(11)
BEAT = 60 / 173 * 2
def T(t): return int(round(t * SR))
def wt(spk, text, n=0): return [w['t'] for w in TL['words'] if w['spk'] == spk and w['text'] == text][n]
SPK = TL['speak']; DROP = TL['drop']; PUNCH = TL['punch']; END = TL['endCard']
ORDA = TL['orda']; GROK0 = SPK['grok'][0] - .04; FREEZE = TL['grokAEnd'] + .05; OUT = DROP + .95; DAWN = PUNCH - .05; MEDIC = wt('grok', 'ДАЖЕ') - .05
ROOM, GPT0, GEM0, DS0, CL0, REW = 5.45, SPK['gpt'][0] - .07, SPK['gemini'][0] - .08, SPK['deepseek'][0] - .1, SPK['claude'][0] - .08, 38.9
MAP_END = DS0 + 1.85; CHAS = wt('narr', 'ЧАС'); UKUS = wt('narr', 'УКУСИЛИ')

def fade(x, a=.006, b=.02):
    x = x.copy(); na, nb = min(len(x), T(a)), min(len(x), T(b))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

# ---------- voices ----------
FILES = {'narr': 'v_narr.wav', 'gpt': 'v_gpt.wav', 'gemini': 'v_gemini.wav', 'deepseek': 'v_deepseek.wav', 'claude': 'v_claude.wav', 'grok': 'v_grok.wav'}
for name, f in FILES.items():
    y, _ = librosa.load(os.path.join(M, f), sr=SR); bus = np.zeros(N)
    for a, b, dst in TL['segs'][name]:
        x = fade(y[T(a):T(b)]); i = T(dst); j = min(N, i + len(x)); bus[i:j] += x[:j - i]
    sf.write(os.path.join(ST, name + '.wav'), bus.astype(np.float32), SR)

# ---------- music ----------
song, _ = librosa.load(os.path.join(M, 'music.mp3'), sr=SR, mono=False)
A, P = TL['loopA'], TL['loopP']; xf = T(.015)
def splice(x, y_):
    x = x.copy(); y_ = y_.copy(); x[:, -xf:] *= np.linspace(1, 0, xf); y_[:, :xf] *= np.linspace(0, 1, xf)
    return np.concatenate([x[:, :-xf], x[:, -xf:] + y_[:, :xf], y_[:, xf:]], axis=1)
ext = song[:, :T(A) + xf]
for _ in range(TL['nLoops'] - 1): ext = splice(ext, song[:, T(A - P):T(A) + xf])
ext = splice(ext, song[:, T(A - P):])
body = np.zeros((2, N)); seg = ext[:, T(TL['musicOff']):T(TL['musicOff']) + N]; body[:, :seg.shape[1]] = seg
body[:, :T(.25)] *= np.linspace(0, 1, T(.25))
tt = np.arange(N) / SR
lpf = signal.sosfiltfilt(signal.butter(4, 420, 'low', fs=SR, output='sos'), body, axis=1)
grok_end = SPK['grok'][1]
k = np.interp(tt, [PUNCH - .25, PUNCH + .2], [0, 1])                     # muffle for the punchline
g = np.interp(tt, [0, DROP + .35, DROP + .8, PUNCH - .25, PUNCH + .2, grok_end + .1, END - .05, END], [1, 1, .62, .62, .6, .6, 0, 0])
mus = (body * (1 - k) + lpf * k) * g
mus[:, tt >= END - .02] = 0
s2 = song[:, T(TL['dropSong'] - .01):T(TL['dropSong'] - .01) + T(DUR - END + .01)].copy()
env = np.ones(s2.shape[1]); f0 = T(DUR - 1.6 - END); env[f0:] = np.linspace(1, 0, s2.shape[1] - f0) ** 1.5; s2 *= env
i0 = T(END - .01); mus[:, i0:i0 + s2.shape[1]] += s2[:, :N - i0]
sf.write(os.path.join(ST, 'music.wav'), mus.T.astype(np.float32), SR)

# ---------- SFX ----------
def noise(d): return rng.standard_normal(T(d))
def env_exp(d, kk): return np.exp(-np.arange(T(d)) / SR * kk)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def sweep(d, f0, f1, kk=0):
    n = T(d); f = np.geomspace(f0, f1, n); x = np.sin(2 * np.pi * np.cumsum(f) / SR); return x * (env_exp(d, kk) if kk else 1)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def boom(d=1.6, f0=95, f1=32, kk=2.6):
    x = sweep(d, f0, f1, kk) + .35 * lp(noise(d), 180) * env_exp(d, 7); x[:T(.004)] *= np.linspace(0, 1, T(.004)); return norm(x)
def whoosh(d, f0, f1, shape='swell'):
    n = T(d); x = noise(d); fc = np.geomspace(f0, f1, n); a = np.exp(-2 * np.pi * fc / SR); y = np.zeros(n); s = 0.
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    u = np.linspace(0, 1, n); e = np.sin(np.pi * u) ** 1.5 if shape == 'swell' else (u ** 2 if shape == 'rise' else (1 - u) ** 2)
    return norm(y * e)
def click(f=3200, d=.04): return norm(bp(noise(d), f * .6, f * 1.4) * env_exp(d, 120))
def metal(d, parts, kk):
    x = sum(np.sin(2 * np.pi * p * np.arange(T(d)) / SR) * np.exp(-np.arange(T(d)) / SR * kk * (1 + i * .4)) for i, p in enumerate(parts)); return x / len(parts)
def thump(d=.3, f=50, kk=14): return sweep(d, f * 1.6, f, kk)
sfx = np.zeros((2, N))
def put(x, t, g=1., pan=0.):
    l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414; i = T(t)
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x)); sfx[0, i:j] += x[:j - i] * g * l; sfx[1, i:j] += x[:j - i] * g * r

# ambience: night wind + distant horde groans + fire crackle; room tone inside
wind = bp(noise(DUR), 200, 2500) * .5
groan = np.zeros(N)
for k in range(70):
    t0 = rng.uniform(0, DUR - 2); d = rng.uniform(.8, 1.8); n = T(d); f0 = rng.uniform(70, 140)
    f = f0 * (1 + .15 * np.sin(np.linspace(0, rng.uniform(2, 6), n))); x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, n)) ** 2
    x = bp(x * (1 + .5 * rng.standard_normal(n)), 150, 1200); groan[T(t0):T(t0) + n] += x * rng.uniform(.3, 1)
crack = hp(noise(DUR), 2500) * (lp(np.abs(noise(DUR)), 30) > .9) * .6
outside = np.interp(tt, [0, ROOM - .1, ROOM, MAP_END - .1, MAP_END, CL0, CL0 + .05, OUT - .1, OUT, DAWN, DAWN + 1.5, END, DUR], [1, 1, .25, .25, 1, 1, .2, .2, 1.1, 1, .3, .2, 0])
bed = wind * outside * .12 + groan * np.interp(tt, [0, DAWN, DAWN + 1.5, END], [1, 1, .2, 0]) * (.35 * outside + .08) * .25 + crack * outside * .05
sfx[0] += bed; sfx[1] += np.roll(bed, 700)
# door thumps in the apartment (same schedule as the picture)
for i in range(60):
    a_ = 1.3 + i * 1.37 + (i % 3) * .21
    inside = (ROOM < a_ < DS0) or (CL0 < a_ < 33.5) or (GROK0 < a_ < DROP)
    if inside: put(thump(.35, 55, 10), a_ + .08, .55); put(lp(noise(.2), 900) * env_exp(.2, 14), a_ + .08, .25)
for hb in (FREEZE + .25, FREEZE + .5): put(thump(.32, 48, 12), hb, 1.0)
# timer ticks when the big timer appears
for k_ in range(4): put(click(4200, .03), CHAS + k_ * .33, .1, .6)
# --- intro / room
put(whoosh(2.4, 300, 2500), 0, .4); put(boom(1.6, 70, 30, 2.5), wt('narr', 'ПАЛ'), .45)
put(whoosh(.45, 600, 6000, 'rise'), ROOM - .45, .45); put(boom(1.0, 90, 40, 4), ROOM, .35)
put(sweep(.8, 300, 180, 4) * .5, UKUS, .25)
# --- ChatGPT: door shut + key
put(thump(.25, 90, 20), 16.4, .6); put(click(2600, .05), 16.65, .6); put(metal(.25, (3100, 4600), 20), 16.65, .25)
for k_ in range(3): put(thump(.18, 120, 25), 17.2 + k_ * .7, .3, -.4)                       # friend knocks on the glass
# --- Gemini: notification + error, window bursts
put(metal(.25, (1800, 2700), 18), 21.05, .25); put(np.sin(2 * np.pi * 420 * np.arange(T(.18)) / SR) * env_exp(.18, 12), 21.55, .25); put(np.sin(2 * np.pi * 300 * np.arange(T(.25)) / SR) * env_exp(.25, 10), 21.75, .25)
put(boom(1.2, 110, 40, 3), 24.35, .7); put(hp(noise(.5), 1200) * env_exp(.5, 6), 24.35, .5)
# --- DeepSeek: map blips, footsteps
for k_ in range(10): put(np.sin(2 * np.pi * (900 + 60 * k_) * np.arange(T(.06)) / SR) * env_exp(.06, 40), DS0 + .35 + k_ * .14, .08)
for k_ in range(16): put(thump(.12, 80, 40) + 0, MAP_END + k_ * 3 / 6.2 * .5, .35, .2)
# --- Claude: candle crackle (quiet)
put(hp(noise(CL0 + 7.4 - CL0), 3000) * (lp(np.abs(noise(7.4)), 20) > 1.0) * .4, CL0, .3)
# --- rewind
put(whoosh(.7, 500, 6000, 'rise')[::-1], REW, .5); put(sweep(.7, 900, 90) * np.linspace(1, 0, T(.7)), REW, .15)
# --- Grok
put(boom(1.0, 60, 30, 5), GROK0, .4)
put(boom(2.0, 130, 30, 2.2), DROP, 1.0); put(whoosh(.6, 300, 4000, 'rise'), DROP - .55, .35)
put(boom(1.2, 110, 35, 3.5), DROP + .25, .8); put(hp(noise(.6), 900) * env_exp(.6, 5), DROP + .25, .45)   # wardrobe + door smashed out
for k_ in range(int((DAWN - OUT) * 3.2 * 2)): put(thump(.1, 75, 45), OUT + k_ / 6.4, .4, .15)                # running steps
roar = bp(noise(DAWN - OUT), 120, 900) * np.linspace(.6, 1, T(DAWN - OUT)); put(norm(roar), OUT, .3, -.6)
put(whoosh(.9, 400, 4000, 'swell'), ORDA - .1, .5); put(boom(1.0, 90, 35, 4), ORDA + .75, .6)            # car jump + landing
# --- dawn
put(whoosh(1.5, 3000, 300, 'fall'), DAWN - .2, .35)
for k_ in range(3): put(np.sin(2 * np.pi * 700 * np.arange(T(.3)) / SR) * env_exp(.3, 6), DAWN + .6 + k_ * 1.1, .03, .5)  # far radio beeps
# --- end card
put(whoosh(.5, 300, 5000, 'rise'), END - .5, .35); put(boom(2.2, 120, 28, 2), END, 1.0); put(boom(1.2, 140, 40, 3.5), END + BEAT, .55)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)

# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox_chain = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
fc = (f"[0:a]{vox_chain},volume=1.5[v0];"
      f"[1:a]highpass=f=120,equalizer=f=2600:t=q:w=1.2:g=3,aecho=0.85:0.5:11:0.22,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,volume=1.35[v1];"
      f"[2:a]{vox_chain},volume=1.25[v2];"
      f"[3:a]{vox_chain},volume=1.2[v3];"
      f"[4:a]{vox_chain},volume=1.25[v4];"
      f"[5:a]highpass=f=60,equalizer=f=140:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2,aecho=0.8:0.5:60|120:0.15|0.08,volume=2.35[v5];"
      "[v0][v1][v2][v3][v4][v5]amix=inputs=6:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vox][key];"
      "[6:a]volume=0.55[mus0];[mus0][key]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=350:makeup=1[mus];"
      "[7:a]volume=1.0[fx];"
      "[vox][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', S(n)] for n in ('narr', 'gpt', 'gemini', 'deepseek', 'claude', 'grok', 'music', 'sfx')], []) + \
      ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', os.path.join(O, 'mix.wav')]
subprocess.run(cmd, check=True)
y, _ = sf.read(os.path.join(O, 'mix.wav')); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
