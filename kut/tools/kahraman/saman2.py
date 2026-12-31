"""Şaman, yeni görünüş denemesi: ak saçlı ak sakallı bilge; geyik boynuzlu tunç taç, ak kürk manto, tunç yaprak omuzluk, bronz işlemeli kat kat firuze kaftan, bol yen,
tunç şaman aynası, çıngıraklar, sırtta boyalı davul, boynuz pençeli kristal asa. Renkler eski modelinki. Özgün tasarım; simge ak geyik."""
from giysi import *
HED=[('macrodetails/asian-male-old',.60),('macrodetails/caucasian-male-old',.40),('macrodetails/universal-male-old-averagemuscle-averageweight',1.),('macrodetails/proportions/male-old-averagemuscle-averageweight-idealproportions',.7),('head/head-age-incr',.35),('head/head-rectangular',.25),('nose/nose-hump-incr',.35),('nose/nose-scale-vert-incr',.3),('armslegs/upperlegs-height-incr',.2),('armslegs/lowerlegs-height-incr',.2),('expression/units/caucasian/eyebrows-left-down',.25),('expression/units/caucasian/eyebrows-right-down',.25)]+[(f'cheek/{q}-cheek-bones-incr',.55) for q in 'lr']
K=Kisi('saman2',HED,1.80,23); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
FIR=dict(renk='#1f7f86',renk2='#0a3338'); FIRK=dict(renk='#15565e',renk2='#072328'); KREM=dict(renk='#b9ab92',renk2='#5f5341'); KAH=dict(renk='#5f3c26',renk2='#20120a'); KOY=dict(renk='#3a261b',renk2='#140c07'); AK=dict(dip='#6e675f',renk='#c9c4ba',uc='#f4f1ea',tel=36.); KUR=dict(dip='#7f796f',renk='#a29c92',uc='#e6e2d8',kok=.25,tel=16.); KURZ=dict(dip='#8a847a',renk='#8f897f',uc='#c9c4ba',kok=0.,tel=16.); TEN='#a87a5a'
K.k_pant(buyut=.10,buk=.25); K.k_kol(.010,.95,.10); K.k_govde('yelek',.016,1.0,1.530,.050,.035,1.065,7,koltuk=1.30); K.k_konc(.44,.095,.16)
# bol yen: omuzdan bileğe genişleyen dış kol
m=(K.wo('UpperArm.L','Forearm.L')>.05)&(V[:,0]>.11); t_=((V-K.EL)@K.db)/K.Lf; ge=.024+.062*np.clip((t_+.35)/1.25,0,1)**1.6; v,f,_=kes(V+N*ge[:,None]+v3(0,-1,0)*(.05*np.clip(t_+.2,0,1.2)**2)[:,None],F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,10); v,f=dilimle(v,f,np.minimum((v-K.SH)@v3(.95,-.2,0)+.030,.80-((v-K.EL)@K.db)/K.Lf)); ke=np.zeros(len(v)); ke[kenar(f)]=1; ke*=((v-K.EL)@K.db<.05); K.yaz('yen',v,f,ke,[(V+N*.013,F)],2,kare=50,buyut=.10,buk=.35,ger=13,yer=1.,sur=5.)
y1=lambda u:.004*sin(u*9+.3)
K.k_etek('altL',.05,pi+.10,1.045,lambda u:.80+.02*u,64,84,.265,.008,.014,5.,sur=5.); K.k_etek('altR',-.05,-pi-.10,1.045,lambda u:.80+.02*u,64,84,.265,.008,.014,4.6,1.,sur=5.)
K.k_etek('ustL',.36,pi-.42,1.05,lambda u:.58-.14*u+y1(u),52,64,.31,.022,.012,3.5,.4); K.k_etek('ustR',-.36,-pi+.42,1.05,lambda u:.58-.14*u+y1(u),52,64,.31,.022,.012,3.3,1.2)
K.k_etek('on',-.30,.30,1.05,lambda u:.70+.05*(1-np.abs(u*2-1)),30,76,.27,.028,.002,1.2); K.k_etek('serit1',-.86,-.66,1.045,lambda u:.46+.03*u,14,50,.335,.042,.003,1.,buk=.15); K.k_etek('serit2',.70,.90,1.045,lambda u:.52-.03*u,14,56,.335,.042,.003,1.,1.,buk=.15)
if __name__=='__main__':
    H=K.hesap(); K.ark=.06; K.bal=.80; K.diz=1.10
    for a in ('ustL','ustR'): K.disari(a,('altL','altR'),.020)
    K.disari('on',('altL','altR','ustL','ustR'),.007); K.disari('serit1',('altL','altR','ustL','ustR'),.007); K.disari('serit2',('altL','altR','ustL','ustR'),.007)
    # --- baş: yaşlı yüz, ak kaş, uzun ak sakal ve saç
    K.bas(2600,2.3,TEN,.55,1.7,-.004,goz=('#3b5a58','#8fc4bd')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=1.,yanust=-.034,kil='#99948a',yz={**M.PR[-2]['mp']['yz'],'cene':GY-.100},boyar='#17626a',bantboya=None); M.PR[-2]['mp'].pop('bantboya')
    K.sakal(boy=.30,gen=.050,n=112,kal=.0086,mat=AK,uc=.42,on=.040,dal=.014,yog=1.15,cek=dict(dip='#8a847a',renk='#b5afa4',uc='#d4cfc5',tel=30.))
    c0=v3(0,GY-.120-.075,.128); 
    K.sac(sac0=46.,sak=.8,son=1.20,n=78,hac=.010,mat=AK,arka=-.165,yan=1.15,kal=.0092,yog=1.1,dalga=.012)
    for s in (1,-1):
        P=np.array([(s*.076,GY+.035,.066),(s*.092,GY-.020,.070),(s*.104,GY-.10,.085),(s*.112,GY-.20,.128),(s*.106,GY-.32,.150),(s*.100,GY-.42,.150)]); C,_,_=egri(P,50); g,T,sd,nd=orgu3(C,v3(s,0,.35),np.interp(np.linspace(0,1,50),[0,.1,.8,1.],[.0095,.0120,.0095,.004]),.048,.55,n=70,rs=rs); w=ss(g[0][:,1],1.44,1.58); M.ekle('sakak%d'%s,g,'sac',[('Head',w),('Chest',1-w)],aci=180,yog=1.2,golgesiz=1,**zem,**AK)
        M.ekle('sakakhalka%d'%s,birlestir([tasi(halka3(.0150,.0080,14),yoneR(T[i],(0,0,1))@don(90),C[i]) for i in (16,32,44)]),'bronz',[('Head',.4),('Chest',.6)],yog=1.4,**zem); M.ekle('sakakboncuk%d'%s,birlestir([kure(tuple(C[i]),(.0125,)*3,10,7) for i in (24,39)]),'siyah',[('Head',.4),('Chest',.6)],yog=1.,renk='#1f8f96',pr=.25,**zem)
    # --- keçe börk ve boynuzlu tunç taç
    yz_=K.kubbe(.0165); A_=np.linspace(0,TAU,41); B_=np.r_[np.linspace(.10,1.25,8),1.45,pi/2-.01]; dik=np.exp(-(np.minimum(np.mod(A_,pi/2),pi/2-np.mod(A_,pi/2))/.085)**2); G=yz_(A_[None],B_[:,None],.0)+v3(0,1,0)*(np.clip((B_-1.0)/.55,0,1)[:,None]**1.5*.022)[...,None]; w_=np.linalg.norm(np.diff(G[0],axis=0),axis=1).sum(); da=np.minimum(np.mod(A_,pi/2),pi/2-np.mod(A_,pi/2)); g=izgara(G,np.stack(np.broadcast_arrays(da[None]*np.cos(B_)[:,None]*.11+.0,B_[:,None]*.115),-1)); M.ekle('bork',g,'kilim' if 0 else 'dokuma','Head',aci=180,yog=1.5,bant=(.0008,.011,'pirinc'),**FIRK); tp=yz_(0.,pi/2-.01)+v3(0,.022,0); M.ekle('borktepe',tasi(torna([(.0200,-.004),(.0195,.003),(.0120,.008),(.0085,.016),(.0105,.022),(.0060,.030),(.0001,.034)],16),None,tp),'altin','Head',yog=1.6,**zem)
    TI=lambda a,y:(lambda h:.18-h[3] if h[0] is not None else .09)((K.tepeisin(0,pi/2),K._ti.ray_cast(Vector(v3(sin(a)*.18,y,.035+cos(a)*.18)),Vector(v3(-sin(a),0,-cos(a))),.2))[1]); a_=np.linspace(0,TAU,57); yt=lambda a:GY+.050+.012*cos(a)-.012*np.exp(-((np.abs(np.mod(a+pi,TAU)-pi)-1.57)/.5)**2); rt=gf(np.array([TI(a,float(yt(a))) for a in a_])[:-1],2.,mode='wrap'); rt=np.r_[rt,rt[0]]+.013
    X=np.stack([np.stack([sin(a_)*(rt+dr),yt(a_)+dy*(1+.55*np.exp(-(np.minimum(a_,TAU-a_)/.42)**2)*(dy>0)),.035+cos(a_)*(rt+dr)],1) for dr,dy in ((-.002,-.0145),(.0035,-.0145),(.0050,0),(.0040,.0165),(-.0015,.0165))]); w_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[2],axis=0),axis=1))]; g=izgara(X,np.stack(np.broadcast_arrays(np.array([0,.0002,.0155,.0002,0])[:,None],w_[None]),-1)); M.ekle('tac',g,'zirhli','Head',aci=50,yog=2.4,taban='bronz',kb=(.0,.0028),pr=(.0085,.024),kt='altin')
    P0=v3(0,GY+.072,.035+rt[0]+.006); K.disk('tactas',P0,(0,.18,1),.0185,'kristal','Head','bronz',yog=2.6,ic='#aef4ee',dis='#128a94',guc=.25,kub=.55)
    def catal(s): # geyik boynuzu: ana gövde ve dallar
        L=[]; o=v3(s*.070,GY+.070,.030); A=lambda *q:[o+v3(s*x,y,z) for x,y,z in q]; ek=lambda p,r,n:L.append((lambda g:(g[0],g[1],g[2]))(boynuz(p,r,8,n)))
        ek(A((-.012,-.012,0),(.018,.030,-.010),(.070,.085,-.050),(.125,.160,-.065),(.145,.245,-.040),(.120,.325,-.005)),[.0165,.0160,.0140,.0120,.0090,.0014],18); ek(A((.020,.034,-.012),(.030,.055,.030),(.036,.095,.070),(.030,.140,.088)),[.0105,.0098,.0070,.0010],9); ek(A((.076,.094,-.053),(.110,.105,-.020),(.140,.140,.015),(.146,.190,.030)),[.0100,.0092,.0066,.0010],9); ek(A((.127,.166,-.065),(.165,.185,-.085),(.195,.230,-.090),(.200,.285,-.075)),[.0092,.0082,.0058,.0009],9); ek(A((.145,.246,-.040),(.125,.275,-.075),(.120,.320,-.095)),[.0072,.0060,.0009],7); return birlestir(L)
    for s in (1,-1): M.ekle('boynuz%d'%s,catal(s),'boynuzsu','Head',aci=180,yog=1.5,boyu=.40,dip='#6a4c30',renk='#b79c74',uc='#f1e6cc',halka=420.,hal=.35,**zem); M.ekle('boynuzdip%d'%s,tasi(torna([(.0180,-.012),(.0235,-.008),(.0245,.002),(.0200,.010),(.0165,.014)],16),yoneR(nrm(v3(s*.030,.042,-.010)),(0,0,1))@don(90),v3(s*.064,GY+.066,.030)),'bronz','Head',yog=1.8,**zem)
    # taçtan sarkan boncuklar
    L=[];Lb=[]; 
    for s in (1,-1):
        for i,(a,l) in enumerate(((1.02,.075),(1.20,.095),(1.38,.080))): r=np.interp(a,a_,rt)+.004; o=v3(s*sin(a)*r,float(yt(a))-.014,.035+cos(a)*r); L.append(tup(np.stack([o,o+v3(s*.004,-l*.5,.004),o+v3(s*.004,-l,.004)]),.0016,4,3)); Lb+=[kure(tuple(o+v3(s*.004,-l*q,.004)),(.0052 if q<1 else .0080,)*3,6,4) for q in (.4,.7,1.)]
    M.ekle('tacip',birlestir(L),'bronz','Head',yog=.8,**zem); M.ekle('tacboncuk',birlestir(Lb),'siyah','Head',yog=.8,renk='#1f8f96',pr=.25,**zem)
    # --- gövde
    K.kumas('yelek',1700,('Hips','Chest','UpperArm.L','UpperArm.R'),A='kenar',yog=1.1,bant=(.006,.026,'pirinc'),**FIR)
    K.kol(1000,.7,**KREM); X,F_=K.ag('yen'); K.kumas('yen',1500,('Chest','UpperArm.L','Forearm.L'),A='kenar',yog=1.0,ikiz=True,bant=(.007,.040,'pirinc'),**FIR)
    K.el(1700,.0008,1.5,'cilt',t0=-.05,renk=TEN,kil=0.,damar=1.6)
    # bilek bandı
    K.kolbant('bilekbant',(.90,.965),.020,.0085,toka_=None,mat='bant',taban='kosele',yari=.010,desen='baklava',kt='bronz',kenar=0,**KAH)
    # --- önlük: bronz levhalı orta şerit
    YI=Isin([K.ag('yelek')]); nv_,nu_=26,9; yv=np.linspace(1.50,1.07,nv_); tv=np.linspace(-1,1,nu_); w=np.interp(yv,[1.07,1.3,1.50],[.060,.064,.050]); Xs=np.zeros((nv_,nu_,3))
    for i,y in enumerate(yv): x=tv*w[i]; r=YI.r(np.arctan2(x,.14),np.full(nu_,y)); r=gf(r,1.5,mode='nearest'); t=np.arctan2(x,.14); Xs[i]=np.stack([sin(t)*r,0*t+y,cos(t)*r+.009],1)
    Xs[:,:,2]=gf(Xs[:,:,2],2,axis=0,mode='nearest'); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Xs[:,4],axis=0),axis=1))]; g=izgara(Xs,np.stack(np.broadcast_arrays(tv[None]*.060,L_[:,None]),-1)); M.ekle('gogusluk',kalin(g,.004),'kilim',K.bw(g[0],('Hips','Chest')).__class__([(k,np.r_[q,q]) for k,q in K.bw(g[0],('Hips','Chest'))]),aci=60,yog=1.7,yari=.060,boy=9.,cam=2.,mw=.040,renk='#5f3c26',renk2='#26150c',ren=('#d2a35a','#2f9aa0'),ip='pirinc')
    # --- kürk manto
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.044,F,4),F,m)[:2]; Lt=([0,.22,.40,.8,1.57,2.3,pi,4.0,4.71,5.5,5.88,6.06,TAU],[.012,.05,.22,.30,.30,.36,.42,.36,.30,.30,.22,.05,.012]); X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.108,.112,.118,.114]),([0,.7,1.57,pi],[1.520,1.540,1.575,1.590]),nv=30,nu=96,pay=.012,kalk=.026,Lt=Lt); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],30,0).ravel(); ok=(Lk[fu]>.04).all(1); fu=fu[ok]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); kv,kf=Xv[ix],r_[fu]
    wk=lambda P:(lambda L:[(k,w*(.60 if k!='Chest' else 1.)) if k!='Chest' else (k,1-.60*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R')))
    akis=lambda P,N_:nrm(np.stack([P[:,0]*.7,np.full(len(P),-1.),P[:,2]*.7],1)); TX=float(sin(.52)*Isin([(kv,kf)]).r([.52],[1.395])[0]); K.kurk('kurk',kv,kf,1900,(.075,.120),(.0056,.0092),wk,akis,mat=KUR,zmat=KURZ,sark=.42,egr=-.018,kab=(.30,.32),maske=lambda C,N_:(np.hypot(np.abs(C[:,0])-TX,(C[:,1]-1.430)*.62)>.046)*(1-.9*((np.abs(C[:,0])>.205)&(C[:,1]>1.36))))
    # --- tunç yaprak omuzluk
    K.omuz(3,'zirhli',yan=1,ikiz=True,biye_=('altin',.0034),yog=1.6,kal=.005,nu=20,nv=8,taban='bronz',kb=(0,.006),dg=(.010,.024),kt='altin',g_=1.46,t0=-.16,ad_=.150,bo=.27,ac=1.10,yu=.070,uc=.085,kub=.92)
    # manto tokası: iki geyik kabara ve zincir
    KI_=Isin([(kv,kf),K.ag('yelek')]); Ps=[]
    for s in (1,-1): th=s*.52; r=KI_.r([th],[1.395])[0]+.042; o=v3(sin(th)*r,1.395,cos(th)*r); Ps.append(o)
    K.disk('kabara',Ps[0],nrm(v3(.45,.15,1)),.040,'zirhli','Chest','altin',yog=2.8,ikiz=True,taban='bronz',amb=('geyik',0,-.02,.80),hale=1.04,kt='altin',al=.0016)
    q=np.linspace(-1,1,9)
    for i,(dy,s_) in enumerate(((.045,0),)): P=np.stack([q*(Ps[0][0]-.030),1.385-dy*(1-q**2)-.010*i,Ps[0][2]+.010+.018*(1-q**2)],1); M.ekle('zincir%d'%i,zincir(P,.0080,22),'altin','Chest',yog=.7,**zem)
    # --- etekler
    for a in ('altL','altR'): K.etk(a,'dokuma',5,4,yog=.8,bant=(.008,.030,'pirinc'),toz=(.20,.55),yon=1 if a[-1]=='L' else 0,**KREM)
    for a in ('ustL','ustR'): K.etk(a,'dokuma',4,3,yog=1.0,bant=(.007,.036,'pirinc'),toz=(.30,.70),tozg=.3,yon=1 if a[-1]=='L' else 0,**FIR)
    K.etk('on','kilim',4,2,A2=True,yog=1.4,renk='#5f3c26',renk2='#26150c',ren=('#d2a35a','#2f9aa0'),ip='pirinc',mw=.040); K.etk('serit1','dokuma',4,2,yog=.8,yon=0,bant=(.005,.009,'pirinc'),renk='#8a2a22',renk2='#330b08'); K.etk('serit2','dokuma',4,2,yog=.8,yon=1,bant=(.005,.009,'pirinc'),renk='#c9bfa8',renk2='#6d6350')
    # --- kuşak, kemer, şaman aynası
    KB=Isin([K.ag('yelek'),K.belv,*[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','ustL','ustR','on','serit1','serit2')]]); ks=K.kusak(KB,1.015,.115,kat=3.4,**FIRK); KI=Isin([ks]); Q,T,N_,B=K.kemer(KI,1.072,.060,.006,.004,eg=lambda t:-.006*cos(t),mat='zirhli',taban='deri',kb=(.004,.0075),dg=(.012,.030),kt='bronz',**KAH)
    K.disk('ayna',Q[28]+N_[28]*.010+v3(0,-.004,0),N_[28],.066,'ayna_','Hips','altin',yog=3.0,kub=.10)
    KE=Isin([ks]+[(H[q],ucgen(K.IS[q][1])) for q in ('ustL','ustR','altL','altR')]); wt=[('Hips',.55),('Thigh.L',.45)]; wr=[('Hips',.55),('Thigh.R',.45)]
    K.kese('keseL',KE,[(1.35,1.00,.040,.048)],KAH,KOY); K.kese('keseR',KE,[(-1.20,1.00,.034,.040)],KOY,KAH)
    # çıngıraklar
    L=[];Lk=[]
    for k,(a0,l) in enumerate(((.98,.10),(1.07,.15),(1.16,.12))): r=KE.r(np.full(4,a0),np.linspace(1.03,.88,4)).max()+.012; o=v3(sin(a0)*r,1.030,cos(a0)*r); o2=o+v3(0,-l,0); Lk.append(tup(np.stack([o,o2]),.0024,5,3)); L.append(tasi(torna([(.0001,.012),(.007,.010),(.0085,.0),(.0110,-.016),(.0145,-.030),(.0150,-.034),(.0125,-.034),(.0001,-.022)],14),None,o2))
    M.ekle('cingip',birlestir(Lk),'kosele',wt,kenar=0,yog=.7,**KOY,**zem); M.ekle('cingirak',birlestir(L),'altin',wt,yog=1.4,**zem)
    # tomar: sağ kalçada
    a0=-1.62; r=KE.r(np.full(4,a0),np.linspace(1.0,.90,4)).max()+.030; o=v3(sin(a0)*r,.965,cos(a0)*r); d=nrm(v3(.15,.35,1.)); M.ekle('tomar',silindir(o-d*.10,o+d*.10,[(.0001,0),(.021,.0),(.024,.02),(.024,.98),(.021,1.),(.0001,1.)],14),'dokuma',wr,aci=50,yog=1.1,renk='#c8b48a',renk2='#7d6540',**zem); M.ekle('tomarbant',birlestir([silindir(o-d*(.10-.2*q)-d*.012,o-d*(.10-.2*q)+d*.012,[(.0250,0),(.0275,.1),(.0275,.9),(.0250,1.)],14) for q in (.12,.5,.88)]),'kosele',wr,aci=50,kenar=0,yog=1.,renk='#7a2a20',renk2='#2a0c08',**zem)
    # --- davul: sol arka kalçada
    BI2=Isin([ks,(kv,kf)]+[(H[q],ucgen(K.IS[q][1])) for q in ('ustL','altL','altR','ustR')]); a0=2.62; r=BI2.r(np.full(6,a0),np.linspace(1.10,.86,6)).max()+.052; o=v3(sin(a0)*r,.985,cos(a0)*r); n_=nrm(v3(sin(a0),.18,cos(a0))); R=yatik(o,n_); rd=.150; g=torna([(rd,-.030),(rd*1.03,-.026),(rd*1.03,.018),(rd,.024)],40); wd=[('Hips',.75),('Chest',.25)]; M.ekle('davulkasnak',(*tasi((g[0],g[1]),R@don(90),o),np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.05,g[2][:,0]*.94],1)),'zirhli',wd,aci=50,yog=1.2,taban='deri',kb=(.002,.005),dg=(.008,.022),kt='pirinc',**KAH,**zem)
    for z,ad,ms in ((.024,'davulyuz','davul'),(-.030,'davularka','kosele')): g=torna([(rd,0),(rd*.6,.003*np.sign(z)),(.0001,.004*np.sign(z))],40,ters=z<0); M.ekle(ad,(*tasi((g[0]+v3(0,z,0),g[1]),R@don(90),o),np.stack([g[0][:,0]/rd,-g[0][:,2]/rd],1)),ms,wd,aci=80,yog=2.4 if z>0 else .5,**zem,**(dict(kenar=0,**KAH) if z<0 else {}))
    p1=o+R@v3(0,rd,0); M.ekle('davulbag',birlestir([tup(np.stack([o+R@v3(s*.05,rd*.95,0),o+R@v3(s*.03,rd+.05,-.02),v3(sin(a0)*(r-.05),1.12,cos(a0)*(r-.05))]),.0050,6,6) for s in (1,-1)]),'kosele',wd,kenar=0,yog=.8,**KOY,**zem)
    a=np.arange(10)*TAU/10; P=np.stack([sin(a)*rd*1.03,cos(a)*rd*1.03,0*a],1)@R.T+o; M.ekle('davulhalka',birlestir([tup(p+(R@np.stack([sin(q)*(.014)*sin(b)+0*q,cos(b)*.014*sin(q)*1.,cos(q)*.014],0)).T,.0026,5,None,kapak=False,T=nrm(np.gradient((R@np.stack([sin(q)*sin(b),cos(b)*sin(q),cos(q)],0)).T,axis=0))) for p,b in zip(P,a) for q in (np.linspace(0,TAU,11),)]),'altin',wd,yog=.7,**zem)
    # --- bacak
    K.pant(renk='#4d4030',renk2='#1e1810'); K.konc(aomin=.42,**KAH); K.bacakbant('cizmebant',((.150,.004),(.240,-.004),(.330,.004)),.020,**KOY); K.ayak(**KAH); K.ayakbant(((.030,.25),(.090,.0)),.018,**KOY)
    # --- asa
    BO,UST=-1.27,.60
    P=[(.004,0,BO),(-.004,.004,-.80),(.005,-.003,-.40),(-.002,.002,-.15),(0,0,0),(.003,-.002,.20),(-.006,.003,.40),(.004,0,UST)]; g=tup(np.array(P),[.0135,.0145,.0140,.0148,.0145,.0155,.0170,.0200],12,64,b0=(0,1,0)); d=.0014*sin(g[2][:,0]*TAU*3+g[2][:,1]*22)+.0010*sin(g[2][:,0]*TAU*5-g[2][:,1]*31); n_=nrm(g[0]*[1,1,0]); K.silah('asa',(g[0]+n_*d[:,None],g[1],g[2]),'tahta',aci=180,yog=1.2,renk='#7a563a',uc='#c09a6c')
    L=[]
    for k in range(5): a=k*TAU/5; c,s=cos(a),sin(a); L.append(boynuz([(c*.012,s*.012,UST-.05),(c*.040,s*.040,UST+.01),(c*.070,s*.070,UST+.075),(c*.062,s*.062,UST+.150),(c*.030,s*.030,UST+.205)],[.0125,.0120,.0095,.0070,.0008],8,14,b0=(0,1,0)))
    for a,h in ((.9,.10),(3.9,.12)): c,s=cos(a),sin(a); L.append(boynuz([(c*.055,s*.055,UST+.05),(c*.095,s*.095,UST+.075),(c*.120,s*.120,UST+.075+h)],[.0085,.0072,.0008],7,8,b0=(0,1,0)))
    K.silah('asapence',birlestir(L),'boynuzsu',aci=180,yog=1.6,boyu=.30,dip='#5e432b',renk='#b0946b',uc='#efe3c8')
    from arac import kristal as KR
    K.silah('kristal',birlestir([KR(v3(0,0,UST+.030),(0,0,1),.150,.030,7,.62,.10,3),KR(v3(.012,.010,UST+.030),(.35,.25,1),.085,.016,6,.6,.1,5),KR(v3(-.014,.004,UST+.028),(-.4,.1,1),.075,.015,6,.6,.1,8),KR(v3(.0,-.014,UST+.028),(.05,-.45,1),.070,.014,6,.6,.1,9)]),'kristal',aci=20,yog=2.2,ic='#9df0ff',dis='#0b7fae',guc=.55)
    K.silah('asabilezik',birlestir([tasi(torna([(.0175,z-.016),(.0225,z-.011),(.0215,z),(.0225,z+.011),(.0175,z+.016)],16),don(90)) for z in (UST-.055,UST-.13,.135,-.105,-.95)]+[tasi(torna([(.0145,.05),(.018,.035),(.0155,.0),(.0060,-.045),(.0001,-.050)],14),don(90),(0,0,BO))]),'altin',yog=1.5)
    a=np.linspace(0,TAU*8,105); K.silah('sargi',serit(np.stack([sin(a)*.0166,cos(a)*.0166,np.linspace(-.095,.125,105)],1),np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(105,1)),.025,.0028),'kosele',aci=60,yog=1.,**KAH)
    # asadan sarkan şerit, tüy, boncuk (düşey: el çerçevesinde aşağı)
    dn=v3(0,0,-1.); Lb=[];Lt=[];Lr={0:[],1:[],2:[]}
    for k,(a,z,l) in enumerate(((.4,.545,.34),(2.2,.545,.28),(4.1,.545,.38),(5.3,.47,.30),(1.2,.47,.24),(3.1,.47,.26))):
        o=v3(cos(a)*.020,sin(a)*.020,z); e=nrm(np.cross(dn,v3(cos(a),sin(a),.2))); u=np.linspace(0,1,12)[:,None]; P=o+v3(cos(a),sin(a),0)*.040*np.sin(u*2.2)+dn*l*u+e*.012*np.sin(u*7+k); nn=nrm(np.cross(nrm(np.gradient(P,axis=0)),e)); Lr[k%3].append(serit(P,nn,np.tile(e,(12,1)),.020*(1-.25*u[:,0]),.0012))
    for i,r_ in enumerate(('#8a2a22','#c9bfa8','#1f6f8a')): K.silah('serit%d'%i,birlestir(Lr[i]),'dokuma',aci=60,yog=.9,renk=r_,renk2='#1c120c')
    for k,(a,z) in enumerate(((.9,.51),(3.6,.51),(5.8,.51),(2.6,.44))):
        o=v3(cos(a)*.022,sin(a)*.022,z); b=o+dn*.09+v3(cos(a),sin(a),0)*.012; Lb+=[kure(tuple(o+(b-o)*q),(.0068,)*3,6,4) for q in (.55,.75,.95)]; e=nrm(np.cross(dn,v3(cos(a+.6),sin(a+.6),0))); u=np.linspace(0,1,9)[:,None]; w=.016*np.sin(np.clip(u*1.04+.08,0,1)*pi)**.6; P=b+dn*.150*u+v3(cos(a),sin(a),0)*.020*u**2; X=np.stack([P-e*w,P,P+e*w],1); X[:,1]+=nrm(np.cross(dn,e))*.003; Lt.append(izgara(X,np.stack(np.broadcast_arrays(np.array([0,.5,1.])[None],u),-1)))
    K.silah('asaboncuk',birlestir(Lb),'siyah',yog=.8,renk='#1f8f96',pr=.25); K.silah('asatuy',birlestir(Lt),'kil',aci=180,yog=1.2,dip='#e8e2d4',renk='#cfc8ba',uc='#2a2019',tel=6.)
    K.bitir()
