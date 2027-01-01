"""Kerey Han, yeni görünüş denemesi: Erlik'in dokuzuncu oğlu, kuzgunun insan hâli. Omuzdan yere inen kat kat kuzgun tüyü pelerin, kara örgeli ipek kaftan, soluk altın alınlık ve buz mavisi taş, altın boyunluk, uzun kara saç, belinde ince eğri kılıç.
Renkler eskisi gibi kara, koyu lacivert, soluk altın, buz mavisi. Özgün tasarım; simge kuzgun kanadı."""
from halk import *
HED=hed(.04,asya=.62,kas='average',ek=[('head/head-oval',.35),('chin/chin-triangle',.30),('nose/nose-scale-vert-incr',.25),('nose/nose-hump-incr',.20)]+iki('cheek/*-cheek-bones-incr',.65)+iki('cheek/*-cheek-volume-decr',.30)+iki2('expression/units/caucasian/eyebrows-*-down',.20))
K=Halk('kerey2',HED,81,acik=('L',.34)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},81)
KAR=dict(renk='#232a3a',renk2='#0a0d14'); KARK=dict(renk='#191d28',renk2='#07080c'); LAC=dict(renk='#33466a',renk2='#111a2c'); DER=dict(renk='#2a2420',renk2='#0e0b09'); TEN='#c09a7c'; SAC=dict(dip='#060608',renk='#14151c',uc='#3a4256',tel=40.); TUY=[(dict(renk='#1a1e2a',uc='#0a0c12',dip='#2c3242'),.62),(dict(renk='#26304a',uc='#10141f',dip='#3a4664'),.38)]
K.kes(.80,on=-.18,ac=.205,kol=dict(son=.93)); K.pelkemik(); K.k_pelerin('pelerin',1.34,ac=(1.06,.14))
if __name__=='__main__':
    H=K.hesap(); K.giy(KAR,KARK,mat='ipekli',ek=dict(am_='dal',adim=.064,iplik='#6a7ca8',guc_=.42,sim=.35),eb=(.006,.034),gb=(.005,.030),bantr='#0c0e14')
    K.bas(2600,2.4,TEN,.25,1.4,-.003,goz=('#1a2a5a','#8fb0ff')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.10)
    K.sakal(boy=.022,gen=.012,n=110,kal=.0023,mat=SAC,uc=.3,on=.006,dal=.003,yay=.35,yog=1.1,biyik=7); K.sac(sac0=47.,sak=.7,son=1.28,n=84,hac=.014,mat=SAC,arka=-.120,yan=.80,kal=.0078,yog=1.1)
    ky=tacbant(K,b0=.37,yari=.060,eg=.12,pay=.022,tur='bronz',kt='altin',renk='#b99548',tas=((0,'#14245a','#9fc0ff',1.05),)); L=[] # şakakta üçer kuzgun tüyü
    for s in (1,-1):
        for q in range(3): p=np.ravel(ky(s*(1.45+.16*q),.0,.004)); L.append(tuykart(p,nrm(v3(s*.30,.95-.18*q,-.72)),nrm(v3(s,.1,.1)),.135+.02*(2-q),.0155,-.10))
    M.ekle('sakaktuy',birlestir(L),'telek','Head',aci=180,yog=1.3,kes=False,golgesiz=1,**TUY[1][0])
    for i,(s,x) in enumerate(((1,.030),(-1,.030))): K.lule('percem%d'%i,[(s*.012,GY+.118,.075),(s*.045,GY+.085,.108),(s*.078,GY+.020,.090),(s*.090,GY-.060,.062),(s*.088,GY-.130,.060)],8,.010,.0062,SAC,W='Head')
    # --- gövde: yüksek altın boyunluk, iki sıra düğme, çapraz kol
    K.dikyaka(KAR,y0=1.480,y1=1.580,kt='altin'); K.capraz(1,.050,R=dict(renk='#12151f',renk2='#05060a'),yari=.025,desen='dugum',kt='altin'); K.dugmeler([(.80,1.235),(.98,1.195),(1.14,1.155)]); YI=K.YI
    t=np.linspace(-1.02,1.02,33); yy=1.475-.085*np.exp(-(t/.5)**2); rr=YI.r(t,yy)+.012; Q=np.stack([sin(t)*rr,yy,cos(t)*rr],1); M.ekle('gerdanlik',tup(Q,np.interp(np.abs(t),[0,1.02],[.0085,.0050]),9,None),'altin','Chest',aci=180,yog=1.6,**zem); o=Q[16]; n_=nrm(v3(0,.1,1)); K.disk('gerdantaci',o+n_*.006-v3(0,.018,0),n_,.026,'zirhli','Chest','altin',yog=2.6,taban='celik',renk='#3a4256',amb=('kartal',0,0,.80),hale=1.04,kt='altin',al=.0014); M.ekle('gerdantas',kure(tuple(o+v3(0,-.060,.010)),(.0100,.0160,.0070),12,8),'kor','Chest',aci=180,yog=1.7,renkler=('#14245a','#9fc0ff'),guc=.35,**zem)
    # --- kuzgun tüyü pelerin ve omuzluk
    K.pelerin('pelerin2',2200,yirtik=False,kt='#26304a',**KARK); tuypelerin(K,11,.034,.185,mats=TUY); tuyomuz(K,([0,.62,.80,1.1,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.18,5.48,5.66,TAU],[.004,.004,.14,.20,.20,.20,.20,.20,.20,.20,.20,.20,.14,.004,.004]),5,.028,.125,.032,mats=TUY)
    omuzkurk(K,([0,.66,.84,1.1,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.18,5.44,5.62,TAU],[.004,.004,.07,.09,.08,.09,.10,.11,.10,.09,.08,.09,.07,.004,.004]),420,.046,(.030,.050),(.0055,.0080),ad='yakakurk',esik=.02,mat=dict(dip='#0a0b10',renk='#181b26',uc='#3a4460',tel=18.),zmat=dict(dip='#06070a',renk='#10121a',uc='#1c2130',kok=0.,tel=16.))
    Ps=[(lambda r:v3(sin(s*.58)*r,1.430,cos(s*.58)*r))(YI.r([s*.58],[1.430])[0]+.050) for s in (1,-1)]; K.disk('peltoka',Ps[0],nrm(v3(.45,.2,1)),.027,'zirhli','Chest','altin',yog=2.6,ikiz=True,taban='celik',renk='#2a3040',amb=('kartal',0,0,.80),hale=1.04,kt='altin',al=.0014)
    # --- bel
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.090,kat=3.,**LAC); KI=Isin([ks]+ET); K.palaska(KI,1.048,.042,DER,'altin','altin','kartal',.038,12,((.55,.24),(.78,.17))); belkilic(K,KI,1.28,1.02,.84,dict(renk='#151318',renk2='#060508'),egr=.14,en=.021,kk='altin')
    K.kolluk('zirhli',.30,.90,.010,1.02,yog=1.4,biye_=(.0032,'altin'),kb=(.003,.006),dg=(.012,.028),taban='deri',kt='altin',**DER); K.eller(TEN); K.pant(**KARK); K.cizme(DER,burun=.020,bant_=((.15,.009),(.29,-.008)),kt='altin')
    K.son()
