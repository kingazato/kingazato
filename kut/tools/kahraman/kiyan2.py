"""Kıyan Ana, yeni görünüş denemesi: Demir Dağ'ın içinde kalmış oymağın ak saçlı anası. İki kalın ak örgü, bakır işlemeli keçe başlık, kurt postu omuzluk, is rengi kaftan ve bakır kızılı yelek, göğsünde bakır gerdanlık, başı teke boynuzlu kömür karası değnek.
Renkler eskisi gibi is rengi, bakır, kızıl, ak. Özgün tasarım; simge teke."""
from halk import *
HED=hed(.80,kadin=1,asya=.70,ek=[('head/head-rectangular',.25),('nose/nose-hump-incr',.20)]+iki('cheek/*-cheek-bones-incr',.70)+iki('cheek/*-cheek-volume-decr',.25)+iki2('expression/units/caucasian/eyebrows-*-inner-up',.35),oran=.5)
K=Halk('kiyan2',HED,83,acik=('R',.40)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},83)
IS=dict(renk='#5e5048',renk2='#221b17'); ISK=dict(renk='#463b36',renk2='#181311'); BAK=dict(renk='#8e4026',renk2='#34130a'); KEC=dict(renk='#857058',renk2='#3a2f22'); DER=dict(renk='#4a3020',renk2='#180e08'); KURT=dict(dip='#3a332c',renk='#8a7e70',uc='#d8ccb8',kok=.2,tel=18.); AK=dict(dip='#8a847c',renk='#d2ccc2',uc='#f6f2ea',tel=30.); TEN='#b08060'
K.kes(.92,on=-.16,ac=.225,kol=dict(son=.90),konc=.36,gyum=14)
if __name__=='__main__':
    H=K.hesap(); K.giy(IS,ISK,eb=(.008,.046),gb=(.006,.030),kt='bronz',bantr='#3a150c')
    K.bas(2600,2.4,TEN,0.,1.1,.000,goz=('#3a2c20','#8a7a5a'),kil='#c8c0b4'); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.90)
    K.sac(sac0=44.,sak=.9,son=1.50,n=70,hac=.006,mat=AK,arka=-.105,yan=.72,kal=.0076,yog=1.); K.orguler(AK,[(.092,GY-.030,.020),(.108,GY-.130,.040),(.118,1.450,.105),(.110,1.330,.150),(.105,1.200,.150),(.100,1.090,.155)],gen=(.0120,.0155,.0150,.0060),adim=.056,halka='bronz',hl=(.42,.88))
    # --- bakır pullu keçe başlık
    bk=K.bork(KEC,tepe=.055,us=1.4,b0=.16,b1=.5,eg=.14,mat='kece',yat=.018,lob=.0035,dug='bronz',kt='bronz',dil=6); ky=K.kubbe(.020); f=lambda u,v:ky(u*TAU,.19+.17*v-.14*(1-cos(u*TAU))/2,.004+.007*np.sin(v*pi)**.4); g=levha(lambda u,v:(lambda q:(q[...,0],q[...,1],q[...,2]))(f(u,v)),72,7); M.ekle('baslikkenar',(g[0],g[1],np.stack([g[2][:,1]*.056,g[2][:,0]*.60],1)),'zirhli','Head',aci=180,yog=1.9,taban='deri',kb=(.003,.008),dg=(.014,.042),kt='bronz',**BAK); L=[]
    for i in range(17): a=(i-8)/8*1.35; p=ky(a,.185-.14*(1-cos(a))/2,.006); n_=nrm(p-v3(0,GY+.03,0)); L+=[tup(np.array([p,p-v3(0,.012,0)+n_*.002]),[.0016],4,3),tasi(torna([(.0001,-.0012),(.0078,-.0008),(.0084,.0006),(.0064,.0018),(.0001,.0016)],10),yoneR(n_,(0,1,0))@don(90),p-v3(0,.018,0)+n_*.003)]
    M.ekle('baslikpul',birlestir(L),'bronz','Head',aci=50,yog=1.6,**zem)
    K.gomlekyaka(BAK); K.capraz(1,.052,R=dict(renk='#5a1e12',renk2='#1c0804'),yari=.026,desen='dugum',kt='bronz'); K.gerdan(K.YI,[(.80,1.440,.080,18,1),(.95,1.425,.135,24,2)],'bronz',r=.0120,tasp=dict(renkler=('#3a0a04','#d0481c'),guc=.25))
    omuzkurk(K,([0,.52,.68,1.0,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.28,5.60,5.76,TAU],[.004,.004,.13,.20,.20,.24,.28,.30,.28,.24,.20,.20,.13,.004,.004]),1150,.034,(.048,.080),(.0058,.0090),mat=KURT,zmat=dict(dip='#2a241e',renk='#5a5046',uc='#8a7d6c',kok=0.,tel=16.)); Ps=[(lambda r:v3(sin(s*.52)*r,1.440,cos(s*.52)*r))(K.YI.r([s*.52],[1.440])[0]+.050) for s in (1,-1)]; K.disk('posttoka',Ps[0],nrm(v3(.40,.2,1)),.027,'zirhli','Chest','bronz',yog=2.6,ikiz=True,taban='bronz',amb=('teke',0,0,.80),hale=1.04,kt='bronz',al=.0014)
    # --- bel: bakır kızılı kuşak, önlük yerine iki dar işlemeli bant, anahtar, kese
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,.998,.095,kat=3.,**BAK); KI=Isin([ks]+ET); K.palaska(KI,1.046,.036,DER,'bronz','bronz','teke',.036,10,((.50,.22),(-.58,.18)))
    r=float(KI.r([-1.1],[.97])[0])+.045; n_=v3(sin(-1.1),0,cos(-1.1)); K.torba('kese',n_*r+v3(0,.925,0),.046,.118,DER,[('Hips',.75),('Thigh.R',.25)],n_=tuple(n_)); EI=Isin(ET)
    for s in (1,-1): # kuşaktan sarkan işlemeli bantlar
        t=s*.62; u=np.linspace(0,1,18); yy=1.010-.52*u; rr=np.maximum.accumulate(np.maximum(EI.r(0*u+t,yy),KI.r(0*u+t,yy)*(u<.1)))+.011; P=np.stack([sin(t)*rr,yy,cos(t)*rr],1); N0=np.tile(v3(sin(t),0,cos(t)),(18,1)); g=serit(P,N0,nrm(np.cross(N0,np.gradient(P,axis=0))),.070,.005); M.ekle('belbant%d'%s,g,'bant',lambda Q:K.etekw(Q),aci=180,yog=1.3,yari=.035,desen='dugum',kt='bronz',taban='kosele',**BAK)
    K.yenkurk(KURT,.86,.060,n=220,boy=(.014,.024)); K.eller(TEN); K.pant(**ISK); K.cizme(DER,burun=.018,bant_=((.15,.008),))
    # --- teke boynuzlu kömür değnek (sol)
    K.degnek([[0,0,-.98],[.014,.005,-.55],[-.012,.004,-.10],[.006,0,.30],[.0,.004,.60]],[.0120,.0140,.0150,.0150,.0165],n=44,renk='#1c1816',uc='#5a4c40')
    for s in (1,-1): g=egriboynuz(np.array([(s*.006,.002,.595),(s*.045,.000,.650),(s*.095,-.010,.720),(s*.120,-.050,.800),(s*.110,-.115,.850),(s*.085,-.165,.835)]),[.0190,.0185,.0160,.0125,.0075,.0009],34,11); K.silah('degboy%d'%s,g[:3],'boynuzsu',el='L',aci=180,yog=1.5,boyu=g[3],dip='#14100e',renk='#3a322c',uc='#a8967a',halka=90.,hal=.75)
    K.silah('degbag',birlestir([tasi(halka3(.0185,.008,16,.25),don(90),(0,.002,z)) for z in (.555,.585)]+[kure((0,.018,.600),(.016,.012,.018),10,8)]),'bronz',el='L',yog=1.3); K.silah('degtuy',birlestir([tuydemet((s*.016,.004,.555),(s*.35,.1,-1),3,.16,.014,rs,.08) for s in (1,-1)]),'dokuma',el='L',aci=180,yog=.9,**BAK)
    K.son()
