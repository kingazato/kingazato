import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { under } from './Terrain.js';
import { fbm, valueNoise, mulberry32 } from '../util/noise.js';
import { rockGeo, rockMaterial, rockTexture } from './rock.js';
import { treeTypes } from './flora.js';
import { bark, foliageMaterial } from './foliage.js';
import { fieldMeadow } from './meadow.js';
import { addWind } from './wind.js';
import { Mason, sweep } from './mason.js';
import { SH } from './look.js';

/**
 * V61 · Yerin Altındaki Yer: Er Töştük'ün düştüğü alt bozkır. Taş göğün altında gök mavisi otlar, ortada yerle göğü bağlayan ağaç.
 *  - Bozkırdan çok uzakta (LOW.x) kendi yerinde durur; `under.f` zeminini, `world.low` sınırını ve suyunu verir. Hikâye adımları burada bozkırdaki gibi yürür.
 *  - Zemin tek ızgaradır: oyuncunun bastığı yükseklik ile çizilen üçgen aynıdır (ayak havada kalmaz).
 *  - Taş gök gerçek kabartıdır (sarkıtlar, billur yıldızlar); yürüdükçe kayar. Aydınlığı tavandaki billur öbeğinden gelir: ek ışık açılmaz.
 */
const { sin, cos, PI, max, min, hypot, floor, abs, atan2, exp } = Math, TAU = PI * 2, ss = THREE.MathUtils.smoothstep, lerp = (a, b, k) => a + (b - a) * k, FIB = 2.39996;
export const LOW = { x: 1400, z: 0, R: 86 };
/** Yerler (iç koordinat): [x, z, yarıçap, yükseklik] */
export const SITES = { dus: [2, 68, 9, 5.6], ayi: [-36, 48, 7, 5.2], kaplan: [37, 45, 7, 5.6], karinca: [61, 14, 7, 5.4], obak: [-4, 17, 9, 5.2], kok: [-50, -19, 15, 6.2], tuz: [-63, 22, 15, 4.5], dokum: [-33, -62, 12, 5.8], agac: [8, -64, 13, 7.4] };
const LAKE = { x: 43, z: -25, r: 21, y: 4.05, dip: 3.1 };
/** İç koordinatı dünya koordinatına çevirir (görev verisi bunu kullanır). */
export const L = (u, v) => [LOW.x + u, LOW.z + v];
export const yer = (k, du = 0, dv = 0) => k === 'gol' ? L(LAKE.x + du, LAKE.z + dv) : L(SITES[k][0] + du, SITES[k][1] + dv);

// ------------------------------------------------------------------ zemin
const CELL = 2, HALF = 58, N = HALF * 2 + 1; let H = null, MIX = null;
const ROAD = [['dus', 'obak'], ['obak', 'kok'], ['obak', 'gol'], ['obak', 'agac'], ['kok', 'dokum'], ['obak', 'tuz'], ['dus', 'ayi'], ['dus', 'kaplan'], ['kaplan', 'karinca']];
const siteOf = (k) => (k === 'gol' ? [LAKE.x - LAKE.r - 2, LAKE.z + 6] : SITES[k]);
function roadAt(u, v) { // yürüyenlerin açtığı patika: 0 yok, 1 orta
  let k = 0; for (const [a, b] of ROAD) { const A = siteOf(a), B = siteOf(b), X = B[0] - A[0], Z = B[1] - A[1], q = X * X + Z * Z, t = min(1, max(0, ((u - A[0]) * X + (v - A[1]) * Z) / q)), w = 2.4 * sin(t * PI) * sin(t * 7 + A[0]), n = Math.sqrt(q), d = hypot(u - A[0] - X * t + (Z / n) * w, v - A[1] - Z * t - (X / n) * w); k = max(k, 1 - ss(d, 0.7, 2.1)); } return k;
}
function raw(u, v) {
  const r = hypot(u, v), a = atan2(u, v); let y = 5.4 + 4.6 * (fbm(u * 0.017 + 9, v * 0.017 + 3, 4, 61) - 0.5) * 1.6 + 1.1 * (fbm(u * 0.075 + 4, v * 0.075, 3, 62) - 0.5);
  for (const [x, z, R, h] of Object.values(SITES)) { const k = 1 - ss(hypot(u - x, v - z), R * 0.72, R * 1.75); if (k > 0) y = lerp(y, h + 0.25 * (fbm(u * 0.12, v * 0.12, 2, 63) - 0.5), k); }
  y -= 0.16 * roadAt(u, v);
  { const d = hypot(u - LAKE.x, v - LAKE.z) + 2.6 * (valueNoise(a * 9 + 20, r * 0.09, 5) - 0.5), k = 1 - ss(d, LAKE.r * 0.98, LAKE.r + 9); if (k > 0) y = lerp(y, LAKE.y + 0.3, k); if (d < LAKE.r) y = min(y, LAKE.y + 0.3 - (LAKE.dip + 0.3) * ss(LAKE.r - d, 0, 8) + 0.5 * (fbm(u * 0.16, v * 0.16, 2, 64) - 0.5) * ss(LAKE.r - d, 0, 6)); }
  const w = ss(r, 79, 108); return y + w * w * 30 * (0.75 + 0.5 * valueNoise(a * 6 + 30, 1, 8)) + ss(r, 74, 90) * 2.2;
}
function build() {
  if (H) return; H = new Float32Array(N * N); MIX = new Float32Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = raw((i - HALF) * CELL, (j - HALF) * CELL);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { // x: çıplak toprak · y: tuz · z: kaya · w: göl dibi
    const o = j * N + i, u = (i - HALF) * CELL, v = (j - HALF) * CELL, gx = H[o + (i < N - 1 ? 1 : 0)] - H[o - (i > 0 ? 1 : 0)], gz = H[o + (j < N - 1 ? N : 0)] - H[o - (j > 0 ? N : 0)], slope = hypot(gx, gz) / (2 * CELL), r = hypot(u, v), T = SITES.tuz, D = SITES.dokum, K = SITES.kok, A = SITES.agac;
    const worn = max(roadAt(u, v), 0.9 * (1 - ss(hypot(u - K[0], v - K[1]), 8, 15)), 0.95 * (1 - ss(hypot(u - D[0], v - D[1]), 7, 14)), 0.7 * (1 - ss(hypot(u - A[0], v - A[1]), 6, 13)), 0.6 * (1 - ss(hypot(u - SITES.obak[0], v - SITES.obak[1]), 3, 8)));
    MIX.set([worn, 1 - ss(hypot(u - T[0], v - T[1]) + 5 * (fbm(u * 0.1, v * 0.1, 2, 66) - 0.5), T[2] * 0.78, T[2] * 1.12), max(ss(slope, 0.42, 0.8), ss(r, 82, 92)), 1 - ss(H[o] - LAKE.y, -0.15, 0.55)], o * 4);
  }
}
/** Izgaradan okur: üçgenlerin tam üstü. */
export function lowAt(x, z) {
  build(); const fx = min(N - 1.001, max(0, (x - LOW.x) / CELL + HALF)), fz = min(N - 1.001, max(0, (z - LOW.z) / CELL + HALF)), i = floor(fx), j = floor(fz), u = fx - i, v = fz - j, o = j * N + i, a = H[o], b = H[o + 1], c = H[o + N], d = H[o + N + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export const mixAt = (x, z, k) => { build(); const i = min(N - 1, max(0, Math.round((x - LOW.x) / CELL + HALF))), j = min(N - 1, max(0, Math.round((z - LOW.z) / CELL + HALF))); return MIX[(j * N + i) * 4 + k]; };

const HASH = `float lh(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float ln(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(lh(i), lh(i + vec2(1, 0)), f.x), mix(lh(i + vec2(0, 1)), lh(i + 1.), f.x), f.y); }`;
const TINTS = { ot: '#54807c', ot2: '#8db59e', kuru: '#b9ad80' };

export class Lowland {
  constructor(game) { this.game = game; this.on = false; this.uKz = { value: 0 }; this.group = null; this.level = LAKE.y; this.want = LAKE.y; this.sunV = new THREE.Vector3(-0.42, 0.84, -0.34).normalize(); this.right = new THREE.Vector3().crossVectors(this.sunV, new THREE.Vector3(0, 1, 0)).normalize(); this.upv = new THREE.Vector3().crossVectors(this.right, this.sunV).normalize(); this.tmp = new THREE.Vector3(); this.x = LOW.x; this.z = LOW.z; this.R = LOW.R; }

  // ---------------------------------------------------------------- dünyanın sorduğu yer bilgisi
  /** Yürünebilir mi? Göl doluyken derin su yol vermez. */
  walk(x, z) { const u = x - LOW.x, v = z - LOW.z; return u * u + v * v < LOW.R * LOW.R && (lowAt(x, z) > this.level - 0.5 || hypot(u - LAKE.x, v - LAKE.z) > LAKE.r + 6); }
  /** Suyun yüzü: 1 dolu, 0 boş. */
  drain(k) { this.want = lerp(LAKE.y - LAKE.dip - 0.8, LAKE.y, k); }
  get full() { return (this.level - (LAKE.y - LAKE.dip - 0.8)) / (LAKE.dip + 0.8); }

  build() {
    if (this.group) return; build(); const g = this.game, S = (this.group = new THREE.Group()); this.uT = { value: 0 }; this.ticks = [];
    this.at = (u, v) => lowAt(LOW.x + u, LOW.z + v); S.name = 'alt-bozkir';
    this.ground(S); this.roof(S); this.walls(S); this.water(S); this.great(S); this.trees(S); this.plants(S); this.stones(S);
    this.meadow = fieldMeadow(S, { y: lowAt, tint: (x, z, c) => this.tint(x, z, c), ok: (x, z, y, rnd) => this.grows(x, z, y, rnd) });
    S.visible = false; g.scene.add(S);
  }
  tint(x, z, c) { const k = fbm(x * 0.05, z * 0.05, 2, 71); return c.set(TINTS.ot).lerp(this.c2 ??= new THREE.Color(TINTS.ot2), ss(k, 0.38, 0.72)).lerp(this.c3 ??= new THREE.Color(TINTS.kuru), 0.75 * ss(fbm(x * 0.031 + 40, z * 0.031, 2, 72), 0.56, 0.78)); }
  grows(x, z, y, rnd) { const u = x - LOW.x, v = z - LOW.z; if (hypot(u, v) > 88 || y < LAKE.y + 0.18 + rnd() * 0.3) return 0; const bare = max(mixAt(x, z, 0) * 1.15, mixAt(x, z, 1) * 1.6, mixAt(x, z, 2) * 1.5, mixAt(x, z, 3)); return bare > 0.25 + rnd() * 0.6 ? 0 : 1 - 0.6 * bare; }

  ground(S) {
    const P = new Float32Array(N * N * 3), I = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) P.set([(i - HALF) * CELL, H[j * N + i], (j - HALF) * CELL], (j * N + i) * 3);
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { if (hypot((i - HALF) * CELL, (j - HALF) * CELL) > 112) continue; const o = j * N + i; I.push(o, o + N, o + 1, o + 1, o + N, o + N + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('mx', new THREE.BufferAttribute(MIX, 4)); q.setIndex(I); q.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), C = (h) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { zem: { value: rockTexture('zemin') }, kay: { value: rockTexture('kaya') }, uLv: (this.uLv = { value: LAKE.y }), uKz: this.uKz });
      sh.vertexShader = 'attribute vec4 mx; varying vec4 vM; varying vec3 vW, vN0;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = mx; vW = (modelMatrix * vec4(position, 1.)).xyz; vN0 = normal;');
      sh.fragmentShader = `varying vec4 vM; varying vec3 vW, vN0; uniform sampler2D zem, kay; uniform float uLv, uKz; ${HASH}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec2 p = vW.xz; vec3 gN = normalize(vN0), rw = pow(abs(gN), vec3(4.)); rw /= rw.x + rw.y + rw.z;
        vec4 z1 = texture2D(zem, p * .31), z2 = texture2D(zem, mat2(.8, .6, -.6, .8) * p * .083 + .3), k1 = texture2D(kay, vW.zy * .13) * rw.x + texture2D(kay, p * .13) * rw.y + texture2D(kay, vW.xy * .13) * rw.z;
        float big = ln(p * .055 + 7.) * .6 + ln(p * .17) * .4, h = z1.r * .6 + z2.r * .4;
        vec3 ot = mix(${C('#26382c')}, ${C('#466049')}, smoothstep(.3, .75, big)) * (.55 + .95 * h), top = mix(${C('#4b4036')}, ${C('#6d5c49')}, h) * (.7 + .6 * big), tuz = mix(${C('#9fb0b6')}, ${C('#e6ecec')}, smoothstep(.25, .7, h)), kaya = ${C('#4d5a63')} * (.35 + 1.35 * k1.r), dip = mix(${C('#4d4436')}, ${C('#8d7d61')}, h) * (.8 + .4 * big);
        // Tuz kabuğu: çokgen çatlaklar
        { vec2 c = p * .85, i = floor(c), f = fract(c); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 e = vec2(x, y), o = vec2(lh(i + e), lh(i + e + 41.)) * .8 + .1; float d = length(e + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } float e = smoothstep(.0, .09, b - a), far = smoothstep(46., 16., length(vViewPosition)); tuz *= mix(1., .62 + .38 * e, far); }
        float mT = smoothstep(.35, .75, vM.x + (h - .5) * .7), mK = smoothstep(.3, .72, vM.z + (k1.r - .5) * .5), mS = smoothstep(.35, .7, vM.y + (h - .5) * .45), mD = smoothstep(.3, .75, vM.w);
        vec3 col = mix(ot, top, mT); col = mix(col, tuz, mS); col = mix(col, dip, mD); col = mix(col, kaya, mK);
        float wet = smoothstep(.55, -.05, vW.y - uLv) * (1. - mK * .4), cam = mD * uKz, gol = cam * smoothstep(.56, .66, ln(p * .33 + 3.)) * smoothstep(.5, .3, h); { vec2 c = p * 1.25, i = floor(c), f = fract(c); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 e = vec2(x, y), o = vec2(lh(i + e), lh(i + e + 23.)) * .8 + .1; float d = length(e + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } col *= mix(1., .5 + .5 * smoothstep(.0, .12, b - a), cam * smoothstep(34., 12., length(vViewPosition))); } col *= 1. - mix(.42, .22, cam) * wet; col = mix(col, vec3(.05, .09, .10), gol * .8); // boşalan gölün dibi: çatlak çamur, su birikintileri
        diffuseColor.rgb = col; vec2 gr = mix(mix(z1.gb, z2.gb, .35), k1.gb, mK) - .5;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.96, .42, wet) - .16 * mS, .07, gol);')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 q = p - vec2(${(LOW.x + LAKE.x).toFixed(1)}, ${(LOW.z + LAKE.z).toFixed(1)}); float r2 = dot(q, q); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .34) * uKz * (.62 * exp(-r2 / 70.) + .22 * exp(-r2 / 260.)); }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal - (viewMatrix * vec4(gr.x, 0., gr.y, 0.)).xyz * (1.1 + .9 * mK));');
    };
    m.customProgramCacheKey = () => 'kut-alt-zemin'; const o = new THREE.Mesh(q, m); o.position.set(LOW.x, 0, LOW.z); o.receiveShadow = true; o.castShadow = false; S.add(o); this.floor = o;
  }

  /** Taş göğün alt yüzü. */
  ceil(u, v) { const r = hypot(u, v); return 55 - 27 * min(1, r / 118) ** 2.6 + 9 * (fbm(u * 0.03 + 50, v * 0.03, 3, 81) - 0.5) + 2.4 * (fbm(u * 0.12, v * 0.12, 2, 82) - 0.5); }
  roof(S) {
    const g = this.game, M = 56, W = 4.4, P = [], C = [], I = [], rnd = mulberry32(811); for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { const u = (i - M / 2) * W, v = (j - M / 2) * W, y = this.ceil(u, v), k = 0.8 + 0.5 * ss(y, 30, 58), e = 3.4 * exp(-(((u + 30) / 24) ** 2) - ((v + 24) / 24) ** 2) + 1.1 * exp(-(((u + 30) / 55) ** 2) - ((v + 24) / 55) ** 2), q2 = 1.6 * exp(-(((u - 2) / 11) ** 2) - ((v - 68) / 11) ** 2); P.push(u, y, v); C.push(k + e + q2 * 0.8, k + e * 0.8 + q2 * 0.95, k * 1.06 + e * 0.5 + q2 * 1.15); if (i < M && j < M) { const o = j * (M + 1) + i; I.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.setIndex(I); q.computeVertexNormals();
    this.stoneMat = rockMaterial({ kind: 'kaya', scale: 9, color: '#53636d', roughness: 0.95, bump: 1.2 }); const roof = new THREE.Mesh(q, this.stoneMat); roof.position.set(LOW.x, 0, LOW.z); roof.frustumCulled = false; S.add(roof);
    // Sarkıtlar
    const O = new THREE.Object3D(), SG = [0, 1, 2].map((s) => { const G = new THREE.CylinderGeometry(1, 0.02, 1, 9, 9).translate(0, -0.5, 0), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i), a = atan2(p.getX(i), p.getZ(i)), n = valueNoise(sin(a) * 1.7 + 9 + s * 7, cos(a) * 1.7 + y * 3 + 9, 3 + s), w = (0.6 + 0.75 * n) * (0.35 + 0.65 * (1 - y) ** 0.8) / max(0.05, 1 - y * 0.98); p.setXYZ(i, p.getX(i) * w, -y, p.getZ(i) * w); } G.deleteAttribute('uv'); G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(0.85), 3)); G.computeVertexNormals(); return G; });
    SG.forEach((G, s) => { const n = 26, im = new THREE.InstancedMesh(G, this.stoneMat, n); for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = 14 + 88 * rnd() ** 0.7, u = sin(a) * r, v = cos(a) * r, L0 = 3 + 11 * rnd() ** 2; O.position.set(LOW.x + u, this.ceil(u, v) + 0.8, LOW.z + v); O.rotation.set((rnd() - 0.5) * 0.12, rnd() * TAU, (rnd() - 0.5) * 0.12); O.scale.set(0.5 + L0 * 0.13, L0, 0.5 + L0 * 0.13); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } im.frustumCulled = false; S.add(im); });
    // Billur yıldızlar; güneydeki yedisi Yedigen'dir
    const st = new THREE.OctahedronGeometry(1, 0).scale(0.55, 1, 0.55), sm = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), n = 420, im = new THREE.InstancedMesh(st, sm, n), c = new THREE.Color(), YEDI = [[0, 0], [7, 1.6], [12.6, 0.4], [18.4, 3], [19.6, 9.4], [28, 9.8], [29.6, 2.6]];
    for (let i = 0; i < n; i++) { const y7 = i < 7, a = rnd() * TAU, r = 6 + 100 * Math.sqrt(rnd()), u = y7 ? -14 + YEDI[i][0] : sin(a) * r, v = y7 ? 22 + YEDI[i][1] : cos(a) * r, k = y7 ? 0.62 : 0.1 + 0.3 * rnd() ** 3; O.position.set(LOW.x + u, this.ceil(u, v) - 0.5 - (y7 ? 1.6 : 0), LOW.z + v); O.rotation.set(rnd() * 0.6, rnd() * TAU, rnd() * 0.6); O.scale.setScalar(k); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, c.set(y7 ? '#fff0c8' : ['#ffd08a', '#9fe6ff', '#c6fff0', '#ffe9bd'][i % 4]).multiplyScalar(y7 ? 2.2 : 0.7 + 1.1 * rnd())); }
    im.frustumCulled = false; S.add(im);
    // Billur gün: tavandan sarkan ışıklı öbek, halesi ve inen huzmeler
    const G = new THREE.Group(), cu = -30, cv = -24, cy = this.ceil(cu, cv), cg = [], K = new THREE.Color(); for (let i = 0; i < 23; i++) { const a = i * FIB, t = Math.sqrt(i / 23), l = lerp(13, 3.5, t) * (0.8 + 0.4 * rnd()), w = lerp(1.15, 0.45, t), C6 = new THREE.CylinderGeometry(w, w * 0.8, l, 6, 1).toNonIndexed(), tip = new THREE.ConeGeometry(w * 0.8, w * 2.2, 6, 1).rotateX(PI).translate(0, -l / 2 - w * 1.1, 0).toNonIndexed(), Q = mergeGeometries([C6, tip]); Q.translate(0, -l / 2 + 1.5, 0); Q.rotateX(t * 0.75).rotateY(a).translate(sin(a) * t * 3.4, 0, cos(a) * t * 3.4); Q.computeVertexNormals(); const k = new Float32Array(Q.attributes.position.count * 3); for (let j = 0; j < k.length; j += 3) { const u = 0.72 + 0.4 * ((j / 9 | 0) % 6) / 5; K.set(i % 3 ? '#ffe2a6' : '#fff4da').multiplyScalar(1.5 * u).toArray(k, j); } Q.setAttribute('color', new THREE.BufferAttribute(k, 3)); cg.push(Q); }
    const sun = new THREE.Mesh(mergeGeometries(cg), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); G.add(sun); G.position.set(LOW.x + cu, cy, LOW.z + cv); S.add(G); this.sunAt = new THREE.Vector3(LOW.x + cu, cy - 8, LOW.z + cv);
    const hm = (r, k) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: k } }, vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xy += position.xy; gl_Position = projectionMatrix * c; vec4 n = projectionMatrix * vec4(c.xy, min(c.z + 34., -1.), 1.); gl_Position.z = n.z / n.w * gl_Position.w; }', fragmentShader: 'varying vec2 v; uniform float k; void main() { float r = length(v), a = pow(max(0., 1. - r), 2.6) + .5 * pow(max(0., 1. - r * 2.6), 2.); gl_FragColor = linearToOutputTexel(vec4(vec3(1., .84, .56) * a * k, 1.)); }' })); o.frustumCulled = false; o.renderOrder = 4; return o; };
    const h = hm(30, 0.55); h.position.copy(this.sunAt); S.add(h);
    const shaft = (x, z, r0, r1, col, k, tx, tz) => { const y0 = this.ceil(x, z) - 1, y1 = this.at(tx, tz), A = new THREE.Vector3(LOW.x + x, y0, LOW.z + z), B = new THREE.Vector3(LOW.x + tx, y1, LOW.z + tz), len = A.distanceTo(B), o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 20, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: this.uT, k: { value: k }, c: { value: new THREE.Color(col) } }, vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main() { vU = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: `varying vec2 vU; varying vec3 vN, vV; uniform float t, k; uniform vec3 c; ${HASH} void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2), s = .6 + .4 * ln(vec2(vU.x * 22., t * .12)), a = e * s * k * smoothstep(0., .16, vU.y) * (.35 + .65 * vU.y); gl_FragColor = linearToOutputTexel(vec4(c * a, 1.)); }` })); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.sub(B).normalize()); o.renderOrder = 3; S.add(o); return o; };
    this.shafts = [shaft(cu, cv, 3, 11, '#ffdfa0', 0.16, cu + 16, cv + 13), shaft(cu + 2, cv - 1, 2, 7, '#ffe8bc', 0.13, cu + 2, cv - 2)];
    // Düşülen yarık: taş gökte bozkırın gün ışığı
    const [du, dv] = SITES.dus; this.shafts.push(shaft(du, dv, 1.6, 4.6, '#cfe6ff', 0.34, du, dv)); const cr = []; for (let i = 0; i <= 12; i++) { const t = i / 12, w = 1.7 * sin(PI * (0.08 + 0.84 * t)) * (0.7 + 0.5 * rnd()); cr.push([(t - 0.5) * 13, (rnd() - 0.5) * 1.1, w]); }
    const cp = [], ci = []; cr.forEach(([x, z, w], i) => { const y = this.ceil(du + x, dv + z) - 0.6; cp.push(du + x, y, dv + z - w, du + x, y, dv + z + w); if (i < 12) { const o = i * 2; ci.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }); const cq = new THREE.BufferGeometry(); cq.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cq.setIndex(ci); const yar = new THREE.Mesh(cq, new THREE.MeshBasicMaterial({ color: new THREE.Color('#dcecff').multiplyScalar(2.1), side: THREE.DoubleSide, fog: false })); yar.position.set(LOW.x, 0, LOW.z); yar.frustumCulled = false; S.add(yar);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 12), new THREE.MeshBasicMaterial({ color: '#16323a', side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.set(LOW.x, 0, LOW.z); dome.renderOrder = -6; dome.frustumCulled = false; S.add(dome); this.dome = dome;
  }

  walls(S) { // bozkırı çeviren kaya duvarı
    const rnd = mulberry32(77), O = new THREE.Object3D(), m = rockMaterial({ kind: 'kaya', scale: 8, color: '#5a6972', moss: 0.4, mossColor: '#2f5f56', fine: 0.35 }), c = new THREE.Color();
    [701, 702, 703].forEach((s, k) => { const n = 19, im = new THREE.InstancedMesh(rockGeo(s, { detail: 7, cuts: 15, strata: 0.1, rough: 0.04, sy: 1.25 }), m, n); for (let i = 0; i < n; i++) { const a = ((i * 3 + k) / (n * 3)) * TAU + (rnd() - 0.5) * 0.06, r = 97 + rnd() * 7, u = sin(a) * r, v = cos(a) * r, h = 13 + rnd() * 13; O.position.set(LOW.x + u, this.at(u * 0.93, v * 0.93) + h * 0.2 - 3, LOW.z + v); O.rotation.set((rnd() - 0.5) * 0.3, rnd() * TAU, (rnd() - 0.5) * 0.3); O.scale.set(9 + rnd() * 4, h, 9 + rnd() * 4); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, c.setScalar(0.75 + rnd() * 0.4)); } im.receiveShadow = true; im.frustumCulled = false; S.add(im); });
  }

  // ---------------------------------------------------------------- göl ve tavandan inen su
  water(S) {
    const R = LAKE.r + 7, G = new THREE.CircleGeometry(R, 72).rotateX(-PI / 2), p = G.attributes.position, d = new Float32Array(p.count); for (let i = 0; i < p.count; i++) d[i] = 0; const rings = new THREE.RingGeometry(0.01, R, 72, 26).rotateX(-PI / 2), q = rings.attributes.position, D = new Float32Array(q.count); for (let i = 0; i < q.count; i++) D[i] = this.at(LAKE.x + q.getX(i), LAKE.z + q.getZ(i)); rings.setAttribute('dip', new THREE.BufferAttribute(D, 1)); G.dispose();
    const u = (this.uW = { t: this.uT, uLv: { value: LAKE.y }, uFog: { value: new THREE.Color() }, uDen: { value: 0.008 }, uSun: { value: this.sunV }, uPos: { value: new THREE.Vector3() }, uFall: { value: new THREE.Vector2(LOW.x + LAKE.x + 9, LOW.z + LAKE.z - 11) } });
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'attribute float dip; varying vec3 vW; varying float vD; uniform float uLv; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vD = uLv - dip; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; varying float vD; uniform float t, uDen; uniform vec3 uFog, uSun, uPos; uniform vec2 uFall; ${HASH}
        float hh(vec2 p) { return ln(p * .55 + vec2(t * .16, t * .11)) * .55 + ln(p * 1.4 - vec2(t * .21, -t * .17)) * .3 + ln(p * 3.6 + vec2(-t * .3, t * .26)) * .15; }
        void main() { if (vD < .0) discard; vec3 V = cameraPosition - vW; float ds = length(V); V /= ds; vec2 p = vW.xz; float e = .12, k = 1. / (1. + ds * .05);
          float fd = length(p - uFall), rip = sin(fd * 5. - t * 7.) * exp(-fd * .32) * .09; float a = hh(p); vec3 n = normalize(vec3((a - hh(p + vec2(e, 0.))) / e * .55 * k, 1., (a - hh(p + vec2(0., e))) / e * .55 * k)); n.xz += normalize(p - uFall + 1e-3) * rip; n = normalize(n);
          float F = .03 + .97 * pow(1. - max(dot(n, V), 0.), 4.6); vec3 r = reflect(-V, n);
          vec3 sky = mix(vec3(.07, .16, .19), vec3(.03, .06, .085), smoothstep(.05, .7, r.y)); sky += vec3(1., .82, .5) * pow(max(dot(r, uSun), 0.), 26.) * .55 + vec3(1., .9, .7) * pow(max(dot(r, uSun), 0.), 420.) * 5.;
          { vec2 q = r.xz / max(r.y, .12) * 5.2 + p * .1, i = floor(q); float s = lh(i), dd = length(fract(q) - .5 - (vec2(lh(i + 3.), lh(i + 9.)) - .5) * .5); sky += mix(vec3(1., .8, .5), vec3(.55, .9, 1.), step(.5, lh(i + 5.))) * step(.72, s) * smoothstep(.16, .0, dd) * .8 * smoothstep(.1, .35, r.y); } // tavandaki billurların yansısı
          float depth = 1. - exp(-vD * 1.15); vec3 body = mix(vec3(.09, .27, .27), vec3(.012, .07, .10), depth); vec3 c = mix(body, sky, F);
          float kyn = ln(p * 2.2 + t * .22) * .6 + ln(p * 6.5 - t * .3) * .4, foam = smoothstep(.10 + .42 * kyn, .0, vD) * smoothstep(.34, .72, kyn) * .5 + smoothstep(3.2, .4, fd) * (.4 + .6 * ln(p * 4.5 - t * 1.6)); c = mix(c, vec3(.72, .88, .9), clamp(foam, 0., .85));
          float f = 1. - exp(-uDen * uDen * ds * ds); c = mix(c, uFog, f); gl_FragColor = linearToOutputTexel(vec4(c, max(smoothstep(.0, .5, vD) * mix(.72, .97, max(F, depth)), clamp(foam, 0., .9) * smoothstep(0., .04, vD)))); }` });
    const w = (this.lake = new THREE.Mesh(rings, m)); w.position.set(LOW.x + LAKE.x, LAKE.y, LOW.z + LAKE.z); w.renderOrder = 1; S.add(w);
    // Bozkırdan çalınan su: taş gökteki delikten göle ince bir çağlayan iner
    const fu = LAKE.x + 9, fv = LAKE.z - 11, top = this.ceil(fu, fv), fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: (this.uF = { t: this.uT, k: { value: 1 }, uFog: u.uFog, uDen: u.uDen }), vertexShader: 'varying vec2 vU; varying float vZ; void main() { vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vZ = length(p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vU; varying float vZ; uniform float t, k, uDen; uniform vec3 uFog; ${HASH} void main() { float y = vU.y, x = vU.x * 2. - 1., v = y * 9. + t * 1.5; float s = ln(vec2(x * 7., v)) * .5 + ln(vec2(x * 17. + 5., v * 2.3)) * .35 + ln(vec2(x * 33., v * 4.)) * .15, e = 1. - smoothstep(.45 + .35 * (1. - y), 1., abs(x) + (s - .5) * .7); float a = e * (.28 + .8 * smoothstep(.35, .75, s)) * k * smoothstep(0., .03, y); vec3 c = mix(vec3(.45, .68, .74), vec3(.9, .97, 1.), smoothstep(.4, .8, s)); c = mix(c, uFog, 1. - exp(-uDen * uDen * vZ * vZ)); gl_FragColor = linearToOutputTexel(vec4(c, a)); }` });
    const hgt = top - LAKE.y + 3.2, fg = mergeGeometries([0, PI / 2].map((a) => { const P2 = new THREE.PlaneGeometry(1, 1, 1, 14), pp = P2.attributes.position; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i) + 0.5; pp.setXYZ(i, pp.getX(i) * lerp(5.4, 1.7, y ** 0.45), y * hgt - 0.1, 0); } return P2.rotateY(a + 0.4); })); this.falls = new THREE.Mesh(fg, fm); this.falls.position.set(LOW.x + fu, LAKE.y, LOW.z + fv); this.falls.renderOrder = 2; S.add(this.falls); this.fallAt = this.falls.position; this.fallH = hgt;
  }

  // ---------------------------------------------------------------- yerle göğü bağlayan ağaç
  great(S) {
    const [u, v] = SITES.agac, y0 = this.at(u, v), T = 52, B = bark('pine'), G = new THREE.Group(); G.position.set(LOW.x + u, y0, LOW.z + v); S.add(G); this.tree = G;
    const mat = new THREE.MeshStandardMaterial({ map: B.map, normalMap: B.normalMap, normalScale: new THREE.Vector2(1.5, 1.5), color: '#e9e2d2', roughness: 0.9, vertexColors: true });
    const P = [], U = [], C = [], I = [], AR = 64, RI = 58, rad = (a, t) => { const root = exp(-t * T / 4.2), n = valueNoise(sin(a) * 2.2 + 5, cos(a) * 2.2 + t * 5 + 5, 9) - 0.5; return (4.5 - 2.5 * t ** 0.8) * (1 + 0.13 * n + 0.05 * sin(a * 11 + t * 9) * (1 - t)) + root * (1.6 + 2.7 * max(0, cos(a * 3.5 + 0.6)) ** 2 + 1.2 * max(0, cos(a * 2.5 + 2)) ** 3); };
    for (let i = 0; i <= RI; i++) { const t = (i / RI) ** 1.35, cx = 1.4 * sin(t * 3.1), cz = 1.1 * sin(t * 2.3 + 0.4) - 0.43; for (let j = 0; j <= AR; j++) { const a = (j / AR) * TAU, r = rad(a % TAU, t), k = 0.6 + 0.4 * ss(t * T, 0, 5) + 0.25 * (valueNoise(sin(a) * 6 + 9, cos(a) * 6 + t * 30, 4) - 0.5); P.push(cx + sin(a) * r, t * T - 1.6, cz + cos(a) * r); U.push((j / AR) * 7, (t * T) / 4.6); C.push(k, k * 0.98, k * 0.94); if (i < RI && j < AR) { const o = i * (AR + 1) + j; I.push(o, o + 1, o + AR + 1, o + 1, o + AR + 2, o + AR + 1); } } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.setIndex(I); q.computeVertexNormals();
    const tr = new THREE.Mesh(q, mat); tr.castShadow = tr.receiveShadow = true; G.add(tr); this.radAt = (a, y) => rad(a, max(0, y / T));
    // Dallar ve kökler
    const br = [], tips = [], rnd = mulberry32(64), tube = (pts, r, seg = 10, ra = 9) => { const g2 = sweep(pts, (t) => r * (1 - 0.86 * t) * (1 + 0.5 * (1 - t) ** 8), ra, seg), n = g2.attributes.position.count, uv = new Float32Array(n * 2), c = new Float32Array(n * 3).fill(0.9); for (let i = 0; i < n; i++) { uv[i * 2] = ((i % ra) / ra) * max(1, Math.round(r * 2)); uv[i * 2 + 1] = floor(i / ra) * 0.45; } g2.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g2.setAttribute('color', new THREE.BufferAttribute(c, 3)); br.push(g2); };
    for (let i = 0; i < 15; i++) { const t = 0.36 + 0.6 * (i / 15), a = i * FIB + 0.7, L0 = lerp(23, 10, i / 15) * (0.85 + 0.3 * rnd()), y = t * T, up = lerp(4, 7, i / 15), D = (k, h, s = 0) => [sin(a + s) * L0 * k, y + h, cos(a + s) * L0 * k]; const p3 = D(1, up * 1.1, 0.16); tube([[sin(a) * 1.2, y - 1.4, cos(a) * 1.2], D(0.28, up * 0.25), D(0.64, up * 0.62, 0.1), p3], lerp(1.15, 0.5, i / 15), 12); tips.push([p3, 1], [D(0.68, up * 0.75 + 1, 0.06), 0.9]);
      for (const s of [-1, 1]) { const e = [D(0.62, up * 0.6, 0.09)[0] + sin(a + s * 0.9) * L0 * 0.34, y + up * 0.95 + rnd() * 1.5, D(0.62, up * 0.6, 0.09)[2] + cos(a + s * 0.9) * L0 * 0.34]; tube([D(0.5, up * 0.45, 0.06), [(D(0.5, 0, 0.06)[0] + e[0]) / 2, y + up * 0.72, (D(0.5, 0, 0.06)[2] + e[2]) / 2], e], lerp(0.42, 0.2, i / 15), 6, 6); tips.push([e, 0.82]); } }
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, r1 = 9 + 5 * rnd(), pt = (r, h) => { const x = sin(a + 0.14 * sin(r)) * r, z = cos(a + 0.14 * sin(r)) * r; return [x, this.at(u + x, v + z) - y0 + h, z]; }; tube([pt(3.4, 2.6), pt(5.4, 0.85), pt(r1 * 0.75, 0.28), pt(r1, -0.45)], 0.95, 11, 8); }
    const B2 = new THREE.Mesh(mergeGeometries(br), mat); B2.castShadow = true; B2.receiveShadow = true; G.add(B2);
    const TT = treeTypes(), im = new THREE.InstancedMesh(TT.broad.lo.canopy, foliageMaterial(), tips.length), O = new THREE.Object3D(), c = new THREE.Color(); tips.forEach(([p, k], i) => { const s = (1.35 + 0.5 * rnd()) * k; O.position.set(p[0], p[1] - 4.6 * s, p[2]); O.rotation.set((rnd() - 0.5) * 0.3, rnd() * TAU, (rnd() - 0.5) * 0.3); O.scale.set(s * 1.15, s * 0.95, s * 1.15); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, c.set(['#f2d58c', '#e8c36a', '#f7e6b4', '#d9b85c'][i % 4]).multiplyScalar(1.15)); }); im.frustumCulled = false; im.castShadow = true; G.add(im);
    // Yuva: gövdeyle ilk dalın çatalında, örülmüş dallardan; içinde iki yavru (Kara Kuş'unkiler görev sahnesindedir)
    const na = 2.75, nr = 6.6, ny = 13.6, K = new Mason(0, 0, 0, 5), nest = new THREE.Group(); nest.position.set(sin(na) * nr, ny, cos(na) * nr); G.add(nest); this.nest = nest;
    for (let i = 0; i < 64; i++) { const a = rnd() * TAU, r = 2.3 + rnd() * 0.75, h = rnd() * 1.25, b = a + 0.7 + rnd() * 0.7; K.tube([[sin(a) * r, h - 0.3, cos(a) * r], [sin((a + b) / 2) * r * 1.12, h + 0.15 * rnd(), cos((a + b) / 2) * r * 1.12], [sin(b) * r, h + 0.25 * rnd(), cos(b) * r]], 0.06 + 0.07 * rnd(), i % 4 ? '#6d5a44' : '#94816a', { seg: 5, radial: 5, wear: 0.1 }); } K.lathe([[0, -0.5], [1.6, -0.42], [2.5, 0], [2.7, 0.55], [2.2, 0.6], [1.5, 0.15], [0, 0.02]], '#5a4a3a', { seg: 18, wear: 0.2 });
    const ng = K.build({ stone: this.woodMat = rockMaterial({ kind: 'oyma', scale: 1.6, color: '#ffffff', roughness: 0.95 }) }); nest.add(ng); tube.x = 1; const lg = sweep([[sin(na) * 2.4, ny - 4.6, cos(na) * 2.4], [sin(na) * 4.6, ny - 2.4, cos(na) * 4.6], [sin(na) * 7.4, ny - 0.9, cos(na) * 7.4], [sin(na) * 10.4, ny + 0.3, cos(na) * 10.4]], (t) => 1.15 - 0.75 * t, 9, 12), ln = lg.attributes.position.count, luv = new Float32Array(ln * 2); for (let i = 0; i < ln; i++) { luv[i * 2] = ((i % 9) / 9) * 2; luv[i * 2 + 1] = floor(i / 9) * 0.45; } lg.setAttribute('uv', new THREE.BufferAttribute(luv, 2)); lg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ln * 3).fill(0.9), 3)); const lm = new THREE.Mesh(lg, mat); lm.castShadow = true; G.add(lm);
  }

  // ---------------------------------------------------------------- korular
  free(u, v, r) { for (const [x, z, R] of Object.values(SITES)) if (hypot(u - x, v - z) < R + r) return false; return hypot(u - LAKE.x, v - LAKE.z) > LAKE.r + 1.5 + r && roadAt(u, v) < 0.05 && hypot(u, v) < 82; }
  trees(S) {
    const g = this.game, rnd = mulberry32(2024), TT = treeTypes(), L0 = { birch: [], dead: [] }, O = new THREE.Object3D(), GROVE = [[-22, 58, 9], [24, 60, 8], [54, 32, 9], [66, -4, 8], [-24, 30, 9], [18, 32, 8], [-72, -6, 7], [-26, -4, 8], [10, -34, 9], [30, -58, 8], [-58, 48, 8], [66, -46, 8], [-62, -46, 7]];
    for (const [x, z, R] of GROVE) for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k++) { const a = rnd() * TAU, r = R * Math.sqrt(rnd()), u = x + sin(a) * r, v = z + cos(a) * r; if (!this.free(u, v, 1.4) || hypot(u - 8, v + 50) < 17 || [...L0.birch, ...L0.dead].some((q) => hypot(q.u - u, q.v - v) < 2.7)) continue; const kind = rnd() < 0.14 ? 'dead' : 'birch', s = 0.8 + rnd() * 0.55; L0[kind].push({ u, v, s, a: rnd() * TAU, t: (rnd() - 0.5) * 0.08, c: i }); g.world.addCollider(LOW.x + u, LOW.z + v, 0.32 * s); break; }
    this.wood = []; const c = new THREE.Color();
    for (const [kind, list] of Object.entries(L0)) {
      const T = TT[kind], B = bark(T.bark), bm = new THREE.MeshStandardMaterial({ map: B.map, normalMap: B.normalMap, color: kind === 'dead' ? '#b9b4b0' : '#eef4f4', roughness: 0.9 }), COL = kind === 'dead' ? ['#7d7a78'] : ['#a9d8cf', '#8fc7c4', '#c4e4d2', '#7fb9bd'], mk = (geo, m, tint) => { const im = new THREE.InstancedMesh(geo, m, list.length); im.setColorAt(0, c.setScalar(1)); im.castShadow = true; im.receiveShadow = !tint; im.frustumCulled = false; S.add(im); return im; };
      this.wood.push({ list, COL, hi: [mk(T.trunk, bm), mk(T.canopy, foliageMaterial(), 1)], lo: [mk(T.lo.trunk, bm), mk(T.lo.canopy, foliageMaterial(), 1)] });
    }
    this.sortWood = (P, far) => { for (const W of this.wood) { let a = 0, b = 0; W.list.forEach((t, i) => { O.position.set(LOW.x + t.u, this.at(t.u, t.v) - 0.05, LOW.z + t.v); O.rotation.set(t.t, t.a, t.t * 0.7); O.scale.setScalar(t.s); O.updateMatrix(); const near = hypot(LOW.x + t.u - P.x, LOW.z + t.v - P.z) < far, M = near ? W.hi : W.lo, k = near ? a++ : b++; M[0].setMatrixAt(k, O.matrix); M[1].setMatrixAt(k, O.matrix); M[0].setColorAt(k, c.setScalar(0.9)); M[1].setColorAt(k, c.set(W.COL[i % W.COL.length])); }); W.hi.forEach((m) => { m.count = a; m.visible = a > 0; }); W.lo.forEach((m) => { m.count = b; m.visible = b > 0; }); for (const m of [...W.hi, ...W.lo]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } };
    g.world.addCollider(LOW.x + SITES.agac[0], LOW.z + SITES.agac[1], 6.4);
  }

  /** Köz çiçekleri, billur çalılar ve kıyı sazı. */
  plants(S) {
    const rnd = mulberry32(515), O = new THREE.Object3D(), c = new THREE.Color(), paint = (q, col, k = 1) => { const n = q.attributes.position.count, a = new Float32Array(n * 3); c.set(col).multiplyScalar(k); for (let i = 0; i < n; i++) c.toArray(a, i * 3); q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3).map((_, i) => a[i % 3]), 3)); return q; };
    const petal = [], P0 = (a, tilt) => new THREE.SphereGeometry(0.075, 6, 4).scale(0.62, 0.22, 1).translate(0, 0, 0.07).rotateX(-tilt).rotateY(a).translate(0, 0.42, 0); for (let i = 0; i < 5; i++) petal.push(paint(P0((i / 5) * TAU, 0.75), '#ff7a2e', 1.5)); petal.push(paint(new THREE.SphereGeometry(0.035, 6, 4).translate(0, 0.44, 0), '#ffe39a', 1.8), paint(new THREE.CylinderGeometry(0.007, 0.011, 0.42, 4).translate(0, 0.21, 0), '#2f5a4a'), paint(new THREE.SphereGeometry(0.09, 5, 3).scale(0.28, 0.06, 1).translate(0, 0.12, 0.07).rotateX(-0.5), '#3d7262'));
    const fg = mergeGeometries(petal); fg.computeVertexNormals(); const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }); addWind(fm, 0.07, 0.45, true); const wc = fm.onBeforeCompile; fm.onBeforeCompile = (sh) => { wc(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * smoothstep(.5, 1.2, vColor.r) * .62;'); }; fm.customProgramCacheKey = () => 'kut-koz-cicek';
    const L1 = []; for (let i = 0; i < 60 && L1.length < 330; i++) { const a = rnd() * TAU, r = 80 * Math.sqrt(rnd()), x = sin(a) * r, z = cos(a) * r, n = 4 + rnd() * 9; for (let k = 0; k < n; k++) { const b = rnd() * TAU, q = 2.6 * rnd(), u = x + sin(b) * q, v = z + cos(b) * q; if (this.grows(LOW.x + u, LOW.z + v, this.at(u, v), rnd) > 0.6) L1.push([u, v]); } }
    const fi = (this.flowers = new THREE.InstancedMesh(fg, fm, L1.length)); L1.forEach(([u, v], i) => { O.position.set(LOW.x + u, this.at(u, v) - 0.02, LOW.z + v); O.rotation.set((rnd() - 0.5) * 0.25, rnd() * TAU, (rnd() - 0.5) * 0.25); O.scale.setScalar(0.8 + rnd() * 0.7); O.updateMatrix(); fi.setMatrixAt(i, O.matrix); }); fi.frustumCulled = false; S.add(fi);
    // Billur çalı: altı yüzlü çubuklar, dibi koyu ucu ışıklı
    const CR = [[0, 0, 1.5, 0.17, 0], [0.24, 0.5, 1.0, 0.12, 0.42], [-0.2, 2.2, 1.15, 0.13, 0.36], [0.22, 4, 0.8, 0.1, 0.62], [0.3, 5.3, 0.6, 0.09, 0.8]].map(([d2, a, h, r, t]) => { const q = mergeGeometries([new THREE.CylinderGeometry(r, r * 0.92, h, 6, 1, true).translate(0, h / 2, 0).toNonIndexed(), new THREE.ConeGeometry(r, r * 1.7, 6, 1, true).translate(0, h + r * 0.85, 0).toNonIndexed()]); return q.rotateX(t).rotateY(a).translate(sin(a) * abs(d2), -0.12, cos(a) * abs(d2)); }), cg = mergeGeometries(CR); cg.deleteAttribute('uv'); cg.computeVertexNormals(); const cp = cg.attributes.position, cc = new Float32Array(cp.count * 3); for (let i = 0; i < cp.count; i++) { const k = 0.25 + 0.95 * ss(cp.getY(i), 0, 1.5); cc.fill(k, i * 3, i * 3 + 3); } cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    const cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.05, flatShading: true }); cm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float e = 1. - abs(dot(normalize(vViewPosition), normal)); totalEmissiveRadiance += vColor.rgb * vColor.rgb * (.34 + .5 * e * e); }'); }; cm.customProgramCacheKey = () => 'kut-billur-cali';
    const L2 = []; for (let i = 0; i < 400 && L2.length < 42; i++) { const a = rnd() * TAU, r = 24 + 58 * rnd(), u = sin(a) * r, v = cos(a) * r; if (this.free(u, v, 0.6) && !L2.some((q) => hypot(q[0] - u, q[1] - v) < 5)) L2.push([u, v]); } for (const [du, dv] of [[-17, 3], [15, -4], [-12, -15], [3, 17], [17, 9]]) L2.push([SITES.tuz[0] + du * 0.9, SITES.tuz[1] + dv * 0.9]);
    const ci = new THREE.InstancedMesh(cg, cm, L2.length); L2.forEach(([u, v], i) => { const s = 0.55 + rnd() * 0.95; O.position.set(LOW.x + u, this.at(u, v) - 0.05, LOW.z + v); O.rotation.set((rnd() - 0.5) * 0.35, rnd() * TAU, (rnd() - 0.5) * 0.35); O.scale.setScalar(s); O.updateMatrix(); ci.setMatrixAt(i, O.matrix); ci.setColorAt(i, c.set(i % 5 === 0 ? '#ffc877' : i % 2 ? '#7fe0ec' : '#a5f0d8')); if (s > 0.8 && hypot(u, v) < 82) this.game.world.addCollider(LOW.x + u, LOW.z + v, 0.42 * s); }); ci.castShadow = true; ci.frustumCulled = false; S.add(ci);
  }

  /** Yapılar: Kök Döö'nün otağı, demir ev, dökümlük, Töştük'ün taşı, eski devin kemikleri. */
  stones(S) {
    const w = this.game.world, K = new Mason(LOW.x, 0, LOW.z, 616), rnd = mulberry32(99), at = (u, v, ry = 0, dy = 0) => K.at(u, this.at(u, v) + dy, v, ry), wall = (u, v, r) => w.addCollider(LOW.x + u, LOW.z + v, r), GOK = '#4f7f9a', GOK2 = '#7fb0c4', TAS = '#7c8a92', KOR = '#565c66';
    // Kök Döö'nün gök demirinden otağı
    { const [u, v] = [SITES.kok[0] - 15.5, SITES.kok[1] - 6]; at(u, v, 1.15); const pr = [[7.2, -0.6], [7.2, 3.3], [7.35, 3.5], [7.3, 3.8], [6.2, 5.1], [4.3, 6.6], [2.2, 7.7], [1.2, 8.0], [1.25, 8.5], [0, 8.55]]; K.lathe(pr, GOK, { kind: 'metal', seg: 40, wear: 0.1 }); for (const [r, y, k] of [[7.3, 0.35, 0.16], [7.32, 1.9, 0.1], [7.4, 3.5, 0.2], [4.35, 6.62, 0.12], [1.35, 8.3, 0.2]]) K.add('metal', new THREE.TorusGeometry(r, k, 8, 48).rotateX(PI / 2), GOK2, { p: [0, y, 0] }); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; if (abs(atan2(sin(a), cos(a))) < 0.32) continue; K.tube([[sin(a) * 7.28, 0, cos(a) * 7.28], [sin(a) * 7.36, 3.4, cos(a) * 7.36], [sin(a) * 6.28, 5.15, cos(a) * 6.28], [sin(a) * 4.35, 6.7, cos(a) * 4.35], [sin(a) * 1.4, 8.1, cos(a) * 1.4]], 0.1, i % 2 ? GOK2 : '#3a6076', { kind: 'metal', seg: 14, radial: 6 }); }
      K.block(3, 4, 0.7, '#2b4656', { kind: 'metal', p: [0, 1.7, 7.0], b: 0.12 }).block(1.9, 3, 0.3, '#0f1a22', { kind: 'metal', p: [0, 1.4, 7.34], b: 0.04 }); for (const s of [-1, 1]) { K.tube([[s * 1.5, 3.6, 7.2], [s * 2.7, 4.6, 7.5], [s * 2.9, 6.1, 7.3], [s * 2.1, 6.9, 7.1]], (t) => 0.3 * (1 - 0.9 * t), '#cfd9de', { kind: 'metal', seg: 12, radial: 8 }); K.brazier; } wall(u, v, 7.7); }
    // Güreş meydanı: taş halka ve sekiz mavi ateş
    { const [u, v] = SITES.kok; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = 12.2; if (hypot(sin(a) * r - 6, cos(a) * r + 17.5) < 8.6) continue; at(u + sin(a) * r, v + cos(a) * r, a, 0.02).block(2.5, 0.34, 0.7, i % 3 ? TAS : '#94a2a8', { b: 0.08, wear: 0.12 }); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5, x = u + sin(a) * 13.6, z = v + cos(a) * 13.6; if (hypot(x - SITES.kok[0] + 15.5, z - SITES.kok[1] + 6) < 9 || hypot(x - SITES.kok[0] - 6, z - SITES.kok[1] + 17.5) < 9.2) continue; at(x, z).brazier(1.15, '#5ac8ff'); wall(x, z, 0.65); } }
    // Demir ev (ikinci sınama)
    { const u = SITES.kok[0] + 6, v = SITES.kok[1] - 17.5; this.ironAt = [LOW.x + u, LOW.z + v]; }
    // Dökümlük: Çoyun Kulak'ın yeri
    { const [u, v] = SITES.dokum; for (const [x, z, s, t] of [[-10.5, 3, 1.5, 1.2], [9.8, -6.5, 1.25, 1.9], [-6.5, -10.5, 1.7, 0]]) { at(u + x, v + z, rnd() * 6, t ? 0.7 : 0.34); if (!t) for (let q = 0; q < 3; q++) { const b = q * 2.094 + 0.4; K.tube([[sin(b) * 1.35 * s, 0.55 * s, cos(b) * 1.35 * s], [sin(b) * 1.62 * s, 0.1 * s, cos(b) * 1.62 * s], [sin(b) * 1.72 * s, -0.62, cos(b) * 1.72 * s]], (k) => 0.17 * s * (1 - 0.25 * k), KOR, { kind: 'metal', seg: 8, radial: 8 }); } K.base.multiply(new THREE.Matrix4().makeRotationX(t)).scale(new THREE.Vector3(s, s, s)); K.lathe([[0, 0], [1.1, 0.1], [1.75, 0.7], [1.95, 1.5], [1.8, 2.1], [1.95, 2.35], [1.8, 2.4], [1.62, 2.1], [1.72, 1.5], [1.5, 0.8], [0, 0.35]], KOR, { kind: 'metal', seg: 26, wear: 0.2 }); for (const q of [-1, 1]) K.add('metal', new THREE.TorusGeometry(0.42, 0.1, 6, 14).rotateY(PI / 2), KOR, { p: [q * 1.98, 1.7, 0] }); wall(u + x, v + z, 1.9 * s); }
      for (let i = 0; i < 16; i++) { const a = i * FIB, r = 10 + 4 * rnd(); at(u + sin(a) * r, v + cos(a) * r, rnd() * 6, -0.1).boulder(40 + (i % 4), 0.7 + rnd() * 0.9, 0.5 + rnd() * 0.6, 0.7 + rnd() * 0.7, '#3a3b42', { detail: 3 }); } for (const [x, z] of [[-4.5, 11.5], [7.5, 9.5]]) { at(u + x, v + z).brazier(1.3, '#ff7a30'); wall(u + x, v + z, 0.7); }
      at(u + 1, v - 13.4, 0).block(6.4, 1.2, 2.2, '#45454c', { b: 0.2, p: [0, 0.5, 0] }).block(5.2, 5.4, 1.5, '#4e4e56', { b: 0.3, p: [0, 3.4, -0.4] }).block(2.4, 2.1, 0.8, '#17120f', { b: 0.05, p: [0, 1.95, 0.16] }); K.at(u + 1, this.at(u + 1, v - 13.4) + 1.15, v - 13.2).brazier(1.6, '#ff8a2c', 0.1); wall(u + 1, v - 13.8, 3.2); }
    // Töştük'ün taşı ve dört yoldaşı
    { const [u, v] = SITES.obak; at(u - 5.6, v - 5.4, 0.7, -0.15).slab(1.7, 3.1, 0.5, '#8f9a9c', { top: 0.7, seed: 4 }); for (let c = 0; c < 4; c++) for (let r = 0; r < 7; r++) { const h1 = sin(c * 12.9 + r * 78.2) * 43758.5, q = h1 - Math.floor(h1), X = (c - 1.5) * 0.31, Y = 0.78 + r * 0.27, Z = 0.262 - 0.012 * abs(c - 1.5); K.block(0.035, 0.19, 0.03, '#231c14', { kind: 'dark', p: [X - 0.05, Y, Z], b: 0.004, wear: 0 }); if (q > 0.2) K.block(0.03, 0.13, 0.03, '#231c14', { kind: 'dark', p: [X + 0.01, Y + (q > 0.6 ? 0.05 : -0.04), Z], r: [0, 0, q > 0.5 ? 0.75 : -0.75], b: 0.004, wear: 0 }); if (q > 0.55) K.block(0.03, 0.16, 0.03, '#231c14', { kind: 'dark', p: [X + 0.07, Y, Z], b: 0.004, wear: 0 }); } wall(u - 5.6, v - 5.4, 0.7); for (let i = 0; i < 4; i++) { const a = 0.7 + (i - 1.5) * 0.36, x = u - 5.6 + sin(a + PI / 2) * (i - 1.5) * 1.5 - 0.8, z = v - 5.4 + cos(a + PI / 2) * (i - 1.5) * 1.5 + 1.6; at(x, z, 0.7).slab(0.42, 0.9 + 0.12 * i, 0.26, '#7a868b', { top: 0.4, seed: 5 + i }); } at(u, v).brazier(1.05, '#ffb050', 0.3); wall(u, v, 0.7); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5; at(u + sin(a) * 3.4, v + cos(a) * 3.4, a).boulder(70 + i, 0.55, 0.36, 0.5, '#6f7c82', { detail: 3 }); } }
    // Eski bir devin kaburgaları (tuz düzü)
    { const u = SITES.tuz[0] - 6, v = SITES.tuz[1] - 9; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = u + i * 1.9, k = 1 - 0.09 * abs(i - 2.6); at(x, v + s * 0.2, 0, -0.5).tube([[0, 0, 0], [0.1, 1.6 * k, s * 2.0 * k], [0.25, 3.5 * k, s * 2.2 * k], [0.4, 4.9 * k, s * 0.9 * k]], (t) => 0.26 * (1 - 0.9 * t ** 1.4) + 0.012, '#d9cfb6', { kind: 'dark', seg: 14, radial: 9, wear: 0.04 }); if (s > 0) K.add('dark', new THREE.SphereGeometry(0.46, 12, 8), '#c9bfa6', { p: [0, 0.5, -s * 0.2], s: [1.15, 0.75, 0.9], wear: 0.1 }).add('dark', new THREE.ConeGeometry(0.16, 0.8, 7), '#cfc5ac', { p: [-0.1, 0.98, -s * 0.2], r: [0, 0, 0.35], wear: 0.04 }); if (s > 0 && i % 2) wall(x + 0.1, v + 2 * k, 0.4); } at(u - 3.4, v, 1.2, 0.3).boulder(91, 1.5, 1.15, 1.3, '#d2cab6', { detail: 5 }); wall(u - 3.4, v, 1.5); }
    // Düşülen yerin toprak yığını ve dağınık kayalar
    { const [u, v] = SITES.dus; for (let i = 0; i < 18; i++) { const a = i * FIB, r = 5.5 + 4.5 * rnd(), s = 0.35 + rnd() * 0.75; at(u + sin(a) * r, v + cos(a) * r, rnd() * 6, -0.12).boulder(20 + (i % 5), s * 1.2, s * 0.8, s, i % 3 ? '#7b6f60' : '#8c8478', { detail: 4 }); if (s > 0.7) wall(u + sin(a) * r, v + cos(a) * r, s); } }
    for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = 80 * Math.sqrt(rnd()), u = sin(a) * r, v = cos(a) * r, s = 0.3 + 1.5 * rnd() ** 3; if (!this.free(u, v, 0.4)) continue; at(u, v, rnd() * 6, -0.15 * s).boulder(30 + (i % 7), s * 1.15, s * 0.85, s, i % 2 ? '#6a7880' : '#7b888c', { detail: s > 0.8 ? 5 : 3 }); if (s > 0.55) wall(u, v, s * 0.95); }
    const metal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.72, roughness: 0.42 }), stone = rockMaterial({ kind: 'kaya', scale: 2.4, moss: 0.35, mossColor: '#35645a', calm: 0.15, fine: 0.3 }), G = K.build({ stone, metal, dark: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }) }); G.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; if (o !== G.flames) o.castShadow = true; } }); S.add(G); this.metalMat = metal; this.fire = G.flames;
  }

  // ---------------------------------------------------------------- giriş ve çıkış
  enter() {
    if (this.on) return; this.build(); const g = this.game, keep = new Set([this.group, g.player.mesh, g.particles.im, g.raven?.mesh, g.story?.beam, g.story?.ring].filter(Boolean)); this.saved = [];
    for (const c of [...g.scene.children]) if (!keep.has(c) && !c.userData.hep) c.traverse((o) => { if (!o.isLight && !o.isCamera && o.layers.mask) { this.saved.push([o, o.layers.mask]); o.layers.mask = 0; } });
    this.far = g.camera.far; g.camera.far = 270; g.camera.updateProjectionMatrix(); this.oldF = under.f; under.f = (x, z) => (abs(x - LOW.x) < 114 && abs(z - LOW.z) < 114 ? lowAt(x, z) : null);
    this.group.visible = true; this.on = true; g.world.low = this; this.key = null; this.level = this.want;
  }
  /** Gözle aranan yerler (Gören'in adımı): yedi billur, düşülen yarık, tavana tünemiş demir kuş. */
  get seven() { return (this.sv ??= new THREE.Vector3(LOW.x + 1, this.ceil(1, 26) - 2.5, LOW.z + 26)); }
  get mouthUp() { const [u, v] = SITES.dus; return (this.mv ??= new THREE.Vector3(LOW.x + u, this.ceil(u, v) - 1, LOW.z + v)); }
  get perch() { return (this.pv ??= new THREE.Vector3(LOW.x + 34, this.ceil(34, -44) - 3.4, LOW.z - 44)); }
  get lakeAt() { return (this.lv ??= { x: LOW.x + LAKE.x, z: LOW.z + LAKE.z }); }
  exit() { if (!this.on) return; const g = this.game; for (const [o, m] of this.saved || []) o.layers.mask = m; this.saved = null; g.camera.far = this.far; g.camera.updateProjectionMatrix(); under.f = this.oldF || null; this.group.visible = false; this.on = false; g.world.low = null; g.world.spot = undefined; g.world.lairLight.position.copy(g.world.lairHome); }

  get F() { return this.fl ??= { cls: 'alt', ex: 1.24, light: '#ffe6b8', sky: ['#1a3a42', '#2f6066'], fog: '#2b5a60' }; }

  /** World.update'ten sonra: ışık, sis, su ve ağaçların kademesi. */
  light(dt) {
    if (!this.on) return; const g = this.game, w = g.world, s = w.sun, f = w.scene.fog, P = g.player.pos, tx = w.shadowTexel || 0.04, V = this.tmp, cam = g.camera.position;
    V.copy(this.right).multiplyScalar(Math.round(P.dot(this.right) / tx) * tx).addScaledVector(this.upv, Math.round(P.dot(this.upv) / tx) * tx).addScaledVector(this.sunV, P.dot(this.sunV)); s.target.position.copy(V); s.position.copy(V).addScaledVector(this.sunV, 160); s.target.updateMatrixWorld();
    s.color.set('#ffe2ae'); s.intensity = 2.35; w.hemi.color.set('#b2cfcb'); w.hemi.groundColor?.set('#6d7463'); w.hemi.intensity = 1.72; w.scene.environmentIntensity = 0.34; f.color.set('#2b5a60'); f.density = 0.0078; this.dome.material.color.copy(f.color).multiplyScalar(0.62);
    this.uT.value = g.time; const U = this.uW; if (this.level !== this.want) { const k = this.want - this.level, v = dt * 0.55; this.level = abs(k) < v ? this.want : this.level + Math.sign(k) * v; } U.uLv.value = this.level; if (this.uLv) this.uLv.value = this.level; this.uKz.value = max(0, 1 - this.full * 1.4); U.uFog.value.copy(f.color); U.uDen.value = f.density; this.lake.position.y = this.level; this.lake.visible = this.level > LAKE.y - LAKE.dip - 0.6;
    if (this.fire?.material.uniforms?.uT) this.fire.material.uniforms.uT.value = g.time; const S = SH.kutSun?.value; if (S) S.w = 0;
    const q = g.quality, key = `${Math.round(P.x / 4)},${Math.round(P.z / 4)},${q}`; if (key !== this.key) { this.key = key; this.sortWood(P, q === 'low' ? 0 : q === 'mid' ? 18 : 30); }
    this.meadow(cam, w.meadowDensity ?? 1); this.flowers.count = q === 'low' ? this.flowers.instanceMatrix.count >> 1 : this.flowers.instanceMatrix.count; for (const o of this.shafts) o.visible = q !== 'low';
    if ((this.mT = (this.mT || 0) - dt) <= 0 && this.level > LAKE.y - 1) { this.mT = q === 'low' ? 0.3 : 0.1; if (P.distanceTo(this.fallAt) < 70) g.particles.burst(V.set(this.fallAt.x + (Math.random() - 0.5) * 3, this.level + 0.2, this.fallAt.z + (Math.random() - 0.5) * 3).clone(), { count: 1, color: '#bfe2e6', speed: 0.8, up: 1.3, gravity: 0.2, size: 0.9, life: 1.8, spread: 0.6 }); }
  }
}
