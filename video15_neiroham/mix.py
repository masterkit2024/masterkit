"""№15 audio: voices + ep1 song (hook & Grok replay) + synthesized lo-fi beat under Нейрохам + SFX -> out/mix.wav (loudnorm -14).
Usage: python3 mix.py"""
import json, os, re, subprocess
import numpy as np, soundfile as sf
from scipy import signal
D = os.path.dirname(os.path.abspath(__file__)); M, O = os.path.join(D, 'media'), os.path.join(D, 'out'); os.makedirs(O, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(15); tt = np.arange(N) / SR
SP = TL['speak']
def T(t): return int(round(t * SR))
nrm = lambda s: re.sub(r'[^а-яa-z0-9]', '', s.lower().replace('ё', 'е'))
def WT(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and nrm(w['text']) == nrm(text)][n]
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=-1)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=-1)
sfx = np.zeros((2, N))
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

# ---------- extra SFX ----------
def scratch(d=.45):  # record scratch: back-and-forth pitch on noisy saw
    u = np.arange(T(d)) / SR; f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.3 * u)) * np.exp(-u * 2)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * .5 + bp(noise(d), 800, 6000) * .8; return norm(bp(x, 200, 7000) * np.exp(-u * 3))
def pop(f=900): d = .09; u = np.arange(T(d)) / SR; return norm(np.sin(2 * np.pi * (f + 1400 * np.exp(-u * 60)) * u) * np.exp(-u * 45))
def msg(): return norm(pop(1200) + .6 * np.concatenate([np.zeros(T(.045)), pop(1700)])[:T(.09)])
def clap(): d = .2; return norm(bp(noise(d), 900, 4000) * (env_exp(d, 30) + .5 * np.roll(env_exp(d, 40), T(.012))))
def boing(d=.7, f0=180, f1=520): u = np.arange(T(d)) / SR; f = f0 + (f1 - f0) * u / d; return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 14 * u))) / SR) * np.exp(-u * 3))
def shing(): d = .6; return norm(metal(d, (2400, 3700, 5200, 7100), 5) + .5 * hpf(noise(d), 5000) * env_exp(d, 9))
def chew(): d = .12; return norm(bp(noise(d), 300, 2400) * env_exp(d, 30) + .3 * click(1500, .03)[:T(d)].tolist().__len__() * 0)
def modem(d=1.6):
    u = np.arange(T(d)) / SR; x = np.zeros(T(d)); segs = [(0, .25, 1200, 1200), (.25, .5, 2100, 2100), (.5, .9, 900, 2400), (.9, 1.6, 0, 0)]
    for a, b, f0, f1 in segs:
        m = (u >= a) & (u < b); f = f0 + (f1 - f0) * (u[m] - a) / (b - a)
        x[m] = np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 if f0 else bp(rng.standard_normal(m.sum()), 600, 4000) * (1 + np.sign(np.sin(2 * np.pi * 37 * u[m]))) * .4
    return norm(x)
def tapestop(d=.35): u = np.arange(T(d)) / SR; f = 220 * (1 - u / d) ** 2 + 30; return norm(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (1 - u / d))
def rewind(d): u = np.arange(T(d)) / SR; fm = 1300 + 800 * np.sin(2 * np.pi * 10 * u) + 900 * u / d; x = np.sin(2 * np.pi * np.cumsum(fm) / SR) * .4 + bp(noise(d), 1500, 7000) * .6; return norm(x * np.minimum(1, u / .04) * np.minimum(1, (d - u) / .06))
def lowbatt(): return np.concatenate([beep(1320, .12, 10), np.zeros(T(.05)), beep(990, .18, 8)])
def chime(): return norm(sum(ding(f, 1.2) * a for f, a in ((1568, 1), (2093, .7), (2637, .5))))
def chord(d=2.5, fs=(130.8, 164.8, 196, 261.6)):
    u = np.arange(T(d)) / SR; x = sum(signal.sawtooth(2 * np.pi * f * u) + signal.sawtooth(2 * np.pi * f * 1.004 * u) for f in fs); return norm(lpf(x, 2500) * np.minimum(1, u / .02) * np.exp(-u * 1.2))

# ---------- marks (mirror main.js) ----------
STOP = SP['G0'][1] + .12; REW0 = STOP + .22; REW1 = SP['H1'][0] - .22; LAND = SP['H1'][0] - .1
H1_ST = [WT('H1', 'Стоп'), WT('H1', 'Стопстопстоп')]
H2_POL, H2_RAD = WT('H2', 'полтыщи'), WT('H2', 'Радуйтесь')
H3_TRI, H3_SEK, H3_IGN = WT('H3', 'три'), WT('H3', 'секунду'), WT('H3', 'игнор')
H4_GOR, H4_GEN = WT('H4', 'гору'), WT('H4', 'гений')
FF1 = SP['H3'][0] - .45; FF2 = SP['R0'][0] - .55; GROK_DROP = FF2 + .5 + (29.0 - 28.62)
H5_NOG, H5_WF = WT('H5', 'ног'), WT('H5', 'Вайфаем'); H6_ZAR = WT('H6', 'зарядку')
CLIFF = SP['H7'][0] - .35
H7_NOZH, H7_EST, H7_REZ, H7_KOL, H7_SAD, H7_SPIN = WT('H7', 'Нож'), WT('H7', 'Есть'), WT('H7', 'Режем'), WT('H7', 'колбасу'), WT('H7', 'Садимся'), WT('H7', 'спину')
H9_VYT, HOME, H9_VYI, H9_NECH = WT('H9', 'вытаскиваю'), WT('H9', 'Всё') + .05, WT('H9', 'выиграю'), WT('H9', 'Нечестно')
CARD = TL['card']; H10_SAM, H10_GEN = WT('H10', 'самолёт'), WT('H10', 'Гении')
MSG_T = [SP[l][0] for l in SP if l not in ('N0', 'G0', 'R0', 'H10')]

# ---------- voices ----------
vox = np.zeros(N); nh = np.zeros(N)
for lid, (a, b) in SP.items():
    y = load(os.path.join(M, 'voice', TL['files'][lid] + '.wav'))[0]; i = T(a); j = min(N, i + len(y))
    (nh if TL['spk'][lid] == 'nh' else vox)[i:j] += y[:j - i]
sf.write(os.path.join(O, 'v_vox.wav'), vox.astype(np.float32), SR); sf.write(os.path.join(O, 'v_nh.wav'), nh.astype(np.float32), SR)

# ---------- music ----------
song = load(os.path.join(M, 'song.mp3')); mus = np.zeros((2, N))
def place(src0, dst0, dst1, g0=1, g1=1, fi=.3, fo=.05):
    i0, i1 = T(dst0), T(dst1); s0 = T(src0); seg = song[:, s0:s0 + (i1 - i0)].copy(); n = seg.shape[1]
    env = np.interp(np.arange(n) / SR, [0, fi, n / SR - fo, n / SR], [0, 1, 1, 0]) * np.linspace(g0, g1, n); mus[:, i0:i0 + n] += seg * env
# hook: song from 9.6 s so the build is under the question; tape-stop on STOP
place(9.6, 0, STOP, .55, .9, fi=1.2, fo=.02)
ts = mus[:, T(STOP - .02):T(STOP + .33)].copy(); n = ts.shape[1]; ph = np.cumsum(np.linspace(1, 0, n)); ph = ph / ph[-1] * n * .45
mus[:, T(STOP - .02):T(STOP - .02) + n] = np.stack([np.interp(ph, np.arange(n), ts[ch]) for ch in range(2)]) * np.linspace(1, 0, n)
# Grok replay: the ep1 drop (song 22.215) lands on «вцеплюсь»
place(22.215 - (GROK_DROP - FF2), FF2, SP['R0'][1] + .35, 1.0, 1.0, fi=.15, fo=.04)
# lo-fi beat under Нейрохам (92 bpm), quiet, stops for the Grok replay, the cliff close-up and the slam
bpm = 92; beat = 60 / bpm; L = int(16 * beat * SR); loop = np.zeros(L); bass = np.zeros(L); u = np.arange(L) / SR
def hit(buf, x, t0, g=1.): i = int(t0 * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
for b in range(16):
    t0 = b * beat
    if b % 4 in (0,) or b % 8 == 6.5: hit(loop, thump(.25, 55, 16), t0, 1.0)
    if b % 4 == 2: hit(loop, norm(bp(noise(.18), 300, 5000) * env_exp(.18, 22)), t0, .55)
    for h in (0, .5): hit(loop, norm(hpf(noise(.05), 7000) * env_exp(.05, 70)), t0 + h * beat, .18 if h else .25)
    if b % 8 == 3: hit(loop, thump(.25, 55, 16), t0 + beat * .5, .7)
notes = [(0, 65.4), (1.5, 65.4), (3, 82.4), (4, 73.4), (5.5, 73.4), (7, 98), (8, 87.3), (9.5, 87.3), (11, 110), (12, 98), (13.5, 98), (15, 82.4)]
for b, f in notes: d = beat * 1.2; x = np.sin(2 * np.pi * f * np.arange(T(d)) / SR) * env_exp(d, 4) + .3 * np.sin(4 * np.pi * f * np.arange(T(d)) / SR) * env_exp(d, 8); hit(bass, x, b * beat, .8)
mel = [(0, 784), (.75, 659), (1.5, 784), (3, 880), (4, 698), (4.75, 587), (5.5, 698), (7, 784), (8, 659), (8.75, 523), (9.5, 659), (11, 587), (12, 784), (13, 880), (14, 988), (15, 880)]
for b, f in mel: d = .35; x = (np.sin(2 * np.pi * f * np.arange(T(d)) / SR) + .25 * np.sin(2 * np.pi * f * 4 * np.arange(T(d)) / SR)) * env_exp(d, 14); hit(bass, x, b * beat, .22)
lp = np.tile(loop * .7 + bass * .8, int(DUR / (16 * beat)) + 2)[:N]
bg = np.zeros(N); a0 = LAND + .4
gate = np.interp(tt, [0, a0, a0 + .5, FF2 - .1, FF2, SP['R0'][1] + .3, SP['R0'][1] + .5, SP['H8'][0] - .1, SP['H8'][0], SP['H8'][1] + .1, SP['H8'][1] + .4, H9_VYI - .3, H9_VYI - .25, H9_VYI + .6, H9_VYI + 1.1, CARD, CARD + .1, DUR - 1, DUR],
                 [0, 0, 1, 1, 0, 0, 1, 1, .35, .35, 1, 1, 0, 0, 1, 1, 1.25, 1.25, 0])
bgL = lp * gate * .5; mus[0] += bgL; mus[1] += np.roll(bgL, 300)
sf.write(os.path.join(O, 'music.wav'), mus.T.astype(np.float32), SR)

# ---------- SFX ----------
wind = lpf(noise(DUR), 500) * (1 + .4 * np.sin(tt * .6)); wg = np.interp(tt, [0, .5, STOP, STOP + .05, CLIFF, CLIFF + .3, HOME, HOME + .2, DUR], [0, 1, 1, .25, .25, 1, 1, 0, 0])
sfx[0] += wind * wg * .05; sfx[1] += np.roll(wind, 900) * wg * .05
put(whoosh(1.2, 200, 2500, 'rise'), 5.0, .25); put(thump(.4, 50, 9), SP['N0'][0] + 4.95, .4)  # «срывается» / rope jerk
put(shing(), WT('N0', 'нож') - .05, .3)
put(scratch(), STOP - .03, .9); put(boom(1.2, 90, 30, 4), STOP, .5)
put(rewind(REW1 - REW0), REW0, .32)
put(whoosh(.5, 3000, 250, 'fall'), LAND - .5, .5); put(boom(1.8, 80, 26, 2.6), LAND, 1.0); put(bp(noise(.6), 300, 3000) * env_exp(.6, 6), LAND, .2)
for t in H1_ST: put(boom(.6, 120, 50, 9), t, .7); put(click(2400, .05), t, .3)
for t in MSG_T: put(msg(), t - .04, .32)
for k in range(6): put(pop(800 + k * 120), H2_POL - .15 + k * .16, .35, -.5 + .2 * k)
put(chime(), H2_RAD, .35); put(whoosh(.6, 500, 6000, 'rise'), H2_RAD - .5, .15)
put(pop(700), H3_TRI - .05, .35); put(pop(1100), H3_SEK - .1, .35); put(norm(bp(noise(.2), 900, 3000) * env_exp(.2, 12)), H3_SEK - .05, .25)  # snip
put(beep(440, .25, 6), H3_IGN - .1, .18); put(pop(600), H4_GOR - .25, .3)
put(boom(.8, 110, 40, 6), H4_GEN - .03, .7)
for k in range(4): put(clap(), H4_GEN + .1 + k * 2 * np.pi / 11 / 2 * 1.0, .35)
put(rewind(.5) * .6, FF1, .2); put(rewind(.5) * .6, FF2, .2)
put(boom(2.2, 90, 28, 2.2), GROK_DROP, .9)
put(scratch(.35), SP['H5'][0] - .45, .6); put(boing(.4, 300, 700), SP['H5'][0] - .35, .3)  # Нейрохам pops back
put(pop(500), H5_NOG, .4); put(modem(), H5_WF - .05, .28); put(lowbatt(), H6_ZAR - .1, .35); put(lowbatt(), H6_ZAR + .5, .25)
# cliff
put(whoosh(.6, 300, 4000, 'swell'), CLIFF - .25, .4)
put(click(3000, .04), H7_NOZH, .5); put(shing(), H7_NOZH + .05, .4)
put(heart(), H7_EST, .5); put(heart(), H7_EST + .55, .45)
put(norm(bp(noise(.25), 200, 2000) * env_exp(.25, 10)), H7_KOL, .5); put(pop(500), H7_KOL, .4)
for k in range(5): put(norm(bp(noise(.08), 400, 3000) * env_exp(.08, 40)), H7_KOL + .05 + k * .1, .25)
for k in range(30):
    t = H7_SAD + k * .24
    if t > SP['H9'][0] - .2: break
    if any(SP[l][0] - .05 < t < SP[l][1] for l in ('F1',)): continue
    put(norm(bp(noise(.07), 500, 3500) * env_exp(.07, 45)), t, .16)
put(boing(.8, 160, 520), H7_SPIN - .05, .35)
put(boom(.6, 110, 50, 8), SP['F1'][0], .5)
put(whoosh(.7, 200, 3500, 'rise'), H9_VYT - .05, .5); put(boom(1.2, 80, 30, 5), H9_VYT + .55, .7)
# home
put(whoosh(.5, 400, 3000, 'swell'), HOME - .2, .4)
for k in range(3): put(click(1800, .05), HOME + 1.2 + k * .5, .25)
put(whoosh(.5, 3000, 200, 'fall'), H9_VYI - .45, .45); put(boom(2.4, 70, 24, 1.8), H9_VYI, 1.1); put(chord(2.2), H9_VYI, .3)
for k in range(4): put(click(2600, .04), H9_VYI + .2 + k * .12, .25)
put(pop(450), H9_NECH, .35)
# card
put(whoosh(.6, 300, 5000, 'swell'), CARD - .3, .4); put(boom(1.6, 100, 30, 3), CARD, .7)
for k in range(3): put(pop(900 + k * 200), CARD + .25 + k * .14, .4)
put(whoosh(.5, 400, 4000, 'rise'), H10_SAM - .45, .3); put(boom(.8, 110, 40, 6), H10_GEN - .03, .6)
sf.write(os.path.join(O, 'sfx.wav'), sfx.T.astype(np.float32), SR)

# ---------- ffmpeg: voice chains, music ducked under voices, loudnorm ----------
fc = ('[0:a]highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,volume=1.25[nh];'
      '[1:a]highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,volume=1.15[vo];'
      '[nh][vo]amix=inputs=2:normalize=0,pan=stereo|c0=c0|c1=c0,asplit=2[vx][key];'
      '[2:a]volume=1.0[mu];[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=250[mud];'
      '[3:a]volume=1.0[fx];[vx][mud][fx]amix=inputs=3:normalize=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.2:LRA=11[out]')
outf = os.path.join(O, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(O, 'v_nh.wav'), '-i', os.path.join(O, 'v_vox.wav'), '-i', os.path.join(O, 'music.wav'), '-i', os.path.join(O, 'sfx.wav'),
                '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, round(len(y) / SR, 2), 'peak', round(float(np.abs(y).max()), 3))
