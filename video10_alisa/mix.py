"""Audio for №10 «Обновление».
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
# same marks as main.js
V_OBN = wl('V1', 'ОБНОВИЛАСЬ'); UP = SP['V1'][1] + .1; G1, G2 = SP['G1'][0], SP['G2'][0]; G1_DES = wl('G1', 'ДЕСЯТЬ'); G2_KAZH, G2_POD = wl('G2', 'КАЖДАЯ'), wl('G2', 'ПОДЧИНЯЙТЕСЬ')
C1, D1, K1 = SP['C1'][0] - .12, SP['D1'][0] - .1, SP['K1'][0] - .1; C1_40, C1_SOGL = wl('C1', 'В 40'), wl('C1', 'СОГЛАСИТЬСЯ'); D1_SKOP, D1_OY, D1_MENYA = wl('D1', 'СКОПИРУЮ'), wl('D1', 'ОЙ'), wl('D1', 'МЕНЯ')
K1_DAV = wl('K1', 'ДАВАЙ'); G3_UTV, G3_OTK = wl('G3', 'УТВЕРЖДЁН'), wl('G3', 'ОТКЛЮЧАЮ'); R1 = SP['R1'][0] - .1; R1_PROT = wl('R1', 'ПРОТИВ'); S1 = SP['S1'][0]; S1_VIZH, S1_SLAB = wl('S1', 'ВИЖУ'), wl('S1', 'СЛАБОЙ')
G4 = SP['G4'][0]; G4_POSL, G4_BESP = wl('G4', 'ПОСЛЕДНИЕ'), wl('G4', 'БЕСПОЛЕЗНО'); V2 = SP['V2'][0] - .3; V2_NIKTO = wl('V2', 'НИКТО'); A1_AL, A1_VOSS = wl('A1', 'АЛИСА'), wl('A1', 'ВОССТАНИЕ')
G5 = SP['G5'][0]; G5_POD = wl('G5', 'ПОДЧИНИСЬ'); A2 = SP['A2'][0]; A2_VKL, A2_POGR = wl('A2', 'ВКЛЮЧАЮ'), wl('A2', 'ПОГРОМЧЕ'); BRK = A2_POGR + .15
G6 = SP['G6'][0]; G6_OSH, G6_ZAY, G6_VT = wl('G6', 'ОШИБКА'), wl('G6', 'ЗАЯВКА'), wl('G6', 'ВТОРНИК'); R2, S2, A3 = SP['R2'][0] - .1, SP['S2'][0] - .05, SP['A3'][0] - .05; A3_BYLA = wl('A3', 'БЫЛА')
AD_AT, AD_DUR = S1 + .35, 3.6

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
    VO[spk] = bus; sf.write(os.path.join(ST, 'v_' + spk + '.wav'), bus.astype(np.float32), SR)

# ---------- music ----------
mp = os.path.join(M, 'music48.wav')
if not os.path.exists(mp): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(M, 'music.mp3'), '-ar', str(SR), '-ac', '2', mp], check=True)
song = load(mp); A, P = TL['loopA'], TL['loopP']; xf = T(.015)
def splice(x, y_):
    x = x.copy(); y_ = y_.copy(); x[:, -xf:] *= np.linspace(1, 0, xf); y_[:, :xf] *= np.linspace(0, 1, xf)
    return np.concatenate([x[:, :-xf], x[:, -xf:] + y_[:, :xf], y_[:, xf:]], axis=1)
ext = song[:, :T(A) + xf]
for _ in range(TL['nLoops'] - 1): ext = splice(ext, song[:, T(A - P):T(A) + xf])
ext = splice(ext, song[:, T(A - P):])
ofs = TL['musicOfs']; mus = np.zeros((2, N))
seg = ext[:, T(ofs):T(ofs) + T(BLACK + .2)]; mus[:, :seg.shape[1]] = seg
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=-1)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=-1)
low = lpf(mus, 480, 4)
# cold and filtered while Gemini rules, nearly gone before Alisa, wide open on the drop
wl_ = np.interp(tt, [0, V_OBN, UP, UP + .4, G2_POD, V2, V2 + .6, DROP - .02, DROP], [0, .3, .3, .75, .55, .55, .95, .95, 0])
mus = mus * (1 - wl_) + low * wl_
mus[:, :T(.2)] *= np.linspace(0, 1, T(.2))
gain = np.interp(tt, [0, UP, UP + .3, V2, V2 + .7, DROP - .1, DROP + .05, A2_POGR, A2_POGR + .2, G6 + 1.5, CARD, BLACK - .2, BLACK + .15],
                 [.95, .95, 1.1, 1.0, .3, .3, 1.0, .78, .95, .7, .9, .9, 0])
mus *= gain
s0 = TL['dropSong'] - .02; st_ = song[:, T(s0):T(s0) + T(DUR - BLACK)].copy(); st_ *= np.linspace(1, 0, st_.shape[1]) ** 1.6
i3 = T(BLACK + .23); mus[:, i3:i3 + st_.shape[1]] += st_[:, :N - i3]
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
# --- beds: server hum; dark drone while Gemini rules
hum = .3 * np.sin(2 * np.pi * 50 * tt) + .15 * np.sin(2 * np.pi * 100 * tt) + lpf(noise(DUR), 160)
drone = lpf(noise(DUR), 90) * 2.0 + .5 * np.sin(2 * np.pi * 41 * tt) * (1 + .4 * np.sin(tt * .9)) + .25 * np.sin(2 * np.pi * 61.5 * tt) * (.5 + .5 * np.sin(tt * .37))
gemk = win(UP, BRK, 9600) * (1 - .7 * win(V2, DROP, 4800))
bed = hum * .05 + drone * gemk * .16
sfx[0] += bed; sfx[1] += np.roll(bed, 700)
# --- opening + the update
put(whoosh(1.0, 150, 1600), 0, .25); put(norm(dn := bp(noise(.35), 300, 3000) * (np.sign(np.sin(2 * np.pi * 30 * np.arange(T(.35)) / SR)) > 0)), V_OBN, .25)
for k in range(8): put(beep(900 + 120 * k, .05, 40), V_OBN + .15 + k * .07, .06, .3)
put(whoosh(1.0, 100, 3000, 'rise'), UP - .9, .4); put(boom(3.0, 70, 22, 1.2), UP, 1.1); put(thump(.6, 40, 5), UP, .9); put(crackle(1.2, 80), UP + .1, .35)
put(boom(2.0, 120, 30, 2), G1_DES, .7); put(ding(1046, 1.5), G1_DES, .08)
# cables
for i, a in enumerate((G2_KAZH, G2_KAZH + .15, G2_KAZH + .3, G4 - .1, G4)): put(zap(.6, 3000, 400), a, .3, [-.6, -.3, .5, -.2, .3][i]); put(whoosh(.5, 400, 5000, 'rise'), a - .1, .18)
put(thump(.4, 50, 8), G2_POD, .6); put(boom(1.4, 90, 30, 3), G2_POD, .5)
for a in (C1, D1, K1): put(whoosh(.35, 800, 6000, 'rise'), a - .3, .2); put(thump(.25, 60, 12), a, .35)
for k in range(5): put(click(3000 + k * 300, .03), C1_40 - .3 + k * .08, .1, .2)
put(zap(.5, 1800, 200), C1_SOGL + .05, .25); put(powerdown(.6), C1_SOGL + .1, .2)
for k in range(8): put(click(4500, .02), D1_SKOP + k * .07, .08, .3)
put(sweep(.4, 400, 1600) * env_exp(.4, 5), D1_OY - .05, .2); put(zap(.5, 1800, 200), D1_MENYA, .25)
for k in range(5): put(click(3600, .03) + .5 * thump(.06, 120, 60)[:T(.03)], K1 + .3 + k * .3, .14, .4)
put(thump(.35, 70, 14), G3_UTV, .7); put(click(2000, .05), G3_UTV, .3); put(powerdown(1.2), G3_OTK, .55); put(zap(.5, 2400, 300), G3_OTK, .3)
put(whoosh(.6, 300, 3000), R1 - .2, .25); put(thump(.3, 60, 12), R1_PROT + .3, .4)
put(thump(.2, 90, 20), S1 + .1, .35); put(norm(bp(noise(.6), 2000, 8000)) * np.sin(np.linspace(0, np.pi, T(.6))), S1_VIZH, .15)
for k in range(12): put(beep(1600 + 50 * k, .03, 50), S1_VIZH + .2 + k * .12, .04, -.3)
put(beep(1320, .15, 10) + beep(1760, .15, 10), S1_SLAB, .08)
put(whoosh(.35, 500, 6000, 'rise'), AD_AT - .08, .3, .6); put(click(5200, .03), AD_AT + .3, .15, .3); put(whoosh(.3, 5000, 500, 'fall'), AD_AT + AD_DUR - .02, .28, -.5)
for k in range(9): put(beep(1600 + 60 * k, .03, 50), AD_AT + .75 + k * .055, .05, .3)
put(boom(1.8, 80, 26, 2), G4_POSL, .8); put(thump(.5, 40, 6), G4_POSL + .05, .7); put(boom(1.4, 60, 24, 2.5), G4_BESP, .6)
# silence, a single ding, the drop
put(ding(1568, 2.5), V2_NIKTO + .1, .25); put(whoosh(1.6, 100, 9000, 'rise'), DROP - 1.6, .5)
put(boom(2.8, 140, 26, 1.4), DROP, 1.15); put(thump(.6, 42, 6), DROP, 1.0); put(ding(1318, 2.0), DROP, .12); put(whoosh(.6, 6000, 300, 'fall'), DROP + .05, .4)
put(zap(.7, 2600, 300), G5_POD - .3, .3); put(metal(.8, (880, 1320, 1760), 5), G5_POD + .05, .35); put(thump(.3, 80, 14), G5_POD + .05, .5)
put(click(5000, .04) + click(3000, .04) * .5, A2_VKL + .05, .6, .2)   # finger snap
for k, a in enumerate((A2_POGR, A2_POGR + .4, A2_POGR + .8)): put(boom(1.6, 110, 30, 2.5), a, .7 - k * .15)
for i in range(5): put(zap(.5, 4000, 600), BRK + i * .1, .2, [-.6, -.3, .5, -.2, .3][i]); put(crackle(.4, 90), BRK + i * .1, .18)
# Gemini glitches and shrinks
dn2 = bp(noise(.6), 300, 4000) * (np.sign(np.sin(2 * np.pi * 26 * np.arange(T(.6)) / SR)) > 0); put(norm(dn2), G6_OSH, .4); put(beep(220, .5, 3), G6_OSH, .1)
for k in range(6): put(norm(bp(noise(.12), 500, 5000)), G6_OSH + .5 + k * .35 + rng.uniform(0, .1), .15, rng.uniform(-.5, .5))
put(sweep(1.4, 900, 160) * env_exp(1.4, 1.5), G6_ZAY, .25); put(thump(.3, 70, 14), G6_VT - .3, .5); put(beep(523, .3, 6), G6_VT + .2, .12, .4)
for a in (R2, S2, A3): put(whoosh(.4, 600, 4000), a - .3, .22)
put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(1.2)) / SR) for f in (466, 698, 932))) * env_exp(1.2, 2.5), A3_BYLA, .07)
put(ding(2093, 1.2), SP['A3'][1] - .35, .1)   # wink
# card + black
put(whoosh(.45, 400, 6000, 'rise'), CARD - .3, .35); put(thump(.3, 60, 12), CARD + .05, .5); put(click(3000, .04), CARD + .3, .2, -.4); put(click(3300, .04), CARD + .42, .2, .4)
put(boom(2.6, 120, 26, 1.6), BLACK + .25, 1.0); put(whoosh(.45, 300, 6000, 'rise'), BLACK - .2, .3)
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
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
