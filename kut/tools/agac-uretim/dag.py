"""Sıradağ üretimi (V56): sırt gürültüsü + su aşındırması (damla benzetimi) + döküntü, sonra kar/kaya boyama.
Çıktı: yükseklik (kutupsal ızgara, 16 bit), renk dokusu ve ayrıntı normali (kutupsal). Dış kaynak yok."""
import numpy as np, sys, time
from numba import njit, prange
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
S, R = 1536, 485.0; cell = 2*R/S
rng = np.random.default_rng(56)
def vnoise(x, y, seed):
    r = np.random.default_rng(seed); P = 256; g = r.random((P, P)).astype(np.float32); a = r.random((P,P)).astype(np.float32)*2*np.pi
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x-ix, y-iy; u, v = fx**3*(fx*(fx*6-15)+10), fy**3*(fy*(fy*6-15)+10)
    def gr(i, j, dx, dy): t = a[i % P, j % P]; return np.cos(t)*dx+np.sin(t)*dy
    n = (gr(ix,iy,fx,fy)*(1-u)+gr(ix+1,iy,fx-1,fy)*u)*(1-v)+(gr(ix,iy+1,fx,fy-1)*(1-u)+gr(ix+1,iy+1,fx-1,fy-1)*u)*v
    return n*1.5
def fbm(x, y, o, s): 
    v = 0; A = .5
    for i in range(o): v = v+A*vnoise(x*2**i, y*2**i, s+i); A *= .5
    return v
def ridged(x, y, o, s):
    v = 0; A = .5; w = 1
    for i in range(o):
        n = 1-np.abs(vnoise(x*2.03**i+i*7.1, y*2.03**i-i*3.7, s+i))*1.9; n = np.clip(n, 0, 1)**2*w; v = v+n*A; w = np.clip(n*1.9, 0, 1); A *= .5
    return v
ax = (np.arange(S)+.5)*cell-R; X, Z = np.meshgrid(ax, ax); rr = np.hypot(X, Z); an = np.arctan2(Z, X)
sm = lambda a, b, x: np.clip((x-a)/(b-a), 0, 1)**2*(3-2*np.clip((x-a)/(b-a), 0, 1))
wx, wz = X+26*fbm(X/90, Z/90, 3, 3), Z+26*fbm(X/90+9, Z/90, 3, 13)
# yön boyunca yükselen ve alçalan ana sırt: yüksek doruk grupları, aralarında geçitler
cx, cz = np.cos(an), np.sin(an)
big = np.clip(.78+.95*fbm(cx*2.3+4, cz*2.3+2, 3, 31), .42, 1.12)
crest = 404+20*fbm(cx*2.6+1, cz*2.6, 2, 47)
env = np.exp(-((rr-crest)/64)**2)
front = np.exp(-((rr-332-14*fbm(cx*4, cz*4+3, 2, 71))/30)**2)
rd = ridged(wx/118, wz/118, 6, 101)
rd2 = ridged(wx/62+5, wz/62, 5, 211)
H = env*(44+98*big*(.3+1.0*rd))+front*(22+46*rd2*(.45+.6*(1.1-big)))+9*fbm(wx/40, wz/40, 4, 9)
H = H*sm(276, 316, rr)-14*(1-sm(276, 316, rr))
H = H.astype(np.float64)
@njit(fastmath=True)
def erode(H, n, S, seed, r0, r1, cell):
    np.random.seed(seed); inertia, cap, ero, dep, evap, grav, mins = .28, 4.2, .2, .3, .02, 4., .012
    wear = np.zeros((S, S)); fl = np.zeros((S, S))
    for k in range(n):
        a = np.random.random()*6.28318; r = r0+(r1-r0)*np.random.random(); x = (r*np.cos(a))/cell+S/2; y = (r*np.sin(a))/cell+S/2
        dx = dy = 0.; v = 1.; w = 1.; sed = 0.
        for t in range(64):
            i, j = int(x), int(y)
            if i < 4 or j < 4 or i >= S-5 or j >= S-5: break
            fx, fy = x-i, y-j; a0, b0, c0, d0 = H[j,i], H[j,i+1], H[j+1,i], H[j+1,i+1]
            gx = (b0-a0)*(1-fy)+(d0-c0)*fy; gy = (c0-a0)*(1-fx)+(d0-b0)*fx; h = a0*(1-fx)*(1-fy)+b0*fx*(1-fy)+c0*(1-fx)*fy+d0*fx*fy
            dx = dx*inertia-gx*(1-inertia); dy = dy*inertia-gy*(1-inertia); l = np.sqrt(dx*dx+dy*dy)
            if l < 1e-6: break
            dx /= l; dy /= l; x2, y2 = x+dx, y+dy; i2, j2 = int(x2), int(y2)
            if i2 < 4 or j2 < 4 or i2 >= S-5 or j2 >= S-5: break
            f2, g2 = x2-i2, y2-j2; h2 = H[j2,i2]*(1-f2)*(1-g2)+H[j2,i2+1]*f2*(1-g2)+H[j2+1,i2]*(1-f2)*g2+H[j2+1,i2+1]*f2*g2; dh = h2-h
            C = max(-dh, mins)*v*w*cap; fl[j,i] += w
            if sed > C or dh > 0:
                q = min(dh, sed) if dh > 0 else (sed-C)*dep; sed -= q
                H[j,i] += q*(1-fx)*(1-fy); H[j,i+1] += q*fx*(1-fy); H[j+1,i] += q*(1-fx)*fy; H[j+1,i+1] += q*fx*fy
            else:
                q = min((C-sed)*ero, -dh); sed += q; tot = 0.
                for jj in range(-3, 4):
                    for ii in range(-3, 4): tot += max(0., 3.4-np.sqrt((ii-fx)**2+(jj-fy)**2))
                for jj in range(-3, 4):
                    for ii in range(-3, 4): H[j+jj,i+ii] -= q*max(0., 3.4-np.sqrt((ii-fx)**2+(jj-fy)**2))/tot
                wear[j,i] += q
            v = np.sqrt(max(0., v*v-dh*grav)); w *= 1-evap; x, y = x2, y2
    return wear, fl
@njit(fastmath=True)
def thermal(H, S, cell, tan, it):
    for _ in range(it):
        D = np.zeros((S, S))
        for j in range(1, S-1):
            for i in range(1, S-1):
                h = H[j,i]; m = 0.; ti = tj = 0
                for a, b in ((1,0),(-1,0),(0,1),(0,-1)):
                    d = h-H[j+b,i+a]
                    if d > m: m = d; ti, tj = i+a, j+b
                e = m-tan*cell
                if e > 0: D[j,i] -= e*.25; D[tj,ti] += e*.25
        H += D
t = time.time(); N = int(sys.argv[1]) if len(sys.argv) > 1 else 900000
wear, flow = erode(H, N, S, 7, 285., 470., cell); thermal(H, S, cell, 1.15, 40); print('aşınma', round(time.time()-t, 1), 'sn', H.max())
np.savez_compressed('dag.npz', H=H.astype(np.float32), flow=flow.astype(np.float32), wear=wear.astype(np.float32))
