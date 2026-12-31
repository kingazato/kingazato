"""Buz Karası, yeni görünüş denemesi: buzulun altında zincire vurulmuş tek gözlü iblis. Gövdesi donmuş kara kaya, sırtında buza gömülü kılıç ve mızraklar, bileğinde kopmuş prangalar, omuzlarında kırağı tutmuş kürk,
çatallı buz boynuzlarında kopuk zincirler ve donmuş kelleler, belinde kaskatı yırtık bez. Eriyen buzlar (grup 1) kalır. Renkler eski modelinki (kara kaya, buz mavisi). Özgün tasarım; simge kar."""
from dev import *
KA="kaya=lambda p:(fbm(p,6)-.5)*.034+(fbm(p,17)-.5)*.013+np.clip(.16-hucre(p,8.5,3)[0],0,.16)*.095"
D=ac('buzkarasi','buzkarasi2',deg=[("kaya=lambda p:(fbm(p,6)-.5)*.030+np.clip(.16-hucre(p,8.5,3)[0],0,.16)*.085",KA),("M.heykel('beden',H,9000,'buzkara',hh=.0085","H.yol([(.075,1.600,.330),(.045,1.590,.385),(0,1.586,.402)],[.014,.016,.016],'Head',4,k=.010,sim=1).ko((.030,1.690,.400),(.012,1.700,.415),.012,.010,'Head',k=.008,sim=1).yol([(.06,1.60,.20),(.17,1.61,.13),(.27,1.60,.06)],[.026,.030,.022],'Chest',5,k=.02,sim=1); M.heykel('beden',H,11500,'buzkara',hh=.0072")])
M=D.M; G=D.G; J=M.J; rs=D.rs; bz_='buz2'
D.sil('post','goz','pence','alinbuz','boynuz','sakal'); import arac; kk=lambda o,d,b,r,s,n=6: arac.kristal(o,d,b,r,n,.6,.35,s)
# --- tek göz: küçük, kapaklı, öfkeli
g0=v3(0,1.728,.352); M.ekle('goz',kure(g0,(.050,.046,.048),18,12),'tekgoz','Head',kes=False,yog=2.2,g0=g0); L=[]; g=kure((0,0,0),(.057,.053,.057),20,14)
for ust,y0 in ((1,.0085),(-1,-.020)):
    q=g[0][g[1]].mean(1); t=(q[:,1]*ust-y0*ust-(.16*np.abs(q[:,0])*(ust>0)-.004*(ust>0)))>0; L.append((g[0]+g0,g[1][t&(q[:,2]>-.02)],np.zeros((len(g[0]),2))))
M.ekle('kapak',birlestir(L),'buzkara','Head',aci=180,yog=1.6,kes=False,dil=0)
# --- çatallı boynuzlar: daha iri, dalları keskin
P=[v3(.085,1.815,.215),v3(.190,1.915,.125),v3(.315,2.050,.060),v3(.355,2.230,.075),v3(.300,2.400,.150),v3(.235,2.500,.235)]; L=[egriboynuz(np.array(P),[.058,.052,.044,.036,.024,.0015],30,9)[:3]]; C=egri(np.array(P),80)[0]
for u,d,b,r in ((.17,(.35,.25,1.),.190,.030),(.33,(1.,.35,-.15),.230,.032),(.50,(.95,.70,.25),.250,.030),(.66,(-.55,.75,.45),.170,.024),(.78,(.75,.90,-.10),.170,.022),(.42,(-.2,.4,-1.),.150,.024)): a=C[int(u*79)]; d=nrm(v3(*d)); L.append(egriboynuz(np.array([a-d*.01,a+d*b*.45+v3(0,-.012,0),a+nrm(d+v3(0,.45,0))*b*.82,a+nrm(d+v3(0,.75,0))*b*1.05]),[r*1.1,r*.85,r*.5,.001],12,6)[:3])
g=birlestir(L); g=(g[0],g[1],np.stack([g[2][:,0],np.clip((np.linalg.norm(g[0]-P[0],axis=1))/.80,0,1)],1)); M.ekle('boynuz',g,bz_,'Head',ikiz=True,aci=70,yog=1.1,kes=False); L=[]
for i in range(9): x=(i-4)*.034; L.append(kk((x,1.835-abs(x)*.30,.290-abs(x)*.65),(x*3.0,1,.18-abs(x)),.20-.024*abs(i-4)+.03*(i%2),.022,i,5))
M.ekle('alinbuz',birlestir(L),bz_,'Head',aci=2,yog=1.,kes=False)
L=[]
for i in range(21): x=(i-10)*.0125; L.append(boynuz([(x,1.552+abs(x)*.25,.390-abs(x)*.85),(x*1.08,1.47,.400-abs(x)*.85),(x*1.16,1.375-.13*rs.rand()+abs(x)*.9,.385-abs(x)*.85)],[.0145,.0105,.0006],5,5))
M.ekle('sakal',birlestir(L),bz_,'Head',aci=60,yog=1.,kes=False)
# --- pençeler: uzun, kökte kara
PN=G['PN']; M.ekle('pence',birlestir([(lambda g:(g[0],g[1],np.stack([g[2][:,0],np.clip(np.linalg.norm(g[0]-p,axis=1)/.19,0,1)],1)))(tup(np.array([p-q*.02,p+q*.055+v3(0,-.008,.0),p+q*.13+v3(-.014,-.040,.022),p+q*.17+v3(-.034,-.085,.055)]),[.028,.026,.017,.0008],6,9)) for p,q in PN]),bz_,'Hand.L',ikiz=True,kes=False,aci=60)
# --- sırt: buza gömülü silahlar
NM=dict(taban='celik',renk='#5d6873',cat=(.05,1.6,30.),catr=('#0f5fc0','#a8e6ff'),kt='gumus')
def kilc(o,d,up,boy,en): # saplı eski kılıç: kabza dışarıda
    R=yoneR(nrm(d),nrm(up)); T=lambda g:(g[0]@R.T+o,g[1],g[2]); u=np.linspace(0,1,7)[:,None]; X=np.array([(-1,0),(-.3,1),(.3,1),(1,0),(.3,-1),(-.3,-1),(-1,0)],float); V=np.stack([np.broadcast_to(X[:,0]*en,(7,7)),np.broadcast_to(X[:,1]*.007,(7,7)),np.broadcast_to(u*boy,(7,7))],-1); a=T(izgara(V,np.stack([np.broadcast_to((1-np.abs(X[:,0]))*en,(7,7)),np.broadcast_to(u*boy,(7,7))],-1))); n=vnor(a[0],a[1]); a=a if (n*(a[0]-(o+np.outer((a[0]-o)@R[:,2],R[:,2])))).sum()>0 else (a[0],a[1][:,::-1],a[2])
    return a,birlestir([T(tup(np.array([(-en*2.6,0,boy+.012),(0,0,boy),(en*2.6,0,boy+.012)]),[.012,.017,.012],7,8,b0=(0,1,0))),T(tasi(torna([(.013,0),(.024,.010),(.024,.026),(.0001,.036)],10),don(90),(0,0,boy+.165)))]),T(tup(np.array([(0,0,boy),(0,0,boy+.17)]),[.0135,.0125],8,4,b0=(0,1,0)))
S1=[(v3(.155,1.50,-.16),(.42,1.05,-.62),(.6,0,.4),.40,.030),(v3(-.10,1.56,-.17),(-.20,1.1,-.60),(.9,0,-.3),.33,.026),(v3(-.215,1.42,-.15),(-.85,.62,-.75),(.3,.8,.2),.32,.024)]; Q=[kilc(*q) for q in S1]
M.ekle('gomkilic',birlestir([q[0] for q in Q]),'zirhli','Chest',aci=30,yog=1.2,kes=False,**NM); M.ekle('gombalcak',birlestir([q[1] for q in Q]),'zirhli','Chest',aci=50,yog=1.2,kes=False,**NM); M.ekle('gomkabza',birlestir([q[2] for q in Q]),'kosele','Chest',aci=180,yog=1.1,kes=False,renk='#2f3238',renk2='#0d0f13')
L=[];L2=[]
for o,d,b in ((v3(.06,1.45,-.18),(.16,.95,-.78),.86),(v3(.26,1.46,-.10),(.85,.75,-.55),.62)): d=nrm(v3(*d)); L.append(tup(np.array([o,o+d*b*.5+v3(.006,0,0),o+d*b]),[.0125,.0125,.0115],7,8)); R=yoneR(d,(0,0,1)); [L2.append(tutam(o+d*(b-.05*i),nrm(-d+R[:,0]*cos(t)*.6+R[:,1]*sin(t)*.6),.12,.012,.35,3)) for i in range(2) for t in np.arange(5)*TAU/5+i]
M.ekle('gommizrak',birlestir(L),'tahta','Chest',aci=180,yog=1.,kes=False,renk='#3b352f',uc='#8f9296'); M.ekle('gomtug',birlestir(L2),'kil','Chest',aci=180,yog=.6,kes=False,dip='#0b1016',renk='#3a4c5b',uc='#cfe8f6',bs=1.4); L=[]
for i,(o,d,b,r) in enumerate([((.16,1.60,-.23),(.5,.8,-.8),.24,.060),((-.10,1.68,-.24),(-.2,.9,-.8),.26,.060),((.07,1.56,-.27),(.2,.7,-1),.25,.058),((-.21,1.52,-.21),(-.9,.5,-.7),.20,.050),((.27,1.54,-.16),(.9,.7,-.5),.20,.048),((0,1.40,-.24),(0,.2,-1),.24,.052),((.09,1.30,-.21),(.4,-.1,-1),.17,.042),((-.09,1.28,-.20),(-.4,-.1,-1),.16,.040),((0,1.18,-.18),(0,-.1,-1),.15,.038)]): L.append(kk(o,d,b,r,90+i))
M.ekle('dipbuz',birlestir(L),bz_,'Chest',aci=2,yog=.9,kes=False)
# --- kırağılı kürk omuzluk
m=lambda v:(v[:,1]>1.475-.24*ss(v[:,2],-.02,-.20)+.06*ss(v[:,2],.08,.2))&(np.abs(v[:,0])<.47)&(v[:,1]>1.22)&~((np.abs(v[:,0])<.16)&(v[:,2]>.10))&~((np.abs(v[:,0])<.12)&(v[:,2]>.0)&(v[:,1]>1.62))
D.post('kurkomuz','beden',m,.020,1250,(.13,.24),(.015,.024),lambda P,N:nrm(np.stack([P[:,0]*1.0,np.full(len(P),-.80),P[:,2]*1.2+.02],1)),dict(dip='#10151b',renk='#36434f',uc='#d3e6f0',kok=.12,tel=18.),dict(dip='#10151b',renk='#222b34',uc='#43525f',kok=0.,tel=14.),sark=.42,egr=-.014,kab=(.22,.22),da=.16)
# --- prangalar ve zincirler
f0,f1=J('Forearm.L'),J('Hand.L'); d=nrm(f1-f0); R=yoneR(d,(0,0,1)); DM='soguk'; o=f0+(f1-f0)*.80; r=.112
M.ekle('pranga',tasi(torna([(r*.92,-.045),(r*1.10,-.044),(r*1.16,-.030),(r*1.08,-.020),(r*1.08,.020),(r*1.16,.030),(r*1.10,.044),(r*.92,.045)],22),R@don(90),o),DM,'Forearm.L',ikiz=True,aci=40,yog=1.3,kes=False)
for s in (1,-1): m_=v3(s,1,1); p=(o+R[:,0]*r*1.08*(1 if s>0 else 1)+v3(.0,-.01,.0))*m_; b=.44 if s>0 else .30; M.ekle('przin%d'%s,zincir(np.array([p,p+v3(s*.030,-b*.45,-.015),p+v3(s*.015,-b,.0)]),.028,int(b/.034),.32),DM,'Forearm.L' if s>0 else 'Forearm.R',aci=60,yog=.8,kes=False)
hz=C[int(.42*79)]; L=[]
for s,b in ((1,.36),(-1,.24)): p=hz*v3(s,1,1); L.append(zincir(np.array([p,p+v3(s*.012,-b*.5,.01),p+v3(0,-b,0)]),.022,int(b/.027),.33))
M.ekle('boyzin',birlestir(L),DM,'Head',aci=60,yog=.8,kes=False)
kelle_(M,'boykelle',hz*v3(-1,1,1)+v3(0,-.24-.085,.005),don(8,-24,6),1.05,'Head',460,koyu='#2c3a46',renk='#a9bcc6')
# --- kuşak, donmuş kelleler, kaskatı bez
P,N=yay_(-pi,pi,64,.236,1.045,.84,-.012); M.ekle('belhal',birlestir([zincir(np.stack([P[:,0]*1.02,P[:,1]-.016*k+.012*sin(np.linspace(0,TAU*2,64)+k),P[:,2]*1.02],1)[:-1],.028,30,.33) for k in (0,1)]),DM,'Hips',aci=60,yog=.8,kes=False)
for i,t in enumerate((.0,.95,-.95)): kelle_(M,'belkelle%d'%i,(sin(t)*.255,.985 if i else .975,cos(t)*.232-.012),don(8,np.degrees(t),0),1.05 if i else 1.30,'Hips',460,koyu='#2c3a46',renk='#a9bcc6')
BZ=dict(renk='#2b3a48',renk2='#0c1218',iplik='#8fb4c8',camr='#b9d3e0')
P,N=yay_(-.55,.55,40,.250,1.030,.86,-.010); D.bez('bez0',P,N,.74,lambda a,k:D.etekw(a,k,.90,.48,.72),ac=.06,dal=.022,kd=1.7,gen=.06,n=900,kesik=((-.07,.36,.030),(.06,.24,.024),(-.13,.18,.018)),amb='kar',ay=.36,am=.092,yog=1.35,**BZ)
P,N=yay_(2.05,4.23,50,.250,1.030,.86,-.020); D.bez('bez1',P,N,.82,lambda a,k:D.etekw(a,k,.90,.48,.72),ac=.09,dal=.028,kd=2.3,gen=.06,n=900,kesik=((-.18,.44,.034),(.02,.32,.030),(.17,.46,.030)),faz=1.1,yog=1.,**BZ)
L=[]
for i in range(26): # bez eteğinden sarkıtlar
    a=TAU*i/26+rs.rand()*.1; o_=v3(sin(a)*.262,1.012,cos(a)*.226-.012); L.append(boynuz([o_,o_-v3(0,.055,0),o_-v3(0,.11+.12*rs.rand(),0)],[.013,.0095,.0006],5,4))
M.ekle('belsarkit',birlestir(L),bz_,'Hips',aci=60,yog=.8,kes=False,acik=1)
D.degis(buzkara='buzkara2',buz='buz2'); D.bitir((.70,.56,.16),(0,1.728,.36))
