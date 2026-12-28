"""Ortak işlevler: MakeHuman (CC0) temel gövdesini okur, biçimlendirir; ağ araçları."""
import numpy as np, re, os
MH=os.environ.get('MAKEHUMAN','makehuman/makehuman/data/')  # makehumancommunity/makehuman deposunun veri klasörü (CC0 varlıklar)
def oku():
    V=[];VT=[];F=[];FT=[];G={};g=None
    for l in open(MH+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '):
            p=[q.split('/') for q in l.split()[1:]]; a=[int(q[0])-1 for q in p]; b=[int(q[1])-1 for q in p]
            G.setdefault(g,[]).append(len(F)); F.append(a if len(a)==4 else a+[a[-1]]); FT.append(b if len(b)==4 else b+[b[-1]])
    return np.array(V),np.array(VT),np.array(F),np.array(FT),G
def hedef(V,ad,w):
    for l in open(MH+'targets/'+ad+'.target'):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
def bolge(n,ad):
    m=np.zeros(n)
    for l in open(MH+'targets/'+ad+'.target'):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: m[int(p[0])]=np.linalg.norm([float(x) for x in p[1:]])
    return m/(m.max() or 1)
def normaller(V,F):
    N=np.zeros_like(V); t=F if F.shape[1]==3 else np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); n=np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]])
    for k in range(3): np.add.at(N,t[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def ucgen(F): 
    F=np.asarray(F)
    if F.shape[1]==3: return F
    t=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); return t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
def kaydet(yol,parcalar):
    import trimesh
    sc=trimesh.Scene()
    for ad,V,F,C in parcalar:
        m=trimesh.Trimesh(V,ucgen(F),process=False); C=np.asarray(C,float); C=np.tile(C,(len(V),1)) if C.ndim==1 else C; lin=np.where(C<=.04045,C/12.92,((C+.055)/1.055)**2.4)
        m.visual=trimesh.visual.ColorVisuals(m,vertex_colors=np.c_[(np.clip(lin,0,1)*255).astype('u1'),np.full(len(V),255,'u1')]); sc.add_geometry(m,geom_name=ad)
    sc.export(yol)
