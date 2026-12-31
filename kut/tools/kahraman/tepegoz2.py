"""Tepegöz, yeni görünüş denemesi: tek gözlü dağ devi. Baştan yontuldu: kambur koca gövde, çukurda yanan tek göz, biri kırık iki boynuz, halkalı örgü sakal; lacivert deri ve tunç zırh parçaları, koç postu,
kurbanlarının kafatasları, parmağında peri yüzüğü; elinde kazık gibi söktüğü balbal taşı. Renkler eski modelinki (kızıl kahve ten, lacivert deri, tunç, kemik)."""
from dev import *
M=Model('tepegoz2'); rs=np.random.RandomState(14)
M.kemik('Hips',None,(0,1.0,0),(0,1.2,0)); M.kemik('Chest','Hips',(0,1.2,-.02),(0,1.72,-.05)); M.kemik('Head','Chest',(0,1.80,.14),(0,2.05,.26)); M.kemik('Ortu1','Chest',(0,1.60,-.36),(0,1.08,-.44)); M.kemik('Ortu2','Ortu1',(0,1.08,-.44),(0,.42,-.52))
M.kemik('UpperArm.L','Chest',(.50,1.68,-.04),(.70,1.28,-.02),1); M.kemik('Forearm.L','UpperArm.L',(.70,1.28,-.02),(.80,.86,.10),1); M.kemik('Hand.L','Forearm.L',(.80,.86,.10),(.83,.68,.16),1)
M.kemik('Thigh.L','Hips',(.22,.96,0),(.315,.55,.05),1); M.kemik('Shin.L','Thigh.L',(.315,.55,.05),(.33,.13,-.01),1); M.kemik('Foot.L','Shin.L',(.33,.13,-.01),(.36,.04,.21),1)
D=Dev(M,{},14); J=M.J; SK=v3(-1,1,1); TEN='tepederi'; LAC=dict(renk='#1d3552',renk2='#08111d'); DE=dict(koyu='#121216',orta='#33333a',acik='#8d8f99'); DEM=dict(taban='boya',renk='#263f5c',kt='bronz')
# --- gövde: geniş kürek, kambur sırt, kaslı karın
H=Heykel(.05)
H.el((0,1.02,-.01),(.300,.180,.220),'Hips',k=.07).el((0,1.190,.045),(.325,.210,.240),'Hips',k=.08).el((0,1.46,-.04),(.420,.270,.270),'Chest',k=.10).el((0,1.70,-.15),(.420,.180,.230),'Chest',k=.09).el((0,1.80,-.17),(.250,.120,.170),'Chest',k=.08)
H.el((.195,1.545,.165),(.185,.120,.095),'Chest',(10,16,-10),k=.035,sim=1).ko((.05,1.80,-.02),(.48,1.74,-.05),.165,.155,'Chest',k=.08,sim=1).el((.31,1.38,.065),(.110,.170,.135),'Chest',(0,0,8),k=.05,sim=1)
for y,w in ((1.345,.085),(1.235,.082),(1.125,.074)): H.el((.080,y,.262+.035*(1.35-y)),(w,.052,.050),'Hips' if y<1.3 else 'Chest',(0,12,0),k=.026,sim=1)
for y,z in ((1.34,-.292),(1.46,-.330),(1.58,-.366),(1.70,-.372),(1.82,-.330)): H.el((0,y,z),(.036,.042,.036),'Chest',k=.038)
H.el((.235,1.56,-.270),(.170,.200,.085),'Chest',(-12,0,10),k=.055,sim=1)
H.el((.555,1.685,-.04),(.190,.178,.180),'UpperArm.L',k=.055,sim=1).ko((.54,1.62,-.04),(.700,1.29,-.02),.146,.102,'UpperArm.L',k=.05,sim=1).el((.645,1.46,.050),(.102,.150,.092),'UpperArm.L',(0,0,24),k=.04,sim=1).el((.632,1.45,-.085),(.096,.155,.084),'UpperArm.L',(0,0,24),k=.04,sim=1)
H.ko((.700,1.29,-.02),(.795,.91,.082),.116,.076,'Forearm.L',k=.045,sim=1).el((.745,1.16,.025),(.124,.165,.112),'Forearm.L',(-14,0,14),k=.045,sim=1)
H.ko((.225,.97,.00),(.315,.58,.05),.205,.152,'Thigh.L',k=.07,sim=1).el((.300,.80,.085),(.120,.180,.095),'Thigh.L',(-5,0,10),k=.05,sim=1).el((.322,.555,.095),(.092,.088,.070),'Shin.L',k=.035,sim=1).ko((.318,.54,.05),(.330,.18,.0),.142,.108,'Shin.L',k=.045,sim=1).el((.338,.38,-.050),(.112,.150,.095),'Shin.L',k=.04,sim=1)
H.ko((.330,.20,.0),(.332,.11,.02),.110,.118,'Foot.L',k=.05,sim=1).ku((.350,.060,.085),(.108,.054,.165),'Foot.L',(0,9,0),r=.045,k=.05,sim=1)
for i,(x,z,r) in enumerate(((.280,.268,.054),(.362,.286,.046),(.434,.258,.040))): H.el((x,.042,z),(r*.95,r*.86,r*1.25),'Foot.L',(0,6+8*i,0),k=.018,sim=1)
et=lambda P:(fbm(P,7)-.5)*.022+(fbm(P,26)-.5)*.0065
from malzeme import fbm
M.heykel('beden',H,5600,TEN,t=.030,hh=.0098,dt=.012,ek=et,yog=1.0)
M.ekle('tirnak',birlestir([boynuz([(x,.052,z),(x+dx,.050,z+.036),(x+dx*1.6,.022,z+.066)],[.024*k,.019*k,.0012],7,4) for x,z,dx,k in ((.282,.314,.002,1.35),(.370,.326,.010,1.15),(.446,.291,.018,1.))]),'devdis','Foot.L',ikiz=True,kes=False,yog=.8)
# --- eller
E_=v3(-.812,.780,.135); ke=nrm(v3(-.10,-.16,1.)); H=Heykel(.02); yumruk(H,E_,ke,(.75,-.25,0),r=.033,b='Hand.R',boy=1.95); H.ko(E_+v3(.02,.145,-.05),E_+v3(.0,.05,-.01),.082,.078,'Hand.R'); M.heykel('elR',H,900,TEN,hh=.0085,yog=1.1,ek=lambda p:(fbm(p,30)-.5)*.006)
H=Heykel(.025); H.ko((.795,.90,.092),(.812,.80,.132),.078,.068,'Hand.L',k=.03).el((.818,.770,.146),(.056,.082,.068),'Hand.L',(-18,-20,12),k=.03); PN=[]
for i,(dx,dz,L) in enumerate(((.034,-.056,.92),(.036,-.010,1.06),(.026,.036,1.0),(.004,.074,.84),(-.044,.056,.74))):
    b=v3(.822+dx,.712 if i<4 else .775,.148+dz); p1=b+v3(.020 if i<4 else -.034,-.082,.034)*L; p2=p1+v3(-.016,-.066,.040)*L; H.ko(b+v3(0,.05,0),p1,.036,.029,'Hand.L',k=.014).ko(p1,p2,.0285,.0215,'Hand.L',k=.008); PN.append((p2,nrm(p2-p1),L,b,p1))
M.heykel('elL',H,1000,TEN,hh=.0080,yog=1.1,ek=lambda p:(fbm(p,30)-.5)*.006); M.ekle('pence',birlestir([boynuz([p-q*.012,p+q*.036*L,p+q*.066*L+v3(-.008,-.014,.016)],[.0195,.0150,.0012],7,4) for p,q,L,_,_ in PN]),'devdis','Hand.L',kes=False)
b,p1=PN[1][3],PN[1][4]; q=b*.42+p1*.58; RB=yoneR(nrm(p1-b),(0,0,1)); M.ekle('yuzuk',tasi(torna([(.034,-.011),(.041,-.012),(.044,.0),(.041,.012),(.034,.011)],20),RB@don(90),q),'altin','Hand.L',kes=False,yog=2.); M.ekle('yuzuktas',kure(q+RB@v3(0,1,0)*.0+nrm(v3(1,.1,.5))*.044,(.013,.013,.013),10,7),'kor','Hand.L',kes=False,aci=180,renkler=('#1c8fb8','#c8f6ff'),guc=1.5)
# --- baş: tek göz çukuru, tek kalın kaş, geniş burun
s=1.72; R=don(7); O=v3(0,2.045,.225); H=Heykel(.02); T=lambda p:O+R@(np.asarray(p,float)*s); H.ko((0,1.80,-.02),(0,1.97,.13),.190,.160,'Head',k=.06)
E=lambda c,r,d=(0,0,0),**k:H._ek(0,T(c),R@don(*d),np.asarray(r)*s,'Head',k.get('k',.022)*s,k.get('op',1),0,k.get('b',0))
C=lambda a,b,r1,r2,sx=1.,sy=1.,k=.02,b_=0,op=1:H._ek(1,T(a),R@yoneR(np.subtract(b,a)),(np.linalg.norm(np.subtract(b,a))*s,r1*s,r2*s,sx,sy),'Head',k*s,op,0,b_)
a=.55; E((0,.062,-.034),(.102,.100,.118),k=.03); E((0,-.012,.034),(.092,.084,.090),k=.035)
for x in (-1,1):
    C((0,.090,.104),(x*.074,.062,.074),.027,.025,k=.016); C((x*.074,.062,.074),(x*.098,.034,.010),.024,.018,k=.02); E((x*.064,-.012,.076),(.034,.028,.034),k=.02); E((x*.084,-.078,.018),(.036,.048,.052),k=.03); E((x*.027,-.038,.128),(.0215,.0180,.024),k=.012); E((x*.024,-.045,.150),(.0095,.0080,.013),op=-1,k=.006,b=2); C((x*.036,-.044,.122),(x*.076,-.080,.080),.012,.010,k=.014)
    C((x*.094,.016,-.020),(x*.176,.052,-.070),.028,.007,.55,1.3,k=.016); E((x*.128,.034,-.034),(.024,.024,.010),(0,-x*50,x*20),op=-1,k=.010)
C((-.046,.004,.106),(.046,.004,.106),.0135,.0135,k=.014); E((0,.0,.122),(.020,.026,.024),k=.018); E((0,.042,.128),(.046,.034,.046),op=-1,k=.012,b=2); C((0,-.056,.090),(0,-.062,.118),.056,.048,1.20,.42,k=.02)
C((0,-.097-.03*a,-.005),(0,-.130-.05*a,.100),.080,.056,1.18,.60,k=.026); E((0,-.134-.05*a,.128),(.064,.026,.026),k=.02); E((0,-.162-.05*a,.100),(.044,.026,.036),k=.02); E((0,-.092-.02*a,.106),(.064,.022+.014*a,.062),op=-1,k=.012,b=1); E((0,-.096-.02*a,.050),(.052,.020+.010*a,.060),op=-1,k=.012,b=1)
C((-.030,.128,.072),(.030,.128,.072),.012,.012,k=.03)
M.heykel('bas',H,3300,TEN,hh=.0072,t=.026,dt=.005,ek=lambda p:(fbm(p,20)-.5)*.013,bas=1,yog=1.6)
L=[]; al=-.120-.04*a
for x in (-1,1):
    L.append(boynuz([T((x*.050,al,.128)),T((x*.060,al+.044,.148)),T((x*.058,al+.092,.144)),T((x*.048,al+.128,.128))],np.array([.0150,.0135,.0085,.0006])*s,8,8)); L+=[tutam(T((x*q,al+.004,.146-.004*i)),R@v3(x*.06,1,.12),h*s,.0088*s,0,2,kal=.9) for i,(q,h) in enumerate(((.010,.024),(.029,.028)))]; L+=[tutam(T((x*q,-.066,.140-.010*i)),R@v3(x*.05,-1,.10),h*s,.0088*s,0,2,kal=.9) for i,(q,h) in enumerate(((.012,.026),(.031,.034),(.049,.024)))]
M.ekle('dis',birlestir(L),'devdis','Head',kes=False,yog=.9); go=T((0,.040,.092)); M.ekle('goz',kure(go,np.array([.0380,.0310,.0340])*s,20,14),'cukurgoz','Head',kes=False,aci=180,yog=2.,gz=[(go,R,s*2.25)],ic='#ffb43a',dis='#c8320a',ak='#3a1c12',guc=1.25)
c=go-R[:,2]*.002*s; g=kure((0,0,0),np.array([.0420,.0350,.0375])*s,24,18); L=[]
for y0,y in ((.36,1),(-.55,-1)): q=g[0][g[1]].mean(1)/(.0375*s); t=(q[:,1]*y>abs(y0)-.10*np.abs(q[:,0])*(y>0))&(q[:,2]>-.2); L.append((tasi((g[0],g[1][t]),R,c)[0],g[1][t],np.zeros((len(g[0]),2))))
M.ekle('kapak',birlestir(L),TEN,'Head',aci=180,yog=1.5,kes=False,dil=0)
# --- boynuzlar: soldaki iri ve kıvrık, sağdaki kırık; alında tunç çember
bn=lambda P,r,n=30:egriboynuz([T(p) for p in P],np.asarray(r)*s,n,14); g1=bn(((.070,.108,-.010),(.135,.150,-.030),(.215,.175,.000),(.265,.225,.075),(.250,.295,.135),(.205,.335,.150)),(.034,.032,.027,.020,.011,.0012)); g2=bn(((-.070,.108,-.010),(-.130,.148,-.030),(-.190,.170,-.010),(-.215,.182,.012)),(.034,.032,.028,.025),16)
M.ekle('boynuz',g1[:3],'boynuzsu','Head',kes=False,aci=70,yog=1.3,boyu=float(g1[2][:,1].max())); M.ekle('boynuzk',g2[:3],'boynuzsu','Head',kes=False,aci=50,yog=1.3,boyu=float(g2[2][:,1].max())*1.5)
L=[]
for P,t in ((((.070,.108,-.010),(.135,.150,-.030),(.215,.175,.000)),.42),(((.070,.108,-.010),(.135,.150,-.030),(.215,.175,.000)),.78),(((-.070,.108,-.010),(-.130,.148,-.030),(-.190,.170,-.010)),.62)): Q,Tg,_=egri(np.array([T(p) for p in P]),21); i=int(t*20); L.append(tasi(torna([(.030*s,-.016),(.0365*s,-.018),(.038*s,.0),(.0365*s,.018),(.030*s,.016)],20),yoneR(Tg[i],(0,0,1))@don(90),Q[i]))
M.ekle('boynuzh',birlestir(L),'bronz','Head',kes=False,aci=45,yog=1.2)
# --- saç ve sakal: kaba yele, üç halkalı örgü
TUY=dict(dip='#0c0705',renk='#2a1710',uc='#5e3a24',tel=6.); L=[]
for i in range(120):
    t=(i+.5)/120; an=(rs.rand()-.5)*2.9+pi; rr=.080+.030*rs.rand(); y=.150-.17*t; k=np.sqrt(max(0,1-((y-.055)/.115)**2)); p=T((sin(an)*.106*k,y,-.034+cos(an)*.122*k)); L.append(tel(p,nrm(R@v3(sin(an)*.55,-.55+.5*(1-t),cos(an)*.75)),nrm(R@v3(sin(an),.3,cos(an))),(.20+.16*rs.rand())*1.0,.022,.45,4,egr=-.02))
M.ekle('sac',birlestir(L),'kil','Head',kes=False,aci=180,yog=.8,golgesiz=1,**TUY); L=[]
for i in range(90): x=(rs.rand()-.5)*.170; z=.140-1.1*abs(x)*.6; L.append(tel(T((x,-.150-.020*rs.rand(),z-.02)),nrm(R@v3(x*2.4,-1.,.40-abs(x)*2.)),nrm(R@v3(x*2,.1,1)),(.24+.14*rs.rand())*(1-abs(x)*2.6),.022,.30,4,egr=.012))
M.ekle('sakal',birlestir(L),'kil','Head',kes=False,aci=180,yog=.8,golgesiz=1,**TUY); L=[]
for x,b in ((0,.46),(.062,.34),(-.062,.34)):
    p=T((x,-.172,.120-abs(x)*.6)); P=np.array([p,p+v3(x*.4,-b*.33,.045),p+v3(x*.5,-b*.68,.050),p+v3(x*.4,-b,.030)]); orgu_(M,'orgu%d'%int(x*1000),P,(.034,.036,.030,.016),22,b*9,'Head','kil',**TUY)
    Q=egri(P,21)[0]; L+=[tasi(torna([(.030*w,-.014),(.040*w,-.016),(.042*w,.0),(.040*w,.016),(.030*w,.014)],18),yoneR(nrm(Q[i+1]-Q[i]),(0,0,1))@don(90),Q[i]) for i,w in ((8,1.),(17,.8))]
M.ekle('orguhalka',birlestir(L),'bronz','Head',kes=False,aci=45,yog=1.)
# --- koç postu: ense, sırt ve sol omuz
m=lambda v:(v[:,1]>1.60+.12*ss(v[:,2],.0,.18)-.24*ss(v[:,2],-.14,-.30))&(v[:,0]>-.40)&(v[:,0]<.70)&(v[:,1]>1.30)&~((np.abs(v[:,0])<.16)&(v[:,2]>.04)); D.post('post_','beden',m,.026,1250,(.13,.24),(.019,.029),lambda P,N:nrm(np.stack([P[:,0]*1.0+.02,np.full(len(P),-.75),P[:,2]*1.2+.02],1)),dict(dip='#120d0a',renk='#3d2c20',uc='#94785a',kok=.15,tel=18.),dict(dip='#120d0a',renk='#251a13',uc='#3d2e22',kok=0.,tel=14.),sark=.42,egr=-.016,kab=(.22,.22),da=.18)
# --- sağ omuzda lacivert tunç levhalar, fildişi dişler; kollarda ve baldırda bilezikli zırh
OW=lambda i,e:[('Chest',.5-.16*i),('UpperArm'+e,.5+.16*i)]; a0,b0=v3(.40,1.80,-.045),v3(.72,1.30,-.02); omuzluk(D,a0,b0,3,-1,[dict(kb=(.004,.016),dg=(.024,.056),**DEM),dict(kb=(.004,.012),pr=(.026,.055),**DEM)],OW,kal=.014,by=.010,r0=.200,kub=.88,ac=1.18,tepe=((.34,.45,0,.30,.050),(.60,.40,0,.36,.054),(.47,.70,1,.24,.042)))
def kolzirh(ad,A,B,r,bone,n,ek=.0):
    A,B=np.asarray(A,float),np.asarray(B,float); pr=[(r[0]*np.interp(t,[0,.5,1],[1,1.02,r[1]/r[0]])+ek,t) for t in np.linspace(0,1,12)]; g=silindir(A,B,[(pr[0][0]*.9,0)]+pr+[(pr[-1][0]*.9,1)],28); LN=np.linalg.norm(B-A); q=(g[0]-A)@nrm(B-A); aa=np.stack([np.minimum(q,LN-q).clip(0),g[2][:,0]],1); M.ekle(ad,(g[0],g[1],aa),'zirhli',bone,aci=45,yog=1.2,kb=(.004,.014),dg=(.026,.052),**DEM)
    ax=nrm(B-A); L=[]
    for t in np.linspace(0,1,n): rr=np.interp(t,[0,.5,1],[r[0],r[0]*1.02,r[1]])+ek; L.append(tasi(torna([(rr*.96,-.018),(rr+.012,-.020),(rr+.017,-.008),(rr+.017,.008),(rr+.012,.020),(rr*.96,.018)],28),yoneR(ax,(0,0,1))@don(90),A+(B-A)*t))
    M.ekle(ad+'h',birlestir(L),'bronz',bone,aci=45,yog=1.,kes=False)
for sg,e in ((1,'.L'),(-1,'.R')): K_=v3(sg,1,1); kolzirh('kolluk'+e[1],v3(.738,1.135,.018)*K_,v3(.790,.920,.078)*K_,(.142,.104),'Forearm'+e,3); kolzirh('baldir'+e[1],v3(.322,.44,.018)*K_,v3(.331,.205,.0)*K_,(.170,.138),'Shin'+e,3)
# --- kemer, kurukafa toka, kafatası kolyesi
kus=lambda t,k=1.:v3(sin(t)*.345*k,1.035,cos(t)*.285*k+.012); t=np.linspace(0,TAU,61)[:-1]; P=np.array([kus(q) for q in np.linspace(0,TAU,49)]); M.ekle('kemer',tup(P,[.022],6,None,b0=(0,1,0),rb=[.062]),'deri','Hips',aci=60,yog=1.1,kes=False,koyu='#0b0f16',renk='#20303f',acik='#5d7388'); M.ekle('kemerk',birlestir([tup(P*v3(1.05,1,1.06)+v3(0,y,0),[.011],6,None,b0=(0,1,0)) for y in (.056,-.056)]),'bronz','Hips',aci=50,yog=.9,kes=False)
q=np.array([kus(w)*v3(1.07,1,1.08) for w in np.arange(20)*TAU/20]); M.ekle('kemerp',percin(q,nrm(q*v3(1,0,1)),.020),'bronz','Hips',kes=False); kelle_(M,'tokakafa',(0,1.040,.355),don(-8),1.55,'Hips',900); M.ekle('tokahalka',tasi(torna([(.128,-.02),(.146,-.012),(.150,.004),(.138,.016),(.124,.008)],32),don(90),(0,1.040,.318)),'bronz','Hips',aci=45,yog=1.4,kes=False)
bd=D.p('beden'); Tk=cKDTree(bd['V']); Nb=vnor(bd['V'],bd['F'])
def otur(p,ek): i=Tk.query(np.asarray(p,float))[1]; return bd['V'][i]+Nb[i]*ek,Nb[i]
yol=[otur(p,.020)[0] for p in ((-.30,1.78,.10),(-.25,1.62,.24),(-.13,1.50,.27),(0,1.44,.26),(.13,1.50,.27),(.25,1.62,.24),(.30,1.78,.10))]; Q=egri(np.array(yol),60)[0]; M.ekle('kolyezin',zincir(Q,.034,44,.34),'celik','Chest',kes=False,aci=60,yog=.7,**DE)
for i,(k,sc) in enumerate(((12,.95),(21,1.10),(30,1.30),(39,1.08),(48,.92))): p,n_=otur(Q[k]+v3(0,-.070,0),.050); kelle_(M,'kolye%d'%i,p,yoneR(nrm(n_*v3(1,.2,1)+v3((k-30)*.006,-.10,0)),(0,1,0)),sc,'Chest',420)
# --- kemer altında kaba post
def posta(a0,a1,boy,seed,ek=0.):
    q=np.random.RandomState(seed); fz=q.rand(3)*6
    def f(u,v): a=a0+(a1-a0)*u; k=boy*(1+.14*sin(u*7+fz[0])+.09*sin(u*17+fz[1])); y=1.02-k*v; r=.322+.055*v+ek+.018*sin(u*13+fz[2])*v; return sin(a)*r*1.06,y,cos(a)*r*.86+.010
    return f
for i,(a0_,a1_,b,ek) in enumerate(((-1.0,1.05,.42,.0),(.75,2.75,.46,-.010),(2.35,4.10,.50,.004),(-2.75,-.70,.46,-.012))): g=kalin(levha(posta(a0_,a1_,b,70+i,ek),16,8),.012); M.ekle('post%d'%i,g,'devpost',D.etekw(g[0],None,.98,.68,.95 if i%2 else .8),aci=70,yog=.9,b0=b)
# --- lacivert yırtık önlük ve sırt örtüsü
BZ=dict(**LAC,iplik='#b0803c',camr='#17100c'); bw=lambda a,k:D.etekw(a,k,.95,.55,.75)
for i,(t0,t1,bo,k_) in enumerate(((-.50,.50,.80,1.06),(.62,1.75,.62,1.02),(-1.75,-.62,.62,1.02),(2.0,4.28,.74,1.04))): w=np.linspace(t0,t1,44); D.bez('onluk%d'%i,np.array([kus(q,k_) for q in w])+v3(0,.01,0),np.stack([sin(w),0*w,cos(w)],1),bo,(lambda a,k:D.etekw(a,k,1.0,.70,.95)) if i in (1,2) else bw,ac=.09 if i==0 else .06,dal=.022,kd=1.7+.8*(i==3),gen=.08,n=950 if i in(0,3) else 650,kesik=((-.10,.26,.030),(.09,.32,.032)),faz=i*1.3,yog=1.3 if i==0 else .9,**BZ,**(dict(amb='tekgoz',ay=.38,am=.115) if i==0 else {}))
sw=lambda a,k:(lambda w1,w2:[('Chest',1-w1),('Ortu1',w1*(1-w2)),('Ortu2',w1*w2)])(ss(a[:,1],1.52,1.15),ss(a[:,1],1.08,.62)); P,N=yay_(2.12,4.16,56,.44,1.58,.80,-.045); D.bez('ortu',P,N,1.36,sw,ac=.12,sal=.02,dal=.036,kd=3.2,gen=.05,n=2000,kesik=((-.36,.50,.044),(-.12,.70,.038),(.15,.40,.036),(.38,.58,.044)),yog=1.0,amb='tekgoz',ay=.66,am=.20,**BZ)
# --- silah: kazığa zincirle bağlı balbal taşı
ku_=nrm(v3(0,1,0)-ke*ke[1]); RS=np.stack([np.cross(ku_,ke),ku_,ke],1); W_=lambda p:E_+RS@np.asarray(p,float)
z=np.linspace(-.50,.72,22); M.ekle('sap',tup(np.array([W_((.014*sin(q*5),.012*cos(q*4),q)) for q in z]),np.interp(z,[-.5,-.44,-.1,.3,.72],[.050,.046,.036,.042,.062]),11,None),'calikok','Hand.R',aci=60,yog=1.1,kes=False,cz=(E_,RS))
H=Heykel(.03); TB=lambda p:W_(np.asarray(p,float)+v3(0,0,.98)); Rt=RS@np.stack([v3(1,0,0),v3(0,0,1),v3(0,-1,0)],1) # taşın boyu sap boyunca, yüzü öne
KU=lambda c,h,r,k=.03,op=1,dd=(0,0,0):H._ek(2,TB(c),RS@don(*dd),(*h,r),'Hand.R',k,op,0,0); KE=lambda c,r,k=.02,op=1:H._ek(0,TB(c),RS,r,'Hand.R',k,op,0,0)
KU((0,0,-.02),(.148,.108,.270),.055); KE((0,.0,.285),(.140,.112,.130),.05); KE((0,.080,.300),(.090,.040,.090),.03)
for x in (1,-1): KE((x*.040,.118,.318),(.026,.018,.014),.010,-1); KE((x*.050,.106,.345),(.046,.018,.012),.012); KE((x*.140,.02,.30),(.020,.040,.045),.02); H._ek(1,TB((x*.150,.050,.060)),RS@yoneR(v3(-x*.13,.06,-.10)),(.17,.026,.022,1,1),'Hand.R',.018,1,0,0)
KE((0,.128,.292),(.016,.020,.036),.010); KE((0,.112,.238),(.034,.014,.008),.006,-1); KU((0,.110,-.070),(.034,.022,.045),.012,.012)
M.heykel('balbal',H,2600,'balbaltas',hh=.0092,ek=lambda p:(fbm(p,9)-.5)*.022+(fbm(p,34)-.5)*.008,yog=1.4,kan=1.); L=[]
for zz,tl in ((.80,.25),(.88,-.3),(1.06,.2)): w=np.linspace(0,TAU*1.02,40); q=np.array([W_((sin(t)*.182,cos(t)*.140,zz+tl*.10*sin(t))) for t in w]); L.append(zincir(q,.036,30,.36))
M.ekle('balbalzin',birlestir(L),'celik','Hand.R',kes=False,aci=60,yog=.8,**DE)
D.disa(('post0','post1','post2','post3'),pay=.012,y0=.42,y1=1.02); D.disa(('onluk0','onluk3'),pay=.050,y0=.42,y1=1.0); D.disa(('onluk1','onluk2'),pay=.036,y0=.42,y1=1.0); D.bitir((.812,.780,.135),tuple(T((0,.02,.10))))
