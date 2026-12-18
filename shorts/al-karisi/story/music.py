# Synthesized score + SFX (no samples, no third-party audio -> no copyright claims). Reads the beat times from timeline.ts.
import re, numpy as np, soundfile as sf, sys
src = open('../src/videos/05_al_karisi/timeline.ts').read()
R = eval(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', src).group(1)); END = float(re.search(r'VOICE_END = ([\d.]+)', src).group(1))
SR = 48000; N = int((END + 0.5) * SR); t = np.arange(N) / SR; out = np.zeros((N, 2))
rng = np.random.default_rng(7)
def env(a, b, fi=1.0, fo=1.0):
    e = np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1); return e * e * (3 - 2 * e)
def add(x, a=0.0, pan=0.0, g=1.0):
    i = int(a * SR); x = x[: max(0, N - i)]; out[i:i + len(x), 0] += x * g * (1 - pan) ; out[i:i + len(x), 1] += x * g * (1 + pan)
def lp(x, k):   # one-pole lowpass
    y = np.zeros_like(x); a = k; acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
night = [('hook', 'laugh'), ('ribbon', 'disguise'), ('disguise', 'sleep'), ('sleep', 'feet'), ('stab', 'morning'), ('end', None)]
seg = lambda a, b: (R[a], R[b] if b else END + 0.5)
# 1) low drone (D2 + A2, slow beating) through the whole film, dips on the day beats, cut at "feet"
base = np.zeros(N)
for f0, amp in [(73.42, 0.5), (110.0, 0.28), (146.8, 0.12), (77.78, 0.08)]:   # D, A, D, Eb (dissonant shimmer)
    base += amp * np.sin(2 * np.pi * f0 * t + 0.4 * np.sin(2 * np.pi * 0.07 * t))
lvl = 0.35 * np.ones(N)
for a, b in [('laugh', 'ribbon'), ('morning', 'pull')]: lvl -= 0.22 * env(*seg(a, b), 0.3, 0.3)
lvl += 0.25 * env(R['legend'], R['sleep'], 1.5, 0.5) + 0.35 * env(R['door'], R['feet'], 2.0, 0.05)
lvl *= 1 - env(R['feet'], R['feet'] + 2.6, 0.03, 0.6)   # silence: "ve ayaklari..."
out[:, 0] += base * lvl * 0.5; out[:, 1] += base * lvl * 0.5
# 2) wind / night air (filtered noise) on night beats
wn = lp(rng.standard_normal(N), 0.02) * 6
wl = np.zeros(N)
for a, b in night: wl += env(*seg(a, b), 0.6, 0.6)
wl *= 1 - env(R['feet'], R['feet'] + 2.6, 0.03, 0.6)
out[:, 0] += wn * wl * 0.05; out[:, 1] += np.roll(wn, 900) * wl * 0.05
# 3) a slow plucked motif (saz-like: decaying harmonics) in the Hicaz flavour, sparse
def pluck(f, d=1.6):
    n = int(d * SR); tt = np.arange(n) / SR; x = sum((0.6 ** h) * np.sin(2 * np.pi * f * (h + 1) * tt) for h in range(6)); return x * np.exp(-tt * 3.2) * 0.25
HICAZ = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33]   # D Eb F# G A Bb C D
motif = [4, 3, 2, 1, 2, 1, 0]
for a, b in [('hook', 'laugh'), ('legend', 'water'), ('years', 'pull')]:
    s0, s1 = seg(a, b); k = 0; x = s0 + 0.3
    while x < s1 - 0.5: add(pluck(HICAZ[motif[k % len(motif)]] / 2), x, pan=0.2 * ((k % 2) * 2 - 1), g=0.5); x += 0.75 if k % 4 != 3 else 1.5; k += 1
# 4) SFX
def ting(f=2600, d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 5) * 0.35
def creak(d=1.6):
    n = int(d * SR); tt = np.arange(n) / SR; f = 180 + 90 * np.sin(2 * np.pi * 1.3 * tt) + 40 * rng.standard_normal(n).cumsum() / np.sqrt(n) * 3
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sign(np.sin(ph)) * 0.5 + np.sin(ph * 2.01) * 0.3; x *= (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * tt))) * np.clip(tt / 0.05, 0, 1) * np.clip((d - tt) / 0.3, 0, 1)
    return lp(x, 0.25) * 0.35
def boom(d=2.4):
    n = int(d * SR); tt = np.arange(n) / SR; f = 55 * np.exp(-tt * 0.8); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6) * 0.9
def hit(d=1.0):
    n = int(d * SR); tt = np.arange(n) / SR; return (rng.standard_normal(n) * np.exp(-tt * 18) * 0.5 + np.sin(2 * np.pi * 80 * tt) * np.exp(-tt * 6))
def riser(d):
    n = int(d * SR); tt = np.arange(n) / SR; f = 200 + 900 * (tt / d) ** 2; return np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 2 * 0.15
add(ting(), R['needle'] + (R['son'] - R['needle']) * 0.55, g=0.8)
add(creak(), R['door'] + 0.05, pan=-0.5, g=0.9)
add(riser(R['feet'] - R['far']), R['far'])
add(boom(), R['feet'] + 0.05, g=1.0)
add(hit(), R['stab'] + (R['frozen'] - R['stab']) * 0.78, g=0.9); add(ting(3100, 1.6), R['stab'] + (R['frozen'] - R['stab']) * 0.78, g=0.7)
add(boom(3.0), R['end'] + 0.3, g=0.6)
# soft knock on "Kizim"
for k in range(2): add(hit(0.25) * 0.4, R['mother'] - 0.6 + k * 0.28, pan=-0.4, g=0.5)
m = np.max(np.abs(out)); out = out / m * 0.5
out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
sf.write('bed_raw.wav', out.astype(np.float32), SR); print('bed', round(len(out) / SR, 2))
