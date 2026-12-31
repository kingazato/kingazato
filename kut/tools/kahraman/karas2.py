"""Karaş Han, yeni görünüş denemesi: gecenin hanı. Solgun ay yüzlü maske, gözünden inen kara yaşlar, sırtında başını çeviren tutulmuş ay, kuzgun tüyünden yaka, gümüş işlemeli gece moru cübbe,
yırtık pelerin ve ince uzun ay ağızlı kılıç. Renkler eski modelinki (gece moru, kara, soğuk gümüş). Özgün tasarım; simge tutulan ay."""
from bey import *
HED=[('macrodetails/asian-male-young',.5),('macrodetails/caucasian-male-young',.5),('macrodetails/universal-male-young-maxmuscle-averageweight',.60),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.6),('torso/torso-vshape-incr',.45),('torso/torso-scale-horiz-incr',.20),('measure/measure-shoulder-dist-incr',.40),('armslegs/upperlegs-height-incr',.50),('armslegs/lowerlegs-height-incr',.50)]
K=Bey('karas2',HED,1.80,83); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
KARA=dict(renk='#1d1a28',renk2='#07060b'); MOR=dict(renk='#3d2f6a',renk2='#130d24'); MORK=dict(renk='#2a2148',renk2='#0c0817'); DER=dict(renk='#231d2c',renk2='#0a0710'); DEM=dict(taban='kara',renk='#363548',kt='gumus'); AY=dict(taban='gumus',renk='#b4b6ca',kt='gumus'); KC=dict(catr=('#5a30e0','#cdb8ff')); SAC=dict(dip='#040306',renk='#14111c',uc='#37324c',tel=34.); TUY=dict(dip='#08070d',renk='#191626',uc='#57508a',kok=.15,tel=20.); TUYZ=dict(dip='#08070d',renk='#100e18',uc='#1e1a2c',kok=0.,tel=16.)
K.k_pant(.007,y0=.25,buyut=.06,buk=.25); K.k_kol(.012,.62,.12); K.k_konc(.30,.09,.10)
y1=lambda u:.018*sin(u*17+.3)+.014*sin(u*41+1.)
K.k_etek('altL',.05,pi+.06,1.045,lambda u:.89+.04*np.cos(u*pi)+y1(u),64,110,.17,.006,.014,5.2,sur=6.); K.k_etek('altR',-.05,-pi-.06,1.045,lambda u:.89+.04*np.cos(u*pi)+y1(u+.3),64,110,.17,.006,.014,4.6,1.,sur=6.)
K.k_etek('on',-.20,.20,1.05,lambda u:.80+.10*(1-np.abs(u*2-1)),24,96,.17,.034,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.45)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); K.ark=.12; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    # --- baş: ay yüzlü maske, kara gözyaşı, uzun kara saç
    K.ickafa(); K.korgoz(.0165,.0020,('#5a2cf0','#b795ff'),1.25,.72); K.ismaske(.0085,goz=(.0200,.0060,.34),agiz=(.0135,.0022,-.0018),biyik=False,kas=False,tur='gumus',kt='karacelik',renk='#c4c5d4',cat=(.10,1.0,30.),yog=2.4); [q['mp'].update(taban='kemik',dip='#6f6f86',renk='#bdbdd0',uc='#f1f1fb',ko=20.,ce=.62,**KC) for q in M.PR if q['ad']=='maske']; L=[]
    for sx in (1,-1):
        ex=K.EY[0]; ey=K.EY[1]
        for x0,x1,yb,r_ in ((-.004,-.002,GY-.112,.0036),(.008,.013,GY-.080,.0028)): P=np.array([K.maskz(sx*(ex+x0+(x1-x0)*q),ey-.0085+(yb-ey+.0085)*q,.0008) for q in np.linspace(0,1,12)]); L.append(tup(P,r_*np.interp(np.linspace(0,1,12),[0,.12,.75,1.],[.5,1.,.8,.05]),6,None,rb=.0016))
        P=np.array([K.maskz(sx*x,ey+.017+.45*(x-.012)-6*(x-.012)**2,.0022) for x in np.linspace(.008,.066,12)]); L.append(tup(P,.0042*np.interp(np.linspace(0,1,12),[0,.3,1.],[.5,1.,.1]),6,None,rb=.0026))
    M.ekle('gozyasi',birlestir(L),'karacelik','Head',aci=180,yog=2.,**zem); K.disk('alinay',K.maskz(0,GY+.030,.004),nrm(v3(0,.20,1)),.0130,'kor','Head','gumus',yog=2.4,renkler=('#5a30e0','#a98bff'),guc=.9)
    K.sac(sac0=46.,sak=.9,son=1.16,n=88,hac=.013,mat=SAC,arka=-.165,yan=1.10,kal=.0088,yog=1.1,dalga=.010)
    for s in (1,-1): # yüzün iki yanından göğse inen tutam
        K.lule('tutam%d'%s,[(s*.088,GY+.045,.050),(s*.104,GY-.040,.066),(s*.112,GY-.150,.098),(s*.098,GY-.270,.158),(s*.092,GY-.400,.172)],9,.0095,.0072,SAC)
    # --- taç: ince gümüş bant, önde yukarı bakan hilal, yanlarda iğneler
    ky=K.bant(b0=.40,yari=.10,pay=.0145,eg=.16,tur='kara',kt='gumus',renk='#2c2a3e'); c0=v3(0,GY+.030,.012); L=[]
    for a,b,rr in ((.34,.100,.0100),(.66,.135,.0110),(.98,.165,.0115),(1.32,.130,.0110),(2.1,.090,.0105),(2.7,.075,.0105)):
        for s in (1,-1): p=ky(s*a,.07,.003).ravel(); n=nrm((p-c0)*v3(1,0,1)); L.append(diken(p-v3(0,.010,0),v3(n[0]*.30,1,n[2]*.10-.10),b,rr,egr=n*(-.014),yassi=.34,b0=v3(cos(s*a),0,-sin(s*a)),n=7))
    M.ekle('tacdis',birlestir(L),'gumus','Head',aci=40,yog=1.9,**zem); p=ky(0.,.09,.004).ravel(); M.ekle('tachilal',tasi(hilalgeo(.052,.0145,.0055,2.45),don(-8,0,0),p+v3(0,.058,0)),'gumus','Head',aci=30,yog=2.2,**zem); M.ekle('tactas',tasi(kure((0,0,0),(.0125,.0125,.008),12,8),None,p+v3(0,.050,0)),'kor','Head',aci=180,yog=2.,kes=False,renkler=('#5a30e0','#b79cff'),guc=1.)
    # --- sırtta tutulan ay: iri hilal, içinde ince ışık halkası
    o=v3(0,1.70,-.215); Rt=don(-9,0,0); M.ekle('sirtay',tasi(hilalgeo(.345,.060,.013,2.52,64,2.6),Rt,o),'zirhli','Chest',aci=30,yog=1.5,taban='kara',renk='#3a3950',kb=(0,.010),dg=(.016,.040),kt='gumus',cat=(.14,1.2,16.),**KC); a=np.linspace(-2.30,2.30,60); M.ekle('sirtisik',tup(np.stack([sin(a)*.268,-cos(a)*.268,0*a+.004],1)@Rt.T+o,.0052*np.clip(1-(np.abs(a)/2.30)**4,.04,1),6,None),'kor','Chest',aci=180,yog=1.2,kes=False,renkler=('#5a30e0','#dccfff'),guc=1.8)
    L=[]; Q_=[]
    for a in np.linspace(-2.2,2.2,13): r_=.345+.050*np.clip(1-(abs(a)/2.5)**2.6,0,1)**.8; p=v3(sin(a)*r_,-cos(a)*r_,0); L.append(diken(p@Rt.T+o,nrm(v3(sin(a),-cos(a),0))@Rt.T,.060 if round((a+2.2)/4.4*12)%2==0 else .038,.0095,yassi=.45,b0=(0,0,1),n=4,seg=5))
    M.ekle('sirtdiken',birlestir(L),'gumus','Chest',aci=40,yog=1.2,**zem); M.ekle('sirtkol',birlestir([tup(np.array([(s*.10,1.42,-.13),(s*.13,1.46,-.20),(s*.20,1.47,-.225)]),[.013,.012,.012],7,8) for s in (1,-1)]),'karacelik','Chest',yog=1.,**zem)
    # --- gövde
    K.kol(1300,.85,**MORK); K.gogus(.024,1.09,1.485,1900,.014,16,.026,biye_=('gumus',.0040),kb=(.002,.0058),dg=(.0115,.0300),am=('hilal',0,1.335,.082),hale=1.08,al=.0020,cat=(.10,1.1,24.),**KC,**DEM); K.kumas('yelek',1200,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**KARA)
    K.bogazlik(1.462,1.560,(.126,.114),(.090,.096),.004,.024,on=.030,biye_=('gumus',.0036),kb=None,dg=(.016,.036),**DEM)
    # --- omuz: hilal ağızlı dört yaprak, geriye kıvrık pençeler
    K.omuz(4,'zirhli',yan=1,ikiz=True,biye_=('gumus',.0036),yog=1.35,kal=.005,nu=22,nv=8,mats=[dict(kb=(0,.008),dg=(.011,.027),**DEM),dict(kb=(0,.005),pr=(.012,.030),cat=(.10,1.,28.),**KC,**DEM)],g_=1.26,t0=-.14,ad_=.155,bo=.30,ac=1.30,yu=.054,kub=.90,uc=.095)
    f0=K.omuzyap(0,1.26,-.14,.155,.30,.071,1.30,.095,.054,.90); K.omuzdiken(f0,[(.50,.44,.190,.0230,1.7),(.28,.56,.120,.0180,1.2),(.72,.56,.120,.0180,1.2)],'karacelik')
    # --- kuzgun tüyü yaka ve pelerin
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.044,F,4),F,m)[:2]; Lt=([0,.52,.75,1.1,1.57,2.3,pi,4.0,4.71,5.18,5.53,5.76,TAU],[.004,.01,.05,.060,.065,.13,.16,.13,.065,.060,.05,.01,.004]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.124,.128,.134,.126]),([0,.7,1.57,pi],[1.500,1.520,1.565,1.575]),nv=22,nu=96,pay=.012,kalk=.026,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],22,0).ravel(); fu=fu[(Lk[fu]>.040).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    wk=lambda P:(lambda L:[(k,w*.55) if k!='Chest' else (k,1-.55*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R'))); akis=lambda P,N_:nrm(np.stack([P[:,0]*1.3,np.full(len(P),-.62),P[:,2]*1.3],1)); K.kurk('kurk',kv,kf,620,(.105,.180),(.0135,.0200),wk,akis,mat=TUY,zmat=TUYZ,sark=.30,egr=-.010,kab=(.20,.20),da=.12)
    K.pelerindis(Isin([(K.GG[0],ucgen(K.GG[1]))])); K.pelerin('pelerin2',2600,kesik=((-.52,.36,.030),(-.33,.50,.040),(-.14,.26,.024),(.07,.44,.036),(.27,.30,.028),(.44,.54,.040),(.58,.28,.020)),amb='hilal',ay=.60,am=.19,iplik='#9a94c0',camr='#0c0912',**MORK)
    # --- etekler
    for a in ('altL','altR'): K.etk(a,'dokuma',6,4,yog=.95,bant=(.008,.034,'gumus'),toz=(.05,.30),kes=False,yon=1 if a[-1]=='L' else 0,**(MOR if a[-1]=='L' else MOR))
    K.etk('on','kilim',5,2,A2=True,yog=1.35,renk='#1c1730',renk2='#07050d',ren=('#a7a3c8','#6b5ab0'),ip='gumus',mw=.040)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.090,kat=2.6,**KARA); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.34,1.50,1.030,(.105,.110,.115),biye_=('gumus',.0030),mats=[dict(kb=(0,.005),dg=(.008,.020),**DEM),dict(kb=(0,.005),pr=(.012,.030),cat=(.10,1.,28.),**KC,**DEM)],uc=.036,W=wt,pay=.008); K.yaprak('tasarka',KI,1.62,2.70,1.030,(.105,.110),biye_=('gumus',.0030),mats=[dict(kb=(0,.005),pr=(.012,.030),**DEM)],uc=.024,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.058,.064,.0085,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.013,.031),kt='gumus',**DER); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.066,'zirhli','Hips','gumus',yog=2.8,taban='kara',renk='#1e1c2c',amb=('hilal',0,0,.90),hale=0,kt='gumus',al=.0022)
    KE=Isin([ks]+ET); q=np.linspace(0,1,9); hl=[]
    for s in (1,-1): # zincirde evreleriyle küçük aylar
        th=s*(.40+.95*q); y=1.045-.115*4*q*(1-q); r=np.array([KE.r([t],[yy])[0] for t,yy in zip(th,y)])+.040; C=np.stack([sin(th)*r,y,cos(th)*r],1); M.ekle('zincir%d'%s,zincir(C,.0085,28),'gumus',[('Hips',.75),('Thigh.L' if s>0 else 'Thigh.R',.25)],yog=.9,**zem); M.ekle('zincirmay%d'%s,birlestir([tasi(hilalgeo(.017,.0058,.0028,w_,20),yoneR(nrm(C[i]*v3(1,0,1)),(0,1,0)),C[i]-v3(0,.026,0)) for i,w_ in ((2,2.0),(4,2.6),(6,2.0))]),'gumus',[('Hips',.70),('Thigh.L' if s>0 else 'Thigh.R',.30)],aci=40,yog=1.6,**zem)
    # --- kol ve bacak
    K.kolluk('zirhli',.14,.92,.012,1.02,yog=1.5,biye_=(.0038,'gumus'),kb=(.003,.006),dg=(.012,.027),cat=(.12,1.,30.),**KC,**DEM); K.el(1500,.0012,1.2,**DER); K.eldiven('kara','gumus',renk='#363548')
    K.pant(**KARA); K.konc(aomin=.42,**DER); K.ayak(**DER); K.ayakbant(((.030,.25),(.088,.0)),.020,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),**DEM)),toka_='gumus',**DER)
    # --- kılıç: ince, hafif eğri, hilal siperli, ortasında mor yazı
    K.kabza(-.25,.10,.0155,'#2a2044','#0b0814',.028,'gumus'); K.silah('hilalsiper',tasi(hilalgeo(.092,.0230,.0085,2.35,40),np.array([[1,0,0],[0,0,1],[0,1,0]],float).T@np.eye(3),(0,0,.185)),'gumus',aci=30,yog=1.9); K.silah('sipertas',kure((0,0,.112),(.019,.015,.017),12,8),'kor',aci=180,yog=1.5,renkler=('#5a30e0','#e4daff'),guc=1.7)
    yr=K.kilic(.10,1.26,.046,.0095,.30,egri_=.150,oluk=.30,tur='gumus',kt='gumus',cat=(.10,1.3,16.),renk='#8d8ca6',yog=2.,en_=lambda t:.92+.22*t**2,**KC); K.yazit(yr,.08,.74,.026,.0066,isi=('#5a30e0','#d5c6ff'),guc=1.7)
    K.bitir()
