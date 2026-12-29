"""Sound design + mix. Every effect is synthesised here (original, no samples), music comes from audio/music.
usage: python audio/mix.py demo   -> out/demo/mix.wav (-14 LUFS, narration always in front)"""
import sys, json, subprocess, pathlib, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
ep = sys.argv[1]; O = pathlib.Path('out') / ep; tl = json.load(open(O / 'timeline.json')); SR = 48000; N = int(tl['duration'] * SR); R = np.random.default_rng(7)
bp = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'bp', fs=SR, output='sos'), x); lp = lambda x, f, o=2: sosfilt(butter(o, f, 'lp', fs=SR, output='sos'), x); hp = lambda x, f, o=2: sosfilt(butter(o, f, 'hp', fs=SR, output='sos'), x)
T = lambda d: np.arange(int(d * SR)) / SR; nz = lambda d: R.standard_normal(int(d * SR)); bus = np.zeros((N, 2))
def put(x, t, g=1, pan=0):
    i = int(t * SR); x = x[:max(0, N - i)]; a = (pan + 1) * np.pi / 4; bus[i:i + len(x), 0] += x * g * np.cos(a); bus[i:i + len(x), 1] += x * g * np.sin(a)
def fade(x, a=.4, b=.4): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n) ** 1.5; x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def slow(d, f=.6, lo=.5): k = lp(R.standard_normal(int(d * SR) + SR), f, 1)[SR // 2:][:int(d * SR)]; k = (k - k.min()) / (np.ptp(k) + 1e-9); return lo + (1 - lo) * k
def boom(d=1.6, f=48): t = T(d); return np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 14)) / 14 * 4)) * np.exp(-t * 3.2) + lp(nz(d), 180) * np.exp(-t * 9) * 1.5
def whoosh(d=.55, a=300, b=2600): t = T(d); n = nz(d); e = np.sin(np.pi * t / d) ** 2; return (bp(n, a, a * 3) * (1 - t / d) + bp(n, b * .5, b) * (t / d)) * e
def thud(f=90, d=.16): t = T(d); return np.sin(2 * np.pi * f * t * (1 - t)) * np.exp(-t * 28) + lp(nz(d), 900) * np.exp(-t * 60) * .5
def step(): t = T(.09); return bp(nz(.09), 250, 2200) * np.exp(-t * 55)
def bird(f=3000): t = T(.12); return np.sin(2 * np.pi * (f * t + 500 * np.sin(2 * np.pi * 9 * t) / 30)) * np.sin(np.pi * t / .12) ** 2
def sum_crackle(d):
    x = lp(nz(d), 380) * .3 * slow(d, 2)
    for _ in range(int(d * 17)): i = R.integers(0, max(1, len(x) - 900)); L = R.integers(120, 800); x[i:i + L] += bp(R.standard_normal(L + 400), 900, 7000)[:L] * np.exp(-np.arange(L) / 90) * R.uniform(.1, 1)
    return x
wind = lambda d, f=420: bp(nz(d), f * .4, f * 1.8, 1) * slow(d, .5, .25); rain = lambda d: hp(nz(d), 1400, 1) * .5 * slow(d, .8, .8) + bp(nz(d), 300, 900) * .35
river = lambda d: bp(nz(d), 300, 1500, 1) * slow(d, 3, .7) + bp(nz(d), 1800, 4500, 1) * slow(d, 7, .3) * .35
def trumpet(d=1.25):  # mammoth call: glottal saw through moving formants
    t = T(d); f = 215 + 190 * np.sin(np.pi * np.minimum(1, t / d * 1.15)) + 9 * np.sin(2 * np.pi * 23 * t); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1; s = np.tanh(s * 2 + .4 * lp(nz(d), 1200)); return fade(bp(s, 350, 1500) + .7 * bp(s, 1700, 3200), .06, .35)
def shout(f=165, d=.5): t = T(d); ph = np.cumsum(f * (1 + .25 * np.sin(np.pi * t / d)) + 3 * R.standard_normal(len(t))) / SR; s = 2 * (ph % 1) - 1; return fade(bp(s, 550, 950) + .6 * bp(s, 1050, 1500) + .15 * bp(s, 2300, 3000), .05, .22)
def crowd(d, n=16): x = np.zeros(int((d + .7) * SR)); [None for _ in range(n) if x.__setitem__(slice(i := int(R.uniform(0, d) * SR), i + (L := len(s := shout(R.uniform(120, 330), R.uniform(.35, .65))))), x[i:i + L] + s * R.uniform(.4, 1))]; return x / n ** .5
def beep(f, d=.13): t = T(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t * 200) * np.exp(-t * 14)
def pluck(f, d=1.2): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3 + 2 * k)) / k for k in (1, 2, 3, 4))
def tick(): t = T(.03); return np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 190)
cue = lambda s, w, n=0: next((x['a'] for x in [y for y in s['words'] if y['w'].lower().strip('.,!?') == w.lower()][n:]), s['start'] + s['dur'] / 2)
put(boom(1.9, 52), 0, .75); put(whoosh(.5), tl['cover'] - .4, .5)
for s in tl['shots']:
    a, d, k = s['start'], s['dur'], s['id']; e = a + d
    if s is not tl['shots'][0]: put(whoosh(.36, 400, 3000), a - .2, .28)
    if k == 'valley': put(fade(river(d)), a, .16); [put(bird(R.uniform(2500, 4200)), a + .3 + R.uniform(0, d - .6), R.uniform(.04, .1), R.uniform(-.8, .8)) for _ in range(16)]
    if k == 'lineup':
        put(crowd(.7, 14), cue(s, 'One', 1) + .15, .22, .2); c = cue(s, 'Same'); put(boom(1, 60), c, .4); q = (e - c) * .62; [put(thud(80 + i * 2), c + .05 + q * (i / 30) ** .9, .28, -.5 if i % 2 else .5) for i in range(30)]
    if k == 'hunt': put(trumpet(), a + .25, .34, .35); put(crowd(d - .5, 34), a + .1, .32, -.35); [put(thud(52, .24), a + i * .19, .62, .3) for i in range(int(d / .19))]; [put(step(), a + R.uniform(0, d), .3, -.4) for _ in range(90)]; [put(whoosh(.3, 900, 5200), a + .8 + i * .28, .22, i * .2 - .5) for i in range(6)]
    if k == 'phone': n = cue(s, 'signal') + .2; put(fade(wind(d, 300)), a, .1); [put(beep(880), a + .35 + i * .45, .1) for i in range(int((n - a - .4) / .45))]; put(beep(330, .2), n, .28); put(beep(233, .35), n + .16, .3)
    if k == 'empty': put(fade(wind(d + .4, 520)), a, .42); put(thud(120, .3), a + .35, .5); put(pluck(146.8), a + .4, .1)
    if k == 'harvest': put(fade(wind(d, 700)), a, .12); [put(bp(nz(.3), 1500, 6000) * np.sin(np.pi * T(.3) / .3) ** 2, a + .2 + i * 1.31, .12, R.uniform(-.5, .5)) for i in range(int(d / 1.31))]; [put(step(), a + i * .665, .2) for i in range(int(d / .665))]
    if k == 'winter': c = cue(s, 'Both'); put(whoosh(1.1, 200, 1500), a, .35); put(fade(wind(d, 620), .8), a, .42); put(fade(sum_crackle(d)), a, .42); put(whoosh(.45, 500, 4200), c - .35, .6)
    if k == 'fever': put(fade(rain(d), .3, .5), a, .2); c = cue(s, 'cavemen'); put(fade(sum_crackle(c - a)), a, .3); [put(np.sin(2 * np.pi * (R.uniform(260, 520) * T(.07) + 900 * T(.07) ** 2)) * np.sin(np.pi * T(.07) / .07), a + R.uniform(0, max(.3, c - a - .3)), .07) for _ in range(38)]; put(boom(2, 42), c - .1, .42); [put(thud(210, .07), c + (e - c) * .8 * (i / 19), .14, R.uniform(-.4, .4)) for i in range(19)]
    if k == 'final': [put(tick(), a + d * .5 * (i / 46) ** .8, .09) for i in range(46)]; put(whoosh(d * .5, 200, 2200), a, .18); [put(boom(1.1, 58), w['a'] - .03, .5) for w in s['words'] if w['w'].lower().startswith(('fifty', 'seventy'))]
    if k == 'together': put(fade(river(d)), a, .09); t = T(.12); put(bp(nz(.12), 700, 5000) * np.exp(-t * 60), a + 1.0, .75); c = cue(s, 'ninety-two'); put(crowd(1.6, 60), c - .05, .5); put(crowd(1.6, 40), c + .9, .3); [put(pluck(f, 2), c + i * .07, .13, i * .3 - .4) for i, f in enumerate((293.7, 370, 440, 587.3))]; put(fade(sum_crackle(d)), a, .15)
ir = R.standard_normal((int(.9 * SR), 2)) * np.exp(-np.arange(int(.9 * SR)) / SR * 6)[:, None]; bus = bus * .9 + .012 * np.stack([fftconvolve(bus[:, c], lp(ir[:, c], 4500))[:N] for c in (0, 1)], 1)
v, _ = sf.read(O / 'voice.wav'); v = np.pad(v, (0, max(0, N - len(v))))[:N]; m, ms = sf.read('audio/music/valley-of-two-camps.flac', always_2d=True); assert ms == SR
m = np.tile(m, (int(np.ceil(N / len(m))), 1))[:N] if len(m) < N else m[:N]; n = int(1.3 * SR); m = m.copy(); m[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.2; m[:2400] *= np.linspace(0, 1, 2400)[:, None]
rms = lambda x: np.sqrt((x ** 2).mean()); act = np.abs(lp(np.abs(v), 6, 1)) > .012; V = v * (.12 / rms(v[act])); m *= .12 / rms(m)
env = lp(act.astype(float), 3.2, 1).clip(0, 1); duck = lambda lo, hi: (hi + (lo - hi) * env)[:, None]  # smooth ducking keyed by speech
mix = V[:, None] + m * duck(.16, .42) + bus * duck(.4, 1.0); dry = m * duck(.16, .42) + bus * duck(.4, 1.0)
print('voice over bed while speaking: %.1f dB' % (20 * np.log10(rms(V[act]) / rms(dry[act].mean(1))))); mix = np.tanh(mix * 1.1) / 1.1; sf.write(O / 'pre.wav', mix, SR, subprocess and 'PCM_24')
f = 'loudnorm=I=-14:TP=-1.5:LRA=9'; j = subprocess.run(['ffmpeg', '-hide_banner', '-i', O / 'pre.wav', '-af', f + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(j[j.rindex('{'):])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O / 'pre.wav', '-af', f + f":measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}", '-ar', '48000', O / 'mix.wav'], check=True); (O / 'pre.wav').unlink()
