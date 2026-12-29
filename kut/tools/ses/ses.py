"""ses.py: VoxCPM2 (Apache 2.0) ile Türkçe tanrı sesleri. Ses önce yazıyla tarif edilir (gerçek kişi yok), çıkan örnek aynı tanrının bütün sözlerinde kaynak olur."""
import sys,os,types,time,json; S=os.environ['SES']; sys.path.insert(0,S+'/pk')
import numpy as np, torch, soundfile as sf
from scipy.signal import resample_poly
# yalnız gereken iki işlev: librosa yerine
L=types.ModuleType('librosa')
def load(p,sr,mono=True): a,r=sf.read(p,dtype='float32'); a=a.mean(1) if a.ndim>1 else a; g=np.gcd(int(r),int(sr)); return resample_poly(a,sr//g,r//g).astype('float32'),sr
L.load=load; L.effects=types.SimpleNamespace(trim=None); import importlib.machinery as im; L.__spec__=im.ModuleSpec('librosa',None); sys.modules['librosa']=L

import importlib.util; pk=types.ModuleType('voxcpm'); pk.__path__=[S+'/pk/voxcpm']; sys.modules['voxcpm']=pk; mp=types.ModuleType('voxcpm.model'); mp.__path__=[S+'/pk/voxcpm/model']; sys.modules['voxcpm.model']=mp
if not hasattr(torch.jit,'script'): torch.jit.script=lambda f,*a,**k:f
torch.set_num_threads(int(os.environ.get('IP','4')))
def yukle(dt=None):
    from voxcpm.model import voxcpm2 as X
    if dt: X.pick_runtime_dtype=lambda d,c:dt
    t=time.time(); m=X.VoxCPM2Model.from_local(S+'/m',optimize=False,device='cpu'); print('yüklendi',round(time.time()-t,1),m.config.dtype,flush=True); return m
def soyle(m,metin,cikti,ref=None,ref_metin=None,cfg=2.0,adim=10,tohum=1):
    torch.manual_seed(tohum); t=time.time(); k={}
    if ref: k['reference_wav_path']=ref
    if ref_metin: k.update(prompt_wav_path=ref,prompt_text=ref_metin)
    a=m.generate(target_text=metin,cfg_value=cfg,inference_timesteps=adim,retry_badcase=True,retry_badcase_ratio_threshold=6.0,**k); a=a.squeeze().float().numpy(); sr=getattr(m,'sample_rate',48000); sf.write(cikti,a,sr); s=len(a)/sr; e=time.time()-t; print(os.path.basename(cikti),'süre',round(s,1),'iş',round(e,1),'oran',round(e/s,1),flush=True); return s,e
