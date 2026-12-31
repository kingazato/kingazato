"""Yelbeğen, yeni görünüş denemesi: Ay'ı yutan yedi başlı dev. Özgün gövde (../onder/yutan.py) kalır; gözleri çukura çekilir, boyunlarına zincirli demir tasmalar, omuzlarına ayı postu, sağ omzuna canavar kafatası,
karnındaki Ay'ın çevresine deri dikişler, belinden hilal damgalı yırtık bez eklenir. Renkler eski modelinki (morumsu külrengi, soluk ay, eski demir)."""
from dev import *
D=ac('yutan','yutan2'); M=D.M; G=D.G; J=M.J; rs=D.rs; AY=G['AY']
D.goz(.78,.0045,'devderi',ust=.22,alt=-.55,eg=.42)
DE=dict(koyu='#15151b',orta='#3a3b45',acik='#9a9dab')
# --- boyun tasmaları
def tasma(ad,o,d,r,ke,ikiz=False,di=8,b=.055,h=.030):
    R=yoneR(nrm(d),(0,0,1)); T=R@don(90); M.ekle('tasma'+ad,tasi(torna([(r*.93,-h),(r*1.04,-h*1.05),(r*1.07,-h*.6),(r*1.03,-h*.45),(r*1.03,h*.45),(r*1.07,h*.6),(r*1.04,h*1.05),(r*.93,h)],26),T,o),'pas',ke,aci=40,yog=1.1,ikiz=ikiz,kes=False)
    a=np.arange(di)*TAU/di+.2; M.ekle('tasmad'+ad,birlestir([diken(np.asarray(o)+T@v3(sin(t)*r*1.0,0,cos(t)*r*1.0),T@v3(sin(t),.12,cos(t)),b,.0135,n=5,yassi=1.,seg=3) for t in a]),'celik',ke,aci=40,yog=.8,ikiz=ikiz,kes=False,**DE)
for (k,a,b,c,s,_),r in zip(G['BO'],(.118,.112,.112)):
    a,b=v3(*a),v3(*b); m=(a+b)/2+v3(.03,.02,-.05); p=m*.45+b*.55; tasma(k,p,b-m,r,'Boy'+k+'.L',True); e=v3(*{'1':(.17,1.60,.13),'2':(.36,1.62,.10),'3':(.10,1.66,.14)}[k]); q=p+v3(.0,-.02,r*1.02); M.ekle('tzin'+k,zincir(np.array([q,(q+e)/2+v3(0,-.055,.045),e]),.030,int(np.linalg.norm(q-e)/.036)+3,.34),'celik',[('Chest',.55),('Boy'+k+'.L',.45)],ikiz=True,kes=False,aci=60,yog=.6,**DE)
tasma('0',v3(0,1.775,.045),v3(0,.93,.42),.178,'Head',di=11,b=.075,h=.040)
# --- omuzlarda ayı postu: öne iki yana, arkada uzun
m=lambda v:(v[:,1]>1.47+.10*ss(v[:,2],-.02,.16)-.22*ss(v[:,2],-.10,-.26))&(np.abs(v[:,0])<.60)&(v[:,1]>1.16)&~((np.abs(v[:,0])<.13)&(v[:,2]>.0))&(np.linalg.norm(v-G['K0'],axis=1)>.315)
TUY=dict(dip='#0d0a0d',renk='#2b2124',uc='#6a5650',kok=.15,tel=18.); D.post('post_','beden',m,.022,1150,(.12,.22),(.017,.026),lambda P,N:nrm(np.stack([P[:,0]*1.1,np.full(len(P),-.75),P[:,2]*1.2+.02],1)),TUY,dict(dip='#0d0a0d',renk='#1c1517',uc='#2f2527',kok=0.,tel=14.),sark=.40,egr=-.014,kab=(.22,.22),da=.16)
# --- sağ omuzda canavar kafatası: iki uzun boynuzlu
o=v3(-.560,1.735,.010); R=yoneR(nrm(v3(-.62,.10,.78)),(0,1,0)); s=2.25; H=Heykel(.02); T=lambda q:o+R@(np.asarray(q,float)*s); W_='UpperArm.R'
E=lambda c,r,op=1,k=.018,b=0:H._ek(0,T(c),R,np.asarray(r)*s,W_,k*s,op,0,b)
E((0,.012,-.010),(.068,.056,.075)); E((0,-.010,.075),(.044,.034,.070)); E((0,-.018,.130),(.034,.026,.040)); [E((x*.047,.022,.040),(.026,.012,.030)) for x in (1,-1)]; [E((x*.038,.004,.058),(.021,.017,.024),-1,.006,1) for x in (1,-1)]; [E((x*.013,-.004,.165),(.009,.010,.018),-1,.004,1) for x in (1,-1)]
M.heykel('omuzkelle',H,1100,'kemik',hh=.0085,yog=1.5,dt=.006,koyu='#4f3d2c',renk='#cdbb95')
M.ekle('omuzboynuz',birlestir([tup(np.array([T((x*.055,.035,-.02)),T((x*.115,.075,-.03)),T((x*.150,.135,.0)),T((x*.135,.190,.045))]),np.interp(np.linspace(0,1,18),[0,.2,1],[.050,.043,.003]),9,18) for x in (1,-1)]+[boynuz([T((x*(.012+.012*i),-.030,.150-.022*i)),T((x*(.013+.013*i),-.060,.156-.022*i))],[.013,.001],5,3) for x in (1,-1) for i in range(3)]),'devdis',W_,kes=False,aci=60,yog=1.)
# --- Ay'ın çevresinde dikişler
b=D.p('beden'); Tk=cKDTree(b['V']); Nb=vnor(b['V'],b['F']); C=v3(0,1.09,0); L=[]; L2=[]
def yuz(d,ph): # karnın yüzeyi: Ay'ın merkezinden çıkan ışına en yakın köşe
    r=nrm(v3(0,0,1)*cos(ph)+d*sin(ph)); q=b['V']-AY; s=q@r; e=np.linalg.norm(q-s[:,None]*r,axis=1)+(s<.1)*9; j=np.argsort(e)[:4]; w=1/(e[j]+1e-3); w/=w.sum(); return AY+r*(s[j]*w).sum(),nrm((Nb[j]*w[:,None]).sum(0))
for i,t in enumerate(np.linspace(0,TAU,15)[:-1]+.1):
    d=v3(sin(t),cos(t),0); w=nrm(v3(cos(t),-sin(t),0)); P=[]
    for ph,e in ((.56,-.006),(.59,.012),(.66,.017),(.73,.012),(.76,-.006)): p,n=yuz(nrm(d+w*(ph-.66)*(.35*(-1)**(i//2))),ph); P.append(p+n*e)
    L.append(tup(np.array(P),[.0085,.0105,.0105,.0105,.0085],6,10)); 
    for k in (0,-1): p=P[k]; L2.append(kure(p,(.014,.014,.014),8,6))
M.ekle('dikis',birlestir(L),'deri','Karin',kes=False,aci=180,yog=1.2,koyu='#0d0806',renk='#33231a',acik='#7a5c42'); M.ekle('dikisd',birlestir(L2),'celik','Karin',kes=False,aci=60,yog=.9,**DE)
# --- hilal taç ve kulaklara halka
T0=G['T0']; p=T0((0,.118,.075)); M.ekle('alinhilal',tasi(hilalgeo(.115,.026,.011,2.35,40),don(-6),p+v3(0,.075,.045)),'celik','Head',aci=30,yog=1.4,kes=False,koyu='#4a4a52',orta='#8f909c',acik='#e6e8f2')
cb=np.array([T0((sin(a)*.106,.074+.012*cos(a),cos(a)*.118-.022)) for a in np.linspace(0,TAU,37)]); M.ekle('tacb',tup(cb,[.014],6,None,b0=(0,1,0),rb=[.027]),'pas','Head',aci=50,yog=1.2,kes=False); c=cb.mean(0); M.ekle('tacd',birlestir([diken(q,nrm((q-c)*v3(.8,0,.8)+v3(0,.13,0)),.10 if i%2 else .065,.013,n=4,yassi=.7,seg=3) for i,q in enumerate(cb[:-1:3])]),'celik','Head',kes=False,aci=40,yog=.9,**DE)
# --- yırtık bez: önde ve yanlarda
BZ=dict(renk='#3b3148',renk2='#120e17',iplik='#8d86a0',camr='#0d0a0c'); kus=G['kus']
for i,(t0,t1,bo,am) in enumerate(((-.44,.44,.70,'hilal'),(2.55,3.75,.72,None),(1.05,1.75,.55,None),(-1.75,-1.05,.55,None))):
    t=np.linspace(t0,t1,40); P=np.array([kus(q) for q in t])*(v3(1.10,1,1.12) if i==0 else v3(1.17,1,1.18))+v3(0,-.004,0); N=np.stack([sin(t),0*t,cos(t)],1); D.bez('bez%d'%i,P,N,bo,lambda a,k:D.etekw(a,k,.88,.50,.75),ac=.05,dal=.020,kd=1.8,gen=.06,n=800 if i<2 else 500,kesik=((-.06,.30,.032),(.09,.20,.024)),faz=i*1.4,yog=1.25 if i==0 else .9,**BZ,**(dict(amb=am,ay=.30,am=.10) if am else {}))
D.degis(devderi='devderi2',devgoz='cukurgoz'); D.bitir((.755,.785,.118),(0,2.005,.31))
