"""Ak Geyik (Şaman'ın bineği), yeni görünüş denemesi: kamın göğe çıktığı geyik. Ak donlu, boynunda uzun ak yele; iri çatallı altın boynuzlarında ışıyan oyma yazılar, altın bilezikler ve firuze boncuk dizileri asılı.
Alnında güneş ve ay tamgalı altın levha, göğsünde tunç aynalar, yanında şaman davulu. Renkler eski modelinki (ak don, altın boynuz, firuze örtü ve püskül, altın)."""
from binek import *
don_=don
DON=dict(renk='#cfc7b8',dal=.07,par=.68,sac=.55,ton=(('n',-.1,-.8,'#f2ede2',.8,('y',.8,.95)),('y',.84,.42,'#8f8474',.8),('y',1.28,1.46,'#a89b87',.55,('z',.42,.2)),('z',1.02,1.17,'#8a7d6c',.55,('y',1.5,1.6)),('z',1.215,1.226,'#1d1815',1.,('y',1.66,1.68)),('b',(.079,1.838,.972),.040,'#efe9dd',.7)))
YE=dict(renk='#d8d0c2',ac=1.25,acek=.03,kok=.50,ucr='#f4efe4',ucp=.5,tel=8.,par=.70)
FIR=dict(renk='#1f6e6c',renk2='#0a2c2e',iplik='#e0b45a',camr='#14201f'); DER=dict(renk='#4a3020',renk2='#170c07'); KDER=dict(renk='#2a1b13',renk2='#0c0705'); ALT=dict(taban='bronz',kt='altin'); PUS=dict(dip='#0a3c3c',renk='#2f9490',uc='#a5e4d8'); ISI=('#a8fff0','#16a79c')
def govde_(H): Y=Uy(H); B='Back'; Y.e((0,1.16,.33),(.180,.265,.29),B,.09).e((0,1.17,-.02),(.192,.228,.40),B,.09).e((0,1.21,-.34),(.168,.195,.28),B,.09).e((0,1.22,-.48),(.172,.188,.17),B,.09).e((0,1.37,.33),(.070,.070,.20),B,.09); return Y
def boyun_(H): Y=Uy(H); Q=Y.t([(0,1.24,.44),(0,1.42,.58),(0,1.61,.68),(0,1.79,.78)],lambda t:.166*(1-t)+.078,[(0,'Back'),(.2,'Ruff'),(.9,'Head')],9,.05,.78); return Q
def bacak_(H): kuskus(H,'On',.142,(1.14,.44),(.719,.39),(.371,.47),(.1,.46),(.090,.054,.040,.030,.034),(.078,.235,.145),rot=8); kuskus(H,'Ark',.142,(1.17,-.45),(.719,-.30),(.371,-.57),(.1,-.46),(.112,.058,.039,.029,.034),(.110,.262,.190),rot=-15); Y=Uy(H); Y.c((.165,1.02,.50),(.158,.79,.46),.032,.018,'On*',.03).c((.142,.44,-.612),(.142,.31,-.580),.018,.021,'ArkBilek*',.02).c((.185,.95,-.44),(.160,.74,-.33),.042,.022,'Ark*',.03)
def bas_(H): # ince uzun yüz, iri göz çukuru
    Y=Uy(H); m='Head'; Y.e((0,1.838,.858),(.088,.094,.126),m,.04).e((.046,1.800,.870),(.042,.066,.075),m,.03).c((0,1.806,.94),(0,1.708,1.180),.068,.041,m,.035,.90).e((0,1.698,1.205),(.039,.034,.030),m,.02).c((0,1.868,.955),(0,1.752,1.17),.018,.012,m,.03,1.4)
    Y.e((.064,1.880,.945),(.020,.014,.040),m,.03,rot=(22,0,0)).c((.050,1.800,1.00),(.036,1.738,1.13),.012,.009,m,.03).e((.066,1.800,.985),(.010,.022,.030),m,.03,-1).e((.0255,1.708,1.226),(.0085,.0120,.011),m,.006,-1).c((0,1.678,1.10),(0,1.671,1.25),.003,.003,m,.006,7.,1.,-1)
    Y.c((.070,1.885,.800),(.160,1.935,.750),.024,.034,m,.025,1.,.75).c((.160,1.935,.750),(.285,1.972,.690),.034,.007,m,.02,1.,.75).e((.185,1.945,.768),(.078,.020,.019),m,.012,-1,rot=(0,24,15))
def cene_(H): Y=Uy(H); Y.c((0,1.752,.91),(0,1.660,1.140),.052,.028,'Jaw',.03).e((0,1.655,1.165),(.026,.020,.028),'Jaw',.02)
ANA=[(.045,1.915,.842),(.125,2.06,.735),(.285,2.22,.590),(.425,2.43,.515),(.445,2.66,.560),(.355,2.88,.670)]
DAL=[(.045,(.10,.20,.98),.30),(.15,(.26,.34,.90),.25),(.36,(.60,.45,.60),.27),(.54,(.78,.55,-.20),.25),(.66,(-.35,.72,.58),.25),(.79,(.66,.72,-.25),.21),(.88,(-.60,.72,.25),.19)]
def boynuzlar(K):
    M=K.M; rs=K.rs; L=[]; UC=[]; t_=np.linspace(0,1,6); ra=lambda t:.030*(1-t)**.62+.0035
    for x in (1,-1):
        P=np.array(ANA)*[x,1,1]; Q,_,_=egri(P,29); tt=np.linspace(0,1,29); L.append(tup(Q,ra(tt),11,None)); 
        for j,(q,d,l) in enumerate(DAL):
            p=Q[int(round(q*28))]; d=nrm(v3(*d)*[x,1,1]); R0=ra(q)*.80; e=p+d*l+v3(0,.055,0); g=tup(np.array([p-d*ra(q)*.5,p+d*l*.5-v3(0,.030,0),e]),[R0,R0*.78,R0*.52,.0022],8,9); g[2][:,1]+=q*1.15; L.append(g); UC.append((x,j,p+d*l*.55-v3(0,.028,0),e))
    M.ekle('boynuz',birlestir(L),'boynuzk','Head',kes=False,aci=180,yog=1.25,dip='#5e3f1e',renk='#b98f4e',uc='#f2e3bd',boyu=1.45,halka=46.,hal=.45,yz=(ISI[0],ISI[1],.75),y0=.13,y1=.80,yb=.032,yk=3.2)
    for x in (1,-1):
        Q,T,_=egri(np.array(ANA)*[x,1,1],29)
        for i in (2,8,15): r=ra(i/28); R=yoneR(T[i]); M.ekle('boyb%d%d'%(x>0,i),tasi(torna([(r+.001,-.016),(r+.006,-.014),(r+.0045,-.004),(r+.0045,.004),(r+.006,.014),(r+.001,.016)],14),R@don(90),Q[i]),'altin','Head',kes=False,aci=50,yog=1.3)
    # asılı boncuklar ve tüyler
    BN=[];TA=[];PL=[]
    for x,j,p,e in UC:
        if j in (1,2,4,5): 
            b=.16+.05*rs.rand(); n=6; BN.append(tup(np.array([p,p-v3(0,b,0)]),[.0016],4,3)); 
            for k in range(n): y=p-v3(0,.020+b*.86*k/n,0); (TA if k%2 else PL).append(kure(y,(.0095 if k%2 else .0065,)*3,8,6))
            K.puskul('bonp%d%d'%(x>0,j),[(p-v3(0,b+.006,0),.062,.0085)],PUS,'Head',kap='altin',n=7)
    M.ekle('bonip',birlestir(BN),'siyah','Head',kes=False,aci=180,renk='#2a1b13'); M.ekle('bontas',birlestir(TA),'firuze','Head',kes=False,aci=180,yog=1.2); M.ekle('bonalt',birlestir(PL),'altin','Head',kes=False,aci=180,yog=1.1)
def kur():
    K=Binek('akgeyik2','akgeyik',81); M=K.M; rs=K.rs; X=Heykel(.04); govde_(X); K.NQ=NQ=boyun_(X); bacak_(X); Uy(X).c((0,1.33,-.60),(0,1.24,-.69),.040,.022,'Tail0',.04); B=Heykel(.03); bas_(B); J=Heykel(.02); cene_(J); G0=Heykel(.05); govde_(G0)
    M.heykel('govde',X,7000,'donu',hh=.0105,dt=.006,t=.04,yog=.85,yon=(0,-.45,-1.),damar=.3,benek=('#f8f4ea',13.,.75,('y',1.08,1.22),('z',.25,.0)),**DON); M.heykel('bas',B,4400,'donu',hh=.0055,dt=.004,yog=1.9,yon=(0,-.5,1.),**{**DON,'dal':.04}); M.heykel('cene',J,1000,'donu',hh=.0055,dt=.004,yog=1.5,yon=(0,-.5,1.),**{**DON,'dal':.04}); K.agacla(X,B,G0); K.sirtkur(1.18,-.66,.60,1.1); W=K.yak('govde','bas'); K.W=W; WB=K.yak('govde',sade=('Back','Ruff'))
    for on,z in (('On',.46),('Ark',-.46)): M.ekle('toynak'+on,toynak_(.142,z,.74,True),'boynuzsu',on+'Toy.L',ikiz=True,kes=False,aci=60,yog=1.2,dip='#1d1713',renk='#2c241e',uc='#5a4a3a',boyu=.14,halka=420.,hal=.6)
    g=K.gozbul(1.838,.972,.0200,.0065); r_=don_(-8,60); K.gozler([(g,r_,.0200)],ic='#1f8f92',dis='#0a2a30',guc=.10,ir=.92,kap='#171210'); K.gozkapagi(g,r_,.0200,'donu',**{**DON,'ton':(),'renk':'#2a211c','par':.45}); boynuzlar(K)
    # yele: boynun önünden ve iki yanından dökülen uzun tutamlar
    tn=np.linspace(0,1,len(NQ)); NT=nrm(np.gradient(NQ,axis=0)); NN=np.stack([0*NT[:,0],NT[:,2],-NT[:,1]],1); nk=lambda t:(np.stack([np.interp(t,tn,NQ[:,i]) for i in range(3)],-1),nrm(np.stack([np.interp(t,tn,NN[:,i]) for i in range(3)],-1))); L=[]
    for n,f0,f1,b0,b1,ge in ((230,1.5,pi,.13,.10,.0150),(70,.0,.5,.10,.05,.0130)): t=(.14+.86*rs.rand(n)**.85)*.94; c,nn=nk(t); f=(f0+(f1-f0)*rs.rand(n)**.8)*np.where(rs.rand(n)<.5,1,-1); d=nn*cos(f)[:,None]+v3(1,0,0)*sin(f)[:,None]; r=dolgu(isina(K.T1,c,d,.5)); P=c+d*(r-.005)[:,None]; D=nrm(d*.55+v3(0,-.8,0)-nn*0+np.stack([0*f,0*f,np.where(f0>1,.05,-.5)+0*f],1)); L.append(K.lif(P,D,(b0+b1*rs.rand(n))*(1.25-.45*t),ge*(.8+.5*rs.rand(n)),5,(.15,.35,.35,.25,.15),.008,K.X,.38,.08,.5))
    K.kil('yele',L,K.yak('govde',sade=('Back','Ruff','Head')),yog=.85,**YE); n=60; a=rs.rand(n)*TAU; b=rs.rand(n); K.kil('kuyruk',[K.lif(np.stack([sin(a)*.030,1.32-.07*b,-.615-.060*b+cos(a)*.02],1),np.stack([sin(a)*.35,-.45+0*a,-.75+0*a],1),.16+.08*rs.rand(n),.015,4,(.3,.4,.3,.2),0.,None,.4,.08,.5,N0=nrm(np.stack([sin(a),.2+0*a,-.7+0*a],1)))],lambda V:(lambda q:[('Tail0',1-q),('Tail1',q)])(np.clip((1.24-V[:,1])/.10,0,1)),yog=.9,**YE)
    # --- örtü, eyer
    K.ortu('ortualt',.22,-.40,.62,.016,WB,uc=lambda u:.035*np.abs(sin(u*pi*7))**.7,n=1500,ac=.045,amb='hilal',am=.09,ay=.50,**dict(renk='#e2d8c2',renk2='#6a5c46',iplik='#1f6e6c',camr='#2a221a')); K.ortu('ortuust',.18,-.35,.47,.028,WB,n=1400,ac=.050,amb='geyik',am=.105,ay=.325,**FIR)
    K.eyerkol('eyerkol',.155,-.290,.05,.27,.042,kb=(.0009,.0055),dg=(.010,.028),taban='deri',**{**DER,'kt':'altin'}); y=float(K.sirt(-.03,0.)[1])+.012; K.eyer(-.04,y,en=.145,on=.16,arka=.17,yon=.15,yar=.13,deri=DER,kt='altin')
    o5=(0,1.17,.08); Q,N,T=K.cember(o5,(0,1,0),(1,0,0),n=56,pay=.010,T=K.T0); K.kayis('kolan',Q,N,.056,.008,'kosele','Back',T,dikis=.005,**KDER)
    # --- göğüs: kemer, tunç aynalar, püsküller
    o=v3(0,1.20,.26); u=(0,-.10,1.); Q,N,T=K.cember(o,u,(1,0,0),n=72,a0=-1.72,a1=1.72,pay=.034,yum=3.); K.kayis('gogus0',Q,N,.060,.009,'bant',WB,T,desen='dugum',kt='altin',**dict(renk='#17494a',renk2='#071e20')); m=len(Q)//2
    for j,(i,r,am) in enumerate(((36,.074,None),(26,.046,'hilal'),(46,.046,'hilal'),(17,.036,'koc'),(55,.036,'koc'))): p=Q[i]+N[i]*.016-v3(0,.030+r*.55,0); (M.ekle('ayna%d'%j,(lambda g:(tasi((g[0]*r,g[1],g[2]),yoneR(N[i]+v3(0,.10,0),(0,1,0)),p)))((lambda X,pr:(lambda g:g if vnor(g[0],g[1])[:,2].mean()>0 else (g[0],g[1][:,::-1],g[2]))(izgara(X,X[...,:2].copy())))(np.stack([np.stack([sin(np.linspace(0,TAU,33))*q,cos(np.linspace(0,TAU,33))*q,0*np.linspace(0,TAU,33)+h],1) for q,h in ((.0001,.16),(.5,.13),(.85,.08),(1.,.05),(1.,-.05))]),0)),'ayna_',WB,kes=False,aci=50,yog=1.8,am_='geyik') if am is None else K.madal('ayna%d'%j,p,N[i]+v3(0,.10,0),(0,1,0),r,WB,metal='altin',am_=am,mine='#17494a',seg=24,yog=1.6))
    K.puskul('gogusp',[(Q[i]+N[i]*.012-v3(0,.045,0),.12,.0115) for i in (12,22,31,41,50,60)],PUS,WB,kap='altin',n=8); R_=[]
    for a_,b_ in ((17,26),(26,36),(36,46),(46,55)): t=np.linspace(0,1,9)[1:-1]; R_+=[kure(Q[a_]*(1-q)+Q[b_]*q+N[(a_+b_)//2]*.026-v3(0,.045+.17*q*(1-q)*1.6,0),(.0095,)*3,8,6) for q in t]
    M.ekle('gogusb',birlestir(R_),'firuze',WB,kes=False,aci=180,yog=1.2)
    # boyun halkası: örgülü gümüş ve firuze
    Q,N,T=K.cember((0,1.50,.625),(0,-.45,.89),(1,0,0),n=48,a0=-pi,a1=pi,pay=.030,yum=3.); K.kayis('boyunb',Q,N,.050,.009,'bant','Ruff',T,desen='dugum',kt='altin',**dict(renk='#17494a',renk2='#071e20')); K.puskul('boyunp',[(Q[24+i]+N[24+i]*.014-v3(0,.028,0),.085,.0095) for i in (-8,-4,0,4,8)],PUS,'Ruff',kap='altin',n=7)
    # --- baş: altın alınlık, kayışlar
    vv=np.linspace(0,1,15)[:,None]; f=np.linspace(-1,1,11)[None]; z=.870+.235*vv; w=np.interp(vv,[0,.18,.40,.62,.86,1.],[.026,.052,.034,.018,.021,.004]); Lx=f*w; d_=nrm(v3(0,.90,.42)); r=gF(dolgu(isina(K.TB,np.stack([Lx,0*Lx+1.80-.45*(z-.9),z+0*Lx],-1),d_,.3)),1.); P=np.stack([Lx,0*Lx+1.80-.45*(z-.9),z+0*Lx],-1)+d_*(r+.007+.004*np.exp(-(Lx/.008)**2))[...,None]; K.levha('alinlik',P,.0035,'zirhli','Head',ic=v3(0,1.78,.95),yog=2.1,kb=(.0008,.0036),dg=(.0062,.0165),**ALT); q=P[4,5]; n_=nrm(np.cross(P[4,7]-P[4,3],P[6,5]-P[2,5])); n_=n_ if n_[1]>0 else -n_; K.madal('alinroz',q+n_*.004,n_,(0,1,-.4),.030,'Head',metal='altin',am_='hilal',mine='#17494a',isi=ISI,guc=.5,seg=24,yog=2.2)
    for x,e in ((1,'L'),(-1,'R')):
        A=np.array([(x*.02,1.915,.895),(x*.075,1.885,.870),(x*.095,1.815,.885),(x*.066,1.755,.985),(x*.052,1.725,1.085)]); Q_,T_,_=egri(A,20); C_=np.stack([0*Q_[:,0],1.80-.42*(Q_[:,2]-.9),Q_[:,2]],1); D_=nrm(Q_-C_); r=dolgu(isina(K.TB,C_,D_,.3)); Q_=C_+D_*(gF1(r,1.2)+.005)[:,None]; T_=nrm(np.gradient(Q_,axis=0)); K.kayis('yanak'+e,Q_,nrm(D_-T_*(D_*T_).sum(1,keepdims=True)),.016,.005,'bant','Head',T_,desen='zikzak',kt='altin',yog=1.5,**dict(renk='#17494a',renk2='#071e20')); K.halka('gem'+e,Q_[-1]+v3(x*.007,-.004,.004),(1,0,0),.020,.0042,'Head','altin'); K.puskul('kulakp'+e,[(Q_[7]+D_[7]*.008,.085,.0085)],PUS,'Head',kap='altin',n=7)
    A=np.linspace(-2.2,2.2,26); C_=v3(0,1.722,1.085); u1=nrm(v3(0,.92,.38)); D_=u1*cos(A)[:,None]+v3(1,0,0)*sin(A)[:,None]; r=dolgu(isina(K.TB,C_+0*D_,D_,.3)); K.kayis('burunb',C_+D_*(gF1(r,1.)+.005)[:,None],D_,.018,.005,'bant','Head',desen='zikzak',kt='altin',yog=1.5,**dict(renk='#17494a',renk2='#071e20'))
    # bilek halkaları
    for on in ('On','Ark'):
        zf=(lambda y:np.interp(y,[.17,.371],[.448,.47])) if on=='On' else (lambda y:np.interp(y,[.17,.371],[-.472,-.57])); L=[]
        for y_ in np.linspace(.205,.315,9): Q,N,T=K.cember((.142,y_,zf(y_)),(0,0,1),(1,0,0),n=12,pay=.004+.003*(round((y_-.205)/.01375)%2),uz=.09,yum=.6); L.append(Q)
        g=izgara(np.stack(L)); g=g if ((g[0]-v3(.142,.26,zf(.26)))*vnor(g[0],g[1])).sum()>0 else (g[0],g[1][:,::-1],g[2]); M.ekle('sargi'+on,g,'kosele',on+'Bilek.L',ikiz=True,kes=False,aci=180,yog=1.,kenar=0,renk='#1f6e6c',renk2='#0a2c2e')
        for y_ in (.322,.200): Q,N,T=K.cember((.142,y_,zf(y_)),(0,0,1),(1,0,0),n=16,pay=.007,uz=.09,yum=.6); M.ekle('bhalka%s%d'%(on,y_>.25),tup(Q,[.0052],6,None,rb=[.0085],b0=(0,1,0),kapak=False),'altin',on+'Bilek.L',ikiz=True,kes=False,aci=60,yog=1.2)
    # şaman davulu sol yanda, terkide dürülü post
    c=K.sirt(-.36,.34,.115,1); n_=nrm(v3(1,.22,-.10)); R=yoneR(n_,(0,1,0)); a=np.linspace(0,TAU,37); X_=np.stack([np.stack([sin(a)*q,cos(a)*q,0*a+.006*(1-q*q)],1) for q in (.0001,.35,.70,.97)]); g=izgara(X_,X_[...,:2].copy()); g=g if vnor(g[0],g[1])[:,2].mean()>0 else (g[0],g[1][:,::-1],g[2]); M.ekle('davul',tasi((g[0]*[.185,.185,1],g[1],g[2]),R,c+n_*.030),'davul','Back',kes=False,aci=180,yog=1.9); M.ekle('kasnak',tasi(torna([(.178,.034),(.190,.032),(.194,.020),(.194,-.020),(.188,-.032),(.170,-.032)],36),R@don(90),c),'ahsap','Back',kes=False,aci=50,yog=1.3); K.puskul('davulp',[(c+R@v3(sin(t)*.190,cos(t)*.190,.0),.085,.0095) for t in (2.5,2.85,3.2,3.55,3.9)],PUS,'Back',kap='altin',n=7); M.ekle('davulciv',percin(np.array([c+R@v3(sin(t)*.196,cos(t)*.196,0) for t in np.arange(16)*TAU/16]),np.array([R@v3(sin(t),cos(t),0) for t in np.arange(16)*TAU/16]),.0075,6),'altin','Back',kes=False,aci=40,yog=1.)
    p=np.array([(x,y+.060-.15*(abs(x)/.24)**2.2,-.375) for x in np.linspace(-.24,.24,11)]); M.ekle('terki',tup(p,[.034,.046,.050,.046,.034],14,20),'dokuma','Back',kes=False,aci=70,yog=1.,renk='#1f6e6c',renk2='#0a2c2e'); M.ekle('terkibag',birlestir([tup(np.stack([0*a+x,y+.060-.15*(abs(x)/.24)**2.2+cos(a)*.052,-.375+sin(a)*.052],1),[.008],6,None) for x in (-.13,0,.13) for a in [np.linspace(0,TAU,15)]]),'kosele','Back',kes=False,aci=60,yog=1.,kenar=0,**KDER)
    return K
if __name__=='__main__': kur().bitir((0,1.2,0),(0,1.84,.97))
