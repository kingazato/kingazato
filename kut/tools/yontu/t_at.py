from temel import *
Y=ac('bozat'); B='Back'; H='Head'; KOYU,YN,AC,PT='#5a3322','#84503a','#a06a48','#1d1310'; m1=(.55,0,0)
# gövde: bozkır atı; geniş göğüs, kısa bel, dolgun sağrı
Y.elips((0,1.26,.37),(.228,.305,.345),B,YN,.10,mat=m1); Y.elips((0,1.24,-.02),(.250,.275,.47),B,YN,.10,mat=m1); Y.elips((0,1.32,-.40),(.232,.245,.31),B,YN,.10,mat=m1); Y.elips((0,1.33,-.56),(.236,.238,.225),B,YN,.10,mat=m1); Y.elips((0,1.51,.36),(.085,.085,.24),B,YN,.10,mat=m1); Y.elips((.105,1.17,.62),(.105,.15,.10),{B:.7,'Ruff':.3},YN,.09,mat=m1)
Y.tup([(0,1.36,.50),(0,1.55,.71),(0,1.75,.85),(0,1.91,.95)],lambda t:.232*(1-t)+.112,[(0,B),(.25,'Ruff'),(.8,'Ruff'),(1,H)],YN,n=9,k=.05,sx=.70,mat=m1)
# baş: elmacık, düz burun, geniş burun ucu
Y.elips((0,1.925,1.035),(.106,.122,.145),H,YN,.045,mat=m1); Y.elips((.050,1.855,1.045),(.062,.108,.100),H,YN,.05,mat=m1); Y.koni((0,1.885,1.13),(0,1.670,1.40),.088,.060,H,YN,.04,sx=.92,mat=m1); Y.elips((0,1.632,1.430),(.062,.058,.056),H,PT,.03,mat=(.5,0,0)); Y.elips((0,1.585,1.440),(.045,.028,.040),H,PT,.02,mat=(.5,0,0))
Y.koni((0,1.805,1.09),(0,1.610,1.355),.070,.042,'Jaw',YN,.035,mat=m1); Y.elips((0,1.580,1.385),(.042,.030,.045),'Jaw',PT,.025,mat=(.5,0,0)); Y.koni((.070,1.958,1.095),(.096,1.932,1.180),.030,.020,H,YN,.022,mat=m1); Y.koni((.060,1.800,1.21),(.052,1.715,1.32),.016,.012,H,YN,.03,mat=m1)
Y.elips((.094,1.905,1.166),(.021,.019,.031),H,PT,.011,op='-'); Y.elips((.040,1.640,1.466),(.011,.020,.014),H,PT,.008,op='-',rot=(0,0,.4)); Y.koni((0,1.603,1.34),(0,1.595,1.50),.007,.007,H,PT,.008,sx=5,op='-')
Y.koni((.055,2.015,.990),(.078,2.170,.995),.038,.011,H,YN,.025,sx=.8,mat=m1); Y.elips((.076,2.100,1.022),(.015,.060,.021),H,PT,.012,op='-')
toynakli(Y,'Front',.178,(1.25,.53),(.781,.48),(.403,.56),(.1,.55),[.116,.070,.058,.040,.047],YN,PT,'#1d1713',m1,(.100,.28,.175),toymat=(.35,.1,0),iri=1.62); toynakli(Y,'Hind',.178,(1.28,-.54),(.781,-.39),(.403,-.66),(.1,-.55),[.140,.076,.056,.040,.047],YN,PT,'#1d1713',m1,(.138,.30,.225),toymat=(.35,.1,0),iri=1.62); Y.koni((.178,.475,-.708),(.178,.330,-.672),.026,.030,'HindAnkle*',YN,.03,mat=m1)
Y.koni((0,1.42,-.71),(0,1.30,-.795),.050,.030,'Tail0',PT,.05,mat=m1)
# kas ve damar: uyluk oluğu, omuz çizgisi, kaburga
Y.ayrinti=lambda p,ince: .0014*np.sin(p[...,2]*25+np.sin(p[...,1]*15)*1.5)*np.sin(p[...,1]*21)*ss(.6,.9,p[...,1])
v,f,n,C,M,A,W,isim=hazir(Y,.0140,11500)
C=karis(C,ss(.72,.42,v[:,1])*.92*(np.abs(v[:,2])>.2),PT); C=karis(C,ss(-.1,-.8,n[:,1])*.45*(v[:,1]>.85)*(v[:,2]<.75),AC); C=karis(C,ss(1.38,1.56,v[:,1])*ss(.5,.2,v[:,2])*.45,KOYU); C=karis(C,ss(1.30,1.44,v[:,2]+(1.75-v[:,1])*.35)*.8*(v[:,2]>1.1),PT); C=karis(C,ss(.55,.95,n[:,2])*.18*(v[:,1]>1.)*(v[:,2]<1.),AC); C*=(A**1.05)[:,None]
G=Model(); G.kat(v,n,C,M,W,isim,f); K=Kosum(Y,v,W,isim); say=len(f)
sozgoz(G,(.0925,1.905,1.166),.0205,'#4a2410')
# yele: siyah, çoğu sağa dökülür; perçem; uzun düz kuyruk
rs=np.random.default_rng(5); boyun=bez([(0,1.60,.40),(0,1.76,.59),(0,1.945,.78),(0,2.075,.94)],40); MU,MD='#3b2b24','#0d0908'
for i in range(104):
    q=(i+rs.random())/104; p=boyun[int(q*39)]+np.array([0,-.012,0]); sg=-1 if rs.random()<.72 else 1; kd={'Ruff':1-float(ss(.6,1,q)),H:float(ss(.6,1,q))}; L=(.24+.16*rs.random())*(1-.25*q); tel(G,p+np.array([sg*.012,0,-.01]),(sg*(.75+.4*rs.random()),.34+.3*rs.random(),-.18-.25*rs.random()),L,.025,kd,(sg*.02,-.98-.22*rs.random(),-.10),MU,MD)
for i in range(11): sg=1 if i%2 else -1; tel(G,(sg*.012*(i//4),2.065,1.0),(sg*(.10+.1*rs.random()),.22,.9),.18+.07*rs.random(),.018,H,(0,-.85,.18),MU,MD)
KY=zincir([(0,'Tail0'),(.28,'Tail0'),(.55,'Tail1'),(.85,'Tail2')])
for i in range(54): # kuyruk: sağrıya yakın iner, incik ortasında biter; topuğa doğru incelir
    a=rs.uniform(-1,1); b=rs.random(); L=.80+.20*rs.random()-.16*abs(a); tel(G,(a*.026,1.375-.085*b,-.752-.036*b),(a*.24,-.10-.50*b,-.27),L*.97,.033,KY,(a*.012,-.97-.05*rs.random(),.13),MU,MD,n=9)
UZ=int(len(np.concatenate(G.f))*.93)
# koşum
R=Model(); O=Model(); AL='#d9a441'; DE='#6e1b16'; KD='#2b1510'; TAS='#3f8cff'
K.ortu(O,R,.27,-.36,1.27,1.98,puskul=('#b3231c',8,.10),n=30,R=.75); K.kusak(R,(0,1.26,.05),(1,0,0),(0,1,0),.75,.06,KD,ofs=.012,kenar=AL)
g=K.kusak(R,(0,1.40,.63),(1,0,0),(0,-.55,.83),.5,.055,KD,ofs=.022,kenar=AL,n=30); al=g[np.argmax(g[:,2])]
kd={'Ruff':.6,B:.4}; rozet(R,(0,al[1]-.005,al[2]+.006),(0,-.1,1),(0,1,0),.092,kd,'#1d3f8c',AL,TAS,.5,24,False)
for i in (3,5,10,12): K.puskul(R,g[i]+np.array([0,-.028,0]),.11,'#b3231c',AL,.013)
for i in (4,11): kure(R,g[i]+(g[i]-np.array([0,1.40,.63]))*.05,.021,AL,'Ruff',(.28,1,0,0),7,False)
K.kusak(R,(0,1.715,1.300),(1,0,0),(0,.86,.52),.24,.023,DE,ofs=.005,kal=.007,n=20,kenar=AL); K.kusak(R,(0,1.950,1.050),(1,0,0),(0,1,.35),.25,.023,DE,ofs=.007,kal=.007,n=18,kenar=AL,ac=(-.3,np.pi+.3))
for sg in (1,-1): K.serit(R,bez([(sg*.118,1.930,1.045),(sg*.112,1.825,1.165),(sg*.078,1.700,1.310)],8),.010,DE,(.5,0,0))
rozet(R,(.116,1.935,1.050),(1,.05,.15),(0,1,0),.040,H,'#1d3f8c',AL,TAS,.4,16); halka(R,(.080,1.672,1.322),(0,1,-.2),(.25,.1,1),.026,.0062,AL,H)
# alınlık: üç dövme pul ve mavi taş
for t,w in ((0,.034),(1,.029),(2,.024)): y,z=1.990-.075*t,1.120+.055*t; rozet(R,(0,y,z+.004),(0,.60,.80),(0,.80,-.60),w,H,'#1d3f8c' if t==0 else DE,AL,TAS if t==0 else None,.5,16,False,oval=.86)
for on,z in (('F',.556),('H',-.60)): ayak(K,R,.178,.33,z+(.0 if on=='F' else -.015),.09,DE,AL)
u=ust(K,-.02); print('sırt',round(u,3)); K.eyer(R,u+.070,-.02,deri='#3a1a10',ust='#7a2a1a',altin=AL,tas=TAS,en=.18)
bitirt('at',G,R,O,UZ,5200,dizgin=[.084,1.672,1.330])
