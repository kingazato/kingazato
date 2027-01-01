"""halk.py: oba halkının ve hikâye kişilerinin ortak giyim takımı (bey.Bey üstüne): kaftan, çapraz yaka, kürklü börk, keçe külah, yaşmak, palaska, kürk bilezik, çizme, gevşek el.
Giyimler bozkırın kendi giyiminden; tasarım özgündür. Ölçü metre, beden boyu 1.80 (oyunda ölçeklenir)."""
from dusman import *; import hashlib; from insan import insan; from scipy.spatial import cKDTree
def hed(yas=0.,kadin=0,asya=.60,kas='average',kilo='average',ek=(),boy=.35,oran=.6,genc='young'): # yas 0..1
    c='female' if kadin else 'male'; L=[]
    for a,w in ((genc,1-yas),('old',yas)):
        if w>0: L+=[(f'macrodetails/asian-{c}-{a}',asya*w),(f'macrodetails/caucasian-{c}-{a}',(1-asya)*w),(f'macrodetails/universal-{c}-{a}-{kas}muscle-{kilo}weight',w),(f'macrodetails/proportions/{c}-{a}-{kas}muscle-{kilo}weight-idealproportions',oran*w)]+([(f'breast/{c}-{a}-{kas}muscle-{kilo}weight-mincup-averagefirmness',1.*w)] if kadin else [])
    return L+[('armslegs/upperlegs-height-incr',boy),('armslegs/lowerlegs-height-incr',boy)]+list(ek)
iki=lambda ad,w:[(ad.replace('*',q),w) for q in ('l','r')]
iki2=lambda ad,w:[(ad.replace('*',q),w) for q in ('left','right')]
class Halk(Bey):
    def __init__(s,ad,H,tohum=7,boy=1.80,sik=1.,acik=None): # sik: parmakların kapanması; acik: ('L'|'R', sıkma) öteki elden ayrı duran gevşek el
        sik!=1. and insan(ad+'_'+hashlib.md5(repr((H,boy)).encode()).hexdigest()[:8],H,boy,sik=sik,yeniden=True); super().__init__(ad,H,boy,tohum); s.acik=acik; s.kisabiyik=1
        if acik: s.I2=insan(ad+'_acik',H,boy,sik=acik[1],yeniden=True)
    # ------------------------------------------------------------ kumaş işleri (hesap'tan önce)
    def kes(s,boy=.62,on=-.16,ac=.24,kd=4.2,pant=.35,kol=None,konc=.42,y0=1.045,dal=.011,pay=.012,govde=.015,konbuyut=.13,arka=pi+.05,nv=84,gyum=7): # on<0: önde üst üste binen kaftan; boy: sayı ya da işlev(u 0 önde 1 arkada)
        s.k_pant(y0=pant,buyut=.10,buk=.28); s.k_kol(**{**dict(pay=.012,son=.94,buyut=.13),**(kol or {})}); s.k_govde('yelek',govde,1.0,1.525,.046,.035,1.065,gyum,koltuk=1.30); s.k_konc(konc,.09,konbuyut); f=boy if callable(boy) else (lambda u:boy+.015*u); y1=lambda u:.005*sin(u*9+.3)
        s.k_etek('altL',on,arka,y0,lambda u:f(u)+y1(u),60,nv,ac,pay+.006,dal,kd,sur=5.); s.k_etek('altR',-max(on,-.30)*.6 if on<0 else -on,-arka,y0,lambda u:f(u)+y1(u+.4),60,nv,ac,pay,dal,kd*.93,1.,sur=5.); s.on_=on
    def onluk(s,ad='on',t=.24,boy=.60,uc=.06,ac=.24,pay=.030,nu=28,nv=74,t0=None): s.k_etek(ad,-t if t0 is None else t0,t,1.05,lambda u:boy+uc*(1-np.abs(u*2-1)),nu,nv,ac,pay,.002,1.2)
    # ------------------------------------------------------------ giydirme
    def giy(s,R,RK=None,kt='pirinc',mat='dokuma',ek=None,gb=(.006,.026),eb=(.008,.034),toz=(.20,.55),etek=True,kolbant=True,yum=1.,EK=None,bantr='#1a1512'): # kol, gövde, etek; mat ipekli ise ek: örge
        ek=ek or {}; RK=RK or R; s.ark=getattr(s,'ark',.25); s.diz=1.13; kx=dict(kolx=(tuple(s.SH),tuple(s.EL),tuple(s.WR))) if mat=='ipekli' else {}; EK=EK or R; bb=dict(bantr=bantr)
        kp=dict(A=lambda P:np.stack([np.clip(.94*s.Lf-(P-s.EL)@s.db,.0,9.),np.arctan2((P-s.EL)@s.Rk[:,0],(P-s.EL)@(-s.av))*.05],1),bant=(.006,.030,kt)) if kolbant else {}; s.kol(1400,.95,mat=mat,**{**ek,**kx,**kp,**bb,**RK}) if mat!='dokuma' or kolbant else s.kol(1300,.9,**RK)
        s.kumas('yelek',1600,('Hips','Chest','UpperArm.L','UpperArm.R'),mat=mat,A='kenar',yog=1.05,**{**ek,**bb,**R}); s.YI=Isin([s.ag('yelek')])
        if not etek: return
        if s.on_<0: s.disari('altL','altR',.010)
        for a in ('altR','altL'): s.etk(a,mat,6,4,A2=True,pano=1,yog=.95,**{**dict(bant=(*eb,kt),toz=toz),**ek,**bb,**EK})
    def capraz(s,yon=1,en=.052,mat='bant',R=None,pay=.004,yol=None,ad='yaka',**mp): # boyundan karşı koltuk altına inen çapraz yaka şeridi; yon: kapağın indiği yan
        yol=yol or [(-.98,1.508),(-.74,1.482),(-.36,1.428),(.10,1.345),(.58,1.250),(1.02,1.165),(1.36,1.085)]; return s.kayis(ad,s.YI,[(yon*a,b) for a,b in yol],en,.0050,pay,60,mat=mat,yum=3.,**{**(dict(yari=en/2,desen='zikzak',kt='pirinc',taban='kosele') if mat=='bant' else {}),**mp,**(R or {})})
    def gomlekyaka(s,R=dict(renk='#cfc4ab',renk2='#7d7059'),y=1.512,r=(.094,.098),kal=.013,n=2,z0=.006,egri_=.018,ad='gomlek',W=(.75,.25)): # boyunda katlı iç yaka
        a=np.linspace(0,TAU,41); L=[tup(np.stack([sin(a)*r[0]*(1-.07*k),y+k*kal*1.35-egri_*cos(a),cos(a)*r[1]*(1-.07*k)+z0],1),[kal]*41,8,None,rb=kal*.62,b0=(0,1,0)) for k in range(n)]; s.M.ekle(ad,birlestir(L),'dokuma',[('Chest',W[0]),('Head',W[1])],aci=180,yog=1.1,**zem,**R)
    def dikyaka(s,R,y0=1.485,y1=1.560,mat='dokuma',kt='pirinc',**mp): s.bogazlik(y0,y1,(.112,.110),(.084,.090),.004,.012,mat=mat,biye_=(kt,.0026),on=.030,**{**dict(bant=(.004,.022,kt)),**mp,**R})
    def dugmeler(s,L,kt='altin',ren=None,r=.0095): # yaka boyunca kozalak düğme: L [(açı,y)]
        s.M.ekle('dugme',birlestir([(lambda q:tasi(torna([(r*.35,0),(r,r*.35),(r*.9,r*.9),(r*.4,r*1.25),(.0001,r*1.3)],10),yatik((0,0,0),q[1])@don(90),q[0]))((lambda rr:(v3(sin(t)*(rr+.010),y,cos(t)*(rr+.010)),v3(sin(t),0,cos(t))))(float(s.YI.r([t],[y])[0]))) for t,y in L]),kt,'Chest',yog=1.3,**zem)
    def palaska(s,KI,y=1.055,en=.044,R=None,kt='bronz',kk='altin',amb='koc',r=.040,plak=10,sark=((.62,.20),(.86,.15)),taban='bronz',desen=True,eg=0.,yassi=None): # plakalı bozkır kemeri, tokadan sarkan kayışlar
        R=R or dict(renk='#33211a',renk2='#120a06'); M=s.M; Q,T,N_,B_=s.kemer(KI,y,en,.0075,.004,eg=lambda t:-eg*cos(t),mat='zirhli',taban='deri',kb=(.0022,.0052),kt=kt,**R); c=28; L=[]
        s.disk('toka',Q[c]+N_[c]*.011,N_[c],r,'zirhli','Hips',kt,yog=2.7,taban=taban,amb=(amb,0,0,.80),hale=1.05,kt=kk,al=.0018) if r else None
        for i in np.linspace(5,51,plak).round().astype(int):
            if abs(i-c)*.11<(r or 0)*9+.10: continue
            o,n_=Q[i]+N_[i]*.0078,N_[i]; Rr=yatik(o,n_); L.append(tasi(torna([(en*.30,-.001),(en*.34,.0015),(en*.27,.0042),(en*.13,.0040),(en*.10,.0062),(.0001,.0074)],14),Rr@don(90),o))
        L and M.ekle('plaka',birlestir(L),kk,'Hips',aci=60,yog=1.4,**zem); G=[];U=[]
        for t,b in sark:
            for sg in ((1,) if t>0 else (-1,)):
                i=int(round(c+t/(TAU/56))); o=Q[i]+N_[i]*.010; n_=nrm(N_[i]*[1,0,1]); x=np.cross((0,1,0),n_); u=np.linspace(0,1,9)[:,None]; P=o+v3(0,-1,0)*u*b+n_*(.012+.030*u+.02*u*b*3)+x*.006*sin(u*5+t*9); Tt=nrm(np.gradient(P,axis=0)); Nn=nrm(n_-Tt*(Tt@n_)[:,None]); G.append(serit(P,Nn,np.cross(Nn,Tt),.0165,.0030)); U.append(tasi(torna([(.0001,-.004),(.0100,-.002),(.0112,.006),(.0080,.016),(.0001,.022)],10,.5),yoneR(-Tt[-1],n_)@don(90)@don(180,0,0),P[-1]))
        if G: W=lambda g:[('Hips',.62),('Thigh.L' if sark[0][0]>0 else 'Thigh.R',.38)]; g=birlestir(G); M.ekle('sarkkayis',g,'kosele',W(g),aci=50,yog=1.3,**zem,**R); M.ekle('sarkuc',birlestir(U),kk,W(0),yog=1.3,**zem)
        return Q,T,N_,B_
    def kurk(s,*q,**k): k['mat']={'pz':.97,**(k.get('mat') or {})}; k.get('zmat') and k.update(zmat={'pz':.97,**k['zmat']}); return Bey.kurk(s,*q,**k) # mat tüy: gök yansıması kürkü ağartmasın
    def kurkhalka(s,ad,f,n,boy,gen,W,mat,zmat=None,yon=None,nu=42,nv=6,ikiz=False,yog=.7,**k): # f(u,v)->(...,3): kapalı halka yüzeyine kürk
        u,v=np.meshgrid(np.linspace(0,1,nu+1)[:-1],np.linspace(0,1,nv)); X=f(u,v).reshape(-1,3); i=np.arange(nu*nv).reshape(nv,nu); i=np.c_[i,i[:,:1]]; F_=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3)]); i0=len(s.M.PR); s.kurk(ad,X,F_,n,boy,gen,W,yon,**{**dict(mat=mat,zmat=zmat or mat,yog=yog,sark=.25,kab=(.35,.40),da=.28,egr=-.008),**k})
        if ikiz:
            for p in s.M.PR[i0:]: p['ikiz']=True
    def yenkurk(s,mat,t=.90,en=.085,kal=.020,pay=.014,n=240,boy=(.016,.030),gen=(.0045,.0070),**k): # kol ağzı kürkü (iki yana)
        f=lambda u,v:s.ony(t+en*(v-.5)*2*.5/s.Lf*.27,u*TAU,s.fr(np.full(np.shape(u),min(t,1.)),1.,u*TAU)+pay+kal*np.sin(np.clip(v,.0,1)*pi)**.55-.012*(v<=0)-.012*(v>=1)); s.kurkhalka('yenkurk',f,n,boy,gen,'Forearm.L',mat,yon=lambda P,N_:nrm(np.tile(s.db,(len(P),1))+.5*s.rs.randn(len(P),3)),ikiz=True,**k)
    def koncurk(s,mat,y=.405,en=.060,kal=.018,pay=.010,n=240,boy=(.018,.032),gen=(.0045,.0070),**k): # çizme ağzı kürkü
        KZ=s.koncyuz(); c=s.bmer(y); a=np.linspace(0,TAU,49); r0=np.maximum(KZ.r(a,0*a+y,c[2],c[0],.07),KZ.r(a,0*a+y-en/2,c[2],c[0],.07)); r0=gf(r0[:-1],2,mode='wrap'); r0=np.r_[r0,r0[0]]
        def f(u,v): cc=s.bmer(y); r=np.interp(u*TAU,a,r0)+pay+kal*np.sin(v*pi)**.55-.012*((v<=0)|(v>=1)); return np.stack([cc[0]+sin(u*TAU)*r,y+en*(.5-v)*1.,cc[2]+cos(u*TAU)*r],-1)
        s.kurkhalka('konckurk',f,n,boy,gen,'Shin.L',mat,ikiz=True,**k)
    def cizme(s,R,RT='#1c110b',burun=.016,ust=None,bant_=((.13,.008),),kt='bronz',kenar=True,RB=None): # ucu kalkık bozkır çizmesi
        s.konc(aomin=.42,**R); s.ayak(burun=burun,taban=RT,**R); bant_ and s.bacakbant('cizbant',bant_,.018,toka_=kt,**(RB or R))
        if kenar: KZ=s.koncyuz(); c=s.bmer(.405); 
        if ust: s.koncurk(**ust)
    def eller(s,ten,n=1500,yog=1.4,**mp):
        kw={**dict(mat='cilt',t0=-.05,renk=ten,kil=0.,damar=1.),**mp}; M=s.M; s.el(n,.0008,yog,**kw)
        if not s.acik: return
        p=M.PR[-1]; yan=s.acik[0]; sak=(s.V,s.N,s.J); s.V=s.I2['V']; s.J=s.I2['J']; s.N=vnor(s.V,s.F); s.el(n,.0008,yog,**kw); s.V,s.N,s.J=sak; q=M.PR[-1]; q['ad']='elacik'
        for t,y in ((p,'R' if yan=='L' else 'L'),(q,yan)):
            t['ikiz']=False
            if y=='R': t['V']=t['V']*[-1,1,1]; t['F']=t['F'][:,::-1]; t['hi']=(t['hi'][0]*[-1,1,1],t['hi'][1]*[-1,1,1]); t['W']=[(esR(k),w) for k,w in t['W']]
    # ------------------------------------------------------------ başlıklar
    def bork(s,R,tepe=.050,us=1.6,dil=4,b0=-.06,b1=.36,eg=.10,kal=.022,pay=.016,kurk_=None,n=620,boy=(.020,.036),gen=(.0045,.0072),mat='dokuma',dug='altin',lob=.005,yat=0.,dar=0.,kt='pirinc',zmat=None,bant_=True,**mp): # dilimli börk; kurk_: kenar kürkü malzemesi; yat: tepe geriye, dar: yukarıda incelme
        yz_=s.kubbe(pay); A_=np.linspace(0,TAU,57); B_=np.r_[np.linspace(.02,1.20,10),1.38,pi/2-.01]; h=lambda b:np.clip((b-.45)/1.12,0,1)**us*tepe; da=np.minimum(np.mod(A_,TAU/dil),TAU/dil-np.mod(A_,TAU/dil))
        ust=s.bust=lambda a,b,dr=0.:(lambda X,k:np.stack([X[...,0]*(1-dar*k),X[...,1]+h(np.broadcast_to(b,X.shape[:-1])),(X[...,2]-.01)*(1-dar*k)+.01-yat*k**1.5],-1))(yz_(a,b,dr),np.clip((np.broadcast_to(b,np.broadcast(np.asarray(a),np.asarray(b)).shape)-.3)/1.25,0,1)); G=ust(A_[None],B_[:,None],lob*np.abs(sin(A_*dil/2))[None]**.6*np.clip((1.5-B_)/.5,0,1)[:,None]); g=izgara(G,np.stack(np.broadcast_arrays(da[None]*np.cos(B_)[:,None]*.11,B_[:,None]*.115),-1)); s.M.ekle('bork',g,mat,'Head',aci=180,yog=1.5,**{**(dict(bant=(.0008,.010,kt)) if bant_ else {}),**mp,**R}); tp=ust(np.array(0.),np.array(pi/2-.01)); s.btep=tp
        dug and s.M.ekle('borktepe',tasi(torna([(.0150,-.004),(.0155,.002),(.0095,.007),(.0070,.013),(.0100,.019),(.0060,.027),(.0001,.031)],14),None,tp),dug,'Head',yog=1.5,**zem)
        if kurk_:
            f=lambda u,v:yz_(u*TAU,b0+(b1-b0)*v-eg*(1-cos(u*TAU))/2,kal*np.sin(np.clip(v,0,1)*pi)**.55-.004); s.bkur=f; s.kurkhalka('borkkurk',f,n,boy,gen,'Head',kurk_,zmat=zmat,nu=56,nv=7,yon=lambda P,N_:nrm(np.stack([P[:,2]*1.,np.full(len(P),.025),-P[:,0]*1.],1)+N_*.02),sark=.10,kab=(.30,.35),da=.30)
        return ust
    def yasmak(s,R,pay=.013,ag=(.064,.094),oy=-.016,n=2200,KR=None,ad='yasmak',cene=.030,kiv=.0042,yum=22,**mp): # yüzü çepeçevre saran örtü: baş ağından; ag: yüz açıklığının yarı eni ve boyu, oy: açıklığın ortası (göze göre), cene: çene altı dolgusu
        V,F=s.V,s.F; GY=s.GY; m=(s.wo('Head','Chest','UpperArm.L','UpperArm.R')>.5)&(V[:,1]>1.44)&(np.abs(V[:,0])<.20); v,f,_=kes(yumusat(V+s.N*pay,F,yum,.5),F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,8); hv=V[(V[:,1]>1.40)&(np.abs(V[:,0])<.22)]; hN=s.N[(V[:,1]>1.40)&(np.abs(V[:,0])<.22)]; T_=cKDTree(hv)
        for _ in range(3): d,i=T_.query(v,k=3); i=i[:,0]; g=((v-hv[i])*hN[i]).sum(1); v=v+hN[i]*np.maximum(pay*.8-g,0)[:,None]; v=yumusat(v,f,2)
        N=vnor(v,f); ce=GY-.120; t=np.clip((v[:,1]-1.49)/(ce+.010-1.49),0,1); v=v+nrm(v*[1,0,1]-[0,0,.0])*(cene*sin(t*pi)*ss(v[:,2],-.05,.04)+.5*cene*sin(t*pi))[:,None]; al=np.arctan2(v[:,0],v[:,1]-GY); k=ss(v[:,1],GY+.05,GY-.05)*.9+.35*ss(-v[:,2],0.,.08); v=v+N*(kiv*k*(sin(al*11+v[:,1]*30)+.6*sin(al*23-v[:,1]*55+1.)))[:,None]
        q=np.hypot(v[:,0]/ag[0],(v[:,1]-GY-oy)/ag[1])-1; v,f=dilimle(v,f,np.minimum(np.maximum(q*ag[0],.040-v[:,2]),v[:,1]-1.470)); hn=vnor(v,f); a,b=seyrek(v,f,n); W=lambda P:(lambda w:[('Head',w),('Chest',1-w)])(ss(P[:,1],1.49,1.57)); s.M.ekle(ad,(a,b,kenaroz(a,b)),'dokuma',W,aci=180,hi=(v,hn),yog=1.5,**{**dict(aomin=.5),**mp,**R}); s.YM=(v,f)
        for h in halkalar(f):
            if v[h][:,1].mean()>1.55: s.M.ekle(ad+'kenar',biye(v[h],.0040,110,6,True,yum=3),'dokuma',W,aci=180,yog=1.2,**zem,**(KR or R))
    def alinbag(s,R,b=.30,en=.034,eg=.10,pay=.012,kat=3,ad='alinbag',mat='dokuma',uc=True,**mp): # alna sarılı katlı bağ, arkada düğüm ve iki uç
        ky=s.kubbe(pay); f=lambda u,v:ky(u*TAU,b+(v-.5)*en/.115-eg*(1-cos(u*TAU))/2,-.004*((v<=0)|(v>=1))+.0045*np.abs(sin(v*pi*kat+.5*sin(u*TAU*2)))**.6+.002*sin(u*TAU*3+v*4)); g=levha(lambda u,v:(lambda q:(q[...,0],q[...,1],q[...,2]))(f(u,v)),72,12); s.M.ekle(ad,(g[0],g[1],np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*en,g[2][:,0]*.6],1)),mat,'Head',aci=180,yog=1.7,**{**dict(aomin=.5),**mp,**R})
        if uc:
            p0=ky(pi,b-eg,.008); s.M.ekle(ad+'dugum',kure(tuple(p0),(.020,.016,.012),12,8),'dokuma','Head',aci=180,yog=1.2,**zem,**R)
            for t in (1,-1): P=egri(np.array([p0,p0+v3(t*.018,-.030,-.022),p0+v3(t*.034,-.100,-.030),p0+v3(t*.040,-.170,-.018)]),14)[0]; N0=np.tile(v3(t*.25,.1,-1),(14,1)); s.M.ekle(ad+'uc%d'%t,serit(P,nrm(N0),nrm(np.cross(N0,np.gradient(P,axis=0))),.028,.0035),'dokuma','Head',aci=180,yog=1.1,**zem,**R)
    def sarik(s,R,b0=.10,eg=.16,kat=3,r=.024,pay=.010,ad='sarik',tur=2.2,don_=.5,**mp): # başa dolanan kumaş
        yz_=s.kubbe(pay); L=[]; a=np.linspace(0,TAU,65)
        for k in range(kat): b=b0+k*.13-eg*(1-cos(a+don_*k))/2+.03*sin(a*2+k*2.); P=yz_(a,b,r*.35+.004*sin(a*5+k)); L.append(tup(P,r*(1+.10*sin(a*7+k*3)),9,None,rb=r*.62,b0=(0,1,0)))
        s.M.ekle(ad,birlestir(L),'dokuma','Head',aci=180,yog=1.3,kes=False,**mp,**R)
    def orguler(s,mat,yol,gen=(.0105,.0130,.0105,.004),adim=.050,halka='altin',hl=(.55,.85),ad='orgu',n=60,nd=None,W=None,yog=1.2): # iki yana örgü; yol: sol (x>0) noktaları
        C,_,_=egri(np.array(yol,float),n); 
        for t in (1,-1):
            c=C*[t,1,1]; g,T,sd,nn=orgu3(c,nrm(c*[1,0,1]) if nd is None else v3(t*nd[0],nd[1],nd[2]),np.interp(np.linspace(0,1,n),np.linspace(0,1,len(gen)),gen),adim,.55,n=70,rs=s.rs); w=ss(g[0][:,1],1.42,1.58); s.M.ekle(f'{ad}{t}',g,'sac',W(g[0]) if W else [('Head',w),('Chest',1-w)],aci=180,yog=yog,golgesiz=1,**zem,**mat)
            if halka: L=[tasi(halka3(gen[1]*1.28,.0080,14),yoneR(T[int(q*(n-1))],(0,0,1))@don(90),c[int(q*(n-1))]) for q in hl]; g=birlestir(L); w=ss(g[0][:,1],1.42,1.58); s.M.ekle(f'{ad}halka{t}',g,halka,W(g[0]) if W else [('Head',w),('Chest',1-w)],yog=1.4,**zem)
    def gerdan(s,I,L,kt='altin',tas='kor',r=.011,tasp=None): # boyun takısı: L [(genişlik açı, üst y, sarkma, adet, pul mu)]
        G=[];T_=[]
        for a1,y,sk,m,pul in L:
            t=np.linspace(-a1,a1,31); yy=y-sk*np.exp(-(t/(a1*.55))**2); rr=I.r(t,yy)+.012; Q=np.stack([sin(t)*rr,yy,cos(t)*rr],1); G.append(tup(Q,[.0032],6,None)); C=egri(Q,m)[0]
            for i,p in enumerate(C[1:-1]):
                n_=nrm(p*v3(1,0,1)); 
                if pul==2 and i%2: T_.append(kure(tuple(p-v3(0,r*1.1,0)+n_*.003),(r*.62,r*1.0,r*.5),8,6,bak=n_))
                else: G.append(tasi(torna([(.0001,-.0014),(r,-.0008),(r*1.06,.0008),(r*.8,.0022),(.0001,.0020)],10),yoneR(n_,(0,1,0))@don(90),p-v3(0,r*1.15,0)+n_*.003) if pul else kure(tuple(p+n_*.002),(r*.72,)*3,8,6))
        s.M.ekle('gerdan',birlestir(G),kt,'Chest',aci=50,yog=1.6,**zem); T_ and s.M.ekle('gerdantas',birlestir(T_),tas,'Chest',aci=180,yog=1.6,kes=False,**(tasp or dict(renkler=('#3a0408','#c4201c'),guc=.30)))
    # ------------------------------------------------------------ eldeki ve beldeki
    def degnek(s,P,r,el='L',mat='tahta',ad='degnek',n=40,**mp): g=tup(np.array(P,float),r,10,n,b0=(0,1,0)); s.silah(ad,g,mat,el=el,aci=180,yog=1.,**{**dict(renk='#4a3020',uc='#8a6a48'),**mp}); return egri(np.array(P,float),60)[0]
    def torba(s,ad,o,r,h,R,W,ip=None,yas=.75,n_=(0,0,1),agiz=.42): # ağzı büzgülü kese
        a=np.linspace(0,TAU,25); pr=[(.0001,-h*.5),(r*.70,-h*.48),(r*1.0,-h*.25),(r*.96,h*.05),(r*.62,h*.34),(r*agiz*.8,h*.44),(r*agiz*1.3,h*.56),(r*agiz*1.15,h*.58)]; X=np.stack([np.stack([sin(a)*q*(1+.10*np.abs(sin(a*5))*(y>h*.1)),0*a+y,cos(a)*q*yas*(1+.10*np.abs(sin(a*5))*(y>h*.1))],1) for q,y in pr]); g=izgara(X); g=tasi(g,yatik(o,n_),o); s.M.ekle(ad,(g[0],g[1],np.c_[g[2][:,:1]*0+.05,g[2][:,1:]]),'kosele',W,aci=180,yog=1.2,kenar=0,**zem,**R); s.M.ekle(ad+'ip',tasi(halka3(r*agiz*.92,.0045,14,.25),yatik(o,n_),np.asarray(o)+v3(0,h*.44,0),s=(1,1,yas)),'kosele',W,aci=180,yog=1.,**zem,**(ip or dict(renk='#b89a6c',renk2='#5a4526')))
    def son(s,sap=22.): s.bitir(sap)
def belkilic(K,KI,t=1.10,y=1.04,boy=.78,R=None,kt='bronz',kk='altin',egr=.10,d=(.16,-.80,-.62),en=.024,KR=None,amb='koc',sapb=.155,kol_='.L',ad='kin'): # kında eğri bozkır kılıcı, iki askı kayışı (sol kalça)
    M=K.M; rr=KI.r([t],[y])[0]+.040; o=v3(sin(t)*rr,y-.035,cos(t)*rr); d=nrm(v3(*d)); n_=nrm(v3(sin(t),0,cos(t))); n_=nrm(n_-d*(n_@d)); up=np.cross(n_,d); up=up if up[1]>0 else -up; W=[('Hips',.80),('Thigh'+kol_,.20)]; R=R or dict(renk='#33211a',renk2='#120a06'); u=np.linspace(0,1,26); mer=lambda q:o+d*(boy*q)[...,None]+up*(egr*(q**2))[...,None]
    C=mer(u); g=tup(C,en*np.interp(u,[0,.06,.8,1.],[1.05,1.,.82,.55]),10,None,rb=en*.42,b0=tuple(up)); M.ekle(ad,(g[0],g[1],np.stack([np.minimum(u.repeat(1)[np.clip((g[2][:,1]/max(g[2][:,1].max(),1e-6)*25).round().astype(int),0,25)],1)*.0+.03,g[2][:,1]],1)),'kosele',W,aci=180,yog=1.3,kenar=0,**zem,**R); L=[]
    for q,w,b in ((.0,1.10,.020),(.20,1.08,.013),(.46,1.05,.013),(.975,.78,.040)): T=nrm(mer(np.array(min(q+.02,1.)))-mer(np.array(max(q-.02,0.)))); L.append(tasi(torna([(en*w*.98,-b),(en*w*1.13,-b*.7),(en*w*1.10,0),(en*w*1.13,b*.7),(en*w*.98,b)],16,.46),np.stack([up,-T,np.cross(up,-T)],1) if 0 else yoneR(T,n_)@don(90),mer(np.array(q))))
    h0=o-d*.012; hu=-d; e_=up*-.012; H=np.stack([h0+hu*(sapb*q)+up*(-.10*egr*0+.030*q**2) for q in np.linspace(0,1,9)]); G=tup(H,[.0125,.0120,.0118,.0120,.0128,.0130,.0125,.0120,.0130],9,None,rb=.0095,b0=tuple(up)); M.ekle(ad+'sap',G,'kosele',W,aci=180,yog=1.4,kenar=0,**zem,**(KR or dict(renk='#1f1510',renk2='#0a0604')))
    L+=[tup(np.array([h0+up*.062+hu*.014,h0+up*.030+hu*.002,h0-up*.030+hu*.002,h0-up*.062+hu*.014]),[.0075,.0085,.0085,.0075],8,12),kure(tuple(h0+up*.063+hu*.015),(.0115,)*3,8,6),kure(tuple(h0-up*.063+hu*.015),(.0115,)*3,8,6),tasi(torna([(.0001,-.012),(.0165,-.008),(.0185,.004),(.0120,.016),(.0001,.020)],12,.8),yoneR(hu,n_)@don(90),H[-1]+hu*.006)]; M.ekle(ad+'maden',birlestir(L),kk,W,aci=60,yog=1.5,**zem); S=[]
    for q,tt in ((.07,t-.16),(.28,t+.34)): r1=KI.r([tt],[y+.012])[0]+.010; a_=v3(sin(tt)*r1,y+.012,cos(tt)*r1); b_=mer(np.array(q))+n_*en*.5; P=np.stack([a_*(1-k)+b_*k+n_*.010*sin(k*pi) for k in np.linspace(0,1,8)]); S.append(serit(P,np.tile(n_,(8,1)),np.cross(n_,nrm(np.gradient(P,axis=0))),.014,.0028))
    M.ekle(ad+'aski',birlestir(S),'kosele',W,aci=50,yog=1.1,**zem,**R); return H
def tug(K,o,d,n=34,boy=.20,r=.0055,W='Head',yay=.030,mat=None,ad='tug',sark=.6,ac=.25): # tepeden dökülen at kılı sorguç
    rs=K.rs; d=nrm(v3(*d)); o=np.asarray(o,float); L=[]
    for i in range(n): a=rs.rand()*TAU; e=nrm(d+ac*v3(sin(a),0,cos(a))*rs.rand()); b=boy*(.75+.4*rs.rand()); P=np.array([o,o+d*.03+e*yay*.3,o+e*b*.45+v3(0,-.02*sark,0),o+e*b*.80+v3(0,-b*.28*sark,-.01),o+e*b*.95+v3(rs.randn()*.008,-b*.75*sark,-.015)]); q=r*(.7+.5*rs.rand()); L.append(ince_tel(egri(P,12)[0],[q*.6,q,q*.9,q*.1],12,4,.6,kay=rs.rand()*5))
    K.M.ekle(ad,birlestir(L),'sac',W,aci=180,yog=1.,golgesiz=1,**zem,**(mat or dict(dip='#2a0605',renk='#8a1a16',uc='#c8382a',tel=30.)))
def tuykart(p,d,n_,b,w,kiv=.10,m=6,cuk=.0035): # tek kuş tüyü kartı: kökten uca, damarı çukur
    d=nrm(d); x=nrm(np.cross(d,n_)); nn=np.cross(x,d); u=np.linspace(0,1,m); C=p+d*(b*u)[:,None]+nn*(kiv*b*u**2)[:,None]; w_=w*np.interp(u,[0,.10,.50,.85,1.],[.25,.80,1.,.74,.06]); q=np.linspace(-1,1,3); G=C[:,None]+x*(w_[:,None]*q)[...,None]-nn*(cuk*np.abs(q))[None,:,None]; return izgara(G,np.stack(np.broadcast_arrays(q[None],u[:,None]),-1))
def tuypelerin(K,sira=11,en=.034,boy=.17,v0=.0,v1=.97,ad='tuypel',mats=None,W=None,kat=(.012,.008)): # pelerin ağı üstüne alttan üste bindirilen kuzgun tüyü sıraları
    E=K.PE; nv,nu=E['nv'],E['nu']; X=K.H['pelerin'].reshape(nv,nu,3); Nn=vnor(K.H['pelerin'],ucgen(K.IS['pelerin'][1])).reshape(nv,nu,3); Nn=Nn*np.sign((Nn[...,2]*-1).mean()); rs=K.rs; L=[[] for _ in mats]; B=E['boy']
    for j in range(sira):
        v=v0+(v1-v0)*j/(sira-1); i=min(int(v*(nv-1)),nv-2); g=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[i],axis=0),axis=1))]; n=max(3,int(g[-1]/(en*1.25))); 
        for k in range(n+1):
            s_=np.clip((k+.5*(j%2))/n,0,1)*g[-1]; u=np.interp(s_,g,np.arange(nu)); a=int(min(u,nu-2)); f=u-a; p=X[i,a]*(1-f)+X[i,a+1]*f; n_=nrm(Nn[i,a]); i2=min(i+12,nv-1); d=X[i2,a]-X[i,a] if i2>i+2 else X[i,a]-X[i-8,a]; d=nrm(nrm(d)+rs.randn(3)*.05); L[int(rs.choice(len(mats),p=[m[1] for m in mats]))].append(tuykart(p+n_*(kat[0]-kat[1]*j/(sira-1)),d,n_,boy*(.88+.28*rs.rand()),en*(.9+.2*rs.rand()),.06+.05*rs.rand()))
    yy=lambda P:np.clip((1.50-P[:,1])/B,0,1)
    def Wp(P): kb=yy(P); b0=(.0,.16,.26,.50,.55,.85); wC=1-ss(kb,b0[0],b0[1]); w1=ss(kb,b0[0],b0[1])*(1-ss(kb,b0[2],b0[3])); w3=ss(kb,b0[4],b0[5]); return [('Chest',wC),('Cape',w1),('CapeMid',np.clip(1-wC-w1-w3,0,1)),('CapeHem',w3)]
    for i,(m,_) in enumerate(mats): L[i] and K.M.ekle(f'{ad}{i}',birlestir(L[i]),'telek',W or Wp,aci=180,yog=1.05,kes=False,golgesiz=1,**m)
def tuyomuz(K,Lt,sira=4,en=.030,boy=.12,pay=.030,ad='tuyomuz',mats=None): # omuzda tüy sıraları
    X,fz,Lz=zarfag(K,pay,Lt,22,96,0.); X=np.asarray(X).reshape(22,96,3); rs=K.rs; L=[[] for _ in mats]; Lz=np.asarray(Lz)
    for j in range(sira):
        i=int(round(19*(j/max(sira-1,1))**1.)); g=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[i],axis=0),axis=1))]; n=int(g[-1]/(en*1.35))
        for k in range(n):
            s_=(k+.5*(j%2))/n*g[-1]; a=int(min(np.interp(s_,g,np.arange(96)),94)); 
            if Lz[a]<.06: continue
            p=X[i,a]; d=nrm(X[min(i+3,21),a]-X[max(i-1,0),a]); r=nrm(p*[1,0,1]); n_=nrm(r-d*(r@d)); L[int(rs.choice(len(mats),p=[m[1] for m in mats]))].append(tuykart(p+n_*(.016-.003*j),nrm(d+rs.randn(3)*.07+r*.18),n_,boy*(.85+.3*rs.rand()),en*(.9+.2*rs.rand()),.10))
    wk=lambda P:(lambda L:[(k,w*.5) if k!='Chest' else (k,1-.5*sum(q for kk,q in L if kk!='Chest')) for k,w in L])(K.bw(P,('Chest','UpperArm.L','UpperArm.R')))
    for i,(m,_) in enumerate(mats): L[i] and K.M.ekle(f'{ad}{i}',birlestir(L[i]),'telek',wk,aci=180,yog=1.1,kes=False,golgesiz=1,**m)
def tacbant(K,b0=.36,yari=.085,eg=.10,pay=.010,tur='bronz',kt='altin',tas=((0,'#1a2a6a','#8fb0ff',1.),),**mp): # ince alın tacı ve taşları: tas (açı, koyu, açık, ölçek)
    ky=K.bant(b0=b0,yari=yari,pay=pay,eg=eg,tur=tur,kt=kt,**mp)
    for i,(a,c0,c1,k) in enumerate(tas): p=ky(a,.0,.010) if 0 else np.ravel(ky(a,.0,.008)); n_=nrm(p-v3(0,K.GY+.03,0)); K.M.ekle('tactas%d'%i,kure(tuple(p+n_*.002),(.0105*k,.0145*k,.0070*k),12,8,bak=n_),'kor','Head',aci=180,yog=1.8,renkler=(c0,c1),guc=.35,**zem); R=yatik(p,n_); t=np.linspace(0,TAU,21); K.M.ekle('tacyuva%d'%i,tup(np.stack([sin(t)*.0125*k,cos(t)*.0165*k,0*t],1)@R.T+p,[.0030*k]*21,6,None),'altin','Head',aci=180,yog=1.5,**zem)
    return ky
