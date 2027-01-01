"""Basat, yeni görünüş denemesi: obanın yiğidi. Kızıl sorguçlu sivri çelik tolga, zırh peçe, kahverengi çapraz yakalı kaftan, pullu göğüslük, kurt kürklü omuz, koç tamgalı yuvarlak kalkan, belinde eğri kılıç ve sadak.
Renkler eskisi gibi kahve, altın, kızıl, çelik. Giyim bozkır atlısının giyimidir; özgün tasarım."""
from halk import *
HED=hed(0,asya=.65,kas='max',ek=[('torso/torso-vshape-incr',.35),('measure/measure-shoulder-dist-incr',.35),('head/head-rectangular',.35),('chin/chin-width-incr',.35),('chin/chin-prominent-incr',.25),('nose/nose-scale-vert-incr',.2)]+iki('cheek/*-cheek-bones-incr',.55)+iki2('expression/units/caucasian/eyebrows-*-down',.25))
K=Halk('basat2',HED,71,acik=('R',.32)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},71)
KAH=dict(renk='#6a4226',renk2='#28160b'); KAHK=dict(renk='#4a2c19',renk2='#1a0e07'); KIZ=dict(renk='#9a241c',renk2='#380806'); DER=dict(renk='#4a2f1e',renk2='#180e08'); DERK=dict(renk='#2f1e14',renk2='#0f0805'); CEL=dict(taban='celik',renk='#8d959e',kt='altin'); KURT=dict(dip='#3a332c',renk='#7a7064',uc='#c9beac',kok=.2,tel=18.); TEN='#b47e58'
K.kes(.60,on=-.18,ac=.25); K.onluk('on',.22,.52,.07)
if __name__=='__main__':
    H=K.hesap(); K.giy(KAH,KAHK,eb=(.010,.044)); K.disari('on',('altL','altR'),.008)
    # --- baş
    K.bas(2600,2.4,TEN,.9,1.6,-.004,goz=('#3a2413','#8a5c2e')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.15,yara=[(-.046,GY-.030,.022,.3)])
    K.sakal(boy=.040,gen=.026,n=260,kal=.0027,mat=dict(dip='#0c0705',renk='#21140d',uc='#4a3020'),uc=.5,on=.006,dal=.004,yay=.42,yog=1.1,biyik=9)
    K.sac(sac0=44.,sak=.75,son=1.50,n=44,hac=.004,mat=dict(dip='#0a0605',renk='#1c110b',uc='#3c281c'),arka=-.105,yan=.65,kal=.0080,yog=1.)
    K.tolga(.019,.060,.16,True,6,'celik','altin',sivri=.055,renk='#8d959e'); K.pece(alt=1.470,a0=1.12,genlik=(.13,.135,.140,.132)); tp=K.ttep; tug(K,tp+v3(0,.040,0),(0,.75,-.8),54,.30,.0050,ac=.75,sark=1.5,yay=.05)
    ky=K.kubbe(.022); L=[] # kulak ve ense için kürk kenar
    f=lambda u,v:ky(u*TAU,.045+.13*v-.02*(1-cos(u*TAU))/2,.018*np.sin(v*pi)**.55-.004); K.kurkhalka('tolgakurk',f,420,(.018,.032),(.0045,.0068),'Head',KURT,nu=52,nv=5,yon=lambda P,N_:nrm(np.stack([P[:,2],np.full(len(P),-.02),-P[:,0]],1)+N_*.02),kab=(.3,.35),da=.3)
    # --- gövde: pullu göğüslük, çapraz yaka, kürk omuz
    K.dikyaka(KIZ); K.gogus(.034,1.080,1.462,1900,.004,18,.010,biye_=('pirinc',.0040),ad='gogus',taban='deri',kb=(.002,.0060),kt='altin',**DER); q_=D.p('gogus'); q_['mat']='pullu'; q_['mp'].update(pul=(.024,.040),koyu='#23262b',orta='#79828c',acik='#d2d8de',derir='#4a2f1e',derir2='#180e08',brd=.016); GG=Isin([(K.GG[0],ucgen(K.GG[1]))]); q_['mp'].update(yari=9.,boy=9.); V_=q_['V']; q_['A']=np.stack([np.arctan2(V_[:,0],V_[:,2]-.01)*.17,1.5-V_[:,1]],1) if 'A' in q_ else q_.get('A')
    K.YI=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1]))])
    for s in (1,-1): K.kayis('omuzask%d'%s,K.YI,[(s*1.30,1.500),(s*.95,1.475),(s*.62,1.425),(s*.52,1.385)],.034,.005,.005,24,W='Chest',mat='bant',taban='kosele',yari=.017,desen='zikzak',kt='pirinc',**DERK); r=K.YI.r([s*.52],[1.380])[0]+.010; M.ekle('omuztoka%d'%s,toka(v3(sin(s*.52)*r,1.380,cos(s*.52)*r),v3(0,-1,0),v3(sin(s*.52),0,cos(s*.52)),nrm(v3(cos(s*.52),0,-sin(s*.52))),.015,.024,.004),'altin','Chest',yog=1.3,**zem)
    omuzkurk(K,([0,.75,.95,1.3,1.57,2.0,2.5,pi,3.78,4.3,4.71,5.0,5.33,5.53,TAU],[.004,.004,.07,.13,.15,.17,.19,.20,.19,.17,.15,.13,.07,.004,.004]),760,.036,(.050,.085),(.0060,.0095),mat=KURT,zmat=dict(dip='#2a241e',renk='#5a5046',uc='#8a7d6c',kok=0.,tel=16.))
    Ps=[(lambda r:v3(sin(s*.66)*r,1.455,cos(s*.66)*r))(K.YI.r([s*.66],[1.455])[0]+.055) for s in (1,-1)]; K.disk('kurktoka',Ps[0],nrm(v3(.55,.25,1)),.027,'zirhli','Chest','altin',yog=2.6,ikiz=True,taban='bronz',amb=('koc',0,0,.80),hale=1.04,kt='altin',al=.0014); q=np.linspace(-1,1,9); M.ekle('zincir',zincir(np.stack([q*(Ps[0][0]-.018),1.447-.040*(1-q**2),Ps[0][2]+.012+.020*(1-q**2)],1),.0078,22),'altin','Chest',yog=.8,**zem)
    K.omuz(2,'zirhli',yan=1,ikiz=True,biye_=('pirinc',.0030),yog=1.3,kal=.0045,nu=20,nv=7,mats=[dict(kb=(0,.005),dg=(.010,.026),taban='deri',kt='altin',**DER)],g_=1.22,t0=.02,ad_=.150,bo=.28,ac=1.16,yu=.034,uc=.035,kub=.85)
    # --- bel
    K.etk('on','kilim',4,2,A2=True,yog=1.4,ren=('#d2a55a','#d8ccb0'),ip='pirinc',mw=.046,**KIZ); ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.005,.085,kat=2.6,**KIZ); KI=Isin([ks]+ET); K.palaska(KI,1.050,.046,DERK,'bronz','altin','koc',.040,12,((-.55,.20),(-.78,.15)))
    belkilic(K,KI,1.25,1.02,.80,KIZ,egr=.12); sadak(K,'sadak',v3(-.165,.715,-.215),(-.12,1.,-.16),.056,.40,9,[('Hips',.80),('Thigh.R',.20)],.44,tuyr=('#d8ccb0','#9a241c'),**DER)
    # --- kol, bacak, el
    K.kolluk('zirhli',.26,.90,.012,1.02,yog=1.4,biye_=(.0036,'pirinc'),kb=(.003,.006),dg=(.012,.030),**CEL); K.eller(TEN); K.pant(**DERK); K.cizme(DER,burun=.018,bant_=((.15,.010),(.28,-.008),(.385,.008)),RB=DERK); K.dizlik('zirhli',uc=None,k=.98,kb=(.002,.005),pr=(.011,.024),**CEL)
    K.hangi='L'; kalkan(K,rk=.300,amb='koc',am=.56,yer=.56,uzak=.085,diken_=False,cent=((2.3,.10,.05),),oklar=(),kt='altin',kenarmp=dict(taban='celik',renk='#8d959e',kt='altin'),taban='boya',renk='#7c1d17',kb=None)
    K.son()
