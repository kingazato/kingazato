"""Koşan, yeni görünüş denemesi: rüzgârdan hızlı koşan yoldaş. İnce uzun bacaklar, ceylan derisinden kısa giysi, dizden bileğe bezle sarılı baldırlar, ardında uçuşan kızıl alın bağı, göğsünde çapraz yol kayışı ve su kabağı, yavaşlasın diye bileklerine zincirlenmiş iki değirmen taşı.
Renkler eskisi gibi saman sarısı, krem, kızıl kahve. Özgün tasarım; simge geyik."""
from halk import *
HED=hed(.06,asya=.66,kas='average',kilo='min',ek=[('head/head-oval',.35),('measure/measure-calf-circ-incr',.35)]+iki('cheek/*-cheek-bones-incr',.55)+iki('cheek/*-cheek-volume-decr',.35)+[('expression/units/caucasian/mouth-corner-puller',.25)],boy=1.0,oran=.7)
K=Halk('kosan2',HED,89,sik=.42); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},89)
SAM=dict(renk='#c9a05c',renk2='#5c4220'); SAMK=dict(renk='#a67c42',renk2='#432e14'); KRE=dict(renk='#e8dabc',renk2='#94805c'); KIZ=dict(renk='#8a3a22',renk2='#2e0f07'); DER=dict(renk='#6a4226',renk2='#22130a'); SAC=dict(dip='#0c0806',renk='#241610',uc='#5c4232',tel=34.); TEN='#b27a50'
K.kes(.32,on=-.15,ac=.22,pant=.47,kol=dict(son=.66,buyut=.10),konc=.20)
if __name__=='__main__':
    H=K.hesap(); K.giy(SAM,KRE,eb=(.008,.032),gb=(.006,.026),kt='bronz',bantr='#4a180c')
    K.bas(2600,2.4,TEN,.15,1.3,-.002,goz=('#3a2212','#9a6a34')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.05)
    K.sac(sac0=46.,sak=.9,son=1.44,n=80,hac=.012,mat=SAC,arka=-.135,yan=.80,kal=.0076,yog=1.1,dalga=.012); K.alinbag(KIZ,b=.34,en=.040,eg=.12,pay=.013,uc=False); ky=K.kubbe(.014); p0=ky(pi,.22,.010); M.ekle('bagdugum',kure(tuple(p0),(.022,.018,.014),12,8),'dokuma','Head',aci=180,yog=1.2,**zem,**KIZ)
    for t,b in ((1,.52),(-1,.44)): P=egri(np.array([p0,p0+v3(t*.030,.010,-.080),p0+v3(t*.060,-.060,-.200),p0+v3(t*.075,-.100,-.200-b*.35),p0+v3(t*.110,-.200,-.200-b*.62)]),22)[0]; P[:,0]+=t*.016*np.sin(np.linspace(0,9,22)); N0=nrm(np.tile(v3(t*.55,.8,.1),(22,1))); M.ekle('baguc%d'%t,serit(P,N0,nrm(np.cross(N0,np.gradient(P,axis=0))),.036,.0035),'dokuma','Head',aci=180,yog=1.2,bant=(.003,.009,'bronz'),**zem,**KIZ)
    K.gomlekyaka(KRE); K.capraz(1,.046,R=dict(renk='#5e2212',renk2='#1e0804'),yari=.023,desen='zikzak',kt='bronz'); YI=K.YI
    yol=[(1.9,1.13),(1.2,1.22),(.6,1.315),(0.,1.410),(-.55,1.480),(-.98,1.520),(-1.6,1.535),(-2.4,1.505),(-2.9,1.44),(-3.35,1.34),(-3.8,1.24),(-4.2,1.165)]; K.kayis('kapkayis',YI,yol,.030,.0045,.011,90,**DER); t=2.0; r=float(YI.r([t],[1.10])[0]); n_=v3(sin(t),0,cos(t)); o=n_*(r+.055)+v3(0,1.045,0)
    M.ekle('sukabak',torna([(.0001,-.090),(.036,-.084),(.056,-.050),(.056,-.018),(.034,.020),(.026,.034),(.034,.050),(.032,.070),(.014,.084),(.0125,.100),(.0001,.100)],20,1.,tuple(o)),'tahta',[('Hips',.6),('Chest',.4)],aci=180,yog=1.4,renk='#8a5a2c',uc='#c8964e',kes=False); M.ekle('kabakbag',birlestir([tasi(halka3(.030,.007,14),None,o+v3(0,.034,0)),tasi(halka3(.0575,.006,18,.1),None,o+v3(0,-.034,0))]),'kosele',[('Hips',.6),('Chest',.4)],yog=1.1,**zem,**DER); K.disk('gogustoka',(lambda q:v3(0,1.412,q))(float(YI.r([0.],[1.412])[0])+.020),(0,.05,1),.026,'zirhli','Chest','bronz',yog=2.5,taban='bronz',amb=('geyik',0,0,.80),hale=1.04,kt='bronz',al=.0014)
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.000,.085,kat=2.8,**KIZ); KI=Isin([ks]+ET); K.palaska(KI,1.046,.030,DER,'bronz','bronz','geyik',.030,6,((.55,.18),(-.62,.14)))
    K.kolluk('kosele',.20,.66,.008,1.,yog=1.3,biye_=None,**DER) if 0 else K.kolbant('kolb',(.28,.44,.60,.76),.016,.0085,toka_='bronz',**DER); M_=M; K.eller(TEN,damar=1.); 
    # --- sarılı baldırlar
    K.pant(**SAMK); K.cizme(DER,burun=.012,bant_=(),kenar=False); yk=lambda t:K.bmer(.455*(1-t)+.120*t); KZ=Isin([K.ag('pant')]) if 0 else None; c=lambda t:yk(t); R=lambda t,a:.050+.016*np.sin(np.clip((1-t)*1.15,0,1)*pi)**1.0+.012
    L=[]
    for k in range(9):
        t=(k+.5)/9; a=np.linspace(0,TAU,37); rr=.056+.020*np.sin(np.clip(1-t*.92,0,1)*pi*.9)+.003*sin(a*3+k); y0=.455*(1-t)+.120*t; cc=K.bmer(y0); P=np.stack([cc[0]+sin(a)*rr,y0+.010*sin(a+k*1.9),cc[2]-.010*np.sin((1-t)*pi)+cos(a)*rr*1.06],1); L.append(tup(P,[.0055]*37,6,None,rb=.024,b0=(0,1,0)))
    M.ekle('sargi',birlestir(L),'dokuma','Shin.L',ikiz=True,aci=180,yog=1.1,kes=False,**KRE)
    # --- değirmen taşları: bileklerin dışında asılı, kısa zincirle bağlı
    TS=dict(renk='#8f8a80',renk2='#3c3832'); WA=lambda P:[('Shin.L',.35),('Foot.L',.65)]; a0=K.bmer(.105); M.ekle('prang',tasi(halka3(.064,.016,20,.16),None,a0+v3(0,.0,-.002)),'karacelik','Shin.L',ikiz=True,aci=50,yog=1.3,kes=False)
    o=a0+v3(.128,.030,-.010); Rz=don(0,0,-90)@don(0,0,8); g=torna([(.026,-.030),(.100,-.032),(.112,-.022),(.114,.018),(.104,.030),(.060,.033),(.030,.028),(.026,-.030)],36); g=(g[0]*(1+.018*np.sin(np.arctan2(g[0][:,0],g[0][:,2])*9))[:,None],g[1],g[2]); M.ekle('degirmen',tasi(g,Rz,o),'kayatas','Shin.L',ikiz=True,aci=50,yog=1.5,kes=False,**TS); L=[]
    for i in range(12): q=i/12*TAU; L.append(tup(np.array([v3(sin(q)*.040,.0335,cos(q)*.040),v3(sin(q+.22)*.098,.0315,cos(q+.22)*.098)]),[.0028],4,3))
    M.ekle('tasoluk',tasi(birlestir(L),Rz,o),'siyah','Shin.L',ikiz=True,aci=180,yog=.8,kes=False); M.ekle('taszincir',zincir(np.stack([a0*(1-k)+(o+v3(-.030,0,0))*k+v3(.068*(1-k),-.018*sin(k*pi),0) for k in np.linspace(0,1,5)]),.0085,4),'karacelik','Shin.L',ikiz=True,yog=1.,kes=False); M.ekle('tasgobek',tasi(torna([(.0001,.046),(.018,.044),(.024,.034),(.024,-.036),(.0001,-.036)],12),Rz,o),'karacelik','Shin.L',ikiz=True,aci=50,yog=1.3,kes=False)
    K.son(18.)
