import numpy as np, sys, time, math, struct
from numba import njit, prange
from scipy.spatial import cKDTree
from PIL import Image, ImageFilter
import sekil as S
from sekil import *
from ekler import parts
rng=np.random.default_rng(56); T0=time.time(); say=lambda *a: print(round(time.time()-T0,1),*a,flush=True)
D=np.load('ham.npz'); NB=len(BONES); J=np.array([b[2] for b in BONES],float)
def vnorm(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); o=np.zeros_like(v)
    for k in range(3): np.add.at(o,f[:,k],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
HV,HF=D['v'].astype(float),D['f']; HN=vnorm(HV,HF); JV,JF=D['j'].astype(float),D['fj']; JN=vnorm(JV,JF)
# yüzler dışa baksın
c=field(*(HV[0]+HN[0]*.004),PR,0); 
if c<field(*(HV[0]-HN[0]*.004),PR,0): HF=HF[:,::-1]; HN=-HN
if field(*(JV[9]+JN[9]*.003),PR,1)<field(*(JV[9]-JN[9]*.003),PR,1): JF=JF[:,::-1]; JN=-JN
# ---------------------------------------------------------------- sadeleştirme ve açılım (Blender)
import bpy
def deci(v,f,n,w=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); m=bpy.data.meshes.new('m'); m.from_pydata(v.tolist(),[],f.tolist()); o=bpy.data.objects.new('o',m); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    d=o.modifiers.new('d','DECIMATE'); d.ratio=n/len(f); d.use_collapse_triangulate=True
    if w is not None:
        g=o.vertex_groups.new(name='w'); q=np.round(np.clip(w,0,1)*20).astype(int)
        for k in range(21):
            i=np.nonzero(q==k)[0]
            if len(i): g.add(i.tolist(),k/20,'REPLACE')
        d.vertex_group='w'; d.invert_vertex_group=False; d.vertex_group_factor=1.0
    bpy.ops.object.modifier_apply(modifier='d'); m=o.data; m.calc_loop_triangles(); V=np.array([x.co for x in m.vertices]); F=np.array([t.vertices for t in m.loop_triangles]); return V,F
def unwrap(v,f):
    bpy.ops.wm.read_factory_settings(use_empty=True); m=bpy.data.meshes.new('m'); m.from_pydata(v.tolist(),[],f.tolist()); o=bpy.data.objects.new('o',m); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(72),island_margin=.004,area_weight=.4,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    m=o.data; uv=np.array([l.uv for l in m.uv_layers[0].data]); L=np.array([l.vertex_index for l in m.loops]).reshape(-1,3); return L,uv.reshape(-1,3,2)
def w_detail(v): # sadeleştirme ağırlığı: yüksek = daha çok üçgen silinir
    head=1-np.clip((v[:,2]-.78)/.1,0,1); foot=np.clip((v[:,1]-.10)/.06,0,1); return .25+.75*np.minimum(head,np.maximum(foot,.35))
nB,nF=int(sys.argv[1]) if len(sys.argv)>1 else 4600,1150
LV,LF=deci(HV,HF,nB,w_detail(HV)); JLv,JLf=deci(JV,JF,240); FV,FF=deci(HV,HF,nF,w_detail(HV)); FJv,FJf=deci(JV,JF,60); say('sade',len(LF),len(JLf),len(FF))
KH,KJ=cKDTree(HV),cKDTree(JV)
def near_n(K,N,v): d,i=K.query(v,k=6); n=(N[i]/(d[...,None]+1e-4)).sum(1); return n/np.linalg.norm(n,axis=1,keepdims=True)
PT=parts()
# ---------------------------------------------------------------- ağırlıklar
def weights(P,only=None):
    g=groups(P,PR,NB); t=.021
    # boyun-baş ve gövde geçişleri daha yumuşak
    s=np.exp(-(g-g.min(1,keepdims=True))/t); 
    s[:,ID['jaw']]=0; s[:,ID['ears']]=0
    if only is not None: s[:]=0; s[:,only]=1
    i=np.argsort(-s,1)[:,:4]; w=np.take_along_axis(s,i,1); w[w<w[:,:1]*.02]=0; w/=w.sum(1,keepdims=True); return i,w,s/s.sum(1,keepdims=True)
# ---------------------------------------------------------------- kürk yönü, boyu ve rengi
NOSE=np.array(H(0,.01,.33)); axis=lambda a,b:(J[ID[b]]-J[ID[a]])/np.linalg.norm(J[ID[b]]-J[ID[a]])
def flow(P,N,W):
    d=np.zeros_like(P); X=np.sign(P[:,0:1])*np.clip(np.abs(P[:,0:1])/.08,0,1)
    trunk=W[:,[ID[k] for k in('body','chest','rump')]].sum(1,keepdims=True); d+=trunk*np.array([0,-.42,-1.])
    d+=W[:,[ID['neck']]]*np.array([0,-.80,-.62]); h=P-NOSE; h/=np.linalg.norm(h,axis=1,keepdims=True)+1e-9
    d+=W[:,[ID['head']]]*(h*1.0+np.array([0,-.12,-.1])); d+=W[:,[ID['jaw']]]*np.array([0,-.25,-1.])
    legs=W[:,[i for i,b in enumerate(BONES) if b[0][:2] in('fl','fr','bl','br')]].sum(1,keepdims=True); d+=legs*np.array([0,-1.,-.16])
    tl=W[:,[ID['tail']]]; d+=tl*np.array([0,-.72,-.70]); d+=W[:,[ID['tail2'],ID['tail3']]].sum(1,keepdims=True)*np.array([0,-1.,-.12])
    d-=N*(d*N).sum(1,keepdims=True); return d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)
@njit(fastmath=True)
def h3(i,j,k): 
    n=(i*374761393+j*668265263+k*2147483647)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
@njit(fastmath=True)
def vn(x,y,z):
    i,j,k=int(np.floor(x)),int(np.floor(y)),int(np.floor(z)); a,b,c=x-i,y-j,z-k; a=a*a*(3-2*a); b=b*b*(3-2*b); c=c*c*(3-2*c); r=0.
    for u in range(2):
        for v in range(2):
            for w in range(2): r+=h3(i+u,j+v,k+w)*(a if u else 1-a)*(b if v else 1-b)*(c if w else 1-c)
    return r
@njit(parallel=True,fastmath=True)
def lic(P,Dr,f,L,n,seed): # yön boyunca uzayan 3B gürültü (dikişsiz tel dokusu)
    o=np.empty(len(P))
    for i in prange(len(P)):
        s=0.;w=0.
        for k in range(n):
            t=(k/(n-1.)-.5)*L; q=1-abs(k/(n-1.)*2-1)*.7; s+=q*vn((P[i,0]+Dr[i,0]*t)*f+seed,(P[i,1]+Dr[i,1]*t)*f+seed*1.7,(P[i,2]+Dr[i,2]*t)*f-seed); w+=q
        o[i]=s/w
    return o
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def norm01(a): lo,hi=np.percentile(a,3),np.percentile(a,97); return np.clip((a-lo)/(hi-lo),0,1)
hexc=lambda h: np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
SIRT,YAN,BACAK,KARIN,KIRLI,BURUN,ICKUL=[hexc(h) for h in('#221f26','#4a454b','#5c534f','#8d837a','#6a5444','#0f0d10','#54413f')]
def headlocal(P): Y,Z=(P[:,1]-HJ[1])/hs,(P[:,2]-HJ[2])/hs; return np.abs(P[:,0])/hs,Y*np.cos(ha)+Z*np.sin(ha),-Y*np.sin(ha)+Z*np.cos(ha)
def coat(P,N,W,rnd): # deri noktasının rengi: sırt kara, yan duman, karın ve yanak ak düşmüş
    y,z=P[:,1],P[:,2]; ax=np.abs(P[:,0]); wb=lambda *k: W[:,[ID[q] for q in k]].sum(1)
    n1=lic(P,np.zeros_like(P),9.,0,2,3.)[:,None]*1.0
    up=N[:,1:2]; mid=lambda a,b,k: a+(b-a)*k
    trunk=wb('body','chest','rump')[:,None]; h=(y[:,None]-.70)/.38
    c=mid(YAN,SIRT,ss(.42,.78,h+.20*(n1-.5)*2+.12*up)); c=mid(c,KARIN,ss(.30,.02,h+.18*(n1-.5)*2)*ss(.25,-.35,up)*.8)
    sad=ss(.10,-.02,np.abs(z-.30)[:,None]-.05)*ss(.35,.9,h); c=mid(c,SIRT*.8,sad*.6) # omuz pelerini
    nk=W[:,[ID['neck']]]; k=ss(-.35,.5,up+.5*(n1-.5)); c=mid(c,mid(mid(KARIN,YAN,.45),SIRT,k),np.clip(nk*1.15,0,1))
    fr=ss(.60,.72,z[:,None])*0+ss(.42,.55,z[:,None])*(1-W[:,[ID['head']]])*ss(.98,.80,y[:,None])*trunk; c=mid(c,KARIN*.9,fr*.55) # göğüs
    lg=W[:,[i for i,b in enumerate(BONES) if b[0][:2] in('fl','fr','bl','br')]].sum(1)[:,None]
    lc=mid(BACAK,YAN,ss(.35,.62,y[:,None])); inner=ss(.1,-.6,(N[:,0]*np.sign(P[:,0]))[:,None]); lc=mid(lc,KARIN,inner*.55*ss(.15,.35,y[:,None])); lc=mid(lc,SIRT*1.15,ss(.13,.05,y[:,None])*.85); lc=mid(lc,SIRT,ss(.75,1.,(N[:,2])[:,None])*.35*ss(.2,.5,y[:,None]))
    c=mid(c,lc,lg*ss(.80,.62,y[:,None]))
    tl=wb('tail','tail2','tail3')[:,None]; c=mid(c,mid(mid(SIRT,YAN,.55),SIRT*.7,ss(.60,.46,y[:,None])),tl)
    # baş
    hx,hy,hz=headlocal(P); hd=(wb('head')+wb('jaw'))[:,None]; 
    fc=mid(YAN,SIRT,ss(.035,.075,hy+.03*(n1[:,0]-.5))[:,None]); 
    muz=ss(.09,.13,hz)[:,None]; top=ss(.012,.040,hy-.02*ss(.3,.1,hz))[:,None]; fc=mid(fc,mid(KARIN*1.05,mid(YAN,SIRT,.55),top),muz)
    ck=np.exp(-(((hx-.075)/.030)**2+((hy+.018)/.035)**2+((hz-.05)/.055)**2))[:,None]; fc=mid(fc,KARIN*1.1,ck*.85) # yanak akı
    br=np.exp(-(((hx-.036)/.013)**2+((hy-.069)/.011)**2+((hz-.106)/.020)**2))[:,None]; fc=mid(fc,KARIN*1.05,br*.8) # kaş beneği
    ey=np.sqrt(((hx-.047)/.027)**2+((hy-.0385-.25*(hx-.047))/.0185)**2+((hz-.110)/.032)**2)[:,None]; fc=mid(fc,BURUN,ss(1.12,.78,ey)); tear=np.exp(-(((hx-.036)/.008)**2+((hy-.024)/.012)**2+((hz-.135)/.022)**2))[:,None]; fc=mid(fc,BURUN,tear*.8)
    low=ss(-.028,-.040,hy)[:,None]*ss(.05,.08,hz)[:,None]*(ss(.02,.012,hx)[:,None]*0+1); fc=mid(fc,BURUN,low*.9) # dudak
    nose=np.maximum(ss(.317,.324,hz+.10*(hy-.004)),0)[:,None]*ss(-.012,-.004,hy)[:,None]; fc=mid(fc,BURUN,nose)
    c=mid(c,fc,np.clip(hd*1.3-.15,0,1)); return np.clip(c,0,1),np.clip(np.maximum(nose,ss(1.0,.8,ey)),0,1)[:,0]*hd[:,0]
def ao(P,N):
    o=np.ones(len(P))
    for r,k in((.02,.35),(.06,.35),(.14,.30)):
        q=P+N*r; d=aofield(q); o-=k*np.clip(1-d/r,0,1)*.8
    gy=np.clip(P[:,1]/.5,0,1); return np.clip(o,.25,1)
@njit(parallel=True,fastmath=True)
def _af(q,PR):
    o=np.empty(len(q))
    for i in prange(len(q)): o[i]=field(q[i,0],q[i,1],q[i,2],PR,0)
    return o
aofield=lambda q:_af(q,PR)
# ---------------------------------------------------------------- doku: gövde açılımı alt %80, kürk tutamları üst %20
TX=1024; BAND=.80
ear=[p for p in PT if p[3].startswith('kulak')]; rest=[p for p in PT if not p[3].startswith('kulak')]
V=[LV,JLv]+[p[0] for p in ear]; F=[LF,JLf]+[p[1] for p in ear]; TAG=[('govde',None),('cene','jaw')]+[(p[3],p[2]) for p in ear]
N=[near_n(KH,HN,LV),near_n(KJ,JN,JLv)]+[vnorm(p[0],p[1]) for p in ear]
o=0; FA=[]; 
for v,f in zip(V,F): FA.append(f+o); o+=len(v)
VA=np.concatenate(V); FA=np.concatenate(FA); NA=np.concatenate(N); part=np.concatenate([np.full(len(v),i) for i,v in enumerate(V)])
loops,uv=unwrap(VA,FA); uv=uv*np.array([.996,BAND-.006])+np.array([.002,.002]); say('açılım',uv.reshape(-1,2).min(0),uv.reshape(-1,2).max(0))
WI,WW,WS=[],[],[]
for (t,b),v in zip(TAG,V): i,w,s=weights(v,None if b is None else ID[b]); WI.append(i);WW.append(w);WS.append(s)
WI,WW,WS=map(np.concatenate,(WI,WW,WS))
# dişli köşeler (uv dikişinde çoğalt)
key={}; idx=[]; ov=[]; ouv=[]
for t in range(len(loops)):
    for k in range(3):
        q=(int(loops[t,k]),round(uv[t,k,0]*8192),round(uv[t,k,1]*8192))
        if q not in key: key[q]=len(ov); ov.append(q[0]); ouv.append(uv[t,k])
        idx.append(key[q])
idx=np.array(idx).reshape(-1,3); ov=np.array(ov); ouv=np.array(ouv); say('köşe',len(ov),'üçgen',len(idx))
@njit
def raster(idx,uv,n):
    tri=np.full((n,n),-1,np.int32); bc=np.zeros((n,n,3),np.float32)
    for t in range(len(idx)):
        a,b,c=uv[idx[t,0]]*n,uv[idx[t,1]]*n,uv[idx[t,2]]*n; ar=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(ar)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1]))-1),min(n,int(max(a[1],b[1],c[1]))+2)):
            for x in range(max(0,int(min(a[0],b[0],c[0]))-1),min(n,int(max(a[0],b[0],c[0]))+2)):
                px,py=x+.5,y+.5; u=((b[0]-px)*(c[1]-py)-(c[0]-px)*(b[1]-py))/ar; v=((c[0]-px)*(a[1]-py)-(a[0]-px)*(c[1]-py))/ar; w=1-u-v; m=min(u,v,w); e=-.6/np.sqrt(abs(ar)) if tri[y,x]<0 else -1e-6
                if m>=e and (tri[y,x]<0 or m>=0): tri[y,x]=t; bc[y,x,0]=u; bc[y,x,1]=v; bc[y,x,2]=w
    return tri,bc
tri,bc=raster(idx,ouv,TX); ys,xs=np.nonzero(tri>=0); tt=tri[ys,xs]; b=bc[ys,xs].astype(float); vi=ov[idx[tt]]
P=(VA[vi]*b[...,None]).sum(1); Nn=(NA[vi]*b[...,None]).sum(1); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9; Wt=(WS[vi]*b[...,None]).sum(1); pt=part[vi[:,0]]; say('texel',len(P))
fl=flow(P,Nn,Wt)
fine=norm01(lic(P,fl,430.,.050,20,1.)); med=norm01(lic(P,fl,150.,.075,14,2.)); clump=norm01(lic(P,fl,52.,.085,10,4.)); big=norm01(lic(P,fl,17.,.10,6,6.))
C,bare=coat(P,Nn,Wt,rng); A=ao(P,Nn)
hx,hy,hz=headlocal(P); face=np.clip(Wt[:,ID['head']]*1.4-.2,0,1); shortf=np.maximum(face*ss(.0,.12,hz),ss(.16,.06,P[:,1])) # kısa tüylü yerlerde öbek az
L=.55*fine+.45*med; cl=clump*(1-.75*shortf)+.5*.75*shortf
tone=(.42+1.05*L**1.2)*(.62+.56*cl)*(.84+.32*big); tone/=tone.mean(); 
grey=ss(.72,.98,L*.6+cl*.55)*(1-.6*shortf) # uçları kır teller
C2=C*tone[:,None]; C2+=(np.array([.60,.57,.55])*.42-C2*.25)*(grey*.42)[:,None]
C2=C2*(1-bare[:,None])+C*(.75+.5*med[:,None])*bare[:,None]
for i,(t,_) in enumerate(TAG):
    m=pt==i
    if t=='kulakic': C2[m]=ICKUL*(.45+.75*L[m])[:,None]; A[m]=1
    if t=='kulakdis': C2[m]=SIRT*1.25*(.55+.95*L[m])[:,None]; A[m]=1
    if t=='cene': 
        up=ss(.25,.6,Nn[m][:,1])*ss(.04,.07,hz[m]); g=np.array([.30,.10,.10]); q=(KARIN*.95*(.6+.8*L[m])[:,None]); lip=ss(-.060,-.050,hy[m])[:,None]; q=q*(1-lip)+BURUN*lip; C2[m]=q*(1-up[:,None])+g*up[:,None]; A[m]=1
cav=(np.clip(Wt[:,ID['head']]*2-.8,0,1)*ss(.012,-.004,(hx-(.034-.055*np.clip(hz-.1,0,.25))))*ss(-.022,-.030,hy)*ss(.055,.075,hz)*ss(.3,-.1,Nn[:,1]))*(pt==0); C2=C2*(1-cav[:,None])+np.array([.23,.06,.07])*cav[:,None]
C2*=(.62+.38*A)[:,None]
img=np.zeros((TX,TX,4)); img[ys,xs,:3]=np.clip(C2,0,1); img[ys,xs,3]=1
# kenar taşırma
from scipy.ndimage import distance_transform_edt
di=distance_transform_edt(img[...,3]==0,return_distances=False,return_indices=True); body=int(TX*BAND); full=img[di[0],di[1],:3]; full[body:]=.5; img[:body,:,:3]=full[:body]; img[:body,:,3]=1
# kürk tutamları: 8 dilim (kökte dolu, uçta ayrılan teller)
from PIL import ImageDraw
SS=4; bw,bh=128,TX-body-4
for s in range(8):
    acc=Image.new('LA',(bw*SS,bh*SS),(120,0)); dr=ImageDraw.Draw(acc); r=np.random.default_rng(100+s)
    if s<7:
        nt=[3,4,2,3,2,4,3][s]; tips=(np.arange(nt)+.5)/nt*.74+.13+r.uniform(-.05,.05,nt); ln=r.uniform(.60,1.,nt); ln[r.integers(nt)]=1.; sway=r.uniform(-.10,.10,nt)
        for k in range(420):
            t=int(r.integers(nt)); x0=np.clip(tips[t]*.72+.14+r.normal(0,.105),.03,.97); stray=r.random()<.07; e=ln[t]*(r.uniform(.70,1.) if not stray else r.uniform(.4,.9)); x1=tips[t]+sway[t]*.6+r.normal(0,.010)+(r.uniform(-.18,.18) if stray else 0); g=int(np.clip(142+r.normal(0,30),60,250)); q0=r.uniform(0,.22)
            pts=[]
            for q in np.linspace(q0,1,16): x=x1+(x0-x1)*(1-q)**1.15+sway[t]*.35*np.sin(q*np.pi); pts.append((x*bw*SS,(1-q*e*.97)*bh*SS))
            for a,b_ in zip(pts[:-1],pts[1:]): q=1-a[1]/(bh*SS); dr.line([a,b_],fill=(int(np.clip(g*(.78+.34*q),0,255)),255),width=max(1,int((1.7-1.0*q/e)*SS*.72)))
    else: dr.rectangle((0,0,bw*SS,bh*SS),fill=(255,255))
    im=np.asarray(acc.resize((bw,bh),Image.LANCZOS),float)/255; al=im[...,1]; g=np.where(al>.02,im[...,0]/np.maximum(al,.02)*1.0,.5) if False else im[...,0]
    y0=body+2; img[y0:y0+bh,s*bw:(s+1)*bw,:3]=g[::-1,:,None]; img[y0:y0+bh,s*bw:(s+1)*bw,3]=al[::-1]
# göz dokusu: son dilimin yarısı
yy,xx=np.mgrid[0:64,0:64]/63.*2-1; r=np.hypot(xx,yy); a=np.arctan2(yy,xx); iris=np.array([1.,.46,.08])*(1-.45*ss(.35,.72,r))[...,None]*(.8+.3*np.sin(a*23)*np.sin(a*9+2))[...,None]+np.array([.35,.25,.0])*ss(.45,.2,r)[...,None]
eye=iris*ss(.17,.23,np.hypot(xx*1.15,yy+.05))[...,None]*ss(.70,.60,np.hypot(xx,yy+.05))[...,None]*ss(.07,-.03,yy-.16-.42*xx)[...,None]*ss(-.09,.0,yy+.46-.10*xx)[...,None]; img[body+8:body+72,TX-72:TX-8,:3]=np.clip(eye,0,1); 
out=(np.clip(img,0,1)*255).astype(np.uint8); Image.fromarray(out[::-1]).save('kurt.png'); say('doku')
# ---------------------------------------------------------------- kürk kartları
def spr(s): return (s*bw+3)/TX,((s+1)*bw-3)/TX,(body+3)/TX,(body+bh+1)/TX
def cards(n,seed,wide=1.,short=1.):
    r=np.random.default_rng(seed); a=HV[HF[:,0]];ar=np.linalg.norm(np.cross(HV[HF[:,1]]-a,HV[HF[:,2]]-a),axis=1); cen=HV[HF].mean(1); 
    _,_,Wc=weights(cen); Nc=near_n(KH,HN,cen); g=lambda *k: Wc[:,[ID[q] for q in k]].sum(1); x,y,z=cen.T; up=Nc[:,1]; hx,hy,hz=headlocal(cen)
    lower=ss(.66,.60,y)*0
    leg=Wc[:,[i for i,b in enumerate(BONES) if b[0][:2] in('fl','fr','bl','br')]].sum(1)
    dens=.9*g('body','chest','rump')+2.0*g('neck')+2.6*g('tail','tail2','tail3')+.55*leg*ss(.42,.60,y)
    dens+=1.7*ss(.45,.55,z)*g('chest')+1.0*g('chest','body')*ss(-.35,-.8,up)
    dens+=2.2*np.exp(-(((hx-.075)/.030)**2+((hy+.03)/.05)**2+((hz-.0)/.05)**2)) # yanak sakalı
    dens+=1.0*g('bl','br')*ss(-.45,-.52,z)*ss(.55,.65,y)
    dens*=1-ss(.02,.07,hz)*np.clip(g('head')*2,0,1); dens*=1+1.2*ss(.55,.95,up)*ss(.35,.9,(y-.7)/.38)*g('body','chest','rump','neck')
    pr=ar*dens; pr/=pr.sum(); cand=r.choice(len(cen),n*6,p=pr); keep=[]; # seyrek örnekleme
    tree=[];rad=.030*np.sqrt(700/n)
    cell={}
    for c in cand:
        k=tuple((cen[c]/rad).astype(int)); ok=True
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for dz in(-1,0,1):
                    for q in cell.get((k[0]+dx,k[1]+dy,k[2]+dz),()):
                        if np.sum((cen[q]-cen[c])**2)<rad*rad*(.55 if dens[c]>1.8 else 1): ok=False;break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: cell.setdefault(k,[]).append(c); keep.append(c)
        if len(keep)>=n: break
    k=np.array(keep); p,nn,w=cen[k],Nc[k],Wc[k]; d=flow(p,nn,w); col,_=coat(p,nn,w,r); a_=ao(p,nn); 
    gg=lambda *q: w[:,[ID[e] for e in q]].sum(1); u=nn[:,1]; yy,zz=p[:,1],p[:,2]; hx,hy,hz=headlocal(p); lg=w[:,[i for i,b in enumerate(BONES) if b[0][:2] in('fl','fr','bl','br')]].sum(1)
    Lh=.105*gg('body','chest','rump')+.15*gg('neck')+.15*gg('tail','tail2','tail3')+.06*lg+.055*gg('head')
    ridge=ss(.55,.95,u)*ss(.045,.0,np.abs(p[:,0])-.02)*gg('body','chest','rump','neck'); Lh+=.075*ridge*ss(-.45,.35,zz)
    Lh+=.05*ss(.45,.55,zz)*gg('chest')+.04*ss(-.35,-.8,u)*gg('chest','body')+.05*gg('bl','br')*ss(-.47,-.53,zz)
    lift=np.radians(20+16*r.random(len(k))+22*ridge+8*gg('tail','tail2','tail3')+8*gg('neck')); Lh*=r.uniform(.8,1.2,len(k))*short; Wd=Lh*r.uniform(.46,.62,len(k))*wide
    V=[];Nr=[];U=[];Cc=[];Wi=[];Ww=[];I=[]; wi=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,wi,1); col=np.asarray(col); ww[ww<.03]=0; ww/=ww.sum(1,keepdims=True)
    for q in range(len(k)):
        t=np.cross(d[q],nn[q]); t/=np.linalg.norm(t); roll=r.normal(0,.35); n2=nn[q]*np.cos(roll)+t*np.sin(roll); t2=t*np.cos(roll)-nn[q]*np.sin(roll)
        s=int(r.integers(7)); u0,u1,v0,v1=spr(s); 
        if r.random()<.5: u0,u1=u1,u0
        pos=p[q]-nn[q]*.012-d[q]*.01; o=len(V); th=lift[q]; m=2 if n>400 else 1
        vr=r.uniform(.78,1.2); em=float(ridge[q])*ss(-.35,.2,zz[q]) # yele uçlarında için için yanan kor
        for j in range(m+1):
            v=j/m; b1=th*(1-.75*v) if m>1 else th*.7
            if j: pos=pos+(d[q]*np.cos(b1)+n2*np.sin(b1)+np.array([0,-.10*v*(1-ridge[q]),0]))*Lh[q]/m
            wd=Wd[q]*(.5 if j==0 else .56 if j<m else .5); sh=(.74+.36*v)*(.60+.40*a_[q])
            for e in(-1,1):
                V.append(pos+t2*wd*e); nv=nn[q]*(1-.25*v)+d[q]*.35*v+t*e*.35; Nr.append(nv/np.linalg.norm(nv)); U.append((u0 if e<0 else u1,v0+(v1-v0)*v)); 
                cc=np.clip(((col[q]*vr*(.96+.30*v)+np.array([.045,.043,.04])*v)*(.80+.20*a_[q]))**2.2/.27*(1.12+.30*v),0,1); hot=em*v*(r.random()<.5); cc=cc*(1-hot)+np.array([.95,.16,.03])*hot; Cc.append((*cc,1-hot*.42)); Wi.append(wi[q]); Ww.append(ww[q])
            if j: a0=o+2*(j-1); I+= [(a0,a0+1,a0+3),(a0,a0+3,a0+2)]
    return [np.array(x) for x in(V,Nr,U,Cc,Wi,Ww,I)]
def plain(ps,only=None): # göz, diş, dil, tırnak
    V=[];Nr=[];U=[];Cc=[];Wi=[];Ww=[];I=[];o=0; col={'dis':(.72,.62,.44),'dil':(.30,.04,.05),'tirnak':(.02,.018,.02),'goz':(1,1,1)}
    for v,f,bn,t in ps:
        if only and t not in only: continue
        n=vnorm(v,f); c=v.mean(0); V.append(v); Nr.append(n); w=np.zeros((len(v),4)); w[:,0]=1; i=np.zeros((len(v),4),int); i[:,0]=ID[bn]; Wi.append(i); Ww.append(w)
        if t=='goz':
            s=np.sign(c[0]); a=np.array([.80*s,.10,.60]); a/=np.linalg.norm(a); r_=np.cross((0,1,0),a); r_/=np.linalg.norm(r_); up=np.cross(a,r_); q=(v-c)/(.0165*hs); uu,vv=q@r_,q@up; bk=(q@a)<-.1; uu=np.where(bk,.97,uu); uu=uu*np.where(bk,1,s); U.append(np.stack([(TX-40+uu*31)/TX,(body+40+vv*31)/TX],1)); cc=np.tile((1,1,1,.0),(len(v),1))
        else: U.append(np.tile(((7*bw+30)/TX,(body+120)/TX),(len(v),1))); sh=.75+.25*ss(-1,1,n[:,1]); cc=np.concatenate([np.array(col[t])*sh[:,None],np.ones((len(v),1))],1)
        Cc.append(cc); I.append(f+o); o+=len(v)
    return [np.concatenate(x) for x in(V,Nr,U,Cc,Wi,Ww,I)]
def bodyset():
    a=np.ones((len(ov),4)); return [VA[ov],NA[ov],ouv,a,WI[ov],WW[ov],idx]
def farset():
    v=np.concatenate([FV,FJv]); f=np.concatenate([FF,FJf+len(FV)]); K=cKDTree(VA[ov]); 
    # uzak ağ: köşe rengi dokudan, uv beyaz
    n=np.concatenate([near_n(KH,HN,FV),near_n(KJ,JN,FJv)]); _,_,w=weights(v); c,_=coat(v,n,w,rng); j=np.zeros(len(v),bool); j[len(FV):]=1; c[j]=KARIN*.8; c*=(.62+.38*ao(v,n))[:,None]; c=c**2.2; i,ww,_=weights(FV); i2,w2,_=weights(FJv,ID['jaw'])
    return [v,n,np.tile(((7*bw+30)/TX,(body+120)/TX),(len(v),1)),np.concatenate([c,np.ones((len(v),1))],1),np.concatenate([i,i2]),np.concatenate([ww,w2]),f]
def join(L):
    o=0;I=[]
    for s in L: I.append(s[6]+o); o+=len(s[0])
    return [np.concatenate([s[k] for s in L]) for k in range(6)]+[np.concatenate(I)]
earfar=plain([],None) if False else None
nc=int(sys.argv[2]) if len(sys.argv)>2 else 900
B0=join([bodyset(),plain(rest)]); C0=cards(nc,7); NEAR=join([B0,C0])
ef=[]
for p in ear: 
    if p[3]=='kulakdis': ef.append((p[0],p[1],p[2],'tirnak'))
fE=plain(ef); fE[3][:,:3]=(SIRT*1.2)**2.2; fY=plain([p for p in rest if p[3]=='goz']); B1=join([farset(),fE,fY]); C1=cards(230,11,1.55,1.25); FAR=join([B1,C1])
# ---------------------------------------------------------------- paket
MN=np.minimum(NEAR[0].min(0),FAR[0].min(0))-.01; MX=np.maximum(NEAR[0].max(0),FAR[0].max(0))+.01 # iki ağın ortak kutusu: taşan tüy ucu karşı tarafa sarmasın
def pack(s):
    v,n,u,c,i,w,f=s; q=np.round((v-MN)/(MX-MN)*65535).astype('<u2'); nn=np.round(np.clip(n,-1,1)*127).astype('i1'); uu=np.round(np.clip(u,0,1)*65535).astype('<u2'); cc=np.round(np.clip(c,0,1)*255).astype('u1'); ii=i.astype('u1'); ww=np.round(w*255).astype(int); ww[:,0]+=255-ww.sum(1); return [q.tobytes(),uu.tobytes(),f.astype('<u2').tobytes(),nn.tobytes(),cc.tobytes(),ii.tobytes(),ww.astype('u1').tobytes()]
hd=struct.pack('<8I6f',len(NEAR[0]),len(NEAR[6])*3,len(B0[6])*3,len(FAR[0]),len(FAR[6])*3,len(B1[6])*3,NB,0,*MN,*MX)
bl=[hd]
for s in(NEAR,FAR):
    assert len(s[0])<65536
    for x in pack(s): bl.append(x+b'\0'*((-len(x))%4))
open('kurt.bin','wb').write(b''.join(bl)); say('yakın',len(NEAR[0]),len(NEAR[6]),'gövde',len(B0[6]),'uzak',len(FAR[6]),'bayt',sum(map(len,bl)))
print(json_:=[[b[0],b[1],*[round(float(x),4) for x in (J[i]-(J[b[1]] if b[1]>=0 else 0))]] for i,b in enumerate(BONES)])
