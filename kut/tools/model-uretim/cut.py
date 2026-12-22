# cut.py: kavram görselinin düz arka planını kenardan doldurarak ayırır
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def cut(path):
    """Düz arka planı kenardan doldurarak ayırır (RMBG yok)."""
    im=cv2.imread(path); h,w=im.shape[:2]; lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    b=max(6,w//60); edge=np.concatenate([lab[:b].reshape(-1,3),lab[:,:b].reshape(-1,3),lab[:,-b:].reshape(-1,3)])
    yy,xx=np.mgrid[0:h,0:w]; X=np.stack([np.ones(h*w),xx.ravel()/w,yy.ravel()/h,(xx.ravel()/w)**2,(yy.ravel()/h)**2],1)
    em=np.zeros((h,w),bool); em[:b]=1; em[:,:b]=1; em[:,-b:]=1; e=em.ravel()
    bg=X@np.linalg.lstsq(X[e],lab.reshape(-1,3)[e],rcond=None)[0]; d=np.linalg.norm((lab.reshape(-1,3)-bg)*[0.7,1.6,1.6],axis=1).reshape(h,w)
    mask=np.full((h,w),cv2.GC_PR_BGD,np.uint8); mask[d>16]=cv2.GC_PR_FGD; mask[d>45]=cv2.GC_FGD; mask[em&(d<14)]=cv2.GC_BGD
    cv2.grabCut(im,mask,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    a=((mask==1)|(mask==3)); ys=np.where(a.any(1))[0]; yb=ys.max()-0.13*(ys.max()-ys.min())
    L=lab[...,0]; sd=np.sqrt(np.maximum(0,cv2.blur(L*L,(9,9))-cv2.blur(L,(9,9))**2)); ch=np.linalg.norm((lab.reshape(-1,3)-bg)[:,1:],axis=1).reshape(h,w)
    a&=~((yy>yb)&(sd<4.5)&(ch<7)&(L>28)); a=ndi.binary_opening(a,iterations=2); lb,n=ndi.label(a)
    if n: s=ndi.sum(a,lb,range(1,n+1)); a=lb==1+int(np.argmax(s))
    hl,k=ndi.label(~a); hs=ndi.sum(~a,hl,range(1,k+1)); a|=np.isin(hl,1+np.where(hs<h*w*0.0009)[0]); return cv2.cvtColor(im,cv2.COLOR_BGR2RGB),a
_c=cut
def cut(p):
    rgb,a=_c(p); ys=np.where(a.any(1))[0]; H=ys.max()-ys.min(); b=ys.max()-int(.075*H); k=max(5,int(H*.022)); lo=a.copy(); lo[:b]=0; op=ndi.binary_opening(lo,structure=np.ones((k,k))); a=a.copy(); a[b:]=op[b:]|(ndi.binary_dilation(op,iterations=4)[b:]&a[b:]&False); lb,n=ndi.label(a); s=ndi.sum(a,lb,range(1,n+1)); return rgb,np.isin(lb,1+np.where(s>s.max()*.02)[0])
