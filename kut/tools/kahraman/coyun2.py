"""Çoyun Kulak, yeni görünüş denemesi: kulağı dökme demirden alt dünya devi. Özgün gövde (../onder/coyun.py) kalır; gözleri çukura çekilir, alnına demir dikenli çember, sağ omzuna kurt postu ve kafesli çengel,
sol koluna döküm kolluk, sırtına yanık deri örtü, belinden tamgalı deri önlük ve iri dikenler eklenir. Renkler eski modelinki (toprak ten, kara döküm, köz)."""
from dev import *
D=ac('coyun','coyun2',(("M.kemik('UpperArm.L'","M.kemik('Ortu1','Chest',(0,1.55,-.33),(0,1.05,-.42)); M.kemik('Ortu2','Ortu1',(0,1.05,-.42),(0,.40,-.50)); M.kemik('UpperArm.L'"),)); M=D.M; G=D.G; J=M.J; rs=D.rs; T=G['T']; W_=G['W_']; RS=G['RS']
D.goz(.76,.0050,'coyunderi',ust=.18,alt=-.50,eg=.46)
# --- alın çemberine dikenler, yanaklara demir çene kayışı
cb=np.array(G['cb']); c=cb.mean(0); L=[]
for i,q in enumerate(cb[:-1:2]):
    t=i*TAU/16; on=np.clip(cos(t),0,1); L.append(diken(q+v3(0,.012,0),nrm((q-c)*v3(1,0,1)*1.1+v3(0,.16,0)),.085+.085*on**2+.03*(i%2),.020,n=5,yassi=.8,seg=4,egr=v3(0,.02,-.02)))
M.ekle('tacdiken',birlestir(L),'dokum','Head',kes=False,aci=40,yog=1.1,parlak=1)
# --- sağ omuz ve sırtın üstü: kurt postu
m=lambda v:(v[:,1]>1.50+.10*ss(v[:,2],.0,.16)-.16*ss(v[:,2],-.12,-.26))&(v[:,0]<.24)&(v[:,0]>-.64)&~((np.abs(v[:,0])<.15)&(v[:,2]>.02))
TUY=dict(dip='#0e0b09',renk='#3a2f28',uc='#8a7562',kok=.15,tel=18.); D.post('post_','beden',m,.024,950,(.12,.22),(.017,.026),lambda P,N:nrm(np.stack([P[:,0]*1.1-.05,np.full(len(P),-.75),P[:,2]*1.2+.02],1)),TUY,dict(dip='#0e0b09',renk='#231c17',uc='#3a3029',kok=0.,tel=14.),sark=.40,egr=-.014,kab=(.22,.22),da=.16)
# --- sırtta kanca kemer: iki eğri demir boynuz, ucunda boş kafes ve zincir
kf=G['kafes']; L=[]; Z=[]
for s,h,x in ((1,.62,.40),(-1,.72,.46)):
    P=np.array([(s*.14,1.42,-.30),(s*.24,1.62,-.42),(s*.42,1.62+h*.45,-.46),(s*.60,1.62+h*.80,-.34),(s*.74,1.62+h*.82,-.16),(s*.78,1.62+h*.66,-.08)]); n=30; L.append(tup(P,np.interp(np.linspace(0,1,n),[0,.15,.8,1],[.052,.044,.026,.006]),8,n)); 
    for t in (.34,.50,.66): q=egri(P,41)[0][int(t*40)]; L.append(diken(q,nrm(v3(s*.7,.7,-.25)),.10,.024,n=5,yassi=.8,seg=3))
    e=egri(P,41)[0][37]; b=.17+.05*(s<0); M.ekle('kzin_%d'%s,zincir(np.array([e,e+v3(.006,-b*.5,0),e+v3(0,-b,0)]),.022,int(b/.026),.34),'dokum','Chest',kes=False,aci=60,yog=.6,parlak=1); Z.append(kf(e+v3(0,-b-.14,0),1.55,1,2 if s>0 else 5))
M.ekle('kanca',birlestir(L),'dokum','Chest',aci=50,yog=1.1,kes=False,kor=.6); M.ekle('kafesust',birlestir(Z),'dokum','Chest',aci=50,yog=.8,kes=False,parlak=1)
# --- sol kolda döküm kolluk
A,B=v3(.700,1.13,.018),v3(.752,.945,.066); ax=nrm(B-A); D.sil('halatkol'); M.ekle('kollukL',silindir(A,B,[(.112,-.05),(.146,-.05),(.152,.03),(.136,.10),(.126,.5),(.118,.88),(.132,.93),(.130,1.02),(.100,1.02)],24,ust=(0,0,1)),'dokum','Forearm.L',aci=45,yog=1.2,kor=.5); R=yoneR(ax,(0,0,1)); L=[]
for i,t in enumerate((.18,.45,.72)): q=A+(B-A)*t; [L.append(diken(q+R@v3(cos(w),sin(w),0)*.115,nrm(R@v3(cos(w),sin(w),-.45)),.105-.018*i,.021,n=5,yassi=.8,seg=3)) for w in ((.0,.9,-.9) if R[0,0]>0 else (pi,pi+.9,pi-.9))]
M.ekle('kollukd',birlestir(L),'dokum','Forearm.L',aci=40,yog=1.,kes=False,parlak=1); [M.ekle('kollukLp%d'%i,halka_percin(A+(B-A)*t,ax,r,12,.0125),'dokum','Forearm.L',kes=False,parlak=1) for i,(t,r) in enumerate(((.0,.150),(.975,.131)))]
# --- yanık deri örtü ve önlük
BZ=dict(renk='#54402f',renk2='#1a120c',iplik='#a07a4e',camr='#0b0806',yan=.8); sw=lambda a,k:(lambda w1,w2:[('Chest',1-w1),('Ortu1',w1*(1-w2)),('Ortu2',w1*w2)])(ss(a[:,1],1.48,1.12),ss(a[:,1],1.05,.62))
P,N=yay_(2.05,4.23,56,.40,1.50,.76,-.055); D.bez('ortu',P,N,1.34,sw,ac=.10,sal=.02,dal=.034,kd=3.4,gen=.04,n=2000,kesik=((-.34,.50,.040),(-.10,.66,.036),(.14,.38,.034),(.36,.56,.042)),yog=1.05,**BZ)
kus=G['kus']; t=np.linspace(-.50,.50,40); D.bez('onluk',np.array([kus(q) for q in t])*v3(1.05,1,1.05)+v3(0,.012,0),np.stack([sin(t),0*t,cos(t)],1),.80,lambda a,k:D.etekw(a,k,.90,.52,.75),ac=.09,dal=.018,kd=1.5,gen=.10,n=900,kesik=((-.09,.24,.030),(.08,.30,.030)),amb='disli',ay=.36,am=.105,yog=1.3,**{**BZ,'renk':'#6a4c34'})
M.ekle('kusakd',birlestir([diken(kus(q)*v3(1.05,1,1.06),nrm(v3(sin(q),-.15,cos(q))),.10,.024,n=5,yassi=.8,seg=3) for q in (.78,1.32,-.78,-1.32,2.1,-2.1)]),'dokum','Hips',kes=False,aci=40,yog=1.,parlak=1)
# --- balyoz: iki yüzüne dövülmüş dişler
L=[]
for s in (1,-1):
    for x,z in ((.055,.055),(-.055,.055),(.055,-.055),(-.055,-.055),(0,0)): L.append(diken(W_((x,s*.262,.90+z)),RS@v3(0,s,0),.085 if x else .12,.030,n=4,yassi=1.,seg=2))
M.ekle('balyozd',birlestir(L),'dokum','Hand.R',kes=False,aci=30,yog=1.,parlak=.8)
D.degis(coyunderi='coyunderi2',coyungoz='cukurgoz'); D.bitir((.775,.775,.125),tuple(T((0,.027,.10))))
