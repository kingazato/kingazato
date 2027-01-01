"""Gök önderlerinin yontu aracı (V57.1). Hacimler uzaklık alanıyla (SDF) yontulur, zırh ve kumaş ızgarayla örülür.
Ölçü metre, model +Z'ye bakar, sol yan +X. Yalnız ızgara, tüp ve normal işlevleri ../model-uretim/sahmeran/geo.py'den gelir."""
import os, sys, pickle, numpy as np
B_=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(B_,'../model-uretim/sahmeran'))
from geo import *
from numba import njit, prange
import fast_simplification
from skimage.measure import marching_cubes
sin,cos,pi,TAU=np.sin,np.cos,np.pi,np.pi*2
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
v3=lambda *a:np.array(a,float)
def don(x=0,y=0,z=0): # derece, sıra: z·y·x
    x,y,z=np.radians([x,y,z]); return np.array([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]])@np.array([[cos(y),0,sin(y)],[0,1,0],[-sin(y),0,cos(y)]])@np.array([[1,0,0],[0,cos(x),-sin(x)],[0,sin(x),cos(x)]])
def yoneR(d,ust=(0,1,0)): # z ekseni d olan çerçeve (sütunlar)
    z=nrm(np.asarray(d,float)); u=np.asarray(ust,float); u=u if abs(u@z)<.98 else v3(0,0,1.); x=nrm(np.cross(u,z)); return np.stack([x,np.cross(z,x),z],1)
# ---------------------------------------------------------------- uzaklık alanı
@njit(fastmath=True,cache=True)
def _d(x,y,z,q):
    dx,dy,dz=x-q[6],y-q[7],z-q[8]; a=q[9]*dx+q[10]*dy+q[11]*dz; b=q[12]*dx+q[13]*dy+q[14]*dz; c=q[15]*dx+q[16]*dy+q[17]*dz
    if q[0]==0:
        rx,ry,rz=q[18],q[19],q[20]; k0=np.sqrt((a/rx)**2+(b/ry)**2+(c/rz)**2); k1=np.sqrt((a/(rx*rx))**2+(b/(ry*ry))**2+(c/(rz*rz))**2); return k0*(k0-1)/max(k1,1e-6)
    if q[0]==1:
        L=q[18]; t=min(1.,max(0.,c/L)); r=q[19]+(q[20]-q[19])*t; return (np.sqrt((a/q[21])**2+(b/q[22])**2+(c-t*L)**2)-r)*min(1.,q[21],q[22])
    r=q[21]; u,v,w=abs(a)-q[18]+r,abs(b)-q[19]+r,abs(c)-q[20]+r; o=np.sqrt(max(u,0.)**2+max(v,0.)**2+max(w,0.)**2)+min(max(u,max(v,w)),0.); return o-r
@njit(fastmath=True,cache=True)
def _s(x,y,z,q):
    d=_d(x,y,z,q)
    if q[3]>0: d=min(d,_d(-x,y,z,q))
    return d
@njit(fastmath=True,cache=True)
def _birles(d,e,k,op):
    if op>0: h=max(k-abs(d-e),0.)/k; return min(d,e)-h*h*h*k/6.
    h=max(k-abs(d+e),0.)/k; return max(d,-e)+h*h*h*k/6.
@njit(parallel=True,fastmath=True,cache=True)
def _nokta(V,P):
    o=np.empty(len(V))
    for i in prange(len(V)):
        d=9.
        for j in range(P.shape[0]): d=_birles(d,_s(V[i,0],V[i,1],V[i,2],P[j]),P[j,2],P[j,1])
        o[i]=d
    return o
@njit(parallel=True,fastmath=True,cache=True)
def _alan(xs,ys,zs,P):
    o=np.empty((len(xs),len(ys),len(zs)),np.float32)
    for i in prange(len(xs)):
        for j in range(len(ys)):
            for k in range(len(zs)):
                d=9.
                for m in range(P.shape[0]): d=_birles(d,_s(xs[i],ys[j],zs[k],P[m]),P[m,2],P[m,1])
                o[i,j,k]=d
    return o
@njit(parallel=True,fastmath=True,cache=True)
def _grup(V,P,sut,n):
    o=np.full((len(V),n),9.)
    for i in prange(len(V)):
        for j in range(P.shape[0]):
            if P[j,1]<0 and sut==4: continue
            x=V[i,0]; b=int(P[j,sut]); d=_d(x,V[i,1],V[i,2],P[j]); oy=P[j,1]<0
            if oy: d=abs(d)-.004
            if d<o[i,b]: o[i,b]=d
            if P[j,3]>0:
                e=_d(-x,V[i,1],V[i,2],P[j])
                if oy: e=abs(e)-.004
                c=int(P[j,23]) if sut==4 else b
                if e<o[i,c]: o[i,c]=e
    return o
class Heykel:
    """parçalar: el (elips), ko (yuvarlak koni), ku (yuvarlatılmış kutu). kemik: ad ('.L' ise sim eşi '.R'); boya: renk dilimi"""
    def __init__(s,k=.03): s.P=[]; s.K=[]; s.k=k; s.nb=1
    def _kid(s,b):
        if b not in s.K: s.K.append(b)
        return s.K.index(b)
    def _ek(s,tip,c,R,par,kemik,k,op,sim,boya):
        q=np.zeros(24); q[0]=tip; q[1]=op; q[2]=max(k if k is not None else s.k,1e-4); q[3]=sim; q[4]=s._kid(kemik); q[23]=s._kid(kemik[:-2]+'.R' if kemik.endswith('.L') else kemik); q[5]=boya; s.nb=max(s.nb,boya+1); q[6:9]=c; q[9:18]=np.asarray(R).T.ravel(); q[18:18+len(par)]=par; s.P.append(q); return s
    def el(s,c,r,kemik,don_=(0,0,0),k=None,op=1,sim=0,boya=0,R=None): r=np.broadcast_to(r,(3,)); return s._ek(0,c,don(*don_) if R is None else np.asarray(R)@don(*don_),r,kemik,k,op,sim,boya)
    def ko(s,a,b,r1,r2,kemik,sx=1.,sy=1.,k=None,op=1,sim=0,boya=0,ust=(0,1,0)): a,b=np.asarray(a,float),np.asarray(b,float); return s._ek(1,a,yoneR(b-a,ust),(np.linalg.norm(b-a),r1,r2,sx,sy),kemik,k,op,sim,boya)
    def ku(s,c,h,kemik,don_=(0,0,0),r=.01,k=None,op=1,sim=0,boya=0,R=None): return s._ek(2,c,don(*don_) if R is None else R,(*h,r),kemik,k,op,sim,boya)
    def yol(s,pts,r,kemik,n=8,boya=0,k=None,sim=0,sx=1.,sy=1.,ust=(0,1,0),op=1):
        Q,_,_=egri(np.asarray(pts,float),n+1); r=np.interp(np.linspace(0,1,n+1),np.linspace(0,1,len(r)),r)
        for i in range(n): s.ko(Q[i],Q[i+1],r[i],r[i+1],kemik if isinstance(kemik,str) else kemik[min(len(kemik)-1,i*len(kemik)//n)],sx,sy,k,op,sim,boya,ust)
        return s
    @property
    def M(s): return np.array(s.P)
    def d(s,V): return _nokta(np.asarray(V,float),s.M)
    def egim(s,V,e=.0025):
        M=s.M; g=np.stack([_nokta(V+np.eye(3)[i]*e,M)-_nokta(V-np.eye(3)[i]*e,M) for i in range(3)],1); return nrm(g)
    def dilim(s,V,t=.01): # boya dilimlerinin yumuşak payı
        g=_grup(np.asarray(V,float),s.M,5,s.nb); w=np.exp(-(g-g.min(1,keepdims=True))/t); return w/w.sum(1,keepdims=True)
    def ag(s,n,h=.009,ek=None,bas=None):
        M=s.M; p=[]; 
        for q in M:
            if q[1]<0: continue
            r={0:max(q[18:21]),1:max(q[19],q[20])*max(1,q[21],q[22]),2:np.linalg.norm(q[18:21])}[int(q[0])]; u=q[6:9]; p+=[u-r,u+r]
            if q[0]==1: w=u+q[15:18]*q[18]; p+=[w-r,w+r]
            if q[3]>0: p+=[e*v3(-1,1,1) for e in p[-(4 if q[0]==1 else 2):]]
        lo,hi=np.min(p,0)-3*h,np.max(p,0)+3*h; X=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]; D=_alan(*X,M)
        if ek is not None: # iri kabartı (kaya yüzü, buruşuk)
            i=np.argwhere(np.abs(D)<.05); D[tuple(i.T)]+=ek(np.stack([X[a][i[:,a]] for a in range(3)],1)).astype('f4')
        V,F,_,_=marching_cubes(D,0.,spacing=(h,)*3); V=V+lo; N=s.egim(V[:400]); fn=np.zeros_like(V); a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
        for j in range(3): np.add.at(fn,F[:,j],a)
        if (nrm(fn[:400])*N).sum(1).mean()<0: F=F[:,::-1]
        V,F=fast_simplification.simplify(V.astype('f4'),F.astype('i4'),target_count=min(n,len(F)-2),agg=3); return V.astype(float),F.astype(int)
    def agirlik(s,V,t=.022): g=_grup(np.asarray(V,float),s.M,4,len(s.K)); w=np.exp(-(g-g.min(1,keepdims=True))/t); w/=w.sum(1,keepdims=True); return [(k,w[:,i]) for i,k in enumerate(s.K)]
# ---------------------------------------------------------------- model
esR=lambda k:k[:-2]+('.R' if k.endswith('.L') else '.L') if k[-2:] in('.L','.R') else k
class Model:
    def __init__(s,ad): s.ad=ad; s.K=[]; s.PR=[]
    def kemik(s,ad,ust,a,b,sim=False):
        s.K.append((ad,ust,v3(*a),v3(*b)))
        if sim: s.K.append((esR(ad),esR(ust) if ust else ust,v3(-a[0],a[1],a[2]),v3(-b[0],b[1],b[2])))
    def J(s,ad,uc=0): return next(k[2+uc] for k in s.K if k[0]==ad)
    def oto(s,V,ad,t=.035):
        """verilen kemiklere uzaklıkla yumuşak ağırlık"""
        D=[]
        for k in ad: a,b=s.J(k),s.J(k,1); d=b-a; u=np.clip(((V-a)@d)/(d@d),0,1); D.append(np.linalg.norm(V-a-u[:,None]*d,axis=1))
        D=np.stack(D,1); w=np.exp(-(D-D.min(1,keepdims=True))/t); w/=w.sum(1,keepdims=True); return [(k,w[:,i]) for i,k in enumerate(ad)]
    def ekle(s,ad,g,mat,W,aci=60,yog=1.,grup=0,kes=True,ikiz=False,h=None,hi=None,**mp):
        V,F,A=(g[0],g[1],g[2] if len(g)>2 else np.zeros((len(g[0]),2))); W=W(np.asarray(V,float)) if callable(W) else [(W,1.)] if isinstance(W,str) else W; W=[(k,np.broadcast_to(np.asarray(w,float),(len(V),)).copy()) for k,w in W]
        t=sum(w for _,w in W)<1e-6 # hiçbir kemiğe bağlanmamış köşe kaybolmasın
        if t.any(): next((w for k,w in W if k=='Chest'),W[0][1])[t]=1.
        s.PR.append(dict(ad=ad,V=np.asarray(V,float),F=np.asarray(F,int),A=np.asarray(A,float),mat=mat,W=W,aci=aci,yog=yog,grup=grup,kes=kes,ikiz=ikiz,sdf=h,hi=hi,mp=mp)); return s.PR[-1]
    def heykel(s,ad,H,n,mat,t=.022,hh=.009,ek=None,aci=180,**k): V,F=H.ag(n,hh,ek); return s.ekle(ad,(V,F),mat,H.agirlik(V,t),aci,h=(H.M,H.nb),**k)
    def kaydet(s):
        t=sum(len(p['F'])*(2 if p['ikiz'] else 1) for p in s.PR); pickle.dump(dict(ad=s.ad,K=s.K,PR=s.PR),open(f"{os.environ['CIKTI']}/{s.ad}.pkl",'wb')); print(s.ad,'parça',len(s.PR),'üçgen',t)
# ---------------------------------------------------------------- hazır biçimler
def torna(prof,n=32,ez=1.,merkez=(0,0,0),a0=0.,a1=TAU,dal=None,ters=False):
    """profil [(r,y)...] dönel yüzey; ez: z ezilmesi (sayı ya da profil boyunca liste); dal(a,v,r)->r. açı 0 = +z, artan = +x yönü. a=açı/tur, b=0 alt/baş..1"""
    P=np.asarray(prof,float); m=len(P); a=np.linspace(a0,a1,n+1); v=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1))]; v/=v[-1]; ez=np.broadcast_to(ez,(m,)); X=np.zeros((m,n+1,3)); 
    for i in range(m): r=np.full(n+1,P[i,0]); r=dal(a,v[i],r) if dal else r; X[i]=np.stack([r*sin(a),np.full(n+1,P[i,1]),r*cos(a)*ez[i]],1)
    X+=np.asarray(merkez); return izgara(X,np.stack(np.broadcast_arrays((a/TAU)[None],v[:,None]),-1),ters)
def boynuz(pts,r,seg=8,n=12,**k): return tup(pts,np.asarray(r,float),seg,n,**k)
def tutam(o,d,boy,gen,sark=.5,n=4,egr=(0,0,0),kal=.45):
    """ucu sivri kıl/yele tutamı: üç kenarlı, sarkan"""
    o,d=np.asarray(o,float),nrm(np.asarray(d,float)); t=np.linspace(0,1,n+1)[:,None]; P=o+d*boy*t+v3(0,-1,0)*sark*boy*t**2+np.asarray(egr,float)*t**1.6; T=nrm(np.gradient(P,axis=0)); r=gen*np.array([.55]+[1-.92*(i/n)**1.5 for i in range(1,n+1)]); return tup(P,r,3,None,T=T,rb=r*kal,kapak=False)
def levha(f,nu,nv,A=None,ters=False): # f(u,v)->nokta, u,v 0..1
    v,u=np.mgrid[0:1:(nv+1)*1j,0:1:(nu+1)*1j]; P=np.stack(np.broadcast_arrays(*f(u,v)),-1).astype(float); return izgara(P,np.stack([u,v],-1) if A is None else A,ters)
def kalin(g,k): # açık yüzeye kalınlık: iç yüz + kenar
    V,F,A=g; N=np.zeros_like(V); a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for j in range(3): np.add.at(N,F[:,j],a)
    N=nrm(N); n=len(V); E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); D=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); u,ix,c=np.unique(E,axis=0,return_index=True,return_counts=True); d=D[ix[c==1]]
    return np.concatenate([V,V-N*k]),np.concatenate([F,F[:,::-1]+n,np.stack([d[:,1],d[:,0],d[:,0]+n],1),np.stack([d[:,1],d[:,0]+n,d[:,1]+n],1)]),np.concatenate([A,A])
def tasi(g,R=None,o=(0,0,0),s=1.): V=g[0]*np.asarray(s,float); V=V@np.asarray(R).T if R is not None else V; F=g[1][:,::-1] if np.prod(np.broadcast_to(s,(3,)))<0 else g[1]; return (V+np.asarray(o,float),F,*g[2:])
def percin(P,N,r,n=6): return birlestir([tasi(torna([(r,0),(r*.86,r*.42),(r*.45,r*.72),(0.0001,r*.8)],n),yoneR(q,(0,0,1))@don(90),p) for p,q in zip(P,N)])
def yumruk(H,el,eksen,avuc,r=.019,b='Hand.L',boy=1.,sim=0,boya=0,sik=1.):
    """tutan el: el merkezi, tutulan sapın ekseni (parmaklar bunun çevresinde), avuc: elin sırtından avuca yön"""
    e=nrm(np.asarray(eksen,float)); a=nrm(np.asarray(avuc,float)-e*(np.asarray(avuc,float)@e)); y=np.cross(e,a); c=np.asarray(el,float); H.ku(c-a*.030*boy,(.044*boy,.052*boy,.022*boy),b,r=.018*boy,k=.02,sim=sim,boya=boya,R=np.stack([e,y,a],1))
    for i in range(4):
        p=c+e*(.034-.0225*i)*boy; q=[]; 
        for t in (150,95,35,-25,-75): g=np.radians(t); q.append(p+(a*(-cos(g))+y*sin(g))*.036*boy*sik)
        H.yol(q,[r*boy*1.02,r*boy,r*boy*.92,r*boy*.8],b,n=5,k=.008,sim=sim,boya=boya)
    H.yol([c+e*.035*boy-a*.02*boy-y*.045*boy,c+e*.052*boy+a*.012*boy-y*.045*boy,c+e*.03*boy+a*.040*boy-y*.012*boy,c+e*.008*boy+a*.044*boy+y*.012*boy],[r*1.25*boy,r*1.05*boy,r*.8*boy],b,n=4,k=.012,sim=sim,boya=boya)
# ---------------------------------------------------------------- sert yüzey yardımcıları
def silindir(a,b,prof,n=16,ez=1.,ust=(0,0,1)): # prof: (yarıçap, a'dan uzaklık 0..1)
    a,b=np.asarray(a,float),np.asarray(b,float); L=np.linalg.norm(b-a); return tasi(torna([(r,t*L) for r,t in prof],n,ez),yoneR(b-a,ust)@don(90),a)
def pahli(h,b,o=(0,0,0),R=None): # pahlı kutu
    import trimesh; h=np.asarray(h,float); P=[]
    for s in np.array(np.meshgrid([1,-1],[1,-1],[1,-1])).reshape(3,-1).T:
        for k in range(3): q=h-b; q[k]=h[k]; P.append(s*q)
    m=trimesh.convex.convex_hull(np.array(P)); V,F=np.asarray(m.vertices),np.asarray(m.faces); V=V[F].reshape(-1,3); F=np.arange(len(V)).reshape(-1,3); return tasi((V,F,np.c_[V[:,0]/h[0]*.5+.5,V[:,1]/h[1]*.5+.5]),R,o)
def halka_percin(o,d,r,n,bo,ez=1.,a0=0.):
    R=yoneR(d,(0,0,1))@don(90); a=np.arange(n)*TAU/n+a0; P=np.stack([sin(a)*r,0*a,cos(a)*r*ez],1)@R.T+np.asarray(o,float); N=nrm(np.stack([sin(a)*ez,0*a,cos(a)],1))@R.T; return percin(P,N,bo,6)
def kristal(o,d,boy,r,n=6,uc=.62,egik=.35,tohum=0):
    q=np.random.RandomState(tohum); a=np.arange(n)*TAU/n+q.rand()*6; k=.8+.35*q.rand(n); R=yoneR(d); t=v3(*(q.randn(2)*r*egik),boy); rin=lambda s,z:np.stack([cos(a)*r*k*s,sin(a)*r*k*s,z+0*a],1); L=[rin(.62,-boy*.12),rin(1.,boy*.10),rin(.86,boy*uc*.9)+t*v3(.5,.5,0)]; L[2][:,2]+=q.randn(n)*boy*.06; V=[];F=[]; m=0
    for i in range(2):
        for j in range(n): c=(j+1)%n; V+=[L[i][j],L[i][c],L[i+1][c],L[i+1][j]]; F+=[[m,m+1,m+2],[m,m+2,m+3]]; m+=4
    for j in range(n): c=(j+1)%n; V+=[L[2][j],L[2][c],t]; F+=[[m,m+1,m+2]]; m+=3
    V=np.array(V); A=np.stack([np.arange(len(V))/len(V),np.clip(V[:,2]/boy,0,1)],1); return tasi((V,np.array(F),A),R,o)
def zincir(pts,r,n,w=.35): # baklalar
    Q,T,_=egri(pts,n); L=[]
    for i in range(n): R=yoneR(T[i],(0,0,1) if i%2 else (1,0,0.02)); a=np.arange(9)*TAU/8; L.append(tup(Q[i]+np.stack([sin(a)*r*.62,0*a,cos(a)*r],1)@R.T,[r*w],4,None,kapak=False,b0=R[:,1],T=nrm(np.stack([cos(a)*.62,0*a,-sin(a)],1)@R.T)))
    return birlestir(L)
