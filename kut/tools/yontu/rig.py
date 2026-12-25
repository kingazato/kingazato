# rig.py: glb dinlenme duruşu eklemleri (metre, oyun boyunda)
import json,os,struct,sys,numpy as np
MODEL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/assets/models/')
def q2m(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def rig(f):
    b=open(f,'rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); N=j['nodes']; par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
    def M(i):
        n=N[i]; m=np.eye(4)
        if 'matrix' in n: m=np.array(n['matrix']).reshape(4,4).T
        else:
            m[:3,:3]=q2m(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1])); m[:3,3]=n.get('translation',[0,0,0])
        return M(par[i])@m if i in par else m
    return {N[i]['name']:M(i)[:3,3] for i in j['skins'][0]['joints']}, N
if __name__=='__main__':
    for f in sys.argv[1:]:
        r,N=rig(MODEL+f+'.glb'); print(f,{k:[round(float(x),3) for x in v] for k,v in r.items() if '.L' not in k})
        print([ (n['name'],n.get('scale'),n.get('translation')) for n in N if 'mesh' in n])
