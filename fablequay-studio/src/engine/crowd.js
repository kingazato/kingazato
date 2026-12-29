// Up to 200 fully articulated characters (two-bone limbs, face, props) drawn with instancing.
import { THREE, mat, inst, paint, at, merge, box, cyl, ico, cone, beam, hash, lerp, clamp, smooth } from './core.js';
import { groundY } from './world.js';
const { sin, cos, abs, max, min, PI } = Math;
// ---------- poses: every action is a function of phase, returns joint angles (radians, + = forward) ----------
const Z = { y: 0, pitch: 0, roll: 0, lean: 0, twist: 0, side: 0, hx: 0, hy: 0, hz: 0, lax: 0, laz: .12, lel: .15, rax: 0, raz: .12, rel: .15, llx: 0, llk: 0, llz: .04, rlx: 0, rlk: 0, rlz: .04, wide: 0, brow: 0, open: 0, smile: .5, gx: 0, ground: 1 };
const P = o => ({ ...Z, ...o });
export const blend = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const r = {}; for (const i in Z) r[i] = a[i] + (b[i] - a[i]) * k; return r; };
const pulse = (p, a) => max(0, sin(p)) ** a;
export const A = {
  idle: (t, s = 0) => P({ lean: .02 + sin(t * 1.6 + s) * .015, hx: sin(t * .9 + s * 3) * .06, hy: sin(t * .5 + s * 7) * .35, lax: sin(t * 1.1 + s) * .05, rax: -sin(t * 1.3 + s) * .05, side: sin(t * .6 + s) * .04, gx: sin(t * .5 + s * 7) }),
  walk: (d, s = 0, k = 1) => { const p = d * 3.5; return P({ llx: sin(p) * .55 * k, rlx: -sin(p) * .55 * k, llk: pulse(p + 1.9, 1) * .85 * k + .05, rlk: pulse(p + 1.9 + PI, 1) * .85 * k + .05, lax: -sin(p) * .6 * k, rax: sin(p) * .6 * k, lel: .3 + .15 * sin(p + PI), rel: .3 + .15 * sin(p), twist: -sin(p) * .12, side: sin(p) * .035, lean: .06, hy: sin(p) * .06, hx: abs(cos(p)) * .04 }); },
  run: (d, s = 0) => { const p = d * 2.1 + s; return P({ y: abs(sin(p + .5)) * .13, llx: sin(p) * .95 + .15, rlx: -sin(p) * .95 + .15, llk: pulse(p + 2.1, 1) * 1.7 + .15, rlk: pulse(p + 2.1 + PI, 1) * 1.7 + .15, lax: -sin(p) * 1.0, rax: sin(p) * 1.0, lel: 1.45, rel: 1.45, lean: .3, twist: -sin(p) * .22, hx: -.2, open: .5, smile: 0, brow: -.3, wide: .3 }); },
  charge: (d, s = 0) => ({ ...A.run(d, s), rax: 2.5 + sin(d * 2.1) * .12, rel: .9, raz: .25, open: 1, brow: -.8 }),       // running with raised spear
  throw: k => { const w = smooth(0, .45, k), r = smooth(.45, .6, k); return P({ rax: lerp(lerp(.5, 3.3, w), .7, r), rel: lerp(lerp(.4, 1.5, w), .1, r), twist: lerp(-.6 * w, .55, r), lax: lerp(1.2 * w, -.4, r), lean: lerp(-.15 * w, .4, r), rlx: -.45, llx: .5, llk: .35, open: r, brow: -.8, smile: 0 }); },
  chop: (t, s = 0) => { const p = (t * .85 + s) % 1, u = smooth(0, .5, p) * (1 - smooth(.55, .68, p)), h = smooth(.55, .68, p) * (1 - smooth(.8, 1, p)); return P({ rax: .7 + u * 2.1 - h * .1, lax: .7 + u * 2.1 - h * .1, laz: -.32, raz: -.32, rel: .5 + u * .6, lel: .5 + u * .6, lean: -.12 * u + .5 * h + .08, twist: .25 * u - .12 * h, llx: .3, llk: .3 + h * .2, rlx: -.25, rlk: .15 + h * .2, brow: -.5, smile: 0, open: h * .5 }); },
  scythe: (t, s = 0) => { const p = sin(t * 2.4 + s * 6); return P({ rax: .75, lax: .8, laz: -.2 + p * .15, raz: .1 - p * .15, rel: .35, lel: .5, lean: .4, twist: p * .65, llx: .28, rlx: -.22, llk: .35, rlk: .25, hx: .15, hy: -p * .35, smile: .7 }); },
  dig: (t, s = 0) => { const p = (t * .7 + s) % 1, h = smooth(.3, .45, p) * (1 - smooth(.6, .9, p)); return P({ rax: .9 - h * .3, lax: 1.0 - h * .25, laz: -.25, raz: -.15, rel: .7 - h * .5, lel: .5 - h * .4, lean: .32 + h * .35, llx: .5 * h + .15, llk: .7 * h + .1, rlx: -.25, rlk: .2, hx: .1, smile: .2 }); },
  carry: (d, s = 0) => ({ ...A.walk(d, s, .75), lax: .85, rax: .85, lel: .95, rel: .95, laz: -.02, raz: -.02, lean: -.08, twist: 0 }),
  shoulder: (d, s = 0) => ({ ...A.walk(d, s, .8), rax: .5, rel: 2.2, raz: .5, side: -.08, lean: .1 }),
  surprise: k => { const u = smooth(0, .22, k), hop = pulse(clamp(k / .35) * PI, 1); return P({ y: hop * .22, lax: .9 * u, rax: .9 * u, laz: .55 * u, raz: .55 * u, lel: 1.9 * u, rel: 1.9 * u, lean: -.18 * u, hx: -.12 * u, wide: u, open: u, brow: u, smile: 0, llz: .14 * u, rlz: .14 * u }); },
  phone: (t, k = 1) => P({ rax: lerp(1.0, 2.75, k), rel: lerp(1.4, .12, k), raz: .2 + sin(t * 1.7) * .22 * k, lax: .1, laz: .3, lel: .9, lean: -.08 * k, hx: lerp(.4, -.5, k), hy: -.15 + sin(t * 1.7) * .12, twist: sin(t * 1.7) * .15, brow: .45, smile: 0, open: .25 * k, gx: -.4 }),
  sit: (t, s = 0) => P({ ground: 0, y: .3, llx: 1.35, rlx: 1.42, llk: 1.5, rlk: 1.35, llz: .22, rlz: .22, lean: .12 + sin(t * 1.3 + s) * .03, lax: .75 + sin(t * .9 + s * 5) * .15, rax: .8, lel: .7, rel: .9 + sin(t * 1.7 + s * 3) * .2, hy: sin(t * .45 + s * 9) * .5, hx: .05, smile: .8 }),
  shiver: (t, s = 0) => P({ ground: 0, y: .3, llx: 1.6, rlx: 1.62, llk: 2.2, rlk: 2.2, lean: .42, lax: .95, rax: .95, laz: -.45, raz: -.45, lel: 1.35, rel: 1.35, side: sin(t * 41 + s * 9) * .02, hx: .2, hz: sin(t * 37 + s * 5) * .025, brow: .7, smile: -.6, open: .15 + .15 * sin(t * 30 + s) }),
  kneel: (t, s = 0) => P({ ground: 0, y: .42, llx: 1.4, llk: 1.75, rlx: -.12, rlk: 1.5, lean: .45 + sin(t * 1.8 + s) * .07, lax: 1.0, rax: 1.05 + sin(t * 2.3 + s) * .2, lel: .45, rel: .5, hx: .3, smile: 0 }),
  despair: (t, s = 0) => P({ ground: 0, y: .36, llx: -.1, llk: 1.6, rlx: -.05, rlk: 1.65, lean: .5, lax: 2.0, rax: 2.0, laz: .1, raz: .1, lel: 2.35, rel: 2.35, hx: .5, hz: sin(t * .9) * .05, brow: 1, smile: -1 }),
  sick: (t, s = 0) => P({ ground: 0, y: .17, pitch: -PI / 2, lax: .15, rax: .5 + sin(t * .8 + s) * .1, rel: 1.6, laz: .3, llx: .1, rlx: .3, rlk: .5, hy: sin(t * .7 + s * 4) * .45, brow: .9, smile: -.8, open: .2 + .2 * sin(t * 1.3 + s), lean: sin(t * 2 + s) * .03 }),
  tend: (t, s = 0) => ({ ...A.kneel(t, s), rax: 1.1 + sin(t * 1.4 + s) * .15, lax: .8, lel: .5, brow: .5 }),
  cheer: (t, s = 0) => { const p = t * 7 + s * 6; return P({ y: pulse(p, 1) * .24, lax: 2.7 + sin(p) * .25, rax: 2.7 - sin(p) * .25, laz: .35, raz: .35, lel: .3, rel: .3, llk: pulse(p, 1) * .5, rlk: pulse(p, 1) * .5, llx: pulse(p, 1) * .25, rlx: pulse(p, 1) * .25, open: .8, smile: 1, hx: -.15, brow: .5 }); },
  point: (t, s = 0) => P({ rax: 1.5, raz: -.05, rel: .05, twist: .25, lax: .3, laz: .5, lel: 1.7, hx: -.05, open: .4 + .3 * sin(t * 11 + s), brow: -.2, llz: .1, rlz: .1 }),
  talk: (t, s = 0) => P({ rax: .9 + sin(t * 3.1 + s) * .3, rel: 1.2 + sin(t * 4.3 + s) * .3, lax: .5 + sin(t * 2.3 + s * 2) * .25, lel: 1.1, raz: .25, hx: sin(t * 3.7 + s) * .08, open: max(0, sin(t * 12 + s)) * .6, smile: .6, brow: sin(t * 1.3 + s) * .4, side: sin(t + s) * .04 }),
  give: (t, k = 1) => P({ rax: 1.35 * k, lax: 1.35 * k, laz: -.05, raz: -.05, rel: .25, lel: .25, lean: .16 * k, llx: .2, rlx: -.15, hx: .06, smile: 1 }),
  highfive: k => { const u = smooth(0, .5, k); return P({ rax: 2.55 * u, rel: .5 * (1 - u * .8), raz: .05, lean: .1 * u, twist: .3 * u, llx: .3 * u, rlx: -.3 * u, smile: 1, open: .7 * u, brow: .6, lax: -.3 * u }); },
  brace: t => P({ rax: 1.1, rel: 1.2, raz: .15, lax: .6, lel: 1.0, laz: .35, lean: .18, hx: -.12, llx: .42, llk: .3, rlx: -.35, rlk: .1, brow: -1, smile: -.6, side: sin(t * 1.5) * .02, llz: .1, rlz: .1 }),
};
// ---------- looks ----------
const SKIN = ['#ffd2ab', '#eeb083', '#d08a5a', '#a8683f', '#8a5334', '#f8c39a'], HAIR = ['#2a1c17', '#4a2d1c', '#7b4a26', '#b8894a', '#1b1a22', '#7c3f24', '#8d8580'];
const TOPS = ['#2f7fd1', '#f2a032', '#2ba39a', '#e2574c', '#f0ead8', '#7a62c9', '#5aa84e', '#ef7fa0'], PANTS = ['#2f3e58', '#4d5a66', '#6b5a48', '#28303c'], FURS = ['#b5733f', '#8b5a36', '#d3a566', '#6f655f', '#c9c0ae', '#a8552f'];
const W = '#ffffff';
const parts = {
  torsoM: () => merge([cyl(W, .2, .235, .46, 8, 0, .25, 0, 0, .39, 0, 1.12, 1, .82), cyl(W, .13, .22, .1, 8, 0, .5, 0, 0, .39, 0, 1.1, 1, .8), box('#4b4f58', .03, .44, .02, 0, .26, .185), cyl('#d9d9e0', .235, .24, .05, 8, 0, .03, 0, 0, .39, 0, 1.12, 1, .82), box('#d9d9e0', .2, .02, .02, 0, .13, .2)]),
  vestM: () => merge([cyl(W, .23, .25, .13, 8, 0, .1, 0, 0, .39, 0, 1.14, 1, .9), cyl(W, .25, .25, .13, 8, 0, .24, 0, 0, .39, 0, 1.14, 1, .9), cyl(W, .22, .25, .13, 8, 0, .38, 0, 0, .39, 0, 1.12, 1, .9), cyl('#f4f0e6', .12, .17, .12, 8, 0, .49, 0), box('#ffe08a', .035, .42, .03, 0, .25, .215)]),
  torsoC: () => merge([cyl(W, .22, .25, .44, 8, 0, .24, 0, 0, .39, 0, 1.18, 1, .85), ...[...Array(8)].map((_, i) => cone(W, .1, .2, 4, sin(i * .785) * .21, -.03, cos(i * .785) * .16, PI)), ...[...Array(7)].map((_, i) => cone('#d9cbb0', .08, .16, 4, sin(i * .5 - 1.5) * .22, .47, cos(i * .5 - 1.5) * .14, 2.6)), ...[-2, -1, 0, 1, 2].map(i => cone('#f7efdc', .024, .09, 4, i * .055, .36 + abs(i) * .025, .2, PI)), box('#5a3a24', .1, .5, .03, .06, .25, .195, 0, 0, .5)]),
  hipM: () => merge([cyl(W, .2, .19, .17, 8, 0, 0, 0, 0, .39, 0, 1.1, 1, .85), cyl('#3a2a20', .205, .205, .04, 8, 0, .08, 0, 0, .39, 0, 1.12, 1, .88)]),
  hipC: () => merge([cyl(W, .2, .25, .24, 8, 0, -.03, 0, 0, .39, 0, 1.12, 1, .9), ...[...Array(8)].map((_, i) => cone(W, .09, .16, 4, sin(i * .785) * .23, -.18, cos(i * .785) * .19, PI))]),
  head: () => merge([at(paint(new THREE.IcosahedronGeometry(.25, 2), W), 0, .02, 0, 0, 0, 0, .96, 1.02, .94), at(paint(new THREE.IcosahedronGeometry(.17, 1), W), 0, -.13, .05, 0, 0, 0, 1.05, .75, 1), ico('#f0d8cc', .042, 1, 0, -.035, .245, 0, 0, 0, .85, 1, 1), ico('#e8d0c4', .06, 1, .235, -.02, 0, 0, 0, 0, .5, 1, .8), ico('#e8d0c4', .06, 1, -.235, -.02, 0, 0, 0, 0, .5, 1, .8), cyl('#e2ccc0', .08, .09, .12, 7, 0, -.25, 0)]),
  eye: () => merge([.092, -.092].map(x => at(paint(new THREE.SphereGeometry(.052, 9, 7), '#fffdf8'), x, .04, .207, 0, 0, 0, .9, 1.05, .5))),
  pupil: () => merge([.092, -.092].flatMap(x => [at(paint(new THREE.SphereGeometry(.03, 8, 6), '#1d1512'), x, .038, .229, 0, 0, 0, .95, 1.15, .4), box(W, .012, .012, .008, x + .01, .052, .242)])),
  browL: () => box(W, .1, .026, .03, 0, 0, 0), smile: () => { const l = []; for (let i = 0; i < 6; i++) { const f = a => [sin(a) * .07, -cos(a) * .05 + .04, 0]; l.push(beam('#5b201c', f(-1 + i / 3), f(-1 + (i + 1) / 3), .012, .012, 4)); } return merge(l); },
  mouth: () => merge([at(paint(new THREE.SphereGeometry(.055, 9, 6), '#4a1613'), 0, 0, 0, 0, 0, 0, 1, 1, .3), at(paint(new THREE.SphereGeometry(.035, 8, 5), '#e0605a'), 0, -.022, .009, 0, 0, 0, 1, .6, .3)]),
  hShort: () => merge([ico(W, .262, 1, 0, .07, -.03, 0, 0, 0, 1, .92, 1), box(W, .3, .08, .1, .02, .235, .16, -.35, 0, .1), box(W, .14, .07, .09, -.1, .26, .16, -.3, .2, -.2)]),
  hBun: () => merge([ico(W, .265, 1, 0, .06, -.035, 0, 0, 0, 1.02, .98, 1), ico(W, .12, 1, 0, .31, -.1), box(W, .07, .28, .1, .22, -.06, .03), box(W, .07, .28, .1, -.22, -.06, .03), box(W, .22, .07, .07, -.08, .21, .185, -.3, 0, .25)]),
  hBeanie: () => merge([cyl(W, .16, .268, .2, 9, 0, .2, 0), cyl('#e9e4d8', .272, .272, .08, 9, 0, .1, 0), ico('#e9e4d8', .07, 1, 0, .33, 0)]),
  hWild: () => merge([ico(W, .28, 1, 0, .08, -.04), ...[...Array(13)].map((_, i) => { const a = i * 2.4, r = .12 + (i % 4) * .05; return cone(W, .09, .24, 4, sin(a) * r * 1.2, .31 - (i % 4) * .045, cos(a) * r - .06, cos(a) * .9, 0, -sin(a) * .9); }), box(W, .1, .34, .1, .23, -.1, -.03, 0, 0, .12), box(W, .1, .34, .1, -.23, -.1, -.03, 0, 0, -.12), box(W, .3, .36, .1, 0, -.1, -.2)]),
  beard: () => merge([ico(W, .17, 1, 0, -.2, .11, 0, 0, 0, 1.15, .9, .8), ...[-2, -1, 0, 1, 2].map(i => cone(W, .06, .18, 4, i * .06, -.32 + abs(i) * .035, .13, PI)), box(W, .07, .14, .1, .2, -.1, .07), box(W, .07, .14, .1, -.2, -.1, .07), box(W, .13, .03, .03, 0, -.085, .245)]),
  glasses: () => merge([.092, -.092].flatMap(x => [at(paint(new THREE.TorusGeometry(.062, .011, 4, 10), '#23262c'), x, .04, .236)]).concat([box('#23262c', .06, .014, .014, 0, .045, .245), box('#23262c', .012, .014, .24, .16, .05, .12), box('#23262c', .012, .014, .24, -.16, .05, .12)])),
  bone: () => merge([beam('#f7efdc', [-.17, .28, .04], [.17, .33, .04], .025), ico('#f7efdc', .045, 0, .19, .36, .04), ico('#f7efdc', .045, 0, .2, .31, .04), ico('#f7efdc', .045, 0, -.19, .3, .04), ico('#f7efdc', .045, 0, -.2, .25, .04)]),
  pack: () => merge([box('#e2574c', .32, .4, .18, 0, .28, -.27), box('#b63c34', .26, .16, .08, 0, .2, -.39), cyl('#3f7a86', .08, .08, .38, 7, 0, .52, -.27, 0, 0, PI / 2)]),
  upArm: () => merge([cyl(W, .068, .06, .27, 6, 0, -.12, 0), ico(W, .076, 1)]), foArm: () => merge([cyl(W, .058, .047, .24, 6, 0, -.11, 0), ico(W, .058, 1)]),
  hand: () => merge([ico(W, .062, 1, 0, -.27, .005, 0, 0, 0, .85, 1.1, 1), box(W, .025, .06, .03, .03, -.25, .05, .3)]),
  thigh: () => merge([cyl(W, .098, .08, .36, 7, 0, -.17, 0), ico(W, .098, 1)]), shin: () => merge([cyl(W, .078, .062, .3, 7, 0, -.15, 0), ico(W, .08, 1)]),
  boot: () => merge([box(W, .13, .1, .25, 0, -.33, .045), box('#2d2622', .14, .035, .27, 0, -.385, .045), cyl(W, .075, .08, .1, 7, 0, -.26, 0)]),
};
const IT = {
  spear: () => merge([beam('#7a5230', [0, -.25, -.95], [0, -.25, .95], .022), cone('#a9b2bd', .05, .24, 4, 0, -.25, 1.05, PI / 2), cyl('#c2452f', .032, .032, .1, 6, 0, -.25, .88, PI / 2)]),
  axe: () => merge([beam('#8c5c36', [0, -.25, -.2], [0, -.25, .62], .024), box('#b9c2cc', .05, .24, .15, 0, -.34, .55), box('#e2574c', .06, .08, .16, 0, -.21, .55)]),
  scythe: () => merge([beam('#8c5c36', [0, -.1, -.3], [0, -.45, 1.0], .022), ...[0, 1, 2, 3].map(i => box('#cfd7de', .2, .02, .09 - i * .014, .08 + i * .15, -.47 + i * .01, 1.0 - i * i * .025, 0, i * .22))]),
  spade: () => merge([beam('#8c5c36', [0, 0, -.2], [0, -.5, .7], .022), box('#aab4be', .2, .02, .28, 0, -.58, .84, .5)]),
  phone: () => merge([box('#20242b', .1, .2, .02, 0, -.36, .03), box('#6fd3ff', .085, .17, .006, 0, -.36, .044), box('#ff5a4f', .05, .05, .004, 0, -.35, .049)]),
  torch: () => merge([beam('#6b4a2e', [0, -.25, -.15], [0, -.25, .5], .028), cyl('#3a2a20', .05, .05, .14, 6, 0, -.25, .5, PI / 2)]),
  crate: () => merge([box('#e4dccb', .6, .42, .42, 0, .3, .46), box('#3a78b8', .63, .06, .45, 0, .46, .46), box('#3a78b8', .63, .06, .45, 0, .14, .46)]),
  sheaf: () => merge([...[...Array(11)].map((_, i) => beam('#e0b34a', [-.42, .26 + hash(i) * .16, .36 + hash(i, 2) * .18], [.38, .24 + hash(i, 3) * .2, .32 + hash(i, 4) * .24], .022, .016, 4)), ...[...Array(9)].map((_, i) => cone('#f3ca5e', .05, .26, 4, .5, .22 + hash(i, 3) * .24, .3 + hash(i, 4) * .28, 0, 0, -PI / 2)), cyl('#8a4a2a', .14, .14, .05, 7, -.03, .34, .45, 0, 0, PI / 2)]),
  log: () => merge([cyl('#7a5638', .14, .15, 1.9, 8, -.24, .62, .05, PI / 2), cyl('#e3bd85', .125, .125, .02, 8, -.24, .62, 1.01, PI / 2), cyl('#e3bd85', .125, .125, .02, 8, -.24, .62, -.91, PI / 2)]),
  bucket: () => merge([cyl('#9aa6b0', .15, .12, .26, 8, 0, -.5, 0), cyl('#7fd0e8', .135, .135, .02, 8, 0, -.38, 0), beam('#4d565e', [-.14, -.38, 0], [0, -.26, 0], .01), beam('#4d565e', [.14, -.38, 0], [0, -.26, 0], .01)]),
  meat: () => merge([ico('#b8523c', .2, 1, 0, .36, .46, 0, 0, 0, 1.4, 1, 1), beam('#f7efdc', [-.5, .36, .46], [.5, .36, .46], .035), ico('#f7efdc', .055, 0, .5, .36, .46), ico('#f7efdc', .055, 0, -.5, .36, .46)]),
  bowl: () => merge([cyl('#a8764a', .16, .09, .1, 8, 0, .3, .5), cyl('#f0d9a0', .14, .14, .02, 8, 0, .35, .5)]),
  bread: () => merge([ico('#d9943f', .19, 1, 0, .34, .47, 0, 0, 0, 1.4, .75, .9), ...[-1, 0, 1].map(i => box('#f3cf8a', .035, .02, .2, i * .12, .475, .47))]),
};
const HANDHELD = new Set(['spear', 'axe', 'scythe', 'spade', 'phone', 'torch', 'bucket']);
const m4 = () => new THREE.Matrix4(), eu = new THREE.Euler(), qq = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), tmp = m4();
const trs = (o, x, y, z, rx, ry, rz, s = 1, sy = s, sz = s) => o.compose(v1.set(x, y, z), qq.setFromEuler(eu.set(rx, ry, rz)), v2.set(s, sy, sz));
export class Crowd {
  constructor(world, max = 210) {
    this.w = world; this.max = max; this.im = {}; const m = mat({ snow: .18, rough: .85 }), mi = mat({ snow: .2 }), f = mat({ snow: 0, rough: .5 });
    const two = new Set(['upArm', 'foArm', 'hand', 'thigh', 'shin', 'boot', 'browL']), face = new Set(['eye', 'pupil', 'browL', 'mouth', 'smile', 'glasses']);
    for (const k in parts) { const i = inst(parts[k](), face.has(k) ? f : m, two.has(k) ? max * 2 : max, { color: 1, cast: !face.has(k) }); this.im[k] = i; world.scene.add(i); }
    for (const k in IT) { const i = inst(IT[k](), mi, 60); this.im['i_' + k] = i; world.scene.add(i); }
    this.looks = { modern: [], caveman: [] };
    for (let i = 0; i < 100; i++) for (const k in this.looks) { const s = k === 'modern' ? 0 : 500, h = n => hash(i + s, n), c = (l, n) => new THREE.Color(l[Math.floor(h(n) * l.length)]), M = k === 'modern', hv = h(3);
      this.looks[k].push({ skin: c(SKIN, 1), hair: c(HAIR, 2), top: c(M ? TOPS : FURS, 4), pants: c(M ? PANTS : FURS, 5), boot: new THREE.Color(M ? ['#7a4a2c', '#e8e4da', '#39404a'][i % 3] : '#6b4a2e'), torso: M ? (h(6) < .5 ? 'torsoM' : 'vestM') : 'torsoC', hip: M ? 'hipM' : 'hipC', style: M ? (hv < .4 ? 'hShort' : hv < .72 ? 'hBun' : 'hBeanie') : 'hWild', beard: M ? 0 : h(7) < .55, glasses: M && h(8) < .28, bone: !M && h(8) < .25, pack: M && h(9) < .3, s: (M ? .97 : 1) * (.93 + h(10) * .14), w: M ? 1 : 1.12, id: i }); }
    // two recurring heroes with fixed, recognisable designs
    const H = (o, k, i) => { for (const n in o) o[n] = typeof o[n] === 'string' && o[n][0] === '#' ? new THREE.Color(o[n]) : o[n]; Object.assign(this.looks[k][i], o); };
    H({ skin: '#d99a6c', hair: '#4a2d1c', top: '#f2a032', torso: 'vestM', style: 'hBun', glasses: true, pack: true, s: 1, pants: '#2f3e58', boot: '#e8e4da' }, 'modern', 0); H({ skin: '#b9744a', hair: '#5b3420', top: '#cf9d60', beard: true, bone: true, s: 1.06, pants: '#8b5a36' }, 'caveman', 0);
    this.n = {}; this.J = Object.fromEntries('R H T h ual ual fal uar far tl sl tr sr br'.split(' ').map(k => [k, m4()]));
  }
  begin() { for (const k in this.im) this.n[k] = 0; this.items = []; }
  _p(k, M, c) { const i = this.n[k]++, im = this.im[k]; if (i >= im.instanceMatrix.count) return; im.setMatrixAt(i, M); if (c && im.instanceColor) im.setColorAt(i, c); }
  // put one character into the frame
  put(kind, i, x, z, ry, p, { item, y, face, blinkT = 0, s = 1 } = {}) {
    const L = this.looks[kind][i], J = this.J, sc = L.s * s, a = J, g = y ?? groundY(x, z);
    const ext = (h, k, z) => (.34 * cos(h) + .395 * cos(h - k)) * cos(z), hip = p.ground * max(ext(p.llx, p.llk, p.llz), ext(p.rlx, p.rlk, p.rlz)) + p.y + (1 - p.ground) * 0;
    trs(a.R, x, g + hip * sc, z, p.pitch, ry, p.roll, sc * L.w, sc, sc * L.w); if (p.pitch) { a.R.compose(v1.set(x, g + hip * sc, z), qq.setFromEuler(eu.set(p.pitch, ry, 0, 'YXZ')), v2.set(sc, sc, sc)); }
    a.T.multiplyMatrices(a.R, trs(tmp, 0, .06, 0, p.lean, p.twist, p.side)); a.h.multiplyMatrices(a.T, trs(tmp, 0, .77, .02, p.hx - p.lean * .6, p.hy, p.hz, 1.12 / L.w, 1.12, 1.12 / L.w));
    const arm = (u, f, sd, ax, az, el) => { u.multiplyMatrices(a.T, trs(tmp, sd * .285, .43, 0, -ax, 0, sd * az)); f.multiplyMatrices(u, trs(tmp, 0, -.25, 0, -el, 0, 0)); }; arm(a.ual, a.fal, 1, p.lax, p.laz, p.lel); arm(a.uar, a.far, -1, p.rax, p.raz, p.rel);
    const leg = (u, f, sd, hx, k, z) => { u.multiplyMatrices(a.R, trs(tmp, sd * .11, 0, 0, -hx, 0, sd * z)); f.multiplyMatrices(u, trs(tmp, 0, -.34, 0, k, 0, 0)); }; leg(a.tl, a.sl, 1, p.llx, p.llk, p.llz); leg(a.tr, a.sr, -1, p.rlx, p.rlk, p.rlz);
    this._p(L.torso, a.T, L.top); this._p(L.hip, a.R, L.pants); this._p('head', a.h, L.skin); this._p(L.style, a.h, L.style === 'hBeanie' ? L.top : L.hair); if (L.beard) this._p('beard', a.h, L.hair); if (L.bone) this._p('bone', a.h); if (L.pack) this._p('pack', a.T);
    const M = kind === 'modern', sl = M ? L.top : L.skin, vest = L.torso === 'vestM'; for (const [u, f] of [[a.ual, a.fal], [a.uar, a.far]]) { this._p('upArm', u, vest ? CREAM : sl); this._p('foArm', f, vest ? CREAM : M ? sl : L.skin); this._p('hand', f, L.skin); }
    for (const [u, f] of [[a.tl, a.sl], [a.tr, a.sr]]) { this._p('thigh', u, M ? L.pants : L.skin); this._p('shin', f, M ? L.pants : L.skin); this._p('boot', f, L.boot); }
    const cp = this.w.e.cam.position, near = face ?? ((cp.x - x) ** 2 + (cp.z - z) ** 2 + (cp.y - g) ** 2 < 26 * 26);
    if (near) {
      const bt = (blinkT + L.id * 1.37) % 3.7, bl = bt < .14 ? .12 : 1, ey = bl * (1 + p.wide * .55), M1 = this._f ??= m4();
      this._p('eye', M1.multiplyMatrices(a.h, trs(tmp, 0, .04 * (1 - ey), 0, 0, 0, 0, 1 + p.wide * .18, ey, 1))); this._p('pupil', M1.multiplyMatrices(a.h, trs(tmp, p.gx * .016, .04 * (1 - bl) - p.hx * .02, 0, 0, 0, 0, 1, bl * (1 - p.wide * .15), 1)));
      for (const s of [1, -1]) this._p('browL', M1.multiplyMatrices(a.h, trs(tmp, s * .094, .128 + abs(p.brow) * .012 + p.wide * .035, .222, -.12, s * .25, s * (-.08 - p.brow * .32 * (p.brow > 0 ? 1 : 1)), 1, M ? 1 : 1.5, 1)), L.hair);
      if (p.open > .06) this._p('mouth', M1.multiplyMatrices(a.h, trs(tmp, 0, -.125, .222, 0, 0, 0, .8 + p.wide * .1, .15 + p.open * .95, 1))); else this._p('smile', M1.multiplyMatrices(a.h, trs(tmp, 0, p.smile < 0 ? -.1 : -.135, .232, -.1, 0, 0, 1, (abs(p.smile) < .15 ? .15 : p.smile), 1)));
      if (L.glasses) this._p('glasses', a.h);
    }
    if (item) { this._p('i_' + item, HANDHELD.has(item) ? a.far : a.T); if (item === 'torch') { v1.set(0, -.25, .62).applyMatrix4(a.far); this.items.push(['torch', v1.x, v1.y, v1.z]); } }
  }
  end() { for (const k in this.im) { const im = this.im[k]; im.count = min(this.n[k], im.instanceMatrix.count); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
}
const CREAM = new THREE.Color('#f0ead8');

// ---------- behaviours ----------
// Walk around a closed list of stops; at each stop do a job. Speed and phase differ per person, feet are locked to distance.
export function route(stops, t, speed, seed) {
  const n = stops.length, legs = stops.map((s, i) => { const e = stops[(i + 1) % n]; return Math.hypot(e[0] - s[0], e[1] - s[1]); });
  const T = stops.reduce((a, s, i) => a + (s[2] || 0) + legs[i] / speed, 0); let u = (t + seed * T) % T, dist = 0;
  for (let i = 0; i < n; i++) { const s = stops[i], e = stops[(i + 1) % n], hd = Math.atan2(e[0] - s[0], e[1] - s[1]), pr = stops[(i + n - 1) % n], hp = Math.atan2(s[0] - pr[0], s[1] - pr[1]);
    if (u < (s[2] || 0)) return { x: s[0], z: s[1], ry: s[4] ?? hp, stop: i, job: s[3], k: u / s[2], tt: u }; u -= s[2] || 0;
    const w = legs[i] / speed; if (u < w) { const k = u / w; let d = hd - (s[4] ?? hp); d = Math.atan2(sin(d), cos(d)); return { x: lerp(s[0], e[0], k), z: lerp(s[1], e[1], k), ry: hd - d * (1 - smooth(0, .5, u)), walk: dist + k * legs[i], leg: i }; } u -= w; dist += legs[i]; }
  return { x: stops[0][0], z: stops[0][1], ry: 0, walk: 0, leg: 0 };
}
export const mirror = p => ({ ...p, lax: p.rax, laz: p.raz, lel: p.rel, rax: p.lax, raz: p.laz, rel: p.lel, llx: p.rlx, llk: p.rlk, llz: p.rlz, rlx: p.llx, rlk: p.llk, rlz: p.llz, twist: -p.twist, side: -p.side });
export const jobs = (job, t, s) => (A[job] || A.idle)(t, s);
