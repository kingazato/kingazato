"""Eski ağın önden derinlik haritası. Kutu: yüz resminin 1024 pikseli = 2*r. Çıktı yz3/<ad>.npz: z, normal, kemik ağırlıkları (S=256)"""
import numpy as np, sys
B={'barbar':(-.002,.915,.085),'suikast':(.01,.895,.085),'saman':(.014,.825,.085),'ayca':(.006,.925,.078),'demir':(.015,.905,.088)}
def ag(c):
    if c=='yigit':
        r=lambda f,k,t='f4':np.fromfile('ytex/Kurt.'+f,t).reshape(-1,k); return r('p3.bin',3),r('n3.bin',3),r('i.bin',3,'u4').astype(int),(0,1.645,.105),None,None
    r=lambda k,n,t='f4':np.fromfile(f'yuz/{c}.{k}.bin',t).reshape(-1,n); p=r('p',3); h=np.ptp(p[:,1]); p=(p-[0,p[:,1].min(),0])/h
    return p,r('n',3),r('i',3,'u4').astype(int),B[c],r('j',4),r('w',4)
def raster(c,S=256):
    p,n,I,(bx,by,br),J,W=ag(c); q=np.stack([((p[:,0]-bx)/br*.5+.5)*S,(.5-(p[:,1]-by)/br*.5)*S],1); Z=np.full((S,S),-9.); T=np.full((S,S),-1); L=np.zeros((S,S,3))
    m=((q>-40)&(q<S+40)).all(1); 
    for k in np.nonzero(m[I].any(1))[0]:
        t=I[k]; a,b,cc=q[t]; lo=np.maximum(np.floor(q[t].min(0)),0).astype(int); hi=np.minimum(np.ceil(q[t].max(0))+1,S).astype(int)
        if (hi<=lo).any(): continue
        d=(b[1]-cc[1])*(a[0]-cc[0])+(cc[0]-b[0])*(a[1]-cc[1])
        if abs(d)<1e-9: continue
        yy,xx=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]+.5; l0=((b[1]-cc[1])*(xx-cc[0])+(cc[0]-b[0])*(yy-cc[1]))/d; l1=((cc[1]-a[1])*(xx-cc[0])+(a[0]-cc[0])*(yy-cc[1]))/d; l=np.stack([l0,l1,1-l0-l1],-1); z=l@p[t,2]; s=(slice(lo[1],hi[1]),slice(lo[0],hi[0])); k_=(l>=-1e-3).all(-1)&(z>Z[s]); Z[s]=np.where(k_,z,Z[s]); T[s]=np.where(k_,k,T[s]); L[s]=np.where(k_[...,None],l,L[s])
    return p,n,I,(bx,by,br),J,W,Z,T,L
if __name__=='__main__':
    import cv2; o=[]
    for c in ('yigit','barbar','suikast','saman','ayca','demir'):
        p,n,I,b,J,W,Z,T,L=raster(c); z=Z/b[2]; z[Z<-8]=np.nan; np.savez(f'yz3/{c}.npz',Z=Z,T=T,L=L); f=np.nanpercentile(z,99.5); g=np.nan_to_num((z-f+1.1)/1.1,nan=0).clip(0,1); o.append((g*255).astype('u1'))
        ex=np.arange(8,256,16); ey={'yigit':75,'barbar':102,'suikast':99,'saman':80,'ayca':104,'demir':88}[c]; cx={'yigit':128,'barbar':124,'suikast':130,'saman':138,'ayca':133,'demir':136}[c]
        print(c,'goz hizasi',(z[ey,ex]-f).round(2)); print('   orta dikey',(z[ex,cx]-f).round(2)); print('   agiz hizasi',(z[{'yigit':160,'barbar':167,'suikast':150,'saman':146,'ayca':160,'demir':147}[c],ex]-f).round(2))
    cv2.imwrite('derin.png',cv2.resize(np.hstack(o),None,fx=1.6,fy=1.6))
