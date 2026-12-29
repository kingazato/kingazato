"""Pas Bey: Demir Han'ın çekicinden kaçmış paslı dev. Karnı kor dolu kazan, sırtında dönen dişli, sağ kolu örs çekici, sakalı zincir.
Üç zırh katı (grup 1-3) ayrı ağdır: çekiç vurdukça kopar."""
from arac import *
M=Model('pasbey'); r_=np.random.RandomState(5)
M.kemik('Hips',None,(0,.94,0),(0,1.12,0)); M.kemik('Chest','Hips',(0,1.12,-.01),(0,1.62,0)); M.kemik('Head','Chest',(0,1.72,.08),(0,1.96,.12))
M.kemik('UpperArm.L','Chest',(.40,1.56,-.01),(.54,1.21,0),1); M.kemik('Forearm.L','UpperArm.L',(.54,1.21,0),(.63,.86,.09),1); M.kemik('Hand.L','Forearm.L',(.63,.86,.09),(.66,.70,.13),1)
M.kemik('Thigh.L','Hips',(.20,.92,0),(.245,.52,.03),1); M.kemik('Shin.L','Thigh.L',(.245,.52,.03),(.26,.13,-.01),1); M.kemik('Foot.L','Shin.L',(.26,.13,-.01),(.27,.04,.19),1)
M.kemik('Disli','Chest',(0,1.40,-.42),(0,1.40,-.55)); M.kemik('Zincir','Head',(0,1.70,.21),(0,1.36,.26))
J=M.J; P=dict(aci=38); U=lambda *k:[(a,b) for a,b in k]
# --- kazan gövde
g=torna([(.20,.96),(.255,1.00),(.268,1.055),(.31,1.10),(.372,1.20),(.395,1.32),(.392,1.44),(.36,1.56),(.27,1.655),(.16,1.69),(.05,1.70)],40,.84); w=ss(g[0][:,1],1.0,1.16); M.ekle('kazan',g,'kazan',[('Hips',1-w),('Chest',w)],aci=60,dik=10,yog=.95)
for y,r,e in ((1.085,.312,.020),(1.262,.396,.016),(1.505,.392,.016)):
    k='Hips' if y<1.1 else 'Chest'; M.ekle('cember%d'%(y*100),torna([(r-.012,y-.030),(r+e,y-.024),(r+e,y+.024),(r-.012,y+.030)],40,.84),'pas',k,aci=30,asin=1.5); M.ekle('cemberp%d'%(y*100),halka_percin((0,y,0),(0,1,0),r+e-.002,22,.013,.84),'pas',k,kes=False,asin=2.)
# ocak ağzı: çerçeve, ızgara, kor
o=v3(0,1.262,.348); n_=nrm(v3(0,-.03,1.)); Rk=yoneR(n_)@don(90); M.ekle('ocakcerceve',tasi(torna([(.128,-.04),(.176,-.03),(.180,.022),(.166,.036),(.140,.030),(.130,.0),(.122,-.03)],28),Rk,o),'pas','Chest',aci=35,asin=1.8,yog=1.3); M.ekle('ocakp',halka_percin(o+n_*.030,n_,.158,12,.012),'bronz','Chest',kes=False)
M.ekle('kor',tasi(torna([(.128,.0),(.09,.004),(.0001,.006)],20),Rk,o-n_*.002),'isik','Chest',dis='#8a1c04',ic='#ffb23a',guc=1.05,fo=16,yog=1.2,kes=False)
M.ekle('izgara',birlestir([pahli((.0095,sqrt_,.012),.004,o+v3(x,0,.012)) for x,sqrt_ in [(q,float(np.sqrt(max(.0001,.130**2-q*q)))) for q in (-.088,-.044,0,.044,.088)]]),'pas','Chest',kes=False,asin=1.6)
# boyunluk ve baş
M.ekle('boyun',torna([(.20,1.655),(.215,1.665),(.205,1.70),(.165,1.735),(.150,1.725)],24,.95,(0,0,.03)),'pas','Chest',aci=35)
kz=lambda a,v,r:r*(1+.05*np.exp(-(np.minimum(a,TAU-a)/.30)**2)); M.ekle('migfer',torna([(.105,1.735),(.122,1.745),(.130,1.80),(.134,1.875),(.126,1.94),(.100,1.985),(.055,2.01),(.0001,2.018)],28,1.10,(0,0,.085),dal=kz),'migfer','Head',yog=1.6,aci=45)
M.ekle('gozic',torna([(.1435,1.858),(.1435,1.902)],16,1.10,(0,0,.082),a0=-.95,a1=.95),'isik','Head',dis='#c23a06',ic='#ffd060',guc=1.2,kes=False)
yar=lambda a0,a1,y0,y1,r=.146:torna([(r-.018,y0),(r,y0+.004),(r+.003,(y0+y1)/2),(r,y1-.004),(r-.018,y1)],10,1.10,(0,0,.085),a0=a0,a1=a1); M.ekle('siperlik',birlestir([yar(-1.15,1.15,1.898,1.945,.150),yar(.075,1.15,1.80,1.862),yar(-1.15,-.075,1.80,1.862)]),'pas','Head',aci=30,asin=2.,yog=1.4)
M.ekle('burun',pahli((.017,.055,.016),.006,(0,1.875,.252),don(-6)),'pas','Head',asin=2.2,kes=False,yog=1.4)
L=[]
for i in range(9): a=(i-4)/4*2.05; b=.075+.035*(i%2==0)-.02*(i in(2,)); L.append(silindir((sin(a)*.125,1.955,.085+cos(a)*.137),(sin(a)*.150,1.955+b,.085+cos(a)*.165),[(.017,0),(.013,.5),(.0001,1)],4))
M.ekle('tac',birlestir(L+[torna([(.128,1.94),(.139,1.945),(.137,1.972),(.122,1.975)],28,1.10,(0,0,.085))]),'pas','Head',aci=30,asin=1.6,kes=False,yog=1.2)
# zincir sakal
L=[]
for i in range(7): x=(i-3)*.030; u=.32-.045*abs(i-3)+.03*(i%2); L.append(zincir([(x,1.765,.205-abs(x)*.35),(x*1.15,1.70,.245-abs(x)*.3),(x*1.05,1.765-u,.300-abs(x)*.5)],.0135,int(u/.021)))
g=birlestir(L); k=ss(g[0][:,1],1.74,1.66); M.ekle('sakal',g,'pas',[('Head',1-k),('Zincir',k)],aci=70,asin=2.,kes=False,yog=.55)
# --- kollar: dirsek küresi, piston, varil önkol
s0,s1,s2,s3=J('UpperArm.L'),J('Forearm.L'),J('Hand.L'),J('Hand.L',1)
M.ekle('omuzkure',kure(s0,(.150,.150,.150),18,12),'pas',[('Chest',.4),('UpperArm.L',.6)],ikiz=True); M.ekle('ustkol',silindir(s0,s1,[(.085,.15),(.098,.32),(.098,.60),(.080,.66),(.080,.95)],16),'pas','UpperArm.L',ikiz=True,aci=35)
M.ekle('piston',birlestir([silindir(s0+q,s1+q*.9,[(.020,.15),(.020,.62),(.013,.63),(.013,1.)],8) for q in (v3(.075,.03,.075),v3(.04,-.02,-.10))]),'celik',[('UpperArm.L',1.)],ikiz=True,kes=False,aci=35)
M.ekle('dirsek',kure(s1,(.100,.100,.100),14,10),'pas',[('UpperArm.L',.5),('Forearm.L',.5)],ikiz=True)
M.ekle('onkol',silindir(s1,s2,[(.075,.08),(.120,.16),(.145,.30),(.152,.55),(.146,.80),(.126,.90),(.085,.98)],20),'kazan','Forearm.L',ikiz=True,aci=40,dik=6)
M.ekle('onkolcember',birlestir([silindir(s1,s2,[(.140,.30),(.162,.32),(.164,.40),(.140,.42)],20),silindir(s1,s2,[(.140,.72),(.162,.74),(.160,.82),(.138,.84)],20),halka_percin(s1+(s2-s1)*.36,s2-s1,.162,10,.012),halka_percin(s1+(s2-s1)*.78,s2-s1,.160,10,.012)]),'pas','Forearm.L',ikiz=True,aci=30,asin=1.7,kes=False)
# sol el: üç tırnaklı kıskaç
d=nrm(s3-s2); R=yoneR(d,(0,0,1)); L=[silindir(s2-d*.03,s2+d*.09,[(.085,0),(.095,.3),(.095,.75),(.07,1)],12)]
for a in (90,205,335):
    q=np.radians(a); y=R@v3(cos(q),sin(q),0); c=s2+d*.05; L.append(boynuz([c+y*.075,c+y*.125+d*.07,c+y*.115+d*.17,c+y*.030+d*.255],[.040,.036,.027,.004],6,7)); L.append(kure(c+y*.095+d*.01,(.045,)*3,8,6))
M.ekle('kiskac',birlestir(L),'pas','Hand.L',aci=40,asin=1.8,kes=False)
# sağ el: örs çekici
m=v3(-1,1,1); c=s2*m; d=nrm((s3-s2)*m); f=nrm(v3(-.05,-.15,1.)-d*(v3(-.05,-.15,1.)@d)); R=np.stack([np.cross(d,f),d,f],1); cc=c+d*.155
g=[pahli((.125,.128,.215),.030,cc,R),pahli((.142,.146,.030),.012,cc+f*.200,R),pahli((.142,.146,.030),.012,cc-f*.200,R),silindir(c-d*.03,c+d*.05,[(.10,0),(.12,.4),(.12,1)],14)]; M.ekle('cekic',birlestir(g),'cekic','Hand.R',aci=30,kes=False,yog=1.2,R=R,cc=cc)
M.ekle('cekicp',birlestir([percin(np.array([cc+R@v3(s*.127,y*.085,z*.11) for y in(-1,1) for z in(-1,0,1)]),np.array([R@v3(s,0,0)]*6),.015) for s in (1,-1)]),'pas','Hand.R',kes=False,asin=2.2)
# --- sırt: dönen dişli, iki baca
L=[torna([(.215,-.045),(.285,-.045),(.292,-.035),(.292,.035),(.285,.045),(.215,.045),(.208,.035),(.208,-.035),(.215,-.045)],40),torna([(.085,-.06),(.092,.0),(.085,.06),(.04,.075),(.0001,.078)],16)]
for i in range(14): a=TAU*i/14; L.append(pahli((.030,.036,.038),.010,(sin(a)*.318,0,cos(a)*.318),don(0,np.degrees(a))@don(90)))
for i in range(5): a=TAU*i/5+.3; L.append(pahli((.026,.022,.075),.008,(sin(a)*.148,0,cos(a)*.148),don(0,np.degrees(a))))
M.ekle('disli',tasi(birlestir(L),don(-90),J('Disli')),'pas','Disli',aci=30,asin=1.7,kes=False,yog=.9); M.ekle('mil',silindir((0,1.40,-.28),(0,1.40,-.50),[(.06,0),(.05,.4),(.05,1)],12),'celik','Chest',kes=False)
for s in (1,): 
    M.ekle('baca',birlestir([tup([(.19,1.45,-.26),(.215,1.62,-.30),(.235,1.80,-.31),(.265,2.06,-.33)],[.058,.056,.054,.058],14,10),silindir((.262,2.035,-.329),(.272,2.125,-.334),[(.056,0),(.076,.1),(.080,.8),(.070,1.),(.052,.98),(.050,.4)],14),silindir((.222,1.70,-.306),(.226,1.735,-.307),[(.055,0),(.070,.1),(.070,.9),(.055,1)],14)]),'baca','Chest',ikiz=True,aci=40,kes=False)
    M.ekle('bacakor',silindir((.268,2.09,-.332),(.269,2.094,-.332),[(.052,0),(.0001,1.)],12),'isik','Chest',ikiz=True,dis='#a62a04',ic='#ffa030',kes=False,yog=.6)
# --- kemer, etek levhaları, bacaklar
L=[]
for i in range(10):
    a=TAU*(i+.5)/10; x,z=sin(a),cos(a)*.86; R=yoneR(nrm(v3(sin(a),.02,cos(a)))); L.append((tasi(kalin(levha(lambda u,v:((u-.5)*(.165+.03*v),-.30*v+.02*np.abs(u-.5)*(v>.9),-.02+.012*cos((u-.5)*pi)+.075*v),3,3),.014),R,(x*.275,1.035,z*.275)),a))
for i,(g,a) in enumerate(L): y=g[0][:,1]; k=ss(y,1.0,.78)*.7*abs(sin(a))**.3; M.ekle('etek%d'%i,g,'pas',[('Hips',1-k),('Thigh.L' if sin(a)>0 else 'Thigh.R',k)],aci=30,asin=1.5,yog=.8)
M.ekle('etekp',birlestir([halka_percin((0,1.012,0),(0,1,0),.297,20,.013,.86)]),'bronz','Hips',kes=False)
t0,t1,t2=J('Thigh.L'),J('Shin.L'),J('Foot.L')
M.ekle('uyluk',silindir(t0+v3(0,.04,0),t1,[(.125,0),(.135,.2),(.120,.65),(.095,.92)],16),'pas',[('Thigh.L',1.)],ikiz=True,aci=40); M.ekle('dizk',birlestir([kure(t1,(.105,.100,.105),14,10),silindir(t1+v3(.0,.01,.06),t1+v3(.0,.03,.225),[(.085,0),(.080,.25),(.050,.40),(.030,.45),(.0001,1)],12)]),'pas',[('Thigh.L',.45),('Shin.L',.55)],ikiz=True,aci=40,asin=1.7)
M.ekle('baldir',silindir(t1,t2+v3(0,-.04,0),[(.085,.08),(.125,.20),(.138,.38),(.130,.62),(.150,.86),(.165,1.),(.12,1.02)],18),'kazan','Shin.L',ikiz=True,aci=40,dik=5); M.ekle('baldirc',birlestir([silindir(t1,t2,[(.128,.36),(.150,.38),(.150,.47),(.128,.49)],18),halka_percin(t1+(t2-t1)*.42,t2-t1,.149,9,.012)]),'pas','Shin.L',ikiz=True,aci=30,asin=1.7,kes=False)
M.ekle('ayak',birlestir([pahli((.105,.055,.165),.026,(.267,.056,.075),don(0,4)),pahli((.044,.040,.055),.014,(.222,.044,.245),don(0,0)),pahli((.044,.040,.055),.014,(.318,.044,.240),don(0,9)),pahli((.075,.045,.05),.02,(.262,.052,-.105))]),'pas','Foot.L',ikiz=True,aci=30,asin=1.6,kes=False)
# --- üç zırh katı
def omuzlik(s,gr):
    L=[]; R=don(0,0,-24); c=v3(.415,1.625,-.01)
    for i in range(3): r=.235-.004*i; g=torna([(r*1.02,-.02-.0*i),(r*1.0,.03),(r*.86,.105),(r*.55,.158),(r*.2,.18),(.0001,.183)] if i==0 else [(r*1.06,-.055),(r*1.07,-.045),(r*1.0,.035),(r*.90,.07)],24,1.02); L.append(tasi(g if i==0 else kalin(g,.010),R@don(0,0,-13*i),c+v3(.018*i,-.058*i,0)))
    for a in (-60,0,60,120,180): q=np.radians(a); L.append(silindir(c+R@v3(sin(q)*.15,.10,cos(q)*.15),c+R@v3(sin(q)*.235,.255,cos(q)*.235),[(.036,0),(.030,.25),(.0001,1)],6))
    L.append(silindir(c+R@v3(0,.15,0),c+R@v3(.02,.36,0),[(.050,0),(.040,.25),(.0001,1)],7)); L.append(halka_percin(c+R@v3(0,.012,0),R@v3(0,1,0),.236,14,.014,1.02)); g=birlestir(L); g=g if s>0 else tasi(g,None,(0,0,0),(-1,1,1)); e='.L' if s>0 else '.R'; M.ekle('kat%d'%gr,g,'pas',[('Chest',.55),('UpperArm'+e,.45)],grup=gr,aci=35,asin=1.9,kes=False)
omuzlik(1,1); omuzlik(-1,2)
def gogus(u,v): a=(u-.5)*2.35; y=1.645-.245*v-.055*cos((u-.5)*pi)*v**3; r=np.interp(y,[1.36,1.44,1.56,1.655],[.412,.412,.385,.300])+.022+.012*cos((u-.5)*pi); return sin(a)*r,y,cos(a)*r*.84
L=[kalin(levha(gogus,20,8),.022)]; pp=[]; pn=[]
for u,v in [(x,.10) for x in np.linspace(.08,.92,8)]+[(x,.90) for x in np.linspace(.08,.92,8)]: q=v3(*[float(k) for k in gogus(np.float64(u),np.float64(v))]); pp.append(q); pn.append(nrm(q*v3(1,0,1.4)))
L.append(percin(np.array(pp),np.array(pn),.015)); cg=v3(0,1.535,.360); L.append(tasi(torna([(.066,-.01),(.088,-.008),(.090,.016),(.066,.018),(.060,.006),(.030,.008),(.026,.026),(.0001,.030)],20),don(78),cg))
for i in range(10): a=TAU*i/10; L.append(pahli((.014,.014,.013),.004,cg+don(78)@v3(sin(a)*.096,.004,cos(a)*.096),don(78)@don(0,np.degrees(a))))
M.ekle('kat3',birlestir(L),'pas','Chest',grup=3,aci=35,asin=2.,kes=False)
BM=v3(0,1.74,.05)
for q in M.PR:
    if q['ad'] in ('migfer','gozic','siperlik','burun','tac','sakal'): q['V']=BM+(q['V']-BM)*1.22+v3(0,.0,.035)
M.kaydet()
