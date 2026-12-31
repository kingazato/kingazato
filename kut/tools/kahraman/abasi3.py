"""Abası, yeni görünüş denemesi: alt dünyanın aç kötü ruhu. Kurumuş ağaç kabuğu gibi kara deri, sayılan kaburgalar, yırtık sırıtışlı ağız, biri kopuk iki iri boynuz, yırtık uzun kulaklar;
boynunda ve bileklerinde kopardığı demir halkalar, omzunda paslı tek levha, belinde çalınmış kurukafalar ve lime lime çaput. Renkler eski modelinki (kara deri, kızıl göz, koyu çaput). Özgün tasarım."""
from dusman import *
HED=[('macrodetails/asian-male-young',.5),('macrodetails/caucasian-male-young',.5),('macrodetails/universal-male-young-averagemuscle-minweight',.55),('macrodetails/universal-male-young-maxmuscle-minweight',.75),('measure/measure-shoulder-dist-incr',.55),('torso/torso-vshape-incr',.65),('measure/measure-waist-circ-decr',.45),('armslegs/upperlegs-height-incr',.40),('armslegs/lowerlegs-height-incr',.40),('neck/neck-scale-vert-decr',.4)]+[(f'armslegs/{q}-upperarm-scale-horiz-incr',.12) for q in 'lr']
K=Bey('abasi3',HED,1.80,351); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY; D=Dev(M,{},351)
TEN='#3d342e'; KUL=dict(kul=('#7d6d5c','#0d0908',.30,.80)); CAP=dict(renk='#3a2620',renk2='#0f0806'); CAPK=dict(renk='#241a17',renk2='#090505'); DER=dict(renk='#33231a',renk2='#110905'); PAS=dict(taban='celik',renk='#5a3a2a',kt='karacelik'); KAR=dict(taban='kara',renk='#3a3431',kt='karacelik'); KEM=dict(renk='#a8936e',dip='#3c2c1c'); BOY=dict(dip='#0e0a08',renk='#2a211b',uc='#8c7758',halka=200.,hal=1.9)
K.k_pant(y0=.35,buyut=.04,buk=.42); K.k_konc(.36,.05,.16)
y1=lambda u:.040*sin(u*13+.3)+.034*sin(u*31+1.)+.02*sin(u*67)
K.k_etek('altL',.55,pi+.05,1.00,lambda u:.60+.10*np.cos(u*pi)+y1(u),46,56,.22,.010,.010,3.6,sur=5.); K.k_etek('altR',-.55,-pi-.05,1.00,lambda u:.50+.12*np.cos(u*pi)+y1(u+.4),46,56,.22,.010,.010,3.4,1.,sur=5.)
K.k_etek('on',-.30,.30,1.00,lambda u:.50+.10*(1-np.abs(u*2-1))+y1(u),26,80,.20,.030,.003,1.3)
if __name__=='__main__':
    H=K.hesap(); K.ark=.20; K.diz=1.12; K.disari('on',('altL','altR'),.012)
    # --- beden: kuru kara deri, sayılan kaburga, köprücük ve omurga
    K.govde(n=5600,yog=1.15,el=False,renk=TEN,kil=0.,damar=.8,**KUL); BI=Isin([kes(V+N*.0005,F,K.wo('Chest','Hips')>.5)[:2]]); L=[]
    for i,(y0,yu,a1) in enumerate(((1.390,1.400,1.50),(1.345,1.330,1.62),(1.298,1.262,1.72),(1.250,1.196,1.74),(1.205,1.140,1.66),(1.165,1.100,1.40))):
        t=np.linspace(.16+.03*i,a1,20); u=(t-t[0])/(a1-t[0]); y=y0+.020*sin(u*pi)-(y0-yu)*u**1.4; r=BI.r(t,y,0.)-.0010; P=np.stack([sin(t)*r,y,cos(t)*r],1); g=tup(P,.0105*np.interp(u,[0,.15,.7,1.],[.35,1.,.9,.1]),7,None,rb=.0098*np.interp(u,[0,.15,1.],[.3,1.,.1]),b0=(0,1,0)); g=(g[0],g[1],np.c_[np.full(len(g[0]),-9.),g[0][:,1]]); L+=[g,ayna(g)]
    for i in range(9): y=1.44-.045*i; r=BI.r([pi],[y])[0]; g=kure((0,y,-r+.004),(.0125,.0135,.0125),8,6); L.append((g[0],g[1],np.c_[np.full(len(g[0]),-9.),g[0][:,1]]))
    for s in (1,-1): P=np.array([(s*.018,1.468,BI.r([.1],[1.462])[0]+.001),(s*.075,1.478,.075),(s*.140,1.500,.030)]); g=tup(P,[.0085,.0075,.0055],7,10); L.append((g[0],g[1],np.c_[np.full(len(g[0]),-9.),g[0][:,1]]))
    g=birlestir(L); w=ss(g[0][:,1],1.09,1.17); M.ekle('kaburga',g,'cilt',[('Chest',w),('Hips',1-w)],aci=180,yog=1.4,kes=False,renk='#66564a',omuz=tuple(K.SH),dirsek=tuple(K.EL),eklem=(),tirnak=(),kil=0.,**KUL)
    # --- baş: yontma kötü ruh yüzü
    O=v3(0,GY-.004,.026); s=1.13; R=don(4); T=lambda p:O+R@(np.asarray(p,float)*s); Hy=Heykel(.02)
    E=lambda c,r,d=(0,0,0),**k:Hy._ek(0,T(c),R@don(*d),np.asarray(r)*s,'Head',k.get('k',.012)*s,k.get('op',1),0,0)
    C=lambda a_,b_,r1,r2,sx=1.,sy=1.,k=.010,op=1:Hy._ek(1,T(a_),R@yoneR(np.subtract(b_,a_)),(np.linalg.norm(np.subtract(b_,a_))*s,r1*s,r2*s,sx,sy),'Head',k*s,op,0,0)
    E((0,.052,-.026),(.066,.066,.088)); E((0,-.012,.024),(.046,.050,.048)); E((0,.072,.030),(.046,.030,.040),k=.02)
    for x in (-1,1):
        C((x*.005,.016,.082),(x*.056,.046,.050),.0150,.0120); C((x*.056,.046,.050),(x*.070,.050,.0),.0120,.0080); C((x*.026,-.012,.066),(x*.066,-.004,.014),.0125,.0095); E((x*.044,-.040,.026),(.013,.030,.020),k=.012) # kaş, elmacık, yanak
        E((x*.030,.010,.068),(.0190,.0135,.030),(0,0,x*24),op=-1,k=.005); C((x*.060,-.020,.004),(x*.046,-.118,.030),.0110,.0110,.8,1.2); C((x*.046,-.118,.030),(x*.014,-.138,.078),.0115,.0125); C((x*.053,-.030,.024),(x*.042,-.104,.044),.0060,.0050,k=.006)
        E((x*.0075,-.012,.090),(.0050,.0100,.016),(0,0,x*24),op=-1,k=.003); C((x*.010,-.030,.080),(x*.034,-.050,.060),.0075,.0060); C((x*.006,.052,.072),(x*.016,.088,.052),.0050,.0040,k=.008); C((x*.030,.060,.062),(x*.046,.094,.030),.0045,.0035,k=.010)
    C((0,.024,.078),(0,-.004,.092),.0090,.0075,k=.008); C((-.030,-.042,.064),(.030,-.042,.064),.0115,.0115,1,1.1); E((0,-.044,.050),(.034,.012,.028)); E((0,-.137,.076),(.022,.013,.018)); C((0,-.146,.080),(0,-.166,.092),.0100,.0040,k=.012); E((0,-.086,.050),(.034,.034,.050),op=-1,k=.008)
    C((0,-.030,-.040),(0,-.170,-.072),.050,.054,k=.03); [C((x*.030,-.050,-.010),(x*.022,-.190,.000),.0110,.0100,k=.012) for x in (-1,1)]; [C((x*.050,-.080,-.020),(x*.110,-.190,-.070),.0190,.0200,k=.02) for x in (-1,1)]
    def renkl(p): return (fbm(p*np.array([1,.5,1]),40)-.5)*.0095+(fbm(p,95)-.5)*.0030
    M.heykel('yuz',Hy,3200,'gulderi',hh=.0050,t=.03,dt=.004,yog=2.1,ek=renkl,renk='#5a4a3e',koyu='#120d0b'); M.PR[-1]['W']=[('Head',ss(M.PR[-1]['V'][:,1],GY-.185,GY-.085)),('Chest',1-ss(M.PR[-1]['V'][:,1],GY-.185,GY-.085))]
    L=[]
    for i in range(11): x=-.034+.0068*i; k=1-.35*abs(x)/.034; bo=(.034 if i in (2,8) else .020+.010*rs.rand())*k; L.append(diken(T((x,-.047,.074-9*x*x)),R@v3(x*2.,-1,.10),bo*s,.0052*s,yassi=.8,n=4,seg=5,egr=R@v3(0,0,-.004)))
    for i in range(10): x=-.030+.0067*i; k=1-.35*abs(x)/.034; bo=(.040 if i in (1,8) else .018+.010*rs.rand())*k; L.append(diken(T((x*.95,-.128+abs(x)*.25,.084-12*x*x)),R@v3(x*2.2,1,.06),bo*s,.0050*s,yassi=.8,n=4,seg=5,egr=R@v3(0,0,-.004)))
    M.ekle('dis',birlestir(L),'kemik','Head',kes=False,aci=70,yog=1.6,renk='#b09a6e',dip='#2c1c10'); gz=[T((x*.030,.010,.048)) for x in (1,-1)]
    M.ekle('goz',birlestir([kure(q,np.array([.0135,.0120,.0125])*s,14,10) for q in gz]),'cukurgoz','Head',kes=False,aci=180,yog=1.8,gz=[(q,R,s*.80) for q in gz],ic='#ffb060',dis='#d01c08',ak='#160605',guc=1.7)
    # ağız içi: köz gibi sönük kızıl gırtlak, dil
    M.ekle('dil',tup(np.array([T(p) for p in ((0,-.095,.010),(0,-.104,.045),(.004,-.108,.080),(.012,-.128,.108),(.010,-.158,.118),(.016,-.186,.112))]),np.array([.0150,.0145,.0120,.0095,.0070,.0010])*s,8,14,rb=np.array([.0060,.0055,.0050,.0042,.0034,.0008])*s),'yutpabas2' if 0 else 'gulderi','Head',aci=180,yog=1.4,kes=False,renk='#7a2420',koyu='#2a0808')
    # boynuzlar, biri kırık; yırtık kulaklar
    P=np.array([T(p) for p in ((.040,.088,.016),(.064,.128,.010),(.112,.168,-.020),(.150,.225,-.030),(.150,.300,.010),(.118,.352,.060))]); q=egriboynuz(P,[.0265,.0250,.0205,.0155,.0090,.0008],34,11); M.ekle('boynuzL',q[:3],'boynuzsu','Head',aci=180,yog=1.6,boyu=q[3],kes=False,**BOY); g=ayna(q[:3]); kk=.52; u_=g[2][:,1]; F2=g[1][(u_[g[1]]<q[3]*kk).all(1)]; i_=np.unique(F2); r_=np.full(len(g[0]),-1); r_[i_]=np.arange(len(i_)); M.ekle('boynuzR',(g[0][i_],r_[F2],g[2][i_]),'boynuzsu','Head',aci=180,yog=1.6,boyu=q[3],kes=False,**BOY); c1=g[0][np.abs(u_-q[3]*(kk-.02))<q[3]*.03].mean(0); c0=g[0][np.abs(u_-q[3]*(kk-.14))<q[3]*.03].mean(0); dq=nrm(c1-c0); M.ekle('boynuzkirik',birlestir([diken(c1-dq*.014+rs.randn(3)*.007,dq+rs.randn(3)*.25,.030+.022*rs.rand(),.0115,n=4,seg=5) for _ in range(6)]),'kemik','Head',aci=40,yog=1.4,**KEM,**zem)
    for i,b in enumerate((.030,.022)): P=np.array([T(p) for p in ((.018+.022*i,.092-.004*i,.050-.010*i),(.022+.026*i,.112,.056-.01*i),(.024+.030*i,.112+b,.052-.012*i))]); q=egriboynuz(P,[.0085,.0070,.0006],8,7); M.ekle('kucukboynuz%d'%i,q[:3],'boynuzsu','Head',ikiz=True,aci=180,yog=1.5,boyu=q[3],kes=False,**BOY)
    def kulak(yir): 
        u=np.linspace(0,1,15)[None]; v=np.linspace(-1,1,9)[:,None]; w=np.interp(u,[0,.12,.40,.75,1.],[.020,.034,.032,.018,.001])*(1-.35*np.maximum(np.exp(-((u-yir[0])/.05)**2),np.exp(-((u-yir[1])/.04)**2))*(v>0)); X=np.stack([.070+.165*u+.0*v,-.006+.075*u**1.4+v*w,-.010-.070*u+.018*(1-v*v)*(1-u)-.010*np.abs(v)],-1); X=np.array([[T(p) for p in r] for r in X]); g=izgara(X,np.stack([v*w,np.broadcast_to(u*.16,(9,15))],-1)); return kalin((g[0],g[1],np.zeros((len(g[0]),2))),.0045)
    M.ekle('kulakL',kulak((.45,.72)),'gulderi','Head',aci=180,yog=1.5,kes=False,renk='#5a4238',koyu='#120d0b'); M.ekle('kulakR',ayna(kulak((.30,.62))),'gulderi','Head',aci=180,yog=1.5,kes=False,renk='#5a4238',koyu='#120d0b')
    M.ekle('kulakhalka',birlestir([tasi(halka3(.0125,.0030,12,.05),R@don(0,20,0),T((.112+.030*i,-.032+.013*i,-.050-.021*i))) for i in range(3)]),'bronz','Head',aci=60,yog=1.4,kes=False)
    L=[]
    for i in range(80): a=pi+(i/79-.5)*2.6+rs.randn()*.05; b=.45+.75*rs.rand(); p=T((sin(a)*cos(b)*.066,.052+sin(b)*.066,-.026+cos(a)*cos(b)*.088)); L.append(tel(p,nrm(R@v3(sin(a)*.5,.05-.4*rs.rand(),cos(a)*.9)),nrm(p-T((0,.05,-.026))),.16+.16*rs.rand(),.0125,.10,4,egr=-.020))
    M.ekle('yele',birlestir(L),'kil',[('Head',.8),('Chest',.2)],kes=False,aci=180,yog=.8,golgesiz=1,dip='#060404',renk='#17110e',uc='#3f342b',tel=9.)
    # --- demir boyun halkası, kopuk zincirler, kemik kolye
    a=np.linspace(0,TAU,41); P=np.stack([sin(a)*.112,1.500-.030*cos(a),cos(a)*.108+.006],1); M.ekle('boyunhalka',tup(P,[.0170],8,None,rb=.0105),'zirhli','Chest',aci=60,yog=1.5,kes=False,**PAS); aa=np.arange(8)*TAU/8; M.ekle('boyundiken',birlestir([diken((sin(q)*.122,1.500-.030*cos(q),cos(q)*.118+.006),(sin(q),.25,cos(q)),.050,.0100,n=5) for q in aa]),'karacelik','Chest',aci=50,yog=1.3,kes=False)
    r=BI.r([.12],[1.36])[0]; M.ekle('gogusz',birlestir([zincir(np.array([(.012,1.462,.128),(.020,1.41,BI.r([.1],[1.41])[0]+.020),(.028,1.33,r+.018),(.030,1.25,BI.r([.12],[1.25])[0]+.020)]),.0150,12,.3),zincir(np.array([(-.05,1.478,.115),(-.10,1.42,BI.r([-.7],[1.42])[0]*.80+.02),(-.115,1.36,.125)]),.0130,8,.3)]),'soguk','Chest',aci=60,yog=1.1,kes=False) if 0 else M.ekle('gogusz',zincir(np.array([(.012,1.462,.128),(.020,1.41,BI.r([.05],[1.41])[0]+.022),(.024,1.33,BI.r([.07],[1.33])[0]+.018),(.026,1.25,BI.r([.09],[1.25])[0]+.020)]),.0150,12,.3),'soguk','Chest',aci=60,yog=1.1,kes=False)
    # --- sağ omuzda deri kayışsız paslı levha, solda post parçası
    K.omuz(3,'zirhli',yan=-1,biye_=('karacelik',.0038),yog=1.3,kal=.0054,nu=20,nv=7,ad='omuzR',mats=[dict(kb=(0,.007),pr=(.013,.034),**PAS),dict(kb=(0,.005),pr=(.012,.030),**KAR)],g_=1.16,t0=-.20,ad_=.150,bo=.30,ac=1.34,yu=.040,kub=.90,uc=.060); fr=K.omuzyap(0,1.16,-.20,.150,.30,.071,1.34,.060,.040,.90); K.omuzdiken(fr,[(.50,.44,.150,.0215,1.1),(.26,.60,.100,.0175,.8),(.74,.60,.100,.0175,.8)],'karacelik',W=[('Chest',.42),('UpperArm.L',.58)],ikiz=False); q=M.PR[-1]; q['V']=q['V']*v3(-1,1,1); q['F']=q['F'][:,::-1]; q['W']=[(k.replace('.L','.R'),w) for k,w in q['W']]
    # --- kol: kopuk bukağı, zincir, bez sargı; el: kara pençe
    K.kolbant('bukagi',(.80,),.050,.0085,mat='zirhli',toka_=None,kb=(.003,.008),pr=(.012,.030),**PAS)
    for s_,l in ((1,.26),(-1,.40)): p=K.ony(np.array([.80]),np.array([.9]),np.array([.050])).ravel()*v3(s_,1,1); q=np.linspace(0,1,14)[:,None]; M.ekle('kopukzincir%d'%s_,zincir(p+q*(K.db*v3(s_,1,1)*l+v3(0,-.10*l,.10*l)),.0150,int(l/.030),.3),'soguk','Forearm.L' if s_>0 else 'Forearm.R',aci=60,yog=1.,kes=False)
    u=np.linspace(0,1,150); P=K.ony(.18+.46*u,u*TAU*5.,K.fr(.18+.46*u,1.,(u*TAU*5+pi)%TAU-pi)+.0030); c=np.array(K.EL)+(np.array(K.WR)-np.array(K.EL))*(.18+.46*u)[:,None]; n=nrm(P-c); Tn=nrm(np.gradient(P,axis=0)); M.ekle('kolsargi',serit(P,n,np.cross(n,Tn),.034,.0028),'dokuma','Forearm.L',ikiz=True,aci=60,yog=1.1,kes=False,**CAP)
    m=(K.wo('Hand.L','Forearm.L')>.5)&((V-K.WR)@K.db>-.055)&(V[:,0]>.3); v,f_,_=kes(V,F,m); hv,hf=bol(v,f_); hn=vnor(hv,hf); a,b=seyrek(v,f_,1700); M.ekle('el',(a,b,np.c_[np.full(len(a),-9.),np.zeros(len(a))]),'olu_el',K.bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(hv,hn),yog=1.5,renk=TEN,damar=1.4,eklem=K.eklemler(),bil=tuple(K.WR),yon=tuple(K.db),omuz=tuple(K.SH),dirsek=tuple(K.EL),**KUL); L=[]
    for i,(p,nr,d) in enumerate(K.tirnaklar().reshape(-1,3,3)): d=nrm(d); nr=nrm(nr); o=p-d*.004-nr*.006; L.append(boynuz([o-d*.018,o+d*.012,o+d*.046-nr*.008,o+d*(.092 if i else .068)-nr*.038],[.0100,.0100,.0068,.0006],7,9)[:3])
    M.ekle('pence',birlestir(L),'boynuzsu','Hand.L',ikiz=True,kes=False,aci=180,yog=1.5,boyu=.12,dip='#1a120e',renk='#2c211a',uc='#9a8258',halka=60.,hal=.4)
    # --- bel: çaput kuşak, kurukafalar, lime lime etek
    K.etk('altL','dokuma',5,3,yog=1.05,toz=(.05,.30),kes=False,**CAPK); K.etk('altR','dokuma',5,3,yog=1.05,toz=(.05,.30),kes=False,**CAPK); K.etk('on','pelerin2',5,2,A2=True,yog=1.3,boy=.62,gen=(.130,.170),amb='kelle',ay=.40,am=.080,iplik='#7a6242',camr='#0c0605',**CAP)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([kes(V+N*.008,F,K.wo('Chest','Hips')>.6)[:2],*ET]); ks=K.kusak(KB,.985,.070,kat=2.4,**CAP); KE=Isin([ks]+ET); q=np.linspace(0,TAU,97)
    y=1.004; r=KE.r(q,0*q+y)+.012; C_=np.stack([sin(q)*r,0*q+y+.006*sin(q*2+1),cos(q)*r],1); M.ekle('halat',birlestir([tup(C_+np.stack([sin(q)*cos(q*40+f)*.0070,sin(q*40+f)*.0070,cos(q)*cos(q*40+f)*.0070],1),[.0072],6,None) for f in (0.,TAU/3,2*TAU/3)]),'kosele','Hips',aci=180,yog=1.1,kes=False,renk='#5a4630',renk2='#1e140b')
    belkafa(K,D,KE,((.52,.955,.74),(-.40,.950,.66),(-.86,.945,.58)),**KEM); r=KE.r([1.05],[.98])[0]+.03; L=[]
    for i in range(3): t=1.0+.16*i; p=v3(sin(t)*r,.96-.02*i,cos(t)*r); L.append(tup(np.array([p,p+v3(0,-.03,.004),p+v3(.004,-.15,.006),p+v3(.004,-.185,.006)]),[.0105,.0062,.0062,.0110],6,8))
    M.ekle('belkemik',birlestir(L),'kemik',[('Hips',.7),('Thigh.L',.3)],aci=180,yog=1.2,kes=False,**KEM)
    # --- bacak: yırtık çakşır, bez sargı; ayak: sargı ve pençe
    K.pant(**CAPK); K.konc(mat='dokuma',aomin=.42,**CAP); K.bacakbant('bacaksargi',((.12,.02),(.17,-.02),(.22,.02),(.27,-.02),(.32,.02)),.030,toka_=None,mat='kosele',**DER); K.ayak(mat='gulderi',renk='#4a3d34',koyu='#100b09'); L=[]
    for i,x in enumerate((-.030,-.010,.012,.034)): p=K.fp(x,.034-.002*abs(i-1.5),.150-.10*abs(x)); L.append(boynuz([p-K.fp(0,0,.03)+K.fp(0,0,0),p,K.fp(x*1.15,.030,.195-.10*abs(x)),K.fp(x*1.25,.004,.232-.12*abs(x))],[.0130,.0125,.0085,.0008],7,8)[:3])
    M.ekle('ayakpence',birlestir(L),'boynuzsu','Foot.L',ikiz=True,kes=False,aci=180,yog=1.3,boyu=.10,dip='#1a120e',renk='#2c211a',uc='#8a744e',halka=60.,hal=.4)
    K.bitir()
