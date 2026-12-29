"""temel.py: temel (evrim öncesi) bineklerin ortak kiti. Çıktı üç ağ: Post (gövde, göz, kıl), Kosum (deri, altın, taş), Ortu (eyer örtüsü, uv).
Uzak görünüş için dizin sırası önemlidir: Post'ta önce gövde, sonra seyrek kıl; `uzak` payı glb'ye yazılır."""
from ortak import *
def tel(M_,p,d,L,g,kem,kvr,uc,dip,yan=0,n=8,mat=.80,kab=.35,isik=0):
    """yassı kıl tutamı: d yönünde çıkar, kvr yönünde (yer çekimi) kıvrılır"""
    p=np.array(p,float); d=np.array(d,float); d/=np.linalg.norm(d); kv=np.array(kvr,float); P=[p,p+d*L*.35+np.array([0,.04*L,0]),p+d*L*.68+np.array([yan*.3,0,0])+kv*.42*L,p+d*L+np.array([yan,0,0])+kv*L]
    c=bez(P,n+1); T=np.gradient(c,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9); yuk=np.array([.0,1,.2]); g1=np.cross(T,np.cross(yuk,T)); g1/=np.maximum(np.linalg.norm(g1,axis=1,keepdims=True),1e-6); nn=np.cross(T,g1); vv=[];no=[];cc=[];mm=[]
    for i in range(n+1):
        t=i/n; w=g*np.sin(np.pi*min(1,.16+t*.55))*(1-max(0,(t-.6)/.4)**1.6)+.0006; r=hexc(dip)*(1-t)**1.3+hexc(uc)*(1-(1-t)**1.3)
        for s_,h,q in ((-1,0,.70),(0,kab,1.05),(1,0,.82)): vv.append(c[i]+g1[i]*w*s_+nn[i]*w*h); a=nn[i]+g1[i]*s_*.8; no.append(a/np.linalg.norm(a)); cc.append(np.clip(r*q,0,1)); mm.append((mat,0,isik*max(0,t-.45),.85*t))
    f_=[]
    for i in range(n):
        for s_ in (0,1): o=i*3+s_; f_+=[[o,o+1,o+3],[o+1,o+4,o+3]]
    if callable(kem): ks=[kem(i/n) for i in range(n+1)]; ad=list(ks[0]); w=np.repeat(np.array([[k[a] for a in ad] for k in ks],F),3,0) # boyunca değişen kemik
    else: kd=kem if isinstance(kem,dict) else {kem:1.}; ad=list(kd); w=np.tile(np.array(list(kd.values()),F),(len(vv),1))
    M_.kat(np.array(vv,F),np.array(no,F),np.array(cc,F),np.array(mm,F),w,ad,np.array(f_,np.int32))
def zincir(L):
    """[(t, kemik)…] arasında yumuşak geçen ağırlık"""
    def k(t):
        o={b:0. for _,b in L}
        if t<=L[0][0]: o[L[0][1]]=1.; return o
        for (a,x),(b,y) in zip(L,L[1:]):
            if t<=b: u=float(ss(a,b,t)); o[x]+=1-u; o[y]+=u; return o
        o[L[-1][1]]=1.; return o
    return k
def sozgoz(G,c,r,iris,H='Head',yon=(1,.05,.35)):
    """canlı göz: koyu yuvar, içinde iris, üstte küçük ışık noktası (iki yan)"""
    d=np.array(yon,float); d/=np.linalg.norm(d); kure(G,c,r,'#0b0705',H,(.06,0,0,0),9,True); kure(G,np.array(c)+d*r*.42,r*.68,iris,H,(.06,0,.05,0),8,True); kure(G,np.array(c)+d*r*.80,r*.33,'#050304',H,(.05,0,0,0),6,True); kure(G,np.array(c)+d*r*.96+np.array([0,r*.38,r*.18]),r*.13,'#ffffff',H,(.1,0,.5,0),4,True)
def rozet(M,c,nrm,yuk,r,kemik,renk,altin,tas=None,isik=.4,n=16,ayna=True,kub=1.,oval=1.):
    """hafif dövme rozet: kalkık altın kenar, sırlı alan, sekiz ışınlı yıldız kabartı, ortada taş"""
    PR=((1.0,-.05,0),(1.0,.05,1),(.86,.085,1),(.80,.03,0),(.44,.055,0),(.38,.11,1),(0,.13,1))
    for sg in ((1,-1) if ayna else (1,)):
        q=np.array([sg,1,1.]); d=np.array(nrm,float)*q; d/=np.linalg.norm(d); b=np.array(yuk,float)*q; b-=d*(b@d); b/=np.linalg.norm(b); a=np.cross(b,d); C_=np.array(c,float)*q; vv=[];no=[];cc=[];mm=[]
        for j,(u,h,p) in enumerate(PR):
            u0,h0,_=PR[max(j-1,0)]; u1,h1,_=PR[min(j+1,len(PR)-1)]; tu,th=u1-u0,(h1-h0)*2; nn=np.array([-th,tu]); nn=-nn if nn[1]<0 else nn; nn=nn/max(np.hypot(*nn),1e-9)
            for i in range(n):
                t=i/n*2*np.pi; o=a*np.cos(t)*oval+b*np.sin(t); y=1 if j not in (3,4) else 1+.0*i; is_=j in (3,4) and i%2==0; vv.append(C_+o*u*r*y+d*(h+(.03 if is_ else 0))*r*2*kub); no.append(d*nn[1]+o*nn[0]); cc.append(hexc(altin if p or is_ else renk)*(1 if p else 1.)); mm.append((.26,1,0,0) if p or is_ else (.35,.3,0,0))
        f=[]
        for j in range(len(PR)-1):
            for i in range(n): p,q_=j*n+i,j*n+(i+1)%n; f+=[[p,q_,p+n]]+([[q_,q_+n,p+n]] if j<len(PR)-2 else [])
        f=np.array(f,np.int32); vv=np.array(vv,F); no=np.array(no,F); e=np.cross(vv[f[:,1]]-vv[f[:,0]],vv[f[:,2]]-vv[f[:,0]]); f=f[:,::-1] if (e*no[f[:,0]]).sum()<0 else f
        kd={kemik:1.} if isinstance(kemik,str) else {x.replace('*','L' if sg>0 else 'R'):w for x,w in kemik.items()}; M.kat(vv,no,np.array(cc,F),np.array(mm,F),np.tile(np.array(list(kd.values()),F),(len(vv),1)),list(kd),f)
        if tas: kure(M,C_+d*r*.26*kub,r*.30,tas,list(kd)[0],(.08,0,isik,0),7,False)
def halka(M,c,e1,e2,r,kal,renk,kemik,n=16,ayna=True,mat=(.28,1,0,0)):
    """ağızlık halkası: kapalı tüp"""
    e1,e2=np.array(e1,float),np.array(e2,float); e1/=np.linalg.norm(e1); e2/=np.linalg.norm(e2); c=np.array(c,float); a=np.linspace(0,2*np.pi,9)
    tupag(M,[c+r*(np.cos(t)*e1+np.sin(t)*e2) for t in a],lambda t:kal,renk,kemik,n,5,mat,ayna=ayna)
def kilrenk(v,C,uc,kok=.92):
    """kıl kökü gövdenin o noktadaki renginden başlar, ucu uc(p) rengine gider"""
    from scipy.spatial import cKDTree
    T=cKDTree(v); return lambda p,t: C[T.query(p)[1]]*kok*(1-t)+uc(p)*t
def ayak(K,R,x,y,z,r,deri,altin,n=14,en=.045):
    """bacak bileziği (iki yan)"""
    for s in (1,-1): K.kusak(R,(s*x,y,z),(1,0,0),(0,0,1),r,en,deri,ofs=.004,kal=.006,n=n,kenar=altin)
def buyukten(r,esik=.17):
    """üçgenleri parça boyuna göre dizer: önce kayış, eyer, büyük rozet; sonra püskül, taş, halka. Uzakta yalnız ilk bölüm çizilir"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    f=r['f']; n=len(r['v']); e=np.concatenate([f[:,:2],f[:,1:]]); k,et=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)
    lo=np.full((k,3),9.); hi=np.full((k,3),-9.); np.minimum.at(lo,et,r['v']); np.maximum.at(hi,et,r['v']); boy=np.linalg.norm(hi-lo,axis=1); sira=np.argsort(-boy,kind='stable'); yer=np.empty(k,int); yer[sira]=np.arange(k); fe=et[f[:,0]]; r['f']=f[np.argsort(yer[fe],kind='stable')]; return int((boy[fe]>=esik).sum())
def bitirt(ad,G,R,O,uzakPost,uzakKosum,**ek):
    g=G.topla(); r=R.topla(); uzakKosum=buyukten(r); print('post',len(g['f']),'koşum',len(r['f'])); yaz([('Post',g),('Kosum',r),('Ortu',O.topla())],'t_'+ad+'.glb',dict(ek,uzak=[int(uzakPost*3),int(uzakKosum*3)])); print(ad,round(time.time()-T0,1),'s')
