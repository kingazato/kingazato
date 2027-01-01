"""Alaca, yeni görünüş denemesi: üç kış yeraltında kalmış genç, Toyun'un oğlu. Solmuş mavi gri kaftan, omzuna dolanmış yamalı mor şal, dağınık kumral saç, ip kuşak, dizde yama, bileğinde kopuk pranga ve sarkan zincir halkası, ince değnek yerine belinde küçük kemik kaval.
Renkler eskisi gibi soluk mavi gri ve mor. Özgün tasarım."""
from halk import *
HED=hed(0,asya=.60,kas='min',kilo='min',ek=[('head/head-oval',.45),('chin/chin-triangle',.25)]+iki('cheek/*-cheek-bones-incr',.45)+iki('cheek/*-cheek-volume-decr',.55)+iki('eyes/*-eye-bag-incr',.45)+iki2('expression/units/caucasian/eyebrows-*-inner-up',.50),oran=.6)
K=Halk('alaca2',HED,82,sik=.34); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},82)
GRI=dict(renk='#7c8798',renk2='#2c313a'); GRIK=dict(renk='#5f6672',renk2='#22252b'); MOR=dict(renk='#5c4868',renk2='#20172a'); PAN=dict(renk='#4a4f5a',renk2='#191b20'); DER=dict(renk='#4a3c34',renk2='#191310'); TEN='#cfae98'; SAC=dict(dip='#2a221c',renk='#5a5048',uc='#8a7c6c',tel=34.)
K.kes(lambda u:.52+.03*np.abs(np.sin(u*17)),on=-.15,ac=.20,kol=dict(son=.88,gev=.012),pant=.20)
if __name__=='__main__':
    H=K.hesap(); K.giy(GRI,GRIK,eb=(.006,.020),gb=(.005,.018),kt='#9aa6b4',bantr='#3a404c',toz=(.45,.95))
    K.bas(2600,2.4,TEN,.12,1.1,.001,goz=('#4a5a66','#9ab0bc'),kil='#4a4038'); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.05)
    K.sac(sac0=47.,sak=.6,son=1.46,n=92,hac=.016,mat=SAC,arka=-.110,yan=.82,kal=.0072,yog=1.1,dalga=.016)
    for i,(s,dx) in enumerate(((1,.000),(-1,.004),(1,.030),(-1,.034),(1,-.02))): K.lule('percem%d'%i,[(s*(.010+dx*.4),GY+.116,.070),(s*(.028+dx),GY+.088,.112),(s*(.040+dx),GY+.046,.112),(s*(.050+dx),GY+.008-.02*(i%2),.100)],7,.010,.0056,SAC,W='Head')
    K.gomlekyaka(dict(renk='#a8a496',renk2='#55524a')); K.capraz(1,.040,mat='dokuma',R=GRIK,dikis=.006); YI=K.YI
    # --- yamalı şal: omuzlardan dolanır, bir ucu önde sarkar
    omuzortu(K,D,'sal',([0,.5,1.1,1.57,2.2,pi,4.08,4.71,5.18,5.78,TAU],[.30,.26,.24,.24,.30,.34,.28,.20,.16,.20,.30]),.026,1900,'dokuma',.55,((1.2,.35,.05),(4.0,.4,.06)),.016,bant=(.006,.014,'#8a7a98'),dikis=.020,**MOR); SI=Isin([K.ag('yelek'),(D.p('sal')['V'],ucgen(D.p('sal')['F']))])
    a=np.linspace(0,TAU,61); M.ekle('salyaka',birlestir([tup(np.stack([sin(a)*(.098+.014*k),1.498-.016*k+.014*np.sin(a*2+k)-.030*cos(a),cos(a)*(.100+.016*k)+.006],1),.022,9,None,rb=.016,b0=(0,1,0)) for k in range(2)]),'dokuma',[('Chest',.8),('Head',.2)],aci=180,yog=1.2,**zem,**MOR)
    t=-.42; yy=np.linspace(1.455,1.06,16); rr=SI.r(0*yy+t,yy)+.012; rr=np.maximum.accumulate(rr[::-1])[::-1]*.5+rr*.5; P=np.stack([sin(t+.06*np.sin(yy*9))*rr,yy,cos(t)*rr],1); N0=np.tile(nrm(v3(sin(t),0,cos(t))),(16,1)); M.ekle('saluc',serit(P,N0,nrm(np.cross(N0,np.gradient(P,axis=0))),.100,.008),'dokuma','Chest',aci=180,yog=1.1,bant=(.006,.014,'#8a7a98'),**MOR)
    for i,(t,y,r,c) in enumerate(((.62,1.325,.040,'#8a7448'),(-.95,1.360,.034,'#6f7682'),(2.6,1.33,.045,'#7a4a3a'),(3.7,1.30,.038,'#6f7682'))): # yamalar
        q=np.linspace(-1,1,5); G=np.stack([(lambda tt,y_:(lambda rr:np.stack([sin(tt)*rr,y_,cos(tt)*rr],-1))(SI.r(tt,y_)+.0045))(t+q*r/.20+.03*a_,np.full(5,y-r*a_)) for a_ in q]); g=izgara(G,np.stack(np.broadcast_arrays((1-np.maximum(np.abs(q)[None],np.abs(q)[:,None]))*r,(q[None]+q[:,None]*2)*r),-1)); M.ekle('yama%d'%i,g,'dokuma','Chest',aci=180,yog=1.5,dikis=.006,iplik='#d8ccb0',renk=c,renk2='#2a2420',**zem)
    # --- ip kuşak, kaval
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,1.005,.070,kat=2.2,**MOR); KI=Isin([ks]+ET); a=np.linspace(0,TAU,73); L=[]
    for k in range(2): y=1.040+.012*k+.008*np.sin(a+k); rr=KI.r(a,y)+.008; L.append(tup(np.stack([sin(a)*rr,y,cos(a)*rr],1),.0065,7,None,b0=(0,1,0)))
    r=float(KI.r([-.30],[1.04])[0])+.014; o=v3(sin(-.30)*r,1.042,cos(-.30)*r); L+=[kure(tuple(o),(.016,.014,.012),8,6)]+[tup(np.array([o,o+v3(s*.018,-.05,.010),o+v3(s*.022,-.15-.03*s,.006)]),[.0062,.0060,.0050],7,10) for s in (1,-1)]; M.ekle('ip',birlestir(L),'dokuma','Hips',aci=180,yog=1.1,**zem,renk='#a89468',renk2='#4a3c22'); r=float(KI.r([1.0],[1.0])[0])+.018; o=v3(sin(1.)*r,1.02,cos(1.)*r); M.ekle('kaval',tup(np.array([o+v3(0,.05,0),o+v3(.010,-.15,.010)]),[.0095,.0082],9,10),'kemik',[('Hips',.75),('Thigh.L',.25)],aci=180,yog=1.4,**zem,renk='#cdbb96')
    K.eller(TEN); K.pant(toz=(.10,.55),**PAN)
    # --- bacak: paçavra dolak, kopuk pranga ve zincir
    K.konc(mat='dokuma',aomin=.42,renk='#8a8474',renk2='#3a362c'); K.ayak(burun=.006,taban='#1c1410',**DER); K.bacakbant('dolak',((.17,.016),(.21,-.016),(.25,.016),(.29,-.016),(.33,.016),(.37,-.010)),.016,.004,.003,toka_=None,mat='dokuma',dikis=.9,renk='#6a6454',renk2='#2a261c')
    KZ=K.koncyuz(); c=K.bmer(.125); a=np.linspace(0,TAU,33); r0=gf(np.maximum(KZ.r(a,0*a+.125,c[2],c[0],.07),.040),2,mode='wrap')+.010; P=np.stack([c[0]+sin(a)*r0,.125+.006*sin(a),c[2]+cos(a)*r0],1); M.ekle('pranga',birlestir([biye(P,.0115,40,8,True,yum=2)]),'pas' if 0 else 'karacelik','Shin.L',ikiz=True,aci=60,yog=1.5,**zem); q=P[8]+v3(.012,0,0); M.ekle('prangazincir',zincir(egri(np.array([q,q+v3(.014,-.035,.010),q+v3(.020,-.080,.018),q+v3(.040,-.098,.040)]),14)[0],.0105,6),'karacelik','Shin.L',yog=1.1,**zem)
    K.son(18.)
