"""Kumaş hesabı: beden üstünden kesilen ya da ızgarayla örülen giysi, Blender'ın kumaş benzetimiyle dökülür (bpy). Eksen: Y yukarı, metre."""
import numpy as np, bpy, time
from insan import nrm
from scipy.spatial import cKDTree
def ucg(F): F=np.asarray(F); return F if F.shape[1]==3 else np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def vnor(V,F):
    F=ucg(F); N=np.zeros_like(V); a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for j in range(3): np.add.at(N,F[:,j],a)
    return nrm(N)
def bol(V,F,*X): # orta noktadan bölme; ilk n köşe yerinde kalır. X: köşe başına ek diziler
    F=np.asarray(F); k=F.shape[1]; E=np.sort(np.concatenate([F[:,[i,(i+1)%k]] for i in range(k)]),1); U,ix=np.unique(E,axis=0,return_inverse=True); ix=ix.ravel().reshape(k,-1).T+len(V); n0=len(V)
    o=lambda A:np.concatenate([A,(A[U[:,0]]+A[U[:,1]])/2]+([A[F].mean(1)] if k==4 else []))
    if k==4: c=np.arange(len(F))+n0+len(U); G=np.concatenate([np.stack([F[:,i],ix[:,i],c,ix[:,(i+3)%4]],1) for i in range(4)])
    else: G=np.concatenate([np.stack([F[:,0],ix[:,0],ix[:,2]],1),np.stack([F[:,1],ix[:,1],ix[:,0]],1),np.stack([F[:,2],ix[:,2],ix[:,1]],1),ix])
    return (o(V),G,*[o(np.asarray(x,float)) for x in X])
def yumusat(V,F,n=2,k=.5,sabit=None): # Laplace
    F=np.asarray(F); m=F.shape[1]; E=np.concatenate([F[:,[i,(i+1)%m]] for i in range(m)]); E=np.unique(np.sort(E,1),axis=0); V=V.copy(); d=np.zeros(len(V)); np.add.at(d,E.ravel(),1)
    for _ in range(n):
        S=np.zeros_like(V); np.add.at(S,E[:,0],V[E[:,1]]); np.add.at(S,E[:,1],V[E[:,0]]); Q=V+(S/np.maximum(d,1)[:,None]-V)*k
        V=Q if sabit is None else np.where(sabit[:,None],V,Q)
    return V
def kes(V,F,m,*X): # köşe maskesiyle ağ parçası
    F=np.asarray(F); f=F[m[F].all(1)]; i=np.unique(f); q=np.full(len(V),-1); q[i]=np.arange(len(i)); return (V[i],q[f],i,*[x[i] for x in X])
def kenar(F): # açık kenar köşeleri
    F=np.asarray(F); k=F.shape[1]; E=np.sort(np.concatenate([F[:,[i,(i+1)%k]] for i in range(k)]),1); U,c=np.unique(E,axis=0,return_counts=True); return np.unique(U[c==1])
Z=lambda V:np.stack([V[:,0],-V[:,2],V[:,1]],1); Yy=lambda V:np.stack([V[:,0],V[:,2],-V[:,1]],1)
def _nesne(ad,V,F): m=bpy.data.meshes.new(ad); m.from_pydata(Z(np.asarray(V,float)).tolist(),[],[list(dict.fromkeys(map(int,f))) for f in F]); m.update(); o=bpy.data.objects.new(ad,m); bpy.context.scene.collection.objects.link(o); return o
def sim(V,F,pin,carp=(),kare=45,buyut=.06,mes=.004,cmes=.003,agir=.25,ger=15,buk=.4,kesme=5,kendi=False,yer=1.,kal=6,sur=5.,basinc=0.,dur=(),ad='kumas',ruzgar=None):
    """pin: 0..1 köşe ağırlığı (1 sabit). buyut: kumaş payı (kırışıklık kaynağı). dur: yayların sertlik köşe ağırlığı yok"""
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.frame_start=1; s.frame_end=kare; s.gravity=(0,0,-9.81*yer); t0=time.time()
    for i,(a,b) in enumerate(carp): c=_nesne('c%d'%i,a,b); c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=cmes; c.collision.thickness_inner=.02; c.collision.cloth_friction=sur
    o=_nesne(ad,V,F); g=o.vertex_groups.new(name='pin'); p=np.round(np.clip(pin,0,1),3)
    for w in np.unique(p):
        if w>0: g.add(np.where(p==w)[0].tolist(),float(w),'REPLACE')
    m=o.modifiers.new('k','CLOTH'); q=m.settings; q.quality=kal; q.mass=agir; q.tension_stiffness=q.compression_stiffness=ger; q.shear_stiffness=kesme; q.bending_stiffness=buk; q.tension_damping=q.compression_damping=5; q.shear_damping=5; q.bending_damping=.5; q.air_damping=2.; q.vertex_group_mass='pin'; q.pin_stiffness=1.; q.shrink_min=-buyut
    if basinc: q.use_pressure=True; q.uniform_pressure_force=basinc
    k=m.collision_settings; k.collision_quality=3; k.distance_min=mes; k.use_self_collision=kendi; k.self_distance_min=mes; m.point_cache.frame_start=1; m.point_cache.frame_end=kare
    if ruzgar: bpy.ops.object.effector_add(type='WIND',location=(0,3,1),rotation=ruzgar[1]); bpy.context.object.field.strength=ruzgar[0]; bpy.context.object.field.noise=1.
    for f in range(1,kare+1): s.frame_set(f)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=e.to_mesh(); X=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co',X); X=Yy(X.reshape(-1,3)).astype(float); print(f'  {ad}: {len(V)} köşe, {kare} kare, {time.time()-t0:.1f} sn, en çok kayma {np.linalg.norm(X-V,axis=1).max():.3f}',flush=True); return X
def aktar(P,V,W,k=6): # yakın köşelerden ağırlık
    d,i=cKDTree(V).query(P,k=k); w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); return (W[i]*w[...,None]).sum(1)
def disari(P,V,F,pay): # bedenin içine düşen noktayı dışarı iter
    N=vnor(V,F); d,i=cKDTree(V).query(P,k=4); w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); q=(V[i]*w[...,None]).sum(1); n=nrm((N[i]*w[...,None]).sum(1)); h=((P-q)*n).sum(1); return P+n*np.maximum(pay-h,0)[:,None]*(d[:,0]<.08)[:,None]
def seyrek(V,F,n,*X): # sadeleştir; ek diziler en yakın köşeden
    import fast_simplification; f=ucg(F).astype("i4"); a,b=fast_simplification.simplify(V.astype("f4"),f,target_count=n,agg=4) if n<len(f) else (V,f); a=a.astype(float); _,i=cKDTree(V).query(a); return (a,b.astype(int),*[x[i] for x in X])
if __name__=='__main__':
    import sys, os, pickle; y=sys.argv[1]; V,F,p,c,kw=pickle.load(open(y+'.pkl','rb')); np.save(y+'.npy',sim(V,F,p,c,**kw)); os.remove(y+'.pkl')
