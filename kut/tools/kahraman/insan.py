"""Kahraman bedeni: MakeHuman (CC0) temel ağından erkek beden. Yumruklar kapalı, ağırlıklar oyunun kemiklerine indirgenmiş.
insan(ad, hedefler, boy, sik) -> dict(V, F(dörtlü), J{eklem}, W(n,kemik), K kemik adları). Önbellek: $CIKTI/insan_<ad>.npz"""
import os, sys, json, numpy as np
B_=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(B_,'../model-uretim/sahmeran')); sys.path.insert(0,os.path.join(B_,'../onder'))
from ortak import *
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def Rd(ax,g): # eksen çevresinde derece
    a=nrm(np.asarray(ax,float)); g=np.radians(g); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(g)*K+(1-np.cos(g))*K@K
YANA=-2.5 # parmakların birbirine yaslanması (derece)
PARM=(46,58,70,78) # parmak köklerinin kapanması (işaretten serçeye)
BASP=[1.6,-.2,1.5,-.4,55,45] # başparmak hedefleri: işaret/orta parmağın dış yüzüne pay (avuç, el yönü), en çok dönme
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
            yan=(3.5-f)*YANA*sik; k=f'finger{f}-1{s}'; d0=nrm(P(k,T[k])-P(k,H[k])); d1=nrm(d0-av*(d0@av)); g0=np.degrees(np.arctan2(np.cross(d1,bo)@av,d1@bo)); dondur(k,Rd(av,g0),P(k,H[k])) # parmak açıklığı kapanır
            for i,g in ((1,PARM[f-2]),(2,(90,92,92,80)[f-2]),(3,(56,58,56,46)[f-2])):
                k=f'finger{f}-{i}{s}'; dondur(k,Rd(eks,g*sik),P(k,H[k]))
                if i==1: dondur(k,Rd(av,yan*(1 if s=='.L' else -1)),P(k,H[k]))
        # başparmak: kökten avucun önüne döner, iki boğumu işaret ve orta parmağın üstüne yaslanır (hedefe adım adım yönelir)
        ort=lambda f:(P(f'finger{f}-2{s}',H[f'finger{f}-2{s}'])+P(f'finger{f}-2{s}',T[f'finger{f}-2{s}']))/2; dis=nrm(av+bo*.35); y_=float(np.linalg.norm(H['finger2-2'+s]-T['finger2-2'+s])); kal=.42*y_
        hed_=[ort(2)*.75+ort(3)*.25+nrm(av*.5+bo)*kal*0+av*0, ort(3)]; ust=nrm(np.cross(en,P('finger3-2'+s,T['finger3-2'+s])-P('finger3-2'+s,H['finger3-2'+s]))); ust=ust if ust@bo<0 or ust@av>0 else -ust
        hd2=ort(2)*.5+ort(3)*.5+av*kal*BASP[0]+bo*kal*BASP[1]; hd3=ort(3)*.8+ort(4)*.2+av*kal*BASP[2]+bo*kal*BASP[3]
        def yon(k,ucu,hedef_,en_cok): # k kemiğinin ucunu hedefe çevir
            o=P(k,H[k]); a_=nrm(ucu()-o); b_=nrm(hedef_-o); c_=np.cross(a_,b_); g=np.degrees(np.arctan2(np.linalg.norm(c_),a_@b_)); dondur(k,Rd(c_,min(g,en_cok)),o) if g>.1 else None
        yon('finger1-1'+s,lambda:P('finger1-2'+s,T['finger1-2'+s]),hd2,BASP[4]); yon('finger1-2'+s,lambda:P('finger1-2'+s,T['finger1-2'+s]),hd2,BASP[5]); yon('finger1-3'+s,lambda:P('finger1-3'+s,T['finger1-3'+s]),hd3,60)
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
AYCA=[('macrodetails/asian-female-young',.50),('macrodetails/caucasian-female-young',.50),('macrodetails/universal-female-young-averagemuscle-averageweight',.45),('macrodetails/universal-female-young-maxmuscle-averageweight',.55),('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',.55),('breast/female-young-averagemuscle-averageweight-mincup-averagefirmness',.55),('torso/torso-scale-horiz-incr',.12),('armslegs/upperlegs-height-incr',.20),('armslegs/lowerlegs-height-incr',.20),('head/head-oval',.35)]
if __name__=='__main__':
    for ad,h,b in (('suikast',SUIKAST,1.79),('yigit',YIGIT,1.80),('ayca',AYCA,1.79)):
        if len(sys.argv)>1 and ad not in sys.argv[1:]: continue
        r=insan(ad,h,b,yeniden=True); print(ad,r['V'].shape,{k:np.round(r['J'][k],3).tolist() for k in ('pelvis.L','spine03','neck01','head','head_uc','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','finger3-1.L','upperleg01.L','lowerleg01.L','foot.L','foot.L_uc')}); kaydet(f"{os.environ['CIKTI']}/insan_{ad}.glb",[('b',r['V'],r['F'],[.75,.6,.5]),('g1',r['helper-l-eye'],r['helper-l-eye_F'],[.9,.9,.9]),('g2',r['helper-r-eye'],r['helper-r-eye_F'],[.9,.9,.9])])
