"""Kızıl Tuğbeyi: iki tuğun koruyucusu. Kıpçak yüz maskesi, sorguçlu tolga, bağcıklı pul kaftan, sırtında at kılından iki tuğ, eğri kılıç, tamgalı kalkan."""
from arac import *
M=Model('tugbeyi'); r_=np.random.RandomState(3)
M.kemik('Hips',None,(0,1.0,0),(0,1.17,0)); M.kemik('Chest','Hips',(0,1.17,0),(0,1.58,0)); M.kemik('Head','Chest',(0,1.66,.01),(0,1.95,.01))
M.kemik('UpperArm.L','Chest',(.245,1.52,0),(.40,1.25,-.01),1); M.kemik('Forearm.L','UpperArm.L',(.40,1.25,-.01),(.505,1.01,.07),1); M.kemik('Hand.L','Forearm.L',(.505,1.01,.07),(.545,.92,.11),1)
M.kemik('Thigh.L','Hips',(.125,.99,0),(.165,.55,.02),1); M.kemik('Shin.L','Thigh.L',(.165,.55,.02),(.18,.12,-.01),1); M.kemik('Foot.L','Shin.L',(.18,.12,-.01),(.19,.03,.17),1)
M.kemik('Sorguc','Head',(0,2.13,-.01),(0,2.06,-.24)); M.kemik('Tug.L','Chest',(.36,2.06,-.27),(.37,1.68,-.30),1); M.kemik('Pelerin1','Chest',(0,1.52,-.17),(0,1.1,-.26)); M.kemik('Pelerin2','Pelerin1',(0,1.1,-.26),(0,.45,-.34))
# --- bacak, çizme, kol (kumaş ve deri; ikiz)
H=Heykel(.03); H.ko((.115,1.02,0),(.163,.58,.02),.118,.098,'Thigh.L',1,1.02,boya=0).el((.166,.50,.025),(.098,.115,.098),'Shin.L',boya=0).ko((.166,.56,.02),(.176,.34,-.005),.085,.066,'Shin.L',boya=0)
H.ko((.172,.44,.0),(.180,.10,-.012),.074,.055,'Shin.L',1,1.05,boya=1,k=.012).el((.170,.455,-.0),(.086,.030,.088),'Shin.L',boya=2,k=.008)
H.ko((.180,.075,-.03),(.190,.050,.13),.056,.046,'Foot.L',1,.86,boya=1).yol([(.190,.048,.12),(.192,.056,.20),(.193,.094,.242),(.193,.120,.235)],[.044,.032,.014,.006],'Foot.L',5,boya=1).ku((.185,.012,.05),(.041,.012,.115),'Foot.L',r=.010,k=.006,boya=2)
M.heykel('bacak',H,900,'govdeli',ikiz=True,boyalar=[('kumas','#33222a','#120c12'),('deri','#4a2a18','#1a0e08'),('deri','#3a1a12','#120806')],yog=.8)
H=Heykel(.03); H.ko((.215,1.52,0),(.40,1.25,-.01),.088,.070,'UpperArm.L',boya=0).ko((.40,1.25,-.01),(.50,1.02,.066),.074,.052,'Forearm.L',boya=0); yumruk(H,(.535,.945,.095),(.10,-.10,1.),(-.75,-.25,.0),b='Hand.L',boya=1,boy=1.12)
M.heykel('kol',H,1100,'govdeli',hh=.006,ikiz=True,boyalar=[('kumas','#5c1216','#1e0507'),('deri','#3a2316','#140a06')])
# --- kolçak: önkola sarılı üç levha
def kolcak(u,v):
    a,b=v3(.408,1.235,-.006),v3(.497,1.028,.062); d=nrm(b-a); R=yoneR(d,(0,0,1)); t=.10+.84*v; an=(u-.5)*TAU*.86; r=.082-.020*t+.006*np.abs(sin(v*pi*3))**.5*0+.010*np.exp(-((v-.0)/.06)**2)+.008*np.exp(-((v-1)/.06)**2); ek=R[:,0]*.0; q=a[None,None]+d*(t*np.linalg.norm(b-a))[...,None]+(R[:,0]*(sin(an)*r)[...,None]-R[:,1]*(cos(an)*r)[...,None]*-1); return q[...,0],q[...,1],q[...,2]
M.ekle('kolcak',levha(kolcak,18,7),'bezek','Forearm.L',ikiz=True,koyu='#1c1e25',orta='#4a505c',ke=.13,dv=1.5,aci=45)
def baldir(u,v): a,b=v3(.166,.50,.02),v3(.180,.13,-.012); an=(u-.5)*pi*1.12; t=v; r=.094-.026*t+.010*sin(np.clip(t*2.4,0,1)*pi)+.010*np.exp(-((t-1)/.06)**2)+.012*np.exp(-(an/.12)**2); q=a+(b-a)*t[...,None]; return q[...,0]+sin(an)*r,q[...,1]+.05*np.exp(-(an/.5)**2)*(1-v)**4,q[...,2]+cos(an)*r*1.04
M.ekle('baldir',kalin(levha(baldir,12,8),.007),'bezek',[('Shin.L',1.)],ikiz=True,koyu='#1c1e25',orta='#4a505c',ke=.14,dv=2.)
M.ekle('diz',tasi(torna([(.062,-.016),(.064,.0),(.052,.012),(.030,.018),(.026,.028),(.0001,.036)],16),don(82),(.166,.525,.118)),'altin',[('Shin.L',.6),('Thigh.L',.4)],ikiz=True)
# --- gövde: pul kaftan (torna, sıralar bindirmeli basamak yapar)
sat=lambda y:np.interp(y,[.60,.80,1.0,1.10,1.20,1.36,1.48,1.56,1.62],[.355,.300,.238,.206,.214,.262,.268,.205,.12]); ez=lambda y:np.interp(y,[.6,1.0,1.1,1.36,1.5,1.62],[.90,.84,.80,.80,.80,.95])
def sira(y0,y1,n,a0=0,a1=TAU,seg=36,yir=None,ek=0.):
    L=[]; h=(y1-y0)/n
    for i in range(n):
        t,b=y1-i*h,y1-(i+1)*h-.012; pr=[(sat(t)+.004+ek,t),(sat((t+b)/2)+.012+ek,(t+b)/2),(sat(b)+.019+ek,b),(sat(b)+.006+ek,b+.004)]; g=torna(pr,seg,[ez(t),ez((t+b)/2),ez(b),ez(b)],a0=a0,a1=a1); A=g[2].copy(); q=np.array([0,.5,1,1.0])[np.round(np.repeat(np.arange(4),seg+1)).astype(int)]; A[:,1]=i+q*.999; L.append((g[0],g[1],A))
    return birlestir(L)
kir=('#7e1518',3); lm=dict(su=46,sv=1,ip='#a5241f',koyu='#1a1c23',orta='#535b69',kirmizi=kir)
g=sira(1.10,1.60,8); V=g[0]; wc=ss(V[:,1],1.10,1.24); M.ekle('zirh',g,'lamel',[('Hips',1-wc),('Chest',wc)],**lm,yog=1.0)
# etek: önü ve arkası yırtmaçlı iki kanat; bacakla açılır
for s in (0,):
    g=sira(.60,1.08,7,.10,pi-.10,20,ek=.012); V=g[0].copy(); V[:,0]*=1.04; k=ss(V[:,1],1.02,.68); an=np.arctan2(V[:,0],V[:,2]); M.ekle('etek',(V,g[1],g[2]),'lamel',[('Hips',1-.78*k),('Thigh.L',.78*k)],ikiz=True,**lm)
    q=lambda u,v:((sat(.60)+.045-.004*v)*sin(.10+u*(pi-.20))*1.04,.612-.040*v-.006*sin(u*60)*v,(sat(.60)+.045)*cos(.10+u*(pi-.20))*.90); M.ekle('sacak',levha(q,40,2),'kil',[('Hips',.22),('Thigh.L',.78)],ikiz=True,dip='#3a0608',renk='#a81d1c',uc='#e0503a',tel=40,boyb=1)
# belin altında önlük: altın bordürlü kızıl kumaş, iki uçlu
on=lambda u,v:((u-.5)*(.17+.05*v),1.085-.62*v+.035*np.abs(u-.5)*2*v**6-.02*v**8,.236+.105*v+.028*cos((u-.5)*pi)*(1-v*.4)+.010*sin(u*15)*v); g=kalin(levha(on,8,10),.006); k=ss(g[0][:,1],1.0,.55); M.ekle('onluk',g,'kumas',[('Hips',1-.7*k),('Thigh.L',.35*k),('Thigh.R',.35*k)],renk='#8c1a1a',renk2='#34090b',bord=.90,ms=6,kir=.7,yog=.9)
# kemer ve asma kayışlar
M.ekle('kemer',torna([(.222,1.135),(.232,1.128),(.234,1.085),(.224,1.078)],40,.80),'deri','Hips',renk='#4a2c1a',aci=40)
L=[]; 
for i in range(14):
    a=TAU*(i+.5)/14; p=v3(sin(a)*.236,1.107,cos(a)*.236*.80); L.append(tasi(torna([(.024,0),(.022,.006),(.013,.009),(.012,.013),(.0001,.015)],8),yoneR(v3(sin(a)*.8,0,cos(a)))@don(90),p))
L.append(tasi(torna([(.056,0),(.054,.012),(.044,.016),(.040,.012),(.026,.013),(.020,.022),(.0001,.026)],20),don(90),(0,1.107,.186))); M.ekle('toka',birlestir(L),'altin','Hips',kes=False)
L=[];W=[]
for a,bo in ((.62,.30),(1.0,.22),(1.5,.26),(2.1,.32)):
    x,z=sin(a)*.268,cos(a)*.268*.84; f=lambda u,v:(x+(u-.5)*.026*cos(a)+sin(a)*(.03+.03*v),1.085-bo*v,z-(u-.5)*.026*sin(a)+cos(a)*(.03+.03*v)*.9); L.append(kalin(levha(f,1,4),.005)); b=v3(x+sin(a)*.06,1.085-bo-.01,z+cos(a)*.054); L.append(tasi(torna([(.0001,-.022),(.014,-.012),(.017,.0),(.012,.016),(.0001,.02)],6),None,b))
g=birlestir(L); k=ss(g[0][:,1],1.0,.70); M.ekle('kayis',g,'bronz',[('Hips',1-.6*k),('Thigh.L',.6*k)],ikiz=True,kes=False)
# --- göğüs aynası: iki omuz kayışlı parlak disk ve kurt başı kabartısı yerine tuğ tamgası
M.ekle('ayna',tasi(torna([(.112,-.010),(.114,.004),(.104,.014),(.096,.010),(.088,.010),(.050,.024),(.030,.027),(.026,.036),(.0001,.042)],30),don(83),(0,1.375,.205)),'ayna_tamga','Chest',yog=1.5)
for y in (0,): M.ekle('ayna_yan',birlestir([tasi(torna([(.050,-.006),(.051,.004),(.044,.010),(.022,.014),(.0001,.018)],16),yoneR((sin(a)*.82,.12,cos(a)))@don(90),(sin(a)*.268,1.33,cos(a)*.268*.80)) for a in (.62,)]),'altin','Chest',ikiz=True)
# --- omuzluk: dört sıra bindirmeli levha + altın taç levhası
def omuz(i):
    a,b=v3(.20,1.60,0),v3(.405,1.235,-.01); d=nrm(b-a); R=yoneR(d,(0,0,1))
    def f(u,v): t=.02+.155*i+.20*v; an=(u-.5)*pi*1.18; r=.118+.030*sin(min(1,(i+.6)/3.2)*pi)*1.+.022*v-.004*i; q=a+d*(t*np.linalg.norm(b-a)*1.02)[...,None]+R[:,1]*(-sin(an)*r)[...,None]*-1+R[:,0]*(-cos(an)*r*1.02)[...,None]*-1; return q[...,0],q[...,1],q[...,2]
    return levha(f,16,3)
yon=omuz(1)[0].mean(0)
for i in range(4): g=omuz(i); M.ekle('omuz%d'%i,kalin(g,.008) if i==3 else g,'bezek' if i==0 else 'lamel',[('Chest',.55-.15*i),('UpperArm.L',.45+.15*i)],ikiz=True,aci=50,**(dict(ke=.16,dv=1.,koyu='#5e0f12',orta='#8f1c1c',acik='#e2705a') if i==0 else dict(su=13,sv=1,ip='#a5241f',koyu='#1a1c23',orta='#535b69',kirmizi=('#7e1518',99) if i==2 else None)))
# --- kürk yaka
H=Heykel(.02); n=20
for i in range(n): a,c=TAU*i/n,TAU*(i+1)/n; H.ko((sin(a)*.165,1.605,cos(a)*.138-.012),(sin(c)*.165,1.605,cos(c)*.138-.012),.036,.036,'Chest',1,.8)
M.heykel('yakadip',H,500,'kil',dip='#0c090a',renk='#2a1f1c',uc='#4a3a32',yog=.5)
L=[]
for j,(rr,y,up,bo) in enumerate(((.140,1.640,.75,.075),(.160,1.632,.42,.095),(.178,1.612,.02,.105),(.184,1.588,-.45,.100))):
    m=(34,40,44,44)[j]
    for i in range(m):
        a=TAU*(i+.5*(j%2)+r_.rand()*.6)/m; q=1-.10*abs(sin(a))*(j>1); o=v3(sin(a)*rr*q,y,cos(a)*rr*.86-.012); d=v3(sin(a),up,cos(a))+r_.randn(3)*.16; L.append(tutam(o,d,bo*(.75+.5*r_.rand()),.017,.55,2,egr=r_.randn(3)*.010))
M.ekle('yaka',birlestir(L),'kil','Chest',aci=180,dip='#120d0d',renk='#43332c',uc='#a08872',kes=False,yog=.5)
# --- boyun ve tolga
M.ekle('ense',torna([(.108,1.82),(.122,1.76),(.140,1.69),(.172,1.62),(.176,1.612)],30,.98,(0,0,.005),a0=.62,a1=TAU-.62),'orgu_zirh',[('Head',.8),('Chest',.2)],su=60,sv=22)
kb=lambda a,v,r:r*(1+.028*np.abs(cos(a*6))**6*np.sin(np.clip(v*1.3,0,1)*pi)**.6)
M.ekle('tolga',torna([(.121,1.795),(.126,1.815),(.127,1.850),(.120,1.900),(.099,1.950),(.066,1.995),(.036,2.035),(.018,2.075),(.012,2.11)],36,1.05,(0,0,.008),dal=kb),'tolga','Head',yog=1.3)
L=[torna([(.123,1.802),(.133,1.806),(.134,1.838),(.124,1.842)],36,1.05,(0,0,.008)),torna([(.020,2.085),(.026,2.098),(.017,2.108),(.022,2.12),(.014,2.135),(.006,2.165),(.0001,2.20)],10,1,(0,0,.008))]
for i in range(5): # alın bandında tepe dişleri
    a=(i-2)*.36; L.append(tasi(kalin(levha(lambda u,v:((u-.5)*.050*(1-v*.92),v*(.060+.022*(i==2)),.004*cos((u-.5)*pi)),2,3),.006),yoneR((sin(a),0,cos(a))),(sin(a)*.133,1.838,.008+cos(a)*.140)))
M.ekle('tolgabant',birlestir(L),'altin','Head',yog=1.2,kes=False)
# siperlik ve yanaklık
f=lambda u,v:((.128+.045*v*cos((u-.5)*pi)**.5)*sin((u-.5)*2.1),1.806-.012*v-.006*cos((u-.5)*pi),.008+(.134+.045*v)*cos((u-.5)*2.1)); M.ekle('siper',kalin(levha(f,12,2),.006),'bezek','Head',ke=.2,dal=0,koyu='#1c1e25',orta='#4a505c')
def yanak(u,v): a=.80+.62*u*(1-.25*v); r=.129+.006*sin(v*pi); return r*sin(a),1.80-.185*v+.05*(u-.3)*v,.008+r*1.05*cos(a)
M.ekle('yanaklik',kalin(levha(yanak,4,5),.007),'bezek','Head',ikiz=True,ke=.18,dv=1.,koyu='#1c1e25',orta='#4a505c')
# --- savaş maskesi (demir yüz: kaş, burun, bıyık, sakal)
H=Heykel(.012); H.el((0,1.745,.022),(.094,.112,.098),'Head').el((0,1.690,.055),(.062,.055,.062),'Head',k=.03)
H.ko((.012,1.783,.118),(.070,1.795,.092),.013,.008,'Head',sim=1,boya=1,k=.010).ko((0,1.785,.116),(0,1.733,.142),.010,.016,'Head',1,.9,k=.012).el((.014,1.727,.128),(.010,.008,.012),'Head',sim=1,k=.006)
H.el((.050,1.735,.092),(.026,.022,.022),'Head',sim=1,k=.018).el((.036,1.766,.121),(.0235,.0095,.030),'Head',(0,0,8),op=-1,sim=1,k=.005,boya=2)
H.yol([(.006,1.713,.130),(.034,1.706,.124),(.062,1.690,.104),(.080,1.712,.088)],[.008,.0105,.007,.003],'Head',6,boya=1,sim=1,k=.004).el((0,1.694,.119),(.024,.0045,.03),'Head',op=-1,k=.003,boya=2).el((0,1.683,.114),(.022,.007,.010),'Head',k=.006)
H.ko((0,1.662,.106),(0,1.600,.128),.020,.004,'Head',1.1,.8,boya=1,k=.008).ko((.016,1.664,.102),(.020,1.615,.112),.012,.003,'Head',boya=1,sim=1,k=.006)
M.heykel('maske',H,1700,'maske',hh=.0036,yog=2.0,dt=.0022)
M.ekle('goz',birlestir([kure((s*.036,1.766,.094),(.017,.0075,.010),8,5) for s in (1,-1)]),'isik','Head',dis='#a01408',ic='#ffb050',guc=1.,kes=False,yog=.8)
# --- sorguç: arkaya dökülen at kılı
L=[]
for i in range(34):
    a=r_.rand()*TAU; q=r_.rand()**.5; o=v3(cos(a)*.010*q,2.125+.012*r_.rand(),-.002+sin(a)*.010*q); d=v3(cos(a)*.42*q,.75+.25*r_.rand(),-.62+.34*sin(a)*q); L.append(tutam(o,d,.30+.12*r_.rand(),.020,1.15,5,egr=(0,0,-.10)))
g=birlestir(L); k=ss(g[0][:,2],-.01,-.12); M.ekle('sorguc',g,'kil',[('Head',1-k),('Sorguc',k)],aci=180,dip='#3c0508',renk='#b51c1a',uc='#ff6a48',tel=5,kes=False,yog=.55)
# --- sırttaki iki tuğ
P0,P1=v3(.10,1.20,-.215),v3(.365,2.42,-.265); dt=nrm(P1-P0); at_=lambda t:P0+(P1-P0)*t
M.ekle('tugdirek',birlestir([tup([at_(0),at_(1)],[.0135,.0115],7,3)]),'ahsap','Chest',ikiz=True)
R=yoneR(dt)@don(90); tp=lambda pr,t,n=14:tasi(torna(pr,n),R,at_(t)); M.ekle('tugbas',birlestir([tp([(.0135,-.03),(.030,-.022),(.052,.0),(.056,.018),(.040,.034),(.018,.046),(.016,.06)],.70),tp([(.013,-.02),(.026,0),(.013,.02)],.90,8),tp([(.012,-.02),(.030,.0),(.034,.02),(.022,.05),(.010,.07),(.004,.10),(.0001,.17)],.985),tp([(.014,-.01),(.022,0),(.014,.01)],.05,8)]+[tasi(boynuz([(0,0,0),(s*.055,.02,0),(s*.075,.075,0),(s*.052,.13,0)],[.010,.012,.009,.002],6,8),yoneR((0,0,1.),dt),at_(.985)) for s in (1,-1)]),'altin','Chest',ikiz=True,kes=False)
L=[]; ba=at_(.70)
for i in range(46):
    a=TAU*i/46*3.03+r_.rand(); q=.35+.65*(i%3)/2; ra=R@v3(cos(a),0,sin(a)); o=ba+ra*.046*q; L.append(tutam(o,ra*.30+v3(0,-.9,-.05),.40+.13*r_.rand(),.030,.10,4,egr=ra*.05+v3(0,0,-.02)))
g=birlestir(L); k=ss(g[0][:,1],2.02,1.80); M.ekle('tugkil',g,'kil',[('Chest',1-k),('Tug.L',k)],ikiz=True,aci=180,dip='#3c0508',renk='#a81918',uc='#f05c3e',tel=5,kes=False,yog=.6)
# çapraz sırt kayışı
M.ekle('sirtkayis',birlestir([kalin(levha(lambda u,v,s=s:(s*(-.17+.34*v),1.56-.40*v+(u-.5)*.045,-.218-.020*sin(v*pi)),1,8,ters=s<0),.007) for s in (1,-1)]),'deri','Chest',renk='#5a3420')
# --- pelerin: tuğların altından dökülen yırtık kızıl pelerin
def pel(u,v): x=(u-.5)*2; w=.215+.20*v; yr=.06*np.abs(sin(u*21+1))*v**8+.05*np.abs(sin(u*9))*v**8; return x*w,1.55-1.10*v*(1-yr*.9),-.212-.165*v+.05*x**2*(1-v)+(.044*sin(x*6.6+.6+v*.8)+.018*sin(x*14.5-v*2))*v**.55
g=kalin(levha(pel,34,12),.006); y=g[0][:,1]; a1,a2=ss(y,1.50,1.18),ss(y,1.12,.70); M.ekle('pelerin',g,'kumas',[('Chest',1-a1),('Pelerin1',a1*(1-a2)),('Pelerin2',a1*a2)],aci=180,renk='#74121a',renk2='#1c0407',bord=.93,ms=16,kir=.9)
# --- eğri kılıç (sağ el): sap eksende, ağız aşağı
E=v3(-.535,.945,.095); ke=nrm(v3(-.10,-.10,1.)); ku_=nrm(v3(-.1,1.,.1)-ke*(v3(-.1,1.,.1)@ke)); ky=np.cross(ke,ku_)
KL=[]; m=22; t=np.linspace(0,1,m); eg=lambda t:.17*t**2.2; gen=lambda t:.030+.010*np.exp(-((t-.80)/.13)**2)-.040*np.clip((t-.88)/.12,0,1)**1.6
pr=np.array([(0,-1),(.55,-.35),(1.,.55),(0,1.),(-1.,.55),(-.55,-.35),(0,-1)]); X=np.stack([E+ke*(.10+.98*q)+ku_*eg(q)+ky*(pr[:,:1]*.0065*(1-.7*q))+ku_*(pr[:,1:]*max(gen(q),.0015)) for q in t]); A=np.stack(np.broadcast_arrays(np.linspace(0,1,7)[None],t[:,None]),-1); g=izgara(X,A)
if (np.cross(g[0][g[1][:,1]]-g[0][g[1][:,0]],g[0][g[1][:,2]]-g[0][g[1][:,0]])*(g[0][g[1]].mean(1)-X.mean(1)[np.clip((g[2][g[1][:,0],1]*(m-1)).astype(int),0,m-1)])).sum()<0: g=(g[0],g[1][:,::-1],g[2])
M.ekle('namlu',g,'namlu','Hand.R',aci=30,kes=False,yog=1.1)
M.ekle('kabza',birlestir([tup([E-ke*.085,E+ke*.085],[.0155,.0165],8,4)]),'deri','Hand.R',renk='#241414',kes=False)
Rk=yoneR(ke,ku_); M.ekle('balcak',birlestir([tasi(boynuz([(0,-.075,.0),(0,-.03,.004),(0,0,0),(0,.03,-.004),(0,.075,-.006)],[.009,.012,.018,.012,.009],8,10),Rk,E+ke*.092),tasi(torna([(.018,-.02),(.022,-.008),(.017,.006),(.010,.018),(.0001,.022)],10),yoneR(-ke)@don(90),E-ke*.098)]),'altin','Hand.R',kes=False)
# --- kalkan (sol önkol): tamga ve güneş ışını
Cx=v3(.590,1.085,.135); nd=nrm(v3(.62,.05,.78)); RK=yoneR(nd)@don(90); kp=[(.0001,.092),(.030,.088),(.055,.066),(.066,.050),(.075,.048),(.16,.040),(.245,.018),(.290,-.008),(.300,-.004),(.312,-.012),(.306,-.024),(.29,-.022)]
M.ekle('kalkan',tasi(torna(kp,40),RK,Cx),'kalkan',[('Hand.L',.35),('Forearm.L',.65)],yog=1.15,aci=40); M.ekle('kalkanic',tasi(torna([(.29,-.022),(.16,.024),(.0001,.034)],24,ters=True),RK,Cx),'ahsap',[('Hand.L',.35),('Forearm.L',.65)],yog=.35,kes=False)
an=np.arange(16)*TAU/16; L=[tasi(percin(np.stack([sin(an)*.268,np.full(16,.009),cos(an)*.268],1),np.tile(v3(0,1,0),(16,1)),.013),RK,Cx)]; M.ekle('kalkanpercin',birlestir(L),'altin',[('Hand.L',.35),('Forearm.L',.65)],kes=False)
M.kaydet()
