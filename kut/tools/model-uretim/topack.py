import sys, json, numpy as np
n=sys.argv[1]; O=f'out/{n}'; G=np.load(O+'/geo.npz'); R=np.load(O+'/rig.npz'); c=json.load(open('cfg.json'))[n]
V=G['V'].copy(); NN=G['N'].copy()
if c.get('yumruk'): # açık parmakları silah tutan yumruğa kıvırır (bağlama duruşunda, iki boğum)
    names=[str(a) for a in R['names']]
    for s in 'LR':
        b=[i for i,a in enumerate(names) if a.replace('.','').replace('_','')=='Hand'+s][0]; m=((R['ji']==b)*R['jw']).sum(1)>.5; H=R['head'][b]; P=V[m]; d=np.asarray(R['head'][b])-np.asarray(R['head'][R['parent'][b]]); d=d/np.linalg.norm(d); t=(P-H)@d; L=np.percentile(t,99); Q=P[t>L*.35]; Q=Q-Q.mean(0); w,U=np.linalg.eigh(Q.T@Q); nrm=U[:,0]; nrm=nrm-d*(nrm@d); nrm/=np.linalg.norm(nrm)
        if nrm[2]>0: nrm=-nrm # avuç içi arkaya/gövdeye bakar
        ax=np.cross(d,nrm); print('el',s,'boy',round(float(L),3),'avuç',nrm.round(2),'köşe',int(m.sum()))
        N_=NN[m]
        for k,a in ((.72,1.15),(.50,1.35)):
            o=H+d*L*k; u=(P-o)@d; g=np.clip(u/(L*.12)+.5,0,1)*a; cs,sn=np.cos(g)[:,None],np.sin(g)[:,None]; r=P-o; P=o+r*cs+np.cross(ax,r)*sn+ax*((r@ax)[:,None])*(1-cs); N_=N_*cs+np.cross(ax,N_)*sn+ax*((N_@ax)[:,None])*(1-cs)
        V[m]=P; NN[m]=N_
V.astype('f4').tofile(O+'/v.bin'); NN.astype('f4').tofile(O+'/n.bin'); G['uv'].astype('f4').tofile(O+'/uv.bin'); G['F'].astype('u4').tofile(O+'/i.bin'); R['ji'].astype('u1').tofile(O+'/j.bin'); R['jw'].astype('f4').tofile(O+'/w.bin')
json.dump({'tex':c.get('tex',1024),'bones':[{'name':str(a),'parent':int(p),'head':h.tolist(),'tail':t.tolist()} for a,p,h,t in zip(R['names'],R['parent'],R['head'],R['tail'])]},open(O+'/pack.json','w'))
