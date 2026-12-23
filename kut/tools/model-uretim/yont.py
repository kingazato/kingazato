"""yont.py [ad ...]: kahramanın yüz bölgesine düzgün yontulmuş yeni bir yüzey üretir (göçük düz plakanın yerine).
Yüz ölçüleri (göz, burun, ağız, çene yeri) kahramanın kendi resminden; yüzey çevredeki saç, başlık ve sakala Poisson çözümüyle dikişsiz bağlanır.
Çıktı: yz3/<ad>.pat.npz (köşe, normal, ağırlık, üçgen) ve çıkarılacak eski üçgenler."""
import sys, numpy as np, cv2, struct
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from scipy import ndimage as ndi
import derin
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); g=lambda x,s:np.exp(-(x/s)**2); GB=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s).astype('f8')
W0,X0,Y0,S=1280,-128,-64,480; HP=W0/S  # çalışma penceresi: yüz resminin piksel ölçüsü
yy,xx=np.mgrid[0:S,0:S]+.5; PX=X0+xx*HP; PY=Y0+yy*HP
# w: yüz yarı genişliği; eksen: yüzün orta çizgisi (y,x); alan: bölge (merkez x, y, yarı en, üst yarı boy, alt yarı boy, alt genişleme)
K={
 'yigit':dict(w=385,goz=((322,300),(702,300)),gen=136,burun=(512,452),agiz=(512,640),dud=120,cene=835,eks=((300,512),(900,512)),alan=(512,560,400,370,372,0),sakal=.05,burn=.84),
 'barbar':dict(w=224,goz=((388,411),(604,406)),gen=100,burun=(494,518),agiz=(495,672),dud=70,cene=790,eks=((400,496),(520,494),(800,494)),alan=(497,560,262,345,440,.22),sakal=.17,burn=1.0,ileri=.11),
 'suikast':dict(w=205,goz=((408,396),(638,396)),gen=100,burun=(519,500),agiz=(520,620),dud=0,cene=760,eks=((380,523),(520,519),(800,519)),alan=(521,520,222,300,310,-.1),sakal=0,burn=.72,kes=.14),
 'saman':dict(w=205,goz=((448,319),(648,319)),gen=88,burun=(571,462),agiz=(566,562),dud=76,cene=690,eks=((250,545),(319,549),(462,569),(600,566),(900,555)),alan=(543,500,250,330,500,.30),sakal=.18,burn=1.05,ileri=.11),
 'ayca':dict(w=212,goz=((444.5,417),(638,419)),gen=100,burun=(530,548),agiz=(534,641),dud=84,cene=765,eks=((210,539),(418,541),(548,533),(640,535),(765,541)),alan=(538,492,226,286,308,-.10),sakal=0,adim=7.5,ileri=.05,egim=.03,lam=.012,etek=.22),
 'demir':dict(w=182,goz=((427,350),(613,353)),gen=84,burun=(549,474),agiz=(543,586),dud=72,cene=680,eks=((280,522),(350,522),(474,548),(600,543),(900,530)),alan=(519,520,196,262,470,.35),sakal=.17,burn=1.05,ileri=.06),
}
def ayca(k):
    """Ayça: oval, ince yüz. Ölçüler resimden; orta çizgi yan görünüş eğrisi, yanlar kulağa doğru döner, çeneye doğru daralır."""
    from scipy.interpolate import PchipInterpolator as P
    w=k['w']; ex=np.array(k['eks'],float); ax=GB(np.interp(PY,ex[:,0],ex[:,1]),10); X=(PX-ax)/w; v=lambda y:(PY-y)/w; e=k['goz']; ye=(e[0][1]+e[1][1])/2; al=lambda xs,ys:P(xs,ys)(np.clip(PY,xs[0],xs[-1]))
    W=al([120,210,300,365,430,500,570,640,700,750,790,860],[.62,.80,.93,.97,.985,.98,.93,.84,.71,.55,.43,.38]); A=np.sqrt((X/W)**2+4e-4)
    z=-.80*np.minimum(A,1.35)**2.5-.10*A**2
    pr=al([120,180,215,260,310,352,378,410,450,545,600,640,690,738,765,790,830,900],[-.62,-.36,-.21,-.085,-.022,-.002,-.010,-.034,-.030,.0,.035,.050,.030,.045,.010,-.10,-.30,-.45]); z+=pr*np.exp(-(A/.95)**4)
    z+=.022*g(v(ye-.25*w)+.10*(A-.45)**2,.13)*np.exp(-((A-.45)/.33)**2)            # kaş
    z-=.045*np.exp(-((A-.93)/.16)**2-(v(ye-.20*w)/.30)**2)                             # şakak
    for x,y in e:
        a=(PX-x)/w; b=(PY-y)/w; h=k['gen']/2/w; di=np.sign(x-ax[0,0]); z-=.105*np.exp(-((a-.02*di)/(h*1.45))**2-((b+.02)/.19)**2); r2=(a/(h*1.10))**2+(b/(h*.78))**2; z+=.092*np.exp(-r2*1.15)+.012*g(b+.118-.09*a*a/h/h,.030)*np.exp(-(a/(h*1.05))**4)-.012*g(b-.115+.05*a*a/h/h,.035)*np.exp(-(a/h)**4)
    y0=ye-.06*w; yt=545; t=np.clip((PY-y0)/(yt-y0),0,1); H=np.where(PY<yt,.045+.315*t**1.35,.36*ss(yt+34,yt+2,PY))*ss(y0-.30*w,y0+.10*w,PY); H=GB(H,5.5/HP); ge=.082+.042*ss(.45,1,t); z+=H*np.exp(-np.abs(X/ge)**2.0*.9)   # burun
    z+=.085*np.exp(-((np.abs(X)-.128)/.052)**2-(v(553)/.070)**2)                      # kanatlar
    z+=.085*np.exp(-((A-.60)/.24)**2-(v(ye+.36*w)/.20)**2)                             # elmacık
    z-=.035*np.exp(-((A-.66)/.20)**2-(v(ye+.92*w)/.24)**2)                             # yanak altı
    z+=.095*np.exp(-(X/.40)**2-(v(640)/.24)**2)                                         # ağız çevresi
    d=k['dud']/w; m=np.exp(-np.abs(X/(d*.74))**2.4); yay=.030*np.exp(-(X/(d*.16))**2); ym=640+.018*w*np.cos(np.clip(X/d,-1,1)*np.pi)*-1
    z+=m*(.034*g((PY-(ym-14))/w,.055)*(1-.25*np.exp(-(X/.035)**2))+.046*g((PY-(ym+18))/w,.062)-.020*g((PY-ym)/w,.030)); z-=.030*np.exp(-((np.abs(X)-d*1.02)/.06)**2-(v(640)/.07)**2)-0; z-=.022*np.exp(-(X/.05)**2)*ss(562,575,PY)*ss(618,600,PY); z-=.022*np.exp(-(X/.24)**2)*g(v(690),.07)
    z+=.050*np.exp(-(X/.22)**2-(v(738)/.13)**2)                                         # çene ucu
    return GB(z,1.4)*w/512
def yontu(c,k):
    if c=='ayca': return ayca(k)
    w=k['w']; ex=np.array(k['eks'],float); ax=np.interp(PY,ex[:,0],ex[:,1]); ax=GB(ax,10); X=(PX-ax)/w; A=np.sqrt(X*X+1e-4); ye=(k['goz'][0][1]+k['goz'][1][1])/2; v=lambda y:(PY-y)/w; yn,ym,yc=k['burun'][1],k['agiz'][1],k['cene']; inc=k.get('ince',0)
    z=-.62*A**2.3-.24*np.clip(v(ye),None,0)**2-.10*np.clip(v(ym),0,None)**2                                                # genel dolgunluk
    z+=(.035 if inc else .075)*g(v(ye-.27*w)+.13*(A-.42)**2-.02,.15)*np.exp(-(A/.70)**4)*(1-.35*np.exp(-(A/.12)**2))                                              # kaş kemeri
    z+=.04*g(v(ye-.62*w),.30)*np.exp(-(A/.7)**2)                                                                   # alın
    for x,y in k['goz']: # göz yuvası + göz küresi + üst kapak
        a=(PX-x)/w; b=(PY-y)/w; e=k['gen']/2/w; z-=(.12 if inc else .175)*np.exp(-(a/(e*1.35))**2-((b+.01)/.175)**2); r2=(a/(e*1.12))**2+(b/(e*.80))**2; z+=(.10 if inc else .105)*np.exp(-r2*1.5); z+=.020*g(b+.115-.09*a*a/e/e,.045)*np.exp(-(a/(e*1.05))**4)
    y0=ye-.10*w; t=np.clip((PY-y0)/(yn-y0),0,1.6); H=np.where(t<1,.07+.31*np.clip(t,0,1)**1.25,.38*ss(1+.17*w/(yn-y0),1.0,t))*ss(-.35,.12,(PY-y0)/(.25*w)); H=GB(H,.022*w/HP)    # burun sırtı, ucu ve altı
    ge=.125+.055*np.clip(t,0,1)**2-.02*inc; z+=k['burn']*H*np.exp(-(A/ge)**2.0); z+=k['burn']*(.10 if inc else .135)*np.exp(-((A-.175+.025*inc)/.085)**2-(v(yn+.035*w)/.095)**2)  # kanatlar
    z+=(.10 if inc else .115)*np.exp(-((A-.60)/.27)**2-(v(ye+.42*w)/.24)**2)                                              # elmacık
    z-=.05*np.exp(-((A-.62)/.22)**2-(v(ym+.02*w)/.26)**2)*(not k['sakal'] or c=='yigit')                                      # yanak altı
    z+=.13*np.exp(-(X/.44)**2-(v(ym-.02*w)/.33)**2)                                                               # ağız çevresi
    if k['dud']:
        d=k['dud']/w; m=np.exp(-(X/d)**4); kv=.03*(X/d)**2; cu=.045*(X/d)**2-.018*np.exp(-(X/(d*.3))**2); m=np.exp(-(X/(d*.95))**4)*(1-.35*(np.clip(abs(X)/d,0,1))**2); z+=m*(.042*g(v(ym)+.060-cu,.055)+.055*g(v(ym)-.075+kv,.062)-.040*g(v(ym)-cu*.5,.030))-.045*np.exp(-(X/(d*.8))**2)*g(v(ym)-.21,.07)
    z+=.12*np.exp(-(X/.30)**2-(v(yc-.10*w)/.17)**2)                                                                 # çene ucu
    if c=='suikast': z+=.07*np.exp(-(X/.16)**2)*ss(yn-60,yn+20,PY)*ss(yc,ym,PY)                                              # maskenin sırtı
    return z*w/512
ax_=lambda k:np.interp(PY,[e[0] for e in k['eks']],[e[1] for e in k['eks']])
def yap(c):
    k=K[c]; ag0=derin.ag
    def ag(cc):
        p,n,I,(bx,by,br),J,W=ag0(cc)
        if cc=='yigit': r=lambda f,q:np.fromfile('ytex/Kurt.'+f,'f4').reshape(-1,q); J,W=r('j4.bin',4),r('w4.bin',4)
        return p,n,I,(bx+((X0+W0/2)/512-1)*br,by+(1-(Y0+W0/2)/512)*br,br*W0/1024),J,W
    derin.ag=ag; p,n,I,_,J,W,Z,T,L=derin.raster(c,S); derin.ag=ag0; br=ag0(c)[3][2]; bx,by=ag0(c)[3][:2]; Z=Z/br; ok=Z>-8; ok=ndi.binary_erosion(ok,iterations=2)
    # 1) bölge
    cx,cy,hx,h1,h2,ge=k['alan']; q=(PY-cy)/np.where(PY<cy,h1,h2); hw=hx*(1+ge*np.clip(q,0,1)); D=((abs(PX-cx)/hw)**2.5+abs(q)**2.5<1)&ok; D=ndi.binary_opening(D,iterations=3); l,_n=ndi.label(D); D=l==l[int((cy-Y0)/HP),int((cx-X0)/HP)]; D=ndi.binary_fill_holes(D)
    # 2) çevredeki yüzey (sınır koşulu), hafif yumuşak
    Zf=Z.copy(); i=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); Zf=Zf[i[0],i[1]]; bnd=GB(Zf,2.2)
    zs=yontu(c,k)
    if k.get('kes'): # yüzün önünde duran kumaş bölge dışında kalır
        o_=np.median((Zf-zs)[D&(abs(PY-k['burun'][1])<.5*k['w'])&(abs(PX-ax_(k))<.45*k['w'])]); D&=GB(Zf-zs-o_,1)<k['kes']; D=ndi.binary_opening(D,iterations=4); l,_n=ndi.label(D); D=l==l[int((cy-Y0)/HP),int((cx-X0)/HP)]; D=ndi.binary_fill_holes(D); D=GB(D,3)>.5
    # sakal, bıyık: resimdeki kıl bölgesi kabarır, teller hafif iz bırakır
    im=cv2.imread('ytex/on.png' if c=='yigit' else f'm3d/views/{c}-yuz.png').astype('f4')/255; im=__import__('aywarp').resim(im) if c=='ayca' else im; mx=lambda a:cv2.remap(a,(PX-.5).astype('f4'),(PY-.5).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype('f8'); G_=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); ren=mx(cv2.GaussianBlur(im[...,2]-im[...,0],(0,0),4)); lu=mx(cv2.GaussianBlur(G_,(0,0),4)); w=k['w']
    if k['sakal']:
        ten=ss(.10,.17,ren)*ss(.16,.28,lu) if c!='saman' else ss(.10,.17,ren); alt=ss(k['burun'][1]+.03*w,k['burun'][1]+.22*w,PY); ag_=np.exp(-(((PX-k['agiz'][0])/(k['dud']*1.05))**2+((PY-k['agiz'][1])/(.12*w))**2)**2); km=GB((1-ten)*alt*(1-ag_),5); km=km*D
        tel=mx(G_-cv2.GaussianBlur(G_,(0,0),7)); tel=np.clip(tel/ (abs(tel[D]).mean()*3+1e-6),-1,1); uz=ss(k['agiz'][1],k['cene']+.6*w,PY); zs+=(k['sakal']*(1+.5*uz)*GB(km,3)+(.022 if c!='yigit' else .006)*km*GB(tel,2.2)*2)*w/512
    # 3) Perdelenmiş Poisson: iç biçim yontudan, sınır eski yüzeyden; yüz eski yüzün eğimini ve yerini korur, çeneden aşağısı eski sakala yaslanır
    dis=ndi.distance_transform_edt(D); w=k['w']; yz=D&(PY>k['goz'][0][1]-.5*w)&(PY<k['agiz'][1]+.2*w)&(abs(PX-k['agiz'][0])<.6*w); f_=GB(Zf,4)-GB(zs,4); A_=np.stack([np.ones(yz.sum()),(PY[yz]-cy)/w],1); co,*_=np.linalg.lstsq(A_,f_[yz],rcond=None); eg=np.clip(co[1],-.02,k.get('egim',.10)); zt=zs+f_[yz].mean()+eg*((PY-PY[yz].mean())/w)+k.get('ileri',.03)
    alt=ss(k['agiz'][1]+.05*w,k['cene']+k.get('ak',.75)*w,PY)*(1 if k['sakal'] and c!='yigit' else 0); zt=zt*(1-alt)+(GB(Zf,3)+.03+(zs-GB(zs,8)))*alt; lam=k.get('lam',.004)*ss(6,34,dis)
    idx=np.full((S,S),-1); ys,xs=np.nonzero(D); N=len(ys); idx[ys,xs]=np.arange(N); lap=ndi.laplace(zt); la=lam[ys,xs]; b=lap[ys,xs]-la*zt[ys,xs]; R=[np.arange(N)];Cc=[np.arange(N)];V=[-4.-la]
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        j=idx[ys+dy,xs+dx]; m=j>=0; R.append(np.nonzero(m)[0]); Cc.append(j[m]); V.append(np.ones(m.sum())); b[~m]-=bnd[ys+dy,xs+dx][~m]
    sol=spsolve(coo_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(Cc))),shape=(N,N)).tocsr(),b); z=bnd.copy(); z[ys,xs]=sol+.004
    # 4) eski ağ: tamamı içeride kalan üçgenler çıkar; kenarı kesen üçgenlerin içerideki köşeleri yeni yüzeyin hemen arkasına itilir
    qx=((p[:,0]-bx)/br*.5+.5)*1024; qy=(.5-(p[:,1]-by)/br*.5)*1024; gx=((qx-X0)/HP).astype(int); gy=((qy-Y0)/HP).astype(int); inn=(gx>=1)&(gx<S-1)&(gy>=1)&(gy<S-1); De=ndi.binary_erosion(D,iterations=k.get('ic',3)); vi=np.zeros(len(p),bool); ust=k.get('ust',.5); vi[inn]=De[gy[inn],gx[inn]]&(p[inn,2]/br>np.minimum(z,Zf)[gy[inn],gx[inn]]-.35)&(p[inn,2]/br<np.maximum(z,Zf)[gy[inn],gx[inn]]+ust); cik=vi[I].all(1)
    P2=p.copy(); ii=np.nonzero(vi)[0]; zy=(z[gy[ii],gx[ii]]-.02)*br; P2[ii,2]=np.minimum(P2[ii,2],zy); kal=np.zeros_like(D)
    # 5) ağ: düzgün ızgara
    st=k.get('adim',10.5 if c!='yigit' else 19)/HP; ny,nx=int(S/st),int(S/st); gy_,gx_=np.meshgrid(np.arange(ny)*st+.5,np.arange(nx)*st+.5,indexing='ij'); sm=lambda a,o=1:ndi.map_coordinates(a,[gy_,gx_],order=o,mode='nearest'); Dg=sm(D.astype(float))>.5
    # kenar köşeleri bölge sınırına çekilir
    dis=ndi.distance_transform_edt(D)-ndi.distance_transform_edt(~D); dg=sm(dis); gdy,gdx=np.gradient(GB(dis,1.5)); near=(abs(dg)<st*.72); ky=gy_-np.where(near,dg*sm(gdy),0); kx=gx_-np.where(near,dg*sm(gdx),0); iç=(dg>0)|near
    zn=GB(np.where(D,z,Zf),.8); s2=lambda a,o=1:ndi.map_coordinates(a,[ky,kx],order=o,mode='nearest'); zv=s2(zn); dzy,dzx=np.gradient(zn,HP/512.); nn=np.stack([-s2(dzx),s2(dzy),np.ones_like(zv)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    # sınırda eski normalle yumuşak geçiş
    On=np.zeros((S,S,3)); tt=np.maximum(T,0); On=(n[I[tt]]*L[...,None]).sum(2); On/=np.maximum(np.linalg.norm(On,axis=-1,keepdims=True),1e-6); bs=1-ss(0,14,s2(dis)); on=np.stack([s2(GB(On[...,i],1.5)) for i in range(3)],-1); nn=nn+(on-nn)*(bs*.85)[...,None]; nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    F=[]; id_=np.full((ny,nx),-1); 
    for a in range(ny-1):
        for e in range(nx-1):
            if iç[a:a+2,e:e+2].all() and (dg[a:a+2,e:e+2]>-st*.3).sum()>=3: F+= [(a,e,a+1,e,a,e+1),(a,e+1,a+1,e,a+1,e+1)] if (a+e)%2 else [(a,e,a+1,e,a+1,e+1),(a,e,a+1,e+1,a,e+1)]
    F=np.array(F).reshape(-1,3,2); fl=F[...,0]*nx+F[...,1]; u,inv=np.unique(fl,return_inverse=True); tri=inv.reshape(-1,3); a,e=u//nx,u%nx; Y=ky[a,e]; Xx=kx[a,e]; px=X0+Xx*HP; py=Y0+Y*HP; V=np.stack([(px/512-1)*br+bx,(1-py/512)*br+by,zv[a,e]*br],1); NN=nn[a,e]
    # etek: kenardan geriye inen dar şerit; yandan bakınca eski ağla arada boşluk kalmaz
    E=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]); hv={(a_,b_) for a_,b_ in E}; E=np.array([(a_,b_) for a_,b_ in E if (b_,a_) not in hv]); eu,ei=np.unique(E,return_inverse=True); ei=ei.reshape(-1,2)+len(V); sg=V[eu]-[0,0,k.get('etek',.16)*br]; V=np.vstack([V,sg]); NN=np.vstack([NN,NN[eu]]); Y=np.concatenate([Y,Y[eu]]); Xx=np.concatenate([Xx,Xx[eu]]); tri=np.vstack([tri,np.stack([E[:,1],E[:,0],ei[:,0]],1),np.stack([E[:,1],ei[:,0],ei[:,1]],1)])
    iy=np.clip(Y.astype(int),0,S-1); ix=np.clip(Xx.astype(int),0,S-1); t=T[iy,ix]; i2=ndi.distance_transform_edt(T<0,return_distances=False,return_indices=True); bos=t<0; t=np.where(bos,T[i2[0][iy,ix],i2[1][iy,ix]],t); lb=np.where(bos[:,None],1/3,L[iy,ix]); nb=int(J.max())+1; WW=np.zeros((len(V),nb))
    for q_ in range(3):
        for r_ in range(4): np.add.at(WW,(np.arange(len(V)),J[I[t,q_],r_].astype(int)),W[I[t,q_],r_]*lb[:,q_])
    jj=np.argsort(-WW,1)[:,:4]; ww=np.take_along_axis(WW,jj,1); ww/=ww.sum(1,keepdims=True)
    np.savez(f'yz3/{c}.pat.npz',V=V,N=NN,F=tri,J=jj,W=ww,cik=np.nonzero(cik)[0],P2=P2,vi=vi,D=D,kal=kal,z=z,px=px,py=py); print(c,'köşe',len(V),'üçgen',len(tri),'çıkan eski',cik.sum(),'öne gelen en çok cm',round(float((z-Zf)[D].max()*br*({'yigit':1}.get(c,1.95))*100),1),'geri',round(float((z-Zf)[D].min()*br*({'yigit':1}.get(c,1.95))*100),1)); return P2,I,V,tri,cik,n,NN
if __name__=='__main__':
    import kil; o=[]
    for c in sys.argv[2:] or K:
        p,I,V,F,cik,n0,n1=yap(c); q=np.concatenate([p,V]); J=np.concatenate([I[~cik],F+len(p)]); m=kil.oku(c); o.append(np.vstack([kil.ciz(q,J,m[2],m[3],a,420,np.concatenate([n0,n1])) for a in (0,-40,-90)]))
    cv2.imwrite(sys.argv[1] if len(sys.argv)>1 else 'kil1.png',(np.hstack(o)*255).astype('u1'))
