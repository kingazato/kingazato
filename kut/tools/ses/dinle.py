"""dinle.py: Whisper (MIT) ile yazıya çevirip asıl metinle karşılaştırır; perdeyi ve hızı ölçer."""
import sys, os; sys.path.append(os.environ['SES']+'/pk')
import json,re,numpy as np,torch,soundfile as sf; from scipy.signal import resample_poly; S=os.environ['SES']
from transformers import WhisperForConditionalGeneration as W, WhisperProcessor as P
_m=None
def model():
    global _m
    if _m is None: _m=(P.from_pretrained(S+'/w'),W.from_pretrained(S+'/w',dtype=torch.bfloat16).eval())
    return _m
sade=lambda t: re.sub(r'\s+',' ',re.sub(r"[^a-zçğıöşü ]",' ',t.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('î','i').replace('û','u'))).strip()
def fark(a,b): # harf hatası oranı
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[0]; d[0]=i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/max(1,len(a))
def oku(p):
    a,r=sf.read(p,dtype='float32'); a=a.mean(1) if a.ndim>1 else a; return a,r
def yazi(pp):
    pr,m=model(); L=[]
    for p in pp: a,r=oku(p); g=np.gcd(r,16000); L.append(resample_poly(a,16000//g,r//g))
    x=pr(L,sampling_rate=16000,return_tensors='pt').input_features.to(torch.bfloat16)
    with torch.inference_mode(): o=m.generate(x,language='tr',task='transcribe',max_new_tokens=200,num_beams=1)
    return [t.strip() for t in pr.batch_decode(o,skip_special_tokens=True)]
def perde(p):
    a,r=oku(p); g=np.gcd(r,8000); a=resample_poly(a,8000//g,r//g); N=512; F=[]; en=np.sqrt(np.mean(a**2))
    for i in range(0,len(a)-N,256):
        w=a[i:i+N]*np.hanning(N)
        if np.sqrt(np.mean(w**2))<en*.4: continue
        c=np.fft.irfft(np.abs(np.fft.rfft(w,2*N))**2)[:N]; lo,hi=8000//400,8000//50; k=lo+np.argmax(c[lo:hi]); 
        if c[k]>.45*c[0]: F.append(8000/k)
    return float(np.median(F)) if F else 0
if __name__=='__main__':
    torch.set_num_threads(4); M=json.load(open(sys.argv[1])); pp=sys.argv[2:]
    T=[]; 
    for i in range(0,len(pp),6): T+=yazi(pp[i:i+6])
    for p,t in zip(pp,T):
        k=p.split('/')[-1].split('-')[0]; a,r=oku(p); print(p.split('/')[-1],'hata %.2f'%fark(sade(M[k]),sade(t)),'perde %d'%perde(p),'süre %.1f'%(len(a)/r),'harf/sn %.1f'%(len(M[k])/(len(a)/r)),'|',t,flush=True)
