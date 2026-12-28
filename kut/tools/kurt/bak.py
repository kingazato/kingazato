import bpy, numpy as np, sys, math
from mathutils import Vector
d=np.load('ham.npz'); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
s.render.engine='CYCLES'; s.cycles.samples=12; s.cycles.use_denoising=True; s.render.resolution_x,s.render.resolution_y=760,520; s.render.use_persistent_data=True; s.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.56,.66,1)
C=lambda v: np.stack([v[:,0],-v[:,2],v[:,1]],1) # y yukarı -> z yukarı
def add(v,f,col):
    m=bpy.data.meshes.new('m'); m.from_pydata(C(v).tolist(),[],f.tolist()); m.update(); o=bpy.data.objects.new('o',m); s.collection.objects.link(o)
    for p in m.polygons: p.use_smooth=True
    k=bpy.data.materials.new('k'); k.use_nodes=True; k.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(*col,1); k.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.7; m.materials.append(k); return o
add(d['v'],d['f'],(.42,.40,.40)); add(d['j'],d['fj'],(.55,.45,.42))
from ekler import parts
K={'kulakdis':(.2,.18,.2),'kulakic':(.5,.35,.33),'goz':(1,.4,.05),'dis':(.85,.8,.7),'dil':(.6,.15,.18),'tirnak':(.05,.05,.05)}
for v,f,b,e in parts(): add(v,f,K[e])
bpy.ops.mesh.primitive_plane_add(size=20); 
bpy.ops.object.light_add(type='SUN',rotation=(.8,.2,.6)); bpy.context.object.data.energy=3
V={'yan':((5.2,-.15,.75),(0,-.1,.68)),'uc':((2.6,-3.6,1.3),(0,-.1,.68)),'on':((0.35,-4.6,.95),(0,0,.7)),'arka':((-2.4,3.8,1.5),(0,.1,.66)),'bas':((1.0,-1.75,1.22),(0,-.90,1.10)),'basyan':((1.7,-.93,1.18),(0,-.90,1.10)),'agiz':((.9,-1.7,1.0),(0,-.92,1.08))}
for k in sys.argv[1].split(','):
    p,t=V[k]; bpy.ops.object.camera_add(location=p); c=bpy.context.object; s.camera=c; c.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); c.data.lens=70 if k[:3]!='bas' else 90
    s.render.filepath=f'r_{k}.png'; bpy.ops.render.render(write_still=True)
