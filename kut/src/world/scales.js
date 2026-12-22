import * as THREE from 'three';
import { Forge, forgedMaterial, partCache, pivot, TAU, vec3 } from './forge.js';

/**
 * Adım 31: gerçekçi pul derisi ve Zümrüt Engerek'in gövdesi. Doku dosyası yoktur; pullar (renk, kabartma,
 * parlaklık) ilk kullanımda 256×256 tuvale çizilir ve bütün engerekler paylaşır.
 */
const { sin, cos, abs, max, min, floor, hypot, PI } = Math;
const clamp = (x) => min(1, max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const SIDES = [-1, 1];

/** u: çevre (0 ve 1 karın ortası, 0.5 sırt), v: boy (döşenir). Karın plakası u < .15 ve u > .85. */
function paintScales(S, C) {
  const COLS = 20, ROWS = 14, H = new Float32Array(S * S), rgb = new Uint8ClampedArray(S * S * 4), orm = new Uint8ClampedArray(S * S * 4), nrm = new Uint8ClampedArray(S * S * 4);
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x + 0.5) / S, v = (y + 0.5) / S, bd = min(u, 1 - u);
    let best = 9, id = 0;
    for (let k = -1; k <= 1; k++) {
      const r = floor(v * ROWS) + k, off = (((r % 2) + 2) % 2) * 0.5, c = floor(u * COLS - off + 0.5) + off, dx = u * COLS - c, dy = v * ROWS - r - 0.5;
      const d = max(abs(dx) + abs(dy - 0.1) * 0.62, hypot(dx * 0.9, dy * 0.68));
      if (d < best) { best = d; id = (((c % COLS) + COLS) % COLS) * 7.31 + (((r % ROWS) + ROWS) % ROWS) * 3.77; }
    }
    const hs = clamp(1 - best / 0.62) ** 0.55, rnd = abs((sin(id * 12.9898) * 43758.5) % 1);
    const belly = clamp((0.145 - bd) / 0.012), sv = (v * 7 + 0.35 * (bd / 0.145) ** 2) % 1, plate = clamp(min(sv, 1 - sv) * 7) ** 0.6 * (0.75 + 0.25 * sv), edge = Math.exp(-(((bd - 0.152) / 0.012) ** 2));
    // Sırtta kara kuşak içinde altın eşkenar dörtgen
    const dv = abs(((v * 2) % 1) - 0.5), q = abs(bd - 0.5) / 0.17 + dv / 0.42, band = smooth(1.05, 0.9, q), gold = smooth(1.05, 0.9, q) * smooth(0.62, 0.78, q), heart = smooth(0.36, 0.2, q);
    let c = mix(C.dark, C.mid, hs * (0.5 + 0.5 * rnd));
    c = mix(c, C.light, hs ** 3 * 0.4 * (0.5 + 0.5 * cos(v * TAU * 2)));
    c = mix(c, C.black, band * 0.86); c = mix(c, C.gold.map((k) => k * (0.4 + 0.6 * hs)), clamp(gold + heart) * 0.9);
    c = mix(c, C.belly.map((k) => k * (0.5 + 0.5 * plate)), belly); c = mix(c, C.gold.map((k) => k * (0.6 + 0.5 * hs)), edge * 0.85);
    const h = hs * (1 - belly) + plate * belly + edge * 0.25, i = y * S + x, sh = 0.5 + 0.5 * clamp(h * 1.5), met = clamp(edge + (gold + heart) * 0.8);
    H[i] = h; rgb.set([c[0] * sh, c[1] * sh, c[2] * sh, 255], i * 4); orm.set([255, 255 * (0.6 - 0.24 * hs + 0.12 * belly), 255 * 0.6 * met, 255], i * 4);
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const at = (a, b) => H[((b + S) % S) * S + ((a + S) % S)], gx = (at(x + 1, y) - at(x - 1, y)) * 1.7, gy = (at(x, y + 1) - at(x, y - 1)) * 1.7, l = hypot(gx, gy, 1);
    nrm.set([(0.5 - (0.5 * gx) / l) * 255, (0.5 - (0.5 * gy) / l) * 255, (0.5 + 0.5 / l) * 255, 255], (y * S + x) * 4);
  }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: tex(rgb, true), normalMap: tex(nrm), orm: tex(orm) };
}
const EMERALD = { dark: [6, 48, 40], mid: [20, 128, 92], light: [128, 226, 150], black: [8, 14, 16], gold: [222, 168, 74], belly: [226, 204, 150] };
let skinTex = null;
const scaleMaterial = () => {
  skinTex ??= paintScales(256, EMERALD);
  const m = new THREE.MeshStandardMaterial({ map: skinTex.map, normalMap: skinTex.normalMap, roughnessMap: skinTex.orm, metalnessMap: skinTex.orm, roughness: 1, metalness: 1 });
  m.name = 'KutScale'; return m;
};

/** Izgaralardan tek geometri; uzak görünüş için her ikinci satır/sütunu alan seyrek dizin de üretir. */
class Skin {
  pos = []; uv = []; near = []; far = [];
  grid(nu, nv, fn, flip = false) {
    const b = this.pos.length / 3;
    for (let r = 0; r <= nv; r++) for (let c = 0; c <= nu; c++) { const q = fn(c / nu, r / nv, r); this.pos.push(q[0], q[1], q[2]); this.uv.push(q[3], q[4]); }
    for (const [list, s] of [[this.near, 1], [this.far, 2]]) for (let r = 0; r + s <= nv; r += s) for (let c = 0; c + s <= nu; c += s) {
      const a = b + r * (nu + 1) + c, e = a + s, d = a + s * (nu + 1), f = d + s; flip ? list.push(a, d, e, e, d, f) : list.push(a, e, d, e, f, d);
    }
  }
  /** Eğri boyunca gövde: karın yönü yumuşak taşınır, down>0 iken yere döner. rad(t) yarıçap, shape(t, açı) çarpan. */
  sweep(pts, n, nu, rad, { belly = vec3(0, 0, 1), down = () => 0, tile = 1.5, flat = 1, v0 = 0 } = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => vec3(...p))), P = curve.getSpacedPoints(n), L = curve.getLength(), B = belly.clone(), g = vec3(0, -1, 0), R = [];
    P.forEach((p, k) => { const t = k / n, T = curve.getTangentAt(t), w = down(t); if (w) B.lerp(g, w); B.addScaledVector(T, -B.dot(T)).normalize(); R.push({ p, T, B: B.clone(), S: vec3().crossVectors(T, B) }); });
    this.grid(nu, n, (u, v, r) => { const f = R[r], a = u * TAU, q = rad(v), x = cos(a) * q * flat, z = sin(a) * q; return [f.p.x + f.B.x * x + f.S.x * z, f.p.y + f.B.y * x + f.S.y * z, f.p.z + f.B.z * x + f.S.z * z, u, v0 + v * L * tile]; });
    return R;
  }
  build() {
    const make = (idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', this.P ??= new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('uv', this.U ??= new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(idx); return g; };
    const a = make(this.near); a.computeVertexNormals();
    // Dikiş: u=0 ve u=1 köşeleri aynı yerde; normalleri birleştir
    const N = a.attributes.normal, seen = new Map();
    for (let i = 0; i < N.count; i++) { const k = `${this.pos[i * 3].toFixed(4)},${this.pos[i * 3 + 1].toFixed(4)},${this.pos[i * 3 + 2].toFixed(4)}`, j = seen.get(k); if (j === undefined) { seen.set(k, i); continue; } const v = vec3(N.getX(i) + N.getX(j), N.getY(i) + N.getY(j), N.getZ(i) + N.getZ(j)); if (v.lengthSq() < 0.5) continue; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); N.setXYZ(j, v.x, v.y, v.z); }
    const b = make(this.far); b.setAttribute('normal', N); a.computeBoundingSphere(); b.boundingSphere = a.boundingSphere;
    return [a, b];
  }
}
function skinPart(parent, name, fn) {
  let geo = partCache.get(name);
  if (!geo) { const s = new Skin(); fn(s); partCache.set(name, (geo = s.build())); }
  const m = new THREE.Mesh(geo[0], scaleMaterial());
  m.name = name; m.castShadow = m.receiveShadow = true; m.switchDistance = (far) => { m.geometry = geo[+!!far]; };
  parent.add(m); return m;
}
function trimPart(parent, name, fn) {
  let geo = partCache.get(name);
  if (!geo) { const f = new Forge(); fn(f); const a = f.geo(), b = new THREE.BufferGeometry(); b.setIndex(f.far); for (const [k, v] of Object.entries(a.attributes)) b.setAttribute(k, v); a.computeBoundingSphere(); b.boundingSphere = a.boundingSphere; partCache.set(name, (geo = [a, b])); }
  const m = new THREE.Mesh(geo[0], forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2 })));
  m.name = name; m.castShadow = true; m.switchDistance = (far) => { m.geometry = geo[+!!far]; m.visible = !!m.geometry.index.count; };
  parent.add(m); return m;
}
const taper = (r, p = 0.8) => (t) => 4e-4 + r * (1 - t) ** p;
const GOLD = 0xe0a94c, BONE = 0xeadcbc, HORN = 0x2b2420;

/** Zümrüt Engerek: sarmal kuyruk, yelpazeli boyun, üstten basık yılan başı, açılan çene, titreyen dil. */
export function makeEngerek() {
  const e = new THREE.Group(), coil = pivot(e, 0, 0, 0), neck = pivot(e, 0, 0.447, 0), head = pivot(neck, 0, 0.732, 0.082), jaw = pivot(head, 0, -0.03, 0.03), tongue = pivot(jaw, 0, 0.0, 0.25);
  skinPart(coil, 'Engerek • Sarmal', (s) => {
    const pts = [[0, 0.62, 0.01], [-0.02, 0.44, -0.04], [-0.17, 0.27, -0.23], [-0.45, 0.2, -0.33], [-0.73, 0.185, -0.09], [-0.6, 0.175, 0.37], [-0.1, 0.165, 0.6], [0.55, 0.155, 0.5], [0.83, 0.14, 0.06], [0.64, 0.125, -0.47], [0.12, 0.11, -0.74], [-0.6, 0.095, -0.7], [-1.0, 0.075, -0.4], [-1.13, 0.06, 0.05], [-1.02, 0.09, 0.42], [-0.9, 0.2, 0.55], [-0.86, 0.33, 0.56]];
    s.sweep(pts, 150, 24, (t) => (0.15 + 0.05 * smooth(0, 0.14, t)) * (1 - 0.62 * smooth(0.45, 0.95, t)) * (1 - 0.86 * smooth(0.93, 1, t)), { down: (t) => 0.35 * smooth(0.06, 0.14, t), tile: 1.55 });
  });
  skinPart(neck, 'Engerek • Boyun', (s) => {
    s.sweep([[0, -0.12, 0], [0, 0.06, 0.0], [0, 0.24, -0.075], [0, 0.42, -0.12], [0, 0.6, -0.075], [0, 0.73, 0.03], [0, 0.79, 0.11]], 40, 24, (t) => (0.152 - 0.03 * sin(PI * t) + 0.012 * t) * (0.5 + 0.5 * smooth(0, 0.2, t)), { tile: 1.55 });
    // Yelpaze: ortası karın plakası, yanları pul; arkası sırt deseni
    const W = (v) => 0.1 + 0.4 * sin(PI * min(1, 0.05 + v * 0.95)) ** 0.75, Y = (v) => 0.02 + 0.8 * v, Z = (v) => -0.02 - 0.2 * sin(PI * v * 0.8);
    const hood = (k, v, o) => [k * W(v), Y(v) + 0.05 * k * k * sin(PI * v), Z(v) + 0.13 * k * k * sin(PI * v) + o * 0.05 * (1 - k ** 4) * sin(PI * clamp(v)) ** 0.5];
    s.grid(28, 24, (u, v) => { const k = u * 2 - 1; return [...hood(k, v, 0.6), k * 0.42, v * 1.3]; });
    s.grid(28, 24, (u, v) => { const k = u * 2 - 1; return [...hood(k, v, -1), 0.5 + k * 0.32, v * 1.3]; }, true);
  });
  trimPart(neck, 'Engerek • Süs', (f) => {
    f.m = 0.85;
    const W = (v) => 0.1 + 0.4 * sin(PI * min(1, 0.05 + v * 0.95)) ** 0.75, edge = (s, v) => [s * W(v), 0.02 + 0.8 * v + 0.05 * sin(PI * v), -0.02 - 0.2 * sin(PI * v * 0.8) + 0.13 * sin(PI * v)];
    for (const s of SIDES) {
      f.tube(GOLD, Array.from({ length: 9 }, (_, i) => edge(s, 0.03 + (i / 8) * 0.94)), 0.011, 6, 22);
      f.m = 0.15;
      for (let i = 0; i < 5; i++) { const v = 0.42 + i * 0.115, [x, y, z] = edge(s, v), a = 0.25 + v * 0.9, L = 0.17 - abs(i - 2) * 0.03; f.tube(HORN, [[x, y, z], [x + s * cos(a) * L * 0.55, y + sin(a) * L * 0.5, z - 0.02], [x + s * cos(a) * L, y + sin(a) * L * 1.15, z - 0.07]], taper(0.026), 8, 6); }
      f.m = 0.85;
    }
  });
  // Baş: [z, yarı en, üst, alt] kesitleri; kaş çıkıntısı ve yanak zehir keseleri
  const HEAD = [[-0.13, 0.1, 0.1, -0.06], [-0.05, 0.165, 0.15, -0.05], [0.03, 0.222, 0.17, -0.035], [0.1, 0.225, 0.165, -0.022], [0.18, 0.178, 0.148, -0.014], [0.26, 0.128, 0.112, -0.008], [0.33, 0.1, 0.08, -0.004], [0.385, 0.074, 0.052, 0], [0.41, 0.01, 0.026, 0.014]];
  const at = (list, t) => { const x = t * (list.length - 1), i = min(list.length - 2, floor(x)), k = x - i, w = k * k * (3 - 2 * k); return list[i].map((q, j) => q + (list[i + 1][j] - q) * w); };
  skinPart(head, 'Engerek • Baş', (s) => {
    s.grid(30, 30, (u, v) => { const [z, w, t, b] = at(HEAD, v), a = u * TAU, c = -cos(a), q = sin(a), h = c > 0 ? t : -b, cy = 0; const sq = (x, p) => Math.sign(x) * abs(x) ** p; const brow = 0.03 * Math.exp(-(((abs(q) - 0.72) / 0.2) ** 2) - ((z - 0.17) / 0.09) ** 2) * (c > 0); return [w * sq(q, 0.85), cy + h * sq(c, 0.8) + brow, z + 0.02 * brow, 0.5 + (u - 0.5) * 0.62 + (c < -0.3 ? 0 : 0), 0.13 + z * 2.1]; });
  });
  trimPart(head, 'Engerek • Yüz', (f) => {
    f.m = 0.1; f.egg(0x5c1620, 0, -0.022, 0.15, 0.15, 0.02, 0.2, 0, 16, 6);
    for (const s of SIDES) {
      f.m = 0.1; f.egg(0x0a0c0a, s * 0.126, 0.091, 0.2, 0.046, 0.037, 0.05, 0, 18, 10);
      f.m = 0.6; f.egg(0xe88a12, s * 0.15, 0.092, 0.212, 0.03, 0.028, 0.034, 0, 20, 12);
      f.m = 0.02; f.egg(0x050505, s * 0.1685, 0.092, 0.2265, 0.0095, 0.0225, 0.0095, 0, 12, 10); f.egg(0xfff6d8, s * 0.1775, 0.103, 0.23, 0.004, 0.004, 0.004, 0, 6, 4);
      f.m = 0.15; f.tube(0x0c3f33, [[s * 0.075, 0.12, 0.3], [s * 0.145, 0.142, 0.23], [s * 0.2, 0.158, 0.13], [s * 0.225, 0.2, 0.0], [s * 0.245, 0.27, -0.1]], taper(0.032, 0.6), 8, 12);
      f.tube(HORN, [[s * 0.12, 0.14, 0.02], [s * 0.15, 0.22, -0.09], [s * 0.17, 0.33, -0.16], [s * 0.165, 0.43, -0.16]], taper(0.034), 9, 10);
      f.egg(0x070909, s * 0.045, 0.046, 0.392, 0.009, 0.011, 0.007, 0, 6, 5);
      f.m = 0.35; f.tube(BONE, [[s * 0.075, -0.004, 0.335], [s * 0.08, -0.075, 0.352], [s * 0.072, -0.15, 0.335], [s * 0.06, -0.19, 0.3]], taper(0.022), 9, 9);
      for (let i = 0; i < 6; i++) { const z = 0.06 + i * 0.042, x = s * (0.168 - i * 0.017); f.tube(BONE, [[x, -0.012, z], [x * 0.97, -0.034, z + 0.004], [x * 0.93, -0.055, z - 0.002]], taper(0.008), 5, 3); }
    }
    f.m = 0.85; f.gem(GOLD, 0, 0.17, 0.12, 0.03, 0.05, 0.03); f.m = 1; f.gem(0x6dffb0, 0, 0.18, 0.145, 0.016, 0.03, 0.014);
  });
  const JAW = [[-0.1, 0.1, 0.004, -0.07], [0.0, 0.185, 0.004, -0.075], [0.1, 0.185, 0.004, -0.07], [0.2, 0.13, 0.003, -0.056], [0.29, 0.088, 0.002, -0.042], [0.335, 0.05, 0, -0.026], [0.35, 0.006, -0.004, -0.012]];
  skinPart(jaw, 'Engerek • Çene', (s) => s.grid(22, 18, (u, v) => { const [z, w, t, b] = at(JAW, v), a = u * TAU, c = cos(a); return [w * sin(a), c > 0 ? b * c : -t * c, z, ((u + 0.5) % 1) * 0 + (u < 0.5 ? u : u - 1) * 0.5, 0.2 + z * 2]; }));
  trimPart(jaw, 'Engerek • Ağız', (f) => {
    f.m = 0.1; f.egg(0x7c2433, 0, 0.004, 0.13, 0.135, 0.012, 0.175, 0, 14, 6); f.m = 0.35;
    for (const s of SIDES) for (let i = 0; i < 6; i++) { const z = 0.09 + i * 0.038, x = s * (0.155 - i * 0.019); f.tube(BONE, [[x, 0, z], [x * 0.98, 0.022, z + 0.004], [x * 0.95, 0.042, z]], taper(0.007), 5, 3); }
  });
  const tg = trimPart(tongue, 'Engerek • Dil', (f) => { f.m = 0.1; for (const s of SIDES) f.tube(0xd0304a, [[0, 0.014, -0.1], [0, 0.03, 0.1], [s * 0.02, 0.035, 0.19], [s * 0.045, 0.06, 0.25]], taper(0.011), 6, 8); f.far.length = 0; });
  void tg;
  // Hareketler eski Engerek ile aynı (vuruş zamanları değişmez)
  e.userData.act = (t, v, s, c = 0) => {
    const l = sin(2.55 * t), u = min(1, v / 5);
    coil.rotation.y = (0.125 + 0.24 * u) * sin(2.27 * t);
    neck.rotation.z = 0.137 * l * (1 - s); neck.rotation.x = -0.103 - 0.255 * s + c * 0.96;
    neck.position.z = 0.045 * cos(t * 3) + c * 0.108; neck.position.y = 0.443 + 0.026 * sin(3 * t);
    head.rotation.y = -0.194 * l; head.rotation.x = 0.19 + 0.184 * s - c * 0.32;
    jaw.rotation.x = 0.2 + 0.07 * cos(3 * t) + 0.62 * s - 0.2 * c;
    tongue.scale.z = 0.1 + 0.88 * max(0, sin(5 * t)) ** 2; tongue.rotation.y = 0.13 * sin(t * 16);
  };
  e.userData.act(0, 0, 0);
  return e;
}
