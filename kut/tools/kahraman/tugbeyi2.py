"""Kızıl Tuğbeyi, yeni görünüş denemesi: kurumuş kan renginde pul zırhlı, sancağı uğruna ölmüş ama düşmemiş bir tuğ beyi. Dişlerini gösteren kararmış tunç yüz, kaşında dikenli tolga ve kızıl sorguç,
sırtında kurukafa boncuklu iki at kuyruğu tuğ, kopmuş zincirler, kırık oklar saplı güneş kalkanı, tırtıklı eğri kılıç. Renkler eski modelinki (kızıl, çelik, altın). Özgün tasarım; simge tuğ."""
from bey import *
from dev import kelle_
HED=[('macrodetails/asian-male-young',.7),('macrodetails/caucasian-male-young',.3),('macrodetails/universal-male-young-maxmuscle-averageweight',.90),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.6),('torso/torso-vshape-incr',.55),('torso/torso-scale-horiz-incr',.50),('torso/torso-scale-depth-incr',.30),('measure/measure-shoulder-dist-incr',.55),('armslegs/upperlegs-height-incr',.15),('armslegs/lowerlegs-height-incr',.15)]
K=Bey('tugbeyi2',HED,1.80,71); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
KIZ=dict(renk='#581010',renk2='#190304'); KOY=dict(renk='#3a0c0d',renk2='#100304'); DER=dict(renk='#33201a',renk2='#0f0706'); DEM=dict(taban='celik',renk='#6a6664',kt='altin'); KIP=dict(taban='kara',renk='#4a1010',kt='altin'); ALT=dict(taban='bronz',renk='#8a6428',kt='altin')
KUR=dict(dip='#170808',renk='#3d1413',uc='#7c2a22',kok=.1,tel=16.); KURZ=dict(dip='#170808',renk='#2c0f0e',uc='#4c1a18',kok=0.,tel=16.); KIL=dict(dip='#2a0506',renk='#7e1415',uc='#c23a28',tel=26.); CT=(.10,2.0,26.)
K.k_pant(y0=.35,buyut=.12,buk=.28); K.k_kol(.012,.40,.12); K.k_konc(.40,.09,.12)
y1=lambda u:.012*sin(u*17+.3)+.012*sin(u*41+1.)
K.k_etek('altL',.05,pi+.06,1.045,lambda u:.60+.04*np.cos(u*pi)+y1(u),60,80,.24,.006,.010,4.8,sur=5.); K.k_etek('altR',-.05,-pi-.06,1.045,lambda u:.60+.04*np.cos(u*pi)+y1(u+.4),60,80,.24,.006,.010,4.4,1.,sur=5.)
K.k_etek('on',-.28,.28,1.05,lambda u:.72+.07*(1-np.abs(u*2-1))+y1(u),30,84,.19,.030,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.32)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); K.ark=.30; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    # --- baş: kararmış tunç yüz, açık ağızda diş sırası, dikenli tolga, kızıl sorguç
    K.ickafa(renk='#0c0505'); K.korgoz(.0155,.0010,('#ff1c08','#ff8a3c'),1.9,.80); K.ismaske(.0085,goz=(.0190,.0070),agiz=(.030,.0125,.004),tur='eskialtin',kt='bronz',cat=(.06,1.4,40.),kas='kizgin'); yz=K.maskz
    L=[]
    for sg,y0,b in ((1,GY-.0655,.0125),(-1,GY-.0870,-.0115)):
        for i,x in enumerate(np.linspace(-.024,.024,7)): iri=1.45 if i in(1,5) else 1.; p=yz(x,y0+(x/.030)**2*.004,-.0035); L.append(diken(p,(0,-1. if b>0 else 1.,.10),abs(b)*iri,.0038,n=4,yassi=.75,seg=6))
    M.ekle('maskedis',birlestir(L),'kemik','Head',aci=60,yog=1.8,renk='#d8c8a2',dip='#6a4a2c',**zem)
    K.tolga(.019,.050,.13,True,6,'kara','altin',sivri=None,cat=(.16,1.8,34.),renk='#4a4442')
    L=[]
    for a,b,bo,r_ in [(0,.30,.105,.0135)]+[(s*q,.30,bb,rr) for s in (1,-1) for q,bb,rr in ((.42,.085,.0115),(.84,.070,.0105),(1.26,.060,.0095),(1.75,.050,.0085),(2.3,.045,.0080))]: p=K.tyuz(a,b,.004); L.append(diken(p,(sin(a)*.75,.80,cos(a)*.75),bo,r_,egr=v3(0,.020,0),yassi=.65,n=7,seg=8))
    M.ekle('tolgadiken',birlestir(L),'zirhli','Head',aci=60,yog=1.6,taban='kara',renk='#4a4442',cat=(.05,1.6,34.),kt='altin',**zem)
    K.pece(alt=1.440,a0=1.02)
    L=[]
    for i in range(34): a=rs.rand()*TAU; q=rs.rand()**.5; o=K.ttep+v3(sin(a)*.012*q,.050,cos(a)*.012*q); l=.30+.16*rs.rand(); P=np.array([o,o+v3(sin(a)*.018,.085,-.02+cos(a)*.018),o+v3(sin(a)*.050,.070,-.095-.02*rs.rand()),o+v3(sin(a)*.066,-.03,-.155-.03*rs.rand()),o+v3(sin(a)*.072+.012*rs.randn(),.02-l,-.175-.03*rs.rand())]); r=.0078*(.7+.5*rs.rand()); L.append(ince_tel(egri(P,14)[0],[r*.6,r,r,r*.8,r*.1],14,4,.55,kay=rs.rand()*5))
    M.kemik('Sorguc','Head',K.ttep+v3(0,.10,-.08),K.ttep+v3(0,-.24,-.18)); g=birlestir(L); w=ss(g[0][:,1],K.ttep[1]+.08,K.ttep[1]-.12)*(g[0][:,2]<K.ttep[2]-.06); M.ekle('sorguc',g,'sac',[('Head',1-w),('Sorguc',w)],aci=180,yog=1.1,golgesiz=1,kes=False,**KIL)
    M.ekle('sorgucdip',tasi(torna([(.030,-.014),(.033,-.003),(.020,.012),(.014,.022),(.024,.032),(.026,.044),(.014,.056)],18),None,K.ttep),'altin','Head',yog=1.5,**zem)
    # --- gövde: kan kızılı pul zırh göğüs, ortada tuğ simgesi, çapraz kayış ve zincir
    K.kol(1000,.85,**KOY); K.kumas('yelek',1100,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**KOY)
    K.gogus(.028,1.09,1.485,1900,.016,16,.026,biye_=('altin',.0044),kb=(.002,.0062),dg=(.0125,.0330),am=('tug',0,1.335,.082),hale=1.12,al=.0020,cat=CT,**KIP)
    K.bogazlik(1.462,1.580,(.134,.120),(.100,.106),.004,.034,on=.03,biye_=('altin',.0038),dg=(.016,.036),cat=CT,**DEM); GI=Isin([(K.GG[0],ucgen(K.GG[1]))])
    K.kayis('capraz',GI,[(-1.60,1.13),(-.95,1.19),(-.40,1.262),(.40,1.395),(.85,1.470),(1.2,1.50)],.044,yari=.022,kal=.0050,pay=.006,n=56,W='Chest',mat='bant',taban='kosele',desen='dugum',kt='altin',**DER)
    # iki kat zincir: omuzdan bele, biri kopuk
    zy=lambda T_,Y_,pay=.016:np.array([v3(sin(t)*(GI.r([t],[y])[0]+pay),y,cos(t)*(GI.r([t],[y])[0]+pay)) for t,y in zip(T_,Y_)])
    Z=[(np.linspace(.92,-.80,9),1.452-.02*np.linspace(0,1,9)-.155*np.sin(np.linspace(0,pi,9))),(np.linspace(.86,-.74,9),1.440-.02*np.linspace(0,1,9)-.225*np.sin(np.linspace(0,pi,9)))]
    M.ekle('zincir',birlestir([zincir(egri(zy(*q),60)[0],.0095,24+5*i,.24) for i,q in enumerate(Z)]),'zirhli','Chest',aci=70,yog=1.2,taban='kara',renk='#6a5f58',**zem)
    # --- omuz: dört yaprak ve boynuz dikenler; solda kurukafa
    og=dict(g_=1.40,t0=-.14,ad_=.160,bo=.32,ac=1.36,yu=.060,kub=.92,uc=.080); K.omuz(5,'zirhli',yan=1,ikiz=True,biye_=('altin',.0038),yog=1.35,kal=.006,nu=22,nv=8,mats=[dict(kb=(0,.009),dg=(.012,.030),cat=CT,**DEM),dict(kb=(0,.006),pr=(.013,.034),cat=CT,**KIP)],**og)
    f0=K.omuzyap(0,1.40,-.14,.160,.32,.071,1.36,.080,.060,.92); K.omuzdiken(f0,[(.50,.30,.170,.0230,1.3),(.34,.46,.120,.0185,1.1),(.66,.46,.120,.0185,1.1),(.20,.64,.085,.0150,.8),(.80,.64,.085,.0150,.8)],'zirhli',taban='kara',renk='#4a4442',cat=(.05,1.6,34.))
    # --- kürk yaka
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.048,F,4),F,m)[:2]; Lt=([0,.62,.85,1.2,1.57,2.3,pi,4.0,4.71,5.08,5.43,5.66,TAU],[.004,.01,.05,.075,.085,.17,.20,.17,.085,.075,.05,.01,.004]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.130,.134,.140,.132]),([0,.7,1.57,pi],[1.500,1.520,1.570,1.580]),nv=22,nu=96,pay=.012,kalk=.028,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],22,0).ravel(); fu=fu[(Lk[fu]>.045).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    wk=lambda P:(lambda L:[(k,w*.55) if k!='Chest' else (k,1-.55*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R'))); K.kurk('kurk',kv,kf,1100,(.080,.140),(.0070,.0115),wk,lambda P,N_:nrm(np.stack([P[:,0]*1.,np.full(len(P),-.85),P[:,2]*1.],1)),mat=KUR,zmat=KURZ,sark=.36,egr=-.016,kab=(.26,.30))
    # --- sırtta iki tuğ: at kuyruğu, altın hilalli baş, kurukafa, kopuk bağ
    P0,P1=v3(.115,1.05,-.225),v3(.385,2.44,-.330); dt=nrm(P1-P0); at_=lambda t:P0+(P1-P0)*t; R=yoneR(dt,(0,0,1))@don(90); u_=np.linspace(0,1,24)
    g=tup(np.stack([at_(t) for t in u_]),.0155*(1+.05*sin(u_*47)+.04*sin(u_*29+1)),9,None); M.ekle('tugdirek',g,'tahta','Chest',ikiz=True,aci=180,yog=1.1,renk='#4a2c1c',uc='#7a5436')
    tp=lambda pr,t,n=18:tasi(torna(pr,n),R,at_(t)); M.ekle('tugbas',birlestir([tp([(.0135,-.03),(.030,-.022),(.056,.0),(.060,.018),(.042,.034),(.020,.046),(.016,.06)],.74),tp([(.012,-.02),(.030,.0),(.034,.02),(.022,.05),(.010,.07),(.004,.13),(.0001,.22)],.985),tp([(.014,-.016),(.024,-.004),(.024,.004),(.014,.016)],.30,12),tp([(.014,-.016),(.024,-.004),(.024,.004),(.014,.016)],.06,12)]+[tasi(boynuz([(0,0,0),(s*.065,.02,0),(s*.095,.085,0),(s*.066,.160,0)],[.012,.014,.011,.002],8,12),yoneR((0,0,1.),dt),at_(.985)) for s in (1,-1)]),'altin','Chest',ikiz=True,aci=50,yog=1.4,**zem)
    L=[]; ba=at_(.735); M.kemik('Tug.L','Chest',ba,ba+v3(.03,-.48,-.05)); M.kemik('Tug.R','Chest',ba*[-1,1,1],(ba+v3(.03,-.48,-.05))*[-1,1,1])
    for i in range(40): a=TAU*i/40*3.03+rs.rand(); q=.35+.65*(i%3)/2; ra=R@v3(cos(a),0,sin(a)); o=ba+ra*.050*q; l=.46+.20*rs.rand(); P=np.array([o,o+ra*.030+v3(0,-.03,0),o+ra*.052+v3(.01,-l*.45,-.02),o+ra*.040+v3(.02+.012*rs.randn(),-l,-.03+.012*rs.randn())]); r=.0140*(.7+.5*rs.rand()); L.append(ince_tel(egri(P,9)[0],[r*.6,r,r,r*.8,r*.1],9,4,.50,kay=rs.rand()*5))
    g=birlestir(L); w=ss(g[0][:,1],ba[1]-.02,ba[1]-.26); M.ekle('tugkil',g,'sac',[('Chest',1-w),('Tug.L',w)],ikiz=True,aci=180,yog=1.,golgesiz=1,kes=False,**KIL)
    for s in (1,-1): c=at_(.885)*v3(s,1,1)+v3(0,.0,.004); e='.L' if s>0 else '.R'; kelle_(M,'tugkelle'+e,c,don(14,s*16,-s*10),1.0,'Chest',520)
    M.ekle('tugbag',birlestir([tasi(halka3(.021,.0068,12,.2),R,at_(t)) for t in (.555,.570,.612,.64)]),'kosele','Chest',ikiz=True,aci=70,yog=1.,renk='#6a4a30',renk2='#241409')
    # kopuk zincir uçları tuğlardan sarkar
    L=[]; 
    for t,l in ((.44,.30),(.47,.17)): o=at_(t)+v3(0,0,-.022); L.append(zincir(egri(np.array([o,o+v3(.012,-l*.4,-.014),o+v3(.02,-l,-.012)]),30)[0],.0110,int(l/.018),.24))
    g=birlestir(L); M.ekle('tugzincir',g,'zirhli','Chest',ikiz=True,aci=70,yog=1.1,taban='kara',renk='#6a5f58',**zem)
    # --- pelerin: parça parça kan kızılı
    K.pelerindis(Isin([(K.GG[0],ucgen(K.GG[1]))]))
    K.pelerin('pelerin2',2400,kesik=((-.50,.38,.040),(-.32,.52,.050),(-.12,.28,.030),(.08,.48,.046),(.28,.32,.034),(.46,.55,.044)),amb='tug',ay=.60,am=.21,iplik='#7c4a24',camr='#140708',**KIZ)
    # --- etek: kızıl pul, ön kilim, dört kat levha
    for a in ('altL','altR'): K.etk(a,'pullu',5,4,A2=True,yog=1.35,yon=1 if a[-1]=='L' else 0,pul=(.026,.044),koyu='#120505',orta='#4a1212',acik='#9c4a38',kt='altin',derir='#33201a',derir2='#0f0706',cat=(.05,1.9,24.))
    K.etk('on','kilim',4,2,A2=True,yog=1.35,renk='#6a1212',renk2='#1f0405',ren=('#c98f3e','#b8aca0'),ip='altin',mw=.046)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.095,kat=2.8,**KIZ); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.42,1.50,1.030,(.110,.112,.118),biye_=('altin',.0032),mats=[dict(kb=(0,.005),dg=(.008,.024),cat=CT,**KIP),dict(kb=(0,.005),pr=(.012,.030),cat=CT,**DEM)],uc=.030,W=wt,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.060,.078,.0085,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.014,.036),kt='altin',**DER); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.074,'zirhli','Hips','altin',yog=2.8,taban='kara',renk='#5a1413',amb=('tug',0,-.02,.80),hale=1.05,kt='altin',al=.0024)
    # kemerde küçük kurukafalar ve zincir sarkıtları
    KE=Isin([ks]+ET); LZ=[]
    for i,t in enumerate((.60,-.60)): r=KE.r([t],[.985])[0]+.030; kelle_(M,'kemerkelle%d'%i,(sin(t)*(r+.012),.972,cos(t)*(r+.012)),don(6,np.degrees(t),0),.66,'Hips',380)
    for t0,t1,d in ((.34,.60,.05),(.60,1.25,.09),(-.34,-.60,.05),(-.60,-1.25,.09)): t=np.linspace(t0,t1,8); y=1.012-d*np.sin(np.linspace(0,pi,8)); r=np.array([KE.r([a],[b])[0] for a,b in zip(t,y)])+.020; LZ.append(zincir(egri(np.stack([sin(t)*r,y,cos(t)*r],1),30)[0],.0085,int(8+abs(t1-t0)*18),.24))
    M.ekle('kemerzincir',birlestir(LZ),'zirhli','Hips',aci=70,yog=1.1,taban='kara',renk='#6a5f58',**zem)
    # --- kol, bacak
    K.kolluk('zirhli',.14,.92,.014,1.04,yog=1.5,biye_=(.0040,'altin'),kb=(.003,.006),dg=(.012,.030),cat=CT,**KIP); K.el(1500,.0012,1.2,**DER); K.eldiven('kara','altin',renk='#5a5350',cat=(.2,1.4,40.))
    K.pant(**KOY); K.konc(aomin=.42,**DER); K.dizlik('zirhli',uc='altin',k=1.06,kb=(.002,.005),pr=(.011,.024),cat=CT,**DEM); K.baldirlik('zirhli',biye_=('altin',),kb=(.003,.006),dg=(.012,.030),cat=CT,**KIP); K.ayak(**DER); K.ayakbant(((.030,.25),(.088,.0)),.022,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),cat=CT,**DEM)),toka_='altin',**DER)
    # --- eğri kılıç: sırtı tırtıklı, oluğu yazılı
    K.kabza(-.19,.09,.0160,'#3a1210','#140404',.032,'altin'); K.balcak(.105,.120,.0160,.040,'altin',.022); yr=K.kilic(.09,1.06,.050,.0110,.26,egri_=.24,oluk=.30,tur='celik',kt='altin',cat=(.10,2.4,22.),renk='#8a8583',en_=lambda t:.82+.62*np.exp(-((t-.74)/.20)**2)); K.yazit(yr,.06,.52,.028,.0080,isi=('#c01808','#ff9a50'),kt='altin',guc=1.2)
    # --- kalkan: kızıl güneş, ortada diken, saplı oklar
    EL,WR=K.EL,K.WR; db=nrm(WR-EL); Lf=np.linalg.norm(WR-EL); no=nrm(v3(1,.0,.42)-db*(v3(1,.0,.42)@db)); yk=nrm(v3(0,1,0)-no*no[1]); RS=np.stack([np.cross(yk,no),yk,no],1); so=EL+db*.60*Lf+no*.092; rk=.335; kz=lambda r:.058*(1-(r/rk)**2); W_='Forearm.L'
    a=np.linspace(0,TAU,65)[None]; q=np.linspace(0,1,8)[:,None]; cen=1-np.where(np.abs(((a+.35)%TAU)-2.2)<.16,.10*(1-np.abs(((a+.35)%TAU)-2.2)/.16),0)-np.where(np.abs(((a)%TAU)-5.1)<.10,.07*(1-np.abs((a%TAU)-5.1)/.10),0); rr=rk*q*cen; X=np.stack([sin(a)*rr,cos(a)*rr,kz(rr)+.004*np.cos(a*16)*ss(q,.35,.55)*ss(q,.95,.80)],-1); g=izgara(X,X[...,:2]/rk,ters=True); gg=tasi(g,RS,so); 
    if ((vnor(gg[0],gg[1])@no).mean()<0): g=(g[0],g[1][:,::-1],g[2])
    M.ekle('kalkan',kalin(tasi((g[0],g[1],g[2]),RS,so),.010),'zirhli',W_,grup=1,aci=60,yog=1.35,ab=1,amb=('tug',0,0,.52),hale=1.30,cat=(.14,2.,26.),al=.0030,**KIP,**zem)
    e=np.linspace(0,TAU,65); ce=cen[0]; P=np.stack([sin(e)*rk*ce,cos(e)*rk*ce,0*e+.002],1)[:-1]; M.ekle('kalkancember',tasi(tup(np.r_[P,P[:1]],[.0115],8,None),RS,so),'zirhli',W_,grup=1,aci=180,yog=1.,taban='kara',renk='#5a5350',cat=(.2,2.,26.),kt='altin',**zem)
    a_=np.arange(16)*TAU/16; k_=np.interp(a_,e,ce); P=np.stack([sin(a_)*rk*.90*k_,cos(a_)*rk*.90*k_,kz(rk*.90)+0*a_+.002],1); M.ekle('kalkanpercin',tasi(percin(P,np.stack([sin(a_)*.3,cos(a_)*.3,0*a_+1],1)/1.044,.0105,8),RS,so),'altin',W_,grup=1,yog=1.,**zem)
    M.ekle('kalkandiken',tasi(birlestir([diken((0,0,.050),(0,0,1),.120,.026,n=10,seg=8)]+[diken((sin(t)*rk*.96,cos(t)*rk*.96,.0),(sin(t),cos(t),.15),.065,.0150,n=7,yassi=.5,seg=5) for t in np.arange(8)*TAU/8+.39]),RS,so),'zirhli',W_,grup=1,aci=60,yog=1.3,taban='kara',renk='#4a4442',cat=(.05,1.6,34.),kt='altin',**zem)
    G=[];TU=[]
    for x,y,d,b in ((.12,.09,(.35,.42,1.),.34),(-.13,-.11,(-.15,.55,1.),.27),(.02,-.19,(.30,-.05,1.),.16)): o=so+RS@v3(x,y,kz(np.hypot(x,y))-.01); g1,g2=ok_(o,RS@nrm(v3(*d)),b); G.append(g1); (b>.2) and TU.append(g2)
    M.ekle('saplok',birlestir(G),'tahta',W_,grup=1,aci=180,yog=1.,renk='#5a3a22',uc='#8a6a44'); M.ekle('saploktuy',birlestir(TU),'tuyok',W_,grup=1,aci=20,yog=1.3,kes=False,renk='#c8bca8',renk2='#2a1412')
    K.bitir()
