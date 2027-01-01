"""Çoban ve obalı erkek, yeni görünüş denemesi. Keçe külah, koyun postu yelek, kısa kaftan, dolaklı bacaklar, çapraz heybe, ıslık düdüğü, uzun çoban değneği. BICIM=coban2: yeşil kaftan; BICIM=obali2: kahve kaftan, kuzu derisi börk, omuzda katlı çul, değneksiz.
Renkler eskisi gibi yeşil ve toprak, ak keçe. Özgün tasarım."""
import sys,os; from halk import *
B2='obali2' in os.path.basename(sys.argv[0]); AD='obali2' if B2 else 'coban2'
HED=hed(.10 if not B2 else .50,asya=.62 if not B2 else .5,ek=[('head/head-oval' if not B2 else 'head/head-square',.35),('nose/nose-scale-horiz-incr',.2 if not B2 else .35),('mouth/mouth-laugh-lines-in',.1 if not B2 else .3)]+iki('cheek/*-cheek-bones-incr',.45)+iki2('expression/units/caucasian/eyebrows-*-up',.15),oran=.5)
K=Halk(AD,HED,77 if not B2 else 78,acik=None if B2 else ('L',.36),sik=.36 if B2 else 1.); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},77)
ANA=dict(renk='#6d7c56',renk2='#262e1c') if not B2 else dict(renk='#8a6450',renk2='#33211a'); ANAK=dict(renk='#4c5a3c',renk2='#1a2014') if not B2 else dict(renk='#5e4234',renk2='#201410'); PAN=dict(renk='#6a5a44',renk2='#282017') if not B2 else dict(renk='#4a4a44',renk2='#1a1a18'); DER=dict(renk='#6a4428',renk2='#24150c'); KEC=dict(renk='#e0d6bf',renk2='#a4967a'); YUN=dict(dip='#b09a78',renk='#e0d2b4',uc='#f8f0dc',kok=.1,tel=16.); KUZ=dict(dip='#2c1e14',renk='#5a4230',uc='#8a6e54',kok=.1,tel=16.); KIZ=dict(renk='#8e2e22',renk2='#320c08'); TEN='#b8845a' if not B2 else '#b07c58'
K.kes(.56 if not B2 else .66,on=-.15,ac=.22,kol=dict(son=.90,gev=.010),pant=.30)
if __name__=='__main__':
    H=K.hesap(); K.giy(ANA,ANAK,eb=(.008,.026),gb=(.006,.022),kt='#c8b68c' if not B2 else '#b0502c',bantr='#2a2018')
    K.bas(2600,2.4,TEN,1. if B2 else .7,1.3,.0,goz=('#33200f','#7a5228')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.10 if not B2 else .50)
    SA=dict(dip='#0e0907',renk='#2a1b12',uc='#5a4230',tel=34.) if not B2 else dict(dip='#1e1612',renk='#4a3a2e',uc='#9a8a78',tel=34.); K.sakal(boy=.022 if not B2 else .060,gen=.020 if not B2 else .034,n=150 if not B2 else 260,kal=.0025,mat=SA,uc=.5,on=.005,dal=.004,yay=.4,yog=1.1,biyik=8); K.sac(sac0=40.,sak=.8,son=1.50,n=46,hac=.004,mat=SA,arka=-.105,yan=.68,kal=.0078,yog=1.)
    if B2: bk=K.bork(DER,tepe=.050,us=1.5,b0=-.035,b1=.42,eg=.09,kal=.030,kurk_=KUZ,n=1000,boy=(.014,.026),gen=(.0045,.0070),mat='kosele',yat=.020,dug=None,bant_=False,kenar=0)
    else: # kıvrık kenarlı sivri keçe külah
        bk=K.bork(KEC,tepe=.150,us=1.1,b0=-.02,b1=.3,eg=.09,mat='kece',yat=.030,dug=None,dar=.16,lob=.0035,dil=4,kt='#8e2e22'); ky=K.kubbe(.018); a=np.linspace(0,TAU,73); f=lambda u,v:ky(u*TAU,.0+.20*v-.10*(1-cos(u*TAU))/2,.006+.014*np.sin(v*pi)**.5+.006*(1-v)); g=levha(lambda u,v:(lambda q:(q[...,0],q[...,1],q[...,2]))(f(u,v)),72,7); M.ekle('kulahkenar',(g[0],g[1],np.stack([np.minimum(g[2][:,1],1-g[2][:,1])*.070,g[2][:,0]*.62],1)),'kece','Head',aci=180,yog=1.5,bant=(.004,.014,'#8e2e22'),**KEC)
    K.gomlekyaka(dict(renk='#d8ccb0',renk2='#8a7c5e') if not B2 else KIZ); K.capraz(1,.044,mat='dokuma',R=ANAK,dikis=.006)
    # --- post yelek (çoban) / omuzda katlı çul (obalı)
    YI=K.YI; V,F,N=K.V,K.F,K.N
    if not B2:
        omuzkurk(K,([0,.48,.62,1.0,1.57,2.1,2.6,pi,3.68,4.18,4.71,5.28,5.66,5.80,TAU],[.004,.004,.24,.30,.17,.30,.42,.46,.42,.30,.17,.30,.24,.004,.004]),1500,.032,(.030,.052),(.0060,.0092),mat=YUN,zmat=dict(dip='#8a7454',renk='#c0aa84',uc='#dccba6',kok=0.,tel=14.)); YI=Isin([K.ag('yelek'),(D.p('kurkz')['V'],ucgen(D.p('kurkz')['F']))])
    else:
        u=np.linspace(-1,1,40); 
        for k in range(3): # sol omuzda dürülmüş çul
            x=.155+.028*(k-1); P=np.stack([x+0*u+.012*np.sin(u*3+k),1.530-.52*np.abs(u)**1.8-.03*(k!=1),.022+.165*np.sign(u)*np.abs(u)**.55],1); rr=YI.r(np.arctan2(P[:,0],P[:,2]),np.minimum(P[:,1],1.49)); q=np.hypot(P[:,0],P[:,2]); s_=np.maximum(1.,(rr+.022)/np.maximum(q,1e-4))*(np.abs(u)>.25)+(np.abs(u)<=.25); P[:,0]*=s_; P[:,2]*=s_; M.ekle('cul%d'%k,tup(P,[.020]*40,9,None,rb=.014,b0=(1,0,0)),'dokuma',lambda Q:(lambda w:[('Chest',1-w),('UpperArm.L',w)])(.25*ss(Q[:,1],1.44,1.54)),aci=180,yog=1.2,bant=(.0,.5,'#c8a868') if 0 else None or (.006,.016,'#d8c08a'),**zem,**[KIZ,dict(renk='#b8862e',renk2='#46300c'),KIZ][k])
    # --- bel, heybe, düdük
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.085,kat=2.8,**(KIZ if not B2 else dict(renk='#b8862e',renk2='#46300c'))); KI=Isin([ks]+ET); K.palaska(KI,1.046,.030,DER,'bronz','bronz','koc' if not B2 else 'at' if 0 else 'teke',.030,6,((.48,.14),))
    AI=Isin([(q['V'],ucgen(q['F'])) for q in M.PR if q['ad'] in ('yelek','kurk','kurkz')]+ET+[ks]); K.kayis('heybeaski',AI,[(-1.50,1.530),(-.95,1.468),(-.45,1.360),(.10,1.235),(.70,1.110),(1.15,1.010)],.034,.005,.010,60,**DER); K.kayis('heybeaski2',AI,[(-1.50,1.530),(-2.2,1.455),(-2.8,1.33),(-3.5,1.17),(-4.2,1.06),(-5.0,1.005)],.034,.005,.010,60,**DER)
    t=1.30; r=float(KI.r([t],[.95])[0]); K.kese('heybe',Isin([ks]+ET),[(t,.985,.088,.170)],DER,dict(renk='#5a3820',renk2='#1e110a')); 
    o=(lambda r:v3(sin(-.85)*r,1.00,cos(-.85)*r))(float(KI.r([-.85],[1.0])[0])+.016); M.ekle('duduk',birlestir([tup(np.array([o,o+v3(-.004,-.16,.006)]),[.0085,.0078],9,8),tasi(halka3(.0098,.004,10,.2),None,o+v3(0,-.02,0)),tasi(halka3(.0098,.004,10,.2),None,o+v3(-.003,-.13,.005))]),'tahta',[('Hips',.75),('Thigh.R',.25)],aci=60,yog=1.3,renk='#a07848',uc='#d8b880',**zem)
    K.eller(TEN); K.pant(**PAN)
    if B2: K.cizme(DER,burun=.014,bant_=((.15,.008),))
    else: # dolak: bacağa sarılı keçe ve çapraz ip, altta çarık
        K.konc(mat='kece',aomin=.42,**dict(renk='#cdbf9e',renk2='#8a7a58')); K.ayak(burun=.022,taban='#2a1a10',**DER); K.bacakbant('dolak',((.16,.016),(.20,-.016),(.24,.016),(.28,-.016),(.32,.016),(.36,-.016),(.395,.004)),.0085,.004,.003,toka_=None,**DER)
    if not B2: P=K.degnek([[0,0,-.92],[.014,.004,-.50],[-.010,.004,-.05],[.006,0,.35],[.0,.004,.62],[.0,.040,.72],[0,.100,.745],[0,.140,.700],[0,.136,.650]],[.0115,.0130,.0135,.0130,.0125,.0125,.0120,.0110,.0090],el='R',n=60,renk='#6a4a2e',uc='#b08a5c'); K.silah('degnekbag',birlestir([tasi(halka3(.0155,.006,14,.25),don(90),(0.002,.002,z)) for z in (.09,.115,.14)]),'kosele',kenar=0,yog=1.1,**KIZ)
    K.son()
