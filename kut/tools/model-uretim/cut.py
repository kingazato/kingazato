import re; src=open('shape.py').read(); i=src.index('def cut('); j=src.index("if __name__")
import cv2, numpy as np; from scipy import ndimage as ndi; exec(src[i:j])

_c=cut
def cut(p):
    rgb,a=_c(p); ys=np.where(a.any(1))[0]; H=ys.max()-ys.min(); b=ys.max()-int(.075*H); k=max(5,int(H*.022)); lo=a.copy(); lo[:b]=0; op=ndi.binary_opening(lo,structure=np.ones((k,k))); a=a.copy(); a[b:]=op[b:]|(ndi.binary_dilation(op,iterations=4)[b:]&a[b:]&False); lb,n=ndi.label(a); s=ndi.sum(a,lb,range(1,n+1)); return rgb,np.isin(lb,1+np.where(s>s.max()*.02)[0])
