"""Gün Ana, yeni görünüş denemesi: göğün ateşi, anaların anası. Ardında ışınlı altın güneş halkası, altın ışın taç ve kaşa inen altın saçak, alev örgeli al ipek kaftan, altın boyunluk ve güneş göğüslük, omuzlarda altın telekler, iki kalın kızıl örgü, kor rengi pelerin, kehribar ışıyan gözler.
Renkler eskisi gibi al, turuncu, altın. Özgün tasarım; simge güneş ve alev."""
from halk import *
HED=hed(.10,kadin=1,asya=.55,kas='average',ek=[('measure/measure-shoulder-dist-incr',.12),('head/head-oval',.55),('chin/chin-width-decr',.45),('chin/chin-height-decr',.25),('mouth/mouth-upperlip-volume-incr',.45),('mouth/mouth-lowerlip-volume-incr',.35),('mouth/mouth-angles-up',.45),('expression/units/caucasian/mouth-corner-puller',.35)]+iki('cheek/*-cheek-bones-incr',.35)+iki('eyes/*-eye-scale-incr',.35)+iki2('expression/units/caucasian/eyebrows-*-inner-up',.30),boy=.45,oran=.6)
K=Halk('gunana2',HED,87,acik=('L',.38),sik=.38); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},87)
AL=dict(renk='#b53a20',renk2='#430e06'); TUR=dict(renk='#d06628',renk2='#5a1e08'); KOY=dict(renk='#7a1e14',renk2='#260604'); DER=dict(renk='#6a2e18',renk2='#220c06'); ALT=dict(taban='altin',renk='#c9952e',kt='karacelik'); KIZ=dict(dip='#2e0c04',renk='#7e2c10',uc='#d06a28',tel=34.); TEN='#c98e64'; KC=dict(renkler=('#ff7a18','#fff0b0')); TE=dict(dip='#7a2208',renk='#d8922a',uc='#ffe08a')
K.kes(.94,on=-.16,ac=.245,kol=dict(son=.84,gev=.075,buyut=.15),konc=.36,gyum=14); K.pelkemik(); K.k_pelerin('pelerin',1.40,ac=(1.04,.14))
if __name__=='__main__':
    H=K.hesap(); K.giy(AL,TUR,mat='ipekli',ek=dict(am_='alev',adim=.090,iplik='#f0b848',guc_=.66,sim=1.),eb=(.010,.060),gb=(.008,.046),kt='altin',bantr='#4a0e08')
    K.bas(2600,2.4,TEN,0.,1.2,.001,goz=('#c86a14','#ffc860')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.10); K.gozkor(('#8a3c08','#ffb040'),.30)
    K.sac(sac0=46.,sak=.95,son=1.26,n=86,hac=.010,mat=KIZ,arka=-.140,yan=.90,kal=.0078,yog=1.1,dalga=.010); K.orguler(KIZ,[(.092,GY-.030,.022),(.112,GY-.130,.046),(.122,1.450,.120),(.118,1.330,.175),(.112,1.190,.180),(.108,1.060,.165),(.108,.960,.170)],gen=(.0135,.0185,.0185,.0070),adim=.066,halka='altin',hl=(.34,.62,.90),n=76)
    # --- ışın taç ve saçak
    ky=K.bant(b0=.36,yari=.13,pay=.0150,eg=.16,tur='altin',kt='karacelik',renk='#c9952e'); L=[];Lk=[]
    for i in range(23):
        a=(i-11)/11*2.15; p=ky(a,.09,.003).ravel(); n=nrm(p*v3(1,0,1)); b=(.150 if i%2 else .090)*(1-.28*(abs(a)/2.15)**2); L.append(diken(p-v3(0,.012,0),v3(n[0]*.42,1,n[2]*.22-.06),b,.0100 if i%2 else .0080,egr=n*(.010 if i%2 else -.004),yassi=.32,b0=v3(cos(a),0,-sin(a)),n=7)); i%2 and Lk.append(tasi(kure((0,0,0),(.0062,.0062,.0045),8,6),None,ky(a,.02,.006).ravel()))
    M.ekle('tacisin',birlestir(L),'altin','Head',aci=40,yog=1.9,**zem); M.ekle('tackor',birlestir(Lk),'kor','Head',aci=180,yog=1.5,kes=False,guc=.9,**KC); p=ky(0.,.03,.006).ravel(); K.disk('tacgun',p+v3(0,.012,.002),nrm(v3(0,.15,1)),.0270,'kor','Head','altin',yog=2.4,guc=1.1,**KC); L=[];Lb=[]
    for i in range(17): a=(i-8)/8*1.15; p=ky(a,-.13,.007).ravel(); b=.026+.030*abs(a/1.15)**1.6; n_=nrm(p*v3(1,0,1)); q=p-v3(0,b,0)+n_*.002; L.append(tup(np.array([p,q]),[.0015],4,3)); Lb.append(tasi(torna([(.0001,-.0012),(.0062,-.0008),(.0066,.0006),(.0050,.0016),(.0001,.0014)],9),yoneR(n_,(0,1,0))@don(90),q-v3(0,.005,0)))
    M.ekle('sacak',birlestir(L+Lb),'altin','Head',aci=50,yog=1.5,**zem)
    for s in (1,-1): # şakaktan sarkan altın sallama
        p=ky(s*1.35,-.12,.012).ravel(); Z=[zincir(np.stack([p+v3(s*(.004+.010*j),-.02-k*(.10+.018*j),.012*j-.006) for k in np.linspace(0,1,7)]),.0046,10) for j in range(3)]; U=[tasi(torna([(.0001,-.016),(.0068,-.008),(.0050,.004),(.0001,.010)],8),None,p+v3(s*(.004+.010*j),-.135-.018*j,.012*j-.006)) for j in range(3)]; M.ekle('sallama%d'%s,birlestir(Z+U),'altin',[('Head',.9),('Chest',.1)],yog=1.2,**zem)
    # --- ardında güneş halkası: oymalı altın çember, içinde kor halka, uzunlu kısalı ışınlar
    o=v3(0,1.735,-.235); Rt=don(-6,0,0); a=np.linspace(0,TAU,73); g=izgara(np.stack([np.stack([sin(a)*r,cos(a)*r,0*a+z],1) for r,z in ((.300,-.006),(.302,.008),(.330,.014),(.358,.008),(.360,-.006),(.330,-.012),(.300,-.006))])@Rt.T+o); g=(g[0],g[1],np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.06,g[2][:,0]*2.07],1)); M.ekle('gunhalka',g,'zirhli','Chest',aci=40,yog=1.6,kes=False,taban='altin',renk='#c9952e',kb=(0,.005),dg=(.008,.026),kt='karacelik'); M.ekle('gunkor',tup(np.stack([sin(a)*.288,cos(a)*.288,0*a+.004],1)@Rt.T+o,[.0068]*73,6,None),'kor','Chest',aci=180,yog=1.2,kes=False,guc=1.8,**KC); L=[]
    for i in range(32):
        q=i/32*TAU; d=v3(sin(q),cos(q),0); 
        if cos(q)<-.80: continue
        b=(.175,.075,.120,.075)[i%4]; L.append(diken((d*.352)@Rt.T+o,d@Rt.T,b,.0165 if b>.1 else .0115,yassi=.35,b0=nrm(v3(cos(q),-sin(q),0))@Rt.T,n=5,seg=6))
    M.ekle('gunisin',birlestir(L),'altin','Chest',aci=40,yog=1.3,**zem); M.ekle('gunkol',birlestir([tup(np.array([(s*.10,1.42,-.12),(s*.15,1.45,-.20),(s*.22,1.50,-.235)]),[.013,.012,.012],7,8) for s in (1,-1)]),'altin','Chest',yog=1.,**zem)
    # --- boyunluk, güneş göğüslük, omuz telekleri
    K.capraz(1,.060,R=dict(renk='#5a120a',renk2='#1c0402'),yari=.030,desen='dugum',kt='altin'); K.bogazlik(1.470,1.556,(.116,.108),(.084,.090),.004,.022,on=.030,biye_=('altin',.0036),kb=None,dg=(.014,.034),**ALT); YI=K.YI
    tuyomuz(K,([0,.50,.70,1.0,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.28,5.58,5.78,TAU],[.004,.004,.12,.19,.20,.18,.17,.16,.17,.18,.20,.19,.12,.004,.004]),5,.026,.115,.030,mats=[(TE,.62),(dict(dip='#4a0e04',renk='#a83a12',uc='#f0a030'),.38)])
    r=float(YI.r([0.],[1.325])[0])+.026; o_=v3(0,1.325,r); n_=nrm(v3(0,.10,1)); R=yatik(o_,n_); K.disk('gogusgun',o_,n_,.062,'zirhli','Chest','altin',yog=2.6,taban='altin',renk='#c9952e',amb=('alev',0,0,.80),hale=1.04,kt='karacelik',al=.0020); L=[tasi(diken(v3(sin(q)*.062,cos(q)*.062,0),v3(sin(q),cos(q),-.10),(.046,.026)[i%2],.0075,yassi=.4,b0=(0,0,1),n=4,seg=5),R,o_) for i,q in enumerate(np.arange(16)/16*TAU)]; M.ekle('gogusisin',birlestir(L),'altin','Chest',aci=40,yog=1.7,**zem); M.ekle('gogustas',tasi(kure((0,0,.006),(.0150,.0150,.0090),14,8),R,o_),'kor','Chest',aci=180,yog=1.9,kes=False,guc=1.2,**KC)
    K.gerdan(YI,[(.92,1.455,.045,18,1),(1.02,1.440,.100,26,2)],'altin',r=.0110,tasp=dict(renkler=('#a01808','#ff7a2a'),guc=.45))
    K.pelerin('pelerin2',2800,yirtik=False,kt='altin',amb='alev',ay=.60,am=.20,iplik='#f0b848',renk='#a8401c',renk2='#3a0a04')
    # --- bel
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.110,kat=3.2,**TUR); KI=Isin([ks]+ET); K.palaska(KI,1.050,.048,KOY,'altin','altin','alev',.048,12,((.60,.28),(-.60,.28)),taban='altin'); K.kolluk('zirhli',.50,.84,.016,1.05,yog=1.4,biye_=(.0036,'altin'),kb=None,dg=(.014,.034),**ALT) if 0 else None
    K.eller(TEN,damar=.5); K.pant(**KOY); K.cizme(DER,burun=.022,bant_=((.15,.008),),kt='altin')
    K.son(18.)
