"""Mesh helpers: builder with rest/rnd/ext attributes, tubes, planks, instanced scatter."""
import bpy, numpy as np
from sdf import V, unit, frame, rx, ry, rz
from mathutils import Matrix

def new_mesh(name, v, f, attrs=None, smooth=True, normals=None, me=None):
    me = me or bpy.data.meshes.new(name); me.clear_geometry()
    v = np.asarray(v, np.float32)
    if isinstance(f, np.ndarray):
        n, k = f.shape; me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
        me.loops.add(n*k); me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
        me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n*k, k, dtype=np.int32))
        me.update(calc_edges=True)
    else: me.from_pydata(v.tolist(), [], f)
    me.polygons.foreach_set('use_smooth', np.full(len(me.polygons), smooth))
    for k, a in (attrs or {}).items():
        a = np.asarray(a, np.float32); t = 'FLOAT_VECTOR' if a.ndim == 2 else 'FLOAT'
        q = me.attributes.get(k) or me.attributes.new(k, t, 'POINT'); q.data.foreach_set('vector' if a.ndim == 2 else 'value', a.ravel())
    if normals is not None: me.normals_split_custom_set_from_vertices(np.asarray(normals, np.float32))
    me.update(); return me

def add_obj(name, me, mat, coll=None, M=None):
    o = bpy.data.objects.new(name, me); (coll or bpy.context.scene.collection).objects.link(o)
    for m in (mat if isinstance(mat, (list, tuple)) else [mat]): 
        if m and m.name not in [x.name for x in me.materials if x]: me.materials.append(m)
    if M is not None: o.matrix_world = mat4(M)
    return o

def mat4(M): return Matrix([[float(x) for x in r] for r in M])
def T(o=(0, 0, 0), R=np.eye(3), s=1):
    M = np.eye(4); M[:3, :3] = np.asarray(R)*s; M[:3, 3] = o; return M

class MB:
    def __init__(s, seed=0): s.v, s.f, s.r, s.q, s.e, s.n = [], [], [], [], [], 0; s.g = np.random.default_rng(seed)
    def add(s, v, f, rest=None, rnd=None, ext=0):
        v = np.asarray(v, float); s.v.append(v); s.f += [tuple(int(i) + s.n for i in q) for q in f]; s.n += len(v)
        s.r.append(np.asarray(v if rest is None else rest, float)); s.q.append(np.full(len(v), s.g.random() if rnd is None else rnd))
        s.e.append(np.broadcast_to(np.asarray(ext, float), len(v)))
    def tube(s, pts, rad, sides=8, flat=1, yh=(0, 0, 1), jit=0, caps=True, rnd=None, ext=0, twist=0):
        pts = np.asarray(pts, float); n = len(pts); rad = np.broadcast_to(rad, n); vs, rs = [], []; L = 0
        a = np.arange(sides)/sides*2*np.pi; J = 1 + s.g.normal(0, jit, sides) if jit else 1; off = s.g.random(3)*9
        for i in range(n):
            t = pts[min(i+1, n-1)] - pts[max(i-1, 0)]; R = frame(t, yh); c = np.stack([np.cos(a + twist*i)*J, np.sin(a + twist*i)*flat*J, 0*a], 1)*rad[i]
            if i: L += np.linalg.norm(pts[i] - pts[i-1])
            vs.append(pts[i] + c @ R.T); rs.append(np.stack([c[:, 0], c[:, 1], 0*a + L], 1) + off*(0, 0, 1))
        f = [(i*sides + j, i*sides + (j+1) % sides, (i+1)*sides + (j+1) % sides, (i+1)*sides + j) for i in range(n-1) for j in range(sides)]
        e = np.broadcast_to(np.asarray(ext, float), n).repeat(sides); q = s.g.random() if rnd is None else rnd
        s.add(np.concatenate(vs), f, np.concatenate(rs), q, e)
        if caps:
            for i, o in ((0, 1), (n-1, -1)):
                if rad[i] > .002: s.add(vs[i], [tuple(range(sides))[::-o]], rs[i]*(1, 1, 0), q, 1)
    def plank(s, c, size, R=np.eye(3), rough=.004, rnd=None, seg=5):
        """size = (w,h,len) with grain along local z"""
        w, h, l = size; z = np.linspace(-.5, .5, seg + 1); vs = []
        for t in z:
            for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): vs.append([x*w/2 + s.g.normal(0, rough), y*h/2 + s.g.normal(0, rough*.6), t*l + (s.g.normal(0, rough*2) if abs(t) == .5 else 0)])
        vs = np.array(vs); f = [(i*4+j, i*4+(j+1) % 4, i*4+4+(j+1) % 4, i*4+4+j) for i in range(seg) for j in range(4)] + [(3, 2, 1, 0), tuple(seg*4+j for j in range(4))]
        s.add(vs @ np.asarray(R).T + c, f, vs + s.g.random(3)*7, rnd)
    def beam(s, a, b, w, h, yh=(0, 0, 1), **k): a, b = V(a), V(b); s.plank((a+b)/2, (w, h, np.linalg.norm(b-a)), frame(b-a, yh), **k)
    def lash(s, c, axis, r, turns=4, w=.011):
        R = frame(axis, (0, .3, 1)); a = np.linspace(0, turns*2*np.pi, turns*14); z = (a/(2*np.pi) - turns/2)*w*1.7
        s.tube(V(c) + np.stack([np.cos(a)*r, np.sin(a)*r, z], 1) @ R.T, w, 6, rnd=.5)
    def lathe(s, prof, n=28, M=np.eye(4), wob=0, rnd=None):
        prof = np.asarray(prof, float); a = np.arange(n)/n*2*np.pi; vs = []
        for r, z in prof: vs.append(np.stack([np.cos(a)*r*(1 + wob*np.sin(3*a + 1)), np.sin(a)*r, 0*a + z], 1))
        vs = np.concatenate(vs); m = len(prof); f = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(m-1) for j in range(n)]
        s.add(vs @ M[:3, :3].T + M[:3, 3], f, vs, rnd)
    def mesh(s, name, smooth=False): return new_mesh(name, np.concatenate(s.v), s.f, dict(rest=np.concatenate(s.r), rnd=np.concatenate(s.q), ext=np.concatenate(s.e)), smooth)
    def obj(s, name, mat, smooth=False, bevel=0, coll=None, M=None):
        o = add_obj(name, s.mesh(name, smooth), mat, coll, M)
        if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.angle_limit = .7; b.harden_normals = False
        return o

def scatter(name, pts, rot, scl, coll, idx=None):
    """instances children of coll on points through geometry nodes"""
    pts = np.asarray(pts, np.float32); n = len(pts); me = bpy.data.meshes.new(name); me.vertices.add(n); me.vertices.foreach_set('co', pts.ravel())
    for k, t, a in (('rot', 'FLOAT_VECTOR', rot), ('scl', 'FLOAT', scl), ('idx', 'INT', idx if idx is not None else np.random.default_rng(n).integers(0, len(coll.objects), n))):
        q = me.attributes.new(k, t, 'POINT'); q.data.foreach_set('vector' if t == 'FLOAT_VECTOR' else 'value', np.asarray(a, np.int32 if t == 'INT' else np.float32).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    g = bpy.data.node_groups.new(name, 'GeometryNodeTree'); g.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N = g.nodes; L = g.links; a = N.new('NodeGroupInput'); b = N.new('NodeGroupOutput'); i = N.new('GeometryNodeInstanceOnPoints'); c = N.new('GeometryNodeCollectionInfo')
    c.inputs['Collection'].default_value = coll; c.inputs['Separate Children'].default_value = True; c.inputs['Reset Children'].default_value = True
    def at(nm, t): x = N.new('GeometryNodeInputNamedAttribute'); x.data_type = t; x.inputs[0].default_value = nm; return x.outputs[0]
    L.new(a.outputs[0], i.inputs['Points']); L.new(c.outputs[0], i.inputs['Instance']); i.inputs['Pick Instance'].default_value = True
    L.new(at('idx', 'INT'), i.inputs['Instance Index']); L.new(at('scl', 'FLOAT'), i.inputs['Scale']); L.new(at('rot', 'FLOAT_VECTOR'), i.inputs['Rotation']); L.new(i.outputs[0], b.inputs[0])
    o.modifiers.new('s', 'NODES').node_group = g; return o

def lib(name): return bpy.data.collections.new(name)
