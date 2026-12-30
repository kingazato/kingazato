"""Kahraman bedeni: MakeHuman (CC0) temel ağından erkek beden. Yumruklar kapalı, ağırlıklar oyunun kemiklerine indirgenmiş.
insan(ad, hedefler, boy, sik) -> dict(V, F(dörtlü), J{eklem}, W(n,kemik), K kemik adları). Önbellek: $CIKTI/insan_<ad>.npz"""
import os, sys, json, numpy as np
B_=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(B_,'../model-uretim/sahmeran')); sys.path.insert(0,os.path.join(B_,'../onder'))
from ortak import *
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def Rd(ax,g): # eksen çevresinde derece
    a=nrm(np.asarray(ax,float)); g=np.radians(g); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(g)*K+(1-np.cos(g))*K@K
KEM=['Hips','Chest','Head']+[k+s for s in('.L','.R') for k in('UpperArm','Forearm','Hand','Thigh','Shin','Foot')]
def esle(b): # MakeHuman kemiği -> oyun kemiği (pay)
    s=b[-2:] if b[-2:] in('.L','.R') else ''; t=b[:-2] if s else b
    for on,h in (('upperarm','UpperArm'),('lowerarm','Forearm'),('wrist','Hand'),('metacarpal','Hand'),('finger','Hand'),('upperleg','Thigh'),('lowerleg','Shin'),('foot','Foot'),('toe','Foot')):
        if t.startswith(on): return [(h+s,1.)]
    if t.startswith('shoulder'): return [('Chest',.62),('UpperArm'+s,.38)]
    if t in('root','pelvis','spine05'): return [('Hips',1.)]
    if t=='spine04': return [('Hips',.6),('Chest',.4)]
    if t in('spine03','spine02','spine01','breast','clavicle'): return [('Chest',1.)]
    if t=='neck01': return [('Chest',.75),('Head',.25)]
    if t=='neck02': return [('Chest',.35),('Head',.65)]
    return [('Head',1.)]
def insan(ad,hed,boy=1.80,sik=1.,kol=0.,bas=1.,yeniden=False):
    yol=f"{os.environ['CIKTI']}/insan_{ad}.npz"
    if os.path.exists(yol) and not yeniden: z=np.load(yol,allow_pickle=True); return {k:z[k].item() if z[k].dtype==object else z[k] for k in z.files}
    V,VT,F,FT,G=oku()
    for t,w in hed: hedef(V,t,w) if os.path.exists(MH+'targets/'+t+'.target') else print('YOK',t)
    sk=json.load(open(MH+'rigs/default.mhskel')); wg=json.load(open(MH+'rigs/default_weights.mhw'))['weights']; b=F[G['body']]; nb=int(b.max())+1
    j=lambda n:V[sk['joints'][n]].mean(0); kem=sk['bones']; H={k:j(v['head']) for k,v in kem.items()}; T={k:j(v['tail']) for k,v in kem.items()}
    # --- parmaklar: dünya dönüşleri (kök → uç)
    D={k:(np.eye(3),np.zeros(3)) for k in kem}
    cocuk={}; [cocuk.setdefault(v['parent'],[]).append(k) for k,v in kem.items()]
    def dondur(k,R,O): # k ve altı O çevresinde R ile döner
        A,t=D[k]; D[k]=(R@A,R@(t-O)+O); [dondur(c,R,O) for c in cocuk.get(k,[])]
    P=lambda k,x:D[k][0]@x+D[k][1]
    for s in('.L','.R'):
        if kol: dondur('upperarm01'+s,Rd((0,0,1),(kol if s=='.L' else -kol)),H['upperarm01'+s])
        en=nrm(P('finger5-1'+s,H['finger5-1'+s])-P('finger2-1'+s,H['finger2-1'+s])); bo=nrm(P('finger3-1'+s,H['finger3-1'+s])-P('wrist'+s,H['wrist'+s])); av=nrm(np.cross(en,bo)); bas_=nrm(P('finger1-2'+s,H['finger1-2'+s])-P('wrist'+s,H['wrist'+s]))
        # avuç yönü: başparmak ucu, elin sırtından avuca bakan tarafta
        if av@(P('finger1-3'+s,T['finger1-3'+s])-P('finger3-1'+s,H['finger3-1'+s]))<0: av=-av
        eks=nrm(np.cross(bo,av)) # bu eksende +açı parmağı avuca büker
        for f in range(2,6):
            yan=(f-3.4)*-3.*sik
            for i,g in ((1,74+(f-2)*3),(2,96),(3,62)):
                k=f'finger{f}-{i}{s}'; dondur(k,Rd(eks,g*sik),P(k,H[k]))
                if i==1: dondur(k,Rd(av,yan*(1 if s=='.L' else -1)),P(k,H[k]))
        k='finger1-1'+s; dondur(k,Rd(bo,(1 if (np.cross(bo,bas_)@av)>0 else -1)*34*sik),P(k,H[k])); dondur(k,Rd(eks,16*sik),P(k,H[k]))
        for i,g in((2,40),(3,52)):
            k=f'finger1-{i}{s}'; d=nrm(P(k,T[k])-P(k,H[k])); hd=nrm(en*(1 if en@d>0 else 1)); ax=nrm(np.cross(d,nrm(en*.9+av*.35))); dondur(k,Rd(ax,g*sik),P(k,H[k]))
    n=len(V); S=np.zeros((n,3)); w0=np.zeros(n); W=np.zeros((n,len(KEM)))
    for k,L in wg.items():
        i=np.array([int(x[0]) for x in L]); w=np.array([x[1] for x in L]); R,t=D[k]; S[i]+=w[:,None]*(V[i]@R.T+t); w0[i]+=w
        for h,p in esle(k): W[i,KEM.index(h)]+=w*p
    m=w0>1e-6; X=V.copy(); X[m]=S[m]/w0[m][:,None]; W[m]/=W[m].sum(1,keepdims=True)
    y0=X[:nb,1].min(); k=boy/(X[:nb,1].max()-y0); f=lambda p:(np.asarray(p)-[0,y0,0])*k
    J={q:f(P(q,H[q])) for q in kem}; J.update({q+'_uc':f(P(q,T[q])) for q in kem}); r=dict(V=f(X)[:nb],F=b,W=W[:nb],J=J,K=np.array(KEM),G=X[:0])
    # gözler ayrı ağ
    for g in ('helper-l-eye','helper-r-eye'): i=np.unique(F[G[g]]); q=np.full(len(V),-1); q[i]=np.arange(len(i)); r[g]=f(X)[i]; r[g+'_F']=q[F[G[g]]]
    np.savez(yol,**{k:(np.array(v,dtype=object) if isinstance(v,dict) else v) for k,v in r.items()}); return r
YUZ_S=[('macrodetails/asian-male-young',.45),('macrodetails/caucasian-male-young',.55)]
SUIKAST=YUZ_S+[('macrodetails/universal-male-young-averagemuscle-averageweight',.45),('macrodetails/universal-male-young-maxmuscle-minweight',.55),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.45),('macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',.45),('upperlegs-height-incr' if 0 else 'armslegs/upperlegs-height-incr',.25),('armslegs/lowerlegs-height-incr',.25)]+[(f'cheek/{q}-cheek-bones-incr',.5) for q in 'lr']+[('chin/chin-width-incr',.25),('chin/chin-prominent-incr',.35)]
YIGIT=[('macrodetails/asian-male-young',.40),('macrodetails/caucasian-male-young',.60),('macrodetails/universal-male-young-maxmuscle-averageweight',1.),('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.8),('head/head-square',.45),('chin/chin-width-incr',.45),('chin/chin-prominent-incr',.35),('head/head-age-incr',.35),('nose/nose-scale-vert-incr',.25)]+[(f'cheek/{q}-cheek-bones-incr',.35) for q in 'lr']
if __name__=='__main__':
    for ad,h,b in (('suikast',SUIKAST,1.79),('yigit',YIGIT,1.80)):
        r=insan(ad,h,b,yeniden=True); print(ad,r['V'].shape,{k:np.round(r['J'][k],3).tolist() for k in ('pelvis.L','spine03','neck01','head','head_uc','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','finger3-1.L','upperleg01.L','lowerleg01.L','foot.L','foot.L_uc')}); kaydet(f"{os.environ['CIKTI']}/insan_{ad}.glb",[('b',r['V'],r['F'],[.75,.6,.5]),('g1',r['helper-l-eye'],r['helper-l-eye_F'],[.9,.9,.9]),('g2',r['helper-r-eye'],r['helper-r-eye_F'],[.9,.9,.9])])
