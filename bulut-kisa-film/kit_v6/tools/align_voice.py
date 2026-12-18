#!/usr/bin/env python3
"""Word timings for the captions by forced alignment (offline, pip install pocketsphinx).
usage: python3 align_voice.py voice.mp3 script.txt word_timings.json
(needs ffmpeg). Output: [[word, start_s, end_s], ...] in the original spelling."""
import json,re,subprocess,sys
from pocketsphinx import Decoder
voice,script,out=sys.argv[1:4]
raw=subprocess.run(['ffmpeg','-loglevel','error','-i',voice,'-ar','16000','-ac','1','-f','s16le','-'],capture_output=True,check=True).stdout
words=open(script).read().split()
norm=[re.sub(r"[^a-z'\-]","",w.lower()).replace('-',' ') for w in words]
d=Decoder(samprate=16000,bestpath=False);d.set_align_text(' '.join(norm))
d.start_utt();d.process_raw(raw,full_utt=True);d.end_utt()
segs=[(s.word,s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if s.word not in('<s>','</s>','<sil>','(NULL)')]
res=[];i=0
for w in words:
    n=len(re.sub(r"[^a-z'\-]","",w.lower()).replace('-',' ').split());s=segs[i:i+n];i+=n
    res.append([w,s[0][1],s[-1][2]])
json.dump(res,open(out,'w'));print(len(res),'words ->',out)
