"""Gulyabani, yeni görünüş denemesi: mezarlıktan kalkmış uzun ölü. Eski yontu gövde, ağırlıklar ve kemikler kalır; kurumuş deri baştan boyanır, üstüne yırtık kefen başlığı ve sarma bezler,
çürümüş yeni yüz, sırtına zincirle bağlı üç mezar taşı, taşların üstünden sarkan mavi alevli fener, boyunduruk ve kopuk zincirler, uzun pençeler eklenir. Renkler eskisi gibi kül grisi."""
from dev import *; from malzeme import fbm
M=Model('gulyabani2'); D=Dev(M,{},15); rs=np.random.RandomState(15); V,F,w,B,N0=agdan(os.environ['CIKTI']+'/gulyabani-ag.json',2.6)
bo=dict(Hips=.2,Chest=.30,Head=.3); say_=['Hips','Chest','Head']
for b in B: # kemikler eskisiyle aynı yer ve yönde
    ad=b['ad']; co=[q for q in B if q['ust']==B.index(b) and q['ad'].split('.')[-1]==ad.split('.')[-1]]; L=np.linalg.norm(co[0]['a']-b['a']) if co and ad not in bo else bo.get(ad,.16); M.kemik(ad,B[b['ust']]['ad'] if b['ust']>=0 else None,b['a'],b['a']+b['y']*L)
M.kemik('Ortu1','Chest',(0,2.02,-.24),(0,1.50,-.30)); M.kemik('Ortu2','Ortu1',(0,1.50,-.30),(0,.90,-.36)); M.kemik('Fener','Chest',(.44,2.60,.33),(.44,2.30,.33))
ADL=[b['ad'] for b in B]; wd={a:w[:,i] for i,a in enumerate(ADL)}; X,Y,Z=V.T
sac=ss(Y,1.98,2.12)*np.clip(ss(np.abs(X),.095,.13)+ss(Z,.12,.02),0,1)*(wd['Head']>.12)*(np.abs(X)<.30); et=(Y<1.60)&(np.abs(X)<.26)&(wd['Shin.L']+wd['Shin.R']<.5); eta=ss(Y,1.62,1.54)*et*(Y>.74)
yu=(wd['Head']>.35)&(Y>2.12)&(Z>.055)&(np.abs(X)<.15); m=~yu[F].any(1); u=np.unique(F[m]); ix=np.full(len(V),-1); ix[u]=np.arange(len(u)); Vs=V[u]; Fs=ix[F[m]]
M.ekle('beden',(Vs,Fs,np.stack([sac,eta],1)[u]),'gulderi',[(a,wd[a][u]) for a in ADL],aci=180,kes=False,yog=1.25,hi=(V,vnor(V,F)))
YK=D.yakin('beden')
# --- yüz: uzun, çenesi sarkmış ölü yüzü
O=v3(0,2.375,.205); s=1.90; R=don(12); T=lambda p:O+R@(np.asarray(p,float)*s); H=Heykel(.02); a=1.
E=lambda c,r,d=(0,0,0),**k:H._ek(0,T(c),R@don(*d),np.asarray(r)*s,'Head',k.get('k',.012)*s,k.get('op',1),0,0)
C=lambda a_,b_,r1,r2,sx=1.,sy=1.,k=.010,op=1:H._ek(1,T(a_),R@yoneR(np.subtract(b_,a_)),(np.linalg.norm(np.subtract(b_,a_))*s,r1*s,r2*s,sx,sy),'Head',k*s,op,0,0)
E((0,.050,-.020),(.062,.066,.082)); E((0,-.010,.022),(.044,.050,.044)); E((0,.060,.040),(.050,.030,.028),k=.02)
for x in (-1,1):
    C((x*.006,.018,.068),(x*.050,.036,.044),.0115,.0090); C((x*.050,.026,.046),(x*.060,-.006,.014),.0080,.0070); C((x*.030,-.018,.054),(x*.060,-.010,.012),.0105,.0070); E((x*.040,-.036,.022),(.014,.028,.020),k=.014)
    E((x*.0265,.004,.062),(.0180,.0150,.032),(0,0,x*16),op=-1,k=.005); E((x*.044,-.030,.034),(.010,.018,.016),op=-1,k=.010); C((x*.056,-.020,.004),(x*.044,-.112,.020),.0095,.0090,.8,1.2); C((x*.044,-.112,.020),(x*.014,-.134,.058),.0095,.0110); C((x*.050,-.040,.020),(x*.040,-.096,.032),.0040,.0036,k=.006)
    E((x*.0055,-.020,.074),(.0042,.0105,.014),(0,0,x*14),op=-1,k=.003); C((x*.012,-.034,.064),(x*.032,-.052,.050),.006,.005)
C((0,.030,.066),(0,.004,.078),.0070,.0050,k=.008); C((-.026,-.044,.052),(.026,-.044,.052),.0100,.0100,1,1.2); E((0,-.046,.040),(.030,.012,.024)); E((0,-.133,.056),(.020,.012,.016)); E((0,-.082,.040),(.030,.032,.040),op=-1,k=.008)
C((0,-.050,-.050),(0,-.200,-.110),.044,.040,k=.03); [C((x*.020,-.060,-.014),(x*.028,-.210,-.070),.0100,.0090,k=.010) for x in (-1,1)]
for x in (-1,1): C((x*.004,.044,.062),(x*.012,.072,.050),.0040,.0030,k=.008)
M.heykel('yuz',H,3000,'gulderi',hh=.0058,t=.03,dt=.004,yog=1.9,ek=lambda p:(fbm(p*np.array([1,.5,1]),34)-.5)*.0085,renk='#99907b')
L=[]
for i in range(11): x=-.029+.0058*i; k=1-.35*abs(x)/.03; L.append(boynuz([T((x,-.046,.060-9*x*x)),T((x*1.02,-.058-.006*k*(1+.5*rs.rand()),.0625-9*x*x)),T((x*1.04,-.066-.016*k*rs.rand(),.060-9*x*x))],np.array([.0030,.0026,.0006])*s,6,4))
for i in range(10): x=-.026+.0058*i; k=1-.35*abs(x)/.03; L.append(boynuz([T((x*.95,-.124+abs(x)*.25,.064-12*x*x)),T((x,-.112+abs(x)*.25,.066-12*x*x)),T((x*1.02,-.100-.010*k*rs.rand()+abs(x)*.25,.063-12*x*x))],np.array([.0030,.0025,.0006])*s,6,4))
M.ekle('dis',birlestir(L),'kemik','Head',kes=False,aci=70,yog=1.,koyu='#3a2c1c',renk='#b7a57e'); gz=[T((x*.0265,.006,.044)) for x in (1,-1)]
M.ekle('goz',birlestir([kure(q,np.array([.0135,.0120,.0125])*s,14,10) for q in gz]),'cukurgoz','Head',kes=False,aci=180,yog=1.6,gz=[(q,R,s*.80) for q in gz],ic='#d8fbff',dis='#1f7fd0',ak='#0c141b',guc=1.3)
# --- saç: kefen altından dökülen seyrek ak teller
L=[]; TUY=dict(dip='#141210',renk='#4a463f',uc='#a39d90',tel=7.)
for i in range(120):
    sg=1 if i%2 else -1; an=sg*(.42+1.0*rs.rand()); y=2.42-.30*rs.rand(); p=v3(sin(an)*(.145+.04*rs.rand()),y,.10+cos(an)*.115); L.append(tel(p,nrm(v3(sg*.10,-1,.14)),nrm(v3(sin(an),0,cos(an))),.40+.34*rs.rand(),.016,.10,5,egr=.010*rs.randn()))
M.ekle('sac',birlestir(L),'kil',[('Head',.75),('Chest',.25)],kes=False,aci=180,yog=.7,golgesiz=1,**TUY)
# --- kefen başlığı: başı ve omuzları saran yırtık bez
KEF=dict(mat='kefen',renk='#8a806b',renk2='#2a2620')
g=kure(T((0,.030,-.010)),np.array([.080,.092,.098])*s,24,16); VV=np.concatenate([Vs,g[0]]); FF=np.concatenate([Fs,g[1]+len(Vs)]); ka=~((np.abs(VV[:,0])>.30)|(VV[:,1]<1.80)); FF=FF[ka[FF].all(1)]
G,th,el=kabuk(VV,FF,(0,2.30,.02),.022,(-180,180),(82,-42),sig=2.6); TH,EL=np.meshgrid(th,el); nz=lambda q:.5*sin(TH*.21+q)+.3*sin(TH*.47+2*q)+.35*np.abs(sin(TH*.9+q))
ac_=np.abs(TH)-np.interp(EL,[-42,-20,0,20,34,46,60],[34,42,44,42,36,22,-30])-1.2*sin(EL*.5); alt=(EL+36+np.where(np.abs(TH)>60,0,8)-3.6*nz(1.)); G=G+np.where(EL>5,1,0)[...,None]*v3(0,.0,.0); on=np.exp(-((np.abs(TH)-46)/16)**2)*ss(EL,-12,24); G[...,2]+=on*.105+.085*ss(EL,30,60)*np.clip(np.cos(np.radians(TH)),0,1); G[...,1]+=on*.004+ss(EL,50,80)*.02; kv=(sin(TH*.33+EL*.05)*.5+sin(TH*.71+1.)*.3)*ss(EL,20,-30)*.013; G+=nrm(G-v3(0,2.30,.02))*kv[...,None]
kw=lambda a:(lambda t:[('Head',t),('Chest',1-t)])(ss(a[:,1],2.12,2.30)); kumas(D,'baslik',G,np.minimum(ac_,alt)*.01,1900,kw,boy=1.6,gen=(.9,.9),Ar=np.stack([np.radians(TH)*.24,(82-EL)*.0085],-1),yog=1.3,**KEF)
kt=np.linspace(-1,1,60); ky=np.interp(np.abs(kt),[0,.35,.7,1],[60,40,8,-26]); kx=np.sign(kt)*(np.interp(ky,[-42,-20,0,20,34,46,60],[34,42,44,42,36,22,0])+1.5); from scipy.interpolate import RegularGridInterpolator as RG
g=RG((el[::-1],th),G[::-1]); Q=g(np.stack([ky,kx],1)); Q=esit(Q,70,False); D.M.ekle('baslikkenar',tup(Q,np.interp(np.linspace(0,1,70),[0,.1,.5,.9,1],[.003,.008,.0125,.008,.003])*(1+.12*sin(np.arange(70)*.9)),7,None),'kefen',kw(Q[:1])and[('Head',.8),('Chest',.2)],kes=False,aci=180,yog=1.1,boy=9.,gen=(9.,9.),renk='#7d735f',renk2='#26221d')
# --- omuzdan inen kefen: sırtta uzun, önde parçalı şeritler
sw=lambda a,k:(lambda w1,w2:[('Chest',1-w1),('Ortu1',w1*(1-w2)),('Ortu2',w1*w2)])(ss(a[:,1],1.96,1.55),ss(a[:,1],1.55,1.00)); P,N=yay_(1.95,4.33,56,.37,2.04,.72,-.03); D.bez('kefen',P,N,1.62,sw,ac=.10,sal=.03,dal=.040,kd=3.4,gen=-.02,n=1900,kesik=((-.30,.75,.050),(-.10,1.00,.040),(.12,.60,.044),(.30,.90,.046)),tirtik=1.8,yog=1.0,**KEF)
gw=lambda a,k:[('Chest',ss(a[:,1],1.55,1.75)),('Hips',1-ss(a[:,1],1.55,1.75))]
for i,(x,bo_,y0) in enumerate(((.205,.86,2.06),(-.215,.70,2.06))): P=np.stack([np.linspace(x-.075,x+.075,16),np.full(16,y0)-np.abs(np.linspace(-1,1,16))*.01,np.full(16,.165)],1); D.bez('serit%d'%i,P,np.tile(v3(x*.6,0,1),(16,1)),bo_,gw,ac=.035,dal=.016,kd=1.2,gen=-.10,n=420,kesik=((.02,.34,.03),),tirtik=1.6,faz=i*2.,yog=.9,**KEF)
P,N=yay_(-1.25,1.25,40,.205,1.60,.80,.045); D.bez('onetek',P,N,.86,lambda a,k:D.etekw(a,k,1.5,.95,.7),ac=.05,dal=.020,kd=2.4,gen=.05,n=900,kesik=((-.17,.48,.035),(-.05,.62,.030),(.08,.44,.035),(.19,.56,.03)),tirtik=2.,yog=.9,**KEF)
# --- demir boyunduruk, kilit, göğüste çapraz zincir
DE=dict(koyu='#121215',orta='#303037',acik='#85868f'); halka=lambda r,h,k,n=30:torna([(r,-h),(r+k,-h*.8),(r+k*1.15,0),(r+k,h*.8),(r,h)],n)
an=np.linspace(0,TAU,61); by=np.stack([sin(an)*.215,2.035+.030*-cos(an),cos(an)*.175+.055],1); M.ekle('boyunduruk',birlestir([tup(by,[.017],8,None,b0=(0,1,0),rb=[.040]),percin(by[::6]+nrm((by-by.mean(0))*v3(1,0,1))[::6]*.016,nrm((by-by.mean(0))*v3(1,0,1))[::6],.013)]),'soguk','Chest',kes=False,aci=50,yog=1.1)
BD=agac(Vs,Fs); from mathutils import Vector
def one(p,d,ek=.02): d=nrm(np.asarray(d,float)); k=BD.ray_cast(Vector(np.asarray(p,float)-d*1.),Vector(d),2.); return (np.array(k[0])-d*ek) if k[0] is not None else np.asarray(p,float)
L=[]
for sg in (1,-1):
    y=[(sg*.20,2.02,0),(sg*.12,1.92,0),(0,1.82,0),(-sg*.12,1.72,0),(-sg*.20,1.64,0)]; Q=np.array([one(p,(0,0,-1),.026) for p in y]); Q=np.concatenate([[v3(sg*.24,2.10,.06)],Q,[v3(-sg*.27,1.60,-.02)]]); L.append(zincir(egri(Q,60)[0],.030,30,.36))
Q=np.array([v3(sin(t)*.23,1.60+.02*sin(3*t),cos(t)*.205+.03) for t in np.linspace(0,TAU,50)]); L.append(zincir(Q,.030,46,.36)); M.ekle('zincir',birlestir(L),'celik',[('Chest',.7),('Hips',.3)],kes=False,aci=60,yog=.7,**DE)
p=one((0,1.82,0),(0,0,-1),.03); M.ekle('kilit',kure(p+v3(0,-.040,.010),(.044,.050,.022),14,10),'soguk','Chest',kes=False,aci=60,yog=1.)
# --- bilek kelepçeleri ve kopuk zincir
for sg,e in ((1,'.L'),(-1,'.R')):
    A,Bn=M.J('Forearm'+e),M.J('Hand'+e); d=nrm(Bn-A); c=A+(Bn-A)*.80; q=np.linalg.norm(np.cross(Vs-c,d),axis=1); t=np.abs((Vs-c)@d); r=np.quantile(q[(t<.03)&(q<.14)],.93)+.010; RR=yoneR(d,(0,0,1))@don(90); M.ekle('kelepce'+e[1],birlestir([tasi(halka(r,.036,.014),RR,c),tasi(halka(r+.012,.007,.006),RR,c+d*.030),tasi(halka(r+.012,.007,.006),RR,c-d*.030)]),'soguk','Forearm'+e,kes=False,aci=50,yog=1.)
    n_=5 if sg>0 else 8; q0=c+v3(sg*.0,0,-1)*(r+.02); M.ekle('kopuk'+e[1],zincir(egri(np.array([q0,q0+v3(0,-.02*n_,-.03),q0+v3(sg*.01,-.056*n_,-.02)]),24)[0],.030,n_,.36),'celik','Forearm'+e,kes=False,aci=60,yog=.7,**DE)
# --- pençeler: parmak uçlarından uzun kemik tırnaklar
for sg,e in ((1,'.L'),(-1,'.R')):
    h=np.where(wd['Hand'+e][u]>.75)[0]; P=Vs[h]; c=M.J('Hand'+e); dd=np.linalg.norm(P-c,axis=1); uc=[]
    for i in np.argsort(-dd):
        if dd[i]<.16: break
        if all(np.linalg.norm(P[i]-q)>.050 for q in uc): uc.append(P[i])
        if len(uc)>=5: break
    L=[]
    for q in uc: d=nrm(q-c); d=nrm(d+v3(0,-.35,.10)); L.append(boynuz([q-d*.030,q+d*.05,q+d*.12+v3(-sg*.012,-.008,.012),q+d*.175+v3(-sg*.035,-.010,.030)],[.0150,.0135,.0085,.0008],8,8))
    print(e,'uç',len(uc)); L and M.ekle('pence'+e[1],birlestir(L),'devdis','Hand'+e,kes=False,aci=70,yog=.9,ikiz=False)
# --- sırtta üç mezar taşı (biri tamgalı balbal), tahta sırık ve fener
def tas_(ad,o,R_,h,g,k,tam,seed,kirik=0):
    H=Heykel(.02); o=np.asarray(o,float); q=lambda p:o+R_@np.asarray(p,float); H._ek(2,q((0,0,0)),R_,(g/2-.02,h/2-.02,k/2-.012,.018),'Chest',.012,1,0,0); H._ek(0,q((0,h/2-.01,0)),R_,(g/2-.005,g*.36,k/2),'Chest',.02,1,0,0) if not kirik else [H._ek(2,q((x*g,h/2+.02,0)),R_@don(0,0,32*sg_),(g*.45,.06,k,.0),'Chest',.004,-1,0,0) for x,sg_ in ((-.28,1),(.34,-1))]
    f=o+R_@v3(0,h*.16,k/2); fz=rs.rand()*9; return M.heykel(ad,H,900,'balbaltas',hh=.0088,ek=lambda p:(fbm(p+fz,10)-.5)*.020+(fbm(p+fz,38)-.5)*.007,yog=1.15,oy=[(o+R_@v3(0,h*.18,k/2),R_,tam,g*.34,1.),(o+R_@v3(0,h*.18,-k/2),R_@don(0,180),tam,g*.34,1.)])
bk=lambda y,x,z:don(-10)@don(0,180)@don(0,0,z)
tas_('mezar0',(.02,2.02,-.395),don(-9)@don(0,180)@don(0,0,4),1.22,.44,.100,'hilal',1); tas_('mezar1',(-.33,1.93,-.330),don(-6)@don(0,196)@don(0,0,24),.92,.30,.080,'koc',2,1); tas_('mezar2',(.36,1.86,-.340),don(-4)@don(0,163)@don(0,0,-27),.86,.28,.078,'yilan',3)
L=[]
for y,rx,rz in ((1.72,.36,.47),(2.02,.34,.47),(2.24,.26,.47)): Q=np.array([v3(sin(t)*rx,y+.05*sin(2*t),cos(t)*rz*(1 if cos(t)<0 else .34)-.02) for t in np.linspace(pi*.42,TAU-pi*.42,60)]); L.append(zincir(Q,.040,30,.36))
M.ekle('taszincir',birlestir(L),'celik','Chest',kes=False,aci=60,yog=.7,**DE)
Q=np.array([(.16,1.50,-.30),(.21,1.95,-.31),(.25,2.42,-.28),(.33,2.76,-.10),(.42,2.86,.16),(.44,2.78,.33)]); P,Tg,_=egri(Q,40); P=P+np.stack([sin(np.arange(40)*.7),0*np.arange(40),cos(np.arange(40)*.9)],1)*.007
M.ekle('sirik',birlestir([tup(P,np.interp(np.linspace(0,1,40),[0,.5,1],[.030,.026,.013]),9,None),boynuz([P[24],P[24]+v3(-.03,.09,.02),P[24]+v3(-.02,.17,-.01)],[.013,.009,.002],7,6),boynuz([P[17],P[17]+v3(.07,.06,-.03),P[17]+v3(.12,.13,-.02)],[.014,.010,.002],7,6)]),'calikok','Chest',aci=60,yog=1.,kes=False,cz=(v3(.3,2.4,-.1),np.array([[1.,0,0],[0,0,1],[0,1,0]])))
f0=v3(.44,2.40,.33); L=[zincir(np.array([(.44,2.79,.33),(.44,2.62,.33)]),.026,6,.36)]; M.ekle('fenerzin',birlestir(L),'celik','Fener',kes=False,aci=60,yog=.7,**DE)
L=[tasi(torna([(.001,.215),(.012,.212),(.020,.196),(.050,.170),(.085,.142),(.092,.130),(.070,.126),(.001,.124)],6),None,f0),tasi(torna([(.001,-.120),(.040,-.118),(.076,-.108),(.082,-.096),(.066,-.090),(.001,-.088)],6),None,f0),tasi(torna([(.010,-.006),(.016,0),(.010,.006)],12),don(90),f0+v3(0,.225,0))]
for i in range(6): a_=(i)*TAU/6; p=v3(sin(a_)*.070,0,cos(a_)*.070); L.append(tup(np.array([f0+p+v3(0,-.10,0),f0+p*1.10+v3(0,.02,0),f0+p+v3(0,.135,0)]),[.0055],6,4))
L.append(tasi(torna([(.080,-.005),(.086,0),(.080,.005)],24),None,f0+v3(0,.02,0))); M.ekle('fener',birlestir(L),'soguk','Fener',kes=False,aci=40,yog=1.2)
L=[tasi(torna([(.001,-.085),(.026,-.070),(.034,-.035),(.026,.010),(.012,.055),(.001,.092)],12,dal=lambda a,v,r:r*(1+.16*sin(3*a+v*7))),None,f0),tasi(torna([(.001,-.080),(.014,-.060),(.010,-.010),(.001,.030)],8),None,f0+v3(.030,.0,.012)),tasi(torna([(.001,-.080),(.013,-.062),(.009,-.020),(.001,.020)],8),None,f0+v3(-.028,.0,-.010))]
M.ekle('alev',birlestir(L),'kor','Fener',kes=False,aci=180,golgesiz=2,yog=.8,renkler=('#1b78c8','#d6fbff'),guc=1.15)
D.bitir((.62,1.1,.05),tuple(T((0,-.02,.05))))
