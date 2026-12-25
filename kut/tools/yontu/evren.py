# Alaz Han'ın bineği: Evren (ateş ejderi). Kullanım: ortak.py
from ortak import *
Y=ac('bozayi'); B='Back'; H='Head'; UST,YAN,KAR,TIR='#22100d','#4d160c','#a83c10','#140b0a'; p1=(.5,.12,0); p2=(.42,.18,0)
Y.elips((0,1.0,.40),(.265,.34,.36),B,YAN,.1,mat=p1); Y.elips((0,1.03,-.02),(.245,.30,.50),B,YAN,.1,mat=p1); Y.elips((0,1.05,-.42),(.19,.235,.32),B,YAN,.1,mat=p1); Y.elips((0,1.03,-.56),(.195,.235,.22),B,YAN,.1,mat=p1); Y.koni((0,.86,.46),(0,1.02,.70),.12,.13,B,YAN,.12,mat=p1)
for z,h in ((.35,.02),(-.45,.02)): pass
boyun=[(0,1.12,.50),(0,1.26,.80),(0,1.56,1.00),(0,1.90,1.02),(0,2.08,1.16)]
Y.tup(boyun,lambda t:.215*(1-t)**1.3+.098,[(0,B),(.3,'Ruff'),(.75,'Ruff'),(1,H)],YAN,n=10,k=.05,sx=.86,mat=p1)
# baş
Y.elips((0,2.10,1.26),(.118,.10,.17),H,YAN,.05,mat=p1); Y.koni((0,2.085,1.34),(0,2.0,1.70),.092,.060,H,UST,.045,sx=1.05,mat=p2); Y.elips((0,2.025,1.735),(.062,.045,.05),H,UST,.03,mat=p2); Y.elips((.032,2.052,1.735),(.026,.024,.034),H,UST,.018,mat=p2)
Y.koni((.055,2.165,1.20),(.092,2.155,1.42),.038,.026,H,TIR,.025,mat=p2); Y.elips((.092,2.045,1.30),(.05,.065,.11),H,YAN,.04,mat=p1)
Y.koni((0,1.995,1.24),(0,1.865,1.60),.072,.040,'Jaw',UST,.035,sx=1.12,mat=p2); Y.elips((0,1.855,1.625),(.045,.03,.045),'Jaw',UST,.025,mat=p2)
Y.elips((.098,2.115,1.375),(.028,.020,.036),H,TIR,.014,op='-'); Y.elips((.036,2.048,1.768),(.010,.014,.016),H,TIR,.01,op='-'); Y.koni((0,2.03,1.36),(0,1.945,1.80),.02,.045,H,TIR,.03,sx=2.2,op='-')
Y.koni((0,1.99,1.36),(0,1.915,1.58),.035,.024,'Jaw','#c2410c',.02,sx=1.2,mat=(.3,0,.9)) # dil, boğaz ateşi
for on,(uz,diz,bil,ay) in dict(Front=((.96,.48),(.56,.45),(.30,.55),(.09,.55)),Hind=((.96,-.50),(.56,-.35),(.30,-.62),(.09,-.50))).items():
    o=on=='Front'; k0,k1,k2,k3=on+'*',on+'Lower*',on+'Ankle*',on+'Paw*'
    Y.elips((.185 if o else .175,1.0,uz[1]),(.115,.25,.17) if o else (.135,.285,.23),{B:.5,k0:.5},YAN,.09,rot=(.2 if o else -.35,0,0),mat=p1); Y.koni((.235,.90,uz[1]),(.25,*diz),.125 if o else .14,.080,k0,YAN,.07,mat=p1)
    Y.koni((.25,*diz),(.25,*bil),.078,.054,k1,UST,.045,mat=p2); Y.elips((.25,diz[0],diz[1]+(-.03 if o else .04)),(.06,.075,.06),{k0:.5,k1:.5},UST,.04,mat=p2); Y.koni((.25,*bil),(.245,.12,ay[1]),.052,.060,k2,UST,.04,mat=p2); Y.elips((.245,.075,ay[1]+.04),(.085,.06,.10),k3,UST,.04,mat=p2)
    for i in (-1,0,1): Y.koni((.245+i*.045,.075,ay[1]+.07),(.245+i*.068,.045,ay[1]+.185-abs(i)*.02),.040,.030,k3,UST,.022,mat=p2)
kuy=[(0,1.06,-.62),(0,.99,-1.0),(0,.80,-1.42),(0,.62,-1.88),(0,.60,-2.32),(0,.80,-2.72)]
Y.tup(kuy,lambda t:.19*(1-t)**1.15+.02,[(0,B),(.12,'Tail0'),(.4,'Tail1'),(.8,'Tail2')],lambda t:YAN if t<.6 else UST,n=16,k=.04,mat=p1)
def ayr(p,ince):
    d=.0035*np.sin(p[...,2]*24+np.sin(p[...,1]*13)*1.4)*np.sin(p[...,1]*19)*ss(.5,.8,p[...,1])
    d+=-.012*np.exp(-((np.abs(p[...,0])-.10)/.035)**2)*ss(1.2,1.3,p[...,1])*0
    return d
Y.ayrinti=ayr
v,f,n,C,M,A,W,isim=hazir(Y,.0155,15000)
top=ss(.1,.85,n[:,1]); alt=ss(-.15,-.8,n[:,1]); spine=np.concatenate([bez(kuy,40)[::-1],[[0,1.05,z] for z in np.linspace(-.6,.45,20)],bez(boyun,30)]); D=np.linalg.norm((v[:,None]-spine[None]),axis=2); si=D.argmin(1); govde=ss(.16,.10,np.abs(v[:,0]))*0+1
goz_=(v[:,2]>1.15)&(v[:,1]>1.85); bacak=(v[:,1]<.78)&(np.abs(v[:,0])>.12)&(np.abs(v[:,2])<.95)
C=karis(C,top*.75*~bacak,UST); kr=alt*(~bacak)*(~goz_)*ss(.17,.10,np.abs(v[:,0])); on_=(v[:,2]>.55)&(v[:,2]<1.25)&~goz_; kr=np.maximum(kr,on_*ss(.25,.75,n[:,2]*.75-n[:,1]*.75)*ss(.14,.07,np.abs(v[:,0])))
band=.62+.38*np.abs(np.sin((v[:,2]*.7+v[:,1]*.9)*34)); C=karis(C,kr,'#e0701a')*np.where(kr>.05,1-(1-band)*kr,1)[:,None]; M[:,2]=np.maximum(M[:,2],kr*.42*band); C*=(A**1.1)[:,None]
G=Model(); G.kat(v,n,C,M,W,isim,f); K=Kosum(Y,v,W,isim)
goz(G,(.091,2.117,1.376),.022,'#ff9408',H,.6,(1,.1,.25))
KEM=lambda t:'#1a0d0a' if t<.55 else '#7a200a' if t<.8 else '#ff7a1a'; km=lambda t:(.35,.35,0 if t<.7 else .75,0)
tupag(G,[(.07,2.16,1.16),(.13,2.30,1.0),(.20,2.36,.80),(.235,2.50,.62)],lambda t:.045*(1-t)**.8+.002,KEM,H,18,9,km,sekil=lambda t,a:.08*np.sin(t*70))
tupag(G,[(.105,2.08,1.16),(.18,2.12,1.02),(.24,2.10,.90)],lambda t:.026*(1-t)**.8+.002,KEM,H,9,7,km); tupag(G,[(.10,1.99,1.24),(.16,1.95,1.12),(.20,1.93,1.03)],lambda t:.02*(1-t)**.8+.002,KEM,H,8,6,km); tupag(G,[(0,2.06,1.66),(0,2.13,1.66),(0,2.18,1.62)],lambda t:.022*(1-t)**.8+.002,KEM,H,7,6,km,ayna=False)
# dişler
for z,x,L in ((1.705,.038,.062),(1.66,.052,.045),(1.60,.058,.04),(1.54,.064,.036),(1.48,.068,.03)): y=2.0+(1.70-z)*.24-.008; tupag(G,[(x,y+.02,z),(x*1.03,y-L*.5,z+.006),(x*.98,y-L,z-.002)],lambda t:.0085*(1-t)**.7+.001,'#f0dfb8',H,4,5,(.3,0,0,0))
for z,x,L in ((1.62,.034,.055),(1.56,.045,.035),(1.50,.052,.032)): y=1.885+(1.60-z)*.34; tupag(G,[(x,y,z),(x,y+L*.6,z+.004),(x*.97,y+L,z)],lambda t:.008*(1-t)**.7+.001,'#f0dfb8','Jaw',4,5,(.3,0,0,0))
# pençeler
for on,z in (('Front',.55),('Hind',-.50)):
    for i in (-1,0,1): x=.245+i*.068; z1=z+.185-abs(i)*.02; tupag(G,[(x,.05,z1),(x+i*.012,.055,z1+.045),(x+i*.018,.012,z1+.085)],lambda t:.022*(1-t)**.7+.001,'#1c1210',on+'.Paw*' if 0 else on+'Paw*',6,6,(.25,.3,0,0))
# sırt dikenleri (eyer yeri boş)
def dik(q,L,g,kem,geri=.65):
    q=np.array(q,float); T=np.array([0,1,-geri]); T/=np.linalg.norm(T); P=[q-T*.03,q+T*L*.5+np.array([0,.02*L,0]),q+T*L+np.array([0,-.10*L,-.12*L])]; tupag(G,P,lambda t:g*(1-t)**.85+.001,KEM,kem,8,6,km,oval=.45 if 0 else 1,ayna=False)
bb=bez(boyun,16)
for i in range(3,15): p=bb[i]; q=K.isinla(p[None].astype(F),np.array([[0,.55,-.84]],F),.5,-.005)[0]; t=i/15; dik(q,.15-.05*abs(t-.5),.022,{'Ruff':1-float(ss(.6,1,t)),H:float(ss(.6,1,t))},1.3)
for z in (-.42,-.54,-.66): dik((0,ust(K,z),z),.17,.026,B,.8)
kk=bez(kuy,26)
for i in range(3,25): t=i/25; q=kk[i]+np.array([0,.19*(1-t)**1.15+.01,0]); dik(q,.17*(1-t)+.05,.024*(1-t)+.007,{'Tail0':1-float(ss(.15,.45,t)),'Tail1':float(ss(.15,.45,t))*(1-float(ss(.45,.85,t))),'Tail2':float(ss(.45,.85,t))},1.1)
for sg in (0,): tupag(G,[(0,.80,-2.70),(.09,.98,-2.86),(.05,1.18,-3.08)],lambda t:.034*(1-t)**.7+.001,KEM,'Tail2',9,7,km); tupag(G,[(0,.80,-2.70),(0,.86,-2.92),(0,1.02,-3.2)],lambda t:.036*(1-t)**.7+.001,KEM,'Tail2',9,7,km,ayna=False)
# sakal ve yele: alev tüyleri
def yog(p,N): return ((p[:,2]>1.02)&(p[:,1]>1.80)&(p[:,1]<2.02)&(N[:,1]<-.2)&(p[:,2]<1.62))*1.4+((p[:,2]>1.0)&(p[:,2]<1.22)&(p[:,1]>1.95)&(np.abs(p[:,0])>.05))*1.2
def akis(p,N): a=np.tile(np.array([0,-.6,-.8]),(len(p),1)); return a
def renk(p,t): return np.outer(np.ones(len(p)),hexc('#5a1208')*(1-t)+hexc('#ff8a1e')*t)
print('tutam',tutam(G,Y,v,n,f,W,isim,110,yog,lambda p:np.full(len(p),.15),akis,renk,en=.02,ic=.7))
# koşum
O=Model(); AL='#c9802e'; DE='#2a0f0a'
K.ortu(O,G,.30,-.30,1.0,1.95,puskul=('#e0701a',7,.10),n=32); K.kusak(G,(0,1.02,.10),(1,0,0),(0,1,0),.8,.065,DE,ofs=.030,kenar=AL)
g=K.kusak(G,(0,1.30,.83),(1,0,0),(0,-.62,.78),.42,.06,DE,ofs=.02,kenar=AL,n=30); al=g[np.argmax(g[:,2])]; kure(G,(0,al[1],al[2]+.02),.07,AL,'Ruff',(.3,1,0,0),9,False,(1,1,.4)); kure(G,(0,al[1],al[2]+.05),.034,'#ff6a10','Ruff',(.1,0,1,0),8,False,(1,1.2,.6))
g2=K.kusak(G,(0,1.96,1.52),(1,0,0),(0,1,-.12),.3,.026,DE,ofs=.008,kal=.008,n=22,kenar=AL)
for sg in (1,-1): K.serit(G,bez([(sg*.12,2.06,1.16),(sg*.150,2.02,1.30),(sg*.098,1.965,1.50)],9),.009,DE,(.5,0,0)); kure(G,(sg*.094,1.96,1.52),.022,AL,H,(.3,1,0,0),7,False)
u=ust(K,-.02); print('sırt',round(u,3)); K.eyer(G,u+.075,-.02,deri='#2a0f0a',ust='#5a160c',altin=AL,tas='#ff6a10',en=.18)
# kanat (sağ taraf; sol aynası): kol, parmaklar, zar
Kn=Model(); P0=np.array([.13,1.24,-.26]); dir_=P0; kol=[P0,(.42,1.62,-.42),(.86,1.92,-.30)]; bil=np.array([.86,1.92,-.30]); uc=[(1.72,2.42,-.52),(1.92,1.98,-.92),(1.72,1.56,-1.24),(1.24,1.26,-1.36),(.62,1.08,-1.12)]
KZ=lambda t:'#1c0e0b' if t<.8 else '#8a260a'; one=B
tupag(Kn,kol,lambda t:.062*(1-t)+.034,'#22100d',one,12,8,p2+(0,),ayna=False); tupag(Kn,[bil,(.90,2.06,-.24),(.96,2.20,-.26)],lambda t:.03*(1-t)**.7+.001,KEM,one,7,6,km,ayna=False)
par=[]
for i,q in enumerate(uc):
    q=np.array(q); kk_=bil if i<4 else np.array([.42,1.62,-.42]); mid=(kk_+q)/2+np.array([.0,.17-.05*i,.04]); L=bez([kk_,mid,q],12); par.append(L); tupag(Kn,[kk_,mid,q],lambda t:.026*(1-t)+.006,KZ,one,14,6,p2+(0,),ayna=False)
par.append(bez([np.array([.13,1.20,-.30]),(.18,1.14,-.62),(.22,1.02,-.92)],12)) # gövdeye bağlanan kenar
def zar(A_,B_,n=9,sark=.16):
    m=len(A_); P=np.zeros((m,n+1,3))
    for j in range(n+1): u=j/n; P[:,j]=A_*(1-u)+B_*u
    t=np.linspace(0,1,m)[:,None]; u=np.linspace(0,1,n+1)[None]; k=np.sin(u*np.pi); kok=(A_[0]+B_[0])/2; P-= (P-kok)*(k*t**3*.24)[...,None]; P[...,1]-=k*t*.05; P[...,2]+=k*t*.05
    vv=P.reshape(-1,3).astype(F); du=np.gradient(P,axis=0).reshape(-1,3); dv=np.gradient(P,axis=1).reshape(-1,3); no=np.cross(du,dv); no/=np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-9); f_=[]
    for a in range(m-1):
        for b in range(n): q=a*(n+1)+b; f_+=[[q,q+1,q+n+1],[q+1,q+n+2,q+n+1]]
    tt=np.repeat(t[:,0],n+1); kk2=np.tile(k[0],m); ate=np.clip(tt**2.2*(.45+.75*kk2),0,1); c=np.outer(1-ate,hexc('#3a0d07'))+np.outer(ate,hexc('#ff6a12')); mm=np.stack([np.full(len(vv),.6),np.zeros(len(vv)),.10+ate*.62,np.zeros(len(vv))],1).astype(F); Kn.kat(vv,no.astype(F),c.astype(F),mm,np.ones((len(vv),1),F),[one],np.array(f_,np.int32))
for i in range(len(par)-1): zar(par[i],par[i+1])
bitir('evren',[('Yontu',G.topla()),('Ortu',O.topla()),('Kanat',Kn.topla())],dizgin=[.094,1.96,1.52],kanat=[.13,1.24,-.26])
