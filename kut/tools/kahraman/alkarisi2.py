"""Al Karısı, yeni görünüş denemesi: loğusaların korktuğu kızıl gelin. Altın levhalı uzun başlık (saukele), kızıl duvak, sürmesi yanağına akmış ölü beyazı yüz, sırtında kızıl ip gerili iri iğnelerden yarım hale,
kemik kaburgalı korse, kat kat yırtık al entari, bakır uzun tırnaklar, belinde makas, anahtar ve kirman, zincirin ucunda can ışığı tutan demir kafes. Renkler eskisi gibi al, bakır, sarı altın. Özgün tasarım; simge iğne ve ay."""
from dev import *; import hashlib; from malzeme import fbm; from insan import insan
HED=[('macrodetails/asian-female-old',.45),('macrodetails/caucasian-female-old',.55),('macrodetails/universal-female-young-averagemuscle-averageweight',.45),('macrodetails/universal-female-old-averagemuscle-minweight',.40),('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',.55),('breast/female-young-averagemuscle-averageweight-mincup-averagefirmness',.75),('head/head-oval',.35),('nose/nose-hump-incr',.30),('nose/nose-scale-vert-incr',.25),('chin/chin-triangle',.45),('expression/units/caucasian/eyebrows-left-down',.45),('expression/units/caucasian/eyebrows-right-down',.45),('expression/units/caucasian/mouth-depression',.35),('armslegs/upperlegs-height-incr',.35),('armslegs/lowerlegs-height-incr',.35)]+[(f'cheek/{q}-cheek-bones-incr',.8) for q in 'lr']+[(f'cheek/{q}-cheek-volume-decr',.55) for q in 'lr']
AD='alkarisi2'; insan(AD+'_'+hashlib.md5(repr((HED,1.80)).encode()).hexdigest()[:8],HED,1.80,sik=.26)
K=Bey(AD,HED,1.80,61); M=K.M; V,F,N=K.V,K.F,K.N; rs=K.rs; GY=K.GY; D=Dev(M,{},61)
AL=dict(renk='#8e1117',renk2='#2a0408'); ALK=dict(renk='#4c0a10',renk2='#130204'); KOR=dict(taban='deri',renk='#2a1014',kt='eskialtin'); ALT=dict(taban='eskialtin',kt='eskialtin'); SAC=dict(dip='#040203',renk='#150b0d',uc='#4a1a1a',tel=34.); BEZ=dict(iplik='#a07a3c',camr='#120808'); ESK=dict(koyu='#241206',orta='#8a5a2a',acik='#e2b878')
K.k_kol(.012,.70,.13)
def ew(P): y=P[:,1]; e1=ss(y,1.00,.74); e2=ss(y,.58,.30); return [('Hips',1-e1),('Etek1',e1*(1-e2)),('Etek2',e1*e2)]
if __name__=='__main__':
    H=K.hesap(); K.ickabuk('yelek',.012,y1=1.480)
    M.kemik('Etek1','Hips',(0,.94,0),(0,.50,0)); M.kemik('Etek2','Etek1',(0,.50,0),(0,.04,0)); M.kemik('Sac1','Head',(0,1.62,-.10),(0,1.10,-.20)); M.kemik('Sac2','Sac1',(0,1.10,-.20),(0,.35,-.26)); M.kemik('Kafes','Hips',(.27,.98,.05),(.33,.55,.10)); M.kemik('Yen.L','Forearm.L',(K.EL+K.WR)/2,(K.EL+K.WR)/2+v3(.03,-.34,-.05),1)
    # --- yüz
    K.bas(3000,2.6,'#b3b1a4',0.,.35,-.004,goz=('#5a0808','#ff5a3a'),kil='#0c0607',alt=1.44); M.PR[-2]['mat']='alyuz'; M.PR[-2]['mp'].update(yas=.75); M.PR[-2]['kes']=False; K.gozkor(('#ff3a18','#ffc890'),1.0)
    # --- gövde: al üstlük, kemik kaburgalı korse
    K.kol(1500,.95,**AL); K.kumas('yelek',1200,('Hips','Chest','UpperArm.L','UpperArm.R'),mat='dokuma',yog=.85,**AL)
    K.gogus(.020,1.045,1.478,1800,.004,20,.028,biye_=('eskialtin',.0038),kb=(.002,.0058),dg=(.0115,.0300),cat=None,**KOR); GG=Isin([(K.GG[0],ucgen(K.GG[1]))]); L=[]
    for i,(y0,y1_,a1) in enumerate(((1.372,1.300,1.40),(1.318,1.232,1.46),(1.262,1.172,1.48),(1.205,1.118,1.44),(1.150,1.075,1.34))):
        t=np.linspace(.115,a1,20); u=(t-.115)/(a1-.115); y=y0+.016*sin(u*pi)-(y0-y1_)*u**1.5; r=GG.r(t,y,0.)+.0075; P=np.stack([sin(t)*r,y,cos(t)*r],1); g=tup(P,.0092*np.interp(u,[0,.08,.6,1.],[1.15,.95,.85,.12]),7,None,rb=.0062*np.interp(u,[0,.1,1.],[1.2,1.,.2]),b0=(0,1,0)); L+=[g,ayna(g)]
    y=np.linspace(1.395,1.055,16); r=GG.r(0*y,y,0.)+.0080; L.append(tup(np.stack([0*y,y,r],1),.0115+.0028*np.cos(np.arange(16)*pi),8,None,rb=.0085,b0=(1,0,0)))
    g=birlestir(L); w=ss(g[0][:,1],1.09,1.17); M.ekle('kaburga',g,'kemik',[('Chest',w),('Hips',1-w)],aci=180,yog=1.4,renk='#a98f66',dip='#3a281a',uc='#ddcaa0',**zem)
    K.bogazlik(1.448,1.585,(.140,.140),(.082,.090),.010,.035,on=.072,biye_=('eskialtin',.0036),kb=None,pr=(.014,.038),cat=None,**KOR)
    # --- boyunda sikke dizisi, yakada iri çuvaldız
    t=np.linspace(-1.45,1.45,31); y=1.462-.080*np.exp(-(t/.75)**2); r=GG.r(t,y,0.)+.013; Q=np.stack([sin(t)*r,y,cos(t)*r],1); L=[tup(Q,[.0040],6,None)]; TS=[]
    for i in range(1,30):
        p=Q[i]; n_=nrm(p*v3(1,0,1))
        if i%3==0: TS.append((p-v3(0,.024,0)+n_*.004,n_))
        else: L.append(tasi(torna([(.0001,-.0016),(.0118,-.0010),(.0126,.0008),(.0098,.0022),(.0001,.0020)],10),yoneR(n_,(0,1,0))@don(90),p-v3(0,.0135,0)+n_*.0035))
    M.ekle('sikke',birlestir(L),'eskialtin','Chest',aci=50,yog=1.7,**ESK,**zem); M.ekle('sikketas',birlestir([kure(p,(.0072,.0150,.0060),8,6,bak=n_) for p,n_ in TS]),'kor','Chest',kes=False,aci=180,yog=1.6,renkler=('#3a0408','#c4201c'),guc=.30)
    z0=GG.r(np.array([0.]),np.array([1.41]),0.)[0]; a_,b_=v3(-.175,1.470,z0-.045),v3(.165,1.352,z0+.045); d=nrm(b_-a_); l=np.linalg.norm(b_-a_); M.ekle('cuvaldiz',birlestir([tup(np.array([a_,a_+d*.05,a_+d*l*.6,b_]),[.0006,.0055,.0070,.0078],8,14),tasi(halka3(.0165,.0052,16,.6),yoneR(d,(0,0,1)),b_+d*.018)]),'celik','Chest',aci=60,yog=1.8,kes=False); q=b_+d*.028
    M.ekle('cuvalip',birlestir([tup(np.array([q,q+v3(.010,-.05,.012),q+v3(-.004,-.13,.010),q+v3(.006*s_,-.19-.03*s_,.012)]),[.0036,.0032,.0028,.0010],6,14) for s_ in (1,-1)]),'kiziliplik','Chest',aci=180,yog=1.2,kes=False)
    # --- omuz: üç yaprak, bakır pençeler
    K.omuz(3,'zirhli',yan=1,ikiz=True,biye_=('eskialtin',.0034),yog=1.35,kal=.0048,nu=22,nv=8,mats=[dict(kb=(0,.008),dg=(.011,.027),cat=None,**KOR),dict(kb=(0,.006),pr=(.012,.030),cat=None,**ALT)],g_=1.10,t0=-.12,ad_=.140,bo=.27,ac=1.26,yu=.050,kub=.90,uc=.085)
    fo=K.omuzyap(0,1.10,-.12,.140,.27,.071,1.26,.085,.050,.90); K.omuzdiken(fo,[(.50,.45,.165,.0165,1.5),(.28,.55,.115,.0140,1.1),(.72,.55,.115,.0140,1.1)],'eskialtin')
    # --- başlık (saukele): uzun al külah, altın levhalar, tepede hilal
    ky=K.bant(b0=.36,yari=.12,pay=.0125,eg=.14,tur='bronz',kt='eskialtin',renk='#7a5426'); c0=v3(0,GY+.030,.012); T0=v3(0,GY+.520,-.075); nu=48; a=np.linspace(0,TAU,nu+1); B0=np.array([ky(q,.10,-.002).ravel() for q in a])
    def kul(u,v,ek=0.): 
        u,v=np.broadcast_arrays(u,v); al=u*TAU; b=np.stack([np.interp(al,a,B0[:,i]) for i in range(3)],-1); m_=B0[:-1].mean(0); yl=b-m_; s_=v[...,None]; e_=m_*(1-s_)+T0*s_+v3(0,0,-.028)*np.sin(s_*pi); k_=(1-s_)*(1+.42*s_)+.20*s_+.03*sin(v*pi*7)[...,None]*0; n_=np.stack([sin(al),0*al,cos(al)],-1); return e_+yl*k_*v3(1,1-0,1)+n_*np.asarray(ek,float)[...,None]
    W=lambda u,v:(lambda q:(q[...,0],q[...,1],q[...,2]))(kul(u,v)); M.ekle('kulah',levha(W,40,22),'dokuma','Head',aci=180,yog=1.7,kes=False,**AL); L=[]; ed=nrm(T0-B0[:-1].mean(0)); Rk=yoneR(ed,(0,0,1))
    for v_,r_ in ((.20,.0052),(.42,.0046),(.64,.0042),(.84,.0038)): P=kul(np.linspace(0,1,41),np.full(41,v_),.0015); L.append(tup(P,[r_],6,None))
    for j_,(v0,v1_,m_) in enumerate(((.03,.19,11),(.22,.41,9),(.44,.63,7),(.66,.83,6))): # katlarda ucu yukarı üçgen levhalar
        for i in range(m_):
            u0=(i+.5*(j_%2))/m_; du=.40/m_
            L.append(kalin(levha(lambda u,v,u0=u0,du=du,v0=v0,v1_=v1_:(lambda q:(q[...,0],q[...,1],q[...,2]))(kul((u0+(u-.5)*2*du*(1-v**1.3))%1,v0+(v1_-v0)*v,.0040+.0030*(1-np.abs(u-.5)*2)*(1-v))),4,4),.0022))
    M.ekle('kulahaltin',birlestir(L),'eskialtin','Head',aci=50,yog=1.8,kes=False,**ESK); M.ekle('kulahtas',birlestir([kure(tuple(kul(np.array(u0),np.array(v0),.0085)),(.0068*k_,.0100*k_,.0050),8,6,bak=nrm(v3(sin(u0*TAU),.15,cos(u0*TAU)))) for v0,m_,k_ in ((.095,11,1.15),(.285,9,1.05),(.505,7,.9)) for u0 in [((i+.5*(round(v0*4)%2))/m_)%1 for i in range(m_)]]),'kor','Head',kes=False,aci=180,yog=1.7,renkler=('#3a0408','#c4201c'),guc=.30)
    M.ekle('tepehilal',birlestir([tasi(hilalgeo(.060,.0155,.0058,2.45),don(-8,0,0),T0+ed*.075),tup(np.array([T0-ed*.02,T0+ed*.022]),[.020,.010],10,3),kure(tuple(T0+ed*.020),(.0145,)*3,10,8)]),'eskialtin','Head',aci=40,yog=1.9,kes=False,**ESK)
    # külahı delen iğneler ve alından sarkan sikkeler
    L=[]
    for v_,a0,bo in ((.16,.62,.30),(.30,-.50,.27),(.13,-.86,.24),(.42,.40,.23)): p=T0*v_+B0[:-1].mean(0)*(1-v_)+v3(0,0,-.018); d=nrm(v3(cos(a0),.38,.20*sin(a0))*v3(1 if a0>0 else -1,1,1)); L+=[tup(np.array([p-d*bo*.62,p-d*bo*.5,p+d*bo*.55]),[.0004,.0036,.0046],6,6),kure(tuple(p+d*bo*.56),(.0095,)*3,8,6)]
    M.ekle('tokaigne',birlestir(L),'celik','Head',aci=60,yog=1.5,kes=False); L=[]
    for i in range(-6,7): p=ky(i*.150,-.105,.0045).ravel(); u=.0115+.006*(i%2==0); L.append(tasi(torna([(.0001,-.0014),(.0080,-.0008),(.0086,.0008),(.0001,.0026)],10),yoneR(nrm((p-c0)*v3(1,0,1)),(0,1,0))@don(90),p+v3(0,-u,.001)))
    for s in (1,-1):
        for q_,m_ in ((1.02,9),(1.20,14),(1.40,11),(1.62,8)):
            p=ky(s*q_,-.10,.006).ravel(); n_=nrm((p-c0)*v3(1,0,1)); Z_=np.array([p+v3(0,-.0130*j,0)+n_*(.0015+.0007*j) for j in range(m_+1)]); L.append(tup(Z_,[.0017],5,None)); L+=[tasi(torna([(.0001,-.0012),(.0066,-.0006),(.0070,.0006),(.0001,.0020)],8),yoneR(n_,(0,1,0))@don(90),q) for q in Z_[2::2]]; L.append(tasi(diken((0,0,0),(0,-1,0),.030,.0065,n=5),None,Z_[-1]))
    M.ekle('sarkit',birlestir(L),'eskialtin','Head',kes=False,aci=60,yog=1.6,**ESK)
    # --- saç: sırta dökülen teller, öne inen iki kalın örgü, yere yaklaşan tutamlar
    K.sac(sac0=46.,sak=.9,son=1.12,n=58,hac=.010,mat=SAC,arka=-.150,yan=1.0,kal=.0084,yog=1.05,dalga=.014)
    for s in (1,-1):
        P=[(s*.080,GY+.02,.030),(s*.098,GY-.10,.050),(s*.116,GY-.215,.110)]+[(lambda th,y_,r:(sin(th)*r,y_,cos(th)*r))(s*.62,y_,GG.r(np.array([s*.62]),np.array([y_]),0.)[0]+.026) for y_ in (1.33,1.23,1.13,1.05)]+[(s*.150,.93,.215),(s*.160,.80,.250)]; C=egri(np.array(P),60)[0]; g,T,sd,nd=orgu3(C,v3(0,0,1),np.interp(np.linspace(0,1,60),[0,.12,.8,1.],[.011,.0165,.0130,.004]),.060,.55,5,70,rs=rs); y=g[0][:,1]; w=ss(y,1.42,1.60); h_=ss(y,1.12,1.00); M.ekle('orgu%d'%s,g,'sac',[('Head',w),('Chest',(1-w)*(1-h_)),('Hips',(1-w)*h_)],aci=180,yog=1.05,kes=False,**SAC); g=birlestir([tasi(halka3(.0195,q,16,.12),yoneR(T[i],(0,0,1))@don(90),C[i]) for i,q in ((17,.0085),(29,.0075),(41,.0085),(53,.0100))]); y=g[0][:,1]; w=ss(y,1.42,1.60); h_=ss(y,1.12,1.00); M.ekle('orguhalka%d'%s,g,'eskialtin',[('Head',w),('Chest',(1-w)*(1-h_)),('Hips',(1-w)*h_)],yog=1.4,**ESK,**zem)
    L=[]
    for i in range(30): a0=pi+(i/29.-.5)*2.0+rs.randn()*.05; r0=.075+.03*rs.rand(); P=np.array([(sin(a0)*r0,1.52,cos(a0)*r0-.03),(sin(a0)*.13,1.38,cos(a0)*.15-.05),(sin(a0)*.17,1.15,cos(a0)*.19-.06),(sin(a0)*(.21+.05*rs.rand()),.85,cos(a0)*.25-.08),(sin(a0)*(.24+.07*rs.rand()),.58-.18*rs.rand(),cos(a0)*.31-.10)]); L.append(tup(P,[.0125,.0145,.0125,.0085,.0006],4,14,rb=[.006,.007,.006,.004,.0004]))
    g=birlestir(L); y=g[0][:,1]; k,k2=ss(y,1.52,1.35),ss(y,1.10,.72); M.ekle('uzunsac',g,'sac',[('Head',(1-k)),('Sac1',k*(1-k2)),('Sac2',k*k2)],aci=180,yog=.6,kes=False,**SAC)
    # --- duvak
    P,Nz=yay_(1.95,TAU-1.95,44,.105,GY+.125,1.05,.0); P[:,2]-=.012; def_=lambda a_,k:(lambda y:[('Head',1-ss(y,1.62,1.42)),('Sac1',ss(y,1.62,1.42)*(1-ss(y,1.05,.72))),('Sac2',ss(y,1.62,1.42)*ss(y,1.05,.72))])(a_[:,1]); D.bez('duvak',P,Nz,1.42,def_,ac=.34,sal=.045,dal=.034,kd=3.4,gen=2.1,n=2000,kesik=((-.085,.60,.030),(-.045,.36,.020),(.012,.74,.034),(.060,.44,.026),(.100,.62,.026)),tirtik=1.7,yog=1.05,amb='igne',ay=.62,am=.17,renk='#5f0b11',renk2='#1a0204',**BEZ)
    # --- sırtta iğne halesi ve gerili kızıl ip
    o=v3(0,1.50,-.265); Rt=don(-9,0,0); A_=np.radians(np.linspace(-118,118,15)); LN=np.array([.40,.50,.46,.60,.52,.66,.56,.72,.56,.66,.52,.60,.46,.50,.40]); L=[];L2=[]; dy=lambda a,r,z=0.:v3(sin(a)*r,cos(a)*r,z)@Rt.T+o
    for i,(a0,l) in enumerate(zip(A_,LN)): d=nrm(dy(a0,1.)-o); L+=[tup(np.array([dy(a0,.11),dy(a0,.16),dy(a0,l*.75),dy(a0,l)]),[.0100,.0088,.0066,.0004],7,8),tasi(halka3(.0150,.0050,14,.7),yoneR(d,(0,0,1)),dy(a0,.100)),kure(tuple(dy(a0,.205)),(.0125,)*3,8,6)]
    for r_,sg in ((.26,.020),(.33,.026),(.41,.034),(.49,.040)):
        for i in range(14):
            if min(LN[i],LN[i+1])*.90<r_: continue
            q0,q1=dy(A_[i],r_,.004),dy(A_[i+1],r_+.012*(-1)**i,.004); u=np.linspace(0,1,6)[:,None]; L2.append(tup(q0*(1-u)+q1*u+(o-(q0+q1)/2)*(sg*4*u*(1-u))/max(np.linalg.norm(o-(q0+q1)/2),.1),[.0030],4,None))
        for i in range(15):
            if LN[i]*.92>r_: d=nrm(dy(A_[i],1.)-o); L2+=[tasi(halka3(.0088,.0085,8,.2),yoneR(d,(0,0,1))@don(90),dy(A_[i],r_+k_)) for k_ in (0.,)]
    for i in (2,4,7,10,12): p=dy(A_[i],.33+.05*(i%3),.006); L2.append(tup(np.array([p,p+v3(.01,-.10,-.01),p+v3(-.008,-.22,-.012),p+v3(.006,-.30-.10*rs.rand(),-.012)]),[.0028,.0026,.0024,.0008],5,12))
    M.ekle('igneler',birlestir(L),'celik','Chest',aci=60,yog=1.5,kes=False); M.ekle('igneip',birlestir(L2),'kiziliplik','Chest',aci=180,yog=.9,kes=False)
    t=np.linspace(-2.25,2.25,40); M.ekle('ignecember',birlestir([tup(np.array([dy(q,.110,0) for q in t]),[.0125],8,None,rb=.008),tup(np.array([dy(q,.205,0) for q in t]),[.0070],7,None),*[tup(np.array([(s*.05,1.44,-.12),(s*.06,1.47,-.20),tuple(dy(s*.6,.115))]),[.011],7,6) for s in (1,-1)]]),'eskialtin','Chest',aci=60,yog=1.4,kes=False,**ESK)
    # --- bel ve etek katları
    KB=Isin([K.ag('yelek'),(K.GG[0],ucgen(K.GG[1]))]); ks=K.kusak(KB,1.015,.085,kat=2.4,renk='#9a6420',renk2='#3a1c08'); wh=lambda P:[('Hips',np.ones(len(P)))]; KI=Isin([ks])
    Q,T,N_,B_=K.kemer(KI,1.050,.060,.0085,.004,mat='zirhli',kb=(.004,.0085),dg=(.013,.033),**KOR); K.disk('toka',Q[28]+N_[28]*.012,N_[28],.066,'zirhli','Hips','eskialtin',yog=2.8,taban='kara',renk='#241013',amb=('igne',0,0,.84),hale=1.05,kt='eskialtin',al=.0022)
    P,Nz=yay_(0,TAU,120,.165,1.00,.88,.004); D.bez('eteka',P,Nz,.93,lambda a_,k:ew(a_),ac=.225,sal=.0,dal=.030,kd=9.,n=2100,nv=36,kesik=tuple((x_,.16+.16*rs.rand(),.026) for x_ in np.linspace(-.47,.47,9)),tirtik=2.0,yog=.8,**ALK,**BEZ)
    for i,(a0,a1,bo,ka) in enumerate(((.62,3.05,.90,.8),(TAU-.62,TAU-3.05,.86,.4))): P,Nz=yay_(a0,a1,60,.208,1.000,.92,.0); D.bez('etekb%d'%i,P,Nz,bo,lambda a_,k:ew(a_),ac=.250,sal=.02,dal=.036,kd=3.6,n=1700,kesik=((-.20,.40,.040),(-.09,.24,.03),(.03,.50,.044),(.14,.30,.030),(.215,.42,.034)),tirtik=1.9,faz=ka*3,yog=1.05,**AL,**BEZ)
    for i,(a0,a1,bo,ka) in enumerate(((.95,2.75,.50,.2),(TAU-.95,TAU-2.75,.56,1.4))): P,Nz=yay_(a0,a1,50,.226,1.005,.92,.0); D.bez('etekc%d'%i,P,Nz,bo,lambda a_,k:ew(a_),ac=.180,sal=.03,dal=.022,kd=2.6,n=900,kesik=((-.14,.24,.040),(-.03,.34,.044),(.09,.22,.034),(.17,.30,.03)),tirtik=2.2,faz=ka*3,yog=1.0,renk='#2c0c10',renk2='#0c0204',iplik='#b98a44',camr='#120808')
    x=np.linspace(-.095,.095,24); P=np.stack([x,0*x+1.000,np.sqrt(np.clip(.226**2-x**2,0,1))*.96],1); D.bez('onetek',P,nrm(P*v3(1,0,1.6)),.80,lambda a_,k:ew(a_),ac=.225,sal=.02,dal=.012,kd=1.4,gen=.22,n=900,kesik=((-.05,.28,.03),(.045,.40,.03)),tirtik=1.5,yog=1.35,amb='igne',ay=.36,am=.078,renk='#8a5a1e',renk2='#2c1606',iplik='#3a070a',camr='#120808')
    # --- geniş yırtık yenler
    sh,el,ha=K.SH,K.EL,K.WR; k_=np.array([0,.14,.32,.55,.80,1.]); ax=np.array([sh+(el-sh)*.52,sh+(el-sh)*.80,el,el+(ha-el)*.36,el+(ha-el)*.66,el+(ha-el)*.90]); nv,nu=40,60; v,u=np.mgrid[0:1:nv*1j,0:1:nu*1j]; al=u*TAU; c=np.stack([np.interp(v,k_,ax[:,i]) for i in range(3)],-1); d=nrm(ha-sh); R=yoneR(d,(0,1,0)); r=np.interp(v,k_,[.060,.066,.074,.090,.125,.160])*(1+.07*sin(al*7+v*2)*ss(v,.2,1)); sg=np.maximum(-cos(al),0)**1.4*np.interp(v,k_,[0,0,.015,.09,.26,.46]); X=c+R[:,0]*(sin(al)*r)[...,None]+R[:,1]*(cos(al)*r)[...,None]+v3(-.02,-1,-.10)*sg[...,None]+R[:,0]*(sin(al*6)*.012*sg*4)[...,None]
    q=1.-v-.05-.045*np.abs(sin(al*5.5))-.03*np.abs(sin(al*13+1))
    for a0,h_,wd in ((pi*.80,.30,.16),(pi*1.05,.42,.18),(pi*1.28,.26,.14),(pi*.55,.20,.12),(pi*1.6,.22,.12)): kk=(v-(1-h_))/h_; q=np.minimum(q,np.where(kk>0,(np.abs(al-a0-.05*sin(v*22))-wd*np.maximum(kk,0)**1.3)*.16,.2))
    wy=lambda P:(lambda t,s_:[('UpperArm.L',1-t),('Forearm.L',t*(1-s_)),('Yen.L',t*s_)])(ss((P-el)@d,-.05,.05),ss((el+((P-el)@d)[:,None]*d-P)[:,1],.10,.36)); kumas(D,'yen',X,q,1700,wy,mat='pelerin2',yog=1.05,gen=(9.,9.),iplik='#a07a3c',camr='#140708',**AL); M.PR[-1]['ikiz']=True
    i_=np.linspace(0,1,40); p_=np.array([np.interp(.30,k_,ax[:,i]) for i in range(3)]); M.ekle('yenbant',tup(p_+R[:,0]*(sin(i_*TAU)*.0765)[:,None]+R[:,1]*(cos(i_*TAU)*.0765)[:,None],[.0062],7,None),'eskialtin',[('UpperArm.L',.5),('Forearm.L',.5)],ikiz=True,yog=1.2,kes=False,**ESK)
    K.kolluk('zirhli',.30,.95,.007,1.0,yog=1.3,biye_=(.0034,'eskialtin'),kb=(.003,.006),dg=(.012,.028),**KOR)
    # --- eller: kararmış parmaklar, uzun bakır tırnaklar, parmaktan sarkan kızıl ip
    m=(K.wo('Hand.L','Forearm.L')>.5)&((V-K.WR)@K.db>-.055)&(V[:,0]>.3); v,f_,_=kes(V,F,m); hv,hf=bol(v,f_); hn=vnor(hv,hf); a,b=seyrek(v,f_,1700); M.ekle('el',(a,b,np.c_[np.full(len(a),-9.),np.zeros(len(a))]),'olu_el',K.bw(a,('Forearm.L','Hand.L')),aci=180,ikiz=True,hi=(hv,hn),yog=1.6,renk='#a5a69a',damar=1.6,eklem=K.eklemler(),bil=tuple(K.WR),yon=tuple(K.db)); L=[];L2=[]
    for i,(p,nr,d) in enumerate(K.tirnaklar().reshape(-1,3,3)):
        d=nrm(d); nr=nrm(nr); o=p-d*.004-nr*.006; L.append(boynuz([o-d*.016,o+d*.012,o+d*.050-nr*.004,o+d*(.112 if i else .080)-nr*.026],[.0090,.0084,.0054,.0005],7,10)[:3]); L.append(tasi(halka3(.0084,.0026,12,.25),yoneR(d,nr)@don(90),o-d*.016))
        if i in (1,3,4): q=o-d*.030; L2+=[tasi(halka3(.0088,.0050,8,.2),yoneR(d,nr)@don(90),q)]; b_=.16+.08*rs.rand(); L2.append(tup(np.array([q-nr*.008,q+v3(.004,-.05,0),q+v3(-.006,-b_*.7,.004),q+v3(.004,-b_,0)]),[.0022,.0020,.0018,.0006],5,10))
    M.ekle('pence',birlestir(L),'eskialtin','Hand.L',ikiz=True,kes=False,aci=60,yog=1.7,koyu='#2a0f06',orta='#9a4a22',acik='#f0aa7a'); M.ekle('elip',birlestir(L2),'kiziliplik','Hand.L',ikiz=True,kes=False,aci=180,yog=1.)
    # --- belde makas, anahtar, kirman
    KE=Isin([ks]); yr=lambda t,y,e:(lambda r:v3(sin(t)*r,y,cos(t)*r*1.))(KE.r(np.array([t]),np.array([1.02]),0.)[0]+e); L=[];L2=[]; o=yr(-.72,.80,.075); n_=nrm(o*v3(1,0,1)); w=nrm(np.cross((0,1,0),n_))
    for s in (1,-1): L+=[tasi(halka3(.026,.0058,16,.0),yoneR(n_,(0,1,0))@don(0),o+w*s*.030+v3(0,.060,0)+n_*.004*s),tup(np.array([o+w*s*.016+v3(0,.040,0)+n_*.004*s,o+n_*.004*s,o-w*s*.024+v3(0,-.080,0)+n_*.004*s,o-w*s*.014+v3(0,-.150,0)+n_*.004*s]),[.0070,.0095,.0105,.0008],6,10,rb=[.0055,.0045,.0030,.0006],b0=w)]
    L.append(kure(tuple(o+n_*.009),(.0085,)*3,8,6)); o2=yr(-1.18,.82,.070); n2=nrm(o2*v3(1,0,1)); w2=nrm(np.cross((0,1,0),n2)); L+=[tasi(halka3(.024,.0058,16,.0),yoneR(n2,(0,1,0)),o2+v3(0,.060,0)),tup(np.array([o2+v3(0,.036,0),o2+v3(0,-.090,0)]),[.0060,.0055],7,4),*[tup(np.array([o2+v3(0,-.050-.022*i,0),o2+w2*.030+v3(0,-.050-.022*i,0)]),[.0058,.0052],5,2) for i in (0,1)]]
    M.ekle('makas',birlestir(L),'celik',[('Hips',.8),('Etek1',.2)],aci=60,yog=1.6,kes=False); M.ekle('makaszin',birlestir([zincir([tuple(yr(-.72,1.02,.026)),tuple(o+v3(0,.085,0))],.0095,7,.3),zincir([tuple(yr(-1.18,1.02,.026)),tuple(o2+v3(0,.084,0))],.0095,6,.3)]),'soguk',[('Hips',.8),('Etek1',.2)],aci=60,yog=1.,kes=False)
    o3=yr(.62,.84,.072); M.ekle('kirman',birlestir([tup(np.array([o3+v3(0,.12,0),o3+v3(0,-.13,0)]),[.0055,.0035],7,4),tasi(torna([(.0001,-.010),(.026,-.006),(.028,.004),(.0001,.010)],14),None,o3+v3(0,-.085,0))]),'tahta',[('Hips',.8),('Etek1',.2)],aci=60,yog=1.3,kes=False,renk='#4a3020',uc='#8a6a48'); M.ekle('kirmanip',birlestir([tasi(torna([(.006,-.060),(.019,-.035),(.023,.0),(.017,.040),(.006,.062)],12),None,o3),tup(np.array([o3+v3(0,.118,0),yr(.62,1.02,.024)]),[.0030],5,3),tup(np.array([o3+v3(.018,-.04,.01),o3+v3(.03,-.16,.012),o3+v3(.02,-.28,.016)]),[.0026,.0024,.0008],5,8)]),'kiziliplik',[('Hips',.8),('Etek1',.2)],aci=180,yog=1.2,kes=False)
    # --- can kafesi
    kc=v3(.375,.60,.135); L=[]; ZP=((.012,.262),(.040,.225),(.100,.165),(.128,.060),(.126,-.060),(.098,-.150))
    for i in range(10): a0=TAU*i/10; L.append(tup(np.array([kc+v3(sin(a0)*r_,y_,cos(a0)*r_) for r_,y_ in ZP]),[.0060,.0068,.0072,.0072,.0072,.0066],6,14)); d=v3(sin(a0),0,cos(a0)); L.append(diken(kc+d*.100+v3(0,-.150,0),nrm(d*.8+v3(0,-.9,0)),.055 if i%2 else .034,.0085,n=5,egr=v3(0,-.006,0))); (L.append(diken(kc+d*.128+v3(0,.060,0),nrm(d+v3(0,.55,0)),.050,.0085,n=5,egr=v3(0,.010,0))) if i%2 else None)
    t=np.linspace(0,TAU,29)
    for y_,r_,q_ in ((-.150,.100,.0095),(-.045,.128,.0062),(.060,.130,.0088),(.190,.078,.0070)): L.append(tup(kc+np.stack([sin(t)*r_,0*t+y_,cos(t)*r_],1),[q_],6,None))
    L+=[tasi(torna([(.098,-.160),(.100,-.150),(.0001,-.146)],20),None,kc),tasi(torna([(.040,.222),(.030,.245),(.010,.285),(.0001,.290)],12),None,kc),tasi(halka3(.020,.0055,14,.0),don(0,40,0),kc+v3(0,.305,0)),diken(kc+v3(0,-.155,0),(0,-1,0),.080,.022,n=6)]
    M.ekle('kafes',birlestir(L),'karacelik','Kafes',aci=50,yog=1.15,kes=False); M.ekle('kafeszin',zincir([tuple(yr(1.20,1.030,.022)),(.300,.985,.090),tuple(kc+v3(0,.330,0))],.0135,12,.32),'soguk',[('Kafes',.7),('Hips',.3)],aci=60,yog=1.,kes=False)
    L=[kure(tuple(kc+v3(0,-.030,0)),(.046,.058,.046),14,10)]+[tup(np.array([kc+v3(sin(a0)*.028,-.02,cos(a0)*.028),kc+v3(sin(a0+.7)*.046,.045,cos(a0+.7)*.046),kc+v3(sin(a0+1.7)*.022,.100+.035*(i%2),cos(a0+1.7)*.022)]),[.022,.013,.0008],7,9) for i,a0 in enumerate(np.arange(4)*TAU/4)]; M.ekle('can',birlestir(L),'fener','Kafes',aci=180,yog=1.,kes=False,dis='#c02a5c',ic='#ffd0dc',guc=1.1)
    BC={k for k,*_ in M.K if k.split('.')[0] in ('Thigh','Shin','Foot')}; M.K[:]=[k for k in M.K if k[0] not in BC]
    for q in M.PR:
        if any(k in BC for k,_ in q['W']): q['W']=[('Hips' if k in BC else k,w) for k,w in q['W']]
    K.bitir()
