"""Audio for «Сбой»: the track plays from frame 0 (intro looped) up to the glitch, stutters «чук-чук-чук» and dies;
villain Grok speaks over a dark silent drone; the track comes back with ChatGPT so its drop lands on «Я ПОСАЖУ»;
silence again for «Это ещё не конец», then the end-card drop. ffmpeg mix to -14 LUFS.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav  (NOAD=1 -> out/mix_noad.wav)
"""
import json, os, sys, subprocess
import numpy as np, librosa, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(7)
BEAT = 60 / 173 * 2
def T(t): return int(round(t * SR))
def wt(spk, text, n=0): return [w['t'] for w in TL['words'] if w['spk'] == spk and w['text'] == text][n]
SPK = TL['speak']; DROP = TL['drop']; END = TL['endCard']; GL, GLE = TL['glitch'], TL['glitchEnd']
IN = wt('narr', 'В СПАСАТЕЛЬНОЙ') - .05; GEM0 = SPK['gemini'][0] - .08; DS0 = SPK['deepseek'][0] - .1; CL0 = SPK['claude'][0] - .08; GA0 = SPK['grokA'][0] - .06
MAP, LUD, GPT0 = wt('grokEvil', 'А ЭТУ') - .1, wt('grokEvil', 'ЛЮДИШКИ') - .1, SPK['gpt'][0] - .08
LAUNCH, SAM, OKEAN, DAWN, GEND = wt('gpt', 'В КАПСУЛУ') - .08, wt('gpt', 'А САМ') - .08, wt('gpt', 'В ОКЕАН') - .05, wt('gpt', 'МЕНЯ') - .1, SPK['grokEnd'][0] - .12
KRESLO, ZALEZ, OTDAM, OTSUDA = wt('deepseek', 'КРЕСЛО'), wt('deepseek', 'И ЗАЛЕЗЕМ'), wt('claude', 'ОТДАМ'), wt('claude', 'ОТСЮДА')
SHUCHU, DOROZHE, ULECHU, ODIN, GORODA = wt('grokEvil', 'ШУЧУ!'), wt('grokEvil', 'ДОРОЖЕ'), wt('grokEvil', 'УЛЕЧУ'), wt('grokEvil', 'ОДИН'), wt('grokEvil', 'ГОРОДА')
NET, UVEDU, POMOGAT, POMOGU, KONEC = wt('gpt', 'НЕТ'), wt('gpt', 'УВЕДУ'), wt('gpt', 'ПОМОГАТЬ'), wt('gpt', 'И ПОМОГУ'), wt('grokEnd', 'КОНЕЦ')
AD_AT = 9.5
tt = np.arange(N) / SR

def fade(x, a=.006, b=.02):
    x = x.copy(); na, nb = min(len(x), T(a)), min(len(x), T(b))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

# ---------- voices ----------
FILES = {'narr': 'v_narr.wav', 'gemini': 'v_gemini.wav', 'deepseek': 'v_deepseek.wav', 'claude': 'v_claude.wav', 'grokA': 'v_grokA.wav',
         'grokEvil': 'v_grokEvil.wav', 'gpt': 'v_gpt.wav', 'grokEnd': 'v_grokEnd.wav'}
for name, f in FILES.items():
    y, _ = librosa.load(os.path.join(M, f), sr=SR); bus = np.zeros(N)
    for a, b, dst in TL['segs'][name]:
        x = fade(y[T(a):T(b)]); i = T(dst); j = min(N, i + len(x)); bus[i:j] += x[:j - i]
    if name == 'grokA':  # the last syllable skips like a broken record
        bus[T(GL):] = 0; ch = fade(bus[T(GL - .13):T(GL)].copy(), .003, .01)
        for k, g in enumerate((.95, .85, .7, .55, .4)): i = T(GL + (k + 1) * .13); bus[i:i + len(ch)] += ch * g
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
mus = np.zeros((2, N))
# part 1: frame 0 -> glitch
p1 = ext[:, :T(GL)].copy(); p1[:, :T(.25)] *= np.linspace(0, 1, T(.25)); p1[:, -T(.01):] *= np.linspace(1, 0, T(.01)); mus[:, :p1.shape[1]] = p1
# stutter: the last 130 ms of the track repeat, each one more crushed
ch = ext[:, T(GL - .13):T(GL)].copy(); ch[:, :T(.003)] *= np.linspace(0, 1, T(.003)); ch[:, -T(.01):] *= np.linspace(1, 0, T(.01))
for k, g in enumerate((.95, .85, .7, .55, .4)):
    c2 = ch.copy(); step = 2 + k * 2; c2 = np.repeat(c2[:, ::step], step, axis=1)[:, :ch.shape[1]]
    i = T(GL + (k + 1) * .13); mus[:, i:i + c2.shape[1]] += c2 * g
# part 2: comes back with ChatGPT, drop on «Я ПОСАЖУ», stops before «Это ещё не конец»
s0 = TL['dropSong'] - (DROP - (GPT0 - .1)); i0 = T(GPT0 - .1); n2 = T(GEND - (GPT0 - .1))
p2 = song[:, T(s0):T(s0) + n2].copy(); e2 = np.ones(n2); e2[:T(.35)] = np.linspace(0, 1, T(.35)) ** 2; e2[-T(.3):] *= np.linspace(1, 0, T(.3))
mus[:, i0:i0 + n2] += p2 * e2
g = np.interp(tt, [0, GA0 - .2, GA0 + .1, GL, GL + .01, GPT0, DROP - .05, DROP + .5, GEND], [1, 1, .8, .8, 1, .8, .9, .7, .7])
mus *= g
# end card: drop again
s2 = song[:, T(TL['dropSong'] - .01):T(TL['dropSong'] - .01) + T(DUR - END + .01)].copy()
env = np.ones(s2.shape[1]); f0 = T(DUR - 1.6 - END); env[f0:] = np.linspace(1, 0, s2.shape[1] - f0) ** 1.5; s2 *= env
i3 = T(END - .01); mus[:, i3:i3 + s2.shape[1]] += s2[:, :N - i3]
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
def win(a, b, ramp=2400):
    m = ((tt >= a) & (tt < b)).astype(float); return np.convolve(m, np.ones(ramp) / ramp, 'same')

# beds: station hum inside, alarm, evil drone, re-entry roar, ocean
hum = lp(noise(DUR), 160) * 1.2 + .25 * np.sin(2 * np.pi * 60 * tt) + .12 * np.sin(2 * np.pi * 120 * tt)
inside = win(IN, GL) + win(GLE, MAP) + win(GPT0, LAUNCH) + win(SAM, OKEAN)
drone = lp(noise(DUR), 90) * 2.2 + .5 * np.sin(2 * np.pi * 41 * tt) * (1 + .4 * np.sin(tt * .9)) + .25 * np.sin(2 * np.pi * 61.5 * tt) * (.5 + .5 * np.sin(tt * .37))
dark = win(GLE, GPT0 + .2, 9600) + win(GEND, END, 4800)
roar = lp(noise(DUR), 700) * win(OKEAN, DAWN, 4800) * np.interp(tt, [OKEAN, DAWN], [.6, 1.2])
waves = lp(noise(DUR), 900) * (.6 + .4 * np.sin(tt * 1.1)) * win(DAWN, GEND, 9600)
space = lp(noise(DUR), 120) * (win(0, IN) + win(LAUNCH, SAM) + win(LUD, GPT0))
bed = hum * inside * .08 + drone * dark * .22 + roar * .18 + waves * .09 + space * .1
sfx[0] += bed; sfx[1] += np.roll(bed, 600)
for k_ in range(80):  # alarm beeps while the alarm light is on (until Claude calms it, back with villain Grok)
    t0 = .225 + k_ * .9
    if (IN < t0 < OTSUDA + 1) or (GLE < t0 < MAP) or (GPT0 < t0 < LAUNCH):
        put(np.sin(2 * np.pi * 880 * np.arange(T(.12)) / SR) * env_exp(.12, 14), t0, .035, .3); put(np.sin(2 * np.pi * 660 * np.arange(T(.12)) / SR) * env_exp(.12, 14), t0 + .16, .03, .3)
for hb in np.arange(GLE + .4, MAP, 1.05): put(thump(.3, 46, 12), hb, .7); put(thump(.25, 44, 14), hb + .27, .45)   # heartbeat
for hb in np.arange(GEND + .2, END - .2, 1.05): put(thump(.3, 46, 12), hb, .7); put(thump(.25, 44, 14), hb + .27, .45)
# --- intro
put(whoosh(2.4, 150, 1200), 0, .3); put(boom(2.0, 70, 26, 1.8), wt('narr', 'ПАДАЕТ'), .55)
for k_ in range(6): put(metal(.9, (300 + k_ * 40, 470, 820), 5), .8 + k_ * .55, .08, rng.uniform(-.6, .6))   # creaking hull
for k_ in range(4): put(click(4200, .03), wt('narr', 'МИНУТУ') + k_ * .33, .1, .6)
put(whoosh(.45, 600, 6000, 'rise'), IN - .45, .4); put(boom(1.0, 90, 40, 4), IN, .35)
put(metal(1.2, (1800, 2700, 4000), 4), wt('narr', 'МЕСТО'), .1)
# --- Gemini: radio beeps
for k_ in range(3): put(np.sin(2 * np.pi * 1600 * np.arange(T(.08)) / SR) * env_exp(.08, 20), GEM0 + .4 + k_ * .15, .12, -.3)
put(metal(.25, (1800, 2700), 18), wt('gemini', 'ВАШ') - .1, .25)
# --- DeepSeek: hatch, seat torn out and thrown, squeeze
put(metal(.4, (900, 1400), 10), DS0 + .05, .3); put(metal(.5, (420, 700, 1300), 9), DS0 + .55, .35)
put(whoosh(.9, 300, 2500), KRESLO, .45, -.4); put(thump(.35, 70, 10), KRESLO + .9, .5, -.7)
put(thump(.35, 70, 12), ZALEZ + .95, .6); put(metal(.6, (200, 330, 510), 6), wt('deepseek', 'ТЕСНО'), .3)
# --- Claude: hatch, capsule undocks
put(metal(.4, (900, 1400), 10), OTDAM, .3); put(thump(.35, 70, 12), OTDAM + 1.5, .5)
put(whoosh(2.4, 200, 900), OTSUDA + .3, .25); put(boom(1.4, 80, 30, 3), OTSUDA + .45, .25)
# --- Grok (hero)
put(boom(1.0, 60, 30, 5), GA0, .35)
# --- THE GLITCH
for k_ in range(6): put(thump(.09, 60, 40), GL + k_ * .13, .9); put(click(2500, .05), GL + k_ * .13, .35, rng.uniform(-.5, .5))
dn = bp(noise(GLE - GL + .2), 1500, 7000) * (np.sign(np.sin(2 * np.pi * 15 * np.arange(T(GLE - GL + .2)) / SR)) > 0); put(norm(dn), GL + .05, .22)
put(sweep(.6, 900, 40) * np.linspace(1, 0, T(.6)), GL + .7, .35)                      # power-down
put(boom(2.4, 60, 22, 1.6), GLE, .8)                                                     # sub drop into the dark
# --- Grok (villain)
put(whoosh(.8, 2000, 200, 'fall'), SHUCHU - .1, .25); put(boom(1.2, 55, 28, 3), SHUCHU, .45)
put(thump(.4, 60, 10), DOROZHE + .05, .9); put(whoosh(1.2, 400, 1500), DOROZHE + .1, .3, -.5)
put(metal(.4, (900, 1400), 10), ULECHU - .35, .3); put(thump(.35, 70, 12), ULECHU + .95, .7); put(metal(.8, (600, 950, 1500), 6), ULECHU + .95, .3)
put(boom(1.6, 70, 26, 2.2), ODIN, .55)
for k_ in range(5): put(np.sin(2 * np.pi * 520 * np.arange(T(.1)) / SR) * env_exp(.1, 12), MAP + .2 + k_ * .5, .1)
put(boom(2.0, 50, 22, 1.6), GORODA, .7)
put(whoosh(1.5, 150, 700), LUD, .35); put(lp(noise(2.0), 600) * env_exp(2.0, 1.2), LUD + .1, .2)
# --- ChatGPT
put(whoosh(.9, 300, 4000, 'rise'), GPT0 - .5, .35); put(boom(1.2, 90, 40, 3.5), NET, .45)
put(whoosh(.6, 400, 6000, 'rise'), DROP - .6, .35); put(boom(2.2, 130, 30, 2.0), DROP, 1.0); put(metal(.5, (500, 900, 1400), 8), DROP + .05, .4)
put(thump(.35, 70, 12), DROP + .75, .7)
put(boom(2.0, 100, 30, 2.2), LAUNCH, .7); put(lp(noise(1.5), 2500) * env_exp(1.5, 1.6), LAUNCH, .45)     # capsule launch
put(metal(.6, (300, 450), 6), UVEDU, .4); put(norm(lp(noise(OKEAN - UVEDU), 250)) * np.linspace(.2, 1, T(OKEAN - UVEDU)), UVEDU + .1, .45)
put(whoosh(1.0, 300, 3000, 'rise'), OKEAN - 1.0, .4); put(boom(1.8, 80, 26, 2), OKEAN, .6)
put(whoosh(.5, 3000, 300, 'fall'), DAWN - .15, .3)
put(boom(3.0, 45, 20, 1.2), POMOGAT + .1, .7); put(hp(noise(1.8), 500) * env_exp(1.8, 1.6), POMOGAT + .35, .25, .6)   # far splash
for k_ in range(6): put(lp(noise(.25), 1200) * np.sin(np.linspace(0, np.pi, T(.25))), DAWN + .3 + k_ * .7, .05, -.2)    # parachute flaps
# --- «Это ещё не конец»
put(boom(2.4, 50, 20, 1.4), KONEC, .75); put(click(2000, .06), KONEC, .3)
# --- end card
put(whoosh(.5, 300, 5000, 'rise'), END - .5, .35); put(boom(2.2, 120, 28, 2), END, 1.0); put(boom(1.2, 140, 40, 3.5), END + BEAT, .55); put(boom(1.2, 140, 40, 3.5), END + 2 * BEAT, .5)
try:
    if not os.environ.get('NOAD'):
        ad, _ = librosa.load(os.path.join(M, 'ad.wav'), sr=SR, mono=True); put(ad, AD_AT, .9)
except Exception as e: print('ad audio skipped', e)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)

# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
evil = "highpass=f=60,equalizer=f=120:t=q:w=1:g=4,equalizer=f=3500:t=q:w=1:g=-2,acompressor=threshold=-22dB:ratio=4:attack=5:release=150:makeup=2,aecho=0.8:0.55:70|140:0.22|0.12"
fc = (f"[0:a]{vox},volume=1.1[v0];[1:a]{vox},volume=1.25[v1];[2:a]{vox},volume=1.2[v2];[3:a]{vox},volume=1.25[v3];"
      f"[4:a]{grok},aecho=0.8:0.5:40:0.12,volume=3.2[v4];[5:a]{evil},volume=3.7[v5];"
      f"[6:a]highpass=f=120,equalizer=f=2600:t=q:w=1.2:g=3,aecho=0.85:0.5:11:0.22,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,volume=1.85[v6];"
      f"[7:a]{evil},volume=3.7[v7];"
      "[v0][v1][v2][v3][v4][v5][v6][v7]amix=inputs=8:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vx][key];"
      "[8:a]volume=0.55[mus0];[mus0][key]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=350:makeup=1[mus];"
      "[9:a]volume=1.0[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
outf = os.path.join(O, 'mix_noad.wav' if os.environ.get('NOAD') else 'mix.wav')
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', S(n)] for n in list(FILES) + ['music', 'sfx']], []) + \
      ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', outf]
if os.environ.get('BALANCE'):
    fb = fc.replace("[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]", "[fx]anullsink")
    cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', S(n)] for n in list(FILES) + ['music', 'sfx']], []) + ['-filter_complex', fb, '-map', '[vx]', os.path.join(O, 'b_vox.wav'), '-map', '[mus]', os.path.join(O, 'b_mus.wav')]
    subprocess.run(cmd, check=True); sys.exit(0)
subprocess.run(cmd, check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
