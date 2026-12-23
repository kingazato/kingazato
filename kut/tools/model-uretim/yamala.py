"""yamala.py: yz3/<ad>.pat.npz -> yz3/<ad>.*.bin (yac/yama.mjs okur). Doku koordinatı altta kalan eski üçgenden; ada sınırında köşe çoğaltılır."""
import sys, numpy as np, derin
from yont import K,X0,Y0,HP,S
for c in sys.argv[1:] or K:
    d=np.load(f'yz3/{c}.pat.npz'); p,n,I,_,J,W=derin.ag(c); U=np.fromfile('ytex/Kurt.u2.bin' if c=='yigit' else f'yuz/{c}.u.bin','f4').reshape(-1,2); bx,by,br=derin.ag(c)[3]
    V,N,F,Jn,Wn=d['V'],d['N'],d['F'],d['J'],d['W']; 
    def ag2(cc,o=derin.ag):
        q=list(o(cc)); q[3]=(bx+((X0+S*HP/2)/512-1)*br,by+(1-(Y0+S*HP/2)/512)*br,br*S*HP/1024); return tuple(q)
    e=derin.ag; derin.ag=ag2; *_,Z,T,L=derin.raster(c,S); derin.ag=e
    from scipy import ndimage as ndi
    i=ndi.distance_transform_edt(T<0,return_distances=False,return_indices=True); T=T[i[0],i[1]]
    def uvat(x,y,sx,sy): # (sx,sy) altındaki üçgenin düzleminde (x,y) noktasının dokusu
        t=I[T[np.clip(sy.astype(int),0,S-1),np.clip(sx.astype(int),0,S-1)]]; a,b,cc=p[t[:,0],:2],p[t[:,1],:2],p[t[:,2],:2]; q=np.stack([x,y],1); D=(b[:,1]-cc[:,1])*(a[:,0]-cc[:,0])+(cc[:,0]-b[:,0])*(a[:,1]-cc[:,1]); D=np.where(abs(D)<1e-10,1e-10,D); l0=((b[:,1]-cc[:,1])*(q[:,0]-cc[:,0])+(cc[:,0]-b[:,0])*(q[:,1]-cc[:,1]))/D; l1=((cc[:,1]-a[:,1])*(q[:,0]-cc[:,0])+(a[:,0]-cc[:,0])*(q[:,1]-cc[:,1]))/D; l=np.clip(np.stack([l0,l1,1-l0-l1],1),0,1); l/=l.sum(1,keepdims=True); return (U[t]*l[...,None]).sum(1)
    sx=lambda X:(((X-bx)/br+1)*512-X0)/HP; sy=lambda Y:((1-(Y-by)/br)*512-Y0)/HP
    if c=='ayca': # yüz oranı değiştiği için doku, resimdeki eski yerinden okunur
        import aywarp; kx,ky=aywarp.kaynak(((V[:,0]-bx)/br+1)*512,(1-(V[:,1]-by)/br)*512); VV=np.stack([(kx/512-1)*br+bx,(1-ky/512)*br+by,V[:,2]],1)
    else: VV=V
    uv=uvat(VV[:,0],VV[:,1],sx(VV[:,0]),sy(VV[:,1])); ed=np.max([np.linalg.norm(uv[F[:,a]]-uv[F[:,b]],axis=1) for a,b in((0,1),(1,2),(2,0))],0); md=np.median(ed); kt=np.nonzero(ed>md*3)[0]; F=F.copy(); ex=[]
    m=VV[F[kt]].mean(1); cu=[uvat(VV[F[kt,q],0],VV[F[kt,q],1],sx(m[:,0]),sy(m[:,1])) for q in range(3)]; k0=len(V)
    src=F[kt].T.ravel(); V=np.vstack([V,V[src]]); N=np.vstack([N,N[src]]); Jn=np.vstack([Jn,Jn[src]]); Wn=np.vstack([Wn,Wn[src]]); uv=np.vstack([uv]+cu); F[kt]=np.arange(k0,k0+3*len(kt)).reshape(3,-1).T
    # birim: yuz dökümü boyuna bölünmüştü, geri çevrilir
    if c!='yigit': r=np.fromfile(f'yuz/{c}.p.bin','f4').reshape(-1,3); h=np.ptp(r[:,1]); y0=r[:,1].min()
    else: h,y0=1,0
    g=lambda q:q*h+[0,y0,0]; k=~np.isin(np.arange(len(I)),d['cik']); o=lambda f,a,t:np.asarray(a,t).tofile(f'yz3/{c}.{f}.bin')
    o('v',g(V),'f4');o('n',N,'f4');o('uv',uv,'f4');o('j',Jn,'u1');o('w',Wn,'f4');o('p2',g(d['P2']),'f4'); q=np.nonzero(d['vi'])[0]; o('it',q,'u4'); 
    kk=np.zeros(len(I),bool)
    if c=='yigit': pass
    o('i',np.vstack([I[k],F+len(p)]),'u4'); print(c,'köşe',len(p),'+',len(V),'üçgen',len(I),'->',k.sum()+len(F),'dikiş üçgeni',len(kt))
