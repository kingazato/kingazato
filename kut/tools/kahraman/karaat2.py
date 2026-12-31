"""Kara Atlı'nın atı, yeni görünüş denemesi: açlıktan kaburgası çıkmış, gözü ve toynağı köz tutan kara savaş atı. Boynuzlu alınlık, dikenli boyun levhaları, ortasında kelle oturan pul göğüslük, sağrıda omurga gibi dizilmiş levhalar,
altında yırtık kızıl örtü; kaba demir gem, kösele başlık, eyerde kelleler. Gövde ölçüsü ve kemik yerleri oyundaki bozkır atınınkidir (On=Front, Ark=Hind; Alt=Lower, Bilek=Ankle, Toy=Paw). Renkler eski modelinki."""
from dev import *; from dusman import *; from malzeme import fbm; from giysi import tel
AD='karaat2'; rs=np.random.RandomState(41)
class Mo(Model): # ağırlık işlev olarak da verilebilir
    def ekle(s,ad,g,mat,W,*a,**k): return super().ekle(ad,g,mat,W(g[0]) if callable(W) else W,*a,**k)
M=Mo(AD); D=Dev(M,{},41)
for ad,u,p in (('Back',None,(0,1.26,0)),('Ruff','Back',(0,1.34,.55)),('Head','Ruff',(0,1.83,.99)),('Jaw','Head',(0,1.76,1.11)),('Tail0','Back',(0,1.39,-.748)),('Tail1','Tail0',(0,1.13,-.808)),('Tail2','Tail1',(0,.87,-.868))): M.kemik(ad,u,p,v3(*p)+v3(0,-.05,.05))
for o_,L in (('On',((1.26,.55),(.781,.48),(.403,.56),(.1,.55))),('Ark',((1.26,-.55),(.781,-.39),(.403,-.66),(.1,-.55)))):
    for s_ in ('.L','.R'):
        for i,e in enumerate(('','Alt','Bilek','Toy')): M.kemik(o_+e+s_,'Back' if i==0 else o_+('','Alt','Bilek')[i-1]+s_,(.18 if s_=='.L' else -.18,*L[i]),(.18 if s_=='.L' else -.18,L[i][0]-.05,L[i][1]))
KIL=dict(dip='#060507',renk='#17141a',uc='#3a343c'); KEM=dict(renk='#b0a080',dip='#46372a'); DEM=dict(taban='celik',renk='#585b62',kt='bronz'); DEK=dict(taban='celik',renk='#3e4046',kt='bronz'); CT=dict(cat=(.12,1.6,18.),catr=('#e03c08','#ffc860')); DER=dict(renk='#36231a',renk2='#120a07'); PAS=dict(renk='#64191a',renk2='#22070a')
class Uy: # yontu aracının koni/elips çağrılarını Heykel'e çevirir
    def __init__(s,H,el=1.): s.H=H; s.el=el
    def b(s,k): k=max(k,key=k.get) if isinstance(k,dict) else k; return k.replace('*','.L') 
    def elips(s,c,r,kem,renk=None,k=.02,op=1,rot=(0,0,0),mat=None): s.H.el(c,r,s.b(kem),tuple(np.degrees(rot)),k=k,op=-1 if op in(-1,'-') else 1,sim=int(c[0]>.004)); return s
    def koni(s,a,b,r1,r2,kem,renk=None,k=.02,sx=1.,op=1,mat=None): s.H.ko(a,b,r1,r2,s.b(kem),sx,1.,k=k,op=-1 if op in(-1,'-') else 1,sim=int(a[0]>.004)); return s
def govde(Y): # ince belli, omuzu ve sağrısı kaslı
    Y.elips((0,1.26,.37),(.222,.300,.340),'Back',k=.09); Y.elips((0,1.27,-.02),(.232,.238,.46),'Back',k=.09); Y.elips((0,1.33,-.40),(.226,.225,.31),'Back',k=.09); Y.elips((0,1.34,-.56),(.232,.226,.222),'Back',k=.09); Y.elips((0,1.51,.36),(.075,.088,.22),'Back',k=.08); Y.elips((.105,1.17,.62),(.108,.150,.105),'Back',k=.06); Y.koni((0,1.50,.10),(0,1.52,-.60),.050,.055,'Back',k=.07)
def boyun(Y):
    Q=egri(np.array([(0,1.36,.50),(0,1.55,.71),(0,1.75,.85),(0,1.91,.95)]),10)[0]; r=lambda t:.225*(1-t)+.108
    for i in range(9): t0,t1=i/9,(i+1)/9; Y.koni(Q[i],Q[i+1],r(t0),r(t1),'Back' if t1<.18 else 'Ruff' if t1<.9 else 'Head',k=.045,sx=.68)
    return Q
def bas(Y,H):
    m='Head'; Y.elips((0,1.930,1.035),(.104,.120,.142),m,k=.04); Y.elips((.052,1.850,1.040),(.056,.112,.102),m,k=.035); Y.koni((0,1.888,1.13),(0,1.672,1.400),.084,.054,m,k=.035,sx=.90); Y.elips((0,1.636,1.428),(.060,.056,.054),m,k=.03); Y.elips((0,1.594,1.446),(.045,.024,.036),m,k=.018)
    Y.koni((.070,1.960,1.095),(.098,1.934,1.178),.026,.019,m,k=.018); Y.koni((.084,1.880,1.130),(.052,1.745,1.300),.017,.010,m,k=.020); Y.koni((0,1.965,1.19),(0,1.745,1.42),.020,.016,m,k=.03,sx=1.6) # elmacık çıkıntısı, burun sırtı
    Y.elips((.074,1.835,1.150),(.022,.050,.040),m,k=.035,op=-1); Y.elips((.096,1.905,1.166),(.022,.018,.030),m,k=.010,op=-1); Y.elips((.044,1.648,1.452),(.026,.034,.024),m,k=.016); Y.elips((.050,1.650,1.468),(.013,.023,.016),m,k=.007,op=-1,rot=(0,0,.4))
    for i in range(3): Y.koni((.030,1.700-.016*i,1.452-.012*i),(.056,1.690-.020*i,1.410-.014*i),.0045,.0035,m,k=.005,op=-1)
    Y.koni((.055,2.015,.990),(.080,2.145,.985),.036,.010,m,k=.022,sx=.8); Y.elips((.080,2.100,1.012),(.015,.058,.021),m,k=.012,op=-1); Y.elips((0,1.628,1.392),(.040,.040,.075),m,k=.008,op=-1)
def bacak(Y):
    for on,uz,diz,bil,ay,r,om in (('On',(1.25,.53),(.781,.48),(.403,.56),(.1,.55),(.116,.070,.056,.038,.046),(.098,.27,.170)),('Ark',(1.28,-.54),(.781,-.39),(.403,-.66),(.1,-.55),(.138,.074,.054,.038,.046),(.134,.29,.218))):
        o=on=='On'; x=.178; k0,k1,k2,k3=on+'.L',on+'Alt.L',on+'Bilek.L',on+'Toy.L'
        Y.elips((x*.92,uz[0]+.02,uz[1]),om,'Back' if o else k0,k=.08,rot=(.18 if o else -.28,0,0)); Y.koni((x,uz[0]-.12,uz[1]),(x,*diz),r[0],r[1],k0,k=.06); Y.koni((x,*diz),(x,*bil),r[1]*.98,r[2],k1,k=.035); Y.elips((x,bil[0],bil[1]+(.008 if o else -.010)),(r[2]*1.22,r[2]*1.45,r[2]*1.28),k1,k=.025)
        Y.koni((x,*bil),(x,.17,ay[1]-.012),r[3],r[3]*.88,k2,k=.025); Y.koni((x,bil[0]-.04,bil[1]-.034),(x,.19,ay[1]-.045),.015,.018,k2,k=.018); Y.elips((x,.155,ay[1]-.008),(r[4],r[4]*1.05,r[4]*1.1),k3,k=.022); Y.koni((x,.135,ay[1]),(x,.080,ay[1]+.025),r[4]*.95,r[4]*1.20,k3,k=.02)
        if o: Y.koni((x+.03,1.10,.60),(x+.02,.86,.55),.040,.022,k0,k=.03); Y.elips((x+.075,1.12,.50),(.030,.10,.05),k0,k=.04)
        else: Y.koni((.178,.475,-.708),(.178,.330,-.672),.024,.028,k2,k=.025); Y.koni((x+.05,1.02,-.52),(x+.02,.80,-.42),.050,.026,k0,k=.03)
X=Heykel(.05); Y=Uy(X); govde(Y); NQ=boyun(Y); bacak(Y); Y.koni((0,1.42,-.71),(0,1.30,-.795),.045,.026,'Tail0',k=.05)
for i in range(9): z=.24-.062*i; Y.koni((.222-.004*i,1.36,z+.02),(.150-.003*i,1.075+.010*i,z+.045),.0125,.0105,'Back',k=.020,op=-1) # kaburga aralıkları
Y.koni((.19,1.44,.26),(.215,1.10,.40),.012,.010,'Back',k=.03,op=-1); Y.koni((.225,1.30,-.40),(.205,1.02,-.44),.013,.010,'Back',k=.03,op=-1)
B=Heykel(.03); YB=Uy(B); bas(YB,B)
for (a,b,w) in ((( .04,1.60,.70),(.20,1.52,.60),.004),): X.ko(a,b,w,w,'Ruff',k=.006,op=-1)
G=M.heykel('govde',X,7600,'postu',hh=.0115,dt=.006,t=.045,yog=.80,yon=(0,-.45,-1.),uyuz=.55,yara=(((.215,1.16,-.16),.045),((-.20,1.28,.08),.05),((.13,.95,-.50),.035)),**KIL)
M.heykel('bas',B,4200,'postu',hh=.0062,dt=.004,yog=1.7,yon=(0,-.7,1.),uyuz=.35,**KIL); J=Heykel(.02); YJ=Uy(J); YJ.koni((0,1.800,1.09),(0,1.608,1.352),.062,.036,'Jaw',k=.03); YJ.elips((0,1.580,1.388),(.038,.026,.043),'Jaw',k=.025); YJ.koni((.040,1.822,1.075),(.028,1.690,1.270),.030,.018,'Jaw',k=.03); YJ.elips((0,1.628,1.372),(.024,.030,.062),'Jaw',k=.008,op=-1); M.heykel('cene',J,1500,'postu',hh=.0062,dt=.004,yog=1.5,yon=(0,-.7,1.),**KIL)
# --- toynak: demir nallı, köz çatlaklı
def toynak(z): return tasi(torna([(.0001,.004),(.066,.004),(.075,.010),(.074,.020),(.071,.024),(.069,.050),(.060,.085),(.050,.108),(.036,.116),(.0001,.118)],20,1.06,dal=lambda a,v,r:r*(1+.10*np.maximum(cos(a),0)-.05*np.maximum(-cos(a),0)-.10*(np.abs(np.abs(a-pi)%TAU)<.16)*(v<.7))),don(-9),(.178,.0,z+.035))
for on,z in (('On',.55),('Ark',-.55)): M.ekle('toynak'+on,toynak(z),'zirhli',on+'Toy.L',ikiz=True,kes=False,aci=60,yog=1.3,taban='kara',renk='#1d191b',kt='bronz',cat=(.24,1.5,30.),catr=('#b82604','#ff8a26')); M.ekle('nal'+on,tasi(torna([(.050,.0),(.080,.0),(.081,.010),(.052,.012),(.050,0)],22,1.06),None,(.178,.002,z+.042)),'soguk',on+'Toy.L',ikiz=True,kes=False,aci=60,yog=1.)
# --- gözler, dişler
gz=[((x*.0915,1.905,1.166),don(-12,x*62)) for x in (1,-1)]; M.ekle('goz',birlestir([kure(p,(.0205,)*3,18,12) for p,_ in gz]),'kurtgoz','Head',kes=False,aci=180,yog=2.2,gz=[(v3(*p),R,.0205) for p,R in gz],guc=1.1,ic='#ff8a24',dis='#8f1402',ir=.80); L=[]
for p,R in gz:
    g=kure((0,0,0),(.0238,)*3,24,16); q=g[0][g[1]].mean(1)/.0238
    for t in (q[:,1]>.42,q[:,1]<-.60): L.append((g[0]@R.T+v3(*p),g[1][t&(q[:,2]>-.3)],np.zeros((len(g[0]),2))))
M.ekle('gozkapak',birlestir(L),'siyah','Head',kes=False,aci=180,yog=1.4,renk='#0d0a0b',pr=.4); L=[];L2=[]
for i in range(-3,4): a=i*.36; L.append(diken((sin(a)*.030,1.606,1.408+cos(a)*.030),(sin(a)*.15,-1,.30),.034,.0088,yassi=.6,n=4,seg=6)); L2.append(diken((sin(a)*.027,1.588,1.384+cos(a)*.032),(sin(a)*.15,1,.45),.030,.0080,yassi=.6,n=4,seg=6))
DS=dict(dip='#5a4226',renk='#b59f72',uc='#d8c8a0',boyu=.03); M.ekle('disust',birlestir(L),'boynuzsu','Head',kes=False,aci=80,yog=1.3,**DS); M.ekle('disalt',birlestir(L2),'boynuzsu','Jaw',kes=False,aci=80,yog=1.3,**DS)
# --- yüzey ölçümü
X0=Heykel(.05); Y0=Uy(X0); govde(Y0); X0.el((.168,1.30,-.54),(.138,.33,.226),'Back',(-16,0,0),k=.10,sim=1); T0_=agac(*X0.ag(5000,.014)); X1=Heykel(.05); Y1=Uy(X1); govde(Y1); boyun(Y1); bacak(Y1); T1_=agac(*X1.ag(9000,.014)); TB=agac(*B.ag(6000,.007))
def dis(T,o,d,uz=.7,son=.02): d=nrm(np.asarray(d,float)); k=T.ray_cast(Vector(np.asarray(o,float)+d*uz),Vector(-d),uz); return uz-k[3] if k[0] is not None else son
from scipy.ndimage import gaussian_filter as gF0; from scipy.interpolate import RegularGridInterpolator as RGI
gF=lambda a,s,**k:(lambda q:gF0(q,s if np.ndim(s)==0 or q.ndim==len(s) else s[-q.ndim:],**k).reshape(np.shape(a)))(np.asarray(a,float))
ZT=np.linspace(-.90,.74,72); ST=np.linspace(0,1.3,90); TX=np.zeros((72,90)); TY=np.zeros((72,90)) # sırt örtüsü: kesit boyunca yay uzunluğu, en geniş yerden sonra düşey
for i,z in enumerate(ZT):
    f=np.linspace(0,1.75,44); zc=np.clip(z,-.74,.60); r=np.array([dis(T0_,(0,1.27,z),(sin(a),cos(a),0),son=.0) for a in f]); r=np.where(r<.02,np.array([dis(T0_,(0,1.27,zc),(sin(a),cos(a),0)) for a in f])*.6,r); x,y=sin(f)*r,1.27+cos(f)*r; j=int(np.argmax(x)); x,y=np.r_[x[:j+1],x[j]],np.r_[y[:j+1],-.6]; l=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))]; TX[i]=np.interp(ST,l,x); TY[i]=np.interp(ST,l,y)
TX,TY=gF(TX,(2,1),mode='nearest'),gF(TY,(2,1),mode='nearest'); FX,FY=RGI((ZT,ST),TX,bounds_error=False,fill_value=None),RGI((ZT,ST),TY,bounds_error=False,fill_value=None)
def sirt(z,s,pay=.012,yan=1): z,s=np.broadcast_arrays(np.asarray(z,float),np.asarray(s,float)); q=np.stack([z,np.abs(s)],-1); e=.01; q2=q+[0,e]; x,y,x2,y2=(F_(a).reshape(z.shape) for F_,a in ((FX,q),(FY,q),(FX,q2),(FY,q2))); n=np.stack([-(y2-y),x2-x],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; sg=np.where(s<0,-1,1)*yan; return np.stack([(x+n[...,0]*pay)*sg,y+n[...,1]*pay,z],-1)
# --- kızıl örtü: sağrıdan iki yana, yırtık
uc=lambda a:.5+.5*np.abs(sin(a*23)*.6+sin(a*57+1)*.4)
for yan,ad in ((1,'L'),(-1,'R')):
    nv,nu=60,96; v=np.linspace(0,1,nv)[:,None]; u=np.linspace(0,1,nu)[None]; z=.10-.93*u+.05*v*(u-.5); boy=.84-.10*np.exp(-((u-.05)/.12)**2); s=v*boy; k=ss(s,.26,.75); P=sirt(z,s,.020); fo=sin(u*46+v*1.6)*.55+sin(u*83+2+v*2.)*.30+sin(u*19)*.4; P[...,0]=np.maximum(P[...,0],.02*0)+k*(.055+.024*fo); P[...,2]+=k*.012*cos(u*46+v*1.6)-k*.03*u; P[...,0]*=yan
    q=1-v-.03-.085*uc(u*1.+.3*yan)*.9
    for u0,h,w in ((.12,.34,.030),(.33,.22,.022),(.52,.46,.036),(.74,.30,.030),(.90,.40,.034)) if yan>0 else ((.18,.28,.030),(.42,.44,.036),(.63,.20,.022),(.84,.36,.034)): d_=np.abs(u-u0-.02*sin(v*30)); kk=(v-(1-h))/h; q=np.minimum(q,np.where(kk>0,(d_-w*np.maximum(kk,0)**1.2)*1.3,1.))
    wk=lambda V,y=yan:(lambda t:[('Back',1-t),('Ark.L' if y>0 else 'Ark.R',t)])(np.clip((1.22-V[:,1])/.4,0,1)*np.clip((-.18-V[:,2])/.3,0,1)*.55)
    kumas(D,'ortu'+ad,P,q,2300,wk,mat='pelerin2',yog=1.0,Ar=np.stack([np.broadcast_to((u-.52)*.90,P.shape[:2]),np.broadcast_to(v*boy,P.shape[:2])],-1),boy=.84,gen=(.45,.45),amb='kelle',ay=.52,am=.15,iplik='#a07a45',camr='#140808',**PAS)
# --- eyer: yüksek önlü arkalı savaş eyeri
E=Heykel(.03); yt=float(sirt(0.,0.)[1]); 
for x in (1,): E.ko((.03,yt+.015,.15),(.15,yt-.075,.15),.030,.026,'Back',sim=1); E.ko((.03,yt+.020,-.30),(.17,yt-.085,-.30),.032,.026,'Back',sim=1)
E.el((0,yt+.015,-.07),(.155,.040,.24),'Back',k=.05); E.ko((-.075,yt+.075,.185),(.075,yt+.075,.185),.030,.030,'Back',1.,2.3,k=.05); E.ko((-.12,yt+.085,-.335),(.12,yt+.085,-.335),.030,.030,'Back',1.,3.,k=.05); E.el((0,yt+.095,-.07),(.12,.050,.20),'Back',k=.03,op=-1); M.heykel('eyer',E,1500,'zirhli',hh=.009,dt=.005,yog=1.1,taban='deri',kt='bronz',**DER)
M.ekle('eyerkas',birlestir([tup(np.array([(x_*.085,yt+.150+.02*(1-abs(x_)),.190) for x_ in np.linspace(-1,1,9)]),[.012],8,20),tup(np.array([(x_*.135,yt+.180+.02*(1-x_**2),-.345) for x_ in np.linspace(-1,1,9)]),[.013],8,22)]),'bronz','Back',kes=False,aci=180,yog=1.2)
for i,(x,z,s_) in enumerate(((.255,-.245,.72),(-.258,-.235,.66),(-.262,-.36,.58))): p=v3(x,1.36,z); kelle_(M,'eyerkelle%d'%i,p,don(6,90*np.sign(x)+12*i,-8+9*i),s_,'Back',n=460,**KEM); M.ekle('eyerkelleip%d'%i,tup(np.array([p+v3(-.01*np.sign(x),.05,0),p*v3(.80,1,1)+v3(0,.12,.02),v3(x*.42,yt+.03,z+.03)]),[.0065],6,10),'halat','Back',kes=False,aci=180,yog=1.,renk='#3a291c')
z_=np.array([.02]); g=sirt(np.full(40,.07),np.linspace(-.64,.64,40),.010); L=[] # karın kolanı
a=np.linspace(0,TAU,49); r=np.array([dis(T0_,(0,1.27,.13),(sin(t),cos(t),0)) for t in a]); Q=np.stack([sin(a)*(r+.004),1.27+cos(a)*(r+.004),0*a+.13],1); M.ekle('kolan',serit(Q,np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(49,1)),.055,.008),'kosele','Back',kes=False,aci=50,yog=1.,dikis=.005,**DER)
# --- göğüslük: pul zırh, üstünde dövme yaka ve kelle
c0=v3(0,0,.28); 
def gog(th,y,pay): th,y=np.broadcast_arrays(th,y); r=np.array([dis(T1_,(0,h,.28),(sin(t),0,cos(t)),.8,.2) for t,h in zip(th.ravel(),y.ravel())]).reshape(th.shape); r=np.maximum.accumulate(gF(r,(1.5,2),mode='nearest'),0); r=gF(r,(1.5,2),mode='nearest')+pay; return np.stack([sin(th)*r,y,.28+cos(th)*r],-1)
th=np.linspace(-1.72,1.72,64)[None]; v=np.linspace(0,1,22)[:,None]; ust_=1.36+.10*(np.abs(th)/1.72)**1.6; alt_=.93+.10*(np.abs(th)/1.72)**2-.05*np.exp(-(th/.22)**2); GP=gog(th,ust_+(alt_-ust_)*v,.020); GP[...,0]*=1+.05*v; GP[...,2]+=.020*v*np.exp(-(th/.7)**2); w_=np.linalg.norm(np.diff(GP[10],axis=0),axis=1); w_=np.r_[0,np.cumsum(w_)]; h_=np.linalg.norm(np.diff(GP,axis=0),axis=2); h_=np.concatenate([np.zeros((1,64)),np.cumsum(h_,0)],0)
g=izgara(GP,np.stack([np.broadcast_to(w_-w_[-1]/2,(22,64)),h_],-1)); wg=lambda V:(lambda t:[('Back',1-t),('Ruff',t)])(np.clip((V[:,1]-1.30)/.2,0,1)*.4); M.ekle('gogusluk',kalin(g,.007),'pullu',wg,kes=False,aci=60,yog=1.15,yari=w_[-1]/2,boy=float(h_[-1].mean()),pul=(.046,.066),koyu='#141518',orta='#4e5158',acik='#8f949b',kt='bronz',derir='#2a1510',derir2='#0e0604',brd=.026)
th=np.linspace(-1.62,1.62,44)[None]; v=np.linspace(0,1,7)[:,None]; u0=1.40+.11*(np.abs(th)/1.72)**1.6; u1=u0-.095-.150*np.exp(-(th/.30)**2); GQ=gog(th,u0+(u1-u0)*v,.036); g=izgara(GQ); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('gogusyaka',kalin(g,.008),'zirhli',wg,kes=False,aci=60,yog=1.4,kb=(.002,.009),dg=(.016,.042),**CT,**DEM)
P=GQ[4,22]; kelle_(M,'goguskelle',P+v3(0,-.012,.022),don(12),1.18,'Back',n=1100,**KEM); L=[]
for x in (1,-1): b_=boynuz([P+v3(x*.055,.050,.020),P+v3(x*.155,.085,.050),P+v3(x*.215,.165,.080),P+v3(x*.185,.250,.105)],[.024,.021,.014,.002],16,10)[:3]; L.append(b_)
M.ekle('gogusboynuz',birlestir(L),'boynuzsu','Back',kes=False,aci=180,yog=1.2,dip='#14100e',renk='#3b3029',uc='#8d7a60',boyu=.30,halka=230.,hal=1.2)
i_=[4,9,14,30,35,40]; M.ekle('gogusdiken',birlestir([diken(GQ[2,min(i,43)],nrm(GQ[2,min(i,43)]-v3(0,1.30,.30)),.085,.0190,yassi=.8,n=6) for i in i_]),'karacelik','Back',kes=False,aci=50,yog=1.1)
th=np.linspace(-1.30,1.30,72)[None]; nv=26; v=np.linspace(0,1,nv)[:,None]; a1=.99-.0*th; C_=gog(th,np.linspace(1.00,.92,nv)[:,None]+0*th,.010); C_=np.repeat(C_[-1:],nv,0); C_[...,1]=1.00-.36*v; nn=nrm(np.stack([sin(th[0]),0*th[0],cos(th[0])],1)); C_+=nn[None]*((.012+.040*v+.016*v*(sin(th*13)+.5*sin(th*29+1)))[...,None]); q=1-v-.05-.22*uc(th*.35)-.10*np.abs(sin(th*4.3)); kumas(D,'gogusortu',C_,q,1300,lambda V:(lambda t,s:[('Back',1-t),('On.L',t*s),('On.R',t*(1-s))])(np.clip((1.0-V[:,1])/.3,0,1)*.55,ss(V[:,0],-.1,.1)),mat='pelerin2',yog=.95,Ar=np.stack([np.broadcast_to(th*.38,C_.shape[:2]),np.broadcast_to(v*.36,C_.shape[:2])],-1),boy=.36,gen=(.5,.5),iplik='#a07a45',camr='#140808',**PAS)
# --- boyun levhaları: tepeden iki yana binen kabuklar, sırtında diken
NT=nrm(np.gradient(NQ,axis=0)); NN=np.stack([0*NT[:,0],NT[:,2],-NT[:,1]],1); tn=np.linspace(0,1,len(NQ)); nk=lambda t:(np.stack([np.interp(t,tn,NQ[:,i]) for i in range(3)],-1),nrm(np.stack([np.interp(t,tn,NN[:,i]) for i in range(3)],-1))); nw=lambda V:(lambda t:[('Back',1-t),('Ruff',t)])(np.clip((V[:,1]-1.44)/.18,0,1))
def boyunyuz(t,f,pay): 
    t,f=np.broadcast_arrays(t,f); c,n=nk(t); d=n*cos(f)[...,None]+v3(1,0,0)*sin(f)[...,None]; r=np.array([dis(T1_,a,b,.5,.1) for a,b in zip(c.reshape(-1,3),d.reshape(-1,3))]).reshape(t.shape); return c+d*(gF(r,1.2,mode='nearest')+pay)[...,None]
L=[]
for i in range(7):
    t1=.90-.118*i; t0=t1-.165; f=np.linspace(-1,1,27)[None]*(1.60+.06*i); v=np.linspace(0,1,7)[:,None]; P=boyunyuz(t1+(t0-t1)*v+.045*(np.abs(f)/1.7)**2*0-.06*np.abs(f/1.7)**2*v,f,.014+.012*v+.010*np.exp(-(f/.12)**2)); g=izgara(P); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('boyunlevha%d'%i,kalin(g,.005),'zirhli',nw if i<6 else nw,kes=False,aci=55,yog=1.2,kb=(0,.006),**(dict(dg=(.011,.030),**CT) if i%2==0 else dict(pr=(.013,.036))),**(DEM if i%2==0 else DEK)); q=P[5,13]; c,n=nk(np.array(t1-.12)); L.append(diken(q-n*.006,nrm(n+NT[4]*(-.35)),.105-.004*i,.0215,yassi=.45,b0=(1,0,0),n=7,egr=-NT[4]*.02))
V_=birlestir(L); M.ekle('boyundiken',V_,'karacelik',nw,kes=False,aci=50,yog=1.2)
# --- alınlık: sırtlı, köz damarlı, tek boynuzlu
bd=nrm(v3(0,-.29,.39)); bn=v3(0,bd[2],-bd[1]); bo=v3(0,1.925,1.045)
def basyuz(t,f,pay): t,f=np.broadcast_arrays(t,f); c=bo+bd*t[...,None]; d=bn*cos(f)[...,None]+v3(1,0,0)*sin(f)[...,None]; r=np.array([dis(TB,a,b,.3,.05) for a,b in zip(c.reshape(-1,3),d.reshape(-1,3))]).reshape(t.shape); return c+d*(gF(r,(1.0,1.6),mode='nearest')+pay)[...,None]
v=np.linspace(0,1,30)[:,None]; f=np.linspace(-1,1,25)[None]; t=-.015+.400*v; fm=np.interp(v,[0,.10,.24,.36,.50,.72,.90,1.],[.72,1.02,.80,.66,.98,1.12,1.02,.60]); P=basyuz(t+.03*(1-np.abs(f))*v,f*fm,.010+.012*np.exp(-(f*fm/.13)**2)+.006*np.exp(-((v-.36)/.10)**2)*np.abs(f)**3); g=izgara(P); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('alinlik',kalin(g,.005),'zirhli','Head',kes=False,aci=50,yog=1.9,kb=(.0015,.0060),dg=(.012,.030),**CT,**DEM); L=[]
k_=P[4,12]; M.ekle('alinboynuz',boynuz([k_-bn*.01,k_+bn*.10+bd*.03,k_+bn*.21+bd*.10,k_+bn*.30+bd*.21],[.032,.026,.016,.002],18,12)[:3],'boynuzsu','Head',kes=False,aci=180,yog=1.4,dip='#14100e',renk='#3b3029',uc='#a08c6c',boyu=.36,halka=240.,hal=1.3); M.ekle('alinboynuzdip',tasi(torna([(.046,-.004),(.050,.006),(.044,.018),(.034,.022)],18),yoneR(bn+bd*.12,(1,0,0))@don(90),k_),'bronz','Head',kes=False,aci=60,yog=1.6)
for j,b_ in ((11,.046),(15,.040),(19,.034),(23,.028)): q=P[j,12]; L.append(diken(q-bn*.004,bn-bd*.35,b_,.0115,yassi=.45,b0=(1,0,0),n=5))
for x in (0,24): L+= [diken(P[8,x],nrm((v3(1,0,0) if x else v3(-1,0,0))+bn*.5-bd*.5),.060,.0135,n=6,yassi=.6)]
M.ekle('alindiken',birlestir(L),'karacelik','Head',kes=False,aci=50,yog=1.4)
# --- başlık kayışları, gem, zincir dizgin
def bant(pts,en,kal,ad,W='Head',**k): Q,T,_=egri(np.asarray(pts,float),24); c=v3(0,1.80,1.18); N=nrm(np.cross(np.cross(T,Q-c),T)); return M.ekle(ad,serit(Q,N,np.cross(N,T),en,kal),'kosele',W,kes=False,aci=50,yog=1.2,dikis=.004,**{**DER,**k})
def bh(t,fs,pay=.006): return basyuz(np.full(len(fs),t),np.asarray(fs,float),pay)
bant(bh(.335,np.linspace(1.0,2.5,8)),.026,.006,'burunL'); bant(bh(.335,np.linspace(-1.0,-2.5,8)),.026,.006,'burunR'); [bant(np.array([basyuz(np.array([[t]]),np.array([[x*f_]]),.007)[0,0] for t,f_ in ((.02,1.25),(.10,1.55),(.20,1.60),(.29,1.60),(.345,1.62))]),.022,.006,'yanak'+a_) for x,a_ in ((1,'L'),(-1,'R'))]
gp=basyuz(np.array([[.352]]),np.array([[1.62]]),.012)[0,0]; L=[]
for x in (1,-1): p=gp*v3(x,1,1); L+=[tasi(torna([(.026,-.005),(.034,-.005),(.034,.005),(.026,.005),(.026,-.005)],18),don(0,0,90),p+v3(x*.006,0,0)),tup(np.array([p+v3(x*.008,.055,.012),p+v3(x*.012,0,0),p+v3(x*.010,-.075,-.010),p+v3(x*.012,-.100,-.045)]),[.0075,.0085,.0075,.006],8,12)]
M.ekle('gem',birlestir(L),'soguk','Head',kes=False,aci=60,yog=1.2); EL=v3(.125,1.985,.385) # dizginin tutulduğu yer (binicinin sol eli)
for x,ad in ((1,'L'),(-1,'R')): p=gp*v3(x,1,1)+v3(x*.012,-.10,-.045); Q=np.array([p,p*.62+EL*.38+v3(x*.06,-.10,0),p*.25+EL*.75+v3(x*.05,-.05,0),EL]); g=zincir(Q,.0125,44,.30); M.ekle('dizgin'+ad,g,'soguk',(lambda V:(lambda t:[('Head',t),('Back',1-t)])(ss(V[:,2],.45,1.25))),kes=False,aci=60,yog=.9)
# --- ön bacak demirleri, bileklik
def bacakyuz(on,y,f,pay): # bacak çevresi: f 0 öne
    J_=dict(On=((1.25,.53),(.781,.48),(.403,.56),(.17,.538)),Ark=((1.28,-.54),(.781,-.39),(.403,-.66),(.17,-.562)))[on]; ys=[q[0] for q in J_][::-1]; zs=[q[1] for q in J_][::-1]; y,f=np.broadcast_arrays(y,f); z=np.interp(y,ys,zs); o_=np.stack([0*y+.178,y,z],-1); d=np.stack([sin(f),0*f,cos(f)],-1); r=np.array([dis(T1_,a,b,.16,.05) for a,b in zip(o_.reshape(-1,3),d.reshape(-1,3))]).reshape(y.shape); return o_+d*(gF(np.minimum(r,.13),1.2,mode='nearest')+pay)[...,None]
for on in ('On','Ark'):
    for i,(ya,yb,W_) in enumerate(((.755,.425,on+'Alt.L'),(.395,.200,on+'Bilek.L'))): v=np.linspace(0,1,9)[:,None]; f=np.linspace(-1.35,1.35,15)[None]; P=bacakyuz(on,ya+(yb-ya)*v+.045*np.exp(-(f/.35)**2)*(1-2*v)*(i==0),f,.010+.010*np.exp(-(f/.16)**2)+.006*(np.abs(v*2-1)**4)); g=izgara(P); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle(f'bacaklik{on}{i}',kalin(g,.0045),'zirhli',W_,ikiz=True,kes=False,aci=55,yog=1.2,kb=(0,.0055),pr=(.011,.030),**(DEM if i==0 else DEK))
    y0=.80; P=bacakyuz(on,np.full((1,1),y0),np.zeros((1,1)),.004)[0,0]; M.ekle('dizdemir'+on,birlestir([tasi(kure((0,0,0),(.056,.060,.030),16,10),None,P),diken(P+v3(0,0,.018),v3(0,.25,1),.070,.0165,n=6,yassi=.7)]),'zirhli',on+'Alt.L',ikiz=True,kes=False,aci=60,yog=1.2,pr=(.012,.03),**DEK)
# --- sağrı omurgası: eyerden kuyruğa levha dizisi
L=[]
for i in range(6):
    z0=-.40-.066*i; v=np.linspace(0,1,6)[:,None]; w=.155-.010*i; s=np.linspace(-1,1,19)[None]*w; P=sirt(z0-.095*v-.030*np.abs(s/w)**2*-1*v+.0*s,s,.026+.010*v+.012*np.exp(-(s/.022)**2)); P[...,0]=np.where(np.abs(s)<1e-9,0,P[...,0]); g=izgara(P); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('sagri%d'%i,kalin(g,.005),'zirhli','Back',kes=False,aci=55,yog=1.2,kb=(0,.006),**(dict(dg=(.011,.030),**CT) if i%2 else dict(pr=(.013,.036))),**(DEK if i%2 else DEM)); L.append(diken(P[4,9]-v3(0,.006,0),v3(0,1,-.55),.115-.010*i,.0215,yassi=.45,b0=(1,0,0),n=7,egr=v3(0,-.015,0)))
M.ekle('sagridiken',birlestir(L),'karacelik','Back',kes=False,aci=50,yog=1.2)
# --- yele, perçem, kuyruk, topuk tüyü
KK=dict(dip='#050406',renk='#15121a',uc='#47201a',tel=22.); L=[];wt=[]
for i in range(430):
    t=rs.rand()**.9*.96; c,n=nk(np.array(t)); sg=1 if rs.rand()<.62 else -1; f=sg*(1.45+.25*rs.rand()); d=n*cos(f)+v3(1,0,0)*sin(f); r=dis(T1_,c,d,.5,.1); p=c+d*(r-.004); g=tel(p,nrm(v3(sg*.42,-.80,-.30)+rs.randn(3)*.16),d,.17+.17*rs.rand()*(1-.3*t),.0085+.004*rs.rand(),.95,6,.030+.05*rs.rand()); L.append(g); wt.append(len(g[0]))
for i in range(26): p=v3((rs.rand()-.5)*.05,2.045,1.005); g=tel(p,nrm(v3((rs.rand()-.5)*1.1,.10,1.)),v3(0,1,.2),.16+.08*rs.rand(),.0085,.9,6,.01); L.append(g)
gg=birlestir(L); q=ss(gg[0][:,2],.86,1.0)*(gg[0][:,1]>1.80); r=np.clip((gg[0][:,1]-1.34)/.2,0,1)*(1-q); M.ekle('yele',gg,'kil',[('Head',q),('Ruff',r),('Back',1-q-r)],kes=False,aci=180,yog=.8,**KK); L=[]
for i in range(260): a=rs.rand()*TAU; k=rs.rand()**.5; b=rs.rand(); p=v3(sin(a)*.030*k,1.385-.090*b,-.752-.040*b+cos(a)*.018*k); L.append(tel(p,nrm(v3(sin(a)*.32,-.55-.6*b,-.62)+rs.randn(3)*.09),nrm(v3(sin(a),.2,-1)),.66+.30*rs.rand(),.0120,.55,7,.05))
gg=birlestir(L); y=gg[0][:,1]; a_,b_=np.clip((1.24-y)/.16,0,1),np.clip((.98-y)/.16,0,1); M.ekle('kuyruk',gg,'kil',[('Tail0',1-a_),('Tail1',a_-b_),('Tail2',b_)],kes=False,aci=180,yog=.7,**KK)
for on,z in (('On',.55),('Ark',-.55)):
    L=[]
    for i in range(80): a=rs.rand()*TAU; k=1 if cos(a)<.35 else .4; y=.205-.075*rs.rand(); d=v3(sin(a),0,cos(a)); p=v3(.178,y,z-.010)+d*.036; L.append(tel(p,nrm(d*.55+v3(0,-1,-.10)),d,(.105+.05*rs.rand())*k,.0075,.2,4,.008))
    M.ekle('topuktuy'+on,birlestir(L),'kil',on+'Bilek.L',ikiz=True,kes=False,aci=180,yog=.7,**KK)
# --- saplı oklar
G_=[];T_=[]
for o,d,b in (((-.20,1.20,-.02),(-1.,.30,-.25),.34),((-.215,1.26,.30),(-1.,.45,.10),.30)): g1,g2=ok_(v3(*o),nrm(v3(*d)),b); G_.append(g1); T_.append(g2)
M.ekle('saplok',birlestir(G_),'tahta','Back',aci=180,yog=1.,renk='#5a3a22',uc='#8a6a44',kes=False); M.ekle('saploktuy',birlestir(T_),'tuyok','Back',aci=20,yog=1.2,kes=False,renk='#c8bca8',renk2='#2a1412')
if __name__=='__main__': D.bitir((0,1.3,0),(0,1.9,1.166)); print(AD,'parça',len(M.PR),'üçgen',sum(len(p['F'])*(2 if p['ikiz'] else 1) for p in M.PR))
