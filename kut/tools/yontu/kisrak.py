# Ayzıt'ın bineği: Gümüş Yeleli Kısrak. Kullanım: ortak.py
from ortak import *
Y=ac('bozat'); B='Back'; H='Head'; U,YN,AK,TY='#74717c','#9d9aa2','#d2cfd6','#5f5a6c'; m1=(.42,.5,0)
Y.elips((0,1.27,.36),(.215,.295,.34),B,YN,.1,mat=m1); Y.elips((0,1.27,-.02),(.235,.265,.46),B,YN,.1,mat=m1); Y.elips((0,1.32,-.40),(.215,.235,.30),B,YN,.1,mat=m1); Y.elips((0,1.33,-.56),(.225,.235,.22),B,YN,.1,mat=m1); Y.elips((0,1.51,.36),(.085,.085,.24),B,YN,.1,mat=m1)
Y.tup([(0,1.36,.50),(0,1.56,.70),(0,1.78,.84),(0,1.93,.95)],lambda t:.215*(1-t)+.098,[(0,B),(.25,'Ruff'),(.8,'Ruff'),(1,H)],YN,n=9,k=.05,sx=.70,mat=m1)
Y.elips((0,1.935,1.03),(.100,.115,.140),H,YN,.045,mat=m1); Y.elips((.045,1.875,1.03),(.060,.095,.090),H,YN,.05,mat=m1); Y.koni((0,1.90,1.12),(0,1.695,1.385),.083,.055,H,YN,.04,sx=.92,mat=m1); Y.elips((0,1.665,1.415),(.056,.052,.050),H,U,.03,mat=m1)
Y.koni((0,1.83,1.08),(0,1.640,1.350),.062,.036,'Jaw',YN,.035,mat=m1); Y.koni((.068,1.965,1.09),(.090,1.945,1.165),.030,.020,H,YN,.022,mat=m1)
Y.elips((.087,1.915,1.150),(.020,.018,.030),H,'#241c38',.011,op='-'); Y.elips((.036,1.672,1.447),(.010,.018,.012),H,'#3a3050',.008,op='-',rot=(0,0,.4)); Y.koni((0,1.640,1.33),(0,1.627,1.47),.007,.007,H,'#3a3050',.008,sx=5,op='-')
Y.koni((.052,2.02,.985),(.070,2.165,.985),.036,.010,H,YN,.025,sx=.8,mat=m1); Y.elips((.068,2.10,1.012),(.014,.058,.020),H,'#8d86a8',.012,op='-')
toynakli(Y,'Front',.175,(1.25,.53),(.781,.48),(.403,.56),(.1,.55),[.108,.062,.046,.036,.042],YN,U,TY,m1,(.095,.27,.165),toymat=(.2,.85,0)); toynakli(Y,'Hind',.175,(1.28,-.54),(.781,-.39),(.403,-.66),(.1,-.55),[.130,.066,.046,.035,.042],YN,U,TY,m1,(.130,.29,.215),toymat=(.2,.85,0))
Y.koni((0,1.46,-.72),(0,1.36,-.82),.050,.030,'Tail0',U,.05,mat=m1)
Y.ayrinti=lambda p,ince: .0016*np.sin(p[...,2]*25+np.sin(p[...,1]*15)*1.5)*np.sin(p[...,1]*21)*ss(.6,.9,p[...,1])
v,f,n,C,M,A,W,isim=hazir(Y,.0140,13000)
C=karis(C,ss(.80,.30,v[:,1])*.5*(v[:,1]>.15),'#5e5b68'); C=karis(C,ss(.1,-.8,n[:,1])*.35*(v[:,1]>.9),'#787584'); bk=np.sin(v[:,2]*31+np.sin(v[:,1]*27))*np.sin(v[:,1]*33+np.sin(v[:,2]*21)); ar=ss(.30,-.30,v[:,2])*ss(.92,1.08,v[:,1]); C=karis(C,ar*.75,'#5d5967'); C=karis(C,ss(.05,.55,bk)*.8*ar,'#c9c5d2'); C*=(A**1.05)[:,None]
G=Model(); G.kat(v,n,C,M,W,isim,f); K=Kosum(Y,v,W,isim)
goz(G,(.086,1.914,1.151),.0190,'#f04cb0',H,.42,(1,.05,.3),(1,1,1.25))
# yele ve kuyruk: uzun gümüş teller; kanat gibi açılır
rs=np.random.default_rng(5); boyun=bez([(0,1.60,.42),(0,1.76,.60),(0,1.95,.78),(0,2.075,.94)],40)
def tel(M_,p,d,L,g,kem,kvr,uc='#dcd8e2',dip='#716c80',yan=0,ayna=False,n=9):
    """yassı ipek tutam: d yönünde çıkar, geriye ve aşağı kıvrılır"""
    p=np.array(p,float); d=np.array(d,float); d/=np.linalg.norm(d); P=[p,p+d*L*.35+np.array([0,.05*L,0]),p+d*L*.7+np.array([yan*.3,-.02*L,0])*1.+np.array(kvr)*.4*L,p+d*L+np.array([yan,0,0])+np.array(kvr)*L]
    c=bez(P,n+1); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); yuk=np.array([.0,1,.2]); g1=np.cross(T,np.cross(yuk,T)); g1/=np.maximum(np.linalg.norm(g1,axis=1,keepdims=True),1e-6); nn=np.cross(T,g1); vv=[];no=[];cc=[];mm=[]
    for i in range(n+1):
        t=i/n; w=g*np.sin(np.pi*min(1,.16+t*.55))*(1-max(0,(t-.6)/.4)**1.6)+.0006; r=hexc(dip)*(1-t)**1.3+hexc(uc)*(1-(1-t)**1.3)
        for s_,h,q in ((-1,0,.70),(0,.35,1.05),(1,0,.82)): vv.append(c[i]+g1[i]*w*s_+nn[i]*w*h); a=nn[i]+g1[i]*s_*.8; no.append(a/np.linalg.norm(a)); cc.append(np.clip(r*q,0,1)); mm.append((.80,0,.10*max(0,t-.45),.85*t))
    f_=[]
    for i in range(n):
        for s_ in (0,1): o=i*3+s_; f_+=[[o,o+1,o+3],[o+1,o+4,o+3]]
    kd=kem if isinstance(kem,dict) else {kem:1.}; vv=np.array(vv,F); no=np.array(no,F); f_=np.array(f_,np.int32)
    for sg in ((1,-1) if ayna else (1,)):
        q=np.array([sg,1,1],F); M_.kat(vv*q,no*q,np.array(cc,F),np.array(mm,F),np.tile(np.array(list(kd.values()),F),(len(vv),1)),list(kd),f_ if sg>0 else f_[:,::-1])
for i in range(150): # boyundan dökülen yele (iki yana)
    q=rs.random(); p=boyun[int(q*39)]+np.array([0,-.012,0]); sg=1 if i%2 else -1; kd={'Ruff':1-float(ss(.6,1,q)),H:float(ss(.6,1,q))}; L=.26+.22*rs.random(); tel(G,p+np.array([sg*.012,0,-.01]),(sg*(.55+.5*rs.random()),.30+.4*rs.random(),-.55-.5*rs.random()),L,.021,kd,(sg*.05,-.62-.25*rs.random(),-.20))
for i in range(12): sg=1 if i%2 else -1; tel(G,(sg*.01*(i//4),2.06,1.0),(sg*(.12+.1*rs.random()),.25,.9),.17+.06*rs.random(),.016,H,(0,-.75,.15))   # perçem
for i in range(64): # kuyruk: tavus gibi yana ve geriye açılır
    a=(i/63*2-1); L=.86+.28*rs.random()-.22*abs(a); d=(a*1.05,.35-.45*abs(a)+.22*rs.random(),-1.0+.25*abs(a)); tel(G,(a*.028,1.42+.02*rs.random(),-.77),d,L,.034,{'Tail0':.75,'Tail1':.25},(a*.10,-.50-.25*rs.random(),-.12),n=12)
# yele kanatları: ipek tüyler (ayrı ağ, oyunda çırpar)
Kn=Model(); kol=[(.05,1.72,.52),(.30,1.94,.46),(.66,2.06,.34),(1.04,2.06,.16)]; tuykanat(Kn,kol,(-.95,.16),.92,('#918ca2','#b0acbc','#d0ccd8'),'#7d7888','#ff9fe0',uis=.45,mat=(.40,.35,0,0),geri=.55,en=.056,n=16,esik=(.66,.86),kok=.20)
ck=bez(kol,30)
for i in range(26): q=rs.random(); p=ck[int(q*29)]; a=-.6+.8*q; tel(Kn,p+np.array([0,.01,.03]),(np.cos(a)*.8,np.sin(a)*.6+.55,-.75),.45+.35*rs.random(),.020,B,(.05,-.22,-.25),dip='#8478ac')
for q in range(len(Kn.p) if hasattr(Kn,'p') else 0): pass
O=Model(); AL='#d8cfe8'; DE='#6a3f86'
K.ortu(O,G,.25,-.31,1.27,1.98,puskul=('#e79ad6',8,.11),n=34,R=.7); K.kusak(G,(0,1.28,.04),(1,0,0),(0,1,0),.7,.06,DE,ofs=.030,kenar=AL)
g=K.kusak(G,(0,1.42,.62),(1,0,0),(0,-.55,.83),.45,.055,DE,ofs=.022,kenar=AL,n=30); al=g[np.argmax(g[:,2])]
hil=np.linspace(-2.35,2.35,16)-np.pi/2; tupag(G,[(np.cos(a)*.060,al[1]-.01+np.sin(a)*.060,al[2]+.022) for a in hil],lambda t:.017*np.sin(np.pi*t)**.7+.002,'#fff4d8','Ruff',20,6,(.2,.9,.35,0),ayna=False); kure(G,(0,al[1]+.012,al[2]+.026),.020,'#ffb8ee','Ruff',(.1,0,1,0),7,False)
for i in (3,6,9,12): K.puskul(G,g[i]+np.array([0,-.028,0]),.11,'#e79ad6',AL,.013)
K.kusak(G,(0,1.745,1.275),(1,0,0),(0,.86,.52),.24,.022,DE,ofs=.005,kal=.006,n=20,kenar=AL); K.kusak(G,(0,1.955,1.045),(1,0,0),(0,1,.35),.25,.022,DE,ofs=.007,kal=.006,n=18,kenar=AL,ac=(-.3,np.pi+.3))
for sg in (1,-1): K.serit(G,bez([(sg*.113,1.925,1.04),(sg*.106,1.83,1.14),(sg*.070,1.725,1.285)],8),.008,DE,(.5,0,0)); kure(G,(sg*.070,1.720,1.288),.018,AL,H,(.3,1,0,0),7,False)
# alında ay
tupag(G,[(np.cos(a)*.040,2.0+np.sin(a)*.040,1.135-np.sin(a)*.030) for a in hil],lambda t:.011*np.sin(np.pi*t)**.7+.0015,'#fff4d8',H,18,6,(.2,.6,.75,0),ayna=False)
u=ust(K,-.02); print('sırt',round(u,3)); K.eyer(G,u+.070,-.02,deri='#4a2a62',ust='#7d4a9c',altin=AL,tas='#ffb8ee',en=.18)
bitir('kisrak',[('Yontu',G.topla()),('Ortu',O.topla()),('Kanat',Kn.topla())],dizgin=[.070,1.720,1.288],kanat=[.05,1.70,.50])
