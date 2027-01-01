"""Kül Ayım, yeni görünüş denemesi: yerin altında kalmış gelin. Ucu ince tüllü, buz mavisi taşlı ak saukele (sivri gelin başlığı), inci saçaklar, kül rengi ipek gelinlik, işlemeli ak önlük, gümüş boyunluklar, iki uzun kara örgü ve sırtına inen ince duvak.
Renkler eskisi gibi kül mavisi, ak, altın sarısı, buz mavisi. Özgün tasarım; simge hayat ağacı."""
from halk import *
HED=hed(0.,kadin=1,asya=.62,ek=[('head/head-oval',.50)]+iki('cheek/*-cheek-bones-incr',.35)+iki2('expression/units/caucasian/eyebrows-*-inner-up',.35),boy=.30,oran=.6)
K=Halk('kulayim2',HED,94,sik=.36); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},94)
KUL=dict(renk='#9aaabb',renk2='#3c4858'); KULK=dict(renk='#8796a6',renk2='#323d4b'); AK_=dict(renk='#eee8da',renk2='#9a947f'); LAC=dict(renk='#2f5072',renk2='#0e1b2a'); DER=dict(renk='#54402e',renk2='#1c120a'); SAC=dict(dip='#060404',renk='#16100e',uc='#4a3830',tel=36.); TEN='#d0a68c'; BUZ=dict(renkler=('#2f8fb8','#d8fbff'))
K.kes(.94,on=-.16,ac=.245,kol=dict(son=.90,gev=.045,buyut=.14),konc=.34,gyum=16); K.onluk('on',t=.25,boy=.80,uc=.05)
if __name__=='__main__':
    H=K.hesap(); K.disari('on',('altL','altR'),.012); K.giy(KUL,KULK,mat='ipekli',ek=dict(am_='kar',adim=.075,iplik='#eef4fa',guc_=.50),eb=(.008,.050),gb=(.006,.040),kt='gumus',bantr='#22384f')
    K.bas(2600,2.4,TEN,0.,1.1,.003,goz=('#2c3c4c','#8ab0c8')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=0.)
    K.sac(sac0=46.,sak=.9,son=1.50,n=70,hac=.006,mat=SAC,arka=-.100,yan=.70,kal=.0074,yog=1.); K.orguler(SAC,[(.088,GY-.030,.022),(.104,GY-.130,.044),(.112,1.440,.112),(.106,1.310,.165),(.100,1.160,.160),(.096,1.000,.160),(.096,.860,.185)],gen=(.0125,.0160,.0155,.0060),adim=.058,halka='gumus',hl=(.30,.58,.88),n=76)
    # --- saukele: sivri gelin başlığı, gümüş plakalar, taş, inci saçak
    bk=K.bork(AK_,tepe=.235,us=1.15,b0=.1,b1=.4,eg=.08,mat='dokuma',dil=6,lob=.0035,dar=.45,yat=.020,dug='gumus',kt='gumus'); ky=K.kubbe(.020); f=lambda u,v:ky(u*TAU,.19+.19*v-.12*(1-cos(u*TAU))/2,.004+.007*np.sin(v*pi)**.4); g=levha(lambda u,v:(lambda q:(q[...,0],q[...,1],q[...,2]))(f(u,v)),72,7); M.ekle('baslikkenar',(g[0],g[1],np.stack([g[2][:,1]*.062,g[2][:,0]*.60],1)),'zirhli','Head',aci=180,yog=1.9,taban='deri',kb=(.003,.008),dg=(.015,.046),kt='gumus',**LAC); L=[];T_=[]; A0=lambda a,b,d=.004:np.ravel(bk(np.array(a),np.array(b),d))
    for b,n in ((.66,9),(.90,7),(1.12,5)): # başlıkta gümüş pul sıraları
        for i in range(n): a=(i-(n-1)/2)/((n-1)/2)*1.25; p=A0(a,b); q=A0(a,b+.05); up=nrm(q-p); n_=nrm(np.cross(nrm(A0(a+.05,b)-p),up)); n_=n_ if n_@(p*[1,0,1])>0 else -n_; (T_ if i==(n-1)//2 else L).append((p,n_))
    M.ekle('pullar',birlestir([tasi(torna([(.0001,-.0010),(.0105,-.0006),(.0112,.0008),(.0070,.0030),(.0001,.0036)],12),yoneR(n_,(0,1,0))@don(90),p+n_*.002) for p,n_ in L]),'gumus','Head',aci=50,yog=1.6,**zem); M.ekle('saukeletas',birlestir([tasi(kure((0,0,0),(.0100,.0130,.0070),12,8),yoneR(n_,(0,1,0)),p+n_*.004) for p,n_ in T_]),'kor','Head',aci=180,yog=1.9,kes=False,guc=.8,**BUZ); L=[];Lb=[]
    for i in range(19): a=(i-9)/9*1.25; p=ky(a,.180-.12*(1-cos(a))/2,.007); b=.018+.050*abs(a/1.25)**2.; m=max(2,int(b/.0085)); n_=nrm(p*v3(1,0,1)); Lb+=[kure(tuple(p-v3(0,b*(j+.5)/m,0)+n_*.002),(.0036,)*3,7,5) for j in range(m)]; L.append(tasi(torna([(.0001,-.0095),(.0050,-.004),(.0036,.003),(.0001,.006)],8),None,p-v3(0,b+.006,0)+n_*.002))
    INC=dict(renk='#f2ede2',dip='#b8ae98'); M.ekle('inci',birlestir(Lb),'kemik','Head',aci=180,yog=1.4,kes=False,**INC); M.ekle('sacakuc',birlestir(L),'gumus','Head',aci=180,yog=1.4,**zem)
    for s in (1,-1): p=ky(s*1.45,.14,.016); M.ekle('sarki%d'%s,birlestir([kure(tuple(p+v3(s*(.006*j+.010*k),-.012-.0095*q,.010*j-.004)),(.0042,)*3,7,5) for j,k,nn in ((0,0,16),(1,.3,13),(2,.6,10)) for q in range(nn)]),'kemik',[('Head',.85),('Chest',.15)],aci=180,yog=1.2,kes=False,**INC)
    # --- duvak: başlığın tepesinden sırta inen ince tül
    u,v=np.meshgrid(np.linspace(-1,1,33),np.linspace(0,1,40)); tp=K.btep; yb=tp[1]-.045-v*.86; gn=np.interp(v,[0,.10,.28,.45,1.],[.016,.055,.105,.175,.255]); zz=np.interp(v,[0,.10,.22,.34,.50,1.],[tp[2]-.018,-.030,-.108,-.168,-.196,-.245]); X=np.stack([u*gn,yb+.05*u**2*v,zz+(.85*gn*(1-np.sqrt(np.clip(1-.80*u**2,0,1))))+.014*sin(u*13+.6)*ss(v,.10,.5)],-1); g=izgara(X,np.stack([u*gn,v*.86],-1)); g=(g[0],g[1] if vnor(g[0],g[1])[:,2].mean()<0 else g[1][:,::-1],g[2]); SW=lambda Q:(lambda k:[('Head',k),('Chest',1-k)])(ss(Q[:,1],1.30,1.66)); M.ekle('duvak',kalin(g,.0012),'tul',SW,aci=180,yog=1.1,kes=False,gen=(.016,.255),boy=.86,kt='gumus',renk='#eef2f4',renk2='#aab8c4')
    # --- boyun ve göğüs
    K.gomlekyaka(AK_,r=(.088,.092)); K.capraz(1,.050,R=LAC,yari=.025,desen='dugum',kt='gumus'); K.gerdan(K.YI,[(.74,1.452,.050,15,1),(.90,1.440,.100,21,2),(1.0,1.425,.160,25,1)],'gumus',r=.0105,tasp=dict(renkler=('#2f8fb8','#b8f0ff'),guc=.35))
    # --- önlük, kuşak
    K.etk('on','onluk',5,3,A2=True,yog=1.5,ren=('#8fb6d0','#d8b868','#5a86a8'),kt='gumus',**AK_); ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.090,kat=2.8,**LAC); KI=Isin([ks]+ET); K.palaska(KI,1.046,.034,LAC,'gumus','gumus','kar',.034,10,((.55,.24),(-.55,.24)))
    K.eller(TEN,damar=.3); K.pant(**KULK); K.cizme(dict(renk='#5a6a7c',renk2='#1c2530'),burun=.020,bant_=((.15,.008),),kt='gumus')
    K.son(18.)
