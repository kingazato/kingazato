"""Al Karısı'nın bedeni: MakeHuman CC0 temel ağından yaşlı, bir deri bir kemik kadın. Çıktı: $CIKTI/kadin.npz (metre, ayak y=0)"""
import os, sys, numpy as np; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../model-uretim/sahmeran')); from ortak import *
V,VT,F,FT,G=oku(); V0=V.copy()*.1; A='macrodetails/'; T=lambda ad,w: hedef(V,ad,w)
T(A+'asian-female-old',.75); T(A+'caucasian-female-old',.25); T(A+'universal-female-old-minmuscle-minweight',1.); T('head/head-age-incr',.7); T('head/head-fat-decr',.8); T('head/head-oval',.5); T('chin/chin-triangle',.4)
for s in 'lr':
    for ad,w in (('cheek-bones-incr',.9),('cheek-volume-decr',.9),('cheek-inner-decr',.9)): T(f'cheek/{s}-{ad}',w)
    for ad,w in (('eye-bag-incr',.8),('eye-push1-in',.8),('eye-push2-in',.6),('eye-scale-incr',.6)): T(f'eyes/{s}-{ad}',w)
for ad,w in (('mouth/mouth-angles-down',.5),('mouth/mouth-lowerlip-volume-decr',.9),('mouth/mouth-upperlip-volume-decr',.9),('mouth/mouth-scale-horiz-decr',.8),('mouth/mouth-scale-depth-decr',1.),('mouth/mouth-trans-in',.7),('mouth/mouth-trans-backward',.7),('nose/nose-hump-incr',.8),('nose/nose-curve-convex',.7),('nose/nose-scale-depth-incr',.5),('nose/nose-point-down',.8),('nose/nose-scale-horiz-decr',.6),('nose/nose-width3-decr',.6),('chin/chin-prominent-incr',.4),('chin/chin-width-decr',.8)):
    if os.path.exists(MH+'targets/'+ad+'.target'): T(ad,w)
    else: print('yok',ad)
for ad,w in (('eyebrows-left-down',.8),('eyebrows-right-down',.8),('mouth-compression',.4),('neck-platysma',.8),('nose-left-elevation',.5),('nose-right-elevation',.5),('eye-left-opened-up',.5),('eye-right-opened-up',.5)):
    p='expression/units/caucasian/'+ad; T(p,w) if os.path.exists(MH+'targets/'+p+'.target') else print('yok',ad)
V*=.1; b=F[G['body']]; nb=int(b.max())+1; y0=V[:nb,1].min(); k=1.86/(V[:nb,1].max()-y0); V=(V-[0,y0,0])*k
J={g[6:]:V[np.unique(F[G[g]])].mean(0) for g in G if g.startswith('joint-')}
# ağız içi: bozulmamış ağda dışarıdan görünmeyen yüzler (yüz inceltilince dışarı taşıyorlardı)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import arac as X; t=np.concatenate([b[:,[0,1,2]],b[:,[0,2,3]]]); ht=X.agac(V0[:nb],t); ce=V0[:nb][t].mean(1); fn=X.nrm(np.cross(V0[t[:,1]]-V0[t[:,0]],V0[t[:,2]]-V0[t[:,0]])); D=X.yonler(48)
gor=np.array([sum(d@fn[i]>.05 and ht.ray_cast(X.Vector(ce[i]+fn[i]*.002),X.Vector(d),4.)[0] is None for d in D) for i in range(len(t))]); print('görünmeyen',(gor<3).sum(),'/',len(t))
np.savez(os.environ['CIKTI']+'/kadin.npz',gor=gor,V=V[:nb],F=b,**{'j_'+k:v for k,v in J.items()}); print({k:J[k].round(3).tolist() for k in ('pelvis','spine-2','neck','head','head-2','l-shoulder','l-elbow','l-hand','l-finger-1-4','l-finger-3-4','l-finger-5-4','l-eye','l-upper-leg') if k in J}); g=V[:nb]; print(g.min(0),g.max(0)); m=(abs(g[:,0])<.02)&(g[:,1]>1.55); print('yüz ön z',g[m][:,2].max(), 'burun y',g[m][g[m][:,2].argmax()])
