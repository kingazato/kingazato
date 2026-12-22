# doku.py <ad> <görsel>: SDXL görselinden döşenebilir, ortalaması orta gri 512x512 webp doku (kaya.webp ...)
import sys,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter
n,src=sys.argv[1:3]; q=80
A=np.asarray(Image.open(src).convert('RGB').resize((1024,1024)),np.float32)/255
low=np.stack([gaussian_filter(A[...,k],90,mode='reflect') for k in range(3)],-1); A=np.clip(A/np.maximum(low,.05)*.42,0,1.4)   # ışık lekelerini at
B=np.roll(A,(512,512),(0,1)); y,x=np.mgrid[0:1024,0:1024]; d=np.minimum(np.minimum(x,1023-x),np.minimum(y,1023-y))/150.; L=A.mean(-1)-B.mean(-1)
m=np.clip((d-.5)*3+.5+L*1.6*np.clip(1.6-abs(d-.5)*3,0,1),0,1); m=gaussian_filter(m,2)[...,None]; T=A*m+B*(1-m)
g=T.mean(-1,keepdims=True); mu,sd=g.mean(),g.std(); hue=np.clip(T/np.maximum(g,.03),.7,1.4); hue=hue/hue.mean((0,1)); g=.5+(g-mu)/sd*.175
T=np.clip(g*(1+(hue-1)*.4),0.02,1); im=Image.fromarray((T*255).astype('uint8')).resize((512,512),Image.LANCZOS)
im.save(f'/home/user/kingazato/kut/src/assets/doku/{n}.webp',quality=q,method=6); t=Image.new('RGB',(1024,1024)); [t.paste(im,(i*512,j*512)) for i in (0,1) for j in (0,1)]; t.save(f'../shots/doku-{n}.jpg')
