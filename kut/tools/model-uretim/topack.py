import sys, json, numpy as np
n=sys.argv[1]; O=f'out/{n}'; G=np.load(O+'/geo.npz'); R=np.load(O+'/rig.npz'); c=json.load(open('cfg.json'))[n]
G['V'].astype('f4').tofile(O+'/v.bin'); G['N'].astype('f4').tofile(O+'/n.bin'); G['uv'].astype('f4').tofile(O+'/uv.bin'); G['F'].astype('u4').tofile(O+'/i.bin'); R['ji'].astype('u1').tofile(O+'/j.bin'); R['jw'].astype('f4').tofile(O+'/w.bin')
json.dump({'tex':c.get('tex',1024),'bones':[{'name':str(a),'parent':int(p),'head':h.tolist(),'tail':t.tolist()} for a,p,h,t in zip(R['names'],R['parent'],R['head'],R['tail'])]},open(O+'/pack.json','w'))
