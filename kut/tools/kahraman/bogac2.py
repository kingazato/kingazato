"""Tüccar Boğaç, yeni görünüş denemesi: kervancı. Tilki kürklü kızıl börk (kuyruğu arkada), altın örgeli çöl rengi kaftan, kızıl kuşak, turkuaz altın gerdanlık, sırtında renkli kumaş topları ve kilim, belinde para keseleri, el terazisi.
Renkler eskisi gibi kızıl, çöl sarısı, turkuaz, altın. Özgün tasarım; simge teke."""
from halk import *
HED=hed(.35,asya=.45,kas='average',kilo='max',ek=[('head/head-round',.4),('head/head-fat-incr',.35),('neck/neck-double-incr',.5),('nose/nose-scale-horiz-incr',.3),('stomach/stomach-pregnant-incr',.85) ,('mouth/mouth-laugh-lines-in',.35),('expression/units/caucasian/mouth-corner-puller',.25)]+iki('cheek/*-cheek-volume-incr',.45)+iki2('expression/units/caucasian/eyebrows-*-up',.20),oran=.2)
K=Halk('bogac2',HED,75,sik=.38); M=K.M; rs=K.rs; GY=K.GY; D=Dev(M,{},75)
COL=dict(renk='#a07a3e',renk2='#3e2b12'); COLK=dict(renk='#6a4c24',renk2='#24170a'); KIZ=dict(renk='#a02a20',renk2='#3a0a08'); DER=dict(renk='#5a3820',renk2='#1e110a'); TIL=dict(dip='#5a2408',renk='#b4561c',uc='#eab070',kok=.15,tel=20.); TEN='#c08a62'
K.kes(.84,on=-.18,ac=.22,kol=dict(son=.92,gev=.022))
if __name__=='__main__':
    H=K.hesap(); K.giy(COL,COLK,mat='ipekli',ek=dict(am_='koc',adim=.062,iplik='#e0bc6a',guc_=.55),eb=(.008,.040),gb=(.006,.030),bantr='#4a100c')
    K.bas(2600,2.4,TEN,.2,1.5,.001,goz=('#33200f','#7a5228')); M.PR[-2]['mat']='yuz'; M.PR[-2]['mp'].update(yas=.30); K.sac(sac0=40.,sak=.8,son=1.56,n=50,hac=.004,mat=dict(dip='#140a06',renk='#3a2214',uc='#7a5234',tel=34.),arka=-.105,yan=.70,kal=.0076,yog=1.); K.sakal(boy=.050,gen=.028,n=280,kal=.0027,mat=dict(dip='#140a06',renk='#3a2214',uc='#7a5234',tel=34.),uc=.5,on=.008,dal=.004,yay=.5,yog=1.1,biyik=10)
    bk=K.bork(KIZ,tepe=.075,us=1.5,b0=-.040,b1=.33,eg=.09,kal=.030,kurk_=TIL,n=900,boy=(.026,.046),gen=(.0050,.0080),yat=.045,lob=.007,kt='altin')
    o=K.bkur(np.array(.5),np.array(.4)); P=egri(np.array([o,o+v3(.015,-.07,-.060),o+v3(.035,-.20,-.065),o+v3(.030,-.33,-.045)]),30)[0]; rr=np.interp(np.linspace(0,1,30),[0,.2,.6,.88,1.],[.018,.030,.036,.026,.006]); g=tup(P,rr,12,None); v_,f_=g[0],ucgen(g[1]) if g[1].shape[1]==4 else g[1]; w=ss(v_[:,1],1.40,1.56); Wk=lambda Q:(lambda k:[('Head',k),('Chest',1-k)])(ss(Q[:,1],1.38,1.55)); Tk=nrm(np.gradient(P,axis=0)); K.kurk('kuyruk',v_,f_,620,(.026,.050),(.0050,.0080),Wk,lambda Q,N_:nrm(Tk[np.argmin(np.linalg.norm(Q[:,None]-P[None],axis=2),1)]+.35*N_),mat=TIL,zmat=TIL,sark=.15,kab=(.3,.4),da=.25)
    K.gomlekyaka(dict(renk='#e2d4b4',renk2='#94805c'),r=(.100,.104)); K.capraz(1,.054,R=dict(renk='#8a1f18',renk2='#2c0706'),yari=.027,desen='dugum',kt='altin'); K.dugmeler([(.80,1.235),(.98,1.195),(1.14,1.155)]); K.gerdan(K.YI,[(.95,1.462,.095,20,2)],'altin',r=.0135,tasp=dict(renkler=('#06282a','#2fb0a8'),guc=.2))
    ET=[(H[q],ucgen(K.IS[q][1])) for q in ('altL','altR')]; KB=Isin([K.ag('yelek'),K.belv,*ET]); ks=K.kusak(KB,.985,.125,kat=4.,kal=.011,**KIZ); KI=Isin([ks]+ET); K.palaska(KI,1.045,.036,DER,'bronz','altin','teke',.036,8,((.50,.16),))
    for i,(t,r_,h_,c_) in enumerate(((1.05,.046,.115,DER),(1.45,.038,.095,dict(renk='#7a2a1e',renk2='#2a0a08')),(-1.10,.050,.125,DER))): r=KI.r([t],[.98])[0]; n_=v3(sin(t),0,cos(t)); K.torba('kese%d'%i,n_*(r+r_*.9)+v3(0,.925,0),r_,h_,c_,[('Hips',.75),('Thigh.L' if t>0 else 'Thigh.R',.25)],ip=dict(renk='#d8b060',renk2='#7a5426'),n_=tuple(n_))
    # --- sırtta arkalık: üç kumaş topu, üstte dürülmüş kilim, iki omuz askısı
    YI=K.YI; z0=-float(YI.r([pi],[1.25])[0]); R1=[dict(renk='#2c4f74',renk2='#0e1c2e'),dict(renk='#8e231c',renk2='#300706'),dict(renk='#b8862e',renk2='#46300c'),dict(renk='#3a6a4c',renk2='#11281a')]; top=[(1.020,.072,0),(1.155,.066,1),(1.285,.070,2),(1.215,.056,3)]; W=[('Chest',.8),('Hips',.2)]
    for i,(y,r,k) in enumerate(top):
        zc=z0-.020-r-(.105 if i==3 else 0); b=.245-.015*i; x=np.linspace(-b,b,15); a=np.linspace(0,TAU,33); sp=lambda x_,a_:r*(1+.018*np.sin(a_*2+i)+.02*np.cos(x_*18+i)); X=np.stack([np.stack([0*a+q,y+sin(a)*sp(q,a),zc+cos(a)*sp(q,a)],1) for q in x]); g=izgara(X,np.stack(np.broadcast_arrays((b-np.abs(x))[:,None],(a*r)[None]),-1)); M.ekle('top%d'%i,g,'dokuma' if i!=2 else 'ipekli',W,aci=180,yog=1.1,bant=(.018,.046,'pirinc'),**({} if i!=2 else dict(am_='dal',adim=.07,iplik='#f2dca0')),**R1[k])
        for s in (1,-1): u=np.linspace(0,TAU*3.2,90); rr=r*.96*(1-u/u[-1]*.86); M.ekle('topuc%d%d'%(i,s),birlestir([izgara(np.stack([np.stack([0*a+s*(b-.003),y+sin(a)*r*q_*.99,zc+cos(a)*r*q_*.99],1) for q_ in (1.,.5,.02)][::s])),tup(np.stack([0*u+s*(b+.001),y+sin(u)*rr,zc+cos(u)*rr],1),.0048,5,None)]),'dokuma',W,aci=180,yog=.9,**zem,**R1[k])
    L=[]
    for x in (-.125,.125):
        pts=[(1.335,z0+.012),(1.372,z0-.070),(1.300,z0-.170),(1.215,z0-.265),(1.100,z0-.205),(.985,z0-.175),(.925,z0-.090),(.980,z0+.005)]; P=egri(np.array([v3(x,y,z) for y,z in pts]+[v3(x,*pts[0])]),50)[0]; c=P.mean(0); n_=nrm((P-c)*[0,1,1]); L.append(serit(P,n_,np.cross(n_,nrm(np.gradient(P,axis=0))),.026,.005))
    M.ekle('topkayis',birlestir(L),'kosele',W,aci=50,yog=1.1,dikis=.005,**DER)
    for s in (1,-1): K.kayis('aski%d'%s,YI,[(s*2.75,1.34),(s*2.3,1.47),(s*1.57,1.53),(s*.98,1.47),(s*.92,1.36),(s*1.15,1.25),(s*1.6,1.17),(s*2.3,1.12)],.040,.005,.006,60,**DER)
    K.yenkurk(TIL,.86,.075,n=260); K.eller(TEN); K.pant(**COLK); K.cizme(DER,burun=.030,bant_=((.15,.008),))
    K.son(18.)
