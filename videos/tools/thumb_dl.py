"""Download Commons files via cached thumbnail sizes (fewer 429s than originals).
usage: thumb_dl.py list.txt outdir   (list lines: Title|origwidth)"""
import hashlib,urllib.parse,subprocess,sys,re,os,time
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
UA='NyxVideoResearch/1.0 (personal educational project)'
lst,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
todo=[l.strip().rsplit('|',1) for l in open(lst) if l.strip()]
for rnd in range(8):
  left=[]
  for t,W in todo:
    W=int(W);n=t.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest();q=urllib.parse.quote(n)
    base=re.sub(r'[^A-Za-z0-9]+','-',os.path.splitext(t)[0]).strip('-')[:90]
    ext=os.path.splitext(t)[1].lower()
    f=f'{out}/{base}'+('.png' if ext=='.png' else '.jpg')
    if os.path.exists(f): continue
    urls=[]
    for w in (1920,1280,960):
      if w<W:
        name=f'lossy-page1-{w}px-{q}.jpg' if ext in('.tif','.tiff') else f'{w}px-{q}'
        urls.append(f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{name}')
    if ext not in('.tif','.tiff'): urls.append(f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}')
    ok=False
    for u in urls:
      c=subprocess.run(['curl','-s','-o',f+'.part','-w','%{http_code}','-A',UA,u],capture_output=True,text=True).stdout
      if c=='200':
        try:
          im=Image.open(f+'.part');im.load()
          if im.width>2400: im=im.resize((2400,int(im.height*2400/im.width)))
          if f.endswith('.jpg'): im.convert('RGB').save(f,quality=93)
          else: im.save(f)
          ok=True;print('ok',im.size,f,flush=True);break
        except Exception as e: pass
      time.sleep(2)
    if os.path.exists(f+'.part'): os.remove(f+'.part')
    if not ok: left.append((t,W))
  todo=left
  print('round',rnd,'left',len(todo),flush=True)
  if not todo: break
  time.sleep(60)
