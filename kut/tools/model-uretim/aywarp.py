"""aywarp.py: Ayça'nın yüz oranı. Çıktı noktası -> resimdeki kaynak nokta (1024'lük yüz resmi pikseli).
Gözler birbirine yaklaşır, burun ve çene incelir, kaşlar biraz kalkar; saç çizgisinde etki sıfırdır."""
import numpy as np, cv2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
AX=538. # yüzün düz orta çizgisi
def kaynak(x,y,ayna=False):
    """ayna: sol yarı da resmin sağ yarısından okunur (iki yan birebir aynı)"""
    x=np.asarray(x,float); y=np.asarray(y,float); ax=np.interp(y,[210,418,548,640,765],[539,541,533,535,541]); d=x-AX; u=np.abs(d); s=np.sign(d); s=np.ones_like(d) if ayna else s
    b1=np.sin(np.pi*np.clip(u/215,0,1))**1.15; b2=np.exp(-((u-140)/48)**2)*ss(0,40,u); b2=b2*ss(250,205,u)
    a1=14.5*ss(300,385,y)*ss(600,500,y); a2=9*ss(620,710,y)*ss(860,790,y); a3=5*ss(585,625,y)*ss(700,660,y); b3=np.sin(np.pi*np.clip(u/200,0,1))
    dy=8*np.exp(-((y-360)/26)**2)*ss(15,60,u)*ss(190,150,u)-7*np.exp(-((y-775)/38)**2)*np.exp(-(u/110)**2)*0
    dol=15*np.exp(-((y-618)/62)**2)*np.exp(-((u-172)/52)**2)*ss(40,90,u)*ss(262,215,u) # yanak dolgunluğu: kenar dışa açılır
    return ax+s*(u+a1*b1+a2*b2+a3*b3-dol),y+dy
def resim(im):
    """yüz resmi: oran düzeltilir, yüzün içi simetrik olur; saç kendi hâlinde kalır"""
    S=im.shape[0]; Y,X=np.mgrid[0:S,0:S]; X=X+.5; Y=Y+.5; f=lambda q:cv2.remap(im,(q[0]-.5).astype('f4'),(q[1]-.5).astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4')
    u=np.abs(X-AX); m=ss(236,214,u)*ss(205,228,Y)*ss(815,785,Y); m=(m if im.ndim==2 else m[...,None]).astype('f4'); return f(kaynak(X,Y))*(1-m)+f(kaynak(X,Y,True))*m
