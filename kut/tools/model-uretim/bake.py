"""bake.py <ad>: hi.ply + görünüş görselleri -> sade ağ + 1024 doku (renk, normal, ORM, ışıma). Hepsi numpy; ücretli araç yok.
y yukarı, +z ön. Çıktı: out/<ad>/low.npz, *.png"""
import sys, json, os, time, numpy as np, trimesh, cv2, fast_simplification, xatlas
from scipy.spatial import cKDTree; from scipy import ndimage as ndi
AX={'front':(np.array([1,0,0]),np.array([0,0,1])),'back':(np.array([-1,0,0]),np.array([0,0,-1])),'left':(np.array([0,0,-1]),np.array([1,0,0])),'right':(np.array([0,0,1]),np.array([-1,0,0]))}
def norm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def load(name,cfg):
    M=trimesh.load(f'hi/{name}.ply',process=False); V=np.asarray(M.vertices,np.float64).copy(); b=V.min(0),V.max(0); s=cfg['height']/(b[1][1]-b[0][1])
    c=(b[0]+b[1])/2; V-= [cfg.get('cx',c[0]),b[0][1],cfg.get('cz',c[2])]; V*=s
    return trimesh.Trimesh(V,M.faces,process=False)
def proj(P,view,h,cx=0.0):
    """dünya -> görünüş görüntüsü [0,1]² (kare, yükseklik h, 1.1 pay) + derinlik"""
    r,d=AX[view]; k=h*1.12; u=(P@r)/k+0.5; v=0.5-(P[:,1]-h/2)/k; return u,v,P@d
def depthmap(P,view,h,n=640):
    u,v,z=proj(P,view,h); D=np.full((n,n),-1e9); i=(np.clip(v,0,.999)*n).astype(int); j=(np.clip(u,0,.999)*n).astype(int); np.maximum.at(D,(i,j),z); return ndi.maximum_filter(D,3)
def sample(img,u,v):
    H,W=img.shape[:2]; img=img.reshape(H,W,-1).astype(np.float32); from scipy.ndimage import map_coordinates as mc; return np.stack([mc(img[...,k],[v*H-0.5,u*W-0.5],order=1,mode='nearest') for k in range(img.shape[2])],1)
def ao(P,N,cloud,n=48,h=2.0,res=200):
    """çok yönlü derinlik haritasıyla ortam gölgesi"""
    rng=np.random.default_rng(1); i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; Ds=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1); acc=np.zeros(len(P)); w=np.zeros(len(P)); c=cloud.mean(0); R=np.abs(cloud-c).max()*1.75
    for d in Ds:
        a=norm(np.cross(d,[0.13,0.97,0.2])); b=np.cross(d,a); f=lambda Q:(((Q-c)@a/R*.5+.5)*res,((Q-c)@b/R*.5+.5)*res,(Q-c)@d)
        x,y,z=f(cloud); D=np.full((res,res),-1e9); np.maximum.at(D,(np.clip(y,0,res-1).astype(int),np.clip(x,0,res-1).astype(int)),z)
        x,y,z=f(P+N*0.012*h); D=ndi.maximum_filter(D,2); o=D[np.clip(y,0,res-1).astype(int),np.clip(x,0,res-1).astype(int)]-z; k=np.maximum(0,N@d); acc+=k*(1-np.clip((o-0.02*h)/(0.03*h),0,1)*np.exp(-np.maximum(o,0)/(0.5*h))); w+=k
    return acc/np.maximum(w,1e-6)
def simplify(M,n):
    v,f=fast_simplification.simplify(np.asarray(M.vertices,np.float32),np.asarray(M.faces,np.uint32),target_count=n,agg=4); L=trimesh.Trimesh(v,f,process=True); L.update_faces(L.nondegenerate_faces()); L.remove_unreferenced_vertices(); return L
def bas(V,cfg,inv=False):
    """baş çevresini büyütür: yüz daha çok üçgen ve doku alanı alır; aynı işlemin tersi de vardır"""
    b=cfg.get('bas')
    if not b: return V
    h=cfg['height']; c=np.array([b[0],b[1],b[2]])*h; R=b[3]*h; k=b[4]; D=V-c; r=np.linalg.norm(D,axis=1,keepdims=True); q=np.where(r<R*k,r/k,r-R*(k-1)) if inv else np.where(r<R,r*k,r+R*(k-1)); return c+D*q/np.maximum(r,1e-9)
def raster(uv,F,T):
    """texel -> (üçgen, barisantrik)"""
    tri=np.full((T,T),-1,np.int32); bc=np.zeros((T,T,3),np.float32); Q=uv[F]*T
    for k,(a,b,c) in enumerate(Q):
        x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-.5).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+.5).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,T),min(y1,T)
        if x1<=x0 or y1<=y0: continue
        yy,xx=np.mgrid[y0:y1,x0:x1]+.5; d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        l0=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/d; l1=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/d; l2=1-l0-l1; m=(l0>-.02)&(l1>-.02)&(l2>-.02); s=tri[y0:y1,x0:x1]; s[m]=k; bc[y0:y1,x0:x1][m]=np.stack([l0,l1,l2],-1)[m]
    return tri,bc
def pad(img,mask,n=12):
    """ada kenarlarını dışa taşır (mip sızıntısı olmasın)"""
    i=ndi.distance_transform_edt(~mask,return_distances=False,return_indices=True); return img[i[0],i[1]]
def main(name):
    cfg=json.load(open('cfg.json'))[name]; h=cfg['height']; T=cfg.get('tex',1024); O=f'out/{name}'; os.makedirs(O,exist_ok=True); t=time.time(); say=lambda *a:print(name,*a,round(time.time()-t),flush=True)
    M=load(name,cfg); hv=np.asarray(M.vertices); hn=np.asarray(M.vertex_normals); say('yüksek',len(M.faces),(hv.min(0)).round(2),hv.max(0).round(2))
    if not os.path.exists(O+'/geo.npz') or cfg.get('regeo'):
        L=simplify(trimesh.Trimesh(bas(np.asarray(M.vertices),cfg),M.faces,process=False),cfg.get('tris',20000)); 
        at=xatlas.Atlas(); at.add_mesh(np.asarray(L.vertices,np.float32),np.asarray(L.faces,np.uint32),np.asarray(L.vertex_normals,np.float32)); co=xatlas.ChartOptions(); co.max_iterations=2; po=xatlas.PackOptions(); po.resolution=T; po.padding=4; at.generate(co,po); vm,F,uv=at[0]; V=bas(np.asarray(L.vertices)[vm],cfg,True); N=np.asarray(trimesh.Trimesh(bas(np.asarray(L.vertices),cfg,True),L.faces,process=False).vertex_normals)[vm]
        tri,bc=raster(uv,F,T); np.savez(O+'/geo.npz',V=V,N=N,F=F,uv=uv,tri=tri,bc=bc); say('uv',len(F),len(V))
    G=np.load(O+'/geo.npz'); V,N,F,uv,tri,bc=[G[k] for k in ('V','N','F','uv','tri','bc')]; mk=tri>=0; f=F[tri[mk]]; b=bc[mk][...,None]; P=(V[f]*b).sum(1); Nl=norm((N[f]*b).sum(1))
    kd=cKDTree(hv); d,i=kd.query(P,k=6,workers=4); w=1/(d+1e-5)**2; w*=np.maximum(0.0,(hn[i]*Nl[:,None]).sum(-1))+1e-4; w/=w.sum(1,keepdims=True); Nh=norm((hn[i]*w[...,None]).sum(1)); Ph=(hv[i]*w[...,None]).sum(1)
    e1,e2=V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]; u1,u2=uv[F[:,1]]-uv[F[:,0]],uv[F[:,2]]-uv[F[:,0]]; r=1/np.where(abs(q:=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1])<1e-12,1e-12,q); Tg=(e1*u2[:,1:]-e2*u1[:,1:])*r[:,None]; Bt=(e2*u1[:,:1]-e1*u2[:,:1])*r[:,None]
    Tx=Tg[tri[mk]]; By=-Bt[tri[mk]]; Tx=norm(Tx-Nl*(Tx*Nl).sum(1,keepdims=True)); By=norm(By-Nl*(By*Nl).sum(1,keepdims=True)); nt=np.stack([(Nh*Tx).sum(1),(Nh*By).sum(1),np.maximum(.15,(Nh*Nl).sum(1))],1); nt=norm(nt); say('normal')
    sub=hv[np.random.default_rng(0).choice(len(hv),min(len(hv),220000),replace=False)]; A=ao(Ph,Nh,sub,h=h); say('ao')
    ej=f'out/eklem-{name}.json'; ny=(json.load(open(ej)) if os.path.exists(ej) else cfg['joints'])['neck'][1]*h
    # görünüşlerden renk
    C=np.zeros((len(P),3)); W=np.zeros((len(P),1)); have=[v for v in AX if os.path.exists(f'views/{name}-{v}.png')]
    for v in have:
        im=cv2.cvtColor(cv2.imread(f'views/{name}-{v}.png'),cv2.COLOR_BGR2RGB).astype(np.float32)/255; S_=None; D=depthmap(hv,v,h); u,q,z=proj(Ph,v,h); vis=np.clip(1-(D[(np.clip(q,0,.999)*640).astype(int),(np.clip(u,0,.999)*640).astype(int)]-z-0.012*h)/(0.01*h),0,1)
        k=np.maximum(0,Nh@AX[v][1]); g=(k**(3 if v in('front','back') else 5)*(1.25 if v=='front' else 1.0))*vis; g=g+(1.6*np.clip((Ph[:,1]-ny)/(.03*h),0,1)*np.clip(k*3,0,1)*np.maximum(vis,.4) if v=='front' else 0)+1e-6*np.exp(-2*(1-k)); S_=sample(im,u,q)
        if v=='front' and cfg.get('yuz') and os.path.exists(f'views/{name}-yuz.png'):
            b=cfg['yuz']; fi=cv2.cvtColor(cv2.imread(f'views/{name}-yuz.png'),cv2.COLOR_BGR2RGB).astype(np.float32)/255; a1=(Ph[:,0]/h-b[0])/b[2]; a2=(Ph[:,1]/h-b[1])/b[2]; r=np.maximum(np.abs(a1),np.abs(a2)); k_=np.clip((.95-r)/.2,0,1)[:,None]; S_=S_*(1-k_)+sample(fi,np.clip(a1*.5+.5,0,1),np.clip(.5-a2*.5,0,1))*k_
        C+=S_*g[:,None]; W+=g[:,None]
    C/=W; w1=W[:,0]; zayif=w1<.14; gucl=np.flatnonzero(w1>.16)
    if zayif.any() and len(gucl)>5000 and cfg.get('dikis',1): # siluet kenarı: iyi görülen komşuların yumuşak ortalaması (kareli dikiş olmasın)
        gucl=np.random.default_rng(1).choice(gucl,min(len(gucl),260000),replace=False); e3=np.array([1,1.9,1]) # boyuna komşuluk dar: kuşak, çizme sınırı korunur
        d_,i_=cKDTree(Ph[gucl]*e3).query(Ph[zayif]*e3,k=48,workers=2); g_=np.exp(-(d_/(d_[:,-1:]*.6+1e-9))**2)[...,None]; yum=(C[gucl][i_]*g_).sum(1)/g_.sum(1)
        t_=np.clip((w1[zayif]-.03)/.10,0,1)[:,None]; C[zayif]=C[zayif]*t_+yum*(1-t_)
    say('renk',have); np.savez(O+'/tex.npz',mk=mk,Ph=Ph.astype(np.float32),Nh=Nh.astype(np.float32),C=C.astype(np.float32),A=A.astype(np.float32),nt=nt.astype(np.float32),W=W.astype(np.float32))
    from mats import paint; paint(name,cfg,O,T,mk,Ph,Nh,C,A,nt,pad); say('bitti')
if __name__=='__main__': main(sys.argv[1])
