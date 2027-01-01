"""İkinci takım malzemeler: çıplak ten, yaşlı yüz, savaş boyası, düğüm bordürü, tamgalı levha, ışıyan yazı, kilim, ahşap, kristal."""
import numpy as np, os, cv2, malzeme as Z; from malzeme import *; from malzeme import mal, MAL; from scipy.ndimage import map_coordinates as mc
TAU=2*np.pi; pi=np.pi; B_=os.path.dirname(os.path.abspath(__file__)); bz=lambda x,m,s:np.exp(-((x-m)/s)**2); _TM=cv2.imread(B_+'/maske/tamga.png',0).astype('f4')/255; _YZ=cv2.imread(B_+'/maske/yazi.png',0).astype('f4')/255; TAM=dict(ayi=0,geyik=1,teke=2,koc=3,dal=4,boga=5,alev=6,ors=7,kartal=8,yilan=9,hilal=10,pence=11,ikiz=12,tekgoz=13,tug=14,kar=15,disli=16,igne=17,kelle=18,kurt=19)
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
    if 'kul' in c: col=kulle(c,col)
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
def _boya_cizgi(c,X,f,g,k): # kollarda düzensiz kalın kuşaklar, omuzdan aşağı akan çizgiler
    a,b=c['a'],c['b']; kol=(a>-5); wv=.010*(g-.5)+.006*sin(a*3+1.); o=np.zeros(c['n'])
    for y,w in ((.075,.013),(.112,.006),(.215,.016),(.262,.006),(.330,.010)): o=np.maximum(o,sm(np.abs(b+wv-y),w,w*.7))
    q=np.mod(a/TAU*9+.12*sin(b*40),1)*2-1; return np.maximum(o,sm(np.abs(q),.30,.18)*sm(b,.215,.205)*sm(b,.105,.115)*(g>.35))*kol
BOYA=dict(barbar=_boya_barbar,yok=_boya_yok,cizgi=_boya_cizgi)
def kulle(c,col): # tene sinmiş kül ve is: kul = (kül rengi, is rengi, kül payı, is payı)
    ak,iz,ka,ki=c['kul']; P=c['P']; f=fbm(P+3,7); g=fbm(P,42); k=gur(P,300); q=sm(f*.62+g*.38+(k-.5)*.10,.40,.62); col=mix(col,hx(iz)*(.7+.6*g)[:,None],q*ki*.9); w=sm(fbm(P+11,9)*.55+g*.35+k*.10,.50,.62); col=mix(col,hx(ak)*(.8+.4*k)[:,None],w*ka); return mix(col,hx(iz)*.6,np.clip(.80-c['Ao'],0,1)*.9*ki)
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
    if 'kul' in c: col=kulle(c,col)
    br=hx(c.get('boyar','#7d1518')); as_=.45+.55*sm(f*.5+g*.5,.36,.56); p=np.zeros(n)
    if 'pence' in c: x0,y0,R=c['pence']; p=np.maximum(p,_pence((P[:,0]-x0)/R*.95+.35*(y-y0)/R,(y-y0)/R,3)*on)
    if 'surme' in c: d=np.hypot((x-gx)/.0195,(y-gy)/.0088); ku=np.hypot((x-gx-.019)/.012,(y-gy-.003-.35*(x-gx-.019))/.0032); p=np.maximum(p,c['surme']*np.maximum(sm(d,1.55,1.02),sm(ku,1.,.5))*on)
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
    if c.get('yan'): k=fbm(P,26)*.6+fbm(P,70)*.4; q=sm(u+.42*(k-.5),.93,1.0)*c['yan']; e=sm(k,.44,.62)*q; L=mix(dolu(n,c.get('yan1','#b8240a')),hx(c.get('yan2','#ffb347')),np.clip(e*1.6-.7,0,1)); m=(mix(mix(col,hx('#0d0908'),q*.9),L,e*.9),h,pu,m[3]*(1-q),L*e[:,None])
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
def balbaltas(c): # yosunlu balbal taşı
    P=c['P']; n=c['n']; f,g,k=fbm(P,8),fbm(P,46),fbm(P,210); ck,_=hucre(P+.02*(fbm(P,20)[:,None]-.5),16,5); ca=np.clip(1-ck*7,0,1)*sm(fbm(P,7),.48,.6); w=np.clip(c['db']*4,0,1); col=mix(dolu(n,'#3d3b39'),hx('#8d8a84'),.12+.8*f+.3*(k-.5)); col=mix(col,hx('#b9b5ac'),w*.5); col=mix(col,hx('#16120f'),np.clip(ca*.8+np.clip(.62-c['Ao'],0,1)*1.3,0,1)); y=sm(fbm(P+5,12)+.25*np.clip(c['N'][:,1],0,1),.60,.74); col=mix(col,mix(dolu(n,'#3a4322'),hx('#7f8046'),k),y*.75); kan=sm(fbm(P*np.array([1,.35,1])+9,13),.60,.70)*c.get('kan',0.); col=mix(col,hx('#3b0d0a'),kan*.85); oy=np.zeros(n)
    for o,R,ad_,r_,hl in c.get('oy',()): q=(P-np.asarray(o))@np.asarray(R); on=((c['N']@np.asarray(R)[:,2])>.45); x,yy=q[:,0]/r_,q[:,1]/r_; rr=np.hypot(x,yy); oy=np.maximum(oy,np.maximum(tamga_(ad_,x,yy),np.exp(-((rr-1.14)/.045)**2)*hl)*on) # oyma damga
    col=mix(col,hx('#0d0b0a'),oy*.80); return col,(g-.5)*.0055+(k-.5)*.0018-ca*.005+y*.0014-oy*.006,np.clip(.84+.1*(k-.5)-.35*kan,.3,.95),np.zeros(n)
@mal
def gulderi(c): # kurumuş ölü derisi: gergin, damarlı, yer yer kemiğe kadar açılmış. a: kıl payı, b: kefen çaputu payı
    P=c['P']; n=c['n']; a=np.clip(c['a'],0,1); b=np.clip(c['b'],0,1); f,g,k=fbm(P,7),fbm(P,44),fbm(P,190); db=np.clip(c['db'],-.2,.5); S=P*np.array([1.,.32,1.]); lif=fbm(S,60); lif2=fbm(S,150); ck,_=hucre(P+.012*(fbm(P,30)[:,None]-.5),44,3)
    col=mix(dolu(n,c.get('koyu','#2b2925')),hx(c.get('renk','#8b8270')),np.clip(.10+.75*f+.5*(lif-.5),0,1)); col=mix(col,hx('#4b5346'),sm(fbm(P+4,9),.50,.72)*.55); col=mix(col,hx('#4a231d'),sm(fbm(P+9,11),.56,.70)*.75)
    ac=sm(db+.16*(g-.5),.10,.20)*sm(fbm(P+2,8),.42,.56); col=mix(col,mix(dolu(n,'#8a7a5c'),hx('#cfc2a0'),g),ac*.85); d=np.abs(gur(np.stack([P[:,0]*16,P[:,1]*6,P[:,2]*16],1)+3.,1.)-.5)*2; dm=sm(d,.09,.0)*sm(fbm(P,6),.45,.6)*(1-ac); col=mix(col,hx('#1d2126'),dm*.55)
    col=mix(col,hx('#0b0908'),np.clip(.70-c['Ao'],0,1)*1.35); h=(lif-.5)*.0034+(lif2-.5)*.0012+dm*.0012-sm(ck,.08,.0)*.0004-ac*.0012; r=np.clip(.62+.2*(k-.5)-.10*sm(fbm(P+9,11),.56,.70),.3,.95)
    t=np.abs(np.sin((P[:,0]*1.0+P[:,2]*.8)*420+fbm(S,24)*16)); ks=mix(dolu(n,c.get('kil1','#1b1917')),hx(c.get('kil2','#8f8a80')),np.clip(.15+.7*fbm(S,30)*t+.25*f,0,1)); ks=mix(ks,hx('#0a0908'),np.clip(.62-c['Ao'],0,1)*1.3); col=mix(col,ks,a); h=h*(1-a)+a*(t-.5)*.0030; r=mix(r[:,None],np.array([.62]),a)[:,0]
    ip=np.abs(np.sin((P[:,0]+P[:,1])*pi/.0060))*np.abs(np.sin((P[:,0]-P[:,1])*pi/.0060)); bz_=mix(dolu(n,c.get('bez1','#2a2622')),hx(c.get('bez2','#8c7f68')),np.clip(.12+.9*f+.35*(ip-.5),0,1)); bz_=mix(bz_,hx('#3a1713'),sm(fbm(P+7,8),.55,.68)*.7); bz_=mix(bz_,hx('#15110e'),np.clip(.72-c['Ao'],0,1)*1.3); col=mix(col,bz_,b); h=h*(1-b)+b*((ip-.5)*.0010+(g-.5)*.002); r=mix(r[:,None],np.array([.93]),b)[:,0]
    return col,h,r,np.zeros(n)
@mal
def kefen(c): # yıllanmış kefen bezi: seyrek dokuma, toprak ve kan lekesi, kararmış etek, delik deşik liflenme. a enine, b boyuna (m)
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; f,g,k=fbm(P,5),fbm(P,34),fbm(P,120); u=b/c['boy']; r1,r2=hx(c.get('renk','#857a63')),hx(c.get('renk2','#2a251f')); ip1=np.abs(np.sin(a*pi/.0068+(k-.5)*.8))-.5; ip2=np.abs(np.sin(b*pi/.0060+(k-.5)*.8))-.5
    col=mix(dolu(n,r2),r1,np.clip(.16+.95*f+.35*(g-.5),0,1)); le=sm(fbm(P*np.array([1,.55,1])+3,8),.50,.66); col=mix(col,hx('#3b3021'),le*.70); kn=sm(fbm(P*np.array([1,.40,1])+11,9),.585,.68)*c.get('kan',.8); col=mix(col,hx('#38110d'),kn*.85); w=c['gen'][0]+(c['gen'][1]-c['gen'][0])*u; ke=np.maximum(sm(b,c['boy']-.55,c['boy']-.05),sm(w-np.abs(a),.05,.0)*.7); col=mix(col,hx('#17130f'),np.clip(ke*(.55+.7*(g-.3)),0,1)*.8)
    col=mix(col,hx('#0c0a08'),np.clip(.74-c['Ao'],0,1)*1.3)*(1+.16*(ip1+ip2))[:,None]; kir=np.abs(fbm(P*np.array([1,.30,1]),22)-.5)*2; col=mix(col,r1*1.18+.01,sm(kir,.12,.0)*.25*(1-le)); return col,(ip1+ip2)*.00042+(g-.5)*.0034-sm(kir,.14,.0)*.0014,np.clip(.93-.25*kn,.3,.95),np.zeros(n)
@mal
def soguk(c): m=MAL['dovme'](c); P=c['P']; f=fbm(P,16); g=fbm(P,70); w=asinma(c,1.2); col=mix(dolu(c['n'],'#17181b'),hx('#4d5058'),.15+.8*f); pa=sm(fbm(P*np.array([1,.4,1])+5,18)+.25*(1-c['Ao']),.58,.72); col=mix(col,mix(dolu(c['n'],'#2a1a12'),hx('#6a4a31'),g),pa*.8); col=mix(col,hx('#a9adb4'),np.clip(w-.25,0,1)*.8*(1-pa)); return col,m[1]+pa*(g-.5)*.0016,np.clip(.44+.42*pa-.08*w,.2,.95),np.clip(.90-.75*pa,.1,.95) # kor izi taşımayan, yer yer paslı kara demir
@mal
def telek(c): # kuş tüyü: a enine -1..1 (0 sap), b boyuna 0..1; renk, dip, uc, bant (koyu kuşak payı), metal=1 ise demir tüy
    P=c['P']; n=c['n']; a=np.clip(c['a'],-1.05,1.05); t=np.clip(c['b'],0,1); f,g,k=fbm(P,9),fbm(P,52),fbm(P,170); L=c.get('boy',.5); cz=t*L*1.0-np.abs(a)*L*.10; kil=np.sin(cz*TAU/.0052+g*2.5); kil2=np.sin(cz*TAU/.021+f*9.)
    d,r,u=hx(c.get('dip','#121319')),hx(c.get('renk','#2f3947')),hx(c.get('uc','#8fa6b8')); col=mix(dolu(n,d),r,np.clip(.15+t*1.1+.55*(f-.5)+.12*kil2,0,1)); ku=sm(t+.12*(g-.5)+.10*np.abs(a),c.get('uy',.72),c.get('uy',.72)+.22); col=mix(col,u,ku*c.get('uk',.8))
    if c.get('bant'): q=sm(np.abs(np.mod(t*c.get('bn',6.)+.10*np.abs(a)+.18*(f-.5),1)-.5),.17,.10); col=col*(1-q*c['bant'])[:,None]
    yr=np.clip(sm(kil2+1.6*(fbm(P*np.array([1,1,1]),30)-.5),.93,1.02),0,1)*sm(np.abs(a),.25,.6); col=mix(col,d*.5,yr*.75); ke=sm(np.abs(a),.80,1.); col=mix(col,d*.6,ke*.35); sp=np.exp(-(a/.075)**2); col=mix(col,mix(dolu(n,d*.8),u*.9,t),sp*.75); col=col*(1+.10*kil)[:,None]; col=mix(col,hx('#060608'),np.clip(.66-c['Ao'],0,1)*1.2)
    h=kil*.00050+sp*.0030-yr*.0014+(g-.5)*.0010; r_=np.clip(.52+.16*(g-.5)+.16*yr-.10*sp,.25,.95); me=np.zeros(n)
    if c.get('metal'): w=np.clip(sp*.5+sm(np.abs(a),.72,.98)*.8+asinma(c,1.)*.5+.5*(g-.5),0,1); pa=sm(f*.55+(1-c['Ao'])*.5+.25*(k-.5),.42,.62); m0=mix(dolu(n,hx(c.get('dip','#1a1b1f'))),hx(c.get('renk','#5b606a')),np.clip(.2+.7*f+.10*kil2,0,1)); m0=mix(m0,mix(dolu(n,'#33190e'),hx('#8a4a22'),k),pa*c.get('pasp',.7)); m0=mix(m0,hx('#c6cbd2'),np.clip(w-.35,0,1)*(1-.5*pa)); return m0,h*1.3+pa*(k-.5)*.002,np.clip(.36+.40*pa-.10*w,.18,.95),np.clip(.92-.65*pa,.1,.95)
    return col,h,r_,me
@mal
def pulbacak(c): # yırtıcı kuş bacağı: iri ön pullar, buruşuk eklem
    P=c['P']; n=c['n']; Q=P*np.array([1,1.35,1]); d,r=hucre(Q,58,3); d2,r2=hucre(P,120,7); f,g=fbm(P,9),fbm(P,70); b=hx(c.get('renk','#7d7a6e')); k=hx(c.get('koyu','#26241f')); col=mix(dolu(n,k),b,np.clip(.15+.8*f+.35*(r-.5),0,1)); de=sm(d,.12,.0); col=mix(col,k*.5,de*.8); col=mix(col,b*1.35+.03,np.clip(c['db']*2.5,0,1)*.6); col=mix(col,hx('#070706'),np.clip(.66-c['Ao'],0,1)*1.2)
    if c.get('metal'): m=MAL['soguk'](c); return m[0]*(.8+.4*r)[:,None],m[1]+np.clip(d,0,.35)*.006,m[2],m[3]
    return col,np.clip(d,0,.34)*.0062+np.clip(d2,0,.3)*.0009,np.clip(.60+.2*(g-.5)+.2*de,.3,.95),np.zeros(n)
@mal
def gagam(c): # yırtıcı gagası: kökte mumsu deri, uçta koyu boynuz, boyuna çizik ve kertikler
    P=c['P']; n=c['n']; f,g=fbm(P,14),fbm(P*np.array([1.,1.,.22]),120); u=sm(P[:,2]+.02*(f-.5),c.get('z0',.655),c.get('z1',.80)); k0,r1,r2=hx(c.get('mum','#8f8258')),hx(c.get('renk','#6d747b')),hx(c.get('uc','#1b1d21')); mu=sm(P[:,2]+.006*(f-.5),.672,.662); col=mix(dolu(n,r1),r2,u); col=mix(col,r1*1.5+.03,np.clip(c['db']*2.2,0,1)*.6); col=col*(.72+.56*g)[:,None]; col=mix(col,k0*(.7+.6*f)[:,None],mu); col=mix(col,hx('#070707'),np.clip(.66-c['Ao'],0,1)*1.2)
    if c.get('metal'): m=MAL['soguk'](c); return m
    return col,(g-.5)*.0016*(1-mu)+mu*(fbm(P,130)-.5)*.0012,np.clip(.36+.25*(g-.5)+.2*mu,.2,.9),np.zeros(n)
def pulla2(x,y): # kiremit gibi binen yılan pulları: x sütun, y sıra (y büyüdükçe kuyruğa). (yükseklik, kenar payı, hücre rastgelesi)
    n=len(x); H=np.zeros(n); E=np.zeros(n); R=np.zeros(n); dol=np.zeros(n,bool)
    for d in (2,1,0): # en baştaki sıra üstte
        j=np.floor(y)-d; o=np.mod(j,2)*.5; i=np.floor(x-o+.5); dx=x-o-i; dy=(y-j)/2.05; w=.56*np.sqrt(np.clip(1-np.clip((dy-.28)/.72,0,1)**2.2,0,1)); m=(np.abs(dx)<w)&(dy<1)&~dol; kn=np.minimum((w-np.abs(dx))/.16,(1-dy)/.14); h=.25+.75*dy+.22*np.exp(-(dx/.07)**2)-.35*np.exp(-kn*2.2)
        H[m]=h[m]; E[m]=np.exp(-np.clip(kn[m],0,9)*2.4); R[m]=np.mod(np.sin(i[m]*127.1+j[m]*311.7)*43758.5453,1); dol|=m
    return H,E,R
def _pulrenk(c,H,E,R,s0,yan): # pul rengi: koyu zümrüt, sırtta eski altın baklava; s0 sırta uzaklık 0..1, yan karına yakınlık
    n=c['n']; f=fbm(c['P'],5); k,o,a=hx(c.get('koyu','#04110e')),hx(c.get('renk','#1d4136')),hx(c.get('acik','#6f8f72')); col=mix(dolu(n,k),o,np.clip(.15+.75*H+.45*(R-.5)+.5*(f-.5),0,1)); col=mix(col,a,np.clip((H-.72)*1.5,0,1)*(.25+.5*f)); return mix(col,k*.35,np.clip(E*.75,0,1))
@mal
def yilanpul(c): # yılan gövdesi: a çevre (0 karın), b boy/çevre; kol sütun sayısı. karın=1: her yer karın levhası (yelpaze içi)
    a,b=np.mod(c['a'],1),c['b']; n=c['n']; P=c['P']; KO=c.get('kol',30); bd=np.minimum(a,1-a); H,E,R=pulla2(a*KO,b*KO*.92); s0=np.abs(a-.5); col=_pulrenk(c,H,E,R,s0,bd); g=fbm(P,60)
    al,alk=hx(c.get('altin','#7f6532')),hx('#3b2a10'); ya,yk=hx(c.get('yakut','#481317')),hx('#1c0407'); de=c.get('desen',1.); per=c.get('per',.62); dv=np.abs(np.mod(b/per,1)-.5)*2; d=s0/.155+dv*.95; ic=sm(d,.80,.70); ce=sm(np.abs(d-.92),.13,.08); L=np.clip(.35+.8*H,0,1.15)
    col=mix(col,ya*L[:,None]+yk*.3,ic*.85*de*(R>.12)); col=mix(col,al*L[:,None],ce*.80*de*(.55+.45*(R>.3))); dv2=np.abs(np.mod(b/per+.5,1)-.5)*2; d2=np.hypot((s0-.235)/.05,dv2/.24); col=mix(col,al*L[:,None],sm(np.abs(d2-.95),.28,.16)*.7*de); col=mix(col,hx('#0a2a2c')*1.6*L[:,None],sm(d2,.72,.6)*de)
    kb=np.ones(n) if c.get('karin') else sm(bd,c.get('kg',.150),c.get('kg',.150)-.010); PL=c.get('pl',.085); x=(np.mod(c['a']+.5,1)-.5)/.15 if not c.get('karin') else c['a']; sv=np.mod(b/PL-c.get('yay',.45)*x**2,1); kh=np.clip(sv/.82,0,1)**.7*(1-sm(sv,.88,1.)); K1,K2=hx(c.get('kar','#9c8a63')),hx(c.get('kark','#40301f')); kc=mix(dolu(n,K2),K1,np.clip(.15+.95*kh+.6*(fbm(P,8)-.5),0,1)); kc=mix(kc,hx('#3e4a30'),np.clip(np.abs(x)-.55,0,.45)*1.5); kc=mix(kc,K2*.35,np.clip(1-sv/.09,0,1)*.9)
    col=mix(col,kc,kb); h=H*.0042*(1-kb)+kh*.0050*kb; pu=mix_(np.clip(.34+.22*(1-H)+.2*(g-.5),.16,.9),np.clip(.42+.3*(g-.5),.2,.9),kb)
    yr=sm(fbm(P*np.array([1,.6,1.])+7,4.5),.70,.76)*sm(fbm(P,26),.40,.55)*c.get('yara',1.); col=mix(col,hx('#4a1b18')*(.6+.8*g)[:,None],yr*.75); h=h-yr*.0022 # eski yaralar
    zy=c.get('zemin'); cm=sm(P[:,1]+.05*(fbm(P,9)-.5),zy+.10,zy+.01)*.7 if zy is not None else 0*g; col=mix(col,hx('#2b2219')*(.6+.8*g)[:,None],cm); col=mix(col,hx('#030605'),np.clip(.60-c['Ao'],0,1)*1.1); return col,h,np.clip(pu+.3*cm+.2*yr,.1,.95),.18*ce*de*(1-kb)
mix_=lambda a,b,k:a+(b-a)*k
@mal
def yilanbas(c): # yılan başı: cz=(yer, R(3x3 sütun: x,y,z burun), ölçek); ağız içi et, dudak pulları, alında iri levhalar
    o,R,s=c['cz']; q=(c['P']-np.asarray(o))@np.asarray(R)/s; Nl=c['N']@np.asarray(R); n=c['n']; P=c['P']; x,y,z=np.abs(q[:,0]),q[:,1],q[:,2]; d,r=hucre(q*np.array([1,1.2,.8]),19,5); d2,r2=hucre(q*np.array([1,1.2,.9]),42,8); ir=sm(y,.02,.09)*sm(z,.15,.45); H=np.where(ir>.5,np.clip(d*2.2,0,1),np.clip(d2*2.4,0,1)); rr=np.where(ir>.5,r,r2); g=fbm(P,70)
    col=mix(dolu(n,c.get('koyu','#04120f')),hx(c.get('renk','#1e4539')),np.clip(.1+.75*H+.6*(rr-.5),0,1)); col=mix(col,hx('#6f9276'),np.clip(c['db']*2.4,0,1)*.6); ust=sm(y,-.02,.04); al=hx(c.get('altin','#9a7430'))
    ser=sm(np.abs(x-(.085+.10*sm(z,.75,.1))),.030,.016)*sm(y,.05,.09)*sm(z,-.05,.1); col=mix(col,al*(.5+.7*H)[:,None],ser*.8); ta=sm(x/.10+np.abs(z-.18)/.16,1.,.8)*sm(y,.05,.1); col=mix(col,hx('#5c1016')*(.6+.7*H)[:,None],ta*.8); gc=np.exp(-((y-.035)/.022)**2)*sm(z,.75,.3)*sm(x,.06,.1); col=mix(col,hx('#020404'),gc*.8)
    dk=sm(y,.012,-.02); col=mix(col,hx('#b09a66')*(.45+.7*H)[:,None],dk*.85); h=H*.030*s; pu=np.clip(.32+.25*(1-H)+.2*(g-.5),.14,.9)
    ag=c.get('agiz'); 
    if ag is not None: # ağız içi: üst damak aşağı, alt çene içi yukarı bakar
        an=np.radians(ag); yb,zb=-.02,.06; t=np.arctan2(-(y-yb),np.maximum(z-zb,1e-3)); ic=((t>-.02)&(t<an+.02)&(z>.05)).astype(float)*np.where(t<an*.5,sm(Nl[:,1],-.10,-.45),sm(Nl[:,1]*cos_(an)+Nl[:,2]*sin_(an),.10,.45)); ic=np.maximum(ic,((t>0.)&(t<an)&(z<.34)&(x<.22)).astype(float)*sm(c['Ao'],.75,.5)); et=mix(dolu(n,'#3a070b'),hx('#a34a4c'),.2+.9*g); et=mix(et,hx('#120103'),sm(z,.34,.10)); col=mix(col,et,ic); h=h*(1-ic)+ic*(gur(q*np.array([1,1,.2]),60)-.5)*.004*s; pu=mix_(pu,.22+0*pu,ic)
    col=mix(col,hx('#030605'),np.clip(.62-c['Ao'],0,1)*1.1); return col,h,pu,.15*ser
cos_,sin_=np.cos,np.sin
@mal
def yilangozu(c): # kehribar iris, dik yarık bebek. gz=[(merkez, R, yarıçap)]
    P=c['P']; n=c['n']; L=c['gz']; D=np.stack([np.linalg.norm(P-np.asarray(g[0]),axis=1) for g in L]); k=D.argmin(0); q=np.stack([(P-np.asarray(g[0]))@np.asarray(g[1])/g[2] for g in L]); q=q[k,np.arange(n)]; r=np.hypot(q[:,0],q[:,1]); t=np.arctan2(q[:,1],q[:,0]); f=gur(np.c_[t*3,r*2,0*r],6.); ic,di=hx(c.get('ic','#ffd76a')),hx(c.get('dis','#a8480c')); R0=c.get('ir',.80); col=mix(dolu(n,di),ic,np.clip(1.05-r/R0+.5*(f-.5),0,1)); col=mix(col,hx(c.get('ak','#120a06')),sm(r,R0,R0+.10)); yb=np.abs(q[:,0])/(c.get('yar',.13)*np.sqrt(np.clip(1-(q[:,1]/(R0*.92))**2,0,1))+1e-4); b=sm(yb,1.12,.88); col=mix(col,hx('#030202'),b); is_=(1-b)*sm(r,R0+.05,R0-.05); return col,np.zeros(n),np.full(n,.10),np.zeros(n),col*(is_*c.get('guc',.9))[:,None]
@mal
def yilanten(c): # şahmeran teni: soluk zeytin ten; şakak, çene altı, boyun ve elmacıkta pullar açılır; kapkara sürme, koyu dudak
    L=c['yz']; m=list(MAL['ten']({**c,'yz':{**L,'agiz':(9.,.16,.02)}})); P=c['P']; n=c['n']; x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; gx,gy,gz=L['goz']; on=sm(z,gz-.055,gz-.005); ag=L['agiz']; f=fbm(P,16)-.5; d,r=hucre(P*np.array([1,1.25,.8]),150,4); hp=np.clip(d*2.6,0,1)
    sak=sm(x+.35*np.clip(y-gy,0,1)-.45*np.clip(gy-y,0,1)*0+f*.030,.050,.066); aln=sm(y+f*.03+.25*x,gy+.052,gy+.066); boy=sm(y+f*.05,L['cene']-.004,L['cene']-.036); bur=np.exp(-((x/.0055)**2+((y-gy-.020)/.030)**2))*on*.9; p=np.clip(np.maximum.reduce([sak,aln,boy,bur]),0,1); ye=hx(c.get('pulr','#1d5a4a')); kn=hx('#05140f')
    pc=mix(dolu(n,kn),ye,np.clip(.15+.8*hp+.5*(r-.5),0,1)); pc=mix(pc,hx('#a98a46'),(r>.90)*hp*.7); pk=p*(.35+.65*sm(r+p*.9,.55,.95)); col=mix(m[0],pc,pk); col=mix(col,m[0]*np.array([.62,.80,.70]),(1-pk)*np.exp(-((p-.5)/.3)**2)*.5)
    dx,dy=(x-gx),(y-gy-.0008); el=np.hypot(dx/.0195,dy/.0088); su=sm(el,1.35,1.0)*sm(el,.55,.85)*on; ku=sm(np.abs(dy-.0010-.22*np.clip(dx-.012,0,1)),.0042,.0014)*sm(dx,.010,.015)*sm(dx,.040,.026)*on; col=mix(col,hx('#070504'),np.clip(su*.85+ku*.95,0,1)); yes=np.exp(-((el-1.5)/.38)**2)*on*sm(dy,-.002,.004); col=mix(col,hx('#123d33'),yes*.62)
    dY=y-ag[0]+.0016*(x/ag[2])**2; q=np.sqrt(np.clip(1-(x/ag[2])**2,1e-4,1)); hu=(.0112*q**1.15*(1-.16*np.exp(-(x/.0030)**2))+.0004); hl=.0124*q**.9+.0004; dk=sm(np.where(dY>0,dY/hu,-dY/hl),1.06,.84)*sm(x,ag[2],ag[2]*.94)*on; du=hx(c.get('dudak','#4a141b')); col=mix(col,du*(.75+.5*fbm(P*np.array([3.,1.,1.]),110))[:,None],dk*.86); col=mix(col,hx('#120305'),sm(x,ag[2]*1.04,ag[2]*.92)*np.exp(-(dY/.0011)**2)*on*.85); m[0]=col; m[1]=m[1]*(1-pk)+pk*np.clip(d,0,.4)*.0028; m[2]=np.clip(m[2]*(1-pk)+pk*.34-.10*dk,.14,.9); return tuple(m)
@mal
def eskialtin(c): # mezardan çıkmış altın: oyukları kararmış, yer yer yeşil kir, sırtı ovulmuş
    m=Z._metal(c,'#1d150a','#775c2f','#d3b777',.40,1.15); P=c['P']; f=fbm(P,22); k=np.clip(sm(f+.55*(1-c['Ao']),.62,.86),0,1); col=mix(m[0],hx('#26301f')*(.5+.9*fbm(P,70))[:,None],k*.62); return col,m[1]-k*.0004,np.clip(m[2]+.28*k,.1,.92),m[3]*(1-.55*k)
@mal
def altinpul(c): # döküm altın yılan: a çevre (0 sırt), b boy (m); pul sıraları kabartma
    m=list(MAL['eskialtin'](c)); H,E,R=pulla2(np.mod(c['a'],1)*c.get('kol',16),c['b']/c.get('boyp',.010)); m[0]=mix(m[0]*(.55+.7*H)[:,None],hx('#120c05'),E*.6); m[1]=m[1]+H*c.get('kab',.0012); return tuple(m)
def _yosun(P,Ny,f): return np.clip(sm(Ny+.55*(f-.5),.35,.80)*sm(fbm(P,1.7),.42,.58),0,1)
def recine(c,m,k,ol=3.2,gu=1.,al=.5): # kabuk yarıklarında kızgın kehribar reçine. k: 0..1 yer payı
    P=c['P']+(fbm(c['P'],ol*.7)[:,None]-.5)*.5/ol; d,_=hucre(P*np.array([1.5,1.5,.8]),ol,9); f=fbm(c['P'],1.1+al); w=.030+.045*np.clip(fbm(c['P'],5.)*2-.6,0,1); q=sm(d,w,w*.25)*sm(f,.52,.64)*k; ha=np.exp(-(d/.13)**2)*sm(f,.52,.64)*k*.16; L=mix(np.tile(hx('#a8330a'),(c['n'],1)),hx('#ff9a2e'),np.clip(q*1.5-.5,0,1)); col=mix(mix(m[0],hx('#120a06'),sm(d,.16,.06)*sm(f,.45,.58)*k*.8),L,q); return col,m[1]-q*.010,np.clip(m[2]-.35*q,.10,.95),m[3],L*(np.clip(q+ha,0,1)*gu)[:,None]
@mal
def agackabuk(c): # yaşlı ağaç kabuğu: boyuna yarıklar, levha levha kalkık; üstü yosun ve küf. a çevre (m), b boy (m)
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; s=c.get('ol',1.); Q=np.c_[a*13/s+.9*(fbm(P,3.1)-.5)*3,b*3.2/s,0*a]; d,r=hucre(Q,1.,4); lif=gur(np.c_[a*90/s,b*7/s,0*a],1.); f,g=fbm(P,2.4),fbm(P,26); H=np.clip(d*2.3,0,1)**.7
    col=mix(dolu(n,c.get('koyu','#140e09')),hx(c.get('renk','#4a3a28')),np.clip(.05+.85*H+.5*(r-.5)+.3*(lif-.5),0,1)); col=mix(col,hx(c.get('acik','#8d7a5a')),np.clip((H-.6)*1.6,0,1)*np.clip(.2+.9*(g-.35)+c['db']*2,0,1)*.7); y=_yosun(P,c['N'][:,1],g)*c.get('yosun',1.); col=mix(col,mix(dolu(n,'#2c3a18'),hx('#7d8a42'),g),y*.80); lk=sm(hucre(P,11.,8)[0],.32,.42)*sm(fbm(P+5,2.2),.60,.70); col=mix(col,hx('#a8ab94')*(.6+.6*g)[:,None],lk*.55); col=mix(col,hx('#070504'),np.clip(.66-c['Ao'],0,1)*1.2)
    m=(col,(H-.5)*.016*s+(lif-.5)*.003+y*(g-.5)*.012,np.clip(.80+.2*(g-.5)-.12*H,.4,.95),np.zeros(n)); return recine(c,m,c.get('rec',.0),c.get('ro',2.6)) if c.get('rec') else m
@mal
def ejderpul(c): # yaşlı ejder gövdesi: a çevre (0 karın, .5 sırt), b boy/çevre, bakır yeşili pullar; sırtı kabuk bağlamış, yarıklarında reçine
    P=c['P']; n=c['n']; KO=c.get('kol',30); a,b=np.clip(c['a'],0,.5),c['b']; H,E,R=pulla2(a*KO,b*KO*.9); f,g,u=fbm(P,1.3),fbm(P,18),fbm(P,60); s0=np.abs(a-.5)*2; k,o,ac=hx('#07110d'),hx(c.get('renk','#244a3b')),hx(c.get('acik','#93a070')); L=np.clip(.30+.85*H,0,1.2)
    col=mix(dolu(n,k),o,np.clip(.10+.80*H+.5*(R-.5)+.6*(f-.5),0,1)); col=mix(col,ac,np.clip((H-.66)*1.6,0,1)*(.20+.7*f)); per=c.get('per',1.5); dv=np.abs(np.mod(b/per+.25*(f-.5),1)-.5)*2; ba=sm(dv+.35*s0,.42,.26); col=mix(col,hx('#6e3a22')*(L*(.7+.6*R))[:,None],ba*.75); ke=sm(np.abs(dv+.35*s0-.50),.10,.04); col=mix(col,hx('#a98d4c')*L[:,None],ke*.55); vd=sm(R+.5*(f-.5),.84,.92)*(1-ba); col=mix(col,hx('#4f8f7c')*L[:,None],vd*.6); col=mix(col,k*.4,np.clip(E*.75,0,1))
    kg=.150; kb=sm(a,kg,kg-.008); PL=c.get('pl',.10); x=a/.15; sv=np.mod(b/PL-.42*x**2,1); kh=np.clip(sv/.82,0,1)**.7*(1-sm(sv,.88,1.)); kc=mix(dolu(n,'#33251a'),hx('#978257'),np.clip(.05+.90*kh+1.1*(fbm(P,3.)-.5),0,1)); kc=mix(kc,hx('#3a2f20'),sm(fbm(P*np.array([1,1,.5])+3,2.2),.50,.68)*.6); kc=mix(kc,hx('#5b4a2c'),sm(np.abs(gur(np.c_[a*160,b*6,0*a],1.)-.5),.10,.0)*.35); kc=mix(kc,hx('#1a120a'),np.clip(1-sv/.09,0,1)*.9); kc=mix(kc,hx('#46512f'),np.clip(x-.6,0,.4)*1.6); col=mix(col,kc,kb)
    yr=sm(fbm(P*np.array([1,.6,.6])+7,1.6),.66,.71)*sm(fbm(P,9),.40,.52)*(1-kb); kc_=sm(np.abs(gur(np.c_[a*30,b*5.,0*a]+3,1.)-.5),.020,.004)*sm(f,.52,.6)*kb; col=mix(col,hx('#2a1510'),kc_*.85); col=mix(col,hx('#3a1712')*(.6+.9*g)[:,None],yr*.8); h=H*.017*(1-kb)*(1-.8*yr)+kh*.020*kb-yr*.010; pu=mix_(np.clip(.40+.22*(1-H)+.22*(g-.5),.2,.9),np.clip(.48+.3*(u-.5),.25,.9),kb); col=mix(col,hx('#040604'),np.clip(.62-c['Ao'],0,1)*1.1)
    kp=np.clip(sm(s0+.55*(fbm(P,2.1)-.5),.30,.16),0,1)*(1-kb); K=MAL['agackabuk']({**c,'a':(a-.5)*2.6,'b':b*2.6,'db':c['db']}); m=(mix(col,K[0],kp),mix_(h,K[1]+.012,kp),mix_(pu,K[2],kp),.16*ke*(1-kp)); y=_yosun(P,c['N'][:,1],g)*(1-kb)*.75; m=(mix(m[0],mix(dolu(n,'#26341a'),hx('#6f7c3c'),g),y*(1-H*.45)),m[1]+y*(g-.5)*.010,mix_(m[2],.88,y),m[3]*(1-y)); return recine(c,m,np.clip(kp+.45*yr,0,1),2.4,c.get('guc',1.))
@mal
def ejderbas(c): # ejder başı. cz=(yer,R,ölçek), cene=1 alt çene (yerel eksende); agz: (damak y, z0, z1) ağız içi
    o,R,s=c['cz']; q=(c['P']-np.asarray(o))@np.asarray(R)/s; Nl=c['N']@np.asarray(R); n=c['n']; P=c['P']; x,y,z=np.abs(q[:,0]),q[:,1],q[:,2]; w_=(fbm(q,3.)[:,None]-.5)*.10; d,r=hucre((q+w_)*np.array([1,1.1,.70]),15.,5); d2,r2=hucre((q+w_)*np.array([1,1.15,.80]),30.,8); ir=np.clip(sm(Nl[:,1],.2,.6),0,1) if not c.get('cene') else np.zeros(n); H=mix_(np.clip(d2*2.3,0,1),np.clip(d*2.2,0,1),ir); rr=mix_(r2,r,ir); f,g=fbm(P,2.2),fbm(P,34); db=np.clip(c['db'],-.2,.5)
    col=mix(dolu(n,'#07100c'),hx(c.get('renk','#234838')),np.clip(.10+.75*H+.6*(rr-.5)+.5*(f-.5),0,1)); col=mix(col,hx('#94a172'),np.clip(db*2.6+(H-.7)*.8,0,1)*.6); ku=np.exp(-((y-.10)/.10)**2)*sm(z,1.35,.6)*sm(x,.12,.2)*(0 if c.get('cene') else 1); col=mix(col,hx('#6e3a22')*(.45+.7*H)[:,None],ku*.65); du=sm(y,.02,-.09) if not c.get('cene') else sm(y,-.30,-.14); ok_=mix(dolu(n,'#5f5a38'),hx('#9a8552'),np.clip(.2+1.3*(f-.3)+.4*(rr-.5),0,1)); col=mix(col,ok_*(.62+.45*H)[:,None],du*(.55+.35*sm(f,.4,.6))); yr=sm(np.abs(gur(q*np.array([3.,9.,3.])+4,1.)-.5),.045,.012)*sm(fbm(P,2.9),.50,.60); col=mix(col,hx('#3c1a14'),yr*.8); kr=sm(fbm(P+9,6.),.56,.70); col=mix(col,hx('#15130e'),kr*.45)
    h=(H*.0085-yr*.008)*s; pu=np.clip(.52+.20*(1-H)+.30*(g-.5)+.15*kr,.28,.95); kp=np.clip(sm(y+.35*(fbm(P,3.)-.5)+.12*sm(z,.7,0.),.24,.35),0,1)*(0 if c.get('cene') else 1); K=MAL['agackabuk']({**c,'a':q[:,0]*1.,'b':z,'ol':.6}); col=mix(col,K[0],kp); h=mix_(h,K[1]+.006,kp); pu=mix_(pu,K[2],kp); y_=_yosun(P,c['N'][:,1],g)*.5; col=mix(col,mix(dolu(n,'#26341a'),hx('#6f7c3c'),g),y_*(1-.5*H)); col=mix(col,hx('#030504'),np.clip(.64-c['Ao'],0,1)*1.15); L=np.zeros((n,3))
    m=recine(c,(col,h,pu,np.zeros(n)),np.clip(kp,0,1)*.9,4.2,c.get('guc',1.),.9); 
    ay,z0,z1,xw=c['agz']; w=xw*np.interp(z,[z0,z0+.2,z1-.25,z1],[1.,1.,.72,.30]); ic=(sm(Nl[:,1],-.05,-.35) if not c.get('cene') else sm(Nl[:,1],.05,.35))*sm(x,w,w*.86)*sm(z,z0-.02,z0+.02)*sm(z,z1,z1-.05)*(np.abs(y-ay)<.16); et=mix(dolu(n,'#2c0608'),hx('#8f3a3a'),.1+.9*g); kv=np.abs(np.mod(z/.085+x*1.2,1)-.5)*2; et=mix(et,hx('#b8686a'),sm(kv,.6,1.)*.35); et=mix(et,hx('#0c0203'),sm(z,.62,.25)); et=mix(et,hx('#7a4a2e'),sm(x,w*.80,w*.95)*.5); return mix(m[0],et,ic),mix_(m[1],(kv-.5)*.008,ic),mix_(m[2],.24,ic),m[3],m[4]*(1-ic)[:,None]
@mal
def yaprakaltin(c): # sonbahar yaprağı: orta damar, yan damarlar. a enine 0..1, b boy
    n=c['n']; a,b=c['a'],c['b']; f=fbm(c['P'],6); v=np.abs(np.mod(b*38+np.abs(a-.5)*3,1)-.5)*2; col=mix(dolu(n,c.get('dip','#5a2f0e')),hx(c.get('renk','#b9832a')),np.clip(.2+1.1*f,0,1)); col=mix(col,hx('#e9c566'),(sm(np.abs(a-.5),.05,.02)+.4*sm(v,.8,1.))*.6); return col,-sm(np.abs(a-.5),.06,.02)*.002,np.full(n,.62),np.zeros(n),col*.10
# ---------------------------------------------------------------- bölge önderleri
def _isli(ad,ko=.88): # yanık, isli, kan pası demir: kenarı sıyrık çelik
    def f(c):
        m=MAL[ad]({**c,'asin':c.get('asin',1.)*.6}); P=c['P']; n=c['n']; f1,g=fbm(P,3.4),fbm(P,40); w=asinma(c,1.5); col=m[0]*np.array([ko*1.04,ko*.80,ko*.70]); col=mix(col,mix(dolu(n,'#0c0a0a'),hx('#1f1a19'),g),sm(f1+.25*(g-.5),.46,.68)*.78); ak=sm(fbm(P*np.array([1,.14,1])+7,26),.57,.68)*sm(f1,.62,.45); col=mix(col,hx('#3c0f08'),ak*.55); col=mix(col,hx('#8d8782'),np.clip(w-.30,0,1)*.80); col=mix(col,hx('#060505'),np.clip(.72-c['Ao'],0,1)*1.2)
        return (col,m[1],np.clip(m[2]*.92,.2,.95),np.clip(m[3]+.25*np.clip(w-.3,0,1)*2,.05,.95))+tuple(m[4:])
    return f
MAL['kpas']=_isli('pas'); MAL['kkazan']=_isli('kazan'); MAL['kbaca']=_isli('baca'); MAL['kcekic']=_isli('cekic',.75)
@mal
def mum(c): # akmış bal mumu: üstü alevden ışır; b boy payı 0..1
    P=c['P']; n=c['n']; b=np.clip(c['b'],0,1); f=fbm(P*np.array([1,.3,1]),60); col=mix(dolu(n,'#6d5a3c'),hx('#cdb68a'),np.clip(.25+.6*b+.4*(f-.5),0,1)); u=sm(b,.62,1.); return col,(f-.5)*.0016,np.full(n,.42),np.zeros(n),hx('#d8782a')[None]*(u*.40)[:,None]
@mal
def buzkara2(c): # donmuş kara kaya: iri yüzler, derin yarıklar, yukarı bakan yerde kırağı, yarık dibinde soğuk ışık
    P=c['P']; n=c['n']; N=c['N']; W=P+.030*(fbm(P,9)[:,None]-.5); ck,hr=hucre(W,8.5,3); c2,h2=hucre(W,27,5); f,g,k=fbm(P,12),fbm(P,60),fbm(P,240); d=c.get('dil'); agiz=d[:,2] if np.ndim(d)>1 and d.shape[1]>2 else 0*f; db=np.clip(c['db']*4,-.5,1)
    col=mix(dolu(n,'#080b10'),hx('#27313d'),np.clip(.05+.75*f+.35*(h2-.5)+.2*(k-.5),0,1)); col=mix(col,hx('#6d8798'),np.clip(db,0,1)*.45); y2=sm(c2,.10,.0); col=mix(col,hx('#04060a'),y2*.7)
    kir=sm(N[:,1]*.9+.70*(g-.5)+.55*(f-.5),.42,.78); ci=sm(g*.5+k*.5+np.clip(db,0,1)*.2,.60,.72)*.5; kr=np.clip(kir+ci*sm(f,.4,.6),0,1); col=mix(col,mix(dolu(n,'#9dbccd'),hx('#eef8fd'),k),kr*.82)
    s=np.exp(-(ck/(.010+.035*sm(fbm(P,3.),.42,.62)))**2)*sm(f+fbm(P,2.6)*.8,.80,1.06); col=mix(col,hx('#03050a'),np.clip(agiz+np.clip(.66-c['Ao'],0,1)*1.1,0,1)); e=dolu(n,'#0f5fc0')*(s*.70)[:,None]+hx('#a8e6ff')*(s**4*.50)[:,None]; e=e*((1-agiz)*(1-.7*kr))[:,None]
    return col,(g-.5)*.0034+(k-.5)*.0011-s*.0045-y2*.0022+kr*.0014,np.clip(.50-.20*(1-kr)*(g>.5)+.30*kr,.2,.92),np.full(n,.04),np.clip(e,0,1)
@mal
def buz2(c): # berrak eski buz: içi lacivert, kenarı ak, içinde kırık yüzler ve hava kabarcığı. b: 0 kök, 1 uç
    P=c['P']; n=c['n']; b=np.clip(c['b'] if not c.get('acik') else .55+0*c['b'],0,1); f,g=fbm(P,15),fbm(P*np.array([1,.25,1]),110); ck,h=hucre(P+.02*(fbm(P,14)[:,None]-.5),17,9); i=np.exp(-(ck/.030)**2)*sm(f,.42,.58); w=np.clip(c['db']*2.4,0,1)
    col=mix(dolu(n,'#0c2740'),hx('#5f9fc2'),np.clip(.02+.70*b+.60*(f-.5)+.35*(h-.5),0,1)); col=mix(col,hx('#cfe9f5'),np.clip(sm(b,.72,1.02)*.55+w*.40+sm(g,.62,.78)*.35,0,1)); col=mix(col,hx('#ffffff'),i*.45); kb=sm(hucre(P,75,2)[0],.10,.05)*sm(fbm(P,9),.5,.62); col=mix(col,hx('#e8f6fd'),kb*.4)
    e=hx('#1d74c4')[None]*(.05+.20*(1-b)**2*sm(f,.35,.6))[:,None]; return col,(g-.5)*.0014-i*.0012,np.clip(.10+.40*sm(g,.55,.75)+.15*i,.07,.65),np.full(n,.02),e
@mal
def golge2(c): # katılaşmış karanlık: ince pullu kara deri, kabaran damar; duman ışığı yalnız yarık diplerinde
    P=c['P']; n=c['n']; Q=P+.010*(fbm(P,24)[:,None]-.5); d,r=hucre(Q*np.array([1,1.25,1]),58,3); d2,_=hucre(Q,21,7); f,g=fbm(P,7),fbm(P,75); dl=c.get('dil'); ic=dl[:,1] if np.ndim(dl)>1 and dl.shape[1]>1 else 0*f; db=np.clip(c['db']*3.5,-.4,1); de=sm(d,.11,.0); d3=sm(d2,.055,.0)
    col=mix(dolu(n,'#08070d'),hx('#2a2440'),np.clip(.02+.70*f+.35*(r-.5)+.25*np.clip(d,0,.35),0,1)); col=mix(col,hx('#7a6fa0'),np.clip(db,0,1)*.42); col=mix(col,hx('#030206'),np.clip(de*.6+np.clip(.66-c['Ao'],0,1)*1.1+ic,0,1)); w=np.clip(1-np.abs(fbm(P*np.array([1,.55,1])+fbm(P,3.)[:,None]*.35,7.5,4)-.5)*15,0,1)**2*sm(f,.50,.70); e=(dolu(n,'#3a1f9c')*(w*.55)[:,None]+hx('#b49aff')*(w**3*.40)[:,None])*(1-ic)[:,None]
    return col,np.clip(d,0,.34)*.0040+(g-.5)*.0014-d3*.0016-w*.0014,np.clip(.42+.25*(g-.5)+.25*de,.22,.92),np.full(n,.05),e
@mal
def golgedil(c): P=c['P']; n=c['n']; f=fbm(P,30); col=mix(dolu(n,'#2b1450'),hx('#7a4fd0'),f); return col,(fbm(P,90)-.5)*.001,np.full(n,.30),np.zeros(n),mix(dolu(n,'#4a1f9a'),hx('#b48cff'),f)*.45 # mor ışıyan ejder dili
@mal
def yutpaderi2(c): # derin su yılanı gövdesi: koyu, ıslak, üst üste binen pullar; karnı sararmış levha, arası yosun ve çamur
    m=list(MAL['yutpaderi'](c)); P=c['P']; n=c['n']; f,g,k=fbm(P,6),fbm(P,60),fbm(P,190); lum=m[0].mean(1,keepdims=True); col=(m[0]*.72+lum*.28)*(.50+.55*f)[:,None]; ys=sm(fbm(P+4,8)+.25*(g-.5),.54,.68); col=mix(col,mix(dolu(n,'#1b2413'),hx('#4d5a2c'),k),ys*.62); col=mix(col,hx('#050807'),np.clip(.68-c['Ao'],0,1)*1.2); col=mix(col,hx('#7fa79c'),np.clip(c['db']*3,0,1)*.30)
    return col,m[1]*1.05+(k-.5)*.0007*ys,np.clip(m[2]*.85+.35*ys+.10*(g-.5),.12,.95),m[3],m[4]*.28
@mal
def yutpabas2(c): # baş ve kol derisi: buruşuk, damarlı, siğilli; dişeti ve ağız içi çürük et
    P=c['P']; n=c['n']; N=c['N']; f,g,k=fbm(P,8),fbm(P,60),fbm(P,240); d=c.get('dil'); ag=np.clip(d[:,1],0,1) if np.ndim(d)>1 and d.shape[1]>1 else 0*f; ag=np.maximum(ag,np.max([sm(np.linalg.norm(((P-np.asarray(o))@np.asarray(R))/np.asarray(r),axis=1),1.14,1.05) for o,R,r in c['agz']],0)) if c.get('agz') else ag; Q=P+.012*(fbm(P,30)[:,None]-.5); ck,hr=hucre(Q*np.array([1,1,.8]),44,6); c2,_=hucre(Q,15,3); c3,h3=hucre(P,24,11); pl=sm(ck,.02,.18); kr=sm(c2,.06,.0); si=sm(c3,.0,1.)*0+np.clip(.30-c3,0,1)*2.2*(h3>.72); db=np.clip(c['db']*3,-.4,1)
    sirt=sm(N[:,1]+.5*(f-.5),-.05,.50); alt=sm(-N[:,1]+.4*(f-.5),.30,.75); col=mix(dolu(n,'#17494a'),hx('#0a1f26'),sirt); col=mix(col,hx('#9a8c66'),alt*.80); col=col*(.55+.42*pl+.40*(f-.5)+.2*(hr-.5))[:,None]; col=mix(col,hx('#6fa596'),np.clip(db,0,1)*.38); col=mix(col,hx('#33402a'),sm(fbm(P+6,7),.55,.68)*.50); dm=np.clip(1-np.abs(fbm(P*np.array([1,.7,1]),13)-.5)*16,0,1)**2; col=mix(col,hx('#5a2430'),dm*.35*(1-ag)); col=mix(col,hx('#03070a'),np.clip(kr*.6+np.clip(.68-c['Ao'],0,1)*1.2,0,1)*(1-ag)); col=mix(col,hx('#a59a72'),np.clip(si,0,1)*.45*(1-ag))
    ic=mix(dolu(n,'#2a0808'),hx('#8a2f2a'),np.clip(f*1.1+.3*(g-.5)-np.clip(.7-c['Ao'],0,1)*1.3,0,1)); col=mix(col,ic,ag); return col,pl*.0024*(1-ag)-kr*.0030+(g-.5)*.0022+(k-.5)*.0007+np.clip(si,0,1)*.0030,np.clip(.42-.14*pl+.20*(g-.5)-.20*ag+.2*kr,.10,.9),np.full(n,.04)
@mal
def zar2(c): # yırtık yüzgeç zarı: dipte lacivert, uçta çürük turuncu, kan damarları
    m=list(MAL['zar'](c)); P=c['P']; b=np.clip(c['b'],0,1); f,g=fbm(P,14),fbm(P,60); col=m[0]*np.array([.62,.50,.46]); col=mix(col,hx('#120d0c'),sm(f+.3*(g-.5),.50,.68)*.65); lk=sm(hucre(P,26,5)[0],.16,.05)*sm(b,.35,.8); col=mix(col,hx('#07090a'),lk*.8); m[0]=col; m[1]=m[1]*1.6; m[4]=m[4]*.40; return tuple(m)
MAL['yutpadiken2']=lambda c:(lambda m:(m[0]*np.array([.70,.62,.55]),*m[1:]))(MAL['yutpadiken'](c))
@mal
def fener(c): P=c['P']; n=c['n']; f=fbm(P,34); col=mix(dolu(n,c.get('dis','#0fae98')),hx(c.get('ic','#dffff2')),np.clip(f*1.5-.2,0,1)); return col*.7,0*f,np.full(n,.25),np.zeros(n),col*c.get('guc',1.2)
@mal
def mercan(c): P=c['P']; n=c['n']; f,g=fbm(P,20),fbm(P,130); d,_=hucre(P,110,3); col=mix(dolu(n,c.get('dip','#2c0f0c')),hx(c.get('renk','#743024')),np.clip(.1+.9*f+.4*np.clip(c['db']*4,0,1),0,1)); col=mix(col,hx('#0a0606'),np.clip(.66-c['Ao'],0,1)); return col,-sm(d,.20,.05)*.0012+(g-.5)*.001,np.full(n,.82),np.zeros(n)
@mal
def yosun_(c): P=c['P']; n=c['n']; f,g=fbm(P,16),fbm(P,120); col=mix(dolu(n,'#10180c'),hx('#46542a'),np.clip(.1+.9*f+.3*(g-.5),0,1)); return col,(g-.5)*.001,np.full(n,.38),np.zeros(n) # ıslak deniz yosunu
@mal
def alyuz(c): # Al Karısı'nın yüzü: ölü beyazı ten, göz çevresinde sürme ve aşağı akmış kara yaş, dudaktan çeneye inen kızıl çizgi, morarmış damarlar
    m=list(MAL['yuz'](c)); P=c['P']; n=c['n']; gx,gy,gz=c['yz']['goz']; x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; f,g=fbm(P,26),fbm(P,110); on=sm(z,gz-.050,gz-.012); d=np.hypot((x-gx)/.0235,(y-gy+.001)/.0165); s=sm(d+.35*(f-.5),1.35,.70); 
    for x0,l,w in ((-.006,.070,.0030),(.003,.098,.0036),(.011,.052,.0026)): u=np.clip((gy-.008-y)/l,0,1); s=np.maximum(s,sm(np.abs(x-gx-x0-.0030*sin(y*170+x0*900)),w*(1-.55*u),w*.35)*(y<gy-.004)*sm(u+.12*(g-.5),1.,.80)*.92)
    col=m[0]; dm=np.clip(1-np.abs(fbm(P*np.array([1.,.7,1.]),34)-.5)*20,0,1)**2; col=mix(col,hx('#4a3550'),dm*.34); col=mix(col,mix(dolu(n,'#0b0304'),hx('#2c070a'),g),s*on*.94); ay=c['yz']['agiz'][0]; q=sm(np.abs(P[:,0]),.0062,.0040)*sm(y,ay+.004,ay-.004)*sm(y,ay-.048,ay-.040)*on; q=np.maximum(q,sm(np.abs(y-gy-.043),.0042,.0026)*sm(x,.0062,.0040)*on); q=np.maximum(q,sm(np.hypot(x,y-gy-.055),.0052,.0034)*on); col=mix(col,hx('#5c0a10')*(.7+.5*g)[:,None],q*.92); dd=sm(np.hypot(x/.027,(y-ay)/.0085),1.05,.75)*on; col=mix(col,hx('#26070b'),dd*.80); m[0]=col; m[2]=np.clip(m[2]-.18*s*on-.10*dd,.18,.95); return tuple(m)
@mal
def olu_el(c): # solgun el: parmaklara doğru kararan deri, kabarık damar
    m=list(MAL['cilt'](c)); P=c['P']; X=np.stack([np.abs(P[:,0]),P[:,1],P[:,2]],1); t=(X-np.asarray(c['bil']))@np.asarray(c['yon']); f=fbm(P,40); k=sm(t+.035*(f-.5),.030,.125); m[0]=mix(m[0],mix(dolu(c['n'],'#120608'),hx('#3a1318'),f),k*.93); m[2]=m[2]-.12*k; return tuple(m)
@mal
def kiziliplik(c): P=c['P']; n=c['n']; f,g=fbm(P,20),np.abs(sin(P[:,1]*2600+P[:,0]*2600)); col=mix(dolu(n,'#3a0608'),hx('#a5181c'),np.clip(.15+.8*f+.25*(g-.5),0,1)); return col,(g-.5)*.0004,np.full(n,.82),np.zeros(n)
@mal
def postu(c): # kürkün altındaki deri ve kısa tüy: tel tel çizik, yer yer dökülmüş, yaralar [(yer,yarıçap)]
    P=c['P']; n=c['n']; y_=np.asarray(c.get('yon',(0,-.5,-1.)),float); y_/=np.linalg.norm(y_); Q=P-(P@y_)[:,None]*y_*.90; t=gur(Q*230,1.)*.55+gur(Q*90+3,1.)*.45; f,g=fbm(P,7),fbm(P,40); k,r,u=hx(c.get('dip','#0a090b')),hx(c.get('renk','#221f24')),hx(c.get('uc','#4a4348')); col=mix(dolu(n,k),r,np.clip(.1+1.1*t+.5*(f-.5),0,1)); col=mix(col,u,np.clip((t-.62)*2.2,0,1)*(.3+.6*f)); h=t*.0022; pu=np.full(n,.82)
    ds=sm(fbm(P+5,5.5)+.25*(g-.5),.60,.70)*c.get('uyuz',0.); de=mix(dolu(n,'#2a1c1c'),hx('#5b4240'),g); col=mix(col,de,ds*.8); h=h*(1-.7*ds); pu=mix_(pu,.55,ds)
    for o,s in c.get('yara',()): d=np.linalg.norm((P-np.asarray(o))*np.array([1,1.,1.]),axis=1)/s+.7*(fbm(P,22)-.5); w=sm(d,1.,.72); e=np.exp(-((d-1.)/.16)**2); lif=gur(np.c_[P[:,1]*120,P[:,2]*30,P[:,0]*40],1.); col=mix(col,mix(dolu(n,'#2c0506'),hx('#8f2a22'),lif),w*.95); col=mix(col,hx('#160405'),e*.7); h=h-w*.0035+w*lif*.0016; pu=mix_(pu,.26,w)
    col=mix(col,hx('#050405'),np.clip(.70-c['Ao'],0,1)*1.2); return col,h,pu,np.zeros(n)
@mal
def kurtbas(c): # kurt başı: cz=(yer,R,ölçek) yerel; agz ağız boşluğu (yer,R,yarıçaplar); kemik=1 ise sol yanakta et ve kemik açılır; cene=1 alt çene
    o,R,s=c['cz']; q=(c['P']-np.asarray(o))@np.asarray(R)/s; P=c['P']; n=c['n']; x,y,z=q[:,0],q[:,1],q[:,2]; ax=np.abs(x); d_=np.stack([x,y-.01,z-.34],1); d_/=np.linalg.norm(d_,axis=1,keepdims=True)+1e-9; an=np.arctan2(y+.01,ax+1e-6); t=gur(np.c_[an*16,ax*60,z*14],1.)*.5+gur(np.c_[an*42,ax*140,z*30],1.)*.5; f,g=fbm(P,16),fbm(P,90); k,r,u=hx(c.get('dip','#0a090b')),hx(c.get('renk','#262228')),hx(c.get('uc','#5a5256')); col=mix(dolu(n,k),r,np.clip(.1+1.05*t+.6*(f-.5),0,1)); col=mix(col,u,np.clip((t-.55)*2.,0,1)*(.25+.55*f)); boz=sm(z,.10,.24)*sm(y,-.045,.0)*(1-sm(y,.035,.06)); col=mix(col,hx(c.get('boz','#77706e'))*(.5+.7*t)[:,None],boz*.60); h=t*.0022; pu=np.full(n,.78)
    gc=np.exp(-(((ax-.050)/.026)**2+((y-.046)/.018)**2))*sm(z,.05,.08)*(0 if c.get('cene') else 1); col=mix(col,hx('#060405'),np.clip(gc*1.3,0,1)*.9)
    bu=sm(z,.300,.312)*sm(y,-.022,-.012)*(0 if c.get('cene') else 1); bp,_=hucre(q,150,3); col=mix(col,mix(dolu(n,'#0b090a'),hx('#2c2527'),np.clip(bp*2,0,1)),bu); h=mix_(h,np.clip(bp,0,.3)*.003,bu); pu=mix_(pu,.24,bu)
    ds=np.zeros(n)
    if c.get('dudak') is not None: L=c['dudak']; ds=sm(np.abs(y-np.interp(z,L[0],L[1])),.0125,.006)*sm(z,.03,.07); col=mix(col,hx('#0d0708'),ds*.95); pu=mix_(pu,.30,ds)
    for (p0,p1,w0) in c.get('pence',()): # pençe izi: iki ucu sivri yarık, içi et, kenarı kabuk
        p0,p1=np.asarray(p0),np.asarray(p1); d=p1-p0; u=np.clip(((q-p0)@d)/(d@d),0,1); dd=np.linalg.norm(q-p0-u[:,None]*d,axis=1)/(w0*np.sqrt(np.clip(1.02-(2*u-1)**2,0,1)))+.45*(f-.5); w=sm(dd,1.,.75); e=np.exp(-((dd-1.15)/.30)**2); col=mix(col,hx('#1a0605'),e*.8); col=mix(col,mix(dolu(n,'#1c0404'),hx('#64201a'),g),w); h=mix_(h,-.0016,w); pu=mix_(pu,.30,w)
    if c.get('agz') is not None:
        a0,aR,ar=c['agz']; e=np.linalg.norm(((q-np.asarray(a0))@np.asarray(aR))/np.asarray(ar),axis=1); w=sm(e,1.12,1.03); kv=np.abs(np.mod(z/.016,1)-.5)*2; et=mix(dolu(n,'#2c070a'),hx('#8d4146'),.15+.9*g); et=mix(et,hx('#b56e6c'),sm(kv,.55,1.)*.4); et=mix(et,hx('#0c0203'),sm(z,.13,.06)); col=mix(col,et,w); h=mix_(h,(kv-.5)*.0012,w); pu=mix_(pu,.20,w)
    col=mix(col,hx('#050304'),np.clip(.66-c['Ao'],0,1)*1.1); return col,h,pu,np.zeros(n)
@mal
def kurtgoz(c): # yuvarlak bebekli hayvan gözü. gz=[(yer,R,yarıçap)]; kor=1 olan sıradaki göz perdelidir
    P=c['P']; n=c['n']; L=c['gz']; D=np.stack([np.linalg.norm(P-np.asarray(g[0]),axis=1) for g in L]); k=D.argmin(0); q=np.stack([(P-np.asarray(g[0]))@np.asarray(g[1])/g[2] for g in L])[k,np.arange(n)]; r=np.hypot(q[:,0],q[:,1]); t=np.arctan2(q[:,1],q[:,0]); f=gur(np.c_[t*4,r*2,0*r],6.); ir=c.get("ir",.70); col=mix(dolu(n,c.get("dis","#a02008")),hx(c.get("ic","#ffc060")),np.clip(1.10-r/ir*.95+.35*(f-.5),0,1)); col=mix(col,hx('#120605'),sm(r,ir-.06,ir+.04)); b=sm(r,.27,.21); col=mix(col,hx('#020101'),b); e=(1-b)*sm(r,ir,ir-.12)*(q[:,2]>0); em=col*(e*c.get('guc',1.5))[:,None]
    if c.get('perde') is not None: w=(k==c['perde']); p=mix(dolu(n,'#8f8a82'),hx('#c9c6bd'),f); p=mix(p,hx('#5a2a26'),sm(np.abs(gur(np.c_[q[:,0]*3,q[:,1]*3,0*r],2.)-.5),.05,.0)*.5); p=mix(p,hx('#1a1210'),sm(r,.80,.95)); col=np.where(w[:,None],p,col); em=np.where(w[:,None],0,em)
    return col,np.zeros(n),np.full(n,.09),np.zeros(n),em
