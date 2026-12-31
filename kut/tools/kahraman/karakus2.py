"""Karakuş, yeni görünüş denemesi: savaş meydanlarını izleyen leş kuşu. Mürekkep karası yırtık telekler, kızgın kor renginde ibik ve kanat uçları, başında kemik alınlık, göğsünde dişlerden ve parmak kemiklerinden kolye,
kanat önünde kaburga kemikleri, sırtında saplı oklar, ayağında kopuk pranga, pençesinde kafatası. Renkler eski modelinki (kara mor, kızıl turuncu)."""
from kuslar import *
GOV=dict(dip='#050407',renk='#15121b',uc='#352c44',uy=.55,uk=.7); K=Kus('karakus2',41,dict(ana=dict(dip='#060509',renk='#14111a',uc='#8a2412',uy=.80,uk=.85),ortu=dict(dip='#060509',renk='#1a1622',uc='#463a58',uy=.60,uk=.7),alt=dict(dip='#0a080d',renk='#241d2c',uc='#5a2018',uy=.66,uk=.7),govde=GOV,yuz=dict(renk='#5a2a22',koyu='#140808')),('gagam',dict(renk='#4a4238',uc='#0c0a0a',mum='#7a2a18')),(dict(renk='#5a4a44',koyu='#120d0d'),'boynuzsu',dict(dip='#0a0808',renk='#1e1a1c',uc='#7a7068',boyu=.2)),yr=.42,iri=.98); M=K.M; rs=K.rs
KOR=dict(dip='#2a0705',renk='#a82a0e',uc='#ffa03a',uy=.45,uk=.85); KEM=dict(renk='#b3a384',dip='#4a3c2c'); GEZ=dict(koyu='#2e2219',renk='#ad9a76')
K.gozler('#ffe27a','#e03a08',1.5); K.yele(120,.24,dict(dip='#060509',renk='#1a1622',uc='#7a2414',uy=.62,uk=.8),gen=.018); K.tepelik(9,.27,KOR); D=K
# --- kemik alınlık: bir başka kuşun kafatası, kaşlarda ufak boynuzlar
H=Heykel(.008); H.el((0,.320,.575),(.056,.028,.072),'Head',k=.012).ko((0,.312,.625),(0,.286,.700),.030,.020,'Head',1.1,.7,k=.014).ko((.030,.324,.632),(.066,.312,.560),.015,.012,'Head',k=.008,sim=1).ko((.060,.312,.560),(.070,.268,.505),.012,.007,'Head',k=.008,sim=1).el((0,.290,.560),(.054,.034,.085),'Head',op=-1,k=.004); M.heykel('kemikalin',H,900,'kemik',hh=.0044,yog=1.7,dt=.003,**GEZ)
L=[boynuz([(s*x,y,z),(s*(x+.022),y+.032,z-.030),(s*(x+.030),y+.060,z-.085),(s*(x+.018),y+.075,z-.130)][:4],[r,r*.86,r*.55,.0008],7,10)[:3] for s in (1,-1) for x,y,z,r in ((.046,.326,.585,.0125),(.058,.312,.548,.0090))]; M.ekle('kasboynuz',birlestir(L),'boynuzsu','Head',kes=False,aci=180,yog=1.6,dip='#1a1210',renk='#3a2c24',uc='#a8987a',boyu=.14,halka=280.,hal=.3)
# --- kolye: diş, pençe ve üç küçük kafatası
t=np.linspace(0,TAU,64); P=np.stack([sin(t)*.205,.045-.155*cos(t),.335+.090*cos(t)],1); M.ekle('kolyeip',tup(P,[.0095],7,None),'kosele',[('Body',.6),('Neck',.4)],kes=False,kenar=0,yog=1.,renk='#3a1a12',renk2='#120706'); L=[]
for i in (4,7,10,13,16,60,57,54,51,48,2,62): p=P[i]; L.append(diken(p,v3(p[0]*1.2,-1,.55),.085+.030*rs.rand(),.0125,yassi=.75,n=5,egr=(0,.01,.02)))
M.ekle('kolyedis',birlestir(L),'kemik','Body',kes=False,aci=180,yog=1.3,**KEM)
for i,(k,s_) in enumerate(((0,.86),(5,.62),(59,.62))): p=P[k]; kelle_(M,'kolyekelle%d'%i,p+v3(0,-.070*s_,.045),don(22,np.degrees(np.arctan2(p[0],.25))),s_,'Body',420,**GEZ)
# --- kanat önü: bağlanmış kaburga ve kol kemikleri
L=[];X=np.linspace(.20,1.40,11); LX=[]
for i,x in enumerate(X): r=kanatr(x)-.012; a=np.linspace(-1.5,1.35,9); L.append(tup(np.stack([x+.030*sin(a*1.1+i),.100+r*sin(a)*1.02,K.kz(x)-.020+r*cos(a)*1.10],1),[.0050,.0100,.0110,.0105,.0100,.0105,.0110,.0090,.0030],7,14)); LX.append(x)
M.ekle('kanatkaburga',birlestir(L),'kemik',[(k,np.concatenate([np.full(len(q[0]),float(kanatw(np.array([x]))[j][1][0])) for q,x in zip(L,LX)])) for j,k in enumerate(('Wing1.L','Wing2.L','Wing3.L'))],ikiz=True,kes=False,aci=180,yog=1.1,**KEM)
xx=np.linspace(.16,1.46,30); g=tup(np.stack([xx,.100+0*xx,K.kz(xx)-.020+kanatr(xx)*1.08],1),[.0085],7,None); M.ekle('kanatip',g,'kosele',kanatw(g[0][:,0]),ikiz=True,kes=False,kenar=0,yog=.9,renk='#4a2016',renk2='#160806')
kanatdiken(K,((.30,.13,.0150),(.68,.19,.0180),(1.28,.17,.0160)),'boynuzsu',dip='#1a1210',renk='#3a2c24',uc='#a8987a',boyu=.2)
# --- omuzda ve kuyruk sokumunda kor renkli kabarık tüy
L=[]
for i in range(26): a=(i/25-.5)*2.6; p=v3(sin(a)*.150,.150+.030*cos(a),.02+.10*cos(a*.8)-.03*rs.rand()); d=nrm(v3(sin(a)*.7,.42,-1.)); L.append(tuy(p,d,np.cross(d,v3(0,1,0)),.19+.05*rs.rand(),.020,-.08,.3,5,1.,rs,.2))
M.ekle('sirttuy',birlestir(L),'telek','Body',kes=False,aci=180,yog=.9,boy=.2,**KOR)
saplanan(K,((.09,.10,(.45,1,-.25),.44),(-.06,-.06,(-.35,1,-.55),.40),(-.13,.12,(-.9,1,.2),.33)),('#9a8f7a','#5a1712')); pranga(K,1,7)
# --- sol pençede kafatası, sağ pençede kopuk sancak parçası
kelle_(M,'pencekelle',v3(-.155,-.640,.125),don(14,-24,10),.90,'Foot.R',700,**GEZ)
D.bitir((0,0,0),(0,.95,.45))
