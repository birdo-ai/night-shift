"""sound.py - the whole soundtrack of Peck, made from numbers. No samples, no voice.   python -X utf8 sound.py out.wav
Times are in beats, the same as in film.js (128 a minute, 32 beats = 15 s). The pecks are the drums."""
import sys, wave
import numpy as np
SR, B, LEN = 48000, 60 / 128, 15.0
rng = np.random.default_rng(42)
T = lambda d: np.arange(int(d * SR)) / SR
noise = lambda t: rng.standard_normal(len(t))
decay = lambda t, a, d: np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / d)
sine = lambda t, f: np.sin(2 * np.pi * f * t)
def glide(t, f0, f1, k): return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / k)) / SR)
def band(x, lo, hi, p=4):
    n = len(x) + 2048; f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); return np.fft.irfft(np.fft.rfft(x, n) / np.sqrt((1 + (lo / f) ** (2 * p)) * (1 + (f / hi) ** (2 * p))), n)[:len(x)]
note = lambda n: 440 * 2 ** ((n - 69) / 12)                       # midi number to hertz

# ---------- instruments ----------
def knock(f=587, hard=1.0):                                       # beak on a hollow block: a click, then five wooden tones
    t = T(.35); j = 1 + rng.uniform(-.012, .012, 5)
    x = sum(a * sine(t, f * r * k) * np.exp(-t / d) for a, r, d, k in zip((1, .55, .42, .25, .16), (1, 2.26, 3.61, 5.4, 7.7), (.050, .030, .020, .012, .008), j))
    return hard * (np.minimum(t / .0004, 1) * x * .5 + .55 * glide(t, 330, 150, .02) * decay(t, .0006, .035) + .5 * band(noise(t), 2200, 11000) * decay(t, .0002, .0028))
def slam(f=62, d=.30, dirt=1.0):                                  # heavy block on stone
    t = T(.9); return glide(t, f * 2.6, f * .72, .045) * decay(t, .002, d) + dirt * (.5 * band(noise(t), 90, 900) * decay(t, .001, .06) + .22 * band(noise(t), 1500, 6000) * decay(t, .0005, .018) + .25 * sum(sine(t, k) * np.exp(-t / .05) for k in (233, 409, 777)))
def clack(f=900): t = T(.12); return (sine(t, f) + .6 * sine(t, f * 1.73) + .4 * sine(t, f * 2.9)) * decay(t, .0005, .016) * .5 + .25 * band(noise(t), 1500, 8000) * decay(t, .0003, .006)
def scrape(d=.17, lo=350, hi=2600): t = T(d); g = np.interp(t, np.linspace(0, d, 24), rng.uniform(.35, 1, 24)); return band(noise(t), lo, hi) * g * np.sin(np.pi * (t / d) ** .5) ** 1.5
def creak(d, f0, f1):                                             # something heavy about to go: slow stick and slip
    t = T(d); ph = np.cumsum(np.linspace(f0, f1, len(t)) * (1 + .12 * np.interp(t, np.linspace(0, d, 14), rng.uniform(-1, 1, 14)))) / SR; x = np.zeros(len(t)); x[1:][np.diff(np.floor(ph)) > 0] = 1
    k = T(.05); h = sum(a * sine(k, f) * np.exp(-k / q) for a, f, q in ((1, 520, .008), (.8, 910, .006), (.5, 1480, .004), (.3, 2300, .003))); return np.convolve(x, h)[:len(t)] * np.sin(np.pi * t / d) ** .5
def swish(d=.35, lo=500, hi=6000, peak=.55): t = T(d); u = t / d; return band(noise(t), lo, hi) * np.where(u < peak, (u / peak) ** 2.2, ((1 - u) / (1 - peak)) ** 1.6)
def pop(f=360): t = T(.16); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.6 * np.minimum(t / .05, 1))) / SR) * decay(t, .002, .03)
def buzz(d=.24): t = T(d); w = sum(sine(t, 152 * k) / k for k in (1, 2, 3, 4, 5, 7)); return (band(w, 130, 1400) * .5 + .3 * band(noise(t), 700, 3500) * (sine(t, 152) > .3)) * np.minimum(t / .008, 1) * np.minimum((d - t) / .03, 1)
def ping(n): t = T(.8); f = note(n); return sum(a * sine(t, f * r) * np.exp(-t / d) for a, r, d in ((.6, 1, .20), (.28, 2.0, .11), (.16, 3.98, .05), (.08, 9.1, .015))) * np.minimum(t / .001, 1)
def bell(n): t = T(1.8); f = note(n); return sum(a * sine(t, f * r) * np.exp(-t / d) for a, r, d in ((.5, 1, .55), (.3, 2.76, .35), (.25, 5.40, .20), (.12, 8.93, .10))) * np.minimum(t / .0006, 1)
def pizz(n, d=.16, bright=1.0): t = T(.7); f = note(n); return sum(np.sin(np.pi * k * .19) / k ** (1.25 / bright) * sine(t, f * k * (1 + .0002 * k * k)) * np.exp(-t * (1 / d + 2.6 * k)) for k in range(1, 22)) * np.minimum(t / .0015, 1)
def marimba(n): t = T(.6); f = note(n); return (sine(t, f) * np.exp(-t / .16) + .35 * sine(t, f * 3.93) * np.exp(-t / .035) + .12 * sine(t, f * 9.6) * np.exp(-t / .012)) * np.minimum(t / .001, 1)
def saw(n, d, cut, det=.006, a=.005, r=.08):                      # warm chord voice: a few detuned saws, rounded off
    t = T(d + r); x = np.zeros(len(t)); f = note(n)
    for v in (-1, -.35, .4, 1): ph = f * (1 + v * det) * t + rng.random(); x += 2 * (ph % 1) - 1
    return band(x, 60, cut, 2) * .25 * np.minimum(t / a, 1) * np.minimum(np.maximum(d + r - t, 0) / r, 1)
def kick(): t = T(.45); return glide(t, 190, 47, .028) * decay(t, .001, .15) + .3 * band(noise(t), 1800, 7000) * decay(t, .0003, .004)
def clap(): t = T(.3); return band(noise(t), 900, 5200) * sum(decay(np.maximum(t - o, 0), .0008, d) * (t >= o) * g for o, d, g in ((0, .006, .6), (.011, .006, .6), (.022, .065, 1)))
def hat(d=.03): t = T(.12); return band(noise(t), 7000, 15000) * decay(t, .0005, d)

# ---------- mixing desk ----------
N = int(LEN * SR); bus = {k: np.zeros((N + SR * 4, 2)) for k in ('fx', 'mus', 'room', 'hall')}
def put(at, x, g=1.0, pan=0.0, room=.12, hall=0.0, to='fx', secs=False):
    i = int(round((at if secs else at * B) * SR)); a = (pan + 1) * np.pi / 4; y = np.stack([x * np.cos(a), x * np.sin(a)], 1) * g * 1.414
    if i < 0: y, i = y[-i:], 0
    for k, s in ((to, 1), ('room', room), ('hall', hall)):
        if s: bus[k][i:i + len(y)] += y * s

# ===== the word lands =====
for i in range(6): put(.3 + i * .075, slam(66 - i * 3, .16 + .03 * i, 1), .42 + .07 * i, -.5 + .2 * i, .2, .18 + .06 * i)
put(.675, slam(41, .55, .4), .8, 0, .1, .5)
for i in range(3): put(1.5 + i * .5, clack(700 + 90 * i), .30, -.35 + .35 * i, .25)
for i in range(5): put(1.5 + i * .5, clack(2500 if i % 2 else 1900), .10 + .025 * i, .1, .35)       # a clock: somebody is waiting for money
# ===== it wakes up =====
put(4, pop(300), .30, -.05, .3); put(4.12, pop(420), .18, -.05, .3)
put(4.22, scrape(.10, 900, 4200), .10, -.1); put(4.62, scrape(.12, 900, 4200), .10, .05)
put(5, pop(520), .55, 0, .3); put(5, clack(1250), .25); put(5, ping(74), .16, 0, .4); put(5.06, ping(81), .13, .1, .4)
for i in range(3): put(5.05 + i * .06, clack(640 - 50 * i), .22, .2 + .2 * i, .3)      # the beak pushes A, I, D aside
put(5.55, creak(.17, 60, 130), .16); put(6.1, swish(.36, 500, 5200, .35), .30, 0, .2)
put(7, slam(72, .14, .9), .75, .05, .3, .1)
for i in range(3): put(6.97 + i * .055, clack(560 - 60 * i), .34, .25 + .25 * i, .3)
# ===== pecks =====
HITS = [(8, 1), (12, 1), (12.5, 1), (16, .8), (16.25, .8), (16.5, .8), (16.75, .8)] + [(19.25 + i / 8, .5) for i in range(10)]
for n, (b, f) in enumerate(HITS):
    roll = f == .5; tune = 587 * (2 ** ((n - 7) / 24) if roll else 1)
    put(b, knock(tune, 1), 1.0 if not roll else .84 + .03 * (n - 7), -.12, .30, .10 if not roll else .04); put(b, slam(95, .07, .5), .35 * f, -.12, .1)
    put(b + .02, scrape(.15 if not roll else .06, 260, 1900), .34 * f, -.3, .2)
    if b >= 16: [put(b + .08 + .12 * k + rng.uniform(0, .08), clack(rng.uniform(2600, 5200)), .035, rng.uniform(-.5, .3), .3) for k in range(1 if roll else 2)]
# ===== the phone =====
def message(b, n, g=1.0, pan=.35): put(b, buzz(), .26 * g, pan, .1); put(b, ping(n), .24 * g, pan, .25); put(b + .16, ping(n + 5), .24 * g, pan, .25); put(b - .06, swish(.12, 1200, 7000, .6), .10 * g, pan)
put(8.5, swish(.16, 700, 5000, .3), .16); message(8.75, 81); put(13, swish(.14, 700, 5000, .3), .12); message(13.1, 81); message(14.25, 82)
run = [74, 76, 77, 79, 81, 82, 85, 86, 88, 89, 91, 93]
for i, n in enumerate(run): b = 17.05 + (i / 4 if i < 4 else 1 + (i - 4) / 8); put(b, ping(n), .24 + .008 * i, .1 + .04 * i, .22); put(b, buzz(.10), .20, .35); put(b, clack(480 + 25 * i), .16, .3)
# ===== holding its breath, one small tok, over the edge =====
put(20.55, creak(.24, 30, 62), .26, -.45, .35); put(21.22, slam(120, .05, .8), .34, -.45, .3, .05); put(21.22, clack(420), .24, -.45, .35); put(21.38, clack(470), .10, -.45, .35)   # nearly goes, comes back
put(21.42, creak(.14, 26, 50), .17, -.45, .35); put(21.84, clack(440), .17, -.45, .35)
put(22, knock(698, .8), .50, -.15, .45, .12)
put(22.12, creak(.48, 26, 120), .34, -.5, .3); put(22.35, scrape(.42, 180, 1500), .55, -.55, .25); put(22.9, swish(.62, 160, 1500, .75), .22, -.6, .2)
# ===== the crash, and the colour comes on =====
put(24, slam(36, .75, 1.6), 1.25, -.25, .1, .55); put(24, slam(58, .3, 1.6), .8, -.4, .2, .3); put(24.02, band(noise(T(.9)), 120, 2600) * decay(T(.9), .002, .22), .40, -.3, .1, .5)
for o, f in ((.22, 70), (.36, 92), (.58, 80), (.74, 120)): put(24 + o, slam(f, .08, 1.3), .30 * (1 - o * .6), rng.uniform(-.8, -.2), .3, .2)
put(24.05, pop(620), .14, -.2, .3); put(24.12, swish(.40, 500, 6000, .4), .26, 0, .2)
put(25, slam(74, .15, .8), .62, 0, .25, .1); put(25.02, clack(620), .3, .2, .3)
# ===== paid =====
for n, o in ((93, 0), (98, .14)): put(25 + o, bell(n), .20, .2, .3, .25)
put(25.35, swish(.22, 1500, 8000, .4), .08)
put(27, knock(587, 1), .85, -.1, .3, .1)
for i, (o, n) in enumerate(((.06, 81), (.34, 85), (.62, 88))): put(27 + o, swish(.26, 700, 6500, .5), .16, -.1 + .3 * i, .2); put(27 + o + .5, clack(700 + 120 * i), .22, -.1 + .3 * i, .3); put(27 + o + .06, bell(n), .13, -.1 + .3 * i, .3, .15)
put(28, swish(.30, 900, 7000, .3), .10); put(28.6, swish(.22, 1500, 8000, .4), .06)
put(29.12, creak(.16, 60, 140), .20, -.1, .2)                       # it winds up for one more, and everything stops
put(29.94, clack(1900), .10, -.1, .3); put(30.26, clack(2300), .10, -.1, .3)
put(30.2, scrape(.10, 900, 4200), .07, -.1); put(30.72, scrape(.13, 700, 3600), .09, -.1); put(31.03, slam(105, .06, .5), .42, -.1, .35, .1); put(31.03, clack(560), .34, -.1, .35)

# ---------- music: sneaking in D minor, waiting on A, home in D major ----------
M = dict(to='mus', room=.18)
for b, n, g in [(8, 38, 1), (9.5, 45, .7), (10, 50, .8), (10.5, 53, .8), (11, 52, .8), (11.5, 49, .8), (12, 38, 1), (12.5, 50, .8), (13, 53, .85), (13.5, 52, .85), (14, 53, .85), (14.5, 56, .9), (15, 57, .95), (15.5, 56, .9)]: put(b, pizz(n), .50 * g, -.15, **M)
for b, n in [(10, 62), (10.5, 65), (11, 64), (11.5, 61), (13, 65), (13.5, 64), (14, 65), (14.5, 68), (15, 69), (15.5, 68)]: put(b, marimba(n + 12), .10, .25, **M)
for i in range(8): put(8 + i, pizz(26 + (7 if i % 2 else 0) + 12, .10), .30, 0, **M)
for i in range(28): b = 16 + i / 8 * 1.0; g = (b - 16) / 3.5; put(b, pizz(45 if i % 2 == 0 else 57, .09), .24 + .26 * g, -.1, **M) if b < 19.5 else None
for i in range(5): put(16 + i, pizz(33, .3), .55, 0, **M)
for i in range(12): put(19 + i / 8, saw(45 + 12 * (i % 2), .05, 700 + 260 * i), .13 + .022 * i, 0, **M)
t = T(3.4 * B); r = band(noise(t), 300, 9000) * (t / t[-1]) ** 3 * .30 + np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * t / t[-1])) / SR) * (t / t[-1]) ** 2.5 * .10; put(17.1, r, .55, 0, **M)
for i in range(21): b = 10 + i / 2; put(b, hat(.016), .05 + .004 * i, .3, **M) if b < 20.4 else None
D, G, A = (50, 57, 62, 66, 69), (55, 59, 62, 67, 71), (57, 61, 64, 69, 73)
for b, ch, d, g in [(24, D, .30, 1), (24.75, D, .12, .7), (25, D, .30, .9), (25.75, D, .12, .7), (26, G, .30, .9), (26.75, G, .12, .7), (27, A, .25, .9), (27.5, A, .25, .85), (28, D, .68, 1)]:
    for i, n in enumerate(ch): put(b, saw(n + 0, d, 2600), .15 * g, -.6 + .3 * i, to='mus', room=.2, hall=.06)
for b, n in [(24, 26), (24.5, 38), (24.75, 38), (25, 33), (25.5, 38), (26, 31), (26.5, 43), (26.75, 43), (27, 33), (27.5, 45), (28, 26), (28.5, 38), (28.75, 38), (29, 33)]: put(b, saw(n + (12 if n < 30 else 0), .16, 520, .003), .55, 0, to='mus', room=.02); put(b, sine(T(.24), note(n + (12 if n < 30 else 0))) * decay(T(.24), .004, .12), .42, 0, to='mus', room=0)
for b, n in [(24, 74), (24.5, 78), (25, 81), (25.5, 78), (25.75, 81), (26, 83), (26.5, 79), (27, 81), (27.28, 85), (27.56, 88), (28, 90), (28.5, 86), (28.75, 86), (29, 81), (31.03, 86)]: put(b, marimba(n), .30, .2, to='mus', room=.25, hall=.05); put(b, marimba(n - 12), .16, -.2, **M)
for b in range(24, 30): put(b, kick(), .85, 0, to='fx', room=.02)
for b in (25, 27, 29): put(b, clap(), .34, .05, room=.3)
for i in range(10): put(24.5 + i / 2, hat(.03 if i % 2 else .05), .12, .35, room=.1)

# ---------- echo of the room, balance, loudness ----------
def echo(x, secs, bright, pre):
    n = int(secs * 1.6 * SR); t = np.arange(n) / SR; out = np.zeros((len(x), 2)); m = 1 << int(np.ceil(np.log2(len(x) + n)))
    for c in (0, 1): h = band(np.random.default_rng(9 + c).standard_normal(n), 180, bright, 2) * np.exp(-6.9 * t / secs); h[:int(pre * SR)] = 0; h /= np.sqrt((h ** 2).sum()); out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], m) * np.fft.rfft(h, m), m)[:len(x)]
    return out
duck = np.ones(len(bus['mus']))                                   # music steps back for the big hits
for b, depth, d in [(24, .55, .16)] + [(b, .35, .10) for b in range(25, 30)] + [(b, .35, .08) for b, f in HITS if f > .5]: i = int(b * B * SR); t = T(d * 4); duck[i:i + len(t)] *= 1 - depth * np.exp(-t / d)
mix = bus['fx'] + bus['mus'] * duck[:, None] * .95 + echo(bus['room'], .45, 6500, .004) * .9 + echo(bus['hall'], 2.1, 4200, .018) * .9
mix = mix[:N]; air = np.random.default_rng(3).standard_normal((N, 2)); mix += np.stack([band(air[:, c], 120, 1800, 2) for c in (0, 1)], 1) * .004   # the room is never completely dead
mix -= mix.mean(0); mix += np.stack([band(mix[:, c], 4500, 20000, 1) for c in (0, 1)], 1) * .8   # a little air on top
mix *= 1.5 / np.percentile(np.abs(mix), 99.9)
mix = np.tanh(mix * .92) / np.tanh(1.5)                           # soft ceiling
fade = np.minimum((LEN - np.arange(N) / SR) / .12, 1)[:, None]; mix *= fade; mix *= .89 / np.abs(mix).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
