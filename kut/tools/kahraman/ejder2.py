"""Ağacın Ejderhası, yeni görünüş denemesi: ulu ağacın kökünde yüzyıllar uyumuş, ağaçla kaynaşmış yılan-ejder. Boynuzları dal vermiş, dallarında altın yapraklar ve yolcuların bağladığı solgun çaputlar;
yelesi kök, sırtı kabuk, kabuğun yarıklarında kor gibi reçine. Renkler eskisi gibi bakır yeşili, sarı karın, turuncu göz. Beden düz duruşta örülür (baş +z), 33 kemikle kıvrılır: aynı model oyunda yolu izler."""
from dev import *; from malzeme import fbm; from kuslar import tuy; import json
AD='ejder2'; rs=np.random.RandomState(28); M=Model(AD); D=Dev(M,{},28); NK,LK=33,.47; BOY=NK*LK
gir=lambda t:.50*np.interp(t,[0,.03,.10,.20,.34,.50,.66,.82,.94,1],[.66,.70,.80,.98,1.10,1.02,.78,.46,.17,.04]) # gövde yarıçapı
yk_=lambda i:f'G{i}'
for i in range(NK): M.kemik(yk_(i),None if i==0 else yk_(i-1),(0,0,-i*LK),(0,0,-(i+1)*LK))
def gw(z,**k): # z -> komşu iki kemiğe yumuşak ağırlık
    x=np.clip(-np.asarray(z,float)/LK-.5,-.5,NK-1.); i=np.floor(x).astype(int); w=x-i; w=w*w*(3-2*w); return [(yk_(j),np.where(np.maximum(i,0)==j,1-w,0)+np.where((np.minimum(i+1,NK-1)==j),w,0)) for j in range(NK) if ((i==j)|(i+1==j)|((i<0)&(j==0))).any()]
def tekw(g,z): return gw(np.full(len(g[0]),float(z)))
def topla(ad,L,mat,Z=None,**k): # L: ağlar; Z: her ağın bağlandığı z (yoksa köşeye göre)
    g=birlestir([q[:3] for q in L]); z=g[0][:,2] if Z is None else np.concatenate([np.full(len(q[0]),float(a)) for q,a in zip(L,Z)]); return M.ekle(ad,g,mat,gw(z),**{**dict(kes=False,aci=60),**k})
# --- gövde: yarım boru (öteki yarısı ayna), karnı basık, sırtı hafif omurgalı
def kesit(t,a): # a: 0 karın .. pi sırt -> (x,y)
    r=gir(t); c=-cos(a); s=sin(a); y=np.where(c<0,c*.84,c*(1.02+.10*np.maximum(c,0)**6)); return s*r*(1.02+.05*sin(a)**2),y*r
RN,SG=100,13; t=np.linspace(-.022,1,RN); a=np.linspace(0,pi,SG+1); X,Y=kesit(np.clip(t,0,1)[:,None],a[None]); Zz=np.broadcast_to((-t*BOY)[:,None],X.shape); ce=np.array([np.pi*(gir(np.clip(q,0,1)))*2 for q in t]); b=np.r_[0,np.cumsum(np.diff(t)*BOY/((ce[1:]+ce[:-1])/2))]
P=np.stack([X,Y,Zz],-1); P[:,[0,-1],0]=0; g=izgara(P,np.stack(np.broadcast_arrays((a/TAU)[None],b[:,None]),-1)); k=1+.035*(fbm(g[0],2.2)-.5)*2; 
for n_,(z0,z1,yg) in enumerate(((1.,-.42*BOY,1.0),(-.42*BOY,-99,.62))):
    zf=g[0][g[1]][...,2].mean(1); f=g[1][(zf<=z0)&(zf>z1)]; ku_,f=np.unique(f,return_inverse=True); f=f.reshape(-1,3); v=(g[0]*np.c_[k,k,0*k+1])[ku_]; A_=g[2][ku_]; M.ekle('govde%d'%n_,(v,f,A_),'ejderpul',gw(v[:,2]),ikiz=True,kes=False,aci=180,yog=yg,hi=(g[0]*np.c_[k,k,0*k+1],nrm(vnor(g[0],g[1])*np.c_[(np.abs(g[0][:,0])>1e-6)*1.,np.ones((len(g[0]),2))])),guc=1.1)
# --- sırt: kiremit gibi binen kabuk levhaları (yarısı ayna) ve kemikleşmiş dal dikenleri
L=[];ZL=[];DK=[];DZ=[];YD=[];YZ=[]; z=-.55; i=0
while z>-BOY*.93:
    t_=-z/BOY; r=float(gir(t_)); bo=r*(1.05+.25*rs.rand()); gn=.86+.30*rs.rand(); u=np.linspace(0,1,7); v=np.linspace(0,1,4); U,Vv=np.meshgrid(u,v); an=pi-U*gn*(1-.30*Vv**3); kay=.060*sin(U*9+i*2.1)*Vv+.05*rs.rand(*U.shape)*(Vv>.9); zz=z+.10-bo*(Vv+kay-.22*U**2*Vv); tt=np.clip(-zz/BOY,0,1); Xx,Yy=kesit(tt,an); up=.022+.20*r*Vv**1.5*(1-.35*U)+.030*(1-U**3); Xx=Xx+sin(an)*up; Yy=Yy-cos(an)*up; Xx[:,0]=0
    P=np.stack([Xx,Yy,zz],-1); q=izgara(P,np.stack([U*gn*r,Vv*bo+i*.37],-1)); L.append(kalin(q,.028+.05*r)); ZL.append(z-.15*bo)
    if i%1==0:
        bd=(.34+.62*sin(pi*min(1,t_*1.35+.12))**.8)*(1.12 if i%2==0 else .66)*(.9+.2*rs.rand())*np.interp(t_,[0,.75,1],[1,.8,.35]); y0=kesit(t_,pi)[1]; DK.append(diken((0,y0-.02,z-.30*bo),(rs.randn()*.10,1.,-.62),bd,.125*np.interp(t_,[0,.6,1],[1,.9,.35])*(1 if i%2==0 else .8),n=6,egr=(0,-.05,-.34*bd),yassi=.36,b0=(0,0,1),seg=7)); DZ.append(z-.3*bo)
    if i%2==0 and t_<.80:
        for a0,kk in ((.98,.62),(1.62,.42)): x_,y_=kesit(t_,pi-a0); d=v3(sin(pi-a0),-cos(pi-a0),-1.1); YD.append(diken((x_*.97,y_*.97,z-.2-.2*(a0>1.2)),d,bd*kk*.8+.08,.060*np.interp(t_,[0,.8],[1,.5]),n=4,egr=(0,.02,-.10),yassi=.6,b0=(0,1,.4),seg=5)); YZ.append(z-.2-.2*(a0>1.2))
    z-=bo*.60; i+=1
topla('kabuklar',L,'agackabuk',ZL,ikiz=True,aci=50,yog=.72,rec=1.,ol=.9); topla('sirtdiken',DK,'boynuzsu',DZ,yog=.62,dip='#0f0c09',renk='#3f3324',uc='#a08c64',boyu=1.05); topla('yandiken',YD,'boynuzsu',YZ,ikiz=True,yog=.6,dip='#0d1410',renk='#3d3526',uc='#9c8a62',boyu=.52); print('sırt levhası',i)
# --- baş
M.kemik('Head','G0',(0,.02,.02),(0,.0,1.7)); PV=v3(0,-.13,.24); M.kemik('Jaw','Head',PV,(0,-.55,1.45)); AG=24.; Ra=don(AG); Al=lambda p:PV+Ra@(np.asarray(p,float)-PV)
H=Heykel(.05); H.el((0,.10,.26),(.335,.300,.44),'Head',k=.08).ko((0,.0,-.22),(0,.06,.20),.33,.33,'Head',1.02,.95,k=.10).el((.215,-.02,.26),(.150,.215,.270),'Head',k=.07,sim=1).ko((0,.075,.52),(0,.005,1.46),.275,.158,'Head',1.04,.80,k=.08).el((0,.010,1.53),(.165,.112,.135),'Head',k=.05)
H.el((.092,.090,1.49),(.066,.060,.105),'Head',(0,14,-18),k=.035,sim=1).el((.128,.098,1.575),(.026,.022,.046),'Head',(0,34,0),k=.012,op=-1,sim=1).ko((0,.285,.50),(0,.120,1.36),.062,.034,'Head',k=.045).ko((.300,.335,.22),(.140,.150,1.12),.084,.030,'Head',1.15,1.,k=.03,sim=1).ko((.330,.285,.38),(.215,.170,.92),.066,.032,'Head',1.2,1.,k=.025,sim=1)
H.ko((.325,.03,.20),(.205,-.030,1.02),.085,.040,'Head',k=.045,sim=1).ko((.205,-.105,.62),(.128,-.100,1.50),.052,.050,'Head',k=.035,sim=1).el((0,-.105,1.60),(.105,.050,.065),'Head',k=.04).el((.296,.146,.615),(.070,.052,.100),'Head',(0,-14,0),k=.03,op=-1,sim=1).el((0,-.225,1.02),(.150,.135,.60),'Head',k=.03,op=-1)
H.ko((.165,.02,1.05),(.150,.055,1.36),.035,.020,'Head',k=.03,sim=1)
def yarim(ad,H,n,hh,yog,W,**mp): V_,F_=H.ag(n,hh,None); v,f=dilimle(V_,F_,V_[:,0])[:2]; v[np.abs(v[:,0])<1e-4,0]=0; return M.ekle(ad,(v,f),'ejderbas',W,180,h=(H.M,H.nb),ikiz=True,kes=False,yog=yog,**mp)
yarim('bas',H,5200,.0150,2.1,'Head',cz=((0,0,0),np.eye(3),1.),agz=(-.08,.30,1.56,.185))
H=Heykel(.04); q0=lambda p,r1,r2,p2,**k:H.ko(Al(p),Al(p2),r1,r2,'Jaw',**k); q0((.225,-.165,.24),.115,.075,(.115,-.205,1.34),k=.06,sim=1); H.el(Al((0,-.215,1.42)),(.130,.066,.135),'Jaw',(AG,0,0),k=.05).el(Al((0,-.265,.80)),(.185,.066,.62),'Jaw',(AG,0,0),k=.06).el(Al((0,-.135,.90)),(.128,.080,.56),'Jaw',(AG,0,0),k=.025,op=-1); q0((0,-.30,.40),.05,.045,(0,-.285,1.36),k=.05); H.el(Al((.245,-.16,.22)),(.10,.15,.16),'Jaw',(AG,0,0),k=.05,sim=1)
yarim('cene',H,3000,.0150,1.8,'Jaw',cz=(PV,Ra,1.),cene=1,agz=(-.06,.12,1.22,.150))
# dişler, dil, göz
U=[];A_=[]
for j in range(11): z_=1.52-.098*j; w=np.interp(z_,[.5,1.0,1.45,1.53],[.212,.165,.118,.085]); l=[.10,.13,.30,.12,.10,.17,.11,.12,.09,.08,.07][j]; U.append(diken((w,-.120,z_),(.10,-1,.05-.03*(j%2)),l*(1+.1*rs.randn()),.020+.055*l,egr=(-.02,0,-.22*l),yassi=.85,n=5 if l>.15 else 3,seg=6))
for j in range(10): z_=1.40-.098*j-.045; w=np.interp(z_,[.4,.95,1.30,1.40],[.185,.140,.095,.060]); l=[.11,.25,.12,.10,.14,.10,.09,.09,.07,.06][j]; g_=diken(Al((w,-.165,z_-.24*0)),Ra@v3(.12,1,.04),l*(1+.1*rs.randn()),.019+.050*l,egr=Ra@v3(-.015,0,-.20*l),yassi=.85,n=5 if l>.15 else 3,seg=6); A_.append(g_)
DS=dict(dip='#5a3f22',renk='#b7a071',uc='#e9dcb6',boyu=.10); M.ekle('dis',birlestir([q[:3] for q in U]),'boynuzsu','Head',ikiz=True,kes=False,aci=70,yog=2.,**DS); M.ekle('altdis',birlestir([q[:3] for q in A_]),'boynuzsu','Jaw',ikiz=True,kes=False,aci=70,yog=2.,**DS)
dl=np.array([Al(p) for p in ((0,-.190,.36),(0,-.155,.70),(0,-.120,1.02),(0,-.150,1.24))]); L=[tup(dl,[.085,.080,.062,.030],9,n=10,rb=[.034,.036,.028,.016],b0=(1,0,0))]
for s in (1,-1): L.append(tup(np.array([Al(p) for p in ((s*.008,-.146,1.20),(s*.045,-.160,1.36),(s*.095,-.120,1.50))]),[.022,.016,.003],6,n=6,b0=(1,0,0)))
M.ekle('dil',birlestir(L),'boynuzsu','Jaw',kes=False,aci=180,yog=1.4,dip='#2a0408',renk='#7a1a1c',uc='#2a070a',boyu=1.2)
ge=v3(.236,.150,.620); GR=.060; M.ekle('goz',kure(ge,(GR,)*3,16,12),'yilangozu','Head',ikiz=True,kes=False,aci=180,yog=2.8,gz=[(ge,don(-4,56),GR)],ir=.86,yar=.17,guc=.75,ic='#ffb52e',dis='#a83406'); LB=[tup(np.array([ge+don(0,56)@v3(cos(a_)*.068,sin(a_)*.044*(1 if s>0 else 1.)+s*.004,.030) for a_ in np.linspace(0,pi,9)*s]),[.012,.024,.030,.026,.012],7,n=14) for s in (1,-1)]; M.ekle('gozkapak',birlestir(LB),'boynuzsu','Head',ikiz=True,kes=False,aci=180,yog=2.2,dip='#0a100c',renk='#1d2c22',uc='#3d5240',boyu=.3)
# --- boynuz: dal veren kök; uçları kemik gibi parlak. sol sağlam, sağın ana kolu kırık
DAL=[];UC=[] # (nokta, yön, kalınlık)
def dal(p,d,l,r,der,rs_,kir=False):
    n=max(4,int(5+l*4)); d=nrm(np.asarray(d,float)); P=[np.asarray(p,float)]; y=v3(*rs_.randn(3)); y=nrm(y-d*(y@d))
    for i in range(n): d=nrm(d+y*.16*sin(i*1.4+der)+v3(0,.055,0)+rs_.randn(3)*.05); P.append(P[-1]+d*l/n)
    P=np.array(P); u=np.linspace(0,1,n+1); rr=r*(1-.80*u**1.1)*(1+.13*np.abs(sin(u*11+der*2))); rr[0]*=1.18
    if kir: rr=r*(1-.35*u); rr[-1]*=.9
    g=tup(P,rr,8 if der==0 else 6 if der==1 else 4,n=n*2+1 if der==0 else n+1); Lb=np.linalg.norm(np.diff(P,axis=0),axis=1).sum(); DAL.append((g[0],g[1],np.stack([g[2][:,0]*TAU*r,g[2][:,1]*(1 if g[2][:,1].max()>1.01 else Lb)],1),der)); T=nrm(np.gradient(P,axis=0))
    if kir:
        for k in range(6): an=k/6*TAU; e1=nrm(np.cross(T[-1],(0,0,1))); e2=np.cross(T[-1],e1); DAL.append((*diken(P[-1]+(e1*cos(an)+e2*sin(an))*rr[-1]*.6-T[-1]*.03,T[-1]+.2*(e1*cos(an)+e2*sin(an)),.07+.10*rs_.rand(),rr[-1]*.42,n=2,seg=4)[:3],1))
    else: UC.append((P[-1],T[-1],der))
    if der<3:
        for u0 in ({0:(.20,.36,.50,.64,.77,.90),1:(.32,.54,.74,.90),2:(.45,.75)}[der]):
            i=min(n-1,int(u0*n)); s=1 if rs_.rand()>.5 else -1; e=nrm(np.cross(T[i],(.2,.1,1.)+rs_.randn(3)*.5)); yon=nrm(T[i]*.62+e*s*.70+v3(0,.38,.10 if der else .25)); 
            if kir and u0>.7: continue
            dal(P[i],yon,l*(.52 if der==0 else .50)*(1.1-.45*u0)*(.8+.4*rs_.rand()),r*(.50 if der==0 else .52)*(1-.30*u0),der+1,rs_)
for s,th,kir in ((1,4,False),(-1,17,True)):
    r_=np.random.RandomState(th); dal((s*.185,.30,.10),(s*.60,1.0,-.42),2.25 if not kir else 1.55,.120,0,r_,kir); dal((s*.30,.13,-.02),(s*1.,.30,-.55),1.05,.075,1,r_)
g=birlestir([q[:3] for q in DAL if q[3]<2]); M.ekle('boynuz',g,'agackabuk','Head',kes=False,aci=180,yog=1.05,ol=.42,renk='#5a4a34',acik='#a8946a',rec=.8,ro=5.,yosun=.8); g=birlestir([q[:3] for q in DAL if q[3]>=2]); M.ekle('dalcik',g,'boynuzsu','Head',kes=False,aci=180,yog=.8,dip='#3a2d1e',renk='#6d5a3e',uc='#cbb88e',boyu=.45); print('dal',len(DAL),len(g[1]))
# altın yapraklar ve çaputlar
L=[]
for p,d,der in UC:
    if der<2: continue
    for k in range(3 if der==3 else 4): e=nrm(v3(*rs.randn(3))*.8+d*.7+v3(0,-.25,0)); s_=nrm(np.cross(e,v3(*rs.randn(3)))); L.append(tuy(p-d*rs.rand()*.13,e,s_,.085+.05*rs.rand(),.026+.010*rs.rand(),.14,.24,3,1.,rs))
M.ekle('yaprak',birlestir(L),'yaprakaltin','Head',kes=False,aci=180,yog=1.); print('yaprak',len(L)); KU=[q for q in DAL if q[3] in (0,1)]
for j,(rk,rk2) in enumerate((('#2c4a68','#0c1622'),('#a89a80','#3a3226'),('#7a2320','#2a0a0a'))):
    L=[]
    for i in range(7):
        q=KU[(i*3+j)%len(KU)]; p=q[0][int(len(q[0])*(.35+.5*rs.rand()))]; l=.30+.34*rs.rand(); w=.028+.014*rs.rand(); a0=rs.rand()*pi; e=v3(cos(a0),0,sin(a0)); fz=rs.rand()*6
        def f(u,v,p=p,l=l,w=w,e=e,fz=fz): v_=v*(1-.10*np.abs(sin(u*9+fz))); return tuple(p[c]+e[c]*((u-.5)*2*w*(1-.2*v))+(v3(0,-1,0)[c]*v_*l)+np.cross(e,(0,1,0))[c]*(.05*sin(v*5+fz)*v+.012*sin(u*6+v*8))+e[c]*.05*sin(v*4+fz*2)*v for c in range(3))
        g=levha(f,3,8); L.append((g[0],g[1],np.stack([g[0]@e,-g[0][:,1]],1))); L.append(tasi(halka3(.030,.011,8,.6),yoneR(e,(0,1,0)),p))
    M.ekle('caput%d'%j,birlestir([q[:3] for q in L]),'dokuma','Head',kes=False,aci=180,yog=.8,renk=rk,renk2=rk2)
# --- yele, sakal, bıyık: kök tutamları
L=[]
for h,(n,z0,R0,l0) in enumerate(((15,.10,.35,.95),(17,-.10,.36,1.25),(15,-.34,.355,1.10))):
    for i in range(n):
        an=-2.25+4.5*(i+.5*(h%2))/(n-1); an+=rs.randn()*.05; e=v3(sin(an),cos(an),0); l=l0*(1-.25*abs(an)/2.25)*(.75+.5*rs.rand()); p=e*R0*v3(1.02,1.,1)+v3(0,.04,z0); sw=rs.randn(4)*.09*l; P=np.array([p-e*.05,p+e*.17*l+v3(0,0,-.16*l),p+e*.30*l+v3(sw[0],sw[1],-.52*l),p+e*.26*l+v3(sw[2],sw[3]-.10*l,-1.0*l)]); g=tup(P,[.046,.040,.026,.004],6,n=9,rb=[.030,.028,.019,.003]); L.append((g[0],g[1],np.stack([g[2][:,0]*.25,g[2][:,1]*(1 if g[2][:,1].max()>1.01 else l)],1)))
topla('yele',L,'agackabuk',aci=180,yog=.85,ol=.30,renk='#54432e',acik='#9a8660',yosun=1.1); L=[]
for i in range(9):
    s=(i-4)/4; l=(.62-.22*abs(s))*(.8+.4*rs.rand()); p=Al((s*.11,-.30,1.32-.20*abs(s)-.05*(i%2))); P=np.array([p+v3(0,.05,0),p+v3(s*.05,-.32*l,-.03),p+v3(s*.09+.03*rs.randn(),-.70*l,-.12*l),p+v3(s*.06+.05*rs.randn(),-1.0*l,-.34*l)]); g=tup(P,[.032,.028,.017,.003],6,n=8); L.append((g[0],g[1],np.stack([g[2][:,0]*.18,g[2][:,1]*(1 if g[2][:,1].max()>1.01 else l)],1)))
M.ekle('sakal',birlestir(L),'agackabuk','Jaw',kes=False,aci=180,yog=1.,ol=.25,renk='#54432e',acik='#9a8660'); M.kemik('Biyik1.L','Head',(.16,.02,1.44),(.52,-.05,1.55)); M.kemik('Biyik2.L','Biyik1.L',(.52,-.05,1.55),(.95,-.35,1.0)); P=np.array([(.145,.02,1.44),(.32,.07,1.58),(.55,-.05,1.62),(.78,-.26,1.40),(.98,-.36,1.02),(1.10,-.26,.62)]); g=tup(P,[.034,.027,.022,.017,.012,.002],7,n=20); x=g[0][:,0]; w1=ss(x,.12,.24); w2=ss(x,.45,.68); M.ekle('biyik',g,'boynuzsu',[('Head',1-w1),('Biyik1.L',w1*(1-w2)),('Biyik2.L',w1*w2)],ikiz=True,kes=False,aci=180,yog=1.1,dip='#5a3a1c',renk='#8f6a34',uc='#d8b878',boyu=1.6)
# çene kenarında ve yanakta diken sırası
L=[]
for i in range(5): z_=.42-.15*i; L.append(diken((.335-.015*i,-.02-.05*i,z_*1.),(1,-.10-.12*i,-.95),.30-.035*i,.040,egr=(0,.03,-.05),yassi=.6,b0=(0,1,0),n=5))
M.ekle('yanakdiken',birlestir([q[:3] for q in L]),'boynuzsu','Head',ikiz=True,kes=False,aci=60,yog=1.2,dip='#152019',renk='#5b4a33',uc='#cdbb90',boyu=.26); L=[diken((0,.215-.05*i,.86+.16*i),(0,1,-.5),.17-.028*i,.038,yassi=.5,b0=(0,0,1),n=4) for i in range(4)]; M.ekle('burundiken',birlestir([q[:3] for q in L]),'boynuzsu','Head',kes=False,aci=60,yog=1.2,dip='#152019',renk='#5b4a33',uc='#cdbb90',boyu=.13)
# --- eski avcılardan kalanlar: saplı kargı ve kılıç, kopuk zincir
def sapli(ad,z,an,d,bo): 
    x_,y_=kesit(-z/BOY,pi-an); p=v3(x_,y_,z); d=nrm(v3(*d)); u=p+d*bo; topla(ad,[tup(np.array([p-d*.12,p+d*bo*.5+v3(.01,0,.01),u]),[.024,.022,.020],7,6)],'boynuzsu',[z],dip='#1d1610',renk='#4b392a',uc='#5e4a36',boyu=1.5,yog=.8); return p,d,u
p,d,u=sapli('kargi0',-6.4,.55,(.55,1,.28),1.55); sapli('kargi1',-7.3,-.45,(-.45,1,-.35),1.15); BZ=dict(renk='#7a2320',renk2='#240808',iplik='#a88a50',camr='#17120d'); Pq=np.linspace(u-d*.05,u-d*.50,14); D.bez('flama',Pq,np.tile(nrm(np.cross(d,(0,0,1))),(14,1)),.75,tekw,ac=.02,dal=.03,kd=.8,gen=-.08,n=260,nv=26,asagi=nrm(v3(.10,-.55,-1)),kesik=((.0,.30,.05),),tirtik=1.6,yog=1.,mat='pelerin2',**BZ)
z=-9.2; x_,y_=kesit(-z/BOY,pi-.35); p=v3(x_,y_,z); d=nrm(v3(.30,1,.30)); R=yoneR(d,(1,0,0)); topla('kilic',[tup(np.array([p-d*.15,p+d*.35,p+d*.72]),[.040,.044,.048],4,None,rb=[.008,.009,.010],b0=R[:,0])],'celik',[z],aci=40,yog=.9,koyu='#1a1a1c',orta='#50504e',acik='#a9a79c'); u=p+d*.72; topla('kabza',[tup(np.array([u-R[:,0]*.17,u,u+R[:,0]*.17]),[.018,.026,.018],7,None),tup(np.array([u,u+d*.30]),[.022,.024],7,None),kure(u+d*.33,(.036,)*3,9,7)],'bronz',[z]*3,aci=60,yog=.9)
M.kaydet()
import ejderdur # duruşlar -> klip.json
from collections import Counter; c=Counter(); [c.update({p['ad'].rstrip('0123456789'):len(p['F'])*(2 if p['ikiz'] else 1)}) for p in M.PR]; print(c.most_common(14))
