# Kulak, göz, diş, dil, tırnak: elle kurulan küçük parçalar (dünya uzayında; bone, malzeme etiketi)
import numpy as np
from sekil import H,ID,hs
def grid_mesh(F,nu,nv,wrap=False):
    V=[];I=[]
    for j in range(nv+1):
        for i in range(nu+1): V.append(F(i/nu,j/nv))
    for j in range(nv):
        for i in range(nu):
            a=j*(nu+1)+i; I+= [(a,a+1,a+nu+2),(a,a+nu+2,a+nu+1)]
    return np.array(V,float),np.array(I)
def orient(v,f,c): # yüzler merkezden dışa
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); m=v[f].mean(1)-c; b=(n*m).sum(1)<0; f=f.copy(); f[b]=f[b][:,::-1]; return f
def parts():
    out=[] # (v,f,bone,etiket)
    for s in(1,-1):
        # kulak: dışa ve öne bakan kepçe. u: genişlik, v: boy
        def ear(front):
            def F(u,v):
                a=(u-.5)*np.pi*1.05; w=.047*(1-v**2.3)**.62*(1-.12*v)+.0015; dep=(.026*(1-v)**.7+.004)*(1 if not front else .42)
                # kepçenin kenarı öne kıvrılır; sırtı bombeli
                x,z=w*np.sin(a),-dep*np.cos(a)+.004*(1-v)
                y=.118*v
                yaw=.42*s; X=x*np.cos(yaw)+z*np.sin(yaw); Z=-x*np.sin(yaw)+z*np.cos(yaw)
                return H(s*(.057+.026*v)+X, .062+y, -.006-.020*v+Z)
            return F
        c=np.array(H(s*.066,.10,-.004))
        v,f=grid_mesh(ear(False),7,6); n=orient(v,f,np.array(H(s*.066,.10,.02))); out.append((v,n,'ears','kulakdis'))
        v,f=grid_mesh(ear(True),6,6); n=orient(v,f,np.array(H(s*.066,.10,-.05))); out.append((v,n,'ears','kulakic'))
        # göz küresi
        e=np.array(H(s*.0445,.0385,.1045))
        v,f=grid_mesh(lambda u,q:(e[0]+.0165*hs*np.sin(q*np.pi)*np.cos(u*2*np.pi),e[1]+.0150*hs*np.cos(q*np.pi),e[2]+.0165*hs*np.sin(q*np.pi)*np.sin(u*2*np.pi)),8,5); out.append((v,orient(v,f,e),'head','goz'))
        def tooth(bn,x,y,z,r,l,bend=0,n=5): # y yönünde l boyunda diş
            c0=np.array((x,y,z))
            def F(u,q): a=u*2*np.pi; rr=r*(1-q)**.8; return H(x+rr*np.cos(a),y+l*q,z+rr*np.sin(a)+bend*q*q)
            v,f=grid_mesh(F,n,2); out.append((v,orient(v,f,np.array(H(x,y+l*.4,z))),bn,'dis'))
        tooth('head',s*.0235,-.030,.268,.0072,-.036,-.004); tooth('jaw',s*.0185,-.050,.252,.0066,.032,-.004)
        for i in range(4): tooth('head',s*(.028+.0035*i),-.034,.222-.032*i,.0072+.001*(i>1),-.013-.004*(i==2),0,4)
        for i in range(4): tooth('jaw',s*(.0235+.0035*i),-.050,.208-.032*i,.0068+.001*(i>1),.013,0,4)
        for i in range(2): tooth('head',s*(.005+.0095*i),-.032,.292-.006*i,.0045,-.012,0,3); tooth('jaw',s*(.0045+.0085*i),-.050,.272-.005*i,.004,.010,0,3)
    # dil
    def tongue(u,q): x=(u-.5)*2; w=.021*(1-q**3*.75); return H(x*w,-.046+.006*(1-x*x)+.006*np.sin(q*3)-.004*q,.07+.175*q)
    v,f=grid_mesh(tongue,4,6); out.append((v,orient(v,f,np.array(H(0,-.2,.15))),'jaw','dil'))
    # tırnaklar
    for bn,x0,z0,toes in(('fl4',.118,0,((.0145,.482),(-.0145,.482),(.036,.458),(-.036,.458))),('bl4',.121,0,((.0135,-.520),(-.0135,-.520),(.033,-.543),(-.033,-.543)))):
        for s in(1,-1):
            for dx,z in toes:
                x=s*(x0+dx*1.12); B=bn if s>0 else bn.replace('l','r',1)
                def F(u,q): a=u*2*np.pi; r=.0082*(1-q)**.7; return (x+r*.75*np.cos(a),.022+r*np.sin(a)-.014*q*q,z+.012+.030*q)
                v,f=grid_mesh(F,4,2); out.append((v,orient(v,f,np.array((x,.018,z+.02))),B,'tirnak'))
    return out
