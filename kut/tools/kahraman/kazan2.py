"""Kazan Bey, yeni görünüş denemesi: oba beyi. Ak keçe börk (samur kürk kenarlı, altın sorguçlu, tüylü), altın örgeli lacivert ipek kaftan, samur yaka, kızıl pelerin, altın plakalı kemer, belinde eğri kılıç, elinde altın bozdoğan.
Renkler eskisi gibi ak, lacivert, altın, kızıl. Özgün tasarım; simge kartal."""
from halk import *
HED=hed(.38,asya=.55,kas='average',kilo='average',ek=[('measure/measure-shoulder-dist-incr',.25),('head/head-square',.25),('chin/chin-width-incr',.25),('nose/nose-hump-incr',.35),('nose/nose-scale-vert-incr',.25)]+iki('cheek/*-cheek-bones-incr',.45)+iki2('expression/units/caucasian/eyebrows-*-down',.15))
K=Halk('kazan2',HED,72,acik=('L',.34)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},72)
LAC=dict(renk='#1f3c5e',renk2='#091524'); LACK=dict(renk='#182e48',renk2='#060f1a'); AK=dict(renk='#ece0c6',renk2='#a8977a'); KIZ=dict(renk='#96231c',renk2='#340807'); DER=dict(renk='#3a2318',renk2='#140a06'); SAM=dict(dip='#1c110b',renk='#3c2618',uc='#7a5a3c',kok=.15,tel=20.); TEN='#b98862'
K.kes(.80,on=-.20,ac=.22,kol=dict(son=.92,gev=.016)); K.pelkemik(); K.k_pelerin('pelerin',1.30)
if __name__=='__main__':
    H=K.hesap(); OR=dict(am_='dal',adim=.060,iplik='#b88e48',guc_=.62); K.giy(LAC,LACK,mat='ipekli',ek=OR,eb=(.008,.040),gb=(.006,.030),bantr='#3a0f0c')
    K.bas(2600,2.4,TEN,.9,1.5,-.002,goz=('#33200f','#7a5228')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.38)
    K.sakal(boy=.085,gen=.034,n=300,kal=.0028,mat=dict(dip='#0c0807',renk='#1f1511',uc='#5a4a3e',tel=34.),uc=.5,on=.010,dal=.005,yay=.55,yog=1.1,biyik=10)
    K.sac(sac0=40.,sak=.75,son=1.47,n=44,hac=.004,mat=dict(dip='#0a0605',renk='#1a110d',uc='#4a3a30'),arka=-.105,yan=.66,kal=.0078,yog=1.)
    bk=K.bork(AK,tepe=.085,us=1.35,b0=-.045,b1=.30,eg=.10,kal=.027,kurk_=SAM,n=900,boy=(.022,.038),mat='kece',lob=.006,yat=.030,dug='altin')
    o=K.bkur(np.array(0.),np.array(.55)); n_=nrm(v3(0,.10,1)); K.disk('sorguc',o+n_*.010+v3(0,.014,0),n_,.029,'zirhli','Head','altin',yog=2.8,taban='bronz',amb=('kartal',0,0,.80),hale=1.04,kt='altin',al=.0016); q=o+n_*.006+v3(0,.046,0); L=[] # altın sorguç, yakut ve üç tüy
    M.ekle('sorguctas',kure(tuple(q+v3(0,.004,.004)),(.0095,.0130,.0070),10,8),'kor','Head',aci=180,yog=1.8,renkler=('#3a0408','#d02420'),guc=.30,**zem); M.ekle('sorguchalka',tasi(halka3(.0105,.0040,16,.3),yatik(q,n_)@don(90),q+v3(0,.004,0),s=(1,1.3,1)),'altin','Head',yog=1.6,**zem)
    for dx,b,c_ in ((0,.155,'#f2ead8'),(.030,.120,'#8e1f1f'),(-.030,.120,'#8e1f1f')): P=q+v3(dx*.25,.010,-.006); u=np.linspace(0,1,9)[:,None]; C=P+v3(dx*2.2,b,-.085)*u+v3(dx*.6,.030,.030)*np.sin(u*pi); Tt=nrm(np.gradient(C,axis=0)); S_=nrm(np.cross(Tt,v3(0,0,1)+0*Tt)); w=.017*np.interp(u[:,0],[0,.15,.55,.9,1],[.15,.7,1.,.55,.05]); G=np.stack([C-S_*w[:,None]-v3(0,0,.004),C,C+S_*w[:,None]-v3(0,0,.004)],1); g=izgara(G); L.append((g,c_))
    for i,(g,c_) in enumerate(L): M.ekle(f'sorguctuy{i}',(*kalin((g[0],g[1],np.stack([(np.tile([-1.,0,1.],9)),np.repeat(np.linspace(0,1,9),3)],1)),.0012),),'dokuma','Head',aci=180,yog=1.4,renk=c_,renk2=c_,**zem)
    # --- yaka ve omuz
    K.gomlekyaka(dict(renk='#e6dcc4',renk2='#9a8a6c')); K.capraz(1,.060,R=dict(renk='#7c1d17',renk2='#2a0606'),yari=.030,desen='dugum',kt='altin'); K.dugmeler([(.80,1.235),(.98,1.195),(1.14,1.155)])
    K.pelerin('pelerin2',2600,yirtik=False,kt='altin',renk='#96231c',renk2='#3a0907')
    omuzkurk(K,([0,.62,.80,1.1,1.57,2.0,2.5,pi,3.78,4.3,4.71,5.18,5.48,5.66,TAU],[.004,.004,.10,.16,.15,.16,.18,.19,.18,.16,.15,.16,.10,.004,.004]),1100,.034,(.040,.066),(.0055,.0082),mat=SAM,zmat=dict(dip='#140c08',renk='#2c1b11',uc='#4a3020',kok=0.,tel=16.))
    Ps=[(lambda r:v3(sin(s*.60)*r,1.425,cos(s*.60)*r))(K.YI.r([s*.60],[1.425])[0]+.052) for s in (1,-1)]; K.disk('kurktoka',Ps[0],nrm(v3(.45,.2,1)),.030,'zirhli','Chest','altin',yog=2.6,ikiz=True,taban='bronz',amb=('kartal',0,0,.80),hale=1.04,kt='altin',al=.0014)
    for k,sk in enumerate((.050,.085)): q=np.linspace(-1,1,11); x=q*(Ps[0][0]-.016); y=1.418-sk*(1-q**2); z=K.YI.r(np.arctan2(x,Ps[0][2]),y)+.016; z=z*np.cos(np.arctan2(x,Ps[0][2])); M.ekle('zincir%d'%k,zincir(np.stack([x,y,np.maximum(z,Ps[0][2]*np.abs(q)**3)],1),.0068,26+6*k),'altin','Chest',yog=.8,**zem)
    # --- bel
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.100,kat=3.2,**KIZ); KI=Isin([ks]+ET); K.palaska(KI,1.050,.048,DER,'altin','altin','kartal',.044,14,((.55,.24),(.78,.17))); belkilic(K,KI,1.30,1.02,.82,dict(renk='#33190f',renk2='#120804'),egr=.13,kk='altin')
    K.yenkurk(SAM,.86,.085,n=300); K.eller(TEN); K.pant(**LACK); K.cizme(DER,burun=.026,bant_=((.14,.009),),kt='altin')
    # --- bozdoğan: altı dilimli altın topuz
    sp=tup(np.array([[0,0,-.26],[0,0,.0],[0,0,.36]]),[.0135,.0130,.0125],12,20,b0=(0,1,0)); K.silah('topuzsap',sp,'tahta',el='R',aci=180,yog=1.,renk='#3a2016',uc='#6a4428'); L=[tasi(torna([(.0135,-.012),(.019,-.006),(.0165,.004),(.019,.012),(.0135,.018)],16),don(90),(0,0,z)) for z in (-.24,-.07,.07,.33)]; a=np.linspace(0,TAU,49); m_=12; pr=[(.0001,.0),(.018,.002),(.034,.016),(.044,.040),(.044,.058),(.034,.082),(.018,.096),(.012,.104),(.014,.112),(.0001,.122)]
    L.append(tasi(torna(pr,48,dal=lambda a_,v_,r:r*(1+.16*np.cos(a_*8)*np.sin(pi*np.clip(v_,0,1)))),don(90),(0,0,.345))); L.append(kure((0,0,-.268),(.019,.019,.016),12,8)); K.silah('topuz',birlestir(L),'altin',aci=50,yog=1.6)
    K.son()
