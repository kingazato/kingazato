"""Binek boyaları: bölge bölge renklenen don (kısa tüy) ve kürk, tüyde ışıyan tamga, işlemeli madalyon, kakmalı boynuz."""
from hboya import *; from hboya import mix_
def _ton(c,P,Ny=None): # taban renk üstüne sırayla bölgeler: ('x'|'y'|'z',t0,t1,renk,pay[,ek]) t0'da 0, t1'de 1; ('b',(x,y,z),r,renk,pay) küre; ('n',t0,t1,renk,pay) yüzey yönü. ek: aynı biçimde (eksen,t0,t1) koşullar
    n=len(P); f,g=fbm(P,7),fbm(P,36); j=(f-.5)*c.get('dal',.12)+(g-.5)*.05; col=dolu(n,c['renk']); X=np.stack([np.abs(P[:,0]),P[:,1],P[:,2]],1); e=lambda k:(X[:,'xyz'.index(k)] if k in 'xyz' else P[:,0])
    for t in c.get('ton',()):
        if t[0]=='b': w=1-sm(np.linalg.norm(X-np.asarray(t[1]),axis=1)/t[2]+j*2.,.62,1.05); r,p,ek=t[3],t[4],t[5:]
        elif t[0]=='c': A,B=np.asarray(t[1],float),np.asarray(t[2],float); h=np.clip(((X-A)@(B-A))/((B-A)@(B-A)),0,1); w=1-sm(np.linalg.norm(X-A-h[:,None]*(B-A),axis=1)/(t[3]*(1-.55*np.abs(2*h-1)**2))+j*1.5,.70,1.05); r,p,ek=t[4],t[5],t[6:] # sivri uçlu fırça izi
        elif t[0]=='n': w=sm((Ny if Ny is not None else 0*f)+(f-.5)*.5,t[1],t[2]); r,p,ek=t[3],t[4],t[5:]
        else: w=sm(e(t[0])+j*np.sign(t[2]-t[1])*0+j,t[1],t[2]); r,p,ek=t[3],t[4],t[5:]
        for q in ek: w=w*sm(e(q[0])+j*.5,q[1],q[2])
        col=mix(col,hx(r),w*p)
    return col,f,g
def _parla(c,P): # parla=[(tamga,y,z,yarıçap,renk,güç)]: yandan izdüşen ışıyan tamga (iki yanda)
    n=len(P); E=np.zeros((n,3)); T=np.zeros(n)
    for ad,y,z,r,re,gu,*x0 in c.get('parla',()):
        t=tamga_(ad,(z-P[:,2])/r*-1.,(P[:,1]-y)/r)*(np.abs(P[:,0])>(x0[0] if x0 else .05)); T=np.maximum(T,t); E=E+hx(re)*(t*gu)[:,None]
    return T,E
@mal
def donu(c): # kısa tüylü don: at ve geyik. benek: (renk, ölçek, pay) elma kırı; damar payı; par: parlaklık
    P=c['P']; n=c['n']; col,f,g=_ton(c,P,c['N'][:,1]); y_=np.asarray(c.get('yon',(0,-.55,-1.)),float); y_/=np.linalg.norm(y_); Q=P-(P@y_)[:,None]*y_*.90; t=gur(Q*260,1.)*.55+gur(Q*110+3,1.)*.45; db=np.clip(c['db'],-.2,.4)
    if c.get('benek'):
        r,o,p=c['benek'][:3]; d,q=hucre(P+(fbm(P,14)[:,None]-.5)*.05,o,9); w=sm(d,.10,.42)*sm(q,.12,.4); m=np.ones(n)
        for e in c['benek'][3:]: k='xyz'.index(e[0]); m=m*sm((np.abs(P[:,0]) if k==0 else P[:,k])+(f-.5)*.1,e[1],e[2])
        col=mix(col,hx(r),w*p*m)
    col=col*(1-.5*c.get('sac',.40)+c.get('sac',.40)*t)[:,None]; col=mix(col,col*1.35+.02,np.clip(db*2.4,0,1)*.5); dm=np.clip(1-np.abs(fbm(P*np.array([1.,.8,1.]),15)-.5)*26,0,1)**2*c.get('damar',.0); h=t*.0007+dm*.0012; col=mix(col,col*.55,np.clip(.80-c['Ao'],0,1)*1.1); pu=np.clip(c.get('par',.52)+.20*(t-.5)-.06*np.clip(db*3,0,1),.2,.95); T,E=_parla(c,P)
    if T.any(): col=mix(col,np.clip(E,0,1),T*.8); return col,h,pu,np.zeros(n),E
    return col,h,pu,np.zeros(n)
@mal
def kilb(c): # bölge bölge renkli kürk ve yele teli: a çevre/tel, b kökten uca
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; col,f,g=_ton(c,P); t=gur(np.c_[a*c.get('tel',9.),b*2.2,P[:,0]*8+P[:,2]*8],2.6)*.6+gur(np.c_[a*31,b*3.,P[:,1]*2],2.6)*.4; k0=col*c.get('kok',.42); uc=mix(np.clip(col*c.get('ac',1.45)+c.get('acek',.03),0,1),hx(c['ucr']),np.full(n,c.get('ucp',0.))) if c.get('ucr') else np.clip(col*c.get('ac',1.45)+c.get('acek',.03),0,1)
    q=np.clip(.12+.62*b+.75*(t-.35),0,1); r=mix(k0,col,q); r=mix(r,uc,np.clip((t-.42)*1.8,0,1)*(.15+.85*np.clip(b,0,1))); r=r*(.62+.38*c['Ao'])[:,None]; pu=np.clip(c.get('par',.74)-.20*t,.2,.95); T,E=_parla(c,P)
    if T.any(): q=T*(.35+.65*np.clip(b*1.3,0,1)); r=mix(r,np.clip(E,0,1),q*.85); return r,t*.0026,pu,np.zeros(n),E*(.30+.70*np.clip(b*1.2,0,1))[:,None]*(.55+.9*t)[:,None]
    return r,t*.0026,pu,np.zeros(n)
@mal
def madalyon(c): # döküm madalyon: a,b -1..1. metal; am_: tamga; mine: oyuk rengi; isi: (iç,dış) ışıyan tamga; hal: düğüm halkası
    a,b=c['a'],c['b']; n=c['n']; R=np.hypot(a,b); t=np.arctan2(b,a); m=MAL[c.get('metal','bronz')](c)[:4]; P=c['P']; ko=hx(c.get('koyu','#160f0a')); q,z=dugum((R-.795)/.115,np.round(c.get('sar',7))*t); d=sm(np.abs(R-.795),.128,.118); m=koyult(m,d*.8,c.get('koyu','#160f0a')); m=(m[0]*(1-d*(1-z)*.3)[:,None],m[1]+d*z*.0012,m[2],m[3]); pay=d*sm(q,.25,.55); pay=np.maximum(pay,sm(R,.93,.945)); pay=np.maximum(pay,bz(R,.655,.018)**2); ic=sm(R,.640,.625)
    if c.get('mine'): f=fbm(P,60); M=mix(dolu(n,hx(c['mine'])*.45),hx(c['mine']),f); m=(mix(m[0],M,ic),m[1]-ic*.0012,mix_(m[2],.30,ic),mix_(m[3],.12,ic))
    else: m=koyult(m,ic*.7,c.get('koyu','#160f0a'))
    e=tamga_(c['am_'],a/c.get('ar',.56),b/c.get('ar',.56)) if c.get('am_') else np.zeros(n); nk=sm(np.hypot(np.mod(t/TAU*24,1)-.5,(R-.60)*5.),.24,.14)*(np.abs(R-.60)<.06)*(1 if not c.get('am_') else 0)
    isi=c.get('isi'); m=kakma(c,m,np.maximum(pay,np.maximum(nk,0 if isi else e)),c.get('kt','altin'),.0016)
    if isi: L=mix(dolu(n,isi[1]),hx(isi[0]),.35+.5*fbm(P,50)); return mix(m[0],L,e),m[1]-e*.001,m[2],m[3]*(1-e),L*(e*c.get('guc',1.))[:,None]
    return m
@mal
def boynuzk(c): # kakmalı geyik boynuzu: kökte pütürlü, uçta parlak; aralarda altın halka ve ışıyan oyma yazı. b boy (m), boyu; hb: [(b0,b1)] altın bilezik; yz: ışıyan yazı (renk iç, dış, güç)
    m=MAL['boynuzsu'](c)[:4]; P=c['P']; n=c['n']; b=c['b']; u=np.clip(b/c.get('boyu',.4),0,1); g=gur(np.c_[c['a']*22,b*9,0*u],2.6); pu=sm(g,.58,.80)*(1-u)**.7; m=(mix(m[0],hx(c.get('uc','#e9dcc0')),pu*.35),m[1]+pu*.0022*(1-u),m[2],m[3])
    if c.get('yz'):
        r1,r2,gu=c['yz']; by=c.get('yb',.022); t=yazi_(b/by,(np.mod(c['a']+c.get('yo',0),1)-.38)*c.get('yk',4.2)); w=t*sm(b,c.get('y0',.04),c.get('y0',.04)+.03)*sm(b,c.get('y1',.7),c.get('y1',.7)-.05); L=mix(dolu(n,r2),hx(r1),.5); return mix(m[0],L,w),m[1]-w*.0012,m[2],m[3],L*(w*gu)[:,None]
    return m
@mal
def firuze(c): # damarlı firuze taş
    P=c['P']; n=c['n']; d,_=hucre(P,c.get('hu',90),4); f=fbm(P,40); col=mix(dolu(n,c.get('koyu','#0f5e60')),hx(c.get('renk','#35b8ae')),np.clip(.2+f,0,1)); col=mix(col,hx('#1c1410'),sm(d,.07,.02)*.75); return col,-sm(d,.07,.02)*.0004,np.full(n,.24),np.zeros(n)
@mal
def telekm(c): # ak kanat teleği: sap, kılcıklar, yarıklar; uca doğru pembeleşir. a -1..1 en, b 0..1 boy
    P=c['P']; n=c['n']; a,b=c['a'],np.clip(c['b'],0,1); f,g=fbm(P,9),fbm(P,60); k=np.abs(a); kil_=gur(np.c_[(b*46+k*9.),P[:,0]*3+P[:,2]*3,0*a],2.6); col=mix(dolu(n,c.get('dip','#a88fa6')),hx(c.get('renk','#f3eaee')),np.clip(.35+b*1.2+.4*(kil_-.5),0,1)); u=np.clip(sm(b+.25*(f-.5),.45 if not c.get('kat') else .62,1.02)*(1-.25*k),0,1); col=mix(col,mix(dolu(n,c.get('uc2','#d9579f')),hx(c.get('uc','#f0a9cf')),kil_),u*(.85 if not c.get('kat') else .55)); col=col*(.84+.26*kil_)[:,None]
    s=sm(k,.075*(1.1-b),.035*(1.1-b)); col=mix(col,hx(c.get('sap','#efe2d2')),s*.8); y=sm(np.abs(np.mod(b*3.1+f*.8,1)-.5),.035,.0)*sm(k,.35,.9); col=mix(col,hx(c.get('dip','#a88fa6'))*.55,y*.7); col=mix(col,hx('#3a2a3e'),np.clip(.72-c['Ao'],0,1)*.9); pu=np.clip(.58-.18*kil_,.2,.9); return col,kil_*.0006+s*.0016-y*.0008,pu,np.zeros(n)
