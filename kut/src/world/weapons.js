import * as THREE from 'three';
import { mat, glow, at, cone } from './models.js';
import { Forge } from './forge.js';

// Dosyası olmayan, kodla yapılan silahlar. Hepsi +Y yönünde uzanır, alt ucu y=0'dadır.
const cyl = (rt, rb, h, m, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);

function staff() {
  // Kam asası: eğri ağaç sap, tepede gök taşı, şeritler ve çıngıraklar
  const g = new THREE.Group();
  const wood = mat('#5b3a1f', { roughness: 0.85 });
  const gold = mat('#dcae52', { metalness: 0.95, roughness: 0.4 });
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
  const gold = mat('#dcae52', { metalness: 0.95, roughness: 0.3 });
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
  const gold = mat('#dcae52', { metalness: 0.95, roughness: 0.3 });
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
function gurz(iron = 0x344155, band = 0xcd9854, spike = 0xada89c) {
  const g = new THREE.Group(), f = new Forge();
  f.form(0x462417, [[0, 0.05, 0.05], [0.1, 0.039, 0.039], [0.68, 0.046, 0.046], [1, 0.055, 0.055]], 12);
  f.m = 0.65;
  f.form(iron, [[0.65, 0.08, 0.08], [0.829, 0.128, 0.128], [1.026, 0.165, 0.165], [1.186, 0.14, 0.14], [1.24, 0.065, 0.065], [1.266, 0.025, 0.025]], 14);
  for (let e = 0; e < 15; e++) f.ring(e % 4 ? 0x583429 : band, 0.04 + e * 0.041, 0.047, 0.047, 0, 0.007, 0, 10); // sap sargısı
  for (let e = 0; e < 4; e++) { const r = 0.11 + 0.044 * Math.sin(e * 0.85); f.ring(band, 0.725 + e * 0.142, r, r, 0, 0.012, 0, 16); }
  for (let e = 0; e < 18; e++) {
    const a = e * 2.4, y = 0.79 + (e % 6) * 0.067;
    f.tube(spike, [[0.105 * Math.cos(a), y, 0.105 * Math.sin(a)], [0.27 * Math.cos(a), y + 0.048, 0.27 * Math.sin(a)]], (t) => 0.001 + 0.039 * (1 - t), 6, 2);
  }
  f.mesh(g);
  return g;
}

/** Erlik Han'ın yeşil demirden kılıcı: geniş, çentikli yüz, iki yana kıvrılan kurt dişi kabza, yanan rünler. */
function erlikKilic() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, max, PI } = Math;
  f.m = 0.3; f.tube(0x2a1812, [[0, 0, 0], [0, 0.17, 0], [0, 0.34, 0]], 0.027, 10, 8);
  f.m = 0.7;
  for (let i = 0; i < 7; i++) f.ring(0x8a5a26, 0.03 + i * 0.045, 0.03, 0.03, 0, 0.006, 0, 12);
  f.egg(0xa8772e, 0, -0.03, 0, 0.05, 0.05, 0.05, 0, 12, 8);
  for (const s of [-1, 1]) f.tube(0xa8772e, [[0, 0.35, 0], [s * 0.12, 0.36, 0], [s * 0.22, 0.42, 0], [s * 0.2, 0.52, 0]], (t) => 0.036 * (1 - t) ** 0.6 + 0.004, 10, 12);
  f.egg(0xc9b896, 0, 0.37, 0.03, 0.055, 0.065, 0.045, 0, 12, 8);
  f.m = 0.82;
  const W = (v) => (0.066 + 0.03 * v) * (1 + 0.07 * max(0, sin(v * 34))) * (v > 0.8 ? 1 - ((v - 0.8) / 0.2) ** 1.5 * 0.99 : 1);
  f.patch(0x3f8f68, 20, 40, (u, v) => { const a = u * 2 * PI, c = cos(a); return [W(v) * c + 0.05 * sin(v * 2.4), 0.4 + 1.5 * v, 0.022 * sin(a) * (1 - 0.6 * v), 0.5 + 0.45 * abs(sin(a)), abs(c) > 0.86 ? 0xa9e8c4 : abs(c) < 0.25 ? 0x1f4636 : 0x347a5a]; });
  f.m = 1;
  for (const z of [-1, 1]) for (let k = 0; k < 6; k++) { const v = 0.12 + k * 0.12, y = 0.4 + 1.5 * v, x = 0.05 * sin(v * 2.4); f.tube(0x7dffb8, [[x - 0.02, y, z * 0.021], [x + 0.016, y + 0.05, z * 0.022], [x - 0.012, y + 0.1, z * 0.021]], 0.005, 5, 5); }
  f.mesh(g);
  return g;
}

/** Köz Nöbetçisi'nin hançeri: kara demir, içinde köz damarı yanan kıvrık ağız (tek ağ). */
function kozHancer() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, PI } = Math;
  f.m = 0.2; f.tube(0x1c1310, [[0, 0, 0], [0, 0.07, 0], [0, 0.13, 0]], 0.015, 8, 5);
  f.m = 0.6; for (let i = 0; i < 4; i++) f.ring(0x8a3d1a, 0.02 + i * 0.03, 0.017, 0.017, 0, 0.004, 0, 9);
  f.tube(0x3a2c28, [[-0.055, 0.12, 0], [0, 0.135, 0], [0.06, 0.155, 0]], 0.012, 7, 6);
  f.m = 0.8;
  f.patch(0x4a4446, 12, 18, (u, v) => { const a = u * 2 * PI, c = cos(a), w = 0.027 * (1 - v ** 3 * 0.97); return [w * c - 0.075 * v * v, 0.14 + 0.36 * v, 0.006 * sin(a) * (1 - 0.5 * v), 0.6 + 0.4 * abs(c), abs(c) > 0.85 ? 0xb9aca4 : 0x3d3638]; });
  f.m = 1; for (const z of [-1, 1]) f.tube(0xff6a1c, [[0, 0.16, z * 0.006], [-0.012, 0.29, z * 0.006], [-0.045, 0.42, z * 0.004]], (t) => 0.0045 * (1 - t) + 0.0008, 5, 8);
  f.mesh(g);
  return g;
}
/** Kül Kırıcı'nın baltası: dövme demir koca hilal, arkada kazma dişi, ağızda köz çatlakları (tek ağ). */
function kulBalta() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, PI } = Math;
  f.m = 0.08; f.tube(0x3a2417, [[0, 0, 0], [0.012, 0.6, 0], [0, 1.3, 0]], (t) => 0.032 + 0.006 * sin(t * 24), 10, 18);
  for (let i = 0; i < 8; i++) f.ring(0x1f1511, 0.14 + i * 0.045, 0.039, 0.039, 0, 0.009, 0, 10);
  f.m = 0.65; f.form(0x3b3638, [[0.98, 0.05, 0.05], [1.02, 0.075, 0.07], [1.2, 0.075, 0.07], [1.25, 0.05, 0.05]], 12);
  f.egg(0x3b3638, 0, -0.02, 0, 0.045, 0.045, 0.045, 0, 10, 6);
  f.patch(0x565054, 16, 16, (u, v) => { const a = u * 2 * PI, h = 0.08 + 0.25 * v ** 1.5, x = 0.04 + 0.3 * v - 0.07 * v * cos(a) ** 2 * v; return [x, 1.11 + h * cos(a) + 0.012 * v * sin(cos(a) * 21), 0.034 * sin(a) * (1 - 0.93 * v), 0.5 + 0.5 * v, v > 0.86 ? 0xc9c2bd : 0x4b4548]; });
  f.tube(0x565054, [[-0.05, 1.12, 0], [-0.17, 1.12, 0], [-0.31, 1.03, 0]], (t) => 0.045 * (1 - t) ** 0.8 + 0.002, 8, 8);
  f.tube(0x565054, [[0, 1.24, 0], [0, 1.33, 0], [0, 1.46, 0]], (t) => 0.034 * (1 - t) + 0.001, 7, 5);
  f.m = 1; for (const z of [-1, 1]) for (let k = -1; k <= 1; k++) f.tube(0xff6a1c, [[0.08, 1.11 + k * 0.05, z * 0.03], [0.17, 1.11 + k * 0.1, z * 0.02], [0.25, 1.12 + k * 0.17, z * 0.012]], (t) => 0.0065 * (1 - t) + 0.001, 5, 6);
  f.mesh(g);
  return g;
}

/** Adım 31 · Ayça'nın hilal hançeri: gümüş ay kabza, kıvrık çelik ağız, kabza taşı (tek ağ). */
function ayHancer() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, PI } = Math;
  f.m = 0.1; f.tube(0x2a1522, [[0, 0, 0], [0.004, 0.06, 0], [0, 0.125, 0]], (t) => 0.0145 + 0.002 * sin(t * 40), 10, 16);
  f.m = 0.85; for (const y of [0.004, 0.062, 0.122]) f.ring(0xd9dde6, y, 0.017, 0.017, 0, 0.0035, 0, 12);
  f.tube(0xdfe3ec, [[-0.062, 0.185, 0], [-0.058, 0.148, 0], [0, 0.128, 0], [0.058, 0.148, 0], [0.062, 0.185, 0]], (t) => 0.004 + 0.008 * sin(PI * t), 9, 20); // hilal siper
  f.egg(0xdfe3ec, 0, -0.012, 0, 0.018, 0.018, 0.018, 0, 10, 7);
  f.patch(0xc9d2e0, 14, 26, (u, v) => { const a = u * 2 * PI, c = cos(a), w = 0.024 * (v > 0.55 ? 1 - ((v - 0.55) / 0.45) ** 1.7 * 0.985 : 1) * (1 + 0.15 * sin(v * PI)); return [w * c + 0.06 * v * v - 0.012 * sin(PI * v), 0.135 + 0.3 * v, 0.0055 * sin(a) * (1 - 0.5 * v), 0.62 + 0.4 * abs(c), abs(c) > 0.8 ? 0xf4f7ff : 0x9aa6bb]; });
  f.m = 1; f.gem(0xff86c0, 0, 0.142, 0.012, 0.009, 0.013, 0.006); f.gem(0xff86c0, 0, 0.142, -0.012, 0.009, 0.013, 0.006);
  f.mesh(g); return g;
}

/** Adım 31 · Demir'in dağ çekici: örs biçimli iki yüzlü baş, bakır çerçeve, turkuaz tamga, deri sarımlı sap (tek ağ). */
function dagCekic() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, max, PI } = Math;
  f.m = 0.05; f.tube(0x3a2417, [[0, 0, 0], [0, 0.5, 0], [0, 1.0, 0]], (t) => 0.026 + 0.0025 * sin(t * 90) * (t < 0.55), 12, 60);
  f.m = 0.75; f.egg(0x9c6a3a, 0, -0.02, 0, 0.042, 0.045, 0.042, 0, 12, 8); for (const y of [0.05, 0.55, 0.72]) f.ring(0xb87b42, y, 0.033, 0.033, 0, 0.008, 0, 14);
  // Baş: x ekseni boyunca kare kesit, ortası ince, yüzleri geniş
  const S = [[-0.23, 0.08], [-0.222, 0.096], [-0.17, 0.1], [-0.12, 0.082], [0, 0.074], [0.12, 0.082], [0.17, 0.1], [0.222, 0.096], [0.23, 0.08]];
  const sq = (x) => Math.sign(x) * abs(x) ** 0.42;
  f.patch(0x4a5560, 28, S.length - 1, (u, v, i) => { const a = u * 2 * PI, [x, r] = S[i] || S[S.length - 1]; return [x, 0.96 + r * sq(sin(a)), r * sq(cos(a)), 0.7 + 0.3 * abs(sin(2 * a)), abs(x) > 0.21 ? 0x6d7884 : 0x323b45]; });
  for (const s of [-1, 1]) { f.patch(0x59636e, 28, 3, (u, v) => { const a = u * 2 * PI, r = 0.08 * v; return [s * (0.23 + 0.006 * (1 - v)), 0.96 + r * sq(sin(a)), r * sq(cos(a)), 0.75 + 0.2 * v]; });
    f.tube(0xb87b42, Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * 2 * PI; return [s * 0.148, 0.96 + 0.095 * sq(sin(a)), 0.095 * sq(cos(a))]; }), 0.011, 7, 48); }
  f.tube(0xb87b42, [[0, 0.8, 0], [0, 0.87, 0]], 0.05, 12, 3); f.form(0xb87b42, [[1.02, 0.045, 0.045], [1.05, 0.035, 0.035], [1.09, 0.015, 0.015], [1.12, 0.002, 0.002]], 10);
  f.m = 1; for (const z of [-1, 1]) for (const s of [-1, 1]) f.tube(0x59f0d8, [[s * 0.012, 0.9, z * 0.079], [s * 0.045, 0.96, z * 0.081], [s * 0.012, 1.015, z * 0.079]], 0.0065, 5, 10);
  f.m = 0.03; for (let i = 0; i < 9; i++) f.tube(i % 2 ? 0x6b4a30 : 0x8b6847, [[0.028 * cos(i * 0.7), 0.74, 0.028 * sin(i * 0.7)], [0.05 * cos(i * 0.7), 0.67, 0.05 * sin(i * 0.7)], [0.045 * cos(i * 0.7), 0.6, 0.045 * sin(i * 0.7)]], (t) => 0.009 * (1 - t) + 0.002, 5, 5);
  f.mesh(g); void max; return g;
}

/** Adım 31 · Demir Nöbetçi'nin kor kılıcı: kalın dövme ağız, ortasında yanan damar (tek ağ). */
function korKilic() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, PI } = Math;
  f.m = 0.1; f.tube(0x241a18, [[0, 0, 0], [0, 0.12, 0], [0, 0.25, 0]], 0.021, 9, 8);
  f.m = 0.8; for (let i = 0; i < 5; i++) f.ring(0x8a5a2c, 0.03 + i * 0.045, 0.024, 0.024, 0, 0.005, 0, 10);
  f.egg(0x54483f, 0, -0.025, 0, 0.038, 0.042, 0.034, 0, 10, 7);
  f.tube(0x54483f, [[-0.17, 0.31, 0], [-0.1, 0.265, 0], [0, 0.262, 0], [0.1, 0.265, 0], [0.17, 0.31, 0]], (t) => 0.014 + 0.016 * sin(PI * t), 8, 16);
  const W = (v) => (0.056 + 0.012 * v + 0.006 * abs(sin(v * 13))) * (v > 0.78 ? 1 - ((v - 0.78) / 0.22) ** 1.4 * 0.985 : 1);
  f.patch(0x4b4a4d, 16, 24, (u, v) => { const a = u * 2 * PI, c = cos(a); return [W(v) * c, 0.27 + 0.98 * v, 0.017 * sin(a) * (1 - 0.55 * v), 0.6 + 0.4 * abs(c), abs(c) > 0.82 ? 0xa9a39c : 0x3a393d]; });
  f.m = 1; for (const z of [-1, 1]) f.tube(0xff7a26, [[0, 0.32, z * 0.0155], [0.012, 0.5, z * 0.0145], [-0.012, 0.68, z * 0.0125], [0.008, 0.86, z * 0.0105], [0, 1.02, z * 0.008]], (t) => 0.0085 * (1 - 0.7 * t), 5, 18);
  f.mesh(g); return g;
}

/** Adım 31 · Demir Nöbetçi'nin kalkanı: üst üste demir plakalar, bronz çember, kor göbek (tek ağ, yüzü +z). */
function korKalkan() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, PI } = Math, R = 0.42;
  f.m = 0.65;
  f.patch(0x4c4b50, 32, 7, (u, v) => { const a = u * 2 * PI, r = R * v, rib = abs(((u * 8) % 1) - 0.5); return [r * cos(a), r * sin(a), 0.1 * (1 - v * v) + 0.012 * (rib > 0.42 ? 1 : 0) * v, 0.55 + 0.35 * v + 0.12 * cos(v * 20), rib > 0.42 ? 0x7d5a34 : 0x444349]; });
  f.patch(0x2b2422, 32, 2, (u, v) => { const a = -u * 2 * PI, r = R * v; return [r * cos(a), r * sin(a), 0.085 * (1 - v * v) - 0.012, 0.7]; });
  const circ = (r, z, w, c) => f.tube(c, Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * 2 * PI; return [r * cos(a), r * sin(a), z]; }), w, 7, 48);
  f.m = 0.8; circ(R, 0, 0.018, 0x9a6632); circ(R * 0.52, 0.078, 0.01, 0x9a6632);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI + 0.2; f.egg(0xb98a4c, R * 0.86 * cos(a), R * 0.86 * sin(a), 0.034, 0.016, 0.016, 0.014, 0, 7, 5); }
  f.egg(0x5a5654, 0, 0, 0.1, 0.085, 0.085, 0.05, 0, 16, 8);
  f.m = 1; for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI + PI / 4; f.tube(0xff7a26, [[0.095 * cos(a), 0.095 * sin(a), 0.103], [0.14 * cos(a + 0.12), 0.14 * sin(a + 0.12), 0.098], [0.2 * cos(a), 0.2 * sin(a), 0.088]], (t) => 0.009 * (1 - 0.7 * t), 5, 8); }
  f.gem(0xff8a30, 0, 0, 0.148, 0.03, 0.03, 0.014);
  f.mesh(g); return g;
}

/** Adım 32 · Barbar'ın koca baltası: iki hilal ağız, kurt dişi oymalı göbek, kürk ve deri sarım (tek ağ). */
function kurtBalta() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, PI } = Math;
  f.m = 0.05; f.tube(0x4a2e1a, [[0, 0, 0], [0.01, 0.5, 0], [0, 1.24, 0]], (t) => 0.027 + 0.003 * sin(t * 80) * (t < 0.5), 11, 54);
  f.m = 0.7; f.egg(0x8c9198, 0, -0.02, 0, 0.042, 0.05, 0.042, 0, 12, 8); for (const y of [0.05, 0.56, 0.8]) f.ring(0xb98a4c, y, 0.034, 0.034, 0, 0.008, 0, 14);
  f.form(0x4d5259, [[0.9, 0.036, 0.036], [0.94, 0.062, 0.056], [1.04, 0.05, 0.046], [1.14, 0.062, 0.056], [1.18, 0.034, 0.034]], 14);
  for (const s of [-1, 1]) f.patch(0x7a818a, 18, 18, (u, v) => { const a = s * u * 2 * PI, c = cos(a), k = s > 0 ? 1 : 0.82, h = (0.055 + 0.2 * v ** 1.7) * k; return [s * (0.035 + (0.215 * v - 0.075 * v * v * c * c) * k), 1.04 + h * c + 0.012 * v, 0.03 * sin(a) * (1 - 0.94 * v), 0.55 + 0.45 * v, v > 0.86 ? 0xe4e8ec : v > 0.7 ? 0x6b727a : 0x4b5058]; });
  f.m = 0.8; for (const z of [-1, 1]) { for (const s of [-1, 1]) f.tube(0xc99a52, [[s * 0.06, 0.985, z * 0.03], [s * 0.115, 1.01, z * 0.024], [s * 0.135, 1.045, z * 0.02], [s * 0.115, 1.08, z * 0.024], [s * 0.06, 1.1, z * 0.03]], 0.0055, 6, 14); f.egg(0xc99a52, 0, 1.04, z * 0.046, 0.028, 0.034, 0.014, 0, 10, 7); }
  f.tube(0x9aa1a9, [[0, 1.17, 0], [0, 1.25, 0], [0, 1.36, 0]], (t) => 0.026 * (1 - t) + 0.001, 8, 6);
  f.m = 0.02; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.03; f.tube(i % 3 ? 0x5a4030 : 0x8b6e50, [[r * cos(a), 0.88, r * sin(a)], [0.056 * cos(a), 0.81, 0.056 * sin(a)], [0.05 * cos(a + 0.2), 0.72 + 0.02 * (i % 4), 0.05 * sin(a + 0.2)]], (t) => 0.011 * (1 - t) + 0.001, 5, 5); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; f.tube(0xe6dcc4, [[0.05 * cos(a), 0.78, 0.05 * sin(a)], [0.068 * cos(a), 0.72, 0.068 * sin(a)], [0.056 * cos(a), 0.66, 0.056 * sin(a)]], (t) => 0.009 * (1 - t) + 0.0008, 6, 5); }
  f.mesh(g); void abs; return g;
}

/** Adım 32 · Suikastçı'nın kurt dişi hançeri: kararmış çelik, ağzı parlak, tırnak biçimli arka diş (tek ağ). */
function kurtHancer() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, abs, PI } = Math;
  f.m = 0.05; f.tube(0x1b1a1e, [[0, 0, 0], [0.005, 0.06, 0], [0, 0.125, 0]], (t) => 0.0145 + 0.0022 * sin(t * 46), 10, 18);
  f.m = 0.8; for (const y of [0.002, 0.124]) f.ring(0xa9804a, y, 0.0175, 0.0175, 0, 0.0038, 0, 12);
  f.tube(0x8c6a3e, [[-0.05, 0.118, 0], [-0.024, 0.136, 0], [0, 0.132, 0], [0.03, 0.14, 0], [0.056, 0.168, 0]], (t) => 0.004 + 0.007 * sin(PI * t), 8, 16);
  f.egg(0xa9804a, 0, -0.014, 0, 0.017, 0.02, 0.017, 0, 10, 7);
  f.patch(0x59626e, 14, 26, (u, v) => { const a = u * 2 * PI, c = cos(a), w = 0.025 * (v > 0.5 ? 1 - ((v - 0.5) / 0.5) ** 1.8 * 0.985 : 1); return [w * c - 0.03 * sin(PI * v * 0.8) + 0.075 * v * v, 0.135 + 0.33 * v, 0.006 * sin(a) * (1 - 0.5 * v), 0.6 + 0.4 * abs(c), c > 0.55 ? 0xe3e9f0 : 0x444c57]; });
  f.tube(0x59626e, [[-0.03, 0.2, 0], [-0.052, 0.222, 0], [-0.058, 0.252, 0]], (t) => 0.007 * (1 - t) + 0.0006, 6, 6);
  f.m = 1; for (const z of [-1, 1]) f.gem(0x4fd9c8, 0, 0.134, z * 0.011, 0.007, 0.01, 0.006);
  f.mesh(g); return g;
}

/** Adım 32 · Kam asası: burgulu ardıç dalı, geyik boynuzu çatal, içinde ışıyan gök taşı, şerit, tüy ve çıngırak (tek ağ). */
function kamAsasi() {
  const g = new THREE.Group(), f = new Forge(), { sin, cos, PI } = Math;
  f.m = 0.02; f.tube(0x5b3d24, Array.from({ length: 9 }, (_, i) => [0.012 * sin(i * 1.4), i * 0.187, 0.01 * cos(i * 1.7)]), (t) => 0.02 + 0.006 * t + 0.0025 * sin(t * 60), 11, 60);
  f.tube(0x7a5632, Array.from({ length: 30 }, (_, i) => { const t = i / 29, a = t * 15; return [0.026 * cos(a), 0.95 + 0.5 * t, 0.026 * sin(a)]; }), 0.006, 5, 70);
  f.m = 0.75; for (const y of [0.02, 0.62, 0.92, 1.47]) f.ring(0xc99a4a, y, 0.03, 0.03, 0, 0.009, 0, 14);
  f.m = 0.04;
  for (const s of [-1, 1]) { // boynuzlar
    const P = [[0, 1.47, 0], [s * 0.09, 1.52, 0], [s * 0.135, 1.63, 0.01], [s * 0.1, 1.76, 0], [s * 0.12, 1.88, -0.01]]; f.tube(0xd9c8a4, P, (t) => 0.021 * (1 - t) ** 0.7 + 0.002, 9, 22);
    f.tube(0xd9c8a4, [[s * 0.128, 1.58, 0], [s * 0.185, 1.62, 0.01], [s * 0.21, 1.7, 0.01]], (t) => 0.012 * (1 - t) + 0.001, 7, 8); f.tube(0xd9c8a4, [[s * 0.112, 1.71, 0], [s * 0.165, 1.77, 0], [s * 0.18, 1.84, 0]], (t) => 0.01 * (1 - t) + 0.001, 7, 8);
  }
  f.m = 1; f.gem(0x7fdcff, 0, 1.6, 0, 0.046, 0.068, 0.046);
  f.m = 0.75; for (let i = 0; i < 3; i++) { const a = i * 2.1; f.tube(0xc99a4a, [[0.02 * cos(a), 1.49, 0.02 * sin(a)], [0.056 * cos(a + 0.4), 1.57, 0.056 * sin(a + 0.4)], [0.04 * cos(a + 0.8), 1.64, 0.04 * sin(a + 0.8)]], (t) => 0.006 * (1 - t) + 0.0015, 6, 9); }
  f.m = 0; ['', 0xb3372a, 0xe6dcc4, 0x2f6d86, 0xb3372a, 0xe6dcc4, 0x2f6d86].forEach((c, i) => { if (!i) return; const a = i * 1.05, w = 0.017, L = 0.26 + 0.07 * (i % 3); // çaput şeritleri
    for (const y of [-1, 1]) f.patch(c, 3, 9, (u, v) => { const r = 0.034 + 0.05 * sin(v * 2.6), b = a + 0.25 * sin(v * 5 + i), o = (u - 0.5) * w * 2 * y; return [r * cos(b) - o * sin(b), 1.44 - L * v, r * sin(b) + o * cos(b), 0.95 - 0.25 * v]; }); });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; f.tube(0x2a2622, [[0.034 * cos(a), 1.42, 0.034 * sin(a)], [0.075 * cos(a), 1.33, 0.075 * sin(a)], [0.07 * cos(a), 1.2, 0.07 * sin(a)]], (t) => 0.003 + 0.014 * sin(PI * t) * (1 - 0.4 * t), 5, 9); }
  f.m = 0.8; for (let i = 0; i < 4; i++) { const a = i * 1.57; f.egg(0xc99a4a, 0.05 * cos(a), 1.41, 0.05 * sin(a), 0.013, 0.016, 0.013, 0, 8, 6); }
  f.mesh(g); return g;
}

export const WEAPON_BUILDERS = { kurtBalta, kurtHancer, kamAsasi, korKilic, korKalkan, ayHancer, dagCekic, staff, drum, kilic, kalkan, balta, hancer, gurz: () => gurz(), erlikKilic, kozHancer, kulBalta, kulGurz: () => gurz(0x2b2422, 0xb5521c, 0x7d7069) };
