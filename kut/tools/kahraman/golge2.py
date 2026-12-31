"""Mezar Gölgesi, yeni görünüş denemesi: kurganını bekleyen ölü. Yırtık çivit kukuletanın içinde tunç alınlıklı, çene kemiği sarkık kuru kafa; göğsünde açıkta kaburgalar ve arkasında yanan soğuk mavi can ateşi,
sırtına zincirlenmiş yosunlu balbal ve üstünde eriyen mumlar, belinde mezar feneri, kemik parmaklar, eteği buz mavisi köze dönen yırtık kefen. Renkler eski modelinki (çivit, mor, tunç, buz mavisi). Özgün tasarım; simge tug."""
from dusman import *
from dev import *
HED=[('macrodetails/asian-male-old',.6),('macrodetails/caucasian-male-old',.4),('macrodetails/universal-male-old-averagemuscle-minweight',.9),('macrodetails/proportions/male-old-averagemuscle-averageweight-idealproportions',.4),('armslegs/upperlegs-height-incr',.35),('armslegs/lowerlegs-height-incr',.35)]
from insan import insan; import hashlib; insan('golge2_'+hashlib.md5(repr((HED,1.84)).encode()).hexdigest()[:8],HED,1.84,sik=.10); K=Bey('golge2',HED,1.84,371); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY; D=Dev(M,{},371)
CIV=dict(renk='#1d2640',renk2='#070911'); CIVK=dict(renk='#121626',renk2='#04050a'); MOR=dict(renk='#33254a',renk2='#0b0813'); KEM=dict(renk='#a99f8c',dip='#3a3630'); KEMU=dict(koyu='#241f1a',renk='#a3977c'); TUN=dict(taban='bronz',renk='#7a5228',kt='bronz'); SOL=dict(iplik='#5a6a86',camr='#0d1524'); CAN=dict(dis='#0d5a80',ic='#5fd2ee'); YAN=dict(yan=1.15,yan1='#0b4a6e',yan2='#6fd8f2')
K.k_kol(.012,.70,.13)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012,y1=1.500); ruhkemik(K,False); M.kemik('Fener','Hips',(-.27,.98,.05),(-.33,.52,.10)); GG0=Isin([K.ag('yelek')])
    # --- kuru kafa
    kc=v3(0,GY+.012,.022); kelle_(M,'kafatasi',kc,don(6),1.18,'Head',1700,**KEMU); T=lambda q:kc+don(6)@(np.asarray(q,float)*1.18)
    L=[kure(tuple(T((x,y_,z0-14*x*x))),(.0040,h_,.0036),7,5) for y_,h_,z0,m_ in ((-.0465,.0100,.0705,8),(-.0665,.0085,.0665,7)) for x in np.linspace(-.0255,.0255,m_)]; M.ekle('disler',birlestir(L),'kemik','Head',aci=180,yog=2.2,kes=False,renk='#c4b795',dip='#3a3024')
    M.ekle('gozalev',birlestir([kure(tuple(T((s*.0255,.004,.056))),(.0105,.0085,.007),10,8) for s in (1,-1)]),'fener','Head',aci=180,yog=1.6,kes=False,guc=1.35,**CAN)
    # alınlık: tunç çember, ortada sivri levha, üç çiviye oturan kemik boynuz
    kb2=lambda t,b,e:T((sin(t)*(.068*cos(b)+e),.028+sin(b)*(.068+e),-.012+cos(t)*(.082*cos(b)+e))); t=np.linspace(0,TAU,49); C_=np.array([kb2(q,.16+.03*cos(q),.004) for q in t]); M.ekle('alinlik',serit(C_,np.array([nrm((c-T((0,.028,-.012)))*v3(1,.1,1)) for c in C_]),np.tile(v3(0,1,0),(49,1)),.026,.0040),'zirhli','Head',aci=50,yog=1.8,kes=False,**{**TUN,'kb':(.002,.0045)})
    L=[diken(kb2(a_,.28,.004),nrm(v3(sin(a_)*.40,1.,cos(a_)*.28)),b_,.0080,yassi=.6,n=5) for a_,b_ in ((0,.085),(.42,.060),(-.42,.060),(.84,.045),(-.84,.045))]; M.ekle('alinlikdis',birlestir(L),'zirhli','Head',aci=40,yog=1.6,kes=False,**{**TUN,'kb':(0,.001)}); M.ekle('alinliktas',kure(tuple(kb2(0,.16,.010)),(.0100,.0125,.007),10,8),'fener','Head',aci=180,yog=1.6,kes=False,guc=1.,**CAN)
    kukuleta(K,ac=.112,ust=.172,alt=.225,on=.112,tepe=(0,.050,-.180),kenar=(.0050,'bronz',{}),yirtik=.018,**CIV)
    y=np.linspace(1.42,1.60,7); L=[tasi(kure((0,0,0),(.026,.013,.026),9,6),None,(0,y_,-.012+.012*k/6)) for k,y_ in enumerate(y)]+[diken((0,y_,-.030),(0,-.3,-1),.030,.008,n=4,seg=5) for y_ in y]; M.ekle('boyunkemik',birlestir(L),'kemik',[('Head',.5),('Chest',.5)],aci=180,yog=1.4,kes=False,**KEM)
    # --- göğüs kafesi: içi can ateşi
    K.kumas('yelek',900,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.6,renk='#070a14',renk2='#020308'); L=[]; L2=[]
    ra=lambda t,y,e:(lambda r:np.stack([sin(t)*r,y,cos(t)*r],1))(GG0.r(t,y,0.)+e)
    for i in range(7):
        y0=1.420-.044*i; g_=1.45-.03*i
        for s in (1,-1): t=s*np.linspace(.10+.045*max(i-3,0),2.5,20); y=y0-.055*sin(np.clip(np.abs(t)/1.5,0,1)*pi/2)+.055*ss(np.abs(t),1.4,2.5); L.append(tup(ra(t,y,.016+.006*sin(np.abs(t)*1.25)),np.interp(np.linspace(0,1,20),[0,.1,.7,1.],[.0072,.0092,.0088,.0040]),7,None,rb=[.0055]))
    y=np.linspace(1.435,1.215,10); L.append(tup(ra(0*y,y,.017),np.interp(np.linspace(0,1,10),[0,.15,.75,1],[.020,.016,.013,.004]),9,None,rb=[.0075]))
    for s in (1,-1): t=s*np.linspace(.10,1.35,14); L.append(tup(ra(t,1.448+.030*np.abs(t)-.012*sin(np.abs(t)*4),.020),[.0085],7,None))
    M.ekle('kaburga',birlestir(L),'kemik','Chest',aci=180,yog=1.3,kes=False,**KEM)
    for i in range(16): t0=(rs.rand()-.5)*1.7; y0=1.13+.05*rs.rand(); b=.12+.15*rs.rand(); u=np.linspace(0,1,7); P=ra(t0+.12*sin(u*5+i),y0+b*u,.006+.004*sin(u*pi)); L2.append(tup(P,.020*(1-u)**.7*np.interp(u,[0,.25,1],[.5,1,.9])+.0004,6,None,rb=.005*(1-u)+.0004))
    M.ekle('canates',birlestir(L2),'fener','Chest',aci=180,yog=.9,kes=False,guc=.95,**CAN)
    # --- omuzlar: yırtık çivit örtü, tunç omuzluk (sağ), kuru kafa (sol)
    omuzortu(K,D,'omuzortu',([0,.35,.8,1.2,1.57,2.4,pi,3.9,4.71,5.1,5.5,5.95,TAU],[.01,.03,.12,.24,.32,.36,.34,.34,.30,.24,.13,.03,.01]),.034,2100,kesik=((.9,.36,.10),(1.6,.52,.14),(2.3,.36,.12),(3.1,.50,.14),(3.9,.40,.12),(4.6,.50,.14),(5.3,.40,.10)),tirtik=1.7,mat='kefen',kan=0.,**CIV)
    OZ=dict(taban='bronz',renk='#6d4a26',kt='bronz',cat=(.12,1.,26.)); K.omuz(3,'zirhli',yan=-1,biye_=('bronz',.0032),yog=1.25,kal=.005,nu=20,nv=7,ad='omuzR',mats=[dict(kb=(0,.007),dg=(.010,.026),**OZ),dict(kb=(0,.005),pr=(.011,.028),**OZ)],g_=1.22,t0=-.12,ad_=.150,bo=.30,ac=1.24,yu=.046,kub=.90,uc=.060)
    kelle_(M,'omuzkelle',K.SH+v3(.060,.115,.010),don(8,38,-16),.86,'UpperArm.L',700,**KEMU); mm=[mum(K.SH+v3(.056,.182,.002),.050,.013),mum(K.SH+v3(.030,.172,-.028),.032,.010)]
    M.ekle('omuzmum',birlestir([(*g[:2],np.stack([g[0][:,0]*0,(g[0][:,1]-g[0][:,1].min())/np.ptp(g[0][:,1])],1)) for g,_ in mm]),'mum','UpperArm.L',aci=180,yog=1.4,kes=False); M.ekle('omuzalev',birlestir([a for _,a in mm]),'fener','UpperArm.L',aci=180,yog=1.4,kes=False,guc=1.3,**CAN)
    # --- sırtta balbal: kabaca yüz, elinde kap; zincirli; üstünde mumlar
    HB=Heykel(.01); o=v3(.015,1.33,-.340); R=don(-7)@don(0,180)@don(0,0,-6); E=lambda c,r,op=1,kk=.02,by=0:HB._ek(0,o+R@v3(*c),R,np.asarray(r,float),'Chest',kk,op,0,by)
    E((0,-.10,0),(.150,.36,.066)); E((0,.05,0),(.165,.20,.070)); E((0,.33,.004),(.098,.125,.070),1,.012); E((0,.345,.066),(.060,.075,.012),1,.02); [E((s*.030,.365,.080),(.0155,.0085,.014),-1,.004,1) for s in (1,-1)]; E((0,.335,.082),(.011,.032,.014),1,.006); E((0,.292,.082),(.026,.0055,.012),-1,.003,1); [E((s*.034,.306,.080),(.026,.0055,.008),1,.006) for s in (1,-1)]
    [HB._ek(0,o+R@v3(s*.080,-.020-.035*k,.064),R@don(0,0,s*(62-16*k)),v3(.016,.060,.018),'Chest',.010,1,0,0) for s in (1,-1) for k in (0,1)]; E((0,-.075,.078),(.030,.034,.024),1,.006); fz=3.3
    M.heykel('balbal',HB,1500,'balbaltas',hh=.0076,ek=lambda p:(fbm(p+fz,10)-.5)*.020+(fbm(p+fz,38)-.5)*.007,yog=1.15,oy=[(o+R@v3(0,-.215,.064),R,'tug',.075,1.)])
    L=[]
    for y0,e0,al in ((1.36,.03,.10),(1.15,.02,-.12)): # göğsü ve taşı saran zincir
        a=np.linspace(0,TAU,45); r=GG0.r(a,0*a+y0,0.)+.036+e0*.2; bk=np.maximum(-cos(a),0)**3; P=np.stack([sin(a)*(r+.05*bk*np.abs(sin(a))),y0+al*sin(a)*.6,cos(a)*r-bk*.235],1); L.append(zincir(P,.0230,34,.24))
    M.ekle('tasTzincir',birlestir(L),'soguk','Chest',aci=60,yog=.9,kes=False); mm=[mum(o+R@v3(x,y,z),b,r_) for x,y,z,b,r_ in ((0,.440,.0,.062,.017),(.040,.425,.012,.040,.013),(-.044,.422,-.006,.050,.014),(.120,.220,.0,.044,.015),(-.128,.212,.010,.060,.015),(-.105,.226,-.020,.032,.012))]
    M.ekle('mumlar',birlestir([(*g[:2],np.stack([g[0][:,0]*0,(g[0][:,1]-g[0][:,1].min())/np.ptp(g[0][:,1])],1)) for g,_ in mm]),'mum','Chest',aci=180,yog=1.4,kes=False); M.ekle('mumalev',birlestir([a for _,a in mm]),'fener','Chest',aci=180,yog=1.4,kes=False,guc=1.3,**CAN)
    # --- bel
    KB=Isin([K.ag('yelek')]); ks=K.kusak(KB,1.030,.120,kat=3.2,**MOR); KI=Isin([ks]); Q,T_,N_,B_=K.kemer(KI,1.045,.052,.0075,.004,mat='zirhli',taban='deri',renk='#221c22',kb=(.003,.0065),dg=(.012,.028),kt='bronz'); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.062,'zirhli','Hips','bronz',yog=2.6,taban='kara',renk='#1c2030',amb=('tug',0,0,.82),hale=1.05,kt='bronz',al=.0022)
    # --- kat kat etek, uçları buz mavisi köz
    ETE=dict(mat='pelerin2',**YAN,**SOL)
    P,Nz=yay_(0,TAU,120,.172,1.02,.88,.004); D.bez('eteka',P,Nz,1.00,lambda a_,k:ew_(a_),ac=.190,sal=.0,dal=.030,kd=9.,n=2300,nv=38,kesik=tuple((x_,.20+.26*rs.rand(),.028) for x_ in np.linspace(-.49,.49,10)),tirtik=2.8,yog=.8,**ETE,**CIVK)
    for i,(a0,a1,bo,ka) in enumerate(((.34,3.02,.90,.8),(TAU-.34,TAU-3.02,.98,.4))): P,Nz=yay_(a0,a1,60,.214,1.020,.92,.0); D.bez('etekb%d'%i,P,Nz,bo,lambda a_,k:ew_(a_),ac=.215,sal=.02,dal=.040,kd=3.4,n=1800,kesik=((-.23,.44,.044),(-.12,.30,.034),(.0,.60,.048),(.12,.36,.034),(.225,.52,.036)),tirtik=2.7,faz=ka*3,yog=1.05,mat='pelerin2',**YAN,**CIV,**SOL)
    for i,(a0,a1,bo,ka) in enumerate(((.95,2.35,.50,.2),(TAU-1.25,TAU-2.75,.62,1.4))): P,Nz=yay_(a0,a1,50,.232,1.025,.92,.0); D.bez('etekc%d'%i,P,Nz,bo,lambda a_,k:ew_(a_),ac=.165,sal=.03,dal=.024,kd=2.6,n=900,kesik=((-.13,.28,.040),(-.03,.40,.044),(.09,.26,.034)),tirtik=2.6,faz=ka*3,yog=1.0,mat='pelerin2',**YAN,**MOR,**SOL)
    x=np.linspace(-.075,.075,16); P=np.stack([x,0*x+1.015,np.sqrt(np.clip(.246**2-x**2,0,1))*.98],1); D.bez('onbez',P,nrm(P*v3(1,0,1.6)),.74,lambda a_,k:ew_(a_),ac=.205,sal=.02,dal=.014,kd=1.4,gen=.25,n=560,kesik=((.02,.34,.020),(-.055,.20,.014)),tirtik=2.2,yog=1.3,amb='tug',ay=.30,am=.066,iplik='#b9813a',camr='#0c0a16',mat='pelerin2',**YAN,**MOR)
    # --- mezar feneri: sağ kalçada
    fc=v3(-.335,.640,.105); L=[tasi(torna([(.0001,-.110),(.050,-.106),(.060,-.094),(.052,-.084),(.0001,-.082)],8),don(0,22),fc),tasi(torna([(.0001,.150),(.012,.128),(.030,.112),(.066,.078),(.062,.068),(.0001,.070)],8),don(0,22),fc)]+[tup(np.array([fc+v3(sin(a_)*.050,-.088,cos(a_)*.050),fc+v3(sin(a_)*.056,-.01,cos(a_)*.056),fc+v3(sin(a_)*.054,.074,cos(a_)*.054)]),[.0050],6,7) for a_ in np.arange(6)*TAU/6]+[tasi(halka3(.014,.0035,12,.05),None,fc+v3(0,.160,0))]
    M.ekle('fenerkafes',birlestir(L),'zirhli','Fener',aci=45,yog=1.3,kes=False,**{**TUN,'kb':(0,.002)}); L=[kure(tuple(fc+v3(0,-.045,0)),(.026,.034,.026),12,9)]+[tup(np.array([fc+v3(sin(a_)*.014,-.03,cos(a_)*.014),fc+v3(sin(a_+.8)*.022,.012,cos(a_+.8)*.022),fc+v3(sin(a_+1.7)*.008,.052+.014*(i%2),cos(a_+1.7)*.008)]),[.012,.0075,.0006],6,8) for i,a_ in enumerate(np.arange(4)*TAU/4)]; M.ekle('fenerates',birlestir(L),'fener','Fener',aci=180,yog=1.2,kes=False,guc=1.3,**CAN)
    M.ekle('fenerzin',zincir([(-.235,1.035,.060),(-.300,.960,.090),tuple(fc+v3(0,.172,0))],.0125,14,.32),'soguk',[('Fener',.7),('Hips',.3)],aci=60,yog=1.,kes=False)
    # --- yenler ve kemik eller
    X,R,ax,k_=yirtikyen(K,D,kat=1.08,mat='pelerin2',**YAN,**CIV,**SOL); K.kolbant('kolbant',(.44,.62,.80),.028,.0068,mat='dokuma',toka_=None,renk='#6b665c',renk2='#1f1d1c')
    pencel(K,'#a39a84',(.080,.058),damar=2.2,**dict(boyu=.10,dip='#2b2620',renk='#8f8570',uc='#d8cdb0',halka=60.,hal=.3))
    q=K.WR-K.db*.030; i_=np.linspace(0,1,22); RR=yoneR(K.db,(0,1,0)); L=[tup(q+K.db*z+RR[:,0]*(sin(i_*TAU)*r)[:,None]+RR[:,1]*(cos(i_*TAU)*r*1.05)[:,None],[t_],7,None)[:3] for z,r,t_ in ((-.012,.043,.0075),(.004,.041,.0085),(.019,.040,.0065))]; M.ekle('bilezik',birlestir(L),'zirhli','Forearm.L',ikiz=True,aci=60,yog=1.6,kes=False,**{**TUN,'kb':(0,.002)})
    M.ekle('bilezikzin',zincir([tuple(q+RR[:,1]*.044),tuple(q+RR[:,1]*.050-v3(0,.10,0)),tuple(q-v3(-.01,.19,.0))],.0120,9,.32),'soguk',[('Forearm.L',.5),('Yen.L',.5)],ikiz=True,aci=60,yog=.9,kes=False)
    bacaksiz(K); K.bitir()
