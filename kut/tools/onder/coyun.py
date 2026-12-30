"""Çoyun Kulak: kulağı dökme demirden, canı kuşlarda saklı alt dünya devi. Sol kulağı kazan ağzı gibi iri ve içi közlü (can kuşu oradan çıkar);
omzunda donmuş döküm yollukları, karnında kazan kapağı, kuşağında boş can kafesleri, elinde pik demirden balyoz."""
from arac import *; from malzeme import fbm; from devbas import bas,sac
M=Model('coyun'); r_=np.random.RandomState(61)
M.kemik('Hips',None,(0,.98,0),(0,1.16,0)); M.kemik('Chest','Hips',(0,1.16,-.02),(0,1.64,-.03)); M.kemik('Head','Chest',(0,1.76,.10),(0,2.00,.20))
M.kemik('Kulak.L','Head',(.155,1.985,.120),(.40,2.06,.16)); M.kemik('Kulak.R','Head',(-.155,1.985,.120),(-.30,2.04,.15))
M.kemik('UpperArm.L','Chest',(.46,1.60,-.03),(.66,1.24,-.01),1); M.kemik('Forearm.L','UpperArm.L',(.66,1.24,-.01),(.76,.86,.09),1); M.kemik('Hand.L','Forearm.L',(.76,.86,.09),(.79,.70,.14),1)
M.kemik('Thigh.L','Hips',(.210,.94,0),(.305,.54,.045),1); M.kemik('Shin.L','Thigh.L',(.305,.54,.045),(.320,.13,-.01),1); M.kemik('Foot.L','Shin.L',(.320,.13,-.01),(.350,.04,.20),1)
J=M.J; SK=v3(-1,1,1)
# --- gövde: fıçı göğüs, kalın bel, kambur sırt
H=Heykel(.05)
H.el((0,1.00,-.01),(.290,.170,.215),'Hips',k=.07).el((0,1.155,.050),(.330,.200,.250),'Hips',k=.09).el((0,1.40,-.03),(.385,.250,.255),'Chest',k=.10).el((0,1.60,-.12),(.370,.170,.210),'Chest',k=.09)
H.el((.175,1.475,.150),(.165,.115,.095),'Chest',(10,14,-12),k=.045,sim=1).ko((.05,1.72,-.04),(.44,1.655,-.04),.150,.140,'Chest',k=.08,sim=1).el((.27,1.30,.075),(.105,.150,.125),'Chest',(0,0,8),k=.06,sim=1)
for y,z in ((1.30,-.262),(1.42,-.292),(1.54,-.318),(1.66,-.305)): H.el((0,y,z),(.034,.038,.032),'Chest',k=.04)
H.el((.215,1.50,-.250),(.150,.170,.080),'Chest',(-14,0,10),k=.06,sim=1)
# kollar
H.el((.505,1.600,-.03),(.180,.170,.170),'UpperArm.L',k=.06,sim=1).ko((.50,1.55,-.03),(.660,1.25,-.01),.138,.098,'UpperArm.L',k=.05,sim=1).el((.605,1.40,.045),(.098,.135,.088),'UpperArm.L',(0,0,24),k=.045,sim=1).el((.590,1.39,-.075),(.090,.140,.080),'UpperArm.L',(0,0,24),k=.045,sim=1)
H.ko((.660,1.25,-.01),(.755,.90,.075),.112,.074,'Forearm.L',k=.045,sim=1).el((.705,1.13,.030),(.116,.150,.108),'Forearm.L',(-14,0,14),k=.045,sim=1)
# bacaklar
H.ko((.210,.95,.00),(.305,.57,.045),.195,.150,'Thigh.L',k=.07,sim=1).ko((.305,.56,.045),(.320,.20,.0),.140,.112,'Shin.L',k=.05,sim=1).el((.328,.37,-.045),(.108,.140,.092),'Shin.L',k=.04,sim=1)
et=lambda P:(fbm(P,7)-.5)*.020+(fbm(P,26)-.5)*.0065
BD=H
M.heykel('beden',H,4300,'coyunderi',t=.030,hh=.0095,dt=.012,ek=et,yog=1.05)
# --- eller
E_=v3(-.775,.785,.118); ke=nrm(v3(-.10,-.16,1.)); H=Heykel(.02); yumruk(H,E_,ke,(.75,-.25,0),r=.031,b='Hand.R',boy=1.82); H.ko(E_+v3(.02,.135,-.04),E_+v3(.0,.05,-.01),.080,.074,'Hand.R'); M.heykel('elR',H,720,'coyunderi',hh=.0085,yog=1.1)
EL=v3(.775,.775,.125); H=Heykel(.02); yumruk(H,EL,nrm(v3(.10,-.10,1.)),(-.8,-.2,0),r=.032,b='Hand.L',boy=1.80); H.ko(EL+v3(-.02,.135,-.04),EL+v3(0,.05,-.01),.080,.074,'Hand.L'); M.heykel('elL',H,720,'coyunderi',hh=.0085,yog=1.1)
# --- baş: alçak alın, öne çıkık çene
s=1.62; R=don(5); O=v3(0,1.985,.160); H=Heykel(.02); H.ko((0,1.70,-.02),(0,1.905,.105),.175,.150,'Head',k=.06); d,g,T=bas(H,O,R,s,'Head',.45,kulak=False)
H.el(T((0,.075,.060)),(.150,.030,.075),'Head',(14,0,0),k=.03); H.el(T((0,-.125,.095)),(.105,.055,.070),'Head',k=.035)
M.heykel('bas',H,2600,'coyunderi',hh=.0078,t=.026,dt=.005,ek=lambda p:(fbm(p,20)-.5)*.014,bas=1,yog=1.45); M.ekle('dis',d,'devdis','Head',kes=False,yog=.9); M.ekle('goz',g,'coyungoz','Head',kes=False,gz=[(T((x*.045,.027,.092)),R,s) for x in (-1,1)])
# demir alın kuşağı ve kısa tepe örgüsü
cb=[T((sin(a)*.112,.082+.010*cos(a),cos(a)*.122-.026)) for a in np.linspace(0,TAU,33)]; M.ekle('alinbant',tup(cb,[.017],6,None,b0=(0,1,0),rb=[.030]),'dokum','Head',aci=50,yog=1.2)
pp=np.array(cb)[1:-1:3]; M.ekle('alinpercin',percin(pp+nrm((pp-T((0,.08,-.026)))*v3(1,0,1))*.016,nrm((pp-T((0,.08,-.026)))*v3(1,.1,1)),.013),'dokum','Head',kes=False,parlak=1)
M.ekle('sac',sac(T,R,s,34,.105,ust=(0,.142,-.05),yay=.075),'devkil','Head',kes=False,aci=180,yog=.8,tel=3.)
L=[]
for i in range(30): # sakal: kalın tutamlar, ortası örgülü
    x=(r_.rand()-.5)*.150; z=.150-.9*abs(x)*.55; L.append(tutam(T((x,-.150-.012*r_.rand(),z-.02)),R@nrm(v3(x*2.2,-1.,.42-abs(x)*2.)),.105*s*(.75+.5*r_.rand())*(1-abs(x)*2.4),.016*s,.25,5,kal=.4))
M.ekle('sakal',birlestir(L),'devkil','Head',kes=False,aci=180,yog=.8,tel=3.)
def orgu(pts,r,n,tur,W,ad,mat='halat',**k):
    Q,Tg,_=egri(np.asarray(pts),n); L=[]
    for f in (0,pi): u=np.linspace(0,1,len(Q))*tur*TAU+f; B=nrm(np.cross(Tg,v3(0.02,1,.01))); N_=np.cross(B,Tg); L.append(tup(Q+(B*cos(u)[:,None]+N_*sin(u)[:,None])*r*.55,[r*.72],5,None,b0=(0,1,0)))
    M.ekle(ad,birlestir(L),mat,W,kes=False,aci=60,yog=.8,**k)
Q0=T((0,-.165,.118)); orgu([Q0,Q0+v3(0,-.10,.045),Q0+v3(0,-.21,.050),Q0+v3(0,-.30,.030)],.030,16,3.5,'Head','orgu','devkil',tel=2.)
L=[]
for t in (.10,.215): a=np.linspace(0,TAU,13); c=Q0+v3(0,-t,.047); L.append(tup(np.stack([c+v3(sin(q)*.034,0,cos(q)*.034) for q in a]),[.012],6,None,b0=(0,1,0)))
M.ekle('sakalhalka',birlestir(L),'dokum','Head',kes=False,yog=.9,parlak=1)
nh=[T((sin(a)*.020,-.030-cos(a)*.0+(-.022+.022*cos(a)),.150)) for a in np.linspace(0,TAU,15)]; M.ekle('hizma',tup(nh,[.0072],6,None,b0=(0,0,1)),'dokum','Head',kes=False,parlak=1,yog=.8)
# --- kulaklar: içe çökük, kazan ağzı gibi dönük kenarlı; içinde sarmal kıvrım, dibinde köz
def kulak(ad,ke_,o,yon,b,ey,cen,bk):
    """b: ağız yarıçapı, ey: dikey uzunluk katı; cen: kenardaki kırık"""
    RK=yoneR(nrm(np.asarray(yon,float)),(0,1,0)); W=lambda p:np.asarray(o,float)+RK@(np.asarray(p,float))
    kz=[(.0001,-.02),(.30,-.02),(.42,.05),(.60,.22),(.80,.40),(.95,.54),(1.05,.66),(1.13,.74),(1.13,.82),(1.02,.83),(.93,.74),(.83,.58),(.66,.42),(.46,.28),(.30,.20),(.0001,.17)]
    def dal(a,v,r): return r*(1+.020*sin(a*5+1.3)+.012*sin(a*13)+.10*np.exp(-(np.angle(np.exp(1j*(a-2.55)))/.42)**2)-cen*np.exp(-(np.angle(np.exp(1j*(a-.62)))/.16)**2)*ss(v,.30,.42)*ss(v,.78,.62))
    g=torna([(x*b,y*b) for x,y in kz],40,1.,dal=dal); V=g[0]@don(90).T; V=V*v3(1,ey,1); M.ekle('kulak'+ad,(W(V.T.T@np.eye(3)) if 0 else np.asarray(o)+V@RK.T,g[1],g[2]),'dokum',ke_,aci=50,yog=1.35,kor=.9,ko=np.asarray(o,float),kr=RK,kb=b)
    ic=lambda q:np.interp(q,[.2,.30,.46,.66,.83,.93],[.17,.20,.28,.42,.58,.74]); h=[(sin(a)*q*b,cos(a)*q*b*ey,(ic(q)-.012)*b) for a,q in zip(np.linspace(-2.6,2.25,26),np.linspace(.80,.68,26))]+[(.46*b,-.32*b*ey,.32*b),(.30*b,-.13*b*ey,.20*b)]
    M.ekle('kivrim'+ad,tup(np.array([W(p) for p in h]),np.r_[np.linspace(.05,.105,14),np.linspace(.105,.055,14)]*b,7,None,b0=RK[:,2]),'dokum',ke_,aci=70,yog=1.1)
    h=[(sin(a)*.47*b,cos(a)*.47*b*ey,(ic(.47)-.008)*b) for a in np.linspace(-1.9,1.5,14)]; M.ekle('kivrim2'+ad,tup(np.array([W(p) for p in h]),np.interp(np.linspace(0,1,14),[0,.3,.6,1],[.03,.085,.085,.03])*b,6,None,b0=RK[:,2]),'dokum',ke_,aci=70,yog=.9,kes=False)
    P=[W((sin(a)*1.10*b,cos(a)*1.10*b*ey,.86*b)) for a in np.arange(14)*TAU/14+.2]; M.ekle('kpercin'+ad,percin(np.array(P),np.tile(RK[:,2],(14,1)),.062*b),'dokum',ke_,kes=False,parlak=1)
    M.ekle('koz'+ad,tasi(torna([(.0001,.0),(.30*b,.0)],16),RK@don(90),W((0,0,.215*b))),'kulakkoz',ke_,kes=False,yog=.7,ko=W((0,0,.215*b)),kb=b*.30)
    L=[] # halkalar
    for i in range(bk): a=2.7+.42*i; c=W((sin(a)*1.10*b,cos(a)*1.10*b*ey,.76*b)); q=np.linspace(0,TAU,15); r=.036-.004*i; L.append(tup(np.stack([c+v3(0,-r*.85,0)+v3(0,cos(w)*r,sin(w)*r) for w in q]),[.0075],6,None,b0=(1,0,0)))
    if L: M.ekle('khalka'+ad,birlestir(L),'dokum',ke_,kes=False,yog=.8,parlak=1)
kulak('L','Kulak.L',(.222,1.995,.075),(1.,.22,.58),.250,1.22,.20,3); kulak('R','Kulak.R',(-.200,1.985,.085),(-1.,.18,.40),.118,1.30,.42,1)
# --- omuz: yarım kazan kabuğu, yolluklar (donmuş döküm ağızları)
KO=v3(.500,1.650,-.035); RO=yoneR(nrm(v3(.62,.86,-.02)),(0,0,1)); kb=[(.262,-.110),(.268,-.090),(.246,-.080),(.240,-.030),(.222,.045),(.180,.110),(.110,.152),(.0001,.168)]
M.ekle('omuz',tasi(torna(kb,28,1.05,dal=lambda a,v,r:r*(1+.018*sin(a*3+1)+.010*sin(a*9))),RO@don(90),KO),'dokum',[('Chest',.35),('UpperArm.L',.65)],aci=45,yog=1.1,kor=.7)
L=[]; 
for i,(x,z,b,r,ex,ez) in enumerate(((-.02,-.085,.190,.044,-.10,-.12),(.015,.045,.250,.050,.02,.05),(.120,-.010,.150,.040,.16,.02))):
    p=KO+RO@v3(x,z,.120-.6*(x*x+z*z)); u=nrm(v3(.18+ex,1.,ez)); L.append(silindir(p-u*.05,p+u*b,[(r*1.5,0),(r*1.25,.18),(r,.32),(r*.96,.86),(r*1.12,.93),(r*1.10,1.),(r*.66,1.),(r*.60,.90),(.0001,.88)],14))
M.ekle('yolluk',birlestir(L),'dokum',[('Chest',.35),('UpperArm.L',.65)],aci=45,yog=1.1,kor=.9,agiz=1)
L=[]
for a in (0.5,2.2,4.0,5.5): p=KO+RO@v3(sin(a)*.250,cos(a)*.250,-.085); n=RO@v3(sin(a),cos(a),0); t=RO@v3(cos(a),-sin(a),0); u=np.linspace(0,pi,9); L.append(tup(p+np.stack([t*cos(w)*.046+n*(sin(w)*.058-.004) for w in u]),[.0135],6,None,b0=RO[:,2]))
M.ekle('omuzkulp',birlestir(L),'dokum',[('Chest',.35),('UpperArm.L',.65)],kes=False,aci=50,yog=.8)
# akıp donmuş demir: omuzdan kola ve göğse
H=Heykel(.02)
for pts,r,b in (([(.60,1.60,.095),(.640,1.46,.105),(.665,1.34,.090)],[.050,.040,.018],'UpperArm.L'),([(.42,1.62,.130),(.385,1.52,.195),(.375,1.42,.200)],[.050,.042,.016],'Chest'),([(.66,1.56,-.02),(.735,1.42,-.02),(.755,1.31,-.005)],[.050,.038,.016],'UpperArm.L'),([(.50,1.58,-.190),(.52,1.45,-.180),(.555,1.34,-.150)],[.050,.040,.018],'UpperArm.L')): H.yol(pts,r,b,6,k=.03)
M.heykel('akma',H,620,'dokum',hh=.008,yog=1.,kor=.8)
# --- karında kazan kapağı, koçboynuzu bezekli; çapraz zincirle asılı
KP=v3(0,1.165,.268); RP=yoneR(nrm(v3(0,.10,1.)),(0,1,0)); M.ekle('kapak',tasi(torna([(.236,-.030),(.246,-.012),(.240,.006),(.214,.012),(.205,.004),(.150,.026),(.088,.042),(.078,.036),(.060,.042),(.050,.066),(.026,.080),(.0001,.084)],36,1.,dal=lambda a,v,r:r*(1+.008*sin(a*7))),RP@don(90),KP),'dokum',[('Hips',.7),('Chest',.3)],aci=40,yog=1.35)
L=[]
for i in range(4):
    for sg in (1,-1): a0=i*TAU/4+TAU/8; q=[]; 
    for sg in (1,-1):
        q=[]
        for t in np.linspace(0,1,16): w=t*1.55*pi; rr=.040*(1-.62*t); x,y=sg*(.034+rr*cos(w)-.0),.128+rr*sin(w)+.012; ca,sa=cos(a0),sin(a0); X,Y=x*ca+y*sa,-x*sa+y*ca; h=.040-.10*(np.hypot(X,Y)-.09)*.9; q.append(KP+RP@v3(X,Y,h))
        L.append(tup(np.array(q),np.linspace(.0105,.006,16),5,None,b0=RP[:,2]))
M.ekle('kocboynuz',birlestir(L),'dokum',[('Hips',.7),('Chest',.3)],kes=False,aci=60,yog=.9,parlak=1)
pp=np.array([KP+RP@v3(sin(a)*.226,cos(a)*.226,.008) for a in np.arange(16)*TAU/16]); M.ekle('kapakp',percin(pp,np.tile(RP[:,2],(16,1)),.014),'dokum',[('Hips',.7),('Chest',.3)],kes=False,parlak=1)
def sar(pts,n,pay=.024): # zincir yolu: gövdenin üstüne oturur
    Q,_,_=egri(np.asarray(pts,float),n)
    for _ in range(6): d_=BD.d(Q); Q=Q+BD.egim(Q)*(pay-d_)[:,None]*.9
    for _ in range(3): Q[1:-1]=.25*Q[:-2]+.5*Q[1:-1]+.25*Q[2:]; d_=BD.d(Q); Q=Q+BD.egim(Q)*np.clip(pay-d_,0,1)[:,None]
    return Q
for ad,sg in (('z1',1),('z2',-1)):
    pts=[v3(*p)*v3(sg,1,1) for p in ((.165,1.33,.27),(.255,1.50,.26),(.265,1.68,.12),(.235,1.83,-.04),(.150,1.74,-.26),(-.02,1.52,-.33),(-.20,1.30,-.28),(-.33,1.14,-.06),(-.30,1.10,.16),(-.205,1.11,.27))]; M.ekle(ad,zincir(sar(pts,60,.024+.010*(sg<0)),.036,46,.36),'dokum','Chest',kes=False,aci=60,yog=.6,parlak=1)
# --- kuşak, post peştamal
def post(a0,a1,y0,boy,seed,ek=0.):
    q=np.random.RandomState(seed); fz=q.rand(3)*6
    def f(u,v): a=a0+(a1-a0)*u; k=boy*(1+.14*sin(u*7+fz[0])+.09*sin(u*17+fz[1])); y=y0-k*v; r=.318+.05*v+ek+.018*sin(u*13+fz[2])*v; return sin(a)*r*1.03,y,cos(a)*r*.84
    return f
def postw(V): k=ss(V[:,1],.86,.62)*.75; x=V[:,0]; q=ss(x,-.05,.05); return [('Hips',1-k),('Thigh.L',k*q),('Thigh.R',k*(1-q))]
for i,(a0,a1,b,ek) in enumerate(((-.95,1.02,.44,.016),(.70,2.70,.36,.004),(2.30,4.05,.46,.018),(-2.75,-.66,.36,.002))): g=kalin(levha(post(a0,a1,.985,b,70+i,ek),14,7),.012); M.ekle('post%d'%i,g,'devpost',postw(g[0]),aci=70,yog=.85,b0=b)
kus=lambda t:v3(sin(t)*.338,.985,cos(t)*.285); M.ekle('kemer',tup(np.array([kus(t) for t in np.linspace(0,TAU,41)]),[.024],6,None,b0=(0,1,0),rb=[.050]),'deri','Hips',aci=60,yog=1.,koyu='#0d0806',renk='#2c1a10',acik='#6a4a30'); P=np.array([kus(t)*v3(1.07,1,1.08) for t in np.arange(18)*TAU/18]); M.ekle('kemerp',percin(P,nrm(P*v3(1,0,1)),.018),'dokum','Hips',kes=False,parlak=1)
# boş can kafesleri: kapısı açık
def kafes(p,b,ey,seed):
    L=[]; q=np.linspace(0,TAU,19)
    for y,r in ((0,.052),(-.115,.056),(-.060,.060)): L.append(tup(np.stack([p+v3(sin(a)*r,y,cos(a)*r)*b for a in q]),[.0068*b if y else .009*b],5,None,b0=(0,1,0)))
    for i in range(8):
        if i in (seed%8,): continue
        a=i*TAU/8; L.append(tup(np.stack([p+v3(sin(a)*r,y,cos(a)*r)*b for y,r in ((.062,.006),(.045,.030),(.0,.052),(-.060,.060),(-.115,.056))]),[.0052*b],4,None))
    L.append(tasi(torna([(.0001,-.120),(.056,-.118),(.057,-.110),(.0001,-.108)],14),None,p,b)); L.append(tup(np.stack([p+v3(0,.078+.018*cos(a),.018*sin(a))*b for a in q]),[.005*b],5,None,b0=(1,0,0))); return birlestir(L)
for i,(t,b) in enumerate(((1.02,1.30),(1.62,1.05),(-1.10,1.22))):
    q=kus(t); p=q+v3(sin(t)*.080,-.215,cos(t)*.080); M.ekle('kafes%d'%i,kafes(p,b,1,i*3+1),'dokum',[('Hips',.45),('Thigh.L' if t>0 else 'Thigh.R',.55)],kes=False,aci=50,yog=.7,parlak=1); M.ekle('kzin%d'%i,zincir(np.array([q+v3(sin(t)*.030,-.01,cos(t)*.030),q+v3(sin(t)*.065,-.060,cos(t)*.065),p+v3(0,.095*b,0)]),.017,6,.34),'dokum',[('Hips',.75),('Thigh.L' if t>0 else 'Thigh.R',.25)],kes=False,yog=.5,parlak=1)
# --- demir çarık: ayağı saran döküm kabuk, üstünde iki çember; baldır halat ve deriyle sarılı
cz=[(.150,.0),(.160,.03),(.146,.09),(.140,.16),(.146,.215),(.166,.255),(.180,.262),(.178,.280),(.154,.276),(.144,.24)]
M.ekle('cizme',tasi(torna(cz,24,1.05,dal=lambda a,v,r:r*(1+.022*sin(a*4+.6)+.014*sin(a*9))-.030*np.exp(-(np.angle(np.exp(1j*(a-1.9)))/.22)**2)*ss(v,.55,.75)),None,(.322,.035,-.005)),'dokum','Shin.L',ikiz=True,aci=45,yog=1.); H=Heykel(.02); H.ku((.340,.060,.105),(.122,.060,.175),'Foot.L',(0,9,0),r=.046,k=.05).el((.356,.074,.245),(.118,.070,.080),'Foot.L',(0,9,0),k=.03).ku((.350,.108,.165),(.128,.020,.030),'Foot.L',(0,9,0),r=.012,k=.012).ku((.335,.128,.075),(.126,.020,.028),'Foot.L',(0,9,0),r=.012,k=.012); M.heykel('ayak',H,620,'dokum',hh=.009,yog=1.,ikiz=True)
P=np.array([v3(.322+sin(a)*.166,.306,-.005+cos(a)*.174) for a in np.arange(12)*TAU/12]); M.ekle('cizmep',percin(P,nrm((P-v3(.322,.306,-.005))),.0145),'dokum','Shin.L',ikiz=True,kes=False,parlak=1)
a=np.linspace(0,TAU*3.6,58); q=np.linspace(0,1,58); A,B=v3(.318,.455,.012),v3(.321,.335,.0); RB=yoneR(B-A,(0,0,1)); rr=np.interp(q,[0,1],[.156,.146]); M.ekle('baldir',tup(A+(B-A)*q[:,None]+np.stack([sin(a)*rr,cos(a)*rr*1.05,0*a],1)@RB.T,[.0165],6,None),'halat','Shin.L',koyu='#1d140c',renk='#6b5034',ikiz=True,kes=False,aci=60,yog=.7)
# sağ kolda döküm bilezik, solda halat
A,B=v3(-.690,1.17,.012),v3(-.752,.925,.070); M.ekle('kolluk',silindir(A,B,[(.112,0),(.140,.0),(.146,.06),(.132,.12),(.118,.5),(.110,.88),(.122,.93),(.120,1.),(.096,1.)],24,ust=(0,0,1)),'dokum','Forearm.R',aci=45,yog=1.1,kor=.5); ax=nrm(B-A)
for i,t in enumerate((.06,.95)): M.ekle('kollukp%d'%i,halka_percin(A+(B-A)*t,ax,(.146,.123)[i],12,.0125),'dokum','Forearm.R',kes=False,parlak=1)
a=np.linspace(0,TAU*4.6,70); q=np.linspace(0,1,70); A,B=v3(.700,1.13,.018),v3(.752,.945,.066); RB=yoneR(B-A,(0,0,1)); rr=np.interp(q,[0,1],[.122,.094]); M.ekle('halatkol',tup(A+(B-A)*q[:,None]+np.stack([sin(a)*rr,cos(a)*rr,0*a],1)@RB.T,[.016],6,None),'halat','Forearm.L',koyu='#1d140c',renk='#6b5034',kes=False,aci=60,yog=.7)
# --- balyoz: pik demir kütüğü, yolluğu üstünde
ku_=nrm(v3(0,1,0)-ke*ke[1]); RS=np.stack([np.cross(ku_,ke),ku_,ke],1); W_=lambda p:E_+RS@np.asarray(p,float)
M.ekle('sap',tup(np.array([W_((.010*sin(z*5),.008*cos(z*4),z)) for z in np.linspace(-.44,1.02,18)]),np.interp(np.linspace(0,1,18),[0,.06,.1,1],[.040,.040,.031,.040]),9,None),'ahsap','Hand.R',aci=60,yog=1.); M.ekle('sapbant',birlestir([silindir(W_((0,0,z)),W_((0,0,z+w)),[(.036,0),(.050,.0),(.053,.5),(.050,1.),(.036,1.)],14) for z,w in ((-.45,.05),(.62,.045),(.70,.045))]),'dokum','Hand.R',kes=False,yog=.8)
def kut(a,v,r): return r
gv=[(.105,-.245),(.128,-.225),(.134,-.12),(.122,-.09),(.124,.09),(.136,.12),(.130,.215),(.104,.240)]
def kose(a,v,r): c=cos(4*a); return r*(1+.085*np.clip(-c,-1,1)*-1.+.012*sin(a*3+v*9))
bk=torna([(.0001,-.245)]+gv+[(.0001,.240)],32,1.,dal=kose); RB2=RS@np.stack([v3(1,0,0),v3(0,0,1),v3(0,-1,0)],1) # gövde ekseni sapa dik
M.ekle('kutuk',tasi(bk,RS,W_((0,.0,.90)),v3(1.15,1.12,1.05)),'dokum','Hand.R',aci=40,yog=1.25,kor=1.)
for i,y in enumerate((-.105,.105)):
    q=np.linspace(0,TAU,33); M.ekle('kbant%d'%i,tup(np.array([W_((sin(a)*.150*(1+.085*cos(4*a)),y*1.12,.90+cos(a)*.137*(1+.085*cos(4*a)))) for a in q]),[.013],6,None,b0=RS[:,1],rb=[.030]),'dokum','Hand.R',aci=50,yog=.9,parlak=.6)
M.ekle('kyolluk',birlestir([silindir(W_((x,.02,1.00)),W_((x*1.4,.05,1.17-.05*abs(x)*10)),[(.052,0),(.040,.3),(.037,.85),(.045,.92),(.043,1.),(.024,1.),(.0001,.93)],12) for x in (-.035,.045)]),'dokum','Hand.R',kes=False,yog=.9,kor=.9)
M.kaydet()
