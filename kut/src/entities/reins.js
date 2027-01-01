import * as THREE from 'three';

/*
 * V59.1 · Dizgin (V23'ün kaybolan dizgininin yerine). Binici dizgini sol elinde toplar, sağ eli silaha kalır.
 * İki kayış, ağızlığın iki halkasından (geometri: userData.rein, baş kemiğine bağlı) boynun iki yanından
 * geçip sol avuca gelir. Hız arttıkça gerilir, rahvanda sarkar. Kol iki kemikli çözümle ele götürülür.
 * Bütün kahraman iskeletlerinde ortak kemikler: UpperArmL, ForearmL, HandL. Aynı çizimde iki üzengi de var: ayak bileğini izler, kayışı eyerden iner. Tek çizim, 348 köşe.
 */
const RING = 6, SEG = 17, N = SEG * 2;
const CX = Array.from({ length: RING }, (_, i) => Math.cos((i * Math.PI) / 3)), CY = Array.from({ length: RING }, (_, i) => Math.sin((i * Math.PI) / 3));
const S = new THREE.Vector3(), E = new THREE.Vector3(), H = new THREE.Vector3(), D = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Vector3(), T = new THREE.Vector3(), A = new THREE.Vector3(), Z = new THREE.Vector3(), V = new THREE.Vector3();
/** Üzengi halkası (tabanın ortasına göre, m): düz geniş taban, yuvarlak kemer. 10 nokta x 6 köşe. */
const USTIR = (() => {
  const pts = [[-0.07, 0], [0, -0.004], [0.07, 0]]; for (let i = 0; i < 7; i++) { const a = -0.15 + (i / 6) * (Math.PI + 0.3); pts.push([0.074 * Math.cos(a), 0.075 + 0.074 * Math.sin(a) * (a > 0 && a < Math.PI ? 1.15 : 1)]); }
  const p = [], n = [], idx = [], K = pts.length;
  for (let i = 0; i < K; i++) { const a = pts[(i + K - 1) % K], b = pts[(i + 1) % K], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, base = i < 3;
    for (let k = 0; k < RING; k++) { const r = base ? 0.007 : 0.0085; p.push([pts[i][0] + nx * CX[k] * r, pts[i][1] + ny * CX[k] * r, CY[k] * (base ? 0.036 : 0.013)]); n.push(nx * CX[k], ny * CX[k], CY[k] * (base ? 0.3 : 1)); const q = ((i + 1) % K) * RING, k1 = (k + 1) % RING; idx.push(i * RING + k, q + k, q + k1, q + k1, i * RING + k1, i * RING + k); } }
  return { p, n, idx };
})(), NS = USTIR.p.length, YN = 2 * RING + NS;
const FM = new THREE.Matrix4(), XA = new THREE.Vector3(), YA = new THREE.Vector3(), ZA = new THREE.Vector3();
const INV = new THREE.Matrix4(), QP = new THREE.Quaternion(), QT = new THREE.Quaternion(), Q0 = new THREE.Quaternion();
/** Sol elin yeri: eyere göre [yan, yukarı, ileri] (m). Geniş gövdelilerde biraz daha dışarıda. */
const HAND = { yigit: [0.17, 0.3, 0.4], barbar: [0.2, 0.33, 0.44], suikast: [0.13, 0.3, 0.37], saman: [0.16, 0.31, 0.38], ayca: [0.12, 0.3, 0.36], demir: [0.2, 0.34, 0.46] };
/** Kayışın boyundan açıklığı (m): kürklü geniş boyunlarda daha dışarıdan geçer. */
const WIDE = { BozAyi: 0.27, Tengrik: 0.19, bozayi2: 0.3, gokdiken2: 0.3, tengrik2: 0.21, bozat2: 0.15, tulpar2: 0.15, akgeyik2: 0.15 };

function turn(bone, from, to) {
  bone.parent.getWorldQuaternion(QP).invert();
  QT.setFromUnitVectors(from.normalize().applyQuaternion(QP), to.normalize().applyQuaternion(QP));
  bone.quaternion.premultiply(QT); bone.updateWorldMatrix(false, true);
}

/** Tabanın üzengiye oturan noktası (ağ uzayında): ayak kemiğine bağlı köşelerin en altı, boyun üçte ikisi. */
function sole(g, bone) {
  const p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, b = new THREE.Box3(), v = new THREE.Vector3();
  for (const need of [0.6, 0.3, 0.1]) { // ayağı baldırla paylaşan ağlarda eşik düşer
    for (let i = 0; i < p.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bone) w += sw.getComponent(i, k); if (w > need) b.expandByPoint(v.fromBufferAttribute(p, i)); }
    if (!b.isEmpty()) break;
  }
  return b.isEmpty() ? null : v.set((b.min.x + b.max.x) / 2, b.min.y, b.min.z + (b.max.z - b.min.z) * 0.64).clone();
}

export class Reins {
  /** cm: kahraman modeli · m: binek · mesh: oyuncunun düğümü (kayış onun uzayında çizilir) */
  constructor(cm, m, mesh) {
    this.m = m; this.mesh = mesh; this.t = 0; this.speed = 0; this.seatZ = 0; this.dip = 0; this.dipV = 0; this.lastY = undefined;
    const g = new THREE.BufferGeometry(), idx = [], col = [], nor = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < RING; k++) {
      const a = i * RING + k, b = i * RING + ((k + 1) % RING), brass = i % SEG === 1 || i % SEG === 2;
      if (i % SEG) idx.push(a - RING, b - RING, b, b, a, a - RING);
      col.push(...(brass ? [0.72, 0.42, 0.12] : i % SEG === 9 ? [0.42, 0.16, 0.06] : [0.15, 0.062, 0.028])); nor.push(CX[k], CY[k], 0);
    }
    for (let s = 0; s < 2; s++) { // üzengi kayışı ve halkası
      const o = N * RING + s * YN; for (let k = 0; k < RING; k++) { const k1 = (k + 1) % RING; idx.push(o + k, o + k1, o + RING + k1, o + RING + k1, o + RING + k, o + k); }
      for (let k = 0; k < 2 * RING; k++) { col.push(0.15, 0.062, 0.028); nor.push(CX[k % RING], 0, CY[k % RING]); }
      for (const i of USTIR.idx) idx.push(o + 2 * RING + i); for (let i = 0; i < NS; i++) col.push(0.5, 0.33, 0.12); nor.push(...USTIR.n);
    }
    this.pts = new THREE.BufferAttribute(new Float32Array((N * RING + 2 * YN) * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setIndex(idx); g.setAttribute('position', this.pts); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
    this.line = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })); this.line.frustumCulled = false; this.line.name = 'Dizgin';
  }

  off() { this.line.removeFromParent(); this.speed = this.dip = this.dipV = 0; this.lastY = undefined; }

  dispose() { this.off(); this.line.geometry.dispose(); this.line.material.dispose(); }

  /** Ağızlık: en son takılan koşum (tanrı bineğinde dış örtü) ve baş kemiği. */
  bit() {
    if (this.tack && this.god === this.m.god) return this.tack;
    this.god = this.m.god; this.tack = null; const Y = (this.yeni = this.m.cm?.model.userData.binek); this.m.cm?.model.traverse((o) => { if (o.isSkinnedMesh && (Y || o.geometry.userData.rein)) this.tack = o; }); // V66: yeni gövdede gem halkasının yeri modelin içinde (baş kemiğinin uzayında)
    if (this.tack) { this.head = this.tack.skeleton.bones.findIndex((b) => b.name === 'Head'); this.seatZ = Y ? Y.eyerZ : this.tack.geometry.userData.seatZ || 0; this.wide = WIDE[this.tack.name.split('_')[0]] ?? 0.125; }
    return this.tack && this.head >= 0 ? this.tack : null;
  }

  /** Sol kolu avuç T'ye gelecek biçimde büker; w: ağırlık (eyere otururken 0'dan 1'e). */
  arm(cm, w) {
    const b = cm.bones, u = b.UpperArmL, f = b.ForearmL, h = b.HandL; if (!u || !f || !h) return false;
    cm.posed ??= []; cm.posed.push([u, u.quaternion.clone()], [f, f.quaternion.clone()]); const qu = cm.posed[cm.posed.length - 2][1], qf = cm.posed[cm.posed.length - 1][1];
    u.getWorldPosition(S); f.getWorldPosition(E); h.getWorldPosition(H);
    const a = S.distanceTo(E), c = E.distanceTo(H), d = Math.min(a + c - 0.003, Math.max(Math.abs(a - c) + 0.003, S.distanceTo(T))), m = (a * a - c * c + d * d) / (2 * d);
    D.subVectors(T, S).normalize(); B.set(0.62, -1, -0.34).transformDirection(this.mesh.matrixWorld); B.addScaledVector(D, -B.dot(D)).normalize();
    M.copy(D).multiplyScalar(m).addScaledVector(B, Math.sqrt(Math.max(0, a * a - m * m))); turn(u, V.subVectors(E, S), M);
    f.getWorldPosition(E); h.getWorldPosition(H); turn(f, V.subVectors(H, E), D.subVectors(T, E));
    if (w < 1) { u.quaternion.copy(Q0.copy(qu).slerp(u.quaternion, w)); f.quaternion.copy(Q0.copy(qf).slerp(f.quaternion, w)); u.updateWorldMatrix(false, true); }
    return true;
  }

  /** Ayağın yeri ve yönü (oyuncu uzayında): tabanın ön ortası ağdan bir kez bulunur; kemik döndükçe üzengi de döner. */
  foot(cm, s, w, seat) {
    const nm = s ? 'FootR' : 'FootL', t = s ? -1 : 1; A.set(0.34 * t, seat - 0.7, this.seatZ + 0.14); XA.set(1, 0, 0); YA.set(0, 1, 0); ZA.set(0, 0, 1);
    if (!this.feet) { this.feet = {}; const C = cm.feet; if (C) for (const q of ['L', 'R']) this.feet['Foot' + q] = [C.s[q].m, new THREE.Vector3(0, -C.c.ah, C.c.ball * 0.85)]; /* sonradan takılan çizmeler (feet.js) */ else cm.model.traverse((o) => { if (o.isSkinnedMesh) for (const n of ['FootL', 'FootR']) { const i = o.skeleton.bones.indexOf(cm.bones[n]); const q = i >= 0 && !this.feet[n] && sole(o.geometry, i); if (q) this.feet[n] = [o.skeleton.boneInverses[i], q]; } }); }
    const F = this.feet[nm]; if (!F) return;
    cm.bones[nm].updateWorldMatrix(true, false); FM.multiplyMatrices(cm.bones[nm].matrixWorld, F[0]).premultiply(INV); const e = FM.elements, k = Math.hypot(e[0], e[1], e[2]);
    A.lerp(V.copy(F[1]).applyMatrix4(FM), w);
    if (w > 0.99) { XA.set(e[0], e[1], e[2]).divideScalar(k); YA.set(e[4], e[5], e[6]).divideScalar(k); ZA.set(e[8], e[9], e[10]).divideScalar(k); }
  }

  /** w: eyere oturma (0-1). Oturana kadar kayışın ucu yelenin üstünde bekler. */
  update(cm, m, dt, v, w = 1) {
    const tack = this.bit(); if (!tack) return; const mesh = this.mesh, dt1 = Math.min(dt, 0.05); this.t += dt;
    if (this.line.parent !== mesh) mesh.add(this.line);
    mesh.updateWorldMatrix(true, false); INV.copy(mesh.matrixWorld).invert(); const sk = tack.skeleton, bone = sk.bones[this.head]; bone.updateWorldMatrix(true, false);
    const seat = m.saddleY + m.body.position.y; this.speed += (Math.min(1, v / 12) - this.speed) * (1 - Math.exp(-dt1 * 8));
    const hop = seat - (this.lastY ?? seat); this.lastY = seat; this.dipV += (-this.dip * 116 - this.dipV * 14) * dt1 - Math.max(-0.15, Math.min(0.15, hop * 4)); this.dip = Math.max(-0.036, Math.min(0.036, this.dip + this.dipV * dt1));
    const s = this.speed, P = HAND[cm.heroKind] || HAND.yigit; T.set(P[0], seat + P[1] + 0.03 * s + this.dip, this.seatZ + P[2] + 0.05 * s).applyMatrix4(mesh.matrixWorld);
    // Avuç: bilekten kol yönünde birkaç santim ileri
    const has = this.arm(cm, w); if (has) { cm.bones.HandL.getWorldPosition(H); cm.bones.ForearmL.getWorldPosition(E); Z.subVectors(H, E).normalize().multiplyScalar(0.075).add(H).applyMatrix4(INV); } else Z.set(P[0], seat + P[1], P[2]);
    Z.lerp(V.set(0.02, seat + 0.12, 0.5), 1 - w);
    const [x, y, z] = this.yeni ? [0, 0, 0] : tack.geometry.userData.rein, p = this.pts;
    for (let side = 0; side < 2; side++) {
      const t = side ? 1 : -1; (this.yeni ? A.fromArray(this.yeni.gem[side]) : A.set(x * t, y, z - 0.03).applyMatrix4(sk.boneInverses[this.head])).applyMatrix4(bone.matrixWorld).applyMatrix4(INV);
      for (let i = 0; i < SEG; i++) {
        const k = i / (SEG - 1), o = 4 * k * (1 - k), out = Math.sin(Math.PI * Math.min(1, k * 1.25)) * this.wide, px = A.x + (Z.x + 0.012 * t - A.x) * k + t * out, py = A.y + (Z.y - A.y) * k - o * (0.115 - 0.06 * s + 0.011 * Math.sin(this.t * 5.3 - k * 3) + this.dip), pz = A.z + (Z.z - A.z) * k, r = i === 1 || i === 2 ? 0.017 : i > SEG - 3 ? 0.013 : 0.0115;
        for (let q = 0; q < RING; q++) p.setXYZ((side * SEG + i) * RING + q, px + r * CX[q], py + r * CY[q], pz);
      }
    }
    // Üzengi: tabanın altında; binici oturana kadar eyerin yanında sarkar
    const zs = this.seatZ, fx = USTIR.p;
    for (let s = 0; s < 2; s++) {
      const t = s ? -1 : 1; this.foot(cm, s, w, seat); E.copy(A).addScaledVector(YA, 0.16);
      let o = N * RING + s * YN; for (let e = 0; e < 2; e++) for (let k = 0; k < RING; k++) p.setXYZ(o++, (e ? E.x : 0.2 * t) + 0.004 * CX[k], e ? E.y : seat - 0.03, (e ? E.z : zs + 0.02) + 0.015 * CY[k]);
      for (let k = 0; k < NS; k++) { V.copy(A).addScaledVector(XA, fx[k][0]).addScaledVector(YA, fx[k][1]).addScaledVector(ZA, fx[k][2]); p.setXYZ(o++, V.x, V.y, V.z); }
    }
    p.needsUpdate = true;
  }
}
