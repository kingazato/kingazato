from temel import *
Y=ac('tengrik'); B='Back'; H='Head'; KY,YN,AC,PT='#262a33','#3f444e','#a3a7ae','#12141a'; m1=(.88,0,0); m2=(.40,0,0)
Y.elips((0,.83,.24),(.170,.245,.235),B,YN,.08,mat=m1); Y.elips((0,.86,-.02),(.160,.200,.32),B,YN,.08,mat=m1); Y.elips((0,.90,-.28),(.128,.150,.22),B,YN,.08,mat=m1); Y.elips((0,.90,-.41),(.140,.158,.15),B,YN,.08,mat=m1)
Y.tup([(0,.95,.31),(0,1.05,.41),(0,1.15,.50)],lambda t:.168-.052*t,[(0,B),(.4,'Ruff'),(1,H)],YN,n=5,k=.05,mat=m1)
# baş: geniş alın, kalkık yanak, uzun burun, dik kulak
Y.elips((0,1.190,.56),(.108,.096,.128),H,YN,.04,mat=m1); Y.elips((.080,1.146,.565),(.056,.066,.080),H,YN,.05,mat=m1); Y.koni((0,1.166,.63),(0,1.128,.815),.078,.049,H,YN,.045,mat=m1); Y.elips((0,1.146,.852),(.035,.028,.026),H,PT,.016,mat=m2)
Y.koni((0,1.106,.61),(0,1.082,.790),.054,.034,'Jaw',AC,.03,mat=m1); Y.koni((.038,1.236,.620),(.086,1.226,.686),.026,.018,H,KY,.02,mat=m1)
Y.elips((.073,1.198,.684),(.020,.015,.024),H,PT,.010,op='-'); Y.koni((0,1.100,.70),(0,1.096,.90),.0045,.006,H,PT,.009,sx=8,op='-'); Y.elips((.014,1.150,.876),(.007,.008,.008),H,PT,.005,op='-')
Y.koni((.068,1.245,.530),(.104,1.392,.505),.064,.012,H,KY,.03,sx=.82,mat=m1); Y.elips((.092,1.315,.556),(.028,.060,.024),H,'#6f676f',.014,op='-',rot=(-.15,0,-.22))
for on,(uz,diz,bil,ay) in dict(Front=((.86,.29),(.54,.265),(.26,.330),(.08,.335)),Hind=((.87,-.36),(.54,-.225),(.26,-.465),(.08,-.355))).items():
    o=on=='Front'; k0,k1,k2,k3=on+'*',on+'Lower*',on+'Ankle*',on+'Paw*'; x=.132
    Y.elips((x*.9,.86,uz[1]),(.075,.19,.115) if o else (.092,.205,.155),{B:.5,k0:.5},YN,.07,rot=(.15 if o else -.35,0,0),mat=m1); Y.koni((x,.78,uz[1]),(x,*diz),.082 if o else .098,.054,k0,YN,.05,mat=m1); Y.koni((x,*diz),(x,*bil),.051,.036,k1,YN,.03,mat=m1); Y.koni((x,*bil),(x,.10,ay[1]-.01),.036,.036,k2,AC,.02,mat=m1); Y.elips((x,.050,ay[1]+.045),(.053,.046,.075),k3,AC,.03,mat=m1)
    for i in (-1,1): Y.elips((x+i*.018,.035,ay[1]+.095),(.021,.028,.034),k3,AC,.012,mat=m1); Y.elips((x+i*.045,.033,ay[1]+.07),(.018,.026,.03),k3,AC,.012,mat=m1)
kuy=[(0,.93,-.50),(0,.86,-.66),(0,.73,-.80),(0,.58,-.92)]; Y.tup(kuy,lambda t:.060*(1-t)+.018,[(0,B),(.15,'Tail0'),(.55,'Tail1'),(1,'Tail2')],KY,n=7,k=.03,mat=m1)
v,f,n,C,M,A,W,isim=hazir(Y,.0112,8600)
yuz=(v[:,2]>.60)&(v[:,1]>1.02); C=karis(C,ss(.05,-.5,n[:,1])*.85*(v[:,1]>.6)*(v[:,2]<.5),AC); C=karis(C,ss(.95,1.05,v[:,1])*ss(.4,.2,v[:,2])*.7,KY); C=karis(C,yuz*ss(1.165,1.115,v[:,1])*.9,AC); C=karis(C,yuz*ss(.05,.028,np.abs(v[:,0]))*ss(1.13,1.16,v[:,1])*ss(.90,.84,v[:,2])*.75,KY); C=karis(C,ss(.55,.30,v[:,1])*.38,AC); C*=(A**1.05)[:,None]
G=Model(); G.kat(v,n,C,M,W,isim,f); K=Kosum(Y,v,W,isim)
d=np.array((1,.10,.62)); d/=np.linalg.norm(d); gz=np.array((.0725,1.199,.683)); kure(G,gz,.0168,PT,H,(.1,0,0,0),9); kure(G,gz+d*.0075,.0118,'#49c8ff',H,(.1,0,.75,0),8); kure(G,gz+d*.0145,.0045,'#04121c',H,(.1,0,0,0),6)
for z,x,L in ((.812,.034,.024),): tupag(G,[(x,1.106,z),(x,1.106-L*.6,z+.003),(x*.95,1.106-L,z-.002)],lambda t:.0058*(1-t)**.7+.0008,'#e6dfcd',H,4,5,(.3,0,0,0)) # ağız kapalı: yalnız köpek dişi
for on,z in (('Front',.335),('Hind',-.355)):
    for i,dz in ((-1.6,.085),(-.6,.115),(.6,.115),(1.6,.085)): x=.132+i*.028; tupag(G,[(x,.035,z+dz),(x,.036,z+dz+.022),(x+i*.003,.008,z+dz+.042)],lambda t:.009*(1-t)**.7+.0008,'#191a20',on+'Paw*',4,5,(.25,.1,0,0))
def yog(p,N):
    a=np.ones(len(p)); a[p[:,1]<.32]=0; yz=(p[:,2]>.625)&(p[:,1]>1.02); a[yz]=0; a[(p[:,1]<.55)&(p[:,1]>=.32)]=.45; a[(np.abs(p[:,2])<.20)&(p[:,1]>.98)]=0.0; a[np.minimum(np.hypot(p[:,1]-.875,p[:,2]-.345-.05),np.hypot(p[:,1]-.90,p[:,2]+.40-.05))*(1+9*(np.abs(p[:,0])<.07))<.10]*=.25; a[(p[:,2]>.22)&(p[:,2]<.62)&(p[:,1]>.7)]=1.9; a[p[:,2]<-.52]=2.6; a[(p[:,1]>1.27)&(p[:,2]>.45)]=0; return a
def boy(p):
    L=np.full(len(p),.100); L[p[:,1]<.55]=.060; L[(p[:,2]>.2)&(p[:,1]>.72)]=.108; L[(p[:,2]>.46)&(p[:,1]>1.05)]=.098; L[p[:,2]<-.52]=.17; return L
def akis(p,N):
    a=np.tile(np.array([0,-.75,-.8]),(len(p),1)); a[p[:,1]>.98]=[0,-.1,-1]; a[p[:,2]<-.52]=[0,-.85,-.55]; k=(p[:,2]>.46)&(p[:,1]>1.05); a[k]=[0,-.35,-1]; a[k,0]=np.sign(p[k,0])*.85; return a
def ucr(p):
    ak=np.clip(ss(.86,.70,p[:,1])*(p[:,2]>-.5)+ss(.36,.52,p[:,2])*ss(1.02,.90,p[:,1]),0,1)[:,None]; g_=.70+.6*(np.sin(p[:,2]*37+p[:,1]*51)*.5+.5)[:,None]; o=np.ones(len(p)); return (np.outer(o,hexc('#5d6470'))*(1-ak)+np.outer(o,hexc('#9b9fa8'))*ak)*g_
renk=kilrenk(v,C,ucr)
print('tutam',tutam(G,Y,v,n,f,W,isim,1500,yog,boy,akis,renk,en=.0165,ic=.92,kalk=.18,dus=.33,yuv=.45)); UZ=len(f)+int((sum(len(x) for x in G.f)-len(f))*.55)
# omuz ve but tamgaları: parlayan gök sarmalı (yüzeyde)
R=Model(); O=Model(); AL='#9fc4d8'; DE='#1a2438'; TAS='#49c8ff'
def tamga(cy,cz,r,kemik,ofs=.050):
    for sg in (1,-1):
        P=[]
        for t in np.linspace(0,1,24): a=-.6+t*7.4; q=r*(1-.80*t); P.append(K.isinla(np.array([[0,cy+np.sin(a)*q,cz+np.cos(a)*q*.85]]),np.array([[sg*1.,0,0]]),.42,ofs)[0])
        kd={k.replace('*','L' if sg>0 else 'R'):w for k,w in kemik.items()}; tupag(R,P,lambda t:.0105*(1-.55*t),TAS,kd,34,5,(.2,0,.95,0),ayna=False)
tamga(.875,.345,.088,{B:.55,'Front*':.45}); tamga(.900,-.400,.090,{B:.55,'Hind*':.45})
K.ortu(O,R,.10,-.33,.85,2.0,puskul=('#3f7fa8',6,.065),n=26,R=.6); K.kusak(R,(0,.86,.05),(1,0,0),(0,1,0),.5,.045,DE,ofs=.024,kenar=AL)
K.kusak(R,(0,1.128,.728),(1,0,0),(0,1,-.12),.2,.019,DE,ofs=.005,kal=.006,n=18,kenar=AL)
for sg in (1,-1): K.serit(R,bez([(sg*.134,1.165,.550),(sg*.112,1.132,.630),(sg*.074,1.115,.728)],8),.008,DE,(.5,0,0))
rozet(R,(.138,1.160,.552),(1,.05,.15),(0,1,0),.030,H,DE,AL,TAS,.8,14); halka(R,(.075,1.092,.738),(0,1,-.2),(.25,.1,1),.018,.0045,AL,H); rozet(R,(0,1.272,.640),(0,.75,.66),(0,.66,-.75),.026,H,DE,AL,TAS,.9,14,False,oval=.8)
u=ust(K,-.10); print('sırt',round(u,3)); K.eyer(R,u+.062,-.10,deri='#141a28',ust='#2a3a58',altin=AL,tas=TAS,en=.15,on=.20,arka=.19,h=.14)
bitirt('kurt',G,R,O,UZ,3600,dizgin=[.077,1.092,.744],oturma=-.10)
