"""Gök Diken (Demir'in bineği), yeni görünüş denemesi: gök demirinden doğmuş ayı. Koyu çelik mavisi kürkün arasından buz mavisi billur dikenler çıkar; omuz ve sağrısında tamgalar ışır. Yüzünde mavi çelik maske, koşumu lacivert kösele ve gümüş.
Renkler eski modelinki (koyu camgöbeği kürk, camgöbeği billur, lacivert, gümüş)."""
from bozayi2 import *
TON2=(('y',.62,.28,'#071418',.85),('n',-.2,-.9,'#1d474c',.4),('y',1.20,1.48,'#225a5e',.6,('z',.75,.55)),('z',1.12,1.28,'#2a5c60',.7,('y',1.0,1.06)),('z',1.415,1.432,'#05090b',1.,('y',1.17,1.19)))
PAR=[('ors',.99,.56,.0001,'#35e6da',0.,.2),('demir',.98,-.56,.0001,'#35e6da',0.,.2)][:0]
PAR=[('ors',1.02,-.60,.135,'#2fdccf',.95,.16)]
DON=dict(sac=1.0,renk='#12343a',dal=.10,par=.78,ton=TON2); KUR=dict(renk='#153c42',dal=.16,ac=1.7,acek=.02,kok=.34,ucr='#57a7a6',ucp=.42,tel=9.,ton=TON2,parla=PAR)
LAC=dict(renk='#1a2c58',renk2='#080f22',iplik='#aeb6c4',camr='#0c1018'); DER=dict(renk='#1c2740',renk2='#080c16'); KDER=dict(renk='#141b2e',renk2='#05070d'); MAV=dict(taban='celik',renk='#4a5e78',kt='gumus'); KOY=dict(taban='celik',renk='#2c3a50',kt='gumus'); PUS=dict(dip='#071418',renk='#1c5a5c',uc='#7fd0cc'); ISI=('#62e8e0','#0c7f86')
def kur():
    K=ayikur('gokdiken2',67,DON,KUR,dict(ic='#7dfff4',dis='#0d8f8a',guc=.9,ir=.86,kap='#04090b',pence='#101a20'),alinw=(.085,.135,.128,.100,.050)); dis_(K); M=K.M; rs=K.rs
    y=kosum(K,dict(DER=DER,KDER=KDER,DEM=MAV,TUN=KOY,KIZ=LAC,PUS=PUS,KUR=KUR,am='ors',kt='gumus',mr='gumus',mine='#10203e',isi=ISI,guc=.42,zmat='gumus',omuz=(MAV,KOY,MAV),alin=MAV,alinw=[.085,.135,.128,.100,.050,.056,.026]))
    # billur dikenler: kamburda, omuzda, sağrıda, ense boyunca
    L=[]; X=K.X
    def yer(x,yy,z,d,b,r): q=K.yuz_(np.array([[x,yy,z]]),nrm(np.asarray(d,float)))[0]; L.append(kristal(q-nrm(np.asarray(d,float))*.03,nrm(np.asarray(d,float)+rs.randn(3)*.07),b,r,rs,6))
    for z,b in ((.70,.13),(.60,.19),(.50,.25),(.40,.27)): yer(0,1.75,z,(0,1,-.25),b,.030+.05*b)
    for x in (1,-1):
        for z,yy,b in ((.66,1.40,.12),(.55,1.44,.18),(.44,1.50,.20),(.33,1.46,.15)): yer(x*(.13+.02*(z<.5)),yy+.2,z,(x*.75,1,-.20),b,.024+.05*b)
        for z,b in ((-.56,.13),(-.66,.17),(-.75,.12)): yer(x*.13,1.6,z,(x*.6,1,-.55),b,.024+.05*b)
        for z,yy,b in ((.52,1.30,.13),(.40,1.31,.16),(.30,1.28,.11)): yer(x*.42,yy,z,(x*1.,.55,-.05),b+.04,.024+.05*b)
    for z,b in ((-.55,.16),(-.65,.21),(-.75,.17),(-.83,.12)): yer(0,1.6,z,(0,1,-.65),b,.026+.05*b)
    M.ekle('diken',birlestir(L),'kristal',K.W,kes=False,aci=20,yog=1.1,ic='#55d8dc',dis='#08384e',guc=.34)
    p=np.array([(x,y+.070-.16*(abs(x)/.30)**2.2,-.40) for x in np.linspace(-.30,.30,11)]); M.ekle('terki',tup(p,[.044,.056,.060,.056,.044],14,22),'dokuma','Back',kes=False,aci=70,yog=1.,renk='#2c4470',renk2='#0c1426'); M.ekle('terkibag',birlestir([tup(np.stack([0*a+x,y+.070-.16*(abs(x)/.30)**2.2+cos(a)*.062,-.40+sin(a)*.062],1),[.010],6,None) for x in (-.16,0,.16) for a in [np.linspace(0,TAU,17)]]),'kosele','Back',kes=False,aci=60,yog=1.,kenar=0,**KDER)
    for yan,e in ((1,'L'),(-1,'R')): c=K.sirt(-.33,.47,.105,yan); E=Heykel(.02); R=don(0,90*yan,0); E.ku(c,(.105,.110,.045),'Back',r=.034,k=.02,R=R).ku(c+v3(yan*.024,.055,0),(.112,.060,.036),'Back',r=.022,k=.008,R=R); M.heykel('heybe'+e,E,620,'zirhli',hh=.009,dt=.004,yog=1.,taban='deri',kt='gumus',**DER); K.madal('heybet'+e,c+v3(yan*.060,.026,0),(yan,0,0),(0,1,0),.030,'Back',metal='gumus',am_='ors',mine='#10203e',seg=16,yog=1.4,kt='gumus')
    return K
if __name__=='__main__': kur().bitir((0,1.,0),(0,1.29,1.19))
