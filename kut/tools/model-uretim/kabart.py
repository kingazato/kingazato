"""kabart.py <ad> <görsel>: silüet + gölge -> hacim (kendi yöntemimiz, yapay zekâ modeli yok). Her noktanın kalınlığı o bölgenin iç yarıçapından gelir; ayrıntı kabartması görselin ışığından."""
import sys, json, time, numpy as np, cv2, trimesh; from PIL import Image; from scipy import ndimage as ndi; from skimage import measure, morphology; from cut import cut
name,src=sys.argv[1:3]; c=json.load(open('cfg.json'))[name]; t0=time.time(); rgb,a=cut(src); a&=~np.zeros_like(a); _p=c.get('kirp')
if _p: a[:int(_p[1]*a.shape[0])]=False; a[int(_p[3]*a.shape[0]):]=False; a[:,:int(_p[0]*a.shape[1])]=False; a[:,int(_p[2]*a.shape[1]):]=False
ys,xs=np.where(a); _h=ys.max()+1-ys.min(); _x=(xs.min()+xs.max()+1)/2; _y=ys.max()+1
if c.get('alev'):
    q=rgb.astype(int); fl=(q[...,0]>190)&(q[...,0]-q[...,2]>95); yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]; b=c['alev']; out=(np.abs((xx-_x)/_h)>b[0])|((_y-yy)/_h<b[1]); a&=~(ndi.binary_dilation(fl,iterations=5)&out); a=ndi.binary_opening(a,iterations=2); lb,_n=ndi.label(a); a=lb==1+np.argmax(ndi.sum(a,lb,range(1,_n+1))); ys,xs=np.where(a); _h=ys.max()+1-ys.min(); _x=(xs.min()+xs.max()+1)/2; _y=ys.max()+1
for b in c.get('kes',[]): a[int(_y-b[3]*_h):int(_y-b[2]*_h)+1,int(_x+b[0]*_h):int(_x+b[1]*_h)]=False
if c.get('ekle') and '--ham' not in sys.argv: pm=np.zeros(a.shape,np.uint8); cv2.fillPoly(pm,[np.array([[int(_x+p[0]/100*_h),int(_y-p[1]/100*_h)] for p in c['ekle']])],1); a|=pm>0
if c.get('tut') and '--ham' not in sys.argv: # yalnız çokgenin içi (ızgara yüzdesi)
    pm=np.zeros(a.shape,np.uint8); cv2.fillPoly(pm,[np.array([[int(_x+p[0]/100*_h),int(_y-p[1]/100*_h)] for p in c['tut']])],1); a&=pm>0; a=ndi.binary_opening(a,iterations=1); lb,_n=ndi.label(a); a=lb==1+np.argmax(ndi.sum(a,lb,range(1,_n+1)))
ys,xs=np.where(a); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; S=int(max(y1-y0,x1-x0)*1.2); oy,ox=(S-(y1-y0))//2,(S-(x1-x0))//2
if '--maske' in sys.argv:
    I=np.where(a[...,None],rgb,(rgb*.25+170).astype(np.uint8))[y0:y1,x0:x1].copy(); hh=y1-y0; cxx=(x1-x0)/2
    for i in range(21): Y_=int(hh*(1-i/20)); cv2.line(I,(0,Y_),(x1-x0,Y_),(255,255,0) if i%2==0 else (120,120,0),1); cv2.putText(I,f'{i*5}',(0,min(hh-2,Y_+12)),0,.45,(255,0,0),1)
    for i in range(-12,13): X_=int(cxx+i*.05*hh); cv2.line(I,(X_,0),(X_,hh),(0,255,255) if i%2==0 else (0,110,110),1); cv2.putText(I,f'{i*5}',(X_,12),0,.4,(0,0,255),1)
    Image.fromarray(I).save(f'img/mask-{name}.png'); sys.exit()
cv=np.full((S,S,4),255,np.uint8); al=np.zeros((S,S),np.uint8); al[oy:oy+y1-y0,ox:ox+x1-x0]=a[y0:y1,x0:x1]*255; cv[oy:oy+y1-y0,ox:ox+x1-x0,:3]=rgb[y0:y1,x0:x1]; cv[...,3]=al; Image.fromarray(cv).save(f'hi/{name}-kesik.png')
if 'J' in c:
    hh=y1-y0; cxx=(x0+x1)/2; T_=lambda p:[round(((_x+p[0]/100*_h)-cxx)/hh,4),round((y1-(_y-p[1]/100*_h))/hh,4),p[2]/100 if len(p)>2 else 0]
    j={q:T_(p) for q,p in c['J'].items()}; j.get('toeL',[0,0,0])[2]=.08
    if 'toeR' in j: j['toeR'][2]=.08
    json.dump(j,open(f'out/eklem-{name}.json','w'))
H=c.get('grid',400); k=H/(y1-y0); n=int((x1-x0)*k)+12; m=np.zeros((H+12,n),np.float32); im=cv2.resize(rgb[y0:y1,x0:x1],(n-12,H),interpolation=cv2.INTER_AREA).astype(np.float32); m[6:-6,6:-6]=cv2.resize(a[y0:y1,x0:x1].astype(np.float32),(n-12,H),interpolation=cv2.INTER_AREA); M=(cv2.GaussianBlur(m,(0,0),c['siluet']) if c.get('siluet') else m)>.5; L=np.zeros(M.shape,np.float32); L[6:-6,6:-6]=im@[.3,.59,.11]
hh,ww=M.shape; Y=1-(np.arange(hh)-6)/H; cx=c.get('mid',.5)*(n-12)+6; Xn=(np.arange(ww)-cx)/H; XX,YY=np.meshgrid(Xn,Y)
d=ndi.distance_transform_edt(M); sk=morphology.medial_axis(M)&(d>1.5); q=ndi.distance_transform_edt(~sk,return_distances=False,return_indices=True); R=d[q[0],q[1]]; w=M.astype(np.float32); bl=lambda z,s:cv2.GaussianBlur((z*w).astype(np.float32),(0,0),s)/np.maximum(cv2.GaussianBlur(w,(0,0),s),1e-3); R=np.maximum(bl(R,5),d); Rn=R/H
t=np.sqrt(np.maximum(0,R*R-(R-d)**2))*np.interp(Rn,[0,.03,.08,.16],[1.05,1.0,.86,.66]); zc=np.zeros_like(t)
for b in c.get('form',[]): # [x,y,rx,ry, kalınlık çarpanı, öne kayma, ek kalınlık] ; |x| simetrik
    g=np.exp(-((((np.abs(XX) if b[0]>=0 else XX)-abs(b[0]))/b[2])**2+((YY-b[1])/b[3])**2)*1.4); t*=1+(b[4]-1)*g; zc+=b[5]*H*g; t+=(b[6]*H if len(b)>6 else 0)*g*np.minimum(1,d/(0.02*H))
t=bl(t,1.6)*M; zc=bl(zc,4)
# ayrıntı: ışığın bant geçiren kısmı yüksekliktir (parlak = öne çıkık)
Ls=bl(L,1.0)-bl(L,7); Lm=bl(L,4)-bl(L,18); rel=np.clip(Ls/38,-1,1)*c.get('ince',.0085)*H+np.clip(Lm/45,-1,1)*c.get('orta',.010)*H; rel*=np.clip(d/6,0,1)
D=int(max(np.max(np.abs(zc)+t+np.abs(rel)),.085*H if 'yuzf' in c else 0))+6; z=np.arange(-D,D+1,dtype=np.float32); F=np.empty((hh,ww,len(z)),np.float32); fr,bk=zc+t+rel,zc-t+rel*c.get('arka',.25)
if 'yuzf' in c: # yüz: ölçülen noktalardan gerçek baş biçimi (alın, göz çukuru, burun, elmacık, dudak, çene). Izgara yüzdesi verilir
    q_=c['yuzf']; hh_=y1-y0; cxx_=(x0+x1)/2; gx=lambda p:((_x+p/100*_h)-cxx_)/hh_; gy=lambda p:(y1-(_y-p/100*_h))/hh_; X0=gx(q_['x']); ey,no,mo,ch,hl=[gy(q_[k_]) for k_ in ('goz','burun','agiz','cene','sac')]; w_=q_['w']/100; es=q_['ara']/200; dp=q_.get('derin',.052); u_=(XX-X0)/w_; ga=lambda x,y,rx,ry:np.exp(-(((XX-X0-x)/rx)**2+((YY-y)/ry)**2)); s_=w_/.036
    Zf=dp*np.sqrt(np.clip(1-(.88*u_)**2,.05,1))*np.where(YY>ey,np.sqrt(np.clip(1-((YY-ey)/(hl-ey+.028*s_))**2*.75,.05,1)),1-.10*np.clip((ey-YY)/(ey-ch),0,1.3)**2)
    tn=np.clip((ey+.003*s_-YY)/(ey+.003*s_-no),0,1); und=np.where(YY<no,np.exp(-((no-YY)/(.0032*s_))**2),1); Zf+=s_*(.0025+.0105*tn**1.2)*np.exp(-((XX-X0)/((.0042+.0022*tn)*s_))**2)*np.clip((ey+.012*s_-YY)/(.01*s_),0,1)*und+.0035*s_*(ga(.0065*s_,no+.001,.004*s_,.0038*s_)+ga(-.0065*s_,no+.001,.004*s_,.0038*s_))
    for sg_ in (-1,1): Zf+=s_*(-.0062*ga(sg_*es,ey,.0095*s_,.0062*s_)+.0030*ga(sg_*es,ey-.0004,.0055*s_,.0034*s_)+.0024*ga(sg_*es*1.05,ey+.0095*s_,.011*s_,.0032*s_)+.0036*ga(sg_*w_*.62,no+.003*s_,.010*s_,.008*s_)-.0022*ga(sg_*w_*.6,mo,.009*s_,.010*s_))
    Zf+=s_*(.0036*ga(0,mo+.0022*s_,.0095*s_,.0024*s_)+.0040*ga(0,mo-.0028*s_,.0080*s_,.0026*s_)-.0022*ga(0,mo-.0002,.0115*s_,.0010*s_)+.0042*ga(0,ch+.006*s_,.0095*s_,.0065*s_))
    yb=np.where(YY>ey,(YY-ey)/(hl-ey),(YY-ey)/(ey-ch)); mf=np.clip((1.06-np.sqrt(u_**2+(yb*np.where(YY>ey,1,.93))**2.0*np.where(YY>ey,1,1)))/.16,0,1); mf=mf*mf*(3-2*mf); mf=np.maximum(mf,0); fr=fr*(1-mf)+(Zf*H+zc+q_.get('one',0)*H+rel*q_.get('ince',.12))*mf
    hd=np.clip((YY-ch)/(.02*s_),0,1)*np.clip((1.9-np.abs(u_))/.4,0,1); bk=bk*(1-hd)+(zc-q_.get('ard',.056)*H*np.sqrt(np.clip(1-(1-np.clip(d/(q_.get('yari',.047)*H),0,1))**2,0,1)))*hd
edge=np.where(M,d,-ndi.distance_transform_edt(~M))
for i,zz in enumerate(z): F[...,i]=np.minimum(np.minimum(fr-zz,zz-bk),edge*1.4)
F=ndi.gaussian_filter(F,.75); v,f,_,_=measure.marching_cubes(F,0.0); P=np.stack([(v[:,1]-cx)/H,1-(v[:,0]-6)/H,(v[:,2]-D)/H],1); T=trimesh.Trimesh(P,f,process=False)
if T.volume<0: T.invert()
cs=sorted(T.split(only_watertight=False),key=lambda q:-len(q.faces)); T=trimesh.util.concatenate([q for q in cs if len(q.faces)>400]); trimesh.smoothing.filter_taubin(T,iterations=6); 
if 'ayak' in c: # bir ayak görselde yukarıda kalmışsa bacağı yere uzatır: [yan, miktar, kalça yüksekliği]
    sd,am,hp=c['ayak']; ln=lambda x,y:am*np.clip(1-y/hp,0,1)*(np.sign(x)==sd); Vv=np.asarray(T.vertices).copy(); Vv[:,1]-=ln(Vv[:,0],Vv[:,1]); T.vertices=Vv
    for q in j:
        if q.endswith('L' if sd>0 else 'R') and q[:3] in ('kne','ank','toe'): j[q][1]=float(j[q][1]-am*max(0,1-j[q][1]/hp))
    json.dump(j,open(f'out/eklem-{name}.json','w'))
T.export(f'hi/{name}.ply'); print(name,len(T.faces),T.bounds.round(2).tolist(),round(time.time()-t0,1),'sn')
