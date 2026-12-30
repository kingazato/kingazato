import * as THREE from 'three';
import { Forge } from './forge.js';
import { heightAt } from './Terrain.js';

/**
 * Taht salonunun iki yanı (V60.1): Erlik'in dokuz oğlunun taş oturakları. Her birinin arkalığında kendi damgası yanar; yenilen kardeşin
 * damgası sönüktür. Dokuzuncu, çocuk boyunda ve boştur: üstünde Kerey'in çanı durur. Aralarında kara keçe sancaklar asılıdır.
 */
const { sin, cos, PI } = Math;
const STONE = 0x4c4856, DARK = 0x35313e, BONE = 0xb9ab8c, IRON = 0x6a6472;
// Damgalar: arkalık düzleminde (x, y) çizgiler. Karaş: mezar, Matır: kalkan, Şıngay: ayna, Kömür: alev, Badış: pençe, Yabaş: yılan, Temir: çekiç, Uçar: kanat
const C = (r, a0, a1, n = 12, x = 0, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + r * sin(a), y + r * cos(a)]; });
const MARKS = {
  karas: [[[-0.3, -0.42], [-0.3, 0.12], ...C(0.3, -PI / 2, PI / 2, 10, 0, 0.12), [0.3, -0.42]], [[0, -0.05], [0, -0.42]]],
  matir: [C(0.42, 0, 2 * PI, 20), C(0.13, 0, 2 * PI, 10)],
  singay: [C(0.3, 0, 2 * PI, 16, 0, 0.14), [[0, -0.16], [0, -0.52]], [[-0.13, 0.05], [0.1, 0.28]]],
  komur: [[[0, -0.42], [-0.3, -0.12], [-0.12, 0.12], [-0.02, 0.5], [0.14, 0.14], [0.3, -0.08], [0, -0.42]]],
  badis: [[[-0.28, 0.42], [-0.34, -0.1], [-0.2, -0.42]], [[0, 0.48], [-0.05, -0.05], [0.06, -0.44]], [[0.28, 0.42], [0.24, -0.1], [0.32, -0.42]]],
  yabas: [[[0.22, 0.46], [-0.18, 0.34], [-0.2, 0.12], [0.2, -0.04], [0.18, -0.26], [-0.24, -0.42]]],
  temir: [[[0, 0.1], [0, -0.5]], [[-0.34, 0.12], [0.34, 0.12], [0.34, 0.4], [-0.34, 0.4], [-0.34, 0.12]]],
  ucar: [[[0, -0.4], [-0.16, 0.05], [-0.46, 0.4]], [[0, -0.4], [0.16, 0.05], [0.46, 0.4]], [[-0.1, -0.08], [-0.34, 0.02]], [[0.1, -0.08], [0.34, 0.02]]],
};
// [damga, sönük mü]; tahttan kapıya doğru, önce sol sonra sağ sıra
const ROW = [['karas', 1], ['temir', 0], ['matir', 0], ['komur', 1], ['singay', 0], ['badis', 1], ['yabas', 0], ['ucar', 1]];
const AT = [0.66, 1.06, 1.46, 1.86];

/** Arkalığı sivri, kolçaklı taş oturak; çocuk oturağında damga yerine çan. */
function seat(f, damga) {
  f.m = 0.08; f.form(DARK, [[0, 1.2, 0.95], [0.26, 1.15, 0.9], [0.3, 1.05, 0.82], [0.31, 0.01, 0.01]], 6);
  f.form(STONE, [[0.28, 0.82, 0.62], [0.95, 0.76, 0.58], [1.02, 0.86, 0.66], [1.12, 0.84, 0.64], [1.13, 0.01, 0.01]], 6);
  const H = damga ? 3.5 : 2.5; // arkalık: yukarı daralan yassı taş, iki yanı boynuz
  f.patch(STONE, 14, 6, (u, v) => { const a = u * 2 * PI, w = (0.86 - 0.3 * v * v) * (1 - 0.86 * Math.max(0, v - 0.84) / 0.16), y = 1 + v * (H - 1); return [w * Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.45, y, -0.62 - 0.16 * v + 0.15 * Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.5, 0.75 + 0.25 * v]; });
  for (const s of [-1, 1]) {
    f.tube(DARK, [[s * 0.8, 1, -0.4], [s * 0.86, 1.55, -0.35], [s * 0.84, 1.6, 0.35], [s * 0.82, 1.1, 0.5]], 0.11, 6, 7);
    if (damga) f.tube(BONE, [[s * 0.5, H - 0.75, -0.76], [s * 0.95, H - 0.45, -0.8], [s * 1.12, H + 0.2, -0.7], [s * 0.9, H + 0.62, -0.55]], (t) => 0.12 * (1 - 0.88 * t), 6, 9);
  }
  if (!damga) { // Kerey'in çanı ve kopuk ipi
    f.m = 0.85; f.form(0xc0913c, [[1.14, 0.25, 0.25], [1.2, 0.235, 0.235], [1.42, 0.15, 0.15], [1.52, 0.07, 0.07], [1.53, 0.01, 0.01]], 12); f.ring(0xc0913c, 1.6, 0.03, 0.09, 0, 0.022, 0, 8); f.m = 0.05;
    f.tube(0x9a6a4a, [[0, 1.62, 0], [0.2, 1.4, 0.2], [0.42, 1.16, 0.32], [0.62, 1.15, 0.12]], 0.022, 5, 8);
  }
}

export function sons(cx, cz, R) {
  const root = new THREE.Group(), list = [], dark = [], m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3();
  const place = (a, r, s) => { const x = cx + sin(a) * r, z = cz + cos(a) * r; return m4.clone().compose(new THREE.Vector3(x, heightAt(x, z) - 0.1, z), q.setFromEuler(e.set(0, a + PI, 0)).clone(), v.set(s, s, s).clone()); };
  ROW.forEach(([id, off], i) => { const s = i < 4 ? 1 : -1; list.push({ M: place(PI + s * AT[i % 4], R + 1.05, 1.12), id, off }); }); list.push({ M: place(PI + 2.24, R + 0.4, 0.62), id: null });
  // Taşlar: bütün oturaklar tek ağda
  const f = new Forge(), P = new THREE.Vector3(); const glow = { p: [], c: [], i: [] };
  for (const o of list) {
    const n0 = f.p.length; seat(f, o.id); for (let j = n0; j < f.p.length; j += 3) { P.set(f.p[j], f.p[j + 1], f.p[j + 2]).applyMatrix4(o.M); f.p[j] = P.x; f.p[j + 1] = P.y; f.p[j + 2] = P.z; }
    if (!o.id) continue; const g = new Forge(); for (const L of MARKS[o.id]) g.tube(0xffffff, L.map(([x, y]) => [x * 0.95, 2.35 + y * 0.95, -0.5 - 0.03 * (y + 0.5)]), 0.035, 5, L.length * 2);
    const b = glow.p.length / 3, col = o.off ? [0.05, 0.075, 0.065] : o.id === 'temir' ? [1, 0.5, 0.2] : [0.42, 0.95, 0.62];
    for (let j = 0; j < g.p.length; j += 3) { P.set(g.p[j], g.p[j + 1], g.p[j + 2]).applyMatrix4(o.M); glow.p.push(P.x, P.y, P.z); glow.c.push(...col); } glow.i.push(...g.i.map((k) => k + b));
  }
  const body = f.mesh(root, 'KutOgullar'); body.castShadow = false; body.frustumCulled = false;
  { const m = body.material, once = m.onBeforeCompile; m.emissive = new THREE.Color(0x20302a); m.onBeforeCompile = (sh, r) => { once?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= .35 + .65 * vColor.g * 2.;'); }; const key = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => `ogullar${key ? key() : ''}`; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(glow.p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(glow.c, 3)); G.setIndex(glow.i);
  const lit = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); lit.frustumCulled = false; root.add(lit);
  // Sancaklar: demir direkte sarkan yırtık kara keçe, alt ucu ağır ağır oynar
  const uT = { value: 0 }, p = [], c = [], ix = [], W = 5, N = 9, col = new THREE.Color();
  for (let i = 0; i < 6; i++) {
    const s = i < 3 ? 1 : -1, M = place(PI + s * (AT[i % 3] + 0.2), R + 1.9, 1), b0 = p.length / 4, seed = i * 1.7, f2 = new Forge(); f2.m = 0.7;
    f2.tube(IRON, [[-0.95, 0, 0], [-0.95, 3, 0], [-0.95, 5.6, 0]], 0.07, 6, 6); f2.tube(IRON, [[-1.05, 5.35, 0], [0, 5.42, 0], [1.05, 5.35, 0]], 0.05, 6, 6); f2.egg(BONE, -0.95, 5.75, 0, 0.17, 0.2, 0.18, 0, 8, 6);
    for (let j = 0; j < f2.p.length; j += 3) { P.set(f2.p[j], f2.p[j + 1], f2.p[j + 2]).applyMatrix4(M); dark.push(P.x, P.y, P.z); } (dark.i ??= []).push(...f2.i.map((k) => k + (dark.n || 0))); dark.n = (dark.n || 0) + f2.p.length / 3; (dark.c ??= []).push(...f2.c);
    for (let y = 0; y <= N; y++) for (let x = 0; x <= W; x++) { const u = x / W, t = y / N, cut = t > 0.72 ? (0.1 + 0.16 * ((x * 7 + i * 3) % 5) / 5) * (t - 0.72) / 0.28 : 0; P.set(-0.72 + u * 1.55, 5.36 - t * 3.3 + cut * 3.3, 0.06 + 0.08 * sin(u * 9 + seed) * t).applyMatrix4(M); p.push(P.x, P.y, P.z, t); const edge = x === 0 || x === W ? 1.7 : 1; col.setHex(i % 2 ? 0x4a2430 : 0x2c3a3a).multiplyScalar(edge * (1 - 0.35 * t)); c.push(col.r, col.g, col.b); if (y < N && x < W) { const o = b0 + y * (W + 1) + x; ix.push(o, o + W + 1, o + 1, o + 1, o + W + 1, o + W + 2); } }
  }
  const D = new THREE.BufferGeometry(); D.setAttribute('position', new THREE.Float32BufferAttribute(dark, 3)); D.setAttribute('color', new THREE.Float32BufferAttribute(dark.c, 4)); D.setIndex(dark.i); D.computeVertexNormals(); const poles = new THREE.Mesh(D, body.material); poles.frustumCulled = false; root.add(poles);
  const K = new THREE.BufferGeometry(), I = new THREE.InterleavedBuffer(new Float32Array(p), 4); K.setAttribute('position', new THREE.InterleavedBufferAttribute(I, 3, 0)); K.setAttribute('sway', new THREE.InterleavedBufferAttribute(I, 1, 3)); K.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); K.setIndex(ix); K.computeVertexNormals();
  const clothM = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x0b1210 }); clothM.onBeforeCompile = (sh) => { sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT; attribute float sway;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; { float k = sway * sway, s = position.x * .7 + position.z * .9; transformed.x += k * .16 * sin(uT * 1.1 + s); transformed.z += k * .2 * sin(uT * 1.4 + s * 1.3 + sway * 2.); }'); }; clothM.customProgramCacheKey = () => 'ogul-sancak';
  const cloth = new THREE.Mesh(K, clothM); cloth.frustumCulled = false; root.add(cloth);
  return { root, tick: (t) => { uT.value = t; lit.material.color.setScalar(0.82 + 0.18 * sin(t * 1.7)); }, free: () => root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }) };
}
