"""River valley: terrain, water, forest, grass, rocks (built from code, laid out after reference frames 01/04/06)."""
import bpy, numpy as np
from sdf import V, unit, frame, rx, ry, rz
from geo import *
from nodes import N
G = np.random.default_rng(90)
WATER = -.30
def cx(y): return 6.0 + 1.25*np.sin(.30*y + .9) - .9*np.sin(.13*y - .4) - 5*np.clip((y - 9)/20, 0, 1)**1.5
def hw(y): return 1.95 + .22*np.sin(.55*y + 2) 
def vnoise(x, y, f, seed=0):
    r = np.random.default_rng(seed); o = 0
    for i in range(6): a = r.random()*6.28; k = f*(.6 + r.random()); o = o + np.sin(k*(np.cos(a)*x + np.sin(a)*y) + r.random()*6.28)
    return o/6
def edge(x, y):
    """signed distance-ish from the water edge (+ on land)"""
    sl = (cx(y + .05) - cx(y - .05))/.1
    return (np.abs(x - cx(y)) - hw(y))/np.sqrt(1 + sl*sl) + .13*vnoise(x, y, 2.6, 1) + .07*vnoise(x, y, 7, 2)
def ss(a, b, x): t = np.clip((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t)
def camp(x, y):
    d = 0*x
    for a, b, r in CAMPS: d = np.maximum(d, 1 - ss(r*.45, r*1.5, np.hypot(x - a, (y - b)*1.1)))
    return d
def ground(x, y):
    s = edge(x, y); land = .035*vnoise(x, y, 1.3, 3)*ss(.5, 1.5, s) + .10*vnoise(x, y, .5, 4)*ss(2, 6, s)
    far = ss(16, 60, np.hypot(x - 4, y + 2)); land = land + far*(5.5 + 5*vnoise(x, y, .13, 5) + 2*vnoise(x, y, .3, 6))*ss(4, 24, s)
    land = land*(1 - .9*ss(.25, .8, camp(x, y)))
    b = ss(.02, .34, s); z = (WATER - .02)*(1 - b) + land*b
    return np.where(s < .02, WATER - .02 - .62*ss(0, 1.5, -s), z)
CAMPS = [(-.2, .1, 1.5), (1.7, .7, 1.1), (-1.3, 3.0, 1.5), (9.7, -5.4, 1.0), (11.3, -4.5, 1.35), (11.9, -2.7, 1.5), (-.9, -2.2, .7), (-1.7, -4, .7), (12.4, -5.6, .8)]
def dirt(x, y):
    d = 0*x
    for a, b, r in CAMPS: d = np.maximum(d, 1 - ss(r*.45, r*1.25, np.hypot(x - a, (y - b)*1.15)))
    s = edge(x, y); d = np.maximum(d, 1 - ss(.22, .62, s)); return np.clip(d + .32*vnoise(x, y, 3.2, 8) + .12*vnoise(x, y, 11, 9), 0, 1)

def materials():
    M = {}
    n = N('terrain'); p = n.pos(); s = n.attr('s', 'Fac'); d = n.attr('dirt', 'Fac'); a = n.noise(p, 7, 4); b = n.noise(p, 45, 3)
    gr = n.mix(n.noise(p, 1.1, 3), (.085, .135, .022), (.20, .235, .045)); gr = n.mix(b, gr, (.05, .08, .012))
    di = n.mix(a, (.21, .125, .062), (.36, .235, .125)); di = n.mix(n.step(b, .45, .75), di, (.17, .10, .055))
    k = n.step(n.math('ADD', d, n.math('MULTIPLY', n.math('SUBTRACT', b, .5), .5)), .38, .58); c = n.mix(k, gr, di)
    ro = n.mix(n.voro(p, 14, out='Color'), (.13, .105, .08), (.34, .29, .23)); ro = n.mix(.55, ro, (.17, .19, .16))
    c = n.mix(n.step(n.math('ADD', s, n.math('MULTIPLY', n.math('SUBTRACT', a, .5), .5)), -.02, -.14), c, ro); c = n.mix(n.step(n.math('ABSOLUTE', n.math('SUBTRACT', s, .02)), .10, .0), c, (.115, .07, .04)) if 0 else c
    M['terrain'] = n.out(n.pr(c, .92, n.bump(n.math('ADD', a, b), .02, .8), spec=.15))
    n = N('grass'); z = n.sep(n.obj())[2]; r = n.rnd(); c = n.ramp(r, [(0, (.115, .165, .028)), (.45, (.18, .235, .045)), (.8, (.27, .285, .07)), (1, (.36, .32, .12))])
    c = n.mix(n.step(z, .0, .09), n.mix(.62, c, (.02, .04, .006)), c)
    M['grass'] = n.out(n.mixs(.42, n.pr(c, .55, spec=.25), n.translucent(n.mix(.5, c, (.44, .48, .10)))))
    n = N('leaf'); r = n.rnd(); q = n.attr('rnd', 'Fac'); c = n.ramp(n.math('MULTIPLY_ADD', q, .55, n.math('MULTIPLY', r, .45)), [(0, (.055, .125, .022)), (.5, (.105, .20, .035)), (1, (.20, .285, .055))])
    M['leaf'] = n.out(n.mixs(.16, n.pr(c, .72, spec=.2), n.translucent(n.mix(.6, c, (.40, .5, .05)))))
    n = N('needle'); r = n.rnd(); q = n.attr('rnd', 'Fac'); c = n.ramp(n.math('MULTIPLY_ADD', q, .6, n.math('MULTIPLY', r, .4)), [(0, (.022, .075, .035)), (.5, (.042, .115, .045)), (1, (.085, .165, .055))])
    M['needle'] = n.out(n.mixs(.1, n.pr(c, .75, spec=.2), n.translucent(n.mix(.6, c, (.3, .45, .05)))))
    def wood(name, lo, hi, dark, sc=1, haze=True):
        n = N(name); rs = n.attr('rest'); e = n.attr('ext', 'Fac'); q = n.attr('rnd', 'Fac'); g = n.noise(n.vm('MULTIPLY', rs, (26*sc, 26*sc, 2.2*sc)), 1, 5, .62, dist=.6); g2 = n.noise(n.vm('MULTIPLY', rs, (90*sc, 90*sc, 5*sc)), 1, 2)
        c = n.ramp(g, [(.28, dark), (.46, lo), (.72, hi)]); c = n.mix(n.math('MULTIPLY', q, .5), c, n.mix(.5, c, dark)); c = n.mix(n.math('MULTIPLY', g2, .35), c, dark)
        rr = n.vm('LENGTH', n.vm('MULTIPLY', rs, (1, 1, 0))); ring = n.math('SINE', n.math('ADD', n.math('MULTIPLY', rr, 420*sc), n.math('MULTIPLY', g, 5)))
        c = n.mix(n.step(e, .5, .9), c, n.mix(n.math('MULTIPLY_ADD', ring, .35, .4), (.42, .26, .13), (.20, .105, .045)))
        return n.out(n.pr(c, .78, n.bump(n.math('ADD', g, n.math('MULTIPLY', g2, .5)), .012/sc, .85), spec=.25))
    M['wood'] = wood('wood', (.115, .058, .028), (.235, .130, .066), (.030, .015, .008)); M['bark'] = wood('bark', (.10, .052, .028), (.19, .10, .055), (.028, .014, .008), .45)
    M['bowl'] = wood('bowlwood', (.22, .115, .05), (.36, .20, .095), (.09, .042, .018), .8); M['pale'] = wood('palewood', (.27, .17, .085), (.42, .28, .15), (.12, .065, .03))
    n = N('rope'); rs = n.attr('rest'); M['rope'] = n.out(n.pr(n.mix(n.noise(rs, 90), (.24, .16, .07), (.46, .34, .17)), .9, n.bump(n.noise(rs, 220), .004)))
    n = N('rock'); p = n.obj(); r = n.rnd(); c = n.mix(n.noise(p, 3, 5), (.17, .165, .155), (.36, .35, .33)); c = n.mix(n.math('MULTIPLY', r, .4), c, (.27, .235, .19))
    up = n.sep(n.nrm())[2]; ms = n.math('MULTIPLY', n.step(n.math('ADD', up, n.math('MULTIPLY', n.noise(p, 4, 4), .7)), 1.12, 1.34), n.step(n.attr('ext', 'Fac'), .4, .6))
    wz = n.sep(n.pos())[2]; c = n.mix(n.step(wz, WATER + .09, WATER + .02), c, n.mix(.65, c, (.03, .035, .03)))
    M['rock'] = n.out(n.pr(n.mix(ms, c, (.13, .18, .035)), .8, n.bump(n.noise(p, 22, 4), .02, .6), spec=.3))
    for k, c in dict(white=(.8, .8, .74), yellow=(.85, .58, .06), blue=(.16, .22, .68), pink=(.66, .27, .47), red=(.5, .03, .02), cat=(.20, .085, .028)).items(): n = N('f_' + k); M['f_' + k] = n.out(n.pr(c, .6))
    n = N('birch'); rs = n.attr('rest'); g = n.noise(n.vm('MULTIPLY', rs, (4, 4, 22)), 1, 3); M['birch'] = n.out(n.pr(n.mix(n.step(g, .60, .66), (.70, .67, .60), (.06, .05, .045)), .7))
    # water: tinted depth + glossy ripples + drifting foam
    n = N('water'); f = n.attr('flow'); s = n.attr('s', 'Fac'); rk = n.attr('rk', 'Fac'); t = n.time(); X = n.sep(f)
    mv = n.comb(n.math('MULTIPLY', X[0], 1.5), n.math('SUBTRACT', X[1], n.math('MULTIPLY', t, .55)), 0.)
    w1 = n.noise(mv, 2.6, 3, .55, w=n.math('MULTIPLY', t, .35)); w2 = n.noise(mv, 9, 2, .5, w=n.math('MULTIPLY', t, .8)); h = n.math('ADD', w1, n.math('MULTIPLY', w2, .3)); nr = n.bump(h, .10, .62)
    dp = n.step(s, .1, 1.7); tint = n.mix(dp, (.36, .52, .46), (.035, .23, .235)); tr = n.n('ShaderNodeBsdfTransparent'); n.put(tr.inputs[0], n.mix(dp, (.82, .95, .92), (.30, .72, .72)))
    body = n.mixs(n.math('MULTIPLY_ADD', dp, .36, .06), tr.outputs[0], n.pr(tint, .5, nr, spec=0)); gl = n.n('ShaderNodeBsdfGlossy'); n.put(gl.inputs['Roughness'], .12); n.put(gl.inputs['Normal'], nr); n.put(gl.inputs[0], (.95, .97, 1))
    fr = n.n('ShaderNodeFresnel'); n.put(fr.inputs[0], 1.33); n.put(fr.inputs['Normal'], nr); sh = n.mixs(n.math('MULTIPLY', fr.outputs[0], .75, clamp=True), body, gl.outputs[0])
    fv = n.comb(n.math('MULTIPLY', X[0], 2.4), n.math('SUBTRACT', X[1], n.math('MULTIPLY', t, .62)), n.math('MULTIPLY', t, .06)); fn = n.noise(fv, 2.0, 5, .62, dist=1.3)
    lace = n.step(n.math('ABSOLUTE', n.math('SUBTRACT', fn, .5)), .022, .0); patch = n.step(n.noise(fv, .8, 2), .56, .70); brk = n.step(n.noise(fv, 9, 3), .36, .6)
    line = n.math('MULTIPLY', n.step(n.math('ADD', s, n.math('MULTIPLY', n.math('SUBTRACT', fn, .5), .28)), .13, .02), .75); rkf = n.step(n.math('ADD', rk, n.math('MULTIPLY', n.math('SUBTRACT', fn, .5), 1.1)), .52, .80)
    fo = n.math('MAXIMUM', n.math('MULTIPLY', lace, patch), n.math('MAXIMUM', line, rkf)); fo = n.math('MULTIPLY', n.math('MULTIPLY', fo, brk), .85)
    M['water'] = n.out(n.mixs(fo, sh, n.pr((.82, .88, .86), .6)))
    return M

def axis(a, b, fa, fb, fine, coarse):
    out = [fa]
    while out[-1] < fb: out.append(out[-1] + fine)
    d = fine; hi = [out[-1]]; lo = [fa]
    while hi[-1] < b: d = min(d*1.09, coarse); hi.append(hi[-1] + d)
    d = fine
    while lo[-1] > a: d = min(d*1.09, coarse); lo.append(lo[-1] - d)
    return np.array(lo[:0:-1] + out + hi[1:])

def grid_faces(nx, ny):
    i = np.arange(nx - 1)[:, None]*ny + np.arange(ny - 1)[None]; i = i.ravel(); return np.stack([i, i + ny, i + ny + 1, i + 1], 1)

def hull(pts):
    from scipy.spatial import ConvexHull
    h = ConvexHull(pts); f = h.simplices.copy(); c = pts.mean(0)
    for i, t in enumerate(f):
        if np.dot(np.cross(pts[t[1]] - pts[t[0]], pts[t[2]] - pts[t[0]]), pts[t[0]] - c) < 0: f[i] = t[::-1]
    return f
def ico(sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; me = o.data
    v = np.array([x.co[:] for x in me.vertices]); f = [tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(o); return v, f

def flat(b, v, f, rnd_lo=0, rnd_hi=1):
    """unshared triangles so that every facet has its own tone"""
    for q in f: b.add(v[list(q)], [tuple(range(len(q)))], None, b.g.uniform(rnd_lo, rnd_hi))

def libs(M):
    L = {k: lib(k) for k in 'grass tall tree pine rock pebble flower bush reed'.split()}
    def blades(b, n, r, h, w, lean, seg=3):
        for _ in range(n):
            a = b.g.random()*6.28; d = V(np.cos(a), np.sin(a), 0); o = d*r*np.sqrt(b.g.random()); H = h*b.g.uniform(.55, 1.15); l = lean*b.g.uniform(.3, 1.2)*H; sd = V(-d[1], d[0], 0); vs = []
            for i in range(seg + 1):
                t = i/seg; c = o + d*l*t*t + V(0, 0, H*(t - .18*l/H*t*t)); ww = w*(1 - t**1.6)*.5 + .0004; vs += [c - sd*ww, c + sd*ww + d*ww*.4]
            b.add(vs, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(seg)])
    for i in range(6): b = MB(i); blades(b, 15, .055, .072, .0085, .75); b.obj(f'grass{i}', M['grass'], True, coll=L['grass'])
    for i in range(4): b = MB(20 + i); blades(b, 26, .06, .21, .012, .62, 5); b.obj(f'tall{i}', M['grass'], True, coll=L['tall'])
    I1 = ico(1); I2 = ico(2)
    for i in range(5):   # faceted broadleaf trees
        b = MB(40 + i); g = b.g; H = g.uniform(1.7, 2.3); top = V(g.normal(0, .12), g.normal(0, .12), H); k = V(g.normal(0, .06), g.normal(0, .06), H*.5)
        b.tube([(0, 0, -.2), (0, 0, .05), k*.4, k, top], [.27, .20, .155, .13, .09], 9, jit=.08); o0 = MB(60 + i)
        cs = [(top + (0, 0, 1.05), 1.02)]; m = int(g.integers(5, 7))
        for j in range(m):
            a = j/m*6.28 + g.normal(0, .2); c = top + V(np.cos(a)*.98, np.sin(a)*.98, g.uniform(.02, .5)); cs.append((c, g.uniform(.62, .85))); b.tube([k*1.05, (k + c)/2 + (0, 0, -.1), c], [.075, .055, .03], 6)
        for c, r in cs:
            v, f = I2 if r > .95 else I1; v = v @ rz(g.random()*6)@rx(g.random()*6); v = v/np.linalg.norm(v, axis=1)[:, None]*(1 + g.normal(0, .055, (len(v), 1))); v = v*r*(1, 1, .86) + c; z0 = v[:, 2]
            for q in f: o0.add(v[list(q)], [(0, 1, 2)], None, np.clip(.2 + .5*(z0[list(q)].mean() - H)/1.9 + g.normal(0, .1), 0, 1))
        t = b.mesh('t', True); l = o0.mesh('l'); join(L['tree'], f'tree{i}', [(t, M['bark']), (l, M['leaf'])])
    for i in range(4):   # conifers with overlapping shingle skirts
        b = MB(80 + i); g = b.g; H = g.uniform(3.4, 4.3); b.tube([(0, 0, -.2), (0, 0, .1), (0, 0, H*.9)], [.2, .15, .03], 8, jit=.06); o0 = MB(90 + i); nt = 7
        for t in range(nt):
            u = t/(nt - 1); z = .62 + (H - .95)*u; R = 1.12*(1 - u)**.9 + .20; hh = .80*(1 - .35*u); m = 11 - t//2; a0 = g.random()*6
            for j in range(m):
                a = a0 + j/m*6.283; w = 6.283/m*.60; r = R*g.uniform(.92, 1.06); dz = g.normal(0, .025); q = g.uniform(.1, .7) + .3*u; tl = .06*g.normal()
                def pt(an, rr, zz): return V(np.cos(an)*rr, np.sin(an)*rr, zz + z + dz)
                A = [pt(a, .02, hh), pt(a - w, r*.62, hh*.32 + tl), pt(a + w, r*.62, hh*.32 - tl), pt(a - w*.86, r*.97, tl), pt(a, r*1.04, -.05), pt(a + w*.86, r*.97, -tl), pt(a, r*.68, hh*.38)]
                o0.add(A, [(0, 1, 6), (0, 6, 2), (1, 3, 4, 6), (6, 4, 5, 2)], None, q); B = [p - V(0, 0, .035) - unit(p*V(1, 1, 0))*.012 for p in A[3:6]]
                o0.add([A[3], A[4], A[5], *B, pt(a, .05, hh*.35)], [(0, 3, 4, 1), (1, 4, 5, 2), (3, 6, 4), (4, 6, 5)], None, q*.4)
        join(L['pine'], f'pine{i}', [(b.mesh('t', True), M['bark']), (o0.mesh('l'), M['needle'])])
    for i in range(7):
        g = np.random.default_rng(120 + i); p = g.normal(size=(17, 3)); p /= np.linalg.norm(p, axis=1)[:, None]; p *= V(1, g.uniform(.7, .95), g.uniform(.55, .75)); f = hull(p)
        o = add_obj(f'rock{i}', new_mesh('rk', p, [tuple(map(int, q)) for q in f], dict(ext=np.full(17, float(i > 3))), False), M['rock'], L['rock']); m = o.modifiers.new('b', 'BEVEL'); m.width = .05; m.segments = 2; m.angle_limit = .25
    for i in range(5):
        g = np.random.default_rng(140 + i); v, f = I2; v = v*V(1, g.uniform(.65, .95), g.uniform(.4, .6))*(1 + g.normal(0, .03, (len(v), 1))); add_obj(f'peb{i}', new_mesh('pb', v, f, None, True), M['rock'], L['pebble'])
    for i, c in enumerate('white white yellow blue pink white'.split()):
        b = MB(160 + i); s = MB(170 + i); g = b.g
        for _ in range(5):
            o = V(*g.normal(0, .05, 2), 0); h = g.uniform(.10, .19); tp = o + V(*g.normal(0, .025, 2), h); s.tube([o, (o + tp)/2, tp], .0025, 4)
            for j in range(6): a = j/6*6.28; d = V(np.cos(a), np.sin(a), .25); e = V(-np.sin(a), np.cos(a), 0); b.add([tp, tp + d*.013 + e*.008, tp + d*.024, tp + d*.013 - e*.008], [(0, 1, 2, 3)])
        join(L['flower'], f'flower{i}', [(s.mesh('s'), M['grass']), (b.mesh('p'), M['f_' + c])])
    for i in range(4):   # leafy bushes, two with red berries
        b = MB(180 + i); be = MB(185 + i); g = b.g
        for _ in range(420):
            d = unit(g.normal(size=3)*V(1, 1, 1)); d[2] = abs(d[2]); c = d*V(.5, .5, .42)*g.uniform(.72, 1.03); R = frame(d + g.normal(0, .45, 3), g.normal(size=3)); s = g.uniform(.05, .085)
            b.add(c + np.array([(0, -1, 0), (.5, 0, .12), (0, 1.1, -.1), (-.5, 0, .12)])*s @ R.T, [(0, 1, 2, 3)])
        v, f = ico(2); v = v*V(.43, .43, .36); b.add(v, f, rnd=.0); L0 = [(b.mesh('l'), M['leaf'])]
        if i < 2:
            for _ in range(38): d = unit(g.normal(size=3)); d[2] = abs(d[2]); v, f = I1; be.add(v*.02 + d*V(.52, .52, .44), f)
            L0.append((be.mesh('b', True), M['f_red']))
        join(L['bush'], f'bush{i}', L0)
    for i in range(3):
        b = MB(200 + i); c = MB(205 + i); blades(b, 15, .07, .62, .022, .32, 6)
        for _ in range(3): o = V(*b.g.normal(0, .05, 2), 0); t = o + V(*b.g.normal(0, .08, 2), b.g.uniform(.55, .8)); b.tube([o, (o + t)/2, t], .006, 5); d = unit(t - o); c.tube([t - d*.13, t - d*.12, t - d*.03, t - d*.02], [.008, .022, .022, .006], 8)
        join(L['reed'], f'reed{i}', [(b.mesh('l', True), M['grass']), (c.mesh('c', True), M['f_cat'])])
    return L

def join(coll, name, parts):
    os = [add_obj(name + str(i), me, m) for i, (me, m) in enumerate(parts)]; bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active = os[0]; bpy.ops.object.join(); o = os[0]; o.name = name; bpy.context.scene.collection.objects.unlink(o); coll.objects.link(o); return o

# hand-placed: (x, y, scale)
WROCKS = [(4.5, 1.6, .34), (4.35, -1.1, .27), (6.5, 3.4, .30), (5.4, 6.4, .30), (7.7, -2.9, .42), (7.25, -7.3, .46), (4.9, -4.4, .35), (5.2, -8.2, .4), (7.0, .7, .24), (6.2, -5.7, .22), (4.6, 4.3, .22), (7.9, -4.9, .2)]
LROCKS = [(-3.6, 5.4, .75), (-2.6, 5.9, .45), (2.6, 6.3, .62), (1.9, 6.8, .4), (9.6, 1.1, .75), (10.5, .8, .4), (-3.6, 1.2, .5), (13.9, -6.6, .4), (14.6, -1.2, .6), (9.0, -8.2, .33), (3.2, 3.0, .25)]
TREES = [(-6.0, 5.2, 0), (-3.6, 7.6, 1), (-.4, 8.2, 0), (2.0, 9.6, 0), (-1.9, 9.8, 1), (-4.6, 10.4, 0), (.9, 11.6, 1), (3.3, 12.5, 0), (-7.6, 7, 0), (-7, -3.5, 1),
         (13.6, .6, 0), (12.0, 2.6, 0), (15.3, -1.5, 1), (10.4, 3.7, 1), (13.0, 5.0, 1), (15.8, 2.2, 0), (9.6, 6.4, 0), (11.8, 7.6, 0), (16.4, -4.6, 0), (14.2, 8.4, 1), (17.4, 5.2, 1), (9.9, 9.2, 1)]
def build(M):
    X = axis(-70, 80, -3.5, 14, .075, 2.0); Y = axis(-24, 95, -9, 7, .075, 2.0); x, y = np.meshgrid(X, Y, indexing='ij'); z = ground(x, y)
    s = edge(x, y); jag = (np.abs(s - .18) < .2)*.035; r = np.random.default_rng(5); z = z + jag*r.normal(size=z.shape)*.5
    me = new_mesh('terrain', np.stack([x, y, z], -1).reshape(-1, 3), grid_faces(len(X), len(Y)), dict(s=s.ravel(), dirt=dirt(x, y).ravel())); add_obj('terrain', me, M['terrain'])
    u = np.linspace(-1.35, 1.35, 60); Yw = np.concatenate([np.arange(-20, 14, .1), np.arange(14, 60, .5)]); yy, uu = np.meshgrid(Yw, u, indexing='ij'); xx = cx(yy) + uu*hw(yy)
    rk = np.max([np.exp(-(np.hypot(xx - a, (yy - b)*.85 + .12)/c)**2*.62) for a, b, c in WROCKS], 0)
    add_obj('water', new_mesh('water', np.stack([xx, yy, 0*xx + WATER], -1).reshape(-1, 3), grid_faces(len(Yw), 60)[:, ::-1], dict(s=-edge(xx, yy).ravel(), rk=rk.ravel(), flow=np.stack([uu*2, -yy, 0*xx], -1).reshape(-1, 3))), M['water'])
    L = libs(M); g = G
    def put(name, coll, n, box, rule, sc, idx=None, tilt=.0, off=0):
        p = g.uniform((box[0], box[2]), (box[1], box[3]), (n, 2)); s = edge(p[:, 0], p[:, 1]); d = dirt(p[:, 0], p[:, 1]); p = p[g.random(n) < rule(p[:, 0], p[:, 1], s, d)]; m = len(p)
        if not m: return
        rot = np.stack([g.normal(0, tilt, m), g.normal(0, tilt, m), g.random(m)*6.28], 1); return scatter(name, np.column_stack([p, ground(p[:, 0], p[:, 1]) + off]), rot, g.uniform(*sc, m), coll, idx)
    lawn = lambda x, y, s, d: (s > .33)*np.clip(1 - 1.9*d, .0, 1)
    put('lawnA', L['grass'], 60000, (-4.5, 4.6, -2.6, 8), lawn, (.7, 1.5), tilt=.12); put('lawnB', L['grass'], 56000, (6.8, 15, -10.5, 1), lawn, (.7, 1.5), tilt=.12)
    put('lawnC', L['grass'], 65000, (-12, 20, -4, 22), lawn, (1.6, 2.8), tilt=.12)
    clump = lambda x, y, s, d: (s > .28)*(d < .5)*np.clip(vnoise(x, y, 2.3, 12)*2.2 - .12, 0, 1)
    put('tall', L['tall'], 9000, (-9, 18, -11, 14), clump, (.6, 1.35), tilt=.1); put('flow', L['flower'], 5200, (-9, 18, -11, 16), lambda x, y, s, d: (s > .4)*(d < .3)*np.clip(vnoise(x, y, 1.6, 14)*3 - .9, 0, 1), (.8, 1.4), tilt=.1)
    put('pebA', L['pebble'], 60000, (2.5, 9, -10, 9), lambda x, y, s, d: (s < .30)*np.exp(-np.abs(s)*1.0)*.8, (.018, .06), tilt=.3); put('pebB', L['pebble'], 9000, (-4, 15, -9, 6), lambda x, y, s, d: (s > .3)*(d > .45)*.22, (.008, .026), tilt=.3)
    put('bed', L['pebble'], 5000, (2.5, 9.5, -10, 9), lambda x, y, s, d: (s < -.25)*.6, (.06, .17), tilt=.2)
    P0 = np.array(TREES); xy = P0[:, :2]
    def trees(nm, coll, p, sc): scatter(nm, np.column_stack([p, ground(p[:, 0], p[:, 1]) - .03]), np.column_stack([0*p, g.random(len(p))*6.28]), g.uniform(*sc, len(p)), coll)
    trees('t0', L['tree'], xy[P0[:, 2] == 0], (.92, 1.18)); trees('p0', L['pine'], xy[P0[:, 2] == 1], (.95, 1.3))
    q = g.uniform((-60, 12), (60, 90), (5200, 2)); dn = .35 + .65*(vnoise(q[:, 0], q[:, 1], .2, 21) > -.15); q = q[(edge(q[:, 0], q[:, 1]) > 2.2) & (g.random(len(q)) < dn*np.clip(.10 + q[:, 1]/75, 0, .8))]; k = g.random(len(q)) < .74
    trees('pf', L['pine'], q[k], (.8, 1.5)); trees('tf', L['tree'], q[~k], (.8, 1.3))
    q = g.uniform((16.5, -10), (40, 14), (110, 2)); k = g.random(len(q)) < .5; trees('pr', L['pine'], q[k], (.9, 1.4)); trees('tr', L['tree'], q[~k], (.9, 1.3)); q = g.uniform((-40, -6), (-11, 14), (110, 2)); k = g.random(len(q)) < .5; trees('pl', L['pine'], q[k], (.9, 1.4)); trees('tl', L['tree'], q[~k], (.9, 1.3))
    W = np.array(WROCKS); g2 = np.random.default_rng(3); scatter('wr', np.column_stack([W[:, :2], np.full(len(W), WATER - .03)]), np.column_stack([g2.normal(0, .15, (len(W), 2)), g2.random(len(W))*6.28]), W[:, 2]*1.12, L['rock'], g2.integers(0, 4, len(W)))
    W = np.array(LROCKS); scatter('lr', np.column_stack([W[:, :2], ground(W[:, 0], W[:, 1]) + W[:, 2]*.25]), np.column_stack([g2.normal(0, .1, (len(W), 2)), g2.random(len(W))*6.28]), W[:, 2], L['rock'], g2.integers(4, 7, len(W)))
    B = np.array([(-3.3, 4.4, 1.0), (-4.4, 3.2, 1.2), (1.4, 5.8, .9), (3.0, 7.4, 1), (10.3, .2, .9), (8.9, 1.9, .9), (14.2, -3.5, 1.2), (13.7, -1.0, 1.1), (15, -5.5, 1.1), (-4.4, -1.4, 1.1), (8.6, 4.2, 1), (12.6, 1.2, 1)]); scatter('bu', np.column_stack([B[:, :2], ground(B[:, 0], B[:, 1])]), np.column_stack([0*B[:, :2], g2.random(len(B))*6.28]), B[:, 2], L['bush'])
    R = []
    for yv, sd in ((2.7, -1), (3.0, -1), (-.9, -1), (-1.2, -1), (6.6, 1), (3.6, 1), (-1.0, 1), (-6.9, 1), (-7.2, 1), (-6.4, -1), (1.5, -1)): R.append((cx(yv) + sd*(hw(yv) + .16), yv))
    R = np.array(R); scatter('re', np.column_stack([R, np.full(len(R), WATER - .02)]), np.column_stack([0*R, g2.random(len(R))*6.28]), g2.uniform(.95, 1.35, len(R)), L['reed'])
    return L
