import * as THREE from 'three';
import { aim, twist } from './gestures.js';
import { aimBlade, findBlades } from './combatPose.js';

/**
 * Adım 34 · Vuruş duruşları: her saldırının gerilme → savurma → uzanma pozları, klibin üstüne konur.
 * Yönler karakterin kendi uzayında: x = sol, y = yukarı, z = ön. Bir poz:
 *   R/L: [üst kol, ön kol] yönü, bR/bL: silahın (namlu/sap) yönü, c: göğüs dönüşü (rad), t: [sağ uyluk, sağ baldır, sol uyluk, sol baldır]
 * Vuruş anı oyunun hasar penceresiyle aynıdır (hitStart-hitEnd): silah hedefin üstünden geçerken hasar iner.
 */
// Ayak duruşları
const FEET = {
  stand: [[-0.16, -1, 0.1], [-0.04, -1, -0.12], [0.16, -1, 0.1], [0.04, -1, -0.12]],
  back: [[-0.2, -0.95, -0.28], [-0.08, -0.95, -0.3], [0.18, -0.92, 0.42], [0.04, -1, -0.05]], // ağırlık sağ (arka) ayakta
  lungeL: [[-0.16, -0.86, -0.52], [-0.06, -0.72, -0.7], [0.18, -0.72, 0.72], [0.03, -1, -0.12]], // sol ayak önde hamle
  lungeR: [[-0.18, -0.72, 0.72], [-0.03, -1, -0.12], [0.16, -0.86, -0.52], [0.06, -0.72, -0.7]], // sağ ayak önde hamle
  wide: [[-0.52, -0.84, 0.3], [-0.12, -1, -0.2], [0.52, -0.84, 0.3], [0.12, -1, -0.2]],
  air: [[-0.2, -0.45, 0.85], [-0.05, -0.8, -0.6], [0.2, -0.85, 0.1], [0.05, -0.55, -0.85]], // sıçrayışta dizler toplu
};
const REST = { R: [[-0.4, -0.75, 0.2], [0.1, -0.2, 0.95]], L: [[0.45, -0.7, 0.35], [-0.2, 0.05, 0.95]], bR: [0.1, 0.55, 0.8], bL: [-0.1, 0.55, 0.8], c: [0.05, 0, 0], t: FEET.stand };
const pose = (o) => ({ ...REST, ...o });
const flipV = (v) => [-v[0], v[1], v[2]];
/** Sağ elin pozunu sola aynalar. */
const mirror = (p) => ({ R: p.L.map(flipV), L: p.R.map(flipV), bR: flipV(p.bL), bL: flipV(p.bR), c: [p.c[0], -p.c[1], -p.c[2]], t: [flipV(p.t[2]), flipV(p.t[3]), flipV(p.t[0]), flipV(p.t[1])] });
const SHIELD = [[0.5, -0.5, 0.7], [-0.45, 0.3, 0.8]]; // kalkan/boş el göğüs önünde
const BACKL = [[0.75, -0.55, -0.35], [0.45, -0.5, 0.5]]; // sol kol denge için geride

// ---- tek elli kılıç
const SLASH = [
  pose({ R: [[-0.72, 0.62, -0.1], [-0.05, 0.92, -0.35]], bR: [0.15, 0.6, -0.8], L: SHIELD, c: [-0.12, -0.62, 0.05], t: FEET.back }),
  pose({ R: [[-0.5, 0.2, 0.85], [-0.12, 0.2, 0.98]], bR: [-0.12, 0.5, 0.9], L: SHIELD, c: [0.14, -0.05, 0], t: FEET.lungeL }),
  pose({ R: [[0.12, -0.45, 0.88], [0.62, -0.55, 0.55]], bR: [0.75, -0.6, 0.3], L: BACKL, c: [0.34, 0.6, 0], t: FEET.lungeL }),
];
const BACKHAND = [
  pose({ R: [[0.3, -0.12, 0.95], [0.9, 0.2, 0.15]], bR: [0.55, 0.3, -0.78], L: [[0.8, -0.5, -0.1], [0.5, -0.1, 0.8]], c: [0.08, 0.6, 0], t: FEET.back }),
  pose({ R: [[-0.3, 0.02, 0.95], [-0.05, 0.05, 1]], bR: [0.2, 0.08, 0.98], L: SHIELD, c: [0.12, 0, 0], t: FEET.lungeR }),
  pose({ R: [[-0.95, 0.02, 0.25], [-0.95, 0.12, -0.05]], bR: [-0.85, 0.12, -0.5], L: SHIELD, c: [0.06, -0.55, 0], t: FEET.lungeR }),
];
const THRUST = [
  pose({ R: [[-0.62, -0.45, -0.62], [-0.05, 0.12, 0.98]], bR: [0.06, 0.06, 1], L: SHIELD, c: [-0.02, -0.7, 0], t: FEET.back }),
  pose({ R: [[-0.2, 0.02, 0.98], [0.08, 0.03, 1]], bR: [0.04, 0, 1], L: BACKL, c: [0.26, 0.42, 0], t: FEET.lungeR }),
  pose({ R: [[-0.14, 0.04, 0.99], [0.06, 0.02, 1]], bR: [0.04, -0.02, 1], L: BACKL, c: [0.3, 0.52, 0], t: FEET.lungeR }),
];
const BASH = [
  pose({ L: [[0.72, -0.6, -0.3], [-0.35, 0.35, 0.86]], R: [[-0.7, -0.6, -0.35], [-0.3, 0.1, 0.9]], bR: [-0.1, 0.4, 0.9], c: [-0.05, 0.62, 0], t: FEET.stand }),
  pose({ L: [[0.12, -0.05, 1], [-0.68, 0.25, 0.68]], R: [[-0.7, -0.62, -0.4], [-0.35, -0.1, 0.9]], bR: [-0.25, 0.35, 0.9], c: [0.26, -0.48, 0], t: FEET.lungeL }),
  pose({ L: [[0.05, 0, 1], [-0.6, 0.2, 0.76]], R: [[-0.7, -0.62, -0.4], [-0.35, -0.1, 0.9]], bR: [-0.25, 0.35, 0.9], c: [0.3, -0.56, 0], t: FEET.lungeL }),
];
const OVERHEAD = [
  pose({ R: [[-0.42, 0.9, 0.05], [0.18, 0.8, -0.55]], bR: [0.12, 0.25, -0.96], L: [[0.55, -0.55, 0.62], [-0.4, 0.35, 0.85]], c: [-0.3, -0.18, 0], t: FEET.back }),
  pose({ R: [[-0.28, 0.35, 0.9], [0.08, 0.25, 0.96]], bR: [0.03, 0.45, 0.9], L: SHIELD, c: [0.2, 0, 0], t: FEET.lungeR }),
  pose({ R: [[-0.22, -0.55, 0.82], [0.12, -0.62, 0.78]], bR: [0.04, -0.55, 0.84], L: BACKL, c: [0.62, 0.12, 0], t: FEET.lungeR }),
];
const LEAPCUT = [{ ...OVERHEAD[0], t: FEET.air }, OVERHEAD[1], OVERHEAD[2]];

// ---- iki elli balta / çekiç (sol eli kavrama kendisi sapa taşır)
const CHOP = [
  pose({ R: [[-0.45, 0.82, 0.35], [0.42, 0.78, -0.35]], bR: [0.12, 0.3, -0.95], L: [[0.42, 0.8, 0.42], [-0.35, 0.85, -0.2]], c: [-0.28, -0.1, 0], t: FEET.back }),
  pose({ R: [[-0.3, 0.25, 0.92], [0.4, 0.25, 0.88]], bR: [0.02, 0.5, 0.87], L: [[0.3, 0.2, 0.93], [-0.4, 0.2, 0.88]], c: [0.18, 0, 0], t: FEET.lungeL }),
  pose({ R: [[-0.32, -0.55, 0.78], [0.42, -0.55, 0.72]], bR: [0, -0.62, 0.78], L: [[0.32, -0.5, 0.8], [-0.4, -0.5, 0.76]], c: [0.6, 0, 0], t: FEET.lungeL }),
];
const SWEEP2 = [
  pose({ R: [[0.12, -0.35, 0.93], [0.88, 0.05, 0.45]], bR: [0.86, 0.22, -0.46], L: [[0.75, -0.5, 0.3], [0.4, 0.1, 0.9]], c: [0.1, 0.66, 0], t: FEET.wide }),
  pose({ R: [[-0.4, -0.3, 0.87], [0.2, 0, 0.98]], bR: [0.1, 0.02, 1], L: [[0.3, -0.35, 0.88], [-0.4, 0, 0.92]], c: [0.16, 0, 0], t: FEET.lungeR }),
  pose({ R: [[-0.85, -0.3, 0.42], [-0.5, 0.05, 0.86]], bR: [-0.92, 0.08, -0.05], L: [[-0.1, -0.3, 0.94], [-0.85, 0, 0.5]], c: [0.1, -0.6, 0], t: FEET.lungeR }),
];
const SPIN2H = pose({ R: [[-0.6, -0.25, 0.75], [-0.15, 0, 0.98]], bR: [-0.45, 0.02, 0.9], L: [[0.1, -0.3, 0.95], [-0.6, 0, 0.8]], c: [0.2, -0.25, 0], t: FEET.wide });

// ---- çift hançer
const LGUARD = [[0.55, -0.55, 0.6], [-0.35, 0.55, 0.75]];
const STAB = [
  pose({ R: [[-0.68, -0.4, -0.6], [-0.15, 0.2, 0.96]], bR: [0.05, 0.1, 1], L: LGUARD, bL: [-0.6, 0.6, 0.5], c: [0.05, -0.62, 0], t: FEET.back }),
  pose({ R: [[-0.2, 0.05, 0.98], [0.1, 0.02, 1]], bR: [0.05, 0, 1], L: [[0.75, -0.45, -0.4], [0.2, 0.2, 0.95]], bL: [0, 0.35, 0.93], c: [0.28, 0.46, 0], t: FEET.lungeR }),
  pose({ R: [[-0.12, 0.05, 0.99], [0.08, 0, 1]], bR: [0.05, -0.02, 1], L: [[0.75, -0.45, -0.45], [0.2, 0.2, 0.95]], bL: [0, 0.35, 0.93], c: [0.32, 0.56, 0], t: FEET.lungeR }),
];
const OPEN = pose({ R: [[-0.8, 0.45, 0.25], [-0.35, 0.92, 0.1]], bR: [0.15, 0.85, -0.5], L: [[0.8, 0.45, 0.25], [0.35, 0.92, 0.1]], bL: [-0.15, 0.85, -0.5], c: [-0.16, 0, 0], t: FEET.back });
const MIDX = pose({ R: [[-0.4, 0.1, 0.9], [0.12, 0.1, 0.98]], bR: [0, 0.35, 0.94], L: [[0.4, 0.1, 0.9], [-0.12, 0.1, 0.98]], bL: [0, 0.35, 0.94], c: [0.18, 0, 0], t: FEET.lungeL });
const CROSSED = pose({ R: [[-0.05, -0.4, 0.9], [0.68, -0.45, 0.55]], bR: [0.75, -0.55, 0.35], L: [[0.05, -0.4, 0.9], [-0.68, -0.45, 0.55]], bL: [-0.75, -0.55, 0.35], c: [0.38, 0, 0], t: FEET.lungeL });
const OUT = pose({ R: [[-0.88, -0.15, 0.42], [-0.85, 0, 0.4]], bR: [-0.8, 0.2, -0.5], L: [[0.88, -0.15, 0.42], [0.85, 0, 0.4]], bL: [0.8, 0.2, -0.5], c: [0.12, 0, 0], t: FEET.lungeL });
const SPIN2 = pose({ R: [[-0.92, -0.05, 0.3], [-0.85, 0.05, 0.5]], bR: [-0.75, 0.02, 0.65], L: [[0.85, -0.35, 0.1], [0.85, -0.1, 0.5]], bL: [0.8, -0.1, 0.55], c: [0.22, -0.3, 0], t: FEET.wide });

// ---- asa
const PALM = [[0.35, -0.1, 0.92], [0, 0.35, 0.93]];
const CAST = [
  pose({ R: [[-0.72, -0.35, -0.4], [-0.3, 0.45, 0.7]], bR: [-0.1, 0.92, -0.35], L: [[0.6, -0.5, 0.4], [-0.35, 0.6, 0.6]], c: [-0.08, -0.4, 0], t: FEET.back }),
  pose({ R: [[-0.32, -0.05, 0.94], [0, 0.2, 0.98]], bR: [0, 0.72, 0.7], L: PALM, c: [0.2, 0.2, 0], t: FEET.lungeR }),
  pose({ R: [[-0.28, 0, 0.96], [0, 0.15, 0.99]], bR: [0, 0.66, 0.75], L: [[0.6, -0.35, 0.65], [0.2, 0.2, 0.95]], c: [0.24, 0.26, 0], t: FEET.lungeR }),
];
const DRUM = [
  pose({ R: [[-0.45, 0.62, 0.62], [-0.05, 0.98, 0.15]], bR: [0, 1, 0.05], L: [[0.55, 0.55, 0.6], [0.2, 0.95, 0.2]], c: [-0.22, 0, 0], t: FEET.stand }),
  pose({ R: [[-0.4, -0.1, 0.9], [-0.05, 0.1, 0.98]], bR: [0, 1, 0.12], L: [[0.55, 0, 0.8], [0.1, 0.2, 0.97]], c: [0.12, 0, 0], t: FEET.wide }),
  pose({ R: [[-0.45, -0.75, 0.45], [-0.05, -0.35, 0.93]], bR: [0, 1, 0.1], L: [[0.75, -0.5, 0.35], [0.6, -0.4, 0.65]], c: [0.42, 0, 0], t: FEET.wide }),
];
const FAN = [
  pose({ R: [[0.25, -0.1, 0.95], [0.75, 0.3, 0.55]], bR: [0.72, 0.62, -0.1], L: [[0.75, -0.4, 0.2], [0.6, 0.3, 0.7]], c: [0.05, 0.6, 0], t: FEET.back }),
  pose({ R: [[-0.3, 0, 0.95], [0, 0.15, 0.98]], bR: [0.05, 0.55, 0.83], L: PALM, c: [0.16, 0, 0], t: FEET.wide }),
  pose({ R: [[-0.9, 0.05, 0.4], [-0.8, 0.2, 0.5]], bR: [-0.75, 0.55, 0.35], L: [[0.7, -0.4, 0.5], [0.3, 0.3, 0.9]], c: [0.1, -0.5, 0], t: FEET.wide }),
];
const BIGCAST = [
  pose({ R: [[-0.5, 0.72, 0.4], [-0.1, 0.98, 0.05]], bR: [0.1, 0.85, -0.5], L: [[0.5, 0.72, 0.4], [-0.1, 0.98, 0.1]], c: [-0.26, 0, 0], t: FEET.back }),
  CAST[1], { ...CAST[2], c: [0.4, 0.2, 0] },
];
/** Göğe çağrı: şimşek, şifa, nara, öfke ve coşku. */
const RAISE = [
  pose({ R: [[-0.5, -0.7, 0.45], [0.2, 0.1, 0.95]], bR: [0.1, 0.8, 0.55], L: [[0.5, -0.7, 0.45], [-0.2, 0.1, 0.95]], c: [0.25, 0, 0], t: FEET.wide }),
  pose({ R: [[-0.68, 0.5, 0.4], [-0.3, 0.92, 0.2]], bR: [-0.1, 0.98, 0.1], L: [[0.68, 0.5, 0.4], [0.3, 0.92, 0.2]], bL: [0.1, 0.98, 0.1], c: [-0.14, 0, 0], t: FEET.wide }),
  pose({ R: [[-0.7, 0.62, 0.3], [-0.3, 0.94, 0.1]], bR: [-0.12, 0.98, 0], L: [[0.7, 0.62, 0.3], [0.3, 0.94, 0.1]], bL: [0.12, 0.98, 0], c: [-0.24, 0, 0], t: FEET.wide }),
];
const hold = (p) => [p, p, p];

/** Sınıfın saldırıları: kombo sırası, h = ağır vuruş, s = atılış yeteneği, l = sıçrayış/sarsıntı, w = kasırga. */
export const STRIKES = {
  yigit: { c: [SLASH, BASH, BACKHAND, LEAPCUT], h: OVERHEAD, s: BASH, w: hold(pose({ ...BACKHAND[2], t: FEET.wide })) },
  barbar: { c: [CHOP, SWEEP2, hold(SPIN2H), [{ ...CHOP[0], t: FEET.air }, CHOP[1], CHOP[2]]], h: CHOP, l: CHOP },
  suikast: { c: [STAB, STAB.map(mirror), [OPEN, MIDX, CROSSED, MIDX, OUT], null, hold(SPIN2)], h: [OPEN, MIDX, CROSSED, MIDX, OUT], s: STAB, v: [OPEN, MIDX, CROSSED], w: hold(SPIN2) },
  saman: { c: [CAST, CAST, DRUM, FAN], h: BIGCAST },
};
STRIKES.ayca = { ...STRIKES.suikast, h: hold(SPIN2) };
STRIKES.demir = STRIKES.barbar;

const KEYS = ['R0', 'R1', 'L0', 'L1', 'bR', 'bL', 'c', 't0', 't1', 't2', 't3'], N = KEYS.length * 3;
const flat = new Map();
const pack = (p) => { let a = flat.get(p); if (!a) flat.set(p, a = Float32Array.from([p.R[0], p.R[1], p.L[0], p.L[1], p.bR, p.bL, p.c, ...p.t].flat())); return a; };
const clamp01 = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => x * x * (3 - 2 * x);

/** Hareketin duruş takımı ve zamanları: { S: pozlar, a: vuruş başı, b: vuruş sonu, dur }. */
export function strikeFor(cls, A) {
  const K = STRIKES[cls];
  if (!K) return null;
  if (A.def) { const S = A.type === 'heavy' ? K.h : K.c[A.step]; return S ? { S, a: A.def.hitStart, b: A.def.hitEnd, dur: A.dur, n: A.def.jump ? 0 : 1 } : null; }
  if (A.type !== 'skill') return null;
  const sk = A.sk, f = sk.fireAt, T = sk.type;
  if (T === 'dash') return K.s && { S: K.s, a: f, b: f + 0.12, dur: A.dur };
  if (T === 'whirl') return K.w && { S: K.w, a: f, b: A.dur - 0.1, dur: A.dur };
  if (T === 'volley') return K.v && { S: K.v, a: f, b: f + 0.12, dur: A.dur };
  if (T === 'quake' || T === 'leap') return K.l && { S: K.l, a: f, b: f + 0.08, dur: A.dur };
  if (T === 'stealth') return null;
  return { S: RAISE, free: 1, a: Math.max(0.12, f - 0.12), b: f + 0.05, dur: A.dur };
}

/** Oyuncudan her karede: hareketin t anındaki pozunu cm.strike'a yazar (st = null: yumuşakça bırakır). */
export function driveStrike(cm, st, act, dt) {
  const s = cm.strike || (st ? (cm.strike = { cur: new Float32Array(N), from: new Float32Array(N), k: 0, act: null, legs: 1 }) : null);
  cm.freeHand = !!st?.free; // göğe çağrıda sol el sapı bırakır (hands.js)
  if (!s) return;
  if (!st) { s.k -= dt * 6.5; s.act = null; if (s.k <= 0) cm.strike = null; return; }
  const P = st.S.map(pack), t = act.t;
  if (s.act !== act) { s.act = act; s.k0 = s.k; if (s.k > 0.05) s.from.set(s.cur); else s.from.set(P[0]); }
  const s0 = st.a - Math.min(0.06, st.a * 0.25), tw = s0 * 0.72;
  let A, B, u;
  if (t < s0) { A = s.from; B = P[0]; u = smooth(clamp01(t / tw)); } // gerilme, sonunda kısa duraklama
  else {
    const q = clamp01((t - s0) / Math.max(0.03, st.b - s0)), m = P.length - 1, x = (1 - (1 - q) ** 1.5) * m, i = Math.min(m - 1, Math.floor(x));
    A = P[i]; B = P[i + 1]; u = x - i;
  }
  for (let i = 0; i < N; i++) s.cur[i] = A[i] + (B[i] - A[i]) * u;
  const rec = clamp01((t - st.b) / Math.max(0.05, st.dur - st.b));
  s.k = Math.max(s.k0 * (1 - clamp01(t / (tw * 0.6))), smooth(clamp01(t / (tw * 0.6)))) * (1 - 0.35 * smooth(rec));
}

const D = [0, 0, 0], V = new THREE.Vector3(), Q = new THREE.Quaternion(), QP = new THREE.Quaternion();
const vec = (a, i) => { D[0] = a[i * 3]; D[1] = a[i * 3 + 1]; D[2] = a[i * 3 + 2]; if (D[0] * D[0] + D[1] * D[1] + D[2] * D[2] < 1e-3) D[2] = 1; return D; };

/** combatPose.applyCombat içinden: pozu kemiklere uygular; ayak yere basacak kadar kalça alçalır. */
export function applyStrike(cm, b) {
  const s = cm.strike, k = Math.min(1, s.k), a = s.cur, lk = k * (1 - Math.min(1, cm.legW || 0));
  const c = [a[18], a[19], a[20]], RP = cm.root.position;
  if (s.y !== undefined && RP.y === s.y) RP.y += s.drop; // kimse sıfırlamadıysa önceki karenin alçalması üst üste binmesin
  cm.root.updateWorldMatrix(false, true);
  const low = () => Math.min(b.FootR.getWorldPosition(V).y, b.FootL.getWorldPosition(V).y);
  const y0 = lk > 0.02 ? low() : 0;
  if (lk > 0.02) {
    const f = ['R', 'L'].map((x) => b['Foot' + x].getWorldQuaternion(new THREE.Quaternion()));
    twist(cm, b.Hips, [0, c[1] * 0.35, 0], lk);
    ['R', 'L'].forEach((x, i) => {
      aim(cm, b['Thigh' + x], b['Shin' + x], vec(a, 7 + i * 2), lk); aim(cm, b['Shin' + x], b['Foot' + x], vec(a, 8 + i * 2), lk);
      const F = b['Foot' + x]; F.parent.getWorldQuaternion(QP); cm.posed.push([F, F.quaternion.clone()]);
      F.quaternion.slerp(Q.copy(QP).invert().multiply(f[i]), 0.85 * lk); F.updateWorldMatrix(false, true);
    });
  }
  twist(cm, b.Chest, c, k); twist(cm, b.Head, [-c[0] * 0.55, -c[1] * 0.62, 0], k); // baş hedefe bakmayı sürdürür
  for (const [x, i] of [['R', 0], ['L', 2]]) { aim(cm, b['UpperArm' + x], b['Forearm' + x], vec(a, i), k); aim(cm, b['Forearm' + x], b['Hand' + x], vec(a, i + 1), k); }
  for (const w of findBlades(cm)) aimBlade(cm, w, vec(a, w.side === 'L' ? 5 : 4), k);
  s.drop = lk > 0.02 ? low() - y0 : 0; RP.y -= s.drop; s.y = RP.y;
  if (s.drop) cm.root.updateWorldMatrix(false, true);
}
