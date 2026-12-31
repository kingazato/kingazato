"""Yiğit, yeni görünüş denemesi: altın kaburgalı kapalı miğfer (yüz siperi ayrı ağ), uzun at kılı sorguç, halka zırh boyunluk, kurt postu omuzluk,
işlemeli göğüs levhası, pul etek, lacivert ön kuşak, levha kol ve bacak zırhı, yırtık kızıl pelerin, eğri kılıç, yuvarlak kalkan. Renkler eski modelinki. Özgün tasarım; simge kurt."""
from ortakk import *
from scipy.ndimage import gaussian_filter1d as gf
I=insan('yigit',YIGIT,1.80); V,F,W,J=I['V'],I['F'],I['W'],I['J']; KL=[str(k) for k in I['K']]; N=vnor(V,F); wo=lambda *a:sum(W[:,KL.index(k)] for k in a); rs=np.random.RandomState(7)
M=Model('yigit2'); j=lambda k:v3(*J[k])
M.kemik('Hips',None,(0,.975,0),(0,1.12,0)); M.kemik('Chest','Hips',(0,1.12,-.005),(0,1.51,0)); M.kemik('Head','Chest',(0,1.565,.02),(0,1.80,.045))
SH,EL,WR,KN=j('upperarm01.L'),j('lowerarm01.L'),j('wrist.L'),j('finger3-1.L'); HP,KE,AN=j('upperleg01.L'),j('lowerleg01.L'),j('foot.L')
M.kemik('UpperArm.L','Chest',SH,EL,1); M.kemik('Forearm.L','UpperArm.L',EL,WR,1); M.kemik('Hand.L','Forearm.L',WR,KN,1); M.kemik('Thigh.L','Hips',HP,KE,1); M.kemik('Shin.L','Thigh.L',KE,AN,1); M.kemik('Foot.L','Shin.L',AN,(.205,.03,.15),1)
M.kemik('Cape','Chest',(0,1.47,-.15),(0,1.08,-.20)); M.kemik('CapeMid','Cape',(0,1.08,-.20),(0,.62,-.27)); M.kemik('CapeHem','CapeMid',(0,.62,-.27),(0,.16,-.34)); M.kemik('Sorguc','Head',(0,1.98,.03),(0,1.62,-.22))
def bw(P,izin=None,k=8):
    w=aktar(P,V,W,k)
    if izin: m=np.array([q in izin for q in KL]); w=w*m; w/=np.maximum(w.sum(1,keepdims=True),1e-6)
    return [(q,w[:,i]) for i,q in enumerate(KL) if w[:,i].max()>.01]
GOV=('Hips','Chest','Head'); da=nrm(EL-SH); db=nrm(WR-EL); Lf=np.linalg.norm(WR-EL); EY=I['helper-l-eye'].mean(0); GY=EY[1]
CEL=dict(renk='#7b828c'); MAV=dict(renk='#24487c',boya=1.); KIZ=dict(renk='#9a1f28',renk2='#3f080e'); LAC=dict(renk='#21457c',renk2='#0b1932'); DER=dict(renk='#5f3524',renk2='#22100b'); DERK=dict(renk='#432420',renk2='#180b09'); KUR=dict(dip='#17110d',renk='#64574a',uc='#bdb09b',kok=.40,tel=16.)
# ------------------------------------------------------------------ kumaş işleri
IS={}; GR={}
m=(wo('Hips','Thigh.L','Shin.L')>.5)&(V[:,1]>.33)&(V[:,1]<1.08)&(V[:,0]>-.02); v,f,_=kes(V+N*.013,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,3); v,f=dilimle(v,f,np.minimum.reduce([v[:,1]-.455,1.04-v[:,1],v[:,0]-.002])); ke=np.zeros(len(v)); ke[kenar(f)]=1; ke[v[:,1]>1.0]=1; IS['pant']=(v,f,ke,[(V,F)],dict(kare=30,buyut=.075,buk=.2,ger=12,yer=.5)); PAN=f
# göğüs levhası (hesapsız, düzleştirilmiş beden)
m=(wo('Hips','Chest','UpperArm.L','UpperArm.R')>.45)&(V[:,1]>1.0)&(V[:,1]<1.56); v,f,_=kes(V+N*.027,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,34); v=v+vnor(v,f)*(.006+.012*np.exp(-(v[:,0]/.035)**2)*ss(v[:,2],.02,.10)*ss(v[:,1],1.12,1.30))[:,None]; ax=np.abs(v[:,0]); gx=np.where(v[:,2]>0,1.,.6); GOG=dilimle(v,f,np.minimum.reduce([np.maximum(-.004-((ax-SH[0])*.944-(v[:,1]-SH[1])*.33),np.minimum(1.325-v[:,1],.226-ax)),v[:,1]-(1.135-.035*np.exp(-(v[:,0]/.06)**2)*(v[:,2]>0)),1.505-v[:,1]-.030*np.exp(-(ax/.07)**2)*gx]))
# etek altlığı ve ön kuşak
alt=V+N*np.interp(V[:,1],[0,.40,.50,.85,1.0],[.034,.046,.046,.040,.026])[:,None]; m=(wo('Hips','Thigh.L','Thigh.R','Shin.L','Shin.R','Foot.L','Foot.R')>.5)&(V[:,1]<1.12); av,af,_=kes(yumusat(alt,F,3),F,m)
kz_=kes(V+N*.022,F,(wo('Hips','Chest','Thigh.L','Thigh.R')>.7)&(np.abs(V[:,0])<.24)); BI=Isin([kz_[:2]])
def etek(ad,t0,t1,yb,boy,nu,nv,ac,pay,dal=.010,kd=5.,faz=0.,**kw):
    u=np.linspace(0,1,nu); vv=np.linspace(0,1,nv); th=t0+(t1-t0)*u; rb=BI.r(th,np.full(nu,yb),.0)+pay; L=boy(u); R=rb[None]+(ac+.02*sin(u*kd*TAU+faz))[None]*(L[None]*vv[:,None])+dal*sin(u*kd*TAU+faz)[None]*vv[:,None]**.8; Y=yb-L[None]*vv[:,None]*.985; X=np.stack([R*sin(th),Y,R*cos(th)],-1); ke=np.zeros((nv,nu)); ke[:2]=1
    IS[ad]=(X.reshape(-1,3),dortlu(nv,nu),ke.ravel(),[(av,af)],dict(dict(kare=50,buyut=.03,buk=.30,ger=14,yer=1.,mes=.004,sur=3.),**kw)); GR[ad]=(nv,nu,L)
def tel(o,d_,n_,boy,gen,sark,m=3,egr=0.): # yassı kürk teli: kök gömülü ve dar, ortası geniş, ucu sivri
    d_=nrm(np.asarray(d_,float)); t=np.linspace(0,1,m+1)[:,None]; P=o+d_*boy*t+v3(0,-1,0)*sark*boy*t**2+n_*egr*t**1.7; T=nrm(np.gradient(P,axis=0)); S=nrm(np.cross(T,n_)+1e-9); w=gen*np.array([.35,1.,.74,0.])[:m+1,None]; V_=np.concatenate([P[:-1]-S[:-1]*w[:-1],P[:-1]+S[:-1]*w[:-1],P[-1:]]); F_=[]
    for i in range(m-1): F_+=[[i,i+m,i+1],[i+m,i+m+1,i+1]]
    F_.append([m-1,2*m-1,2*m]); tt=t[:,0]; return V_,np.array(F_),np.stack([np.r_[np.zeros(m),np.full(m,.18),.09],np.r_[tt[:-1],tt[:-1],1.]],1)
ucgen=lambda f:f if np.asarray(f).shape[1]==3 else np.concatenate([np.asarray(f)[:,[0,1,2]],np.asarray(f)[:,[0,2,3]]])
yr=lambda s:(lambda u:sum(a*sin(u*k*TAU+p) for a,k,p in s))
y1,y2=yr([(.014,3.1,.3),(.010,7.3,1.),(.006,13.,2.)]),yr([(.014,2.7,1.3),(.010,8.1,.4),(.006,12.,1.)])
etek('altL',.20,pi-.05,1.03,lambda u:.60+y1(u),56,52,.20,.012,.014,5.); etek('altR',TAU-.20,pi+.05,1.03,lambda u:.60+y2(u),56,52,.20,.012,.014,4.6,1.)
# pul etek: iki yan levha (hesapsız)
def pul(u,v,t0=.325,t1=2.95,yb=1.055,L=.415):
    th=t0+(t1-t0)*u; l=L*(1-.10*np.exp(-(u/.10)**2)-.06*np.exp(-((1-u)/.10)**2)); y=yb-l*v; r=BI.r(th[0],np.full(th.shape[1],1.03),0.); r=gf(np.r_[r[:1].repeat(6),r,r[-1:].repeat(6)],3)[6:-6][None]+.030+.082*v+.008*sin(np.clip(v,0,1)*pi)-.004*cos(th*2)*v; return r*sin(th),y,r*cos(th)
PL=levha(pul,30,10); PLT=levha(lambda u,v:pul(u,v,0.,TAU),60,8); PLT=(PLT[0]+v3(0,0,0)+nrm(PLT[0]*[1,0,1])*.014,PLT[1]); KMR=torna([(1.,1.135),(1.,1.00)],48); rk_=gf(BI.r(np.linspace(0,TAU,49),np.full(49,1.05),0.),2,mode='wrap')+.062; KMR=(np.stack([np.tile(rk_,2)*np.sin(np.tile(np.linspace(0,TAU,49),2)),KMR[0][:,1],np.tile(rk_,2)*np.cos(np.tile(np.linspace(0,TAU,49),2))],1),KMR[1]); av2=np.concatenate([av,PL[0]+vnor(PL[0],PL[1])*.010,(PL[0]+vnor(PL[0],PL[1])*.010)*[-1,1,1]]); af3=np.concatenate([af,np.c_[af[:,:0]]]) if 0 else af
def _ucgen(f): f=np.asarray(f); return f if f.shape[1]==3 else np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]])
etek('on',-.30,.30,1.045,lambda u:.565+.055*(1-np.abs(u*2-1))+.4*y1(u),26,64,.16,.034,.003,1.2); etek('uc1',.36,.66,1.04,lambda u:.40+.05*u,20,50,.20,.066,.005,1.5,.4,buk=.2); IS['uc1'][3].append(disa(PL[0]+nrm(PL[0]*[1,0,1])*.006,ucgen(PL[1])))
# pelerin
nu,nv=72,96; u=np.linspace(-1,1,nu); vv=np.linspace(0,1,nv); BOYP=1.33; GEN=(.235,.60); sr=np.interp(np.abs(u),[0,.6,1],[1.492,1.500,1.505]); m=(wo('Hips','Chest','UpperArm.L','UpperArm.R')>.5)&(V[:,1]>.9)&(V[:,1]<1.56); tv,tf,_=kes(yumusat(V+N*.032,F,4),F,m); TI=Isin([(tv,tf)]); X=np.zeros((nv,nu,3))
# arkadan örten koni: sırt, kemer ve pul eteğin dışından geçer; pelerin bunun üstüne dökülür
kyy=[-.1,.05,.40,.62,.80,1.00,1.10,1.22,1.40,1.47,1.56]; kz_=lambda y:np.interp(y,kyy,[.300,.292,.268,.250,.232,.204,.188,.160,.130,.118,.100]); kx_=lambda y:np.interp(y,kyy,[.37,.36,.335,.315,.290,.248,.236,.222,.206,.186,.150])
def koni(th,y,p=0.): return np.stack(np.broadcast_arrays((kx_(y)+p)*sin(th),y,(kz_(y)+p)*cos(th)),-1)
yk=np.linspace(-.1,1.56,60); KO=koni(np.linspace(0,TAU,73)[None],yk[:,None]); KO=disa(KO.reshape(-1,3),ucgen(dortlu(60,73))); acs=1.02+.10*vv[:,None]; yy_=sr[None]-BOYP*vv[:,None]; X=koni(pi-u[None]*acs,yy_,.010+(.004+.034*vv[:,None])*(1+sin(u*13.5+.6)[None])*np.clip(vv[:,None]*3,0,1)); ke=np.zeros((nv,nu)); ke[0]=1; ke[1]=.9
ar=np.linalg.norm(np.diff(koni(pi-u[None]*acs,yy_,.02),axis=1),axis=2).sum(1)/2; GEN=(float(ar[0]),float(ar[-1]))
IS['pelerin']=(X.reshape(-1,3),dortlu(nv,nu),ke.ravel(),[KO],dict(kare=56,buyut=.045,buk=.6,ger=15,yer=1.,mes=.006,sur=6.)); PE=(nv,nu)
# çizme koncu
nv,nu=54,48; th=np.linspace(0,TAU,nu,endpoint=False); yy=np.linspace(.480,.095,nv); mL=(wo('Shin.L','Thigh.L','Foot.L')>.5)&(V[:,0]>0); lv,lf,_=kes(V+N*.004,F,mL); LI=Isin([(lv,lf)]); X=np.zeros((nv,nu,3))
for i,y in enumerate(yy): c=v3(*[np.interp(y,[AN[1],KE[1]],[AN[q],KE[q]]) for q in range(3)]); c[1]=y; r=LI.r(th,np.full(nu,y),c[2],c[0],.06); r=np.minimum(r,.088); r=np.convolve(np.r_[r[-3:],r,r[:3]],np.ones(7)/7,'valid')+.011; X[i]=c+np.stack([sin(th)*r,0*th,cos(th)*r],1)
g=np.arange(nv*nu).reshape(nv,nu); g=np.c_[g,g[:,:1]]; f=np.stack([g[:-1,:-1].ravel(),g[:-1,1:].ravel(),g[1:,1:].ravel(),g[1:,:-1].ravel()],1); ke=np.zeros((nv,nu)); ke[:6]=1; ke[-2:]=1; IS['konc']=(X.reshape(-1,3),f,ke.ravel(),[(lv,lf)],dict(kare=30,buyut=.12,buk=1.2,ger=22,yer=.9,mes=.004)); KON=(nv,nu)
if __name__=='__main__':
    H=hesapla({k:v for k,v in IS.items() if not os.environ.get('YALNIZ') or k in os.environ['YALNIZ'].split(',')})
    if os.environ.get('YALNIZ'): sys.exit()
    for ad,n_ in (('pant',2),('altL',1),('altR',1),('konc',1),('pelerin',2)): H[ad]=yumusat(H[ad],IS[ad][1],n_,.5,np.isin(np.arange(len(H[ad])),kenar(IS[ad][1])))
    hin=lambda ad:(H[ad],vnor(H[ad],IS[ad][1])); zem=dict(kes=False)
    # --- baş
    m=(V[:,1]>1.48)&(np.abs(V[:,0])<.14)&(wo('Head','Chest')>.6); v,f,_=kes(V,F,m); hv,hf=bol(v,f); hv=yumusat(hv,hf,1,.4); hn=vnor(hv,hf); lv_,lf_=seyrek(v,f,2400); k9=1.80/1.79; yz=dict(goz=tuple(EY),burun=(GY-.040,.175),agiz=(GY-.0755,.16,.0275),kas=(GY+.0225,.056),cene=GY-.120)
    M.ekle('bas',(lv_,lf_),'ten',[('Head',ss(lv_[:,1],1.51,1.57)),('Chest',1-ss(lv_[:,1],1.51,1.57))],aci=180,hi=(hv,hn),yog=2.2,yz=yz,renk='#c08a66',sakal=1.15,kasg=1.75,kasy=-.0035)
    M.ekle('goz',kure(tuple(EY),(.0158,.0158,.0158),12,8),'goz2','Head',ikiz=True,aci=180,goz=tuple(EY[:2]),ir=.0062,yog=1.5,kes=False,renk='#4a2f1a',renk2='#a8753c')
    # --- miğfer
    cz=.050; ezl=lambda y:np.interp(y,[1.69,1.80,1.90,1.96],[1.20,1.19,1.10,1.0]); yR=GY+.030
    pr=[(.1105,yR-.006),(.1135,yR+.020),(.1130,yR+.050),(.1070,yR+.088),(.0930,yR+.126),(.0720,yR+.160),(.0480,yR+.189),(.0290,yR+.210),(.0180,yR+.226)]; from scipy.interpolate import PchipInterpolator as PC; q_=np.linspace(0,1,14); pr=list(zip(PC(np.linspace(0,1,9),[p[0] for p in pr])(q_),PC(np.linspace(0,1,9),[p[1] for p in pr])(q_))); g=torna(pr,40,[ezl(y) for r,y in pr],(0,0,cz)); L_=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(pr),axis=0).T))]; A=np.stack([np.interp(g[2][:,1],np.linspace(0,1,2),[0,L_[-1]]),g[2][:,0]*.70],1); M.ekle('migfer',(g[0],g[1],A),'levhazirh','Head',aci=60,yog=1.6,oy=(.034,.058),**CEL)
    kb=[]; 
    for k in range(8): a=k*TAU/8+TAU/16; kb.append(tup([(sin(a)*(r+.0012),y,cz+cos(a)*(r+.0012)*ezl(y)) for r,y in pr[1:]],np.linspace(.0052,.0026,13),6,None))
    M.ekle('kaburga',birlestir(kb),'altin','Head',aci=180,yog=1.,**zem)
    pr2=[(.1120,yR-.010),(.1185,yR-.007),(.1200,yR+.006),(.1195,yR+.021),(.1165,yR+.025),(.1130,yR+.024)]; g=torna(pr2,40,1.20,(0,0,cz)); A=np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.050,g[2][:,0]*.75],1); M.ekle('kusakdemir',(g[0],g[1],A),'levhazirh','Head',aci=70,yog=1.8,bant=(.0,.0125),per=(.0195,.036),renk='#24487c',boya=1.)
    a=np.arange(16)*TAU/16+TAU/32; M.ekle('bantpercin',percin(np.stack([sin(a)*.1198,0*a+yR+.007,cz+cos(a)*.1198*1.20],1),nrm(np.stack([sin(a)*1.2,0*a,cos(a)],1)),.0048,6),'altin','Head',**zem)
    tp=torna([(.0215,yR+.216),(.0250,yR+.222),(.0195,yR+.230),(.0145,yR+.240),(.0190,yR+.247),(.0195,yR+.253),(.0125,yR+.262),(.0110,yR+.284),(.0135,yR+.290),(.0001,yR+.290)],16,1.,(0,0,cz)); M.ekle('tepelik',tp,'altin','Head',aci=50,yog=1.2,**zem)
    # alınlık: altın kurt kulaklı kalkancık, ortada kızıl taş
    zf=lambda x,y:cz+np.sqrt(np.clip(1-(x/.1215)**2,0,1))*.1215*1.20-.55*np.clip(y-yR-.02,0,1)**1.35
    bic=np.array([(0,-.012),(.018,-.004),(.026,.014),(.024,.034),(.034,.062),(.017,.052),(.007,.060),(0,.080)]); u_=np.linspace(0,1,9)
    def aln(u,v): y=-.012+v*.092; x=np.interp(y,[-.012,-.004,.014,.034,.050,.060,.080],[.004,.018,.026,.024,.0165,.0085,.0006]); X_=(u-.5)*2*x; return X_,yR+y,zf(X_,yR+y)+.0075+.0030*cos((u-.5)*pi)
    M.ekle('alinlik',kalin(levha(aln,6,8),.005),'altin','Head',aci=50,yog=1.8); M.ekle('tas',kure((0,yR+.020,zf(0,yR+.02)+.011),(.0085,.0110,.0060),10,7),'siyah','Head',aci=180,renk='#8a0d14',pr=.12,yog=1.5,kes=False)
    # sorguç: at kılı
    top=v3(0,yR+.286,cz); L=[]
    for i in range(126):
        a=rs.rand()*TAU; q=rs.rand()**.6; o=top+v3(sin(a)*.011*q,rs.rand()*.006-.004,cos(a)*.011*q); ya=(rs.rand()-.5)*.75*(.35+q); by=.40+.20*rs.rand(); uu=np.array([0,.045,.10,.165,.25,.37,.55,.78,1.])[:,None]; hz=.62+.30*rs.rand(); P=o+v3(ya*.34,0,0)*uu**.8+v3(0,1,0)*(.115*np.sin(np.clip(uu*2.3,0,1)*pi*.62)*(.8+.4*rs.rand())-by*np.clip(uu-.16,0,1)**1.25)+v3(0,0,-1)*(.215*hz*(1-np.exp(-uu*3.4)))+v3(1,0,0)*.012*np.sin(uu*7+a); r=.0050*np.array([.5,.8,.95,1.,1.,.95,.80,.50,.10])*(.8+.6*rs.rand()); g=tup(P,r,3,None,T=nrm(np.gradient(P,axis=0)),rb=r*.45,kapak=False); L.append((g[0],g[1],np.stack([g[2][:,0]*.3+rs.rand(),g[2][:,1]],1)))
    g=birlestir(L); t=ss(np.linalg.norm(g[0]-top,axis=1),.05,.30); M.ekle('sorguc',g,'kil',[('Head',1-t),('Sorguc',t)],aci=180,yog=.8,dip='#4a0a10',renk='#a51b28',uc='#d9454a',**zem)
    # --- yüz siperi (ayrı ağ 2)
    def sip(u,v):
        th=np.radians((u-.5)*2*84); x0=np.interp(v,[0,.35,.7,1],[.1175,.1150,.1040,.0800]); z1=np.interp(v,[0,.25,.45,.7,1],[.1455,.1500,.1530,.1480,.1290]); p=2.25; r=(np.abs(sin(th)/x0)**p+np.abs(cos(th)/z1)**p)**(-1/p); x=r*sin(th); z=cz+r*cos(th)+.019*np.exp(-(x/.021)**2)*np.interp(v,[0,.2,.5,1],[.25,.75,1.,.75]); ya=yR+.002-(.158+.018*np.exp(-(x/.045)**2)-.050*sm_(np.abs(th),.75,1.45))*v; return x,ya,z
    sm_=lambda x,a,b:ss(x,a,b); g=levha(sip,30,16); hg=levha(sip,90,50); A=kenaroz(g[0],g[1]); M.ekle('siper',(g[0],g[1],A),'yuzluk','Head',aci=180,hi=(hg[0],vnor(hg[0],hg[1])),yog=3.2,goz=GY+.002,grup=2,golgesiz=2,**CEL); t=np.linspace(0,1,44); P=np.stack(sip(t,np.ones(44)),1); M.ekle('siperbiye',biye(P,.0034,40,6,False,yum=1),'altin','Head',aci=180,yog=.9,grup=2,golgesiz=2,**zem)
    # yanaklık (açık yüzde, ayrı ağ 3)
    def yan(u,v): th=np.radians(62+58*u); k=1-v; w_=(.35+.65*k**.5); th=np.radians(66+ (u*54)*w_+10*v); r=.1165-.012*v; return r*sin(th),yR-.004-.128*v,cz+r*cos(th)*np.interp(v,[0,1],[1.18,1.10])
    g=levha(yan,7,9); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('yanaklik',kalin(g,.004),'levhazirh','Head',ikiz=True,aci=60,yog=1.9,bant=(.0,.0062),grup=3,**MAV)
    # --- halka zırh boyunluk
    nv_,nu_=9,40; th=np.linspace(0,TAU,nu_+1); an=np.minimum(th,TAU-th); yt=np.interp(an,[0,.55,.95,1.25,pi],[GY-.128,GY-.115,GY-.03,yR,yR]); rt=np.interp(an,[0,.6,1.1,1.57,2.3,pi],[.088,.094,.110,.112,.120,.126]); yb=np.interp(an,[0,1.57,pi],[1.475,1.515,1.490]); rb=np.interp(an,[0,.8,1.57,2.4,pi],[.135,.150,.175,.155,.140]); vv=np.linspace(0,1,nv_)[:,None]; cz_=cz*(1-vv)+.008*vv; r=rt*(1-vv**1.5)+rb*vv**1.5+.004*sin(th*11)*vv; X=np.stack([r*sin(th),yt*(1-vv)+yb*vv+0*th,cz_+r*cos(th)],-1); A=np.stack([np.tile(th/TAU,(nv_,1)),np.tile(vv,(1,nu_+1))],-1); g=izgara(X,A); kk=ss(g[0][:,1],1.51,1.62); M.ekle('boyunluk',g,'orgu_zirh',[('Head',kk),('Chest',1-kk)],aci=180,su=96,sv=22,yog=1.3)
    # --- kızıl atkı
    nv_,nu_=26,150; th=np.linspace(0,TAU,nu_); vv=np.linspace(0,1,nv_)[:,None]; an=np.minimum(th,TAU-th); y0=np.interp(an,[0,1.57,pi],[1.520,1.548,1.556]); y1_=np.interp(an,[0,.8,1.57,pi],[1.435,1.468,1.505,1.485]); r0=np.interp(an,[0,.8,1.57,2.4,pi],[.142,.150,.166,.156,.146]); r1=np.interp(an,[0,.8,1.57,2.4,pi],[.165,.176,.188,.176,.160]); q=vv*3.4+.45*sin(th+.7)+.18*sin(th*3+1.)+.05*sin(th*9); kv=np.abs(np.mod(q,1)-.5)*2; r=r0+(r1-r0)*vv**.8+.012-.030*np.clip(1-vv/.10,0,1)**2+.012*kv**.7+.0015*sin(th*29+vv*8); X=np.stack([r*sin(th),y0*(1-vv)+y1_*vv+.006*kv,.012+r*cos(th)],-1); hk=(X.reshape(-1,3),vnor(X.reshape(-1,3),dortlu(nv_,nu_))); G,sv,su=ince_izgara(X,nv_,nu_,3,4); g=izgara(G); M.ekle('atki',(g[0],g[1],np.stack([np.repeat(np.minimum(sv,1-sv),len(su))*.12+.004,np.tile(su,len(sv))],1)),'dokuma',[('Chest',.75),('Head',.25)],aci=180,hi=hk,yog=1.,**KIZ)
    yumh=lambda P:gf(P,9,axis=0,mode='wrap')
    # --- göğüs levhası
    gv,gf_=GOG; gn=vnor(gv,gf_); a,b=seyrek(gv,gf_,1700); M.ekle('gogus',(a,b,kenaroz(a,b)),'gogus',bw(a,('Hips','Chest')),aci=180,hi=(gv,gn),yog=1.7,**CEL)
    for i,R_ in enumerate(halkalar(gf_)): 
        P=gv[R_]; 
        if len(P)>30: M.ekle('gogusbiye%d'%i,biye(yumh(P),.0038,min(56,max(26,len(P)//5)),5,True,yum=3),'altin',bw(biye(yumh(P),.0038,min(56,max(26,len(P)//5)),5,True,yum=3)[0],('Hips','Chest')),aci=180,yog=.8,**zem)
    # pul bel (göğsün altından kuşağa)
    YI=Isin([(V+N*.018,F)] if 0 else [kes(V+N*.020,F,(wo('Hips','Chest')>.6))[:2]]); nv_,nu_=5,44; th=np.linspace(0,TAU,nu_+1); vv=np.linspace(0,1,nv_)[:,None]; X=np.zeros((nv_,nu_+1,3))
    for i,y in enumerate(np.linspace(1.185,1.02,nv_)): r=gf(YI.r(th,np.full(nu_+1,y),0.),1.5,mode='wrap')+.010; X[i]=np.stack([r*sin(th),0*th+y,r*cos(th)],1)
    g=izgara(X,np.stack([np.tile(th/TAU,(nv_,1)),np.tile(vv,(1,nu_+1))],-1)); M.ekle('pulbel',g,'lamel',bw(g[0],('Hips','Chest')),aci=180,su=40,sv=5,yog=1.3,koyu='#23272e',orta='#6a717c',acik='#cfd4da',ip='#8e1a1c')
    # --- omuzda altın kabaralar (pelerini tutan)
    for ad,s in (('kabara',1),):
        o=v3(.108,1.452,0); r_=Isin([(gv,gf_)]).r(np.array([np.arctan2(.108,.1)]),np.array([1.452]),0.)[0]; tq=np.arctan2(.108,.10); o=v3(sin(tq)*r_,1.452,cos(tq)*r_); n_=nrm(v3(sin(tq)*.7,.35,cos(tq))); t_=nrm(np.cross(v3(0,1,0),n_)); RR=np.stack([t_,np.cross(n_,t_),n_],1); oK=o
    q=np.linspace(-1,1,11); P=np.stack([q*(oK[0]-.02),1.452-.032*(1-q**2),0*q],1); P[:,2]=[Isin([(gv,gf_)]).r(np.array([np.arctan2(p[0],.13)]),np.array([p[1]]),0.)[0]*cos(np.arctan2(p[0],.13))+.010 for p in P]; M.ekle('zincir',zincir(P,.0085,24),'altin','Chest',yog=.7,**zem)
    # --- kurt postu
    m=(wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); pv,pf,_=kes(yumusat(V+N*.040,F,5),F,m); LMK=([0,.45,.75,1.1,1.57,2.3,pi],[.012,.030,.115,.165,.175,.165,.150]); X,fz,Lz=zarf(pv,pf,LMK,([0,.6,1.57,pi],[.128,.135,.140,.135]),([0,.7,1.57,pi],[1.500,1.520,1.545,1.535]),nv=26,nu=96,pay=.012,kalk=.022); PO=X; G,sv,su=ince_izgara(halkala(X).reshape(-1,3),26,97,5,3); g=izgara(G); wp=lambda P:[(k,w*(.5 if k!='Chest' else 1.)) if k!='Chest' else (k,1-.5*sum(q for kk,q in bw(P,('Chest','UpperArm.L','UpperArm.R')) if kk!='Chest')) for k,w in bw(P,('Chest','UpperArm.L','UpperArm.R'))]
    M.ekle('post',(g[0],g[1],np.stack([np.tile(su,len(sv))*9,np.repeat(1-sv,len(su))],1)),'kil',wp(g[0]),aci=180,yog=.7,dip='#17120f',renk='#4a3f35',uc='#7d6f5f')
    L=[]; Nz=vnor(X.reshape(-1,3),fz).reshape(X.shape)
    rat=lambda an:np.interp(an,[0,.8,1.57,2.4,pi],[.165,.176,.188,.176,.160]); SA=np.linspace(.03,1.0,13)
    for r_i,vr in enumerate(SA):
        for k in range(136):
            a=(k+.5*(r_i%2)+.9*(rs.rand()-.5))/136*96; i0=int(np.floor(a))%96
            if Lz[i0]<.06: continue
            i=np.clip(vr+(rs.rand()-.5)*.05,0,1)*25; iz=int(min(i,24)); o=X[iz,i0]*(1-(i-iz))+X[min(iz+1,25),i0]*(i-iz); q_=o+(X[iz,(i0+1)%96]-X[iz,i0])*(a%1); o=q_; n_=Nz[iz,i0]
            if np.hypot(o[0],o[2]-.012)<rat(abs(np.arctan2(o[0],o[2]-.012)))-.012 and o[1]>1.46: continue
            d_=nrm(X[min(iz+1,25),i0]-X[max(iz-1,0),i0]); L.append((lambda g:(g[0],g[1],np.stack([g[2][:,0]*.6+rs.rand(),g[2][:,1]],1)))(tel(o-n_*.010,nrm(d_+n_*(.30+.30*rs.rand())+rs.randn(3)*.20),n_,(.060+.040*rs.rand())*(1.25 if r_i>=11 else 1.),.0044+.0030*rs.rand(),.38,3,-.016)))
    g=birlestir(L); M.ekle('kurk',g,'kil',wp(g[0]),aci=180,hi=(X.reshape(-1,3),Nz.reshape(-1,3)),yog=.62,kes=False,golgesiz=1,**KUR)
    # --- kol: halka zırh yen, omuz levhaları, dirseklik, kolluk, eldiven
    m=(wo('UpperArm.L','Forearm.L')>.05)&(V[:,0]>.11); v,f,_=kes(V+N*.0135,F,m); v=yumusat(v,f,6); v,f=dilimle(v,f,np.minimum((v-SH)@v3(.95,-.2,0)+.035,.45-((v-EL)@db)/Lf)); a,b=seyrek(v,f,900); t=np.where((a-EL)@db>0,.29+(a-EL)@db,.29+(a-EL)@da); c_=np.where(((a-EL)@db>0)[:,None],EL+np.outer((a-EL)@db,db),EL+np.outer((a-EL)@da,da)); d_=a-c_; an=np.arctan2(d_@v3(0,0,1),d_@nrm(np.cross(v3(0,0,1),da))); M.ekle('yen',(a,b,np.stack([an/TAU,t/.42],1)),'orgu_zirh',bw(a,('Chest','UpperArm.L','Forearm.L')),aci=180,ikiz=True,su=44,sv=52,yog=1.1)
    av_=j('finger3-3.L')-KN; av_=nrm(av_-db*(av_@db)); Rk=np.stack([np.cross(av_,db),av_,db],1)
    def yaprak(i): # omuz yaprağı i: 0 en üst (kubbe)
        Ra=yoneR(da,(0,0,1)); Lh=np.linalg.norm(EL-SH); a0=SH+v3(-.004,.030,0)
        def f(u,v):
            an=(u-.5)*pi*(1.36-.06*i); t=(-.10+.36*v) if i==0 else (.155+.135*(i-1)+.215*v); r=(.092-.0035*i)+.010*v+.007*sin(v*pi)
            if i==0: r=r*np.sqrt(np.clip(1-((1-v)*.86)**2.4,.05,1))
            uc=.030*np.exp(-((u-.5)/.16)**2)*v; q=a0+da*((t+uc)*Lh)[...,None]+Ra[:,1]*(sin(an)*r)[...,None]+Ra[:,0]*(cos(an)*r*1.04)[...,None]; return q[...,0],q[...,1],q[...,2]
        return f
    for i in (3,2,1,0):
        f=yaprak(i); g=levha(f,20,8 if i==0 else 5); a=kenaroz(g[0],g[1]); W_=[('Chest',.50-.12*i),('UpperArm.L',.50+.12*i)]; M.ekle('omuz%d'%i,kalin((g[0],g[1],a),.0045),'levhazirh',W_,aci=55,ikiz=True,yog=1.5 if i==0 else 1.2,bant=(.0,.0105),**(dict(oy=(.016,.040)) if i==0 else dict(per=(.017,.030))),**(CEL if i%2==0 else MAV))
        t=np.linspace(0,1,40); M.ekle('omuz%db'%i,biye(np.stack(f(t,np.ones(40)),1),.0036,28,5,False,yum=1),'altin',W_,ikiz=True,aci=180,yog=.8,**zem)
    di=nrm(EL-(SH+WR)/2); Rd_=np.stack([nrm(np.cross(nrm(da+db),di)),nrm(da+db),di],1); g=torna([(.060,-.020),(.062,-.006),(.056,.012),(.040,.028),(.018,.039),(.0001,.043)],18,1.15); A=np.stack([g[2][:,1]*.075,g[2][:,0]*.36],1); M.ekle('dirsek',(*tasi((g[0],g[1]),Rd_@don(90),EL+di*.012),A),'levhazirh',[('UpperArm.L',.5),('Forearm.L',.5)],ikiz=True,aci=60,yog=1.4,bant=(.0,.011),**CEL)
    M.ekle('dirsekuc',tasi(torna([(.012,.036),(.0135,.043),(.008,.050),(.0001,.062)],10),Rd_@don(90),EL+di*.012),'altin',[('UpperArm.L',.5),('Forearm.L',.5)],ikiz=True,aci=50,**zem)
    fr=lambda t:.0665-.0205*t+.006*np.exp(-((t-.30)/.25)**2); yz_=lambda t,an,r:EL+db*(t*Lf)[...,None]+(-av_)*(cos(an)*r)[...,None]+Rk[:,0]*(sin(an)*r)[...,None]
    def kolc(u,v): t=.21+.70*v; an=(u-.5)*TAU; r=fr(t)+.005*np.exp(-(v/.06)**2)+.007*np.clip((v-.80)/.2,0,1)**1.5; q=yz_(t,an,r); return q[...,0],q[...,1],q[...,2]
    g=levha(kolc,26,10); a=np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.185,g[2][:,0]*.36],1); M.ekle('kolluk',(g[0],g[1],a),'levhazirh','Forearm.L',ikiz=True,aci=180,yog=1.5,bant=(.0,.012),oy=(.022,.050),**MAV)
    for q_,t_ in (('a',.0),('b',1.)): P=np.stack(kolc(np.linspace(0,1,33)[:-1],np.full(32,t_)),1); M.ekle('kollukbiye'+q_,biye(P,.0038,26,6,True,yum=0),'altin','Forearm.L',ikiz=True,aci=180,yog=.8,**zem)
    m=(wo('Hand.L','Forearm.L')>.5)&((V-WR)@db>-.055)&(V[:,0]>.3); v,f,_=kes(V+N*.0025,F,m); hv,hf=bol(v,f); hn=vnor(hv,hf); a,b=seyrek(v,f,1500); M.ekle('el',(a,b,np.stack([np.full(len(a),.05),a[:,1]],1)),'kosele',bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(hv,hn),yog=1.1,kenar=0,asin=.8,**DERK)
    K4=[j('finger%d-1.L'%q) for q in (2,3,4,5)]; ek=nrm(K4[0]-K4[3]); bo=nrm((K4[1]+K4[2])/2-WR); ds=nrm(np.cross(ek,bo)); ds=ds if ds@av_<0 else -ds; bo=nrm(np.cross(ds,ek)*np.sign(np.cross(ds,ek)@bo)); Lb=np.linalg.norm((K4[1]+K4[2])/2-WR)
    def els(i):
        def f(u,v): x=(u-.5)*2; w_=.047-.004*i*0; t=-.02+.34*i+.44*v; h=.0185+.0065*(1-x**2)-.012*np.abs(x)**3+.003*v-.0012*i; q=WR+ek*(x*w_*(.90+.12*(t)))[...,None]+bo*(t*Lb)[...,None]+ds*h[...,None]; return q[...,0],q[...,1],q[...,2]
        return f
    for i in (2,1,0): g=levha(els(i),8,3,ters=True); M.ekle('elust%d'%i,kalin((g[0],g[1],kenaroz(g[0],g[1])),.003),'levhazirh','Hand.L',ikiz=True,aci=60,yog=1.3,bant=(.0,.0042),**(CEL if i%2==0 else MAV))
    pn=[];
    for q in (2,3,4,5):
        for s_,(p0,p1) in enumerate(((j(f'finger{q}-1.L'),j(f'finger{q}-2.L')),(j(f'finger{q}-2.L'),j(f'finger{q}-3.L')))): 
            d_=nrm(p1-p0); o=(p0+p1)/2; n_=ds if s_==0 else nrm(bo*1.0+ds*.25); n_=nrm(n_-d_*(n_@d_)); e_=np.cross(d_,n_); ln=np.linalg.norm(p1-p0)*.52; pn.append(tasi(kure((0,0,0),(.0112,.0062,ln),8,6),np.stack([e_,n_,d_],1),o+n_*.0105))
    M.ekle('parmakzirh',birlestir(pn),'levhazirh','Hand.L',ikiz=True,aci=180,yog=1.,**CEL,**zem)
    # --- etekler
    H['on']=H['on']+np.stack([0*H['on'][:,0],0*H['on'][:,0],.016*ss(H['on'][:,1],1.0,.80)],1)
    def etk(ad,kv,ku,mat,yan,kuy=None,A2=None,**mp):
        nv,nu,L=GR[ad]; X=H[ad].reshape(nv,nu,3); G,sv,su=ince_izgara(H[ad],nv,nu,kv,ku); g=izgara(G); w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[nv*2//3],axis=0),axis=1))]; ku_=np.interp(su,np.linspace(0,1,nu),w); d1=np.minimum(ku_,w[-1]-ku_)[None]+0*sv[:,None]; l=np.interp(su,np.linspace(0,1,nu),L); d2=(1-sv)[:,None]*l[None]; A=np.stack([np.minimum(d1,d2).ravel(),np.where(d1<d2,sv[:,None]*l[None],ku_[None]+.7).ravel()],1)
        if A2: A=np.stack([np.tile(ku_-w[-1]/2,len(sv)),(sv[:,None]*l[None]).ravel()],1); mp.update(yari=w[-1]/2,boy=float(L.max()))
        P=g[0]; k=ss(P[:,1],1.02,.84); s=ss(P[:,0],-.09,.09); kt=k*.88*(1-.72*ss(-P[:,2],-.03,.10)); W_=[('Hips',1-kt),('Thigh.L',kt*s),('Thigh.R',kt*(1-s))]; return M.ekle(ad,(P,g[1],A),mat,W_,aci=180,hi=hin(ad),**mp)
    for ad,y in (('altL',1),('altR',0)): etk(ad,4,3,'dokuma',y,yog=.85,bant=(.006,.022,'pirinc'),toz=(.38,.70),tozg=.35,**LAC)
    etk('on',4,3,'tabard',None,A2=1,yog=1.5); etk('uc1',4,3,'dokuma',1,yog=.8,bant=(.010,.020,'pirinc'),**KIZ)
    g=kalin((PL[0],PL[1],PL[2]),.007); k=ss(g[0][:,1],1.03,.84)*.88*(1-.92*ss(-g[0][:,2],-.04,.09)); M.ekle('puletek',g,'lamel',[('Hips',1-k),('Thigh.L',k)],ikiz=True,aci=60,su=26,sv=10,yog=1.35,koyu='#23272e',orta='#6a717c',acik='#cfd4da',ip='#8e1a1c')
    t=np.linspace(0,1,60); Pk=np.concatenate([np.stack(pul(np.zeros((1,12)),np.linspace(0,1,12)[None]),-1)[0][:-1] if 0 else np.zeros((0,3)),np.stack(pul(t[None],np.ones((1,60))),-1)[0]]); g=biye(Pk,.0050,44,6,False,yum=1); k=ss(g[0][:,1],1.03,.84)*.88*(1-.92*ss(-g[0][:,2],-.04,.09)); M.ekle('puletekbiye',g,'kosele',[('Hips',1-k),('Thigh.L',k)],ikiz=True,aci=180,yog=.7,renk='#8a1a20',renk2='#3a070c',**zem)
    # --- kuşak, kemer, kurt başı toka
    YK=Isin([kes(V+N*.026,F,(wo('Hips','Chest')>.6))[:2],(PL[0],ucgen(PL[1])),(PL[0]*[-1,1,1],ucgen(PL[1])[:,::-1]),(H['on'],IS['on'][1])]); nv_,nu_=34,200; th=np.linspace(0,TAU,nu_); vv=np.linspace(0,1,nv_); yk=1.012+.110*vv[:,None]+.006*sin(th+.5)[None]; rb=np.stack([YK.r(th,yk[i]) for i in np.linspace(0,nv_-1,6).astype(int)]); rb=np.stack([np.interp(vv,np.linspace(0,1,6),rb[:,i]) for i in range(nu_)],1); rb=gf(gf(rb,4,axis=1,mode='wrap'),4,axis=0); q=vv[:,None]*4.2+.40*sin(th+1.)[None]+.14*sin(th*3+vv[:,None]*2)+.06*sin(th*7+1.); kv2=np.abs(np.mod(q,1)-.5)*2; r=rb+.007+.0085*kv2**.7+.010*sin(vv*pi)[:,None]**.5; X=np.stack([r*sin(th),yk,r*cos(th)],-1); G,sv,su=ince_izgara(X,nv_,nu_,3,4); g=izgara(G); M.ekle('kusak',(g[0],g[1],np.stack([np.repeat(np.minimum(sv,1-sv),len(su))*.11+.003,np.tile(su,len(sv))],1)),'dokuma',[('Hips',1-ss(g[0][:,1],1.05,1.13)*.5),('Chest',ss(g[0][:,1],1.05,1.13)*.5)],aci=180,hi=(X.reshape(-1,3),vnor(X.reshape(-1,3),dortlu(nv_,nu_))),yog=1.,**KIZ)
    KI=Isin([(X.reshape(-1,3),dortlu(nv_,nu_))]); Q,T_,N_,B_,g=sar(KI,[(t,1.064) for t in np.linspace(-pi,pi,13)],.052,.0055,.004,56); M.ekle('kemer',g,'kosele','Hips',aci=50,dikis=.0055,yog=1.25,**DER); k=[i for i in range(2,55) if abs(i-28)>4 and i%3==0]; M.ekle('kemerkabara',percin(Q[k]+N_[k]*.0055,N_[k],.0092,8),'altin','Hips',yog=1.1,**zem)
    o,n_=Q[28]+N_[28]*.004,N_[28]; Rb=np.stack([nrm(np.cross(v3(0,1,0),n_)),v3(0,1,0),n_],1); KH=Heykel(.008); B=lambda x,y,z:o+Rb@v3(x,y,z)
    KH.el(B(0,.010,.006),(.036,.030,.020),'Hips').ko(B(0,.004,.018),B(0,-.026,.034),.020,.0125,'Hips',1.05,.85).el(B(0,-.028,.040),(.0085,.0060,.0070),'Hips',k=.004).ko(B(0,-.022,.018),B(0,-.044,.024),.0125,.0080,'Hips',1.2,.7,k=.004)
    for s in (1,-1): KH.ko(B(s*.022,.026,.006),B(s*.031,.058,.004),.0125,.0022,'Hips',1.,.55,k=.006).ko(B(s*.006,.016,.024),B(s*.026,.023,.017),.0062,.0050,'Hips',k=.004).el(B(s*.0135,.0095,.0275),(.0060,.0036,.0050),'Hips',k=.002,op=-1).ko(B(s*.030,.004,.004),B(s*.047,-.014,-.002),.0125,.0020,'Hips',1.,.6,k=.005).ko(B(s*.027,-.010,.006),B(s*.039,-.034,.0),.0115,.0020,'Hips',1.,.6,k=.005).ko(B(s*.007,-.036,.031),B(s*.007,-.048,.031),.0028,.0008,'Hips',k=.002)
    M.heykel('kurttoka',KH,1100,'kurtdokum',hh=.0022,yog=2.6,aci=180)
    # --- bacak: pantolon, çizme, dizlik, baldırlık, ayak levhaları
    X=H['pant']; a,b=seyrek(X,PAN,900); M.ekle('pant',(a,b,np.c_[a[:,:1]*0+.1,a[:,1:2]]),'dokuma',bw(a,('Hips','Thigh.L','Shin.L')),aci=180,ikiz=True,hi=hin('pant'),yog=.55,toz=(.35,.75),**LAC)
    G,sv,su=ince_izgara(halkala(H['konc'].reshape(*KON,3)).reshape(-1,3),KON[0],KON[1]+1,3,3); g=izgara(G); wc=lambda P:[('Shin.L',1-ss(P[:,1],.16,.09)*.6),('Foot.L',ss(P[:,1],.16,.09)*.6)]; M.ekle('konc',(g[0],g[1],np.stack([np.repeat(1-sv,len(su))*.38+.02,np.tile(su,len(sv))*.4],1)),'kosele',wc(g[0]),aci=180,ikiz=True,hi=hin('konc'),yog=.9,kenar=0,toz=(.02,.42),tozg=.6,**DER)
    KX=H['konc'].reshape(*KON,3); yK=KX[:,:,1].mean(1)
    def bal(u,v): # baldırlık: ön levha
        y=.462-.325*v+.045*np.exp(-((u-.5)/.16)**2)*(1-v)**2-.030*np.exp(-((u-.5)/.20)**2)*v**3; an=(u-.5)*2*(1.62-.35*v); c=np.stack([np.interp(y,[AN[1],KE[1]],[AN[q],KE[q]]) for q in range(3)],-1); r=np.interp(y,[.13,.20,.32,.42,.50],[.0600,.0600,.0745,.0760,.0740])+.007; r=r+.010*np.exp(-((u-.5)/.055)**2); return c[...,0]+sin(an)*r,y,c[...,2]+cos(an)*r+.004
    g=levha(bal,20,12); hg=levha(bal,60,36); A=kenaroz(g[0],g[1]); M.ekle('baldirlik',kalin((g[0],g[1],A),.004),'levhazirh','Shin.L',ikiz=True,aci=70,yog=1.4,bant=(.0,.0095),oy=(.016,.034),**CEL); t=np.linspace(0,1,40); P=np.concatenate([np.stack(bal(t,np.zeros(40)),1),np.stack(bal(np.ones(16),np.linspace(.06,.94,16)),1),np.stack(bal(t[::-1],np.ones(40)),1),np.stack(bal(np.zeros(16),np.linspace(.94,.06,16)),1)]); M.ekle('baldirbiye',biye(P,.0036,54,5,True,yum=1),'altin','Shin.L',ikiz=True,aci=180,yog=.8,**zem)
    kd=KE+v3(0,.010,.012); g=torna([(.070,-.012),(.073,.006),(.066,.030),(.048,.051),(.022,.063),(.0001,.066)],20,1.12); A=np.stack([g[2][:,1]*.095,g[2][:,0]*.42],1); M.ekle('dizlik',(*tasi((g[0],g[1]),don(90),kd),A),'levhazirh',[('Thigh.L',.5),('Shin.L',.5)],ikiz=True,aci=60,yog=1.4,bant=(.0,.012),**CEL); M.ekle('dizuc',tasi(birlestir([torna([(.019,.055),(.021,.063),(.013,.071),(.0001,.077)],12)]),don(90),kd),'altin',[('Thigh.L',.5),('Shin.L',.5)],ikiz=True,aci=50,**zem)
    L=[]; q=KX[1]; c=q.mean(0)
    for r_ in range(2):
        for k in range(30): p=q[int((k+.5*r_)/30*KON[1])%KON[1]]; n_=nrm((p-c)*[1,0,1]); g=tutam(p+n_*.002+v3(0,.012-.014*r_,0),nrm(n_*(.75+.3*rs.rand())+v3(0,-.75,0)+rs.randn(3)*.18),.050+.022*rs.rand(),.0120,.4,3); L.append((g[0],g[1],np.stack([g[2][:,0]*.4+rs.rand(),g[2][:,1]],1)))
    fd=nrm(v3(.030,0,.170)); fs=np.cross(v3(0,1,0),fd); fp=lambda x,y,z:v3(.196,0,.0)+fd*z+fs*x+v3(0,y,0); Hy=Heykel(.02); Hy.el(fp(0,.062,-.020),(.043,.060,.050),'Foot.L').ko(fp(0,.088,.005),fp(.002,.046,.115),.046,.036,'Foot.L',1.08,1.).ko(fp(.002,.040,.100),fp(-.004,.036,.176),.041,.028,'Foot.L',1.18,.92,k=.02).ko(fp(0,.12,-.004),fp(0,.075,-.002),.046,.046,'Foot.L').ku(fp(0,-.03,.05),(.09,.0335,.2),'Foot.L',(0,10,0),r=.002,k=.004,op=-1)
    M.heykel('ayak',Hy,800,'kosele',ikiz=True,hh=.006,yog=.9,kenar=0,ham=1,toz=(.0,.16),tozg=.55,**DER)
    def ayk(i):
        z0=[.026,.064,.102,.140][i]; 
        def f(u,v): z=z0+(.054 if i<3 else .070)*v; an=(u-.5)*pi*1.02; t_=np.clip((z-.140)/.070,0,1); bz_=np.sqrt(np.clip(1-t_**2.6,0,1)); w_=np.interp(z,[.02,.08,.14],[.056,.0615,.0630])*np.maximum(bz_,.03); h=.012+(np.interp(z,[.02,.06,.10,.14,.21],[.128,.106,.089,.0790,.070])-.012)*np.maximum(bz_,.02); x=sin(an)*w_; y=.012+(h-.012+.0105)*np.clip(cos(an),0,1)**.62; p=fp(0,0,0)[None,None]+fd*(z+.006*cos(an))[...,None]+fs*x[...,None]; return p[...,0],y,p[...,2]
        return f
    for i in (0,1,2,3): g=levha(ayk(i),12,4 if i<3 else 8); M.ekle('ayaklevha%d'%i,kalin((g[0],g[1],kenaroz(g[0],g[1])),.003),'levhazirh','Foot.L',ikiz=True,aci=60,yog=1.1,bant=(.0,.0050),**(CEL if i%2 else MAV))
    tb=[]
    for t in np.linspace(0,1,41)[:-1]: a_=t*TAU; z=.070+.127*cos(a_); x=(.0485+.0085*np.clip((z-.02)/.12,0,1)-.010*np.exp(-((z-.045)/.030)**2))*sin(a_); tb.append(fp(x,0,z+.002))
    tb=np.array(tb+[tb[0]]); u_=np.stack([tb*[1,0,1]+v3(0,y,0)+(tb-tb[:-1].mean(0))*k_ for y,k_ in ((.004,-.99),(.001,.0),(.006,.035),(.018,.045),(.021,.0))]); M.ekle('taban',izgara(u_,np.stack(np.broadcast_arrays(np.full((5,1),.02),np.linspace(0,.6,41)[None]),-1)),'kosele','Foot.L',ikiz=True,aci=45,kenar=0,renk='#2a1a12',renk2='#0d0806',toz=(0,.1),tozg=.6)
    # --- pelerin: yırtık uç, kesikler
    nv,nu=PE; uu,vv=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); w=GEN[0]+(GEN[1]-GEN[0])*vv; Ar=np.stack([uu*w,vv*BOYP],-1).reshape(-1,2); x,y=Ar.T; n1=lambda x:.030*sin(x*21+.4)+.022*sin(x*47+1.)+.014*sin(x*103+2.)+.010*np.abs(sin(x*160)); s=BOYP-.050-n1(x)-y; yir=[(-.36,.30,.030),(-.20,.17,.020),(.05,.22,.024),(.24,.36,.034),(.41,.16,.018)]
    for x0,h,wd in yir: k=(y-(BOYP-h))/h; s=np.minimum(s,np.where(k>0,(np.abs(x-x0-.012*sin(y*30))-wd*k**1.4),(np.hypot(x-x0,(y-(BOYP-h))))))
    P,f_,Np,A2=dilimle(H['pelerin'],IS['pelerin'][1],s,vnor(H['pelerin'],IS['pelerin'][1]),np.c_[Ar,0*x]); a,b=seyrek(P,f_,3000)
    from scipy.spatial import cKDTree; dd,ii=cKDTree(P).query(a,k=3); wq=1/np.maximum(dd,1e-6); wq/=wq.sum(1,keepdims=True); Aa=(A2[ii]*wq[...,None]).sum(1)[:,:2]; kb=np.clip(Aa[:,1]/BOYP,0,1); wC=1-ss(kb,.0,.16); w1=ss(kb,.0,.16)*(1-ss(kb,.26,.50)); w3=ss(kb,.55,.85); w2=np.clip(1-wC-w1-w3,0,1); M.ekle('pelerin',(a,b,Aa),'pelerin',[('Chest',wC),('Cape',w1),('CapeMid',w2),('CapeHem',w3)],aci=180,hi=(P,nrm(Np)),yog=1.15,kes=False,boy=BOYP,gen=GEN,am=.265,ay=.66)
    # --- kılıç (sağ el) ve kalkan (sol ön kol): ayrı ağlar
    E_=tutus(j); GP,RD=E_['o'],E_['RD']; bilek('yigit2',E_,goz=EY)
    tb_=np.linspace(0,1,34); eg=lambda t:.115*t**2.1; gn=lambda t:.0185+.0060*np.exp(-((t-.72)/.16)**2)-.0235*np.clip((t-.80)/.20,0,1)**1.8; pr=np.array([(0,-1),(.55,-.40),(1.,.25),(.40,1.),(-.40,1.),(-1.,.25),(-.55,-.40),(0,-1)]); X=np.stack([np.stack([pr[:,0]*.0046*(1-.55*q),-eg(q)*-1*-1+pr[:,1]*max(gn(q),.0012),np.full(8,.070+.83*q)],1) for q in tb_]); g=izgara(X,np.stack(np.broadcast_arrays(np.linspace(0,1,8)[None],tb_[:,None]),-1)); M.ekle('kilic',ayna(tasi(g,RD,GP)),'namlu','Hand.R',grup=1,aci=30,yog=1.2,**zem)
    M.ekle('kilicsap',ayna(tasi(tup([(0,.004,-.095),(0,-.002,-.02),(0,0,.052)],[.0150,.0142,.0135],10,8),RD,GP)),'kosele','Hand.R',grup=1,kenar=0,yog=1.2,**DERK,**zem); M.ekle('kilicbalcak',ayna(tasi(birlestir([boynuz([(0,.098,.068),(0,.060,.054),(0,.020,.060),(0,-.020,.060),(0,-.060,.054),(0,-.098,.068)],[.0085,.0068,.0115,.0115,.0068,.0085],10,16),tasi(torna([(.016,-.016),(.022,-.008),(.020,.004),(.012,.014),(.0001,.018)],14),don(-90),(0,.006,-.105))]),RD,GP)),'altin','Hand.R',grup=1,aci=50,yog=1.3,**zem)
    no=nrm(-av_+.10*Rk[:,0]); xk=nrm(db-no*(db@no)); RS=np.stack([xk,np.cross(no,xk),no],1); RS=RS@don(0,0,-90) if 0 else RS; yk_=nrm(v3(0,1,0)-no*no[1]); RS=np.stack([np.cross(yk_,no),yk_,no],1); so=EL+db*.52*Lf-av_*.085; rk=.315; kz=lambda r:.052*(1-(r/rk)**2); pr=[(rk*q,kz(rk*q)) for q in (1.,.93,.82,.66,.48,.30)]+[(.30*rk*.72,kz(.2*rk)+.006),(.0001,kz(0)+.008)]; g=torna(pr,44); A=np.stack([g[0][:,0]/rk,-g[0][:,2]/rk],1); M.ekle('kalkan',(*tasi((g[0],g[1]),RS@don(90),so),A),'kalkanyuz','Forearm.L',grup=4,aci=180,yog=1.3,**zem); g=torna([(.0001,.012),(rk*.5,.006),(rk*.99,-.010)],36,ters=True); M.ekle('kalkanarka',tasi(g,RS@don(90),so),'kosele','Forearm.L',grup=4,aci=180,yog=.4,kenar=0,**DERK,**zem)
    a_=np.linspace(0,TAU,49); P=np.stack([sin(a_)*rk,0*a_-.003,cos(a_)*rk],1); g=tup(P,[.0100],8,None,kapak=False,T=nrm(np.stack([cos(a_),0*a_,-sin(a_)],1))); M.ekle('kalkancember',tasi(g,RS@don(90),so),'altin','Forearm.L',grup=4,aci=180,yog=.8,**zem); a_=np.arange(16)*TAU/16; P=np.stack([sin(a_)*rk*.885,0*a_+kz(rk*.885)+.001,cos(a_)*rk*.885],1); M.ekle('kalkanpercin',tasi(percin(P,np.stack([sin(a_)*.3,0*a_+1,cos(a_)*.3],1)/1.044,.0095,8),RS@don(90),so),'altin','Forearm.L',grup=4,yog=.9,**zem)
    M.kaydet()
