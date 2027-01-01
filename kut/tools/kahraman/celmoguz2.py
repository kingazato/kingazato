"""Celmoguz (Kocakarı), yeni görünüş denemesi: yedi başlı olduğu söylenen iki büklüm kocakarı. Bakır burun, çökük yanaklar, yolunmuş ak saç, kat kat yırtık is karası giysiler, sırtında kambur ve kirli post, kemik boncuklar, kopuk çıngıraklar, uzun tırnaklar, pençe biçimli değneğinde mavi can damlası.
Renkler eskisi gibi is karası, bakır, çürük kızıl, can mavisi. Özgün tasarım; simge pençe."""
from halk import *
HED=hed(1.,kadin=1,asya=.55,kas='min',kilo='min',ek=[('head/head-triangular',.45),('nose/nose-hump-incr',.9),('nose/nose-scale-horiz-incr',.4),('chin/chin-jaw-drop-decr',.3),('chin/chin-prominent-incr',.6)]+iki('cheek/*-cheek-bones-incr',.8)+iki('cheek/*-cheek-volume-decr',.5)+iki2('expression/units/caucasian/eyebrows-*-down',.6),boy=0.,oran=.1)
K=Halk('celmoguz2',HED,88,acik=('R',.45)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},88)
IS=dict(renk='#3c3836',renk2='#100e0e'); ISK=dict(renk='#2b2a2c',renk2='#0a090a'); CUR=dict(renk='#5e2420',renk2='#1c0808'); BEZ=dict(renk='#6a6054',renk2='#26201a'); DER=dict(renk='#3a2c22',renk2='#120c08'); POST=dict(dip='#1a1614',renk='#4a4038',uc='#8a7c6a',kok=.1,tel=16.); AK=dict(dip='#5a5650',renk='#96908a',uc='#cec8c0',tel=30.); TEN='#8f7a62'; BAK=dict(renkler=('#1c6ad0','#c8f2ff'))
yir=lambda f,g=.05:(lambda u:f+g*np.abs(sin(u*23+f*9))**.6*np.sign(sin(u*37+f*5))*.6+g*.5*sin(u*61))
K.kes(lambda u:.80+.045*sin(u*29)+.030*sin(u*53+1.),on=.10,ac=.235,kol=dict(son=.86,gev=.040,buyut=.15),konc=.34,gyum=12); K.k_etek('ust',.34,pi+.06,1.05,yir(.52,.10),50,64,.23,.030,.016,5.4,sur=5.); K.k_etek('ust2',-.30,-pi-.06,1.05,yir(.58,.10),50,64,.23,.030,.016,5.0,1.,sur=5.)
if __name__=='__main__':
    H=K.hesap(); K.disari('ust',('altL','altR'),.012); K.disari('ust2',('altL','altR'),.012); K.giy(IS,ISK,kt='pas',eb=(.006,.008),gb=(.006,.008),toz=(.05,.60)); [K.etk(a,'dokuma',6,4,yog=.95,toz=(.10,.60),kes=False,**R) for a,R in (('ust',BEZ),('ust2',CUR))]
    K.bas(2600,2.4,TEN,0.,1.2,-.004,goz=('#6a8a90','#d8f0f4'),kil='#a8a29a',lek=.6); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=1.)
    K.sac(sac0=40.,sak=.6,son=1.24,n=58,hac=.020,mat=AK,arka=-.150,yan=1.05,kal=.0078,yog=1.,dalga=.022)
    for s in (1,-1): K.lule('tutam%d'%s,[(s*.080,GY+.060,.055),(s*.106,GY-.030,.075),(s*.116,GY-.140,.110),(s*.100+.01,GY-.270,.160)],8,.016,.0066,AK)
    # bakır burun: yüz derisinden biçim alan takma, deri bağı ve perçin
    V,F,N=K.V,K.F,K.N; by=GY-.040; m=(K.wo('Head')>.5)&(V[:,2]>.06)&(np.abs(V[:,0])<.05)&(np.abs(V[:,1]-by)<.07); v,f,_=kes(V+N*.0045,F,m); v,f=bol(*bol(v,f)); q=np.maximum(np.abs(v[:,0])/(.021-.10*np.clip(v[:,1]-by,0,.1)),np.abs(v[:,1]-by-.006)/.040); v,f=dilimle(v,f,1-q); hn=vnor(v,f); a,b=seyrek(v,f,420); M.ekle('bakirburun',(a,b,kenaroz(a,b)),'bronz','Head',aci=180,hi=(v,hn),yog=2.6,**zem); [M.ekle('burunbiye',biye(v[h],.0022,60,6,True,yum=2),'pas','Head',aci=180,yog=1.6,**zem) for h in halkalar(f)[:1]]; ky0=K.kubbe(.006); L=[]
    K.alinbag(CUR,b=.30,en=.036,eg=.14,pay=.012); L=[];Lb=[]; ky=K.kubbe(.016)
    for i in range(11): a=(i-5)/5*1.15; p=ky(a,.26-.14*(1-cos(a))/2,.006); b=.030+.014*rs.rand(); L.append(tup(np.array([p,p-v3(0,b,-.003)]),[.0014],4,3)); Lb.append(kure(tuple(p-v3(0,b+.005,-.003)),(.0052,.0068,.0050),7,5))
    M.ekle('alinip',birlestir(L),'kosele','Head',aci=180,yog=1.,**zem,**DER); M.ekle('alinkemik',birlestir(Lb),'kemik','Head',aci=180,yog=1.3,kes=False,renk='#b8a888')
    # --- kambur: sırtta kabarık post, üstünde kemikler
    K.gomlekyaka(CUR,kal=.015,n=3); K.capraz(-1,.050,mat='dokuma',R=BEZ,dikis=.006); o=v3(0,1.400,-.135); a=np.linspace(0,TAU,41); b_=np.linspace(0,1,10); X=np.stack([np.stack([sin(a)*.215*np.sin(t*pi/2)**.8,o[1]+.02+cos(a)*.190*np.sin(t*pi/2)**.8-.03*t,o[2]-.120*np.cos(t*pi/2)**.9+.03*t+0*a],1) for t in b_]); kv=X.reshape(-1,3); kf=ucgen(izgara(X)[1]); n0=vnor(kv,kf); kf=kf if n0[:,2].mean()<0 else kf[:,::-1]; K.kurk('kambur',kv,kf,900,(.050,.090),(.0060,.0095),'Chest',lambda P,N_:nrm(np.stack([(P[:,0])*1.6,np.full(len(P),-1.),np.full(len(P),-.15)],1)+.35*rs.randn(len(P),3)),mat=POST,zmat=dict(dip='#120f0d',renk='#332c26',uc='#5a5044',kok=0.,tel=14.),sark=.35,egr=-.014,kab=(.35,.35),da=.35)
    omuzkurk(K,([0,.50,.70,1.0,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.28,5.58,5.78,TAU],[.004,.004,.10,.17,.18,.20,.20,.20,.20,.20,.18,.17,.10,.004,.004]),900,.034,(.046,.090),(.0060,.0095),mat=POST,zmat=dict(dip='#120f0d',renk='#332c26',uc='#5a5044',kok=0.,tel=14.)); YI=K.YI; L=[]
    for a1,y0,sk,mm,r in ((.95,1.462,.090,24,.0085),(1.02,1.455,.170,30,.0100)): t=np.linspace(-a1,a1,41); yy=y0-sk*np.exp(-(t/(a1*.55))**2); rr=YI.r(t,yy)+.014; C=egri(np.stack([sin(t)*rr,yy,cos(t)*rr],1),mm)[0]; L+=[kure(tuple(p),(r*(.75+.5*rs.rand()),)*3,7,5) if i%4 else diken(p,nrm(v3(p[0]*.5,-1,.35)),.045,.0075,yassi=.6,n=4,seg=5) for i,p in enumerate(C)]
    M.ekle('kemikboncuk',birlestir(L),'kemik','Chest',aci=180,yog=1.2,kes=False,renk='#b8a888')
    # --- bel: ip kuşak, keseler, çıngırak, kuru otlar
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','ust','ust2')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.090,kat=3.2,**CUR); KI=Isin([ks]+ET); K.palaska(KI,1.048,.030,DER,'pas','bronz','pence',.034,6,((.50,.24),(.72,.18),(-.55,.22)))
    for s,t,b in ((1,1.15,.125),(-1,-1.0,.110)): n_=v3(sin(t),0,cos(t)); r=float(KI.r([t],[.96])[0])+.045; K.torba('kese%d'%s,n_*r+v3(0,.915,0),.046,b,DER,[('Hips',.75),('Thigh.L' if s>0 else 'Thigh.R',.25)],n_=tuple(n_))
    K.eller(TEN,damar=2.6)
    for yan,I in (('L',K),('R',K.I2)): # uzun sarı tırnaklar
        sak=(K.V,K.J,K.N); 
        if yan=='R': K.V=K.I2['V']; K.J=K.I2['J']; K.N=vnor(K.V,K.F)
        L=[]
        for i,(p,nr,d) in enumerate(K.tirnaklar().reshape(-1,3,3)): d=nrm(d); nr=nrm(nr); o=p-d*.004-nr*.005; b_=.034 if i else .026; L.append(boynuz([o-d*.012,o+d*.008,o+d*b_*.6-nr*.004,o+d*b_-nr*.014],[.0062,.0060,.0042,.0005],6,8)[:3])
        K.V,K.J,K.N=sak; g=birlestir(L); g=ayna(g) if yan=='R' else g; M.ekle('tirnak'+yan,g,'boynuzsu','Hand.'+yan,aci=180,yog=1.2,kes=False,dip='#4a4030',renk='#8a7a58',uc='#c8b88a',boyu=.05)
    K.pant(**ISK); K.cizme(DER,burun=.010,bant_=((.13,.008),(.24,-.006)),kt='pas',RB=BEZ)
    # --- pençe başlı değnek, tutulmuş mavi can damlası
    K.degnek([[0,0,-.95],[.020,.005,-.60],[-.016,.006,-.25],[.008,0,.10],[-.014,.004,.34],[.0,0,.52]],[.0120,.0150,.0140,.0155,.0160,.0210],n=46,renk='#2a221c',uc='#6a5a48'); c=v3(0,0,.615); L=[]
    for i in range(5): q=i/5*TAU+.3; e=v3(sin(q),cos(q),0); L.append(egriboynuz(np.array([v3(0,0,.50)+e*.012,v3(0,0,.545)+e*.046,c+e*.060+v3(0,0,.01),c+e*.044+v3(0,0,.060),c+e*.012+v3(0,0,.088)]),[.0120,.0125,.0100,.0072,.0008],20,9))
    K.silah('pence',birlestir([g[:3] for g in L]),'boynuzsu',el='L',aci=180,yog=1.7,boyu=.16,dip='#14100c',renk='#4a3c2e',uc='#b8a484'); K.silah('can',(lambda u:tasi(torna([(.0001,-.036),(.020,-.030),(.0305,-.012),(.0290,.006),(.0180,.028),(.0070,.048),(.0001,.060)],18),don(90),tuple(c)))(0),'kor',el='L',aci=180,yog=1.9,guc=1.7,**BAK); L=[tuydemet((s*.016,.006,.49),(s*.4,.1,-1),3,.17,.014,rs,.10) for s in (1,-1)]; K.silah('degbez',birlestir(L),'dokuma',el='L',aci=180,yog=.9,**CUR)
    K.son()
