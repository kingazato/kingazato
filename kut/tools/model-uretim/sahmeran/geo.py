"""Ağ araçları: tüp, ızgara, ışın, normal (kırık kenarlı), görünmeyen yüz ayıklama."""
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter1d, maximum_filter
from scipy.spatial import cKDTree
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def agac(V,F): return BVHTree.FromPolygons([tuple(x) for x in V],[tuple(int(k) for k in f) for f in F])
def isin(T,O,D,son=None):
    """O'dan D yönünde ilk çarpışma uzaklığı (yoksa son)"""
    O=np.broadcast_to(O,np.broadcast_shapes(np.shape(O),np.shape(D))); D=np.broadcast_to(D,O.shape); s=O.shape[:-1]; o=O.reshape(-1,3); d=nrm(D.reshape(-1,3)); r=np.full(len(o),np.nan)
    for i in range(len(o)):
        h=T.ray_cast(Vector(o[i]),Vector(d[i]),5.)
        if h[0] is not None: r[i]=h[3]
        elif son is not None: r[i]=son
    return r.reshape(s)
def izgara(P,A=None,ters=False):
    """P: (nv,nu,3) noktalar; A: (nv,nu,2) öznitelik"""
    nv,nu=P.shape[:2]; I=np.arange(nv*nu).reshape(nv,nu); a,b,c,d=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel(); F=np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)]); F=F[:,::-1] if ters else F
    if A is None: v,u=np.mgrid[0:1:nv*1j,0:1:nu*1j]; A=np.stack([u,v],-1)
    V=P.reshape(-1,3); B=np.asarray(A,float).reshape(-1,2); ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1); return V,F[ar>1e-10],B
def egri(P,n):
    """noktalardan eşit aralıklı yumuşak eğri"""
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; C=CubicSpline(s,P); t=np.linspace(0,s[-1],n*8); Q=C(t); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; u=np.interp(np.linspace(0,L[-1],n),L,t); return C(u),nrm(C(u,1)),np.linspace(0,L[-1],n)
def cerceve(T,b0,yer=None):
    """paralel taşınan çerçeve; B (üst yön), S (yan)"""
    B=np.zeros_like(T); b=np.asarray(b0,float)
    for i in range(len(T)):
        b=b-T[i]*(b@T[i]); b/=np.linalg.norm(b)
        if yer is not None and yer[i][3]>0: g=np.asarray(yer[i][:3],float); g=g-T[i]*(g@T[i]); w=yer[i][3]; b=b*(1-w)+g*w; b/=np.linalg.norm(b)
        B[i]=b
    return B,np.cross(T,B)
def tup(P,r,seg=8,n=None,b0=(0,0,1),kapak=True,rb=None,yer=None,T=None,bak=0.):
    """eğri boyunca tüp. r: yan yarıçap, rb: üst/alt yarıçap. Öznitelik: a=çevre, b=boy (m)"""
    P=np.asarray(P,float)
    if n: Q,T,L=egri(P,n)
    else: Q=P; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; T=nrm(np.gradient(Q,axis=0)) if T is None else T
    m=len(Q); r=np.broadcast_to(np.interp(np.linspace(0,1,m),np.linspace(0,1,len(r)),r) if np.ndim(r) else r,(m,)); rb=r if rb is None else np.broadcast_to(np.interp(np.linspace(0,1,m),np.linspace(0,1,len(rb)),rb) if np.ndim(rb) else rb,(m,))
    B,S=cerceve(T,b0,yer); a=np.linspace(0,1,seg+1); c,s=np.cos((a+bak)*2*np.pi),np.sin((a+bak)*2*np.pi); X=Q[:,None]+B[:,None]*(c[None,:,None]*rb[:,None,None])+S[:,None]*(s[None,:,None]*r[:,None,None]); A=np.stack([np.broadcast_to(a,(m,seg+1)),np.broadcast_to(L[:,None],(m,seg+1))],-1)
    if kapak: X=np.concatenate([np.broadcast_to(Q[:1,None],(1,seg+1,3)),X,np.broadcast_to(Q[-1:,None],(1,seg+1,3))]); A=np.concatenate([A[:1],A,A[-1:]])
    V,F,A=izgara(X,A); return V,F,A
def kure(c,r,nu=10,nv=6,bak=None):
    """elips küre; bak: kutup yönü (varsayılan +z)"""
    z=nrm(np.asarray(bak if bak is not None else (0,0,1.),float)); x=np.cross([0,1.,0],z); x=nrm(x) if np.linalg.norm(x)>1e-6 else np.array([1.,0,0]); y=np.cross(z,x); r=np.broadcast_to(r,(3,)); t,p=np.meshgrid(np.linspace(0,np.pi,nv+1),np.linspace(0,2*np.pi,nu+1),indexing='ij'); q=np.stack([np.sin(t)*np.cos(p)*r[0],np.sin(t)*np.sin(p)*r[1],np.cos(t)*r[2]],-1); X=np.asarray(c)+q[...,:1]*x+q[...,1:2]*y+q[...,2:]*z; return izgara(X,np.stack([p/6.28318,t/np.pi],-1))
def birlestir(L):
    V=[];F=[];A=[];n=0
    for v,f,a in L: V.append(v);F.append(np.asarray(f)+n);A.append(a);n+=len(v)
    return np.concatenate(V),np.concatenate(F),np.concatenate(A)
def normalle(V,F,A,aci=60,W=None):
    """aynı yerdeki köşeleri kaynaştırarak yumuşak normal; açı sınırını aşan kenar kırık kalır"""
    k=np.round(V/2e-5).astype(np.int64); _,g=np.unique(k,axis=0,return_inverse=True); g=g.ravel(); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); fu=nrm(fn); cs=np.cos(np.radians(aci)); c=g[F].ravel(); fi=np.repeat(np.arange(len(F)),3); o=np.argsort(c,kind='stable'); c_=c[o]; st=np.r_[0,np.flatnonzero(np.diff(c_))+1,len(c_)]; CN=np.zeros((len(F)*3,3))
    # köşe açısı ağırlığı
    p=V[F]; ang=np.zeros((len(F),3))
    for j in range(3): a=nrm(p[:,(j+1)%3]-p[:,j]); b=nrm(p[:,(j+2)%3]-p[:,j]); ang[:,j]=np.arccos(np.clip((a*b).sum(1),-1,1))
    ang=ang.ravel()
    for s,e in zip(st[:-1],st[1:]):
        i=o[s:e]; f=fi[i]; n=fu[f]; M=(n@n.T)>cs; CN[i]=(M*ang[i][None])@n
    CN=nrm(CN); cv=F.ravel(); key=np.c_[cv,np.round(CN*50).astype(np.int64)]; u,idx,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); vi=cv[idx]
    return V[vi],inv.ravel().reshape(-1,3),A[vi],CN[idx],vi
def yonler(n=96):
    i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; return np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
def gorunen(P,N,T,n=64,pay=.004):
    """noktaların kaç yönden dışarıyı gördüğü (BVH ile)"""
    D=yonler(n); say=np.zeros(len(P))
    for i in range(len(P)):
        o=P[i]+N[i]*pay
        for d in D:
            if d@N[i]>.05 and T.ray_cast(Vector(o),Vector(d),4.)[0] is None: say[i]+=1
    return say
