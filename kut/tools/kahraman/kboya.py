"""Kahraman malzemeleri. a = kenara uzaklık (m), b = kenar boyunca (m): dikiş, şerit ve biye gerçek ölçüde."""
import numpy as np, malzeme as Z; from malzeme import *; from malzeme import mal, MAL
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
    kas=L['kas']; t=np.clip((x-.012)/(kas[1]-.012),0,1); ky=kas[0]-.0062+.0125*sin(t*pi*.60)-.0045*t*t; kk=np.exp(-((y-ky)/(.0052*(1-.55*t)))**4)*sm(x,.009,.014)*sm(x,kas[1]+.003,kas[1]-.004)*on; tel=.45+.75*gur(np.c_[(x*1.4+y*.8)*4,y*1.2,z*0],180); col=mix(col,hx('#17100d'),np.clip(kk*tel*1.25,0,1))
    sb=c.get('sakal',1.); gu=fbm(P,70)-.5; cz=np.clip(sm(y+gu*.012,ag[0]+.016+.55*np.clip(x-.030,0,.05),ag[0]-.010+.55*np.clip(x-.030,0,.05))*sm(y,L['cene']-.050,L['cene']-.012),0,1); bx=x/(ag[2]*1.25); by=sm(np.abs(y+gu*.004-(ag[0]+.0128-.0085*bx**2)),.0066*(1-.45*bx),.0022)*sm(bx,1.10,.80)*sm(x,.0,.004)*on; yan=sm(x+gu*.01,.054,.068)*sm(y,gy+.012,gy-.02); alt=cz*(1-sm(x,ag[2]*1.10,ag[2]*.80)*sm(dy,-.022,-.0125)*sm(dy,.030,.02))+.9*np.exp(-((x/.0065)**2+((dy+.0165)/.006)**2)); s=np.clip(np.maximum(np.maximum(alt,by*.85),yan*.8),0,1)*sb*(1-dk); tl=gur(np.c_[x*3,y*.7,z*3],260)*.6+k*.6; col=mix(col,hx('#1d1511'),np.clip(s*(.25+.85*tl),0,.90)); kp=np.exp(-((np.hypot((x-gx)/.0175,(y-gy-.0012)/.0082)-1)/.13)**2)*sm(y,gy-.002,gy+.003)*on; col=mix(col,hx('#1c110d'),kp*.75); h=(k-.5)*.00022+(g-.5)*.00022+s*(tl-.5)*.0016+kk*tel*.0009; col=mix(col,base*np.array([.42,.30,.27]),np.clip(.70-c['Ao'],0,1)*.9); return col,h,np.clip(.63+.10*(g-.5)+.18*s-.04*dk,.3,.9),np.zeros(n)
@mal
def goz2(c): # göz küresi: ön yüzde iris
    P=c['P']; n=c['n']; q=P-np.where(P[:,:1]>0,1,-1)*0; o=np.array(c['goz']); d=np.stack([np.abs(P[:,0])-o[0],P[:,1]-o[1]],1); r=np.hypot(d[:,0]*1.,d[:,1]); R=c['ir']; col=mix(dolu(n,'#b5aca0'),hx('#a08070'),sm(r,R*1.6,R*2.6)*.6); ir=sm(r,R*1.02,R*.92); col=mix(col,mix(dolu(n,c.get('renk','#3f6f66')),hx('#8fd0be')*.7,bz(r,R*.62,R*.2)),ir); col=mix(col,hx('#050404'),np.maximum(sm(r,R*.46,R*.38),bz(r,R,R*.10)*.8)); return col,np.zeros(n),np.full(n,.12),np.zeros(n)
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
