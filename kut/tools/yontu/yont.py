"""yont.py: uzaklık alanıyla yontma aracı. Parçalar (yuvarlak koni, elips, tüp) yumuşak birleşir; ağ, normal, gölge payı,
renk ve kemik ağırlığı aynı parçalardan çıkar. Ölçü metre, hayvan +Z'ye bakar, x'e göre simetrik."""
import numpy as np, json, struct
from skimage.measure import marching_cubes
import fast_simplification
F=np.float32
def V(*a): return np.array(a,F)
def hexc(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16) for i in (0,2,4)],float)/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(F)  # sRGB → doğrusal
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bez(pts,n): # Catmull-Rom örnekleme
    P=np.array(pts,float); m=len(P); out=[]
    for u in np.linspace(0,m-1,n):
        i=min(int(u),m-2); t=u-i; p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,m-1)]
        out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    return np.array(out)
class Parca:
    def __init__(s,kemik,renk,k,mat,op,sim): s.kemik,s.renk,s.k,s.mat,s.op,s.sim=kemik,renk,k,mat,op,sim
class Koni(Parca):
    def __init__(s,a,b,r1,r2,kemik,renk,k=.06,sx=1,mat=(.7,0,0),op='+',sim=True):
        super().__init__(kemik,renk,k,mat,op,sim); s.a,s.b,s.r1,s.r2,s.sx=V(*a),V(*b),r1,r2,sx
    def kutu(s): r=max(s.r1,s.r2)*max(1,s.sx); return np.minimum(s.a,s.b)-r,np.maximum(s.a,s.b)+r
    def t(s,p): ba=s.b-s.a; return np.clip(((p-s.a)@ba)/max(ba@ba,1e-9),0,1)
    def d(s,p):
        a,b=s.a.copy(),s.b.copy(); q=p.copy()
        if s.sx!=1: cx=(a[0]+b[0])/2; q[...,0]=cx+(q[...,0]-cx)/s.sx
        ba=b-a; l2=ba@ba; rr=s.r1-s.r2; a2=l2-rr*rr; il2=1/max(l2,1e-9); pa=q-a; y=pa@ba; z=y-l2
        x=pa*l2-y[...,None]*ba; x2=(x*x).sum(-1); y2=y*y*l2; z2=z*z*l2; k=np.sign(rr)*rr*rr*x2
        d=(np.sqrt(np.maximum(x2*a2*il2,0))+y*rr)*il2-s.r1
        c1=np.sign(z)*a2*z2>k; c2=np.sign(y)*a2*y2<k
        d=np.where(c1,np.sqrt(np.maximum(x2+z2,0))*il2-s.r2,np.where(c2,np.sqrt(np.maximum(x2+y2,0))*il2-s.r1,d))
        return d*min(1,s.sx)
class Elips(Parca):
    def __init__(s,c,r,kemik,renk,k=.08,rot=(0,0,0),mat=(.7,0,0),op='+',sim=True):
        super().__init__(kemik,renk,k,mat,op,sim); s.c,s.r=V(*c),V(*r); x,y,z=rot
        cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
        s.R=(np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])).astype(F)
    def kutu(s): r=np.abs(s.R)@s.r; return s.c-r,s.c+r
    def t(s,p): return np.clip((((p-s.c)@s.R)[...,2]/s.r[2]+1)/2,0,1)
    def d(s,p):
        q=(p-s.c)@s.R; k0=np.sqrt(((q/s.r)**2).sum(-1)); k1=np.sqrt(((q/(s.r*s.r))**2).sum(-1)); return k0*(k0-1)/np.maximum(k1,1e-6)
class Yontu:
    def __init__(s,rig): s.P=[]; s.rig=rig; s.ayrinti=None; s.ek=[]
    def j(s,b): return s.rig[b]
    def koni(s,*a,**k): s.P.append(Koni(*a,**k)); return s.P[-1]
    def elips(s,*a,**k): s.P.append(Elips(*a,**k)); return s.P[-1]
    def tup(s,pts,r,kemik,renk,n=8,k=.05,**kw):
        """r: t→yarıçap; kemik: [(t, ad)…] boyunca geçiş; renk: hex ya da t→hex"""
        C=bez(pts,n+1)
        for i in range(n):
            t0,t1=i/n,(i+1)/n; s.koni(C[i],C[i+1],r(t0),r(t1),s.gecis(kemik,t0,t1),renk((t0+t1)/2) if callable(renk) else renk,k=k,**kw)
    @staticmethod
    def gecis(kemik,t0,t1):
        if isinstance(kemik,str): return kemik
        T=[a for a,_ in kemik]
        def at(t):
            i=max(0,min(len(T)-2,int(np.searchsorted(T,t,side='right'))-1)); u=float(ss(T[i],T[i+1],t)); return {kemik[i][1]:1-u,**({kemik[i+1][1]:u} if u>0 else {})}
        return (at(t0),at(t1))
    # --- alan
    def alan(s,p,ince=False):
        q=p.copy(); q[...,0]=np.abs(q[...,0]); D=np.full(q.shape[:-1],9.,F)
        for a in s.P:
            lo,hi=a.kutu(); m=np.all((q>lo-a.k*1.6-.05)&(q<hi+a.k*1.6+.05),-1) if q.ndim==2 else None
            qq=q[m] if m is not None else q; d=a.d(qq); e=D[m] if m is not None else D
            if a.op=='+': h=np.maximum(a.k-np.abs(e-d),0)/max(a.k,1e-6); v=np.minimum(e,d)-h*h*a.k*.25
            else: h=np.maximum(a.k-np.abs(e+d),0)/max(a.k,1e-6); v=np.maximum(e,-d)+h*h*a.k*.25
            if m is not None: D[m]=v
            else: D=v
        if s.ayrinti is not None: D=D+s.ayrinti(p,ince)
        return D
    def izgara(s,h):
        lo=np.min([a.kutu()[0] for a in s.P if a.op=='+'],0)-3*h; hi=np.max([a.kutu()[1] for a in s.P if a.op=='+'],0)+3*h; lo[0]=-hi[0]
        n=np.ceil((hi-lo)/h).astype(int)+1; X=[lo[i]+h*np.arange(n[i]) for i in range(3)]; D=np.full(n,9.,F)
        for a in s.P: # yalnız parçanın kutusunda hesap; iki yan ayrı
            for sg in ([1,-1] if a.kutu()[1][0]>0 else [1]):
                l,u=a.kutu(); m=a.k*1.3+2*h; l,u=l-m,u+m
                xl,xu=(max(l[0],0),u[0]) if sg>0 else (-u[0],min(-l[0],0))
                L=[xl,l[1],l[2]]; U=[xu,u[1],u[2]]; sl=[slice(max(0,int(np.floor((L[i]-lo[i])/h))),min(n[i],int(np.ceil((U[i]-lo[i])/h))+1)) for i in range(3)]
                if any(t.stop<=t.start for t in sl): continue
                g=np.stack(np.meshgrid(*[X[i][sl[i]] for i in range(3)],indexing='ij'),-1).astype(F)
                yan=(g[...,0]>=-1e-6) if sg>0 else (g[...,0]<-1e-6); g[...,0]=np.abs(g[...,0]); d=a.d(g); e=D[tuple(sl)]
                if a.op=='+': H=np.maximum(a.k-np.abs(e-d),0)/max(a.k,1e-6); v=np.minimum(e,d)-H*H*a.k*.25
                else: H=np.maximum(a.k-np.abs(e+d),0)/max(a.k,1e-6); v=np.maximum(e,-d)+H*H*a.k*.25
                D[tuple(sl)]=np.where(yan,v,e)
        if s.ayrinti is not None:
            g=np.stack(np.meshgrid(*X,indexing='ij'),-1).astype(F); m=np.abs(D)<4*h+.05; D[m]+=s.ayrinti(g[m],False)
        return D,lo
    def egim(s,p,e=.004,ince=True):
        g=np.zeros_like(p)
        for i in range(3):
            q=p.copy(); q[:,i]+=e; r=p.copy(); r[:,i]-=e; g[:,i]=s.alan(q,ince)-s.alan(r,ince)
        return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    def ag(s,h=.016,ucgen=12000):
        D,lo=s.izgara(h); v,f,_,_=marching_cubes(D,0,spacing=(h,)*3); v=(v+lo).astype(F)
        # kopuk küçük parçalar kalmasın diye en büyük bileşenler
        v,f=fast_simplification.simplify(v,f.astype(np.int32),target_reduction=max(0,1-ucgen/len(f)),agg=4); v=v.astype(F)
        for _ in range(3): d=s.alan(v); n=s.egim(v,ince=False); v=v-n*np.clip(d,-.02,.02)[:,None]
        a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a); 
        if (fn*n[f[:,0]]).sum()<0: f=f[:,::-1]
        return v,f.astype(np.int32)
    def nitelik(s,v,h=.03,ao=True):
        """köşe normali, rengi, malzemesi, kemik ağırlıkları"""
        n=s.egim(v,.0035); q=v.copy(); q[:,0]=np.abs(q[:,0]); P=[a for a in s.P if a.op=='+']; D=np.stack([a.d(q) for a in P],1); m=D.min(1,keepdims=True); I=np.exp(-(D-m)/h)
        for i,a in enumerate(P): I[:,i]*=(D[:,i]-m[:,0]<.16)
        ad=sorted({b for a in P for b in s.adlar(a.kemik)}); isim=[]
        for b in ad: isim+= [b] if not b.endswith('*') else [b[:-1]+'L',b[:-1]+'R']
        W=np.zeros((len(v),len(isim)),F); C=np.zeros((len(v),3),F); M=np.zeros((len(v),3),F); top=I.sum(1,keepdims=True); I=I/top; J=np.exp(-(D-m)/.012); J/=J.sum(1,keepdims=True)
        sol=v[:,0]>0
        for i,a in enumerate(P):
            t=a.t(q); C+=J[:,i:i+1]*hexc(a.renk); M+=J[:,i:i+1]*np.array(a.mat,F)
            ks=a.kemik if isinstance(a.kemik,tuple) else ({a.kemik:1.},)*2 if isinstance(a.kemik,str) else (a.kemik,)*2
            for u,kd in ((1-t,ks[0]),(t,ks[1])):
                for b,w in kd.items():
                    if b.endswith('*'): # orta çizgide iki yana yumuşak geçiş
                        g=ss(-.03,.03,v[:,0]); W[:,isim.index(b[:-1]+'L')]+=I[:,i]*u*w*g; W[:,isim.index(b[:-1]+'R')]+=I[:,i]*u*w*(1-g)
                    else: W[:,isim.index(b)]+=I[:,i]*u*w
        A=np.ones(len(v),F)
        if ao:
            for hh,k in ((.02,.9),(.05,.8),(.11,.7),(.22,.5)): A-=k*np.clip(hh-s.alan(v+n*hh),0,hh)/hh*.42
        return n,C,M,np.clip(A,.12,1),W,isim
    @staticmethod
    def adlar(k):
        if isinstance(k,str): return [k]
        if isinstance(k,tuple): return [b for d in k for b in d]
        return list(k)
class Model:
    """parçaları tek ağda toplar: konum, normal, renk, malzeme(pürüz, metal, ışık, tel), kemik"""
    def __init__(s): s.v,s.n,s.c,s.m,s.w,s.f,s.uv=[],[],[],[],[],[],[]; s.say=0; s.isim=[]
    def kat(s,v,n,c,m,w,isim,f,uv=None):
        for b in isim:
            if b not in s.isim: s.isim.append(b)
        W=np.zeros((len(v),40),F)
        for i,b in enumerate(isim): W[:,s.isim.index(b)]+=w[:,i]
        s.v.append(v);s.n.append(n);s.c.append(c);s.m.append(m if m.shape[1]==4 else np.concatenate([m,np.zeros((len(v),1),F)],1));s.w.append(W);s.f.append(f+s.say);s.uv.append(uv if uv is not None else np.zeros((len(v),2),F)); s.say+=len(v)
    def topla(s):
        return dict(v=np.concatenate(s.v),n=np.concatenate(s.n),c=np.clip(np.concatenate(s.c),0,1),m=np.clip(np.concatenate(s.m),0,1),w=np.concatenate(s.w)[:,:len(s.isim)],f=np.concatenate(s.f),uv=np.concatenate(s.uv),isim=s.isim)
def cerceve(C):
    """eğri boyunca dönmeyen çerçeve"""
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); u=np.cross(T[0],[0,0,1.]); 
    if np.linalg.norm(u)<.2: u=np.cross(T[0],[0,1.,0])
    U=[u/np.linalg.norm(u)]
    for i in range(1,len(C)): w=U[-1]-T[i]*(U[-1]@T[i]); U.append(w/np.linalg.norm(w))
    U=np.array(U); return T,U,np.cross(T,U)
def tupag(M,pts,r,renk,kemik,n=10,yan=7,mat=(.45,0,0,0),oval=1,ayna=True,sekil=None):
    """boynuz, diken, diş, pençe, kuyruk teli: konik tüp. r(t), renk(t)→hex, kemik: ad ya da {ad:pay}; '*' yanı seçer"""
    for sg in ([1,-1] if ayna else [1]):
        C=bez(pts,n+1); C[:,0]*=sg; T,U,B=cerceve(C); a=np.arange(yan)/yan*2*np.pi; v=[];no=[];c=[];mm=[]
        for i in range(n+1):
            t=i/n; R=r(t); q=np.cos(a)[:,None]*U[i]+np.sin(a)[:,None]*B[i]*oval; k=(1+(sekil(t,a) if sekil else 0)); v.append(C[i]+q*R*(k[:,None] if np.ndim(k) else k)); nn=np.cos(a)[:,None]*U[i]+np.sin(a)[:,None]*B[i]/oval; no.append(nn/np.linalg.norm(nn,axis=1,keepdims=True)); c.append(np.tile(hexc(renk(t) if callable(renk) else renk),(yan,1))); mm.append(np.tile(np.array(mat(t) if callable(mat) else mat,F),(yan,1)))
        v,no,c,mm=[np.concatenate(x).astype(F) for x in (v,no,c,mm)]; f=[]
        for i in range(n):
            for k in range(yan): p,q=i*yan+k,i*yan+(k+1)%yan; f+=[[p,q,p+yan],[q,q+yan,p+yan]]
        f=np.array(f,np.int32); 
        e=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); 
        if (e*no[f[:,0]]).sum()<0: f=f[:,::-1]
        kd={kemik:1.} if isinstance(kemik,str) else kemik; isim=[b.replace('*','L' if sg>0 else 'R') for b in kd]; w=np.tile(np.array(list(kd.values()),F),(len(v),1)); M.kat(v,no,c,mm,w,isim,f)
def kure(M,c,r,renk,kemik,mat=(.1,0,0,0),n=8,ayna=True,oval=(1,1,1)):
    for sg in ([1,-1] if ayna else [1]):
        v=[];f=[]
        for i in range(n+1):
            for k in range(n+2): a=np.pi*i/n; b=2*np.pi*k/(n+1); v.append([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)])
        w=n+2
        for i in range(n):
            for k in range(n+1): p=i*w+k; f+=[[p,p+1,p+w],[p+1,p+w+1,p+w]]
        no=np.array(v,F); q=no*r*np.array(oval,F)+np.array([c[0]*sg,c[1],c[2]],F); b=kemik.replace('*','L' if sg>0 else 'R'); M.kat(q.astype(F),no,np.tile(hexc(renk),(len(q),1)),np.tile(np.array(mat,F),(len(q),1)),np.ones((len(q),1),F),[b],np.array(f,np.int32))
def tutam(M,Y,v,n,f,W,isim,adet,yog,boy,akis,renk,en=.03,seg=3,kalk=.35,tohum=3,mat=(.85,0,0,1),dus=.4,ic=.35,yuv=.75):
    """yüzeye kıl tutamları: yog(p,n)→olasılık, boy(p)→uzunluk, akis(p,n)→yön, renk(p,t)→doğrusal renk (N,3)"""
    R=np.random.default_rng(tohum); a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; al=np.linalg.norm(np.cross(b-a,c-a),axis=1); m=(a+b+c)/3; fn=n[f].mean(1); y=np.clip(yog(m,fn),0,1)*al; k=R.choice(len(f),size=adet*3,p=y/y.sum()); u=R.random((len(k),2)); g=u.sum(1)>1; u[g]=1-u[g]
    p=a[k]+(b[k]-a[k])*u[:,:1]+(c[k]-a[k])*u[:,1:]; # seyrek dağıt
    sec=[]; hucre={}; rr=(al[y>1e-7].sum()/adet/3.4)**.5
    for i,q in enumerate(p):
        key=tuple((q/rr).astype(int)); ok=True
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for dz in (-1,0,1):
                    for j in hucre.get((key[0]+dx,key[1]+dy,key[2]+dz),()):
                        if ((p[j]-q)**2).sum()<rr*rr: ok=False; break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: hucre.setdefault(key,[]).append(i); sec.append(i)
        if len(sec)>=adet: break
    p,k=p[sec].astype(F),k[sec]; N=fn[k]; N/=np.linalg.norm(N,axis=1,keepdims=True); L=boy(p)*R.uniform(.75,1.25,len(p)); A=akis(p,N)+R.normal(0,.16,(len(p),3)); A-=N*(A*N).sum(1,keepdims=True); A/=np.maximum(np.linalg.norm(A,axis=1,keepdims=True),1e-6); B=np.cross(N,A); w=W[f[k]].mean(1); e=en*np.clip(L/.16,.6,1.8)*R.uniform(.8,1.25,len(p)); ton=R.uniform(.82,1.18,len(p))
    vs=[];ns=[];cs=[];say=len(p)
    for i in range(seg+1):
        t=i/seg; z=p-N*(.012*(1-t))+A*(L*t*(1-.12*t))[:,None]+N*(L*kalk*np.sin(min(1,t*1.1)*np.pi*.62))[:,None]+np.array([0,-1,0],F)*(L*dus*t*t)[:,None]; q=(e*(1-t)**.75*(1 if i else .85))[:,None]
        for s_,h in ((-1,0),(0,.42),(1,0)): vs.append(z+B*q*s_+N*q*h); nn=N*(1.1-.4*t)+B*s_*yuv+A*.25*t; ns.append(nn/np.linalg.norm(nn,axis=1,keepdims=True)); cs.append(renk(p,t)*(ton*(ic+(1-ic)*t**.8))[:,None]*(1 if s_ else 1.12))
    vv=np.stack(vs,1).reshape(-1,3).astype(F); nn=np.stack(ns,1).reshape(-1,3).astype(F); cc=np.stack(cs,1).reshape(-1,3).astype(F); K=3*(seg+1); T=[]
    for i in range(seg):
        for s_ in (0,1): o=i*3+s_; T+=[[o,o+1,o+3],[o+1,o+4,o+3]] if i<seg-1 else [[o,o+1,o+4]]
    T=np.array(T); fs=(np.arange(say)[:,None,None]*K+T[None]).reshape(-1,3).astype(np.int32); tt=np.tile(np.repeat(np.arange(seg+1)/seg,3),say)[:,None]; mm=np.concatenate([np.tile(np.array(mat[:3],F),(len(vv),1)),(tt*mat[3]).astype(F)],1)
    M.kat(vv,nn,cc,mm,np.repeat(w,K,0),isim,fs); return say
def yaz(Gs,yol,ek=None):
    """glb (KHR_mesh_quantization): konum u16, normal i16, renk u8, malzeme _mat u8, uv u16. Gs: [(ad, topla())…]; hepsi aynı ölçek kutusunda"""
    if isinstance(Gs,dict): Gs=[('Yontu',Gs)]
    lo=np.min([G['v'].min(0) for _,G in Gs],0); sc=float(max((G['v'].max(0)-lo).max() for _,G in Gs)); bin_=b'';bv=[];ac=[];nodes=[];mesh=[]
    for mi,(isim,G) in enumerate(Gs):
        v=G['v']; q=np.round((v-lo)/sc*65535).astype(np.uint16); W=G['w']; top=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,top,1)
        if w.shape[1]<4: z=4-w.shape[1]; w=np.pad(w,((0,0),(0,z))); top=np.pad(top,((0,0),(0,z)))
        w=w/np.maximum(w.sum(1,keepdims=True),1e-9); wi=np.floor(w*255+.5).astype(int); wi[:,0]+=255-wi.sum(1); top=np.where(wi>0,top,0)
        rec=np.concatenate([q.astype(np.int64),np.round(G['n']*127).astype(np.int64),np.round(np.clip(G['c'],0,1)**(1/2.2)*255).astype(np.int64),np.round(G['m']*255).astype(np.int64),top,wi,np.round(G['uv']*4095).astype(np.int64)],1); _,ix,inv=np.unique(rec,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); f=inv[G['f']]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
        _,ilk=np.unique(f.ravel(),return_index=True); sira=f.ravel()[np.sort(ilk)]; yeni=np.zeros(len(ix),int); yeni[sira]=np.arange(len(sira)); f=yeni[f]; r=rec[ix][sira]; n=len(r)
        nl=G['n'][ix][sira]; nl=nl/np.maximum(np.linalg.norm(nl,axis=1,keepdims=True),1e-9); c4=np.concatenate([r[:,6:9],np.full((n,1),255)],1)
        B=[(np.pad(r[:,:3],((0,0),(0,1))).astype('<u2'),'POSITION',5123,'VEC3',8,True),(np.pad(np.round(nl*32767),((0,0),(0,1))).astype('<i2'),'NORMAL',5122,'VEC3',8,True),(c4.astype('u1'),'COLOR_0',5121,'VEC4',4,True),(r[:,9:13].astype('u1'),'_MAT',5121,'VEC4',4,True),(r[:,13:17].astype('u1'),'JOINTS_0',5121,'VEC4',4,False),(r[:,17:21].astype('u1'),'WEIGHTS_0',5121,'VEC4',4,True)]
        if G['uv'].any(): B.append((np.round(G['uv'][ix][sira]*65535).astype('<u2'),'TEXCOORD_0',5123,'VEC2',4,True))
        at={}
        for d,ad,ct,ty,st,no in B:
            bin_+=b'\0'*(-len(bin_)%4); bv.append(dict(buffer=0,byteOffset=len(bin_),byteLength=d.nbytes,byteStride=st,target=34962)); a=dict(bufferView=len(bv)-1,componentType=ct,count=n,type=ty)
            if no: a['normalized']=True
            if ad=='POSITION': a['min']=r[:,:3].min(0).tolist(); a['max']=r[:,:3].max(0).tolist()
            ac.append(a); at[ad]=len(ac)-1; bin_+=d.tobytes()
        fi=f.astype('<u2') if n<65536 else f.astype('<u4'); bin_+=b'\0'*(-len(bin_)%4); bv.append(dict(buffer=0,byteOffset=len(bin_),byteLength=fi.nbytes,target=34963)); ac.append(dict(bufferView=len(bv)-1,componentType=5123 if n<65536 else 5125,count=int(fi.size),type='SCALAR')); bin_+=fi.tobytes()
        nodes.append(dict(name=isim,mesh=mi,translation=[float(x) for x in lo],scale=[sc]*3,extras=dict(kemik=G['isim'],**(ek or {})))); mesh.append(dict(name=isim,primitives=[dict(attributes=at,indices=len(ac)-1)])); print('  ',isim,'üçgen',len(f),'köşe',n)
    bin_+=b'\0'*(-len(bin_)%4)
    j=dict(asset=dict(version='2.0',generator='yont'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=mesh,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bin_))])
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open(yol,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin_),0x004E4942)+bin_)
    print(yol.split('/')[-1],'KB',round((28+len(js)+len(bin_))/1024))
# --- koşum: gövdeye oturan örtü, kuşak, eyer
class Kosum:
    def __init__(s,Y,v,W,isim): 
        from scipy.spatial import cKDTree
        s.Y,s.v,s.W,s.isim,s.T=Y,v,W,isim,cKDTree(v)
    def agirlik(s,p): d,i=s.T.query(p,k=4); k=1/np.maximum(d,1e-3); k/=k.sum(1,keepdims=True); return (s.W[i]*k[...,None]).sum(1).astype(F)
    def isinla(s,o,d,R,ofs):
        """dışarıdan içeri yürür, yüzeyden ofs kadar dışarıda durur"""
        t=np.full(len(d),R,F)
        for _ in range(60): t=t-np.clip((s.Y.alan((o+d*t[:,None]).astype(F))-ofs)*.8,-.05,.12); t=np.maximum(t,0)
        return o+d*t[:,None]
    def kusak(s,M,c,e1,e2,R,en,renk,ofs=.012,kal=.012,n=40,mat=(.55,0,0),kenar=None,kat=1.,ac=(0,2*np.pi)):
        """c çevresinde e1-e2 düzleminde gövdeyi saran kayış; en: genişlik"""
        e1,e2=np.array(e1,float),np.array(e2,float); e1/=np.linalg.norm(e1); e2/=np.linalg.norm(e2); e3=np.cross(e1,e2); a=np.linspace(ac[0],ac[1],n+1); d=np.cos(a)[:,None]*e1+np.sin(a)[:,None]*e2; L=[]
        for h in (-1,1): L.append(s.isinla((np.array(c,float)+e3*h*en/2)[None].repeat(n+1,0),d,R,ofs))
        A_,B_=L; O=d; v=np.concatenate([A_,A_+O*kal,B_+O*kal,B_]).astype(F); e=np.tile(e3,(n+1,1)); no=np.concatenate([-e,O-e*.5,O+e*.5,e]).astype(F); no/=np.linalg.norm(no,axis=1,keepdims=True); f=[]
        for r in range(3):
            for i in range(n): p=r*(n+1)+i; f+=[[p,p+1,p+n+1],[p+1,p+n+2,p+n+1]]
        c1=np.tile(hexc(renk),(len(v),1)); M.kat(v,no,c1,np.tile(np.array(mat,F),(len(v),1)),s.agirlik(v),s.isim,np.array(f,np.int32))
        if kenar:
            for Q in (A_,B_): s.serit(M,Q+O*kal,.006,kenar)
        return (A_+B_)/2+O*kal
    def serit(s,M,P,r,renk,mat=(.3,1,0),yan=5):
        """nokta dizisi boyunca ince tüp (gövdeyle birlikte bükülür)"""
        P=np.asarray(P,float); T,U,B=cerceve(P); a=np.arange(yan)/yan*2*np.pi; v=(P[:,None]+r*(np.cos(a)[None,:,None]*U[:,None]+np.sin(a)[None,:,None]*B[:,None])).reshape(-1,3).astype(F); no=((v-P.repeat(yan,0))/r).astype(F); f=[]
        for i in range(len(P)-1):
            for k in range(yan): p,q=i*yan+k,i*yan+(k+1)%yan; f+=[[p,q,p+yan],[q,q+yan,p+yan]]
        f=np.array(f,np.int32); e=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); f=f[:,::-1] if (e*no[f[:,0]]).sum()<0 else f
        M.kat(v,no,np.tile(hexc(renk),(len(v),1)),np.tile(np.array(mat,F),(len(v),1)),s.agirlik(v),s.isim,f)
    def ortu(s,M,Mt,z0,z1,yc,A,ofs=.022,n=30,m=14,R=.9,kenar='#d9a441',puskul=None,uc=None):
        """sırttan yanlara inen örtü: uv.x yandan yana, uv.y önden arkaya. Mt: kenar ve püsküllerin gittiği ağ"""
        a=np.linspace(-A,A,n+1); P=np.zeros((m+1,n+1,3)); 
        for j in range(m+1):
            z=z0+(z1-z0)*j/m; o=np.array([0,yc(z) if callable(yc) else yc,z]); d=np.stack([np.sin(a),np.cos(a),0*a],1); q=s.isinla(o[None].repeat(n+1,0),d,R,ofs)
            for sg in (range(n//2,n+1),range(n//2,-1,-1)): # en geniş yerden sonra düz iner
                mx=0; g=None
                for i in sg:
                    if abs(q[i,0])>mx: mx=abs(q[i,0])
                    elif abs(a[i])>1.1: q[i,0]=np.sign(q[i,0] or 1)*(mx*.6+max(abs(q[i,0]),mx*.93)*.4)
            if uc: q[:,2]+=uc(np.abs(a)/A)*(1 if j==m else (j/m)**3)
            P[j]=q
        v=P.reshape(-1,3).astype(F); du=np.gradient(P,axis=1).reshape(-1,3); dv=np.gradient(P,axis=0).reshape(-1,3); no=np.cross(dv,du); no/=np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-9)
        if no[(m//2)*(n+1)+n//2][1]<0: no=-no
        f=[]
        for j in range(m):
            for i in range(n): p=j*(n+1)+i; f+=[[p,p+n+1,p+1],[p+1,p+n+1,p+n+2]]
        f=np.array(f,np.int32); e=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); f=f[:,::-1] if (e*no[f[:,0]]).sum()<0 else f
        uv=np.stack(np.meshgrid(np.linspace(.002,.998,m+1),np.linspace(.002,.998,n+1),indexing='ij'),-1).reshape(-1,2)[:,::-1].astype(F)
        M.kat(v,no.astype(F),np.ones((len(v),3),F),np.tile(np.array([.85,0,0,0],F),(len(v),1)),s.agirlik(v),s.isim,f,uv)
        for Q in (P[0],P[-1],P[:,0],P[:,-1]): s.serit(Mt,Q,.009,kenar)
        if puskul:
            for i in (0,n):
                for j in np.linspace(0,m,puskul[1]).astype(int): p=P[j,i]; L=puskul[2]; s.puskul(Mt,p,L,puskul[0],kenar)
        return P
    def puskul(s,M,p,L,renk,bas='#d9a441',r=.014):
        w=s.agirlik(np.array([p],F))[0]; kd={b:float(x) for b,x in zip(s.isim,w) if x>.02}
        tupag(M,[p,p+np.array([0,-L*.22,0]),p+np.array([0,-L*.6,0]),p+np.array([0,-L,0])],lambda t:r*(.75 if t<.25 else .55+.75*t),lambda t:bas if t<.22 else renk,kd,n=5,yan=5,mat=lambda t:(.35,1,0,0) if t<.22 else (.9,0,0,.5*t),ayna=False)
    def eyer(s,M,y,z,deri='#4a1c12',ust='#7a1f1a',altin='#d9a441',tas=None,en=.2,kemik='Back',on=.27,arka=.26,h=.2):
        """ağaç eyer: önde ve arkada kaş, ortada minder"""
        E=Yontu(s.Y.rig); E.elips((0,y-.035,z),(en,.045,.25),kemik,ust,.04,mat=(.75,0,0)); E.elips((en*.72,y-.055,z),(.07,.05,.2),kemik,ust,.05,mat=(.75,0,0)); E.koni((0,y+h*.45,z+on+.02),(en*.75,y-.08,z+on-.02),.034,.03,kemik,deri,.05,mat=(.5,0,0)); E.koni((0,y+h*.4,z+on),(0,y+h,z+on+.05),.034,.024,kemik,deri,.04,mat=(.5,0,0)); E.koni((0,y+h*.55,z-arka-.03),(en*.95,y-.06,z-arka+.02),.03,.03,kemik,deri,.06,mat=(.5,0,0))
        v,f=E.ag(.014,1100); n,C,Mm,A,W,isim=E.nitelik(v); M.kat(v,n,C*A[:,None],Mm,W,isim,f)
        kure(M,(0,y+h+.025,z+on+.055),.03,altin,kemik,(.3,1,0,0),7,False); tupag(M,[(-en*.98,y-.05,z-arka+.02),(-en*.6,y+h*.42,z-arka-.03),(0,y+h*.55+.03,z-arka-.04),(en*.6,y+h*.42,z-arka-.03),(en*.98,y-.05,z-arka+.02)],lambda t:.011,altin,kemik,18,5,(.3,1,0,0),ayna=False); tupag(M,[(-en*.78,y-.07,z+on-.01),(-en*.45,y+h*.25,z+on+.01),(0,y+h*.5,z+on+.055),(en*.45,y+h*.25,z+on+.01),(en*.78,y-.07,z+on-.01)],lambda t:.011,altin,kemik,18,5,(.3,1,0,0),ayna=False)
        if tas: kure(M,(0,y+h*.68,z+on+.075),.022,tas,kemik,(.1,0,.8,0),7,False,(1,1.3,.6))
