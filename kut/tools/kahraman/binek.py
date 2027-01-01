"""binek.py: bineklerin ortak kiti (at, ayı, kurt, geyik). İskelet oyundaki eski bineğinkidir; yürüyüş ve koşu klipleri olduğu gibi sürer.
Kürk ve yele gövdenin yüzünü izleyen tellerden kurulur (lif, kurk); koşum takımı gövdeye ışınla oturtulur (cember, yanag, sirt). Ölçü metre, +z baş, +x sol."""
from dev import *; from dusman import *; from malzeme import fbm; from giysi import tel
import importlib.util as iu
from scipy.ndimage import gaussian_filter as gF0, gaussian_filter1d as gF1; from scipy.interpolate import RegularGridInterpolator as RGI
KOK=os.path.dirname(os.path.abspath(__file__)); _sp=iu.spec_from_file_location('binrig',os.path.join(KOK,'..','yontu','rig.py')); _R=iu.module_from_spec(_sp); _sp.loader.exec_module(_R)
YENI=lambda k:{'Front':'On','Hind':'Ark'}.get(k.split('.')[0],k)+({'':'','Lower':'Alt','Ankle':'Bilek','Paw':'Toy'}[k.split('.')[1][1:]]+'.'+k.split('.')[1][0] if '.' in k else '') # Front.LLower -> OnAlt.L
def ESKI(k): # paket için ters çeviri
    if '.' not in k: return k
    a,y=k.split('.'); o='Front' if a[:2]=='On' else 'Hind' if a[:3]=='Ark' else None
    if o is None: return k
    return o+'.'+y+{'':'','Alt':'Lower','Bilek':'Ankle','Toy':'Paw'}[a[2:] if o=='Front' else a[3:]]
def kaynakglb(ad): p=os.path.join(KOK,'kaynak',ad+'.glb'); return p if os.path.exists(p) else os.path.join(KOK,'../../src/assets/models',ad+'.glb')
class Mo(Model): # ağırlık işlev olarak da verilebilir
    def ekle(s,ad,g,mat,W,*a,**k): return super().ekle(ad,g,mat,W(g[0]) if callable(W) else W,*a,**k)
gF=lambda a,s,**k:gF0(np.asarray(a,float),s,**{'mode':'nearest',**k})
def isina(T,O,D,uz=.7,son=np.nan): # O'dan D yönünde en dış yüzün uzaklığı (dışarıdan içeri ışın)
    O,D=np.broadcast_arrays(np.asarray(O,float),nrm(np.asarray(D,float))); s=O.shape[:-1]; o,d=O.reshape(-1,3),D.reshape(-1,3); r=np.full(len(o),son,float)
    for i in range(len(o)):
        k=T.ray_cast(Vector(o[i]+d[i]*uz),Vector(-d[i]),uz)
        if k[0] is not None: r[i]=uz-k[3]
    return r.reshape(s)
def dolgu(r): # boş ışınları komşudan doldur
    b=np.isnan(r)
    if b.any() and not b.all(): from scipy.ndimage import distance_transform_edt as E; j=E(b,return_distances=False,return_indices=True); r=r[tuple(j)]
    return np.nan_to_num(r,nan=.05)
class Uy: # koni/elips kısaltması: x>0 olan parça iki yana kurulur; '*' yan harfi
    def __init__(s,H): s.H=H
    def b(s,k): k=max(k,key=k.get) if isinstance(k,dict) else k; return k.replace('*','.L')
    def e(s,c,r,kem,k=.02,op=1,rot=(0,0,0)): s.H.el(c,r,s.b(kem),rot,k=k,op=op,sim=int(c[0]>.004)); return s
    def c(s,a,b,r1,r2,kem,k=.02,sx=1.,sy=1.,op=1): s.H.ko(a,b,r1,r2,s.b(kem),sx,sy,k=k,op=op,sim=int(max(a[0],b[0])>.004)); return s
    def t(s,P,r,kem,n=8,k=.05,sx=1.): # eğri boyunca; kem: [(pay,kemik)]
        Q=egri(np.asarray(P,float),n+1)[0]
        for i in range(n): t0,t1=i/n,(i+1)/n; s.c(Q[i],Q[i+1],r(t0),r(t1),next(b for a,b in reversed(kem) if (t0+t1)/2>=a),k,sx)
        return Q
class Binek(Dev):
    def __init__(s,ad,src,tohum=5,ek=()):
        M=Mo(ad); Dev.__init__(s,M,{},tohum); r,_=_R.rig(kaynakglb(src)); s.src=src; s.r={YENI(k):v for k,v in r.items() if k not in('Root','Saddle')}; HI=dict(Back=None,Ruff='Back',Head='Ruff',Jaw='Head',Tail0='Back',Tail1='Tail0',Tail2='Tail1')
        for k,u in HI.items(): M.kemik(k,u,s.r[k],s.r[k]+v3(0,-.05,.05))
        for o in ('On','Ark'):
            for y in ('.L','.R'):
                for i,e in enumerate(('','Alt','Bilek','Toy')): k=o+e+y; M.kemik(k,'Back' if i==0 else o+('','Alt','Bilek')[i-1]+y,s.r[k],s.r[k]+v3(0,-.05,0))
        for k,u,a,b in ek: M.kemik(k,u,a,b)
        s.sy=float(r['Saddle'][1]) if 'Saddle' in r else None
    # ---- ölçü
    def agacla(s,X,B,G0): s.X,s.B,s.G0=X,B,G0; s.T1=agac(*X.ag(9000,.014)); s.TB=agac(*B.ag(7000,.007)); s.T0=agac(*G0.ag(5000,.014))
    def sirtkur(s,cy,z0,z1,smax=1.3): # sırttan aşağı yay boyu ölçüsü
        ZT=np.linspace(z0,z1,72); ST=np.linspace(0,smax,90); f=np.linspace(0,1.75,44); TX=np.zeros((72,90)); TY=TX.copy()
        for i,z in enumerate(ZT): r=dolgu(isina(s.T0,(0,cy,z),np.stack([sin(f),cos(f),0*f],1))); x,y=sin(f)*r,cy+cos(f)*r; j=int(np.argmax(x)); x,y=np.r_[x[:j+1],x[j]],np.r_[y[:j+1],-.8]; l=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))]; TX[i]=np.interp(ST,l,x); TY[i]=np.interp(ST,l,y)
        TX,TY=gF(TX,(2,1)),gF(TY,(2,1)); s.FX,s.FY=RGI((ZT,ST),TX,bounds_error=False,fill_value=None),RGI((ZT,ST),TY,bounds_error=False,fill_value=None)
    def sirt(s,z,q,pay=.012,yan=1): # (z, sırttan yay) -> nokta
        z,q=np.broadcast_arrays(np.asarray(z,float),np.asarray(q,float)); a=np.stack([z,np.abs(q)],-1); b=a+[0,.01]; x,y,x2,y2=(F(e).reshape(z.shape) for F,e in ((s.FX,a),(s.FY,a),(s.FX,b),(s.FY,b))); n=np.stack([-(y2-y),x2-x],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; g=np.where(q<0,-1,1)*yan; return np.stack([(x+n[...,0]*pay)*g,y+n[...,1]*pay,z],-1)
    def cember(s,o,u,v,n=64,a0=0.,a1=TAU,pay=.010,T=None,uz=.8,yum=2.,md='wrap'): # o çevresinde u-v düzleminde gövdeyi saran eğri: açı u'dan v'ye
        a=np.linspace(a0,a1,n+1); D=np.cos(a)[:,None]*nrm(v3(*u))+np.sin(a)[:,None]*nrm(v3(*v)); r=dolgu(isina(T or s.T1,np.asarray(o,float),D,uz)); w=a1-a0>TAU-.01; r=np.r_[gF1(r[:-1],yum,mode='wrap'),0] if w else gF1(r,yum,mode='nearest'); r[-1]=r[0] if w else r[-1]; Q=np.asarray(o,float)+D*(r+pay)[:,None]; Tg=nrm(np.gradient(Q,axis=0)); 
        if w: Tg[0]=Tg[-1]=nrm(Q[1]-Q[-2])
        return Q,nrm(D-Tg*(D*Tg).sum(1,keepdims=True)),Tg
    def kayis(s,ad,Q,N,en,kal,mat,W,Tg=None,yog=1.2,aci=50,**k):
        T=nrm(np.gradient(Q,axis=0)) if Tg is None else Tg; g=serit(Q,N,np.cross(N,T),en,kal); return s.M.ekle(ad,g,mat,W,kes=False,aci=aci,yog=yog,**{**(dict(yari=en/2) if mat=='bant' else {}),**k})
    def yanag(s,L,yan=1,T=None,uz=.6,yum=1.2,pay=.02): # (nv,nu,2) [z,y] ızgarasını yandan gövdeye oturt
        L=np.asarray(L,float); O=np.stack([0*L[...,0],L[...,1],L[...,0]],-1); r=dolgu(isina(T or s.T1,O,v3(yan,0,0),uz)); r=gF(r,yum); pay=np.broadcast_to(pay,r.shape); return np.stack([(r+pay)*yan,L[...,1],L[...,0]],-1)
    def yuz_(s,q0,yo,X=None): # SDF izdüşümü
        q=np.asarray(q0,float).copy(); yo=nrm(np.asarray(yo,float)); X=X or s.X
        for _ in range(45): q=q-yo*np.clip(X.d(q.reshape(-1,3)).reshape(q.shape[:-1])[...,None],-.02,.05)*.9
        return q
    def yak(s,*ad,sade=None): # en yakın gövde köşesinin ağırlığı; sade: yalnız bu kemikler
        Vv=np.concatenate([s.p(a)['V'] for a in ad]); W={}
        for i,a in enumerate(ad):
            for k,w in s.p(a)['W']: W.setdefault(k,[np.zeros(len(s.p(b)['V'])) for b in ad])[i]+=w
        W={k:np.concatenate(v) for k,v in W.items()}
        if sade:
            t=sum((v for k,v in W.items() if k in sade),np.zeros(len(Vv))); m=t>.5; Vv=Vv[m]; W={k:v[m]/t[m] for k,v in W.items() if k in sade}
        T=cKDTree(Vv)
        def f(P): d,i=T.query(P,k=4); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); return [(k,(v[i]*w).sum(1)) for k,v in W.items()]
        return f
    def levha(s,ad,P,kal,mat,W,ic=None,kenar=True,yog=1.25,aci=55,**k): # ızgaradan levha; ic: içeride kalan nokta (yüz dışa baksın)
        g=izgara(P); n=vnor(g[0],g[1]); c=np.asarray(ic if ic is not None else (0,P[...,1].mean(),P[...,2].mean()),float); g=g if ((g[0]-c)*n).sum()>0 else (g[0],g[1][:,::-1],g[2]); g=(g[0],g[1],kenaroz(g[0],g[1])) if kenar else g; return s.M.ekle(ad,kalin(g,kal),mat,W,kes=False,aci=aci,yog=yog,**k)
    # ---- süs
    def madal(s,ad,p,n,ust,r,W,kub=.22,seg=28,mat='madalyon',yog=1.5,ikiz=False,dal=None,**k): # yuvarlak madalyon
        R=yoneR(n,ust); pr=[(.0001,kub),(.45,kub*.88),(.66,kub*.72),(.93,kub*.46),(1.,kub*.34),(1.,-.02)]; a=np.linspace(0,TAU,seg+1); X=np.stack([np.stack([sin(a)*q*(dal(a) if dal else 1.),cos(a)*q*(dal(a) if dal else 1.),0*a+h],1) for q,h in pr]); g=izgara(X,X[...,:2].copy()); n_=vnor(g[0],g[1]); g=g if n_[:seg*3,2].mean()>0 else (g[0],g[1][:,::-1],g[2]); return s.M.ekle(ad,tasi((g[0]*r,g[1],g[2]),R,p),mat,W,kes=False,aci=50,yog=yog,ikiz=ikiz,**k)
    def puskul(s,ad,L,ren,W,kap='bronz',n=9,ikiz=False,yog=.9,**k): # L: (yer, boy, yarıçap, yön) sarkan püskül
        G=[];K_=[]; rs=s.rs
        for p,b,r,*d in L:
            d=nrm(v3(*(d[0] if d else (0,-1,0)))); p=np.asarray(p,float); R=yoneR(d,(0,0,1)); K_.append(tasi(torna([(.0001,-r*.9),(r*.55,-r*.8),(r*.62,-r*.2),(r*.95,.0),(r*1.05,r*.55),(r*.86,r*1.2),(.0001,r*1.2)],10),R@don(90),p))
            for i in range(n): a=i*TAU/n+rs.rand()*.5; q=R[:,0]*cos(a)+R[:,1]*sin(a); G.append(tel(p+d*r*1.0+q*r*.5,nrm(d+q*.16+rs.randn(3)*.03),q,b*(.85+.3*rs.rand()),r*.42,.0,4,.02))
        s.M.ekle(ad+'k',birlestir(K_),kap,W,kes=False,aci=60,yog=1.2,ikiz=ikiz); return s.M.ekle(ad,birlestir(G),'kil',W,kes=False,aci=180,yog=yog,ikiz=ikiz,**{**ren,**k})
    def halka(s,ad,p,n,r,k,W,mat='bronz',**mp): R=yoneR(n); a=np.linspace(0,TAU,17); return s.M.ekle(ad,tup(np.asarray(p,float)+(np.stack([sin(a)*r,cos(a)*r,0*a],1)@R.T),[k],7,None,b0=R[:,2],kapak=False),mat,W,kes=False,aci=60,yog=1.2,**mp)
    # ---- kıl
    def lif(s,P0,D0,boy,gen,n=6,yer=.30,pay=.006,X=None,kab=.35,rasg=.05,nor=.62,son=.10,N0=None,itin=1.): # gövdeyi izleyen tutamlar: (V,F,A,normal,kök sırası)
        rs=s.rs; m=len(P0); P=np.asarray(P0,float).copy(); D=nrm(np.asarray(D0,float)); boy=np.broadcast_to(boy,(m,)); gen=np.broadcast_to(gen,(m,)); Q=[P.copy()]; YN=[]; f1,f2=rs.rand(m)*TAU,rs.randn(m)
        for i in range(n):
            y=yer if np.ndim(yer)==0 else yer[min(i,len(yer)-1)]; D=nrm(D+v3(0,-1,0)*y+rs.randn(m,3)*rasg); P=P+D*(boy/n)[:,None]
            if X is not None: d=X.d(P); e=X.egim(P); k=np.clip(pay*(1 if i<n-1 else .6)-d,0,.05); P=P+e*(k*itin)[:,None]; D=nrm(P-Q[-1])
            Q.append(P.copy())
        Q=np.stack(Q,1); T=nrm(np.gradient(Q,axis=1)); NN=(X.egim(Q.reshape(-1,3)).reshape(Q.shape) if X is not None else np.broadcast_to((np.asarray(N0,float) if N0 is not None else v3(0,1,0))[...,None,:] if N0 is not None and np.ndim(N0)==2 else v3(0,1,0),Q.shape)); S=nrm(np.cross(T,NN)); U=nrm(np.cross(S,T)); t=np.linspace(0,1,n+1); w=gen[:,None]*np.interp(t,[0,.12,.35,.70,.90,1.],[.45,.85,1.,.78,.42,son])[None]
        V=np.stack([Q-S*w[...,None],Q+U*(w*kab)[...,None],Q+S*w[...,None]],2); no=np.stack([U-S*.55,U,U+S*.55],2); no=nrm(nrm(no)*(1-nor)+NN[:,:,None]*nor+T[:,:,None]*.10); A=np.stack([np.broadcast_to(np.arange(m)[:,None,None]*.371+np.array([-.10,0,.10]),V.shape[:3]),np.broadcast_to(t[None,:,None],V.shape[:3])],-1); I=np.arange(m*(n+1)*3).reshape(m,n+1,3); F=[]
        for k in (0,1): a,b,c,d=I[:,:-1,k],I[:,:-1,k+1],I[:,1:,k+1],I[:,1:,k]; F+=[np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]
        V,F=V.reshape(-1,3),np.concatenate(F); no=no.reshape(-1,3); q=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); F=F if (q*no[F[:,0]]).sum()>0 else F[:,::-1]; return (V,F,A.reshape(-1,2)),no,np.repeat(np.arange(m),(n+1)*3),Q
    def kil(s,ad,L,W,yog=.8,**mp): # lif çıktılarını tek parça yap; W: köşe ağırlık işlevi ya da liste
        g=birlestir([l[0] for l in L]); return s.M.ekle(ad,g,'kilb',W,kes=False,aci=180,yog=yog,nor=np.concatenate([l[1] for l in L]),aomin=mp.pop('aomin',.42),**mp)
    def serp(s,H,n,maske,hh=.012,hedef=26000): # gövde yüzüne ağırlıklı serpme: yer, normal
        V,F=H.ag(hedef,hh); N=vnor(V,F); ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1); c=V[F].mean(1); ar=ar*np.maximum(maske(c,nrm(N[F].mean(1))),0); i=s.rs.choice(len(F),n,p=ar/ar.sum()); b=s.rs.dirichlet((1,1,1),n); return (V[F[i]]*b[...,None]).sum(1),nrm((N[F[i]]*b[...,None]).sum(1))
    def kurk(s,ad,H,n,boy,gen,yon,maske,W,hh=.012,yog=.8,kab=.30,rasg=.16,sark=.10,m=3,nor=.70,gom=.004,yay=(.75,.5),egr=-.10,**mp): # kısa kürk telleri: yön işlevi yon(P,N); m bölüm
        rs=s.rs; P,N=s.serp(H,n,maske,hh); d=nrm(yon(P,N)); d=nrm(d+rs.randn(n,3)*rasg); d=nrm(d-N*(d*N).sum(1)[:,None]); b=boy(P)*(yay[0]+yay[1]*rs.rand(n)); g_=(gen(P) if callable(gen) else gen)*(.7+.6*rs.rand(n)); D=nrm(d+N*(kab*(.7+.6*rs.rand(n)))[:,None]); t=np.linspace(0,1,m+1)[None,:,None]; P0=P-N*gom; Q=P0[:,None]+D[:,None]*b[:,None,None]*t+v3(0,-1,0)*sark*b[:,None,None]*t**2+N[:,None]*(egr*b)[:,None,None]*t**1.8
        T=nrm(np.gradient(Q,axis=1)); S=nrm(np.cross(T,N[:,None])+1e-9); w=g_[:,None]*np.interp(t[0,:,0],[0,.30,.62,1.],[.35,1.,.78,.0])[None]; VL,VR=Q[:,:-1]-S[:,:-1]*w[:,:-1,None],Q[:,:-1]+S[:,:-1]*w[:,:-1,None]; V=np.concatenate([VL,VR,Q[:,-1:]],1); U=nrm(np.cross(S,T)); NL=nrm((U-S*.45)*(1-nor)+N[:,None]*nor+T*.12); NR=nrm((U+S*.45)*(1-nor)+N[:,None]*nor+T*.12); no=np.concatenate([NL[:,:-1],NR[:,:-1],nrm(U*(1-nor)+N[:,None]*nor+T*.15)[:,-1:]],1); I=np.arange(n)[:,None]*(2*m+1); F=[]
        for i in range(m-1): F+=[np.concatenate([I+i,I+i+m,I+i+1],1),np.concatenate([I+i+m,I+i+m+1,I+i+1],1)]
        F.append(np.concatenate([I+m-1,I+2*m-1,I+2*m],1)); V=V.reshape(-1,3); no=no.reshape(-1,3); F=np.concatenate(F); q=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); F=F if (q*no[F[:,0]]).sum()>0 else F[:,::-1]; tt=t[0,:,0]; r=rs.rand(n)[:,None]*7; A=np.stack([np.concatenate([np.repeat(r,m,1),np.repeat(r+.18,m,1),r+.09],1),np.broadcast_to(np.r_[tt[:-1],tt[:-1],1.],(n,2*m+1))],-1).reshape(-1,2)
        return s.M.ekle(ad,(V,F,A),'kilb',W(np.repeat(P,2*m+1,0)) if callable(W) else W,kes=False,aci=180,yog=yog,nor=no,aomin=mp.pop('aomin',.45),**mp)
    # ---- eyer örtüsü, eyer
    def ortu(s,ad,z0,z1,boy,pay,W,uc=lambda u:0*u,nv=44,nu=72,n=2000,ac=.05,kiv=.018,kd=30,t0=.0,mat='pelerin2',orta=.5,kat=.22,**mp): # iki yana sarkan kumaş: z0 ön, z1 arka
        for yan,e in ((1,'L'),(-1,'R')): v=np.linspace(0,1,nv)[:,None]; u=np.linspace(0,1,nu)[None]; z=z0+(z1-z0)*u; q=t0+v*(boy-t0); k=ss(q,kat,boy); P=s.sirt(z,q,pay); fo=sin(u*kd+v*1.6)*.55+sin(u*kd*1.8+2+v*2.)*.30; P[...,0]+=k*(ac+kiv*fo); P[...,2]+=k*kiv*.5*cos(u*kd+v*1.6); P[...,0]*=yan; Q=1-v-uc(u); L=abs(z1-z0); kumas(s,ad+e,P,Q,n,W,mat=mat,Ar=np.stack([np.broadcast_to((u-orta)*L,P.shape[:2]),np.broadcast_to(q,P.shape[:2])],-1),boy=boy,gen=(L/2,L/2),**{**dict(yog=1.),**mp})
    def eyerkol(s,ad,z0,z1,q0,q1,pay,mat='zirhli',**k): # eyerin iki yanındaki kösele etek
        for yan,e in ((1,'L'),(-1,'R')): v=np.linspace(0,1,13)[:,None]; u=np.linspace(-1,1,13)[None]; w=np.interp(v,[0,.25,.6,.85,1.],[.80,.95,1.,.86,.40]); P=s.sirt((z0+z1)/2+u*w*(z1-z0)/2,q0+(q1-q0)*(v-.05*(1-np.abs(u))*0),pay,yan); s.levha(ad+e,P,.006,mat,'Back',ic=(0,1.,(z0+z1)/2),**k)
    def eyer(s,z,y,en=.17,on=.20,arka=.20,yon=.16,yar=.14,deri=None,kt='bronz',W='Back',yast=None): # bozkır eyeri: yüksek ön ve arka kaş, deri oturak, altın çember. y: sırtın üst yüzü
        E=Heykel(.03); E.ko((.030,y+.020,z+on),(en,y-.085,z+on-.01),.030,.026,W,sim=1).ko((.030,y+.020,z-arka),(en+.02,y-.090,z-arka),.032,.026,W,sim=1).el((0,y+.022,z),(en,.044,on+.05),W,k=.05); E.ko((-.055,y+.06,z+on+.02),(.055,y+.06,z+on+.02),.032,.032,W,1.,2.2,k=.05).ko((0,y+.08,z+on+.03),(0,y+yon,z+on+.065),.040,.030,W,1.25,.8,k=.04).ko((-.11,y+.075,z-arka-.025),(.11,y+.075,z-arka-.025),.030,.030,W,1.,yar/.055,k=.05); E.el((0,y+.115,z),(en*.86,.062,on*.95),W,k=.03,op=-1); s.M.heykel('eyer',E,1700,'zirhli',hh=.009,dt=.005,yog=1.2,taban='deri',kt=kt,**(deri or {})); 
        a=np.linspace(-1,1,13); K_=[tup(np.stack([a*.120,y+.075+yar*.92*np.sqrt(1-(a*.93)**2)**.9,0*a+z-arka-.040],1),[.012],8,26),tup(np.stack([a*.070,y+.070+(yon-.03)*np.sqrt(1-(a*.95)**2),0*a+z+on+.045],1),[.011],8,24)]; s.M.ekle('eyerkas',birlestir(K_),kt,W,kes=False,aci=180,yog=1.2); s.M.ekle('eyertopuz',tasi(torna([(.0001,.050),(.016,.046),(.027,.030),(.029,.016),(.022,.004),(.026,-.004),(.030,-.012),(.022,-.02)],14),don(12),(0,y+yon,z+on+.070)),kt,W,kes=False,aci=60,yog=1.3)
    # ---- göz
    def gozler(s,L,ic,dis,guc=.0,ir=.78,kap='#0d0908',ust=.40,alt=-.62,pay=1.16): # L: (merkez, dönme(3x3), yarıçap) sol; sağ aynadan
        gz=[]; 
        for c,R,r in L: gz+=[(v3(*c),R,r),(v3(*c)*[-1,1,1],np.diag([-1,1,1.])@R@np.diag([-1,1,1.]),r)]
        s.M.ekle('goz',birlestir([kure(c,(r,)*3,18,12) for c,R,r in gz]),'kurtgoz','Head',kes=False,aci=180,yog=2.4,gz=gz,guc=guc,ic=ic,dis=dis,ir=ir); K_=[]
        for i,(c,R,r) in enumerate(gz):
            g=kure((0,0,0),(r*pay,)*3,26,18); q=g[0][g[1]].mean(1)/(r*pay); x=1 if i%2==0 else -1
            for t in (q[:,1]-ust-.12*q[:,0]*x*-1>0,-q[:,1]+alt>0): K_.append((g[0]@np.asarray(R).T+c,g[1][t&(q[:,2]>-.35)],np.zeros((len(g[0]),2))))
        s.M.ekle('gozkapak',birlestir(K_),'siyah','Head',kes=False,aci=180,yog=1.4,renk=kap,pr=.42)
    def gozbul(s,y,z,r,cik): # göz merkezi: yan yüzden r-cik kadar içeride
        x=float(isina(s.TB,(0,y,z),(1,0,0),.3)); return v3((x if x==x else .08)+cik-r,y,z)
    def gozkapagi(s,c,R,r,mat='donu',en=.17,ust=.66,alt=.56,**mp): # göz çevresinde badem kapak kıvrımı
        R=np.asarray(R,float); L=[]
        for h,k in ((ust,1.),(-alt,.8)): a=np.linspace(-pi/2,pi/2,13); q=np.stack([np.sin(a)*1.10,np.cos(a)*h*1.12-.02*np.sign(h),0*a],1); q[:,2]=np.sqrt(np.clip(1.16-q[:,0]**2-q[:,1]**2,.02,None)); L.append(tup(c+(q*r)@R.T,[r*.09*k,r*en*k,r*en*1.1*k,r*en*k,r*.09*k],7,None))
        return s.M.ekle('gozkenar',birlestir(L),mat,'Head',ikiz=True,kes=False,aci=180,yog=2.,**mp)
    def bitir(s,o,goz): d=f"{os.environ['CIKTI']}/{s.M.ad}"; os.makedirs(d,exist_ok=True); json.dump({k[0]:ESKI(k[0]) for k in s.M.K},open(d+'/esad.json','w')); Dev.bitir(s,o,goz); print(s.M.ad,'parça',len(s.M.PR),'üçgen',sum(len(p['F'])*(2 if p['ikiz'] else 1) for p in s.M.PR)); print(' '.join(f"{p['ad']}:{len(p['F'])*(2 if p['ikiz'] else 1)}" for p in sorted(s.M.PR,key=lambda p:-len(p['F']))[:14]))
def kuskus(H,on,x,uz,diz,bil,ay,r,om,k0m=.08,rot=0.,toy=True): # atgil/geyikgil bacak: om omuz yarıçapları, r (üst,diz,alt,bilek,topuk)
    Y=Uy(H); k0,k1,k2,k3=on+'.L',on+'Alt.L',on+'Bilek.L',on+'Toy.L'; o=on=='On'
    Y.e((x*.92,uz[0]+.02,uz[1]),om,'Back' if o else k0,k=k0m,rot=(rot,0,0)); Y.c((x,uz[0]-.12,uz[1]),(x,*diz),r[0],r[1],k0,k=.06); Y.c((x,*diz),(x,*bil),r[1]*.98,r[2],k1,k=.035); Y.e((x,bil[0],bil[1]+(.008 if o else -.010)),(r[2]*1.22,r[2]*1.45,r[2]*1.28),k1,k=.025)
    Y.c((x,*bil),(x,.17,ay[1]-.012),r[3],r[3]*.88,k2,k=.025); Y.c((x,bil[0]-.04,bil[1]-.034),(x,.19,ay[1]-.045),.015,.018,k2,k=.018); Y.e((x,.155,ay[1]-.008),(r[4],r[4]*1.05,r[4]*1.1),k3,k=.022); Y.c((x,.135,ay[1]),(x,.080,ay[1]+.025),r[4]*.95,r[4]*1.20,k3,k=.02)
def toynak_(x,z,r=1.,catal=False): # tek ya da çatal toynak
    f=lambda a,v,q:q*(1+.10*np.maximum(cos(a),0)-.05*np.maximum(-cos(a),0)-(.10 if not catal else 0.)*(np.abs(np.abs(a-pi)%TAU)<.16)*(v<.7)-(.42 if catal else 0.)*np.exp(-((np.abs((a+pi)%TAU-pi))/.10)**2)); return tasi(torna([(.0001,.004),(.066*r,.004),(.075*r,.010),(.074*r,.020),(.071*r,.024),(.069*r,.050),(.060*r,.085),(.050*r,.108),(.036*r,.116),(.0001,.118)],24,1.06,dal=f),don(-9),(x,.0,z+.035))
def yaprak(en,boy,n=9): # ucu sivri levha biçimi: (nv,nu,2) yerel (yan, aşağı) ızgara
    v=np.linspace(0,1,n)[:,None]; u=np.linspace(-1,1,7)[None]; w=en*np.interp(v,[0,.10,.45,.75,.93,1.],[.80,.96,1.,.78,.32,.02]); return np.stack([u*w,np.broadcast_to(v*boy,(n,7))],-1)
