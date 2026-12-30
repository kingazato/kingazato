import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../util/noise.js';
import { Mason } from './mason.js';
import { GODS } from '../entities/godForm.js';
import { harfCiz, cizim } from '../entities/godTools.js';

/**
 * Altı gök katının renkleri ve süsleri. Sayılar söylenceden: Kızagan dokuzuncu, Ülgen on altıncı katta oturur; Süt Ak Göl
 * üçüncü kattadır; Demir Kazık göğün göbeğidir. Od Katı ile Göğün Gölgesi oyunun kendi yorumudur.
 *  sky: [tepe, orta, ufuk] · cloud: [ışık, gölge] · orb: [tür, boy, ışık, yön] · rays: meydandaki ışın sayısı
 */
const { sin, cos, PI, min } = Math, T = PI * 2;
export const SKY = {
  yigit: { cls: 'yigit', name: 'Göğün 9. Katı', sub: "Kızagan'ın Kızıl Meydanı", rays: 9, seed: 9, sky: ['#241226', '#a5402e', '#ffb876'], cloud: ['#ffb48a', '#6a2c3a'], sun: { dir: [-0.62, 0.42, -0.62], color: '#ffc088', power: 3.6 }, orb: [1, 0.034, 1, [-0.56, 0.17, -0.8]],
    bow: 0.34, stars: 0.25, cirrus: 0.75, banks: 1, hemi: ['#ffc8a8', '#6a3a34', 1.25], fog: '#d98a62', stone: '#a5827a', stone2: '#7c4038', line: '#d8a24a', rock: '#a0807a', vein: '#ff7a2c', metal: '#ffd9a8' },
  barbar: { cls: 'barbar', name: 'Od Katı', sub: "Alaz Han'ın Sönmeyen Ocağı", rays: 12, seed: 12, sky: ['#060a16', '#152238', '#c8562a'], cloud: ['#8a5a58', '#121a2c'], sun: { dir: [0.5, 0.55, -0.6], color: '#8fb0e0', power: 1.5 }, orb: [1, 0.001, 0, [0.5, 0.1, -0.8]],
    stars: 0.9, milky: 0.7, cirrus: 0.2, banks: 1, hemi: ['#7f9cd0', '#3a2a2c', 0.85], fog: '#4a3440', stone: '#77777f', stone2: '#4a4248', line: '#c8803a', rock: '#6f7078', vein: '#ff8a26', veinK: 1.1, metal: '#e0a878' },
  suikast: { cls: 'suikast', name: 'Göğün Gölgesi', sub: "Karaş Han'ın Tutulan Ayı", rays: 7, seed: 7, sky: ['#04030a', '#1a1034', '#5a35a0'], cloud: ['#7d5cc0', '#0e0a20'], sun: { dir: [0.25, 0.6, -0.72], color: '#b89aff', power: 1.7 }, orb: [3, 0.115, 1, [0.06, 0.225, -0.95]],
    stars: 1, milky: 1, cirrus: 0.3, banks: 1.1, hemi: ['#8f7cd8', '#241a3a', 0.8], fog: '#38246a', stone: '#6a6478', stone2: '#3c3450', line: '#9a86d8', rock: '#5c566c', vein: '#a06aff', metal: '#b8a8e8' },
  saman: { cls: 'saman', name: 'Göğün 16. Katı', sub: "Ülgen'in İlk Suyu", rays: 16, seed: 16, water: true, sky: ['#1f5cab', '#5fa8ea', '#ffe6b4'], cloud: ['#fffaf0', '#8fa8d0'], sun: { dir: [0.55, 0.5, -0.66], color: '#ffe6b0', power: 3.7 }, orb: [1, 0.036, 1, [0.5, 0.2, -0.8]],
    cirrus: 0.8, banks: 1.15, hemi: ['#cfe2ff', '#8a7a58', 1.1], fog: '#e8dcc0', stone: '#b9ad94', stone2: '#b08a4a', line: '#e0b04a', rock: '#c2baa6', vein: '#ffd873', veinK: 0.9, metal: '#ffe0a0' },
  ayca: { cls: 'ayca', name: 'Göğün 3. Katı', sub: "Ayzıt'ın Süt Ak Gölü", rays: 3, seed: 3, sky: ['#0a1236', '#34489a', '#c8b4e6'], cloud: ['#f6f0ff', '#5a66a8'], sun: { dir: [-0.35, 0.62, -0.7], color: '#dfe4ff', power: 2.1 }, orb: [2, 0.125, 1, [-0.3, 0.2, -0.93]],
    stars: 0.8, milky: 0.5, cirrus: 0.5, banks: 1, hemi: ['#b4bcff', '#4a4070', 0.95], fog: '#8c82bc', stone: '#9d9ab4', stone2: '#9a86b8', line: '#e8d8ff', rock: '#b8b6c8', vein: '#ffb3e0', veinK: 1, metal: '#f0e8ff' },
  demir: { cls: 'demir', name: 'Göğün Göbeği', sub: "Demir Han'ın Demir Kazığı", rays: 8, seed: 8, trails: true, sky: ['#061418', '#1f474e', '#8cc8b8'], cloud: ['#b8dcd2', '#1c343c'], sun: { dir: [0.4, 0.6, -0.66], color: '#c8f0e4', power: 2.3 }, orb: [4, 0.05, 1, [0, 0.29, -0.96]],
    stars: 0.55, cirrus: 0.15, banks: 0.9, hemi: ['#a8d8d0', '#34403c', 1.0], fog: '#5f8c86', stone: '#7f8886', stone2: '#4c5a5c', line: '#7fd8c4', rock: '#747e7e', vein: '#4affd0', veinK: 1, metal: '#bcd0cc' },
  // Bölüm VII (V60): Ay Ata'nın altıncı kattaki divanı ve Yelbeğen'in Ay'ı yuttuğu yer. orb türü 5: ısırılmış dolunay (w: yutulan pay)
  ayata: { cls: 'ayata', ad: 'yt', name: 'Göğün 6. Katı', sub: 'Ay Ata\'nın Sönen Divanı', rays: 28, seed: 6, sky: ['#050a1c', '#1c2e5c', '#8fa8d8'], cloud: ['#dfe8ff', '#33436f'], sun: { dir: [-0.45, 0.6, -0.66], color: '#cfdcff', power: 2.0 }, orb: [5, 0.17, 1, [0, 0.36, -0.93]],
    stars: 1, milky: 0.6, cirrus: 0.35, banks: 1, hemi: ['#a4b8f0', '#39415f', 0.95], fog: '#5d74a8', stone: '#8d95ab', stone2: '#66708c', line: '#dfe8ff', rock: '#9aa3b8', vein: '#9cc0ff', veinK: 1.1, metal: '#dfe6f5' },
  yutan: { cls: 'yutan', ad: 'ytn', name: 'Ay\'ın Yüzü', sub: 'Karanlık Gece', rays: 7, seed: 77, sky: ['#030206', '#170d18', '#5a2316'], cloud: ['#6d4a44', '#0c080d'], sun: { dir: [0.35, 0.62, -0.7], color: '#ffc49a', power: 1.75 }, orb: [3, 0.15, 1, [0, 0.33, -0.94]],
    stars: 1, milky: 0.25, cirrus: 0.1, banks: 0.8, hemi: ['#b7a2ac', '#4a3230', 1.45], fog: '#3a1c18', stone: '#83807e', stone2: '#55504f', line: '#c86a3a', rock: '#7c7877', vein: '#ff6a2a', veinK: 1, metal: '#d8b8a0' },
};

/** Dalgalanan bez sancak (tek malzeme): gölgesi de dalgalanır. */
function cloth(cls, color, gold, U) {
  const t = cizim('sancak' + cls, 256, 768, (g, w, h) => {
    const c = new THREE.Color(color), hex = (k) => '#' + c.clone().multiplyScalar(k).getHexString(); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, hex(0.75)); q.addColorStop(0.4, hex(1.05)); q.addColorStop(1, hex(0.6)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.035)'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 5 + Math.random() * 12); }
    g.strokeStyle = g.fillStyle = gold; g.lineWidth = 9; g.strokeRect(17, 17, w - 34, h * 0.86); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h * 0.86 - 26);
    const L = [...GODS[cls].ad]; L.forEach((k, i) => harfCiz(g, k, w / 2, h * 0.17 + i * (h * 0.155), 0.125));
    g.save(); g.translate(w / 2, h * 0.79); for (let i = 0; i < 8; i++) { g.rotate(T / 8); g.beginPath(); g.moveTo(-7, 0); g.lineTo(0, -40); g.lineTo(7, 0); g.fill(); } g.restore();
    g.globalCompositeOperation = 'destination-out'; for (let x = -10; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h * (0.92 + 0.03 * ((x * 7) % 3))); g.lineTo(x + 32, h); g.fill(); }
  }); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float k = 1. - uv.y, p = position.x * .9 + modelMatrix[3].x * 1.7; transformed.z += k * (.34 * sin(uT * 1.9 + uv.y * 5. + p) + .12 * sin(uT * 4.1 + uv.y * 11. + p * 2.)); transformed.x += k * .16 * sin(uT * 1.3 + p); }`); };
  m.customProgramCacheKey = () => 'kut-sancak'; return m;
}

/** Atkuyruğu tuğ: gönder, tunç başlık, sarkan kıllar. Dövüşte de kullanılır (Kızagan). */
export function tugGeo(hair = '#a01c18') {
  const M = new Mason(0, 0, 0, 3), G = [], c = new THREE.Color(hair), rnd = mulberry32(8);
  M.tube([[0, -0.3, 0], [0, 2.3, 0], [0, 4.7, 0]], 0.055, '#5a3a26', { kind: 'metal', seg: 6, radial: 7 }).lathe([[0, 4.62], [0.16, 4.68], [0.2, 4.8], [0.1, 4.95], [0.05, 5.02], [0.1, 5.2], [0, 5.75]], '#e8b04a', { kind: 'metal', seg: 14 }).lathe([[0.05, 3.98], [0.3, 4.02], [0.34, 4.12], [0.05, 4.2]], '#e8b04a', { kind: 'metal', seg: 16 });
  M.tube([[-0.42, 5.32, 0], [-0.3, 5.06, 0], [0, 4.96, 0], [0.3, 5.06, 0], [0.42, 5.32, 0]], (t) => 0.018 + 0.03 * sin(PI * t), '#f0c060', { kind: 'metal', seg: 14, radial: 6 });
  const P = [], C = [], I = []; for (let i = 0; i < 90; i++) { const a = (i / 90) * T, r0 = 0.2 + 0.1 * rnd(), l = 1.15 + 0.6 * rnd(), b = r0 + 0.1 + 0.16 * rnd(), w = 0.035, o = P.length / 3, y0 = 4.06; for (const [k, r, y] of [[1, r0, y0], [1, b, y0 - l * 0.35], [0.7, b * 0.9, y0 - l * 0.75], [0.05, b * 0.7, y0 - l]]) for (const s of [-1, 1]) { P.push(sin(a) * r + cos(a) * w * s * k, y, cos(a) * r - sin(a) * w * s * k); const q = (0.45 + 0.6 * rnd()) * (0.75 + 0.35 * ((y0 - y) / l)); C.push(c.r * q, c.g * q, c.b * q); } for (let k = 0; k < 3; k++) { const e = o + k * 2; I.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  return { metal: mergeGeometries(M.parts.metal), hair: g };
}
const HAIR = () => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75 });
export function tug(realm, hair) { const q = (tug.g ??= {})[hair] ??= tugGeo(hair), G = new THREE.Group(), a = new THREE.Mesh(q.metal, realm.metalMat), b = new THREE.Mesh(q.hair, (tug.m ??= HAIR())); for (const o of [a, b]) { o.castShadow = true; o.userData.keep = true; G.add(o); } return G; }

/** Kutlu ağaç: gövde ve dokuz dal (Mason borusu) + yapraklar (tek çizim). */
export function tree(K, root, realm, { x, y, z, h, bark, leaf, seed, n = 900, spread = 1, glow = 0.35 }) {
  const rnd = mulberry32(seed), tips = [], k = h / 16;
  K.at(x, y, z).tube([[0, -2, 0], [0.2 * k, 3 * k, 0.1], [-0.25 * k, 8 * k, 0], [0.1, h * 0.86, 0.1]], (t) => (0.95 - 0.78 * t) * k * (1 + 0.5 * (1 - t) ** 6), bark, { seg: 18, radial: 12, wear: 0.05 });
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; K.tube([[0, 0.5 * k, 0], [sin(a) * 1.5 * k, 0.1 * k, cos(a) * 1.5 * k], [sin(a) * 2.7 * k, -0.9 * k, cos(a) * 2.7 * k]], (t) => 0.42 * k * (1 - 0.8 * t), bark, { seg: 6, radial: 7 }); }
  for (let i = 0; i < 9; i++) { // dokuz dal
    const a = i * 2.4 + 0.5, s = 0.3 + 0.066 * i, l = (5.6 - 0.34 * i) * k * spread, up = (2.4 + 0.2 * i) * k, p = [[0, h * s, 0], [sin(a) * l * 0.4, h * s + up * 0.35, cos(a) * l * 0.4], [sin(a + 0.15) * l * 0.8, h * s + up * 0.8, cos(a + 0.15) * l * 0.8], [sin(a + 0.1) * l, h * s + up * 1.25, cos(a + 0.1) * l]];
    K.tube(p, (t) => (0.3 - 0.25 * t) * k, bark, { seg: 9, radial: 6 }); for (const q of [p[2], p[3], [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2, (p[1][2] + p[2][2]) / 2]]) tips.push([q, 1.5 * k]);
  } tips.push([[0.1, h * 0.92, 0], 1.9 * k], [[0.1, h * 1.02, 0.2], 1.4 * k]);
  const P = [], N = [], C = [], I = [], U = [], c = new THREE.Color(leaf), c2 = new THREE.Color(leaf).lerp(new THREE.Color('#ffffff'), 0.45), v = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), m = new THREE.Color();
  for (let i = 0; i < n; i++) { const [q, r] = tips[i % tips.length], a = rnd() * T, b = Math.acos(2 * rnd() - 1), d = r * (0.45 + 0.6 * rnd()); v.set(sin(b) * cos(a), cos(b) * 0.7, sin(b) * sin(a)); const px = q[0] + v.x * d, py = q[1] + v.y * d, pz = q[2] + v.z * d, s = (0.34 + 0.26 * rnd()) * k ** 0.6, o = P.length / 3; e1.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); e2.crossVectors(e1, v).normalize(); m.copy(c).lerp(c2, rnd() ** 2).multiplyScalar(0.62 + 0.5 * (0.5 + 0.5 * v.y) + 0.12 * rnd());
    for (const [A, B] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.push(px + (e1.x * A + e2.x * B) * s, py + (e1.y * A + e2.y * B) * s, pz + (e1.z * A + e2.z * B) * s); N.push(v.x, v.y + 0.35, v.z); C.push(m.r, m.g, m.b); U.push(A * 0.5 + 0.5, B * 0.5 + 0.5); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const t = cizim('gokyaprak', 128, 128, (q, w) => { q.fillStyle = '#fff'; for (const [X, Y, R] of [[0.3, 0.34, 0.5], [0.68, 0.3, 2.2], [0.5, 0.68, 3.9], [0.22, 0.74, 5], [0.8, 0.74, 1.2]]) { q.save(); q.translate(X * w, Y * w); q.rotate(R); q.beginPath(); q.moveTo(0, -w * 0.19); q.quadraticCurveTo(w * 0.15, -w * 0.02, 0, w * 0.19); q.quadraticCurveTo(-w * 0.15, -w * 0.02, 0, -w * 0.19); q.fill(); q.restore(); } });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, alphaMap: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7, emissive: new THREE.Color(leaf), emissiveIntensity: glow }), L = new THREE.Mesh(g, mat); L.position.set(realm.x + x, realm.y + y, realm.z + z); L.castShadow = true; root.add(L); return L;
}

/** Yanıp kömürleşmiş ağaç: eğri gövde, yere tutunan kökler, uçları kopuk dallar ve ince sürgünler. */
function char(K, x, z, h, seed) {
  const r = mulberry32(seed * 977), lean = (r() - 0.5) * 0.9, col = '#3f3634', at = (t) => [lean * t * t + 0.22 * sin(t * 5 + seed), h * t, 0.25 * cos(t * 4 + seed) * t], w = (t) => 0.5 * (1 - 0.8 * t) * (1 + 0.7 * (1 - t) ** 7) * (h / 6);
  K.at(x, -0.25, z, r() * T).tube([0, 0.18, 0.38, 0.6, 0.8, 1].map(at), w, col, { seg: 14, radial: 9, wear: 0.16 });
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(); K.tube([[0, 0.45, 0], [sin(a) * 0.6, 0.2, cos(a) * 0.6], [sin(a) * 1.35, -0.08, cos(a) * 1.35]], (t) => 0.2 * (1 - 0.8 * t), col, { seg: 5, radial: 5 }); }
  for (let i = 0; i < 8; i++) {
    const t = 0.34 + 0.082 * i, b = at(t), a = i * 2.4 + r() * 0.7, l = h * (0.42 - 0.032 * i) * (0.75 + 0.5 * r()), u = 0.35 + 0.5 * r(), q = (k, y, s = 0) => [b[0] + sin(a + s) * l * k, b[1] + l * y, b[2] + cos(a + s) * l * k], e = q(0.86, u * 1.25, 0.24), m = q(0.5, u * 0.45);
    K.tube([b, q(0.24, 0.05), m, e], (k) => w(t) * 0.58 * (1 - 0.82 * k), col, { seg: 7, radial: 6 });
    if (i % 4 !== 3) K.tube([m, q(0.72, u * 0.4, -0.42), q(0.92, u * 0.95, -0.62)], (k) => w(t) * 0.26 * (1 - 0.85 * k), col, { seg: 4, radial: 4 });
    if (i % 2 === 0) K.tube([q(0.66, u * 0.8, 0.12), q(0.68, u * 1.35, 0.5), q(0.62, u * 1.9, 0.62)], (k) => w(t) * 0.2 * (1 - 0.85 * k), col, { seg: 4, radial: 4 });
  }
}

/** Suya değen taşların çevresinde kabaran köpük halkaları (tek çizim). at: [x, y, z, yarıçap] */
function foam(at) {
  const P = [], U = [], I = []; for (const [x, y, z, r] of at) { const o = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.push(x + a * r * 1.7, y, z + b * r * 1.7); U.push(a * 1.7, b * 1.7, r); } I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'attribute vec3 q; varying vec3 v; varying vec2 w; void main() { v = q; w = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v; varying vec2 w; uniform float t; float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main() { float k = n(w * 2.1 + t * .25) * .6 + n(w * 5.3 - t * .4) * .4, r = length(v.xy) + (k - .5) * .34, d = 1. - smoothstep(.62, 1.02, r), s = smoothstep(.16, .0, abs(r - 1.12 - .06 * sin(t * 1.3 + v.z * 3.))) * k;
        float a = max(d * (.35 + .75 * k), s * .8); vec3 c = mix(vec3(.16, .26, .34), vec3(.96, .98, 1.), smoothstep(.2, .62, a)); gl_FragColor = linearToOutputTexel(vec4(c, clamp(a * 1.05, 0., .92) * (1. - smoothstep(1.35, 1.6, length(v.xy))))); }` })); m.frustumCulled = false; m.renderOrder = -3; return m;
}

/** Katın süsleri: tanrının tahtı, meydanın bengü taşları ve kendine özgü büyük yapı. */
export function decorate(R, F) {
  const root = new THREE.Group(), K = new Mason(R.x, R.y, R.z, F.seed), D = GODS[F.cls] || F, ad = [...D.ad], rnd = mulberry32(F.seed * 31), tick = [], W = '#ffffff', S1 = '#e6e0da', S2 = '#bdb6b0', big = F.water ? 0 : 1;
  const harf = (ch, p, r, k) => { const s = GLYPH(ch, k); K.add('sign', s, W, { p, r, tone: 0 }); };
  // ---- Taht adası
  K.at(0, 1.35, -26).lathe([[0, -4.6], [1.6, -4], [3.4, -2.2], [4.7, -0.8], [5.3, -0.12], [5.35, 0.22], [4.75, 0.26], [4.7, 0.6], [4.1, 0.64], [4.05, 0.98], [0, 1]], S1, { seg: 20, wear: 0.16 });
  for (let i = 0; i < 10; i++) { const a = i * 0.628; K.boulder(80 + (i % 4), 0.9 + rnd() * 0.8, 0.8 + rnd() * 0.7, 0.9, S2, { p: [sin(a) * 4.6, -1.3 - rnd(), cos(a) * 4.6], detail: 3 }); }
  K.at(0, 2.3, -28).slab(3.4, 6.4, 0.8, S1, { top: 0.9, taper: 0.2, chip: 0.06, seed: 5 }).block(2.6, 0.9, 1.3, S2, { p: [0, 0.45, 0.8], b: 0.1 }); for (const s of [-1, 1]) K.at(s * 1.55, 2.3, -27.2).block(0.5, 1.7, 1.5, S2, { p: [0, 0.8, 0], b: 0.1 }).boulder(90, 0.3, 0.3, 0.36, S1, { p: [0, 1.75, 0.45], detail: 3 });
  ad.forEach((ch, i) => { K.at(0, 2.3, -28); harf(ch, [0, 5.1 - i * 1.0, 0.43], [0, 0, 0], 0.0011); });
  const foamAt = [[0, -26, 6.2], [-7.2, -27, 2.3], [7.2, -27, 2.3]];
  // ---- Meydanın çevresindeki bengü taşlar (güney açık: kamera orada)
  for (const [i, a] of [0.62, 1.05, 1.5, 1.98, 4.3, 4.78, 5.23, 5.66].entries()) {
    const b = PI + (a < PI ? a : a - T), h = 4.4 + (i % 3) * 0.85, r = 19.15; foamAt.push([sin(b) * r, cos(b) * r, 2.1]); K.at(sin(b) * r, -0.7, cos(b) * r, b + PI, 0.04, (rnd() - 0.5) * 0.1).block(2.2, 0.8, 1.3, S2, { p: [0, 0.45, 0], b: 0.12, wear: 0.12 }).slab(1.35, h, 0.5, i % 2 ? S1 : S2, { top: i % 3 === 1 ? -0.7 : 0.8, taper: 0.2, chip: 0.09, seed: 20 + i, p: [0, 0.8, 0] });
    const n = ad.length, q = min(0.98, (h * 0.66) / n); ad.forEach((ch, k) => harf(ch, [0, 0.72 + h * 0.5 + ((n - 1) / 2 - k) * q, 0.27], [0, 0, 0], 0.00085 * min(1, q / 0.92)));
  }
  const fires = (list, s, hue) => { for (const [x, y, z] of list) K.at(x, y, z).brazier(s, hue); };
  if (F.cls === 'yigit') {
    const cl = cloth('yigit', '#a3201a', '#f0b850', R.u), g = new THREE.PlaneGeometry(1.7, 5.1, 4, 14).translate(0, -2.55, 0);
    for (const [x, y, z, h, ry] of [[-4.6, 0.6, -28.6, 11, 0.2], [4.6, 0.6, -28.6, 11, -0.2], [-12.4, -0.6, -15.2, 9.5, 0.55], [12.4, -0.6, -15.2, 9.5, -0.55], [-19.4, -0.6, -4.5, 9, 1.2], [19.4, -0.6, -4.5, 9, -1.2]]) {
      K.at(x, y, z, ry).tube([[0, -0.6, 0], [0, h / 2, 0], [0, h, 0]], 0.09, '#6a4028', { kind: 'metal', seg: 6 }).tube([[-1.05, h - 0.9, 0.22], [1.05, h - 0.9, 0.22]], 0.055, '#e0a848', { kind: 'metal', seg: 3 }).lathe([[0, h - 0.1], [0.2, h], [0.22, h + 0.16], [0.06, h + 0.34], [0.12, h + 0.6], [0, h + 1.35]], '#f0b850', { kind: 'metal', seg: 12 });
      const m = new THREE.Mesh(g.clone(), cl); m.position.set(R.x + x + sin(ry) * 0.24, R.y + y + h - 0.95, R.z + z + cos(ry) * 0.24); m.rotation.y = ry; m.castShadow = true; root.add(m);
    }
    fires([[-3.1, 2.3, -24.2], [3.1, 2.3, -24.2]], 1.25, '#ff7a30');
    for (const [x, z] of [[-7.5, -17.6], [7.5, -17.6]]) { const G = tug(R, '#a01c18'); G.position.set(R.x + x, R.y, R.z + z); G.scale.setScalar(1.25); root.add(G); }
  } else if (F.cls === 'barbar') {
    for (let i = 0; i < 18; i++) { const a = (i / 18) * T; K.at(sin(a) * 2.7, 2.3, -29.8 + cos(a) * 1.1, a).boulder(60 + (i % 4), 0.5, 0.42, 0.44, '#8a7a74', { detail: 3 }); }
    fires([[0, 2.4, -30.4]], 3.6, '#ff8a2c'); fires([[-3.6, 2.3, -24.6], [3.6, 2.3, -24.6]], 1.3, '#ff9a3c');
    for (const [x, z, h, d] of [[-7.4, -16.7, 6.5, 3], [7.4, -16.7, 6.5, 8], [-13.2, -12.6, 4.8, 5], [13.2, -12.6, 4.8, 12]]) char(K, x, z, h, d);
  } else if (F.cls === 'suikast') {
    for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, a = PI + s * (0.26 + 0.075 * i), r = 23.5 + (i % 4) * 2.4, h = 5 + ((i * 5) % 7) * 1.25; K.at(sin(a) * r, -5, cos(a) * r, rnd() * T, 0.12 * s, 0.2 * s * rnd()).slab(1.3, h + 5, 1, '#4c4560', { top: 0.2, taper: 0.88, chip: 0.05, seed: 40 + i }); if (i % 3 === 0) K.stroke([[0, 5.5], [0.05, h + 2.4]], 0.05, 0.1, W, { p: [0, 0, 0.46], tone: 0 }); }
    for (const s of [-1, 1]) for (let k = 0; k < 17; k++) { const t = k / 16; K.at(s * (2 + 8.4 * t), 7.2 - 2.2 * sin(t * PI) - 1.2 * t, -28 + 9 * t, -s * 0.82, 0, 0).add('metal', new THREE.TorusGeometry(0.42, 0.1, 6, 12).scale(1.5, 0.82, 1).rotateX((k % 2) * PI / 2), '#8c80b0', { r: [0, 0, s * (0.1 - 0.55 * cos(t * PI))] }); }
    fires([[-3.2, 2.3, -24.4], [3.2, 2.3, -24.4]], 1.15, '#8a4cff');
  } else if (F.cls === 'saman') {
    tree(K, root, R, { x: 0, y: -1.5, z: -40, h: 19, bark: '#fff0d0', leaf: '#ffc83c', seed: 16, n: 3000, spread: 1.35, glow: 0.42 });
    for (const s of [-1, 1]) { K.at(s * 7.2, -1.6, -27).lathe([[1.25, 0], [1.3, 0.5], [0.95, 0.8], [0.85, 1.2]], S1, { seg: 16 }).column(0.78, 7.4, '#fff6e4', { p: [0, 1.2, 0] }).lathe([[0.7, 8.5], [1.05, 8.9], [1.15, 9.3], [0.5, 9.5], [0.4, 9.9]], '#f2c04a', { kind: 'metal', seg: 18 }).lathe([[0, 9.7], [0.62, 10.1], [0.72, 10.6], [0.5, 11.1], [0, 11.35]], '#ffd870', { kind: 'metal', seg: 18 }); }
    fires([[-3.4, 2.3, -24.2], [3.4, 2.3, -24.2]], 1.2, '#ffcf6a');
  } else if (F.cls === 'ayata') { // büyük kırık hilal, iki yanında gümüş huş, çevrede Ay'ın yüzünden kopmuş kayalar
    K.at(0, 8.6, -31).add('metal', crescent(5.6, 1.5).rotateZ(-0.35), '#e6eeff', { tone: 0 }); for (const s of [-1, 1]) K.at(s * 10.2, -1.3, -29.5).lathe([[0, -3.6], [1.1, -2.8], [2.1, -1.3], [2.5, -0.3], [2.35, 0.05], [0, 0.2]], S2, { seg: 14, wear: 0.4 });
    for (const s of [-1, 1]) tree(K, root, R, { x: s * 10.2, y: -1.2, z: -29.5, h: 9.5, bark: '#eef2fb', leaf: s > 0 ? '#dfe8ff' : '#b8c8f0', seed: 60 + s, n: 1100, glow: 0.35 });
    for (let i = 0; i < 18; i++) { const a = PI + (i % 2 ? 1 : -1) * (0.5 + 0.13 * i), q = 25 + (i % 5) * 3.4, k = 0.7 + (i % 4) * 0.55; K.at(sin(a) * q, -1.5 + 5.5 * rnd(), cos(a) * q, rnd() * T, rnd()).boulder(60 + (i % 5), k * 1.3, k, k * 1.1, i % 3 ? '#c9d2e6' : '#e9eefa', { detail: 3 }); }
    fires([[-3.3, 2.3, -24.3], [3.3, 2.3, -24.3]], 1.1, '#9cc0ff');
  } else if (F.cls === 'yutan') { // meydanı çeviren dişler: ağzın içindesin
    for (let i = 0; i < 26; i++) { const a = (i / 26) * T + 0.12, front = cos(a) > 0.72, q = 21.5 + (i % 3) * 0.7, h = front ? 1.6 + (i % 2) * 0.5 : 5.4 + ((i * 5) % 7) * 0.62, x = sin(a) * q, z = cos(a) * q; K.at(x, -1.4, z).tube([[0, -1.5, 0], [-sin(a) * 0.5, h * 0.45, -cos(a) * 0.5], [-sin(a) * (1.6 + h * 0.16), h * 0.82, -cos(a) * (1.6 + h * 0.16)], [-sin(a) * (2.6 + h * 0.3), h, -cos(a) * (2.6 + h * 0.3)]], (t) => (0.95 - 0.12 * (i % 3)) * (1 - 0.94 * t ** 1.3), i % 4 ? '#d9cdb4' : '#bfae90', { seg: 9, radial: 9 }); K.at(x, -1.7, z).boulder(66 + (i % 5), 1.7, 1.1, 1.5, '#4a2a28', { detail: 3 }); }
    fires([[-3.2, 2.3, -24.4], [3.2, 2.3, -24.4]], 1.1, '#ff6a2a');
  } else if (F.cls === 'ayca') {
    for (const s of [-1, 1]) tree(K, root, R, { x: s * 9.6, y: -1.2, z: -29, h: 10.5, bark: '#f6f4fa', leaf: s > 0 ? '#f0c8f0' : '#d8ccff', seed: 30 + s, n: 1300, glow: 0.3 });
    for (const s of [-1, 1]) K.at(s * 9.6, -1.3, -29).lathe([[0, -3.6], [1.1, -2.8], [2.1, -1.3], [2.5, -0.3], [2.35, 0.05], [0, 0.2]], S2, { seg: 14, wear: 0.4 });
    K.at(0, 7.4, -28.7).add('metal', crescent(3.6, 1.15), '#f4ecff', { tone: 0 }); fires([[-3.3, 2.3, -24.3], [3.3, 2.3, -24.3]], 1.1, '#ffc8f0');
  } else {
    K.at(0, -14, -62).lathe([[2.9, 0], [2.7, 12], [2.6, 13], [3.3, 13.3], [3.3, 14.6], [2.55, 15], [2.4, 23], [3.0, 23.3], [3.0, 24.4], [2.3, 24.8], [2.05, 33], [2.6, 33.3], [2.6, 34.2], [1.7, 34.8], [0.9, 36.6], [0, 38]], '#7c8c8c', { kind: 'metal', seg: 26 });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const a = (i / 12) * T, r = [3.35, 3.05, 2.65][j]; K.add('metal', new THREE.IcosahedronGeometry(0.24, 1), '#c8d8d4', { p: [sin(a) * r, [13.95, 23.85, 33.75][j], cos(a) * r] }); }
    [...'TMR'].forEach((ch, i) => harf(ch, [0, 31 - i * 2.7, 2.62 + i * 0.08], [0, 0, 0], 0.0026));
    for (const s of [-1, 1]) { K.at(s * 3.5, 2.3, -24.2, s * 0.5).block(0.75, 0.5, 0.6, '#3c4a4c', { kind: 'metal', p: [0, 0.25, 0], b: 0.06 }).block(0.45, 0.45, 0.4, '#4c5a5c', { kind: 'metal', p: [0, 0.7, 0], b: 0.05 }).block(1.5, 0.4, 0.62, '#8a9a9a', { kind: 'metal', p: [0, 1.08, 0], b: 0.07 }).add('metal', new THREE.ConeGeometry(0.26, 0.9, 10).rotateZ(-s * PI / 2), '#8a9a9a', { p: [s * 1.1, 1.12, 0] }); }
    fires([[-7.6, -0.1, -18.2], [7.6, -0.1, -18.2]], 1.35, '#5affd8');
  }
  if (F.water) { const m = foam(foamAt.map(([x, z, r]) => [R.x + x, R.y - 1.02, R.z + z, r])); root.add(m); tick.push((t) => { m.material.uniforms.t.value = t; }); }
  const G = K.build(R.mats); G.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); if (G.flames) tick.push((t) => { G.flames.material.uniforms.uT.value = t; }); root.add(G);
  return { root, tick: (t) => { for (const f of tick) f(t); } };
}
/**
 * Göktürk harfleri tek dokuda (5x5 göz): kenarları yumuşak, çevresinde ince bir ışıma. İnce geometri yerine doku:
 * uzaktaki küçük harf kamera dönerken kırpışmaz.
 */
const HARF = [...new Set([...Object.values(GODS), ...Object.values(SKY).filter((F) => F.ad)].flatMap((D) => [...D.ad]))]; let atlas = null;
export function letters() {
  if (atlas) return atlas; const c = document.createElement('canvas'); c.width = c.height = 1024; const q = c.getContext('2d'), n = 1024 / 5; q.fillStyle = q.strokeStyle = '#fff';
  HARF.forEach((ch, i) => { const x = ((i % 5) + 0.5) * n, y = (((i / 5) | 0) + 0.5) * n; q.save(); q.beginPath(); q.rect(x - n / 2, y - n / 2, n, n); q.clip(); q.shadowColor = 'rgba(255,255,255,.55)'; q.shadowBlur = 20; harfCiz(q, ch, x, y, 0.16); q.shadowBlur = 0; harfCiz(q, ch, x, y, 0.16); q.restore(); });
  const d = q.getImageData(0, 0, 1024, 1024), D = d.data; for (let i = 0; i < D.length; i += 4) D[i] = D[i + 1] = D[i + 2] = 255; q.putImageData(d, 0, 0); // renk hep ak: saydam kenar kararmaz
  atlas = new THREE.CanvasTexture(c); atlas.premultiplyAlpha = false; atlas.anisotropy = 4; return atlas;
}
export const signMaterial = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, map: letters(), transparent: true, depthWrite: false, ...o });
/** Bir harflik levha (Mason 'sign' parçası). */
export function GLYPH(ch, k) {
  const i = HARF.indexOf(ch), g = new THREE.PlaneGeometry(1280 * k, 1280 * k), U = g.attributes.uv; for (let j = 0; j < 4; j++) U.setXY(j, ((i % 5) + U.getX(j)) / 5, 1 - (((i / 5) | 0) + 1 - U.getY(j)) / 5); return g;
}
/** Hilal levha: iki yayın arası, hafif kabarık. */
function crescent(r, w) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, PI * 0.93, PI * 2.07, false); s.absarc(0, w * 0.92, r * 0.86, PI * 2.0, PI * 1.0, true); return new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2, curveSegments: 40 });
}
