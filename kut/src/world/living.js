import { Canopy, foliageMaterial } from './foliage.js';
import { fernGeo } from './wilds.js';
import * as THREE from 'three';
import { buildFalls } from './falls.js';
import { buildCliff } from './cliff.js';
import { grassTuft } from './meadow.js';
import { buildFlame } from './flame.js';
import { addWind } from './wind.js';
import dagRenk from '../assets/doku/dag-renk.webp?inline';
import dagYon from '../assets/doku/dag-yon.webp?inline';
import dagBin from '../assets/doku/dag.bin?inline';
import { SH, LIT } from './look.js';
import { heightAt } from './Terrain.js';
import { fbm, mulberry32 } from '../util/noise.js';
import { clamp, smoothstep } from '../util/math.js';
import * as M from './models.js';
import { rockTexture, rockGeo, rockMaterial } from './rock.js';

// Yaşayan dünya: Demir Kale, Gök Tapınağı, Ak Çağlayan, oba kapısı ve çadır avluları;
// gece-gündüz döngüsü, yağmur, yıldızlar ve ufuktaki sıradağ halkası.
// (Kut-Bozkir-V2 sürümünden alındı.)

// ------------------------------------------------------------ yüzey dokuları
const surfaceCache = new Map();

/**
 * Yapı yüzeyleri için 512x512 döşenebilir ayrıntı dokusu ve normal haritası (bir kez üretilir).
 * kind: 'wall' (taş örgü), 'wood' (tahta damarı), 'felt' (keçe), 'crag' (kaba kaya).
 */
export function surfaceTextures(kind) {
  if (surfaceCache.has(kind)) return surfaceCache.get(kind);
  const rng = mulberry32(6151);
  const S = 512;
  const wall = kind === 'wall', wood = kind === 'wood', felt = kind === 'felt';
  // Çok ölçekli döşenebilir gürültü
  const noise = new Float32Array(S * S);
  for (const P of [4, 8, 16, 32, 64, 128, 256, 512]) {
    const grid = Float32Array.from({ length: P * P }, () => rng() - 0.5);
    const at = (x, y) => grid[(x % P) + (y % P) * P];
    for (let j = 0; j < S; j++) {
      const fy = (j * P) / S, iy = fy | 0, ty = fy - iy;
      for (let i = 0; i < S; i++) {
        const fx = (i * P) / S, ix = fx | 0, tx = fx - ix;
        noise[j * S + i] += ((1 - ty) * (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) + ty * (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx)) * 0.15;
      }
    }
  }
  const color = new Uint8ClampedArray(S * S * 4);
  const height = new Float32Array(S * S);
  const stoneTone = Array.from({ length: 128 }, () => rng() * 0.35);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, n = noise[k], grain = rng() - 0.5;
    let v = 0.79 + n * 1.3 + grain * 0.11, hgt = n * 0.28;
    if (wall) {
      // Şaşırtmalı taş sıraları: her taşın kendi tonu, kenarlarda harç
      const row = j >> 6, col = Math.floor((i + (row % 2) * 64) / 128);
      const u = (i + (row % 2) * 64) % 128, w = j % 64;
      const edge = Math.min(u, 127 - u, w, 63 - w) + n * 13 + grain * 2;
      const s = THREE.MathUtils.smoothstep(edge, 0, 6);
      v = (0.45 + stoneTone[row * 4 + (col % 4)] + n + grain * 0.14) * (0.51 + 0.49 * s) + (w < 6 ? 0.07 : 0);
      hgt = s * 0.3 + n * 0.21;
    } else if (wood) {
      v = 0.72 + 0.18 * Math.sin(i * 0.73631 + n * 9 + 2 * Math.sin(j * 0.02454)) + 0.6 * n + grain * 0.08;
      if (i % 64 < 3) v *= 0.45; // tahta aralıkları
      hgt = v * 0.27;
    } else if (felt) {
      v = 0.86 + n * 0.35 + grain * 0.12 + ((i + j) % 2) * 0.07;
      hgt = n * 0.16 + grain * 0.07;
    } else {
      const strata = Math.sin(j * 0.07363 + i * 0.02454 + n * 6);
      v += 0.09 * strata - 0.18 * Math.abs(strata) ** 16;
      hgt += strata * 0.04;
    }
    color.set([255 * v, 255 * v, 255 * v, 255], 4 * k);
    height[k] = hgt;
  }
  const normal = new Uint8ClampedArray(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, h = height[k];
    const dx = (h - height[j * S + ((i + 1) % S)]) * 4, dy = (h - height[((j + 1) % S) * S + i]) * 4;
    const l = 127 / Math.hypot(dx, dy, 1);
    normal.set([128 + dx * l, 128 + dy * l, 128 + l, 255], 4 * k);
  }
  const tex = (data) => {
    const t = new THREE.DataTexture(new Uint8Array(data.buffer), S, S);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const out = { map: tex(color), normalMap: tex(normal), normalScale: new THREE.Vector2(0.66, 0.66) };
  surfaceCache.set(kind, out);
  return out;
}

/** Malzemeye yüzey dokusu ekler; birleştirmede (mergeStatics) geometriye uv yansıtılır. */
export function applySurface(material, kind) {
  Object.assign(material, surfaceTextures(kind));
  material.userData.projection = kind;
  return material;
}

/** Üç düzlemli uv: her üçgen baktığı eksene göre dünya ölçüsünde doku alır (uv'siz geometriler için). */
export function projectUV(geo, kind) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  const scale = kind === 'wood' ? 2.9 : kind === 'wall' ? 5.2 : kind === 'felt' ? 1.85 : 7;
  for (let i = 0; i < p.count; i += 3) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    for (let k = i; k < i + 3; k++) {
      uv[k * 2] = (ax > az ? p.getZ(k) : p.getX(k)) / scale;
      uv[k * 2 + 1] = (ay > Math.max(ax, az) ? (ax > az ? p.getX(k) : p.getZ(k)) : p.getY(k)) / scale;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ------------------------------------------------------------- uzak dağlar
/**
 * Dünyanın çevresinde karlı sıradağ (V56): biçimi su aşındırması benzetimiyle, rengi ve ışık yönü önceden işlenerek
 * üretildi (`tools/agac-uretim/dag.py`, `boya.py`). Halka 8 dilimdir, görüş dışındakiler çizilmez; düşük ve orta
 * kalitede her dilim dörtte bir üçgenle çizilir (dönen işlev ile seçilir). Piksel başına iki doku okuması.
 */
function buildMountainRing(scene) {
  const SEG = 960, ROWS = 30, PARTS = 8, R0 = 288, R1 = 460, TAU = Math.PI * 2;
  const bin = atob(dagBin.slice(dagBin.indexOf(',') + 1)), pos = [], uv = [], nor = [];
  const h = (s, r) => { const k = (r * SEG + (s % SEG)) * 2; return ((bin.charCodeAt(k) | (bin.charCodeAt(k + 1) << 8)) << 16 >> 16) / 128; };
  for (let s = 0; s <= SEG; s++) for (let r = 0; r <= ROWS; r++) {
    const a = (s * TAU) / SEG, d = R0 + (r / ROWS) * (R1 - R0);
    pos.push(Math.cos(a) * d, h(s, r), Math.sin(a) * d); uv.push(s / SEG, r / ROWS); nor.push(0, 1, 0);
  }
  const geo = { position: new THREE.Float32BufferAttribute(pos, 3), uv: new THREE.Float32BufferAttribute(uv, 2), normal: new THREE.Float32BufferAttribute(nor, 3) };
  const V = (s, r) => s * (ROWS + 1) + r, quad = (out, s0, s1, q, r) => out.push(V(s0, q), V(s1, r), V(s1, q), V(s0, q), V(s0, r), V(s1, r));
  const L = new THREE.TextureLoader(), tex = (u, srgb) => { const t = L.load(u); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const mat = new THREE.MeshLambertMaterial({ map: tex(dagRenk, true), side: THREE.DoubleSide }), yon = { value: tex(dagYon) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.dagYon = yon;
    sh.fragmentShader = 'uniform sampler2D dagYon;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec3 dagN = texture2D(dagYon, vMapUv).xyz; diffuseColor.rgb *= dagN.z * 1.12;`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      { vec2 q = dagN.xy * 2. - 1.; normal = normalize((viewMatrix * vec4(q.x, sqrt(max(.02, 1. - dot(q, q))), q.y, 0.)).xyz); }`);
  };
  mat.customProgramCacheKey = () => 'kut-dag56';
  const per = SEG / PARTS, parts = [], tmp = new THREE.Vector3();
  for (let p = 0; p < PARTS; p++) {
    const full = [], half = [], box = new THREE.Box3(), g = new THREE.BufferGeometry();
    for (let s = p * per; s < (p + 1) * per; s++) for (let r = 0; r < ROWS; r++) quad(full, s, s + 1, r, r + 1);
    for (let s = p * per; s < (p + 1) * per; s += 2) for (let r = 0; r < ROWS; r += 2) quad(half, s, s + 2, r, r + 2);
    for (const i of full) box.expandByPoint(tmp.fromBufferAttribute(geo.position, i));
    for (const k in geo) g.setAttribute(k, geo[k]);
    const fa = new THREE.Uint32BufferAttribute(full, 1), ha = new THREE.Uint32BufferAttribute(half, 1);
    g.setIndex(fa); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const dag = new THREE.Mesh(g, mat); dag.name = 'dag'; scene.add(dag); parts.push([g, fa, ha]);
  }
  return (lowRes) => { for (const [g, fa, ha] of parts) g.setIndex(lowRes ? ha : fa); };
}

// ------------------------------------------------- gece-gündüz ve hava durumu
/**
 * Gökyüzü gölgelendiricisine gece (ay, yıldız rengi) ve fırtına karartması ekler; yıldızlar,
 * yağmur çizgileri ve ateşten kıvılcımlar kurar. Dönen fonksiyon her karede (zaman, kamera konumu)
 * ile çağrılır: güneşi döndürür, ışıkları, sisi ve gökyüzünü günün saatine ve havaya göre ayarlar.
 * Gün 8 dakika sürer; world.daylight (0 gece .. 1 gündüz) ve world.weather güncellenir.
 */
/** Ay'ın yüzü (V60): kenarı koyulan yuvarlak, yaşlı ovaların lekeleri ve söylencedeki kişi (çalısına ve kara kazanına tutunmuş
 *  Yelbeğen). uAy.x büyüdükçe diş diş bir gölge yüzü örter; bütünüyle örtülünce kor gibi kızıl kalır. */
const MOON = `
  float ayH(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float ayN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ayH(i), ayH(i + vec2(1., 0.)), f.x), mix(ayH(i + vec2(0., 1.)), ayH(i + 1.), f.x), f.y); }
  float ayB(vec2 q, vec2 c, vec2 r, float k) { return smoothstep(1., k, length((q - c) / r)); }
  vec3 ayYuzu(vec3 d, vec3 L, vec3 bg) {
    vec3 cR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), cF = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float dl = dot(L, cF), dd = dot(d, cF); if (dl < .05 || dd < .05) return bg; // kenarda yumurtaya dönmesin: yuvarlak, ekran düzleminde çizilir
    vec3 df = d / dd - L / dl; vec2 q = vec2(dot(df, cR), dot(df, cU)) / .05; float l = length(q), w = fwidth(l) + .004;
    float disk = smoothstep(1. + w, 1. - w, l); if (disk <= 0.) return bg;
    vec2 e = q + .05 * vec2(ayN(q * 7.), ayN(q * 7. + 9.)) - .025;
    // gövde, yedi baş, elindeki çalı, yanındaki kazan
    float m = max(ayB(e, vec2(-.08, -.2), vec2(.3, .36), .55), ayB(e, vec2(-.1, .12), vec2(.2, .2), .4));
    for (int i = 0; i < 7; i++) { float a = -1.15 + .38 * float(i); m = max(m, ayB(e, vec2(-.1 + .4 * sin(a), .14 + .4 * cos(a)), vec2(.085, .1), .3)); }
    m = max(m, .9 * ayB(e, vec2(.5, .1), vec2(.24, .32), .2) * smoothstep(.3, .62, ayN(e * 15.))); m = max(m, ayB(e, vec2(.27, -.12), vec2(.2, .05), .3)); m = max(m, ayB(e, vec2(-.55, -.42), vec2(.17, .14), .5));
    float n = ayN(q * 3.1 + 4.) * .6 + ayN(q * 8.3) * .28 + ayN(q * 21.) * .16, krater = smoothstep(.72, .86, ayN(q * 11. + 3.));
    vec3 c = vec3(1.5, 1.72, 1.98) * (.78 + .34 * n + .12 * krater) * (1. - .46 * m) * (1. - .42 * l * l * l);
    // ısırık: sağ üstten gelen, kenarı diş izli gölge
    float x = uAy.x; vec2 bc = normalize(vec2(.86, .5)) * mix(2.42, .0, x); vec2 b = q - bc; float th = atan(b.y, b.x), R = 1.34 + (.05 + .085 * ayH(vec2(floor(th * 3.5014), 3.))) * abs(sin(th * 11.)) + .03 * ayN(vec2(th * 6., 2.)) + .012 * sin(uAy.w * 2. + th * 5.), y = smoothstep(R + .05, R - .05, length(b)) * step(.001, x);
    vec3 kor = vec3(.105, .013, .005) * (.45 + .9 * n) * (1. - .4 * m) * mix(1., .5, l * l) * uAy.y + vec3(.006, .006, .016);
    float rim = smoothstep(.16, .0, abs(length(b) - R)) * step(.001, x) * (1. - smoothstep(.96, 1., x)) * (.35 + 1.1 * ayN(vec2(th * 2.6, 5. + uAy.w * .15)));
    c = mix(c, kor + vec3(.62, .13, .03) * uAy.y * x * x * smoothstep(.62, 1., l) * (.15 + 1.1 * ayN(vec2(atan(q.y, q.x) * 2.2, 8.)) * (.5 + .6 * n)), y) + vec3(.95, .26, .07) * rim * .3 * uAy.y;
    return mix(bg, c, disk);
  }
`;

function dayCycle(world, rng) {
  const sm = world.sky.material, u = sm.uniforms;
  u.dayLight = { value: 1 };
  u.storm = { value: 0 };
  u.bolt = { value: 0 };
  u.golden = { value: 0 };
  u.uAy = world.moonU = { value: new THREE.Vector4(0, 0, 1, 0) }; // V60: yutulan pay, kızıllık, hale, yüzdeki kıpırtı
  sm.fragmentShader = 'uniform float dayLight, storm, bolt, golden; uniform vec4 uAy;\n' + MOON + sm.fragmentShader.replace('cloudColor *= max( dayFactor, 0.03 );', `cloudColor *= max( dayFactor, 0.03 );
        cloudColor = mix(vec3(dot(cloudColor, vec3(.3, .55, .15))) * vec3(1.16, 1.14, 1.12), cloudColor, golden); // V56: öğlen bulutu beyaz, altın saatte renkli`).replace('gl_FragColor = vec4( texColor * uSkyScale, 1.0 );', `
    vec3 night = mix(vec3(.045, .082, .154), vec3(.002, .004, .023), smoothstep(-.04, .56, direction.y));
    night = mix(night, mix(vec3(.205, .062, .030), vec3(.016, .007, .014), smoothstep(-.06, .5, direction.y)), smoothstep(.45, 1., uAy.x) * uAy.y * .92); // V60: bütün tutulmada ufuk bakıra çalar
    float moon = max(0., cosTheta); // ay, ışığın geldiği yerde
    night += mix(vec3(.51, .75, 1.), vec3(.9, .3, .16), uAy.y * uAy.x) * .19 * pow(moon, 85.) * uAy.z * (1. - .8 * uAy.x);
    if (moon > .9972) night = ayYuzu(direction, normalize(vSunDirection), night); // V60: yüzü, lekeleri ve ısırığı olan Ay
    // Ufukta sıcak, tepede serin gök; güneşin çevresinde parlak hale (V12)
    vec3 skyFinal = mix(night, texColor * uSkyScale * mix(mix(vec3(1.08, .98, .88), vec3(1.46, .86, .53), golden), vec3(.72, .91, 1.04), smoothstep(.015, .38, direction.y)) + vec3(1.5, .68, .22) * pow(max(cosTheta, 0.), 54.), dayLight);
    // V23: ufukta havanın kalınlığı (gündüz pus ve güneş yönünde sıcak parıltı)
    float air = 1. - smoothstep(.025, .46, direction.y);
    float glow = pow(max(0., cosTheta), 8.);
    skyFinal += dayLight * air * (vec3(.11, .126, .145) + vec3(.24, .122, .048) * glow);
    // Adım 33: altın saat. Ufukta geniş turuncu-pembe kuşak, güneş yönünde daha derin; tepeye doğru morumsu mavi
    float low = 1. - smoothstep(-.02, .42, direction.y), side = .35 + .65 * pow(max(0., .5 + .5 * cosTheta), 2.);
    skyFinal = mix(skyFinal, skyFinal * vec3(1.02, .86, .92) + vec3(.62, .27, .1) * low * low * side + vec3(.2, .09, .13) * low * (1. - low) + vec3(.05, .055, .085) * (1. - low), golden);
    // Fırtına göğü: ufka doğru açılan ağır kurşuni bulut
    gl_FragColor = vec4(mix(min(skyFinal, vec3(4., 3.2, 2.1)), mix(vec3(.06, .075, .1), vec3(.2, .235, .27), low) * (.12 + .88 * dayLight), storm * .92) + bolt * vec3(.34, .42, .6) * (.35 + air), 1.);
  `);
  sm.needsUpdate = true; // çevre haritası bu göğü daha önce çizmişti: söylenmezse eski gölgelendirici (kısılmamış güneş) kullanılmaya devam eder
  const stars = [], rain = [];
  for (let i = 0; i < 1050; i++) {
    const a = rng() * 6.283, y = rng(), r = Math.sqrt(1 - y * y);
    stars.push(424 * r * Math.cos(a), 424 * y, 424 * r * Math.sin(a));
  }
  // V56: damlalar gölgelendiricide düşer (işlemciye iş yok); yakındaki uzun ve belirgin, uzaktaki kısa ve soluk
  const rainK = [], rr = mulberry32(550); for (let i = 0; i < 1650; i++) rng(); // eski sıradaki sayılar harcanır: dünyanın geri kalanı değişmez
  for (let i = 0; i < 1500; i++) {
    const a = rr() * 6.283, r = 1.2 + 17 * Math.sqrt(rr()), x = r * Math.cos(a), z = r * Math.sin(a), y = rr() * 16, v = 0.8 + rr() * 0.45, len = 0.34 + 0.4 * rr();
    for (const e of [0, 1]) { rain.push(x, y, z); rainK.push(e * len, v, (0.35 + 0.65 * rr()) * (1.1 - r / 24)); }
  }
  const geo = (a) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  const starPts = new THREE.Points(geo(stars), new THREE.PointsMaterial({ color: 0xd1e8ff, size: 1.55, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false }));
  starPts.material.onBeforeCompile = (sh) => { sh.uniforms.uSun = u.sunPosition; sh.vertexShader = 'varying vec3 vD;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vD = mat3(modelMatrix) * position;'); sh.fragmentShader = 'varying vec3 vD; uniform vec3 uSun;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (dot(normalize(vD), normalize(uSun)) > .9984) discard;'); }; // V60: yıldız Ay'ın önünden görünmez
  const rainLines = new THREE.LineSegments(geo(rain).setAttribute('k', new THREE.Float32BufferAttribute(rainK, 3)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color(0xbed5ed) }, kutLit: LIT },
    vertexShader: `attribute vec3 k; uniform float uT; varying float vA; void main() { vec3 p = position; p.y = mod(p.y - uT * 15. * k.y, 16.) + k.x; p.xz += vec2(-.24, -.1) * (p.y - 8.); vA = k.z * (k.x > 0. ? .15 : 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'uniform float uA; uniform vec3 uC, kutLit; varying float vA; void main() { gl_FragColor = linearToOutputTexel(vec4(uC * (.35 + .65 * kutLit), uA * vA)); }' }));
  const embers = new THREE.Points(geo(new Float32Array(135)), new THREE.PointsMaterial({ size: 0.067, color: 0xffac46, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  // Yıldız ve kıvılcımlar yumuşak, yuvarlak nokta (V12)
  const dotCv = document.createElement('canvas');
  dotCv.width = dotCv.height = 64;
  const dc = dotCv.getContext('2d'), dg = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  dg.addColorStop(0, '#fff'); dg.addColorStop(0.25, '#ffffffe0'); dg.addColorStop(0.54, '#ffffff52'); dg.addColorStop(1, '#ffffff00');
  dc.fillStyle = dg;
  dc.fillRect(0, 0, 64, 64);
  embers.material.map = new THREE.CanvasTexture(dotCv);
  starPts.material.map = embers.material.map;
  starPts.material.size = 2.24;
  embers.position.copy(world.firePos);
  embers.frustumCulled = false;
  rainLines.frustumCulled = false;
  world.scene.add(starPts, rainLines, embers);
  const bakirGok = new THREE.Color(0xc4705a), bakirYer = new THREE.Color(0x4a2620), bakirAy = new THREE.Color(0xff7a4c), bakirSis = new THREE.Color(0x40201c), noon = new THREE.Color(0xffdcb0), dusk = new THREE.Color(0xff8a3e), moonCol = new THREE.Color(0x86b0ff);
  const goldFog = new THREE.Color(0xe2a26c), goldSky = new THREE.Color(0xb7a2c6), grassUp = new THREE.Color(0x857a52), nightUp = new THREE.Color(0x2a3350), stormSun = new THREE.Color(0xc9d6e4), hazeDay = new THREE.Color(0xf2d2a4), hazeGold = new THREE.Color(0xff9a4a);
  let wet = 0;
  const skyDay = new THREE.Color(0x9db7cc), stormFog = new THREE.Color(0x849aaf), up = new THREE.Vector3(0, 1, 0);
  // Gökkuşağı: fırtına dağılırken güneşin karşısında belirir
  const BOW = [0x8a5cff, 0x3f7bff, 0x35c7d8, 0x5fd06a, 0xf0dd55, 0xf09a3c, 0xe5483c], bowGeo = new THREE.RingGeometry(250, 282, 72, BOW.length - 1, 0, Math.PI), bc = [], bcol = new THREE.Color();
  for (let r = 0; r < BOW.length; r++) for (let i = 0; i <= 72; i++) { bcol.set(BOW[r]).multiplyScalar(r === 0 || r === BOW.length - 1 ? 0.25 : 1); bc.push(bcol.r, bcol.g, bcol.b); }
  bowGeo.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
  const bow = new THREE.Mesh(bowGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true }));
  bow.frustumCulled = false; bow.visible = false;
  // Rüzgârda uçuşan yaprak ve ot kırıntıları
  const LEAF = 54, leafSeed = Array.from({ length: LEAF * 4 }, () => rng());
  const leaves = new THREE.Points(geo(new Float32Array(LEAF * 3)), new THREE.PointsMaterial({ size: 0.13, color: 0xc98a3a, map: starPts.material.map, transparent: true, opacity: 0.85, depthWrite: false }));
  leaves.frustumCulled = false;
  world.scene.add(bow, leaves);
  const haze = new THREE.Color();
  let windX = 0, bowK = 0, prevStorm = 0, boltT = 5, lastT = 0;
  world.daylight = 1; world.storm = 0; world.mist = 0;
  world.weather = 'Açık';

  return (t, camPos) => {
    const ang = (t * Math.PI) / 240 + 2.72, H = world.hour, hk = H?.k || 0, eat = u.uAy.value.x; // V60: hikâye bir süre geceyi ya da şafağı tutabilir (world.hour)
    const sunH = Math.sin(ang) * (1 - hk) + (hk ? H.h * hk : 0);
    const day = smoothstep(-0.18, 0.22, sunH);
    const storm = smoothstep(0.55, 0.93, Math.sin(t * 0.038 - 1.85));
    world.daylight = day; world.sunH = sunH;
    const golden = smoothstep(-0.2, 0.05, sunH) * (1 - smoothstep(0.2, 0.5, sunH)) * (1 - storm);
    // Sabah sisi: güneş doğarken çöker, yükselince dağılır
    const mist = smoothstep(-0.2, 0.06, sunH) * (1 - smoothstep(0.24, 0.52, sunH)) * smoothstep(0, 0.3, Math.cos(ang)) * (1 - storm);
    const dt = clamp(t - lastT, 0, 0.1); lastT = t;
    world.storm = storm; world.mist = mist;
    world.weather = storm > 0.8 ? 'Fırtına' : mist > 0.45 ? 'Sis' : storm > 0.32 ? 'Yağmur' : day < 0.28 ? 'Gece' : sunH < 0.29 ? 'Alacakaranlık' : 'Açık';
    // Güneş yayı; gölge kamerasının eksenleri de güneşle döner
    world.sunDir.set(0.8 * Math.cos(ang) * (1 - hk) + (hk ? H.x * hk : 0), (0.1 + Math.abs(sunH) * 0.61) * (1 - hk) + (hk ? H.y * hk : 0), 0.92).normalize(); u.uAy.value.w = t % 600;
    world.sunRight.crossVectors(world.sunDir, up).normalize();
    world.sunUp.crossVectors(world.sunRight, world.sunDir).normalize();
    u.sunPosition.value.copy(world.sunDir);
    u.dayLight.value = day;
    u.storm.value = storm; u.golden.value = golden;
    if (u.cloudCoverage) u.cloudCoverage.value = 0.465 + storm * 0.44;
    u.turbidity.value = 3.2 + storm * 7 + 4 * (1 - smoothstep(0, 0.33, sunH));
    if (storm > 0.7 && (boltT -= dt) <= 0) { boltT = 6 + Math.random() * 9; u.bolt.value = 1; world.struck = true; }
    world.bolt = u.bolt.value = Math.max(0, u.bolt.value - dt * 3.2);
    world.hemi.intensity = (1.3 + 0.8 * day * (1 - 0.5 * storm) + 0.1 * golden + 0.45 * (1 - day)) * (1 + (0.1 + 0.55 * (1 - day)) * storm) + 1.1 * u.bolt.value;
    if (eat > 0.01) world.hemi.intensity *= 1 - 0.3 * eat * (1 - day); // V60: yutulan ay geceyi koyultur, ama yol görünür
    const ek = smoothstep(0.4, 1, eat) * (1 - day); // V60: bakır gece
    world.hemi.color.set(0x6f97ea).lerp(bakirGok, ek * 0.72).lerp(skyDay, day).lerp(goldSky, golden * 0.6);
    world.hemi.groundColor.copy(nightUp).lerp(bakirYer, ek * 0.7).lerp(grassUp, day);
    // Ay (gece) -> kızıl (ufukta) -> altın -> öğle; fırtınada güneş bulutun arkasında, renksiz ve zayıf
    world.sun.color.copy(moonCol).lerp(bakirAy, ek).lerp(dusk, day).lerp(noon, smoothstep(0.08, 0.5, sunH)).lerp(stormSun, storm * 0.85 * day);
    world.sun.intensity = (1.25 * (1 - day) * (1 - 0.72 * eat) + 4.75 * smoothstep(-0.14, 0.26, sunH)) * (1 - (0.4 + 0.46 * day) * storm); // gece fırtınasında ay bulutun arasından sızar
    world.scene.environmentIntensity = 1.1 - 0.15 * (1 - day); // gündüz gölgeleri karanlıkta kalmasın
    world.scene.fog.color.set(0x1b2a45).lerp(bakirSis, ek * 0.85).lerp(skyDay, day).lerp(goldFog, golden * 0.62).lerp(stormFog, storm * 0.6 * day).multiplyScalar(1 - (0.1 + 0.4 * day) * storm);
    // Güneş yönündeki pus: öğlen ölçülü (yapıları beyaza boğmaz), altın saatte derin turuncu, gecede ay ışığı
    const ks = SH.kutSun.value, kc = haze.copy(hazeDay).lerp(hazeGold, golden); ks.x = kc.r; ks.y = kc.g; ks.z = kc.b; ks.w = (0.55 + 0.45 * golden) * day * (1 - storm);
    // Yağmur yüzeyleri yavaşça ıslatır, dindikten sonra yaklaşık 40 saniyede kurur
    wet = Math.min(1, Math.max(0, wet + (storm > 0.3 ? 0.13 * storm : -0.025) * dt)); if (world.dryIn) wet = 0;
    SH.kutAir.value.x = wet; SH.kutAir.value.y = day * (1 - storm);
    world.scene.fog.density = 0.0047 + storm * 0.004 + mist * 0.0105;
    // Gökkuşağı yalnız fırtına azalırken ve gündüz
    const want = storm < prevStorm && storm > 0.02 && storm < 0.75 && day > 0.6 && sunH < 0.85 ? 1 : 0; prevStorm = storm;
    bowK += (want - bowK) * Math.min(1, dt * 0.5);
    bow.visible = bowK > 0.02;
    if (bow.visible) {
      bow.material.opacity = 0.2 * bowK;
      const hx = -world.sunDir.x, hz = -world.sunDir.z, hl = Math.hypot(hx, hz) || 1;
      bow.position.set(camPos.x + (hx / hl) * 390, camPos.y - 60, camPos.z + (hz / hl) * 390);
      bow.lookAt(camPos.x, camPos.y - 60, camPos.z);
    }
    // Yapraklar kameranın çevresinde sürüklenir; fırtınada hızlanır
    const lp = leaves.geometry.attributes.position, lv = 2.2 + storm * 7, wrap = (v, r) => ((v % r) + r) % r - r / 2;
    windX += lv * dt;
    for (let i = 0; i < LEAF; i++) {
      const s = i * 4, x = wrap(leafSeed[s] * 34 + windX * (0.7 + leafSeed[s + 3] * 0.6) - camPos.x, 34), z = wrap(leafSeed[s + 1] * 34 + windX * 0.35 - camPos.z, 34);
      lp.setXYZ(i, camPos.x + x, camPos.y - 1.6 + leafSeed[s + 2] * 4.2 + 0.5 * Math.sin(t * (1 + leafSeed[s + 3]) * 1.7 + i), camPos.z + z);
    }
    lp.needsUpdate = true;
    leaves.material.color.setHex(0xc98a3a).multiplyScalar(0.25 + 0.75 * day);
    starPts.position.copy(camPos);
    starPts.material.opacity = (1 - day) * (1 - storm); starPts.material.color.setRGB(0.64, 0.8, 1).multiplyScalar(1 + 1.1 * eat); starPts.material.size = 2.24 + 0.9 * eat; // Ay sönünce yıldızlar çıkar
    starPts.visible = starPts.material.opacity > 0.015;
    rainLines.visible = storm > 0.01;
    if (rainLines.visible) { const U = rainLines.material.uniforms; U.uA.value = (0.34 + 0.22 * day) * storm; U.uT.value = t % 3600; rainLines.position.copy(camPos); rainLines.position.y -= 7; }
    const e = embers.geometry.attributes.position;
    for (let i = 0; i < e.count; i++) {
      const k = (t * 0.51 + i * 0.618) % 1;
      e.setXYZ(i, 0.49 * Math.sin(i * 34 + t) + k * k * 0.85, 0.4 + k * 2.6, 0.41 * Math.cos(i + t * 1.5));
    }
    e.needsUpdate = true;
  };
}

// ---------------------------------------------------------------- yapılar
const WOOD = 0x633422, IRON = 0x2c414d, STONE = 0xb29e89, RED = 0x9b2721, GOLD = 0xd69d47, TEAL = 0x126575;
const CRAG = [0x74685e, 0x514c48, 0x958577, 0x584f49, 0x657743];

/** Yaşayan dünyayı kurar; her karede çağrılacak güncelleme fonksiyonunu döndürür. */
export function buildLivingWorld(world) {
  const rng = mulberry32(4312);
  const TAU = Math.PI * 2;
  const mats = new Map();
  const glow = new THREE.MeshBasicMaterial({ color: 0xffbc53 });
  const lamp = new THREE.MeshBasicMaterial({ vertexColors: true });
  /** Fener camı (V56): düz kare yerine ortası alev sıcaklığında, kenarı koyulan ışık (köşe renginde). */
  function lit(p, w, h, x, y, z, d = 0) {
    const g = d ? new THREE.BoxGeometry(w, h, d, 4, 6, 1) : new THREE.CylinderGeometry(w * 0.85, w, h, 14, 6, true), P = g.attributes.position, c = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const v = P.getY(i) / h + 0.12, u = d ? P.getX(i) / w : Math.sin(Math.atan2(P.getZ(i), P.getX(i)) * 3) * 0.16, k = Math.exp(-(u * u * 7 + v * v * 11));
      c[i * 3] = 0.62 + 2.1 * k; c[i * 3 + 1] = 0.15 + 1.25 * k * k + 0.12 * k; c[i * 3 + 2] = 0.02 + 0.5 * k * k * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return add(p, g, lamp, x, y, z);
  }

  /** Ağ ekler: renk numarası verilirse renk başına ortak malzeme (yüzey dokusuyla). */
  function add(parent, geo, colorOrMat, x, y, z) {
    if (!mats.has(colorOrMat)) mats.set(colorOrMat, colorOrMat.isMaterial ? colorOrMat : new THREE.MeshStandardMaterial({ color: colorOrMat, roughness: 0.86 }));
    const m = mats.get(colorOrMat);
    if (!m.map && m.isMeshStandardMaterial) {
      const c = colorOrMat;
      const kind = c === STONE ? 'wall' : c === WOOD ? 'wood' : c === IRON || CRAG.includes(c) ? 'crag' : c === RED || c === TEAL ? 'felt' : null;
      if (kind) applySurface(m, kind);
      if (c === GOLD) { m.metalness = 0.92; m.roughness = 0.34; }
    }
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const box = (p, c, x, y, z, w, h, d) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const cyl = (p, c, x, y, z, rt, rb, h, seg = 10) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
  const spot = (x, z, rot = 0) => world.place(new THREE.Group(), x, z, rot);

  /** Tuğ benzeri sancak: direk, tepelik, kumaş, altın süsler ve saçaklar. */
  function banner(parent, x, y, z, cloth, scale = 1) {
    const g = new THREE.Group();
    parent.add(g);
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    box(g, WOOD, 0, 0, 0, 0.12, 6, 0.12);
    cyl(g, GOLD, 0, 3.3, 0, 0, 0.2, 0.64);
    box(g, GOLD, 0, 2.65, 0, 2.3, 0.09, 0.09);
    box(g, cloth, 0, 0.8, 0.06, 1.82, 3.62, 0.055);
    for (const sx of [-1, 1]) {
      box(g, GOLD, sx * 0.8, 0.8, 0.1, 0.042, 3.62, 0.05);
      for (const sy of [-1, 1]) box(g, GOLD, sx * 0.24, 0.98 + sy * 0.37, 0.12, 0.095, 0.92, 0.054).rotation.z = sx * sy * 0.56;
    }
    for (let i = -2; i <= 2; i++) {
      const len = 0.48 - 0.09 * Math.abs(i);
      box(g, cloth, i * 0.355, -0.98 - len / 2, 0.06, 0.33, len, 0.05);
      box(g, GOLD, i * 0.355, -0.98 - len, 0.08, 0.3, 0.055, 0.05);
    }
    box(g, GOLD, 0, 0.97, 0.13, 0.12, 2.43, 0.04);
    box(g, GOLD, 0, -0.82, 0.12, 1.7, 0.055, 0.06);
    return g;
  }

  /** Kule çatısı: kat kat çatı, kirişler, saçak uçları ve tepe çubuğu. */
  function roof(parent, y, r, sides = 4) {
    for (const [dy, kTop, kBot, h, col] of [[0, 0.98, 1, 0.28, GOLD], [0.98, 0.25, 1, 1.75, IRON], [2.06, 0.05, 0.27, 0.46, GOLD]]) {
      cyl(parent, col, 0, y + dy, 0, r * kTop, r * kBot, h, sides).rotation.y = Math.PI / sides;
    }
    for (let i = 0; i < sides; i++) {
      const g = new THREE.Group();
      g.rotation.y = ((i + 0.5) * TAU) / sides;
      parent.add(g);
      const beam = box(g, GOLD, 0, y + 1, r * 0.625, 0.09, 0.105, Math.hypot(0.75 * r, 1.75));
      beam.rotation.x = Math.atan2(1.75, 0.75 * r);
      cyl(g, GOLD, 0, y + 0.26, r, 0.035, 0.14, 0.68, 6);
    }
    for (let i = 1; i < 6; i++) {
      const rr = r * (1 - (0.75 * i) / 6);
      cyl(parent, 0x152635, 0, y + 0.1 + (1.75 * i) / 6, 0, rr, rr + 0.16, 0.092, sides).rotation.y = Math.PI / sides;
    }
    cyl(parent, GOLD, 0, y + 2.8, 0, 0.02, 0.14, 1.3);
  }

  // Oba kapısı (kaleye giden yolun başı): iki direk, sancaklar, kemer ve renkli kumaş şeritler
  for (const sx of [-1, 1]) {
    const g = spot(sx * 4, -21);
    cyl(g, WOOD, 0, 3, 0, 0.22, 0.34, 6);
    for (let i = 0; i < 6; i++) cyl(g, GOLD, 0, 0.5 + i, 0, 0.34 - i * 0.02, 0.34 - i * 0.02, 0.12);
    banner(g, 0, 4.2, 0.32, RED, 1.22);
    world.addCollider(sx * 4, -21, 0.46);
    world.addCamCyl(sx * 4, -21, 0.4, heightAt(sx * 4, -21), heightAt(sx * 4, -21) + 6.3);
    box(g, WOOD, 0, 5.68, 0, 2.8, 0.24, 0.26).rotation.z = 0.23 * sx;
    lit(g, 0.24, 0.52, 0, 2, 0.52);
  }
  const arch = spot(0, -21);
  { const y = arch.position.y; world.addCamBox(-5, 5, y + 5, y + 6, -21.3, -20.7); }
  box(arch, WOOD, 0, 5.43, 0, 10, 0.46, 0.45);
  box(arch, GOLD, 0, 5.45, 0.24, 10, 0.058, 0.036);
  for (let i = -5; i <= 5; i++) box(arch, i % 2 ? RED : TEAL, i * 0.59, 5 - 0.24 * Math.cos(i * 0.36), 0, 0.27, 0.5 + 0.41 * Math.cos(i * 0.36), 0.06);

  // Çadır avluları: kafes çit, kapı, odun yığını / fıçılar, kilim
  for (const a of [0.45, 1.65, 2.75, 3.95, 5.15]) {
    const x = Math.sin(a) * 17, z = Math.cos(a) * 17;
    const yard = spot(x, z, Math.atan2(-x, -z));
    // Keçe duvarın kuşakları ve saçak halkası (V12)
    for (const y of [0.21, 0.34, 1.61, 1.89]) cyl(yard, y === 0.34 || y === 1.61 ? GOLD : RED, 0, y, 0, 3.24, 3.24, y === 0.21 ? 0.2 : 0.038, 48);
    cyl(yard, RED, 0, 2.23, 0, 2.63, 2.99, 0.166, 48);
    cyl(yard, GOLD, 0, 2.336, 0, 2.56, 2.62, 0.028, 48);
    for (let i = 0; i < 24; i++) {
      const ang = (TAU * i) / 24, seg = new THREE.Group();
      yard.add(seg);
      seg.rotation.y = ang;
      box(seg, GOLD, 0, 1.77, 3.245, 0.22, 0.22, 0.042).rotation.z = Math.PI / 4;
      if (i > 1 && i < 23) {
        for (const sx of [-1, 1]) {
          box(seg, RED, sx * 0.135, 1.14, 3.21, 0.057, 0.41, 0.06).rotation.z = sx * 0.79;
          box(seg, RED, sx * 0.135, 0.86, 3.21, 0.057, 0.41, 0.06).rotation.z = -sx * 0.79;
        }
        box(seg, GOLD, 0, 1, 3.22, 0.13, 0.13, 0.08).rotation.z = Math.PI / 4;
      }
      if (i % 3 === 0 && i !== 0) { // dayanak direkleri, kazıkları ve süs levhaları
        box(seg, WOOD, 0, 0.64, 3.24, 0.047, 1.47, 0.044);
        box(seg, WOOD, 0, 0.88, 3.59, 0.025, 2.07, 0.025).rotation.x = -0.384;
        cyl(seg, WOOD, 0, 0.09, 3.98, 0.042, 0.055, 0.41, 5);
        box(seg, RED, 0, 1.42, 3.29, 0.098, 0.36, 0.05);
        box(seg, GOLD, 0, 1.49, 3.327, 0.089, 0.089, 0.024).rotation.z = 0.785;
      }
      if (i % 2) box(seg, WOOD, 0, 2.71, 1.9, 0.052, 0.056, 3.65).rotation.x = 0.46;
    }
    for (const sx of [-1, 1]) {
      box(yard, WOOD, sx * 0.64, 0.76, 3.16, 0.12, 1.65, 0.26);
      lit(yard, 0.13, 0.29, sx * 0.84, 1.45, 3.23);
    }
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      yard.add(g);
      g.position.set(sx * 2.42, 0, 2.92);
      if (sx > 0) {
        for (let i = 0; i < 3; i++) { // fıçılar
          const b = new THREE.Group();
          g.add(b);
          b.position.set(i * 0.52, 0, 0.24 * Math.sin(i * 4));
          b.scale.setScalar(1 - 0.13 * i);
          cyl(b, WOOD, 0, 0.42, 0, 0.31, 0.34, 0.92, 12);
          for (const y of [0.12, 0.74, 0.89]) cyl(b, IRON, 0, y, 0, 0.35, 0.35, 0.057, 12);
        }
      } else {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) { // odun yığını
          const log = cyl(g, WOOD, i * 0.27 + row * 0.13, 0.11 + row * 0.22, 0, 0.135, 0.13, 1.16 + 0.12 * Math.sin(row + i), 8);
          log.rotation.x = Math.PI / 2;
        }
      }
    }
    for (let i = 0; i < 7; i++) { // kapı kanatları
      box(yard, WOOD, (i - 3) * 0.155, 0.77, 3.245, 0.14, 1.55, 0.072);
      for (const y of [0.25, 1.33]) box(yard, GOLD, (i - 3) * 0.155, y, 3.31, 0.06, 0.06, 0.055);
    }
    for (const y of [0.25, 1.33]) box(yard, IRON, 0, y, 3.29, 1.12, 0.11, 0.05);
    for (const sx of [-1, 1]) { // kapı tokmakları, fener askıları, kilim saçakları
      cyl(yard, WOOD, sx * 0.84, 1.26, 3.23, 0.16, 0.16, 0.073, 8);
      cyl(yard, WOOD, sx * 0.84, 1.64, 3.23, 0.06, 0.21, 0.13, 8);
      for (const k of [-1, 1]) box(yard, WOOD, sx * 0.84 + k * 0.092, 1.45, 3.325, 0.022, 0.36, 0.022);
      box(yard, GOLD, sx * 0.68, 0.081, 4.18, 0.034, 0.02, 2.17);
    }
    box(yard, RED, 0, 0.045, 4.2, 1.55, 0.06, 2.2); // kilim
    for (let i = 0; i < 4; i++) box(yard, GOLD, 0, 0.085, 4.84 + i * 0.1, 1.47, 0.02, 0.036);
  }

  // ------------------------------------------------------------ Demir Kale
  /** Kale kulesi: taş gövde, demir kuşaklar, ahşap mazgallar, çatı ve sancak. */
  function tower(x, z, h) {
    const g = spot(x, z);
    cyl(g, STONE, 0, h / 2 - 0.4, 0, 2.74, 3.6, h + 1, 8);
    for (let i = 1; i <= 4; i++) cyl(g, IRON, 0, (h * i) / 4, 0, 3.68 - i * 0.19, 3.68 - i * 0.19, 0.23, 8);
    for (let i = 0; i < 8; i++) {
      const s = new THREE.Group();
      s.rotation.y = ((i + 0.5) * TAU) / 8;
      g.add(s);
      box(s, IRON, 0, h * 0.61, 2.97, 0.21, 1.14, 0.23);
      box(s, WOOD, 1.1, h + 1.23, 2.79, 0.18, 2.8, 0.19);
      box(s, GOLD, 0, h + 2.18, 2.8, 2.47, 0.08, 0.08);
      for (const sx of [-1, 1]) {
        box(s, WOOD, sx * 0.56, h - 0.18, 2.98, 0.21, 1.31, 0.39).rotation.x = 0.46;
        box(s, WOOD, sx * 0.31, h + 1.32, 2.81, 0.15, 1.54, 0.15);
      }
      box(s, WOOD, 0, h + 0.2, 3, 0.28, 1, 0.42);
    }
    cyl(g, WOOD, 0, h + 1.3, 0, 3, 3, 2.6, 8);
    for (let i = 0; i < 8; i++) { // ışıklı pencereler
      const a = ((i + 0.5) * TAU) / 8;
      lit(g, 0.38, 1.15, Math.sin(a) * 2.8, h + 1.3, Math.cos(a) * 2.8, 0.1).rotation.y = a;
    }
    roof(g, h + 2.6, 4.3, 8);
    banner(g, 0, h - 2, 3.34, RED, 1.3);
    world.addCollider(x, z, 3.5).camBox = true;
    world.addCamCyl(x, z, 3.75, g.position.y, g.position.y + h + 5.2);
  }
  for (const sx of [-1, 1]) {
    tower(sx * 6, -70, 10);
    tower(sx * 18, -70, 8);
    tower(sx * 18, -104, 10);
    // Surlar: taş duvar, demir başlık, payandalar, mazgal dişleri
    for (const [x, z, len, alongX, alongZ] of [[sx * 12, -70, 7, 1, 0], [sx * 18, -87, 30, 0, 1], [sx * 9, -104, 18, 1, 0]]) {
      const w = spot(x, z, alongX ? 0 : Math.PI / 2);
      { // kamera engeli: gövde + payandalar (1,46) ve mazgal dişleri (7,5 m)
        const hl = len / 2 + 0.4, ht = 1.5, y = w.position.y;
        if (alongX) world.addCamBox(x - hl, x + hl, y, y + 7.6, z - ht, z + ht);
        else world.addCamBox(x - ht, x + ht, y, y + 7.6, z - hl, z + hl);
      }
      box(w, STONE, 0, 3, 0, len, 6.4, 2);
      box(w, IRON, 0, 6.12, 0, len, 0.42, 2.3);
      for (let i = 2; i < len - 1; i += 5) {
        box(w, IRON, i - len / 2, 2.65, 0, 0.81, 5.5, 2.76);
        box(w, STONE, i - len / 2, 2.53, 0, 0.62, 5.36, 2.92);
      }
      for (let i = 0.5; i < len; i += 2) {
        box(w, STONE, i - len / 2, 6.88, 0, 1.1, 1.26, 1.95);
        world.addCollider(x + alongX * (i - len / 2), z + alongZ * (i - len / 2), 1.39).camBox = true;
      }
    }
    spot(10 * sx, -83).add(M.makeYurt(true)); // avluda çadırlar
    world.addCollider(10 * sx, -83, 3.32);
  }
  // Kale kapısı
  const gate = spot(0, -70);
  { const y = gate.position.y; world.addCamBox(-5, 5, y + 5.5, y + 9.5, -71.95, -68.05); } // kapı kemeri
  box(gate, WOOD, 0, 7, 0, 10, 2.8, 3);
  box(gate, GOLD, 0, 6, 0, 10, 0.18, 3.1);
  for (let i = -2; i <= 2; i++) box(gate, RED, i * 1.46, 7, 1.54, 1.26, 1.26, 0.16).rotation.z = 0.785;
  for (const sx of [-1, 1]) {
    box(gate, WOOD, sx * 2.49, 2.93, 0, 0.43, 6.35, 3.18);
    box(gate, WOOD, sx * 2, 5.01, 0, 0.49, 2.42, 3.02).rotation.z = sx * 0.72;
    for (let i = 0; i < 5; i++) box(gate, GOLD, sx * 2.49, 0.51 + i * 1.17, 0, 0.54, 0.17, 3.29);
  }
  for (let i = -5; i <= 5; i++) cyl(gate, 0x382519, i * 0.42, 5.43, 0, 0.16, 0.01, 0.96, 5); // kafes dişleri
  box(gate, IRON, 0, 8.47, 0, 9, 0.36, 3.86);
  for (let i = -4; i <= 4; i++) box(gate, STONE, i * 0.95, 9, 0, 0.5, 0.92, 3.51);
  // Han sarayı: iki katlı, kat kat çatılı
  const keep = spot(0, -96);
  for (let i = 0; i < 2; i++) {
    const w = 8 - i * 2;
    box(keep, WOOD, 0, 3 + 7 * i, 0, w * 1.4, 6, w * 1.4);
    roof(keep, 6 + 7 * i, w + 2);
    for (let k = -2; k <= 2; k++) lit(keep, 0.52, 1.65, k * 1.6, 4 + 7 * i, w * 0.7, 0.1);
  }
  world.addCollider(0, -96, 7.5).camBox = true;
  { // saray: alt kat + geniş saçak, üst kat + çatı
    const y = keep.position.y;
    world.addCamBox(-5.7, 5.7, y, y + 6.2, -101.7, -90.3);
    world.addCamBox(-7.1, 7.1, y + 6.2, y + 8.6, -103.1, -88.9);
    world.addCamBox(-5.7, 5.7, y + 8.6, y + 15.8, -101.7, -90.3);
  }

  // ---------------------------------------------------------- Gök Tapınağı
  const SX = -132, SZ = 35;
  for (let i = 1; i < 12; i++) { // sütun halkası (giriş boşluğu bırakılır)
    const a = (i * TAU) / 12, x = SX + 10 * Math.cos(a), z = SZ + 10 * Math.sin(a);
    const col = spot(x, z, -a), h = 7 + 2 * Math.cos(a * 2);
    for (let k = 0; k < 3; k++) cyl(col, IRON, 0, 0.3 + k * 0.41, 0, 1.65 - 0.23 * k, 1.8 - 0.23 * k, 0.55, 8);
    cyl(col, STONE, 0, h / 2 + 0.5, 0, 0.82, 1.03, h - 1, 8);
    for (const y of [1.6, h - 0.65, h]) cyl(col, GOLD, 0, y, 0, 1.06, 1.06, 0.2, 8);
    cyl(col, IRON, 0, h + 0.55, 0, 0.1, 1.3, 1.13, 8);
    banner(col, -1.13, h - 2.9, 0, TEAL, 0.76).rotation.y = Math.PI / 2;
    world.addCollider(x, z, 1.58).camBox = true;
    world.addCamCyl(x, z, 1.2, col.position.y, col.position.y + h + 1.2);
  }
  const rune = new THREE.MeshBasicMaterial({ color: 0x79ffee });
  for (let i = 1; i < 12; i++) {
    const a = (i * TAU) / 12;
    const g = spot(SX + 10 * Math.cos(a), SZ + 10 * Math.sin(a), Math.PI / 2 - a);
    for (let k = 0; k < 3; k++) { // parlayan damga levhaları
      const y = 2.27 + k * 0.91;
      box(g, IRON, 0, y, 0.914, 0.64, 0.91, 0.14);
      box(g, rune, 0, y, 1.004, 0.041, 0.66, 0.03);
      for (const sx of [-1, 1]) box(g, rune, sx * 0.128, y + 0.08, 1.007, 0.045, 0.35, 0.031).rotation.z = -sx * (k === 1 ? -0.85 : 0.85);
    }
    if (i < 11) { // sütunlar arası kemer kirişleri
      const b = a + TAU / 24;
      const g2 = spot(SX + 9.67 * Math.cos(b), SZ + 9.67 * Math.sin(b), Math.PI / 2 - b);
      const y = 7 + Math.cos(2 * a) + Math.cos(2 * (a + TAU / 12));
      for (const [col, dy, h] of [[IRON, 0, 0.72], [GOLD, 0.42, 0.1], [STONE, 0.67, 0.4]]) {
        box(g2, col, 0, y + dy, 0, 5.68, h, 1.18).rotation.z = Math.atan2(2 * Math.cos(2 * a) - 2 * Math.cos(2 * (a + TAU / 12)), 5.18);
      }
    }
  }
  const altar = spot(SX, SZ);
  const shrineLight = new THREE.PointLight(0x48efff, 55, 16, 1.65);
  shrineLight.position.set(SX, 16.4, SZ);
  world.scene.add(shrineLight);
  for (let i = 0; i < 4; i++) cyl(altar, IRON, 0, 0.25 + 0.48 * i, 0, 3 - i * 0.52, 3.16 - i * 0.52, 0.51, 12);
  world.addCollider(SX, SZ, 3);
  // Süzülen gök küresi: halkalar ve dönen ışın çarkı
  const orb = new THREE.Group();
  orb.position.set(SX, 16.7, SZ);
  world.scene.add(orb);
  for (let i = 0; i < 2; i++) add(orb, new THREE.TorusGeometry(2 + i * 0.34, 0.085, 6, 44), i ? GOLD : glow, 0, 0, 0).rotation.y = Math.PI / 2;
  add(orb, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0x66efff }), 0, 0, 0).scale.y = 1.65;
  const wheel = new THREE.Group();
  orb.add(wheel);
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Group();
    wheel.add(s);
    s.rotation.x = (i * TAU) / 24;
    box(s, i % 3 ? GOLD : rune, 0, 2.18, 0, 0.13, i % 3 ? 0.15 : 0.81, 0.12);
  }
  for (let i = 0; i < 3; i++) add(altar, new THREE.TorusGeometry(3.7 + i * 0.46, 0.033, 5, 72), i === 1 ? rune : GOLD, 0, 0.09, 0).rotation.x = Math.PI / 2;

  world.mountainLod = buildMountainRing(world.scene);

  // ---------------------------------------------------------- Ak Çağlayan
  /** Çağlayan kayaları: katmanlı, ıslak ve yosunlu (üç biçim, tek malzeme). */
  const fallMat = [rockMaterial({ kind: 'kaya', scale: 4.4, moss: 0.55, wet: 0.35, color: '#827c73' })];
  for (let i = 0; i < 16 * 6 * 16; i++) rng(); // V56: eski yumru kayaların kullandığı sayılar (dünyanın geri kalanı aynı kalsın)
  const cliff = buildCliff(world, !world.game?.lowMem), vines = cliff.spots, cliffPlants = [];
  { // V56: kaya yüzlerinden sarkan sarmaşık ve çatlak eğreltisi (gerçek dal dokusu, tek çizim)
    const D = new THREE.Object3D(), tone = new THREE.Color(), V = (a, b, c) => new THREE.Vector3(a, b, c), hang = new Canopy('birch', 41), shade = { normal: (q) => V(-1, 0.55 + q.y * 0.1, q.z * 0.8).normalize(), tone: (q) => 0.8 + 0.3 * Math.min(1, -q.x) };
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.34; hang.card(V(0.1, 0.1 - (i % 2) * 0.16, a * 0.5), V(-0.55 - (i % 3) * 0.12, -1, a * 0.9), 0, 1.05 + (i % 3) * 0.35, { bend: 0.16, seg: 3, shade, face: V(-1, 0.25, 0) }); }
    // Sekilerde eğrelti ve ot, dudaklardan sarkan sarmaşık: her biri kayanın baktığı yöne döner
    for (const [geo, kind, k, tilt] of [[hang.build(), 1, 0.95, 0], [fernGeo(), 0, 0.9, 0.35]]) {
      const list = vines.filter((v) => v[3] === kind), im = new THREE.InstancedMesh(geo, foliageMaterial(), list.length); im.name = 'sarmaşık'; cliffPlants.push(im);
      list.forEach(([x, y, z, , h, nx, nz], i) => { const s = k * (0.55 + 0.6 * Math.abs(Math.sin(h * 3 + i))); D.position.set(x + nx * 0.06, y + (kind ? 0.12 : -0.05), z + nz * 0.06); D.rotation.set(0, Math.atan2(nz, -nx) + Math.sin(i * 5.7) * 0.5, tilt, 'YXZ'); D.scale.setScalar(s); D.updateMatrix(); im.setMatrixAt(i, D.matrix); im.setColorAt(i, tone.set(['#5f7438', '#4f6533', '#6f7c3e'][i % 3])); });
      im.computeBoundingSphere(); im.receiveShadow = true; world.scene.add(im);
    }
    { // Sırtın üstü çimenli: düzlüğün otu kayanın tepesine tırmanır
      const list = vines.filter((v) => v[3] === 2), gm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.95 }), im = new THREE.InstancedMesh(grassTuft(26, 91), gm, list.length); addWind(gm, 0.08, 0.5); im.name = 'sırt otu'; cliffPlants.push(im);
      list.forEach(([x, y, z, , h], i) => { D.position.set(x, y - 0.06, z); D.rotation.set(0, h, 0); D.scale.set(1.35, 0.8 + 0.5 * Math.abs(Math.sin(h)), 1.35); D.updateMatrix(); im.setMatrixAt(i, D.matrix); im.setColorAt(i, tone.set(['#6f8136', '#5d7431', '#8a8a45'][i % 3])); });
      im.computeBoundingSphere(); im.receiveShadow = true; world.scene.add(im);
    }
  }
  const streamRocks = [rockGeo(511, { detail: 4, soft: 20 }), rockGeo(512, { detail: 4, cuts: 9 }), rockGeo(513, { detail: 4, cuts: 13 })];
  for (let i = 0; i < 27; i++) { // derede dağınık taşlar
    const g = spot(145 + rng() * 13, 80 + (i % 2 ? 1 : -1) * (6 + rng() * 8));
    g.position.y = -1.5;
    const r = add(g, streamRocks[i % 3], fallMat[0], 0, 0, 0);
    r.scale.set(1.1 + rng() * 1.9, 0.9 + rng() * 1.3, 1.2 + rng() * 1.2);
    r.rotation.set((rng() - 0.5) * 0.4, rng() * 6, (rng() - 0.5) * 0.4); // V56: su kenarında yatan kaya, sivri dikilen levha değil
  }
  const falls = buildFalls(world.scene);

  // Yumuşak ışık lekesi dokusu (ateş, sis, ışık halesi)
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const cx = cv.getContext('2d'), grad = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(1, '#ffffff00');
  cx.fillStyle = grad;
  cx.fillRect(0, 0, 64, 64);
  const softTex = new THREE.CanvasTexture(cv);
  // Oba ateşi: eski koniler yerine parlak hale ve yükselen alev dilleri
  const fire = world.fires[0];
  for (const f of fire.flames) f.visible = false;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xff7222, opacity: 0.75, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  halo.scale.set(3.2, 3.2, 1);
  halo.position.set(0, 0.58, 0);
  fire.group.add(halo);
  const flame = buildFlame(fire.group);
  // Işık haleleri: tapınak küresi ve kapı fenerleri
  for (const [x, y, z, s, c] of [[SX, 16.7, SZ, 7, 0x42ecff], ...[4, -4].map((x) => [x, heightAt(x, -21) + 2, -20.43, 2, 0xff8924])]) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: c, transparent: true, opacity: 0.44, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.set(x, y, z);
    sp.scale.setScalar(s);
    world.scene.add(sp);
  }
  const sky = dayCycle(world, rng);
  return (t, camPos) => {
    // Ateş yalnız yakındayken (105 m) çizilir
    halo.visible = camPos.lengthSq() < 11025;
    flame(t, halo.visible);
    sky(t, camPos);
    wheel.rotation.x = t * 0.21;
    shrineLight.intensity = 75 + 11 * Math.sin(2 * t);
    orb.rotation.y = 0.38 * Math.sin(t);
    orb.position.y = 16.7 + 0.21 * Math.sin(1.6 * t);
    { const d = Math.hypot(camPos.x - 160, camPos.z - 80); cliff.lod(d); for (const m of cliffPlants) m.visible = d < (m.name === 'sırt otu' ? 60 : 85); }
    falls(t, camPos); // çağlayan perdesi, pus ve damlalar
  };
}
