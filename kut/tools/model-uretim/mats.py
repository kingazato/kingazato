import numpy as np, cv2, colorsys
def blur(img,mk,s): 
    a=cv2.GaussianBlur(img*mk[...,None] if img.ndim==3 else img*mk,(0,0),s); b=cv2.GaussianBlur(mk.astype(np.float32),(0,0),s); return a/np.maximum(b[...,None] if img.ndim==3 else b,1e-4)
def paint(name,cfg,O,T,mk,P,N,C,A,nt,pad):
    sr=C; mx,mn=sr.max(1),sr.min(1); sat=(mx-mn)/np.maximum(mx,1e-4); lum=sr@[.3,.59,.11]; hue_warm=(sr[:,0]>sr[:,2]*1.7)
    m=cfg.get('mat',{}); f=lambda k,d:m.get(k,d)
    col=sr*(0.62+0.38*np.clip(A,0,1)[:,None])*f('gain',1.12)
    g=col.mean(1,keepdims=True); col=np.clip(g+(col-g)*f('sat',1.08),0,1)
    y=P[:,1]/cfg['height']; metal=np.clip((0.34-sat)/0.2,0,1)*np.clip((lum-0.10)/0.18,0,1)*f('metal',0.6)
    for r in m.get('skin',[]): # [y0,y1,yarıçap]: metal olmayan bölge
        k=(y>r[0])&(y<r[1])&(np.abs(P[:,0])<r[2]*cfg['height']); metal[k]*=r[3] if len(r)>3 else 0.0
    for r in m.get('kurk',[]): # [y0,y1,x0,x1] kürk/kumaş kutusu: metal yok
        k=(y>r[0])&(y<r[1])&(np.abs(P[:,0]/cfg['height'])>r[2])&(np.abs(P[:,0]/cfg['height'])<r[3]); metal[k]=0
    rough=np.clip(f('rough',0.9)-0.30*metal/max(f('metal',.6),.01)-0.45*(lum-0.3),0.34,0.98)
    em=np.zeros(len(P)); e=f('glow',None)
    if e: # [eşik parlaklık, eşik doygunluk, 'warm'|'cool'|'any', kazanç]
        ok=(mx>e[0])&(sat>e[1]); ok&= hue_warm if e[2]=='warm' else (sr[:,2]>=sr[:,0]) if e[2]=='cool' else True; em=np.clip((mx-e[0])/(1-e[0])*2,0,1)*ok*np.clip((N[:,2]-.15)/.35,0,1)
    for q in m.get('eyes',[]): d=np.linalg.norm((P-np.array(q[:3])*cfg['height'])/(np.array(q[3:6])*cfg['height']),axis=1); em=np.maximum(em,np.clip(1.3-d,0,1)*np.clip((N[:,2]-.2)/.4,0,1)); 
    def img(a,fill): 
        o=np.zeros((T,T,a.shape[1]),np.float32); o[mk]=a; return pad(o,mk)
    sv=lambda n,a:cv2.imwrite(f'{O}/{n}.png',(np.clip(a,0,1)*255+.5).astype(np.uint8)[...,::-1])
    ci=img(col,0); sh=ci+f('keskin',0.7)*(ci-cv2.GaussianBlur(ci,(0,0),1.6)); sv('color',sh); sv('normal',img(nt*.5+.5,0)); sv('orm',img(np.stack([np.clip(A*1.05,0,1),rough,metal],1),0))
    if em.max()>0.05: ec=np.array(cfg.get('emit',[1,.45,.15])); sv('emit',cv2.GaussianBlur(img(em[:,None]*ec,0),(0,0),0.8))
