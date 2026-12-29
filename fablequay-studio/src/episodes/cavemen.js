// "100 Modern Humans vs 100 Cavemen" — every shot is a pure function of time, so any frame can be rendered alone.
import { clamp, lerp, smooth, ease, hash, wob, THREE } from '../engine/core.js';
import { groundY, CAMP, FIELD, riverX } from '../engine/world.js';
import { A, blend, route, jobs, mirror } from '../engine/crowd.js';
const { sin, cos, PI, atan2, hypot, max, min, sqrt, floor } = Math;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const G = (x, z, h = 0) => [x, groundY(x, z) + h, z];
const face = (x, z, tx, tz) => atan2(tx - x, tz - z);
const hand = (t, s, a = .05) => [wob(t * .8, s) * a, wob(t * .9, s + 3) * a * .7, wob(t * .7, s + 7) * a];
const add = (a, b) => a.map((v, i) => v + b[i]);

// ---------- everyday life in a camp: seven job types, each person with their own route, pace and rhythm ----------
export function camp(c0, kind, n, t, { skip = 0, cold = 0, tired = 0, ids } = {}) {
  const c = { crowd: { put: (k, i, x, z, ...o) => { const id = k + i; if (c0.extra) c0.extra(id, x, z); else if (!c0.ban.has(id)) c0.crowd.put(k, i, x, z, ...o); } } };
  const [cx, cz] = CAMP[kind], M = kind === 'modern', N = floor(n * c0.people);
  for (let q = skip; q < N; q++) {
    const i = ids ? ids[q] : q, h = k => hash(i + (M ? 0 : 300), k + 20), job = i % 7, a0 = (M ? .4 : 2.2) + h(1) * 4.4, r = 4.6 + h(2) * 4.6, P = (a, r) => [cx + cos(a) * r, cz + sin(a) * r], sp = (1 + h(3) * .45) * (1 - tired * .4), put = (R, it, wp) => { const p = R.walk != null ? blend(A.idle(t, i), (wp || A.walk)(R.walk, 0), 1) : jobs(R.job, t + i, h(5)); if (tired) { p.lean += .16 * tired; p.hx += .2 * tired; p.smile = -.5; p.brow = .6; } c.crowd.put(kind, i, R.x, R.z, R.ry, p, { item: typeof it === 'function' ? it(R) : it, blinkT: t }); };
    if (job === 0 || (cold && job < 4)) { const ring = floor(q / 13), a = q * .483 + ring * .2, rr = 2.5 + ring * 1.15 + h(4) * .3, [x, z] = P(a, rr); c.crowd.put(kind, i, x, z, face(x, z, cx, cz), cold ? A.shiver(t, i) : A.sit(t, i), { item: !cold && h(6) < .4 ? 'bowl' : undefined, blinkT: t }); }
    else if (job === 1) { const p = P(a0, 9), q = P(a0 + .15, 14 + h(4) * 4); put(route([[...q, 3.5, 'chop'], [...p, 1.4, 'idle']], t, sp, h(7)), R => R.job === 'chop' ? 'axe' : R.leg === 0 ? 'log' : 'axe', A.shoulder); }
    else if (job === 2) { const s = M ? 1 : -1, z = 4 + (h(4) - .5) * 9, x = riverX(z) - s * (5.9 + h(6)), p = [cx + s * 7, 4 + (h(5) - .5) * 3]; put(route([[x, z, 2.6, 'kneel', s > 0 ? PI / 2 : -PI / 2], [cx + s * 13, 4 + (h(5) - .5) * 2], [...p, 1.2, 'idle'], [cx + s * 13, 5 + (h(5) - .5) * 2]], t, sp, h(7)), 'bucket'); }
    else if (job === 3) { const s = floor(i / 14), a = a0, o = i % 14 === 3 ? 0 : 1, p = P(a, r); c.crowd.put(kind, i, p[0], p[1], a + PI / 2 + h(8) * 6, h(9) < .5 ? A.talk(t, i) : A.point(t, i), { blinkT: t }); }
    else if (job === 4) { const p = P(a0, r); c.crowd.put(kind, i, ...p, h(8) * 6.28, h(9) < .55 ? A.dig(t, h(4)) : A.chop(t, h(4)), { item: h(9) < .55 ? 'spade' : 'axe', blinkT: t }); }
    else put(route([[...P(a0, r), 1 + h(8) * 2, 'idle'], [...P(a0 + .7, r + 1.5), .6, 'talk'], [...P(a0 + 1.2, r)]], t, sp, h(7)), job === 5 ? (M ? 'crate' : 'meat') : M ? undefined : 'spear', job === 5 ? A.carry : A.walk);
  }
}
const FM = [CAMP.modern[0], 0, 1.05], FC = [CAMP.caveman[0], 0, 1.25];
// a tidy crowd in rows, tallest visual impact for the head-count shots
const rows = (k, i) => { const s = k === 'modern' ? -1 : 1, r = floor(i / 10), c = i % 10; return [s * 14.5 + s * r * 1.12, 12 + (c - 4.5) * 1.25 + (r % 2) * .5]; };

export const SHOTS = {
  // Dawn. The camera skims the river, climbs, and discovers both camps.
  valley(c) {
    const { t, d, V } = c, k = ease(t / (d * 1.08)); c.env({ hour: lerp(6.35, 7.5, k), season: .55, wind: .45, fog: lerp(.0075, .0045, k), shadow: 48, az: 1.9, centre: [0, 0, -2] });
    c.view({ pos: add(L3([riverX(47) + .5, .35, 50], [1, V ? 27 : 19, V ? 47 : 41], k), hand(t, 1, .06)), look: L3([riverX(20), 2.6, 0], [0, .5, V ? -2 : 0], k), fov: lerp(46, V ? 52 : 40, k), ap: .55 });
    c.w.setEra({}); c.stock(30, 30); camp(c, 'modern', 100, t + 4); camp(c, 'caveman', 100, t + 9);
    c.fx({ fires: [FM, FC], smokes: [[FC[0], 2.6, 0, 1.1, .75], [FM[0], 2.4, 0, .7, .85]], motes: .8, cover: .5, focus: [0, 0, 5] });
  },
  // Head count: dolly past 100 modern faces, hard cut, dolly the other way past 100 cavemen, then the matching food piles.
  lineup(c) {
    const { t, d, V } = c, c1 = c.cue('One', 1), c2 = c.cue('Same', 0);
    c.w.setEra({});
    if (t < c2) {
      const mod = t < c1, k = mod ? t / c1 : (t - c1) / (c2 - c1), s = mod ? -1 : 1, kind = mod ? 'modern' : 'caveman';
      c.env({ hour: mod ? 9 : 16.6, season: .7, wind: .4, shadow: 17, az: mod ? 1.2 : -1.3, centre: [s * 19, 0, 12] }); c.stock(30, 30);
      const zc = lerp(s * -3.8, s * 2.2, k) + 12, x = s * (V ? 8.8 : 9.7); c.view({ pos: add([x, groundY(s * 14, 12) + 2.15, zc - s * 1.5], hand(t, 2, .03)), look: [s * 17, groundY(s * 15, 12) + 1.25, zc + s * 1.2], fov: V ? 44 : 36, roll: s * .02, ap: 1.1, focus: 6.2 });
      for (let i = 0; i < 100 * c.people; i++) { const [x, z] = rows(kind, i), T = t + i * .37, w = hash(i, 5); const p = mod ? [A.idle(T, i), A.talk(T, i), A.phone(T, .1), A.idle(T * 1.4, i * 2), blend(A.idle(T, i), A.cheer(T, w), smooth(.3, .6, k) * (w > .6))][i % 5] : [A.brace(T), A.idle(T, i), A.cheer(T * .8, w), A.point(T, i), A.brace(T + 2)][i % 5]; c.crowd.put(kind, i, x + (w - .5) * .3, z, face(x, z, 0, zc), p, { item: mod ? (i % 5 === 2 ? 'phone' : undefined) : i % 5 !== 2 && i % 3 ? 'spear' : undefined, blinkT: t }); }
      c.fx({ motes: 1, focus: [s * 16, 0, 12], cover: .4 }); if (!mod) c.whip = .06 * (1 - smooth(0, .22, t - c1));
    } else {
      // same 30 crates drop into both camps at the same moment, seen from straight above, then the camera falls towards them
      const q = t - c2, D = d - c2, k = ease(q / D), n = 30 * smooth(.05, D * .62, q); c.env({ hour: 10.5, season: .8, wind: .4, shadow: 40, az: .7, centre: [0, 0, -3] }); c.stock(n, n);
      const h = lerp(V ? 74 : 52, V ? 62 : 40, k); if (V) c.view({ pos: [lerp(5, 21, k), h, 2], look: [0, 0, 1], fov: 54, ap: .35 }); else c.view({ pos: [sin(k * .5) * 6, h, -3 + lerp(3, 17, k)], look: [0, 0, -3.5], fov: 44, roll: lerp(-.16, .05, k), ap: .35 });
      camp(c, 'modern', 100, t + 30); camp(c, 'caveman', 100, t + 44); c.fx({ fires: [FM, FC], smokes: [[FC[0], 2.6, 0, 1, .8]], cover: .3, focus: [0, 0, 0] }); c.whip = .05 * (1 - smooth(0, .2, q));
    }
  },
  // Side-tracking chase: a mammoth, twenty hunters, thrown spears and dust.
  hunt(c) {
    const { t, d, V } = c, v = 7.6, s0 = 3, D = [cos(.36), sin(.36)], at = (s, o = 0) => [25 + D[0] * s - D[1] * o, -44 + D[1] * s + D[0] * o], s = s0 + v * t, k = t / d, [mx, mz] = at(s + 4.6), ry = atan2(D[0], D[1]);
    c.env({ hour: 8.2, season: .85, wind: .7, fog: .004, shadow: 24, az: .35, centre: [mx - 4, 0, mz] }); c.w.setEra({}); c.stock(28, 30);
    c.w.mammoth(mx, mz, ry, s * 1.05, t * 1.5, { s: 1.12, panic: 1, trunk: .5 + .5 * sin(t * 2.2) });
    const [px, pz] = at(s + lerp(3.4, V ? 3.6 : 1.2, ease(k)), lerp(V ? 17 : 13, V ? 14.5 : 10.4, ease(k))), [lx, lz] = at(s + (V ? 4.6 : 1.6), 0); c.view({ pos: add([px, groundY(px, pz) + lerp(2.6, 1.1, ease(k)), pz], hand(t * 3, 3, .1)), look: [lx, groundY(lx, lz) + 1.9, lz], fov: V ? 56 : 46, roll: sin(t * 5) * .012, ap: .7, focus: 11 });
    for (let i = 0; i < 22; i++) { const h = n => hash(i, n + 40), ss = s + (V ? 2.2 : -.2) - (i % 11) * .95 - h(1) * 1.2 + sin(t * 1.5 + i) * .5, o = (h(2) - .5) * 7 - 1.6, [x, z] = at(ss, o); let p = A.charge(ss * 1.0, h(3) * 6), it = 'spear'; const th = (i % 4 === 0) ? (t - .45 - i * .07) : -1; if (th > 0 && th < .75) { p = blend(p, { ...A.throw(th / .75), llx: p.llx, llk: p.llk, rlx: p.rlx, rlk: p.rlk, y: p.y }, .9); if (th > .4) it = undefined; } else if (th >= .75) it = undefined; c.crowd.put('caveman', i, x, z, ry + (h(4) - .5) * .15, p, { item: it, blinkT: t });
      if (th > .4) { const u = (th - .4) / .8, [a, b] = at(ss + u * 11, o * (1 - u * .4)); if (u < 1.35) c.spear(a, max(groundY(a, b) + .15, groundY(x, z) + 2 + u * 3.4 - u * u * 5.2), b, ry, u < 1 ? -.55 + u * 1.25 : .9); } }
    const du = []; for (let i = 0; i < 9; i++) { const [a, b] = at(s + 5 - i * 1.5, (i % 3 - 1) * 1.4); du.push([a, groundY(a, b) - .1, b, .42, .8, 1.1]); } c.fx({ smokes: du, motes: 1, focus: [mx, 0, mz], cover: .5 });
  },
  // Close-up comedy beat: the phone goes up, the face falls.
  phone(c) {
    const { t, d, V } = c, k = ease(t / d), hx = -23.4, hz = 3.4, g = groundY(hx, hz), up = smooth(0, .5, t), no = c.cue('signal', 0) + .22, sh = clamp((t - no) / .8);
    c.env({ hour: 10, season: .85, wind: .5, shadow: 15, az: .75, centre: [hx, 0, hz - 2] }); c.w.setEra({}); c.stock(27, 30);
    const an = V ? lerp(.62, .16, k) : lerp(.35, -.12, k), r = lerp(V ? 4.4 : 3.7, V ? 3.2 : 2.35, k); c.view({ pos: add([hx + sin(an) * r, g + lerp(1.35, 1.55, k), hz + cos(an) * r], hand(t, 4, .025)), look: [hx - (V ? 0 : .28) * 1, g + lerp(1.62, 1.6, k), hz], fov: V ? 42 : 38, ap: 1.5 });
    c.crowd.put('modern', 0, hx, hz, .12, blend(A.phone(t, up), { ...A.surprise(sh), rax: 2.3, rel: .5, laz: .4, lax: 1.2, lel: 1.7 }, smooth(0, .2, sh)), { item: 'phone', blinkT: t + 1 });
    [[1, -1.9, -1.8], [2, 1.7, -2.2], [4, -.9, -3.8], [6, 3.2, -3.4], [8, -3.6, -4.2], [12, .8, -5.2]].forEach(([i, x, z], q) => c.crowd.put('modern', i, hx + x, hz + z, .2 + sin(t + i) * .4, A.phone(t * 1.2 + q, smooth(.15 + q * .12, .7 + q * .12, t)), { item: 'phone', blinkT: t }));
    c.fx({ motes: .8, focus: [hx, 0, hz], cover: .5 }); c.badge = t > no - .1 ? { icon: 'nosignal', k: smooth(0, .18, t - no + .1) } : null;
  },
  // Day 90. Starts straight above the last crate, spirals down to a face.
  empty(c) {
    const { t, d, V } = c, k = ease(t / d), hx = CAMP.modern[0] + 6.2, hz = -2.6, g = groundY(hx, hz);
    c.env({ hour: lerp(16.8, 17.9, k), season: 1.05, wind: .85, gloom: .45, fog: .006, sat: 1.0, shadow: 18, az: .95, centre: [hx, 0, hz] }); c.w.setEra({ tents: 13 }); c.stock(1, 30);
    const an = lerp(1.9, .55, k), r = lerp(1.2, V ? 4.6 : 4.1, k); c.view({ pos: add([hx + sin(an) * r, g + lerp(11.5, 1.15, k), hz + cos(an) * r], hand(t, 5, .03)), look: [hx - .1, g + lerp(.2, V ? 1 : .8, k), hz - .3], fov: V ? 46 : 40, ap: 1.2 });
    c.crowd.put('modern', 0, hx, hz, .35, A.despair(t, 0), { blinkT: t }); c.openCrate(hx + .75, hz + .75, .5);
    [[1, -1.9, -.9, 'despair'], [2, 1.9, -1.3, 'sit'], [3, -3, -2.2, 'sick'], [5, .5, -3, 'sit'], [6, 3.3, -2.8, 'despair'], [7, -1, -3.8, 'talk'], [9, -4.6, .4, 'sit'], [10, 3.6, .8, 'sick']].forEach(([i, x, z, p]) => c.crowd.put('modern', i, hx + x, hz + z, face(x, z, .3, 1), p === 'talk' ? { ...A.idle(t, i), lean: .25, hx: .3, smile: -.8, brow: .8 } : A[p](t, i), { blinkT: t }));
    camp(c, 'modern', 60, t, { skip: 13, tired: 1 }); c.fx({ leaves: .25, smokes: [[FM[0], .8, 0, .7, .4]], focus: [hx, 0, hz], cover: 1 });
  },
  // Follow shot: a harvester walks out of golden wheat with a sheaf, then the camera lifts over the whole field.
  harvest(c) {
    const { t, d, V } = c, k = t / d, b = c.cue('But', 0), up = ease((t - b + .55) / (d - b + .4)), x0 = FIELD.x - 7 + t * 1.35, z0 = FIELD.z + 8.7, g = groundY(x0, z0);
    c.env({ hour: lerp(16.4, 17.7, k), season: 2.12, wind: .8, fog: .0045, shadow: 25, az: .9, centre: [FIELD.x + 2, 0, FIELD.z] }); c.w.setEra({ cabins: 3, tents: 6 }); c.stock(lerp(2, 14, k), 30); c.w.setWheat(1, FIELD.x - 6 + t * 1.5);
    const near = [x0 + 2.7, g + 1.3, z0 + 2.7], far = [FIELD.x + 13, V ? 17 : 11.5, FIELD.z + (V ? 19 : 16)]; c.view({ pos: add(L3(near, far, up), hand(t, 6, .04)), look: L3([x0 + .2, g + 1.15, z0], [FIELD.x + 1.5, .5, FIELD.z - 2.5], up), fov: lerp(V ? 46 : 40, V ? 50 : 40, up), ap: lerp(1.3, .5, up), focus: lerp(4, 23, up) });
    c.crowd.put('modern', 0, x0, z0, PI / 2, { ...A.carry(t * 1.35), smile: 1, brow: .3 }, { item: 'sheaf', blinkT: t + 2 });
    for (let i = 1; i < 12; i++) { const z = FIELD.z - 7 + i * 1.18, x = FIELD.x - 5.3 + t * 1.5 + sin(i * 2.4) * .5; c.crowd.put('modern', i, x, z, PI / 2, A.scythe(t, hash(i)), { item: 'scythe', blinkT: t }); }
    for (let i = 12; i < 24; i++) { const R = route([[FIELD.x - 9 + (i % 4) * 2, FIELD.z - 6 + (i % 6) * 2.2, .6, 'kneel'], [FIELD.x + 12.5, FIELD.z - 6 + (i % 5), .5, 'idle'], [FIELD.x + 12, FIELD.z - 14, .8, 'give']], t, 1.6, hash(i, 7)); c.crowd.put('modern', i, R.x, R.z, R.ry, R.walk != null ? A.carry(R.walk) : jobs(R.job, t, i), { item: 'sheaf', blinkT: t }); }
    camp(c, 'modern', 65, t, { skip: 24 }); c.fx({ leaves: 1, smokes: [[CAMP.modern[0] - 9.5, 4.4, 7.5, .8, .8]], motes: .6, focus: [FIELD.x, 0, FIELD.z], cover: .5 });
  },
  // Autumn collapses into winter in one second; then a whip-pan across the river: same fear, same single day of food.
  winter(c) {
    const { t, d, V } = c, b = c.cue('Both', 0) - .12; c.w.setEra({ cabins: 3, tents: 6, pot: 1 });
    if (t < b) {
      const k = ease(t / 1.25), q = t / b, [x, z] = CAMP.modern; c.env({ hour: k < .5 ? lerp(17.2, 19.9, k * 2) : lerp(19.9, 21, k * 2 - 1), season: lerp(2.42, 3.05, k), wind: lerp(.6, 1, k), fog: lerp(.005, .011, k), shadow: 24, az: -.6, centre: [x, 0, z] }); c.stock(3, 6);
      const an = lerp(-.5, .35, q), r = lerp(20, 11.5, ease(q)); c.view({ pos: add([x + sin(an) * r, lerp(9.5, 3.1, ease(q)), z + cos(an) * r], hand(t, 7, .06)), look: [x, 1.6, z], fov: V ? 50 : 40, ap: .7 });
      camp(c, 'modern', 60, t, { cold: k > .4 ? 1 : 0, tired: .6 }); c.fx({ fires: [FM], smokes: [[x, 2.8, z, 1, .45], [x - 9.5, 4.4, 7.5, .9, .5], [x - 2, 4.4, -11.5, .9, .5]], snow: smooth(.3, 1, k), leaves: 1 - k, focus: [x, 0, z], cover: 1 });
    } else {
      const q = t - b, D = d - b, k = q / D, [x, z] = CAMP.caveman; c.env({ hour: 21, season: 3.1, wind: 1, fog: .011, shadow: 20, az: .8, centre: [x, 0, z] }); c.stock(1, 1);
      const an = lerp(-.95, -.35, ease(k)), r = lerp(8.6, V ? 7 : 6, ease(k)); c.view({ pos: add([x + sin(an) * r, groundY(x, z) + lerp(2.4, 1.25, ease(k)), z + cos(an) * r], hand(t, 8, .05)), look: [x + .1, groundY(x, z) + 1.05, z], fov: V ? 48 : 38, ap: 1.1, focus: r + 1 });
      for (let i = 0; i < 13; i++) { const a = i * .483 + .1, [px, pz] = [x + cos(a) * 2.7, z + sin(a) * 2.7], d2 = ((a - (PI / 2 - an)) % 6.283 + 6.283) % 6.283; if (d2 < .95 || d2 > 5.33) continue; c.crowd.put('caveman', i, px, pz, face(px, pz, x, z), i === 7 ? A.give(t, .9) : A.shiver(t, i), { item: i === 7 ? 'meat' : undefined, blinkT: t }); }
      camp(c, 'caveman', 97, t, { skip: 14, cold: 1 }); c.fx({ fires: [[x, z, 1.05]], smokes: [[x, 2.8, z, 1.1, .4]], snow: 1, focus: [x, 0, z], cover: 1, flicker: .85 }); c.whip = .16 * (1 - smooth(0, .28, q)); c.yaw = .7 * (1 - ease(q / .34));
    }
    if (t < b && t > b - .2) { c.whip = .16 * smooth(b - .2, b, t); c.yaw = -.6 * smooth(b - .2, b, t) ** 2; }
  },
  // Rain. Boiling pot and steam on one bank; on the other, a stone marker for each person lost.
  fever(c) {
    const { t, d, V } = c, b = c.cue('cavemen', 0) - .22; c.w.setEra({ cabins: 4, tents: 4, pot: 1 }); const env = (x, z, h) => c.env({ hour: h, season: .75, wind: .75, gloom: .8, wet: 1, fog: .009, shadow: 20, az: 1.4, centre: [x, 0, z], expo: 1.12 });
    if (t < b) {
      const k = ease(t / b), [x, z] = CAMP.modern, g = groundY(x, z); env(x, z, 15); c.stock(5, 9); const an = lerp(1.25, .5, k), r = lerp(7.5, V ? 5.4 : 4.6, k); c.view({ pos: add([x + sin(an) * r, g + lerp(4.2, 2.0, k), z + cos(an) * r], hand(t, 9, .04)), look: [x + .2, g + 1.35, z], fov: V ? 48 : 38, ap: 1 });
      const e = [[0, 1.35, .3, 'tend', 'bowl'], [1, -1.4, .7, 'dig', 'spade'], [2, -.6, -1.6, 'give', 'bowl'], [4, 1.1, -1.5, 'talk'], [7, -2.6, -.6, 'give', 'bucket']]; for (const [i, dx, dz, p, it] of e) c.crowd.put('modern', i, x + dx, z + dz, face(dx, dz, 0, 0), i === 0 ? { ...A.give(t, .8 + sin(t * 1.5) * .15), smile: .3, hx: .15 } : A[p](t, .3 + i * .2), { item: it === 'spade' ? 'scythe' && 'spade' : it, blinkT: t });
      for (let i = 8; i < 14; i++) { const R = route([[x + 11, 4, .4, 'idle'], [x + 3.2, 1.2 + (i % 3) * .3, .9, 'give'], [x + 4.5, 5]], t, 1.7, i / 6); c.crowd.put('modern', i, R.x, R.z, R.ry, R.walk != null ? A.walk(R.walk) : A.give(t), { item: 'bucket', blinkT: t }); }
      camp(c, 'modern', 60, t, { skip: 14 }); c.fx({ fires: [FM], smokes: [[x, g + 1.5, z, .75, .97], [x, g + 1.6, z + .2, .6, .97]], rain: 1, focus: [x, 0, z], cover: 1 });
    } else {
      const q = t - b, D = d - b, k = ease(q / D), x = 17.5, z = -15.5, g = groundY(x, z); env(x, z - 2, 16); c.stock(5, 9); const n = 19 * smooth(.15, D * .8, q); c.cairns = [0, n];
      const cx = lerp(13.6, 17.2, k), cz = lerp(-11.4, V ? -10.2 : -11.0, k); c.view({ pos: add([cx, g + lerp(.95, V ? 3.4 : 2.7, k), cz], hand(t, 10, .03)), look: [lerp(15.5, 17.6, k), g + .45, -19.4], fov: V ? 58 : 44, ap: 1, focus: 7 });
      [[0, 15.2, -16.9, 'kneel'], [1, 17.3, -16.5, 'despair'], [3, 19.6, -17, 'kneel'], [5, 21.4, -17.6, 'brace'], [9, 12.7, -17.6, 'brace']].forEach(([i, a, b, p]) => c.crowd.put('caveman', i, a, b, PI + (i - 3) * .06, { ...A[p](t, i), smile: -.8 }, { blinkT: t, item: p === 'brace' ? 'torch' : undefined }));
      camp(c, 'caveman', 60, t, { skip: 14, tired: 1 }); c.fx({ fires: [FC], smokes: [[27, 2.6, 0, .8, .4]], rain: .9, focus: [x, 0, z - 2], cover: 1 }); c.whip = .1 * (1 - smooth(0, .24, q));
    }
  },
  // Time-lapse from above: days, weather and seasons race past until Day 1,000.
  final(c) {
    const { t, d, V } = c, e = clamp(t / (d * .62)), s = lerp(e, smooth(0, 1, e), .6), day = lerp(475, 1000, s), se = ((day - 1) / 91) % 4, spin = e < 1 ? 1 : 0, hr = 13.5 - 2.6 * cos(s * PI * 2); c.dayNow = day;
    c.env({ hour: s < 1 ? hr : 16.8, season: min(se, 2.86), wind: .6, fog: .0036, shadow: 46, az: .8 + s * .4, centre: [0, 0, 0] }); c.w.setEra({ cabins: 4, tents: 2, pot: 1 }); c.stock(30, 22); c.w.setWheat(se < 2.1 ? smooth(.6, 1.9, se) : 0);
    const k = ease(t / d), an = lerp(-.75, .1, k) + (V ? 1.5 : 0), r = lerp(40, V ? 46 : 44, k); c.view({ pos: [sin(an) * r, lerp(34, V ? 44 : 25, k), cos(an) * r], look: [0, 0, V ? -4 : -3], fov: V ? 50 : 40, ap: .4 });
    c.cairns = [46, lerp(22, 25, s)]; camp(c, 'modern', lerp(59, 54, s), t * 1.6 + 5); camp(c, 'caveman', lerp(78, 75, s), t * 1.6 + 15);
    c.fx({ fires: [FM, FC], smokes: [[FC[0], 2.6, 0, 1.1, .6], [-36.5, 4.4, 7.5, .9, .7]], snow: se > 2.8 && s >= 1 ? smooth(0, .8, t - d * .62) * .6 : se > 3 ? .8 : 0, leaves: se > 1.8 && se < 2.9 ? .5 : 0, cover: .6 }); c.big = t > d * .3 ? smooth(0, .3, t - d * .3) : 0;
  },
  // The third run: one bridge, one high five, one fire. Crane-up finale.
  together(c) {
    const { t, d, V } = c, b = c.cue('Ninety-two', 0), k = ease((t - 1.25) / (d - 1.9)), bx = riverX(4) + .2, y = c.w.bridgeY(bx), hf = smooth(.35, 1.15, t);
    c.env({ hour: lerp(17.0, 18.75, clamp(t / d)), season: 1.35, wind: .45, fog: .0045, shadow: 30, az: .6, centre: [bx, 0, lerp(4, 4, k)] }); c.w.setEra({ cabins: 4, tents: 4, bridge: 1 }); c.stock(30, 30); c.cairns = [0, 0]; c.w.setWheat(.8);
    const an = lerp(.3, -.2, k), r = lerp(V ? 5 : 4.1, V ? 34 : 27, k); c.view({ pos: add([bx + sin(an) * r, y + lerp(1.9, V ? 17 : 11, k), 4 + cos(an) * r], hand(t, 11, .03)), look: [bx, y + lerp(1.35, .2, k), 4 - k * 2], fov: V ? 52 : 40, ap: lerp(1.4, .5, k), focus: r });
    const go = blend(A.walk(t * 1.5), { ...A.highfive(1), rax: 2.0, raz: .02, rel: .12 }, hf), c5 = t > b - .1 ? smooth(b - .1, b + .3, t) : 0; for (const [kd, s] of [['modern', -1], ['caveman', 1]]) { const x = bx + s * lerp(1.5, .6, smooth(0, .95, t)); c.crowd.put(kd, 0, x, 4, -s * (PI / 2 - .2), blend(s > 0 ? mirror(go) : go, A.cheer(t, s), c5), { y: c.w.bridgeY(x), blinkT: t }); }
    const N = 92; for (let i = 1; i < N / 2; i++) for (const [kd, s] of [['modern', -1], ['caveman', 1]]) { if (i / 46 > c.people + .02) continue; const h = n => hash(i + (s > 0 ? 200 : 0), n + 60); let x, z, yy, other = (i % 2 ? s : -s); if (i < 8) { x = bx + other * (1.9 + i * .95); z = 4 + (h(1) - .5) * 1.7; yy = c.w.bridgeY(x) ?? undefined; } else { const row = floor((i - 8) / 10); x = other * (12.6 + row * 1.35 + h(2) * .6); z = 4 + ((i - 8) % 10 - 4.5) * 1.35 + h(3) * .4; } const ch = smooth(b - .5 + h(4) * .5, b + h(4) * .5, t), base = [A.talk(t, i), A.idle(t, i), A.give(t, .8), A.idle(t + 3, i)][i % 4]; c.crowd.put(kd, i, x, z, face(x, z, bx, 4 + (h(5) - .5) * 3), blend(base, A.cheer(t, h(6)), ch), { y: yy, item: ch < .1 && i % 4 === 2 ? 'bread' : i % 9 === 5 && s > 0 ? 'torch' : undefined, blinkT: t }); }
    c.fx({ fires: [[-15.5, 13.5, 1.7], [15.5, 13.5, 1.7], ...c.crowd.items.slice(0, 1).map(q => [q[1], q[3], .35, q[2]])], smokes: [[-15.5, 2.8, 13.5, 1, .6], [15.5, 2.8, 13.5, 1, .6]], motes: 1, focus: [bx, 0, 4], cover: .6 }); c.end = smooth(b + 1.0, b + 1.4, t);
  },
};

// ---------- three genuinely different covers: portrait / emotional split / graphic crowd ----------
export const COVERS = {
  faceoff(c) { // A: two characters, one threat behind them
    const { t, V } = c, x = 40, z = -31, g = groundY(x, z); c.env({ hour: 15.5, season: .9, wind: .5, fog: .006, shadow: 14, az: .1, centre: [x, 0, z], expo: 1.15, sat: 1.25 }); c.w.setEra({}); c.stock(30, 30); c.w.mammoth(x + .2, z - 8.5, 0, .8, t, { s: 1.25, trunk: .9 });
    c.view({ pos: [x, g + (V ? 1.5 : 1.15), z + (V ? 5.4 : 3.7 - t * .15)], look: [x, g + (V ? 1.75 : 1.42), z], fov: V ? 46 : 40, ap: .55, focus: 3.6 });
    c.crowd.put('modern', 0, x - (V ? .62 : .95), z, .42, { ...A.surprise(1), rax: 1.0, rel: 1.9, y: 0 }, { item: 'phone', blinkT: .5 }); c.crowd.put('caveman', 0, x + (V ? .66 : 1), z, -.42, { ...A.brace(1), hx: 0, hy: .2, rax: .5, rel: 1.35, raz: .4 }, { item: 'spear', blinkT: .5 });
    c.fx({ motes: 1, smokes: [[x - 3, g - .6, z - 8, 1, .85], [x + 3, g - .6, z - 8, 1, .85]], focus: [x, 0, z], cover: .6 });
  },
  lastmeal(c) { // B: winter night, one bowl, two hungry faces
    const { t } = c, [x, z] = CAMP.caveman, g = groundY(x, z); c.env({ hour: 21, season: 3.1, wind: .7, fog: .012, shadow: 12, az: .5, centre: [x, 0, z], expo: 1.3, sat: 1.25 }); c.w.setEra({}); c.stock(0, 0); c.view({ pos: [x, g + 1.25, z + 5.2], look: [x, g + 1.12, z], fov: 33, ap: .7, focus: 5.2 });
    c.crowd.put('modern', 0, x - 1.5, z - .75, .75, { ...A.shiver(1, 0), wide: .8 }, { blinkT: .5 }); c.crowd.put('caveman', 0, x + 1.55, z - .75, -.75, { ...A.shiver(1.2, 0), wide: .5, brow: .9 }, { item: 'meat', blinkT: .5 }); c.fx({ fires: [[x, z + .5, .62]], snow: 1, focus: [x, 0, z], cover: 1 });
  },
  crowd100(c) { // C: 200 people seen from the sky, standing in the shape of the numbers
    const { t } = c, F = { 1: ['010', '110', '010', '010', '111'], 0: ['111', '101', '101', '101', '111'] }; c.env({ hour: 11.6, season: .8, wind: .4, shadow: 26, az: .9, centre: [0, 0, 6], sat: 1.25, expo: 1.1 }); c.w.setEra({}); c.stock(0, 0); for (const k of ['tents', 'caveProps', 'modernProps', 'flag']) c.w[k].visible = false;
    c.view({ pos: [.8, 44, 18], look: [.8, 0, 6.2], fov: 40, ap: .2 }); for (const [k, ox] of [['modern', -14.2], ['caveman', 17.2]]) { const P = []; [1, 0, 0].forEach((n, di) => F[n].forEach((r, ry) => [...r].forEach((v, rx) => { if (v === '1') P.push([ox + (di - 1) * 6.5 + (rx - 1) * 1.85, 5.4 + (ry - 2) * 2.3]); }))); for (let i = 0; i < 100; i++) { const p = P[i % P.length], q = floor(i / P.length); c.crowd.put(k, i, p[0] + (q % 2 - .5) * .62 + (hash(i) - .5) * .2, p[1] + (floor(q / 2) - .5) * 1.0 + (hash(i, 2) - .5) * .2, hash(i, 3) * .6 - .3, { ...A.idle(i, i), hx: -.75 }, {}); } } c.fx({ cover: 0 }); c.w.clouds.visible = false;
  },
};
