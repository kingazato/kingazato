"""Doku pişirme: her parçanın görünüşü yordamsal hesaplanır (renk, kabartma, pürüz, metal, ışıma). Çıktı: m3d/out/sahmeran/*"""
from ortak import *; from geo import *; import pickle, json, xatlas, cv2, sys, time
from scipy import ndimage as ndi; t0=time.time(); say=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
O='/tmp/claude-0/s/634226700639/scratchpad/m3d/out/sahmeran'; T=1024; SS=2 if '--hizli' not in sys.argv else 1; R_=T*SS
p1=pickle.load(open('p1.pkl','rb')); p2=pickle.load(open('p2.pkl','rb')); UP=p1['UP']; EK={k:np.array(v) for k,v in p1['eklem'].items()}; PR=p1['PR']+p2['PR']; PU=p2['PU']; KB=p2['KB']; sin,cos,pi=np.sin,np.cos,np.pi
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# baş biraz büyütülür (telefonda yüz okunur)
BK=1.14; BM=np.array([0,.548,.018]); BAS=('yuz','goz','kirpik','sac','orgu','tac','kobra','sarkit')
def buyut(P): k=sm(P[:,1],.50,.60)[:,None]; return P+(P-BM)*(BK-1)*k
for p in PR: p['P0']=p['V'].copy()
for p in PR:
    if p['ad'].startswith(BAS): p['V']=buyut(p['V'])
# görünmeyen yüzler: bütün parçaların ağacı
AV=np.concatenate([p['V'] for p in PR]+[v for v,_,_,_ in PU]); of=np.cumsum([0]+[len(p['V']) for p in PR]+[len(q[0]) for q in PU]); AF=np.concatenate([p['F']+of[i] for i,p in enumerate(PR)]+[f+of[len(PR)+i] for i,(_,f,_,_) in enumerate(PU)]); HT=agac(AV,AF); D=yonler(56); top=0
KES=('yuz','kol','el','zirh','sac','yaka','yaprak','omuz','bilek','kemer','boyunluk','orgu','tackubbe','tacbant')
for p in PR:
    n0=len(p['F'])
    if p['ad'].startswith(KES):
        c=p['V'][p['F']].mean(1); fn=nrm(np.cross(p['V'][p['F'][:,1]]-p['V'][p['F'][:,0]],p['V'][p['F'][:,2]]-p['V'][p['F'][:,0]])); g=np.zeros(len(c),bool)
        for i in range(len(c)):
            for sg in (1,-1):
                o=Vector(c[i]+fn[i]*sg*.003)
                for d in D:
                    if d@fn[i]*sg>.08 and HT.ray_cast(o,Vector(d),4.)[0] is None: g[i]=1; break
                if g[i]: break
        # iki halka pay: hareket edince kenar açılmasın
        k=np.round(p['V']/1e-5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.ravel()
        for _ in range(2): vm=np.zeros(w.max()+1,bool); vm[w[p['F'][g]].ravel()]=1; g=vm[w[p['F']]].any(1)
        p['F']=p['F'][g]
    top+=n0-len(p['F'])
say('atılan görünmez üçgen',top)
# normaller ve ağırlıklar
SR=['Hips','Chest','Head','UpperArm.L','Forearm.L','Hand.L','UpperArm.R','Forearm.R','Hand.R']+[k[0] for k in KB]
def agr(W,vi=None):
    n=len(W[0][1]); M=np.zeros((n,len(SR)),'f4')
    for k,w in W: M[:,SR.index(k)]+=w
    j=np.argsort(-M,axis=1)[:,:4]; w=np.take_along_axis(M,j,1); w[w<.01]=0; w/=np.maximum(w.sum(1,keepdims=True),1e-9); return j.astype('u1'),w
at=xatlas.Atlas(); 
for i,p in enumerate(PR):
    v,f,a,n,vi=normalle(p['V'],p['F'],p['A'],p['aci']); p.update(v=v,f=f,a=a,n=n,p0=p['P0'][vi]); p['j'],p['w']=agr([(k,np.asarray(w)[vi]) for k,w in p['W']]); at.add_mesh(((v+[i*3,0,0])*p['yog']).astype('f4'),f.astype('u4'),n.astype('f4'))
co=xatlas.ChartOptions(); co.max_iterations=3; co.max_cost=3.0; po=xatlas.PackOptions(); po.resolution=T; po.padding=3; po.bilinear=True; at.generate(co,po); say('uv',at.width,at.height,'doluluk',round(float(at.utilization if np.isscalar(at.utilization) else at.utilization[0]),2),'sayfa',at.atlas_count)
Vv=[];Ff=[];Uu=[];Nn=[];Aa=[];P0=[];Jj=[];Ww=[];PI=[];n=0
for i,p in enumerate(PR):
    vm,f,uv=at[i]; Vv.append(p['v'][vm]);Nn.append(p['n'][vm]);Aa.append(p['a'][vm]);P0.append(p['p0'][vm]);Jj.append(p['j'][vm]);Ww.append(p['w'][vm]);Uu.append(uv);Ff.append(f+n);PI.append(np.full(len(f),i));n+=len(vm)
V,F,U,N,A,P0,J,W,PI=[np.concatenate(x) for x in (Vv,Ff,Uu,Nn,Aa,P0,Jj,Ww,PI)]; say('köşe',len(V),'üçgen',len(F))
# AO: köşe başına ışın (yumuşak uzaklık sönümü)
DA=yonler(72)
def ao(P,Nr,uz=.42):
    out=np.zeros(len(P)); key=np.round(np.c_[P,Nr*.02]/.002).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); r=np.zeros(len(ix))
    for q,i in enumerate(ix):
        nd=DA@Nr[i]; o=Vector(P[i]+Nr[i]*.004); s=w=0.
        for d,k in zip(DA,nd):
            if k<=.05: continue
            h=HT.ray_cast(o,Vector(d),uz); w+=k; s+=k*(1. if h[0] is None else (h[3]/uz)**.8*.9)
        r[q]=s/max(w,1e-6)
    return r[inv.ravel()]
AO=ao(V,N); say('ao')
# rasterleştirme
def raster(uv,F,T):
    tri=np.full((T,T),-1,np.int32); bc=np.zeros((T,T,3),np.float32); Q=uv[F]*T
    for k,(a,b,c) in enumerate(Q):
        x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-.5).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+.5).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,T),min(y1,T); d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if x1<=x0 or y1<=y0 or abs(d)<1e-9: continue
        yy,xx=np.mgrid[y0:y1,x0:x1]+.5; l0=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/d; l1=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/d; l2=1-l0-l1; m=(l0>-.03)&(l1>-.03)&(l2>-.03); s=tri[y0:y1,x0:x1]; m&=(s<0)|((l0>0)&(l1>0)&(l2>0)); s[m]=k; bc[y0:y1,x0:x1][m]=np.stack([l0,l1,l2],-1)[m]
    return tri,bc
tri,bc=raster(U,F,R_); mk=tri>=0; ti=tri[mk]; fb=F[ti]; b=bc[mk][...,None]; lerp=lambda X:(X[fb]*(b if X.ndim>1 else b[...,0])).sum(1); Pw=lerp(V); Px=lerp(P0); Ax=lerp(A); Nx=nrm(lerp(N)); Ao=np.clip(np.nan_to_num(lerp(AO),nan=1.),0,1); pi_=PI[ti]; say('raster',mk.mean().round(2))
# gürültü
rs=np.random.RandomState(7); GR=rs.rand(64,64,64).astype('f4')
def gur(P,o): return ndi.map_coordinates(GR,(np.asarray(P)*o).T%64,order=1,mode='grid-wrap')
def fbm(P,o,k=3): return sum(gur(np.asarray(P)+i*3.1,o*2.03**i)*.5**i for i in range(k))/sum(.5**i for i in range(k))
def pulla(x,y,boy=1.55):
    """üst üste binen pullar. x,y pul biriminde; uç +y yönünde. h: 0..1 yükseklik, e: kenara yakınlık 0..1, r: pul rastgelesi, s: pul boyunca konum"""
    n=len(x); h=np.zeros(n); e=np.zeros(n); rr=np.zeros(n); S_=np.zeros(n); bos=np.ones(n,bool); gol=np.zeros(n)
    for dr in (-1,0):
        r=np.floor(y)+dr; of_=np.mod(r,2)*.5; c=np.floor(x-of_+.5)+of_; dx=x-c; s=(y-r)/boy; w=.60*np.sqrt(np.clip(1-np.clip((s-.30)/.70,0,1)**2.2,0,1)); d=w-np.abs(dx); ic=bos&(d>0)&(s<=1); u=np.clip(np.abs(dx)/np.maximum(w,.05),0,1); hh=(.28+.72*s)*(1-.42*u**2.2)+.10*np.exp(-(dx/.07)**2)*np.clip(1.2-s,0,1); h[ic]=hh[ic]; e[ic]=np.clip(1-d[ic]/.13,0,1); rr[ic]=np.mod(np.sin(c[ic]*12.99+r[ic]*78.23)*43758.5,1); S_[ic]=s[ic]
        if dr==-1: gol=np.where(ic,0,np.clip(1-(np.maximum(-d,0)+np.maximum(s-1,0)*.8)/.22,0,1))
        bos&=~ic
    h=h-gol*.10; return h,e,rr,S_,gol
hexr=lambda *c:np.array(c,float)/255
C=np.zeros((len(ti),3)); H=np.zeros(len(ti)); RO=np.full(len(ti),.5); ME=np.zeros(len(ti)); EM=np.zeros((len(ti),3)); NH=Nx.copy()
mix=lambda a,b,k:a+(np.asarray(b)-a)*np.asarray(k)[...,None]
ALT=hexr(236,182,88); ALTK=hexr(142,92,36); ALTA=hexr(255,226,150); TEAL=hexr(14,92,84); TEALK=hexr(6,38,42); TEALA=hexr(52,178,150)
def altin(P,cav=0.,on=1.): f=fbm(P,160); g=fbm(P,34); c=mix(np.tile(ALT,(len(P),1)),ALTK,np.clip(.42*(1-g)+cav,0,1)*.70); c=mix(c,ALTA,np.clip((g-.55)*1.6,0,1)*.5); return c,(f-.5)*.0003,.27+.22*(1-g)+.18*cav
def isle(i,P,A,Nr,Ao_,ad,mat):
    n=len(P); em=np.zeros((n,3)); me=np.zeros(n); a,bb=A[:,0],A[:,1]
    if mat=='ten': return ten(P,Nr,Ao_,ad)
    if mat=='altin': c,h,r=altin(P); return c,h,r,np.ones(n)*.90,em
    if mat=='altinpul': h,e,rr,s,g=pulla(a*(8 if 'kobra' not in ad else 11),bb/(.0062 if 'kobra' not in ad else .0050)); c,h2,r=altin(P,.5*g+.25*e); return c*(.55+.55*h[:,None]),h*.0011+h2,r,np.ones(n)*.90,em
    if mat=='siyah': return np.tile(hexr(12,9,12),(n,1)),np.zeros(n),np.full(n,.5),me,em
    if mat=='kirmizi': f=fbm(P,90); return mix(np.tile(hexr(120,16,30),(n,1)),hexr(190,60,66),f),(f-.5)*.0012,np.full(n,.28),me,em
    if mat=='kemik': f=fbm(P,120); return mix(np.tile(hexr(232,214,176),(n,1)),hexr(150,112,70),f*.6),(f-.5)*.0002,np.full(n,.35),me,em
    if mat in('zumrut','yakut'):
        k=hexr(10,150,90) if mat=='zumrut' else hexr(176,14,34); a2=hexr(120,255,190) if mat=='zumrut' else hexr(255,110,110); f=np.abs(np.sin(a*2*pi*4))*np.abs(np.sin(bb*pi*3)); c=mix(np.tile(k*.55,(n,1)),k*1.15,f); c=mix(c,a2,np.clip(f-.72,0,1)*1.6); return c,f*.0004,np.full(n,.12),me+.1,c*.42
    if mat in('goz','yilangoz'):
        t=bb; x,y=t*cos(a*2*pi),t*sin(a*2*pi); y=y; ir=.170 if mat=='goz' else .36; q=t/ir; fi=fbm(np.c_[cos(a*2*pi)*3,sin(a*2*pi)*3,q*.6],1.7,3); irs=mix(np.tile(hexr(255,196,40),(n,1)),hexr(220,70,8),np.clip(q*1.05-.18+(fi-.5)*.9,0,1)); irs=mix(irs,hexr(255,240,150),np.clip(.5-np.abs(q-.45)*2.6,0,1)); sl=np.abs(x)/ir<.15*np.sqrt(np.clip(1-(y/(ir*.86))**2,0,1))+.0; k=sm(q,1.02,.94); sc=mix(np.tile(hexr(226,216,186),(n,1)),hexr(120,70,46),sm(t,.20,.36)) if mat=='goz' else np.tile(hexr(26,20,10),(n,1)); c=mix(sc,irs*(1-.75*sm(q,.80,1.0))[:,None],k); c=np.where(sl[:,None],hexr(8,5,4),c); e=np.where((q<.97)&~sl,1.,0.)[:,None]*irs*(.85 if mat=='goz' else .7); return c,np.zeros(n),np.full(n,.10),me,e
    if mat in('sac','orgu'):
        ren=mix(np.tile(hexr(15,13,18),(n,1)),hexr(44,40,54),0)
        if mat=='sac': q=np.c_[a*40,bb*1.2,a*0+1]; f=fbm(q,2.6,3); q2=np.c_[a*160,bb*2.2,a*0+5]; f2=gur(q2,2.0); t=.55*f+.45*f2; ay=np.exp(-(np.minimum(a,1-a)/.004)**2); c=mix(ren,hexr(66,60,82),np.clip((t-.42)*1.7,0,1)); return c*(1-.6*ay[:,None]),t*.0022,np.full(n,.55),me,em
        x=sin(a*2*pi); yo=np.sign(x); s=np.mod(bb+(yo>0)*.5+.42*np.abs(x)**.9,1); lob=np.sin(pi*s)**.6; tel=gur(np.c_[(s*7+bb*0),np.abs(x)*1.4+np.floor(bb)*.37,yo],4.); c=mix(ren,hexr(74,66,90),np.clip(lob*(tel-.25)*1.1,0,1)); c*=(.35+.65*lob)[:,None]; return c,lob*.0030+tel*.0008,np.full(n,.58),me,em
    if mat=='kemer':
        ng={'tacbant':18,'boyunluk':14,'kemer':22}.get(ad,10); u=a*ng+(0 if ad!='tacbant' else .5); du=(np.mod(u+.5,1)-.5); dv=bb-.5; oran={'tacbant':1.15,'boyunluk':1.0,'kemer':.72}.get(ad,1.); d=np.hypot(du*2.0,dv*2.0/oran); tas=sm(d,.50,.44); hal=np.exp(-((d-.60)/.075)**2); k=np.mod(np.floor(u+.5),3); bon=np.abs(np.sin(u*pi*5))*np.exp(-((np.abs(dv)-.34)/.045)**2); c,h,r=altin(P,.45*np.exp(-((d-.76)/.08)**2)+.35*np.exp(-((np.abs(dv)-.27)/.03)**2)); rn=np.where((k==0)[:,None],hexr(196,18,40),np.where((k==1)[:,None],hexr(14,150,104),hexr(30,140,176))); par=np.exp(-((du*2-.12)**2+(dv*2-.16)**2)/.02); c=mix(c,rn*(.45+.75*np.clip(1-d*1.4,0,1))[:,None],tas); c=mix(c,hexr(255,240,220),par*.7*tas); return c,h+tas*np.sqrt(np.clip(1-(d/.52)**2,0,1))*.0032+hal*.0022+bon*.0018,r*(1-tas)+.12*tas,.95*(1-tas),(rn*tas[:,None])*.28
    if mat=='yaka':
        q=int(ad[-1]); u=np.mod(a,1)-.5; w=np.abs(u)*2; v=bb; pet=sm(np.hypot(w/.62,(v-.58)/.34),1.05,.93); ek=np.exp(-((np.hypot(w/.62,(v-.58)/.34)-1.14)/.09)**2); dam=sm(np.hypot(w/.22,(v-.66)/.13),1.05,.90); rn=[hexr(12,118,122),hexr(150,16,34),hexr(16,120,82)][q]; ye=fbm(np.c_[u*4,v*5,np.floor(a)],3.); c,h,r=altin(P,.25*np.exp(-((v-.06)/.05)**2)+.25*np.exp(-((w-.97)/.04)**2)); mine=mix(np.tile(rn*.7,(len(P),1)),rn*1.5,np.clip(v*1.2-.2+(ye-.5)*.5,0,1)); c=mix(c,mine,pet*(1-dam)); dl=hexr(255,214,110); c=mix(c,dl,dam*.8); cz=np.exp(-((w-.30-.2*np.sin(v*9))/.05)**2)*pet*(1-dam); c=mix(c,ALTA,cz*.7); return c,h+ek*.0020+dam*.0026-pet*.0006+cz*.0006,r*(1-pet)+.24*pet,.95-.6*pet*(1-dam),em+rn*(pet*(1-dam))[:,None]*.05
    if mat in('zirh','omuz','bilek','yaprak','kubbe','tacyaprak'):
        if mat=='tacyaprak':
            u=np.mod(a,1)-.5 if False else a-np.floor(a+1e-6)-.5; w=np.abs(u)*2; g_=np.hypot(w/.30,(bb-.34)/.15); tas=sm(g_,1.0,.88); hal=np.exp(-((g_-1.25)/.13)**2); ken=sm(w,.70,.92); dam=np.exp(-(w/.07)**2)*sm(bb,.52,.62); c,h,r=altin(P,.30*np.exp(-((w-.66)/.05)**2)+.25*np.exp(-((g_-1.55)/.1)**2)); rn=np.where((np.mod(np.floor(a+1e-6),2)==0)[:,None],hexr(196,18,40),hexr(14,156,108)); c=mix(c,rn*(.5+.7*np.clip(1-g_,0,1))[:,None],tas); return c,h+tas*.0028+hal*.0018+ken*.0014+dam*.0012,r*(1-tas)+.12*tas,.95*(1-tas),rn*tas[:,None]*.25
        if mat=='kubbe': h,e,rr,s,g=pulla(a*30,(1-bb)*11); c=mix(np.tile(hexr(74,8,22),(n,1)),hexr(168,28,44),h*(.6+.5*rr)); kab=np.exp(-((np.mod(a*6+.5,1)-.5)/.05)**2); ca,ha,ra=altin(P); c=mix(c,ca,np.clip(kab+e*.35,0,1)); return c,h*.0010+kab*.002,.62-.10*h-.25*kab,.08+.8*kab,em
        if mat=='zirh':
            y=bb; ust=y>.225; h,e,rr,s,g=pulla(a*46,(.42-y)/.0135); lam=np.mod((y-.215)/.05,1); kk=np.minimum(a,1-a); on=np.exp(-(kk/.0065)**2)*sm(y,.20,.24); b1=np.exp(-((np.abs(kk-.045)-.0)/.004)**2)*sm(y,.19,.22); kv=np.exp(-((kk-.10-.05*np.sin((y-.2)*22))/.0045)**2)*sm(y,.22,.25)*sm(y,.41,.38); bk=np.exp(-((y-.222)/.0035)**2)
            c=mix(np.tile(TEALK,(n,1)),TEAL*1.15,np.clip(h*(.55+.6*rr),0,1)); c=mix(c,TEALA,np.clip(h-.72,0,1)*1.5); ca,ha,ra=altin(P); c=mix(c,ca,np.clip(e*.62,0,1)); hh=h*.0021; r=.40-.14*h; m=np.full(n,.72)
            ll=~ust; le=np.exp(-((lam-.07)/.05)**2); mot=np.exp(-(np.abs(np.mod(a*24,1)-.5)*2+np.abs(lam-.55)*3.4-.55)**2/.012); cl=mix(np.tile(TEAL*.75,(n,1)),TEAL*1.25,fbm(P,40)); cl=mix(cl,ca,np.clip(le*1.2+mot*.9,0,1)); c=np.where(ll[:,None],cl,c); hh=np.where(ll,le*.0016+mot*.0010,hh); al=np.clip(on+b1+kv+bk,0,1); c=mix(c,ca,al); hh=hh+al*.0022; m=np.where(ll,.75,m); return c,hh+ha*al,r*(1-al)+ra*al,np.clip(m+al,0,.95),em
        if mat in('omuz','bilek'):
            if mat=='omuz': x,y=a*17,(1-(1-bb))*4.2; ke=sm(bb,.80,.86); u=a; per=9
            else: x,y=a*18,bb*13; ke=np.clip(sm(bb,.90,.93)+sm(bb,.10,.07)+np.exp(-((bb-.5)/.018)**2),0,1); per=8
            h,e,rr,s,g=pulla(x,y); c=mix(np.tile(TEALK,(n,1)),TEAL*1.2,np.clip(h*(.55+.6*rr),0,1)); c=mix(c,TEALA,np.clip(h-.70,0,1)*1.6); ca,ha,ra=altin(P); per_=np.exp(-((np.mod(a*per,1)-.5)/.13)**2)*np.exp(-((bb-(.92 if mat=='omuz' else .955))/.022)**2); c=mix(c,ca,np.clip(e*.6*(1-ke)+ke,0,1)); return c*(1-.25*per_[:,None]),h*.0021*(1-ke)+ke*.0026+per_*.0022+ha,(.40-.14*h)*(1-ke)+ra*ke,.72+.23*ke,em
        # yaprak plakalar
        q=int(ad[-1]); u=a-np.floor(a+1e-6)-.5; w=np.abs(u)*2; ken=np.clip(sm(w,.74,.86)+sm(bb,.93,.965),0,1); dam=np.exp(-(w/.05)**2); h,e,rr,s,g=pulla(u*4.2,bb*6.5); c=mix(np.tile(TEALK,(n,1)),TEAL*1.25,np.clip(h*(.6+.5*rr),0,1)); c=mix(c,hexr(158,28,34)*np.clip(.4+h,0,1.1)[:,None],sm(bb,.60,.92)*.85); ca,ha,ra=altin(P); al=np.clip(ken+dam*.9,0,1); c=mix(c,ca,np.clip(e*.5*(1-al)+al,0,1)); return c,h*.0017*(1-al)+al*.0024+ha,(.40-.12*h)*(1-al)+ra*al,.70+.25*al,em
    raise Exception(mat)
# --- ten ve yüz ---
g0=np.load('govde.npz'); GV=g0['V']; GF=g0['F'][g0['govde']]; nb=int(GF.max())+1; gkd=cKDTree(GV[:nb]); GN=normaller(GV[:nb],GF); E=np.array([.0283,.6642,.1109]); lipU=bolge(len(GV),'mouth/mouth-upperlip-volume-incr')[:nb]; lipL=bolge(len(GV),'mouth/mouth-lowerlip-volume-incr')[:nb]
KP=np.concatenate([p['P0'] for p in PR if p['ad'].startswith('kirpik')]); kkd=cKDTree(KP)
def seg(P,Q): # nokta -> çoklu çizgi uzaklığı ve konumu
    best=np.full(len(P),9.); tt=np.zeros(len(P)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
    for i in range(len(Q)-1): d=Q[i+1]-Q[i]; t=np.clip(((P-Q[i])@d)/(d@d),0,1); q=np.linalg.norm(P-Q[i]-t[:,None]*d,axis=1); m=q<best; best[m]=q[m]; tt[m]=((L[i]+t*np.linalg.norm(d))/L[-1])[m]
    return best,tt
def ten(P,Nr,Ao_,ad):
    n=len(P); d,i=gkd.query(P,k=6,workers=4); w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); Nh=nrm((GN[i]*w[...,None]).sum(1)); f1,f2,f3=fbm(P,60),fbm(P,260),fbm(P,900,2); x,y,z=P.T; ax=np.abs(x)
    c=mix(np.tile(hexr(214,166,134),(n,1)),hexr(196,142,112),f1); c=mix(c,hexr(168,176,140),np.clip((f2-.45)*1.2,0,1)*.16); h=(f3-.5)*.00016+(f2-.5)*.0001; r=.50+.10*(f2-.5); m=np.zeros(n); em=np.zeros((n,3))
    if ad=='yuz':
        # allık, burun ucu, göz çukuru, çene altı gölgesi
        al=np.exp(-(((ax-.046)/.017)**2+((y-.632)/.013)**2+((z-.09)/.05)**2)); c=mix(c,hexr(206,108,92),al*.42); c=mix(c,hexr(158,104,84),np.exp(-(((ax-.052)/.012)**2+((y-.606)/.020)**2))*.40)
        c=mix(c,hexr(232,196,164),np.exp(-((x/.0045)**2+((y-.640)/.022)**2))*(z>.115)*.35)
        eo=np.hypot((ax-E[0])/1.0,(y-E[1])); fa=sm(eo,.030,.012)*(y>E[1]-.004)*sm(y,.6875,.680)*(z>.085); st=np.clip((y-E[1]-.006)/.012,0,1); far=mix(np.tile(hexr(18,96,88),(n,1)),hexr(226,170,72),st); c=mix(c,far,fa*.72); r=r-fa*.16; m=m+fa*.35*st
        dk,_=kkd.query(P,workers=4); kh=sm(dk,.0046,.0014)*(z>.085); wing,wt=seg(np.c_[ax,y,z*0],np.array([[.0440,.6655,0],[.0500,.6695,0],[.0565,.6755,0]])); kw=1-sm(wing,.0007*(1.1-wt),.0019*(1.15-wt)+.0002); wing2,wt2=seg(np.c_[ax,y,z*0],np.array([[.0158,.6595,0],[.0130,.6560,0],[.0120,.6515,0]])); kw2=1-sm(wing2,.0004*(1.1-wt2),.0011*(1.15-wt2)+.0002); c=mix(c,hexr(10,8,10),np.clip(kh*.96+(kw+kw2)*.95*(z>.07),0,1)); r=r-.1*kh
        # kaşlar: kıl kıl
        kq=np.array([[.0125,.6805,0],[.0230,.6858,0],[.0350,.6895,0],[.0450,.6885,0],[.0545,.6835,0]]); db,tb=seg(np.c_[ax,y,z*0],kq); kal=np.interp(tb,[0,.15,.6,1],[.0024,.0031,.0024,.0007]); kil=gur(np.c_[ax*520+(y-.68)*330*np.sign(1),y*170,ax*0],1.); kb=sm(db,kal*1.35,kal*.55)*np.clip(.62+.75*kil,0,1); c=mix(c,hexr(24,16,16),np.clip(kb*(z>.07),0,1)*.93); h=h+kb*.0003
        # dudak
        lu,ll=(lipU[i]*w).sum(1),(lipL[i]*w).sum(1); ag=(ax<.030)&(np.abs(y-.592)<.024)&(z>.10); L_=np.clip(sm(np.maximum(lu,ll),LE[0],LE[1]),0,1)*ag; cr=.5+.5*np.sin(x*2600+np.sin(y*900)); c=mix(c,mix(np.tile(hexr(112,22,34),(n,1)),hexr(158,48,56),np.clip(.35+.5*cr*.6+np.clip((y-.585)*20,-.3,.3),0,1)),L_*.86); r=r-L_*.24; h=h+L_*cr*.00012
        ce=np.exp(-((x/.0012)**2))*sm(y,.584,.580)*sm(y,.556,.562)*(z>.09); nok=sum(np.exp(-((x**2+(y-q)**2)/(s*s))) for q,s in ((.5745,.0013),(.5690,.0011),(.5640,.0009))); c=mix(c,hexr(10,74,72),np.clip(nok*1.4*(z>.09),0,1)*.95) # çenede geleneksel dövme noktaları
        kas=np.exp(-((x**2+(y-.6885)**2)/(.0014**2)))+np.exp(-((x**2+(y-.6840)**2)/(.0010**2))); c=mix(c,hexr(226,170,72),np.clip(kas*1.3*(z>.09),0,1)*.9)
        u,v=np.arctan2(x,z-.01)*.075/.0050,(.80-y)/.0046; am=sm(ax,.056,.070)*sm(y,.60,.62)*1.0+sm(ax,.040,.060)*sm(y,.692,.702)+sm(y,.565,.535)*sm(np.abs(np.arctan2(x,z-.01)),.55,1.1)+sm(y,.520,.500)*.8+np.exp(-(((ax-.058)/.010)**2+((y-.645)/.012)**2))*.9; am=np.clip(am,0,1)
    else:
        s=1 if ad.endswith('L') else -1; sh,el,ha=[EK[k+('L' if s>0 else 'R')] for k in ('sh','el','ha')]; u=None
        if ad.startswith('kol'): ax_=nrm(el-sh); q=P-sh; l=q@ax_; rad=q-l[:,None]*ax_; e1=nrm(np.cross(ax_,[0,0,1.])); e2=np.cross(ax_,e1); an=np.arctan2(rad@e1,rad@e2); u,v=an*.042/.0062,l/.0056; dis=nrm(np.array([s*.8,.7,-.3])); k_=Nh@dis; am=np.clip(sm(k_,.15,.75)+.25*(f1-.5),0,1)*sm(y,.47,.44)
        else: ax_=nrm(EK['fi'+('L' if s>0 else 'R')]-ha); q=P-ha; l=q@ax_; yn=nrm(np.cross(ax_,[0,0,1.])); u,v=(q@nrm(np.cross(ax_,nrm(np.array([s*.9,.45,-.1])))))/.0048,l/.0044; k_=Nh@nrm(np.array([s*.9,.45,-.1])); am=np.clip(sm(k_,.05,.60)+.2*(f1-.5),0,1); uc=sm(l,.085,.150); c=mix(c,hexr(30,70,60),uc*.55)
    ph,pe,pr,ps,pg=pulla(u,v); am=np.clip(am*1.35-(1-fbm(P,42))*.75*(am<.98),0,1); am=sm(am,.15,.62); pc=mix(np.tile(hexr(18,96,80),(n,1)),hexr(80,196,150),np.clip(ph*(.4+.8*pr),0,1)); pc=mix(pc,hexr(232,184,88),(pr>.78)*.65*ph); pc=pc*(1-.55*np.clip(pe*.6+pg,0,1))[:,None]; c=mix(c,pc,am*.93); h=h+am*ph*.0011; r=r-am*.14*ph; m=m+am*.22
    return c,h,r,m,em,Nh
LE=(.30,.44)
for i,p in enumerate(PR):
    m=pi_==i
    if not m.any(): continue
    q=isle(i,Px[m],Ax[m],Nx[m],Ao[m],p['ad'],p['mat']); C[m],H[m],RO[m],ME[m],EM[m]=q[:5]
    if len(q)>5: NH[m]=q[5]
say('görünüş')
# kabartma -> normal: komşu piksel farkı yalnız aynı UV adasında
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
g=coo_matrix((np.ones(len(F)*3),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,0]])),shape=(len(V),len(V))); _,ada=connected_components(g,False); IA=np.full((R_,R_),-1); IA[mk]=ada[F[ti][:,0]]; HI=np.zeros((R_,R_)); HI[mk]=H; HI=np.where(mk,HI,0)
def fark(ax):
    f=np.roll(HI,-1,ax)-HI; fo=(np.roll(IA,-1,ax)==IA)&mk; g_=HI-np.roll(HI,1,ax); go=(np.roll(IA,1,ax)==IA)&mk; return (f*fo+g_*go)/np.maximum(fo.astype(int)+go,1)
e1,e2=V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]; u1,u2=U[F[:,1]]-U[F[:,0]],U[F[:,2]]-U[F[:,0]]; q=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1]; r=1/np.where(abs(q)<1e-12,1e-12,q); Tg=(e1*u2[:,1:]-e2*u1[:,1:])*r[:,None]; Bt=(e2*u1[:,:1]-e1*u2[:,:1])*r[:,None]; lt,lb=np.linalg.norm(Tg,axis=1),np.linalg.norm(Bt,axis=1)
gx=fark(1)[mk]*R_/np.maximum(lt[ti],.05); gy=fark(0)[mk]*R_/np.maximum(lb[ti],.05); GU=float(1.25); lim=lambda g:np.tanh(g*GU/1.6)*1.6
Tx=Tg[ti]; By=-Bt[ti]; Tx=nrm(Tx-Nx*(Tx*Nx).sum(1,keepdims=True)); By=nrm(By-Nx*(By*Nx).sum(1,keepdims=True)); nt=np.stack([(NH*Tx).sum(1)-lim(gx),(NH*By).sum(1)+lim(gy),np.maximum(.2,(NH*Nx).sum(1))],1); nt=nrm(nt)
# ortam gölgesi renge de az işlenir
ck=np.where(ME>.6,.62+.38*Ao**.8,.42+.58*Ao**.8); C=np.clip(C*ck[:,None],0,1); kovuk=Ao
def kucult(v): # maskeli alan ortalaması + taşırma
    v=v if v.ndim>1 else v[:,None]; I=np.zeros((R_,R_,v.shape[1]),'f4'); I[mk]=v; M=mk.astype('f4')
    if SS>1: I=I.reshape(T,SS,T,SS,-1).sum((1,3)); M=M.reshape(T,SS,T,SS).sum((1,3))
    ok=M>0; I[ok]/=M[ok][:,None]; j=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); return I[j[0],j[1]]
yaz=lambda k,a:cv2.imwrite(f'{O}/{k}.png',(np.clip(a,0,1)*255+.5).astype('u1')[...,::-1])
yaz('color',kucult(C)); n_=kucult(nt); n_/=np.linalg.norm(n_,axis=-1,keepdims=True); yaz('normal',n_*.5+.5); yaz('orm',kucult(np.stack([.35+.65*Ao,RO,ME],1))); yaz('emit',kucult(EM)); say('dokular')
# pullu ağ
v2=[];f2=[];u2=[];n2=[];j2=[];w2=[];n=0
for v,f,u,w in PU: a_,b_,c_,d_,vi=normalle(v,f,u,180); v2.append(a_);f2.append(b_+n);u2.append(c_);n2.append(d_);j,wt=agr([(k,np.asarray(x)[vi]) for k,x in w]);j2.append(j);w2.append(wt);n+=len(a_)
v2,f2,u2,n2,j2,w2=[np.concatenate(x) for x in (v2,f2,u2,n2,j2,w2)]; a2=ao(v2,n2,.5); a2=np.where(v2[:,1]<-UP+.10,a2*np.clip(.55+(v2[:,1]+UP)*4.5,.55,1),a2); c2=np.clip(.30+.70*a2**.85,0,1); c2=np.where(c2<=.04045,c2/12.92,((c2+.055)/1.055)**2.4); say('pullu ağ',len(v2),len(f2))
up=np.array([0,UP,0]); 
for k,ar,ty in (('v',V+up,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',F,'u4'),('j',J,'u1'),('w',W,'f4'),('v2',v2+up,'f4'),('n2',n2,'f4'),('uv2',u2,'f4'),('i2',f2,'u4'),('j2',j2,'u1'),('w2',w2,'f4'),('c2',np.repeat((c2*255+.5).astype('u1')[:,None],4,1)*np.array([1,1,1,0],'u1')+np.array([0,0,0,255],'u1'),'u1')): np.asarray(ar).astype(ty).tofile(f'{O}/{k}.bin')
bh=buyut(np.array([EK['head2'],[0,.565,.014]])); bn=[('Hips',-1,[0,.045,.0],[0,.215,.004]),('Chest',0,[0,.215,.004],[0,.50,.0]),('Head',1,[0,.548,.010],bh[0])]
for s in 'LR': i=len(bn); bn+=[('UpperArm.'+s,1,EK['sh'+s],EK['el'+s]),('Forearm.'+s,i,EK['el'+s],EK['ha'+s]),('Hand.'+s,i+1,EK['ha'+s],EK['fi'+s])]
ad=[b_[0] for b_ in bn]
for k,ust,h0,h1 in KB: bn.append((k,ad.index(ust),h0,h1)); ad.append(k)
assert ad==SR; json.dump({'tex':T,'bones':[{'name':k,'parent':p,'head':(np.asarray(h)+up).tolist(),'tail':(np.asarray(t)+up).tolist()} for k,p,h,t in bn]},open(O+'/pack.json','w')); say('bitti kemik',len(bn))
