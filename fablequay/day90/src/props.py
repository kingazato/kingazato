"""Camp props. Left bank: crate, lid, husk, scoop, pouch, table, bowls, timber shelter. Right bank: trap, fish, fire, hide shelter, bench."""
from sdf import *; from geo import *; from nodes import N; from env import ground
from scipy.interpolate import CubicSpline
CW, CD, CH = .74, .58, .33    # crate width, depth, height
LID = .036
def simple(nm, c, c2=None, r=.8, sc=40, b=.004, **k): n = N(nm); q = n.attr('rest'); f = n.noise(q, sc, 4); return n.out(n.pr(n.mix(f, c2 or V(c)*.6, c), r, n.bump(f, b), **k))
def build(M):
    P = {}
    # ---- crate: planked walls, corner posts, frame and diagonal brace as in frame 04
    b = MB(3); t = .022; Ry = ry(np.pi/2); Rxx = rx(np.pi/2); h3 = (CH - .02)/3
    for i in range(3):
        z = .02 + h3*(i + .5)
        for y in (-CD/2 + t/2, CD/2 - t/2): b.plank((0, y, z), (h3 - .008, t, CW - .01), Ry, .0025)
        for x in (-CW/2 + t/2, CW/2 - t/2): b.plank((x, 0, z), (t, h3 - .008, CD - .05), Rxx, .0025)
    for i in range(4): b.plank((-CW/2 + CW/4*(i + .5), 0, .016), (CW/4 - .004, .018, CD - .03), Rxx @ rz(0), .002)
    f = .016; w = .062
    for sy in (-1, 1):
        y = sy*(CD/2 + f/2)
        for z in (w/2 + .003, CH - w/2): b.plank((0, y, z), (w, f, CW + 2*f), Ry, .002)
        for x in (-1, 1): b.plank((x*(CW/2 - w/2 + f), y + sy*.001, CH/2), (w, f + .003, CH - 2*w + .006), np.eye(3), .002)
        b.beam((-CW/2 + .06, y, .065), (CW/2 - .06, y, CH - .065), w*.8, f*.8, yh=(0, 1, 0), rough=.002)
    for sx in (-1, 1):
        x = sx*(CW/2 + f/2)
        for z in (w/2 + .003, CH - w/2): b.plank((x, 0, z), (f, w, CD), Rxx, .002)
        b.beam((x, -CD/2 + .03, .06), (x, CD/2 - .03, CH - .06), f*.8, w*.8, yh=(0, 0, 1) , rough=.002)
    P['crate'] = b.obj('crate', M['wood'], bevel=.004)
    b = MB(5)   # lid: hinge axis = local x at origin, extends toward -y
    for i in range(4): b.plank((0, -(CD + .02)/4*(i + .5), .012), ((CD + .02)/4 - .006, .022, CW + .05), frame((1, 0, 0), (0, 0, 1)), .0025)
    for x in (-.25, .25): b.plank((x, -CD/2, -.007), (.05, .014, CD - .09), Rxx, .002)
    P['lid'] = b.obj('lid', M['wood'], bevel=.004)
    b = MB(6)
    for x in (-.22, .22): b.tube([(x - .035, 0, 0), (x + .035, 0, 0)], .010, 8)
    P['hinge'] = b.obj('hinge', simple('iron', (.09, .08, .075), r=.5, metal=.7), True)
    # ---- one dry husk
    vs, fs = [], []; L = np.linspace(0, 1, 15); W = np.linspace(-1, 1, 9); g = np.random.default_rng(2)
    for l in L:
        for q in W: ww = .040*np.sin(np.pi*min(1, l*.86 + .14))**.7*(1 - .25*l); vs.append((1.3*q*ww + .010*np.sin(l*4), (l - .5)*.23, .008 + .020*(q*q)*(1 - .3*l) + .030*(l - .45)**2*4*.6 + .0025*np.sin(q*12)))
    n = 9; b = MB(7); b.add(vs, [(i*n+j, i*n+j+1, i*n+n+j+1, i*n+n+j) for i in range(14) for j in range(8)]); b.tube([(0, -.11, .02), (.002, -.135, .022), (.008, -.165, .032)], [.006, .005, .004], 6)
    hm = N('husk'); r = hm.attr('rest'); s = hm.noise(hm.vm('MULTIPLY', r, (240, 9, 9)), 1, 3); hc = hm.mix(s, (.34, .21, .075), (.72, .54, .27)); P['husk'] = b.obj('husk', hm.out(hm.mixs(.25, hm.pr(hc, .75, hm.bump(s, .004)), hm.translucent(hc))), True)
    # ---- scoop (handle along +y from bowl)
    v, f, nn, r = mesh([ell((0, 0, 0), (.050, .066, .040)), cap((0, .055, .012), (0, .215, .030), .0125, .011), ell((0, .222, .031), (.015, .018, .013)), ell((0, -.004, .020), (.043, .058, .044), neg=True, k=.004), rbox((0, -.01, .062), (.09, .070, .045), .002, neg=True, k=.004)], .0025, .008); P['scoop'] = add_obj('scoop', new_mesh('scoop', v, f, dict(rest=r[:, [0, 2, 1]]), True, nn), M['bowl'])
    # ---- bowls
    def bowl(nm, R, H): b = MB(8); b.lathe([(0, .004), (R*.45, 0), (R*.55, .003), (R*.80, H*.35), (R*.97, H*.78), (R, H), (R*.965, H*1.02), (R*.90, H*.80), (R*.72, H*.38), (R*.40, H*.16), (0, H*.13)], 40); return b.obj(nm, M['bowl'], True)
    P['bowlB'] = bowl('bowlB', .125, .085); P['bowl2'] = bowl('bowl2', .105, .075); P['bowl3'] = bowl('bowl3', .110, .075); P['bowlC'] = bowl('bowlC', .150, .100)
    # ---- blue cloth seed pouch, tied shut (origin = loop on the peg)
    bg = simple('cloth', (.075, .20, .42), (.035, .11, .26), r=.95, sc=28, b=.012, sheen=.2)
    v, f, nn, r = mesh([ell((0, 0, -.200), (.070, .055, .078)), ell((.006, 0, -.232), (.078, .060, .052)), cap((0, 0, -.14), (0, 0, -.095), .034, .019), cap((0, 0, -.095), (0, 0, -.060), .017, .036, sq=(1, .75))], .003, .012); a = np.arctan2(v[:, 1], v[:, 0]); amp = .0045*np.exp(-((v[:, 2] + .085)/.045)**2); v[:, 0] += np.cos(a)*np.cos(a*9)*amp; v[:, 1] += np.sin(a)*np.cos(a*9)*amp
    P['pouch'] = add_obj('pouch', new_mesh('pouch', v, f, dict(rest=r), True), bg); b = MB(9); b.lash((0, 0, -.096), (0, 0, 1), .021, 4, .0045); b.tube([(.016, -.012, -.094), (.012, -.012, -.04), (.004, -.006, .008), (-.004, .008, .010), (-.012, -.008, -.04), (-.016, -.012, -.094)], .0038, 6); b.tube([(.004, -.024, -.096), (.012, -.034, -.12), (.010, -.050, -.150)], .0035, 6); b.tube([(-.002, -.024, -.096), (-.016, -.034, -.115), (-.020, -.050, -.138)], .0035, 6); P['cord'] = b.obj('cord', M['rope'], True); P['cord'].parent = P['pouch']
    # ---- woven fish trap (mouth at origin, body along -z ... tail)
    b = MB(10); L = .40; K = 18; rad = lambda u: .125 - .050*u**1.5 + .012*np.sin(u*3.1)
    for k in range(K):
        a = k/K*6.283; u = np.linspace(0, 1, 12); b.tube(np.stack([np.cos(a)*rad(u), np.sin(a)*rad(u), -u*L], 1), .0048, 5)
    for i in range(22):
        u = i/21; a = np.linspace(0, 6.2832, 73); r = rad(u) + .0062*np.cos(a*K/2*1 + np.pi*i)*(0 < i < 21); b.tube(np.stack([np.cos(a)*r, np.sin(a)*r, 0*a - u*L], 1), .0062 if 0 < i < 21 else .011, 5, rnd=None)
    P['trap'] = b.obj('trap', simple('wicker', (.40, .26, .125), (.16, .09, .04), sc=70), True)
    # ---- fish, nose toward -y
    s = [ell((0, 0, 0), (.026, .105, .040)), ell((0, -.045, 0), (.025, .055, .036)), cap((0, .08, 0), (0, .125, 0), .016, .010), *[cap((0, .120, 0), (0, .168, q*.036), .0065, .0045, sq=(.8, 2.2)) for q in (1, -1)], cap((0, -.01, .034), (0, .05, .050), .005, .0035), cap((0, -.015, -.034), (.0, .02, -.050), .005, .003)]
    v, f, nn, r = mesh(s, .003, .007); n = N('fish'); r_ = n.obj(); X = n.sep(r_); c = n.ramp(n.math('MULTIPLY_ADD', X[2], 11., .5), [(.08, (.66, .62, .54)), (.45, (.44, .47, .44)), (.8, (.085, .13, .105))]); sc = n.voro(n.vm('MULTIPLY', r_, (1, 1, 1.3)), 120); c = n.mix(n.math('MULTIPLY', n.step(sc, .3, .6), .35), c, (.03, .05, .06)); e = n.vm('LENGTH', n.vm('SUBTRACT', n.comb(0., X[1], X[2]), (0, -.082, .008))); c = n.mix(n.step(e, .0095, .0085), c, (.75, .62, .25)); c = n.mix(n.step(e, .0062, .0054), c, (.005, .005, .005))
    P['fish'] = add_obj('fish', new_mesh('fish', v, f, dict(rest=r), True, nn), n.out(n.pr(c, .25, n.bump(sc, .003), spec=.6, coat=.5)))
    # ---- table on log legs + spare bowls (left camp)
    b = MB(11); tx, ty, tz = TABLE; R = rz(-.25); 
    for i in range(3): b.plank(V(tx, ty, tz - .02) + R @ V(0, (i - 1)*.155, 0), (.148, .04, 1.05), R @ frame((1, 0, 0), (0, 0, 1)), .004)
    P['table'] = b.obj('table', M['pale'], bevel=.006); b = MB(12)
    for q in (-.36, .36): c = V(tx, ty, 0) + R @ V(q, 0, 0); b.tube([c + (0, 0, -.05), c + (0, 0, .2), c + (0, 0, tz - .04)], [.135, .125, .13], 12, jit=.05)
    b.obj('tlegs', M['bark'], True, bevel=.0)
    # ---- post with peg for the pouch
    x, y = POST; b = MB(13); b.tube([(x, y, -.1), (x + .01, y, .6), (x, y + .01, 1.42)], [.052, .048, .043], 10, jit=.07); d = unit((-.80, -.55, .22)); b.tube([V(x, y, PEGZ) , V(x, y, PEGZ) + d*.125], [.014, .011], 8); P['peg'] = V(x, y, PEGZ) + d*.095; b.obj('post', M['wood'], True); b = MB(14); b.lash((x, y, 1.26), (0, 0, 1), .053, 3); b.obj('pr', M['rope'], True)
    shelter(M); hideout(M, P); fire(M, P); return P

TABLE = (1.75, .52, .47); POST = (1.02, 1.02); PEGZ = 1.12
def shelter(M):
    """timber lean-to of frames 03/04: four lashed posts, plank wall, sloped shingle-plank roof"""
    o = V(-1.75, 3.0, 0); R = rz(.12); W = lambda *a: o + R @ V(a); b = MB(21); lg = MB(22); rp = MB(23); g = b.g
    post = {(-1, 1): 1.25, (1, 1): 1.95, (-1, -1): 1.30, (1, -1): 2.0}
    for (sx, sy), h in post.items(): p = W(sx*1.05, sy*.75, 0); lg.tube([p - (0, 0, .1), p + (.01, 0, h*.5), p + (0, .01, h + .08)], [.085, .078, .072], 9, jit=.07)
    for sx in (-1, 1): a = W(sx*1.05, -1.0, post[(sx, -1)] + .04); c = W(sx*1.05, 1.0, post[(sx, 1)] + .04); lg.tube([a, (a + c)/2, c], .072, 10, jit=.06); [rp.lash(W(sx*1.05, sy*.75, post[(sx, sy)] + .0), unit((.2, .6*sy, .8)), .105, 4, .013) for sy in (-1, 1)]
    for sy in (-1, 1): a = W(-1.2, sy*.75, 1.33); c = W(1.25, sy*.75, 2.12); lg.tube([a, c], .058, 9, jit=.05)
    n = 15
    for i in range(n):
        u = (i + .5)/n; y = -1.05 + 2.1*u; x0 = -1.42 + g.normal(0, .04); x1 = 1.45 + g.normal(0, .06); m = .15 + g.normal(0, .15); z = lambda x: 1.44 + (x + 1.05)*.352
        for a, c, dz in ((x0, m, 0), (m - .06, x1, .028)): b.beam(W(a, y, z(a) + dz + g.normal(0, .006)), W(c, y + g.normal(0, .008), z(c) + dz + g.normal(0, .01)), .138, .026, yh=(0, 0, 1))
    for i in range(7): z = .12 + i*.165; b.beam(W(-1.05 + g.normal(0, .02), .85, z), W(1.0 + g.normal(0, .05), .85, z + g.normal(0, .015)), .026, .148, yh=(0, 0, 1)); b.beam(W(-1.14, -.8, z), W(-1.14, .8, z + g.normal(0, .012)), .026, .148, yh=(0, 0, 1))
    lg2 = MB(24)
    for x, y, a, l, z in ((-3.35, 1.35, .1, .9, .085), (-3.35, 1.53, .1, .95, .085), (-3.35, 1.71, .1, .9, .085), (-3.33, 1.44, .1, .92, .235), (-3.33, 1.62, .1, .9, .235), (-3.6, 2.4, -.4, 1.0, .08)): d = V(np.cos(a), np.sin(a), 0)*l/2; lg2.tube([V(x, y, z) - d, V(x, y, z), V(x, y, z) + d], .083*g.uniform(.9, 1.1), 11, jit=.05)
    lg2.tube([(-5.9, 1.4, -.05), (-5.9, 1.4, .15), (-5.9, 1.4, .325)], .17, 12, jit=.04)
    b.obj('roof', M['wood'], bevel=.005); lg.obj('posts', M['wood'], True); rp.obj('lash', M['rope'], True); lg2.obj('logs', M['bark'], True)

FIRE = V(11.78, -4.25, 0); HUT = V(12.15, -2.55, 0)
def hideout(M, P):
    """pole frame draped with hides and leafy boughs, after frame 06"""
    o = HUT; R = rz(-.28); W = lambda *a: o + R @ V(a); lg = MB(31); rp = MB(32); g = lg.g; z0 = ground(*o[:2])
    top = [W(x, -.55, 1.52 + .10*np.sin(x*2)) for x in (-1.45, -.5, .5, 1.45)]; bk = [W(x, 1.0, .12) for x in (-1.5, -.5, .5, 1.5)]
    lg.tube([W(-1.75, -.55, 1.50), W(0, -.55, 1.56), W(1.75, -.55, 1.50)], [.05, .055, .045], 8, jit=.08)
    for x in (-1.5, 1.5):
        for q in (-.38, .22): a = W(x + q*.35, -.55 + q*1.0, -.08); c = W(x - q*.10, -.55 - q*.22, 1.72 + .1*q); lg.tube([a, (a + c)/2 + g.normal(0, .012, 3), c], [.048, .042, .034], 8, jit=.08)
        rp.lash(W(x, -.55, 1.51), (1, .1, .2), .075, 5, .012)
    for x in np.linspace(-1.35, 1.35, 7): a = W(x, -.72, 1.60 + g.normal(0, .03)); c = W(x + g.normal(0, .06), 1.05, .0); lg.tube([a, (a + c)/2 + (0, 0, .02), c], [.028, .034, .038], 7, jit=.08)
    lg.tube([W(-1.5, .3, .84), W(1.5, .28, .84)], .03, 7); lg.obj('hutpoles', M['wood'], True); rp.obj('hutrope', M['rope'], True)
    n = N('hide'); r = n.attr('rest'); f = n.noise(r, 3.2, 5); q = n.attr('rnd', 'Fac'); c = n.mix(f, (.105, .052, .026), (.27, .145, .075)); c = n.mix(n.math('MULTIPLY', q, .45), c, (.33, .20, .11)); g2 = n.noise(r, 60, 3); hm = n.out(n.mixs(.12, n.pr(c, .86, n.bump(n.math('ADD', f, n.math('MULTIPLY', g2, .3)), .03, .7), sheen=.15), n.translucent((.42, .20, .08)))); h = MB(33)
    def sheet(p00, p10, p01, p11, sag, seed):
        """ragged hide draped between four corners"""
        k = 22; r = np.random.default_rng(seed); ph = r.random(8)*6; vs = []; u, v = np.meshgrid(np.linspace(0, 1, k), np.linspace(0, 1, k), indexing='ij'); eu = .045*np.sin(v*11 + ph[0]) + .03*np.sin(v*23 + ph[1]); ev = .045*np.sin(u*10 + ph[2]) + .03*np.sin(u*21 + ph[3]); U = u + eu*(2*u - 1)*np.abs(2*u - 1)**3; Vv = v + ev*(2*v - 1)*np.abs(2*v - 1)**3
        X = ((1-U)*(1-Vv))[..., None]*V(p00) + (U*(1-Vv))[..., None]*V(p10) + ((1-U)*Vv)[..., None]*V(p01) + (U*Vv)[..., None]*V(p11); nr = unit(np.cross(V(p10) - V(p00), V(p01) - V(p00))); d = -sag*np.abs(np.sin(U*np.pi*3)) + .018*np.sin(U*17 + ph[4])*np.sin(Vv*9 + ph[5]); X = X + d[..., None]*nr*np.sign(nr[2] or 1); X = X.reshape(-1, 3); h.add(X, [(i*k+j, i*k+k+j, i*k+k+j+1, i*k+j+1) for i in range(k-1) for j in range(k-1)], X)
    sheet(W(-1.62, -.78, 1.64), W(-.35, -.80, 1.66), W(-1.70, 1.15, .02), W(-.38, 1.12, .03), .035, 1); sheet(W(-.55, -.76, 1.68), W(.78, -.80, 1.68), W(-.55, 1.14, .06), W(.72, 1.16, .05), .035, 2); sheet(W(.60, -.80, 1.65), W(1.72, -.74, 1.63), W(.55, 1.16, .02), W(1.75, 1.12, .03), .035, 3)
    sheet(W(-1.60, -.52, 1.46), W(-1.66, .75, .50), W(-1.66, -.60, .06), W(-1.70, .95, .03), .02, 4); sheet(W(1.60, -.52, 1.46), W(1.66, .75, .50), W(1.68, -.58, .06), W(1.70, .95, .03), .02, 5); sheet(W(-1.60, -.80, 1.62), W(-.62, -.84, 1.60), W(-1.42, -.80, .75), W(-.80, -.78, .42), .03, 6)
    ob = h.obj('hides', hm, True); s = ob.modifiers.new('s', 'SOLIDIFY'); s.thickness = .016
    lf = MB(34)
    for i in range(1500): u = g.uniform(-1.6, 1.6); v = abs(g.normal(0, .28)); c = W(u, -.72 + v, 1.70 - v*.80 + abs(g.normal(0, .05)) + .04); RR = frame(V(0, -.2, 1) + g.normal(0, .5, 3), g.normal(size=3)); s = g.uniform(.035, .065); lf.add(c + np.array([(0, -1, 0), (.5, 0, .12), (0, 1.1, -.1), (-.5, 0, .12)])*s @ RR.T, [(0, 1, 2, 3)])
    lf.obj('boughs', M['leaf']); b = MB(35); R2 = rz(-.35); c = V(13.25, -5.15, 0); b.plank(c + (0, 0, .36), (.30, .055, 1.25), R2 @ frame((1, 0, 0), (0, 0, 1)), .005)
    for x in (-.45, .45):
        for y in (-.09, .09): b.beam(c + R2 @ V(x*1.08, y*1.5, 0), c + R2 @ V(x, y, .34), .07, .07, yh=(0, 1, 0))
    b.obj('bench', M['pale'], bevel=.008); st = MB(36)
    for i in range(9): a = g.normal(-.5, .22); p = V(11.55, -5.75, .03 + .022*(i//3)) + (g.normal(0, .08), g.normal(0, .07), 0); d = V(np.cos(a), np.sin(a), 0)*g.uniform(.35, .5); st.tube([p - d, p + g.normal(0, .015, 3), p + d], [.022, .02, .013], 6, jit=.08)
    st.obj('sticks', M['bark'], True)
    # birch from frame 06
    bi = MB(37); L = MB(38); p = V(14.35, -2.3, 0); tr = [p - (0, 0, .1), p + (.05, 0, 1.2), p + (0, .05, 2.4), p + (.08, 0, 3.8)]; bi.tube(tr, [.12, .10, .08, .04], 9)
    for i in range(9): a = g.random()*6.28; q = p + (0, 0, 1.5 + i*.25); e = q + V(np.cos(a)*.95, np.sin(a)*.95, .65)*g.uniform(.6, 1); bi.tube([q, (q + e)/2 + (0, 0, -.04), e], [.03, .02, .008], 5); C = np.concatenate([e + g.normal(0, .27, (150, 3)), (q + e)/2 + g.normal(0, .22, (60, 3))]); [L.add(c + np.array([(0, -1, 0), (.55, 0, .1), (0, 1, 0), (-.55, 0, .1)])*.062 @ frame(g.normal(size=3) + (0, 0, .6), g.normal(size=3)).T, [(0, 1, 2, 3)]) for c in C]
    bi.obj('birch', M['birch'], True); L.obj('birchleaf', M['leaf'])

def fire(M, P):
    import env; g = np.random.default_rng(40); L = env.lib('hearth'); src = [o for o in bpy.data.collections['rock'].objects][:4]; a = np.arange(11)/11*6.283; pts = np.stack([FIRE[0] + np.cos(a)*.33, FIRE[1] + np.sin(a)*.33, 0*a + .045], 1); scatter('hearth', pts, np.column_stack([g.normal(0, .3, (11, 2)), a]), g.uniform(.085, .115, 11), bpy.data.collections['rock'], g.integers(0, 4, 11))
    b = MB(41)
    for i in range(7): t = i/7*6.283 + .3; b.tube([FIRE + (np.cos(t)*.25, np.sin(t)*.25, .03), FIRE + (np.cos(t)*.10, np.sin(t)*.10, .15), FIRE - (np.cos(t)*.04, np.sin(t)*.04, -.27)], [.032, .030, .024], 7, jit=.08)
    b.obj('firelogs', M['bark'], True); n = N('flame', False); u = n.attr('ext', 'Fac'); lw = n.n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; fc = n.math('SUBTRACT', 1., lw.outputs['Facing']); c = n.ramp(n.math('MULTIPLY_ADD', u, .85, n.math('MULTIPLY', lw.outputs['Facing'], .35)), [(0, (1, .60, .12)), (.45, (1, .27, .02)), (1, (.85, .07, .01))]); tr = n.n('ShaderNodeBsdfTransparent')
    P['flame'] = add_obj('flame', bpy.data.meshes.new('flame'), n.out(n.mixs(n.math('MULTIPLY', n.step(fc, .05, .45), n.step(u, 1.0, .45)), tr.outputs[0], n.emission(c, 1.7)))); P['flame'].visible_shadow = False
    l = bpy.data.lights.new('firel', 'POINT'); l.color = (1, .46, .14); l.shadow_soft_size = .12; P['firel'] = bpy.data.objects.new('firel', l); bpy.context.scene.collection.objects.link(P['firel']); P['firel'].location = tuple(FIRE + (0, 0, .34))
def flame(P, t):
    b = MB(1); g = np.random.default_rng(5)
    for i in range(8):
        a = i/8*6.283; r = .0 if i == 0 else .085; ph = g.random()*6; f = g.uniform(1.4, 2.2); H = (.50 if i == 0 else .32)*(1 + .18*np.sin(t*f*6.28 + ph) + .08*np.sin(t*17 + ph)); w = .085 if i == 0 else .058; z = np.linspace(0, 1, 10); sx = .05*np.sin(t*7.5 + ph - z*4.5)*z; sy = .04*np.sin(t*6.3 + ph*2 - z*4)*z; c = np.stack([FIRE[0] + np.cos(a)*r*(1 - z*.7) + sx, FIRE[1] + np.sin(a)*r*(1 - z*.7) + sy, .07 + z*H], 1); b.tube(c, w*np.sin(np.pi*np.clip(z*.80 + .20, 0, 1))**.8 + .001, 9, ext=z, caps=False)
    new_mesh('', np.concatenate(b.v), b.f, dict(rest=np.concatenate(b.r), rnd=np.concatenate(b.q), ext=np.concatenate(b.e)), True, me=P['flame'].data); P['firel'].data.energy = 26*(1 + .14*np.sin(t*21) + .10*np.sin(t*13.3 + 1) + .06*np.sin(t*37))
