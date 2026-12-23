"""aywarp.py: Ayça'nın yüz oranı. Çıktı noktası -> resimdeki kaynak nokta (1024'lük yüz resmi pikseli).
Gözler birbirine yaklaşır, burun ve çene incelir, kaşlar biraz kalkar; saç çizgisinde etki sıfırdır."""
import numpy as np, cv2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def kaynak(x,y):
    x=np.asarray(x,float); y=np.asarray(y,float); ax=np.interp(y,[210,418,548,640,765],[539,541,533,535,541]); d=x-ax; u=np.abs(d); s=np.sign(d)
    b1=np.sin(np.pi*np.clip(u/215,0,1))**1.15; b2=np.exp(-((u-140)/48)**2)*ss(0,40,u); b2=b2*ss(250,205,u)
    a1=14.5*ss(300,385,y)*ss(600,500,y); a2=15*ss(590,700,y)*ss(860,790,y); a3=5*ss(585,625,y)*ss(700,660,y); b3=np.sin(np.pi*np.clip(u/200,0,1))
    dy=8*np.exp(-((y-360)/26)**2)*ss(15,60,u)*ss(190,150,u)-7*np.exp(-((y-775)/38)**2)*np.exp(-(u/110)**2)*0
    return ax+s*(u+a1*b1+a2*b2+a3*b3),y+dy
def resim(im):
    S=im.shape[0]; Y,X=np.mgrid[0:S,0:S]; sx,sy=kaynak(X+.5,Y+.5); return cv2.remap(im,(sx-.5).astype('f4'),(sy-.5).astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
