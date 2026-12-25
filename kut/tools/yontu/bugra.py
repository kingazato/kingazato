# Kızagan'ın bineği: Kızıl Buğra (kızıl, çift hörgüçlü deve). Kullanım: ortak.py
from yont import *; from rig import rig,MODEL; import sys,time
t0=time.time(); R,_=rig(MODEL+'bozat.glb'); Y=Yontu(R)
KZ,KK,KS,AT='#8e2413','#5a150e','#2a0c0a','#b5421c' # kızıl, koyu kızıl, kara kızıl, al
B='Back'; tuy=(.86,0,0); de=(.7,0,0)
# gövde
Y.elips((0,1.24,.40),(.265,.37,.35),B,KZ,.1,mat=tuy); Y.elips((0,1.27,.0),(.31,.37,.50),B,KZ,.1,mat=tuy); Y.elips((0,1.33,-.38),(.255,.30,.36),B,KZ,.12,mat=tuy); Y.elips((0,1.36,-.58),(.22,.25,.24),B,KZ,.1,mat=tuy)
Y.elips((0,.96,.44),(.13,.12,.24),B,KK,.1,mat=tuy) # göğüs nasırı
# hörgüçler (eyer aralarında)
Y.koni((0,1.45,.40),(0,1.95,.33),.24,.105,B,KZ,.14,sx=.78,mat=tuy); Y.koni((0,1.48,-.44),(0,1.98,-.50),.25,.10,B,KZ,.14,sx=.78,mat=tuy)
# boyun: aşağı inip yukarı kıvrılır
boyun=[(0,1.27,.60),(0,1.14,.86),(0,1.20,1.10),(0,1.48,1.25),(0,1.80,1.24),(0,1.97,1.25)]
Y.tup(boyun,lambda t:.215*(1-t)**1.2+.108+.02*np.sin(t*np.pi),[(0,B),(.35,'Ruff'),(.75,'Ruff'),(1,'Head')],KZ,n=9,k=.06,sx=.82,mat=tuy)
# baş
H='Head'; Y.elips((0,2.02,1.30),(.108,.12,.16),H,KZ,.05,mat=tuy); Y.koni((0,2.0,1.38),(0,1.925,1.66),.092,.062,H,KZ,.05,mat=tuy); Y.elips((0,1.915,1.70),(.062,.055,.062),H,KK,.03,mat=de)
Y.elips((.026,1.895,1.735),(.032,.032,.034),H,KK,.018,mat=de) # yarık üst dudak
Y.koni((0,1.90,1.40),(0,1.838,1.64),.062,.042,'Jaw',KK,.03,mat=tuy); Y.elips((0,1.832,1.672),(.04,.028,.036),'Jaw',KK,.02,mat=de)
Y.koni((.05,2.085,1.40),(.088,2.075,1.47),.03,.028,H,KZ,.03,mat=tuy) # kaş kemeri
Y.elips((.085,1.965,1.40),(.035,.05,.07),H,KZ,.04,mat=tuy) # yanak
Y.elips((.096,2.045,1.452),(.026,.020,.032),H,KS,.014,op='-'); Y.elips((.04,1.945,1.742),(.010,.018,.018),H,KS,.012,op='-',rot=(0,0,.5)); Y.koni((0,1.872,1.60),(0,1.866,1.76),.012,.012,H,KS,.01,sx=4,op='-')
Y.koni((.085,2.11,1.25),(.135,2.19,1.215),.036,.014,H,KK,.03,mat=tuy) # kulak
Y.elips((.118,2.155,1.24),(.016,.035,.014),H,KS,.012,op='-',rot=(.3,0,-.5))
# ön bacak
def bacak(pre,x,om,dir,aya,z0,on):
    U,L,A,P=pre+'.*',pre+'Lower*',pre+'Ankle*',pre+'Paw*'
# kemik adları: Front.L, Front.LLower …
def ad(on,s): return f"{on}.@{s}"
for on,(x,ust,diz,bil,ayk) in dict(Front=(.18,(1.26,.52),(.82,.50),(.45,.545),(.1,.53)),Hind=(.18,(1.26,-.56),(.80,-.41),(.47,-.645),(.1,-.58))).items():
    ka={'Front':0,'Hind':1}[on]; k0,k1,k2,k3=on+'*',on+'Lower*',on+'Ankle*',on+'Paw*'
    if ka==0:
        Y.elips((.17,1.20,.47),(.115,.27,.17),{B:.55,k0:.45},KZ,.09,rot=(.15,0,0),mat=tuy); Y.koni((.185,1.08,.46),(.19,.84,.49),.125,.085,k0,KZ,.07,mat=tuy)
    else:
        Y.elips((.155,1.22,-.52),(.14,.29,.21),{B:.5,k0:.5},KZ,.1,rot=(-.25,0,0),mat=tuy); Y.koni((.18,1.05,-.47),(.19,.82,-.41),.145,.095,k0,KZ,.08,mat=tuy)
    Y.koni((.19,*diz),(.188,*bil),.083 if ka==0 else .078,.056,k1,KK,.04,mat=tuy); Y.elips((.188,bil[0]+.01,bil[1]+(.012 if ka==0 else -.012)),(.066,.075,.07),{k1:.5,k2:.5},KK,.035,mat=de)
    Y.koni((.188,*bil),(.185,.17,ayk[1]-.01),.050,.044,k2,KS,.03,mat=tuy); Y.elips((.185,.15,ayk[1]),(.055,.055,.06),{k2:.4,k3:.6},KS,.03,mat=tuy)
    for i in (-1,1): Y.elips((.185+i*.036,.042,ayk[1]+.045),(.052,.046,.112),k3,KS,.03,mat=de,rot=(0,i*.16,0))
Y.tup([(0,1.42,-.76),(0,1.30,-.86),(0,1.08,-.89),(0,.92,-.88)],lambda t:.05-.026*t,[(0,B),(.2,'Tail0'),(.55,'Tail1'),(1,'Tail2')],KK,n=5,k=.04,mat=tuy)
def ayr(p,ince):
    d=.0022*np.sin(p[...,2]*31+np.sin(p[...,1]*17)*1.6)*np.sin(p[...,1]*23+p[...,2]*9)*ss(.55,.9,p[...,1])
    if ince: d=d+.0016*np.sin(p[...,1]*150+np.sin(p[...,2]*60)*2)*np.sin(p[...,2]*70)
    return d
Y.ayrinti=ayr
v,f=Y.ag(.0155,13000); n,C,M,A,W,isim=Y.nitelik(v); isim=[i.replace('Front','Front.').replace('Hind','Hind.') for i in isim]; print('ağ',round(time.time()-t0,1),len(f))
alt=ss(-.2,-.85,n[:,1])*ss(.7,1.,v[:,1]); C=C*(1-.35*alt[:,None]); uc=ss(1.72,1.98,v[:,1])*ss(.75,.45,np.abs(v[:,2])); C=C*(1-uc[:,None])+hexc('#d8641c')*uc[:,None]*.9; C*=(A**1.15)[:,None]
G=Model(); G.kat(v,n,C,M,W,isim,f)
kure(G,(.087,2.047,1.452),.0235,'#ff5a08','Head',mat=(.15,0,.5,0),n=7)
# kıl: boğaz yelesi, hörgüç püskülü, but ve pazı kılı, perçem, kuyruk
bo=bez(boyun,30)
def yakinlik(p): D=np.linalg.norm(p[:,None]-bo[None],axis=2); return D.argmin(1)/29
def yog(p,N):
    t=yakinlik(p); by=((p[:,2]>.62)&(p[:,1]>.8)&(p[:,1]<1.93)&(p[:,2]<1.44)); a=by*(.35+1.6*ss(.2,-.5,N[:,1])+.9*ss(.35,-.4,N[:,2]*0+N[:,1]*.5-N[:,2]*0))
    h=ss(1.62,1.8,p[:,1])*(np.abs(p[:,2])<.75)*0.; pz=ss(.74,.86,p[:,1])*ss(1.16,1.0,p[:,1])*(np.abs(p[:,0])>.08)*(np.abs(p[:,2]-.48)<.22)*1.25; bt=.55*ss(.95,1.05,p[:,1])*ss(1.32,1.2,p[:,1])*(p[:,2]<-.3); tp=ss(2.07,2.13,p[:,1])*(p[:,2]<1.40)*2.2*(np.abs(p[:,0])<.09)
    kr=(p[:,2]<-.8)*(p[:,1]<1.15)*2.6; gg=.5*(p[:,1]<1.05)*(p[:,1]>.8)*(p[:,2]>.2)*(np.abs(p[:,0])<.2)
    return a+h+pz+bt+tp+kr+gg
def boy(p):
    t=yakinlik(p); L=np.full(len(p),.10); L=np.where(p[:,2]>.62,.13+.11*np.sin(np.clip(t,0,1)*np.pi),L); L=np.where((p[:,1]>1.62)&(np.abs(p[:,2])<.75),.19,L); L=np.where((p[:,1]>2.05)&(p[:,2]>1),.10,L); L=np.where((p[:,2]<-.8)&(p[:,1]<1.15),.20,L); return np.where((p[:,1]<1.16)&(np.abs(p[:,2]-.48)<.22),.13,L)
def akis(p,N):
    a=np.tile(np.array([0,-1,-.15]),(len(p),1)); h=(p[:,1]>1.62)&(np.abs(p[:,2])<.75); a[h]=[0,.75,-.9]; t=(p[:,1]>2.05)&(p[:,2]>1); a[t]=[0,.55,-.9]; return a
def renk(p,t):
    k=hexc('#4a0d06'); u=hexc('#7c2a04'); s=np.outer(np.ones(len(p)),k*(1-t)+u*t); h=((p[:,1]>1.62)&(np.abs(p[:,2])<.75))|((p[:,1]>2.05)&(p[:,2]>1)); s[h]=hexc('#a5300f')*(1-t)+hexc('#ff9a2a')*t; return s
print('tutam',tutam(G,Y,v,n,f,W,isim,1350,yog,boy,akis,renk,en=.024,ic=.6))
# hörgüç püskülü: ince uzun tüyler, tepeden yana ve geriye dökülür
hz=lambda p: np.where(p[:,2]>0,.34,-.49)
def akh(p,N): a=np.stack([p[:,0]*3.2,.72*ss(1.74,2.0,p[:,1])-.6,(p[:,2]-hz(p))*2.2-.55],1); return a.astype(F)
print('hörgüç',tutam(G,Y,v,n,f,W,isim,760,lambda p,N: ss(1.60,1.74,p[:,1])*(np.abs(p[:,2])<.78),lambda p:.15+.10*ss(1.7,1.98,p[:,1]),akh,lambda p,t:np.outer(np.ones(len(p)),hexc('#6e1a08')*(1-t)**1.3+hexc('#ff8a1e')*(1-(1-t)**1.3)),en=.013,ic=.6,kalk=.36,dus=.75,tohum=9,seg=2))
K=Kosum(Y,v,W,isim); O=Model(); AL='#d9a441'
K.ortu(O,G,.24,-.30,1.25,2.02,uc=None,puskul=('#c23a12',9,.12),n=34)
K.kusak(G,(0,1.26,.05),(1,0,0),(0,1,0),.8,.07,'#3a120c',ofs=.030,kenar=AL)          # kolan
g=K.kusak(G,(0,1.47,1.235),(1,0,0),(0,-.25,1),.34,.055,'#3a120c',ofs=.045,kenar=AL,n=30)    # gerdanlık
al=g[np.argmax(g[:,2])]; kure(G,(0,al[1]-.02,al[2]+.03),.075,AL,'Ruff',(.3,1,0,0),9,False,(1,1,.35)); kure(G,(0,al[1]-.02,al[2]+.055),.034,'#ff5a14','Ruff',(.1,0,1,0),8,False,(1,1,.6))
for i in (2,5,10,13): K.puskul(G,g[i]+np.array([0,-.03,0]),.13,'#c23a12',AL,.018)
K.kusak(G,(0,1.915,1.58),(1,0,0),(0,1,-.18),.3,.028,'#3a120c',ofs=.006,kal=.008,n=22,kenar=AL)  # burunsalık
K.kusak(G,(0,2.0,1.27),(1,0,0),(0,1,.12),.4,.03,'#3a120c',ofs=.010,kal=.008,n=26,kenar=AL)       # alın kayışı
for sg in (1,-1): K.serit(G,bez([(sg*.118,2.03,1.29),(sg*.112,1.975,1.42),(sg*.092,1.93,1.565)],9),.009,'#3a120c',(.5,0,0)); kure(G,(sg*.098,1.925,1.575),.022,AL,'Head',(.3,1,0,0),7,False)
kure(G,(0,2.135,1.335),.03,'#ff5a14','Head',(.1,0,1,0),7,False,(1,1.3,.6)); ust=K.isinla(np.array([[0,1.2,-.02]]),np.array([[0,1.,0]]),1.2,.0)[0][1]; print('sırt',round(float(ust),3)); K.eyer(G,ust+.085,-.02,tas='#ff7a1a',en=.19)
yaz([('Yontu',G.topla()),('Ortu',O.topla())],'bugra.glb',dict(dizgin=[.098,1.925,1.575])); print(round(time.time()-t0,1),'s')
