"""Zümrüt Engerek, yeni görünüş denemesi: kurgan hazinesinin üstüne kangallanmış yaşlı, boynuzlu kobra. Pullarının arasından zümrüt fışkırır, yelpazesi eski kavgalardan yırtık ve altın halkalarla delinmiş, dişlerinden yeşil ağı damlar,
kangalının arasında ona yenilen bir alpın kafatası, kılıcı ve kalkanı durur. Renkler eski modelinki (zümrüt yeşili, altın baklava, krem karın, kehribar göz). Beden sabit kangal; boyun üç, baş ve çene ayrı kemik."""
from dev import *; from dusman import *; from malzeme import fbm
AD='engerek2'; rs=np.random.RandomState(46); M=Model(AD); D=Dev(M,{},46)
KEM=[('Kangal',None,(0,0,0),(0,.7,-.3)),('Boyun1','Kangal',(0,.62,-.34),(0,.92,-.36)),('Boyun2','Boyun1',(0,.92,-.36),(0,1.18,-.27)),('Boyun3','Boyun2',(0,1.18,-.27),(0,1.42,-.06)),('Head','Boyun3',(0,1.44,-.02),(0,1.44,.40)),('Jaw','Head',(0,1.40,.04),(0,1.30,.36)),('Dil','Jaw',(0,1.36,.20),(0,1.30,.55))]
for q in KEM: M.kemik(*q)
YES=dict(koyu='#03140f',renk='#14614a',acik='#74b38e',altin='#a8813a',yakut='#0a2a22'); ALT=dict(koyu='#241604',orta='#8a682c',acik='#e8cd86'); BOY=dict(dip='#14160f',renk='#4a3f2c',uc='#cdbb8c'); ZUM=dict(ic='#3fd68e',dis='#04583a',guc=.40)
# --- omurga eğrisi: kuyruk ucundan başa
P=[]; a0=-5.0; NA=34
for i in range(NA):
    t=i/(NA-1); a=a0+t*(4.30*pi); R_=np.interp(t,[0,.12,.45,.60,.80,1.],[1.16,.96,.74,.66,.47,.42]); y=np.interp(t,[0,.05,.20,.46,.58,.74,.9,1.],[.018,.03,.095,.150,.225,.400,.455,.47]); P.append([R_*sin(a),y,R_*cos(a)*.96])
P=np.array(P); print('uç',P[-1])
P=np.vstack([P,[[.17,.500,-.375],[.035,.585,-.375],[0,.70,-.365],[0,.84,-.375],[0,.98,-.365],[0,1.12,-.315],[0,1.25,-.215],[0,1.355,-.095],[0,1.405,.010]]])
N=300; Q,T,LN=egri(P,N); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; ib=int(np.argmin(np.abs(Q[:,1]-.70)+(np.arange(N)<N*.7)*9)); kn=ss(np.arange(N)/1.,ib-9,ib); Q[:,0]*=1-kn; T=nrm(np.gradient(Q,axis=0)); u=(s_-s_[ib])/(s_[-1]-s_[ib]) # u: boyunda 0..1
rr=np.interp(s_/s_[-1],[0,.03,.10,.24,.42,.60,.74,.86,1.],[.004,.020,.052,.100,.150,.166,.158,.128,.096]); 
kr=np.stack([0*s_,-(1-ss(np.arange(N)/1.,ib-34,ib)),ss(np.arange(N)/1.,ib-34,ib)*1.],1); kr=kr+v3(0,0,1)*0; kr=nrm(kr-T*(kr*T).sum(1)[:,None]) # karın yönü: kangalda aşağı, boyunda öne
yn=nrm(np.cross(kr,T)); yn=yn if yn[-1,0]>0 else -yn
W=lambda q:np.interp(q,[.06,.14,.24,.36,.48,.60,.72,.82,.90,.97],[0,.045,.150,.245,.296,.314,.306,.262,.170,.02]) # yelpaze payı
def nokta(i,a,pay=0.): # i: eğri sırası (kesirli), a: açı/TAU (0 karın, .5 sırt; + sağ)
    i=np.asarray(i,float); L=lambda A:np.stack([np.interp(i,np.arange(N),A[:,k]) for k in range(3)],-1); q,k_,y_=L(Q),nrm(L(kr)),nrm(L(yn)); r=np.interp(i,np.arange(N),rr); uu=np.interp(i,np.arange(N),u); h=W(uu); r=r+pay; an=np.asarray(a)*TAU; sx,cx=sin(an),cos(an); x=sx*(r+h); g=h/(h+.07)
    ed=.020; kal=cx*((1-g)*r*(1-.16*(cx>0))+g*(ed+(r*.92-ed)*np.exp(-(x/(r*.95+1e-6))**2))); kiv=g*(.62*h)*(np.abs(x)/(r+h+1e-9))**2.2-g*.030*np.abs(sin(x*13))**2*np.clip(np.abs(x)/(r+h+1e-9),0,1)
    return q+y_*x[...,None]+k_*(kal+kiv)[...,None]
def bw(i): # eğri sırası -> kemik ağırlığı
    uu=np.interp(i,np.arange(N),u); a,b,c,d=ss(uu,-.05,.18),ss(uu,.26,.46),ss(uu,.52,.72),ss(uu,.93,1.03); return [('Kangal',1-a),('Boyun1',a*(1-b)),('Boyun2',b*(1-c)),('Boyun3',c*(1-d)),('Head',d)]
ce=TAU*np.maximum(rr,.012); bb=np.r_[0,np.cumsum(np.diff(s_)/((ce[1:]+ce[:-1])/2))]
def kabuk(ad,i0,i1,ni,na,yog,**k): # iki kattan: kaba ağ + ince yüzey
    for q,(m1,m2) in enumerate(((ni,na),(ni*3,na*3))):
        ii=np.linspace(i0,i1,m1+1); aa=np.linspace(0,1,m2+1); I,A=np.meshgrid(ii,aa,indexing='ij'); X=nokta(I,A-.5); X[:,-1]=X[:,0]; g=izgara(X,np.stack([np.mod(A-.5,1)+(A>=1)*0,np.interp(I,np.arange(N),bb)],-1))
        g=(g[0],g[1],np.stack([np.repeat(aa[None],m1+1,0).ravel()+.5,np.interp(I,np.arange(N),bb).ravel()],1))
        nv=vnor(g[0],g[1]); c0=np.repeat(np.stack([np.interp(ii,np.arange(N),Q[:,k_]) for k_ in range(3)],1),m2+1,0)
        if ((g[0]-c0)*nv).sum()<0: g=(g[0],g[1][:,::-1],g[2]); nv=-nv
        nv=nv.reshape(m1+1,m2+1,3); e=nrm(nv[:,0]+nv[:,-1]); nv[:,0]=nv[:,-1]=e; nv=nv.reshape(-1,3)
        if q==0: kaba=g; I0=I
        else: M.ekle(ad,kaba,'yilanpul',bw(I0.ravel()),kes=False,aci=180,yog=yog,hi=(g[0],nv),**k)
kabuk('kangal',0,ib-8,150,16,.60,kol=26,per=.95,kar='#b7a878',kark='#4a3c22',zemin=.02,**YES); kabuk('boyun',ib-8,N-1,46,34,.95,kol=26,per=.95,kar='#c4b483',kark='#4a3c22',pl=.075,**YES)
# --- yelpaze kenarı: altın halkalar ve zincir, boynuz dikenler
iu=lambda q:np.interp(q,u,np.arange(N)); L=[];LI=[];H=[];HI=[]
for s in (1,-1):
    for q in (.33,.42,.51,.60,.69,.78):
        i=iu(q); p=nokta(i,s*.25); o=np.array([np.interp(i,np.arange(N),Q[:,k]) for k in range(3)]); d=nrm(p-o+v3(0,.10,-.02)); b=(.11+.075*np.exp(-((q-.60)/.14)**2))*(1 if not(s<0 and q==.51) else .45); L.append(diken(p-d*.018,d,b,.0165,egr=v3(0,.03,-.045),yassi=.7,n=7,b0=(0,0,1))); LI.append(i)
dkn=[diken(nokta(iu(q),.5)-v3(0,0,.004)*0,nrm(v3(0,.75,-1.)),.075+.05*sin(pi*q),.020,egr=v3(0,.02,-.02),yassi=.42,n=5,b0=(0,1,.4)) for q in (.02,.13,.24,.35,.46,.57,.68,.79)]
wj=lambda L,I:[(k,np.concatenate([np.full(len(g[0]),float(np.ravel(w)[0])) for g,w in zip(L,[dict(bw(np.array([i])))[k] for i in I])])) for k in ('Kangal','Boyun1','Boyun2','Boyun3','Head')]
M.ekle('yeldiken',birlestir(L),'boynuzsu',wj(L,LI),kes=False,aci=60,yog=1.1,boyu=.16,**BOY); I=[iu(q) for q in (.02,.13,.24,.35,.46,.57,.68,.79)]; M.ekle('sirtdiken',birlestir(dkn),'boynuzsu',wj(dkn,I),kes=False,aci=60,yog=1.,boyu=.12,**BOY)
Hs=[]
for s,qs in ((1,(.38,.47,.56,.65)),(-1,(.44,.62,.71))):
    for q in qs: i=iu(q); p=nokta(i,s*.25); o=np.array([np.interp(i,np.arange(N),Q[:,k]) for k in range(3)]); d=nrm(p-o); H.append(tasi(halka3(.030,.0055,18,1.),yoneR(nrm(np.cross(d,(0,0,1))+v3(0,.0,.2)),(0,0,1)),p-d*.012)); HI.append(i); Hs.append((s,q,p-d*.012-v3(0,.028,0)))
M.ekle('yelhalka',birlestir(H),'eskialtin',wj(H,HI),kes=False,aci=60,yog=1.4,**ALT); Z=[];ZI=[]
for a,b in zip(Hs[:3],Hs[1:4]): t=np.linspace(0,1,14)[:,None]; c=a[2]*(1-t)+b[2]*t+v3(.030,-.030,.01)*sin(t*pi); Z.append(zincir(egri(c,40)[0],.0125,9,.24)); ZI.append(iu((a[1]+b[1])/2))
M.ekle('yelzincir',birlestir(Z),'celik',wj(Z,ZI),kes=False,aci=60,yog=1.,koyu='#241604',orta='#86642c',acik='#e8cd86')
# --- sırttan fışkıran zümrütler
import arac; KR=[];KI=[];kk=lambda o,d,b,r,s:arac.kristal(o,d,b,r,6,.62,.30,s)
def kume(i,a,n,b,r):
    p=nokta(i,a); o=np.array([np.interp(i,np.arange(N),Q[:,k]) for k in range(3)]); d=nrm(p-o)
    for j in range(n): e=rs.randn(3)*.42*(j>0); KR.append(kk(p-d*.02+rs.randn(3)*r*1.0*(j>0),nrm(d+e+v3(0,.35,0)),b*(1. if j==0 else .35+.4*rs.rand()),r*(1. if j==0 else .5+.3*rs.rand()),int(rs.randint(999)))); KI.append(i)
for f,a,n,b,r in ((.52,.46,6,.17,.030),(.60,.56,5,.13,.026),(.68,.44,6,.20,.034),(.44,.52,5,.12,.024),(.76,.55,6,.16,.030),(.36,.47,4,.09,.018)): kume(f*N*1.0 if f*N<ib-10 else ib-12,a,n,b,r)
for q,a in ((.17,.42),(.30,.60),(.43,.40)): kume(iu(q),a,4,.105,.021)
M.ekle('zumrut',birlestir(KR),'kristal',wj(KR,KI),kes=False,aci=20,yog=1.1,**ZUM)
# --- baş: boynuz kaşlı kobra; üst çene ve alt çene ayrı kemik
s=.50; z=nrm(v3(0,-.16,1)); y=nrm(v3(0,1,0)-z*z[1]); R=np.stack([np.cross(y,z),y,z],1); o=v3(0,1.448,.075); T_=lambda p:o+R@(np.asarray(p,float)*s); AG=34.; Ra=don(AG); pv=v3(0,-.02,.06); Al=lambda p:pv+Ra@(np.asarray(p,float)-pv); X=Heykel(.02)
E=lambda c,r,k=.05,op=1,Rk=np.eye(3),b='Head':X._ek(0,T_(c),R@Rk,np.asarray(r,float)*s,b,k*s,op,0,0); C=lambda p,q_,r1,r2,sx=1.,sy=1.,k=.05,op=1,b='Head':X._ek(1,T_(p),yoneR(R@(np.subtract(q_,p)),R[:,1]),(np.linalg.norm(np.subtract(q_,p))*s,r1*s,r2*s,sx,sy),b,k*s,op,0,0)
C((0,-.03,-.30),(0,.015,.05),.180,.200,1.05,.85); E((0,.055,.19),(.225,.120,.250)); C((0,.050,.28),(0,.022,.80),.180,.092,1.10,.70); E((0,.014,.86),(.100,.070,.088)); E((0,.120,.30),(.070,.030,.26),.05); C((0,.095,.55),(0,.070,.86),.030,.034,1.,.7,.04)
for x_ in (1,-1):
    E((x_*.195,.010,.08),(.125,.120,.205)); E((x_*.235,-.035,.10),(.060,.075,.130),.04); C((x_*.070,.112,.66),(x_*.190,.158,.28),.030,.052,k=.030); C((x_*.190,.158,.28),(x_*.262,.170,.05),.050,.022,k=.030); E((x_*.186,.066,.440),(.054,.052,.066),.018,-1); C((x_*.052,.060,.82),(x_*.040,.075,.88),.020,.011,k=.018,op=-1); E((x_*.128,.030,.640),(.022,.016,.034),.014,-1); C((x_*.205,-.030,.30),(x_*.095,-.025,.80),.030,.024,1.,1.,.030)
E((0,-.080,.50),(.180,.062,.42),.018,-1); C((0,-.028,.20),(0,-.030,.78),.018,.012,1.,.8,.02)
for x_ in (1,-1): C(Al((x_*.170,-.085,.04)),Al((x_*.080,-.088,.66)),.062,.044,k=.05,b='Jaw'); E(Al((x_*.185,-.080,.06)),(.075,.070,.14),.05,1,Ra,'Jaw')
E(Al((0,-.088,.70)),(.092,.042,.110),.05,1,Ra,'Jaw'); E(Al((0,-.112,.34)),(.155,.038,.36),.05,1,Ra,'Jaw'); E(Al((0,-.045,.42)),(.102,.042,.31),.018,-1,Ra,'Jaw'); C(Al((0,-.105,-.02)),v3(0,-.13,-.30),.115,.150,1.1,.8,.08,1,'Jaw')
M.heykel('bas',X,5200,'yilanbas',hh=.0046,dt=.004,yog=1.7,cz=(o,R,s),agiz=AG,koyu='#03140f',renk='#17644c',altin='#b08a3e')
L1=[];L2=[]; di=lambda L,p,d,b,r,RR=np.eye(3),eg=(0,-.02,-.10):L.append(diken(T_(p),R@RR@np.asarray(d,float),b*s,r*s,egr=(R@RR@v3(*eg))*s*(b/.2),yassi=.9,n=7,seg=7))
for x_ in (1,-1):
    di(L1,(x_*.085,-.030,.735),(x_*.06,-1,.22),.330,.030); di(L1,(x_*.058,-.030,.780),(x_*.02,-1,.15),.110,.016)
    for i in range(6): di(L1,(x_*(.108+.013*i),-.046,.640-.085*i),(x_*.12,-1,.05),.075-.005*i,.0125)
    for i in range(7): di(L2,Al((x_*(.062+.015*i),-.060,.745-.095*i)),(x_*.10,1,.06),(.150 if i==0 else .070-.004*i),.0145 if i==0 else .0115,Ra,(0,.02,-.08))
DS=dict(dip='#8f7a52',renk='#dccba0',uc='#fbf5e2',boyu=.05); M.ekle('disust',birlestir(L1),'boynuzsu','Head',kes=False,aci=80,yog=1.7,**DS); M.ekle('disalt',birlestir(L2),'boynuzsu','Jaw',kes=False,aci=80,yog=1.7,**DS)
A1=[]
for x_ in (1,-1): # dişten süzülen ağı
    tp=L1[0 if x_>0 else 8][0]; tp=tp[np.argmin(tp[:,1])]; A1+=[tup(np.array([tp+v3(0,.050,.004),tp+v3(0,.0,.001),tp+v3(0,-.030,0),tp+v3(0,-.052,0)]),[.0030,.0050,.0024,.0052],7,10),kure(tuple(tp+v3(0,-.058,0)),(.0068,.0092,.0068),8,6),kure(tuple(tp+v3(.002,-.105,0)),(.0052,.0085,.0052),7,6)]
M.ekle('agi',birlestir(A1),'isik','Head',kes=False,aci=180,yog=1.2,dis='#1f8a3a',ic='#c8ff9a',guc=.85)
gz=[(T_((x_*.190,.068,.440)),R@don(-6,x_*60)) for x_ in (1,-1)]; M.ekle('goz',birlestir([kure(p,(.052*s,)*3,18,12) for p,_ in gz]),'yilangozu','Head',kes=False,aci=180,yog=2.2,gz=[(p,Rg,.052*s) for p,Rg in gz],guc=1.4,ic='#ffd35a',dis='#b04806')
dl=[Al(q) for q in ((0,-.050,.20),(0,-.030,.55),(0,-.005,.88),(0,-.055,1.10),(0,-.090,1.22))]; L=[tup(egri(np.array([T_(q) for q in dl]),16)[0],np.interp(np.linspace(0,1,16),[0,.5,1],[.036,.030,.017])*s,8,None,rb=np.interp(np.linspace(0,1,16),[0,1],[.013,.009])*s,b0=R[:,0])]
for x_ in (1,-1): L.append(tup(egri(np.array([T_(Al(q)) for q in ((0,-.088,1.20),(x_*.035,-.110,1.31),(x_*.085,-.090,1.42))]),9)[0],np.linspace(.014,.002,9)*s,6,None))
M.ekle('dil',birlestir(L),'boynuzsu','Dil',kes=False,aci=180,yog=1.2,dip='#3a060c',renk='#8a1620',uc='#1a0608',boyu=.12)
# --- boynuzlar: iki büyük kıvrık (biri kırık), yanak ve ense dikenleri; altın halkalar
def bn(x_,L,r,n=26,seg=12): return boynuz([T_((x_*a,b,c)) for a,b,c in L],np.array(r)*s,n,seg)[:3]
B1=[(.130,.165,.18),(.185,.330,.02),(.250,.500,-.22),(.235,.700,-.42),(.130,.880,-.44)]; L=[bn(1,B1,[.082,.076,.058,.034,.002]),bn(-1,B1[:3]+[(.262,.560,-.31)],[.082,.076,.058,.050])]; 
for x_ in (1,-1): L+=[bn(x_,[(.085,.150,.36),(.115,.235,.27),(.140,.300,.13)],[.040,.030,.002],10,9),bn(x_,[(.235,.105,.05),(.330,.160,-.12),(.395,.165,-.32)],[.052,.038,.002],14,9),bn(x_,[(.262,.010,.06),(.350,.010,-.08),(.420,-.020,-.24)],[.042,.030,.002],12,9),bn(x_,[(.225,-.085,.08),(.285,-.130,-.04),(.320,-.190,-.16)],[.034,.024,.002],10,8)]
M.ekle('boynuz',birlestir(L),'boynuzsu','Head',kes=False,aci=60,yog=1.5,halka=150.,hal=.35,boyu=.34,**BOY); p=T_((-.262,.555,-.30)); d=nrm(R@v3(-.02,.62,-.70)); M.ekle('kirik',birlestir([diken(p+rs.randn(3)*.010,d+rs.randn(3)*.3,.030+.022*rs.rand(),.0115,n=4,yassi=.6) for _ in range(7)]),'kemik','Head',kes=False,aci=40,yog=1.,renk='#c9b58c',dip='#5a4630')
L=[]
for x_,k0,k1 in ((1,.18,.30),(1,.26,.38),(1,.62,.70),(-1,.22,.34)):
    g=egri(np.array([T_((x_*a,b,c)) for a,b,c in B1]),60); i=int(k0*60); r=np.interp(k0,[0,.25,.5,.75,1],[.082,.076,.058,.034,.002])*s; L.append(tasi(torna([(r*.93,-.013),(r*1.12,-.011),(r*1.17,0),(r*1.12,.011),(r*.93,.013)],22),yoneR(g[1][i])@don(90),g[0][i]))
M.ekle('boynuzhalka',birlestir(L),'eskialtin','Head',kes=False,aci=60,yog=1.6,**ALT)
al=T_((0,.150,.44)); zn=nrm(R@v3(0,.9,.42)); M.ekle('alintas',kk(al-zn*.012,zn,.062,.021,7),'kristal','Head',kes=False,aci=20,yog=1.8,**ZUM); M.ekle('alinyuva',birlestir([tasi(torna([(.018,-.004),(.027,-.003),(.029,.003),(.022,.007),(.017,.004)],20),yoneR(zn)@don(90),al+zn*.002)]+[diken(al+zn*.004+(R[:,0]*sin(b)+np.cross(zn,R[:,0])*cos(b))*.024,nrm(R[:,0]*sin(b)+np.cross(zn,R[:,0])*cos(b)+zn*.4),.030,.0065,n=4,yassi=.5) for b in np.arange(8)*TAU/8]),'eskialtin','Head',kes=False,aci=60,yog=1.8,**ALT)
# hazineden kalanlar: ibrik, tas, sini
g=lambda L,Rk,o_:tasi(torna(L,26),Rk,o_); M.ekle('hazine',birlestir([g([(.001,.0),(.045,.002),(.050,.012),(.030,.022),(.062,.060),(.075,.105),(.060,.150),(.026,.180),(.022,.215),(.036,.238),(.030,.240),(.016,.214),(.001,.20)],don(10,0,-14),v3(.80,.0,.86)),g([(.001,.018),(.055,.020),(.092,.052),(.104,.090),(.098,.090),(.084,.056),(.050,.030),(.001,.028)],don(-24,0,10),v3(.18,.035,1.14)),g([(.001,.004),(.105,.006),(.150,.018),(.158,.026),(.150,.028),(.104,.014),(.001,.012)],don(64,20,0),v3(-.62,.14,1.02))]),'eskialtin','Kangal',kes=False,aci=50,yog=1.1,**ALT)
# --- hazine ve yenilen alp: kafatası, kılıç, kalkan, paralar; gövdeye saplı mızrak
kelle_(M,'alp',v3(.50,.115,.955),don(-14,34,8),.80,'Kangal',900,koyu='#2e2219',renk='#b5a27c'); kelle_(M,'alp2',v3(-.80,.090,.780),don(10,-52,-20),.74,'Kangal',600,koyu='#2e2219',renk='#a8946c')
kb=v3(-.33,.02,1.02); kd=nrm(v3(.55,.72,.18)); kn_=nrm(np.cross(kd,(0,0,1))); M.ekle('kilic',tup(np.array([kb-kd*.05,kb+kd*.30,kb+kd*.56]),[.026,.028,.030],4,None,rb=[.0045,.0055,.006],b0=kn_),'celik','Kangal',kes=False,aci=40,yog=1.1,koyu='#2c2e32',orta='#7d8288',acik='#d2d7dc'); e=kb+kd*.57; M.ekle('kabza',birlestir([tup(np.array([e-kn_*.095,e,e+kn_*.095]),[.010,.016,.010],8,None),kure(tuple(e+kd*.175),(.021,)*3,10,7)]),'eskialtin','Kangal',kes=False,aci=60,yog=1.2,**ALT); M.ekle('sap',tup(np.array([e,e+kd*.16]),[.0145,.0135],9,None),'kosele','Kangal',kes=False,aci=60,yog=1.2,renk='#4a1a16',renk2='#1a0806')
L=[]
for i in range(70): a=rs.rand()*TAU; r=.98+.24*rs.rand()**1.6; p=v3(sin(a)*r,.006+.010*rs.rand(),cos(a)*r*.96); L.append(tasi(torna([(.0001,-.0022),(.0165,-.0022),(.0172,.0),(.0165,.0022),(.0001,.0022)],9),don(rs.randn()*16,0,rs.randn()*16),p))
M.ekle('para',birlestir(L),'eskialtin','Kangal',kes=False,aci=40,yog=.8,**ALT)
i=int(N*.63); p=nokta(i,.40); q=np.array([Q[i,k] for k in range(3)]); d=nrm(v3(p[0],0,p[2])*1.1+v3(0,.75,0)); print('mızrak',p,d); u_=p+d*.72; M.ekle('mizrak',tup(np.array([p-d*.06,p+d*.4,u_]),[.0125,.0120,.0105],8,8),'boynuzsu','Kangal',kes=False,aci=60,yog=.9,dip='#1d1610',renk='#4b392a',uc='#5e4a36',boyu=.9); M.ekle('mizrakuc',birlestir([diken(u_+rs.randn(3)*.004,d+rs.randn(3)*.25,.05+.04*rs.rand(),.006,n=3) for _ in range(5)]),'boynuzsu','Kangal',kes=False,aci=40,yog=.8,dip='#5e4a36',renk='#8a6f4e',uc='#c9ac7e',boyu=.08)
M.ekle('mizrakbez',birlestir([tup(np.array([p+d*.50+v3(0,0,0),p+d*.50+v3(.05*k,-.10,.02),p+d*.50+v3(.09*k,-.26,.03*k)]),[.012,.034,.022],6,None,rb=[.004,.003,.002],b0=(1,0,0)) for k in (1,-.6)]),'kosele','Kangal',kes=False,aci=60,yog=.8,renk='#6a1c1a',renk2='#240808')
D.bitir((0,0,0),(0,1.48,.30))
