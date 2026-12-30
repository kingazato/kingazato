import * as THREE from 'three';
import { PLACES } from './Terrain.js';

/**
 * Adım 33 · Işık ve renk durumu. Günün saati, hava, bölge, mağara ve yeraltı burada tek bir "bakış"a
 * indirgenir; hem efekt zinciri (Post.js) hem düşük kalitenin doğrudan çizimi aynı değerleri kullanır.
 *
 * SH içindeki nesneler bütün hazır malzemelere paylaşılan düğme olarak girer: three düz nesneleri kopyalamadan
 * geçirdiği için burada değişen değer her malzemede birden değişir (malzeme başına iş yok).
 */
const P4 = (x, y, z, w) => ({ x, y, z, w });
export const SH = {
  /** rgb: güneş yönündeki pusun rengi, w: gücü */
  kutSun: { value: P4(0.88, 0.65, 0.37, 1) },
  /** x: yağmur ıslaklığı 0-1, y: bulut gölgesi gücü */
  kutAir: { value: P4(0, 1, 0, 0) },
  /** rgb: aydınlık yerlerin tonu, w: doygunluk */
  kutGain: { value: P4(1, 1, 1, 1) },
  /** rgb: gölgelerin tonu, w: kontrast */
  kutShade: { value: P4(1, 1, 1, 1) },
  /** V60: yere inen ışık havuzu. x, z: ortası, z: yarıçapı, w: gücü (0 kapalı). Ot, toprak ve kişiler içinde birlikte aydınlanır, dışı koyulur */
  kutPool: { value: P4(0, 0, 1, 0) },
  /** rgb: havuzun rengi, w: dışarının koyuluğu 0-1 */
  kutPoolC: { value: P4(1, 1, 1, 0) },
};
for (const k of ['basic', 'lambert', 'phong', 'standard', 'physical', 'toon', 'matcap', 'points', 'dashed', 'sprite']) if (THREE.ShaderLib[k]) Object.assign(THREE.ShaderLib[k].uniforms, SH);

/** Kendi ışığını hesaplamayan yüzeyler (sis, şelale, huzme) için ortam ışığının rengi: öğlen 1, gecede ay mavisi. */
export const LIT = { value: new THREE.Color(1, 1, 1) };
const GOLD_LIT = new THREE.Color(1.08, 0.74, 0.55), NIGHT_LIT = new THREE.Color(0.2, 0.28, 0.45);

/** V56: sis ve buğu perdeleri yüzeye değdiği yerde düz çizgiyle kesilmesin. Derinlik bir önceki karenin yarım boy gölge geçişinden okunur (Post.js); kapalıysa 1 döner. */
export const SOFT = { kutSoftT: { value: null }, kutSoftR: { value: 0 }, kutSoftM: { value: new THREE.Matrix4() } };
export const SOFT_GLSL = `uniform highp sampler2D kutSoftT; uniform float kutSoftR; uniform mat4 kutSoftM;
  float kutSoft(vec3 vp, float range) { if (kutSoftR < .5) return 1.; vec4 c = kutSoftM * vec4(vp, 1.); if (c.w < .1) return 1.; vec2 u = c.xy / c.w * .5 + .5; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 1.; vec2 q = texture2D(kutSoftT, u).zw; float d = (q.x * 255. + q.y) / 255. * 160.; return d > 155. ? 1. : smoothstep(0., 1., (d - c.w) / range); }
`;

/** Ayrık tonlama + kontrast + doygunluk; ton eşlemeden önce, doğrusal renkte. */
export const GRADE_GLSL = `vec3 kutGrade(vec3 c, vec4 gain, vec4 shade) {
  c = .18 * pow(max(c, vec3(1e-5)) / .18, vec3(shade.w));
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, gain.w);
  return max(c, 0.) * mix(shade.rgb, gain.rgb, smoothstep(.03, .5, l));
}`;
// Düşük kalitede efekt katmanı yok: aynı renk düzeltmesi malzemenin sonunda, ton eşlemeden önce yapılır.
// (Efektli kalitede sahne ara hedefe çizildiği için TONE_MAPPING tanımsızdır; iki kez uygulanmaz.)
const SC = THREE.ShaderChunk;
SC.tonemapping_fragment = `#if defined( TONE_MAPPING )
  #if defined(USE_FOG) || defined(KUT_GRADE)
    if (kutGain.x > 0.) gl_FragColor.rgb = kutGrade(gl_FragColor.rgb, kutGain, kutShade);
  #endif
  gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`;
// Yağmurda ıslanan yüzey: yukarı bakan yerler koyulaşır ve parlar (kumaş, deri, taş, ahşap, metal)
export const WET_GLSL = `
#if defined(USE_FOG) && !defined(FLAT_SHADED)
  if (kutAir.x > .01) {
    float kutWet = kutAir.x * (.35 + .65 * smoothstep(-.1, .7, (vec4(normalize(vNormal), 0.) * viewMatrix).y));
    diffuseColor.rgb *= 1. - .34 * kutWet; roughnessFactor = mix(roughnessFactor, max(.16, roughnessFactor * .42), kutWet);
  }
#endif`;
SC.roughnessmap_fragment += WET_GLSL;
// Vuruş ve haber parıltısı (V56): setFlash eksi renk verir; ışık gövdenin içini düz beyaza boyamaz, kenarlarında toplanır
SC.emissivemap_fragment += `
  if (emissive.r < 0.) { float kutF = 1. - abs(dot(normalize(vViewPosition), normal)); totalEmissiveRadiance -= emissive * (1.05 + 1.25 * kutF * kutF * kutF); }`;

// Bölge renkleri: [aydınlık tonu], [gölge tonu], doygunluk, kontrast, pozlama
// (Terrain.js bu dosyayı dolaylı olarak kullandığı için liste ilk karede kurulur)
let regions = null;
const makeRegions = () => [
  { ...PLACES.camp, r0: 24, r1: 46, gain: [1.045, 1.0, 0.935], shade: [0.99, 0.98, 1.03], sat: 1.04, con: 1, ex: 1 },
  { ...PLACES.lair, r0: 30, r1: 60, gain: [1.06, 0.985, 0.88], shade: [0.98, 0.95, 1.0], sat: 0.86, con: 1.05, ex: 0.95 },
  { ...PLACES.lake, r0: PLACES.lake.r, r1: PLACES.lake.r * 1.8, gain: [0.985, 1.01, 1.03], shade: [0.92, 1.02, 1.08], sat: 1.04, con: 1.01, ex: 1 },
  { ...PLACES.ergene, r0: 24, r1: 44, gain: [1.05, 1.0, 0.92], shade: [0.97, 0.98, 1.05], sat: 1.02, con: 1.04, ex: 1.0 }, // V58: korunaklı vadi, ocak sıcağı
  { ...PLACES.citadel, r0: 30, r1: 55, gain: [1.04, 0.995, 0.95], shade: [0.97, 0.98, 1.05], sat: 0.98, con: 1.04, ex: 0.98 },
  { ...PLACES.shrine, r0: 22, r1: 45, gain: [0.98, 1.01, 1.045], shade: [0.9, 1.0, 1.13], sat: 1.0, con: 1.02, ex: 1.02 },
  { ...PLACES.gate, r0: 22, r1: 46, gain: [1.07, 0.975, 0.9], shade: [1.05, 0.94, 0.97], sat: 0.88, con: 1.08, ex: 0.94 },
  { ...PLACES.tomb, r0: 22, r1: 46, gain: [0.95, 1.0, 1.06], shade: [0.88, 0.98, 1.16], sat: 0.74, con: 1.02, ex: 0.92 },
  { ...PLACES.court, r0: 20, r1: 42, gain: [0.97, 1.045, 0.985], shade: [0.88, 1.06, 1.0], sat: 1.02, con: 1.03, ex: 0.98 },
];

const lerp = (a, b, k) => a + (b - a) * k, ss = THREE.MathUtils.smoothstep;
const mix3 = (o, b, k) => { for (let i = 0; i < 3; i++) o[i] = lerp(o[i], b[i], k); };
const mul3 = (o, b, k) => { for (let i = 0; i < 3; i++) o[i] *= lerp(1, b[i], k); };

/** Efekt zincirinin okuduğu değerler. */
export const LOOK = { exposure: 0.92, vignette: 0.26, bloom: 0.1, bloomCut: 1.35, ao: 1, beam: 0, beamCol: new THREE.Color(1, 0.62, 0.28), golden: 0 };

let R = null; // bölge karışımı (yürürken yumuşak geçer)
/**
 * Her karede, dünya ve ışıklar güncellendikten sonra çağrılır.
 * cave: 0-1 mağara derinliği; realm: yeraltı katı ({ light, sky }) ya da null.
 */
export function updateLook(world, pos, dt, cave = 0, realm = null) {
  const day = world.daylight, storm = world.storm, h = world.sunH ?? 1, open = realm ? 0 : 1 - cave;
  const golden = (LOOK.golden = ss(h, -0.2, 0.05) * (1 - ss(h, 0.2, 0.5)) * (1 - storm) * open);
  const T = { gain: [1, 1, 1], shade: [1, 1, 1], sat: 1, con: 1, ex: 1 };
  if (open > 0) for (const q of (regions ||= makeRegions())) {
    const k = 1 - ss(Math.hypot(pos.x - q.x, pos.z - q.z), q.r0, q.r1); if (k <= 0) continue;
    mix3(T.gain, q.gain, k); mix3(T.shade, q.shade, k); T.sat = lerp(T.sat, q.sat, k); T.con = lerp(T.con, q.con, k); T.ex = lerp(T.ex, q.ex, k);
  }
  const s = R ? 1 - Math.exp(-dt * 1.3) : 1; R ||= { gain: [1, 1, 1], shade: [1, 1, 1], sat: 1, con: 1, ex: 1 };
  mix3(R.gain, T.gain, s); mix3(R.shade, T.shade, s); for (const k of ['sat', 'con', 'ex']) R[k] = lerp(R[k], T[k], s);

  LIT.value.setRGB(1, 1, 1).lerp(GOLD_LIT, golden * 0.8).lerp(NIGHT_LIT, 1 - day).multiplyScalar(1 - 0.45 * storm);

  // Saat ve hava: gündüz sıcak ışık/serin gölge; altın saatte ikisi de derinleşir; gece ay mavisi; fırtına solgun
  const gain = [1.025, 1.008, 0.975], shade = [0.9, 1.0, 1.13]; let sat = 0.95, con = 1.02, ex = 1.07;
  const gun = open;
  mix3(gain, [1.1, 0.985, 0.86], golden * 0.75); mix3(shade, [0.99, 0.95, 1.09], golden * 0.8); sat += 0.1 * golden; ex += 0.17 * golden;
  const night = (1 - day) * gun; mix3(gain, [0.95, 1.0, 1.1], night); mix3(shade, [0.84, 0.96, 1.2], night); sat -= 0.3 * night; ex += 0.5 * night;
  const ay = (world.moonU?.value.x || 0) * night, hik = (world.hour?.k || 0) * night; ex += 0.36 * ay + 0.34 * hik; con -= 0.03 * ay + 0.05 * hik; sat += 0.08 * hik; // V60.1: yutulan Ay geceyi koyultur; hikâyenin tuttuğu gecede kısık telefon ekranında yol ve düşman yine seçilsin
  const st = storm * gun; mix3(gain, [0.965, 1.0, 1.035], st); mix3(shade, [0.9, 1.0, 1.1], st); sat -= 0.17 * st; con -= 0.02 * st; ex += 0.3 * st + 0.4 * st * night; con -= 0.05 * st * night; // fırtınalı gecede düşman seçilsin
  if (cave > 0) { mix3(gain, [1.05, 1, 0.94], cave); mix3(shade, [0.86, 0.98, 1.16], cave); con = lerp(con, 1.02, cave); ex = lerp(ex, 1.1, cave); }
  if (realm) { gain[0] = 1.02; gain[1] = 1; gain[2] = 0.99; shade[0] = 0.95; shade[1] = 0.97; shade[2] = 1.06; sat = 0.93; con = 1.03; ex = 1.16; if (realm.cls) { sat = 1; ex = realm.ex ?? 1.1; } } // V57: gök katları (skythemes.js) daha açık ve canlı
  mul3(gain, R.gain, gun); mul3(shade, R.shade, gun); sat *= lerp(1, R.sat, gun); con *= lerp(1, R.con, gun); ex *= lerp(1, R.ex, gun);
  Object.assign(SH.kutGain.value, { x: gain[0], y: gain[1], z: gain[2], w: sat }); Object.assign(SH.kutShade.value, { x: shade[0], y: shade[1], z: shade[2], w: con });

  LOOK.exposure = ex; LOOK.vignette = 0.24 + 0.12 * night + 0.14 * cave + (realm ? (realm.cls ? 0.06 : 0.16) : 0);
  LOOK.bloom = 0.075 + 0.075 * night + 0.05 * cave + (realm ? 0.05 : 0); LOOK.bloomCut = lerp(1.35, 1.0, Math.max(night, cave, realm ? 0.7 : 0));
  LOOK.beam = gun * (1 - storm) * (0.16 + 0.34 * golden) * ss(day, 0.25, 0.7); LOOK.beamCol.copy(world.sun.color);
  LOOK.ao = 0.72;
}
