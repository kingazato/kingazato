import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tugGeo } from '../world/skythemes.js';

/**
 * Gök önderlerinin kılığı (V57): bozkırdaki kardeşinin modeli, kendi rengi ve silueti. Kızıl Tuğbeyi sırtında iki tuğ taşır;
 * Pas Bey'in üç paslı parçası çekiç vurdukça kopar; Buz Karası'nın buzu ocak dolunca erir. Boya ve parçalar dövüş bitince
 * geri alınır (model düşman havuzunda ortaktır).
 *  trim: metalin rengi ve gücü · rim: kenar ışığı · tint: bütün gövde
 */
const { sin, cos, PI } = Math;
const LOOK = {
  yigit: { trim: [3.1, 0.42, 0.26, 0.92], rim: [0.62, 0.1, 0.04] },
  barbar: { tint: [1.5, 2.5, 3.4], rim: [0.3, 0.72, 1.15] },
  ayca: { tint: [1.7, 0.5, 0.5], rim: [0.55, 0.06, 0.1] },
  demir: { trim: [2.5, 1.02, 0.4, 0.92], rim: [0.42, 0.17, 0.05] },
};
const paint = (g, a, b, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(a), B = new THREE.Color(b), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const k = 0.5 + 0.5 * sin(p.getX(i) * f + p.getY(i) * f * 1.7) * cos(p.getZ(i) * f * 1.3 + p.getY(i) * f); q.copy(A).lerp(B, k); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const join = (L) => { for (const g of L) for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return mergeGeometries(L.map((g) => (g.index ? g.toNonIndexed() : g))); };

let bank = null;
function parts() {
  if (bank) return bank;
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.72 }), hairM = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75 });
  const ice = new THREE.MeshStandardMaterial({ color: '#c4ecff', emissive: '#2f86c8', emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.88 });
  // Omuz zırhı: üst üste üç levha ve üç diken
  const pauldron = (s) => { const L = []; for (let i = 0; i < 3; i++) L.push(new THREE.SphereGeometry(0.2 - i * 0.022, 16, 7, 0, PI * 2, 0, PI * 0.46).scale(1.15, 0.8, 1.05).rotateZ(-s * (0.35 + i * 0.3)).translate(s * (0.02 + i * 0.045), -i * 0.05, 0)); for (let i = 0; i < 3; i++) L.push(new THREE.ConeGeometry(0.032, 0.2, 7).translate(0, 0.21, 0).rotateZ(-s * (0.1 + i * 0.42)).translate(0, 0, (i - 1) * 0.06)); return paint(join(L), '#9a4a1c', '#4a2413', 16); };
  const gear = () => { const L = [new THREE.TorusGeometry(0.25, 0.055, 8, 28), new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12).rotateX(PI / 2)]; for (let i = 0; i < 10; i++) { const a = i * PI / 5; L.push(new THREE.BoxGeometry(0.09, 0.12, 0.1).translate(0, 0.335, 0).rotateZ(a)); } for (let i = 0; i < 4; i++) L.push(new THREE.BoxGeometry(0.05, 0.24, 0.05).translate(0, 0.14, 0).rotateZ(i * PI / 2 + 0.3)); return paint(join(L), '#a8561f', '#3e2216', 19); };
  const shards = () => { const L = [], S = [[-0.27, 0.36, -0.02, 0.62, 0.05, 0.36], [-0.34, 0.27, 0.05, 1.05, 0.2, 0.26], [0.27, 0.36, -0.02, -0.62, 0.05, 0.36], [0.34, 0.27, 0.05, -1.05, 0.2, 0.26], [0, 0.3, -0.16, 0, -0.75, 0.46], [-0.13, 0.22, -0.18, 0.3, -1, 0.34], [0.13, 0.22, -0.18, -0.3, -1, 0.34], [-0.17, 0.4, -0.08, 0.32, -0.4, 0.3], [0.17, 0.4, -0.08, -0.32, -0.4, 0.3], [0, 0.08, -0.2, 0, -1.25, 0.3]]; for (const [x, y, z, rz, rx, h] of S) L.push(new THREE.CylinderGeometry(0, 0.062, h, 5).translate(0, h * 0.42, 0).rotateX(rx).rotateZ(rz).translate(x, y, z)); return join(L); };
  const T = tugGeo('#c2241c'); return (bank = { metal, hairM, ice, L: pauldron(1), R: pauldron(-1), gear: gear(), shards: shards(), tugM: T.metal, tugH: T.hair });
}

export function dress(c, id) {
  const S = LOOK[id], out = { props: [], on: false, tick() {}, off() {} }; if (!S) return out;
  const put = (bone, geo, mat, p, r, s = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.setScalar(s); m.castShadow = true; m.frustumCulled = false; c.cm.root.add(m); c.cm.root.updateWorldMatrix(true, true); bone.attach(m); out.props.push(m); return m; };
  out.tick = (B, burst) => {
    if (!out.on) {
      if (!c.cm) return; out.on = true; const cm = c.cm, K = parts(); let chest = null; cm.root.traverse((o) => { if (o.isBone && /^chest$/i.test(o.name)) chest = o; });
      out.old = { trim: cm.metalTrim?.value.clone(), rim: cm.bossRim?.value.clone(), color: c.mats.map((m) => m.color?.clone()) };
      if (S.trim) cm.metalTrim?.value.set(...S.trim); if (S.rim) cm.bossRim?.value.setRGB(...S.rim); if (S.tint) for (const m of c.mats) if (m.color) { m.color.r *= S.tint[0]; m.color.g *= S.tint[1]; m.color.b *= S.tint[2]; }
      if (!chest) return;
      if (id === 'yigit') for (const s of [-1, 1]) { put(chest, K.tugM, K.metal, [s * 0.13, 0.7, -0.25], [-0.14, 0, -s * 0.3], 0.36); put(chest, K.tugH, K.hairM, [s * 0.13, 0.7, -0.25], [-0.14, 0, -s * 0.3], 0.36); }
      if (id === 'barbar') out.ice = put(chest, K.shards, K.ice, [0, 1.02, 0], [0, 0, 0], 1);
      if (id === 'demir') { put(chest, K.gear, K.metal, [0, 1.32, -0.3], [0.1, 0, 0], 1); put(chest, K.L, K.metal, [0.27, 1.4, -0.01], [0, 0, 0], 1.05); put(chest, K.R, K.metal, [-0.27, 1.4, -0.01], [0, 0, 0], 1.05); }
      return;
    }
    if (id === 'demir') out.props.forEach((m, i) => { if (m.visible && (B.hits || 0) > i) { m.visible = false; const p = m.getWorldPosition(new THREE.Vector3()); burst(p, '#ffb070', 26, 0.5, 6); burst(p, '#8a4a22', 16, 0.4, 3.5); } });
    if (out.ice) { const melt = B.thaw > 0; if (melt === out.ice.visible) { out.ice.visible = !melt; if (melt) burst(out.ice.getWorldPosition(new THREE.Vector3()), '#d8f4ff', 34, 0.7, 5.5); } }
  };
  out.off = () => { for (const m of out.props) m.removeFromParent(); out.props.length = 0; if (!out.on || !out.old) return; const cm = c.cm; if (out.old.trim) cm.metalTrim.value.copy(out.old.trim); if (out.old.rim) cm.bossRim.value.copy(out.old.rim); c.mats.forEach((m, i) => { if (out.old.color[i]) m.color.copy(out.old.color[i]); }); out.old = null; };
  return out;
}
