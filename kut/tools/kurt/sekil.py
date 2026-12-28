# Kara Börü gövdesi: anatomik hacimlerin yumuşak birleşimi (SDF) -> yürüyen küpler -> yüksek çözünürlüklü ağ
import numpy as np
from numba import njit, prange
BONES = [ # ad, ebeveyn, duruş konumu (mutlak)
 ('body',-1,(0,.86,0)),('chest',0,(0,.90,.16)),('rump',0,(0,.92,-.20)),
 ('neck',1,(0,1.0,.47)),('head',3,(0,1.165,.715)),('jaw',4,(0,1.108,.755)),('ears',4,(0,1.262,.70)),
 ('fl',1,(.12,.83,.45)),('fl2',7,(.125,.60,.325)),('fl3',8,(.118,.285,.365)),('fl4',9,(.118,.085,.40)),
 ('fr',1,(-.12,.83,.45)),('fr2',11,(-.125,.60,.325)),('fr3',12,(-.118,.285,.365)),('fr4',13,(-.118,.085,.40)),
 ('bl',2,(.10,.90,-.46)),('bl2',15,(.13,.585,-.335)),('bl3',16,(.12,.325,-.655)),('bl4',17,(.12,.085,-.60)),
 ('br',2,(-.10,.90,-.46)),('br2',19,(-.13,.585,-.335)),('br3',20,(-.12,.325,-.655)),('br4',21,(-.12,.085,-.60)),
 ('tail',2,(0,1.0,-.62)),('tail2',23,(0,.80,-.81)),('tail3',24,(0,.60,-.875)),
]
ID={b[0]:i for i,b in enumerate(BONES)}
P=[] # koni: a,b,r1,r2,(sx,sy,sz) ölçek, k, kemik  | tek biçim: yuvarlak koni
def cone(bone,a,b,r1,r2,s=(1,1,1),k=.035,g=0): P.append((ID[bone],g,*a,*b,r1,r2,*s,k))
def ell(bone,c,r,pitch=0,k=.04,g=0): # elipsoit: küçük eksenler ölçekle
    m=max(r); 
    import math
    # uzun ekseni kısa koni yap; pitch x ekseni çevresinde
    ax=int(np.argmax(r[1:]))+1; o=r[2] if ax==1 else r[1]; L=max(r[ax]-o,1e-3)*.9
    d=np.array([0,1,0.]) if ax==1 else np.array([0,0,1.]); cs,sn=math.cos(pitch),math.sin(pitch)
    d=np.array([0,d[1]*cs-d[2]*sn,d[1]*sn+d[2]*cs]); c=np.array(c,float)
    P.append((ID[bone],g,*(c-d*L),*(c+d*L),o,o,r[0]/o,1,1,k))
# --- gövde
ell('chest',(0,.865,.20),(.158,.215,.34),0,.06)
ell('chest',(0,.70,.27),(.10,.10,.24),-.12,.07)          # göğüs kemiği
ell('chest',(0,.86,.47),(.128,.185,.14),0,.06)            # ön göğüs
ell('chest',(0,1.035,.30),(.075,.075,.20),.05,.06)        # cidago
ell('body',(0,.925,-.08),(.128,.165,.26),.02,.08)
ell('body',(0,.815,-.05),(.115,.125,.27),.16,.09)         # karın
ell('rump',(0,.945,-.40),(.125,.145,.24),-.08,.07)
# --- boyun
cone('neck',(0,.965,.40),(0,1.135,.655),.195,.142,(.86,1,1),.07)
cone('neck',(0,.875,.52),(0,1.045,.70),.125,.092,(1.02,1,1),.06)  # gerdan kürkü
# --- baş (yerel -> dünya, hafif öne eğik)
HJ=np.array([0,1.165,.715]); ha=.17; hs=1.2
def H(x,y,z): x,y,z=x*hs,y*hs,z*hs; return (x,HJ[1]+y*np.cos(ha)-z*np.sin(ha),HJ[2]+y*np.sin(ha)+z*np.cos(ha))
def hell(c,r,k,g=0,b='head',p=0): ell(b,H(*c),tuple(q*hs for q in r),ha+p,k*hs,g)
def hcone(a,b,r1,r2,s=(1,1,1),k=.02,g=0,bn='head'): cone(bn,H(*a),H(*b),r1*hs,r2*hs,s,k*hs,g)
hell((0,.028,.005),(.090,.080,.112),.03)
hell((.052,-.012,.03),(.055,.068,.078),.035)              # yanak
hcone((.050,-.045,-.01),(.078,-.075,-.06),.045,.022,(1,1,1),.04)      # yanak kürkü
hell((.036,.062,.096),(.027,.0165,.032),.018)              # kaş kemeri
hcone((0,.020,.085),(0,.004,.282),.056,.0385,(.92,.92,1),.03)          # burun kemiği
hcone((.028,-.014,.10),(.016,-.018,.282),.036,.0285,(1,.95,1),.016)     # üst dudak
hell((0,.012,.312),(.024,.0185,.018),.010)               # burun ucu
# alt çene (ayrı ağ: g=1)
hcone((0,-.050,.03),(0,-.052,.265),.042,.019,(1,.72,1),.02,1,'jaw')
hcone((.030,-.046,.02),(.014,-.046,.262),.024,.0145,(1,.8,1),.014,1,'jaw')
# --- ön bacak
ell('fl',(.098,.90,.36),(.058,.185,.105),-.35,.05)
cone('fl',(.112,.83,.45),(.124,.61,.345),.092,.062,(.72,1,1),.05)
cone('fl',(.112,.80,.33),(.124,.625,.31),.070,.044,(.7,1,1),.05)
cone('fl2',(.124,.60,.332),(.118,.30,.362),.060,.0385,(.86,1,1),.022)
cone('fl2',(.124,.615,.296),(.122,.52,.325),.030,.022,(1,1,1),.02)
cone('fl3',(.118,.30,.362),(.118,.265,.370),.041,.039,(1,1,1),.016)
cone('fl3',(.118,.27,.366),(.118,.095,.398),.036,.037,(.96,1,1),.018)
ell('fl4',(.118,.052,.420),(.050,.040,.056),0,.018)
for dx,z,r in((.0145,.482,.0185),(-.0145,.482,.0185),(.036,.458,.0175),(-.036,.458,.0175)): cone('fl4',(.118+dx*.8,.054,.418),(.118+dx*1.2,.026,z+.004),.021,r*1.12,(1,1,1),.007)
# --- arka bacak
ell('bl',(.088,.815,-.43),(.072,.19,.155),.28,.06)
cone('bl',(.095,.88,-.46),(.128,.60,-.355),.135,.074,(.56,1,1),.05)
cone('bl',(.100,.74,-.54),(.118,.57,-.47),.080,.040,(.62,1,1),.05)
cone('bl2',(.128,.59,-.352),(.121,.345,-.625),.074,.039,(.78,1,1),.030)
cone('bl2',(.119,.60,-.47),(.121,.35,-.672),.044,.018,(.72,1,1),.026)
cone('bl3',(.121,.335,-.655),(.121,.315,-.650),.040,.038,(.9,1,1),.014)
cone('bl3',(.121,.31,-.648),(.121,.095,-.600),.035,.035,(.92,1,1),.016)
ell('bl4',(.121,.050,-.580),(.047,.038,.054),0,.018)
for dx,z,r in((.0135,-.520,.0175),(-.0135,-.520,.0175),(.033,-.543,.0165),(-.033,-.543,.0165)): cone('bl4',(.121+dx*.8,.052,-.582),(.121+dx*1.2,.025,z+.004),.020,r*1.12,(1,1,1),.007)
# --- kuyruk
cone('tail',(0,1.005,-.60),(0,.905,-.725),.056,.060,(1,1,1),.09)
cone('tail',(0,.905,-.725),(0,.80,-.805),.060,.072,(1,1,1),.09)
cone('tail2',(0,.80,-.805),(0,.60,-.868),.072,.074,(1,1,1),.09)
cone('tail3',(0,.60,-.868),(0,.42,-.868),.074,.026,(1,1,1),.09)
PR=np.array(P,float)
@njit(fastmath=True)
def rc(px,py,pz,q): # ölçekli yuvarlak koni uzaklığı
    ax,ay,az,bx,by,bz,r1,r2,sx,sy,sz=q[2],q[3],q[4],q[5],q[6],q[7],q[8],q[9],q[10],q[11],q[12]
    cx,cy,cz=(ax+bx)*.5,(ay+by)*.5,(az+bz)*.5
    # ölçek merkeze göre: x sıkıştırması kesitte
    px=cx+(px-cx)/sx; ax=cx+(ax-cx); bx=cx+(bx-cx)
    abx,aby,abz=bx-ax,by-ay,bz-az; L=(abx*abx+aby*aby+abz*abz); t=((px-ax)*abx+(py-ay)*aby+(pz-az)*abz)/max(L,1e-9); t=0. if t<0 else 1. if t>1 else t
    dx,dy,dz=px-ax-abx*t,py-ay-aby*t,pz-az-abz*t
    d=np.sqrt(dx*dx*sx**1.0+dy*dy+dz*dz)
    return np.sqrt(dx*dx+dy*dy+dz*dz)*(1. if sx>=1 else 1.) - (r1+(r2-r1)*t) if False else (np.sqrt(dx*dx+dy*dy+dz*dz)-(r1+(r2-r1)*t))*min(1.,sx+.15)
@njit(fastmath=True)
def smin(a,b,k):
    h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*h*k/6.
@njit(fastmath=True)
def field(x,y,z,PR,g):
    X=abs(x); d=1e3
    for i in range(PR.shape[0]):
        q=PR[i]
        if q[1]!=g: continue
        e=rc(X,y,z,q)
        # orta hatta eş parça: x=0 yakınında öbür yan da katılır
        d=smin(d,e,q[13]*1.6)
    return d
@njit(parallel=True,fastmath=True)
def grid(xs,ys,zs,PR,g):
    o=np.empty((len(xs),len(ys),len(zs)),np.float32)
    for i in prange(len(xs)):
        for j in range(len(ys)):
            for k in range(len(zs)): o[i,j,k]=field(xs[i],ys[j],zs[k],PR,g)
    return o
@njit(parallel=True,fastmath=True)
def groups(V,PR,nb): # her kemiğin hacmine uzaklık (ağırlık için). x<0 noktalar sol/sağ eşleştirmesiyle
    o=np.full((len(V),nb),1e3)
    for i in prange(len(V)):
        x,y,z=V[i]; X=abs(x)
        for p in range(PR.shape[0]):
            b=int(PR[p,0]); e=rc(X,y,z,PR[p])
            if x<0 and b>=7 and b<=10: b+=4
            elif x<0 and b>=15 and b<=18: b+=4
            if e<o[i,b]: o[i,b]=e
    return o
