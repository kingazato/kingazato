"""Ayşe Ana, yeni görünüş denemesi: obanın otacısı. Ak yaşmak, boncuklu alın bağı, al entari, hayat ağacı işlemeli yeşil önlük, altın sikke gerdanlık, belde ot demetleri ve kese, ceviz değnek.
Renkler eskisi gibi ak, al, yeşil, altın. Özgün tasarım."""
from halk import *
HED=hed(.86,kadin=1,asya=.55,ek=[('head/head-round',.30),('mouth/mouth-laugh-lines-in',.3),('nose/nose-point-down',.25),('expression/units/caucasian/mouth-corner-puller',.45)]+iki('cheek/*-cheek-volume-incr',.30)+iki('cheek/*-cheek-bones-incr',.35)+iki2('expression/units/caucasian/eyebrows-*-inner-up',.75)+iki('eyes/*-eye-bag-incr',.35),oran=.5)
K=Halk('ayseana2',HED,73,acik=('R',.42)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},73)
AL=dict(renk='#8e2329',renk2='#33080b'); ALK=dict(renk='#5e1519',renk2='#1e0506'); YES=dict(renk='#35683f',renk2='#122a18'); AK=dict(renk='#ece4d2',renk2='#a89a80'); MOR=dict(renk='#5a3444',renk2='#22111a'); DER=dict(renk='#5a3a24',renk2='#1f120a'); TEN='#c29574'
K.kes(lambda u:.90+.02*u,on=.20,ac=.235,kol=dict(son=.90),konc=.36,arka=pi+.10,gyum=16); K.onluk('on',.52,.68,.0,ac=.262,pay=.036,nu=46,nv=74)
if __name__=='__main__':
    H=K.hesap(); K.giy(AL,ALK,eb=(.010,.050),gb=(.006,.026)); K.disari('on',('altL','altR'),.010)
    K.bas(2600,2.4,TEN,0.,.9,.001,goz=('#3a2817','#8a6238'),kil='#9a9088'); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.85)
    # --- yaşmak: iki kat, alında boncuklu bağ
    K.yasmak(AK,KR=MOR)
    omuzortu(K,D,'yasmakalt',([0,.5,1.1,1.57,2.2,pi,4.08,4.71,5.18,5.78,TAU],[.26,.22,.16,.13,.20,.34,.20,.13,.16,.22,.26]),.020,1500,'dokuma',0.,(),.010,bant=(.006,.020,'#8e2329'),**AK)
    yz_=K.kubbe(.018); t=np.linspace(-1.05,1.05,23); b=.47-.12*t**2; P=yz_(t,b); M.ekle('alinbag',tup(P,[.0075],8,None,rb=.0045),'dokuma','Head',aci=180,yog=1.4,**zem,**MOR); L=[];T_=[]
    for i,(a_,b_) in enumerate(zip(t[1:-1],b[1:-1])):
        p=yz_(a_,b_-.055,.004); n_=nrm(p-v3(0,GY+.03,0)); (T_ if i%3==0 else L).append(kure(tuple(p),(.0062,.0080,.0045),8,6,bak=n_) if i%3==0 else tasi(torna([(.0001,-.0012),(.0080,-.0008),(.0086,.0006),(.0066,.0018),(.0001,.0016)],10),yoneR(n_,(0,1,0))@don(90),p))
    M.ekle('alinpul',birlestir(L),'altin','Head',aci=50,yog=1.6,**zem); M.ekle('alintas',birlestir(T_),'kor','Head',aci=180,yog=1.6,kes=False,renkler=('#06282a','#2fb0a8'),guc=.20)
    # --- yaka, gerdanlık, kuşak, önlük
    OI=Isin([K.ag('yelek'),tuple(ucgen2(D.p('yasmakalt')))]) if 0 else Isin([K.ag('yelek'),(D.p('yasmakalt')['V'],ucgen(D.p('yasmakalt')['F']))]); K.gerdan(OI,[(1.05,1.455,.060,24,1),(1.20,1.440,.115,30,2)],'altin')
    K.etk('on','onluk',5,3,A2=True,yog=1.5,ren=('#d8b060','#c23a2e','#ece0c6'),**YES); ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.085,kat=2.6,**MOR); KI=Isin([ks]+ET)
    Q,T,N_,B_=K.kemer(KI,1.046,.020,.004,.002,mat='bant',yari=.010,desen='zikzak',kt='pirinc',taban='kosele',**DER); K.disk('toka',Q[28]+N_[28]*.010,N_[28],.026,'zirhli','Hips','altin',yog=2.6,taban='bronz',amb=('dal',0,0,.78),hale=1.04,kt='altin',al=.0014)
    # --- kese ve asılı ot demetleri
    r=KI.r([.95],[.98])[0]; K.torba('kese',v3(sin(.95)*(r+.045),.930,cos(.95)*(r+.045)),.046,.120,DER,[('Hips',.75),('Thigh.L',.25)],n_=(sin(.95),0,cos(.95)))
    def demet(ad,o,d,n,boy,ren,W,c='#6f8a4a',gr=0): # sapları bağlı ot demeti, ucunda küçük yaprak ve çiçek
        d=nrm(v3(*d)); L=[];Y=[];C_=[]
        for i in range(n):
            a=rs.rand()*TAU; e=nrm(np.cross(d,v3(.3,.2,1))); f=np.cross(d,e); s_=(e*cos(a)+f*sin(a))*(.010+.045*rs.rand()); b=boy*(.75+.35*rs.rand()); P=np.array([o-d*.035+s_*.15,o+s_*.12,o+d*b*.5+s_*.8,o+d*b+s_*1.5]); q=egri(P,10)[0]; L.append(tup(q,[.0016,.0014,.0010],4,8))
            for k in range(4,10): x=q[k]; h=nrm(rs.randn(3)+d*1.2); w=nrm(np.cross(h,rs.randn(3))); l=.016*(.7+.6*rs.rand()); Y.append((np.array([x,x+h*l*.5+w*l*.28,x+h*l,x+h*l*.5-w*l*.28]),np.array([[0,1,2],[0,2,3],[2,1,0],[3,2,0]]),np.zeros((4,2))+.05))
            C_.append(kure(tuple(q[-1]),(.0062,)*3,6,4))
        kw=dict(grup=gr) if gr else {}; M.ekle(ad+'sap',birlestir(L),'dokuma',W,aci=180,yog=.9,renk='#7a7a42',renk2='#3a4020',**zem,**kw); M.ekle(ad+'yap',birlestir(Y),'dokuma',W,aci=10,yog=.8,renk=c,renk2='#2c4020',**zem,**kw); M.ekle(ad+'cic',birlestir(C_),'dokuma',W,aci=180,yog=.9,renk=ren,renk2=ren,**zem,**kw); M.ekle(ad+'ip',tasi(halka3(.0125,.0075,10,.25),yoneR(d,(0.1,0,1))@don(90),o),'dokuma',W,yog=1.,renk='#c8b68c',renk2='#7a6844',**zem,**kw)
    for i,(tt,c_,y_) in enumerate(((-.92,'#b48ad0',1.005),(-1.18,'#e0c04a',1.0),(-1.42,'#e8e0d0',1.005))): r=KI.r([tt],[y_])[0]+.026; demet('ot%d'%i,v3(sin(tt)*r,y_-.012,cos(tt)*r),(sin(tt)*.25,-1,cos(tt)*.25),16,.145,c_,[('Hips',.7),('Thigh.R',.3)])
    # --- değnek (sol), eldeki ot demeti (sağ)
    P=K.degnek([[0,0,-.98],[.012,.004,-.55],[-.010,.006,-.10],[.004,0,.20],[.0,.010,.40],[.0,.045,.47],[0,.090,.455],[0,.105,.405]],[.0120,.0135,.0150,.0155,.0160,.0160,.0150,.0120],n=46); K.silah('degnekbag',birlestir([tasi(halka3(.0175,.006,14,.25),don(90),(0.002,.002,z)) for z in (.10,.13,.16)]),'kosele',el='L',kenar=0,yog=1.1,**DER)
    K.kolbant([K.ag('kol')],[(.62,.1),(.70,.1)],.018,.0036,.003,mat='kosele',**DER) if 0 else None; K.eller(TEN,kil=0.); K.pant(**ALK); K.cizme(DER,burun=.018,bant_=((.15,.008),))
    K.son()
