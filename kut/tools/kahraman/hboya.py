"""İkinci takım malzemeler: çıplak ten, yaşlı yüz, savaş boyası, düğüm bordürü, tamgalı levha, ışıyan yazı, kilim, ahşap, kristal."""
import numpy as np, os, cv2, malzeme as Z; from malzeme import *; from malzeme import mal, MAL; from scipy.ndimage import map_coordinates as mc
TAU=2*np.pi; pi=np.pi; B_=os.path.dirname(os.path.abspath(__file__)); bz=lambda x,m,s:np.exp(-((x-m)/s)**2); _TM=cv2.imread(B_+'/maske/tamga.png',0).astype('f4')/255; _YZ=cv2.imread(B_+'/maske/yazi.png',0).astype('f4')/255; TAM=dict(ayi=0,geyik=1,teke=2,koc=3,dal=4,boga=5,alev=6,ors=7,kartal=8,yilan=9,hilal=10,pence=11,ikiz=12,tekgoz=13,tug=14,kar=15,disli=16)
def tamga_(ad,x,y): # x,y -1..1 → pay
    k=TAM[ad]; q=np.where((np.abs(x)<1)&(np.abs(y)<1),1.,0.); return mc(_TM[:,k*384:(k+1)*384],[(1-np.clip(y,-1,1))*191.5,(np.clip(x,-1,1)+1)*191.5],order=1,mode='nearest')*q
def yazi_(u,v): return mc(_YZ,[np.clip(v,0,1)*95,np.mod(u,_YZ.shape[1]/96.)*96],order=1,mode='wrap')*((v>0)&(v<1)) # u,v harf boyu biriminde
def dugum(x,p): # üç bükümlü düğüm bordürü: x -1..1 enine, p boyuna faz (radyan) → (pay, yükselti)
    o=np.zeros_like(x); h=np.full_like(x,-9.)
    for k in range(3): f=p+k*TAU/3; d=np.abs(x-.60*sin(f))/np.sqrt(1+(.60*cos(f)*1.366)**2); z=sin(2*f); u=z>h; s=sm(d,.205,.150); g=sm(d,.30,.235); o=np.where(u,o*(1-g)*(1-s)+s,np.maximum(o,s*(1-0*g)*(o>.0)+s*(o<=0)*(h<-5))); h=np.where(u&(d<.30),z,h)
    return o,np.clip(.55+.45*h,0,1)*(o>0)
METAL=lambda ad:MAL[ad]
def catlak(c,m): # kızgın çatlak: cat=(çokluk 0..1, güç, ölçek); y0,y1 verilirse aşağıda çok. m (renk,yükselti,pürüz,metal[,ışık]) -> ışık eklenmiş
    if not c.get('cat'): return m
    y,gu,ol=c['cat'][:3]; P=c['P']+(fbm(c['P'],ol*.55)[:,None]-.5)*.55/ol; d,rn=hucre(P,ol,c.get('cts',5)); d2,_=hucre(P,ol*2.7,8); f=fbm(c['P'],ol*.22+1.5); g=fbm(c['P'],ol*2.); yk=y
    if 'caty' in c: y0,y1=c['caty']; yk=y*sm(c['P'][:,1]+.10*(g-.5),y1,y0)
    k=np.clip((yk+f-.80)*3.4,0,1); w=.030+.10*k; q=sm(d,w,w*.25)*k; q=np.maximum(q,sm(d2,.07,.015)*np.clip(k*1.6-.75,0,1)*.7); q=q*(.55+.45*g); ha=np.exp(-(d/.20)**2)*k*.32
    r1,r2=[hx(z) for z in c.get('catr',('#d8300a','#ffc152'))]; L=mix(np.tile(r1,(c['n'],1)),r2,np.clip(q*1.5-.55,0,1)); is_=np.clip(q+ha*.55,0,1); E=L*(is_*gu)[:,None]; col=mix(m[0]*(1-.45*ha)[:,None],L,q); o=(col,m[1]-q*.0020-sm(d,.16,.0)*k*.0010,np.clip(m[2]+.2*q,0,.95),m[3]*(1-q)); return (*o,E+(m[4] if len(m)>4 else 0))
def kakma(c,m,pay,tur='altin',al=.0014,parla=1.): ca,ha,ra,ma=METAL(tur)(c)[:4]; pay=np.clip(pay,0,1); C,h,r,me=m[:4]; return (mix(C,ca*parla,pay),h*(1-pay*.5)+pay*al+ha*pay,r*(1-pay)+ra*pay,me*(1-pay)+ma*pay)
def koyult(m,pay,ren='#0f0c0a',al=.0005): return (mix(m[0],hx(ren),pay),m[1]-pay*al,np.clip(m[2]+pay*.12,0,.95),m[3]*(1-pay*.55))
def susle(c,m):
    """kenar bandı kb=(d0,d1), düğüm bandı dg=(d0,d1), yazı yz_=(d0,boy), perçin pr=(d,ara), palmet bandı pl=(d0,d1), tamga am=(ad,x,y,yarıçap) ya da a,b'de amb=(ad,a0,b0,yarıçap); kt: kakma metali; zm: zemin rengi. a kenara uzaklık, b kenar boyunca (m)"""
    c={k:v for k,v in c.items() if v is not None}; a,b=c['a'],c['b']; kt=c.get('kt','altin'); pay=np.zeros(c['n']); em=None; zm=c.get('zm','#100d0b')
    if 'kb' in c: d0,d1=c['kb']; pay=np.maximum(pay,sm(a,d1,d1-.0012)*sm(a,d0-.0002,d0)); m=koyult(m,bz(a,d1+.0008,.0011)*.8)
    if 'dg' in c: d0,d1=c['dg']; w=(d1-d0)/2; ic=sm(a,d0,d0+.0008)*sm(a,d1,d1-.0008); q,z=dugum((a-(d0+d1)/2)/w,b/(w*4.6)*TAU); m=koyult(m,ic*.72); pay=np.maximum(pay,ic*sm(q,.25,.55)); m=(m[0]*(1-ic*(1-z)*.25)[:,None],m[1]+ic*z*.0010,m[2],m[3]); pay=np.maximum(pay,bz(a,d1+.0016,.0009)**2)
    if 'pl' in c: d0,d1=c['pl']; o=(d0+d1)/2; w=(d1-d0)/2; ic=sm(a,d0,d0+.001)*sm(a,d1,d1-.001); y=np.mod(b/(w*2),1)*2-1; m=koyult(m,ic*.6); pay=np.maximum(pay,ic*tamga_('dal',(a-o)/w,y))
    if 'pr' in c: d,ara=c['pr']; q=np.hypot(a-d,(np.mod(b/ara,1)-.5)*ara); p=sm(q,.0044,.0032); pay=np.maximum(pay,p); m=(m[0],m[1]+p*.0015,m[2],m[3])
    T=[]
    if 'am' in c: ad,x0,y0,r=c['am']; on=c['P'][:,2]>c.get('amz',0.); T.append((tamga_(ad,(c['P'][:,0]-x0)/r,(c['P'][:,1]-y0)/r)*on,np.hypot(c['P'][:,0]-x0,c['P'][:,1]-y0)/r+9*(~on)))
    if 'amb' in c: ad,a0,b0,r=c['amb']; T.append((tamga_(ad,(a-a0)/r,(b0-b)/r),np.hypot(a-a0,b-b0)/r))
    for t,R in T: hl=c.get('hale',1.12); ic=sm(R,hl+.02,hl-.02) if hl else 0; m=koyult(m,ic*c.get('amk',.72),zm); pay=np.maximum(pay,t); pay=np.maximum(pay,bz(R,hl+.05,.045)**2 if hl else 0)
    if 'yz_' in c: d0,by=c['yz_']; t=yazi_(b/by,(a-d0)/by); ic=sm(a,d0-.003,d0-.002)*sm(a,d0+by+.003,d0+by+.002); m=koyult(m,ic*.5); isi=c.get('isi'); pay=np.maximum(pay,t*(0 if isi else 1)); em=t if isi else None
    m=kakma(c,m,pay,kt,c.get('al',.0014))
    if em is not None: k=em*(.65+.5*fbm(c['P'],40)); L=mix(dolu(c['n'],c['isi'][0]),hx(c['isi'][1]),np.clip(k,0,1)); m=(mix(m[0],L,em),m[1]-em*.0012,m[2],m[3]*(1-em)); return catlak(c,(*m,L*(em*c.get('guc',1.))[:,None]))
    return catlak(c,m)
@mal
def zirhli(c): # süslü levha: taban = celik | kara | deri | bronz | pas | boya
    t=c.get('taban','celik'); import kboya as K
    m=K._levha(c,c.get('renk','#6f7680')) if t in('celik','kara','boya') else MAL['kosele']({**c,**dict(kenar=0)}) if t=='deri' else MAL[t](c)
    if c.get('yarim'): r0,x0=c['yarim']; q=sm(c['P'][:,0]*np.sign(c.get('yy',1))+.010*(fbm(c['P'],30)-.5)+.004*np.abs(np.mod(c['P'][:,1]/.022,1)-.5),x0-.0006,x0+.0006); g=hx(r0)*(.7+.6*fbm(c['P'],50))[:,None]; m=(mix(m[0],g,q),*m[1:4])
    return susle(c,tuple(m[:4]))
@mal
def cilt(c):
    """çıplak ten: ton lekeleri, kas gölgesi, eklemlerde kızarıklık, damar, tırnak, yara izi, savaş boyası (boya: işlev adı). a: kol çevresi açısı (-9 kol değil), b: omuzdan boy (m)"""
    P,n,a,b=c['P'],c['n'],c['a'],c['b']; f,g,k=fbm(P,14),fbm(P,95),gur(P,430); base=hx(c.get('renk','#b98562')); col=mix(dolu(n,base*.76),base*1.13,.18+.92*f); col=mix(col,base*[1.08,.80,.72],np.clip(fbm(P+5,9)*1.5-.55,0,1)*.35); X=np.stack([np.abs(P[:,0]),P[:,1],P[:,2]],1); r=np.full(n,.60); h=(k-.5)*.00025+(g-.5)*.0005
    db=np.clip(c['db'],-.2,.4); col=mix(col,base*1.28+.02,np.clip(db*2.2,0,1)*.35); col=mix(col,base*[.50,.38,.36],np.clip(.78-c['Ao'],0,1)*1.1)
    if len(c.get('eklem',())): d=np.min([np.linalg.norm(X-e,axis=1) for e in c['eklem']],0); q=np.exp(-(d/.0105)**2); col=mix(col,base*[1.06,.66,.58],q*.42); h=h-q*np.abs(sin(X[:,1]*2600+X[:,2]*1500))*.00035
    t=np.abs(gur(np.stack([X[:,0]*24,X[:,1]*9,X[:,2]*24],1)+2.,1.)-.5)*2; dm=sm(t,.075,.0)*sm(fbm(P,7),.45,.6)*c.get('damar',1.); col=mix(col,base*[.72,.76,.82],dm*.30); h=h+dm*.0008
    for e in c.get('tirnak',()): v=X-e[:3]; u=v@e[6:9]; w=np.cross(e[6:9],e[3:6]); y=v@w; z=v@e[3:6]; q=sm(np.maximum(np.abs(y)/.0052,np.abs(u)/.0066),1.05,.90)*(z>-.0045)*(np.abs(z)<.012); ke=sm(np.maximum(np.abs(y)/.0052,np.abs(u)/.0066),1.35,1.05)*(1-q)*(z>-.0045)*(np.abs(z)<.012); col=mix(col,base*[1.12,.98,.92]+.05,q*.75); col=mix(col,base*.45,ke*.6); r=r-q*.22; h=h+q*.0003-ke*.0004
    ky=c.get('kil',.35); kt=gur(np.c_[a*9,b*14,0*a],6.)*.6+k*.4; km=(a>-5)*sm(b,.34,.44)*sm(np.abs(a),2.7,1.4)*ky; col=mix(col,hx('#1d1511'),np.clip(sm(kt,.60,.80)*km,0,1)*.55)
    for y0,x0,l,eg in c.get('yara',()): d=np.hypot((X[:,1]-y0-eg*(P[:,0]-x0)),0); q=np.exp(-(d/.0022)**2)*sm(np.abs(P[:,0]-x0),l,l*.8)*(P[:,2]>0); col=mix(col,base*[1.18,.88,.82]+.04,q*.8); h=h+q*.0008
    if 'boya' in c: p=np.clip(BOYA[c['boya']](c,X,f,g,k),0,1); br=hx(c.get('boyar','#7d1518')); as_=sm(f*.5+g*.5+k*.2,.36,.56); p=p*(.40+.60*as_); col=mix(col,mix(dolu(n,br*.62),br*1.12,g),p*.92); r=r+p*.14
    ct,tt=__import__('kboya').govde(c,col) if 'toz' in c else (col,0); return catlak(c,(ct,h,np.clip(r-.06*db-.05*(1-f),.3,.9),np.zeros(n)))
def _pence(x,y,n=3,ar=.34,w=.085): # üç pençe izi: -1..1 kutuda
    o=np.zeros_like(x)
    for i in range(n): cx=(i-(n-1)/2)*ar*2/2*1.6+.16*(1-y**2); d=np.abs(x-cx); o=np.maximum(o,sm(d,w*np.clip(1.15-np.abs(y-.1)**1.6,0,1),w*np.clip(.75-np.abs(y-.1)**1.6,0,1))*(np.abs(y)<1.05))
    return o
def _boya_barbar(c,X,f,g,k): # sol kolda koç boynuzu ve kuşaklar, göğüste pençe
    P,a,b=c['P'],c['a'],c['b']; kol=(a>-5); sol=P[:,0]<0; o=np.zeros(c['n']); wv=.004*(g-.5)
    for y,w in ((.150,.009),(.171,.0035),(.262,.0035),(.280,.009)): o=np.maximum(o,sm(np.abs(b+wv-y),w,w*.7))
    x=np.mod(a/TAU*5+.5,1)*2-1; y=(b-.2165)/.036; o=np.maximum(o,tamga_('koc',x*.52,y*.52)*(np.abs(y)<1.05)); o=o*kol*sol
    s=np.exp(-((b-.02)/.12)**6)*0; q=_pence((a-.35)/.72,(b-.045)/.085,3)*kol*sol; o=np.maximum(o,q); r_=~sol&kol; y=np.minimum.reduce([np.abs(b+wv-t) for t in (.205,.225,.245)]); return np.maximum(o,sm(y,.0050,.0034)*r_)
def _boya_yok(c,X,f,g,k): return np.zeros(c['n'])
BOYA=dict(barbar=_boya_barbar,yok=_boya_yok)
@mal
def yuz(c):
    """ten + yaş: alın ve göz kenarı kırışıkları, elmacık gölgesi, yara, yüz boyası. yas 0..1, pence: (x,y,yarıçap) savaş boyası, bant: göz bandı boyası"""
    col,h,r,m=MAL['ten'](c); P,n=c['P'],c['n']; base=hx(c.get('renk','#b98562')); gx,gy,gz=c['yz']['goz']; x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; on=sm(z,gz-.055,gz-.01); yas=c.get('yas',0.); f=fbm(P,30); g=fbm(P,95); q=np.zeros(n)
    if yas:
        for i,dy in enumerate((.040,.0495,.059)): q=np.maximum(q,bz(y,gy+dy+.0035*cos(x*70)+.004*(f-.5),.00115)*sm(x,.043-.005*i,.030)*(.55+.6*f)) # alın
        for i,s_ in enumerate((.35,-.05,-.45)): q=np.maximum(q,bz(y,gy+.001+s_*(x-gx-.012)+.0*i,.0009)*sm(x,gx+.017,gx+.021)*sm(x,gx+.036,gx+.028)) # göz kenarı
        q=np.maximum(q,bz(x,.0062,.0010)*sm(np.abs(y-gy-.022),.011,.006)*.9); nl=c['yz']['burun'][0]; q=np.maximum(q,bz(x,.0215+.55*np.clip(nl+.004-y,0,.05),.0019)*sm(y,nl-.040,nl-.030)*sm(y,nl+.010,nl+.0)*.8); q=np.maximum(q,bz(y,gy-.0135-.10*(x-gx)+3.*(x-gx)**2*3,.0014)*sm(np.abs(x-gx),.017,.012)*.6); q=q*on*yas; col=mix(col,base*[.52,.40,.36],np.clip(q,0,1)*.62); h=h-q*.0011
        el=np.exp(-(((x-.050)/.013)**2+((y-gy+.045)/.017)**2))*on*yas; col=mix(col,base*[.66,.55,.52],el*.30); lk=sm(gur(P,260),.86,.95)*sm(fbm(P,16),.5,.7); col=mix(col,base*[.62,.46,.38],lk*yas*.5)
    for x0,y0,l,eg in c.get('yara',()): d=np.abs(P[:,0]-x0-eg*(y-y0)); k=np.exp(-(d/.0016)**2)*sm(np.abs(y-y0),l,l*.75)*on; col=mix(col,base*[1.22,.90,.84]+.05,k*.75); h=h-k*.0007
    br=hx(c.get('boyar','#7d1518')); as_=.45+.55*sm(f*.5+g*.5,.36,.56); p=np.zeros(n)
    if 'pence' in c: x0,y0,R=c['pence']; p=np.maximum(p,_pence((P[:,0]-x0)/R*.95+.35*(y-y0)/R,(y-y0)/R,3)*on)
    if 'bantboya' in c: y0,y1=c['bantboya']; p=np.maximum(p,sm(y+.006*(g-.5),y0,y0+.002)*sm(y+.006*(g-.5),y1,y1-.002)*on)
    col=mix(col,mix(dolu(n,br*.62),br*1.1,g),p*as_*.88); return catlak(c,(col,h,np.clip(r+p*.1,.3,.9),m))
@mal
def bant(c): # yassı bant (kayış, kemer, kumaş şerit) üstünde düğüm ya da palmet; a kenara uzaklık, yari: yarı genişlik
    t=c.get('taban','kosele'); m=MAL[t](c)[:4]; a,b=c['a'],c['b']; Y=c['yari']; x=1-np.clip(a/Y,0,1); s=c.get('desen','dugum'); ic=sm(a,.0035,.0045)
    if s=='dugum': q,z=dugum(x*np.sign(np.where(np.mod(b/(Y*4.6),1)<2,1,1)),b/(Y*4.6)*TAU); q=sm(q,.25,.55); 
    elif s=='zikzak': w=np.abs(np.mod(b/(Y*2.2),1)-.5)*2; q=sm(np.abs(x-w*.8),.16,.08)
    else: w=np.abs(np.mod(b/(Y*2.),1)-.5)*2; k=x+w; q=np.maximum(sm(np.abs(k-.8),.13,.06),sm(k,.38,.28))
    m=koyult(m,ic*.45); return kakma(c,m,q*ic*(.6+.6*fbm(c['P'],60)).clip(0,1),c.get('kt','pirinc'))
@mal
def kilim(c): # dokuma üstünde koç boynuzlu işleme sırası. a: enine (m, 0 orta), b boyuna (m); yari, boy; ren: iki motif rengi; ke: kenar bandı
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; Y=c['yari']; B=c['boy']; f,g=fbm(P,7),fbm(P,60); r1,r2=hx(c['renk']),hx(c['renk2']); tw=sin(a*1900)*.5+sin(b*1900)*.5; col=mix(dolu(n,r2),r1,.22+.95*f)*(1+.06*tw)[:,None]; d=Y-np.abs(a); w=min(Y-.022,.052) if 'mw' not in c else c['mw']; y=np.mod(b/(w*2),1)*2-1; t=tamga_('koc',a/w,y)*(np.abs(a)<w)*sm(B-b,.045,.050); R1,R2=[hx(q) for q in c.get('ren',('#cfa765','#d8d2c4'))]; ic=sm(np.abs(np.mod(b/(w*2)*1.,2)-1),0,.01); s=np.mod(np.floor(b/(w*2)),2); mr=np.where(s[:,None]>.5,R1,R2)*(.75+.35*g)[:,None]
    e=np.minimum(d,B-b); k=np.exp(-((e-.0045)/.0013)**4)+np.exp(-((e-.0185)/.0011)**4); z=np.abs(np.mod(np.where(d<B-b,b,a)/.016,1)-.5)*2; k=np.maximum(k,sm(np.abs((e-.0115)/.0048-(z*2-1)),.42,.25)*(np.abs(e-.0115)<.0052)); col=mix(col,mr,t*.92); col=mix(col,R1*(.75+.35*g)[:,None],np.clip(k,0,1)*.9); al=np.clip(np.maximum(t,k),0,1); kt=c.get('ip'); M=np.zeros(n)
    if kt: C_,H_,R_,M_=MAL[kt](c)[:4]; q=np.clip(k,0,1)*.9; col=mix(col,C_,q); M=M_*q*.7
    cm=sm(b/B+.10*(fbm(P,11)-.5),c.get('cam',.80),1.06); col=mix(col,hx('#33281c'),cm*.55); col=mix(col,col*.55,np.clip(.72-c['Ao'],0,1)); return col,(g-.5)*.0008+al*.0010+tw*.00018,np.clip(.88-.3*M,.3,.95),M
@mal
def tahta(c): # dalın kendi damarı: b boy (m), a çevre
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; q=np.c_[cos(a*TAU)*1.6,sin(a*TAU)*1.6,b*5.]; g=gur(q,3.2)*.6+gur(q*[2,2,1],5.)*.4; e=gur(np.c_[a*22,b*3.,0*a],2.)
    col=mix(dolu(n,c.get('dip','#24150c')),hx(c.get('renk','#6b4a2e')),np.clip(g*1.3-.15,0,1)); col=mix(col,hx(c.get('uc','#b08a5c')),np.clip(c['db']*4+(e-.62)*1.6,0,1)*.55); ck=sm(np.abs(e-.5),.05,.0); col=mix(col,hx('#120a06'),ck*.55+np.clip(.65-c['Ao'],0,1)); return col,(g-.5)*.0016-ck*.0010,np.clip(.62+.2*(g-.5)-.15*np.clip(c['db']*4,0,1),.3,.9),np.zeros(n)
@mal
def boynuzsu(c): # boynuz, kemik, diş: kökte koyu, uçta parlak; b boy (m), boyu
    P=c['P']; n=c['n']; u=np.clip(c['b']/c.get('boyu',.4),0,1); g=gur(np.c_[c['a']*16,c['b']*6,0*u],2.); f=fbm(P,40); col=mix(dolu(n,c.get('dip','#4a3626')),hx(c.get('renk','#b9a27c')),np.clip(u*1.5+.25*(g-.5),0,1)); col=mix(col,hx(c.get('uc','#e9dcc0')),sm(u,.62,1.)*.7); ck=sm(np.abs(g-.5),.045,.0)*(1-u*.7); col=mix(col,hx('#1c120b'),ck*.55+np.clip(.70-c['Ao'],0,1)*.9); hl=sin(c['b']*c.get('halka',260.))*c.get('hal',0.); return col,(g-.5)*.0010-ck*.0008+hl*.0010*(1-u),np.clip(.50-.18*u+.15*(f-.5),.2,.9),np.zeros(n)
@mal
def kristal(c): # ışıyan taş
    n=c['n']; f=fbm(c['P'],c.get('fo',60)); d,_=hucre(c['P'],c.get('hu',42)); r1,r2=c.get('ic','#d8fbff'),c.get('dis','#1f8fc4'); col=mix(dolu(n,r2),hx(r1),np.clip(f*1.5-.35+np.clip(c['db']*3,0,1),0,1)); col=mix(col,hx(r1),sm(d,.07,.0)*.6); return col*.7,(d-.5)*.0006,np.full(n,.10),np.zeros(n),col*c.get('guc',.8)
@mal
def ayna_(c): # tunç şaman aynası (a,b -1..1): halkalar, oniki ışın, ortada tamga
    a,b=c['a'],c['b']; R=np.hypot(a,b); t=np.arctan2(b,a); m=MAL[c.get('taban','bronz')](c)[:4]; s=np.abs(np.mod(t/TAU*24,1)-.5)*2; k=sm(np.abs(R-.62),.12,.10)*sm(np.abs(R-(.52+.20*(1-s))),.045,.02); ce=np.maximum.reduce([bz(R,q,.022)**2 for q in (.45,.78,.95)]); nk=sm(np.hypot(np.mod(t/TAU*16,1)-.5,(R-.865)*3.2),.20,.12)*(np.abs(R-.865)<.07); e=tamga_(c.get('am_','geyik'),a/.40,b/.40)*(R<.44); z=np.clip(1-np.maximum.reduce([k,ce,nk,e]),0,1)*sm(R,1.,.97); m=koyult(m,z*.55,'#1c120a'); return kakma(c,m,np.maximum.reduce([k*.7,ce,nk,e]),c.get('kt','altin'),.0010)
@mal
def davul(c): # şaman davulu derisi (a,b -1..1): gerili deri üstünde aşı boyası gök, yer, ağaç, geyik
    a,b=c['a'],c['b']; n=c['n']; R=np.hypot(a,b); P=c['P']; f,g=fbm(P,16),fbm(P,120); col=mix(dolu(n,'#8d6a42'),hx('#d9bd8c'),.15+.95*f); col=mix(col,hx('#4a2f1a'),sm(R,.72,1.)*.55); o=np.maximum(bz(R,.90,.018)**2,bz(np.abs(b-.02),0,.016)**2*(R<.88)); o=np.maximum(o,sm(np.abs(a),.022,.012)*(b<.0)*(R<.86)); t=np.arctan2(b-.44,a); r=np.hypot(a,b-.44); o=np.maximum(o,sm(np.abs(r-.13),.022,.012)); o=np.maximum(o,sm(np.abs(np.mod(t/TAU*12,1)-.5)*r*.52,.012,.006)*(r>.17)*(r<.25))
    for x0,y0,s_ in ((-.44,.30,.20),(.46,.30,.20)): o=np.maximum(o,tamga_('geyik',(a-x0)/s_,(b-y0)/s_))
    o=np.maximum(o,tamga_('dal',a/.42,(b+.42)/.40)*.95*(b<-.05)*(R<.86)); o=o*(.55+.55*g).clip(0,1); col=mix(col,hx('#7a1c14'),o*.85); return col,(g-.5)*.0004+o*.0003,.62+.15*(g-.5),np.zeros(n)

@mal
def pelerin2(c): # a: enine (m, 0 orta), b: boyuna (m, 0 üst): yün pelerin, tunç iplikli örgü kenar, büyük soluk tamga (amb), yırtık ve çamurlu etek
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; f,g=fbm(P,6),fbm(P,46); r1,r2=hx(c.get('renk','#23406e')),hx(c.get('renk2','#0b1730')); boy=c['boy']; u=b/boy; w=c['gen'][0]+(c['gen'][1]-c['gen'][0])*u; ip=np.abs(np.sin((a+b)*pi/.0045))-.5
    col=mix(dolu(n,r2),r1,.24+.95*f+.22*(g-.5)); col=mix(col,r1*1.4+.02,np.clip(c['Ao']-.70,0,1)*.6); col=col*(1+.10*ip)[:,None]; h=ip*.00028+(g-.5)*.0009; pu=np.full(n,.90); me=np.zeros(n)
    if c.get('amb'): e=np.clip(tamga_(c['amb'],a/c['am'],(c['ay']-b)/c['am'])*1.,0,1)*(.60+.40*sm(fbm(P,24),.32,.52)); col=mix(col,hx(c.get('iplik','#c79a58')),e*.72); h=h+e*.0005
    d=w-np.abs(a); s=sm(d,.044,.041)*sm(d,.010,.013); k=dugum(b/.0155,(d-.0265)/.0130); k=k[0] if isinstance(k,tuple) else k; pay=np.clip(s*np.clip(k,0,1)+np.exp(-((d-.0435)/.0016)**4)+np.exp(-((d-.0105)/.0016)**4),0,1); col=mix(col,r2*.5,s*.6); col=mix(col,hx(c.get('iplik','#c79a58')),pay*.88); h=h+pay*.0009; pu=pu-.30*pay; me=me+.35*pay
    cm=sm(u+.10*(fbm(P,11)-.5),.72,1.04); col=mix(col,hx(c.get('camr','#33241a')),cm*.62); col=mix(col,col*.55,np.clip(.72-c['Ao'],0,1)); m=(col,h,pu,me*(1-cm))
    if c.get('yan'): k=fbm(P,26)*.6+fbm(P,70)*.4; q=sm(u+.42*(k-.5),.93,1.0)*c['yan']; e=sm(k,.44,.62)*q; L=mix(dolu(n,'#b8240a'),hx('#ffb347'),np.clip(e*1.6-.7,0,1)); m=(mix(mix(col,hx('#0d0908'),q*.9),L,e*.9),h,pu,m[3]*(1-q),L*e[:,None])
    return m
@mal
def kor(c): # kızgın taş/göz: ortası sarı, kenarı kızıl
    n=c['n']; P=c['P']; f=fbm(P,c.get('fo',70)); r1,r2=[hx(q) for q in c.get('renkler',('#ff5a12','#ffd98a'))]; col=mix(dolu(n,r1),r2,np.clip(f*1.8-.5,0,1)); return col*.8,(f-.5)*.0008,np.full(n,.5),np.zeros(n),col*c.get('guc',1.)
@mal
def komur(c): # kömür: camsı kırık yüzler, aralarda kor
    P=c['P']; n=c['n']; d,rn=hucre(P,c.get('ol',26.),3); f,g=fbm(P,30),fbm(P,120); col=mix(dolu(n,'#0c0b0c'),hx('#2c2a2e'),.2+.6*rn+.3*(f-.5)); col=mix(col,hx('#6d6a70'),np.clip(c['db']*5-.2,0,1)*.6); m=(col,(rn-.5)*.0030+(g-.5)*.0006-sm(d,.10,.0)*.0012,np.clip(.30+.35*rn+.2*(g-.5),.15,.9),np.full(n,.08)); return catlak(c,m)
@mal
def pullu(c): # pul zırh etek: lamel dokusu, uçta ve kenarda deri bordür. a enine (m), b boyuna (m); yari, boy; pul=(en,boy)
    pw,ph=c.get('pul',(.024,.040)); q=dict(c); q['su'],q['sv']=1/pw,1/ph; m=MAL['lamel'](q)[:4]; d=np.minimum(c['yari']-np.abs(c['a']),c['boy']-c['b']) if 'yari' in c else np.full(c['n'],9.); e=c.get('brd',.020)
    k=sm(d,e+.001,e); s=MAL['kosele']({**c,'a':d,'kenar':0,'renk':c.get('derir','#33221a'),'renk2':c.get('derir2','#110a06')})[:4]; m=tuple(mix(x,y,k) if x.ndim>1 else x*(1-k)+y*k for x,y in zip(m,s)); b=np.where(c['yari']-np.abs(c['a'])<c['boy']-c['b'],c['b'],c['a']) if 'yari' in c else c['b']
    m=kakma(c,m,np.maximum(np.exp(-((d-e)/.0013)**4),np.exp(-((d-.0018)/.0015)**4)),c.get('kt','pirinc')); w=np.abs(np.mod(b/.018,1)-.5)*2; m=kakma(c,m,sm(np.abs((d-e*.52)/(e*.30)-(w*2-1)),.40,.22)*(np.abs(d-e*.52)<e*.34),c.get('kt','pirinc')); return catlak(c,m)

@mal
def kemik(c): # yontulmuş kemik (kafatası): çukurda koyu, sırtta parlak, ince çatlak
    P=c['P']; n=c['n']; f,g=fbm(P,11),fbm(P,75); d,_=hucre(P,c.get('ko',26.),4); ck=sm(d,.040,.008)*sm(fbm(P,8),c.get('ce',.57),c.get('ce',.57)+.10); db=np.clip(c['db']*2.4,-.6,1); col=mix(dolu(n,c.get('dip','#4d3b28')),hx(c.get('renk','#b7a27c')),np.clip(.30+.70*f+.55*db,0,1)); col=mix(col,hx(c.get('uc','#e8dcc0')),np.clip(db,0,1)*.55); col=mix(col,hx('#1a110b'),np.clip(.74-c['Ao'],0,1)*1.05); col=mix(col,hx('#1c120b'),ck*.75); lk=sm(gur(P,46),.70,.90)*.25; col=mix(col,hx('#5a4228'),lk)
    return catlak(c,(col,(g-.5)*.0009-ck*.0012,np.clip(.58-.16*np.clip(db,0,1)+.15*(g-.5),.25,.9),np.zeros(n)))
@mal
def aynakirik(c): # kırık ayna: göğü yansıtan soğuk yüz, kenarı kararmış, çatlaktan ışık
    P=c['P']; n=c['n']; a=c['a']; f=fbm(P,7); y=sin(P[:,1]*19+P[:,0]*17+f*5)*.5+.5; col=mix(dolu(n,'#4f6d66'),hx('#e4f5ec'),np.clip(.20+.85*y*sm(f,.2,.8),0,1)); d,_=hucre(P,c.get('ol',26.),3); ck=sm(d,.030,.008)*sm(fbm(P,9),.45,.60); k=sm(a,.0052,.0032); col=mix(col,hx('#4a3a22'),k*.85); L=hx(c.get('isik','#5dffae')); e=np.clip(ck+k*sm(fbm(P,30),.55,.7)*.5,0,1); col=mix(col,L,ck*.8); return col,-ck*.0006+k*.0006,np.clip(.10+.45*k+.12*(fbm(P,40)-.5),.05,.9),.92-.3*k,L*(e*c.get('guc',.9))[:,None]
@mal
def tuyok(c): # ok tüyü: orta damar, eğik çizgi. a enine (m), b boyuna
    n=c['n']; z=.5+.5*sin((c['b']+c['a']*.8)*1500); k=np.mod(np.floor(c['b']/.028),2); col=mix(dolu(n,c.get('renk','#d8cdb8')),hx(c.get('renk2','#2a211b')),k*.85)*(.82+.25*z)[:,None]; return col,z*.0002,np.full(n,.8),np.zeros(n)
# ---------------------------------------------------------------- dev bosslar (../onder malzemelerinin yakından bakılır hâli)
def _ince(ad,pu=.10,kis=1.): # deri: göz göz kırışık, gözenek, mat yüz
    def f(c):
        m=MAL[ad](c); P=c['P']; ck,_=hucre(P+.012*(fbm(P,40)[:,None]-.5),62,3); ck2,_=hucre(P,150,4); g=fbm(P,320); k1=np.clip(1-ck*3.2,0,1); k2=np.clip(1-ck2*3.,0,1); a=np.clip(c['Ao'],0,1); col=m[0]*(1-.34*k1-.16*k2)[:,None]; col=mix(col,col*np.array([1.10,.92,.90]),sm(fbm(P,15),.5,.7)); col=col*(.62+.38*sm(a,.25,.85))[:,None]
        return (col,m[1]-k1*.0021*kis-k2*.0008*kis+(g-.5)*.0007,np.clip(m[2]+pu+.10*(g-.5)-.06*k1,.3,.95),m[3])+tuple(m[4:])
    return f
MAL['devderi2']=_ince('devderi'); MAL['coyunderi2']=_ince('coyunderi'); MAL['tepeince']=_ince('coyunderi',.12,.75)
@mal
def cukurgoz(c): # çukurda yanan göz: akı kararmış, ince halka kor, dik yarık bebek
    P=c['P']; n=c['n']; q=np.zeros((n,3)); en=np.full(n,9.)
    for o,R,s in c['gz']: t=(P-np.asarray(o))@np.asarray(R)/s; dd=np.linalg.norm(t,axis=1); k=dd<en; q[k]=t[k]; en[k]=dd[k]
    x,y=q[:,0]/.0130,q[:,1]/.0100; r=np.hypot(x,y); a,b=hx(c.get('ic','#ffc04a')),hx(c.get('dis','#c4480c')); ir=sm(r,.78,.60); beb=np.exp(-((x/.20)**2+(y/.62)**2)**2); col=mix(dolu(n,c.get('ak','#2c1a12')),mix(dolu(n,'#000000')+b,a,sm(r,.62,.22)),ir); col=mix(col,hx('#050302'),np.clip(beb,0,1)); g=c.get('guc',1.1)*ir*(1-np.clip(beb,0,1))*(.45+.55*sm(r,.62,.25)); return col,np.zeros(n),np.full(n,.16),np.zeros(n),mix(dolu(n,'#000000')+b,a,sm(r,.62,.22))*g[:,None]
@mal
def dovme2(c): m=MAL['dovme'](c); P=c['P']; f=fbm(P,20); col=m[0]*(.60+.30*f)[:,None]; w=asinma(c,1.3); col=mix(col,hx('#aeb3ba'),np.clip(w-.35,0,1)*.7); return (col,m[1],np.clip(m[2]+.10,.2,.95),m[3])+tuple(m[4:]) # daha isli dövme demir
@mal
def tepederi(c): m=MAL['tepeince'](c); P=c['P']; f=fbm(P,5); col=m[0]*mix(np.tile(np.array([.92,.70,.58]),(c['n'],1)),np.array([1.14,.88,.74]),f); y=np.exp(-((np.mod(fbm(P*np.array([1,.5,1]),9)*3,1)-.5)/.05)**2)*sm(fbm(P+3,6),.55,.7); col=mix(col,hx('#5a1d14'),y*.55); return (col,m[1]-y*.0016,m[2],m[3])+tuple(m[4:]) # kızıl kahve dev derisi, eski yara izleri
@mal
def tas(c): # yosunlu balbal taşı
    P=c['P']; n=c['n']; f,g,k=fbm(P,8),fbm(P,46),fbm(P,210); ck,_=hucre(P+.02*(fbm(P,20)[:,None]-.5),16,5); ca=np.clip(1-ck*7,0,1)*sm(fbm(P,7),.48,.6); w=np.clip(c['db']*4,0,1); col=mix(dolu(n,'#3d3b39'),hx('#8d8a84'),.12+.8*f+.3*(k-.5)); col=mix(col,hx('#b9b5ac'),w*.5); col=mix(col,hx('#16120f'),np.clip(ca*.8+np.clip(.62-c['Ao'],0,1)*1.3,0,1)); y=sm(fbm(P+5,12)+.25*np.clip(c['N'][:,1],0,1),.60,.74); col=mix(col,mix(dolu(n,'#3a4322'),hx('#7f8046'),k),y*.75); kan=sm(fbm(P*np.array([1,.35,1])+9,13),.60,.70)*c.get('kan',0.); col=mix(col,hx('#3b0d0a'),kan*.85); return col,(g-.5)*.0055+(k-.5)*.0018-ca*.005+y*.0014,np.clip(.84+.1*(k-.5)-.35*kan,.3,.95),np.zeros(n)
