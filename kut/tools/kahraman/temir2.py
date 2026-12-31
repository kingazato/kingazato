"""Temir Han, yeni görünüş denemesi: demirin hanı. Yüzsüz, göz yarığından kor sızan savaş siperi, demir dağın sivri tepeleri gibi yükselen taç, örme peçe, örs tamgalı ayna zırh,
dizde biten uzun pul kaftan, kat kat çelik omuzluk, kurşuni pelerin ve kıl tuğlu koca kargı. Renkler eski modelinki (çelik, tunç, kor). Özgün tasarım; simge örs."""
from bey import *
HED=[('macrodetails/asian-male-young',.5),('macrodetails/caucasian-male-young',.5),('macrodetails/universal-male-young-maxmuscle-averageweight',.95),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.7),('torso/torso-vshape-incr',.45),('torso/torso-scale-horiz-incr',.45),('torso/torso-scale-depth-incr',.25),('measure/measure-shoulder-dist-incr',.55),('armslegs/upperlegs-height-incr',.30),('armslegs/lowerlegs-height-incr',.30)]
K=Bey('temir2',HED,1.80,61); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY
GRI=dict(renk='#3a4048',renk2='#14171c'); GRIK=dict(renk='#2a2f37',renk2='#0e1014'); KIZ=dict(renk='#6a2416',renk2='#240a06'); DER=dict(renk='#3a261b',renk2='#130b07'); DEM=dict(taban='celik',renk='#7d8591',kt='bronz'); DEK=dict(taban='celik',renk='#59606b',kt='bronz')
K.k_pant(y0=.35,buyut=.10,buk=.25); K.k_kol(.012,.62,.12); K.k_konc(.40,.09,.12)
y1=lambda u:.004*sin(u*8+.3)
K.k_etek('altL',.05,pi+.05,1.045,lambda u:.60+.02*np.cos(u*pi)+y1(u),60,86,.24,.008,.010,4.2,sur=5.); K.k_etek('altR',-.05,-pi-.05,1.045,lambda u:.60+.02*np.cos(u*pi)+y1(u+.3),60,86,.24,.008,.010,3.8,1.,sur=5.)
K.k_etek('on',-.24,.24,1.05,lambda u:.66+.07*(1-np.abs(u*2-1)),26,80,.20,.034,.002,1.2)
K.pelkemik(); K.k_pelerin('pelerin',1.32)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); K.ark=.25; K.diz=1.13; K.disari('on',('altL','altR'),.012)
    # --- baş: siper, tolga, dağ tepesi gibi taç
    K.ickafa(); vz=K.vizor(tur='celik',kt='bronz',renk='#7d8591',yari_=.0046,kor_=('#ff3a08','#ffa840'),guc=1.9,delik=False); K.tolga(.024,.045,.16,True,4,'celik','bronz',sivri=.10,renk='#7d8591'); K.pece(alt=1.460,genlik=(.15,.166,.158,.150))
    y=np.linspace(GY+.050,GY-.128,16); C=np.stack([vz(0.,q,.0045) for q in y]); M.ekle('sipercizgi',birlestir([tup(C,np.interp(np.linspace(0,1,16),[0,.3,.6,1],[.0046,.0040,.0052,.0030]),6,None,rb=.0030,b0=(1,0,0))]+[tup(np.stack([vz(s*a,GY-.034-.030*(a/1.05)**1.5,.0032) for a in np.linspace(.03,1.05,12)]),np.linspace(.0040,.0026,12),5,None) for s in (1,-1)]),'bronz','Head',yog=2.,**zem); Pk=[(s*a,GY-.034-.030*(a/1.05)**1.5+d_) for s in (1,-1) for a in (.32,.58,.84) for d_ in (-.024,-.050)]; Q_=np.stack([vz(a,b,.001) for a,b in Pk]); M.ekle('siperpercin',percin(Q_,nrm(Q_*[1,0,1]),.0042,7),'bronz','Head',yog=1.4,**zem)
    ky=K.bant(b0=.40,yari=.12,pay=.0300,eg=.10,tur='celik',kt='bronz',renk='#59606b'); L=[]; c0=v3(0,GY+.030,.012)
    for i,(a,h,w) in enumerate(((0,.150,.034),(.52,.105,.030),(-.52,.105,.030),(1.05,.135,.032),(-1.05,.135,.032),(1.62,.095,.030),(-1.62,.095,.030),(2.2,.115,.031),(-2.2,.115,.031),(2.75,.085,.028),(-2.75,.085,.028))):
        p=ky(a,.02,.002).ravel(); n=nrm((p-c0)*v3(1,0,1)); s_=v3(cos(a),0,-sin(a)); up=nrm(v3(0,1,0)+n*.10); t=np.linspace(0,1,7)
        def f(u,v,p=p,n=n,s_=s_,up=up,h=h,w=w): q=w*np.interp(v,[0,.35,.55,1.],[1.,.88,.62,.02]); x=(u-.5)*2*q; return tuple((p+s_*x[...,None]+up*(h*v)[...,None]+n*(.010*(1-np.abs(u-.5)*2)*(1-v)-.022*v**2)[...,None])[...,k] for k in range(3))
        g=levha(f,4,6); g=(g[0],g[1],kenaroz(g[0],g[1])); L.append(kalin(g,.005))
    M.ekle('tac',birlestir(L),'zirhli','Head',aci=30,yog=1.9,taban='celik',renk='#59606b',kb=(0,.0030),kt='bronz',**zem)
    # --- gövde: çelik göğüslük üstünde yuvarlak ayna levha
    K.kol(1000,.85,**GRIK); K.kumas('yelek',1100,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='orgu_zirh',yog=1.,su=105.,sv=118.) if 0 else K.kumas('yelek',1000,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**GRIK)
    K.gogus(.026,1.09,1.490,1900,.010,16,.026,biye_=('bronz',.0045),kb=(.002,.0062),dg=(.0125,.0330),**DEM); K.bogazlik(1.462,1.570,(.134,.120),(.100,.106),.004,.028,on=.02,biye_=('bronz',.0040),dg=(.016,.036),**DEM)
    GI=Isin([(K.GG[0],ucgen(K.GG[1]))]); r=GI.r([0.],[1.335])[0]; K.disk('ayna',v3(0,1.335,r+.006),nrm(v3(0,.10,1)),.098,'zirhli','Chest','bronz',yog=2.6,kub=.16,taban='celik',renk='#7d8591',amb=('ors',0,0,.72),hale=1.05,kt='bronz',al=.0026)
    for s in (1,-1): K.kayis('ayna%d'%s,GI,[(s*1.20,1.490),(s*.80,1.455),(s*.34,1.385)],.030,.0050,.004,30,W='Chest',**DER); K.kayis('aynaalt%d'%s,GI,[(s*.26,1.285),(s*.60,1.245),(s*1.1,1.215),(s*1.57,1.205)],.030,.0050,.004,30,W='Chest',**DER)
    # --- omuz: altı bindirmeli çelik yaprak
    og=dict(g_=1.42,t0=-.15,ad_=.135,bo=.27,ac=1.36,yu=.058,kub=.90,uc=.060); K.omuz(6,'zirhli',yan=1,ikiz=True,biye_=('bronz',.0036),yog=1.25,kal=.0055,nu=20,nv=6,mats=[dict(kb=(0,.007),dg=(.010,.026),**DEM),dict(kb=(0,.005),pr=(.011,.030),**DEK)],**og)
    f0=K.omuzyap(0,1.42,-.15,.135,.27,.071,1.36,.060,.058,.90); q=np.array(f0(np.array([.50]),np.array([.40]))).ravel(); fn=lambda u,v:np.array(f0(np.array([u]),np.array([v]))).ravel(); nk=nrm(np.cross(fn(.55,.40)-fn(.45,.40),fn(.50,.46)-fn(.50,.34))); nk=nk if nk[1]>0 else -nk; K.disk('omuzkabara',q+nk*.006,nk,.034,'zirhli',[('Chest',.42),('UpperArm.L',.58)],'bronz',yog=2.2,ikiz=True,taban='bronz',amb=('ors',0,0,.72),hale=1.05,kt='altin',al=.0014)
    # boyun kalkanı: omuzdan yükselen levha
    for q_ in (1,): 
        def bk(u,v): an=.80+(pi-.80)*u; y=1.488+.012*u+(.050+.120*ss(u,0,.75))*v; r=.176+.034*v**1.3; return sin(an)*r*1.02,y,cos(an)*r*.92-.012
        g=levha(bk,18,6); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('boyunkalkan',kalin(g,.006),'zirhli','Chest',ikiz=True,aci=50,yog=1.5,kb=(0,.006),dg=(.010,.028),**DEM)
    # --- pelerin
    K.pelerindis(Isin([(K.GG[0],ucgen(K.GG[1]))]),.016); K.pelerin('pelerin2',2400,kesik=((-.44,.16,.020),(-.18,.24,.026),(.12,.13,.018),(.36,.22,.026)),amb='ors',ay=.62,am=.20,iplik='#9a7244',camr='#241a14',**KIZ)
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(V[:,1]>.95)&(V[:,1]<1.56); b=kes(yumusat(V+N*.040,F,4),F,m)[:2]; X,fz,Lz=zarf(*b,None,([0,.6,1.57,pi],[.124,.128,.134,.126]),([0,.7,1.57,pi],[1.500,1.520,1.565,1.575]),nv=12,nu=96,pay=.012,kalk=.026,Lt=([0,1.55,1.9,2.4,pi,3.9,4.38,4.73,TAU],[.004,.004,.055,.07,.075,.07,.055,.004,.004])); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(Lz[None],12,0).ravel(); fu=fu[(Lk[fu]>.03).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); M.ekle('pelyaka',kalin((Xv[ix],r_[fu],kenaroz(Xv[ix],r_[fu])),.006),'zirhli','Chest',aci=60,yog=1.2,kb=(0,.006),pr=(.013,.034),**DEK)
    # --- etek: uzun pul kaftan
    for a in ('altL','altR'): K.etk(a,'pullu',6,4,A2=True,yog=1.4,kes=False,yon=1 if a[-1]=='L' else 0,pul=(.026,.046),koyu='#1a1d22',orta='#6c747f',acik='#c6ced8',kt='bronz',derir='#3a1a12',derir2='#160805',brd=.026)
    K.etk('on','kilim',4,2,A2=True,yog=1.4,renk='#6a2416',renk2='#240a06',ren=('#c98a4a','#a9a196'),ip='bronz',mw=.044)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1])),K.belv,*ET]); ks=K.kusak(KB,1.010,.095,kat=2.8,**KIZ); KI=Isin([ks]+ET); wt=lambda P:K.etekw(P,1.)
    K.yaprak('tas',KI,.34,1.62,1.030,(.095,.095,.095),biye_=('bronz',.0032),mats=[dict(kb=(0,.005),dg=(.008,.022),**DEM),dict(kb=(0,.005),pr=(.012,.030),**DEK)],uc=.014,W=wt,pay=.008); K.yaprak('tasarka',KI,1.72,2.80,1.030,(.095,.095),biye_=('bronz',.0030),mats=[dict(kb=(0,.005),pr=(.012,.030),**DEK)],uc=.010,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.060,.074,.0085,.004,mat='zirhli',taban='deri',kb=(.004,.0085),dg=(.013,.034),kt='bronz',**DER); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.066,'zirhli','Hips','bronz',yog=2.8,taban='celik',renk='#59606b',amb=('ors',0,0,.72),hale=1.05,kt='bronz',al=.0022)
    # --- kol, bacak
    K.kolluk('zirhli',.12,.92,.014,1.04,yog=1.5,biye_=(.0044,'bronz'),kb=(.003,.006),dg=(.012,.030),**DEM); K.el(1500,.0012,1.2,**DER); K.eldiven('celik','bronz',renk='#7d8591')
    K.pant(**GRIK); K.konc(aomin=.42,**DER); K.dizlik('zirhli',uc='bronz',k=1.06,kb=(.002,.005),pr=(.011,.024),**DEM); K.baldirlik('zirhli',biye_=('bronz',),kb=(.003,.006),dg=(.012,.030),**DEM); K.ayak(**DER); K.ayakbant(((.030,.25),(.088,.0)),.022,burun=('zirhli',dict(kb=(.002,.005),pr=(.012,.022),**DEM)),toka_='bronz',**DER)
    # --- kargı: iki yanı kancalı geniş yaprak namlu, altında tunç tamga ve kıl tuğ
    BO,UST=-1.18,.62; g=tup(np.array([(0,0,BO),(0,0,-.4),(0,0,0),(0,0,.4),(0,0,UST)]),[.0165,.0170,.0170,.0170,.0175],12,40,b0=(0,1,0)); K.silah('sap',g,'tahta',aci=180,yog=1.,renk='#3a2418',uc='#6b4a34')
    a=np.linspace(0,TAU*11,140); K.silah('sargi',serit(np.stack([sin(a)*.0192,cos(a)*.0192,np.linspace(-.19,.17,140)],1),np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(140,1)),.028,.0030),'kosele',aci=60,yog=1.,**DER)
    yr=K.kilic(UST+.02,.56,.072,.0125,.42,oluk=.26,tur='celik',kt='bronz',renk='#8d95a1',en_=lambda t:.42+.75*np.sin(np.clip(t*1.35+.12,0,1)*pi)**.8); K.yazit(yr,.10,.66,.026,.0088,tur='kara',kt='bronz',guc=1.6)
    for s in (1,-1): X=np.array([(s*.016,0,UST+.035),(s*.075,0,UST+.030),(s*.125,0,UST+.075),(s*.120,0,UST+.150)]); g=tup(egri(X,16)[0],np.interp(np.linspace(0,1,16),[0,.35,.7,1.],[.024,.026,.018,.001]),4,None,rb=np.interp(np.linspace(0,1,16),[0,.35,.7,1.],[.011,.009,.007,.0006]),b0=(0,0,1)); K.silah('kanca%d'%s,(g[0],g[1],np.stack([g[2][:,0]*.05,g[2][:,1]*.2],1)),'zirhli',aci=30,yog=1.5,taban='celik',renk='#8d95a1',kb=None)
    don_=don(90); K.silah('kargibilezik',birlestir([tasi(torna([(.0180,z-.020),(.0265,z-.013),(.0240,z),(.0265,z+.013),(.0180,z+.020)],16),don_) for z in (.55,.28,-.30,-.86)]+[tasi(torna([(.018,.50),(.034,.53),(.040,.58),(.034,.63),(.020,.665)],18),don_),tasi(torna([(.0170,.055),(.0225,.045),(.0230,.010),(.0190,-.03),(.0001,-.15)],14),don_,(0,0,BO))]) ,'bronz',aci=50,yog=1.5)
    L=[]
    for i in range(44): a=rs.rand()*TAU; o=v3(sin(a)*.030,cos(a)*.030,.530); l=.26+.10*rs.rand(); P=np.array([o,o+v3(sin(a)*.028,cos(a)*.028,-.050),o+v3(sin(a)*.036,cos(a)*.036,-.55*l),o+v3(sin(a)*.030+.008*rs.randn(),cos(a)*.030+.008*rs.randn(),-l)]); r=.0062*(.7+.5*rs.rand()); L.append(ince_tel(egri(P,10)[0],[r*.6,r,r*.9,r*.1],10,4,.6,kay=rs.rand()*5))
    K.silah('kiltug',birlestir(L),'sac',aci=180,yog=1.,golgesiz=1,dip='#1a0705',renk='#5c1710',uc='#8a2c18',tel=30.)
    K.bitir()
