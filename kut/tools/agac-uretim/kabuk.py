"""kabuk.py <çıktı>: üç ağaç kabuğu (melez/çam, huş, kurumuş odun). 512x512, döşenir. Üst yarı renk, alt yarı normal."""
import numpy as np, sys
from PIL import Image
N=512; out=sys.argv[1]
def per(fx,fy,seed):
    r=np.random.default_rng(seed); g=r.random((fy,fx))*6.2832; x=np.arange(N)/N*fx; y=np.arange(N)/N*fy; X,Y=np.meshgrid(x,y); xi=X.astype(int); yi=Y.astype(int); xf=X-xi; yf=Y-yi; f=lambda t:t*t*t*(t*(t*6-15)+10); u,v=f(xf),f(yf)
    def d(i,j): a=g[(yi+j)%fy,(xi+i)%fx]; return np.cos(a)*(xf-i)+np.sin(a)*(yf-j)
    return ((d(0,0)*(1-u)+d(1,0)*u)*(1-v)+(d(0,1)*(1-u)+d(1,1)*u)*v)*1.5
def fbm(fx,fy,o,seed): return sum(per(fx*2**k,fy*2**k,seed+k)*.5**k for k in range(o))
def warp(a,dx,dy):
    Y,X=np.meshgrid(np.arange(N),np.arange(N),indexing='ij'); x=(X+dx)%N; y=(Y+dy)%N; x0=x.astype(int)%N; y0=y.astype(int)%N; fx=x-np.floor(x); fy=y-np.floor(y); x1=(x0+1)%N; y1=(y0+1)%N
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y1,x0]*(1-fx)+a[y1,x1]*fx)*fy
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def blur(a,s):
    f=np.fft.fft2(a); k=np.fft.fftfreq(N)*N; g=np.exp(-2*(np.pi*s/N)**2*(k[:,None]**2+k[None,:]**2)); return np.fft.ifft2(f*g).real
def kaydet(ad,h,rgb,guc):
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*guc; dy=(np.roll(h,1,0)-np.roll(h,-1,0))*guc; l=np.sqrt(dx*dx+dy*dy+1); nm=np.stack([dx/l,-dy/l,1/l],-1)*.5+.5
    im=np.concatenate([np.clip(rgb,0,1),nm],0); Image.fromarray((im*255+.5).astype(np.uint8)).save(f'{out}/{ad}.webp',quality=86,method=6); Image.fromarray((np.clip(np.concatenate([rgb,nm],1),0,1)*255).astype(np.uint8)).save(f'{out}/{ad}.png')
mix=lambda a,b,t: a+(b-a)*t[...,None]
C=lambda *v: np.array(v)/255.
# 1) Çam/melez: boyuna, birbirine karışan derin yarıklar; aralarda pul pul levhalar
wx=fbm(4,3,4,11)*46; wy=fbm(4,3,3,31)*60
y1=np.abs(warp(fbm(5,2,3,41),wx,wy)); y2=np.abs(warp(fbm(11,4,3,51),wx*.6,wy)); 
cat=ss(.008,.125,y1); cat2=ss(.0,.13,y2); pul=np.floor((warp(fbm(9,6,3,61),wx,wy)*.5+.5)*7)/7; ince=fbm(32,10,4,71); tel=fbm(90,7,2,81)
h=cat*(.55+.25*cat2+.22*pul)+ince*.07*cat+tel*.03; ao=np.clip(1+(h-blur(h,9))*1.0,.45,1.2)
renk=mix(np.broadcast_to(C(70,48,37),(N,N,3)),np.broadcast_to(C(146,112,88),(N,N,3)),cat*.8+.2*cat2); renk=mix(renk,np.broadcast_to(C(168,146,124),(N,N,3)),ss(.62,.98,h)*.75); renk=mix(renk,np.broadcast_to(C(150,84,52),(N,N,3)),ss(.05,.5,fbm(7,5,3,91))*.4*cat); renk=renk*(ao*(1+ince*.22+tel*.16))[...,None]
kaydet('kabuk-cam',h,renk,3.4)
# 2) Huş: ince soyulan ak zar, yatay kısa merceklikler, gri lekeler, altta kara çatlaklar
Y,X=np.mgrid[0:N,0:N]/N; r=np.random.default_rng(5); lent=np.zeros((N,N)); kal=np.zeros((N,N))
for i in range(150):
    cx,cy=r.random(2); L=.02+r.random()**2*.16; w=.0016+r.random()*.0036; dx=(X-cx+.5)%1-.5; dy=(Y-cy+.5)%1-.5+.004*np.sin(dx*30+i); lent=np.maximum(lent,(1-ss(.55,1.,np.abs(dx)/L))*(1-ss(.5,1.4,np.abs(dy)/w))*(.45+.55*r.random()))
for i in range(6):
    cx,cy=(i*.382+.1)%1,(i/6+r.random()*.08)%1; a=.05+r.random()*.05; b=a*(.35+r.random()*.3); dx=(X-cx+.5)%1-.5; dy=(Y-cy+.5)%1-.5; q=np.sqrt((dx/a)**2+((dy+np.abs(dx)*.55)/b)**2)+fbm(16,16,3,120)*.45; kal=np.maximum(kal,1-ss(.75,1.15,q))
zar=fbm(3,22,4,131); leke=fbm(6,9,4,141); soy=ss(.32,.36,fbm(4,9,3,151)); h=.6+zar*.12-lent*.35-kal*.4+soy*.12
renk=mix(np.broadcast_to(C(232,226,214),(N,N,3)),np.broadcast_to(C(196,186,170),(N,N,3)),ss(-.1,.5,leke)); renk=mix(renk,np.broadcast_to(C(222,190,158),(N,N,3)),soy*.55); renk=renk*(1+zar*.12)[...,None]; renk=mix(renk,np.broadcast_to(C(58,50,46),(N,N,3)),np.clip(lent*.95,0,1)); renk=mix(renk,np.broadcast_to(C(36,31,30),(N,N,3)),kal*.92)
kaydet('kabuk-hus',h,renk,2.6)
# 3) Kuru odun: ağarmış, boyuna lifli, uzun ince yarıklı, dökülmemiş kabuk parçaları
wx=fbm(3,2,3,211)*30; lif=warp(fbm(60,3,3,221),wx,0); y=np.abs(warp(fbm(12,2,3,231),wx,fbm(3,3,2,235)*40)); yar=ss(.0,.07,y); kab=ss(.12,.2,fbm(4,3,4,241)+.05); bud=fbm(20,8,3,251)
h=.5*yar+lif*.16+kab*(.35+.2*bud)+.1*bud; ao=np.clip(1+(h-blur(h,7))*1.0,.35,1.2)
renk=mix(np.broadcast_to(C(74,62,54),(N,N,3)),np.broadcast_to(C(172,160,146),(N,N,3)),yar); renk=mix(renk,np.broadcast_to(C(104,82,66),(N,N,3)),kab*.85); renk=renk*(ao*(1+lif*.30+bud*.12))[...,None]
kaydet('kabuk-kuru',h,renk,3.2)
