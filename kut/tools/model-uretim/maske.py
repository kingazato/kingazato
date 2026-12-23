"""maske.py: Ayça'nın mor-gümüş yüz maskesi. Yüzey yz3/ayca.pat.npz içindeki yontulmuş yüzden (üstüne pay eklenir), süs tek yarıda çizilip aynalanır.
Çıktı: maske/{p,n,uv,i}.bin + maske/{renk,normal,orm}.png  (maskeyap.mjs okur). Ölçüler yüz resmi pikseli (1024), orta çizgi x=538."""
import numpy as np, cv2, derin, os
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator, splprep, splev
from scipy.spatial import Delaunay
from yont import X0,Y0,HP,S,W0
AX=538.; os.makedirs('maske',exist_ok=True); GB=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def egri(P,n=200,kapali=False): # noktalardan geçen yumuşak eğri
    P=np.array(P,float); t,_=splprep(P.T,s=0,per=kapali,k=3); return np.stack(splev(np.linspace(0,1,n),t),1)
# --- biçim: dış çizgi (sağ yarı) ve göz oyuğu; u = orta çizgiden uzaklık
ust=egri([(0,206),(34,200),(84,200),(136,224),(184,250),(236,246),(274,214)],90); yan=egri([(274,214),(268,288),(248,350),(236,420),(229,500),(214,588),(180,672),(124,742),(62,784),(0,798)],150); DIS=np.vstack([ust,yan[1:]])
GOZ=(97,416); th=np.linspace(0,2*np.pi,96,endpoint=False); gx=60*np.cos(th); gy=np.where(np.sin(th)<0,27,19)*np.sin(th)*(1-.10*np.cos(th)); a=np.radians(-9); GZ=np.stack([GOZ[0]+gx*np.cos(a)-gy*np.sin(a)+5*np.clip(np.cos(th),0,1)**6,GOZ[1]+gx*np.sin(a)+gy*np.cos(a)-5*np.clip(np.cos(th),0,1)**6],1)
# --- doku düzlemi: kutu merkezi (538,506), yarıçap 292
CX,CY,R=538.,500.,306.; T=2048; k=T/(2*R); uv=lambda P:np.stack([(P[...,0]*k),((P[...,1]-(CY-R))*k)],-1) # u ekseni 0'dan başlar
H=T//2; bos=lambda:np.zeros((T,H),np.uint8); q4=lambda P:np.round(uv(np.asarray(P,float))*16).astype(np.int32)
def dol(P): m=bos(); cv2.fillPoly(m,[q4(P)],255,cv2.LINE_AA,4); return m/255.
def tel(P,w0,w1=None,n=160,orta=None): # incelip kalınlaşan tel (yarı kalınlık, yüz pikseli)
    m=bos(); P=egri(P,n) if len(P)>3 else np.array(P,float); w1=w0 if w1 is None else w1
    for i,p in enumerate(P):
        t=i/(len(P)-1); w=w0+(w1-w0)*t if orta is None else w0+(orta-w0)*np.sin(np.pi*t); cv2.circle(m,tuple(q4(p)),max(1,int(w*k*16)),255,-1,cv2.LINE_AA,4)
    return m/255.
def sarmal(c,r,a0,tur,w0,w1,yon=1): # içe kıvrılan dal
    t=np.linspace(0,1,170); q=a0+yon*tur*2*np.pi*t; rr=r*(1-t)**1.0+.8; return tel_ham(np.stack([c[0]+rr*np.cos(q),c[1]+rr*np.sin(q)],1),w0,w1)
def tel_ham(P,w0,w1):
    m=bos(); n=len(P)
    for i,p in enumerate(P): cv2.circle(m,tuple(q4(p)),max(1,int((w0+(w1-w0)*i/(n-1))*k*16)),255,-1,cv2.LINE_AA,4)
    return m/255.
def nokta(x,y,rx,ry=None): m=bos(); t=np.linspace(0,2*np.pi,60); return dol(np.stack([x+rx*np.cos(t),y+(ry or rx)*np.sin(t)],1))
def damla(x,y,rx,ry): t=np.linspace(0,2*np.pi,90); return dol(np.stack([x+rx*np.sin(t)*np.sin(t/2)**1.5,y-ry*np.cos(t)],1))
J=np.maximum
iç=dol(np.vstack([DIS,[(0,798),(0,206)]])); goz=dol(GZ); disd=ndi.distance_transform_edt(np.pad(iç,((0,0),(H,0)),mode='symmetric')>.5)[:,H:]/k; gzd=ndi.distance_transform_edt(goz<.5)/k
kenar=ss(7.4,6.2,disd)*(iç>0); gkenar=ss(6.6,5.6,gzd)
# hilal: iki dairenin farkı, uçları yukarı
YY,XX=np.mgrid[0:T,0:H]; U=XX/k; V=YY/k+CY-R
hil=ss(1,-1,np.hypot(U,V-291)-31)*ss(-1,1,np.hypot(U,V-277)-27)
gum=J.reduce([kenar,gkenar,hil,
 tel([(17,352),(48,346),(96,338),(150,322),(198,300),(236,270)],1.6,orta=4.6),                 # kaş
 tel([(168,352),(192,338),(214,318),(226,298)],.9,orta=2.4),
 sarmal((168,290),17,2.4,1.35,2.6,1.0,1),tel([(152,302),(128,306),(100,300),(76,284),(58,282)],2.4,.8),sarmal((70,296),12,-1.9,1.2,1.9,.8,-1),
 tel([(0,330),(0,352),(0,376)],1.8,1.0),tel([(7,336),(13,350),(9,366),(0,384)],1.4,.8),
 tel([(158,398),(172,432),(170,470),(150,506),(122,530)],1.0,orta=3.2),sarmal((124,510),20,1.6,1.45,2.7,1.0,1),    # yanak dalı
 tel([(170,470),(186,502),(186,540),(168,574),(146,590)],1.6,orta=3.0),sarmal((148,574),16,1.7,1.35,2.4,.9,1),
 tel([(168,574),(160,614),(134,656),(104,684)],2.2,.8),sarmal((124,640),13,.9,1.25,2.0,.8,-1),
 tel([(0,250),(0,236),(0,222)],1.0,1.9),tel([(16,262),(24,244),(26,226)],1.6,.8),tel([(36,268),(52,248),(74,236),(100,236)],2.2,.8),sarmal((102,246),10,-1.6,1.2,1.7,.8,1),
 tel([(0,742),(16,730),(36,728),(52,738)],1.8,.8),tel([(0,716),(8,726),(0,742)],1.5,1.2),
 nokta(97,453,2.7),nokta(78,451,2.1),nokta(116,452,2.1),nokta(62,447,1.5),nokta(134,446,1.5)]+[nokta(192+4*i,404+20*i*.9,1.8-.25*i) for i in range(3)])*iç*(goz<.5)
tas=J.reduce([damla(0,323,6.5,12),nokta(97,470,4.2,7),nokta(0,753,4.2,5.5)])*iç; yuva=np.clip(ndi.grey_dilation(tas,size=(15,15))-tas,0,1); gum=J(gum*(1-tas),yuva)
# dudak: kapalı, küçük ve dolgun
ustd=egri([(0,626),(10,620),(24,625),(44,636),(60,643)],60); ort=egri([(60,643),(40,643.5),(18,642),(0,645)],60); altd=egri([(60,643),(44,655),(22,666),(0,668)],60)
dudU=dol(np.vstack([ustd,ort])); dudA=dol(np.vstack([ort[::-1],altd])); dud=np.clip(J(dudU,dudA),0,1); cizgi=tel([(0,645),(18,642.3),(40,643.6),(61,642)],1.3,.7)
ay=lambda m:np.concatenate([m[:,::-1],m],1)  # aynala: iki yan birebir aynı
gum,tas,dud,cizgi,iç2,goz2,gzd2,disd2=map(ay,(gum,tas,dud,cizgi,iç,goz,gzd,disd)); YY,XX=np.mgrid[0:T,0:T]; U=abs(XX-T/2)/k; V=YY/k+CY-R; rng=np.random.default_rng(3)
# --- renk (sRGB)
mor=np.array([.365,.115,.385]); koyu=np.array([.165,.048,.185]); acik=np.array([.62,.29,.62]); c=np.zeros((T,T,3))+mor
c+=(acik-c)*(.75*np.exp(-(U/70)**2-((V-470)/170)**2)+.55*np.exp(-((U-112)/62)**2-((V-500)/62)**2)).clip(0,.85)[...,None]; c+=(koyu-c)*(np.clip(ss(110,235,U)*.55+ss(660,790,V)*.45+ss(300,235,V)*.35,0,.8))[...,None]
far=np.exp(-np.maximum(gzd2-5,0)/17)*ss(478,430,V); c+=(np.array([.075,.02,.125])-c)*(.80*far)[...,None]                      # göz çevresi koyu far
n=GB(rng.standard_normal((T,T)),2); n/=n.std(); c*=(1+.022*n)[...,None]
des=(np.sin((U+V)*2*np.pi/21)*np.sin((U-V)*2*np.pi/21)); des=ss(.80,.94,abs(des))*(1-far); c+=.045*des[...,None]*np.array([1,.8,1.1]) # ince kumaş deseni
gol=GB(gum,9); c*=(1-.34*np.clip(gol*1.4,0,1)*(1-gum))[...,None]                                                                    # telin altındaki gölge
dr=np.array([.60,.10,.34]); dc=dr*(1+.30*np.exp(-((V-656)/6)**2-(U/30)**2)-.25*ss(645,626,V))[...,None]; c+=(dc-c)*dud[...,None]; c*=(1-.75*cizgi)[...,None]
s=np.array([.83,.81,.90])*(1+.03*n)[...,None]; c+=(s-c)*gum[...,None]
ty=np.array([.98,.40,.74]); c+=(ty*(.72+.5*np.clip(GB(tas,6)-.35,0,1))[...,None]-c)*tas[...,None]
# --- kabartma ve parlaklık
h=2.6*GB(gum,2.2)+1.5*GB(gum,5)+4.2*np.sqrt(np.clip(GB(tas,7),0,1))+3.2*GB(dud,14)-1.8*GB(cizgi,3)+.10*GB(des,2)+.03*n; h=h/k # yüz pikseli
dy,dx=np.gradient(h,1/k); N=np.stack([-dx*1.5,dy*1.5,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
met=.12+.83*gum-.12*np.clip(dud+tas,0,1); pur=.40-.12*gum-.12*dud-.28*tas+.05*des+.02*n
kay=lambda f,a,b:cv2.imwrite(f'maske/{f}.png',(cv2.resize(np.clip(a,0,1).astype('f4'),(b,b),interpolation=cv2.INTER_AREA)[...,::-1]*255+.5).astype('u1'))
kay('renk',c,1024); kay('normal',N*.5+.5,768); kay('orm',np.dstack([np.ones_like(met),pur,met]),512)
# --- yüzey: yontulmuş yüz + çevresindeki saç, üstüne pay
from yont import K; d=np.load('yz3/ayca.pat.npz'); bx,by,br=derin.ag('ayca')[3]; e=derin.ag
def ag2(cc,o=derin.ag): q=list(o(cc)); q[3]=(bx+((X0+W0/2)/512-1)*br,by+(1-(Y0+W0/2)/512)*br,br*W0/1024); return tuple(q)
derin.ag=ag2; *_,Z,Tt,L=derin.raster('ayca',S); derin.ag=e; Z=Z/br; ok=ndi.binary_erosion(Z>-8,iterations=2); i=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); Z=Z[i[0],i[1]]; D=d['D']; Z=np.where(D,d['z'],Z)
yy,xx=np.mgrid[0:S,0:S]+.5; PX=X0+xx*HP; PY=Y0+yy*HP; al=lambda a,x,y:ndi.map_coordinates(a,[(y-Y0)/HP-.5,(x-X0)/HP-.5],order=1,mode='nearest')
Zs=np.maximum(Z,al(Z,2*AX-PX,PY)) # iki yanın öndeki olanı: yüzey de simetrik
ic=GB(ndi.binary_dilation(abs(PX-AX)<206,iterations=1).astype(float),6); sac=GB(ndi.grey_dilation(Zs,size=(7,7)),5)   # saçın üstünden geçer
goz_=sum(np.exp(-((PX-AX-s*97)/72)**4-((PY-416)/38)**4) for s in(-1,1)); duz=GB(Zs,22/HP); yz=GB(Zs,3.2/HP)*(1-goz_)+np.maximum(duz,GB(Zs,3.2/HP))*goz_
zm=np.maximum(yz+.030,sac+.004)*ic+np.maximum(yz+.026,sac+.018)*(1-ic); zm=GB(zm,2.0); zm=np.maximum(zm,GB(ndi.grey_dilation(Zs,size=(3,3)),1)+.017); zm=GB(zm,1.2)
zm+=.040*ss(225,275,abs(PX-AX))*ss(330,250,PY) # şakak kanadı saçtan hafif ayrılır
# --- ağ: sınır noktaları + ızgara, Delaunay
def adimla(P,st,kap=False):
    P=np.vstack([P,P[:1]]) if kap else P; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(3,int(round(l[-1]/st))); t=np.linspace(0,l[-1],n+1); t=t[:-1] if kap else t; return np.stack([np.interp(t,l,P[:,j]) for j in(0,1)],1)
o1=adimla(ust,9); o2=adimla(yan,10); dr_=np.vstack([o1,o2[1:]]); g_=adimla(GZ,7,True); tam=np.vstack([dr_,(dr_*[-1,1])[::-1][1:-1]])
Cg=type('Cg',(),{'__init__':lambda o,P:setattr(o,'P',np.asarray(P,'f4').reshape(-1,1,2)),'contains_point':lambda o,q:cv2.pointPolygonTest(o.P,(float(q[0]),float(q[1])),False)>0}); pd=Cg(tam); pg=Cg(g_); G=[(u,v) for r,v in enumerate(np.arange(200,800,10.)) for u in np.arange(-270,271,10.)]; G=np.array([(u,v) for u,v in G if pd.contains_point((u,v)) and not pg.contains_point((abs(u),v))]); td=np.vstack([adimla(np.vstack([tam,tam[:1]]),2)]); tg=adimla(GZ,2,True); from scipy.spatial import cKDTree
G=G[(cKDTree(td).query(G)[0]>5.5)&(cKDTree(np.vstack([tg,tg*[-1,1]])).query(G)[0]>5)]; P=np.vstack([tam,g_,g_*[-1,1],G]); F=Delaunay(P).simplices; m=P[F].mean(1); F=F[[pd.contains_point(q) and not pg.contains_point((abs(q[0]),q[1])) for q in m]]
z=al(zm,P[:,0]+AX,P[:,1]); z=(z+al(zm,AX-P[:,0],P[:,1]))/2; e_=2.; dzx=(al(zm,P[:,0]+AX+e_,P[:,1])-al(zm,P[:,0]+AX-e_,P[:,1]))*512/(2*e_); dzy=(al(zm,P[:,0]+AX,P[:,1]+e_)-al(zm,P[:,0]+AX,P[:,1]-e_))*512/(2*e_); Nn=np.stack([-dzx,dzy,np.ones(len(P))],1); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
cr=(lambda a,b:a[:,0]*b[:,1]-a[:,1]*b[:,0])(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); F[cr>0]=F[cr>0][:,::-1]  # y aşağı baktığı için ön yüz saat yönü tersine
VV=[np.column_stack([P,z])]; NN=[Nn]; UV=[P]; FF=[F]; nb=len(P)
def duvar(ix,ince,der,ice,disa): # ince gümüş kenar, ardından içe dönen koyu astar (der: köşe başına derinlik)
    global nb; q=P[ix]; nx=np.roll(q,-1,0)-np.roll(q,1,0); no=np.stack([nx[:,1],-nx[:,0]],1)*disa; no/=np.linalg.norm(no,axis=1,keepdims=True); n3=np.column_stack([no[:,0],-no[:,1],np.full(len(q),.25)]); n3/=np.linalg.norm(n3,axis=1,keepdims=True); L_=len(ix); der=np.broadcast_to(der,L_); K_=np.broadcast_to([[0,300.]],(L_,2))
    H_=[(q,z[ix],q-no*2.5),(q,z[ix]-ince,q-no*3.5),(q,z[ix]-ince,K_),(q-no*(ice*np.clip(der/.02,0,1))[:,None],z[ix]-ince-der,K_)]
    for x,zz,u in H_: VV.append(np.column_stack([x,zz])); NN.append(n3); UV.append(np.column_stack([np.zeros(L_)+262,np.zeros(L_)+700]) if u is K_ else u)
    a=np.arange(L_); b=(a+1)%L_; A=np.vstack(VV); w=np.stack([A[:,0],-A[:,1],A[:,2]*512],1); NA=np.vstack(NN)
    for o in (0,2*L_):
        f=np.vstack([np.stack([a,b,a+L_],1),np.stack([b,b+L_,a+L_],1)])+nb+o; fn=np.cross(w[f[:,1]]-w[f[:,0]],w[f[:,2]]-w[f[:,0]]); FF.append(f if (fn*NA[f[:,0]]).sum()>0 else f[:,::-1])
    nb+=4*L_
nt,ng=len(tam),len(g_); kd=.075*(1-ss(205,235,abs(tam[:,0]))*ss(400,330,tam[:,1])); duvar(np.arange(nt),.009,kd,9,1); duvar(np.arange(nt,nt+ng),.007,.016,-1.5,-1); duvar(np.arange(nt+ng,nt+2*ng),.007,.016,-1.5,1)
A=np.vstack(VV); N3=np.vstack(NN); Uv=np.vstack(UV); F=np.vstack(FF); r=np.fromfile('yuz/ayca.p.bin','f4').reshape(-1,3); hh=np.ptp(r[:,1]); y0=r[:,1].min()
pos=np.stack([((A[:,0]+AX)/512-1)*br+bx,(1-A[:,1]/512)*br+by,A[:,2]*br],1)*hh+[0,y0,0]
pos.astype('f4').tofile('maske/p.bin'); N3.astype('f4').tofile('maske/n.bin'); np.stack([(Uv[:,0]+R)/(2*R),(Uv[:,1]-(CY-R))/(2*R)],1).astype('f4').tofile('maske/uv.bin'); F.astype('u2').tofile('maske/i.bin'); pos[:len(P)].astype('f4').tofile('maske/on.bin'); print('köşe',len(A),'üçgen',len(F),'baş ağ boyu',hh,'kutu',pos.min(0).round(3),pos.max(0).round(3))
