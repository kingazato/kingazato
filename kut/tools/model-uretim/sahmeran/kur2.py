"""Saç, örgüler, taç, yelpaze, yedi yılan, yılan gövdesi ve kuyruk yılanı. Çıktı: p2.pkl (dövme parçalar) ve pul.npz (pullu parçalar)"""
from kur import *; PR.clear()
HC=np.array([0,.655,.022])
def kafa(e,a):
    d=np.stack([sin(a)*cos(e),sin(e),cos(a)*cos(e)],-1); return d,isin(govT,np.broadcast_to(HC,d.shape),d,.1)
# --- saç kepi ---
nu,nv=44,13; ph=np.linspace(0,2*pi,nu+1); pa=np.minimum(ph,2*pi-ph); yh=np.interp(pa,[0,.35,.75,1.0,1.15,1.35,1.7,2.4,pi],[.722,.720,.708,.672,.632,.590,.560,.535,.53]); rows=[]
for v_ in np.linspace(0,1,nv):
    row=[]
    for a,y in zip(ph,yh): # y'ye karşılık gelen yükseliş açısı
        lo,hi=-1.5,1.55
        for _ in range(18):
            m=(lo+hi)/2; d,r=kafa(np.array(m),np.array(a)); lo,hi=(m,hi) if HC[1]+d[1]*r<y else (lo,m)
        row.append(lo)
    E_=np.pi/2-.02-(np.pi/2-.02-np.array(row))*v_; rows.append(E_)
E_=np.array(rows); a_=np.broadcast_to(ph[None],E_.shape); d,r=kafa(E_,a_); r=np.minimum(r,.125); r=gaussian_filter1d(gaussian_filter1d(r[:,:-1],2.,axis=1,mode='wrap'),1.,axis=0,mode='nearest'); r=np.c_[r,r[:,:1]]; vv=np.linspace(0,1,nv)[:,None]
sis=.010+.010*np.clip((np.abs(a_-pi)<1.9),0,1)*vv**.5-.012*np.clip(vv-.88,0,1)/.12*(np.cos(a_)>-.3); X=HC+d*(r+sis)[...,None]; ekle('sac',izgara(X,np.stack([a_/(2*pi),vv+0*a_],-1),ters=False),'sac',agirlik(X.reshape(-1,3),sinir=['Chest','Head']),yog=.95,aci=180)
# --- örgüler: üç tutamlı kabarma gövdeye işlenir ---
def orgu(P,r,n,seg,adim,ad,W=None,yog=.8):
    Q,T,L=egri(P,n); B,S_=cerceve(T,[0,0,1.] if P[-1][2]>0 else [0,0,-1.]); u=np.linspace(0,1,seg+1); X=[];A=[]
    for i in range(n):
        f=L[i]/adim; R=np.interp(i/(n-1),[0,.06,.8,.93,1],[r*.8,r,r*.82,r*.55,r*.25]); a=u*2*pi; ka=1+.24*np.sign(np.sin(a))*np.sin(2*pi*f)*np.abs(np.sin(a)); X.append(Q[i]+B[i]*(cos(a)*R*.72*ka)[:,None]+S_[i]*(sin(a)*R*ka)[:,None]); A.append(np.stack([u,np.full(seg+1,f)],1))
    X=np.array(X);A=np.array(A); g=izgara(X,A); ekle(ad,g,'orgu',W if W else agirlik(X.reshape(-1,3),sinir=['Hips','Chest','Head']),yog=yog,aci=180); return Q,T
def halkalar(Q,T,yer,r,ad,W=None):
    L=[]
    for k in yer: i=int(k*(len(Q)-1)); L.append(tup([Q[i]-T[i]*.011,Q[i]-T[i]*.009,Q[i]+T[i]*.009,Q[i]+T[i]*.011],[r*.86,r*1.1,r*1.1,r*.86],8,kapak=False,rb=[r*.68,r*.86,r*.86,r*.68],b0=[0,0,1.]))
    g=birlestir(L); ekle(ad,g,'altin',W if W else agirlik(g[0],sinir=['Hips','Chest','Head']),yog=.8)
for s,k in SIDE:
    P=[[s*.060,.655,.004],[s*.079,.600,.000],[s*.088,.545,.020],[s*.090,.492,.062]]
    for y,a,ek in ((.440,.62,.030),(.385,.50,.027),(.315,.44,.022),(.235,.42,.021),(.160,.42,.024),(.095,.42,.032),(.02,.42,.050),(-.05,.42,.052)):
        q=yuzey(max(y,.09),s*a,ek) if y<.41 else np.array([s*.094,y,.108]); q[1]=y; P.append(q)
    P=np.array(P); hw=np.interp(np.linspace(0,1,42),[0,.10,.30,1],[1,1,0,0]); 
    Q,T=orgu(P,.0225,42,10,.060,'orguon'+k,W=[('Head',np.repeat(hw,11)),('Chest',np.repeat(1-hw,11))]); halkalar(Q,T,[.40,.90],.0215,'orguhalka'+k,W=[('Chest',np.ones(72))])
for j in range(5):
    a=pi+(j-2)*.27; P=[[-(j-2)*.018,.580,-.060],[-(j-2)*.026,.520,-.072]]
    for y,ek in ((.44,.028),(.36,.020),(.26,.018),(.16,.020),(.08,.034),(-.02+.02*abs(j-2),.046)): q=yuzey(min(max(y,.09),.40),a,ek+.004*(j%2)); q[1]=y; P.append(q)
    P=np.array(P); hw=np.interp(np.linspace(0,1,24),[0,.05,.25,1],[1,1,0,0]); Q,T=orgu(P,.0205,24,7,.056,f'orgu{j}',W=[('Head',np.repeat(hw,8)),('Chest',np.repeat(1-hw,8))],yog=.6); halkalar(Q,T,[.88],.0185,f'orguh{j}',W=[('Chest',np.ones(36))])
# --- taç ---
nu=36; ph=np.linspace(0,2*pi,nu+1); egik=lambda a:.7135+.010*cos(a)-.018*(1-cos(a))/2
def bant(y,ek): # y: bant düzleminden yükseklik
    yy=egik(ph)+y; c_=np.stack([0*ph,egik(ph),0*ph+.022],-1); d=np.stack([sin(ph),0*ph,cos(ph)],-1); r=isin(govT,c_,d,.08); r=gaussian_filter1d(r[:-1],1.6,mode='wrap'); r=np.r_[r,r[0]]; X=c_+d*(r+ek)[:,None]; X[:,1]=yy; return X
BN=np.array([bant(*q) for q in ((-.002,.010),(.000,.0205),(.007,.0215),(.021,.0215),(.028,.0215),(.030,.012))]); W1=lambda n:[('Head',np.ones(n))]; ekle('tacbant',izgara(BN,np.stack(np.meshgrid(ph/(2*pi),np.linspace(0,1,6)),-1)),'kemer',W1(BN.shape[0]*BN.shape[1]),yog=1.6)
kub=[]
for t_ in np.linspace(0,1,7): R=np.interp(t_,[0,.25,.5,.75,.92,1],[1.0,.97,.84,.58,.28,.05]); X=bant(.026,.013); c_=np.array([0,0,.018]); X=X*[1,1,1]; X[:,0]*=R; X[:,2]=c_[2]+(X[:,2]-c_[2])*R; X[:,1]+=.105*np.sin(t_*pi/2)**.9; kub.append(X)
kub=np.array(kub); ekle('tackubbe',izgara(kub,np.stack(np.meshgrid(ph/(2*pi),np.linspace(0,1,7)),-1)),'kubbe',W1(7*(nu+1)),yog=.9); tp=np.array([0,kub[-1][:,1].mean()-.003,.018]); ekle('tactepe',tup([tp,tp+[0,.012,0],tp+[0,.026,0],tp+[0,.052,0]],[.016,.009,.013,.0008],8,n=9,b0=(0,0,1)),'altin',W1(11*9),yog=.7)
L=[]
for i in range(13):
    a0=(i-6)/13*2*pi; h=np.interp(abs(i-6)/6,[0,.3,.7,1],[.0,.088,.062,.050]) if i!=6 else .118; h=.118 if i==6 else h; w=.24 if i==6 else .215; b0=np.array([np.interp((a0)%(2*pi),ph,BN[3][:,j]) for j in range(3)]); d=np.array([sin(a0),0,cos(a0)]); tn=np.array([cos(a0),0,-sin(a0)]); X=[]; hw=np.hypot(b0[0],b0[2]-.022)*w
    for v_ in np.linspace(0,1,7): ww=hw*np.interp(v_,[0,.2,.45,.75,.92,1],[.86,1.02,.92,.52,.18,.0]); X.append([b0+[0,.004+h*v_,0]+d*(.004+.020*v_**2.2+.006*sin(pi*v_)*(1-u_*u_)-.004*u_*u_)+tn*u_*ww for u_ in (-1,-.55,0,.55,1)])
    u_,v2=np.meshgrid(np.linspace(0,1,5)+i,np.linspace(0,1,7)); L.append(izgara(np.array(X),np.stack([u_,v2],-1),ters=True))
g=birlestir(L); ekle('tacyaprak',g,'tacyaprak',W1(len(g[0])),yog=1.5)
z0=BN[3][0][2]; ur=[[0,.722,z0+.006],[0,.742,z0+.012],[0,.768,z0+.012],[0,.792,z0+.011],[0,.812,z0+.018],[0,.822,z0+.036],[0,.816,z0+.052]]; ekle('kobra',tup(ur,[.007,.010,.021,.023,.012,.0125,.004],9,n=15,rb=[.006,.007,.007,.007,.008,.0085,.003],b0=(0,0,1)),'altinpul',W1(17*10),yog=1.5); g=birlestir([kure([s*.0095,.823,z0+.040],.0036,6,4) for s in (1,-1)]); ekle('kobragoz',g,'zumrut',W1(len(g[0])),yog=1.5)
# alın sarkıtları ve şakak zincirleri
L=[];Z=[]
for i in range(-4,5):
    a0=i*.21; b0=np.array([np.interp(a0%(2*pi),ph,BN[1][:,j]) for j in range(3)]); n_=np.array([sin(a0),0,cos(a0)]); u=.013 if i else .020; q=.0052 if i else .0085; c_=b0-[0,u,0]+n_*(-.004 if i else -.003); (Z if i==0 else L).append(kure(c_,(q,q*1.35,.0028 if i else .004),6,4,bak=n_)); L.append(kure(b0-[0,.004,0]+n_*(-.001),.0030,4,2))
for s in (1,-1):
    a0=s*1.02; b0=np.array([np.interp(a0%(2*pi),ph,BN[1][:,j]) for j in range(3)]); n_=np.array([sin(a0),0,cos(a0)])
    for j in range(7): q=.0036 if j%2 else .0066; q=.0095 if j==6 else q; y=.006+j*.0135+(j==6)*.004; c_=b0-[0,y,0]+n_*(-.001-.0007*j); (Z if j==6 else L).append(kure(c_,(q,q*(1.5 if j==6 else 1),q*.6),6,3,bak=n_))
g=birlestir(L); ekle('sarkit',g,'altin',W1(len(g[0])),yog=.8); g=birlestir(Z); ekle('sarkittas',g,'yakut',W1(len(g[0])),yog=1.1)
# --- pullu parçalar: ayrı doku (KutScale), UV elle ---
PU=[]; KB=[] # kemikler: (ad, üst, baş, uç)
def pul(V_,F_,U,W): PU.append((np.asarray(V_,float),np.asarray(F_),np.asarray(U,float),W))
def yilanbas(o,z,y,k,acik=22,W=None,uz=1.):
    """o: baş kökü, z: burun yönü, y: üst yön, k: ölçek (1 = 0.10 m boy). Pullu üst/alt çene + ağız, göz, diş, dil"""
    z=nrm(np.asarray(z,float)); y=np.asarray(y,float); y=nrm(y-z*(y@z)); x=np.cross(y,z); M=np.stack([x,y,z]); yer=lambda p:np.asarray(o)+(np.asarray(p,float)*k)@M
    t=np.array([0,.12,.26,.40,.54,.68,.82,.93,1.0]); w=np.array([.030,.036,.047,.050,.045,.036,.028,.021,.006]); h=np.array([.026,.029,.033,.034,.031,.024,.018,.013,.004]); zz=t*.105*uz; n=11; f=np.radians(np.linspace(-98,98,n)); X=[]
    for i in range(9): kas=.0075*np.exp(-((t[i]-.56)/.16)**2)*np.exp(-((np.abs(np.degrees(f))-48)/20)**2); X.append(np.stack([sin(f)*(w[i]+kas*.6),np.maximum(cos(f),-.12)*h[i]+kas,np.full(n,zz[i])],-1))
    X=yer(np.array(X)); u_,v_=np.meshgrid(.5+np.linspace(-.30,.30,n),-t*.62); g=izgara(X,np.stack([u_,v_],-1),ters=True); pul(*g,W(len(g[0])))
    # alt çene
    a=np.radians(acik); t2=t[1:]; X=[]; f2=np.radians(np.linspace(-90,90,7))
    for i in range(1,9): p=np.stack([sin(f2)*w[i]*.90,-cos(f2)*h[i]*.62-.002,np.full(7,zz[i]*.97)],-1); q=p-[0,-.004,zz[1]]; r_=q.copy(); r_[:,1]=q[:,1]*cos(a)-q[:,2]*sin(a); r_[:,2]=q[:,1]*sin(a)+q[:,2]*cos(a); X.append(r_+[0,-.004,zz[1]])
    X=yer(np.array(X)); u_,v_=np.meshgrid(np.linspace(-.16,.16,7),-t2*.62); g=izgara(X,np.stack([u_,v_],-1)); pul(*g,W(len(g[0])))
    # ağız içi
    U1=np.stack([np.stack([np.array([-1,0,1.])*w[i]*.97,np.array([-.10,.18,-.10])*h[i],np.full(3,zz[i])],-1) for i in range(1,9)]); 
    def don(p): q=p-[0,-.004,zz[1]]; r_=q.copy(); r_[...,1]=q[...,1]*cos(a)-q[...,2]*sin(a); r_[...,2]=q[...,1]*sin(a)+q[...,2]*cos(a); return r_+[0,-.004,zz[1]]
    U2=don(np.stack([np.stack([np.array([-1,0,1.])*w[i]*.88,np.array([-.05,-.22,-.05])*h[i]-.002,np.full(3,zz[i]*.965)],-1) for i in range(1,9)])); L=[izgara(yer(U1)),izgara(yer(U2),ters=True)]
    L.append(tup(yer(don(np.array([[0,-.003,.035],[0,.002,.07],[0,.004,.10*uz+.012],[0,-.002,.10*uz+.032]]))),[.007*k,.006*k,.0035*k,.0008*k],5,n=5,rb=[.003*k,.003*k,.002*k,.0008*k],b0=y)); g=birlestir(L); parc['kirmizi'].append((g,W(len(g[0]))))
    L=[]
    for s in (1,-1): L.append(tup(yer([[s*.019,-.001,.088*uz],[s*.020,-.014,.090*uz],[s*.019,-.028,.084*uz]]),[.0042*k,.0032*k,.0004*k],5,n=4)); L.append(tup(yer(don(np.array([[s*.015,-.002,.086*uz],[s*.016,.006,.088*uz],[s*.0155,.014,.087*uz]]))),[.0030*k,.0022*k,.0004*k],4,n=3))
    g=birlestir(L); parc['kemik'].append((g,W(len(g[0])))); L=[]
    for s in (1,-1): e=np.array([s*.0405,.0185,.062*uz]); L.append(kure(yer(e),.0088*k,8,5,bak=(np.array([s*.85,.25,.55])@M)))
    g=birlestir(L); parc['yilangoz'].append((g,W(len(g[0]))))
parc={'kirmizi':[],'kemik':[],'yilangoz':[],'altin':[]}
# yelpaze
FC=np.array([0,.345,-.195]); ADM=30.; LB=np.radians(np.arange(-3,4)*ADM); LR=np.array([.400,.450,.490,.520,.490,.450,.400]); nu,nv=70,9; aa=np.radians(np.linspace(-3.5*ADM,3.5*ADM,nu+1))
def yel(a,q,yuz): # q: 0 merkez..1 kenar; yuz: +1 ön, -1 arka
    j=(a-LB[0])/np.radians(ADM); fz=np.abs(((j+.5)%1)-.5)*2; R=np.interp(a,LB,LR,left=.375-.0,right=.375)*(1-.155*fz**1.6)*np.interp(np.abs(a),[1.58,1.84],[1,.62]); x,y=sin(a)*R*q*.93,cos(a)*R*q; z=-.035*sin(pi*np.minimum(q,1)*.9)+.115*q**2.6+.020*(1-fz**1.5)*np.minimum(1,q*2)*(1-.3*q)*yuz**0
    kal=(.026*(1-q**2)+.0045)*(1-.45*fz); return FC+np.stack([x,y,z+kal*yuz*.5],-1),fz,j,R
q=np.linspace(0,1,nv)**.8
for yuz in (1,-1):
    Q_,A_=np.meshgrid(q,aa,indexing='ij'); X,fz,j,R=yel(A_,Q_,yuz); u_=((j+.5)%1-.5); lob=np.floor(j+.5); u_=np.where(np.abs(u_)>.499,.5*np.sign(j-np.round(j)+1e-9),u_)
    # her dilim ayrı ızgara: UV dilim ortasında karın (ön) / sırt (arka)
    for l in range(-0,7):
        m=np.flatnonzero((aa>=LB[l]-np.radians(ADM/2)-1e-6)&(aa<=LB[l]+np.radians(ADM/2)+1e-6)) if 0<l<6 else (np.flatnonzero(aa<=LB[0]+np.radians(ADM/2)+1e-6) if l==0 else np.flatnonzero(aa>=LB[6]-np.radians(ADM/2)-1e-6))
        uu=(aa[m]-LB[l])/np.radians(ADM)*(.56 if yuz>0 else .50)+(0 if yuz>0 else .5); U=np.stack([np.broadcast_to(uu,(nv,len(m))),np.broadcast_to((-q*LR[l]/.42)[:,None],(nv,len(m)))],-1); g=izgara(X[:,m],U,ters=yuz<0); pul(*g,[('Chest',np.ones(len(g[0])))])
X,_,_,_=yel(aa,np.ones(nu+1)*1.0,0); parc['altin'].append((tup(X,.0065,4,kapak=True,T=nrm(np.gradient(X,axis=0))),[('Chest',np.ones((nu+3)*5))]))
# yelpaze sapı: kalçadan sırta
g=tup([[0,-.14,-.085],[0,-.02,-.120],[0,.12,-.158],[0,.25,-.198],[0,.38,-.215],[0,.46,-.205]],[.060,.076,.088,.092,.070,.02],14,n=10,rb=[.026,.032,.036,.040,.034,.01],b0=(0,0,1)); U=g[2].copy(); U[:,1]/=-.42; pul(g[0],g[1],U,agirlik(g[0],sinir=['Hips','Chest']))
# yedi yılan
for i,a in enumerate(LB):
    d=np.array([sin(a)*.95,cos(a),0]); R=LR[i]; b_=lambda q_,z:FC+d*R*q_+np.array([0,0,z]); alt=[1.06,1.0,1.09,1.20,1.09,1.0,1.06][i]; P=[b_(.22,-.052),b_(.55,-.060),b_(.86,.022),b_(1.03*alt,.090),b_(1.12*alt,.140),b_(1.15*alt,.205),b_(1.10*alt,.265)]; Q,T,Ln=egri(P,17)
    r=np.interp(np.linspace(0,1,17),[0,.12,.42,.78,1],[.006,.020,.0310,.0265,.0285]); g=tup(Q,r,9,kapak=False,T=T,b0=(0,0,1)); B,S_=cerceve(T,[0,0,1.]); U=g[2].copy(); U[:,1]=-U[:,1]/.16; kt=np.linspace(0,1,17); w2=np.clip((kt-.62)/.25,0,1); w1=np.clip((kt-.42)/.2,0,1)*(1-w2); w0=1-w1-w2; rep=lambda w:np.repeat(w,10); pul(g[0],g[1],U,[('Chest',rep(w0)),(f'Yilan{i+1}a',rep(w1)),(f'Yilan{i+1}b',rep(w2))]); KB.append((f'Yilan{i+1}a','Chest',Q[7],Q[11])); KB.append((f'Yilan{i+1}b',f'Yilan{i+1}a',Q[11],Q[16]))
    zb=nrm(T[-1]*.55+np.array([-d[0]*.15,-.18,.75])); yilanbas(Q[-1]-T[-1]*.006,zb,-B[-1] if (B[-1]@d)<0 else B[-1],1.0 if i!=3 else 1.15,W=lambda n,i=i:[(f'Yilan{i+1}b',np.ones(n))])
# --- yılan gövdesi (yer düzlemi y=-UP) ---
yer_=-UP; r0=lambda t_:np.interp(t_,[0,.04,.10,.18,.30,.45,.65,.82,.93,1],[.128,.146,.158,.178,.186,.178,.150,.112,.082,.066])
pts=[[0,.03,.004],[0,-.12,.014],[0,-.30,.030],[0,-.47,.020],[.005,-.62,-.045],[.03,-.735,-.185]]; n=30; TUR=1.74
for i in range(1,n+1):
    ta=i/n*TUR; a=pi+.05-ta*2*pi; t_=.29+.53*i/n; rr=r0(t_); Rr=np.interp(ta,[0,.12,.25,.5,.8,1.0,1.12,1.22,1.34,1.46,1.6,1.74],[.27,.38,.43,.50,.60,.665,.63,.56,.56,.68,.84,.93]); yk_=np.interp(ta,[0,.92,1.02,1.12,1.22,1.32,1.42,1.54,2],[0,0,.10,.26,.335,.330,.20,0,0]); yk_=yk_; pts.append([Rr*sin(a),yer_+rr*.95+.010+yk_,Rr*cos(a)*.97])
P_=np.array(pts); P_[6:]=gaussian_filter1d(P_[6:],.8,axis=0,mode='nearest'); pts=P_.tolist()
e=np.array(pts[-1]); d=nrm(e-np.array(pts[-2])); yn=nrm(np.array([e[0],0,e[2]])); pts+=[(e+d*.16+yn*.05+[0,.07,0]).tolist(),(e+d*.25+yn*.10+[0,.24,0]).tolist(),(e+d*.22+yn*.10+[0,.42,0]).tolist(),(e+d*.13+yn*.02+[0,.55,0]).tolist(),(e+d*.10-yn*.10+[0,.575,.05]).tolist()]
RN,SG=140,22; Q,T,Ln=egri(pts,RN); TL=Ln[-1]; t=np.linspace(0,1,RN); r=r0(t); hv=np.array([[0,-1.,0,np.clip((x-.16)/.06,0,.5)*(x<.86)] for x in t]); g=tup(Q,r*np.interp(t,[0,.08,.16],[1.05,1.02,1.0]),SG,kapak=False,rb=r*np.interp(t,[0,.12,.2],[.96,.96,.94]),T=T,b0=(0,0,1),yer=hv); U=g[2].copy(); 
# v: doku yoğunluğu gövde kalınlığıyla orantılı kalsın
dv=np.r_[0,np.cumsum(np.diff(Ln)/(.62*np.maximum(.55,(r[:-1]+r[1:])/2/.18)))]; U[:,1]=np.repeat(dv,SG+1); gv=g[0]; alt_=gv[:,1]-yer_; gv[:,1]=np.where(alt_<.012,yer_+.012+np.minimum(0,(alt_-.012)*.15),gv[:,1])
K=13; kt=np.linspace(0,1,K+1); kp=np.stack([np.interp(kt,t,Q[:,j]) for j in range(3)],1); x=np.repeat(t,SG+1)*K-.5; i0=np.clip(np.floor(x).astype(int),0,K-1); i1=np.clip(i0+1,0,K-1); w=np.clip(x-np.floor(x),0,1); w[x<0]=0; w=w*w*(3-2*w); top=np.clip(1-np.repeat(t,SG+1)/.05,0,1); WW=np.zeros((len(gv),K)); WW[np.arange(len(gv)),i0]+=(1-w)*(1-top); WW[np.arange(len(gv)),i1]+=w*(1-top); pul(gv,g[1],U,[('Hips',top)]+[(f'Kuyruk{j+1}',WW[:,j]) for j in range(K)])
KB=[(f'Kuyruk{j+1}','Hips' if j==0 else f'Kuyruk{j}',kp[j],kp[j+1]) for j in range(K)]+KB
B,S_=cerceve(T,[0,0,1.],hv); z=nrm(T[-1]*.4+np.array([-.05,-.10,1.])); yilanbas(Q[-1]-z*.02,z,-B[-1] if B[-1][1]<0 else [0,1,0],2.3,acik=26,W=lambda n:[('Kuyruk13',np.ones(n))])
# kuyruk başının altın tacı: üç diken
xk=np.cross([0,1.,0],z); L=[tup([Q[-1]+z*.03+xk*s*.035+[0,.062-.01*abs(s),0],Q[-1]+z*.015+xk*s*.055+[0,.115-.02*abs(s),0],Q[-1]-z*.02+xk*s*.066+[0,.165-.03*abs(s),0]],[.012,.009,.001],6,n=5) for s in (-1,0,1)]; g=birlestir(L); parc['altin'].append((g,[('Kuyruk13',np.ones(len(g[0])))]))
for m,l in parc.items():
    for i,(g,w) in enumerate(l): ekle(f'{m}{i}',g,m,w,yog=.7 if m!='yilangoz' else 1.2,aci=70 if m!='altin' else 60)
pickle.dump(dict(PR=PR,PU=PU,KB=KB),open('p2.pkl','wb')); pickle.dump(dict(PR=[dict(ad=f'pul{i}',V=v,F=f,A=u,mat='pul',W=w,yog=1,aci=180) for i,(v,f,u,w) in enumerate(PU)]),open('p3.pkl','wb')); print('dövme',sum(len(p['F']) for p in PR),{p['ad']:len(p['F']) for p in PR if len(p['F'])>250},'pul',sum(len(f) for _,f,_,_ in PU),'kemik',len(KB),'uzunluk',round(TL,2),round(time.time()-t0,1))
