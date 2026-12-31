"""El denetimi: yumruk ve kabza yakından. elbak.py <insan adı> -> $CIKTI/el-<ad>.glb (önkol aşağı)"""
import sys; from ortakk import *; import insan as im; from ortak import kaydet
ad=sys.argv[1]; hed=getattr(im,ad.upper()); I=insan(ad,hed,1.79,yeniden=True); V,F,W,J=I['V'],I['F'],I['W'],I['J']; j=lambda k:v3(*J[k]); KL=[str(k) for k in I['K']]; wo=lambda *a:sum(W[:,KL.index(k)] for k in a)
E=tutus(j); m=(wo('Hand.L','Forearm.L')>.5)&((V-j('wrist.L'))@E['f']>-.09)&(V[:,0]>.3); v,f,_=kes(V,F,m); v,f=bol(v,f); R=np.stack([np.cross(E['b0'],-E['f']),-E['f'],E['b0']],0); R[0]=np.cross(R[1],R[2]); R[2]=np.cross(R[0],R[1]); R=np.stack([nrm(x) for x in R]); T=lambda x:(x-E['o'])@R.T*4
g=tasi(tup([(0,0,-.062),(0,.002,0),(0,0,.050)],[.0125,.0140,.0125],8,8),E['RD'],E['o']); n_=tasi(pahli((.004,.016,.14),.001,(0,0,.19)),E['RD'],E['o'])
print({k:np.round(np.degrees(np.arccos(np.clip(a@b,-1,1))),1) for k,a,b in (('el-önkol',E['h'],E['f']),('namlu-el',E['RD'][:,2],E['h']),('namlu-önkol',E['RD'][:,2],E['f']))})
kaydet(f"{os.environ['CIKTI']}/el-{ad}.glb",[('el',T(v),f,[.8,.62,.5]),('sap',T(g[0]),g[1],[.35,.2,.12]),('namlu',T(n_[0]),n_[1],[.7,.75,.8])])
