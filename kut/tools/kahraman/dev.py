"""Dev gövdeli bosslar için ortak giydirme: ../onder'deki özgün gövde kurulur, üstüne yırtık bez, kürk, zincir, diken eklenir. Dokular kahramanlarınki gibi 2048 pişer."""
import types, json
from bey import *; from giysi import Kisi
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','onder'))
def ac(eski,yeni,deg=()): # ../onder/<eski>.py çalışır, model <yeni> adıyla açık kalır
    t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','onder',eski+'.py')).read().replace("Model('%s')"%eski,"Model('%s')"%yeni).replace('M.kaydet()','')
    for a,b in deg: assert a in t,a; t=t.replace(a,b)
    G={'__name__':'dev'}; exec(compile(t,eski,'exec'),G); return Dev(G['M'],G)
class Dev:
    def __init__(s,M,G,tohum=5): s.M,s.G=M,G; s.rs=np.random.RandomState(tohum); s.k=types.SimpleNamespace(M=M,rs=s.rs)
    def degis(s,**k): # malzeme adı değiştir
        for q in s.M.PR: q['mat']=k.get(q['mat'],q['mat'])
    def p(s,ad): return next(q for q in s.M.PR if q['ad']==ad)
    def sil(s,*ad): s.M.PR[:]=[q for q in s.M.PR if q['ad'] not in ad]
    def bez(s,ad,P0,N0,boy,W,ac=.10,sal=0.,dal=.02,kd=3.,gen=0.,nv=44,n=1100,mat='pelerin2',kesik=(),tirtik=1.,faz=0.,asagi=(0,-1,0),yog=1.1,**mp): # asılı yırtık bez: P0 üst kenar (nu,3), N0 dış yön
        P0,N0=np.asarray(P0,float),nrm(np.asarray(N0,float)); nu=len(P0); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))]; g0=L[-1]/2; x0=L-g0; c=P0.mean(0); v=np.linspace(0,1,nv)[:,None]; u=np.linspace(0,1,nu)[None]
        kv=dal*v**.7*(sin(u*TAU*kd+faz+.9*v)+.4*sin(u*TAU*kd*2.3+faz*2+1.7*v)); X=P0[None]+np.asarray(asagi,float)*(v*boy)[...,None]+N0[None]*(ac*v+sal*sin(pi*v)+kv)[...,None]+(P0-c)[None]*v3(1,0,1)*(gen*v)[...,None]
        Ar=np.stack([x0[None]*(1+gen*v),np.broadcast_to(v*boy,(nv,nu))],-1).reshape(-1,2); x,y=Ar.T; n1=.030*sin(x*21+.4+faz)+.022*sin(x*47+1.+faz)+.014*sin(x*103+2.)+.010*np.abs(sin(x*160)); q=boy-.05-tirtik*n1-y
        for a,h,wd in kesik: k=(y-(boy-h))/h; q=np.minimum(q,np.where(k>0,np.abs(x-a-.012*sin(y*30))-wd*np.maximum(k,0)**1.4,np.hypot(x-a,y-(boy-h))))
        V=X.reshape(-1,3); i=np.arange(nu*nv).reshape(nv,nu); f=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3)]); Nn=vnor(V,f)
        if (Nn*np.repeat(N0[None],nv,0).reshape(-1,3)).sum()<0: f=f[:,::-1]; Nn=-Nn
        P,f_,Np,A2=dilimle(V,f,q,Nn,np.c_[Ar,0*x]); a,b=seyrek(P,f_,n); dd,ii=cKDTree(P).query(a,k=3); wq=1/np.maximum(dd,1e-6); wq/=wq.sum(1,keepdims=True); Aa=(A2[ii]*wq[...,None]).sum(1)[:,:2]; kb=np.clip(Aa[:,1]/boy,0,1)
        return s.M.ekle(ad,(a,b,Aa),mat,W(a,kb) if callable(W) else W,aci=180,hi=(P,nrm(Np)),yog=yog,kes=False,boy=boy,gen=(g0,g0*(1+gen)),**mp)
    def etekw(s,a,kb,y0=.92,y1=.55,k=.8): t=ss(a[:,1],y0,y1)*k; q=ss(a[:,0],-.06,.06); return [('Hips',1-t),('Thigh.L',t*q),('Thigh.R',t*(1-q))]
    def yakin(s,ad): # gövde parçasının deri ağırlığını en yakın köşeden al
        p=s.p(ad); T=cKDTree(p['V']); return lambda P:(lambda i:[(k,w[i]) for k,w in p['W']])(T.query(P)[1])
    def post(s,ad,kay,m,pay,n,boy,gen,yon,mat,zmat,W=None,**k): # gövde parçasının üstüne kürk örtü
        p=s.p(kay); v,f=yumusat(p['V'],p['F'],3),p['F']; v=v+vnor(v,f)*pay; b=kes(v,f,m(v))[:2]; Kisi.kurk(s.k,ad,*b,n,boy,gen,W or s.yakin(kay),yon,mat=mat,zmat=zmat,**k)
    def disa(s,adlar,govde='beden',pay=.018,y0=-9,y1=9): # asılı parçayı gövdenin dışında tut (eksenden dışa ışın)
        g=s.p(govde); kw=sum([w for k,w in g['W'] if k[:5] in('Upper','Forea','Hand.')],np.zeros(len(g['V']))); I=Isin([(g['V'],g['F'][kw[g['F']].max(1)<.35])])
        def it(V):
            V=V.copy(); m=(V[:,1]>y0)&(V[:,1]<y1); th=np.arctan2(V[m,0],V[m,2]); r=np.hypot(V[m,0],V[m,2]); R=I.r(th,V[m,1],son=0.,uz=.85)+pay; k=np.where(np.isfinite(R),np.maximum(R/np.maximum(r,1e-6),1.),1.); V[m]*=np.stack([k,np.ones(len(k)),k],1); return V
        for q in s.M.PR:
            if any(q['ad'].startswith(a) for a in adlar): q['V']=it(q['V']); q['hi']=q['hi'] and (it(q['hi'][0]),q['hi'][1])
    def goz(s,k=.80,geri=.004,kapak=None,ust=.30,alt=-.62,eg=.32,parca='goz'): # gözü küçült, göz kapağı ekle: iri ışıklı gözün oyuncak hâlini alır
        for p in [q for q in s.M.PR if q['ad'].startswith(parca) and 'gz' in q['mp']]:
            V=p['V']; L=[]; ke=[(q_,float(np.mean(w_))) for q_,w_ in p['W']]
            for o,R,sc in p['mp']['gz']:
                o=np.asarray(o); R=np.asarray(R); m=np.linalg.norm(V-o,axis=1)<.03*sc; V[m]=o+(V[m]-o)*k-R[:,2]*geri*sc; c=o-R[:,2]*geri*sc; sx=np.sign((o@R)[0]-np.mean([(np.asarray(g[0])@R)[0] for g in p['mp']['gz']]))
                g=kure((0,0,0),np.array([.0185,.0150,.0168])*sc,16,12); 
                for y0,y in ((ust,1),(alt,-1)): # üst kapak kaşa doğru eğik, alt kapak
                    q=g[0][g[1]].mean(1)/(.0165*sc); t=(q[:,1]-y0-(eg*sx*q[:,0]*(y>0)))*y>0; L.append(tasi((g[0],g[1][t&(q[:,2]>-.35)]),R,c))
            p['V']=V; kp=birlestir([(a,b,np.zeros((len(a),2))) for a,b,*_ in L]); s.M.ekle('kapak_'+p['ad'],kp,kapak or 'kemik',ke,aci=180,yog=1.6,kes=False,ikiz=p['ikiz'],dil=0)
    def bitir(s,o,goz): d=f"{os.environ['CIKTI']}/{s.M.ad}"; os.makedirs(d,exist_ok=True); json.dump(dict(o=list(map(float,o)),goz=list(map(float,goz))),open(d+'/bilek.json','w')); s.M.kaydet()
def yay_(a0,a1,n,r,y,ez=1.,z=0.): a=np.linspace(a0,a1,n); return np.stack([sin(a)*r,np.broadcast_to(y,a.shape),cos(a)*r*ez+z],1),np.stack([sin(a),0*a,cos(a)/ez],1)
def orgu_(M,ad,pts,r,n,tur,W,mat='halat',**k): # iki kollu halat / saç örgüsü
    Q,Tg,_=egri(np.asarray(pts,float),n); L=[]; rr=np.interp(np.linspace(0,1,len(Q)),np.linspace(0,1,np.size(r)),np.atleast_1d(r))
    for f in (0,pi): u=np.linspace(0,1,len(Q))*tur*TAU+f; B=nrm(np.cross(Tg,v3(.02,1,.01))); N_=np.cross(B,Tg); L.append(tup(Q+(B*cos(u)[:,None]+N_*sin(u)[:,None])*(rr*.55)[:,None],rr*.72,6,None,b0=(0,1,0)))
    return M.ekle(ad,birlestir(L),mat,W,kes=False,aci=70,**{**dict(yog=.8),**k})
def kelle_(M,ad,p,R,s,W,n=420,mat='kemik',**k): # insan kafatası (yerel +z yüz), alt çene ve dişler dahil
    H=Heykel(.01); T=lambda q:np.asarray(p,float)+np.asarray(R)@(np.asarray(q,float)*s); b=W if isinstance(W,str) else W[0][0]; E=lambda c,r,op=1,kk=.016,by=0:H._ek(0,T(c),R,np.asarray(r,float)*s,b,kk*s,op,0,by)
    E((0,.028,-.012),(.066,.066,.080)); E((0,-.030,.034),(.042,.040,.038)); [E((x*.040,-.006,.050),(.020,.014,.022)) for x in (1,-1)]; E((0,-.074,.036),(.036,.014,.032)); [E((x*.040,-.060,.004),(.012,.026,.018)) for x in (1,-1)]
    [E((x*.025,.004,.068),(.0185,.0170,.026),-1,.005,1) for x in (1,-1)]; E((0,-.022,.078),(.008,.013,.016),-1,.004,1); E((0,-.058,.072),(.030,.0035,.022),-1,.003,1); [E((x,-.058,.074),(.0022,.014,.012),-1,.002,1) for x in (-.021,-.0105,0,.0105,.021)]
    return M.heykel(ad,H,n,mat,hh=max(.0042,.0042*s),yog=1.3,dt=.004,**{**dict(koyu='#4a3826',renk='#cdbb95'),**k})
def omuzkat(a,b,i,s=1,g=1.,ac=1.22,t0=-.10,ad=.17,bo=.27,r0=.165,kub=.0): # kalın kol üstüne bindirmeli levha (sol; s=-1 sağ)
    a,b=np.asarray(a,float),np.asarray(b,float); d=nrm(b-a); R=yoneR(d,(0,0,1)); LN=np.linalg.norm(b-a)
    def f(u,v): t=t0+ad*i+bo*v; an=(u-.5)*pi*ac; r=g*(r0+.045*sin(np.clip((i+.7)/3.2,0,1)*pi)+.026*v-.010*i); r=r*(np.sqrt(np.clip(1-((1-v)*kub)**2.4,.03,1)) if i==0 else 1.); q=a+d*(t*LN)[...,None]+R[:,1]*(sin(an)*r*1.04)[...,None]+R[:,0]*(cos(an)*r)[...,None]; return q[...,0]*s,q[...,1],q[...,2]
    return f
def omuzluk(D,a,b,n,s,mats,W,kal=.012,by=.0085,bm='bronz',tepe=None,**k): # n katlı omuzluk; tepe: [(u,v,kat,boy,r)] dikenler
    e='.L' if s>0 else '.R'
    for i in range(n): D.k.levhalar=None; Kisi.levhalar(D.k,'omuz%s%d_'%(e[1],i),[(omuzkat(a,b,i,s,**k),22,7,kal)],'zirhli',W(i,e),yog=1.3,aci=60,biye_=(by,bm,30),**mats[min(i,len(mats)-1)])
    if tepe:
        L=[]
        for u,v,i,bo,r in tepe: f=omuzkat(a,b,i,s,**k); p=v3(*[float(x) for x in f(np.float64(u),np.float64(v))]); q=v3(*[float(x) for x in f(np.float64(u+.03),np.float64(v))])-p; w=v3(*[float(x) for x in f(np.float64(u),np.float64(v+.05))])-p; n_=nrm(np.cross(q,w)); n_=n_*np.sign(n_@(p-np.asarray(b)*v3(s,1,1))); L.append(tup(np.array([p-n_*.02,p+n_*bo*.4+v3(0,bo*.05,0),p+n_*bo*.75+v3(0,bo*.25,0),p+n_*bo*.92+v3(0,bo*.55,0)]),np.interp(np.linspace(0,1,14),[0,.25,1],[r,r*.85,.003]),9,14))
        D.M.ekle('omuzdis'+e[1],birlestir(L),'devdis',W(0,e),kes=False,aci=60,yog=1.)
def agdan(yol,H,i=0,kay=(0,0,0),don_=None): # coz.mjs çıktısı: eski modelin ağı, ağırlığı, kemikleri; boyu H metre olur, ayak y=0
    o=json.load(open(yol))[i]; P=np.array(o['P']).reshape(-1,3); y0,y1=P[:,1].min(),P[:,1].max(); s=H/(y1-y0); f=lambda p:(np.asarray(p,float)-[0,y0,0])*s+kay; F=np.array(o['I']).reshape(-1,3); J_=np.array(o['J']).reshape(-1,4); W=np.array(o['W'],float).reshape(-1,4); W/=W.sum(1,keepdims=True)
    B=[dict(ad=b['name'],ust=b['parent'],a=f(b['head']),y=np.array(b['y'])/max(np.linalg.norm(b['y']),1e-9)) for b in o['bones']]; w=np.zeros((len(P),len(B))); [np.add.at(w,(np.arange(len(P)),J_[:,k]),W[:,k]) for k in range(4)]; return f(P),F,w,B,np.array(o['N']).reshape(-1,3)
def kabuk(V,F,c,pay,te,ee,sig=2.2,uz=1.3,nt=120,ne=70): # gövdeyi merkezden dışa ışınla saran kumaş kabuğu: (ne,nt,3) ızgara, açılar te=(t0,t1) ee=(üst,alt) derece
    from mathutils import Vector; from scipy.ndimage import gaussian_filter as gf, maximum_filter as mf
    T=agac(V,F); th=np.radians(np.linspace(*te,nt)); el=np.radians(np.linspace(*ee,ne)); c=np.asarray(c,float); d=np.stack([np.sin(th)[None]*np.cos(el)[:,None],np.broadcast_to(np.sin(el)[:,None],(ne,nt)),np.cos(th)[None]*np.cos(el)[:,None]],-1); r=np.zeros((ne,nt))
    for i in range(ne):
        for j in range(nt): q=Vector(d[i,j]); k=T.ray_cast(Vector(c)+q*uz,-q,uz); r[i,j]=uz-k[3] if k[0] is not None else .02
    md=['nearest','wrap' if abs(te[1]-te[0])>359 else 'nearest']; r=np.maximum(gf(mf(r,(5,5),mode=md),sig,mode=md),0)+pay; return c+d*r[...,None],np.degrees(th),np.degrees(el)
def kumas(D,ad,X,q,n,W,mat='pelerin2',kapali=True,Ar=None,yog=1.1,boy=1.,gen=(.5,.5),**mp): # ızgaradan (nv,nu,3) q>0 kalan kumaş parçası; Ar (enine, boyuna) metre
    nv,nu=X.shape[:2]; V=X.reshape(-1,3); i=np.arange(nu*nv).reshape(nv,nu); f=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3)]); f=f[np.linalg.norm(np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]),axis=1)>1e-9]; Nn=vnor(V,f); c=V.mean(0)
    if (Nn*(V-c)).sum()<0: f=f[:,::-1]; Nn=-Nn
    if Ar is None: v,u=np.mgrid[0:1:nv*1j,-.5:.5:nu*1j]; Ar=np.stack([u*gen[0]*2,v*boy],-1)
    Ar=np.asarray(Ar).reshape(-1,2); P,f_,Np,A2=dilimle(V,f,np.asarray(q,float).ravel(),Nn,np.c_[Ar,0*Ar[:,0]]); a,b=seyrek(P,f_,n); dd,ii=cKDTree(P).query(a,k=3); wq=1/np.maximum(dd,1e-6); wq/=wq.sum(1,keepdims=True); Aa=(A2[ii]*wq[...,None]).sum(1)[:,:2]
    return D.M.ekle(ad,(a,b,Aa),mat,W(a) if callable(W) else W,aci=180,hi=(P,nrm(Np)),yog=yog,kes=False,boy=boy,gen=gen,**mp)
