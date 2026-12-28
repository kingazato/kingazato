import sys,subprocess,numpy as np
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    P=np.abs(np.fft.rfft(x))**2;q=np.fft.rfftfreq(len(x),1/48000);T=P.sum()
    db=[round(10*np.log10(P[(q>=a)&(q<b)].sum()/T),1) for a,b in((20,120),(120,400),(400,1500),(1500,5000),(5000,16000))]
    sec=[int(round(20*np.log10(np.sqrt((x[i:i+48000]**2).mean())+1e-9))) for i in range(0,len(x)-100,48000)]
    print(f.split('/')[-1] if 'old' in f else f,'sub/lowmid/mid/bite/air',db,'peak',round(float(abs(x).max()),2),'\n ',*sec)
