"""yilan.py <ad>: belden aşağısı yılan. Gövde tüpü + kendi pul dokusu (yordamsal, telifsiz) + kuyruk kemikleri; insan gövdesiyle tek iskelet."""
import sys, json, numpy as np, cv2, os; from scipy.interpolate import CubicSpline
n=sys.argv[1]; O=f'out/{n}'; c=json.load(open('cfg.json'))[n]; Y=c.get('yilan',{}); up=Y.get('bel',1.12); P=json.load(open(O+'/pack.json'))
v=np.fromfile(O+'/v.bin','f4').reshape(-1,3); v[:,1]+=up; v.tofile(O+'/v.bin')
for b in P['bones']: b['head'][1]+=up; b['tail'][1]+=up
hip=next(b for b in P['bones'] if b['name']=='Hips'); bx=hip['head'][0]; y0=up+Y.get('ek',.12)
# eğri: belden iner, arkaya kıvrılır, gövdenin çevresinde halka yapar, kuyruk ucu kalkar
m_=lambda k:.2+(y0-.2)*k
pts=[[bx,y0,0.0],[bx,m_(.78),.012],[bx,m_(.5),.0],[bx,m_(.2),-.12],[bx-.03,.215,-.42]]; R0=.62
for i in range(1,17):
    k=i/16; a=np.pi+.35+k*2*np.pi*1.22; r=R0+.42*k; pts.append([r*np.sin(a),.205-.12*k+.0*i,r*np.cos(a)*.96])
e=np.array(pts[-1]); d=e-np.array(pts[-2]); d/=np.linalg.norm(d); pts+= [(e+d*.2+[0,.07,0]).tolist(),(e+d*.34+[0,.24,0]).tolist(),(e+d*.38+[0,.42,0]).tolist()]
pts=np.array(pts); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; L=s[-1]; C=CubicSpline(s,pts); RN,SG=Y.get('halka',150),28
t=np.linspace(0,1,RN)**1.0; q=C(t*L); T=C(t*L,1); T/=np.linalg.norm(T,axis=1,keepdims=True)
B=np.zeros_like(T); b=np.array([0,0,1.]) # karın yönü: önde +Z, yerde aşağı
for i in range(RN):
    b=b-T[i]*(b@T[i]); b/=np.linalg.norm(b)
    if t[i]>.12: g=np.array([0,-1.,0]); g-=T[i]*(g@T[i]); w=min(1,(t[i]-.12)/.08)*.5; b=b*(1-w)+g*w; b/=np.linalg.norm(b)
    B[i]=b
S=np.cross(T,B); rad=np.interp(t,[0,.05,.12,.2,.4,.7,.9,.97,1],[.128,.150,.176,.198,.195,.15,.07,.04,.02]); wx=np.interp(t,[0,.05,.15],[1.12,1.1,1.0])
u=np.linspace(0,1,SG+1); a=u*2*np.pi; V=[];U=[]
for i in range(RN):
    ca,sa=np.cos(a)[:,None],np.sin(a)[:,None]; V.append(q[i]+(B[i]*ca*(.93 if t[i]>.15 else 1)+S[i]*sa*wx[i])*rad[i]); U.append(np.stack([u,np.full(SG+1,t[i]*L/Y.get('doseme',.62))],1))
V=np.concatenate(V); U=np.concatenate(U); I=np.arange(RN*(SG+1)).reshape(RN,SG+1); f=np.concatenate([np.stack([I[:-1,:-1],I[1:,:-1],I[:-1,1:]],-1).reshape(-1,3),np.stack([I[:-1,1:],I[1:,:-1],I[1:,1:]],-1).reshape(-1,3)])
N=np.zeros_like(V); fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]); 
for k in range(3): np.add.at(N,f[:,k],fn)
G=N.reshape(RN,SG+1,3); G[:,0]=G[:,-1]=G[:,0]+G[:,-1]; N=G.reshape(-1,3); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
if ((V-np.repeat(q,SG+1,0))*N).sum()<0: f=f[:,::-1]; N=-N
V[:,1]-=min(0,V[:,1].min()-.0)
# kemikler
K=Y.get('kemik',13); kt=np.linspace(0,1,K+1); kt=kt**1.0; kp=C(kt*L); nb=len(P['bones']); hi=[b['name'] for b in P['bones']].index('Hips')
for i in range(K): P['bones'].append({'name':f'Kuyruk{i+1}','parent':hi if i==0 else nb+i-1,'head':kp[i].tolist(),'tail':kp[i+1].tolist()})
x=np.repeat(t,SG+1)*K-.5; i0=np.clip(np.floor(x).astype(int),0,K-1); i1=np.clip(i0+1,0,K-1); w=np.clip(x-np.floor(x),0,1); w[x<0]=0; w=w*w*(3-2*w); J=np.zeros((len(V),4),'u1'); W=np.zeros((len(V),4),'f4'); J[:,0]=nb+i0; J[:,1]=nb+i1; W[:,0]=1-w; W[:,1]=w
top=np.clip(1-np.repeat(t,SG+1)/.05,0,1); J[:,2]=hi; W[:,:2]*=(1-top)[:,None]; W[:,2]=top
for nme,ar,ty in (('v2',V,'f4'),('n2',N,'f4'),('uv2',U,'f4'),('i2',f,'u4'),('j2',J,'u1'),('w2',W,'f4')): ar.astype(ty).tofile(f'{O}/{nme}.bin')
json.dump(P,open(O+'/pack.json','w'))
# pul dokusu: 512x512, v yönünde döşenir. u=0/1 karın ortası
H,Wd=512,512; yy,xx=np.mgrid[:H,:Wd]; uu=(xx+.5)/Wd; vv=(yy+.5)/H; cols=Y.get('sutun',22); rows=14; best=np.full((H,Wd),9.); idc=np.zeros((H,Wd)); 
for dr in (-1,0,1):
    r=np.floor(vv*rows)+dr; off=(np.mod(r,2))*.5; cx=np.floor(uu*cols-off+.5)+off; dx=(uu*cols-cx); dy=(vv*rows-(r+.5)); dd=np.maximum(np.abs(dx)*1.0+np.abs(dy-.1)*.62,np.hypot(dx*.9,dy*.68)); m=dd<best; best[m]=dd[m]; idc[m]=(np.mod(cx,cols)*7.31+np.mod(r,rows)*3.77)[m]
hs=np.clip(1-best/.62,0,1)**.55; rnd=np.mod(np.sin(idc*12.9898)*43758.5,1); bd=np.minimum(uu,1-uu); bel=np.clip((.145-bd)/.012,0,1); sv=np.mod(vv*7+.35*(bd/.145)**2,1); hb=np.clip(np.minimum(sv,1-sv)*7,0,1)**.6*(.75+.25*sv); edge=np.exp(-((bd-.152)/.012)**2)
top_=np.clip((bd-.40)/.1,0,1); g1,g2,g3,go,cr=[np.array(z)/255. for z in (Y.get('koyu',[10,58,44]),Y.get('orta',[24,122,86]),Y.get('acik',[96,190,120]),Y.get('altin',[214,162,72]),Y.get('karin',[226,200,142]))]
pat=np.clip(np.sin(vv*2*np.pi*2+np.cos(uu*2*np.pi)*1.6)*.5+.5,0,1)**2; col=g1+(g2-g1)*(hs*(.55+.45*rnd))[...,None]; col=col+(g3-col)*((hs**3)*.35*pat)[...,None]; dia=np.clip(1-(np.abs(bd-.5)/.085+np.abs(np.mod(vv*2,1)-.5)/.30),0,1)**.5; col=col*(1-(dia*.85)[...,None])+(go*(.45+.6*hs[...,None]))*(dia*.85)[...,None]
col=col*(1-bel[...,None])+cr*(.55+.45*hb[...,None])*bel[...,None]; col=col*(1-edge[...,None]*.9)+go*(.6+.5*hs[...,None])*edge[...,None]*.9; h=hs*(1-bel)+hb*bel+edge*.25; col*=(.5+.5*np.clip(h*1.5,0,1))[...,None]
hp=np.pad(cv2.GaussianBlur(np.tile(h,(3,3)).astype('f4'),(0,0),1.0),0)[H-1:2*H+1,Wd-1:2*Wd+1]; gx=(hp[1:-1,2:]-hp[1:-1,:-2])*2.2; gy=(hp[2:,1:-1]-hp[:-2,1:-1])*2.2; nr=np.stack([-gx,gy,np.ones_like(gx)],-1); nr/=np.linalg.norm(nr,axis=-1,keepdims=True)
sv_=lambda k,a:cv2.imwrite(f'{O}/{k}.png',(np.clip(a,0,1)*255+.5).astype('u1')[...,::-1]); sv_('color2',col); sv_('normal2',nr*.5+.5); met=np.clip(edge+dia*.8,0,1); sv_('orm2',np.stack([.45+.55*np.clip(h*1.4,0,1),.62-.22*hs+.1*bel-.12*met,.12+.75*met],-1)); print(n,'kuyruk üçgen',len(f),'uzunluk',round(L,2))
