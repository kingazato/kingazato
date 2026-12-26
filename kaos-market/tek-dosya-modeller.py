import json,sys,re
d=json.load(open(sys.argv[1]))
imgs={}
def fix(o,key):
    for im in o.get('images',[]):
        u=im['url'] if isinstance(im['url'],str) else None
        L=len(u) if u else 0
        imgs[(key,L)]=imgs.get((key,L),0)+1
        im['url']='models/'+key+'/Textures/colormap.png'
for k,v in d['m'].items():
    key='chars' if k.startswith('character') else 'market'
    fix(v['o'],key)
for k,v in d['h'].items():
    for im in v.get('images',[]):imgs[('home',len(str(im['url'])))]=imgs.get(('home',len(str(im['url']))),0)+1
print(imgs)
def rnd(x):
    if isinstance(x,float):return float('%.4g'%x) if abs(x)<1e4 else round(x,2)
    if isinstance(x,list):return [rnd(i) for i in x]
    if isinstance(x,dict):return {k:rnd(v) for k,v in x.items()}
    return x
d=rnd(d)
s=json.dumps(d,separators=(',',':'))
s=re.sub(r'(?<=[,\[:])(-?)0\.',r'\1.',s)
open(sys.argv[2],'w').write(s);print(len(s)/1e6)
