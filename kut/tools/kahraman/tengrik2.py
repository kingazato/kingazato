"""Tengrik (Suikastçı'nın kara kurdu), yeni görünüş denemesi: göğün kurdu. Gri lacivert kürkünde omuz ve but tamgaları gök mavisi ışır; gözleri buz mavisidir. Boynunda tamgalı gümüş gerdanlık, göğsünde bindirmeli çelik pullar, sırtında lacivert örtü ve alçak kösele eyer.
Renkler eski modelinki (gri lacivert kürk, açık bacaklar, lacivert örtü, gümüş mavisi süsler, gök mavisi ışık)."""
from binek import *
don_=don
TON=(('n',.05,-.75,'#9a9fa8',.75,('y',.45,.55)),('y',.62,.36,'#8d929b',.75),('y',.95,1.06,'#23272f',.75,('z',.46,.34)),('z',-.44,-.62,'#2a2f39',.5),('b',(0,1.045,.72),.105,'#a9adb4',.85),('b',(.055,1.13,.575),.060,'#8b9099',.6),('z',.66,.80,'#3a3f49',.45,('y',1.13,1.17)),('z',.818,.828,'#0b0c0f',1.,('y',1.105,1.12)))
PAR=[('kurt',.895,.345,.105,'#1f8fe0',.62,.06),('hilal',.915,-.385,.090,'#1f8fe0',.62,.06)]
DON=dict(sac=1.0,renk='#3a404b',dal=.10,par=.78,ton=TON); KUR=dict(renk='#434a56',dal=.16,ac=1.55,acek=.02,kok=.34,ucr='#a9b2bf',ucp=.38,tel=9.,ton=TON,parla=PAR)
LAC=dict(renk='#1d2f5e',renk2='#080f24',iplik='#aeb9ca',camr='#0c1018'); DER=dict(renk='#20242f',renk2='#08090d'); KDER=dict(renk='#171a23',renk2='#050609'); CEL=dict(taban='celik',renk='#56647c',kt='gumus'); KOY=dict(taban='celik',renk='#333d50',kt='gumus'); ISI=('#9be2ff','#1b7fc2'); PUS=dict(dip='#0a1226',renk='#24407c',uc='#8fb8dc')
def govde_(H):
    Y=Uy(H); B='Back'; Y.e((0,.835,.24),(.166,.235,.222),B,.07).e((0,.865,-.02),(.140,.178,.32),B,.08).e((0,.905,-.28),(.112,.138,.21),B,.08).e((0,.905,-.40),(.122,.145,.14),B,.07); return Y
def boyun_(H): Y=Uy(H); Q=Y.t([(0,.95,.31),(0,1.05,.41),(0,1.145,.49)],lambda t:.152-.055*t,[(0,'Back'),(.4,'Ruff'),(.95,'Head')],5,.05); Y.e((0,.86,.37),(.095,.125,.095),'Ruff',.06); return Q
def bacak_(H):
    Y=Uy(H); x=.132
    for on,(diz,bil,ay) in dict(On=((.54,.265),(.26,.330),(.08,.335)),Ark=((.54,-.225),(.26,-.465),(.08,-.355))).items():
        o=on=='On'; z=.29 if o else -.36; k0,k1,k2,k3=on+'*',on+'Alt*',on+'Bilek*',on+'Toy*'; Y.e((x*.88,.86,z),(.064,.18,.105) if o else (.080,.195,.145),'Back' if o else k0,.06,rot=(8 if o else -20,0,0)); Y.c((x,.78,z),(x,*diz),.084 if o else .104,.055,k0,.05).c((x,*diz),(x,*bil),.053,.038,k1,.03).c((x,*bil),(x,.10,ay[1]-.01),.038,.040,k2,.02)
        if not o: Y.c((x,.285,-.475),(x,.335,-.440),.022,.020,k1,.02)
        Y.e((x,.052,ay[1]+.045),(.054,.045,.073),k3,.03)
        for i in (-1,1): Y.e((x+i*.017,.034,ay[1]+.095),(.0185,.026,.034),k3,.010).e((x+i*.041,.032,ay[1]+.070),(.0165,.024,.030),k3,.010)
# baş: yerel çerçeve (z burun), boru2'deki sağlıklı kurt yüzü
S_=1.02; O_=v3(0,1.172,.566); R_=don(8); T_=lambda p:O_+R_@(np.asarray(p,float)*S_)
def bas_(H,J):
    E=lambda c,r,k=.02,op=1,Rk=np.eye(3),sim=0,b='Head',h=None:(h or H)._ek(0,T_(c),R_@Rk,np.asarray(r,float)*S_,b,k*S_,op,sim,0); C=lambda p,q_,r1,r2,sx=1.,sy=1.,k=.02,op=1,sim=0,b='Head',h=None:(h or H)._ek(1,T_(p),yoneR(R_@(np.subtract(q_,p)),R_[:,1]),(np.linalg.norm(np.subtract(q_,p))*S_,r1*S_,r2*S_,sx,sy),b,k*S_,op,sim,0)
    E((0,.026,.005),(.088,.080,.110),.03); C((0,-.02,-.12),(0,.005,.0),.100,.090,1.,1.,.05); E((.050,-.010,.030),(.054,.064,.076),.03,sim=1); C((.052,-.050,-.01),(.088,-.080,-.07),.044,.022,k=.035,sim=1); C((0,.030,.070),(0,.006,.238),.062,.043,1.,.92,.03); C((.030,-.008,.09),(.021,-.008,.236),.038,.031,1.,.95,.014,sim=1); C((0,.068,.105),(0,.040,.232),.013,.012,1.2,.7,.014)
    C((.018,.070,.124),(.066,.066,.074),.0100,.0125,k=.018,sim=1); C((.058,.018,.116),(.082,.020,.040),.0135,.017,k=.018,sim=1); E((.0500,.0415,.110),(.0175,.0120,.022),.008,-1,sim=1); E((0,.012,.270),(.029,.022,.022),.010); E((.0130,.009,.291),(.0078,.0070,.014),.004,-1,sim=1); C((0,-.005,.296),(0,-.022,.288),.0022,.0022,k=.003,op=-1); C((0,-.034,.13),(0,-.030,.34),.0028,.0028,9.,1.,k=.006,op=-1)
    Y=Uy(H); a=T_((.060,.072,-.030)); b=T_((.092,.205,-.045)); m=a*.5+b*.5; Y.c(a,m,.044,.036,'Head',.03,.9,1.).c(m,b,.036,.007,'Head',.02,.9,1.).e(T_((.080,.135,-.006)),(.022,.056,.022),'Head',.012,-1,rot=(-4,0,-13))
    A=lambda p,q_,r1,r2,**k:C(p,q_,r1,r2,b='Jaw',h=J,**k); A((0,-.056,.0),(0,-.050,.222),.047,.024,sx=1.,sy=.78,k=.02); A((.030,-.046,.02),(.015,-.040,.222),.025,.016,sx=1.,sy=.85,k=.012,sim=1)
def kur():
    K=Binek('tengrik2','tengrik',71); M=K.M; rs=K.rs; X=Heykel(.04); govde_(X); K.NQ=boyun_(X); bacak_(X); kk=[(0,.93,-.50),(0,.86,-.66),(0,.73,-.80),(0,.58,-.92)]; Uy(X).t(kk,lambda t:.040*(1-t)+.014,[(0,'Back'),(.15,'Tail0'),(.5,'Tail1'),(.8,'Tail2')],7,.03); B=Heykel(.03); J=Heykel(.02); bas_(B,J); G0=Heykel(.05); govde_(G0)
    M.heykel('govde',X,4600,'donu',hh=.0095,dt=.006,t=.035,yog=.70,yon=(0,-.45,-1.),**DON); M.heykel('bas',B,4200,'donu',hh=.0044,dt=.003,yog=2.0,yon=(0,.1,-1.),**{**DON,'dal':.05}); M.heykel('cene',J,900,'donu',hh=.0044,dt=.003,yog=1.8,yon=(0,.1,-1.),**{**DON,'dal':.05}); K.agacla(X,B,G0); K.sirtkur(.87,-.56,.42,.9); W=K.yak('govde','bas'); K.W=W; WB=K.yak('govde',sade=('Back','Ruff'))
    T=Heykel(.04); govde_(T); boyun_(T); bacak_(T); K.TH=T
    def yon(P,N): a=np.tile(v3(0,-.60,-.80),(len(P),1)); a[P[:,1]<.55]=[0,-1,-.18]; k=(P[:,2]>.30)&(P[:,1]>.74); a[k]=[0,-.60,-.60]; k=P[:,1]>.99; a[k,1]=-.15; k=P[:,2]>.44; a[k,0]=np.sign(P[k,0])*.45; return a
    def boy(P): L=np.full(len(P),.085); L=np.where(P[:,1]<.50,.056,L); L=np.where((P[:,2]>.20)&(P[:,1]>.74),.120,L); L=np.where((P[:,2]>.38)&(P[:,1]>.90),.135,L); return np.where((P[:,2]<-.40)&(P[:,1]>.6),.095,L)
    def yog(P,N): a=np.ones(len(P)); a[P[:,1]<.13]=0; a[(P[:,1]>=.13)&(P[:,1]<.50)]=.75; a[(P[:,2]>.30)&(P[:,1]>.78)]=1.9; a[(P[:,2]>-.30)&(P[:,2]<.14)&(P[:,1]>.95)]=0; a[P[:,2]>.56]=0; return a
    K.kurk('kurk',T,2900,boy,.0135,yon,yog,W,hh=.011,yog=.75,kab=.24,rasg=.18,sark=.12,**KUR)
    bz=T_((0,0,.110))[2]; eo=T_((.050,.0415,.112))
    def yon2(P,N): return np.stack([np.sign(P[:,0])*np.clip(np.abs(P[:,0])*6,0,.8),-.10-2.*np.clip(1.17-P[:,1],0,.3),-1+0*P[:,0]],1)
    def boy2(P): return np.where(P[:,1]>1.30,.022,.030+.045*ss(P[:,2],.68,.50))
    def yog2(P,N): a=np.where((P[:,2]>.47)&(P[:,2]<.72),1.,0.); a[np.linalg.norm(np.stack([np.abs(P[:,0])-eo[0],P[:,1]-eo[1],P[:,2]-eo[2]],1),axis=1)<.031]=0; a[P[:,1]>1.275]=0; a[(P[:,1]<1.11)&(P[:,2]>.62)]=0; return a
    K.kurk('baskurk',B,1300,boy2,lambda P:.0034+.0052*ss(P[:,2],.70,.50),yon2,yog2,W,hh=.006,yog=1.2,kab=.28,rasg=.12,sark=.03,nor=.62,gom=-.001,m=2,egr=-.02,**{**KUR,'parla':(),'dal':.08})
    # kuyruk: uzun sık teller
    n=190; t=rs.rand(n)**.8; Q,Tg,_=egri(np.array(kk),40); i=(t*36).astype(int); a=rs.rand(n)*TAU; S1=v3(1,0,0); U1=nrm(np.cross(Tg[i],S1)); d=sin(a)[:,None]*S1+cos(a)[:,None]*U1; P=Q[i]+d*(.036*(1-t)+.012)[:,None]
    def WK(V): z=(V[:,1]-.74)/.16; a_=np.clip(.5-z*.9,0,1); q=np.clip((V[:,2]+.52)/-.14,0,1); b_=np.clip((.70-V[:,1])/.14,0,1); return [('Back',1-q),('Tail0',q*(1-a_)),('Tail1',q*a_*(1-b_)),('Tail2',q*a_*b_)]
    K.kil('kuyruk',[K.lif(P,Tg[i]+d*.55,.15+.07*rs.rand(n),.0130+.005*rs.rand(n),4,(.10,.25,.2,.1),0.,None,.4,.08,.5,N0=d)],WK,yog=.8,**{**KUR,'parla':(),'ton':(('z',-.60,-.95,'#22262f',.5),)})
    for on,z in (('On',.335),('Ark',-.355)): g=[tup(np.array([(.132+e,.036,z+dz),(.132+e*1.03,.036,z+dz+.022),(.132+e*1.05,.008,z+dz+.040)]),[.0085,.0068,.0010],7,5) for e,dz in ((-.041,.085),(-.017,.118),(.017,.118),(.041,.085))]; M.ekle('pence'+on,birlestir(g),'boynuzsu',on+'Toy.L',ikiz=True,kes=False,aci=180,yog=1.2,dip='#121319',renk='#15161c',uc='#5c6470',boyu=.06,halka=300.,hal=.5)
    U=[diken(T_((x*.0270,-.018,.224)),R_@v3(x*.10,-1,.08),.034,.0062,egr=(0,0,-.006),n=6,seg=7) for x in (1,-1)]; M.ekle('disU',birlestir(U),'kemik','Head',kes=False,aci=180,yog=1.4,renk='#ded6c0',dip='#7a6a50')
    g=K.gozbul(eo[1],eo[2],.0185,.0100); r_=don_(-8,62); K.gozler([(g,r_,.0185)],ic='#b4f0ff',dis='#1a90d8',guc=1.2,ir=1.0,kap='#08090c'); K.gozkapagi(g,r_,.0185,'donu',en=.11,**{**DON,'ton':(),'renk':'#0a0b0e','par':.40})
    # --- koşum
    K.ortu('ortu',.155,-.335,.50,.026,WB,uc=lambda u:.045*np.abs(2*u-1)**1.5*-1+.05,n=1500,ac=.035,kiv=.012,amb='hilal',am=.085,ay=.36,**LAC); y=float(K.sirt(-.08,0.)[1])+.034
    K.eyerkol('eyerkol',.120,-.270,.0,.225,.040,kb=(.0009,.0055),dg=(.0100,.0280),taban='deri',**{**DER,'kt':'gumus'}); E=Heykel(.03); E.el((0,y+.006,-.075),(.105,.030,.165),'Back',k=.03).ko((-.085,y+.016,-.225),(.085,y+.016,-.225),.022,.022,'Back',1.,1.5,k=.04).ko((-.040,y+.014,.075),(.040,y+.014,.075),.020,.020,'Back',1.,1.5,k=.04); M.heykel('eyer',E,900,'zirhli',hh=.006,dt=.004,yog=1.2,taban='deri',kt='gumus',**DER); M.ekle('eyerkas',tup(np.stack([np.linspace(-.095,.095,13),y+.046-.030*np.linspace(-1,1,13)**2,0*np.linspace(0,1,13)-.232],1),[.0075],8,22),'gumus','Back',kes=False,aci=180,yog=1.2)
    Q,N,T3=K.cember((0,.86,.04),(0,1,0),(1,0,0),n=56,pay=.022,T=K.T0); K.kayis('kolan',Q,N,.052,.008,'bant','Back',T3,desen='zikzak',kt='gumus',**KDER)
    # göğüslük: üç sıra bindirmeli çelik pul, üstünde kemer, ortada ışıyan tamga
    o=v3(0,.86,.10); u=(0,-.10,1.); Q,N,T3=K.cember(o+v3(0,.055,0),u,(1,0,0),n=64,a0=-1.55,a1=1.55,pay=.050,yum=3.); m=32
    for r_i,(dy,nn,am) in enumerate(((-.105,9,1.15),(-.055,10,1.25),(-.005,11,1.35))):
        Q2,N2,T2=K.cember(o+v3(0,dy+.02,0),u,(1,0,0),n=64,a0=-am,a1=am,pay=.040+.004*r_i,yum=3.)
        for j,i in enumerate(np.linspace(2,62,nn).round().astype(int)): c=Q2[i]; asg=nrm(v3(0,-1,0)-N2[i]*(v3(0,-1,0)@N2[i])+N2[i]*.06); enn=nrm(np.cross(asg,N2[i])); L=yaprak(.0265,.085,7); K.levha('pul%d_%d'%(r_i,j),c+enn*L[...,:1]+asg*(L[...,1:]-.02)+N2[i]*(.004+.008*np.cos(L[...,:1]/.0265*1.2)),.003,'zirhli',WB,ic=o,yog=1.3,kb=(.0008,.0038),**(CEL if (j+r_i)%2 else KOY))
    K.kayis('gogus',Q,N,.050,.009,'bant',WB,T3,desen='dugum',kt='gumus',**KDER); K.madal('gogusrozet',Q[m]+N[m]*.014,N[m],(0,1,0),.058,WB,metal='gumus',am_='kurt',mine='#0c1a3a',isi=ISI,guc=.50,ar=.60,seg=30,yog=2.,kt='gumus')
    for s_,i in ((1,58),(-1,6)): K.madal('omuzroz%d'%i,Q[i]+N[i]*.010,N[i],(0,1,0),.034,WB,metal='gumus',am_='hilal',mine='#14254e',seg=18,kt='gumus')
    K.puskul('gogusp',[(Q[m]+N[m]*.014+v3(x,-.052,0),.10,.010) for x in (-.024,.024)],PUS,WB,kap='gumus',n=8)
    # boyun: tamgalı gümüş gerdanlık ve asılı aylar
    Q,N,T3=K.cember((0,1.035,.395),(0,-.72,.70),(1,0,0),n=60,a0=-2.25,a1=2.25,pay=.040,yum=3.); i_=np.linspace(0,len(Q)-1,150); ar=lambda X:np.stack([np.interp(i_,np.arange(len(Q)),X[:,k]) for k in range(3)],1); Q_,N_=ar(Q),nrm(ar(N)); B_=nrm(np.cross(nrm(np.gradient(Q_,axis=0)),N_)); fz=np.linspace(0,TAU*13,150)[:,None]; g=birlestir([tup(Q_+(N_*cos(fz+q)+B_*sin(fz+q))*.0078,[.0082],5,None) for q in (0,TAU/3,2*TAU/3)]+[kure(Q_[i],(.0205,)*3,12,8) for i in (0,-1)]); M.ekle('gerdan',g,'gumus',K.yak('govde',sade=('Ruff','Back')),kes=False,aci=180,yog=1.3)
    for i,(j,r) in enumerate(((30,.034),(25,.022),(35,.022),(20,.018),(40,.018))): K.madal('ger%d'%i,Q[j]+N[j]*.016+v3(0,-.012-r*.9,0),N[j]+v3(0,.3,0),(0,1,0),r,'Ruff',metal='gumus',am_='hilal',mine='#14254e',seg=18,isi=ISI if i==0 else None,guc=.45,kt='gumus',yog=1.6)
    # alınlık: ince gümüş levha, kaşların arasında ışıyan taş; yanak kayışı
    vv=np.linspace(0,1,13)[:,None]; f=np.linspace(-1,1,11)[None]; z=.495+.215*vv; w=np.interp(vv,[0,.2,.42,.60,.85,1.],[.020,.050,.040,.018,.014,.004]); Lx=f*w; r=gF(dolgu(isina(K.TB,np.stack([Lx,0*Lx+1.16,z+0*Lx],-1),v3(0,1,0),.3)),1.); P=np.stack([Lx,1.16+r+.0060+.004*np.exp(-(Lx/.008)**2),z+0*Lx],-1); K.levha('alinlik',P,.0032,'zirhli','Head',ic=v3(0,1.12,.6),yog=2.,kb=(.0008,.0036),dg=(.0062,.0165) ,**CEL); q=P[4,5]; n_=nrm(np.cross(P[4,7]-P[4,3],P[6,5]-P[2,5])); n_=n_ if n_[1]>0 else -n_; M.ekle('alintas',tasi(kure((0,0,0),(.0105,.016,.006),12,8),yoneR(n_,(0,1,-.4)),q+n_*.003),'kristal','Head',kes=False,aci=180,yog=1.6,ic='#9be2ff',dis='#1b7fc2',guc=.55)
    return K
if __name__=='__main__': kur().bitir((0,.9,0),(0,1.2,.68))
