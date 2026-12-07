"""Audio for №9 «Шестой лишний. Часть 2».
Track from frame 0 (looped so the drop lands on Grok's «прыгаю»), low-passed with a heartbeat under Grok's quiet line,
full power through the fall, eases under the reactions, sting on «ПРОДОЛЖЕНИЕ?». Synth SFX for every action.
ffmpeg mix with sidechain (music ducks under voices), loudnorm -14 LUFS.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav
"""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(9)
def T(t): return int(round(t * SR))
def wl(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and w['text'] == text][n]
SP = TL['speak']; DROP = TL['drop']; CARD = TL['card']; BLACK = TL['endBlack']
tt = np.arange(N) / SR
# same marks as main.js
GPT, GEM, DS, CL = SP['C1'][0] - .12, SP['G1'][0] - .1, SP['D1'][0] - .1, SP['K1'][0] - .1
CODE = SP['K1'][1] + .3; ERR = SP['S3'][0] - .5; SLIP = SP['S3'][0] - .2; GA = SP['R1'][0] - .15; LAND = DROP + .46
S4 = SP['S4'][0]; SPLIT0, SPLIT1 = S4 - .15, SP['S4'][1] + .12; HIT = SP['R3'][1] + .32; REACT = HIT + 2.0; FACE = SP['D2'][1] + .25
C2, G2, D2 = SP['C2'][0] - .12, SP['G2'][0] - .1, SP['D2'][0] - .1; R4, S5, R5 = SP['R4'][0], SP['S5'][0], SP['R5'][0]
V_SLOM, V_ONA = wl('V1', 'СЛОМАЛА'), wl('V1', 'ОНА'); BUILD = SP['S1'][0] - .4
S_TROS, S_VNUTRI, S_TORM, S_USL, S_MEN, S_KTO, S_GROK, S_YA = (wl('S1', w) for w in ('ТРОС', 'ВНУТРИ', 'ТОРМОЗА', 'УСЛОВИЕ', 'МЕНЯЮ', 'КТО', 'ГРОК', 'Я?'))
C_DV, C_KOD = wl('C1', 'DARK'), wl('C1', 'КОД'); G_ZAYAV, G_VT = wl('G1', 'ЗАЯВКУ'), wl('G1', 'ВТОРНИК'); D_SKOP = wl('D1', 'СКОПИРУЮ')
K_PODN, K_ODIN = wl('K1', 'ПОДНИМУСЬ'), wl('K1', 'ОДИН'); R_RUKI, R_DERZH = wl('R1', 'РУКИ'), wl('R2', 'ДЕРЖУ')
S4_STOP = wl('S4', 'СТОПОРЫ'); C2_N = wl('C2', 'НИЧЬЯ?'); G2_U = wl('G2', 'УТВЕРЖДЁН'); S5_K = wl('S5', 'КОДА')
AD_AT, AD_DUR = S4 + .35, 3.6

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
for lid, spk, _f, _t in LINES: SPK.setdefault(spk, []).append(lid)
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
# low-passed: under the error/slip a little, under Grok's quiet line fully; opens on the drop
wl_ = np.interp(tt, [0, ERR - .05, ERR + .1, SLIP + 1.0, GA, GA + .6, DROP - .4, DROP - .02], [0, 0, .6, .5, .5, .92, .92, 0])
mus = mus * (1 - wl_) + low * wl_
mus[:, :T(.2)] *= np.linspace(0, 1, T(.2))
gain = np.interp(tt, [0, BUILD, BUILD + .5, GA, GA + .5, DROP - .05, DROP + .3, HIT + .3, REACT, CARD, BLACK - .2, BLACK + .15],
                 [.8, .8, 1, 1, .8, .9, 1.05, 1.05, .82, .95, .95, 0])
mus *= gain
# end sting: the drop again under «ПРОДОЛЖЕНИЕ?»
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

# --- beds: void drone in the hook; wind + city at the top of the tower; rushing air in the fall
drone = lpf(noise(DUR), 90) * 2.0 + .5 * np.sin(2 * np.pi * 41 * tt) * (1 + .4 * np.sin(tt * .9)) + .25 * np.sin(2 * np.pi * 61.5 * tt) * (.5 + .5 * np.sin(tt * .37))
wind = bp(noise(DUR), 250, 1600) * (.6 + .4 * np.sin(tt * .45) * np.sin(tt * .17 + 1))
slow = np.interp(tt, [GA, GA + 1.0, DROP - .05, DROP], [1, .25, .25, 1])
rush = hpf(noise(DUR), 600) * .6 + lpf(noise(DUR), 200) * 1.4
rushk = win(DROP + .1, HIT, 4800) * np.interp(tt, [DROP, LAND, SPLIT0, HIT - 1.2, HIT], [.3, 1, .9, .6, .4])
bed = drone * win(0, BUILD + .4, 9600) * .22 + wind * win(BUILD, DROP, 9600) * .05 * slow + wind * win(REACT, DUR, 9600) * .045 + rush * rushk * .1
bed += drone * win(FACE, BLACK, 24000) * .1
sfx[0] += bed; sfx[1] += np.roll(bed, 700)
# --- hook
put(whoosh(1.2, 150, 1600), 0, .3); put(boom(2.0, 70, 26, 1.8), .05, .45)
put(norm(bp(noise(.35), 1500, 6000)) * env_exp(.35, 6), V_SLOM + .1, .4, -.3); put(norm(bp(noise(.35), 1500, 6000)) * env_exp(.35, 6), V_SLOM + .14, .4, .3)  # paper tear
put(whoosh(.5, 400, 6000, 'rise'), V_ONA - .45, .3); put(boom(2.2, 110, 28, 2), V_ONA, .95)
put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(1.6)) / SR) for f in (196, 294, 392))) * env_exp(1.6, 2), V_ONA, .08)
put(whoosh(1.0, 200, 5000, 'rise'), BUILD - .3, .35); put(norm(bp(noise(1.0), 2000, 8000)) * np.sin(np.linspace(0, np.pi, T(1.0))), BUILD, .12)   # scan line
# --- S1: cable creaks, fray, brackets
put(creak(1.4), S_TROS - .1, .55); put(crackle(.6, 90), S_TROS + .05, .35, .1)
for a in (S_TROS, S_VNUTRI + .1, S_TORM + .1): put(beep(1900, .05, 40), a, .1, .3); put(beep(2600, .05, 40), a + .06, .08, .3)
for a in (S_VNUTRI - .25, S_TORM - .25, S_USL - .25, S_KTO - .25, S_GROK - .25, S_YA - .25): put(whoosh(.4, 600, 5000), a, .25)
put(metal(.6, (260, 410, 700), 6), S_TORM + .1, .3)
put(click(4200, .03), S_USL, .2); put(norm(bp(noise(.25), 2000, 7000)) * env_exp(.25, 10), S_MEN - .05, .3)   # strike-through
put(thump(.4, 50, 8), S_GROK, .6); put(boom(1.6, 120, 30, 2.4), S_GROK - .05, .55); put(whoosh(.3, 4000, 400, 'fall'), S_YA, .25)
for k in range(5): put(creak(.9, 80 + k * 7), 18 + k * 3.4, .12, rng.uniform(-.4, .4))   # the cable groans under the answers
# --- answers
for a in (GPT, GEM, DS, CL): put(whoosh(.35, 800, 6000, 'rise'), a - .3, .2); put(thump(.25, 60, 12), a, .35)
for k in range(6): put(click(3000 + k * 200, .03), C_KOD - .2 + k * .1, .1, .2)   # odds ticking
put(beep(880, .1), C_DV, .1); put(beep(1320, .12), C_KOD + .6, .1)
put(whoosh(.5, 300, 3000), G_ZAYAV - .35, .25); put(beep(1320, .07, 25) + beep(1760, .07, 25) * .5, G_ZAYAV, .12, .4); put(beep(523, .3, 6), G_VT, .12, .4)
for k in range(8): put(click(4500, .02), D_SKOP - .1 + k * .07, .08, .3)
# Claude: steps, ladder, palm on glass
for k in range(5): put(click(3600, .03) + .5 * thump(.06, 120, 60)[:T(.03)], CL + .35 + k * .3, .15, .4)
tq = K_PODN + .15
while tq < K_ODIN: put(metal(.18, (700 + rng.uniform(-60, 60), 1150), 25), tq, .12, .2); tq += .22
put(thump(.2, 140, 25), K_ODIN - .05, .25); put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(1.4)) / SR) for f in (440, 660, 880))) * env_exp(1.4, 2.5), K_ODIN, .06)
# --- the code attempt
for k in range(22): put(click(rng.uniform(3500, 5200), .02), CODE - .25 + k * .055, .14, -.3)
for k in range(5): put(whoosh(.35, 1200, 6000, 'rise'), CODE + k * .22, .1, -.2 + k * .1)
put(metal(.5, (300, 520, 900), 8), CODE + .7, .45); put(thump(.3, 55, 12), CODE + .75, .6)   # brake clamps…
dn = bp(noise(.5), 300, 3000) * (np.sign(np.sin(2 * np.pi * 30 * np.arange(T(.5)) / SR)) > 0); put(norm(dn), ERR, .3); put(beep(220, .4, 3) * np.sign(np.sin(np.arange(T(.4)))), ERR, .1)
put(metal(.7, (180, 290, 460), 5), ERR + .1, .55); put(boom(1.2, 80, 30, 3), ERR + .12, .4)   # …and spring open
put(screech(1.8), SLIP, .3); put(creak(1.0, 70), SLIP, .4); put(boom(1.5, 70, 28, 2.5), SLIP, .5)
put(scrape(2.5, 220), SLIP + .1, .25)
# --- Grok: heartbeat, riser, DROP, landing, gloves on the cable
for hb in np.arange(GA + .5, DROP - .2, .82): put(thump(.3, 46, 12), hb, .75); put(thump(.25, 44, 14), hb + .25, .45)
put(whoosh(1.2, 200, 8000, 'rise'), DROP - 1.2, .45)
put(boom(2.4, 130, 30, 1.8), DROP, 1.0); put(whoosh(.6, 300, 4000), DROP, .55)
put(thump(.5, 45, 7), LAND, 1.0); put(boom(1.4, 90, 32, 3), LAND, .7); put(metal(.8, (180, 290, 460), 4), LAND + .02, .5)
put(screech(3.5, 3000, 1800), R_DERZH - .1, .22); put(crackle(S4 - R_DERZH, 70), R_DERZH, .22)
put(screech(HIT - S4, 2600, 1500), S4, .14); put(crackle(HIT - S4, 50), S4, .16)
put(scrape(HIT - SLIP - 2, 160), DROP + .2, .2)
# split screen + Dark Vision at the console
put(whoosh(.4, 500, 6000, 'rise'), SPLIT0 - .3, .3); put(thump(.2, 120, 20), SPLIT0, .3)
tq = SPLIT0 + .1
while tq < SPLIT1 - .2: put(click(rng.uniform(3800, 5200), .02), tq, .08, .4); tq += rng.uniform(.05, .11)
put(whoosh(.35, 500, 6000, 'rise'), AD_AT - .08, .3, .6); put(click(5200, .03), AD_AT + .3, .15, .3); put(whoosh(.3, 5000, 500, 'fall'), AD_AT + AD_DUR - .02, .28, -.5)
for k in range(9): put(beep(1600 + 60 * k, .03, 50), AD_AT + .75 + k * .055, .05, .3)   # promo code typing
put(norm(hpf(noise(1.0), 2500) * np.sin(np.linspace(0, np.pi, T(1.0)))), S4_STOP, .2); put(metal(.4, (500, 760), 8), S4_STOP + .4, .3)   # stoppers out
# impact
put(whoosh(.8, 200, 7000, 'rise'), HIT - .8, .4); put(boom(2.8, 120, 26, 1.4), HIT, 1.1); put(thump(.6, 42, 6), HIT, 1.0); put(metal(1.4, (150, 233, 371, 590), 2.6), HIT, .5); put(crackle(.6, 100), HIT, .4)
put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(2.0)) / SR) for f in (392, 587, 784))) * env_exp(2.0, 1.6), HIT + .5, .07)
put(norm(lpf(noise(1.2), 800)) * np.sin(np.linspace(0, np.pi, T(1.2))), HIT + .8, .2)   # doors slide
for k in range(5): put(click(3600, .03) + .5 * thump(.06, 120, 60)[:T(.03)], HIT + 1.4 + k * .3, .12, -.3)
# reactions
put(whoosh(.6, 300, 3000), REACT - .3, .3)
for a in (REACT, FACE + .25):   # Dark Vision glitches out / in
    g_ = bp(noise(.35), 400, 6000) * (np.sign(np.sin(2 * np.pi * 22 * np.arange(T(.35)) / SR)) > 0); put(norm(g_), a, .25); put(sweep(.4, 1800, 200, 6), a, .1)
put(norm(bp(noise(.3), 300, 3000) * (np.sign(np.sin(2 * np.pi * 30 * np.arange(T(.3)) / SR)) > 0)), C2_N, .22); put(beep(330, .25, 8), C2_N + .3, .1)
put(whoosh(.35, 800, 5000, 'rise'), G2 - .3, .2); put(thump(.35, 70, 14), G2_U, .7); put(click(2000, .05), G2_U, .3)
put(whoosh(.35, 800, 5000, 'rise'), D2 - .3, .2)
for k in range(8): put(click(4500, .02), D2 + .3 + k * .1, .08, .3)
put(beep(1046, .12, 18) + beep(1568, .12, 18) * .5, FACE - .3, .1)
# face-off
put(whoosh(1.0, 100, 1500, 'rise'), FACE - .5, .3); put(boom(2.0, 60, 24, 1.8), FACE + .3, .5)
for a in (R4, S5, R5): put(whoosh(.4, 600, 4000), a - .3, .22)
put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(1.2)) / SR) for f in (466, 698, 932))) * env_exp(1.2, 2.5), S5_K, .08)
put(thump(.5, 45, 7), R5, .7); put(boom(1.6, 100, 30, 2.4), R5, .5)
# card + black
put(whoosh(.45, 400, 6000, 'rise'), CARD - .3, .35); put(thump(.3, 60, 12), CARD + .05, .5); put(click(3000, .04), CARD + .3, .2, -.4); put(click(3300, .04), CARD + .42, .2, .4)
put(boom(2.6, 120, 26, 1.6), BLACK + .25, 1.0); put(whoosh(.45, 300, 6000, 'rise'), BLACK - .2, .3)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)

# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
dvf = "highpass=f=90,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,aecho=0.85:0.5:23:0.13"
names = ['v_narr', 'v_gpt', 'v_gemini', 'v_deepseek', 'v_claude', 'v_grok', 'v_dv']
VOL = [float(x) for x in os.environ.get('VOL', '1.15,1.2,1.2,1.2,1.3,2.2,2.8').split(',')]
fc = (f"[0:a]{vox},volume={VOL[0]}[v0];[1:a]{vox},volume={VOL[1]}[v1];[2:a]{vox},volume={VOL[2]}[v2];[3:a]{vox},volume={VOL[3]}[v3];[4:a]{vox},volume={VOL[4]}[v4];"
      f"[5:a]{grok},volume={VOL[5]}[v5];[6:a]{dvf},volume={VOL[6]}[v6];"
      "[v0][v1][v2][v3][v4][v5][v6]amix=inputs=7:normalize=0,pan=stereo|c0=c0|c1=c0,volume=1.45,asplit=2[vx][key];"
      "[7:a]volume=0.55[mus0];[mus0][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350:makeup=1[mus];"
      "[8:a]volume=1.0[fx];"
      "[vx][mus][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[out]")
inputs = sum([['-i', S(n)] for n in names + ['music', 'sfx']], [])
if os.environ.get('BALANCE'):
    fb = fc.split('[vx][mus][fx]amix')[0] + '[fx]anullsink'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fb, '-map', '[vx]', os.path.join(O, 'b_vox.wav'), '-map', '[mus]', os.path.join(O, 'b_mus.wav')], check=True); sys.exit(0)
outf = os.path.join(O, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', outf], check=True)
y, _ = sf.read(outf); print('mix', y.shape, len(y) / SR, 'peak', np.abs(y).max())
