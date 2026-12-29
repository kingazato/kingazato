import * as THREE from 'three';
import { fbm } from '../util/noise.js';
import { smoothstep, lerp } from '../util/math.js';
import { rockTexture } from './rock.js';

/** Kuzey = -Z yönü (mini haritada yukarı). */
export const WORLD = { size: 520, radius: 226, water: -1.2 };

export const PLACES = {
  // V23: ikinci bölüm bölgeleri (batı ve kuzeybatı)
  tomb: { x: -152, z: 85, r: 20, h: 10, name: 'Sis Mezarlığı' },
  court: { x: -37, z: 153, r: 22, h: 8, name: 'Zümrüt Avlu' },
  gate: { x: -106, z: 119, r: 20, h: 9, name: 'Kül Kapısı' },
  stones: { x: -66, z: 87, r: 16, h: 7, name: 'Üç Damga' },
  citadel: { x: 0, z: -88, r: 23, h: 14, name: 'Demir Kale' },
  shrine: { x: -132, z: 35, r: 15, h: 12, name: 'Gök Tapınağı' },
  camp: { x: 0, z: 0, r: 30, h: 6, name: 'Oba' },
  hills: { x: 75, z: -60, r: 26, name: 'Kara Tepeler' },
  lake: { x: 85, z: 80, r: 40, name: 'Ak Göl' },
  balbal: { x: -85, z: 35, r: 24, name: 'Balbal Ovası' },
  falls: { x: 157, z: 80, r: 14, name: 'Ak Çağlayan' },
  lair: { x: -150, z: -140, r: 26, h: 14, name: 'Tepegöz İni' },
  ergene: { x: 134, z: -134, r: 26, h: 8, name: 'Demir Dağ' }, // V58
};

/**
 * Mağaranın iki ağzı (Adım 32): A Tepegöz ininin arkasında, B Üç Damga yakınındaki kaya tepesinde.
 * (dx, dz) içeri bakan birim yön. Ağız önündeki arazi üçgenleri kesilir, ot ve ağaç dikilmez.
 */
export const MOUTHS = [
  (() => { const L = PLACES.lair, l = Math.hypot(L.x, L.z), dx = L.x / l, dz = L.z / l; return { x: L.x + dx * 16, z: L.z + dz * 16, dx, dz }; })(),
  { x: -42.9, z: 65, dx: 0.6618, dz: -0.7497 },
];
/** Ağız eksenine göre [derinlik, yana kayma]. */
export const mouthLocal = (m, x, z) => [(x - m.x) * m.dx + (z - m.z) * m.dz, (x - m.x) * m.dz - (z - m.z) * m.dx];
/** Kayalık ve tünelin kapladığı yer: buraya ağaç, taş, ot konmaz. */
export function mouthZone(x, z, pad = 0) {
  for (let i = 0; i < 2; i++) { const [c, s] = mouthLocal(MOUTHS[i], x, z); if (c > -7 - pad && c < 13 + pad && Math.abs(s) < (c < 0 ? 5 : 11) + pad) return true; }
  return false;
}
/**
 * B ağzının açıldığı tepe: tünel yerin altında kalsın diye araziye eklenir. Dünya kurulurken kapalıdır
 * (`HILL.on`): rastgele yerleştirme dizisi değişmez, sonra her nesne hillAt kadar yükseltilir.
 */
export const HILL = { on: true };
/** Balbal Ovası'nın kurganı (V56): oyma küre değil, gerçek toprak yükselti; üstünde ot biter, çıkılabilir. */
export const KURGAN = { x: -99, z: 35, r: 10.5, h: 2.9 };
/**
 * Demir Dağ (V58): kuzeydoğuda, dört yanı kaya duvar bir vadi (Ergenekon). Obaya bakan yanından yalnız dar bir keçi yolu girer.
 * (dx, dz): vadiden dışarı, keçi yolunun yönü. Yerel eksen: c yol boyunca (0 vadinin ortası), s yana kayma.
 */
export const ERGENE = { ...PLACES.ergene, R: 26, dx: -0.70711, dz: 0.70711, out: 54, w: 2.5, notch: true };
export const ergeneLocal = (x, z) => { const px = x - ERGENE.x, pz = z - ERGENE.z; return [px * ERGENE.dx + pz * ERGENE.dz, px * ERGENE.dz - pz * ERGENE.dx]; };
/** Yerel eksenden dünyaya. */
export const ergeneWorld = (c, s) => [ERGENE.x + c * ERGENE.dx + s * ERGENE.dz, ERGENE.z + c * ERGENE.dz - s * ERGENE.dx];
/** Keçi yolunun orta çizgisi (kıvrılır: içerisi ağızdan görünmez) ve vadinin kıyısı. */
export const goatPath = (c) => 4.6 * Math.sin((c - 25) * 0.21) * smoothstep(24, 31, c);
/** Yolun eğikliği: yan uzaklık bununla bölünür ki kıvrımda geçit daralmasın. */
export const goatLean = (c) => Math.hypot(1, 0.966 * Math.cos((c - 25) * 0.21) * smoothstep(24, 31, c));
export const ergeneRim = (a) => ERGENE.R * (1 + 0.075 * Math.sin(a * 3 + 0.6) + 0.045 * Math.sin(a * 5 + 2.2) + 0.02 * Math.sin(a * 9));
/** Vadinin çiğnenmiş yeri, 0-1: ağızdan örse giden yol, yurtlara ayrılan kollar, ocakların önündeki meydan, ateşin ve ağılın çevresi. Ot buna göre seyrelir. */
export const YURTS = [[7, 17.5], [-4, 18.6], [5, -18.2]], VALLEY_FIRE = [5.2, 11.2], PEN = [-5.4, -18.6, 3.7];
const TRACKS = [[25, 0, 14, 1.3, 1.5], [14, 1.3, 3, -0.6, 1.4], [3, -0.6, -9, 0, 1.7], [14, 1.3, 7, 14.2, 0.9], [2, -0.4, -2.6, 15.2, 0.9], [8, 0.4, 4.4, -14.8, 0.9], [-7, 0, -5, -14.6, 0.7]];
export function ergeneWorn(x, z) {
  const [c, s] = ergeneLocal(x, z); if (c > 27 || c * c + s * s > 900) return 0;
  const n = fbm(x * 0.32, z * 0.32, 2, 53) - 0.5; let k = smoothstep(11.5, 6.5, Math.hypot((c + 18.5) * 1.15, s) + n * 5);
  for (const [a, b, e, f, w] of TRACKS) { const u = e - a, v = f - b, t = Math.min(1, Math.max(0, ((c - a) * u + (s - b) * v) / (u * u + v * v))); k = Math.max(k, 0.92 * smoothstep(w + 0.9, w * 0.4, Math.hypot(c - a - u * t, s - b - v * t) + n * 1.5)); }
  for (const [a, b] of YURTS) k = Math.max(k, 0.8 * smoothstep(5, 3.3, Math.hypot(c - a, s - b) + n));
  k = Math.max(k, smoothstep(4.1, 2.7, Math.hypot(c - VALLEY_FIRE[0], s - VALLEY_FIRE[1]) + n)); return Math.max(k, 0.7 * smoothstep(PEN[2] + 0.6, PEN[2] - 1, Math.hypot(c - PEN[0], s - PEN[1]) + n));
}
/** Vadinin zemini: h doğal yükseklik. Dağın kütlesi, içindeki düz taban ve yarık. */
function ergeneAt(x, z, h) {
  const px = x - ERGENE.x, pz = z - ERGENE.z, q = px * px + pz * pz; if (q > 4096) return h;
  const d = Math.sqrt(q), [c, s] = ergeneLocal(x, z), rim = ergeneRim(Math.atan2(s, c)), base = h;
  const top = ERGENE.h + 16 + 11 * (fbm(x * 0.05 + 3, z * 0.05, 3, 29) - 0.5) + 9 * smoothstep(0, -30, c) * smoothstep(28, 6, Math.abs(s)); // arkada, demirin yattığı doruk
  h = lerp(h, Math.max(h, top), smoothstep(60, 35, d + 5 * (fbm(x * 0.06, z * 0.06 + 8, 2, 31) - 0.5)));
  const floor = ERGENE.h + 1.3 * (fbm(x * 0.07, z * 0.07, 2, 37) - 0.5) + 0.7 * smoothstep(12, 25, d);
  h = lerp(h, floor, smoothstep(rim + 10, rim + 3.4, d));
  if (ERGENE.notch && c < -20 && c > -41) h = lerp(h, floor, smoothstep(-40.5, -37.5, c) * smoothstep(8.2, 5.6, Math.abs(s))); // demir yüzün ardındaki tünel (üstünü duvarın sırtı örter)
  if (c > 20 && c < 66) { const m = Math.abs(s - goatPath(c)) / goatLean(c), y = lerp(floor, base, smoothstep(30, 56, c)) + 0.35 * Math.sin(c * 0.55); h = lerp(h, y, smoothstep(ERGENE.w + 10.5, ERGENE.w + 4.6, m) * smoothstep(20, 24, c)); }
  return h;
}
const ergeneNear = (x, z) => x > 70 && z < -70;
export const inErgene = (x, z, pad = 0) => (x - ERGENE.x) ** 2 + (z - ERGENE.z) ** 2 < (58 + pad) ** 2;
export function hillAt(x, z) {
  if (ergeneNear(x, z)) { const on = HILL.on; HILL.on = false; const h = heightAt(x, z); HILL.on = on; return ergeneAt(x, z, h) - h; }
  { const dx = x - KURGAN.x, dz = z - KURGAN.z, q = dx * dx + dz * dz; if (q < 156) { const d = Math.sqrt(q) * (1 + 0.1 * Math.sin(Math.atan2(dz, dx) * 3 + 1)); return KURGAN.h * smoothstep(KURGAN.r, 2.2, d) * (0.9 + 0.2 * fbm(x * 0.3, z * 0.3, 2, 23)) - 0.28 * smoothstep(9.3, 10.4, d) * smoothstep(12.4, 11, d); } }
  if (x < -72 || x > 6 || z < 4 || z > 74) return 0;
  const m = MOUTHS[1], c = (x - m.x) * m.dx + (z - m.z) * m.dz;
  if (c < 0.4) return 0;
  const s = (x - m.x) * m.dz - (z - m.z) * m.dx;
  // sırtın ekseni: (14,-1) → (31,20)
  const t = Math.min(1, Math.max(0, ((c - 14) * 17 + (s + 1) * 21) / 730)), ex = c - 14 - 17 * t, ey = s + 1 - 21 * t, d = Math.sqrt(ex * ex + ey * ey);
  if (d >= 23 - 3 * t) return 0;
  return (10.2 - 2.4 * t) * (0.86 + 0.28 * fbm(x * 0.07 + 9, z * 0.07 + 9, 2, 19)) * smoothstep(23 - 3 * t, 5, d) * smoothstep(1.8, 10, c);
}
/** Gök Sofrası (V57): altı tanrının taşlarının durduğu tepe düzlüğü. */
export const SOFRA = { x: 106, z: 26, r: 12.4 };
/** Bölüm II'nin taş döşeli meydanları ve Gök Sofrası: ot bitmez. */
export function paved(x, z) {
  for (const [p, r] of [[PLACES.gate, 11], [PLACES.tomb, 12.5], [PLACES.court, 14.5], [SOFRA, 11]]) if (Math.hypot(x - p.x, z - p.z) < r) return true;
  return false;
}
/** Oyuncu mağaradayken zemin yüksekliğini mağara verir (src/world/cave.js); f(x, z) dışarıda null döner. */
export const under = { f: null };

// Bu işlev karede yüzlerce kez çağrılır: geçici dizi üretmez, etkisi olmayan düzlükleri hesaplamadan geçer
const ROUND = [PLACES.camp, PLACES.lair], FLAT = [PLACES.citadel, PLACES.shrine, PLACES.gate, PLACES.stones, PLACES.tomb, PLACES.court];
export function heightAt(x, z) {
  if (under.f) { const y = under.f(x, z); if (y !== null) return y; }
  // Vadiler sığ, tepeler belirgin: bozkır dalgası
  let n = fbm(x * 0.006 + 50, z * 0.006 + 50, 5, 3) - 0.5;
  if (n < 0) n *= 0.5;
  let h = n * 46 + 8;
  h += (fbm(x * 0.035, z * 0.035, 2, 11) - 0.5) * 2.5;

  // Dünyanın kenarındaki sıradağlar
  const d2 = x * x + z * z;
  if (d2 > 34225) { const e = smoothstep(185, 250, Math.sqrt(d2)); h += e * e * 45 * (0.13 + 1.06 * fbm(x * 0.02, z * 0.02, 3, 7)); }

  // Oba ve Tepegöz inini düzleştir
  for (let i = 0; i < 2; i++) {
    const p = ROUND[i], dx = x - p.x, dz = z - p.z, q = dx * dx + dz * dz, R = p.r * 1.6;
    if (q < R * R) h = lerp(h, p.h + (h - p.h) * 0.08, smoothstep(R, p.r * 0.7, Math.sqrt(q)));
  }

  // Ak Göl çukuru
  const L = PLACES.lake;
  { const dx = x - L.x, dz = z - L.z, q = dx * dx + dz * dz, R = L.r * 1.3; if (q < R * R) h = lerp(h, -8, smoothstep(R, L.r * 0.35, Math.sqrt(q))); }

  // Ak Çağlayan: gölün doğusunda kıvrılan dere yatağı ve şelalenin döküldüğü kaya basamağı
  if (x > 91 && x < 186 && z > 48 && z < 112) {
    const bed = Math.abs(z - 80 - 5 * Math.sin((x - 160) * 0.107));
    const span = smoothstep(91, 109, x) * smoothstep(172, 159, x);
    h = lerp(h, -3.6, span * smoothstep(18, 4, bed));
    h = lerp(h, 15.8, smoothstep(160, 167, x) * smoothstep(186, 175, x) * smoothstep(24, 8, Math.abs(z - 80)));
  }
  // Demir Kale ve Gök Tapınağı: kare düzlükler
  for (let i = 0; i < FLAT.length; i++) {
    const p = FLAT[i], dx = Math.abs(x - p.x), dz = Math.abs(z - p.z), d = dx > dz ? dx : dz;
    if (d < p.r + 16) h = lerp(h, p.h, smoothstep(p.r + 16, p.r, d));
  }
  // Obadan kaleye çıkan yol: hafif bir sırt boyunca yükselir
  if (z < -24 && z > -75) {
    h = lerp(h, 6 + 8 * smoothstep(24, 70, -z), smoothstep(12, 3, Math.abs(x)) * smoothstep(24, 42, -z) * smoothstep(75, 60, -z));
  }
  if (HILL.on && ergeneNear(x, z)) return ergeneAt(x, z, h);
  return HILL.on ? h + hillAt(x, z) : h;
}

/** V56: ÇİZİLEN arazi yüzeyi (ağın üçgenleri). Ot buna oturur: yüksekliğe göre dikilince üçgenlerin tümsekleri otu örtüyordu. */
const DRAWN = { H: null, N: 0 };
export function surfaceAt(x, z) {
  const { H, N } = DRAWN; if (!H) return heightAt(x, z);
  const c = WORLD.size / (N - 1), u = Math.min(N - 1.001, Math.max(0, (x + WORLD.size / 2) / c)), v = Math.min(N - 1.001, Math.max(0, (z + WORLD.size / 2) / c)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i;
  return a + b < 1 ? H[k] + a * (H[k + 1] - H[k]) + b * (H[k + N] - H[k]) : H[k + N + 1] + (1 - a) * (H[k + N] - H[k + N + 1]) + (1 - b) * (H[k + 1] - H[k + N + 1]);
}

export function slopeAt(x, z) {
  const dx = heightAt(x + 1, z) - heightAt(x - 1, z);
  const dz = heightAt(x, z + 1) - heightAt(x, z - 1);
  return Math.hypot(dx, dz) / 2;
}

const C = {
  lush: new THREE.Color('#7f9842'),
  lushDark: new THREE.Color('#5a7632'),
  moist: new THREE.Color('#4f6e30'),
  olive: new THREE.Color('#8d9049'),
  dry: new THREE.Color('#bba463'),
  dryPale: new THREE.Color('#cbb98c'),
  soil: new THREE.Color('#8a7253'),
  rock: new THREE.Color('#857d70'),
  rockDark: new THREE.Color('#686259'),
  snow: new THREE.Color('#eef0ee'),
  sand: new THREE.Color('#cdbb8e'),
  wetSand: new THREE.Color('#857560'),
  mud: new THREE.Color('#5d5440'),
  dirt: new THREE.Color('#9c8458'),
  lair: new THREE.Color('#4e4339'),
  iron: new THREE.Color('#4b4643'), rust: new THREE.Color('#7d4a30'),
};

/** Bir dünya noktasının zemin rengi (arazi, çim ve mini harita ortak kullanır). */
export function groundColor(x, z, h, slope, out = new THREE.Color()) {
  // Taban: iki ölçekte yeşil tonları (küçük lekeler + geniş bölgeler)
  out.copy(C.lushDark).lerp(C.lush, fbm(x * 0.05, z * 0.05, 2, 21));
  out.lerp(C.olive, smoothstep(0.42, 0.72, fbm(x * 0.008 + 3, z * 0.008 - 7, 3, 61)) * 0.55);
  // Kuru bozkır yamaları (çim de aynı gürültüyü kullanır)
  const dry = smoothstep(0.5, 0.76, fbm(x * 0.012, z * 0.012, 3, 33));
  out.lerp(C.dry, dry * 0.75);
  out.lerp(C.dryPale, dry * smoothstep(0.55, 0.8, fbm(x * 0.06 + 9, z * 0.06, 2, 13)) * 0.45);
  // Yükseklerde daha solgun, seyrek ot
  out.lerp(C.dryPale, smoothstep(16, 30, h) * 0.35);
  // Açık toprak lekeleri
  out.lerp(C.soil, smoothstep(0.66, 0.8, fbm(x * 0.09 + 11, z * 0.09 - 4, 2, 77)) * 0.5);
  // Göl çevresi daha nemli ve koyu yeşil
  const dl = Math.hypot(x - PLACES.lake.x, z - PLACES.lake.z);
  out.lerp(C.moist, smoothstep(PLACES.lake.r * 1.9, PLACES.lake.r * 1.15, dl) * (1 - dry) * 0.55);
  // Kıyı: kuru kum -> ıslak kum -> su altında çamur (yumuşak geçiş)
  const w = WORLD.water;
  out.lerp(C.sand, smoothstep(w + 1.9, w + 0.7, h) * 0.85);
  out.lerp(C.wetSand, smoothstep(w + 0.7, w + 0.05, h));
  out.lerp(C.mud, smoothstep(w - 0.2, w - 2.5, h));
  // Eğim: önce toprak, sonra kaya. Göl çanağının yamaçları otlu kalsın (çıplak toprak değil)
  const bank = smoothstep(PLACES.lake.r * 1.5, PLACES.lake.r * 1.0, dl) * smoothstep(w + 0.8, w + 2.2, h);
  out.lerp(C.soil, smoothstep(0.32, 0.55, slope) * 0.6 * (1 - bank * 0.8));
  out.lerp(C.rock, smoothstep(0.5, 0.85, slope) * (1 - bank * 0.75));
  out.lerp(C.moist, bank * 0.35);
  out.lerp(C.rockDark, smoothstep(0.85, 1.3, slope) * 0.6);
  out.lerp(C.snow, smoothstep(38, 54, h + 9 * (fbm(x * 0.05, z * 0.05, 3, 91) - 0.5)) * (1 - smoothstep(0.55, 1, slope) * 0.75) * 0.8); // V56: dış tepelerde kar yalnız yüksek ve yatık yerde
  const dc = Math.hypot(x - PLACES.camp.x, z - PLACES.camp.z);
  out.lerp(C.dirt, smoothstep(13, 5, dc) * 0.6);
  const dlr = Math.hypot(x - PLACES.lair.x, z - PLACES.lair.z);
  out.lerp(C.lair, smoothstep(34, 14, dlr) * 0.85);
  // Demir Dağ (V58): pas ve demir karası kaya; içerisi yumuşak çayır, keçi yolu çiğnenmiş toprak
  if (ergeneNear(x, z) && inErgene(x, z, 8)) {
    const [c, s] = ergeneLocal(x, z), d = Math.hypot(c, s), k = smoothstep(66, 44, d), inn = smoothstep(ergeneRim(Math.atan2(s, c)) + 1, ergeneRim(Math.atan2(s, c)) - 3, d);
    out.lerp(C.iron, k * (1 - inn) * smoothstep(0.35, 0.8, slope) * 0.8); out.lerp(C.rust, k * (1 - inn) * smoothstep(0.5, 0.72, fbm(x * 0.05 + 4, z * 0.05, 3, 47)) * 0.6);
    const worn = ergeneWorn(x, z);
    out.lerp(C.lush, inn * 0.5); out.lerp(C.dirt, worn * 0.86); out.lerp(C.lair, 0.62 * smoothstep(8.5, 3, Math.hypot((c + 17.5) * 1.3, Math.abs(s) * 0.8))); out.lerp(C.dirt, 0.7 * smoothstep(3.6, 1.2, Math.abs(s - goatPath(c)) + (c < 24 ? (24 - c) * 0.12 : 0)) * smoothstep(8, 20, c)); out.lerp(C.soil, 0.75 * smoothstep(-13, -19, c) * smoothstep(13, 7, Math.abs(s)) * inn);
  }
  // Kaleye giden toprak yol
  if (z < -6 && z > -106) out.lerp(C.dirt, 0.88 * smoothstep(3.9, 1.7, Math.abs(x + 0.65 * Math.sin(z * 0.17))));
  if (dc < 23) {
    // Çadırların önü ezilmiş ot, ateşin çevresi çiğnenmiş toprak halkası
    for (const a of [0.45, 1.65, 2.75, 3.95, 5.15]) {
      const r = Math.hypot(x - 17 * Math.sin(a), z - 17 * Math.cos(a));
      out.multiplyScalar(0.51 + 0.49 * smoothstep(2.5, 5.4, r));
    }
    out.lerp(C.dirt, 0.52 * smoothstep(4, 1, Math.abs(dc - 11)));
    out.multiplyScalar(0.44 + 0.56 * smoothstep(0.3, 2.2, dc));
  }
  // Kale avlusu
  if (Math.abs(x) < 24 && z < -63 && z > -111) {
    out.lerp(C.soil, 0.62 * smoothstep(23, 16, Math.abs(x)) * smoothstep(65, 72, -z));
    for (const n of [-18, -6, 6, 18]) out.multiplyScalar(0.33 + 0.67 * smoothstep(3, 5.8, Math.hypot(x - n, z + 70)));
  }
  return out;
}

/**
 * Arazi: 8x8 bölgeye ayrılmış, uzaklığa göre üç ayrıntı seviyeli (LOD) ağ.
 * Yükseklik, normal ve renk bir kez ortak ızgarada hesaplanır; her bölgenin her seviyesi bu
 * ızgaradan 1, 2 ya da 4 adımda bir örnek alır (sınırlar birebir örtüşür). Farklı seviyeler
 * arasındaki küçük boşlukları bölge kenarından aşağı sarkan "etek" şeritleri kapatır.
 * Görüş dışındaki bölgeler hiç çizilmez; uzaktakiler az üçgenle çizilir.
 */
export function buildTerrain(textures) {
  const SEG = 320, CH = 8, CS = SEG / CH; // 40 hücre/bölge
  const S = WORLD.size, cell = S / SEG, N = SEG + 1;
  const H = new Float32Array(N * N), NR = new Float32Array(N * N * 3), CO = new Float32Array(N * N * 3);
  const X = (i) => -S / 2 + i * cell;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = heightAt(X(i), X(j));
  DRAWN.H = H; DRAWN.N = N;
  const c = new THREE.Color();
  const hAt = (i, j) => H[Math.min(N - 1, Math.max(0, j)) * N + Math.min(N - 1, Math.max(0, i))];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i;
    const dx = (hAt(i + 1, j) - hAt(i - 1, j)) / (2 * cell), dz = (hAt(i, j + 1) - hAt(i, j - 1)) / (2 * cell);
    const l = Math.hypot(dx, 1, dz);
    const nx = -dx / l, ny = 1 / l, nz = -dz / l;
    NR[k * 3] = nx; NR[k * 3 + 1] = ny; NR[k * 3 + 2] = nz;
    const slope = Math.sqrt(Math.max(0, 1 - ny * ny)) / Math.max(ny, 0.05);
    groundColor(X(i), X(j), H[k], slope, c);
    if (textures) c.multiplyScalar(1.18); // ayrıntı dokusu ortalamada koyulaştırır
    CO[k * 3] = c.r; CO[k * 3 + 1] = c.g; CO[k * 3 + 2] = c.b;
  }

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.95, map: textures?.map, normalMap: textures?.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
  });
  // Ayrıntı dokusunu iki ölçekte karıştır: tekrar eden desen görünmesin
  // Kale yolu: tekerlek izli toprak şerit (dünya konumu dokunun uv'sinden çıkarılır);
  // kıyı çizgisi: su seviyesinde ıslak, koyu bir şerit
  // Oyuncunun ayak altı temas gölgesi (x, z, açık) ve oba çevresindeki yapıların zemin gölgesi (V12)
  const actor = { value: new THREE.Vector3(0, 8, 1) };
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  white.needsUpdate = true;
  const occlusion = { value: white };
  // Uzak gölge: xyz güneş yönü, w gölge haritasının yarıçapı; relief: arazi + ağaç yükseklikleri
  const far = { value: new THREE.Vector4(0, 1, 0, 1e6) }, relief = { value: white };
  // 1: yatık bakışta keskin okuma (bilgisayarda yüksek ve ultra), 0.4: ucuz okuma + dibinde ince kat (telefonda yüksek), 0: ucuz okuma (düşük, orta ve su aynası)
  const fine = { value: 1 };
  material.onBeforeCompile = (sh) => {
    sh.uniforms.kutActor = actor;
    sh.uniforms.kutOcclusion = occlusion; sh.uniforms.kutFar = far; sh.uniforms.kutRelief = relief; sh.uniforms.kutFine = fine;
    sh.uniforms.kutRock = { value: rockTexture('kaya') };
    sh.vertexShader = 'varying float groundY; varying vec3 groundN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n groundY = position.y; groundN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin);
    sh.fragmentShader = `uniform vec3 kutActor; uniform vec4 kutFar; uniform sampler2D kutOcclusion, kutRock, kutRelief; float farLit = 1., puddle = 0., slant = 0.; varying float groundY; varying vec3 groundN; vec3 cragG, bigG; float crag; uniform float kutFine;
      // Yön yön doku okuma: g = (dx, dy). Telefonlarda textureGrad pahalıdır; düşük/orta kalitede eşdeğer mip seviyesi elle seçilir
      vec4 kTex(sampler2D m, vec2 u, vec4 g) { if (kutFine > .5) return textureGrad(m, u, g.xy, g.zw); vec4 r = g * float(textureSize(m, 0).x); float a = dot(r.xy, r.xy) + 1e-6, b = dot(r.zw, r.zw) + 1e-6; return textureLod(m, u, .5 * log2(max(a, b) * .3 + min(a, b) * .7)); }
      // İki dikey düzlemden baskın olanı; yalnız geçiş kuşağında ikisi birden okunur
      vec4 kTwo(sampler2D m, vec2 ua, vec4 ga, vec2 ub, vec4 gb, float k) { if (k > .98) return kTex(m, ub, gb); vec4 r = kTex(m, ua, ga); return k < .02 ? r : mix(r, kTex(m, ub, gb), k); }
      vec3 kSide(vec4 a, float k) { return mix(vec3(a.g - .5, a.b - .5, 0.), vec3(0., a.b - .5, a.g - .5), k); }\n` + sh.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
      vec4 t1 = texture2D(map, vMapUv);
      vec4 t2 = texture2D(map, vMapUv * 0.27 + vec2(0.37, 0.11));
      // V56 ikinci tur: yamaçta doku tepeden değil karşıdan bakar (iki dikey düzlem); çimen sürtülmüş gibi uzamaz
      { vec3 sN = normalize(groundN); vec2 sG = (vMapUv * 3.5 - vec2(${(WORLD.size / 2).toFixed(1)})) * vec2(1., -1.);
        vec2 sa = vec2(sG.x, groundY) / 3.5, sb = vec2(sG.y, groundY) / 3.5; vec4 da = vec4(dFdx(sa), dFdy(sa)), db = vec4(dFdx(sb), dFdy(sb)); slant = smoothstep(.965, .84, sN.y);
        if (slant > .01) { float k = smoothstep(.35, .65, abs(sN.x) / (abs(sN.x) + abs(sN.z) + 1e-4));
          // İri lekeler üç yönün ortalaması: hangi açıdan bakılırsa bakılsın çizgi çizgi uzamaz
          vec4 md = textureLod(map, vMapUv, 7.), av = kutFine > .5 ? (t2 + kTex(map, sa * .27 + .37, da * .27) + kTex(map, sb * .27 + .11, db * .27)) / 3. : mix(t2, kTwo(map, sa * .27 + .37, da * .27, sb * .27 + .11, db * .27, k), .6); t2 = mix(t2, md + (av - md) * 1.6, slant);
          if (sN.y > .54) t1 = mix(t1, kTwo(map, sa, da, sb, db, k), slant); } }
      diffuseColor *= mix(t1, t2, 0.32);
      // Adım 32: dik yamaçlarda gerçek kaya yüzü (iki düzlemden, dünya ölçüsünde) + kabartı
      vec3 gN = normalize(groundN); cragG = bigG = vec3(0.);
      vec2 ground = (vMapUv * 3.5 - vec2(${(WORLD.size / 2).toFixed(1)})) * vec2(1., -1.);
      // V56: kaya yalnız gerçekten dik yerde ve öbek öbek çıkar; yumuşak yamaç çayır kalır (pul pul görünmez)
      crag = smoothstep(.85, .67, gN.y + (t2.r - .5) * .14 + .06 * sin(ground.x * .11 + sin(ground.y * .13) * 1.7) * sin(ground.y * .09 + sin(ground.x * .07) * 2.));
      vec3 gP = vec3(ground.x, groundY, ground.y); vec2 kzy = gP.zy / 9., kxy = gP.xy / 9. + .4, big = vec2(gP.x + gP.z, gP.y * 1.6) / 47.; vec4 gx = vec4(dFdx(kzy), dFdy(kzy)), gz = vec4(dFdx(kxy), dFdy(kxy)), gb = vec4(dFdx(big), dFdy(big));
      if (crag > .01) {
        float kx = smoothstep(.35, .65, abs(gN.x) / (abs(gN.x) + abs(gN.z) + 1e-4));
        vec4 ra = kTwo(kutRock, kxy, gz, kzy, gx, kx), rc = kTex(kutRock, big, gb); float rl = ra.r; crag = smoothstep(.3, .7, crag + (rl - .5) * 1.1 * (1. - crag)); // önce kayanın çıkıntıları görünür, araları çim
        cragG = kSide(ra, kx) * crag;
        // Yakında kayanın ince dokusu (2 m'lik ikinci kat, dibinde 55 cm'lik üçüncü): bulanıklaşmaz
        float eyeD = length(vFogRel), nearK = smoothstep(26., 6., eyeD), tipK = step(.2, kutFine) * smoothstep(7., 2.5, eyeD), grit = 1.;
        if (nearK > .01) { vec4 qa = kTwo(kutRock, kxy * 4.3, gz * 4.3, kzy * 4.3, gx * 4.3, kx); grit = mix(1., .5 + qa.r, nearK); cragG += kSide(qa, kx) * crag * nearK * .7; }
        if (tipK > .01) { vec4 pa = kTwo(kutRock, kxy * 16.3 + .61, gz * 16.3, kzy * 16.3 + .37, gx * 16.3, kx); grit *= mix(1., .55 + .9 * pa.r, tipK); cragG += kSide(pa, kx) * crag * tipK * .55; }
        // İri kabartı: uzaktan bakınca yamacın oyukları ve burunları ışık alır
        { vec3 T = normalize(vec3(-gN.z, 1e-3, gN.x)); T *= sign(T.x + T.z + 1e-4); bigG = (T * (rc.g - .5) + vec3(0., 1., 0.) * (rc.b - .5)) * crag; }
        float turf = smoothstep(.5, .68, rl + (gN.y - .72) * 1.1) * .55;
        // V56: dikte yer dokusu uzayıp sürtülmüş gibi görünmesin: yerine onun ortalaması
        vec4 o1 = mix(t1, t2, .32), o2 = textureLod(map, vMapUv, 7.); diffuseColor.rgb *= mix(vec3(1.), o2.rgb / max(o1.rgb, vec3(.04)), crag);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * .9 + vec3(.052, .046, .04), diffuseColor.rgb, turf) * (.35 + 1.3 * rl) * (.55 + .9 * rc.r) * grit, crag);
      }
      float offset = abs(ground.x + .65 * sin(ground.y * .17) + .39 * (t2.r - .55));
      float road = smoothstep(1., 7., -ground.y) * (1. - smoothstep(83., 92., -ground.y));
      float dust = road * (1. - smoothstep(1.27, 2.85, offset + t1.r * .82));
      float rut = 1. - smoothstep(.055, .21, abs(offset - .84));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.53, .342, .195) * (.7 * t1.r + .3 * t2.r) * (1. - .38 * rut), dust * .88);
      float strand = 1. - smoothstep(.05, 1.05, abs(groundY - (${WORLD.water.toFixed(2)})) + (t2.r - .5) * .35);
      diffuseColor.rgb *= 1. - .38 * strand;
      vec2 foot = (ground - kutActor.xy) * vec2(1., 1.47);
      float ao = texture2D(kutOcclusion, ground / 448. + .5).r;
      float contact = exp(-dot(foot, foot) * 5.5);
      vec2 toes = vec2(abs(foot.x) - .15, foot.y);
      contact += .5 * exp(-dot(toes, toes) * 42.);
      diffuseColor.rgb *= mix(.24, 1., ao) * (1. - kutActor.z * min(.83, .66 * contact));
      // V23: çayır tonu (yeşil/sarı yamalar), yol tozu ve tekerlek izinde koyulaşma
      float meadowTone = smoothstep(.32, .78, t2.g + .14 * (t1.g - .5));
      vec3 soil = mix(vec3(.71, .77, .67), vec3(1.14, 1.12, .93), meadowTone);
      diffuseColor.rgb *= mix(soil, vec3(1.06, .94, .87), dust);
      diffuseColor.rgb *= 1. - .15 * road * (1. - smoothstep(.12, .49, abs(offset - .84)));
      // Adım 33: gölge haritasının bittiği yerden sonra tepe ve ağaç gölgesi (yükseklik haritasında güneşe doğru 7 adım)
      float reach = length(ground - kutActor.xy);
      if (reach > kutFar.w * .78) {
        float s = 2.5, k = 0.;
        for (int i = 0; i < 7; i++) { vec3 q = gP + kutFar.xyz * s; k = max(k, smoothstep(.2, 1.6 + s * .05, texture2D(kutRelief, q.xz / ${WORLD.size.toFixed(1)} + .5).r * 70. - 10. - q.y)); s *= 1.75; }
        farLit = 1. - k * smoothstep(kutFar.w * .78, kutFar.w * 1.02, reach) * smoothstep(${(WORLD.size * 0.49).toFixed(1)}, ${(WORLD.size * 0.44).toFixed(1)}, max(abs(ground.x), abs(ground.y)));
      }
      // Yağmurda düz ve çukur yerlerde su birikintisi
      if (kutAir.x > .25) puddle = smoothstep(.25, .9, kutAir.x) * smoothstep(.985, .997, gN.y) * smoothstep(.47, .36, t2.r + (t1.r - .5) * .3) * smoothstep(.0, .4, groundY - (${WORLD.water.toFixed(2)}));
    #endif`)
    .replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= farLit;')
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      diffuseColor.rgb *= 1. - .45 * puddle; roughnessFactor = mix(roughnessFactor, .13, puddle);`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 { float sp = max3(reflectedLight.directSpecular); if (sp > .2) reflectedLight.directSpecular *= (.2 + (sp - .2) * .06) / sp; } // ıslak zeminde ateşin yansıması ekranı beyaza boyamasın`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #ifdef USE_MAP
        if (slant > .01) normal = normalize(mix(normal, nonPerturbedNormal, slant * .8));
        if (crag > .01) { vec3 gN = normalize(groundN); normal = normalize(mix(normal, nonPerturbedNormal, crag)); normal = normalize(normal - (viewMatrix * vec4(cragG - gN * dot(cragG, gN), 0.)).xyz * 2.4 * smoothstep(120., 25., length(vViewPosition))); normal = normalize(normal - (viewMatrix * vec4(bigG - gN * dot(bigG, gN), 0.)).xyz * 3.6); }
        if (puddle > .01) normal = normalize(mix(normal, (viewMatrix * vec4(normalize(groundN), 0.)).xyz, puddle));
      #endif`);
  };

  // Tünelin içinden geçen arazi parçası: ağız düzleminin arkasında, tavanın altında kalan üçgenler
  const mouthY = MOUTHS.map((m) => heightAt(m.x, m.z));
  const inTunnel = (x, z, h) => MOUTHS.some((m, i) => { const [c, s] = mouthLocal(m, x, z); return c > 0.5 && c < 11 && Math.abs(s) < 4.4 && h < mouthY[i] - c * 0.2 + 7; });

  const chunkGeo = (ci, cj, step) => {
    const n = CS / step + 1;
    const pos = [], nor = [], col = [], uv = [], idx = [];
    const push = (i, j, drop) => {
      const k = j * N + i, x = X(i), z = X(j);
      pos.push(x, H[k] - drop, z);
      nor.push(NR[k * 3], NR[k * 3 + 1], NR[k * 3 + 2]);
      col.push(CO[k * 3] * (drop ? 0.8 : 1), CO[k * 3 + 1] * (drop ? 0.8 : 1), CO[k * 3 + 2] * (drop ? 0.8 : 1));
      uv.push(x / S + 0.5, 0.5 - z / S);
    };
    const i0 = ci * CS, j0 = cj * CS;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) push(i0 + a * step, j0 + b * step, 0);
    for (let b = 0; b < n - 1; b++) for (let a = 0; a < n - 1; a++) {
      const v = b * n + a;
      if (step < 4 && inTunnel(X(i0 + (a + 0.5) * step), X(j0 + (b + 0.5) * step), H[(j0 + b * step) * N + i0 + a * step])) continue; // mağara ağzı
      idx.push(v, v + n, v + 1, v + 1, v + n, v + n + 1);
    }
    // Etekler: dört kenar boyunca aşağı sarkan şerit (seviye geçişlerindeki çatlakları örter)
    const drop = 2.5 * step;
    const edge = (list) => {
      const base = pos.length / 3;
      list.forEach(([a, b]) => push(i0 + a * step, j0 + b * step, 0));
      list.forEach(([a, b]) => push(i0 + a * step, j0 + b * step, drop));
      const m = list.length;
      for (let t = 0; t < m - 1; t++) {
        const p0 = base + t, p1 = base + t + 1, q0 = base + m + t, q1 = base + m + t + 1;
        idx.push(p0, q0, p1, p1, q0, q1, p0, p1, q0, p1, q1, q0); // iki yüzlü
      }
    };
    const r = [...Array(n).keys()];
    edge(r.map((a) => [a, 0]));
    edge(r.map((a) => [a, n - 1]));
    edge(r.map((b) => [0, b]));
    edge(r.map((b) => [n - 1, b]));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  };

  const group = new THREE.Group();
  group.chunks = [];
  for (let cj = 0; cj < CH; cj++) for (let ci = 0; ci < CH; ci++) {
    const lods = [1, 2, 4].map((step) => {
      const m = new THREE.Mesh(chunkGeo(ci, cj, step), material);
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.visible = step === 1;
      group.add(m);
      return m;
    });
    const sp = lods[0].geometry.boundingSphere;
    group.chunks.push({ lods, x: sp.center.x, z: sp.center.z, r: sp.radius, level: 0 });
  }
  /** Kameraya uzaklığa göre bölge ayrıntısını seçer (her karede çağrılır, çok ucuz). */
  group.lodScale = 1;
  group.updateLod = (cam) => {
    const k = group.lodScale;
    for (const ch of group.chunks) {
      const d = (Math.hypot(ch.x - cam.x, ch.z - cam.z) - ch.r * 0.7) / k;
      const L = d < 70 ? 0 : d < 150 ? 1 : 2;
      if (L !== ch.level) { ch.lods[ch.level].visible = false; ch.lods[L].visible = true; ch.level = L; }
    }
  };
  Object.assign(group.userData, { actor, occlusion, far, relief, fine, grid: { H, N } });
  return group;
}
