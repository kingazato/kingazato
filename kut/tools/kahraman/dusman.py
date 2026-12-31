"""dusman.py: sıradan düşmanların ortak parçaları (bey.Bey ve dev.Dev üstüne): kukuleta, yırtık omuz örtüsü, saplı kalkan, belden sarkan ıvır zıvır, zincir sarımı."""
from dev import *; from malzeme import fbm
def ustag(K,pay): # gövde + üst kol kabuğu (örtünün oturduğu yüz)
    m=(K.wo('Hips','Chest','UpperArm.L','UpperArm.R','Head')>.4)&(K.V[:,1]>.95)&(K.V[:,1]<1.56); return kes(yumusat(K.V+K.N*pay,K.F,4),K.F,m)[:2]
def zarfag(K,pay,Lt,nv=30,nu=120,dal=.010,kalk=.026,y0=0.): # halka örtü ızgarası: Lt (açılar 0..2pi, boylar)
    X,fz,Lz=zarf(*ustag(K,pay),None,([0,.6,1.57,pi],[.124,.128,.134,.126]),([0,.7,1.57,pi],[1.500+y0,1.520+y0,1.565+y0,1.575+y0]),nv=nv,nu=nu,pay=.012,kalk=kalk,dal=dal,Lt=Lt); return X,fz,Lz
def omuzortu(K,D,ad,Lt,pay=.036,n=1600,mat='dokuma',tirtik=1.,kesik=(),dal=.010,W=None,yog=1.05,nv=30,nu=120,**mp): # omuzlardan sarkan yırtık örtü; kesik: (açı, boy payı, genişlik)
    X,fz,Lz=zarfag(K,pay,Lt,nv,nu,dal); X=np.asarray(X); nv_,nu_=X.shape[:2]; a=np.linspace(0,TAU,nu_,endpoint=nu_%2==1); v=np.linspace(0,1,nv_)[:,None]; q=1-v-tirtik*(.050+.055*np.abs(sin(a*6.5+.4))+.035*np.abs(sin(a*17+1.)))[None]*np.ones((nv_,1))
    for a0,h,w in kesik: d=np.abs((a[None]-a0+pi)%TAU-pi); k=(v-(1-h))/h; q=np.minimum(q,np.where(k>0,(d-w*np.maximum(k,0)**1.3-.02*sin(v*25))*1.2,1.))
    X=np.concatenate([X,X[:,:1]],1); q=np.concatenate([q,q[:,:1]],1); Ar=np.stack([np.broadcast_to(np.linspace(-.7,.7,X.shape[1]),X.shape[:2]),np.broadcast_to(v*np.r_[Lz,Lz[:1]][None],X.shape[:2])],-1); wk=lambda P:(lambda L:[(k,w*.5) if k!='Chest' else (k,1-.5*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R')))
    return kumas(D,ad,X,q,n,W or wk,mat=mat,yog=yog,Ar=Ar,boy=float(np.mean(Lz)),gen=(9.,9.),**mp)
def omuzkurk(K,Lt,n=700,pay=.042,boy=(.080,.130),gen=(.0070,.0115),ad='kurk',esik=.045,yon=None,**k): # yaka kürkü ya da tüyü
    X,fz,Lz=zarfag(K,pay,Lt,22,96,0.); Xv=X.reshape(-1,3); fu=ucgen(fz); Lk=np.repeat(np.asarray(Lz)[None],22,0).ravel(); fu=fu[(Lk[fu]>esik).all(1)]; ix=np.unique(fu); r_=np.full(len(Xv),-1); r_[ix]=np.arange(len(ix)); wk=lambda P:(lambda L:[(k,w*.55) if k!='Chest' else (k,1-.55*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R')))
    K.kurk(ad,Xv[ix],r_[fu],n,boy,gen,wk,yon or (lambda P,N_:nrm(np.stack([P[:,0],np.full(len(P),-.85),P[:,2]],1))),**{**dict(sark=.34,egr=-.014,kab=(.24,.28)),**k})
def kukuleta(K,ad='kukuleta',mat='dokuma',ac=.100,ust=.150,alt=.175,on=.118,tepe=(0,.045,-.175),kuyruk=None,kiv=.006,yog=1.5,n=2,kal=.0055,kenar=None,yirtik=0.,**mp): # başın çevresinde önü açık derin başlık; tepe: arka uç (göz hizasına göre)
    GY=K.GY; nu,nv=56,18; u,v=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1)); al=u*TAU; sx=np.interp(v,[0,.12,.32,.55,.78,.93,1.],[1.,1.17,1.33,1.30,.98,.52,.03]); z=np.interp(v,[0,.12,.32,.55,.78,.93,1.],[0,-.012,-.060,-.125,-.190,-.228,-.244]); up=np.where(cos(al)>0,ust,alt); y=cos(al)*up*np.interp(v,[0,.15,.45,.75,.93,1.],[1.,1.05,1.06,.80,.42,.02]); x=sin(al)*ac*sx; zr=on+.012*cos(al)-.030*np.abs(sin(al))**2+.030*np.maximum(cos(al),0)**6
    k=ss(v,.05,.4)*(1-ss(v,.85,1)); f=kiv*k*(sin(al*5+v*6)+.6*sin(al*11+v*9+1.)); s_=ss(v,.55,1.); X=np.stack([x+sin(al)*f,GY+.010+y+cos(al)*f+(tepe[1])*s_,zr+z*(1.)+(tepe[2]+.13)*s_],-1); X[...,1]-=.035*ss(v,.15,.55)*np.maximum(-cos(al),0)*1.
    if yirtik: X[0,:,2]-=yirtik*np.abs(sin(al[0]*4.5))**2; 
    g=izgara(X,np.stack([v*.30,al*.10],-1)); Vv,Ff=g[0],g[1]; Nn=vnor(Vv,ucgen(Ff)); Ff=ucgen(Ff); Ff=Ff[:,::-1] if (Nn*(Vv-v3(0,GY,-.02))).sum()<0 else Ff; w=ss(Vv[:,1],GY-.215,GY-.075); W=[('Head',w),('Chest',1-w)]; g=kalin((Vv,Ff,g[2]),kal); r=len(g[0])//len(Vv); w=ss(g[0][:,1],GY-.215,GY-.075); K.M.ekle(ad,g,mat,[('Head',w),('Chest',1-w)],aci=180,yog=yog,kes=False,**mp)
    if kenar: P=X[0,:-1]; P=np.r_[P,P[:1]]; w=ss(P[:,1],GY-.215,GY-.075); g=tup(P,[kenar[0]],7,None); w=ss(g[0][:,1],GY-.215,GY-.075); K.M.ekle(ad+'kenar',g,kenar[1],[('Head',w),('Chest',1-w)],aci=180,yog=yog,kes=False,**(kenar[2] if len(kenar)>2 else {}))
    return X
def kalkan(K,rk=.32,amb='kelle',am=.56,yer=.60,uzak=.092,diken_=True,cent=((2.2,.16,.10),(5.1,.10,.07)),oklar=((.12,.09,(.35,.42,1.),.32),(-.13,-.11,(-.15,.55,1.),.26)),kt='bronz',kenarmp=None,disd=8,**mp): # sol kolda çentikli yuvarlak kalkan
    M=K.M; EL,WR=K.EL,K.WR; db=nrm(WR-EL); Lf=np.linalg.norm(WR-EL); no=nrm(v3(1,.0,.42)-db*(v3(1,.0,.42)@db)); yk=nrm(v3(0,1,0)-no*no[1]); RS=np.stack([np.cross(yk,no),yk,no],1); so=EL+db*yer*Lf+no*uzak; kz=lambda r:.058*(1-(r/rk)**2); W_='Forearm.L'
    a=np.linspace(0,TAU,65)[None]; q=np.linspace(0,1,8)[:,None]; cen=np.ones_like(a)
    for a0,w,d in cent: e_=np.abs((a-a0+pi)%TAU-pi); cen=cen-np.where(e_<w,d*(1-e_/w),0)
    rr=rk*q*cen; X=np.stack([sin(a)*rr,cos(a)*rr,kz(rr)],-1); g=izgara(X,X[...,:2]/rk,ters=True); gg=tasi(g,RS,so); g=(g[0],g[1][:,::-1],g[2]) if (vnor(gg[0],gg[1])@no).mean()<0 else g
    M.ekle('kalkan',kalin(tasi(g,RS,so),.010),'zirhli',W_,grup=1,aci=60,yog=1.35,ab=1,amb=(amb,0,0,am),hale=1.22,kt=kt,al=.0030,**{**zem,**mp}); e=np.linspace(0,TAU,65); ce=cen[0]; P=np.stack([sin(e)*rk*ce,cos(e)*rk*ce,0*e+.002],1)[:-1]; km={**dict(taban='kara',renk='#4a4644',kt=kt),**(kenarmp or {})}
    M.ekle('kalkancember',tasi(tup(np.r_[P,P[:1]],[.0115],8,None),RS,so),'zirhli',W_,grup=1,aci=180,yog=1.,**{**zem,**km}); a_=np.arange(14)*TAU/14; k_=np.interp(a_,e,ce); P=np.stack([sin(a_)*rk*.88*k_,cos(a_)*rk*.88*k_,kz(rk*.88)+0*a_+.002],1); M.ekle('kalkanpercin',tasi(percin(P,np.stack([sin(a_)*.3,cos(a_)*.3,0*a_+1],1)/1.044,.0105,7),RS,so),kt,W_,grup=1,yog=1.,**zem)
    if diken_: M.ekle('kalkandiken',tasi(birlestir([diken((0,0,.050),(0,0,1),.105,.026,n=9,seg=8)]+[diken((sin(t)*rk*.96,cos(t)*rk*.96,.0),(sin(t),cos(t),.15),.060,.0150,n=6,yassi=.5,seg=5) for t in np.arange(disd)*TAU/disd+.39]),RS,so),'zirhli',W_,grup=1,aci=60,yog=1.3,**{**zem,**km})
    G=[];T=[]
    for x,y,d,b in oklar: o=so+RS@v3(x,y,kz(np.hypot(x,y))-.01); g1,g2=ok_(o,RS@nrm(v3(*d)),b); G.append(g1); T.append(g2)
    if G: M.ekle('saplok',birlestir(G),'tahta',W_,grup=1,aci=180,yog=1.,renk='#5a3a22',uc='#8a6a44'); M.ekle('saploktuy',birlestir(T),'tuyok',W_,grup=1,aci=20,yog=1.3,kes=False,renk='#c8bca8',renk2='#2a1412')
    return so,RS,no
def zincirsar(K,ad,t0,t1,tur,pay=.020,r=.0125,n=None,el='L',ikiz=False,mat='soguk',W=None): # önkola dolanan zincir
    u=np.linspace(0,1,120); P=K.ony(t0+(t1-t0)*u,u*TAU*tur,K.fr(t0+(t1-t0)*u,1.,(u*TAU*tur+pi)%TAU-pi)+pay); L=np.linalg.norm(np.diff(P,axis=0),axis=1).sum(); g=zincir(P,r,n or int(L/(r*1.25)),.32); return K.M.ekle(ad,g if el=='L' else ayna(g),mat,W or 'Forearm.'+el,ikiz=ikiz,aci=60,yog=1.,kes=False)
def belkafa(K,D,KE,L,mat='kemik',**k): # kemerde kurukafalar: (açı, y, ölçek)
    for i,(t,y,s) in enumerate(L): r=KE.r([t],[y])[0]+.052*s; kelle_(K.M,'belkafa%d'%i,(sin(t)*r,y,cos(t)*r),don(8,np.degrees(t),rs_(i)*14),s,[('Hips',.75),('Thigh.L' if t>0 else 'Thigh.R',.25)],n=k.pop('n',360) if 'n' in k else 360,mat=mat,**k)
def rs_(i): return ((i*7919+13)%17)/8.5-1
def sadak(K,ad,o,d,r,boy_,n,W,okb,kt='bronz',mats=None,tuyr=('#16181c','#3a1012'),**DERK): # ok dolu kösele sadak
    M=K.M; d=nrm(v3(*d)); R=yoneR(d,(0,0,1)); pr=[(.0001,0.),(r*.70,.004),(r*.80,.03),(r*.92,boy_*.5),(r*1.02,boy_*.96),(r*1.10,boy_*.97),(r*1.10,boy_),(r*.94,boy_),(r*.90,boy_*.80),(.0001,boy_*.78)]; g=tasi(torna(pr,18,.72),R@don(90),o); M.ekle(ad,(g[0],g[1],np.stack([np.minimum(np.abs((g[0]-o)@d-boy_),np.abs((g[0]-o)@d))+.0001,g[2][:,0]*TAU*r],1)),'zirhli',W,aci=50,yog=1.4,taban='deri',kt=kt,kb=(.004,.009),dg=(.016,.040),**DERK); G=[];T=[]
    for i in range(n): q=np.sqrt((i+.5)/n); a=i*2.39996; e=R[:,0]*cos(a)*q*r*.74+R[:,1]*sin(a)*q*r*.52; g1,g2=ok_(o+d*(boy_*.70)+e,d+e*.9+K.rs.randn(3)*.02,okb*(.90+.18*K.rs.rand())); G.append(g1);T.append(g2)
    M.ekle(ad+'ok',birlestir(G),'tahta',W,aci=180,yog=1.,renk='#4a3a2a',uc='#8a7050'); M.ekle(ad+'tuy',birlestir(T),'tuyok',W,aci=20,yog=1.3,kes=False,renk=tuyr[0],renk2=tuyr[1]); M.ekle(ad+'halka',birlestir([tasi(torna([(r*k,z-.008),(r*k+.007,z-.005),(r*k+.007,z+.005),(r*k,z+.008)],18,.72),R@don(90),o) for k,z in ((.885,boy_*.35),(1.0,boy_*.86))]),kt,W,aci=50,yog=1.3,**zem)
def tuydemet(o,d,n,boy,w,rs,yay=.25,kiv=.10): # sallanan tüy demeti (kart tüyler): tuyok gibi düz değil, damarlı
    L=[]; d=nrm(np.asarray(d,float)); x=nrm(np.cross(d,v3(.3,.2,1.))); 
    for i in range(n): e=nrm(d+x*yay*((i+.5)/n*2-1)+rs.randn(3)*.05); nn=nrm(np.cross(e,x)+rs.randn(3)*.2); y=np.cross(nn,e); b=boy*(.75+.35*rs.rand()); u=np.linspace(0,1,7); P=np.asarray(o,float)+e*(b*u)[:,None]+nn*(kiv*b*u**2)[:,None]; en=w*np.interp(u,[0,.12,.45,.85,1.],[.12,.70,1.,.70,.04]); L.append(serit(P,np.tile(nn,(7,1)),np.tile(y,(7,1)),en,.0016))
    return birlestir(L)
