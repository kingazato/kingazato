"""Oba halkının ve hikâye kişilerinin kumaşları: desenli ipek, keçe, ince tül, sepet, işlemeli önlük."""
import numpy as np, malzeme as Z; from malzeme import *; from malzeme import mal, MAL; from hboya import tamga_, bz, kakma, koyult, dolu; from kboya import pano_
TAU=2*np.pi; pi=np.pi
def _serim(c): # desenin oturduğu düz yüz (m): gövdede çevre ve boy, kolda kol boyu ve çevresi
    P=c['P']; x=np.abs(P[:,0]); R=c.get('cev',.175); u=np.arctan2(P[:,0],P[:,2]-c.get('mz',0.))*R; v=P[:,1].copy()
    if 'kolx' in c: # (omuz, bilek) sol: kol boyunca
        A,E,B=[np.asarray(q,float) for q in c['kolx']]; Q=np.c_[x,P[:,1:]]; s=(Q-E)@((B-A)/np.linalg.norm(B-A))>0
        for k,(a_,b_) in enumerate(((A,E),(E,B))): d=(b_-a_)/np.linalg.norm(b_-a_); t=(Q-E)@d; q=Q-E-np.outer(t,d); e1=np.cross(d,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(d,e1); m_=s==bool(k); u=np.where(m_,np.arctan2(q@e1,q@e2)*(.066 if k==0 else .056),u); v=np.where(m_,t,v)
    return u,v
@mal
def ipekli(c):
    """desenli ipek/atlas: şaşırtmalı örge sıraları (am: tamga adı, adim: aralık m), ince arka desen, atkı parıltısı; bant ve dikiş dokuma ile aynı"""
    if c.get('pano'): c=pano_(c)
    m=MAL['dokuma']({**c,'mat':'dokuma'})[:4]; n=c['n']; P=c['P']; u,v=_serim(c); k=c.get('adim',.070); g,f=fbm(P,55),fbm(P,9); r=np.floor(v/k*1.15); x=(np.mod(u/k+.5*np.mod(r,2),1)-.5)*2; y=(np.mod(v/k*1.15,1)-.5)*2; w=c.get('dolu',.78); t=tamga_(c.get('am_','koc'),x/w,y/w)
    d=np.hypot(np.minimum(1-np.abs(x),9),np.minimum(1-np.abs(y),9)); t=np.maximum(t,sm(d,.15,.10)*.9); ba=c.get('bant'); uz=sm(c['a'],(ba[1] if ba else 0)+.004,(ba[1] if ba else 0)+.010) if c.get('bant') else 1.
    t=t*uz*(.62+.55*g).clip(0,1); ip=hx(c.get('iplik','#c9a25c')); yr=.5+.5*sin((u+v)*1900); col=m[0]*(1+.10*(yr-.5))[:,None]; col=mix(col,ip*(.72+.5*f)[:,None],t*c.get('guc_',.72)); return col,m[1]+t*.00055,np.clip(m[2]-.26-.12*t,.28,.95),m[3]+t*c.get('sim',.25)*(1-m[3])
@mal
def kece(c): # dövülmüş keçe: bulanık lif, kalınlık izi; kes: aplike (tamga, x0, y0, yarıçap)
    m=MAL['dokuma']({**c,'mat':'dokuma'})[:4]; P=c['P']; n=c['n']; g,k=fbm(P,85),gur(P,240); l=np.abs(fbm(P*np.array([1,1.3,1]),170)-.5)*2; col=m[0]*(.94+.16*(l-.4))[:,None]; col=mix(col,hx(c['renk'])*1.25+.02,sm(g,.58,.75)*.35); h=(g-.5)*.0016+(l-.5)*.0009+(k-.5)*.0005
    return col,h+(m[1]*.3),np.full(n,.95),m[3]
@mal
def tul(c): # ince bürümcük: düşey büzgü, kenarda sırma
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; f,g=fbm(P,8),fbm(P,60); r1,r2=hx(c['renk']),hx(c['renk2']); col=mix(dolu(n,r2),r1,(.35+.8*f).clip(0,1)); k=.5+.5*sin(a*420+g*3); col=col*(.90+.16*k)[:,None]; h=k*.0005+(g-.5)*.0005; r=np.full(n,.62); me=np.zeros(n); gn=c.get('gen',(.5,.5)); by=c.get('boy',1.); w=gn[0]+(gn[1]-gn[0])*np.clip(b/by,0,1); e=np.minimum(w-np.abs(a),by-b); q=(bz(e,.012,.0028)+bz(e,.021,.0016)+sm(np.hypot(np.mod(np.where(w-np.abs(a)<by-b,b,a)/.034,1)-.5,(e-.036)/.034),.20,.14)).clip(0,1)*(.6+.6*g).clip(0,1); return kakma(c,(col,h,r,me),q,c.get('kt','pirinc'))
@mal
def sepet(c): # sazdan örülmüş sepet: a çevre (m), b boy (m)
    a,b=c['a'],c['b']; n=c['n']; f=fbm(c['P'],60); s=.011; i=np.floor(b/s); x=np.mod(a/(s*2.2)+.5*np.mod(i,2),1)-.5; y=np.mod(b/s,1)-.5; z=np.cos(x*pi)*np.sqrt(np.clip(1-(y*2)**2,0,1)); col=mix(dolu(n,c.get('koyu','#3a2716')),hx(c.get('renk','#a07c48')),(z*.9+.35*(f-.4)).clip(0,1)); return col,z*.0026,np.full(n,.78),np.zeros(n)
@mal
def onluk(c): # işlemeli önlük: a enine (m, 0 orta), b boyuna. kenarda iki su, ortada hayat ağacı, altta sıra çiçek
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; Y,B=c['yari'],c['boy']; m=MAL['dokuma']({**c,'mat':'dokuma','a':np.full(n,.05)})[:4]; g=fbm(P,70); e=np.minimum(Y-np.abs(a),B-b); R1,R2,R3=[hx(q) for q in c.get('ren',('#d8b060','#a8352a','#e6dcc4'))]; col,h=m[0],m[1]; us=.55+.6*g
    z=np.abs(np.mod(np.where(Y-np.abs(a)<B-b,b,a)/.020,1)-.5)*2; k=np.clip(bz(e,.006,.0018)+bz(e,.030,.0018)+sm(np.abs((e-.018)/.0075-(z*2-1)),.36,.20)*(np.abs(e-.018)<.0085),0,1); col=mix(col,R1*us[:,None],k*.92)
    x=a/.050; y=(b-(B-.085))/.032; t=tamga_('kar',(np.mod(a/.062+.5,1)-.5)*2.4,-y)*(np.abs(y)<1)*(e>.036); col=mix(col,R2*us[:,None]*1.1,t*.95); s=min(Y*.66,.085); cy=B*.42; t2=tamga_('dal',a/s,(cy-b)/(s*1.5))*(e>.036); col=mix(col,R3*us[:,None],t2*.92); pay=np.clip(k+t+t2,0,1); return col,h+pay*.0009,np.clip(m[2]-.12*pay,.3,.97),m[3]*0
@mal
def kayatas(c): # yontulmuş kaya: iri taneli, kertik izli
    P=c['P']; n=c['n']; f,g,k=fbm(P,9),fbm(P,70),fbm(P,210); r1,r2=hx(c.get('renk','#8f8a80')),hx(c.get('renk2','#3c3832')); cu=sm(fbm(P+3.,34),.40,.30); col=mix(dolu(n,r2),r1,(.25+.55*f+.45*(g-.35)).clip(0,1))*(.88+.28*k)[:,None]; return mix(col,dolu(n,r2)*.8,cu*.6),(g-.5)*.0016+(k-.5)*.0006-cu*.0012,(.84+.1*g).clip(0,.95),np.zeros(n)
