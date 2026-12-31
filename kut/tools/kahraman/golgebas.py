"""Yelbeğen'in Gölgesi için ağzı açık ejder başı (yerel: +z burun, s ölçek) ve üstüne oturan kemik maske."""
from arac import *
from bey import diken
RS=np.random.RandomState(4)
def _yer(H,o,R,s,kemik):
    T=lambda p:np.asarray(o,float)+R@(np.asarray(p,float)*s); E=lambda c,r,op=1,k=.016,b=0,d=None:H._ek(0,T(c),R if d is None else R@don(*d),np.asarray(r,float)*s,kemik,k*s,op,0,b); C=lambda a,b,r1,r2,sx=1.,sy=1.,k=.016,b_=0,op=1:H._ek(1,T(a),R@yoneR(np.subtract(b,a)),(np.linalg.norm(np.subtract(b,a))*s,r1*s,r2*s,sx,sy),kemik,k*s,op,0,b_); return T,E,C
def bas(H,o,R,s,kemik):
    T,E,C=_yer(H,o,R,s,kemik); E((0,.030,-.022),(.080,.070,.108),k=.03); C((0,.016,.05),(0,.000,.250),.056,.031,1.,.66,.03); E((0,.022,.252),(.030,.015,.024))
    for x in (-1,1):
        C((x*.028,.066,.110),(x*.086,.092,.012),.017,.020,k=.014); C((x*.060,.012,.095),(x*.086,-.022,-.012),.018,.026,k=.016); C((x*.070,-.030,-.020),(x*.034,-.128,.150),.030,.017,.8,1.1,.02); C((x*.034,-.128,.150),(x*.010,-.150,.205),.018,.014,k=.012); E((x*.013,.026,.272),(.0070,.0060,.012),-1,.004,1); E((x*.056,.044,.082),(.025,.016,.028),-1,.008,1)
    E((0,-.108,.090),(.030,.010,.085),d=(28,0,0),k=.014); dis=[]
    for x in (-1,1):
        for i in range(8): z=.262-.026*i; w=.026+.0035*i; b=(.062 if i==1 else .050 if i==4 else .026+.012*RS.rand()); dis.append(diken(T((x*w,-.010-.001*i,z)),R@v3(x*.10,-1,-.10+.06*(i<2)),b*s,.0082*s,n=3,yassi=.9,seg=3,egr=R@v3(0,0,-.010*s)))
        for i in range(7): u=i/6; q=v3(x*(.012+.026*u),-.132+.060*u,.206-.140*u); b=(.052 if i==1 else .024+.012*RS.rand()); dis.append(diken(T(q),R@v3(x*.08,1,.30),b*s,.0078*s,n=3,yassi=.9,seg=3,egr=R@v3(0,0,-.008*s)))
    goz=[kure(T((x*.054,.043,.080)),np.array([.0125,.0085,.0125])*s,7,5) for x in (-1,1)]; dil=tup(np.array([T(p) for p in ((0,-.066,.01),(0,-.080,.08),(.004,-.088,.15),(-.006,-.076,.215),(.004,-.056,.262))]),np.array([.020,.017,.012,.008,.002])*s,6,10,rb=np.array([.010,.008,.006,.004,.001])*s)
    return birlestir(dis),birlestir(goz),dil
def maske(H,o,R,s,kemik): # kafatası: alın, elmacık, burun köprüsü; göz ve burun boşlukları açık
    T,E,C=_yer(H,o,R,s,kemik); C((0,.036,.055),(0,.014,.262),.050,.030,1.12,.62,.03); E((0,.052,.000),(.078,.060,.086),k=.03); C((0,.092,.060),(0,.040,.200),.016,.010,k=.016)
    for x in (-1,1): C((x*.026,.078,.112),(x*.090,.106,.010),.0185,.022,k=.012); C((x*.054,.020,.110),(x*.092,.004,.000),.0165,.018,k=.014)
    E((0,-.075,.10),(.12,.085,.26),-1,.006)
    for x in (-1,1): E((x*.058,.046,.084),(.0265,.0195,.040),-1,.006,1); E((x*.013,.030,.262),(.0080,.0090,.022),-1,.004,1); E((x*.050,.012,.170),(.010,.006,.034),-1,.005,1)
    return T
