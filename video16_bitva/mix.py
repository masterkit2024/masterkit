"""Audio for №16 «Битва за склад».
Act 1: war beds, bombers, sniper shot. The series song enters at the huddle (low, filtered), opens with the vow,
full drop on «Вперёд!», drives the battle, tape-stops on the short circuit; Argus = sub drone; title sting.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav
"""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(16)
SP, MK, DROP = TL['speak'], TL['marks'], TL['drop']
tt = np.arange(N) / SR
def T(t): return int(round(t * SR))
st = lambda k: SP[k][0]
en = lambda k: SP[k][1]
def load(path):
    y, sr = sf.read(path, always_2d=True); y = y.T
    if sr != SR: y = signal.resample_poly(y, SR, sr, axis=1)
    return y
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=-1)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=-1)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x, axis=-1)
def noise(d): return rng.standard_normal(T(d))
def env_exp(d, k): return np.exp(-np.arange(T(d)) / SR * k)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def sweep(d, f0, f1, k=0):
    f = np.geomspace(f0, f1, T(d)); x = np.sin(2 * np.pi * np.cumsum(f) / SR); return x * (env_exp(d, k) if k else 1)

# ---------- voices ----------
vox = np.zeros(N)
for lid, (a, b) in SP.items():
    y = load(os.path.join(M, 'voice_t', TL['files'][lid] + '.wav'))[0]
    g = .75 if lid.startswith('X') else 1.0
    i = T(a); j = min(N, i + len(y)); vox[i:j] += y[:j - i] * g
sf.write(os.path.join(ST, 'vox.wav'), vox.astype(np.float32), SR)

# ---------- music ----------
song = load(os.path.join(M, 'music2', 'track.mp3'))
old = load(os.path.join(D, '..', 'video13_voyna', 'media', 'music.mp3'))
rms = lambda x: np.sqrt(np.mean(x ** 2))
song *= rms(old[:, T(22.3):T(40)]) / rms(song[:, T(46.5):T(64)])
SONG_DROP = 46.39; MIN = DROP - 10.75; GL = MK['GLITCH']
ofs = SONG_DROP - (DROP - MIN)
mus = np.zeros((2, N)); seg = song[:, T(ofs):T(ofs) + (N - T(MIN))]; mus[:, T(MIN):T(MIN) + seg.shape[1]] = seg
low = lpf(mus, 380, 4)
wet = np.interp(tt, [0, st('X1') - 1, DROP - .5, DROP - .02, DROP], [1, 1, .55, .3, 0]); mus = mus * (1 - wet) + low * wet
gk = [0, MIN, MIN + 2, st('X1') - .2, DROP - .05, DROP, DROP + 3, GL - .3, GL]
gv = [0, 0, .75, .9, 1.0, 1.15, 1.0, 1.0, 0]
mus *= np.interp(tt, gk, gv)
# tape-stop on the short circuit
a0 = T(GL - .45); n = T(.6)
src = np.zeros((2, n)); src[:, :] = (mus[:, a0:a0 + n] / np.maximum(np.interp(tt[a0:a0 + n], gk, gv), 1e-3))
ph = np.cumsum(np.linspace(1, 0, n)); ph = ph / ph[-1] * (n * .5)
tape = np.stack([np.interp(ph, np.arange(n), src[c]) for c in range(2)]) * np.linspace(1, 0, n) ** .6
mus[:, a0:a0 + n] = tape; mus[:, a0 + n:] = 0
# music back for the title card (song tail, hard)
TI = MK['TITLE']; t2 = song[:, T(SONG_DROP):T(SONG_DROP) + T(DUR - TI)]; mus[:, T(TI):T(TI) + t2.shape[1]] += t2 * .9
sf.write(os.path.join(ST, 'music.wav'), mus.T.astype(np.float32), SR)

# ---------- SFX generators ----------
def boom(d=1.8, f0=95, f1=30, k=2.4):
    x = sweep(d, f0, f1, k) + .5 * lpf(noise(d), 260) * env_exp(d, 4) + .15 * bp(noise(d), 400, 3000) * env_exp(d, 9); x[:T(.004)] *= np.linspace(0, 1, T(.004)); return norm(x)
def whoosh(d, f0, f1, shape='swell'):
    n = T(d); x = noise(d); y = signal.sosfilt(signal.butter(2, [min(f0, f1), max(f0, f1) * 1.0 + 1], 'band', fs=SR, output='sos'), x)
    u = np.linspace(0, 1, n); e = np.sin(np.pi * u) ** 1.5 if shape == 'swell' else (u ** 2 if shape == 'rise' else (1 - u) ** 2); return norm(y * e)
def click(f=3200, d=.04): return norm(bp(noise(d), f * .6, min(f * 1.4, 23000)) * env_exp(d, 120))
def beep(f, d=.1, k=14): return np.sin(2 * np.pi * f * np.arange(T(d)) / SR) * env_exp(d, k)
def gun(heavy=False):
    d = .35; x = bp(noise(d), 300, 6000) * env_exp(d, 30 if not heavy else 14) + sweep(d, 160 if heavy else 220, 50, 22) * (1.2 if heavy else .7); return norm(x)
def sniper():
    d = 2.2; x = gun(True); y = np.zeros(T(d)); y[:len(x)] = x * 1.2; tail = lpf(noise(d), 900) * env_exp(d, 2.2) * .25; return norm(y + tail)
def zap(d, f0=2400, f1=300): x = sweep(d, f0, f1, 6) * (np.sign(np.sin(2 * np.pi * 60 * np.arange(T(d)) / SR)) > 0) + .4 * bp(noise(d), 1500, 7000) * env_exp(d, 8); return norm(x)
def powerdown(d=1.0): return norm(sweep(d, 900, 50) * np.linspace(1, 0, T(d)) ** .7 + .2 * lpf(noise(d), 300) * env_exp(d, 4))
def powerup(d=1.0, f0=80, f1=1600): return norm(sweep(d, f0, f1) * np.linspace(0, 1, T(d)) ** 1.5)
def ding(f=1568, d=2.0): u = np.arange(T(d)) / SR; return norm(sum(np.sin(2 * np.pi * f * m * u) * np.exp(-u * (2 + m)) / m for m in (1, 2.01, 3.02)))
def ui(f=1800): return beep(f, .06, 30) + .5 * beep(f * 1.5, .06, 30)
def thump(d=.3, f=50, k=14): return sweep(d, f * 1.6, f, k)
def step(): return norm(lpf(noise(.08), 900) * env_exp(.08, 60) + .5 * thump(.08, 70, 40))
def servo(d): u = np.arange(T(d)) / SR; f = 420 + 160 * np.sin(np.pi * u / d); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, T(d))) ** .5 + .2 * bp(noise(d), 1500, 4000))
def laser(d):
    u = np.arange(T(d)) / SR; x = signal.sawtooth(2 * np.pi * (180 + 30 * np.sin(u * 40)) * u) + .6 * np.sin(2 * np.pi * 1200 * u + 3 * np.sin(2 * np.pi * 90 * u)) + .5 * bp(noise(d), 2000, 9000)
    return norm(lpf(x, 6000) * np.minimum(1, u / .05) * np.minimum(1, (d - u) / .15))
def jet(d, rise=True): u = np.linspace(0, 1, T(d)); x = bp(noise(d), 400, 5000) + .5 * lpf(noise(d), 300); e = np.sin(np.pi * u) ** 2; return norm(x * e)
def shatter(d=1.4):
    x = np.zeros(T(d))
    for _ in range(140): i = rng.integers(0, T(d * .8)); c = beep(rng.uniform(1500, 7000), .05, 60); j = min(len(x), i + len(c)); x[i:j] += c[:j - i] * rng.uniform(.2, 1) * np.exp(-i / SR * 2)
    return norm(x + .5 * bp(noise(d), 1000, 8000) * env_exp(d, 3))
def heart(): return norm(np.concatenate([thump(.18, 45, 18), np.zeros(T(.06)), thump(.18, 40, 18) * .7]))
def ring(): return norm(sum(beep(f, .5, 3) for f in (880, 1320)))

sfx = np.zeros((2, N))
def put(x, t, g=1., pan=0.):
    if x.ndim > 1: x = x[0]
    l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414; i = T(t)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    j = min(N, i + len(x)); sfx[0, i:j] += x[:j - i] * g * l; sfx[1, i:j] += x[:j - i] * g * r
speech = np.zeros(N)
for a, b in SP.values(): speech[T(a):T(b)] = 1
speech = np.convolve(speech, np.ones(T(.25)) / T(.25), 'same'); duck = 1 - .5 * speech

# ---------- beds ----------
war = np.interp(tt, [0, MK['LIGHTS'], MK['BURN'], MK['WAR'], MK['GLITCH'] - .2, MK['GLITCH'], DUR], [.35, .35, .5, 1, 1, 0, 0])
roar = (lpf(noise(DUR), 200, 4) * 1.4 + bp(noise(DUR), 300, 1600) * .2) * (1 + .3 * np.sin(tt * 1.3))
wind = lpf(noise(DUR), 500) * (1 + .5 * np.sin(tt * .6))
sirenF = 620 + 230 * np.sin(2 * np.pi * .22 * tt); siren = lpf(np.sin(2 * np.pi * np.cumsum(sirenF) / SR), 1400)
inside = ((tt > MK['STAIRS']) & (tt < MK['CRUMBLE'])) | ((tt > st('G11') - .3) & (tt < MK['GLITCH'])) | ((tt > MK['DVBASE']) & (tt < MK['HUDDLE']))
inside = np.convolve(inside.astype(float), np.ones(T(.3)) / T(.3), 'same')
bed = (roar * .09 * war + wind * .04 + siren * .01 * war) * duck * (1 - .7 * inside)
drone = lpf(signal.sawtooth(2 * np.pi * 36.7 * tt) + signal.sawtooth(2 * np.pi * 37.2 * tt) + .5 * signal.sawtooth(2 * np.pi * 55 * tt), 230, 4)
drone *= .13 * np.interp(tt, [0, .3, MK['LIGHTS'], MK['LIGHTS'] + 1, MK['GLITCH'], MK['ARGUS'], MK['TITLE'], DUR - .5, DUR], [0, 1, 1, .3, .2, 1.3, 1.3, .6, 0])
hum = np.sin(2 * np.pi * 60 * tt) * .4 + np.sin(2 * np.pi * 120 * tt) * .2
hum *= .03 * (((tt > MK['DVBASE']) & (tt < MK['CALL'] + 14)).astype(float))
engine = (lpf(noise(DUR), 160, 4) * 1.6 + .5 * np.sin(2 * np.pi * 48 * tt)) * np.interp(tt, [0, MK['PLANE'] - .5, MK['PLANE'] + 1.5, MK['FLY'] + 1.4, st('G11') - .3, st('G11'), MK['GLITCH'] - .1, MK['GLITCH'], DUR], [0, 0, .25, .3, .3, .1, .1, 0, 0])
L_ = bed + drone + hum + engine
sfx[0] += L_; sfx[1] += np.roll(L_, 700)

# ---------- prologue ----------
for k in range(7): put(ding(784 * 2 ** (k / 12 * 2), 1.6), MK['LIGHTS'] + .3 + k * .32, .08, -.6 + k * .2)
put(zap(.4, 5000, 300), MK['MEM'], .25); put(whoosh(.7, 400, 6000, 'rise'), MK['MEM'] - .5, .2)
put(whoosh(1.2, 6000, 300, 'fall'), MK['BURN'] - .3, .3)
for t, g in [(MK['WAR'] + .2, 1), (MK['WAR2'] + .4, .8), (MK['WAR2'] + 1.6, .9), (MK['WAR3'] + .2, 1), (MK['WAR3'] + 1.1, .8)]: put(boom(2.2, 90, 26, 1.6), t, .9 * g, rng.uniform(-.5, .5))
put(jet(2.4), MK['WAR'] - .6, .35, -.6); put(jet(2.0), MK['WAR3'] - .4, .3, .6)
for k in range(int((MK['AIM'] - MK['RUN']) * 6.5)): put(step(), MK['RUN'] + k / 6.5, .12, rng.uniform(-.3, .3))
put(click(2500, .05), MK['AIM'] + .4, .2); put(servo(.4), MK['AIM'] + .5, .08)
put(lpf(noise(1.2), 600) * np.sin(np.linspace(0, np.pi, T(1.2))), MK['SCOPE'] + .1, .12)  # breath
put(sniper(), MK['SHOT'], 1.0); put(click(1800, .05), MK['SHOT'] + .55, .2)
put(boom(2.4, 80, 26, 1.5), MK['SHOT'] + .9, .8, .3)
# ambient distant explosions during the roll call
for t in np.arange(MK['GATHER'] + 2, MK['HUDDLE'], 4.3): put(boom(2.0, 70, 24, 2), t + rng.uniform(-.8, .8), .25, rng.uniform(-.8, .8))
for t in (MK['RADIO'], st('G6') - .15): put(click(3000, .03), t, .15); put(lpf(bp(noise(.25), 800, 4000), 4000) * env_exp(.25, 10), t + .02, .08)
put(servo(1.2), MK['HANGAR'] + .2, .07)
for k in range(3): put(ring(), MK['CALL'] + k * .6, .1)
for k in range(5): put(ui(1500 + k * 120), MK['CALL'] + 2 + k * .25, .04)

# ---------- battle ----------
put(boom(3.0, 80, 22, 1.2), DROP, 1.0); put(whoosh(1.0, 300, 5000, 'rise'), DROP - 1.0, .25)
put(boom(2.0, 100, 28, 1.8), MK['DROP'] + .9, .7, .4)
for k in range(int((MK['ENTRY'] - MK['DROP']) * 6.5)): put(step(), MK['DROP'] + k / 6.5, .1, rng.uniform(-.3, .3))
for k in range(14): put(gun(), st('C3') + .1 + k * .065, .28, .4)
for i in range(3): put(boom(1.4, 140, 40, 3), st('C3') + .3 + i * .22, .5, .6)
for k in range(int((MK['LASER'] - MK['ENTRY'] - 1.5) * 6.5)): put(step(), MK['ENTRY'] + k / 6.5, .08)
LZ = MK['LASER']
put(servo(.55), LZ + .05, .2); put(click(1200, .06), LZ + .6, .2); put(powerup(.5, 200, 2400), LZ + .5, .15)
put(laser(1.5), LZ + 1.15, .5); put(whoosh(.4, 500, 6000, 'rise'), LZ + .8, .2)
for k in range(4): put(boom(1.8, 110, 30, 2.2), LZ + 1.45 + k * .25, .7, -.3 + k * .2)
for k in range(10): put(step(), MK['STAIRS'] + k * .22, .09)
TH = st('K3') + .55; put(whoosh(.6, 400, 3000), TH, .2); put(thump(.2, 80, 20), TH + .7, .3); put(ding(1046, 2.4), TH + .72, .12); put(ding(1568, 2.0), TH + .9, .08)
put(lpf(noise(.5), 800) * np.sin(np.linspace(0, np.pi, T(.5))), MK['CARRY'] + .3, .1)
put(ui(1300), st('M2') - .1, .05)
for k in range(int((MK['CRUMBLE'] - MK['WALL']) * 4)): put(gun(), MK['WALL'] + k / 4 + rng.uniform(0, .1), .12, -.6)
put(powerup(en('K4') - st('K4'), 60, 900), st('K4') + .2, .22)
BRK = st('K5') + .2; put(shatter(1.6), BRK, .5); put(boom(2.0, 90, 30, 2), BRK, .6); put(zap(.5, 4000, 300), BRK - .02, .25)
for k in range(int((MK['PLANE'] - MK['CHASE']) * 6.5)): put(step(), MK['CHASE'] + k / 6.5, .1)
for k in range(int((st('K6') + .95 - MK['CHASE']) * 5)): put(gun(), MK['CHASE'] + k / 5 + rng.uniform(0, .08), .14, -.6)
EMP = st('K6') + .95; put(powerup(1.0, 100, 2000), EMP - 1.0, .25); put(thump(.6, 40, 5), EMP, 1.0); put(powerdown(1.2), EMP + .05, .35); put(zap(.6, 5000, 200), EMP, .3)
PL = MK['PLANE']; put(jet(3.5), PL - .3, .35); put(servo(1.1), PL + 1.3, .15); put(thump(.3, 60, 12), PL + 2.4, .4)
for k in range(int((MK['RAMP'] - MK['BOARD'] + 1) * 7)): put(step(), MK['BOARD'] - 1 + k / 7, .1)
put(servo(1.0), MK['RAMP'], .15); put(thump(.3, 55, 12), MK['RAMP'] + 1.0, .5); put(jet(2.8), MK['FLY'] - .3, .45)
put(boom(.8, 160, 60, 6), MK['DONE'] - .9, .5); put(ding(1318, 1.6), MK['DONE'] - .85, .12)

# ---------- ending ----------
GL = MK['GLITCH']; put(zap(.5, 3000, 200), GL, .5); put(powerdown(1.1), GL + .05, .4)
for k in range(10): put(click(rng.uniform(1500, 6000), .03), GL + k * .12, .2, rng.uniform(-.7, .7))
put(bp(noise(.8), 800, 9000) * np.linspace(1, 0, T(.8)), GL + .1, .12)
for k in range(int((MK['TITLE'] - MK['ARGUS']) / 1.1)): put(heart(), MK['ARGUS'] + .4 + k * 1.1, .35)
put(whoosh(2.5, 200, 3000, 'rise'), st('A2') - 2, .2)
put(boom(4.0, 60, 20, .9), MK['TITLE'], 1.0); put(boom(3.0, 45, 18, .8), MK['ROCKET'], .5)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)

# ---------- ffmpeg mix: sidechain music under voice ----------
outf = os.path.join(O, 'mix.wav')
fc = ("[0:a]aformat=channel_layouts=mono,highpass=f=70,acompressor=threshold=0.12:ratio=2.5:attack=5:release=120,asplit=2[vx0][key];"
      "[vx0]pan=stereo|c0=c0|c1=c0[vx];"
      "[1:a]volume=0.55[mus0];[mus0][key]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=350[mus];"
      "[2:a]volume=0.9[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000,"
      f"afade=t=out:st={DUR - 1.2}:d=1.15[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ST, 'vox.wav'), '-i', os.path.join(ST, 'music.wav'), '-i', os.path.join(ST, 'sfx.wav'),
                '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
print('ok', outf)
