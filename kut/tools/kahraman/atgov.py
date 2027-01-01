"""atgov.py: sağlıklı bozkır atı gövdesi (Boz At ve Ay Tulparı ortak kullanır). K: Binek. Don ve yele rengi dışarıdan."""
from binek import *
def govde_(H,S=1.): # göğsü geniş, sağrısı dolgun, kasları belli
    Y=Uy(H); B='Back'; Y.e((0,1.26,.37),(.226,.302,.345),B,.09).e((0,1.245,-.02),(.244,.262,.47),B,.09).e((0,1.32,-.40),(.230,.240,.31),B,.09).e((0,1.50,.34),(.078,.085,.24),B,.09).c((0,1.485,.10),(0,1.505,-.56),.052,.058,B,.07)
    Y.e((.070,1.325,-.545),(.158,.205,.232),B,.09,rot=(-14,0,0)).e((.088,1.16,.635),(.098,.140,.098),B,.05,rot=(12,0,0)) # sağrının iki yarısı, göğüs kasları
    Y.c((0,1.545,-.46),(0,1.44,-.75),.006,.010,B,.05,op=-1) # sağrı oluğu
    return Y
def omuzlar(H):
    Y=Uy(H); Y.e((.150,1.36,.44),(.082,.215,.125),'Back',.05,rot=(22,0,0)).e((.165,1.22,.36),(.075,.150,.115),'Back',.045,rot=(-30,0,0)).e((.172,1.14,.50),(.060,.110,.082),'On*',.045).c((.225,1.44,.28),(.232,1.12,.30),.010,.008,'Back',.035,op=-1).c((.226,1.40,-.28),(.226,1.05,-.30),.012,.010,'Back',.035,op=-1).c((.245,1.18,-.62),(.215,.90,-.56),.009,.007,'Ark*',.030,op=-1)
def boyun_(H,k=1.):
    Y=Uy(H); Q=Y.t([(0,1.36,.50),(0,1.55,.71),(0,1.75,.85),(0,1.91,.95)],lambda t:(.234*(1-t)+.108)*k,[(0,'Back'),(.18,'Ruff'),(.9,'Head')],9,.05,.64); Y.c((0,1.62,.50),(0,2.02,.86),.040,.034,'Ruff',.07).c((.082,1.42,.62),(.070,1.84,.965),.042,.030,'Ruff',.05); return Q # ense yağı, boyun kası, şah damarı oluğu
def bacak_(H): kuskus(H,'On',.178,(1.25,.53),(.781,.48),(.403,.56),(.1,.55),(.116,.070,.056,.038,.046),(.098,.27,.170),rot=10); kuskus(H,'Ark',.178,(1.22,-.54),(.781,-.39),(.403,-.66),(.1,-.55),(.140,.076,.056,.038,.046),(.128,.285,.218),rot=-16); Y=Uy(H); Y.c((.208,1.10,.60),(.198,.86,.55),.042,.022,'On*',.03).e((.250,1.12,.50),(.032,.10,.05),'On*',.04).c((.178,.475,-.708),(.178,.330,-.672),.024,.028,'ArkBilek*',.025).c((.228,1.02,-.52),(.198,.80,-.42),.052,.026,'Ark*',.03).e((.182,.90,-.47),(.060,.13,.10),'Ark*',.05)
def bas_(H): # başı: geniş elmacık, düz burun, ince dudak
    Y=Uy(H); m='Head'; Y.e((0,1.932,1.030),(.100,.116,.140),m,.04).e((.052,1.845,1.030),(.054,.118,.112),m,.035).c((0,1.892,1.120),(0,1.690,1.372),.084,.054,m,.035,.86).e((0,1.640,1.424),(.056,.058,.054),m,.03).e((0,1.598,1.442),(.044,.023,.036),m,.018)
    Y.e((.066,1.938,1.150),(.022,.017,.048),m,.030,rot=(34,0,0)).c((.082,1.866,1.140),(.050,1.735,1.300),.012,.007,m,.022).c((0,1.950,1.180),(0,1.720,1.402),.022,.015,m,.03,1.5).c((.028,1.80,1.31),(.042,1.672,1.420),.012,.012,m,.02)
    Y.e((.074,1.828,1.165),(.012,.040,.034),m,.040,-1).e((.042,1.655,1.450),(.027,.037,.026),m,.016).e((.050,1.655,1.468),(.012,.024,.015),m,.007,-1,(0,0,23)).c((0,1.613,1.355),(0,1.607,1.50),.0034,.0034,m,.007,9.,1.,-1)
    Y.c((.052,2.005,.985),(.062,2.080,.985),.030,.026,m,.022,1.).c((.062,2.080,.985),(.060,2.190,1.000),.026,.007,m,.020,1.,.75).e((.064,2.090,1.016),(.0165,.068,.020),m,.010,-1)
def cene_(H): Y=Uy(H); Y.c((0,1.800,1.09),(0,1.612,1.352),.064,.038,'Jaw',.03).e((0,1.584,1.388),(.040,.028,.044),'Jaw',.025).c((.040,1.822,1.075),(.028,1.690,1.270),.030,.018,'Jaw',.03)
def atkur(ad,tohum,don,yele,gozr,src='bozat',benek=None,**k): # don: donu malzemesi değerleri; yele: kilb değerleri
    K=Binek(ad,src,tohum,**k); M=K.M; X=Heykel(.05); govde_(X); omuzlar(X); K.NQ=boyun_(X); bacak_(X); Uy(X).c((0,1.42,-.71),(0,1.30,-.795),.046,.028,'Tail0',.05); B=Heykel(.03); bas_(B); G0=Heykel(.05); govde_(G0); G0.el((.168,1.30,-.54),(.140,.33,.226),'Back',(-16,0,0),k=.10,sim=1)
    M.heykel('govde',X,8200,'donu',hh=.0115,dt=.006,t=.045,yog=.85,yon=(0,-.45,-1.),damar=.5,**{**don,'benek':benek}); M.heykel('bas',B,4600,'donu',hh=.0062,dt=.004,yog=1.9,yon=(0,-.7,1.),damar=.7,**{**don,'dal':.05}); J=Heykel(.02); cene_(J); M.heykel('cene',J,1300,'donu',hh=.0062,dt=.004,yog=1.6,yon=(0,-.7,1.),**{**don,'dal':.05})
    K.agacla(X,B,G0); K.sirtkur(1.27,-.90,.74); W=K.yak('govde','bas'); K.W=W
    for on,z in (('On',.55),('Ark',-.55)): M.ekle('toynak'+on,toynak_(.178,z),'boynuzsu',on+'Toy.L',ikiz=True,kes=False,aci=60,yog=1.2,dip=k.get('t0',yele.get('toynak',('#2a201a','#4a3a2e','#7a6850'))[0]),renk=yele.get('toynak',('#2a201a','#4a3a2e','#7a6850'))[1],uc=yele.get('toynak',('#2a201a','#4a3a2e','#7a6850'))[2],boyu=.14,halka=420.,hal=.7)
    g=K.gozbul(1.905,1.166,.021,.0062); K.gozler([(g,don_(-12,62),.021)],**gozr); K.gozkapagi(g,don_(-12,62),.021,'donu',en=.125,**{**don,'ton':(),'renk':gozr.get('kap','#120c0a'),'par':.42}); return K
don_=don
def basyuz(K,t,f,pay): # baş yüzü: t alından buruna (m), f çevre açısı (0 ön)
    bd=nrm(v3(0,-.29,.39)); bn=v3(0,bd[2],-bd[1]); bo=v3(0,1.925,1.045); t,f=np.broadcast_arrays(np.asarray(t,float),np.asarray(f,float)); c=bo+bd*t[...,None]; d=bn*cos(f)[...,None]+v3(1,0,0)*sin(f)[...,None]; r=dolgu(isina(K.TB,c,d,.3)); r=gF(r,(1.,1.6)) if t.ndim==2 and min(t.shape)>3 else r; return c+d*(r+pay)[...,None]
BASN=v3(0,.39,.29)/np.hypot(.39,.29); BASD=nrm(v3(0,-.29,.39))
def yele_(K,ren,n=135,sag=.60,boy=(.28,.20),orgu=(),orgur=None,halkam='altin'): # ense yelesi: tutamlar boynun yüzünü izler; orgu: [(t,yan,boy)]
    rs=K.rs; NQ=K.NQ; tn=np.linspace(0,1,len(NQ)); NT=nrm(np.gradient(NQ,axis=0)); NN=np.stack([0*NT[:,0],NT[:,2],-NT[:,1]],1); nk=lambda t:(np.stack([np.interp(t,tn,NQ[:,i]) for i in range(3)],-1),nrm(np.stack([np.interp(t,tn,NN[:,i]) for i in range(3)],-1))); t=np.minimum(rs.rand(n)**.9*1.12-.02,1.); c,nn=nk(t); sg=np.where(rs.rand(n)<sag,1.,-1.); f=sg*(rs.rand(n)*.36-.08); d=nn*cos(f)[:,None]+v3(1,0,0)*sin(f)[:,None]; r=dolgu(isina(K.T1,c,d,.5)); P=c+d*(r-.006)[:,None]; D=nrm(np.stack([sg*(.75+.3*rs.rand(n)),.16+.14*rs.rand(n),-.12+.10*rs.randn(n)],1)); L=[]
    L.append(K.lif(P,D,(boy[0]+boy[1]*rs.rand(n))*(1-.25*t),.021+.010*rs.rand(n),6,(.25,.5,.6,.45,.30,.2),.012,K.X,.40,.07,.45)); m=n//3; i=rs.choice(n,m); L.append(K.lif(P[i]+rs.randn(m,3)*.008,D[i]+rs.randn(m,3)*.06,(boy[0]+boy[1]*rs.rand(m))*1.10,.008,6,(.7,.9,.7,.5,.3,.2),.016,K.X,.3,.14,.45))
    q=36; a=rs.randn(q)*.5; P2=np.stack([rs.randn(q)*.016,2.035+rs.rand(q)*.01,.985+rs.rand(q)*.03],1); L.append(K.lif(P2,np.stack([a*.7,.35+0*a,1.+0*a],1),.17+.10*rs.rand(q),.013,6,(.10,.45,.6,.5,.3,.2),.010,K.B,.35,.08,.4)) # perçem
    q=34; sg=np.where(rs.rand(q)<.5,1.,-1.); P3=np.stack([sg*rs.rand(q)*.045,1.99+.045*rs.rand(q),.955-.05*rs.rand(q)],1); L.append(K.lif(P3,np.stack([sg*(.7+.4*rs.rand(q)),.25+0*q*sg,-.45-.3*rs.rand(q)],1),.25+.16*rs.rand(q),.018,6,(.25,.5,.6,.4,.3,.2),.012,K.X,.4,.08,.45)) # ense tepesi
    W=K.yak('govde','bas',sade=('Back','Ruff','Head')); K.kil('yele',L,W,yog=.85,**ren)
    for j,(t0,y,b) in enumerate(orgu): c,nn=nk(np.array(t0)); d=nrm(nn*cos(.35)+v3(1,0,0)*sin(.35)*y); r=isina(K.T1,c,d,.5); p=c+d*r; g=K.lif(p[None],nrm(v3(y*.8,.1,-.1))[None],b,.02,9,(.2,.5,.6,.4,.3,.2,.2,.1,.1),.030,K.X,.3,.0,.5)[3][0]; orgu_(M_:=K.M,'orgu%d'%j,g,[.020,.021,.018,.013],20,b/.085,W,mat='kilb',yog=1.1,**{**ren,**(orgur or {})}); e=g[-1]; d_=nrm(g[-1]-g[-2]); K.puskul('orguuc%d'%j,[(e,.07,.013,d_)],dict(dip=ren['renk'],renk=ren['renk'],uc=ren.get('ucr','#777777')),W,kap=halkam,n=7); q_=g[len(g)//2]; K.halka('orguh%d'%j,q_,nrm(g[len(g)//2+1]-g[len(g)//2-1]),.017,.0065,W,halkam)
def kuyruk_(K,ren,n=110,boy=(.78,.26),bag=None): # kuyruk: kökten dökülen uzun tutamlar; bag: boncuklu bağ rengi
    rs=K.rs; a=rs.rand(n)*TAU; b=rs.rand(n); k=rs.rand(n)**.5; P=np.stack([sin(a)*.030*k,1.395-.10*b,-.748-.045*b+cos(a)*.018*k],1); D=np.stack([sin(a)*.30,.05-.35*b,-.95+0*a],1); g=K.lif(P,D,boy[0]+boy[1]*rs.rand(n),.021+.009*rs.rand(n),8,(.25,.55,.5,.35,.2,.12,.08,.05),.0,None,.40,.07,.0,N0=nrm(np.stack([sin(a)*.9,.25+0*a,-.75+0*a],1)))
    def W(V): y=V[:,1]; a_,b_=np.clip((1.24-y)/.16,0,1),np.clip((.98-y)/.16,0,1); return [('Tail0',1-a_),('Tail1',a_-b_),('Tail2',b_)]
    K.kil('kuyruk',[g],W,yog=.80,**ren)
def topuk_(K,ren,n=34,boy=.105): # topuk tüyü
    rs=K.rs
    for on,z in (('On',.55),('Ark',-.55)): a=rs.rand(n)*TAU; y=.215-.085*rs.rand(n); d=np.stack([sin(a),0*a,cos(a)],1); P=np.stack([.178+0*a,y,z-.010+0*a],1)+d*.036; g=K.lif(P,d*.75+v3(0,-.8,-.12),boy*(1+.5*rs.rand(n))*np.where(cos(a)<.35,1,.55),.0125,4,(.2,.4,.4,.2),0.,None,.35,.08,.45,N0=d); K.kil('topuktuy'+on,[g],on+'Bilek.L',yog=.75,ikiz=True,**ren)
