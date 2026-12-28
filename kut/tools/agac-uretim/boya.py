"""dag.npz -> dag-renk.webp (renk), dag-yon.webp (yön + oyuk gölgesi), dag.bin (yükseklik ızgarası, 1/128 m, int16)"""
import numpy as np, os, sys
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
exec(open('dag.py').read().split("ax = (np")[0].split('S, R =')[0])
S, R = 1536, 485.; cell = 2*R/S
exec('def vnoise'+open('dag.py').read().split('def vnoise')[1].split('def ridged')[0])
D = np.load('dag.npz'); H = D['H'].astype(np.float64); flow = gaussian_filter(np.log1p(D['flow']), .7)
ax = (np.arange(S)+.5)*cell-R; X, Z = np.meshgrid(ax, ax)
sm = lambda a, b, x: np.clip((x-a)/(b-a), 0, 1)**2*(3-2*np.clip((x-a)/(b-a), 0, 1))
gy, gx = np.gradient(gaussian_filter(H, .6), cell); n = np.dstack([-gx, np.ones_like(H), -gy]); n /= np.linalg.norm(n, axis=2, keepdims=True); ny = n[..., 1]
cv = H-gaussian_filter(H, 5); cv2 = H-gaussian_filter(H, 16)
ao = np.clip(.86+cv*.05+cv2*.016, .32, 1.12)
n1 = fbm(X/34, Z/34, 5, 5); n2 = fbm(X/7, Z/7, 4, 15); n3 = fbm(X/2.6, Z/2.6, 3, 25)
st = .5+.5*np.sin((H+X*.16-Z*.1+n1*22)*.62+n2*2.2) # eğik katmanlar
c = lambda h: (np.array([int(h[i:i+2], 16) for i in (1, 3, 5)])/255.)**2.2
mix = lambda a, b, k: a+(b-a)*k[..., None]
rock = mix(np.broadcast_to(c('#5b5a60'), H.shape+(3,)), c('#8a8178'), np.clip(st*.65+n2*.6, 0, 1)); rock = mix(rock, c('#3b3f49'), sm(.05, .5, n1+.25-n2*.4)*.6)
rock *= (.82+.5*n3+.35*n2)[..., None]
scree = c('#8d857c')*(1+.35*n3)[..., None]; rock = mix(rock, scree, sm(.62, .8, ny+.05*n2)*.75)
turf = mix(np.broadcast_to(c('#565a40'), H.shape+(3,)), c('#776f50'), sm(-.2, .35, n1+n2*.5))*(1+.4*n3)[..., None]
col = mix(rock, turf, sm(.58, .74, ny+.12*n2)*sm(56, 32, H+12*n1))
line = 70+18*n1+8*n2
snow = sm(0, 26, H-line)*sm(.40, .62, ny+.10*n2-.05*cv+.0*flow)+sm(8, 40, H-line+10)*sm(.4, 2., -cv)*.8
snow = np.clip(snow, 0, 1); snow = sm(.32, .62, snow+.25*n3)
col = mix(col, c('#e9eff7')*(1+.05*n2)[..., None], snow)
W, HH, r0, r1 = 4096, 352, 288., 460.
def polar(A, w, h, order=1):
    a = (np.arange(w)+.5)/w*2*np.pi; r = r0+(np.arange(h)+.5)/h*(r1-r0); A2, R2 = np.meshgrid(a, r)
    x = (R2*np.cos(A2)+R)/cell-.5; y = (R2*np.sin(A2)+R)/cell-.5
    f = lambda B: map_coordinates(B, [y, x], order=order, mode='nearest')
    return f(A) if A.ndim == 2 else np.dstack([f(A[..., k]) for k in range(A.shape[2])])
P = polar(col, W, HH); Image.fromarray((np.clip(P, 0, 1)**(1/2.2)*255).astype(np.uint8)[::-1]).save('dag-renk.webp', quality=80, method=6)
N = polar(n, 3072, 288); N /= np.linalg.norm(N, axis=2, keepdims=True); A = polar(ao, 3072, 288)
Image.fromarray(np.dstack([N[..., 0]*127+128, N[..., 2]*127+128, np.clip(A/1.12, 0, 1)*255]).clip(0, 255).astype(np.uint8)[::-1]).save('dag-yon.webp', quality=84, method=6)
SEG, ROWS = 960, 30; a = np.arange(SEG)/SEG*2*np.pi; r = r0+np.arange(ROWS+1)/ROWS*(r1-r0); A2, R2 = np.meshgrid(a, r)
G = map_coordinates(gaussian_filter(H, .9), [(R2*np.sin(A2)+R)/cell-.5, (R2*np.cos(A2)+R)/cell-.5], order=1); (G*128).round().astype('<i2').tofile('dag.bin')
print(G.min(), G.max(), [os.path.getsize(f) for f in ('dag-renk.webp', 'dag-yon.webp', 'dag.bin')])
Image.fromarray((np.clip(P, 0, 1)**(1/2.2)*255).astype(np.uint8)[::-1][:, :2048]).save('bak.jpg', quality=90)
