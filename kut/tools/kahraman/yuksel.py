"""yuksel.py <ad>: pişmiş ağı ve kemikleri ayar.json "yuk" kadar yukarı taşır (yılan gövdeli modelde beden yer düzleminin üstünde durur)."""
import sys,os,json,numpy as np
ad=sys.argv[1]; O=f"{os.environ['CIKTI']}/{ad}"; y=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/ayar.json'))[ad]['yuk']; P=json.load(open(O+'/pack.json')); d=y-P.get('yuk',0.)
if abs(d)>1e-9:
    for g in P['gruplar']: f=f'{O}/v_{g}.bin'; v=np.fromfile(f,'f4').reshape(-1,3); v[:,1]+=d; v.tofile(f)
    for b in P['bones']: b['head'][1]+=d; b['tail'][1]+=d
    P['yuk']=y; json.dump(P,open(O+'/pack.json','w')); b=json.load(open(O+'/bilek.json')); b['o'][1]+=d; b['goz'][1]+=d; json.dump(b,open(O+'/bilek.json','w')); print(ad,'yükseltildi',round(d,3))
