import numpy as np, sys, time
from sekil import *
from skimage import measure
def carve(X,Y,Z,D): # ağız boşluğu, göz çukuru, burun deliği
    def L(p): # dünya -> baş yereli
        dy,dz=(Y-HJ[1])/hs,(Z-HJ[2])/hs; return np.abs(X)/hs,dy*np.cos(ha)+dz*np.sin(ha),-dy*np.sin(ha)+dz*np.cos(ha)
    x,y,z=L(0)
    cav=np.maximum(np.sqrt((x/ (0.034-0.055*(z-.1).clip(0,.25)))**2+((y+.050)/.024)**2)-1, np.maximum(.06-z,z-.292)/.03)*.02
    eye=np.sqrt(((x-.0475)/.0165)**2+((y-.0395)/.0125)**2+((z-.114)/.022)**2)-1; eye*=.013
    nos=np.sqrt(((x-.0115)/.0055)**2+((y-.011)/.0055)**2+((z-.330)/.012)**2)-1; nos*=.0055
    alt=np.maximum(-(y+.038), np.maximum(z-.4, .07-z))*1. # alt çene bölgesi üst ağdan silinir
    d=D; 
    for c,k in((cav,.006),(eye,.010),(nos,.004)):
        h=np.maximum(k-np.abs(-c-d),0)/k; d=np.maximum(d,-c)+h*h*h*k/6
    return d
def mesh(g,lo,hi,h):
    xs,ys,zs=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]
    D=grid(xs,ys,zs,PR,g)
    if g==0:
        X,Y,Z=np.meshgrid(xs,ys,zs,indexing='ij'); m=(Z>.76); 
        D2=carve(X,Y,Z,D); D=np.where(m,D2,D).astype(np.float32)
    v,f,n,_=measure.marching_cubes(D,0,spacing=(h,h,h)); v+=np.array([xs[0],ys[0],zs[0]]); return v,f[:,::-1] if False else f
if __name__=='__main__':
    t=time.time(); H0=float(sys.argv[1]) if len(sys.argv)>1 else .009
    v,f=mesh(0,(-.3,-.02,-1.0),(.3,1.42,1.2),H0); j,fj=mesh(1,(-.12,1.0,.72),(.12,1.25,1.15),min(H0,.006))
    np.savez('ham.npz',v=v,f=f,j=j,fj=fj); print(v.shape,f.shape,j.shape,round(time.time()-t,1))
