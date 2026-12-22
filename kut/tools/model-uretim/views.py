"""views.py <ad,ad>: ön görsel -> ağa oturt; arka/yan görünüşleri ağın kendi çiziminden (img2img) üret. Hepsi aynı kareye hizalı."""
import sys, json, os, time, numpy as np, cv2, torch
from PIL import Image
from bake import load, proj, AX, norm, ao
from scipy import ndimage as ndi; from scipy.spatial import cKDTree
N=1024
def zbuf(V,F,view,h):
    """ortografik üçgen çizimi (nokta serpme + dolgu): derinlik ve üçgen no"""
    r=np.random.default_rng(0); tri=V[F]; ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); k=np.clip(np.ceil(ar/(h*1.12/N)**2*2.2),1,40).astype(int); id=np.repeat(np.arange(len(F)),k); a=r.random((len(id),2)); fl=a.sum(1)>1; a[fl]=1-a[fl]; t=tri[id]; P=t[:,0]+(t[:,1]-t[:,0])*a[:,:1]+(t[:,2]-t[:,0])*a[:,1:]
    u,v,z=proj(P,view,h); i=np.clip((v*N).astype(int),0,N-1)*N+np.clip((u*N).astype(int),0,N-1); o=np.argsort(z); D=np.full(N*N,-1e9); I=np.full(N*N,-1); D[i[o]]=z[o]; I[i[o]]=id[o]; X=np.zeros((N*N,3)); X[i[o]]=P[o]
    return I.reshape(N,N),X.reshape(N,N,3)
def fit_front(name,cfg,V,F,h):
    """kesilmiş görseli ağın silüetine sığdır (kutu + satır bazlı ince ayar)"""
    im=np.array(Image.open(f'hi/{name}-kesik.png')).astype(np.float32); a=im[...,3]>127; I,X=zbuf(V,F,'front',h); m=ndi.binary_fill_holes(ndi.binary_closing(I>=0,iterations=1))
    bb=lambda q:(np.where(q.any(0))[0][[0,-1]],np.where(q.any(1))[0][[0,-1]]); (ax,ay),(bx,by)=bb(a),bb(m); sx=(ax[1]-ax[0])/(bx[1]-bx[0]); sy=(ay[1]-ay[0])/(by[1]-by[0])
    # arka planı kenardan içe doldur ki silüet kenarı beyaz çalmasın
    # ışık temizliği: görselin yönlü ışığı (geniş alan parlaklığı) düzleştirilir, ayrıntı kalır
    w=a.astype(np.float32); L=im[...,:3]@np.array([.3,.59,.11],np.float32); sg=a.shape[0]*.05; bl=cv2.GaussianBlur(L*w,(0,0),sg)/np.maximum(cv2.GaussianBlur(w,(0,0),sg),1e-3); mean=L[a].mean(); im[...,:3]*=np.clip((mean/np.maximum(bl,8))**cfg.get('isik',.55),.5,1.7)[...,None]
    x=im[...,:3]; g=x.max(2,keepdims=True); hot=(g>205)&((g-x.min(2,keepdims=True))<60); im[...,:3]=np.where(hot,x*(205/g)**.6,x)
    if cfg.get('zemin'): x=im[...,:3]; a=a&~((x.max(2)>cfg['zemin'])&((x.max(2)-x.min(2))<16))
    if cfg.get('mavisiz'): x=im[...,:3]; g=x.mean(2,keepdims=True); im[...,:3]=np.where((x[...,2:]>x[...,:1]+6),g*np.array([1.0,.9,.86],np.float32)*.8,x)
    e=ndi.binary_erosion(a,iterations=cfg.get('kenar',5)); e=e if e.any() else a; q=ndi.distance_transform_edt(~e,return_distances=False,return_indices=True); rgb=im[q[0],q[1],:3]
    def warp(p): dx,dy,kx,ky=p; xx,yy=np.meshgrid(np.arange(N),np.arange(N)); return ((xx-bx.mean())*sx*kx+ax.mean()+dx).astype(np.float32),((yy-by.mean())*sy*ky+ay.mean()+dy).astype(np.float32)
    best=None; p=np.array([0,0,1,1.]); st=np.array([8,8,.02,.02]); af=a.astype(np.float32); sc=lambda p:(lambda w:(np.logical_and(w,m).sum()/np.logical_or(w,m).sum()))(cv2.remap(af,*warp(p),cv2.INTER_LINEAR)>.5); best=sc(p)
    for _ in range(5):
        for i in range(4):
            for s in (-1,1):
                q=p.copy(); q[i]+=s*st[i]; c=sc(q)
                if c>best: best,p=c,q
        st/=1.8
    out=cv2.remap(rgb,*warp(p),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); print(name,'silüet uyumu',round(float(best),3)); return out,I,X
def main(names):
    todo=[]
    for name in names:
        cfg=json.load(open('cfg.json'))[name]; h=cfg['height']; M=load(name,cfg); V=np.asarray(M.vertices); F=np.asarray(M.faces); fn=np.asarray(M.vertex_normals); os.makedirs('views',exist_ok=True)
        front,I,X=fit_front(name,cfg,V,F,h); Image.fromarray(front.clip(0,255).astype(np.uint8)).save(f'views/{name}-front.png'); 
        ny=json.load(open(f'out/eklem-{name}.json'))['neck'][1]*h if os.path.exists(f'out/eklem-{name}.json') else cfg['joints']['neck'][1]*h
        for v in cfg.get('yon',('back','left','right')):
            I2,X2=zbuf(V,F,v,h); m=I2>=0; P=X2[m]; Nn=norm(fn[F[I2[m]]].mean(1)); mr=cfg.get('ayna'); sg=-1 if (mr=='R' and v=='left') or (mr=='L' and v=='right') else 1; Q=P*[sg,1,1]; Q[:,0]-=(np.sign(Q[:,0])*np.minimum(np.abs(Q[:,0])*.8,.62*np.abs(P[:,2])+.006*h)) *np.clip((ny-P[:,1])/(.04*h),0,1) if v!='back' else 0; u,q,_=proj(Q,'front',h); C=np.stack([ndi.map_coordinates(front[...,k].astype(np.float32),[q*N,u*N],order=1,mode='nearest') for k in range(3)],1)
            if v=='back' and cfg.get('sirt'): # sırt: ön görünüşün izi yerine renk bölgeleri [y0,y1,x0,x1,r,g,b]; ayrıntıyı img2img ekler
                rn=np.random.default_rng(2); px,py=P[:,0]/h,P[:,1]/h
                for b_ in cfg['sirt']: k=(py>b_[0])&(py<b_[1])&(px>b_[2])&(px<b_[3]); C[k]=np.array(b_[4:7],float)*(.88+.24*rn.random((k.sum(),1)))
            elif v=='back': # yüzün tersi: saç/zırh rengi
                hb=cfg.get('backhead'); 
                if hb: k=(P[:,1]/h>hb[0])&(P[:,1]/h<hb[1])&(np.abs(P[:,0])<hb[2]*h); C[k]=np.array(hb[3:6])*(0.7+0.6*np.random.default_rng(1).random((k.sum(),1)))
            else: C=C*0.55+C.mean(0)*0.45 if False else C
            g=C.mean(1,keepdims=True); L=norm(np.array([[.25,.7,0]])+AX[v][1]*.75); sh=(.45+.75*np.maximum(0,Nn@L[0]))[:,None]; C=C if (v=='back' and cfg.get('sirt')) else (g*.25+C*.75)*.55+C.mean(0)*.45*1.0; im=np.full((N,N,3),205.); im[m]=(C*sh*1.25).clip(0,255); f=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True); mm=ndi.binary_closing(m,iterations=2); im=np.where(mm[...,None],im[f[0],f[1]],205); im=cv2.GaussianBlur(im.astype(np.uint8),(0,0),.8); Image.fromarray(im).save(f'views/_{name}-{v}.png'); todo.append((name,v,cfg,mm))
    if '--kaba' in sys.argv: return
    from diffusers import StableDiffusionXLImg2ImgPipeline; import transformers; transformers.logging.set_verbosity_error(); src=open('img.py').read().split("pipe.set_progress")[0].replace("StableDiffusionXLPipeline(","StableDiffusionXLImg2ImgPipeline("); g=dict(globals()); exec('from diffusers import StableDiffusionXLImg2ImgPipeline\n'+src,g); pipe=g['pipe']; pipe.set_progress_bar_config(disable=True); PR=json.load(open('prompts.json'))
    for name,v,cfg,mm in todo:
        t=time.time(); core=(PR[name].get('arka') if v=='back' else None) or PR[name].get('core') or PR[name]['p'].split('empty hands, ')[-1].split(', stylized')[0]; side={'back':'rear view from behind, back turned to camera, back of the head','left':'side profile view','right':'side profile view'}[v]
        im=pipe(f"{side}, 3D game character, {core}, plain light gray background",image=Image.open(f'views/_{name}-{v}.png'),strength=cfg.get('str',.5),num_inference_steps=8,guidance_scale=0,generator=torch.Generator().manual_seed(3)).images[0]
        a=np.array(im).astype(np.float32); e=ndi.binary_erosion(mm,iterations=3); q=ndi.distance_transform_edt(~e,return_distances=False,return_indices=True); Image.fromarray(a[q[0],q[1]].astype(np.uint8)).save(f'views/{name}-{v}.png'); print(name,v,round(time.time()-t),flush=True)
    for name in names: # yüz yakın planı: ön görünüşün baş kesiti büyütülüp ayrıntılandırılır (aynı hizada kalır)
        cfg=json.load(open('cfg.json'))[name]; b=cfg.get('yuz')
        if not b: continue
        t=time.time(); f=Image.open(f'views/{name}-front.png'); q=lambda u,v:((u/1.12+.5)*N,(.5-(v-.5)/1.12)*N); x,y=q(b[0],b[1]); r=b[2]/1.12*N; im=f.crop((x-r,y-r,x+r,y+r)).resize((1024,1024),Image.LANCZOS); im.save(f'views/_{name}-yuz.png')
        out=pipe(cfg['yuzp'],image=im,strength=cfg.get('yuzstr',.4),num_inference_steps=10,guidance_scale=0,generator=torch.Generator().manual_seed(cfg.get('yuzs',5))).images[0]; a=np.array(out).astype(np.float32); o=np.array(im).astype(np.float32)
        lo=lambda z:cv2.GaussianBlur(z,(0,0),40); a=np.clip(a+(lo(o)-lo(a)),0,255); Image.fromarray(a.astype(np.uint8)).save(f'views/{name}-yuz.png'); print(name,'yuz',round(time.time()-t),flush=True)
main([x for x in sys.argv[1].split(',')])
