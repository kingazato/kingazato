import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------------------------------------------------------------------------
// Yardımcılar: tüm modeller basit geometrilerden kodla üretilir (low-poly).
// ---------------------------------------------------------------------------
const cache = new Map();
export function mat(color, o = {}) {
  const k = color + '|' + JSON.stringify(o);
  let m = cache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: false, roughness: 0.8, metalness: 0, ...o });
    cache.set(k, m);
  }
  return m;
}
/** Kendinden ışıklı malzeme; k > 1 ise bloom efektiyle parlar. */
export function glow(color, k = 1) {
  const key = 'glow|' + color + '|' + k;
  let m = cache.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial({ color }); m.color.multiplyScalar(k); cache.set(key, m); }
  return m;
}
/** Kayalar için köşeli (low-poly) malzeme. */
export const rockMat = (color) => mat(color, { flatShading: true, roughness: 0.95 });

const S = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
export const box = (w, h, d, m) => S(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
export const rbox = (w, h, d, m, r = 0.06) => S(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), m));
export const capsule = (r, len, m) => S(new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, len), 6, 12), m));
export const cyl = (rt, rb, h, m, seg = 14) => S(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m));
export const sph = (r, m, w = 14, h = 10) => S(new THREE.Mesh(new THREE.SphereGeometry(r, w, h), m));
export const cone = (r, h, m, seg = 12) => S(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m));
export const ico = (r, m, d = 0) => S(new THREE.Mesh(new THREE.IcosahedronGeometry(r, d), m));
export function at(o, x, y, z, rx = 0, ry = 0, rz = 0) {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
}

/** Varlığa özel malzeme kopyaları (vurulunca parlama efekti için). */
export function uniqueMaterials(root) {
  const list = [];
  const map = new Map();
  root.traverse((o) => {
    if (o.isMesh && o.material && o.material.isMeshStandardMaterial) {
      let m = map.get(o.material);
      if (!m) { m = o.material.clone(); map.set(o.material, m); list.push(m); }
      o.material = m;
    }
  });
  return list;
}
export function setFlash(mats, v, color = '#ffffff') {
  // Eksi renk işarettir: gölgelendirici parıltıyı düz boyamaz, gövdenin kenarlarına toplar (bkz. look.js)
  for (const m of mats) { if (!m.emissive) continue; m.emissive.set(color); if (v && m.isMaterial) m.emissive.multiplyScalar(-1); m.emissiveIntensity = v; }
}

function eyes(head, r, color, glowing = false) {
  const m = glowing ? glow(color, 5) : mat(color);
  const e = r * (glowing ? 0.16 : 0.12);
  head.add(at(sph(e, m, 6, 4), r * 0.36, r * 0.12, r * 0.86));
  head.add(at(sph(e, m, 6, 4), -r * 0.36, r * 0.12, r * 0.86));
}

// ---------------------------------------------------------------------------
// İnsansı iskelet: model +Z yönüne bakar, sağ kol -X tarafındadır.
// ---------------------------------------------------------------------------
export function makeHumanoid(o = {}) {
  const s = Object.assign({
    skin: '#d6a274', torso: '#2c4f86', legs: '#4a3423', boots: '#24170f', arms: null,
    torsoW: 0.7, torsoH: 0.8, torsoD: 0.42, headR: 0.25, armLen: 0.72, armW: 0.17, legLen: 0.9, legW: 0.22,
  }, o);
  s.arms = s.arms || s.torso;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const hipY = s.legLen;
  const torso = at(rbox(s.torsoW, s.torsoH, s.torsoD, mat(s.torso), 0.12), 0, hipY + s.torsoH / 2, 0);
  body.add(torso);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, hipY + s.torsoH + s.headR * 0.85, 0);
  body.add(headPivot);
  const head = sph(s.headR, mat(s.skin), 20, 14);
  head.scale.set(0.92, 1.05, 0.98);
  headPivot.add(head);
  const shoulderY = hipY + s.torsoH - 0.1;

  const arm = (side) => {
    const p = new THREE.Group();
    p.position.set(side * (s.torsoW / 2 + s.armW / 2 + 0.01), shoulderY, 0);
    p.add(at(capsule(s.armW * 0.55, s.armLen - s.armW * 0.6, mat(s.arms)), 0, -s.armLen / 2, 0));
    const hand = new THREE.Group();
    hand.position.set(0, -s.armLen, 0);
    hand.add(sph(s.armW * 0.62, mat(s.skin)));
    p.add(hand);
    body.add(p);
    return { p, hand };
  };
  const leg = (side) => {
    const p = new THREE.Group();
    p.position.set(side * s.torsoW * 0.24, hipY, 0);
    p.add(at(capsule(s.legW * 0.55, s.legLen * 0.62, mat(s.legs)), 0, -s.legLen * 0.38, 0));
    p.add(at(rbox(s.legW * 1.12, s.legLen * 0.32, s.legW * 1.45, mat(s.boots), 0.07), 0, -s.legLen * 0.84, 0.04));
    root.add(p);
    return p;
  };
  const R = arm(-1), L = arm(1);
  const legR = leg(-1), legL = leg(1);
  root.userData.parts = {
    body, torso, headPivot, head, armR: R.p, armL: L.p, handR: R.hand, handL: L.hand,
    legR, legL, hipY, shoulderY, s, baseLean: 0,
  };
  return root;
}

// ---------------------------------------------------------------------------
// Karakterler
// ---------------------------------------------------------------------------
export function makeAlp() {
  const g = makeHumanoid({ torso: '#2c4f86', legs: '#5a3d26', boots: '#2a1b10', skin: '#d6a274' });
  const P = g.userData.parts, s = P.s;
  const gold = mat('#dcae52', { metalness: 0.95, roughness: 0.45 });
  const steel = mat('#a2a8b0', { metalness: 0.92, roughness: 0.38 });
  P.body.add(at(cyl(0.37, 0.5, 0.55, mat('#2c4f86'), 10), 0, P.hipY - 0.12, 0)); // kaftan eteği
  P.body.add(at(cyl(0.39, 0.39, 0.1, gold, 10), 0, P.hipY + 0.08, 0)); // kemer
  P.body.add(at(box(0.09, 0.72, 0.03, gold), 0.12, P.hipY + 0.45, 0.215)); // kaftan şeridi
  P.body.add(at(rbox(0.52, 0.34, 0.08, steel, 0.03), 0, P.hipY + 0.6, 0.21)); // göğüs zırhı
  for (let i = 0; i < 4; i++) P.body.add(at(rbox(0.5, 0.05, 0.09, gold, 0.02), 0, P.hipY + 0.47 + i * 0.09, 0.215)); // lamel şeritleri
  P.armR.add(at(sph(0.17, steel), 0, 0.02, 0));
  P.armL.add(at(sph(0.17, steel), 0, 0.02, 0));
  eyes(P.headPivot, s.headR, '#1a1208');
  P.headPivot.add(at(box(0.22, 0.045, 0.05, mat('#2a1a10')), 0, -0.07, s.headR * 0.9)); // bıyık
  P.headPivot.add(at(cyl(0.275, 0.265, 0.17, mat('#6b4a2b'), 10), 0, 0.14, 0)); // börk kürkü
  P.headPivot.add(at(cone(0.215, 0.36, mat('#a32b2b'), 10), 0, 0.4, 0)); // börk
  P.headPivot.add(at(sph(0.055, gold), 0, 0.6, 0));
  const cape = at(rbox(0.66, 1.05, 0.04, mat('#8e1f1f', { side: THREE.DoubleSide }), 0.02), 0, P.shoulderY - 0.48, -0.25, 0.1);
  P.body.add(cape);

  // Kılıç: bıçak elin +Z yönünde uzanır
  const sword = new THREE.Group();
  sword.add(box(0.06, 0.06, 0.24, mat('#3b2614')));
  sword.add(at(box(0.32, 0.06, 0.07, gold), 0, 0, 0.14));
  sword.add(at(box(0.025, 0.085, 1.0, mat('#dfe4ea', { metalness: 0.85, roughness: 0.25 })), 0, 0, 0.67));
  sword.add(at(box(0.024, 0.06, 0.18, mat('#dfe4ea', { metalness: 0.85, roughness: 0.25 })), 0, 0.02, 1.22, 0.35));
  sword.rotation.x = -0.5;
  P.handR.add(sword);

  // Yuvarlak kalkan
  const shield = new THREE.Group();
  shield.add(at(cyl(0.42, 0.42, 0.07, mat('#7a4b25'), 12), 0, 0, 0, Math.PI / 2));
  shield.add(at(cyl(0.45, 0.45, 0.05, steel, 12), 0, 0, -0.01, Math.PI / 2));
  shield.add(at(cyl(0.12, 0.12, 0.1, gold, 8), 0, 0, 0.05, Math.PI / 2));
  shield.position.set(0.12, 0.15, 0.12);
  shield.rotation.y = 0.35;
  P.handL.add(shield);
  P.sword = sword;
  P.cape = cape;
  return g;
}

export function makeKam() {
  const g = makeHumanoid({ torso: '#6b4f2f', legs: '#6b4f2f', boots: '#3a2817', skin: '#c99a6c', torsoW: 0.66, headR: 0.25 });
  const P = g.userData.parts, s = P.s;
  P.body.add(at(cone(0.55, 1.05, mat('#6b4f2f'), 10), 0, 0.52, 0)); // uzun cüppe
  for (let i = 0; i < 14; i++) { // saçaklar
    const a = (i / 14) * Math.PI * 2;
    P.body.add(at(box(0.04, 0.32, 0.02, mat(i % 2 ? '#c9a03a' : '#e8e0c8')), Math.sin(a) * 0.5, 0.12, Math.cos(a) * 0.5, 0, a));
  }
  P.body.add(at(box(0.5, 0.06, 0.06, mat('#c9a03a')), 0, P.hipY + 0.55, 0.22));
  eyes(P.headPivot, s.headR, '#1a1208');
  P.headPivot.add(at(cone(0.17, 0.42, mat('#e6e1d6'), 7), 0, -0.3, 0.13, Math.PI)); // ak sakal
  P.headPivot.add(at(cyl(0.27, 0.27, 0.1, mat('#8e1f1f'), 10), 0, 0.14, 0)); // başlık bandı
  for (let i = 0; i < 9; i++) { // tüyler
    const a = -1.2 + (i / 8) * 2.4;
    P.headPivot.add(at(box(0.05, 0.42, 0.015, mat(i % 3 === 0 ? '#2a2a2a' : '#efe9dc')), Math.sin(a) * 0.24, 0.36, Math.cos(a) * 0.24 - 0.04, -0.25 * Math.cos(a), a, 0));
  }
  // Kam davulu (sol el) ve tokmak (sağ el)
  const drum = new THREE.Group();
  drum.add(at(cyl(0.38, 0.38, 0.1, mat('#d8c49a'), 14), 0, 0, 0, Math.PI / 2));
  drum.add(at(cyl(0.4, 0.4, 0.06, mat('#5a3b22'), 14), 0, 0, -0.03, Math.PI / 2));
  drum.add(at(box(0.3, 0.02, 0.02, mat('#8e1f1f')), 0, 0, 0.06));
  drum.add(at(box(0.02, 0.3, 0.02, mat('#8e1f1f')), 0, 0, 0.06));
  drum.position.set(0.05, 0.05, 0.25);
  P.handL.add(drum);
  const beater = new THREE.Group();
  beater.add(at(cyl(0.025, 0.025, 0.4, mat('#5a3b22'), 5), 0, 0, 0.2, Math.PI / 2));
  beater.add(at(sph(0.07, mat('#e8e0c8')), 0, 0, 0.4));
  P.handR.add(beater);
  return g;
}

export function makeAbasi() {
  const g = makeHumanoid({
    skin: '#54416a', torso: '#33263f', legs: '#33263f', boots: '#1c1424', arms: '#54416a',
    torsoW: 0.78, torsoH: 0.85, armLen: 1.0, armW: 0.17, legLen: 0.85, headR: 0.27,
  });
  const P = g.userData.parts, s = P.s;
  P.baseLean = 0.32;
  const bone = mat('#d8ccb0');
  P.headPivot.add(at(cone(0.07, 0.4, bone, 6), 0.17, 0.27, 0, 0, 0, -0.5));
  P.headPivot.add(at(cone(0.07, 0.4, bone, 6), -0.17, 0.27, 0, 0, 0, 0.5));
  eyes(P.headPivot, s.headR, '#ff3a22', true);
  P.headPivot.add(at(box(0.2, 0.05, 0.05, glow('#4a0a0a')), 0, -0.12, s.headR * 0.88));
  for (const hand of [P.handR, P.handL]) {
    for (let i = -1; i <= 1; i++) hand.add(at(cone(0.03, 0.22, bone, 4), i * 0.05, -0.12, 0.03, Math.PI));
  }
  for (let i = 0; i < 3; i++) P.body.add(at(cone(0.07, 0.3, bone, 5), 0, P.hipY + 0.25 + i * 0.25, -0.22, -1.1));
  P.body.add(at(cyl(0.36, 0.48, 0.45, mat('#1a1320'), 7), 0, P.hipY - 0.1, 0));
  return g;
}

export function makeAlbasti() {
  const g = makeHumanoid({
    skin: '#c9cfbf', torso: '#4b5a52', legs: '#4b5a52', boots: '#2b302c', arms: '#c9cfbf',
    torsoW: 0.55, torsoH: 0.8, armLen: 0.95, armW: 0.13, legLen: 0.95, legW: 0.18, headR: 0.23,
  });
  const P = g.userData.parts, s = P.s;
  P.baseLean = 0.12;
  P.body.add(at(cone(0.5, 1.15, mat('#4b5a52'), 8), 0, 0.55, 0)); // yırtık elbise
  P.headPivot.add(at(box(0.5, 1.2, 0.12, mat('#141414')), 0, -0.4, -0.18, 0.1)); // uzun saç
  P.headPivot.add(at(sph(0.25, mat('#141414')), 0, 0.06, -0.04));
  eyes(P.headPivot, s.headR, '#7dff9a', true);
  for (const hand of [P.handR, P.handL]) {
    for (let i = -1; i <= 1; i++) hand.add(at(cone(0.022, 0.3, mat('#e8e8dc'), 4), i * 0.04, -0.16, 0.02, Math.PI));
  }
  return g;
}

export function makeTepegoz() {
  const g = makeHumanoid({
    skin: '#9b7556', torso: '#5b4330', legs: '#7a5a3c', boots: '#3a2817', arms: '#9b7556',
    torsoW: 0.95, torsoH: 0.95, torsoD: 0.6, armLen: 0.95, armW: 0.26, legLen: 0.85, legW: 0.3, headR: 0.36,
  });
  const P = g.userData.parts, s = P.s;
  P.baseLean = 0.12;
  P.torso.scale.set(1, 1, 1);
  P.body.add(at(sph(0.55, mat('#9b7556'), 10, 8), 0, P.hipY + 0.35, 0.12)); // göbek
  P.body.add(at(cyl(0.5, 0.6, 0.35, mat('#5b4330'), 8), 0, P.hipY - 0.05, 0)); // peştamal
  // Tek göz
  P.headPivot.add(at(sph(0.17, mat('#f4efe4'), 10, 8), 0, 0.06, s.headR * 0.84));
  P.headPivot.add(at(sph(0.09, glow('#ff4a2a', 4), 8, 6), 0, 0.06, s.headR * 0.84 + 0.12));
  P.headPivot.add(at(sph(0.045, glow('#0b0b0b'), 6, 4), 0, 0.06, s.headR * 0.84 + 0.18));
  P.headPivot.add(at(box(0.42, 0.07, 0.08, mat('#3a2817')), 0, 0.25, s.headR * 0.85, -0.3)); // kaş
  P.headPivot.add(at(box(0.3, 0.06, 0.06, glow('#2a0f0a')), 0, -0.16, s.headR * 0.88)); // ağız
  P.headPivot.add(at(cone(0.03, 0.08, mat('#efe9dc'), 4), 0.08, -0.13, s.headR * 0.92, Math.PI));
  P.headPivot.add(at(cone(0.03, 0.08, mat('#efe9dc'), 4), -0.08, -0.13, s.headR * 0.92, Math.PI));
  // Dikenli sopa
  const club = new THREE.Group();
  club.add(at(cyl(0.18, 0.07, 1.4, mat('#5a3e28'), 7), 0, 0, 0.6, Math.PI / 2));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    club.add(at(cone(0.04, 0.16, mat('#cfc8b8'), 4), Math.cos(a) * 0.16, Math.sin(a) * 0.16, 1.1, 0, 0, a - Math.PI / 2));
  }
  club.rotation.x = -0.4;
  P.handR.add(club);
  return g;
}

// ---------------------------------------------------------------------------
// Yapılar ve dekor
// ---------------------------------------------------------------------------
/** Çadır keçesi (V56): dokunmuş parçaların ek yerleri, çatıda kirişler arasında sarkma, saçak altı gölgesi, eteklerde toprak lekesi köşe renginde. */
function feltShell(color, seg, prof, fn) {
  const pos = [], col = [], idx = [], n = prof.length;
  for (let j = 0; j < n; j++) for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, [r, y] = prof[j], [dr, dy, c, w = 1] = fn(a, j / (n - 1), y);
    pos.push(Math.sin(a) * (r + dr), y + dy, Math.cos(a) * (r + dr)); col.push(c, c * w, c * w * w);
    if (j < n - 1 && i < seg) { const k = j * (seg + 1) + i; idx.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const N = geo.attributes.normal; // ek yerinde ışık kırılmasın
  for (let j = 0; j < n; j++) { const a = j * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z); for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); }
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.97, vertexColors: true })); m.castShadow = m.receiveShadow = true;
  return m;
}

/** rich: oymalı kapı ve bezekli kuşak (Demir Dağ ve kale avlusu). Obadaki çadırların kapısını ve bezeğini living.js giydirir. */
export function makeYurt(rich = false) {
  const g = new THREE.Group(), { sin, cos, abs, exp, max } = Math;
  const blot = (a, y) => 0.5 + 0.25 * sin(a * 5 + y * 2.1) + 0.25 * sin(a * 11 - y * 3.7 + 1.3);
  g.add(feltShell('#ab9a77', 48, [[3.215, -0.05], [3.215, 0.22], [3.205, 0.5], [3.2, 0.85], [3.2, 1.3], [3.2, 1.72], [3.19, 2.02]], (a, t, y) => {
    const dirt = exp(-max(0, y) * 2.4) * (0.6 + 0.4 * blot(a, y)), eave = exp((y - 2.02) * 4.2), seam = abs(sin(a * 3 + 0.25)) < 0.12 ? 0.1 : 0;
    return [0.018 * sin(a * 12) * (y < 1.6 ? 1 : 0.3) - seam * 0.08, 0, (1.05 - 0.55 * dirt - 0.36 * eave - seam - 0.16 * blot(a * 2, y)), 1 - 0.09 * dirt];
  }));
  g.add(feltShell('#a08e6b', 48, [[3.45, 1.98], [3.44, 2.03], [2.75, 2.35], [2.0, 2.716], [1.25, 3.085], [0.5, 3.455], [0.02, 3.69]], (a, t, y) => {
    const r = 1 - (y - 2) / 1.7, k = 0.5 + 0.5 * cos(a * 12), sag = k * 0.055 * sin(Math.PI * Math.min(1, max(0, 1 - r) * 1.15)); // kirişler tek sıra numarasında
    return [0, -sag, 1 - 0.2 * (1 - k) ** 6 - 0.2 * blot(a, y * 3) - 0.4 * exp(-(3.7 - y) * 2.6) - (t === 0 ? 0.3 : 0), 0.985];
  }));
  g.add(at(cyl(3.24, 3.24, 0.25, mat('#8e2a20'), 48), 0, 1.85, 0));
  for (const y of [0.62, 1.12]) { const rope = new THREE.Mesh(new THREE.TorusGeometry(3.24, 0.03, 4, 48), mat('#5a3e28')); g.add(at(rope, 0, y, 0, Math.PI / 2)); } // kıl urgan kuşak
  g.add(at(cyl(0.55, 0.55, 0.25, mat('#5a3b22'), 10), 0, 3.72, 0));
  if (!rich) {
    g.add(at(box(1.1, 1.6, 0.14, mat('#9b2a1f')), 0, 0.8, 3.17));
    g.add(at(box(1.3, 0.16, 0.18, mat('#c9a03a')), 0, 1.66, 3.19));
    g.add(at(box(0.5, 0.06, 0.16, mat('#c9a03a')), 0, 1.0, 3.25));
    return g;
  }
  // Kapı (V58): oymalı ahşap çerçeve, iki kanat, göbekte eşkenar bezek; kuşakta üçgen üçgen keçe işi
  const kap = mat('#8a3324'), ince = mat('#c39a45'), ahsap = mat('#5b3c26');
  for (const k of [-1, 1]) { g.add(at(box(0.13, 1.74, 0.2, ahsap), k * 0.6, 0.84, 3.2)); g.add(at(box(0.5, 1.52, 0.09, kap), k * 0.262, 0.8, 3.21)); for (const y of [0.42, 1.18]) { g.add(at(box(0.36, 0.52, 0.03, ahsap), k * 0.262, y, 3.255)); g.add(at(box(0.17, 0.17, 0.03, ince), k * 0.262, y, 3.272, 0, 0, Math.PI / 4)); } }
  g.add(at(box(1.5, 0.15, 0.26, ahsap), 0, 1.68, 3.22)); g.add(at(box(1.16, 0.05, 0.03, ince), 0, 1.68, 3.352)); g.add(at(box(1.34, 0.1, 0.34, ahsap), 0, 0.02, 3.26)); g.add(at(box(0.05, 0.16, 0.05, ince), 0.05, 0.8, 3.27));
  { const p = [], idx = [], n = 44; for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, da = Math.PI / n, r = 3.262; for (const [a, y] of [[a0 - da * 0.86, 1.77], [a0 + da * 0.86, 1.77], [a0, 1.92]]) p.push(sin(a) * r, y, cos(a) * r); idx.push(i * 3, i * 3 + 1, i * 3 + 2); }
    const z = new THREE.BufferGeometry(); z.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); z.setIndex(idx); z.computeVertexNormals(); g.add(new THREE.Mesh(z, mat('#d8c79c'))); }
  return g;
}

export function makeCampfire() {
  const g = new THREE.Group();
  // Taşlar ve kütükler sabit: ayrı alt grupta durur, dünya kurulurken tek ağda birleştirilir
  const base = new THREE.Group();
  g.add(base);
  // Ocak taşları (V12): 14 yassı, yumru taş, üç ton
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const stone = ico(0.227, mat(['#73675a', '#514b44', '#62584a'][i % 3]), 2);
    const p = stone.geometry.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), w = 1 + 0.1 * Math.sin(x * 23 + y * 12 + i * 3) * Math.cos(z * 35);
      p.setXYZ(k, x * w, 0.14 * Math.tanh(y * 10) + 0.11 * x + 0.014 * Math.sin(z * 36 + i), z * w);
    }
    stone.geometry.computeVertexNormals();
    stone.scale.set(1 + 0.12 * Math.sin(i * 7), 0.94 + 0.19 * Math.cos(i * 9), 0.96);
    base.add(at(stone, Math.cos(a) * 0.82, 0.086, Math.sin(a) * 0.82, 0.16 * Math.sin(i), a * 1.59, 0.12 * Math.cos(i)));
  }
  for (let i = 0; i < 4; i++) base.add(at(cyl(0.08, 0.08, 1.3, mat('#4a3220'), 5), 0, 0.2, 0, Math.PI / 2 - 0.3, (i / 4) * Math.PI, 0));
  const flames = [];
  const fc = ['#ffb22e', '#ff7a1a', '#ffd76a'];
  for (let i = 0; i < 3; i++) {
    const f = at(new THREE.Mesh(new THREE.ConeGeometry(0.4 - i * 0.1, 1.2 - i * 0.2, 6), glow(fc[i], 3.2)), 0, 0.55, 0);
    g.add(f);
    flames.push(f);
  }
  const light = new THREE.PointLight('#ff9a3c', 40, 26, 1.4);
  light.position.set(0, 1.4, 0);
  g.add(light);
  return { group: g, base, flames, light };
}

let ringMat = null;
/** Yıllık halkalı kesit malzemesi (V12). */
export function ringMaterial() {
  if (!ringMat) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#38241a';
    c.fillRect(0, 0, 256, 256);
    for (let r = 40; r > 0; r--) {
      c.beginPath();
      for (let k = 0; k <= 140; k++) {
        const a = (k * Math.PI) / 70;
        const d = 2.83 * r * (1 + 0.034 * Math.sin(4 * a + 0.041 * r) + 0.016 * Math.sin(13 * a) + 0.006 * Math.sin(27 * a + r));
        c.lineTo(126 + d * Math.cos(a), 132 + d * Math.sin(a));
      }
      c.closePath();
      c.fillStyle = ['#a87847', '#bf9463', '#b58a5f', '#996539'][r % 4];
      c.fill();
      c.strokeStyle = '#644122';
      c.lineWidth = 0.84;
      c.stroke();
    }
    c.strokeStyle = '#3b2719';
    c.lineWidth = 1.8;
    for (let i = 0; i < 6; i++) { // kuruma çatlakları
      c.beginPath();
      const a = 2.411 * i;
      for (let k = 0; k < 8; k++) {
        const d = 121 - k * (7 + 4 * Math.sin(i * 23));
        c.lineTo(128 + d * Math.cos(a) + Math.sin(k * 4) * 2, 128 + d * Math.sin(a) + Math.cos(k * 7) * 2);
      }
      c.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    ringMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.94 });
  }
  return ringMat;
}
/** Kütük uçlarına yıllık halkalı kesit. `g`, kütükle aynı konum ve dönüşteki grup. */
export function addLogEnds(g) {
  ringMaterial();
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.25, 22), ringMat);
    m.position.y = s * 0.902;
    m.rotation.x = (-s * Math.PI) / 2;
    m.receiveShadow = true;
    g.add(m);
  }
}

export function makeTug() {
  const g = new THREE.Group();
  g.add(at(cyl(0.06, 0.08, 5.6, mat('#5a3b22'), 6), 0, 2.8, 0));
  g.add(at(cone(0.11, 0.55, mat('#dcae52', { metalness: 0.95, roughness: 0.4 }), 6), 0, 5.85, 0));
  g.add(at(sph(0.14, mat('#dcae52', { metalness: 0.95, roughness: 0.4 })), 0, 5.45, 0));
  for (let i = 0; i < 10; i++) { // at kılı
    const a = (i / 10) * Math.PI * 2;
    g.add(at(cone(0.07, 1.4, mat('#17120e'), 5), Math.cos(a) * 0.1, 4.65, Math.sin(a) * 0.1, Math.PI + Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15));
  }
  g.add(at(box(0.04, 0.9, 0.35, mat('#a32b2b')), 0.06, 4.6, 0.2));
  return g;
}

export function makeBalbal(rng = Math.random) {
  const g = new THREE.Group();
  const stone = rockMat('#8d8a80');
  g.add(at(box(0.62, 1.5, 0.45, stone), 0, 0.75, 0));
  g.add(at(box(0.5, 0.48, 0.42, stone), 0, 1.72, 0));
  const dark = mat('#5d5a52');
  g.add(at(box(0.09, 0.05, 0.04, dark), 0.12, 1.78, 0.22));
  g.add(at(box(0.09, 0.05, 0.04, dark), -0.12, 1.78, 0.22));
  g.add(at(box(0.26, 0.05, 0.04, dark), 0, 1.62, 0.22));
  g.add(at(box(0.2, 0.08, 0.06, dark), 0.08, 1.05, 0.23)); // elindeki kadeh
  g.add(at(box(0.08, 0.2, 0.06, dark), 0.15, 0.95, 0.23));
  g.rotation.z = (rng() - 0.5) * 0.12;
  return g;
}

export function makeOvoo() {
  const g = new THREE.Group();
  const rock = rockMat('#8b857a');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    g.add(at(ico(0.55, rock), Math.cos(a) * 1.1, 0.3, Math.sin(a) * 1.1, a, a * 2, 0));
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(at(ico(0.45, rock), Math.cos(a) * 0.55, 0.85, Math.sin(a) * 0.55, a, 0, a));
  }
  g.add(at(ico(0.5, rock), 0, 1.35, 0));
  g.add(at(cyl(0.05, 0.06, 3.4, mat('#5a3b22'), 5), 0, 2.4, 0));
  const cols = ['#2f6fd1', '#f2f2f2', '#e8c02a', '#2f6fd1', '#c0392b', '#2f6fd1'];
  for (let i = 0; i < cols.length; i++) { // kutsal mavi kumaşlar (hadak)
    const a = (i / cols.length) * Math.PI * 2;
    g.add(at(box(0.08, 1.0, 0.02, mat(cols[i], { side: THREE.DoubleSide })), Math.cos(a) * 0.12, 3.4, Math.sin(a) * 0.12, 0.25 * Math.cos(a), a, 0.25 * Math.sin(a)));
  }
  return g;
}

export function makeHorse(color = '#6b4226') {
  const g = new THREE.Group();
  const hide = mat(color);
  const dark = mat('#1b1410');
  g.add(at(box(0.7, 0.75, 1.7, hide), 0, 1.4, 0));
  g.add(at(box(0.4, 0.95, 0.45, hide), 0, 1.95, 0.85, -0.6));
  g.add(at(box(0.36, 0.38, 0.75, hide), 0, 2.35, 1.25, 0.35));
  g.add(at(box(0.08, 0.5, 0.7, dark), 0, 2.15, 0.85, -0.6)); // yele
  g.add(at(cone(0.13, 0.9, dark, 5), 0, 1.25, -1.0, -2.6)); // kuyruk
  for (const [x, z] of [[0.24, 0.65], [-0.24, 0.65], [0.24, -0.65], [-0.24, -0.65]]) {
    g.add(at(box(0.18, 1.05, 0.18, hide), x, 0.52, z));
    g.add(at(box(0.2, 0.12, 0.22, dark), x, 0.06, z));
  }
  g.add(at(box(0.74, 0.1, 0.7, mat('#8e1f1f')), 0, 1.8, 0)); // eyer örtüsü
  return g;
}

export function makeBone() {
  const g = new THREE.Group();
  const b = mat('#e8e2d2');
  g.add(at(cyl(0.05, 0.05, 0.8, b, 5), 0, 0.06, 0, 0, 0, Math.PI / 2));
  g.add(at(sph(0.09, b), 0.4, 0.06, 0));
  g.add(at(sph(0.09, b), -0.4, 0.06, 0));
  return g;
}

export function makeSkull() {
  const g = new THREE.Group();
  g.add(at(sph(0.22, mat('#e8e2d2'), 8, 6), 0, 0.2, 0));
  g.add(at(box(0.06, 0.06, 0.04, glow('#111111')), 0.08, 0.22, 0.19));
  g.add(at(box(0.06, 0.06, 0.04, glow('#111111')), -0.08, 0.22, 0.19));
  return g;
}

/** Görev işaretleri için kanvas dokulu sprite. */
export function makeMarkerTexture(char, color) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.font = 'bold 104px Georgia, serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineWidth = 10;
  x.strokeStyle = '#2a1a08';
  x.strokeText(char, 64, 70);
  x.fillStyle = color;
  x.fillText(char, 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
