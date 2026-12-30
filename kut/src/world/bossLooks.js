import * as THREE from 'three';
import { Forge, TAU, vec3 } from './forge.js';

// ---------------------------------------------------------------------------
// Bossların görünüş katmanı: her bossa kendi siluetini veren ek parçalar (boynuz, omurga dikenleri,
// kobra başlığı…) ve can azaldıkça güçlenen ışık (çatlaklar, göğüs ateşi, ruh alevleri).
// Parçalar dövme gereciyle (forge.js) üretilir ve aynı malzemeyi kullanır: yeni gölgelendirici yok.
// ---------------------------------------------------------------------------

const { sin, cos, PI } = Math;
const SIDES = [-1, 1];
const BONE = 0xe8d9b8, BRONZE = 0xa66d37, GOLD = 0xe5af55, DARK = 0x2a1c16;
const taper = (r, p = 0.75) => (t) => 5e-4 + r * (1 - t) ** p;

let glowTex = null;
/** Yumuşak ışık lekesi (toplamalı çizilir). */
function softGlow() {
  if (glowTex) return glowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (glowTex = new THREE.CanvasTexture(cv));
}
const halo = (color, size, opacity = 0.8) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlow(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); s.userData.o = opacity; s.userData.s = size;
  return s;
};

/** Halkalı, kıvrık boynuz: pts eğrisi boyunca incelir; üzerinde boğumlar ve iki bilezik. */
function horn(f, pts, r, color = 0x8a7358) {
  f.m = 0.12;
  f.tube(color, pts, (t) => 0.002 + r * (1 - t) ** 0.7 * (1 + 0.07 * cos(t * PI * 30)), 12, 40);
  f.m = 0.6;
  const c = new THREE.CatmullRomCurve3(pts.map((p) => vec3(...p)));
  for (const t of [0.06, 0.14, 0.34]) {
    const a = c.getPoint(t), b = c.getPoint(t + 0.03);
    f.tube(GOLD, [a.toArray(), a.clone().lerp(b, 0.5).toArray(), b.toArray()], r * (1 - t) ** 0.7 * 1.16, 12, 3);
  }
  f.m = 0.09;
}
/** Kürk/tüy tutamı. */
const tuft = (f, color, x, y, z, dx, dy, dz, w) => f.tube(color, [[x, y, z], [x + dx * 0.45, y + dy * 0.3, z + dz * 0.45], [x + dx, y + dy, z + dz]], (t) => 0.002 + w * (1 - t) ** 0.6 * (0.75 + 0.6 * sin(PI * Math.min(1, t * 1.6))), 6, 6, 0.55);
/** Küçük kuru kafa. */
function skull(f, x, y, z, s) {
  f.egg(BONE, x, y, z, s, s * 0.95, s * 0.95, 0, 12, 8);
  f.egg(BONE, x, y - s * 0.75, z + s * 0.3, s * 0.6, s * 0.5, s * 0.5, 0, 8, 6);
  for (const e of SIDES) f.egg(DARK, x + e * s * 0.36, y - s * 0.1, z + s * 0.82, s * 0.25, s * 0.27, s * 0.16, 0, 8, 5);
  f.egg(DARK, x, y - s * 0.42, z + s * 0.88, s * 0.1, s * 0.16, s * 0.1, 0, 6, 4);
}

// ------------------------------------------------------------------ Tepegöz
/** Model T duruşunda ve kendi ölçüsünde (boy ~3,9): parçalar kemiklerin bağlama matrisine göre takılır. */
function tepegoz(cm) {
  let body = null, skin = null;
  cm.model.traverse((o) => { if (o.isSkinnedMesh) { body = o; if (o.material.name === 'skin') skin = o; } });
  if (!body) return null;
  const at = {};
  body.skeleton.bones.forEach((b, i) => {
    at[b.name.replace(/\W/g, '')] = () => {
      const g = new THREE.Group();
      g.matrixAutoUpdate = false; g.matrix.copy(body.skeleton.boneInverses[i]).multiply(body.bindMatrix);
      b.add(g);
      return g;
    };
  });
  const glows = [], lights = [];
  // Baş: iki yana açılıp yukarı kıvrılan koca boynuzlar, kaşın üstünde demir çivili kuşak
  const head = at.Head(), h = new Forge();
  for (const s of SIDES) {
    horn(h, [[s * 0.3, 3.76, -0.02], [s * 0.62, 3.8, 0.02], [s * 0.93, 4.02, 0.12], [s * 1.0, 4.4, 0.26], [s * 0.82, 4.72, 0.36]], 0.15);
    // kırık yan boynuz
    h.tube(0x8a7358, [[s * 0.26, 3.86, -0.12], [s * 0.42, 4.02, -0.2], [s * 0.46, 4.2, -0.24]], (t) => 0.075 - 0.03 * t, 8, 6);
  }
  // Dağınık yele: düz tepeyi kapatan, enseye dökülen saç tutamları ve bağlı perçem
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4, r = 0.06 + 0.2 * ((i % 7) / 6), x = r * sin(a) * 1.15, z = -0.06 + r * cos(a), back = z < 0.02 ? 1 : 0.35;
    tuft(h, [0x241710, 0x3a2417, 0x1a100b][i % 3], x, 3.93 - r * 0.25, z, x * (0.5 + back * 0.6), 0.1 - back * (0.34 + 0.12 * sin(i * 3)), z * 0.5 - 0.13 * back, 0.055);
  }
  tuft(h, 0x2c1a10, 0, 3.95, -0.05, 0.05, 0.34, -0.3, 0.09);
  h.m = 0.7; h.ring(GOLD, 4.0, 0.07, 0.07, -0.08, 0.022, 0.005, 12); h.m = 0.09;
  glows.push(h.mesh(head).material);
  const eye = halo(0xff9a3a, 0.95, 0.55); eye.position.set(0, 3.66, 0.52); head.add(eye); lights.push(eye);
  // Göğüs/sırt: omuzları saran kürk pelerin, sırtında saplı kalmış mızrak ve oklar (Oğuz'un izleri)
  const chest = at.Chest(), c = new Forge(), fur = [0x3a271b, 0x4d3423, 0x2c1d15, 0x5e412b];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
    const a = ((i + (row % 2) * 0.5) / 25.5) * PI, X = cos(a) * (0.66 - row * 0.07), Z = -0.1 - sin(a) * (0.42 - row * 0.03);
    tuft(c, fur[(i * 3 + row) % 4], X, 3.22 - Math.abs(X) * 0.18 + row * 0.07, Z, X * 0.28, -0.5 - 0.16 * sin(i * 2.3) + row * 0.12, -0.12 - 0.1 * sin(i), 0.075);
  }
  const shaft = (x, y, z, dx, dy, dz, r, fl) => {
    const L = 1, e = [x + dx * L, y + dy * L, z + dz * L];
    c.tube(0x6b4a30, [[x, y, z], [x + dx * 0.5, y + dy * 0.5, z + dz * 0.5], e], r, 6, 2);
    if (fl) for (let k = 0; k < 3; k++) c.tube(k ? 0xb9402c : 0xe9dfc8, [[e[0], e[1], e[2]], [e[0] - dx * 0.1 + 0.05 * cos(k * 2.1), e[1] - dy * 0.1 + 0.05 * sin(k * 2.1), e[2] - dz * 0.1], [e[0] - dx * 0.24, e[1] - dy * 0.24, e[2] - dz * 0.24]], 0.022, 4, 3, 0.2);
    else { c.m = 0.7; c.tube(BRONZE, [[x + dx * 0.72, y + dy * 0.72, z + dz * 0.72], [x + dx * 0.78, y + dy * 0.78, z + dz * 0.78]], r * 1.5, 8, 1); c.m = 0.09; }
  };
  shaft(-0.32, 3.0, -0.3, -0.42, 0.75, -0.72, 0.03, false);
  shaft(0.28, 2.75, -0.32, 0.22, 0.26, -0.6, 0.014, true);
  shaft(0.42, 3.05, -0.28, 0.32, 0.34, -0.48, 0.014, true);
  // Omuz başlarında kurban kafatasları
  for (const s of SIDES) skull(c, s * 0.6, 3.3, 0.22, 0.13);
  // Derideki kor çatlakları: noktalar ten yüzeyine izdüşürülür
  c.m = 1;
  if (skin) {
    const probe = new THREE.Mesh(skin.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster();
    const surf = (x, y, back) => { ray.set(vec3(x, y, back ? -3 : 3), vec3(0, 0, back ? 1 : -1)); const hit = ray.intersectObject(probe)[0]; return hit ? [x, y, hit.point.z + (back ? -0.004 : 0.004)] : null; };
    const crack = (x, y, a, len, w, back, depth = 2) => {
      const pts = []; let px = x, py = y, d = a;
      for (let i = 0; i <= 5; i++) { const p = surf(px, py, back); if (!p || Math.abs(px) > 0.4 || py < 1.95 || py > 3.15) break; pts.push(p); d += sin(i * 5.1 + x * 40) * 0.75; px += Math.cos(d) * len / 5; py += Math.sin(d) * len / 5; }
      if (pts.length > 2) {
        c.tube(0xff5a1a, pts, (t) => 0.001 + w * (1 - t) ** 0.6 * (0.8 + 0.35 * cos(t * 26)), 5, pts.length * 3);
        if (depth) { const m = pts[2]; crack(m[0], m[1], d + 1.0, len * 0.6, w * 0.7, back, depth - 1); crack(m[0], m[1], d - 1.1, len * 0.5, w * 0.6, back, 0); }
      }
    };
    for (const [x, y, a, l] of [[0.02, 2.85, -1.9, 0.6], [-0.3, 2.75, -1.2, 0.5], [0.3, 2.6, -2.0, 0.5], [0.1, 2.5, -1.0, 0.45]]) crack(x, y, a, l, 0.016, false);
    for (const [x, y, a, l] of [[0.12, 2.9, -1.2, 0.8], [-0.2, 2.6, -2, 0.7], [0.3, 2.4, 0.6, 0.5]]) crack(x, y, a, l, 0.018, true);
    probe.material.dispose();
  }
  glows.push(c.mesh(chest).material);
  return { glows, lights, rim: new THREE.Color(0.32, 0.12, 0.05), update: null };
}

// ----------------------------------------------------------------- Gulyabani
function gulyabani(body) {
  const t = body.children[0], f = new Forge(), glows = [], lights = [];
  // Sırtta kürek kemiğinden kuyruğa dökülen kemik omurga
  for (let i = 0; i < 9; i++) {
    const k = i / 8, y = 1.72 - k * 0.95, z = -0.28 - 0.07 * sin(k * PI), L = 0.4 * (0.55 + 0.75 * sin(0.5 + k * 2.2));
    f.egg(0xb7aa90, 0, y, z, 0.075, 0.055, 0.07, 0, 8, 6);
    f.tube(BONE, [[0, y, z], [0, y + L * 0.32, z - L * 0.62], [0, y + L * 0.95, z - L * 0.95]], taper(0.052), 8, 9);
    for (const s of SIDES) if (i > 1 && i < 8) f.tube(BONE, [[s * 0.04, y, z], [s * 0.2, y + 0.02, z - 0.07], [s * 0.3, y - 0.12, z + 0.02]], taper(0.03), 6, 7);
  }
  // Omuzlarda kafatasları ve zincirli ruh fenerleri
  for (const s of SIDES) {
    skull(f, s * 0.43, 1.7, 0.14, 0.095);
    skull(f, s * 0.55, 1.61, 0.03, 0.075);
    f.m = 0.6;
    for (let i = 0; i < 5; i++) f.ring(0x4a4650, 0.8 - i * 0.055, 0.02, 0.012, 0.25, 0.007, s * (0.27 + i * 0.004), 8);
    f.ring(BRONZE, 0.52, 0.05, 0.05, 0.25, 0.013, s * 0.29, 12); f.ring(BRONZE, 0.36, 0.05, 0.05, 0.25, 0.013, s * 0.29, 12);
    for (let i = 0; i < 4; i++) f.tube(BRONZE, [[s * 0.29 + 0.052 * cos(i * PI / 2), 0.52, 0.25 + 0.052 * sin(i * PI / 2)], [s * 0.29 + 0.052 * cos(i * PI / 2), 0.36, 0.25 + 0.052 * sin(i * PI / 2)]], 0.007, 5, 1);
    f.m = 1; f.egg(0x9fd8ff, s * 0.29, 0.43, 0.25, 0.03, 0.055, 0.03, 0, 8, 6); f.m = 0.09;
    const l = halo(0x8fc8ff, 0.34, 0.6); l.position.set(s * 0.29, 0.44, 0.27); t.add(l); lights.push(l);
  }
  // Kaburgaların ardında yanan ruh ateşi
  f.m = 1;
  f.egg(0x8f7bff, 0, 1.22, 0.24, 0.085, 0.13, 0.03, 0, 10, 8);
  f.m = 0.09;
  glows.push(f.mesh(t).material);
  const heart = halo(0x9b86ff, 0.95, 0.62); heart.position.set(0, 1.22, 0.36); t.add(heart); lights.push(heart);
  // Çevresinde dönen ruh alevleri
  const orbit = new THREE.Group(); body.add(orbit);
  for (let i = 0; i < 6; i++) { const w = halo(i % 2 ? 0xb9a6ff : 0x8fd8ff, 0.3, 0.75); orbit.add(w); lights.push(w); }
  return {
    glows, lights, rim: new THREE.Color(0.16, 0.13, 0.36),
    update(time, pow) {
      orbit.children.forEach((w, i) => { const a = time * (0.7 + pow * 0.5) + (i * TAU) / 6; w.position.set(sin(a) * (0.95 + 0.1 * sin(time + i)), 0.75 + 0.55 * sin(time * 0.9 + i * 1.7), cos(a) * 0.95); });
    },
  };
}

// ----------------------------------------------------------------- Şahmeran
function sahmeran(body) {
  const t = body.children.find((o) => o.isGroup) || body, f = new Forge(), glows = [], lights = [];
  // Kobra başlığı: omuzdan tepeye açılan, ortası oyuk pullu yelpaze; kenarı altın, içinde göz benekleri
  const W = (v) => 0.55 * sin(PI * Math.min(1, 0.13 + v * 0.87)) ** 0.62;
  const hood = (u, v, lift = 0) => { const s = u * 2 - 1, w = W(v); return [s * w, 0.28 + v * 0.98 + 0.05 * (1 - s * s), -0.27 + 0.17 * s * s - 0.05 * sin(v * PI) + lift]; };
  f.m = 0.3;
  f.patch(0x0f6f63, 30, 22, (u, v, row, col) => {
    const s = Math.abs(u * 2 - 1), band = sin(v * 40) > 0.3, [x, y, z] = hood(u, v);
    const spot = Math.hypot((s - 0.55) / 0.2, (v - 0.55) / 0.13);
    const color = s > 0.93 ? GOLD : spot < 0.45 ? 0x1a0f12 : spot < 0.75 ? GOLD : spot < 1 ? 0x0a3a3c : band ? 0x128f7c : 0x0c5a58;
    return [x, y, z, 0.62 + 0.45 * (1 - s) + 0.12 * ((row + col) % 2), color, s > 0.93 ? 0.8 : 0.3];
  }, false);
  // Kenar boyunca güneş dişleri
  f.m = 0.8;
  for (let i = 0; i <= 12; i++) for (const s of SIDES) {
    const v = 0.1 + (i / 12) * 0.86, [x, y, z] = hood(s > 0 ? 1 : 0, v), a = (0.15 + v * 1.15), L = 0.09 + 0.09 * sin(v * PI) + (i % 2 ? 0 : 0.05);
    f.tube(i % 2 ? BRONZE : GOLD, [[x, y, z], [x + s * Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6, z + 0.01], [x + s * Math.cos(a) * L, y + Math.sin(a) * L, z + 0.03]], taper(0.026, 0.9), 6, 4);
  }
  for (const s of SIDES) { const [x, y, z] = hood(0.5 + s * 0.275, 0.55, 0.03); f.m = 1; f.egg(0x7dffd0, x, y, z, 0.03, 0.045, 0.012, 0, 8, 6); f.m = 0.8; }
  // Ön önlük: kemerden sarkan pullu, altın kenarlı parça (gövde ile halkanın birleştiği yeri kapatır)
  f.patch(0x0d5f58, 12, 14, (u, v, row) => {
    const s = u * 2 - 1, w = 0.17 * (1 - v * 0.35), edge = Math.abs(s) > 0.8 || row > 12;
    return [s * w, -0.3 - v * 0.52 + 0.06 * v * Math.abs(s), 0.33 + 0.13 * sin(v * 2) - 0.06 * s * s, 0.7 + 0.3 * cos(s * 9) * cos(v * 30), edge ? GOLD : 0x117a6c, edge ? 0.8 : 0.35];
  }, false);
  for (let i = 0; i < 3; i++) f.gem(i === 1 ? 0xc92a4e : 0x37e0c0, 0, -0.4 - i * 0.13, 0.375 + i * 0.035, 0.036, 0.05, 0.02);
  glows.push(f.mesh(t).material);
  // Kuyruk halkası üstünde sırt yüzgeci: gövde eğrisiyle aynı formül (underworld.js)
  const pts = [];
  for (let e = 0; e <= 60; e++) { const k = e / 60, n = PI + k * 10.4, r = Math.min(1, Math.max(0, k - 0.102) * 7.5) * (0.66 + k * 0.61); pts.push(vec3(r * sin(n), 1.105 - 0.788 * Math.min(1, k * 4.13) - 0.272 * k, r * cos(n))); }
  const curve = new THREE.CatmullRomCurve3(pts), c = new Forge();
  c.m = 0.55;
  for (let i = 0; i < 64; i++) {
    const k = 0.2 + (i / 64) * 0.76, p = curve.getPoint(k), d = curve.getTangent(k), rad = 0.291 - 0.097 * k - 0.191 * k ** 6, L = (0.1 + 0.05 * (i % 3 === 0)) * (1.15 - k * 0.5);
    c.tube(i % 3 ? 0x17a08a : GOLD, [[p.x, p.y + rad * 0.93, p.z], [p.x + d.x * L * 0.5, p.y + rad + L * 0.75, p.z + d.z * L * 0.5], [p.x + d.x * L * 1.25, p.y + rad + L, p.z + d.z * L * 1.25]], taper(0.045), 6, 4, 0.45);
  }
  // Kuyruk ucunda altın çıngırak
  const tip = curve.getPoint(1), dt = curve.getTangent(1);
  c.m = 0.8;
  for (let i = 0; i < 5; i++) c.egg(i % 2 ? BRONZE : GOLD, tip.x + dt.x * i * 0.06, tip.y + 0.05 + i * 0.012, tip.z + dt.z * i * 0.06, 0.075 - i * 0.01, 0.075 - i * 0.01, 0.075 - i * 0.01, 0, 8, 6);
  glows.push(c.mesh(body).material);
  const crown = halo(0x6dffd2, 1.25, 0.3); crown.position.set(0, 0.95, -0.34); t.add(crown); lights.push(crown);
  return { glows, lights, rim: new THREE.Color(0.05, 0.3, 0.24), update: null };
}

/**
 * Şahmeran'ın yelpazesindeki yedi yılan: modelin kendi kemikleri (Yilan1a..7b) her karede hafifçe salınır; boss güçlendikçe
 * hızlanır, saldırı hazırlığında geri çekilir, vuruşta öne atılır. Klipler bu kemiklere dokunmaz.
 */
function crestSnakes(e, bone) {
  const list = [];
  for (let i = 1; i <= 7; i++) for (const k of ['a', 'b']) { const b = bone[`Yilan${i}${k}`]; if (b) list.push({ b, q: b.quaternion.clone(), i, end: k === 'b' }); }
  if (!list.length) return null;
  const E = new THREE.Euler(), Q = new THREE.Quaternion(); let lean = 0, last = 0;
  return (time, pow) => {
    const dt = Math.min(0.1, Math.max(0, time - last)); last = time;
    const want = e.state === 'windup' ? -0.24 : e.state === 'strike' || e.state === 'attack' ? 0.34 : 0;
    lean += (want - lean) * Math.min(1, dt * (want > 0 ? 14 : 5));
    const w = 0.9 + 1.3 * pow, amp = 0.07 + 0.06 * pow;
    for (const { b, q, i, end } of list) {
      const p = time * w + i * 1.7 - (end ? 0.9 : 0), k = end ? 1.35 : 1;
      E.set(sin(p) * amp * k + lean * (end ? 0.7 : 0.5), sin(p * 0.7 + 1) * amp * 0.8 * k, sin(p * 0.83 + i) * amp * k);
      b.quaternion.copy(q).multiply(Q.setFromEuler(E));
    }
  };
}
/** Yelbeğen (V60): karnındaki Ay `e.belly` ile parlar ve gövdeyi gerer; susturulan her baş (`e.nap`) sarkıp uyur, uyanıklar yutarken öne uzanır. */
const NECKS = [['Boy2L', 24, -46], ['Boy2R', 24, 46], ['Boy1L', 62, -26], ['Boy1R', 62, 26], ['Boy3L', 46, -52], ['Boy3R', 46, 52], ['Head', 34, 0]];
function moonGut(e, bone, inv) {
  const Q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), rad = PI / 180, L = [];
  NECKS.forEach(([n, x, z], i) => { for (const [k, b] of [[0, bone[n]], [1, bone[n.replace('Boy', 'Bas')]]]) if (b && !(k && n === 'Head')) { const q = inv[k ? n.replace('Boy', 'Bas') : n]; L.push({ b, i, x: k ? 38 : x, z: k ? 0 : z, ax: X.clone().applyQuaternion(q), az: Z.clone().applyQuaternion(q), v: 0, raw: b.quaternion.clone(), put: null }); } });
  let time = 0, open = 0, isik = 1, reach = 0; const gut = (e.cm.gut = moonPlace(e, bone));
  e.cm.after = (dt) => { // klip iskelete yazıldıktan sonra
    dt = Math.min(0.1, dt); time += dt; const nap = e.nap || 0, suck = e.state === 'suck', w = e.dead ? 1 : e.belly ?? 0;
    open += (w - open) * Math.min(1, dt * (e.dead ? 9 : 4.2)); isik += ((e.dead ? 0 : 1) - isik) * Math.min(1, dt * 9); gut.op.value.set(open, isik, time); reach += ((suck ? 1 : 0) - reach) * Math.min(1, dt * 4);
    for (const o of L) { // mikser bu kareyi yazdıysa üstüne eklenir, yazmadıysa önce eski ek geri alınır
      if (o.put && o.b.quaternion.equals(o.put)) o.b.quaternion.copy(o.raw); o.raw.copy(o.b.quaternion);
      const asleep = o.i < nap && !e.dead; o.v += ((asleep ? 1 : 0) - o.v) * Math.min(1, dt * (asleep ? 2.2 : 5)); const up = (1 - o.v) * reach, sway = o.v * 3 * sin(time * 1.1 + o.i);
      o.b.quaternion.multiply(Q.setFromAxisAngle(o.ax, (o.v * o.x + up * (14 + 5 * sin(time * 17 + o.i * 2))) * rad)).multiply(Q.setFromAxisAngle(o.az, ((o.v * 1 + (1 - o.v) * 0.3 * (o.x === 38 ? 0 : 1)) * o.z + sway) * rad)); (o.put ??= new THREE.Quaternion()).copy(o.b.quaternion);
    }
    const g = bone.Karin; if (g) { const s = e.dead ? 0.72 + 0.28 * isik : 1 + 0.05 * open + 0.12 * reach + 0.018 * sin(time * (suck ? 9 : 2.4)); g.scale.setScalar(Math.max(0.72, s)); }
  };
  return () => open * isik;
}
/** Karındaki Ay'ın yeri, modelin sıkıştırılmış köşe uzayında: iki kemiğin bilinen yerinden (yutan.py) ölçü ve kayma çıkarılır. */
function moonPlace(e, bone) {
  let S = null; e.cm.model.traverse((o) => { if (o.isSkinnedMesh) S ??= o.skeleton; }); const at = (b) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(S.boneInverses[S.bones.indexOf(b)]).invert());
  const a = at(bone.Hips), h = at(bone.Head), k = (h.y - a.y) / 0.78, y = (v) => a.y + (v - 0.96) * k;
  return { ay: { value: new THREE.Vector4(a.x, y(1.085), a.z + 0.36 * k, 0.262 * k) }, op: { value: new THREE.Vector3(0, 1, 0) }, kara: { value: 0 }, bas: { value: new THREE.Vector2(y(1.70), y(1.92)) } };
}
const LOOKS = { tepegoz: (e) => (e.cm ? tepegoz(e.cm) : null), gulyabani: (e) => (e.cm ? modelLook(e, GUL_LOOK) : gulyabani(e.body)), sahmeran: (e) => (e.cm ? modelLook(e, SAH_LOOK) : sahmeran(e.body)), basbug: (e) => (e.cm ? modelLook(e, BAS_LOOK) : null), erlik: (e) => (e.cm ? modelLook(e, ERLIK_LOOK) : erlikLook(e.body)),
  // Bölüm IV: Erlik'in Oğulları
  komurhan: (e) => (e.cm ? modelLook(e, KOMUR_LOOK) : null), temirhan: (e) => (e.cm ? modelLook(e, TEMIR_LOOK) : null), karashan: (e) => (e.cm ? modelLook(e, KARAS_LOOK) : null), demiraga: (e) => (e.cm ? modelLook(e, AGA_LOOK) : null), yutan: (e) => (e.cm ? modelLook(e, YUTAN_LOOK) : null), yutgolge: (e) => (e.cm ? modelLook(e, GOLGE_LOOK) : null), coyun: (e) => (e.cm ? modelLook(e, COYUN_LOOK) : null),
  ucarhan: (e) => spiritLook(e.body, 0x9fd8ff, [0.1, 0.32, 0.6], 1.5, 0.9), karasatli: (e) => spiritLook(e.body, 0xa98bff, [0.34, 0.16, 0.7], 1.4, 1.1) };
/** Dövme gövdeli hanlar: çevresinde dönen ruh alevleri; kenar ışığı aşamayla güçlenir. */
function spiritLook(body, color, rim, y, r) {
  const g = new THREE.Group(), lights = []; body.add(g);
  for (let i = 0; i < 5; i++) { const w = halo(color, 0.32, 0.7); g.add(w); lights.push(w); }
  return { glows: [], lights, rim: new THREE.Color(...rim), update(time, pow) { g.children.forEach((w, i) => { const a = time * (0.8 + pow * 0.6) + (i * TAU) / 5; w.position.set(sin(a) * r, y + 0.5 * sin(time * 1.1 + i * 1.7), cos(a) * r); }); } };
}

/** Adım 30: kendi GLB modeli olan bosslar. Kemik adına göre ışık lekeleri; doku ışığı ve kenar rengi aşamayla güçlenir. */
// halos: [kemik, renk, boy, saydamlık, dünya ekseninde kayma x,y,z (m)]
const ERLIK_LOOK = { rim: [0.6, 0.12, 0.05], halos: [['Chest', '#ff3a16', 0.9, 0.3, 0, 0.12, 0.22], ['Hand.R', '#5dffb0', 0.7, 0.4, -0.05, -0.2, 0.6], ['Hand.R', '#5dffb0', 0.55, 0.35, -0.1, -0.28, 1.1]] };
const KOMUR_LOOK = { rim: [0.8, 0.26, 0.03], halos: [['Chest', '#ff7a1c', 1, 0.45, 0, 0.05, 0.28], ['Head', '#ffae3a', 0.5, 0.45, 0, 0.12, 0.2]], orbit: ['#ff8a3a', '#ffc06a'] };
const TEMIR_LOOK = { rim: [0.5, 0.42, 0.26], halos: [['Chest', '#ffd08a', 0.8, 0.32, 0, 0.05, 0.25], ['Head', '#ffe2a8', 0.45, 0.4, 0, 0.1, 0.18]] };
const AGA_LOOK = { rim: [0.12, 0.1, 0.1], isi: true, halos: [['Chest', '#ff7a2a', 0.8, 0.5, 0, 0.06, 0.3], ['Head', '#ffae4a', 0.42, 0.45, 0, 0.1, 0.2]] }; // ışığını ocağın ısısı verir (e.tav, Ergene.js)
const YUTAN_LOOK = { rim: [0.26, 0.15, 0.08], ay: true, halos: [['Karin', '#ffe6bc', 1.5, 0.42, 0, 0, 0.12]] }; // karnındaki Ay (e.belly) ve uyuyan başları (e.nap) Moon.js'den gelir
const COYUN_LOOK = { rim: [0.42, 0.2, 0.08], kulak: true, halos: [['Kulak.L', '#ff8a34', 0.75, 0.6, 0.06, 0.02, 0.10], ['Kulak.R', '#ff8a34', 0.3, 0.45, -0.03, 0, 0.05]] }; // kulağındaki köz: can kuşu dışarıdayken söner (e.koz), vurulunca çınlar (e.cin)
const GOLGE_LOOK = { rim: [0.5, 0.3, 1.15], ay: true, kara: true, halos: [['Karin', '#8f7cff', 1.3, 0.5, 0, 0, 0.12]] };
const KARAS_LOOK = { rim: [0.34, 0.16, 0.75], halos: [['Chest', '#a98bff', 0.95, 0.4, 0, 0.12, 0.22], ['Hand.R', '#b79cff', 0.7, 0.4, -0.05, -0.2, 0.6]], orbit: ['#a98bff', '#6a4aff'] };
const GUL_LOOK = { rim: [0.2, 0.3, 0.6], halos: [['Head', '#7fb8ff', 0.55, 0.4, 0, 0.2, 0.2], ['Chest', '#8f7bff', 0.95, 0.5, 0, 0.1, 0.12]], orbit: ['#b9a6ff', '#8fd8ff'] };
const SAH_LOOK = { rim: [0.06, 0.42, 0.28], halos: [['Head', '#6dffd2', 1.1, 0.2, 0, 0.12, -0.2], ['Hand.L', '#6dffd2', 0.4, 0.4, 0.05, 0, 0.05], ['Hand.R', '#6dffd2', 0.4, 0.4, -0.05, 0, 0.05]] };
const BAS_LOOK = { rim: [0.7, 0.24, 0.04], halos: [['Chest', '#ff7a1c', 0.7, 0.45, 0.03, 0.02, 0.24], ['Hips', '#ff7a1c', 0.5, 0.4, 0.03, 0, 0.24]] };
function modelLook(e, L) {
  const cm = e.cm, lights = [], key = (n) => n.replace(/\W/g, ''), bone = {}, inv = {};
  if (!cm.bossGlow) return null; // eski model: görünüş katmanı yok
  cm.model.traverse((o) => { if (o.isSkinnedMesh && !bone.Hips) o.skeleton.bones.forEach((b, i) => { bone[key(b.name)] = b; inv[key(b.name)] = new THREE.Quaternion().setFromRotationMatrix(o.skeleton.boneInverses[i]); }); });
  for (const [b, color, size, op, x, y, z] of L.halos) { const p = bone[key(b)]; if (!p) continue; const s = halo(color, size, op); s.position.set(x, y, z).applyQuaternion(inv[key(b)]); p.add(s); lights.push(s); }
  const glows = [];
  const snakes = crestSnakes(e, bone), moon = L.ay && moonGut(e, bone, inv); // Şahmeran · Yelbeğen
  // Çevresinde dönen ruh alevleri (Gulyabani)
  const orbit = L.orbit && new THREE.Group();
  if (orbit) { cm.root.add(orbit); for (let i = 0; i < 6; i++) { const w = halo(L.orbit[i % 2], 0.32, 0.7); orbit.add(w); lights.push(w); } }
  const rim = new THREE.Color(...L.rim), base = new THREE.Color(0.05, 0.06, 0.08);
  return { glows, lights, rim, update(time, pow, beat) {
    snakes?.(time, pow);
    if (moon) { const k = moon(time); for (const w of lights) { w.material.opacity = w.userData.o * (0.05 + 1.1 * k) * beat; w.scale.setScalar(w.userData.s * (0.7 + 0.75 * k)); } cm.bossGlow.value = L.kara ? 1.5 : 1.05; if (L.kara) { cm.gut.op.value.x = 0; cm.gut.kara.value = 1; cm.bossRim.value.copy(rim).multiplyScalar(0.3 + 0.18 * pow); } else cm.bossRim.value.copy(base).lerp(rim, 0.3 + 0.55 * k); return; }
    if (L.kulak) { const k = e.dead ? 0 : (e.koz ??= 1), c = e.cin || 0; e.kz = (e.kz ?? 1) + (k - (e.kz ?? 1)) * 0.08; if (c > 0) { const s = sin(time * 47) * Math.min(1, c); bone.KulakL?.rotateX(0.13 * s); bone.KulakL?.rotateZ(0.09 * s); bone.KulakR?.rotateX(0.08 * s); } for (const w of lights) w.material.opacity = w.userData.o * (0.04 + e.kz * (0.75 + 0.5 * Math.min(1, c))) * beat; cm.bossGlow.value = 0.2 + e.kz * (0.9 + 0.5 * pow + 0.6 * Math.min(1, c)) * beat; cm.bossRim.value.copy(base).lerp(rim, 0.25 + 0.35 * pow); return; }
    if (L.isi) { const k = e.dead ? 0 : e.tav || 0; for (const w of lights) w.material.opacity = w.userData.o * (0.1 + 0.9 * k) * beat; cm.bossGlow.value = (0.4 + 3 * k) * (1 + (beat - 1) * k); cm.bossRim.value.setRGB(0.1 + 0.9 * k * k, 0.1 + 0.16 * k * k, 0.12 - 0.08 * k); return; }
    cm.bossGlow.value = (0.55 + 1.5 * pow) * beat; cm.bossRim.value.copy(base).lerp(rim, Math.min(1, pow)); orbit?.children.forEach((w, i) => { const a = time * (0.7 + pow * 0.5) + (i * TAU) / 6; w.position.set(sin(a) * (0.85 + 0.1 * sin(time + i)), 1.1 + 0.8 * sin(time * 0.9 + i * 1.7), cos(a) * 0.85); }); } };
}

/** Bossa görünüş katmanını takar; her karede çağrılan (dt) => void döndürür (boss değilse null). */
/** Erlik Han: kılıcın ucunda yeşil, göğsünde kızıl ışık (gövde zaten tam dövme). */
function erlikLook(body) {
  const bone = {}; body.traverse((o) => { if (o.isBone) bone[o.uuid] = o; });
  const list = Object.values(bone), chest = list[1], hand = list[4], lights = [];
  const put = (b, color, size, op, x, y, z) => { if (!b) return; const s = halo(color, size, op); s.position.set(x, y, z); b.add(s); lights.push(s); };
  put(chest, '#ff3a16', 0.95, 0.4, 0, 0.32, 0.3); put(hand, '#5dffb0', 0.8, 0.5, 0, -0.34, 0.6); put(hand, '#5dffb0', 0.6, 0.45, 0, -0.36, 1.15);
  return { glows: [], lights, rim: new THREE.Color(0.75, 0.13, 0.05) };
}
export function dressBoss(e) {
  const L = e.def.boss && LOOKS[e.type]?.(e);
  if (!L) return null;
  // Bütün dövme malzemeler (gövde dahil) aynı kenar ışığı ve parlaklık değerini paylaşır
  const mats = new Set(L.glows);
  e.mesh.traverse((o) => { if (o.material?.userData?.forge) mats.add(o.material); });
  for (const m of L.glows) if (!e.mats.includes(m)) e.mats.push(m);
  const base = new THREE.Color(0.063, 0.108, 0.135);
  let time = Math.random() * 9, pow = 0;
  return (dt) => {
    time += dt;
    // Güç: 1. aşamada sönük, can azaldıkça ve saldırı hazırlığında alevlenir; sersemleyince söner
    const want = e.dead ? 0 : e.state === 'stun' ? 0.1 : [0.32, 0.32, 0.68, 1][e.phase || 1] + (e.state === 'windup' ? 0.35 : 0);
    pow += (want - pow) * Math.min(1, dt * 3);
    const beat = 0.85 + 0.15 * Math.sin(time * (2.2 + pow * 4));
    for (const m of mats) { const u = m.userData.forge; u.glow.value = (0.35 + 1.9 * pow) * beat; u.rim.value.copy(base).lerp(L.rim, Math.min(1, pow)).multiplyScalar(1 + pow * 1.3); }
    for (const s of L.lights) { s.material.opacity = s.userData.o * (0.35 + 0.8 * pow) * beat; s.scale.setScalar(s.userData.s * (0.8 + 0.35 * pow * beat)); }
    L.update?.(time, pow, beat);
  };
}
