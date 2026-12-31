import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { giydir, iskelet } from './hayvanGovde.js';

/**
 * V64 · Kara Atlı'nın yeni gövdesi: at (karaat2.glb) ve binicisi (atli2.glb) iki ayrı ağ, binici atın sırtına bağlı kendi iskeletinde.
 * Atın bacakları kurdunki gibi hesaplanır: basan toynak yerinde kalır, arazinin eğimine oturur; adım yürüyüşten dörtnala geçer, şaha kalkınca
 * arka toynaklar yerden kesilmez. Binicinin duruşları yön olarak yazılıdır (uyluk, kol, kargı nereye baksın), geçişler aralarında karışır.
 */
const { sin, cos, PI, max, min, abs, atan2, sqrt, acos } = Math, TAU = PI * 2, RAD = PI / 180;
const S1 = [-0.479, 0], AT = [
  ['Back', -1, 0, 1.26, 0], ['Ruff', 0, 0, 0.08, 0.55], ['Head', 1, 0, 0.49, 0.44], ['Jaw', 2, 0, -0.07, 0.12], ['Tail0', 0, 0, 0.13, -0.748], ['Tail1', 4, 0, -0.26, -0.06], ['Tail2', 5, 0, -0.26, -0.06],
  ['OnL', 0, 0.18, 0, 0.55], ['OnAltL', 7, 0, S1[0], -0.07], ['OnBilekL', 8, 0, -0.378, 0.08], ['OnToyL', 9, 0, -0.303, -0.01],
  ['OnR', 0, -0.18, 0, 0.55], ['OnAltR', 11, 0, S1[0], -0.07], ['OnBilekR', 12, 0, -0.378, 0.08], ['OnToyR', 13, 0, -0.303, -0.01],
  ['ArkL', 0, 0.18, 0, -0.55], ['ArkAltL', 15, 0, S1[0], 0.16], ['ArkBilekL', 16, 0, -0.378, -0.27], ['ArkToyL', 17, 0, -0.303, 0.11],
  ['ArkR', 0, -0.18, 0, -0.55], ['ArkAltR', 19, 0, S1[0], 0.16], ['ArkBilekR', 20, 0, -0.378, -0.27], ['ArkToyR', 21, 0, -0.303, 0.11],
];
const ang = (y, z) => atan2(z, y), len = (y, z) => sqrt(y * y + z * z), turn = (y, z, a) => { const c = cos(a), s = sin(a); return [y * c - z * s, y * s + z * c]; };
const mk = (u, back) => { const p = (i) => [AT[i][3], AT[i][4]], a = p(u + 1), b = p(u + 2), c = p(u + 3); return { u, back, x: AT[u][2], l1: len(...a), l2: len(...b), a1: ang(...a), a2: ang(...b), c }; };
const LEG = [mk(7, 0), mk(11, 0), mk(15, 1), mk(19, 1)], HOME = [0.55, 0.55, -0.55, -0.55], TOY = 0.10; // toynağın duruştaki yeri (z) ve bukağının yerden yüksekliği
const wrap = (a) => atan2(sin(a), cos(a)), mix = (a, b, k) => a + (b - a) * k, sat = (x) => max(0, min(1, x)), ease = (t) => t * t * (3 - 2 * t);
const WALK = [0.25, 0.75, 0, 0.5], RUN = [0.46, 0.6, 0, 0.13]; // sol ön, sağ ön, sol arka, sağ arka
/** Şaha kalkmış ön bacaklar: omuz, dirsek, diz, bukağı (derece) */
const SAHA = [[-34, 92, 24, 30], [-52, 76, 24, 34]];

// ------------------------------------------------------------------ binici
/** Yön: model eksenlerinde kemiğin ucu nereye baksın ('d') ya da dönme ('e', derece). Sağ el kargının yönüdür. */
const OTUR = { ThighL: [0.66, -0.52, 0.54], ThighR: [-0.66, -0.52, 0.54], ShinL: [0.02, -1, -0.2], ShinR: [-0.02, -1, -0.2], FootL: [0.3, 0.06, 1], FootR: [-0.3, 0.06, 1], UpperArmL: [0.34, -0.88, 0.3], ForearmL: [-0.62, -0.02, 0.78], HandL: [-0.15, 1, 0.1], Cape: [0, -0.93, -0.36], CapeMid: [0, -0.62, -0.78], CapeHem: [0, -0.60, -0.80] };
const UC = { Cape: [0, -0.3, -0.95], CapeMid: [0, -0.05, -1], CapeHem: [0, -0.22, -0.97] };
const DUR = {
  bekle: { ...OTUR, Chest: { e: [3, -4, 0] }, Head: { e: [4, 0, 0] }, UpperArmR: [-0.44, -0.89, 0.02], ForearmR: [-0.3, 0.3, 0.88], HandR: [-0.1, 1, 0.03] },
  hucum: { ...OTUR, ...UC, Hips: { e: [12, 0, 0] }, Chest: { e: [34, -10, 0] }, Head: { e: [10, 0, 0] }, ThighL: [0.62, -0.5, 0.6], ThighR: [-0.62, -0.5, 0.6], ShinL: [0.02, -0.94, -0.36], ShinR: [-0.02, -0.94, -0.36], UpperArmR: [-0.5, -0.76, -0.42], ForearmR: [-0.16, -0.66, 0.73], HandR: [0.1, -0.12, 1], UpperArmL: [0.42, -0.88, 0.2], ForearmL: [-0.62, -0.36, 0.7] },
  gerDurt: { ...OTUR, Chest: { e: [4, -34, 0] }, Head: { e: [6, 4, 0] }, UpperArmR: [-0.5, -0.62, -0.6], ForearmR: [-0.3, -0.12, 0.94], HandR: [0.12, -0.16, 1] },
  durt: { ...OTUR, Chest: { e: [20, 26, 0] }, Head: { e: [8, 4, 0] }, UpperArmR: [-0.3, -0.5, 0.82], ForearmR: [-0.02, -0.2, 0.98], HandR: [0.04, -0.24, 1] },
  gerSav: { ...OTUR, Chest: { e: [2, -44, 0] }, Head: { e: [4, 6, 0] }, UpperArmR: [-0.86, -0.32, -0.1], ForearmR: [-0.82, 0.12, 0.42], HandR: [-0.95, 0.08, 0.3] },
  sav: { ...OTUR, Chest: { e: [14, 46, 0] }, Head: { e: [6, 6, 0] }, UpperArmR: [-0.12, -0.5, 0.86], ForearmR: [0.5, -0.12, 0.86], HandR: [0.9, -0.2, 0.42] },
  saha: { ...OTUR, Chest: { e: [38, -8, 0] }, Head: { e: [22, 0, 0] }, UpperArmR: [-0.66, 0.1, 0.6], ForearmR: [-0.2, 0.86, 0.46], HandR: [-0.25, 0.8, 0.6], UpperArmL: [0.36, -0.5, 0.78] },
  sars: { ...OTUR, Hips: { e: [-8, 0, 0] }, Chest: { e: [-24, 12, 0] }, Head: { e: [-14, 10, 0] }, UpperArmR: [-0.72, -0.62, 0.1], ForearmR: [-0.5, 0.2, 0.84], HandR: [-0.4, 0.9, 0.1] },
};
const AD = Object.keys(DUR), BQ = [0.12006, 0.13878, 0.01499, 0.9829], BB = [-0.0913, 0.1392, 0.98605], ALT = { UpperArm: 'Forearm', Forearm: 'Hand', Thigh: 'Shin', Shin: 'Foot', Cape: 'CapeMid', CapeMid: 'CapeHem' };
const cozulmus = new Map();
/** Yazılı duruşları kemiklerin yerel dönmelerine çevirir (bir kez). Üst kemikten alta doğru yürür. */
function coz(sm) {
  if (cozulmus.has(sm.geometry)) return cozulmus.get(sm.geometry);
  const V = (a) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion(), L = sm.skeleton.bones, R = {}, out = {};
  L.forEach((b, i) => { const p = V([0, 0, 0]), q = Q(), s = V([1, 1, 1]); sm.skeleton.boneInverses[i].clone().invert().decompose(p, q, s); R[b.name] = { p, q, u: b.parent?.isBone ? b.parent.name : null }; });
  for (const ad of AD) {
    const P = DUR[ad], o = (out[ad] = []);
    for (const b of L) {
      const r = R[b.name], yan = /^(Upper|Fore|Thigh|Shin|Foot|Hand|Toe).*[LR]$/.test(b.name) ? b.name.slice(-1) : '', kok = yan ? b.name.slice(0, -1) : b.name, u = r.u && R[r.u], t = P[b.name], D0 = u ? u.D.clone() : Q(); let D = D0;
      if (t?.e) D = Q().setFromEuler(new THREE.Euler(...t.e.map((x) => x * RAD), 'YXZ'));
      else if (t) {
        const h = V(t).normalize();
        if (kok === 'Hand') { const s = yan === 'R' ? -1 : 1, F = R['Forearm' + yan].D; D = F.clone().multiply(new THREE.Quaternion(BQ[0], BQ[1] * s, BQ[2] * s, BQ[3])); D.premultiply(Q().setFromUnitVectors(V([BB[0] * s, BB[1], BB[2]]).applyQuaternion(F), h)); }
        else { const alt = ALT[kok] && R[ALT[kok] + yan], v = kok === 'Foot' ? V([0, 0, 1]) : alt ? alt.p.clone().sub(r.p).normalize() : V([0, -1, -0.15]).normalize(); D = Q().setFromUnitVectors(v.applyQuaternion(D0), h).multiply(D0); }
      }
      r.D = D; r.w = D.clone().multiply(r.q); o.push(u ? u.w.clone().invert().multiply(r.w) : r.w.clone());
    }
  }
  cozulmus.set(sm.geometry, out); return out;
}

export function makeAtli(yedek, binici = 'models/atli2.glb') {
  const { root, B, list } = iskelet(AT), sele = new THREE.Group(), K = {}, W = Object.fromEntries(AD.map((a) => [a, a === 'bekle' ? 1 : 0])), M = root.matrixWorld.elements;
  sele.position.set(0, 0.7 - 1.26, -0.07); B.Back.add(sele); let bin = null, D = null, otur = 0; // binicinin kemikleri, duruşların sırasıyla; otur: kalçanın eyere göre yüksekliği
  giydir(root, 'models/karaat2.glb', B, {}, { isik: 1.5, yaricap: 2.4, merkez: [0, 1.4, 0.1], yedek });
  giydir(root, binici, K, {}, { isik: 1.3, yaricap: 2.6, merkez: [0, 2, 0.2], kok: sele, hazir: (sm) => { D = coz(sm); bin = sm.skeleton.bones.map((b) => K[b.name]); otur = 1.107 - K.Hips.position.y; } });
  const S = { at: 0, cyc: Math.random(), run: 0, rear: 0, c: 0, y: [0, 0, 0, 0], look: 0, seed: Math.random() * 9, tx: 0, tv: 0, yaw: 0, vur: 0 };

  root.userData.act = (ph, sp0, w, hit, e) => {
    const st = e?.state, m = e?.move, kargi = m?.lunge > 8, kos = kargi && st === 'strike', sp = kos ? max(sp0, 11) : sp0, s = sqrt(M[8] * M[8] + M[10] * M[10]) || 1;
    const dt = min(0.05, abs(ph - S.at) / (1 + sp0 * 0.26)); S.at = ph; const f = 1 - Math.exp(-9 * dt), T = ph + S.seed, k = sat(sp / 0.9), dead = st === 'dead' ? 1 : 0, hurt = st === 'hurt' || st === 'stun' ? sin(PI * min(1, (e.stateT || 0) / 0.45)) * 0.8 + 0.2 : 0;
    S.run += (sat((sp - 3.6) / 2.6) - S.run) * f; S.rear += ((m?.wave && st === 'windup' ? ease(sat(w * 1.25)) : 0) - S.rear) * (1 - Math.exp(-(st === 'strike' ? 26 : 10) * dt)); S.c += ((kargi && (st === 'windup' || st === 'strike') ? 1 : 0) - S.c) * f;
    const R = S.run, rr = S.rear, beta = mix(0.62, 0.3, R), hz = mix(0.62 + 0.3 * sp, 1.42 + 0.045 * sp, R), amp = min(mix(0.36, 0.52, R), (sp / s) * (beta / hz) * 0.5) * (1 - dead); S.cyc += dt * hz * (sp > 0.05 ? 1 : 0); const gal = S.cyc * TAU, nefes = sin(T * 1.7) * (1 - k);
    // --- arazi: dört toynağın altındaki yükseklik
    const ax = M[0] / s, az = M[2] / s, fx = M[8] / s, fz = M[10] / s, near = M[13] !== 0; let mean = 0;
    for (let i = 0; i < 4; i++) { const h = near ? max(-0.5, min(0.5, (heightAt(M[12] + (ax * LEG[i].x + fx * HOME[i]) * s, M[14] + (az * LEG[i].x + fz * HOME[i]) * s) - M[13]) / s)) : 0; S.y[i] += (h - S.y[i]) * (S.set ? min(1, f * 1.6) : 1); mean += S.y[i] * 0.25; } S.set = true;
    const pit = atan2((S.y[2] + S.y[3] - S.y[0] - S.y[1]) * 0.5, 1.1) * 0.85, dur2 = kargi && st === 'windup' ? w : 0; // hücumdan önce at çöker, eşinir
    const bp = pit + R * 0.075 * cos(gal + 0.5) - 0.8 * rr + 0.06 * dur2 + 0.06 * hurt, by = 1.26 + mean + R * 0.055 * sin(gal - 0.7) + (1 - R) * k * 0.012 * sin(gal * 2) + 0.004 * nefes + 0.16 * rr - 0.05 * dur2 - 0.05 * hurt - 0.02 * R;
    B.Back.position.set(0, by, -0.2 * rr - 0.05 * dur2); B.Back.rotation.set(bp, 0, 0.08 * hurt + 0.015 * k * (1 - R) * sin(gal));
    // --- bacaklar
    for (let i = 0; i < 4; i++) {
      const L = LEG[i], q1 = turn(AT[L.u][3], AT[L.u][4], bp), hy = by + q1[0], hz2 = B.Back.position.z + q1[1]; let p = (S.cyc + mix(WALK[i], RUN[i], R)) % 1; if (p < 0) p += 1;
      let z = HOME[i] + (L.back ? 0.08 : 0.03) * R, y = 0, sw = 0, tip = 0;
      if (p < beta) { const t = p / beta; z += amp * (1 - 2 * t); tip = (max(0, t - 0.72) / 0.28) * 0.45 * k; } else { sw = (p - beta) / (1 - beta); z += amp * (-1 + 2 * ease(sw)); y = sin(PI * sw ** 0.8) * mix(0.13, 0.30, R) * k; tip = 0.45 * k * (1 - ease(min(1, sw * 1.6))); }
      const lift = sin(PI * sw) * k; if (!L.back && i === 0 && dur2 > 0 && sp < 1) { const es = max(0, sin(T * 7)) * dur2; y += 0.2 * es; z += 0.12 * es; } // ön ayağıyla yeri eşeler
      y += S.y[i]; const curl = (L.back ? 0.55 : 1.15) * lift * mix(0.8, 1.15, R) + tip * (L.back ? 0.5 : 0.75), wr = turn(-L.c[0], -L.c[1], curl), fy = y + TOY + tip * 0.05;
      let dy = fy + wr[0] - hy, dz = z + wr[1] - hz2, d = sqrt(dy * dy + dz * dz); const mx = (L.l1 + L.l2) * 0.997; if (d > mx) { dy *= mx / d; dz *= mx / d; d = mx; } d = max(d, abs(L.l1 - L.l2) + 0.02);
      const ca = acos(max(-1, min(1, (L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d)))) * (L.back ? -1 : 1), A1 = ang(dy, dz) + ca, ky = L.l1 * cos(A1), kz = L.l1 * sin(A1), A2 = ang(dy - ky, dz - kz), r1 = wrap(A1 - L.a1), r2 = wrap(A2 - L.a2);
      const r = [wrap(r1 - bp), wrap(r2 - r1), wrap(curl - r2), curl * (sw ? 0.6 : -0.9) + pit * 0.7 * (1 - lift)];
      if (!L.back && rr > 0.01) { const H = SAHA[i], q = sin(T * 6 + i * 2.2) * 9; for (let j = 0; j < 4; j++) r[j] = mix(r[j], (H[j] + (j < 2 ? q * (j ? -1 : 1) : 0)) * RAD, min(1, rr * 1.4)); }
      for (let j = 0; j < 4; j++) list[L.u + j].rotation.x = r[j]; list[L.u].rotation.z = (L.x > 0 ? 1 : -1) * 0.02 * (1 + dur2);
    }
    // --- boyun, baş, kuyruk
    let want = (1 - k) * 0.4 * sin(T * 0.43) * abs(sin(T * 0.31)); const P = e?.engaged && e.game?.player?.pos; if (P && e.pos) want = max(-0.5, min(0.5, wrap(atan2(P.x - e.pos.x, P.z - e.pos.z) - atan2(fx, fz)))); S.look += (want - S.look) * f * 0.6;
    B.Ruff.rotation.set(0.16 + 0.2 * R - (1 - R) * k * 0.05 * sin(gal * 2) - R * 0.12 * cos(gal + 0.6) + 0.45 * rr + 0.16 * dur2 + 0.03 * nefes - pit * 0.5 - 0.25 * hurt, S.look * 0.5, 0);
    B.Head.rotation.set(0.12 - 0.16 * R + 0.28 * rr + 0.10 * dur2 + 0.03 * sin(T * 1.9) * (1 - k) - 0.2 * hurt + max(0, sin(T * 0.8) - 0.9) * 3 * (1 - k) * sin(T * 9), S.look * 0.5, 0); B.Jaw.rotation.x = 0.1 + 0.2 * R + 0.3 * rr + 0.25 * hurt + 0.05 * sin(T * 2.6);
    const yaw = atan2(fx, fz); if (dt > 0) { const dv = max(-8, min(8, wrap(yaw - S.yaw) / dt)); S.tv += (-40 * S.tx - 7 * S.tv - dv * 9) * dt; S.tx = max(-0.7, min(0.7, S.tx + S.tv * dt)); } S.yaw = yaw; const up = 0.08 + 0.72 * R + 0.2 * rr;
    B.Tail0.rotation.set(up - bp * 0.6 + 0.05 * k * sin(gal * 2), S.tx * 0.6, 0.06 * sin(T * 1.3) + S.tx * 0.4); B.Tail1.rotation.set(0.1 * R + 0.1 * R * sin(gal - 1), 0, S.tx * 0.5 + 0.08 * sin(T * 1.3 - 0.8)); B.Tail2.rotation.set(0.05 * R + 0.12 * R * sin(gal - 1.8), 0, S.tx * 0.5 + 0.1 * sin(T * 1.3 - 1.6));
    if (!bin) return;
    // --- binici
    const ger = st === 'windup' && !kargi && !m?.wave, vur = st === 'strike' && !kargi, genis = m?.arc > 2; if (vur && !m?.wave) S.vur = 0.22; else S.vur = max(0, S.vur - dt);
    const Hd = { hucum: S.c, saha: m?.wave && (ger || st === 'windup') ? 1 : 0, gerDurt: ger && !genis ? 1 : 0, gerSav: ger && genis ? 1 : 0, durt: S.vur > 0 && !genis ? 1 : 0, sav: S.vur > 0 && genis ? 1 : 0, sars: hurt }; let top = 0;
    for (const a of AD) { if (a === 'bekle') continue; const h = Hd[a] || 0, hiz = a === 'durt' || a === 'sav' ? 24 : a === 'hucum' ? 40 : 9; W[a] += (h - W[a]) * (1 - Math.exp(-hiz * dt)); top += W[a]; }
    const n = top > 1 ? 1 / top : 1; W.bekle = max(0, 1 - top);
    for (let i = 0; i < bin.length; i++) {
      const q0 = D.bekle[i], b = bin[i], kum = b.name.startsWith('Cape'); let x = 0, y = 0, z = 0, q = 0;
      for (const a of AD) { let g = a === 'bekle' ? W.bekle : W[a] * n; if (kum) g = a === 'bekle' ? 1 - R : a === 'hucum' ? R : 0; if (g < 0.002) continue; const u = D[a][i], sg = u.dot(q0) < 0 ? -g : g; x += u.x * sg; y += u.y * sg; z += u.z * sg; q += u.w * sg; }
      const l = 1 / (sqrt(x * x + y * y + z * z + q * q) || 1); b.quaternion.set(x * l, y * l, z * l, q * l);
    }
    if (K.Chest) { K.Chest.rotateX(-bp * 0.55 * (1 - rr) + 0.03 * k * sin(gal * (R > 0.5 ? 1 : 2) - 0.6) + 0.012 * nefes); K.Head.rotateY(S.look * 0.7); }
    if (K.Cape) { K.Cape.rotateX(0.05 * sin(T * 2.1) + 0.05 * R * sin(T * 8)); K.CapeMid.rotateX(0.07 * sin(T * 2.1 - 0.8) + 0.09 * R * sin(T * 8 - 1)); K.CapeHem.rotateX(0.09 * sin(T * 2.1 - 1.6) + 0.13 * R * sin(T * 8 - 2)); }
    sele.position.y = 0.7 - 1.26 + otur + (R * 0.03 * cos(gal) + (1 - R) * k * 0.008 * sin(gal * 2));
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}
