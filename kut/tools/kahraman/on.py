"""on.py <ad>: pişirmeden önizleme; parçalar malzeme rengiyle (ince normaller geometriden) -> $CIKTI/<ad>-on.glb"""
import sys, os, pickle, numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../model-uretim/sahmeran")); from ortak import kaydet
D=pickle.load(open(f"{os.environ['CIKTI']}/{sys.argv[1]}.pkl",'rb')); hx=lambda h:np.array([int(h.lstrip('#')[i:i+2],16) for i in (0,2,4)],float)/255; L=[]; top={}
for p in D['PR']:
    c=hx(p['mp'].get('renk',{'pirinc':'#a27a3e','karacelik':'#474d58','bezek':'#8a8f98','namlu':'#aab2be','goz2':'#ddd6cc','altin':'#c08a34','celik':'#6b7280','lamel':'#6b7280','orgu_zirh':'#4a4f58'}.get(p['mat'],'#888888'))); c=np.clip(c*1.15,0,1)
    for s in ((1,-1) if p['ikiz'] else (1,)): L.append((p['ad']+('' if s>0 else '_R'),p['V']*[s,1,1],p['F'] if s>0 else p['F'][:,::-1],c))
    top[p['ad']]=len(p['F'])*(2 if p['ikiz'] else 1)
kaydet(f"{os.environ['CIKTI']}/{sys.argv[1]}-on.glb",L); print(sorted(top.items(),key=lambda a:-a[1])[:60])
