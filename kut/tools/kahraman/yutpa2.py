"""Yutpa, yeni görünüş denemesi: Erlik'in kara denizinin dibinden çıkan yutan. Kat kat iğne dişli ağız, alnında av çeken yeşil fener, kabuklu deniz canlıları ve mercan bürümüş sırt, yırtık yüzgeçler,
gövdesine saplı zıpkınlar, boynuna dolanmış zincirde paslı gemi çapası. Renkler eski modelinki (koyu deniz yeşili, sarı karın, turuncu yüzgeç)."""
from dev import *
D=ac('yutpa','yutpa2',deg=[("rr=r*k*(1-.24*k**3*","rr=r*k*(1-(.30+.55*np.repeat(np.random.RandomState(int(r*1000)).rand(n+1),4)[:m+1])*k**3*"),("yog=.95,boyL","yog=1.1,boyL")])
M=D.M; G=D.G; J=M.J; rs=D.rs; D.sil('bas','cene','disust','disalt','goz','goz2','biyik','sakal','bogaz','pence')
ek=lambda p:(fbm(p,14)-.5)*.018+(fbm(p,36)-.5)*.009; from malzeme import fbm; DS=dict(renk='#d9cba4',dip='#5f4a2c',uc='#f3ead0')
# --- baş
H=Heykel(.05); H.el((0,1.69,.11),(.250,.190,.26),'Head',k=.08).el((0,1.715,.38),(.200,.120,.25),'Head',(11,0,0),k=.07).el((0,1.672,.590),(.148,.070,.105),'Head',k=.05)
H.ko((.050,1.800,.560),(.205,1.880,.270),.026,.050,'Head',k=.03,sim=1).ko((.205,1.880,.270),(.300,1.985,.020),.050,.012,'Head',k=.04,sim=1).ko((.110,1.860,.230),(.150,1.965,.040),.040,.010,'Head',k=.03,sim=1).el((.215,1.665,.250),(.050,.080,.130),'Head',k=.03,sim=1).ko((.150,1.730,.52),(.215,1.690,.34),.026,.034,'Head',k=.025,sim=1)
H.el((0,1.540,.44),(.178,.092,.31),'Head',op=-1,k=.022,boya=1).el((.190,1.790,.420),(.044,.036,.050),'Head',op=-1,sim=1,k=.014).el((.046,1.728,.672),(.016,.011,.030),'Head',(0,14,20),op=-1,sim=1,k=.008)
H.yol([(.186,1.590,.18),(.206,1.585,.38),(.152,1.612,.60),(.0,1.632,.685)],[.024,.029,.026,.026],'Head',7,k=.016,sim=1)
for i in range(4): H.ko((.255-.005*i,1.66,.10-.075*i),(.262-.008*i,1.50,.12-.080*i),.012,.012,'Head',.8,1.,op=-1,k=.010,sim=1)
M.heykel('bas',H,4600,'yutpabas2',hh=.0066,ek=ek,dt=.007,yog=1.5,t=.03,agz=[((0,1.540,.44),np.eye(3),(.178,.092,.31))])
# --- alt çene
C=don(16); cj=J('Cene'); T_=lambda p:cj+C@v3(*p); H=Heykel(.05); E=lambda c,r,k,op=1,b=0:H._ek(0,T_(c),C,np.array(r),'Cene',k,op,0,b)
E((0,-.050,.27),(.205,.085,.340),.05); E((0,-.10,.04),(.205,.13,.21),.08); E((0,-.030,.585),(.090,.052,.060),.04); E((0,.050,.30),(.168,.105,.320),.022,-1,1)
for s in (1,-1): H.yol([T_(q) for q in ((s*.192,.004,.04),(s*.206,.006,.26),(s*.150,.014,.50),(0,.026,.620))],[.024,.028,.026,.030],'Cene',7,k=.016); H._ek(1,T_((s*.06,-.095,.55)),C@yoneR((s*.15,-1,.35)),(.09,.030,.006,1,1),'Cene',.02,1,0,0)
H._ek(1,T_((0,-.050,.06)),C@yoneR((0,.10,1)),(.34,.062,.020,1.1,.5),'Cene',.025,1,0,1)
M.heykel('cene',H,2700,'yutpabas2',hh=.0066,ek=ek,dt=.007,yog=1.3,t=.03,agz=[(tuple(T_((0,.050,.30))),C,(.168,.105,.320))])
# --- dişler: dışta uzun iğneler, içte ikinci sıra; boğazda kızıl karanlık
us=[];al=[]
for s in (1,-1):
    for i in range(12):
        u=i/11.; z=.15+.52*u; x=.196*np.sqrt(max(0,1-max(0,(z-.36)/.345)**2.2)); b=(.19 if i in(9,6) else .13 if i%2==0 else .080)*(1-.05*u); p=v3(s*x*.98,1.604+.020*ss(np.float64(u),.5,1),z); us.append(diken(p,(s*.10,-1,.16),b,.0165,n=6,seg=5,egr=v3(-s*.010,0,-.020)))
        z=.10+.50*u; x=.198*np.sqrt(max(0,1-max(0,(z-.26)/.365)**2.2)); b=(.200 if i in(10,7) else .080 if i%2==0 else .130)*(1-.05*u); al.append(diken(T_((s*x*.97,.004,z)),C@v3(s*.12,1,.16),b,.0165,n=6,seg=5,egr=C@v3(-s*.012,0,-.022)))
    for i in range(7): u=i/6.; z=.20+.36*u; x=.140*np.sqrt(max(0,1-max(0,(z-.30)/.30)**2.2)); us.append(diken((s*x,1.612,z),(0,-1,-.35),.060,.0095,n=4,seg=4)); al.append(diken(T_((s*x,-.030,z-.03)),C@v3(0,1,-.35),.060,.0095,n=4,seg=4))
M.ekle('disust',birlestir(us),'kemik','Head',aci=180,yog=1.1,kes=False,**DS); M.ekle('disalt',birlestir(al),'kemik','Cene',aci=180,yog=1.1,kes=False,**DS)
M.ekle('bogaz',kure((0,1.555,.13),(.145,.085,.070),16,10),'isik','Head',dis='#2a0705',ic='#8a2c14',guc=.40,kes=False,yog=.7,fo=22)
# --- gözler ve kapaklar
g0=v3(.186,1.788,.402); gd=nrm(v3(.80,.12,.62)); M.ekle('goz',kure(tuple(g0),(.036,.036,.036),14,10,bak=tuple(gd)),'balikgoz','Head',ikiz=True,kes=False,yog=2.,g0=g0,gd=gd,gr=.036); R=yoneR(gd,(0,1,0)); g=kure((0,0,0),(.0415,.0415,.0415),18,12); q=g[0][g[1]].mean(1)/.0415; L=[(g[0]@R.T+g0,g[1][t&(q[:,2]>-.3)],np.zeros((len(g[0]),2))) for t in (q[:,1]-.24-.28*q[:,0]>0,-q[:,1]-.46>0)]; M.ekle('kapak',birlestir(L),'yutpabas2','Head',ikiz=True,aci=180,yog=1.6,kes=False,dil=0)
# --- alın feneri
P=np.array([(0,1.80,.30),(0,1.98,.24),(.01,2.20,.32),(.015,2.27,.54),(.010,2.16,.735)]); g=tup(P,np.interp(np.linspace(0,1,22),[0,.3,1],[.034,.017,.0095]),8,22); M.ekle('fenersap',g,'yutpabas2','Head',aci=180,yog=1.3,kes=False,dil=0); e=P[-1]; M.ekle('fener',birlestir([kure(tuple(e+v3(0,-.040,.012)),(.040,.050,.040),14,10)]+[tasi(kure((0,0,0),(.009,.013,.009),7,5),None,e+v3(.045*cos(a),-.085-.02*(i%2),.012+.045*sin(a))) for i,a in enumerate(np.arange(5)*TAU/5)]),'fener','Head',aci=180,yog=1.6,kes=False,guc=.85,dis='#0a7f70',ic='#58dcc4')
M.ekle('fenertel',birlestir([tup(np.array([e+v3(0,-.02,.01),e+v3(.030*cos(a),-.030,.012+.030*sin(a)),e+v3(.045*cos(a),-.080-.02*(i%2),.012+.045*sin(a))]),[.0075,.005,.003],5,6) for i,a in enumerate(np.arange(5)*TAU/5)]),'yutpabas2','Head',aci=180,yog=.8,kes=False,dil=0)
# --- bıyıklar ve sakal
L=[tup(np.array(q,float),[.018,.014,.010,.006,.0008],7,18) for q in ([(.13,1.65,.60),(.24,1.60,.76),(.33,1.40,.82),(.38,1.18,.72),(.48,1.04,.76)],[(.17,1.62,.46),(.30,1.57,.54),(.38,1.40,.54),(.41,1.24,.44),(.50,1.12,.42)])]; g=birlestir(L); k=ss(np.linalg.norm(g[0]-v3(.13,1.63,.60),axis=1),.03,.18); M.ekle('biyik',g,'yutpadiken2',[('Head',1-k),('Biyik.L',k)],ikiz=True,kes=False,aci=180,yog=1.)
L=[tup(np.array([T_((s*x,-.10,z)),T_((s*x*1.5,-.22,z+.03)),T_((s*x*1.7,-.36-.08*(i%2),z-.05))]),[.014,.010,.0008],6,10) for s in (1,-1) for i,(x,z) in enumerate(((.03,.50),(.08,.42),(.12,.32),(.15,.20)))]; M.ekle('sakal',birlestir(L),'yutpadiken2','Cene',kes=False,aci=180,yog=.9)
# --- iri pençeler, önkol sırt dikenleri
M.ekle('pence',birlestir([tup(np.array([p-q*.02,p+q*.05+v3(0,.012,.0),p+q*.11+v3(0,-.018,.012),p+q*.15+v3(0,-.065,.006)]),[.0205,.0175,.0105,.0008],7,9) for _,p,q in G['FT']]),'boynuzsu','Hand.L',ikiz=True,aci=180,kes=False,yog=1.3,boyu=.18,dip='#0c0f0f',renk='#3c3a30',uc='#c8bd9a',halka=190.,hal=.3)
# --- kabuklular ve mercan: sırtta, omuzda, başta
p=D.p('govde'); V,F=p['V'],p['F']; Nv=vnor(V,F); u=np.minimum(np.mod(p['A'][:,0],1),1-np.mod(p['A'][:,0],1)); L=[];L2=[]
def midye(o,n,r): R=yoneR(nrm(n),(.1,.2,1.)); return tasi(torna([(r*1.05,-.012),(r*.98,.004),(r*.62,r*.95),(r*.40,r*1.02),(r*.30,r*.55),(.0001,r*.45)],8,dal=lambda a,v,q:q*(1+.10*np.cos(a*8)*(1-v))),R@don(90),o)
def dal_(o,n,b,r): 
    n=nrm(n); L=[]; w=nrm(np.cross(n,v3(*rs.randn(3)))); w2=np.cross(n,w); tip=o+n*b*.55+w*b*.10; L.append(tup(np.array([o-n*.02,o+n*b*.3,tip]),[r,r*.85,r*.70],6,5))
    for i in range(4): a=i*TAU/4+rs.rand(); q=tip+(n*.55+(w*cos(a)+w2*sin(a))*.45)*b*(.35+.25*rs.rand()); L.append(tup(np.array([tip-n*.01*i,(tip+q)/2+n*b*.05,q,q+n*b*.10]),[r*.66,r*.55,r*.42,r*.30],5,6))
    return birlestir(L)
W1=[]; sr=np.where((u>.34)&(V[:,1]<1.5))[0]
for c in rs.choice(sr,11,replace=False):
    yk=np.argsort(np.linalg.norm(V-V[c],axis=1))[:26]; [L.append(midye(V[i],Nv[i],.013+.017*rs.rand())) for i in rs.choice(yk,6,replace=False)]; rs.rand()<.55 and L2.append(dal_(V[c],Nv[c],.15+.10*rs.rand(),.017))
W_=D.yakin('govde'); g=birlestir(L); M.ekle('midye',g,'kemik',W_(g[0]),aci=60,yog=.8,kes=False,renk='#a89c84',dip='#2f2c26',uc='#d8cfba'); g=birlestir(L2); M.ekle('mercan',g,'mercan',W_(g[0]),aci=180,yog=.9,kes=False)
b=D.p('bas'); Nb=vnor(b['V'],b['F']); ix=np.where((b['V'][:,1]>1.80)&(Nb[:,1]>.45)&(b['V'][:,2]<.30))[0]; L=[midye(b['V'][i],Nb[i],.012+.014*rs.rand()) for i in rs.choice(ix,24,replace=False)]; M.ekle('basmidye',birlestir(L),'kemik','Head',aci=60,yog=.9,kes=False,renk='#a89c84',dip='#2f2c26',uc='#d8cfba')
M.ekle('basmercan',birlestir([dal_(v3(-.12,1.85,.06),v3(-.45,1,-.35),.24,.020),dal_(v3(.05,1.87,.0),v3(.15,1,-.6),.18,.017),dal_(v3(-.20,1.80,-.03),v3(-.9,.8,-.5),.17,.016)]),'mercan','Head',aci=180,yog=1.,kes=False)
# --- zıpkınlar ve sarkan halat
L=[];L2=[];L3=[]
for o,d,bo in ((v3(.17,1.26,-.24),(.55,.75,-1.),.78),(v3(-.24,1.02,-.16),(-1.,.55,-.55),.66),(v3(.52,.33,.16),(.85,1.,.40),.70)): d=nrm(v3(*d)); L.append(tup(np.array([o+d*.16,o+d*bo*.6+v3(0,-.004,0),o+d*bo]),[.0135,.0145,.0125],8,6)); L2.append(tup(np.array([o-d*.05,o+d*.17]),[.0125,.0150],8,3)); L2.append(tasi(torna([(.016,-.02),(.022,-.014),(.022,.014),(.016,.02)],10),yoneR(d,(0,0,1))@don(90),o+d*.165)); q=o+d*.20; L3.append(tup(np.array([q,q+v3(.02,-.10,-.03),q+v3(-.01,-.24,-.02),q+v3(.02,-.36,-.03)]),[.0085,.0085,.008,.006],6,12))
for ad,l,mt,k in (('zipkin',L,'tahta',dict(renk='#4a3a2c',uc='#7d6a52')),('zipkind',L2,'kpas',{}),('zipkinip',L3,'halat',{})): g=birlestir(l); M.ekle(ad,g,mt,W_(g[0]),aci=180 if mt!='kpas' else 50,yog=.9,kes=False,**k)
# --- boynunda zincir, göğsünde paslı çapa
t=np.linspace(0,TAU,60)[:-1]; ring=np.stack([sin(t)*.325,1.18+.10*cos(t+pi)-.03*cos(t*2),cos(t)*.300-.070+.02],1); Tg=cKDTree(V)
def dis_(q,pay): j=Tg.query(q)[1]; e=((q-V[j])*Nv[j]).sum(-1); return q+Nv[j]*np.maximum(pay-e,0)[:,None]
ring=dis_(ring,.024); M.ekle('capazin',zincir(np.r_[ring,ring[:1]],.030,54,.33),'soguk',[('Chest',.75),('Hips',.25)],aci=60,yog=.8,kes=False)
c=np.array([0,1.05,0.]); c[2]=dis_(np.array([[0,.90,.25]]),.045)[0][2]; o=v3(0,ring[np.argmax(ring[:,2])][1]-.02,c[2]); a=np.linspace(-1.35,1.35,17); ark=np.stack([sin(a)*.165,o[1]-.36+(1-cos(a))*.150,0*a+o[2]],1)
L=[tup(np.array([o+v3(0,-.05,0),o+v3(0,-.22,0),o+v3(0,-.375,0)]),[.018,.021,.026],8,6),tup(ark,.024*np.interp(np.abs(a),[0,1.35],[1.,.72]),8,None,rb=.017),tup(np.array([o+v3(-.105,-.105,0),o+v3(.105,-.105,0)]),[.0135,.0135],8,3),kure(tuple(o+v3(-.108,-.105,0)),(.020,)*3,8,6),kure(tuple(o+v3(.108,-.105,0)),(.020,)*3,8,6),tasi(torna([(.030,-.009),(.046,-.009),(.046,.009),(.030,.009),(.030,-.009)],16),don(90),o+v3(0,-.020,0))]
for s in (1,-1): q=ark[-1 if s>0 else 0]; L.append(tasi(kalin(levha(lambda u,v,s=s:((u-.5)*.105*(1-v),v*.105-.045,0*u),4,4),.012),yoneR((0,0,1),(s*.55,1,0)),q))
M.ekle('capa',birlestir(L),'kpas',[('Chest',.55),('Hips',.45)],aci=50,yog=1.4,kes=False,asin=1.4)
# --- deniz yosunu: kollardan, çeneden, zincirden sarkar
L=[];kk=[]
def yosun(o,b,g=.012): d=v3(rs.randn()*.12,-1,rs.randn()*.12); s=nrm(v3(rs.randn(),0,rs.randn())); u=np.linspace(0,1,8); P=o+d*(b*u)[:,None]+s*(.018*sin(u*7+rs.rand()*6)*u)[:,None]; return serit(P,np.tile(np.cross(s,v3(0,1,0)),(8,1)),np.tile(s,(8,1)),g*(1-.7*u),.0016)
f0,f1=J('Forearm.L'),J('Hand.L')
for ad,l,W in (('yosunkol',[yosun(f0+(f1-f0)*t+v3(rs.randn()*.02,-.045,rs.randn()*.02),.14+.18*rs.rand(),.016) for t in np.linspace(.02,.95,13)],'Forearm.L'),):
    M.ekle(ad,birlestir(l),'yosun_',W,ikiz=True,aci=180,yog=.8,kes=False)
q=ring[rs.choice(len(ring),20)]; M.ekle('yosunzin',birlestir([yosun(p+v3(0,-.02,0),.12+.20*rs.rand(),.016) for p in q]),'yosun_',[('Chest',.75),('Hips',.25)],aci=180,yog=.8,kes=False); M.ekle('yosuncene',birlestir([yosun(T_((x,-.06-.06*rs.rand(),z)),.14+.20*rs.rand(),.014) for x,z in [((rs.rand()-.5)*.34,.05+.5*rs.rand()) for _ in range(12)]]),'yosun_','Cene',aci=180,yog=.8,kes=False)
D.degis(yutpaderi='yutpaderi2',yutpabas='yutpabas2',zar='zar2',yutpadiken='yutpadiken2'); D.bitir((.63,.64,.40),(0,1.78,.42))
