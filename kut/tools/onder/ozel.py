"""Önderlere özgü malzemeler."""
import malzeme as Z; from malzeme import *; from malzeme import mal, MAL
def boyali(c,L):
    """yontu dilimlerini kendi malzemesiyle harmanlar. L: (tür, renk, koyu)"""
    out=None
    for i,(t,r,k) in enumerate(L):
        w=c['dil'][:,i] if i<c['dil'].shape[1] else np.zeros(c['n']); q=MAL[t]({**c,'renk':r,'koyu':k,'renk2':k,'acik':r} if t!='celik' else {**c,'orta':r,'koyu':k}); q=(q[0]*w[:,None],q[1]*w,q[2]*w,q[3]*w); out=q if out is None else tuple(a+b for a,b in zip(out,q))
    return out
@mal
def govdeli(c): return boyali(c,c['boyalar'])
@mal
def ayna_tamga(c):
    m=celik(c); P=c['P']; x,y=P[:,0]/.112,(P[:,1]-1.375)/.112; r=np.hypot(x,y); al=sm(r,.84,.88)+np.exp(-((r-.42)/.03)**2); t=sm(np.abs(x),.075,.045)*sm(np.abs(y),.36,.33)+sm(np.abs(np.abs(x)-.0-.55*(y-.02)*1.),.06,.03)*sm(y,.02,.05)*sm(y,.36,.33); isn=np.exp(-((np.mod(np.arctan2(x,y)*6/np.pi+.5,1)-.5)/.16)**2)*sm(r,.50,.54)*sm(r,.82,.78); return yaldiz(m,c,.0018,al+t+isn*.9)
@mal
def tolga(c):
    m=celik({**c,'koyu':'#1c1f27','orta':'#4d5563'}); a,b=c['a']*12,c['b']; k=np.abs(np.mod(a+.0,1)-.5)*2; dik=np.exp(-((1-k)/.07)**2); y=np.mod(b*7,1); dal=np.exp(-((np.abs(np.mod(a,1)-.5)*2-.42*np.abs(sin(b*9*pi)))/.09)**2)*sm(b,.85,.70)*sm(b,.10,.16); return yaldiz(m,c,.0014,dik*.95+dal*.55)
@mal
def maske(c):
    m=list(celik({**c,'koyu':'#2a2d35','orta':'#6d7480','acik':'#dfe5ee'})); d=c['dil']; m=list(yaldiz(tuple(m),c,.0004,d[:,1]*sm(gur(c['P']*np.array([1,.5,1]),420),.15,.45))); g=d[:,2]; m[0]=mix(m[0],hx('#050304'),g); m[2]=m[2]*(1-g)+.8*g; m[3]=m[3]*(1-g); P=c['P']; ciz=np.exp(-((P[:,0]+.052+(P[:,1]-1.74)*.35)/.0016)**2)*sm(P[:,1],1.70,1.715)*sm(P[:,1],1.80,1.79); m[1]=m[1]-ciz*.0012; m[0]=mix(m[0],hx('#101014'),ciz*.8); return tuple(m)
@mal
def namlu(c):
    m=list(celik({**c,'koyu':'#3a3e48','orta':'#8d96a4','acik':'#f2f6fc'})); b=c['b']; a=c['a']; f=fbm(c['P'],55); yz=np.exp(-((np.abs(np.mod(a*2,1)-.5)-.0)/.10)**2)*sm(b,.05,.09)*sm(b,.62,.56); k=np.clip(yz*(.5+.5*sign_(np.mod(b*26,1)-.5)),0,1); m=list(yaldiz(tuple(m),c,-.0006,k*.9)); r=np.exp(-((np.abs(np.mod(a*2,1)-.5)-.30)/.03)**2)*sm(b,.92,.8); m[1]=m[1]-r*.0010; e=mix(dolu(c['n'],'#ff3a14'),hx('#ffb35a'),f)*(k*.55)[:,None]; return (*m,e)
sign_=lambda x:np.tanh(x*12)
@mal
def kalkan(c):
    a,b=c['a']*2*pi,c['b']; P=c['P']; m=celik({**c,'koyu':'#1c1e25','orta':'#4a505c'}); lak=mix(dolu(c['n'],'#4d0b0e'),hx('#a11c1c'),fbm(P,14)*1.2); f=fbm(P,80); as_=sm(f+asinma(c)*.4,.62,.74); ic=sm(b,.24,.26)*sm(b,.80,.78); C=mix(m[0],lak,ic*(1-as_)); h,r,me=m[1]+ic*(1-as_)*.0005,m[2]*(1-ic)+(.42+.3*as_)*ic,m[3]*(1-ic*(1-as_)*.95)
    isn=np.abs(np.mod(a*8/(2*pi),1)-.5)*2; w=np.clip((b-.26)/.52,0,1); is_=sm(isn,(.62*(1-w)+.02),(.62*(1-w)+.02)-.10)*sm(b,.27,.29)*sm(b,.775,.76); hal=np.exp(-((b-.27)/.012)**2)+np.exp(-((b-.785)/.012)**2)+sm(b,.875,.89); return yaldiz((C,h,r,me),c,.0013,np.clip(is_*.95*(1-as_*.6)+hal+sm(b,.17,.15),0,1))
# ---------------------------------------------------------------- Pas Bey
@mal
def kazan(c):
    """perçinli kazan sacı: dikiş yerleri, perçin sıraları, dikişten sızan kor"""
    m=list(pas(c)); a,b=c['a']*c.get('dik',8),c['b']; P=c['P']; d=np.abs(np.mod(a+.5,1)-.5); dk=np.exp(-(d/.022)**2); f=fbm(P,24); sv=np.mod(P[:,1]*22,1)-.5; pr=np.exp(-(((d-.075)/.030)**2+(sv/.24)**2)); m[1]=m[1]-dk*.0022+sm(pr,.3,.75)*.0024; is_=np.clip(fbm(P,6)-.42,0,1)*1.4; m[0]=mix(m[0]*(1-.55*dk)[:,None],hx('#120c0a'),is_*.7); m[0]=mix(m[0],hx('#a39a92'),sm(pr,.6,.9)*.35); s=dk*sm(f,.50,.62); e=(dolu(c['n'],'#ff5a12')*s[:,None]+hx('#ffc060')*(s**4)[:,None])*.75; return (*m,e)
@mal
def migfer(c): m=list(pas({**c,'asin':1.7})); a=c['a']*2*np.pi; y=c['P'][:,1]; d=sm(np.abs(np.mod(c['a']*8+.5,1)-.5),.05,.02)*sm(y,1.955,1.94)*sm(y,1.76,1.775); m[1]=m[1]+d*.002; del_=sm(np.abs(np.mod((a+np.pi)/.17,1)-.5),.20,.12)*sm(np.abs(y-1.775),.022,.014)*sm(np.abs(np.mod(a+np.pi,2*np.pi)-np.pi),.62,.55); m[0]=mix(m[0],hx('#050303'),del_); m[1]=m[1]-del_*.003; m[3]=m[3]*(1-del_); return tuple(m)
@mal
def cekic(c):
    q=(c['P']-c['cc'])@c['R']; m=list(pas({**c,'asin':1.8})); z=np.abs(q[:,2]); yuz=sm(z,.218,.226); r=np.maximum(np.abs(q[:,0])/.14,np.abs(q[:,1])/.145); f=fbm(c['P'],18); ck,_=hucre(c['P'],15); s=np.exp(-(ck/.045)**2)*(yuz*sm(r,1.05,.55)+sm(z,.13,.20)*.45*(1-yuz)); ate=yuz*sm(r+.35*(f-.5),.75,.15); m[0]=mix(m[0],hx('#1a1311'),yuz*.75); e=dolu(c['n'],'#ff4a0a')*(s*.9+ate*.55)[:,None]+hx('#ffb040')*(s**2*.7+ate**2*.7)[:,None]; m[1]=m[1]-s*.002; return (*m,np.clip(e,0,1))
@mal
def baca(c): m=list(pas(c)); i=sm(c['P'][:,1],1.85,2.10)*(.5+.6*fbm(c['P'],14)); m[0]=mix(m[0],hx('#0d0a09'),i); return tuple(m)
# ---------------------------------------------------------------- Buz Karası
@mal
def buzkara(c):
    P=c['P']; n=c['n']; N=c['N']; ck,hr=hucre(P,8.5,3); c2,_=hucre(P,30,5); f,g,k=fbm(P,14),fbm(P,60),fbm(P,240); d=c['dil']; agiz=d[:,2] if d.shape[1]>2 else 0*f
    col=mix(dolu(n,'#0b0f16'),hx('#2a3644'),.1+.8*f+.25*(hr-.5)); col=mix(col,hx('#5a7488'),np.clip((g-.60)*1.8,0,1)*.45); col=mix(col,hx('#8fb4c8'),np.clip(c['db']*4,0,1)*.5)
    kir=sm(N[:,1]+.55*(g-.5)+.30*(f-.5),.45,.85); col=mix(col,hx('#dff2fb'),kir*.80)   # yukarı bakan yüzde kırağı
    s=np.exp(-(ck/(.012+.045*sm(fbm(P,3.),.40,.62)))**2)*sm(f+fbm(P,2.6)*.8,.74,1.02); ince=np.exp(-(c2/.05)**2)*sm(g,.52,.62)*.35; col=mix(col,hx('#04070b'),agiz); e=dolu(n,'#1c8dff')*(s*.85+ince*.4)[:,None]+hx('#c8f4ff')*(s**4*.7)[:,None]; e=e*(1-agiz)[:,None]*(1-.6*kir)[:,None]
    return col,(g-.5)*.0030+(k-.5)*.0009-s*.004-ince*.0012+kir*.0012,np.clip(.52-.18*(1-kir)*(g>.5)+.22*kir,.2,.9),np.full(n,.05),np.clip(e,0,1)
@mal
def buz(c):
    P=c['P']; n=c['n']; b=c['b']; f,g=fbm(P,20),fbm(P,130); ck,_=hucre(P,24,9); u=np.clip(b if not c.get('acik') else .55+0*b,0,1); col=mix(dolu(n,'#1f5c90'),hx('#9fd8f4'),.05+.85*u+.5*(f-.5)); col=mix(col,hx('#eafaff'),np.clip(c['db']*2.2,0,1)*.38+sm(g,.62,.78)*.30); i=np.exp(-(ck/.035)**2)*sm(f,.45,.6); col=mix(col,hx('#ffffff'),i*.6); e=dolu(n,'#2a8fe0')*(.10+.22*(1-u))[:,None]; return col,(g-.5)*.0010-i*.0010,np.clip(.14+.30*sm(g,.55,.75),.1,.6),np.full(n,.02),e
@mal
def tekgoz(c):
    q=(c['P']-c['g0'])/np.array([.056,.052,.050]); r=np.hypot(q[:,0],q[:,1]+.02); a=np.arctan2(q[:,1],q[:,0]); f=fbm(np.c_[np.cos(a)*3,np.sin(a)*3,r*1.2],1.8); n=c['n']; k=sm(r,.66,.60)*(q[:,2]>0); goz=sm(np.abs(q[:,0])/.13+np.abs(q[:,1]+.02)*0,1.,.75)*sm(np.abs(q[:,1]+.02),.50,.44)*(q[:,2]>0); col=mix(dolu(n,'#a9c4d4'),hx('#1b3550'),sm(r,.55,1.05)); dm=np.exp(-(np.abs(np.mod(a*5/np.pi+f*1.4,1)-.5)/.05)**2)*sm(r,.62,.85); col=mix(col,hx('#244e8c'),dm*.6); ir=mix(dolu(n,'#0d63d8'),hx('#b8f6ff'),np.clip(f*1.5-.35+(r<.34)*.3,0,1)); col=mix(col,ir,k); col=mix(col,hx('#02040a'),goz); e=ir*(k*(1-goz))[:,None]*1.0+hx('#3a88c8')*((1-k)*.16)[:,None]; return col,0*f,np.full(n,.10),np.zeros(n),e
# ---------------------------------------------------------------- Yelbeğen'in Gölgesi
def _duman(P): f=fbm(P*np.array([1,.55,1])+fbm(P,3.)[:,None]*.35,7.5,4); return np.clip(1-np.abs(f-.5)*12.5,0,1)**2
@mal
def golge(c):
    P=c['P']; n=c['n']; f,g=fbm(P,11),fbm(P,70); w=_duman(P); d=c.get('dil'); ic=d[:,1] if d is not None and d.shape[1]>1 else 0*f; col=mix(dolu(n,'#07060f'),hx('#262044'),.1+.9*f); col=mix(col,hx('#6d62a8'),np.clip(c['db']*4,0,1)*.55+np.clip(g-.62,0,1)*1.2); col=mix(col,hx('#020106'),ic); e=(dolu(n,'#3a1f9c')*(w*.55)[:,None]+hx('#a88cff')*(w**3*.45)[:,None])*(1-.75*ic)[:,None]*(.35+.65*sm(f,.38,.60))[:,None]; return col,(g-.5)*.0030-w*.0012,np.clip(.58+.25*(g-.5),.3,.9),np.full(n,.05),e
@mal
def golgeserit(c):
    P=c['P']; n=c['n']; b=c['b']; f=fbm(P*np.array([1,.35,1]),16); w=_duman(P); uc=sm(b,.55,1.); col=mix(dolu(n,'#080612'),hx('#2b2350'),.1+.7*f+.3*uc); e=dolu(n,'#4a28b8')*(uc*.55*(.4+f)+w*.28)[:,None]+hx('#b79cff')*(uc**3*.30)[:,None]; return col,(f-.5)*.0030,np.full(n,.8),np.zeros(n),e
@mal
def golgedis(c): n=c['n']; b=np.clip(c['b'],0,1); f=fbm(c['P'],60); col=mix(dolu(n,'#8f86b8'),hx('#f4efff'),np.clip(.25+f,0,1)); return col,(f-.5)*.0006,np.full(n,.32),np.zeros(n),hx('#8f7be0')*(np.full(n,.16))[:,None]
@mal
def aygoz(c): n=c['n']; return dolu(n,'#fff6d0'),np.zeros(n),np.full(n,.4),np.zeros(n),dolu(n,'#ffeaa0')*1.
@mal
def hilal(c): P=c['P']; n=c['n']; f=fbm(P,26); ck,_=hucre(P,34,4); kr=sm(ck,.0,.25)*.4+.6; col=mix(dolu(n,'#d9cfa8'),hx('#fffbe6'),f*1.1); return col*.8,(f-.5)*.004,np.full(n,.5),np.zeros(n),mix(dolu(n,'#e8c878'),hx('#fff7d8'),f)*(kr*.95)[:,None]
# ---------------------------------------------------------------- Yutpa
def pulla(x,y,boy=1.55):
    n=len(x); h=np.zeros(n); e=np.zeros(n); rr=np.zeros(n); bos=np.ones(n,bool)
    for dr in (-1,0):
        r=np.floor(y)+dr; o=np.mod(r,2)*.5; c=np.floor(x-o+.5)+o; dx=x-c; s=(y-r)/boy; w=.60*np.sqrt(np.clip(1-np.clip((s-.30)/.70,0,1)**2.2,0,1)); d=w-np.abs(dx); ic=bos&(d>0)&(s<=1); u=np.clip(np.abs(dx)/np.maximum(w,.05),0,1); hh=(.28+.72*s)*(1-.42*u**2.2); h[ic]=hh[ic]; e[ic]=np.clip(1-d[ic]/.13,0,1); rr[ic]=np.mod(np.sin(c[ic]*12.99+r[ic]*78.23)*43758.5,1); bos&=~ic
    return h,e,rr
SIRTR,YANR,KARINR=hx('#0a2a33'),hx('#1c6a6c'),hx('#d9c79a')
@mal
def yutpaderi(c):
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; u=np.minimum(np.mod(a,1),1-np.mod(a,1)); f,g=fbm(P,9),fbm(P,90); h,e,rr=pulla(a*30,b/.052); sirt=sm(u+.10*(f-.5),.22,.40); col=mix(np.tile(YANR,(n,1)),SIRTR,sirt); ban=np.exp(-((np.mod(b*3.1+.35*(f-.5),1)-.5)/.13)**2)*sm(u,.16,.24); col=mix(col,hx('#061419'),ban*.75); col=col*(.50+.62*h+.25*(rr-.5))[:,None]; col=mix(col,hx('#7fd0b8'),np.clip(h-.80,0,1)*2.2*(1-sirt)); col=mix(col,hx('#03090c'),e*.45)
    kr=sm(u+.012*(g-.5),.150,.128); sv=np.mod(b/.074+.9*(u/.13)**2*.5,1); kh=np.clip(sv/.82,0,1)**.7*(1-sm(sv,.88,1.)); kc=mix(dolu(n,'#7a6238'),KARINR,np.clip(.2+.9*kh,0,1)*(.75+.5*(f-.25))); col=mix(col,kc,kr); H=h*.0048*(1-kr)+kh*.0060*kr+(g-.5)*.0006
    bn=np.exp(-(((u-.205)/.014)**2+((np.mod(b/.16,1)-.5)/.13)**2)); e_=dolu(n,'#2ff0d8')*(bn*.75)[:,None]; return col,H,np.clip(.36-.12*h+.12*kr+.1*(g-.5),.1,.9),np.full(n,.05),e_
@mal
def yutpabas(c):
    P=c['P']; n=c['n']; N=c['N']; f,g,k=fbm(P,9),fbm(P,70),fbm(P,260); d=c['dil']; ag=d[:,1] if d.shape[1]>1 else 0*f; ck,hr=hucre(P*np.array([1,1.0,.8]),46,6); pl=sm(ck,.03,.20); sirt=sm(N[:,1]+.5*(f-.5),-.05,.50); alt=sm(-N[:,1]+.4*(f-.5),.35,.75); col=mix(np.tile(YANR,(n,1)),SIRTR,sirt); col=mix(col,KARINR*.92,alt*.9); col=col*(.62+.40*pl+.35*(hr-.5)*(1-alt))[:,None]; col=mix(col,hx('#061419'),sm(fbm(P,5.5),.56,.64)*(1-alt)*.6); col=mix(col,hx('#8adfc6'),np.clip(c['db']*3,0,1)*.4)
    ic=mix(dolu(n,'#5c1410'),hx('#d0573a'),np.clip(f*1.2,0,1)); col=mix(col,ic,ag); der=sm(P[:,2],.62,.18); e=(hx('#ff6a1c')[None]*(ag*(.10+.45*der))[:,None]); sp=np.exp(-((hucre(P,19,12)[0]-0)/.0)**2) if False else 0
    return col,(pl*.0030*(1-ag)+(g-.5)*.0020+(k-.5)*.0006),np.clip(.40-.14*pl+.20*(g-.5)-.16*ag,.12,.9),np.full(n,.04),np.broadcast_to(e,(n,3)).copy()
@mal
def zar(c):
    """yüzgeç zarı: dikenler arası ışık geçiren deri"""
    P=c['P']; n=c['n']; a,b=c['a'],np.clip(c['b'],0,1); f,g=fbm(P,22),fbm(P,110); kr=np.abs(np.mod(a+.5,1)-.5)*2; col=mix(dolu(n,'#0e4a50'),hx('#e0653a'),sm(b+.35*(f-.5),.22,.92)); col=mix(col,hx('#ffb27a'),sm(b,.80,1.)*.5); dm=np.exp(-((np.mod(a*3+f*.8+b*.6,1)-.5)/.07)**2); col=mix(col,hx('#5a1a14'),dm*.4*b); col=mix(col,hx('#0a2a30'),sm(kr,.22,.05)*.65); e=mix(dolu(n,'#0c5a5a'),hx('#ff7a3a'),b)*(.16+.20*b*(.5+f))[:,None]; return col,dm*.0010+(g-.5)*.0008,np.full(n,.42),np.zeros(n),e
@mal
def yutpadiken(c): b=np.clip(c['b']/max(c['b'].max(),1e-6),0,1); n=c['n']; f=fbm(c['P'],50); col=mix(dolu(n,'#0c2f36'),hx('#f0b088'),sm(b,.45,1.)); return col*(.75+.5*(f-.25))[:,None],(f-.5)*.001,np.full(n,.36),np.zeros(n)
@mal
def balikgoz(c):
    q=(c['P']-c['g0'])/c['gr']; d=c['gd']; z=q@d; yx=np.cross([0,1.,0],d); yx/=np.linalg.norm(yx); x=q@yx; y=q@np.cross(d,yx); r=np.hypot(x,y); n=c['n']; f=fbm(np.c_[np.arctan2(y,x)*2,r*2,0*r],2.4); ir=mix(dolu(n,'#ff8a12'),hx('#fff08a'),np.clip(f*1.4-.2,0,1)); k=sm(r,.80,.74)*(z>0); gb=sm((x/.16)**2+(y/.60)**2,1.05,.8)*(z>0); col=mix(dolu(n,'#0a1416'),ir,k); col=mix(col,hx('#020202'),gb); return col,0*f,np.full(n,.08),np.zeros(n),ir*(k*(1-gb)*.85)[:,None]
# ---------------------------------------------------------------- Al Karısı
@mal
def bakir(c): m=list(Z_metal(c)); b=np.clip(c['b']/max(c['b'].max(),1e-6),0,1); m[0]=mix(m[0],hx('#2f7a62'),sm(fbm(c['P'],40)+.35*(1-b),.62,.86)*.7); return tuple(m)
def Z_metal(c): import malzeme as Z; return Z._metal(c,'#4a1c0c','#b8602c','#ffc896',.26)
@mal
def boncuk(c): h=np.mod(np.floor((c['P'][:,0]+1)*60),3); n=c['n']; col=np.where((h==0)[:,None],hx('#1f6fb8'),np.where((h==1)[:,None],hx('#d8cfa8'),hx('#a01a1a'))); return col*(.6+.6*fbm(c['P'],80))[:,None],np.zeros(n),np.full(n,.22),np.zeros(n)
@mal
def sirma(c):
    m=kumas({**c,'renk':'#2c0a14','renk2':'#0c0206','kir':.3}); a,b=c['a'],c['b']; u=np.minimum(a,1-a); ke=np.maximum(sm(u,.030,.022),np.maximum(sm(b,.030,.018),sm(b,.965,.978))); x=np.mod(a*18+.5*np.mod(np.floor(b*6),2),1)-.5; y=np.mod(b*6,1)-.5; r=np.hypot(x*.9,y); t=np.arctan2(y,x); cic=sm(np.abs(r-.27-.07*cos(t*6)),.055,.02)+sm(r,.10,.06); d=np.exp(-((u-.055)/.006)**2); return yaldiz(m,c,.0014,np.clip(ke+cic*.9*(u>.07)+d,0,1))
@mal
def algoz(c):
    P=c['P'].copy(); g=c['g0']; q=(np.c_[np.abs(P[:,0]),P[:,1:]]-g)/.0155; r=np.hypot(q[:,0]+.05,q[:,1]); n=c['n']; f=fbm(q,2.); k=sm(r,.50,.42)*(q[:,2]>0); gb=sm(r,.15,.10)*(q[:,2]>0); dm=np.exp(-(np.abs(fbm(q,3.1)-.5)*16)**2)*sm(r,.6,.9); col=mix(dolu(n,'#d8cdb8'),hx('#9c1410'),dm*.8); ir=mix(dolu(n,'#ff3020'),hx('#ffd0a0'),np.clip(1-r/.55+(f-.5)*.5,0,1)); col=mix(col,ir,k); col=mix(col,hx('#1a0204'),gb); return col,0*f,np.full(n,.10),np.zeros(n),ir*(k*(1-gb)*.60)[:,None]
@mal
def ten(c):
    """solgun, kül rengi yaşlı ten: damar, kırışık, göz çukuru morluğu, ağızdan inen kızıl leke; parmak uçları kararmış"""
    P=c['P']; n=c['n']; x,y,z=P.T; ax=np.abs(x); f,g,k=fbm(P,22),fbm(P,120),fbm(P,420); col=mix(dolu(n,'#8e9484'),hx('#d2ccb6'),.15+1.0*f); col=mix(col,hx('#7b6a78'),np.clip(.62-c['Ao'],0,1)*.9); dm=np.exp(-(np.abs(fbm(P*np.array([1,.6,1]),17,3)-.5)*22)**2); col=mix(col,hx('#5d6a86'),dm*.42); h=(k-.5)*.0004+(g-.5)*.0006-dm*.0002; r=.52+.16*(g-.5)
    if c['ad']=='yuz':
        ex,ey,ez=.0338,1.735,.126; d=np.hypot((ax-ex)/1.35,(y-ey)/1.0); on=z>.05; go=sm(d,.032,.010)*on; col=mix(col,hx('#38141c'),go*.86); ya=np.exp(-((ax-ex-.004)/.0065)**2)*sm(y,1.728,1.715)*sm(y,1.60,1.68)*on; col=mix(col,hx('#5c1016'),ya*.62*sm(fbm(P*np.array([3,.4,1]),60),.38,.6)+ya*.15)
        kir=np.exp(-(np.abs(np.mod((y-1.775)*88+sin(x*36)*.35,1)-.5)/.13)**2)*sm(y,1.768,1.780)*sm(y,1.835,1.815)*sm(ax,.075,.045)*on; h=h-kir*.0011; col=mix(col,hx('#6a5c54'),kir*.35); nz=np.exp(-((ax-.026-.55*(1.690-y))/.0042)**2)*sm(y,1.700,1.690)*sm(y,1.625,1.645)*on; h=h-nz*.0014; col=mix(col,hx('#5a4844'),nz*.45)
        ag=np.exp(-((y-1.6500+.10*ax*ax*8)/.0042)**2)*sm(ax,.036,.028)*(z>.09); du=np.exp(-((y-1.6500)/.0105)**2)*sm(ax,.032,.020)*(z>.09); col=mix(col,hx('#5a1218'),du*.72); col=mix(col,hx('#140204'),ag*.92); h=h-ag*.0014; ak=np.exp(-(np.abs(np.mod(x*115+.2,1)-.5)/.17)**2)*sm(y,1.6445,1.638)*sm(y,1.585,1.628)*sm(ax,.028,.018)*(z>.07); col=mix(col,hx('#4a0a10'),ak*.55*sm(gur(P,33),.3,.6))
        db=np.exp(-((y-(1.6215+0*x))/.0016)**2)*0; kas=np.exp(-((y-1.757-.18*(ax-.02)+3.*(ax-.034)**2)/.0032)**2)*sm(ax,.012,.018)*sm(ax,.062,.050)*on; col=mix(col,hx('#1c0c10'),kas*.75*sm(gur(np.c_[ax*400,y*120,0*x],1.),.25,.6)); tm=sum(np.exp(-((x**2+(y-q)**2)/s**2)) for q,s in ((1.782,.0036),(1.772,.0026),(1.792,.0026)))*on; col=mix(col,hx('#0f3e46'),np.clip(tm*1.4,0,1)*.85)
    else: t=np.linalg.norm(np.c_[ax,y,z]-c['ha'] if 'ha' in c else np.c_[ax,y,z]*0+9,axis=1); uc=sm(ax,.56,.70); col=mix(col,hx('#2a1410'),uc*.75); r=r-.1*uc
    return col,h,r,np.zeros(n)
# ---------------------------------------------------------------- Demir Ağa
OD=((0,1.36,.28,.30),(-.48,1.66,0,.24),(.40,1.86,0,.17),(0,1.20,-.36,.30),(.74,1.50,.14,.22),(0,1.06,.20,.12)) # ateşin yakın olduğu yerler (x,y,z,yarıçap)
def _kor(c,olcek=4.6,g0=1.):
    """soğuk demirin içindeki kor: dağınık, eğri büğrü çatlaklar; ocak yerlerinde (OD) yoğun; oyunda ısıyla parlar"""
    P=c['P']; ho=np.zeros(c['n'])
    for x,y,z,r in OD: ho=np.maximum(ho,np.exp(-(((P-np.array([x,y,z]))/r)**2).sum(1)))
    ho=np.maximum(ho,sm(P[:,1],.24,.04)); w=np.stack([fbm(P+q,9.,3) for q in (0,7.3,15.1)],1)-.5; Q=P+w*.16; ck,_=hucre(Q*np.array([1,.62,1]),olcek,21); c2,_=hucre(Q,13,22); f=fbm(P,4.2); k=c.get('cat',1.)*g0; g=fbm(P,34); pay=sm(f*.75+ho*.42+.10*k-.06*g,.50,.80); s=np.exp(-(ck/(.004+.022*pay))**2)*sm(pay,.03,.25); ince=np.exp(-(c2/(.006+.026*pay))**2)*sm(pay,.30,.75)*.75; return np.clip(s+ince,0,1)*min(k,1.2)*c.get('az',1.),g
def _tav(c): return hx('#ff2602')[None]*(.075+.115*fbm(c['P'],11))[:,None] # bütün demirde ince kızıllık: soğukken görünmez, kızınca demiri kor eder
def _korisik(c,s): return np.clip(_tav(c)+dolu(c['n'],'#ff4808')*(s*.95)[:,None]+hx('#ffc45a')*(s**3*.75)[:,None],0,1)
@mal
def kapidemir(c):
    """dövme kapı demiri: çekiç izi, tahta tahta ekler, mavimsi kara kabuk, pas akıntısı, çatlakta kor. uc: (y0,y1) bu yükseklik aralığında uç erimiş"""
    P=c['P']; n=c['n']; f,g,k=fbm(P,8),fbm(P,60),fbm(P,230); dv,hr=hucre(P,30,4); iz=np.clip(dv,0,.5)*2; w=asinma(c,1.25); ak=fbm(P*np.array([1,.09,1]),64,2); col=mix(dolu(n,'#12151b'),hx('#454c58'),.10+.75*f+.28*(hr-.5)+.20*iz); pas_=sm(f*.35+ak*.5+(1-c['Ao'])*.30,.56,.80)*.55; col=mix(col,hx('#5a2c14'),pas_); col=mix(col,hx('#a5adb8'),np.clip(w-.15,0,1)*.80); h=iz*.0016+(g-.5)*.0010+(k-.5)*.0004
    if c.get('tahta'): t=np.abs(np.mod(c['a']*c['tahta']+.5,1)-.5); d=np.exp(-(t/.028)**2); h=h-d*.0032; col=mix(col,hx('#08090c'),d*.75)
    s,_=_kor(c); er=0*f
    if c.get('uc'): y0,y1=c['uc']; er=np.clip((P[:,1]-y0)/(y1-y0),0,1)*sm(fbm(P,7)+.25,.35,.60); col=mix(col,hx('#1c1512'),er*.6); s=np.clip(s+er**2*.75*sm(g,.34,.62),0,1); h=h+er*(f-.5)*.006
    col=mix(col,hx('#0a0706'),np.clip(s*1.3,0,1)*.85); h=h-s*.0034; return col,h,np.clip(.44+.30*pas_-.16*w+.18*(g-.5)-.14*er,.2,.92),np.clip(.88-.75*pas_-.3*s,.05,.95),_korisik(c,s)
@mal
def dovme(c):
    """kuşak, çerçeve, perçin: daha açık, kenarı parlak dövme demir"""
    P=c['P']; n=c['n']; f,g=fbm(P,14),fbm(P,90); dv,hr=hucre(P,44,8); w=asinma(c,1.5); ak=fbm(P*np.array([1,.12,1]),70,2); col=mix(dolu(n,'#1b1d22'),hx('#666d78'),.15+.8*f+.2*(hr-.5)); p=sm(f*.3+ak*.5+(1-c['Ao'])*.35,.55,.78)*.6; col=mix(col,hx('#6b3619'),p); col=mix(col,hx('#ccd2da'),np.clip(w-.10,0,1)*.85); return col,np.clip(dv,0,.5)*.0018+(g-.5)*.0008,np.clip(.36+.34*p-.10*w,.18,.9),np.clip(.92-.75*p,.1,.95),_tav(c)*1.15
@mal
def eriyik(c):
    """donmuş akıntı: kara kabuk, akış çizgileri, kabuğun altında kor; uçlar daha sıcak"""
    P=c['P']; n=c['n']; f,g,k=fbm(P,9),fbm(P,48),fbm(P,210); ak=fbm(P*np.array([1,.16,1]),46,3); w=asinma(c,1.1); col=mix(dolu(n,'#111318'),hx('#4a4f5a'),.12+.6*f+.75*(ak-.5)); col=mix(col,hx('#6f757f'),np.clip(w-.1,0,1)*.6); col=mix(col,hx('#3a2016'),sm(g*.5+(1-c['Ao'])*.5,.54,.78)*.30); s,_=_kor(c,5.2); yn=np.exp(-(np.abs(ak-.5)/.020)**2)*sm(f,.50,.64)*.55; s=np.clip(s+yn*c.get('cat',1.),0,1); col=mix(col,hx('#090505'),np.clip(s*1.2,0,1)*.85)
    return col,(ak-.5)*.0075+(g-.5)*.0016-s*.0030,np.clip(.34+.26*(g-.4)+.12*(1-f)-.10*w,.16,.85),np.clip(.82-.35*s,.1,.92),_korisik(c,s)
@mal
def bosluk(c): # zırhın içi: karanlık, dibinde kor
    P=c['P']; n=c['n']; f,g=fbm(P,9),fbm(P,40); s=sm(f*.7+g*.3,.44,.66); return mix(dolu(n,'#050304'),hx('#1c0905'),f),(g-.5)*.003,np.full(n,.9),np.zeros(n),np.clip(dolu(n,'#ff3c06')*(s*.85)[:,None]+hx('#ffbe58')*(s**2.5*.75)[:,None],0,1)
@mal
def surguagiz(c):
    """sürgünün ağzı: alt kenar bilenmiş ve kızgın, gövde dövme"""
    m=list(kapidemir({**c,'cat':.7})); b=np.clip(c['b'],0,1); f=fbm(c['P'],22); k=sm(b+.10*(f-.5),.20,.03); m[0]=mix(m[0],hx('#8d949e'),sm(b,.30,.12)*.75*(1-k)); m[0]=mix(m[0],hx('#1a0d08'),k*.7); m[2]=np.clip(m[2]-.12*sm(b,.30,.12),.16,.9); m[4]=np.clip(m[4]+dolu(c['n'],'#ff4c0a')*(k*(.55+.5*f))[:,None]+hx('#ffcc68')*(k**2*.55)[:,None],0,1); return tuple(m)
@mal
def korocak(c): # göğüs kapısının ardındaki ocak
    P=c['P']; n=c['n']; f=fbm(P*np.array([1,.45,1]),13); s=np.clip(.45+.9*f-2.2*np.abs(P[:,0])/.30*.4,0,1); return dolu(n,'#1a0703'),0*f,np.full(n,.9),np.zeros(n),np.clip(dolu(n,'#ff4a08')*s[:,None]+hx('#ffc860')*(s**3*.8)[:,None],0,1)
# ---------------------------------------------------------------- Yelbeğen (V60)
@mal
def devderi(c):
    """kalın dev derisi: külrengi mor, siğilli, kıvrımda koyu; karında gerilip incelir, içindeki Ay ve damarlar görünür"""
    P=c['P']; n=c['n']; d=c['dil']; f,g,k=fbm(P,6),fbm(P,42),fbm(P,190); ck,hr=hucre(P,34,6); si=sm(hr,.80,.90)*sm(ck,.02,.22)*sm(fbm(P,9),.45,.62)
    col=mix(dolu(n,'#2a2230'),hx('#5d4f63'),.05+1.05*f); col=mix(col,hx('#8c7a82'),np.clip(c['db']*3.4,0,1)*.55+np.clip(c['N'][:,1],0,1)**2*.18); col=mix(col,hx('#6a3f4a'),np.clip(fbm(P,3.4)-.52,0,1)*1.5); col=mix(col,hx('#130e16'),np.clip(.60-c['Ao'],0,1)*1.35); col=mix(col,hx('#8f7a70'),si*.55); h=(g-.5)*.0040+(k-.5)*.0011+si*.0034; r=.62+.18*(g-.5); e=np.zeros((n,3))
    yr=np.exp(-(np.abs(fbm(P*np.array([1.,2.4,1.]),13)-.5)*13)**2); h=h-yr*.0022; col=mix(col,hx('#1c151f'),yr*.45)
    toz=(.16 if c.get('bas') else 1.)*sm(c['N'][:,1]+.55*(f-.5)+.35*(fbm(P,19)-.5),.30,.75)*sm(P[:,1],1.30,1.62); col=mix(col,hx('#b9b6c4'),toz*.50); is_=sm(P[:,1],.62,.12)*(.5+.6*f)+sm(np.abs(P[:,0]),.66,.78)*sm(P[:,1],1.25,.90)*(.4+.6*f); col=mix(col,hx('#17121a'),np.clip(is_,0,1)*.62)
    if c.get('bas'):
        a=np.clip(d[:,1],0,1); go=np.clip(d[:,2],0,1) if d.shape[1]>2 else 0*a; ic=mix(dolu(n,'#2a0709'),hx('#8a2a24'),fbm(P,30)); col=mix(col,ic,a); col=mix(col,hx('#120a10'),go*.85); r=r*(1-a)+.24*a; h=h*(1-a); e=dolu(n,'#ff5a1c')*(a*.10)[:,None]
    elif c['ad']=='beden':
        cy=c['ay'][1]-.005; x,y=P[:,0]/.262,(P[:,1]-cy)/.262; on=sm(P[:,2],.24,.40); rr=np.hypot(x,y); dis=sm(rr,1.0,.93)*on; hal=np.exp(-np.clip(rr-.95,0,9)**2*7)*sm(P[:,2],.10,.36)
        q=np.c_[x,y,0*x]; nn=fbm(q+.7,1.15,4); deniz=sm(nn,.50,.36)*.40*sm(rr,1.02,.80); kr=0*x
        for kx,ky,ks in ((-.42,.38,.17),(.36,-.46,.21),(.50,.30,.12),(-.30,-.52,.13),(.08,.62,.11),(-.66,-.08,.10),(.12,-.12,.09),(.70,-.12,.09),(-.10,.28,.07)): u=np.hypot(x-kx,y-ky)/ks; kr=kr+np.exp(-((u-1)/.16)**2)*.55-sm(u,.95,.70)*.30
        ay=np.clip(.80-deniz+.20*(fbm(q,7.)-.5)+kr*.50+.26*np.exp(-((rr-.93)/.045)**2),.10,1.); dm=np.exp(-(np.abs(fbm(P,8.5,3)-.5)*24)**2); d2=np.exp(-(np.abs(fbm(P+5.,19.,2)-.5)*24)**2)*.5; dm=np.clip(dm+d2,0,1)*hal
        ger=mix(dolu(n,'#6f4e4c'),hx('#b38a78'),fbm(P,12)); col=mix(col,ger,hal*.85); col=mix(col,hx('#3a141a'),dm*(.75-.35*dis)); h=h*(1-hal*.80)+dm*.0024; r=r*(1-hal)+.34*hal
        ren=mix(dolu(n,'#ffb070'),hx('#fff4dc'),np.clip(ay*1.35-.15,0,1)*sm(rr,1.02,.80)); e=ren*(dis*ay)[:,None]*.95+dolu(n,'#d8602c')*(.17*hal*(1-dis)*(1-.8*np.exp(-((rr-1.03)/.035)**2)))[:,None]; e=e*(1-(.62-.30*dis)*dm)[:,None]
        gb=np.exp(-((P[:,0]/.026)**2+((P[:,1]-1.050)/.030)**2))*on; col=mix(col,hx('#1a0c10'),gb*.8); e=e*(1-gb)[:,None]; kc=np.exp(-(np.abs(np.mod(P[:,1]*21+fbm(P,7)*1.8,1)-.5)/.10)**2)*sm(P[:,1],1.42,1.60)*.0; h=h-kc
    return col,h,np.clip(r,.2,.95),np.zeros(n),np.clip(e,0,1)
@mal
def devdis(c): n=c['n']; b=np.clip(c['b'],0,1); f=fbm(c['P'],60); col=mix(dolu(n,'#6b4a2c'),hx('#e6d7b0'),np.clip(.05+1.5*b+.5*(f-.5),0,1)); return col,(f-.5)*.0009,np.full(n,.38),np.zeros(n)
@mal
def devgoz(c):
    P=c['P']; n=c['n']; K_=np.array([1.,0,0]); out=dolu(n,'#c9a24a'); e=np.zeros((n,3)); gb=np.zeros(n)
    for o,R,s in c['gz']: q=(P-o)@R/(.0165*s); m=(np.linalg.norm(P-o,axis=1)<.03*s); r=np.hypot(q[:,0]*1.6,q[:,1]); g=sm(r,.30,.20)*(q[:,2]>0)*m; gb=np.maximum(gb,g); w=np.clip(1-np.hypot(q[:,0],q[:,1]),0,1)*(q[:,2]>0)*m; e=np.maximum(e,mix(dolu(n,'#e85a10'),hx('#ffd870'),w)*(.35+.65*w)[:,None]*m[:,None])
    col=mix(out,hx('#0a0504'),gb); return col,0*gb,np.full(n,.14),np.zeros(n),e*(1-gb)[:,None]*.9
@mal
def devkil(c): return kil({**c,'dip':'#0c090d','renk':'#2a2129','uc':'#5d4a50'})
@mal
def devpost(c):
    """yamalı kaba post: kürk dışa bakar, eteği yırtık"""
    P=c['P']; n=c['n']; a,b=c['a'],c['b']; t=gur(np.c_[a*42,b*3.4,a*0],2.2)*.6+gur(np.c_[a*120,b*7,a*0],2.)*.4; f=fbm(P,5); col=mix(dolu(n,'#2a1c13'),hx('#7a5b3c'),.05+1.1*t*(.5+f)); col=mix(col,hx('#b59a70'),np.clip(t-.60,0,1)*1.3); col=mix(col,hx('#120b08'),sm(b,.80,1.)*.7+np.clip(.6-c['Ao'],0,1)); return col,t*.0042,np.full(n,.86),np.zeros(n)
@mal
def halat(c): b=c['a']; P=c['P']; n=c['n']; t=gur(np.c_[c['a']*8,c['b']*90,0*b],1.6); col=mix(dolu(n,c.get('koyu','#3a2a18')),hx(c.get('renk','#a5855a')),.1+t); return col,(t-.5)*.0026,np.full(n,.85),np.zeros(n)
@mal
def karakazan(c):
    """isli dövme kazan: ağzında köz, dibinde yıldız gibi parlayan çatlaklar"""
    P=c['P']; n=c['n']; q=(P-c['kc'])@c['kr']; f,g=fbm(P,16),fbm(P,75); cu,_=hucre(P,26,2); do=np.clip(1-cu*2.2,0,1); col=mix(dolu(n,'#0b0a0c'),hx('#33302f'),.05+.9*f); col=mix(col,hx('#6d6660'),np.clip(c['db']*3,0,1)*.6); pa=sm(fbm(P,8),.58,.72); col=mix(col,hx('#4a2a18'),pa*.45); rr=np.hypot(q[:,0],q[:,1]); ic=sm(rr,.218,.205)*sm(q[:,2],-.17,-.13)*(np.einsum('ij,ij->i',c['N'],np.tile(c['kr'][:,2],(n,1)))>-.35)*sm(q[:,2],.165,.150); ck,_=hucre(P,20,9); s=np.exp(-(ck/.07)**2)*sm(q[:,2],.12,-.08)*ic; e=dolu(n,'#ff4a0c')*(s*.9+ic*.10*sm(q[:,2],.05,-.12))[:,None]+hx('#ffc060')*(s**3*.6)[:,None]; return col,(g-.5)*.0014+(f-.5)*.003-do*.0008,np.clip(.55+.2*(g-.5)+.2*pa,.3,.9),np.clip(.75-.5*pa-.6*ic,0,1),np.clip(e,0,1)
@mal
def calikok(c):
    """sökülmüş kök ve çalı gövdesi: lifli kabuk, kırıkta açık odun, aralarında Ay tozu"""
    E_,RS=c['cz']; P=c['P']; n=c['n']; q=(P-E_)@RS; a=np.arctan2(q[:,0],q[:,1]); g=gur(np.c_[a*3.2,q[:,2]*7,0*a],2.2)*.6+gur(np.c_[a*9.,q[:,2]*26,0*a],1.8)*.4; f=fbm(P,24); col=mix(dolu(n,'#241810'),hx('#6b4c33'),.05+1.1*g); col=mix(col,hx('#a98a68'),np.clip(c['db']*3,0,1)*.45); to=sm(fbm(P,11),.52,.68)*sm(q[:,2],.70,.88); col=mix(col,hx('#c9cfdc'),to*.62); col=mix(col,hx('#0e0907'),np.clip(.6-c['Ao'],0,1)*1.2); e=hx('#a9c4ff')*(sm(fbm(P,30),.62,.74)*to*.22)[:,None]; return col,(g-.5)*.0056,np.full(n,.84),np.zeros(n),e
@mal
def coyunderi(c):
    """isli dev derisi: kül kahvesi, yanık izli; döküme yakın yerlerde kızarmış"""
    P=c['P']; n=c['n']; d=c['dil']; f,g,k=fbm(P,6),fbm(P,42),fbm(P,190); ck,hr=hucre(P,30,8); si=sm(hr,.82,.92)*sm(ck,.02,.22)*sm(fbm(P,9),.45,.62)
    col=mix(dolu(n,'#4a3b33'),hx('#94796a'),.10+1.0*f); col=mix(col,hx('#c9b09c'),np.clip(c['db']*3.4,0,1)*.62+np.clip(c['N'][:,1],0,1)**2*.30); col=mix(col,hx('#96503a'),np.clip(fbm(P,3.6)-.50,0,1)*1.7); col=mix(col,hx('#110c0a'),np.clip(.60-c['Ao'],0,1)*1.35); col=mix(col,hx('#b39a88'),si*.5); h=(g-.5)*.0042+(k-.5)*.0011+si*.0032; r=.64+.18*(g-.5); e=np.zeros((n,3))
    yr=np.exp(-(np.abs(fbm(P*np.array([1.,2.4,1.]),13)-.5)*13)**2); h=h-yr*.0022; col=mix(col,hx('#1a1210'),yr*.45)
    ya=sm(P[:,0]+.35*(fbm(P,8)-.5),.18,.46)*sm(P[:,1],1.28,1.50)*(P[:,1]<1.85); col=mix(col,hx('#8a2f18'),ya*.55*sm(f,.35,.6)); col=mix(col,hx('#140e0c'),ya*sm(f,.55,.40)*.6); is_=sm(P[:,1],.62,.12)*(.5+.6*f)+sm(np.abs(P[:,0]),.68,.80)*sm(P[:,1],1.20,.85)*(.45+.6*f); col=mix(col,hx('#120e0d'),np.clip(is_,0,1)*.52)
    if c.get('bas'):
        a=np.clip(d[:,1],0,1); go=np.clip(d[:,2],0,1) if d.shape[1]>2 else 0*a; ic=mix(dolu(n,'#260806'),hx('#84281c'),fbm(P,30)); col=mix(col,ic,a); col=mix(col,hx('#0e0807'),go*.85); r=r*(1-a)+.24*a; h=h*(1-a); e=dolu(n,'#ff5a1c')*(a*.14)[:,None]
    return col,h,r,np.zeros(n),e
@mal
def dokum(c):
    """dökme demir (çoyun): karıncalı, mat, kalıp dikişli; kenarı sıyrık. kor: çatlaklardaki köz (0..1), parlak: el değdikçe parlayan parça"""
    P=c['P']; n=c['n']; f,g,k,m=fbm(P,9),fbm(P,48),fbm(P,170),gur(P,420); w=asinma(c,1.15); pk=c.get('parlak',0.); col=mix(dolu(n,'#19181b'),hx('#565459'),.10+.85*g*(.6+.8*f)); col=mix(col,hx('#9a989e'),np.clip(w*.75+pk*.28*g,0,1)); pa=sm(fbm(P+9.,7),.56,.72)*(1-.6*pk); col=mix(col,mix(dolu(n,'#3f2012'),hx('#7d4322'),k),pa*.50); oy=sm(k,.64,.78); col=mix(col,hx('#070607'),oy*.55+np.clip(.62-c['Ao'],0,1)*1.1); h=(g-.5)*.0034+(m-.5)*.0010-oy*.0022; r=np.clip(.62+.16*(g-.5)+.18*pa-.22*w-.20*pk,.24,.95); me=np.clip(.82-.45*pa-.2*oy,.1,.95); e=np.zeros((n,3)); ko=c.get('kor',0.)
    if ko:
        ck,_=hucre(P+.09*(fbm(P,11)[:,None]-.5)+.03*(fbm(P+4.,33)[:,None]-.5),5.2,5); bl=sm(fbm(P+2.,4.4),.53,.64)*ko; in_=.012+.030*fbm(P,21)**2; s=np.exp(-(ck/in_)**2)*bl; s2=np.exp(-(ck/.085)**2)*bl; e=_korisik(c,np.clip(s*.80+s2*.12,0,1))*np.clip(s*1.3+s2*.45,0,1)[:,None]; col=mix(col,hx('#140805'),np.clip(s+s2*.4,0,1)*.8); h=h-s*.0045-s2*.001
    if c.get('agiz'): t=np.clip(c['b'],0,1); q=sm(t,.955,.985); e=np.maximum(e,_korisik(c,q*(.55+.6*f))*q[:,None])
    if 'kr' in c: q=(P-c['ko'])@c['kr']; ic=sm(q[:,2]/c['kb'],.46,.22)*sm(np.hypot(q[:,0],q[:,1])/c['kb'],.62,.30)*(c['N']@c['kr'][:,2]>.0); e=np.maximum(e,_korisik(c,np.clip(ic*(.35+.5*g),0,1))*ic[:,None]*.8)
    return col,h,r,me,np.clip(e,0,1)
@mal
def kulakkoz(c): # kulağın dibi: can kuşunun yuvası, közlü
    P=c['P']; n=c['n']; r=np.linalg.norm(P-c['ko'],axis=1)/c['kb']; f=fbm(P,34); s=np.clip((1.15-r)*(.55+.8*f),0,1); return mix(dolu(n,'#1a0703'),hx('#ff7a26'),s),(f-.5)*.004,np.full(n,.7),np.zeros(n),np.clip(dolu(n,'#ff4a0c')*s[:,None]+hx('#ffd080')*(s**3*.7)[:,None],0,1)
@mal
def coyungoz(c): # kor sarısı iri göz, dik yarık bebek
    P=c['P']; n=c['n']; q=np.zeros((n,3)); en=np.full(n,9.)
    for o,R,s in c['gz']: t=(P-np.asarray(o))@np.asarray(R)/s; dd=np.linalg.norm(t,axis=1); k=dd<en; q[k]=t[k]; en[k]=dd[k]
    x,y=q[:,0]/.0165,q[:,1]/.0125; rr=np.hypot(x,y*.9); iris=sm(rr,.80,.62); beb=np.exp(-((x/.30)**2+(y/.55)**2)**1.6); col=mix(dolu(n,'#c9b190'),hx('#e8871e'),iris); col=mix(col,hx('#ffd35a'),iris*sm(rr,.55,.20)); col=mix(col,hx('#120504'),np.clip(beb,0,1)); return col,np.zeros(n),np.full(n,.22),np.zeros(n),mix(dolu(n,'#000000'),hx('#ff9a2a'),iris*(1-np.clip(beb,0,1)))*.55
MAL.update({k:v for k,v in Z.MAL.items()})
