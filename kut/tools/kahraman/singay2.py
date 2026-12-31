"""Şıngay Han, yeni görünüş denemesi: kargaşanın hanı. Önde gülen, ense tarafında ağlayan iki yüzlü maske, başının ve omuzlarının üstünde kırık ayna yelpazesi,
bir yanı ak bir yanı kara yırtık cübbe, göğsünde ayna, ikiz eğri hançer. Renkler eski modelinki (küflü tunç, kül yeşili, soğuk yeşil ışık). Özgün tasarım; simge sırt sırta iki yüz."""
from bey import *
HED=[('macrodetails/asian-male-young',.5),('macrodetails/caucasian-male-young',.5),('macrodetails/universal-male-young-maxmuscle-averageweight',.42),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.4),('torso/torso-vshape-incr',.35),('measure/measure-shoulder-dist-incr',.25),('armslegs/upperlegs-height-incr',.55),('armslegs/lowerlegs-height-incr',.55)]
K=Bey('singay2',HED,1.80,97); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
AK=dict(renk='#8d9c86',renk2='#38443a'); KARA=dict(renk='#1f2a26',renk2='#090d0b'); YES=dict(renk='#2f5a48',renk2='#0f2019'); DER=dict(renk='#33302a',renk2='#100f0c'); BR=dict(taban='bronz',kt='altin'); KP=dict(taban='kara',renk='#2b3632',kt='bronz'); KC=dict(catr=('#1fae66','#c6ffe0')); IS=('#1fbf70','#d8ffe8')
K.k_pant(.007,y0=.25,buyut=.08,buk=.25); K.k_kol(.012,.93,.16,gev=.020); K.k_konc(.30,.09,.10)
y1=lambda u:.030*sin(u*23+.3)+.022*sin(u*51+1.)
K.k_etek('altL',.05,pi+.06,1.045,lambda u:.86+.05*np.cos(u*pi)+y1(u),64,106,.20,.006,.014,5.2,sur=6.); K.k_etek('altR',-.05,-pi-.06,1.045,lambda u:.66+.12*u+y1(u+.3),64,84,.22,.006,.014,4.6,1.,sur=6.)
K.k_etek('on',-.20,.20,1.05,lambda u:.78+.10*(1-np.abs(u*2-1))+y1(u)*.6,24,96,.17,.034,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.38)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012,yang=.225); K.ark=.12; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    # --- iki yüz: önde gülen, arkada ağlayan
    K.ickafa(renk='#0a0e0c'); K.tolga(.013,.012,.10,False,6,'kara','bronz',renk='#232c29'); K.korgoz(.0165,.0020,('#0fa058','#7dffb8'),1.3,.62); K.ismaske(.0090,goz=(.0205,.0056,.10,16.),agiz=(.030,.0052,.0125),biyik=False,kas=True,tur='gumus',kt='bronz',renk='#cfd6ca',yarim=None,cat=(.10,1.1,30.),yog=2.4) if 0 else None
    K.ismaske(.0090,goz=(.0205,.0060,.10,22.),agiz=(.0350,.0064,.0190),biyik=False,kas='mutlu',tur='gumus',kt='bronz',renk='#cfd6ca',cat=(.10,1.1,30.),yog=2.4); [q['mp'].update(yarim=('#1d2622',.0),taban='kemik',dip='#6d7a6a',renk='#c3cdbc',uc='#f2f7ec',ko=20.,ce=.55,**KC) for q in M.PR if q['ad']=='maske']
    zc=.012; don_=lambda P:np.stack([-P[:,0],P[:,1],2*zc-P[:,2]-.004],1)
    K.ismaske(.0090,goz=(.0190,.0072,-.42),agiz=(.026,.0056,-.0130),biyik=False,kas='uzgun',tur='kara',kt='bronz',renk='#2b3531',cat=(.12,1.1,30.),yog=1.6,ad='agla'); [q['mp'].update(yarim=('#cdd6c6',.0),yy=-1,**KC) for q in M.PR if q['ad']=='agla']
    for q in M.PR:
        if q['ad'] in('agla','aglakabart'): q['V']=don_(q['V']); q['hi']=(don_(q['hi'][0]),q['hi'][1]*[-1,1,-1]) if q['hi'] else None
    M.ekle('aglagoz',tasi(kure((0,0,0),(.0190,.0102,.0099),12,8),None,tuple(don_((K.EY+v3(0,0,.002))[None])[0])),'kor','Head',ikiz=True,aci=180,yog=1.2,kes=False,renkler=('#0fa058','#7dffb8'),guc=1.2); ex,ey=K.EY[0],K.EY[1]; L=[tup(np.array([K.maskz(s*(ex+.004*q),ey-.010-.085*q,.001) for q in np.linspace(0,1,10)]),.0036*np.interp(np.linspace(0,1,10),[0,.3,.85,1.],[.4,.8,1.4,.2]),6,None,rb=.0022) for s in (1,-1)]; g=birlestir(L); M.ekle('aglayas',(don_(g[0]),g[1],g[2]),'kor','Head',aci=180,yog=1.3,kes=False,renkler=IS,guc=1.1)
    # yüzleri ayıran tunç çember ve ayna yelpazesi
    a=np.linspace(-.35,pi+.35,40); c0=v3(0,GY+.030,.012); P=np.stack([cos(a)*.108,GY+.030+sin(a)*.128,0*a+.008],1); M.ekle('yuzcember',tup(P,.0060,8,None,rb=.0125,b0=(0,0,1)),'bronz','Head',aci=60,yog=1.8,**zem); L=[]
    for kt_,(n_,r0,b0_,b1_,w_,z_) in enumerate(((9,.106,.190,.330,.085,-.006),(13,.100,.090,.200,.058,.006))): # arkada iri, önde ufak kırıklar
        for i,t in enumerate(np.linspace(-1.62,1.62,n_)): t=t+rs.randn()*.07; d=v3(sin(t),cos(t),0); p=c0+d*np.array([.98,1.12,1.])*r0; L.append(kirik(p+v3(0,0,z_+.003*(-1)**i),v3(rs.randn()*.22,rs.randn()*.12,1),d+v3(rs.randn()*.16,rs.randn()*.10,0),(b0_+(b1_-b0_)*rs.rand()**1.3)*(1-.25*abs(t)/1.62),w_*(.65+.6*rs.rand()),rs))
    M.ekle('aynatac',birlestir(L),'aynakirik','Head',aci=20,yog=1.7,**zem); K.disk('tactas',c0+v3(0,.128,.017),nrm(v3(0,.35,1)),.0165,'kor','Head','bronz',yog=2.2,renkler=('#0fa058','#7dffb8'),guc=1.)
    # --- gövde: küflü tunç göğüslük, ortasında kırık ayna
    K.kol(1500,.95,**KARA); K.gogus(.022,1.09,1.485,1900,.008,16,.028,yang=.225,biye_=('bronz',.0040),kb=(.002,.0058),dg=(.0115,.0300),cat=(.10,1.1,24.),**KC,**KP); K.kumas('yelek',1200,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**KARA); GI=Isin([(K.GG[0],ucgen(K.GG[1]))])
    K.bogazlik(1.462,1.556,(.124,.112),(.088,.094),.004,.020,on=.030,biye_=('bronz',.0036),kb=None,dg=(.016,.036),**KP)
    cy=1.320; r=GI.r([0.],[cy])[0]; n=nrm(v3(0,.10,1)); o=v3(0,cy,r+.008); RT=yoneR(n,(0,1,0))@don(90); M.ekle('aynacember',tasi(torna([(.080,-.012),(.083,.006),(.090,.013),(.101,.012),(.105,.002),(.106,-.016)],36),RT,o),'zirhli','Chest',aci=50,yog=2.,**BR); g=levha(lambda u,v:(lambda R_,a_:(cos(a_)*R_,sin(a_)*R_,.006-.010*(R_/.082)**2))(v*.082,u*TAU),30,5); M.ekle('ayna',(g[0]@yoneR(n,(0,1,0)).T+o,g[1],np.stack([.082*(1-np.tile(np.linspace(0,1,6)[:,None],(1,31)).ravel()) if len(g[0])==186 else np.full(len(g[0]),.02),g[2][:,1]],1)),'aynakirik','Chest',aci=180,yog=2.2,ol=34.,guc=1.6,kes=False)
    M.ekle('aynaisin',birlestir([diken(o+(lambda q:q@yoneR(n,(0,1,0)).T)(v3(cos(a_)*.100,sin(a_)*.100,0)),(lambda q:q@yoneR(n,(0,1,0)).T)(v3(cos(a_),sin(a_),.12)),.046 if i%2 else .030,.0090,yassi=.4,b0=tuple(n),n=4,seg=5) for i,a_ in enumerate(np.arange(16)*TAU/16)]),'bronz','Chest',aci=40,yog=1.4,**zem)
    # --- omuz: kösele yaprak üstünde ayna kırıkları
    K.omuz(3,'zirhli',yan=1,ikiz=True,biye_=('bronz',.0034),yog=1.3,kal=.005,nu=20,nv=7,mats=[dict(kb=(0,.008),dg=(.011,.027),**KP),dict(kb=(0,.005),pr=(.012,.030),**KP)],g_=1.18,t0=-.12,ad_=.150,bo=.28,ac=1.28,yu=.050,kub=.85,uc=.075); f0=K.omuzyap(0,1.18,-.12,.150,.28,.071,1.28,.075,.050,.85); L=[]
    for u,v,h,w,yk in ((.50,.26,.280,.080,1.7),(.36,.34,.170,.050,1.3),(.64,.36,.215,.062,1.4),(.22,.50,.110,.045,.8),(.78,.52,.160,.050,.9),(.50,.58,.120,.060,.7),(.42,.44,.200,.040,1.1),(.60,.62,.090,.042,.5)): p=np.array(f0(np.array([u]),np.array([v]))).ravel(); d=nrm(nrm(p-K.SH)*v3(1,.6,1)+v3(.15,yk,0)); L.append(kirik(p-d*.02,nrm(v3(.35+.2*rs.randn(),.1,1.)),d,h,w,rs))
    M.ekle('omuzayna',birlestir(L),'aynakirik',[('Chest',.42),('UpperArm.L',.58)],ikiz=True,aci=20,yog=1.5,**zem)
    # --- pelerin ve bir yanı ak bir yanı kara cübbe
    K.pelerindis(Isin([(K.GG[0],ucgen(K.GG[1]))])); K.pelerin('pelerin2',2600,kesik=((-.52,.50,.050),(-.30,.62,.060),(-.06,.70,.075),(.18,.46,.050),(.36,.64,.055),(.54,.40,.040)),amb='ikiz',ay=.44,am=.17,iplik='#8fb8a0',camr='#0c120f',**YES)
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.036,F,4),F,m)[:2]; X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.124,.128,.134,.126]),([0,.7,1.57,pi],[1.500,1.520,1.565,1.575]),nv=22,nu=96,pay=.012,kalk=.026,dal=.010,Lt=([0,.35,.62,1.2,1.57,2.3,pi,4.0,4.71,5.08,5.66,5.93,TAU],[.115,.108,.100,.085,.085,.11,.13,.11,.085,.085,.100,.108,.115])); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],22,0).ravel(); fu=fu[(Lk[fu]>.045).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); wk=lambda P:(lambda L:[(k,w*.55) if k!='Chest' else (k,1-.55*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R'))); g=seyrek(Xv[ix],r_[fu],900); M.ekle('atki',kalin((g[0],g[1],kenaroz(*g)),.004),'dokuma',(lambda L:[(k,np.r_[w,w]) for k,w in L])(wk(g[0])),aci=180,yog=1.1,kes=False,bant=(.004,.022,'#a8834c'),**AK)
    K.etk('altL','dokuma',6,4,yog=.95,bant=(.008,.034,'#a8834c'),toz=(.05,.30),kes=False,yon=1,**AK); K.etk('altR','dokuma',6,4,yog=.95,bant=(.008,.034,'#a8834c'),toz=(.05,.30),kes=False,yon=0,**KARA)
    K.etk('on','kilim',5,2,A2=True,yog=1.35,renk='#2f5a48',renk2='#0e1d16',ren=('#b8c8b0','#c09a58'),ip='bronz',mw=.040); ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.110,kat=3.2,**YES); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.36,1.45,1.030,(.100,.105),biye_=('bronz',.0030),mats=[dict(kb=(0,.005),dg=(.008,.020),cat=(.10,1.,28.),**KC,**KP)],uc=.040,W=wt,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.058,.056,.0085,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.012,.027),kt='bronz',**DER); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.064,'zirhli','Hips','bronz',yog=2.8,taban='kara',renk='#1c2421',amb=('ikiz',0,0,.86),hale=0,kt='bronz',al=.0022)
    KE=Isin([ks]+ET); L=[];L2=[] # kemerden sallanan küçük aynalar
    for s in (1,-1):
        for i,t in enumerate((.45,.66,.90,1.18)): h_=.075+.05*((i+(s<0))%2); r=KE.r([s*t],[1.0-h_])[0]+.026; p=v3(sin(s*t)*r,1.02-h_,cos(s*t)*r); n=nrm(v3(sin(s*t),0,cos(s*t))+rs.randn(3)*.1); L.append((kirik(p,n,v3(0,-1,0),.075,.040,rs,.0035),s)); L2.append((tup(np.array([p+v3(0,h_+.02,0)*.98-n*.006,p]),[.0026,.0026],5,2),s))
    for s in (1,-1): w=[('Hips',.70),('Thigh.L' if s>0 else 'Thigh.R',.30)]; M.ekle('belayna%d'%s,birlestir([q for q,z in L if z==s]),'aynakirik',w,aci=20,yog=1.4,**zem); M.ekle('belip%d'%s,birlestir([q for q,z in L2 if z==s]),'bronz',w,yog=.8,**zem)
    # --- kol ve bacak
    K.kolluk('zirhli',.42,.93,.013,1.02,yog=1.5,biye_=(.0036,'bronz'),kb=(.003,.006),dg=(.011,.024),cat=(.12,1.,30.),**KC,**KP); K.el(1500,.0012,1.2,**DER); K.eldiven('bronz','altin')
    K.pant(**KARA); K.konc(aomin=.42,**DER); K.ayak(burun=.030,**DER); K.ayakbant(((.030,.25),(.088,.0)),.018,toka_='bronz',**DER)
    # --- ikiz hançer: dalgalı namlu, yüz biçimli topuz, yeşil yazı
    for el in ('R','L'):
        K.hangi=el; K.kabza(-.13,.075,.0145,'#2c4438','#0c1410',.024,'bronz'); K.balcak(.085,.080,.0120,.040,'bronz',.016); yr=K.kilic(.085,.66,.040,.0085,.34,egri_=.120,oluk=.30,tur='celik',kt='bronz',cat=(.16,1.5,20.),renk='#7f948a',yog=2.,en_=lambda t:1.+.16*sin(t*19)*(1-t),**KC); K.yazit(yr,.08,.62,.021,.0062,isi=IS,guc=1.6,kt='bronz')
        K.silah('ucdiken',diken((-.036,0,.115),(-1,0,.55),.070,.0110,egr=(0,0,.030),yassi=.42,b0=(0,1,0)),'bronz',aci=40,yog=1.4)
    K.hangi='R'; K.bitir()
