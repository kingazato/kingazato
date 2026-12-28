"""dal.py <çıktı klasörü> [tür,...] [px]: ağaç kartları için gerçek 3B dallar kurar, tepeden (ortografik) Cycles ile çeker.
Kök alt ortada (0,0), uç yukarıda (0,1). Çıktı: <tür>.png (RGB doğrusal ton, A kapsama)."""
import bpy, sys, math, numpy as np
out = sys.argv[1]; want = (sys.argv[2] if len(sys.argv) > 2 else 'melez,cam,yaprak,hus,cubuk,yaprakdolgu,ignedolgu').split(','); PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1024

class Ag:
    def __init__(s, seed): s.v=[]; s.f=[]; s.c=[]; s.r=np.random.default_rng(seed)
    def add(s, v, f, c):
        b=len(s.v); s.v.extend(v); s.f.extend([[i+b for i in q] for q in f]); s.c.extend([c]*len(v) if np.ndim(c)==1 else c)
    def yaprak(s, p, d, L, w, tone, fold=.35, tilt=0., droop=.15, dis=False):
        """Orta damarından katlı, ucu hafif sarkık yaprak; d: yön."""
        d=np.array(d,float); d/=np.linalg.norm(d); up=np.array([0,0,1.]); x=np.cross(d,up); n=np.linalg.norm(x); x = x/n if n>1e-3 else np.array([1,0,0.])
        z=np.cross(x,d); a=tilt; x,z = x*math.cos(a)+z*math.sin(a), z*math.cos(a)-x*math.sin(a)
        P=lambda t,sx,h: p + d*L*t + x*w*sx + z*(h*w) - up*(droop*L*t*t)
        ts=[0,.2,.45,.72,1.]; ws=[0.05,.78,1.,.66,0.]
        if dis: ts=[0,.14,.26,.38,.5,.62,.74,.87,1.]; ws=[.05,.72,.68,1.,.86,.94,.62,.5,0.]
        V=[];C=[];F=[]
        for t,k in zip(ts,ws):
            i=len(V); V+= [P(t,-k,fold*k), P(t,0,0), P(t,k,fold*k)]; g=tone*(1-.12*t)
            C+=[[g*1.03]*3,[g*.8]*3,[g*.95]*3]
            if i: F+= [[i-3,i-2,i+1,i],[i-2,i-1,i+2,i+1]]
        s.add(V,F,C)
    def igne(s, p, d, L, w, tone):
        d=np.array(d,float); d/=np.linalg.norm(d); x=np.cross(d,[s.r.normal()*.5,s.r.normal()*.5,1.]); x/=np.linalg.norm(x)+1e-9
        s.add([p-x*w*.5, p+x*w*.5, p+d*L*.7+x*w*.42, p+d*L, p+d*L*.7-x*w*.42],[[0,1,2,3,4]],[tone]*3)
    def cubuk(s, pts, r0, r1, tone, n=5):
        pts=np.array(pts,float); V=[];F=[];C=[]
        for j,p in enumerate(pts):
            d=pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]; d/=np.linalg.norm(d)+1e-9; a=np.cross(d,[0,0,1.]); a/=np.linalg.norm(a)+1e-9; b=np.cross(d,a); r=r0+(r1-r0)*j/(len(pts)-1)
            for i in range(n): t=i/n*6.2832; V.append(p+(a*math.cos(t)+b*math.sin(t))*r); C.append(tone)
            if j: F+=[[ (j-1)*n+i,(j-1)*n+(i+1)%n, j*n+(i+1)%n, j*n+i] for i in range(n)]
        s.add(V,F,C)

DAL=np.array([.40,.27,.20]) # dal rengi: örnek rengi (yeşil) ile çarpılınca kahverengi kalsın
def yol(r, p, a, L, n=5, curl=0., wob=.10, z=0.):
    """Düzlemde eğri dal yolu: a açı (0 yukarı), curl uç kıvrımı."""
    P=[np.array(p,float)]; w=0
    for i in range(n): w=w*.6+r.normal()*wob; b=a+curl*(i+1)/n+w; P.append(P[-1]+np.array([math.sin(b),math.cos(b),z*(1-i/n)*.5+r.normal()*.05])*L/n)
    return P
def at(P,t):
    f=t*(len(P)-1); i=min(int(f),len(P)-2); q=f-i; d=P[i+1]-P[i]; return P[i]*(1-q)+P[i+1]*q, d/np.linalg.norm(d)
aci=lambda d: math.atan2(d[0],d[1])

def melez(s):
    """Melez/ladin dalı: orta sap, iki yana seyrek sürgünler, sürgünlerde sık kısa iğneler. Sürgün araları açık kalır."""
    r=s.r; A=yol(r,(0,-.01,0),0,1.0,9,.05,.05); s.cubuk(A,.011,.003,DAL*.9)
    def tuy(P,d0,L,dens,nl,ton):
        for i in range(int(dens*L)):
            t=(i+r.random())/(dens*L); p,d=at(P,min(t,.999)); a=aci(d)
            for q in (-1,1):
                b=a+q*(.55+r.random()*.75); s.igne(p,[math.sin(b),math.cos(b),r.normal()*.55],nl*(.75+r.random()*.5)*(1-.45*t),.0062,ton*(.62+r.random()*.5))
    tuy(A,0,1,150,.036,.9)
    for i in range(23):
        t=.05+i/23*.9; q=1 if i%2 else -1; L=(.41*math.sin(.55+t*2.35)**.9+.045)*(.62+r.random()*.5); p,d=at(A,t)
        a=aci(d)+q*(1.12-.45*t+r.normal()*.10); S=yol(r,p,a,L,5,-q*.42,.07,r.normal()*.35); s.cubuk(S,.0052,.0016,DAL)
        tuy(S,a,L,165,.036,.82+.2*r.random())
        for k in range(int(L*17)):
            u=.2+k/(L*17)*.72; p2,d2=at(S,u); a2=aci(d2)+(1 if k%2 else -1)*(.8+r.normal()*.12); l2=L*.42*(1-u*.7)*(.6+r.random()*.6)
            T=yol(r,p2,a2,l2,3,0,.08,r.normal()*.4); s.cubuk(T,.003,.001,DAL); tuy(T,a2,l2,170,.033,.95+.2*r.random())

def cam(s):
    """Çam dalı: çatallanan sürgünler, uçlarda birbirinden ayrık, uzun iğneli püsküller."""
    r=s.r; A=yol(r,(0,-.01,0),.0,.80,7,.06,.05); s.cubuk(A,.012,.004,DAL)
    def puskul(P,n,nl,ton,bas=.35):
        for i in range(n):
            t=bas+(1-bas)*(i/n)**.75; p,d=at(P,min(t,.999)); a=aci(d); b=a+np.clip(r.normal()*.55,-1.25,1.25)*(1.25-t*.55); s.igne(p,[math.sin(b),math.cos(b),r.normal()*.5],nl*(.75+r.random()*.4),.0052,ton*(.5+r.random()*.68))
    puskul(A[-4:],120,.125,1.)
    for i in range(12):
        t=.12+i/12*.80; q=1 if i%2 else -1; L=(.36*math.sin(.8+t*1.9)+.06)*(.78+r.random()*.35); p,d=at(A,t); a=aci(d)+q*(1.05-.4*t+r.normal()*.08)
        S=yol(r,p,a,L,5,-q*.55,.06,r.normal()*.4); s.cubuk(S,.006,.0022,DAL); puskul(S,int(60+L*150),.10,.8+.3*r.random(),.5)
        for k in range(2 if L>.2 else 1):
            u=.34+k*.24; p2,d2=at(S,u); a2=aci(d2)+(1 if k%2 else -1)*.95; T=yol(r,p2,a2,L*.5,3,0,.06); s.cubuk(T,.0035,.0018,DAL); puskul(T,48,.09,.85+.3*r.random(),.45)

def yapraklar(s, A, dallar, Lmax, yl, yw, aci0, sark, dis, ton, alt=3, sik=1.):
    r=s.r
    def don(P,L,n):
        for i in range(n):
            t=.12+.88*(i+.3*r.random())/n; p,d=at(P,min(t,.999)); a=aci(d)+(1 if i%2 else -1)*(.55+r.random()*.6)*(1-.45*t); k=yl*(.7+r.random()*.45)
            z=r.normal()*.42; e=p+np.array([math.sin(a),math.cos(a),0])*k*.18; s.cubuk([p,e],.0016,.0012,DAL*1.1,3); s.yaprak(e,[math.sin(a),math.cos(a)-sark,z],k,k*yw,ton*(.52+r.random()*.66),.3+.2*r.random(),r.normal()*.5,.18,dis)
    for i in range(dallar):
        t=.1+i/dallar*.88; q=1 if i%2 else -1; L=(Lmax*math.sin(.6+t*2.2)+.06)*(.7+r.random()*.45); p,d=at(A,t); a=aci(d)+q*(aci0-.45*t+r.normal()*.12)
        S=yol(r,p,a,L,5,-q*.35,.1,r.normal()*.5); s.cubuk(S,.006,.002,DAL); don(S,L,int((5+L*26)*sik))
        for k in range(alt if L>.18 else 1):
            u=.25+k*.6/alt; p2,d2=at(S,u); a2=aci(d2)+(1 if k%2 else -1)*.85; l2=L*.5*(1-u*.45); T=yol(r,p2,a2,l2,3,0,.1,r.normal()*.5); s.cubuk(T,.0035,.0014,DAL); don(T,l2,int((4+l2*26)*sik))
    don(A,1,int(14*sik))

def yaprak(s): A=yol(s.r,(0,-.01,0),0,.84,7,.0,.07); s.cubuk(A,.012,.004,DAL); yapraklar(s,A,16,.42,.047,.42,1.05,0,True,.92,4,.88)
def hus(s):
    """Huşun sarkık sürgünleri: kısa bir daldan perde gibi inen ince ipler, üstlerinde seyrek ufak yapraklar (kart aşağı bakar)."""
    r=s.r; A=yol(r,(0,-.01,0),0,.34,5,.0,.08); s.cubuk(A,.008,.003,DAL*.8)
    for i in range(15):
        t=.12+.86*(i/14); q=1 if i%2 else -1; p,d=at(A,t); L=(.98-p[1])*(.62+.36*r.random()); a=q*(.62-.42*t+r.normal()*.08)
        S=yol(r,p,a,L,9,-q*.55*abs(a),.055,r.normal()*.3); s.cubuk(S,.0032,.0009,DAL,4); n=int(L*34); ton=.82+.3*r.random()
        for k in range(n):
            u=.10+.9*(k+.4*r.random())/n; p2,d2=at(S,min(u,.999)); a2=aci(d2)+(1 if k%2 else -1)*(.55+r.random()*.75); l=.030*(.75+r.random()*.5)*(1-.25*u); e=p2+np.array([math.sin(a2),math.cos(a2),0])*l*.35
            s.cubuk([p2,e],.0011,.0008,DAL*1.1,3); s.yaprak(e,[math.sin(a2),math.cos(a2),r.normal()*.45],l,l*.40,ton*(.62+r.random()*.5),.25+.2*r.random(),r.normal()*.6,.15)
        for k in range(3 if L>.4 else 1):
            u=.25+k*.22; p2,d2=at(S,u); T=yol(r,p2,aci(d2)+(1 if k%2 else -1)*.5,L*.32,4,0,.06,r.normal()*.3); s.cubuk(T,.0018,.0007,DAL,3); m=int(L*11)
            for j in range(m):
                p3,d3=at(T,min(.15+.85*j/m,.999)); a3=aci(d3)+(1 if j%2 else -1)*(.6+r.random()*.6); l=.028*(.75+r.random()*.5); s.yaprak(p3,[math.sin(a3),math.cos(a3),r.normal()*.45],l,l*.40,ton*(.62+r.random()*.5),.3,r.normal()*.6,.15)
def yaprak2(s): A=yol(s.r,(0,-.01,0),0,.86,7,.12,.08); s.cubuk(A,.010,.0035,DAL); yapraklar(s,A,18,.40,.037,.62,1.0,0,False,.93,5,.9)
def cubuk(s):
    """Çıplak ince dal ağı (kuru ağaç uçları)."""
    r=s.r
    def dal(p,a,L,rad,k):
        P=yol(r,p,a,L,6 if k>1 else 4,r.normal()*.25,.13); s.cubuk(P,rad,rad*.32,np.array([.66,.6,.56])*(.8+r.random()*.35),6)
        if not k: return
        n=[0,4,6,9][k]
        for i in range(n):
            t=.16+.8*(i+.5*r.random())/n; q=1 if i%2 else -1; pp,d=at(P,t); dal(pp,aci(d)+q*(.62+r.random()*.4),L*(.52-.26*t)*(.75+r.random()*.5),rad*(.70-.28*t),k-1)
    dal((0,-.01,0),0,.96,.0150,3)
def egrelti(s):
    """Eğrelti yaprağı: mızrak biçimli; ince orta damar, aralıklı yan yapraklar, her birinde ayrık sivri dilimler."""
    r=s.r; yes=DAL*np.array([1.2,1.7,1.0]); A=yol(r,(0,-.01,0),-.05,.99,12,.10,.02); s.cubuk(A,.0075,.0015,yes)
    N=25
    for i in range(N*2):
        t=.13+(i//2)/N*.86; q=1 if i%2 else -1; bic=min(1,.35+(t-.13)*2.9)*(1-((t-.13)/.87)**1.5); L=(.235*bic+.012)*(.92+r.random()*.16)
        p,d=at(A,min(t+(.008 if q>0 else 0),.995)); a=aci(d)+q*(1.30-.42*t+r.normal()*.04); S=yol(r,p,a,L,6,-q*.32,.02,-.22+r.normal()*.12); s.cubuk(S,.0024,.0007,yes,3); ton=.86+.22*r.random()
        n=max(3,int(L*62))
        for k in range(n*2):
            u=.05+(k//2)/n*.93; p2,d2=at(S,min(u,.99)); a2=aci(d2)+(1 if k%2 else -1)*(1.02-.35*u); l=(.0275*(1-.8*u**1.3)+.0035)*(.55+.45*bic); s.yaprak(p2,[math.sin(a2),math.cos(a2),r.normal()*.18],l,l*.30,ton*(.7+r.random()*.32),.3,r.normal()*.25,.12)

def dolgu(s, kind):
    r=s.r
    for i in range(5200 if kind=='y' else 9000):
        p=np.array([r.random()*1.1-.55,r.random()*1.1-.05,-r.random()*.22]); a=r.random()*6.283
        if kind=='y': k=.06+.03*r.random(); s.yaprak(p,[math.sin(a),math.cos(a),r.normal()*.5],k,k*.4,.95*(.65+.5*r.random())*(1+p[2]*2.4),.3,r.normal()*.5,.15)
        else:
            for q in range(5): b=(r.random()-.5)*1.5; s.igne(p,[math.sin(b),math.cos(b),r.normal()*.4],.07,.006,.9*(.6+.55*r.random())*(1+p[2]*2.6))

def cek(ad, s):
    X=np.array(s.v); k=min(.985/X[:,1].max(), .488/np.abs(X[:,0]).max()) if 'dolgu' not in ad else 1; s.v=list(X*k)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=40; S.cycles.use_denoising=False; S.cycles.max_bounces=3; S.render.threads_mode='FIXED'; S.render.threads=2
    S.view_settings.view_transform='Raw'; S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=PX; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='16'
    w=bpy.data.worlds.new('d'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(1,1,1,1); b.inputs[1].default_value=.62
    m=bpy.data.meshes.new(ad); m.from_pydata([tuple(p) for p in s.v],[],s.f); c=m.color_attributes.new('t','FLOAT_COLOR','POINT'); C=np.ones((len(s.v),4)); C[:,:3]=np.clip(np.array(s.c),0,1.2); c.data.foreach_set('color',C.ravel())
    M=bpy.data.materials.new(ad); M.use_nodes=True; N=M.node_tree; B=N.nodes['Principled BSDF']; a=N.nodes.new('ShaderNodeVertexColor'); a.layer_name='t'; N.links.new(a.outputs[0],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.55; B.inputs['Specular IOR Level'].default_value=.22; B.inputs['Transmission Weight'].default_value=0
    o=bpy.data.objects.new(ad,m); m.materials.append(M); S.collection.objects.link(o)
    L=bpy.data.lights.new('g','SUN'); L.energy=1.5; L.angle=.35; lo=bpy.data.objects.new('g',L); lo.rotation_euler=(-.62,.28,0); S.collection.objects.link(lo)
    c=bpy.data.cameras.new('k'); c.type='ORTHO'; c.ortho_scale=1.02; co=bpy.data.objects.new('k',c); co.location=(0,.505,4); S.collection.objects.link(co); S.camera=co
    S.render.filepath=f'{out}/{ad}.png'; bpy.ops.render.render(write_still=True); print(ad,len(s.f),'yüz')
T={'melez':melez,'cam':cam,'yaprak':yaprak,'hus':hus,'cubuk':cubuk,'egrelti':egrelti,'yaprak2':yaprak2,'yaprakdolgu':lambda s:dolgu(s,'y'),'ignedolgu':lambda s:dolgu(s,'i')}
for i,ad in enumerate(want): s=Ag({'melez':3,'cam':8,'yaprak':21,'hus':5,'cubuk':14,'yaprak2':33,'egrelti':4}.get(ad,2)); T[ad](s); cek(ad,s)
