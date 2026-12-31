"""Pas Bey, yeni görünüş denemesi: yürüyen bir cehennem ocağı. Karnındaki ocak kapağı dişli bir ağza dönmüş, başı içinde kor yanan yarıklı işkence tolgası, sırtında hâle gibi dönen dikenli dev çark, omuzlarında eriyen mumlar ve kurukafa,
belinde kasap çengelleri, elinde dişli balyoz. Özgün gövde (../onder/pasbey.py) ve üç kopan zırh katı kalır. Renkler eski modelinki (pas, is, kor). Özgün tasarım; simge dişli."""
from dev import *
D=ac('pasbey','pasbey2'); M=D.M; G=D.G; J=M.J; rs=D.rs; U=M.K
D.sil('migfer','gozic','siperlik','burun','tac','ocakcerceve','ocakp','izgara','kor','cekic','cekicp','ayak','kat3','etekp')
KARA=dict(taban='kpas',kt='bronz'); KP='kpas'; KR=lambda y:np.interp(y,[.96,1.0,1.055,1.10,1.20,1.32,1.44,1.56,1.655],[.20,.255,.268,.31,.372,.395,.392,.36,.27])
def mumlar(ad,L,W,**k): # L: (yer, boy, yarıçap)
    G1=[];G2=[]
    for (x,y,z),b,r in L:
        an=np.linspace(0,TAU,13); g=torna([(r*1.5,-.012),(r*1.35,.0),(r*1.05,b*.25),(r*.96,b*.7),(r*1.04,b*.93),(r*.8,b),(r*.35,b*.95),(.0001,b*.93)],10,dal=lambda a,v,q:q*(1+.10*sin(a*3+x*90)*(1-v)+.05*sin(a*5+z*70))); G1.append((g[0]+v3(x,y,z),g[1],np.stack([g[2][:,0],np.clip(g[0][:,1]/b,0,1)],1)))
        for i in range(2): t=rs.rand()*TAU; G1.append((lambda q:(q[0],q[1],np.stack([q[2][:,0],.6-.5*q[2][:,1]/max(q[2][:,1].max(),1e-6)],1)))(tup(np.array([(x+sin(t)*r*.98,y+b*.9,z+cos(t)*r*.98),(x+sin(t)*r*1.12,y+b*.5,z+cos(t)*r*1.12),(x+sin(t)*r*1.35,y+b*.12-.02*i,z+cos(t)*r*1.35)]),[r*.16,r*.22,r*.26],5,5)))
        G2.append(tasi(torna([(.0001,.0),(r*.34,.010),(r*.42,.024),(r*.24,.046),(.0001,.074)],8),None,(x,y+b*.97,z)))
    M.ekle(ad,birlestir(G1),'mum',W,aci=180,yog=1.2,kes=False,**k); M.ekle(ad+'a',birlestir(G2),'isik',W,aci=180,yog=.9,kes=False,dis='#ff7a18',ic='#ffe9a8',guc=1.35,**k)
# --- baş: yarıklı ocak tolgası, içi kor
H=Heykel(.03); T=lambda x,y,z:(x,y+.045,z)
H.el(T(0,1.93,.125),(.170,.190,.185),'Head',k=.03).ko(T(0,1.90,.150),T(0,1.745,.225),.158,.108,'Head',1.,.92,k=.05).ko(T(0,2.10,.17),T(0,1.93,.318),.026,.030,'Head',k=.03).ko(T(0,1.93,.318),T(0,1.735,.345),.030,.018,'Head',k=.028)
H.yol([T(.004,1.925,.345),T(.070,1.955,.312),T(.130,1.995,.215),T(.160,2.02,.10)],[.030,.034,.030,.018],'Head',6,k=.018,sim=1).yol([T(.150,1.90,.16),T(.125,1.80,.235),T(.060,1.735,.315)],[.030,.028,.022],'Head',5,k=.022,sim=1)
H.el(T(.074,1.905,.312),(.052,.0165,.060),'Head',(0,24,16),k=.006,op=-1,sim=1,boya=1)
for i,(x,z,h) in enumerate(((.026,.330,.050),(.056,.308,.045),(.085,.276,.036))): H.ku(T(x,1.812+.008*i,z),(.0070,h,.055),'Head',(0,18+16*i,0),r=.004,op=-1,k=.004,sim=1,boya=1)
H.el(T(0,1.68,.10),(.13,.075,.13),'Head',op=-1,k=.02)
M.heykel('tolga',H,2600,KP,hh=.0058,t=.02,yog=1.9,dt=.004,asin=1.5); M.ekle('tolgakor',kure(T(0,1.850,.152),(.126,.180,.158),20,14),'kor','Head',aci=180,yog=.9,kes=False,renkler=('#ff3c06','#ffab40'),guc=1.35,fo=18)
# demir boynuzlar ve çivi taç
P=[T(.120,2.02,.09),T(.225,2.085,.06),T(.300,2.20,.06),T(.300,2.345,.125),T(.262,2.42,.20)]; g=egriboynuz(np.array(P),[.054,.048,.038,.022,.0015],34,10); M.ekle('demirboynuz',g[:3],'zirhli','Head',ikiz=True,aci=180,yog=1.4,kes=False,taban='kara',renk='#4a3f3a',cat=(.10,2.0,22.),kt='bronz'); C=egri(np.array(P),60)[0]
M.ekle('boynuzhalka',birlestir([tasi(torna([(r,-.013),(r*1.22,-.009),(r*1.22,.009),(r,.013)],14),yoneR(nrm(C[i+1]-C[i-1]),(0,0,1))@don(90),C[i]) for i,r in ((3,.054),(12,.051),(21,.046))]),'bronz','Head',ikiz=True,aci=50,yog=1.1,kes=False)
L=[]
for i,a in enumerate(np.linspace(-1.9,1.9,9)): b=.085+.055*(i%2==0)-.03*(i in(2,7)); p=np.array(T(sin(a)*.128,2.035,.115+cos(a)*.128)); L.append(diken(p,nrm(v3(sin(a)*.5,1,cos(a)*.40)),b,.0175,n=5,yassi=.6,seg=4,egr=v3(rs.randn()*.012,0,rs.randn()*.012)))
M.ekle('civitac',birlestir(L+[torna([(.134,2.055),(.150,2.062),(.150,2.096),(.130,2.100)],28,1.04,(0,0,.118))]),KP,'Head',aci=40,yog=1.3,kes=False,asin=1.6)
# --- göğüs levhası (kopan kat 3): kazınmış dişli simgesi
f=G['gogus']; g=levha(f,30,12); g=(g[0],g[1],kenaroz(g[0],g[1])); L=[]
M.ekle('kat3',kalin(g,.024),'zirhli','Chest',grup=3,aci=60,yog=1.5,kes=False,kb=(.004,.010),pr=(.024,.052),am=('disli',0,1.532,.080),hale=1.14,al=.0028,cat=(.16,1.7,15.),renk='#3b2a24',**{**KARA,'taban':'kara'})
for s in (1,-1):
    for u,v,b in ((.5+s*.20,.42,.135),(.5+s*.30,.70,.110),(.5+s*.37,.34,.120)): p=v3(*[float(x) for x in f(np.float64(u),np.float64(v))]); n=nrm(p*v3(1,0,1.4)+v3(0,.05,0)); L.append(diken(p+n*.008,n,b,.024,n=5,yassi=.9,seg=4,egr=v3(0,.018,0)))
M.ekle('kat3d',birlestir(L),KP,'Chest',grup=3,aci=40,yog=1.1,kes=False,asin=1.7)
# --- ocak ağız: iki sıra demir diş, içi kor, dudaktan akan döküm
o=v3(0,1.225,.335); n_=nrm(v3(0,-.04,1.)); Rk=yoneR(n_)@don(90); ex=1.18
el_=lambda a,r,z:o+v3(sin(a)*r*ex,cos(a)*r*.86,0)+n_*z
a=np.linspace(0,TAU,49); L=[tup(np.stack([el_(t,.190,.004+.012*cos(t*2)) for t in a]),[.036],9,None,kapak=False,rb=.042),tup(np.stack([el_(t,.225,-.020) for t in a]),[.020],7,None,kapak=False)]; M.ekle('agiz',birlestir(L),KP,'Chest',aci=180,yog=1.5,kes=False,asin=1.5)
g=torna([(.186,.0),(.12,-.002),(.0001,.0)],24); g=(g[0]*v3(ex,1,.86),g[1],g[2]); M.ekle('kor',tasi(g,Rk,o),'kor','Chest',aci=180,yog=1.4,kes=False,renkler=('#d02c04','#ff9a30'),guc=1.10,fo=16)
L=[]
for i,x in enumerate(np.linspace(-.150,.150,8)): k=np.sqrt(max(1-(x/(.190*ex))**2,.05)); q=o+v3(x,.190*.86*k*.98,0)+n_*.020; b=(.135 if i%2 else .175)*k; L.append(diken(q+v3(0,.012,0),nrm(v3(-x*.25,-1,.16)),b,.0215,n=5,yassi=.75,seg=4,egr=v3(0,0,-.018)))
for i,x in enumerate(np.linspace(-.128,.128,7)): k=np.sqrt(max(1-(x/(.190*ex))**2,.05)); q=o+v3(x,-.190*.86*k*.98,0)+n_*.024; b=(.125 if i%2 else .160)*k; L.append(diken(q-v3(0,.012,0),nrm(v3(-x*.25,1,.16)),b,.0215,n=5,yassi=.75,seg=4,egr=v3(0,0,-.018)))
M.ekle('ocakdis',birlestir(L),'soguk','Chest',aci=45,yog=1.4,kes=False); L=[]
for x,y1 in ((-.085,.985),(-.030,1.045),(.055,.965),(.105,1.03)): y=np.linspace(1.060+.02*rs.rand(),y1,7); L.append(tup(np.stack([x+.006*sin(y*60),y,np.sqrt(np.maximum((KR(y))**2-x*x,.01))*.84+.010],1),[.013,.010,.009,.008,.0085,.010,.004],6,7))
M.ekle('akan',birlestir(L),'kor',[('Hips',.5),('Chest',.5)],aci=180,yog=1.,kes=False,renkler=('#c82a04','#ff9a30'),guc=1.2,fo=30)
# --- sırtta hâle gibi dev çark
i=[q[0] for q in U].index('Disli'); U[i]=('Disli','Chest',v3(0,1.66,-.43),v3(0,1.66,-.56)); c0=v3(0,1.40,-.42); c1=v3(0,1.66,-.43); p=D.p('disli'); p['V']=(p['V']-c0)*v3(1.62,1.62,.95)+c1; D.p('mil')['V']+=v3(0,.24,0)
L=[]
for i in range(14): t=TAU*(i+.5)/14; d=v3(sin(t),cos(t),0); L.append(diken(c1+d*.455,d,.20 if i%2 else .14,.030,n=5,yassi=.6,b0=(0,0,1),seg=4))
M.ekle('carkdiken',birlestir(L),'soguk','Disli',aci=40,yog=1.,kes=False)
# --- omuzlar: uzun eğri dikenler, solda mumlar, sağda kurukafa
for s,gr in ((1,1),(-1,2)):
    e='.L' if s>0 else '.R'; W=[('Chest',.55),('UpperArm'+e,.45)]; L=[]
    for x,y,z,b,q in ((.50,1.745,.02,.40,(.75,1,.0)),(.44,1.76,-.13,.32,(.45,1,-.45)),(.57,1.67,.10,.27,(1,.55,.45)),(.60,1.64,-.08,.25,(1,.45,-.35))): L.append(egriboynuz(np.array([v3(s*x,y,z),v3(s*x,y,z)+nrm(v3(s*q[0],q[1],q[2]))*b*.45,v3(s*x,y,z)+nrm(v3(s*q[0]*.7,q[1]*1.2,q[2]))*b*.80,v3(s*x,y,z)+nrm(v3(s*q[0]*.35,q[1]*1.3,q[2]*.8))*b]),[.046,.038,.024,.0015],14,7)[:3])
    M.ekle('omuzboynuz%d'%gr,birlestir(L),'zirhli',W,grup=gr,aci=60,yog=1.1,kes=False,taban='kara',renk='#4a3f3a',cat=(.08,2.0,22.),kt='bronz')
mumlar('mumL',[((.335,1.795,.085),.135,.026),((.392,1.79,.125),.085,.030),((.300,1.785,.150),.060,.024),((.430,1.775,.050),.10,.022),((.355,1.80,.02),.075,.026)],[('Chest',.55),('UpperArm.L',.45)],grup=1)
R=yoneR(nrm(v3(-.42,.10,.85)),(0,1,0)); kelle_(M,'omuzkelle',v3(-.375,1.885,.075),R,1.75,'Chest',760); p=D.p('omuzkelle'); p['W']=[('Chest',np.full(len(p['V']),.55)),('UpperArm.R',np.full(len(p['V']),.45))]; p['grup']=2
mumlar('mumR',[((-.300,1.79,.135),.070,.024),((-.265,1.765,.075),.110,.022),((-.470,1.775,.110),.060,.024)],[('Chest',.55),('UpperArm.R',.45)],grup=2)
# --- balyoz: sekizgen baş, iki yüzünde piramit dişler, çatlaklarından kor
s2,s3=J('Hand.L'),J('Hand.L',1); m=v3(-1,1,1); c=s2*m; d=nrm((s3-s2)*m); q=nrm(v3(-.05,-.15,1.)-d*(v3(-.05,-.15,1.)@d)); R=np.stack([np.cross(d,q),d,q],1); cc=c+d*.165; hb=.300
g=silindir(cc-q*hb,cc+q*hb,[(.0001,0),(.125,.002),(.168,.05),(.168,.21),(.128,.27),(.122,.73),(.168,.79),(.168,.95),(.125,.998),(.0001,1)],8); M.ekle('balyoz',g,'zirhli','Hand.R',aci=30,yog=1.5,kes=False,taban='kara',renk='#453a36',cat=(.34,2.0,7.),catr=('#e63a08','#ffb850'),kt='bronz')
L=[silindir(c-d*.03,c+d*.05,[(.10,0),(.12,.4),(.12,1)],14)]; [L.append(silindir(cc+q*hb*z-q*.018,cc+q*hb*z+q*.018,[(.150,0),(.182,.1),(.182,.9),(.150,1)],8)) for z in (-.86,-.52,.52,.86)]
M.ekle('balyozc',birlestir(L),KP,'Hand.R',aci=30,yog=1.1,kes=False,asin=1.8); L=[]
for s in (1,-1):
    for x,y in ((0,0),(.078,.078),(-.078,.078),(.078,-.078),(-.078,-.078)): L.append(diken(cc+q*s*(hb-.012)+R[:,0]*x+R[:,1]*y,q*s,.105 if x==0 else .080,.044 if x==0 else .036,n=4,yassi=1.,b0=R[:,1],seg=2))
for t in np.arange(4)*TAU/4: w=R[:,0]*cos(t)+R[:,1]*sin(t); (w@d>-.5) and [L.append(diken(cc+q*hb*z+w*.150,w,.085,.026,n=4,yassi=.9,b0=q,seg=2)) for z in (.69,-.69)]
M.ekle('balyozd',birlestir(L),'soguk','Hand.R',aci=35,yog=1.1,kes=False)
# --- kol ve bacak dikenleri, zincirler
a0,a1=J('Forearm.L'),J('Hand.L'); dd=nrm(a1-a0); L=[]
for t,b in ((.44,.17),(.60,.15),(.76,.12)):
    w=nrm(v3(1,.10,-.45)-dd*(v3(1,.10,-.45)@dd)); p=a0+(a1-a0)*t; L.append(diken(p+w*.135,nrm(w-dd*.55),b,.030,n=5,yassi=.7,seg=4,egr=-dd*.02))
M.ekle('koldiken',birlestir(L),'soguk','Forearm.L',ikiz=True,aci=40,yog=1.,kes=False)
Rb=yoneR(dd,(0,0,1)); t=np.linspace(0,TAU*2.96,56); M.ekle('kolzin',birlestir([zincir(a0*m+(a1-a0)*m*.56+np.stack([(Rb[:,0]*m)*sin(x)*.172+(Rb[:,1]*m)*cos(x)*.172+dd*m*(.045*(x/TAU-1.5)) for x in t]),.028,62,.32),zincir(np.array([a0*m+(a1-a0)*m*.62+v3(-.16,-.02,.05),a0*m+(a1-a0)*m*.62+v3(-.19,-.20,.07),a0*m+(a1-a0)*m*.62+v3(-.18,-.40,.06)]),.028,11,.32)]),'soguk','Forearm.R',aci=60,yog=.6,kes=False)
# --- bel: zincir kuşak, kasap çengelleri, kelleler
t=np.linspace(0,TAU,60); M.ekle('belzin',birlestir([zincir(np.stack([sin(t)*(.292+.012),1.030-.018*k+.010*sin(t*3+k*2),cos(t)*(.292+.012)*.88],1),.026,44,.34) for k in (0,2.1)]),'soguk','Hips',aci=60,yog=.6,kes=False); L=[]
for t in (.95,1.45,-1.10,-1.60,2.5,-2.4):
    p=v3(sin(t)*.318,.985,cos(t)*.285); n=v3(sin(t),0,cos(t)); w=v3(cos(t),0,-sin(t)); b=.13+.06*rs.rand(); L.append(zincir(np.array([p,p-v3(0,b*.5,0)+n*.02,p-v3(0,b,0)+n*.03]),.020,int(b/.026)+1,.34)); q_=p-v3(0,b,0)+n*.03; L.append(tup(np.array([q_,q_-v3(0,.055,0),q_-v3(0,.115,0)+w*.004,q_-v3(0,.150,0)+w*.040,q_-v3(0,.125,0)+w*.082,q_-v3(0,.085,0)+w*.086]),[.0095,.010,.0115,.0115,.0085,.0008],7,16))
M.ekle('cengel',birlestir(L),'soguk','Hips',aci=60,yog=.8,kes=False)
for i,t in enumerate((.56,-.56)): kelle_(M,'belkelle%d'%i,(sin(t)*.330,.955,cos(t)*.305),don(6,np.degrees(t),0),1.05,'Hips',480)
# --- yanık önlük ve etek
BZ=dict(renk='#3a211a',renk2='#120a08',iplik='#9a6236',camr='#080605',yan=1.)
P,N=yay_(-.42,.42,40,.300,1.030,.88,.020); D.bez('onluk',P,N,.80,lambda a,k:D.etekw(a,k,.90,.50,.7),ac=.055,dal=.018,kd=1.6,gen=.10,n=850,kesik=((-.05,.30,.030),(.07,.18,.022),(-.10,.14,.016)),amb='disli',ay=.36,am=.095,yog=1.35,**BZ)
for i,(t0,t1,bo) in enumerate(((2.25,4.03,.86),)): P,N=yay_(t0,t1,50,.305,1.020,.90,-.015); D.bez('arka%d'%i,P,N,bo,lambda a,k:D.etekw(a,k,.90,.50,.7),ac=.09,dal=.026,kd=2.4,gen=.08,n=900,kesik=((-.16,.40,.034),(.04,.30,.030),(.19,.44,.030)),yog=.9,**BZ)
# --- ayak: üç demir pençe
L=[pahli((.100,.050,.120),.028,(.267,.060,.045),don(0,4)),pahli((.075,.055,.05),.024,(.262,.060,-.095))]
for x,an in ((-.066,-10),(.0,2),(.068,14)): d_=don(0,an)@v3(0,0,1); p=v3(.267+x,.070,.140); L.append(tup(np.array([p-d_*.06,p+d_*.05+v3(0,.018,0),p+d_*.115+v3(0,-.012,0),p+d_*.165+v3(0,-.052,0)]),[.044,.042,.028,.002],7,10))
L.append(diken(v3(.262,.080,-.13),v3(0,.25,-1),.11,.030,n=6,yassi=.8,egr=v3(0,-.03,0))); M.ekle('ayak',birlestir(L),KP,'Foot.L',ikiz=True,aci=45,yog=1.2,kes=False,asin=1.6)
[q['mp'].update(asin=.5) for q in M.PR if q['ad'][:4]=='etek']; D.degis(pas='kpas',kazan='kkazan',baca='kbaca',celik='soguk'); D.bitir((.66,.80,.11),(0,1.95,.32))
