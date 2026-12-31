"""kuslar.py: yırtıcı kuş gövdesi (Uçar Han, Karakuş, Demir Kuş). Kemik yerleri oyundaki kuş iskeletiyle aynıdır (Body, Neck, Head, Jaw, Tail, Wing1-3, Leg), dinlenme dönmeleri sıfırdır; oyunun uçuş kodu olduğu gibi sürer.
Yönler: +z baş, +y sırt, +x sol kanat."""
from dev import *; from malzeme import fbm
KB_=dict(Body=(0,0,0),Neck=(0,.10,.34),Head=(0,.23,.51),Jaw=(0,.20,.56),Tail=(0,0,-.40),W1=(.13,.10,.12),W2=(.68,.10,.12),W3=(1.28,.10,.12),Leg=(.09,-.17,-.10),Foot=(.135,-.40,-.10))
def tuy(p,d,s,l,w,eg=.05,ka=.22,n=6,on=.62,rs=None,yr=0.,sv=0.): # kökten uca kavisli tüy: d yön, s enine; on: ön yaprağın darlığı, yr: yırtık payı
    p=np.asarray(p,float); d=nrm(np.asarray(d,float)); s=np.asarray(s,float); s=nrm(s-d*(s@d)); m=np.cross(d,s); m=m if m[1]>=0 or abs(m[1])<1e-6 else -m; t=np.linspace(0,1,n)**.92; W=w*np.interp(t,[0,.05,.20,.70,.90,1.],[.10,.30,.82,1.,.70,.05]); V=[];A=[]
    for i,q in enumerate(t):
        c=p+d*l*q-m*(eg*l*q*q)+s*(sv*l*q*q); wl=W[i]; wr=W[i]*on
        if rs is not None and 1<i<n-1: wl*=1-yr*rs.rand(); wr*=1-yr*rs.rand()
        V+=[c-s*wr-m*ka*wr,c+m*.004*(1-q),c+s*wl-m*ka*wl]; A+=[(-1,q),(0,q),(1,q)]
    F=[]
    for i in range(n-1):
        for k in (0,1): a,b,c_,e=3*i+k,3*i+k+1,3*i+k+3,3*i+k+4; F+=[(a,b,e),(a,e,c_)]
    V=np.array(V); F=np.array(F); nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]).sum(0); return V,(F if nn@m>0 else F[:,::-1]),np.array(A,float)
def kanatw(x): a=ss(x,.58,.78); b=ss(x,1.20,1.36); return [('Wing1.L',1-a),('Wing2.L',a*(1-b)),('Wing3.L',a*b)]
class Kus(Dev):
    def __init__(s,ad,tohum,TUY,GAGA,AYAK,yr=.18,iri=1.,ex=1.): # TUY: dict(ana, ortu, govde) malzeme değerleri
        M=Model(ad); Dev.__init__(s,M,{},tohum); rs=s.rs; s.T_=TUY; K=KB_
        M.kemik('Body',None,K['Body'],(0,0,.3)); M.kemik('Neck','Body',K['Neck'],K['Head']); M.kemik('Head','Neck',K['Head'],(0,.26,.70)); M.kemik('Jaw','Head',K['Jaw'],(0,.19,.72)); M.kemik('Tail','Body',K['Tail'],(0,0,-.9))
        for a,u,b,c in (('Wing1','Body','W1','W2'),('Wing2','Wing1.L','W2','W3')): M.kemik(a+'.L',u,K[b],K[c],1)
        M.kemik('Wing3.L','Wing2.L',K['W3'],(1.75,.10,.12),1); M.kemik('Leg.L','Body',K['Leg'],K['Foot'],1); M.kemik('Foot.L','Leg.L',K['Foot'],(.14,-.66,.0),1)
        H=Heykel(.03); H.el((0,-.01,.02),(.185*iri,.185*iri,.330),'Body',(-4,0,0),k=.07).el((0,-.045,.20),(.165*iri,.180*iri,.200),'Body',(-24,0,0),k=.07).el((0,.045,-.24),(.125,.095,.200),'Body',(6,0,0),k=.07).ko((0,.06,.26),(0,.225,.485),.140*iri,.082,'Neck',k=.07); H.el((.135,.075,.12),(.110,.085,.140),'Body',(0,0,14),k=.05,sim=1)
        H.ko((.10,-.13,-.07),(.130,-.36,-.055),.108,.050,'Leg.L',.86,1.15,k=.05,sim=1); s.M.heykel('beden',H,1500,'telek',hh=.0125,t=.045,yog=.5,ek=lambda p:(fbm(p,14)-.5)*.010,boy=.2,**TUY['govde']); s.M.PR[-1]['A'][:]=[.5,.35]
        # baş
        H=Heykel(.012); H.el((0,.268,.555),(.070,.062,.090),'Head',k=.02).el((0,.255,.625),(.050,.045,.050),'Head',k=.02).ko((.018,.303,.628),(.066,.292,.572),.0150,.0120,'Head',k=.012,sim=1).el((.044,.240,.590),(.030,.034,.044),'Head',k=.016,sim=1).ko((0,.17,.44),(0,.24,.52),.085,.066,'Neck',k=.03).el((.056,.272,.606),(.022,.0165,.0215),'Head',(0,34,0),op=-1,k=.006,sim=1); s.M.heykel('bas',H,1500,'pulbacak',hh=.0058,t=.02,yog=1.6,ek=lambda p:(fbm(p*np.array([1,1,.5]),46)-.5)*.0055,**TUY.get('yuz',dict(renk='#4a525c',koyu='#14171c')))
        H=Heykel(.008); H.ko((0,.262,.640),(0,.262,.735),.0430,.0360,'Head',.74,1.05,k=.012).ko((0,.262,.735),(0,.230,.792),.0340,.0200,'Head',.70,1.1,k=.014).ko((0,.232,.790),(0,.170,.806),.0190,.0012,'Head',.8,1.,k=.010).el((0,.276,.655),(.036,.030,.036),'Head',k=.010).el((0,.205,.700),(.050,.024,.080),'Head',op=-1,k=.006).el((.026,.272,.690),(.010,.0065,.013),'Head',(0,0,-20),op=-1,k=.004,sim=1); s.M.heykel('gaga',H,1000,GAGA[0],hh=.0046,yog=1.8,**GAGA[1])
        H=Heykel(.006); H.ko((0,.200,.585),(0,.192,.745),.0330,.0120,'Jaw',1.,.55,k=.012).ko((0,.193,.740),(0,.199,.772),.0120,.0030,'Jaw',1.,.6,k=.008).el((0,.224,.680),(.024,.020,.090),'Jaw',op=-1,k=.005).ko((0,.17,.50),(0,.196,.600),.052,.034,'Jaw',.95,.8,k=.02); s.M.heykel('altgaga',H,600,GAGA[0],hh=.0046,yog=1.4,**GAGA[1])
        s.M.ekle('dil_',tup(np.array([(0,.190,.58),(0,.203,.66),(0,.207,.725)]),[.016,.014,.003],8,8,rb=[.007,.006,.002],b0=(0,1,0)),'cilt','Jaw',kes=False,aci=180,yog=1.,renk='#7a2a26',a0=0); s.goz_=v3(.050,.2715,.604)
        s.ayak(AYAK); s.kanat(yr); s.kuyruk(yr); s.govdetuy(); s.bastuy(TUY.get('basr',TUY['govde'])); s.koltuy()
    def gozler(s,ic,dis,guc=1.1): R=don(0,58); s.M.ekle('goz',kure(s.goz_,(.0165,.0160,.0165),14,10),'cukurgoz','Head',ikiz=True,kes=False,aci=180,yog=1.6,gz=[(s.goz_,R,.98)],ic=ic,dis=dis,ak='#0b0d10',guc=guc)
    def ayak(s,A):
        b0=v3(.135,-.36,-.095); b1=v3(.140,-.620,-.020); H=Heykel(.012); H.ko((.128,-.32,-.070),b0,.052,.040,'Foot.L',k=.02).ko(b0,b1,.034,.026,'Foot.L',.86,1.1,k=.02).el(b1,(.040,.028,.046),'Foot.L',k=.018); L=[]
        for a,l,r in ((-34,.150,.0205),(0,.175,.0225),(34,.150,.0205),(180,.110,.0220)):
            d=don(0,a+4)@v3(0,0,1); p=b1+d*.022; k1=p+d*l*.48+v3(0,.026,0); k2=p+d*l+v3(0,-.012,0); H.ko(p,k1,r*1.05,r*.92,'Foot.L',k=.012).ko(k1,k2,r*.92,r*.80,'Foot.L',k=.010).el(k1,(r*1.12,)*3,'Foot.L',k=.008).el(p+d*l*.80+v3(0,-.012,0),(r*1.05,r*.75,r*1.05),'Foot.L',k=.008); L.append(boynuz([k2-d*.012+v3(0,.004,0),k2+d*.045+v3(0,.012,0),k2+d*.085+v3(0,-.022,0),k2+d*.094+v3(0,-.072,0)],np.array([.0175,.0165,.0110,.0010])*(1.15 if a==180 else 1.),8,9))
        s.M.heykel('ayak',H,1100,'pulbacak',hh=.0062,t=.02,yog=1.5,**A[0]); s.M.PR[-1]['ikiz']=True; s.M.ekle('pence',birlestir(L),A[1],'Foot.L',ikiz=True,kes=False,aci=70,yog=1.3,**(A[2] if len(A)>2 else {}))
    kz=staticmethod(lambda x:np.interp(x,[.13,.40,.68,1.0,1.28,1.55,1.76],[.10,.115,.075,.135,.165,.130,.060])) # kanat ön kenarı
    def kanat(s,yr):
        rs=s.rs; T=s.T_; kz=s.kz; X=np.linspace(.08,1.74,26); P=np.stack([X,np.full(26,.10),kz(X)-.012],1); r=np.interp(X,[.08,.3,.68,1.28,1.74],[.075,.060,.046,.034,.010]); g=tup(P,r,8,None,b0=(0,1,0),rb=r*.80); s.M.ekle('kanatkol',(g[0],g[1],g[2]*0+[.5,.3]),'telek',kanatw(g[0][:,0]),ikiz=True,kes=False,aci=180,yog=.6,boy=.2,**T['govde'])
        def dizi(ad,L,mt,yog): # L: tüyler, her biri tek ağırlıkla
            G=[];XX=[]
            for p,d,l,w,eg,up in L: q=tuy(p,d,np.cross(d,v3(0,1,0)),l,w,eg*up,.20*up,n=8 if l>.35 else 5,rs=rs,yr=yr if l>.25 else yr*.5,sv=.05*np.sign(d[0])*0); G.append(q); XX.append(np.full(len(q[0]),p[0]))
            x=np.concatenate(XX); s.M.ekle(ad,birlestir(G),'telek',kanatw(x),ikiz=True,kes=False,aci=180,yog=yog,golgesiz=0,boy=float(np.mean([q[2] for q in L])),**mt)
        def yon(x): a=np.radians(np.interp(x,[.10,.40,.68,1.0,1.28,1.42,1.55,1.66,1.74],[-4,-2,3,6,14,30,48,66,80])); return v3(sin(a),0,-cos(a))
        boyu=lambda x:np.interp(x,[.10,.40,.68,1.0,1.28,1.45,1.60,1.74],[.40,.46,.50,.54,.64,.80,.80,.62]); L=[]
        for i,x in enumerate(np.r_[np.linspace(.12,1.24,17),np.linspace(1.30,1.74,10)]): L.append((v3(x,.094-.0022*(i%2),kz(x)-.02),yon(x)+v3(0,-.02,0),boyu(x)*(1+.05*rs.randn()),np.interp(x,[.1,1.2,1.35,1.74],[.064,.064,.056,.044]),.05,1))
        dizi('ucus',L,T['ana'],1.0)
        for k,(oran,n,y,dz,w,ad,mt) in enumerate(((.52,24,.108,-.004,.044,'ortu0','ortu'),(.33,26,.120,.012,.040,'ortu1','ortu'),(.20,28,.128,.030,.034,'ortu2','govde'),(.50,20,.082,-.006,.046,'alt0','alt'),(.27,22,.070,.014,.040,'alt1','alt'))):
            L=[]; up=1 if k<3 else -1
            for i,x in enumerate(np.linspace(.10,1.72,n)): L.append((v3(x+.012*rs.randn(),y+.0025*(i%2)*up,kz(x)+dz),nrm(yon(x)+v3(0,.05*up,0)),boyu(x)*oran*(1+.08*rs.randn()),w*(1 if x<1.4 else .8),.16,up))
            dizi(ad,L,T.get(mt,T['ortu']),.9)
    def kuyruk(s,yr):
        rs=s.rs; L=[]
        for i in range(11): a=np.radians((i-5)*8.2); L.append(tuy(v3((i-5)*.014,.012-.004*abs(i-5)+.002*(i%2),-.36),v3(sin(a),-.03,-cos(a)),(cos(a),0,sin(a)),.66-.012*abs(i-5)**1.3,.058,.05,.18,8,1. if i==5 else .8,rs,yr))
        for i in range(9): a=np.radians((i-4)*9.); L.append(tuy(v3((i-4)*.016,.036-.004*abs(i-4),-.30),v3(sin(a),.02,-cos(a)),(cos(a),0,sin(a)),.30,.044,.06,.2,5,1.,rs,yr*.5))
        s.M.ekle('kuyruk',birlestir(L),'telek','Tail',kes=False,aci=180,yog=1.,boy=.6,**s.T_['ana'])
    def govdetuy(s,n=520):
        rs=s.rs; b=s.p('beden'); V,F=b['V'],b['F']; N=vnor(V,F); Tb=cKDTree(V); fa=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1); c=[]; 
        for i in rs.choice(len(F),9000,p=fa/fa.sum()): u=rs.rand(3)**.5; u/=u.sum(); c.append(V[F[i]].T@u)
        c=np.array(c); y=-9*np.ones(3); se=[]; boyf=lambda p:np.interp(p[2],[-.40,-.1,.2,.42,.52],[.17,.16,.13,.095,.075]) # sık yerleşim: seyrek örnek
        for p in c:
            l=boyf(p); 
            if p[2]>.49 or (p[1]<-.355): continue
            if not se or np.min(np.linalg.norm(np.array(se)-p,axis=1))>l*.30: se.append(p)
        L=[];W=[]
        for p in se: nn=N[Tb.query(p)[1]]; l=boyf(p)*(1+.15*rs.randn()); bk=p[1]<-.12 and abs(p[0])>.05 and p[2]<.05; ak=v3(0,-1.,-.15) if bk else v3(p[0]*.5,-.10,-1.); d=nrm(ak-nn*(ak@nn)+nn*.16); L.append(tuy(p-nn*.004,d,np.cross(d,nn),l,l*.24,-.10,.25,4,1.,rs,.1)); W.append(Tb.query(p)[1])
        G=[]
        for q,i in zip(L,W): # yüz dışa baksın
            f=q[1]; nn=np.cross(q[0][f[:,1]]-q[0][f[:,0]],q[0][f[:,2]]-q[0][f[:,0]]).sum(0); G.append((q[0],f if nn@N[i]>0 else f[:,::-1],q[2]))
        ix=np.concatenate([np.full(len(q[0]),i) for q,i in zip(L,W)]); s.M.ekle('govdetuy',birlestir(G),'telek',[(k,w[ix]) for k,w in b['W']],kes=False,aci=180,yog=.9,boy=.15,**s.T_['govde']); print('gövde tüyü',len(L))
    def ustune(s,ad,kay,n,l,w,yon,sec,kal,mt,W=None,ikiz=False,eg=-.10,ara=.30): # bir parçanın yüzüne pul gibi binen küçük tüyler
        rs=s.rs; b=s.p(kay); V,F=b['V'],b['F']; N=vnor(V,F); Tb=cKDTree(V); fa=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1); u=rs.rand(n,3)**.5; u/=u.sum(1,keepdims=True); c=(V[F[rs.choice(len(F),n,p=fa/fa.sum())]]*u[...,None]).sum(1); c=c[sec(c)]; se=np.zeros((0,3)); G=[]; ix=[]
        for p in c:
            ll=l(p) if callable(l) else l
            if len(se) and np.min(np.linalg.norm(se-p,axis=1))<ll*ara: continue
            se=np.r_[se,p[None]]; i=Tb.query(p)[1]; nn=N[i]; ak=yon(p); d=nrm(ak-nn*(ak@nn)+nn*kal); q=tuy(p-nn*.003,d,np.cross(d,nn),ll*(1+.15*rs.randn()),ll*w,eg,.25,4,1.,rs,.1); f=q[1]; m=np.cross(q[0][f[:,1]]-q[0][f[:,0]],q[0][f[:,2]]-q[0][f[:,0]]).sum(0); G.append((q[0],f if m@nn>0 else f[:,::-1],q[2])); ix.append(np.full(len(q[0]),i))
        ix=np.concatenate(ix); s.M.ekle(ad,birlestir(G),'telek',W(np.concatenate([q[0] for q in G])) if W else [(k,w_[ix]) for k,w_ in b['W']],kes=False,aci=180,yog=1.,boy=.10,ikiz=ikiz,**mt); return len(G)
    def bastuy(s,mt): e=s.goz_; s.ustune('bastuy','bas',5000,lambda p:np.interp(p[2],[.44,.52,.62],[.075,.052,.030]),.27,lambda p:v3(p[0]*2.2,(p[1]-.25)*1.2+.10,-1.),lambda c:(c[:,2]<.632)&(np.hypot(np.abs(c[:,0])-e[0],np.linalg.norm(c[:,1:]-e[1:],axis=1))>.026),.16,mt)
    def koltuy(s): s.ustune('koltuy','kanatkol',7000,lambda p:np.interp(p[0],[.1,1.2,1.7],[.105,.080,.055]),.27,lambda p:v3(.30+.5*ss(p[0],1.25,1.7),0,-1.),lambda c:c[:,0]>.10,.12,s.T_['govde'],W=lambda V:kanatw(V[:,0]),ikiz=True)
    def yele(s,n,boy,ren,z=(.36,.54),kal=1.,gen=.020,**k): # boyun yakası: sivri uzun tüyler
        rs=s.rs; L=[]
        for i in range(n): u=i/n; a=(i*2.399)%TAU; zz=z[0]+(z[1]-z[0])*u; c=v3(0,np.interp(zz,[.30,.51,.60],[.09,.225,.265]),zz); r=np.interp(zz,[.30,.51,.58],[.115,.076,.062]); q=v3(sin(a),cos(a)*.95,cos(a)*-.45); p=c+q*r; d=nrm(v3(sin(a)*.50,-.32+.35*cos(a),-1.)*1.); L.append(tuy(p,d,np.cross(d,nrm(q)),boy*(1.1-.4*u)*(1+.2*rs.randn()*.5),gen,-.12 if cos(a)>-.2 else .05,.3,5,1.,rs,.15))
        s.M.ekle('yele',birlestir(L),'telek',[('Neck',.8),('Body',.2)],kes=False,aci=180,yog=.9,boy=boy,**ren)
    def tepelik(s,n,boy,ren): L=[tuy(v3((i-(n-1)/2)*.012,.322-.0016*abs(i-(n-1)/2)**1.6,.555-.006*abs(i-(n-1)/2)),v3((i-(n-1)/2)*.09,.55,-.8),(1,0,0),boy*(1-.07*abs(i-(n-1)/2)),.0145,-.18,.3,6,1.,s.rs,.1) for i in range(n)]; s.M.ekle('tepelik',birlestir(L),'telek','Head',kes=False,aci=180,yog=1.1,boy=boy,**ren)
def gogusluk(K,ad,pay,sinir,mat,n,by,yog,c0=v3(0,-.02,.10),z0=.02,**k): # göğse oturan dövme levha; sinir(v,yo)>0 içerisi, yo(v,d): merkezden bakış yönü
    M=K.M; b=K.p('beden'); V,F=yumusat(b['V'],b['F'],6),b['F']; N=vnor(V,F); m=(b['V'][:,2]>z0)&(b['V'][:,1]>-.30); yo=lambda v,d:nrm(v-c0)@nrm(v3(*d)); v,f,_=kes(V+N*pay,F,m); v,f=bol(v,f); v=yumusat(v,f,3); v,f=dilimle(v,f,sinir(v,yo)); hn=vnor(v,f); a_,b_=seyrek(v,f,n); M.ekle(ad,kalin((a_,b_,kenaroz(a_,b_)),.008),mat,'Body',aci=70,hi=(v,hn),yog=yog,**k)
    if by: L=[biye(v[np.r_[q,q[:1]]],by[1],90,6,True,yum=2) for q in halkalar(f) if len(q)>20]; M.ekle(ad+'b',birlestir(L),by[0],'Body',aci=180,yog=1.,kes=False)
    return v,f
kanatr=lambda x:np.interp(x,[.08,.3,.68,1.28,1.74],[.112,.096,.080,.064,.036]) # kanat kolunun zırhlı yarıçapı
def kanatzirh(K,X,en,mats,by=None,mat='zirhli',yog=1.15): # kanat ön kenarında bindirmeli pullar
    for i,x0 in enumerate(X):
        def f(u,v,x0=x0,i=i): x=x0+en*(1-.03*i)*v; r=kanatr(x)+.012*(1-v)+.004; an=(u-.5)*2.7-.05; return x*1.,.100+r*sin(an)*.86,K.kz(x)-.020+r*cos(an)*.92
        Kisi.levhalar(K.k,'kanatz%d_'%i,[(f,10,3,.006)],mat,lambda j,x0=x0:[(k,float(w[0])) for k,w in kanatw(np.array([float(x0)+.06]))],ikiz=True,yog=yog,aci=60,biye_=by,**mats[i%len(mats)])
def kanatdiken(K,D_,mat='gumus',ad='kanatdiken',**mp): # D_: (x, boy, r) ön kenar dikenleri
    L=[diken(v3(x,.10+kanatr(x)*.35,K.kz(x)-.02+kanatr(x)*.9),(.25,.45,1.),b,r,egr=v3(.02,.05,-.03),yassi=.6,n=6) for x,b,r in D_]; K.M.ekle(ad,birlestir(L),mat,[(k,np.concatenate([np.full(len(q[0]),float(kanatw(np.array([x[0]]))[j][1][0])) for q,x in zip(L,D_)])) for j,k in enumerate(('Wing1.L','Wing2.L','Wing3.L'))],ikiz=True,kes=False,aci=60,yog=1.,**mp)
def pranga(K,sg,n_,zin=dict(koyu='#14161a',orta='#3a4048',acik='#a3adb8')):
    e='.L' if sg>0 else '.R'; c=v3(sg*.139,-.50,-.050); K.M.ekle('pranga'+e[1],birlestir([tasi(torna([(.040,-.028),(.050,-.030),(.056,-.018),(.056,.018),(.050,.030),(.040,.028)],20),don(12),c)]),'soguk','Foot'+e,kes=False,aci=50,yog=1.2); p=c+v3(sg*.045,0,-.035); K.M.ekle('prangaz'+e[1],zincir(egri(np.array([p,p+v3(sg*.012,-.018*n_,-.02),p+v3(sg*.010,-.034*n_,-.05)]),30)[0],.030,n_,.36),'celik','Foot'+e,kes=False,aci=60,yog=.8,**zin)
def saplanan(K,L_,renk=('#c9bda2','#6a4030')): # gövdeye saplı oklar: (x,z,yön,boy)
    A=[];B=[]
    for x,z,d,l in L_:
        p=v3(x,.12,z); d=nrm(v3(*d)); q=p+d*l; A.append(tup(np.array([p,p+d*l*.5,q]),[.0075,.0072,.0070],6,4)); s_=nrm(np.cross(d,v3(.3,.2,1)))
        for a in (0,120,240): w=don(0,0,0); t=nrm(s_*cos(np.radians(a))+np.cross(d,s_)*sin(np.radians(a))); B.append(kalin((np.array([q-d*.115,q-d*.10+t*.030,q-d*.010+t*.036,q]),np.array([[0,1,2],[0,2,3]]),np.array([[0,0],[1,.1],[1,.9],[0,1.]])),.0015)[:3])
    K.M.ekle('okgovde',birlestir(A),'boynuzsu','Body',kes=False,aci=60,yog=.9,dip='#1d1610',renk='#4b392a',uc='#5e4a36',boyu=.6); K.M.ekle('oktuy',birlestir(B),'telek','Body',kes=False,aci=30,yog=1.,dip=renk[1],renk=renk[0],uc=renk[0],boy=.1)
