"""ayigov.py: iri bozkır ayısı (Boz Ayı ve Gök Diken ortak kullanır): kambur omuz, ağır baş, yön yön yatan uzun kürk."""
from binek import *
don_=don
def govde_(H):
    Y=Uy(H); B='Back'; Y.e((0,1.03,.34),(.315,.375,.36),B,.12).e((0,.97,-.08),(.340,.355,.47),B,.12).e((0,1.02,-.46),(.330,.355,.33),B,.12).e((0,1.36,.28),(.175,.190,.25),B,.14); return Y
def boyun_(H): Y=Uy(H); K_=Y.t([(0,1.17,.44),(0,1.165,.66),(0,1.235,.86)],lambda t:.280-.105*t,[(0,'Back'),(.35,'Ruff'),(.9,'Head')],6,.09); Y.e((0,1.02,.62),(.185,.20,.16),'Ruff',.09); return K_
def bacak_(H):
    Y=Uy(H); x=.240
    for on,(uz,diz,bil,ay) in dict(On=((.92,.47),(.56,.475),(.30,.550),(.11,.53)),Ark=((.88,-.46),(.56,-.375),(.30,-.590),(.11,-.51))).items():
        o=on=='On'; k0,k1,k2,k3=on+'*',on+'Alt*',on+'Bilek*',on+'Toy*'; Y.e((x*.92,uz[0],uz[1]),(.140,.285,.195) if o else (.165,.315,.250),'Back' if o else k0,.10,rot=(5 if o else -13,0,0)).e((x*.96,uz[0]-.10,uz[1]),(.120,.18,.16),k0,.08)
        Y.c((x,.80,uz[1]),(x,*diz),.130 if o else .155,.102,k0,.07).c((x,*diz),(x,*bil),.102,.080,k1,.05).c((x,*bil),(x,.13,ay[1]),.080,.084,k2,.04); Y.e((x,.080,ay[1]+.075),(.108,.074,.150),k3,.045)
        for i in range(-2,3): Y.e((x+i*.044,.055,ay[1]+.200-abs(i)*.018),(.027,.042,.045),k3,.012)
        Y.e((x,-.052,ay[1]+.08),(.24,.055,.30),k3,.010,-1)
def bas_(H): # geniş kafatası, çukur burun kökü, küt burun
    Y=Uy(H); m='Head'; Y.e((0,1.300,1.010),(.196,.180,.195),m,.07).e((.110,1.215,1.000),(.108,.118,.125),m,.07).e((0,1.345,1.095),(.130,.080,.095),m,.06).c((0,1.218,1.150),(0,1.188,1.380),.108,.074,m,.05,1.,.92).c((0,1.265,1.18),(0,1.245,1.40),.036,.030,m,.04,1.3)
    Y.e((0,1.236,1.440),(.048,.036,.030),m,.016).c((.038,1.176,1.300),(.030,1.168,1.420),.036,.028,m,.02).c((.058,1.345,1.165),(.122,1.318,1.168),.026,.022,m,.035).e((.098,1.292,1.195),(.020,.016,.024),m,.014,-1); Y.e((.0205,1.240,1.468),(.0095,.0110,.012),m,.006,-1).c((0,1.214,1.472),(0,1.168,1.460),.003,.003,m,.006,1.,1.,-1)
    Y.c((0,1.138,1.200),(0,1.146,1.495),.004,.005,m,.009,9.,1.,-1); Y.e((.146,1.452,.945),(.058,.066,.032),m,.030).e((.150,1.456,.978),(.036,.042,.020),m,.012,-1)
def cene_(H): Y=Uy(H); Y.c((0,1.140,1.095),(0,1.108,1.340),.078,.046,'Jaw',.04).e((0,1.112,1.375),(.036,.028,.034),'Jaw',.02)
def ayikur(ad,tohum,don,kurk,gozr,src='bozayi',ek=(),n=2900,sac=True,muaf=None,alinw=(.060,.105,.092,.055,.045)): # don: deri değerleri; kurk: kilb değerleri
    K=Binek(ad,src,tohum,ek); M=K.M; X=Heykel(.05); govde_(X); boyun_(X); bacak_(X); Uy(X).e((0,1.02,-.80),(.060,.075,.055),'Tail0',.06); B=Heykel(.03); bas_(B); J=Heykel(.02); cene_(J); G0=Heykel(.05); govde_(G0)
    M.heykel('govde',X,4600,'donu',hh=.0135,dt=.006,t=.05,yog=.62,yon=(0,-.45,-1.),**don); M.heykel('bas',B,4400,'donu',hh=.0062,dt=.004,yog=1.7,yon=(0,.1,-1.),**{**don,'dal':.05}); M.heykel('cene',J,900,'donu',hh=.0062,dt=.004,yog=1.5,yon=(0,.1,-1.),**{**don,'dal':.05}); K.agacla(X,B,G0); K.sirtkur(1.02,-.80,.62,1.5); W=K.yak('govde','bas'); K.W=W
    T=Heykel(.05); govde_(T); boyun_(T); bacak_(T); bas_(T); T.el((0,1.02,-.80),(.060,.075,.055),'Tail0',k=.06); K.TH=T
    def yon(P,N):
        a=np.tile(v3(0,-.62,-.80),(len(P),1)); a[P[:,1]<.62]=[0,-1,-.12]; k=(P[:,2]>.56)&(P[:,1]>.80); a[k]=[0,-.75,-.55]; k=(P[:,2]>.92)&(P[:,1]>1.02); a[k]=[0,.02,-1]; k2=k&(np.abs(P[:,0])>.10); a[k2]=np.stack([np.sign(P[k2,0])*.35,-.55+0*P[k2,0],-.8+0*P[k2,0]],1); return a
    def boy(P): L=np.full(len(P),.125); L=np.where(P[:,1]<.55,.075,L); L=np.where((P[:,2]>.25)&(P[:,1]>.9),.140,L); L=np.where((P[:,1]<.85)&(np.abs(P[:,2])<.35)&(P[:,1]>.55),.15,L); b=(P[:,2]>.90)&(P[:,1]>1.02); L=np.where(b,.078,L); L=np.where((P[:,2]>1.12)&(P[:,1]>1.02),.034,L); return np.where((P[:,1]>1.40)&(P[:,2]>.88),.028,L)
    def yog(P,N):
        a=np.ones(len(P)); a[P[:,1]<.14]=0; a[(P[:,1]>=.14)&(P[:,1]<.55)]=.9; k=(P[:,2]>1.13)&(P[:,1]>1.02); a[k]=0; g=np.linalg.norm(np.stack([np.abs(P[:,0])-.098,P[:,1]-1.292,P[:,2]-1.195],1),axis=1)<.050; a[g]=0; a[(P[:,2]>.55)&(P[:,2]<1.10)]=1.5; a[(P[:,2]>.93)&(P[:,1]>1.03)]=0
        if sac: a[(P[:,2]>-.42)&(P[:,2]<.22)&(P[:,1]>1.12)]=0
        return a*(muaf(P) if muaf else 1)
    K.akis=yon; K.kurk('kurk',T,n,boy,.0195,yon,yog,W,hh=.016,yog=.62,kab=.26,rasg=.20,sark=.16,**kurk)
    # baş kürkü: kısa ve sık; alından geriye, yanaktan aşağı
    def yon2(P,N): a=np.stack([np.sign(P[:,0])*np.clip(np.abs(P[:,0])*5,0,.8),-.15-2.6*np.clip(1.30-P[:,1],0,.3),-1+0*P[:,0]],1); k=P[:,2]>1.13; a[k,2]=-1; return a
    def boy2(P): L=.042+.058*ss(P[:,2],1.19,.98)+.020*ss(P[:,1],1.24,1.10); return np.where((P[:,1]>1.40)&(np.abs(P[:,0])>.10),.026,L)
    def yog2(P,N): a=np.where((P[:,2]>.90)&(P[:,2]<1.27)&(P[:,1]>1.06),1.,0.); a*=1+1.2*(P[:,2]>1.08)+.6*((P[:,1]>1.40)&(np.abs(P[:,0])>.10)); g=np.linalg.norm(np.stack([np.abs(P[:,0])-.100,P[:,1]-1.292,P[:,2]-1.200],1),axis=1)<.040; a[g]=0; a[(P[:,1]<1.145)&(P[:,2]>1.16)]=0; a[(np.abs(P[:,0])<np.interp(P[:,2],[.98,1.04,1.12,1.18,1.27],alinw)+.012)&(P[:,2]>.975)&(P[:,1]>1.27)]=0; a[(P[:,1]>1.40)&(np.abs(P[:,0])>.10)]*=.45; return a
    K.kurk('baskurk',B,1900,boy2,lambda P:.0050+.0062*ss(P[:,2],1.18,.98),yon2,yog2,W,hh=.009,yog=1.0,kab=.30,rasg=.13,sark=.03,nor=.62,gom=-.0015,m=2,egr=-.02,**{**kurk,'dal':.08})
    for on,z in (('On',.53),('Ark',-.51)): g=[tup(egri(np.array([(.240+i*.044,.070,z+.232-abs(i)*.018),(.240+i*.046,.066,z+.280-abs(i)*.018),(.240+i*.047,.018,z+.318-abs(i)*.018)]),6)[0],np.array([.0135,.0135,.0115,.0085,.0050,.0012]),8,6) for i in range(-2,3)]; M.ekle('pence'+on,birlestir(g),'boynuzsu',on+'Toy.L',ikiz=True,kes=False,aci=180,yog=1.2,dip=gozr.get('pence','#1a1512'),renk=gozr.get('pence','#1a1512'),uc='#8a7a64',boyu=.09,halka=300.,hal=.5)
    M.ekle('burun',tasi(kure((0,0,0),(.044,.032,.020),14,10),don(-14),(0,1.240,1.452)),'siyah','Head',kes=False,aci=180,yog=1.6,renk='#0d0a0a',pr=.34) if 0 else None
    g=K.gozbul(1.292,1.192,.0215,.0070); r_=don_(-8,48); K.gozler([(g,r_,.0215)],**{k:v for k,v in gozr.items() if k!='pence'}); K.gozkapagi(g,r_,.0215,'donu',**{**don,'ton':(),'renk':'#0c0807','par':.40}); return K
def dis_(K,acik=0.): # kapalı ağızdan çıkan dört köpek dişi
    U=[diken((x*.040,1.150,1.400),(x*.10,-1,.10),.052,.0095,egr=(0,0,-.012),n=7,seg=8) for x in (1,-1)]; A=[diken((x*.030,1.118,1.385),(x*.35,1,.12),.044,.0085,egr=(0,0,-.010),n=7,seg=8) for x in (1,-1)]; K.M.ekle('disU',birlestir(U),'kemik','Head',kes=False,aci=180,yog=1.4,renk='#d8cba6',dip='#6a4f30'); K.M.ekle('disA',birlestir(A),'kemik','Jaw',kes=False,aci=180,yog=1.4,renk='#d8cba6',dip='#6a4f30')
def omuzlevha(K,ad,mats,kat=3,z=.42,y0=1.30,en=.30,boy=.30,bin=.082,pay=.082,kal=.006,W=None,yog=1.2,**k): # iki yanda omuzdan aşağı bindirmeli levhalar (ızgara z-y, gövdeye yandan oturur)
    for yan,e in ((1,'L'),(-1,'R')):
        for i in range(kat):
            v=np.linspace(0,1,9)[:,None]; u=np.linspace(-1,1,17)[None]; w=en*(1-.10*i)*.5; Y_=y0-i*bin-(boy*.55)*v+.055*np.abs(u)**2.4*v+.045*(1-u*u)*(1-v)*(i==0); Z=z+u*w*(1-.12*v-.25*(1-v)**3*(i==0))-.012*i; L=np.stack(np.broadcast_arrays(Z,Y_),-1); P=K.yanag(L,yan,K.T1,pay=pay-.006*i+.014*v-.022*(1-v)**2*(i==0),uz=.75,yum=1.8); K.levha('%s%s%d'%(ad,e,i),P,kal,'zirhli',W or K.W,ic=(0,1.,z),yog=yog,kb=(.0012,.0065),dg=(.0115,.0330) if i==kat-1 or k.get('hepdg') else None,**{**mats[i%len(mats)]})
