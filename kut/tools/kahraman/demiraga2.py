"""Demir Ağa, yeni görünüş denemesi: eriyip ayağa kalkan demir kapı. Özgün gövde (../onder/demiraga.py) uzar; sırtına yarısı kopmuş kale kapısı kemeri, göğüs kapısını tutan zincir ve kırık kilit,
belinden sarkan yanık sancak, omuzlarından inen kömürleşmiş örtü eklenir. Renkler eski modelinki (kor kızılı kara demir, soğuk dövme demir)."""
from dev import *
D=ac('demiraga','demiraga2'); M=D.M; G=D.G; J=M.J; DEM='dovme'; rs=D.rs
# --- sırtta kale kapısı kemeri: iki halka, arada parmaklık, dışa bakan sivri uçlar; sağ üstü kopmuş
O=v3(0,1.50,-.33); R=don(-7,0,0); H_=lambda a,r,z=0.:O+(np.stack(np.broadcast_arrays(sin(a)*r,cos(a)*r*1.06,z),-1))@R.T
L=[]; a=np.linspace(-2.05,1.12,44); a2=np.linspace(1.52,2.05,10)
for A_ in (a,a2): k=np.clip(np.minimum(np.arange(len(A_)),np.arange(len(A_))[::-1])/1.5,.55,1); L+=[tup(H_(A_,.64+.006*sin(A_*9)),.034*k,7,None,b0=R[:,2],rb=.026*k),tup(H_(A_,.485),.024*k,6,None,b0=R[:,2],rb=.020*k)]
M.ekle('kemerd',birlestir(L),'kapidemir','Chest',aci=45,yog=1.2,cat=1.1,kes=False); L=[]; U=[]; Pp=[]
for i,t in enumerate(np.r_[np.linspace(-1.96,1.02,13),1.62,1.90]):
    d=nrm(H_(t,1.)-H_(t,.5)); L.append(tup(np.array([H_(t,.36+.05*(i%2)),H_(t,.50),H_(t,.70)]),[.013,.0155,.0165],6,6)); b=.115+.065*(i%2)+.02*rs.rand(); U.append(diken(H_(t,.655),d,b,.026,n=4,yassi=.8,b0=R[:,2],seg=3)); U.append(diken(H_(t,.40+.05*(i%2)),-d,.075,.018,n=4,yassi=.8,b0=R[:,2],seg=3)); Pp.append(H_(t,.64,.026))
M.ekle('parmaklik',birlestir(L),'dovme','Chest',aci=50,yog=1.,kes=False); M.ekle('kemeruc',birlestir(U),'dovme','Chest',aci=35,yog=1.1,kes=False); M.ekle('kemerper',percin(np.array(Pp),np.tile(R[:,2],(len(Pp),1)),.020),'dovme','Chest',kes=False)
for t,b in ((1.12,.34),(1.52,.22),(-2.05,.30),(-1.45,.24),(2.05,.26)): p=H_(t,.64); M.ekle('kzin%.1f'%t,zincir(np.array([p,p+v3(.012*np.sign(t),-b*.5,.01),p+v3(0,-b,0)]),.030,int(b/.038),.34),'dovme','Chest',kes=False,aci=60,yog=.7)
M.ekle('kemerkol',birlestir([tup(np.array([(s*.16,1.52,-.24),(s*.20,1.56,-.33),(s*.30,1.60,-.35)]),[.030,.030,.028],8,8) for s in (1,-1)]),'dovme','Chest',kes=False,yog=.8)
# --- göğüs kapısını tutan çapraz zincir, ortasında kırık kilit
kn=lambda s,u,v,e:(lambda q:q+nrm(q*v3(1,0,1.3))*e)(v3(*[float(k) for k in G['kanat'](s)(np.float64(u),np.float64(v))])); C1=np.array([kn(1,1.,.98,.045),kn(1,.55,.80,.052),kn(1,.10,.64,.050),v3(0,1.375,.395),kn(-1,.10,.50,.050),kn(-1,.55,.30,.052),kn(-1,1.,.12,.045)]); C2=C1*v3(-1,1,1)+v3(0,.0,.022)
for i,C in enumerate((C1,C2)): M.ekle('gzin%d'%i,zincir(C,.034,30,.36),'dovme','Chest',kes=False,aci=60,yog=.9)
kl=v3(0,1.300,.425); M.ekle('kilit',birlestir([pahli((.058,.052,.024),.014,tuple(kl)),percin(np.array([kl+v3(x*.042,y*.036,.024) for x in (1,-1) for y in (1,-1)]),np.tile(v3(0,0,1),(4,1)),.009),tasi(torna([(.022,-.002),(.023,.007),(.012,.009),(.0001,.004)],14),don(90),kl+v3(0,-.004,.024))]),'dovme','Chest',aci=35,yog=2.,kes=False); a=np.linspace(-.2,pi+.55,18); M.ekle('kilithalka',tup(np.stack([kl[0]+cos(a)*.036,kl[1]+.050+sin(a)*.050,0*a+kl[2]],1),[.0115],7,None),'dovme','Chest',kes=False,yog=1.2)
# --- yanık sancak ve örtüler
BZ=dict(renk='#4a2320',renk2='#160a09',iplik='#a8744a',camr='#0b0706',yan=1.)
P,N=yay_(-.40,.40,40,.292,1.045,.86,.012); D.bez('sancak',P,N,.92,lambda a,k:D.etekw(a,k,.95,.50,.7),ac=.045,dal=.016,kd=1.6,gen=.12,n=900,kesik=((-.05,.34,.030),(.07,.20,.022),(-.10,.14,.016)),amb='tekgoz',ay=.36,am=.095,yog=1.35,**BZ)
sirtw=lambda a,k:(lambda w1,w2:[('Chest',1-w1),('Akit1',w1*(1-w2)),('Akit2',w1*w2)])(ss(a[:,1],1.50,1.15),ss(a[:,1],1.05,.60))
for s in (1,-1):
    P,N=yay_(s*1.75,s*2.95,40,.305,1.62,.80,-.03); P=P*v3(1.06,1,1); D.bez('ortu%d'%s,P,N,1.46,sirtw,ac=.17,sal=.045,dal=.030,kd=2.2,gen=.10,n=1300,kesik=((-.12,.60,.040),(.06,.44,.034),(.16,.26,.024)),faz=1.3*s,yog=.95,**BZ)
P,N=yay_(-1.2,1.2,30,.300,1.66,.9)
# --- omuz dikenleri ve bilek zinciri
U=[]
for s in (1,-1):
    for x,y,z,b,q in ((.36,1.735,.06,.20,(.55,1,.10)),(.46,1.66,.10,.16,(.95,.62,.22)),(.30,1.76,-.05,.17,(.25,1,-.2))):
        if s<0: b*=.8
        U.append(diken(v3(s*x,y,z),nrm(v3(s*q[0],q[1],q[2])),b,.030,n=4,yassi=.8,seg=4,egr=v3(-s*.02,.01,0)))
M.ekle('omuzuc',birlestir(U),'dovme','Chest',aci=35,yog=1.1,kes=False)
q=J('Hand.R'); f=J('Forearm.R'); d=nrm(q-f); Rb=yoneR(d,(0,0,1)); o=f+(q-f)*.60; M.ekle('bilekzin',birlestir([zincir(np.array([o+Rb[:,0]*sin(t)*.142+Rb[:,1]*cos(t)*.142+d*(.02*t/TAU) for t in np.linspace(0,TAU*1.96,34)]),.028,40,.34),zincir(np.array([o+v3(-.13,0,.04),o+v3(-.15,-.13,.05),o+v3(-.14,-.30,.04)]),.028,9,.34)]),'dovme','Forearm.R',kes=False,aci=60,yog=.7)
D.degis(dovme='dovme2'); D.bitir((.622,.862,.112),(0,1.86,.20))
