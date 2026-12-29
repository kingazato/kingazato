"""Scene 03 / Day 90 / The Empty Crate.  renderAt(seconds) is a pure function of time."""
import bpy, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stage, env, props, cast, nodes
from sdf import *; from geo import *; from chars import wrist
from env import ground, ss
from props import CW, CD, CH, FIRE, HUT, TABLE
FPS, DUR = 30, 10.0; S = {}
def k(t, *ks):
    """smooth keyframes ((t, value), ...)"""
    if t <= ks[0][0]: return V(ks[0][1]) if hasattr(ks[0][1], '__len__') else ks[0][1]
    for (a, u), (b, v) in zip(ks[:-1], ks[1:]):
        if t <= b: x = (t - a)/(b - a); x = x*x*x*(x*(6*x - 15) + 10); return V(u)*(1 - x) + V(v)*x if hasattr(u, '__len__') else u*(1 - x) + v*x
    return V(ks[-1][1]) if hasattr(ks[-1][1], '__len__') else ks[-1][1]
def damp(t, t0, f, d): return 0. if t < t0 else np.exp(-(t - t0)*d)*np.sin((t - t0)*f)
def look(f, roll=0): f = unit(f); x = unit(np.cross((0, 0, 1), f)); return np.stack([x, -f, np.cross(f, x)], 1) @ ry(roll)
def aim(o, tgt, base, amt=1., roll=0): f = unit(V(tgt) - o)*amt + -base[:, 1]*(1 - amt); return look(f, roll)
def build():
    stage.setup(); M = env.materials(); env.build(M); P = props.build(M); S.update(M=M, P=P, C=cast.build(), stat=None); return S
def put(o, M): S['P'][o].matrix_world = mat4(M)
def blink(t, *ts): return max([np.exp(-((t - b)/.055)**2) for b in ts] + [0])

# ================================================================= left camp
def crate_at(t):
    tilt = k(t, (.35, 0), (1.05, .040), (1.50, .034), (1.80, 0)) + .006*damp(t, 1.80, 30, 9); return T((CW/2, 0, 0)) @ T(R=ry(tilt)) @ T((-CW/2, 0, .004))
def lid_at(t): a = k(t, (.18, 0), (.55, .28), (1.55, 1.96)) + .035*damp(t, 1.52, 19, 6); return T((0, CD/2 + .012, CH + .010), rx(-a))
def mira(t):
    C = S['C']['mira']; P = S['P']; K = crate_at(min(t, 2.99)); L = K @ lid_at(min(t, 2.99)); put('crate', K); put('lid', L); put('hinge', K @ T((0, CD/2 + .016, CH + .006)))
    u = k(t, (1.02, 0), (1.72, 1)); u = u*u if u < .5 else u; sw = 2.4*u + .12*damp(t, 1.72, 26, 8); put('husk', K @ T(V(-.16, -.05, .030)*(1 - u) + V(.255, .150, .030)*u, rz(-.9 + sw*.75)))
    fall = k(t, (2.02, 0), (2.75, 1)); br = .006*np.sin(t*2.1*1.6)
    if t < 3:
        yaw = np.pi/2 - .30; pel = V(-.665, -.13, .42) + V(.03*k(t, (.2, 0), (1.3, 1)), 0, -.05*fall); lean = .60 - .10*k(t, (.3, 0), (1.4, 1)) + .10*k(t, (1.3, 0), (1.9, 1)) + .10*fall
        Rp = rz(yaw) @ rx(.16); Rc = rz(yaw + .10*k(t, (.3, 0), (1.4, 1))) @ rx(lean + br) @ ry(.05)
        hp = pel + V(.2, 0, .55); tg = K @ np.append(k(t, (.1, (-.1, -.25, .42)), (.9, (-.05, -.05, .30)), (1.15, (-.02, 0, .05)), (1.75, (.25, .10, .05)), (2.9, (.16, -.42, .0))), 1); Rh = aim(hp, tg[:3], Rc, .74, .06*fall)
        e = K @ np.append((-CW/2 + .02, -CD/2 - .030, CH - .055), 1); hr = wrist(e[:3], K[:3, :3] @ V(1, -.05, .12), K[:3, :3] @ V(0, 1, 0), (0, -.016, .070)); g = L @ np.append((-CW/2 - .012, -.35, .004), 1); hl = wrist(g[:3], L[:3, :3] @ V(1, .18, .05), L[:3, :3] @ V(0, 0, 1), (0, -.022, .092))
        H = {'R': (hr, .25, .15, .15), 'L': (hl, .375, .1, .875)}; sh = .016 - .044*fall; lid = .50 - .12*fall; bw = .22 + .16*fall; gz = (.0, .16 + .10*fall)
    else:
        q = t - 3; yaw = np.pi/2 + .10; pel = V(-.735, -.02, .395); up = k(t, (2.75, 0), (3.45, 1)); dn = k(t, (4.35, 0), (5.2, 1)); Rp = rz(yaw) @ rx(.12); Rc = rz(yaw + .12*up) @ rx(.22 + .10*dn + br)
        sc = k(t, (2.75, (-.12, -.05, .62)), (3.45, (-.10, -.09, 1.04)), (4.35, (-.10, -.10, 1.03)), (5.2, (-.07, -.12, .80))); tw = k(t, (3.35, 0), (3.95, 1)); h = unit(V(-.52, -.42, -.62)); R0 = np.stack([unit(np.cross(h, (0, 0, 1))), h, np.cross(unit(np.cross(h, (0, 0, 1))), h)], 1); R0 = R0 @ ry(-.25 + .75*tw + .03*np.sin(t*5)); Ms = T(sc, R0); put('scoop', Ms); g = Ms @ np.append((0, .175, .026), 1)
        hr = wrist(g[:3], unit(np.cross(h, (0, 0, 1)))*-1*-1 + V(0, 0, .25), unit(V(.35, .9, .35)), (0, -.030, .080)); H = {'R': (hr, 1.25, .1, 1.)}
        e = K @ np.append((-CW/2 + .02, .06, CH + .010), 1); H['L'] = (wrist(e[:3], V(1, .1, -.25), V(0, 0, -1), (0, -.014, .06)), .375, .15, .25)
        hp = pel + V(.1, 0, .6); Rh = aim(hp, k(t, (3.0, (.0, -.05, .8)), (3.5, (.0, 0, 1.03)), (4.1, (0, 0, 1.03)), (4.6, (1.0, 1.0, 1.0)), (6, (1.0, 1.0, .95))), Rc, .85); sh = -.02 - .01*dn; lid, bw, gz = .42, .36, (0, .1)
    lid = lid*(1 - blink(t, .62, 1.95, 2.55)) - .30*blink(t, .62, 1.95, 2.55); f = {}
    for q, kk in ((1, 'L'), (-1, 'R')): f[kk] = (V(pel[0] - .02, pel[1], .072) + rz(yaw) @ V(q*.095, .10, 0), rz(yaw) @ rx(1.05))
    P['scoop'].hide_render = t < 3
    return C.pose(dict(pel=pel, Rp=Rp, Rc=Rc, Rh=Rh, hand=H, foot=f, shrug=sh, round=fall if t < 3 else .8, lid=lid, brow=bw, browup=.5 + .5*fall, gaze=gz, elbow={'L': rz(yaw) @ V(.7, .35, -.6), 'R': rz(yaw) @ (V(-.7, .35, -.6) if t < 3 else V(-.35, .1, -1))}, knee={q: rz(yaw) @ V(s*.18, -1, -.35) for s, q in ((1, 'L'), (-1, 'R'))}))
def companion(t):
    C = S['C']['ren2']; tx, ty, tz = TABLE; yaw = -.50; o = V(tx + .24, ty + .42, 0); stop = k(t, (3.75, 0), (4.05, 1)); a = k(t, (2.6, 0), (3.55, 1)); lift = np.sin(np.pi*np.clip((t - 2.6)/.95, 0, 1))*.06
    R = rz(yaw); Rp = R @ rx(.10); Rc = R @ rx(.42 - .20*stop + .008*np.sin(t*2.6)); W = lambda v: o + R @ V(v)
    b = W(k(t, (2.6, (.20, -.36, 0)), (3.55, (.10, -.36, 0)), (3.8, (.10, -.36, 0)), (4.6, (.09, -.33, 0)))); b[2] = tz + .115 + lift*.6 - .035*a*(1 - stop) + .012*stop; put('bowl3', T(b, rz(.4) @ rx(.10*stop)))
    H = {kk: (wrist(b + Rc[:, 0]*q*.100 + V(0, 0, .048), unit(-R[:, 1]*.75 + V(0, 0, -.12) - R[:, 0]*q*.35), -R[:, 0]*q + V(0, 0, .25), (0, -.020, .072)), .375, .1, .375) for q, kk in ((1, 'L'), (-1, 'R'))}
    hp = o + V(0, 0, 1.2); tg = k(t, (3.62, tuple(b)), (3.98, (-.1, -.05, 1.03)), (4.55, (-.1, -.05, 1.0)), (4.95, (.95, .95, 1.0))); Rh = aim(hp, tg, Rc, .85); bl = blink(t, 3.3, 4.3, 5.4)
    f = {kk: (W((q*.10, -.02 + .05*q, 0)) + V(0, 0, float(ground(*W((q*.10, 0, 0))[:2])) + .072), R @ rz(q*.22)) for q, kk in ((1, 'L'), (-1, 'R'))}
    return C.pose(dict(pel=W((0, .06, .71)), Rp=Rp, Rc=Rc, Rh=Rh, hand=H, foot=f, shrug=.01 - .02*stop, lid=.34*(1 - bl) - .3*bl, brow=.18 + .14*stop, browup=.6*stop, gaze=(0, .08)))
def capman():
    """seated on the log pile by the shelter, background continuity"""
    C = S['C']['cap']; yaw = .55; o = V(-5.9, 1.4, 0); R = rz(yaw); W = lambda v: o + R @ V(v); Rc = R @ rx(.38); H = {q: (wrist(W((s*.10, -.32, .47)), R @ V(-s*.6, -.7, -.4), R @ V(0, .1, -1)), .5, .1, .375) for s, q in ((1, 'L'), (-1, 'R'))}
    C.pose(dict(pel=W((0, 0, .40)), Rp=R @ rx(.05), Rc=Rc, Rh=R @ rx(.50), hand=H, foot={q: (W((s*.12, -.36, .072)), R @ rz(s*.2)) for s, q in ((1, 'L'), (-1, 'R'))}, lid=.30, brow=.3))
def table_set():
    tx, ty, tz = TABLE; R = rz(-.25); put('bowlB', T(V(tx, ty, tz + .001) + R @ V(-.27, -.06, 0))); put('bowl2', T(V(tx, ty, tz + .001) + R @ V(.02, -.10, 0), rz(1))); put('pouch', T(S['P']['peg'] + V(0, 0, -.003), rz(-.75)))

# ================================================================= right camp
B0 = V(9.78, -5.45, .68); GO = V(10.14, -5.42, 0)
def path(t):   # carrier pelvis position and heading
    p = k(t, (7.35, tuple(GO)), (7.36, tuple(GO))); s = np.clip(t - 7.65, 0, 9); d = 1.35*(s - .22*(1 - np.exp(-s/.22)))*.42; h = k(t, (7.35, 1.5*np.pi), (8.45, 2.20)); f = V(np.sin(2.20), -np.cos(2.20), 0); return p + f*d + V(.10, .02, 0)*ss(7.4, 8.1, t), h
def feet(t):
    out = {}; n = 7; T0, st = 7.42, .36
    for q, kk, i0 in ((1, 'L', 1), (-1, 'R', 0)):
        def tgt(tt): p, h = path(tt); return p + rz(h) @ V(q*.085, .0, 0), h + q*.14
        pos, yw = tgt(0); cur = (pos, yw, 0, 0.)
        for i in range(i0, n + 2, 2):
            a = T0 + i*st; b = a + st*.94
            if t < a: break
            nxt = tgt(b + st*.55); x = np.clip((t - a)/(b - a), 0, 1); e = x*x*(3 - 2*x); cur0 = pos, yw; pos, yw = nxt; cur = (cur0[0]*(1 - e) + nxt[0]*e, cur0[1]*(1 - e) + nxt[1]*e, np.sin(np.pi*x)*.062, (.55*np.sin(np.pi*min(1, x*1.6))*(x < .625) - .32*np.sin(np.pi*np.clip((x - .5)*2, 0, 1)))*min(1, np.linalg.norm(nxt[0] - cur0[0])/.25))
        p, h, up, pit = cur; out[kk] = (V(p[0], p[1], float(ground(p[0], p[1])) + .072 + up + abs(pit)*.03), rz(h) @ rx(pit))
    return out
def carrier(t):
    C = S['C']['carrier']; p, h = path(t); R = rz(h); w = ss(7.6, 8.1, t); ph = (t - 7.42)/.36*np.pi; hit = .012*damp(t, 6.93, 24, 7)
    pel = p + V(0, 0, .712 - .010*w*(1 - np.cos(2*ph))) + R @ V(.014*w*np.cos(ph), 0, 0); Rp = R @ rz(.10*w*np.cos(ph)) @ rx(.04); Rc = R @ rz(-.06*w*np.cos(ph)) @ rx(k(t, (6, .10), (6.9, .16), (7.5, .05), (10, .07)))
    c = R @ V(0, -.36 + .03*w, .68 + .05*w); b = p + c + V(0, 0, -.6*abs(hit) + .006*w*np.cos(2*ph)); Mb = T(b - V(0, 0, .05), R @ rx(.5*hit)); put('bowlC', Mb)
    H = {kk: (wrist(b + R @ V(q*.142, .0, .005), R @ unit(V(-q*.25, -.8, -.25)), R @ V(-q, 0, .35), (0, -.018, .068)), .25, .15, .25) for q, kk in ((1, 'L'), (-1, 'R'))}
    hp = p + V(0, 0, 1.25); tg = k(t, (6.6, tuple(B0 + (-.15, 0, .12))), (6.95, tuple(b)), (7.25, tuple(b)), (7.5, (8.95, -5.5, 1.25)), (7.75, (8.95, -5.3, 1.2)), (8.3, tuple(FIRE + (0, 0, .7))), (10, tuple(FIRE + (0, 0, .6)))); Rh = aim(hp, tg, R, .68); bl = blink(t, 6.97, 8.0, 9.1)
    C.pose(dict(pel=pel, Rp=Rp, Rc=Rc, Rh=Rh, hand=H, foot=feet(t), lid=.44*(1 - bl) - .3*bl, brow=.08, browup=.6*k(t, (6.8, 0), (7.1, 1)), gaze=(.22, .16), elbow={'L': R @ V(.8, .5, -.6), 'R': R @ V(-.8, .5, -.6)})); return Mb
def fisher(t, Mb):
    C = S['C']['fisher']; R = rz(np.pi/2 - .26); o = V(8.96, -5.47, 0); tip = k(t, (5.95, 0), (6.55, 1), (7.05, 1), (7.75, 0)) + .05*damp(t, 6.55, 22, 6); el = .10 - .74*tip; m = unit(V(np.cos(el), .03, np.sin(el)))
    mo = k(t, (5.95, (9.50, -5.45, .93)), (6.55, (9.575, -5.45, .895)), (7.05, (9.575, -5.45, .895)), (7.75, (9.46, -5.47, .90))); F = frame(m, (0, 0, 1)); Mt = T(mo, F); put('trap', Mt)
    def g(z, sd): c = mo + m*z; r = .125 - .050*(-z/.40)**1.5 + .012*np.sin(-z/.40*3.1) + .006; d = unit(np.cross((0, 0, 1), m))*sd; dn = unit(np.cross(d, m))*sd; dn = dn if dn[2] < 0 else -dn; dd = unit(d + dn*.55); return wrist(c + dd*r, unit(dn*.55 - d*.45 + m*.75), -dd, (0, -.013, .066))
    H = {'R': (g(-.13, -1), .5, .2, .25), 'L': (g(-.30, 1), .5, .2, .25)}; Rc = R @ rx(.06 + .14*tip); pel = o + V(.03*tip, 0, .715 - .012*tip); hp = pel + V(0, 0, .62); tg = k(t, (6.9, tuple(B0)), (7.35, (10.1, -5.4, 1.25)), (8.2, (10.3, -4.9, 1.2)), (10, (10.6, -4.1, 1.15))); bl = blink(t, 7.1, 8.7)
    C.pose(dict(pel=pel, Rp=R @ rx(.04), Rc=Rc, Rh=aim(hp, tg, Rc, .66), hand=H, foot={kk: (o + R @ V(q*.12, -.05*q, 0) + V(0, 0, float(ground(*(o + R @ V(q*.12, -.05*q, 0))[:2])) + .072), R @ rz(q*.28)) for q, kk in ((1, 'L'), (-1, 'R'))}, lid=.46*(1 - bl) - .3*bl, brow=.02, browup=.5*k(t, (7.1, 0), (7.5, 1)), gaze=(-.22, .08), elbow={'L': R @ V(.9, .3, -.5), 'R': R @ V(-.9, .3, -.5)}))
    # fish: slides down the tipped trap, falls ballistically, then rides in the bowl
    ex, ld = 6.74, 6.93; Rf0 = np.stack([unit(np.cross(-m, (0, 0, 1))), -m, np.cross(unit(np.cross(-m, (0, 0, 1))), -m)], 1); s = -.24 + .28*ss(6.36, ex, t)**1.4 if t < ex else .04; inside = mo + m*s - F[:, 1]*0 + V(0, 0, -.045*(1 - ss(6.5, ex, t)))
    rest = Mb @ T((.012, -.012, .056), rz(2.35) @ rx(-.30 - .10*damp(t, ld, 34, 5)) @ rz(.10*damp(t, ld, 40, 4)) @ ry(1.05))
    if t < ex: put('fish', T(inside, Rf0))
    elif t < ld:
        x = (t - ex)/(ld - ex); a = mo + m*.04; p = a + (rest[:3, 3] - a)*V(x, x, x*.35 + .65*x*x); from_ = mat4(T(p, Rf0)).to_quaternion(); q = from_.slerp(mat4(rest).to_quaternion(), x*x); M4 = q.to_matrix().to_4x4(); M4.translation = tuple(p); S['P']['fish'].matrix_world = M4
    else: put('fish', rest)

# ================================================================= cameras
def camB(t):
    e = k(t, (4.75, 0), (5.9, 1)); s = (t - 3)/3; p = V(-1.42, -1.02, 1.30) + V(.10, .06, .02)*s; l = k(t, (3.0, (.45, .33, .90)), (4.0, (.52, .42, .90)), (4.75, (.75, .62, .88)), (5.9, (1.52, .66, .80))); return p, l, 38 + 6*e
def camera(t):
    if t < 3:
        e = k(t, (.0, 0), (1.75, 1)); p = V(.78, -1.98, .92)*(1 - e) + V(.62, -1.72, 1.62)*e + V(-.03, .05, .01)*(t/3); l = V(-.20, .02, .58)*(1 - e) + V(-.20, .02, .50)*e; f = k(t, (.6, np.linalg.norm(p - (-.5, -.1, .85))), (1.6, np.linalg.norm(p - (0, 0, .35))), (2.1, np.linalg.norm(p - (-.05, 0, .4))), (2.7, np.linalg.norm(p - (-.38, -.05, .8)))); stage.cam(p, l, 28.5, f, 2.2)
    elif t < 6:
        p, l, L = camB(t); d = lambda q: float(np.dot(V(q) - p, unit(l - p))); stage.cam(p, l, L, k(t, (3.85, d((-.10, -.10, 1.03))), (4.25, d(S['P']['peg'])), (4.95, d(S['P']['peg'])), (5.45, 6.6)), 1.4)
    else:
        # match cut: bowl keeps the screen position and size it had on the last frame of the previous shot
        p, l, L = camB(6 - 1/FPS); c = S['P']['bowlB'].matrix_world.translation; RB = view(p, l); v = RB.T @ (V(tuple(c)) + (0, 0, .04) - p)*(.150/.125); d0 = unit(V(-.20, 1.0, -.30)); RC = view((0, 0, 0), d0); p0 = B0 + (0, 0, -.01) - RC @ v; l0 = p0 + d0*3.6
        e = k(t, (6.9, 0), (9.75, 1)); p1 = V(11.35, -10.15, 2.25); l1 = V(9.2, -3.1, .70); pp = p0*(1 - e) + p1*e; ll = l0*(1 - e) + l1*e; f = float(np.linalg.norm(pp - (B0 + (0, 0, 0))*(1 - e) - V(10.4, -4.4, .7)*e)); stage.cam(pp, ll, L*(1 - e) + 26.5*e, f, 2.0*(1 - e) + 8*e)
def view(p, l): f = unit(V(l) - V(p)); x = unit(np.cross(f, (0, 0, 1))); return np.stack([x, np.cross(x, f), -f], 1)

def renderAt(seconds, path=None):
    """Sets every object, light and camera for one time value; same value -> same frame."""
    t = float(np.clip(seconds, 0, DUR)); C, P = S['C'], S['P']; left = t < 6
    for o in nodes.TIME: o.outputs[0].default_value = t
    for n in ('fisher', 'carrier'): C[n].show(not left)
    for n in ('trap', 'fish', 'bowlC', 'flame', 'firel'): P[n].hide_render = left
    table_set(); info = {}
    if left or S['stat'] != 'late': 
        if S['stat'] is None: capman()
        info['mira'] = mira(min(t, 5.99)); info['comp'] = companion(min(t, 5.99)); S['stat'] = 'early' if left else 'late'
    if not left: fisher(t, carrier(t)); props.flame(P, t); info['carrier'] = C['carrier'].info; info['fisher'] = C['fisher'].info
    camera(t); S['info'] = info
    if path: stage.shot(path)
    return info
