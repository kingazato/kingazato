import { forgedMaterial } from '../world/forge.js';
import { indexed } from '../world/weld.js';
import { addFace, faceReady } from './face.js';
import { addMask, maskUrl } from './mask.js';
import { addFur } from './fur.js';
import { applyCombat } from './combatPose.js';
import { applyGesture } from './gestures.js';
import { gaitPhase, gaitPose, initGait } from './gait.js';
import { holdWeapon, initHands } from './hands.js';
import { aimFeet, initFeet } from './feet.js';
import { applyActs, initFlask } from './acts.js';
import { duzBilek, govdeMetal, govdeYuz, initGovde, initGovdeAyak, kumasSal } from './govde.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { WEAPON_BUILDERS } from '../world/weapons.js';
import { OUTFITS, OUTFIT_REF_SCALE } from '../world/outfits.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { retargetClips } from './retarget.js';
import { applyGod } from './godForm.js';
import { initLife, patchHeroMaterial, prepareDetailMesh, updateLife, heroLight } from './heroLife.js';

const mergedCache = new Map(); // kıyafet|kademe|boy -> birleşmiş ağlar (paylaşılır)

// İskeletli .glb karakterleri yükler, animasyonlarını oyun rollerine eşler ve oynatır.
// Aynı dosya bir kez indirilir; her karakter kendi kopyasını (iskelet dahil) alır.

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
// Gömülü dokular: GLTFLoader normalde onları fetch(blob:) ile açar, Claude sayfasının güvenlik kuralı bunu
// engelliyor (model gri kalıyordu). <img> ile açan TextureLoader'a geçilir; blob: resimlere izin var.
loader.register((parser) => {
  parser.textureLoader = new THREE.TextureLoader(parser.options.manager);
  parser.textureLoader.setCrossOrigin(parser.options.crossOrigin);
  parser.textureLoader.setRequestHeader?.(parser.options.requestHeader);
  return { name: 'kut_img_textures' };
});
const cache = new Map();

// Modeller betik parçası olarak gelir (bkz. vite.config.js): "data:" adresi ya da tek dosya derlemesinde "gz:" ile
// başlayan sıkıştırılmış veri. Olağan derlemede her model ayrı parçadır; yalnız gereken indirilir.
// manken ve eski tek parça silah dosyaları depoda durur ama pakete girmez.
const PARTS = Object.fromEntries(
  Object.entries(import.meta.glob(['../assets/models/*.glb', '!../assets/models/{manken,abasi,albasti,sword,dagger,axe_double,shield_round}.glb'], { query: '?kut', import: 'default' }))
    .map(([k, v]) => ['models/' + k.split('/').pop(), v]),
);
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Betik parçasındaki modeli ağ isteği yapmadan belleğe çözer (Claude sayfası fetch'i engeller). */
async function decode(u) {
  const gz = u.startsWith('gz:'), bin = atob(gz ? u.slice(3) : u.slice(u.indexOf(',') + 1)), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  if (!gz) return buf.buffer;
  if (typeof DecompressionStream === 'function') {
    try { return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch { /* aşağıdaki yol */ }
  }
  const { gunzipSync } = await import('three/examples/jsm/libs/fflate.module.js'); // eski tarayıcılar
  return gunzipSync(buf).buffer;
}

/** İlk kahramanın modeli önce iner; düşman ve binekler hattı onunla paylaşmaz (en çok 6 sn bekler). */
let openGate;
const gate = Promise.race([new Promise((r) => { openGate = r; }), pause(6000)]);
const HERO = /\/(yigit|barbar|suikast|saman|ayca|demir)\.glb$/;

/** Bağlantı koparsa iki kez daha dener. */
async function fetchPart(url) {
  if (!PARTS[url]) throw new Error('Model yok: ' + url);
  if (!HERO.test(url) && url !== maskUrl) await gate;
  for (let n = 0; ; n++) {
    try { const m = await PARTS[url](); openGate(); return m; } catch (err) { if (n >= 2) throw err; await pause(1200 * (n + 1)); }
  }
}

export function loadGltf(url) {
  if (!cache.has(url)) {
    const p = fetchPart(url).then(decode).then((b) => loader.parseAsync(b, ''));
    p.catch(() => cache.delete(url)); // sonra yeniden denenebilsin
    cache.set(url, p);
  }
  return cache.get(url);
}

/** Tek kullanımlık modeli (gök önderi) bellekten ve ekran kartından siler; gerekirse yeniden çözülür. */
export function dropGltf(url) {
  const p = cache.get(url); if (!p) return; cache.delete(url);
  p.then((G) => G.scene.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); o.skeleton?.dispose(); for (const v of Object.values(o.material)) if (v?.isTexture) { v.dispose(); v.source?.data?.close?.(); } o.material.dispose(); })).catch(() => {});
}

/** Oyun akarken kalan modelleri sırayla önbelleğe alır: sınıf, binek ya da boss ilk kez görününce beklenmez. */
export async function prefetchParts(order = []) {
  const all = [...new Set([...order.map((id) => `models/${id}.glb`), ...Object.keys(PARTS)])].filter((u) => PARTS[u] && !cache.has(u) && !/\/(bugra|evren|barak|maral|kisrak|okuz|tugbeyi|pasbey|buzkarasi|yelbegen|yutpa|alkarisi|demiraga|yutan)\.glb$/.test(u)); // evrim binekleri ve gök önderleri yalnız gerekince iner
  for (const u of all) { try { await PARTS[u](); } catch { return; } await pause(250); }
}

// Rol -> animasyon adında aranacak kalıplar (sırayla denenir). Meshy, Mixamo, Quaternius
// ve KayKit adlandırmalarının çoğunu yakalar; gerekirse sınıf tanımında clips ile ezilir.
const ROLE_PATTERNS = {
  idle: [/^idle(_loop)?$/i, /idle/i],
  combatIdle: [/sword_?idle|combat_?idle|2h_?melee_?idle|battle_?idle|fight_?idle/i],
  walk: [/^walk(ing)?(_loop|_a)?$/i, /walk(?!.*back)/i],
  run: [/jog/i, /^run(ning)?(_loop|_a)?$/i, /run(?!.*attack)/i],
  sprint: [/sprint/i, /run/i],
  attack: [/sword_?attack$/i, /slash|attack|swing|stab|chop|strike/i, /punch/i],
  jab: [/punch_?jab/i, /punch/i, /attack/i],
  thrust: [/punch_?cross/i, /stab|thrust/i, /punch/i, /sword_?attack$/i],
  heavy: [/heavy|2h_?melee_?attack_?chop|smash|slam/i, /sword_?attack$/i, /attack/i],
  dodge: [/^roll$/i, /roll|dodge|dash/i],
  cast: [/spell_?simple_?shoot|spell.*shoot|cast/i, /spell|magic/i, /attack/i],
  drink: [/interact|drink|use_?item|pickup/i],
  hit: [/hit_?chest|hit|hurt|damage|recieve|receive/i],
  death: [/death0?1|death_?a$|^death/i, /die|dead|death/i],
  intro: [], // yalnız boss modellerinde: sahneye çıkış
};

function findClip(clips, role, explicit) {
  if (explicit?.[role]) return clips.find((c) => c.name === explicit[role]) || null;
  for (const re of ROLE_PATTERNS[role] || []) {
    const c = clips.find((k) => re.test(k.name.replace(/^.*\|/, '')));
    if (c) return c;
  }
  return null;
}

function findBone(root, side) {
  const s = side === 'R' ? 'r' : 'l';
  const S = side === 'R' ? 'right' : 'left';
  const tests = [
    new RegExp(`(^|[^a-z])hand[._-]?${s}$`, 'i'),
    new RegExp(`${S}_?hand$`, 'i'),
    new RegExp(`hand[._-]?${s}([^a-z]|$)`, 'i'),
    new RegExp(`${S}.*hand`, 'i'),
  ];
  let found = null;
  for (const re of tests) {
    root.traverse((o) => { if (!found && o.isBone && re.test(o.name)) found = o; });
    if (found) return found;
  }
  return null;
}

/**
 * Adım 30: tek malzemeli boss modelleri (KutBoss). Parlaklık dokusu göz/kor/rün için ayrılmıştır; vuruş parlaması
 * bu yüzden ayrı bir ışık olarak eklenir. Dönen nesne setFlash'in beklediği malzeme gibi davranır.
 * cm.bossGlow: kendi ışığının gücü (aşamaya göre bossLooks.js değiştirir), cm.bossRim: kenar ışığı rengi.
 */
/** Yelbeğen'in karnı (V60): kapalıyken Ay gergin derinin ve kaburgaların ardında cılız, soğuk bir ışıktır; ses vurulunca deri ortadan yarılır,
 *  Ay bütün ışığıyla görünür. gut.ay: Ay'ın modeldeki yeri (x, y, ön z, yarıçap), gut.op: (açıklık, ışık, zaman), gut.bas: başların yüksekliği */
function gutLight(sh, gut) {
  sh.uniforms.kutAy = gut.ay; sh.uniforms.kutOp = gut.op; sh.uniforms.kutBas = gut.bas; sh.uniforms.kutKara = gut.kara;
  sh.vertexShader = 'varying vec3 vBp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBp = position;');
  sh.fragmentShader = `varying vec3 vBp; uniform vec4 kutAy; uniform vec3 kutOp; uniform vec2 kutBas; uniform float kutKara;
  float gH(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float gN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gH(i), gH(i + vec2(1., 0.)), f.x), mix(gH(i + vec2(0., 1.)), gH(i + 1.), f.x), f.y); }
` + sh.fragmentShader.replace('totalEmissiveRadiance*=kutGlow;', `totalEmissiveRadiance*=kutGlow;
  { vec2 gq = (vBp.xy - kutAy.xy) / kutAy.w; float gr = length(gq), gm = smoothstep(1.62, 1.18, gr) * smoothstep(kutAy.z - .5 * kutAy.w, kutAy.z, vBp.z);
    float bas = smoothstep(kutBas.x, kutBas.y, vBp.y); diffuseColor.rgb = mix(diffuseColor.rgb * (1. + .75 * bas), vec3(.010, .007, .020), kutKara * .93);
    vec3 wn = (vec4(normal, 0.) * viewMatrix).xyz; float ke = 1. - saturate(dot(normalize(vViewPosition), normal)); totalEmissiveRadiance += vec3(.62, .34, .17) * ke * ke * smoothstep(-.35, .75, wn.y) * (.35 + .65 * bas) * .55 * (1. - kutKara);
    if (gm > .001) {
      float n1 = gN(gq * 2.4 + 3.), n2 = gN(gq * 8. + 1.), f = abs(gq.x) * (1. - .3 * gq.y * gq.y) + .34 * (n1 - .5) + .16 * (n2 - .5), k = kutOp.x * 1.75 - .24, lid = smoothstep(k - .015, k + .035, f);
      float rib = smoothstep(.30, .06, abs(fract((gq.y + .30 * gq.x * gq.x) * 2.3 + .25) - .5)) * smoothstep(.10, .34, abs(gq.x)) * smoothstep(1.3, .85, gr);
      vec2 gw = mat2(.8, .6, -.6, .8) * gq * 2.1 + .55 * vec2(n1, n2); float web = smoothstep(.10, .0, abs(gN(gw + 9.) * .62 + gN(gw * 2.3 + 4.) * .38 - .5) * 2.) * smoothstep(.95, .3, gr) * smoothstep(.30, .62, gN(gq * 1.5 + 5.)), sm = smoothstep(.09, .0, abs(gq.x + .30 * (n1 - .5) + .12 * (n2 - .5))) * smoothstep(1., .5, abs(gq.y));
      float in1 = smoothstep(1.05, .55, gr), nab = .86 + .14 * sin(kutOp.z * 2.4); vec3 E = totalEmissiveRadiance, cold = vec3(.52, .66, 1.);
      vec3 kapali = cold * nab * (in1 * (.075 * (1. - .85 * rib)) + (web * .34 + sm * .62) * in1);
      float yk = smoothstep(.16, .0, abs(f - k)) * step(.02, kutOp.x) * smoothstep(1.25, 1., gr); vec3 ak = mix(E, vec3(dot(E, vec3(.34))), .45) * (1.35 + .75 * kutOp.x) + vec3(1., .55, .25) * yk * .5;
      totalEmissiveRadiance = mix(E, mix(ak, kapali, lid) * kutOp.y, gm);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.05, .012, .016), diffuseColor.rgb * mix(vec3(.62, .56, .66), vec3(1.25, 1.15, 1.1), rib) * (1. - .55 * (web + sm) * in1), lid), gm * smoothstep(1.35, 1., gr)); } }`);
}
/** tur: 'govde' ve 'silah' V62'nin yeni kahraman gövdeleridir (govde.js); silahın metali kademeyle renk değiştirmez. */
function bossMaterial(m, cm, tur = '') {
  const hero = !tur && HERO.test(cm.def.model.url), ek = tur ? '-' + tur + cm.heroKind : '';
  const flash = { value: new THREE.Color(0, 0, 0) }, glow = (cm.bossGlow ||= { value: 1 }), rim = (cm.bossRim ||= { value: cm.heroKind === 'ayca' ? new THREE.Color(0.012, 0.012, 0.014) : new THREE.Color(0.05, 0.06, 0.08) }), trim = tur === 'silah' ? { value: new THREE.Vector4(1, 1, 1, 0) } : (cm.metalTrim ||= { value: new THREE.Vector4(1, 1, 1, 0) });
  m.envMapIntensity = 1.1;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.kutFlash = flash; sh.uniforms.kutGlow = glow; sh.uniforms.kutRim = rim; sh.uniforms.kutTrim = trim;
    sh.fragmentShader = 'uniform vec3 kutFlash; uniform float kutGlow; uniform vec3 kutRim; uniform vec4 kutTrim;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 totalEmissiveRadiance*=kutGlow;
 // Adım 31: kahraman zırhının metali kademeyle gümüşe ve altına döner
 diffuseColor.rgb=mix(diffuseColor.rgb,(.12+1.5*dot(diffuseColor.rgb,vec3(.3,.59,.11)))*kutTrim.rgb,kutTrim.a*smoothstep(.3,.65,metalnessFactor));
 { float kf=1.-saturate(dot(normalize(vViewPosition),normal)); totalEmissiveRadiance+=kutRim*kf*kf*kf+kutFlash*(.05+1.25*kf*kf*kf); }`);
    if (hero) { heroLight(sh); addFace(sh, cm); } else if (tur) { heroLight(sh); govdeMetal(sh, cm.heroKind === 'ayca', tur === 'govde'); if (tur === 'govde') govdeYuz(sh, cm); }
    if (cm.gut) gutLight(sh, cm.gut);
  };
  m.customProgramCacheKey = () => (hero ? 'kuthero' : cm.gut ? 'kutgut' : 'kutboss' + ek);
  return { dispose: () => m.dispose(), emissive: new THREE.Color(), set emissiveIntensity(v) { flash.value.copy(this.emissive).multiplyScalar(v); }, get emissiveIntensity() { return 0; }, color: m.color, userData: m.userData };
}

/** Başa bağlı köşeleri baş kemiğine doğru küçültür (paylaşılan geometride bir kez). */
function shrinkHead(sm, k) {
  const g = sm.geometry;
  if (g.userData.headShrunk) return;
  g.userData.headShrunk = true;
  const bones = sm.skeleton.bones;
  const hi = bones.findIndex((b) => /head$/i.test(b.name));
  const ni = bones.findIndex((b) => /neck$/i.test(b.name));
  if (hi < 0) return;
  // Baş kemiğinin bağlama anındaki yeri, ağın kendi koordinatlarında
  const headBind = new THREE.Matrix4().copy(sm.skeleton.boneInverses[hi]).invert();
  const c = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(sm.bindMatrixInverse, headBind));
  const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    let w = 0;
    for (let j = 0; j < 4; j++) {
      const b = si.getComponent(i, j), x = sw.getComponent(i, j);
      if (b === hi) w += x; else if (b === ni) w += x * 0.6;
    }
    if (w < 0.25) continue;
    v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(1 - (1 - k) * Math.min(1, w)).add(c);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  // Normalleri yeniden hesaplama: tek noktaya doğru küçültmek yönleri değiştirmez, ve sıkıştırılmış
  // (Int8) normallerde yeniden hesaplama sıfıra yuvarlanıp ışıkta NaN üretiyordu (ekran kararıyordu).
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion(), _q5 = new THREE.Quaternion();
const _e = new THREE.Euler();

// Basit (Hips/Chest/UpperArm.L...) iskeletten mankenin Rigify (DEF-...) iskeletine kemik eşlemesi
const side = (s) => ({
  [`UpperArm${s}`]: `DEF-upper_arm${s}`, [`Forearm${s}`]: `DEF-forearm${s}`, [`Hand${s}`]: `DEF-hand${s}`,
  [`Finger0${s}`]: `DEF-f_index01${s}`, [`Tip0${s}`]: `DEF-f_index02${s}`,
  [`Finger1${s}`]: `DEF-f_middle01${s}`, [`Tip1${s}`]: `DEF-f_middle02${s}`,
  [`Finger2${s}`]: `DEF-f_ring01${s}`, [`Tip2${s}`]: `DEF-f_ring02${s}`,
  [`Finger3${s}`]: `DEF-f_pinky01${s}`, [`Tip3${s}`]: `DEF-f_pinky02${s}`,
  [`Thumb${s}`]: `DEF-thumb02${s}`,
  [`Thigh${s}`]: `DEF-thigh${s}`, [`Shin${s}`]: `DEF-shin${s}`, [`Foot${s}`]: `DEF-foot${s}`,
});
export const RIG_MAPS = {
  simple: { Hips: 'DEF-hips', Chest: 'DEF-spine003', Head: 'DEF-head', ...side('L'), ...side('R') },
};
const retargetCache = new Map();
const boxCache = new WeakMap();

/** Modelin kendi animasyonları + (tanımlıysa) başka modelden aktarılanlar. Bir kez hesaplanır. */
async function clipsFor(def, gltf) {
  const rt = def.model.retarget;
  if (!rt) return gltf.animations;
  const key = def.model.url + '<' + rt.from;
  if (!retargetCache.has(key)) {
    retargetCache.set(key, loadGltf(rt.from).then((src) => {
      const own = new Set(gltf.animations.map((c) => c.name));
      const extra = retargetClips(src, gltf.scene, rt.clips.filter((n) => !own.has(n)), RIG_MAPS[rt.map] || rt.map, { hip: rt.hip });
      return [...gltf.animations, ...extra];
    }));
  }
  return retargetCache.get(key);
}

export class CharacterModel {
  /** def: sınıf tanımı (classes.js). look: { main, accent } renkleri. */
  static async create(def, look, tier = 1, god = 0) {
    const [gltf] = await Promise.all([loadGltf(def.model.url), faceReady(def.model.url), def.model.mask && loadGltf(maskUrl).catch(() => {})]);
    const clips = await clipsFor(def, gltf);
    const cm = new CharacterModel(gltf, def, clips);
    if (cm.kaynak) initGovde(cm, () => { const m = cm.kaynak.clone(); m.name = 'KutSilah'; cm.mats.push(bossMaterial(m, cm, 'silah')); return m; }); // V62: silah ayrılır, bilek ve kumaş kemikleri tanınır
    cm.attachOutfit(def.outfit, tier);
    cm.applyLook(look);
    // Süs ('brass') malzemeleri kademeye göre: bronz → gümüş → altın
    const trim = def.model.trim?.[tier - 1];
    if (trim) for (const m of cm.mats) if (m.name === 'brass') m.color.set(trim);
    if (trim && cm.metalTrim) { const c = new THREE.Color(trim); cm.metalTrim.value.set(c.r, c.g, c.b, tier === 3 ? 0.62 : 0.5); }
    await cm.attachWeapons(def.weapons || []);
    def.model.gear?.(cm, tier); // Adım 31: Ayça ve Demir'in kademe zırhı (heroGear.js)
    if (def.model.mask) await addMask(cm);
    if (!cm.govde) initHands(cm); initGait(cm); if (cm.govde) initGovdeAyak(cm); else initFeet(cm); initFlask(cm); // Adım 35: bacak ölçüleri, kımız tulumu
    cm.enableCulling();
    if (!cm.govde) addFur(cm, 'low', (m, fn, key) => { m.envMapIntensity = 1.1; m.onBeforeCompile = (sh) => { fn(sh); heroLight(sh); }; m.customProgramCacheKey = () => key; });
    if (god) applyGod(cm, god); // tanrıya evrilme (godForm.js)
    return cm;
  }

  /**
   * Yeni modelin gölgelendiricilerini ekrana koymadan önce arka planda derler (telefon destekliyorsa
   * paralel). Böylece değişim anında ekran saniyelerce donup eski görüntüde takılı kalmaz.
   */
  static async warm(cm, game) {
    const r = game?.renderer?.r;
    if (cm.bossGlow && game?.quality === 'low') cm.halveTextures();
    cm.fur?.set(game?.quality);
    if (!r?.compileAsync) return;
    try {
      await Promise.race([r.compileAsync(cm.root, game.camera, game.scene), new Promise((res) => setTimeout(res, 4000))]);
    } catch (err) { console.warn('Gölgelendirici ön derleme atlandı:', err); }
  }

  /** Düşük profil: boss dokuları ekran kartına yarı boyda gider (dörtte bir bellek). Doku başına bir kez, ilk çizimden önce. */
  halveTextures() {
    this.model.traverse((o) => {
      const m = o.isSkinnedMesh && o.material;
      if (!m) return;
      for (const t of new Set([m.map, m.normalMap, m.roughnessMap, m.emissiveMap])) {
        if (!t?.image || t.userData.half || t.image.width < 512) continue;
        const c = document.createElement('canvas');
        c.width = t.image.width >> 1; c.height = t.image.height >> 1;
        c.getContext('2d').drawImage(t.image, 0, 0, c.width, c.height);
        t.userData.half = true; t.image = c; t.needsUpdate = true;
      }
    });
  }

  /**
   * İskeletli ağlar kemikler sınırlarını aştığı için görüş ayıklaması kapalıydı: ekranda olmayan
   * karakterler de (gölge hesabında da) çiziliyordu. Her parçaya karakterin tamamını saran cömert
   * bir küre verilir; küre parçayla birlikte hareket eder, böylece ayıklama güvenle açılır.
   */
  enableCulling() {
    const h = this.def.model.height || 1.9;
    this.root.updateMatrixWorld(true);
    const rootW = this.root.matrixWorld;
    const scaleW = new THREE.Vector3().setFromMatrixScale(rootW).x || 1;
    const centerW = new THREE.Vector3(0, h * 0.5, 0).applyMatrix4(rootW);
    const R = (h * 0.85 + 0.8) * scaleW; // kol açıkken, silah savururken ve atlarken de içinde kalsın
    const inv = new THREE.Matrix4(), sc = new THREE.Vector3();
    this.root.traverse((o) => {
      if (!o.isMesh || o.frustumCulled) return;
      inv.copy(o.matrixWorld).invert();
      sc.setFromMatrixScale(o.matrixWorld);
      o.boundingSphere = new THREE.Sphere(centerW.clone().applyMatrix4(inv), R / (sc.x || 1));
      o.frustumCulled = true;
    });
  }

  constructor(gltf, def, clips = gltf.animations) {
    this.def = def;
    const model = SkeletonUtils.clone(gltf.scene);
    this.mats = [];
    this.tintMats = [];
    initLife(this, def); // kahraman modellerinde nefes, göz kırpma, gövde salınımı (heroLife.js)
    const seen = new Map();
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.isSkinnedMesh) o.frustumCulled = false; // animasyonlu kemikler sınırların dışına taşabilir
      // V23: süs parçalarının (rigidTrim) yüz ifadesi şekil anahtarları yok sayılır
      if (o.geometry.userData.rigidTrim) { o.geometry.morphAttributes = {}; o.morphTargetInfluences = undefined; o.morphTargetDictionary = undefined; }
      const src = o.material;
      // V23: at modellerinde uzak görünüş için kısaltılmış dizin aralığı (rideFar); geometri
      // kopyalanır ki aynı modeli paylaşan atlar birbirinin çizim aralığını değiştirmesin
      if (o.geometry.userData.rideFar) {
        const g0 = o.geometry, g = new THREE.BufferGeometry();
        g.setIndex(g0.index); g.userData = g0.userData;
        for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]);
        o.geometry = g;
        (this.mountLOD ??= []).push(g);
      }
      if (src.name === 'KutDetail') prepareDetailMesh(this, o); // göz kapağı, kaş, saç/püskül ağı
      if (!seen.has(src)) {
        const m = src.clone();
        // Kendiliğinden parlayan malzemeler (göz, rün) vuruş parlamasına katılmaz
        if (src.name === 'KutBoss') this.mats.push(bossMaterial(m, this));
        else if (src.name === 'KutKahraman') { this.din = { value: new THREE.Vector4() }; this.kaynak = src; this.mats.push(bossMaterial(m, this, 'govde')); }
        else if (m.isMeshStandardMaterial) { patchHeroMaterial(m, src.name, this); if (m.emissive.getHex() === 0) this.mats.push(m); }
        if (src.name === 'SteppeIron') { forgedMaterial(m); this.giantTrim = o; } // V23: Tepegöz'ün dövme süsleri
        seen.set(src, m);
        const slot = def.model.tint?.[src.name];
        if (slot?.startsWith('#')) { m.color.set(slot); if (m.isMeshStandardMaterial) { m.roughness = 0.62; m.metalness = 0; } }
        else if (slot) this.tintMats.push({ m, slot });
      }
      o.material = seen.get(src);
    });

    // Boyu normalize et, ayaklar y=0'da olsun
    // Boy ölçüsü: kemiklerle şekillenen gerçek köşelerden (precise), model başına bir kez hesaplanır
    let box = boxCache.get(gltf);
    if (!box) { model.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(model, true); boxCache.set(gltf, box); }
    const h = box.max.y - box.min.y || 1;
    const k = def.model.scale || (def.model.height || 1.9) / h; // scale: ölçüsü metre olan yontu modelleri (binekler)
    model.scale.setScalar(k);
    model.position.y = def.model.scale ? 0 : -box.min.y * k;
    if (def.model.rotY) model.rotation.y = def.model.rotY;

    this.root = new THREE.Group();
    this.root.add(model);
    this.model = model;

    // Animasyonlar
    this.mixer = new THREE.AnimationMixer(model);
    this.actions = {};
    for (const role of Object.keys(ROLE_PATTERNS)) {
      const clip = findClip(clips, role, def.model.clips);
      if (clip) this.actions[role] = this.mixer.clipAction(clip);
    }
    this.missing = Object.keys(ROLE_PATTERNS).filter((r) => r !== 'intro' && !this.actions[r]);
    this.current = null;
    this.oneShot = null;
    this.play('idle', 0);
  }

  /**
   * Sınıfın kodla yapılmış kıyafetini (outfits.js) kemiklere takar. Model henüz T-duruşundayken çağrılmalı.
   * Sabit parçalar kemik ve malzeme başına tek ağda birleştirilir (çizim sayısı düşer); aynı kıyafeti
   * giyen herkes birleşmiş geometriyi paylaşır. Sallanan ve dönen parçalar ayrı kalır.
   */
  attachOutfit(id, tier = 1) {
    const build = OUTFITS[id];
    if (!build) return;
    const bones = {};
    this.model.traverse((o) => { if (o.isBone) bones[o.name] = o; });
    // Mankenin kendi yüzü kıyafetin yüzünden dışarı taşmasın: baş köşelerini içeri çek
    this.model.traverse((o) => { if (o.isSkinnedMesh) shrinkHead(o, 0.72); });
    this.model.updateMatrixWorld(true);
    const k = 1 / OUTFIT_REF_SCALE;
    const key = `${id}|${tier}|${this.def.model.height}`;
    const cached = mergedCache.get(key);
    const buckets = cached ? null : new Map();
    const matCopies = new Map();
    const own = (m) => {
      // Her karakter kendi malzeme kopyasını alır (renk seçimi ve vuruş parlaması için)
      if (!matCopies.has(m)) {
        const c = m.clone();
        matCopies.set(m, c);
        const glowing = c.emissive && c.emissive.getHex() !== 0;
        if (c.emissive && !glowing) this.mats.push(c);
        if (m.userData.slot) this.tintMats.push({ m: c, slot: m.userData.slot });
      }
      return matCopies.get(m);
    };
    const inv = new THREE.Matrix4(), rel = new THREE.Matrix4();
    for (const { bone, obj } of build(tier)) {
      const b = bones[bone];
      if (!b) continue;
      let live = !!obj.userData.swing;
      obj.traverse((o) => { if (o.userData.spin) live = true; });
      obj.position.multiplyScalar(k);
      obj.scale.multiplyScalar(k);
      if (live) {
        this.model.add(obj);
        obj.updateMatrixWorld(true);
        b.attach(obj); // dünyadaki yerini koruyarak kemiğe geçir
        obj.traverse((o) => { if (o.userData.spin) (this.spinners ||= []).push(o); });
        if (obj.userData.swing) {
          (this.swings ||= []).push({ g: obj, rest: obj.quaternion.clone(), ...obj.userData.swing, ax: 0, az: 0, wx: 0, wz: 0, sv: new THREE.Vector3(), prev: null, ph: Math.random() * 6 });
        }
        obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.material = own(o.material); } });
        continue;
      }
      if (cached) { obj.traverse((o) => o.geometry?.dispose()); continue; }
      // Sabit parça: geometriyi kemiğin kendi koordinatlarına pişir
      this.model.add(obj);
      obj.updateMatrixWorld(true);
      inv.copy(b.matrixWorld).invert();
      obj.traverse((o) => {
        if (!o.isMesh) return;
        rel.multiplyMatrices(inv, o.matrixWorld);
        const g = indexed(o.geometry.clone()); g.clearGroups();
        for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        g.applyMatrix4(rel);
        const bk = bone + '|' + o.material.uuid;
        if (!buckets.has(bk)) buckets.set(bk, { bone, material: o.material, geos: [] });
        buckets.get(bk).geos.push(g);
        o.geometry.dispose();
      });
      this.model.remove(obj);
    }
    let list = cached;
    if (!list) {
      list = [...buckets.values()].map(({ bone, material, geos }) => ({ bone, material, geometry: mergeGeometries(geos, false) }));
      mergedCache.set(key, list);
    }
    // Kemik başına parçaları malzeme başına tek iskeletli ağa çevir: karakter başına onlarca
    // çizim çağrısı yerine birkaç tane. Her köşe tek kemiğe tam ağırlıkla bağlanır (görünüş aynı).
    let body = null;
    this.model.traverse((o) => { if (o.isSkinnedMesh && (!body || o.skeleton.bones.length > body.skeleton.bones.length)) body = o; });
    const skinKey = key + '|skin';
    let skinned = body ? mergedCache.get(skinKey) : null;
    if (body && !skinned) {
      const sk = body.skeleton;
      const bindInv = body.bindMatrix.clone().invert();
      const tmp = new THREE.Matrix4();
      const byMat = new Map();
      for (const { bone, material, geometry } of list) {
        const bi = sk.bones.findIndex((b) => b.name === bone);
        if (bi < 0) continue;
        const g = geometry.clone();
        // kemik uzayı -> iskeletin bağlama uzayı
        tmp.copy(sk.boneInverses[bi]).invert().premultiply(bindInv);
        g.applyMatrix4(tmp);
        const n = g.attributes.position.count;
        const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) { si[i * 4] = bi; sw[i * 4] = 1; }
        g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
        g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
        if (!byMat.has(material)) byMat.set(material, []);
        byMat.get(material).push({ g, bone });
      }
      skinned = [...byMat].map(([material, parts]) => ({ material, geometry: mergeGeometries(parts.map((x) => x.g), false), bones: parts.map((x) => x.bone) }));
      mergedCache.set(skinKey, skinned);
    }
    const done = new Set();
    if (body) {
      for (const { material, geometry, bones: bl } of skinned) {
        const mesh = new THREE.SkinnedMesh(geometry, own(material));
        mesh.castShadow = true;
        mesh.frustumCulled = false;
        mesh.userData.outfit = true;
        body.parent.add(mesh);
        mesh.bind(body.skeleton, body.bindMatrix);
        bl.forEach((b) => done.add(b + '|' + material.uuid));
      }
    }
    // Eşleşmeyen kemik kalırsa eski yöntem: kemiğe bağlı düz ağ
    for (const { bone, material, geometry } of list) {
      if (done.has(bone + '|' + material.uuid)) continue;
      const mesh = new THREE.Mesh(geometry, own(material));
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      mesh.userData.outfit = true;
      bones[bone].add(mesh);
    }
  }

  applyLook(look = {}) {
    for (const { m, slot } of this.tintMats) if (look[slot]) m.color.set(look[slot]);
  }

  /**
   * Eldeki tutuşu parmak kemiklerinden hesaplar (kemiğin kendi koordinatlarında):
   * sap, serçe parmaktan işaret parmağına uzanan boğum çizgisi boyuncadır.
   */
  gripFrame(bone) {
    const find = (re) => {
      let f = null;
      bone.traverse((o) => { if (!f && o !== bone && o.isBone && re.test(o.name)) f = o; });
      return f;
    };
    const idx = find(/index[^a-z]*(0?1|_1)\b|index1/i), pky = find(/pinky[^a-z]*(0?1|_1)\b|pinky1|little/i), mid = find(/middle[^a-z]*(0?1|_1)\b|middle1/i);
    if (!idx || !pky || !mid) return null;
    this.model.updateMatrixWorld(true);
    const local = (o) => bone.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
    const pi = local(idx), pp = local(pky), pm = local(mid);
    const along = pi.clone().sub(pp).normalize(); // sapın yönü (bıçak başparmak tarafından çıkar)
    const fingers = pm.clone().sub(along.clone().multiplyScalar(pm.dot(along))).normalize(); // parmaklara doğru
    const palm = new THREE.Vector3().crossVectors(fingers, along).normalize();
    const center = pi.clone().add(pp).multiplyScalar(0.5);
    return { along, fingers, palm, center };
  }

  async attachWeapons(list) {
    for (const w of list) {
      const bone = findBone(this.model, w.hand);
      if (!bone) continue;
      const mesh = w.build ? WEAPON_BUILDERS[w.build]() : (await loadGltf(w.url)).scene.clone(true);
      mesh.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.material = o.material.clone(); if (o.material.name === 'KutForged') forgedMaterial(o.material); if (o.material.emissive && o.material.emissive.getHex() === 0) this.mats.push(o.material); } });
      // Silahın kendi ölçüleri: uzun ekseni +Y, sapı altta varsayılır
      const b = new THREE.Box3().setFromObject(mesh);
      const size = b.getSize(new THREE.Vector3());
      const len = Math.max(size.x, size.y, size.z);
      this.model.updateMatrixWorld(true);
      const wScale = bone.getWorldScale(new THREE.Vector3()).x || 1;
      const k = w.length / len / wScale; // dünya metresi -> kemik birimi
      mesh.scale.setScalar(k);
      if (w.shield) mesh.position.set(-(b.min.x + b.max.x) / 2 * k, -(b.min.y + b.max.y) / 2 * k, -(b.min.z + b.max.z) / 2 * k);
      else mesh.position.set(-(w.handleX ?? (b.min.x + b.max.x) / 2) * k, -(b.min.y + (w.grip ?? 0.1) * size.y) * k, -(b.min.z + b.max.z) / 2 * k);
      const holder = new THREE.Group();
      holder.add(mesh);
      holder.userData.shield = !!w.shield;
      const f = w.aim ? null : this.gripFrame(bone);
      if (f && !w.rot) {
        const m = new THREE.Matrix4();
        if (w.shield) {
          // Kalkan yüzü elin sırtına bakar
          const out = f.palm.clone().multiplyScalar(w.hand === 'L' ? -1 : 1);
          const y = f.along.clone(), x = new THREE.Vector3().crossVectors(y, out);
          m.makeBasis(x, y, out);
          holder.position.copy(f.center).multiplyScalar(0.5).addScaledVector(out, 0.07 / wScale);
        } else {
          const y = f.along, x = f.fingers, z = new THREE.Vector3().crossVectors(x, y);
          m.makeBasis(x, y, z);
          holder.position.copy(f.center).addScaledVector(f.fingers, 0.012 / wScale).addScaledVector(f.palm, (w.hand === 'L' ? 1 : -1) * 0.02 / wScale);
        }
        holder.quaternion.setFromRotationMatrix(m);
      } else if (w.aim) {
        // Adım 30: silahın bakacağı yön ve tutuş yeri, dinlenme duruşunda dünya eksenlerinde verilir
        const inv = bone.getWorldQuaternion(new THREE.Quaternion()).invert(), Y = new THREE.Vector3(...w.aim).normalize(), X = new THREE.Vector3(...(w.edge || [0, 1, 0]));
        X.addScaledVector(Y, -X.dot(Y)).normalize();
        holder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y))).premultiply(inv);
        holder.position.set(...w.at).divideScalar(wScale).applyQuaternion(inv);
      } else {
        // Parmak kemiği olmayan iskeletler (ör. Meshy): sınıf tanımındaki rot/pos ya da varsayılan
        holder.rotation.set(...(w.rot || (w.shield ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0])));
        holder.position.set(...(w.pos || [0, 0.08, 0]).map((v) => v / wScale));
      }
      if (w.spin) holder.rotateY(w.spin);
      bone.add(holder);
      (this.weaponHolders ||= []).push(holder);
    }
  }

  has(role) { return !!this.actions[role]; }

  /** Döngüsel bir durumu (idle/walk/run...) yumuşak geçişle oynat. */
  play(role, fade = 0.2, timeScale = 1) {
    const a = this.actions[role] || this.actions.idle;
    if (!a) return;
    a.timeScale = timeScale;
    if (this.current === a) return;
    // Yürü/koş/depar arasında geçişte adım evresi korunur (ayak kayması olmaz)
    const A = this.actions, gait = (x) => x === A.walk || x === A.run || x === A.sprint;
    const keep = this.lifeProfile && this.current && gait(this.current) && gait(a);
    const phase = keep ? (this.current.time / this.current.getClip().duration) % 1 : 0;
    a.reset().setLoop(THREE.LoopRepeat, Infinity).setEffectiveWeight(1);
    if (keep) a.time = phase * a.getClip().duration;
    a.clampWhenFinished = false;
    if (this.current && !this.oneShot) a.crossFadeFrom(this.current, fade, false);
    a.play();
    this.current = a;
  }

  /** Bir kerelik hareket (saldırı, kaçış...). dur verilirse animasyon o süreye sığdırılır. */
  once(role, dur, fade = 0.08, opts = {}) {
    const a = this.actions[role];
    if (!a) return false;
    const clip = a.getClip();
    const from = this.oneShot?.action || this.current;
    a.reset();
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.timeScale = dur ? clip.duration / dur : 1;
    if (opts.startAt) a.time = clip.duration * opts.startAt;
    a.setEffectiveWeight(1);
    if (from && from !== a) a.crossFadeFrom(from, fade, false);
    a.play();
    this.oneShot = { action: a, role, hold: !!opts.hold };
    this.current = null;
    return true;
  }

  /** Bir kerelik hareket bitince döngüye dön. */
  release(role, fade = 0.18) {
    if (!this.oneShot || this.oneShot.hold) return;
    const prev = this.oneShot.action;
    this.oneShot = null;
    const a = this.actions[role] || this.actions.idle;
    a.reset().setLoop(THREE.LoopRepeat, Infinity).setEffectiveWeight(1);
    a.crossFadeFrom(prev, fade, false);
    a.play();
    this.current = a;
  }

  /** Ölüm gibi kalıcı pozdan çık (yeniden doğuş). */
  resetPose() {
    this.mixer.stopAllAction();
    this.oneShot = null;
    this.current = null;
    if (this.fall) { this.fall = null; this.root.position.set(0, 0, 0); }
    this.play('idle', 0);
  }

  /**
   * Vuruş klibi oynarken yürüyen bacaklar: baldır ve ayaklar koşu/yürüyüş klibinden örneklenir,
   * kalça gidilen yöne döner, gövde hedefe bakmayı sürdürür. Geri giderken adımlar ters akar.
   */
  stepLegs(dt) {
    const L = this.legs, on = L && L.v > 0.7 && !this.pose;
    this.legW = THREE.MathUtils.damp(this.legW || 0, on ? 1 : 0, 14, dt);
    if (this.legW < 0.02) return;
    if (!this.bones) { this.bones = {}; this.model.traverse((o) => { if (o.isBone) this.bones[o.name] = o; }); }
    const v = on ? L.v : this.legV || 0, role = v > 2.6 && this.actions.run ? 'run' : 'walk', act = this.actions[role], hips = this.bones.Hips;
    if (!act || !hips) return;
    const set = ((this.legClips ??= {})[role] ??= act.getClip().tracks.filter((t) => /(thigh|shin|foot|toe)[^.]*\.quaternion$/i.test(t.name))
      .map((t) => ({ b: this.bones[t.name.slice(0, t.name.lastIndexOf('.'))], s: t.createInterpolant(new Float32Array(4)) })).filter((t) => t.b));
    if (on) {
      this.legV = v;
      let y = L.yaw; this.legRev = Math.abs(y) > 1.75;
      if (this.legRev) y -= Math.sign(y) * Math.PI;
      this.legYaw = THREE.MathUtils.damp(this.legYaw || 0, THREE.MathUtils.clamp(y, -1.15, 1.15), 12, dt);
    }
    const dur = act.getClip().duration;
    this.legT = ((((this.legT || 0) + dt * (this.legRev ? -1 : 1) * THREE.MathUtils.clamp(v / (role === 'run' ? 4.2 : 1.8), 0.7, 1.6)) % dur) + dur) % dur;
    this.posed ??= [];
    const keep = (b) => this.posed.push([b, b.quaternion.clone()]);
    // Kalça yana döner, omurga aynı miktarda geri döner
    const q0 = _q1.copy(hips.quaternion), p = hips.parent.getWorldQuaternion(_q2);
    const turn = _q3.setFromAxisAngle(_v1.set(0, 1, 0), (this.legYaw || 0) * this.legW);
    const q1 = _q4.copy(p).invert().multiply(turn).multiply(p).multiply(q0);
    const back = _q5.copy(q1).invert().multiply(q0);
    keep(hips); hips.quaternion.copy(q1);
    for (const c of hips.children) if (c.isBone && !/thigh|leg/i.test(c.name)) { keep(c); c.quaternion.premultiply(back); }
    for (const t of set) { keep(t.b); t.b.quaternion.slerp(_q5.fromArray(t.s.evaluate(this.legT)), this.legW); }
  }

  update(dt) {
    // Önceki karede eklenen elle duruşu geri al: three, değişmeyen (sabit) animasyon izlerini her karede
    // yeniden yazmaz; geri alınmazsa duruş her karede üst üste biner (bacaklar döner)
    if (this.posed) {
      for (let i = this.posed.length - 1; i >= 0; i--) this.posed[i][0].quaternion.copy(this.posed[i][1]); // sondan başa: aynı kemik iki kez eklendiyse ilk hâline döner
      this.posed = null;
    }
    this.grip?.restore();
    const walks = gaitPhase(this, dt);
    this.mixer.update(dt);
    updateLife(this, dt);
    if (walks) gaitPose(this, dt); else this.stepLegs(dt);
    // Animasyonun üstüne elle duruş (ör. binekte oturma): { kemikAdı: [x, y, z] } yerel dönüşler
    if (this.pose) {
      if (!this.bones) { this.bones = {}; this.model.traverse((o) => { if (o.isBone) this.bones[o.name] = o; }); }
      this.posed ??= [];
      // Eyerde vuruş: kalça ve bacaklar oturur hâlde kalır, yalnız gövde ve kollar vuruş klibini oynar
      const legs = (this.rideLegs ??= Object.values(this.bones).filter((b) => /hips|thigh|shin|foot|toe/i.test(b.name)).map((b) => [b, b.quaternion.clone()]));
      if (!this.oneShot) for (const l of legs) l[1].copy(l[0].quaternion);
      else for (const [b, q] of legs) { this.posed.push([b, b.quaternion.clone()]); b.quaternion.copy(q); }
      for (const [name, r] of Object.entries(this.pose)) {
        const b = this.bones[name];
        if (!b) continue;
        this.posed.push([b, b.quaternion.clone()]);
        const pk = this.poseK ?? 1; b.quaternion.multiply(_q5.setFromEuler(_e.set(r[0] * pk, r[1] * pk, r[2] * pk)));
      }
    }
    if (this.fiber) this.fiber.update(this.root, dt, this.turn || 0, this.current === this.actions.run || this.current === this.actions.sprint ? 1 : 0);
    if (this.gesture && !this.pose) applyGesture(this, dt);
    if (applyActs(this, dt)); else if ((this.jolt || this.strike || this.guard || this.guardK || this.tuck) && !this.pose && !this.gesture) applyCombat(this, dt);
    // Binekte (pose) sol el dizgini tutar (reins.js), iki elle kavrama uygulanmaz
    if (this.grip && !this.pose && !this.gesture && !this.oneShot?.hold) { this.root.updateWorldMatrix(true, true); this.grip.apply(); }
    if (this.govde) duzBilek(this, dt); else holdWeapon(this, dt); if (this.feet) aimFeet(this);
    if (this.govde) kumasSal(this, dt);
    if (this.swings && dt > 0) this.updateSwings(Math.min(dt, 0.05));
    if (this.spinners) for (const o of this.spinners) o.rotation.y += o.userData.spin * dt;
    this.after?.(dt); this.cape?.update(dt); this.fur?.update(dt); this.god?.update(dt);
  }

  /**
   * Pelerin, tuğ, örgü, şerit gibi parçalar asıldıkları noktanın hızına göre yaylanarak sallanır.
   * İleri koşunca geriye savrulur, dönünce yana açılır, dururken hafifçe dalgalanır.
   */
  updateSwings(dt) {
    this.root.updateMatrixWorld(true);
    this.swingT = (this.swingT || 0) + dt;
    const rq = this.root.getWorldQuaternion(_q1), rqi = _q2.copy(rq).invert();
    for (const s of this.swings) {
      const p = s.g.getWorldPosition(_v1);
      if (!s.prev) { s.prev = p.clone(); continue; }
      _v2.subVectors(p, s.prev).divideScalar(dt);
      s.prev.copy(p);
      if (_v2.lengthSq() > 900) _v2.set(0, 0, 0); // ışınlanma / yeniden doğma
      _v2.applyQuaternion(rqi); // karakterin kendi eksenlerine
      s.sv.lerp(_v2, Math.min(1, dt * 10));
      const fl = s.flutter * Math.sin(this.swingT * 2.3 + s.ph) * (1 + Math.min(3, s.sv.length() * 0.4));
      const tx = THREE.MathUtils.clamp(s.sv.z * s.k - s.sv.y * s.k * 0.3 + fl, s.min, s.max);
      const tz = THREE.MathUtils.clamp(-s.sv.x * s.k * s.side + fl * 0.5, -s.max * s.side, s.max * s.side);
      s.wx += ((tx - s.ax) * s.stiff - s.wx * s.damp) * dt;
      s.wz += ((tz - s.az) * s.stiff - s.wz * s.damp) * dt;
      s.ax += s.wx * dt;
      s.az += s.wz * dt;
      // Karakter uzayındaki dönmeyi parçanın yerel dönmesine çevir
      const pq = s.g.parent.getWorldQuaternion(_q3);
      _q4.setFromEuler(_e.set(s.ax, 0, s.az));
      _q5.copy(rq).multiply(_q4).multiply(rqi).multiply(pq).multiply(s.rest);
      s.g.quaternion.copy(pq.invert()).multiply(_q5);
    }
  }

  dispose() {
    this.ride?.dispose();
    this.mountLOD?.forEach((g) => g.dispose());
    this.mixer.stopAllAction();
    this.root.removeFromParent();
    this.root.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); // kemik dokusu ekran kartında kalmasın
    this.cape?.mesh.geometry.dispose(); this.fur?.mesh.geometry.dispose(); this.god?.dispose();
    for (const m of this.mats) m.dispose();
  }
}
