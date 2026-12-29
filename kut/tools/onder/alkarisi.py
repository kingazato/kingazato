"""Al Karısı: al yazmalı, bakır tırnaklı, saçı yere inen ak yüzlü kadın. Beden MakeHuman CC0 (kadin.py); giysi, saç, tırnak, kemik kafes burada örülür."""
from arac import *; from scipy.spatial import cKDTree
M=Model('alkarisi'); r_=np.random.RandomState(6); G=np.load(os.environ['CIKTI']+'/kadin.npz'); V,F=G['V'].copy(),G['F']; Jk=lambda k:G['j_'+k].copy()
V=V-[0,0,.045]; JJ={k:Jk(k)-[0,0,.045] for k in ('neck','head','head-2','l-shoulder','l-elbow','l-hand','l-finger-1-4','l-finger-2-4','l-finger-3-4','l-finger-4-4','l-finger-5-4','l-finger-3-1','l-eye')}
# kollar uzatılır: omuzdan dışa, dizlere yaklaşan kollar
sh,el,ha=JJ['l-shoulder'],JJ['l-elbow'],JJ['l-hand']; ax=np.abs(V[:,0]); q=np.c_[ax,V[:,1:]]; d1=nrm(ha-sh); t=((q-sh)@d1); uz=ss(t,.03,.30)*(ax>.13)*t*.30
ek=lambda P:P+d1*(ss((P-sh)@d1,.03,.30)*((P-sh)@d1)*.30); V=V+np.c_[np.sign(V[:,0])*d1[0]*uz,d1[1]*uz,d1[2]*uz]; el,ha=ek(el),ek(ha); FU=[ek(JJ[f'l-finger-{i}-4']) for i in range(1,6)]; fk=ek(JJ['l-finger-3-1'])
KY=1.10; V[:,1]*=1; hy=JJ['head'][1]
M.kemik('Hips',None,(0,1.0,0),(0,1.17,0)); M.kemik('Chest','Hips',(0,1.17,0),(0,1.52,0)); M.kemik('Head','Chest',(0,1.60,.02),(0,1.86,.05))
M.kemik('UpperArm.L','Chest',sh,el,1); M.kemik('Forearm.L','UpperArm.L',el,ha,1); M.kemik('Hand.L','Forearm.L',ha,fk,1)
M.kemik('Etek1','Hips',(0,.94,0),(0,.50,0)); M.kemik('Etek2','Etek1',(0,.50,0),(0,.04,0)); M.kemik('Sac1','Head',(0,1.62,-.10),(0,1.10,-.20)); M.kemik('Sac2','Sac1',(0,1.10,-.20),(0,.35,-.26)); M.kemik('Kafes','Hips',(.27,.98,.02),(.31,.55,.05)); M.kemik('Yen.L','Forearm.L',(el+ha)/2,(el+ha)/2+v3(.03,-.34,-.05),1)
J=M.J
# --- ten: baş ve kollar (etek altı atılır)
t3=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); t3=t3[(G['gor']>=3)|(V[t3].mean(1)[:,1]<1.6)]; t3=t3[(t3[:,0]!=t3[:,2])&(t3[:,1]!=t3[:,2])]; ct=V[t3].mean(1); bas=ct[:,1]>1.555; ust=~bas&(((ct[:,1]>1.36)|((np.abs(ct[:,0])>.20)&(ct[:,1]>1.10)))|((np.abs(ct[:,0])>.30)&(ct[:,1]>.6)))
def sade(m,n,ad,yog,kem,ikiz=False):
    f=t3[m]; u,i=np.unique(f,return_inverse=True); v,g=fast_simplification.simplify(V[u].astype('f4'),i.reshape(-1,3).astype('i4'),target_count=n,agg=2); v=v.astype(float); fn=np.cross(v[g[:,1]]-v[g[:,0]],v[g[:,2]]-v[g[:,0]]); M.ekle(ad,(v,g.astype(int)),'ten',M.oto(v,kem,.03),aci=180,yog=yog,kes=False); return v
sade(bas&(ct[:,2]>-.30),4200,'yuz',2.1,['Chest','Head']); sade(ust,2600,'kollar',.95,['Chest','UpperArm.L','Forearm.L','Hand.L','UpperArm.R','Forearm.R','Hand.R'])
e=JJ['l-eye']; EK=1.0; M.ekle('goz',birlestir([kure((s*e[0],e[1],e[2]-.002),(.0155,.0155,.0155),12,8) for s in (1,-1)]),'algoz','Head',kes=False,yog=2.4,g0=e)
# bakır tırnaklar
L=[]
for i,p in enumerate(FU): d=nrm(p-ha); y=nrm(p-(ha*.35+p*.65)); L.append(boynuz([p-y*.020,p+y*.05+v3(.004,-.004,0),p+y*(.135 if i else .09)+v3(-.006,-.040,.012)],[.0095,.0085,.0006],5,6,rb=[.0065,.0050,.0005]))
M.ekle('tirnak',birlestir(L),'bakir','Hand.L',ikiz=True,kes=False,yog=1.2)
# --- entari: sırmalı üstlük, kıvrımlı etek
et=lambda a,v,r:r*(1+(.10*sin(a*9+1.2*sin(a*2))+.045*sin(a*21+2))*np.clip(v-.34,0,1)**.8*1.6)
pr=[(.075,1.575),(.098,1.548),(.150,1.500),(.172,1.44),(.158,1.34),(.128,1.22),(.122,1.15),(.150,1.05),(.180,.96),(.205,.84),(.235,.68),(.270,.50),(.312,.30),(.350,.14),(.375,.02)]; g=torna(pr,64,[.95,.86,.76,.78,.82,.84,.84,.84,.86,.88,.92,.95,1,1,1],(0,0,.0),dal=et); v=g[0]; a=g[2][:,0]*TAU; dip=v[:,1]<.03; v[:,1]+=np.where(dip,.10*np.abs(sin(a*11+1))**3+.05*np.abs(sin(a*5)),0)
def ew(V): y=V[:,1]; ch=ss(y,1.14,1.28); e1=ss(y,.98,.74); e2=ss(y,.56,.30); return [('Chest',ch),('Hips',(1-ch)*(1-e1)),('Etek1',(1-ch)*e1*(1-e2)),('Etek2',(1-ch)*e1*e2)]
M.ekle('entari',g,'kumas',ew(v),aci=180,renk='#8c0e13',renk2='#2a0308',bord=.955,ms=26,kir=.95,yog=1.0)
# üst etek: önü açık koyu al kaftan, uçları lime lime
def kaf(u,v): a=.42+(TAU-.84)*u; r=np.interp(v,[0,.12,.40,.62,1.],[.126,.186,.262,.330,.425])*(1+.085*sin(a*8+.5)*v+.03*sin(a*19)*v); y=1.185-1.02*v+.17*np.abs(sin(a*6.5))**2*ss(v,.86,1.)-.03*sin(a*3)*v; return r*sin(a),y,r*cos(a)*np.interp(v,[0,1],[.86,1.])-.02*v
g=levha(kaf,60,10); M.ekle('kaftan',g,'kumas',ew(g[0]),aci=180,renk='#5a0a12',renk2='#170307',bord=.90,ms=30,kir=.8,kes=False,yog=.95)
def yelek(u,v): a=.30+(TAU-.60)*u; y=1.535-.345*v; r=np.interp(y,[1.19,1.24,1.34,1.44,1.50,1.535],[.130,.136,.170,.188,.170,.120])+.006; return r*sin(a),y,r*cos(a)*np.interp(y,[1.19,1.44,1.53],[.86,.80,.88])
g=kalin(levha(yelek,40,8),.008); M.ekle('yelek',g,'sirma',[('Chest',ss(g[0][:,1],1.16,1.26)),('Hips',1-ss(g[0][:,1],1.16,1.26))],aci=60,yog=1.15)
# kuşak ve ucu
g=torna([(.138,1.225),(.146,1.215),(.148,1.185),(.146,1.150),(.136,1.140)],40,.86,dal=lambda a,v,r:r*(1+.012*sin(a*23))); M.ekle('kusak',g,'kumas','Hips',renk='#c8862a',renk2='#5a2c0c',kir=.6,aci=180)
L=[kalin(levha(lambda u,v,x=x,b=b:(x+(u-.5)*(.050+.02*v)+.02*sin(v*5+x*30)*v,1.17-b*v-.02*np.abs(u-.5)*v,.135+.085*v+.012*sin(u*9+v*4)*v),3,8),.004) for x,b in ((-.055,.50),(.005,.40))]; g=birlestir(L); k=ss(g[0][:,1],1.0,.78); M.ekle('kusakuc',g,'kumas',[('Hips',1-k),('Etek1',k)],aci=180,renk='#c8862a',renk2='#5a2c0c',bord=.93,ms=4,kes=False)
# --- yenler: dirsekten sonra sarkan geniş kol ağzı
def yen(u,v):
    p=np.where(v<.45,1,0)[...,None]; w=v; a=TAU*u; ax=[sh+v3(-.085,.010,-.01),sh+v3(-.020,.004,0),sh+(el-sh)*.40,el,el+(ha-el)*.45,el+(ha-el)*.86]; k=np.array([0,.10,.24,.44,.70,1.]); c=np.stack([np.interp(w,k,[q[i] for q in ax]) for i in range(3)],-1); d=nrm(ha-sh); R=yoneR(d,(0,1,0)); r=np.interp(w,k,[.030,.078,.070,.068,.092,.142])*(1+.06*sin(a*7)*w); s=np.maximum(-cos(a),0)**1.5*np.interp(w,k,[0,0,0,.02,.16,.36]); yr=.05*np.abs(sin(a*5+.6))**2*ss(w,.9,1.)
    q=c+R[:,0]*(sin(a)*r)[...,None]+R[:,1]*(cos(a)*r)[...,None]+v3(-.02,-1,-.06)*s[...,None]-d*yr[...,None]; return q[...,0],q[...,1],q[...,2]
g=levha(yen,24,12); v=g[0]; ku=ss((v-(el+(ha-el)*.5))@v3(0,-1,0),.06,.30); A=M.oto(v,['Chest','UpperArm.L','Forearm.L'],.03); M.ekle('yen',g,'kumas',[(k,w*(1-ku)) for k,w in A]+[('Yen.L',ku)],ikiz=True,aci=180,renk='#8c0e13',renk2='#2a0308',bord=.93,ms=12,kir=.9,kes=False,yog=.85)
# --- al yazma: başı saran örtü ve arkaya dökülen ucu
hc=v3(0,1.755,.030); 
def yaz(u,v): # u çevre (yüz açık), v tepeden aşağı
    ac=.86*(1-.35*v)*ss(v,.44,.60); a=ac+(TAU-2*ac)*u; ph=v*2.02; r=np.array([.106,.128,.128]); x=sin(ph)*sin(a)*r[0]*(1+.02*sin(a*9)*v); y=cos(ph)*r[1]; z=sin(ph)*cos(a)*r[2]; as_=ss(v,.72,1.); return hc[0]+x*(1+as_*.30),hc[1]+y-as_*.10,hc[2]+z*(1+as_*.25)-.006
g=kalin(levha(yaz,40,14),.004); k=ss(g[0][:,1],1.56,1.66); M.ekle('yazma',g,'kumas',[('Head',k),('Chest',1-k)],aci=180,renk='#a51015',renk2='#3a040a',bord=.945,ms=24,kir=.35,kes=False,yog=1.25)
al=lambda u,v:((.112)*sin((u-.5)*2.3),1.822+.012*cos((u-.5)*pi)-.026*v,hc[2]+.004+.126*cos((u-.5)*2.3)); M.ekle('alinlik',kalin(levha(al,18,2),.004),'kumas','Head',renk='#a51015',renk2='#4a060c',kir=.2,kes=False,yog=1.2)
L=[]
for i in range(15): a=(i-7)/7*1.14; o=v3(.116*sin(a),1.799+.011*cos(a*1.3),hc[2]+.007+.129*cos(a)); L.append(tasi(torna([(.0125,-.001),(.0125,.0015),(.010,.0025),(.0001,.0030)],9),yoneR((sin(a),-.12,cos(a)))@don(90),o+v3(0,-.012-.006*(i%2),0)))
M.ekle('pullar',birlestir(L),'altin','Head',kes=False,yog=1.3)
def duv(u,v): x=(u-.5)*2; w=.098+.17*v; yr=.07*np.abs(sin(u*17+.4))*ss(v,.8,1.); return x*w,1.815-.70*v+yr,-.080-.115*ss(v,0,.30)-.05*v+.055*x*x*(1-.4*v)+.020*sin(x*8+1)*v
g=levha(duv,22,10); k,k2=ss(g[0][:,1],1.70,1.50),0; M.ekle('duvak',g,'kumas',[('Head',1-k),('Sac1',k)],aci=180,renk='#930f14',renk2='#2c0408',bord=.92,ms=14,kir=.6,kes=False,yog=.8)
# --- yere inen saç
L=[]
def sac(o,d,boy,yay,gen,n=8): # başlangıç, ilk yön, boy
    o=v3(*o); t=np.linspace(0,1,n+1)[:,None]; f=r_.rand()*6; P=o+nrm(v3(*d))*(1-np.exp(-t*5))*yay+v3(0,-1,0)*boy*np.maximum(t-.04,0)**1.05+np.c_[sin(f+t[:,0]*6)*.030*t[:,0],0*t[:,0],cos(f*1.7+t[:,0]*5)*.030*t[:,0]]; T=nrm(np.gradient(P,axis=0)); r=gen*np.array([.5]+[1-.90*(i/n)**2.2 for i in range(1,n+1)]); return tup(P,r,3,None,T=T,rb=r*.40,kapak=False)
for i in range(74): a=pi*.40+pi*1.20*(i+.5*r_.rand())/73; rr=.100+.030*r_.rand(); L.append(sac((sin(a)*rr*.95,1.66+.05*r_.rand(),cos(a)*rr*1.05+.0),(sin(a),-.15,cos(a)-.35),1.36+.20*r_.rand(),.045+.085*r_.rand(),.017+.008*r_.rand(),8))
for s in (1,-1):
    for i in range(13): L.append(sac((s*(.080+.010*r_.rand()),1.765-.012*i,.098-.009*i),(s*.75,-.35,.65),1.02+.26*r_.rand(),  .055+.05*r_.rand(),.014,8))
g=birlestir(L); y=g[0][:,1]; k,k2=ss(y,1.62,1.42),ss(y,1.12,.72); M.ekle('sac',g,'kil',[('Head',1-k),('Sac1',k*(1-k2)),('Sac2',k*k2)],aci=180,dip='#070406',renk='#2a0d10',uc='#8c1c18',tel=7,boyb=1.2,bs=.62,kes=False,yog=.55)
# --- yakada demir çuvaldız, boyunda boncuk, belde kemik kafes
M.ekle('igne',birlestir([silindir((-.085,1.555,.105),(.105,1.475,.150),[(.0001,0),(.0050,.06),(.0060,.9),(.0085,.95),(.0085,1.02),(.0001,1.03)],7),tup(v3(.120,1.469,.153)+np.stack([sin(np.arange(11)*TAU/10)*.017,cos(np.arange(11)*TAU/10)*.017,0*np.arange(11.)],1),[.0040],5,None,kapak=False)]),'celik','Chest',kes=False,yog=1.2)
L=[]
for i in range(21): a=(i-10)/10*1.25; L.append(kure((sin(a)*.115,1.520-.060*cos(a)**2,.020+cos(a)*.125),(.0105,.0105,.0105) if i%3 else (.015,.017,.013),6,5))
M.ekle('boncuk',birlestir(L),'boncuk','Chest',kes=False)
kc=v3(.325,.66,.075); L=[]
for i in range(9): a=TAU*i/9; L.append(boynuz([kc+v3(sin(a)*q[0],q[1],cos(a)*q[0]) for q in ((.015,.215),(.085,.175),(.118,.08),(.122,-.03),(.100,-.13))],[.0085,.0095,.0095,.0090,.0085],5,8))
for y,r in ((-.13,.100),(.02,.123),(.155,.092)): a=np.arange(17)*TAU/16; L.append(tup(kc+np.stack([sin(a)*r,0*a+y,cos(a)*r],1),[.0085],5,None,kapak=False))
M.ekle('kafes',birlestir(L),'kemik','Kafes',kes=False,renk='#d8c49c',koyu='#5c4023',yog=.9); M.ekle('kafestaban',tasi(torna([(.100,-.012),(.100,.0),(.0001,.004)],16),None,kc+v3(0,-.13,0)),'ahsap','Kafes',kes=False); M.ekle('kafeszincir',zincir([(.150,1.165,.06),(.24,1.05,.075),(.325,.885,.075)],.014,13),'celik','Kafes',kes=False,yog=.6)
g=[]
for a,y,s in ((.4,-.085,1.),(2.6,-.09,.85)): o=kc+v3(sin(a)*.035,y,cos(a)*.035); R=don(0,np.degrees(a)); g+= [kure(o+v3(0,.028,0)*s,np.array([.026,.024,.040])*s,9,6,bak=R[:,2]),kure(o+R@v3(0,.052,.036)*s,np.array([.016,.016,.017])*s,8,5),silindir(o+R@v3(0,.050,.050)*s,o+R@v3(0,.046,.070)*s,[(.0055,0),(.0001,1)],4),tasi(levha(lambda u,v:((u-.5)*.030*(1+v),.004*0*u,-.045*v),1,1),R@don(18),o+R@v3(0,.030,-.030)*s)]
M.ekle('kuscan',birlestir(g),'isik','Kafes',dis='#e87ab8',ic='#fff0fa',guc=.85,kes=False,yog=.7)
M.kaydet()
