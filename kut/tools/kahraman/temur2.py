"""Demirci Temür, yeni görünüş denemesi: obanın demircisi. Kızıl örgülü sakal, kızıl saç bağı, kolları dirseğe kadar sıvalı toprak rengi gömlek, kıvılcım yanıklı kalın deri önlük, deri bileklik, elinde iri çekiç, kemerinde maşa ve eğe.
Renkler eskisi gibi toprak, deri, kızıl. Özgün tasarım; simge örs."""
from halk import *
HED=hed(.22,asya=.35,kas='max',kilo='max',ek=[('torso/torso-vshape-incr',.15),('measure/measure-shoulder-dist-incr',.45),('head/head-square',.45),('chin/chin-width-incr',.5),('nose/nose-scale-horiz-incr',.35),('nose/nose-point-width-incr',.35)]+iki('cheek/*-cheek-bones-incr',.35)+iki2('expression/units/caucasian/eyebrows-*-down',.35),oran=.3)
K=Halk('temur2',HED,74,acik=('L',.36)); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},74)
GOM=dict(renk='#8a6c4a',renk2='#3a2a1a'); GOMK=dict(renk='#5b4632',renk2='#20170f'); KIZ=dict(renk='#9a3020',renk2='#380c07'); DER=dict(renk='#6a4024',renk2='#22130a'); DERK=dict(renk='#38231a',renk2='#120a06'); TEN='#b57c58'; SACR=dict(dip='#2a0e06',renk='#7e2f12',uc='#c2622a',tel=28.)
K.kes(.62,on=.10,ac=.20,kol=dict(son=.02,pay=.013,buyut=.08),arka=pi+.06); K.onluk('on',.80,.66,.0,ac=.215,pay=.036,nu=52,nv=76)
if __name__=='__main__':
    H=K.hesap(); K.giy(GOM,GOM,kolbant=False,eb=(.008,.026),EK=GOMK); K.disari('on',('altL','altR'),.010)
    K.bas(2600,2.4,TEN,.12,1.9,-.004,goz=('#2e4a3a','#7a9a6a'),kil='#5a2410'); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.42)
    K.sakal(boy=.115,gen=.040,n=330,kal=.0029,mat=SACR,uc=.45,on=.014,dal=.006,yay=.62,yog=1.1,biyik=11); K.sac(sac0=36.,sak=.8,son=1.57,n=54,hac=.008,mat=SACR,arka=-.110,yan=.72,kal=.0080,yog=1.)
    for s in (1,-1): y=np.linspace(0,1,40); P=np.stack([s*(.014+.008*y),GY-.150-.135*y,.118+.020*np.sin(y*pi*.6)+.012*y],1); g,T,sd,nn=orgu3(P,v3(0,.1,1),np.interp(y,[0,.5,1.],[.0120,.0125,.0060]),.042,.5,n=60,rs=rs); M.ekle('sakorgu%d'%s,g,'sac',[('Head',.75),('Chest',.25)],aci=180,yog=1.2,golgesiz=1,**zem,**SACR); M.ekle('sakhalka%d'%s,tasi(halka3(.0150,.0085,14,.25),yoneR(T[30],(0,0,1))@don(90),P[30]),'bronz',[('Head',.75),('Chest',.25)],yog=1.4,**zem)
    K.alinbag(KIZ,b=.36,en=.040,eg=.10,pay=.014)
    # --- sıvalı yen
    K._ot(); L=[]
    for k in range(3): t0=-.015-.055*k; a=np.linspace(0,TAU,41); O=K.EL+(K.db if t0>=0 else K.db)*t0*K.Lf; g=None
    KI0=K.ag('kol'); X=KI0[0]; kn=kenar(KI0[1]); kn=kn[(X[kn]-K.EL)@K.db>-.06] if len(kn) else kn; q=X[kn]; c=q.mean(0); e1=nrm(np.cross(K.db,v3(0,0,1))); e2=np.cross(K.db,e1); th=np.arctan2((q-c)@e1,(q-c)@e2); rr=np.hypot((q-c)@e1,(q-c)@e2); a=np.linspace(-pi,pi,41); i=np.argsort(th); R_=np.interp(a,np.r_[th[i]-TAU,th[i],th[i]+TAU],np.r_[rr[i],rr[i],rr[i]]); R_=gf(R_[:-1],2,mode='wrap'); R_=np.r_[R_,R_[0]]
    L=[tup(c-K.db*(.004+.020*k)+np.outer(np.sin(a)*(R_+.004+.003*k+.003*np.sin(a*3+k*2)),e1)+np.outer(np.cos(a)*(R_+.004+.003*k+.003*np.sin(a*3+k*2)),e2),[.0135]*41,8,None,rb=.0085,b0=tuple(K.db)) for k in range(3)]; M.ekle('siva',birlestir(L),'dokuma',[('UpperArm.L',.75),('Forearm.L',.25)],aci=180,ikiz=True,yog=1.1,**zem,**GOM)
    K.gomlekyaka(KIZ,r=(.122,.112),n=3,kal=.017,y=1.522,z0=-.004,egri_=.030); K.capraz(-1,.046,mat='dokuma',R=GOMK,dikis=.006)
    # --- kalın deri önlük: göğüslük, etek, askılar
    K.gogus(.030,1.030,1.390,2200,.004,12,.0,biye_=('kosele',.0042),ad='gogus',mat='kosele',**DER) if 0 else None
    V,F,N=K.V,K.F,K.N; m=(K.wo('Hips','Chest')>.55)&(V[:,1]>.96)&(V[:,1]<1.46)&(V[:,2]>-.06); v,f,_=kes(V+N*.034,F,m); v,f=bol(*bol(v,f)); v=yumusat(v,f,60); an=np.arctan2(np.abs(v[:,0]),v[:,2]); v,f=dilimle(v,f,np.minimum.reduce([v[:,1]-1.02,1.405-.03*ss(np.abs(v[:,0]),.02,.12)-v[:,1],(np.interp(v[:,1],[1.02,1.15,1.32,1.42],[1.25,1.02,.66,.60])-an)*.16])); kk=disa(v,f); hn_=vnor(v,f); a_,b_=seyrek(v,f,1500); M.ekle('onlukust',kalin((a_,b_,kenaroz(a_,b_)),.005),'kosele',lambda P:[('Chest',ss(P[:,1],1.06,1.18)),('Hips',1-ss(P[:,1],1.06,1.18))],aci=180,hi=(v,hn_),yog=1.3,dikis=.010,asin=1.5,**DER) 
    for h in halkalar(f)[:1]: M.ekle('onlukbiye',biye(v[h],.0042,120,6,True,yum=2),'kosele',[('Chest',.6),('Hips',.4)],aci=180,yog=.9,kenar=0,**zem,**DERK); p_=D.p('onlukbiye'); w=ss(p_['V'][:,1],1.06,1.18); p_['W']=[('Chest',w),('Hips',1-w)]
    K.etk('on','kosele',5,3,yog=1.35,dikis=.012,asin=1.6,toz=(.25,.6),**DER); OI=Isin([K.ag('yelek'),(v,f)]); ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR','on')]
    for s in (1,-1): K.kayis('onaski%d'%s,OI,[(s*.52,1.385),(s*.62,1.450),(s*1.0,1.505),(s*1.55,1.525)],.036,.005,.005,30,W='Chest',**DERK); r=OI.r([s*.53],[1.385])[0]+.012; M.ekle('onpercin%d'%s,percin(np.array([v3(sin(s*.53)*r,1.385,cos(s*.53)*r)]),np.array([nrm(v3(sin(s*.53),0,cos(s*.53)))]),.0125,12),'bronz','Chest',yog=1.6,**zem)
    K.kayis('onaskiarka',OI,[(1.55,1.525),(2.2,1.46),(2.75,1.33),(3.3,1.18),(3.6,1.08)],.036,.005,.005,40,**DERK); K.kayis('onaskiarka2',OI,[(-1.55,1.525),(-2.2,1.46),(-2.75,1.33),(-3.3,1.18),(-3.6,1.08)],.036,.005,.0105,40,**DERK); r=OI.r([.0],[1.27])[0]; K.disk('onors',v3(0,1.285,OI.r([0.],[1.285])[0]+.004),(0,.04,1),.040,'zirhli','Chest','bronz',yog=2.6,taban='deri',amb=('ors',0,0,.80),hale=1.04,kt='bronz',al=.0016,**DERK)
    # --- kemer: maşa, eğe, kese
    KB=Isin([K.ag('yelek'),(v,f),K.belv,*ET]); K.palaska(KB,1.045,.058,DERK,'bronz','bronz','ors',.040,8,(),desen=False); KI=KB; W=[('Hips',.75),('Thigh.L',.25)]
    def as_(t,y,dy=.0): r=KI.r([t],[y])[0]+.028; return v3(sin(t)*r,y+dy,cos(t)*r),nrm(v3(sin(t),0,cos(t))),nrm(v3(cos(t),0,-sin(t)))
    o,n_,x_=as_(1.25,1.02); L=[]
    for s in (1,-1): L.append(tup(np.array([o+n_*.006*s+x_*s*.022+v3(0,.110,0),o+n_*.006*s+x_*s*.014+v3(0,.02,0),o+n_*.006*s-x_*s*.004+v3(0,-.16,0),o+n_*.006*s-x_*s*.026+v3(0,-.215,0),o+n_*.006*s-x_*s*.006+v3(0,-.275,0)]),[.0060,.0062,.0078,.0075,.0055],8,26))
    L.append(tasi(torna([(.0001,-.014),(.010,-.012),(.010,.012),(.0001,.014)],12),yatik(o,n_)@don(90),o+v3(0,-.155,0))); M.ekle('masa',birlestir(L),'karacelik',W,aci=60,yog=1.5,**zem)
    o,n_,x_=as_(-1.05,1.00); M.ekle('ege',birlestir([tup(np.array([o+v3(0,.03,0),o+v3(0,-.17,0)]),[.0095,.0080],4,6),tup(np.array([o+v3(.0,.10,0),o+v3(0,.030,0)]),[.0115,.0130],8,6)]),'celik',[('Hips',.75),('Thigh.R',.25)],aci=50,yog=1.3,**zem); o,n_,x_=as_(-1.45,.99); K.torba('kese',o+n_*.025+v3(0,-.055,0),.042,.105,DER,[('Hips',.75),('Thigh.R',.25)],n_=tuple(n_))
    # --- kol, el, bacak
    K.el(1800,.0008,1.4,'cilt',t0=-.34,renk=TEN,kil=.5,damar=2.); p=M.PR[-1]; sak=(K.V,K.N,K.J); K.V=K.I2['V']; K.J=K.I2['J']; K.N=vnor(K.V,K.F); K.el(1800,.0008,1.4,'cilt',t0=-.34,renk=TEN,kil=.5,damar=2.); K.V,K.N,K.J=sak; q=M.PR[-1]; q['ad']='elacik'
    p['ikiz']=q['ikiz']=False; p['V']=p['V']*[-1,1,1]; p['F']=p['F'][:,::-1]; p['hi']=(p['hi'][0]*[-1,1,1],p['hi'][1]*[-1,1,1]); p['W']=[(esR(k),w) for k,w in p['W']]
    K.kolluk('kosele',.46,.90,.008,1.02,yog=1.3,kenar=1,dikis=.006,biye_=(.0036,'kosele') if 0 else None,**DERK); K.kolbant('kolbant',(.54,.68,.82),.016,.0155,toka_='bronz',**DER)
    K.pant(**GOMK); K.cizme(DERK,burun=.010,bant_=((.14,.008),(.30,-.006)),RB=DER)
    # --- çekiç
    K.silah('cekicsap',tup(np.array([[0,0,-.20],[0,0,.10],[0,0,.43]]),[.0155,.0140,.0150],10,14,b0=(0,1,0)),'tahta',aci=180,yog=1.,renk='#5a3a22',uc='#9a7248'); g=birlestir([pahli((.030,.062,.030),.008,(0,-.030,.40)),pahli((.036,.020,.036),.008,(0,-.100,.40)),tup(np.array([[0,.02,.40],[0,.085,.40],[0,.130,.392]]),[.028,.021,.006],8,10,rb=np.array([.024,.024,.026]) if 0 else None)]); K.silah('cekic',g,'karacelik',aci=40,yog=1.5); K.silah('cekicbag',birlestir([tasi(halka3(.0165,.008,12,.2),don(90),(0,0,z)) for z in (.345,.455)]),'bronz',yog=1.2)
    K.son()
