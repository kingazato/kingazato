# migfer.py: Demir ve nöbetçinin miğfer arkası/yanı. Boyanan görünüşte arkaya yüz siperi gelmişti; yerine
# dövme çelik tas, bronz kuşak ve pullu enselik çizilir (bir kez çalıştırılır, views.py sonrasında)
import cv2, numpy as np
R=280/368.; rn=np.random.default_rng(4)
def yama(n, x0,x1, tas, kus, alt, celik=(96,92,88), bronz=(60,92,128), yuz=None):
    p=f'views/{n}.png'; I=cv2.imread(p).astype(np.float32); C=cv2.imread(f'views/_{n}.png').astype(np.float32); N=I.shape[0]; Y,X=np.mgrid[0:N,0:N].astype(np.float32); x=(X-360)/R; y=(Y-50)/R
    c=(x0+x1)/2; w=(x1-x0)/2; u=(x-c)/w; sh=np.clip(1.25-.75*u*u,.35,1.3)*(1+.10*np.sin(u*9)); nz=cv2.GaussianBlur(rn.normal(0,1,(N,N)).astype(np.float32),(0,0),1.2)*9
    st=np.array(celik,np.float32)*sh[...,None]+nz[...,None]+38*np.exp(-((u+.35)/.13)**2)[...,None]
    row=np.floor((y-kus)/15); px=((x+(row%2)*7)%14)/14-.5; py=((y-kus)%15)/15; pl=np.clip(1.22-1.0*np.abs(px)**2*3-.55*py,.25,1.25); lam=np.array(celik,np.float32)*.95*(pl*sh)[...,None]+nz[...,None]*.5; lam[(np.abs(px)<.09)&(np.abs(py-.3)<.09)]=(70,110,150)
    br=np.array(bronz,np.float32)*(1.5-np.abs((y-kus)/6.)*.6)[...,None]*sh[...,None]
    out=np.where((y<kus-6)[...,None],st,np.where((y<kus+6)[...,None],br,lam)); a=np.clip((x-x0)/4,0,1)*np.clip((x1-x)/4,0,1)*np.clip((y-tas)/4,0,1)*np.clip((alt-y)/5,0,1)
    if yuz: k=np.clip((yuz-x)/6,0,1)*(y<135)*(y>0); I=I*(1-k[...,None])+C*k[...,None]
    cv2.imwrite(p,np.clip(I*(1-a[...,None])+out*a[...,None],0,255).astype(np.uint8))
yama('demir-back',100,258,-60,92,232); yama('demir-left',160,320,-60,72,134,yuz=164); yama('nobetci-back',95,262,-60,92,200,celik=(92,88,86),bronz=(44,74,118))
cv2.imwrite('views/demir-right.png',cv2.imread('views/demir-left.png')[:,::-1])
cv2.imwrite('../shots/bas.jpg',np.hstack([cv2.resize(cv2.imread(f'views/{n}.png')[50:330,360:640],(420,420)) for n in ('demir-back','demir-left','nobetci-back')]))
