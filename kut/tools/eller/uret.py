#!/usr/bin/env python3
"""Sapı saran eller: işaretli uzaklık alanından (SDF) üretilir, src/data/hands.js'e yazılır.
Kullanım: python3 tools/eller/uret.py [önizleme.npz]   (numpy, scikit-image, fast-simplification)

Sağ elin uzayı: sap Y ekseninde (başparmak +Y), parmaklar +X'e uzanıp sapı -Z'den sarar, el sırtı +Z. Sol el Z'de aynalanır.
"""
import sys, base64, numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs

A = lambda *v: np.array(v, float)
smin = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)

smax = lambda a, b, k: -smin(-a, -b, k)

def cone(P, a, b, ra, rb):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)
def ell(P, c, r): q = (P - c) / r; l = np.linalg.norm(q, axis=-1); return (l - 1) * np.min(r)

def build(h):
    """h: s ölçek, r sap yarıçapı (metre, dünya), al önkol ile sap arası açı (derece), d bilek uzaklığı, w parmak kalınlığı, ten/tırnak"""
    s = h['s']; r = h['r'] / s; al = np.radians(h['al']); w = h.get('w', 1); F = A(np.sin(al), np.cos(al), 0)
    lng = h.get('l', 1); zb = r + .0135; W = -h.get('d', .086) * F + A(0, 0, zb - .004)
    ys = np.array([.0325, .0108, -.0108, -.031]) * (0.55 + .45 * w); fr = np.array([.0098, .0102, .0096, .0084]) * w
    L = np.array([[.043, .026, .021], [.047, .029, .022], [.044, .027, .021], [.035, .021, .019]]) * lng
    fingers, nails = [], []
    for i in range(4):
        rho = r + fr[i] * .93; J = np.array([-.004 - .004 * abs(i - 1.2), r + .0155 - .0015 * abs(i - 1)]); dirp = None; pts = [A(J[0], ys[i], J[1])]; turn = 0
        for j in range(3):
            D = np.hypot(*J); a = np.arctan2(J[1], J[0]); tl = np.sqrt(max(D * D - rho * rho, 0)); b = np.arctan2(rho, tl)
            q = a + np.pi + b                     # sapa teğet, saat yönünde
            v = np.array([np.cos(q), np.sin(q)]); J = J + v * L[i][j]
            pts.append(A(J[0], ys[i] * (1 - .035 * (j + 1)) - .0012 * (j + 1), J[1]))
            if j == 2: o = np.array([-v[1], v[0]]); mid = pts[-1] - A(v[0], 0, v[1]) * .003; o = o if o @ mid[[0, 2]] > 0 else -o; nails.append((mid + A(o[0], 0, o[1]) * fr[i] * .72, A(o[0], 0, o[1])))
        fingers.append(pts)
    ft = fr[0] * 1.16
    C0 = W + F * .024 + A(0, .017, -.006); M = A(-(r + .0145), .034, .002); I = A(-.008 - r * .25, .0355, -(r + 2 * fr[0] + ft * .62)); T = A(.017 + r * .1, .0225, -(r + 2 * fr[0] + ft * .72))
    thumb = [C0, M, I, T]
    if r > .018: # kalın sap: başparmak işaret parmağının yanında, sapın üstünde
        M = A(-(r + .0125), .037, -.003); thumb = [C0, M, A(-r * .72, .0455, -(r * .78 + ft * .9)), A(.0075, .047, -(r + ft * .8))]
    if h.get('fist'): thumb[2] = A(-.012, .030, -(r + 2 * fr[0] + .005)); thumb[3] = A(.012, .010, -(r + 2 * fr[0] + .010))
    tn = thumb[3] - (thumb[3] - thumb[2]) / np.linalg.norm(thumb[3] - thumb[2]) * .004; nails.append((tn + A(0, .1, -1) * ft * .72, A(0, .1, -1)))

    def sdf(P, part=False):
        palm = None
        for i in range(4): # tarak kemikleri
            a = W + F * .012 + A(0, ys[i] * .55, 0); k = fingers[i][0] + A(-.002, 0, -.0035)
            c = cone(P, a, k, .0165, .0125 * w); palm = c if palm is None else smin(palm, c, .012)
        palm = smin(palm, cone(P, C0, M, .0165 * w, .0145 * w), .012)                                       # başparmak yastığı
        palm = smin(palm, cone(P, W + F * .014 + A(0, -.018, -.004), A(-(r + .012), -.026, r * .45), .0145, .0135 * w), .012) # serçe yastığı
        q = P - (W - F * .02); al_ = q @ F; side = np.cross(F, A(0, 0, 1)); u, v = q @ side, q[..., 2]                 # bilek
        wr = np.hypot(u / 1.22, v) - .0205 * (0.6 + .4 * w); wr = smax(wr, np.abs(al_ - .012) - .022, .012)
        palm = smin(palm, wr, .014)
        if h.get('ten', 1):
            for i in range(4): palm = smin(palm, cone(P, W + F * .03 + A(0, ys[i] * .5, .0128), fingers[i][0] + A(-.012, 0, .0075), .0026, .0036), .006) # kirişler
        d = palm
        F_ = []
        for i in range(4):
            p = fingers[i]; f = cone(P, p[0], p[1], fr[i] * 1.14, fr[i] * 1.0)
            f = smin(f, cone(P, p[1], p[2], fr[i] * 1.05, fr[i] * .95), .003); f = smin(f, cone(P, p[2], p[3], fr[i] * .97, fr[i] * .84), .003)
            f = smin(f, np.linalg.norm(P - p[0] - A(0, 0, .0015), axis=-1) - fr[i] * 1.2, .005)          # boğum
            F_.append(f)
        fd = F_[0]
        for f in F_[1:]: fd = smin(fd, f, .0014)
        d = smin(d, fd, .0065)
        t = cone(P, thumb[1], thumb[2], ft * 1.12, ft * 1.0); t = smin(t, cone(P, thumb[2], thumb[3], ft * 1.03, ft * .86), .003)
        t = smin(t, cone(P, C0, M, .0155 * w, ft * 1.2), .008)
        d = smin(d, t, .0022)
        for c, n in nails: # tırnak yatağı
            d = np.maximum(d, -(np.linalg.norm(P - (c + n * .0088), axis=-1) - .0072)) if h.get('tirnak', 1) else d
        hole = np.hypot(P[..., 0], P[..., 2]) - (r - .0012)
        return np.maximum(d, -hole) if not h.get('fist') else d
    st = .0017; lo, hi = A(-.15, -.085, -.085), A(.085, .085, .085)
    ax = [np.arange(lo[i], hi[i], st) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    D = sdf(G); v, f, _, _ = marching_cubes(D, 0, spacing=(st,) * 3); v = v + lo
    f = f[:, ::-1]
    v, f = fs.simplify(v.astype(np.float32), f.astype(np.int64), target_count=h.get('tris', 1500), agg=3)
    e = .0008; g = np.stack([sdf(v + d) - sdf(v - d) for d in np.eye(3) * e], -1); n = g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    if (np.einsum('ij,ij->i', fn, n[f[:, 0]]) > 0).mean() < .5: f = f[:, ::-1]
    # oyuk ve kıvrım gölgesi (sapla birlikte)
    full = lambda P: np.minimum(sdf(P), np.hypot(P[..., 0], P[..., 2]) - r)
    ao = np.ones(len(v))
    for dd, k in ((.004, .5), (.009, .35), (.018, .25)): ao -= k * np.clip(1 - full(v + n * dd) / dd, 0, 1)
    ao = .34 + .66 * np.clip(ao, 0, 1)
    col = np.tile(A(*h['renk']), (len(v), 1)); red = A(*h.get('kizil', h['renk']))
    kn = np.zeros(len(v))
    for p in fingers + [thumb[1:]]:
        for j in p[:3]: kn = np.maximum(kn, np.exp(-(np.linalg.norm(v - j, axis=1) / .0125) ** 2))
    col = col + (red - col) * (kn * .75)[:, None]
    if h.get('tirnak', 1):
        for c, nn in nails: m = np.linalg.norm(v - c, axis=1) < .0082; m &= (n @ nn) > .35; col[m] = A(*h['tirnakRenk'])
    if h.get('eldiven'): # dikiş ve boğum plakası
        p2 = np.zeros(len(v), bool)
        for i in range(4): p2 |= (np.linalg.norm(v - fingers[i][0] - A(0, 0, .004), axis=1) < .0115)
        col[p2 & (n[:, 2] > .2)] = A(*h['eldiven'])
    col = col * ao[:, None]
    return v * s, f, n, np.clip(col, 0, 1), W * s, F

lin = lambda x: tuple(((int(x[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5))
TEN = dict(barbar=('#bf7a50', '#9c4830', '#d39a72'), saman=('#ad7254', '#95523e', '#cd9c80'), ayca=('#cb8f6d', '#b96a56', '#7d3f88'), demir=('#b27650', '#904a34', '#c79374'))
t = lambda id: dict(renk=lin(TEN[id][0]), kizil=lin(TEN[id][1]), tirnakRenk=lin(TEN[id][2]))
deri = dict(renk=lin('#3a2a22'), kizil=lin('#4a372b'), tirnak=0, eldiven=lin('#8a6a3c'), ten=0)
HANDS = {
    'barbar': dict(s=1.34, r=.0315, al=88, w=1.08, l=1.12, **t('barbar')), 'barbarB': dict(s=1.34, r=.009, al=84, w=1.08, fist=1, **t('barbar')),
    'demir': dict(s=1.34, r=.0265, al=88, w=1.08, l=1.05, **t('demir')), 'demirB': dict(s=1.34, r=.009, al=84, w=1.08, fist=1, **t('demir')),
    'saman': dict(s=1.18, r=.0265, al=92, w=.98, l=1.08, **t('saman')), 'samanB': dict(s=1.18, r=.010, al=84, w=.98, fist=1, **t('saman')),
    'suikast': dict(s=1.14, r=.0165, al=78, w=1.02, **deri), 'ayca': dict(s=1.04, r=.0165, al=78, w=.86, l=1.02, **t('ayca')),
}
if __name__ == '__main__':
    out, prev = [], {}
    for k, h in HANDS.items():
        v, f, n, c, W, F = build(h); q = np.abs(v).max(); b = lambda a: base64.b64encode(a.tobytes()).decode()
        prev[k] = (v, f, n, c)
        out.append(f"  {k}: {{ q: {q:.6f}, w: [{', '.join(f'{x:.4f}' for x in W)}], f: [{', '.join(f'{x:.4f}' for x in F)}], p: '{b(np.round(v / q * 32767).astype('<i2'))}', n: '{b(np.round(n * 127).astype('i1'))}', c: '{b(np.round(c ** (1 / 2.2) * 255).astype('u1'))}', i: '{b(f.astype('<u2'))}' }},")
        print(k, len(v), len(f))
    here = __import__('pathlib').Path(__file__).resolve().parents[2]
    (here / 'src/data/hands.js').write_text("// tools/eller/uret.py üretti; elle değiştirme. q: konum ölçeği, w: bilek, f: önkol yönü; p/n/c/i: köşe, normal, renk (sRGB), üçgen (base64)\nexport const HAND_DATA = {\n" + '\n'.join(out) + '\n};\n')
    if len(sys.argv) > 1: np.savez(sys.argv[1], **{f'{k}_{i}': a for k, t_ in prev.items() for i, a in enumerate(t_)})
