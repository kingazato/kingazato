"""Şahmeran, yeni görünüş denemesi: tahtında unutulmuş yılanlar kraliçesi. Pullu soluk yüz, dişlerden yükselen eski altın taç, kobra yelpazesi ve ardından yükselen yedi engerek başı,
yılan işlemeli koyu zümrüt zırh, yırtık etek ve pelerin, altın pençeler; halkalar takılı, kılıçlar saplı koca sarmal gövde. Renkler eskisi gibi zümrüt, altın, yakut. Özgün tasarım; simge yılan."""
from dev import *; import hashlib; from malzeme import fbm; from insan import insan
HED=[('macrodetails/asian-female-young',.45),('macrodetails/caucasian-female-young',.55),('macrodetails/universal-female-young-averagemuscle-averageweight',.55),('macrodetails/universal-female-young-maxmuscle-averageweight',.45),('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',.55),('breast/female-young-averagemuscle-averageweight-mincup-averagefirmness',.60),('head/head-oval',.45),('head/head-age-incr',.18),('nose/nose-scale-vert-incr',.25),('chin/chin-triangle',.35)]+[(f'cheek/{q}-cheek-bones-incr',.60) for q in 'lr']+[(f'cheek/{q}-cheek-volume-decr',.35) for q in 'lr']
AD='sahmeran2'; insan(AD+'_'+hashlib.md5(repr((HED,1.79)).encode()).hexdigest()[:8],HED,1.79,sik=.34) # eller açık, pençe duruşu
K=Bey(AD,HED,1.79,23); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY; D=Dev(M,{},23)
ZUMK=dict(renk='#1a332c',renk2='#060d0b'); ALT=dict(taban='eskialtin',kt='eskialtin'); YES=dict(taban='boya',renk='#173a31',kt='eskialtin'); KOY=dict(taban='boya',renk='#10241f',kt='eskialtin'); SAC=dict(dip='#040405',renk='#121114',uc='#3a3638',tel=34.); BEZ=dict(renk='#1d3b32',renk2='#070f0c',iplik='#8a7040',camr='#1c1812')
K.k_kol(.012,.62,.12)
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012); YER=.99-1.015*1.25; HP_=lambda P:'Hips'
    # --- yüz
    K.bas(3000,2.6,'#a59a7c',0.,.62,.0015,goz=('#7a4a0a','#ffcf52'),kil='#0c0a0a',alt=1.44,yz=dict(agiz=(GY-.0712,.16,.0252))); b=M.PR[-2]; b['mat']='yilanten'; gp=M.PR[-1]; gp['mat']='yilangozu'; gp['yog']=7.; gp['ikiz']=False; gv,gf,_=kure((0,0,0),(.0158,)*3,14,10); L=[(gv+K.EY*v3(s,1,1),gf,np.zeros((len(gv),2))) for s in (1,-1)]; g=birlestir(L); gp['V'],gp['F'],gp['A']=g; gp['W']=[('Head',np.ones(len(g[0])))]; gp['mp']=dict(gz=[(K.EY*v3(s,1,1)+v3(0,0,.010),don(0,s*4),.0076) for s in (1,-1)],ir=.90,guc=.38,yar=.17,ak='#a39a84',dis='#9a4a08',ic='#ffcf5a')
    # --- zırh
    K.kol(1300,.85,**ZUMK); K.gogus(.022,1.045,1.475,1900,.004,20,.028,biye_=('eskialtin',.0040),kb=(.002,.0060),dg=(.0120,.0310),am=('yilan',0,1.300,.088),hale=1.10,al=.0024,cat=(.14,1.,26.),**YES); K.kumas('yelek',1200,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.7,**ZUMK); GG=Isin([(K.GG[0],ucgen(K.GG[1]))])
    from mathutils import Vector; GT=agac(K.GG[0],ucgen(K.GG[1]))
    def yz_(x,y,ek=.024): k=GT.ray_cast(Vector((x,y,1.)),Vector((0,0,-1)),2.); return v3(x,y,(k[0][2] if k[0] is not None else .12)+ek)
    # --- saç: omuzlardan öne dökülen uzun siyah teller ve sırt
    K.sac(sac0=46.,sak=.9,son=1.12,n=80,hac=.012,mat=SAC,arka=-.150,yan=1.02,kal=.0082,yog=1.1,dalga=.014)
    for s in (1,-1):
        P=[(s*.080,GY+.02,.030),(s*.098,GY-.10,.052),(s*.118,GY-.215,.112)]+[tuple(yz_(s*.105,y_)) for y_ in (1.33,1.24,1.14,1.05)]; C=egri(np.array(P),48)[0]; g,T,sd,nd=orgu3(C,v3(0,0,1),np.interp(np.linspace(0,1,48),[0,.12,.8,1.],[.011,.0170,.0135,.004]),.060,.55,6,86,rs=rs); w=ss(g[0][:,1],1.42,1.60); M.ekle('orgu%d'%s,g,'sac',[('Head',w),('Chest',1-w)],aci=180,yog=1.,kes=False,**SAC)
        M.ekle('orguhalka%d'%s,birlestir([tasi(halka3(.0200,q,16,.12),yoneR(T[i],(0,0,1))@don(90),C[i]) for i,q in ((16,.0085),(29,.0075),(42,.0100))]),'eskialtin',[('Head',.25),('Chest',.75)],yog=1.4,**zem)
    # --- taç: bant, yılan dişi dizisi, ortada kobra
    ky=K.bant(b0=.40,yari=.12,pay=.0120,eg=.12,tur='bronz',kt='eskialtin',renk='#8a6a2e'); L=[]; c0=v3(0,GY+.030,.012)
    for a,bo,rr in ((.36,.130,.0145),(.72,.165,.0155),(1.08,.120,.0135),(1.46,.150,.0145),(1.90,.105,.0125),(2.36,.125,.0135),(2.85,.095,.0120)):
        for s in (1,-1): p=ky(s*a,.075,.003).ravel(); n_=nrm((p-c0)*v3(1,0,1)); L.append(diken(p-v3(0,.012,0),v3(n_[0]*.55,1,n_[2]*.55-.10),bo,rr,egr=v3(-n_[0]*.075,.02,-n_[2]*.075-.01),yassi=.50,b0=v3(cos(s*a),0,-sin(s*a)),n=9,seg=8))
    M.ekle('tacdis',birlestir(L),'eskialtin','Head',aci=50,yog=1.7,koyu='#241604',orta='#80602a',acik='#d8bb72',**zem)
    p=ky(0.,.02,.002).ravel(); z0=p[2]; y0=p[1]; Q=np.array([(0,y0-.030,z0+.004),(0,y0+.020,z0+.014),(0,y0+.062,z0+.006),(0,y0+.100,z0-.004),(0,y0+.132,z0+.008),(0,y0+.146,z0+.034),(0,y0+.140,z0+.060)]); M.ekle('kobra',tup(Q,[.010,.016,.040,.044,.020,.0175,.0060],12,n=22,rb=[.008,.009,.0085,.009,.0115,.0115,.005],b0=(0,0,1)),'altinpul','Head',aci=180,yog=2.4,kol=22,boyp=.0085,koyu='#241604',orta='#86642c',acik='#e0c47c',**zem)
    M.ekle('kobragoz',birlestir([kure((s*.0118,y0+.1475,z0+.041),(.0030,)*3,8,6) for s in (1,-1)]),'kor','Head',kes=False,aci=180,yog=2.,renkler=('#7a0a10','#ff6a4a'),guc=1.2); K.disk('tactas',(0,y0+.074,z0+.0175),(0,.12,1),.0125,'kor','Head','eskialtin',yog=2.4,renkler=('#5c0a12','#e0403a'),guc=.35)
    # alından ve şakaktan sarkan altın pullar
    L=[]
    for i in range(-5,6): a=i*.155; p=ky(a,-.105,.0045).ravel(); u=.011 if i else .020; L.append(tasi(torna([(.0001,-.0014),(.0058,-.0008),(.0062,.0008),(.0001,.0026)],10),don(90),p+v3(0,-u,.001),s=(1.,1.35,1.) if i else (1.35,1.9,1.2)))
    for s in (1,-1):
        for a,m_ in ((1.02,7),(1.22,10),(1.42,8)):
            p=ky(s*a,-.10,.006).ravel(); n_=nrm((p-c0)*v3(1,0,1)); Z_=np.array([p+v3(0,-.0125*j,0)+n_*(.0015+.0006*j) for j in range(m_+1)]); L.append(tup(Z_,[.0016],5,None)); L+=[kure(q,(.0042,.0036,.0042),6,4) for q in Z_[2::2]]; L.append(tasi(torna([(.0001,-.0014),(.0085,-.0008),(.0090,.0008),(.0001,.0030)],10),yoneR(n_,(0,1,0)),Z_[-1]+v3(0,-.010,0)))
    M.ekle('sarkit',birlestir(L),'eskialtin','Head',kes=False,aci=60,yog=1.6,koyu='#2a1a06',orta='#8f6c30',acik='#e8cd86')
    K.bogazlik(1.455,1.572,(.128,.116),(.080,.086),.004,.026,on=.030,biye_=('eskialtin',.0036),kb=None,pr=(.014,.038),cat=None,**ALT)
    f=lambda d,r0,y0_:(lambda t:np.stack([sin(t)*r0[0],y0_-d*np.exp(-(t/.95)**2),cos(t)*r0[1]+.02],1)); t=np.linspace(-1.5,1.5,31); r=GG.r(t,1.455-.060*np.exp(-(t/.7)**2),0.)+.012; Q=np.stack([sin(t)*r,1.455-.060*np.exp(-(t/.7)**2),cos(t)*r],1); L=[tup(Q,[.0045],6,None)]; TS=[]
    for i in range(1,30): p=Q[i]; n_=nrm(p*v3(1,0,1)); b_=.040+.030*np.exp(-((i-15)/6.)**2)+.010*(i%2); L.append(diken(p,v3(n_[0]*.12,-1,n_[2]*.12),b_,.0075,egr=n_*(-.004),yassi=.42,b0=nrm(np.cross(n_,(0,1,0))),n=5)); (TS.append((p-v3(0,b_*.30,0)+n_*.0035,n_)) if i%4==3 else None)
    M.ekle('gerdan',birlestir(L),'eskialtin','Chest',aci=60,yog=1.7,koyu='#241604',orta='#86642c',acik='#e0c47c',**zem); M.ekle('gerdantas',birlestir([kure(p,(.0052,.0085,.0040),8,6,bak=n_) for p,n_ in TS]),'kor','Chest',kes=False,aci=180,yog=1.6,renkler=('#4a0810','#d83a34'),guc=.25)
    K.omuz(4,'zirhli',yan=1,ikiz=True,biye_=('eskialtin',.0036),yog=1.35,kal=.0050,nu=22,nv=8,mats=[dict(kb=(0,.008),dg=(.011,.027),cat=(.14,1.,28.),**YES),dict(kb=(0,.006),pr=(.012,.030),cat=(.12,1.,28.),**ALT)],g_=1.16,t0=-.10,ad_=.150,bo=.29,ac=1.30,yu=.048,kub=.90,uc=.085)
    fo=[K.omuzyap(i,1.16,-.10,.150,.29,.071,1.30,.085,.048,.90 if i==0 else 0.) for i in (0,1)]; K.omuzdiken(fo[0],[(.50,.55,.135,.0190,1.1),(.27,.62,.095,.0160,.7),(.73,.62,.095,.0160,.7)],'boynuzsu',dip='#12100b',renk='#4a3f2c',uc='#cdbb8c',boyu=.12)
    K.kolluk('zirhli',.16,.93,.010,1.02,yog=1.5,biye_=(.0036,'eskialtin'),kb=(.003,.006),dg=(.012,.028),cat=(.14,1.,30.),**YES)
    # pazıda dolanan altın yılan
    t=np.linspace(0,1,70); R=yoneR(K.da,(0,0,1)); a=t*TAU*2.4+.6; rr=.066-.004*t; Q=K.SH+K.da*((.60+.32*t)*K.Lh)[:,None]+R[:,1]*(sin(a)*rr)[:,None]+R[:,0]*(cos(a)*rr)[:,None]; M.ekle('kolyilan',tup(Q,np.interp(t,[0,.04,.10,.16,.8,1.],[.004,.011,.0095,.0070,.0062,.0010]),8,None,rb=np.interp(t,[0,.05,.2,1.],[.003,.006,.0055,.001])),'altinpul','UpperArm.L',ikiz=True,aci=180,yog=1.5,kol=8,boyp=.008,koyu='#241604',orta='#86642c',acik='#e0c47c',**zem)
    # --- eller: pullu ten, altın pençeler
    m=(K.wo('Hand.L','Forearm.L')>.5)&((V-K.WR)@K.db>-.055)&(V[:,0]>.3); v,f_,_=kes(V,F,m); hv,hf=bol(v,f_); hn=vnor(hv,hf); a,b=seyrek(v,f_,1700); M.ekle('el',(a,b,np.zeros((len(a),2))),'yilanten',K.bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(hv,hn),yog=1.6,yz=dict(goz=(9.,GY,9.),burun=(9.,9.),agiz=(9.,9.,.02),kas=(9.,.05),cene=9.),renk='#8f8a6c',sakal=0.,kasg=0.)
    L=[]
    for p,nr,d in K.tirnaklar().reshape(-1,3,3): d=nrm(d); nr=nrm(nr); o=p-d*.004-nr*.006; g=boynuz([o-d*.016,o+d*.012,o+d*.040-nr*.005,o+d*.066-nr*.020],[.0098,.0092,.0056,.0005],8,9); L.append(g[:3]); L.append(tasi(halka3(.0088,.0030,12,.25),yoneR(d,nr)@don(90),o-d*.014))
    M.ekle('pence',birlestir(L),'eskialtin','Hand.L',ikiz=True,kes=False,aci=60,yog=1.7,koyu='#241604',orta='#86642c',acik='#e8cd86')
    # --- bel: kuşak, kemer, pul etek levhaları
    KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1]))]); ks=K.kusak(KB,1.015,.080,kat=2.4,renk='#4a1016',renk2='#160405'); BB=v3(0,0,0)
    g=torna([(.150,1.02),(.185,.97),(.205,.90),(.212,.80),(.206,.70),(.196,.60)],40,.92,(0,0,.004)); KI=Isin([ks,g[:2]]); wh=lambda P:[('Hips',np.ones(len(P)))]
    M.ekle('etekic',g,'dokuma','Hips',aci=180,yog=.6,**ZUMK)
    K.yaprak('tas',KI,.30,1.52,1.030,(.135,.130,.130,.130),biye_=('eskialtin',.0030),mats=[dict(kb=(0,.005),dg=(.008,.022),cat=(.12,1.,28.),**YES),dict(kb=(0,.005),pr=(.012,.030),**KOY)],uc=.026,W=wh,pay=.010); K.yaprak('tasarka',KI,1.62,2.86,1.030,(.130,.130,.130),biye_=('eskialtin',.0030),mats=[dict(kb=(0,.005),pr=(.012,.030),**KOY)],uc=.022,W=wh,pay=.008)
    Q,T,N_,B_=K.kemer(Isin([ks]),1.058,.066,.0085,.004,mat='zirhli',kb=(.004,.0085),dg=(.013,.033),**ALT); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.072,'zirhli','Hips','eskialtin',yog=2.8,taban='kara',renk='#1b2420',amb=('yilan',0,-.02,.82),hale=1.05,kt='eskialtin',al=.0022,cat=(.10,1.,40.))
    M.kemik('Etek','Hips',(0,.96,-.05),(0,.30,-.12)); M.kemik('Onetek','Hips',(0,.98,.20),(0,.30,.34)); M.kemik('Ortu1','Chest',(0,1.30,-.26),(0,.80,-.42)); M.kemik('Ortu2','Ortu1',(0,.80,-.42),(0,.20,-.62))
    x=np.linspace(-.115,.115,24); P=np.stack([x,0*x+1.012,np.sqrt(np.clip(.226**2-x**2,0,1))],1); D.bez('onetek',P,nrm(P*v3(1,0,1.6)),.74,lambda a_,k:[('Hips',1-ss(k,.12,.6)),('Onetek',ss(k,.12,.6))],ac=.16,sal=.02,dal=.012,kd=1.4,gen=.16,n=900,kesik=((-.06,.30,.03),(.05,.40,.03)),tirtik=1.3,yog=1.3,amb='yilan',ay=.34,am=.088,**BEZ)
    for i,(a0,a1,bo,ka) in enumerate(((1.18,2.85,.86,.8),(TAU-1.18,TAU-2.85,.94,.4))): P,Nz=yay_(a0,a1,50,.232,.985,.94,.0); D.bez('etek%d'%i,P,Nz,bo,lambda a_,k:[('Hips',1-ss(k,.02,.30)),('Etek',ss(k,.02,.30))],ac=.30,sal=.02,dal=.034,kd=3.2,gen=.10,n=1100,kesik=((-.24,.42,.040),(-.08,.30,.03),(.06,.52,.044),(.20,.36,.034)),tirtik=1.8,faz=ka*3,yog=.9,**BEZ)
    # --- kobra yelpazesi
    FC=v3(0,1.330,-.265); ADM=30.; LB=np.radians(np.arange(-3,4)*ADM); LR=np.array([.50,.58,.64,.70,.64,.58,.50])*1.02; nu,nv=112,13; aa=np.radians(np.linspace(-3.62*ADM,3.62*ADM,nu+1))
    def yel(a_,q,yuz): # q: 0 merkez..1 kenar; yuz ±1 ön/arka; iki kat arası kenarda kapanır
        j_=(a_-LB[0])/np.radians(ADM); fz=np.abs(((j_+.5)%1)-.5)*2; R_=np.interp(a_,LB,LR,left=.47,right=.47)*(1-.19*fz**1.5)*np.interp(np.abs(a_),[1.62,1.90],[1,.55]); x_,y_=sin(a_)*R_*q*.93,cos(a_)*R_*q; z_=-.050*sin(pi*np.minimum(q,1)*.9)+.165*q**2.6+.034*(1-fz**1.4)*np.minimum(1,q*2)*(1-.25*q); kal=(.034*(1-q**2)+.0055)*(1-.45*fz); return FC+np.stack([x_,y_,z_+kal*yuz*.5],-1),fz,j_,R_
    q=np.linspace(0,1,nv)**.8
    for yuz in (1,-1):
        Q_,A_=np.meshgrid(q,aa,indexing='ij'); X,fz,j_,R_=yel(A_,Q_,yuz); u_=((j_+.5)%1-.5)*2; bb=np.broadcast_to(np.interp(A_,LB,LR)*Q_,A_.shape); W_=[('Chest',1.)]
        M.ekle('yelpaze'+('o' if yuz>0 else 'a'),izgara(X,np.stack([u_ if yuz>0 else .5+u_*.22,-bb*(1. if yuz>0 else 1.25)],-1),ters=yuz<0),'yilanpul',W_,aci=180,kes=False,yog=.95,**(dict(karin=1,pl=.046,yay=.42,kar='#8a7a55',kark='#2c2015',yara=.6) if yuz>0 else dict(kol=26,kg=-1.,desen=.9,per=.40)))
    X,_,_,_=yel(aa,np.ones(nu+1),0); M.ekle('yelkenar',tup(X,.0085,6,None,T=nrm(np.gradient(X,axis=0))),'eskialtin','Chest',kes=False,aci=180,yog=.9,koyu='#241604',orta='#80602a',acik='#d8bb72'); L=[]
    for i in range(4,nu-3,4): d=nrm(X[i]-FC); fz=np.abs((((aa[i]-LB[0])/np.radians(ADM)+.5)%1)-.5)*2; (L.append(diken(X[i],d+v3(0,.05,.10),.050+.045*fz,.0095,yassi=.45,b0=nrm(np.cross(d,(0,0,1))),n=5,egr=d*0+v3(0,0,.015))) if fz>.30 else None)
    M.ekle('yeldiken',birlestir(L),'eskialtin','Chest',kes=False,aci=60,yog=1.,koyu='#241604',orta='#80602a',acik='#d8bb72')
    # --- engerek başı: üçgen, boynuz kaşlı, ağzı açık
    def bas_(ad,o,z,y,s,kem,agiz=30.,n=1350,yog=1.1,boynuz_=True):
        z=nrm(np.asarray(z,float)); y=nrm(np.asarray(y,float)-z*(np.asarray(y,float)@z)); R=np.stack([np.cross(y,z),y,z],1); o=np.asarray(o,float); H_=Heykel(.02); T_=lambda p:o+R@(np.asarray(p,float)*s); Ra=don(agiz); pv=v3(0,-.02,.10); Al=lambda p:pv+Ra@(np.asarray(p,float)-pv)
        E=lambda c,r,k=.06,op=1,Rk=np.eye(3):H_._ek(0,T_(c),R@Rk,np.asarray(r,float)*s,kem,k*s,op,0,0); C=lambda p,q_,r1,r2,sx=1.,sy=1.,k=.05,op=1:H_._ek(1,T_(p),yoneR(R@(np.subtract(q_,p)),R[:,1]),(np.linalg.norm(np.subtract(q_,p))*s,r1*s,r2*s,sx,sy),kem,k*s,op,0,0)
        C((0,-.01,-.24),(0,.02,.05),.165,.190,1.05,.85); E((0,.055,.20),(.235,.125,.250)); C((0,.050,.30),(0,.018,.80),.185,.090,1.12,.72); E((0,.012,.86),(.105,.070,.085))
        for x_ in (1,-1): E((x_*.185,.015,.10),(.120,.115,.200)); C((x_*.075,.120,.62),(x_*.180,.150,.26),.030,.045,k=.035); E((x_*.175,.062,.450),(.052,.050,.062),.02,-1); C((x_*.055,.055,.80),(x_*.045,.070,.86),.018,.010,k=.02,op=-1)
        E((0,-.075,.52),(.190,.062,.42),.02,-1) # damak
        for x_ in (1,-1): C(Al((x_*.150,-.090,.06)),Al((x_*.085,-.085,.62)),.062,.046,k=.05)
        E(Al((0,-.085,.68)),(.100,.044,.120),.05,1,Ra); E(Al((0,-.110,.34)),(.150,.036,.34),.05,1,Ra); E(Al((0,-.045,.42)),(.100,.040,.30),.02,-1,Ra)
        M.heykel(ad,H_,n,'yilanbas',hh=max(.0042,.030*s),yog=yog,cz=(o,R,s),agiz=agiz); L=[]; dz=lambda p,d,b_,r_:L.append(diken(T_(p),R@np.asarray(d,float),b_*s,r_*s,egr=(R@v3(0,-.02,-.10))*s*(b_/.2),yassi=.9,n=(3 if s<.3 else 5),seg=5))
        for x_ in (1,-1):
            dz((x_*.082,-.035,.740),(x_*.05,-1,.18),.260,.026)
            for i in range(3 if s<.3 else 4): dz((x_*(.108+.016*i),-.045,.60-.10*i),(x_*.1,-1,.1),.060,.013)
            for i in range(3 if s<.3 else 4): p=Al((x_*(.070+.017*i),-.060,.70-.12*i)); L.append(diken(T_(p),R@(Ra@v3(x_*.08,1,.05)),(.10 if i==0 else .055)*s,.014*s,yassi=.9,n=(2 if s<.3 else 4),seg=4))
        M.ekle(ad+'dis',birlestir(L),'boynuzsu',kem,kes=False,aci=70,yog=yog*1.1,dip='#6e5636',renk='#c9b588',uc='#efe4c4',boyu=.05); dl=[Al((0,-.050,.30)),Al((0,-.030,.62)),Al((0,-.020,.92)),Al((0,-.075,1.08))]; L=[tup(np.array([T_(q_) for q_ in dl]),np.array([.034,.030,.020,.016])*s,6,n=9,rb=np.array([.012,.012,.010,.008])*s,b0=R[:,1])]
        for x_ in (1,-1): L.append(tup(np.array([T_(q_) for q_ in (Al((0,-.072,1.06)),Al((x_*.040,-.100,1.15)),Al((x_*.075,-.085,1.24)))]),np.array([.013,.010,.002])*s,5,n=5,b0=R[:,1]))
        M.ekle(ad+'dil',birlestir(L),'deriet' if 0 else 'boynuzsu',kem,kes=False,aci=180,yog=yog*.9,dip='#2a0408',renk='#6a0f16',uc='#14060a',boyu=.10); gz=[(T_((x_*.186,.066,.452)),R@don(-8,x_*62)) for x_ in (1,-1)]; M.ekle(ad+'goz',birlestir([kure(p,(.050*s,)*3,12,8) for p,_ in gz]),'yilangozu',kem,kes=False,aci=180,yog=yog*1.7,gz=[(p,Rg,.050*s) for p,Rg in gz],guc=1.4,ic='#ffd35a',dis='#b04806')
        if boynuz_: L=[boynuz([T_(q_) for q_ in ((x_*.125,.130,.42),(x_*.165,.215,.36),(x_*.215,.300,.22),(x_*.235,.330,.06))],np.array([.040,.034,.020,.002])*s,7,8) for x_ in (1,-1)]; M.ekle(ad+'boynuz',birlestir([g_[:3] for g_ in L]),'boynuzsu',kem,kes=False,aci=180,yog=yog,dip='#1c1a12',renk='#5a4c30',uc='#cbb98a',boyu=.10)
    for i,a in enumerate(LB):
        d=v3(sin(a)*.95,cos(a),0); R0=LR[i]; b_=lambda q_,z_:FC+d*R0*q_+v3(0,0,z_); al=[1.08,1.02,1.09,1.17,1.09,1.02,1.08][i]; P=[b_(.20,-.085),b_(.55,-.095),b_(.86,.020),b_(1.03*al,.105),b_(1.14*al,.170),b_(1.17*al,.255),b_(1.11*al,.330)]; n=28; Q,T,Ln=egri(P,n); rr=np.interp(np.linspace(0,1,n),[0,.12,.42,.78,1],[.008,.030,.0430,.0360,.0370])
        g=tup(Q,rr,12,kapak=False,T=T,b0=(0,0,1)); g[2][:,1]/=TAU*.038; kt=np.linspace(0,1,n); w2=np.clip((kt-.62)/.25,0,1); w1=np.clip((kt-.42)/.2,0,1)*(1-w2); rep=lambda w:np.repeat(w,13); ka=f'Yilan{i+1}a'; kb_=f'Yilan{i+1}b'; M.kemik(ka,'Chest',Q[int(.44*n)],Q[int(.69*n)]); M.kemik(kb_,ka,Q[int(.69*n)],Q[-1])
        M.ekle('yilan%d'%i,g,'yilanpul',[('Chest',rep(1-w1-w2)),(ka,rep(w1)),(kb_,rep(w2))],aci=180,kes=False,yog=.95,kol=16,kg=.20,pl=.16,per=1.1,yara=0.); B,_S=cerceve(T,[0,0,1.]); z=nrm(T[-1]*.45+v3(-d[0]*.18,-.22,.85)); bas_('ybas%d'%i,Q[-1]+z*.010,z,-B[-1],.158 if i!=3 else .185,kb_,agiz=(26,34,22,38,24,32,28)[i])
    # --- pelerin: yelpazenin altından dökülen yırtık bez
    P,Nz=yay_(pi-.95,pi+.95,46,.275,1.34,.80,-.06); sw=lambda a_,k:(lambda w1,w2:[('Chest',1-w1),('Ortu1',w1*(1-w2)),('Ortu2',w1*w2)])(ss(a_[:,1],1.25,.90),ss(a_[:,1],.90,.40)); D.bez('pelerin',P,Nz,1.40,sw,ac=.36,sal=.05,dal=.045,kd=3.4,gen=.20,n=2000,kesik=((-.24,.55,.045),(-.08,.80,.040),(.08,.50,.040),(.22,.70,.046)),tirtik=1.8,yog=1.,amb='yilan',ay=.52,am=.17,**BEZ)
    # --- sarmal gövde
    kt_=1.25; r0=lambda t_:np.interp(t_,[0,.04,.10,.18,.30,.45,.65,.82,.93,1],[.128,.146,.158,.178,.186,.178,.150,.112,.082,.066])*1.04; yer_=-.985; from scipy.ndimage import gaussian_filter1d as gf1
    pts=[[0,.03,.004],[0,-.12,.014],[0,-.30,.030],[0,-.47,.020],[.005,-.62,-.045],[.03,-.735,-.185]]; n=30; TUR=1.74
    for i in range(1,n+1): ta=i/n*TUR; a=pi+.05-ta*2*pi; t_=.29+.53*i/n; rr=r0(t_); Rr=np.interp(ta,[0,.12,.25,.5,.75,1.0,1.12,1.25,1.5,1.74],[.27,.345,.395,.455,.525,.655,.715,.765,.820,.905]); yk_=.05*np.interp(ta,[0,.98,1.1,1.3,1.45,2],[0,0,1,1,0,0]); pts.append([Rr*sin(a),yer_+rr*.95+.010+yk_,Rr*cos(a)*.97])
    P_=np.array(pts); P_[6:]=gf1(P_[6:],.8,axis=0,mode='nearest'); pts=P_.tolist(); e=np.array(pts[-1]); d=nrm(e-np.array(pts[-2])); yn=nrm(v3(e[0],0,e[2])); pts+=[(e+d*.16+yn*.05+[0,.07,0]).tolist(),(e+d*.25+yn*.10+[0,.24,0]).tolist(),(e+d*.22+yn*.10+[0,.42,0]).tolist(),(e+d*.13+yn*.02+[0,.55,0]).tolist(),(e+d*.10-yn*.10+[0,.575,.05]).tolist()]
    pts=np.array(pts)*kt_+v3(0,.99-.03*kt_,0); RN,SG=190,34; Q,T,Ln=egri(pts,RN); t=np.linspace(0,1,RN); r=r0(t)*kt_; hv=np.array([[0,-1.,0,np.clip((x-.16)/.06,0,.5)*(x<.86)] for x in t]); g=tup(Q,r*np.interp(t,[0,.08,.16],[1.05,1.02,1.0]),SG,kapak=False,rb=r*np.interp(t,[0,.12,.2],[.96,.96,.94]),T=T,b0=(0,0,1),yer=hv); g[2][:,1]=np.repeat(np.r_[0,np.cumsum(np.diff(Ln)/(TAU*(r[:-1]+r[1:])/2))],SG+1); gv=g[0]; yg=float(yer_*kt_+.99-.03*kt_); al=gv[:,1]-yg; gv[:,1]=np.where(al<.014,yg+.014+np.minimum(0,(al-.014)*.15),gv[:,1]); print('zemin',yg)
    KN_=13; kt=np.linspace(0,1,KN_+1); kp=np.stack([np.interp(kt,t,Q[:,j]) for j in range(3)],1); x=np.repeat(t,SG+1)*KN_-.5; i0=np.clip(np.floor(x).astype(int),0,KN_-1); i1=np.clip(i0+1,0,KN_-1); w=np.clip(x-np.floor(x),0,1); w[x<0]=0; w=w*w*(3-2*w); top=np.clip(1-np.repeat(t,SG+1)/.05,0,1); WW=np.zeros((len(gv),KN_)); WW[np.arange(len(gv)),i0]+=(1-w)*(1-top); WW[np.arange(len(gv)),i1]+=w*(1-top)
    for j in range(KN_): M.kemik(f'Kuyruk{j+1}','Hips' if j==0 else f'Kuyruk{j}',kp[j],kp[j+1])
    M.ekle('govdeyilan',g,'yilanpul',[('Hips',top)]+[(f'Kuyruk{j+1}',WW[:,j]) for j in range(KN_)],aci=180,kes=False,yog=.62,kol=34,pl=.105,per=.62,zemin=yg); B,_S=cerceve(T,[0,0,1.],hv); kw_=lambda u:f'Kuyruk{min(KN_,int(u*KN_)+1)}'
    z=nrm(T[-1]*.4+v3(-.05,-.10,1.)); bas_('kbas',Q[-1]-z*.02,z,(0,1,0),.36,'Kuyruk13',agiz=34,n=3000,yog=.9)
    # sırtta altın halkalar, diken sırası; saplı kılıçlar
    for i,(u,h) in enumerate(((.205,.040),(.47,.030),(.62,.050),(.76,.030),(.90,.036))):
        k=int(u*(RN-1)); f=lambda a_,v_:(Q[k]+T[k]*((v_-.5)*2*h)[...,None]+B[k]*(cos(a_*TAU)*(r[k]*.95+.010+.004*sin(v_*pi)))[...,None]+_S[k]*(sin(a_*TAU)*(r[k]+.010+.004*sin(v_*pi)))[...,None]); G_=lambda a_,v_:(lambda q_:(q_[...,0],q_[...,1],q_[...,2]))(f(a_,v_)); g=levha(G_,30,2); g[0][:,1]=np.maximum(g[0][:,1],yg+.004); M.ekle('halka%d'%i,kalin((g[0],g[1],np.stack([(1-np.abs(np.broadcast_to(np.linspace(-1,1,3)[:,None],(3,31)).ravel()))*h,np.broadcast_to(np.linspace(0,TAU*r[k],31),(3,31)).ravel()],1)),.008),'zirhli',kw_(u),aci=60,kes=False,yog=1.,kb=(.002,.008),**{**ALT,**(dict(dg=(.014,min(.034,h*.9))) if h>.034 else {})})
    L=[];WL=[]
    for u in np.r_[np.linspace(.13,.95,46)]: k=int(u*(RN-1)); d=-B[k]*.95+T[k]*.65; L.append(diken(Q[k]-B[k]*r[k]*.90,d,.050+.055*sin(pi*u)**.5*(1 if len(L)%2 else .7),.017,yassi=.45,b0=_S[k],n=3,seg=4)); WL.append(np.full(len(L[-1][0]),min(KN_,int(u*KN_)+1)))
    g=birlestir(L); wl=np.concatenate(WL); M.ekle('sirtdiken',g,'boynuzsu',[(f'Kuyruk{j+1}',(wl==j+1)*1.) for j in range(KN_)],kes=False,aci=60,yog=.7,dip='#0a1712',renk='#3a4a34',uc='#b9a676',boyu=.09)
    for i,(u,yon,bo,gir) in enumerate(((.40,(.35,1,.50),.92,.34),(.585,(-.55,1,.10),.80,.30),(.72,(.25,1,-.45),.86,.30))):
        k=int(u*(RN-1)); d=nrm(v3(*yon)); p=Q[k]+v3(0,r[k]*.92,0); R=yoneR(d,(0,0,1)); u0=p-d*.10; u1=p+d*(bo-gir); x=np.array([0,.3,.7,1.]); M.ekle('kilic%d'%i,tup(np.array([u0+(u1-u0)*q_ for q_ in x]),[.021,.023,.026,.028],4,None,rb=[.0045,.005,.0055,.006],b0=R[:,0]),'celik',kw_(u),kes=False,aci=40,yog=1.,koyu='#1a1a1c',orta='#50504e',acik='#a9a79c'); M.ekle('kabza%d'%i,birlestir([tup(np.array([u1-R[:,1]*.095-d*.012,u1-R[:,1]*.05,u1+R[:,1]*.05,u1+R[:,1]*.095-d*.012]),[.009,.0125,.0125,.009],7,None),kure(u1+d*.185,(.021,)*3,10,7)]),'bronz',kw_(u),kes=False,aci=60,yog=1.); M.ekle('sap%d'%i,tup(np.array([u1,u1+d*.09,u1+d*.17]),[.0125,.0145,.0120],8,None),'kosele',kw_(u),kes=False,aci=180,yog=1.,renk='#3a2418',renk2='#120906')
    BC={k for k,*_ in M.K if k.split('.')[0] in ('Thigh','Shin','Foot')}; M.K[:]=[k for k in M.K if k[0] not in BC]
    for q in M.PR:
        if any(k in BC for k,_ in q['W']): q['W']=[('Hips' if k in BC else k,w) for k,w in q['W']]
    K.bitir()
