"""Temel gövde: MakeHuman CC0 ağı + yüz ve beden ayarları. Çıktı: govde.npz (ölçek metre, ayak y=0 değil; kalça hizası sonra)."""
from ortak import *
V,VT,F,FT,G=oku(); n=len(V)
A='macrodetails/'
hedef(V,A+'asian-female-young',.42); hedef(V,A+'caucasian-female-young',.58)
hedef(V,A+'universal-female-young-averagemuscle-averageweight',.55); hedef(V,A+'universal-female-young-maxmuscle-averageweight',.25); hedef(V,A+'universal-female-young-averagemuscle-minweight',.20)
hedef(V,A+'proportions/female-young-averagemuscle-averageweight-idealproportions',.8)
def T(ad,w): hedef(V,ad,w)
for s in 'lr':
    T(f'cheek/{s}-cheek-bones-incr',.55); T(f'cheek/{s}-cheek-volume-decr',.25); T(f'cheek/{s}-cheek-inner-decr',.2)
    T(f'eyes/{s}-eye-corner2-up',.55); T(f'eyes/{s}-eye-scale-incr',.35); T(f'eyes/{s}-eye-height2-incr',.15); T(f'eyes/{s}-eye-epicanthus-in',.15); T(f'eyes/{s}-eye-bag-decr',.5)
    T(f'ears/{s}-ear-wing-decr',.5); T(f'ears/{s}-ear-shape-pointed',.55)
T('head/head-oval',.45); T('chin/chin-triangle',.28); T('chin/chin-width-decr',.25); T('chin/chin-prominent-incr',.1)
T('eyebrows/eyebrows-angle-up',.55); T('neck/neck-scale-vert-incr',.35) if os.path.exists(MH+'targets/neck/neck-scale-vert-incr.target') else None
V*=.1
def J(ad): return V[np.unique(F[G['joint-'+ad]])].mean(0)
print({k:J(k).round(3).tolist() for k in ('pelvis','spine-2','spine-1','neck','head','head-2','l-shoulder','l-elbow','l-hand','l-hand-2','l-finger-3-4','l-upper-leg','l-eye') if 'joint-'+k in G})
print(sorted(k for k in G if not k.startswith('joint'))); np.savez('govde.npz',V=V,VT=VT,F=F,FT=FT,govde=np.array(G['body']),**{'g_'+k:np.array(v) for k,v in G.items() if k!='body'})
b=F[G['body']]; kaydet('g.glb',[('g',V,b,[.78,.6,.5])]); print(V[np.unique(b)].min(0),V[np.unique(b)].max(0),len(b))
