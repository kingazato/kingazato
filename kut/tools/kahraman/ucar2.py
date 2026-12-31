"""Uçar Han, yeni görünüş denemesi: göğün haydudu. Dev, yaralı bir kartal; başında gümüş diken taç, göğsünde kartal tamgalı levha, kanat önünde demir pullar, boynunda çanlı zincir, ayağında kopuk pranga,
sırtında saplı kalmış kargılar, omuzlarından savrulan yırtık sancak. Renkler eski modelinki (fırtına laciverti, soluk gök mavisi, gümüş)."""
from kuslar import *
GOV=dict(dip='#0e1118',renk='#2b3646',uc='#7f97aa',uy=.55,uk=.75); K=Kus('ucar2',21,dict(ana=dict(dip='#0f1219',renk='#2a3443',uc='#b9ccd8',bant=.42,bn=5.,uy=.74,uk=.75),ortu=dict(dip='#11151d',renk='#33445a',uc='#a9c2d2',uy=.62,uk=.8),alt=dict(dip='#1a2029',renk='#55677a',uc='#cfdde4',bant=.3,uy=.6,uk=.7),govde=GOV),('gagam',dict(renk='#7b848d',uc='#1a1c21',mum='#7f8a94')),(dict(renk='#8a8c86',koyu='#23252a'),'boynuzsu',dict(dip='#0c0d0f',renk='#2a2c31',uc='#8a8f96',boyu=.2)),yr=.26,iri=1.06); M=K.M; rs=K.rs
K.gozler('#e4faff','#2f9fe0',1.35); K.yele(110,.25,dict(dip='#1a212b',renk='#7f95a7',uc='#dbe8ee',uy=.45,uk=.85),gen=.021); K.tepelik(7,.20,dict(dip='#141a22',renk='#4d6479',uc='#d5e6ef',uy=.5,uk=.85)); D=K
CEL=dict(taban='celik',renk='#7f90a0',kt='gumus'); KOY=dict(taban='celik',renk='#4d5c6b',kt='gumus'); LAC=dict(taban='boya',renk='#2c4766',kt='gumus'); GUM=dict(taban='gumus',renk='#a9b9c6'); BW=[('Body',1.)]
# --- göğüs levhası: kartal tamgalı, iki kat
b=D.p('beden'); V,F=yumusat(b['V'],b['F'],6),b['F']; N=vnor(V,F); m=(b['V'][:,2]>.02)&(b['V'][:,1]>-.30); c0=v3(0,-.02,.10)
def levha_(ad,pay,sinir,mat,n,by,yog,**k): v,f,_=kes(V+N*pay,F,m); v,f=bol(v,f); v=yumusat(v,f,3); v,f=dilimle(v,f,sinir(v)); hv,hn=v,vnor(v,f); a_,b_=seyrek(v,f,n); M.ekle(ad,kalin((a_,b_,kenaroz(a_,b_)),.008),mat,'Body',aci=70,hi=(hv,hn),yog=yog,**k); h=halkalar(f); L=[biye(v[np.r_[q,q[:1]]],by[1],90,6,True,yum=2) for q in h if len(q)>20]; M.ekle(ad+'b',birlestir(L),by[0],'Body',aci=180,yog=1.,kes=False)
yo=lambda v,d:nrm(v-c0)@nrm(v3(*d)); levha_('gogus0',.062,lambda v:np.minimum(yo(v,(0,-.52,.90))-.80-.10*np.clip(np.abs(v[:,0])/.15-.3,0,1)**2,.30-np.abs(v[:,0]*1.6)),'zirhli',900,('gumus',.0065),1.6,kb=(.004,.014),dg=(.022,.046),am=('kartal',0,-.095,.090),hale=1.10,al=.0024,cat=(.10,1.0,18.),catr=('#2a78c8','#d8f4ff'),**CEL)
levha_('gogus1',.052,lambda v:np.minimum(yo(v,(0,-.80,.52))-.62,-(yo(v,(0,-.52,.90))-.86)),'zirhli',700,('gumus',.0055),1.2,kb=(.004,.012),pr=(.022,.045),**LAC)
# --- kanat önü: bindirmeli pullar
kz=K.kz; Lv=[]
for i,x0 in enumerate(np.linspace(.16,1.52,12)):
    def f(u,v,x0=x0,i=i): x=x0+.155*(1-.03*i)*v; r=np.interp(x,[.08,.3,.68,1.28,1.74],[.112,.096,.080,.064,.036])+.012*(1-v)+.004; an=(u-.5)*2.7-.05; k=1-.30*np.abs(2*u-1)**2.4*v; return x*1.,.100+r*sin(an)*.86,kz(x)-.020+r*cos(an)*(.92+.0*k)
    Lv.append((f,10,3,.006))
for i in range(12): Kisi.levhalar(D.k,'kanatz%d_'%i,[Lv[i]],'zirhli',lambda j,i=i:[(k,float(w[0])) for k,w in kanatw(np.array([float(np.linspace(.16,1.52,12)[i])+.06]))],ikiz=True,yog=1.15,aci=60,biye_=(.0045,'gumus',16),kb=(.002,.009),**({**dict(pr=(.018,.040)),**KOY} if i%2 else {**dict(dg=(.014,.032)),**CEL}))
L=[]
for i,x in enumerate((.20,.33,.47,.63,1.22,1.34)): r=np.interp(x,[.08,.68,1.28,1.74],[.112,.080,.064,.036]); p=v3(x,.10+r*.35,kz(x)-.02+r*.9); L.append(diken(p,(.25,.45,1.),.17*(1.1-.35*(i%3)*.5) if i!=4 else .24,.0190,egr=v3(.02,.05,-.03),yassi=.6,n=6))
M.ekle('kanatdiken',birlestir(L),'gumus',[(k,np.concatenate([np.full(len(q[0]),float(kanatw(np.array([x]))[j][1][0])) for q,x in zip(L,(.20,.33,.47,.63,1.22,1.34))])) for j,k in enumerate(('Wing1.L','Wing2.L','Wing3.L'))],ikiz=True,kes=False,aci=60,yog=1.)
# --- taç: başı saran gümüş çember, geriye yatık iri dikenler, alında gök taşı
a=np.linspace(0,TAU,61); ky=lambda a,h=0.,dr=0.:np.stack([sin(a)*(.0760+dr),.300+.020*(1-cos(a))*.5+h-.012*cos(2*a)*0,.553+cos(a)*(.0800+dr)-h*.35],-1); Q=ky(a); g=np.stack([ky(a,-.017,.001),ky(a,-.016,.0055),ky(a,0,.0075),ky(a,.016,.0055),ky(a,.017,.001)]); w_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(g[2],axis=0),axis=1))]; M.ekle('tac',izgara(g,np.stack(np.broadcast_arrays(np.array([0,.0002,.017,.0002,0])[:,None],w_[None]),-1)),'zirhli','Head',aci=60,yog=2.,kb=(0,.0035),dg=(.005,.017),**CEL); L=[]
for t,bo,rr in ((0,.115,.0120),(.55,.095,.0105),(1.05,.150,.0130),(1.55,.120,.0110),(2.05,.170,.0130),(2.6,.110,.0105)):
    for sg in ((1,-1) if t else (1,)): p=ky(np.array([sg*t]),.010,.004)[0]; L.append(diken(p,(sin(sg*t)*.45,1.,-.55+cos(t)*.25),bo,rr,egr=v3(0,.02,-.05),yassi=.5,n=6,b0=(cos(t),0,-sin(sg*t))))
M.ekle('tacdis',birlestir(L),'gumus','Head',kes=False,aci=50,yog=1.6); M.ekle('tactas',kure((0,.300,.6420),(.0135,.0150,.0070),12,8),'kor','Head',kes=False,aci=180,yog=1.4,renkler=('#1c6fc0','#dcf6ff'),guc=1.2)
# --- boyunda kalın zincir, çanlar, kopuk uç; ayaklarda pranga
DE=dict(koyu='#14161a',orta='#3a4048',acik='#a3adb8'); t=np.linspace(0,TAU,70); R=don(38); P=np.stack([sin(t)*.205,cos(t)*.185,.030*cos(2*t)],1)@don(-52).T@np.eye(3)+v3(0,.055,.345); P=np.stack([sin(t)*.200,.050-.150*cos(t),.335+.085*cos(t)],1); M.ekle('boyunzin',zincir(P,.040,34,.36),'celik',[('Body',.6),('Neck',.4)],kes=False,aci=60,yog=.8,**DE); L=[];Z=[]
for i in (2,64,10,57): q=P[i]+v3(0,-.045,.030); L.append(tasi(torna([(.001,.034),(.010,.033),(.016,.022),(.021,-.006),(.030,-.026),(.028,-.030),(.020,-.024),(.001,-.020)],14),don(18),q-v3(0,.012,0)))
M.ekle('can',birlestir(L),'gumus','Body',kes=False,aci=50,yog=1.2); q=P[35]
for sg,n_ in ((1,9),(-1,4)):
    e='.L' if sg>0 else '.R'; c=v3(sg*.139,-.50,-.050); M.ekle('pranga'+e[1],birlestir([tasi(torna([(.040,-.028),(.050,-.030),(.056,-.018),(.056,.018),(.050,.030),(.040,.028)],20),don(12),c)]),'soguk','Foot'+e,kes=False,aci=50,yog=1.2); p=c+v3(sg*.045,0,-.035); M.ekle('prangaz'+e[1],zincir(egri(np.array([p,p+v3(sg*.012,-.018*n_,-.02),p+v3(sg*.010,-.034*n_,-.05)]),30)[0],.030,n_,.36),'celik','Foot'+e,kes=False,aci=60,yog=.8,**DE)
# --- sırta saplı kargılar ve ok; uçlarında yırtık flama
L=[];U=[];FL=[]
for (x,z,d,l_) in ((.075,.04,(.38,1,.10),.66),(-.09,-.02,(-.50,1,.28),.58),(-.15,.10,(-.75,1,.5),.42)):
    p=v3(x,.13,z); d=nrm(v3(*d)); L.append(tup(np.array([p,p+d*l_*.5+v3(.004,0,.003),p+d*l_]),[.0115,.0110,.0095],8,8)); q=p+d*l_; U.append(tasi(torna([(.0095,-.02),(.014,-.015),(.014,.008),(.008,.016),(.0001,.034)],10),yoneR(d,(0,0,1))@don(90),q)); FL.append((p+d*l_*.62,p+d*l_*.96,d))
M.ekle('kargi',birlestir(L),'boynuzsu','Body',kes=False,aci=60,yog=1.,dip='#1d1610',renk='#4b392a',uc='#5e4a36',boyu=.6); M.ekle('kargiuc',birlestir(U),'gumus','Body',kes=False,aci=50,yog=1.)
BZ=dict(renk='#27466c',renk2='#0a1424',iplik='#a8bccb',camr='#10141b')
for i,(a_,b_,d) in enumerate(FL): Pq=np.linspace(b_,a_,14); D.bez('flama%d'%i,Pq,np.tile(nrm(np.cross(d,v3(0,-.3,-1))),(14,1)),.34-.05*i,'Body',ac=.02,dal=.022,kd=.7,gen=-.10,n=260,nv=26,asagi=nrm(v3(.05*(i-1),-.42,-1)),kesik=((.0,.14,.03),),tirtik=1.1,faz=i*1.7,yog=1.,mat='pelerin2',**BZ)
# --- omuzdan geriye savrulan han sancağı
M.kemik('Ortu1','Body',(0,.20,.10),(0,.18,-.40)); M.kemik('Ortu2','Ortu1',(0,.18,-.40),(0,.10,-.95)); xx=np.linspace(-.185,.185,40); P=np.stack([xx,.230-1.9*xx**2,.16-.3*np.abs(xx)],1); N0=nrm(np.stack([xx*2.6,1+0*xx,0*xx],1)); ow=lambda a,k:(lambda w1,w2:[('Body',1-w1),('Ortu1',w1*(1-w2)),('Ortu2',w1*w2)])(ss(a[:,2],.02,-.25),ss(a[:,2],-.30,-.70))
D.bez('sancak',P,N0,1.12,ow,ac=.10,sal=.05,dal=.030,kd=2.2,gen=.18,n=1500,asagi=nrm(v3(0,-.10,-1)),kesik=((-.13,.52,.030),(-.02,.36,.026),(.08,.62,.034)),tirtik=1.6,yog=1.1,amb='kartal',ay=.42,am=.150,**BZ); T_=egri(P+N0*.012,40)[0]; M.ekle('sancakb',birlestir([tup(T_,[.012],7,None),percin(T_[3:-3:6]+v3(0,.010,0),N0[3:-3:6],.013)]),'gumus','Body',kes=False,aci=60,yog=1.)
D.bitir((0,0,0),(0,.95,.45))
