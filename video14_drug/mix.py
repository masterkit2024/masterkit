"""Audio for №14 «Друг».
Hook: drone + the eye hit. Title slam. Room: rain, fire, far battle; the series song enters low-passed under the talk,
opens on «по порядку», tape-rewind, the drop lands on the first memory; a hit on every clue; hard cut on «наблюдал».
Silence, three knocks, bolts, the door; Argus drone; the shot; card sting.
ffmpeg mix with sidechain (music ducks under voices), loudnorm -14 LUFS.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav
"""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(12)
def T(t): return int(round(t * SR))
strip = lambda s: s.replace('…', '').replace('?', '').replace('!', '').replace('.', '').replace(',', '').replace('Ё', 'Е')
def wl(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and strip(w['text']) == text][n]
SP = TL['speak']; CARD = TL['card']; BLACK = TL['endBlack']
tt = np.arange(N) / SR
def fade(x, a=.006, b=.02):
    x = x.copy(); na, nb = min(len(x), T(a)), min(len(x), T(b))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def load(path):
    y, sr = sf.read(path, always_2d=True); y = y.T
    if sr != SR: y = signal.resample_poly(y, SR, sr, axis=1)
    return y
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=-1)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=-1)

# ---------- voices ----------
sys.path.insert(0, D); from lines import LINES  # noqa
SPK = {}
for lid, spk, *_ in LINES: SPK.setdefault(spk, []).append(lid)
VO = {}
for spk, lines in SPK.items():
    bus = np.zeros(N)
    for lid in lines:
        y = load(os.path.join(M, 'voice', TL['lines'][lid] + '.wav'))[0]
        segs = TL['segs'][lid]
        for a, b, dst in segs:
            x = fade(y[T(a):T(b)]); i = T(dst); j = min(N, i + len(x)); bus[i:j] += x[:j - i] * (.8 if spk == 'all' else 1)
    VO[spk] = bus; sf.write(os.path.join(ST, 'v_' + spk + '.wav'), bus.astype(np.float32), SR)

# ---------- marks (same as main.js) ----------
def we(line, text, n=0): return [w['end'] for w in TL['words'] if w['line'] == line and strip(w['text']) == text][n]
V1_ARG, V1_ZAM = wl('V1', 'АРГУСА'), wl('V1', 'ЗАМЕТИЛ'); TITLE = SP['V1'][1] + .3; ROOM0 = SP['V2'][0] - .55; DVJ = SP['S1'][0] - 1.45
S1_KUSK = wl('S1', 'КУСКОВ'); TURNW = SP['S2'][1] + .15; K1_POR = wl('K1', 'ПОРЯДКУ'); REW0 = SP['K1'][1] + .1; FB0 = SP['D1'][0] - .35
D1_PREV = wl('D1', 'ПРЕВРАТИЛСЯ'); G1_POD = wl('G1', 'ПОДЛОДКА'); G1_TSAR = wl('G1', 'ЦАРАПИНЫ'); R1_PLE, R1_ZL = wl('R1', 'ПЛЕЧО'), wl('R1', 'ЗЛЫМ')
S3_NIM, S3_YA = wl('S3', 'С НИМ'), wl('S3', 'Я'); L1_KR, L1_GL = wl('L1', 'КРАСНЫЙ'), wl('L1', 'ГЛАЗ'); C2_8, C2_NOL, C2_NAB = wl('C2', 'ВОСЕМЬ'), wl('C2', 'НОЛЬ'), wl('C2', 'НАБЛЮДАЛ')
FBEND = SP['L1'][1] + .45; SILENCE = C2_NAB + .05; KN = [SP['G2'][1] + .75, SP['G2'][1] + 1.55, SP['G2'][1] + 2.35]
DOOR0, STEP0, EYE = SP['A1'][0] - 2.0, SP['A1'][0] - 1.25, SP['A2'][0] - .75; A2_NE, A2_VY = wl('A2', 'НЕ'), wl('A2', 'ВЫЖИТЬ')
GROK_GO, R2_NO, R2_DRUG = SP['R2'][0] - .9, wl('R2', 'НО'), wl('R2', 'ДРУГ'); SHOT = R2_DRUG + .42
MEM = [FB0, SP['G1'][0] - .25, G1_POD - .12, SP['R1'][0] - .25, SP['S3'][0] - .25, S3_YA - .1, SP['L1'][0] - .25, FBEND]
FREEZE = [D1_PREV + .1, G1_TSAR + .1, R1_PLE + .15, S3_NIM + .2]
TAGS = [SP[k][0] - .1 for k in SP if not k.startswith('V') and not k.startswith('A')]
CUTS = [ROOM0, DVJ - .7, SP['S1'][0] + 2.2, SP['S1'][1] + .1, SP['C1'][1] + .15, TURNW - .05, SP['K1'][0] - .45, SILENCE + .02, SP['G2'][0] - .2, KN[2] + .9, DOOR0 + .3, SP['A1'][1] + .35, SP['A2'][0] + 2.2, A2_NE - 1.2, SP['A2'][1] + .4, R2_NO - .1]

# ---------- music: the series song; drop (22.215 s in the song) lands on the first memory ----------
song = load(os.path.join(M, 'music48.wav')); DROP_SONG = 22.215
mus = np.zeros((2, N)); st0 = FB0 - DROP_SONG          # song time 0 on the video timeline
i0 = T(max(0, st0)); s0 = T(max(0, -st0)); seg = song[:, s0:s0 + (N - i0)]; mus[:, i0:i0 + seg.shape[1]] = seg
low = lpf(mus, 380, 4)
wet = np.interp(tt, [0, REW0 - .2, REW0 + .2, FB0 - .05, FB0, DUR], [1, 1, .6, .6, 0, 0]); mus = mus * (1 - wet) + low * wet
gk = [0, TITLE + .2, TITLE + 1.5, SP['S1'][0], K1_POR, REW0, FB0 - .05, FB0, SP['C2'][0], SILENCE - .02, SILENCE + .01]
gv = [0, 0, .7, .75, .9, .9, .7, 1.05, 1.15, 1.2, 0]
mus *= np.interp(tt, gk, gv)
# tape-rewind: the song warbles and slows while the room spins back
sl = mus[:, T(REW0):T(FB0)].copy(); n = sl.shape[1]; ph = np.cumsum(np.linspace(1, .25, n)); ph = ph / ph[-1] * (n * .62)
mus[:, T(REW0):T(REW0) + n] = np.stack([np.interp(ph, np.arange(n), sl[c]) for c in range(2)]) * .7
# reverb tail after the hard cut on «наблюдал»
tail = mus[:, T(SILENCE - .6):T(SILENCE)].copy(); ir = np.exp(-np.arange(T(2.4)) / SR * 2.4) * np.random.default_rng(3).standard_normal(T(2.4)) * .05
for ch in range(2):
    tl_ = signal.fftconvolve(tail[ch], ir)[:T(2.8)]; i = T(SILENCE); j = min(N, i + len(tl_)); mus[ch, i:j] += lpf(tl_[:j - i], 1400) * .14
sf.write(os.path.join(ST, 'music.wav'), mus.T.astype(np.float32), SR)

# ---------- SFX ----------
def noise(d): return rng.standard_normal(T(d))
def env_exp(d, kk): return np.exp(-np.arange(T(d)) / SR * kk)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def sweep(d, f0, f1, kk=0):
    n = T(d); f = np.geomspace(f0, f1, n); x = np.sin(2 * np.pi * np.cumsum(f) / SR); return x * (env_exp(d, kk) if kk else 1)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def boom(d=1.6, f0=95, f1=32, kk=2.6):
    x = sweep(d, f0, f1, kk) + .35 * lpf(noise(d), 180) * env_exp(d, 7); x[:T(.004)] *= np.linspace(0, 1, T(.004)); return norm(x)
def whoosh(d, f0, f1, shape='swell'):
    n = T(d); x = noise(d); fc = np.geomspace(f0, f1, n); a = np.exp(-2 * np.pi * fc / SR); y = np.zeros(n); s = 0.
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    u = np.linspace(0, 1, n); e = np.sin(np.pi * u) ** 1.5 if shape == 'swell' else (u ** 2 if shape == 'rise' else (1 - u) ** 2)
    return norm(y * e)
def click(f=3200, d=.04): return norm(bp(noise(d), f * .6, min(f * 1.4, 23000)) * env_exp(d, 120))
def metal(d, parts, kk):
    x = sum(np.sin(2 * np.pi * p * np.arange(T(d)) / SR) * np.exp(-np.arange(T(d)) / SR * kk * (1 + i * .4)) for i, p in enumerate(parts)); return x / len(parts)
def thump(d=.3, f=50, kk=14): return sweep(d, f * 1.6, f, kk)
def crackle(d, dens=60):
    x = np.zeros(T(d))
    for _ in range(int(d * dens)): i = rng.integers(0, len(x) - 400); x[i:i + 400] += click(rng.uniform(1500, 5000), 400 / SR)[:400] * rng.uniform(.3, 1)
    return norm(x + lpf(noise(d), 300) * .3 * env_exp(d, 3))
def scrape(d, f=180): x = bp(noise(d), f, f * 6) * (1 + .6 * np.sin(2 * np.pi * 11 * np.arange(T(d)) / SR)) + .3 * metal(d, (f * 2.1, f * 3.3), 2); return norm(x * np.sin(np.linspace(0, np.pi, T(d))) ** .5)
def beep(f, d=.1, kk=14): return np.sin(2 * np.pi * f * np.arange(T(d)) / SR) * env_exp(d, kk)
def creak(d, f=95): u = np.arange(T(d)) / SR; fm = f * (1 + .25 * np.sin(2 * np.pi * 3.3 * u)); x = np.sign(np.sin(2 * np.pi * np.cumsum(fm) / SR)) * .4 + bp(noise(d), 300, 1400); return norm(bp(x, 120, 2400) * np.sin(np.linspace(0, np.pi, T(d))))
def screech(d, f0=2400, f1=1300): x = sweep(d, f0, f1) * (1 + .3 * np.sin(2 * np.pi * 37 * np.arange(T(d)) / SR)) + .6 * bp(noise(d), 2000, 7000); return norm(x * np.sin(np.linspace(0, np.pi, T(d))) ** .4)
sfx = np.zeros((2, N))
def put(x, t, g=1., pan=0.):
    l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414; i = T(t)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    j = min(N, i + len(x)); sfx[0, i:j] += x[:j - i] * g * l; sfx[1, i:j] += x[:j - i] * g * r
def win(a, b, ramp=2400):
    m = ((tt >= a) & (tt < b)).astype(float); return np.convolve(m, np.ones(ramp) / ramp, 'same')
def zap(d, f0=2400, f1=300): x = sweep(d, f0, f1, 6) * (np.sign(np.sin(2 * np.pi * 60 * np.arange(T(d)) / SR)) > 0) + .4 * bp(noise(d), 1500, 7000) * env_exp(d, 8); return norm(x)
def powerdown(d=1.0): return norm(sweep(d, 900, 60) * np.linspace(1, 0, T(d)) ** .7 + .2 * lpf(noise(d), 300) * env_exp(d, 4))
def ding(f=1568, d=2.0): u = np.arange(T(d)) / SR; return norm(sum(np.sin(2 * np.pi * f * m * u) * np.exp(-u * (2 + m)) / m for m in (1, 2.01, 3.02)))
def ui(f=1800): return beep(f, .06, 30) + .5 * beep(f * 1.5, .06, 30)
def knock(): x = thump(.22, 85, 28) * 1.2; x[:T(.08)] += bp(noise(.08), 300, 1800) * env_exp(.08, 60) * .8; return norm(np.concatenate([x, np.zeros(T(.05))]))
def bolt(): a = click(2600, .03); b = metal(.12, (1800, 2600, 3900), 40) * .6; c2 = click(3400, .04); x = np.zeros(T(.3)); x[:len(a)] += a; x[T(.09):T(.09) + len(b)] += b; x[T(.11):T(.11) + len(c2)] += c2; return norm(x)
def step(): x = thump(.12, 70, 30); x[:T(.09)] += bp(noise(.09), 200, 2500) * env_exp(.09, 45) * .5; return norm(x)
def gunshot(): d = 1.2; b = boom(d, 140, 40, 5); x = np.zeros(T(d)); x[:len(b)] += b[:T(d)]; x += bp(noise(d), 400, 9000) * env_exp(d, 22) * 1.4 + lpf(noise(d), 300) * env_exp(d, 6) * .6; x[:T(.002)] *= np.linspace(0, 1, T(.002)); return norm(x)
def heart(): x = np.zeros(T(.4)); x[:T(.18)] += thump(.18, 48, 22); x[T(.2):T(.36)] += thump(.16, 44, 24) * .7; return norm(x)
speech = np.zeros(N)
for l, (a, b) in SP.items(): speech[T(a):T(b)] = 1
speech = np.convolve(speech, np.ones(T(.25)) / T(.25), 'same'); duck = 1 - .45 * speech
inroom = 1 - win(0, ROOM0 - .3) - win(FB0, FBEND) ; inroom = np.clip(inroom, 0, 1) * (1 - win(SHOT, DUR, 60))
argk = np.interp(tt, [0, EYE, EYE + .6, SHOT, SHOT + .01], [0, 0, 1, 1, 0])
# beds: rain (stronger in the room), fire crackle, far battle rumble, wind; Argus drone after the eye
rain = (hpf(noise(DUR), 1200) * .5 + bp(noise(DUR), 300, 3000) * .5)
fire = np.zeros(N)
for k in range(int(DUR * 22)): i = rng.integers(0, N - 600); fire[i:i + 600] += click(rng.uniform(1200, 4200), 600 / SR)[:600] * rng.uniform(.1, 1)
fire += lpf(noise(DUR), 260) * .6 * (1 + .4 * np.sin(tt * 2.1))
far = np.zeros(N)
for k in range(int(DUR / 3.2)): put_t = rng.uniform(0, DUR - 3); i = T(put_t); b = boom(2.5, 80, 28, 1.6); far[i:i + len(b)] += lpf(b, 400) * rng.uniform(.2, .6)
wind = lpf(noise(DUR), 400) * (1 + .5 * np.sin(tt * .5))
bed = (rain * .035 + fire * .05 * (1 - .6 * argk) + far * .25 + wind * .04) * inroom * (1 - .35 * speech)
drone = (signal.sawtooth(2 * np.pi * 36.7 * tt) + signal.sawtooth(2 * np.pi * 37.2 * tt) + .5 * signal.sawtooth(2 * np.pi * 55 * tt))
drone = lpf(drone, 230, 4) * .12 * (1 + .3 * np.sin(2 * np.pi * .5 * tt)) * (np.interp(tt, [0, .3, SP['V1'][1], TITLE], [0, .8, .8, 0]) + argk * 1.3)
memb = lpf(noise(DUR), 900) * .03 * win(FB0, FBEND)                          # tape hiss in the memories
L_ = bed + drone + memb
sfx[0] += L_; sfx[1] += np.roll(L_, 700)
# hook: tape start, the eye hit, glitch
put(click(1200, .05), .02, .4); put(whoosh(.6, 300, 4000, 'rise'), V1_ARG - .5, .25); put(boom(2.4, 80, 24, 1.4), V1_ARG + .02, .9); put(screech(.3, 3200, 1500), V1_ARG + .02, .07)
put(zap(.35, 4000, 300), V1_ZAM, .3); put(zap(.3, 5000, 200), TITLE - .25, .35)
# title slam + crane into the room
put(boom(3.0, 110, 22, 1.2), TITLE, 1.1); put(metal(2.0, (180, 271, 404), 2), TITLE, .07); put(crackle(2.0, 40), TITLE + .1, .08)
put(whoosh(2.2, 4000, 200, 'fall'), ROOM0 - .3, .35)
for t in CUTS[2:]: put(whoosh(.35, 400, 3000, 'swell'), t - .17, .08)
# Dark Vision's jump
put(whoosh(.6, 300, 2500, 'swell'), DVJ - .05, .35); put(bp(noise(.3), 400, 2500) * env_exp(.3, 8), DVJ + .1, .15); put(thump(.35, 50, 10), DVJ + .62, .7); put(step(), DVJ + .66, .5)
for k in range(5): put(ui(1500 + 200 * k), SP['S1'][0] + .15 + k * .06, .04)
put(zap(.4, 3000, 400), S1_KUSK, .22); put(screech(.2, 2600, 1400), S1_KUSK, .04)
# the turn to the scarf: cloth + heartbeats
for i in range(7): put(bp(noise(.35), 300, 3000) * np.sin(np.linspace(0, np.pi, T(.35))), TURNW + i * .12, .05, -.6 + .2 * i)
for k in range(4): put(heart(), TURNW + .5 + k * .75, .55)
put(whoosh(.8, 200, 5000, 'rise'), K1_POR - .7, .2); put(ding(1568, 1.6), K1_POR - .2, .05)
# rewind: tape squeal
d = FB0 - REW0; u = np.arange(T(d)) / SR; fm = 1400 + 900 * np.sin(2 * np.pi * 9 * u) + 600 * u / d
sq = np.sin(2 * np.pi * np.cumsum(fm) / SR) * .4 + bp(noise(d), 1500, 7000) * .6; sq *= np.minimum(1, u / .05) * np.minimum(1, (d - u) / .08); put(norm(sq), REW0, .14); put(click(1200, .05), REW0, .5)
# memories: «чух» in, a hit and the red eye on every freeze
for t in MEM: put(whoosh(.35, 6000, 300, 'fall'), t - .12, .35); put(thump(.25, 60, 14), t, .7); put(click(900, .05), t, .4)
for t in FREEZE: put(boom(2.4, 95, 24, 1.6), t, .95); put(screech(.25, 3000, 1600), t + .1, .06); put(zap(.25, 4500, 600), t + .12, .2); put(heart(), t + .9, .4)
put(crackle(1.2, 120), R1_ZL - .3, .2); put(zap(.5, 3000, 200), R1_ZL, .3)
for k in range(8): put(ui(1300 + 80 * k), SP['L1'][0] - .2 + k * .06, .04)
put(whoosh(.5, 200, 3000, 'rise'), L1_GL - .5, .3); put(boom(3.0, 70, 20, 1.0), L1_GL + .02, 1.1); put(screech(.4, 2800, 1200), L1_GL, .06)
# ChatGPT's counter
for k in range(8): put(beep(1760, .04, 40), C2_8 - .1 + k * .085, .05)
put(thump(.3, 55, 12), C2_NOL, .6); put(beep(880, .9, 1.5), C2_NOL, .05)
put(boom(2.5, 60, 18, 1.4), SILENCE, .5); put(np.sin(2 * np.pi * 7400 * np.arange(T(3.5)) / SR) * env_exp(3.5, 1.1), SILENCE, .006)
# silence → draft; knocks; weapons; the door
put(whoosh(1.5, 150, 900, 'swell'), SP['S4'][0] + 1.4, .25)
for t in KN: put(knock(), t, 1.0, .6); put(lpf(knock(), 600), t + .02, .5, .6)
for i in range(7): put(bolt(), KN[0] + .35 + i * .16, .45, -.7 + .2 * i)
put(sweep(1.4, 900, 1200) * .2 * np.minimum(1, np.arange(T(1.4)) / SR / .3), KN[0] + 1.0, .03)
put(creak(1.6, 90), DOOR0, .5, .7); put(creak(1.0, 70), DOOR0 + .5, .3, .7); put(whoosh(1.2, 120, 700, 'swell'), DOOR0 + .2, .25, .7)
for k in range(3): put(step(), STEP0 + .1 + k * .45, .55, .6)
# the eye: Argus takes over
put(zap(.5, 5000, 200), EYE, .35); put(boom(3.5, 70, 18, .9), EYE + .02, 1.1); put(screech(.5, 2400, 900), EYE + .05, .05)
put(boom(2.4, 90, 22, 1.4), A2_NE, .8); put(zap(.5, 4000, 300), A2_VY, .3)
# Grok steps up, racks the gun, the shot
for k in range(3): put(step(), GROK_GO + .2 + k * .4, .5, -.3)
put(bolt(), R2_NO - .35, .9, -.2); put(metal(.4, (900, 1400, 2100), 12), R2_NO - .25, .3, -.2)
put(whoosh(R2_DRUG - R2_NO + .4, 150, 6000, 'rise'), R2_NO, .25)
g = gunshot(); put(g[:T(.16)] * np.linspace(1, .6, T(.16)), SHOT - 1 / 60, 1.4)
# the card
put(whoosh(.9, 200, 6000, 'rise'), CARD - .8, .3); put(boom(3.0, 120, 22, 1.2), CARD, .95); put(metal(2.5, (220, 233, 466), 2), CARD, .06)
for k in range(8): put(ui(1400 + 120 * k), CARD + .35 + k * .06, .06, -.6 + .17 * k)
put(boom(2.0, 90, 24, 1.5), CARD + .85, .6)
fo = np.interp(tt, [0, DUR - 1.3, DUR - .05], [1, 1, 0]); sfx *= fo
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)
# Argus: the friend's own voice fades out under the synthetic one in the first second and a half
yA = VO['argus']; envA = np.interp(tt, [0, SP['A2'][0], SP['A2'][0] + 1.6, DUR], [1, 1, 0, 0]); VO['argclean'] = yA * envA * .8
sf.write(os.path.join(ST, 'v_argclean.wav'), VO['argclean'].astype(np.float32), SR)
# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
dvf = "highpass=f=90,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,aecho=0.85:0.5:23:0.13"
vil = "asetrate=48000*0.86,aresample=48000,atempo=1.163,highpass=f=60,equalizer=f=180:t=q:w=1:g=3,aecho=0.8:0.6:45|90:0.35|0.2,acrusher=bits=10:mix=0.2,acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=2"
names = ['v_narr', 'v_gpt', 'v_gemini', 'v_deepseek', 'v_claude', 'v_grok', 'v_dv', 'v_alisa', 'v_argus', 'v_friend', 'v_argclean']
VOL = [float(x) for x in os.environ.get('VOL', '1.2,1.2,1.2,1.2,1.2,1.35,1.6,1.15,1.6,1.25,1.0').split(',')]
FIL = [vox, vox, vox, vox, vox, grok, dvf, vox, vil, vox, vox]
fc = ''.join(f"[{i}:a]{FIL[i]},volume={VOL[i]}[v{i}];" for i in range(11))
fc += ("".join(f"[v{i}]" for i in range(11)) + "amix=inputs=11:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vx][key];"
      "[11:a]volume=0.5[mus0];[mus0][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350:makeup=1[mus];"
      "[12:a]volume=1.0[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
inputs = sum([['-i', S(n)] for n in names + ['music', 'sfx']], [])
if os.environ.get('BALANCE'):
    fb = fc.split('[vx][mus][fx]amix')[0] + '[fx]anullsink'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fb, '-map', '[vx]', os.path.join(O, 'b_vox.wav'), '-map', '[mus]', os.path.join(O, 'b_mus.wav')], check=True); sys.exit(0)
outf = os.path.join(O, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fc.replace('[out]', '[o0]') + f';[o0]afade=t=out:st={DUR - 1.3}:d=1.25[out]', '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
