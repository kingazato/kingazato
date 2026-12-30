"""Kahraman malzemeleri. a = kenara uzaklık (m), b = kenar boyunca (m): dikiş, şerit ve biye gerçek ölçüde."""
import numpy as np, malzeme as Z; from malzeme import *; from malzeme import mal, MAL
TAU=2*np.pi; pi=np.pi
bz=lambda x,m,s:np.exp(-((x-m)/s)**2)
def govde(c,col): # yerden yukarı toz, eteğe doğru kir
    P=c['P']; y0,y1=c.get('toz',(.0,.55)); t=np.clip(sm(P[:,1],y1,y0)*(.35+.9*fbm(P,14)),0,1)*c.get('tozg',.5); return mix(col,hx(c.get('tozr','#6b5a45')),t),t
@mal
def dokuma(c):
    """kalın yün/keten: şayak dokusu, solma, kenar şeridi. bant=(d0,d1,tür) tür: 'pirinc' işleme ya da '#renk' kumaş; dikis: d"""
    P,n,a,b=c['P'],c['n'],c['a'],c['b']; f,g,k=fbm(P,6),fbm(P,52),fbm(P*np.array([1,.35,1]),150); r1,r2=hx(c['renk']),hx(c['renk2']); col=mix(np.tile(r2,(n,1)),r1,np.clip(.22+.95*f+.35*(g-.5),0,1)); w=np.clip(c['db']*4.2+(g-.5)*.8,0,1); col=mix(col,r1*1.45+.03,w*.55); col=mix(col,r2*.6,np.clip(.55-c['Ao'],0,1)*.9)
    q=P[:,0]*c.get('ip',1.)+P[:,2]; tw=sin((q+P[:,1])*1500)*.5+sin((q-P[:,1])*760)*.5; h=tw*.00016+(k-.5)*.0009+(g-.5)*.0007; col=col*(1+.05*tw+.10*(k-.5))[:,None]; r=.88-.10*g-.05*w; m=np.zeros(n)
    if 'dikis' in c: d=c['dikis']; s=bz(a,d,.0016)*sm(np.abs(np.mod(b/.011,1)-.5),.12,.2); h=h-bz(a,d,.004)*.0012+s*.0016; col=mix(col,hx(c.get('iplik','#a58a5c')),s*.75)
    if 'bant' in c:
        d0,d1,t=c['bant'][:3]; e=(d1-d0); ic=sm(a,d0,d0+.0012)*sm(a,d1+.0012,d1); x=(a-(d0+d1)/2)/(e/2); u=np.mod(b/(e*1.5),1)-.5; mo=np.clip(bz(np.abs(u)*2+np.abs(x)*.9,.62,.13)+sm(np.hypot(u*1.5,x*.6),.20,.12)+bz(np.abs(x),.94,.10)+bz(np.abs(np.abs(u)-.5)*3+np.abs(x),.28,.16),0,1); ta=hx(c.get('bantr','#1a1512')); col=mix(col,mix(dolu(n,ta),ta*1.8,g),ic); h=h+ic*.0007
        if t=='pirinc': C_,H_,R_,M_=pirinc(c); mo=mo*ic*(.65+.5*g).clip(0,1); col=mix(col,C_,mo); h=h+mo*.0011; r=r*(1-mo)+(R_+.10)*mo; m=M_*mo*.85
        else: col=mix(col,mix(dolu(n,t),hx(t)*1.5,g),mo*ic); h=h+mo*ic*.0008
    if 'pul' in c: # kapitone: baklava dikiş
        s_=c['pul']; u,v=(P[:,0]+P[:,1])/s_,(P[:,0]-P[:,1])/s_; du=np.minimum(np.abs(np.mod(u,1)-.5),np.abs(np.mod(v,1)-.5)); du=.5-np.maximum(np.abs(np.mod(u,1)-.5),np.abs(np.mod(v,1)-.5)); h=h+np.clip(du*6,0,1)**.6*.0028; col=col*(.62+.38*np.clip(du*9,0,1))[:,None]
    col,t=govde(c,col); return col,h,np.clip(r+.1*t,.3,.97),m*(1-t)
@mal
def pirinc(c): return Z._metal(c,'#4a3416','#a27a3e','#f0d49a',.36,1.1)
@mal
def karacelik(c): return Z._metal(c,'#1a1d23','#474d58','#aab2be',.38,1.1)
@mal
def kosele(c):
    """işlenmiş deri: gözenek, kırışık, aşınmış sırt, kenar boyası ve saraç dikişi"""
    P,n,a,b=c['P'],c['n'],c['a'],c['b']; f,g,k=fbm(P,11),fbm(P,85),fbm(P,300); r1,r2=hx(c['renk']),hx(c.get('renk2','#1a0f0a')); col=mix(np.tile(r2,(n,1)),r1,np.clip(.25+.9*f+.3*(g-.5),0,1)); w=np.clip(c['db']*4.6*c.get('asin',1.)+(g-.52)*1.0,0,1); col=mix(col,r1*1.9+.045,w*.60); kr=np.abs(gur(P*np.array([1,1.9,1]),110)-.5)*2; ck=sm(kr,.16,.0)*sm(fbm(P,9),.42,.62); col=mix(col,r2*.8,ck*.30); h=(k-.5)*.0006+(g-.5)*.0009-ck*.0006; r=.56+.20*(g-.5)-.14*w+.12*ck; m=np.zeros(n)
    col=mix(col,r2*.6,np.clip(.70-c['Ao'],0,1)*1.1)
    if c.get('kenar',1): e=sm(a,.0032,.0006); col=mix(col,r2*.55,e*.7); h=h-e*.0010
    if 'dikis' in c: d=c['dikis']; s=bz(a,d,.0013)*sm(np.abs(np.mod(b/.0085,1)-.5),.10,.18); h=h-bz(a,d,.0032)*.0010+s*.0015; col=mix(col,hx(c.get('iplik','#b89a6c')),s*.85)
    if 'oyma' in c: # kabartma kıvrım (a,b metre)
        s_=c['oyma']; y=b/s_; x=a/s_; q=np.abs(np.mod(x-.5+.32*sin(y*2*pi),1)-.5); e=bz(q,0,.07); h=h+e*.0016; col=mix(col,r1*1.6+.03,e*.35)
    col,t=govde(c,col); return col,h,np.clip(r+.22*t,.25,.95),m
@mal
def ten(c):
    """yüz: ton bölgeleri, kaş, dudak, kirli sakal. mp yz: {goz:(x,y,z), burun:(y,z), agiz:(y,z,gen), kas:(y..)}"""
    P,n=c['P'],c['n']; x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; L=c['yz']; f,g,k=fbm(P,24),fbm(P,120),gur(P,420); base=hx(c.get('renk','#b98562')); col=mix(dolu(n,base*.80),base*1.12,.2+.9*f); gx,gy,gz=L['goz']; on=sm(z,gz-.055,gz-.005)
    kiz=np.exp(-(((x-.034)/.022)**2+((y-(gy-.036))/.020)**2))*.55+np.exp(-((x/.013)**2+((y-L['burun'][0])/.014)**2))*.6; col=mix(col,base*np.array([1.10,.74,.66]),np.clip(kiz,0,1)*on*.6); col=mix(col,base*np.array([.62,.50,.48]),np.exp(-(((x-gx)/.021)**2+((y-gy)/.013)**2))*on*.55)
    ag=L['agiz']; dy=y-ag[0]; eg=.0022*(x/ag[2])**2; dk=sm(x,ag[2]*1.0,ag[2]*.80)*np.clip(sm(dy+eg,-.0085*np.sqrt(np.clip(1-(x/(ag[2]*1.05))**2,0,1))-.0012,-.0045)*sm(dy+eg,.0068*np.sqrt(np.clip(1-(x/(ag[2]*1.05))**2,0,1))+.0012,.0036),0,1)*on; col=mix(col,base*np.array([.80,.52,.47]),dk*.62); ic=sm(x,ag[2]*.98,ag[2]*.75)*np.exp(-((dy+eg*.6)/.0011)**2)*on; col=mix(col,hx('#3a1c17'),ic*.7)
    kas=L['kas']; t=np.clip((x-.012)/(kas[1]-.012),0,1); kg=c.get('kasg',1.); ky=kas[0]+c.get('kasy',0.)-.0062+.0125*sin(t*pi*.60)-.0045*t*t; kk=np.exp(-((y-ky)/(.0052*kg*(1-.55*t)))**4)*sm(x,.009,.014)*sm(x,kas[1]+.003,kas[1]-.004)*on; tel=.45+.75*gur(np.c_[(x*1.4+y*.8)*4,y*1.2,z*0],180); col=mix(col,hx('#17100d'),np.clip(kk*tel*1.25,0,1))
    sb=c.get('sakal',1.); gu=fbm(P,70)-.5; cz=np.clip(sm(y+gu*.012,ag[0]+.016+.55*np.clip(x-.030,0,.05),ag[0]-.010+.55*np.clip(x-.030,0,.05))*sm(y,L['cene']-.050,L['cene']-.012),0,1); bx=x/(ag[2]*1.25); by=sm(np.abs(y+gu*.004-(ag[0]+.0128-.0085*bx**2)),.0066*(1-.45*bx),.0022)*sm(bx,1.10,.80)*sm(x,.0,.004)*on; yan=sm(x+gu*.01,.054,.068)*sm(y,gy+.012,gy-.02); alt=cz*(1-sm(x,ag[2]*1.10,ag[2]*.80)*sm(dy,-.022,-.0125)*sm(dy,.030,.02))+.9*np.exp(-((x/.0065)**2+((dy+.0165)/.006)**2)); s=np.clip(np.maximum(np.maximum(alt,by*.85),yan*.8),0,1)*sb*(1-dk); tl=gur(np.c_[x*3,y*.7,z*3],260)*.6+k*.6; col=mix(col,hx('#1d1511'),np.clip(s*(.25+.85*tl),0,.90)); kp=np.exp(-((np.hypot((x-gx)/.0175,(y-gy-.0012)/.0082)-1)/.13)**2)*sm(y,gy-.002,gy+.003)*on; col=mix(col,hx('#1c110d'),kp*.75); h=(k-.5)*.00022+(g-.5)*.00022+s*(tl-.5)*.0016+kk*tel*.0009; col=mix(col,base*np.array([.42,.30,.27]),np.clip(.70-c['Ao'],0,1)*.9); return col,h,np.clip(.63+.10*(g-.5)+.18*s-.04*dk,.3,.9),np.zeros(n)
@mal
def goz2(c): # göz küresi: ön yüzde iris
    P=c['P']; n=c['n']; q=P-np.where(P[:,:1]>0,1,-1)*0; o=np.array(c['goz']); d=np.stack([np.abs(P[:,0])-o[0],P[:,1]-o[1]],1); r=np.hypot(d[:,0]*1.,d[:,1]); R=c['ir']; col=mix(dolu(n,'#b5aca0'),hx('#a08070'),sm(r,R*1.6,R*2.6)*.6); ir=sm(r,R*1.02,R*.92); col=mix(col,mix(dolu(n,c.get('renk','#3f6f66')),hx(c.get('renk2','#8fd0be'))*.7,bz(r,R*.62,R*.2)),ir); col=mix(col,hx('#050404'),np.maximum(sm(r,R*.46,R*.38),bz(r,R,R*.10)*.8)); return col,np.zeros(n),np.full(n,.12),np.zeros(n)
def icinde(q,L): # nokta çokgenin içinde mi (tek-çift kuralı)
    o=np.zeros(len(q),bool); x,y=q[:,0],q[:,1]
    for (x0,y0),(x1,y1) in zip(L,np.roll(L,-1,0)):
        if y0!=y1: o^=((y0>y)!=(y1>y))&(x<(x1-x0)*(y-y0)/(y1-y0)+x0)
    return o
KUZGUN=[(0,-.92),(.10,-.55),(.24,-.72),(.22,-.42),(.44,-.50),(.36,-.22),(.62,-.20),(.52,.02),(.80,.08),(.66,.26),(.95,.42),(.72,.46),(.88,.72),(.60,.62),(.42,.46),(.26,.30),(.15,.34),(.13,.52),(.20,.62),(.36,.60),(.18,.74),(.04,.80)]
@mal
def tamga(c): # pirinç kabara: kanatları açık kuzgun (a,b: -1..1 yerel)
    C,h,r,m=pirinc(c); q=np.stack([c['a'],c['b']],1)*1.18; L=np.array(KUZGUN+[(-x,y) for x,y in KUZGUN[::-1] if x>0]); ic=np.zeros(c['n']); 
    for dx,dy in ((0,0),(.03,0),(-.03,0),(0,.03),(0,-.03)): ic+=icinde(q+[dx,dy],L)/5
    R=np.hypot(c['a'],c['b']); tel=.5+.5*sin((q[:,1]*2.2-np.abs(q[:,0])*3.2)*14); zem=(1-ic)*sm(R,.93,.90); C=mix(C,hx('#1a120a'),zem*.80); C=mix(C,hx('#ffe6b0'),ic*(.15+.25*tel)); return C,h+ic*(.0011+.0004*tel)-zem*.0004,np.clip(r+zem*.25,.1,.9),m*(1-zem*.4)
@mal
def tuy(c): # kuzgun tüyü işlemeli pirinç levha: a enine (m, orta 0), b boyuna
    C,h,r,m=pirinc(c); a,b=c['a'],c['b']; w,l=.0215,.0245; Z=np.full(c['n'],-9.); D=np.zeros(c['n']); S=np.zeros(c['n'])
    for k in range(-1,3): # üst üste binen sıralar: sivri uç aşağı
        i=np.floor(b/l)-k; u=a/w+.5*np.mod(i,2); x=(u-np.round(u))*2; t=(b-i*l)/(l*1.9); g=np.clip(1-t,0,1)**.55*np.clip(t*3+.4,0,1); ic=(np.abs(x)<g)&(t>0)&(t<1); yk=i; al=ic&(yk>Z); Z=np.where(al,yk,Z); D=np.where(al,(g-np.abs(x))*w*.5,D); S=np.where(al,np.exp(-(x/.10)**2)*sm(t,.95,.6),S)
    kn=sm(D,.0016,.0004); bar=.5+.5*sin((b*1.0-np.abs(a-np.round(a/w)*w)*1.1)*2600); ye=np.maximum(np.maximum(sm(c['yari']-np.abs(a)*c['yari']/(c['yari']*(1-.35*b/c['boyu'])),.0085,.0070),sm(b,.0085,.0070)),sm(c['boyu']-b,.0085,.0070)); yk=1-ye
    C=mix(C,hx('#17100a'),yk*(.42+.45*kn)); C=mix(C,hx('#ffe2a4'),yk*(1-kn)*(S*.55+.16*bar)); C=mix(C,hx('#140d08'),np.exp(-((ye-.5)/.35)**2)*.8); return C,h+ye*.0012+yk*((1-kn)*.0009+S*.0005+.00015*bar),np.clip(r+yk*.12+kn*yk*.2,.15,.9),m*(1-kn*yk*.5)
# ---------------------------------------------------------------- Yiğit: levha zırh, kurt tamgası
KURT=[(-1.0,-.02),(-.97,.10),(-.86,.15),(-.62,.20),(-.44,.30),(-.34,.44),(-.24,.54),(-.16,.66),(-.06,1.0),(.10,.74),(.17,.62),(.34,.90),(.38,.56),(.60,.50),(.50,.38),(.82,.22),(.62,.14),(.96,-.10),(.68,-.10),(.94,-.42),(.62,-.34),(.76,-.72),(.48,-.52),(.48,-.92),(.24,-.62),(.14,-.96),(.02,-.60),(-.10,-.74),(-.12,-.46),(-.22,-.36),(-.40,-.36),(-.60,-.42),(-.74,-.40),(-.72,-.30),(-.56,-.26),(-.40,-.18),(-.32,-.10),(-.46,-.10),(-.58,-.17),(-.62,-.08),(-.80,-.10),(-.84,-.19),(-.88,-.08),(-.97,-.08)]
KURTIC=[[(-.36,.22),(-.12,.33),(-.15,.21),(-.27,.16)],[(-.06,.84),(.04,.66),(-.09,.60)],[(.31,.76),(.31,.56),(.22,.58)],[(.02,.38),(.34,.22),(.52,-.06),(.28,.08)],[(-.04,.12),(.28,-.06),(.42,-.38),(.17,-.16)],[(-.10,-.08),(.13,-.24),(.24,-.56),(.03,-.34)],[(-.94,.06),(-.86,.08),(-.88,.01)],[(-.68,.08),(-.44,.13),(-.26,.02),(-.46,.04)]]
def amblem(q,e=.02): # kurt başı payı 0..1
    o=np.zeros(len(q))
    for dx,dy in ((0,0),(e,0),(-e,0),(0,e),(0,-e)):
        k=icinde(q+[dx,dy],np.array(KURT))
        for i in KURTIC: k=k&~icinde(q+[dx,dy],np.array(i))
        o+=k/5
    return o
def _levha(c,renk='#6f7680'):
    """savaş görmüş çelik (ya da boyalı) levha: örs izleri, çizikler, kenarda parlama, oyuklarda kir"""
    P,n=c['P'],c['n']; f,g,k=fbm(P,9),fbm(P,48),fbm(P,210); b=hx(renk); w=np.clip(asinma(c,c.get('asin',1.)),0,1); col=mix(dolu(n,b*.42),b*.95,.15+1.0*f); ors,_=hucre(P,55,7); iz=np.zeros(n)
    for i,(d,o) in enumerate((((.8,.55,.2),260),((-.6,.75,.3),310),((.2,.3,.95),230))): t=gur(np.stack([P@np.array(d)*o,P@np.cross(d,(0,1,0))*9,P@np.cross(d,(1,0,0))*9],1),1.); iz=np.maximum(iz,sm(t,.86,.93)*sm(fbm(P+i,14),.50,.68))
    boya=c.get('boya',0.); ac=np.clip(w*.85+iz*.75,0,1); col=mix(col,hx('#c3cad3'),ac*(.75 if not boya else .60)); kir=np.clip(.70-c['Ao'],0,1)*1.3+np.clip(.36-f,0,1)*1.1; col=mix(col,hx('#17120e'),np.clip(kir,0,.85)); pas_=sm(g*.6+(1-c['Ao'])*.7,.62,.86)*c.get('pas',.5); col=mix(col,hx('#5e3520'),pas_*.6)
    return col,(ors-.5)*.0006*c.get('ors',1.)+(k-.5)*.0003-iz*.0005,np.clip(.40+.22*(g-.5)-.10*w+.25*np.clip(kir,0,1)+.3*pas_+boya*.10,.2,.92),np.clip(.92-boya*.45*(1-ac)-pas_*.6-np.clip(kir,0,1)*.4,.05,.95)
def _yaldiz(c,m,pay,al=.0014): # levhanın üstüne altın kakma
    ca,ha,ra,ma=altin(c); pay=np.clip(pay,0,1); C,h,r,me=m; return mix(C,ca*np.array([1.08,1.0,.86]),pay),h*(1-pay*.5)+pay*al+ha*pay,r*(1-pay)+ra*pay,me*(1-pay)+ma*pay
def _dal(a,b,s): # kıvrım dal: b boyunca sarmal, a enine (0 orta), s dal boyu
    y=b/s; x=a/s; g=np.exp(-((x-.30*sin(y*TAU*.5))/.055)**2); i=np.floor(y); t=y-i-.5; yn=np.where(np.mod(i,2)<1,-1.,1.); r=np.hypot(t,x-yn*.02); an=np.arctan2(t,(x+yn*.10)*yn); sp=np.exp(-((r-.10-.030*(an+pi))/.040)**2)*sm(r,.36,.30); return np.clip(g+sp,0,1)
@mal
def levhazirh(c): # a: kenara uzaklık (m), b: kenar boyunca. bant=(d0,d1) altın şerit; oy=(d0,d1) işlemeli kuşak
    m=_levha(c,c.get('renk','#6f7680')); a,b=c['a'],c['b']; pay=np.zeros(c['n'])
    if 'bant' in c: d0,d1=c['bant']; pay=np.maximum(pay,sm(a,d1,d1-.0012)*sm(a,d0-.0002,d0)); m=(mix(m[0],hx('#0f0c0a'),np.exp(-((a-d1-.0008)/.0012)**2)*.8),m[1]-np.exp(-((a-d1-.0008)/.0010)**2)*.0007,m[2],m[3])
    if 'oy' in c: d0,d1=c['oy']; o=(d0+d1)/2; w=(d1-d0); ic=sm(a,d0,d0+.001)*sm(a,d1,d1-.001); m=(mix(m[0],hx('#14110f'),ic*.55),m[1]-ic*.0004,m[2]+ic*.1,m[3]); pay=np.maximum(pay,ic*sm(_dal(a-o,b,w*1.35),.30,.62)); pay=np.maximum(pay,np.exp(-((a-d1-.0014)/.0009)**4))
    if 'per' in c: d,ara=c['per']; q=np.hypot(a-d,(np.mod(b/ara,1)-.5)*ara); p=sm(q,.0042,.0030); pay=np.maximum(pay,p); m=(m[0],m[1]+p*.0014,m[2],m[3])
    return _yaldiz(c,m,pay)
@mal
def gogus(c): # göğüs levhası: kenar altını, ortada omurga, işlemeli kurt başı ve iki yana dal
    P=c['P']; m=list(_levha(c,c.get('renk','#6f7680'))); a,b=c['a'],c['b']; on=P[:,2]>0; pay=sm(a,.0125,.0113)*sm(a,.0015,.0025); ox,oy=c.get('orta',(0,1.345)); g=c.get('gen',.074); q=np.stack([(P[:,0]-ox)/g,(P[:,1]-oy)/g],1); R=np.hypot(q[:,0],q[:,1]); k=amblem(q*1.24,.03)*on; hal=(np.exp(-((R-1.10)/.045)**4)+np.exp(-((R-1.27)/.020)**4))*on; zem=sm(R,1.08,1.04)*on; m[0]=mix(m[0],hx('#15233c'),zem*.72); m[1]=m[1]-zem*.0005
    x=np.abs(P[:,0]); d1=_dal((P[:,1]-oy-.012+.10*(x-.10)),x-.02,.040)*sm(x,.100,.106)*sm(np.abs(P[:,1]-oy-.012+.10*(x-.10)),.0200,.0185)*sm(a,.030,.036)*on; sr=np.exp(-((np.abs(np.abs(P[:,1]-oy-.012+.10*(x-.10))-.0225))/.0011)**4)*sm(x,.100,.104)*sm(a,.022,.026)*on
    sb=~on; ar=np.exp(-((np.abs(P[:,0])-.030)/.0016)**4)*sb*sm(a,.02,.03); pay=np.maximum.reduce([pay,k,hal,ar]); m[0]=mix(m[0],hx('#0d0a08'),np.exp(-((a-.0136)/.0013)**2)*.8); return _yaldiz(c,tuple(m),pay,.0013)
@mal
def yuzluk(c): # miğfer yüz siperi: x,y yerel (m, ağız ortası 0). dar göz yarıkları, altın çerçeve, soluk delikleri
    P=c['P']; m=list(_levha(c,c.get('renk','#6f7680'))); a=c['a']; x,y=np.abs(P[:,0]),P[:,1]-c['goz']; ye=y-.17*(x-.012)+.004; w=np.maximum(np.abs(ye)-.0056*(1-.45*sm(x,.035,.070)),np.maximum(.0105-x,x-.0700)); yar=sm(w,.0006,-.0006); cer=sm(w,.0062,.0052)*(1-yar); D=np.full(c['n'],9.)
    for i in range(5): X=.024+.0118*i; y0=-.052+.004*i; h=.0165-.0016*i; D=np.minimum(D,np.maximum(np.abs(x-X)-.0024,np.abs(y-y0)-h))
    for i in range(3): D=np.minimum(D,np.hypot(x-.022-.012*i,y+.090-.003*i)-.0028)
    dl=sm(D,.0005,-.0005); dc=sm(D,.0030,.0022)*(1-dl); om=np.exp(-(x/.0042)**4)*sm(y,-.108,-.10); kas=np.exp(-((ye-.0175-.004*sin(np.clip(x/.09,0,1)*pi))/.0024)**4)*sm(x,.004,.008); oyk=_dal(ye-.030,x,.020)*sm(np.abs(ye-.030),.0092,.008); pay=np.maximum.reduce([sm(a,.0085,.0075)*sm(a,.0008,.0016),cer,om,kas,sm(oyk,.35,.65)*.95]); m[0]=mix(m[0],m[0]*.55,dc); r=_yaldiz(c,tuple(m),pay*(1-dl),.0013); ka=np.maximum(yar,dl); return mix(r[0],hx('#020202'),ka),r[1]-ka*.0028,np.clip(r[2]+ka*.5,0,.95),r[3]*(1-ka)
@mal
def pelerin(c): # a: enine (m, 0 orta), b: boyuna (m, 0 üst). soluk kurt başı, kenar şeridi, yırtık uçta çamur
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; f,g,k=fbm(P,6),fbm(P,46),gur(np.stack([a,b,0*a],1),900); r1,r2=hx(c.get('renk','#8a1a20')),hx(c.get('renk2','#3a070c')); ip=sin(a*2600)*.5+sin(b*2600)*.5; col=mix(dolu(n,r2),r1,.22+.95*f+.25*(g-.5)); col=mix(col,r1*1.35+.02,np.clip(c['Ao']-.70,0,1)*.6)
    boy=c['boy']; u=b/boy; w=c['gen'][0]+(c['gen'][1]-c['gen'][0])*u; q=np.stack([-a/c['am'],(c['ay']-b)/c['am']],1); e=amblem(q)*(.62+.38*sm(fbm(P,24),.34,.52)); col=mix(col,hx('#c79a86'),e*.62); d=w-np.abs(a); s=sm(d,.030,.028)*sm(d,.012,.014); mo=np.abs(np.mod(b/.030,1)-.5)*2+np.abs(d-.021)/.009; col=mix(col,hx('#c08e42'),s*(sm(np.abs(mo-.95),.24,.14)*.85+.12)); col=mix(col,hx('#c08e42'),(np.exp(-((d-.0305)/.0012)**4)+np.exp(-((d-.0115)/.0012)**4))*.8)
    cm=sm(u+.10*(fbm(P,11)-.5),.70,1.02); col=mix(col,hx('#33241a'),cm*.72); col=mix(col,col*.55,np.clip(.72-c['Ao'],0,1)); return col,ip*.00018+(g-.5)*.0010+e*.0004,np.full(n,.88),np.zeros(n)
@mal
def tabard(c): # ön kuşak: a enine (m, 0 orta), b boyuna (m); düğüm örgüsü soluk altınla
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; f,g=fbm(P,7),fbm(P,60); r1,r2=hx('#1f3d6b'),hx('#0c1a33'); w,boy=c['yari'],c['boy']; col=mix(dolu(n,r2),r1,.2+.95*f); d=w*(1-.0*b)-np.abs(a); s=w*.60; p=b/.150*TAU; o=np.zeros(n)
    for k in (0,1): x=s*sin(p+k*pi)*(.72+.28*cos(p*2)); o=np.maximum(o,sm(np.abs(np.abs(a-x)-.0052),.0024,.0012))
    o=np.maximum(o,sm(np.abs(np.hypot(a,(np.mod(b/.150*2+.5,1)-.5)*.075)-.0085),.0022,.0012)); ic=sm(d,.018,.020)*sm(b,boy-.03,boy-.035); ke=np.maximum(sm(np.abs(d-.0125),.0045,.0035),np.exp(-((d-.0045)/.0012)**4)); pay=np.maximum(o*ic,ke)*(.75+.25*g); col=mix(col,hx('#cfa765'),pay*.85); cm=sm(b/boy+.10*(fbm(P,11)-.5),.72,1.05); col=mix(col,hx('#2c221a'),cm*.6); col=mix(col,col*.6,np.clip(.7-c['Ao'],0,1)); return col,(g-.5)*.0008+pay*.0010+sin(a*2400)*sin(b*2400)*.0002,.86-.30*pay,pay*.35
@mal
def kalkanyuz(c): # a,b: -1..1; altın çember, mavi ve çelik alan, kurt başı
    a,b=c['a'],c['b']; R=np.hypot(a,b); t=np.arctan2(b,a); m=list(_levha({**c,'boya':0.},'#59616c')); ma=_levha({**c,'boya':1.},'#1f3d6b'); al=sm(R,.80,.79)*sm(R,.47,.48); k8=np.mod(t/TAU*8,1); al=al*sm(np.abs(k8-.5),.455,.445); m=[mix(m[0],ma[0],al),m[1]-al*.0003,m[2]*(1-al)+ma[2]*al,m[3]*(1-al)+ma[3]*al]; e=amblem(np.stack([a,b],1)/.42)*sm(R,.46,.44); ce=lambda r,w:np.exp(-((R-r)/w)**4); dl=_dal((R-.885)*.30,t*.265,.036)*sm(np.abs(R-.885),.066,.060); ko=sm(np.abs(k8-.5),.476,.482)*sm(R,.80,.79)*sm(R,.47,.48); pay=np.maximum.reduce([e,ce(.465,.010),ce(.815,.012),ce(.965,.024),sm(dl,.35,.65),ko]); m[0]=mix(m[0],hx('#131a26'),sm(R,.45,.44)*(1-e)*.55); return _yaldiz(c,tuple(m),pay,.0016)
@mal
def kurtdokum(c): # döküm altın kurt başı toka: oyuklar kararmış
    C,h,r,m=altin(c); d=np.clip(.86-c['Ao'],0,1)*1.6+np.clip(-c['db'],0,.12)*5; C=mix(C,hx('#1a0f06'),np.clip(d,0,.88)); t=gur(c['P']*np.array([1,.35,1]),420); C=mix(C,hx('#ffe2a0'),np.clip(c['db']*4,0,1)*.5); return C,h+(t-.5)*.0006,np.clip(r+np.clip(d,0,1)*.25,.15,.9),m
@mal
def tamga2(c): # altın kabara: mavi zeminde sekiz kollu yıldız (a,b -1..1)
    a,b=c['a'],c['b']; R=np.hypot(a,b); t=np.arctan2(b,a); m=_levha({**c,'boya':1.},'#24487c'); k=np.abs(np.mod(t/TAU*8+.5,1)-.5)*2; k2=np.abs(np.mod(t/TAU*8,1)-.5)*2; y=sm(R-(.20+.62*(1-k)**1.6),.03,-.03)*(1-sm(np.abs(R-.30),.03,.02)); y=np.maximum(y,sm(np.hypot((k2)*R*.4,R-.76),.10,.06)); y=np.maximum(y,sm(R,.16,.14)); return _yaldiz(c,m,np.maximum(y,sm(R,.93,.95)),.0010)
