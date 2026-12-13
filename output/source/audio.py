#!/usr/bin/env python3
# Music + SFX + voice mix for «Всё начинается с одной капли». Writes mix.wav (48k stereo) + stems.
import sys, wave, numpy as np
SR = 48000; DUR = 57.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
C1, C2 = 1.2, 30.9
out_dir = sys.argv[1]

def rd(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    return a
def wr(p, x):
    x = np.clip(x, -1, 1); w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def S(t): return int(round(t * SR))
def tt(d): return np.arange(int(d * SR)) / SR
def add(buf, t0, x, g=1.0, pan=0.0):
    i = S(t0); x = x * g
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x)); x = x[:j - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:j, 0] += x * l * 1.414; buf[i:j, 1] += x * r * 1.414
def env(n, a, d, sus=1.0, rel=None):
    e = np.ones(n) * sus
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na) * (1 if sus == 1 else 1)
    if rel: nr = min(n, int(rel * SR)); e[-nr:] *= np.linspace(1, 0, nr)
    return e
def lp(x, fc):  # one-pole lowpass (fc can be array)
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def lp_fast(x, fc):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, fc, 'low', fs=SR, output='sos'), x)
def hp_fast(x, fc):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, fc, 'high', fs=SR, output='sos'), x)
def bp_fast(x, lo, hi):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)

# ------------------------------------------------ instruments
def pad_note(f, d, bright=1.0):
    t = tt(d); x = np.zeros_like(t)
    for det in (-0.004, 0.0, 0.0045):
        for h in range(1, 9):
            x += np.sin(2 * np.pi * f * (1 + det) * h * t + h * 1.3 + det * 900) / h ** (1.6 - .3 * bright)
    e = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 1.0).clip(0)
    return x * e * 0.06
def pluck(f, d=1.4, bright=1.0):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 18) * bright \
        + 0.15 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 9)
    x *= np.minimum(1, t / 0.003)
    return x * 0.35
def bell(f, d=2.5):
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 1.6), (.5, 2.76, 3), (.3, 5.4, 5), (.2, 8.9, 8)])
    return x * np.minimum(1, t / 0.002) * 0.3
def kick(d=0.45, g=1.0):
    t = tt(d); f = 45 + 95 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 7) + 0.3 * rng.standard_normal(len(t)) * np.exp(-t * 120)) * g * 0.9
def hat(d=0.06, g=1.0):
    x = hp_fast(rng.standard_normal(int(d * SR)), 7000); t = tt(d)
    return x * np.exp(-t * 70) * g * 0.25
def clap(g=1.0):
    d = 0.35; t = tt(d); n = bp_fast(rng.standard_normal(len(t)), 900, 5000)
    e = np.exp(-t * 18) + 0.6 * (np.exp(-np.maximum(0, t - .012) * 60) * (t > .012)) + .4 * (np.exp(-np.maximum(0, t - .024) * 60) * (t > .024))
    return (n * e * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .3) * g
def sub(f, d):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .05).clip(0) * 0.32
# ------------------------------------------------ sfx
def drip(g=1.0, f0=900, f1=2300, big=False):
    d = 0.5 if not big else 1.2; t = tt(d)
    f = f0 + (f1 - f0) * (1 - np.exp(-t * 60))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * (14 if not big else 7))
    x += 0.4 * bp_fast(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 60)
    if big: x += 0.5 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 9)
    return x * np.minimum(1, t / .001) * g * 0.5
def whoosh(d=0.6, f0=400, f1=4000, g=1.0, rev=False):
    t = tt(d); n = rng.standard_normal(len(t))
    # sweep via chunked bandpass
    out = np.zeros_like(n); ch = 1200
    for i in range(0, len(n), ch):
        u = i / len(n); fc = f0 * (f1 / f0) ** u
        seg = n[max(0, i - 400):i + ch]; y = bp_fast(seg, fc * .6, min(fc * 1.6, 20000))
        out[i:i + ch] = y[-len(n[i:i + ch]):]
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    if rev: e = (t / d) ** 2.5 * np.exp(-0)
    return out * e * g * 0.7
def boom(g=1.0, d=2.2):
    t = tt(d); f = 32 + 50 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    x += lp_fast(rng.standard_normal(len(t)), 300) * np.exp(-t * 5) * .6
    return x * g * .8
def tick(g=1.0, f=2400):
    t = tt(0.05); return np.sin(2 * np.pi * f * t) * np.exp(-t * 120) * g * .3
def pop(g=1.0, f=600):
    t = tt(0.18); ff = f * (1 + 1.5 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 25) * g * .4
def bubble(g=1.0, f=500):
    t = tt(0.12); ff = f * (1 + 2.5 * t / 0.12); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.sin(np.pi * t / .12) * g * .25
def noise_bed(d, lo, hi, g):
    return bp_fast(rng.standard_normal(int(d * SR)), lo, hi) * g
def squeak(d=0.6, g=1.0):
    t = tt(d); f = 900 + 500 * np.sin(t * 9) + 300 * t
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3
    x = bp_fast(x, 700, 4000)
    return x * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(t * 40)) * g * .2

# ------------------------------------------------ reverb (FFT conv with exp noise IR)
def reverb(x, dur=2.2, damp=3.0, mix=0.3):
    from scipy.signal import fftconvolve
    t = tt(dur); irL = rng.standard_normal(len(t)) * np.exp(-t * damp); irR = rng.standard_normal(len(t)) * np.exp(-t * damp)
    irL = lp_fast(irL, 6000); irR = lp_fast(irR, 6000)
    irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
    yl = fftconvolve(x[:, 0], irL)[:len(x)]; yr = fftconvolve(x[:, 1], irR)[:len(x)]
    return x * (1 - mix) + np.stack([yl, yr], 1) * mix

# ================================================= MUSIC
mus = np.zeros((N, 2))
BAR0, BEAT = 0.9, 0.5
CH = {  # midi notes
    'Bm': [47, 50, 54, 59], 'G': [43, 47, 50, 55], 'D': [50, 54, 57, 62], 'A': [45, 49, 52, 57], 'Em': [40, 47, 52, 55],
}
PROG = ['Bm', 'G', 'D', 'A']
def chord_at(bar): return PROG[bar % 4]
def sec_gain(t, keys):
    return np.interp(t, [k[0] for k in keys], [k[1] for k in keys])

# pads: each bar 2 s
for bar in range(-1, 28):
    t0 = BAR0 + bar * 2.0
    if t0 > 55: break
    if t0 < -1: continue
    ch = chord_at(bar) if t0 < 52.3 else 'D'
    if t0 >= 50.9 and t0 < 52.3: ch = 'G'
    if t0 >= 52.3: continue
    g = float(sec_gain(t0, [(0, .55), (6, .7), (16, .7), (27.7, .9), (30.4, .8), (43.4, .9), (47, 1.1), (50, 1.0), (52.3, 0)]))
    for i, m in enumerate(CH[ch]):
        add(mus, t0, pad_note(mtof(m + 12), 2.4, bright=.8), g, pan=(i - 1.5) * .3)
# final chord
for i, m in enumerate([50, 54, 57, 62, 66]):
    add(mus, 52.38, pad_note(mtof(m + 12), 4.6, 1.0) * np.exp(-tt(4.6) * .35), 1.3, pan=(i - 2) * .3)
    add(mus, 52.38 + i * .09, bell(mtof(m + 24), 4.0), .5, pan=(i - 2) * .4)

# plucks arpeggio (8ths) 6.8 → 47.3 with variations
pat = [0, 2, 1, 3, 2, 1, 3, 2]
t = 6.9
k = 0
while t < 50.0:
    if 27.8 <= t < 30.9: t += BEAT / 2; k += 1; continue   # underwater + title: handled by filter section
    bar = int(np.floor((t - BAR0) / 2.0)); ch = CH[chord_at(bar)]
    note = ch[pat[k % 8]] + 24
    if t >= 43.4: note += 12 if k % 4 == 1 else 0
    g = float(sec_gain(t, [(6.9, .25), (16, .32), (24.4, .36), (30.9, .4), (43.4, .5), (47.3, .3), (50, 0)]))
    add(mus, t, pluck(mtof(note), 1.0), g, pan=.35 * np.sin(k * .9))
    t += BEAT / 2; k += 1

# drums
for i in range(200):
    tb = BAR0 + i * BEAT
    if tb > 52.3: break
    beat_in_bar = i % 4
    # kick
    if 16.4 <= tb < 24.4 and beat_in_bar in (0,): add(mus, tb, kick(g=.55), 1)
    if 24.4 <= tb < 27.8: add(mus, tb, kick(g=.7), 1)
    if 30.9 <= tb < 43.4: add(mus, tb, kick(g=.85), 1)
    if 43.4 <= tb < 47.3 and beat_in_bar in (0, 2): add(mus, tb, kick(g=.6), 1)
    if 47.3 <= tb < 50.0 and beat_in_bar == 0: add(mus, tb, kick(g=.75), 1)
    # clap
    if 30.9 <= tb < 43.4 and beat_in_bar in (1, 3): add(mus, tb, clap(.5), 1)
    if 43.4 <= tb < 47.3 and beat_in_bar == 3: add(mus, tb, clap(.4), 1)
    # hats 8ths
    for h in (0, .25):
        th = tb + h
        if 16.4 <= th < 27.8: add(mus, th, hat(g=.5 if h else .3), 1, pan=.3)
        if 30.9 <= th < 47.3: add(mus, th, hat(g=.6 if h else .35), 1, pan=.3)
    # bass
    if (24.4 <= tb < 27.8 or 30.9 <= tb < 47.3) and True:
        bar = int(np.floor((tb - BAR0) / 2.0)); root = CH[chord_at(bar)][0] - 12
        if root < 33: root += 12
        add(mus, tb, sub(mtof(root), BEAT * .9), .9)
        if 30.9 <= tb < 43.4: add(mus, tb + .25, sub(mtof(root + 12), BEAT * .4), .35)
# riser (28.3 → 30.38) + underwater dull
rd_ = 30.38 - 28.3
add(mus, 28.3, whoosh(rd_, 200, 9000, .9, rev=True), 1)
t_ = tt(rd_); add(mus, 28.3, np.sin(2 * np.pi * np.cumsum(110 * 2 ** (t_ * 1.4)) / SR) * (t_ / rd_) ** 2 * .12, 1)
# snare roll before title
for j in range(16):
    tj = 29.4 + j * (1 - j / 40) * 0.065
    if tj < 30.36: add(mus, tj, clap(.12 + j * .02), 1)
# title impact
add(mus, 30.4, boom(1.1), 1); add(mus, 30.4, kick(.6, 1.0), 1)
# hits on big words
for th, g in [(47.32, .9), (47.88, .8), (26.0, .9), (6.76, .55), (35.05, .7)]:
    add(mus, th, boom(g, 1.6), 1)
# reverse swell into the final drop
add(mus, 50.9, whoosh(1.48, 300, 6000, .6, rev=True), 1)

mus = reverb(mus, 2.4, 2.6, .28)
# underwater lowpass for 27.8–30.38 region (crossfade)
from scipy.signal import butter, sosfilt
lpm = np.stack([sosfilt(butter(2, 500, 'low', fs=SR, output='sos'), mus[:, c]) for c in range(2)], 1) * 1.4
wv = np.clip(np.interp(np.arange(N) / SR, [27.6, 28.0, 30.2, 30.38], [0, 1, 1, 0]), 0, 1)[:, None]
mus = mus * (1 - wv) + lpm * wv

# ================================================= SFX
sfx = np.zeros((N, 2))
# drips
add(sfx, 1.2, drip(1.0, big=True), 1)
add(sfx, 2.68, drip(.9, 800, 2100), 1, -.3); add(sfx, 3.40, drip(.9, 950, 2500), 1, .3)
for d in [19.4, 20.4, 21.4, 22.4, 23.4]: add(sfx, d, drip(.6, 1000, 2600), 1, -.4)
add(sfx, 38.85, drip(.5, 1100, 2700), 1, -.3)
add(sfx, 52.38, drip(1.2, 700, 1900, big=True), 1)
# drop forming squelch / tiny pops
add(sfx, 5.95, pop(.5, 900), 1, .4)
# whooshes
for tw, d, g, f0, f1, pan in [(6.75, .8, .9, 200, 3000, 0), (15.45, .75, .9, 300, 5000, 0), (17.8, .55, .5, 500, 5000, -.5), (24.3, .5, .6, 600, 6000, -.6),
                              (29.85, .6, 1.0, 300, 9000, 0), (34.95, .6, .7, 400, 6000, .6), (38.9, .5, .55, 500, 6000, .4), (41.4, .5, .55, 500, 6000, .4),
                              (43.2, .6, .5, 300, 4000, 0), (47.0, .5, .5, 300, 5000, 0), (30.8, .45, .5, 600, 7000, 0)]:
    add(sfx, tw, whoosh(d, f0, f1, g), 1, pan)
# water rush on wipe + flood
add(sfx, 15.5, noise_bed(.7, 300, 3000, .22) * np.sin(np.pi * tt(.7) / .7), 1)
add(sfx, 34.95, noise_bed(.6, 300, 3000, .18) * np.sin(np.pi * tt(.6) / .6), 1, .5)
fl = noise_bed(1.6, 150, 2500, .3) * np.minimum(1, tt(1.6) / .1) * np.exp(-tt(1.6) * 1.5); add(sfx, 26.0, fl, 1)
for j in range(14): add(sfx, 26.1 + j * .08 + rng.random() * .05, bubble(.5, 300 + rng.random() * 500), 1, rng.random() * 2 - 1)
# underwater bubbles
for j in range(40): add(sfx, 27.9 + rng.random() * 2.4, bubble(.45 + .2 * rng.random(), 250 + rng.random() * 700), 1, rng.random() * 1.6 - .8)
add(sfx, 27.8, noise_bed(2.6, 80, 600, .12) * np.minimum(1, tt(2.6) / .3), 1)
# ticks: counter & calendar
for v in range(1, 21):
    tv = 21.06 + (1 - (1 - v / 20) ** (1 / 3)) * (22.52 - 21.06)
    add(sfx, tv, tick(.5, 2000 + v * 40), 1, -.4)
for i in range(30): add(sfx, 24.85 + i * .036 + .05, pop(.25, 700 + i * 15), 1, -.4 + i * .01)
# dings / chimes
add(sfx, 14.32, bell(mtof(86), 2.0), .55, .4)
add(sfx, 22.52, bell(mtof(88), 2.0), .55, -.3); add(sfx, 22.56, bell(mtof(93), 1.5), .35, -.3)
for tc, n_ in [(32.0, 81), (34.1, 85), (38.35, 81), (40.5, 85)]: add(sfx, tc, bell(mtof(n_), 1.2), .45, -.4); add(sfx, tc + .07, bell(mtof(n_ + 7), 1.0), .3, -.4)
add(sfx, 33.7, bell(mtof(84), .8), .4, 0); add(sfx, 33.82, bell(mtof(91), .9), .35, 0)
# UI pops
for tp, pan in [(19.15, .3), (23.46, -.3), (31.0, -.5), (32.9, -.5), (36.1, .5), (39.1, .5), (41.6, .5), (48.3, .5), (12.0, 0), (8.86, -.4)]:
    add(sfx, tp, pop(.45, 520), 1, pan)
# stamps
add(sfx, 2.68, boom(.25, .6), 1); add(sfx, 3.40, boom(.3, .6), 1)
add(sfx, 29.0, boom(.35, .8), 1); add(sfx, 29.25, boom(.35, .8), 1)
# stream & squeak in card A
st = noise_bed(2.2, 800, 6000, .09) * np.minimum(1, tt(2.2) / .2)
st[int(1.8 * SR):] *= np.linspace(1, 0, len(st) - int(1.8 * SR)); add(sfx, 36.2, st, 1, -.5)
add(sfx, 37.6, squeak(.65, .9), 1, -.4)
# shimmer for lights all over the world
for j in range(18): add(sfx, 45.2 + j * .09, bell(mtof(84 + [0, 4, 7, 12, 16][j % 5]), 1.2), .12, rng.random() * 1.6 - .8)
# globe counter shimmer
for j in range(10): add(sfx, 8.9 + j * .17, bell(mtof(79 + [0, 2, 4, 7, 9][j % 5]), .8), .08, -.5)
sfx = reverb(sfx, 1.4, 4.0, .18)

# ================================================= VOICE
vo = np.zeros(N)
v1 = rd(out_dir + '/v1.wav'); v2 = rd(out_dir + '/v2.wav')
v1 = v1[:S(29.15)]; v1[-S(.15):] *= np.linspace(1, 0, S(.15))
v2 = v2[:S(23.3)]; v2[-S(.4):] *= np.linspace(1, 0, S(.4))
vo[S(C1):S(C1) + len(v1)] += v1; vo[S(C2):S(C2) + len(v2)] += v2
# light room so it sits with the music
voS = np.stack([vo, vo], 1); voS = reverb(voS, .6, 9, .08)
# ducking envelope
from scipy.ndimage import uniform_filter1d
envv = np.sqrt(uniform_filter1d(vo ** 2, S(.12)))
envv = np.clip(envv / (envv.max() * .25), 0, 1)
envv = uniform_filter1d(envv, S(.25))
duck = 1 - .45 * envv
mix = mus * duck[:, None] * 0.55 + sfx * 0.8 * (1 - .2 * envv[:, None]) + voS * 1.0
# fade
fo = np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1); mix *= fo[:, None]
pk = np.abs(mix).max(); mix = mix / pk * 0.89
print('peak before norm', pk)
wr(out_dir + '/mix_raw.wav', mix)
wr(out_dir + '/stem_music.wav', mus / np.abs(mus).max() * .9)
wr(out_dir + '/stem_sfx.wav', sfx / np.abs(sfx).max() * .9)
