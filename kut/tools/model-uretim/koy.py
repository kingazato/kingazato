"""koy.py <ad> <kaynak.glb> <hedef.glb>: GLB içindeki resimleri değiştirir; öbür bütün veriler bayt bayt aynı kalır"""
import sys,json,struct,io; from PIL import Image
c,src,dst=sys.argv[1:4]; b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
Q={'color':(2048,80),'normal':(2048,80),'orm':(1024,80)}; new={}
for im in j['images']:
    s,q=Q[im['name']]; I=Image.open(f'yuz/{c}-{im["name"]}.png').convert('RGB'); I=I if I.width==s else I.resize((s,s),Image.LANCZOS); o=io.BytesIO(); I.save(o,'WEBP',quality=q,method=6); new[im['bufferView']]=o.getvalue()
# tampon görünümlerini baştan diz (meshopt görünümleri kendi yerlerini EXT içinde tutar)
refs=[]
for i,v in enumerate(j['bufferViews']):
    e=v.get('extensions',{}).get('EXT_meshopt_compression'); t=e if e else v
    if t.get('buffer',0)==0: refs.append((t.get('byteOffset',0),i,t))
refs.sort(key=lambda r:r[0]); out=bytearray()
for off,i,t in refs:
    d=new.get(i) or B[off:off+t['byteLength']]
    while len(out)%8: out.append(0)
    t['byteOffset']=len(out); t['byteLength']=len(d); out+=d
while len(out)%4: out.append(0)
j['buffers'][0]['byteLength']=len(out); J=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode(); J+=b' '*(-len(J)%4)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(out))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(out),0x004E4942)+out); print(c,len(b)//1024,'->',(28+len(J)+len(out))//1024,'KB',{k:len(v)//1024 for k,v in zip(['color','normal','orm'],new.values())})
