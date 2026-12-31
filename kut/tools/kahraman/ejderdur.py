"""ejderdur.py: Ağacın Ejderhası'nın duruşları. Boyun ve gövde bir eğri olarak verilir; eklemler eğri üstünde eşit aralıkla yürütülür, dönüşler kuaterniyon olarak $CIKTI/ejder2/klip.json'a yazılır (yalin.mjs okur)."""
import os,sys,json,numpy as np; from dev import egri,nrm,don,v3; from scipy.spatial.transform import Rotation as Q_
NK,LK=33,.47; gir=lambda t:.50*np.interp(t,[0,.03,.10,.20,.34,.50,.66,.82,.94,1],[.66,.70,.80,.98,1.10,1.02,.78,.46,.17,.04])
YER=[(0,-1.0),(.18,-2.05),(.95,-2.95),(2.15,-3.0),(3.05,-2.15),(3.15,-.85),(2.65,.45),(1.95,1.55),(1.05,2.45),(-.15,2.95),(-1.35,2.75),(-2.2,1.95),(-2.35,.9)] # yerdeki halka (x,z), baştan kuyruğa
def durus(boyun,bas=(0,0,0),cene=-10,biyik=0.,yer=YER): # boyun: baştan yere (x,y,z); bas: derece (dünya)
    P=[list(p) for p in boyun]+[[x,.5,z] for x,z in yer]; C=egri(np.array(P,float),1200)[0]; J=[C[0]]; i=0
    while len(J)<NK+1:
        d=np.linalg.norm(C[i:]-J[-1],axis=1); k=np.argmax(d>=LK)
        if d[k]<LK: J.append(J[-1]+(J[-1]-J[-2])); continue
        i+=k; a,b=C[max(i-1,0)],C[i]; J.append(J[-1]+nrm(b-J[-1])*LK)
    J=np.array(J); nb=len(boyun); yb=boyun[-1][1]; w=np.array([np.clip((np.linalg.norm(np.diff(J[:j+1],axis=0),axis=1).sum()-np.linalg.norm(np.diff(np.array(boyun,float),axis=0),axis=1).sum()+.5)/1.1,0,1) for j in range(NK+1)]); w=w*w*(3-2*w); yt=.84*gir(np.arange(NK+1)/NK)+.005; J[:,1]=J[:,1]*(1-w)+yt*w
    for j in range(1,NK+1): J[j]=J[j-1]+nrm(J[j]-J[j-1])*LK
    Zz=nrm(J[:-1]-J[1:]); R=[None]*NK; up=v3(0,1,0)
    for j in range(NK-1,-1,-1): # kuyruktan başa: en az burulma; yerdeki kısımda sırt yukarı
        z=Zz[j]; u=nrm(up-z*(up@z)); u=nrm(u*(1-w[j])+nrm(v3(0,1,0)-z*z[1])*w[j]) if w[j]>0 else u; R[j]=np.stack([np.cross(u,z),u,z],1); up=u
    K={'y':[float(q) for q in J[0]]}; q=lambda M:[round(float(x),5) for x in Q_.from_matrix(M).as_quat()]; K['G0']=q(R[0])
    for j in range(1,NK): K[f'G{j}']=q(R[j-1].T@R[j])
    K['Head']=q(R[0].T@don(*bas)); K['Jaw']=[cene,0,0]
    for s,e in ((1,'.L'),(-1,'.R')): K['Biyik1'+e]=[6*biyik,s*5*biyik,0]; K['Biyik2'+e]=[-9*biyik,s*9*biyik,0]
    return K
def surekli(L): # kuaterniyon işareti komşusuyla aynı yarıda
    for a,b in zip(L,L[1:]):
        for k,v in b.items():
            if k!='t' and len(v)==4 and np.dot(v,a[k])<0: b[k]=[-x for x in v]
    return L
B0=[(0,3.02,2.05),(0,3.12,1.38),(0,2.72,.72),(0,1.98,.55),(0,1.18,.42),(0,.62,-.12)]
def sal(B,dx=0,dy=0,dz=0): return [(x+dx*k,y+dy*k,z+dz*k) for (x,y,z),k in zip(B,(1,.95,.75,.45,.18,0))]
KL={}; L=[]
for t in np.linspace(0,1,7): f=t*2*np.pi; L.append({'t':float(t),**durus(sal(B0,.16*np.sin(f),.07*np.cos(f),.05*np.sin(f)),(7+2*np.cos(f),4*np.sin(f),-3*np.sin(f)),-9+3*np.sin(f),float(np.sin(f+.8)))})
KL['Idle']={'d':5,'k':surekli(L)}; g=B0
KL['Isir']={'d':1.5,'k':surekli([{'t':0,**durus(B0,(9,0,0),-9)},{'t':.36,**durus([(0,3.35,.95),(0,3.45,.28),(0,2.95,-.25),(0,2.05,-.12),(0,1.15,.10),(0,.62,-.25)],(-8,0,0),14,1.)},{'t':.52,**durus([(0,1.30,3.55),(0,1.42,2.88),(0,1.50,2.15),(0,1.32,1.40),(0,.98,.70),(0,.62,-.12)],(16,0,0),22,-1.)},{'t':.62,**durus([(0,1.15,3.60),(0,1.32,2.93),(0,1.45,2.20),(0,1.30,1.42),(0,.98,.70),(0,.62,-.12)],(18,0,0),-16,-.6)},{'t':1,**durus(B0,(9,0,0),-9)}])}
KU=[(0,3.42,1.72),(0,3.36,1.02),(0,2.86,.42),(0,2.02,.34),(0,1.18,.32),(0,.62,-.16)]
KL['Kukre']={'d':2.6,'k':surekli([{'t':0,**durus(B0,(9,0,0),-9)},{'t':.28,**durus([(0,2.75,1.25),(0,2.95,.62),(0,2.66,.05),(0,1.95,.10),(0,1.15,.22),(0,.62,-.2)],(26,0,0),-14,.8)}]+[{'t':t,**durus(sal(KU,.05*s,0,.04*s),(-13+2*s,6*s,3*s),23,-1.+.4*s)} for t,s in ((.45,0),(.52,1),(.59,-1),(.66,1),(.73,-1),(.78,0))]+[{'t':1,**durus(B0,(9,0,0),-9)}])}
json.dump(KL,open(f"{os.environ['CIKTI']}/ejder2/klip.json",'w'))
