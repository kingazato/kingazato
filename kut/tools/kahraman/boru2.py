"""Kara Börü, yeni görünüş denemesi: Erlik'in tasmasını koparmış iri kurt. Sırtından omur dikenleri çıkmış, sol yanağının derisi yüzülmüş, dişleri açıkta; boynunda dikenli demir tasma ve kopuk zincir, omzunda kelleli koşum levhası,
böğründe saplı oklar ve eski yaralar. Kürk gerçek tellerden: yön yön yatar, yele kabarık, karnı uyuz. Kemikler oyundaki kurtla aynı yerdedir. Renkler eski modelinki (kara kürk, kızıl göz)."""
import sys; sys.path.insert(0,'../kurt')
from dev import *; from dusman import *; from malzeme import fbm; from giysi import tel; from kuslar import saplanan
import importlib.util as iu; sp=iu.spec_from_file_location('ksekil','../kurt/sekil.py'); KS=iu.module_from_spec(sp); sp.loader.exec_module(KS)
AD='boru2'; rs=np.random.RandomState(37); M=Model(AD); D=Dev(M,{},37); ADM={'fl':'On1.L','fl2':'On2.L','fl3':'On3.L','fl4':'On4.L','fr':'On1.R','fr2':'On2.R','fr3':'On3.R','fr4':'On4.R','bl':'Ark1.L','bl2':'Ark2.L','bl3':'Ark3.L','bl4':'Ark4.L','br':'Ark1.R','br2':'Ark2.R','br3':'Ark3.R','br4':'Ark4.R','body':'Body','chest':'Chest','rump':'Rump','neck':'Neck','head':'Head','jaw':'Jaw','ears':'Ears','tail':'Tail1','tail2':'Tail2','tail3':'Tail3'}
for ad,u,p in KS.BONES: M.kemik(ADM[ad],None if u<0 else ADM[KS.BONES[u][0]],p,v3(*p)+v3(0,-.05,.05))
KUR=dict(dip='#070608',renk='#1c191e',uc='#4d4549'); KEM=dict(renk='#ad9a76',dip='#46372a'); DEM=dict(taban='celik',renk='#54575d',kt='bronz')
# --- gövde
X=Heykel(.03)
for q in KS.P:
    ad=KS.BONES[int(q[0])][0]; g=q[1]
    if g or ad in ('head','jaw','ears'): continue
    a,b=v3(*q[2:5]),v3(*q[5:8]); r1,r2,sx=q[8],q[9],q[10]; k=q[13]*1.1
    if ad=='neck': r1*=1.16; r2*=1.12
    if ad=='chest': r1*=1.07; r2*=1.07
    if ad=='body': r1*=.93; r2*=.93; sx*=.94
    if ad[:2] in('fl','bl') and ad[-1] in '34': r1*=1.12; r2*=1.12
    if np.linalg.norm(b-a)<1e-4: b=a+v3(0,0,1e-3)
    X.ko(a,b,r1,r2,ADM[ad],sx,1.,k=k,sim=int(a[0]>.005))
X.el((0,1.075,.27),(.085,.090,.20),'Chest',k=.06).ko((.105,1.00,.34),(.115,.78,.42),.075,.060,'Chest',.8,1.,k=.05,sim=1).ko((.10,.95,-.44),(.105,.72,-.40),.080,.060,'Rump',.7,1.,k=.05,sim=1)
for i in range(7): z=.17-.052*i; X.ko((.128-.003*i,1.00,z+.03),(.112-.004*i,.755+.012*i,z+.055),.0085,.0075,'Chest' if i<4 else 'Body',k=.014,op=-1,sim=1)
YAR=(((.135,.92,-.18),.050),((.125,.80,-.10),.034),((-.14,.96,.05),.045),((.10,.84,-.52),.040),((-.105,.62,.36),.030)); M.heykel('govde',X,6200,'postu',hh=.0105,dt=.006,t=.03,yog=.85,uyuz=1.,yara=YAR,**KUR)
# --- baş (yerel: z burun)
s=1.34; o=v3(0,1.165,.715); R=don(np.degrees(.13)); T_=lambda p:o+R@(np.asarray(p,float)*s); AG=17.; pv=v3(0,-.040,.020); Ra=don(AG); Al=lambda p:pv+Ra@(np.asarray(p,float)-pv); H=Heykel(.02); PENCE=[((-.034,.094,.040+.026*i),(-.078+.010*i,-.030+.004*i,.090+.034*i),.0062-.0006*i) for i in range(3)]
E=lambda c,r,k=.02,op=1,Rk=np.eye(3),sim=0,b='Head',h=None:(h or H)._ek(0,T_(c),R@Rk,np.asarray(r,float)*s,b,k*s,op,sim,0); C=lambda p,q_,r1,r2,sx=1.,sy=1.,k=.02,op=1,sim=0,b='Head',h=None:(h or H)._ek(1,T_(p),yoneR(R@(np.subtract(q_,p)),R[:,1]),(np.linalg.norm(np.subtract(q_,p))*s,r1*s,r2*s,sx,sy),b,k*s,op,sim,0)
E((0,.026,.005),(.086,.078,.108),.03); C((0,-.02,-.12),(0,.005,.0),.098,.088,1.,1.,.05); E((.050,-.010,.030),(.052,.062,.074),.03,sim=1); C((.052,-.050,-.01),(.085,-.080,-.07),.042,.020,k=.035,sim=1); C((0,.030,.080),(0,.008,.275),.057,.040,.98,.92,.03); C((.030,-.004,.10),(.021,-.004,.275),.036,.029,1.,.95,.014,sim=1); C((0,.066,.115),(0,.040,.265),.013,.012,1.2,.7,.014)
C((.016,.070,.126),(.066,.066,.074),.0110,.0135,k=.016,sim=1); C((.058,.018,.116),(.082,.020,.040),.0145,.018,k=.016,sim=1); E((.0490,.0415,.112),(.0190,.0125,.024),.008,-1,sim=1); [C(v3(a_[0],a_[1],a_[2]),v3(b_[0],b_[1],b_[2]),w_*.75,w_*.75,k=.004,op=-1) for a_,b_,w_ in PENCE]; E((0,.016,.308),(.029,.0225,.022),.010); E((.0130,.012,.330),(.0078,.0070,.016),.004,-1,sim=1); C((0,.0,.33),(0,-.018,.325),.0022,.0022,k=.003,op=-1)
for i in range(4): C((.008,.062-.007*i,.148+.030*i),(.054-.004*i,.014-.004*i,.150+.030*i),.0072,.0062,k=.006,sim=1); C((.008,.066-.007*i,.163+.030*i),(.056-.004*i,.014-.004*i,.165+.030*i),.0062,.0052,k=.005,op=-1,sim=1)
AGZ=(v3(0,-.046,.190),np.eye(3),v3(.036,.026,.135)); E(AGZ[0],AGZ[2],.008,-1); LD=((.03,.08,.16,.24,.31),(-.052,-.034,-.026,-.024,-.026)); M.heykel('bas',H,5200,'kurtbas',boz='#8f8683',hh=.0044,dt=.004,yog=1.9,cz=(o,R,s),agz=AGZ,dudak=LD,pence=PENCE,**KUR)
J=Heykel(.02); A=lambda p,q_,r1,r2,**k:C(Al(p),Al(q_),r1,r2,b='Jaw',h=J,**k); A((0,-.058,.0),(0,-.060,.262),.044,.0185,sx=1.,sy=.72,k=.02); 
for x in (1,-1): A((x*.032,-.046,.015),(x*.0155,-.048,.262),.024,.0140,sx=1.,sy=.85,k=.012)
A((0,-.078,.03),(0,-.070,.20),.022,.014,k=.02); JA=(Al((0,-.034,.170)),Ra,v3(.0215,.0185,.112)); E(JA[0],JA[2],.006,-1,Ra,b='Jaw',h=J); M.heykel('cene',J,2000,'kurtbas',hh=.0042,dt=.004,yog=1.7,cz=(o,R,s),agz=JA,cene=1,**KUR)
# --- dişler, diş eti, dil, salya
U=[];AL=[]; di=lambda L,p,d,b,r,RR=np.eye(3),eg=(0,0,-.10):(lambda q:L.append(diken(T_(p),R@RR@(np.asarray(d,float)+[.16*(q-.5),0,.30*(rs.rand()-.5)]),b*s*(.72+.5*q),r*s*(.80+.2*q),egr=(R@RR@v3(*eg))*s*b*.5,yassi=.8,n=7,seg=6)))(rs.rand())
for x in (1,-1):
    di(U,(x*.0245,-.024,.272),(x*.10,-1,.10),.058,.0088); [di(U,(x*(.0055+.0085*i),-.026,.300-.005*i),(0,-1,.1),.019+.004*i,.0048) for i in range(2)]; [di(U,(x*(.0305+.0024*i),-.026-.001*i,.240-.0195*i),(x*.05,-1,0),(.024,.026,.028,.036,.030,.022,.018,.014)[i],.0100+.0012*(i>2)) for i in range(8)]
    di(AL,Al((x*.0195,-.046,.250)),(x*.12,1,.06),.050,.0080,Ra); [di(AL,Al((x*(.0045+.0070*i),-.046,.268-.004*i)),(0,1,.12),.015,.0042,Ra) for i in range(2)]; [di(AL,Al((x*(.0230+.0024*i),-.042+.001*i,.224-.0200*i)),(x*.05,1,0),(.022,.024,.026,.032,.024,.018,.014)[i],.0095,Ra) for i in range(7)]
DE=[]
for x in (1,-1): DE.append(tup(np.array([T_(q) for q in ((x*.006,-.020,.300),(x*.0235,-.019,.276),(x*.0305,-.021,.235),(x*.040,-.024,.150),(x*.047,-.030,.080))]),[.0085,.0110,.0105,.0100,.008],8,14))
M.ekle('diseti',birlestir(DE),'boynuzsu','Head',kes=False,aci=180,yog=1.2,dip='#3a1214',renk='#5a2226',uc='#6e2c2e',boyu=.3); DE=[]
for x in (1,-1): DE.append(tup(np.array([T_(Al(q)) for q in ((x*.005,-.050,.270),(x*.0190,-.050,.250),(x*.0235,-.047,.215),(x*.034,-.044,.130),(x*.040,-.044,.070))]),[.0070,.0095,.0090,.0090,.007],8,14))
M.ekle('disetialt',birlestir(DE),'boynuzsu','Jaw',kes=False,aci=180,yog=1.2,dip='#3a1214',renk='#5a2226',uc='#6e2c2e',boyu=.3)
DS=dict(dip='#6b4f2c',renk='#c9b88e',uc='#f2e9d2',boyu=.024); M.ekle('disust',birlestir(U),'boynuzsu','Head',kes=False,aci=80,yog=1.7,**DS); M.ekle('disalt',birlestir(AL),'boynuzsu','Jaw',kes=False,aci=80,yog=1.7,**DS)
P=np.array([T_(Al(q)) for q in ((0,-.040,.06),(0,-.030,.14),(.003,-.026,.215),(.012,-.036,.270),(.020,-.066,.292),(.022,-.090,.292))]); M.ekle('dil',tup(egri(P,14)[0],np.interp(np.linspace(0,1,14),[0,.5,.8,1],[.022,.024,.021,.008])*s,12,None,rb=np.interp(np.linspace(0,1,14),[0,1],[.007,.004])*s,b0=R[:,0]),'boynuzsu','Jaw',kes=False,aci=180,yog=1.4,dip='#4a1216',renk='#8f3a40',uc='#a85a5c',boyu=.3)
L=[]
for x,z,b in ((.021,.262,.050),(-.024,.225,.036),(-.017,.268,.062)): p=T_(Al((x,-.050,z))); L.append(tup(np.array([p+v3(0,.012,0),p-v3(0,b*.4,0),p-v3(0,b,0)]),[.0032,.0014,.0026],6,5))
M.ekle('salya',birlestir(L),'gumus','Jaw',kes=False,aci=180,yog=.8,renk='#8f8a80')
# --- gözler: kızıl kor
GR=.0148; gz=[(T_((x*.0460,.0415,.0985)),R@don(-6,x*36)) for x in (1,-1)]; M.ekle('goz',birlestir([kure(p,(GR*s,)*3,18,12) for p,_ in gz]),'kurtgoz','Head',kes=False,aci=180,yog=2.4,gz=[(p,Rg,GR*s) for p,Rg in gz],perde=1,guc=1.5,ic='#ff9a34',dis='#a81404',ir=.78); L=[]
for i,(p,Rg) in enumerate(gz):
    g=kure((0,0,0),(GR*s*1.17,)*3,26,18); q=g[0][g[1]].mean(1)/(GR*s*1.17); sx=1 if i==0 else -1
    for t in (q[:,1]-.30-.22*q[:,0]*sx>0,-q[:,1]-.42+.10*q[:,0]*sx>0): L.append((g[0]@Rg.T+p,g[1][t&(q[:,2]>-.35)],np.zeros((len(g[0]),2))))
M.ekle('kapak',birlestir(L),'siyah','Head',kes=False,aci=180,yog=1.4,renk='#120d0e',pr=.45)
# --- kulaklar: biri yırtık
for x,ad,yr in ((1,'L',1.),(-1,'R',.62)):
    def kulak(u,v,x=x,yr=yr,on=0.):
        a=(u-.5)*pi*1.08; v=v*yr; w=.042*np.clip(1-v**2.2,0,1)**.62*(1-.10*v)+.0012; dp=.026*(1-v)**.7+.004; X_,Z_=w*sin(a),-dp*cos(a)+.004*(1-v); yw=.45*x; cy=-.030*(yr<1)*np.exp(-((u-.62)/.13)**2)*np.clip(v/yr-.45,0,1)*1.8+.006*(yr<1)*sin(u*23)*np.clip(v/yr-.75,0,1)*4
        q=np.stack([x*(.056+.030*v)+X_*cos(yw)+Z_*sin(yw),.058+.112*v+cy,-.004-.030*v-X_*sin(yw)+Z_*cos(yw)],-1)*s; q=q@R.T+o; return q[...,0],q[...,1],q[...,2]
    g=levha(kulak,14,9); g=kalin(g,.0055); M.ekle('kulak'+ad,g,'postu','Ears',kes=False,aci=180,yog=1.4,yon=(0,1,0),**KUR)
# --- kürk
akis=lambda P,N_,W:None
def kurk(ad,H_,n,boy,gen,mat,yog,maske=None,bas=False,m=3,sark=.25,kab=.34,gom=.004,eg=-.12,**mp):
    V_,F_=H_.ag(26000 if H_ is not J else 6000,.012 if not bas else .0065); N_=vnor(V_,F_); ar=np.linalg.norm(np.cross(V_[F_[:,1]]-V_[F_[:,0]],V_[F_[:,2]]-V_[F_[:,0]]),axis=1); c=V_[F_].mean(1); ar=ar*(maske(c) if maske else 1.); i=rs.choice(len(F_),n,p=ar/ar.sum()); b=rs.dirichlet((1,1,1),n); P_=(V_[F_[i]]*b[...,None]).sum(1); Nn=nrm((N_[F_[i]]*b[...,None]).sum(1)); Wt=dict(H_.agirlik(P_,.03)); w=lambda *k:sum(Wt.get(q,0*P_[:,0]) for q in k)[:,None]
    if bas: ns=T_((0,.012,.34)); hh_=nrm(P_-ns); d=hh_+v3(0,-.10,-.1)
    else: d=w('Body','Chest','Rump')*v3(0,-.40,-1.)+w('Neck')*v3(0,-.72,-.70)+w(*[q for q in Wt if q[:2] in('On','Ar')])*v3(0,-1.,-.18)+w('Tail1')*v3(0,-.72,-.70)+w('Tail2','Tail3')*v3(0,-1.,-.12)
    d=nrm(d+rs.randn(n,3)*.16); d=nrm(d-Nn*(d*Nn).sum(1)[:,None]); bb=boy(P_)*(.75+.5*rs.rand(n)); L=[]
    for k in range(n): L.append(tel(P_[k]-Nn[k]*gom,nrm(d[k]+Nn[k]*kab*(.7+.6*rs.rand())),Nn[k],bb[k],gen*(.7+.6*rs.rand())*(np.clip(bb[k]/bb.mean(),.30,1.3) if bas else .5+.5*bb[k]/bb.mean()),sark*rs.rand(),m,eg*bb[k]))
    g=birlestir(L); mm=[len(q[0]) for q in L]; return M.ekle(ad,g,mat,[(k,np.repeat(v,mm)) for k,v in Wt.items()],kes=False,aci=180,yog=yog,**mp)
sirt=lambda P:np.clip((P[:,1]-.90)/.16,0,1); def_=dict(dip='#060507',renk='#1d1a1f',uc='#5a5054',tel=26.)
def bo(P): yel=np.exp(-((P[:,2]-.42)/.24)**2)*np.clip((P[:,1]-.80)/.20,0,1); kr=np.clip((-P[:,2]-.58)/.10,0,1); al=np.clip((.62-P[:,1])/.12,0,1)*(1-kr); return np.where(al>.5,.040,.075)+.085*yel+.030*sirt(P)*(1-yel)+.075*kr
def mk(c): f=fbm(c+5,5.5); al=np.clip((.42-c[:,1])/.10,0,1)*(c[:,2]>-.72); y=np.min([np.linalg.norm(c-v3(*o_),axis=1)/r_ for o_,r_ in YAR],0); return (1-.80*np.clip((f-.58)/.08,0,1)*(np.abs(c[:,2])<.5))*(1-.55*al)*(y>1.05)*(1+.8*np.exp(-((c[:,2]-.42)/.24)**2)*(c[:,1]>.85))*(c[:,1]>.075)*(c[:,2]<.72)
kurk('kurkgovde',X,4600,bo,.0125,'kil',.80,mk,**def_); 
yer=lambda c:(c-o)@R/s
def bm(c):
    q=yer(c); ax=np.abs(q[:,0]); g_=np.min([np.linalg.norm(q-v3(x*.050,.043,.112),axis=1) for x in (1,-1)],0); du=np.interp(q[:,2],LD[0],LD[1]); pn=np.min([np.linalg.norm(q-v3(*p0)-np.clip(((q-v3(*p0))@(v3(*p1)-v3(*p0)))/((v3(*p1)-v3(*p0))@(v3(*p1)-v3(*p0))),0,1)[:,None]*(v3(*p1)-v3(*p0)),axis=1) for p0,p1,_ in PENCE],0)
    return (q[:,2]<.288)*(g_>.0225)*(pn>.0085)*((q[:,1]>du+.009)|(q[:,2]<.035))*(1.+2.6*(q[:,2]>.10))
def bb(P): q=yer(P); ya=np.exp(-(((np.abs(q[:,0])-.080)/.030)**2+((q[:,1]+.04)/.06)**2))*np.clip((.06-q[:,2])/.06,0,1); return np.interp(q[:,2],[-.10,-.02,.05,.12,.20,.28],[.110,.075,.048,.030,.022,.016])+.055*ya
kurk('kurkbas',H,3300,bb,.0062,'kil',1.05,bm,True,3,.0,.26,gom=.0008,eg=-.06,**{**def_,'renk':'#2a262b','uc':'#8a7e7c'}); kurk('kurkcene',J,420,lambda P:np.interp(yer(P)[:,2],[0,.10,.24],[.060,.036,.014]),.0060,'kil',1.0,lambda c:((c-pv@R.T*s-o)@(R@Ra)[:,1]<-.022*s)*(yer(c)[:,2]<.24),True,3,.05,.26,gom=.0008,eg=-.05,**{**def_,'uc':'#7a6e6c'})
L=[]
for x,yr in ((1,1.),(-1,.62)):
    for j in range(46):
        v=rs.rand()**1.4*.85; e=rs.randint(3); u_=(.02,.98,.5)[e] if v>.15 or e<2 else rs.rand(); a=(u_-.5)*pi*1.08; w=.042*np.clip(1-(v*yr)**2.2,0,1)**.62; X_=w*sin(a); yw=.45*x; dp=.026*(1-v*yr)**.7+.004; Z_=-dp*cos(a) if e<2 else -dp*.2; p=T_((x*(.056+.030*v*yr)+X_*cos(yw)+Z_*sin(yw),.058+.112*v*yr,-.004-.030*v*yr-X_*sin(yw)+Z_*cos(yw))); n_=nrm(R@v3(x*.4,.1,1)); L.append(tel(p,nrm(R@v3(x*(.25+.3*rs.randn()*.5)+(u_-.5)*.8*cos(yw),1,-.15)),n_,.034+.030*(1-v),.0046,.05,2,0.))
M.ekle('kulaktuy',birlestir(L),'kil','Ears',kes=False,aci=180,yog=1.,**def_)
# --- sırt omurları: deriyi yarmış kemik dikenler
L=[];LW=[]; SZ=np.linspace(.52,-.58,13); yt=lambda z:np.interp(z,[-.62,-.40,-.10,.10,.28,.45,.56],[1.03,1.095,1.085,1.100,1.170,1.185,1.215])
for i,z in enumerate(SZ): b=.070+.070*np.exp(-((z-.24)/.20)**2)+.012*(i%2); L.append(diken((0,yt(z)-.022,z),nrm(v3(rs.randn()*.05,1,-.50)),b,.0190,egr=v3(0,-.008,-.030),yassi=.50,n=7,b0=(0,.3,1),seg=7)); L.append(kure((0,yt(z)-.004,z+.004),(.0200,.0130,.0215),9,6)); LW+=[z]*2
wz=lambda L,Z:(lambda q:[(k,np.repeat(v,[len(g[0]) for g in L])) for k,v in (('Neck',ss(q,.40,.52)),('Chest',ss(q,.02,.16)*(1-ss(q,.40,.52))),('Body',ss(q,-.26,-.12)*(1-ss(q,.02,.16))),('Rump',1-ss(q,-.26,-.12)))])(np.array(Z)); M.ekle('omur',birlestir(L),'kemik',wz(L,LW),kes=False,aci=60,yog=1.3,**KEM)
# --- pençeler
L=[];W1=[]
for bn,x0,toes in(('On4',.118,((.0145,.482),(-.0145,.482),(.036,.458),(-.036,.458))),('Ark4',.121,((.0135,-.520),(-.0135,-.520),(.033,-.543),(-.033,-.543)))):
    G=[diken((x0+dx*1.12,.026,z+.010),(0,-.10,1),.050,.0105,egr=(0,-.020,0),n=6,seg=6) for dx,z in toes]; M.ekle('pence'+bn[:2],birlestir(G),'boynuzsu',bn+'.L',ikiz=True,kes=False,aci=60,yog=1.2,dip='#0c0a0a',renk='#2a2422',uc='#8a7a64',boyu=.05)
# --- tasma: dikenli demir halka, kopuk zincir
c=v3(0,1.055,.560); ax=nrm(v3(0,.60,.80)); RT=yoneR(ax,(0,1,0)); t=np.linspace(0,TAU,65); ex,ey=.178,.196; hal=lambda k,z:c+(RT[:,0]*sin(t)[:,None]*ex+RT[:,1]*cos(t)[:,None]*ey)*k+ax*z; X_=np.stack([hal(1.,-.030),hal(1.055,-.028),hal(1.07,0.),hal(1.055,.028),hal(1.,.030)]); g=izgara(X_,np.stack(np.broadcast_arrays((t/TAU)[None],np.linspace(0,1,5)[:,None]),-1)); n_=vnor(g[0],g[1]); g=g if ((g[0]-c)*n_).sum()>0 else (g[0],g[1][:,::-1],g[2]); M.ekle('tasma',g,'zirhli','Neck',kes=False,aci=60,yog=1.7,kb=(.0,.006),**DEM); L=[];L2=[]
for i in range(14): a=(i+.5)*TAU/14; d=nrm(RT[:,0]*sin(a)*ex+RT[:,1]*cos(a)*ey); p=c+(RT[:,0]*sin(a)*ex+RT[:,1]*cos(a)*ey)*1.05; L.append(diken(p,d+ax*.15,.082,.0145,n=8)); L2.append(tasi(torna([(.0001,.006),(.020,.004),(.022,-.004)],10),yoneR(d)@don(90),p+d*.006))
M.ekle('tasmadiken',birlestir(L),'gumus','Neck',kes=False,aci=60,yog=1.3); M.ekle('tasmataban',birlestir(L2),'bronz','Neck',kes=False,aci=60,yog=1.2); p=c-RT[:,1]*ey*1.08; ZC=np.array([p,p+v3(.012,-.09,.015),p+v3(.004,-.20,.03),p+v3(.045,-.29,.05)]); M.ekle('tasmazin',zincir(egri(ZC,60)[0],.0165,14,.27),'celik','Neck',kes=False,aci=60,yog=1.1,koyu='#14161a',orta='#3a4048',acik='#a3adb8'); M.ekle('tasmahalka',tasi(torna([(.020,-.006),(.029,-.005),(.031,0),(.029,.005),(.020,.006)],18),don(0,0,90),p+v3(0,-.012,.004)),'celik','Neck',kes=False,aci=60,yog=1.2,koyu='#14161a',orta='#3a4048',acik='#a3adb8')
# --- omuz levhası ve koşum kayışı: kelleli
def yuz_(q0,yo): # dışarıdan gövdeye izdüşüm (SDF)
    q=np.asarray(q0,float).copy(); yo=nrm(np.asarray(yo,float))
    for _ in range(40): q=q-yo*np.clip(X.d(q.reshape(-1,3)).reshape(q.shape[:-1])[...,None],-.02,.05)*.9
    return q
for i,(y0,y1_,z0,z1_) in enumerate(((1.10,.93,.40,.14),(.98,.80,.43,.17),(.86,.69,.45,.22))): 
    u,v=np.meshgrid(np.linspace(0,1,15),np.linspace(0,1,8)); z=z0+(z1_-z0)*u; y=y0+(y1_-y0)*v-.030*np.sin(pi*u)*v; q=yuz_(np.stack([np.full_like(u,.30),y,z],-1),(1,0,0)); q[...,0]+=.026+.012*(1-v)+.004*i; q[...,0]+=.016*sin(pi*u); g=izgara(q,np.stack([v*.2,u*.3],-1)); n_=vnor(g[0],g[1]); g=g if n_[:,0].mean()>0 else (g[0],g[1][:,::-1],g[2]); g=(g[0],g[1],kenaroz(g[0],g[1])); M.ekle('omuzlev%d'%i,kalin(g,.006),'zirhli',[('Chest',.7),('On1.L',.3)],kes=False,aci=60,yog=1.4,kb=(.002,.008),**({'pr':(.014,.032)} if i!=1 else {'dg':(.012,.030)}),**(DEM if i!=1 else dict(taban='pas',renk='#5a2a1c',kt='bronz')))
q=yuz_(v3(.4,1.00,.285)[None],(1,0,0))[0]; kelle_(M,'omuzkelle',q+v3(.062,.0,0),don(0,90,0)@don(-8),.62,[('Chest',.7),('On1.L',.3)],600,koyu='#2e2219',renk='#ad9a76')
a=np.linspace(-pi,pi,61)
for j,(z_,tl) in enumerate(((.20,.10),(-.02,.05))): dd=np.stack([sin(a),cos(a),0*a],1); q=yuz_(v3(0,.90,z_)+dd*.34+v3(0,0,1)*(tl*cos(a))[:,None],dd); q=q+dd*.012; w_=[('Chest',1.)] if j==0 else [('Body',.6),('Chest',.4)]; M.ekle('kayis%d'%j,tup(q,[.022],4,None,rb=[.0045],b0=(0,0,1)),'kosele',w_,kes=False,aci=60,yog=1.2,renk='#3a1a12',renk2='#120706')
# --- saplı oklar
A=[];B=[]
for p,d,l in ((v3(-.12,1.02,-.02),v3(-.75,.75,-.35),.36),(v3(-.10,1.05,-.22),v3(-.45,.9,-.5),.32),(v3(.10,1.00,-.40),v3(.8,.6,-.5),.34)):
    d=nrm(d); q=p+d*l; A.append(tup(np.array([p-d*.03,p+d*l*.5,q]),[.0068,.0066,.0062],6,4)); s_=nrm(np.cross(d,v3(.3,.2,1)))
    for a_ in (0,120,240): t_=nrm(s_*cos(np.radians(a_))+np.cross(d,s_)*sin(np.radians(a_))); B.append(kalin((np.array([q-d*.105,q-d*.09+t_*.027,q-d*.010+t_*.032,q]),np.array([[0,1,2],[0,2,3]]),np.array([[0,0],[1,.1],[1,.9],[0,1.]])),.0015)[:3])
M.ekle('okgovde',birlestir(A),'boynuzsu','Body',kes=False,aci=60,yog=.9,dip='#1d1610',renk='#4b392a',uc='#5e4a36',boyu=.6); M.ekle('oktuy',birlestir(B),'telek','Body',kes=False,aci=30,yog=1.,dip='#5a1712',renk='#8a2a20',uc='#c9bda2',boy=.1)
D.bitir((0,0,0),tuple(T_((0,.03,.12))))
