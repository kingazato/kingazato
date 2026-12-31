"""Barbar, yeni görünüş denemesi: örgülü uzun saç ve halkalı uzun sakal, ayı başlı büyük sol omuzluk, sırttan dolanan ayı kürkü, çıplak sağ kolda aşı boyası koç boynuzu,
kösele yelek, geniş bronz kemer, yan deri etekler, kızıl kilim önlük, kürk ağızlı çizme, buz mavisi Göktürk yazılı çift ağızlı balta. Renkler eski modelinki. Özgün tasarım; simge ayı."""
from giysi import *
HED=[('macrodetails/asian-male-young',.40),('macrodetails/caucasian-male-young',.60),('macrodetails/universal-male-young-maxmuscle-averageweight',1.05),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.75),('head/head-square',.55),('chin/chin-width-incr',.40),('head/head-age-incr',.95),('head/head-fat-decr',.25),('expression/units/caucasian/eyebrows-left-down',.55),('expression/units/caucasian/eyebrows-right-down',.55),('expression/units/caucasian/mouth-depression',.25),('nose/nose-scale-vert-incr',.25),('nose/nose-hump-incr',.35),('torso/torso-vshape-incr',.70),('torso/torso-scale-horiz-incr',.60),('torso/torso-scale-depth-incr',.45),('torso/torso-muscle-pectoral-incr',.8),('torso/torso-muscle-dorsi-incr',.8),('measure/measure-shoulder-dist-incr',.55),('neck/neck-scale-horiz-incr',.55),('neck/neck-scale-depth-incr',.35)]+[(f'armslegs/{q}-upperarm-scale-horiz-incr',.35) for q in 'lr']+[(f'armslegs/{q}-upperarm-scale-depth-incr',.45) for q in 'lr']+[(f'armslegs/{q}-lowerarm-scale-horiz-incr',.25) for q in 'lr']+[(f'cheek/{q}-cheek-bones-incr',.55) for q in 'lr']+[(f'armslegs/{q}-upperarm-shoulder-muscle-incr',.9) for q in 'lr']+[(f'armslegs/{q}-upperarm-muscle-incr',.9) for q in 'lr']+[(f'armslegs/{q}-lowerarm-muscle-incr',.8) for q in 'lr']
K=Kisi('barbar2',HED,1.80,11); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs
KAH=dict(renk='#5b3a24',renk2='#1f110a'); KOY=dict(renk='#38241a',renk2='#130b07'); KIZ=dict(renk='#8e1f20',renk2='#350807'); PAN=dict(renk='#4a3828',renk2='#1d140d'); SAC=dict(dip='#0d0806',renk='#33211a',uc='#7a5740'); KUR=dict(dip='#2a211a',renk='#63523f',uc='#ab9780',kok=.22,tel=16.); KURZ=dict(dip='#2a211a',renk='#54463a',uc='#7a6854',kok=0.,tel=16.); TEN='#b27c58'
K.k_pant(buyut=.10,buk=.25); K.k_govde('yelek',.013,1.0,1.500,-.012,.030,1.10,8,koltuk=1.315)
K.k_konc(.455,.095,.17,rmax=.092)
y1=lambda u:.012*sin(u*19+.3)+.008*sin(u*46+1.)
K.k_etek('on',-.36,.36,1.045,lambda u:.60+.05*(1-np.abs(u*2-1))+y1(u)*.6,30,64,.13,.018,.003,1.2); K.k_etek('arka',pi-.62,pi+.62,1.035,lambda u:.56+y1(u),40,60,.16,.008,.010,3.)
K.k_etek('yanL',.42,2.45,1.045,lambda u:.40-.05*np.abs(u*2-1),48,44,.24,.012,.006,2.,buk=1.6); K.k_etek('yanR',-.42,-2.45,1.045,lambda u:.40-.05*np.abs(u*2-1),48,44,.24,.012,.006,2.,.7,buk=1.6)
if __name__=='__main__':
    H=K.hesap(); GY=K.GY
    # --- baş: yaşlı savaşçı yüzü, sol gözün üstünden inen pençe izi, sakal, saç
    K.bas(2600,2.3,TEN,.95,1.35,-.0045,yanust=-.034,yz=dict(cene=K.GY-.100))
    M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.62,yara=[(.030,GY+.004,.034,.28),(.040,GY-.002,.026,.28)],boyar='#7d1518')
    K.sakal(boy=.185,gen=.046,n=132,kal=.0064,mat=SAC,uc=.40,on=.062,dal=.012,yog=1.15,cek=dict(dip='#0b0705',renk='#1f1410',uc='#2c1d16'))
    c0=v3(0,GY-.120-.045,.118); y=np.linspace(0,1,40); C=np.stack([0*y,c0[1]-.225*y,c0[2]+.030+.036*sin(y*2.2)],1); g,T,sd,nd=orgu3(C,v3(0,0,1),np.interp(y,[0,.12,.75,1.],[.017,.018,.013,.006]),.066,.55,rs=rs); wb=ss(g[0][:,1],1.38,1.52); M.ekle('sakalorgu',g,'sac',[('Head',.35+.65*wb),('Chest',.65-.65*wb)],aci=180,yog=1.2,golgesiz=1,**zem,**SAC)
    L=[tasi(halka3(r,.0085,16),yoneR(T[i],(0,0,1))@don(90),C[i]) for i,r in ((31,.0178),)]; M.ekle('sakalhalka',birlestir(L),'pirinc',[('Head',.5),('Chest',.5)],yog=1.6,**zem)
    ky=K.kubbe(.0115); a_=np.linspace(0,TAU,57); bm=lambda a:.40-.10*(1-np.cos(a))/2; X=np.array([ky(a_,bm(a_)+db,dr) for dr,db in ((-.002,-.105),(.0030,-.100),(.0042,0),(.0030,.100),(-.002,.105))]); w_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[2],axis=0),axis=1))]; g=izgara(X,np.stack(np.broadcast_arrays(np.array([0,.0002,.0125,.0002,0])[:,None],w_[None]),-1)); M.ekle('alinbag',g,'zirhli','Head',aci=60,yog=2.0,taban='deri',kb=(.0,.0022),dg=(.0045,.0125),kt='pirinc',**KOY)
    P0=ky(0.,.40,.0060); K.disk('alintas',P0,nrm(P0-v3(0,GY+.030,.012)),.0205,'zirhli','Head','pirinc',yog=2.6,taban='bronz',amb=('ayi',0,-.02,.80),hale=1.04,kt='altin',al=.0012)
    K.sac(sac0=63.,sak=.72,son=1.33,n=72,hac=.011,mat=SAC,arka=-.150,yan=.95,kal=.0092,yog=1.15,dalga=.010)
    for s in (1,-1): # şakak örgüleri
        P=np.array([(s*.078,GY+.045,.070),(s*.098,GY-.010,.066),(s*.108,GY-.085,.068),(s*.120,GY-.165,.122),(s*.114,GY-.25,.168),(s*.108,GY-.33,.184)]); C,_,_=egri(P,44); g,T,sd,nd=orgu3(C,v3(s,.0,.35),np.interp(np.linspace(0,1,44),[0,.1,.8,1.],[.0095,.0115,.0095,.004]),.046,.55,rs=rs); w=ss(g[0][:,1],1.46,1.58); M.ekle('sakak%d'%s,g,'sac',[('Head',w),('Chest',1-w)],aci=180,yog=1.2,golgesiz=1,**zem,**SAC)
        M.ekle('sakakhalka%d'%s,birlestir([tasi(halka3(.0142,.007,14),yoneR(T[i],(0,0,1))@don(90),C[i]) for i in (18,37)]),'pirinc',[('Head',.4),('Chest',.6)],yog=1.4,**zem)
    # --- gövde: çıplak kollar, kösele yelek, kayışlar
    K.govde(n=5600,yog=1.05,el=True,renk=TEN,boya='barbar',boyar='#7d1518',yara=[(1.33,-.06,.05,.4)])
    K.kabuk('yelek',*K.ag('yelek'),1900,'zirhli',biye_=(.0040,'kosele',KOY),taban='deri',kb=(.004,.007),dg=(.0105,.0265),kt='pirinc',yog=1.35,**KAH)
    YI=Isin([K.ag('yelek')]); BI=Isin([K.ag('yelek'),kes(V+N*.010,F,K.wo('Chest','UpperArm.L','UpperArm.R','Hips')>.6)[:2]])
    # bağcık: yeleğin önü
    yy=np.linspace(1.17,1.42,8); P=[]; Lz=[]
    for i,y in enumerate(yy):
        for s in (1,-1): r=YI.r([.13*s],[y])[0]+.004; P.append((sin(.13*s)*r,y,cos(.13)*r))
    P=np.array(P).reshape(8,2,3); 
    for i in range(7):
        for s in (0,1): a,b=P[i,s],P[i+1,1-s]; m=(a+b)/2+v3(0,0,.006+.002*s); Lz.append(tup(np.stack([a-[0,0,.004],m,b-[0,0,.004]]),.0033,5,6))
    M.ekle('bag',birlestir(Lz),'kosele','Chest',yog=.9,kenar=0,**KOY,**zem); Q=P.reshape(-1,3); M.ekle('bagdelik',percin(Q,np.tile(v3(0,0,1),(16,1)),.0062,8),'pirinc','Chest',yog=.9,**zem)
    KY=[K.kayis('capraz',BI,[(-1.75,1.085),(-.9,1.16),(-.25,1.27),(.38,1.40),(.80,1.475),(1.15,1.52)],.044,.0055,.007,60,**KOY),K.kayis('caprazarka',BI,[(-1.75,1.085),(-2.3,1.17),(-2.9,1.29),(-3.5,1.42),(-3.95,1.50),(-4.3,1.525)],.044,.0055,.007,60,**KOY)]
    Q,T,N_,B,_=KY[0]; i=np.arange(4,58,4); M.ekle('caprazkabara',percin(Q[i]+N_[i]*.0058,N_[i],.0066,8),'pirinc',[('Chest',.8),('Hips',.2)],yog=1.1,**zem); M.ekle('captoka',toka(Q[26]+N_[26]*.0055,T[26],N_[26],B[26],.030,.031,.0040),'pirinc','Chest',yog=1.4,**zem)
    # --- sol omuz: ayı başlı kubbe ve üç yaprak
    CE=dict(taban='kara',renk='#4d525b'); DE=dict(taban='deri',**KOY)
    K.omuz(4,'zirhli',yan=1,biye_=('pirinc',.0040),yog=1.6,kal=.006,nu=24,nv=9,mats=[dict(kb=(0,.010),dg=(.013,.028),**CE),dict(kb=(.0,.006),pr=(.014,.034),**DE),dict(kb=(0,.008),pr=(.015,.032),**CE),dict(kb=(.0,.006),pr=(.014,.034),**DE)],g_=1.30,t0=-.10,ad_=.185,bo=.30,ac=1.32,yu=.050,kub=.90)
    f=K.omuzyap(0,1.30,-.10,.185,.30,.071,1.32,.045,.050,.90); o=np.array(f(np.array([.5]),np.array([.62]))).ravel(); d=nrm(K.EL-K.SH); n_=nrm(np.cross(np.array(f(np.array([.55]),np.array([.55]))).ravel()-np.array(f(np.array([.45]),np.array([.55]))).ravel(),d)); n_=n_ if n_[0]>0 else -n_; Rb=yatik(o,n_); B_=lambda x,y,z:o+Rb@(v3(x,y,z*.86-.004)*1.5)
    A_=Heykel(.008); e_='UpperArm.L'; s_=1.5; R_=lambda *a:tuple(x*s_ for x in a); A_.el(B_(0,.004,.002),R_(.040,.037,.024),e_,R=Rb).el(B_(0,.016,.012),R_(.026,.018,.014),e_,R=Rb).ko(B_(0,-.008,.014),B_(0,-.020,.044),.0215*s_,.0150*s_,e_,1.12,.82).ko(B_(0,.010,.026),B_(0,-.010,.050),.0075*s_,.0065*s_,e_,k=.008).el(B_(0,-.0125,.0560),R_(.0085,.0058,.0055),e_,R=Rb,k=.003).ko(B_(0,-.034,.014),B_(0,-.040,.038),.0135*s_,.0095*s_,e_,1.1,.62,k=.004).ku(B_(0,-.0305,.050),R_(.0125,.0022,.018),e_,r=.0015,k=.003,op=-1,R=Rb)
    for s in (1,-1): A_.el(B_(s*.0285,.0335,-.001),R_(.0118,.0125,.0080),e_,R=Rb,k=.006).el(B_(s*.0290,.0340,.0105),R_(.0066,.0074,.0058),e_,R=Rb,k=.003,op=-1).ko(B_(s*.006,.0135,.0275),B_(s*.024,.0195,.0165),.0050*s_,.0042*s_,e_,k=.005).el(B_(s*.0150,.0085,.0270),R_(.0055,.0032,.0050),e_,(0,0,s*-18),R=Rb,k=.002,op=-1).ko(B_(s*.0075,-.026,.052),B_(s*.0080,-.0385,.0505),.0028*s_,.0006*s_,e_,k=.002).ko(B_(s*.0065,-.037,.046),B_(s*.0070,-.027,.047),.0022*s_,.0005*s_,e_,k=.002)
    for s in (1,-1):
        for (x0,y0),(x1,y1),r0 in (((.034,.006),(.052,-.004),.012),((.032,-.008),(.049,-.026),.012),((.025,-.020),(.038,-.044),.0105),((.014,-.030),(.021,-.055),.0095)): A_.ko(B_(s*x0,y0,.004),B_(s*x1,y1,-.004),r0*s_,.0014*s_,e_,1.,.55,k=.005)
    M.heykel('ayibas',A_,2400,'kurtdokum',hh=.0026,yog=2.4,aci=180); q=len(M.PR[-1]['V']); M.PR[-1]['W']=[('Chest',np.full(q,.42)),('UpperArm.L',np.full(q,.58))]
    # --- ayı kürkü: sırttan sol omuza, sağ omuzun arkasına
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.030,F,4),F,m)[:2]; Lt=([0,.28,.5,.8,1.2,1.8,2.5,pi,3.8,4.25,4.7,5.3,TAU],[.012,.012,.055,.12,.17,.22,.27,.29,.25,.13,.035,.012,.012]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.112,.118,.124,.120]),([0,.7,1.57,pi],[1.510,1.530,1.560,1.565]),nv=26,nu=96,pay=.010,kalk=.024,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],26,0).ravel(); ok=(Lk[fu]>.03).all(1); fu=fu[ok]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    wk=lambda P:(lambda L:[(k,w*(.45 if k!='Chest' else 1.)) if k!='Chest' else (k,1-.45*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R')))
    akis=lambda P,N_:nrm(np.stack([P[:,0]*.9,np.full(len(P),-1.),P[:,2]*.9],1)); K.kurk('kurk',kv,kf,1500,(.070,.115),(.0052,.0088),wk,akis,mat=KUR,zmat=KURZ,sark=.42,egr=-.018,kab=(.30,.32),maske=lambda C,N_:1-.92*((C[:,0]>.200)&(C[:,1]>1.28)))
    # --- kollar: sol önkolda bronz işli kolluk, sağda çapraz sarım; avuçlar sarılı
    K.kolluk('zirhli',.24,.90,.005,1.,yog=1.5,biye_=(.0040,'pirinc'),taban='deri',kb=(.004,.007),dg=(.012,.030),kt='pirinc',**KAH); K.kolbant('kolbant',(.42,.62),.018,.0095,**KOY); K.elsar(renk='#4b3022',renk2='#170d08')
    db,da,EL,SH,Rk,av=K.db,K.da,K.EL,K.SH,K.Rk,K.av; Ra=yoneR(da,(0,0,1)); LI=Isin([(V,ucg(F))]); 
    q=[]; 
    for y0 in (.40,.455): a=np.linspace(0,TAU,25); r=np.array([K_ for K_ in np.full(25,.0)]); c=SH+da*(y0/.62*np.linalg.norm(EL-SH)); d_=np.outer(cos(a),Ra[:,0])+np.outer(sin(a),Ra[:,1]); hh=[LI.T.ray_cast(Vector(c+p*.12),Vector(-p),.12) for p in d_]; r=gf(np.array([.12-h[3] if h[0] is not None else .05 for h in hh])[:-1],1.5,mode='wrap'); r=np.r_[r,r[0]]+.0048; p=c+d_*r[:,None]; T=nrm(np.gradient(p,axis=0)); T[0]=T[-1]=nrm(p[1]-p[-2]); q.append(serit(p,d_,np.cross(d_,T),.024,.0040))
    gb=birlestir(q); M.ekle('pazibant',gb,'bant','UpperArm.L',ikiz=True,aci=50,yog=1.3,taban='kosele',yari=.012,desen='zikzak',kt='pirinc',kenar=0,**KOY)
    # --- bel: kızıl kuşak, enli bronz kemer, ayı tokası, etekler
    K.etk('on','kilim',4,2,A2=True,yog=1.35,renk2='#350807',renk='#8e1f20',ren=('#c99a52','#d8c9ab'),ip='pirinc',mw=.046); K.etk('arka',yog=.8,bant=(.008,.024,'pirinc'),**KIZ)
    for a_ in ('yanL','yanR'): K.etk(a_,'zirhli',4,3,yog=1.25,taban='deri',kb=(.004,.0075),pr=(.0165,.036),pl=(.026,.048),kt='pirinc',yon=1 if a_[-1]=='L' else 0,**KAH)
    KB=Isin([K.ag('yelek'),K.belv,*[(H[q],ucgen(K.IS[q][1])) for q in ('on','arka','yanL','yanR')]]); ks=K.kusak(KB,1.020,.120,kat=3.6,**KIZ); KI=Isin([ks]); Q,T,N_,B=K.kemer(KI,1.078,.074,.0065,.004,eg=lambda t:.004*cos(t),mat='zirhli',taban='deri',kb=(.004,.0075),dg=(.012,.034),kt='pirinc',**KOY); i=[k for k in range(1,56) if abs(k-28)>6 and k%5==0]
    for k in i[:]: M.ekle('kemerlevha%d'%k,tasi(pahli((.013,.030,.004),.003),np.stack([T[k],B[k],N_[k]],1),Q[k]+N_[k]*.0085),'pirinc','Hips',aci=50,yog=1.1,**zem)
    K.disk('toka',Q[28]+N_[28]*.010,N_[28],.052,'zirhli','Hips','pirinc',yog=3.0,taban='bronz',amb=('ayi',0,-.02,.80),hale=1.04,kt='altin',al=.0016)
    # asılı madalyonlar ve ayı pençeleri
    L=[]; Lk=[]
    for k,(a0,l) in enumerate(((.62,.115),(.80,.135),(.98,.105))): r=KI.r([a0],[1.03])[0]+.014; o=v3(sin(a0)*r,1.025,cos(a0)*r); o2=o+v3(sin(a0)*.030,-l,cos(a0)*.030); Lk.append(tup(np.stack([o,(o+o2)/2+v3(sin(a0),0,cos(a0))*.006,o2]),.0032,5,6)); R=yatik(o2,v3(sin(a0),0,cos(a0))); L.append(boynuz([o2+v3(0,.004,0),o2+R@v3(0,-.024,.006),o2+R@v3(.004,-.046,.002),o2+R@v3(.010,-.062,-.010)],[.0088,.0085,.0055,.0006],7,8))
    wt=[('Hips',.55),('Thigh.L',.45)]; M.ekle('pencebag',birlestir(Lk),'kosele',wt,kenar=0,yog=.8,**KOY,**zem); M.ekle('pence',birlestir(L),'boynuzsu',wt,yog=1.3,boyu=.066,dip='#1d1511',renk='#8a765a',uc='#d8c6a2',**zem)
    KE=Isin([ks]+[(H[q],ucgen(K.IS[q][1])) for q in ('yanL','yanR')]); K.kese('kese',KE,[(-.92,.985,.032,.036)],KOY,KAH)
    # --- bacak: pantolon, çizme, kızıl sarım, kürk ağız, dizlik
    K.pant(renk='#4a3828',renk2='#1d140d'); K.konc(**KAH); KZ=K.koncyuz()
    def rk(t,an): return np.array([max(KZ.r([a],[K.bmer(.40-.26*t0)[1]],K.bmer(.40-.26*t0)[2],K.bmer(.40-.26*t0)[0],.07)[0] for _ in (0,)) for t0,a in zip(np.broadcast_to(t,np.shape(an)),np.atleast_1d(an))])
    K.sarim('sarim',.04,.98,lambda t:K.bmer(.40-.26*t),np.stack([v3(1,0,0),v3(0,0,1),v3(0,-1,0)],1),rk,3.1,.0034,.024,'dokuma','Shin.L',cap=True,yog=1.,**{**KIZ,'renk':'#7d1c1d'})
    K.bacakbant('cizmebant',((.170,.004),(.305,-.004)),.024,**KOY)
    yk=np.linspace(.485,.415,6); th=np.linspace(0,TAU,37); X=np.stack([np.stack([c[0]+sin(th)*r,np.full(37,y),c[2]+cos(th)*r],1) for y in yk for c in (K.bmer(y),) for r in (gf(np.minimum(KZ.r(th,np.full(37,min(y,.44)),c[2],c[0],.075),.09)[:-1],1,mode='wrap')[np.r_[0:36,0]]+.006,)]); g=izgara(X); K.kurk('cizmekurk',g[0],g[1],250,(.050,.078),(.0058,.0095),'Shin.L',lambda P,N_:np.tile(v3(0,-1,0),(len(P),1)),mat=KUR,zmat=KURZ,kab=(.45,.35)); [q.update(ikiz=True) for q in M.PR[-2:]]
    K.dizlik('zirhli',uc=None,k=.98,taban='deri',kb=(.004,.0075),pr=(.018,.034),**KOY); K.ayak(**KAH); K.ayakbant(((.030,.25),(.088,.0)),.020,burun=('zirhli',dict(taban='deri',kb=(.003,.006),pr=(.012,.022),**KOY)),**KOY)
    # --- balta: çift ağızlı, düğüm işlemeli, buz mavisi yazılı
    BO,UST=-.47,.80; zb=.66; ek=dict(yog=1.5)
    P=np.array([(0,0,BO),(0,.002,-.2),(0,-.001,.1),(0,0,.45),(0,0,UST)]); g=tup(P,[.0165,.0155,.0150,.0165,.0175],12,40,b0=(0,1,0)); K.silah('sap',g,'tahta',yog=1.1,renk='#5e3d24',uc='#a37a4e')
    def agiz(yn):
        def yz(s): # yarım ağız: v 0 kökte, 1 keskin kenarda
            u=np.linspace(-1,1,25); v=np.linspace(0,1,13)[:,None]; h=np.interp(v,[0,.18,.45,.75,1],[.062,.052,.075,.128,.176]); ho=np.interp(v,[0,.3,1],[0,.006,-.018]); x=.012+.208*v*(1-.20*np.abs(u)**2.2*v)+0*u; z=zb+ho+u*h*(1+.10*(u<0)*v); t=.0165*(1-v)**.75*(1-.25*np.abs(u)**3)+.0052*(v<.97)*(1-.5*v)+.0004; Lx=.220*(1-v)+0*u; b_=u*.18*(.5+.5*v)+.2; return np.stack([x*yn,s*t,z],-1),np.stack([Lx,b_+0*x],-1)
        (a,A),(b,B2)=yz(1),yz(-1); return birlestir([izgara(a,A),izgara(b,B2,True),izgara(np.stack([a[0],b[0]]),np.stack([A[0],A[0]])),izgara(np.stack([a[:,0],b[:,0]]),np.stack([A[:,0]*0+.02,A[:,0]*0+.02])),izgara(np.stack([a[:,-1],b[:,-1]]),np.stack([A[:,-1]*0+.02,A[:,-1]*0+.02]))])
    for k,yn in enumerate((1,-1)): K.silah('agiz%d'%k,agiz(yn),'zirhli',aci=35,yog=2.6,taban='celik',renk='#7d8792',kb=(.030,.0335),yz_=(.047,.044),dg=(.104,.140),kt='pirinc',isi=('#1f9fe8','#7fdcff'),guc=.95,al=.0012)
    K.silah('gobek',birlestir([pahli((.032,.026,.070),.010,(0,0,zb)),tasi(torna([(.024,-.115),(.028,-.108),(.024,-.095),(.0225,-.080)],16),don(90),(0,0,zb)),tasi(torna([(.0225,.075),(.027,.086),(.023,.100),(.019,.112),(.0001,.114)],16),don(90),(0,0,zb))]),'zirhli',aci=50,yog=2.,taban='bronz',kb=(.0,.0))
    for s in (1,-1): K.silah('gobekayi%d'%s,(*tasi((lambda g:(g[0],g[1]))(torna([(.027,0),(.024,.006),(.012,.0095),(.0001,.0105)],22)),don(0 if s>0 else 180),(0,s*.0245,zb)),(lambda g:np.stack([g[0][:,2]/.027*1.,g[0][:,0]/.027*s],1))(torna([(.027,0),(.024,.006),(.012,.0095),(.0001,.0105)],22))),'zirhli',yog=2.8,taban='bronz',amb=('ayi',0,0,.82),hale=1.05,kt='altin')
    K.silah('tepe',boynuz([(0,0,UST-.03),(0,0,UST+.03),(0,0,UST+.10)],[.016,.013,.0008],8,8,b0=(0,1,0)),'karacelik',yog=1.2); a=np.linspace(0,TAU*9,118); K.silah('sargi',serit(np.stack([sin(a)*.0172,cos(a)*.0172,np.linspace(-.12,.13,118)],1),np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(118,1)),.024,.0030),'kosele',aci=60,yog=1.,renk='#6b2420',renk2='#260a08'); K.silah('topuz',tasi(torna([(.017,.05),(.022,.040),(.020,.026),(.026,.012),(.027,-.004),(.018,-.020),(.0001,-.026)],16),don(90),(0,0,BO)),'pirinc',yog=1.5)
    L=[tel(v3(sin(q)*.017,cos(q)*.017,zb-.10-.012*rs.rand()),nrm(v3(sin(q)*.5,cos(q)*.5,-1)+rs.randn(3)*.15),v3(sin(q),cos(q),0),.075+.035*rs.rand(),.0050,.0,3,.010) for q in rs.rand(90)*TAU]; K.silah('baltakurk',birlestir(L),'kil',aci=180,yog=.8,**KUR)
    K.bitir()
