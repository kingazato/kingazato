# mask66.py: bineklerin v_0.bin köşelerine 0 (post, kıl, toynak, göz) / 1 (koşum, örtü, zırh) işareti -> kosum.bin
import os,pickle,numpy as np,sys
from scipy.spatial import cKDTree
C=os.environ.get('CALISMA','.')+'/'
for a in sys.argv[1:]:
    d=pickle.load(open(C+a+'.pkl','rb')); P=[];L=[];T={}
    for q in d['PR']:
        v=q.get('V',q.get('v')); v=np.asarray(v if v is not None else q['g'][0],float); m=q.get('mat'); t=0 if m in ('donu','kil','kilb','boynuzk','telekm','telek') else 2 if m in ('kurtgoz','siyah','kemik','boynuzsu','kristal','postu') else 1
        P.append(v); L.append(np.full(len(v),t)); T.setdefault((t,q.get('mat')),[]).append(q['ad'])
    for k,v in sorted(T.items(),key=str): print(a,k,' '.join(v)[:150])
    P=np.concatenate(P);L=np.concatenate(L); V=np.fromfile(C+a+'/v_0.bin',np.float32).reshape(-1,3); e,i=cKDTree(P).query(V); k=L[i].copy()
    if e.max()>.3:
        B=[b['name'] for b in __import__('json').load(open(C+a+'/pack.json'))['bones']]; J=np.fromfile(C+a+'/j_0.bin',np.uint8 if len(V)*4==__import__('os').path.getsize(C+a+'/j_0.bin') else np.uint16).reshape(-1,4)[:,0]; w=np.array(['Kanat' in b for b in B])[J]; k[w]=0; print('kanat köşesi',w.sum())
    print(a,len(V),'en uzak %.4f'%e.max(),'koşum %.2f'%(k==1).mean()); k.astype(np.uint8).tofile(C+a+'/kosum.bin')
