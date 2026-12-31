import * as THREE from 'three';
import { Forge, forgedMaterial } from '../world/forge.js';

/** Adım 31: Kara Okçu'nun kompozit yayı. Kiriş ve ok gerçekten sağ elle geriye çekilir, bırakınca düzleşir. */
let geo = null;
const TIP = [-0.1, 0.62];
export function bowGeo() {
  if (geo) return geo;
  const stave = new Forge(), arrow = new Forge(), { abs, sin, cos, PI, min } = Math;
  stave.m = 0.1;
  const P = [[TIP[0], -TIP[1], 0], [-0.045, -0.56, 0], [0.055, -0.38, 0], [0.05, -0.16, 0], [0.012, 0, 0], [0.05, 0.16, 0], [0.055, 0.38, 0], [-0.045, 0.56, 0], [TIP[0], TIP[1], 0]];
  stave.tube(0x3b2216, P, (t) => 0.021 - 0.012 * abs(t * 2 - 1) ** 2, 10, 44);
  for (const s of [-1, 1]) {
    stave.tube(0xc2b088, [[0.075, s * 0.4, 0], [0.073, s * 0.24, 0], [0.045, s * 0.09, 0]], 0.012, 7, 10);
    stave.m = 0.65; for (const y of [0.075, 0.45]) stave.ring(0xb07a34, s * y, 0.024, 0.024, y < 0.1 ? 0.02 : 0.03, 0.006, 0, 10);
    stave.m = 0.1; stave.tube(0xd8c9a2, [[-0.07, s * 0.585, 0], [TIP[0], s * TIP[1], 0], [-0.125, s * 0.66, 0]], (t) => 0.012 * (1 - t) + 0.003, 7, 7);
  }
  stave.tube(0x7a1d1d, [[0.02, -0.065, 0], [0.012, 0, 0], [0.02, 0.065, 0]], 0.024, 10, 6);
  arrow.m = 0.05; arrow.tube(0xa87c4c, [[0, 0, 0], [0.4, 0, 0], [0.78, 0, 0]], 0.007, 6, 4);
  arrow.m = 0.75; arrow.tube(0xb7bcc4, [[0.76, 0, 0], [0.8, 0, 0], [0.9, 0, 0]], (t) => 0.018 * (1 - t) + 0.001, 4, 4);
  arrow.m = 0.02;
  for (let k = 0; k < 3; k++) arrow.patch(0x8a1f1a, 2, 3, (u, v) => { const a = k * 2.1, w = 0.03 * u * sin(PI * min(1, v + 0.2)); return [0.03 + 0.14 * v, w * cos(a), w * sin(a), 0.85]; });
  const str = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 4, 1, true); str.translate(0, 0.5, 0);
  return (geo = { stave: stave.geo(), arrow: arrow.geo(), str });
}
/** Sırttaki sadak: deri gövde, kırmızı şeritler, tüylü oklar. */
function quiverGeo() {
  const f = new Forge(), { sin, cos, PI, min } = Math;
  f.m = 0.05; f.form(0x4a2a1a, [[-0.3, 0.05, 0.036], [-0.28, 0.062, 0.045], [0, 0.07, 0.05], [0.18, 0.078, 0.056], [0.2, 0.08, 0.058]], 16);
  f.m = 0.6; for (const y of [-0.24, 0.02, 0.18]) f.ring(0xa8793c, y, 0.075, 0.054, 0, 0.006, 0, 16);
  for (let i = 0; i < 7; i++) { const x = 0.045 * cos(i * 2.4), z = 0.03 * sin(i * 2.4), h = 0.36 + 0.03 * sin(i * 5); f.m = 0.05; f.tube(0xa87c4c, [[x * 0.6, 0.1, z * 0.6], [x * 1.3, h, z * 1.3]], 0.006, 5, 2);
    f.m = 0.02; for (let k = 0; k < 3; k++) f.patch(i % 3 ? 0x8a1f1a : 0x2a2622, 2, 3, (u, v) => { const a = k * 2.1 + i, w = 0.026 * u * sin(PI * min(1, v + 0.2)); return [x * 1.25 + w * cos(a), h - 0.12 + 0.12 * v, z * 1.25 + w * sin(a), 0.85]; }); }
  return f.geo();
}
const mat = () => forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.6 }));
const V = (a) => new THREE.Vector3(...a), UP = V([0, 1, 0]), h = V([0, 0, 0]), d = V([0, 0, 0]);
const basis = (up, out) => { const y = V(up).normalize(), x = V(out); x.addScaledVector(y, -x.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, h.clone().crossVectors(x, y))); };

/** opts: kol yönü dinlenme duruşunda (arm), tutuş noktaları. Yay kol inikken ileri-geri yatar, nişanda dikleşir. */
export function equipBow(cm, { size = 1.18, arm = [0.45, -0.89, 0.05], grip = [0.03, -0.07, 0.03], pull = [-0.02, -0.08, 0.03] } = {}) {
  let L = null, R = null;
  cm.model.traverse((o) => { if (o.isBone) { const n = o.name.replace(/[._]/g, ''); if (n === 'HandL') L = o; if (n === 'HandR') R = o; } });
  if (!L || !R) return;
  cm.model.updateMatrixWorld(true);
  const G = bowGeo(), m = mat(), k = L.getWorldScale(V([0, 0, 0])).x || 1, inv = L.getWorldQuaternion(new THREE.Quaternion()).invert(), invR = R.getWorldQuaternion(new THREE.Quaternion()).invert();
  const root = new THREE.Group(), stave = new THREE.Mesh(G.stave, m), arrow = new THREE.Mesh(G.arrow, m), sm = new THREE.MeshBasicMaterial({ color: '#d9cfb4' }), s1 = new THREE.Mesh(G.str, sm), s2 = new THREE.Mesh(G.str, sm);
  stave.castShadow = true; root.add(stave, arrow, s1, s2); root.scale.setScalar(size / k); L.add(root); cm.mats.push(m);
  let chest = null; cm.model.traverse((o) => { if (o.isBone && o.name === 'Chest') chest = o; });
  if (chest) { const q0 = new THREE.Mesh((G.quiver ??= quiverGeo()), m); q0.castShadow = true; q0.position.set(-0.03, 1.33, -0.24); q0.rotation.set(0.12, 0, 0.5); q0.updateMatrix(); q0.applyMatrix4(chest.matrixWorld.clone().invert()); chest.add(q0); }
  const perp = [-arm[1], arm[0], 0];
  const rest = inv.clone().multiply(basis([0.12, 0.28, 0.95], [0.3, -0.9, 0.2])), aim = inv.clone().multiply(basis(perp, arm));
  root.position.copy(V(grip)).divideScalar(k).applyQuaternion(inv);
  const hand = V(pull).divideScalar(k).applyQuaternion(invR), nock = V([TIP[0], 0, 0]), tip = V([0, 0, 0]);
  let q = 0;
  cm.gear = (e) => {
    const st = e.state, w = st === 'windup' ? Math.min(1, e.stateT / e.windupDur) : 0, up = st === 'windup' || st === 'strike' || st === 'chain' ? 1 : e.engaged ? 0.25 : 0;
    q += (up - q) * 0.25; root.quaternion.slerpQuaternions(rest, aim, q);
    const drawing = w > 0.28 && q > 0.7;
    if (drawing) { R.updateWorldMatrix(true, false); root.updateWorldMatrix(true, false); root.worldToLocal(nock.copy(hand).applyMatrix4(R.matrixWorld)); nock.x = Math.min(nock.x, TIP[0]); }
    else { nock.x += (TIP[0] - nock.x) * 0.7; nock.y *= 0.3; nock.z *= 0.3; }
    for (const [s, y] of [[s1, TIP[1]], [s2, -TIP[1]]]) { tip.set(TIP[0], y, 0); s.position.copy(tip); d.copy(nock).sub(tip); const l = d.length(); s.scale.set(1, l, 1); s.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); }
    arrow.visible = drawing || (st === 'windup' && w > 0.12);
    arrow.position.copy(nock); d.set(0.03, 0.03, 0).sub(nock).normalize(); arrow.quaternion.setFromUnitVectors(h.set(1, 0, 0), d);
  };
  cm.gear({ state: 'idle', stateT: 0, windupDur: 1 });
}
