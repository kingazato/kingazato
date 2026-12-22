# ton.py: arka/yan görünüşlerin kumaş renklerini ön görünüşe eşitler (bir kez; views.py + migfer.py sonrasında)
import cv2, numpy as np
def ton(n, h0, h1, doy, par, smin=70):
    p=f'views/{n}.png'; H=cv2.cvtColor(cv2.imread(p),cv2.COLOR_BGR2HSV).astype(np.float32); k=(np.clip((H[...,0]-h0)/6,0,1)*np.clip((h1-H[...,0])/6,0,1)*np.clip((H[...,1]-smin)/25,0,1))[...,None]
    G=H.copy(); G[...,1]*=doy; G[...,2]*=par; cv2.imwrite(p,cv2.cvtColor(np.clip(H*(1-k)+G*k,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR))
ton('demir-back',95,135,.80,.66); ton('ayca-back',115,160,.62,.60,110); ton('nobetci-back',112,160,.42,.42)
I=cv2.imread('views/okcu-back.png').astype(np.float32); g=I.mean(2,keepdims=True); sat=np.abs(I-g).max(2,keepdims=True); k=np.clip(1-sat/22,0,1); I=I*(1-k)+I*np.array([.62,.55,.53])*k # gri aba → koyu lacivert deri
N=I.shape[0]; Y,X=np.mgrid[0:N,0:N]/N; x=X-.5; y=.5+(.5-Y)*1.12
def serit(m): 
    global I; I=I*(1-m[...,None])+np.array([34,24,140],np.float32)*(.8+.3*np.sin(Y*900))[...,None]*m[...,None]
D=cv2.imread('views/_okcu-back.png').astype(np.float32); sil=(np.abs(D-D[2,2]).max(2)>14).astype(np.uint8); dst=cv2.distanceTransform(sil,cv2.DIST_L2,5)
serit(((y>.27)&(y<.56)&(dst>5)&(dst<12)).astype(np.float32)*.9); serit(((np.abs(x)<.0045)&(y>.27)&(y<.55)).astype(np.float32)*.9)
cv2.imwrite('views/okcu-back.png',np.clip(I,0,255).astype(np.uint8))
