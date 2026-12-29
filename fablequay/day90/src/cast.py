"""The five adults of the insert. Mira + companion + cap man (left bank), fisher + carrier (right bank)."""
from chars import *
def build():
    lash = N('lash'); lash = lash.out(lash.pr((.018, .012, .010), .5))
    def simple(nm, c, r=.8): n = N(nm); return n.out(n.pr(n.mix(n.noise(n.attr('rest'), 60, 3), c, V(c)*.6), r, n.bump(n.noise(n.attr('rest'), 260), .003)))
    def bootm(nm, c): n = N(nm); r = n.attr('rest'); return n.out(n.pr(n.mix(1., n.mix(n.noise(r, 22, 3), c, V(c)*.55), n.attr('col'), 'MULTIPLY'), .75, n.bump(n.noise(r, 60, 2), .003)))
    bt, lc = bootm('boot', (.115, .062, .036)), simple('lace', (.34, .25, .16)); B1, B2 = (.020, .092, .225), (.032, .135, .315); D1, D2 = (.016, .075, .175), (.024, .11, .245)
    pt = pants('jeans', (.020, .040, .078), (.034, .064, .118)); hatm = simple('hat', (.022, .105, .24)); sk1, sk2, sk3 = skin('skinA', (.62, .36, .235)), skin('skinB', (.42, .225, .135)), skin('skinC', (.55, .31, .20)); 
    C = {}
    mk = lambda jk, sk, hr, ir: dict(top=jk, legs=pt, skin=sk, hair=hr, eye=eyem(ir), lash=lash, boot=bt, lace=lc, hat=hatm)
    C['mira'] = Char('mira', dict(mats=mk(cloth('jk_mira', B1, B2), sk1, hairm('hr_mira', (.020, .013, .010), (.085, .056, .040)), (.17, .15, .055)), fem=1, wide=.90, nose=.82, hair='bob', seed=3, frown=.011, browth=1.0, sad=.18, res=.0065))
    C['ren2'] = Char('comp', dict(mats=mk(cloth('jk_comp', D1, D2, 'puffer'), sk3, hairm('hr_comp', (.016, .010, .008), (.055, .034, .024)), (.10, .055, .025)), wide=1.04, bulk=1.08, hood=1, hair='short', seed=5, stubble=1, frown=.006, browth=1.3, sad=.12, jaw=1.06, nose=1.15))
    C['cap'] = Char('capman', dict(mats=mk(cloth('jk_cap', B1, D2), sk1, hairm('hr_cap', (.030, .017, .010), (.10, .058, .035)), (.10, .06, .03)), wide=1.02, hair='short', seed=8, hat='cap', frown=.009, browth=1.2, sad=.15, res=.011))
    cs1, cs2 = skin('skinD', (.43, .215, .125)), skin('skinE', (.48, .25, .15)); fb = bootm('furboot', (.145, .078, .042)); rp = simple('sinew', (.30, .19, .10))
    mc = lambda tn, fr, sk, hr: dict(tunic=tn, fur=fr, skin=sk, hair=hr, eye=eyem((.10, .05, .02)), lash=lash, boot=fb, lace=rp)
    C['fisher'] = Char('fisher', dict(cave=1, mats=mc(hide('hide1', (.090, .046, .022), (.20, .115, .058)), fur('fur1', (.075, .040, .020), (.235, .14, .072)), cs1, hairm('hr_f', (.030, .016, .009), (.115, .062, .032))), wide=1.12, hair='wild', beard=1, seed=11, brow=1, jaw=1.12, nose=1.4, browth=1.7, sad=.03, frown=-.002, furlen=.062))
    C['carrier'] = Char('carrier', dict(cave=1, fem=1, mats=mc(hide('hide2', (.36, .215, .095), (.47, .30, .145), True), fur('fur2', (.24, .135, .058), (.44, .28, .13)), cs2, hairm('hr_c', (.022, .012, .007), (.085, .045, .024))), wide=.95, hair='wildf', seed=14, brow=.35, nose=1.15, browth=1.2, sad=.06, frown=-.004, furlen=.028, nfur=7000))
    return C
def rest_pose(x=0, y=0, yaw=0):
    R = rz(yaw); W = lambda v: V(x, y, 0) + R @ V(v)
    H = {k: (wrist(W((q*.24, -.05, .56)), R @ V(0, -.05, -1), R @ V(-q, 0, 0)), .55, .12, .4) for q, k in ((1, 'L'), (-1, 'R'))}
    return dict(pel=W((0, 0, .72)), Rp=R, Rc=R, Rh=R, hand=H, foot={k: (W((q*.085, .01, .07)), R @ rz(q*.15)) for q, k in ((1, 'L'), (-1, 'R'))})
