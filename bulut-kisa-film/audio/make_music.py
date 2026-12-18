# procedural light pizzicato music (no samples, royalty free): 96 BPM, F - Dm - Bb - C, Karplus-Strong plucks, soft bass, brush shaker
import numpy as np,wave,sys
SR=44100;DUR=float(sys.argv[1]) if len(sys.argv)>1 else 44.5;BPM=96;b=60/BPM
rng=np.random.default_rng(7);out=np.zeros(int(SR*(DUR+2)))
def pluck(f,dur,amp):
    N=int(SR/f);buf=rng.uniform(-1,1,N);n=int(SR*dur);y=np.zeros(n)
    for i in range(n):
        y[i]=buf[i%N];buf[i%N]=.5*(buf[i%N]+buf[(i+1)%N])*.996
    env=np.minimum(1,np.arange(n)/40);return y*env*amp
def sine(f,dur,amp):
    t=np.arange(int(SR*dur))/SR;return np.sin(2*np.pi*f*t)*np.exp(-t*3)*amp*np.minimum(1,t*200)
def add(sig,t):
    i=int(t*SR);out[i:i+len(sig)]+=sig[:len(out)-i]
nf=lambda m:440*2**((m-69)/12)
CH=[[65,69,72,77],[62,65,69,74],[58,62,65,70],[60,64,67,72]]   # F, Dm, Bb, C
BASS=[41,38,46,48]
cache={}
def P(m,d,a):
    k=(m,d);
    if k not in cache:cache[k]=pluck(nf(m),d,1)
    return cache[k]*a
bar=0;t=0
pat=[0,2,1,3,2,1,3,2]
while t<DUR:
    c=CH[bar%4]
    add(sine(nf(BASS[bar%4]),b*1.8,.32),t);add(sine(nf(BASS[bar%4]),b*1.8,.22),t+2*b)
    for k in range(8):
        tt=t+k*b/2
        if tt>DUR:break
        add(P(c[pat[k]],.9,.20 if k%2==0 else .13),tt)
    if bar%2==1:
        mel=[c[3]+12,c[2]+12,c[3]+12,c[1]+12]
        for k,m in enumerate(mel):add(P(m,1.2,.12),t+k*b)
    for k in range(8):                                    # brush shaker on the off-beats
        n=int(SR*.06);add(rng.normal(0,1,n)*np.exp(-np.arange(n)/SR*60)*(.035 if k%2 else .018),t+k*b/2)
    t+=4*b;bar+=1
out=out[:int(SR*DUR)]
fo=int(SR*2.2);out[-fo:]*=np.linspace(1,0,fo)
out/=np.abs(out).max()*1.12
st=np.stack([out,np.roll(out,int(SR*.012))*.92],1)
w=wave.open('muzik.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()
print('ok',DUR)
