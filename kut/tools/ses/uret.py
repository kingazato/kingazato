"""uret.py: satirlar.json'daki sözleri sırayla üretir; var olanı atlar. Kaynak ses ref/<tanrı>.wav, metni ref/kaynak.json."""
from ses import *; import functools, re; W=os.environ.get('IS',S) # iş klasörü (ref, ham, satirlar.json); model her zaman S'te
m=yukle('bfloat16'); m._encode_wav=functools.lru_cache(None)(m._encode_wav); K=json.load(open(W+'/ref/kaynak.json')); L=json.load(open(W+'/satirlar.json')); only=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None; seed=int(sys.argv[1]) if len(sys.argv)>1 else 1
t0=time.time(); 
for i,x in enumerate(L):
    p=f"{W}/ham/{x['g']}-{x['k']}.wav"
    if only and x['k'] not in only: continue
    if not only and os.path.exists(p): continue
    q=p+'.y.wav'; t=re.sub(r'\s*— BÖLÜM.*','',x['t']).replace(' — ',', ').replace('…','...').replace('â','a').replace('’',"'")
    try: s,e=soyle(m,t,q,ref=f"{W}/ref/{x['g']}.wav",ref_metin=K[x['g']],tohum=seed*100+i)
    except Exception as e: print('HATA',x['k'],e,flush=True); continue
    os.replace(q,p)
print('BITTI',round(time.time()-t0),flush=True)
