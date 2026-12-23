import * as THREE from 'three';
import { Forge, forgedMaterial, partCache } from '../world/forge.js';
import { addCape } from './cape.js';

/**
 * Adım 31-32: Ayça, Demir, Barbar, Suikastçı ve Şaman'ın seviyeyle gelişen zırhı. 1. kademe modelin kendi zırhı; 2. kademede gümüş,
 * 3. kademede altın parçalar eklenir (metal renkleri de CharacterModel'deki kademe süsüyle değişir).
 * Kademe başına kemik başına tek çizim; geometri paylaşılır.
 */
const { sin, cos, abs, PI } = Math, SIDES = [-1, 1];
const METAL = [0, 0xb98a55, 0xcfd6e2, 0xf0b850];

/** Omuz zırhı: üst üste binen kavisli plakalar, kenar süsü ve taş. s: yan, r: genişlik */
function pauldron(f, s, r, tier, gem, base) {
  const M = METAL[tier];
  for (let i = 0; i < tier - (r < 0.1); i++) {
    const y = 0.028 - i * r * 0.44, q = r * (1.04 - i * 0.12);
    f.m = 0.55; f.patch(base, 14, 5, (u, v) => { const a = -PI * 0.62 + u * PI * 1.24, e = v * 1.05, c = cos(e), h = sin(e); return [s * (0.01 + q * c * cos(a) * 0.95), y + q * 0.72 * h - 0.02, q * c * sin(a) * 1.02, 0.62 + 0.4 * h]; });
    f.m = 0.85; f.tube(M, Array.from({ length: 9 }, (_, k) => { const a = -PI * 0.62 + (k / 8) * PI * 1.24; return [s * (0.01 + q * cos(a) * 0.95), y - 0.02, q * sin(a) * 1.02]; }), 0.0075, 6, 22);
  }
  f.m = 0.85; f.tube(M, [[s * r * 0.95, 0.0, 0], [s * r * 0.78, r * 0.55, 0], [s * r * 0.25, r * 0.8, 0]], 0.008, 6, 10);
  f.m = 1; f.gem(gem, s * (r * 0.99), 0.022, 0, 0.013, 0.021, 0.013);
}
/** Öne bakan halka */
const hoop = (f, c, r, w) => f.tube(c, Array.from({ length: 25 }, (_, k) => [r * cos((k / 24) * 2 * PI), r * sin((k / 24) * 2 * PI), 0]), w, 7, 40);
/** Alınlığın oturduğu gerçek baş çevresi: önden yana 15° arayla yarıçap (metre, modelden ölçüldü). [x, y, z] konumu alnın ortasıdır. */
const BAS = { barbar: [0.079, 0.079, 0.079, 0.078, 0.079, 0.086, 0.1], ayca: [0.08, 0.079, 0.074, 0.066, 0.062, 0.068, 0.078], saman: [0.08, 0.079, 0.077, 0.073, 0.071, 0.074, 0.08], demir: [0.079, 0.079, 0.077, 0.073, 0.07, 0.076, 0.09] };
const ring = (id, a, dy = 0) => { const R = BAS[id], q = Math.min(5.999, abs(a) / (PI / 12)), i = q | 0, r = R[i] + (R[i + 1] - R[i]) * (q - i); return [r * sin(a), dy, r * cos(a) - R[0]]; };
const band = (id, end, dy = () => 0) => Array.from({ length: 15 }, (_, k) => { const a = -end + (2 * end * k) / 14; return ring(id, a, dy(a)); });
const BUILD = {
  ayca: {
    Chest: (f, t) => { // hilal göğüs süsü, 3. kademede kürkün üstünden yükselen ay tacı
      const M = METAL[t]; f.m = 0.85;
      f.tube(M, Array.from({ length: 11 }, (_, k) => { const a = PI * (1.12 + 0.76 * (k / 10)); return [0.05 * cos(a), 0.05 * sin(a) + 0.05, 0]; }), (q) => 0.002 + 0.0085 * sin(PI * q), 8, 22);
      f.m = 1; f.gem(0xff86c0, 0, 0.032, 0.006, 0.009, 0.016, 0.008);
    },
    Head: (f, t) => { // hilal alınlık
      const M = METAL[t]; f.m = 0.85;
      f.tube(M, band('ayca', 1.5, (a) => 0.004 * cos(a * 2)), 0.003, 6, 22);
      f.tube(M, Array.from({ length: 9 }, (_, k) => { const a = PI * (1.05 + 0.9 * (k / 8)); return [0.019 * cos(a), 0.021 + 0.019 * sin(a), 0.004]; }), (q) => 0.0008 + 0.0042 * sin(PI * q), 7, 16);
      f.m = 1; f.gem(0xff9bd0, 0, -0.008, 0.005, 0.0045, 0.008, 0.004);
      if (t === 3) { f.m = 0.85; for (const s of SIDES) for (let i = 0; i < 2; i++) f.tube(M, [[s * (0.03 + i * 0.018), 0.003, -0.008 - i * 0.018], [s * (0.036 + i * 0.021), 0.02, -0.014 - i * 0.02], [s * (0.034 + i * 0.023), 0.04 - i * 0.01, -0.024 - i * 0.022]], (q) => 0.0035 * (1 - q) + 0.0005, 6, 8); }
    },
  },
  barbar: {
    Head: (f, t) => { // alın bandı, 3. kademede boğa boynuzu
      const M = METAL[t]; f.m = 0.85; f.tube(M, band('barbar', 1.5), 0.0065, 7, 22);
      f.m = 1; f.gem(0xff5a3a, 0, 0.002, 0.007, 0.009, 0.013, 0.006);
      if (t === 3) { f.m = 0.03; for (const s of SIDES) f.tube(0xd8c9a8, [[s * 0.075, 0.01, -0.073], [s * 0.135, 0.025, -0.068], [s * 0.18, 0.08, -0.053], [s * 0.175, 0.15, -0.033]], (q) => 0.021 * (1 - q) ** 0.7 + 0.0012, 10, 16); f.m = 0.85; for (const s of SIDES) f.tube(M, [[s * 0.085, 0.012, -0.073], [s * 0.1, 0.016, -0.072]], 0.0245, 12, 3); }
    },
    Chest: (f, t) => { f.m = 0.85; hoop(f, METAL[t], 0.036, 0.007); },
  },
  suikast: {
    Head: (f, t) => { if (t < 3) return; f.m = 0.85; f.tube(METAL[t], [[-0.05, 0.03, -0.03], [-0.022, 0.006, 0], [0, -0.012, 0.008], [0.022, 0.006, 0], [0.05, 0.03, -0.03]], (q) => 0.0012 + 0.0045 * sin(PI * q), 7, 20); f.m = 1; f.gem(0x4fe6d2, 0, 0.004, 0.006, 0.006, 0.011, 0.005); },
    Chest: (f, t) => { // çapraz kurt pençesi
      f.m = 0.85; for (let i = -1; i <= 1; i++) f.tube(METAL[t], [[i * 0.016 + 0.012, 0.045, 0], [i * 0.017, 0.012, 0.007], [i * 0.014 - 0.012, -0.03, 0]], (q) => 0.0008 + 0.0052 * sin(PI * q), 6, 12);
    },
  },
  saman: {
    Head: (f, t) => { // gök taşlı alınlık, 3. kademede küçük tuğ telleri
      const M = METAL[t]; f.m = 0.85; f.tube(M, band('saman', 1.4, (a) => 0.006 * cos(a * 3)), 0.0045, 6, 22);
      f.m = 1; f.gem(0x7fdcff, 0, 0.004, 0.007, 0.009, 0.015, 0.007);
      if (t === 3) { f.m = 0.85; for (const s of SIDES) for (let i = 0; i < 3; i++) f.tube(M, [[s * (0.03 + i * 0.016), 0.003, -0.008 - i * 0.017], [s * (0.036 + i * 0.022), 0.03, -0.012 - i * 0.02], [s * (0.03 + i * 0.03), 0.062 - i * 0.012, -0.02 - i * 0.024]], (q) => 0.0036 * (1 - q) + 0.0005, 6, 8); }
    },
    Chest: (f, t) => { // güneş kursu
      const M = METAL[t]; f.m = 0.85; hoop(f, M, 0.04, 0.006); for (let i = 0; i < 8; i++) { const a = i * PI / 4; f.tube(M, [[0.04 * cos(a), 0.04 * sin(a), 0], [0.058 * cos(a), 0.058 * sin(a), 0]], (q) => 0.005 * (1 - q) + 0.0006, 5, 3); }
      f.m = 1; f.gem(0x7fdcff, 0, 0, 0.006, 0.012, 0.012, 0.007);
    },
  },
  demir: {
    Head: (f, t) => { if (t < 3) return; f.m = 0.85; f.tube(METAL[t], band('demir', 1.45), 0.006, 7, 22); f.m = 1; f.gem(0x5ff2dc, 0, 0.004, 0.007, 0.01, 0.015, 0.007); },
    Chest: (f, t) => { // örs tamgalı göğüs levhası
      const M = METAL[t]; f.m = 0.8; hoop(f, M, 0.052, 0.008);
    },
  },
};

/** cfg: { yer: { Chest: [x,y,z], Head: [...], omuz: [x,y,z,r] } } model ölçüsünde (metre), dinlenme duruşunda. */
export const heroGear = (id, yer, gem, base) => (cm, tier) => {
  cm.gearYer = { ...yer, omuz: tier > 1 ? yer.omuz : null };
  if (yer.pelerin) addCape(cm, tier, { id, ...yer.pelerin });
  if (tier < 2) return;
  const bones = {}; cm.model.traverse((o) => { if (o.isBone) bones[o.name.replace(/[._]/g, '')] = o; });
  cm.model.updateMatrixWorld(true);
  const m = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.5 })); m.name = 'KutGear'; cm.mats.push(m);
  const put = (bone, at, key, fn) => {
    const b = bones[bone]; if (!b) return;
    const k = `gear|${id}|${key}|${tier}`; let g = partCache.get(k);
    if (!g) { const f = new Forge(); fn(f); g = f.geo(); g.computeBoundingSphere(); partCache.set(k, g); }
    if (!g.index?.count) return;
    const o = new THREE.Mesh(g, m); o.castShadow = true; o.position.set(...at); o.rotation.set(...(at[3] || [0, 0, 0])); o.updateMatrix();
    o.applyMatrix4(b.matrixWorld.clone().invert()); b.add(o);
  };
  for (const [bone, fn] of Object.entries(BUILD[id])) put(bone, yer[bone], bone, (f) => fn(f, tier));
  for (const [i, s] of SIDES.entries()) { const [x, y, z, r] = yer.omuz[i]; put(s > 0 ? 'UpperArmL' : 'UpperArmR', [x, y, z, [0, 0, -s * 0.35]], 'omuz' + s, (f) => pauldron(f, s, r, tier, gem, base)); }
  void abs;
};
