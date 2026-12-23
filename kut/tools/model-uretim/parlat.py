"""parlat.py <ad>: hazır kahraman modelinin YALNIZ dokularını iyileştirir (ağ, iskelet, hareket, renk düzeni aynı kalır).
1) ön/arka görselin yanda birleştiği dikiş üç boyutta yedirilir, yandaki yatay sürülme silinir
2) kürk bölgelerine yüzeyde aşağı akan gerçek tel dokusu işlenir (üç boyutlu gürültü + akış boyunca toplama)
3) renkten kabartma çıkarılır; deri, kumaş, ten, metal, kürk ve saça ayrı pürüzlülük verilir
Çıktı: yuz/<ad>-{color,normal,orm,kurk}.png"""
import sys, pickle
from dokulib import *
from scipy import ndimage as ndi
c=sys.argv[1]; M=pickle.load(open(f'yuz/{c}.pkl','rb')); m=M['m']; T=m.shape[0]; P=M['P'][m]; N=M['N'][m]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
A=oku(f'tex/{c}0.png')[m]; NM=oku(f'tex/{c}1.png')*2-1; O=cv2.resize(oku(f'tex/{c}2.png'),(T,T),interpolation=cv2.INTER_CUBIC)[m]
# --- üç boyutlu ızgara bulanıklığı ---
G=256; lo=P.min(0)-.05; dim=np.ceil((P.max(0)+.05-lo)*G).astype(int); g=(P-lo)*G; gf=np.ravel_multi_index(tuple(g.astype(int).T),dim)
def vb(val,w,s):
    """w ağırlıklı val'in yüzey komşuluğundaki ortalaması ve toplam ağırlık"""
    W=np.zeros(dim,'f4'); W=np.bincount(gf,w,W.size).reshape(dim).astype('f4'); W=ndi.gaussian_filter(W,s*G); wo=ndi.map_coordinates(W,g.T-.5,order=1); o=np.zeros_like(val)
    for k in range(val.shape[1]): B=np.zeros(dim,'f4'); B=np.bincount(gf,w*val[:,k],B.size).reshape(dim).astype('f4'); o[:,k]=ndi.map_coordinates(ndi.gaussian_filter(B,s*G),g.T-.5,order=1)/np.maximum(wo,1e-6)
    return o,wo
nz=N[:,2]; lum=lambda a:a@np.array([.3,.59,.11],'f4')
# 1) dikiş: iki yanın düşük frekanslı rengi ortada buluşur
one=np.ones(len(P),'f4'); yatay=ss(.35,.75,abs(N[:,0])) # yalnız sağa/sola bakan yüzeyler (çene altı, omuz üstü değil)
for s,k in ((.028,.8),(.012,.7)):
    f,wf=vb(A,(nz>.0).astype('f4'),s); b,wb=vb(A,(nz<=.0).astype('f4'),s); d=.5*(b-f); ok=np.clip(np.minimum(wf,wb)/np.maximum(wf+wb,1e-6)*5,0,1); w=(1-ss(0,.8,abs(nz)))*ok*k*yatay; A=np.clip(A+(d*np.where(nz>0,1,-1)[:,None])*w[:,None],0,1)
yan=(1-ss(.1,.36,abs(nz)))*yatay; L1,_=vb(A,one,.0045); A=A+(L1-A)*(yan*.72)[:,None]
if c in('barbar','demir'): # sakalın içine sızmış ten rengi: çevredeki kılın rengiyle örtülür
    ku=(P[:,1]>.84)&(P[:,1]<.879)&(abs(P[:,0])<.05)&(P[:,2]>0); kil,_=vb(A,(ku&(lum(A)<.24)).astype('f4')+1e-5,.012); w=(ku*ss(.2,.3,lum(A)))[:,None]; w=np.clip(vb(w.astype('f4'),one,.003)[0]*1.6,0,1)*ku[:,None]; A=A+(kil-A)*w
low,_=vb(A,one,.012); mx,mn=low.max(1),low.min(1); sat=(mx-mn)/np.maximum(mx,1e-3); l=lum(low); y=P[:,1]; ax=abs(P[:,0]); r,gr,bl=low.T; soguk=bl>r*.98
# 2) bölgeler (boy oranıyla)
if c=='barbar': K=(y>.7)&(y<.945)&(sat<.47)&(l>.2)&~((l>.5)&(sat>.36)&(P[:,2]>-.01))&((ax>.045)|(P[:,2]<0)); K|=(y>.17)&(y<.25)&(sat<.5)&(l>.14)
elif c=='saman': K=(y>.6)&(y<.905)&(sat<.24)&(l>.26)&~((ax<.062)&(P[:,2]>0))&(ax<.17)
elif c=='ayca': K=(y>.735)&(y<.925)&(ax>.05)&(l>.2)&(((sat<.2)&(l>.33))|((bl>gr*1.15)&(r>gr)))&(ax>.066-.02*(P[:,2]<0))
elif c=='demir': K=(y>.73)&(y<.935)&(sat<.5)&(l>.36)&~soguk&((ax>.075)|((P[:,2]<-.02)&(y<.87)))
else: K=np.zeros(len(P),bool)
if K.any(): kf,_=vb(K[:,None].astype('f4'),one,.013); kurk=ss(.42,.66,kf[:,0])
else: kurk=np.zeros(len(P),'f4')
ten=np.zeros(len(P),'f4'); q=(r>gr*1.12)&(gr>bl*1.05)&(l>.3)&(sat>.22)&(sat<.62)
yuzB={'barbar':(.86,.95,.045),'saman':(.84,.93,.05),'ayca':(.8,.97,.05),'demir':(.86,.94,.05),'suikast':(2,2,0)}[c]
ten=np.where(q&(((y>yuzB[0])&(y<yuzB[1])&(ax<yuzB[2])&(nz>0))|((c=='barbar')&(y>.55)&(y<.87))|((ax>.17)&(y>.36)&(y<.56))),1.,0.); ten=ss(.4,.7,vb(ten[:,None].astype('f4'),one,.004)[0][:,0])*(1-kurk)
sac=((l<.2)&(sat<.6)&(y>.74)&(ax<.1)&(c in('barbar','ayca','demir'))).astype('f4')*(1-kurk)*(1-ten)
metal0=O[:,2].copy(); sakal=(y>.8)&(y<.93)&(ax<.075)&(P[:,2]>0)&(ten<.5)&(c in('barbar','saman','demir')); metal0[sakal]=0; metal=np.clip(metal0*1.5,0,.86)*(1-kurk)*(1-ten)
# 3) üç boyutlu gürültü ve akış
rng=np.random.default_rng(7)
def gur(f,seed): # yüzeye bağlı değer gürültüsü: adalar arasında kesintisiz
    q=P*f; i=np.floor(q).astype(np.int64); t=(q-i).astype('f4'); t=t*t*(3-2*t); o=0
    for a in range(8):
        e=np.array([a&1,a>>1&1,a>>2&1]); h=(i+e)@np.array([73856093,19349663,83492791])+seed*7919; h=(h^(h>>13))*1274126177; v=((h^(h>>16))&0xffff)/65535.; w=np.prod(np.where(e,t,1-t),1); o=o+v*w
    return o.astype('f4')
img=lambda v:(lambda o:(o.__setitem__(m,v),o)[1])(np.zeros((T,T)+v.shape[1:],'f4'))
K1=m.astype('f4'); YY,XX=np.nonzero(m)
def lic(v,D,n,st,kk):
    """v'yi D (doku pikseli/adım) boyunca toplar; ada dışına çıkan adım sayılmaz. Yalnız kk pikselleri"""
    I=img(v); Dm=img(D); s=np.nonzero(kk)[0]; q=len(s); W=2048; pd=(-q)%W; ac=v[s].copy(); w=np.ones(q,'f4')
    def mp(J,X): X=np.concatenate([X,np.zeros((pd,2),'f4')]).reshape(-1,W,2); o=cv2.remap(J,X[...,0],X[...,1],cv2.INTER_LINEAR); return o.reshape(-1,*o.shape[2:])[:q]
    for sg in (1,-1):
        X=np.stack([XX[s],YY[s]],1).astype('f4'); d=D[s]*sg; al=np.ones(q,'f4')
        for k in range(n):
            X=X+d*st; al=al*(mp(K1,X)>.99); ac+=mp(I,X)*al; w+=al
            if k%2: nd=Dm[np.clip(X[:,1],0,T-1).astype(int),np.clip(X[:,0],0,T-1).astype(int)]*sg; d=np.where((al>0)[:,None],nd,d)
    o=np.zeros(len(v),'f4'); o[s]=ac/w; return o
Uu,Vv=M['U'][m],M['V'][m]; px=np.sqrt(np.maximum(np.linalg.norm(np.cross(Uu,Vv),axis=1),1e-14)); print(c,'piksel boyu mm',np.median(px)*M['h']*1000)
def yon(w3): # yüzeye izdüşüm -> doku yönü (piksel, birim)
    t=w3-N*(w3*N).sum(1,keepdims=True); a=(Uu*Uu).sum(1); b=(Uu*Vv).sum(1); e=(Vv*Vv).sum(1); p1=(t*Uu).sum(1); p2=(t*Vv).sum(1); D=np.maximum(a*e-b*b,1e-16); d=np.stack([(p1*e-p2*b)/D,(p2*a-p1*b)/D],1); return (d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9)).astype('f4')
col=A.copy(); H=np.zeros(len(P),'f4') # H: kabartma yüksekliği
sig=lambda v,mm=None:(v-v[mm].mean())/(v[mm].std()+1e-6)
if K.any():
    dag=np.stack([gur(26,1)-.5,gur(26,2)-.5,gur(26,3)-.5],1)*1.5; w3=np.array([0,-1,0])+np.stack([np.sign(P[:,0])*.35*np.clip(ax*8,0,1),0*y,0*y],1)+dag; D=yon(w3); kk=kurk>.02
    ince=sig(lic(gur(620,4),D,14,1.1,kk),kk); tut=sig(lic(gur(150,5),D,14,2.,kk),kk); buyuk=sig(lic(gur(60,6),D,14,2.8,kk),kk)
    st=np.clip(.55*ince+.62*tut+.42*buyuk,-2.2,2.2); f=np.clip(1+.2*st,.42,1.6)
    det=np.clip(lum(A)/np.maximum(lum(low),.03),.55,1.5)[:,None]; b=low*det**.75; F=b*f[:,None]; F=F+(F.mean(1,keepdims=True)-F)*(.12*np.clip(st,0,2)/2)[:,None]
    col=col+(F-col)*kurk[:,None]; H+=kurk*(.9*ince+1.3*tut)*.5
# renkten kabartma (kürk dışı): iki ölçekte ada içi fark
Lm=img(lum(A)); K1=m.astype('f4'); bl2=lambda s:cv2.GaussianBlur(Lm,(0,0),s)/np.maximum(cv2.GaussianBlur(K1,(0,0),s),1e-3)
bnd=(bl2(.9)-bl2(3.2))[m]; geni=(bl2(3.2)-bl2(11))[m]; H+=(1-kurk)*(1-.65*ten)*(1-.8*yan)*(np.clip(bnd*16,-2,2)+np.clip(geni*7,-1.6,1.6))
# ince yüzey: deri tanesi / dokuma / gözenek
deri=np.clip(1-kurk-ten-metal*1.2-sac,0,1); kum=deri*((sat>.55)&(l<.62)|(soguk)).astype('f4'); deri=deri-kum
tane=abs(gur(330,11)-.5)*2; do=np.sin(P[:,1]*M['h']*2100+N[:,0])*np.sin((P[:,0]*N[:,2]-P[:,2]*N[:,0])*M['h']*2100); goz=gur(700,12)-.5; yip=gur(90,14)-.5
H+=deri*(tane-.4)*.55+kum*do*.30+ten*goz*.5
if sac.any():
    kk=sac>.3; D=yon(np.array([0,-1,0])+np.stack([gur(18,21)-.5,0*y,gur(18,22)-.5],1)*.8); tel=sig(lic(gur(560,23),D,16,1.2,kk),kk); bk=sig(lic(gur(130,24),D,16,2.,kk),kk); st=np.clip(.6*tel+.6*bk,-2,2); col=col*(1+sac[:,None]*(.26*st)[:,None])+sac[:,None]*.016*np.clip(st,0,2)[:,None]*np.array([1,.86,.75]); H+=sac*.55*st
col=col*(1+(deri*(.10*(tane-.4)+.16*yip)+kum*(.05*do+.12*yip)+ten*.05*goz)[:,None])
# siyaha gömülen çukurlar açılır, renk biraz canlanır, yerel karşıtlık
Lc=lum(col); lift=np.where(sac>.3,.012,.03); col=col+(lift*np.exp(-Lc/.05))[:,None]*(.5+.5*low/np.maximum(l,.05)[:,None]).clip(0,1.6)
l2=bl2(18)[m]; col=col*(1+.22*np.clip((lum(A)-l2)/np.maximum(l2,.12),-.7,.7)*(1-yan)*(1-kurk*.6))[:,None]; gri=lum(col)[:,None]; col=np.clip(gri+(col-gri)*1.06,0,1)
rough=.985*kurk+.56*ten+.74*sac+deri*(.66-.2*np.clip(bnd*8,-.5,.6)+.14*yip)+kum*(.88+.06*yip)+0; ms=np.clip(metal/.6,0,1); rough=rough*(1-ms)+ms*(.36+.5*(yip+.1)*.5-.12*np.clip(bnd*8,-.5,.5)); rough=np.where(sakal,np.maximum(rough,.82),rough); rough=np.where(kurk>.5,rough,np.minimum(rough,.89)); rough=np.clip(rough,.26,.985)
oyuk=np.clip(1+.55*np.minimum(np.clip(geni*7,-1,0)+np.clip(bnd*7,-1,0)*.6,0),.45,1); ao=np.clip(O[:,0],0,1)*oyuk
if K.any(): ao=ao*(1-kurk*.32*np.clip(-st if len(st)==len(kurk) and not sac.any() else -(.6*tut),0,1.6)/1.6)
# normal: eski kabartma + H'nin yüzey türevi (doku düzleminde)
def doldur(v):
    I=img(v); i=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True); return I[i[0],i[1]]
HF=doldur(H); gx=cv2.Sobel(HF,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(HF,cv2.CV_32F,0,1,ksize=3)/8; k=.42; nx=NM[...,0]*1.15-k*gx; ny=NM[...,1]*1.15+k*gy*np.sign(1); nzz=np.maximum(NM[...,2],.2); nn=np.stack([nx,ny,nzz],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
yaz(f'yuz/{c}-color.png',doldur(col.astype('f4'))); yaz(f'yuz/{c}-normal.png',nn*.5+.5); yaz(f'yuz/{c}-orm.png',doldur(np.stack([ao,rough,metal],1).astype('f4'))); np.save(f'yuz/{c}-kurk.npy',img(kurk).astype('f2'))
sinif=np.stack([kurk+metal*.6,ten+sac*.5+metal*.6,kum+deri*.35+metal*.6],1)
yaz(f'yuz/{c}-p.png',np.concatenate([bak(M,img(x.astype('f4')),620) for x in (oku(f'tex/{c}0.png')[m],col,sinif)],0))
