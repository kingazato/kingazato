"""Dev başı ve tepe yelesi: Yelbeğen (yutan) ve Çoyun Kulak ortak kullanır."""
from arac import *
r_=np.random.RandomState(60)
def bas(H,o,R,s,ke,agz=.0,tek=0,kulak=True):
    """dev başı (yerel: +z burun yönü, +y yukarı): alçak alın, kalın kaş, basık burun, öne taşan alt çene"""
    T=lambda p:np.asarray(o,float)+R@(np.asarray(p,float)*s)
    def E(c,r,d=(0,0,0),**k): H._ek(0,T(c),R@don(*d),np.asarray(r)*s,ke,k.get('k',.022)*s,k.get('op',1),0,k.get('b',0))
    def C(a,b,r1,r2,sx=1.,sy=1.,k=.02,b_=0,op=1): H._ek(1,T(a),R@yoneR(np.subtract(b,a)),(np.linalg.norm(np.subtract(b,a))*s,r1*s,r2*s,sx,sy),ke,k*s,op,0,b_)
    E((0,.055,-.030),(.100,.092,.118),k=.03); E((0,-.010,.035),(.090,.080,.090),k=.035)                      # kafatası, yüz
    for x in (-1,1):
        C((x*.012,.062,.098),(x*.082,.048,.062),.030,.026,k=.018); C((x*.082,.048,.062),(x*.098,.040,.010),.024,.018,k=.02)     # kaş kemeri
        E((x*.066,-.012,.072),(.032,.028,.032),k=.02); E((x*.082,-.078,.020),(.034,.046,.050),k=.03)                       # elmacık, çene köşesi
        E((x*.022,-.008,.128),(.0185,.0165,.022),k=.012); E((x*.021,-.013,.147),(.0085,.0075,.012),op=-1,k=.006,b=2)            # burun kanadı, deliği
        if kulak: C((x*.092,.018,-.020),(x*.158,.060,-.060),.026,.008,.55,1.25,k=.016); E((x*.122,.036,-.030),(.022,.022,.010),(0,-x*50,x*20),op=-1,k=.010)  # kulak
        E((x*.046,.030,.100),(.026,.018,.028),op=-1,k=.010,b=2)                                             # göz çukuru
        C((x*.030,-.020,.122),(x*.074,-.066,.080),.012,.010,k=.014)                                            # burun-ağız kıvrımı
    E((0,.012,.118),(.022,.036,.026),k=.02); a=agz
    C((0,-.040,.090),(0,-.046,.118),.054,.046,1.20,.42,k=.02)                                                # üst dudak
    C((0,-.085-.03*a,-.005),(0,-.118-.05*a,.100),.076,.052,1.18,.60,k=.026); E((0,-.122-.05*a,.128),(.060,.026,.026),k=.02); E((0,-.150-.05*a,.100),(.040,.026,.034),k=.02)      # alt çene, dudak, çene ucu
    E((0,-.076-.02*a,.106),(.060,.022+.014*a,.062),op=-1,k=.012,b=1); E((0,-.080-.02*a,.050),(.050,.020+.010*a,.060),op=-1,k=.012,b=1)                                    # ağız boşluğu
    dis=[]; al=-.108-.04*a
    for x in (-1,1):
        dis.append(boynuz([T((x*.046,al,.128)),T((x*.054,al+.040,.146)),T((x*.052,al+.082,.142)),T((x*.046,al+.108,.130))],np.array([.0135,.0120,.0075,.0006])*s,6,6))              # alt azı: yukarı kıvrık
        for i,(q,h) in enumerate(((.010,.022),(.027,.026))): dis.append(tutam(T((x*q,al+.004,.146-.004*i)),R@v3(x*.06,1,.12),h*s,.0085*s,0,2,kal=.9))
        for i,(q,h) in enumerate(((.012,.024),(.030,.030),(.047,.022))): dis.append(tutam(T((x*q,-.052,.140-.010*i)),R@v3(x*.05,-1,.10),h*s,.0085*s,0,2,kal=.9))
    goz=[kure(T((x*.045,.027,.092)),np.array([.0165,.0125,.0150])*s,8,6) for x in (-1,1)]
    return birlestir(dis),birlestir(goz),T
def sac(T,R,s,n,boy,ust=(0,.13,-.06),yay=.06): # tepe yelesi
    L=[]
    for i in range(n):
        t=(i+.5)/n; x=(r_.rand()-.5)*yay; p=T((x,ust[1]+.012-.09*t**1.5,.060-.20*t)); L.append(tutam(p,R@nrm(v3(x*7,1.0-.7*t,-.35-.9*t)),boy*s*(.75+.5*r_.rand()),.017*s,.35,5,egr=R@v3(x*.5,0,-.05*s),kal=.35))
    return birlestir(L)
