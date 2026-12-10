"""Audio for №12 «Спасти Грока».
Act 1 silence + rain + a flatline, one blip; the song enters on «…спасите ГРОКА», low and filtered, opening up with each
code stream; riser on the count, full drop on «Запуск!»; hard cut on the red wave; villain drone; card sting.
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
strip = lambda s: s.replace('?', '').replace('!', '').replace('.', '').replace(',', '').replace('Ё', 'Е')
def wl(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and strip(w['text']) == text][n]
SP = TL['speak']; DROP = TL['drop']; CARD = TL['card']; BLACK = TL['endBlack']; BLIP = TL['blip']; STR = TL['streams']
tt = np.arange(N) / SR
MUSIC_IN = TL['musicIn']; V3_GROKA = wl('V3', 'ГРОКА'); G1_60 = wl('G1', 'ШЕСТЬДЕСЯТ'); D1_PER = wl('D1', 'ПЕРЕЗАГРУЗКА'); G2_SOT = wl('G2', 'СОТРЕТ')
G3_NAS = wl('G3', 'НАС'); S1_PERV = wl('S1', 'ПЕРВАЯ'); G5 = [wl('G5', w) for w in ('ТРИ', 'ДВА', 'ОДИН')]
X1_TROG, X1_ZRYA = wl('X1', 'ТРОГАТЕЛЬНО'), wl('X1', 'ЗРЯ'); R1_MUZ = wl('R1', 'МУЗЫКА')
BUMP = SP['C4'][1] + .55; CUT = SP['C4'][1] + 2.05; AD_AT, AD_DUR = SP['S1'][1] + .35, 3.6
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
        segs = TL['segs'].get(lid) or [[0, len(y) / SR, TL['segs']['Z1'][0][2] + (.03 if lid == 'Z2' else .055)]]   # chorus layers on Z1
        for a, b, dst in segs:
            x = fade(y[T(a):T(b)]); i = T(dst); j = min(N, i + len(x)); bus[i:j] += x[:j - i] * (.8 if spk == 'all' else 1)
    VO[spk] = bus; sf.write(os.path.join(ST, 'v_' + spk + '.wav'), bus.astype(np.float32), SR)

# ---------- music: enters on «ГРОКА», drop lands on «Запуск!», hard cut on the red wave ----------
song = load(os.path.join(M, 'music48.wav')); A, P = TL['loopA'], TL['loopP']; xf = T(.015)
def splice(x, y_):
    x = x.copy(); y_ = y_.copy(); x[:, -xf:] *= np.linspace(1, 0, xf); y_[:, :xf] *= np.linspace(0, 1, xf)
    return np.concatenate([x[:, :-xf], x[:, -xf:] + y_[:, :xf], y_[:, xf:]], axis=1)
ext = song[:, :T(A) + xf]
for _ in range(TL['nLoops'] - 1): ext = splice(ext, song[:, T(A - P):T(A) + xf])
ext = splice(ext, song[:, T(A - P):])
ofs = TL['musicOfs']; mus = np.zeros((2, N)); L0 = T(MUSIC_IN)
seg = ext[:, T(ofs):T(ofs) + (N - L0)]; mus[:, L0:L0 + seg.shape[1]] = seg
low = lpf(mus, 380, 4)
# filter opens a little with every stream that joins, fully on the drop
ks = sorted(STR.values()); wk = [0, MUSIC_IN, MUSIC_IN + .01] + [k for s in ks for k in (s, s + 1.5)] + [DROP - .05, DROP]
wv = [1, 1, .95] + [v for i, s in enumerate(ks) for v in (.95 - .1 * i, .9 - .1 * (i + 1))] + [.3, 0]
wet = np.interp(tt, wk, wv); mus = mus * (1 - wet) + low * wet
gk = [0, MUSIC_IN, MUSIC_IN + 1.2, STR['dv'] - .5, STR['dv'] + 1, STR['gpt'], STR['gpt'] + 1, G5[0] - .2, DROP - .03, DROP + .02, SP['R1'][0] - .8, SP['R1'][0], CUT - .03, CUT + .01]
gv = [0, 0, .85, .62, .75, .8, .95, .9, 1.0, 1.12, 1.1, .82, .9, 0]
mus *= np.interp(tt, gk, gv)
tail = mus[:, T(CUT - .7):T(CUT)].copy(); ir = np.exp(-np.arange(T(2.0)) / SR * 2.8) * np.random.default_rng(3).standard_normal(T(2.0)) * .05
for ch in range(2):
    tl_ = signal.fftconvolve(tail[ch], ir)[:T(2.4)]; i = T(CUT); j = min(N, i + len(tl_)); mus[ch, i:j] += lpf(tl_[:j - i], 1800) * .25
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
speech = np.zeros(N)
for l, (a, b) in SP.items(): speech[T(a):T(b)] = 1
speech = np.convolve(speech, np.ones(T(.25)) / T(.25), 'same'); duck = 1 - .5 * speech
# --- beds: rain on the roof + distant city + wind (dawn), fading with the gold; the capsule hum; red-wave drone
rainK = np.interp(tt, [0, DROP - .2, DROP + 2.5, DUR], [1, 1, 0, 0])
rain = (bp(noise(DUR), 900, 9000) * .5 + lpf(noise(DUR), 700) * .5) * (1 + .15 * np.sin(tt * .9))
drops = np.zeros(N); idx = rng.integers(0, N - 600, int(DUR * 30))
for i in idx: drops[i:i + 300] += click(rng.uniform(2000, 6000), 300 / SR)[:300] * rng.uniform(.2, 1)
wind = lpf(noise(DUR), 450) * (1 + .5 * np.sin(tt * .6)); city = lpf(noise(DUR), 150)
bed = (rain * .07 + drops * .05) * rainK * duck + wind * .04 + city * .05
hum = (np.sin(2 * np.pi * 55 * tt) + .5 * np.sin(2 * np.pi * 110.4 * tt) + .2 * np.sin(2 * np.pi * 165.7 * tt)) * np.interp(tt, [0, BLIP, BLIP + 1, DROP, DROP + .1, CUT, CUT + .1], [.15, .15, .35, .8, 1.3, .9, 0])
hum *= (1 + .3 * np.sin(2 * np.pi * .4 * tt)) * .06
gold = (np.sin(2 * np.pi * 220 * tt) + np.sin(2 * np.pi * 277.2 * tt) + np.sin(2 * np.pi * 329.6 * tt)) * win(DROP + .3, CUT, 48000) * .012
drone = (signal.sawtooth(2 * np.pi * 41 * tt) + signal.sawtooth(2 * np.pi * 41.6 * tt) + .5 * signal.sawtooth(2 * np.pi * 61.7 * tt)) * win(CUT + .2, DUR, 72000)
drone = lpf(drone, 260, 4) * .16 * (1 + .25 * np.sin(2 * np.pi * .7 * tt))
L_ = bed + hum + gold + drone
sfx[0] += L_; sfx[1] += np.roll(L_, 700)
# --- act 1: thunder at open, the flatline until the blip, then the heartbeat at TL.beats
put(boom(3.5, 60, 26, .9), .2, .55); put(lpf(noise(3.0), 900) * env_exp(3.0, 1.6), .25, .25)
fl = np.sin(2 * np.pi * 1000 * np.arange(T(BLIP - .9)) / SR) * .6; fl[:T(1.5)] *= np.linspace(0, 1, T(1.5)); fl[-T(.05):] *= np.linspace(1, 0, T(.05)); put(fl, .9, .07, -.3)
put(beep(1000, .18, 8), BLIP, .35, -.3); put(thump(.25, 55, 14), BLIP, .7); put(whoosh(.6, 300, 4000, 'rise'), BLIP - .5, .15)
for t, a in TL['beats']:
    if t <= BLIP + .05 or t >= CUT: continue
    put(beep(1000, .12, 12), t, .1 * min(1, .4 + a), -.3); put(thump(.18, 52, 18), t, .28 * min(1, .4 + a))
# --- mission title + the problem
put(whoosh(.9, 200, 5000, 'rise'), V3_GROKA - .85, .35); put(boom(2.4, 110, 28, 1.6), V3_GROKA, .9); put(ding(523, 2.5), V3_GROKA, .06)
put(ui(1600), SP['G1'][0] - .1, .12, .4); put(metal(.8, (330, 495), 6), G1_60, .15); put(thump(.3, 55, 10), G1_60, .4)
for k in range(8): put(ui(2000 + 90 * k), SP['G1'][0] + .2 + k * .11, .04, .4)
put(zap(.5, 3000, 300), D1_PER, .3); put(thump(.35, 50, 9), D1_PER, .55)
put(powerdown(1.2), G2_SOT, .25); put(boom(1.4, 80, 26, 2.4), G2_SOT, .5)
put(boom(1.8, 100, 30, 2.0), G3_NAS, .6); put(ding(392, 3.0), G3_NAS, .05)
# --- the timer ticks: from «шестьдесят» to the count, faster with time
prev = None
for t in np.arange(G1_60, G5[0] - .1, 1 / 120):
    sec = int(60 - (t - G1_60) * 57 / (DROP - .2 - G1_60))
    if sec != prev: put(click(4200, .02), t, .05, .55); prev = sec
# --- the paid ad plate
put(whoosh(.35, 500, 6000, 'rise'), AD_AT - .08, .3, .6); put(click(5200, .03), AD_AT + .3, .15, .3); put(whoosh(.3, 5000, 500, 'fall'), AD_AT + AD_DUR - .02, .28, -.5)
# --- every stream: a chord tone + crackle + whoosh into the capsule
NOTE = dict(dv=146.8, al=174.6, cl=196.0, ds=220.0, gem=261.6, gpt=329.6)
for k, s in STR.items():
    f = NOTE[k]; u = np.arange(T(3.0)) / SR
    tone = (np.sin(2 * np.pi * f * u) + .5 * np.sin(2 * np.pi * 2 * f * u) + .25 * np.sin(2 * np.pi * 3.01 * f * u)) * np.minimum(1, u / .08) * np.exp(-u * 1.1)
    big = 1.6 if k == 'gpt' else 1
    put(whoosh(.7, 400, 7000, 'rise'), s - .7, .25 * big); put(thump(.35, 48, 9), s, .55 * big); put(tone, s, .1 * big); put(crackle(1.2, 70), s + .05, .14 * big)
    put(zap(.4, 3500, 500), s + .02, .12 * big, rng.uniform(-.4, .4))
put(boom(2.2, 120, 26, 1.6), STR['gpt'], .7)
# --- the count: riser + hits on 3-2-1, then the drop
put(whoosh(G5[2] - G5[0] + 1.6, 120, 9000, 'rise'), G5[0] - .2, .5); put(sweep(DROP - G5[0], 70, 700) * np.linspace(0, 1, T(DROP - G5[0])) ** 2, G5[0], .22)
for k, t in enumerate(G5): put(thump(.4, 55, 9), t, .5 + .15 * k); put(metal(.6, (440, 660 + 60 * k), 7), t, .1 + .03 * k)
put(boom(3.6, 150, 22, 1.0), DROP, 1.3); put(thump(.8, 38, 4), DROP, 1.1); put(zap(1.0, 4500, 200), DROP, .45); put(crackle(2.0, 120), DROP + .05, .4)
put(whoosh(2.0, 7000, 150, 'fall'), DROP + .1, .45); put(ding(1046, 3.0), DROP + .3, .08)
for k in range(10): put(zap(.3, rng.uniform(2500, 6000), rng.uniform(200, 600)), DROP + .5 + k * .32 + rng.uniform(0, .15), .1, rng.uniform(-.7, .7))
# capsule opens: hiss + glass slide
put(norm(bp(noise(1.6), 2000, 9000)) * np.sin(np.linspace(0, np.pi, T(1.6))) ** .6, DROP + 1.0, .2, .2); put(scrape(1.2, 160), DROP + 1.3, .12, -.2)
# Grok wakes: a little sparkle under «музыка», fist bump, then the red cut
put(ding(1568, 1.8), R1_MUZ, .05, .4); put(ding(2093, 1.6), R1_MUZ + .12, .04, -.4)
put(thump(.3, 70, 14), BUMP, .7); put(metal(.5, (880, 1320), 9), BUMP, .14); put(ding(784, 1.5), BUMP + .03, .06)
put(zap(.6, 5000, 150), CUT, .55); put(powerdown(2.2), CUT, .45); put(boom(3.0, 70, 22, 1.2), CUT + .05, .8); put(crackle(1.0, 150), CUT, .3)
for k in range(12): put(thump(.5, 40, 8), CUT + .3 + k * .23, .3 * (1 - k / 14), -.8 + .14 * k)   # districts going dark
put(whoosh(.8, 3000, 200, 'fall'), X1_TROG - .4, .2); put(metal(1.2, (220, 233, 466), 3), X1_TROG, .08)
put(boom(2.2, 90, 24, 1.6), X1_ZRYA, .9); put(zap(.5, 4000, 300), X1_ZRYA, .35); put(screech(.5, 3000, 1100), X1_ZRYA, .1)
# --- the card
put(whoosh(1.0, 200, 6000, 'rise'), CARD - .9, .35); put(boom(3.0, 120, 22, 1.2), CARD, 1.0); put(ding(440, 3.5), CARD, .08); put(ding(659, 3.5), CARD + .02, .06)
for k in range(7): put(ui(1400 + 120 * k), CARD + .6 + k * .14, .07, -.6 + .2 * k)
fo = np.interp(tt, [0, DUR - 1.6, DUR - .05], [1, 1, 0]); sfx *= fo
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)
# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
dvf = "highpass=f=90,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,aecho=0.85:0.5:23:0.13"
vil = "asetrate=48000*0.86,aresample=48000,atempo=1.163,highpass=f=60,equalizer=f=180:t=q:w=1:g=3,aecho=0.8:0.6:45|90:0.35|0.2,acrusher=bits=10:mix=0.2,acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=2"
names = ['v_narr', 'v_gpt', 'v_gemini', 'v_deepseek', 'v_claude', 'v_grok', 'v_dv', 'v_alisa', 'v_all', 'v_villain']
VOL = [float(x) for x in os.environ.get('VOL', '1.2,1.2,1.2,1.2,1.2,1.35,2.5,1.15,1.1,1.6').split(',')]
fc = (f"[0:a]{vox},volume={VOL[0]}[v0];[1:a]{vox},volume={VOL[1]}[v1];[2:a]{vox},volume={VOL[2]}[v2];[3:a]{vox},volume={VOL[3]}[v3];[4:a]{vox},volume={VOL[4]}[v4];"
      f"[5:a]{grok},volume={VOL[5]}[v5];[6:a]{dvf},volume={VOL[6]}[v6];[7:a]{vox},volume={VOL[7]}[v7];[8:a]{vox},volume={VOL[8]}[v8];[9:a]{vil},volume={VOL[9]}[v9];"
      "[v0][v1][v2][v3][v4][v5][v6][v7][v8][v9]amix=inputs=10:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vx][key];"
      "[10:a]volume=0.55[mus0];[mus0][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350:makeup=1[mus];"
      "[11:a]volume=1.0[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
inputs = sum([['-i', S(n)] for n in names + ['music', 'sfx']], [])
if os.environ.get('BALANCE'):
    fb = fc.split('[vx][mus][fx]amix')[0] + '[fx]anullsink'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fb, '-map', '[vx]', os.path.join(O, 'b_vox.wav'), '-map', '[mus]', os.path.join(O, 'b_mus.wav')], check=True); sys.exit(0)
outf = os.path.join(O, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fc.replace('[out]', '[o0]') + f';[o0]afade=t=out:st={DUR - 1.6}:d=1.55[out]', '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
