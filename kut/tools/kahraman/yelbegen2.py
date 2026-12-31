"""Yelbeğen'in Gölgesi, yeni görünüş denemesi: ayı yutan devin mezarından sızan yedi başlı hayalet. Başlarında çatlamış kemik maskeler, göğüs kafesinde zincire vurulmuş hilal, omuzlarında kaburga dikenleri,
sırtında hilal damgalı yırtık kefen, bileğinde kopuk pranga. Renkler eski modelinki (kara, mor, soluk ay). Özgün tasarım; simge hilal."""
from dev import *; from golgebas import maske
D=ac('yelbegen','yelbegen2',deg=[("def bas(H,o,R,s,kemik):","from golgebas import bas\ndef bas_eski(H,o,R,s,kemik):"),("hh=.0055,t=.02,dt=.006","hh=.0050,t=.02,dt=.005"),("(22,.150,1.02),(18,.128,.96),(12,.09,.98)","(15,.128,1.00),(11,.09,.98)"),("'bogaz0',b,'isik'","'bogaz0',b,'golgedil'"),("'bogaz'+k,bo,'isik'","'bogaz'+k,bo,'golgedil'")])
M=D.M; G=D.G; J=M.J; rs=D.rs; KE=dict(renk='#a69db6',dip='#2a2236',uc='#ece7f4',ce=.50); GU=dict(koyu='#26252f',orta='#6a6878',acik='#d8d6e6')
D.sil('sirtdiken','kaburga','iman','pelerin')
# --- kemik maskeler ve boynuzlar
HD=[('0','Head',v3(0,1.93,.170),don(4),1.42,False,.0052,1500)]+[(k,'Bas'+k+'.L',v3(*c),don(*r),s,True,.0046,850) for k,a,b,c,s,r in G['BO']]
for k,ke,o,R,s,ik,hh,n in HD:
    H=Heykel(.02); T=maske(H,o,R,s,ke); M.heykel('kmaske'+k,H,n,'kemik',hh=hh*(1.0 if k=='0' else .92),yog=1.7,dt=.004,ikiz=ik,**KE); L=[]
    for x in (1,-1):
        L.append(egriboynuz(np.array([T((x*.070,.082,-.030)),T((x*.120,.135,-.090)),T((x*.150,.215,-.120)),T((x*.120,.300,-.095)),T((x*.085,.345,-.040))]),np.array([.030,.027,.021,.012,.0008])*s,16,8)[:3]); L.append(egriboynuz(np.array([T((x*.082,.040,-.050)),T((x*.140,.050,-.120)),T((x*.165,.090,-.185))]),np.array([.020,.014,.0008])*s,9,6)[:3])
    for i in range(3): L.append(diken(T((0,.100-.012*i,-.02-.055*i)),R@v3(0,1,-.75),(.075-.014*i)*s,.012*s,n=4,yassi=.6,seg=4))
    M.ekle('kboynuz'+k,birlestir(L),'boynuzsu',ke,ikiz=ik,aci=180,yog=1.1,kes=False,boyu=.32*s,dip='#141019',renk='#3b3348',uc='#bdb2cf',halka=170.,hal=.5)
o,R,s=HD[0][2:5]; T0=lambda p:o+R@(np.asarray(p,float)*s); p=T0((0,.150,.045)); M.ekle('alinhilal',tasi(hilalgeo(.092,.022,.010,2.35,36),don(-8),p+v3(0,.055,0)),'celik','Head',aci=40,yog=1.6,kes=False,**GU); M.ekle('alintas',kure(p+v3(0,-.035,.012),(.014,.020,.012),10,8),'kor','Head',aci=180,yog=1.6,kes=False,renkler=('#6a35ff','#d9c4ff'),guc=1.3)
# --- göğüs kafesi: gerçek kaburgalar, zincire vurulmuş hilal
L=[]
for i in range(6): y=1.655-.062*i; w=.232-.010*abs(i-2)-.012*i; L.append(tup(np.array([(w*.70,y+.080,-.070),(w*1.02,y+.055,.030),(w*.98,y+.020,.130),(w*.62,y-.018,.205),(w*.20,y-.030,.224)]),np.interp(np.linspace(0,1,14),[0,.5,.9,1],[.017,.0185,.013,.006]),7,14,rb=np.interp(np.linspace(0,1,14),[0,.5,1],[.011,.012,.006])))
M.ekle('kaburga',birlestir(L),'kemik','Chest',ikiz=True,aci=180,yog=1.4,kes=False,**KE); g=tup(np.array([(0,1.700,.190),(0,1.60,.222),(0,1.47,.232),(0,1.36,.222),(0,1.300,.190)]),[.026,.024,.020,.017,.003],8,16,rb=[.012,.012,.010,.009,.003]); M.ekle('iman',g,'kemik','Chest',aci=180,yog=1.4,kes=False,**KE)
C=v3(0,1.490,.155); L=[]
for a,b_ in ((.80,(.215,1.625,.115)),(2.25,(.215,1.355,.115)),(-2.2,(-.205,1.350,.120)),(-.95,(-.215,1.600,.115)),(3.0,(.02,1.300,.150))): p=C+v3(sin(a)*.112,cos(a)*.112,.012); q=v3(*b_); L.append(zincir(np.array([p,(p+q)/2+v3(0,-.010,.012),q]),.0150,int(np.linalg.norm(p-q)/.0165)+2,.32))
M.ekle('hilalzin',birlestir(L),'soguk','Chest',aci=60,yog=1.,kes=False)
# --- omuzlarda dışa kıvrılan kaburga dikenleri, sırt omurgası
L=[]
for x,y,z,b,q in ((.33,1.800,-.045,.40,(.55,1,-.25)),(.42,1.780,.020,.32,(.9,.8,.05)),(.49,1.715,-.040,.26,(1,.35,-.25)),(.24,1.810,-.095,.33,(.2,1,-.65)),(.45,1.700,.080,.20,(.9,.45,.6))): p=v3(x,y,z); q=nrm(v3(*q)); L.append(egriboynuz(np.array([p-q*.03,p+q*b*.4,p+nrm(q+v3(-.15,.45,.10))*b*.78,p+nrm(q+v3(-.45,.85,.25))*b]),[.032,.027,.017,.0008],15,8)[:3])
M.ekle('omuzkem',birlestir(L),'kemik',[('Chest',.45),('UpperArm.L',.55)],ikiz=True,aci=180,yog=1.1,kes=False,**KE); L=[]
for i in range(7): y=1.80-.105*i; z=-.205-.012*sin(i*.9)-(.03 if i<4 else 0); L.append(diken(v3(0,y,z+.03),v3(0,.45,-1),.185-.014*i,.030,n=6,yassi=.55,seg=6,egr=v3(0,.030,0))); L.append(kure(v3(0,y,z+.035),(.045,.034,.040),10,7))
M.ekle('omurga',birlestir(L),'kemik',[('Chest',1.)],aci=180,yog=1.1,kes=False,**KE)
# --- pençeler kemikten, önkol dikenleri, kopuk pranga
PN=G['PN']; D.sil('pence'); M.ekle('pence',birlestir([tup(np.array([p-q*.02,p+q*.075*L_+v3(0,-.004,0),p+q*.165*L_+v3(-.010,-.030,.034),p+q*.225*L_+v3(-.030,-.070,.080)]),[.0165,.0145,.0095,.0006],7,11) for p,q,L_ in PN]),'boynuzsu','Hand.L',ikiz=True,aci=180,yog=1.4,kes=False,boyu=.25,dip='#1a1522',renk='#8f86a2',uc='#f4f0fa',halka=200.,hal=.25)
f0,f1=J('Forearm.L'),J('Hand.L'); d=nrm(f1-f0); Rk=yoneR(d,(0,0,1)); L=[]
for t,b in ((.10,.20),(.30,.16),(.50,.13),(.68,.10)): p=f0+(f1-f0)*t; w=nrm(v3(.55,.15,-1)-d*(v3(.55,.15,-1)@d)); L.append(diken(p+w*.045,nrm(w-d*.7),b,.020,n=6,yassi=.6,seg=6,egr=-d*.02))
M.ekle('kolkem',birlestir(L),'kemik','Forearm.L',ikiz=True,aci=180,yog=1.1,kes=False,**KE); o=f0+(f1-f0)*.84; r=.066
M.ekle('pranga',tasi(torna([(r*.9,-.034),(r*1.14,-.033),(r*1.22,-.022),(r*1.12,-.014),(r*1.12,.014),(r*1.22,.022),(r*1.14,.033),(r*.9,.034)],20),Rk@don(90),o),'soguk','Forearm.L',ikiz=True,aci=40,yog=1.3,kes=False)
for s_,b in ((1,.36),(-1,.24)): p=(o+Rk[:,0]*r*1.12)*v3(s_,1,1); M.ekle('przin%d'%s_,zincir(np.array([p,p+v3(s_*.026,-b*.45,-.012),p+v3(s_*.012,-b,0)]),.021,int(b/.0255),.32),'soguk','Forearm.L' if s_>0 else 'Forearm.R',aci=60,yog=.8,kes=False)
# --- yırtık kefen: omuz pelerini ve etek
BZ=dict(renk='#2a2240',renk2='#0a0812',iplik='#9c92b8',camr='#050408'); EW=lambda a,k:G['etekw'](a)
sw=lambda a,k:(lambda w1,w2:[('Chest',1-w1),('Etek1',w1*(1-w2)),('Etek2',w1*w2)])(ss(a[:,1],1.35,.95),ss(a[:,1],.72,.36))
t=np.linspace(1.75,4.53,64); P=np.stack([sin(t)*.385,1.735+.030*np.abs(sin(t)),cos(t)*.235-.055],1); N=np.stack([sin(t)*.7,0*t,cos(t)],1); D.bez('kefen',P,N,1.42,sw,ac=.16,sal=.05,dal=.036,kd=3.1,gen=-.10,n=2300,kesik=((-.34,.95,.040),(-.19,.55,.050),(-.05,.80,.044),(.10,.42,.050),(.24,.88,.044),(.38,.60,.040)),amb='hilal',ay=.42,am=.150,yog=1.,**BZ)
for i,(t0,t1,bo,am) in enumerate(((-.62,.62,.92,'hilal'),(.95,2.10,.86,None),(-2.10,-.95,.86,None),(2.35,3.93,.90,None))):
    P,N=yay_(t0,t1,40,.188,1.105,.84,-.006); D.bez('etk%d'%i,P,N,bo,EW,ac=.24,sal=.02,dal=.034,kd=2.1,gen=.72,n=850,kesik=((-.06,.52,.034),(.05,.36,.030),(-.12,.28,.022),(.12,.46,.026)),faz=i*1.7,yog=1.2 if i==0 else .9,**BZ,**(dict(amb=am,ay=.34,am=.080) if am else {}))
P,N=yay_(-pi,pi,61,.196,1.105,.84,-.006); M.ekle('belzin',birlestir([zincir(np.stack([P[:,0]*1.04,P[:,1]-.014*k+.010*sin(np.linspace(0,TAU*2,61)+k),P[:,2]*1.04],1)[:-1],.022,38,.33) for k in (0,1.2)]),'soguk','Hips',aci=60,yog=.8,kes=False)
kelle_(M,'belkelle',(0,1.050,.200),don(8,0,0),1.10,'Hips',480,koyu='#2a2236',renk='#b3aac2')
D.degis(golge='golge2'); D.bitir((.74,.76,.18),(0,1.97,.30))
