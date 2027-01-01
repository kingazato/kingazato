"""Ay Ata, yeni görünüş denemesi: gecenin yaşlı atası. Ardında iri gümüş hilal, yere yakın inen ak sakal ve gümüş saç, hilal örgeli gece mavisi ipek kaftan, ak baykuş postu omuzluk, göğsünde Ay'ın dört yüzü, soluk mavi ışıyan gözler, elinde hilal başlı asa.
Renkler eskisi gibi gece mavisi, gümüş, ak. Özgün tasarım; simge hilal."""
from halk import *
HED=hed(.72,asya=.55,kas='max',ek=[('head/head-rectangular',.45),('measure/measure-shoulder-dist-incr',.35),('nose/nose-hump-incr',.25)]+iki('cheek/*-cheek-bones-incr',.60)+iki2('expression/units/caucasian/eyebrows-*-down',.25),oran=.55)
K=Halk('ayata2',HED,86,acik=('R',.38)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},86)
GEC=dict(renk='#4c5a86',renk2='#161c34'); GECK=dict(renk='#39466e',renk2='#10152a'); GUM=dict(renk='#c3cee2',renk2='#5a6680'); DER=dict(renk='#2c3450',renk2='#0d1020'); DEM=dict(taban='kara',renk='#3a4464',kt='gumus'); POST=dict(dip='#8a94aa',renk='#ccd5e6',uc='#f4f7fd',kok=.1,tel=18.); AK=dict(dip='#9aa4b8',renk='#d8dfec',uc='#fafcff',tel=30.); TEN='#a89a98'; KC=dict(renkler=('#3a62c8','#dcebff'))
K.kes(.93,on=-.16,ac=.235,kol=dict(son=.84,gev=.075,buyut=.15),konc=.36); K.pelkemik(); K.k_pelerin('pelerin',1.40,ac=(1.04,.14))
if __name__=='__main__':
    H=K.hesap(); K.giy(GEC,GECK,mat='ipekli',ek=dict(am_='hilal',adim=.085,iplik='#d4deee',guc_=.62,sim=1.),eb=(.010,.060),gb=(.008,.046),kt='gumus',bantr='#161c34')
    K.bas(2600,2.4,TEN,0.,1.5,-.003,goz=('#8fb6f0','#e6f2ff'),kil='#e2e8f2'); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.85); K.gozkor(('#2c4c9c','#a8c8ff'),.34)
    K.sakal(boy=.30,gen=.058,n=420,kal=.0030,mat=AK,uc=.30,on=.026,dal=.010,yay=.55,yog=1.1,biyik=12,tepe=0.); K.sac(sac0=46.,sak=.9,son=1.14,n=92,hac=.012,mat=AK,arka=-.165,yan=1.05,kal=.0084,yog=1.1,dalga=.010)
    y=np.linspace(0,1,50); P=np.stack([0*y,GY-.290-.30*y,.172+.016*np.sin(y*pi)-.012*y],1); g,T,sd,nn=orgu3(P,v3(0,.1,1),np.interp(y,[0,.6,1.],[.0165,.0155,.0060]),.050,.5,n=64,rs=rs); SW=lambda Q:(lambda k:[('Head',k*.75),('Chest',1-k*.75)])(ss(Q[:,1],1.12,1.46)); M.ekle('sakorgu',g,'sac',SW,aci=180,yog=1.2,golgesiz=1,**zem,**AK); M.ekle('sakhalka',birlestir([tasi(halka3(r,.011,16,.25),yoneR(T[i],(0,0,1))@don(90),P[i]) for i,r in ((3,.0200),(22,.0190),(40,.0140))]),'gumus',SW,yog=1.5,**zem)
    for s in (1,-1): K.lule('tutam%d'%s,[(s*.088,GY+.045,.050),(s*.106,GY-.040,.068),(s*.116,GY-.150,.100),(s*.112,GY-.290,.150),(s*.106,GY-.440,.165)],10,.0100,.0074,AK)
    # --- alınlık: gümüş bant, ortada hilal ve ışıyan taş, yukarı uzanan ince ışınlar
    ky=K.bant(b0=.36,yari=.11,pay=.0150,eg=.16,tur='kara',kt='gumus',renk='#2c3654'); L=[]
    for a,b in ((.36,.085),(.66,.120),(.98,.095),(1.34,.070),(1.9,.055)):
        for s in (1,-1): p=ky(s*a,.08,.003).ravel(); n=nrm(p*v3(1,0,1)); L.append(diken(p-v3(0,.010,0),v3(n[0]*.18,1,n[2]*.05-.10),b,.0092,egr=n*(-.008),yassi=.34,b0=v3(cos(s*a),0,-sin(s*a)),n=6))
    M.ekle('tacdis',birlestir(L),'gumus','Head',aci=40,yog=1.9,**zem); p=ky(0.,.10,.004).ravel(); M.ekle('tachilal',tasi(hilalgeo(.060,.0165,.0060,2.45),don(-8,0,0),p+v3(0,.066,0)),'gumus','Head',aci=30,yog=2.2,**zem); M.ekle('tactas',tasi(kure((0,0,0),(.0150,.0150,.0095),14,10),None,p+v3(0,.060,0)),'kor','Head',aci=180,yog=2.,kes=False,guc=1.1,**KC)
    # --- ardında iri hilal hale: yarısı gümüş işleme, içinde ince ışık halkası, evreler
    o=v3(0,1.735,-.235); Rt=don(-6,0,0); M.ekle('sirtay',tasi(hilalgeo(.400,.072,.014,2.62,72,2.4),Rt,o),'zirhli','Chest',aci=30,yog=1.6,taban='gumus',renk='#b8c2d8',kb=(0,.008),dg=(.014,.040),kt='karacelik'); a=np.linspace(-2.40,2.40,64); M.ekle('sirtisik',tup(np.stack([sin(a)*.312,-cos(a)*.312,0*a+.006],1)@Rt.T+o,.0058*np.clip(1-(np.abs(a)/2.40)**4,.04,1),6,None),'kor','Chest',aci=180,yog=1.2,kes=False,guc=1.6,**KC); M.ekle('sirtkol',birlestir([tup(np.array([(s*.10,1.42,-.13),(s*.15,1.45,-.21),(s*.25,1.47,-.245)]),[.014,.013,.013],7,8) for s in (1,-1)]),'gumus','Chest',yog=1.,**zem); L=[]
    for q in np.linspace(-2.0,2.0,11): r_=.400+.060*np.clip(1-(abs(q)/2.6)**2.4,0,1)**.8; L.append(tasi(kure((0,0,0),(.0125,.0125,.008),10,7),None,v3(sin(q)*(r_+.012),-cos(q)*(r_+.012),0)@Rt.T+o))
    M.ekle('sirtinci',birlestir(L),'gumus','Chest',aci=180,yog=1.3,**zem)
    # --- omuz postu, göğüs zırhı yerine ayın dört yüzü, boyun
    K.gomlekyaka(GUM); K.capraz(1,.060,R=dict(renk='#1c2544',renk2='#080b18'),yari=.030,desen='dugum',kt='gumus')
    omuzkurk(K,([0,.52,.68,1.0,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.28,5.60,5.76,TAU],[.004,.004,.14,.22,.22,.22,.24,.25,.24,.22,.22,.22,.14,.004,.004]),1250,.036,(.055,.092),(.0062,.0096),mat=POST,zmat=dict(dip='#5a6478',renk='#98a4ba',uc='#c0cadc',kok=0.,tel=16.))
    YI=K.YI; L=[];C=[]
    for i,(t,y) in enumerate(((-.62,1.335),(-.22,1.268),(.22,1.268),(.62,1.335))):
        r=float(YI.r([t],[y])[0])+.022; o_,n_=v3(sin(t)*r,y,cos(t)*r),nrm(v3(sin(t),.05,cos(t))); C.append(o_); R=yatik(o_,n_); K.disk('evre%d'%i,o_,n_,.037,'zirhli','Chest','gumus',yog=2.3,taban='kara',renk='#1c2440',kt='gumus'); X=(hilalgeo(.019,.0075,.0030,1.9,22),hilalgeo(.016,.0120,.0034,2.9,22),None,hilalgeo(.019,.0075,.0030,1.9,22))[i]; z=don(0,0,(-90,-90,0,90)[i]); L.append(tasi(X,R@z,o_+n_*.010) if X else tasi(kure((0,0,0),(.022,.022,.006),14,8),R,o_+n_*.010))
    M.ekle('evreay',birlestir([g[:2]+(np.zeros((len(g[0]),2)),) for g in L]),'kor','Chest',aci=180,yog=1.8,kes=False,guc=.75,**KC); L=[]
    for a_,b_ in zip(C[:-1],C[1:]): L.append(zincir(np.stack([a_*(1-k)+b_*k+v3(0,.040-.012*sin(k*pi),.010) for k in np.linspace(.0,1,9)]),.0068,12))
    M.ekle('evrezincir',birlestir(L),'gumus','Chest',yog=1.,**zem)
    K.pelerin('pelerin2',2800,yirtik=False,kt='gumus',amb='hilal',ay=.60,am=.20,iplik='#c8d4ea',renk='#28335c',renk2='#0a0e20')
    # --- bel
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.110,kat=3.2,**GUM); KI=Isin([ks]+ET); K.palaska(KI,1.050,.046,DER,'gumus','gumus','hilal',.046,10,((.60,.26),(-.60,.24)))
    K.yenkurk(POST,.80,.060,pay=.020,n=280); K.eller(TEN,damar=2.0); K.pant(**GECK); K.cizme(DER,burun=.020,bant_=((.15,.008),),kt='gumus')
    # --- hilal başlı asa (sol)
    K.degnek([[0,0,-1.02],[0,0,-.3],[0,0,.3],[0,0,.68]],[.0140,.0150,.0150,.0135],mat='karacelik',n=20); K.silah('asabilek',birlestir([tasi(torna([(.0155,-q*.5),(.0215,-q*.3),(.0235,0),(.0215,q*.3),(.0155,q*.5)],14),don(90),(0,0,z)) for z,q in ((.66,.05),(.585,.03),(.20,.035),(-.20,.035),(-.98,.06))]),'gumus',el='L',yog=1.5)
    Rk=np.array([[1,0,0],[0,0,1],[0,1,0]],float); hz=.855; K.silah('asahilal',tasi(hilalgeo(.165,.036,.0105,2.50,56,2.2),Rk.T,(0,0,hz)),'zirhli',el='L',aci=30,yog=2.1,taban='gumus',renk='#c4cee2',kb=(0,.005),dg=(.008,.022),kt='karacelik'); K.silah('asaay',kure((0,0,hz),(.052,.052,.052),20,14),'kor',el='L',aci=180,yog=1.6,guc=1.5,**KC); a=np.linspace(0,TAU,33); K.silah('asahalka',birlestir([tup(np.stack([sin(a)*.064,0*a,cos(a)*.064+hz],1),[.0045]*33,6,None),tup(np.array([[0,0,hz-.064],[0,0,hz-.145]]),[.0060],7,3)]+[diken(v3(sin(q)*.196,0,hz-cos(q)*.196),v3(sin(q),0,-cos(q)),.040,.0080,n=4,yassi=.5,b0=(0,1,0),seg=5) for q in np.linspace(-1.9,1.9,9) if abs(q)>.35]),'gumus',el='L',aci=50,yog=1.5)
    L=[zincir(np.stack([v3(s*(.100+.010*k),0,hz-.145-.13*k) for k in np.linspace(0,1,6)]),.0048,9) for s in (1,-1)]; K.silah('asazincir',birlestir(L+[tasi(torna([(.0001,-.030),(.0075,-.010),(.0055,.006),(.0001,.018)],8),don(-90),(s*.111,0,hz-.285)) for s in (1,-1)]),'gumus',el='L',yog=1.)
    K.son()
