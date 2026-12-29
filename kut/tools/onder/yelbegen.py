"""Yelbeğen'in Gölgesi: ayı yutan yedi başlı dev. Göğüs kafesinde yuttuğu hilal parlar; belden aşağısı dağılan karanlık."""
from arac import *; from malzeme import fbm
M=Model('yelbegen'); r_=np.random.RandomState(8)
M.kemik('Hips',None,(0,1.05,0),(0,1.24,0)); M.kemik('Chest','Hips',(0,1.24,0),(0,1.74,0)); M.kemik('Head','Chest',(0,1.80,.14),(0,2.02,.24))
M.kemik('UpperArm.L','Chest',(.36,1.68,0),(.57,1.30,-.02),1); M.kemik('Forearm.L','UpperArm.L',(.57,1.30,-.02),(.70,.88,.12),1); M.kemik('Hand.L','Forearm.L',(.70,.88,.12),(.74,.72,.19),1)
M.kemik('Etek1','Hips',(0,.98,0),(0,.55,-.02)); M.kemik('Etek2','Etek1',(0,.55,-.02),(0,.04,-.05))
BO=[('1',(.17,1.78,-.05),(.40,2.10,-.02),(.52,2.20,.12),.88,(10,34,-10)),('2',(.25,1.72,-.08),(.66,1.88,-.06),(.82,1.90,.10),.78,(6,52,-16)),('3',(.08,1.82,-.12),(.17,2.34,-.15),(.21,2.46,.02),.82,(4,16,-4))]
for k,a,b,c,_,_ in BO: M.kemik('Boy'+k+'.L','Chest',a,b,1); M.kemik('Bas'+k+'.L','Boy'+k+'.L',b,c,1)
J=M.J
def bas(H,o,R,s,kemik):
    """ağzı açık, uzun çeneli gölge başı (yerel: +z burun)"""
    T=lambda p:np.asarray(o,float)+R@(np.asarray(p,float)*s); E=lambda c,r,**k:H._ek(0,T(c),R,np.asarray(r)*s,kemik,k.get('k',.02)*s,k.get('op',1),0,k.get('b',0)); C=lambda a,b,r1,r2,sx=1.,sy=1.,k=.02,b_=0:H._ek(1,T(a),R@yoneR(np.subtract(b,a)),(np.linalg.norm(np.subtract(b,a))*s,r1*s,r2*s,sx,sy),kemik,k*s,1,0,b_)
    E((0,.03,-.025),(.085,.082,.115),k=.03); C((0,.022,.05),(0,.012,.235),.064,.040,1.05,.74,.03); E((0,.036,.238),(.030,.018,.026)); C((0,-.052,-.01),(0,-.150,.195),.052,.026,1.05,.62,.03); 
    for x in (-1,1): C((x*.018,.078,.075),(x*.082,.098,.020),.023,.016,k=.014); E((x*.062,-.035,.0),(.032,.056,.055)); C((x*.060,.088,-.045),(x*.135,.200,-.150),.026,.003,k=.02); C((x*.075,.010,-.06),(x*.150,.040,-.165),.020,.003,k=.018); E((x*.056,.046,.088),(.027,.018,.030),op=-1,k=.008,b=1)
    dis=[]; 
    for x in (-1,1):
        for i in range(6): z=.075+.030*i; w=.060-.0045*i; dis.append(tutam(T((x*w,-.012,z)),R@v3(x*.10,-1,.15),(.052 if i in(1,5) else .034)*s,.0095*s,0,2,kal=1.)); q=v3(x*(w-.012),-.052-.098*(z+.01)/.205+.018,z*.95-.005); dis.append(tutam(T(q),R@v3(x*.12,1,.25),(.046 if i in(0,4) else .030)*s,.0085*s,0,2,kal=1.))
    goz=[kure(T((x*.056,.044,.080)),np.array([.017,.0095,.015])*s,6,4) for x in (-1,1)]; bog=kure(T((0,-.045,.045)),np.array([.040,.030,.075])*s,8,5,bak=R[:,2])
    return birlestir(dis),birlestir(goz),bog
# --- gövde: geniş omuz, boş göğüs, ince bel
H=Heykel(.05); H.el((0,1.06,-.01),(.15,.17,.115),'Hips').el((0,1.26,0),(.165,.18,.125),'Hips',k=.07).el((0,1.52,-.02),(.295,.25,.185),'Chest',k=.08).el((0,1.72,-.07),(.27,.13,.17),'Chest',k=.08).ko((.05,1.74,-.02),(.33,1.71,-.01),.11,.105,'Chest',k=.07,sim=1)
H.el((0,1.47,.215),(.165,.205,.165),'Chest',op=-1,k=.03,boya=1).ko((0,1.70,.02),(0,1.86,.10),.12,.085,'Chest',k=.06)
H.el((.385,1.69,-.0),(.135,.130,.135),'UpperArm.L',k=.06,sim=1).ko((.39,1.64,0),(.565,1.32,-.015),.100,.066,'UpperArm.L',k=.05,sim=1).ko((.565,1.32,-.02),(.695,.90,.115),.078,.046,'Forearm.L',k=.04,sim=1).el((.60,1.20,.0),(.066,.12,.066),'Forearm.L',(-14,0,18),k=.03,sim=1).el((.715,.835,.138),(.056,.075,.040),'Hand.L',(-20,-25,14),k=.025,sim=1)
PN=[]
for i,(dx,dz,L) in enumerate(((.040,-.052,.92),(.034,-.014,1.08),(.022,.026,1.06),(.0,.060,.92),(-.05,.03,.62))):
    b=v3(.722+dx,.785 if i<4 else .835,.142+dz); p1=b+v3(.040,-.095,.030)*L*(1 if i<4 else .8); p2=p1+v3(-.006,-.105,.055)*L; H.ko(b+v3(0,.03,0),p1,.024,.018,'Hand.L',k=.012,sim=1).ko(p1,p2,.0175,.012,'Hand.L',k=.006,sim=1); PN.append((p2,nrm(p2-p1),L))
M.heykel('beden',H,4600,'golge',t=.026,hh=.0085,dt=.012,ek=lambda p:(fbm(p,9)-.5)*.022)
M.ekle('pence',birlestir([boynuz([p-q*.015,p+q*.075*L,p+q*.165*L+v3(-.012,-.035,.040)],[.0145,.0110,.0008],5,5) for p,q,L in PN]),'golgedis','Hand.L',ikiz=True,kes=False)
# kaburgalar ve hilal
L=[]
for i in range(5):
    y=1.625-.070*i; w=.215-.012*abs(i-1.5); L.append(boynuz([(w*.98,y+.045,.02),(w*.92,y+.020,.120),(w*.58,y-.010,.195),(w*.16,y-.040+.01*i,.212)],[.020,.021,.016,.005],6,8))
M.ekle('kaburga',birlestir(L),'golge','Chest',ikiz=True,kes=False,aci=70); M.ekle('iman',boynuz([(0,1.69,.185),(0,1.58,.214),(0,1.44,.216),(0,1.33,.190)],[.026,.022,.018,.004],6,7),'golge','Chest',kes=False)
def hilal(u,v): a=(u-.5)*2*2.25; r1=.140; k=(.5+.5*cos(a/2.25*pi))**.75*.078+.0008; s=(v-.5)*2; r=r1-k*.5+k*.5*s; return (r*sin(a+2.15),1.490+r*cos(a+2.15),.146+.018*(1-s*s)*np.minimum(1,k/.04))
M.ekle('hilal',kalin(levha(hilal,22,4),.016),'hilal','Chest',kes=False,aci=80,yog=1.5)
# --- yedi baş
H=Heykel(.02); o=v3(0,1.93,.170); R=don(4); H.ko((0,1.78,.03),(0,1.915,.130),.105,.092,'Head',k=.05); d,g,b=bas(H,o,R,1.42,'Head'); M.heykel('bas0',H,2300,'golge',hh=.0055,t=.02,dt=.006,yog=1.35,ek=lambda p:(fbm(p,16)-.5)*.010); M.ekle('dis0',d,'golgedis','Head',kes=False,yog=.8); M.ekle('goz0',g,'aygoz','Head',kes=False); M.ekle('bogaz0',b,'isik','Head',dis='#4a1f9a',ic='#c9a6ff',guc=.9,kes=False,yog=.8)
for k,a,b_,c,s,(rx,ry,rz) in BO:
    H=Heykel(.02); nb,hb='Boy'+k+'.L','Bas'+k+'.L'; a,b_,c=v3(*a),v3(*b_),v3(*c); m=(a+b_)/2+v3(.03,.035,-.06); H.yol([a-v3(.02,.06,0),m,b_,c-(c-b_)*.35],[.082,.058,.050,.056],[nb,nb,nb,nb,nb,hb],8,k=.02); d,g,bo=bas(H,c,don(rx,ry,rz),s,hb); M.heykel('bas'+k,H,1500,'golge',hh=.0048,t=.03,dt=.005,ikiz=True,ek=lambda p:(fbm(p,16)-.5)*.007); M.ekle('dis'+k,d,'golgedis',hb,ikiz=True,kes=False,yog=.7); M.ekle('goz'+k,g,'aygoz',hb,ikiz=True,kes=False); M.ekle('bogaz'+k,bo,'isik',hb,ikiz=True,dis='#4a1f9a',ic='#c9a6ff',guc=.8,kes=False,yog=.6)
# --- dağılan karanlık: uçları sivri şeritler
def serit(o,d,boy,gen,dal,faz,nv=7,yan=None):
    d=nrm(np.asarray(d,float)); s=nrm(np.cross(d,yan if yan is not None else v3(0,1,0.001))); n=np.cross(s,d); 
    def f(u,v): w=gen*(1-v**1.7)*(.75+.5*v*(1-v)*2); x=(u-.5)*2; q=np.asarray(o,float)+d*(boy*v)[...,None]+v3(0,-1,0)*(.10*boy*v**2)[...,None]+s*(x*w+dal*.7*sin(faz+v*5.)*v)[...,None]+n*(.35*w*(1-x*x)+dal*cos(faz*1.7+v*6.)*v)[...,None]; return q[...,0],q[...,1],q[...,2]
    return levha(f,2,nv)
def serpme(ad,L,ks,ikiz=False,**k):
    g=birlestir(L); M.ekle(ad,g,'golgeserit',ks(g[0]),aci=180,ikiz=ikiz,kes=False,yog=.75,**k)
def etekw(V): y=V[:,1]; a,b=ss(y,1.02,.74),ss(y,.62,.34); return [('Hips',1-a),('Etek1',a*(1-b)),('Etek2',a*b)]
L=[]
for j,(m,r0,bo) in enumerate(((22,.150,1.02),(18,.128,.96),(12,.09,.98))):
    for i in range(m): a=TAU*(i+.5*j)/m; L.append(serit((sin(a)*r0,1.10-.02*j,cos(a)*r0*.8),v3(sin(a)*(.42-.12*j),-1,cos(a)*(.42-.12*j)-.05),bo*(.84+.2*r_.rand()),.066,.045,r_.rand()*6,8,yan=v3(sin(a),0,cos(a))))
serpme('etek',L,etekw); L=[]
for j in range(2):
    for i in range(17): a=pi*.32+pi*1.36*(i+.5*j)/16; L.append(serit((sin(a)*(.34-.05*j),1.74-.02*j+.02*cos(a),cos(a)*(.18-.03*j)-.02),v3(sin(a)*(.5+.2*j),-1,cos(a)*.6-.12),(.62 if abs(a-pi)<.9 else .36)*(.75+.4*r_.rand()),.055,.035,r_.rand()*6,6,yan=v3(sin(a),0,cos(a))))
serpme('pelerin',L,lambda V:[('Chest',ss(V[:,1],1.0,1.35)),('Etek1',1-ss(V[:,1],1.0,1.35))]); L=[]
for i in range(7): t=.12+.80*i/6; p=J('Forearm.L')+(J('Hand.L')-J('Forearm.L'))*t; L.append(serit(p+v3(.03,-.01,-.02),v3(.35,-1,-.35),.20+.16*r_.rand(),.036,.022,r_.rand()*6,5,yan=v3(1,0,-.3)))
serpme('kolserit',L,lambda V:'Forearm.L',ikiz=True)
M.ekle('sirtdiken',birlestir([boynuz([(0,1.80-.13*i,-.20-.01*i),(0,1.83-.13*i,-.30-.02*i),(0,1.90-.13*i,-.40-.02*i+.03*i)],[.034,.022,.001],6,5) for i in range(4)]),'golge','Chest',kes=False,aci=70)
M.kaydet()
