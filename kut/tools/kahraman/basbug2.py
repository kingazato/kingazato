"""Kül Başbuğu, yeni görünüş denemesi: yanmış bir ordunun başı. Koç boynuzlu kara tolga, bıyıklı tunç savaş maskesi, çatlaklarından kor sızan yanık zırh, kül rengi kürk, pul zırh etek,
ucu tutuşmuş kızıl pelerin ve ağzı kor gibi yanan eğri pala. Renkler eski modelinki (kömür karası, kor turuncusu). Özgün tasarım; simge alev."""
from bey import *
HED=[('macrodetails/asian-male-young',.5),('macrodetails/caucasian-male-young',.5),('macrodetails/universal-male-young-maxmuscle-averageweight',.75),('macrodetails/universal-male-young-maxmuscle-maxweight',.30),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.5),('torso/torso-vshape-incr',.55),('torso/torso-scale-horiz-incr',.60),('torso/torso-scale-depth-incr',.40),('torso/torso-muscle-dorsi-incr',.6),('measure/measure-shoulder-dist-incr',.55),('neck/neck-scale-horiz-incr',.5)]+[(f'armslegs/{q}-upperarm-muscle-incr',.8) for q in 'lr']+[(f'armslegs/{q}-upperarm-scale-horiz-incr',.3) for q in 'lr']+[(f'armslegs/{q}-lowerarm-muscle-incr',.8) for q in 'lr']
K=Bey('basbug2',HED,1.80,53); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
KIZ=dict(renk='#5a1a12',renk2='#1a0605'); KARA=dict(renk='#241d1b',renk2='#0a0707'); DER=dict(renk='#2c1c15',renk2='#0d0705'); DEM=dict(taban='kara',renk='#2a2624',kt='bronz',catr=('#e03208','#ffc050')); KUR=dict(dip='#2a2523',renk='#6a625e',uc='#b8b0aa',kok=.2,tel=16.); KURZ=dict(dip='#2a2523',renk='#4c4643',uc='#77706b',kok=0.,tel=16.); CT=(.19,1.7,22.)
K.k_pant(y0=.35,buyut=.12,buk=.28); K.k_kol(.012,.40,.12); K.k_konc(.40,.09,.12)
y1=lambda u:.012*sin(u*17+.3)+.010*sin(u*37+1.)
K.k_etek('altL',.05,pi+.06,1.045,lambda u:.50+.05*np.cos(u*pi)+y1(u),60,76,.24,.006,.010,4.8,sur=5.); K.k_etek('altR',-.05,-pi-.06,1.045,lambda u:.50+.05*np.cos(u*pi)+y1(u+.4),60,76,.24,.006,.010,4.4,1.,sur=5.)
K.k_etek('on',-.30,.30,1.05,lambda u:.60+.08*(1-np.abs(u*2-1))+y1(u),30,76,.19,.030,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.30)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); K.ark=.30; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    # --- baş: karanlık içinde kor gözler, tunç maske, koç boynuzlu tolga
    K.ickafa(); K.korgoz(.0165,.0020,('#ff3a08','#ffb050'),1.9,.80); K.ismaske(.0085,goz=(.0190,.0078),tur='celik',kt='bronz',renk='#a39a90',cat=(.12,1.4,34.))
    K.tolga(.019,.030,.13,True,4,'kara','bronz',sivri=None,cat=(.22,1.6,30.),renk='#2a2624')
    for q in ('tolga',): pass
    p=np.array(K.tyuz(pi/2-.42,.66,-.006)).ravel(); g,Lb=kocboynuz(K,p,.098,1.22,.120,.041,46,(0,-10,0),50.); M.ekle('kocboynuz',g,'boynuzsu','Head',ikiz=True,aci=180,yog=1.6,boyu=Lb,dip='#1b1310',renk='#4a3a30',uc='#8c7a64',halka=230.,hal=2.2,**zem)
    M.ekle('boynuzdip',tasi(torna([(.050,-.010),(.056,-.002),(.054,.010),(.046,.014)],20),yoneR((1,.55,.25),(0,0,1))@don(90),p),'bronz','Head',ikiz=True,aci=50,yog=1.6,**zem)
    # tepede kıl tuğ
    L=[]; 
    for i in range(26): a=rs.rand()*TAU; q=rs.rand()**.5; o=K.ttep+v3(sin(a)*.012*q,.030,cos(a)*.012*q); l=.24+.12*rs.rand(); P=np.array([o,o+v3(sin(a)*.018,.075,-.02+cos(a)*.018),o+v3(sin(a)*.045,.060,-.085-.02*rs.rand()),o+v3(sin(a)*.060,-.03,-.135-.03*rs.rand()),o+v3(sin(a)*.065+.01*rs.randn(),.02-l,-.150-.03*rs.rand())]); r=.0070*(.7+.5*rs.rand()); L.append(ince_tel(egri(P,14)[0],[r*.6,r,r,r*.8,r*.1],14,4,.55,kay=rs.rand()*5))
    M.ekle('tug',birlestir(L),'sac','Head',aci=180,yog=1.1,golgesiz=1,kes=False,dip='#1a0705',renk='#5c1710',uc='#c4541c',tel=30.); M.ekle('tugdip',tasi(torna([(.024,-.012),(.026,-.002),(.016,.010),(.018,.026),(.022,.040),(.014,.046)],16),None,K.ttep),'bronz','Head',yog=1.4,**zem)
    # --- gövde
    K.kol(1000,.85,**KARA); K.kumas('yelek',1100,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**KARA)
    K.gogus(.028,1.09,1.485,1900,.016,16,.026,biye_=('bronz',.0045),kb=(.002,.0062),dg=(.0125,.0330),am=('alev',0,1.350,.088),hale=1.12,al=.0020,cat=CT,**DEM)
    K.bogazlik(1.462,1.572,(.134,.120),(.098,.104),.004,.030,on=.03,biye_=('bronz',.0040),dg=(.016,.036),cat=(.18,1.4,30.),**DEM)
    GI=Isin([(K.GG[0],ucgen(K.GG[1]))]); K.kayis('capraz',GI,[(-1.65,1.12),(-.9,1.19),(-.25,1.28),(.38,1.40),(.80,1.475),(1.15,1.52)],.050,.0055,.006,60,**DER) if 0 else None
    # --- omuz: sağda üç yaprak, solda alev diliyle yükselen kat kat kalkan
    og=dict(g_=1.38,t0=-.14,ad_=.175,bo=.33,ac=1.34,yu=.056,kub=.90,uc=.090); K.omuz(4,'zirhli',yan=1,ikiz=True,biye_=('bronz',.0042),yog=1.35,kal=.006,nu=22,nv=8,mats=[dict(kb=(0,.009),dg=(.012,.030),cat=CT,**DEM),dict(kb=(0,.006),pr=(.013,.034),cat=(.12,1.6,24.),**DEM)],**og)
    f0=K.omuzyap(0,1.38,-.14,.175,.33,.071,1.34,.090,.056,.90); K.omuzdiken(f0,[(.50,.34,.125,.030,1.6),(.50,.62,.090,.024,1.2),(.24,.62,.080,.020,.9),(.76,.62,.080,.020,.9)],'zirhli',taban='kara',renk='#2a2624',cat=(.24,2.,30.))
    # --- kül rengi kürk ve pelerin
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.048,F,4),F,m)[:2]; Lt=([0,.52,.75,1.1,1.57,2.3,pi,4.0,4.71,5.18,5.53,5.76,TAU],[.004,.01,.07,.075,.075,.17,.20,.17,.075,.075,.07,.01,.004]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.130,.134,.140,.132]),([0,.7,1.57,pi],[1.500,1.520,1.570,1.580]),nv=22,nu=96,pay=.012,kalk=.028,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],22,0).ravel(); fu=fu[(Lk[fu]>.045).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    wk=lambda P:(lambda L:[(k,w*.55) if k!='Chest' else (k,1-.55*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R'))); akis=lambda P,N_:nrm(np.stack([P[:,0]*1.,np.full(len(P),-.85),P[:,2]*1.],1)); K.kurk('kurk',kv,kf,1300,(.080,.135),(.0070,.0115),wk,akis,mat=KUR,zmat=KURZ,sark=.36,egr=-.016,kab=(.26,.30))
    K.pelerindis(Isin([(K.GG[0],ucgen(K.GG[1]))]))
    K.pelerin('pelerin2',2400,kesik=((-.50,.34,.034),(-.30,.48,.044),(-.10,.24,.026),(.10,.44,.040),(.30,.28,.030),(.47,.50,.040)),amb='alev',ay=.60,am=.20,iplik='#8a5a34',camr='#140c0a',yan=1.25,**KIZ)
    # --- etek: pul zırh, ön kilim, yan levhalar
    for a in ('altL','altR'): K.etk(a,'pullu',5,4,A2=True,yog=1.35,yon=1 if a[-1]=='L' else 0,pul=(.026,.044),koyu='#0f0d0d',orta='#37322f',acik='#8f8780',kt='bronz',derir='#2c1c15',derir2='#0d0705',cat=(.08,1.7,22.),catr=('#e03208','#ffc050'))
    K.etk('on','kilim',4,2,A2=True,yog=1.35,renk='#5a1a12',renk2='#1a0605',ren=('#c98a4a','#9a8a7c'),ip='bronz',mw=.048)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.095,kat=2.8,**KIZ); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.42,1.45,1.030,(.125,.130),biye_=('bronz',.0036),mats=[dict(kb=(0,.005),dg=(.008,.024),cat=(.12,1.6,24.),**DEM),dict(kb=(0,.005),pr=(.012,.030),cat=(.14,1.6,24.),**DEM)],uc=.030,W=wt,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.060,.078,.0085,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.014,.036),kt='bronz',**DER); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.076,'zirhli','Hips','bronz',yog=2.8,taban='kara',renk='#2a2624',amb=('alev',0,.02,.80),hale=1.05,kt='bronz',al=.0024,cat=(.20,1.6,40.))
    # --- kol, bacak
    K.kolluk('zirhli',.14,.92,.014,1.04,yog=1.5,biye_=(.0044,'bronz'),kb=(.003,.006),dg=(.012,.030),cat=CT,**DEM); K.el(1500,.0012,1.2,**DER); K.eldiven('kara','bronz',renk='#2a2624',cat=(.2,1.4,40.))
    K.pant(**KARA); K.konc(aomin=.42,**DER); K.dizlik('zirhli',uc='bronz',k=1.06,kb=(.002,.005),pr=(.011,.024),cat=(.2,1.5,30.),**DEM); K.baldirlik('zirhli',biye_=('bronz',),kb=(.003,.006),dg=(.012,.030),cat=CT,**DEM); K.ayak(**DER); K.ayakbant(((.030,.25),(.088,.0)),.022,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),cat=(.2,1.5,30.),**DEM)),toka_='bronz',**DER)
    # --- pala: geniş, eğri, ağzı kor
    K.kabza(-.20,.10,.0170,'#3a1a10','#120604',.034,'bronz'); K.balcak(.115,.130,.0175,.035,'bronz',.024); yr=K.kilic(.10,1.08,.062,.0125,.30,egri_=.20,oluk=.30,tur='kara',kt='bronz',cat=(.46,2.4,17.),catr=('#e63a08','#ffd070'),renk='#2a2624',en_=lambda t:.80+.75*t**1.6); K.yazit(yr,.06,.55,.032,.0086,kt='bronz',guc=1.8)
    K.bitir()
