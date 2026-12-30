from temel import *
# Yaralı kaplan (V61): kurdun iskeletini kullanır, gövdesi baştan yontulur. Eyersiz, koşumsuz; çizgileri oyundaki gölgelendirici çizer (lowPeople.js · cizgi).
Y=ac('tengrik'); B='Back'; H='Head'; TR,AC,KR,PT='#b9621f','#d98a3a','#e9dfc8','#1a1210'; m1=(.86,0,0); m2=(.40,0,0)
Y.elips((0,.83,.26),(.215,.265,.27),B,TR,.08,mat=m1); Y.elips((0,.82,-.02),(.195,.225,.36),B,TR,.09,mat=m1); Y.elips((0,.87,-.28),(.172,.185,.24),B,TR,.08,mat=m1); Y.elips((0,.89,-.42),(.180,.180,.16),B,TR,.08,mat=m1); Y.elips((0,1.00,.27),(.115,.095,.16),B,TR,.08,mat=m1)
Y.tup([(0,.95,.31),(0,1.04,.41),(0,1.125,.50)],lambda t:.205-.040*t,[(0,B),(.4,'Ruff'),(1,H)],TR,n=5,k=.06,mat=m1)
# baş: yuvarlak kafatası, geniş elmacık, kalın burun kemeri, iki dolgun bıyık yastığı, iri çene, yuvarlak kulak
Y.elips((0,1.180,.570),(.150,.128,.145),H,TR,.04,mat=m1); Y.elips((.098,1.128,.605),(.070,.080,.085),H,TR,.05,mat=m1); Y.koni((0,1.196,.66),(0,1.150,.815),.062,.044,H,TR,.045,mat=m1); Y.elips((.040,1.108,.802),(.052,.044,.054),H,KR,.022,mat=m1); Y.elips((0,1.146,.853),(.033,.021,.018),H,'#b0605a',.012,mat=m2)
Y.koni((0,1.082,.62),(0,1.062,.775),.074,.052,'Jaw',KR,.03,mat=m1); Y.elips((0,1.046,.792),(.042,.030,.034),'Jaw',KR,.02,mat=m1); Y.koni((.045,1.230,.655),(.100,1.220,.672),.026,.018,H,TR,.03,mat=m1)
Y.elips((.074,1.186,.708),(.021,.013,.020),H,PT,.010,op='-'); Y.koni((0,1.074,.74),(0,1.071,.90),.0025,.004,H,PT,.007,sx=11,op='-'); Y.elips((.015,1.142,.870),(.008,.006,.007),H,PT,.005,op='-'); Y.koni((0,1.126,.866),(0,1.080,.858),.003,.003,H,PT,.007,op='-')
Y.elips((.118,1.296,.525),(.056,.056,.026),H,TR,.024,mat=m1); Y.elips((.122,1.296,.553),(.034,.036,.020),H,'#3a2a20',.012,op='-')
for on,(uz,diz,bil,ay) in dict(Front=((.86,.29),(.54,.265),(.26,.330),(.08,.335)),Hind=((.87,-.36),(.54,-.225),(.26,-.465),(.08,-.355))).items():
    o=on=='Front'; k0,k1,k2,k3=on+'*',on+'Lower*',on+'Ankle*',on+'Paw*'; x=.140
    Y.elips((x*.92,.84,uz[1]),(.098,.205,.135) if o else (.110,.215,.175),{B:.5,k0:.5},TR,.07,rot=(.15 if o else -.35,0,0),mat=m1); Y.koni((x,.76,uz[1]),(x,*diz),.112 if o else .124,.080,k0,TR,.05,mat=m1); Y.koni((x,*diz),(x,*bil),.077,.062,k1,TR,.035,mat=m1); Y.koni((x,*bil),(x,.09,ay[1]),.062,.064,k2,TR,.03,mat=m1)
    Y.elips((x,.052,ay[1]+.045),(.082,.056,.104),k3,AC,.03,mat=m1)
    for i in (-1.5,-.5,.5,1.5): Y.elips((x+i*.032,.038,ay[1]+.122-abs(i)*.010),(.022,.032,.036),k3,KR,.012,mat=m1)
kuy=[(0,.95,-.52),(0,.80,-.70),(0,.56,-.84),(0,.40,-.99),(0,.42,-1.13)]; Y.tup(kuy,lambda t:.046-.012*t,[(0,B),(.12,'Tail0'),(.5,'Tail1'),(1,'Tail2')],TR,n=12,k=.03,mat=m1)
v,f,n,C,M,A,W,isim=hazir(Y,.0100,13000)
def zemin(p,nn=None):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]; o=np.ones(len(p)); c=np.outer(o,hexc('#c06a22')); ak=np.zeros(len(p))
    if nn is not None: ak=np.maximum(ak,ss(-.15,-.62,nn[:,1])*(y>.5)*(z<.62))
    ak=np.maximum(ak,ss(.16,.07,y)*.6); ak=np.maximum(ak,ss(.70,.60,y)*(x<.115)*.8*(y>.2)); bs=(z>.52)&(y>1.0); ak=np.maximum(ak,bs*ss(1.118,1.095,y)); ak=np.maximum(ak,bs*np.exp(-(((x-.066)/.028)**2+((y-1.218)/.014)**2))*(z>.62)*.95); ak=np.maximum(ak,bs*ss(.10,.13,x)*ss(1.16,1.10,y)*.9); ak=np.maximum(ak,((z>.30)&(z<.56)&(y<1.0)&(x<.12))*ss(1.0,.9,y)*.9)
    ko=ss(.95,1.06,y)*(z<.45)*.45; c=c*(1-ko[:,None])+hexc('#7f3d12')*ko[:,None]; ak=np.clip(ak,0,1)[:,None]; return c*(1-ak)+hexc('#efe6d2')*ak
bur=(v[:,2]>.846)&(v[:,1]>1.128)&(np.abs(v[:,0])<.036); C=zemin(v,n); C[bur]=hexc('#a8565a'); goz_=(np.hypot(np.abs(v[:,0])-.073,(v[:,1]-1.186)*1.5)<.026)&(v[:,2]>.67); C[goz_]=hexc('#140d09'); C*=A[:,None]
G=Model(); G.kat(v,n,C,M,W,isim,f)
d=np.array((.55,.08,.83)); d/=np.linalg.norm(d); gz=np.array((.0725,1.186,.709)); kure(G,gz,.0150,'#17100a',H,(.1,0,0,0),9); kure(G,gz+d*.0062,.0112,'#d9972a',H,(.1,0,.22,0),9); kure(G,gz+d*.0132,.0044,'#0a0604',H,(.1,0,0,0),6); kure(G,gz+d*.0150+np.array([0,.0055,.001]),.0022,'#ffffff',H,(.1,0,.6,0),4)
for x,z,L in ((.034,.822,.026),): tupag(G,[(x,1.080,z),(x,1.080-L*.6,z+.004),(x*.95,1.080-L,z)],lambda t:.0070*(1-t)**.7+.0008,'#efe6cf',H,4,6,(.3,0,0,0))
for i in range(5):
    y0=1.118-.011*(i%3); tupag(G,[(.066,y0,.835-i*.008),(.125,y0+.010-.010*i,.830-i*.012),(.190,y0-.022-.012*i,.795-i*.016)],lambda t:.0014*(1-t)+.0003,'#f4efe2',H,5,3,(.5,0,0,0)) # bıyık
for on,z in (('Front',.335),('Hind',-.355)):
    for i in (-1.5,-.5,.5,1.5): x=.140+i*.032; dz=.150-abs(i)*.010; tupag(G,[(x,.040,z+dz),(x,.038,z+dz+.022),(x,.012,z+dz+.036)],lambda t:.008*(1-t)**.7+.0008,'#d9cdb0',on+'Paw*',4,5,(.3,0,0,0))
def yog(p,N): yel=(p[:,2]>.44)&(p[:,2]<.640)&(p[:,1]>.98)&(p[:,1]<1.17)&(np.abs(p[:,0])>.10); kar=(p[:,1]<.66)&(p[:,1]>.55)&(np.abs(p[:,0])<.13)&(np.abs(p[:,2])<.3); gog=(p[:,2]>.40)&(p[:,1]<1.02)&(p[:,1]>.68)&(N[:,2]>.35); return yel*2.4+kar*1.+gog*.9
def boy(p): return np.where((p[:,2]>.44)&(p[:,1]>.98),.082,.060)
def akis(p,N): a=np.tile(np.array([0,-.55,-1.]),(len(p),1)); k=(p[:,2]>.46)&(p[:,1]>1.0); a[k]=[0,-.55,-.8]; a[k,0]=np.sign(p[k,0])*.6; k=p[:,2]<-.55; a[k]=[0,-.8,-.6]; return a
def ucr(p): return zemin(p)*(1.0+.2*np.sin(p[:,2]*41+p[:,1]*57))[:,None]
renk=kilrenk(v,C,ucr); print('tutam',tutam(G,Y,v,n,f,W,isim,620,yog,boy,akis,renk,en=.0135,ic=.92,kalk=.10,dus=.22,yuv=.45)); UZ=len(f)
g=G.topla(); print('post',len(g['f'])); yaz([('Post',g)],'t_kaplan.glb',dict(uzak=[int(UZ*3),0],dizgin=[0,1.1,.7]))
