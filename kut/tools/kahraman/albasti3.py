"""Albastı, yeni görünüş denemesi: su başında bekleyen ak kadın. Islak uzun ak saç, kuru dallardan örülü taç ve ortasında kuş kafatası, küflü solgun yüz, kızıl göz; kat kat sırılsıklam yırtık kül beyazı kefen entari,
al kuşak, omuzda balıkçı ağı ve yosun, boynunda balık kılçığı kolye, belinde kemik tarak, kara uzun parmaklar. Renkler eski modelinki (kül beyazı, al, ak saç). Özgün tasarım; simge igne."""
from dusman import *
HED=[('macrodetails/asian-female-young',.45),('macrodetails/caucasian-female-young',.55),('macrodetails/universal-female-young-averagemuscle-averageweight',.35),('macrodetails/universal-female-young-averagemuscle-minweight',.55),('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',.45),('breast/female-young-averagemuscle-averageweight-mincup-averagefirmness',.75),('head/head-oval',.5),('chin/chin-triangle',.35),('expression/units/caucasian/eyebrows-left-down',.35),('expression/units/caucasian/eyebrows-right-down',.35),('expression/units/caucasian/mouth-depression',.55),('armslegs/upperlegs-height-incr',.35),('armslegs/lowerlegs-height-incr',.35)]+[(f'cheek/{q}-cheek-bones-incr',.7) for q in 'lr']+[(f'cheek/{q}-cheek-volume-decr',.7) for q in 'lr']
K=kadinbeden('albasti3',HED,361); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY; D=Dev(M,{},361)
KEF=dict(renk='#8c8b80',renk2='#33352f'); KEFK=dict(renk='#5c5f5c',renk2='#1a1c1c'); AL=dict(renk='#8a1518',renk2='#2a0507'); BEZ=dict(iplik='#6e6c60',camr='#23262a'); SAC=dict(dip='#54565a',renk='#a9aaa8',uc='#e2e2dc',tel=30.); KEM=dict(renk='#b7a988',dip='#4a4232'); KOR=dict(taban='deri',renk='#3a3a3c',kt='gumus'); TEN='#a3a79a'; KUL=dict(kul=('#c6cabb','#27352c',.35,.55))
K.k_kol(.012,.70,.13)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012,y1=1.480); ruhkemik(K)
    K.bas(3000,2.6,TEN,0.,.35,-.004,goz=('#5a0808','#ff4a3a'),kil='#4a4a48',alt=1.44,**KUL); q=M.PR[-2]; q['mat']='yuz'; q['mp'].update(yas=.45); q['kes']=False; K.gozkor(('#7a0806','#ff3020'),.75)
    K.kol(1100,.85,**KEFK); K.gogus(.016,1.045,1.472,1600,.004,20,.030,biye_=('gumus',.0028),kb=(.002,.0048),dg=(.0105,.0270),am=('igne',0,1.300,.066),hale=1.1,al=.0020,**KOR); GG=Isin([(K.GG[0],ucgen(K.GG[1]))]); K.kumas('yelek',1000,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**KEFK)
    a=np.linspace(0,TAU,41); L=[] # boğaza dolanmış ıslak bez
    for k,(y,ro,kk) in enumerate(((1.462,.128,.026),(1.484,.108,.024),(1.506,.094,.022))): P=np.stack([sin(a)*ro*(1+.04*sin(a*3+k)),y-.030*cos(a)+.005*sin(a*4+k*2),cos(a)*ro+.010],1); L.append(tup(P,kk*.55*(1+.12*sin(a*7+k)),8,None,rb=kk*.80*(1+.10*sin(a*5+k)),b0=(0,1,0)))
    M.ekle('boyunbez',birlestir(L),'dokuma',[('Chest',.8),('Head',.2)],aci=180,yog=1.2,kes=False,**KEFK)
    # --- taç: örülmüş kuru dallar, önünde kuş kafatası
    kb_=K.kubbe(.012); c0=v3(0,GY+.030,.012); L=[]
    for k in range(4): al=np.linspace(0,TAU,49); P=np.array([np.array(kb_(q,.30+.05*cos(q)+.035*sin(q*(3+k%2)+k*1.7),.004+.007*cos(q*(4+k)+k))).ravel() for q in al]); L.append(tup(P,[.0075-.0008*k],6,None)[:3])
    for q,b,y in ((.45,.20,.9),(-.45,.24,.9),(.95,.27,.7),(-.95,.22,.8),(1.55,.24,.5),(-1.55,.26,.5),(2.3,.20,.5),(-2.3,.22,.5),(.18,.12,1.3),(-.18,.14,1.3)): p=np.array(kb_(q,.34,.004)).ravel(); L.append(daldal(rs,p,nrm((p-c0)*v3(1,.2,1))+v3(0,y,0),b,.0080,3 if b>.21 else 2))
    M.ekle('dalta',birlestir(L),'tahta','Head',aci=180,yog=1.1,kes=False,renk='#2a221c',uc='#6a5c4a')
    o=np.array(kb_(0.,.42,.020)).ravel(); R=don(-24); L=[tasi(kure((0,0,0),(.030,.029,.036),14,10),R,o),diken(o+R@v3(0,-.008,.026),R@v3(0,-.22,1),.098,.0165,yassi=.85,n=7,egr=R@v3(0,-.022,0)),*[tasi(halka3(.0095,.0036,10,.15),R@don(0,s*66,0),o+R@v3(s*.0265,.004,.012)) for s in (1,-1)]]
    M.ekle('kuskafa',birlestir(L),'kemik','Head',aci=180,yog=2.,kes=False,**KEM); M.ekle('kuskafagoz',birlestir([kure(tuple(o+R@v3(s*.0262,.004,.012)),(.0070,.0082,.0085),8,6) for s in (1,-1)]),'kor','Head',aci=180,yog=1.4,kes=False,renkler=('#4a0606','#e02a1c'),guc=.6)
    # --- ıslak saç
    K.sac(sac0=50.,sak=.9,son=1.05,n=64,hac=.004,mat=SAC,arka=-.150,yan=1.05,kal=.0080,yog=1.05,dalga=.016)
    L=[]
    for i in range(34): a0=pi+(i/33.-.5)*2.6+rs.randn()*.05; r0=.080+.03*rs.rand(); P=np.array([(sin(a0)*r0,1.54,cos(a0)*r0-.02),(sin(a0)*.14,1.38,cos(a0)*.15-.04),(sin(a0)*.18,1.15,cos(a0)*.20-.05),(sin(a0)*(.22+.05*rs.rand()),.85,cos(a0)*.25-.07),(sin(a0)*(.25+.07*rs.rand()),.55-.22*rs.rand(),cos(a0)*.31-.09)]); L.append(tup(P,[.0110,.0135,.0120,.0085,.0006],4,14,rb=[.005,.006,.005,.004,.0004]))
    g=birlestir(L); y=g[0][:,1]; k,k2=ss(y,1.52,1.35),ss(y,1.10,.72); M.ekle('uzunsac',g,'sac',[('Head',(1-k)),('Sac1',k*(1-k2)),('Sac2',k*k2)],aci=180,yog=.6,kes=False,**SAC); L=[]
    for s in (1,-1): # öne düşen ıslak tutamlar
        for i in range(7): t0=s*(.42+.13*i); p=np.array(kb_(t0,.34,-.004)).ravel(); y1,y2=1.40-.02*i,1.12-.06*rs.rand(); r1,r2=[GG.r([s*(.50+.07*i)],[yy])[0]+.016 for yy in (1.36,1.16)]; P=np.array([p,p*v3(1.10,1,1.02)+v3(s*.004,-.075,.006),(s*(.090+.006*i),GY-.17,.085-.012*i),(sin(s*(.50+.07*i))*r1,1.36,cos(.50+.07*i)*r1),(sin(s*(.50+.07*i))*r2,1.16,cos(.50+.07*i)*r2),(sin(s*(.50+.08*i))*r2*1.05,.98-.08*rs.rand(),cos(.50+.08*i)*r2*1.08)]); L.append(ince_tel(P,[.004,.0085,.0095,.0090,.0065,.0008],20,4,.45,b0=(0,0,1),kay=rs.rand()*5))
    g=birlestir(L); y=g[0][:,1]; w=ss(y,1.40,1.56); h_=ss(y,1.12,1.00); M.ekle('ontutam',g,'sac',[('Head',w),('Chest',(1-w)*(1-h_)),('Hips',(1-w)*h_)],aci=180,yog=.9,kes=False,golgesiz=1,**SAC)
    # --- omuzda yırtık al örtü, ağ ve yosun
    omuzortu(K,D,'omuzortu',([0,.5,1.,1.57,2.4,pi,3.9,4.71,5.3,5.8,TAU],[.05,.09,.16,.22,.26,.30,.27,.24,.18,.10,.05]),.030,1700,kesik=((.9,.40,.10),(1.7,.50,.14),(2.6,.40,.12),(3.6,.50,.12),(4.5,.44,.14),(5.4,.40,.10)),tirtik=1.4,**AL)
    X,fz,Lz=zarfag(K,.046,([0,.6,1.2,1.57,2.4,pi,3.9,4.71,5.3,5.8,TAU],[.04,.06,.14,.20,.24,.28,.24,.22,.16,.06,.04]),14,72,.004); X=np.asarray(X); X=np.concatenate([X,X[:,:1]],1); L=[]; nv_,nu_=X.shape[:2]
    for sg in (1,-1):
        for j in range(0,72,3):
            if Lz[j%72]<.09: continue
            P=np.array([X[i,(j+sg*i)%72] for i in range(nv_)]); L.append(tup(P,[.0024],4,None)[:3])
    g=birlestir(L); wk=K.bw(g[0],('Chest','UpperArm.L','UpperArm.R')); M.ekle('ag',g,'halat' if 0 else 'kosele',wk,aci=180,yog=.7,kes=False,renk='#6e6a58',renk2='#2a2c26'); Nk=[X[-1,j]+v3(0,.02,0) for j in range(0,72,2) if Lz[j]>.12]; g=yosunlar(rs,Nk); M.ekle('omuzyosun',g,'yosun_',K.bw(g[0],('Chest','UpperArm.L','UpperArm.R')),aci=180,yog=.8,kes=False)
    # --- balık kılçığı kolye
    t=np.linspace(-1.2,1.2,13); y=1.452-.075*np.exp(-(t/.62)**2); r=GG.r(t,y,0.)+.014; Q=np.stack([sin(t)*r,y,cos(t)*r],1); L=[tup(Q,[.0034],5,None)[:3]]+[diken(p,v3(p[0]*1.4,-1,.35),.036+.030*(i%2==0),.0066,yassi=.6,n=5,egr=(0,0,.006)) for i,p in enumerate(Q[1:-1])]; y=np.linspace(1.375,1.235,9); r=GG.r(0*y,y,0.)+.014; L.append(tup(np.stack([0*y,y,r],1),[.0044],6,None)[:3]); [L.append(diken((0,y_,r_),(s*1,-.55,.18),.040*(1-.09*i),.0034,n=4,seg=4)) for i,(y_,r_) in enumerate(zip(y[1:-1],r[1:-1])) for s in (1,-1)]
    M.ekle('kolye',birlestir(L),'kemik','Chest',aci=180,yog=1.6,kes=False,**KEM)
    # --- bel: al kuşak ve sarkan uçları, kemer, tarak
    KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1]))]); ks=K.kusak(KB,1.018,.110,kat=3.4,**AL); wh=lambda P:[('Hips',np.ones(len(P)))]; KI=Isin([ks]); Q,T,N_,B_=K.kemer(KI,1.040,.034,.0070,.004,mat='zirhli',kb=(.003,.0065),dg=(.009,.020),**KOR); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.052,'zirhli','Hips','gumus',yog=2.8,taban='kara',renk='#26282a',amb=('igne',0,0,.84),hale=1.05,kt='gumus',al=.0022)
    # --- kat kat ıslak entari
    P,Nz=yay_(0,TAU,120,.165,1.00,.88,.004); D.bez('eteka',P,Nz,.96,lambda a_,k:ew_(a_),ac=.200,sal=.0,dal=.026,kd=9.,n=2100,nv=36,kesik=tuple((x_,.16+.20*rs.rand(),.026) for x_ in np.linspace(-.47,.47,9)),tirtik=2.2,yog=.8,**KEFK,**BEZ)
    for i,(a0,a1,bo,ka) in enumerate(((.40,3.05,.92,.8),(TAU-.40,TAU-3.05,.86,.4))): P,Nz=yay_(a0,a1,60,.206,1.000,.92,.0); D.bez('etekb%d'%i,P,Nz,bo,lambda a_,k:ew_(a_),ac=.215,sal=.02,dal=.036,kd=3.6,n=1700,kesik=((-.22,.40,.040),(-.10,.28,.03),(.02,.56,.044),(.13,.34,.030),(.215,.48,.034)),tirtik=2.0,faz=ka*3,yog=1.05,mat='kefen',kan=.45,**KEF)
    for i,(a0,a1,bo,ka) in enumerate(((1.15,2.65,.46,.2),(TAU-1.15,TAU-2.65,.58,1.4))): P,Nz=yay_(a0,a1,50,.224,1.005,.92,.0); D.bez('etekc%d'%i,P,Nz,bo,lambda a_,k:ew_(a_),ac=.160,sal=.03,dal=.022,kd=2.6,n=900,kesik=((-.12,.24,.040),(-.03,.36,.044),(.09,.22,.034)),tirtik=2.3,faz=ka*3,yog=1.0,**AL,**BEZ)
    for i,(x0,w_,bo) in enumerate(((-.030,.075,.80),(.055,.060,.62))): x=np.linspace(x0-w_/2,x0+w_/2,12); P=np.stack([x,0*x+1.000,np.sqrt(np.clip(.232**2-x**2,0,1))*.97+.006*i],1); D.bez('sarkanal%d'%i,P,nrm(P*v3(1,0,1.6)),bo,lambda a_,k:ew_(a_),ac=.215,sal=.02,dal=.012,kd=1.4,gen=.30,n=420,kesik=((0.,.30,.018),),tirtik=1.7,faz=i*2.,yog=1.25,iplik='#c8b08a',camr='#1c0506',**AL)
    KE=Isin([ks]); yr=lambda t,y,e:(lambda r:v3(sin(t)*r,y,cos(t)*r))(KE.r(np.array([t]),np.array([1.02]),0.)[0]+e); o=yr(.78,.90,.055); n_=nrm(o*v3(1,0,1)); w=nrm(np.cross((0,1,0),n_)); L=[tup(np.array([o+w*x+v3(0,.022*(1-(x/.055)**2),0) for x in np.linspace(-.055,.055,9)]),[.0105],6,None,rb=.0060)[:3]]+[diken(o+w*x,v3(0,-1,0),.085+.012*sin(x*200),.0040,yassi=.7,n=3,seg=4) for x in np.linspace(-.050,.050,11)]
    M.ekle('tarak',birlestir(L),'kemik',[('Hips',.8),('Etek1',.2)],aci=60,yog=1.6,kes=False,**KEM); M.ekle('tarakip',birlestir([tup(np.array([yr(.78,1.03,.012),o+v3(0,.024,0)]),[.0032],5,3)[:3]]),'kiziliplik',[('Hips',.8),('Etek1',.2)],yog=1.,kes=False); g=yosunlar(rs,[yr(t,1.00,.020) for t in np.linspace(-2.6,2.6,16)],.14,.24,.014); M.ekle('belyosun',g,'yosun_',ew_(g[0]),aci=180,yog=.8,kes=False)
    # --- yenler, eller
    X,R,ax,k_=yirtikyen(K,D,kat=1.0,mat='kefen',kan=.5,**KEF); i_=np.linspace(0,1,40); p_=np.array([np.interp(.30,k_,ax[:,i]) for i in range(3)]); M.ekle('yenbant',tup(p_+R[:,0]*(sin(i_*TAU)*.0765)[:,None]+R[:,1]*(cos(i_*TAU)*.0765)[:,None],[.0072],7,None)[:3],'dokuma',[('UpperArm.L',.5),('Forearm.L',.5)],ikiz=True,yog=1.2,kes=False,**AL)
    K.kolbant('kolbant',(.40,.60,.80),.030,.0070,mat='dokuma',toka_=None,**KEFK); pencel(K,TEN,(.100,.072),kel=KUL,mat='boynuzsu',boyu=.12,dip='#0c0a0a',renk='#1c1616',uc='#54483e',halka=60.,hal=.3)
    bacaksiz(K); K.bitir()
