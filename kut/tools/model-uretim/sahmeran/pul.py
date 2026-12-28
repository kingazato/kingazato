"""Döşenen pul dokusu (KutScale). u: gövde çevresi (0/1 karın ortası, 0.5 sırt), v: boy. Bir döşeme = gövde çevresinin ~yarısı boyunda."""
import sys; sys.argv=[sys.argv[0]]; import numpy as np, cv2; O='/tmp/claude-0/s/634226700639/scratchpad/m3d/out/sahmeran'
src=open('boya.py').read(); a=src.index('def pulla'); b=src.index('hexr=lambda'); exec('import numpy as np\n'+src[a:b]); hexr=lambda *c:np.array(c,float)/255; sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); mix=lambda a,b,k:a+(np.asarray(b)-a)*np.asarray(k)[...,None]
T=512; SS=3; R=T*SS; yy,xx=np.mgrid[:R,:R]; u=((xx+.5)/R).ravel(); v=((yy+.5)/R).ravel(); KOL,SIR=22,14
h,e,r,s,g=pulla(u*KOL,v*SIR); 
c_=np.floor(u*KOL); bd=np.minimum(u,1-u); sirt=np.abs(u-.5)
rs=np.random.RandomState(3); G=rs.rand(16,16).astype('f4'); G=np.pad(G,((0,1),(0,1)),'wrap'); 
def gn(k): 
    q=cv2.resize(np.tile(rs.rand(k,k).astype('f4'),(3,3)),(R*3,R*3),interpolation=cv2.INTER_CUBIC)[R:2*R,R:2*R]; return q.ravel()
gu=gn(8); gi=gn(96)
koyu,orta,acik=hexr(6,44,48),hexr(12,112,98),hexr(64,190,150); alt,altk=hexr(226,168,70),hexr(120,74,24); yak,yakk=hexr(176,26,36),hexr(92,8,22); kar,kark=hexr(238,214,164),hexr(164,112,62); tur=hexr(40,170,190)
c=mix(np.tile(koyu,(R*R,1)),orta,np.clip(h*(.55+.65*r),0,1)); c=mix(c,acik,np.clip((h-.62)*1.5,0,1)*(.35+.5*gu)); yan=sm(bd,.32,.20); c=mix(c,hexr(70,176,120)*np.clip(.35+h,0,1.15)[:,None],yan*.55)
# sırtta yakut baklava, altın çerçeve; aralarda turkuaz göz (halı deseni gibi)
dv=np.abs(np.mod(v*2,1)-.5); d=sirt/.105+dv/.36; ic=sm(d,.80,.72); ce=np.exp(-((d-.92)/.085)**2); c=mix(c,mix(np.tile(yakk,(R*R,1)),yak*1.15,np.clip(h*1.1,0,1)),ic); c=mix(c,alt*np.clip(.45+.7*h,0,1.1)[:,None],np.clip(ce*1.1,0,1)*.92); go=sm(d,.26,.18); c=mix(c,alt*np.clip(.5+.7*h,0,1.1)[:,None],go)
dv2=np.abs(np.mod(v*2+.5,1)-.5); d2=np.hypot((sirt-.150)/.030,dv2/.10); c=mix(c,tur*np.clip(.35+.8*h,0,1.1)[:,None],sm(d2,1.0,.75)); c=mix(c,alt*np.clip(.5+.6*h,0,1)[:,None],np.exp(-((d2-1.2)/.18)**2)*.8)
c=mix(c,altk*.8,np.clip(e*.40,0,1)); c=c*(1-.62*g)[:,None]*(.80+.25*gi)[:,None]
# karın: geniş, kavisli levhalar, arası koyu; altın sınır
PL=7; sv=np.mod(v*PL+.55*(bd/.135)**2,1); kh=np.clip(sv/.80,0,1)**.8*(1-sm(sv,.88,1.0)); kc=mix(np.tile(kark,(R*R,1)),kar,np.clip(.25+.85*kh,0,1)); kc=kc*(1-.55*np.clip(1-sv/.10,0,1))[:,None]*(.90+.14*gi)[:,None]; kc=mix(kc,hexr(120,150,110),sm(bd,.09,.135)*.4); kb=sm(bd,.142,.136); c=mix(c,kc,kb); si=np.exp(-((bd-.146)/.0075)**2); sb=.5+.5*np.sin(v*2*np.pi*28); c=mix(c,alt*(.55+.5*sb)[:,None],np.clip(si*1.1,0,1)*.95)
H=h*(1-kb)+(kh*1.25)*kb; H=H*(1-si)+si*(.7+.5*sb); al=np.clip(ce*.9+go+si,0,1)*(1-kb*.0); 
I=lambda a,k=1:a.reshape(R,R,-1); ku=lambda a:cv2.resize(I(a).astype('f4'),(T,T),interpolation=cv2.INTER_AREA)
HH=cv2.GaussianBlur(np.tile(H.reshape(R,R),(3,3)).astype('f4'),(0,0),1.2)[R-1:2*R+1,R-1:2*R+1]; q=9.0; gx=(HH[1:-1,2:]-HH[1:-1,:-2])*q; gy=(HH[2:,1:-1]-HH[:-2,1:-1])*q; lim=lambda g:np.tanh(g/1.5)*1.5; n=np.stack([-lim(gx),lim(gy),np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); n=cv2.resize(n.astype('f4'),(T,T),interpolation=cv2.INTER_AREA); n/=np.linalg.norm(n,axis=-1,keepdims=True)
yaz=lambda k,a:cv2.imwrite(f'{O}/{k}.png',(np.clip(a,0,1)*255+.5).astype('u1')[...,::-1]); yaz('color2',ku(c)); yaz('normal2',n*.5+.5); yaz('orm2',ku(np.stack([np.clip(.45+.6*H,0,1),.50-.20*np.clip(H,0,1)+.10*kb-.08*al,.10+.62*al*(1-kb)+.16*(1-kb)],-1))); print('pul dokusu tamam')
