"""Demir, yeni görünüş denemesi: tunç kuşaklı açık yüzlü miğfer, örme zırh peçe, örgülü kara sakal, kalın krem kürk ve çivit pelerin, yün kaftan üstüne perçinli deri zırh,
kalın tunç tokalı kemer, usta aletleri, dolama baldır, firuze yazılı koca çekiç. Renkler eski modelinki. Özgün tasarım; simge dağ tekesi."""
from giysi import *
HED=[('macrodetails/caucasian-male-young',.65),('macrodetails/asian-male-young',.35),('macrodetails/universal-male-young-maxmuscle-maxweight',.42),('macrodetails/universal-male-young-maxmuscle-averageweight',.58),('head/head-square',.45),('head/head-age-incr',.12),('nose/nose-scale-horiz-incr',.30),('nose/nose-hump-incr',.25),('armslegs/upperlegs-height-incr',.10),('expression/units/caucasian/eyebrows-left-down',.40),('expression/units/caucasian/eyebrows-right-down',.40)]+[(f'cheek/{q}-cheek-bones-incr',.35) for q in 'lr']
K=Kisi('demir2',HED,1.78,31); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
MAV=dict(renk='#23406e',renk2='#0b1730'); MAVK=dict(renk='#1a2f52',renk2='#080f20'); KAH=dict(renk='#5a3520',renk2='#1e0f07'); KOY=dict(renk='#33221a',renk2='#110a06'); KIZ=dict(renk='#7a2a1e',renk2='#280b07'); KARA=dict(dip='#0c0908',renk='#1d1613',uc='#3a2d24',tel=34.); KUR=dict(dip='#8a7a60',renk='#b9a888',uc='#ece2cb',kok=.2,tel=16.); KURZ=dict(dip='#8a7a60',renk='#93836a',uc='#c9bb9d',kok=0.,tel=16.); TEN='#b07f5c'; CEL=dict(taban='celik',kt='pirinc')
K.k_pant(buyut=.12,buk=.28); K.k_kol(.010,.27,.12); K.k_govde('yelek',.020,1.0,1.525,.055,.012,1.065,8,koltuk=1.30); K.k_konc(.40,.09,.14)
y1=lambda u:.004*sin(u*8+.3)
K.k_etek('altL',.06,pi+.08,1.045,lambda u:.45+.02*np.cos(u*pi),54,72,.24,.006,.012,4.6,sur=5.); K.k_etek('altR',-.06,-pi-.08,1.045,lambda u:.45+.02*np.cos(u*pi),54,72,.24,.006,.012,4.2,1.,sur=5.)
K.k_etek('on',-.33,.33,1.05,lambda u:.46+.09*(1-np.abs(u*2-1)),30,58,.23,.026,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.16)
if __name__=='__main__':
    H=K.hesap(); K.ark=.35; K.diz=1.13; K.disari('on',('altL','altR'),.010)
    # --- baş: çatık kaş, kara sakal, iki örgü ve halkalar
    K.bas(2500,2.3,TEN,1.15,1.9,-.006,goz=('#3a2a1c','#7a5a34')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.38,yanust=-.034,yz={**M.PR[-2]['mp']['yz'],'cene':GY-.100}); M.PR[-2]['mp'].pop('bantboya',None)
    K.sakal(boy=.21,gen=.058,n=112,kal=.0088,mat=KARA,uc=.62,on=.042,dal=.012,yog=1.15,yuk=1.35,onz=.062,cek=dict(dip='#0c0908',renk='#150f0c',uc='#241b16',tel=30.))
    for s in (1,-1):
        P=np.array([(s*.030,GY-.125,.112),(s*.034,GY-.20,.150),(s*.036,GY-.29,.166),(s*.036,GY-.385,.170)]); C,_,_=egri(P,44); g,T,sd,nd=orgu3(C,v3(0,0,1),np.interp(np.linspace(0,1,44),[0,.1,.8,1.],[.012,.0165,.0130,.005]),.056,.55,n=56,rs=rs); w=ss(g[0][:,1],1.36,1.56); M.ekle('sakalorgu%d'%s,g,'sac',[('Head',w),('Chest',1-w)],aci=180,yog=1.25,golgesiz=1,**zem,**KARA)
        M.ekle('orguhalka%d'%s,birlestir([tasi(halka3(.0200,q,16,.12),yoneR(T[i],(0,0,1))@don(90),C[i]) for i,q in ((9,.0085),(24,.0075),(38,.0085))]),'altin',[('Head',.35),('Chest',.65)],yog=1.6,**zem)
    # --- miğfer: tepe ışınlarıyla kalıplanan çelik kubbe, tunç kuşak, kaş siperi, burunluk
    pay=.017; c0=v3(0,GY+.030,.012); hy=lambda a:(GY+.050+.008*np.abs(sin(a)))*(np.cos(a)>.25)+(GY-.012)*(np.cos(a)<=.25)
    yuz_=K.kubbe(pay)
    A_=np.linspace(0,TAU,49); B_=np.r_[np.linspace(.12,1.2,9),1.38,1.52,pi/2-.005]; sv=np.exp(-((np.mod(A_*2/pi*1.+.5,1)-.5)/.10)**2)
    G=yuz_(A_[None],B_[:,None],.0)+0; tep=np.clip((B_-1.25)/.32,0,1)[:,None]; G=G+v3(0,1,0)*(tep**1.6*.020)[...,None]; w_=np.linalg.norm(np.diff(G[0],axis=0),axis=1).sum(); g=izgara(G,np.stack(np.broadcast_arrays((B_-B_[0])[:,None]*.115,A_[None]/TAU*w_),-1)); 
    M.ekle('migfer',kalin(g,.004),'zirhli','Head',aci=60,yog=1.9,kb=None,dg=None,pr=None,**CEL)
    # dört dikey tunç şerit ve tepe
    L=[]
    for a in (0,pi/2,pi,3*pi/2): bq=np.linspace(.14,1.50,15); P=yuz_(a,bq,.0045)+v3(0,1,0)*(np.clip((bq-1.25)/.32,0,1)**1.6*.020)[:,None]; n=nrm(P-c0); L.append(serit(P,n,np.tile(v3(cos(a),0,-sin(a)),(15,1)),.026,.0040))
    M.ekle('migferserit',birlestir(L),'zirhli','Head',aci=50,yog=2.2,taban='bronz',kb=(.0,.003),dg=(.0065,.0195),pr=None,kt='altin')
    tp=yuz_(0,pi/2-.01)+v3(0,.018,0); M.ekle('migfertepe',tasi(torna([(.0300,-.012),(.0310,-.004),(.0220,.006),(.0120,.014),(.0100,.024),(.0135,.030),(.0120,.036),(.0050,.052),(.0001,.070)],18),None,tp),'altin','Head',yog=1.6,**zem)
    # alın kuşağı
    a_=np.linspace(0,TAU,57); yk=lambda q:np.array([yuz_(a_,.10+q*0,.0)]); kus=[]
    for dr,db in ((-.001,-.115),(.0055,-.112),(.0070,0),(.0055,.112),(-.001,.115)): kus.append(yuz_(a_,.09+db+.035*np.exp(-(np.minimum(a_,TAU-a_)/.30)**2)*(1 if db>0 else .0),dr))
    kus=np.array(kus); w_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(kus[2],axis=0),axis=1))]; hk=float(np.linalg.norm(kus[3][0]-kus[1][0])); g=izgara(kus,np.stack(np.broadcast_arrays(np.array([0,.0002,hk/2,.0002,0])[:,None],w_[None]),-1)); M.ekle('migferkusak',g,'zirhli','Head',aci=50,yog=2.2,taban='celik',kb=(.0,.0032),dg=(.0060,.0125),pr=None,kt='altin')
    # kaş siperi ve burunluk
    def sip(u,v): a=(u-.5)*1.75; q=yuz_(a,-.035-.030*np.exp(-(a/.16)**2)+.045*np.abs(a/.87)**1.5+(v-.5)*.10,.007+.010*sin(v*pi)); return q[...,0],q[...,1],q[...,2]
    K.levhalar('kassiper',[(sip,18,4,.004)],'zirhli','Head',biye_=(.0022,'altin',44),yog=2.2,kb=(0,.0018),pr=None,**{**CEL,'kt':'pirinc'})
    p0=yuz_(0,-.05,.016); yb=GY-.036; zb=float(V[(np.abs(V[:,0])<.012)&(np.abs(V[:,1]-(GY-.030))<.012)][:,2].max())+.007
    def bur(u,v): y=p0[1]+(yb-p0[1])*v; w=np.interp(v,[0,.35,.8,1.],[.017,.0115,.0125,.0060]); x=(u-.5)*2*w; z=p0[2]+(zb+.0015-p0[2])*v**.8-.20*np.abs(x)*1.; return x,y,z
    K.levhalar('burunluk',[(bur,6,8,.0035)],'zirhli','Head',biye_=(.0016,'altin',30),yog=2.6,kb=(0,.002),pr=None,taban='celik',kt='pirinc')
    # örme zırh peçe: yanlar ve arka
    Pm=[]; tt=np.linspace(.70,TAU-.70,61); nr=16
    yB=yuz_(tt,-.015,.0); 
    for j in range(nr):
        q=j/(nr-1); y=yB[:,1]+(1.470-yB[:,1])*q; ar=np.array([.108,.150]); r0=np.hypot(yB[:,0],yB[:,2]-.0); th=np.arctan2(yB[:,0],yB[:,2]); hed=np.interp(np.abs(th),[0,.7,1.57,2.4,pi],[.150,.150,.158,.142,.138]); r=r0+(hed-r0)*ss(q,.15,1.)+.004+.0035*sin(np.arange(61)*.75)*q; Pm.append(np.stack([sin(th)*r,y,cos(th)*r-.0],1))
    Pm=np.array(Pm); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Pm[6],axis=0),axis=1))]; Hm=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Pm[:,30],axis=0),axis=1))]; g=izgara(Pm,np.stack(np.broadcast_arrays(L_[None],Hm[:,None]),-1)); w=ss(g[0][:,1],1.47,1.60); M.ekle('pece',kalin(g,.0035),'orgu_zirh',[('Head',np.r_[w,w]),('Chest',1-np.r_[w,w])],aci=120,yog=1.5,kes=False,su=105.,sv=118.)
    # --- gövde: yün kaftan kolları, perçinli deri zırh
    K.kumas('yelek',1900,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='zirhli',A='kenar',yog=1.2,taban='deri',kb=(.003,.008),dg=(.011,.030),pr=None,kt='bronz',**KAH)
    K.kol(1500,.85,**MAV)
    # kısa örme kol
    X=K.ag('kol'); u=((X[0]-K.SH)@K.da)/np.linalg.norm(K.EL-K.SH); Nk=vnor(*X); v,f,_=kes(X[0]+Nk*.0065,X[1],(u<.74)&(X[0][:,0]>.135)); g=seyrek(v,f,560); u2=((g[0]-K.SH)@K.da); nn=nrm(np.cross(K.da,(0,0,1.))); g=(g[0],g[1],np.stack([np.arctan2((g[0]-K.SH)@nn,(g[0]-K.SH)@np.cross(K.da,nn))*.075,u2],1)); M.ekle('ormekol',kalin(g,.003),'orgu_zirh',(lambda W:[(k,np.r_[q,q]) for k,q in W])(K.bw(g[0],('Chest','UpperArm.L'))),aci=120,ikiz=True,hi=(v,vnor(v,f)),yog=1.2,kes=False,su=105.,sv=118.)
    K.el(1500,.0008,1.4,'cilt',t0=-.05,renk=TEN,kil=.6,damar=1.); K.elsar(900,**KOY)
    # çapraz iki kayış ve göğüs halkası
    BI1=Isin([K.ag('yelek')]); K.kayis('capraz1',BI1,[(-.62,1.500),(-.30,1.42),(.05,1.33),(.45,1.20),(.75,1.10)],.034,.0045,tok=.30,**KOY); K.kayis('capraz2',BI1,[(.62,1.500),(.30,1.42),(-.05,1.33),(-.45,1.20),(-.75,1.10)],.034,.0075,tok=.72,**KOY)
    # --- pelerin ve kürk
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.046,F,4),F,m)[:2]; Lt=([0,.42,.62,.95,1.57,2.3,pi,4.0,4.71,5.33,5.66,5.86,TAU],[.008,.02,.13,.20,.21,.25,.27,.25,.21,.20,.13,.02,.008]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.118,.124,.132,.124]),([0,.7,1.57,pi],[1.500,1.520,1.560,1.570]),nv=26,nu=96,pay=.014,kalk=.030,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],26,0).ravel(); fu=fu[(Lk[fu]>.05).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    TX=float(sin(.60)*Isin([(kv,kf)]).r([.60],[1.375])[0]); wk=lambda P:(lambda L:[(k,w*.70) if k!='Chest' else (k,1-.70*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R')))
    akis=lambda P,N_:nrm(np.stack([P[:,0]*1.0,np.full(len(P),-.85),P[:,2]*1.0],1)); K.kurk('kurk',kv,kf,2500,(.085,.140),(.0064,.0105),wk,akis,mat=KUR,zmat=KURZ,sark=.36,egr=-.016,kab=(.26,.30),maske=lambda C,N_:(np.hypot(np.abs(C[:,0])-TX,(C[:,1]-1.415)*.55)>.070)*1.)
    K.pelerin('pelerin2',2200,kesik=((-.20,.10,.014),(.24,.13,.016)),amb='teke',ay=.62,am=.17,**MAVK)
    # tokalar ve zincir
    KI_=Isin([(kv,kf),K.ag('yelek')]); th=.60; r=KI_.r([th],[1.350])[0]+.060; o=v3(sin(th)*r,1.350,cos(th)*r); K.disk('kabara',o,nrm(v3(.5,.12,1)),.044,'zirhli','Chest','altin',yog=2.8,ikiz=True,taban='bronz',amb=('teke',0,-.02,.80),hale=1.04,kt='altin',al=.0016)
    q=np.linspace(-1,1,13); P=np.stack([q*(o[0]-.036),1.347-.040*(1-q**2),o[2]+.006+.020*(1-q**2)],1); M.ekle('zincir',zincir(P,.0095,24),'altin','Chest',yog=.8,**zem)
    # --- etek ve ön parça
    for a in ('altL','altR'): K.etk(a,'dokuma',5,4,yog=1.0,bant=(.008,.034,'pirinc'),toz=(.25,.6),yon=1 if a[-1]=='L' else 0,**MAV)
    K.etk('on','kilim',4,2,A2=True,yog=1.5,renk='#23406e',renk2='#0b1730',ren=('#d2a35a','#b9a888'),ip='pirinc',mw=.046)
    # yan deri levha etek: iki sıra
    # --- kuşak, kemer, toka
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.015,.105,kat=3.,**KIZ); KI=Isin([ks]); Q,T,N_,B=K.kemer(KI,1.070,.074,.008,.004,eg=lambda t:-.006*cos(t),mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.014,.034),kt='bronz',**KOY); 
    M.ekle('kemertokma',birlestir([tasi(pahli((.011,.040,.005),.003),np.stack([T[i],B[i],N_[i]],1),Q[i]+N_[i]*.0095) for i in (4,12,20,36,44,52)]),'pirinc','Hips',yog=1.4,**zem)
    K.disk('toka',Q[28]+N_[28]*.012+v3(0,-.004,0),N_[28],.068,'zirhli','Hips','altin',yog=3.0,taban='bronz',amb=('teke',0,-.02,.82),hale=1.05,kt='altin',al=.0024)
    KE=Isin([ks]+ET); wt=[('Hips',.55),('Thigh.L',.45)]; wr=[('Hips',.55),('Thigh.R',.45)]; K.kese('keseL',KE,[(1.05,.985,.042,.052)],KIZ,KOY); K.kese('keseR',KE,[(-1.15,.985,.036,.046)],KAH,KOY)
    # usta aletleri: maşa ve keski sol yanda
    a0=1.48; r=KE.r(np.full(5,a0),np.linspace(1.02,.80,5)).max()+.016; o=v3(sin(a0)*r,1.03,cos(a0)*r); f_=nrm(v3(cos(a0),0,-sin(a0))); L=[]
    for s in (1,-1): P=np.stack([o+f_*(s*.006)+v3(0,.050,0),o+f_*(s*.008),o+f_*(s*.004)+v3(0,-.090,0),o-f_*(s*.012)+v3(0,-.140,0),o-f_*(s*.020)+v3(0,-.190,0),o-f_*(s*.004)+v3(0,-.235,0)]); L.append(tup(egri(P,16)[0],.0050,6,15))
    n0=v3(sin(a0),0,cos(a0)); L.append(tasi(torna([(.009,-.004),(.009,.004)],10),yatik(o,n0)@don(90),o+v3(0,-.105,0)+n0*.004)); M.ekle('masa',birlestir(L),'demir2' if 0 else 'zirhli',wt,aci=60,yog=1.4,taban='kara',kb=None,pr=None,**zem)
    a1=1.72; r=KE.r(np.full(5,a1),np.linspace(1.02,.86,5)).max()+.014; o1=v3(sin(a1)*r,1.05,cos(a1)*r); M.ekle('keski',silindir(o1,o1+v3(0,-.17,0),[(.0001,0),(.0115,.0),(.0105,.06),(.0085,.30),(.0085,.75),(.0060,1.),(.0001,1.)],8),'zirhli',wt,aci=40,yog=1.3,taban='celik',kb=None,pr=None,**zem)
    M.ekle('aletkilif',birlestir([tasi(pahli((.025,.017,.015),.006),yatik(o,n0),o+v3(0,-.012,0)),tasi(pahli((.017,.015,.013),.005),yatik(o1,v3(sin(a1),0,cos(a1))),o1+v3(0,-.030,0))]),'kosele',wt,kenar=0,yog=1.2,**KOY,**zem)
    # --- kolluk: geniş çelik ve deri bilezik zırhı
    K.kolluk('zirhli',.18,.90,.008,1.,yog=1.6,biye_=(.0040,'altin'),taban='celik',kb=(.003,.006),dg=(.012,.026),pr=None,kt='altin') 
    K.kolbant('kollukbant',(.40,.66),.018,.0100,mat='kosele',**KOY)
    # --- bacak: dolama, dizlik, kürklü çizme
    K.bil=(.066,.122)
    K.pant(**MAVK); K.konc(aomin=.42,**KAH); K.dizlik('zirhli',kb=(.002,.005),pr=(.011,.024),**CEL); K.baldirlik('zirhli',**{**CEL,'kb':(.003,.006),'dg':(.012,.028),'pr':None})
    K.bacakbant('cizmebant',((.170,.004),(.300,-.004)),.022,**KOY); K.ayak(**KAH); K.ayakbant(((.030,.25),(.088,.0)),.020,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),**CEL)),**KOY)
    # --- çekiç
    BO,UST=-.52,.52
    g=tup(np.array([(0,0,BO),(0,0,-.25),(0,0,0),(0,0,.25),(0,0,UST)]),[.0165,.0160,.0165,.0170,.0180],12,40,b0=(0,1,0)); K.silah('sap',g,'tahta',aci=180,yog=1.2,renk='#4a2c1a',uc='#7c5436')
    a=np.linspace(0,TAU*10,125); K.silah('sargi',serit(np.stack([sin(a)*.0188,cos(a)*.0188,np.linspace(-.17,.15,125)],1),np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(125,1)),.030,.0030),'kosele',aci=60,yog=1.,**KAH)
    # baş: sekizgen gövde, iki yüzlü tokmak (x ekseni boyunca vurur)
    def tokmak(L,R0,z0,pah=.30): # L: [(x, yarı en y, yarı boy z)]; pahlı dikdörtgen kesit
        P=[]; 
        for x,hy_,hz in L: c=pah*min(hy_,hz); P.append([(x,-hy_+c,-hz),(x,hy_-c,-hz),(x,hy_,-hz+c),(x,hy_,hz-c),(x,hy_-c,hz),(x,-hy_+c,hz),(x,-hy_,hz-c),(x,-hy_,-hz+c),(x,-hy_+c,-hz)])
        P=np.array(P,float)+v3(0,0,z0); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[len(P)//2],axis=0),axis=1))]; x=np.array([q[0] for q in L]); return izgara(P,np.stack(np.broadcast_arrays(x[:,None],d[None]),-1))
    zb=UST-.005; HB=[(-.150,.0001,.0001),(-.150,.052,.066),(-.146,.057,.071),(-.112,.057,.071),(-.104,.046,.060),(-.052,.044,.056),(0,.046,.058),(.052,.044,.056),(.104,.046,.060),(.112,.057,.071),(.146,.057,.071),(.150,.052,.066),(.150,.0001,.0001)]
    g=tokmak(HB,0,zb); X=g[0]; A=np.stack([.150-np.abs(X[:,0]),X[:,2]-zb],1); K.silah('cekic',(X,g[1],A),'zirhli',aci=30,yog=2.2,taban='kara',kb=(.0015,.0045),dg=None,pr=None,kt='bronz')
    # yan yüz yazıları ve tunç bilezikler
    for s in (1,-1): 
        for sx in (1,-1): 
            u,v=np.meshgrid(np.linspace(-1,1,3),np.linspace(-1,1,3)); X=np.stack([sx*.078+u*.0225*s*1.,0*u+s*.0475,zb+v*.036],-1); K.silah(f'levha{s}{sx}',izgara(X,np.stack([.0225-np.abs(u*.0225),v*.036],-1)),'zirhli',aci=30,yog=2.6,taban='kara',kb=(.001,.0025),yz_=(-.0,.030),isi=('#17b5a2','#8ff5e6'),guc=.9,kt='bronz')
    L=[tokmak([(x-.013,.046,.060),(x-.011,.054,.068),(x+.011,.054,.068),(x+.013,.046,.060)],0,zb) for x in (-.030,.030)]; K.silah('cekicbant',birlestir(L),'bronz',aci=35,yog=1.6)
    for s in (1,-1): K.disk('cekictoka%d'%s,v3(0,s*.056,zb),v3(0,s,0),.030,'zirhli','Hand.R','altin',yog=2.6,taban='bronz',amb=('teke',0,-.02,.82),hale=1.05,kt='altin',al=.0012,**({})) if 0 else None
    K.silah('cekicbilezik',birlestir([tasi(torna([(.0185,z-.018),(.0250,z-.012),(.0235,z),(.0250,z+.012),(.0185,z+.018)],16),don(90)) for z in (UST-.095,.20,-.20)]+[tasi(torna([(.0170,.055),(.0215,.045),(.0230,.010),(.0290,-.006),(.0290,-.024),(.0180,-.036),(.0001,-.040)],16),don(90),(0,0,BO)),tasi(torna([(.0200,-.01),(.0260,.0),(.0240,.012),(.0120,.022),(.0060,.052),(.0001,.066)],14),don(-90)@don(180,0,0) if 0 else np.array([[1,0,0],[0,0,1],[0,1,0]],float).T,(0,0,zb+.066))]),'bronz',yog=1.6)
    K.bitir(sap=(.165,.148)) if 0 else K.bitir()
