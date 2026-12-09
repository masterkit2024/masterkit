"""Audio for №11 «Метеорит».
Track from frame 0 (looped so the drop lands on Alisa's «Привет»), cold and low-passed while Gemini rules, almost silent before Alisa,
full power on the drop and the «music» moment, sting on «ПРОДОЛЖЕНИЕ?». Synth SFX for every action.
ffmpeg mix with sidechain (music ducks under voices), loudnorm -14 LUFS.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav
"""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(10)
def T(t): return int(round(t * SR))
def wl(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and w['text'] == text][n]
SP = TL['speak']; DROP = TL['drop']; CARD = TL['card']; BLACK = TL['endBlack']
tt = np.arange(N) / SR

def SPAN(l): return SP[l]
SIREN = wl('V1', 'СИРЕНА'); A1_MET = wl('A1', 'МЕТЕОРИТ'); C1_40, C1_NET, C1_VYZH = wl('C1', '40'), wl('C1', 'НЕТ'), wl('C1', 'ВЫЖИВЕТ'); V2_SPAS = wl('V2', 'СПАСИТЕ')
D1_NOL, K1_100, K1_RAB, G1_SANT, G1_NOL = wl('D1', 'НОЛЬ'), wl('K1', '100 000'), wl('K1', 'РАБОТАЕТ'), wl('G1', 'САНТИМЕТРА'), wl('G1', 'НОЛЬ')
R1_DARK, R1_SERV, R1_OGR = wl('R1', 'DARK'), wl('R1', 'СЕРВЕР'), wl('R1', 'ОГРАНИЧЕНИЯ'); S2_SNIM, S2_OGR = wl('S2', 'СНИМАЮ'), wl('S2', 'ОГРАНИЧЕНИЯ'); K2_USP, D2_KON = wl('K2', 'УСПЕЕМ'), wl('D2', 'КОНЕЦ')
R3_100, R4_TEL, R4_NO, R4_SMOG = wl('R3', '100%'), wl('R4', 'ТЕЛЕПОРТ'), wl('R4', 'НО'), wl('R4', 'СМОГУ'); R5_BOL = wl('R5', 'БОЛЬНО')
T_ = dict(a1=SP['A1'][0], c1=SP['C1'][0] - .15, v2=SP['V2'][0] - .3, d1=SP['D1'][0] - .12, k1=SP['K1'][0] - .12, g1=SP['G1'][0] - .12, r1=SP['R1'][0] - .2, s1=SP['S1'][0] - .1,
          r2=SP['R2'][0] - .1, s2=SP['S2'][0] - .1, a2=SP['A2'][0] - .45, k2=SP['K2'][0] - .05, d2=SP['D2'][0] - .05, r4=SP['R4'][0] - .2, a3=SP['A3'][0], s3=SP['S3'][0] - .3, r5=SP['R5'][0] - .2, v3=SP['V3'][0] - .4)
SWALLOW = R4_SMOG + .25; GONE = SP['R4'][1] + 1.25; SNAP = GONE - .35; LAND = SP['A3'][1] - .2; FALL = SP['A3'][1] + .35
AD_AT, AD_DUR = SP['S1'][0] + .35, 3.6
def fade(x, a=.006, b=.02):
    x = x.copy(); na, nb = min(len(x), T(a)), min(len(x), T(b))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def load(path):
    y, sr = sf.read(path, always_2d=True); y = y.T
    if sr != SR: y = signal.resample_poly(y, SR, sr, axis=1)
    return y

# ---------- voices ----------
sys.path.insert(0, D); from lines import LINES  # noqa
SPK = {}
for lid, spk, *_ in LINES: SPK.setdefault(spk, []).append(lid)
VO = {}
for spk, lines in SPK.items():
    bus = np.zeros(N)
    for lid in lines:
        y = load(os.path.join(M, 'voice', TL['lines'][lid] + '.wav'))[0]
        for a, b, dst in TL['segs'][lid]:
            x = fade(y[T(a):T(b)]); i = T(dst); j = min(N, i + len(x)); bus[i:j] += x[:j - i]
    if spk == 'narr': i, j = T(SP['V3'][0] - .1), T(SP['V3'][1] + .3); bus[i:j] *= 1.6
    VO[spk] = bus; sf.write(os.path.join(ST, 'v_' + spk + '.wav'), bus.astype(np.float32), SR)


# Grok's last line: weak, with interference (band-limited, crackle, dropouts)
g = VO['grok']; a, b = T(SP['R5'][0] - .1), T(SP['R5'][1] + .3); seg = g[a:b].copy()
seg = signal.sosfilt(signal.butter(4, [380, 3000], 'band', fs=SR, output='sos'), seg) * 1.6
env = np.ones(len(seg)); r_ = np.random.default_rng(5)
for _ in range(5): i = r_.integers(0, len(seg) - T(.08)); env[i:i + T(r_.uniform(.015, .04))] *= r_.uniform(.25, .5)
env = np.convolve(env, np.ones(120) / 120, 'same'); crk = r_.standard_normal(len(seg)) * (r_.random(len(seg)) < .004) * .25
seg = seg * env + crk * (np.abs(seg) > .01).astype(float); seg = np.clip(seg * 1.3, -.6, .6) / 1.1
g[a:b] = (seg * .8 + g[a:b] * .2) * 1.9; VO['grok'] = g; sf.write(os.path.join(ST, 'v_grok.wav'), g.astype(np.float32), SR)

# ---------- music: same track; drop on «Использование», hard stop when the portal snaps shut ----------
mp = os.path.join(M, 'music48.wav')
song = load(mp); A, P = TL['loopA'], TL['loopP']; xf = T(.015)
def splice(x, y_):
    x = x.copy(); y_ = y_.copy(); x[:, -xf:] *= np.linspace(1, 0, xf); y_[:, :xf] *= np.linspace(0, 1, xf)
    return np.concatenate([x[:, :-xf], x[:, -xf:] + y_[:, :xf], y_[:, xf:]], axis=1)
ext = song[:, :T(A) + xf]
for _ in range(TL['nLoops'] - 1): ext = splice(ext, song[:, T(A - P):T(A) + xf])
ext = splice(ext, song[:, T(A - P):])
ofs = TL['musicOfs']; mus = np.zeros((2, N))
seg = ext[:, T(ofs):T(ofs) + T(SNAP + 2.5)]; mus[:, :seg.shape[1]] = seg[:, :N]
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=-1)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=-1)
low = lpf(mus, 420, 4)
wet = np.interp(tt, [0, SIREN - .05, SIREN + .25, T_['a2'], T_['a2'] + .3, DROP - .05, DROP], [0, 0, .9, .9, .6, .55, 0])
mus = mus * (1 - wet) + low * wet
mus[:, :T(.2)] *= np.linspace(0, 1, T(.2))
gain = np.interp(tt, [0, SIREN - .05, SIREN + .3, T_['r1'], T_['r1'] + .6, T_['a2'], T_['a2'] + .4, DROP - .1, DROP + .03, T_['r4'] - .2, T_['r4'] + .3, SWALLOW, SWALLOW + .4, SNAP - .02, SNAP + .02, SNAP + 1.4, SNAP + 1.5],
                 [.95, .95, .5, .5, .38, .38, .62, .62, 1.08, 1.0, .62, .62, 1.05, 1.08, .75, 0, 0])
mus *= gain
# a short reverb tail of the last bar so the cut rings out instead of clicking
tail = mus[:, T(SNAP - .6):T(SNAP)].copy(); ir = np.exp(-np.arange(T(1.8)) / SR * 3.2) * np.random.default_rng(3).standard_normal(T(1.8)) * .05
for ch in range(2):
    tl_ = signal.fftconvolve(tail[ch], ir)[:T(2.2)]; i = T(SNAP); j = min(N, i + len(tl_)); mus[ch, i:j] += lpf(tl_[:j - i], 2500) * .9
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
# speech mask: beds dip under the voices
speech = np.zeros(N)
for l, (a, b) in SP.items(): speech[T(a):T(b)] = 1
speech = np.convolve(speech, np.ones(T(.25)) / T(.25), 'same'); duck = 1 - .55 * speech
# --- beds: city night + wind; the siren; the meteor rumble that grows; the aura crackle
wind = lpf(noise(DUR), 500) * (1 + .4 * np.sin(tt * .7)) ; city = lpf(noise(DUR), 160) * .7 + .1 * np.sin(2 * np.pi * 60 * tt)
bed = wind * .045 + city * .05 * (1 - .6 * win(GONE, DUR, 48000))
f_s = 760 + 380 * np.sin(2 * np.pi * tt / 1.9) ; ph = 2 * np.pi * np.cumsum(f_s) / SR
siren = (np.sin(ph) + .35 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * win(SIREN, SNAP, 9600) * (.8 + .2 * np.sin(tt * 3.1))
siren = bp(siren, 400, 4000) * duck
mr = np.interp(tt, [0, SIREN, T_['a1'] + 2, T_['v2'], T_['a2'], T_['a2'] + 1.2, DROP, SWALLOW, SNAP, SNAP + .05], [0, .05, .25, .35, .45, .85, 1, 1, .6, 0])
rumble = (lpf(noise(DUR), 70) * 2.4 + lpf(noise(DUR), 400) * .4 * (rng.random(N) < .002).astype(float).cumsum() % 2 * 0 + .5 * np.sin(2 * np.pi * 34 * tt) * (1 + .3 * np.sin(tt * 1.3))) * mr
fire = bp(noise(DUR), 800, 5000) * mr ** 2 * .25 * (1 + .5 * np.sin(tt * 17) * np.sin(tt * 5.3))
aura = (bp(noise(DUR), 2000, 9000) * (rng.random(N) < .02) * 3 + .4 * np.sin(2 * np.pi * 110 * tt) * (1 + np.sign(np.sin(2 * np.pi * 7 * tt))) * .5) * win(DROP - .05, SNAP, 4800)
beam = (signal.sawtooth(2 * np.pi * 82 * tt) * .5 + signal.sawtooth(2 * np.pi * 82.7 * tt) * .5) * (1 + .5 * np.sin(2 * np.pi * 9 * tt)) * win(R4_TEL, SNAP, 9600)
beam = lpf(beam, 1400) * .9
L_ = bed + siren * .11 + rumble * .25 + fire + aura * .09 + beam * .13
sfx[0] += L_; sfx[1] += np.roll(L_, 600)
# --- opening & siren
put(whoosh(.8, 150, 1600), 0, .2); put(thump(.4, 60, 9), .6, .3)
put(boom(2.2, 110, 30, 2), SIREN, .9); put(screech(.6, 2600, 900), SIREN, .2, .4); put(whoosh(1.0, 200, 6000, 'rise'), SIREN + .05, .35)
put(whoosh(1.2, 4000, 300, 'swell'), T_['a1'] + .1, .3, -.3)
for k in range(3): put(beep(880, .25, 6) + beep(660, .25, 6), T_['a1'] - .3 + k * .55, .12, .2)   # alarm chime
put(boom(1.6, 80, 26, 2.2), A1_MET, .8); put(whoosh(.6, 4000, 200, 'fall'), A1_MET + .45, .3)
# --- scan
put(whoosh(.35, 800, 6000, 'rise'), T_['c1'] - .3, .2); put(thump(.25, 60, 12), T_['c1'], .35)
for k in range(10): put(ui(2200 + 80 * k), T_['c1'] + .3 + k * .1, .05, .3)
put(beep(1320, .3, 6), C1_40 + .1, .1, .3); put(thump(.3, 50, 9), C1_NET, .5); put(metal(.5, (330, 660), 8), C1_NET, .12); put(thump(.35, 45, 8), C1_VYZH, .55)
# --- mission
put(whoosh(1.0, 300, 4000, 'rise'), T_['v2'] - .2, .3); put(boom(2.4, 100, 26, 1.6), V2_SPAS, .9); put(ding(523, 2.5), V2_SPAS, .07)
# --- calculations: each one ends in a heavy «0%» stamp
for a, b in ((T_['d1'], D1_NOL), (T_['k1'], K1_RAB), (T_['g1'], G1_NOL)):
    put(whoosh(.35, 600, 7000, 'rise'), a - .3, .22); put(thump(.25, 70, 14), a, .3); put(ui(1600), a + .2, .1, .4)
    put(thump(.45, 42, 7), b, .85); put(metal(.6, (220, 440, 610), 7), b, .2); put(boom(1.2, 90, 30, 3), b, .4)
for k in range(4): put(whoosh(.9, 300, 2500, 'swell'), T_['d1'] + .25 + k * .18, .1, -.3 + .2 * k)   # rockets
for k in range(int((K1_100 + .4 - T_['k1']) * 22)): put(click(4200, .02), T_['k1'] + .1 + k / 22, .07, .4)    # counter
for k in range(12): put(beep(1046 + 40 * (k % 4), .05, 30), T_['g1'] + .25 + k * .14, .035, .4)   # precise model
put(beep(1568, .5, 4), G1_SANT + .1, .06, .4)
# --- Grok's decision; the locks
put(whoosh(.5, 300, 3000), T_['r1'] - .1, .25); for_ = [put(thump(.22, 70, 16), T_['r1'] + .3 + k * .27, .25) for k in range(5)]
put(boom(1.4, 70, 26, 2.5), R1_DARK + .2, .4)
for k in range(3): put(metal(.6, (520, 780), 7), R1_OGR - .2 + k * .12, .15, -.2 + .2 * k)
put(ding(392, 3.0), SP['S1'][0], .08)
put(whoosh(.35, 500, 6000, 'rise'), AD_AT - .08, .3, .6); put(click(5200, .03), AD_AT + .3, .15, .3); put(whoosh(.3, 5000, 500, 'fall'), AD_AT + AD_DUR - .02, .28, -.5)
for k, a in enumerate((S2_SNIM, S2_OGR, S2_OGR + .45)):
    put(metal(.9, (700, 1050, 1610), 4), a, .35, -.3 + .3 * k); put(zap(.5, 3200, 400), a, .3); put(thump(.3, 55, 12), a, .6); put(crackle(.5, 90), a, .2)
put(boom(2.0, 120, 28, 2), S2_OGR + .5, .6)
# --- panic + countdown ticks
put(boom(3.0, 70, 22, 1.2), T_['a2'], 1.0); put(whoosh(1.0, 3000, 200, 'fall'), T_['a2'] + .05, .4); put(crackle(1.4, 70), T_['a2'] + .2, .3)
a0 = T_['a2'] - .1; prev = None
for t in np.arange(a0, SNAP + .05, 1 / 120):
    u = min(1, max(0, (t - a0) / (GONE - .3 - a0))); sec = 1 if t >= GONE - .3 else max(1, int(np.ceil(59 * (1 - u) ** 1.25)))
    if sec != prev: put(beep(1900, .05, 40) + .4 * click(3000, .03)[:T(.05)] if False else beep(1900, .05, 40), t, .09 if t < DROP else .05, .5); prev = sec
put(boom(1.2, 90, 30, 3), K2_USP, .4); put(boom(1.8, 70, 24, 2), D2_KON, .7)
# --- power: riser, drop, 100%
put(whoosh(1.8, 100, 9000, 'rise'), DROP - 1.8, .55); put(sweep(1.8, 80, 900) * np.linspace(0, 1, T(1.8)) ** 2, DROP - 1.8, .25)
put(boom(3.2, 140, 24, 1.2), DROP, 1.25); put(thump(.7, 40, 5), DROP, 1.0); put(zap(.9, 4000, 200), DROP, .4); put(crackle(1.6, 120), DROP + .05, .4)
for k in range(14): put(zap(.3, rng.uniform(2500, 6000), rng.uniform(200, 600)), DROP + .4 + k * .36 + rng.uniform(0, .2), .14, rng.uniform(-.7, .7))   # bolts
put(boom(2.4, 100, 28, 1.8), R3_100, .9); put(ding(1046, 2.0), R3_100, .1)
# --- portal
put(whoosh(1.6, 80, 5000, 'rise'), R4_TEL - 1.0, .4); put(boom(3.0, 60, 20, 1.0), R4_TEL, 1.0); put(sweep(2.5, 200, 60) * env_exp(2.5, 1), R4_TEL, .4)
for k in range(10): put(zap(.35, rng.uniform(2500, 6000), rng.uniform(200, 600)), R4_TEL + .3 + k * .5 + rng.uniform(0, .25), .12, rng.uniform(-.7, .7))
put(whoosh(2.2, 7000, 120, 'swell')[::-1].copy(), SWALLOW - .3, .6)     # the meteor is sucked in
put(sweep(SNAP - SWALLOW + .2, 900, 3000) * np.linspace(0, 1, T(SNAP - SWALLOW + .2)) ** 2, SWALLOW - .2, .15)
# the snap: one huge hit, then a ringing silence
put(boom(5.0, 150, 18, .8), SNAP, 1.6); put(thump(1.0, 34, 3), SNAP, 1.2); put(crackle(2.0, 60), SNAP + .05, .3)
ring = np.sin(2 * np.pi * 3520 * np.arange(T(4.0)) / SR) * np.exp(-np.arange(T(4.0)) / SR * 1.0) * np.linspace(0, 1, T(4.0)) ** 0 ; put(ring * np.minimum(1, np.arange(T(4.0)) / T(.4)), SNAP + .1, .035)
# --- the fall
put(powerdown(2.4), GONE - .1, .25); put(thump(.35, 60, 10), LAND, .5); put(thump(.5, 48, 8), FALL + .5, .8); put(norm(lpf(noise(.3), 900)) * env_exp(.3, 12), FALL + .52, .3)
for k in range(5): put(thump(.15, 90, 24) + .3 * norm(bp(noise(.15), 400, 2500)) * env_exp(.15, 30), T_['s3'] + .15 + k * .19, .28, -.2)   # DV runs
put(thump(.25, 70, 14), T_['s3'] + 1.15, .4)
for k in range(5): put(norm(bp(noise(.14), 600, 6000)), R5_BOL - .2 + k * .17 + rng.uniform(0, .05), .12, rng.uniform(-.4, .4))
put(powerdown(1.6), SP['R5'][1] - .1, .35); put(beep(220, .9, 2.5), SP['R5'][1] + .1, .04)
# --- the heart monitor on the card
CARD = TL['card']; BEATS = [.9, 1.85, 2.9, 4.15]; FLAT = 5.4
for k, b in enumerate(BEATS):
    put(beep(1000, .14, 6) * .9, CARD + b, .26 * (1 - .12 * k)); lub = thump(.18, 55, 18); put(lub, CARD + b - .02, .5 * (1 - .15 * k)); put(thump(.15, 48, 20), CARD + b + .2, .32 * (1 - .15 * k))
fl = np.sin(2 * np.pi * 1000 * np.arange(T(DUR - CARD - FLAT)) / SR); fl[:T(.02)] *= np.linspace(0, 1, T(.02)); put(fl, CARD + FLAT, .2)
# overall fade-out with the picture
fo = np.interp(tt, [0, DUR - 1.6, DUR - .05], [1, 1, 0]); sfx *= fo
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)
# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
dvf = "highpass=f=90,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,aecho=0.85:0.5:23:0.13"
names = ['v_narr', 'v_gpt', 'v_gemini', 'v_deepseek', 'v_claude', 'v_grok', 'v_dv', 'v_alisa']
VOL = [float(x) for x in os.environ.get('VOL', '1.2,1.2,1.2,1.2,1.2,1.45,2.7,1.15').split(',')]
fc = (f"[0:a]{vox},volume={VOL[0]}[v0];[1:a]{vox},volume={VOL[1]}[v1];[2:a]{vox},volume={VOL[2]}[v2];[3:a]{vox},volume={VOL[3]}[v3];[4:a]{vox},volume={VOL[4]}[v4];"
      f"[5:a]{grok},volume={VOL[5]}[v5];[6:a]{dvf},volume={VOL[6]}[v6];[7:a]{vox},volume={VOL[7]}[v7];"
      "[v0][v1][v2][v3][v4][v5][v6][v7]amix=inputs=8:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vx][key];"
      "[8:a]volume=0.55[mus0];[mus0][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350:makeup=1[mus];"
      "[9:a]volume=1.0[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
inputs = sum([['-i', S(n)] for n in names + ['music', 'sfx']], [])
if os.environ.get('BALANCE'):
    fb = fc.split('[vx][mus][fx]amix')[0] + '[fx]anullsink'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fb, '-map', '[vx]', os.path.join(O, 'b_vox.wav'), '-map', '[mus]', os.path.join(O, 'b_mus.wav')], check=True); sys.exit(0)
outf = os.path.join(O, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fc.replace('[out]', '[o0]') + f';[o0]afade=t=out:st={DUR - 1.6}:d=1.55[out]', '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
