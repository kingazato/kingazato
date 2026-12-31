"""Kara Okçu, yeni görünüş denemesi: sürgün avcı. Kül rengi derin kukuleta, yüzün altını örten dikişli deri maske, gözlerinin üstünde kara boya, sol omzunda kuzgun tüyleri,
parçalı uzun deri kaftan, sırtında kara tüylü sadak, belinde kuş kafatasları, ucuna tüy bağlı koca yay ve kızıl kiriş. Renkler eski modelinki (kül grisi, kara kösele, kızıl). Özgün tasarım; simge kartal."""
from dusman import *
HED=[('macrodetails/asian-male-young',.6),('macrodetails/caucasian-male-young',.4),('macrodetails/universal-male-young-maxmuscle-averageweight',.55),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.6),('torso/torso-vshape-incr',.45),('measure/measure-shoulder-dist-incr',.25),('head/head-age-incr',.25),('armslegs/upperlegs-height-incr',.45),('armslegs/lowerlegs-height-incr',.45),('expression/units/caucasian/eyebrows-left-down',.7),('expression/units/caucasian/eyebrows-right-down',.7)]+[(f'cheek/{q}-cheek-bones-incr',.7) for q in 'lr']
K=Bey('okcu2',HED,1.80,321); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY; D=Dev(M,{},321)
YES=dict(renk='#3a3a40',renk2='#111216'); YESK=dict(renk='#26262b',renk2='#0b0b0e'); KIZ=dict(renk='#8a1a1c',renk2='#2a0607'); DER=dict(renk='#3c2a22',renk2='#140b08'); DERK=dict(renk='#262021',renk2='#0c0909'); ZD=dict(taban='deri',kt='bronz',**DER); ZDK=dict(taban='deri',kt='bronz',**DERK); KEM=dict(renk='#b9a680',dip='#4f3c2a'); TUY=dict(dip='#07080a',renk='#15181c',uc='#4a5560',kok=.15,tel=20.); TUYZ=dict(dip='#07080a',renk='#0e1013',uc='#1a1e22',kok=0.,tel=16.)
K.k_pant(y0=.35,buyut=.10,buk=.28); K.k_kol(.012,.90,.13,gev=.004); K.k_konc(.42,.09,.12)
y1=lambda u:.022*sin(u*19+.3)+.018*sin(u*43+1.)
K.k_etek('altL',.32,pi+.04,1.045,lambda u:.66+.14*u+y1(u),52,86,.24,.006,.012,4.2,sur=5.); K.k_etek('altR',-.32,-pi-.04,1.045,lambda u:.58+.16*u+y1(u+.4),52,86,.24,.006,.012,3.9,1.,sur=5.)
K.k_etek('on',-.24,.24,1.05,lambda u:.50+.12*(1-np.abs(u*2-1))+y1(u)*.8,26,66,.19,.022,.003,1.2)
K.pelkemik(); K.k_pelerin('pelerin',.98,ac=(.92,.04))
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); K.ark=.25; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    # --- baş
    K.bas(2600,2.4,'#8f7a66',.0,.6,-.004,goz=('#3a3a10','#c8d060')); q=M.PR[-2]; q['mat']='yuz'; q['mp'].update(yas=.35,kul=('#a59c8c','#1c1a17',.35,.55),bantboya=(GY-.046,GY+.034),boyar='#0a0c0b',yara=[(.030,GY-.02,.05,.25)])
    K.ismaske(.0075,y0=GY-.135,y1=GY-.030,goz=(.0001,.0001),agiz=False,biyik=False,kas=False,tur='deri',kt='bronz',renk='#2c2019',yog=2.3); L=[];L2=[]
    for i in range(-5,6): x=i*.0072; y=GY-.0765+.004*(i/5.)**2; L.append(tup(np.array([K.maskz(x-.0014,y+.0105,.0012),K.maskz(x,y,.0030),K.maskz(x+.0014,y-.0105,.0012)]),[.0013,.0017,.0013],5,6))
    L.append(tup(np.stack([K.maskz(x,GY-.0765+.004*(x/.036)**2,.0010) for x in np.linspace(-.046,.046,16)]),[.0016],5,None)); M.ekle('maskedikis',birlestir(L),'kemik','Head',aci=180,yog=1.9,kes=False,**KEM)
    K.sac(sac0=49.,sak=.72,son=1.44,n=46,hac=.006,mat=dict(dip='#050404',renk='#14100e',uc='#3a2c22'),arka=-.105,yan=.55,kal=.0085,yog=1.1,dalga=.006)
    kukuleta(K,mat='dokuma',ac=.097,ust=.128,alt=.172,on=.128,tepe=(0,.030,-.190),kiv=.007,kenar=(.0050,'dokuma',KIZ),**YES)
    # --- gövde: kat kat kösele, çapraz kayış, bir omzu tüylü yırtık örtü
    K.kol(1300,.95,**YESK); K.gogus(.020,1.07,1.480,1700,.006,18,.030,biye_=('bronz',.0032),kb=(.002,.0050),dg=(.0105,.0270),am=('kartal',0,1.325,.066),hale=1.1,**ZD); K.kumas('yelek',1000,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**YESK); GI=Isin([(K.GG[0],ucgen(K.GG[1]))])
    omuzortu(K,D,'omuzortu',([0,.5,1.,1.57,2.4,pi,3.9,4.71,5.3,5.8,TAU],[.13,.15,.19,.21,.23,.26,.23,.20,.18,.15,.13]),.034,1700,kesik=((.9,.30,.10),(2.0,.42,.12),(4.3,.36,.11),(5.4,.40,.10)),**YES)
    a=np.linspace(0,TAU,41); L=[]
    for k,(y,ro,kk) in enumerate(((1.488,.112,.034),(1.512,.104,.030))): P=np.stack([sin(a)*ro*(1+.04*sin(a*3+k)),y-.020*cos(a)+.006*sin(a*4+k*2),cos(a)*ro*1.02+.012],1); L.append(tup(P,kk*.62*(1+.12*sin(a*7+k)),9,None,rb=kk*.85*(1+.10*sin(a*5+k)),b0=(0,1,0)))
    M.ekle('atki',birlestir(L),'dokuma',[('Chest',.7),('Head',.3)],aci=180,yog=1.2,kes=False,**KIZ)
    omuzkurk(K,([0,.75,.95,1.3,1.57,2.0,2.35,2.6,TAU],[.004,.004,.06,.13,.17,.14,.06,.004,.004]),210,.052,(.13,.23),(.0170,.0250),ad='tuyL',yon=lambda P,N_:nrm(np.stack([P[:,0]*1.6,np.full(len(P),-.45),P[:,2]*1.2-.10],1)),mat=TUY,zmat=TUYZ,sark=.34,egr=-.012,kab=(.20,.24),da=.14)
    K.omuz(3,'zirhli',yan=-1,biye_=('bronz',.0032),yog=1.25,kal=.005,nu=20,nv=7,ad='omuzR',mats=[dict(kb=(0,.007),dg=(.010,.026),**ZD),dict(kb=(0,.005),pr=(.011,.028),**ZDK)],g_=1.24,t0=-.05,ad_=.150,bo=.29,ac=1.24,yu=.042,kub=.80,uc=.050)
    for k,(yol,en) in enumerate((([(-1.60,1.13),(-.95,1.19),(-.40,1.255),(.40,1.385),(.85,1.462),(1.2,1.50)],.038),([(-1.62,1.20),(-.9,1.27),(-.40,1.335),(.30,1.43),(.75,1.49)],.024))): K.kayis('capraz%d'%k,GI,yol,en,yari=en/2,kal=.0050,pay=.006,n=56,W='Chest',mat='bant',taban='kosele',desen='zikzak' if k else 'dugum',kt='bronz',**DERK)
    L=[]
    for i,(t,y) in enumerate(((-.62,1.23),(-.36,1.268),(-.10,1.312),(.16,1.352))): r=GI.r([t],[y])[0]+.022; p=v3(sin(t)*r,y,cos(t)*r); d=nrm(v3(.38,1.,.0)); L.append((tup(np.array([p-d*.050,p+d*.020]),[.0085,.0085],8,2),diken(p-d*.048,-d,.055,.010,yassi=.35,n=4,seg=5)))
    M.ekle('atmakabza',birlestir([a for a,_ in L]),'kosele','Chest',aci=60,yog=1.4,**DERK,**zem); M.ekle('atmanamlu',birlestir([b for _,b in L]),'celik','Chest',aci=40,yog=1.5,**zem) # göğüste atma bıçakları
    K.pelerindis(GI,.012); K.pelerin('pelerin2',2100,kesik=((-.62,.42,.050),(-.38,.60,.060),(-.10,.40,.040),(.14,.68,.066),(.40,.48,.050),(.62,.36,.05)),amb='kartal',ay=.40,am=.155,iplik='#9a2422',camr='#3a0c0d',**YES)
    sadak(K,'sadak',v3(-.110,1.050,-.205),(.42,1.,-.09),.070,.50,12,'Chest',.40,**DERK); sadak(K,'belsadak',v3(-.262,.735,-.055),(-.16,1.,-.24),.046,.32,6,[('Hips',.55),('Thigh.R',.45)],.32,**DERK)
    # --- bel ve etek
    for a in ('altL','altR'): K.etk(a,'zirhli',5,4,A2=True,yog=1.2,taban='deri',yon=1 if a[-1]=='L' else 0,kb=(.004,.0085),dg=(.014,.034),kt='bronz',**DER)
    K.etk('on','kilim',4,2,A2=True,yog=1.3,renk='#6e1618',renk2='#240506',ren=('#b0906a','#c8b8a8'),ip='bronz',mw=.044); ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.095,kat=3.,**KIZ); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.); K.yaprak('tas',KI,.44,1.46,1.030,(.115,.120),biye_=('bronz',.0030),mats=[dict(kb=(0,.005),dg=(.009,.024),**ZD),dict(kb=(0,.005),pr=(.012,.028),**ZDK)],uc=.034,W=wt,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.058,.058,.0080,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.012,.028),kt='bronz',**DERK); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.052,'zirhli','Hips','bronz',yog=2.6,taban='kara',renk='#2c241c',amb=('kartal',0,0,.80),hale=1.05,kt='bronz',al=.0022); KE=Isin([ks]+ET); K.kese('kese',KE,((-.70,1.000,.085,.090),),'kosele','kosele',W=[('Hips',.75),('Thigh.R',.25)]) if 0 else None
    L=[];L2=[] # kemerde kuş kafatasları ve tüyler
    for i,t in enumerate((.52,.70,.90)): r=KE.r([t],[.99])[0]+.030; h_=.93-.035*(i%2); p=v3(sin(t)*r,h_,cos(t)*r); R=don(12,np.degrees(t),0); L+=[tasi(kure((0,0,0),(.021,.020,.026),10,7),R,p),diken(p+R@v3(0,-.004,.018),R@v3(0,-.35,1),.058,.0115,yassi=.8,n=5,egr=R@v3(0,-.012,0)),*[tasi(halka3(.0062,.0024,8,.2),R@don(0,s*70,0),p+R@v3(s*.019,.004,.008)) for s in (1,-1)]]; L2.append(tup(np.array([v3(sin(t)*(r-.005),1.04,cos(t)*(r-.005)),p+v3(0,.018,0)]),[.0026,.0026],5,2))
    wl=[('Hips',.7),('Thigh.L',.3)]; M.ekle('kuskelle',birlestir(L),'kemik',wl,aci=180,yog=1.6,kes=False,**KEM); M.ekle('kuskelleip',birlestir(L2),'kosele',wl,yog=.9,kes=False,**DERK); g=birlestir([tuydemet(v3(sin(t)*.235,.985,cos(t)*.215),(sin(t)*.25,-1,cos(t)*.25),4,.20,.026,rs) for t in (-.60,1.12,-1.05)]); s_=ss(g[0][:,0],-.03,.03); M.ekle('beltuy',g,'tuyok',[('Hips',.7),('Thigh.L',.3*s_),('Thigh.R',.3*(1-s_))],aci=60,yog=1.3,kes=False,renk='#14171b',renk2='#4a1214')
    # --- kol, bacak
    K.kolluk('zirhli',.20,.92,.010,1.02,yog=1.4,biye_=(.0034,'bronz'),kb=(.003,.006),dg=(.012,.028),**ZD); K.kolbant('kolbant',(.32,.56,.80),.015,.0120,**DERK); K.el(1500,.0014,1.2,**DERK); K.eldiven('bronz','bronz',parmak=False)
    K.pant(**YESK); K.konc(aomin=.42,**DER); K.dizlik('zirhli',uc=None,k=1.02,kb=(.002,.005),pr=(.011,.024),**ZDK); K.bacakbant('konckayis',((.17,.01),(.27,-.01),(.37,.01)),.017,**DERK); K.ayak(**DERK); K.ayakbant(((.030,.25),(.088,.0)),.020,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),**ZDK)),toka_='bronz',**DERK)
    # --- yay
    q,C=K.yay(1.0,.0170,'tahta','bronz',('#c8201c','#ffb8a0'),.6,renk='#2c2119',uc='#7a6248'); K.hangi='L'
    for s in (1,-1): i=-1 if s>0 else 0; K.silah('yayuc%d'%s,diken(C[i]-v3(0,0,s*.02),v3(0,0,s)+q*.55,.080,.0110,egr=q*.035,yassi=.7,n=6),'kemik',aci=60,yog=1.3,**KEM); K.silah('yaytuy%d'%s,tuydemet(C[int(31.5+s*25)],q*.5+v3(0,0,-.75),5,.19,.026,rs,.5),'tuyok',aci=60,yog=1.3,renk='#14171b',renk2='#5a1414'); K.silah('yaydis%d'%s,birlestir([diken(C[int(31.5+s*k)],nrm(q+v3(0,0,s*.6)),.046-.008*j_,.0085,egr=v3(0,0,s*.014),yassi=.6,n=4) for j_,k in enumerate((10,15,20))]),'kemik',aci=60,yog=1.2,**KEM)
    K.hangi='R'; K.bitir()
