import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Sınıf kıyafetleri: kodla modellenmiş zırh, giysi, saç ve yüz parçaları.
// Her parça iskeletin bir kemiğine takılır ve animasyonla birlikte oynar.
//
// Ölçüler, mankenin T-duruşundaki hâline göre metre cinsindendir (ayaklar y=0,
// yüz +Z yönüne bakar, başın tepesi ~2.03). Başka boydaki sınıflar için
// CharacterModel bunları kendiliğinden ölçekler.
//
// Malzemelerde userData.slot = 'main' | 'accent' varsa oyuncunun seçtiği renk uygulanır.
// ---------------------------------------------------------------------------

const TAU = Math.PI * 2;
// Eski tarayıcılarda roundRect yoksa düz dikdörtgen çiz
function rrect(g, x, y, w, h, r) {
  if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
}

function M(color, o = {}, slot) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
  if (slot) m.userData.slot = slot;
  return m;
}

// Basit, tekrarlanabilir gürültü (kürk ve saç pürüzü için)
function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function roughen(geo, amt) {
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = hash3(Math.round(v.x * 400), Math.round(v.y * 400), Math.round(v.z * 400)) - 0.5;
    v.multiplyScalar(1 + n * amt);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---- Dokular (bir kez çizilir) ---------------------------------------------
const texCache = {};
function canvasTex(key, w, h, draw, repeat) {
  if (!texCache[key]) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    texCache[key] = t;
  }
  const t = texCache[key].clone();
  t.needsUpdate = true;
  if (repeat) t.repeat.set(...repeat);
  return t;
}
// Lamel zırh: üst üste binen dikey plaka sıraları
const lamellarTex = (r) => canvasTex('lamel', 128, 128, (g, w, h) => {
  g.fillStyle = '#2a2a2c'; g.fillRect(0, 0, w, h);
  const rows = 4, cols = 8, ph = h / rows, pw = w / cols;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = i * pw + (j % 2) * pw / 2, y = j * ph;
    const gr = g.createLinearGradient(x, y, x + pw, y);
    gr.addColorStop(0, '#9aa0a8'); gr.addColorStop(0.5, '#d4d8dc'); gr.addColorStop(1, '#7c828a');
    g.fillStyle = gr;
    g.beginPath(); rrect(g, x + 1.5, y + 1, pw - 3, ph - 2, [2, 2, 7, 7]); g.fill();
    g.fillStyle = '#3a3a3e';
    g.beginPath(); g.arc(x + pw / 2, y + 5, 1.4, 0, TAU); g.fill();
    if (x + pw > w) { g.save(); g.translate(-w, 0); g.fillStyle = gr; g.beginPath(); rrect(g, x + 1.5, y + 1, pw - 3, ph - 2, [2, 2, 7, 7]); g.fill(); g.restore(); }
  }
}, r);
// Zincir örgü
const mailTex = (r) => canvasTex('mail', 64, 64, (g, w, h) => {
  g.fillStyle = '#4a4d52'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d0d4d9'; g.lineWidth = 1.8;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    g.beginPath(); g.arc(x * 8 + (y % 2) * 4 + 4, y * 8 + 4, 3, 0, TAU); g.stroke();
  }
}, r);
// Dokuma kumaş: hafif doku ve kenar süsü (renk çarpanı malzemeden gelir)
const clothTex = (r) => canvasTex('cloth', 64, 64, (g, w, h) => {
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const v = 200 + Math.floor(Math.random() * 55);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 1);
  }
}, r);
// Deri: koyu lekeler
const leatherTex = (r) => canvasTex('leather', 64, 64, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.08})`;
    g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 7, 1 + Math.random() * 4, Math.random() * 3, 0, TAU); g.fill();
  }
}, r);
// Türk motifli kenar şeridi (kaftan eteği, kuşak)
const trimTex = (r) => canvasTex('trim', 128, 32, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5a1010';
  for (let i = 0; i < 8; i++) {
    const x = i * 16 + 8;
    g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 6, 16); g.lineTo(x, 26); g.lineTo(x - 6, 16); g.closePath(); g.fill();
  }
  g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
}, r);

// ---- Geometri yardımcıları ---------------------------------------------------
function mesh(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = true;
  return o;
}
/** Gövdeye sarılan kabuk: [yükseklik, yarıçap] çiftlerinden döndürme yüzeyi. */
function lathe(profile, seg = 20, phiStart = 0, phiLen = TAU) {
  const pts = profile.map(([y, r]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, seg, phiStart, phiLen);
}
/** X ekseni boyunca uzanan boru (T-duruşunda kollar için). */
function armTube(x0, x1, r0, r1, m, y, z, seg = 12) {
  const g = new THREE.CylinderGeometry(r1, r0, Math.abs(x1 - x0), seg, 1, true);
  const o = mesh(g, m, (x0 + x1) / 2, y, z, 0, 0, x1 > x0 ? -Math.PI / 2 : Math.PI / 2);
  return o;
}
function legTube(y0, y1, r0, r1, m, x, z, seg = 12, open = true) {
  return mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1, open), m, x, (y0 + y1) / 2, z);
}
const scaled = (o, sx, sy, sz) => { o.scale.set(sx, sy, sz); return o; };

/**
 * Sallanan parça: nesneyi (px,py,pz) asılma noktası etrafında döndürülebilen bir gruba koyar.
 * k: hıza duyarlılık, min/max: ileri-geri açı sınırı (radyan; + uç geriye), side: yana açılma oranı.
 */
function swing(obj, px, py, pz, o = {}) {
  const g = new THREE.Group();
  g.position.set(px, py, pz);
  obj.position.x -= px; obj.position.y -= py; obj.position.z -= pz;
  g.add(obj);
  g.userData.swing = { k: 0.1, min: -0.5, max: 0.9, side: 0.6, stiff: 38, damp: 6.5, flutter: 0.025, ...o };
  return g;
}
const group = (...objs) => { const g = new THREE.Group(); for (const o of objs) g.add(o); return g; };

// Kemik adları (GLTFLoader noktaları siler: "DEF-spine.003" -> "DEF-spine003")
const B = {
  head: 'DEF-head', neck: 'DEF-neck', chest: 'DEF-spine003', belly: 'DEF-spine002', waist: 'DEF-spine001', hips: 'DEF-hips',
  uaL: 'DEF-upper_armL', uaR: 'DEF-upper_armR', faL: 'DEF-forearmL', faR: 'DEF-forearmR', handL: 'DEF-handL', handR: 'DEF-handR',
  thL: 'DEF-thighL', thR: 'DEF-thighR', shL: 'DEF-shinL', shR: 'DEF-shinR', ftL: 'DEF-footL', ftR: 'DEF-footR',
};

// Başın merkezi ve yarı ölçüleri
const HEAD = { y: 1.885, z: -0.014, rx: 0.108, ry: 0.158, rz: 0.134 };

/** Ortak parçaları üretmek için küçük bir derleyici: add(kemik, nesne). */
function kit() {
  const parts = [];
  const add = (bone, ...objs) => { for (const o of objs) parts.push({ bone, obj: o }); };
  const both = (fn) => { fn(1, 'L'); fn(-1, 'R'); }; // s = +1 sol (x>0), -1 sağ
  return { parts, add, both };
}

// ---- Ortak parçalar ----------------------------------------------------------
function face(add, skin, o = {}) {
  const sm = M(skin, { roughness: 0.62 });
  const shade = M(new THREE.Color(skin).multiplyScalar(0.72).getStyle(), { roughness: 0.7 });
  const head = mesh(new THREE.SphereGeometry(1, 24, 18), sm, 0, HEAD.y, HEAD.z);
  head.scale.set(HEAD.rx, HEAD.ry, HEAD.rz);
  add(B.head, head);
  // Çene, elmacık kemikleri ve kaş kemeri: yüze derinlik verir
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 16, 12), sm, 0, 1.795, 0.03), 0.09, 0.082, 0.092));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 14, 8), sm, 0, 1.926, 0.098), 0.086, 0.02, 0.032));
  for (const s of [1, -1]) add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 10, 8), sm, s * 0.058, 1.868, 0.078), 0.032, 0.018, 0.028));
  // Burun: köprü + uç + burun kanatları
  add(B.head, mesh(new THREE.BoxGeometry(0.022, 0.058, 0.026), sm, 0, 1.878, 0.13, -0.28, 0, 0));
  if (!o.masked) {
    add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 10, 8), sm, 0, 1.852, 0.138), 0.017, 0.014, 0.016));
    for (const s of [1, -1]) add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 8, 6), sm, s * 0.014, 1.853, 0.13), 0.011, 0.01, 0.012));
  }
  // Gözler: badem biçimli, göz kapağı gölgesiyle
  const white = M('#ddd3c4', { roughness: 0.35 }), iris = M(o.eye || '#24160c', { roughness: 0.2 });
  for (const s of [1, -1]) {
    add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 12, 8), white, s * 0.038, 1.902, 0.111), 0.017, 0.0085, 0.009));
    add(B.head, mesh(new THREE.SphereGeometry(0.0058, 8, 6), iris, s * 0.038, 1.902, 0.119));
    add(B.head, mesh(new THREE.BoxGeometry(0.036, 0.007, 0.012), shade, s * 0.038, 1.911, 0.116, -0.3, 0, 0));
    // Kaş: kalın, dışa doğru incelen
    const brow = mesh(new THREE.BoxGeometry(0.042, 0.011, 0.012), M(o.brow || '#2a1a10', { roughness: 0.95 }), s * 0.042, 1.928, 0.121, 0, 0, s * (o.browTilt ?? 0.15));
    brow.scale.x = 1;
    add(B.head, brow);
  }
  if (o.masked) return; // peçe yüzün alt yarısını örter
  // Dudaklar
  add(B.head, mesh(new THREE.BoxGeometry(0.038, 0.007, 0.012), shade, 0, 1.835, 0.116));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 10, 6), M(new THREE.Color(skin).multiplyScalar(0.85).getStyle(), { roughness: 0.5 }), 0, 1.826, 0.112), 0.017, 0.006, 0.008));
  // Kulaklar
  for (const s of [1, -1]) add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 8, 6), sm, s * 0.108, 1.89, -0.015), 0.015, 0.035, 0.025));
}

/** Deri eldiven: avuç ve bilek (parmaklar gövde rengi kalır). */
function gloves(add, both, m) {
  both((s) => {
    const hand = s > 0 ? B.handL : B.handR;
    add(hand, mesh(new THREE.BoxGeometry(0.08, 0.05, 0.09), m, s * 0.84, 1.594, -0.088));
    add(s > 0 ? B.faL : B.faR, armTube(s * 0.74, s * 0.81, 0.062, 0.07, m, 1.594, -0.095, 10));
  });
}

function boots(add, both, m, o = {}) {
  const top = o.top ?? 0.42;
  both((s) => {
    const bone = s > 0 ? B.shL : B.shR, foot = s > 0 ? B.ftL : B.ftR;
    add(bone, legTube(0.1, top, 0.08, 0.094, m, s * 0.104, -0.06, 12, false));
    if (o.cuff) add(bone, legTube(top - 0.06, top + 0.01, 0.098, 0.104, o.cuff, s * 0.104, -0.06));
    const sole = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m);
    add(foot, scaled(mesh(new THREE.SphereGeometry(1, 14, 10), m, s * 0.105, 0.065, 0.03), 0.072, 0.07, 0.175));
    add(foot, mesh(new THREE.BoxGeometry(0.13, 0.025, 0.32), M('#1c1410'), s * 0.105, 0.012, 0.03));
    sole.geometry.dispose();
  });
}
function trousers(add, both, m) {
  both((s) => {
    add(s > 0 ? B.thL : B.thR, legTube(0.55, 1.06, 0.09, 0.115, m, s * 0.1, -0.025));
    add(s > 0 ? B.shL : B.shR, legTube(0.3, 0.64, 0.085, 0.092, m, s * 0.102, -0.05));
  });
  add(B.hips, scaled(legTube(0.94, 1.12, 0.2, 0.18, m, 0, -0.03, 18), 1, 1, 0.78));
}
function sleeves(add, both, m, o = {}) {
  both((s) => {
    // Omuz başı: kolun gövdeye bağlandığı yeri örter
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 14, 10), m, s * 0.17, 1.6, -0.065), 0.1, 0.1, 0.125));
    add(s > 0 ? B.uaL : B.uaR, armTube(s * 0.13, s * 0.5, 0.092, 0.072, m, 1.6, -0.092));
    if (o.long !== false) add(s > 0 ? B.faL : B.faR, armTube(s * 0.5, s * 0.75, 0.072, 0.06, m, 1.592, -0.1));
    if (o.cuff) add(s > 0 ? B.faL : B.faR, armTube(s * 0.72, s * 0.77, 0.066, 0.064, o.cuff, 1.592, -0.1));
  });
}
function belt(add, m, buckle, y = 1.13, r = 0.185) {
  add(B.waist, scaled(legTube(y - 0.03, y + 0.03, r, r, m, 0, -0.025, 22), 1, 1, 0.8));
  if (buckle) add(B.waist, buckle);
}

// ---- Sınıflar ------------------------------------------------------------------

/** Yiğit: Göktürk ağır piyadesi. Sivri miğfer, kırmızı tuğ, lamel zırh, kaftan. */
function yigit(tier = 1) {
  const { parts, add, both } = kit();
  const steel = M('#a9aeb5', { metalness: 0.75, roughness: 0.42 });
  const darkSteel = M('#6d7279', { metalness: 0.8, roughness: 0.4 });
  const gold = M('#dcae52', { metalness: 0.95, roughness: 0.4 }, 'accent');
  const kaftan = M('#2c4f86', { map: clothTex([4, 4]), roughness: 0.85 }, 'main');
  const trim = M('#c9a03a', { map: trimTex([6, 1]), roughness: 0.6 }, 'accent');
  const leather = M('#4a3222', { map: leatherTex([2, 2]), roughness: 0.7 });
  const red = M('#a01818', { roughness: 0.9 });

  face(add, '#c99470', { brow: '#1e140c' });
  // Kısa sakal ve bıyık
  const hair = M('#1e140c', { roughness: 0.95 });
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), hair, 0, 1.775, 0.075), 0.055, 0.045, 0.05));
  for (const s of [1, -1]) add(B.head, mesh(new THREE.CapsuleGeometry(0.009, 0.035, 3, 6), hair, s * 0.022, 1.85, 0.118, 0, 0, s * 1.2));

  // Miğfer: sivri gövde, altın bant, burun siperi, tepede tuğ
  const dome = mesh(lathe([[0, 0.124], [0.05, 0.12], [0.1, 0.102], [0.15, 0.068], [0.19, 0.032], [0.215, 0.009], [0.225, 0]], 22), steel, 0, 1.925, HEAD.z);
  dome.scale.z = 1.12;
  add(B.head, dome);
  for (let i = 0; i < 4; i++) {
    const rib = mesh(new THREE.BoxGeometry(0.012, 0.2, 0.01), gold, Math.sin(i * TAU / 4) * 0.1, 2.01, HEAD.z + Math.cos(i * TAU / 4) * 0.112, 0, i * TAU / 4, 0);
    rib.rotateX(-0.4);
    add(B.head, rib);
  }
  add(B.head, scaled(legTube(1.915, 1.955, 0.128, 0.128, gold, 0, HEAD.z, 22), 1, 1, 1.12));
  add(B.head, mesh(new THREE.BoxGeometry(0.02, 0.085, 0.012), steel, 0, 1.9, 0.152));
  add(B.head, mesh(new THREE.SphereGeometry(0.018, 8, 6), gold, 0, 2.15, HEAD.z));
  // Tuğ (at kılı): tepeden arkaya dökülen kırmızı püskül
  const plume = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.16;
    plume.add(mesh(new THREE.ConeGeometry(0.022, 0.28, 5), red, Math.sin(a) * 0.05, 2.06, HEAD.z - 0.11, Math.PI - 0.55, a, 0));
  }
  add(B.head, swing(plume, 0, 2.14, HEAD.z - 0.02, { k: 0.06, min: -0.25, max: 0.7, flutter: 0.04 }));
  // Zincir boyunluk (önü açık)
  const av = mesh(new THREE.CylinderGeometry(0.13, 0.155, 0.13, 22, 1, true, 1.1, TAU - 2.2), M('#c4c8ce', { map: mailTex([10, 2]), metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }), 0, 1.86, HEAD.z);
  av.scale.z = 1.12;
  add(B.head, av);

  // Kaftan: kollar, etek kanatları, beden
  sleeves(add, both, kaftan, { cuff: trim });
  add(B.chest, scaled(mesh(lathe([[1.3, 0.175], [1.42, 0.2], [1.55, 0.21], [1.63, 0.2], [1.69, 0.15], [1.73, 0.085]], 22), kaftan, 0, 0, -0.025), 1, 1, 0.82));
  both((s) => {
    const th = s > 0 ? B.thL : B.thR;
    add(th, legTube(0.62, 1.04, 0.17, 0.13, kaftan, s * 0.1, -0.025, 14));
    add(th, legTube(0.6, 0.66, 0.172, 0.168, trim, s * 0.1, -0.025, 14));
  });
  trousers(add, both, M('#3b3226', { map: clothTex([3, 3]) }));
  boots(add, both, leather, { cuff: M('#2a1d14') });
  gloves(add, both, leather);
  // Pelerin: omuzlardan dizlere, koşarken arkaya savrulur
  const capeM = M('#6e1414', { map: clothTex([3, 4]), roughness: 0.9, side: THREE.DoubleSide });
  const cape = mesh(new THREE.CylinderGeometry(0.205, 0.31, 0.92, 20, 6, true, Math.PI * 0.6, Math.PI * 0.8), capeM, 0, 1.2, -0.03);
  cape.scale.z = 0.92;
  const capeHem = mesh(new THREE.CylinderGeometry(0.312, 0.315, 0.05, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), M('#c9a03a', { map: trimTex([5, 1]), side: THREE.DoubleSide }, 'accent'), 0, 0.765, -0.03);
  capeHem.scale.z = 0.92;
  add(B.chest, swing(group(cape, capeHem), 0, 1.66, -0.2, { k: 0.055, min: -0.04, max: 0.6, side: 0.3, stiff: 30, damp: 7 }));
  both((s) => add(B.chest, mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 12), M('#dcae52', { metalness: 0.95, roughness: 0.4 }, 'accent'), s * 0.15, 1.64, 0.07, Math.PI / 2 - 0.4, 0, 0)));

  // Lamel zırh gövdesi
  const lam = M('#ffffff', { map: lamellarTex([10, 3]), metalness: 0.55, roughness: 0.5 });
  add(B.belly, scaled(mesh(lathe([[1.06, 0.2], [1.16, 0.185], [1.26, 0.182], [1.36, 0.196], [1.46, 0.215], [1.54, 0.218], [1.6, 0.205], [1.645, 0.165]], 24), lam, 0, 0, -0.025), 1, 1, 0.84));
  // Göğüs aynası (yuvarlak plaka) ve kenarlar
  add(B.chest, mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 20), steel, 0, 1.46, 0.165, Math.PI / 2 - 0.15, 0, 0));
  add(B.chest, mesh(new THREE.TorusGeometry(0.06, 0.006, 6, 20), gold, 0, 1.46, 0.17, -0.15, 0, 0));
  add(B.chest, scaled(legTube(1.64, 1.67, 0.165, 0.13, gold, 0, -0.025, 22), 1, 1, 0.84));
  // Kemer ve kurt başlı toka
  const buckle = new THREE.Group();
  buckle.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.015, 6), gold, 0, 0, 0, Math.PI / 2, 0, 0));
  buckle.add(mesh(new THREE.ConeGeometry(0.014, 0.03, 4), gold, -0.02, 0.035, 0, 0, 0, 0.3));
  buckle.add(mesh(new THREE.ConeGeometry(0.014, 0.03, 4), gold, 0.02, 0.035, 0, 0, 0, -0.3));
  buckle.position.set(0, 1.12, 0.145);
  belt(add, leather, buckle, 1.12, 0.2);
  // Kemerden sarkan lamel etek (kalçaya takılı)
  add(B.hips, scaled(mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.16, 24, 1, true), M('#ffffff', { map: lamellarTex([12, 1]), metalness: 0.55, roughness: 0.5, side: THREE.DoubleSide }), 0, 1.02, -0.025), 1, 1, 0.82));

  // Omuzluklar: iki kat lamel
  both((s) => {
    const ua = s > 0 ? B.uaL : B.uaR;
    for (let k = 0; k < 2; k++) {
      const p = mesh(new THREE.SphereGeometry(0.125 - k * 0.012, 18, 8, 0, TAU, 0, Math.PI / 2), M('#ffffff', { map: lamellarTex([6, 1]), metalness: 0.55, roughness: 0.5, side: THREE.DoubleSide }), s * (0.25 + k * 0.05), 1.615 - k * 0.035, -0.095, 0, 0, -s * (0.5 + k * 0.25));
      p.scale.set(1, 0.7, 1);
      add(ua, p);
    }
    // Kolluk
    const fa = s > 0 ? B.faL : B.faR;
    add(fa, armTube(s * 0.53, s * 0.73, 0.078, 0.068, steel, 1.592, -0.1, 14));
    add(fa, armTube(s * 0.6, s * 0.62, 0.082, 0.082, gold, 1.592, -0.1, 14));
  });
  if (tier >= 2) {
    // Bahadır: omuzluklarda altın kurt başları, miğferde yanak siperleri, dizlik
    both((s) => {
      const ua = s > 0 ? B.uaL : B.uaR;
      const head = new THREE.Group();
      head.add(scaled(mesh(new THREE.SphereGeometry(1, 10, 8), gold), 0.03, 0.026, 0.04));
      head.add(mesh(new THREE.ConeGeometry(0.014, 0.05, 4), gold, 0, -0.005, 0.045, Math.PI / 2, 0, 0));
      for (const e of [1, -1]) head.add(mesh(new THREE.ConeGeometry(0.01, 0.03, 4), gold, e * 0.018, 0.03, -0.01));
      head.position.set(s * 0.29, 1.69, -0.07);
      head.rotation.set(-0.3, s * 0.4, -s * 0.5);
      add(ua, head);
      add(B.head, mesh(new THREE.BoxGeometry(0.012, 0.11, 0.07), steel, s * 0.118, 1.86, 0.05, 0.15, 0, s * 0.12));
      add(s > 0 ? B.shL : B.shR, scaled(mesh(new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI / 2), steel, s * 0.104, 0.6, 0.02, Math.PI / 2, 0, 0), 0.075, 0.06, 0.075));
    });
    add(B.chest, mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 24), gold, 0, 1.46, 0.168, -0.15, 0, 0));
  }
  if (tier >= 3) {
    // Han: yaldızlı miğfer, göğüs aynasında gök taşı, uzun tuğ, ışıldayan kılıç bandı
    dome.material = M('#d8b25a', { metalness: 0.85, roughness: 0.3 });
    const gem = glowGem('#4fc3ff', 0.022);
    gem.position.set(0, 1.46, 0.18);
    add(B.chest, gem);
    const gem2 = glowGem('#4fc3ff', 0.012);
    gem2.position.set(0, 1.94, 0.15);
    add(B.head, gem2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      add(B.chest, mesh(new THREE.ConeGeometry(0.008, 0.03, 4), gold, Math.cos(a) * 0.085, 1.46 + Math.sin(a) * 0.085, 0.17, Math.PI / 2, 0, -a + Math.PI / 2));
    }
    capeM.color.set('#8a1010');
  }
  return parts;
}

/** Barbar: bozkırın yaban savaşçısı. Çıplak gövde, dövmeler, ayı postu, örgülü saç. */
function barbar(tier = 1) {
  const { parts, add, both } = kit();
  const skin = '#b27b54';
  const hair = M('#3a2415', { roughness: 0.95 });
  const fur = M('#5a4030', { roughness: 1, flatShading: true });
  const furDark = M('#3d2b1f', { roughness: 1, flatShading: true });
  const leather = M('#3a2a1a', { map: leatherTex([2, 2]), roughness: 0.75 }, 'accent');
  const cloth = M('#8a1f1f', { map: clothTex([3, 3]), roughness: 0.9 }, 'main');
  const bone = M('#e3d8c0', { roughness: 0.6 });
  const bronze = M('#a8742c', { metalness: 0.85, roughness: 0.35 });
  const ink = M('#2a4f7a', { roughness: 0.8 });

  face(add, skin, { brow: '#2a180c', browTilt: 0.32 });
  // Kaslar: göğüs, karın, omuz, pazı, ense
  const sk = M(skin, { roughness: 0.6 });
  both((s) => {
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 16, 12), sk, s * 0.088, 1.49, 0.092), 0.1, 0.055, 0.03));
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.1, 1.675, -0.06), 0.085, 0.045, 0.07));
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.15, 1.42, -0.06), 0.06, 0.11, 0.1));
    for (let r = 0; r < 3; r++) add(B.belly, scaled(mesh(new THREE.SphereGeometry(1, 10, 8), sk, s * 0.034, 1.37 - r * 0.062, 0.094), 0.03, 0.027, 0.02));
    const ua = s > 0 ? B.uaL : B.uaR, fa = s > 0 ? B.faL : B.faR;
    add(ua, scaled(mesh(new THREE.SphereGeometry(1, 14, 10), sk, s * 0.235, 1.625, -0.09), 0.08, 0.085, 0.085));
    add(ua, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.37, 1.605, -0.06), 0.085, 0.058, 0.052));
    add(ua, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.37, 1.6, -0.13), 0.08, 0.055, 0.045));
    add(fa, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.57, 1.6, -0.1), 0.075, 0.058, 0.058));
  });
  // Saç: arkaya taranmış gür kütle + iki örgü
  add(B.head, scaled(mesh(roughen(new THREE.SphereGeometry(1, 16, 12, 0, TAU, 0, Math.PI * 0.62), 0.12), hair, 0, 1.905, -0.03), 0.112, 0.15, 0.14));
  add(B.head, scaled(mesh(roughen(new THREE.SphereGeometry(1, 12, 10), 0.18), hair, 0, 1.8, -0.1), 0.1, 0.13, 0.07));
  both((s) => {
    const braid = new THREE.Group();
    for (let i = 0; i < 5; i++) braid.add(mesh(new THREE.SphereGeometry(0.024 - i * 0.002, 8, 6), hair, s * 0.085, 1.79 - i * 0.04, -0.06));
    braid.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), M('#a8742c', { metalness: 0.85, roughness: 0.35 }), s * 0.085, 1.6, -0.06));
    add(B.head, swing(braid, s * 0.085, 1.82, -0.06, { k: 0.07, min: -0.6, max: 0.7, side: 0.8, flutter: 0.02 }));
  });
  // Alın bağı
  add(B.head, scaled(legTube(1.95, 1.975, 0.112, 0.112, leather, 0, HEAD.z, 22), 1, 1, 1.16));
  // Uzun örgülü sakal
  add(B.head, scaled(mesh(roughen(new THREE.SphereGeometry(1, 14, 10), 0.2), hair, 0, 1.8, 0.07), 0.09, 0.07, 0.065));
  const beard = new THREE.Group();
  for (let i = 0; i < 4; i++) beard.add(mesh(new THREE.SphereGeometry(0.03 - i * 0.004, 8, 6), hair, 0, 1.75 - i * 0.04, 0.1 - i * 0.004));
  beard.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8), bronze, 0, 1.6, 0.088));
  add(B.head, swing(beard, 0, 1.77, 0.1, { k: 0.04, min: -0.3, max: 0.5, flutter: 0.01 }));

  // Kemik ve kurt dişi kolye
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.2;
    const x = Math.sin(a) * 0.15, z = -0.02 + Math.cos(a) * 0.15, y = 1.62 - Math.cos(a) * 0.045;
    const tooth = mesh(new THREE.ConeGeometry(0.011, 0.045, 6), bone, x, y, z, Math.PI, 0, 0);
    tooth.rotation.set(Math.PI - 0.3, 0, 0);
    tooth.position.y -= 0.02;
    add(B.chest, tooth);
  }
  add(B.chest, scaled(mesh(new THREE.TorusGeometry(0.15, 0.005, 6, 24, Math.PI * 0.75), leather, 0, 1.64, -0.02, Math.PI / 2 + 0.3, 0, Math.PI * 0.125), 1, 1, 1));

  // Dövmeler: kollarda halka desenler ve göğüste geyik boynuzu kıvrımları
  both((s) => {
    const ua = s > 0 ? B.uaL : B.uaR;
    // Göğüste kıvrık motif (gövdeye çok yakın ince şeritler)
    for (let k = 0; k < 3; k++) {
      const arc = mesh(new THREE.TorusGeometry(0.04 + k * 0.011, 0.0035, 4, 16, Math.PI * 1.2), ink, s * 0.088, 1.48, 0.135 - k * 0.006, -0.3, s * 0.35, s > 0 ? 0.6 : Math.PI - 1.9);
      add(B.chest, arc);
    }
  });

  // Ayı postu: sol omuzda ayı başı, sırtta pelerin, omuzları saran kürk
  const mantle = mesh(roughen(new THREE.TorusGeometry(0.16, 0.045, 8, 20), 0.3), fur, 0, 1.67, -0.04, Math.PI / 2, 0, 0);
  mantle.scale.set(1.08, 0.82, 1);
  add(B.chest, mantle);
  const cape = mesh(roughen(new THREE.CylinderGeometry(0.21, 0.3, 0.7, 16, 4, true, Math.PI * 0.62, Math.PI * 0.76), 0.18), fur, 0, 1.3, -0.04);
  cape.material = cape.material.clone(); cape.material.side = THREE.DoubleSide;
  add(B.chest, swing(cape, 0, 1.65, -0.18, { k: 0.045, min: -0.04, max: 0.5, side: 0.25, stiff: 30, damp: 7 }));
  const bear = new THREE.Group();
  bear.add(scaled(mesh(roughen(new THREE.SphereGeometry(1, 12, 10), 0.25), fur, 0, 0, 0), 0.1, 0.085, 0.11));
  bear.add(scaled(mesh(roughen(new THREE.SphereGeometry(1, 10, 8), 0.2), furDark, 0, -0.015, 0.09), 0.05, 0.04, 0.06));
  bear.add(mesh(new THREE.SphereGeometry(0.014, 6, 5), M('#111'), 0, -0.005, 0.15));
  for (const s of [1, -1]) {
    bear.add(mesh(new THREE.SphereGeometry(0.026, 8, 6), furDark, s * 0.065, 0.065, -0.02));
    bear.add(mesh(new THREE.SphereGeometry(0.008, 6, 5), M('#c8a040', { emissive: '#3a2000' }), s * 0.04, 0.03, 0.085));
  }
  bear.position.set(0.21, 1.73, -0.02);
  bear.rotation.set(-0.2, 0.5, -0.2);
  add(B.uaL, bear);
  add(B.uaL, scaled(mesh(roughen(new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI / 2), 0.25), fur, 0.24, 1.63, -0.09, 0, 0, -0.5), 0.13, 0.1, 0.12));

  // Bilekte deri kolluk, kollarda kayış
  both((s) => {
    const fa = s > 0 ? B.faL : B.faR;
    add(fa, armTube(s * 0.6, s * 0.77, 0.07, 0.062, leather, 1.592, -0.1, 12));
    for (const x of [0.63, 0.7]) add(fa, armTube(s * x, s * (x + 0.015), 0.073, 0.072, bronze, 1.592, -0.1, 12));
  });

  // Kalın kemer, tunç toka, peştamal
  const buckle = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 16), bronze, 0, 1.12, 0.15, Math.PI / 2, 0, 0);
  belt(add, leather, buckle, 1.12, 0.205);
  add(B.waist, scaled(legTube(1.07, 1.17, 0.21, 0.21, leather, 0, -0.025, 22), 1, 1, 0.8));
  add(B.hips, swing(mesh(new THREE.BoxGeometry(0.2, 0.42, 0.015), cloth, 0, 0.87, 0.14, -0.08, 0, 0), 0, 1.08, 0.13, { k: 0.06, min: -0.9, max: 0.12, side: 0.3 }));
  add(B.hips, swing(mesh(new THREE.BoxGeometry(0.24, 0.45, 0.015), cloth, 0, 0.86, -0.2, 0.1, 0, 0), 0, 1.08, -0.18, { k: 0.08, min: -0.1, max: 0.9, side: 0.3 }));
  // Deri pantolon, kürk dolak, çizme
  trousers(add, both, leather);
  both((s) => {
    const sh = s > 0 ? B.shL : B.shR;
    add(sh, mesh(roughen(new THREE.CylinderGeometry(0.1, 0.085, 0.28, 12, 3), 0.25), fur, s * 0.104, 0.36, -0.06));
  });
  boots(add, both, M('#2e2018', { map: leatherTex([2, 2]) }), { top: 0.25 });
  if (tier >= 2) {
    // Bahadır: sağ omuzda dikenli demir omuzluk, kolda dövme halkaları
    const iron = M('#5e6268', { metalness: 0.8, roughness: 0.45 });
    const pad = mesh(new THREE.SphereGeometry(0.12, 16, 8, 0, TAU, 0, Math.PI / 2), iron, -0.26, 1.63, -0.09, 0, 0, 0.55);
    pad.scale.set(1, 0.65, 1);
    add(B.uaR, pad);
    for (let i = 0; i < 3; i++) add(B.uaR, mesh(new THREE.ConeGeometry(0.018, 0.09, 6), bone, -0.24 - i * 0.04, 1.7 - i * 0.025, -0.09, 0, 0, 0.55 + i * 0.1));
    add(B.chest, mesh(new THREE.BoxGeometry(0.04, 0.42, 0.012), leather, -0.06, 1.48, 0.13, 0.12, 0, -0.62));
    both((s) => {
      const fa = s > 0 ? B.faL : B.faR;
      for (const x of [0.52, 0.55]) add(fa, armTube(s * x, s * (x + 0.008), 0.0665, 0.066, ink, 1.6, -0.1, 14));
    });
  }
  if (tier >= 3) {
    // Han: boynuzlu kurt kafatası miğfer, ayının gözleri kor gibi yanar, kemerde ateş taşı
    const skull = new THREE.Group();
    const skullM = M('#c9bc98', { roughness: 0.6 });
    skull.add(scaled(mesh(new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI * 0.55), skullM), 0.12, 0.1, 0.14));
    // Alına uzanan kurt burnu, göz çukurları ve dişler
    skull.add(scaled(mesh(new THREE.SphereGeometry(1, 12, 8), skullM, 0, 0.02, 0.12), 0.06, 0.04, 0.08));
    skull.add(scaled(mesh(new THREE.SphereGeometry(1, 8, 6), M('#1a1410'), 0, 0.03, 0.2), 0.02, 0.015, 0.012));
    for (const s of [1, -1]) {
      skull.add(scaled(mesh(new THREE.SphereGeometry(1, 8, 6), M('#1a1410'), s * 0.05, 0.05, 0.11), 0.022, 0.018, 0.015));
      skull.add(mesh(new THREE.ConeGeometry(0.008, 0.04, 5), skullM, s * 0.03, -0.015, 0.17, Math.PI, 0, 0));
    }
    for (const s of [1, -1]) {
      // Boğa boynuzu: önce yana, sonra yukarı kıvrılan sivrilen parçalar
      const hornM = M('#cbbd98', { roughness: 0.55 });
      let x = s * 0.1, y = 0.03, a = -s * 1.45, r = 0.03;
      for (let k = 0; k < 5; k++) {
        const len = 0.06;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r, len, 8), k === 4 ? M('#3a3026') : hornM);
        seg.position.set(x - Math.sin(a) * len / 2, y + Math.cos(a) * len / 2, -0.02);
        seg.rotation.z = a;
        skull.add(seg);
        x -= Math.sin(a) * len; y += Math.cos(a) * len;
        a += s * 0.38; r *= 0.78;
      }
    }
    skull.position.set(0, 1.96, -0.01);
    add(B.head, skull);
    const ember = glowGem('#ff7a1a', 0.03);
    ember.position.set(0, 1.12, 0.175);
    add(B.waist, ember);
    for (const s of [1, -1]) { const e = glowGem('#ff7a1a', 0.009); e.position.set(0.21 + s * 0.04, 1.76, 0.07); add(B.uaL, e); }
  }
  return parts;
}

/** Suikastçı: Kara Gölge. Kapüşon, yalnızca gözleri açık peçe, çapraz kınlar, kan kırmızısı kuşak. */
function suikast(tier = 1) {
  const { parts, add, both } = kit();
  const cloth = M('#1f1f24', { map: clothTex([4, 4]), roughness: 0.95 }, 'main');
  const clothSide = M('#1f1f24', { map: clothTex([4, 4]), roughness: 0.95, side: THREE.DoubleSide }, 'main');
  const sash = M('#7a1f1f', { map: clothTex([3, 3]), roughness: 0.85 }, 'accent');
  const sashSide = M('#7a1f1f', { roughness: 0.85, side: THREE.DoubleSide }, 'accent');
  const leather = M('#2a2220', { map: leatherTex([2, 2]), roughness: 0.6 });
  const silver = M('#c8ccd2', { metalness: 0.9, roughness: 0.25 });
  const mask = M('#141416', { roughness: 0.9 });

  face(add, '#b98563', { brow: '#120c08', browTilt: 0.28, eye: '#3a2c18', masked: true });
  // Peçe: burnun altından çeneye kadar
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 20, 12, 0, TAU, Math.PI * 0.52, Math.PI * 0.48), mask, 0, 1.892, HEAD.z + 0.004), HEAD.rx + 0.008, HEAD.ry + 0.012, HEAD.rz + 0.012));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 12, 8), mask, 0, 1.8, 0.035), 0.095, 0.085, 0.098));
  // Kapüşon: başı saran, önü açık kabuk ve arkada sivri uç
  const hood = mesh(new THREE.SphereGeometry(1, 24, 16, Math.PI * 0.72, TAU - Math.PI * 0.44 + 0.0, 0, Math.PI * 0.78), clothSide, 0, 1.9, HEAD.z - 0.01);
  hood.scale.set(0.128, 0.175, 0.155);
  add(B.head, hood);
  add(B.head, mesh(new THREE.ConeGeometry(0.06, 0.18, 10), cloth, 0, 1.94, -0.17, -2.2, 0, 0));
  const cap = mesh(new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, Math.PI * 0.3), clothSide, 0, 1.9, HEAD.z - 0.01);
  cap.scale.set(0.128, 0.175, 0.155);
  add(B.head, cap);
  // Kapüşonun yüz çevresindeki kalın kenarı
  add(B.head, scaled(mesh(new THREE.TorusGeometry(1, 0.1, 6, 24, Math.PI * 1.25), cloth, 0, 1.87, 0.11, -0.25, 0, -Math.PI * 0.125), 0.105, 0.12, 0.1));  // Omuz pelerini (kısa)
  const cowl = mesh(new THREE.CylinderGeometry(0.12, 0.27, 0.18, 24, 1, true), clothSide, 0, 1.62, -0.03);
  cowl.scale.z = 0.82;
  add(B.chest, cowl);

  // Gövde: dar deri yelek, çapraz kayışlar ve kınlar
  sleeves(add, both, cloth, { cuff: leather });
  add(B.belly, scaled(mesh(lathe([[1.06, 0.188], [1.16, 0.165], [1.26, 0.16], [1.36, 0.178], [1.46, 0.198], [1.54, 0.2], [1.6, 0.185], [1.65, 0.14]], 22), leather, 0, 0, -0.025), 1, 1, 0.83));
  for (const s of [1, -1]) {
    const strap = mesh(new THREE.BoxGeometry(0.035, 0.5, 0.012), M('#151212'), 0, 1.4, 0.16, 0.1, 0, s * 0.62);
    add(B.chest, strap);
    // Arkada çapraz hançer kınları
    const sh = new THREE.Group();
    sh.add(mesh(new THREE.BoxGeometry(0.05, 0.3, 0.025), leather, 0, 0, 0));
    sh.add(mesh(new THREE.ConeGeometry(0.03, 0.06, 4), silver, 0, -0.18, 0, Math.PI, Math.PI / 4, 0));
    sh.add(mesh(new THREE.BoxGeometry(0.055, 0.02, 0.03), silver, 0, 0.15, 0));
    sh.position.set(s * 0.06, 1.42, -0.2);
    sh.rotation.set(0, 0, s * 0.7);
    add(B.chest, sh);
    for (let i = 0; i < 4; i++) add(B.chest, mesh(new THREE.SphereGeometry(0.008, 6, 5), silver, s * (0.04 + i * 0.03), 1.33 + i * 0.065 * 1, 0.172 - i * 0.004));
  }
  // Kan kırmızısı kuşak ve sarkan uçları
  add(B.waist, scaled(legTube(1.08, 1.19, 0.198, 0.19, sash, 0, -0.025, 22), 1, 1, 0.8));
  add(B.hips, swing(group(
    mesh(new THREE.BoxGeometry(0.06, 0.34, 0.01), sashSide, 0.13, 0.92, 0.1, 0.05, -0.4, 0.12),
    mesh(new THREE.BoxGeometry(0.05, 0.28, 0.01), sashSide, 0.17, 0.94, 0.07, 0.05, -0.6, 0.2),
  ), 0.15, 1.09, 0.09, { k: 0.11, min: -0.8, max: 1.1, side: 0.9, flutter: 0.05 }));
  // Peçenin arkadan sarkan uçları
  for (const s of [1, -1]) {
    const tail = mesh(new THREE.BoxGeometry(0.045, 0.42, 0.008), mask, s * 0.03, 1.66, -0.2, 0.12, 0, s * 0.08);
    add(B.head, swing(tail, s * 0.03, 1.86, -0.17, { k: 0.12, min: -0.1, max: 1.2, side: 0.8, flutter: 0.06 }));
  }
  // Kemerde boş kın
  add(B.hips, mesh(new THREE.BoxGeometry(0.04, 0.22, 0.03), leather, -0.2, 1.0, 0.02, 0, 0, -0.2));

  // Kolluk (gümüş perçinli)
  both((s) => {
    const fa = s > 0 ? B.faL : B.faR;
    add(fa, armTube(s * 0.55, s * 0.76, 0.074, 0.064, leather, 1.592, -0.1, 12));
    for (const x of [0.58, 0.64, 0.7]) add(fa, mesh(new THREE.SphereGeometry(0.009, 6, 5), silver, s * x, 1.66, -0.1));
  });
  // Dar pantolon, bacak sargısı, yumuşak keçe çizme
  trousers(add, both, cloth);
  both((s) => {
    const sh = s > 0 ? B.shL : B.shR;
    for (let i = 0; i < 4; i++) add(sh, legTube(0.24 + i * 0.07, 0.27 + i * 0.07, 0.083, 0.08, M('#2b2b30'), s * 0.103, -0.06));
  });
  boots(add, both, M('#151414', { roughness: 0.9 }), { top: 0.24 });
  gloves(add, both, leather);
  if (tier >= 2) {
    // Bahadır: gümüş omuz plakası, uylukta atma bıçakları
    add(B.uaL, scaled(mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, TAU, 0, Math.PI / 2), silver, 0.25, 1.63, -0.09, 0, 0, -0.55), 1, 0.6, 1));
    for (let i = 0; i < 3; i++) {
      add(B.thR, mesh(new THREE.BoxGeometry(0.02, 0.12, 0.006), silver, -0.2, 0.82 - i * 0.005, -0.04 + i * 0.035, 0, Math.PI / 2, 0.15));
    }
    add(B.thR, legTube(0.8, 0.84, 0.125, 0.125, leather, -0.1, -0.025));
  }
  if (tier >= 3) {
    // Han: gözlerde mor ışıltı, dumanlı uzun pelerin
    for (const s of [1, -1]) { const e = glowGem('#b46bff', 0.006); e.position.set(s * 0.039, 1.902, 0.125); add(B.head, e); }
    const smoke = M('#1a1420', { roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const cloak = mesh(new THREE.CylinderGeometry(0.2, 0.34, 1.0, 20, 6, true, Math.PI * 0.6, Math.PI * 0.8), smoke, 0, 1.12, -0.03);
    cloak.scale.z = 0.92;
    const hem = mesh(new THREE.CylinderGeometry(0.342, 0.345, 0.04, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), M('#7a1f1f', { side: THREE.DoubleSide }, 'accent'), 0, 0.63, -0.03);
    hem.scale.z = 0.92;
    add(B.chest, swing(group(cloak, hem), 0, 1.62, -0.2, { k: 0.06, min: -0.04, max: 0.65, side: 0.3, stiff: 30, damp: 7 }));
  }
  return parts;
}

/** Şaman (Kam): tüylü başlık, gözlerin önünde boncuk saçak, şeritli cüppe, göğüste tunç ayna. */
function saman(tier = 1) {
  const { parts, add, both } = kit();
  const robe = M('#5a3d26', { map: leatherTex([3, 3]), roughness: 0.85 }, 'main');
  const robeSide = M('#5a3d26', { map: leatherTex([3, 3]), roughness: 0.85, side: THREE.DoubleSide }, 'main');
  const band = M('#2f6a6a', { map: trimTex([5, 1]), roughness: 0.7 }, 'accent');
  const bronze = M('#b0803a', { metalness: 0.9, roughness: 0.28, emissive: '#2a1800' });
  const ribbonCols = ['#b52a22', '#2f5fa8', '#ece4d2', '#c9a03a', '#2f6a6a'].map((c) => M(c, { roughness: 0.85, side: THREE.DoubleSide }));

  face(add, '#b58460', { brow: '#8a8478', browTilt: 0.1 });
  // Seyrek ak sakal
  const grey = M('#a8a296', { roughness: 0.95 });
  add(B.head, mesh(new THREE.ConeGeometry(0.03, 0.11, 8), grey, 0, 1.76, 0.1, Math.PI + 0.3, 0, 0));
  // Arkaya dökülen uzun kır saç ve keçe külah
  add(B.head, scaled(mesh(roughen(new THREE.SphereGeometry(1, 16, 12, Math.PI * 0.75, Math.PI * 1.5, 0.3, Math.PI * 0.62), 0.08), M('#6e675c', { roughness: 1, side: THREE.DoubleSide }), 0, 1.86, HEAD.z - 0.01), 0.118, 0.19, 0.145));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI * 0.42), M('#3a2a1c', { map: leatherTex([2, 2]) }), 0, 1.89, HEAD.z), 0.116, 0.17, 0.142));
  // Başlık bandı
  add(B.head, scaled(legTube(1.93, 1.985, 0.113, 0.113, band, 0, HEAD.z, 22), 1, 1, 1.16));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2), robe, 0, 1.975, HEAD.z), 0.108, 0.07, 0.128));
  // Kartal ve baykuş tüyleri: başın çevresinde yukarı ve dışa açılan halka
  const featherW = M('#d8cdb8', { roughness: 0.8, side: THREE.DoubleSide });
  const featherB = M('#6b4a2a', { roughness: 0.8, side: THREE.DoubleSide });
  const tipM = M('#1c1814', { roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU;
    const f = new THREE.Group();
    const vane = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), i % 2 ? featherB : featherW);
    vane.scale.set(0.024, 0.085, 0.006);
    vane.position.y = 0.085;
    f.add(vane);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), tipM);
    tip.scale.set(0.017, 0.025, 0.007);
    tip.position.y = 0.16;
    f.add(tip);
    f.position.set(Math.sin(a) * 0.1, 1.97, HEAD.z + Math.cos(a) * 0.12);
    f.rotation.set(Math.cos(a) * 0.45, a, 0, 'YXZ');
    f.rotation.x = 0;
    f.rotateY(0);
    // Dışa doğru eğ
    const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), 0.75);
    f.quaternion.premultiply(tilt);
    add(B.head, f);
  }
  // Gözlerin önüne sarkan boncuk saçak
  const beadCols = [M('#b52a22', { roughness: 0.3 }), M('#2f5fa8', { roughness: 0.3 }), M('#ece4d2', { roughness: 0.3 }), bronze];
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.17;
    const x = Math.sin(a) * 0.125, z = HEAD.z + Math.cos(a) * 0.15;
    add(B.head, mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.1, 4), M('#2a1e14'), x, 1.885, z));
    for (let k = 0; k < 3; k++) add(B.head, mesh(new THREE.SphereGeometry(0.0085, 6, 5), beadCols[(i + k) % 4], x, 1.915 - k * 0.032, z));
  }

  // Cüppe: beden, kollar, uzun etek kanatları
  sleeves(add, both, robe, { cuff: band });
  add(B.belly, scaled(mesh(lathe([[1.0, 0.205], [1.12, 0.188], [1.24, 0.18], [1.36, 0.195], [1.46, 0.214], [1.54, 0.216], [1.6, 0.2], [1.67, 0.14]], 24), robe, 0, 0, -0.025), 1, 1, 0.84));
  both((s) => {
    const th = s > 0 ? B.thL : B.thR;
    add(th, legTube(0.32, 1.02, 0.19, 0.13, robeSide, s * 0.1, -0.025, 16));
    add(th, legTube(0.31, 0.37, 0.192, 0.188, band, s * 0.1, -0.025, 16));
  });
  trousers(add, both, M('#3a2a1c'));
  boots(add, both, M('#4a3322', { map: leatherTex([2, 2]) }), { top: 0.3 });
  // Kuşak, çıngıraklar
  add(B.waist, scaled(legTube(1.1, 1.17, 0.2, 0.2, band, 0, -0.025, 22), 1, 1, 0.82));
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.42;
    add(B.waist, mesh(new THREE.ConeGeometry(0.018, 0.035, 8), bronze, Math.sin(a) * 0.2, 1.08, -0.025 + Math.cos(a) * 0.17));
  }
  // Göğüste büyük tunç ayna (toli) ve küçük aynalar
  add(B.chest, mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 28), bronze, 0, 1.44, 0.172, Math.PI / 2 - 0.12, 0, 0));
  add(B.chest, mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 28), M('#7a5520', { metalness: 0.8, roughness: 0.4 }), 0, 1.44, 0.176, -0.12, 0, 0));
  add(B.chest, mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.2, 4), M('#2a1e14'), 0.05, 1.56, 0.14, 0.15, 0, -0.5));
  add(B.chest, mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.2, 4), M('#2a1e14'), -0.05, 1.56, 0.14, 0.15, 0, 0.5));
  for (const [x, y] of [[0.13, 1.32], [-0.13, 1.32], [0.15, 1.52], [-0.15, 1.52]]) add(B.chest, mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 14), bronze, x, y, 0.15, Math.PI / 2 - 0.2, 0, -x * 2));
  // Şeritler: göğüs, sırt ve omuzlardan sarkan renkli kumaşlar
  let n = 0;
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * 0.35 + (i / 26) * (TAU - Math.PI * 0.7);
    const len = 0.28 + ((i * 7) % 5) * 0.05;
    const x = Math.sin(a) * 0.21, z = -0.025 + Math.cos(a) * 0.18;
    const r = mesh(new THREE.PlaneGeometry(0.03, len), ribbonCols[n++ % ribbonCols.length], x, 1.55 - len / 2, z, 0, a, 0);
    r.rotateX(-0.08);
    add(B.chest, swing(r, x, 1.55, z, { k: 0.1, min: Math.cos(a) > 0.3 ? -0.9 : -0.1, max: Math.cos(a) > 0.3 ? 0.15 : 1.0, side: 0.8, flutter: 0.06 }));
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    const len = 0.22 + ((i * 3) % 4) * 0.05;
    const x = Math.sin(a) * 0.235, z = -0.025 + Math.cos(a) * 0.2;
    add(B.hips, swing(mesh(new THREE.PlaneGeometry(0.028, len), ribbonCols[(i * 2) % ribbonCols.length], x, 1.06 - len / 2, z, 0, a, 0), x, 1.06, z, { k: 0.1, min: Math.cos(a) > 0.3 ? -0.9 : -0.1, max: Math.cos(a) > 0.3 ? 0.15 : 1.0, side: 0.8, flutter: 0.06 }));
  }
  // Kol yeninden sarkan saçaklar
  both((s) => {
    const ua = s > 0 ? B.uaL : B.uaR;
    for (let i = 0; i < 5; i++) add(ua, mesh(new THREE.PlaneGeometry(0.025, 0.16), ribbonCols[(i + (s > 0 ? 0 : 2)) % 5], s * (0.25 + i * 0.05), 1.48, -0.1, 0, Math.PI / 2, 0));
  });
  if (tier >= 2) {
    // Bahadır: başlıkta geyik boynuzları, kollarda tunç bilezik
    const antlerM = M('#d9c9a3', { roughness: 0.7 });
    both((s) => {
      const ant = new THREE.Group();
      ant.add(mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.22, 6), antlerM, 0, 0.11, 0));
      for (let k = 0; k < 3; k++) ant.add(mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.09, 5), antlerM, s * 0.03, 0.08 + k * 0.06, 0, 0, 0, -s * 0.9));
      ant.position.set(s * 0.09, 1.99, HEAD.z - 0.02);
      ant.rotation.z = -s * 0.45;
      add(B.head, ant);
      add(s > 0 ? B.faL : B.faR, armTube(s * 0.7, s * 0.73, 0.068, 0.067, bronze, 1.594, -0.1, 12));
    });
  }
  if (tier >= 3) {
    // Han: ışıyan tunç ayna ve çevresinde dönen ata ruhları
    const glowMirror = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ color: '#ffe8a0', emissive: '#ffcf6a', emissiveIntensity: 1.6 }));
    glowMirror.position.set(0, 1.44, 0.18);
    glowMirror.rotation.x = -0.12;
    add(B.chest, glowMirror);
    spiritOrbs(add, '#7fd4ff', 3, 1.45, 0.6);
  }
  return parts;
}

// ---- Düşmanlar ------------------------------------------------------------------

/** Kıvrık boynuz: yana çıkıp yukarı ve öne kıvrılan, sivrilen parçalar. */
function horn(parent, s, m, tipM, o = {}) {
  let x = s * (o.x ?? 0.08), y = o.y ?? 1.98, z = o.z ?? -0.01, a = -s * (o.a0 ?? 1.2), r = o.r ?? 0.03;
  const len = o.len ?? 0.06, n = o.n ?? 6, bend = o.bend ?? 0.32;
  for (let k = 0; k < n; k++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, len, 8), k === n - 1 ? tipM : m);
    seg.position.set(x - Math.sin(a) * len / 2, y + Math.cos(a) * len / 2, z);
    seg.rotation.z = a;
    seg.castShadow = true;
    parent(seg);
    x -= Math.sin(a) * len; y += Math.cos(a) * len; z += o.fwd ?? 0;
    a += s * bend; r *= 0.82;
  }
}
/** Parmakların ucunda kemik pençeler (T-duruşunda kol boyunca +X/-X). */
function claws(add, both, m, len = 0.08) {
  both((s) => {
    for (let i = 0; i < 4; i++) {
      add(s > 0 ? B.handL : B.handR, mesh(new THREE.ConeGeometry(0.009, len, 5), m, s * (0.95 + len / 2), 1.592, -0.035 - i * 0.024, 0, 0, -s * Math.PI / 2));
    }
  });
}
function glowEyes(add, color, z = 0.12, y = 1.9, r = 0.014) {
  for (const s of [1, -1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 3 }));
    e.scale.set(1.3, 0.7, 0.6);
    e.position.set(s * 0.04, y, z);
    add(B.head, e);
  }
}

/** Abası: mor tenli iblis. Kıvrık boynuzlar, kızıl gözler, dişler, kemik pençeler, sırtta dikenler. */
function abasi() {
  const { parts, add, both } = kit();
  const skin = '#4a3a5e';
  const sk = M(skin, { roughness: 0.55 });
  const dark = M('#231a2c', { roughness: 0.9 });
  const bone = M('#d8ccb0', { roughness: 0.6 });
  const tip = M('#2a2420', { roughness: 0.6 });
  const rag = M('#2b2030', { map: clothTex([3, 3]), roughness: 1, side: THREE.DoubleSide });
  // Baş: iri kaş kemeri, yassı burun, geniş ağız ve dişler
  const head = mesh(new THREE.SphereGeometry(1, 22, 16), sk, 0, HEAD.y, HEAD.z);
  head.scale.set(HEAD.rx + 0.01, HEAD.ry, HEAD.rz + 0.005);
  add(B.head, head);
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 16, 12), sk, 0, 1.8, 0.035), 0.1, 0.085, 0.1));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 14, 8), sk, 0, 1.93, 0.1), 0.1, 0.028, 0.045));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 10, 8), sk, 0, 1.865, 0.135), 0.03, 0.022, 0.022));
  add(B.head, mesh(new THREE.BoxGeometry(0.11, 0.022, 0.02), M('#120a10'), 0, 1.815, 0.125));
  for (const x of [-0.04, -0.015, 0.015, 0.04]) add(B.head, mesh(new THREE.ConeGeometry(0.007, 0.03, 5), bone, x, 1.822, 0.132, Math.PI, 0, 0));
  for (const s of [1, -1]) add(B.head, mesh(new THREE.ConeGeometry(0.01, 0.05, 6), bone, s * 0.05, 1.835, 0.128, 0, 0, 0));
  glowEyes(add, '#ff3a22', 0.122, 1.9, 0.013);
  for (const s of [1, -1]) {
    add(B.head, mesh(new THREE.ConeGeometry(0.025, 0.09, 6), sk, s * 0.12, 1.92, -0.02, 0, 0, -s * 1.1));
    horn((o) => add(B.head, o), s, bone, tip, { x: 0.075, y: 1.99, a0: 1.0, n: 7, len: 0.065, bend: 0.3, r: 0.034, fwd: 0.012 });
  }
  // Gövde kasları
  both((s) => {
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 14, 10), sk, s * 0.09, 1.49, 0.09), 0.1, 0.06, 0.035));
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.11, 1.68, -0.06), 0.09, 0.05, 0.08));
    add(s > 0 ? B.uaL : B.uaR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.24, 1.625, -0.09), 0.085, 0.09, 0.09));
    add(s > 0 ? B.uaL : B.uaR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.37, 1.605, -0.07), 0.09, 0.06, 0.06));
    add(s > 0 ? B.faL : B.faR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.58, 1.6, -0.1), 0.08, 0.06, 0.06));
    // Omuz dikenleri ve kemik kolluklar
    for (let i = 0; i < 3; i++) add(s > 0 ? B.uaL : B.uaR, mesh(new THREE.ConeGeometry(0.02, 0.1, 6), bone, s * (0.22 + i * 0.05), 1.7, -0.09, 0, 0, -s * 0.3));
    add(s > 0 ? B.faL : B.faR, armTube(s * 0.62, s * 0.76, 0.072, 0.064, bone, 1.592, -0.1, 10));
  });
  for (let i = 0; i < 4; i++) add(B.chest, mesh(new THREE.ConeGeometry(0.03, 0.14, 6), bone, 0, 1.62 - i * 0.12, -0.2, -1.2, 0, 0));
  claws(add, both, bone, 0.09);
  // Kemer, kafatası tokası, yırtık peştamal
  belt(add, dark, null, 1.12, 0.2);
  add(B.waist, scaled(mesh(new THREE.SphereGeometry(1, 10, 8), bone, 0, 1.12, 0.165), 0.035, 0.04, 0.03));
  add(B.hips, swing(mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.4, 16, 1, true, -0.9, 1.8), rag, 0, 0.88, -0.02), 0, 1.08, 0.12, { k: 0.06, min: -0.8, max: 0.12, side: 0.3 }));
  add(B.hips, swing(mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.45, 16, 1, true, Math.PI - 1, 2), rag, 0, 0.86, -0.02), 0, 1.08, -0.18, { k: 0.07, min: -0.1, max: 0.8, side: 0.3 }));
  trousers(add, both, dark);
  both((s) => add(s > 0 ? B.shL : B.shR, mesh(roughen(new THREE.CylinderGeometry(0.1, 0.085, 0.3, 10, 3), 0.25), M('#3a2c40', { flatShading: true, roughness: 1 }), s * 0.104, 0.3, -0.06)));
  boots(add, both, M('#1c1424'), { top: 0.2 });
  return parts;
}

/** Albastı: solgun kadın ruh. Dizine dek kara saç, yırtık elbise, yeşil ışıyan gözler, uzun pençeler. */
function albasti() {
  const { parts, add, both } = kit();
  const pale = '#c9cfbf';
  face(add, pale, { brow: '#1a1a1a', browTilt: -0.15, eye: '#0a0a0a' });
  glowEyes(add, '#7dff9a', 0.121, 1.902, 0.011);
  const hairM = M('#0e0e10', { roughness: 0.85, side: THREE.DoubleSide });
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 18, 12, 0, TAU, 0, Math.PI * 0.55), hairM, 0, 1.895, HEAD.z - 0.01), HEAD.rx + 0.012, HEAD.ry + 0.012, HEAD.rz + 0.008));
  // Yüzün iki yanından ve arkadan sarkan uzun saç
  const back = mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.95, 14, 4, true, Math.PI * 0.55, Math.PI * 0.9), hairM, 0, 1.45, -0.03);
  add(B.head, swing(back, 0, 1.92, -0.1, { k: 0.08, min: -0.05, max: 0.8, side: 0.5, flutter: 0.05 }));
  both((s) => {
    const lock = mesh(new THREE.BoxGeometry(0.05, 0.55, 0.03), hairM, s * 0.1, 1.62, 0.06, 0, 0, s * 0.05);
    add(B.head, swing(lock, s * 0.1, 1.88, 0.04, { k: 0.07, min: -0.6, max: 0.6, side: 0.6, flutter: 0.05 }));
  });
  // Yırtık, soluk yeşil elbise
  const dress = M('#4b5a52', { map: clothTex([3, 4]), roughness: 1, side: THREE.DoubleSide });
  add(B.belly, scaled(mesh(lathe([[1.06, 0.19], [1.18, 0.165], [1.3, 0.165], [1.42, 0.19], [1.52, 0.2], [1.6, 0.185], [1.66, 0.13]], 20), dress, 0, 0, -0.025), 1, 1, 0.82));
  sleeves(add, both, dress, { long: false });
  // Kalçaya bağlı geniş etek (bacak açılınca yatay boru gibi durmasın)
  add(B.hips, scaled(mesh(lathe([[0.42, 0.3], [0.6, 0.27], [0.8, 0.235], [0.98, 0.2], [1.1, 0.185]], 22), dress, 0, 0, -0.025), 1, 1, 0.85));
  // Etekten sarkan yırtık şeritler
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU, x = Math.sin(a) * 0.24, z = -0.025 + Math.cos(a) * 0.2;
    add(B.hips, swing(mesh(new THREE.PlaneGeometry(0.06, 0.35), dress, x, 0.55, z, 0, a, 0), x, 0.72, z, { k: 0.1, min: Math.cos(a) > 0.3 ? -0.8 : -0.1, max: Math.cos(a) > 0.3 ? 0.15 : 0.9, side: 0.8, flutter: 0.08 }));
  }
  claws(add, both, M('#e8e8dc', { roughness: 0.4 }), 0.13);
  trousers(add, both, M(pale));
  boots(add, both, M('#9aa494'), { top: 0.15 });
  return parts;
}

/** Tepegöz: tek gözlü dev. Kel kafa ve tepede perçem, koca göbek, dışarı taşan dişler, kürk peştamal. */
function tepegoz() {
  const { parts, add, both } = kit();
  const skin = '#9b7556';
  const sk = M(skin, { roughness: 0.6 });
  const fur = M('#4a3626', { roughness: 1, flatShading: true });
  const bronze = M('#a8742c', { metalness: 0.8, roughness: 0.4 });
  const tusk = M('#efe6cf', { roughness: 0.5 });
  const head = mesh(new THREE.SphereGeometry(1, 22, 16), sk, 0, HEAD.y, HEAD.z);
  head.scale.set(HEAD.rx + 0.015, HEAD.ry + 0.005, HEAD.rz + 0.01);
  add(B.head, head);
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 16, 12), sk, 0, 1.79, 0.03), 0.11, 0.09, 0.105));
  // Tek göz: göz akı, kızıl bebek, kara orta; üstünde tek kalın kaş
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 16, 12), M('#f4efe4', { roughness: 0.3 }), 0, 1.9, 0.1), 0.05, 0.042, 0.035));
  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), new THREE.MeshStandardMaterial({ color: '#ff4a2a', emissive: '#ff3a1a', emissiveIntensity: 1.1 }));
  iris.position.set(0, 1.9, 0.128);
  iris.scale.z = 0.5;
  add(B.head, iris);
  add(B.head, mesh(new THREE.SphereGeometry(0.01, 8, 6), M('#050505'), 0, 1.9, 0.139));
  add(B.head, mesh(new THREE.BoxGeometry(0.13, 0.025, 0.03), M('#3a2817'), 0, 1.945, 0.125, -0.3, 0, 0));
  add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 10, 8), sk, 0, 1.855, 0.135), 0.032, 0.02, 0.02));
  add(B.head, mesh(new THREE.BoxGeometry(0.12, 0.016, 0.02), M('#2a0f0a'), 0, 1.81, 0.128));
  for (const s of [1, -1]) {
    add(B.head, mesh(new THREE.ConeGeometry(0.012, 0.05, 6), tusk, s * 0.045, 1.83, 0.13, 0, 0, s * 0.15));
    add(B.head, scaled(mesh(new THREE.SphereGeometry(1, 8, 6), sk, s * 0.12, 1.88, -0.01), 0.02, 0.045, 0.03));
  }
  // Tepede düğümlü perçem
  add(B.head, mesh(new THREE.SphereGeometry(0.03, 8, 6), M('#2a1a10'), 0, 2.04, -0.03));
  add(B.head, swing(mesh(new THREE.ConeGeometry(0.025, 0.22, 6), M('#2a1a10'), 0, 1.95, -0.12, Math.PI - 0.4, 0, 0), 0, 2.04, -0.04, { k: 0.05, min: -0.3, max: 0.6, flutter: 0.03 }));
  // Göbek, göğüs, omuz, kol kasları
  add(B.belly, scaled(mesh(new THREE.SphereGeometry(1, 18, 14), sk, 0, 1.22, 0.06), 0.21, 0.2, 0.17));
  both((s) => {
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 14, 10), sk, s * 0.09, 1.47, 0.08), 0.1, 0.07, 0.05));
    add(B.chest, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.11, 1.68, -0.06), 0.1, 0.06, 0.09));
    add(s > 0 ? B.uaL : B.uaR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.24, 1.62, -0.09), 0.09, 0.095, 0.095));
    add(s > 0 ? B.uaL : B.uaR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.37, 1.6, -0.08), 0.1, 0.07, 0.07));
    add(s > 0 ? B.faL : B.faR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.58, 1.595, -0.1), 0.09, 0.07, 0.07));
    add(s > 0 ? B.faL : B.faR, armTube(s * 0.66, s * 0.76, 0.074, 0.07, bronze, 1.592, -0.1, 12));
    add(s > 0 ? B.thL : B.thR, scaled(mesh(new THREE.SphereGeometry(1, 12, 10), sk, s * 0.1, 0.8, -0.02), 0.1, 0.22, 0.1));
    add(s > 0 ? B.shL : B.shR, mesh(roughen(new THREE.CylinderGeometry(0.11, 0.09, 0.3, 10, 3), 0.25), fur, s * 0.104, 0.3, -0.06));
  });
  // Kürk peştamal, ip kemer, kemik süs
  add(B.hips, mesh(roughen(new THREE.CylinderGeometry(0.23, 0.3, 0.32, 16, 3, true), 0.18), M('#4a3626', { roughness: 1, flatShading: true, side: THREE.DoubleSide }), 0, 0.92, -0.02));
  belt(add, M('#6b5233'), null, 1.07, 0.235);
  for (let i = 0; i < 3; i++) add(B.waist, mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), tusk, -0.12 + i * 0.03, 1.02, 0.18, 0, 0, 0.3));
  boots(add, both, M('#5a4030'), { top: 0.16 });
  return parts;
}

export const OUTFITS = { yigit, barbar, suikast, saman, abasi, albasti, tepegoz };

/** Görünüş kademesi: 1-3. seviye Er, 4-6 Bahadır, 7+ Han. */
export const tierFor = (level) => (level >= 7 ? 3 : level >= 4 ? 2 : 1);
export const TIER_NAMES = { 1: 'Er', 2: 'Bahadır', 3: 'Han' };

/** Kademe süsleri için ortak parçalar */
function glowGem(color, r = 0.012) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.2 });
  return new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), m);
}
/** Karakterin çevresinde dönen ışık topları (Han kademesi). */
function spiritOrbs(add, color, n = 3, y = 1.5, r = 0.55) {
  const ring = new THREE.Group();
  ring.position.set(0, y, -0.02);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 3, roughness: 0.3 }));
    orb.position.set(Math.cos(a) * r, Math.sin(i * 2.3) * 0.12, Math.sin(a) * r);
    ring.add(orb);
  }
  ring.userData.spin = 1.4;
  add(B.hips, ring);
}
/** Ölçülerin alındığı mankenin ölçeği (CharacterModel bununla oranlar). */
export const OUTFIT_REF_SCALE = 1.077;
