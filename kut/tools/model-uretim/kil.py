"""kil.py <çıktı>: başların dokusuz (kil) görünümü: karşı, 40 derece, yan; yalnız ağın kendi biçimi"""
import sys, numpy as np, cv2
def oku(c):
    if c=='yigit':
        r=lambda f,k,t='f4':np.fromfile('ytex/'+f,t).reshape(-1,k); return r('Kurt.p3.bin',3)*[1,1,1],r('Kurt.i.bin',3,'u4').astype(int),(0,1.645,.03),.13
    r=lambda k,n,t='f4':np.fromfile(f'yuz/{c}.{k}.bin',t).reshape(-1,n); p=r('p',3); p=p-[0,p[:,1].min(),0]; p=p/p[:,1].max(); K={'barbar':(-.002,.91),'suikast':(.01,.89),'saman':(.014,.82),'ayca':(.006,.925),'demir':(.015,.905)}[c]
    return p,r('i',3,'u4').astype(int),(K[0],K[1],.01),.075
def ciz(p,I,m,R,a,S=420,nr=None):
    a=np.radians(a); q=p-m; x=q[:,0]*np.cos(a)-q[:,2]*np.sin(a); z=q[:,0]*np.sin(a)+q[:,2]*np.cos(a); y=q[:,1]; X=np.stack([(x/R*.5+.5)*S,(.5-y/R*.5)*S],1); V=np.stack([x,y,z],1)
    if nr is not None: N=np.stack([nr[:,0]*np.cos(a)-nr[:,2]*np.sin(a),nr[:,1],nr[:,0]*np.sin(a)+nr[:,2]*np.cos(a)],1)
    im=np.full((S,S),.22,'f4'); Z=np.full((S,S),-9.,'f4'); L=np.array([-.45,.45,.77])
    for t in I[(abs(x[I])<R*1.2).any(1)&(abs(y[I])<R*1.2).any(1)]:
        n=np.cross(V[t[1]]-V[t[0]],V[t[2]]-V[t[0]]); l=np.linalg.norm(n)
        if l<1e-12 or n[2]<=0: continue
        n/=l; A,B,C=X[t]; lo=np.maximum(np.floor(np.minimum(np.minimum(A,B),C)),0).astype(int); hi=np.minimum(np.ceil(np.maximum(np.maximum(A,B),C))+1,S).astype(int)
        if (hi<=lo).any(): continue
        yy,xx=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]+.5; d=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1])
        if abs(d)<1e-9: continue
        l0=((B[1]-C[1])*(xx-C[0])+(C[0]-B[0])*(yy-C[1]))/d; l1=((C[1]-A[1])*(xx-C[0])+(A[0]-C[0])*(yy-C[1]))/d; l2=1-l0-l1; k=(l0>=-.001)&(l1>=-.001)&(l2>=-.001); zz=l0*V[t[0],2]+l1*V[t[1],2]+l2*V[t[2],2]; s=(slice(lo[1],hi[1]),slice(lo[0],hi[0])); k&=zz>Z[s]; Z[s]=np.where(k,zz,Z[s]); li=float(n@L) if nr is None else (l0*(N[t[0]]@L)+l1*(N[t[1]]@L)+l2*(N[t[2]]@L)); im[s]=np.where(k,.18+.75*np.maximum(0,li),im[s])
    return im
if __name__=='__main__':
    W=[np.vstack([ciz(*oku(c),a) for a in (0,-40,-90)]) for c in ('yigit','barbar','suikast','saman','ayca','demir')]; cv2.imwrite(sys.argv[1],(np.hstack(W)*255).astype('u1'))
