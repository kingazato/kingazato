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
