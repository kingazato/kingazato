"""Demir Ağa: Ergenekon'un demir kapısı eriyince akan demirin ayağa kalkmış hâli. İçi boş bir zırh; göğsünde aralık duran iki kapı kanadı,
yüzü de küçük bir kapı, boynuzları kapı menteşesi, elinde kapı sürgüsü, kolunda kopmuş kapı kanadı. Sırtından ve ayaklarından donmuş demir akar."""
from arac import *
M=Model('demiraga'); r_=np.random.RandomState(11)
M.kemik('Hips',None,(0,1.0,0),(0,1.18,0)); M.kemik('Chest','Hips',(0,1.18,-.01),(0,1.66,0)); M.kemik('Head','Chest',(0,1.70,.07),(0,1.95,.10))
M.kemik('UpperArm.L','Chest',(.375,1.55,-.01),(.515,1.235,0),1); M.kemik('Forearm.L','UpperArm.L',(.515,1.235,0),(.605,.93,.085),1); M.kemik('Hand.L','Forearm.L',(.605,.93,.085),(.635,.80,.125),1)
M.kemik('Thigh.L','Hips',(.175,.97,0),(.215,.55,.025),1); M.kemik('Shin.L','Thigh.L',(.215,.55,.025),(.23,.13,-.01),1); M.kemik('Foot.L','Shin.L',(.23,.13,-.01),(.24,.04,.19),1)
M.kemik('Akit1','Chest',(0,1.50,-.27),(0,1.05,-.36)); M.kemik('Akit2','Akit1',(0,1.05,-.36),(0,.42,-.44))
J=M.J; SK=v3(-1,1,1)
def percin(P,N,r,n=5): return birlestir([tasi(torna([(r,0),(r*.72,r*.62),(.0001,r*.85)],n),yoneR(q,(0,0,1))@don(90),p) for p,q in zip(P,N)])
def halka_percin(o,d,r,n,bo,ez=1.,a0=0.):
    R=yoneR(d,(0,0,1))@don(90); a=np.arange(n)*TAU/n+a0; P=np.stack([sin(a)*r,0*a,cos(a)*r*ez],1)@R.T+np.asarray(o,float); N=nrm(np.stack([sin(a)*ez,0*a,cos(a)],1))@R.T; return percin(P,N,bo)
# --- gövde yüzeyi: omuzda geniş, belde dar
rY=lambda y:np.interp(y,[1.06,1.14,1.24,1.36,1.48,1.58,1.66,1.70],[.250,.232,.268,.330,.368,.350,.235,.14]); EZ=.80
sur=lambda a,y,ek=0.:v3(sin(a)*(rY(y)+ek),y,cos(a)*(rY(y)+ek)*EZ); nor=lambda a,y:nrm(v3(sin(a),-(rY(y+.02)-rY(y-.02))/.04*.6,cos(a)/EZ))
ys=np.array([1.07,1.13,1.18,1.25,1.32,1.40,1.48,1.55,1.61,1.655,1.69]); g=torna([(rY(y),y) for y in ys],30,EZ); w=ss(g[0][:,1],1.06,1.20); M.ekle('govde',g,'kapidemir',[('Hips',1-w),('Chest',w)],aci=60,yog=.9,cat=.8)
# göğüsteki kapı: kemerli çerçeve, iki kanat, aradaki boşluktan kor
yk=lambda a:1.505+.075*np.sqrt(np.clip(1-(a/.80)**2,0,1)); al=1.165
def bos(u,v): a=(u-.5)*1.50; y=al+.01+(yk(a)-.015-al)*v; r=rY(y)+.008; return sin(a)*r,y,cos(a)*r*EZ
M.ekle('gogusbos',levha(bos,12,5),'korocak','Chest',yog=.8,kes=False)
def kanat(s):
    def f(u,v): a=s*(.075+.66*u); y=al+(yk(a)-.012-al)*v; r=rY(y)+.026+.072*(1-u)**1.6; return sin(a)*r,y,cos(a)*r*EZ # ortası dışa aralık
    return f
for s in (1,-1):
    f=kanat(s); g=kalin(levha(f,9,9),.020); M.ekle('kanat%d'%(s>0),g,'kapidemir','Chest',aci=40,yog=1.35,cat=.0,az=.35,tahta=4)
    L=[]; 
    for v in (.16,.52,.84): # demir kuşaklar, ucu mızrak biçimli
        def ks(u,q,v=v,f=f): uu=1.-.93*u; w=.040*(1-.35*u)*(1+1.1*np.exp(-((u-.86)/.05)**2))*np.where(u>.9,np.clip((1.-u)/.1,0,1),1.); x,y,z=f(uu,np.clip(v+(q-.5)*w/.34,0,1)); return x*1.035,y,z*1.045+.004
        L.append(kalin(levha(ks,9,1),.012)); pp=[]; pn=[]
        for u in (.10,.32,.54,.74): p=v3(*[float(k) for k in f(np.float64(u),np.float64(v))]); pp.append(p*v3(1.04,1,1.05)+v3(0,0,.008)); pn.append(nrm(p*v3(1,0,1.4)))
        L.append(percin(np.array(pp),np.array(pn),.011))
    M.ekle('kusak%d'%(s>0),birlestir(L),'dovme','Chest',aci=35,yog=1.2,kes=False)
# kapı halkaları
L=[]
for s in (1,-1):
    p=v3(*[float(k) for k in kanat(s)(np.float64(.17),np.float64(.36))])+v3(0,0,.018); L.append(tasi(torna([(.030,-.012),(.031,.006),(.020,.016),(.016,.028),(.0001,.034)],14),yoneR((s*.10,-.1,1))@don(90),p)); a=np.arange(17)*TAU/16; o=p+v3(0,-.030,.026); L.append(tup(o+np.stack([sin(a)*.034,cos(a)*.034,0*a],1),[.0085],6,None,kapak=False,b0=(0,0,1),T=np.stack([cos(a),-sin(a),0*a],1)))
M.ekle('halka',birlestir(L),'dovme','Chest',yog=1.2,kes=False,aci=50)
# kemer çerçevesi (taş kapının kemeri gibi iri)
ca=[]; 
for t in np.linspace(0,1,30): 
    if t<.22: a,y=-.79,al-.02+(1.50-al)*t/.22
    elif t>.78: a,y=.79,al-.02+(1.50-al)*(1-t)/.22
    else: a=-.79+1.58*(t-.22)/.56; y=float(yk(a))+.016
    ca.append(sur(a,y,.026))
M.ekle('kemerli',tup(ca,[.030],6,None,b0=(0,0,1),rb=[.026]),'dovme','Chest',aci=50,yog=1.2); q=np.array(ca)[1::3]; M.ekle('kemerp',percin(q*v3(1.06,1,1.09),nrm(q*v3(1,0,1.3)),.013),'dovme','Chest',kes=False)
# yan ve sırt levhaları: bindirmeli üç sıra
for i,(y0,y1) in enumerate(((1.16,1.32),(1.30,1.47),(1.45,1.615))):
    def yn(u,v,y0=y0,y1=y1): a=.86+(pi-.86)*u; y=y0+(y1-y0)*v; r=rY(y)+.030-.014*v; return sin(a)*r,y,cos(a)*r*EZ
    M.ekle('yan%d'%i,kalin(levha(yn,12,3),.014),'kapidemir','Chest',ikiz=True,aci=40,yog=.85,cat=.9); pp=np.array([sur(.86+(pi-.86)*u,y0+.022,.032) for u in np.linspace(.06,.94,8)]); M.ekle('yanp%d'%i,percin(pp,nrm(pp*v3(1,0,1.4)),.0115),'dovme','Chest',ikiz=True,kes=False)
# boğazlık: başı içine alan yüksek yaka
def yaka(u,v): a=.50+(TAU-1.0)*u; y=1.60+.235*v*(.62+.38*np.abs(sin(a/2))**1.5); r=.275-.045*v+.085*v**2.4; return sin(a)*r,y,cos(a)*r*.90+.012
M.ekle('yaka',kalin(levha(yaka,24,3),.020),'kapidemir','Chest',aci=40,yog=1.15,cat=.8); a=np.linspace(.50,TAU-.50,36); U=np.stack([v3(*[float(k) for k in yaka(np.float64(t),np.float64(1.))]) for t in np.linspace(0,1,36)]); M.ekle('yakakenar',tup(U,[.019],6,None,b0=(0,1,0)),'dovme','Chest',aci=60)
pp=np.stack([v3(*[float(k) for k in yaka(np.float64(t),np.float64(.60))]) for t in np.linspace(.03,.97,17)]); M.ekle('yakap',percin(pp*v3(1.02,1,1.02),nrm(pp*v3(1,0,1)),.013),'dovme','Chest',kes=False)
# --- baş: sivri tolga, yüzü iki kanatlı kapı
B0=(0,0,.085); M.ekle('basic',tasi(kure((0,0,0),(.098,.135,.10),14,10),None,(0,1.825,.085)),'bosluk','Head',yog=.6,kes=False)
dl=lambda a,v,r:r*(1+.035*np.abs(cos(a*4))**10*np.clip(1.15-v,0,1)); M.ekle('tolga',torna([(.128,1.862),(.146,1.868),(.150,1.905),(.140,1.965),(.112,2.030),(.074,2.085),(.040,2.135),(.020,2.190),(.0001,2.235)],32,1.08,B0,dal=dl),'kapidemir','Head',aci=60,yog=1.5,cat=1.1)
M.ekle('tolgabant',birlestir([torna([(.140,1.862),(.160,1.868),(.162,1.905),(.146,1.912)],32,1.08,B0),halka_percin((0,1.888,.085),(0,1,0),.160,16,.011,1.08)]),'dovme','Head',aci=35,yog=1.3,kes=False)
ens=lambda u,v:((lambda a,r,y:(sin(a)*r,y,cos(a)*r*1.05+.085))(.98+(TAU-1.96)*u,.146+.030*v**2,1.872-.175*v)); M.ekle('ense',kalin(levha(ens,18,4),.012),'kapidemir','Head',aci=45,yog=1.,cat=.6)
# yüz kapısı: iki kanat; aralarında dikey yarık, gözler yatay yarık
def yuz(s,y0,y1,a0=.075,a1=1.02,ek=0.):
    def f(u,v): a=s*(a0+(a1-a0)*u); y=y0+(y1-y0)*v; bu=.026*np.exp(-(a/.50)**2)*sin(np.clip((1.90-y)/.28,0,1)*pi); r=.150+bu+ek-.022*np.clip((1.76-y)/.12,0,1)**1.5; return sin(a)*r,y-.030*np.abs(sin(a))*(y<1.70)*0,cos(a)*r*1.08+.085
    return f
L=[]
for s in (1,-1): L+=[kalin(levha(yuz(s,1.832,1.868),7,1),.013),kalin(levha(yuz(s,1.655,1.790),7,5),.013),kalin(levha(yuz(s,1.790,1.832,.56,1.02),3,2),.013)]
M.ekle('yuz',birlestir(L),'kapidemir','Head',aci=35,yog=2.1,cat=1.1,tahta=9)
L=[]
for s in (1,-1):
    for y in (1.722,): L.append(kalin(levha(yuz(s,y-.011,y+.011,.12,1.0,.007),7,1),.008)); pp=[v3(*[float(k) for k in yuz(s,y,y+.001,.12,1.,.010)(np.float64(u),np.float64(0))]) for u in (.12,.42,.72)]; L.append(percin(np.array(pp),np.array([nrm(p-v3(0,p[1],.085)) for p in pp]),.0075))
    q=np.stack([v3(*[float(k) for k in yuz(s,1.655,1.790,.075,1.02,.006)(np.float64(0),np.float64(t))]) for t in np.linspace(0,1,8)]); L.append(tup(q,[.0085],5,None,b0=(0,0,1)))
    kas=np.stack([v3(*[float(k) for k in yuz(s,1.846,1.846,.0,1.02,.012)(np.float64(t),np.float64(0))]) for t in np.linspace(0,1,8)])+np.stack([0*np.arange(8),.010-.030*np.linspace(0,1,8)**1.3,0*np.arange(8)],1); L.append(tup(kas,[.017,.021,.013],6,None,b0=(0,1,0)))
M.ekle('yuzkusak',birlestir(L),'dovme','Head',aci=45,yog=1.7,kes=False)
M.ekle('goz',birlestir([torna([(.139,1.792),(.139,1.830)],14,1.08,B0,a0=-.56,a1=.56),torna([(.139,1.665),(.139,1.795)],3,1.08,B0,a0=-.10,a1=.10)]),'isik','Head',dis='#d24406',ic='#ffb84a',guc=1.15,kes=False)
# boynuzlar: kapı menteşesi, ucu kıvrım
def mentese(s):
    P=[(.135,1.90,.075),(.215,1.925,.045),(.290,1.985,.010),(.325,2.085,-.015),(.300,2.180,-.025),(.235,2.205,-.020),(.205,2.150,-.010),(.238,2.112,-.006),(.262,2.140,-.008)]; return tup([v3(*p)*v3(s,1,1) for p in P],[.019,.022,.021,.018,.015,.011],7,28,b0=(0,0,1),rb=[.060,.064,.056,.046,.036,.016])
M.ekle('mentese',birlestir([mentese(1),tup([v3(.292,1.988,.010),v3(.345,1.990,.012),v3(.385,2.030,.012),v3(.372,2.072,.010),v3(.345,2.060,.008)],[.015,.014,.008],6,9,b0=(0,0,1),rb=[.038,.030,.014]),tasi(torna([(.030,-.02),(.034,.0),(.026,.014),(.0001,.022)],10),yoneR((1,.2,.1))@don(90),(.175,1.912,.062))]),'dovme','Head',ikiz=True,aci=50,yog=1.1,kes=False)
# --- kollar: demir halkalar, arası boş ve korlu
s0,s1,s2,s3=J('UpperArm.L'),J('Forearm.L'),J('Hand.L'),J('Hand.L',1)
M.ekle('kolic',silindir(s0,s1,[(.070,.0),(.076,.4),(.070,1.02)],12),'bosluk','UpperArm.L',ikiz=True,yog=.5); M.ekle('onkolic',silindir(s1,s2,[(.066,-.05),(.070,.4),(.056,1.)],12),'bosluk','Forearm.L',ikiz=True,yog=.5)
L=[silindir(s0,s1,[(.088,a),(.112,a+.03),(.108,a+.20),(.090,a+.225)],16) for a in (.30,.56)]; M.ekle('pazu',birlestir(L),'kapidemir','UpperArm.L',ikiz=True,aci=40,cat=.8)
d=nrm(s2-s1); M.ekle('dirsek',birlestir([silindir(s1-d*.06,s1+d*.06,[(.080,0),(.104,.15),(.104,.85),(.080,1)],16),tasi(torna([(.085,-.02),(.088,.0),(.070,.022),(.034,.034),(.028,.052),(.0001,.062)],14),yoneR((.62,.05,-.78))@don(90),s1+nrm(v3(.62,.05,-.78))*.088)]),'dovme',[('UpperArm.L',.45),('Forearm.L',.55)],ikiz=True,aci=40,kes=False)
M.ekle('onkol',silindir(s1,s2,[(.082,.16),(.128,.20),(.134,.34),(.122,.62),(.104,.86),(.116,.95),(.120,1.00),(.090,1.02)],18),'kapidemir','Forearm.L',ikiz=True,aci=42,yog=1.05,cat=1.); M.ekle('onkolk',birlestir([silindir(s1,s2,[(.120,.28),(.145,.30),(.143,.38),(.122,.40)],18),silindir(s1,s2,[(.100,.70),(.124,.72),(.121,.80),(.100,.82)],18),halka_percin(s1+(s2-s1)*.34,s2-s1,.142,9,.011)]),'dovme','Forearm.L',ikiz=True,aci=35,kes=False)
E=v3(-.622,.862,.112); ke=nrm(v3(-.08,-.10,1.)); EL=E*SK; kl=nrm(v3(.05,.30,1.))
H=Heykel(.02); yumruk(H,E,ke,(.75,-.25,0),r=.026,b='Hand.R',boy=1.45); H.ko(E+v3(.02,.115,-.03),E+v3(.0,.05,-.01),.070,.062,'Hand.R'); M.heykel('elR',H,620,'kapidemir',hh=.008,cat=.4,yog=1.1)
H=Heykel(.02); yumruk(H,EL,kl,(-.75,-.25,0),r=.026,b='Hand.L',boy=1.45); H.ko(EL+v3(-.02,.115,-.03),EL+v3(.0,.05,-.01),.070,.062,'Hand.L'); M.heykel('elL',H,620,'kapidemir',hh=.008,cat=.4,yog=1.1)
# --- omuzlar: sol omuz üç kat kapı levhası, sağ omuz üstünde donmuş demir
def omuz(i,s=1):
    a,b=v3(.255,1.665,0),v3(.50,1.27,-.01); dd=nrm(b-a); R=yoneR(dd,(0,0,1))
    def f(u,v): t=.0+.17*i+.27*v; an=(u-.5)*pi*1.22; r=.165+.052*sin(min(1,(i+.7)/3.0)*pi)+.030*v-.010*i; q=a+dd*(t*np.linalg.norm(b-a)*1.02)[...,None]+R[:,1]*(sin(an)*r*1.04)[...,None]+R[:,0]*(cos(an)*r)[...,None]; return q[...,0]*s,q[...,1],q[...,2]
    return f
f0=omuz(1); 
for s in (1,-1):
    e='.L' if s>0 else '.R'
    for i in range(3):
        f=omuz(i,s); g=levha(f,16,3); 
        if s*g[0].mean(0)[0]<.30: pass
        M.ekle('omuz%s%d'%(e[1],i),kalin(g,.018),'kapidemir',[('Chest',.55-.17*i),('UpperArm'+e,.45+.17*i)],aci=42,yog=1.05,cat=1.1)
        q=np.stack([v3(*[float(k) for k in f(np.float64(t),np.float64(.86))]) for t in np.linspace(.08,.92,9)]); cc=v3(s*.36,1.46,0); M.ekle('omuzp%s%d'%(e[1],i),percin(q+nrm(q-cc)*.004,nrm(q-cc),.0125),'dovme',[('Chest',.55-.17*i),('UpperArm'+e,.45+.17*i)],kes=False)
        q=np.stack([v3(*[float(k) for k in f(np.float64(t),np.float64(1.))]) for t in np.linspace(0,1,17)]); M.ekle('omuzk%s%d'%(e[1],i),tup(q,[.013],5,None,b0=(0,1,0)),'dovme',[('Chest',.55-.17*i),('UpperArm'+e,.45+.17*i)],aci=60)
# sol omuzda dikine duran kopuk kapı parçası (başı korur)
def dik(u,v): x=(u-.5)*.40; kr=.055*np.abs(sin(u*9+.6))+.035*np.abs(sin(u*21)); y=(.34-kr)*v; return .335+.075*v+.012*cos(u*pi),1.60+y,x*(1-.12*v)-.01
M.ekle('dik',kalin(levha(dik,12,5),.034),'kapidemir',[('Chest',.6),('UpperArm.L',.4)],aci=35,yog=1.2,cat=1.4,tahta=4); L=[]
for v in (.28,.62): q=lambda u,t,v=v:((lambda x,y,z:(x+.010,y,z))(*dik(.02+.96*u,v+(t-.5)*.13))); L.append(kalin(levha(q,8,1),.052)); pp=np.array([v3(*[float(k) for k in dik(np.float64(u),np.float64(v))]) for u in (.14,.38,.62,.86)]); L.append(percin(pp+v3(.016,0,0),np.tile(v3(1,.1,0),(4,1)),.0135))
M.ekle('dikk',birlestir(L),'dovme',[('Chest',.6),('UpperArm.L',.4)],aci=35,kes=False)
# sağ omuz ve sırt: donmuş akıntı
H=Heykel(.055)
for x,y,z,r in ((-.36,1.735,.05,.110),(-.50,1.665,.02,.115),(-.42,1.715,-.09,.105),(-.27,1.745,-.10,.090),(-.12,1.705,-.20,.085),(.06,1.690,-.215,.078),(.21,1.670,-.17,.068),(-.56,1.575,-.03,.085)): H.el((x,y,z),(r*1.15,r*.80,r*1.1),'Chest')
for x,z,y1,r in ((-.590,.090,1.33,.036),(-.655,.005,1.20,.042),(-.610,-.095,1.31,.034),(-.500,.165,1.42,.032),(-.385,.185,1.54,.028)): H.yol([(x*.84,1.66,z*.7),(x*.99,1.55,z),(x*1.02,y1+.09,z*1.02),(x*1.02,y1,z*1.02)],[r*1.9,r*1.25,r*.60,r*.92],['Chest','UpperArm.R','UpperArm.R'],7,k=.035)
for q,dd,u in (((-.40,1.80,.0),(-.25,1,.05),.20),((-.53,1.73,-.02),(-.62,.9,-.05),.17),((-.30,1.80,-.10),(-.05,1,-.35),.15)): H.ko(q,v3(*q)+nrm(v3(*dd))*u,.046,.006,'Chest',k=.04)
M.heykel('akiomuz',H,1300,'eriyik',hh=.010,cat=1.2,yog=1.)
H=Heykel(.030); n=10; BY=[1.02,.62,.84,.46,.70,.52,.98,.58,.76,1.06]
for i in range(n):
    x=-.325+.65*i/(n-1)+r_.randn()*.007; y1=BY[i]; z0=-.200-.055*cos(x*4.2); r=.036+.010*r_.rand(); zz=lambda y:z0-.045-.12*np.clip((1.45-y)/.9,0,1.1)-(.030*(i%2)+.012*np.sin(i*2.3+y*6))*ss(y,1.66,1.40)
    m1=1.18+.10*sin(i*2.1); yy=[1.66,1.52,1.36,m1,.5*(m1+y1),y1+.13,y1+.045,y1]; X=[(x*(1+.12*(1.6-y))+.010*sin(y*9+i*2),y,(z0 if y>1.6 else zz(y))) for y in yy]
    for a,b,k in ((0,3,.026),(2,8,.012)): H.yol(X[a:b],[r*q for q in (1.55,1.42,1.28,1.10,.82,.42,.84,.20)[a:b]],['Chest','Akit1','Akit1'] if a==0 else ['Akit1','Akit1','Akit2','Akit2'],6 if a==0 else 11,k=k,sx=1.12,sy=.85)
def dalga(P): return .0045*sin(P[:,1]*31+sin(P[:,0]*23)*3)
M.heykel('akintı',H,2700,'eriyik',hh=.011,ek=dalga,cat=1.,yog=.85); p=M.PR[-1]; y=p['V'][:,1]; a1,a2=ss(y,1.52,1.18),ss(y,1.12,.66); p['W']=[('Chest',1-a1),('Akit1',a1*(1-a2)),('Akit2',a1*a2)]
# --- kemer ve etek: kapı tahtaları, uçları erimiş
M.ekle('kemer',torna([(.244,1.135),(.266,1.128),(.270,1.055),(.250,1.045)],36,.84),'dovme','Hips',aci=40); M.ekle('kemerperc',halka_percin((0,1.092,0),(0,1,0),.268,20,.0125,.84),'dovme','Hips',kes=False)
M.ekle('toka',birlestir([tasi(pahli((.075,.062,.018),.012),None,(0,1.092,.238)),tasi(torna([(.036,-.004),(.038,.010),(.026,.016),(.0001,.018)],14),don(90),(0,1.092,.250))]),'dovme','Hips',aci=30,kes=False,yog=1.4)
L=[]
for i in range(9):
    a=TAU*(i+.5)/9; bo=.36+.07*sin(i*2.7+1); R=yoneR(nrm(v3(sin(a),.0,cos(a))))
    def tah(u,v,i=i,bo=bo): e=.030*np.abs(sin(u*7+i*1.7))+.022*np.abs(sin(u*17+i)); return (u-.5)*(.186+.035*v),-(bo-e*v**4)*v,.004+.105*v+.010*cos((u-.5)*pi)
    g=tasi(kalin(levha(tah,8,6),.020),R,(sin(a)*.252,1.075,cos(a)*.252*.86)); y=g[0][:,1]; k=ss(y,1.02,.78)*.72*abs(sin(a))**.35; bb='Thigh.L' if sin(a)>1e-6 else 'Thigh.R'; W=[('Hips',1-k),(bb,k)] if abs(sin(a))>.05 else [('Hips',1-k*.6),('Thigh.L',k*.3),('Thigh.R',k*.3)]
    M.ekle('etek%d'%i,g,'kapidemir',W,aci=38,yog=.95,cat=1.2,uc=(.80,.68),tahta=3)
    ks=lambda u,v,yy=.13:((u-.5)*.196,-yy-.030*v,.030+.105*(yy+.03*v)/bo+.010*cos((u-.5)*pi)); g=tasi(kalin(levha(ks,5,1),.014),R,(sin(a)*.252,1.075,cos(a)*.252*.86)); pp=np.array([(x,-.145,.044+.105*.145/bo) for x in (-.070,0,.070)])@R.T+v3(sin(a)*.252,1.075,cos(a)*.252*.86); y=.93; k=ss(y,1.02,.78)*.72*abs(sin(a))**.35; W=[('Hips',1-k),(bb,k)] if abs(sin(a))>.05 else [('Hips',1-k*.6),('Thigh.L',k*.3),('Thigh.R',k*.3)]
    M.ekle('etekk%d'%i,birlestir([g,percin(pp,np.tile(R[:,2],(3,1)),.0125)]),'dovme',W,aci=35,kes=False)
# --- bacaklar
t0,t1,t2=J('Thigh.L'),J('Shin.L'),J('Foot.L')
M.ekle('uyluk',silindir(t0+v3(0,.05,0),t1,[(.120,0),(.138,.25),(.128,.62),(.108,.84),(.085,.90)],16),'kapidemir','Thigh.L',ikiz=True,aci=40,yog=.8,cat=.7); M.ekle('dizic',kure(t1,(.086,.095,.086),12,8),'bosluk',[('Thigh.L',.5),('Shin.L',.5)],ikiz=True,yog=.5)
M.ekle('diz',birlestir([tasi(torna([(.092,-.025),(.098,.0),(.082,.030),(.046,.048),(.040,.070),(.022,.088),(.0001,.094)],16),yoneR((.08,.10,1))@don(90),t1+v3(.004,.015,.060))]),'dovme',[('Thigh.L',.45),('Shin.L',.55)],ikiz=True,aci=40,yog=1.2)
M.ekle('baldir',silindir(t1,t2+v3(0,-.02,0),[(.090,.12),(.138,.18),(.150,.36),(.140,.62),(.142,.84),(.160,.98),(.12,1.0)],18),'kapidemir','Shin.L',ikiz=True,aci=42,cat=1.1,tahta=0); on=lambda u,v:((lambda y,x:(np.interp(y,[.13,.55],[.23,.216])+x,y,np.interp(y,[.12,.28,.42,.52],[.150,.150,.172,.178])-x*x*2.2))(.50-.36*v,(u-.5)*(.120-.030*v))); M.ekle('baldiron',kalin(levha(on,4,6),.018),'dovme','Shin.L',ikiz=True,aci=40)
M.ekle('baldirk',birlestir([silindir(t1,t2,[(.138,.40),(.164,.42),(.162,.50),(.138,.52)],18),halka_percin(t1+(t2-t1)*.46,t2-t1,.162,10,.0115)]),'dovme','Shin.L',ikiz=True,aci=35,kes=False)
# ayaklar: göle basmış gibi yayılan donmuş demir
H=Heykel(.035); H.ku((.235,.075,.055),(.095,.060,.155),'Foot.L',(0,5,0),r=.045).el((.225,.055,.215),(.085,.055,.085),'Foot.L').el((.300,.040,.160),(.062,.040,.080),'Foot.L').el((.165,.038,.130),(.060,.038,.090),'Foot.L').el((.300,.036,-.02),(.060,.036,.080),'Foot.L').el((.18,.036,-.06),(.06,.036,.07),'Foot.L').ko((.232,.17,-.01),(.234,.06,.0),.105,.118,'Foot.L').el((.255,.024,.295),(.040,.024,.050),'Foot.L').el((.205,.022,.305),(.032,.022,.040),'Foot.L')
M.heykel('ayak',H,760,'eriyik',hh=.010,ikiz=True,cat=1.3,yog=.95)
# --- kapı sürgüsü (sağ el): kalın kiriş, önü geniş ağız
ku_=nrm(v3(0,1,0)-ke*ke[1]); ky=np.cross(ku_,ke); RS=np.stack([ky,ku_,ke],1); T_=lambda g,o=(0,0,0):tasi(g,RS,E+RS@v3(*o))
M.ekle('surgusap',T_(tasi(silindir((0,0,-.36),(0,0,.22),[(.024,0),(.024,.32),(.027,.5),(.024,.66),(.030,.80),(.034,1.)],8))),'deri','Hand.R',renk='#2c1a12',kes=False,yog=.9)
def agizk(u,v): # yassı ağız: sırtı düz, altı dalgalı ve erimiş
    z=.17+1.20*u; ust=.070+.012*sin(u*5); alt=-.072-.062*ss(u,.08,.55)-.030*ss(u,.55,.9)+.016*np.abs(sin(u*13+.4))+.10*np.clip((u-.90)/.10,0,1)**2; return 0*u,alt+(ust-alt)*v,z
nu,nv=26,7; v_,u_=np.mgrid[0:1:(nv+1)*1j,0:1:(nu+1)*1j]; X,Y,Z=agizk(u_,v_); kal_=.034*np.clip(v_*2.4,0,1)**.7*(1-.35*u_)*np.clip((1-u_)*14,0,1)**.5; P1=np.stack([X+kal_,Y,Z],-1); P2=np.stack([X-kal_,Y,Z],-1); A_=np.stack([u_,v_],-1)
M.ekle('surgu',T_(birlestir([izgara(P1,A_),izgara(P2,A_,True)])),'surguagiz','Hand.R',aci=50,yog=1.35,kes=False)
q=np.stack([np.stack([0*z,y,z]) for z,y in [(.17+1.20*t,.070+.012*sin(t*5)) for t in np.linspace(0,1,10)]]); M.ekle('surgusirt',T_(tup(q,[.034,.032,.026,.020],6,None,b0=(0,1,0),rb=[.018,.018,.014,.010])),'dovme','Hand.R',aci=50,kes=False)
L=[]
for z in (.30,.66,1.02): yb=float(np.interp((z-.17)/1.20,np.linspace(0,1,27),agizk(np.linspace(0,1,27),np.zeros(27))[1])); h=(.095-yb)/2; L.append(pahli((.044,h,.028),.010,(0,(.095+yb)/2,z))); L.append(percin(np.array([(s*.044,y,z) for s in (1,-1) for y in (yb+.035,(.09+yb)/2,.065)]),np.array([(s,0,0) for s in (1,-1) for _ in range(3)],float),.012))
a=np.arange(17)*TAU/16; L.append(tup(np.stack([sin(a)*.0,sin(a)*.062-.0,-.425+cos(a)*.062],1),[.013],6,None,kapak=False,b0=(1,0,0),T=np.stack([0*a,cos(a),-sin(a)],1))); L.append(silindir((0,0,-.39),(0,0,-.33),[(.030,0),(.036,.3),(.034,.8),(.026,1)],10)); L.append(silindir((0,0,.13),(0,0,.22),[(.036,0),(.052,.2),(.052,.8),(.040,1)],10))
M.ekle('surguk',T_(birlestir(L)),'dovme','Hand.R',aci=35,kes=False)
# --- kopmuş kapı kanadı (sol kolda kalkan)
nd=nrm(v3(.80,.02,.60)); RK=yoneR(nd); CK=v3(.735,1.015,.140); T2=lambda g:tasi(g,RK,CK)
kir=lambda u:.040*np.abs(sin(u*8+.5))+.028*np.abs(sin(u*19+1.))+.06*np.exp(-((u-.86)/.10)**2)
def kap(u,v): x=(u-.5)*.60; y=-.56+(1.12-kir(u)*1.2-.10*(u-.5)**2)*v; return x,y,-.050*(2*u-1)**2+.012
M.ekle('kapi',T2(kalin(levha(kap,12,5),.036)),'kapidemir',[('Hand.L',.35),('Forearm.L',.65)],aci=38,yog=1.15,cat=1.35,tahta=5,uc=(1.42,1.52))
L=[]; kz=lambda x:-.050*(x/.30)**2+.012
for y in (-.40,.0,.33):
    def ku2(u,v,y=y): w=.050*(1+1.0*np.exp(-((u-.84)/.05)**2))*np.where(u>.9,np.clip((1-u)/.1,0,1),1.); x=.30-.56*u; return x,y+(v-.5)*w,kz(x)+.016
    L.append(kalin(levha(ku2,10,1),.016)); pp=np.array([(x,y,kz(x)+.016) for x in (.24,.10,-.04,-.16)]); L.append(percin(pp,np.tile(v3(0,0,1),(4,1)),.0145))
q=np.array([(-.30,-.56,kz(.3)),(-.30,.0,kz(.3)),(-.30,.42,kz(.3))]); L.append(tup(q,[.024],6,12,b0=(0,0,1))); q=np.array([(-.30,-.56,kz(.3)),(-.1,-.56,kz(.1)),(.1,-.56,kz(.1)),(.30,-.56,kz(.3))]); L.append(tup(q,[.024],6,10,b0=(0,0,1))); q=np.array([(.30,-.56,kz(.3)),(.30,.0,kz(.3)),(.30,.36,kz(.3))]); L.append(tup(q,[.024],6,12,b0=(0,0,1)))
for y in (-.40,.0,.33): L.append(silindir((.315,y-.075,-.045),(.315,y+.075,-.045),[(.024,0),(.034,.08),(.034,.92),(.024,1)],10)) # menteşe yuvaları
L.append(tasi(torna([(.082,-.01),(.084,.010),(.062,.026),(.040,.030),(.034,.052),(.0001,.062)],20),don(90),(0,.165,.022))); a=np.arange(21)*TAU/20; L.append(tup(np.stack([sin(a)*.088,.085+cos(a)*.088,.062+.012*cos(a)],1),[.0155],7,None,kapak=False,b0=(0,0,1),T=nrm(np.stack([cos(a),-sin(a),-.13*sin(a)],1))))
M.ekle('kapik',T2(birlestir(L)),'dovme',[('Hand.L',.35),('Forearm.L',.65)],aci=40,yog=1.1,kes=False)
BM=v3(0,1.70,.07)
for q in M.PR:
    if q['ad'] in ('basic','tolga','tolgabant','ense','yuz','yuzkusak','goz','mentese'): q['V']=BM+(q['V']-BM)*1.16+v3(0,-.012,.012)
M.kaydet()
