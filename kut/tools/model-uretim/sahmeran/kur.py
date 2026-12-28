"""Şahmeran'ın bütün parçaları (MakeHuman CC0 yüz+kol; geri kalanı bu dosyada yordamsal). Çıktı: parca.pkl"""
from ortak import *; from geo import *; import json, pickle, time, fast_simplification
t0=time.time(); G=np.load('govde.npz'); V,F=G['V'],G['F']; b=F[G['govde']]; nb=int(b.max())+1; sin,cos,pi=np.sin,np.cos,np.pi
UP=.985 # kalça hizası: bütün gövde bu kadar yukarı
def J(k): return V[np.unique(F[G['g_joint-'+k]])].mean(0)
sk=json.load(open(MH+'rigs/default.mhskel'))['joints']; wt=json.load(open(MH+'rigs/default_weights.mhw'))['weights']; jn=lambda a:V[sk[a]].mean(0)
# kemik ağırlıkları -> oyunun kemikleri
def esle(k):
    s='.L' if k.endswith('.L') else '.R' if k.endswith('.R') else ''; q=k[:-2] if s else k
    if q.startswith(('upperleg','lowerleg','foot','toe','pelvis','root','spine05','spine04')): return {'Hips':1}
    if q in('spine03',): return {'Hips':.4,'Chest':.6}
    if q in('spine02','spine01','breast','clavicle'): return {'Chest':1}
    if q=='shoulder01': return {'Chest':.55,'UpperArm'+s:.45}
    if q.startswith('upperarm'): return {'UpperArm'+s:1}
    if q.startswith('lowerarm'): return {'Forearm'+s:1}
    if q.startswith(('wrist','metacarpal','finger')): return {'Hand'+s:1}
    if q=='neck01': return {'Chest':.7,'Head':.3}
    if q=='neck02': return {'Chest':.35,'Head':.65}
    return {'Head':1}
KN=['Hips','Chest','Head','UpperArm.L','Forearm.L','Hand.L','UpperArm.R','Forearm.R','Hand.R']; BW=np.zeros((nb,len(KN)))
for k,l in wt.items():
    e=esle(k)
    for i,w in l:
        if i<nb:
            for q,x in e.items(): BW[i,KN.index(q)]+=w*x
BW/=np.maximum(BW.sum(1,keepdims=True),1e-9)
bt=ucgen(b); govT=agac(V[:nb],bt); dom=BW.argmax(1); tors=bt[(np.isin(dom[bt],[0,1,2])).all(1)]; torT=agac(V[:nb],tors); kd=cKDTree(V[:nb]); VN=normaller(V[:nb],b)
def agirlik(P,tek=None,sinir=None):
    """parça köşelerine ağırlık: gövdeden en yakın 6 köşe ya da tek kemik"""
    if tek: return [(tek,np.ones(len(P)))]
    d,i=kd.query(P,k=8); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); M=(BW[i]*w[...,None]).sum(1)
    if sinir: M=M*np.isin(KN,sinir)[None]+1e-9*np.isin(KN,sinir)[None]; M/=M.sum(1,keepdims=True)
    return [(k,M[:,j]) for j,k in enumerate(KN)]
PR=[]
def ekle(ad,vfa,mat,W,yog=1.,aci=60,kes=False,ds=False): PR.append(dict(ad=ad,V=np.asarray(vfa[0],float),F=np.asarray(vfa[1]),A=np.asarray(vfa[2],float),mat=mat,W=W,yog=yog,aci=aci,kes=kes)); 
A2=lambda V:np.zeros((len(V),2))
SIDE=((1,'L'),(-1,'R'))
# --- 1) ten: yüz+boyun ve kollar (yüksek ağdan sadeleştirilir) ---
def altkume(m):
    f=bt[m]; u,i=np.unique(f,return_inverse=True); return V[u],i.reshape(-1,3),u
yC=V[:nb][bt].mean(1); E=J('l-eye'); hc=np.array([0,.665,.03])
# ağız içi, göz çukuru arkası gibi içteki yüzler: dışarıyı görmeyenler atılır
fn=nrm(np.cross(V[bt[:,1]]-V[bt[:,0]],V[bt[:,2]]-V[bt[:,0]])); ust=(yC[:,1]>.27)|((abs(yC[:,0])>.17)); aday=np.flatnonzero(ust); g=gorunen(yC[aday],fn[aday],govT,40); gor=np.zeros(len(bt),bool); gor[aday[g>=2]]=1; print('görünen',gor.sum(),round(time.time()-t0,1))
agiz=(abs(yC[:,0])<.034)&(abs(yC[:,1]-.592)<.024)&(yC[:,2]>.098); gor|=agiz; bas=gor&(yC[:,1]>.462)&(abs(yC[:,0])<.115); 
# saçın altında kalan kafa derisi atılır (saç çizgisinin 1,5 cm gerisi)
def saccizgisi(P):
    """>0: saçlı bölge. Alın çizgisi yukarıda, şakakta kulağın önünden iner, ense tamamen saçlı"""
    x,y,z=P[...,0],P[...,1],P[...,2]; a=np.abs(np.arctan2(x,z-.02)); yh=np.interp(a,[0,.35,.75,1.0,1.15,1.35,1.7,2.4,3.2],[.728,.727,.716,.690,.650,.600,.545,.505,.50]); return y-yh
bas&=~(saccizgisi(yC)>.016)
def sade(m,n,olc=None,ad=''):
    v,f,u=altkume(m); c=v.mean(0); s=np.ones(len(v)) if olc is None else olc(v); 
    # önemli yerler büyütülerek daha çok üçgen alır
    w=(v-c)*1.0
    if olc is not None:
        e=np.array([0,.655,.12]); d=v-e; r=np.linalg.norm(d,axis=1,keepdims=True); R=.075; k=1.7; w=np.where(r<R,d*k,d*(1+R*(k-1)/np.maximum(r,1e-9)))
    a,bb=fast_simplification.simplify(w.astype('f4'),f.astype('u4'),target_count=n,agg=3)
    if olc is not None: r=np.linalg.norm(a,axis=1,keepdims=True); a=np.where(r<R*k,a/k,a*(1-R*(k-1)/np.maximum(r,1e-9)))+e
    else: a=a+c
    a=np.asarray(a,float); d,i=cKDTree(v).query(a,k=4); q=1/(d+1e-5)**2; q/=q.sum(1,keepdims=True); return a,np.asarray(bb),u[i],q
from scipy.spatial import cKDTree
def tenN(P): # yüksek ağın yumuşak normali
    d,i=kd.query(P,k=6); w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); return nrm((VN[i]*w[...,None]).sum(1))
v,f,i,q=sade(bas,4300,olc=lambda v:v); ekle('yuz',(v,f,A2(v)),'ten',agirlik(v,sinir=['Chest','Head']),yog=2.0,aci=180); print('yüz',len(f))
for s,k in SIDE:
    kol=gor&(yC[:,0]*s>-.003)&((yC[:,1]>.385)|np.isin(dom[bt],[3,4,5,6,7,8]).all(1))&(yC[:,1]<.485)&(np.isin(dom[bt],[1,3+(s<0)*3,4+(s<0)*3,5+(s<0)*3]).all(1)); el=np.linalg.norm(yC-J(('l' if s>0 else 'r')+'-hand'),axis=1)<.105
    v,f,i,q=sade(kol&~el,700); 
    v2,f2,i2,q2=sade(kol&el,800); ekle('kol'+k,(v,f,A2(v)),'ten',agirlik(v,sinir=['Chest','UpperArm.'+k,'Forearm.'+k,'Hand.'+k]),yog=1.0,aci=180); ekle('el'+k,(v2,f2,A2(v2)),'ten',agirlik(v2,sinir=['Forearm.'+k,'Hand.'+k]),yog=1.35,aci=180)
    # pençe tırnaklar (altın)
    L=[]
    for n in range(1,6):
        a,c_=J(f"{'l' if s>0 else 'r'}-finger-{n}-3"),J(f"{'l' if s>0 else 'r'}-finger-{n}-4"); d=nrm(c_-a); up=tenN(((a+c_)/2)[None])[0]; m=(a+c_)/2
        # tırnak yönü: parmağın sırtı
        hand=J(('l' if s>0 else 'r')+'-hand'); L.append(tup([m+d*.000,c_+d*.002,c_+d*.017,c_+d*.030-np.array([0,.006,0])],[.0085,.0086,.0052,.0006],seg=5,n=4,rb=[.0085,.0082,.0048,.0006]))
    ekle('tirnak'+k,birlestir(L),'altin',agirlik(birlestir(L)[0],tek='Hand.'+k),yog=.8)
# --- 2) gözler, kirpikler ---
for s,k in SIDE:
    e=F[G['g_helper-'+('l' if s>0 else 'r')+'-eye']]; p=V[np.unique(e)]; c=(p.min(0)+p.max(0))/2; R=(p.max(0)-p.min(0))[1]/2; print('göz',c.round(4),round(R,4))
    ey=kure(c,R*1.0,16,8,bak=(s*.05,-.02,1)); m=ey[0][ey[1]].mean(1)[:,2]>c[2]+R*.1; ekle('goz'+k,(ey[0],ey[1][m],ey[2]),'goz',[('Head',np.ones(len(ey[0])))],yog=2.4,aci=180)
    for l in (1,2):
        e=ucgen(F[G['g_helper-'+('l' if s>0 else 'r')+f'-eyelashes-{l}']]); u,i=np.unique(e,return_inverse=True); p=V[u].copy(); d=np.linalg.norm(p-c,axis=1); p=c+(p-c)*np.minimum(1.,(R*1.0+(.0055 if l==2 else .0028))/d)[:,None]; ekle(f'kirpik{l}{k}',(p,i.reshape(-1,3),A2(p)),'siyah',[('Head',np.ones(len(p)))],yog=.4,aci=180)
# --- 3) göğüs zırhı: gövdenin yumuşatılmış dış kabuğu ---
nu,nv=40,20; th=np.linspace(0,2*pi,nu+1); y0=.015; ytop=np.interp(np.minimum(th,2*pi-th),[0,.5,1.0,1.45,1.75,2.2,pi],[.418,.42,.405,.350,.345,.395,.42]); t=np.linspace(0,1,nv); Y=y0+(ytop[None]-y0)*t[:,None]; D=np.stack([sin(th),0*th,cos(th)],-1)
O=np.stack([0*Y,Y,0*Y+.022],-1); r=isin(torT,O,np.broadcast_to(D,O.shape)); r=np.where(np.isfinite(r),r,np.nanmedian(r)); r=np.minimum(r,.2)
rs=gaussian_filter1d(gaussian_filter1d(r[:,:-1],3.0,axis=1,mode='wrap'),2.6,axis=0,mode='nearest'); d_=np.maximum(0,r[:,:-1]+.007-rs); d_=gaussian_filter1d(gaussian_filter1d(maximum_filter(d_,(5,7),mode='wrap'),2.4,axis=1,mode='wrap'),2.,axis=0,mode='nearest'); rs=rs+d_+.001; rs*=1-.135*np.exp(-((Y[:,:-1]-.165)/.085)**2)-.09*np.clip((.13-Y[:,:-1])/.08,0,1); rs=np.c_[rs,rs[:,:1]]; ZR=lambda y,a:np.interp(y,Y[:,0],rs[:,0]) 
lam=np.where(Y<.215,((Y-.215)/.05)%1,1.); rs2=rs+.0055*(1-lam)*(Y<.215); sirt=.006*np.exp(-(np.minimum(th,2*pi-th)/.10)**2)*np.clip((Y-.2)/.05,0,1); rs2=rs2+sirt
P=O+D[None]*rs2[...,None]; ic=O[-1]+D*(rs2[-1]-.014)[:,None]; P=np.concatenate([P,ic[None]]); a,b_=np.meshgrid(th/(2*pi),np.r_[Y[:,0]*0+t,1.03]); 
ekle('zirh',izgara(P,np.stack([a,np.r_[Y,Y[-1:]]],-1)),'zirh',agirlik(P.reshape(-1,3),sinir=['Hips','Chest']),yog=1.0,aci=70)
ekle('zirhkenar',tup(P[-2]+D*.001,.0062,5,kapak=False),'altin',agirlik(np.repeat(P[-2],6,0),sinir=['Hips','Chest']),yog=.5)
gR=lambda y,a:np.interp(y,Y[:,0],np.array([np.interp(a%(2*pi),th,rs[i]) for i in range(nv)]))
# göğüs madalyonu: zümrüt göz
def yuzey(y,a,ek=0.): r_=gR(y,a)+ek; return np.array([sin(a)*r_,y,.022+cos(a)*r_])
c=yuzey(.315,0,.008); ekle('mad',birlestir([kure(c,(.023,.034,.010),14,6),]),'altin',[('Chest',np.ones(15*7))],yog=.9); ekle('madtas',kure(c+[0,0,.006],(.013,.022,.010),12,6),'zumrut',[('Chest',np.ones(13*7))],yog=1.2)
# --- 4) kemer ve bel plakaları ---
yk=.105; Pk=[]; 
for y,ek in ((.082,.004),(.086,.013),(.105,.017),(.124,.013),(.128,.004)): Pk.append([yuzey(y,a_,ek) for a_ in th])
Pk=np.array(Pk); aa=np.stack(np.meshgrid(th/(2*pi),np.linspace(0,1,5)),-1); ekle('kemer',izgara(Pk,aa),'kemer',[('Hips',np.ones(Pk.shape[0]*Pk.shape[1]))],yog=1.1)
c=yuzey(.105,0,.018); ekle('toka',kure(c,(.036,.030,.012),18,6),'altin',[('Hips',np.ones(19*7))],yog=1.); ekle('tokatas',kure(c+[0,0,.008],(.017,.015,.010),12,6),'yakut',[('Hips',np.ones(13*7))],yog=1.2)
# yaprak plakalar: üç sıra, dışa açılan
RB=lambda y:np.interp(y,[-.34,-.2,-.1,0,.05,.1],[.160,.156,.153,.146,.136,.124]); RZ=lambda y:np.interp(y,[-.34,-.2,-.1,0,.05,.1],[.158,.150,.143,.130,.117,.106])
def belnok(y,a,ek): return np.array([sin(a)*(RB(y)+ek),y,.016*np.interp(y,[-.2,.05],[0,1])+cos(a)*(RZ(y)+ek)])
for sira,(yu,ya,n,ek) in enumerate(((-.03,-.215,12,.010),(.045,-.120,12,.016),(.085,-.030,12,.022))):
    L=[]
    for i in range(n):
        a0=(i+(sira%2)*.5)/n*2*pi; on=np.exp(-(min(a0,2*pi-a0)/.5)**2); uz=ya-.05*on*(sira<2); g_=2*pi/n*.62; X=[]
        for v_ in np.linspace(0,1,6):
            w=g_*(1-.12*v_)*np.sqrt(np.clip(1-((v_-.55)/.46)**2,0,1)) if v_>.55 else g_*(1-.12*v_); w=max(w,.012); y=yu+(uz-yu)*v_; X.append([belnok(y,a0+u_*w,ek+.016*v_**1.6-.006*u_*u_+.0025*(1-abs(u_))) for u_ in np.linspace(-1,1,5)])
        X=np.array(X); u_,v_=np.meshgrid(np.linspace(0,1,5),np.linspace(0,1,6)); L.append(izgara(X,np.stack([u_+i,v_],-1),ters=True))
    ekle(f'yaprak{sira}',birlestir(L),'yaprak',[('Hips',np.ones(sum(len(q[0]) for q in L)))],yog=.85)
# --- 5) gerdanlık: üç katlı, omuzlara inen altın yaka ---
C0=np.array([0,.375,.004]); nu=54; ph=np.linspace(0,2*pi,nu+1)
def yaka(e,a,ek):
    d=np.stack([sin(a)*cos(e),sin(e),cos(a)*cos(e)],-1); r=isin(govT,np.broadcast_to(C0,d.shape),d,.12); return d,np.minimum(r,.135/np.maximum(np.sin(np.maximum(e,.05)),.45))
kat=((44,15,.012,.024,18),(56,31,.016,.024,14),(63,46,.020,.022,11))
for q,(eu,ea,e0,e1,n) in enumerate(kat):
    v_=np.linspace(0,1,7)[:,None]; dal=np.abs(sin(ph*n/2))[None]; yan=np.abs(sin(ph))[None]; alt=ea+5*(1-dal**.6)*(v_>.5)*((v_-.5)*2)+yan**2*13.; E_=np.radians(eu+(alt-eu)*v_); a_=np.broadcast_to(ph[None],E_.shape); d,r=yaka(E_,a_,0); r=gaussian_filter1d(gaussian_filter1d(r[:,:-1],1.8,axis=1,mode='wrap'),1.,axis=0,mode='nearest'); r=np.c_[r,r[:,:1]]; X=C0+d*(r+e0+(e1-e0)*v_**1.5)[...,None]; X=np.concatenate([X,(C0+d[-1]*(r[-1]+e1-.007)[:,None])[None]]); aa=np.stack(np.meshgrid(ph/(2*pi)*n,np.r_[np.linspace(0,1,7),1.04]),-1); ekle(f'yaka{q}',izgara(X,aa),'yaka',agirlik(X.reshape(-1,3),sinir=['Chest']),yog=1.35,aci=65)
# boyunluk
Q=[]
for y,ek in ((.505,.006),(.508,.0115),(.522,.0125),(.536,.0115),(.539,.005)):
    c_=np.array([0,y,.012]); d=np.stack([sin(ph[::2]),0*ph[::2],cos(ph[::2])],-1); r=isin(govT,np.broadcast_to(c_,d.shape),d,.05); r=gaussian_filter1d(r[:-1],2,mode='wrap'); r=np.r_[r,r[0]]; Q.append(c_+d*(r+ek)[:,None])
Q=np.array(Q); ekle('boyunluk',izgara(Q,np.stack(np.meshgrid(ph[::2]/(2*pi),np.linspace(0,1,5)),-1)),'kemer',agirlik(Q.reshape(-1,3),sinir=['Chest','Head']),yog=1.2)
# --- 6) omuzluk, pazubent (yılan), bilek zırhı ---
for s,k in SIDE:
    p='l' if s>0 else 'r'; sh,elb,ha=J(p+'-shoulder'),J(p+'-elbow'),J(p+'-hand'); ax=nrm(elb-sh); disa=nrm(np.array([s*.9,.75,-.05])-ax*(np.array([s*.9,.75,-.05])@ax)); on=np.cross(ax,disa)*s
    for q in range(3):
        L0=-.045+q*.040; X=[]; nn=15; n6=7; fi=np.radians(np.linspace(-112,112,nn))
        for v_ in np.linspace(0,1,n6):
            l=L0+.070*v_; R=np.interp(l,[-.05,-.02,.02,.07,.13],[.035,.060,.070,.066,.060])+.006*(3-q)+.013*v_**2; uc=.016*(1-np.abs(np.linspace(-1,1,nn))**1.4)*v_
            X.append(sh+ax[None]*(l+uc)[:,None]+(disa[None]*cos(fi)[:,None]+on[None]*sin(fi)[:,None])*R)
        X=np.array(X); X=np.concatenate([X,X[-1:]-(X[-1:]-(sh+ax*(L0+.07)))*.10]); 
        ekle(f'omuz{q}{k}',izgara(X,np.stack(np.meshgrid(np.linspace(0,1,nn),np.r_[np.linspace(0,1,n6),1.05]),-1),ters=s<0),'omuz',[('Chest',np.full((n6+1)*nn,[.72,.42,.12][q])),('UpperArm.'+k,np.full((n6+1)*nn,[.28,.58,.88][q]))],yog=1.05,aci=65)
    # omuz dikenleri
    L=[]
    for j in range(3): fj=np.radians([-34,0,34][j]); bs=sh+ax*(-.004)+(disa*cos(fj)+on*sin(fj))*.080; yn=disa*cos(fj)+on*sin(fj); u=.052 if j==1 else .036; L.append(tup([bs-yn*.01,bs+yn*u*.5-ax*.004,bs+yn*u-ax*.018],[.0085,.006,.0006],6,n=5))
    ekle('diken'+k,birlestir(L),'altin',[('Chest',np.full(sum(len(q[0]) for q in L),.72)),('UpperArm.'+k,np.full(sum(len(q[0]) for q in L),.28))],yog=.6)
    # yılan pazubent
    def kolR(p0,a,d): return isin(govT,p0,d,.04)
    e1=nrm(np.cross(ax,[0,0,1.])); e2=np.cross(ax,e1); T_=np.linspace(0,1,26); H=[]
    for t_ in T_: a=t_*2*pi*1.75+.6; d=e1*cos(a)+e2*sin(a); c_=sh+ax*(np.linalg.norm(elb-sh)*(.62+.24*t_)); r=float(isin(govT,c_[None],d[None],.04)[0]); H.append(c_+d*(min(r,.055)+.0065))
    H=np.array(H); L=[tup(H,[.003,.0075,.0085,.0085,.008,.0105,.004],6,rb=[.003,.0065,.007,.007,.007,.008,.003])]; ekle('pazu'+k,birlestir(L),'altinpul',agirlik(L[0][0],tek='UpperArm.'+k),yog=.9)
    # bilek zırhı
    fx=nrm(ha-elb); f1=nrm(np.cross(fx,[0,1.,0])); f2=np.cross(fx,f1); fl=np.linalg.norm(ha-elb); a_=np.linspace(0,2*pi,21); X=[]
    for v_ in np.linspace(0,1,9):
        c_=elb+fx*fl*(.30+.62*v_); d=f1[None]*cos(a_)[:,None]+f2[None]*sin(a_)[:,None]; r=isin(govT,np.broadcast_to(c_,d.shape),d,.035); r=gaussian_filter1d(np.minimum(r,.05)[:-1],2.2,mode='wrap'); X.append(c_+d*(np.r_[r,r[0]]+.0065+.007*(2*v_-1)**8+.003*(1-v_))[:,None])
    X=np.array(X); X=np.concatenate([X[:1]-(X[:1]-(elb+fx*fl*.30))*.2,X,X[-1:]-(X[-1:]-(elb+fx*fl*.92))*.2]); ekle('bilek'+k,izgara(X,np.stack(np.meshgrid(np.linspace(0,1,21),np.r_[-.04,np.linspace(0,1,9),1.04]),-1)),'bilek',agirlik(X.reshape(-1,3),tek='Forearm.'+k),yog=1.15,aci=65)
    # dirsek yüzgeci
    L=[]; dis=nrm(np.array([s*.6,.1,-1.])-fx*(np.array([s*.6,.1,-1.])@fx))
    for j in range(4): bs=elb+fx*fl*(.34+.13*j)+dis*.034; u=.046-.008*j; L.append(tup([bs-dis*.004,bs+dis*u*.55-fx*u*.35,bs+dis*u*.8-fx*u*1.0],[.0075,.0055,.0006],6,n=5,rb=[.0035,.0028,.0004],b0=np.cross(fx,dis)))
    ekle('yuzgec'+k,birlestir(L),'altin',agirlik(birlestir(L)[0],tek='Forearm.'+k),yog=.6)
pickle.dump(dict(PR=PR,KN=KN,UP=UP,eklem={k:v.tolist() for k,v in dict(pelvis=J('pelvis'),s2=J('spine-2'),neck=J('neck'),head=J('head'),head2=J('head-2'),shL=J('l-shoulder'),elL=J('l-elbow'),haL=J('l-hand'),fiL=J('l-finger-3-4'),shR=J('r-shoulder'),elR=J('r-elbow'),haR=J('r-hand'),fiR=J('r-finger-3-4')).items()}),open('p1.pkl','wb')); print('p1',{p['ad']:len(p['F']) for p in PR},sum(len(p['F']) for p in PR),round(time.time()-t0,1))
