"""Kuzgun (uçan yoldaş), yeni görünüş denemesi: tanrıların haber kuşu. Mor mavi yansıyan kara telekler, kama kuyruk, kabarık boğaz sakalı, uzun kalın gaga; boynunda dövme tunç halka ve ışıyan taş, kanat kökünde oymalı
deri omuzluk, sol ayağında haber kılıfı. Renkler eski modelinki (kapkara, mor ve yeşilimsi mavi yansıma)."""
from kuslar import *; import bboya
MOR=dict(dip='#050509',renk='#12121c',uc='#33265c',uy=.50,uk=.75); MAV=dict(dip='#050509',renk='#10131c',uc='#1b4257',uy=.52,uk=.8)
class Kuzgun(Kus):
    def kuyruk(s,yr): # kama: orta telekler en uzun
        rs=s.rs; L=[]
        for i in range(12): u=(i-5.5)/5.5; a=np.radians(u*25); L.append(tuy(v3(u*.060,.014-.016*abs(u)+.002*(i%2),-.34),v3(sin(a),-.02,-cos(a)),(cos(a),0,sin(a)),.62-.26*abs(u)**1.25,.066,.05,.20,9,.9,rs,yr*.6))
        for i in range(11): u=(i-5)/5; a=np.radians(u*26); L.append(tuy(v3(u*.066,.040-.018*abs(u),-.27),v3(sin(a),.03,-cos(a)),(cos(a),0,sin(a)),.27-.05*abs(u),.046,.06,.2,5,1.,rs,yr*.4))
        s.M.ekle('kuyruk',birlestir(L),'telek','Tail',kes=False,aci=180,yog=1.,boy=.6,**s.T_['ana'])
K=Kuzgun('kuzgun2',61,dict(ana=dict(dip='#050508',renk='#11131b',uc='#232a52',uy=.45,uk=.75),ortu=MAV,alt=dict(dip='#0a0a10',renk='#1a1b26',uc='#2c2f4c',uy=.6,uk=.6),govde=MOR,yuz=dict(renk='#17161e',koyu='#050508')),('gagam',dict()),(dict(renk='#2a2930',koyu='#08080b'),'boynuzsu',dict(dip='#050506',renk='#15151a',uc='#3a3a44',boyu=.2)),yr=.14,iri=1.04); M=K.M; rs=K.rs
M.kemik('Kapali','Body',(.12,.10,.10),(.14,.02,-.5)) # kapalı kanat kökü: konunca görünür
M.PR[:]=[p for p in M.PR if p['ad'] not in ('gaga','altgaga')]; GG=dict(renk='#2b2c33',uc='#101116',mum='#1b1a20',z0=.70,z1=.86)
H=Heykel(.008); H.ko((0,.256,.610),(0,.262,.735),.0530,.0440,'Head',.62,1.,k=.014).ko((0,.262,.735),(0,.240,.830),.0430,.0250,'Head',.56,1.,k=.014).ko((0,.240,.830),(0,.196,.862),.0240,.0020,'Head',.62,1.,k=.014).el((0,.205,.74),(.050,.020,.115),'Head',op=-1,k=.006).ko((.0265,.262,.665),(.0225,.262,.715),.0060,.0040,'Head',op=-1,k=.004,sim=1); M.heykel('gaga',H,1200,'gagam',hh=.0046,yog=2.,**GG)
H=Heykel(.006); H.ko((0,.205,.590),(0,.203,.730),.0340,.0200,'Jaw',.72,.8,k=.012).ko((0,.203,.730),(0,.211,.828),.0200,.0040,'Jaw',.66,.8,k=.010).el((0,.226,.700),(.018,.016,.100),'Jaw',op=-1,k=.005).ko((0,.17,.50),(0,.200,.600),.054,.034,'Jaw',.95,.8,k=.02); M.heykel('altgaga',H,700,'gagam',hh=.0046,yog=1.6,**GG)
K.gozler('#a8702c','#2c1606',.0)
# gaga dibi kılları ve boğaz sakalı
L=[tuy(v3(x*(.016+.012*(i%3)),.290-.012*(i%3)+.004*rs.randn(),.632+.004*rs.randn()),v3(x*.10,-.02-.05*(i%3),1.),(1,0,.0),.075+.022*rs.rand(),.0062,.14,.3,4,1.,rs,.1) for x in (1,-1) for i in range(15)]; M.ekle('gagakil',birlestir(L),'telek','Head',kes=False,aci=180,yog=1.3,boy=.08,dip='#060609',renk='#15151d',uc='#35354a',uy=.5,uk=.6)
L=[];n=92
for i in range(n):
    u=(i+.5)/n; z=.615-.235*u; a=pi+(((i*2.399)%TAU)/pi-1)*1.18; c=v3(0,np.interp(z,[.30,.51,.60],[.07,.215,.235]),z); r=np.interp(z,[.30,.51,.60],[.120,.080,.050]); q=v3(sin(a),cos(a),0); p=c+q*r; d=nrm(v3(sin(a)*.38,-1.,-.35-.35*u)); L.append(tuy(p,d,np.cross(d,nrm(q)),(.085+.075*sin(u*pi))*(1+.15*rs.randn()),.0125,-.12,.3,5,1.,rs,.15))
M.ekle('sakal',birlestir(L),'telek',[('Neck',.7),('Body',.3)],kes=False,aci=180,yog=1.,boy=.13,dip='#050509',renk='#14141f',uc='#4a3c80',uy=.55,uk=.75); K.yele(70,.15,MOR,z=(.34,.50),gen=.022)
K.ustune('boyuntuy','beden',7000,lambda p:np.interp(p[2],[-.1,.2,.5],[.14,.11,.08]),.27,lambda p:v3(p[0]*.5,-.14,-1.),lambda c:(c[:,2]>-.15)&(c[:,1]>-.20),.14,MOR)
# kapalı kanat: gövdeye yatmış üç sıra örtü, kuyruğa uzanan uçma tüyleri
G={0:[],1:[],2:[]}; oz=lambda z:np.interp(z,[-.45,-.25,0,.15,.28],[.075,.140,.212,.222,.185])
for i in range(13): t=i/12; L0=.92-.44*t; p=v3(oz(.02-.12*t)+.020,.100-.150*t,.02-.12*t); e=v3(.045+.012*(1-t),.060-.030*t,p[2]-L0); d=nrm(e-p); G[0].append(tuy(p,d,np.cross(d,nrm(v3(1,.25,0))),L0,.060,.015,.20,8,.9,rs,.06))
for r in range(5):
    for i in range(9): t=(i+.5*(r%2))/9; z=.02+.055*r; y=.125-.235*t; p=v3((oz(z)+.026+.007*(4-r)*.6)*np.sqrt(max(.1,1-((y)/.24)**2)),y,z); d=nrm(v3(-.10,-.05,-1.)); G[1 if r<2 else 2].append(tuy(p,d,np.cross(d,nrm(v3(1,y*3.5,.05))),.27-.030*r,.050-.004*r,.07,.24,5,1.,rs,.08))
yon_=lambda g:(g[0],g[1] if np.cross(g[0][g[1][:,1]]-g[0][g[1][:,0]],g[0][g[1][:,2]]-g[0][g[1][:,0]]).sum(0)[0]>0 else g[1][:,::-1],g[2])
for k,mt in ((0,K.T_['ana']),(1,MAV),(2,MOR)): g=birlestir([yon_(q) for q in G[k]]); m=birlestir([(q[0]*[-1,1,1],q[1][:,::-1],q[2]) for q in [g]]); M.ekle('kapali%d'%k,birlestir([g,m]),'telek','Kapali',kes=False,aci=180,yog=1.,boy=.3,aomin=.4,**mt)
# --- boyunda dövme tunç halka, önünde ışıyan taş
def halka_(ad,c,R,r,kal,kemik,mat='bronz',n=44,bur=7,**k): a=np.linspace(0,TAU,n+1); P=np.stack([sin(a)*r,cos(a)*r,0*a],1)@np.asarray(R).T+c; M.ekle(ad,tup(P,[kal],8,None,kapak=False),mat,kemik,kes=False,aci=180,yog=1.6,**k)
c=v3(0,.095,.345); R=don(-38); halka_('halka',c,R,.168,.0150,[('Neck',.6),('Body',.4)]); halka_('halka2',c+R@v3(0,0,.020),R,.160,.0075,[('Neck',.6),('Body',.4)],'altin'); halka_('halka3',c-R@v3(0,0,.020),R,.166,.0075,[('Neck',.6),('Body',.4)],'altin')
p=c+R@v3(0,-.172,.004); n_=nrm(v3(0,-.55,.84)); Rn=yoneR(n_,(0,1,0)); W=[('Neck',.6),('Body',.4)]
M.ekle('tasyuva',tasi(torna([(.001,-.006),(.050,-.006),(.056,.0),(.056,.010),(.050,.016),(.043,.014),(.040,.008),(.001,.008)],28),Rn@don(90),p+n_*.006),'bronz',W,kes=False,aci=40,yog=2.); M.ekle('tas',tasi(kure((0,0,0),(.038,.038,.022),18,10),Rn,p+n_*.014),'kristal',W,kes=False,aci=180,yog=2.,ic='#dcd0ff',dis='#5a3fd0',guc=.75)
for i,x in enumerate((-.086,.086)): q=c+R@v3(x,-.146,.004); M.ekle('tasyan%d'%i,tasi(kure((0,0,0),(.017,.017,.011),12,8),yoneR(nrm(v3(x*6,-.5,.8)),(0,1,0)),q+nrm(v3(x*4,-.4,.7))*.016),'kristal',W,kes=False,aci=180,yog=1.6,ic='#dcd0ff',dis='#5a3fd0',guc=.5)
L=[diken(p+R@v3(x,-.050+.014*abs(x)/.03,0),v3(x*2.,-1,.35),.075-.012*abs(x)/.03,.0085,yassi=.5,n=5,egr=(0,.008,.012)) for x in (-.032,0,.032)]; M.ekle('pencekolye',birlestir(L),'kemik',W,kes=False,aci=180,yog=1.6,renk='#cdbd9a',dip='#5a4a36')
# --- ayak: haber kılıfı (sol), tunç halkalar
for s_,e in ((1,'L'),(-1,'R')):
    a_,b_=v3(s_*.135,-.36,-.095),v3(s_*.140,-.620,-.020); d=nrm(b_-a_); R=yoneR(d)
    for j,t in enumerate((.22,.60)): M.ekle('bacakh%s%d'%(e,j),tasi(torna([(.036,-.012),(.045,-.012),(.048,0),(.045,.012),(.036,.012)],18),R@don(90),a_*(1-t)+b_*t),'bronz','Foot.'+e,kes=False,aci=50,yog=1.4)
    if s_>0: q=a_*.59+b_*.41+v3(.012,.002,.052); M.ekle('kilif',tasi(torna([(.0001,-.072),(.018,-.072),(.024,-.066),(.024,-.050),(.021,-.048),(.021,.048),(.024,.050),(.024,.066),(.018,.072),(.0001,.072)],18),R@don(90),q),'bronz','Foot.L',kes=False,aci=40,yog=1.8); M.ekle('muhur',tasi(kure((0,0,0),(.011,.011,.008),10,6),yoneR((0,0,1)),q+v3(0,0,.023)),'kristal','Foot.L',kes=False,aci=180,yog=1.6,ic='#dcd0ff',dis='#5a3fd0',guc=.45)
K.bitir((0,0,0),(0,.95,.45))
