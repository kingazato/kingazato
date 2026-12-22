"""goster.py <çıktı> <ad> [doku]: hızlı gölgeli önizleme (4 açı)"""
import sys, json, numpy as np; from bake import *; from PIL import Image
def rend(V,F,N,ang,h,C=None,n=560):
    c,s=np.cos(ang),np.sin(ang); Rm=np.array([[c,0,-s],[0,1,0],[s,0,c]]); P=V@Rm.T; Q=N@Rm.T; r=np.random.default_rng(0); T=P[F]; k=np.clip(np.ceil(np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/(h*1.12/n)**2*2),1,60).astype(int); id=np.repeat(np.arange(len(F)),k); a=r.random((len(id),2)); q=a.sum(1)>1; a[q]=1-a[q]; b=np.stack([1-a.sum(1),a[:,0],a[:,1]],1)[...,None]; X=(T[id]*b).sum(1); M=norm((Q[F[id]]*b).sum(1)); u,v=X[:,0]/(h*1.12)+.5,.5-(X[:,1]-h/2)/(h*1.12); i=np.clip((v*n).astype(int),0,n-1)*n+np.clip((u*n).astype(int),0,n-1); o=np.argsort(X[:,2]); li=norm(np.array([[.45,.6,.65]]))[0]; sh=.28+.8*np.maximum(0,M@li)+.18*np.maximum(0,M@norm(np.array([[-.8,.2,-.4]]))[0]); col=np.full((len(id),3),.62) if C is None else (C[F[id]]*b).sum(1); I=np.full((n*n,3),.78); I[i[o]]=(col*sh[:,None])[o]; return (I.reshape(n,n,3).clip(0,1)*255).astype(np.uint8)
if __name__=='__main__':
    n=sys.argv[2]; c=json.load(open('cfg.json'))[n]; M=load(n,c); V,F,N=np.asarray(M.vertices),np.asarray(M.faces),np.asarray(M.vertex_normals); C=None
    if len(sys.argv)>3: Tx=np.load(f'out/{n}/tex.npz'); C=Tx['C'][cKDTree(Tx['Ph']).query(V,workers=4)[1]]
    Image.fromarray(np.hstack([rend(V,F,N,a,c['height'],C) for a in (0,-.7,-1.57,3.14)])).save(sys.argv[1])
