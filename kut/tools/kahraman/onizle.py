"""onizle.py <ad>: pişirmeden hızlı bakış. Parçaları düz renkle $CIKTI/<ad>/on.glb'ye yazar (gor.cjs ile bakılır)."""
import sys, os, pickle, json, numpy as np; sys.path.insert(0,'../model-uretim/sahmeran'); from geo import normalle
ad=sys.argv[1]; D=pickle.load(open(f"{os.environ['CIKTI']}/{ad}.pkl",'rb')); hx=lambda h:[(int(h.lstrip('#')[i:i+2],16)/255)**1.5 for i in (0,2,4)]; MR=dict(bronz='#8a5a2c',altin='#c08a34',gumus='#8f8c9c',celik='#565c68',karacelik='#474d58',soguk='#30333a',siyah='#0b0a0a',kurtgoz='#ff8030',kemik='#b7a27c',boynuzsu='#8d7a60')
B=b'';AC=[];BV=[];MT=[];MS=[]
def ekle(a,t,c,mm=False):
    global B; o=len(B); B+=a.tobytes(); B+=b'\0'*(-len(B)%4); BV.append(dict(buffer=0,byteOffset=o,byteLength=a.nbytes)); q=dict(bufferView=len(BV)-1,componentType=c,count=a.size if t=='SCALAR' else len(a),type=t)
    if mm: q.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    AC.append(q); return len(AC)-1
for p in D['PR']:
    r=p['mp'].get('renk') or p['mp'].get('mine') or MR.get(p['mat'],'#777777'); me=p['mat'] in('bronz','altin','gumus','celik','karacelik','zirhli','soguk','madalyon')
    MT.append(dict(pbrMetallicRoughness=dict(baseColorFactor=[*hx(r),1],metallicFactor=.7 if me else 0,roughnessFactor=.45 if me else .75),doubleSided=True)); v,f,a,n,vi=normalle(p['V'],p['F'],p['A'],p['aci']); n=np.asarray(p['mp']['nor'])[vi] if p['mp'].get('nor') is not None else n
    for m in ([1,-1] if p['ikiz'] else [1]):
        k=np.array([m,1,1]); MS.append(dict(name=p['ad'],primitives=[dict(attributes=dict(POSITION=ekle((v*k).astype('f4'),'VEC3',5126,True),NORMAL=ekle((n*k).astype('f4'),'VEC3',5126),COLOR_0=ekle(np.tile(np.array(hx(r),'f4'),(len(v),1)),'VEC3',5126)),indices=ekle((f if m>0 else f[:,::-1]).astype('u4').ravel(),'SCALAR',5125),material=len(MT)-1)]))
J=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(MS))))],nodes=[dict(mesh=i,name=m['name']) for i,m in enumerate(MS)],meshes=MS,materials=MT,accessors=AC,bufferViews=BV,buffers=[dict(byteLength=len(B))])).encode(); J+=b' '*(-len(J)%4); import struct
os.makedirs(f"{os.environ['CIKTI']}/{ad}",exist_ok=True); open(f"{os.environ['CIKTI']}/{ad}/on.glb",'wb').write(struct.pack('<III',0x46546c67,2,12+8+len(J)+8+len(B))+struct.pack('<II',len(J),0x4e4f534a)+J+struct.pack('<II',len(B),0x4e4942)+B)
