"""Tanrı bineklerinin ortak araçları. Gerekenler: pip install numpy scipy scikit-image fast-simplification; npm i meshoptimizer.
Kullanım (boş bir klasörde): python3 …/tools/yontu/evren.py && node …/tools/yontu/sikistir.mjs evren  → src/assets/models/evren.glb"""
from yont import *; from rig import rig,MODEL; import time
T0=time.time()
def ac(ad): R,_=rig(MODEL+ad+'.glb'); return Yontu(R)
def duzelt(isim): return [i.replace('Front','Front.').replace('Hind','Hind.') for i in isim]
def hazir(Y,h,ucgen): v,f=Y.ag(h,ucgen); n,C,M,A,W,isim=Y.nitelik(v); print('ağ',round(time.time()-T0,1),len(f)); return v,f,n,C,M,A,W,duzelt(isim)
def ust(K,z,x=0): return float(K.isinla(np.array([[x,.9,z]]),np.array([[0,1.,0]]),1.6,0)[0][1])
def bitir(ad,parca,**ek): yaz(parca,ad+'.glb',ek); print(ad,round(time.time()-T0,1),'s')
def karis(C,k,renk): return C*(1-k[:,None])+hexc(renk)*k[:,None]
def toynakli(Y,on,x,uz,diz,bil,ay,r,renk,alt,toy,mat,omuz,B='Back',catal=False,toymat=(.35,.4,0),iri=0):
    """toynaklı bacak. uz…ay: (y,z). r: yarıçaplar [üst, diz üstü, diz, bilek, topuk]"""
    o=on=='Front'; k0,k1,k2,k3=on+'*',on+'Lower*',on+'Ankle*',on+'Paw*'
    Y.elips((x*.92,uz[0]+.02,uz[1]),omuz,{B:.5,k0:.5},renk,.09,rot=(.18 if o else -.28,0,0),mat=mat); Y.koni((x,uz[0]-.12,uz[1]),(x,*diz),r[0],r[1],k0,renk,.07,mat=mat)
    Y.koni((x,*diz),(x,*bil),r[1]*.98,r[2],k1,renk,.04,mat=mat); Y.elips((x,bil[0],bil[1]+(.008 if o else -.010)),(r[2]*1.22,r[2]*1.45,r[2]*1.28),{k1:.5,k2:.5},alt,.03,mat=mat)
    Y.koni((x,*bil),(x,.17,ay[1]-.012),r[3],r[3]*.88,k2,alt,.03,mat=mat); Y.elips((x,.155,ay[1]-.008),(r[4],r[4]*1.05,r[4]*1.1),{k2:.4,k3:.6},alt,.025,mat=mat)
    if catal:
        for i in (-1,1): Y.koni((x+i*r[4]*.55,.115,ay[1]+.02),(x+i*r[4]*.72,.035,ay[1]+.055),r[4]*.78,r[4]*.98,k3,toy,.018,mat=toymat)
    elif iri: Y.koni((x,.128,ay[1]+.006),(x,.028,ay[1]+.052),r[4]*1.02,r[4]*iri,k3,toy,.012,sx=.94,mat=toymat) # geniş, düz tabanlı toynak; ön duvar ~50°
    else: Y.koni((x,.12,ay[1]+.012),(x,.035,ay[1]+.045),r[4]*.95,r[4]*1.38,k3,toy,.018,mat=toymat)
    Y.elips((x,-.045,ay[1]+.04),(.2,.045,.2),k3,toy,.006,op='-')
def tuyag(M,p0,p1,g,w,renk,uc,kemik,mat=(.6,.1,0,0),uis=0,esik=.7,L=7,kiv=.05):
    """tek tüy: ortası bombeli iki yarım yaprak"""
    p0,p1=np.array(p0,float),np.array(p1,float); d=p1-p0; l=np.linalg.norm(d); d/=l; g=np.array(g,float); g-=d*(g@d); g/=np.linalg.norm(g); n=np.cross(d,g); v=[];no=[];c=[];mm=[]
    for i in range(L+1):
        t=i/L; k=np.sin(np.pi*min(1,.10+t*.52))*(np.sqrt(max(0,1-((t-.74)/.26)**2)) if t>.74 else 1); m=p0+d*l*t+g*(-kiv*l*4*t*(1-t))
        u=float(ss(esik,1,t)) if esik<1 else 0.; r=hexc(renk)*(1-u)+hexc(uc)*u
        for s_,h,q in ((-1,0,.72),(0,.10,1.),(1,0,.86)): v.append(m+g*w*k*s_+n*w*h*k); nn=n+g*s_*.45; no.append(nn/np.linalg.norm(nn)); c.append(r*q*(.7+.4*t)); mm.append((mat[0],mat[1],uis*u,0))
    f=[]
    for i in range(L):
        for s_ in (0,1): o=i*3+s_; f+=[[o,o+1,o+3],[o+1,o+4,o+3]]
    M.kat(np.array(v,F),np.array(no,F),np.array(c,F),np.array(mm,F),np.ones((len(v),1),F),[kemik],np.array(f,np.int32))
def tuykanat(M,kol,ac,boy,renkler,kemik_renk,uc,kemik='Back',n=15,uis=.8,mat=(.6,.1,0,0),geri=.32,en=.062,esik=(.7,.8),kok=0):
    """tüylü kanat (sağ yan): kol eğrisi boyunca üç sıra tüy. ac: içten dışa açı (x-y düzleminde), geri: arkaya yatma"""
    C=lambda t: bez(kol,60)[int(round(t*59))]
    for sira,(N,t0,t1,L0,L1,w,dz,e) in enumerate(((n,.12,1.,.55,1.,1.,0,esik[0]),(n-2,.08,.95,.34,.58,.92,.022,esik[1]),(n-3,.05,.92,.18,.32,.82,.04,1.01))):
        for i in range(N):
            q=i/(N-1); a=ac[0]+(ac[1]-ac[0])*q**1.2; L=boy*(L0+(L1-L0)*np.sin(np.pi*min(1,.12+q*.62))); p=C(max(t0,kok)+(t1-max(t0,kok))*q)+np.array([0,0,dz-.004*i]); d=np.array([np.cos(a),np.sin(a),-geri*(1-.35*q)]); d/=np.linalg.norm(d); g=np.array([-np.sin(a),np.cos(a),0]); tuyag(M,p,p+d*L,g,en*w*(.8+.4*q),renkler[sira],uc,kemik,mat,uis,e)
    tupag(M,[np.array(p)+np.array([0,0,.02]) for p in kol],lambda t:.026*(1-t)+.007,kemik_renk,kemik,16,7,mat,ayna=False)

def goz(G,c,r,renk,kemik,z=.5,yon=(1,.05,.4),ak=(1,1,1)):
    """koyu göz yuvarı, içinde parlayan bebek (iki yan)"""
    d=np.array(yon,float); d/=np.linalg.norm(d); kure(G,c,r,'#07060a',kemik,(.12,0,0,0),9,True,ak); kure(G,np.array(c)+d*r*.50,r*.66,renk,kemik,(.1,0,z*1.5,0),8,True,ak)
def kalkan(G,c,nrm,yuk,r,kemik,renk,parlak,isikr,n=22,k=1.,isik=.55):
    """yuvarlak dövme kalkan göbeği: kalkık kenar, koyu alan, iç halka, kubbe ve taş (iki yan)"""
    PR=[(1.02,-.03,0),(1.0,.02,1),(.93,.045,1),(.86,.030,1),(.84,.012,0),(.62,.020,0),(.48,.034,0),(.46,.060,1),(.38,.062,1),(.36,.044,0),(.24,.075,0),(.12,.092,0),(0,.096,0)]
    for sg in (1,-1):
        q=np.array([sg,1,1.]); d=np.array(nrm,float)*q; d/=np.linalg.norm(d); b=np.array(yuk,float)*q; b-=d*(b@d); b/=np.linalg.norm(b); a=np.cross(b,d); C_=np.array(c,float)*q; vv=[];no=[];cc=[];mm=[]
        for j,(u,h,p) in enumerate(PR):
            u0,h0,_=PR[max(j-1,0)]; u1,h1,_=PR[min(j+1,len(PR)-1)]; tu,th=(u1-u0)*r,(h1-h0)*r*k*2.2; nn=np.array([-th,tu]); nn=-nn if nn[1]<0 else nn; nn=nn/max(np.hypot(*nn),1e-9)
            for i in range(n): t=i/n*2*np.pi; o=a*np.cos(t)+b*np.sin(t); w=1+.012*np.sin(t*5); vv.append(C_+o*u*r*w+d*(h*r*k*2.2-.05*(np.cos(t)*u)**2*r)); no.append(d*nn[1]+o*nn[0]); cc.append(hexc(parlak if p else renk)*(1 if p else .72+.35*(i%2) if .3<u<.8 else .9)); mm.append((.30,1,0,0) if p else (.52,.6,0,0))
        f=[]
        for j in range(len(PR)-1):
            for i in range(n): p,q_=j*n+i,j*n+(i+1)%n; f+=[[p,q_,p+n],[q_,q_+n,p+n]]
        f=np.array(f,np.int32); vv=np.array(vv,F); no=np.array(no,F); e=np.cross(vv[f[:,1]]-vv[f[:,0]],vv[f[:,2]]-vv[f[:,0]]); f=f[:,::-1] if (e*no[f[:,0]]).sum()<0 else f
        kd={x.replace('*','L' if sg>0 else 'R'):w for x,w in kemik.items()}; G.kat(vv,no,np.array(cc,F),np.array(mm,F),np.tile(np.array(list(kd.values()),F),(len(vv),1)),list(kd),f)
        kure(G,C_+d*r*k*.215,r*.13,isikr,list(kd)[0],(.1,0,isik,0),7,False)
        for i in range(8): t=(i+.5)/8*2*np.pi; kure(G,C_+(a*np.cos(t)+b*np.sin(t))*r*.73+d*r*k*.045,r*.035,parlak,list(kd)[0],(.3,1,0,0),4,False)
