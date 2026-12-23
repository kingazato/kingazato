import numpy as np, cv2
SC='/tmp/claude-0/s/634226700639/scratchpad'
def harita(c,T=2048):
    """Doku pikseli -> model yüzeyi: konum, normal, teğetler (dP/du, dP/dv), üçgen no"""
    r=lambda k,t='f4':np.fromfile(f'{SC}/yuz/{c}.{k}.bin',t)
    p=r('p').reshape(-1,3); n=r('n').reshape(-1,3); u=r('u').reshape(-1,2)*T; I=r('i','u4').reshape(-1,3).astype(int)
    h=p[:,1].max()-p[:,1].min(); p=p-[0,p[:,1].min(),0]; p=p/h
    ID=np.full((T,T),-1,np.int32)
    q=np.round((u[I]-.5)*16).astype(np.int32)
    for k in range(len(I)): cv2.fillConvexPoly(ID,q[k],k,cv2.LINE_8,4)
    m=ID>=0; y,x=np.nonzero(m); t=I[ID[m]]; a,b,cc=u[t[:,0]],u[t[:,1]],u[t[:,2]]; X=np.stack([x+.5,y+.5],1)
    d=(b[:,0]-a[:,0])*(cc[:,1]-a[:,1])-(cc[:,0]-a[:,0])*(b[:,1]-a[:,1]); d=np.where(abs(d)<1e-9,1e-9,d)
    w1=((X[:,0]-a[:,0])*(cc[:,1]-a[:,1])-(cc[:,0]-a[:,0])*(X[:,1]-a[:,1]))/d; w2=((b[:,0]-a[:,0])*(X[:,1]-a[:,1])-(X[:,0]-a[:,0])*(b[:,1]-a[:,1]))/d; w1=np.clip(w1,0,1); w2=np.clip(w2,0,1); k_=np.maximum(w1+w2,1); w1/=k_; w2/=k_; w0=1-w1-w2
    P=np.zeros((T,T,3),'f4'); N=P.copy(); U=P.copy(); V=P.copy()
    P[m]=p[t[:,0]]*w0[:,None]+p[t[:,1]]*w1[:,None]+p[t[:,2]]*w2[:,None]; nn=n[t[:,0]]*w0[:,None]+n[t[:,1]]*w1[:,None]+n[t[:,2]]*w2[:,None]; N[m]=nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
    e1,e2=p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]; du1,dv1=(b-a).T; du2,dv2=(cc-a).T
    U[m]=(e1*dv2[:,None]-e2*dv1[:,None])/d[:,None]; V[m]=(e2*du1[:,None]-e1*du2[:,None])/d[:,None]
    return dict(p=p,n=n,u=u,I=I,ID=ID,m=m,P=P,N=N,U=U,V=V,h=h)
def bak(M,img,H=700,aci=(0,90,180,270),w=None):
    """Işıksız görünüm: her piksel ekrana serpilir"""
    m=M['m']; P=M['P'][m]; N=M['N'][m]; C=img[m]; w=w or int(H*.62); o=[]
    for a in aci:
        a=np.radians(a); x=P[:,0]*np.cos(a)-P[:,2]*np.sin(a); z=P[:,0]*np.sin(a)+P[:,2]*np.cos(a); f=(N[:,0]*np.sin(a)+N[:,2]*np.cos(a))>-.05
        X=(x*H*.97+w/2)[f].astype(int); Y=((1-P[:,1])*H*.97+H*.015)[f].astype(int); ok=(X>=0)&(X<w)&(Y>=0)&(Y<H); s=np.argsort(z[f][ok]); im=np.full((H,w,3),.25,'f4'); im[Y[ok][s],X[ok][s]]=C[f][ok][s]; o.append(im)
    return np.concatenate(o,1)
oku=lambda f:cv2.imread(f)[...,::-1].astype('f4')/255
yaz=lambda f,a:cv2.imwrite(f,(np.clip(a,0,1)*255+.5).astype('u1')[...,::-1])
