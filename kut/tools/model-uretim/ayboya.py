"""ayboya.py: Ayça'nın yüz katmanı (768x768). Kendi yüz resminden: oran düzeltmesi, pürüzsüz ve iki yanı dengeli ten, doğal göz, net dudak ve kaş."""
import numpy as np, cv2, aywarp
ss=aywarp.ss; G=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s); lum=lambda a:a@np.array([.3,.59,.11],'f4'); S=1024; YY,XX=np.mgrid[0:S,0:S].astype('f4'); rng=np.random.default_rng(7)
GOZ=((441,418,100,4),(635,418,100,4)); KUTU=(537,480,330); UA,LA=.172,.128
def mix(a,b,m): return a+(b-a)*(m[...,None] if np.ndim(m)==2 else m)
def goz(im,e,sol):
    x,y,w,eg=e; h=w/2; di=-1 if sol else 1; a=np.radians(eg)*-di; ca,sa=np.cos(a),np.sin(a); dx,dy=XX-x,YY-y; X=(dx*ca+dy*sa)/h*di; Y=(-dx*sa+dy*ca)/h; px=1.5/h
    t=np.clip(X,-1,1); u=-2*UA*(1-np.abs((t+.10)/1.10)**2.2)*(1-.10*t); l=2*LA*(1-np.abs((t-.14)/1.14)**2.2); iç=abs(X)<1
    # eski gözün yeri tenle dolar, far tonu kalır
    m=G(ss(1.12,.80,np.sqrt((X/1.10)**2+((Y+.02)/.46)**2)),3); far=np.array([.21,.095,.24],'f4')*(1-.20*ss(.1,-.45,Y)+.10*ss(.2,.6,Y))[...,None]; im=mix(im,far,m)
    im=im*(1-.34*np.exp(-((Y-u+.17)/.050)**2)*ss(1.06,.65,abs(X)))[...,None]                   # kapak kıvrımı
    im=im*(1+.13*np.exp(-((Y-u+.085)/.040)**2)*ss(.95,.3,abs(X)))[...,None]                      # kapağın ışığı
    im=im*(1-.13*np.exp(-((Y-l-.13)/.07)**2)*ss(1.,.4,abs(X)))[...,None]                         # göz altı
    ic=ss(-px,px,Y-u)*ss(-px,px,l-Y)*iç
    ix,iy=-.03,-.035; ri=.385; dX,dY=X-ix,Y-iy; R=np.hypot(dX,dY)/ri; th=np.arctan2(dY,dX)
    ak=np.array([.60,.545,.515],'f4')*(1-.42*abs(X)**2)[...,None]*(1-np.array([0,.09,.09],'f4')*ss(.45,1.,abs(X))[...,None])
    fib=.5+.25*np.sin(th*31+2.4*np.sin(th*5))+.25*np.sin(th*17+1.3); ir=np.array([.215,.120,.060],'f4')*(.50+.60*ss(.30,.75,R)*(.55+.45*fib)+.85*ss(-.1,1.,dY/ri)*ss(1.,.4,R))[...,None]; ir=ir*(1-.80*ss(.74,1.,R))[...,None]; ir=mix(np.zeros_like(ir)+.010,ir,ss(.36,.47,R))
    ak=mix(ak,ir,ss(1.07,.93,R)); ak=ak*(1-.66*np.exp(-np.maximum(Y-u,0)/.105))[...,None]*(1-.18*np.exp(-np.maximum(l-Y,0)/.05))[...,None]
    ak=ak+(.80*ss(.070,.030,np.hypot(X-ix+.11*di,Y-iy+.115))+.10*ss(.075,.03,np.hypot(X-ix-.13*di,Y-iy-.14)))[...,None]
    q=np.exp(-((X+.97)/.075)**2-((Y-.01)/.075)**2)*ic; ak=mix(ak,np.array([.46,.25,.22],'f4'),q*.8)                 # göz pınarı
    im=mix(im,ak,ic)
    kal=.030+.040*ss(-.7,.9,X); ln=ss(kal*1.7,kal*.3,abs(Y-u+kal*.35))*ss(1.05,.90,abs(X)); 
    te=0*ln
    for i in range(26): # tek tek kirpik: köke yakın kalın, uca doğru ince
        r=i/25; x0=-.72+1.70*r; y0=-2*UA*(1-abs((min(x0,1)+.10)/1.10)**2.2)*(1-.10*min(x0,1)); L=.10+.13*r; eğ=-.05+.62*r+.04*rng.standard_normal(); s=np.clip((-(Y-y0)*1.0+ (X-x0)*eğ)/(L*(1+eğ**2)**.5),0,1); xx=x0+eğ*s*L+.10*s*s*L; yy=y0-s*L*(1-.25*r); te=np.maximum(te,ss(.030*(1-.75*s)+.006,.004,np.hypot(X-xx,Y-yy))*(1-.35*s))
    ln=np.maximum(ln,te*.72); im=mix(im,np.array([.030,.020,.020],'f4'),np.clip(ln,0,1)*.93)
    al=ss(.045,.010,abs(Y-l-.010))*ss(1.,.75,abs(X))*(.25+.30*ss(-.2,.9,X)); im=mix(im,np.array([.13,.07,.06],'f4'),al)
    im=im+.10*(ss(.030,.008,abs(Y-l+.030))*ss(.9,.6,abs(X))*iç)[...,None]
    b=G(im,.9); return mix(im,b,ss(1.5,1.2,np.hypot(X,Y*1.6)))
im=np.clip(aywarp.resim(cv2.imread('m3d/views/ayca-yuz.png')[...,::-1].astype('f4')/255),0,1); ax=np.full((S,1),aywarp.AX,'f4'); U=XX-ax
flip=lambda q:cv2.remap(q.astype('f4'),2*ax-XX,YY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); l0=lum(im)
# yüz alanı: ten renkli ve yüz ovalinin içinde
W=np.interp(YY[:,0],[195,215,260,330,420,500,570,640,690,730,768,790],[60,120,165,190,204,208,210,206,188,148,84,34]).astype('f4')[:,None]; ov=G(((abs(U)<W)&(YY>205)&(YY<778)).astype('f4'),5)
kas=np.maximum.reduce([np.exp(-(((XX-ax-x*104)/88)**4+((YY-(355+.0*XX)+ .16*(abs(U)-104))/30)**4)) for x in (-1,1)]); dud=np.exp(-((U/104)**4+((YY-640)/46)**4)); gz=np.maximum.reduce([np.exp(-(((XX-e[0])/66)**4+((YY-e[1])/36)**4)) for e in GOZ])
ten=ov*ss(.12,.20,G(l0,2)); say=ten*(1-np.clip(kas+dud+gz,0,1)); N=lambda a,s:(G(a*(say if a.ndim==2 else say[...,None]),s)+1e-4*G(a,s))/((G(say,s)+1e-4) if a.ndim==2 else (G(say,s)+1e-4)[...,None])
# ışık: iki yan eşitlenir, geniş gölge açılır; renk: tek ten tonu + hafif allık
L=N(l0,22); Ls=.5*(L+flip(L)); hed=.41*(Ls/.41)**.50; oran=np.clip(hed/np.maximum(L,.05),.7,1.7); C=im/np.maximum(l0,.03)[...,None]; Cn=N(C,13)
al_=sum(np.exp(-(((U-x*128)/62)**2+((YY-520-.18*abs(U))/46)**2)) for x in (-1,1)); bu=np.exp(-((U/40)**2+((YY-540)/30)**2)); hc=np.array([1.245,.945,.800],'f4')*(1+np.array([.040,-.018,-.012],'f4')*(al_+.55*bu)[...,None])
renk=np.clip(hc/np.maximum(Cn,.2),.6,1.6); g_=(ten*(1-dud*.85)*(1-kas*.75))[...,None]; im=im*(1+(oran[...,None]-1)*ten[...,None]*.9)*(1+(renk-1)*g_*.92)
# dolgun yanak: elmacıkta yumuşak ışık, yanak çukuru açılır
is_=sum(np.exp(-(((U-x*112)/52)**2+((YY-492)/36)**2)) for x in (-1,1)); cu_=sum(np.exp(-(((U-x*150)/46)**2+((YY-590)/52)**2)) for x in (-1,1)); im=im*(1+ten*(1-np.clip(kas+dud+gz,0,1))*(.10*is_+.13*cu_))[...,None]
# burun altı karası yumuşar, burun deliği kalır
l=G(lum(im),2.2); m=np.exp(-((U/62)**2+((YY-560)/24)**2)**2)*np.clip((.27-l)/.17,0,1)*.55; im=mix(im,np.array([.34,.185,.145],'f4'),m)
y=cv2.bilateralFilter(im.astype('f4'),11,.06,6); im=mix(im,y,ten*(1-np.clip(kas+dud,0,1))*.8)
n=rng.standard_normal((S,S)); im=im*(1+ten*.010*G(n,.8)/G(n,.8).std())[...,None]
# dudak: doygun, nemli
dm=G(ss(.05,.13,(im[...,0]-im[...,1])/np.maximum(lum(im),.05)-.33)*dud,2); im=mix(im,im*np.array([1.03,.96,.98],'f4'),dm); im=im+(.05*np.exp(-((U/46)**2+((YY-657)/7)**2)))[...,None]*np.array([1,.8,.8],'f4')
# kaş ve saç: ince tel (yalnız koyu alanda)
g=lum(im); gx,gy=cv2.Sobel(G(g,2),5,1,0),cv2.Sobel(G(g,2),5,0,1); Jx,Jy,Jq=G(gx*gx,9),G(gy*gy,9),G(gx*gy,9); an=.5*np.arctan2(2*Jq,Jx-Jy)+np.pi/2
import yuzboya; st=np.clip(yuzboya.lic((G(rng.standard_normal((S,S)),1.1)/.25).astype('f4'),an.astype('f4'),14),-2,2); sac=G(ss(.24,.12,G(g,3))*(1-ov),3); kk=ss(.26,.14,G(g,2))*kas*ov; im=im*(1+(.09*sac+.10*kk)*st)[...,None]
im=im+.55*(im-G(im,2.2))+.22*(im-G(im,6)); im=np.clip(im,0,1.1)
for e in GOZ: im=mix(im,np.array([.17,.075,.20],'f4'),ss(1.25,.85,np.hypot((XX-e[0])/92,(YY-e[1])/62))) # maskenin göz oyuğundan görünen yer: koyu mor sürme
for i,e in enumerate(GOZ): im=goz(im,e,i==0)
gk=np.maximum.reduce([ss(1.5,1.1,np.hypot((XX-e[0])/60,(YY-e[1])/34)) for e in GOZ]); l=lum(im); tn=ss(.10,.22,l)*ss(1.05,1.25,im[...,0]/np.maximum(im[...,2],.02))*(1-gk)*ss(196,212,YY+.0009*U**2)*ss(800,765,YY); im=mix(im,np.array([.235,.075,.265],'f4')*(.55+.9*l)[...,None],tn) # maskenin kenarında kalan ten: mor kumaş
im=im*1.13; x,y,r=KUTU; T=768; h=T/2; M=cv2.warpAffine(np.clip(im,0,1),np.array([[h/r,0,h-x*h/r],[0,h/r,h-y*h/r]],'f4'),(T,T),flags=cv2.INTER_LINEAR); v,u_=np.mgrid[0:T,0:T]/((T-1)/2)-1; al=ss(.98,.72,(abs(u_)**3+abs(v)**3)**(1/3)).astype('f4')
A=(np.dstack([M[...,::-1],al]).clip(0,1)*255+.5).astype('u1'); cv2.imwrite('yz/ayca.png',A)
nn=lambda e:(round((e[0]-x)/r*.5+.5,4),round(.5-(e[1]-y)/r*.5,4)); print('goz',*nn(GOZ[0]),*nn(GOZ[1]),'boy',round(GOZ[0][2]/r*.25,4),round(GOZ[0][2]/r*.25*(UA+LA),4))
cv2.imwrite('yzk.png',np.hstack([cv2.resize((aywarp.resim(cv2.imread('m3d/views/ayca-yuz.png')))[150:810,207:867],(T,T)),A[...,:3]]))
