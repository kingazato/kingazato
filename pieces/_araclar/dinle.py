# HF_HUB_OFFLINE=1 python3 dinle.py video.mp4 : son saniyelerin seviyesi + konuşma dökümü
import sys,array,subprocess,math,json,numpy as np
from faster_whisper import WhisperModel
a=array.array('h',subprocess.run(['ffmpeg','-nostdin','-v','error','-i',sys.argv[1],'-vn','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout);n=4800
print('END', ' '.join(f'{20*math.log10(max(1,(sum(x*x for x in a[i:i+n])/n)**.5)/32768):.0f}' for i in range(len(a)-n*9,len(a)-n+1,n)))
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
for s in m.transcribe(np.array(a,dtype=np.float32)/32768,language='tr')[0]: print(round(s.start,1),s.text)
