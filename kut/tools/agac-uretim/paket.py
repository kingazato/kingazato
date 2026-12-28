"""paket.py <cik> <hedef.webp>: 8 hücreli yaprak atlası. Üst yarı renk (kenarları taşırılmış), alt yarı kapsama."""
import numpy as np, sys
from PIL import Image
c,o=sys.argv[1:3]; W,H,K=2048,1024,512; hue=[['melez','cam','yaprak','hus'],['cubuk','yaprak2','egrelti',None]]; R=np.zeros((H,W,3)); A=np.zeros((H,W))
def al(ad,k=K):
    x=np.array(Image.open(f'{c}/{ad}.png').convert('RGBA'),float)/255; a=x[...,3:]; x[...,:3]*=a; n=x.shape[0]//k; x=x.reshape(k,n,k,n,4).mean((1,3)); a=x[...,3]; rgb=np.where(a[...,None]>1e-3,x[...,:3]/np.maximum(a[...,None],1e-3),0); return rgb,a
def tasir(rgb,a):
    w=(a>.5).astype(float); f=rgb*w[...,None]; q=f.copy(); g=w.copy(); res=np.where(w[...,None]>0,rgb,0); done=w>0
    for s in range(9):
        n=2**s
        P=np.pad(f,((0,-f.shape[0]%n),(0,-f.shape[1]%n),(0,0))); G=np.pad(w,((0,-f.shape[0]%n),(0,-f.shape[1]%n))); h,l=P.shape[:2]; p=P.reshape(h//n,n,l//n,n,3).sum((1,3)); m=G.reshape(h//n,n,l//n,n).sum((1,3)); v=p/np.maximum(m,1e-6)[...,None]; v=v.repeat(n,0).repeat(n,1)[:f.shape[0],:f.shape[1]]; m=m.repeat(n,0).repeat(n,1)[:f.shape[0],:f.shape[1]]
        sel=(~done)&(m>0); res[sel]=v[sel]; done|=sel
    return res
for r,row in enumerate(hue):
    for k,ad in enumerate(row):
        if not ad: continue
        rgb,a=al(ad); rgb=tasir(rgb,a)
        yap=(a>.5); L=rgb.mean(-1); hedef=.66 if ad!='cubuk' else .62; rgb=np.clip(rgb*hedef/L[yap].mean(),0,1); print(ad,'kapsama',round(float((a>.42).mean()),3),'ton',round(float(rgb.mean(-1)[yap].mean()),3))
        R[r*K:(r+1)*K,k*K:(k+1)*K]=rgb; A[r*K:(r+1)*K,k*K:(k+1)*K]=a
for j,ad in enumerate(['yaprakdolgu','ignedolgu']):
    rgb,a=al(ad); rgb=rgb[:, 128:384]; rgb=np.clip(rgb*.46/rgb.mean(),0,1); R[K:,3*K+j*256:3*K+(j+1)*256]=rgb; A[K:,3*K+j*256:3*K+(j+1)*256]=1
im=np.concatenate([R,np.repeat(A[...,None],3,2)],0); Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(o,quality=84,method=6)
