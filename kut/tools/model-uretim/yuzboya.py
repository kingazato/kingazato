"""yuzboya.py [ad ...]: kahramanın kendi yüz resminden yüksek çözünürlüklü yüz katmanı (512x512, saydamlıklı webp) üretir.
Yüz, saç, sakal ve renk düzeni aynı kalır. Yalnız: çamurlu göz silinip aynı yere aynı renkte net göz çizilir,
kıl yönünde tel ayrıntısı işlenir, sert gölge yumuşar, ten temizlenir. Çıktı: yz/<ad>.png"""
import sys, numpy as np, cv2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s); lum=lambda a:a@np.array([.3,.59,.11],'f4')
rng=np.random.default_rng(3); S=1024; YY,XX=np.mgrid[0:S,0:S].astype('f4')
# goz: [merkez x, y, genişlik, eğim(derece, dışı yukarı +), üst açıklık, alt açıklık]; iris rengi; kutu: resimde merkez ve yarıçap
C={
 'barbar':dict(kutu=(500,560,400),goz=[(388,411,100,8,.115,.115),(604,406,100,8,.115,.115)],iris=(.20,.105,.045),kapak=(.52,.29,.19),doy=.80,kat=.80,golge=.16,kir=.8),
 'saman':dict(kutu=(520,566,452),goz=[(448,319,88,-2,.145,.12),(648,319,88,-2,.145,.12)],iris=(.27,.36,.40),kapak=(.55,.36,.28),doy=.95,kat=.88,golge=.14,kir=.35),
 'ayca':dict(kutu=(537,480,330),goz=[(431,416,94,6,.185,.14),(652,420,94,6,.185,.14)],iris=(.22,.135,.075),kapak=(.48,.31,.26),doy=1.06,kat=1.10,golge=.10,kir=1.,kirpik=1),
 'demir':dict(kutu=(535,500,380),goz=[(427,350,84,2,.125,.125),(613,353,84,2,.125,.125)],iris=(.23,.31,.36),kapak=(.40,.22,.15),doy=.90,kat=1.08,golge=.24,kir=.75),
 'suikast':dict(kutu=(520,430,330),goz=[(408,396,100,14,.10,.10),(638,396,100,14,.10,.10)],iris=(1.,.23,.03),kapak=(.05,.05,.06),doy=1.,kat=1.05,golge=.06,kir=1.,parla=1),
 'yigit':dict(kutu=(512,512,512),goz=[(322,300,136,5,.165,.13),(702,300,136,5,.165,.13)],iris=(.21,.12,.055),kapak=(.50,.28,.20),doy=.92,kat=1.04,golge=.18,kir=.8),
}
def noise(s,seed): r=np.random.default_rng(seed).standard_normal((S,S)).astype('f4'); r=G(r,s); return r/r.std()
def goz(im,e,c,sol):
    """tek göz: eskisini siler, kapak-ak-iris-kirpik çizer (4 kat örnekleme)"""
    x,y,w,eg,ua,la=e; h=w/2; dis=-1 if sol else 1 # dış köşe yönü
    a=np.radians(eg)*-dis; ca,sa=np.cos(a),np.sin(a); dx,dy=(XX-x),(YY-y); X=(dx*ca+dy*sa)/h*dis; Y=(-dx*sa+dy*ca)/h  # X:+1 dış köşe, Y aşağı +
    k=np.array(c['kapak'],'f4')
    # 1) eski göz: çevre tenle doldur
    m=((X/1.0)**2+((Y+.02)/.30)**2<1).astype('u1')
    if not c.get('parla'):
        b=G(cv2.inpaint((im.clip(0,1)*255).astype('u1'),m,9,cv2.INPAINT_TELEA).astype('f4')/255,5); f=G(m.astype('f4'),6)[...,None]; b=.8*b+.2*k; im=im*(1-f)+b*f
    else:
        f=ss(1.35,.9,np.sqrt((X/1.15)**2+(Y/.6)**2))[...,None]; im=im*(1-f)+k*f
    # 2) biçim: üst kapak iç köşede alçak, tepe noktası biraz içte; alt kapak yayvan
    t=np.clip(X,-1,1); u=-2*ua*(1-np.abs((t+.08)/1.08)**2.3)*(1-.12*t); l=2*la*(1-np.abs((t-.12)/1.12)**2.2); u=np.where(abs(X)<1,u,0); l=np.where(abs(X)<1,l,0); px=1.3/h
    ic=ss(-px,px,Y-u)*ss(-px,px,l-Y)*(abs(X)<1)
    # 3) kapak gölgesi, kıvrım, göz altı
    kv=np.exp(-((Y-u+.20)/.045)**2)*ss(1.05,.6,abs(X)); im=im*(1-.42*kv*(not c.get('parla')))[...,None]
    im=im*(1-.30*np.exp(-((Y-u)/.13)**2)*ss(1.25,.7,abs(X)))[...,None]; im=im*(1+.16*np.exp(-((Y-u+.11)/.05)**2)*ss(.95,.3,abs(X))*(not c.get('parla')))[...,None]
    im=im*(1-.17*np.exp(-((Y-l-.12)/.06)**2)*ss(1.,.5,abs(X)))[...,None]
    # 4) göz akı + iris
    ix,iy=-.04,-.035; ri=.40; R=np.sqrt((X-ix)**2+(Y-iy)**2)/ri; th=np.arctan2(Y-iy,X-ix)
    if c.get('parla'):
        ak=np.zeros((S,S,3),'f4')+np.array([.16,.02,.01],'f4'); g=ss(1.5,.1,np.sqrt(((X-ix)/.62)**2+((Y-iy)/.36)**2)); ak=ak+g[...,None]*np.array([1.05,.20,.02],'f4')+ (g**4)[...,None]*np.array([.2,.55,.18],'f4'); im=im+(ss(2.2,.2,np.sqrt((X/1.1)**2+(Y/.5)**2))**2*(1-ic))[...,None]*np.array([.30,.045,.008],'f4'); iris=0*X; pp=ss(.26,.17,np.sqrt(((X-ix)/.42)**2+((Y-iy))**2)*1.6)*0
    else:
        ak=np.array([.56,.50,.46],'f4')*(1-.38*abs(X)**2.2)[...,None]; ak=ak*(1-np.array([0,.10,.10],'f4')*ss(.45,1.,abs(X))[...,None])
        fib=.5+.5*np.sin(th*23+3*np.sin(th*7)); ir=np.array(c['iris'],'f4')*(.62+.55*ss(.35,.8,R)*(.6+.4*fib)+.35*ss(-.2,.9,(Y-iy)/ri))[...,None]; ir=ir*(1-.72*ss(.80,1.,R))[...,None]; ir=ir*ss(.36,.46,R)[...,None]+.012
        iris=ss(1.04,.94,R); ak=ak*(1-iris[...,None])+ir*iris[...,None]
    ak=ak*(1-.72*np.exp(-np.maximum(Y-u,0)/.12)*(.35 if c.get('parla') else 1))[...,None]
    for (hx,hy,hr,ha) in (((ix-.13*dis if 1 else 0),iy-.06,.055,.75),(ix+.12*dis,iy+.12,.045,.16)): ak=ak+(ss(hr*1.35,hr*.6,np.hypot(X-hx,Y-hy))*ha*(not c.get('parla')))[...,None]
    im=im*(1-ic[...,None])+ak*ic[...,None]
    # 5) kirpik çizgisi, alt kapağın ıslak kenarı
    kp=c.get('kirpik',0); kal=.045+.05*kp*ss(-.6,1,X); ln=ss(kal*1.5,kal*.5,abs(Y-u+kal*.4))*ss(1.10,.94,abs(X)); 
    if kp: # dışa uzanan kirpik
        kq=np.exp(-((Y+.05+.55*(X-.95))/.045)**2)*ss(.82,.95,X)*ss(1.32,1.0,X); ln=np.maximum(ln,kq)
    if not c.get('parla') or 1: im=im*(1-.90*ln[...,None])
    al=ss(.045,.015,abs(Y-l-.012))*ss(1.,.8,abs(X)); im=im*(1-(.30+.2*kp)*al[...,None])
    if not c.get('parla'): is_=ss(.03,.01,abs(Y-l+.03))*ss(.9,.6,abs(X)); im=im+.09*is_[...,None]
    return im
def lic(v,ang,n):
    d=np.stack([np.cos(ang),np.sin(ang)],-1).astype('f4'); o=v.copy()
    for sg in (1,-1):
        X,Y=XX.copy(),YY.copy(); q=d*sg
        for k in range(n):
            X+=q[...,0]*1.5; Y+=q[...,1]*1.5; o+=cv2.remap(v,X,Y,cv2.INTER_LINEAR); 
            if k%3==2: nd=cv2.remap(d,X,Y,cv2.INTER_LINEAR); s=np.sign((nd*q).sum(-1,keepdims=True)); q=nd*np.where(s==0,1,s)
    return o/o.std()
def yap(c):
    f=C[c]; im=cv2.imread('ytex/on.png' if c=='yigit' else f'm3d/views/{c}-yuz.png')[...,::-1].astype('f4')/255
    if c=='yigit': # yara izi asıl resimde tek yanaktaydı, aynalanmıştı: sağdakini komşu tenle kapat
        m=np.zeros((S,S),'u1'); cv2.polylines(m,[np.array([(726,404),(762,425),(800,470),(826,520),(842,575),(848,592)],'i4')],False,255,24); t=cv2.inpaint((im*255).astype('u1'),m,12,cv2.INPAINT_TELEA).astype('f4')/255; g=G(m.astype('f4')/255,4)[...,None]; im=im*(1-g)+(t+.018*noise(1.5,5)[...,None])*g
        bd=np.exp(-(((XX-512)/85)**2+((YY-478)/34)**2)**2)[...,None]; im=im+(np.array([.40,.215,.165],'f4')-im)*bd*np.clip((.24-lum(G(im,2)))/.2,0,1)[...,None]*(.86-.62*ss(30,14,np.minimum(np.hypot((XX-468)/1.3,YY-482),np.hypot((XX-556)/1.3,YY-482))))[...,None] # burun altı siyahlığı
    if c=='barbar': # bıyık altındaki açık nokta
        m=np.zeros((S,S),'u1'); cv2.circle(m,(497,607),17,255,-1); t=cv2.inpaint((im*255).astype('u1'),m,7,cv2.INPAINT_TELEA).astype('f4')/255; g=G(m.astype('f4')/255,3)[...,None]; im=im*(1-g)+t*g
    g=lum(im); A=im.copy()
    # ışık dengesi: geniş gölge açılır, patlak ışık kısılır, iki yanak birbirine yaklaşır
    ten=ss(.05,.16,G(im[...,0]-im[...,2],3))*ss(.13,.28,G(g,3)); 
    L=G(g,46); La=.5*(L+L[:,::-1]) if c in('yigit',) else L; hedef=(L**.72)*(.40**.28); r=np.clip(hedef/np.maximum(L,.03),.75,1.9); im=im*(1+(r-1)*(.35+.65*ten)*(f['golge']/.16)*.55)[...,None]
    l_=lum(im); im=im*(1-.45*ss(.55,.95,l_)*(1-.6/np.maximum(l_,.6)))[...,None]
    m_=lum(im)[...,None]; im=m_+(im-m_)*(1+(f['doy']-1)*ten)[...,None]; im=im*f['kat']
    if c=='ayca': # yüz ovalinin kenarındaki soluk mavimsi yansıma ten rengine çekilir
        ov=ss(1.05,.98,np.sqrt(((XX-532)/207)**2+((YY-482)/294)**2))*ss(300,360,YY); l_=lum(im); sa=(im[...,0]-im[...,2])/np.maximum(l_,.05); w=ov*ss(.55,.36,G(sa,4))*ss(.13,.22,G(l_,3))*(1-ss(70,50,np.hypot((XX-541)/1.5,YY-640))); w=G(w,7); hd=np.array([1.30,.93,.76],'f4')*(np.minimum(l_,.46)*.92)[...,None]; im=im+(hd-im)*w[...,None]
    # ten: leke ve boyama izleri yumuşar, gözenek gelir
    y=cv2.bilateralFilter(im.astype('f4'),9,.07,5); im=im+(y-im)*(ten*(1-f['kir']*.55))[...,None]
    im=im*(1+ten*(.011*noise(1.1,11)+.013*noise(3,12)))[...,None]; im=im*(1+(ten*.022*noise(30,13))[...,None]*np.array([.6,-.7,-.7],'f4'))
    # kıl: kaş, sakal, saç: resmin kendi çizgi yönünde ince tel
    gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3); s_=9.; Jx,Jy,Jq=G(gx*gx,s_),G(gy*gy,s_),G(gx*gy,s_); ang=.5*np.arctan2(2*Jq,Jx-Jy)+np.pi/2
    if c!='suikast':
        gri=ss(.10,.05,G(im.max(-1)-im.min(-1),4)) if c=='saman' else 0*g; koyu=ss(.30,.15,G(g,3))
        kil=np.maximum(gri*ss(410,470,YY+0*XX) if c=='saman' else koyu,0); kil=G(np.clip(kil*(1-ten*(.9 if c!='saman' else .6)),0,1),2); 
        for (x,yy_,w,*_) in f['goz']: kil=kil*(1-ss(1.3,.8,np.sqrt(((XX-x)/w*1.7)**2+((YY-yy_)/w*2.6)**2)))
        te=lic(noise(.8,21),ang,10); t2=lic(noise(1.9,22),ang,16); st=np.clip(.6*te+.6*t2,-2.2,2.2); im=im*(1+kil*(.13 if c=='saman' else .10)*st)[...,None]+(kil*np.clip(st,0,2)*.009)[...,None]*(np.array([1,.86,.72],'f4') if c!='demir' else np.array([.9,.95,1],'f4'))
    # keskinlik
    im=im+(.45*(1-.5*ten))[...,None]*(im-G(im,1.6))+(.24*(1-.4*ten))[...,None]*(im-G(im,5)); im=np.clip(im,0,1.2)
    for i,e in enumerate(f['goz']): im=goz(im,e,f,i==0)
    x,y,r=f['kutu']; M=cv2.warpAffine(np.clip(im,0,1),np.array([[256/r,0,256-x*256/r],[0,256/r,256-y*256/r]],'f4'),(512,512),flags=cv2.INTER_AREA if r>300 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if c=='yigit':
        k=np.load('ytex/on.npz'); al=np.ones((S,S),'f4'); al[k['nz']<.05]=0; al=al*ss(150,215,YY+.00012*(XX-512)**2)*ss(925,850,YY)*ss(420,340,abs(XX-512)+.00035*np.maximum(YY-600,0)**2); al=G(al,6); al=cv2.resize(al,(512,512),interpolation=cv2.INTER_AREA)
    else: v,u_=np.mgrid[0:512,0:512]/255.5-1; q=(abs(u_)**3+abs(v)**3)**(1/3); al=ss(.98,.72,q).astype('f4')
    cv2.imwrite(f'yz/{c}.png',(np.dstack([M[...,::-1],al]).clip(0,1)*255+.5).astype('u1'))
    # oyun için sayılar: kutu ve gözler (doku oranı, v yukarı)
    B={'barbar':(-.002,.915,.085),'suikast':(.01,.895,.085),'saman':(.014,.825,.085),'ayca':(.006,.925,.078),'demir':(.015,.905,.088)}.get(c)
    if B: bx=(x/512-1)*B[2]+B[0]; by=(1-y/512)*B[2]+B[1]; br=r/512*B[2]; ku=(2*bx,2*by-1,2*br)
    else: ku=(0,1.645,.105)
    n=lambda e:[(e[0]-x)/r*.5+.5,.5-(e[1]-y)/r*.5]
    print(f"  {c}: {{ kutu: {[round(v,4) for v in ku]}, goz: {[round(v,4) for v in n(f['goz'][0])+n(f['goz'][1])]}, boy: {[round(f['goz'][0][2]/r*.25*1.0,4),round(f['goz'][0][2]/r*.25*(f['goz'][0][4]+f['goz'][0][5]),4)]} }},")
if __name__=='__main__':
    for c in sys.argv[1:] or C: yap(c)
