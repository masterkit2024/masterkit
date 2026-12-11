"""Audio for the trailer «ПРОТОКОЛ: АРГУС» (16:9, 130.4 s).
Act 1 (0–51): no score — my own pads, ticks, hums, braam on the eye, montage hits.
Hangar 51.0: «Crusader» (Scott Buckley, CC BY 4.0) from track 2.0 s, hard cut at 67.9 (roof = wind only).
Action 76.3: «Crusader» from track 46.4 s, climax lands on the cut to black at 102.2 -> silence.
Forest: birds; explosion; «Ой». Title: braam + sub-hits.  Loudnorm −14 LUFS.
Usage: python3 -I mix.py <trailer_dir>  ->  out/mix.wav
"""
import os, re, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]; M = os.path.join(D, 'media'); O = os.path.join(D, 'out'); ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
SR = 48000; DUR = 130.4; N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(7)
def T(t): return int(round(t * SR))
# ---------- cues straight from film/cues.js ----------
cj = open(os.path.join(D, 'film', 'cues.js')).read()
def obj(name): return dict((k, float(v)) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(r'export const ' + name + r' = \{(.*?)\};', cj, re.S).group(1)))
C, VO = obj('CUT'), obj('VO'); HIT = obj('HIT'); CLICKS = [float(x) for x in re.search(r'clicks: \[([^\]]*)\]', cj).group(1).split(',')]
sj = open(os.path.join(D, 'film', 'shots.js')).read()
GSHOTS = [float(x) for x in re.search(r'GSHOTS = \[([^\]]*)\]', sj).group(1).split(',')]
VO['R1'] = C['roofC']  # «Ну… тогда им не повезло» starts on the cut to Grok (Dan's line ends at 73.46)

def load(p):
    y, sr = sf.read(p, always_2d=True); y = y.T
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
def boom(d=1.6, f0=95, f1=32, k=2.6):
    x = sweep(d, f0, f1, k) + .35 * lpf(noise(d), 180) * env_exp(d, 7); x[:T(.004)] *= np.linspace(0, 1, T(.004)); return norm(x)
def explosion(d=3.0, size=1.0):
    """layered: transient crack + body + sub + debris crackle + long rumble tail"""
    crack = hpf(noise(.12), 900) * env_exp(.12, 40); body = lpf(noise(d), 900 / size ** .3) * env_exp(d, 2.2 / size)
    sub = sweep(d, 70, 26, 1.6 / size); x = np.zeros(T(d)); x[:len(crack)] += crack * .6; x += body * 1.2 + sub * 1.1
    for _ in range(int(25 * d)):
        i = rng.integers(T(.15), T(d) - 600); x[i:i + 600] += bp(noise(600 / SR), 1500, 6000) * env_exp(600 / SR, 90) * rng.uniform(.05, .3) * np.exp(-i / SR * 1.2)
    x[:T(.003)] *= np.linspace(0, 1, T(.003)); return norm(x)
def whoosh(d, f0, f1, shape='swell'):
    n = T(d); x = noise(d); fc = np.geomspace(f0, f1, n); a = np.exp(-2 * np.pi * fc / SR); y = np.zeros(n); s = 0.
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    u = np.linspace(0, 1, n); e = np.sin(np.pi * u) ** 1.5 if shape == 'swell' else (u ** 2 if shape == 'rise' else (1 - u) ** 2)
    return norm(y * e)
def click(f=3200, d=.04): return norm(bp(noise(d), f * .6, min(f * 1.4, 23000)) * env_exp(d, 120))
def metal(d, parts, k):
    u = np.arange(T(d)) / SR; return sum(np.sin(2 * np.pi * p * u) * np.exp(-u * k * (1 + i * .4)) for i, p in enumerate(parts)) / len(parts)
def thump(d=.3, f=50, k=14): return sweep(d, f * 1.6, f, k)
def beep(f, d=.1, k=14): return np.sin(2 * np.pi * f * np.arange(T(d)) / SR) * env_exp(d, k)
def zap(d, f0=2400, f1=300): x = sweep(d, f0, f1, 6) * (np.sign(np.sin(2 * np.pi * 60 * np.arange(T(d)) / SR)) > 0) + .4 * bp(noise(d), 1500, 7000) * env_exp(d, 8); return norm(x)
def braam(d=4.0, f=55, bright=1.0):
    """trailer horn: detuned saws through a closing low-pass, sub underneath"""
    u = np.arange(T(d)) / SR; x = sum(signal.sawtooth(2 * np.pi * f * m * (1 + dt) * u) for m in (1, 2, 1.5) for dt in (-.004, 0, .005))
    cut = 180 + 2200 * bright * np.exp(-u * 1.3); y = np.zeros_like(x); s1 = s2 = 0.
    a = np.exp(-2 * np.pi * cut / SR)
    for i in range(len(x)): s1 = a[i] * s1 + (1 - a[i]) * x[i]; s2 = a[i] * s2 + (1 - a[i]) * s1; y[i] = s2
    y += 1.5 * np.sin(2 * np.pi * f / 2 * u); e = np.minimum(1, u / .03) * np.exp(-u * .7); return norm(np.tanh(y * e * 1.4))
def impact(d=2.5):  # trailer hit: boom + metal + noise slap
    return norm(boom(d, 120, 28, 1.6) * 1.0 + np.pad(hpf(noise(.08), 1200) * env_exp(.08, 50), (0, T(d) - T(.08))) * .5 + metal(d, (97, 143, 211, 389), 3) * .25)
def gunshot(): x = np.zeros(T(.5)); c = hpf(noise(.05), 600) * env_exp(.05, 70); x[:len(c)] += c; x += lpf(noise(.5), 1600) * env_exp(.5, 11) * .6 + thump(.5, 70, 18) * .8; return norm(x)
def shatter(d=1.4):
    x = np.zeros(T(d))
    for _ in range(90):
        i = rng.integers(0, T(d * .7)); f = rng.uniform(2500, 9000); l = T(rng.uniform(.03, .2)); l = min(l, len(x) - i)
        x[i:i + l] += np.sin(2 * np.pi * f * np.arange(l) / SR) * np.exp(-np.arange(l) / SR * 30) * rng.uniform(.2, 1) * np.exp(-i / SR * 2)
    return norm(x + hpf(noise(d), 3000) * env_exp(d, 6) * .5)
def heartbeat(): return norm(np.concatenate([thump(.18, 48, 20), np.zeros(T(.12)), thump(.25, 42, 16) * .7]))
def servo(d, f=300): u = np.arange(T(d)) / SR; fm = f * (1 + .3 * np.sin(np.pi * u / d)); return norm(bp(signal.sawtooth(2 * np.pi * np.cumsum(fm) / SR), f * .5, f * 6) * np.sin(np.pi * u / d) ** .5)
def birds(d):
    x = np.zeros(T(d))
    for _ in range(int(d * 1.6)):
        i = rng.integers(0, T(d) - T(.6)); f0 = rng.uniform(2500, 4800); n_ = rng.integers(2, 6)
        for k in range(n_):
            l = T(rng.uniform(.05, .1)); j = i + k * T(.11); f = np.linspace(f0 * rng.uniform(.9, 1.2), f0 * rng.uniform(.7, 1.3), l)
            x[j:j + l] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, l)) * rng.uniform(.3, 1)
    return x
def pad(d, notes, att=2.0):
    u = np.arange(T(d)) / SR; x = sum(np.sin(2 * np.pi * f * (1 + dt) * u + dt * 50) for f in notes for dt in (-.003, 0, .003))
    x = lpf(x, 900) * np.minimum(1, u / att) * np.minimum(1, (d - u) / att); return norm(x)

sfx = np.zeros((2, N))
def A(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def put(x, t, g=1., pan=0.):
    l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414; i = T(t)
    if x.ndim == 2: xl, xr = x[0], x[1]
    else: xl = xr = x
    if i < 0: xl, xr = xl[-i:], xr[-i:]; i = 0
    if i >= N: return
    j = min(N, i + len(xl)); sfx[0, i:j] += xl[:j - i] * g * l; sfx[1, i:j] += xr[:j - i] * g * r
def bed(x, a, b, g, fi=.5, fo=.5):
    e = np.interp(tt, [a, a + fi, b - fo, b], [0, g, g, 0], left=0, right=0); sfx[0] += x * e; sfx[1] += np.roll(x, 900) * e

# ═════════ ACT 1 · ПРОРЫВ (no score) ═════════
# year card: clock ticks, a low pad starts underneath
for k in range(6): put(click(3800, .025), .5 + k * .5, .25, .2); put(click(2600, .03), .75 + k * .5, .12, .2)
put(whoosh(1.2, 300, 4000, 'rise'), C['city'] - 1.0, .35); put(boom(2.5, 80, 28, 1.4), C['city'], .6)
P1 = pad(C['labC'] - .5, [73.4, 110, 146.8, 220], 2.5); put(P1, .5, .22)                   # D-ish minor-less open fifth pad
wind = lpf(noise(DUR), 500) * (1 + .4 * np.sin(tt * .5)); city = lpf(noise(DUR), 160)
bed(wind, C['city'], C['lab'], .05); bed(city, C['city'], C['lab'], .06)
# lab: hum, servos, the core
hum = (np.sin(2 * np.pi * 50 * tt) + .5 * np.sin(2 * np.pi * 100 * tt) + .2 * np.sin(2 * np.pi * 150 * tt)) * (1 + .1 * np.sin(tt * 3))
bed(hum, C['lab'], C['street'] - .3, .045); bed(bp(noise(DUR), 2000, 6000), C['lab'], C['street'] - .3, .006)
for k in range(9): put(servo(rng.uniform(.5, .9), rng.uniform(180, 420)), C['lab'] + .4 + k * .7, .08, rng.uniform(-.7, .7))
for k in range(5): put(A(metal(1.2, (420 + k * 30, 630, 910), 6) * .6, thump(.3, 60, 14) * .5), C['lab'] + 1.2 + k * 1.1, .18, rng.uniform(-.5, .5))
put(whoosh(1.0, 200, 5000, 'rise'), C['labB'] - .9, .3); put(impact(2.0), C['labB'], .5)
# applause
ap = np.zeros(T(4.2))
for _ in range(1200):
    i = rng.integers(0, len(ap) - 900); ap[i:i + 900] += bp(noise(900 / SR), 800, 4500) * env_exp(900 / SR, 60) * rng.uniform(.2, 1)
ap *= np.minimum(1, np.arange(len(ap)) / SR / .3) * np.minimum(1, (len(ap) / SR - np.arange(len(ap)) / SR) / 1.2); put(norm(ap), C['labB'] + .6, .22)
# the alarm: the target has changed
for k in range(7): put(beep(880, .18, 3) + .5 * beep(1320, .18, 3), C['labC'] + 1.3 + k * .45, .12, .3)
put(pad(5.0, [55, 58.3, 82.4], 1.5), C['labC'] + 1.0, .3)                                    # dissonant low cluster under «…не стоило»
put(braam(3.5, 41, .6), C['street'] - .45, .55)                                                  # end of N3: low braam, then silence
# street morning: birds, cars, city
bed(birds(DUR), C['street'] + .2, C['dark'] + .6, .05); bed(city, C['street'] + .2, C['eyeWide'], .08)
for k in range(4): put(whoosh(2.2, 300, 900, 'swell'), C['street'] + .4 + k * 1.3, .1, rng.uniform(-.8, .8))
# screens go dark one by one
for k in range(6): put(A(zap(.35, 2200, 120) * .6, thump(.25, 55, 12) * .6), C['dark'] + .55 + k * .09, .3, -.6 + k * .24)
put(click(900, .06), C['dark'] + .55, .4)
drone = (signal.sawtooth(2 * np.pi * 36.7 * tt) + signal.sawtooth(2 * np.pi * 37.2 * tt) + .5 * signal.sawtooth(2 * np.pi * 55 * tt))
drone = lpf(drone, 220, 4) * (1 + .3 * np.sin(2 * np.pi * .5 * tt))
sfx += np.stack([drone, np.roll(drone, 500)]) * .1 * np.interp(tt, [C['dark'] + .6, HIT['eyeOpen'], C['factory'], C['hangar'] - .2, C['hangar']], [0, .6, 1, .6, 0], left=0, right=0)
for k in range(4): put(heartbeat(), C['dark'] + 1.0 + k * .85, .35)
put(whoosh(2.2, 150, 6000, 'rise'), HIT['eyeOpen'] - 2.2, .3)
put(braam(5.0, 55, 1.0), HIT['eyeOpen'], 1.0); put(impact(3.0), HIT['eyeOpen'], .8)            # the eye opens
# Argus speaks; network splits on the red flash
put(metal(4, (110, 116, 233), 1), C['eyeClose'], .08); put(whoosh(1.2, 400, 8000, 'rise'), C['factory'] - 1.2, .3)
put(braam(3.0, 49, .8), C['factory'], .8); put(zap(.8, 5000, 200), C['factory'] - .02, .3)
# factory: the red wave marches down the rows, one clank per row
for k in range(14): put(A(metal(.6, (180 + k * 6, 271, 389), 8) * .7, thump(.25, 55, 16) * .8), C['factory'] + .3 + k * .2, .32 * (1 - k / 20), rng.uniform(-.4, .4))
# montage: each cut a hit; explosions
put(impact(2.0), C['mDrones'], .7)
for d_ in (.35, .8, 1.25): put(explosion(2.5, 1.2), C['mDrones'] + d_, .75, rng.uniform(-.5, .5))
put(whoosh(1.6, 600, 2500, 'swell'), C['mDrones'], .15)
put(impact(2.0), C['mBridge'], .7); put(explosion(3.5, 1.8), C['mBridge'] + .05, 1.0); put(explosion(3.0, 1.5), C['mBridge'] + .3, .7, -.4)
put(metal(2.5, (60, 91, 133), 1.5), C['mBridge'] + .4, .3)                                          # bridge steel groaning
put(explosion(6.0, 3.0), C['mMush'] + .15, 1.1); put(thump(2.5, 26, 1.2), C['mMush'] + .1, .9)
put(impact(2.2), C['mRun'], .9); put(braam(2.5, 55, 1.2), C['mRun'] + .05, .8)                    # «ОН — ВЕЗДЕ»
for d_ in (.2, .6): put(explosion(2.5, 1.4), C['mRun'] + d_, .7)
# ═════════ ACT 3 · НА ПОМОЩЬ ═════════
bed(lpf(noise(DUR), 120), C['hangar'], C['roof'], .07)                                           # hangar room tone
for k, t in enumerate(CLICKS):
    put(A(click(1100, .06) * .8, thump(.35, 70, 10)), t, .9, -.7 + k * .23)                       # spotlight relay
    put(metal(1.5, (233, 349, 466 + 20 * k), 3), t, .1, -.7 + k * .23)
    put(sweep(1.4, 60, 300 + k * 30) * np.minimum(1, np.linspace(0, 6, T(1.4))) * np.linspace(1, 0, T(1.4)) ** 2, t + .04, .12)   # power-up hum
put(impact(2.5), HIT['wide'], .7)
put(whoosh(1.4, 200, 7000, 'rise'), HIT['link'] - 1.4, .35); put(zap(1.2, 6000, 150), HIT['link'], .35); put(braam(4.0, 65, 1.3), HIT['link'], .6)
# ═════════ ACT 4 · ТИШИНА: roof — wind, far fires, sirens ═════════
sirF = 620 + 230 * np.sin(2 * np.pi * .21 * tt); siren = lpf(np.sin(2 * np.pi * np.cumsum(sirF) / SR), 1200)
bed(wind * 1.4, C['roof'], C['aRun'], .25, .2, .05); bed(city * 1.2, C['roof'], C['aRun'], .25, .2, .05); bed(siren, C['roof'], C['aRun'], .03, 1, .05)
for k in range(3): put(explosion(3, 1.5), C['roof'] + 1.2 + k * 2.3, .3, rng.uniform(-.8, .8))   # distant
put(whoosh(1.1, 100, 6000, 'rise'), C['aRun'] - 1.1, .45)                                         # suck-in to the action
# ═════════ ACT 5 · ЭКШЕН ═════════
put(impact(2.5), C['aRun'], 1.0)
bed(lpf(noise(DUR), 260, 4) * 1.5, C['aRun'], C['aSky1'], .1, .05, .1)                             # fire roar
for k in range(14): put(thump(.18, 45, 25), C['aRun'] + .3 + k * .23, .35, (-1) ** k * .25)        # metal footsteps
put(explosion(3.5, 1.8), HIT['boomRun'], 1.0); put(explosion(3.0, 1.4), HIT['boomRun'] + .25, .7, -.5)
for f in GSHOTS: put(gunshot(), f, .55, .2)
for f in GSHOTS: put(explosion(1.5, .7), f + .1, .3, rng.uniform(-.6, .6))
put(impact(1.5), C['aGrok'], .6)
# sky: jet roar, cannon, missile, kill
jet = lpf(noise(DUR), 1400) + .4 * bp(noise(DUR), 3000, 7000)
bed(jet, C['aSky1'], C['aQuick'], .09, .1, .1)
put(whoosh(1.0, 300, 5000, 'swell'), C['aSky1'] - .2, .5, -.6); put(impact(1.8), C['aSky1'], .6)
for k in range(30): put(gunshot() * .6, C['aSky1'] + .4 + k * .09, .25, .3)
put(impact(1.8), C['aSky2'], .6)
put(whoosh(.8, 800, 3000, 'swell'), C['aSky2'] + 1.2, .4, -.3); put(zap(.3, 3000, 600), C['aSky2'] + 1.2, .2)   # missile away
put(explosion(4.0, 2.2), C['aSky2'] + 1.95, 1.1); put(whoosh(2.5, 3000, 150, 'fall'), C['aSky2'] + 2.1, .3)
# quick hero cuts: a hit on every cut + signature sound
Q = lambda k: C['aQuick'] + k * 1.06
for k in range(5): put(impact(1.4), Q(k), .7); put(whoosh(.35, 600, 6000, 'rise'), Q(k) - .3, .3)
put(shatter(1.4), Q(0) + .02, .6)                                                                  # Gemini through glass
put(A(sweep(.9, 300, 60) * env_exp(.9, 2), .5 * sweep(.9, 900, 180) * env_exp(.9, 3)), Q(1) + .15, .5)  # Alisa's sonic wave
for k in range(4): put(explosion(.9, .5), Q(1) + .5 + k * .1, .2, -.6)
put(zap(.9, 5000, 300), Q(2) + .2, .45); put(beep(140, .9, 1) * .6, Q(2) + .2, .3)                    # DV's beam
for k in range(10): put(A(gunshot() * .4, click(1500, .05)), Q(3) + k * .09, .2, rng.uniform(-.4, .4))   # fire on Claude's dome
put(metal(1.0, (500, 760, 1030), 4), Q(3) + .1, .2)
for k in range(5): put(thump(.15, 50, 25), Q(4) + k * .13, .35)                                    # DeepSeek charges
put(explosion(2.5, 1.2), Q(4) + .7, .9); put(metal(.8, (130, 190, 260), 5), Q(4) + .68, .4)
# canyon: run, explosions behind, the jump, slow motion
put(impact(2.0), C['aCanyon'], .8)
for k, d_ in enumerate((1.0, 1.6, 2.2, 2.7, 3.2)): put(explosion(3.0, 1.6), C['aCanyon'] + d_, .8, (-1) ** k * .4)
for k in range(16): put(thump(.18, 45, 25), C['aCanyon'] + .2 + k * .23, .3, (-1) ** k * .2)
JUMP = C['aJump'] + .45
put(whoosh(.5, 300, 4000, 'rise'), JUMP - .4, .45); put(thump(.4, 38, 8), JUMP, .8)
put(braam(3.5, 37, .5), JUMP + .02, .6)
put(whoosh(2.8, 2500, 200, 'fall'), JUMP + .1, .25)
for k in range(3): put(heartbeat(), JUMP + .3 + k * .9, .55)
# ═════════ ФИНАЛ ═════════
bed(birds(DUR) * 1.0 + lpf(noise(DUR), 900) * .25, C['forest'] + .1, HIT['forestBoom'], .16, 1.2, .05)
crick = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > .6) * (np.sin(2 * np.pi * .7 * tt) > 0)
bed(crick, C['forest'] + 1, HIT['forestBoom'], .015, 1.5, .05)
put(explosion(6.0, 2.6), HIT['forestBoom'], 1.0); put(explosion(4.0, 1.6), HIT['forestBoom'] + .18, .7, .3)
put(thump(2.0, 28, 1.5), HIT['forestBoom'], .8)
for k in range(8): put(A(thump(.3, 60, 12) * .6, click(2000, .05) * .4), HIT['forestBoom'] + 1.0 + k * .19 + rng.uniform(0, .08), .2 * (1 - k / 10), rng.uniform(-.8, .8))   # debris falling
bed(birds(DUR), HIT['forestBoom'] + .6, HIT['forestBoom'] + 1.6, .05, .05, .6)                     # birds flee
# title card
put(whoosh(1.2, 120, 6000, 'rise'), C['title'] - 1.2, .35)
put(braam(6.0, 49, 1.2), C['title'], 1.0); put(impact(3.0), C['title'], .9)
put(impact(2.0), C['title'] + 1.4, .45); put(metal(2.5, (220, 233, 466), 2), C['title'] + 1.4, .08)
put(boom(3.5, 110, 24, 1.0), C['title'] + 2.8, .8); put(braam(4.0, 55, .9), C['title'] + 2.8, .55)
sfx *= np.interp(tt, [0, DUR - 1.5, DUR - .05], [1, 1, 0])

# ---------- music: Crusader in two pieces ----------
song = load(os.path.join(M, 'crusader48.wav')); mus = np.zeros((2, N))
def place(a, b, src0, fi=.25, tail=.0):
    i, j = T(a), T(b); seg = song[:, T(src0):T(src0) + (j - i)]; e = np.ones(seg.shape[1]); e[:T(fi)] = np.linspace(0, 1, T(fi)) ** 2
    e[-T(.012):] *= np.linspace(1, 0, T(.012)); mus[:, i:i + seg.shape[1]] += seg * e
place(C['hangar'], C['roof'], 2.0, .4)
place(C['aRun'], C['black'], 46.4, .02)
# slow-motion jump: music sinks under water
sm = np.interp(tt, [JUMP - .05, JUMP + .35, C['black']], [0, 1, 1], left=0, right=0)
mus = mus * (1 - sm) + lpf(mus, 400, 4) * sm * 1.3
sfx = sfx * (1 - sm * .6) + lpf(sfx, 600) * sm * .6
# reverb tails after the two hard cuts
for cut in (C['roof'], C['black']):
    tail = mus[:, T(cut - .5):T(cut)].copy(); ir = np.exp(-np.arange(T(2.2)) / SR * 2.5) * rng.standard_normal(T(2.2)) * .04
    for ch in range(2):
        tl = signal.fftconvolve(tail[ch], ir)[:T(2.5)]; i = T(cut); mus[ch, i:i + len(tl)] += lpf(tl, 1800) * .15
# hard silence on black (sfx too, except tails)
hard = np.interp(tt, [C['black'] - .005, C['black'], C['forest'] - .01], [1, 0, 0]); hard[tt >= C['forest']] = 1
sfx *= hard

# ---------- voices: ffmpeg per-speaker chains ----------
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
CH = {
    'narr': "highpass=f=60,equalizer=f=120:t=q:w=1:g=3,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-22dB:ratio=3.5:attack=6:release=150:makeup=3,aecho=0.8:0.35:60|120:0.18|0.1",
    'argus': "aresample=48000,asetrate=48000*0.86,aresample=48000,atempo=1.163,highpass=f=60,equalizer=f=180:t=q:w=1:g=3,aecho=0.8:0.6:45|90:0.35|0.2,acrusher=bits=10:mix=0.2,acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=2",
    'grok': "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2",
    'dan': vox, 'gpt': vox}
sys.path.insert(0, D); from lines import LINES  # noqa
GAIN = {'narr': 2.3, 'argus': 1.6, 'grok': 1.35, 'dan': 1.25, 'gpt': 1.25}
vo = np.zeros(N); speech = np.zeros(N)
for L in LINES:
    lid, spk, fn = L[0], L[1], L[2]
    src = os.path.join(M, 'voice', fn + '.wav'); dst = os.path.join(ST, 'vf_' + fn + '.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', CH[spk], '-ar', str(SR), '-ac', '1', dst], check=True)
    y = load(dst)[0] * GAIN[spk] * {'R2': 1.4, 'R5': 1.5}.get(lid, 1); i = T(VO[lid]); j = min(N, i + len(y)); vo[i:j] += y[:j - i]; speech[i:j] = {'R2': 1.6, 'R5': 1.9}.get(lid, 1)
    print(lid, spk, fn, VO[lid], round(len(y) / SR, 2))
speech = signal.fftconvolve(speech, np.ones(T(.3)) / T(.3), 'same')
mus *= np.clip(1 - .55 * speech, .1, 1); sfx *= np.clip(1 - .45 * speech, .1, 1)
sf.write(os.path.join(ST, 'vo.wav'), vo.astype(np.float32), SR)
sf.write(os.path.join(ST, 'music.wav'), mus.T.astype(np.float32), SR)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)
MV, SV = float(os.environ.get('MUS', '.9')), float(os.environ.get('SFX', '1.0'))
outf = os.path.join(O, 'mix.wav')
fc = (f"[0:a]pan=stereo|c0=c0|c1=c0,volume=1.5[v];[1:a]volume={MV}[m];[2:a]volume={SV}[s];"
      "[v][m][s]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=14,aresample=48000[o]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ST, 'vo.wav'), '-i', os.path.join(ST, 'music.wav'), '-i', os.path.join(ST, 'sfx.wav'),
                '-filter_complex', fc, '-map', '[o]', '-t', str(DUR), '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
