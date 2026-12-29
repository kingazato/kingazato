"""Implicit-surface modelling: posed primitives -> smooth mesh with stable 'rest' coordinates."""
import numpy as np
from skimage.measure import marching_cubes

def V(*a): return np.array(a[0] if len(a) == 1 else a, float)
def unit(v): v = V(v); return v / (np.linalg.norm(v) + 1e-12)
def rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def frame(z, yhint):
    z = unit(z); x = np.cross(yhint, z)
    if np.linalg.norm(x) < 1e-5: x = np.cross((0.3, .9, .2), z)
    x = unit(x); return np.stack([x, np.cross(z, x), z], 1)

class P:
    """kind 'c': tapered capsule along local z, 'e': ellipsoid, 'b': rounded box. neg => carve."""
    def __init__(s, kind, o, R, p, rest=(0, 0, 0), neg=False, sq=(1, 1), k=None):
        s.kind, s.o, s.R, s.p, s.neg, s.sq, s.k = kind, V(o), np.asarray(R, float), p, neg, sq, k
        s.rR, s.ro = rest if isinstance(rest, tuple) and len(rest) == 2 else (np.eye(3), V(rest))   # rest-pose frame
    def loc(s, X): return (X - s.o.astype(X.dtype)) @ s.R.astype(X.dtype)
    def d(s, X):
        q = s.loc(X)
        if s.kind == 'c':
            L, r1, r2 = s.p; x = q[:, 0] / s.sq[0]; y = q[:, 1] / s.sq[1]; z = q[:, 2]
            h = np.clip(z / L, 0, 1); return (np.sqrt(x*x + y*y + (z - h*L)**2) - (r1 + (r2 - r1)*h)) * min(1, *s.sq)
        if s.kind == 'e':
            r = np.asarray(s.p, X.dtype); a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / (r*r), axis=1)
            return a * (a - 1) / (b + 1e-6)
        r = np.asarray(s.p[:3], X.dtype) - s.p[3]; a = np.abs(q) - r
        return np.linalg.norm(np.maximum(a, 0), axis=1) + np.minimum(a.max(1), 0) - s.p[3]
    def box(s):
        if s.kind == 'c':
            b = s.o + s.R[:, 2]*s.p[0]; r = max(s.p[1:]) * max(1, *s.sq); return np.minimum(s.o, b) - r, np.maximum(s.o, b) + r
        r = max(s.p[:3]) if s.kind == 'e' else np.linalg.norm(s.p[:3]); return s.o - r, s.o + r

def cap(a, b, r1, r2, yh=(0, 1, 0), rest=(0, 0, 0), **k):
    a, b = V(a), V(b); return P('c', a, frame(b - a, yh), (max(np.linalg.norm(b - a), 1e-4), r1, r2), rest, **k)
def ell(o, r, R=np.eye(3), rest=(0, 0, 0), **k): return P('e', o, R, r, rest, **k)
def rbox(o, h, r, R=np.eye(3), rest=(0, 0, 0), **k): return P('b', o, R, (*h, r), rest, **k)

def field(ps, X, k):
    m = None; pos = [p for p in ps if not p.neg]
    ds = np.stack([p.d(X) for p in pos]); mn = ds.min(0)
    d = mn - k*np.log(np.exp(-(ds - mn)/k).sum(0))
    for p in ps:
        if p.neg:
            kk = p.k or k; e = -p.d(X); h = np.maximum(kk - np.abs(d - e), 0)/kk; d = np.maximum(d, e) + h*h*kk*.25
    return d

def grad(ps, X, k, e=2e-3):
    g = np.stack([field(ps, X + np.eye(3)[i]*e, k) - field(ps, X - np.eye(3)[i]*e, k) for i in range(3)], 1)
    return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)

def rest_of(ps, X, k):
    pos = [p for p in ps if not p.neg]; ds = np.stack([p.d(X) for p in pos]); w = np.exp(-(ds - ds.min(0))/k); w /= w.sum(0)
    return sum(w[i][:, None]*(p.loc(X) @ p.rR.T + p.ro) for i, p in enumerate(pos)), w

def mesh(ps, h, k=.015, extra=None):
    """returns verts, faces, normals, rest"""
    bb = [p.box() for p in ps if not p.neg]; m = 3*h + k
    lo = np.floor((np.min([b[0] for b in bb], 0) - m)/h)*h; hi = np.max([b[1] for b in bb], 0) + m
    C = 4; nc = np.ceil((hi - lo)/(h*C)).astype(int)
    ax = [lo[i] + (np.arange(nc[i]) + .5)*C*h for i in range(3)]
    cg = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(np.float32)
    cd = field(ps, cg, k).reshape(nc)
    fine = cd.repeat(C, 0).repeat(C, 1).repeat(C, 2).astype(np.float32); near = np.abs(fine) < C*h*1.7
    idx = np.argwhere(near); X = (lo + idx*h).astype(np.float32)
    fine[near] = field(ps, X, k) if extra is None else extra(X, field(ps, X, k))
    v, f, _, _ = marching_cubes(fine, 0.0); v = v*h + lo
    n = grad(ps, v, k); r, _ = rest_of(ps, v, k)
    return v, f, n, r

def ik(a, t, l1, l2, pole):
    """two-bone IK; returns middle joint and (clamped) end."""
    a, t = V(a), V(t); d = t - a; L = np.linalg.norm(d); u = d/(L + 1e-9); over = max(0, L - (l1 + l2)*.999)
    L = np.clip(L, abs(l1 - l2) + 1e-3, (l1 + l2)*.999); e = a + u*L
    x = (l1*l1 - l2*l2 + L*L)/(2*L); y = np.sqrt(max(l1*l1 - x*x, 0)); p = V(pole) - u*np.dot(pole, u)
    return a + u*x + unit(p)*y, e, over
