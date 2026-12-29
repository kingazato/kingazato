"""Parametric stylised adults. Limbs are solved with IK every frame, clothing is re-skinned from posed primitives."""
import bpy, numpy as np
from sdf import *
from geo import *
from nodes import N
UA, FA, TH, SH = .245, .225, .34, .33

# ---------------------------------------------------------------- materials
def cloth(name, c1, c2, kind='jacket', tee=(.30, .38, .42)):
    n = N(name); r = n.attr('rest'); X = n.sep(r); f = n.noise(n.vm('MULTIPLY', r, (13, 13, 20)), 1, 3, .5, dist=.8); w = n.noise(r, 420, 1)
    c = n.mix(n.step(f, .3, .7), c1, c2); c = n.mix(n.math('MULTIPLY', w, .22), c, (0, 0, 0)); h = n.math('ADD', n.math('MULTIPLY', f, 1.0), n.math('MULTIPLY', w, .05)); arm = n.step(n.math('ABSOLUTE', X[0]), .150, .175)
    if kind == 'puffer':
        q = n.math('ADD', n.math('MULTIPLY', X[2], n.math('SUBTRACT', 1., arm)), n.math('MULTIPLY', X[0], arm)); st = n.math('POWER', n.math('ABSOLUTE', n.math('SINE', n.math('MULTIPLY', q, 58.))), .45); h = n.math('ADD', n.math('MULTIPLY', f, .35), n.math('MULTIPLY', st, .75)); c = n.mix(n.math('MULTIPLY', n.math('SUBTRACT', 1., st), .55), c, (.01, .02, .04))
    front = n.math('MULTIPLY', n.step(X[1], -.02, -.04), n.math('SUBTRACT', 1., arm)); ax = n.math('ABSOLUTE', X[0])
    if kind == 'jacket':   # open front, tee underneath, stitched edges and pocket seams
        o = n.math('ADD', .030, n.math('MULTIPLY', n.math('MAXIMUM', n.math('SUBTRACT', X[2], 1.0), 0.), .28)); d = n.math('SUBTRACT', ax, o); inn = n.math('MULTIPLY', n.step(d, .0015, -.0015), front)
        c = n.mix(n.math('MULTIPLY', front, n.step(n.math('ABSOLUTE', n.math('SUBTRACT', d, .007)), .0035, .001)), c, n.mix(.55, c, (.006, .012, .025))); c = n.mix(inn, c, tee); h = n.math('ADD', h, n.math('MULTIPLY', n.step(d, 0., .004), .5))
    else: c = n.mix(n.math('MULTIPLY', front, n.step(ax, .0055, .0035)), c, (.22, .25, .28))
    return n.out(n.pr(c, .82, n.bump(h, .012, .7), sheen=.12, spec=.2))
def pants(name, c1, c2):
    n = N(name); r = n.attr('rest'); f = n.noise(n.vm('MULTIPLY', r, (14, 14, 26)), 1, 3, .5, dist=.7); w = n.noise(r, 380, 1); return n.out(n.pr(n.mix(n.math('MULTIPLY', w, .3), n.mix(f, c1, c2), (.01, .012, .018)), .88, n.bump(f, .014, .75), spec=.15))
def skin(name, c):
    n = N(name); r = n.attr('rest'); t = n.attr('col'); k = n.noise(r, 38, 3); return n.out(n.pr(n.mix(1., n.mix(n.math('MULTIPLY', k, .22), c, V(c)*(.72, .55, .5)), t, 'MULTIPLY'), .52, n.bump(n.noise(r, 260, 2), .0012, .4), sss=.12, spec=.38))
def hairm(name, a, b):
    n = N(name); r = n.attr('rest'); q = n.attr('rnd', 'Fac'); s = n.noise(n.vm('MULTIPLY', r, (330, 330, 9)), 1, 2); c = n.mix(n.step(s, .32, .72), a, b); c = n.mix(n.math('MULTIPLY', q, .45), c, V(a)*.6); return n.out(n.pr(c, .55, n.bump(s, .004, .8), spec=.22))
def hide(name, a, b, spots=False):
    n = N(name); r = n.attr('rest'); f = n.noise(r, 9, 4); g = n.noise(n.vm('MULTIPLY', r, (150, 150, 26)), 1, 3); c = n.mix(f, a, b); c = n.mix(n.math('MULTIPLY', g, .4), c, V(a)*.35)
    if spots: d = n.voro(n.vm('ADD', r, n.vm('SCALE', n.comb(f, g, f), .012)), 21); c = n.mix(n.step(d, .36, .28), c, (.035, .018, .010))
    return n.out(n.pr(c, .9, n.bump(n.math('ADD', g, f), .010, .8), sheen=.15, spec=.12))
def fur(name, a, b):
    n = N(name); q = n.attr('rnd', 'Fac'); e = n.attr('ext', 'Fac'); return n.out(n.pr(n.mix(e, V(a)*.5, n.mix(q, a, b)), .8, spec=.15, sheen=.1))
def eyem(iris):
    n = N('eye' + str(iris)); p = n.vm('NORMALIZE', n.obj()); a = n.math('ARCCOSINE', n.vm('DOT_PRODUCT', p, (0, -1, 0))); c = n.mix(n.step(a, .16, .50), V(iris)*.55, V(iris)*1.5); c = n.mix(n.step(a, .50, .56), c, (.80, .77, .72)); c = n.mix(n.step(n.math('ABSOLUTE', n.math('SUBTRACT', a, .52)), .05, .01), c, (.025, .018, .012)); c = n.mix(n.step(a, .25, .22), c, (.004, .004, .004))
    return n.out(n.pr(c, .12, coat=.8, spec=.6))

# ---------------------------------------------------------------- rigid parts
def face_part(sp):
    """head in local space: face -y, up z, origin at skull centre"""
    f = sp.get('fem', 0); j = sp.get('jaw', 1.); bw = sp.get('brow', 0); nz = sp.get('nose', 1.)
    s = [ell((0, .012, .03), (.108, .118, .112)), ell((0, -.018, -.045), (.079*j, .084, .096)), ell((0, -.062, -.112), (.036*j, .032, .026)), ell((0, -.074, -.066), (.040, .030, .032))]
    for q in (1, -1):
        s += [ell((q*.050, -.062, -.046), (.040, .036, .036)), ell((q*.111, .018, -.012), (.012, .024, .034), rz(q*-.35)), ell((q*.050*j, -.022, -.084), (.030, .045, .032)),
              ell((q*.045, -.090 - .010*bw, .046), (.042, .018 + .006*bw, .014 + .004*bw), ry(q*.12))]
        s.append(ell((q*.117, .010, -.012), (.006, .013, .021), rz(q*-.35), neg=True, k=.006)); s.append(ell((q*.047, -.108, .008), (.036, .026, .029), neg=True, k=.012))
    s += [cap((0, -.094, .030), (0, -.122*nz**.3, -.024), .010, .0155*nz), ell((0, -.119*nz**.3, -.029), (.0175*nz, .017, .0145)), *[ell((q*.0135*nz, -.108, -.031), (.0105*nz, .012, .0095)) for q in (1, -1)]]
    s += [ell((0, -.104, -.066), (.022, .008, .0055)), ell((0, -.103, -.079), (.018, .009, .0065))]
    Y = np.linspace(-.16, -.05, 221); sy = lambda x, z: Y[np.argmax(field(s, np.column_stack([0*Y + x, Y, 0*Y + z]), .0085) < 0)]   # trace the lip line on the skin
    fz = lambda x: -.0725 - sp.get('frown', .008)*(abs(x)/.027)**1.8; xs = np.linspace(-.027, .027, 9); L = [V(x, sy(x, fz(x)) - .0004, fz(x)) for x in xs]
    s += [cap(a, b, .0030 - .0012*abs(a[0])/.027, .0030 - .0012*abs(b[0])/.027, neg=True, k=.003) for a, b in zip(L[:-1], L[1:])]
    v, fc, n, r = mesh(s, .0025, .0085); g = lambda c, rr: np.exp(-(((v - V(c))/rr)**2).sum(1))
    lips = np.clip(g((0, -.107, -.066), (.022, .012, .0045)) + g((0, -.107, -.080), (.019, .012, .0055)), 0, 1)*(.75 if f else .4)
    bl = np.clip(g((.055, -.09, -.042), .034) + g((-.055, -.09, -.042), .034) + g((0, -.125, -.028), .020) + g((.118, .01, -.01), .03) + g((-.118, .01, -.01), .03), 0, 1)*.34
    col = np.ones((len(v), 3)); col *= 1 - lips[:, None]*(.12, .52, .50); col *= 1 - bl[:, None]*(.0, .42, .40)
    if sp.get('stubble'): b = np.clip(g((0, -.08, -.10), (.075, .05, .045)) + .7*g((0, -.115, -.050), (.032, .02, .009)), 0, 1)*(1 - lips)*(1 - np.exp(-((v[:, 2] + .073)/.012)**2)*.6); col *= 1 - b[:, None]*V(.42, .38, .32)
    sk = g((.047, -.09, .01), (.04, .05, .032)) + g((-.047, -.09, .01), (.04, .05, .032)); col *= 1 - np.clip(sk, 0, 1)[:, None]*(.06, .13, .13)
    return new_mesh('face', v, fc, dict(rest=r, col=col), True, n)

ER = .0335; EYE = V(.047, -.0795, .008)
def lid_mesh(up):
    u = np.linspace(-1.95, 1.95, 22); w = np.linspace(0, 1.5, 9); vs = []; q = 1 if up else -1
    for b in w:
        for a in u: vs.append(V(np.sin(a)*np.cos(b), -np.cos(a)*np.cos(b), q*np.sin(b))*ER*(1.08 if up else 1.035))
    n = len(u); f = [(i*n+j, i*n+j+1, i*n+n+j+1, i*n+n+j)[::q] for i in range(len(w)-1) for j in range(n-1)]; return new_mesh('lid', vs, f, dict(rest=np.array(vs), col=np.tile((.92, .86, .84), (len(vs), 1))), True)
def lash_mesh(wd):
    b = MB(1); a = np.linspace(-1.02, 1.02, 13); b.tube(np.stack([np.sin(a), -np.cos(a), 0*a], 1)*ER*1.095, wd*np.sqrt(np.cos(a*1.3)) + .0005, 6); return b.mesh('lash', True)
def brow_mesh(q, th):
    b = MB(2); t = np.linspace(0, 1, 9); x = (-.026 + .056*t); p = np.stack([q*x, -.004 + .020*(t*1.0)**2.2, .006*np.sin(t*np.pi) - .003*t], 1); b.tube(p, th*(.75 + .5*np.sin(t*np.pi*.8))*(1 - .55*t), 8, flat=.55, yh=(0, 1, 0)); return b.mesh('brow', True)

HC, HR = V(0, .014, .032), V(.121, .131, .126)
def arc(dirs, infl, n=10):
    from scipy.interpolate import CubicSpline
    d = np.array(dirs, float); k = np.linspace(0, 1, len(d)); s = CubicSpline(k, d)(np.linspace(0, 1, n)); s /= np.linalg.norm(s, axis=1)[:, None]; return HC + s*HR*np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(infl)), infl)[:, None]
def smooth_path(p, n=13):
    from scipy.interpolate import CubicSpline, PchipInterpolator
    p = np.array(p); return PchipInterpolator(np.linspace(0, 1, len(p)), p)(np.linspace(0, 1, n))
def scalp(b, front=.62, side=-.2, infl=.985):
    a = np.linspace(-np.pi, np.pi, 41); e = np.linspace(-.75, np.pi/2, 22); vs = []
    for q in e:
        for p in a:
            lim = front if abs(p) < .75 else (front + (side - front)*min(1, (abs(p) - .75)/.5)); d = V(np.sin(p)*np.cos(q), -np.cos(p)*np.cos(q), np.sin(q)); vs.append(HC + d*HR*(infl if q > lim - .06 else .80))
    n = len(a); b.add(vs, [(i*n+j, i*n+j+1, i*n+n+j+1, i*n+n+j) for i in range(len(e)-1) for j in range(n-1)], V(vs)*(1, 1, .3), .8)
def hair(kind, seed):
    b = MB(seed); g = b.g
    D = lambda az, el: V(np.sin(az)*np.cos(el), -np.cos(az)*np.cos(el), np.sin(el))
    prof = np.array([.35, .8, 1, 1.05, 1.05, 1, .95, .8, .55, .12])
    if kind == 'bob':   # chin-length dark bob, parted on her left, fringe swept to her right
        scalp(b, .66, -.35, 1.0); top = D(.75, 1.18)
        for lay in (1.03, 1.075):
            for az in np.linspace(.72, 2*np.pi - 1.0, 23):
                a = az + g.normal(0, .05); p = arc([top + g.normal(0, .06, 3), D(a, .75), D(a, .1)], [lay - .02, lay, lay + .02], 7); l = g.uniform(.085, .105); e = p[-1]; o = V(np.sin(a), -np.cos(a), 0)
                dn = [e + V(0, 0, -l*.4) + o*.006, e + V(0, 0, -l*.78) + o*.001, e + V(0, 0, -l) - o*.016]; b.tube(np.concatenate([p, dn]), .021*prof*g.uniform(.9, 1.1), 8, flat=.42, yh=o)
        for i, u in enumerate(np.linspace(0, 1, 9)):
            for lay in (1.05, 1.095):
                a1 = .40 - 1.65*u + g.normal(0, .04); s = D(.85 - .2*u, 1.0 + .2*u); m = D(.45 - 1.25*u, .92 - .12*u); e = D(a1 - .28, .40 - .30*u**2 + g.normal(0, .03)); p = arc([s, m, D(a1, .62 - .2*u), e], [lay, lay + .03, lay + .025, lay + .01], 10); o = p[5] - HC; b.tube(p, .0185*prof, 8, flat=.42, yh=o)
        for q in (1, -1):   # locks framing the face
            for k in range(3): a = q*(1.02 + .13*k); p = arc([D(q*.9, .8), D(a, .4), D(a, 0)], [1.06, 1.08, 1.06], 6); e = p[-1]; b.tube(np.concatenate([p, [e + (-q*.001, -.004, -.03), e + (-q*.004, -.007, -.06), e + (-q*.012, -.010, -.088)]]), .016*prof[[0, 1, 2, 3, 4, 5, 7, 8, 9]], 8, flat=.5, yh=e - HC)
    elif kind == 'short':
        scalp(b, .72, .05, 1.0)
        for i in range(150):
            az = g.uniform(-np.pi, np.pi); lo = .70 if abs(az) < .8 else (.1 if abs(az) < 1.7 else -.25); el = g.uniform(lo, 1.5); d = D(az, el); back = D(az*1.0 + g.normal(0, .3), el - .32) if abs(az) > .9 else D(az + .4, el + .28); b.tube(arc([d, (d + back)/2, back], [1.0, 1.07, 1.055 + g.uniform(0, .05)], 6), .013*V(.5, 1, 1.1, .95, .6, .1)*g.uniform(.8, 1.2), 6, flat=.6, yh=d)
    elif kind == 'long':   # shoulder hair under a beanie
        for az in np.linspace(.95, 2*np.pi - .95, 24):
            o = V(np.sin(az), -np.cos(az), 0); e = HC + D(az, .15)*HR*1.02; p = [e, e + V(0, 0, -.06) + o*.008, e + V(0, 0, -.13) + o*.006, e + V(0, 0, -.19) + g.normal(0, .006, 3), e + V(0, 0, -.24) + o*.012]; b.tube(p, .021*V(.8, 1, 1, .8, .15), 8, flat=.5, yh=o)
    elif kind in ('wild', 'wildf'):   # rough swept-back prehistoric hair
        scalp(b, .60, -.3, 1.0); L = .20 if kind == 'wild' else .26
        for i in range(170):
            az = g.uniform(-np.pi, np.pi); lo = .62 if abs(az) < .85 else -.25; el = g.uniform(lo, 1.45); d = D(az, el); s = np.sign(np.sin(az)) or 1; a2 = az if abs(az) > 1.15 else s*g.uniform(1.15, 1.6); o = V(np.sin(a2), -np.cos(a2), 0)
            p0 = HC + d*HR*.99; p1 = HC + unit(d + D(a2, .3)*.8)*HR*1.10; p2 = HC + D(a2, .0)*HR*1.09; l = L*g.uniform(.6, 1.1); w = lambda: g.normal(0, .008, 3)
            b.tube(smooth_path([p0, p1 + w(), p2 + w(), p2 + V(0, 0, -l*.4) + o*.010 + w(), p2 + V(0, 0, -l*.75) + o*.008 + w(), p2 + V(0, 0, -l) + o*.008 + w()]), .0135*np.interp(np.linspace(0, 1, 13), np.linspace(0, 1, 6), V(.6, 1, 1.05, 1, .75, .12))*g.uniform(.8, 1.25), 6, flat=.65, yh=o)
    return b
def beard(b, full=1):
    g = b.g
    for i in range(int(130*full)):
        a = g.uniform(-1.45, 1.45); u = g.random(); r = V(np.sin(a)*.094, -.012 - np.cos(a)*.082, -.052 - .062*u*np.cos(a*.75) - .01); 
        if abs(a) < .36 and r[2] > -.092: r[2] = -.093 - .015*u
        o = unit(V(np.sin(a), -np.cos(a)*.9, -.55)); l = g.uniform(.045, .085)*(1.15 - .4*abs(a)); w = lambda: g.normal(0, .004, 3); b.tube([r - o*.012, r + o*l*.35 + w(), r + o*l*.65 + V(0, 0, -l*.3) + w(), r + o*l*.7 + V(0, 0, -l*.85)], .0115*V(1, 1.1, .85, .1), 6, flat=.7, yh=o)
    for q in (1, -1):
        for k in range(9): x = .003 + .0035*k; p = V(q*x, -.114 + .0006*k, -.053); b.tube([p, p + V(q*.010, -.004, -.006), p + V(q*.020, .004, -.018), p + V(q*.025, .010, -.032)], .0065*V(.7, 1, .9, .1), 6)
    return b
def cap_mesh(b):
    a = np.linspace(-np.pi, np.pi, 33)[:-1]; b.lathe([(.126, .035), (.129, .06), (.124, .10), (.100, .145), (.055, .172), (.0, .18)], 32, T((0, .012, 0)), rnd=.3); vs = []
    for r, z in ((.118, .050), (.165, .044), (.205, .030), (.205, .024), (.165, .036), (.118, .040)):
        for t in np.linspace(-.95, .95, 13): vs.append((np.sin(t)*r*.86, .012 - np.cos(t)*r - (.0), z + .012*(1 - (t/.95)**2)))
    n = 13; b.add(vs, [(i*n+j, i*n+j+1, i*n+n+j+1, i*n+n+j)[::-1] for i in range(5) for j in range(n-1)], None, .3)
def beanie(b): b.lathe([(.128, .018), (.137, .022), (.139, .040), (.137, .062), (.130, .066), (.130, .09), (.118, .128), (.088, .160), (.045, .178), (0, .182)], 40, T((0, .012, .0)), rnd=.3)

def boot(kind):
    s = [cap((0, .010, .045), (0, .008, -.01), .050, .046), ell((0, -.050, -.034), (.043, .095, .036)), ell((0, -.095, -.036), (.041, .050, .031)), rbox((0, -.045, -.0595), (.041, .098, .010), .010), cap((0, .010, .045), (0, .010, .055), .052, .052)]
    v, f, n, r = mesh(s, .004, .010); col = np.where((v[:, 2] < -.050)[:, None], (.45, .42, .40), (1., 1, 1)); return new_mesh('boot', v, f, dict(rest=r, col=col), True, n)
def laces(kind):
    b = MB(4); A = np.linspace(-1.1, 1.1, 7)
    for i in range(5):
        z = .055 - i*.016; y0 = .012 - .054 - (.014*max(0, i - 2)); s = 1 if i % 2 else -1
        if kind == 'wrap': a = np.linspace(0, 2*np.pi, 17); b.tube(np.stack([np.cos(a)*.056, .010 + np.sin(a)*.056, z + s*.010*np.sin(a)], 1), .0055, 6)
        else: b.tube(np.stack([np.sin(A)*.030, y0 + .054 - np.cos(A)*.056 - .0, z + s*.008*A], 1), .0032, 5)
    return b.mesh('lace', True)

def hand_prims(side, curl, spread=.12, thumb=.5):
    t = 1 if side == 'R' else -1; s = [rbox((t*.001, 0, .045), (.030, .0125, .036), .012), cap((0, 0, -.03), (0, 0, .02), .021, .023), ell((t*.022, -.007, .030), (.017, .015, .026))]
    for i in range(4):
        x = t*(.024 - .0165*i); L = (.030, .034, .031, .025)[i]; o = V(x, 0, .078 - .004*abs(i - 1.2)); a = curl*(.95 + .06*i); sp = t*(1.4 - i)*spread*.5
        d1 = V(np.sin(sp), -np.sin(a*.75), np.cos(a*.75)); d2 = V(np.sin(sp)*.5, -np.sin(a*1.75), np.cos(a*1.75)); p = o + unit(d1)*L; s += [cap(o, p, .0098, .0092), cap(p, p + unit(d2)*L*.95, .0092, .0076)]
    o = V(t*.026, -.006, .022); d = unit(V(t*(.85 - .75*thumb), -.25 - .9*thumb, .65)); p = o + d*.034; e = unit(V(t*(.35 - 1.0*thumb), -.35 - .5*thumb, .8)); return s + [cap(o, p, .0125, .0110), cap(p, p + e*.028, .0108, .0085)]
_hc = {}
def hand_mesh(side, curl, spread=.12, thumb=.5):
    k = (side, round(curl*8)/8, round(spread*8)/8, round(thumb*8)/8)
    if k not in _hc: v, f, n, r = mesh(hand_prims(*k), .0026, .0045); _hc[k] = new_mesh('hand%s_%.2f_%.2f_%.2f' % k, v, f, dict(rest=r, col=np.ones((len(v), 3))*(1, .95, .93)), True, n)
    return _hc[k]
def wrist(grip, fingers, palm, off=(0, -.030, .078)):
    """matrix placing the hand so its grip centre touches `grip`; palm = direction the palm faces"""
    z = unit(fingers); y = -unit(V(palm) - z*np.dot(palm, z)); R = np.stack([np.cross(y, z), y, z], 1); return T(V(grip) - R @ V(off), R)

# ---------------------------------------------------------------- character
class Char:
    def __init__(s, name, sp):
        s.name, s.sp = name, sp; g = sp['mats']; s.o = {}; s.parts = []; s.all = []; s.scale = sp.get('scale', 1.)
        def rig(k, me, m): o = add_obj(name + k, me, m); s.o[k] = o; s.all.append(o); return o
        rig('face', face_part(sp), g['skin']); s.headp = ['face']
        for q, k in ((1, 'L'), (-1, 'R')):
            vv, ff = np.array([(np.sin(a)*np.cos(b), -np.cos(a)*np.cos(b), np.sin(b)) for b in np.linspace(-1.57, 1.57, 25) for a in np.linspace(0, 6.2832, 33)])*ER, [(i*33+j, i*33+j+1, i*33+34+j, i*33+33+j) for i in range(24) for j in range(32)]
            rig('eye' + k, new_mesh('eye', vv, ff), g['eye']); rig('up' + k, lid_mesh(True), g['skin']); rig('lo' + k, lid_mesh(False), g['skin']); rig('lash' + k, lash_mesh(.0023 if sp.get('fem') else .0013), g['lash']); rig('brow' + k, brow_mesh(q, .0062*sp.get('browth', 1)), g['hair'])
        b = hair(sp['hair'], sp.get('seed', 1)); 
        if sp.get('beard'): beard(b, sp['beard'])
        rig('hair', b.mesh('hair', True), g['hair']); s.headp.append('hair')
        if sp.get('hat'): b = MB(1); (cap_mesh if sp['hat'] == 'cap' else beanie)(b); rig('hat', b.mesh('hat', True), g['hat']); s.headp.append('hat')
        bm = boot(0)
        for k in 'LR': rig('boot' + k, bm, g['boot']); rig('lace' + k, laces('wrap' if sp.get('cave') else 'l'), g['lace']); rig('hand' + k, hand_mesh(k, .5), g['skin'])
        for k in (('tunic', 'skin') if sp.get('cave') else ('top', 'legs', 'skin')): rig(k, bpy.data.meshes.new(name + k), g[k])
        if sp.get('cave'):
            rig('fur', bpy.data.meshes.new(name + 'fur'), g['fur']); r = np.random.default_rng(7); n = sp.get('nfur', 9000); s.fr = (r.random(n), r.normal(size=(n, 3)), r.random(n), r.normal(size=(n, 3)))
        s.res = sp.get('res', .008)
    def show(s, on):
        for o in s.all: o.hide_render = not on
    def pose(s, p):
        sp, o = s.sp, s.o; pel = V(p['pel']); Rp, Rc = p['Rp'], p['Rc']; up = Rc[:, 2]; wide = sp.get('wide', 1.); fem = sp.get('fem', 0)
        mid = pel + Rp[:, 2]*.11; ch = mid + up*.17; nk = mid + up*.325; hd = p['Rh']; hc = nk + (up*.35 + hd[:, 2]*.65)*.165 - hd[:, 1]*.012; s.head = T(hc, hd)
        for k in s.headp: o[k].matrix_world = mat4(s.head)
        gz = p.get('gaze', (0, 0)); lid = p.get('lid', .46); br = p.get('brow', .25)
        for q, k in ((1, 'L'), (-1, 'R')):
            E = s.head @ T(EYE*(q, 1, 1)); o['eye'+k].matrix_world = mat4(E @ T(R=rz(gz[0]) @ rx(gz[1]))); sl = ry(q*sp.get('sad', .16)) @ rz(q*.16)
            o['up'+k].matrix_world = o['lash'+k].matrix_world = mat4(E @ T(R=sl @ rx(-lid))); o['lo'+k].matrix_world = mat4(E @ T(R=rz(q*.16) @ rx(.50))); o['brow'+k].matrix_world = mat4(s.head @ T((q*.048, -.1105 - .0035*sp.get('brow', 0), .050 + .010*p.get('browup', 0)), ry(q*br)))
        info = {}; A = {}; J = {}
        for q, k in ((1, 'L'), (-1, 'R')):
            sh = ch + Rc @ V(q*.142*wide, .006, .098) + V(0, 0, 1)*p.get('shrug', 0)+ Rc[:, 1]*p.get('round', 0)*-.03; M = p['hand'][k][0]; w = M[:3, 3] - M[:3, 2]*.012
            e, w2, ov = ik(sh, w, UA, FA, p.get('elbow', {}).get(k, Rc @ V(q*.55, .45, -.8))); info['arm'+k] = ov; M = M.copy(); M[:3, 3] += w2 - w; A[k] = (sh, e, w2)
            h = o['hand'+k]; h.data = hand_mesh(k, *p['hand'][k][1:]); h.matrix_world = mat4(M @ T(s=1.10 if sp.get('cave') else 1.04)); 
            if not h.data.materials: h.data.materials.append(sp['mats']['skin'])
            if h.material_slots: h.material_slots[0].link = 'OBJECT'; h.material_slots[0].material = sp['mats']['skin']
            hip = pel + Rp @ V(q*.068, 0, -.025); an, Rf = p['foot'][k]; kn, an2, ov = ik(hip, an, TH, SH, p.get('knee', {}).get(k, Rp @ V(q*.12, -1, .05))); info['leg'+k] = ov; J[k] = (hip, kn, an2)
            for b in ('boot', 'lace'): o[b+k].matrix_world = mat4(T(an2, Rf))
        s.A, s.J, s.info = A, J, info
        RI = np.eye(3); tor = lambda c, R, r, z, y=0, x=0, rr=RI: ell(c + R @ V(x, y, 0), r, R @ rr, (rr, V(x, y, z)))
        fl = lambda q, k: (frame(A[k][1] - A[k][0], Rc[:, 1]), frame(A[k][2] - A[k][1], Rc[:, 1]))
        def arm(r0, r1, r2, cuff=0, frac=1):
            out = []
            for q, k in ((1, 'L'), (-1, 'R')):
                a, e, w = A[k]; F = frame((q, 0, 0), (0, 1, 0)); out += [cap(a, e, r0, r1, Rc[:, 1], (F, V(q*.142, 0, 1.13))), cap(e, e + (w - e)*frac, r1*1.01, r2, Rc[:, 1], (F, V(q*(.142 + UA), 0, 1.13)))]
                if cuff: out.append(cap(e + (w - e)*.88, w, cuff, cuff*.98, Rc[:, 1], (F, V(q*(.142 + UA + FA*.88), 0, 1.13))))
            return out
        def leg(r0, r1, r2, cuff=0, pock=0, end=1.):
            out = []
            for q, k in ((1, 'L'), (-1, 'R')):
                a, e, w = J[k]; fw = Rp[:, 1]; F = frame((0, 0, -1), (0, 1, 0)); out += [cap(a, e, r0, r1, fw, (F, V(q*.068, 0, .72))), cap(e, e + (w - e)*end, r1, r2, fw, (F, V(q*.068, 0, .38)))]
                if pock: H = frame(e - a, fw); out.append(rbox(a + (e - a)*.62 + H @ V(-q*.055 if H[:, 0] @ Rp[:, 0] < 0 else q*.055, 0, 0), (.018, .045, .055), .014, H, (F, V(q*.12, 0, .52))))
            return out
        def coll(rad, z, r, a0, back=.012):
            pts = [nk + Rc @ V(np.sin(a)*rad, -np.cos(a)*rad*.95 + back, z + .012*np.cos(a)*-1) for a in np.linspace(a0, 2*np.pi - a0, 9)]; return [cap(a, b, r, r, Rc[:, 2], (np.eye(3), V(.0, .05, 1.2))) for a, b in zip(pts[:-1], pts[1:])]
        neck = [cap(nk - up*.045, hc - hd[:, 2]*.07 + hd[:, 1]*.012, .044 + .012*(not fem), .042 + .012*(not fem))]
        if not sp.get('cave'):
            b = sp.get('bulk', 1.); t = [tor(ch, Rc, (.118*wide*b, .088*b, .145), 1.0), tor(ch + up*.085, Rc, (.140*wide, .066*b, .052), 1.085), cap(mid + Rp[:, 2]*-.055, ch, .106*b, .104*b, Rc[:, 1], (RI, V(0, 0, .83)), sq=(1, .84)), tor(pel + Rp[:, 2]*.045, Rp, (.128*b, .108*b, .070), .785), *arm(.052*b, .047*b, .040*b, .0445*b)]
            t += [rbox(pel + Rp @ V(q*.070, -.100*b, .085), (.036, .008, .032), .008, Rp @ rz(q*.32), (RI, V(q*.07, -.09, .84))) for q in (1, -1)]
            t += coll(.062, -.004, .017, .45) + (coll(.078, -.030, .030, 1.7, .022) + [ell(nk + Rc @ V(0, .092, -.045), (.075, .034, .055), Rc, (RI, V(0, .09, 1.12)))] if sp.get('hood') else [])
            G = dict(top=(t, .0125), legs=([tor(pel, Rp, (.112, .092, .075), .74), *leg(.074, .055, .047, pock=1)], .013), skin=(neck, .01))
        else:
            sk = neck + [tor(ch, Rc, (.128*wide, .090, .140), 1.0), tor(ch + up*.085, Rc, (.140*wide, .068, .050), 1.085), *arm(.050*wide, .041*wide, .029*wide), *leg(.066, .046, .040)]
            for q, k in ((1, 'L'), (-1, 'R')):
                if not fem: sk += [tor(ch + Rc @ V(q*.055, -.062, .03), Rc, (.060, .034, .046), 1.03), ell(A[k][0] + (A[k][1]-A[k][0])*.52 , (.048, .05, .075), frame(A[k][1]-A[k][0], Rc[:, 1])), ell(A[k][1] + (A[k][2]-A[k][1])*.25, (.044, .042, .066), frame(A[k][2]-A[k][1], Rc[:, 1]))]
                a, e, w = J[k]; sk.append(ell(e + (w - e)*.33 + Rp[:, 1]*.012, (.049, .052, .085), frame(w - e, Rp[:, 1])))
            t = [tor(ch - up*.03, Rc, (.140*wide, .102, .150), .97), cap(mid - Rp[:, 2]*.03, ch, .122, .122, Rc[:, 1], (RI, V(0, 0, .83)), sq=(1, .86)), tor(pel, Rp, (.142, .120, .095), .74)]
            for q, k in ((1, 'L'), (-1, 'R')): a, e, w = J[k]; t.append(cap(a, a + (e - a)*.62 + Rp[:, 0]*q*.012, .098, .108, Rp[:, 1], (frame((0, 0, -1), (0, 1, 0)), V(q*.068, 0, .72))))
            for q in ((1, -1) if fem else (1,)): t += [cap(ch + Rc @ V(q*.085, -.075, .05), ch + Rc @ V(q*.10, .0, .135), .034, .036, Rc[:, 0], (RI, V(q*.1, -.05, 1.1))), cap(ch + Rc @ V(q*.10, .0, .135), ch + Rc @ V(q*.08, .075, .05), .036, .034, Rc[:, 0], (RI, V(q*.1, .05, 1.1)))]
            t.append(ell(ch + Rc @ V(-.10*(not fem), -.09, .125), (.095, .06, .065), Rc, neg=True, k=.02)); 
            if not fem: t.append(ell(ch + Rc @ V(-.13, .06, .125), (.095, .09, .065), Rc, neg=True, k=.02))
            t = [x if x.neg else x for x in t]; G = dict(tunic=(t, .016), skin=(sk, .011))
        for k, (pr, kk) in G.items():
            v, f, n, r = mesh(pr, s.res, kk); new_mesh('', v, f, dict(rest=r, col=np.ones((len(v), 3))), True, n, me=o[k].data)
        if sp.get('cave'): s.dofur(G['tunic'][0], sp.get('furlen', .05), A, J, Rp)
        return info
    def dofur(s, ps, L, A, J, Rp):
        """tufts keep fixed bone-relative roots, so fur never swims"""
        u, d, w, jit = s.fr; n = len(u); pos = [q for q in ps if not q.neg]; i = (w*len(pos)*.9999).astype(int); X = np.zeros((n, 3)); D = d/np.linalg.norm(d, axis=1)[:, None]; bz = np.zeros((n, 3))
        for j, q in enumerate(pos):
            m = i == j
            if q.kind == 'c': l = np.stack([D[m, 0], D[m, 1], 0*u[m]], 1); l /= np.linalg.norm(l, axis=1)[:, None] + 1e-6; l = l*(q.p[1]*V(q.sq[0], q.sq[1], 1)) + np.outer(np.where(j in (3, 4), u[m]**.45, u[m])*q.p[0]*(1.18 if j in (3, 4) else 1), (0, 0, 1))
            else: l = D[m]*q.p
            X[m] = l @ q.R.T + q.o; bz[m] = (q.R[:, 2] if q.kind == 'c' and j > 2 and j < 5 else -q.R[:, 2])
        for _ in range(3): X = X - grad(ps, X, .016)*field(ps, X, .016)[:, None]
        nn = grad(ps, X, .016); t = V(0, 0, -.75) + bz*.55 + jit*.30; t -= nn*(t*nn).sum(1)[:, None]; t /= np.linalg.norm(t, axis=1)[:, None] + 1e-6; sd = np.cross(nn, t); l = (L*(.6 + .7*np.random.default_rng(3).random(n)))[:, None]; wd = l*.085; X = X - nn*.004
        v = np.stack([X - sd*wd, X + sd*wd, X + t*l*.5 + nn*l*.24 + sd*wd*.9, X + t*l*.5 + nn*l*.24 - sd*wd*.9, X + t*l + nn*l*.22], 1).reshape(-1, 3); b = np.arange(n)[:, None]*5
        f = np.concatenate([b + (0, 1, 2), b + (0, 2, 3), b + (3, 2, 4)]); q = np.random.default_rng(4).random(n).repeat(5); new_mesh('', v, f, dict(rnd=q, ext=np.tile((0, 0, .6, .6, 1.), n)), True, None, me=s.o['fur'].data)
