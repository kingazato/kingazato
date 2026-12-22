"""rig.py <ad>: out/<ad>/geo.npz + cfg eklemleri -> ağırlıklar (Blender ısı yayılımı) -> out/<ad>/rig.npz. Kemik adları oyunun ortak iskeleti."""
import bpy, sys, json, numpy as np
from scipy.spatial import cKDTree
name=sys.argv[1]; cfg=json.load(open('cfg.json'))[name]; import os; ej=f'out/eklem-{name}.json'; cfg['joints']=json.load(open(ej)) if os.path.exists(ej) else cfg['joints']; h=cfg['height']; J={k:np.array(v,float) for k,v in cfg['joints'].items()}
import trimesh; from bake import load, simplify
# eklemler: normalize [x,y,z]·boy, x: karakterin solu (+). L verilir, R aynalanır (ayrıca verilmediyse)
B={}
def add(n,parent,a,b): B[n]=(parent,np.array(a)*h,np.array(b)*h)
j=lambda n,s: J[n+'L'] if s>0 else (J[n+'R'] if n+'R' in J else J[n+'L']*[-1,1,1])
add('Hips',None,J['hips'],J['chest']); add('Chest','Hips',J['chest'],J['neck']); add('Head','Chest',J['neck'],J['top'])
for s,S in ((1,'.L'),(-1,'.R')):
    add('UpperArm'+S,'Chest',j('shoulder',s),j('elbow',s)); add('Forearm'+S,'UpperArm'+S,j('elbow',s),j('wrist',s)); add('Hand'+S,'Forearm'+S,j('wrist',s),j('fingers',s))
    if 'hipL' in J: add('Thigh'+S,'Hips',j('hip',s),j('knee',s)); add('Shin'+S,'Thigh'+S,j('knee',s),j('ankle',s)); add('Foot'+S,'Shin'+S,j('ankle',s),j('toe',s))
for n,(p,a,b) in cfg.get('extra',{}).items(): add(n,p,J[a],J[b])
bpy.ops.wm.read_factory_settings(use_empty=True); Z=lambda v:(v[0],-v[2],v[1])
M=load(name,cfg); vs=np.asarray(M.vertices)
P=simplify(M,cfg.get('proxy',45000)); me=bpy.data.meshes.new('p'); me.from_pydata([Z(v) for v in P.vertices],[],P.faces.tolist()); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=h/cfg.get('vox',110); m.adaptivity=0; bpy.ops.object.modifier_apply(modifier='r')
ad=bpy.data.armatures.new('a'); ao=bpy.data.objects.new('a',ad); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
for n,(p,a,b) in B.items(): e=ad.edit_bones.new(n); e.head=Z(a); e.tail=Z(b); e.parent=ad.edit_bones[p] if p else None
bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); ao.select_set(True); bpy.context.view_layer.objects.active=ao; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
names=list(B); gi={g.index:names.index(g.name) for g in o.vertex_groups if g.name in names}; n=len(o.data.vertices); W=np.zeros((n,len(names))); co=np.zeros((n,3))
for v in o.data.vertices:
    co[v.index]=(v.co.x,v.co.z,-v.co.y)
    for g in v.groups: W[v.index,gi[g.group]]=g.weight
bad=W.sum(1)<1e-3; print(name,'vekil',n,'boş',int(bad.sum()))
if bad.all(): # ısı yayılımı tutmazsa: kemik parçasına uzaklıkla ağırlık
    print(name,'ısı tutmadı, uzaklıkla bağlandı')
    for q,(p,a,b) in enumerate(B.values()): ab=b-a; tt=np.clip(((co-a)@ab)/max(ab@ab,1e-9),0,1); W[:,q]=1/(np.linalg.norm(co-a-tt[:,None]*ab,axis=1)/h+.012)**5
    bad[:]=False
if bad.any(): W[bad]=W[~bad][cKDTree(co[~bad]).query(co[bad])[1]]
W/=W.sum(1,keepdims=True)
G=np.load(f'out/{name}/geo.npz'); V=G['V']; d,i=cKDTree(co).query(V,k=4); w=1/(d+1e-4); w/=w.sum(1,keepdims=True); S=(W[i]*w[...,None]).sum(1)
# en yakın kemiğe iskelette 2 adımdan uzak kemikler etkileyemez (elin bacağa yapışması gibi hatalar)
D_=np.stack([np.linalg.norm(V-(a+np.clip(((V-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1)[:,None]*(b-a)),axis=1) for _,a,b in B.values()],1); par=[names.index(p) if p else -1 for p,_,_ in B.values()]; nn=len(names); G_=np.full((nn,nn),9); np.fill_diagonal(G_,0)
for i_,p_ in enumerate(par):
    if p_>=0: G_[i_,p_]=G_[p_,i_]=1
for k_ in range(nn): G_=np.minimum(G_,G_[:,k_:k_+1]+G_[k_:k_+1])
S*=G_[D_.argmin(1)]<=2; z_=S.sum(1)<1e-4; S[z_,D_.argmin(1)[z_]]=1; S/=S.sum(1,keepdims=True)
for r in cfg.get('govde',[]): # [y0,y1,x sınırı] bu kutuda kol kemikleri etkisiz (cep, etek, ceket ucu kolla esnemesin)
    k=(V[:,1]>=r[0]*h)&(V[:,1]<=r[1]*h)&(np.abs(V[:,0])<r[2]*h); ar=[i for i,n_ in enumerate(names) if n_.split('.')[0] in ('UpperArm','Forearm','Hand')]; Q=S[k]; Q[:,ar]=0; e=Q.sum(1)<1e-3; Dk=D_[k].copy(); Dk[:,ar]=9; Q[e,Dk[e].argmin(1)]=1; S[k]=Q/Q.sum(1,keepdims=True)
for r in cfg.get('rigid',[]): # [kemik, x0,x1,y0,y1,(z0,z1)] normalize kutu: parça tek kemiğe (boynuz, omuzluk)
    b=np.array(r[1:],float)*h; k=(V[:,0]>=b[0])&(V[:,0]<=b[1])&(V[:,1]>=b[2])&(V[:,1]<=b[3]); 
    if len(b)>4: k&=(V[:,2]>=b[4])&(V[:,2]<=b[5])
    e=np.zeros(len(names)); e[names.index(r[0])]=1; S[k]=e
o4=np.argsort(-S,1)[:,:4]; w4=np.take_along_axis(S,o4,1); w4/=w4.sum(1,keepdims=True)
np.savez(f'out/{name}/rig.npz',ji=o4.astype(np.uint8),jw=w4.astype(np.float32),names=names,parent=[names.index(p) if p else -1 for p,_,_ in B.values()],head=np.array([a for _,a,_ in B.values()]),tail=np.array([b for _,_,b in B.values()])); print('rig',name,len(names))
