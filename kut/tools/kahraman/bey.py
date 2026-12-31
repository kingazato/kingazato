"""bey.py: bosslar ve önderler için ağır zırh takımı (giysi.Kisi üstüne): göğüslük, boğazlık, etek levhası, tolga, demir yüz maskesi, taç, boynuz, diken, kılıç, topuz, ışıyan göz."""
from giysi import *
def diken(o,d,boy,r,n=6,egr=(0,0,0),yassi=.5,b0=(1,0,0),seg=6): # eğri sivri diken (baklava kesitli)
    o,d=np.asarray(o,float),nrm(np.asarray(d,float)); t=np.linspace(0,1,n+1)[:,None]; P=o+d*boy*t+np.asarray(egr,float)*t**2; rr=r*np.interp(t[:,0],[0,.12,.55,1.],[.86,1.,.62,.02]); g=tup(P,rr,seg,None,rb=rr*yassi,b0=b0); return g[0],g[1],np.stack([g[2][:,0],g[2][:,1]*boy],1) if g[2][:,1].max()<=1.01 else g[2]
def kristal(o,d,boy,r,rs,n=6,egr=.10,uc=.22,kay=.12): # kırık yüzlü sivri taş: tabanı gömülü, ucu eğik kesik
    d=nrm(v3(*d)); b0=nrm(np.cross(d,v3(.31,.77,.55)+.3*rs.randn(3))); b1=np.cross(d,b0); a=np.sort((np.arange(n)+rs.rand(n)*.62)/n*TAU); rr=r*(.78+.44*rs.rand(n)); ku=v3(0,0,0)+b0*rs.randn()*egr*boy+b1*rs.randn()*egr*boy; L=[]
    for t,k in ((-.12,.92),(.0,1.),(.55+.1*rs.rand(),.86),(1-uc,.60)): L.append(o+d*(boy*t)+ku*t**2+(np.outer(cos(a),b0)+np.outer(sin(a),b1))*(rr*k)[:,None]+(d*(rs.randn(n)*kay*r)[:,None] if t>.4 else 0))
    uc_=o+d*boy+ku+(b0*rs.randn()+b1*rs.randn())*r*.22; V=np.concatenate(L+[uc_[None]]); F=[]
    for i in range(3):
        for j in range(n): p,q=i*n+j,i*n+(j+1)%n; F+=[(p,q,q+n),(p,q+n,p+n)]
    F+=[(3*n+j,3*n+(j+1)%n,4*n) for j in range(n)]; F=np.array(F); c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); m=V[F].mean(1); ax=o+np.outer((m-o)@d,d)+ku*(((m-o)@d/boy).clip(0,1)**2)[:,None]; F=F if (c*(m-ax)).sum()>0 else F[:,::-1]; return V,F,np.zeros((len(V),2))
def egriboynuz(L,r,n=26,seg=12): P,T,_=egri(np.asarray(L,float),n); rr=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r); g=tup(P,rr,seg,None); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return g[0],g[1],np.stack([g[2][:,0],np.interp(g[2][:,1],np.linspace(g[2][:,1].min(),g[2][:,1].max(),n),u)],1),u[-1]
def kocboynuz(s,o,R0=.105,tur=1.18,ac=.085,r0=.036,n=40,yat=(.0,0,0),bas=100.): # yana doğru sarmal koç boynuzu; o: çıkış yeri (sol), bas: başlangıç açısı
    a=np.linspace(0,TAU*tur,n); R_=R0*np.exp(-a*.115); c=np.asarray(o,float); th=np.radians(bas)+a; P=np.stack([ac*(a/(TAU*tur))**.8*1.25+.022*sin(a*.5),R_*sin(th)-R0*sin(np.radians(bas)),R_*cos(th)-R0*cos(np.radians(bas))],1)@don(*yat).T+c; P[:,0]*=1; rr=r0*np.interp(np.linspace(0,1,n),[0,.05,.5,1.],[.92,1.,.70,.10]); g=tup(P,rr,12,None); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return (g[0],g[1],np.stack([g[2][:,0],np.interp(g[2][:,1],np.linspace(g[2][:,1].min(),g[2][:,1].max(),n),u)],1)),u[-1]
class Bey(Kisi):
    # ------------------------------------------------------------ gövde
    def gogus(s,pay=.024,y0=1.085,y1=1.500,n=1700,sirt=.013,yum=16,kol=.030,kal=0.,biye_=('altin',.0038),ad='gogus',yaka=.0,yog=1.5,koltuk=1.31,**mp): # sert göğüslük: beden kabuğu, ortada sırt
        V=s.V; m=(s.wo('Hips','Chest','UpperArm.L','UpperArm.R')>.45)&(V[:,1]>y0-.06)&(V[:,1]<y1+.05); v,f=s.kabuk_ag(m,pay,yum,1); on=ss(v[:,2],.02,.09); v=v+np.stack([0*on,0*on,sirt*np.exp(-(v[:,0]/.020)**2)*on*ss(v[:,1],y0-.02,y0+.05)],1); ax=np.abs(v[:,0]); yk=y1-(.045+yaka)*np.exp(-(ax/.075)**2)*on
        v,f=dilimle(v,f,np.minimum.reduce([np.maximum(kol-((ax-s.SH[0])*.944-(v[:,1]-s.SH[1])*.33),np.minimum(koltuk-v[:,1],.270-ax)),v[:,1]-y0-.030*np.exp(-(ax/.05)**2)*0+.028*np.exp(-(ax/.045)**2)*on,yk-v[:,1]])); s.GG=(v,f); s.kabuk(ad,v,f,n,'zirhli',('Hips','Chest'),(biye_[1],biye_[0]) if biye_ else None,kal,yog,**mp); return v,f
    def bogazlik(s,y0=1.475,y1=1.565,r0=(.120,.112),r1=(.086,.092),z0=.004,arka=.022,mat='zirhli',biye_=('altin',.0034),yog=1.4,on=.0,**mp): # boyun zırhı (halka); on: önde alçalma
        def f(u,v): a=u*TAU; y=y0+(y1-y0)*v+(arka*(1-np.cos(a))/2-on*np.exp(-(np.minimum(a,TAU-a)/.75)**2))*v; k=v**.8; rx=r0[0]+(r1[0]-r0[0])*k+.010*v**4; rz=r0[1]+(r1[1]-r0[1])*k+.010*v**4; return sin(a)*rx,y,cos(a)*rz+z0
        g=levha(f,36,5); g=(g[0],g[1],np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*(y1-y0),g[2][:,0]*.6],1)); s.M.ekle('bogaz',kalin(g,.0045),mat,[('Chest',.85),('Head',.15)],aci=60,yog=yog,**mp)
        if biye_: P=np.stack(f(np.linspace(0,1,49)[:-1],np.ones(48)),1); s.M.ekle('bogazb',biye(P,biye_[1],40,6,True,yum=0),biye_[0],[('Chest',.85),('Head',.15)],aci=180,yog=.9,**zem)
    def ickabuk(s,ad='yelek',pay=.012,y0=1.0,y1=1.53,kol=.05): # benzetimsiz iç giysi: H/IS'e yazılır, kemer ve pelerin hesabı için
        V=s.V; m=(s.wo('Hips','Chest','UpperArm.L','UpperArm.R')>.45)&(V[:,1]>y0-.05)&(V[:,1]<y1+.04); v,f=s.kabuk_ag(m,pay,10,1); ax=np.abs(v[:,0]); v,f=dilimle(v,f,np.minimum.reduce([np.maximum(kol-((ax-s.SH[0])*.944-(v[:,1]-s.SH[1])*.33),np.minimum(1.31-v[:,1],.270-ax)),v[:,1]-y0,y1-v[:,1]])); s.H[ad]=v; s.IS[ad]=(v,f,None,None,{})
    def yaprak(s,ad,I,t0,t1,yb,hs,W=None,ikiz=True,pay=.006,ac=.022,kal=.005,uc=.0,biye_=('altin',.0032),nu=12,nv=4,sar_=.10,mats=None,yon=None,mat='zirhli',yog=1.3,bin=.82,**mp): # kemerden sarkan bindirmeli zırh levhaları; hs: her sıranın boyu
        th=np.linspace(t0-.05,t1+.05,42); y=yb
        for i,h in enumerate(hs):
            q=[np.maximum(I.r(th,np.full(42,yy)),I.r(-th,np.full(42,yy)) if ikiz else 0) for yy in (y,y-h*.5,y-h)]; R0=gf(np.maximum(q[0],q[1]*.985),4,mode='nearest')+pay+.004*(len(hs)-1-i)*0; R1=gf(np.maximum(q[1],q[2]),4,mode='nearest')+pay+.002; R1=np.maximum(R1,R0+ac*h/.12)
            def f(u,v,R0=R0,R1=R1,y=y,h=h,son=i==len(hs)-1): t=t0+(t1-t0)*u; k=np.abs(u*2-1); r=np.interp(t,th,R0)*(1-v)+np.interp(t,th,R1)*v+.006*sin(v*pi)-.004*k**6; yy=y-h*v-(uc if son else uc*.35)*(1-k**2.2)*v**2+sar_*0; return sin(t)*r,yy,cos(t)*r
            g=levha(f,nu,nv); g=(g[0],g[1],kenaroz(g[0],g[1])); w=W(g[0]) if callable(W) else (W or s.etekw(g[0],yon)); w2=[(k,np.r_[z,z]) if np.ndim(z) else (k,z) for k,z in w]; s.M.ekle(f'{ad}{i}',kalin(g,kal),mat,w2,ikiz=ikiz,aci=55,yog=yog,golgesiz=int(i<len(hs)-1),**{**mp,**(mats[i%len(mats)] if mats else {})})
            if biye_: t=np.linspace(0,1,26); P=np.concatenate([np.stack(f(np.zeros(6),np.linspace(.12,1,6)),1)[:-1],np.stack(f(t,np.ones(26)),1),np.stack(f(np.ones(6),np.linspace(1,.12,6)),1)[1:]]); gb=biye(P,biye_[1],30,5,False,yum=1); s.M.ekle(f'{ad}{i}b',gb,biye_[0],W(gb[0]) if callable(W) else (W or s.etekw(gb[0],yon)),ikiz=ikiz,aci=180,yog=.8,**zem)
            y-=h*bin
    def pelerindis(s,I,pay=.014,y0=.95,ad='pelerin'): # pelerin sırt zırhının dışında kalsın
        X=s.H[ad]; nv,nu=s.PE['nv'],s.PE['nu']; th=np.arctan2(X[:,0],X[:,2]); r=np.hypot(X[:,0],X[:,2]); m=X[:,1]>y0; rr=np.zeros(len(X)); rr[m]=I.r(th[m],X[m,1]); g=np.where(m&(rr>0),np.maximum(rr+pay-r,0),0).reshape(nv,nu); from scipy.ndimage import maximum_filter; g=np.maximum(gF(maximum_filter(g,7),(4,3),mode='nearest'),g*.98)
        for i in range(1,nv): g[i]=np.maximum(g[i],g[i-1]*.93) # aşağıya yumuşak akış
        g=gF(g,(2,1.5),mode='nearest').ravel(); s.H[ad]=X+np.stack([sin(th)*g,0*g,cos(th)*g],1)
    # ------------------------------------------------------------ baş
    def tolga(s,pay=.017,tepe=.020,alt=.12,kusak=True,serit_=4,tur='celik',kt='altin',sivri=None,yog=1.7,cat=None,renk=None): # yuvarlak tolga; tepe: sivrilik (m)
        yz_=s.kubbe(pay); c0=v3(0,s.GY+.030,.012); ek=dict(cat=cat) if cat else {}; ek.update(dict(renk=renk) if renk else {}); A_=np.linspace(0,TAU,49); B_=np.r_[np.linspace(alt,1.2,9),1.38,1.52,pi/2-.005]; yuk=lambda b:(np.clip((b-.75)/.82,0,1)**2.0*tepe); s.tyuz=lambda a,b,dr=0.:yz_(a,b,dr)+v3(0,1,0)*np.broadcast_to(yuk(np.asarray(b,float)),np.broadcast(np.asarray(a),np.asarray(b)).shape)[...,None]
        G=s.tyuz(A_[None],B_[:,None]); w_=np.linalg.norm(np.diff(G[0],axis=0),axis=1).sum(); g=izgara(G,np.stack(np.broadcast_arrays((B_-B_[0])[:,None]*.115,A_[None]/TAU*w_),-1)); s.M.ekle('tolga',kalin(g,.004),'zirhli','Head',aci=60,yog=yog,taban=tur,kt=kt,**ek)
        if serit_:
            L=[]
            for a in np.arange(serit_)*TAU/serit_: bq=np.linspace(alt+.02,1.50,15); P=s.tyuz(a,bq,.0045); n=nrm(P-c0); L.append(serit(P,n,np.tile(v3(cos(a),0,-sin(a)),(15,1)),.024,.0040))
            s.M.ekle('tolgaserit',birlestir(L),'zirhli','Head',aci=50,yog=2.,taban='bronz' if kt!='gumus' else 'kara',dg=(.0045,.0195),kt=kt)
        if kusak:
            a_=np.linspace(0,TAU,57); K=[s.tyuz(a_,alt-.03+db,dr) for dr,db in ((-.001,-.115),(.0055,-.112),(.0070,0),(.0055,.112),(-.001,.115))]; K=np.array(K); w_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K[2],axis=0),axis=1))]; hk=float(np.linalg.norm(K[3][0]-K[1][0])); g=izgara(K,np.stack(np.broadcast_arrays(np.array([0,.0002,hk/2,.0002,0])[:,None],w_[None]),-1)); s.M.ekle('tolgakusak',g,'zirhli','Head',aci=50,yog=2.,taban=tur,kb=(.0,.0032),dg=(.0055,.0135),kt=kt,**ek)
        tp=s.tyuz(0.,pi/2-.01)+v3(0,-.002,0); s.ttep=tp
        if sivri: s.M.ekle('tolgatepe',tasi(torna([(.0300,-.012),(.0310,-.004),(.0220,.006),(.0120,.014),(.0100,.024),(.0135,.030),(.0120,.036),(.0050,.036+sivri*.35),(.0001,.036+sivri)],18),None,tp),kt,'Head',yog=1.5,**zem)
        return s.tyuz
    def bant(s,b0=.22,yari=.11,pay=.012,eg=.0,tur='kara',kt='altin',mat='zirhli',ad='tacbant',yog=2.,**mp): # taç bandı: b0 yükselme açısı, yari yarı en (açı)
        ky=s.kubbe(pay); a_=np.linspace(0,TAU,57); bm=lambda a:b0-eg*(1-np.cos(a))/2; X=np.array([ky(a_,bm(a_)+db,dr) for dr,db in ((-.003,-yari*1.05),(.0036,-yari),(.0056,0),(.0036,yari),(-.003,yari*1.05))]); w_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[2],axis=0),axis=1))]; hk=float(np.linalg.norm(X[3][0]-X[1][0])); g=izgara(X,np.stack(np.broadcast_arrays(np.array([0,.0002,hk/2,.0002,0])[:,None],w_[None]),-1)); s.M.ekle(ad,g,mat,'Head',aci=60,yog=yog,taban=tur,kb=(0,.0028),dg=(.0045,max(hk/2,.012)),kt=kt,**mp); return lambda a,db=0.,dr=0.:ky(a,bm(np.asarray(a,float))+db,dr)
    def ismaske(s,pay=.0075,y0=None,y1=None,gen=1.12,goz=(.0185,.0072),agiz=True,yum=3,tur='bronz',kt='altin',kal=.0035,n=1500,biyik=True,kas=True,yog=2.2,renk=None,cat=None,ad='maske'): # demir savaş maskesi: yüzün kendi biçimi, göz ve ağız yarığı, kabartma bıyık ve kaş
        V,F,GY=s.V,s.F,s.GY; y0=GY-.128 if y0 is None else y0; y1=GY+.050 if y1 is None else y1; m=(s.wo('Head','Chest')>.6)&(V[:,1]>y0-.03)&(V[:,1]<y1+.03)&(np.abs(V[:,0])<.10)&(V[:,2]>-.02); v,f,_=kes(V+s.N*pay,F,m); v,f=bol(v,f); v=yumusat(v,f,yum+4,.5); v,f=bol(v,f); v=yumusat(v,f,yum); th=np.arctan2(np.abs(v[:,0]),v[:,2]-.012); ex,ey=s.EY[0],s.EY[1]
        gd=np.hypot((np.abs(v[:,0])-ex)/goz[0],(v[:,1]-ey-.16*(np.abs(v[:,0])-ex))/goz[1]); d=np.minimum.reduce([(gen-th)*.09,v[:,1]-y0-.055*np.clip(th/gen,0,1)**2.2,y1-v[:,1]+.018*np.exp(-(v[:,0]/.02)**2)*0,(gd-1)*goz[1]]); 
        if agiz: my=GY-.0755; d=np.minimum(d,(np.hypot(v[:,0]/.021,(v[:,1]-my)/.0042)-1)*.0042)
        v,f=dilimle(v,f,d); nv_=vnor(v,f); a,b=seyrek(v,f,n); g=kalin((a,b,kenaroz(a,b)),kal); ek=dict(renk=renk) if renk else {}; ek.update(dict(cat=cat) if cat else {}); s.M.ekle(ad,g,'zirhli','Head',aci=120,hi=(v,nv_),yog=yog,taban=tur,kb=(0,.0030),kt=kt,**ek); T=agac(v,ucg(f)); yz=lambda x,y,dz=0.:v3(x,y,(lambda h:h[0][2] if h[0] is not None else .10)(T.ray_cast(Vector(v3(x,y,.4)),Vector((0,0,-1)),.5))+dz); s.maskz=yz; L=[]
        if biyik:
            for sx in (1,-1): P=np.array([yz(sx*.004,GY-.059,.001),yz(sx*.018,GY-.063,.003),yz(sx*.034,GY-.080,.003),yz(sx*.043,GY-.104,.003),yz(sx*.041,GY-.118,.004)+v3(sx*.004,-.022,.004)]); Q=egri(P,18)[0]; L.append(tup(Q,np.interp(np.linspace(0,1,18),[0,.2,.6,1.],[.0040,.0058,.0046,.0006]),6,None))
        if kas:
            for sx in (1,-1): P=np.array([yz(sx*.006,ey+.008,.003),yz(sx*.022,ey+.0165,.005),yz(sx*.044,ey+.0275,.005),yz(sx*.064,ey+.0300,.004)]); Q=egri(P,16)[0]; L.append(tup(Q,np.interp(np.linspace(0,1,16),[0,.3,.7,1.],[.0045,.0072,.0055,.0010]),6,None))
        if L: s.M.ekle(ad+'kabart',birlestir(L),kt,'Head',aci=180,yog=1.8,**zem)
    def vizor(s,y0=None,y1=None,gen=1.22,yari_=.0062,tur='celik',kt='altin',kor_=('#ff5a12','#ffd98a'),guc=2.,ek=.012,cat=None,renk=None,delik=True,dikey=False,yog=2.): # yüzsüz savaş siperi: sivri burunlu kabuk, göz yarığından kor
        GY=s.GY; y0=GY-.150 if y0 is None else y0; y1=GY+.062 if y1 is None else y1; nu,nv=120,104; u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); I=s._yzI=Isin([(lambda k:(k[0],ucg(k[1])))(kes(s.V,s.F,s.wo('Head','Chest')>.5))]) if not hasattr(s,'_yzI') else s._yzI
        a=(u-.5)*2*gen; y=y1+(y0-y1)*v; R=np.stack([I.r(a[i],y[i]) for i in range(nv)]); R=np.maximum(R,.080); R=gF(np.maximum(R,gF(R,6,mode='nearest')),(7,7),mode='nearest')+ek; R=R+.026*np.exp(-(a/.17)**2)*(1-.25*v)+.006*np.exp(-((v-.42)/.05)**2)*np.exp(-(a/.8)**2); R=R*(1-.10*ss(v,.72,1.)*(1-np.exp(-(a/.5)**2)*.5)); X=np.stack([R*sin(a),y,R*cos(a)],-1); x=np.abs(X[...,0]); d=np.minimum.reduce([(gen-np.abs(a))*.09,(1-v)*(y1-y0),v*(y1-y0)+.05]); ey=GY-.002+.30*(x-.036); g_=np.maximum(np.abs(X[...,1]-ey)/yari_,np.abs(x-.036)/.027)-1; d=np.minimum(d,g_*yari_)
        if dikey: d=np.minimum(d,(np.maximum(np.abs(X[...,0])/.0035,np.abs(X[...,1]-(GY-.085))/.050)-1)*.0035)
        if delik:
            for i in range(3):
                for j in range(3): d=np.minimum(d,(np.maximum(np.abs(x-.020-.015*j)/.0030,np.abs(X[...,1]-(GY-.074-.012*j))/.0190)-1)*.0030) if i==0 else d
        v_,f_=X.reshape(-1,3),ucgen(dortlu(nv,nu)); v_,f_=bol(v_,f_); from scipy.interpolate import RegularGridInterpolator as RG; dd=cKDTree(X.reshape(-1,3)).query(v_,k=4); w=1/np.maximum(dd[0],1e-6); d_=(d.ravel()[dd[1]]*w).sum(1)/w.sum(1); v_,f_=dilimle(v_,f_,d_); nn=vnor(v_,f_); f_=f_ if (nn*(v_*[1,0,1])).sum()>0 else f_[:,::-1]; nn=vnor(v_,f_); p_,q_=seyrek(v_,f_,2300); ekm={k:z for k,z in dict(cat=cat,renk=renk).items() if z}; s.M.ekle('vizor',kalin((p_,q_,kenaroz(p_,q_)),.0035),'zirhli','Head',aci=60,hi=(v_,nn),yog=yog,taban=tur,kb=(0,.0026),kt=kt,**ekm); L=[levha(lambda u,v,R=R:(lambda aa,yy:(lambda r:(sin(aa)*r,yy,cos(aa)*r))(np.interp(aa,a[0],R[int(nv*.29)])-.009))((u-.5)*1.5,GY+.014-.026*v),18,3)]
        if dikey or delik: L.append(levha(lambda u,v:(lambda aa,yy:(lambda r:(sin(aa)*r,yy,cos(aa)*r))(np.interp(aa,a[0],R[int(nv*.62)])-.012))((u-.5)*1.1,GY-.045-.062*v),12,4))
        s.M.ekle('vizorkor',birlestir(L[:1]),'kor','Head',aci=180,yog=1.2,kes=False,renkler=kor_,guc=guc); len(L)>1 and s.M.ekle('vizorkor2',L[1],'kor','Head',aci=180,yog=.6,kes=False,renkler=('#5a1204','#a8300a'),guc=guc*.35); return lambda aa,yy,dr=0.:(lambda r:v3(sin(aa)*r,yy,cos(aa)*r))(float(np.interp(aa,a[0],R[int(np.clip((y1-yy)/(y1-y0),0,1)*(nv-1))]))+dr)
    def pece(s,yb=None,alt=1.455,a0=.95,genlik=(.150,.158,.150,.145),W=None,**mp): # tolga altından sarkan örme zırh peçe (yanlar ve arka)
        Pm=[]; tt=np.linspace(a0,TAU-a0,61); nr=16; yB=s.tyuz(tt,-.015 if yb is None else yb,.0)
        for j in range(nr): q=j/(nr-1); y=yB[:,1]+(alt-yB[:,1])*q; r0=np.hypot(yB[:,0],yB[:,2]); th=np.arctan2(yB[:,0],yB[:,2]); hed=np.interp(np.abs(th),[0,1.57,2.4,pi],genlik); r=r0+(hed-r0)*ss(q,.15,1.)+.004+.0035*sin(np.arange(61)*.75)*q; Pm.append(np.stack([sin(th)*r,y,cos(th)*r],1))
        Pm=np.array(Pm); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Pm[6],axis=0),axis=1))]; Hm=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Pm[:,30],axis=0),axis=1))]; g=izgara(Pm,np.stack(np.broadcast_arrays(L_[None],Hm[:,None]),-1)); w=ss(g[0][:,1],1.47,1.60); s.M.ekle('pece',kalin(g,.0035),'orgu_zirh',[('Head',np.r_[w,w]),('Chest',1-np.r_[w,w])],aci=120,yog=1.5,kes=False,su=105.,sv=118.,**mp)
    def ickafa(s,renk='#0b0908',alt=1.47): # maskenin arkasındaki karanlık
        V=s.V; m=(V[:,1]>alt)&(np.abs(V[:,0])<.14)&(s.wo('Head','Chest')>.6); v,f,_=kes(V-s.N*.003,s.F,m); a,b=seyrek(v,f,360); w=ss(a[:,1],1.51,1.57); s.M.ekle('ickafa',(a,b,np.stack([a[:,0]*0+.1,a[:,1]],1)),'kosele',[('Head',w),('Chest',1-w)],aci=180,yog=.3,kenar=0,renk=renk,renk2=renk)
    def korgoz(s,r=.0135,z=.004,renkler=('#ff5a12','#ffe0a0'),guc=2.2,ez=.62): s.M.ekle('korgoz',tasi(kure((0,0,0),(r*1.15,r*ez,r*.6),12,8),None,tuple(s.EY+v3(0,0,z))),'kor','Head',ikiz=True,aci=180,yog=1.6,kes=False,renkler=renkler,guc=guc)
    def gozkor(s,renkler=('#ff4a0c','#ffd27a'),guc=2.4): # bas() ile gelen gözleri ışıt
        p=[q for q in s.M.PR if q['ad']=='goz'][-1]; p['mat']='kor'; p['mp'].clear(); p['mp'].update(renkler=renkler,guc=guc,fo=90)
    def yazit(s,yer,t0,t1,en=.030,kal=.0085,tur='kara',isi=('#e23a0a','#ffc468'),guc=1.5,kt='gumus',ad='yazit',**mp): # namlu oluğunda iki yüze yazı şeridi: yer(t) kilic()'in döndürdüğü orta çizgi
        t=np.linspace(t0,t1,16); C=np.stack([yer(q) for q in t]); T=nrm(np.gradient(C,axis=0)); L=[]
        for sy in (1,-1): B=np.cross(T,v3(0,sy,0)); L.append(serit(C+v3(0,sy*kal,0),np.tile(v3(0,sy,0),(16,1)),B,en,.0015)); g=L[-1]; b=((g[0]-C[0])@nrm(C[-1]-C[0])); a=np.einsum('ij,j->i',g[0]-C[0],nrm(np.cross(nrm(C[-1]-C[0]),v3(0,1,0)))) if 1 else 0; L[-1]=(g[0],g[1],np.stack([a*sy*1.+en/2,b],1))
        s.silah(ad,birlestir(L),'zirhli',aci=40,yog=2.4,taban=tur,yz_=(en*.14,en*.72),isi=isi,guc=guc,kt=kt,**mp)
    # ------------------------------------------------------------ omuz ve kol
    def omuzdiken(s,f,L,mat='celik',kt=None,W=None,ikiz=True,**mp): # f: omuzyap yüzeyi; L: (u,v,boy,r,yukarı pay)
        G=[]
        for u,v,boy,r_,yk in L: p=np.array(f(np.array([u]),np.array([v]))).ravel(); e=.02; a_=np.array(f(np.array([u+e]),np.array([v]))).ravel()-np.array(f(np.array([u-e]),np.array([v]))).ravel(); b_=np.array(f(np.array([u]),np.array([v+e]))).ravel()-np.array(f(np.array([u]),np.array([v-e]))).ravel(); n=nrm(np.cross(a_,b_)); n=n if n@(p-s.SH-(s.EL-s.SH)*.3)>0 else -n; G.append(diken(p-n*.006,nrm(n+v3(0,yk,0)),boy,r_,egr=v3(0,boy*.30*(yk>0),0),yassi=.62,b0=nrm(b_)))
        s.M.ekle('omuzdiken',birlestir(G),mat,W or [('Chest',.42),('UpperArm.L',.58)],ikiz=ikiz,aci=50,yog=1.3,**{**zem,**mp})
    def eldiven(s,tur='celik',kt='altin',parmak=True,cat=None,renk=None,**mp): # el üstü zırhı: üç bindirmeli levha ve boğum başlıkları
        K_=np.array([s.j(f'finger{q}-1.L') for q in (2,3,4,5)]); c=K_.mean(0); h=nrm(c-s.WR); b0=nrm(s.E['b0']); sr=nrm(np.cross(h,b0)); 
        T=agac(s.V,ucg(s.F)); L=np.linalg.norm(c-s.WR); sg=1 if (np.mean([(T.ray_cast(Vector(s.WR+h*L*.6+q*sr*.12),Vector(-q*sr),.12)[3] or 0)*q for q in (1,-1)]))*0==0 else 1; ey=[s.j(f'finger{q}-2.L') for q in (2,3,4,5)]; pal=nrm(np.mean(ey,0)-c); sr=sr if sr@(pal-h*(pal@h))<0 else -sr; ek=dict(cat=cat) if cat else {}; ek.update(dict(renk=renk) if renk else {})
        def f(i):
            def g(u,v): t=(-.10+.36*i+.44*v)*L; x=(u-.5)*2; w=.042+.004*i; r=np.zeros(np.broadcast(u,v).shape); X=np.broadcast_to(x,r.shape); tt=np.broadcast_to(t,r.shape); P=s.WR+h*tt[...,None]+b0*(X*w)[...,None]; Z=np.array([(lambda q:.10-q[3] if q[0] is not None else .012)(T.ray_cast(Vector(p+sr*.10),Vector(-sr),.10)) for p in P.reshape(-1,3)]).reshape(r.shape); Z=np.maximum(Z,.012-.010*np.abs(X)**3)+.0045+.0015*(2-i)+.003*np.broadcast_to(v,r.shape); Z=Z-.014*np.abs(X)**6; Q=P+sr*Z[...,None]; return Q[...,0],Q[...,1],Q[...,2]
            return g
        s.levhalar('elzirh',[(f(i),8,3,.003) for i in (2,1,0)],'zirhli',lambda i:'Hand.L',ikiz=True,yog=1.6,aci=60,biye_=None,taban=tur,kb=(.0,.0022),kt=kt,**ek)
        if parmak:
            G=[]
            for q in (2,3,4,5):
                for i in (1,2):
                    a,b=s.j(f'finger{q}-{i}.L'),s.j(f'finger{q}-{i+1}.L'); d=nrm(b-a); n=nrm(sr-d*(sr@d)) if i==1 else nrm(nrm(np.cross(b0,d))*np.sign(np.cross(b0,d)@(sr+h*.8))); w=np.cross(d,n); l=np.linalg.norm(b-a)
                    def g(u,v,a=a,d=d,n=n,w=w,l=l): an=(u-.5)*2.5; r=.0125-.0008*(i-1); P=a+d*((v*1.02-.08)*l)[...,None]+w*(sin(an)*r)[...,None]+n*(cos(an)*r+.0015)[...,None]; return P[...,0],P[...,1],P[...,2]
                    G.append(kalin(levha(g,5,2),.002))
            s.M.ekle('parmakzirh',birlestir(G),tur if not renk else 'karacelik','Hand.L',ikiz=True,aci=50,yog=1.1,**zem)
    # ------------------------------------------------------------ silahlar (yerel: x yan, y sırt, z namlu)
    def kilic(s,z0=.10,boy=1.05,en=.052,kal=.009,uc=.16,egri_=0.,oluk=.30,dis=None,tur='celik',kt='altin',yazi=None,isi=None,cat=None,catr=None,yog=1.9,ad='namlu',n=22,en_=None,**mp): # çift ağızlı ya da eğri namlu; dis: ağızdaki çentik işlevi, en_(t): en çarpanı
        t=np.linspace(0,1,n); W=en*np.where(t>1-uc,np.sqrt(np.clip(1-((t-(1-uc))/uc)**2.,0,1)) if egri_ else np.clip((1-t)/uc,0,1)**.8,1.); W=W*(en_(t) if en_ else 1.); W=np.maximum(W,.0006); kx=egri_*t**1.7; Z=z0+boy*t; P=[]
        for sy in (1,-1): P.append(np.stack([np.stack([kx+q*W,0*t+sy*kal*k*np.minimum(1,W/en*1.6+.05),Z],1) for q,k in ((-1.,0.),(-.72,.72),(-oluk,1.),(0,.62 if oluk>0 else 1.),(oluk,1.),(.72,.72),(1.,0.))],1))
        G=[]; 
        for sy,X in zip((1,-1),P): A=np.stack([W[:,None]*np.array([0,.28,1-oluk,1,1-oluk,.28,0])[None],np.broadcast_to(Z[:,None]-z0,(n,7))],-1); G.append(izgara(X,A,ters=sy<0))
        g=birlestir(G); ek={k:v for k,v in dict(yz_=yazi,isi=isi,cat=cat,catr=catr).items() if v}; s.silah(ad,g,'zirhli',aci=28,yog=yog,taban=tur,kt=kt,**ek,**mp); return lambda t_:v3(egri_*t_**1.7,0,z0+boy*t_)
    def kabza(s,bas=-.20,son=.10,r=.0150,renk='#33221a',renk2='#110a06',topuz=.026,kt='altin',tamga=None): # sap, sargı, topuz
        g=tup(np.array([(0,0,bas),(0,0,(bas+son)/2),(0,0,son)]),[r*.96,r*1.05,r],12,24,b0=(0,1,0)); s.silah('kabza',g,'kosele',aci=180,yog=1.,kenar=0,renk=renk2,renk2=renk2); n_=max(5,int((son-bas)/.026)); a=np.linspace(0,TAU*n_,n_*12); s.silah('kabzasarg',serit(np.stack([sin(a)*r*1.10,cos(a)*r*1.10,np.linspace(bas+.012,son-.012,len(a))],1),np.stack([sin(a),cos(a),0*a],1),np.tile(v3(0,0,1),(len(a),1)),.020,.0024),'kosele',aci=60,yog=1.,renk=renk,renk2=renk2)
        s.silah('topuz',tasi(torna([(r*.9,.012),(r*1.35,.006),(r*1.30,-.004),(topuz*.62,-.012),(topuz,-.030),(topuz*.92,-.046),(topuz*.45,-.060),(.0001,-.066)],18),don(90)@don(0) if 0 else np.array([[1,0,0],[0,0,-1],[0,1,0]],float).T,(0,0,bas)),kt,yog=1.5)
    def balcak(s,z=.10,gen=.13,r=.014,egr=.05,kt='altin',uc=.020,yass=.8): # siper: iki ucu namluya kıvrık
        P=np.array([(-gen,0,z+egr),(-gen*.6,0,z+egr*.28),(0,0,z),(gen*.6,0,z+egr*.28),(gen,0,z+egr)]); Q=egri(P,26)[0]; k=np.abs(np.linspace(-1,1,26)); g=tup(Q,r*np.interp(k,[0,.18,.8,1.],[1.5,1.,.82,1.1]),10,None,rb=r*yass*np.interp(k,[0,.18,.8,1.],[1.5,1.,.82,1.1]),b0=(0,1,0)); L=[g]+[tasi(kure((0,0,0),(uc,uc*.8,uc),12,8),None,p) for p in (P[0],P[-1])]; s.silah('balcak',birlestir(L),kt,aci=60,yog=1.6)
