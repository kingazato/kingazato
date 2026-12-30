"""Yelbeğen: Ay'ı yutan yedi başlı dev. Karnında yuttuğu Ay parlar; elinde Ay'ın yüzünden söktüğü çalı, sırtında kara kazanı.
Yanındaki altı baş küçükten büyüğe, ortadaki en irisi; her ağız açlıktan açık durur."""
from arac import *; from malzeme import fbm; from devbas import bas,sac,r_
M=Model('yutan')
M.kemik('Hips',None,(0,.96,0),(0,1.14,0)); M.kemik('Karin','Hips',(0,1.16,.06),(0,1.10,.52)); M.kemik('Chest','Hips',(0,1.16,-.03),(0,1.62,-.04)); M.kemik('Head','Chest',(0,1.74,.10),(0,1.98,.22))
M.kemik('UpperArm.L','Chest',(.44,1.60,-.04),(.64,1.24,-.02),1); M.kemik('Forearm.L','UpperArm.L',(.64,1.24,-.02),(.74,.86,.09),1); M.kemik('Hand.L','Forearm.L',(.74,.86,.09),(.77,.70,.14),1)
M.kemik('Thigh.L','Hips',(.225,.92,0),(.33,.53,.05),1); M.kemik('Shin.L','Thigh.L',(.33,.53,.05),(.345,.13,-.01),1); M.kemik('Foot.L','Shin.L',(.345,.13,-.01),(.375,.04,.20),1)
BO=[('1',(.19,1.72,-.02),(.36,2.00,.03),(.44,2.10,.15),.93,(6,26,-8)),('2',(.29,1.68,-.08),(.62,1.88,-.03),(.77,1.94,.09),.80,(4,46,-14)),('3',(.09,1.76,-.14),(.19,2.28,-.13),(.235,2.42,.0),.84,(2,12,-5))]
for k,a,b,c,_,_ in BO: M.kemik('Boy'+k+'.L','Chest',a,b,1); M.kemik('Bas'+k+'.L','Boy'+k+'.L',b,c,1)
J=M.J; SK=v3(-1,1,1); AY=v3(0,1.09,.205)
KOYU,TEN,ACIK='#1d1822','#4d4256','#8b7a86'
# --- gövde: öne taşan koca karın, çökük göğüs, kambur sırt
H=Heykel(.05)
H.el((0,1.00,-.02),(.310,.170,.225),'Hips',k=.07).el(AY,(.415,.350,.345),'Karin',k=.09).el((0,.905,.150),(.320,.150,.265),'Karin',k=.10).el((.33,1.02,.02),(.115,.150,.150),'Hips',k=.08,sim=1)
H.el((0,1.48,-.07),(.330,.250,.220),'Chest',k=.09).el((0,1.64,-.13),(.330,.150,.195),'Chest',k=.09).ko((.06,1.70,-.06),(.40,1.655,-.05),.135,.125,'Chest',k=.08,sim=1).el((.155,1.515,.125),(.135,.085,.075),'Chest',(18,16,-14),k=.05,sim=1)
H.el((.21,1.03,-.150),(.125,.130,.130),'Hips',k=.05,sim=1).el((0,1.050,.548),(.022,.026,.018),'Karin',op=-1,k=.020,boya=1)
for y,z in ((1.36,-.285),(1.47,-.300),(1.58,-.310),(1.68,-.285)): H.el((0,y,z),(.036,.040,.034),'Chest',k=.04)
# kollar: kalın, uzun; ön kol şişkin
H.el((.475,1.605,-.04),(.165,.155,.160),'UpperArm.L',k=.06,sim=1).ko((.475,1.55,-.04),(.640,1.25,-.02),.128,.092,'UpperArm.L',k=.05,sim=1).el((.585,1.41,.030),(.088,.125,.080),'UpperArm.L',(0,0,24),k=.05,sim=1)
H.ko((.640,1.25,-.02),(.735,.90,.075),.104,.066,'Forearm.L',k=.045,sim=1).el((.688,1.13,.025),(.100,.140,.096),'Forearm.L',(-14,0,14),k=.045,sim=1)
# bacaklar: kısa, kalın
H.ko((.225,.93,.00),(.330,.56,.045),.200,.150,'Thigh.L',k=.07,sim=1).el((.335,.535,.090),(.102,.098,.080),'Shin.L',k=.04,sim=1).ko((.333,.50,.045),(.345,.16,.0),.134,.100,'Shin.L',k=.045,sim=1).el((.352,.36,-.045),(.108,.140,.092),'Shin.L',k=.04,sim=1).ko((.345,.20,.0),(.345,.12,.02),.112,.118,'Foot.L',k=.05,sim=1)
H.ku((.362,.060,.075),(.104,.054,.155),'Foot.L',(0,9,0),r=.045,k=.05,sim=1)
for i,(x,z,r) in enumerate(((.292,.248,.052),(.372,.266,.044),(.442,.240,.038))): H.el((x,.042,z),(r*.95,r*.86,r*1.25),'Foot.L',(0,6+8*i,0),k=.018,sim=1)
et=lambda P:(fbm(P,7)-.5)*.026+(fbm(P,26)-.5)*.007*np.clip(1.6-3.2*np.linalg.norm((P-AY)*np.array([1,1,.9]),axis=1),.15,1)
M.heykel('beden',H,5400,'devderi',t=.030,hh=.0095,dt=.012,ek=et,ay=AY,yog=1.05)
M.ekle('tirnak',birlestir([boynuz([(x,.052,z),(x+dx,.050,z+.036),(x+dx*1.6,.022,z+.066)],[.022*k,.018*k,.0012],6,4) for x,z,dx,k in ((.294,.293,.002,1.35),(.380,.305,.010,1.15),(.454,.272,.018,1.))]),'devdis','Foot.L',ikiz=True,kes=False,yog=.8)
# --- eller: sağda çalının sapı, solda pençe
E_=v3(-.755,.785,.118); ke=nrm(v3(-.10,-.16,1.)); EL=v3(.755,.785,.118)
H=Heykel(.02); yumruk(H,E_,ke,(.75,-.25,0),r=.030,b='Hand.R',boy=1.75); H.ko(E_+v3(.02,.135,-.04),E_+v3(.0,.05,-.01),.074,.070,'Hand.R'); M.heykel('elR',H,720,'devderi',hh=.0085,yog=1.1,ay=AY)
H=Heykel(.025); H.ko((.738,.89,.085),(.757,.80,.118),.070,.060,'Hand.L',k=.03).el((.762,.775,.130),(.050,.072,.060),'Hand.L',(-18,-20,12),k=.03); PN=[]
for i,(dx,dz,L) in enumerate(((.030,-.050,.92),(.030,-.008,1.06),(.020,.036,1.0),(-.040,.050,.72))):
    b=v3(.768+dx,.725 if i<3 else .775,.135+dz); p1=b+v3(.022 if i<3 else -.030,-.075,.030)*L; p2=p1+v3(-.012,-.062,.036)*L; H.ko(b+v3(0,.045,0),p1,.034,.027,'Hand.L',k=.014).ko(p1,p2,.0265,.020,'Hand.L',k=.008); PN.append((p2,nrm(p2-p1),L))
M.heykel('elL',H,720,'devderi',hh=.0080,yog=1.1,ay=AY); M.ekle('pence',birlestir([boynuz([p-q*.012,p+q*.048*L,p+q*.092*L+v3(-.010,-.018,.020)],[.0175,.0135,.0010],6,4) for p,q,L in PN]),'devdis','Hand.L',kes=False)
# --- yedi baş
def koy(ad,H,o,R,s,ke,n,**k):
    d,g,T=bas(H,o,R,s,ke,k.pop('agz',.5)); ikiz=k.get('ikiz',False); M.heykel('bas'+ad,H,n,'devderi',hh=.0052*max(s,.9),t=.026,dt=.005,ek=lambda p:(fbm(p,20)-.5)*.010*s,bas=1,**k)
    M.ekle('dis'+ad,d,'devdis',ke,ikiz=ikiz,kes=False,yog=.9); M.ekle('goz'+ad,g,'devgoz',ke,ikiz=ikiz,kes=False,gz=[(T((x*.045,.027,.092)),R,s) for x in (-1,1)]); return T
H=Heykel(.02); R=don(6); H.ko((0,1.70,-.01),(0,1.885,.120),.150,.125,'Head',k=.06); T0=koy('0',H,v3(0,1.965,.165),R,1.50,'Head',2500,agz=.75,yog=1.35); M.ekle('sac0',sac(T0,R,1.5,28,.130),'devkil','Head',kes=False,aci=180,yog=.7,tel=3.)
for j,(k,a,b_,c,s,(rx,ry,rz)) in enumerate(BO):
    H=Heykel(.02); nb,hb='Boy'+k+'.L','Bas'+k+'.L'; a,b_,c=v3(*a),v3(*b_),v3(*c); m=(a+b_)/2+v3(.03,.02,-.05); R=don(rx,ry,rz); H.yol([a-v3(.02,.08,0),m,b_,c-R[:,2]*.03*s-R[:,1]*.03*s],[.120,.092,.080,.084],[nb,nb,nb,nb,nb,hb],8,k=.028)
    T=koy(k,H,c,R,s*1.08,hb,1350,ikiz=True,agz=(.7,.35,.55)[j],yog=1.); M.ekle('sac'+k,sac(T,R,s*1.08,(14,10,13)[j],.120),'devkil',hb,ikiz=True,kes=False,aci=180,yog=.55,tel=3.)
# --- post peştamal, halat kuşak, kemikler
def post(a0,a1,y0,boy,seed,ek=0.):
    q=np.random.RandomState(seed); fz=q.rand(3)*6
    def f(u,v):
        a=a0+(a1-a0)*u; ke_=boy*(1+.16*sin(u*7+fz[0])+.10*sin(u*17+fz[1])); y=y0-ke_*v; on=np.clip(cos(a),0,1); r=.330+.03*v+ek+.018*sin(u*13+fz[2])*v; return sin(a)*r*1.06,y-.090*on**2,(cos(a)*r*(.80+.26*on)+.030*on)
    return f
def postw(V): k=ss(V[:,1],.86,.62)*.75; x=V[:,0]; s=ss(x,-.05,.05); return [('Hips',1-k),('Thigh.L',k*s),('Thigh.R',k*(1-s))]
for i,(a0,a1,b,ek) in enumerate(((-1.05,1.10,.40,.016),(.75,2.75,.36,.004),(2.35,4.10,.44,.018),(-2.75,-.70,.34,.002))): g=kalin(levha(post(a0,a1,.955,b,40+i,ek),14,7),.012); M.ekle('post%d'%i,g,'devpost',postw(g[0]),aci=70,yog=.85,b0=b)
kus=lambda t:v3(sin(t)*.352,.955-.090*np.clip(cos(t),0,1)**2,cos(t)*(.272+.090*np.clip(cos(t),0,1))+.030*np.clip(cos(t),0,1)); hal=[kus(t) for t in np.linspace(0,TAU,41)]
def orgu(pts,r,n,tur,W,ad): # iki kollu halat
    Q,Tg,_=egri(np.asarray(pts),n); L=[]
    for f in (0,pi): u=np.linspace(0,1,len(Q))*tur*TAU+f; B=nrm(np.cross(Tg,v3(0,1,.01))); N_=np.cross(B,Tg); L.append(tup(Q+(B*cos(u)[:,None]+N_*sin(u)[:,None])*r*.55,[r*.72],5,None,b0=(0,1,0)))
    M.ekle(ad,birlestir(L),'halat',W,kes=False,aci=60,yog=.7)
orgu(hal,.030,84,17,'Hips','kusak')
def kemikp(p,d,b,r): d=nrm(np.asarray(d,float)); p=np.asarray(p,float); return birlestir([boynuz([p,p+d*b*.5,p+d*b],[r*.8,r*.55,r*.8],6,4)]+[kure(p+d*b*t+np.cross(d,v3(0,0,1))*s*r*.7,(r*1.05,)*3,6,4) for t in (0,1) for s in (-1,1)])
def kelle(p,R,s): # küçük kafatası: kuşak süsü
    H=Heykel(.01); T=lambda q:np.asarray(p)+R@(np.asarray(q,float)*s); H._ek(0,T((0,.02,0)),R,np.array([.062,.062,.070])*s,'Hips',.02*s,1,0,0); H._ek(0,T((0,-.035,.030)),R,np.array([.040,.034,.040])*s,'Hips',.02*s,1,0,0)
    for x in (-1,1): H._ek(0,T((x*.025,.004,.060)),R,np.array([.018,.017,.020])*s,'Hips',.006*s,-1,0,1)
    H._ek(0,T((0,-.022,.070)),R,np.array([.008,.012,.012])*s,'Hips',.004*s,-1,0,1); return H
for i,(t,s) in enumerate(((.95,1.05),(1.55,.9),(-1.00,1.1),(-1.62,.85),(2.4,.95))): p=kus(t)+v3(sin(t)*.045,-.075,cos(t)*.045); M.heykel('kelle%d'%i,kelle(p,yoneR(v3(sin(t),-.12,cos(t))),s),190,'kemik',hh=.006,yog=.9,dt=.004,koyu='#5a4430',renk='#d9c8a2')
M.ekle('kemikler',birlestir([kemikp(kus(t)+v3(sin(t)*.030,-.03,cos(t)*.030),(sin(t)*.10,-1,cos(t)*.10+.02),b,.014) for t,b in ((.62,.15),(1.27,.18),(-.68,.17),(-1.30,.14),(1.95,.16),(-2.05,.17))]),'kemik',[('Hips',1.)],kes=False,yog=.7,koyu='#5a4430',renk='#d9c8a2')
# omuzdan geçen halat askı: kazanı taşır
K0=v3(.02,1.46,-.52); ask=[(-.20,1.36,-.36),(-.33,1.60,-.26),(-.33,1.795,-.05),(-.22,1.70,.135),(.03,1.52,.200),(.27,1.41,.130),(.385,1.33,-.05),(.33,1.29,-.25),(.17,1.30,-.38)]; orgu(ask,.022,46,11,'Chest','aski')
# --- kara kazan: ağzı arkaya ve yukarı bakar, içi közlü
RK=yoneR(nrm(v3(.05,.42,-1.)),(0,1,0)); kz=[(.0001,-.235),(.090,-.228),(.170,-.190),(.222,-.120),(.243,-.040),(.238,.045),(.222,.100),(.228,.128),(.262,.142),(.268,.158),(.256,.166),(.214,.158),(.206,.100),(.210,.0),(.180,-.100),(.0001,-.165)]
M.ekle('kazan',tasi(torna(kz,30,1.,dal=lambda a,v,r:r*(1+.012*sin(a*5+1)+.008*sin(a*11))),RK@don(90),K0),'karakazan','Chest',aci=45,yog=.95,kc=K0,kr=RK)
L=[]
for a in np.arange(4)*TAU/4+.4: q=RK@don(90)@v3(sin(a)*.243,.03,cos(a)*.243); n=RK@don(90)@v3(sin(a),0,cos(a)); t=RK@don(90)@v3(cos(a),0,-sin(a)); u=np.linspace(0,pi,9); L.append(tup(K0+q+np.stack([t*cos(w)*.040+n*(sin(w)*.050-.004) for w in u]),[.0125],6,None,b0=RK[:,2]))
L.append(tasi(halka_percin((0,.075,0),(0,1,0),.236,14,.013),RK@don(90),K0)); M.ekle('kulp',birlestir(L),'karakazan','Chest',kes=False,aci=50,yog=.9,kc=K0,kr=RK)
# --- çalı: Ay'ın yüzünden sökülmüş; kök topu yukarıda gürz gibi, dalları kırık
ku_=nrm(v3(0,1,0)-ke*ke[1]); RS=np.stack([np.cross(ku_,ke),ku_,ke],1); W_=lambda p:E_+RS@np.asarray(p,float); H=Heykel(.03); G=lambda z:v3(.022*sin(z*6),.030*sin(z*4+1)-.022,z)
H.yol([W_(G(z)) for z in (-.42,-.20,.0,.25,.50,.74)],[.030,.034,.038,.046,.058,.084],'Hand.R',14,k=.02)
for x,y,z,r in ((0,0,.86,.135),(.070,.050,.93,.092),(-.075,.030,.95,.090),(.02,-.085,.93,.086),(-.02,.075,1.00,.076),(.05,-.02,1.03,.070)): H.el(W_((x,y,z)),(r,)*3,'Hand.R',k=.05)
UC=[]
for i in range(15): # kök kolları
    a=i*2.4; t=.25+.70*((i*7)%15)/15; d=nrm(v3(sin(a)*sin(pi*t),cos(a)*sin(pi*t),-cos(pi*t)*1.05)); p=v3(0,0,.92)+d*.095; b=.15+.13*r_.rand(); q=p+d*b*.5+v3(sin(a*1.7),cos(a*2.1),.2)*.030; s=q+d*b*.5+v3(sin(a*2.9+1),cos(a*1.3),-.35)*.055; H.yol([W_(p),W_(q),W_(s)],[.036,.022,.010],'Hand.R',5,k=.018); UC.append((s,nrm(s-q)))
for z,a in ((-.30,.6),(.12,2.5),(.34,4.3),(.55,1.2)): d=nrm(v3(sin(a),cos(a),.55)); p=G(z); H.yol([W_(p),W_(p+d*.075)],[.024,.016],'Hand.R',2,k=.015) # kırık dal dipleri
M.heykel('cali',H,1800,'calikok',t=.02,hh=.0088,ek=lambda p:(fbm(p*np.array([1,1,1]),30)-.5)*.016,yog=1.1,cz=(E_,RS)); L=[]
for s,d in UC:
    for j in range(2): e=nrm(d+r_.randn(3)*.55); L.append(boynuz([W_(s-d*.02),W_(s+e*.055),W_(s+e*.12+v3(0,0,-.02))],[.0085,.0055,.0006],4,3))
for z,a in ((-.40,.3),(-.42,2.2),(-.43,4.2),(-.38,5.4)): # kuyruktaki ince sürgünler
    d=nrm(v3(sin(a)*.8,cos(a)*.8,-1)); p=v3(0,0,z)+G(z)*v3(1,1,0); L.append(boynuz([W_(p),W_(p+d*.10),W_(p+d*.20+v3(.02,0,0))],[.013,.008,.0008],5,4))
M.ekle('kilcal',birlestir(L),'calikok','Hand.R',kes=False,aci=120,yog=.7,cz=(E_,RS))
M.kaydet()
