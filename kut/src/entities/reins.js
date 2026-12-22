import * as THREE from 'three';

function riderViews(e) {
  let t = [],
    n = e.heroKind;
  return (
    e.model.traverse((r) => {
      if (!r.isSkinnedMesh || r === e.trimMesh) return;
      let i = r.geometry,
        a = i.attributes,
        o = r.material.name,
        s = r.skeleton,
        c = new THREE.Vector3(),
        l = new THREE.Vector3(),
        u = new THREE.Quaternion(),
        d = new THREE.Vector3(),
        f;
      for (let e = 0; e < a.position.count; e++) {
        let p = a.skinIndex.getX(e),
          m = p === 9 ? -1 : 1;
        if (n === `barbar` && p === 31)
          (l.set(0.27, 1.17, 0.36), u.setFromEuler(new THREE.Euler(0, 0, 1.03)), d.set(0, 1.31, -0.265));
        else if (n === `saman` && p === 37)
          (l.set(-0.46, 0.93, 0.27), u.setFromEuler(new THREE.Euler(-0.25, 0, -0.43)), d.set(-0.05, 1.23, -0.27));
        else if (n === `yigit` && p === 21 && o !== `Bozkir`)
          (l.set(0.79, 1.6, 0), u.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), d.set(0, 1.3, -0.29));
        else if (n === `yigit` && p === 9 && o !== `Bozkir`)
          (l.set(-0.78, 1.42, 0), u.setFromEuler(new THREE.Euler(2.68, 0, 0)), d.set(-0.28, 1.04, -0.05));
        else if (n === `suikast` && (p === 9 || p === 21) && [`brass`, `storm`, `steel`, `dark`, `cyan`].includes(o))
          (l.set(0.78 * m, 1.42, 0), u.setFromEuler(new THREE.Euler(2.32, 0, 0)), d.set(0.24 * m, 1.05, -0.04));
        else continue;
        (f || ((f = i.clone()), t.push([r, i, f])),
          c.fromBufferAttribute(a.position, e).sub(l).applyQuaternion(u).add(d),
          f.attributes.position.setXYZ(e, c.x, c.y, c.z),
          c.fromBufferAttribute(a.normal, e).applyQuaternion(u),
          f.attributes.normal.setXYZ(e, c.x, c.y, c.z),
          f.attributes.skinIndex.setXYZW(
            e,
            s.bones.findIndex((e) => e.name === `Chest`),
            0,
            0,
            0,
          ),
          f.attributes.skinWeight.setXYZW(e, 1, 0, 0, 0));
      }
    }),
    t
  );
}
let l6 = new THREE.Vector3();
let u6 = new THREE.Vector3();
let d6 = new THREE.Vector3();
let f6 = new THREE.Vector3();
let p6 = new THREE.Vector3();
let m6 = new THREE.Vector3();
let h6 = new THREE.Vector3();
let g6 = new THREE.Vector3();
let _6 = new THREE.Matrix4();
let v6 = new THREE.Quaternion();
let y6 = new THREE.Quaternion();
function b6(e, t, n) {
  (e.parent.getWorldQuaternion(v6).invert(),
    y6.setFromUnitVectors(t.normalize().applyQuaternion(v6), n.normalize().applyQuaternion(v6)),
    e.quaternion.premultiply(y6),
    e.updateMatrixWorld(!0));
}
function x6(e, t, n, r) {
  let i = e.bones,
    a = t < 0 ? `R` : `L`,
    o = i[`UpperArm` + a],
    s = i[`Forearm` + a],
    c = i[`Hand` + a];
  if (!o || !s || !c) return;
  let l = e.ride.saved,
    u = t < 0 ? 0 : 2;
  ((l[u][0] = o),
    l[u][1].copy(o.quaternion),
    (l[u + 1][0] = s),
    l[u + 1][1].copy(s.quaternion),
    e.posed.push(l[u], l[u + 1]),
    o.getWorldPosition(l6),
    s.getWorldPosition(u6),
    c.getWorldPosition(d6));
  let d = l6.distanceTo(u6),
    f = u6.distanceTo(d6),
    p = Math.min(d + f - 0.002, Math.max(Math.abs(d - f) + 0.002, l6.distanceTo(n))),
    m = (d * d - f * f + p * p) / (2 * p);
  (f6.subVectors(n, l6).normalize(),
    p6.set(t * 0.58, -1, -0.28).transformDirection(r.matrixWorld),
    p6.addScaledVector(f6, -p6.dot(f6)).normalize(),
    m6
      .copy(f6)
      .multiplyScalar(m)
      .addScaledVector(p6, Math.sqrt(Math.max(0, d * d - m * m))),
    b6(o, h6.subVectors(u6, l6), m6),
    s.getWorldPosition(u6),
    c.getWorldPosition(d6),
    b6(s, h6.subVectors(d6, u6), g6.subVectors(n, u6)));
}
function S6(e, t, n) {
  return n.applyMatrix4(e.boneInverses[t]).applyMatrix4(e.bones[t].matrixWorld).applyMatrix4(_6);
}
function C6(e) {
  let t = [],
    n = e.boneInverses.map((e) => new THREE.Quaternion().setFromRotationMatrix(e.clone().extractRotation(e)).invert()),
    r = new THREE.Vector3(0, 0, 1);
  for (let i of [-1, 1]) {
    let a = i < 0 ? 9 : 21;
    for (let o = 1; o <= 8; o++) {
      let s = e.bones[a + o],
        c = e.bones.indexOf(s.parent);
      if (c < 0) continue;
      let l = (o % 2 ? 1.31 : 1.14) + 0.035 * Math.floor((o - 1) / 2),
        u = n[c]
          .clone()
          .invert()
          .multiply(new THREE.Quaternion().setFromAxisAngle(r, -i * l))
          .multiply(n[a + o]);
      t.push([s, new THREE.Quaternion(), u]);
    }
  }
  return t;
}
let w6 = Array.from({ length: 6 }, (e, t) => Math.cos((t * Math.PI) / 3));
let T6 = Array.from({ length: 6 }, (e, t) => Math.sin((t * Math.PI) / 3));
/**
 * V23 · Binekte dizgin: atın başındaki halkadan binicinin ellerine giden iki ip (6 kenarlı tüp, her
 * karede güncellenir), kollar için iki kemikli IK, parmak kavrama pozu. Silah binerken sırta asılır
 * (riderViews: silahın üçgenleri gövde kemiğine yeniden bağlanır), inerken geri alınır.
 */
export class Reins {
  constructor(e, t, n) {
    ((this.saved = Array.from({ length: 4 }, () => [null, new THREE.Quaternion()])),
      (this.views = riderViews(e)),
      (this.mesh = n));
    let r = new THREE.BufferGeometry(),
      i = [],
      a = [];
    this.points = new THREE.BufferAttribute(new Float32Array(612), 3).setUsage(THREE.DynamicDrawUsage);
    for (let e = 0; e < 34; e++)
      for (let t = 0; t < 6; t++) {
        let n = e * 6 + t,
          r = e * 6 + ((t + 1) % 6);
        (e % 17 && a.push(n - 6, r - 6, r, r, n, n - 6),
          i.push(...(t === 0 || e % 17 == 2 || e % 17 == 14 ? [0.8, 0.43, 0.12] : [0.095, 0.035, 0.015])));
      }
    (r.setIndex(a),
      r.setAttribute(`position`, this.points),
      r.setAttribute(`color`, new THREE.BufferAttribute(new Float32Array(i), 3)),
      (this.line = new THREE.Mesh(r, new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.71, side: 2 }))),
      (this.line.frustumCulled = !1),
      (this.t = 0),
      (this.m = t),
      (this.fingers = C6(e.trimMesh.skeleton)),
      (this.speed = 0),
      (this.tension = 0),
      (this.offset = 0),
      (this.target = new THREE.Vector3()));
  }
  off() {
    for (let [e, t] of this.views) e.geometry = t;
    (this.line.removeFromParent(), (this.speed = this.tension = this.offset = 0), (this.lastY = void 0));
  }
  dispose() {
    (this.off(), this.line.geometry.dispose(), this.line.material.dispose());
    for (let [, , e] of this.views) e.dispose();
  }
  /** free: sağ el savuruyor; silah sırttan ele geçer, dizgin sol elde kalır. */
  update(e, t, n, r, free = !1) {
    if (free !== !!this.free) {
      this.free = free;
      for (let [e, t, n] of this.views) e.geometry = free ? t : n;
    }
    if (!this.line.parent) {
      this.mesh.add(this.line);
      for (let [e, o, t] of this.views) e.geometry = free ? o : t;
    }
    if (!t.cm) return;
    if (!this.tack) {
      if (
        (t.cm.model.traverse((e) => {
          e.geometry?.userData.rein && (this.tack = e);
        }),
        !this.tack)
      )
        return;
      this.head = this.tack.skeleton.bones.findIndex((e) => e.name === `Head`);
    }
    let i = this.mesh,
      a = this.tack.skeleton,
      [o, s, c] = this.tack.geometry.userData.rein;
    ((this.t += n), _6.copy(i.matrixWorld).invert(), a.bones[this.head].updateWorldMatrix(!0, !1));
    let l = t.saddleY + t.body.position.y,
      u = Math.min(n, 0.05),
      d = Math.min(1, r / 12);
    this.speed += (d - this.speed) * (1 - Math.exp(-u * 8));
    let f = l - (this.lastY ?? l);
    ((this.lastY = l),
      (this.tension += (-this.offset * 116 - this.tension * 14) * u - Math.max(-0.15, Math.min(0.15, f * 4))),
      (this.offset = Math.max(-0.036, Math.min(0.036, this.offset + this.tension * u))));
    for (let t of this.fingers) if (!free) (t[1].copy(t[0].quaternion), e.posed.push(t), t[0].quaternion.copy(t[2]));
    for (let t of free ? [1, -1] : [-1, 1]) {
      if (!(free && t < 0)) x6(
        e,
        t,
        this.target
          .set(
            (0.163 + 0.016 * this.speed) * t,
            l + 0.286 + 0.033 * this.speed + this.offset + 0.008 * t,
            0.391 + 0.054 * this.speed - 0.4 * this.offset,
          )
          .applyMatrix4(i.matrixWorld),
        i,
      );
      let n = S6(a, this.head, l6.set(o * t, s, c - 0.034)),
        h = free ? 1 : t,
        r = S6(e.trimMesh.skeleton, h < 0 ? 9 : 21, u6.set(0.78 * h, 1.42, 0));
      for (let i = 0; i <= 16; i++) {
        let a = i / 16,
          o = 4 * a * (1 - a);
        (f6.lerpVectors(n, r, a),
          (f6.y -= o * (0.112 - 0.055 * this.speed + 0.011 * Math.sin(this.t * 5.3 - a * 3) + this.offset)),
          (f6.x += t * o * (e.heroKind === `barbar` ? 0.27 : 0.128)));
        for (let e = 0; e < 6; e++) {
          let n = i === 2 || i === 14 ? 0.016 : i > 14 ? 0.014 : 0.011;
          this.points.setXYZ(((t < 0 ? 0 : 17) + i) * 6 + e, f6.x + n * w6[e], f6.y + n * T6[e], f6.z);
        }
      }
    }
    this.points.needsUpdate = !0;
  }
}
