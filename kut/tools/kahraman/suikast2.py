"""Suikastçı, yeni görünüş denemesi: gagalı derin başlık, dökümlü omuz örtüsü, çapraz kapanan kaftan, yırtmaçlı uzun etekler,
pas rengi kuşak, bıçaklı çapraz kayış, gizli bıçaklı kolçak. Renkler eski modelinki. Özgün tasarım; simge kuzgun tamgası."""
from ortakk import *
I=insan('suikast',SUIKAST,1.79); V,F,W,J=I['V'],I['F'],I['W'],I['J']; KL=[str(k) for k in I['K']]; N=vnor(V,F); wo=lambda *a:sum(W[:,KL.index(k)] for k in a); r_=np.random.RandomState(5)
M=Model('suikast2'); j=lambda k:v3(*J[k])
M.kemik('Hips',None,(0,.965,0),(0,1.11,0)); M.kemik('Chest','Hips',(0,1.11,-.005),(0,1.50,0)); M.kemik('Head','Chest',(0,1.555,.02),(0,1.79,.045))
SH,EL,WR,KN=j('upperarm01.L'),j('lowerarm01.L'),j('wrist.L'),j('finger3-1.L'); HP,KE,AN=j('upperleg01.L'),j('lowerleg01.L'),j('foot.L')
M.kemik('UpperArm.L','Chest',SH,EL,1); M.kemik('Forearm.L','UpperArm.L',EL,WR,1); M.kemik('Hand.L','Forearm.L',WR,KN,1); M.kemik('Thigh.L','Hips',HP,KE,1); M.kemik('Shin.L','Thigh.L',KE,AN,1); M.kemik('Foot.L','Shin.L',AN,(.205,.03,.15),1)
M.kemik('Kuyruk.L','Hips',(.10,1.0,-.11),(.15,.50,-.20),1); M.kemik('Kusak','Hips',(-.02,1.0,.13),(-.03,.55,.2))
def bw(P,izin=None,k=8): # bedenden kemik payı
    w=aktar(P,V,W,k)
    if izin: m=np.array([q in izin for q in KL]); w=w*m; w/=np.maximum(w.sum(1,keepdims=True),1e-6)
    return [(q,w[:,i]) for i,q in enumerate(KL) if w[:,i].max()>.01]
GOV=('Hips','Chest','Head'); 
# ------------------------------------------------------------------ kumaş işleri
IS={}
# kol (sol, ikiz)
m=(wo('UpperArm.L','Forearm.L')>.05)&(V[:,0]>.11); v,f,_=kes(V+N*.011,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,3); da=nrm(EL-SH); db=nrm(WR-EL); v,f=dilimle(v,f,np.minimum((v-SH)@v3(.95,-.2,0)+.020,.93-((v-EL)@db)/np.linalg.norm(WR-EL)))
ke=np.zeros(len(v)); ke[kenar(f)]=1; t=np.clip(((v-EL)@db)/.27,0,1); ke=np.maximum(ke,(t>.30)*.6); IS['kol']=(v,f,ke,[(V,F)],dict(kare=40,buyut=.13,buk=.22,ger=12,yer=.55)); KOL=f
# yelek (gövde)
m=(wo('Hips','Chest','UpperArm.L','UpperArm.R')>.45)&(V[:,1]>.96)&(V[:,1]<1.56); v,f,_=kes(V+N*.015,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,6); ax=np.abs(v[:,0]); v,f=dilimle(v,f,np.minimum.reduce([.040-((ax-SH[0])*.944-(v[:,1]-SH[1])*.33),v[:,1]-1.0,1.528-v[:,1]]))
ke=np.zeros(len(v)); ke[kenar(f)]=1; ke[(np.abs(v[:,1]-1.065)<.035)]=1; IS['yelek']=(v,f,ke,[(V,F)],dict(kare=36,buyut=.040,buk=.5,ger=16,yer=.4)); YEL=f
# pantolon (sol, ikiz)
m=(wo('Hips','Thigh.L','Shin.L')>.5)&(V[:,1]>.33)&(V[:,1]<1.08)&(V[:,0]>-.02); v,f,_=kes(V+N*.013,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,3); v,f=dilimle(v,f,np.minimum.reduce([v[:,1]-.455,1.04-v[:,1],v[:,0]-.002])); ke=np.zeros(len(v)); ke[kenar(f)]=1; ke[v[:,1]>1.0]=1; IS['pant']=(v,f,ke,[(V,F)],dict(kare=36,buyut=.075,buk=.2,ger=12,yer=.5)); PAN=f
# başlık: ense ekseninden arkaya katlanan yaylar
nk,nt=44,61; psi=np.radians(np.linspace(57,-112,nk)); tt=np.linspace(0,pi,nt); piv=v3(0,1.545,.005); Hs=np.interp(np.degrees(psi),[-112,-90,-60,-30,0,25,57],[.140,.160,.215,.262,.290,.297,.300]); ws=np.interp(np.degrees(psi),[-112,-60,0,57],[.100,.116,.117,.104])
X=np.zeros((nk,nt,3))
for i in range(nk):
    s=np.abs(sin(tt))**.78; c=np.sign(cos(tt))*np.abs(cos(tt))**.80; gg=np.exp(-(np.abs(tt-pi/2)/.26)**1.35)*np.exp(-i/6.); h=Hs[i]*s+.052*gg; d=v3(0,cos(psi[i]),sin(psi[i])); X[i]=piv+np.outer(h,d); X[i,:,0]=c*ws[i]*(1+.05*sin(tt)); X[i,:,1]-=.044*gg; X[i,:,2]+=.012*np.exp(-i/6.)*np.exp(-((tt-pi/2)/.8)**2)
v=X.reshape(-1,3); f=dortlu(nk,nt); ke=np.zeros((nk,nt)); ke[:,[0,-1]]=1; ke[-1]=1; ke[0]=.92; ke[1]=.5; ke[:14,nt//2]=np.maximum(ke[:14,nt//2],np.linspace(.8,.15,14)); hb=V[:,1]>1.40; hv,hf,_=kes(V+N*np.where(V[:,1]<1.53,.004,.004)[:,None],F,hb); IS['baslik']=(v,f,ke.ravel(),[(hv,hf)],dict(kare=40,buyut=.055,buk=.35,ger=14,yer=.55,mes=.005))
# omuz örtüsü: bedenin üstünden sarkan zarf (yukarıdan aşağı en geniş yarıçap), sonra kumaş hesabı
from scipy.ndimage import gaussian_filter as gf2
nv,nu=50,144; th=np.linspace(0,TAU,nu,endpoint=False); vv=np.linspace(0,1,nv); an=np.minimum(th,TAU-th); LMX=([0,.18,.50,.95,1.57,2.2,2.75,pi],[.318,.292,.245,.205,.192,.245,.325,.405]); L=np.interp(an,*LMX)
m=(wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); bv,bf,_=kes(yumusat(V+N*.026,F,4),F,m)
r0=np.interp(an,[0,.6,1.57,pi],[.108,.112,.118,.112]); y0=np.interp(an,[0,.7,1.57,pi],[1.545,1.556,1.582,1.592]); GI=Isin([(bv,bf)]); ys=np.linspace(1.60,.98,125); RR_=GI.r(th[None],ys[:,None],.018,0.,.10,.45); RR_=np.maximum(RR_+.010,r0[None]); RR_=np.maximum.accumulate(np.where(ys[:,None]>y0[None],r0[None],RR_),0); RR_=gf2(RR_,(1.5,3.),mode=('nearest','wrap')); RR_=np.maximum.accumulate(RR_,0)
R=np.zeros((nv,nu)); Y=np.zeros((nv,nu))
for i in range(nu): k=ys<=y0[i]; rr=np.r_[r0[i],RR_[k,i]]; yy_=np.r_[y0[i],ys[k]]; s_=np.r_[0,np.cumsum(np.hypot(np.diff(rr),np.diff(yy_)))]; R[:,i]=np.interp(vv*L[i],s_,rr); Y[:,i]=np.interp(vv*L[i],s_,yy_)
Y+=.020*np.clip(vv[:,None]*L[None]/.05,0,1); R+=(.011*sin(th*8+.6)+.007*sin(th*13+2.))[None]*vv[:,None]**.8; Y[:5]+=.012*sin(np.linspace(0,pi,5))[:,None]; X=np.stack([R*sin(th),Y,.018+R*cos(th)],-1); g=np.arange(nv*nu).reshape(nv,nu); g=np.c_[g,g[:,:1]]; f=np.stack([g[:-1,:-1].ravel(),g[:-1,1:].ravel(),g[1:,1:].ravel(),g[1:,:-1].ravel()],1); ke=np.zeros((nv,nu)); ke[0]=1; ke[1]=.8; ke[2]=.4
IS['manto']=(X.reshape(-1,3),f,ke.ravel(),[(bv,bf)],dict(kare=44,buyut=.062,buk=.45,ger=14,yer=1.,mes=.004,sur=12.)); MAN=(nv,nu)
# etekler: ızgara, belden sarkar
alt=V+N*np.interp(V[:,1],[0,.40,.50,.85,1.0],[.030,.040,.036,.036,.024])[:,None]; m=(wo('Hips','Thigh.L','Thigh.R','Shin.L','Shin.R','Foot.L','Foot.R')>.5)&(V[:,1]<1.12); av,af,_=kes(yumusat(alt,F,3),F,m); kz_=kes(V+N*.020,F,(wo('Hips','Chest','Thigh.L','Thigh.R')>.7)&(np.abs(V[:,0])<.23)); BI=Isin([kz_[:2]])
def etek(ad,t0,t1,yb,boy,nu,nv,ac,pay,dal=.010,kd=5.,faz=0.,ek=lambda u,v:0.,**kw):
    u=np.linspace(0,1,nu); vv=np.linspace(0,1,nv); th=t0+(t1-t0)*u; rb=BI.r(th,np.full(nu,yb),.0)+pay; L=np.interp(u,np.linspace(0,1,len(boy)),boy) if not callable(boy) else boy(u); R=rb[None]+(ac+.02*sin(u*kd*TAU+faz))[None]*(L[None]*vv[:,None])+dal*sin(u*kd*TAU+faz)[None]*vv[:,None]**.8; Y=yb-L[None]*vv[:,None]*.985; X=np.stack([R*sin(th),Y,R*cos(th)],-1); X=X+np.asarray(ek(u[None],vv[:,None])) if ek(0,0) is not 0. else X
    ke=np.zeros((nv,nu)); ke[:2]=1; IS[ad]=(X.reshape(-1,3),dortlu(nv,nu),ke.ravel(),[(av,af)],dict(dict(kare=60,buyut=.03,buk=.30,ger=14,yer=1.,mes=.004,sur=3.),**kw)); GR[ad]=(nv,nu,L)
GR={}
bk=lambda u:np.interp(u,[0,.10,.22,.45,.75,.93,1.],[.42,.54,.505,.53,.60,.665,.630])
etek('kuyL',.50,pi-.03,1.045,bk,64,64,.34,.020,.020,4.5,buyut=.05); etek('kuyR',TAU-.50,pi+.03,1.045,bk,64,64,.34,.020,.020,4.2,.8,buyut=.05)
etek('ic',-.66,.66,1.04,[.31,.34,.36,.34,.31],44,40,.16,.010,.008,5.)
etek('onluk',-.235,.235,1.05,lambda u:.44+.055*(1-np.abs(u*2-1)),22,58,.13,.030,.003,1.2)
kt=lambda u:.47+.05*u; etek('uc1',.30,.62,1.04,kt,20,60,.17,.040,.006,1.5,.4,buk=.2); etek('uc2',.42,.70,1.03,lambda u:.33+.05*(1-u),18,44,.22,.052,.006,1.4,1.2,buk=.2)
# çizme koncu (sol, ikiz)
nv,nu=54,48; th=np.linspace(0,TAU,nu,endpoint=False); yy=np.linspace(.475,.095,nv); mL=(wo('Shin.L','Thigh.L','Foot.L')>.5)&(V[:,0]>0); lv,lf,_=kes(V+N*.004,F,mL); LI=Isin([(lv,lf)]); X=np.zeros((nv,nu,3))
for i,y in enumerate(yy): c=v3(*[np.interp(y,[AN[1],KE[1]],[AN[q],KE[q]]) for q in range(3)]); c[1]=y; r=LI.r(th,np.full(nu,y),c[2],c[0],.06); r=np.minimum(r,.085); r=np.convolve(np.r_[r[-3:],r,r[:3]],np.ones(7)/7,'valid')+.012; X[i]=c+np.stack([sin(th)*r,0*th,cos(th)*r],1)
g=np.arange(nv*nu).reshape(nv,nu); g=np.c_[g,g[:,:1]]; f=np.stack([g[:-1,:-1].ravel(),g[:-1,1:].ravel(),g[1:,1:].ravel(),g[1:,:-1].ravel()],1); ke=np.zeros((nv,nu)); ke[:6]=1; ke[-2:]=1; IS['konc']=(X.reshape(-1,3),f,ke.ravel(),[(lv,lf)],dict(kare=36,buyut=.17,buk=1.0,ger=20,yer=1.,mes=.004)); KON=(nv,nu)
if __name__=='__main__':
    H=hesapla({k:v for k,v in IS.items() if not os.environ.get('YALNIZ') or k in os.environ['YALNIZ'].split(',')})
    if os.environ.get('YALNIZ'): sys.exit()
    def halka(X,nv,nu,kv,ku): X=X.reshape(nv,nu,3); X=np.concatenate([X,X[:,:1]],1); return ince_izgara(X.reshape(-1,3),nv,nu+1,kv,ku)
    
    for ad,n_ in (('manto',3),('kol',3),('pant',2),('baslik',1),('kuyL',1),('kuyR',1),('konc',1)): H[ad]=yumusat(H[ad],IS[ad][1],n_,.5,np.isin(np.arange(len(H[ad])),kenar(IS[ad][1])))
    u_=np.linalg.norm(H['kol']-EL,axis=1)>.085; u_[kenar(KOL)]=True; H['kol']=yumusat(H['kol'],KOL,45,.5,u_)
    from scipy.spatial import cKDTree; yN=vnor(H['yelek'],YEL); ky=np.zeros(len(yN),bool); ky[kenar(YEL)]=True; dd,ii=cKDTree(H['yelek']).query(H['kol']); s_=((H['kol']-H['yelek'][ii])*yN[ii]).sum(1); mm=(dd<.035)&~ky[ii]&(s_>-.005); H['kol'][mm]-=yN[ii][mm]*(s_[mm]+.005)[:,None]; H['kol']=yumusat(H['kol'],KOL,2,.5,np.isin(np.arange(len(H['kol'])),kenar(KOL)))
    hin=lambda ad:(H[ad],vnor(H[ad],IS[ad][1]))
    TEAL=dict(renk='#20696e',renk2='#0c343b'); KOYU=dict(renk='#173843',renk2='#0a1b22'); KOL_=dict(renk='#1b4651',renk2='#0b222a'); ETEK=dict(renk='#184650',renk2='#0a232b'); SIYAH=dict(renk='#23282b',renk2='#0e1113'); PAS=dict(renk='#a84a20',renk2='#4f1c0c'); KAH=dict(renk='#5e3b26',renk2='#24130b'); KAHK=dict(renk='#402619',renk2='#180c08')
    # --- baş, el
    m=(V[:,1]>1.47)&(np.abs(V[:,0])<.13)&(wo('Head','Chest')>.6); v,f,_=kes(V,F,m); hv,hf=bol(v,f); hv=yumusat(hv,hf,1,.4); hn=vnor(hv,hf); lv_,lf_=seyrek(v,f,2600); EY=I['helper-l-eye'].mean(0); yz=dict(goz=tuple(EY),burun=(1.636,.175),agiz=(1.6005,.16,.0265),kas=(1.6985,.055),cene=1.556)
    M.ekle('bas',(lv_,lf_),'ten',[('Head',ss(lv_[:,1],1.50,1.56)),('Chest',1-ss(lv_[:,1],1.50,1.56))],aci=180,hi=(hv,hn),yog=2.4,yz=yz,renk='#b07c5a',sakal=1.)
    M.ekle('goz',kure(tuple(EY),(.0158,.0158,.0158),12,8),'goz2','Head',ikiz=True,aci=180,goz=tuple(EY[:2]),ir=.0062,yog=1.6,kes=False)
    m=(wo('Hand.L','Forearm.L')>.5)&((V-WR)@db>-.055)&(V[:,0]>.3); v,f,_=kes(V+N*.0022,F,m); hv,hf=bol(v,f); hn=vnor(hv,hf); a,b=seyrek(v,f,1500); M.ekle('el',(a,b,np.stack([np.full(len(a),.05),a[:,1]],1)),'kosele',bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(hv,hn),yog=1.25,kenar=0,asin=.8,**KAHK)
    # --- kol, yelek, pantolon
    X=H['kol']; a,b=seyrek(X,KOL,1700); M.ekle('kol',(a,b,np.c_[a[:,:1]*0+.1,a[:,1:2]]),'dokuma',bw(a,('Chest','UpperArm.L','Forearm.L')),aci=180,ikiz=True,hi=hin('kol'),yog=.95,**KOL_)
    X=H['yelek']; Xn=vnor(X,YEL); a,b=seyrek(X,YEL,2600); ke_=kenaroz(a,b); ke_[:,0]=np.where(a[:,1]<1.22,.06,ke_[:,0]); M.ekle('yelek',(a,b,ke_),'dokuma',bw(a,GOV+('UpperArm.L','UpperArm.R')),aci=180,hi=(X,Xn),yog=1.,bant=(.004,.020,'pirinc'),dikis=.026,**KOYU)
    kg=lambda P:np.where(P[:,2]>0,1.,-1.)*.0+np.minimum(P[:,0]-(-.030+.42*np.clip(P[:,1]-1.13,0,.3)-.55*np.clip(P[:,1]-1.36,0,.2)),P[:,2]-.02) # çapraz kapanma kenarı
    kv_,kf_,kn_=dilimle(X,YEL,np.minimum.reduce([-kg(X),.052+kg(X),X[:,2]-.02,X[:,1]-1.02]),Xn); kv_=kv_+nrm(kn_)*.0075; a,b=seyrek(kv_,kf_,900); M.ekle('kapak',(a,b,kenaroz(a,b)),'dokuma',bw(a,GOV+('UpperArm.L','UpperArm.R')),aci=180,hi=(kv_,vnor(kv_,kf_)),yog=1.1,bant=(.002,.013,'pirinc'),**KOYU)
    X=H['pant']; a,b=seyrek(X,PAN,1500); M.ekle('pant',(a,b,np.c_[a[:,:1]*0+.1,a[:,1:2]]),'dokuma',bw(a,('Hips','Thigh.L','Shin.L')),aci=180,ikiz=True,hi=hin('pant'),yog=.62,toz=(.35,.75),**SIYAH)
    # başlığın arkası örtünün üstünde dursun
    mN_=vnor(H['manto'],IS['manto'][1]); hb_=H['baslik']; dd,ii=cKDTree(H['manto']).query(hb_); s_=((hb_-H['manto'][ii])*mN_[ii]).sum(1); hb_=hb_+mN_[ii]*(np.minimum(-.014-s_,0)*(hb_[:,2]<.03)*(dd<.09)*ss(hb_[:,1],1.552,1.528))[:,None]; H['baslik']=yumusat(hb_,IS['baslik'][1],2,.5,np.isin(np.arange(len(hb_)),kenar(IS['baslik'][1])))
    # --- başlık
    G,sv,su=ince_izgara(H['baslik'],nk,nt,3,2); g=izgara(G); hx_=H['baslik'].reshape(nk,nt,3); ri=np.r_[0,np.cumsum(np.linalg.norm(np.diff(hx_[:,nt//2],axis=0),axis=1))]; A=np.stack([np.interp(np.repeat(sv,len(su)),np.linspace(0,1,nk),ri),np.tile(su,len(sv))*.62],1); k_=ss(g[0][:,1],1.50,1.60); hw=[('Head',k_),('Chest',1-k_)]; M.ekle('baslik',(g[0],g[1],A),'dokuma',hw,aci=180,hi=hin('baslik'),yog=1.35,bant=(.006,.026,'pirinc'),dikis=.033,**TEAL)
    Q=hx_[0]; bi=biye(Q,.0042,44,6,False); M.ekle('baslikbiye',bi,'kosele',[('Head',ss(bi[0][:,1],1.50,1.60)),('Chest',1-ss(bi[0][:,1],1.50,1.60))],aci=180,kes=False,kenar=0,yog=.8,**KAH)
    Q=hx_[:24,nt//2]+v3(0,.0012,0); bi=biye(Q,.0024,30,5,False); M.ekle('tepedikis',bi,'dokuma','Head',aci=180,kes=False,yog=.7,golgesiz=1,**KOYU)
    # --- omuz örtüsü
    G,sv,su=halka(H['manto'],*MAN,3,2); g=izgara(G); Ls=np.interp(np.minimum(su*TAU,TAU-su*TAU),np.linspace(0,pi,40),np.interp(np.linspace(0,pi,40),*LMX)); a_=((1-sv)[:,None]*Ls[None]).ravel(); A=np.stack([a_,np.tile(su,len(sv))*1.9],1); wm=bw(g[0],GOV+('UpperArm.L','UpperArm.R')); D=dict(wm); ua={k:D.get(k,np.zeros(len(g[0])))*.55 for k in ('UpperArm.L','UpperArm.R')}; c_=np.maximum(1-ua['UpperArm.L']-ua['UpperArm.R'],0); hd=np.clip(1-sv*7,0,1).repeat(len(su))*.35; M.ekle('manto',(g[0],g[1],A),'dokuma',[('Chest',c_*(1-hd)),('Head',c_*hd),*ua.items()],aci=180,hi=hin('manto'),yog=1.25,bant=(.005,.024,'pirinc'),dikis=.031,**TEAL)
    # yakada kuzgun iğne
    mi=(3,0); mX=H['manto'].reshape(*MAN,3); mN=vnor(H['manto'],IS['manto'][1]).reshape(*MAN,3); o_=mX[2:9,[-3,-2,-1,0,1,2,3]].reshape(-1,3); n_=nrm(v3(0,.30,1)); o_=v3(0,o_[:,1].mean(),0)+v3(0,0,o_[:,2].max()-.004); Rb=np.stack([v3(1,0,0),np.cross(n_,v3(1,0,0)),n_],1); wb=[('Chest',.8),('Head',.2)]
    M.ekle('ignehalka',tasi(torna([(.0215,-.004),(.0235,.003),(.0215,.0062),(.0190,.0055),(.0183,.0032)],26),Rb@don(90),o_),'pirinc',wb,aci=50,kes=False,yog=1.8); gg=torna([(.0186,.0032),(.0120,.0044),(.0001,.0050)],24); M.ekle('igne',(*tasi((gg[0],gg[1]),Rb@don(90),o_),np.stack([gg[0][:,0]/.0186,-gg[0][:,2]/.0186],1)),'tamga',wb,aci=60,kes=False,yog=3.)
    # --- etekler
    def etk(ad,kv,ku,mat,yan,kuy=None,boya=None,**mp):
        nv,nu,L=GR[ad]; X=H[ad].reshape(nv,nu,3); G,sv,su=ince_izgara(H[ad],nv,nu,kv,ku); g=izgara(G); w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[nv*2//3],axis=0),axis=1))]; ku_=np.interp(su,np.linspace(0,1,nu),w); d1=np.minimum(ku_,w[-1]-ku_)[None]+0*sv[:,None]; l=np.interp(su,np.linspace(0,1,nu),L); d2=(1-sv)[:,None]*l[None]; a_=np.minimum(d1,d2); b_=np.where(d1<d2,sv[:,None]*l[None],ku_[None]+.7); A=np.stack([a_.ravel(),b_.ravel()],1); P=g[0]; k=ss(P[:,1],1.0,.66); s=ss(P[:,0],-.09,.09) if yan is None else np.full(len(P),float(yan)); bk_=ss(P[:,2],.05,-.10) if kuy else 0
        kt_=k*(.80 if not kuy else .80-.45*bk_); W_=[('Hips',1-kt_-(k*.45*bk_ if kuy else 0)),('Thigh.L',kt_*s),('Thigh.R',kt_*(1-s))]+([(kuy,k*.45*bk_)] if kuy else [])
        if ad.startswith('uc'): W_=[('Hips',1-k*.92),('Kusak',k*.10),('Thigh.L',k*.82)]
        return M.ekle(ad,(P,g[1],A),mat,W_,aci=180,hi=hin(ad),**mp)
    for ad,y,kk in (('kuyL',1,'Kuyruk.L'),('kuyR',0,'Kuyruk.R')): etk(ad,4,3,'dokuma',y,kk,yog=1.,bant=(.006,.028,'pirinc'),dikis=.036,toz=(.38,.85),tozg=.55,**ETEK)
    etk('ic',4,4,'dokuma',None,yog=.7,bant=(.004,.018,'pirinc'),**TEAL); etk('onluk',4,3,'kosele',None,yog=1.1,dikis=.010,oyma=.05,**KAHK)
    for ad in ('uc1','uc2'): etk(ad,3,3,'dokuma',1,yog=1.05,bant=(.030,.050,'pirinc') if ad=='uc1' else (.012,.024,'pirinc'),bantr='#5a1f0e',**PAS)
    # --- kuşak
    YI=Isin([(H['yelek'],YEL)]+[(H[q_],IS[q_][1]) for q_ in ('kuyL','kuyR','ic')]); nv,nu=34,220; th=np.linspace(0,TAU,nu); vv=np.linspace(0,1,nv); yk=1.003+.112*vv[:,None]+.010*sin(th+.5)[None]; rb=np.stack([YI.r(th,yk[i]) for i in np.linspace(0,nv-1,6).astype(int)]); rb=np.stack([np.interp(vv,np.linspace(0,1,6),rb[:,i]) for i in range(nu)],1); from scipy.ndimage import gaussian_filter1d as gf; rb=gf(gf(rb,4,axis=1,mode='wrap'),3,axis=0)
    q=vv[:,None]*4.6+.45*sin(th*1.0+1.)[None]+.16*sin(th*3+vv[:,None]*2)+.07*sin(th*7+1.)+.035*sin(th*13); kv2=np.abs(np.mod(q,1)-.5)*2; r=rb+.007+.0085*(kv2**.7)+.010*sin(vv*pi)[:,None]**.5+.0008*sin(th*31+vv[:,None]*9); X=np.stack([r*sin(th),yk,r*cos(th)],-1); hiK=(X.reshape(-1,3),vnor(X.reshape(-1,3),dortlu(nv,nu))); G,sv,su=ince_izgara(X,nv,nu,3,4); g=izgara(G); M.ekle('kusak',(g[0],g[1],np.stack([np.minimum(np.repeat(sv,len(su)),1-np.repeat(sv,len(su)))*.112,np.tile(su,len(sv))*.95],1)),'dokuma',[('Hips',1-ss(g[0][:,1],1.04,1.12)*.5),('Chest',ss(g[0][:,1],1.04,1.12)*.5)],aci=180,hi=hiK,yog=1.1,**PAS)
    KI=Isin([(X.reshape(-1,3),dortlu(nv,nu)),(H['yelek'],YEL)]); KE=Isin([(X.reshape(-1,3),dortlu(nv,nu)),(H['kuyL'],IS['kuyL'][1]),(H['kuyR'],IS['kuyR'][1])])
    kn=v3(.095,1.035,.150); L=[tasi(kure((0,0,0),(.026,.020,.017),10,7),don(0,30,20),kn),tup([kn+v3(-.028,.012,-.004),kn+v3(0,.022,.012),kn+v3(.030,.004,-.006)],[.011,.013,.010],7,8),tup([kn+v3(-.024,-.014,-.002),kn+v3(.004,-.018,.012),kn+v3(.028,-.010,-.008)],[.010,.012,.009],7,8)]; g=birlestir(L); M.ekle('dugum',(g[0],g[1],np.c_[g[2][:,:1]*0+.03,g[2][:,1:]]),'dokuma','Hips',aci=180,kes=False,**PAS)
    # --- kemerler, çapraz kayış, bıçaklar
    Q,T_,N_,B_,g=sar(KI,[(th_,1.064+.012*sin(th_+.4)) for th_ in np.linspace(-pi,pi,13)],.036,.0045,.0055,54); M.ekle('kemer',g,'kosele','Hips',aci=50,dikis=.0045,yog=1.25,**KAH); m0=27
    o,t_,n_,b_=Q[m0],T_[m0],N_[m0],B_[m0]; RR=np.stack([t_*1.,b_,n_],1)
    # kuzgun tamgalı toka: disk + kanat kabartısı
    M.ekle('tokahalka',tasi(torna([(.0315,0),(.0330,.004),(.0310,.0080),(.0278,.0070),(.0270,.0045)],28),RR@don(90),o+n_*.004),'pirinc','Hips',aci=50,kes=False,yog=1.8); gg=torna([(.0272,.0045),(.0180,.0058),(.0001,.0066)],28); M.ekle('toka',(*tasi((gg[0],gg[1]),RR@don(90),o+n_*.004),np.stack([gg[0][:,0]/.0272,-gg[0][:,2]/.0272],1)),'tamga','Hips',aci=60,kes=False,yog=3.)
    P2=[(-pi-.2,1.030),(-2.4,1.005),(-1.75,.985),(-1.1,.985),(-.4,1.005),(.4,1.040),(1.2,1.055),(2.2,1.045),(pi-.2,1.030)]; Q2,T2,N2,B2,g=sar(KI,P2,.024,.004,.006,46); M.ekle('kemer2',g,'kosele','Hips',aci=50,yog=1.1,**KAHK)
    L=[];LK=[];LT=[]
    for i_,(w_,h_) in ((17,(.040,.052)),(13,(.030,.044))): # sağ kalçada iki kese
        o,t_,n_,b_=Q2[i_],T2[i_],N2[i_],B2[i_]; y_=v3(0,1,0); tq=np.arctan2(o[0],o[2]); rq=max(KE.r(np.full(5,tq),o[1]-np.linspace(0,.09,5)).max(),np.hypot(o[0],o[2])); o=v3(sin(tq)*rq,o[1],cos(tq)*rq)-n_*.006; t_=nrm(np.cross(y_,n_)); n_=np.cross(t_,y_); RR=np.stack([t_,y_,n_],1); L.append(pahli((w_,h_,.017),.010,o+n_*.018-y_*(h_-.006),RR)); u=np.linspace(0,1,7); 
        fl=lambda u,v:(((u-.5)*2*(w_+.003)*(1-.10*v**3)),.012-(h_*1.02)*v-.010*sin(u*pi)*v**3,.030+.0085*np.sin(np.clip(v*2.2,0,1)*pi/2)-.012*np.exp(-v*9)); gg=kalin(levha(fl,8,6),.003); LK.append(tasi(gg,RR,o)); LT.append(tasi(kure((0,-h_*.86,.0405),(.0062,.0062,.004),8,5),RR,o))
    g=birlestir(L); M.ekle('kese',(g[0],g[1],np.c_[g[2][:,:1]*0+.03,g[2][:,1:]]),'kosele',[('Hips',.75),('Thigh.R',.25)],aci=60,yog=1.,**KAHK); g=birlestir(LK); A=np.c_[np.minimum(np.minimum(g[2][:,0],1-g[2][:,0])*.075,(1-g[2][:,1])*.05+.002),g[2][:,1]*.09]; M.ekle('kesekapak',(g[0],g[1],A),'kosele',[('Hips',.75),('Thigh.R',.25)],aci=60,dikis=.0055,yog=1.3,**KAH); M.ekle('kesedugme',birlestir(LT),'pirinc',[('Hips',.75),('Thigh.R',.25)],kes=False,yog=1.2)
    # çapraz kayış (sol omuzdan sağ kalçaya, sırttan döner)
    ZI=Isin([(H['yelek'],YEL)]); P3=[(.62,1.505),(.50,1.42),(.22,1.33),(-.20,1.24),(-.75,1.155),(-1.45,1.115),(-2.2,1.18),(-2.75,1.29),(-3.25,1.40),(-3.75,1.49)]; Q3,T3,N3,B3,g=sar(ZI,P3,.046,.0045,.011,64,yum=6.); wc=ss(g[0][:,1],1.08,1.2); M.ekle('capraz',g,'kosele',[('Chest',.35+.65*wc),('Hips',.65-.65*wc)],aci=50,dikis=.005,yog=1.25,**KAH)
    P4=[(-.66,1.505),(-.52,1.42),(-.20,1.31),(.25,1.215),(.80,1.145),(1.5,1.115),(2.25,1.18),(2.8,1.29),(3.3,1.40),(3.8,1.49)]; Q4,T4,N4,B4,g=sar(ZI,P4,.022,.0035,.006,50,yum=6.); wc=ss(g[0][:,1],1.08,1.2); M.ekle('capraz2',g,'kosele',[('Chest',.35+.65*wc),('Hips',.65-.65*wc)],aci=50,yog=1.1,**KAHK)
    B_1=[];B_2=[];B_3=[]
    for q in (19,22,25): # atma bıçakları
        o,t_,n_,b_=Q3[q],T3[q],N3[q],B3[q]; b_=b_ if b_[1]>0 else -b_; RR=np.stack([np.cross(b_,n_),b_,n_],1)
        B_1.append(tasi(kalin(levha(lambda u,v:((u-.5)*(.021-.007*v),.012-.052*v,.0075+.004*cos((u-.5)*pi)),3,3),.003),RR,o)); B_2.append(tasi(birlestir([tup([(0,.012,.0095),(0,.048,.0095)],[.0052,.0042],6,3),tasi(torna([(.0001,-.002),(.0085,-.002),(.0085,.002),(.0001,.002)],12),None,(0,.014,.0095))]),RR,o)); a_=np.linspace(0,TAU,11); B_3.append(tasi(tup(np.stack([sin(a_)*.0075,.056+cos(a_)*.0075,0*a_+.0095],1),[.0021],5,None,kapak=False,T=nrm(np.stack([cos(a_),-sin(a_),0*a_],1))),RR,o))
    wn=[('Chest',.7),('Hips',.3)]; g=birlestir(B_1); M.ekle('bicakkin',(g[0],g[1],np.c_[np.minimum(g[2][:,:1],1-g[2][:,:1])*.02,g[2][:,1:]*.05]),'kosele',wn,aci=50,kes=False,**KAHK); M.ekle('bicaksap',birlestir(B_2),'karacelik',wn,kes=False,aci=40); M.ekle('bicakhalka',birlestir(B_3),'pirinc',wn,kes=False)
    o,t_,n_,b_=Q3[7],T3[7],N3[7],B3[7]; 0 and M.ekle('kayistoka',toka(o+n_*.004,t_,n_,b_,.016,.029,.0036),'pirinc','Chest',kes=False,yog=1.3)
    # --- omuzluk: solda üç, sağda bir yaprak
    def yaprak(i,s,r0_=.071,g_=1.):
        a,b=SH+v3(-.005,.045,0),EL; d=nrm(b-a); R=yoneR(d,(0,0,1)); Lh=np.linalg.norm(b-a)
        def f(u,v): t=.06+.150*i+.235*v; an=(u-.5)*pi*1.20; r=r0_*g_+.012*(i==0)+.010*v+.006*sin(v*pi)-.004*i-.005*cos(an*2)*v; uc=.045*np.exp(-((u-.5)/.20)**2)*v; q=a+d*((t+uc)*Lh)[...,None]+R[:,1]*(sin(an)*r)[...,None]+R[:,0]*(cos(an)*r*1.02)[...,None]; return q[...,0]*s,q[...,1],q[...,2]
        return f
    def omz(ad,i,s,**k):
        f=yaprak(i,s,**k); g=levha(f,18,7,ters=s<0); u,v=g[2][:,0],g[2][:,1]; A=np.stack([np.minimum(np.minimum(u,1-u)*.26,(1-v)*.075),np.where((1-v)*.075<np.minimum(u,1-u)*.26,u*.26,v*.075+.4)],1); W_=[('Chest',.42-.13*i),('UpperArm.L' if s>0 else 'UpperArm.R',.58+.13*i)]; M.ekle(ad,kalin((g[0],g[1],A),.0045),'kosele',W_,aci=55,dikis=.0125,yog=1.15,golgesiz=int(i>0),**(KAH if i%2==0 else KAHK))
        t=np.linspace(0,1,40); P=np.stack(f(t,np.ones(40)),1); Pa=np.stack(f(np.zeros(8),np.linspace(.15,1,8)),1); Pb=np.stack(f(np.ones(8),np.linspace(1,.15,8)),1); M.ekle(ad+'b',biye(np.concatenate([Pa[:-1],P,Pb[1:]]),.0032,34,6,False,yum=1),'pirinc',W_,aci=180,kes=False,yog=.9,golgesiz=int(i>0))
    for i in (2,1,0): omz('omuzL%d'%i,i,1)
    omz('omuzR0',0,-1,g_=.97); 
    # --- kolçak (ikiz): deri taban, üstte işlemeli pirinç levha, iki kayış
    d=nrm(WR-EL); Lf=np.linalg.norm(WR-EL); av_=j('finger3-3.L')-KN; av_=nrm(av_-d*(av_@d)); R=np.stack([np.cross(av_,d),av_,d],1); yz_=lambda t,an,r:EL+d*(t*Lf)[...,None]+(-av_)[None,None]*(cos(an)*r)[...,None]+R[:,0]*(sin(an)*r)[...,None]
    fr=lambda t:.0605-.0205*t+.006*np.exp(-((t-.30)/.25)**2)
    def kolc(u,v): t=.24+.72*v; an=(u-.5)*TAU; r=fr(t)+.0035*np.exp(-((v-0)/.05)**2)+.0035*np.exp(-((v-1)/.05)**2); q=yz_(t,an,r); return q[...,0],q[...,1],q[...,2]
    g=levha(kolc,24,9); A=np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.19,g[2][:,0]*.33],1); wf=[('Forearm.L',.9),('Hand.L',.1)]; M.ekle('kolcak',(g[0],g[1],A),'kosele','Forearm.L',ikiz=True,aci=180,dikis=.007,yog=1.2,**KAH)
    def lev(u,v): t=.27+.60*v-.05*np.abs(u-.5)*2*(v<.5)+.07*(1-np.abs(u-.5)*2)*v**3; an=(u-.5)*pi*.86*(1-.22*v); r=fr(t)+.0065+.004*np.exp(-((u-.5)/.10)**2); q=yz_(t,an,r); return q[...,0],q[...,1],q[...,2]
    g=levha(lev,14,8); A=np.stack([(g[2][:,0]-.5)*.135*(1-.35*g[2][:,1]),g[2][:,1]*.165],1); M.ekle('kolcaklevha',kalin((g[0],g[1],A),.004),'tuy','Forearm.L',ikiz=True,aci=50,yari=.0675,boyu=.165,yog=1.7)
    L=[];Lt=[]
    for t0 in (.36,.80):
        a_=np.linspace(-pi,pi,19); r=fr(t0)+.0062+.0055*np.exp(-(a_/1.25)**8); q=yz_(np.full((1,19),t0),a_[None],r[None])[0]; n__=nrm(q-(EL+d*t0*Lf)); T__=nrm(np.gradient(q,axis=0)); L.append(serit(q,n__,np.cross(n__,T__),.017,.0032)); z=4; Lt.append(toka(q[z]+n__[z]*.003,T__[z],n__[z],np.cross(n__[z],T__[z]),.0085,.0115,.0022))
    M.ekle('kolkayis',birlestir(L),'kosele','Forearm.L',ikiz=True,aci=50,yog=1.1,**KAHK); M.ekle('koltoka',birlestir(Lt),'pirinc','Forearm.L',ikiz=True,kes=False)
    # gizli bıçak yatağı (avuç yanında): kızak, iki bilezik, namlu ucu
    kz=lambda t,h:EL+d*t*Lf+av_*(fr(np.asarray(t))+h); Rz=np.stack([R[:,0],av_,d],1); L=[pahli((.0125,.0055,.085),.003,kz(.60,.008),Rz),pahli((.0075,.0035,.090),.002,kz(.62,.0155),Rz)]; M.ekle('yatak',birlestir(L),'karacelik','Forearm.L',aci=40,yog=1.3); L=[pahli((.0158,.0088,.0065),.002,kz(t,.0085),Rz) for t in (.34,.86)]; M.ekle('yatakbilezik',birlestir(L),'pirinc','Forearm.L',aci=40,yog=1.2,kes=False)
    nu_=lambda u,v:((u-.5)*2*.0068*np.clip((1-v)*3.2,0,1)**.7,0*u,.052*v); gb=levha(lambda u,v:(nu_(u,v)[0],.0014*cos((u-.5)*pi)*np.clip((1-v)*4,0,1),nu_(u,v)[2]),4,6); gb=kalin(gb,.0022); M.ekle('gizlibicak',tasi(gb,Rz,kz(.93,.010)),'namlu','Forearm.L',aci=30,kes=False,yog=1.4)
    # --- çizme: buruşuk konç, kıvrık ağız, kayış, taban
    G,sv,su=halka(H['konc'],*KON,3,3); g=izgara(G); M.ekle('konc',(g[0],g[1],np.stack([np.repeat(1-sv,len(su))*.38+.02,np.tile(su,len(sv))*.4],1)),'kosele',[('Shin.L',1-ss(g[0][:,1],.16,.09)*.6),('Foot.L',ss(g[0][:,1],.16,.09)*.6)],aci=180,ikiz=True,hi=hin('konc'),yog=1.,kenar=0,toz=(.02,.42),tozg=.7,**KAH)
    KX=H['konc'].reshape(*KON,3); KX2=np.concatenate([KX,KX[:,:1]],1); cN=lambda P:nrm(P-P[:-1].mean(0))
    def agiz(u,v): 
        i=u*KON[1]; k0=np.floor(i).astype(int)%KON[1]; k1=(k0+1)%KON[1]; q=KX[2][k0]*(1-(i%1))[...,None]+KX[2][k1]*(i%1)[...,None]; c=KX[2].mean(0); n=nrm(q-c); an=(u-.0)*TAU; h=.016-.062*v-.014*np.exp(-((np.mod(u+.5,1)-.5)/.10)**2)*v+.004*sin(an*3); q=q+n*(.004+.010*sin(np.clip(v*1.3,0,1)*pi)**.7+.006*v)[...,None]; return q[...,0],q[...,1]+h,q[...,2]
    g=levha(agiz,28,6); M.ekle('agiz',kalin((g[0],g[1],np.stack([(1-g[2][:,1])*.062,g[2][:,0]*.42],1)),.004),'kosele',[('Shin.L',.85),('Thigh.L',.15)],ikiz=True,aci=70,dikis=.008,yog=1.1,**KAHK)
    L=[];Lt=[]
    for y_,eg_ in ((.335,.012),(.235,-.010),(.140,.008)):
        i=int(np.argmin(np.abs(KX[:,:,1].mean(1)-y_))); q=esit(KX[i],22,True); from scipy.ndimage import gaussian_filter1d as gf; q=np.concatenate([gf(q[:-1],1.6,axis=0,mode='wrap')]); q=np.concatenate([q,q[:1]]); c=q.mean(0); n=nrm((q-c)*[1,0,1]); q=q+n*.0045; a_=np.arctan2(q[:,0]-c[0],q[:,2]-c[2]); q[:,1]=y_+eg_*sin(a_); T__=nrm(np.gradient(q,axis=0)); T__[0]=T__[-1]=nrm(q[1]-q[-2]); L.append(serit(q,n,np.cross(n,T__),.020,.0036)); z=int(np.argmin(np.abs(a_-1.15))); Lt.append(toka(q[z]+n[z]*.0036,T__[z],n[z],np.cross(n[z],T__[z]),.010,.0135,.0025))
    g=birlestir(L); M.ekle('cizmekayis',g,'kosele','Shin.L',ikiz=True,aci=50,dikis=.004,yog=1.1,toz=(.02,.42),**KAHK); M.ekle('cizmetoka',birlestir(Lt),'pirinc','Shin.L',ikiz=True,kes=False,yog=1.2)
    fd=nrm(v3(.030,0,.170)); fs=np.cross(v3(0,1,0),fd); fp=lambda x,y,z:v3(.196,0,.0)+fd*z+fs*x+v3(0,y,0); Hy=Heykel(.02); Hy.el(fp(0,.062,-.020),(.043,.060,.050),'Foot.L').ko(fp(0,.088,.005),fp(.002,.046,.115),.046,.036,'Foot.L',1.08,1.).ko(fp(.002,.040,.100),fp(-.004,.036,.172),.040,.028,'Foot.L',1.18,.92,k=.02).ko(fp(0,.12,-.004),fp(0,.075,-.002),.046,.046,'Foot.L').ku(fp(0,-.03,.05),(.09,.0335,.2),'Foot.L',(0,10,0),r=.002,k=.004,op=-1)
    M.heykel('ayak',Hy,900,'kosele',ikiz=True,hh=.006,yog=1.,kenar=0,ham=1,toz=(.0,.16),tozg=.55,**KAH)
    tb=[]; 
    for t in np.linspace(0,1,41)[:-1]: a_=t*TAU; z=.070+.125*cos(a_); x=(.0475+.0085*np.clip((z-.02)/.12,0,1)-.010*np.exp(-((z-.045)/.030)**2))*sin(a_); tb.append(fp(x,0,z*1.0+.002))
    tb=np.array(tb+[tb[0]]); u_=np.stack([tb*[1,0,1]+v3(0,y,0)+(tb-tb[:-1].mean(0))*k_ for y,k_ in ((.004,-.99),(.001,.0),(.006,.035),(.018,.045),(.021,.0))]); M.ekle('taban',izgara(u_,np.stack(np.broadcast_arrays(np.full((5,1),.02),np.linspace(0,.6,41)[None]),-1)),'kosele','Foot.L',ikiz=True,aci=45,kenar=0,renk='#2a1a12',renk2='#0d0806',toz=(0,.1),tozg=.6)
    # --- hançerler (fotoğraf için, ayrı ağ)
    GP=(j('finger3-1.L')+j('finger3-2.L')+j('finger3-3.L')+j('finger3-3.L_uc'))/4; ek=nrm(j('finger2-1.L')-j('finger5-1.L')); ub=nrm(np.cross(ek,np.cross(KN-WR,ek))); RD=np.stack([np.cross(ub,ek),ub,ek],1)
    n_b=22; tb_=np.linspace(0,1,n_b); eg=lambda t:.050*t**2; gn=lambda t:.0165+.004*sin(np.clip(t*1.15,0,1)*pi)-.0195*np.clip((t-.62)/.38,0,1)**1.7; pr=np.array([(0,-1),(.6,-.35),(1.,.30),(.35,1.),(-.35,1.),(-1.,.30),(-.6,-.35),(0,-1)]); X=np.stack([np.stack([pr[:,0]*.0042*(1-.6*q),eg(q)*-1+pr[:,1]*max(gn(q),.0012),np.full(8,.062+.285*q)],1) for q in tb_]); g=izgara(X,np.stack(np.broadcast_arrays(np.linspace(0,1,8)[None],tb_[:,None]),-1)); M.ekle('hancer',tasi(g,RD,GP),'namlu','Hand.L',ikiz=True,grup=1,aci=30,kes=False,yog=1.2)
    M.ekle('hancersap',tasi(birlestir([tup([(0,0,-.062),(0,.002,0),(0,0,.050)],[.0125,.0140,.0125],8,8),]),RD,GP),'kosele','Hand.L',ikiz=True,grup=1,kes=False,kenar=0,**KAHK); M.ekle('hancerbalcak',tasi(birlestir([boynuz([(0,.040,.066),(0,.022,.056),(0,0,.054),(0,-.024,.056),(0,-.046,.070)],[.004,.0075,.0105,.0075,.004],8,12),tasi(torna([(.013,-.014),(.0165,-.006),(.012,.004),(.0001,.010)],10),don(-90),(0,0,-.066))]),RD,GP),'pirinc','Hand.L',ikiz=True,grup=1,kes=False)
    M.kaydet()
