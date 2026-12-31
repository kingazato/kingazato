"""Kömür Han, yeni görünüş denemesi: yer altındaki ocakların hanı. Kömürleşmiş, çatlaklarından kor sızan dev gövde; kafasından taç, omuzlarından sırt gibi yükselen kömür kristalleri,
kırık bukağı ve zincirler, demir boyunduruk, kat kat kösele etek ve içi yanan koca kömür topuz. Renkler eski modelinki (kül grisi, kömür, kor). Özgün tasarım; simge alev."""
from bey import *
HED=[('macrodetails/asian-male-young',.5),('macrodetails/caucasian-male-young',.5),('macrodetails/universal-male-young-maxmuscle-averageweight',.80),('macrodetails/universal-male-young-maxmuscle-maxweight',.75),('head/head-square',.8),('chin/chin-width-incr',.7),('chin/chin-height-decr',.2),('head/head-age-incr',.6),('expression/units/caucasian/eyebrows-left-down',.9),('expression/units/caucasian/eyebrows-right-down',.9),('expression/units/caucasian/mouth-depression',.6),('nose/nose-hump-incr',.6),('torso/torso-vshape-incr',.75),('torso/torso-scale-horiz-incr',.95),('torso/torso-scale-depth-incr',.75),('torso/torso-muscle-pectoral-incr',.9),('torso/torso-muscle-dorsi-incr',1.),('measure/measure-shoulder-dist-incr',.85),('neck/neck-scale-horiz-incr',.95),('neck/neck-scale-depth-incr',.7)]+[(f'armslegs/{q}-upperarm-muscle-incr',1.) for q in 'lr']+[(f'armslegs/{q}-upperarm-scale-horiz-incr',.65) for q in 'lr']+[(f'armslegs/{q}-lowerarm-muscle-incr',1.) for q in 'lr']+[(f'armslegs/{q}-lowerarm-scale-horiz-incr',.45) for q in 'lr']
K=Bey('komur2',HED,1.80,71); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
KOY=dict(renk='#2e211a',renk2='#0e0806'); DER=dict(renk='#40291d',renk2='#150b07'); KUM=dict(renk='#2c2624',renk2='#0d0a09'); DEM=dict(taban='kara',renk='#3a3634',kt='bronz'); KC=dict(catr=('#e03a08','#ffc050')); TEN='#5d5f66'
K.k_pant(y0=.35,buyut=.12,buk=.28); K.k_konc(.40,.09,.12)
y1=lambda u:.016*sin(u*17+.3)+.014*sin(u*41+1.)
K.k_etek('altL',.05,pi+.06,1.045,lambda u:.56+.04*np.cos(u*pi)+y1(u),56,64,.26,.006,.010,4.8,sur=5.); K.k_etek('altR',-.05,-pi-.06,1.045,lambda u:.56+.04*np.cos(u*pi)+y1(u+.4),56,64,.26,.006,.010,4.4,1.,sur=5.)
K.k_etek('on',-.34,.34,1.05,lambda u:.64+.06*(1-np.abs(u*2-1))+y1(u)*.7,30,70,.20,.030,.003,1.2)
if __name__=='__main__':
    H=K.hesap(); K.ark=.30; K.diz=1.10; K.disari('on',('altL','altR'),.012)
    # --- baş: kor gözlü kömür yüz, kaş kemiği, kristal taç ve kristal sakal
    K.bas(2600,2.3,TEN,.0,.0,-.0045); q=M.PR[-2]; q['mat']='yuz'; q['mp'].update(yas=1.,cat=(.375,1.4,58.),**KC); K.gozkor(('#ff3a08','#ffb850'),1.9); c0=v3(0,GY+.030,.012); ky=K.kubbe(.000)
    L=[]
    for b,n_,h,r,yat in ((.02,17,.085,.019,1.),(.30,17,.105,.021,.80),(.58,15,.130,.024,.55),(.90,11,.155,.027,.32),(1.25,6,.150,.028,.15)): # saç yerine alından enseye kristal sıraları
        for a in np.linspace(-pi,pi,n_+1)[:-1]+rs.rand()*.3:
            al=abs((a+pi)%TAU-pi); 
            if b<al*0+.38*(1-ss(al,.90,1.30)): continue
            aa=a+rs.randn()*.07; p=np.array(ky(aa,b+rs.randn()*.04,-.012)).ravel(); n=nrm(p-c0); d=nrm(n*v3(1,.5,1)*yat+v3(0,.95,-.18)); on=np.exp(-((al/.5)**2+((b-.58)/.25)**2)); L.append(kristal(p,d,h*(.70+.55*rs.rand())*(1+.45*on),r*(.75+.5*rs.rand()),rs,rs.randint(5,7)))
    M.ekle('kristaltac',birlestir(L),'komur','Head',aci=12,yog=1.6,ol=36.,cat=(.42,2.0,26.),**KC,**zem)
    M.ekle('kaskristal',birlestir([kristal(np.array(ky(s*x,-.02+.10*x,-.006)).ravel()+v3(0,-.004,0),v3(s*(.25+.9*x),.55+.5*x,.55),.034+.030*x,.0125,rs,5) for s in (1,-1) for x in (.16,.30,.45,.60)]),'komur','Head',aci=12,yog=1.8,ol=44.,cat=(.36,1.8,34.),**KC,**zem)
    L=[]; Yb=K._yb if hasattr(K,'_yb') else Isin([(lambda k:(k[0],ucg(k[1])))(kes(V,F,K.wo('Head')>.5))]) # çene boyunca sarkan kristal sakal
    for k,(y,dy,nn,am) in enumerate(((GY-.096,.075,9,.98),(GY-.118,.115,9,.80),(GY-.132,.150,6,.45))):
        for a in np.linspace(-am,am,nn)+rs.randn(nn)*.03: r=Yb.r([a],[max(y+.055*(a/.95)**2*(k==0),GY-.128)])[0]; r=r if r>.03 else .085; p=v3(sin(a)*(r-.006),y+.052*(a/.95)**2,cos(a)*(r-.006)-.010*(k==2)); L.append(kristal(p,v3(sin(a)*.50,-1.,cos(a)*.62),dy*(.75+.5*rs.rand()),.0165*(.8+.45*rs.rand()),rs,5))
    M.ekle('kristalsakal',birlestir(L),'komur','Head',aci=12,yog=1.6,ol=44.,cat=(.36,1.8,34.),**KC,**zem)
    # --- çatlak gövde
    K.govde(n=6200,yog=1.15,el=True,renk=TEN,cat=(.40,1.7,19.),kil=0.,damar=.4,yara=[(1.33,-.06,.05,.4)],**KC)
    BI=Isin([kes(V+N*.006,F,K.wo('Chest','UpperArm.L','UpperArm.R','Hips')>.6)[:2]])
    # --- ocak göğüs: yanık demir levha, ortasında ızgaralı ocak kapağı
    K.gogus(.026,1.075,1.520,2100,.010,30,.010,koltuk=1.27,yaka=-.005,biye_=('karacelik',.0060),kb=(.003,.008),pr=(.018,.042),cat=(.15,1.7,20.),**KC,**DEM); GI=Isin([(K.GG[0],ucgen(K.GG[1]))]); cy=1.250; r=GI.r([0.],[cy])[0]; n=nrm(v3(0,.04,1)); o=v3(0,cy,r+.010); R0=yoneR(n,(0,1,0)); RT=R0@don(90)
    M.ekle('ocakcember',tasi(torna([(.098,-.030),(.102,.012),(.109,.024),(.124,.025),(.131,.010),(.133,-.040)],40),RT,o),'karacelik','Chest',aci=40,yog=1.8,**zem); a=np.linspace(0,TAU,13)[:-1]; P=o+np.stack([cos(a)*.1175,sin(a)*.1175,0*a+.0245],1)@R0.T; M.ekle('ocakpercin',percin(P,np.tile(n,(12,1)),.0075,8),'bronz','Chest',yog=1.3,**zem)
    M.ekle('ocakkor',tasi(torna([(.106,.006),(.075,.011),(.040,.013),(.0001,.014)],32),RT,o),'komur','Chest',aci=180,yog=2.2,kes=False,ol=44.,cat=(1.05,2.3,34.),catr=('#d83206','#ffb03a'))
    L=[]
    for x in (-.066,-.033,0.,.033,.066): h=np.sqrt(.106**2-x*x); q=np.linspace(-1,1,9); L.append(tup(o+np.stack([0*q+x,q*h,.018+.014*(1-q*q)],1)@R0.T,.0062,6,None))
    for y in (-.040,.040): h=np.sqrt(.106**2-y*y); q=np.linspace(-1,1,9); L.append(tup(o+np.stack([q*h,0*q+y,.024+.014*(1-q*q)],1)@R0.T,.0068,6,None))
    M.ekle('ocakizgara',birlestir(L),'karacelik','Chest',yog=1.6,**zem)
    # boyunda kopuk demir halka
    a=np.linspace(-2.75,2.75,40); q=np.stack([sin(a)*.128,1.500-.034*cos(a),cos(a)*.128+.016],1); M.ekle('boyunhalka',tup(q,.0135,10,20),'karacelik','Chest',yog=1.5,**zem)
    # --- omuzlarda ve sırtta kristal kümeleri
    LB=Isin([(V,ucg(F))]); 
    def kume(ad,W,merk,yon,yay,adet,boy_,r_,ikiz=False,yk=.5):
        L=[]
        for i in range(adet):
            q=(i+.5)/adet; a=i*2.39996; rr=np.sqrt(q); off=v3(rs.randn()*.012,0,0); e1=nrm(np.cross(yon,v3(0,0,1))); e2=np.cross(yon,e1); p0=merk+(e1*cos(a)*yay[0]+e2*sin(a)*yay[1])*rr; h=LB.T.ray_cast(Vector(p0+yon*.30),Vector(-yon),.6); 
            if h[0] is None: continue
            p=np.array(h[0]); n=np.array(h[1])
            if np.linalg.norm(p-merk)>max(yay)*1.35 or n@yon<.05: continue
            d=nrm(yon*1.1+nrm(p-merk+1e-6)*rr*.75+n*.35+v3(0,yk,0)); L.append(kristal(p-n*.012,d,boy_*(1.15-.70*rr)*(.8+.4*rs.rand()),r_*(1.05-.35*rr)*(.85+.35*rs.rand()),rs,rs.randint(5,8)))
        M.ekle(ad,birlestir(L),'komur',W,ikiz=ikiz,aci=12,yog=1.35,ol=30.,cat=(.42,2.1,20.),**KC,**zem)
    SH=K.SH; kume('kristalomuz',[('UpperArm.L',.46),('Chest',.54)],SH+v3(.030,.0,.0),nrm(v3(.62,1.,.05)),(.110,.115),30,.205,.040,ikiz=True); kume('kristalsirt','Chest',v3(0,1.420,-.10),nrm(v3(0,.55,-1.)),(.19,.13),24,.200,.038,yk=1.6)
    # --- kollar: demir bukağı, kopuk zincir, el sargısı
    K.kolluk('zirhli',.52,.93,.012,1.02,yog=1.5,biye_=(.0060,'karacelik'),kb=(.003,.007),pr=(.016,.036),**DEM); K.kolbant('kolbant',(.20,.34),.026,.0095,**DER)
    o=K.ony(np.array([.74]),np.array([1.2]),np.array([.075])).ravel()
    for s,l in ((1,.34),(-1,.24)): p=o*v3(s,1,1); q=np.linspace(0,1,24)[:,None]; C=p+q*v3(s*.012,-l,.03)+np.c_[0*q,0*q,.012*sin(q*7)]; M.ekle('kopukzincir%d'%s,zincir(C,.0175,int(l/.034)),'karacelik','Forearm.L' if s>0 else 'Forearm.R',yog=1.,**zem)
    # --- bel ve etek
    for a in ('altL','altR'): K.etk(a,'zirhli',4,3,A2=True,yog=1.25,taban='deri',yon=1 if a[-1]=='L' else 0,kb=(.004,.0085),pr=(.020,.040),kt='karacelik',cat=(.10,1.5,24.),**KC,**DER)
    K.etk('on','kilim',4,2,A2=True,yog=1.35,renk='#5a2016',renk2='#1f0806',ren=('#b0703a','#8a7a6a'),ip='bronz',mw=.052)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.belv,(K.GG[0],ucgen(K.GG[1])),kes(V+N*.010,F,K.wo('Chest','Hips')>.6)[:2],*ET]); ks=K.kusak(KB,1.012,.120,kat=3.2,**KUM); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.46,1.60,1.030,(.120,.120),biye_=('karacelik',.0042),mats=[dict(kb=(0,.006),pr=(.016,.036),cat=(.14,1.6,24.),**KC,**DEM)],uc=.030,W=wt,pay=.010)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.066,.092,.0095,.004,mat='zirhli',taban='deri',kb=(.004,.0085),pr=(.020,.042),kt='karacelik',**DER); K.disk('toka',Q[28]+N_[28]*.014,N_[28],.084,'zirhli','Hips','karacelik',yog=2.6,taban='bronz',amb=('alev',0,.02,.80),hale=1.05,kt='altin',al=.0024)
    KE=Isin([ks]+ET+[K.belv]); q=np.linspace(0,1,40)
    for k,(a0,a1,sr) in enumerate(((.55,2.2,.13),(-.55,-2.2,.13),(.62,1.7,.075))): th=a0+(a1-a0)*q; y=1.050-sr*4*q*(1-q); r=np.array([KE.r([t],[yy])[0] for t,yy in zip(th,y)])+.046; M.ekle('belzincir%d'%k,zincir(np.stack([sin(th)*r,y,cos(th)*r],1),.0150,20),'karacelik',[('Hips',.80),('Thigh.L' if a0>0 else 'Thigh.R',.20)],yog=.9,**zem)
    # --- bacak
    K.pant(**KUM); K.konc(aomin=.42,**KOY); K.dizlik('zirhli',uc=None,k=1.08,kb=(.002,.006),pr=(.013,.026),cat=(.2,1.5,30.),**KC,**DEM); K.baldirlik('zirhli',biye_=('karacelik',),kb=(.003,.007),pr=(.016,.036),cat=(.18,1.6,22.),**KC,**DEM); K.ayak(**KOY); K.ayakbant(((.030,.25),(.088,.0)),.022,burun=('zirhli',dict(kb=(.002,.006),pr=(.012,.022),**DEM)),toka_='karacelik',**DER)
    # --- topuz: ham kütük sap, demir kuşaklar, içi yanan kömür kaya
    BO,UST=-.62,.66; P=np.array([(0,0,BO),(.004,.003,-.3),(0,-.002,0),(-.003,.002,.35),(0,0,UST)]); K.silah('sap',tup(P,[.0215,.0205,.0195,.0225,.0270],12,40,b0=(0,1,0)),'tahta',aci=180,yog=1.,renk='#2a1a12',uc='#5a3c28')
    a=np.linspace(0,TAU*9,118); K.silah('sargi',serit(np.stack([sin(a)*.0218,cos(a)*.0218,np.linspace(-.17,.16,118)],1),np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(118,1)),.032,.0036),'kosele',aci=60,yog=1.,**DER)
    zb=.80; L=[]; 
    for i in range(64):
        z=1-2*(i+.5)/64; a=i*2.39996; d=v3(np.sqrt(1-z*z)*cos(a),np.sqrt(1-z*z)*sin(a),z); d=nrm(d+rs.randn(3)*.12); k=1-.35*(d[2]<-.75); L.append(kristal(v3(0,0,zb)+d*v3(.052,.052,.070),d+v3(0,0,.12),(.062+.050*rs.rand())*k*(1+.45*(abs(d[2])<.5)*(rs.rand()<.35)),.030*(.85+.4*rs.rand()),rs,rs.randint(5,7),uc=.35))
    K.silah('kaya',birlestir(L),'komur',aci=12,yog=1.5,ol=24.,cat=(.50,2.4,16.),**KC); K.silah('kayaic',kure((0,0,zb),(.070,.070,.086),16,12),'kor',aci=180,yog=.6,renkler=('#c02a06','#ff9a34'),guc=2.)
    K.silah('kusak',birlestir([tasi(torna([(.024,z-.016),(.033,z-.012),(.0335,z+.012),(.024,z+.016)],18),don(90)) for z in (.52,.60,-.30,-.52)]+[tasi(torna([(.030,.645),(.050,.655),(.056,.690),(.040,.715)],18),don(90)),tasi(torna([(.021,-.60),(.030,-.615),(.030,-.650),(.016,-.675),(.0001,-.68)],14),don(90))]),'karacelik',aci=50,yog=1.5)
    for k in range(4): a=k*pi/2+pi/4; d=v3(cos(a),sin(a),0); K.silah('cene%d'%k,tup(egri(np.array([d*.040+v3(0,0,.68),d*.098+v3(0,0,.73),d*.128+v3(0,0,.80),d*.104+v3(0,0,.885),d*.050+v3(0,0,.935)]),16)[0],np.linspace(.016,.008,16),5,None,rb=np.linspace(.010,.006,16),b0=(0,0,1)),'karacelik',aci=40,yog=1.4)
    K.bitir()
