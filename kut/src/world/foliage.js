import * as THREE from 'three';
import { mulberry32, valueNoise } from '../util/noise.js';
import { addWind } from './wind.js';

// ---------------------------------------------------------------------------
// Doğal ağaçlar: yaprak/iğne kartları + yumuşak iç dolgu.
// Tek doku (atlas) ve tek malzeme bütün ağaç taçlarında ve çalılarda ortaktır; böylece tür
// sayısı artsa da yeni gölgelendirici derlenmez. Kart normalleri taç merkezinden dışa bakar:
// taç, tek tek kartlar gibi değil dolgun bir hacim gibi ışık alır.
// ---------------------------------------------------------------------------

const W = 1024, H = 512;
/** Atlas bölgeleri (uv): yaprak kümesi, iğneli dal ve iç dolgu için delik içermeyen şeritler. */
const REGION = {
  leaf: [0.004, 0.433], needle: [0.442, 0.871], // u aralığı; v: 0 sap, 1 uç
  leafFill: [0.89, 0.99, 0.52, 0.98], needleFill: [0.89, 0.99, 0.02, 0.48],
};

let atlas = null;
/** Gri tonlu yaprak atlası; renk köşe ve örnek renginden gelir. */
export function foliageAtlas() {
  if (atlas) return atlas;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const rnd = mulberry32(4127);
  const grey = (v) => `rgb(${v | 0},${v | 0},${v | 0})`;
  const leaf = (x, y, a, L, v) => {
    const w = L * 0.36;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = grey(v);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(w * 1.25, -L * 0.25, w, -L * 0.78, 0, -L);
    g.bezierCurveTo(-w, -L * 0.78, -w * 1.25, -L * 0.25, 0, 0);
    g.fill();
    // Yaprağın ışık alan yarısı ve orta damarı
    g.fillStyle = grey(Math.min(255, v * 1.16));
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(w * 1.25, -L * 0.25, w, -L * 0.78, 0, -L);
    g.fill();
    g.strokeStyle = grey(v * 0.72); g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.88); g.stroke();
    g.restore();
  };
  // 1) Yaprak kümesi: saptan yelpaze gibi açılan dallar, üzerlerinde arkadan öne açılan yapraklar
  const twigs = [];
  g.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const a = -1.25 + i * 0.25 + (rnd() - 0.5) * 0.14, L = 330 * (1 - 0.24 * Math.abs(a)) * (0.86 + rnd() * 0.2);
    const x1 = 223 + Math.sin(a) * L * 0.62, y1 = 500 - Math.cos(a) * L;
    twigs.push([x1, y1, a]);
    g.strokeStyle = grey(70); g.lineWidth = 5;
    g.beginPath(); g.moveTo(223, 508); g.quadraticCurveTo(223 + Math.sin(a) * L * 0.2, 500 - L * 0.45, x1, y1); g.stroke();
  }
  for (let pass = 0; pass < 3; pass++) for (const [x1, y1, a] of twigs) for (let k = 0; k < 13; k++) {
    const t = 0.24 + (k / 12) * 0.8, s = k % 2 ? 1 : -1;
    const x = 223 + (x1 - 223) * t + (rnd() - 0.5) * 34, y = 504 + (y1 - 504) * t + (rnd() - 0.5) * 30;
    if (x < 42 || x > 402 || y < 48) continue;
    leaf(x, y, a + s * (0.35 + rnd() * 0.85), 27 + rnd() * 17, 118 + pass * 38 + rnd() * 42);
  }
  // 2) İğneli dal: orta sap, yanlara açılan sürgünler, her sürgünde sık iğneler
  const cx = 672, sprig = (x0, y0, a, L, n) => {
    const dx = Math.sin(a), dy = -Math.cos(a);
    g.strokeStyle = grey(78); g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + dx * L, y0 + dy * L); g.stroke();
    for (let i = 0; i < n; i++) {
      const t = i / n, px = x0 + dx * L * t, py = y0 + dy * L * t, nl = 25 * (1 - t * 0.45);
      for (const s of [-1, 1]) {
        const b = a + s * (0.62 + rnd() * 0.3);
        g.strokeStyle = grey(120 + rnd() * 110); g.lineWidth = 3.4;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(b) * nl, py - Math.cos(b) * nl); g.stroke();
      }
    }
  };
  for (let i = 0; i < 12; i++) {
    const t = i / 12, y = 486 - t * 400, L = 176 * Math.sin(0.5 + t * 2.35) + 16;
    for (const s of [-1, 1]) sprig(cx, y + s * 12, s * (1.02 - t * 0.35), L * (0.66 + rnd() * 0.42), Math.round(L / 6.5)); // uçlar düzensiz: dal yaprak gibi durmaz
  }
  sprig(cx, 508, 0, 470, 84);
  // 3) İç dolgu şeritleri (deliksiz)
  const x0 = 0.88 * W;
  g.save(); g.beginPath(); g.rect(x0, 0, W - x0, H); g.clip();
  g.fillStyle = grey(96); g.fillRect(x0, 0, W - x0, H);
  for (let i = 0; i < 3400; i++) leaf(x0 + rnd() * (W - x0), rnd() * 262, rnd() * 6.28, 9 + rnd() * 6, 62 + rnd() * 120);
  g.fillStyle = grey(92); g.fillRect(x0, 256, W - x0, 256);
  for (let i = 0; i < 1500; i++) {
    const x = x0 + rnd() * (W - x0), y = 258 + rnd() * 262, a = rnd() * 1.6 - 0.8;
    g.strokeStyle = grey(70 + rnd() * 125); g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 24, y - Math.cos(a) * 24); g.stroke();
  }
  g.restore();
  // Saydam pikseller siyah değil yaprak grisi olsun: uzakta kenarlarda kara hale oluşmaz
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = d[i + 1] = d[i + 2] = 150; }
  atlas = new THREE.DataTexture(new Uint8Array(d.buffer), W, H, THREE.RGBAFormat);
  // DataTexture satırları üstten başlar; uv'de v yukarı artsın diye kartlar 1-v kullanır
  atlas.magFilter = THREE.LinearFilter;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.generateMipmaps = true;
  atlas.anisotropy = 2;
  atlas.needsUpdate = true;
  return atlas;
}

let mat = null;
/** Bütün taçların ortak malzemesi. */
export function foliageMaterial() {
  if (mat) return mat;
  mat = new THREE.MeshLambertMaterial({ map: foliageAtlas(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42, alphaToCoverage: true });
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
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);')
      // Uzakta küçülen dokuda yapraklar kaybolmasın: kapsama mip düzeyiyle artar
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 tx = vMapUv * vec2(${W}., ${H}.); vec2 dx = dFdx(tx), dy = dFdy(tx);
          diffuseColor.a *= 1. + max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))) * .28;
          // Tam yandan görülen kart ince bir bıçak gibi durmasın: kenardan bakışta söner (dolgu hariç)
          vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
          if (vMapUv.x < .88) diffuseColor.a *= smoothstep(.08, .34, abs(dot(fn, normalize(vViewPosition)))); }`);
  };
  throughLight(mat);
  mat.customProgramCacheKey = () => 'foliage34';
  return mat;
}

/** Yaprak malzemeleri; çoklu örnekleme yokken alphaToCoverage kapanır (Game.setQuality). */
export const LEAF_MATS = [];

/** Kameranın dibindeki gövde ekranı kapatmasın: yaklaştıkça nokta nokta silinir (yapraktaki yöntemin aynısı). */
export function nearFade(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `{ float nd = length(vViewPosition); if (nd < 3.4 && fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > (nd - 2.3) / 1.1) discard; }\n#include <alphatest_fragment>`);
  };
  mat.customProgramCacheKey = () => 'kut-near34';
  return mat;
}

/** Adım 33: arkadan gelen güneş yaprağın içinden geçer (taç kenarı ışıldar, gölge yüz kapkara kalmaz). up: kart normalini göğe doğru yumuşatır. */
export function throughLight(mat, up = 0) {
  LEAF_MATS.push(mat);
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    // Kameraya çok yakın yapraklar noktalanarak kaybolur: ekranı dal kaplamaz
    sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `{ float nd = length(vViewPosition); if (nd < 3.9 && fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > (nd - 2.7) / 1.2) discard; }\n #include <alphatest_fragment>`);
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
    this.kind = kind; this.rnd = mulberry32(seed);
    this.p = []; this.n = []; this.uv = []; this.c = []; this.fill = []; this.cards = [];
  }

  vert(p, n, u, v, k) {
    this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(u, 1 - v);
    // Işık alan üst yapraklar hafif sarıya, gölgedekiler maviye çalar
    const w = THREE.MathUtils.clamp((k - 0.75) * 0.22, -0.08, 0.1);
    this.c.push(k * (1 + w), k, k * (1 - w));
    return this.p.length / 3 - 1;
  }

  /** Yumuşak iç dolgu topağı. */
  blob(c, r, { sy = 0.85, detail = 1, shade, jit = 0.16 } = {}) {
    const g = new THREE.IcosahedronGeometry(1, detail), q = g.attributes.position;
    const key = new Map(), [u0, u1, v0, v1] = REGION[this.kind + 'Fill'];
    const ids = [];
    for (let i = 0; i < q.count; i++) {
      const d = V(q.getX(i), q.getY(i), q.getZ(i)).normalize();
      const id = `${d.x.toFixed(3)},${d.y.toFixed(3)},${d.z.toFixed(3)}`;
      if (!key.has(id)) {
        const n = valueNoise(d.x * 2 + c.x * 3 + 9, d.z * 2 + d.y * 2 + c.z * 3 + 9, 5) - 0.5;
        const p = V(d.x, d.y * sy, d.z).multiplyScalar(r * (1 + n * 2 * jit)).add(c);
        const u = u0 + (u1 - u0) * (0.5 + 0.5 * Math.sin(Math.atan2(d.z, d.x) * 1.5)), v = v0 + (v1 - v0) * (0.25 + d.y * 0.25);
        key.set(id, this.vert(p, shade.normal(p, c, r), u, v, shade.tone(p, d) * 0.95));
      }
      ids.push(key.get(id));
    }
    this.fill.push(...ids);
  }

  /** Dönel dolgu (iğne yapraklıların koyu iç konisi): [y, r] halkaları. */
  lathe(rings, seg, shade) {
    const [u0, u1, v0, v1] = REGION[this.kind + 'Fill'], base = this.p.length / 3;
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
   * seg=2 yakın, seg=1 uzak görünüş için.
   */
  card(at, dir, w, h, { roll = 0, bend = 0, seg = 2, face = null, keep = false, shade }) {
    const [u0, u1] = REGION[this.kind];
    const y = dir.clone().normalize();
    const x = V(0, 0, 0).crossVectors(face || (Math.abs(y.y) > 0.95 ? V(1, 0, 0) : UP), y).normalize().applyAxisAngle(y, roll);
    const ids = [], flip = this.rnd() < 0.5;
    for (let j = 0; j <= seg; j++) {
      const t = j / seg;
      for (const s of [-0.5, 0.5]) {
        const p = at.clone().addScaledVector(y, h * t).addScaledVector(x, w * s);
        p.y -= bend * t * t * h;
        ids.push(this.vert(p, shade.normal(p, at), (s < 0) !== flip ? u0 : u1, t, shade.tone(p) * (0.72 + 0.34 * t)));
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
export function woodGeo(paths) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const { pts, r: [r0, r1], seg = 7, steps = 4, flare = 0 } of paths) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)));
    const fr = curve.computeFrenetFrames(steps, false), len = curve.getLength(), base = pos.length / 3;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps, c = curve.getPointAt(t), r = (r0 + (r1 - r0) * t);
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        const d = V(0, 0, 0).addScaledVector(fr.normals[j], Math.cos(a)).addScaledVector(fr.binormals[j], Math.sin(a));
        // Kök kabartısı: dipte genişler ve hafif loblanır
        const f = 1 + flare * (1 - t) ** 6 * (1 + 0.45 * Math.sin(a * 3 + 1));
        pos.push(c.x + d.x * r * f, c.y + d.y * r * f, c.z + d.z * r * f);
        nor.push(d.x, d.y, d.z);
        uv.push(i / seg, (len * t) / 2.9);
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

/** Huş kabuğu: kirli beyaz zemin, yatay kara çizgiler ve budak izleri. */
export function birchBark() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 512;
  const g = cv.getContext('2d'), rnd = mulberry32(88);
  g.fillStyle = '#ece7da'; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(150,135,110,${0.05 + rnd() * 0.12})`; g.fillRect(rnd() * 128 - 20, rnd() * 512, 20 + rnd() * 60, 4 + rnd() * 26); }
  for (let i = 0; i < 74; i++) { g.fillStyle = `rgba(38,32,28,${0.45 + rnd() * 0.5})`; g.fillRect(rnd() * 128 - 8, rnd() * 512, 8 + rnd() * 34, 1.5 + rnd() * 3); }
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(30,25,22,.85)'; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 512, 9 + rnd() * 9, 4 + rnd() * 5, 0, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 2;
  return t;
}
