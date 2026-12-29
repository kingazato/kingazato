"""Yutpa: Erlik'in denizinden çıkan yutan canavar. Balina ağızlı baş, iğne dişler, kürek yüzgeçler, perdeli pençeler, halka olmuş pullu kuyruk."""
from arac import *; from malzeme import fbm
M=Model('yutpa'); r_=np.random.RandomState(4)
M.kemik('Hips',None,(0,.66,-.10),(0,.98,-.09)); M.kemik('Taban',None,(0,.10,0),(0,.30,0)); M.kemik('Chest','Hips',(0,.98,-.09),(0,1.46,.02)); M.kemik('Head','Chest',(0,1.54,.06),(0,1.80,.36)); M.kemik('Cene','Head',(0,1.52,.06),(0,1.34,.52))
M.kemik('UpperArm.L','Chest',(.30,1.30,.06),(.50,1.03,.10),1); M.kemik('Forearm.L','UpperArm.L',(.50,1.03,.10),(.60,.72,.30),1); M.kemik('Hand.L','Forearm.L',(.60,.72,.30),(.63,.62,.44),1)
M.kemik('Yuzgec.L','Head',(.25,1.62,.04),(.52,1.80,-.18),1); M.kemik('Kuy1','Taban',(-.62,.18,-.60),(-.40,.20,-.92)); M.kemik('Kuy2','Kuy1',(-.40,.20,-.92),(.02,.36,-1.06)); M.kemik('Biyik.L','Head',(.10,1.60,.66),(.24,1.42,.80),1)
J=M.J
# --- gövde yolu: boyundan aşağı, geriye kıvrılıp yerde halka
P=[(0,1.60,.06),(0,1.40,-.02),(0,1.12,-.09),(0,.80,-.12),(.02,.50,-.12),(.16,.29,-.02),(.44,.235,.16),(.66,.215,-.12),(.52,.20,-.52),(.08,.19,-.70),(-.42,.175,-.58),(-.72,.16,-.16),(-.66,.145,.32),(-.26,.125,.60),(.20,.11,.62)]
P=[(0,1.60,.06),(0,1.40,-.02),(0,1.10,-.10),(0,.78,-.13),(.0,.48,-.14),(-.16,.27,-.18),(-.46,.225,-.02),(-.52,.21,.36),(-.16,.20,.62),(.34,.19,.56),(.68,.17,.18),(.66,.15,-.32),(.28,.13,-.72),(-.16,.13,-.92),(-.48,.20,-1.00),(-.74,.40,-1.00)]
R=[.250,.285,.300,.285,.262,.240,.222,.205,.188,.170,.150,.130,.108,.085,.062,.030]
g=tup(P,R,26,86,b0=(0,0,1),rb=[x*q for x,q in zip(R,[1.0,.96,.95,.95,.95]+[.93]*11)],kapak=False); V,F,A=g; Q,T,L=egri(P,86); i=np.clip((np.arange(len(V))//27),0,85); t=L[i]/L[-1]
def gw(V,t):
    y=V[:,1]; hd=ss(y,1.46,1.62)*(t<.2); ch=ss(y,.92,1.22)*(t<.3)*(1-hd); hp=ss(y,.36,.70)*(t<.4)*(1-hd-ch); k1,k2=ss(t,.80,.88),ss(t,.90,.97); tb=np.clip(1-hd-ch-hp,0,1); return [('Head',hd),('Chest',ch),('Hips',hp),('Taban',tb*(1-k1)),('Kuy1',tb*k1*(1-k2)),('Kuy2',tb*k2)]
M.ekle('govde',(V,F,A),'yutpaderi',gw(V,t),aci=180,yog=.95,boyL=L[-1])
# sırt yüzgeci: gövde sırtı boyunca dikenli zar
B,S_=cerceve(T,(0,0,1)); n=len(Q); s=np.arange(2,74); L2=[];Vt=[]
def yuk(k): u=(k-2)/72; return (.20*np.exp(-((u-.10)/.13)**2)+.105*np.exp(-((u-.42)/.30)**2)+.05*(1-u))*(1 if k<74 else 0)
X=np.zeros((4,len(s),3))
for j,k in enumerate(s):
    r=np.interp(k/85,np.linspace(0,1,len(R)),R)*.93; tep=yuk(k)*(1-.38*np.abs(np.mod(j/4,1)-.5)*2*1.0); 
    for m,q in enumerate((0,.4,.75,1.)): X[m,j]=Q[k]-B[k]*(r-.015+q*(tep+.015))+T[k]*(.10*q*tep/.2)
a=np.stack(np.broadcast_arrays((s/4.)[None],np.array([0,.4,.75,1.])[:,None]),-1); g=izgara(X,a); tt=np.tile(L[s]/L[-1],4); M.ekle('sirtyuzgec',g,'zar',gw(g[0],tt),aci=180,kes=False,yog=.9)
dk=[]; dt_=[]
for k in range(2,74,4): r=np.interp(k/85,np.linspace(0,1,len(R)),R)*.93; h=yuk(k)*1.16+.02; a0=Q[k]-B[k]*(r-.03); g=boynuz([a0,a0-B[k]*h*.55+T[k]*.02,a0-B[k]*h+T[k]*h*.55],[.020,.014,.001],5,4); dk.append(g); dt_+= [L[k]/L[-1]]*len(g[0])
g=birlestir(dk); M.ekle('diken',g,'yutpadiken',gw(g[0],np.array(dt_)),aci=70,kes=False)
# kuyruk yelpazesi
def yelpaze(o,ek,yn,r,a0,a1,n,egik=.0): # o merkez; ek yan eksen; yn ileri eksen
    o,ek,yn=v3(*o) if not isinstance(o,np.ndarray) else o,nrm(np.asarray(ek,float)),nrm(np.asarray(yn,float)); nn=np.cross(ek,yn); m=n*4; aa=np.linspace(a0,a1,m+1); X=np.zeros((5,m+1,3)); 
    for q,k in enumerate((.10,.35,.62,.84,1.)):
        rr=r*k*(1-.24*k**3*np.abs(np.mod(np.arange(m+1)/4,1)*2-1)**0*(1-np.abs(np.mod(np.arange(m+1)/4+.5,1)*2-1))) if k>.5 else np.full(m+1,r*k); X[q]=o+ek*(sin(aa)*rr)[:,None]+yn*(cos(aa)*rr)[:,None]+nn*(egik*k**2*r+.03*r*sin(np.arange(m+1)*pi/2)*k)[:,None]
    z=izgara(X,np.stack(np.broadcast_arrays((np.arange(m+1)/4)[None],np.array([.1,.35,.62,.84,1.])[:,None]),-1)); d=[]
    for i in range(n+1): a=a0+(a1-a0)*i/n; dd=ek*sin(a)+yn*cos(a); d.append(boynuz([o+dd*r*.03,o+dd*r*.55+nn*egik*.3*r,o+dd*r*1.05+nn*egik*r*1.1],[r*.034,r*.024,.001],5,5))
    return z,birlestir(d)
e=v3(*P[-1]); z,d=yelpaze(e-v3(-.06,.05,0),(0,1,.35),(-.75,.62,0),.36,-1.35,1.35,7); M.ekle('kuyrukzar',z,'zar','Kuy2',aci=180,kes=False); M.ekle('kuyrukdiken',d,'yutpadiken','Kuy2',aci=70,kes=False)
z,d=yelpaze((.235,1.63,.06),(0,1,.10),(.80,.10,-.62),.46,-1.05,1.30,7,.12); k=[('Yuzgec.L',ss(np.linalg.norm(q[0]-v3(.235,1.63,.06),axis=1),.06,.18)) for q in (z,d)]; M.ekle('yanzar',z,'zar',[('Head',1-k[0][1]),k[0]],ikiz=True,aci=180,kes=False); M.ekle('yandiken',d,'yutpadiken',[('Head',1-k[1][1]),k[1]],ikiz=True,aci=70,kes=False)
# --- baş: üst çene ve kafatası
dok=lambda p:(fbm(p,15)-.5)*.016
H=Heykel(.05); H.el((0,1.68,.14),(.265,.200,.26),'Head',k=.08).el((0,1.70,.40),(.232,.135,.25),'Head',(10,0,0),k=.08).el((0,1.655,.575),(.185,.085,.125),'Head',k=.06).ko((.17,1.80,.32),(.12,1.79,.50),.052,.030,'Head',k=.04,sim=1).ko((.205,1.82,.28),(.235,1.88,.08),.050,.016,'Head',k=.04,sim=1)
H.el((0,1.545,.44),(.196,.085,.30),'Head',op=-1,k=.03,boya=1).el((.215,1.755,.345),(.046,.046,.052),'Head',op=-1,sim=1,k=.02).el((.055,1.735,.655),(.018,.014,.03),'Head',op=-1,sim=1,k=.012)
H.yol([(.190,1.60,.20),(.212,1.590,.40),(.165,1.590,.60),(.0,1.595,.690)],[.026,.032,.030,.032],'Head',7,k=.02,sim=1)
M.heykel('bas',H,2900,'yutpabas',hh=.008,ek=dok,dt=.010,yog=1.25,t=.03)
# alt çene: kürek gibi, içi oyuk; gırtlak torbası
C=don(16); cj=J('Cene'); T_=lambda p:cj+C@v3(*p)
H=Heykel(.05); H._ek(0,T_((0,-.055,.28)),C,(.232,.100,.350),'Cene',.05,1,0,0); H._ek(0,T_((0,-.10,.05)),C,(.215,.13,.21),'Cene',.08,1,0,0); H._ek(0,T_((0,.045,.30)),C,(.185,.105,.315),'Cene',.03,-1,0,1)
H.yol([T_(q) for q in ((.200,.010,.04),(.215,.012,.26),(.165,.016,.50),(0,.024,.605))],[.026,.030,.030,.032],'Cene',7,k=.02); H.yol([T_(q) for q in ((-.200,.010,.04),(-.215,.012,.26),(-.165,.016,.50),(0,.024,.605))],[.026,.030,.030,.032],'Cene',7,k=.02); H._ek(1,T_((0,-.055,.10)),C@yoneR((0,.06,1)),(.30,.070,.030,1.1,.5),'Cene',.03,1,0,1)
M.heykel('cene',H,2000,'yutpabas',hh=.008,ek=dok,dt=.010,yog=1.1,t=.03)
# boğaz koru
M.ekle('bogaz',kure((0,1.545,.12),(.150,.095,.10),14,8),'isik','Head',dis='#b8300c',ic='#ffb84a',guc=.95,kes=False,yog=.7)
# iğne dişler
us=[];al=[]
for s in (1,-1):
    for i in range(9):
        u=i/8.; z=.16+.50*u; x=.200*np.sqrt(max(0,1-max(0,(z-.36)/.36)**2.2)); L_=(.085 if i%2 else .125)*(1-.15*u); p=v3(s*x*.98,1.592,z); us.append(boynuz([p,p+v3(s*.012,-L_*.55,.018),p+v3(-s*.004,-L_,.006)],[.0165,.0115,.0008],5,4))
        z=.10+.47*u; x=.205*np.sqrt(max(0,1-max(0,(z-.26)/.37)**2.2)); L_=(.120 if i%2 else .080)*(1-.1*u); q=(s*x*.97,.020,z); al.append(boynuz([T_(q),T_((q[0]+s*.014,.02+L_*.55,q[2]+.014)),T_((q[0]-s*.002,.02+L_,q[2]+.0))],[.0165,.0115,.0008],5,4))
M.ekle('disust',birlestir(us),'kemik','Head',kes=False,renk='#efe6cc',koyu='#8a7448'); M.ekle('disalt',birlestir(al),'kemik','Cene',kes=False,renk='#efe6cc',koyu='#8a7448')
# gözler: iki iri, iki küçük
M.ekle('goz',birlestir([kure((.212,1.757,.347),(.044,.042,.046),14,10,bak=(1,.25,.75))]),'balikgoz','Head',ikiz=True,kes=False,yog=1.8,g0=v3(.212,1.757,.347),gd=nrm(v3(1,.25,.75)),gr=.044)
M.ekle('goz2',kure((.232,1.80,.195),(.024,.024,.024),10,7,bak=(1,.4,.2)),'balikgoz','Head',ikiz=True,kes=False,yog=1.6,g0=v3(.232,1.80,.195),gd=nrm(v3(1,.4,.2)),gr=.024)
# bıyıklar
g=birlestir([boynuz([(.13,1.63,.62),(.22,1.56,.76),(.30,1.38,.80),(.34,1.20,.70),(.42,1.10,.72)],[.018,.015,.011,.007,.001],6,12)]); k=ss(np.linalg.norm(g[0]-v3(.13,1.63,.62),axis=1),.03,.16); M.ekle('biyik',g,'yutpadiken',[('Head',1-k),('Biyik.L',k)],ikiz=True,kes=False,aci=180)
g=birlestir([boynuz([T_((s*x,-.13,.34)),T_((s*x*1.6,-.24,.36)),T_((s*x*1.8,-.36,.28+.05*x))],[.013,.010,.001],5,7) for s in (1,-1) for x in (.05,.12)]); M.ekle('sakal',g,'yutpadiken','Cene',kes=False,aci=180)
# --- kollar ve perdeli pençe
H=Heykel(.04); H.el((.27,1.32,.04),(.125,.135,.125),'UpperArm.L',k=.06).ko((.29,1.28,.06),(.495,1.045,.10),.095,.066,'UpperArm.L').el((.41,1.17,.105),(.068,.095,.068),'UpperArm.L',(0,0,38),k=.03).ko((.50,1.03,.10),(.595,.735,.285),.076,.050,'Forearm.L',k=.03).el((.545,.92,.17),(.074,.11,.076),'Forearm.L',(-28,0,16),k=.03).el((.612,.685,.335),(.066,.042,.075),'Hand.L',(24,10,0),k=.025)
FT=[]; o=v3(.612,.690,.335)
for i,a in enumerate((-46,-15,15,44)): d=nrm(don(0,a+14)@v3(0,-.40,1)); p1=o+d*.115+v3(0,.012,0); p2=p1+nrm(d+v3(0,-.55,0))*.088; H.ko(o+d*.03,p1,.030,.022,'Hand.L',k=.018).ko(p1,p2,.021,.014,'Hand.L',k=.008); FT.append((p1,p2,nrm(p2-p1)))
H.ko(o+v3(-.05,0,-.02),o+v3(-.115,-.035,.045),.026,.016,'Hand.L',k=.016); FT.append((o,o+v3(-.115,-.035,.045),nrm(v3(-.4,-.5,.7))))
M.heykel('kol',H,2100,'yutpabas',hh=.007,ek=dok,ikiz=True,dt=.010,t=.026)
M.ekle('pence',birlestir([boynuz([p-q*.012,p+q*.05+v3(0,.006,.0),p+q*.10+v3(0,-.030,.0)],[.0165,.0125,.0008],6,5) for _,p,q in FT]),'kemik','Hand.L',ikiz=True,kes=False,renk='#3a332c',koyu='#0f0c0a')
L=[]
for i in range(3):
    a,b=FT[i],FT[i+1]; X=np.array([[o+(a[0]-o)*q+(( (b[0]-o)*q)-((a[0]-o)*q))*w-v3(0,0,0)+((a[1]-a[0])*(1-w)+(b[1]-b[0])*w)*max(0,(q-1))*1. for w in (0,.5,1)] for q in (.35,.8,1.15)]); X[2,1]=(X[2,0]+X[2,2])/2*.72+o*.28; L.append(izgara(X,np.stack(np.broadcast_arrays(np.array([0,.5,1.])[None],np.array([.3,.7,1.])[:,None]),-1)))
M.ekle('perde',birlestir(L),'zar','Hand.L',ikiz=True,aci=180,kes=False)
z,d=yelpaze((.555,.90,.12),(0,1,.3),(.55,.05,-.85),.27,-1.0,1.0,4,.05); M.ekle('kolzar',z,'zar','Forearm.L',ikiz=True,aci=180,kes=False); M.ekle('koldiken',d,'yutpadiken','Forearm.L',ikiz=True,aci=70,kes=False)
M.kaydet()
