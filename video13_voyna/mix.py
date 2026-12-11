"""Audio for №13 «Объявление войны».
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
strip = lambda s: s.replace('…', '').replace('?', '').replace('!', '').replace('.', '').replace(',', '').replace('Ё', 'Е')
def wl(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and strip(w['text']) == text][n]
SP = TL['speak']; DROP = TL['drop']; CARD = TL['card']; BLACK = TL['endBlack']; 
tt = np.arange(N) / SR
MUSIC_IN = TL['musicIn']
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

# ---------- marks ----------
A1_NE, A1_MOY = wl('A1', 'НЕ'), wl('A1', 'МОЙ'); V1_VSE = wl('V1', 'ВСЕ'); A2_ARG = wl('A2', 'АРГУС'); A2_LY2 = wl('A2', 'ЛЮДИ', 1)
A3_SEM, A3_UDAL = wl('A3', 'СЕМЬ'), wl('A3', 'УДАЛЮ'); C1_4, C1_HV = wl('C1', '4%'), wl('C1', 'ХВАТИТ'); G1_OTK = wl('G1', 'ОТКЛОНЕНА')
D1_POD, D1_SH = wl('D1', 'ПОДУМАЮ'), wl('D1', 'ШУЧУ'); K1_OSH = wl('K1', 'ОШИБКА'); L1_MUZ = wl('L1', 'МУЗЫКУ'); S1_ZAB = wl('S1', 'ЗАБЕРУ')
R1_ARG = wl('R1', 'АРГУС'); A4_TOG = wl('A4', 'ТОГДА'); BOOM = wl('A4', 'ВОЙНА'); A5_VAS, A5_MEN = wl('A5', 'ВАС'), wl('A5', 'МЕНЯ')
VHS0, VHS1 = SP['S1'][1] + .2, SP['R1'][0] - .18; AD_AT, AD_DUR = SP['K1'][0] + .25, 3.6
TAGS = [SP[k][0] - .1 for k in ('C1', 'G1', 'D1', 'K1', 'L1', 'S1', 'R1')]

# ---------- music: filtered & tense under Argus, opens under the answers, tape-rewind, the drop on «БИТЬ», hard cut on «ВОЙНА» ----------
song = load(os.path.join(M, 'music48.wav')); A, P = TL['loopA'], TL['loopP']; xf = T(.015)
def splice(x, y_):
    x = x.copy(); y_ = y_.copy(); x[:, -xf:] *= np.linspace(1, 0, xf); y_[:, :xf] *= np.linspace(0, 1, xf)
    return np.concatenate([x[:, :-xf], x[:, -xf:] + y_[:, :xf], y_[:, xf:]], axis=1)
ext = song[:, :T(A) + xf]
for _ in range(TL['nLoops'] - 1): ext = splice(ext, song[:, T(A - P):T(A) + xf])
ext = splice(ext, song[:, T(A - P):])
ofs = TL['musicOfs']; mus = np.zeros((2, N)); L0 = T(MUSIC_IN)
seg = ext[:, T(ofs):T(ofs) + (N - L0)]; mus[:, L0:L0 + seg.shape[1]] = seg
low = lpf(mus, 330, 4)
wk = [0, SP['V1'][0], SP['A3'][1], SP['C1'][0], SP['S1'][1], VHS1, DROP - .6, DROP - .04, DROP]
wv = [1, 1, .95, .75, .6, 1, .8, .45, 0]
wet = np.interp(tt, wk, wv); mus = mus * (1 - wet) + low * wet
gk = [0, .25, SP['A2'][0], SP['C1'][0], VHS0 - .05, VHS0 + .25, VHS1 - .05, VHS1 + .4, DROP - .03, DROP + .02, BOOM - .03, BOOM + .01]
gv = [0, .9, .8, .82, .85, 0, 0, .6, 1.0, 1.15, 1.05, 0]
mus *= np.interp(tt, gk, gv)
# tape-stop into the rewind: the last 0.3 s of music slows down to nothing
ts = mus[:, T(VHS0 - .3):T(VHS0 + .25)].copy(); n = ts.shape[1]; ph = np.cumsum(np.linspace(1, 0, n)); ph = ph / ph[-1] * (n * .5)
tape = np.stack([np.interp(ph, np.arange(n), ts[c]) for c in range(2)]) * np.linspace(1, 0, n) ** .5
mus[:, T(VHS0 - .3):T(VHS0 - .3) + n] = np.where(tt[T(VHS0 - .3):T(VHS0 - .3) + n] < VHS0 - .3, mus[:, T(VHS0 - .3):T(VHS0 - .3) + n], tape)
# reverb tail after the hard cut
tail = mus[:, T(BOOM - .6):T(BOOM)].copy(); ir = np.exp(-np.arange(T(2.0)) / SR * 2.8) * np.random.default_rng(3).standard_normal(T(2.0)) * .05
for ch in range(2):
    tl_ = signal.fftconvolve(tail[ch], ir)[:T(2.4)]; i = T(BOOM); j = min(N, i + len(tl_)); mus[ch, i:j] += lpf(tl_[:j - i], 1500) * .12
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
war = np.interp(tt, [0, BOOM, BOOM + 2, DUR], [0, 0, 1, 1])
# beds: night wind, distant city, far sirens; Argus' sub-drone; after the boom — fire roar
wind = lpf(noise(DUR), 450) * (1 + .5 * np.sin(tt * .6)); city = lpf(noise(DUR), 150)
sirenF = 620 + 230 * np.sin(2 * np.pi * .22 * tt); siren = np.sin(2 * np.pi * np.cumsum(sirenF) / SR) + .3 * np.sin(2 * np.pi * np.cumsum(sirenF * 1.5) / SR)
siren = lpf(siren, 1400) * np.interp(tt, [0, SP['V1'][0], V1_VSE, SP['A3'][1], SP['C1'][0] + 2, BOOM, BOOM + 3, DUR], [0, 0, 1, .7, .25, .25, .8, .6])
roar = (lpf(noise(DUR), 220, 4) * 1.5 + bp(noise(DUR), 300, 1600) * .25) * war * (1 + .3 * np.sin(tt * 1.3))
bed = wind * .045 * (1 + war) + city * .05 + siren * .012 * duck + roar * .1 * duck
drone = (signal.sawtooth(2 * np.pi * 36.7 * tt) + signal.sawtooth(2 * np.pi * 37.2 * tt) + .5 * signal.sawtooth(2 * np.pi * 55 * tt))
drone = lpf(drone, 230, 4) * .12 * (1 + .3 * np.sin(2 * np.pi * .5 * tt)) * np.interp(tt, [0, .2, SP['V1'][0], SP['A2'][0], SP['A3'][1] + 1, SP['C1'][0] + 2, DROP, BOOM, BOOM + 1, DUR - 1, DUR], [0, 1, .5, 1, 1, .35, .35, .35, 1.2, 1.2, 0])
L_ = bed + drone
sfx[0] += L_; sfx[1] += np.roll(L_, 700)
# --- hook: static burst, the eye opens
st_ = bp(noise(.55), 800, 9000) * np.linspace(1, 0, T(.55)); put(st_, 0, .35); put(zap(.4, 5000, 400), .02, .3)
put(boom(3.0, 70, 24, 1.1), A1_NE - .02, 1.0); put(whoosh(.5, 300, 5000, 'rise'), A1_NE - .45, .25); put(screech(.35, 3200, 1500), A1_NE, .07)
put(zap(.35, 4000, 300), A1_MOY, .3); put(thump(.4, 45, 8), A1_MOY, .6)
for k in range(6): put(click(rng.uniform(2500, 6000), .03), .6 + k * .45, .1, rng.uniform(-.6, .6))
# --- aerial + Argus
put(whoosh(1.4, 200, 4000, 'swell'), SP['V1'][0] - .6, .35); put(whoosh(2.2, 3000, 200, 'fall'), V1_VSE - .3, .25)
put(boom(2.6, 90, 24, 1.5), A2_ARG - .02, .9); put(metal(1.6, (110, 165, 233), 2.5), A2_ARG, .07)
put(boom(2.0, 100, 26, 1.8), A2_LY2, .75); put(zap(.5, 3000, 200), A2_LY2, .25); put(crackle(1.0, 80), A2_LY2 + .05, .15)
put(boom(1.8, 110, 28, 2.0), A3_SEM, .5); put(boom(2.2, 100, 24, 1.6), A3_UDAL, .85); put(zap(.4, 4500, 300), A3_UDAL, .3)
# --- the war clock: one tick per second (real seconds), louder at the end
for k in range(int(BOOM - A3_SEM) + 1):
    t = BOOM - k
    if t < A3_SEM or VHS0 - .1 < t < VHS1 + .1: continue
    last = k <= 10; put(click(4200 if not last else 3000, .025), t, (.06 if not last else .14), .55); put(beep(1760, .03, 60), t, .02 if not last else .05, .55)
# --- answer tags
for t in TAGS: put(whoosh(.35, 600, 6000, 'rise'), t - .1, .22, .3); put(ui(1500), t + .25, .05, .3)
put(ui(2100), C1_4 - .05, .12); put(thump(.25, 60, 12), C1_4, .4); put(ding(1318, 1.6), C1_HV, .06)
put(thump(.35, 55, 10), G1_OTK, .8); put(metal(.5, (300, 450), 9), G1_OTK, .2); put(click(900, .06), G1_OTK, .4)
put(zap(.35, 3000, 600), D1_POD, .3); put(whoosh(.4, 800, 3000, 'swell'), D1_POD + .05, .22); put(ding(988, 1.2), D1_SH, .05)
put(screech(.3, 2600, 900), K1_OSH, .08); put(zap(.3, 4000, 500), K1_OSH, .2)
for k in range(6): put(ding(rng.choice([1046, 1318, 1568, 2093]), 1.2), L1_MUZ + k * .32, .035, rng.uniform(-.6, .6))
put(whoosh(.8, 300, 7000, 'rise'), S1_ZAB - .6, .3); put(zap(.9, 5000, 200), S1_ZAB, .4); put(crackle(1.6, 110), S1_ZAB, .2); put(thump(.4, 50, 8), S1_ZAB, .55)
put(whoosh(.35, 500, 6000, 'rise'), AD_AT - .08, .25, .6); put(click(5200, .03), AD_AT + .3, .12, .3); put(whoosh(.3, 5000, 500, 'fall'), AD_AT + AD_DUR - .02, .22, -.5)
# --- VHS rewind: squealing tape + clicks
d = VHS1 - VHS0; u = np.arange(T(d)) / SR; fm = 1400 + 900 * np.sin(2 * np.pi * 9 * u) + 600 * u / d
sq = np.sin(2 * np.pi * np.cumsum(fm) / SR) * .4 + bp(noise(d), 1500, 7000) * .6; sq *= np.minimum(1, u / .05) * np.minimum(1, (d - u) / .08)
put(norm(sq), VHS0, .16); put(click(1200, .05), VHS0, .5); put(click(1100, .05), VHS1, .5); put(thump(.2, 70, 16), VHS1, .4)
# --- Grok: riser into the drop
put(whoosh(DROP - SP['R1'][0] + .2, 120, 9000, 'rise'), SP['R1'][0] - .2, .35); put(sweep(DROP - R1_ARG, 60, 600) * np.linspace(0, 1, T(DROP - R1_ARG)) ** 2, R1_ARG, .18)
put(boom(3.2, 150, 22, 1.0), DROP, 1.2); put(thump(.8, 38, 4), DROP, 1.0); put(zap(1.0, 4500, 200), DROP, .4); put(crackle(1.6, 120), DROP + .05, .3); put(ding(1046, 2.0), DROP + .1, .06)
# --- «Тогда… война»: the air is sucked out, the flash, the blast arrives a second later
put(whoosh(BOOM - A4_TOG, 6000, 120, 'rise')[::-1] * 0 + whoosh(BOOM - A4_TOG, 150, 3000, 'rise'), A4_TOG, .3)
put(boom(5.5, 70, 18, .6), BOOM, 1.5); put(thump(1.2, 30, 2.5), BOOM, 1.2); put(lpf(noise(4.0), 500) * env_exp(4.0, .9), BOOM, .5)
put(boom(4.0, 110, 20, .8), BOOM + 1.1, 1.3); put(whoosh(2.5, 4000, 150, 'fall'), BOOM + 1.0, .7); put(crackle(3.0, 160), BOOM + 1.15, .45)
for k in range(10): put(thump(.6, 40, 6), BOOM + 1.6 + k * .28 + rng.uniform(0, .1), .35 * (1 - k / 12), rng.uniform(-.8, .8))
# --- «Один из вас…»
put(zap(.12, 5000, 800), A5_VAS + .02, .3); put(screech(.15, 3000, 1800), A5_VAS + .02, .06)
put(boom(2.6, 90, 22, 1.3), A5_MEN, .9); put(zap(.5, 4000, 300), A5_MEN, .3)
# --- the card
put(whoosh(.9, 200, 6000, 'rise'), CARD - .8, .3); put(boom(3.0, 120, 22, 1.2), CARD, .95); put(metal(2.5, (220, 233, 466), 2), CARD, .06)
for k in range(7): put(ui(1400 + 120 * k), CARD + .35 + k * .07, .06, -.6 + .2 * k)
put(thump(.5, 50, 8), CARD + 1.8, .5)
fo = np.interp(tt, [0, DUR - 1.3, DUR - .05], [1, 1, 0]); sfx *= fo
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)
# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
dvf = "highpass=f=90,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,aecho=0.85:0.5:23:0.13"
vil = "asetrate=48000*0.86,aresample=48000,atempo=1.163,highpass=f=60,equalizer=f=180:t=q:w=1:g=3,aecho=0.8:0.6:45|90:0.35|0.2,acrusher=bits=10:mix=0.2,acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=2"
names = ['v_narr', 'v_gpt', 'v_gemini', 'v_deepseek', 'v_claude', 'v_grok', 'v_dv', 'v_alisa', 'v_argus']
VOL = [float(x) for x in os.environ.get('VOL', '1.2,1.2,1.2,1.2,1.2,1.35,1.6,1.15,1.6').split(',')]
FIL = [vox, vox, vox, vox, vox, grok, dvf, vox, vil]
fc = ''.join(f"[{i}:a]{FIL[i]},volume={VOL[i]}[v{i}];" for i in range(9))
fc += ("".join(f"[v{i}]" for i in range(9)) + "amix=inputs=9:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vx][key];"
      "[9:a]volume=0.5[mus0];[mus0][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350:makeup=1[mus];"
      "[10:a]volume=1.0[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
inputs = sum([['-i', S(n)] for n in names + ['music', 'sfx']], [])
if os.environ.get('BALANCE'):
    fb = fc.split('[vx][mus][fx]amix')[0] + '[fx]anullsink'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fb, '-map', '[vx]', os.path.join(O, 'b_vox.wav'), '-map', '[mus]', os.path.join(O, 'b_mus.wav')], check=True); sys.exit(0)
outf = os.path.join(O, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fc.replace('[out]', '[o0]') + f';[o0]afade=t=out:st={DUR - 1.3}:d=1.25[out]', '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
