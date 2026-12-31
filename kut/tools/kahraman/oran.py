"""oran.py <ad>: pişmiş ağa beden oranı verir (küçük baş, geniş omuz, uzun bacak, iri el). Doku ve giysi hesabı değişmez: her kemiğe dinlenme duruşunda bir ölçek dönüşümü verilir,
köşeler deri ağırlığıyla karıştırılır. Kemik yönleri korunur, klipler olduğu gibi oturur. Ham hâl .ham uzantısıyla saklanır; ayar değişince yeniden pişirmek gerekmez.
ayar.json "oran": bas, gx gy gz (göğüs), bel, kol/onkol (kalınlık), kolb (kol boyu), el, bacakb (bacak boyu), ust, alt (bacak kalınlığı), ayak, silah"""
import sys,os,json,shutil,numpy as np
ad=sys.argv[1]; O=f"{os.environ['CIKTI']}/{ad}"; a=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/ayar.json'))[ad].get('oran'); P=json.load(open(O+'/pack.json'))
if not P.get('oran'):
    for f in [f'{k}_{g}.bin' for g in P['gruplar'] for k in 'vn']+['pack.json','bilek.json']: shutil.copy(f'{O}/{f}',f'{O}/{f}.ham')
P=json.load(open(O+'/pack.json.ham')); B={b['name']:b for b in P['bones']}; H={k:np.array(b['head'],float) for k,b in B.items()}; T={k:np.array(b['tail'],float) for k,b in B.items()}; g=lambda k,v=1.:(a or {}).get(k,v)
TR={}; I=np.eye(3)
def boyuna(d,c,L): d=d/np.linalg.norm(d); return c*I+(L-c)*np.outer(d,d)
def koy(k,A,yer): TR[k]=(A,yer-A@H[k]) # p -> A p + b
uy=lambda k,p:TR[k][0]@p+TR[k][1]
L,sf=g('bacakb'),g('ayak'); hp,an=H['Thigh.L'],H['Foot.L']; dy=an[1]*sf-hp[1]-L*(an[1]-hp[1]); koy('Hips',np.diag([g('bel'),1.,g('bel')]),H['Hips']+[0,dy,0]); koy('Chest',np.diag([g('gx'),g('gy'),g('gz')]),uy('Hips',H['Chest'])); koy('Head',I*g('bas'),uy('Chest',H['Head']))
for s in ('.L','.R'):
    u,f,h,t,k,y=[q+s for q in ('UpperArm','Forearm','Hand','Thigh','Shin','Foot')]; koy(u,boyuna(H[f]-H[u],g('kol'),g('kolb')),uy('Chest',H[u])); koy(f,boyuna(H[h]-H[f],g('onkol',g('kol')),g('kolb')),uy(u,H[f])); koy(h,I*g('el'),uy(f,H[h])); koy(t,boyuna(H[k]-H[t],g('ust'),L),uy('Hips',H[t])); koy(k,boyuna(H[y]-H[k],g('alt'),L),uy(t,H[k])); koy(y,I*sf,uy(k,H[y]))
Y=lambda y:float(uy('Chest',np.array([0,y,0]))[1]) if y>=H['Chest'][1] else y+dy if y>=hp[1] else an[1]*sf+(y-an[1])*L
for k,b in B.items(): # pelerin gibi asılı zincirler: üstü göğse bağlı, boyu bacakla uzar
    if k in TR: continue
    pr=P['bones'][b['parent']]['name']; ust=uy(pr,H[k]); r=H[k][1]-T[k][1]; koy(k,np.diag([TR[pr][0][0,0],max(.2,(ust[1]-Y(T[k][1]))/r) if r>.05 else 1.,TR[pr][0][2,2]]),ust)
adl=[b['name'] for b in P['bones']]; MA=np.stack([TR[k][0] for k in adl]); MB=np.stack([TR[k][1] for k in adl]); bl=json.load(open(O+'/bilek.json.ham')); oR=np.array(bl['o'])*[-1,1,1]
for gr in P['gruplar']:
    v=np.fromfile(f'{O}/v_{gr}.bin.ham','f4').reshape(-1,3).astype(float); n=np.fromfile(f'{O}/n_{gr}.bin.ham','f4').reshape(-1,3).astype(float); j=np.fromfile(f'{O}/j_{gr}.bin','u1').reshape(-1,4); w=np.fromfile(f'{O}/w_{gr}.bin','f4').reshape(-1,4).astype(float); w/=w.sum(1,keepdims=True); A=np.einsum('ij,ijkl->ikl',w,MA[j]); b=np.einsum('ij,ijk->ik',w,MB[j])
    if gr==1: # silah: kabzadan ölçeklenir
        s=g('silah',g('el')); A[:]=I*s
        for k,o in (('Hand.R',oR),('Hand.L',oR*[-1,1,1])): m=j[np.arange(len(j)),w.argmax(1)]==adl.index(k); b[m]=uy(k,o)-s*o
    v2=np.einsum('ikl,il->ik',A,v)+b; n2=np.einsum('ilk,il->ik',np.linalg.inv(A),n); n2/=np.maximum(np.linalg.norm(n2,axis=1,keepdims=True),1e-9); v2.astype('f4').tofile(f'{O}/v_{gr}.bin'); n2.astype('f4').tofile(f'{O}/n_{gr}.bin')
for b in P['bones']: b['tail']=uy(b['name'],T[b['name']]).tolist(); b['head']=uy(b['name'],H[b['name']]).tolist()
P['oran']=a or 1; json.dump(P,open(O+'/pack.json','w')); bl['o']=uy('Hand.L',np.array(bl['o'])).tolist(); bl['goz']=uy('Head',np.array(bl['goz'])).tolist(); json.dump(bl,open(O+'/bilek.json','w')); v=np.fromfile(f'{O}/v_0.bin','f4').reshape(-1,3); print(ad,'oran: boy',round(float(v[:,1].max()-v[:,1].min()),3),'omuz',round(float(B['UpperArm.L']['head'][0]*2),3))
