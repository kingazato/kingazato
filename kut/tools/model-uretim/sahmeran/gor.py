import pickle,sys; from ortak import *; from geo import normalle; import trimesh
RK=dict(ten=[.80,.62,.50],altin=[.83,.62,.26],altinpul=[.83,.62,.26],goz=[.95,.8,.2],siyah=[.05,.05,.05],zirh=[.10,.38,.32],zumrut=[.05,.7,.4],yakut=[.7,.08,.12],kemer=[.8,.6,.25],yaprak=[.12,.42,.34],yaka=[.85,.65,.28],omuz=[.13,.40,.34],bilek=[.12,.4,.33],sac=[.06,.05,.07],kadife=[.25,.05,.10],pul=[.10,.42,.32],kirmizi=[.6,.08,.12],kemik=[.92,.86,.72],yelpaze=[.12,.45,.35],orgu=[.07,.06,.08],kubbe=[.35,.06,.1],tacyaprak=[.85,.65,.28],yilangoz=[.95,.7,.1])
sc=trimesh.Scene(); 
for f in sys.argv[2:]:
    for p in pickle.load(open(f,'rb'))['PR']:
        V_,F_,A_,N_,_=normalle(p['V'],p['F'],p['A'],p['aci']); c=np.array(RK.get(p['mat'],[.7,.2,.7])); l=c**2.2; m=trimesh.Trimesh(V_,F_,vertex_normals=N_,process=False); m.visual=trimesh.visual.ColorVisuals(m,vertex_colors=np.tile(np.r_[(l*255).astype(int),255],(len(V_),1)).astype('u1')); sc.add_geometry(m,geom_name=p['ad'])
sc.export(sys.argv[1])
