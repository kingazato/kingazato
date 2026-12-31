# tac.py: tanrı tacının oturacağı çevre. Başlığı eğik bir düzlemle keser, her açıda en dıştaki yüzeyin merkeze uzaklığını verir (godKits.js SB, AB)
import os, pickle, sys, numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'onder')]
def isin(V, F, o, d):
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; e1, e2 = b - a, c - a; p = np.cross(d, e2); k = (e1 * p).sum(1); ok = abs(k) > 1e-12; k = np.where(ok, k, 1)
    s = o - a; u = (s * p).sum(1) / k; q = np.cross(s, e1); v = (q @ d) / k; t = (e2 * q).sum(1) / k; m = ok & (u >= -1e-4) & (v >= -1e-4) & (u + v <= 1.0001) & (t > 0); return t[m].max() if m.any() else np.nan
BASLIK = ('baslik', 'baslikbiye', 'tepedikis')
for ad, y, z, egim, parca in [('suikast2', 1.712, .05, .16, BASLIK), ('ayca2', 1.70, .06, .16, BASLIK), ('barbar2', 1.768, .045, .15, ('alinbag', 'alintasc', 'sac')), ('saman2', 1.752, .04, .12, ('bork', 'tac', 'tactasc')), ('demir2', 1.738, .05, .06, ('migfer', 'migferserit', 'migferkusak'))]:
    D = pickle.load(open(f"{os.environ['CIKTI']}/{ad}.pkl", 'rb')); P = [p for p in D['PR'] if p['ad'] in parca]
    R = []
    for i in range(13):
        a = np.pi * i / 12; r = []
        for s in (1, -1):
            for p in P: r.append(isin(p['V'], np.asarray(p['F'])[:, :3], np.array([0, y, z]), np.array([s * np.sin(a), egim * np.cos(a), np.cos(a)])))
        R.append(float(np.nanmax(r)))
    print(ad, 'c', [0, y, z], 'egim', egim, 'r', [round(x, 3) for x in R])
    print('  kemik ebeveyn', [(k, u) for k, u, h, t in D['K'] if k.startswith(('UpperArm', 'Head', 'Shoulder', 'Clav'))])
