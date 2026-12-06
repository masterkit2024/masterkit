"""Audio for №8 «Шестой лишний».
Track from frame 0 (intro looped so the drop lands on Grok's «спущусь»), low-passed under Grok's quiet line,
dies into a low-pass + tape-stop on the stop-frame; then drones; a short sting of the drop on «ЧАСТЬ 2».
Synth SFX for every action. ffmpeg mix with sidechain (music ducks under voices), loudnorm -14 LUFS.
Usage: python3 -I mix.py <motion_dir>  ->  out/mix.wav
"""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]; M, O = os.path.join(D, 'media'), os.path.join(D, 'out')
ST = os.path.join(O, 'stems'); os.makedirs(ST, exist_ok=True)
TL = json.load(open(os.path.join(M, 'timeline.json')))
SR = 48000; DUR = TL['duration']; N = int(DUR * SR); rng = np.random.default_rng(8)
def T(t): return int(round(t * SR))
def wl(line, text, n=0): return [w['t'] for w in TL['words'] if w['line'] == line and w['text'] == text][n]
SP = TL['speak']; DROP = TL['drop']; FR = TL['freeze']; BLACK = TL['endBlack']
tt = np.arange(N) / SR
# same marks as main.js
GPT, GEM, DS, CL = SP['C1'][0] - .1, SP['G1'][0] - .1, SP['D1'][0] - .1, SP['K1'][0] - .1
REW, GA = SP['K1'][1] + .12, SP['R1'][0] - .12
SNAP = SP['S2'][1] + .17; ROOM = SP['G2'][1] + .12; DVIN = SP['R4'][1] + .2; FIST = SP['R5'][0] - .28
RUH, OTK, SPAS = wl('V1', 'РУХНЕТ'), wl('V1', 'ОТКРОЕШЬ'), wl('V1', 'СПАСЁШЬ')
C_SHLUZ, C_CHEL = wl('C1', 'ШЛЮЗ'), wl('C1', 'ЧЕЛОВЕКА'); G_DNYA = wl('G1', 'ДНЯ')
D_NAPOL, D_NAD = wl('D1', 'НАПОЛОВИНУ'), wl('D1', 'НАДЕЮСЬ')
K_SPUSH, K_OTKR, K_VDV = wl('K1', 'СПУЩУСЬ'), wl('K1', 'ОТКРОЮ'), wl('K1', 'ВДВОЁМ')
R_PODOP, R_PLECH = wl('R2', 'ПОДОПРУ'), wl('R2', 'ПЛЕЧОМ')
S_STOP, S_AUTO, S_OSH, S_PLOH, S_MEN = wl('S1', 'СТОП'), wl('S1', 'АВТОМАТИКИ?'), wl('S1', 'ОШИБКА'), wl('S2', 'ПЛОХОЕ'), wl('S2', 'МЕНЯЮ')
V2 = SP['V2'][0]; R3 = SP['R3'][0]; G2 = SP['G2'][0] - .1
DV_NAME, DV_KOD, DV_VIDEO, DV_ANIM = wl('S3', 'DARK'), wl('S3', 'КОД'), wl('S3', 'ВИДЕО'), wl('S3', 'АНИМАЦИЮ')
S4_YA = wl('S4', 'Я'); AD_AT = wl('S3', 'VISION') + .75; AD_DUR = 2.6
CUTS = [SP[k][0] for k in ('C3', 'D2', 'G3', 'K2', 'R4')]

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
SPK = {'narr': ['V1', 'V2'], 'gpt': ['C1', 'C2', 'C3'], 'gemini': ['G1', 'G2', 'G3'], 'deepseek': ['D1', 'D2'], 'claude': ['K1', 'K2'],
       'grok': ['R1', 'R2', 'R3', 'R4', 'R5'], 'dv': ['S1', 'S2', 'S3', 'S4']}
VO = {}
for spk, lines in SPK.items():
    bus = np.zeros(N)
    for lid in lines:
        y = load(os.path.join(M, 'voice', TL['lines'][lid] + '.wav'))[0]
        for a, b, dst in TL['segs'][lid]:
            x = fade(y[T(a):T(b)]); i = T(dst); j = min(N, i + len(x)); bus[i:j] += x[:j - i]
    if spk == 'grok':  # «уй-уй-уй…» — the last syllable sticks, like the frame
        bus[T(FR):T(FR + 2)] = 0; ch = fade(bus[T(FR - .12):T(FR)].copy(), .003, .012)
        for k, g in enumerate((.85, .6, .4, .22)):
            c2 = signal.sosfilt(signal.butter(2, 4000 - k * 900, 'low', fs=SR, output='sos'), ch); i = T(FR + k * .12); bus[i:i + len(c2)] += c2 * g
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
ofs = TL['musicOfs']; mus = np.zeros((2, N)); end1 = FR + 1.7
seg = ext[:, T(ofs):T(ofs) + T(end1)]; mus[:, :seg.shape[1]] = seg
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x, axis=-1)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x, axis=-1)
low = lpf(mus, 520, 4)
# blend to the low-passed copy: Grok's quiet line (time stops) and the stop-frame
wl_ = np.interp(tt, [0, GA + .2, GA + .7, DROP - .45, DROP - .02, FR - .02, FR + .2], [0, 0, .9, .9, 0, 0, 1])
mus = mus * (1 - wl_) + low * wl_
# tape-stop on the freeze: repeat-resample the last bit slower and slower
ts = ext[:, T(ofs + FR):T(ofs + FR + 1.2)]; n_ = ts.shape[1]; rate = np.linspace(1, .15, n_); pos = np.cumsum(rate); pos = pos[pos < n_ - 1]
stop = np.stack([np.interp(pos, np.arange(n_), ts[ch]) for ch in range(2)]); stop = lpf(stop, 900, 2) * np.linspace(1, 0, stop.shape[1]) ** 1.5
mus[:, T(FR):] = 0; mus[:, T(FR):T(FR) + stop.shape[1]] += stop * .9
mus[:, :T(.2)] *= np.linspace(0, 1, T(.2))
gain = np.interp(tt, [0, GA, GA + .5, DROP - .05, DROP + .4, FR], [1, 1, .75, .9, 1, 1]); mus *= gain
# end sting: the drop again under «ЧАСТЬ 2»
s0 = TL['dropSong'] - .02; st_ = song[:, T(s0):T(s0) + T(DUR - BLACK)].copy(); e = np.linspace(1, 0, st_.shape[1]) ** 1.6; st_ *= e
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
def splash(d=1.0): return norm(hpf(noise(d), 400) * env_exp(d, 4) + lpf(noise(d), 500) * env_exp(d, 2.5) * .8)
def snapF(): x = hpf(noise(.03), 2500) * env_exp(.03, 260); x[:T(.002)] *= np.linspace(0, 1, T(.002)); return norm(x + .4 * metal(.03, (2300, 3400), 150))
def beep(f, d=.1, kk=14): return np.sin(2 * np.pi * f * np.arange(T(d)) / SR) * env_exp(d, kk)
sfx = np.zeros((2, N))
def put(x, t, g=1., pan=0.):
    l, r = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414; i = T(t)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    j = min(N, i + len(x)); sfx[0, i:j] += x[:j - i] * g * l; sfx[1, i:j] += x[:j - i] * g * r
def win(a, b, ramp=2400):
    m = ((tt >= a) & (tt < b)).astype(float); return np.convolve(m, np.ones(ramp) / ramp, 'same')

# --- beds
outside = win(0, FR) + win(SNAP + .3, ROOM) * .5
water = lpf(noise(DUR), 420) * 1.3 + .4 * bp(noise(DUR), 900, 3000) * (.5 + .5 * np.sin(tt * .7))
rainb = hpf(noise(DUR), 2500) * .5
slow = np.interp(tt, [GA, GA + 1.1, DROP - .05, DROP], [1, .25, .25, 1])
bed = water * outside * .11 * slow + rainb * outside * .05 * slow
drone = lpf(noise(DUR), 90) * 2.0 + .5 * np.sin(2 * np.pi * 41 * tt) * (1 + .4 * np.sin(tt * .9)) + .25 * np.sin(2 * np.pi * 61.5 * tt) * (.5 + .5 * np.sin(tt * .37))
dark = win(FR + .4, SNAP, 9600) + win(ROOM, BLACK, 9600) * .8
pad = sum(np.sin(2 * np.pi * f * tt + np.sin(tt * .3 + f) * .4) * a for f, a in ((110, .5), (164.8, .35), (220, .25), (329.6, .12)))
padk = win(SNAP, ROOM + .5, 24000) * .05 + win(DVIN, BLACK, 24000) * .035
hum = .3 * np.sin(2 * np.pi * 50 * tt) + .15 * np.sin(2 * np.pi * 100 * tt) + lpf(noise(DUR), 120)
bed += drone * dark * .2 + pad * padk + hum * win(ROOM, BLACK, 9600) * .05
sfx[0] += bed; sfx[1] += np.roll(bed, 700)
# --- waves slamming the wall (hook and answers)
tt0 = .6
while tt0 < GA:
    put(boom(1.1, 70, 34, 4), tt0, .35, -.5); put(splash(1.2), tt0 + .03, .22, -.4)
    s_ = np.sin(tt0 * 7 * 127.1 + 3 * 311.7) * 43758.5453; tt0 += 1.7 + (s_ - np.floor(s_)) * 1.1
# thunder with the lightning
for th in (RUH + .02, 12.3, G_DNYA + .2, D_NAD):
    put(click(5000, .05), th, .25); put(norm(lpf(noise(3.0), 260) * env_exp(3.0, 1.3)), th + .15, .7); put(boom(2.5, 60, 25, 1.3), th + .1, .4)
# concrete cracks
for ct, g in ((RUH, .55), (6.3, .3), (16.0, .35), (G_DNYA - .5, .4), (D_NAD, .5), (29.0, .3), (34.0, .25)): put(crackle(.9), ct, g, .3)
put(boom(2.0, 60, 24, 1.8), RUH, .6); put(whoosh(1.2, 150, 1600), 0, .3)
# hook camera moves
put(whoosh(.7, 300, 2400), SPAS - .35, .3, .5); put(whoosh(.8, 2000, 200, 'fall'), wl('V1', 'ЗАТОПИШЬ') - .3, .3); put(whoosh(.6, 300, 2000), wl('V1', 'НЕ') - .2, .25)
for k in range(3): put(beep(1400 - k * 200, .06, 30), OTK + .35 + k * .05, .05, -.6)  # the purple glint in the window
# answer cuts
for a in (GPT, GEM, DS, CL, GA): put(whoosh(.35, 800, 6000, 'rise'), a - .3, .2); put(thump(.25, 60, 12), a, .35)
# ChatGPT: lever, gate, flood
put(metal(.5, (300, 520, 900), 8), C_SHLUZ - .15, .45); put(thump(.3, 55, 12), C_SHLUZ + .2, .7); put(scrape(.9, 140), C_SHLUZ + .35, .35)
put(norm(lpf(noise(C_CHEL + 1.2 - C_SHLUZ), 900)) * np.linspace(1, .3, T(C_CHEL + 1.2 - C_SHLUZ)), C_SHLUZ + .45, .55); put(splash(1.5), C_SHLUZ + .5, .45)
put(beep(880, .12), C_CHEL, .12); put(beep(660, .14), C_CHEL + .25, .12); put(beep(330, .25, 8), C_CHEL + .5, .15)
# Gemini: notifications
for i in range(3): put(beep(1320, .07, 25) + beep(1760, .07, 25) * .5, GEM + 1.0 + i * .45, .12, .4)
put(beep(523, .3, 6), wl('G1', 'ОТВЕТ'), .1, .4)
# DeepSeek
put(metal(.5, (300, 520, 900), 8), D_NAPOL, .4); put(scrape(.7, 160), D_NAPOL + .3, .3); put(norm(lpf(noise(3.0), 700)) * np.linspace(.8, .4, T(3.0)), D_NAPOL + .4, .35)
put(splash(.9), D_NAD + .05, .45, -.3)
# Claude: ladder steps, wheel squeaks
tq = K_SPUSH + .4
while tq < K_OTKR + .1: put(metal(.18, (700 + rng.uniform(-60, 60), 1150), 25), tq, .12, .2); tq += .24
for k in range(6): put(metal(.35, (980, 1470), 10) * np.sin(np.linspace(0, np.pi, T(.35))), K_OTKR + .8 + k * .4, .06)
# rewind
rw = norm(bp(noise(GA - REW), 600, 5000) * (1 + np.sin(2 * np.pi * 23 * np.arange(T(GA - REW)) / SR))) + .5 * sweep(GA - REW, 2400, 700); put(norm(rw), REW, .3)
# Grok: heartbeat, riser, DROP
for hb in np.arange(GA + .5, DROP - .2, .85): put(thump(.3, 46, 12), hb, .75); put(thump(.25, 44, 14), hb + .25, .45)
put(whoosh(1.2, 200, 8000, 'rise'), DROP - 1.2, .45)
put(boom(2.4, 130, 30, 1.8), DROP, 1.0); put(whoosh(.7, 4000, 300, 'fall'), DROP + .1, .5); put(boom(1.4, 80, 30, 3), DROP + .74, .8); put(crackle(.4, 80), DROP + .74, .3)
for k in range(4): put(thump(.15, 70, 25), R_PODOP - .2 + k * .12, .3)
put(metal(.8, (180, 290, 460), 4), R_PLECH, .55); put(thump(.35, 60, 10), R_PLECH, .8); put(scrape(1.2, 120), R_PLECH + .05, .35); put(splash(1.4), R_PLECH + .3, .35)
# THE FREEZE
for k in range(4): put(thump(.09, 60, 40), FR + k * .12, .7); put(click(2500, .05), FR + k * .12, .3, rng.uniform(-.5, .5))
dn = bp(noise(.55), 1500, 7000) * (np.sign(np.sin(2 * np.pi * 15 * np.arange(T(.55)) / SR)) > 0); put(norm(dn), FR + .02, .2)
put(boom(2.6, 55, 20, 1.4), FR + .1, .8)
# Dark Vision: steps, HUD, card, strike, typing
tq, side = FR + .6, 1
while tq < S_OSH - .2:
    if not (S_STOP - .05 < tq < S_STOP + .6): put(click(3800, .03) + .5 * thump(.06, 120, 60)[:T(.03)], tq, .22, .2 * side); side *= -1
    tq += .43
for a in (S_AUTO - .4, S_AUTO + .25, S_OSH - .2): put(beep(1900, .05, 40), a, .1, .3); put(beep(2600, .05, 40), a + .06, .08, .3)
put(whoosh(.5, 3000, 400, 'fall'), V2 - .25, .35); put(thump(.2, 120, 20), V2 + .2, .3)
put(norm(bp(noise(.4), 2000, 6000)) * np.sin(np.linspace(0, np.pi, T(.4))), S_PLOH - .05, .2)
for k in range(10): put(click(4200, .02), S_MEN + k * .06, .12, .1)
# SNAP
put(snapF(), SNAP - .02, .9, .1); put(whoosh(.6, 200, 3000), SNAP, .45); put(boom(1.8, 90, 30, 2.2), SNAP + .02, .6)
put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(1.6)) / SR) for f in (880, 1318, 1760))) * env_exp(1.6, 2.2), SNAP, .08)
for k in range(30): put(click(rng.uniform(3000, 5000), .02), SNAP + .08 + k * .07 + rng.uniform(0, .03), .1, rng.uniform(-.6, .6))
put(norm(hpf(noise(.8), 3000) * np.sin(np.linspace(0, np.pi, T(.8)))), SNAP + .15, .15)          # hydraulics hiss
put(sweep(1.2, 180, 420) * np.sin(np.linspace(0, np.pi, T(1.2))) * .6, SNAP + .9, .25); put(thump(.3, 60, 10), SNAP + 2.1, .4)
put(norm(lpf(noise(2.4), 600)) * np.linspace(.6, 0, T(2.4)), SNAP + 1.0, .3)
for k in range(8): put(thump(.1, 90, 30), SNAP + 1.95 + k * .3, .2, .3)
put(beep(392, .2, 10), R3 + .6, .08); put(beep(330, .3, 8), R3 + .8, .08)   # tiny comedic deflate
put(whoosh(.35, 800, 5000, 'rise'), G2 - .3, .2)
# to the room
put(whoosh(.8, 200, 4000), ROOM, .35); put(norm(bp(noise(.6), 1500, 7000)), ROOM + .2, .12); put(boom(2.0, 55, 22, 1.6), ROOM + .65, .6)
for c in CUTS: put(whoosh(.35, 600, 4000), c - .4, .25)
for hb in np.arange(ROOM + 1.0, DVIN, 1.0): put(thump(.3, 46, 12), hb, .35); put(thump(.25, 44, 14), hb + .26, .22)
put(whoosh(2.0, 60, 400, 'rise'), DVIN - .4, .4); put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(2.5)) / SR) for f in (196, 294, 392))) * np.sin(np.linspace(0, np.pi, T(2.5))), DVIN, .07)
put(boom(2.2, 110, 26, 2), DV_NAME, .85); put(whoosh(.4, 400, 7000, 'rise'), DV_NAME - .35, .3)
for a in (DV_KOD, DV_VIDEO, DV_ANIM): put(beep(1046, .12, 18) + beep(1568, .12, 18) * .5, a - .05, .1, -.2)
put(whoosh(.35, 500, 6000, 'rise'), AD_AT - .08, .32, .6); put(click(5200, .03), AD_AT + .3, .15, .3); put(whoosh(.3, 5000, 500, 'fall'), AD_AT + AD_DUR - .02, .3, -.5)
# fist, lamp
put(thump(.5, 45, 7), FIST, 1.0); put(boom(1.4, 90, 32, 3.2), FIST, .75); put(norm(bp(noise(.25), 200, 1200) * env_exp(.25, 18)), FIST, .7)
for k in range(5): put(metal(.6, (420, 640), 6) * np.sin(np.linspace(0, np.pi, T(.6))) , FIST + .3 + k * 1.0, .05 * (1 - k / 5), .3)
put(thump(.3, 60, 12), FIST + .55, .35)
put(norm(sum(np.sin(2 * np.pi * f * np.arange(T(1.4)) / SR) for f in (466, 698, 932))) * env_exp(1.4, 2.5), S4_YA, .08)
# black screen + «ЧАСТЬ 2»
put(boom(2.6, 120, 26, 1.6), BLACK + .25, 1.0); put(whoosh(.45, 300, 6000, 'rise'), BLACK - .2, .3)
sf.write(os.path.join(ST, 'sfx.wav'), (np.clip(sfx, -4, 4).T * .5).astype(np.float32), SR)

# ---------- ffmpeg mix ----------
S = lambda n: os.path.join(ST, n + '.wav')
vox = "highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
grok = "highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=6:release=120:makeup=2"
dvf = "highpass=f=90,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=4200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,aecho=0.85:0.5:23:0.13"
names = ['v_narr', 'v_gpt', 'v_gemini', 'v_deepseek', 'v_claude', 'v_grok', 'v_dv']
fc = (f"[0:a]{vox},volume=1.15[v0];[1:a]{vox},volume=1.2[v1];[2:a]{vox},volume=1.2[v2];[3:a]{vox},volume=1.2[v3];[4:a]{vox},volume=1.3[v4];"
      f"[5:a]{grok},volume=2.2[v5];[6:a]{dvf},volume=1.3[v6];"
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
