"""Kam Bögü, yeni görünüş denemesi: obanın kamı, ana yolu gösteren. Kartal tüylerinden kam başlığı ve kaşa inen püsküller, ak örgülü sakal, petrol mavisi kam kaftanı, omuzda ak geyik postu, göğsünde tunç aynalar, belden sarkan renkli ruh şeritleri ve ziller, elinde boyalı büyük davul ve kürklü tokmak.
Renkler eskisi gibi petrol mavisi, aşı kızılı, altın, kum. Özgün tasarım; simge geyik ve hayat ağacı."""
from halk import *
HED=hed(.78,asya=.72,ek=[('head/head-rectangular',.25),('nose/nose-hump-incr',.35)]+iki('cheek/*-cheek-bones-incr',.60)+iki('cheek/*-cheek-volume-decr',.30)+iki2('expression/units/caucasian/eyebrows-*-inner-up',.20),oran=.4)
K=Halk('bogu2',HED,70); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},70)
PET=dict(renk='#2f5560',renk2='#0e2026'); PETK=dict(renk='#1f3a44',renk2='#09161b'); ASI=dict(renk='#9b3221',renk2='#380e08'); KUM=dict(renk='#dbab69',renk2='#7a5628'); DER=dict(renk='#5a3a24',renk2='#1f120a'); DERK=dict(renk='#33211a',renk2='#120a06'); POST=dict(dip='#a08a6a',renk='#d8c8a8',uc='#f4ead2',kok=.1,tel=18.); AK=dict(dip='#8a8278',renk='#cfc8bc',uc='#f2eee4',tel=30.); TEN='#a87450'
K.kes(lambda u:.88+.02*np.sin(u*9),on=-.16,ac=.235,kol=dict(son=.86,gev=.030),konc=.38)
if __name__=='__main__':
    H=K.hesap(); K.giy(PET,PETK,mat='ipekli',ek=dict(am_='geyik',adim=.095,iplik='#c8a468',guc_=.50),eb=(.010,.054),gb=(.006,.040),bantr='#4a140c')
    K.bas(2600,2.4,TEN,0.,1.6,-.002,goz=('#2a3a3c','#6a9a98'),kil='#d8d2c6'); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.85)
    K.sakal(boy=.15,gen=.040,n=340,kal=.0029,mat=AK,uc=.35,on=.018,dal=.006,yay=.60,yog=1.1,biyik=11,tepe=0.); K.sac(sac0=42.,sak=.8,son=1.36,n=70,hac=.008,mat=AK,arka=-.120,yan=.85,kal=.0080,yog=1.)
    y=np.linspace(0,1,44); P=np.stack([0*y,GY-.235-.17*y,.155+.012*np.sin(y*pi)-.01*y],1); g,T,sd,nn=orgu3(P,v3(0,.1,1),np.interp(y,[0,.5,1.],[.0125,.0125,.0060]),.042,.5,n=60,rs=rs); SW=lambda Q:(lambda k:[('Head',k),('Chest',1-k)])(ss(Q[:,1],1.28,1.50)); M.ekle('sakorgu',g,'sac',SW,aci=180,yog=1.2,golgesiz=1,**zem,**AK); M.ekle('sakhalka',birlestir([tasi(halka3(.0155,.0085,14,.25),yoneR(T[i],(0,0,1))@don(90),P[i]) for i in (4,34)]),'bronz',SW,yog=1.4,**zem)
    # --- kam başlığı: kürk kenar, kilim alınlık, dik kartal tüyleri, kaşa inen püsküller
    ky=K.kubbe(.020); f=lambda u,v:ky(u*TAU,.235+.17*v-.09*(1-cos(u*TAU))/2,.012*np.sin(v*pi)**.4-.003); M.ekle('alinlik',levha(lambda u,v:(lambda q:(q[...,0],q[...,1],q[...,2]))(f(u,v)),72,8),'zirhli','Head',aci=180,yog=1.9,taban='deri',kb=(.004,.010),dg=(.016,.040),kt='altin',**ASI); p=D.p('alinlik'); p['A']=np.stack([np.minimum(p['A'][:,1],1-p['A'][:,1])*.056 if 0 else p['A'][:,1]*.056,p['A'][:,0]*.60],1)
    f2=lambda u,v:ky(u*TAU,.145+.11*v-.09*(1-cos(u*TAU))/2,.020*np.sin(np.clip(v,0,1)*pi)**.55-.004); K.kurkhalka('baskurk',f2,620,(.018,.034),(.0042,.0068),'Head',POST,nu=56,nv=6,yon=lambda P,N_:nrm(np.stack([P[:,2],np.full(len(P),.02),-P[:,0]],1)+N_*.02),sark=.1,kab=(.3,.35),da=.3)
    L=[];L2=[];UC=[]
    for k,(n_,b0_,by,yt) in enumerate(((13,.395,.205,.34),(12,.385,.135,.58))):
        for i in range(n_):
            a=(i-(n_-1)/2)/(n_-1)*3.5; p=ky(a,b0_-.09*(1-cos(a))/2,.004+.010*k); d=nrm(v3(sin(a)*yt,1.,cos(a)*yt-.34)); n0=nrm(v3(sin(a),.25,cos(a))); x=nrm(np.cross(d,n0)); nn=np.cross(x,d); b=by*(.86+.14*cos(a*.9))*(.95+.08*rs.rand()); u=np.linspace(0,1,11); C=p+d*(b*u)[:,None]+nn*(-.10*b*u**2)[:,None]; w=.0155*np.interp(u,[0,.10,.5,.86,1.],[.25,.80,1.,.72,.06]); q=np.linspace(-1,1,5); G=C[:,None]+x*(w[:,None]*q)[...,None]-nn*(.0045*np.abs(q)**1.5)[None,:,None]; g=izgara(G,np.stack(np.broadcast_arrays(q[None],u[:,None]),-1)); (L if k==0 else L2).append(kalin(g,.0010)); UC.append(tasi(torna([(.0001,-.008),(.0085,-.004),(.0090,.006),(.0055,.014),(.0001,.016)],10),yoneR(d,(0,0,1))@don(90),p+d*.006))
    for ad_,L_,kw in (('tuyark',L,dict(renk='#4a3626',uc='#1c130d',dip='#a8906c')),('tuyon',L2,dict(renk='#8a7458',uc='#2c1e14',dip='#d8c8a8'))): M.ekle(ad_,birlestir(L_),'telek','Head',aci=180,yog=1.3,kes=False,**kw)
    M.ekle('tuydip',birlestir(UC),'altin','Head',yog=1.3,**zem); L=[];Lb=[]
    for i in range(15): a=(i-7)/7*1.02; p=ky(a,.235-.09*(1-cos(a))/2,.014); b=.050+.016*abs(a)**2+.004*(i%2); q=p+v3(0,-b,.004); L.append(tup(np.array([p,p*.5+q*.5+v3(0,0,.004),q]),[.0016],5,6)); Lb.append(kure(tuple(q-v3(0,.004,0)),(.0045,.0062,.0045),7,5)); Lb.append(kure(tuple(p*.5+q*.5+v3(0,0,.004)),(.0038,)*3,7,5))
    M.ekle('puskul',birlestir(L),'dokuma','Head',aci=180,yog=.9,**zem,**ASI); M.ekle('puskulb',birlestir(Lb),'altin','Head',yog=1.3,**zem)
    for s in (1,-1): # kulak yanında uzun kurdele ve çıngırak
        o=ky(s*1.62,.17,.020); L=[];
        for k in range(4): x=o+v3(s*.004*k,-.01,-.016+.012*k); P=egri(np.array([x,x+v3(s*.014,-.10,.004),x+v3(s*.018,-.20-.03*k,.010),x+v3(s*.010,-.29-.035*k,.014)]),16)[0]; n_=np.tile(v3(s,0,.1),(16,1)); L.append((serit(P,nrm(n_),nrm(np.cross(n_,np.gradient(P,axis=0))),.0125,.0022),P[-1]))
        for k,(g,e) in enumerate(L): M.ekle(f'kurdele{s}{k}',g,'dokuma',lambda Q:(lambda k_:[('Head',k_),('Chest',1-k_)])(ss(Q[:,1],1.40,1.56)),aci=180,yog=1.,**zem,**[ASI,KUM,PET,dict(renk='#e8dcc4',renk2='#9a8a6c')][k])
    # --- omuz postu, aynalar, boncuk dizileri
    K.gomlekyaka(ASI); K.capraz(1,.058,R=dict(renk='#7a2216',renk2='#280806'),yari=.029,desen='dugum',kt='altin')
    omuzkurk(K,([0,.55,.72,1.05,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.23,5.56,5.73,TAU],[.004,.004,.12,.19,.17,.22,.25,.27,.25,.22,.17,.19,.12,.004,.004]),1150,.034,(.046,.078),(.0058,.0088),mat=POST,zmat=dict(dip='#6a5a44',renk='#a89474',uc='#c8b694',kok=0.,tel=16.))
    YI=K.YI; yr=lambda t,y,d=.0:(lambda r:(v3(sin(t)*(r+d),y,cos(t)*(r+d)),nrm(v3(sin(t),.05,cos(t)))))(float(YI.r([t],[y])[0]))
    for ad_,t,y,r,am_ in (('ayna0',.0,1.215,.052,'geyik'),('ayna1',-.52,1.300,.034,'kar'),('ayna2',.50,1.330,.034,'hilal')): o,n_=yr(t,y,.022); K.disk(ad_,o,n_,r,'zirhli','Chest','altin',yog=2.5,taban='bronz',amb=(am_,0,0,.80),hale=1.04,kt='altin',al=.0016)
    for k,(a1,y0,sk,m,c_,mt) in enumerate(((1.02,1.468,.085,26,'#9b3221','ayna'),(1.10,1.462,.150,34,'#e8dcc4','kemik'))):
        t=np.linspace(-a1,a1,41); yy=y0-sk*np.exp(-(t/(a1*.55))**2); rr=YI.r(t,yy)+.014; C=egri(np.stack([sin(t)*rr,yy,cos(t)*rr],1),m)[0]; M.ekle('boncuk%d'%k,birlestir([kure(tuple(p),(.0078 if i%3 else .0105,)*3,8,6) for i,p in enumerate(C)]),'kosele' if mt=='ayna' else 'kemik','Chest',aci=180,yog=1.2,kes=False,**(dict(renk=c_,renk2='#3a0e08',kenar=0) if mt=='ayna' else dict(renk=c_)))
    # --- kuşak, ruh şeritleri, ziller
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,.995,.110,kat=3.4,**ASI); KI=Isin([ks]+ET); Q,T,N_,B_=K.palaska(KI,1.050,.040,DER,'altin','altin','geyik',.038,8,()); EI=Isin(ET); G={};Z=[]; RN=[ASI,KUM,dict(renk='#e8dcc4',renk2='#9a8a6c'),dict(renk='#4f8290',renk2='#16323a'),dict(renk='#6a2a1c',renk2='#220a06')]
    for i in range(30):
        t=(i+.5)/30*TAU; 
        if min(abs(t),abs(t-TAU))<.34: continue
        b=.34+.16*rs.rand()+.10*(cos(t)<0); y0=1.022; u=np.linspace(0,1,12); yy=y0-b*u; rr=np.maximum(EI.r(0*u+t,yy),KI.r(0*u+t,yy)*(u<.12))+.010+.010*u; rr=np.maximum.accumulate(np.nan_to_num(rr)); tt=t+.02*np.sin(u*4+i); P=np.stack([sin(tt)*rr,yy,cos(tt)*rr],1); n_=np.tile(v3(sin(t),0,cos(t)),(12,1)); k=int(rs.randint(5)); G.setdefault(k,[]).append(serit(P,n_,nrm(np.cross(n_,np.gradient(P,axis=0))),.026,.0026)); 
        if i%3==0: e=P[-1]; Z.append(tasi(torna([(.0001,.034),(.0050,.030),(.0075,.018),(.0110,.004),(.0135,-.004),(.0115,-.004)],12),None,e-v3(0,.030,0)))
    for k,L in G.items(): M.ekle('ruh%d'%k,birlestir(L),'dokuma',lambda Q:K.etekw(Q),aci=180,yog=1.,zeminli=1,**RN[k])
    M.ekle('ruhzil',birlestir(Z),'bronz',lambda Q:K.etekw(Q),aci=60,yog=1.2)
    o,n_=(lambda r:(v3(sin(-1.2)*r,.935,cos(-1.2)*r),v3(sin(-1.2),0,cos(-1.2))))(float(KI.r([-1.2],[.96])[0])+.050); K.torba('kese',o,.044,.115,DER,[('Hips',.75),('Thigh.R',.25)],n_=tuple(n_))
    K.yenkurk(POST,.84,.070,pay=.016,n=260); K.eller(TEN,damar=2.2); K.pant(**PETK); K.cizme(DER,burun=.022,bant_=((.15,.008),))
    # --- davul (sol elde, iç çapraz tutamaktan) ve tokmak (sağ elde)
    rd=.255; oD=v3(0,.110,.0); R0=don(-90) # davul yüzü el sırtına bakar (y+)
    g=torna([(rd,-.040),(rd*1.035,-.034),(rd*1.035,.026),(rd,.034)],56); K.silah('davulkasnak',(*(lambda q:q)(tasi((g[0],g[1]),None,oD)),np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.058,g[2][:,0]*1.60],1)),'zirhli',el='L',aci=50,yog=1.3,taban='deri',kb=(.002,.006),dg=(.012,.030),kt='altin',**DER)
    for z,ad_ in ((.034,'davulyuz'),(.026,'davularka')): g=torna([(rd*1.0,0),(rd*.6,.003*np.sign(z)),(.0001,.004)],56,ters=ad_=='davularka'); K.silah(ad_,(*tasi((g[0]+v3(0,z,0),g[1]),None,oD),np.stack([g[0][:,0]/rd,g[0][:,2]/rd],1)),'davul' if ad_=='davulyuz' else 'kosele',el='L',aci=80,yog=2.1 if ad_=='davulyuz' else .6,**(dict(kenar=0,renk='#a8895c',renk2='#5a4428') if ad_=='davularka' else {}))
    L=[tup(np.array([[0,-.022,-rd*.97],[0,-.040,-rd*.80],[0,-.080,-.120],[0,-.108,-.060],[0,-.108,.060],[0,-.080,.120],[0,-.040,rd*.80],[0,-.022,rd*.97]])+oD,[.0085,.0090,.0100,.0125,.0125,.0100,.0090,.0085],9,40),tup(np.array([[-rd*.95,-.026,.085],[0,-.085,.100],[rd*.95,-.026,.085]])+oD,[.0060],7,16)]; K.silah('davultut',birlestir(L),'tahta',el='L',aci=180,yog=.9,renk='#4a3020',uc='#8a6a48'); L=[];Lb=[]
    for i in range(12): t=TAU*i/12; p=oD+v3(sin(t)*rd*1.045,-.004,cos(t)*rd*1.045); L.append(tasi(halka3(.0120,.0026,12,.05),don(0,np.degrees(t),0)@don(0,0,90),p)); Lb.append(kure(tuple(p+v3(sin(t)*.013,0,cos(t)*.013)),(.0072,)*3,8,6))
    K.silah('davulhalka',birlestir(L+Lb),'bronz',el='L',yog=.9); L=[]
    for s in (-1,0,1): p=oD+v3(s*.10,.0,-rd*1.03); L.append(tuydemet(p,v3(s*.15,.05,-1),3,.17,.015,rs,.06))
    K.silah('davultuy',birlestir(L),'dokuma',el='L',aci=180,yog=.9,renk='#e8dcc4',renk2='#8a6a48')
    K.silah('tokmak',tup(np.array([[0,0,-.13],[0,0,.06],[0,.012,.20],[0,.030,.285]]),[.0110,.0115,.0120,.0130],9,18),'tahta',aci=180,yog=1.,renk='#5a3a22',uc='#9a7248'); K.silah('tokmakbag',tasi(halka3(.0165,.014,12,.15),don(83),(0,.022,.235)),'kosele',kenar=0,yog=1.1,**ASI)
    hv=kure((0,.036,.315),(.034,.030,.052),16,10); K.silah('tokmakbas',(hv[0],hv[1]),'kosele',aci=180,yog=1.,kenar=0,renk='#d8c8a8',renk2='#8a765a'); E=K.E; v_=tasi(hv,E['RD'],E['o']); v_=ayna(v_); K.kurk('tokmakkurk',v_[0],ucgen(v_[1]),300,(.016,.028),(.0042,.0062),'Hand.R',lambda Q,N_:nrm(N_*.5+nrm(Q-v_[0].mean(0))),mat=POST,zmat=POST,sark=.1,zemin=False); M.PR[-1]['grup']=1
    K.son()
