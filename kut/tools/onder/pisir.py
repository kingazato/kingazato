"""pisir.py <ad> [--hizli]: parçaları tek dokuda toplar, malzemeleri hesaplar (renk, kabartma, pürüz, metal, ışıma), paket.mjs için ham dosya yazar."""
from arac import *; from malzeme import MAL; import arac, xatlas, cv2, json, time; from scipy import ndimage as ndi
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
ad=sys.argv[1]; HIZ='--hizli' in sys.argv; T=int(os.environ.get('DOKU',1024)); SS=1 if HIZ or T>1024 else 2; R_=T*SS; t0=time.time(); say=lambda *a:print(ad,*a,round(time.time()-t0,1),flush=True)
O=f"{os.environ['CIKTI']}/{ad}"; os.makedirs(O,exist_ok=True); D_=pickle.load(open(f"{os.environ['CIKTI']}/{ad}.pkl",'rb')); PR,K=D_['PR'],D_['K']; SR=[k[0] for k in K]
AYNA=v3(-1,1,1); AV=[];AF=[];n=0
for p in PR:
    for m in ([1,-1] if p['ikiz'] else [1]): v=p['V']*(AYNA if m<0 else 1); AV.append(v); AF.append((p['F'] if m>0 else p['F'][:,::-1])+n); n+=len(v)
D=yonler(48); top=0; PL_=[p for p in PR for _ in range(2 if p['ikiz'] else 1)]
def agac2(k): # yalnız seçilen parçaların ağacı
    n=0; bf=[]
    for i in k: b0=sum(len(a) for a in AV[:i]); bf.append(AF[i]-b0+n); n+=len(AV[i])
    return agac(np.concatenate([AV[i] for i in k]),np.concatenate(bf))
HT=HG=agac2([i for i,q in enumerate(PL_) if q['mp'].get('golgesiz')!=2]) # 2: takılıp çıkan parça (yüz siperi), arkasındaki yüzler atılmaz
if any(p['mp'].get('golgesiz') for p in PR): # gölge payına girmeyen parçalar (tek yanda olan omuzluk gibi)
    HG=agac2([i for i,q in enumerate(PL_) if not q['mp'].get('golgesiz')])
def kaynak(V): k=np.round(V/1e-5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); return w.ravel()
@njit(cache=True)
def _bag(F,n): # bağlı parçalar
    u=np.arange(n)
    for t in range(60):
        d=0
        for f in F:
            m=min(u[f[0]],u[f[1]],u[f[2]])
            for j in f:
                if u[j]!=m: u[j]=m; d+=1
        if d==0: break
    return u
cev=0; icn=0; ICGOR=float(os.environ.get('ICGOR','.10'))
for p in PR:
    c=p['V'][p['F']].mean(1); fn=nrm(np.cross(p['V'][p['F'][:,1]]-p['V'][p['F'][:,0]],p['V'][p['F'][:,2]]-p['V'][p['F'][:,0]])); g=np.zeros((len(c),2),int); w=kaynak(p['V'])
    for i in range(len(c)):
        for s_,sg in enumerate((1,-1)):
            o=Vector(c[i]+fn[i]*sg*.003)
            for d in D:
                if d@fn[i]*sg>.08 and HT.ray_cast(o,Vector(d),4.)[0] is None: g[i,s_]+=1
    if p['sdf'] is None: # yüzü içe bakan parça çevrilir (dışarıyı daha çok gören yan dış yandır)
        k=_bag(w[p['F']],w.max()+1)[w[p['F'][:,0]]]; e=np.linalg.norm(np.cross(p['V'][p['F'][:,1]]-p['V'][p['F'][:,0]],p['V'][p['F'][:,2]]-p['V'][p['F'][:,0]]),axis=1)
        for q in np.unique(k):
            m=k==q
            if (g[m,1]*e[m]).sum()>(g[m,0]*e[m]).sum()*1.02: p['F'][m]=p['F'][m][:,::-1]; g[m]=g[m][:,::-1]; cev+=1
    if not p['kes']: continue
    ic=np.zeros(len(c),bool); az=g[:,0]<ICGOR*len(D)*.5
    if p['sdf'] is None: # kalın levhanın bedene bakan karanlık iç yüzü: görünmez, uzak hâlde (core/Lod.js) dışa taşıp siyah leke yapıyordu; dış yüz iki yanlı çizildiği için yeri boş kalmaz
        fn=nrm(np.cross(p['V'][p['F'][:,1]]-p['V'][p['F'][:,0]],p['V'][p['F'][:,2]]-p['V'][p['F'][:,0]]))
        for i in np.where(az)[0]:
            h=HT.ray_cast(Vector(c[i]-fn[i]*.0004),Vector(-fn[i]),.010)
            if h[0] is None or abs(np.dot(h[1],fn[i]))<.6 or h[3]<.0005: continue
            o=Vector(np.array(h[0])-fn[i]*.003); ic[i]=sum(d@-fn[i]>.08 and HT.ray_cast(o,Vector(d),4.)[0] is None for d in D)>=3+2*g[i,0] # öbür yüz dışarıyı çok daha iyi görüyorsa bu yüz içtir (üstü örtülü dış yüz değil)
    g=(g[:,0]>0)|((g[:,1]>0)&(p['sdf'] is None))
    for _ in range(2): vm=np.zeros(w.max()+1,bool); vm[w[p['F'][g]].ravel()]=1; g=vm[w[p['F']]].any(1)
    icn+=(g&ic).sum(); g&=~ic
    top+=(~g).sum(); p['F']=p['F'][g]
say('atılan görünmez üçgen',top,'levha iç yüzü',icn,'çevrilen parça',cev)
yok=[p['ad'] for p in PR if not len(p['F'])]; PR=[p for p in PR if len(p['F'])]; yok and say('hiç görünmeyen parça atıldı:',*yok)
def agr(W):
    n=len(W[0][1]); M=np.zeros((n,len(SR)),'f4')
    for k,w in W: M[:,SR.index(k)]+=w
    j=np.argsort(-M,axis=1)[:,:4]; w=np.take_along_axis(M,j,1); w[w<.012]=0; w/=np.maximum(w.sum(1,keepdims=True),1e-9); j[w==0]=0; return j.astype('u1'),w
def disb(V,F,N): # dışbükeylik (kenar aşınması): komşuya göre çıkıntı
    w=kaynak(V); m=w.max()+1; s=np.zeros(m); c=np.zeros(m); M_=np.zeros((m,3)); np.add.at(M_,w,N); N=nrm(M_)[w]
    for a,b in ((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)): i,j=F[:,a],F[:,b]; d=V[i]-V[j]; l=np.maximum(np.linalg.norm(d,axis=1),1e-6); np.add.at(s,w[i],(d*N[i]).sum(1)/l); np.add.at(c,w[i],1)
    return np.clip((s/np.maximum(c,1))[w]-.17,-.2,1)
def ince(p,P,Nn): # ince ağın (kumaş hesabı) normalini kaba ağa taşır
    d,i=p['ha'].query(P,k=4,workers=4); w=1/(d+2e-4)**2; m=nrm((p['hi'][1][i]*w[...,None]).sum(1)); s=np.sign((m*Nn).sum(1,keepdims=True)); return np.where(abs((m*Nn).sum(1,keepdims=True))>.15,m*s,Nn)
from scipy.spatial import cKDTree
at=xatlas.Atlas()
for i,p in enumerate(PR):
    v,f,a,n_,vi=normalle(p['V'],p['F'],p['A'],p['aci'])
    if p['sdf'] is not None and not p['mp'].get('ham'): HM=p['sdf'][0]; e=.003; m_=nrm(np.stack([arac._nokta(v+np.eye(3)[q]*e,HM)-arac._nokta(v-np.eye(3)[q]*e,HM) for q in range(3)],1)); n_=np.where((m_*n_).sum(1,keepdims=True)>.3,m_,n_)
    if p.get('hi') is not None: p['ha']=cKDTree(p['hi'][0]); n_=ince(p,v,n_)
    if p['mp'].get('nor') is not None: n_=nrm(np.asarray(p['mp']['nor'],float)[vi]) # kürk ve yele: tel gövdenin yüzü gibi aydınlanır
    p.update(v=v,f=f,a=a,n=n_,db=disb(v,f,n_)); p['j'],p['w']=agr([(k,np.asarray(w)[vi]) for k,w in p['W']]); at.add_mesh(((v+[i*3,0,0])*p['yog']).astype('f4'),f.astype('u4'),n_.astype('f4'))
co=xatlas.ChartOptions(); co.max_iterations=2; co.max_cost=3.0; po=xatlas.PackOptions(); po.resolution=T; po.padding=3; po.bilinear=True; po.bruteForce=False; at.generate(co,po); say('uv',at.width,at.height,'doluluk',round(float(np.ravel(at.utilization)[0]),2),'sayfa',at.atlas_count)
Vv=[];Ff=[];Uu=[];Nn=[];Aa=[];Dd=[];Jj=[];Ww=[];PI=[];AYR=[];n=0
for i,p in enumerate(PR):
    vm,f,uv=at[i]; p['uvn']=(n,len(vm)); 
    for L,x in ((Vv,p['v'][vm]),(Nn,p['n'][vm]),(Aa,p['a'][vm]),(Dd,p['db'][vm]),(Jj,p['j'][vm]),(Ww,p['w'][vm]),(Uu,uv),(Ff,f+n),(PI,np.full(len(f),i))): L.append(x)
    n+=len(vm)
V,F,U,N,A,DB,J,W,PI=[np.concatenate(x) for x in (Vv,Ff,Uu,Nn,Aa,Dd,Jj,Ww,PI)]
DA=yonler(64)
def ao(P,Nr,uz=.38):
    key=np.round(np.c_[P,Nr*.02]/.002).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); r=np.zeros(len(ix))
    for q,i in enumerate(ix):
        nd=DA@Nr[i]; o=Vector(P[i]+Nr[i]*.005); s=w=0.
        for d,k in zip(DA,nd):
            if k<=.05: continue
            h=HG.ray_cast(o,Vector(d),uz); w+=k; s+=k*(1. if h[0] is None else (h[3]/uz)**.8*.9)
        r[q]=s/max(w,1e-6)
    return r[inv.ravel()]
AO=ao(V,N)
for i,p in enumerate(PR): # kürk ve saç kökü: gömülü köşe kapkara kalmasın
    if p['mp'].get('aomin'): s_,l_=p['uvn']; AO[s_:s_+l_]=np.maximum(np.nan_to_num(AO[s_:s_+l_]),p['mp']['aomin'])
say('köşe',len(V),'üçgen',len(F),'ao')
tri=np.full((R_,R_),-1,np.int32); bc=np.zeros((R_,R_,3),np.float32); Q=(U[F]*R_).astype(float)
@njit(cache=True)
def raster(Q,tri,bc,T):
    for k in range(len(Q)):
        a,b,c=Q[k]; d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        x0=max(int(min(a[0],b[0],c[0])-1.5),0); x1=min(int(max(a[0],b[0],c[0])+2.5),T); y0=max(int(min(a[1],b[1],c[1])-1.5),0); y1=min(int(max(a[1],b[1],c[1])+2.5),T)
        for y in range(y0,y1):
            for x in range(x0,x1):
                X,Y=x+.5,y+.5; l0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d; l1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d; l2=1-l0-l1
                if min(l0,l1,l2)>-.03 and (tri[y,x]<0 or min(l0,l1,l2)>0): tri[y,x]=k; bc[y,x,0]=l0; bc[y,x,1]=l1; bc[y,x,2]=l2
raster(Q,tri,bc,R_); mk=tri>=0; ti=tri[mk]; fb=F[ti]; b_=bc[mk][...,None]; lerp=lambda X:(X[fb]*(b_ if X.ndim>1 else b_[...,0])).sum(1); Px,Ax,Nx,Ao,Dx=lerp(V),lerp(A),nrm(lerp(N)),np.clip(np.nan_to_num(lerp(AO),nan=1.),0,1),lerp(DB); pi_=PI[ti]; say('raster',mk.mean().round(2))
C=np.zeros((len(ti),3)); H=np.zeros(len(ti)); RO=np.full(len(ti),.5); ME=np.zeros(len(ti)); EM=np.zeros((len(ti),3)); NH=Nx.copy()
for i,p in enumerate(PR):
    m=pi_==i
    if not m.any(): continue
    c=dict(P=Px[m],a=Ax[m][:,0],b=Ax[m][:,1],N=Nx[m],Ao=Ao[m],db=Dx[m],n=int(m.sum()),ad=p['ad'],**p['mp'])
    if p['sdf'] is not None and not p['mp'].get('ham'):
        M,nb=p['sdf']; e=.002; g=np.stack([arac._nokta(c['P']+np.eye(3)[q]*e,M)-arac._nokta(c['P']-np.eye(3)[q]*e,M) for q in range(3)],1); g=nrm(g); ok=(g*c['N']).sum(1)>.35; c['N']=np.where(ok[:,None],g,c['N']); NH[m]=c['N']; G=arac._grup(c['P'],M,5,nb); w=np.exp(-(G-G.min(1,keepdims=True))/p['mp'].get('dt',.008)); c['dil']=w/w.sum(1,keepdims=True)
    elif p['sdf'] is not None: G=arac._grup(c['P'],p['sdf'][0],5,p['sdf'][1]); w=np.exp(-(G-G.min(1,keepdims=True))/p['mp'].get('dt',.008)); c['dil']=w/w.sum(1,keepdims=True)
    elif p.get('hi') is not None: c['N']=ince(p,c['P'],c['N']); NH[m]=c['N']
    q=MAL[p['mat']](c); C[m],H[m],RO[m],ME[m]=q[:4]
    if len(q)>4: EM[m]=q[4]
say('görünüş')
g=coo_matrix((np.ones(len(F)*3),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,0]])),shape=(len(V),len(V))); _,ada=connected_components(g,False); IA=np.full((R_,R_),-1); IA[mk]=ada[F[ti][:,0]]; HI=np.zeros((R_,R_)); HI[mk]=H
def fark(ax):
    f=np.roll(HI,-1,ax)-HI; fo=(np.roll(IA,-1,ax)==IA)&mk; g_=HI-np.roll(HI,1,ax); go=(np.roll(IA,1,ax)==IA)&mk; return (f*fo+g_*go)/np.maximum(fo.astype(int)+go,1)
e1,e2=V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]; u1,u2=U[F[:,1]]-U[F[:,0]],U[F[:,2]]-U[F[:,0]]; q=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1]; r=1/np.where(abs(q)<1e-12,1e-12,q); Tg=(e1*u2[:,1:]-e2*u1[:,1:])*r[:,None]; Bt=(e2*u1[:,:1]-e1*u2[:,:1])*r[:,None]; lt,lb=np.linalg.norm(Tg,axis=1),np.linalg.norm(Bt,axis=1)
gx=fark(1)[mk]*R_/np.maximum(lt[ti],.05); gy=fark(0)[mk]*R_/np.maximum(lb[ti],.05); lim=lambda g:np.tanh(g*1.25/1.6)*1.6
Tx=Tg[ti]; By=-Bt[ti]; Tx=nrm(Tx-Nx*(Tx*Nx).sum(1,keepdims=True)); By=nrm(By-Nx*(By*Nx).sum(1,keepdims=True)); nt=nrm(np.stack([(NH*Tx).sum(1)-lim(gx),(NH*By).sum(1)+lim(gy),np.maximum(.25,(NH*Nx).sum(1))],1))
ck=np.where(ME>.6,.60+.40*Ao**.8,.40+.60*Ao**.8); C=np.clip(C*ck[:,None],0,1)
def kucult(v):
    v=v if v.ndim>1 else v[:,None]; I=np.zeros((R_,R_,v.shape[1]),'f4'); I[mk]=v; M=mk.astype('f4')
    if SS>1: I=I.reshape(T,SS,T,SS,-1).sum((1,3)); M=M.reshape(T,SS,T,SS).sum((1,3))
    ok=M>0; I[ok]/=M[ok][:,None]; j=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); return I[j[0],j[1]]
yaz=lambda k,a:cv2.imwrite(f'{O}/{k}.png',(np.clip(a,0,1)*255+.5).astype('u1')[...,::-1])
yaz('color',kucult(C)); n_=kucult(nt); n_/=np.linalg.norm(n_,axis=-1,keepdims=True); yaz('normal',n_*.5+.5); yaz('orm',kucult(np.stack([.30+.70*Ao,np.clip(RO,.06,1),ME],1)))
if EM.max()>.01: yaz('emit',kucult(EM))
elif os.path.exists(O+'/emit.png'): os.remove(O+'/emit.png')
# ağ: ikizler aynı dokuyu paylaşır; grup başına ayrı ağ
gr=sorted({p['grup'] for p in PR}); ALTP=json.loads(os.environ.get('ALT') or '{}'); GV={g:[[],[],[],[],[],[],0,[]] for g in gr}; ayR=np.array([SR.index(esR(k)) if esR(k) in SR else i for i,k in enumerate(SR)],'u1')
for i,p in enumerate(PR):
    s,l=p['uvn']; f=F[PI==i]-s; X=GV[p['grup']]
    for m in ([1,-1] if p['ikiz'] else [1]):
        X[0].append(V[s:s+l]*(AYNA if m<0 else 1)); X[1].append(N[s:s+l]*(AYNA if m<0 else 1)); X[2].append(U[s:s+l]); X[3].append(J[s:s+l] if m>0 else ayR[J[s:s+l]]); X[4].append(W[s:s+l]); a_=ALTP.get(p['ad'],0); a_,ay_=a_ if isinstance(a_,list) else (a_,.47); X[7].append(np.full(l,255,'u1') if a_<0 else (127*a_*np.clip((V[s:s+l,1]-ay_)/.09,0,1)).astype('u1') if a_ else np.zeros(l,'u1')); X[5].append((f if m>0 else f[:,::-1])+X[6]); X[6]+=l
for g in gr:
    X=GV[g]
    for k,ar,ty in zip(('v','n','uv','j','w','i'),X[:6],('f4','f4','f4','u1','f4','u4')): np.concatenate(ar).astype(ty).tofile(f'{O}/{k}_{g}.bin')
    if ALTP: np.concatenate(X[7]).tofile(f'{O}/a_{g}.bin') # 0-127 alt katman: giysinin altındaki parça derinlikte geriye itilir (etek delinmez); 255: pelerin ve kuyruk (tanrı biçiminde ucu dağılır)
json.dump({'tex':T,'gruplar':gr,'bones':[{'name':k,'parent':SR.index(u) if u else -1,'head':h.tolist(),'tail':t.tolist()} for k,u,h,t in K]},open(O+'/pack.json','w')); say('bitti: üçgen',sum(len(np.concatenate(GV[g][5])) for g in gr),'kemik',len(K))
