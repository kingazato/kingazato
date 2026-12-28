import * as THREE from 'three';
import { PEEK, PEEK_TRUNK, PEEK_LEAF } from './peek.js';
import { mulberry32, valueNoise } from '../util/noise.js';
import { addWind } from './wind.js';
import yaprakImg from '../assets/doku/yaprak.webp?inline';
import kabukCam from '../assets/doku/kabuk-cam.webp?inline';
import kabukHus from '../assets/doku/kabuk-hus.webp?inline';
import kabukKuru from '../assets/doku/kabuk-kuru.webp?inline';

// ---------------------------------------------------------------------------
// Doğal ağaçlar: yaprak/iğne kartları + yumuşak iç dolgu.
// Tek doku (atlas) ve tek malzeme bütün ağaç taçlarında ve çalılarda ortaktır; böylece tür
// sayısı artsa da yeni gölgelendirici derlenmez. Kart normalleri taç merkezinden dışa bakar:
// taç, tek tek kartlar gibi değil dolgun bir hacim gibi ışık alır.
// ---------------------------------------------------------------------------

// V56: dallar artık elle çizilmiyor. Her tür gerçek 3B dal olarak kuruldu (iğne iğne, yaprak yaprak), tepeden çekildi ve
// tek atlasta toplandı (tools/agac-uretim). Atlas: 4×2 hücre; üst yarı renk, alt yarı kapsama olarak saklanır.
const W = 2048, H = 1024;
/** Hücre: sütun, satır ve dalın kökten iki yana kapladığı pay. Kök hücrenin alt ortasında, uç üstte. */
const CELL = {
  larch: [0, 0, 0.33], pine: [1, 0, 0.5], leaf: [2, 0, 0.48], birch: [3, 0, 0.33],
  twig: [0, 1, 0.5], leaf2: [1, 1, 0.36], fern: [2, 1, 0.25], leafFill: [3, 1], needleFill: [3.5, 1],
};
/** [u0, u1, vKök, vUç] (v dokuda yukarıdan aşağı artar). */
const REGION = {};
for (const [k, [c, r, hw]] of Object.entries(CELL)) {
  REGION[k] = hw === undefined ? [(c + 0.02) / 4, (c + 0.48) / 4, (r + 0.98) / 2, (r + 0.02) / 2]
    : [(c + 0.5 - hw + 0.004) / 4, (c + 0.5 + hw - 0.004) / 4, (r + 0.997) / 2, (r + 0.004) / 2];
}
/** Dal dokusunun doğal en/boy oranı: kart bundan farklı çizilirse yapraklar ezilir. */
export const spriteAspect = (k) => 2 * CELL[k][2];

const openImage = (u) => {
  const bin = atob(u.slice(u.indexOf(',') + 1)), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return createImageBitmap(new Blob([buf], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
};
const pixels = (b) => { const cv = document.createElement('canvas'); cv.width = b.width; cv.height = b.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); const d = g.getImageData(0, 0, b.width, b.height).data; b.close?.(); return d; };

const CUT = 0.42;
let atlas = null;
/** Yaprak dokuları açılınca çözülür (kaya dokularıyla aynı yol); hazır olunca true. */
export let foliageReady = Promise.resolve();
/**
 * Yaprak atlası. Küçülen düzeyler (mip) elle kurulur: her hücrede, eşiği geçen nokta payı en büyük düzeydekiyle aynı
 * tutulur. Böylece uzaktaki ağaç ne kelleşir ne de boşlukları kapanıp plastik gibi dolar.
 */
export function foliageAtlas() {
  if (atlas) return atlas;
  // Telefonda yarım boy yeter: 2 metrelik dal 5 metreden 250 noktadan az yer kaplar
  const half = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 1 : 0;
  const mips = []; for (let w = W >> half, h = H >> half; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { mips.push({ data: new Uint8Array(w * h * 4), width: w, height: h }); if (w === 1 && h === 1) break; }
  atlas = new THREE.DataTexture(mips[0].data, mips[0].width, mips[0].height, THREE.RGBAFormat);
  atlas.mipmaps = mips; atlas.generateMipmaps = false; atlas.magFilter = THREE.LinearFilter; atlas.minFilter = THREE.LinearMipmapLinearFilter; atlas.anisotropy = 4; atlas.needsUpdate = true;
  foliageReady = openImage(yaprakImg).then((b) => {
    const S = pixels(b); let w = W, h = H, src = new Uint8Array(W * H * 4);
    for (let i = 0, n = W * H, o = n * 4; i < n; i++) { const k = i * 4; src[k] = S[k]; src[k + 1] = S[k + 1]; src[k + 2] = S[k + 2]; src[k + 3] = S[o + k]; }
    const T = CUT * 255, base = [];
    /** Hücrenin eşik üstü payı ya da payı tutturan çarpan. */
    const cellOf = (d, w, h, c, r, want) => {
      const x0 = (c * w) >> 2, x1 = ((c + 1) * w) >> 2, y0 = (r * h) >> 1, y1 = ((r + 1) * h) >> 1, hist = new Uint32Array(256); let n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { hist[d[(y * w + x) * 4 + 3]]++; n++; }
      if (want === undefined) { let q = 0; for (let i = Math.ceil(T); i < 256; i++) q += hist[i]; return q / n; }
      let q = 0, i = 255; while (i > 1 && q + hist[i] < want * n) q += hist[i--];
      const k = Math.min(9, Math.max(0.6, T / (i + 0.5)));
      return [x0, x1, y0, y1, k];
    };
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) base.push(cellOf(src, W, H, c, r));
    for (let l = 0; ; l++) {
      const m = mips[l - half];
      if (m) {
        m.data.set(src);
        if (l && w >= 32) for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const [x0, x1, y0, y1, k] = cellOf(src, w, h, c, r, base[r * 4 + c] * (r === 1 && c === 0 ? 1 + l * 0.12 : 1)); /* ince dal ağı uzakta erimesin */ for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4 + 3; m.data[i] = Math.min(255, src[i] * k); } }
      }
      if (w === 1 && h === 1) break;
      const W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), d = new Uint8Array(W2 * H2 * 4), dx = w > 1 ? 4 : 0, dy = h > 1 ? w * 4 : 0;
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const o = (y * W2 + x) * 4, i = (y * (h > 1 ? 2 : 1) * w + x * (w > 1 ? 2 : 1)) * 4; for (let q = 0; q < 4; q++) d[o + q] = (src[i + q] + src[i + dx + q] + src[i + dy + q] + src[i + dx + dy + q] + 2) >> 2; }
      src = d; w = W2; h = H2;
    }
    atlas.needsUpdate = true; return true;
  }).catch((e) => { console.warn('Yaprak dokusu açılamadı', e); return false; });
  return atlas;
}

const BARK = { pine: [kabukCam, 118, 90, 72], birch: [kabukHus, 206, 198, 184], dead: [kabukKuru, 138, 122, 108] }, barks = new Map();
/** Ağaç kabuğu dokuları (renk + kabartı): yükseklik haritasından üretildi (tools/agac-uretim/kabuk.py), döşenebilir. */
export function bark(kind) {
  if (barks.has(kind)) return barks.get(kind);
  const N = 512, [img, ...avg] = BARK[kind], mk = (c, srgb) => {
    const d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const o = { map: mk(avg, true), normalMap: mk([128, 128, 255], false) };
  barks.set(kind, o);
  openImage(img).then((b) => {
    const S = pixels(b), half = N * N * 4;
    // Doku satırları alttan üste: görüntü ters çevrilir (normal haritanın yeşili de buna göre üretildi)
    for (const [t, off] of [[o.map, 0], [o.normalMap, half]]) { const D = t.image.data; for (let y = 0; y < N; y++) D.set(S.subarray(off + (N - 1 - y) * N * 4, off + (N - y) * N * 4), y * N * 4); t.needsUpdate = true; }
  }).catch((e) => console.warn('Kabuk dokusu açılamadı', e));
  return o;
}

let mat = null;
/** Bütün taçların ortak malzemesi. */
export function foliageMaterial() {
  if (mat) return mat;
  mat = new THREE.MeshLambertMaterial({ map: foliageAtlas(), vertexColors: true, side: THREE.DoubleSide, alphaTest: CUT, alphaToCoverage: true });
  addWind(mat, 0.16, 7);
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    // Rüzgârda yaprak titremesi (salınıma ek, küçük ve hızlı)
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
      transformed += normal * sin(uTime * 3.7 + dot(position, vec3(4.1, 2.3, 3.7)) + ip.x) * 0.022 * step(.3, position.y);
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader
      // Arka yüz normali ters çevrilmesin: normal zaten taç hacminden geliyor
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  throughLight(mat);
  mat.customProgramCacheKey = () => 'foliage56';
  return mat;
}

/** Yaprak malzemeleri; çoklu örnekleme yokken alphaToCoverage kapanır (Game.setQuality). */
export const LEAF_MATS = [];

/**
 * V56: kameranın dibindeki ağaç ekranı kapatmaz. Eskiden yakın kısım nokta nokta silinir, geriye havada asılı dal parçaları
 * kalırdı; şimdi görüşü kapatan ağaç gövdesi ve tacıyla BÜTÜN olarak saydamlaşır. nK: örneğin saydamlığı (0 yok, 1 tam).
 */
const NEAR_VS = `#include <project_vertex>
  nK = 1.;
  #ifdef USE_INSTANCING
  { vec2 nd = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xz - cameraPosition.xz, vd = normalize(-vec2(viewMatrix[0][2], viewMatrix[2][2]) + 1e-5); float al = dot(nd, vd), sd = abs(nd.x * vd.y - nd.y * vd.x);
    nK = min(max(max(smoothstep(2.5, 3.1, al), smoothstep(.85, 1.3, sd)), step(al, 0.)), smoothstep(2.1, 2.9, length(nd))); }
  #endif`;
/** Saydamlık çoklu örneklemede kademeli; örnekleme yoksa (telefon) eşikte açılıp kapanır: iki durumda da nokta deseni yok. */
const nearFS = (k) => `#include <alphatest_fragment>
  { float nd = length(vViewPosition), k = nK * ${k};
  #ifdef ALPHA_TO_COVERAGE
    if (k < .03) discard; diffuseColor.a *= k;
  #else
    if (k < .5) discard;
  #endif
  }`;
const nearPatch = (sh, k, leaf) => { sh.uniforms.kutPeek = PEEK; sh.vertexShader = 'varying float nK;\n' + sh.vertexShader.replace('#include <project_vertex>', NEAR_VS); sh.fragmentShader = 'varying float nK; uniform vec4 kutPeek;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', nearFS(k) + '\n' + (leaf ? PEEK_LEAF : PEEK_TRUNK)); };
export function nearFade(mat) {
  LEAF_MATS.push(mat); mat.onBeforeCompile = (sh) => nearPatch(sh, 'smoothstep(.7, 1.3, nd)');
  mat.customProgramCacheKey = () => 'kut-near56';
  return mat;
}

/** Adım 33: arkadan gelen güneş yaprağın içinden geçer (taç kenarı ışıldar, gölge yüz kapkara kalmaz). up: kart normalini göğe doğru yumuşatır. */
export function throughLight(mat, up = 0) {
  LEAF_MATS.push(mat);
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    // Tam yandan görülen dal kartı ince, ezik bir şerit gibi durmasın: kenardan bakışta söner, yan durdukça koyulaşır (iç dolgu hariç)
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { float yan = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition)));
      if (vMapUv.x < .75 || vMapUv.y < .5) { diffuseColor.a *= smoothstep(.1, .44, yan); diffuseColor.rgb *= mix(.7, 1., smoothstep(.2, .65, yan)); } }`);
    nearPatch(sh, 'smoothstep(2.5, 3.6, nd)', true); // kameraya çok yakın yapraklar erir: ekranı dal kaplamaz
    if (up) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n normal = normalize(normal + (viewMatrix * vec4(0., 1., 0., 0.)).xyz * ${up.toFixed(2)});`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
      { vec3 L = directionalLights[0].direction; float thru = .16 * max(0., .35 - dot(normal, L)) + .5 * pow(max(dot(-normalize(vViewPosition), L), 0.), 5.)${up ? ' + .09' : ''};
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.05, 1.1, .6) * directionalLights[0].color * thru * .32; }
    #endif`);
  };
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

/** Taç geometrisi toplayıcısı: önce dolgu, sonra karıştırılmış kartlar (düşük kalitede sondakiler çizilmez). */
export class Canopy {
  constructor(kind, seed = 1) {
    this.kind = kind; this.fillKind = kind === 'larch' || kind === 'pine' || kind === 'fern' ? 'needleFill' : 'leafFill'; this.rnd = mulberry32(seed);
    this.p = []; this.n = []; this.uv = []; this.c = []; this.fill = []; this.cards = [];
  }

  vert(p, n, u, v, k) {
    this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(u, v);
    // Işık alan üst yapraklar hafif sarıya, gölgedekiler maviye çalar
    const w = THREE.MathUtils.clamp((k - 0.75) * 0.22, -0.08, 0.1);
    this.c.push(k * (1 + w), k, k * (1 - w));
    return this.p.length / 3 - 1;
  }

  /** Yumuşak iç dolgu topağı. */
  blob(c, r, { sy = 0.85, detail = 1, shade, jit = 0.16 } = {}) {
    const g = new THREE.IcosahedronGeometry(1, detail), q = g.attributes.position;
    const key = new Map(), [u0, u1, v0, v1] = REGION[this.fillKind];
    const ids = [];
    for (let i = 0; i < q.count; i++) {
      const d = V(q.getX(i), q.getY(i), q.getZ(i)).normalize();
      const id = `${d.x.toFixed(3)},${d.y.toFixed(3)},${d.z.toFixed(3)}`;
      if (!key.has(id)) {
        const n = valueNoise(d.x * 2 + c.x * 3 + 9, d.z * 2 + d.y * 2 + c.z * 3 + 9, 5) - 0.5;
        const p = V(d.x, d.y * sy, d.z).multiplyScalar(r * (1 + n * 2 * jit)).add(c);
        const u = u0 + (u1 - u0) * (0.5 + 0.48 * (d.x * 0.8 + d.z * 0.6)), v = v0 + (v1 - v0) * (0.5 + 0.48 * (d.y * 0.7 + (d.z * 0.8 - d.x * 0.6) * 0.6));
        key.set(id, this.vert(p, shade.normal(p, c, r), u, v, shade.tone(p, d) * 0.95));
      }
      ids.push(key.get(id));
    }
    this.fill.push(...ids);
  }

  /** Dönel dolgu (iğne yapraklıların koyu iç konisi): [y, r] halkaları. */
  lathe(rings, seg, shade) {
    const [u0, u1, v0, v1] = REGION[this.fillKind], base = this.p.length / 3;
    rings.forEach(([y, r], j) => {
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, p = V(Math.sin(a) * r, y, Math.cos(a) * r), t = i / seg * 2 % 1;
        this.vert(p, shade.normal(p), u0 + (u1 - u0) * (t < 0.5 ? t * 2 : 2 - t * 2), v0 + (v1 - v0) * (j / (rings.length - 1)), shade.tone(p) * 0.62);
        if (i < seg && j < rings.length - 1) { const o = base + j * (seg + 1) + i, k = o + seg + 1; this.fill.push(o, o + 1, k, o + 1, k + 1, k); }
      }
    });
  }

  /**
   * Kart: `at` noktasından `dir` yönüne uzanır; `roll` kendi ekseninde döndürür, `bend` ucunu eğer.
   * seg=2 yakın, seg=1 uzak görünüş için. w 0 ise dal dokusunun doğal oranı kullanılır.
   */
  card(at, dir, w, h, { roll = 0, bend = 0, seg = 2, face = null, keep = false, kind = this.kind, shade }) {
    const [u0, u1, vk, vt] = REGION[kind]; w ||= h * spriteAspect(kind);
    const y = dir.clone().normalize();
    const x = V(0, 0, 0).crossVectors(face || (Math.abs(y.y) > 0.95 ? V(1, 0, 0) : UP), y).normalize().applyAxisAngle(y, roll);
    const ids = [], flip = this.rnd() < 0.5;
    for (let j = 0; j <= seg; j++) {
      const t = j / seg;
      for (const s of [-0.5, 0.5]) {
        const p = at.clone().addScaledVector(y, h * t).addScaledVector(x, w * s);
        p.y -= bend * t * t * h;
        ids.push(this.vert(p, shade.normal(p, at), (s < 0) !== flip ? u0 : u1, vk + (vt - vk) * t, shade.tone(p) * (0.72 + 0.34 * t)));
      }
    }
    const tri = [];
    for (let j = 0; j < seg; j++) { const o = j * 2; tri.push(ids[o], ids[o + 1], ids[o + 3], ids[o], ids[o + 3], ids[o + 2]); }
    // keep: kabuk kartları her kalitede çizilir (dolgu bölümünün parçası)
    if (keep) this.fill.push(...tri); else this.cards.push(tri);
  }

  build() {
    const c = this.cards, r = this.rnd;
    for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex([...this.fill, ...c.flat()]);
    g.userData.fill = this.fill.length;
    g.userData.kind = this.kind;
    return g;
  }
}

/** Tek dal öbeği (birim boy, kökü 0'da, +y'ye uzanır): birbirine dik iki kart. Örneklenerek çizilen korularda kullanılır. */
export function sprigGeo(kinds = ['leaf', 'leaf2'], bend = 0.14) {
  const c = new Canopy(kinds[0], 3), shade = { normal: (p) => V(p.x * 0.5, 0.3, 1).normalize(), tone: () => 1 };
  kinds.forEach((kind, i) => { const y = V(0, 1, 0), n = i ? V(1, 0, 0.25).normalize() : V(0, 0, 1); shade.normal = (p) => n.clone().addScaledVector(y, 0.25).addScaledVector(V(p.x, 0, 0), 0.8).normalize(); c.card(V(0, 0, 0), y, 0, 1, { kind, face: n, seg: 2, shade }); });
  const g = c.build(), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend * p.getY(i) ** 2);
  return g;
}

/** Taç hacmine göre normal ve gölge tonu üretir. */
export function crownShade(center, R, lo, hi, dark = 0.5, light = 1.25) {
  return {
    normal(p, c = center, r = R) {
      const a = p.clone().sub(center).divideScalar(R), b = p.clone().sub(c).divideScalar(r || R);
      return a.multiplyScalar(0.75).addScaledVector(b, c === center ? 0 : 0.45).addScaledVector(UP, 0.28).normalize();
    },
    tone(p) {
      const y = THREE.MathUtils.clamp((p.y - lo) / (hi - lo), 0, 1);
      const out = THREE.MathUtils.clamp(p.distanceTo(center) / R, 0, 1.1); // içerisi koyu
      return (dark + (light - dark) * y * y * (3 - 2 * y)) * (0.55 + 0.45 * out * out);
    },
  };
}

/**
 * Gövde ve dallar: eğri boyunca incelen, yumuşak normalli tüpler.
 * paths: [{ pts:[[x,y,z],...], r:[r0,r1], seg, flare }]
 */
/** Eğri gövdenin y yüksekliğindeki orta noktası: dal gerçekten gövdenin içinden çıkar (boşlukta başlamaz). */
export function onStem({ pts, steps = 8 }, y) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); let a = c.getPointAt(0);
  for (let j = 1; j <= steps; j++) { const b = c.getPointAt(j / steps); if (b.y >= y) return a.lerp(b, Math.max(0, (y - a.y) / (b.y - a.y))); a = b; } // çizilen düz parçaların üstünde
  return a;
}

export function woodGeo(paths) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const { pts, r: [r0, r1], seg = 7, steps = 4, flare = 0 } of paths) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)));
    const fr = curve.computeFrenetFrames(steps, false), len = curve.getLength(), base = pos.length / 3, circ = r0 * 6.283, U = circ > 0.6 ? Math.max(1, Math.round(circ / 0.85)) : circ / 0.85; // kabuk gerçek ölçüde: karo ~85 cm
    for (let j = 0; j <= steps; j++) {
      const t = j / steps, c = curve.getPointAt(t), r = (r0 + (r1 - r0) * t);
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        const d = V(0, 0, 0).addScaledVector(fr.normals[j], Math.cos(a)).addScaledVector(fr.binormals[j], Math.sin(a));
        // Kök kabartısı: dipte genişler ve hafif loblanır
        const f = 1 + flare * (1 - t) ** 6 * (1 + 0.45 * Math.sin(a * 3 + 1));
        pos.push(c.x + d.x * r * f, c.y + d.y * r * f, c.z + d.z * r * f);
        nor.push(d.x, d.y, d.z);
        uv.push((i / seg) * U, (len * t) / 1.15 + base * 0.137);
        if (i < seg && j < steps) { const o = base + j * (seg + 1) + i, k = o + seg + 1; idx.push(o, o + 1, k, o + 1, k + 1, k); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
