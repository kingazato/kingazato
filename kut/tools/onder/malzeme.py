"""Malzemeler. Her işlev bir bağlam (P yer, a/b parça koordinatı, N normal, Ao gölge payı, db dışbükeylik) alır;
renk (sRGB 0..1), kabartı (metre), pürüz, metal ve isteğe bağlı ışıma döner. Hepsi yordamsal, dış görsel yok."""
import numpy as np
from scipy import ndimage as ndi; from scipy.spatial import cKDTree
sin,cos,pi=np.sin,np.cos,np.pi
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hx=lambda h:np.array([int(h.lstrip('#')[i:i+2],16) for i in (0,2,4)],float)/255
mix=lambda a,b,k:a+(np.asarray(b)-a)*np.clip(np.asarray(k),0,1)[...,None]
rs=np.random.RandomState(7); GR=rs.rand(64,64,64).astype('f4')
def gur(P,o): return ndi.map_coordinates(GR,(np.asarray(P)*o).T%64,order=1,mode='grid-wrap')
def fbm(P,o,k=3): P=np.asarray(P); return sum(gur(P+i*3.1,o*2.03**i)*.5**i for i in range(k))/sum(.5**i for i in range(k))
def hucre(P,o,seed=1): # Voronoi: (sınır uzaklığı 0..1, hücre rastgelesi)
    Q=np.asarray(P)*o; lo,hi=np.floor(Q.min(0))-1,np.ceil(Q.max(0))+1; r=np.random.RandomState(seed); g=np.stack(np.meshgrid(*[np.arange(lo[i],hi[i]+1) for i in range(3)],indexing='ij'),-1).reshape(-1,3); S=g+r.rand(len(g),3)*.9; d,i=cKDTree(S).query(Q,k=2,workers=4); return np.clip(d[:,1]-d[:,0],0,1),r.rand(len(S))[i[:,0]]
dolu=lambda n,h:np.tile(hx(h) if isinstance(h,str) else h,(n,1))
def asinma(c,g=1.): f=fbm(c['P'],38); return np.clip((c['db']*5.5+(f-.5)*.9)*g,0,1)
# ---------------------------------------------------------------- metaller
def _metal(c,koyu,orta,acik,p0=.34,asin=1.,oy=1.):
    P=c['P']; g,f,i=fbm(P,16),fbm(P,120),gur(P*np.array([1.,.12,1.]),340); w=asinma(c,asin); col=mix(dolu(c['n'],koyu),hx(orta),.25+.9*g); col=mix(col,hx(acik),w*.85+np.clip(i-.80,0,1)*1.2); col=mix(col,hx(koyu)*.45,np.clip(.66-c['Ao'],0,1)*1.0+np.clip(.30-g,0,1)*1.0); return col,(f-.5)*.0005*oy-np.clip(i-.86,0,1)*.0012,np.clip(p0+.26*(f-.4)+.18*(1-c['Ao'])-.10*w,.12,.9),np.full(c['n'],.93)
def celik(c): return _metal(c,c.get('koyu','#23262e'),c.get('orta','#565c68'),c.get('acik','#c9d0da'))
def altin(c): return _metal(c,'#5d3a14','#c08a34','#ffe19a',.28)
def bronz(c): return _metal(c,'#3a2412','#8a5a2c','#e0b070',.36)
def pas(c):
    """paslı dökme demir: karıncalı oyuklar, akıntı izleri, kenarda sıyrılmış metal"""
    P=c['P']; n=c['n']; g,f,k=fbm(P,9),fbm(P,46),fbm(P,190); ak=fbm(P*np.array([1,.10,1]),70,2); w=asinma(c,c.get('asin',1.)); r=sm(g*.55+f*.45+(ak-.5)*.35+(1-c['Ao'])*.22,.36,.62)
    dem=mix(dolu(n,'#2b2a2c'),hx('#5c5a5a'),f); pc=mix(dolu(n,'#4a2110'),hx('#8d4518'),f*1.1); pc=mix(pc,hx('#c87a34'),sm(k*.6+f*.4,.60,.82)*.7); pc=mix(pc,hx('#2a120a'),sm(ak,.60,.80)*.55); col=mix(dem,pc,r); si=np.clip(w-.35,0,1)*1.5; col=mix(col,hx('#a09a94'),si*.62); oy=sm(k,.62,.80)*r
    return col,(f-.5)*.0022*r+(k-.5)*.0008-oy*.0012,np.clip(.42+.42*r-.25*si,.2,.95),np.clip(.9-.72*r+si*.5,.08,.95)
def yaldiz(m,c,al,pay): # m sonucu üzerine altın bezek (pay 0..1)
    ca,ha,ra,ma=altin(c); C,h,r,me=m[:4]; pay=np.clip(pay,0,1); return (mix(C,ca,pay),h*(1-pay*.6)+pay*al+ha*pay,r*(1-pay)+ra*pay,me*(1-pay)+ma*pay,*m[4:])
def bezek(c):
    """çelik levha: kenarında altın şerit, içinde kıvrım dal (bozkır üslubu). mp: ke kenar payı, dv kıvrım sıklığı"""
    m=pas(c) if c.get('taban')=='pas' else celik(c); a,b=c['a'],c['b']; u=c.get('u'); u=np.abs(a-.5)*2 if u is None else u; ke=c.get('ke',.12); k=np.maximum(sm(u,1-ke,1-ke*.6),np.maximum(sm(b,1-ke,1-ke*.6),sm(b,ke,ke*.6))) ; dv=c.get('dv',3.); y=b*dv; x=(a-.5)*2; q=np.abs(x-.38*sin(y*2*pi)); s=np.exp(-(q/.055)**2); t=np.mod(y*2+.25,1)-.5; t2=(x+np.sign(sin(y*2*pi+.01))*.30); s2=np.exp(-((np.hypot(t*.55,t2)-.20)/.045)**2); return yaldiz(m,c,.0016,k+(s+s2)*c.get('dal',1.)*(1-k)*sm(u,1-ke,.80-ke))
# ---------------------------------------------------------------- zırh
def lamel(c):
    """bağcıklı pul zırh (kuyak). a·su sütun, b·sv sıra; levha altı alttakinin üstüne biner"""
    n=c['n']; x,y=c['a']*c['su'],c['b']*c['sv']; r=np.floor(y); v=y-r; x=x+np.mod(r,2)*.5; k=np.floor(x); u=x-k-.5; rn=np.mod(sin(k*12.99+r*78.23)*43758.5,1); w=np.abs(u)*2
    dom=np.sqrt(np.clip(1-(w/.96)**4,0,1)); alt=1-sm(v+.10*w**2,.90,.985); ust=sm(v,.0,.05); sirt=np.exp(-(u/.09)**2); h=dom*alt*(.55+.45*v)*ust; kn=np.clip(1-dom*1.15,0,1)+np.exp(-((v-.93+.1*w**2)/.035)**2)
    P=c['P']; f,g=fbm(P,150),fbm(P,20); kk=c.get('kirmizi'); taban=mix(dolu(n,c.get('koyu','#1d2027')),hx(c.get('orta','#565d69')),.25+.55*g+.35*rn)
    if kk: s=np.mod(r,kk[1])<1; lk=mix(dolu(n,kk[0]),hx(kk[0])*1.7,.3*g+.5*rn); taban=np.where(s[:,None],lk,taban); par=np.where(s,.10,.0)
    else: par=0
    as_=np.clip(kn*.75+(f-.55)*1.3*dom,0,1); col=mix(taban,hx(c.get('acik','#cdd3dc')),as_*.62*alt); col=mix(col,hx('#08080a'),np.clip(1-dom*1.6,0,1)*.9+(1-alt)*.85)
    ip=np.maximum(np.exp(-((np.abs(u)-.17)/.055)**2)*sm(v,.14,.18)*sm(v,.50,.46),np.exp(-((v-.30)/.05)**2)*sm(w,.62,.50)*.0); col=mix(col,mix(dolu(n,c.get('ip','#8e1a1c')),hx(c.get('ip','#8e1a1c'))*1.6,f),ip); pr=np.exp(-((u/.075)**2+((v-.68)/.07)**2)); col=mix(col,hx('#e8b65a'),sm(pr,.35,.7)*c.get('percin',1))
    return col,h*.0036+sirt*h*.0009+ip*.0014+pr*.0014,np.clip(.36+.2*(1-g)+.35*ip-.08*as_+.1*(1-alt),.15,.95),np.clip(.90-ip*.85-(1-alt)*.5-par,0,.95)
def orgu_zirh(c): # halka zırh
    P=c['P']; x,y=c['a']*c['su'],c['b']*c['sv']; x=x+np.mod(np.floor(y),2)*.5; u,v=np.mod(x,1)-.5,np.mod(y,1)-.5; d=np.abs(np.hypot(u,v*.9)-.36); h=np.exp(-(d/.11)**2); f=fbm(P,30); col=mix(dolu(c['n'],'#101216'),hx('#7c838e'),h*(.45+.6*f)); return col,h*.0016,.55-.18*h,.45+.45*h
# ---------------------------------------------------------------- kumaş, deri, kıl
def kumas(c):
    """dokuma kumaş: iplik, leke, solma, altın işlemeli kenar. mp: renk, renk2, bord (b eşiği), et (etek ucu aşağıda b=1)"""
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; f,g=fbm(P,7),fbm(P,60); ip=sin(P[:,0]*2300)*sin(P[:,1]*2300+P[:,2]*2300); r1,r2=hx(c.get('renk','#6d1417')),hx(c.get('renk2','#2a0709')); col=mix(np.tile(r2,(n,1)),r1,.15+.95*f+.25*(g-.5)); col=mix(col,r1*1.35,np.clip(c['Ao']-.72,0,1)*.9); h=ip*.00022+(g-.5)*.0009; r=.86-.08*g; m=np.zeros(n)
    kir=c.get('kir',.5); col=mix(col,hx('#1c1512'),np.clip(sm(b,.72,1.)*.8*kir+np.clip(.42-f,0,1)*kir,0,1))
    if 'bord' in c:
        bo=c['bord']; q=np.abs(b-bo); s=np.exp(-(q/.012)**4)+np.exp(-((q-.052)/.006)**4); d=np.mod(a*c.get('ms',14),1)-.5; dv=(b-bo)/.034; k=np.abs(d)*2+np.abs(dv); mo=np.exp(-((k-.8)/.13)**2)+sm(k,.42,.28); al=np.clip(s+mo*(q<.045),0,1)*(.75+.25*g); ca,ha,ra,ma=altin(c); col=mix(col,ca*.92,al); h=h+al*.0012; r=r*(1-al)+.42*al; m=al*.75
    return col,h,r,m
def deri(c): P=c['P']; f,g=fbm(P,26),fbm(P,240); w=asinma(c); col=mix(dolu(c['n'],c.get('koyu','#1d120c')),hx(c.get('renk','#5a3820')),.2+.8*f); col=mix(col,hx(c.get('acik','#a5794c')),w*.6); return col,(g-.5)*.0010,.62+.2*(g-.5)-.1*w,np.zeros(c['n'])
def kil(c): # yele, kürk, saç: a boyunca tel, b kökten uca
    P=c['P']; a,b=c['a'],c['b']; t=gur(np.c_[a*c.get('tel',9.),b*c.get('boyb',2.2),P[:,0]*8+P[:,2]*8],2.6)*.6+gur(np.c_[a*31,b*3.,P[:,1]*2],2.6)*.4; r0,r1,r2=[hx(c.get(k,d)) for k,d in (('dip','#1a1310'),('renk','#5b4634'),('uc','#a98a64'))]; col=mix(np.tile(r0,(c['n'],1)),r1,np.clip(.15+1.1*t,0,1)); col=mix(col,r2,np.clip((t-.45)*1.7,0,1)*(.35+.65*np.clip(b*c.get('bs',1.),0,1))); col=col*(1-c.get('kok',0.)*np.clip(1-b/.5,0,1)**1.3)[:,None]; return col*(.62+.38*c['Ao'])[:,None],t*.0026,c.get('pz',.74)-.18*t,np.zeros(c['n'])
def kemik(c): P=c['P']; f,g=fbm(P,30),fbm(P*np.array([1,.2,1]),160); col=mix(dolu(c['n'],c.get('koyu','#7a5e3e')),hx(c.get('renk','#e2d3b0')),.2+.9*f); col=mix(col,hx('#2a1c12'),np.clip(g-.66,0,1)*2.2+np.clip(.6-c['Ao'],0,1)*1.3); return col,(g-.5)*.0009,.46+.2*(g-.5),np.zeros(c['n'])
def ahsap(c): P=c['P']; g=gur(np.c_[c['a']*14,c['b']*1.2,P[:,0]*0],2.); col=mix(dolu(c['n'],'#2a170d'),hx('#6e4526'),g); return col,g*.0008,.62,np.zeros(c['n'])
def siyah(c): n=c['n']; return dolu(n,c.get('renk','#070608')),np.zeros(n),np.full(n,c.get('pr',.7)),np.zeros(n)
def isik(c): # düz ışıma: ic renk, dis renk (Ao ile çukur)
    n=c['n']; f=fbm(c['P'],c.get('fo',40)); col=mix(dolu(n,c['dis']),hx(c['ic']),.35+f*.9); return col*.6,np.zeros(n),np.full(n,.6),np.zeros(n),col*c.get('guc',.9)*(.45+.75*f)[:,None]
MAL={k:v for k,v in list(globals().items()) if callable(v) and k in ('celik','altin','bronz','pas','bezek','lamel','orgu_zirh','kumas','deri','kil','kemik','ahsap','siyah','isik')}
def mal(f): MAL[f.__name__]=f; return f
try: import ozel # önderlere özgü malzemeler
except ImportError as e: print('özel malzeme yok',e)
import os
if os.environ.get('EKBOYA'): # başka klasörün malzemeleri (kahramanlar)
    import sys, importlib; sys.path.insert(0,os.path.dirname(os.environ['EKBOYA'])); importlib.import_module(os.path.basename(os.environ['EKBOYA']))
