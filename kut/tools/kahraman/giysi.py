"""giysi.py: insan biçimli karakterler için ortak parça takımı (beden, ten, sakal, saç, kürk, giysi, kemer, çizme, zırh, silah).
Kisi(ad, hedefler) bedeni kurar; k_* işlevleri kumaş işini yazar, hesap() hepsini döker, ötekiler parçayı modele ekler. Ölçüler metre, beden boyu 1.80."""
from ortakk import *
import insan as IN, hashlib
from scipy.ndimage import gaussian_filter1d as gf, gaussian_filter as gF
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator as PC
zem=dict(kes=False); sm_=ss
ucgen=lambda f:np.asarray(f) if np.asarray(f).shape[1]==3 else np.concatenate([np.asarray(f)[:,[0,1,2]],np.asarray(f)[:,[0,2,3]]])
knr=lambda f,n:np.isin(np.arange(n),kenar(f))
yatik=lambda o,n,ust=(0,1,0):(lambda n_:(lambda x:np.stack([x,np.cross(n_,x),n_],1))(nrm(np.cross(np.asarray(ust,float),n_))))(nrm(np.asarray(n,float))) # yüzü n'ye bakan çerçeve: x yan, y yukarı, z dışarı
def ince_tel(P,r,n=16,seg=5,ez=.6,b0=(0,0,1),kay=0.): # saç ve sakal lülesi: a çevrede tel sayısı, b boy (m)
    r=np.asarray(r,float); g=tup(np.asarray(P,float),r,seg,n,rb=r*ez,b0=b0); return g[0],g[1],np.stack([np.abs(g[2][:,0]-.5)*2*r.max()*14+kay,g[2][:,1]],1)
def orgu3(C,nd,gen,adim=.074,kal=.5,seg=4,n=60,rs=None): # üç bükümlü örgü: C orta çizgi (sık noktalı), nd dış yön, gen yarı genişlik (sayı ya da dizi)
    C=np.asarray(C,float); m=len(C); T=nrm(np.gradient(C,axis=0)); nd=np.broadcast_to(nd,C.shape); nd=nrm(nd-T*(nd*T).sum(1,keepdims=True)); sd=np.cross(T,nd); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; ge=np.broadcast_to(np.interp(np.linspace(0,1,m),np.linspace(0,1,len(gen)),gen) if np.ndim(gen) else gen,(m,)); O=[]
    for k in range(3): ph=L/adim*TAU+k*TAU/3; P=C+sd*(sin(ph)*ge)[:,None]+nd*(sin(2*ph)*ge*kal)[:,None]; O.append(ince_tel(P,np.interp(np.linspace(0,1,n),np.linspace(0,1,m),ge)*.83,n,seg,.74,kay=(rs.rand() if rs else k)*5))
    return birlestir(O),T,sd,nd
def halka3(r,h,n=14,k=.12): return torna([(r,-h),(r*(1+k),-h*.72),(r*(1+k*.5),0),(r*(1+k),h*.72),(r,h)],n) # y ekseninde bilezik
def tel(o,d_,n_,boy,gen,sark,m=3,egr=0.): # kürk teli: kökü de ucu da sivri (kök öbür telin üstünde kare durmasın)
    d_=nrm(np.asarray(d_,float)); t=np.r_[0,np.linspace(.30,1,m)][:,None]; P=o+d_*boy*t+v3(0,-1,0)*sark*boy*t**2+n_*egr*t**1.7; T=nrm(np.gradient(P,axis=0)); S=nrm(np.cross(T,n_)+1e-9); w=gen*np.interp(t[:,0],[0,.30,.65,1.],[0,1.,.80,0.])[:,None]; k=m-1; V_=np.concatenate([P[:1],P[1:-1]-S[1:-1]*w[1:-1],P[1:-1]+S[1:-1]*w[1:-1],P[-1:]]); F_=[[0,1+k,1]]
    for i in range(k-1): F_+=[[1+i,1+i+k,2+i],[1+i+k,2+i+k,2+i]]
    F_.append([k,2*k,2*k+1]); tt=t[:,0]; return V_,np.array(F_),np.stack([np.r_[.09,np.zeros(k),np.full(k,.18),.09],np.r_[0,tt[1:-1],tt[1:-1],1.]],1)
class Kisi:
    def __init__(s,ad,hed,boy=1.80,tohum=7,bicim=None):
        I=insan(ad+'_'+hashlib.md5(repr((hed,boy)).encode()).hexdigest()[:8],hed,boy); s.ad=ad; s.F,s.W,s.J=I['F'],I['W'],I['J']; s.KL=[str(k) for k in I['K']]; s.I=I; s.rs=np.random.RandomState(tohum); s.V=I['V'].copy(); j=s.j
        s.SH,s.EL,s.WR,s.KN=j('upperarm01.L'),j('lowerarm01.L'),j('wrist.L'),j('finger3-1.L'); s.HP,s.KE,s.AN=j('upperleg01.L'),j('lowerleg01.L'),j('foot.L'); s.da=nrm(s.EL-s.SH); s.db=nrm(s.WR-s.EL); s.Lf=np.linalg.norm(s.WR-s.EL); s.Lh=np.linalg.norm(s.EL-s.SH); s.EY=I['helper-l-eye'].mean(0); s.GY=s.EY[1]
        if bicim: s.V=bicim(s,s.V)
        s.N=vnor(s.V,s.F); s.M=M=Model(ad); yh=j('pelvis.L')[1]; yc=j('spine03')[1]-.006
        M.kemik('Hips',None,(0,yh,0),(0,yc,0)); M.kemik('Chest','Hips',(0,yc,-.005),(0,j('neck01')[1]-.037,0)); M.kemik('Head','Chest',(0,j('neck02')[1]-.005,.02),(0,j('head_uc')[1]-.012,.045))
        M.kemik('UpperArm.L','Chest',s.SH,s.EL,1); M.kemik('Forearm.L','UpperArm.L',s.EL,s.WR,1); M.kemik('Hand.L','Forearm.L',s.WR,s.KN,1); M.kemik('Thigh.L','Hips',s.HP,s.KE,1); M.kemik('Shin.L','Thigh.L',s.KE,s.AN,1); M.kemik('Foot.L','Shin.L',s.AN,(.205,.03,.15),1)
        s.IS={}; s.GR={}; s.YU={}; s.H={}; av=j('finger3-3.L')-s.KN; s.av=nrm(av-s.db*(av@s.db)); s.Rk=np.stack([np.cross(s.av,s.db),s.av,s.db],1); s.E=tutus(j)
        s.fd=nrm(v3(.030,0,.170)); s.fs=np.cross(v3(0,1,0),s.fd)
    def j(s,k): return v3(*s.J[k])
    def wo(s,*a): return sum(s.W[:,s.KL.index(k)] for k in a)
    def bw(s,P,izin=None,k=8):
        w=aktar(P,s.V,s.W,k)
        if izin: # izinli kemiği olmayan köşe en yakın komşusunun ağırlığını alır
            m=np.array([q in izin for q in s.KL]); w=w*m; z=w.sum(1)<.05; P=np.asarray(P)
            if z.any() and (~z).any(): w[z]=w[~z][cKDTree(P[~z]).query(P[z])[1]]
            w/=np.maximum(w.sum(1,keepdims=True),1e-6)
        return [(q,w[:,i]) for i,q in enumerate(s.KL) if w[:,i].max()>.01]
    def fp(s,x,y,z): return v3(s.AN[0]-.006,0,s.AN[2]-.016)+s.fd*z+s.fs*x+v3(0,y,0) # ayak yerel → dünya
    def bmer(s,y): return v3(*[np.interp(y,[s.AN[1],s.KE[1],s.HP[1]],[s.AN[q],s.KE[q],s.HP[q]]) for q in range(3)])*v3(1,0,1)+v3(0,y,0)
    ekle=lambda s,*a,**k:s.M.ekle(*a,**k)
    # ---------------------------------------------------------------- kumaş işleri
    def yaz(s,ad,v,f,ke,carp,yum=1,**kw): s.IS[ad]=(v,f,ke,carp,kw); s.YU[ad]=yum
    def k_pant(s,pay=.013,y0=.455,y1=1.04,buyut=.075,**kw):
        V,F=s.V,s.F; m=(s.wo('Hips','Thigh.L','Shin.L')>.5)&(V[:,1]>min(.33,y0-.10))&(V[:,1]<y1+.04)&(V[:,0]>-.02); v,f,_=kes(V+s.N*pay,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,3); v,f=dilimle(v,f,np.minimum.reduce([v[:,1]-y0,y1-v[:,1],v[:,0]-.002])); ke=np.zeros(len(v)); ke[kenar(f)]=1; ke[v[:,1]>y1-.04]=1; s.yaz('pant',v,f,ke,[(V,F)],2,**{**dict(kare=30,buyut=buyut,buk=.2,ger=12,yer=.5),**kw})
    def k_kol(s,pay=.011,son=.93,buyut=.13,om=.020,gev=0.,**kw): # gev: bileğe doğru genişleyen yen (m)
        V,F=s.V,s.F; m=(s.wo('UpperArm.L','Forearm.L')>.05)&(V[:,0]>.11); t_=np.clip(((V-s.EL)@s.db)/s.Lf,0,1); v,f,_=kes(V+s.N*(pay+gev*t_**1.5)[:,None],F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,3); v,f=dilimle(v,f,np.minimum((v-s.SH)@v3(.95,-.2,0)+om,son-((v-s.EL)@s.db)/s.Lf)); ke=np.zeros(len(v)); ke[kenar(f)]=1; t=np.clip(((v-s.EL)@s.db)/.27,0,1); ke=np.maximum(ke,(t>.30)*.6) if not gev else ke*((v-s.EL)@s.db<.1); s.yaz('kol',v,f,ke,[(V,F)],3,**{**dict(kare=40,buyut=buyut,buk=.22,ger=12,yer=.55),**kw})
    def k_govde(s,ad='yelek',pay=.015,alt=1.0,ust=1.528,kp=.040,buyut=.040,bel=1.065,yum=6,koltuk=None,**kw): # koltuk: kol oyuğunun altı (y)
        V,F=s.V,s.F; m=(s.wo('Hips','Chest','UpperArm.L','UpperArm.R')>.45)&(V[:,1]>alt-.06)&(V[:,1]<ust+.04); v,f,_=kes(V+s.N*pay,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,yum); ax=np.abs(v[:,0]); v,f=dilimle(v,f,np.minimum.reduce([(lambda q:q if koltuk is None else np.maximum(q,np.minimum(koltuk-v[:,1],.235-ax)))(kp-((ax-s.SH[0])*.944-(v[:,1]-s.SH[1])*.33)),v[:,1]-alt,ust-v[:,1]])); ke=np.zeros(len(v)); ke[kenar(f)]=1; ke[np.abs(v[:,1]-bel)<.035]=1; s.yaz(ad,v,f,ke,[(V,F)],1,**{**dict(kare=36,buyut=buyut,buk=.5,ger=16,yer=.4),**kw})
    def alt_carp(s,p=(.034,.046,.046,.040,.026)): # eteklerin çarptığı alt gövde
        if not hasattr(s,'_alt'): V=s.V; alt=V+s.N*np.interp(V[:,1],[0,.40,.50,.85,1.0],p)[:,None]; m=(s.wo('Hips','Thigh.L','Thigh.R','Shin.L','Shin.R','Foot.L','Foot.R')>.5)&(V[:,1]<1.12); s._alt=kes(yumusat(alt,s.F,3),s.F,m)[:2]; s.belv=kes(V+s.N*.022,s.F,(s.wo('Hips','Chest','Thigh.L','Thigh.R')>.7)&(np.abs(V[:,0])<.24))[:2]; s.BI=Isin([s.belv])
        return s._alt
    def k_etek(s,ad,t0,t1,yb,boy,nu,nv,ac,pay,dal=.010,kd=5.,faz=0.,yum=1,**kw): # t: kuşak açısı, ac: açılma, dal: kıvrım
        c=s.alt_carp(); u=np.linspace(0,1,nu); vv=np.linspace(0,1,nv); th=t0+(t1-t0)*u; rb=gf(s.BI.r(th,np.full(nu,yb),.0),2,mode='nearest')+pay; L=boy(u) if callable(boy) else np.interp(u,np.linspace(0,1,len(boy)),boy); R=rb[None]+(ac+.02*sin(u*kd*TAU+faz))[None]*(L[None]*vv[:,None])+dal*sin(u*kd*TAU+faz)[None]*vv[:,None]**.8; Y=yb-L[None]*vv[:,None]*.985; X=np.stack([R*sin(th),Y,R*cos(th)],-1); ke=np.zeros((nv,nu)); ke[:2]=1; s.yaz(ad,X.reshape(-1,3),dortlu(nv,nu),ke.ravel(),[c],yum,**{**dict(kare=54,buyut=.03,buk=.30,ger=14,yer=1.,mes=.004,sur=3.),**kw}); s.GR[ad]=(nv,nu,L)
    def k_pelerin(s,ad='pelerin',boy=1.33,ust=(1.492,1.500,1.505),orta=pi,ac=(1.02,.10),kyy=(-.1,.05,.40,.62,.80,1.00,1.10,1.22,1.40,1.47,1.56),kz=(.300,.292,.268,.250,.232,.204,.188,.160,.130,.118,.100),kx=(.37,.36,.335,.315,.290,.248,.236,.222,.206,.186,.150),sis=0.,nu=72,nv=96,kiv=13.5,kivg=.034,**kw):
        u=np.linspace(-1,1,nu); vv=np.linspace(0,1,nv); sr=np.interp(np.abs(u),[0,.6,1],ust); koni=lambda th,y,p=0.:np.stack(np.broadcast_arrays((np.interp(y,kyy,kx)+sis+p)*sin(th),y,(np.interp(y,kyy,kz)+sis+p)*cos(th)),-1); yk=np.linspace(-.1,1.56,60); KO=koni(np.linspace(0,TAU,73)[None],yk[:,None]); KO=disa(KO.reshape(-1,3),ucgen(dortlu(60,73))); acs=ac[0]+ac[1]*vv[:,None]; yy=sr[None]-boy*vv[:,None]; X=koni(orta-u[None]*acs,yy,.010+(.004+kivg*vv[:,None])*(1+sin(u*kiv+.6)[None])*np.clip(vv[:,None]*3,0,1)); ke=np.zeros((nv,nu)); ke[0]=1; ke[1]=.9
        ar=np.linalg.norm(np.diff(koni(orta-u[None]*acs,yy,.02),axis=1),axis=2).sum(1)/2; s.PE=dict(nv=nv,nu=nu,boy=boy,gen=(float(ar[0]),float(ar[-1])),ar=ar); s.yaz(ad,X.reshape(-1,3),dortlu(nv,nu),ke.ravel(),[KO],2,**{**dict(kare=56,buyut=.045,buk=.6,ger=15,yer=1.,mes=.006,sur=6.),**kw})
    def k_konc(s,y0=.475,y1=.095,buyut=.15,pay=.012,rmax=.088,**kw):
        V,F=s.V,s.F; nv,nu=54,48; th=np.linspace(0,TAU,nu,endpoint=False); yy=np.linspace(y0,y1,nv); mL=(s.wo('Shin.L','Thigh.L','Foot.L')>.5)&(V[:,0]>0); lv,lf,_=kes(V+s.N*.004,F,mL); s.bacak=(lv,lf); LI=Isin([(lv,lf)]); X=np.zeros((nv,nu,3))
        for i,y in enumerate(yy): c=s.bmer(y); r=np.minimum(LI.r(th,np.full(nu,y),c[2],c[0],.06),rmax); r=np.convolve(np.r_[r[-3:],r,r[:3]],np.ones(7)/7,'valid')+pay; X[i]=c+np.stack([sin(th)*r,0*th,cos(th)*r],1)
        g=np.arange(nv*nu).reshape(nv,nu); g=np.c_[g,g[:,:1]]; f=np.stack([g[:-1,:-1].ravel(),g[:-1,1:].ravel(),g[1:,1:].ravel(),g[1:,:-1].ravel()],1); ke=np.zeros((nv,nu)); ke[:6]=1; ke[-2:]=1; s.KON=(nv,nu); s.yaz('konc',X.reshape(-1,3),f,ke.ravel(),[(lv,lf)],1,**{**dict(kare=34,buyut=buyut,buk=1.1,ger=20,yer=.95,mes=.004),**kw})
    def k_manto(s,LM,r0=([0,.6,1.57,pi],[.108,.112,.118,.112]),y0=([0,.7,1.57,pi],[1.545,1.556,1.582,1.592]),pay=.026,nv=50,nu=144,dal=.010,**kw): # LM: (açılar 0..pi, boylar)
        V=s.V; m=(s.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+s.N*pay,s.F,4),s.F,m)[:2]; X,f,L=zarf(*b,LM,r0,y0,nv=nv,nu=nu,dal=dal); ke=np.zeros((nv,nu)); ke[0]=1; ke[1]=.8; ke[2]=.4; s.MAN=(nv,nu,L); s.yaz('manto',X.reshape(-1,3),f,ke.ravel(),[b],3,**{**dict(kare=44,buyut=.062,buk=.45,ger=14,yer=1.,mes=.004,sur=12.),**kw})
    def hesap(s):
        s.H=hesapla(s.IS)
        for ad,n_ in s.YU.items(): s.H[ad]=yumusat(s.H[ad],s.IS[ad][1],n_,.5,knr(s.IS[ad][1],len(s.H[ad]))) if n_ else s.H[ad]
        if 'kol' in s.H: k=s.IS['kol'][1]; u_=np.linalg.norm(s.H['kol']-s.EL,axis=1)>.085; u_[kenar(k)]=True; s.H['kol']=yumusat(s.H['kol'],k,45,.5,u_)
        if 'kol' in s.H and 'yelek' in s.H: # kol yeni gövdenin altında kalsın
            K_,Y_=s.IS['kol'][1],s.IS['yelek'][1]; yN=vnor(s.H['yelek'],Y_); ky=knr(Y_,len(yN)); dd,ii=cKDTree(s.H['yelek']).query(s.H['kol']); q=((s.H['kol']-s.H['yelek'][ii])*yN[ii]).sum(1); mm=(dd<.035)&~ky[ii]&(q>-.005); s.H['kol'][mm]-=yN[ii][mm]*(q[mm]+.005)[:,None]; s.H['kol']=yumusat(s.H['kol'],K_,2,.5,knr(K_,len(s.H['kol'])))
        return s.H
    def disari(s,ust,altlar,pay=.007,ek=None): # üst eteği alttakilerin dışında tut (ışın: gövde ekseninden dışa)
        if isinstance(altlar,str): altlar=[altlar]
        I=Isin([s.ag(a) for a in altlar]); X=s.H[ust]; c=v3(0,0,float(np.mean(s.belv[0][:,2]))); th=np.arctan2(X[:,0]-c[0],X[:,2]-c[2]); r=np.hypot(X[:,0]-c[0],X[:,2]-c[2]); rr=np.zeros(len(X))
        T=I.T if hasattr(I,'T') else agac(*birlestir([s.ag(a) for a in altlar])[:2])
        for i in range(len(X)):
            d=v3(sin(th[i]),0,cos(th[i])); o=v3(c[0],X[i,1],c[2]); h=T.ray_cast(Vector(o+d*.9),Vector(-d),.9); rr[i]=.9-h[3] if h[0] is not None else 0
        g=np.where(rr>0,np.maximum(rr+pay-r,0),0); nv,nu,_=s.GR[ust]; G=g.reshape(nv,nu); from scipy.ndimage import maximum_filter; G=gF(maximum_filter(G,5),1.6,mode='nearest'); G=np.maximum(G,g.reshape(nv,nu)*.98); g=G.ravel(); X=X+np.stack([sin(th)*g,0*g,cos(th)*g],1); s.H[ust]=X; return X
    def hin(s,ad): return s.H[ad],vnor(s.H[ad],s.IS[ad][1])
    def ag(s,ad): return s.H[ad],ucgen(s.IS[ad][1])
    # ---------------------------------------------------------------- beden
    def bas(s,n=2400,yog=2.2,renk='#c08a66',sakal=1.,kasg=1.5,kasy=-.0035,goz=('#4a2f1a','#a8753c'),alt=1.48,yz=None,gzr=.0158,**mp):
        V,GY=s.V,s.GY; m=(V[:,1]>alt)&(np.abs(V[:,0])<.14)&(s.wo('Head','Chest')>.6); v,f,_=kes(V,s.F,m); hv,hf=bol(v,f); hv=yumusat(hv,hf,1,.4); hn=vnor(hv,hf); a,b=seyrek(v,f,n); y_=dict(goz=tuple(s.EY),burun=(GY-.040,.175),agiz=(GY-.0755,.16,.0275),kas=(GY+.0225,.056),cene=GY-.120); y_.update(yz or {}); w=ss(a[:,1],1.51,1.57); M=s.M
        M.ekle('bas',(a,b),'ten',[('Head',w),('Chest',1-w)],aci=180,hi=(hv,hn),yog=yog,yz=y_,renk=renk,sakal=sakal,kasg=kasg,kasy=kasy,**mp); M.ekle('goz',kure(tuple(s.EY),(gzr,)*3,12,8),'goz2','Head',ikiz=True,aci=180,goz=tuple(s.EY[:2]),ir=.0062,yog=1.5,kes=False,renk=goz[0],renk2=goz[1])
    def govde(s,y0=.98,y1=1.56,t1=1.02,n=5200,yog=1.,el=False,renk='#b98562',**mp): # çıplak görünen gövde ve kollar; giysi altında kalan yüzler pişirmede atılır
        V=s.V; t=((V-s.EL)@s.db)/s.Lf; e=s.wo('Hand.L','Hand.R'); m=(V[:,1]>y0)&(V[:,1]<y1)&(s.wo('Hips','Chest','UpperArm.L','UpperArm.R','Forearm.L','Forearm.R','Hand.L','Hand.R')>.5) if 0 else (((V[:,1]>y0)&(V[:,1]<y1)&(s.wo('Chest','Hips')>.4))|(s.wo('UpperArm.L','UpperArm.R','Forearm.L','Forearm.R')>.4)|(el&(e>.3)))
        v,f,_=kes(V,s.F,m); hv,hf=bol(v,f); hn=vnor(hv,hf); a,b=seyrek(hv,hf,n); X=np.c_[np.abs(a[:,0]),a[:,1:]]; d1,d2=(X-s.EL)@s.da,(X-s.EL)@s.db; c=np.where((d2>0)[:,None],s.EL+np.outer(d2,s.db),s.EL+np.outer(d1,s.da)); q=X-c; an=np.arctan2(q@v3(0,0,1),q@nrm(np.cross(v3(0,0,1),s.da))); kl=s.wo('UpperArm.L','UpperArm.R','Forearm.L','Forearm.R','Hand.L','Hand.R'); kw=aktar(a,V,kl[:,None],6)[:,0]; A=np.stack([an,np.where(d2>0,s.Lh+d2,s.Lh+d1)],1); s.M.ekle('beden',(a,b,A),'cilt',s.bw(a),aci=180,hi=(hv,hn),yog=yog,renk=renk,omuz=tuple(s.SH),dirsek=tuple(s.EL),eklem=s.eklemler(),tirnak=s.tirnaklar(),**mp)
    def eklemler(s): return np.array([s.j(f'finger{q}-{i}.L') for q in (1,2,3,4,5) for i in (1,2,3)])
    def tirnaklar(s): # tırnak yeri: son boğumun sırt yanı (yer, dış yön, boğum yönü)
        O=[]
        for q in (1,2,3,4,5): a,b,c=s.j(f'finger{q}-2.L'),s.j(f'finger{q}-3.L'),s.j(f'finger{q}-3.L_uc'); d=nrm(c-b); e=nrm(b-a); n=nrm(e-d*(e@d)) if q>1 else nrm(np.cross(d,s.E['b0'])*np.sign(np.cross(d,s.E['b0'])@s.E['h'])); O.append(np.r_[b+(c-b)*.72+n*.0075,n,d])
        return np.array(O)
    def el(s,n=1500,pay=.0022,yog=1.2,mat='kosele',t0=-.055,**mp): # iki el
        V=s.V; m=(s.wo('Hand.L','Forearm.L')>.5)&((V-s.WR)@s.db>t0)&(V[:,0]>.3); v,f,_=kes(V+s.N*pay,s.F,m); hv,hf=bol(v,f); hn=vnor(hv,hf); a,b=seyrek(v,f,n); ek=dict(kenar=0,asin=.8) if mat=='kosele' else dict(omuz=tuple(s.SH),dirsek=tuple(s.EL),eklem=s.eklemler(),tirnak=s.tirnaklar()); s.M.ekle('el',(a,b,np.stack([np.full(len(a),.05 if mat=='kosele' else -9.),a[:,1]],1)),mat,s.bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(hv,hn),yog=yog,**{**ek,**mp})
    def elsar(s,n=520,**mp): # avuç ve el sırtına sarılı deri: parmaklar açık
        V=s.V; K=np.array([s.j(f'finger{q}-1.L') for q in (2,3,4,5)]).mean(0); h=nrm(K-s.WR); m=(s.wo('Hand.L','Forearm.L')>.5)&((V-s.WR)@s.db>-.06)&(V[:,0]>.3); v,f,_=kes(V+s.N*.0042,s.F,m); v,f=bol(v,f); v=yumusat(v,f,5); L=np.linalg.norm(K-s.WR); T=s.j('finger1-2.L'); v,f=dilimle(v,f,np.minimum((K-v)@h+.004,np.linalg.norm(v-T,axis=1)-.017)); d=(v-s.WR)@h; v=v+vnor(v,f)*(.0016*np.abs(sin(d*180+(v@s.E['b0'])*60)))[:,None]; a,b=seyrek(v,f,n); s.M.ekle('elsar',(a,b,kenaroz(a,b)),'kosele',s.bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(v,vnor(v,f)),yog=1.1,**mp)
    # ---------------------------------------------------------------- sakal, saç, kürk
    def sakal(s,boy=.17,gen=.052,n=150,kal=.0062,mat=None,yay=.9,on=.030,uc=.35,dal=.010,tepe=0.,biyik=9,cekirdek=True,sar=None,yog=1.1,golge=1,yuk=1.15,cek=None,onz=.012): # boy çeneden aşağı, gen uçta yarı genişlik
        V,F,GY,rs=s.V,s.F,s.GY,s.rs; mat=mat or {}; ag_=(GY-.0755); ce=GY-.120; m=(V[:,1]>ce-.055)&(V[:,1]<GY+.02)&(np.abs(V[:,0])<.10)&(s.wo('Head','Chest')>.6); v,f,_=kes(V,F,m); T=ucg(f); N=vnor(v,f); ar=np.linalg.norm(np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]),axis=1); O=[]; ZC=float(V[(np.abs(V[:,0])<.01)&(np.abs(V[:,1]-ce)<.012)][:,2].max()); L=[]
        def ic(p): # sakal bölgesi payı
            x,y=abs(p[0]),p[1]; return y<ag_+.004+yuk*max(x-.030,0) and not (x<.030 and ag_-.0125<y) and p[2]>onz-.6*max(ce-.012-y,0)*(onz<.02)+.35*max(x-.060,0)*0 and y>ce-.030-.3*max(.05-x,0)*0
        den=0
        while len(O)<n and den<n*90: den+=1; k=np.searchsorted(np.cumsum(ar),rs.rand()*ar.sum()); a,b=rs.rand(2); a,b=(1-a,1-b) if a+b>1 else (a,b); t=T[min(k,len(T)-1)]; p=v[t[0]]*(1-a-b)+v[t[1]]*a+v[t[2]]*b; q=nrm(N[t].mean(0)); O.append((p,q)) if ic(p) else 0
        for _ in range(n//4): # çene ucu ve dudak altı sık
            o=v3((rs.rand()-.5)*.062,ce-.010+(ag_-.020-ce+.010)*rs.rand(),0); w_=np.linalg.norm((v-o)[:,:2],axis=1)+9*(v[:,2]<ZC-.03); i=np.argmin(w_); O.append((v[i],nrm(N[i]+v3(0,0,.5))))
        for p,q in O: # her lüle: kök → dışa kabarma → ortaya toplanan uç
            x=p[0]; ax=abs(x); yk=np.clip((ag_-p[1])/.05,-.6,1); l=(boy*(1-.42*np.clip(ax/.075,0,1)**1.4)*(.82+.30*rs.rand())); yu=ce-l; tip=v3(np.sign(x)*min(ax*(uc+.25*rs.rand()),gen)+rs.randn()*dal*.6,yu,ZC+on*(1-.8*(ax/.08)**2)-.016-.018*rs.rand()+tepe); k1=p+q*(.012+.010*rs.rand())*yay+v3(0,-.012,0); k2=tip*.45+p*.55+v3(np.sign(x)*.010*yay,-.010,.016*yay)+rs.randn(3)*.003; k2[1]=p[1]*.5+yu*.5; d=v3(rs.randn()*.5,0,rs.randn()*.3)*dal; P=np.stack([p-q*.004,k1,k2,tip*.8+k2*.2+d,tip+d*1.6]); r=kal*(.75+.5*rs.rand()); P=egri(P,9)[0]; L.append(ince_tel(P,[r*.22,r*1.05,r*1.1,r*.8,r*.10],8,4,.6,b0=tuple(q),kay=rs.rand()*5))
        for sd in (1,-1): # bıyık
            for k in range(biyik): u=k/max(biyik-1,1); x0=.003+.024*u; o=v3(sd*x0,ag_+.0125-.004*u,0); h=np.argmin(np.linalg.norm(V-v3(o[0],o[1],ZC),axis=1)); z=V[h][2]; o[2]=z-.001; l=(.045+.030*rs.rand())*np.clip(boy/.13,.42,1.) if getattr(s,'kisabiyik',0) else .045+.030*rs.rand(); P=np.stack([o,o+v3(sd*.009,.001,.0065),o+v3(sd*(.022+.010*u),-.012-.004*rs.rand(),.004-.006*u),o+v3(sd*(.026+.012*u+.006*rs.rand()),-.020-l*.7,-.004-.010*u)]); r=.0042*(.8+.4*rs.rand()); L.append(ince_tel(P,[r*.7,r*1.1,r*.9,r*.12],8,4,.6,kay=rs.rand()*5))
        if cekirdek: # içteki dolgu
            ys=np.linspace(0,1,9); th=np.linspace(-1.75,1.75,15); X=[]
            for q in ys: y=(ag_-.022)*(1-q)+(ce-boy*.86)*q; w=np.interp(q,[0,.25,.6,1.],[.052,.055,.046,.010]); d=np.interp(q,[0,.25,.6,1.],[.040,.046,.038,.012]); c=np.interp(q,[0,.25,1.],[ZC-.046,ZC-.034,ZC-.026+on*.8]); X.append(np.stack([sin(th)*w,0*th+y,c+cos(th)*d],1))
            g=izgara(np.stack(X)); w=ss(g[0][:,1],ce-boy*.95,ce-.02)*.45+.55; s.M.ekle('sakalic',(g[0],g[1],np.stack([np.arctan2(g[0][:,0],g[0][:,2]-ZC+.04)*7,g[0][:,1]*3],1)),'kil',[('Head',w),('Chest',1-w)],aci=180,yog=.8,golgesiz=golge,kes=False,**(cek or mat))
        g=birlestir(L); w=ss(g[0][:,1],ce-boy*.95,ce-.02); w=.55+.45*w; s.M.ekle('sakal',g,'sac',[('Head',w),('Chest',1-w)],aci=180,yog=yog,golgesiz=golge,kes=False,**mat); s.cene=v3(0,ce,ZC)
    def tepeisin(s,psi,tt,pay=0.,piv=None): # baş yüzeyi: psi alından arkaya (0 tepe, + öne), tt soldan sağa 0..pi
        if not hasattr(s,'_ti'): V=s.V; m=s.wo('Head')>.5; s._ti=agac(*(lambda k:(k[0],ucg(k[1])))(kes(V,s.F,m)))
        piv=v3(0,s.GY+.012,.035) if piv is None else piv; d=v3(cos(tt),sin(tt)*cos(psi),sin(tt)*sin(psi)); h=s._ti.ray_cast(Vector(piv+d*.4),Vector(-d),.4); r=.4-h[3] if h[0] is not None else .09; return piv+d*(r+pay)
    def sac(s,son=1.36,n=74,hac=.014,mat=None,sac0=48.,arka=-.135,yan=.80,kal=.0085,yog=1.2,on=None,dalga=.008,golge=1,ust=None,sak=1.): # geriye taranmış uzun saç; son: uç yüksekliği, arka: sırtta z
        rs=s.rs; mat=mat or {}; piv=v3(0,s.GY+.012,.035); hc=lambda tt:np.radians(np.interp(np.abs(tt-pi/2),[0,.5,.95,1.25,1.5],[sac0,sac0-3*sak,sac0-22*sak,sac0-44*sak,sac0-66*sak])) # saç çizgisi
        yol=lambda tt,h,son_,dx=0.:(lambda P0:np.concatenate([P0,(lambda e:np.stack([e*[1.02,1,1]+v3(dx,-.055,-.012),v3(e[0]*yan+dx*1.6,(e[1]-.07)*.45+son_*.55,np.interp(abs(e[0]),[0,.09],[arka,arka+.040])),v3(e[0]*yan*.96+dx*2.2,son_,np.interp(abs(e[0]),[0,.09],[arka-.010,arka+.045]))]))(P0[-1])]))(np.stack([s.tepeisin(p,tt,h*(.25+.75*min(1,q*5)),piv) for q,p in zip(np.linspace(0,1,9),np.linspace(hc(tt),np.radians(-98+14*abs(cos(tt))),9))]))
        G_=np.stack([yol(t,hac,son+.02) for t in np.linspace(.10,pi-.10,25)],1); Q=[egri(G_[:,i],22)[0] for i in range(25)]; G_=np.stack(Q,1); g=izgara(G_); hi=np.stack([egri(G_[:,i],60)[0] for i in range(25)],1); lb=np.repeat(np.linspace(0,.5,22),25); w=lambda P:(lambda k:[('Head',k),('Chest',1-k)])(ss(P[:,1],1.44,1.58)); s.M.ekle('sacic',(g[0],g[1],np.stack([np.tile(np.linspace(0,7,25),22),lb],1)),'sac',w(g[0]),aci=180,yog=yog*.8,golgesiz=golge,kes=False,**mat); L=[]
        for k in range(n): t=.24+(pi-.48)*((k+.5+.7*(rs.rand()-.5))/n); P=yol(t,hac+.004+.007*rs.rand(),son+.03*rs.randn()-.03*rs.rand(),rs.randn()*.006); P[2:]+=rs.randn(len(P)-2,3)*[.002,.001,.002]; P[-3:]+=np.cumsum(rs.randn(3,3)*dalga*[1,.3,.6],0); r=kal*(.7+.6*rs.rand()); L.append(ince_tel(P,[r*.35,r*.9,r,r*1.05,r,r*.85,r*.12],14,3,.42,b0=tuple(nrm(P[0]-piv)),kay=rs.rand()*5))
        g=birlestir(L); s.M.ekle('sac',g,'sac',w(g[0]),aci=180,yog=yog,golgesiz=golge,kes=False,**mat)
    def kubbe(s,pay=.017,yum=(1.4,2.2),na=56,nb=16,c0=None): # başın üstüne oturan yuvarlak kalıp: yuz(a çevre açısı, b yükselme açısı, dr) -> nokta
        from scipy.interpolate import RegularGridInterpolator as RG
        c0=v3(0,s.GY+.030,.012) if c0 is None else c0; s.tepeisin(0,pi/2); aa=np.linspace(0,TAU,na+1)[:-1]; bb=np.linspace(-.02,pi/2,nb); R=np.zeros((nb,na))
        for i,b in enumerate(bb):
            for j,a in enumerate(aa): d=v3(sin(a)*cos(b),sin(b),cos(a)*cos(b)); h=s._ti.ray_cast(Vector(c0+d*.35),Vector(-d),.35); R[i,j]=(.35-h[3] if h[0] is not None else .10)+pay
        R=gF(R,yum,mode=('nearest','wrap')); R[-3:]=R[-3:]*.5+R[-3:].mean()*.5; mi=RG((bb,np.r_[aa,TAU]),np.c_[R,R[:,:1]],bounds_error=False,fill_value=None)
        def yuz(a,b,dr=0.): a,b=np.broadcast_arrays(np.asarray(a,float),np.asarray(b,float)); r=mi(np.stack([b,np.mod(a,TAU)],-1)).reshape(a.shape)+dr; return c0+np.stack([sin(a)*cos(b)*r,sin(b)*r,cos(a)*cos(b)*r],-1)
        return yuz
    def lule(s,ad,yol,n=9,yay=.010,kal=.0075,mat=None,W=None,yog=1.2): # serbest lüle demeti: yol noktaları, çevresine yayılmış teller
        rs=s.rs; L=[]
        for k in range(n): a=rs.rand()*TAU; q=rs.rand()**.5; P=np.array(yol,float); t=np.linspace(0,1,len(P)); e=np.interp(t,[0,.3,.8,1],[.4,1.,.9,.5])*yay*q; P[:,0]+=sin(a+t*1.4)*e; P[:,2]+=cos(a+t*1.4)*e; P[-1,1]+=rs.randn()*.015; r=kal*(.7+.6*rs.rand()); L.append(ince_tel(P,[r*.5,r,r*1.05,r*.8,r*.12],14,4,.55,kay=rs.rand()*5))
        g=birlestir(L); w=ss(g[0][:,1],1.50,1.58); s.M.ekle(ad,g,'sac',W or [('Head',w),('Chest',1-w)],aci=180,yog=yog,golgesiz=1,kes=False,**(mat or {}))
    def kurk(s,ad,v,f,n,boy,gen,W,yon=None,sark=.38,egr=-.016,kab=(.30,.30),da=.20,m=3,mat=None,maske=None,hi=None,yog=.62,gom=.0015,golge=1,zemin=True,zmat=None): # ağ üstünde kürk: yon(P,N)->akış yönü, boy (en az, en çok) ya da işlev
        rs=s.rs; T=ucg(f); c_=v.mean(0); q_=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]); T=T[:,::-1] if (q_*(v[T].mean(1)-c_)).sum()<0 else T; N=vnor(v,T); A,B,C=v[T[:,0]],v[T[:,1]],v[T[:,2]]; ar=np.linalg.norm(np.cross(B-A,C-A),axis=1) # yüzler dışa baksın
        if maske is not None: ar=ar*maske(v[T].mean(1),nrm(N[T].mean(1)))
        cs=np.cumsum(ar); k=np.searchsorted(cs,(np.arange(n)+rs.rand(n))/n*cs[-1]).clip(0,len(T)-1); a,b=rs.rand(2,n); q=a+b>1; a,b=np.where(q,1-a,a),np.where(q,1-b,b); P=A[k]*(1-a-b)[:,None]+B[k]*a[:,None]+C[k]*b[:,None]; Nn=nrm(N[T[k,0]]*(1-a-b)[:,None]+N[T[k,1]]*a[:,None]+N[T[k,2]]*b[:,None]); D=yon(P,Nn) if yon else np.tile(v3(0,-1,0),(n,1)); D=nrm(D-Nn*(D*Nn).sum(1,keepdims=True)); by=boy(P) if callable(boy) else boy[0]+(boy[1]-boy[0])*rs.rand(n); L=[]
        for i in range(n): L.append((lambda g:(g[0],g[1],np.stack([g[2][:,0]*.6+rs.rand(),g[2][:,1]],1)))(tel(P[i]-Nn[i]*gom,nrm(D[i]+Nn[i]*(kab[0]+kab[1]*rs.rand())+rs.randn(3)*da),Nn[i],by[i]*(.85+.3*rs.rand()),gen[0]+(gen[1]-gen[0])*rs.rand(),sark,m,egr)))
        g=birlestir(L); wf=W if callable(W) else (lambda P:W); s.M.ekle(ad,g,'kil',wf(g[0]),aci=180,hi=hi or (v,N),yog=yog,kes=False,golgesiz=golge,**{**dict(aomin=.55),**(mat or {})})
        if zemin: a_,b_=seyrek(v,T,min(len(T),max(200,n//3))); s.M.ekle(ad+'z',(a_,b_,np.stack([np.arctan2(a_[:,0],a_[:,2])*4,a_[:,1]*3],1)),'kil',wf(a_),aci=180,yog=yog*.9,golgesiz=golge,kes=False,**{**dict(aomin=.5),**(zmat or mat or {})})
    # ---------------------------------------------------------------- giysi parçaları
    def kumas(s,ad,n,W,mat='dokuma',A=None,yog=.9,ikiz=False,**mp): # hesaplanmış kumaş işi (üçgen ağ)
        X,F_=s.H[ad],s.IS[ad][1]; a,b=seyrek(X,F_,n); s.M.ekle(ad,(a,b,(np.c_[a[:,:1]*0+.1,a[:,1:2]] if A is None else kenaroz(a,b) if A=='kenar' else A(a))),mat,s.bw(a,W),aci=180,ikiz=ikiz,hi=s.hin(ad),yog=yog,**mp)
    def pant(s,n=900,yog=.6,**mp): s.kumas('pant',n,('Hips','Thigh.L','Shin.L'),yog=yog,ikiz=True,**{**dict(toz=(.35,.75),aomin=.42),**mp})
    def kol(s,n=1500,yog=.95,**mp): s.kumas('kol',n,('Chest','UpperArm.L','Forearm.L'),yog=yog,ikiz=True,**mp)
    def kabuk(s,ad,v,f,n,mat,W=('Hips','Chest'),biye_=None,kal=0.,yog=1.2,aci=180,**mp): # ince ağdan parça: kenar uzaklığı öznitelikte; biye_: (yarıçap, malzeme)
        nv_=vnor(v,f); a,b=seyrek(v,f,n); g=(a,b,kenaroz(a,b)); g=kalin(g,kal) if kal else g; s.M.ekle(ad,g,mat,W(g[0]) if callable(W) else (s.bw(g[0],W) if isinstance(W,tuple) else W),aci=aci,hi=(v,nv_),yog=yog,**mp)
        if biye_: 
            for i,l in enumerate(halkalar(f)):
                if len(l)>24: P=gf(v[l],4,axis=0,mode='wrap'); g=biye(P+nv_[l]*.001,biye_[0],int(np.clip(len(l)/3.6,24,72)),5,True,yum=1); s.M.ekle(f'{ad}biye{i}',g,biye_[1],W(g[0]) if callable(W) else (s.bw(g[0],W) if isinstance(W,tuple) else W),aci=180,yog=.8,**zem,**(biye_[2] if len(biye_)>2 else {}))
    def kabuk_ag(s,m,pay,yum=6,kat=2): # bedenden kalın kabuk
        v,f,_=kes(s.V+s.N*pay,s.F,m); 
        for _ in range(kat): v,f=bol(v,f)
        return yumusat(v,f,yum),f
    def etk(s,ad,mat='dokuma',kv=4,ku=3,W=None,A2=False,yon=None,diz=1.,**mp): # etek paneli; A2: orta çizgiden enine ölçü (işleme için)
        nv,nu,L=s.GR[ad]; X=s.H[ad].reshape(nv,nu,3); G,sv,su=ince_izgara(s.H[ad],nv,nu,kv,ku); g=izgara(G); w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[nv*2//3],axis=0),axis=1))]; ku_=np.interp(su,np.linspace(0,1,nu),w); d1=np.minimum(ku_,w[-1]-ku_)[None]+0*sv[:,None]; l=np.interp(su,np.linspace(0,1,nu),L); d2=(1-sv)[:,None]*l[None]; A=np.stack([np.minimum(d1,d2).ravel(),np.where(d1<d2,sv[:,None]*l[None],ku_[None]+.7).ravel()],1)
        if A2: A=np.stack([np.tile(ku_-w[-1]/2,len(sv)),(sv[:,None]*l[None]).ravel()],1); mp={**dict(yari=w[-1]/2,boy=float(L.max())),**mp}
        P=g[0]; return s.M.ekle(ad,(P,g[1],A),mat,W(P) if W else s.etekw(P,yon,diz),aci=180,hi=s.hin(ad),**{**dict(aomin=.42),**mp})
    def etekw(s,P,yon=None,diz=1.,ark=None): # etek ağırlığı: ön bacakla gider, arkası kalçada kalır
        ark=getattr(s,'ark',.72) if ark is None else ark; k=ss(P[:,1],1.02,.84); q=ss(P[:,0],-.09,.09) if yon is None else np.full(len(P),float(yon)); kt=np.minimum(k*.88*diz*getattr(s,'diz',1.),1.)*(1-ark*ss(-P[:,2],-.03,.10)); bl=getattr(s,'bal',0.)*ss(P[:,1],.56,.30)*ss(-P[:,2],-.05,.05); W=[('Hips',1-kt),('Thigh.L',kt*q*(1-bl)),('Thigh.R',kt*(1-q)*(1-bl))]; return W+[('Shin.L',kt*q*bl),('Shin.R',kt*(1-q)*bl)] if bl.max()>.01 else W # bal: arka etek ucu baldırla da gider
    def kusak(s,isin_,y0=1.012,h=.110,mat='dokuma',kat=4.2,kal=.0085,sis=.010,yog=1.,eg=.006,ad='kusak',ky=(3,4),**mp): # sarılı kumaş kuşak
        nv_,nu_=34,200; th=np.linspace(0,TAU,nu_); vv=np.linspace(0,1,nv_); yk=y0+h*vv[:,None]+eg*sin(th+.5)[None]; rb=np.stack([isin_.r(th,yk[i]) for i in np.linspace(0,nv_-1,6).astype(int)]); rb=np.stack([np.interp(vv,np.linspace(0,1,6),rb[:,i]) for i in range(nu_)],1); rb=np.maximum(rb,gf(rb,5,axis=1,mode='wrap')); rb=gf(gf(rb,4,axis=1,mode='wrap'),3,axis=0,mode='nearest'); q=vv[:,None]*kat+.40*sin(th+1.)[None]+.14*sin(th*3+vv[:,None]*2)+.06*sin(th*7+1.); kv2=np.abs(np.mod(q,1)-.5)*2; r=rb+.004+kal*kv2**.7+sis*sin(vv*pi)[:,None]**.5-.016*np.exp(-(1-vv[:,None])/.06)-.012*np.exp(-vv[:,None]/.05); X=np.stack([r*sin(th),yk,r*cos(th)],-1); G,sv,su=ince_izgara(X,nv_,nu_,*ky); g=izgara(G); ya=ss(g[0][:,1],1.05,1.13)*.5; hv=X.reshape(-1,3); s.M.ekle(ad,(g[0],g[1],np.stack([np.repeat(np.minimum(sv,1-sv),len(su))*h+.003,np.tile(su,len(sv))],1)),mat,[('Hips',1-ya),('Chest',ya)],aci=180,hi=(hv,vnor(hv,dortlu(nv_,nu_))),yog=yog,**mp); return hv,ucgen(dortlu(nv_,nu_))
    def kemer(s,isin_,y=1.064,en=.052,kal=.0055,pay=.004,ad='kemer',W='Hips',n=56,eg=lambda t:0*t,mat='kosele',yog=1.25,**mp): Q,T,N,B,g=sar(isin_,[(t,y+float(eg(t))) for t in np.linspace(-pi,pi,17)],en,kal,pay,n); s.M.ekle(ad,g,mat,W,aci=50,yog=yog,**{**dict(dikis=.0055),**mp}); return Q,T,N,B
    def kayis(s,ad,isin_,yol,en=.030,kal=.0042,pay=.0075,n=58,W=None,yum=5.,mat='kosele',yog=1.25,**mp): # çapraz kayış
        Q,T,N,B,g=sar(isin_,yol,en,kal,pay,n,yum=yum); w=ss(g[0][:,1],1.06,1.18); s.M.ekle(ad,g,mat,W or [('Chest',.35+.65*w),('Hips',.65-.65*w)],aci=50,yog=yog,**{**dict(dikis=.0045),**mp}); return Q,T,N,B,g
    def levhalar(s,ad,L,mat,W,ikiz=False,yog=1.4,aci=60,biye_=None,**mp): # L: (f(u,v), nu, nv, kalınlık) kabartma levha(lar)
        for i,(fn,nu,nv,k) in enumerate(L):
            g=levha(fn,nu,nv); g=(g[0],g[1],kenaroz(g[0],g[1])); w=W(i) if callable(W) else W; s.M.ekle(f'{ad}{i}',kalin(g,k),mat,w,ikiz=ikiz,aci=aci,yog=yog,**mp)
            if biye_: hh=halkalar(g[1])[0]; q=biye(g[0][hh],biye_[0],biye_[2],5,True,yum=1); s.M.ekle(f'{ad}{i}b',q,biye_[1],w,ikiz=ikiz,aci=180,yog=.8,**zem)
    def disk(s,ad,o,n_,r,mat,W,cer='altin',yog=2.6,kub=.24,ust=(0,1,0),ikiz=False,**mp): # tamgalı yuvarlak levha: çember + kubbe (a,b -1..1)
        R=yatik(o,n_,ust); s.M.ekle(ad+'c',tasi(torna([(r*1.04,-r*.16),(r*1.16,r*.06),(r*1.06,r*.26),(r*.93,r*.22),(r*.90,r*.12)],30),R@don(90),o),cer,W,aci=50,yog=1.5,ikiz=ikiz,**zem); g=torna([(r*.92,r*.12),(r*.62,r*(.12+kub*.62)),(r*.30,r*(.12+kub*.92)),(.0001,r*(.12+kub))],30); s.M.ekle(ad,(*tasi((g[0],g[1]),R@don(90),o),np.stack([g[0][:,0]/(r*.92),g[0][:,2]/(r*.92)],1)),mat,W,aci=80,yog=yog,ikiz=ikiz,**zem,**mp); return R
    # ---------------------------------------------------------------- kol ve bacak
    def _ot(s): # önkolun gerçek yarıçap tablosu (t boyu, an açı)
        if not hasattr(s,'_otab'):
            T=agac(s.V,ucg(s.F)); ts=np.linspace(.08,1.,20); an=np.linspace(0,TAU,37); R=np.zeros((20,37))
            for i,t in enumerate(ts):
                c=s.EL+s.db*t*s.Lf
                for k,a in enumerate(an): d=(-s.av)*cos(a)+s.Rk[:,0]*sin(a); h=T.ray_cast(Vector(c+d*.11),Vector(-d),.11); R[i,k]=.11-h[3] if h[0] is not None else .045
            R[:,-1]=R[:,0]; R[:,:-1]=gF(R[:,:-1],(1.2,1.5),mode=('nearest','wrap')); R[:,-1]=R[:,0]; s._otab=(ts,an,R)
        return s._otab
    def fr(s,t,k=1.,an=None,yv=.45): # yv: yuvarlaklık payı
        ts,aa,R=s._ot(); M_=R.max(1); 
        if an is None: return np.interp(t,ts,M_)*k
        from scipy.interpolate import RegularGridInterpolator as RG; t,an=np.broadcast_arrays(np.asarray(t,float),np.asarray(an,float)); r=RG((ts,aa),R)(np.stack([np.clip(t,.08,1.),np.mod(an,TAU)],-1)); return (r*(1-yv)+np.interp(t,ts,M_)*yv)*k
    def ony(s,t,an,r): return s.EL+s.db*(np.asarray(t)*s.Lf)[...,None]+(-s.av)*(cos(an)*r)[...,None]+s.Rk[:,0]*(sin(an)*r)[...,None] # önkol yüzeyi: t boyu, an açı (0 el sırtı)
    def kolluk(s,mat,t0=.21,t1=.91,pay=.003,k=1.,ad='kolluk',ag=.004,ikiz=True,yog=1.4,biye_=None,nu=26,nv=10,**mp):
        def f(u,v): t=t0+(t1-t0)*v; an=(u-.5)*TAU; r=s.fr(t,k,an)+pay+.003*np.exp(-(v/.06)**2)+ag*np.clip((v-.80)/.2,0,1)**1.5; q=s.ony(t,an,r); return q[...,0],q[...,1],q[...,2]
        g=levha(f,nu,nv); a=np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*(t1-t0)*s.Lf,g[2][:,0]*.36],1); s.M.ekle(ad,(g[0],g[1],a),mat,'Forearm.L',ikiz=ikiz,aci=180,yog=yog,**mp)
        if biye_: 
            for q_,t_ in (('a',.0),('b',1.)): P=np.stack(f(np.linspace(0,1,33)[:-1],np.full(32,t_)),1); s.M.ekle(ad+'b'+q_,biye(P,biye_[0],26,6,True,yum=0),biye_[1],'Forearm.L',ikiz=ikiz,aci=180,yog=.8,**zem)
        return f
    def kolbant(s,ad,t0s,en=.017,pay=.0072,mat='kosele',toka_='pirinc',k=1.,ikiz=True,**mp):
        L=[];Lt=[]
        for t0 in t0s: a_=np.linspace(-pi,pi,17); r=s.fr(t0,k,a_)+pay; q=s.ony(np.full((1,17),t0),a_[None],r[None])[0]; n_=nrm(q-(s.EL+s.db*t0*s.Lf)); T=nrm(np.gradient(q,axis=0)); T[0]=T[-1]=nrm(q[1]-q[-2]); L.append(serit(q,n_,np.cross(n_,T),en,.0032)); z=4; Lt.append(toka(q[z]+n_[z]*.003,T[z],n_[z],np.cross(n_[z],T[z]),en*.52,en*.68,.0022))
        s.M.ekle(ad,birlestir(L),mat,'Forearm.L',ikiz=ikiz,aci=50,yog=1.1,**mp); toka_ and s.M.ekle(ad+'t',birlestir(Lt),toka_,'Forearm.L',ikiz=ikiz,**zem)
    def sarim(s,ad,ust,alt,merkez,R,r,n,kal=.0030,en=.020,mat='kosele',W=None,ikiz=True,cap=False,yog=1.,**mp): # bir uzva sarılı şerit: ust/alt boy parametresi (0..1), merkez(t)->nokta, R sütunları (x,z,eksen), r(t,an)
        a=np.linspace(0,TAU*n,int(n*13)+1); L=[]
        for y in ((1,-1) if cap else (1,)): t=ust+(alt-ust)*(a/a[-1]); an=a*y; rr=r(t,an)+kal*.4+(.0012*sin(a*n+1)); c=np.stack([merkez(q) for q in t]); q=c+R[:,0]*(sin(an)*rr)[:,None]+R[:,1]*(cos(an)*rr)[:,None]; nn=nrm(q-c); T=nrm(np.gradient(q,axis=0)); L.append(serit(q,nn,np.cross(nn,T),en,kal))
        g=birlestir(L); s.M.ekle(ad,g,mat,W(g[0]) if callable(W) else W,ikiz=ikiz,aci=60,yog=yog,**mp)
    def bilek(s,P): b=getattr(s,'bil',(.085,.150)); return 1-ss(P[:,1],*b) # ayak bileği: çizme konçu ile ayağı aynı payla bükülür (araları açılmaz)
    def belbagla(s,ad,y0=1.06,y1=1.16): # yeleğin alt kenarı kuşağın içinde kalır: kalçaya bağlanır
        for p in s.M.PR:
            if p['ad'].startswith(ad): h=1-ss(p['V'][:,1],y0,y1); W={}; [W.__setitem__(k,W.get(k,0)+w*(1-h)) for k,w in p['W']]; W['Hips']=W.get('Hips',0)+h; p['W']=list(W.items())
    def konc(s,mat='kosele',yog=.95,**mp): 
        G,sv,su=ince_izgara(halkala(s.H['konc'].reshape(*s.KON,3)).reshape(-1,3),s.KON[0],s.KON[1]+1,3,3); g=izgara(G); w=s.bilek(g[0]); s.M.ekle('konc',(g[0],g[1],np.stack([np.repeat(1-sv,len(su))*.38+.02,np.tile(su,len(sv))*.4],1)),mat,[('Shin.L',1-w),('Foot.L',w)],aci=180,ikiz=True,hi=s.hin('konc'),yog=yog,**{**dict(kenar=0,toz=(.02,.42),tozg=.6),**mp})
    def koncyuz(s): return Isin([(s.H['konc'],ucgen(s.IS['konc'][1]))])
    def bacakbant(s,ad,yler,en=.020,kal=.0036,pay=.0025,mat='kosele',toka_='pirinc',ta=1.15,uz=None,**mp): # çizme kayışları
        KZ=uz or s.koncyuz(); L=[];Lt=[]
        for y_,eg_ in yler: c=s.bmer(y_); a_=np.linspace(0,TAU,23); yq=y_+eg_*sin(a_); r=np.maximum.reduce([KZ.r(a_,yq+dy,c[2],c[0],.07) for dy in (-.008,0,.008)]); r[-1]=r[0]; r=gf(r[:-1],1.,mode='wrap'); r=np.r_[r,r[0]]+pay; q=np.stack([c[0]+sin(a_)*r,yq,c[2]+cos(a_)*r],1); n=nrm((q-c)*[1,0,1]); T=nrm(np.gradient(q,axis=0)); T[0]=T[-1]=nrm(q[1]-q[-2]); L.append(serit(q,n,np.cross(n,T),en,kal)); z=int(np.argmin(np.abs(a_-ta))); Lt.append(toka(q[z]+n[z]*kal,T[z],n[z],np.cross(n[z],T[z]),en*.5,en*.68,.0025))
        s.M.ekle(ad,birlestir(L),mat,'Shin.L',ikiz=True,aci=50,yog=1.1,**{**dict(dikis=.004,toz=(.02,.42)),**mp}); toka_ and s.M.ekle(ad+'t',birlestir(Lt),toka_,'Shin.L',ikiz=True,yog=1.2,**zem)
    def ayak(s,mat='kosele',n=850,burun=0.,taban='#2a1a12',yog=1.,**mp): # burun: ucu yukarı kıvrık (m)
        fp=s.fp; Hy=Heykel(.02); Hy.el(fp(0,.062,-.020),(.043,.060,.050),'Foot.L').ko(fp(0,.088,.005),fp(.002,.046,.115),.046,.036,'Foot.L',1.08,1.).ko(fp(.002,.040,.100),fp(-.004,.036+burun*.3,.174),.041,.028,'Foot.L',1.18,.92,k=.02).ko(fp(0,.12,-.004),fp(0,.075,-.002),.046,.046,'Foot.L')
        if burun: Hy.ko(fp(-.004,.036+burun*.3,.170),fp(-.006,.040+burun,.215),.022,.008,'Foot.L',k=.02)
        Hy.ku(fp(0,-.03,.05),(.09,.0335,.2),'Foot.L',(0,10,0),r=.002,k=.004,op=-1); p=s.M.heykel('ayak',Hy,n,mat,ikiz=True,hh=.006,yog=yog,**{**dict(kenar=0,ham=1,aomin=.42,toz=(.0,.16),tozg=.55),**mp}); w=s.bilek(p['V']); p['W']=[('Foot.L',w),('Shin.L',1-w)]; tb=[]
        for t in np.linspace(0,1,41)[:-1]: a_=t*TAU; z=.070+.127*cos(a_); x=(.0485+.0085*np.clip((z-.02)/.12,0,1)-.010*np.exp(-((z-.045)/.030)**2))*sin(a_); tb.append(fp(x,0,z+.002))
        tb=np.array(tb+[tb[0]]); u_=np.stack([tb*[1,0,1]+v3(0,y,0)+(tb-tb[:-1].mean(0))*k_ for y,k_ in ((.004,-.99),(.001,.0),(.006,.035),(.018,.045),(.021,.0))]); s.M.ekle('taban',izgara(u_,np.stack(np.broadcast_arrays(np.full((5,1),.02),np.linspace(0,.6,41)[None]),-1)),'kosele','Foot.L',ikiz=True,aci=45,kenar=0,renk=taban,renk2='#0d0806',toz=(0,.1),tozg=.6)
    def ayakbant(s,yer=((.045,.0),(.100,.0)),en=.018,burun=None,mat='kosele',toka_='pirinc',**mp): # ayak üstü kayışları ve burun kaplaması
        T=agac(s.M.PR[[p['ad'] for p in s.M.PR].index('ayak')]['V'],s.M.PR[[p['ad'] for p in s.M.PR].index('ayak')]['F']); L=[]; Lt=[]
        for z0,eg in yer:
            a=np.linspace(-1.95,1.95,21); c=s.fp(0,.035,z0); P=[];
            for q in a: d=s.fs*sin(q)+v3(0,1,0)*cos(q)+s.fd*eg*cos(q); d=nrm(d); h=T.ray_cast(Vector(c+d*.16),Vector(-d),.16); P.append(c+d*((.16-h[3] if h[0] is not None else .05)+.002))
            P=gf(np.array(P),1.,axis=0,mode='nearest'); P[:,1]=np.maximum(P[:,1],.012); Tq=nrm(np.gradient(P,axis=0)); n=nrm(P-c); n=nrm(n-Tq*(n*Tq).sum(1,keepdims=True)); L.append(serit(P,n,np.cross(n,Tq),en,.0034)); k=15; Lt.append(toka(P[k]+n[k]*.0034,Tq[k],n[k],np.cross(n[k],Tq[k]),en*.5,en*.68,.0022))
        s.M.ekle('ayakbant',birlestir(L),mat,'Foot.L',ikiz=True,aci=50,yog=1.1,**{**dict(dikis=.0035,toz=(.0,.16)),**mp}); toka_ and s.M.ekle('ayakbantt',birlestir(Lt),toka_,'Foot.L',ikiz=True,**zem)
        if burun:
            def f(u,v): z=.118+.089*v; an=(u-.5)*pi*1.02; t_=np.clip((z-.135)/.0725,0,1); bz=np.sqrt(np.clip(1-t_**2.6,0,1)); w=.0610*np.maximum(bz,.03); h=.014+(np.interp(z,[.10,.14,.20],[.089,.078,.068])-.014)*np.maximum(bz,.02); q=s.fp(0,0,0)+s.fd*(z+.006*cos(an))[...,None]+s.fs*(sin(an)*w)[...,None]; return q[...,0],.014+(h-.014+.006)*(1-v**10)*np.clip(cos(an),0,1)**.62,q[...,2]
            s.levhalar('burun',[(f,12,7,.003)],burun[0],'Foot.L',ikiz=True,yog=1.2,**burun[1])
    def baldirlik(s,mat='levhazirh',genis=1.62,ust=.462,alt=.137,pay=.007,ad='baldirlik',biye_=('altin',),yog=1.4,**mp):
        def f(u,v): y=ust-(ust-alt)*v+.045*np.exp(-((u-.5)/.16)**2)*(1-v)**2-.030*np.exp(-((u-.5)/.20)**2)*v**3; an=(u-.5)*2*(genis-.35*v); c=np.stack([np.interp(y,[s.AN[1],s.KE[1]],[s.AN[q],s.KE[q]]) for q in range(3)],-1); r=np.interp(y,[.13,.20,.32,.42,.50],[.0600,.0600,.0745,.0760,.0740])+pay+.010*np.exp(-((u-.5)/.055)**2); return c[...,0]+sin(an)*r,y,c[...,2]+cos(an)*r+.004
        s.levhalar(ad,[(f,20,12,.004)],mat,'Shin.L',ikiz=True,aci=70,yog=yog,biye_=(.0036,biye_[0],54) if biye_ else None,**mp)
    def dizlik(s,mat='levhazirh',uc='altin',k=1.,yog=1.4,**mp):
        kd=s.KE+v3(0,.010,.012); W=[('Thigh.L',.5),('Shin.L',.5)]; g=torna([(.070*k,-.012),(.073*k,.006),(.066*k,.030),(.048*k,.051),(.022*k,.063),(.0001,.066)],20,1.12); A=np.stack([g[2][:,1]*.095,g[2][:,0]*.42],1); s.M.ekle('dizlik',(*tasi((g[0],g[1]),don(90),kd),A),mat,W,ikiz=True,aci=60,yog=yog,**mp); uc and s.M.ekle('dizuc',tasi(torna([(.019,.055),(.021,.063),(.013,.071),(.0001,.077)],12),don(90),kd),uc,W,ikiz=True,aci=50,**zem)
    def omuzyap(s,i,g_=1.,t0=.06,ad=.150,bo=.235,r0=.071,ac=1.20,uc=.045,yu=.045,kub=0.): # omuz yaprağı i (0 üstte): f(u,v)
        a,b=s.SH+v3(-.005,yu,0),s.EL; d=nrm(b-a); R=yoneR(d,(0,0,1)); Lh=np.linalg.norm(b-a)
        def f(u,v): t=t0+ad*i+bo*v; an=(u-.5)*pi*ac; r=r0*g_+.012*(i==0)+.010*v+.006*sin(v*pi)-.004*i; r=r*np.sqrt(np.clip(1-((1-v)*kub)**2.4,.05,1)) if kub and i==0 else r; q=a+d*((t+uc*np.exp(-((u-.5)/.20)**2)*v)*Lh)[...,None]+R[:,1]*(sin(an)*r)[...,None]+R[:,0]*(cos(an)*r*1.02)[...,None]; return q[...,0],q[...,1],q[...,2]
        return f
    def omuz(s,adet,mat,yan=1,ikiz=False,biye_=('pirinc',.0032),yog=1.15,kal=.0045,nu=18,nv=7,mats=None,ad='omuz',**k): # üst üste omuz yaprakları
        mp={q:k.pop(q) for q in list(k) if q not in ('g_','t0','ad_','bo','r0','ac','uc','yu','kub')}; k['ad']=k.pop('ad_',.150); 
        for i in range(adet-1,-1,-1):
            f=s.omuzyap(i,**k); g=levha(f,nu,nv); g=(g[0],g[1],kenaroz(g[0],g[1])); W_=[('Chest',max(.42-.13*i,.05)),('UpperArm.L',min(.58+.13*i,.95))]; g=kalin(g,kal); W_=W_ if yan>0 else [(esR(q),w) for q,w in W_]; s.M.ekle(f'{ad}{i}',g if yan>0 else ayna(g),mat,W_,aci=55,yog=yog,ikiz=ikiz,golgesiz=int(i>0),**{**mp,**(mats[i%len(mats)] if mats else {})})
            if biye_: t=np.linspace(0,1,40); P=np.stack(f(t,np.ones(40)),1); Pa=np.stack(f(np.zeros(8),np.linspace(.15,1,8)),1); Pb=np.stack(f(np.ones(8),np.linspace(1,.15,8)),1); g=biye(np.concatenate([Pa[:-1],P,Pb[1:]]),biye_[1],34,6,False,yum=1); s.M.ekle(f'{ad}{i}b',g if yan>0 else ayna(g),biye_[0],W_,ikiz=ikiz,aci=180,yog=.9,golgesiz=int(i>0),**zem)
    def kese(s,ad,isin_,yerler,mat,kapak,dugme='pirinc',W=None): # yerler: (açı, y, w, h)
        L=[];LK=[];LT=[]
        for tq,y0,w_,h_ in yerler: rq=isin_.r(np.full(5,tq),y0-np.linspace(0,.09,5)).max(); n_=v3(sin(tq),0,cos(tq)); o=v3(sin(tq)*rq,y0,cos(tq)*rq)-n_*.004; R=yatik(o,n_); y_=v3(0,1,0); L.append(pahli((w_,h_,.017),.010,o+n_*.018-y_*(h_-.006),R)); fl=lambda u,v:(((u-.5)*2*(w_+.003)*(1-.10*v**3)),.012-(h_*1.02)*v-.010*sin(u*pi)*v**3,.030+.0085*np.sin(np.clip(v*2.2,0,1)*pi/2)-.012*np.exp(-v*9)); LK.append(tasi(kalin(levha(fl,8,6),.003),R,o)); LT.append(tasi(kure((0,-h_*.86,.0405),(.0062,.0062,.004),8,5),R,o))
        W=W or [('Hips',.75),('Thigh.L' if yerler[0][0]>0 else 'Thigh.R',.25)]; g=birlestir(L); s.M.ekle(ad,(g[0],g[1],np.c_[g[2][:,:1]*0+.03,g[2][:,1:]]),'kosele',W,aci=60,yog=1.,**mat); g=birlestir(LK); A=np.c_[np.minimum(np.minimum(g[2][:,0],1-g[2][:,0])*.075,(1-g[2][:,1])*.05+.002),g[2][:,1]*.09]; s.M.ekle(ad+'k',(g[0],g[1],A),'kosele',W,aci=60,dikis=.0055,yog=1.3,**kapak); s.M.ekle(ad+'d',birlestir(LT),dugme,W,yog=1.2,**zem)
    def pelerin(s,mat='pelerin',n=3000,ad='pelerin',yirtik=True,kesik=((-.36,.30,.030),(-.20,.17,.020),(.05,.22,.024),(.24,.36,.034),(.41,.16,.018)),kem=('Cape','CapeMid','CapeHem'),kb0=(.0,.16,.26,.50,.55,.85),dis=.050,yog=1.15,pay=None,**mp):
        E=s.PE; nv,nu=E['nv'],E['nu']; X=s.H[ad] if pay is None else pay(s.H[ad]); f=s.IS[ad][1]; uu,vv=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); w=E['gen'][0]+(E['gen'][1]-E['gen'][0])*vv; Ar=np.stack([uu*w,vv*E['boy']],-1).reshape(-1,2); x,y=Ar.T; n1=lambda x:.030*sin(x*21+.4)+.022*sin(x*47+1.)+.014*sin(x*103+2.)+.010*np.abs(sin(x*160)); B=E['boy']; q=B-dis-n1(x)-y if yirtik else B-.004-y
        for x0,h,wd in (kesik if yirtik else ()): k=(y-(B-h))/h; q=np.minimum(q,np.where(k>0,(np.abs(x-x0-.012*sin(y*30))-wd*np.maximum(k,0)**1.4),np.hypot(x-x0,y-(B-h))))
        P,f_,Np,A2=dilimle(X,f,q,vnor(X,f),np.c_[Ar,0*x]); a,b=seyrek(P,f_,n); dd,ii=cKDTree(P).query(a,k=3); wq=1/np.maximum(dd,1e-6); wq/=wq.sum(1,keepdims=True); Aa=(A2[ii]*wq[...,None]).sum(1)[:,:2]; kb=np.clip(Aa[:,1]/B,0,1); b0=kb0; wC=1-ss(kb,b0[0],b0[1]); w1=ss(kb,b0[0],b0[1])*(1-ss(kb,b0[2],b0[3])); w3=ss(kb,b0[4],b0[5]); w2=np.clip(1-wC-w1-w3,0,1); s.M.ekle(ad,(a,b,Aa),mat,[('Chest',wC),(kem[0],w1),(kem[1],w2),(kem[2],w3)],aci=180,hi=(P,nrm(Np)),yog=yog,kes=False,boy=B,gen=E['gen'],**mp)
    def pelkemik(s,y=(1.47,1.08,.62,.16),z=(-.15,-.20,-.27,-.34)): M=s.M; M.kemik('Cape','Chest',(0,y[0],z[0]),(0,y[1],z[1])); M.kemik('CapeMid','Cape',(0,y[1],z[1]),(0,y[2],z[2])); M.kemik('CapeHem','CapeMid',(0,y[2],z[2]),(0,y[3],z[3]))
    # ---------------------------------------------------------------- silah
    def silah(s,ad,g,mat,el='R',grup=1,**mp): E=s.E; g=tasi(g,E['RD'],E['o']); s.M.ekle(ad,ayna(g) if el=='R' else g,mat,'Hand.'+el,grup=grup,**{**zem,**mp}) # yerel eksen: x yan, y el sırtına, z namlu
    def bitir(s,sap=22.): s.belbagla('yelek'); bilek(s.ad,s.E,sap,goz=s.EY); s.M.kaydet()
