"""Original quiet ambience, synthesised from seeded noise. No samples, no music, no voice.  python3 ambience.py out.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; N = SR*10; t = np.arange(N)/SR; g = np.random.default_rng(90)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def slow(f): p = np.interp(t, np.arange(0, 11, 1/f), g.random(len(np.arange(0, 11, 1/f)))); return p
def put(buf, at, x, gain, pan=0.): i = int(at*SR); x = x[:N - i]*gain; buf[i:i+len(x), 0] += x*(1 - max(0, pan)); buf[i:i+len(x), 1] += x*(1 + min(0, pan))
def env(d, a=.005, p=5): x = np.arange(int(d*SR))/SR; return np.minimum(1, x/a)*np.exp(-x*p/d)
out = np.zeros((N, 2)); lvl = np.interp(t, [0, 3, 3.02, 6, 6.02, 10], [.5, .5, .75, .85, 1.2, 1.0])   # river level follows distance
for c in (0, 1): out[:, c] += (bp(g.normal(size=N), 300, 1400)*.30 + bp(g.normal(size=N), 1500, 5000)*.10*(.5 + slow(6)))*lvl*.5; out[:, c] += bp(g.normal(size=N), 120, 420)*.22*(.4 + .6*slow(.8))   # stream + breeze
for _ in range(130): f = g.uniform(350, 1100); d = g.uniform(.03, .08); x = np.arange(int(d*SR))/SR; at = g.uniform(0, 9.8); put(out, at, np.sin(2*np.pi*(f*x + f*2.2*x*x))*np.sin(np.pi*x/d)**2, .010*np.interp(at, [0, 6, 6.01, 10], [.5, .8, 1.3, 1]), g.uniform(-.5, .5))   # bubbles
x = np.arange(int(1.35*SR))/SR; ph = np.cumsum(70 + 45*np.sin(x*3.1)**2 + 12*np.sin(x*17))/SR; saw = (ph % 1) - .5; put(out, .25, bp(saw*(1 + .4*g.normal(size=len(x))), 260, 1700)*np.sin(np.pi*x/1.35)**.6, .075)   # hinge creak
put(out, 1.52, bp(g.normal(size=int(.25*SR)), 90, 500)*env(.25, .002, 7), .55)   # lid settles
x = env(.7, .1, 2.5); put(out, 1.03, bp(g.normal(size=len(x)), 2200, 7500)*x*(g.random(len(x)//400 + 1).repeat(400)[:len(x)]), .16, .15)   # husk scrape
put(out, 1.72, bp(g.normal(size=2400), 900, 4000)*env(.05, .001, 6), .18, .15)
put(out, 3.52, bp(g.normal(size=int(.12*SR)), 250, 1400)*env(.12, .001, 7), .22, .2)
put(out, 6.40, bp(g.normal(size=int(.34*SR)), 800, 4200)*np.sin(np.linspace(0, np.pi, int(.34*SR))), .07, -.1); put(out, 6.93, bp(g.normal(size=int(.16*SR)), 110, 900)*env(.16, .001, 7), .75); put(out, 7.02, bp(g.normal(size=int(.10*SR)), 200, 1500)*env(.1, .001, 7), .25)   # fish lands
for i in range(8):
    at = 7.42 + .36*i + .33
    if at < 9.9: put(out, at, bp(g.normal(size=int(.09*SR)), 150, 1100)*env(.09, .006, 5), .10, .1)
for _ in range(75): put(out, g.uniform(6, 9.95), bp(g.normal(size=1400), 1200, 8000)*env(1400/SR, .0005, 8), g.uniform(.03, .16), .3)   # fire crackle
f = np.minimum(1, np.minimum(t/.12, (10 - t)/.25)); out *= f[:, None]; out *= 10**(-14/20)/np.abs(out).max(); wavfile.write(sys.argv[1], SR, (out*32767).astype(np.int16)); print('peak dBFS', 20*np.log10(np.abs(out).max()), 'rms', 20*np.log10(np.sqrt((out**2).mean())))
