import * as THREE from 'three';
import { mat, glow, at, cone } from './models.js';
import { Forge } from './forge.js';

// Dosyası olmayan, kodla yapılan silahlar. Hepsi +Y yönünde uzanır, alt ucu y=0'dadır.
const cyl = (rt, rb, h, m, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);

function staff() {
  // Kam asası: eğri ağaç sap, tepede gök taşı, şeritler ve çıngıraklar
  const g = new THREE.Group();
  const wood = mat('#5b3a1f', { roughness: 0.85 });
  const gold = mat('#c9a03a', { metalness: 0.6, roughness: 0.4 });
  g.add(at(cyl(0.035, 0.045, 1.55, wood), 0, 0.775, 0));
  g.add(at(cyl(0.05, 0.05, 0.06, gold), 0, 1.5, 0));
  for (const s of [-1, 1]) g.add(at(cyl(0.02, 0.03, 0.32, wood, 6), s * 0.09, 1.66, 0, 0, 0, -s * 0.6)); // çatal
  g.add(at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 1), glow('#7fd4ff', 3)), 0, 1.68, 0)); // gök taşı
  const ribbons = ['#d23a2a', '#e8e0c8', '#2f6aa8'];
  ribbons.forEach((c, i) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.008), mat(c, { side: THREE.DoubleSide }));
    g.add(at(r, Math.cos(i * 2.1) * 0.05, 1.33, Math.sin(i * 2.1) * 0.05, 0.1, i * 2.1, 0.12));
  });
  for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), gold), Math.cos(i * 2.1) * 0.06, 1.44, Math.sin(i * 2.1) * 0.06));
  return g;
}

function drum() {
  // Tüngür (kam davulu): deri yüz, ağaç çember, yüzünde dünya ağacı işareti
  const g = new THREE.Group();
  const rim = cyl(0.3, 0.3, 0.09, mat('#6b4423', { roughness: 0.8 }), 24);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const skin = new THREE.Mesh(new THREE.CircleGeometry(0.285, 24), mat('#d9c39a', { roughness: 0.9 }));
  skin.position.z = 0.047;
  g.add(skin);
  const ink = mat('#8a1f1f');
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.004), ink), 0, 0, 0.05));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.004), ink), 0, 0.02, 0.05));
  for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.004), ink), s * 0.06, 0.13, 0.05, 0, 0, s * 0.7));
  g.position.y = 0.3;
  const root = new THREE.Group();
  root.add(g);
  return root;
}

// ---- Kılıçlar, baltalar, hançerler ----------------------------------------------
/** 2B biçimden ince, kenarları yumuşatılmış levha (bıçaklar için). Z ekseninde ortalanır. */
function plate(shape, depth, m, bevel = 0.004) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, m);
  o.castShadow = true;
  return o;
}
/** Eğri bıçak: sırt çizgisi x = -bend * t², ağız tarafı +X (parmaklar yönü). */
function curvedBlade(len, w0, w1, bend, y0) {
  const sh = new THREE.Shape();
  const N = 14, spine = [], edge = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = y0 + t * len, x = -bend * t * t;
    // Uca doğru genişleyen (yelman), sonra sivrilen ağız
    const w = t < 0.8 ? w0 + (w1 - w0) * (t / 0.8) : w1 * (1 - (t - 0.8) / 0.2) ** 0.7;
    spine.push([x, y]);
    edge.push([x + w, y - (t > 0.8 ? (t - 0.8) * 0.06 * len : 0)]);
  }
  sh.moveTo(spine[0][0], spine[0][1]);
  for (const [x, y] of spine.slice(1)) sh.lineTo(x, y);
  for (const [x, y] of edge.reverse()) sh.lineTo(x, y);
  sh.closePath();
  return sh;
}

function kilic() {
  // Türk kılıcı: eğri, ucu genişleyen (yelmanlı) bıçak, altın balçak, deri kabza
  const g = new THREE.Group();
  const steel = mat('#cfd4da', { metalness: 0.9, roughness: 0.22 });
  const gold = mat('#c9a03a', { metalness: 0.85, roughness: 0.3 });
  const grip = mat('#2a1a12', { roughness: 0.8 });
  const blade = plate(curvedBlade(0.98, 0.034, 0.05, 0.13, 0.25), 0.008, steel, 0.003);
  blade.position.x = -0.012;
  g.add(blade);
  // Oluk (kan yolu)
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.55, 0.012), mat('#8d939a', { metalness: 0.9, roughness: 0.3 })), -0.004, 0.55, 0, 0, 0, 0.06));
  // Balçak: aşağı kıvrık kollar
  g.add(at(cyl(0.012, 0.012, 0.2, gold, 8), 0, 0.235, 0, 0, 0, Math.PI / 2));
  for (const s of [1, -1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), gold), s * 0.1, 0.225, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.022), gold), 0.005, 0.25, 0));
  // Kabza ve sarım
  g.add(at(cyl(0.017, 0.019, 0.2, grip, 8), 0, 0.12, 0, 0, 0, 0.12));
  for (let i = 0; i < 4; i++) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.003, 4, 10), gold), 0.008 - i * 0.004, 0.05 + i * 0.045, 0, Math.PI / 2));
  // Kabza başı (eğik)
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), gold), -0.02, 0.012, 0));
  return g;
}

function kalkan() {
  // Yuvarlak Türk kalkanı: koyu kırmızı deri yüz, altın kenar, çelik göbek, kurt başı arması
  const g = new THREE.Group();
  const face = mat('#5a1414', { roughness: 0.7 });
  const gold = mat('#c9a03a', { metalness: 0.85, roughness: 0.3 });
  const steel = mat('#b8bec6', { metalness: 0.85, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 10, 0, Math.PI * 2, 0, 0.42), face);
  body.rotation.x = Math.PI / 2;
  body.position.z = -0.42;
  g.add(body);
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.016, 8, 40), gold), 0, 0, 0.02));
  // Halkalar ve perçinler
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.006, 6, 40), gold), 0, 0, 0.055));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), gold), Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0.035));
  }
  // Kurt başı (altın, kabartma): kulaklar, alın, burun
  const wolf = new THREE.Shape();
  wolf.moveTo(0, -0.1);
  wolf.lineTo(0.035, -0.06); wolf.lineTo(0.06, 0.0); wolf.lineTo(0.075, 0.09); wolf.lineTo(0.035, 0.05);
  wolf.lineTo(0, 0.06); wolf.lineTo(-0.035, 0.05); wolf.lineTo(-0.075, 0.09); wolf.lineTo(-0.06, 0.0); wolf.lineTo(-0.035, -0.06);
  wolf.closePath();
  const w = plate(wolf, 0.012, gold, 0.004);
  w.position.set(0, 0.0, 0.075);
  g.add(w);
  for (const s of [1, -1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), mat('#ff4a1a', { emissive: '#7a1000' })), s * 0.025, 0.005, 0.085));
  // Arkadaki tutma kayışı
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.02), mat('#3a2616')), 0, 0, -0.06));
  void steel;
  return g;
}

function balta() {
  // Barbar baltası: uzun sap, çift ay biçimli ağız, tepede sivri uç, kürk ve kemik süs
  const g = new THREE.Group();
  const wood = mat('#4a2e1a', { roughness: 0.85 });
  const iron = mat('#8a9096', { metalness: 0.8, roughness: 0.4 });
  const edge = mat('#d0d5da', { metalness: 0.9, roughness: 0.2 });
  const leather = mat('#2e2018', { roughness: 0.8 });
  g.add(at(cyl(0.028, 0.034, 1.4, wood, 8), 0, 0.7, 0));
  for (let i = 0; i < 6; i++) g.add(at(cyl(0.037, 0.037, 0.035, leather, 8), 0, 0.12 + i * 0.05, 0));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), iron), 0, 0.0, 0));
  // Ağızlar: hilal biçimi
  for (const s of [1, -1]) {
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.07);
    sh.quadraticCurveTo(s * 0.12, -0.09, s * 0.2, -0.2);
    sh.quadraticCurveTo(s * 0.3, 0, s * 0.2, 0.2);
    sh.quadraticCurveTo(s * 0.12, 0.09, 0, 0.07);
    sh.closePath();
    const head = plate(sh, s > 0 ? 0.02 : 0.016, iron, 0.006);
    head.position.y = 1.22;
    if (s < 0) head.scale.setScalar(0.8), head.position.y = 1.22;
    g.add(head);
    // Parlak kesici kenar
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21 * (s > 0 ? 1 : 0.8), 0.008, 4, 18, 1.6), edge);
    rim.position.set(s * 0.01 * (s > 0 ? 1 : 0.8), 1.22, 0);
    rim.rotation.z = s > 0 ? -0.8 : Math.PI - 0.8;
    rim.scale.x = 1.05;
    g.add(rim);
  }
  g.add(at(cyl(0.05, 0.05, 0.16, iron, 8), 0, 1.22, 0));
  g.add(at(cone(0.03, 0.16, iron, 6), 0, 1.38, 0));
  // Kürk ve kemik dişler
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.03, 6, 10), mat('#5a4030', { roughness: 1, flatShading: true })), 0, 1.06, 0, Math.PI / 2));
  for (let i = 0; i < 3; i++) g.add(at(cone(0.012, 0.07, mat('#e3d8c0'), 5), Math.cos(i * 2.1) * 0.06, 1.0, Math.sin(i * 2.1) * 0.06, Math.PI));
  return g;
}

function hancer() {
  // Eğri hançer: kara kabza, gümüş halkalar, kıvrık bıçak
  const g = new THREE.Group();
  const steel = mat('#c8ced6', { metalness: 0.9, roughness: 0.2 });
  const silver = mat('#d8dce2', { metalness: 0.95, roughness: 0.2 });
  const blade = plate(curvedBlade(0.3, 0.032, 0.03, -0.06, 0.13), 0.007, steel, 0.003);
  blade.position.x = -0.016;
  g.add(blade);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.024), silver), 0, 0.122, 0));
  g.add(at(cyl(0.015, 0.017, 0.11, mat('#141214', { roughness: 0.6 }), 8), 0, 0.06, 0));
  for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.003, 4, 10), silver), 0, 0.025 + i * 0.035, 0, Math.PI / 2));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), silver), 0, 0.0, 0));
  // Kabzadan sarkan kırmızı püskül
  g.add(at(cone(0.012, 0.06, mat('#7a1f1f'), 6), 0, -0.04, 0, Math.PI));
  return g;
}

/** Tepegöz'ün dikenli gürzü (V23: dövme kit, tek ağ; KutForged malzemesi CharacterModel'de işlenir). */
function gurz() {
  const g = new THREE.Group(), f = new Forge();
  f.form(0x462417, [[0, 0.05, 0.05], [0.1, 0.039, 0.039], [0.68, 0.046, 0.046], [1, 0.055, 0.055]], 12);
  f.m = 0.65;
  f.form(0x344155, [[0.65, 0.08, 0.08], [0.829, 0.128, 0.128], [1.026, 0.165, 0.165], [1.186, 0.14, 0.14], [1.24, 0.065, 0.065], [1.266, 0.025, 0.025]], 14);
  for (let e = 0; e < 15; e++) f.ring(e % 4 ? 0x583429 : 0xcd9854, 0.04 + e * 0.041, 0.047, 0.047, 0, 0.007, 0, 10); // sap sargısı
  for (let e = 0; e < 4; e++) { const r = 0.11 + 0.044 * Math.sin(e * 0.85); f.ring(0xc18b44, 0.725 + e * 0.142, r, r, 0, 0.012, 0, 16); }
  for (let e = 0; e < 18; e++) {
    const a = e * 2.4, y = 0.79 + (e % 6) * 0.067;
    f.tube(0xada89c, [[0.105 * Math.cos(a), y, 0.105 * Math.sin(a)], [0.27 * Math.cos(a), y + 0.048, 0.27 * Math.sin(a)]], (t) => 0.001 + 0.039 * (1 - t), 6, 2);
  }
  f.mesh(g);
  return g;
}

export const WEAPON_BUILDERS = { staff, drum, kilic, kalkan, balta, hancer, gurz };
