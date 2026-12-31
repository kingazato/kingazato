"""Erlik Han, yeni görünüş denemesi: yer altının hanı. Kara demir taç, iki yana açılan boğa boynuzları, kül rengi yaşlı yüz, göğse inen kara sakal, gümüş işlemeli kara göğüslük,
dikenli omuz yaprakları, pul zırh ve uzun kara cübbe, ucu için için yanan yırtık pelerin, kızgın yazılı kara kılıç. Özgün tasarım; simge kara boğa."""
from bey import *
HED=[('macrodetails/asian-male-old',.45),('macrodetails/caucasian-male-old',.55),('macrodetails/universal-male-young-maxmuscle-averageweight',.85),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.6),('head/head-age-incr',.45),('head/head-rectangular',.35),('nose/nose-hump-incr',.55),('nose/nose-scale-vert-incr',.35),('torso/torso-vshape-incr',.45),('torso/torso-scale-horiz-incr',.35),('measure/measure-shoulder-dist-incr',.45),('armslegs/upperlegs-height-incr',.45),('armslegs/lowerlegs-height-incr',.45),('expression/units/caucasian/eyebrows-left-down',.75),('expression/units/caucasian/eyebrows-right-down',.75),('expression/units/caucasian/mouth-depression',.4)]+[(f'cheek/{q}-cheek-bones-incr',.8) for q in 'lr']
K=Bey('erlik2',HED,1.80,41); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
KARA=dict(renk='#201d22',renk2='#080709'); KARA2=dict(renk='#2b2529',renk2='#0c090b'); KIZ=dict(renk='#4a1212',renk2='#160405'); DER=dict(renk='#241b18',renk2='#0b0706'); SAC=dict(dip='#050405',renk='#171419',uc='#3d3840',tel=34.); TEN='#8d8680'; DEM=dict(taban='kara',renk='#33343c',kt='gumus'); KUR=dict(dip='#0c0a0c',renk='#1f1b20',uc='#6d6570',kok=.2,tel=16.); KURZ=dict(dip='#0b090b',renk='#141116',uc='#2a252b',kok=0.,tel=16.)
K.k_pant(.007,y0=.25,buyut=.06,buk=.25); K.k_kol(.012,.62,.12); K.k_konc(.30,.09,.10)
y1=lambda u:.012*sin(u*17+.3)+.010*sin(u*41+1.)
K.k_etek('altL',.05,pi+.06,1.045,lambda u:.90+.03*np.cos(u*pi)+y1(u),64,110,.20,.006,.014,5.2,sur=6.); K.k_etek('altR',-.05,-pi-.06,1.045,lambda u:.90+.03*np.cos(u*pi)+y1(u+.3),64,110,.20,.006,.014,4.6,1.,sur=6.)
K.k_etek('on',-.27,.27,1.05,lambda u:.84+.07*(1-np.abs(u*2-1))+y1(u)*.5,28,96,.17,.034,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.44)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); K.ark=.12; K.bal=.7; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    K.bas(2500,2.3,TEN,.25,1.8,-.006,goz=('#2a0d05','#ff8a2a')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=1.,yanust=-.034,cat=(.20,1.2,55.),catr=('#8a1604','#ff8a30')); K.gozkor(guc=1.5)
    K.sakal(boy=.36,gen=.062,n=120,kal=.0092,mat=SAC,uc=.55,on=.060,dal=.016,yog=1.15,yuk=1.25,cek=dict(dip='#050405',renk='#0c0a0d',uc='#17141a',tel=30.))
    for s in (1,-1):
        P=np.array([(s*.032,GY-.130,.112),(s*.040,GY-.22,.152),(s*.046,GY-.33,.172),(s*.050,GY-.47,.176)]); C,_,_=egri(P,44); g,T,sd,nd=orgu3(C,v3(0,0,1),np.interp(np.linspace(0,1,44),[0,.1,.8,1.],[.012,.0165,.0130,.005]),.056,.55,n=60,rs=rs); w=ss(g[0][:,1],1.36,1.56); M.ekle('sakalorgu%d'%s,g,'sac',[('Head',w),('Chest',1-w)],aci=180,yog=1.2,golgesiz=1,**zem,**SAC)
        M.ekle('orguhalka%d'%s,birlestir([tasi(halka3(.0200,q,16,.12),yoneR(T[i],(0,0,1))@don(90),C[i]) for i,q in ((14,.0085),(27,.0075),(39,.0085))]),'gumus',[('Head',.35),('Chest',.65)],yog=1.5,**zem)
    K.sac(sac0=44.,sak=.9,son=1.20,n=84,hac=.012,mat=SAC,arka=-.165,yan=1.05,kal=.0088,yog=1.1,dalga=.016)
    # --- taç: örgülü demir bant, dokuz diş, iki boğa boynuzu
    ky=K.bant(b0=.40,yari=.13,pay=.0125,eg=.14,tur='kara',kt='gumus',renk='#2e2f37'); L=[]; c0=v3(0,GY+.030,.012)
    for a,b,rr in ((0,.150,.0165),(.42,.105,.0135),(-.42,.105,.0135),(.80,.125,.0145),(-.80,.125,.0145),(2.20,.085,.0125),(-2.20,.085,.0125),(2.75,.095,.013),(-2.75,.095,.013)):
        p=ky(a,.115 if a==0 else .07,.003).ravel(); n=nrm((p-c0)*v3(1,0,1)); L.append(diken(p-v3(0,.012,0),v3(n[0]*.22,1,n[2]*.22),b,rr,egr=n*(-.018),yassi=.34,b0=v3(cos(a),0,-sin(a)),n=7))
    M.ekle('tacdis',birlestir(L),'karacelik','Head',aci=40,yog=1.9,**zem)
    p=ky(0.,-.015,.004).ravel(); K.disk('tactas',p,nrm((p-c0)*v3(1,.3,1)),.0165,'kor','Head','gumus',yog=2.4,renkler=('#d8240a','#ffb050'),guc=1.5)
    B=v3(.074,GY+.072,.010); g,bo,L_=(lambda q:(q[:3],0,q[3]))(egriboynuz([B,B+v3(.050,.030,-.010),B+v3(.130,.050,.000),B+v3(.200,.115,.040),B+v3(.218,.215,.080),B+v3(.182,.315,.092)],[.031,.034,.032,.026,.016,.0015],36,14)); M.ekle('boynuz',g,'boynuzsu','Head',ikiz=True,aci=180,yog=1.7,boyu=L_,dip='#1a1416',renk='#2c262a',uc='#8d8078',halka=200.,hal=.9,**zem)
    P,T,_=egri(np.array([B,B+v3(.050,.030,-.010),B+v3(.130,.050,.000),B+v3(.200,.115,.040)]),12); M.ekle('boynuzhalka',birlestir([tasi(halka3(r_,.0115,18,.12),yoneR(T[i],(0,0,1))@don(90),P[i]) for i,r_ in ((2,.0355),(6,.0350))]),'gumus','Head',ikiz=True,yog=1.6,**zem)
    # --- gövde
    K.kol(1300,.85,**KARA2); K.gogus(.026,1.09,1.485,1900,.016,16,.026,biye_=('gumus',.0042),kb=(.002,.0062),dg=(.0125,.0330),pl=None,amb=None,am=('boga',0,1.335,.078),hale=1.12,al=.0020,cat=(.16,1.1,24.),**DEM)
    K.kumas('yelek',1200,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**KARA)
    K.bogazlik(1.462,1.560,(.128,.116),(.092,.098),.004,.024,on=.045,biye_=('gumus',.0036),kb=None,dg=(.016,.036),cat=None,**DEM)
    # --- omuz: dört dikenli yaprak
    K.omuz(4,'zirhli',yan=1,ikiz=True,biye_=('gumus',.0038),yog=1.35,kal=.0055,nu=22,nv=8,mats=[dict(kb=(0,.009),dg=(.012,.029),cat=(.14,1.,28.),**DEM),dict(kb=(0,.006),pr=(.013,.034),cat=(.12,1.,28.),**DEM)],g_=1.34,t0=-.14,ad_=.165,bo=.31,ac=1.34,yu=.056,kub=.90,uc=.085)
    f0=K.omuzyap(0,1.34,-.14,.165,.31,.071,1.34,.085,.056,.90); f1=K.omuzyap(1,1.16,-.10,.155,.29,.071,1.28,.075,.048,0.); K.omuzdiken(f0,[(.50,.50,.150,.0250,1.1),(.26,.60,.105,.0205,.7),(.74,.60,.105,.0205,.7)],'karacelik'); K.omuzdiken(f1,[(.50,.72,.095,.0150,.6)],'karacelik',W=[('Chest',.18),('UpperArm.L',.82)]) if 0 else None
    # --- kürk yaka ve pelerin
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.046,F,4),F,m)[:2]; Lt=([0,.62,.85,1.2,1.57,2.3,pi,4.0,4.71,5.08,5.43,5.66,TAU],[.004,.01,.04,.055,.065,.15,.19,.15,.065,.055,.04,.01,.004]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.124,.128,.134,.126]),([0,.7,1.57,pi],[1.500,1.520,1.565,1.575]),nv=22,nu=96,pay=.012,kalk=.026,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],22,0).ravel(); fu=fu[(Lk[fu]>.045).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    wk=lambda P:(lambda L:[(k,w*.55) if k!='Chest' else (k,1-.55*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R'))); akis=lambda P,N_:nrm(np.stack([P[:,0]*1.,np.full(len(P),-.85),P[:,2]*1.],1)); K.kurk('kurk',kv,kf,1100,(.080,.130),(.0070,.0115),wk,akis,mat=KUR,zmat=KURZ,sark=.36,egr=-.016,kab=(.26,.30))
    K.pelerindis(Isin([(K.GG[0],ucgen(K.GG[1]))]))
    K.pelerin('pelerin2',2600,kesik=((-.52,.30,.030),(-.33,.42,.040),(-.14,.20,.022),(.07,.36,.034),(.27,.24,.026),(.44,.46,.040),(.58,.22,.020)),amb='boga',ay=.66,am=.20,iplik='#8b8590',camr='#120d0d',yan=1.,**KARA)
    # --- etekler: cübbe, pul zırh yan levhalar, işlemeli ön
    for a in ('altL','altR'): K.etk(a,'dokuma',6,4,yog=.95,bant=(.008,.030,'gumus'),toz=(.05,.30),kes=False,yon=1 if a[-1]=='L' else 0,**KARA)
    K.etk('on','kilim',5,2,A2=True,yog=1.35,renk='#451214',renk2='#120304',ren=('#a9a3ad','#6e6872'),ip='gumus',mw=.044)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.090,kat=2.6,**KIZ); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.36,1.62,1.030,(.120,.120,.125),biye_=('gumus',.0032),mats=[dict(kb=(0,.005),dg=(.008,.022),cat=(.12,1.,28.),**DEM),dict(kb=(0,.005),pr=(.012,.030),**DEM)],uc=.022,W=wt,pay=.008); K.yaprak('tasarka',KI,1.72,2.72,1.030,(.110,.115),biye_=('gumus',.0030),mats=[dict(kb=(0,.005),pr=(.012,.030),**DEM)],uc=.016,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.058,.070,.0085,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.013,.033),kt='gumus',**DER); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.070,'zirhli','Hips','gumus',yog=2.8,taban='kara',amb=('boga',0,-.02,.82),hale=1.05,kt='gumus',al=.0022,cat=(.10,1.,40.))
    # kemerden sarkan zincir ve küçük kurukafalar yerine çanlar
    KE=Isin([ks]+ET); q=np.linspace(0,1,9); 
    for s,(a0,a1) in ((1,(.42,1.25)),(-1,(-.42,-1.25))): th=a0+(a1-a0)*q; y=1.045-.105*4*q*(1-q); r=np.array([KE.r([t],[yy])[0] for t,yy in zip(th,y)])+.042; M.ekle('zincir%d'%s,zincir(np.stack([sin(th)*r,y,cos(th)*r],1),.0105,22),'gumus',[('Hips',.75),('Thigh.L' if s>0 else 'Thigh.R',.25)],yog=.9,**zem)
    # --- kol ve bacak
    K.kolluk('zirhli',.14,.92,.013,1.03,yog=1.5,biye_=(.0040,'gumus'),kb=(.003,.006),dg=(.012,.028),cat=(.16,1.,30.),**DEM); fk=lambda t,an:(K.ony(np.array([t]),np.array([an]),K.fr(np.array([t]),1.,np.array([an]))+.012)[0]); M.ekle('kolludiken',birlestir([diken(fk(t,0.)-nrm(-K.av)*.004,nrm(-K.av*1.-K.db*.75),bo,.0125,yassi=.5,b0=K.Rk[:,0]) for t,bo in ((.22,.085),(.42,.070),(.62,.055))]),'karacelik','Forearm.L',ikiz=True,aci=50,yog=1.3,**zem)
    K.el(1500,.0012,1.2,**DER); K.eldiven('kara','gumus',renk='#33343c')
    K.pant(**KARA); K.konc(aomin=.42,**DER); K.ayak(**DER); K.ayakbant(((.030,.25),(.088,.0)),.020,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),**DEM)),toka_='gumus',**DER)
    # --- kılıç: geniş kara namlu, ortasında kızgın yazı
    K.kabza(-.24,.10,.0165,'#2a1512','#0b0505',.034,'gumus'); K.balcak(.115,.175,.0165,.060,'gumus',.024); yr=K.kilic(.10,1.22,.068,.0115,.20,oluk=.34,tur='kara',kt='gumus',cat=(.10,1.2,18.),renk='#2b2c34',en_=lambda t:1+.16*np.exp(-(t/.10)**2)-.10*np.exp(-((t-.45)/.25)**2)+.14*np.exp(-((t-.80)/.12)**2))
    K.yazit(yr,.07,.78,.036,.0078)
    K.silah('namludiken',birlestir([diken((s*.060,0,.21),(s,0,.25),.080,.0150,egr=(0,0,.045),yassi=.42,b0=(0,1,0)) for s in (1,-1)]),'karacelik',aci=40,yog=1.4)
    K.bitir()
