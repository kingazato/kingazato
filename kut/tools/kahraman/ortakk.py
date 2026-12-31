"""Kahraman modellerinin ortak araçları: beden + kumaş hesabı + sert parçalar (../onder/arac.py)."""
import os, sys, hashlib, numpy as np
from insan import insan, SUIKAST, YIGIT, KEM, Rd
from arac import *
from kumas import ucg, vnor, bol, yumusat, kes, kenar, aktar, disari, seyrek
import subprocess, pickle, time
def hesapla(isler,par=3):
    """isler: {ad:(V,F,pin,carp,ayar)} -> {ad:V'}; her iş ayrı süreçte (kumas.py), sonuç girdinin özetiyle saklanır"""
    O={}; L=[]; D=os.environ['CIKTI']+'/sim'; os.makedirs(D,exist_ok=True)
    for ad,(V,F,pin,carp,kw) in isler.items():
        h=hashlib.sha1(); [h.update(np.round(np.ascontiguousarray(x),5).tobytes()) for x in (V,F,pin)]; [h.update(np.round(a,5).tobytes()) for a,_ in carp]; h.update(repr(sorted(kw.items())).encode()); y=f"{D}/{ad}_{h.hexdigest()[:12]}"; O[ad]=y+'.npy'
        if not os.path.exists(y+'.npy'): pickle.dump((np.asarray(V,float),np.asarray(F),np.asarray(pin,float),carp,dict(kw,ad=ad)),open(y+'.pkl','wb')); L.append((len(V)*kw.get('kare',45),y))
    L.sort(key=lambda a:-a[0]); C=[]
    while L or C:
        while L and len(C)<par: y=L.pop(0)[1]; C.append((subprocess.Popen([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'kumas.py'),y]),y))
        time.sleep(.2); C=[c for c in C if c[0].poll() is None]
    return {k:np.load(y) for k,y in O.items()}
def dilimle(V,F,s,*X): # s>0 kalır; kesik kenar tam s=0 çizgisinde
    F=ucg(F); s=np.where(np.abs(s)<1e-7,1e-7,s); g=s[F]>0; n=g.sum(1); X=[np.asarray(x,float) for x in X]; T=[F[n==3]]; E=[]; 
    kn=lambda i,j:E.append(np.stack([i,j],1)) or len(E)-1; par=[]
    for r in range(3):
        a,b,c=F[:,r],F[:,(r+1)%3],F[:,(r+2)%3]; m=(n==1)&g[:,r]; par.append(('1',a[m],b[m],c[m])); m=(n==2)&~g[:,r]; par.append(('2',a[m],b[m],c[m]))
    ek=[]; 
    for t,a,b,c in par: ek+=[np.stack([a,b],1),np.stack([a,c],1)]
    ek=np.concatenate(ek) if ek else np.zeros((0,2),int); ks=np.sort(ek,1); U,ix=np.unique(ks,axis=0,return_inverse=True); ix=ix.ravel()+len(V); q=s[U[:,0]]/(s[U[:,0]]-s[U[:,1]]); ara=lambda A:A[U[:,0]]+(A[U[:,1]]-A[U[:,0]])*(q if A.ndim==1 else q[:,None]); p=0
    for t,a,b,c in par:
        m=len(a); i1,i2=ix[p:p+m],ix[p+m:p+2*m]; p+=2*m
        if t=='1': T.append(np.stack([a,i1,i2],1))
        else: T+= [np.stack([i1,b,c],1),np.stack([i1,c,i2],1)]
    F2=np.concatenate(T); V2=np.concatenate([V,ara(V)]); X2=[np.concatenate([x,ara(x)]) for x in X]; i=np.unique(F2); r=np.full(len(V2),-1); r[i]=np.arange(len(i)); return (V2[i],r[F2],*[x[i] for x in X2])
def halkalar(F): # açık kenar halkaları, sıralı köşe dizileri
    F=ucg(F); E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); s={(a,b) for a,b in E.tolist()}; nx={a:b for a,b in s if (b,a) not in s}; O=[]
    while nx:
        a,b=nx.popitem(); L=[a]
        while b!=L[0]: 
            L.append(b); b=nx.pop(b,None)
            if b is None: break
        O.append(np.array(L))
    return sorted(O,key=len,reverse=True)
def esit(P,n,kapali=True): # eşit aralıklı yeniden örnekleme
    Q=np.concatenate([P,P[:1]]) if kapali else P; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; u=np.linspace(0,L[-1],n+1 if kapali else n); return np.stack([np.interp(u,L,Q[:,i]) for i in range(3)],1)
def biye(P,r,n,seg=6,kapali=True,yum=2): # kenar biyesi (tüp)
    Q=esit(P,n,kapali)
    if yum: from scipy.ndimage import gaussian_filter1d as g; Q[:-1 if kapali else None]=g(Q[:-1] if kapali else Q,yum,axis=0,mode='wrap' if kapali else 'nearest'); 
    if kapali: Q[-1]=Q[0]
    T=nrm(np.roll(Q[:-1],-1,0)-np.roll(Q[:-1],1,0)) if kapali else nrm(np.gradient(Q,axis=0)); T=np.concatenate([T,T[:1]]) if kapali else T; return tup(Q,r,seg,None,kapak=not kapali,T=T,b0=nrm(np.cross(T[0],(0.3,1,.2))))
def kenaroz(V,F,ornek=None): # A=(kenara uzaklık m, kenar boyunca m)
    L=halkalar(F) if ornek is None else ornek; P=[];S=[]
    for l in L: q=V[l] if ornek is None else l; P.append(q); S.append(np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))])
    P,S=np.concatenate(P),np.concatenate(S); d,i=cKDTree(P).query(V); return np.stack([d,S[i]],1)
def dortlu(nv,nu): I=np.arange(nv*nu).reshape(nv,nu); return np.stack([I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()],1)
def ince_izgara(X,nv,nu,kv,ku): # hesaplanmış ızgaradan kaba ağ: (V,F,satır,sütun oranı)
    X=X.reshape(nv,nu,3); a=np.unique(np.r_[np.arange(0,nv,kv),nv-1]); b=np.unique(np.r_[np.arange(0,nu,ku),nu-1]); return X[np.ix_(a,b)],a/(nv-1),b/(nu-1)
class Isin: # eksenden dışa yüzey: beden/giysi çevresine kemer, kayış, kuşak sarmak için
    def __init__(s,parca): L=[];M=[];n=0; [ (L.append(v),M.append(ucg(f)+sum(len(x) for x in L[:-1]))) for v,f in parca]; s.T=agac(np.concatenate(L),np.concatenate(M))
    def r(s,th,y,z0=0.,x0=0.,son=.15,uz=.30): # en dış yüzey: dışarıdan eksene
        th,y=np.broadcast_arrays(np.asarray(th,float),np.asarray(y,float)); o=np.empty(th.size)
        for i,(t,h) in enumerate(zip(th.ravel(),y.ravel())): d=Vector((sin(t),0,cos(t))); k=s.T.ray_cast(Vector((x0,h,z0))+d*uz,-d,uz); o[i]=uz-k[3] if k[0] is not None else son
        return o.reshape(th.shape)
def sar(I,yol,en,kal,pay,n=48,z0=0.,ic=False,yum=2.): # yol: (açı,y) noktaları; yüzeye oturan kayış
    from scipy.ndimage import gaussian_filter1d as g
    P=np.array(yol,float); t=np.linspace(0,1,len(P)); from scipy.interpolate import PchipInterpolator as C; u=np.linspace(0,1,n+1); th,y=C(t,P[:,0])(u),C(t,P[:,1])(u); r=g(I.r(th,y,z0),yum,mode='nearest')+pay; Q=np.stack([sin(th)*r,y,z0+cos(th)*r],1)
    T=nrm(np.gradient(Q,axis=0)); e=.012; yu=g(I.r(th,y+e,z0)-I.r(th,y-e,z0),yum,mode='nearest')/(2*e); N=np.stack([sin(th),-yu,cos(th)],1); N=nrm(N-T*(N*T).sum(1,keepdims=True)); B=np.cross(N,T); return Q,T,N,B,serit(Q,N,B,en,kal)
def serit(Q,N,B,en,kal,kub=.18): # kayış kesiti: üst yüz bombeli, dört yüzü kapalı. A=(kenara uzaklık, boy)
    m=len(Q); en=np.broadcast_to(en,(m,)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; pr=[(-1,-.0),(-1,.7),(-.8,1),(0,1+kub),(.8,1),(1,.7),(1,0),(-1,0)]; X=np.stack([Q+B*(en/2*a)[:,None]+N*(kal*b) for a,b in pr],1); A=np.stack([np.stack([en/2*(1-min(1,abs(a))),L],1) for a,b in pr],1); return izgara(X,A)
def toka(o,T,N,B,g,h,r=.004,dil=True): # dikdörtgen toka: g kayış boyunca, h enine
    q=[(-g,-h),(g,-h),(g,h),(-g,h),(-g,-h)]; k=[]
    for a,b in zip(q[:-1],q[1:]): k.append(tup(np.array([o+T*a[0]+B*a[1],o+T*b[0]+B*b[1]])+N*r,[r,r],6,2))
    if dil: k.append(tup(np.array([o-T*g*1.0+N*r*1.2,o+T*g*1.15+N*r*2.0]),[r*.75,r*.55],6,2))
    return birlestir(k)
def percinler(P,N,r,n=8): return percin(np.asarray(P),np.asarray(N),r,n)

def zarf(bv,bf,LMX,r0x,y0x,z0=.018,nv=50,nu=144,pay=.010,kalk=.020,dal=0.,Lt=None): # beden üstünden sarkan halka örtü: yukarıdan aşağı en geniş yarıçap
    from scipy.ndimage import gaussian_filter as gf2
    th=np.linspace(0,TAU,nu,endpoint=False); vv=np.linspace(0,1,nv); an=np.minimum(th,TAU-th); L=np.interp(an,*LMX) if Lt is None else np.interp(th,*Lt); r0,y0=np.interp(an,*r0x),np.interp(an,*y0x); GI=Isin([(bv,bf)]); ys=np.linspace(1.62,.90,145); RR=np.maximum(GI.r(th[None],ys[:,None],z0,0.,.10,.45)+pay,r0[None]); RR=np.maximum.accumulate(np.where(ys[:,None]>y0[None],r0[None],RR),0); RR=np.maximum.accumulate(gf2(RR,(1.5,3.),mode=('nearest','wrap')),0); R,Y=np.zeros((nv,nu)),np.zeros((nv,nu))
    for i in range(nu): k=ys<=y0[i]; rr=np.r_[r0[i],RR[k,i]]; yy=np.r_[y0[i],ys[k]]; s=np.r_[0,np.cumsum(np.hypot(np.diff(rr),np.diff(yy)))]; R[:,i]=np.interp(vv*L[i],s,rr); Y[:,i]=np.interp(vv*L[i],s,yy)
    Y+=kalk*np.clip(vv[:,None]*L[None]/.05,0,1); R+=dal*(sin(th*8+.6)+.6*sin(th*13+2.))[None]*vv[:,None]**.8; X=np.stack([R*sin(th),Y,z0+R*cos(th)],-1); g=np.arange(nv*nu).reshape(nv,nu); g=np.c_[g,g[:,:1]]; return X,np.stack([g[:-1,:-1].ravel(),g[:-1,1:].ravel(),g[1:,1:].ravel(),g[1:,:-1].ravel()],1),L
def ayna(g): return (g[0]*[-1,1,1],g[1][:,::-1],*g[2:]) # sağa çevir
def halkala(X): return np.concatenate([X,X[:,:1]],1)
def disa(V,F): # yüzleri eksenden dışa bakacak biçimde çevir (çarpışma ağları)
    F=np.asarray(F); n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); c=V[F].mean(1); k=(n*c*[1,0,1]).sum(1)<0; F=F.copy(); F[k]=F[k][:,::-1]; return V,F

def tutus(j,r=.0125): # kabza: dört parmağın kıvrımının ortasından geçen doğru. o orta, RD sütunları (yan, sırt, namlu); f önkol, h el yönü
    WR,EL=j('wrist.L'),j('lowerarm01.L'); KN=(j('finger3-1.L')+j('finger4-1.L'))/2; f=nrm(WR-EL); h=nrm(KN-WR); ek=nrm(j('finger2-1.L')-j('finger5-1.L')); av=nrm(np.cross(ek,h)); av=av if av@(j('finger3-3.L')-KN)>0 else -av; C=[]
    for i in (2,3,4,5): # parmağın avuç yanı: eklemlerin iç çemberi
        q=np.array([j(f'finger{i}-1.L'),j(f'finger{i}-2.L'),j(f'finger{i}-3.L'),j(f'finger{i}-3.L_uc')]); n_=nrm(np.cross(q[1]-q[0],q[2]-q[1])); e1=nrm(q[1]-q[0]); e2=nrm(np.cross(n_,e1)); e2=e2 if e2@(q[2]-q[0])>0 else -e2; X=np.stack([(q-q[0])@e1,(q-q[0])@e2],1); A=np.c_[2*X,np.ones(4)]; c=np.linalg.lstsq(A,(X**2).sum(1),rcond=None)[0][:2]; C.append(q[0]+e1*c[0]+e2*c[1])
    C=np.array(C); o=C.mean(0); b=np.linalg.svd(C-o)[2][0]; b=b if b@ek>0 else -b; b=nrm(b-av*(b@av)*.85); ub=nrm(np.cross(b,av)); ub=ub if ub@h>0 else -ub; RD=np.stack([np.cross(ub,b),ub,b],1); return dict(o=o,RD=RD,f=f,h=h,b0=ek,av=av,C=C)

def bilek(ad,E,sap=22.,**ek): # paket.mjs için: düz bilek düzeltmesi. q eli önkol doğrultusuna getirir ve serçe yanına sap° yatırır; b namlu yönü (sol el, dünya)
    import json; f,h=E['f'],E['h']; c=np.cross(h,f); g=np.degrees(np.arctan2(np.linalg.norm(c),h@f)); R=Rd(c,g) if g>.05 else np.eye(3); b=R@E['RD'][:,2]; ax=nrm(np.cross(b,f)); R=Rd(ax,sap)@R
    w=np.sqrt(max(0,1+np.trace(R)))/2; q=[(R[2,1]-R[1,2])/(4*w),(R[0,2]-R[2,0])/(4*w),(R[1,0]-R[0,1])/(4*w),w]; os.makedirs(f"{os.environ['CIKTI']}/{ad}",exist_ok=True); json.dump(dict(f=f.tolist(),q=[float(x) for x in q],b=(R@E['RD'][:,2]).tolist(),o=E['o'].tolist(),RD=E['RD'].T.tolist(),**{k:[float(x) for x in v] for k,v in ek.items()}),open(f"{os.environ['CIKTI']}/{ad}/bilek.json",'w')); print('bilek: namlu-önkol',round(float(np.degrees(np.arccos(np.clip(R@E['RD'][:,2]@f,-1,1)))),1))
def tel(o,d_,n_,boy,gen,sark,m=3,egr=0.): # yassı kürk teli: kök gömülü ve dar, ortası geniş, ucu sivri
    d_=nrm(np.asarray(d_,float)); t=np.linspace(0,1,m+1)[:,None]; P=o+d_*boy*t+v3(0,-1,0)*sark*boy*t**2+n_*egr*t**1.7; T=nrm(np.gradient(P,axis=0)); S=nrm(np.cross(T,n_)+1e-9); w=gen*np.array([.35,1.,.74,0.])[:m+1,None]; V_=np.concatenate([P[:-1]-S[:-1]*w[:-1],P[:-1]+S[:-1]*w[:-1],P[-1:]]); F_=[]
    for i in range(m-1): F_+=[[i,i+m,i+1],[i+m,i+m+1,i+1]]
    F_.append([m-1,2*m-1,2*m]); tt=t[:,0]; return V_,np.array(F_),np.stack([np.r_[np.zeros(m),np.full(m,.18),.09],np.r_[tt[:-1],tt[:-1],1.]],1)
