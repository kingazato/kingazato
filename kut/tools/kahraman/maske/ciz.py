"""ciz.py <NotoSansOldTurkic.ttf>: kendi çizdiğimiz tamga (ayı, geyik, dağ keçisi) ve bezek maskeleri -> tamga.png, yazi.png (Göktürk harfleri, Noto OFL)."""
import sys, numpy as np, cv2, os
from PIL import Image, ImageDraw, ImageFont
B=os.path.dirname(os.path.abspath(__file__)); N=1024
def tuval(): return np.zeros((N,N),np.uint8)
T=lambda p:(np.array(p,float)*[1,-1]*.5*N*.96+N/2).round().astype(np.int32)
ay=lambda L:[(-x,y) for x,y in L]
def cok(m,L,c=255,sim=1): [cv2.fillPoly(m,[T(q)],c,cv2.LINE_AA) for q in ((L,ay(L)) if sim else (L,))]
def dai(m,x,y,rx,ry,c=255,sim=1,d=0): [cv2.ellipse(m,tuple(int(v) for v in T((s*x,y))),(int(rx*N*.48),int(ry*N*.48)),s*d,0,360,c,-1,cv2.LINE_AA) for s in ((1,-1) if sim else (1,))]
def cizgi(m,L,w,c=255,sim=1,uc=None): # incelen kalın çizgi
    from scipy.interpolate import splprep,splev
    L=np.array(L,float); tk,_=splprep(L.T,s=0,k=min(3,len(L)-1)); u=np.linspace(0,1,90); P=np.stack(splev(u,tk),1); D=np.gradient(P,axis=0); n=np.stack([-D[:,1],D[:,0]],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; w=np.interp(u,np.linspace(0,1,len(w)),w)[:,None] if np.ndim(w) else w; cok(m,np.concatenate([P+n*w,(P-n*w)[::-1]]),c,sim)
def ayi():
    m=tuval(); dai(m,.62,.60,.25,.25); dai(m,0,.06,.84,.66,sim=0); cok(m,[(.70,-.16),(.97,-.40),(.62,-.42)]); cok(m,[(.52,-.36),(.76,-.72),(.36,-.60)]); dai(m,0,-.42,.50,.50,sim=0)
    dai(m,.62,.62,.115,.115,0); cizgi(m,[(.13,-.06),(.20,.20),(.42,.32),(.70,.20)],[.010,.026,.030,.006],0); cok(m,[(.21,.06),(.36,.15),(.49,.10),(.38,.03)],0); cok(m,[(0,-.40),(.20,-.20),(.19,-.12),(.08,-.07),(0,-.07)],0); cizgi(m,[(.0,-.36),(.0,-.58),(.15,-.70),(.33,-.58)],[.020,.022,.026,.006],0); cizgi(m,[(.50,-.06),(.58,-.24),(.54,-.44)],[.006,.026,.006],0); cok(m,[(0,.62),(.05,.44),(0,.24)],0); return m
def geyik():
    m=tuval(); cok(m,[(0,-.98),(.13,-.92),(.17,-.72),(.20,-.50),(.31,-.26),(.34,-.06),(.24,.10),(0,.16)]); cok(m,[(.28,-.02),(.50,.10),(.80,.02),(.62,-.14),(.34,-.14)]); cizgi(m,[(.12,.08),(.26,.28),(.58,.38),(.74,.62),(.66,.97)],[.055,.055,.050,.040,.006]); cizgi(m,[(.24,.24),(.16,.44),(.22,.72)],[.045,.034,.005]); cizgi(m,[(.50,.36),(.44,.58),(.46,.88)],[.042,.034,.005]); cizgi(m,[(.68,.50),(.86,.58),(.97,.78)],[.036,.030,.005]); cizgi(m,[(.36,.32),(.62,.22),(.92,.34)],[.036,.030,.005])
    cok(m,[(.15,-.20),(.27,-.12),(.27,-.20),(.18,-.27)],0); cok(m,[(0,-.94),(.09,-.88),(.09,-.78),(0,-.80)],0); cizgi(m,[(.06,-.62),(.08,-.36),(.05,-.10)],[.004,.016,.004],0); cizgi(m,[(.42,-.04),(.56,.03),(.70,.0)],[.004,.022,.004],0); cok(m,[(0,.10),(.07,.0),(0,-.10)],0); return m
def teke():
    m=tuval(); cok(m,[(0,-.62),(.12,-.60),(.18,-.42),(.27,-.16),(.29,.06),(.20,.22),(0,.26)]); cok(m,[(0,-.58),(.11,-.60),(.06,-.80),(0,-.99)]); cok(m,[(.25,.04),(.42,.06),(.62,-.10),(.44,-.12),(.27,-.08)]); cizgi(m,[(.13,.16),(.20,.62),(.50,.90),(.84,.70),(.92,.26),(.78,-.04)],[.105,.120,.110,.090,.060,.006])
    for q in np.linspace(.08,.80,9): # boynuz boğumları
        from scipy.interpolate import splprep,splev; tk,_=splprep(np.array([(.13,.16),(.20,.62),(.50,.90),(.84,.70),(.92,.26),(.78,-.04)]).T,s=0,k=3); p=np.array(splev(q,tk)); d=np.array(splev(q,tk,der=1)); d/=np.linalg.norm(d); n=np.array([-d[1],d[0]]); w=.10-.05*q; cok(m,[p-n*w-d*.016,p+n*w*.55-d*.006,p+n*w*.55+d*.006,p-n*w+d*.016],0)
    cok(m,[(.13,-.06),(.24,.02),(.24,-.06),(.16,-.12)],0); cok(m,[(0,-.58),(.08,-.54),(.08,-.46),(0,-.49)],0); cizgi(m,[(.05,-.36),(.07,-.14),(.04,.10)],[.004,.015,.004],0); return m
def kocboynuzu(): # kilim motifi: çift koçboynuzu, baklava içinde (döşenebilir)
    m=tuval(); L=lambda a,b,w=.05:cizgi(m,[a,((a[0]+b[0])/2,(a[1]+b[1])/2),b],w); L((0,1),(1,0)); L((1,0),(0,-1)); L((0,.76),(.76,0),.02); L((.76,0),(0,-.76),.02)
    for s in (1,-1): cizgi(m,[(0,s*.06),(.02,s*.36),(.20,s*.50),(.36,s*.34),(.26,s*.18),(.17,s*.27)],[.07,.07,.065,.06,.05,.03])
    cok(m,[(0,.13),(.13,0),(0,-.13)]); cok(m,[(.86,.86),(1.,.80),(1.,1.),(.80,1.)]); cok(m,[(.86,-.86),(1.,-.80),(1.,-1.),(.80,-1.)]); return m
def dallar(): # palmet: bordür döşemesi (yarım palmetler)
    m=tuval(); cizgi(m,[(0,-1),(.02,-.5),(0,0),(.02,.5),(0,1)],.06)
    for y in (-.55,.45): cizgi(m,[(0,y-.25),(.30,y+.02),(.62,y+.0),(.66,y-.26),(.46,y-.30),(.42,y-.14)],[.05,.075,.07,.06,.045,.03]); cizgi(m,[(.16,y+.0),(.34,y+.24),(.66,y+.30),(.90,y+.16)],[.03,.07,.05,.006])
    return m
H=[ayi(),geyik(),teke(),kocboynuzu(),dallar()]; H=[cv2.resize(cv2.GaussianBlur(q,(0,0),1.6),(384,384),interpolation=cv2.INTER_AREA) for q in H]; cv2.imwrite(B+'/tamga.png',np.concatenate(H,1))
f=ImageFont.truetype(sys.argv[1],150); im=Image.new('L',(2400,220)); d=ImageDraw.Draw(im); x=30
for w in ('𐱅𐰭𐰼𐰃','𐰴𐰆𐱃','𐰋𐰭𐰇','𐱅𐰇𐰼𐰚'): # tengri, kut, bengü, türk (sağdan sola yazılır)
    for h in w[::-1]: b=d.textbbox((0,0),h,font=f); d.text((x-b[0],110-(b[1]+b[3])/2),h,font=f,fill=255); x+=b[2]-b[0]+34
    [d.ellipse((x+4,y-9,x+22,y+9),fill=255) for y in (78,142)]; x+=62
im=im.crop((0,0,x-10,220)); im=im.resize((int(im.width*96/220),96),Image.LANCZOS); im.save(B+'/yazi.png'); print('yazı',im.size)
