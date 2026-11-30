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
SEC, SPOR, SHT, TYAN = wt('grok', 'СЕКУНДЫ'), wt('grok', 'СПОРИТЬ'), wt('grok', 'ШТУРВАЛ'), wt('grok', 'ТЯНУТЬ')
CAB_IN, GPT0, GPT_OUT, GEM0, COIN_A, COIN_B, DS0, DS_OUT, CL0, REW, GROK0 = 4.05, SPK['gpt'][0] - .07, 14.6, SPK['gemini'][0] - .08, 17.2, 19.95, SPK['deepseek'][0] - .1, 21.75, SPK['claude'][0] - .08, 29.8, SPK['grok'][0] - .04
COCK, PULL_OUT, SUNSET, WINGS = wt('grok', 'А САМ') - .02, 41.0, PUNCH - .05, wt('grok', 'ИХ') - .1
FREEZE = TL['grokAEnd'] + .2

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

# engine roar + wind bed, levels by scene
eng = lp(noise(DUR), 220) * 1.4 + .35 * np.sin(2 * np.pi * 86 * tt + 3 * np.sin(2 * np.pi * .7 * tt)) * (1 + .3 * lp(noise(DUR), 8))
wind = bp(noise(DUR), 300, 3500) * .5
crack = hp(noise(DUR), 2500) * (lp(np.abs(noise(DUR)), 30) > .9) * .6       # fire crackle
pts = [0, CAB_IN - .1, CAB_IN, GPT_OUT, GPT_OUT + .05, GEM0, DS_OUT, DS_OUT + .05, CL0, 27.8, 29.0, REW, GROK0, DROP - .02, DROP, COCK, COCK + .05, PULL_OUT, SEC, SUNSET, SUNSET + .5, END, DUR]
eng_l = np.interp(tt, pts, [.9, .9, .45, .45, .9, .45, .45, .9, .45, .45, .25, .3, .45, .45, .7, .7, 1, 1, .8, .35, .15, .15, 0])
wind_l = np.interp(tt, pts, [.7, .7, .2, .2, 1, .2, .2, 1, .2, .2, .1, .1, .2, .2, 1, .9, .5, .5, .6, .5, .5, .3, 0])
bed = eng * eng_l * .16 + wind * wind_l * .13 + crack * np.interp(tt, [0, SEC, SEC + .5], [1, 1, 0]) * .05
sfx[0] += bed; sfx[1] += np.roll(bed, 700)
# cabin siren (two-tone) on the red pulse peaks, only inside the cabin
for k in range(80):
    t0 = .225 + k * .9
    inside = (CAB_IN < t0 < GPT_OUT) or (GEM0 < t0 < DS_OUT) or (CL0 < t0 < 27.6) or (GROK0 < t0 < FREEZE)
    if inside: put(np.sin(2 * np.pi * 880 * np.arange(T(.16)) / SR) * env_exp(.16, 10), t0, .035, .3); put(np.sin(2 * np.pi * 660 * np.arange(T(.16)) / SR) * env_exp(.16, 10), t0 + .18, .03, .3)
# timer ticks (big timer and the accelerating Grok countdown)
def timer_val(t):
    if t < 8.4: return 59 - (t - 2.7)
    if t < REW: return 53.3 - (t - 8.4)
    if t < GROK0: return 53.3
    return max(1, 53.3 + (1 - 53.3) * min(1, (t - GROK0) / (SEC - GROK0)))
prev = None
for t0 in np.arange(2.7, SEC + .01, 1 / 120):
    v = int(np.ceil(timer_val(t0)))
    if prev is not None and v != prev and (t0 < 4.3 or t0 > GROK0 + .3):
        put(click(4200, .03), t0, .12 if t0 < 4.3 else .07, .6)
    prev = v
# --- intro
put(whoosh(2.0, 300, 3000), 0, .5); put(boom(1.4, 70, 30, 3), wt('narr', 'ГОРЯТ'), .45)
put(whoosh(.45, 600, 6000, 'rise'), CAB_IN - .45, .5); put(boom(1.0, 90, 40, 4), CAB_IN, .4)
put(metal(.6, (1500, 2300), 8), wt('narr', 'ОДИН'), .06)
# --- door openings: decompression bang + roar
for t0, gg in ((13.75, .7), (21.05, .7), (26.55, .6)):
    put(boom(1.2, 120, 35, 3.5), t0, gg); put(whoosh(1.4, 4000, 500, 'fall'), t0, gg * .7)
# --- grabs / buckles
for t0 in (wt('gpt', 'ПРЫГАЮ'), wt('deepseek', 'ПРЫГНЕМ'), wt('claude', 'ОТДАМ'), wt('grok', 'НАДЕНУ') - .1):
    put(bp(noise(.3), 600, 3000) * np.sin(np.linspace(0, np.pi, T(.3))), t0, .25)
nad = wt('grok', 'НАДЕНУ')
for t0 in (nad + .9, nad + 1.15): put(click(2600, .05), t0, .5); put(metal(.15, (3100, 4700), 30), t0, .2)
# --- jumps & parachutes
put(whoosh(1.0, 3000, 300, 'fall'), 14.35, .5); put(whoosh(.3, 200, 2500, 'rise'), GPT_OUT + .3, .3)
put(lp(noise(.25), 1500) * env_exp(.25, 12), GPT_OUT + .48, .6); put(thump(.25, 70, 16), GPT_OUT + .5, .5)        # canopy pop
put(whoosh(1.2, 3000, 300, 'fall'), 21.5, .5)
for k_ in range(6): put(bp(noise(.18), 300, 1800) * env_exp(.18, 14), DS_OUT + .3 + k_ * .45, .25, (-1) ** k_ * .3)  # flapping canopy
# --- coin
put(metal(.9, (4200, 6300, 9100), 6), wt('gemini', 'БРОСИТЬ'), .3)
for k_ in range(26): put(metal(.05, (5200, 7800), 60), COIN_A + k_ * .105, .05 + .03 * (k_ % 2), .2 * np.sin(k_))
# --- rewind
put(whoosh(.95, 500, 6000, 'rise')[::-1], REW, .5); put(sweep(.95, 900, 90) * np.linspace(1, 0, T(.95)), REW, .15)
# --- Grok
put(boom(1.0, 60, 30, 5), GROK0, .4)
for hb in (FREEZE + .15, FREEZE + .5): put(thump(.32, 48, 12), hb, 1.0)
put(boom(2.0, 130, 30, 2.2), DROP, 1.0); put(whoosh(1.8, 6000, 400, 'fall'), DROP, .8)
put(whoosh(1.4, 2500, 300, 'fall'), DROP + .3, .4)
put(lp(noise(.3), 1800) * env_exp(.3, 10), SPOR, .8); put(boom(.9, 90, 40, 5), SPOR, .6)                                # big canopy pop
# --- cockpit
put(thump(.3, 70, 12), COCK + .3, .7)
for k_ in range(int((PULL_OUT - COCK) / .25)): put(np.sin(2 * np.pi * 1250 * np.arange(T(.11)) / SR) * env_exp(.11, 12), COCK + k_ * .25, .05, .4)  # PULL UP
put(boom(1.0, 80, 40, 4), SHT, .5)
strain = lp(noise(PULL_OUT - TYAN + .5), 300) * np.linspace(.3, 1, T(PULL_OUT - TYAN + .5)); put(norm(strain), TYAN, .35)
# --- out of the dive: sunburst
put(whoosh(1.2, 300, 5000, 'rise'), SEC - 1.2, .45); put(boom(2.2, 110, 30, 1.8), SEC, .75)
# --- sunset & wings
put(whoosh(2.2, 300, 1800), SUNSET + .9, .35, -.5); put(whoosh(2.2, 1800, 300), SUNSET + 2.0, .3, .5)
put(whoosh(1.6, 400, 2500), WINGS + .2, .3)
# --- end card
put(whoosh(.5, 300, 5000, 'rise'), END - .5, .35); put(boom(2.2, 120, 28, 2), END, 1.0); put(boom(1.2, 140, 40, 3.5), END + BEAT, .55)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)

# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox_chain = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
fc = (f"[0:a]{vox_chain},volume=1.0[v0];"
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
