import { buildSteed } from './mounts.js';
import { weld } from './weld.js';
import { makeHitchingPost } from './forge.js';
import * as THREE from 'three';
import { SH, GRADE_GLSL } from './look.js';
import { EnvLight } from './envlight.js';
import { buildTerrain, heightAt, surfaceAt, slopeAt, groundColor, WORLD, PLACES, MOUTHS, mouthZone, paved, HILL, hillAt, KURGAN, SOFRA, inErgene, ergeneWorn } from './Terrain.js';
import { buildErgene } from './ergene.js';
import { FORMATION } from './cave.js';
import { rockGeo, rockMaterial, mat4, flameSpots } from './rock.js';
import { treeTypes, makeWishTree, bushGeo, rockGeos, reedGeo } from './flora.js';
import { foliageMaterial, bark, nearFade, woodGeo } from './foliage.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { fbm, mulberry32 } from '../util/noise.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as M from './models.js';
import { makeGroundTextures, makeReliefTexture } from './textures.js';
import { wind, addWind } from './wind.js';
import { buildMeadow, grassTuft } from './meadow.js';
import { Mason } from './mason.js';
import { Lake } from './lake.js';
import { LANDS } from '../data/landQuests.js';
import { buildGrove, buildOcclusion } from './grove.js';
import { buildWilds } from './wilds.js';
import { buildLivingWorld, applySurface, projectUV, surfaceTextures } from './living.js';

const CELL = 16;
const cellKey = (i, j) => (i + 512) * 1024 + j + 512, NONE = [];

/**
 * Three'nin sis parçacıklarını değiştirir (tüm malzemelere uygulanır, ek maliyet birkaç işlem):
 * uzaklıkla üstel artan sis; yüksek yerlerde daha ince (dağ dorukları seçilir,
 * vadiler puslu); güneşe bakan yönde sıcak saçılma. Sadece FogExp2 yolunu değiştirir.
 */
let atmosphereDone = false;
function installAtmosphere(sunDir) {
  if (atmosphereDone) return;
  atmosphereDone = true;
  const f = (v) => v.toFixed(4);
  const SC = THREE.ShaderChunk;
  SC.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth;\n varying vec3 vFogRel;\n#endif';
  SC.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z;\n vFogRel = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;\n#endif';
  SC.fog_pars_fragment = `#ifdef USE_FOG
    uniform vec3 fogColor;
    uniform vec4 kutSun, kutAir, kutGain, kutShade, kutPool, kutPoolC;
    ${GRADE_GLSL}
    varying float vFogDepth;
    varying vec3 vFogRel;
    #ifdef FOG_EXP2
      uniform float fogDensity;
    #else
      uniform float fogNear;
      uniform float fogFar;
    #endif
  #endif`;
  SC.fog_fragment = `#ifdef USE_FOG
    #ifdef FOG_EXP2
      float fogDist = length(vFogRel);
      float fogFactor = 1.0 - exp(- fogDensity * fogDensity * fogDist * fogDist);
      float fogY = cameraPosition.y + vFogRel.y;
      fogFactor *= mix(0.44, 1.0, exp(- max(fogY - 4.0, 0.0) * 0.05));
      vec3 fogDir = vFogRel / max(fogDist, 0.001);
      float fogSun = 0.0; // V56: güneş pusu dar bir alanda kalır, uzak tepeler katman katman ayrılır
      #if NUM_DIR_LIGHTS > 0 && (defined(STANDARD) || defined(LAMBERT) || defined(PHONG))
        vec3 solar = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz;
        fogSun = pow(max(dot(fogDir, solar), 0.0), 8.0) * smoothstep(0.9, 3.0, directionalLights[0].color.r);
      #else
        fogSun = pow(max(dot(fogDir, vec3(${f(sunDir.x)}, ${f(sunDir.y)}, ${f(sunDir.z)})), 0.0), 6.0) * 0.5;
      #endif
      fogFactor = 1.0 - (1.0 - fogFactor) * exp(- fogDist * (0.0009 + 0.0034 * fogSun * kutSun.w));
      fogFactor = min(fogFactor, 0.78 + 0.16 * smoothstep(140.0, 420.0, fogDist) + 0.2 * smoothstep(0.007, 0.012, fogDensity));
      // Bulut gölgeleri: dünyaya sabit, ucuz sinüs örtüsü
      vec2 kutCloudXZ = (vFogRel + cameraPosition).xz;
      float cover = sin(0.119 * kutCloudXZ.x + 0.085 * kutCloudXZ.y) + 0.59 * sin(0.213 * kutCloudXZ.y - 0.047 * kutCloudXZ.x) + 0.33 * cos(0.41 * kutCloudXZ.x + 0.18 * kutCloudXZ.y);
      // linearToOutputTexel: efektsiz (düşük) kalitede sis ekran renk uzayında karışır; renkler de oraya çevrilir
      gl_FragColor.rgb *= mix(vec3(1.0), linearToOutputTexel(vec4(0.48, 0.59, 0.72, 1.0)).rgb, smoothstep(0.22, 1.63, cover) * smoothstep(3.0, 18.0, fogDist) * kutAir.y);
      if (kutPool.w > 0.001) { // V60: ışık havuzu; kenarı yumuşak, içi zeminle birlikte parlar
        float pd = length(kutCloudXZ - kutPool.xy) / kutPool.z, pin = smoothstep(1.06, 0.72, pd), rim = exp(-pow((pd - 0.97) * 9.0, 2.0));
        vec3 pk = mix(vec3(1.0 - 0.55 * kutPoolC.w * smoothstep(0.95, 1.5, pd)), kutPoolC.rgb * (1.55 + 0.9 * (1.0 - pd * pd * 0.6)), pin * kutPool.w) + kutPoolC.rgb * rim * 0.35 * kutPool.w * smoothstep(0.4, 0.75, kutPool.w);
        gl_FragColor.rgb = gl_FragColor.rgb * linearToOutputTexel(vec4(pk, 1.0)).rgb;
      }
      vec3 fogCol = mix(fogColor * mix(vec3(0.9, 0.95, 1.0), vec3(1.02, 1.06, 1.12), smoothstep(60.0, 330.0, fogDist)), linearToOutputTexel(vec4(kutSun.rgb, 1.0)).rgb, clamp(fogSun * 0.88 * kutSun.w, 0.0, 1.0));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogCol, fogFactor);
    #else
      float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
    #endif
  #endif`;
}

/** İye taşlarının çevresi ağaçsızdır: dövüş alanı ve kamera açık kalır. */
const GLADES = LANDS.map((L) => [PLACES[L.place].x + L.at[1], PLACES[L.place].z + L.at[2], L.glade || 11]).concat([[SOFRA.x, SOFRA.z, 17]]);
const glade = (x, z) => inErgene(x, z, -6) || GLADES.some((g) => (x - g[0]) ** 2 + (z - g[1]) ** 2 < g[2] * g[2]);

/** Taç gölgesi (V58.1): kartlar karışık sıralı olduğundan gölge geçişinde beşte üçü yeter; gölge haritasının bir noktası bir yapraktan iridir. */
function thinShade(im) {
  let was = 0;
  im.onBeforeShadow = (r, o, c, s, geo) => { const U = geo.userData, D = geo.drawRange; was = D.count; if (U.fill === undefined || !geo.index) return; D.count = Math.min(was, U.fill + Math.floor(((geo.index.count - U.fill) * 0.6) / 6) * 6); };
  im.onAfterShadow = (r, o, c, s, geo) => { geo.drawRange.count = was; };
}

export class World {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.colliders = [];
    /** Kamerayı engelleyen yüksek yapılar (duvar, kule, saray): gerçek boyutlarıyla kutu ve silindirler. */
    this.camBlockers = [];
    this.grid = new Map(); this.around = new Map();
    this.rng = mulberry32(20261218);
    this.statics = [];
    this.chunks = [];
    this.lodChunks = [];
    this.loGroups = [];
    this.tmpCol = new THREE.Color();
    this.fires = [];
    // Öğleden sonra güneşi: güneybatıdan; gölgeler belirgin ama karakterleri yutmayacak kadar kısa
    const el = THREE.MathUtils.degToRad(33), az = THREE.MathUtils.degToRad(-40);
    this.sunDir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));

    this.buildSky();
    this.buildLights();
    this.terrain = buildTerrain(makeGroundTextures(renderer ? renderer.capabilities.getMaxAnisotropy() : 4));
    scene.add(this.terrain);
    this.relief = this.terrain.userData.relief || { value: null };
    this.buildWater();
    const first = this.scene.children.length; HILL.on = false;
    this.buildCamp();
    this.buildLair();
    this.buildLandmarks();
    this.livingWorld = buildLivingWorld(this);
    const from = this.colliders.length;
    this.buildTrees();
    this.buildRocks();
    this.wilds = buildWilds(this, this.treeSpots);
    this.buildShore();
    this.buildGrass();
    // V12 kamp korusu + engellerin altına zemin gölgesi
    this.groveQuality = buildGrove(this);
    const to = this.colliders.length;
    HILL.on = true; this.liftHill(first); this.buildMouths();
    // Mağara ağızlarının kapladığı yere düşen ağaç ve taşlar çizilmez; çarpıştırıcıları da kapanır
    // (rastgele dizi bozulmasın diye yerleştirmeden sonra elenir: ormanın geri kalanı aynı kalır)
    for (const c of this.colliders.slice(from, to)) if (mouthZone(c.x, c.z, c.r)) c.r = -9;
    this.kurganCol.r = 1.7;
    for (const c of this.felledCols) c.r = -9; // iye taşlarının çevresi açıklıktır
    for (const c of this.colliders) if (inErgene(c.x, c.z, -7)) c.r = -9; // vadinin yerinde artık durmayan taş ve kütükler
    this.building = true; this.ergene = buildErgene(this); // V58: Demir Dağ vadisi
    this.building = false;
    buildOcclusion(this);
    this.relief.value = makeReliefTexture(this.terrain.userData.grid, this.treeSpots.filter((t) => !glade(t.x, t.z))); // uzak gölge ve göl yansıması
    this.buildRoadPebbles();
    this.buildPollen();
    this.buildButterflies();
    // Çadır keçesi ve ahşap parçalar da yüzey dokusu alsın (birleştirmede uv yansıtılır)
    const FELT = ['ab9a77', 'a08e6b', '8e2a20', '9b2a1f'], WOOD = ['5a3b22', '5a3e28', '4a3220'];
    for (const root of this.statics) root.traverse((o) => {
      const m = o.material;
      if (!m?.isMeshStandardMaterial || m.map || m.transparent) return;
      const hex = m.color.getHexString();
      if (FELT.includes(hex)) applySurface(m, 'felt');
      else if (WOOD.includes(hex)) applySurface(m, 'wood');
    });
    this.mergeStatics();
  }

  /** Uzaktaki çakıl: birkaç noktalık taş için sekiz yüz yeter (yakındakinin ortalama tonuyla). */
  farPebble() {
    const g = new THREE.OctahedronGeometry(0.85, 0), a = rockGeo(343, { detail: 0, cuts: 6, soft: 9, rough: 0.05, strata: 0 }).attributes.color, n = g.attributes.position.count, m = [0, 0, 0];
    for (let i = 0; i < a.count; i++) { m[0] += a.getX(i) / a.count; m[1] += a.getY(i) / a.count; m[2] += a.getZ(i) / a.count; }
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => m).flat(), 3)); return g;
  }

  /** Kale yolunda çakıl taşları. */
  buildRoadPebbles() {
    const rng = mulberry32(249), list = [], cols = [], d = new THREE.Object3D();
    const pal = ['#907861', '#675440', '#afa48d', '#927552'];
    for (let i = 0; i < 1700; i++) {
      const z = -rng() * 87;
      const x = (rng() > 0.5 ? 1 : -1) * (0.5 + rng() * 3) - 0.65 * Math.sin(z * 0.17);
      const s = 0.024 + 0.12 * rng() ** 3;
      d.position.set(x, heightAt(x, z) + 0.008, z);
      d.scale.set(s * 1.23, s * 0.48, s);
      d.rotation.y = rng() * 6.28;
      d.updateMatrix();
      list.push(d.matrix.clone());
      cols.push(new THREE.Color(pal[i % 4]));
    }
    this.instanced(rockGeo(343, { detail: 1, cuts: 14, soft: 9, rough: 0.05, strata: 0 }), rockMaterial({ kind: 'kaya', scale: 0.9, bump: 0.6, calm: 0.3, roughness: 0.93 }), list, (i, c) => c.copy(cols[i]), false, 14, 30, this.farPebble(), 9);
  }

  // ---------------------------------------------------------------- çarpışma
  addCollider(x, z, r) {
    const c = { x, z, r };
    this.colliders.push(c);
    const k = cellKey(Math.floor(x / CELL), Math.floor(z / CELL));
    if (!this.grid.has(k)) this.grid.set(k, []);
    this.grid.get(k).push(c); this.around.clear();
    return c;
  }
  /** Geçici engeli kaldırır (görev yapıları). */
  removeCollider(c) {
    const cut = (L) => { const i = L ? L.indexOf(c) : -1; if (i >= 0) L.splice(i, 1); };
    cut(this.colliders); cut(this.grid.get(cellKey(Math.floor(c.x / CELL), Math.floor(c.z / CELL)))); this.around.clear();
  }
  /** Kamera engeli: dünya koordinatlarında eksen hizalı kutu. */
  addCamBox(x0, x1, y0, y1, z0, z1) {
    this.camBlockers.push({ box: true, x0, x1, y0, y1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, rad: Math.hypot(x1 - x0, z1 - z0) / 2 });
  }
  /** Kamera engeli: bir nesnenin kapladığı kutu (yumru kayalar için yatayda k ile daraltılır). */
  addCamBoxOf(obj, k = 1, topCut = 0.4, precise = false) {
    const bb = new THREE.Box3().setFromObject(obj, precise);
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const hx = ((bb.max.x - bb.min.x) * k) / 2, hz = ((bb.max.z - bb.min.z) * k) / 2;
    this.addCamBox(cx - hx, cx + hx, bb.min.y, bb.max.y - topCut, cz - hz, cz + hz);
    return { x: cx, z: cz, r: Math.min(hx, hz), y0: bb.min.y, y1: bb.max.y - topCut };
  }
  /** Kamera engeli: ölçekli kaya (yarı boylarıyla). */
  camRock(x, y, z, hx, hy, hz) { this.addCamBox(x - hx, x + hx, y - hy, y + hy - 0.4, z - hz, z + hz); }
  /** Kamera engeli: dik silindir (y0..y1 dünya yüksekliği). */
  addCamCyl(x, z, r, y0, y1) {
    this.camBlockers.push({ box: false, x, z, r, y0, y1, cx: x, cz: z, rad: r });
  }
  /** Kamera engeli: büyük kayanın gerçek biçimi (uzak görünüşün üçgenleri, her yana bir karış şişirilmiş). Kutular kayanın
   *  köşelerini dışarıda bırakıyordu; kamera oradan kayanın içine giriyordu. */
  addCamRock(geo, m) {
    const g = geo.index ? geo.toNonIndexed() : geo, A = g.attributes.position, n = A.count, tri = new Float32Array(n * 3), v = new THREE.Vector3(), c = new THREE.Vector3().setFromMatrixPosition(m);
    let rad = 0; for (let i = 0; i < n; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m).sub(c); const l = v.length() || 1; v.multiplyScalar((l + 0.7) / l); rad = Math.max(rad, l + 0.7); v.add(c).toArray(tri, i * 3); }
    this.camBlockers.push({ tri, cx: c.x, cy: c.y, cz: c.z, rad });
  }
  /** Bir doğru parçasının geçtiği bütün hücrelerdeki çarpışma çemberleri. */
  nearSeg(x0, z0, x1, z1) {
    const out = this.segHits ||= []; out.length = 0;
    if (this.free) return out;
    const ax = Math.floor(Math.min(x0, x1) / CELL) - 1, bx = Math.floor(Math.max(x0, x1) / CELL) + 1;
    const az = Math.floor(Math.min(z0, z1) / CELL) - 1, bz = Math.floor(Math.max(z0, z1) / CELL) + 1;
    for (let i = ax; i <= bx; i++) for (let j = az; j <= bz; j++) {
      const list = this.grid.get(cellKey(i, j));
      if (list) for (const c of list) out.push(c);
    }
    return out;
  }
  /** Bir noktanın 3×3 hücresindeki engeller. Hücre başına bir kez derlenir, sonra hazır liste döner (çöp üretmez). */
  near(x, z) {
    if (this.free) return NONE; // yeraltı: bozkırın engelleri yok
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), k = cellKey(cx, cz);
    let out = this.around.get(k);
    if (!out) {
      out = [];
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const list = this.grid.get(cellKey(cx + i, cz + j)); if (list) for (const c of list) out.push(c); }
      this.around.set(k, out);
    }
    return out;
  }
  isClear(x, z, r) {
    for (const c of this.near(x, z)) if (Math.hypot(x - c.x, z - c.z) < c.r + r) return false;
    return true;
  }
  canWalk(x, z) {
    if (this.low) return this.low.walk(x, z); // V61: alt bozkır
    if (this.cave?.on && this.cave.holds(x, z, -0.3)) return true;
    if (this.free) return Math.hypot(x - this.free.x, z - this.free.z) < this.free.r;
    return Math.hypot(x, z) < WORLD.radius && heightAt(x, z) > WORLD.water - 0.45;
  }
  resolve(pos, radius) {
    for (const c of this.near(pos.x, pos.z)) {
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const rr = c.r + radius;
      if (c.r < 0) continue; // devre dışı (ör. açılmış geçit kilidi)
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-8) {
        const d = Math.sqrt(d2);
        pos.x += (dx / d) * (rr - d);
        pos.z += (dz / d) * (rr - d);
      }
    }
  }
  /** Engel ve su kontrolüyle hareket ettirir; kayarak ilerlemeye izin verir. */
  move(pos, dx, dz, radius) {
    if (this.cave?.on && pos === this.cave.hero && this.cave.move(pos, dx, dz, radius)) return;
    const nx = pos.x + dx, nz = pos.z + dz;
    if (this.canWalk(nx, nz)) { pos.x = nx; pos.z = nz; }
    else if (this.canWalk(nx, pos.z)) pos.x = nx;
    else if (this.canWalk(pos.x, nz)) pos.z = nz;
    this.resolve(pos, radius);
    pos.y = heightAt(pos.x, pos.z);
  }
  place(obj, x, z, rotY = 0, sink = 0, dynamic = false) {
    obj.position.set(x, heightAt(x, z) - sink, z);
    obj.rotation.y = rotY;
    this.scene.add(obj);
    if (!dynamic) this.statics.push(obj);
    return obj;
  }

  /**
   * Hareketsiz yapıları (çadırlar, kayalar, balballar, kemikler...) bölge ve malzemeye göre
   * tek ağda birleştirir: yüzlerce çizim çağrısı yerine birkaç tane. Görünüş aynı kalır.
   */
  mergeStatics() {
    const CELLM = 80;
    const groups = new Map();
    const drop = [];
    // Malzeme imzası: rengi dışarıda bırakır (renk köşe rengine gömülür), böylece yalnız rengi
    // farklı yüzlerce malzeme tek çizimde birleşir. Gölgelendirici kancaları kimliğiyle ayrılır.
    const fnIds = new WeakMap();
    const fid = (f, base) => { if (!f || f === base) return 0; if (!fnIds.has(f)) fnIds.set(f, fnIds.size + 1 + Math.random()); return fnIds.get(f); };
    const P = THREE.Material.prototype;
    const tex = (t) => t?.uuid || '';
    const sig = (m) => [m.type, m.emissive?.getHex(), m.emissiveIntensity, m.roughness, m.metalness, m.flatShading, m.side,
      tex(m.map), tex(m.normalMap), tex(m.roughnessMap), tex(m.bumpMap), tex(m.emissiveMap), m.envMapIntensity, m.alphaTest, m.fog,
      m.wireframe, m.polygonOffset, m.depthWrite, m.depthTest, m.userData.projection || '', JSON.stringify(m.defines || {}),
      fid(m.onBeforeCompile, P.onBeforeCompile), fid(m.customProgramCacheKey, P.customProgramCacheKey)].join('|');
    for (const root of this.statics) {
      root.updateMatrixWorld(true);
      // Izgara kampı ortalar (kamp tek hücrede kalsın, dört parçaya bölünmesin)
      const wp = new THREE.Vector3().setFromMatrixPosition(root.matrixWorld);
      const cell = `${Math.floor((wp.x + CELLM / 2) / CELLM)},${Math.floor((wp.z + CELLM / 2) / CELLM)}`;
      root.traverse((o) => {
        const m = o.material;
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !m || Array.isArray(m) || m.transparent || (m.map && !m.userData.projection)) return;
        if (!m.isMeshStandardMaterial && !m.isMeshLambertMaterial && !m.isMeshBasicMaterial && !m.isMeshPhongMaterial) return;
        // Kaplama yönü üçgen başına seçilen (projection) ağlar ayrık köşe ister; sonunda aynı köşeler birleştirilir
        const flat = m.userData.projection && o.geometry.index;
        const g = flat ? o.geometry.toNonIndexed() : o.geometry.clone();
        if (!g.attributes.normal) g.computeVertexNormals();
        g.applyMatrix4(o.matrixWorld);
        // Renk: malzeme rengi (doğrusal) köşe rengine; malzemede zaten köşe rengi varsa çarpılır
        const n = g.attributes.position.count, col = new Float32Array(n * 3);
        const src = m.vertexColors ? g.attributes.color : null;
        for (let i = 0; i < n; i++) {
          col[i * 3] = m.color.r * (src ? src.getX(i) : 1);
          col[i * 3 + 1] = m.color.g * (src ? src.getY(i) : 1);
          col[i * 3 + 2] = m.color.b * (src ? src.getZ(i) : 1);
        }
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        if (m.userData.projection) projectUV(g, m.userData.projection);
        g.morphAttributes = {}; g.clearGroups(); if (g.index) g.setDrawRange(0, Infinity); else weld(g);
        const key = `${cell}|${sig(m)}|${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}`;
        if (!groups.has(key)) groups.set(key, { m, cast: o.castShadow, recv: o.receiveShadow, list: [] });
        groups.get(key).list.push(g);
        drop.push(o);
      });
    }
    for (const o of drop) o.parent?.remove(o);
    const mats = new Map();
    for (const { m, cast, recv, list } of groups.values()) {
      // Aynı imzalı gruplar (farklı hücreler) tek malzemeyi paylaşır: daha az program/durum değişimi
      const k = sig(m);
      let mm = mats.get(k);
      if (!mm) {
        mm = m.clone();
        mm.color.set(0xffffff);
        mm.vertexColors = true;
        mm.onBeforeCompile = m.onBeforeCompile;
        mm.customProgramCacheKey = m.customProgramCacheKey;
        mats.set(k, mm);
      }
      const mesh = new THREE.Mesh(mergeGeometries(list), mm);
      mesh.castShadow = cast;
      mesh.receiveShadow = recv;
      mesh.matrixAutoUpdate = false;
      this.scene.add(mesh);
      list.forEach((g) => g.dispose());
    }
    // Boş kalan grupları sahneden çıkar
    for (const root of this.statics) {
      let any = false;
      root.traverse((o) => { if (o !== root && (o.isMesh || o.isLight || o.isPoints)) any = true; });
      if (!any) this.scene.remove(root);
    }
    this.staticMerged = { meshes: drop.length, into: groups.size, sigs: [...groups.keys()] };
  }

  // ------------------------------------------------------------- gökyüzü
  buildSky() {
    const setup = (sky, clouds, scale) => {
      sky.scale.setScalar(950);
      // Gökyüzü parlaklığını ölçeklenebilir yap (aksi hâlde ekran beyaza patlar)
      sky.material.uniforms.uSkyScale = { value: scale };
      sky.material.fragmentShader = 'uniform float uSkyScale;\n' + sky.material.fragmentShader
        .replace('gl_FragColor = vec4( texColor, 1.0 );', 'gl_FragColor = vec4( texColor * uSkyScale, 1.0 );');
      const u = sky.material.uniforms;
      u.turbidity.value = 3.2;
      u.rayleigh.value = 1.25;
      u.mieCoefficient.value = 0.0045;
      u.mieDirectionalG.value = 0.8;
      u.sunPosition.value.copy(this.sunDir);
      if (u.cloudCoverage) {
        u.cloudCoverage.value = clouds ? 0.42 : 0;
        u.cloudDensity.value = 0.55;
        u.cloudScale.value = 0.00063;
        u.cloudSpeed.value = 0.000006;
      }
      return sky;
    };
    this.sky = setup(new Sky(), true, 0.32);
    // Düşük kalitede gökyüzü de aynı renk düzeltmesinden geçer (efektli kalitede son geçişte yapılır)
    this.sky.material.defines = { ...this.sky.material.defines, KUT_GRADE: 1 };
    Object.assign(this.sky.material.uniforms, { kutGain: SH.kutGain, kutShade: SH.kutShade });
    this.sky.material.fragmentShader = `uniform vec4 kutGain, kutShade; ${GRADE_GLSL}\n` + this.sky.material.fragmentShader;
    this.scene.add(this.sky);

    // Gökyüzünden çevre ışığı: metal ve su yansımaları günün saatiyle birlikte yenilenir
    if (this.renderer) this.env = new EnvLight(this.renderer, this.scene, this.sky);
    // Atmosferik derinlik: üstel sis, yükseklikle incelir, güneş yönünde sıcak tonlu
    installAtmosphere(this.sunDir);
    this.scene.fog = new THREE.FogExp2('#b4c4d2', 0.005);
  }

  buildLights() {
    // Gölgedeki yerler gökyüzünden serin mavi, güneşli yerler sıcak: doğal gün ışığı ayrımı.
    // Yer rengi bozkırdan yansıyan sıcak yeşilimsi ışık.
    this.hemi = new THREE.HemisphereLight('#b9d2f2', '#6e6643', 0.42);
    this.scene.add(this.hemi);
    const sun = new THREE.DirectionalLight('#ffd9aa', 4.1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 320;
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    this.sun = sun;
    this.scene.add(sun, sun.target);
    // Gölge kamerasının eksenleri (ışık uzayı): titremeyi önlemek için texel ızgarasına oturtulur
    this.sunRight = new THREE.Vector3().crossVectors(this.sunDir, new THREE.Vector3(0, 1, 0)).normalize();
    this.sunUp = new THREE.Vector3().crossVectors(this.sunRight, this.sunDir).normalize();
    this.setShadowQuality(2048, 42, 3);
  }

  /** Gölge haritası boyutu, kapsadığı alan (yarıçap, metre) ve kenar yumuşaklığı. */
  setShadowQuality(size, extent, radius) {
    const sun = this.sun, sc = sun.shadow.camera;
    sc.left = -extent; sc.right = extent; sc.top = extent; sc.bottom = -extent;
    sc.updateProjectionMatrix();
    sun.shadow.radius = radius;
    // Kapsam daralınca texel küçülür: bias da ona göre
    sun.shadow.normalBias = 0.02 + (extent * 2 / size) * 0.5;
    this.shadowTexel = (extent * 2) / size;
  }

  buildWater() {
    this.lake = new Lake(this); this.water = this.lake.mesh; this.waterUni = this.lake.uni;
    this.scene.add(this.water);
  }

  // ----------------------------------------------------------------- oba
  buildCamp() {
    const angles = [0.45, 1.65, 2.75, 3.95, 5.15];
    for (const a of angles) {
      const x = Math.sin(a) * 17, z = Math.cos(a) * 17;
      this.place(M.makeYurt(), x, z, Math.atan2(-x, -z), 0.1);
      this.addCollider(x, z, 3.4);
    }
    const fire = M.makeCampfire();
    this.place(fire.group, 0, 0, 0, 0, true);
    this.fires.push(fire);
    fire.group.updateMatrixWorld(true);
    this.statics.push(fire.base);
    this.addCollider(0, 0, 1.0);
    this.firePos = new THREE.Vector3(0, heightAt(0, 0), 0);

    let logGeo, logMat;
    for (let i = 0; i < 3; i++) { // ateş başındaki kütükler
      const a = i * 2.1 + 0.6;
const log = M.at(new THREE.Mesh(logGeo ??= woodGeo([{ pts: [[-0.9, 0.0, 0], [-0.3, 0.015, 0.03], [0.35, 0, -0.025], [0.9, 0.01, 0]], r: [0.262, 0.243], seg: 14, steps: 6 }, { pts: [[0.35, 0.1, 0.1], [0.42, 0.25, 0.26]], r: [0.05, 0.03], seg: 6, steps: 1 }]), logMat ??= new THREE.MeshStandardMaterial({ ...bark('pine'), color: '#a58d78', roughness: 0.95 })), 0, 0.23, 0); log.castShadow = log.receiveShadow = true; // V56: gerçek kabuklu kütük
      const g = new THREE.Group();
      g.add(log);
      const ends = new THREE.Group(); // yıllık halkalı uçlar
      ends.position.copy(log.position);
      ends.rotation.set(0, 0, Math.PI / 2); ends.scale.set(0.98, 1, 0.98);
      g.add(ends);
      M.addLogEnds(ends);
      this.place(g, Math.sin(a) * 3.2, Math.cos(a) * 3.2, a + Math.PI / 2);
    }
    this.place(M.makeTug(), -4, -3.5);
    this.addCollider(-4, -3.5, 0.3);
    {
      const w = makeWishTree();
      w.mesh(w.trunk, new THREE.MeshStandardMaterial({ ...bark('pine'), color: '#c9ab8c', roughness: 0.95 }));
      w.mesh(w.ropes, new THREE.MeshStandardMaterial({ color: '#a58a5c', roughness: 1 }));
      w.mesh(w.rags, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
      this.place(w.group, -9.5, 7.5, 0.4);
    }
    this.addCollider(-9.5, 7.5, 0.8);

    // V23: obadaki üç at artık iskeletli ve canlı (eğitim menüsünden binek olarak seçilebilir)
    this.herd = [[25, 4, 'bozkir', -1.21], [26.5, 7.5, 'akyel', -1.49], [25.5, 11, 'karayele', -1.12]].map(([x, z, id, r], i) => {
      const h = buildSteed('yigit', id);
      this.place(h.root, x, z, r, 0, true);
      this.addCollider(x, z, 1.1);
      h.elapsed = 0;
      h.ready.then((cm) => {
        if (!cm) return;
        h.update(0.53 * i, 0);
        cm.model.traverse((o) => {
          if (o.isSkinnedMesh) {
            o.frustumCulled = true;
            o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.45);
          }
        });
      });
      return h;
    });
    this.place(makeHitchingPost(), 23, 7.5, 0, 0, true); // V23: at bağlama direği (dövme, uzakta seyrek)
  }

  // ------------------------------------------------------------ Tepegöz ini
  buildLair() {
    const L = PLACES.lair;
    const toCamp = Math.atan2(PLACES.camp.x - L.x, PLACES.camp.z - L.z);
    // Adım 32: düz yüzlü taşlar yerine kırık, katmanlı ve dokulu kaya oluşumu (aynı yer, aynı çarpışma)
    const forms = [[301, { cuts: 13 }], [302, { cuts: 10, strata: 0.1 }], [303, { cuts: 15, strata: 0.09 }], [304, { cuts: 9, soft: 20 }]];
    const shapes = forms.map(([q, o]) => rockGeo(q, { ...o, detail: 6 })); this.cragFar = forms.map(([q, o]) => rockGeo(q, { ...o, detail: 2 }));
    const mat = this.cragMat = rockMaterial({ kind: 'kaya', scale: 4.6, moss: 0.7, bump: 1.2, fine: 0.8 }); mat.userData.keep = true; // mağara ağzı süzgecine takılmaz
    const put = shapes.map(() => []), tint = shapes.map(() => []), tone = ['#8d857b', '#7d756c', '#99917f', '#857a70'];
    const add = (k, x, y, z, sx, sy, sz, ry, rx = 0, rz = 0) => { put[k].push(mat4(x, y, z, sx, sy, sz, ry, rx, rz)); tint[k].push(tone[(put[k].length + k) % 4]); };
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = toCamp + 0.55 + (i / (n - 1)) * (Math.PI * 2 - 1.1);
      const r = 23 + (this.rng() - 0.5) * 3;
      const x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r;
      const s = 2.6 + this.rng() * 2.4;
      const sx = s * (0.8 + this.rng() * 0.5), sy = s * (1.1 + this.rng() * 0.8), sz = s * (0.8 + this.rng() * 0.5);
      const tilt = this.rng(), ry = this.rng() * 6, rz = this.rng();
      if (mouthZone(x, z, 1)) continue; // mağara ağzının kayaları FORMATION'dan gelir
      add(i % 4, x, heightAt(x, z) + sy * 0.2, z, sx * 1.2, sy * 1.34, sz * 1.2, ry, (tilt - 0.5) * 0.5, (rz - 0.5) * 0.5);
      // Dibine düşmüş parçalar: kaya yere tek başına oturmuş durmasın
      for (let k = 0; k < 3; k++) { const b = i * 2.1 + k * 2.2, q = s * (1 + 0.25 * k), px = x + Math.sin(b) * q, pz = z + Math.cos(b) * q, g = s * (0.2 + 0.09 * k); if (!mouthZone(px, pz, 1)) add((i + k) % 4, px, heightAt(px, pz) + g * 0.3, pz, g * 1.2, g * 0.85, g, b * 3, 0.2 * k); }
      this.addCollider(x, z, s * 0.85).camBox = true;
    }
    this.cragShapes = shapes;
    this.crags = shapes.flatMap((g, k) => this.instanced(g, mat, put[k], (i, c) => c.set(tint[k][i]), true, 96, 0, this.cragFar[k], 46).map((im) => [im, this.cragFar[k]]));

    for (let i = 0; i < 22; i++) {
      const a = this.rng() * Math.PI * 2, r = 3 + this.rng() * 16;
      const o = i % 4 === 0 ? M.makeSkull() : M.makeBone();
      this.place(o, L.x + Math.sin(a) * r, L.z + Math.cos(a) * r, this.rng() * 6);
    }
    for (let i = 0; i < 5; i++) { // kuru ağaçlar
      const a = toCamp + 0.8 + i * 1.1, r = 28 + this.rng() * 6;
      const t = new THREE.Group();
      t.add(M.at(M.cyl(0.15, 0.32, 4.5, M.mat('#3a2e24'), 5), 0, 2.2, 0, 0.12, 0, 0.1));
      t.add(M.at(M.cyl(0.07, 0.12, 2.0, M.mat('#3a2e24'), 4), 0.6, 3.6, 0, 0, 0, -0.9));
      t.add(M.at(M.cyl(0.07, 0.12, 1.6, M.mat('#3a2e24'), 4), -0.5, 3.9, 0.2, 0, 0, 0.8));
      const x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r;
      this.place(t, x, z, this.rng() * 6);
      this.addCollider(x, z, 0.4);
    }
    const light = new THREE.PointLight('#ff5a2a', 70, 45, 1.3);
    light.position.set(L.x, heightAt(L.x, L.z) + 5, L.z);
    this.scene.add(light);
    this.lairLight = light; this.lairHome = light.position.clone();
  }

  /** Mağaranın iki ağzı: biri inin arkasında, öbürü Üç Damga yolundaki tepenin yamacında. */
  buildMouths() {
    const put = this.cragShapes.map(() => []);
    MOUTHS.forEach((m, k) => {
      const y0 = heightAt(m.x, m.z), ang = Math.atan2(m.dx, m.dz);
      for (const [g, s, c, h, sx, sy, sz, ry] of FORMATION[k ? 'b' : 'a']) {
        const x = m.x + m.dx * c + m.dz * s, z = m.z + m.dz * c - m.dx * s, y = h > 5 ? y0 + h : Math.min(y0 + 1.5, heightAt(x, z)) + h;
        put[g].push(mat4(x, y, z, sx, sy, sz, ang, 0, (ry - 2) * 0.05));
        if (h < 5) this.addCollider(x, z, Math.min(sx, sz) * 0.78).camBox = true;
      }
    });
    this.caveLock = this.addCollider(MOUTHS[0].x, MOUTHS[0].z, 2.9);
    this.caveLockB = this.addCollider(MOUTHS[1].x, MOUTHS[1].z, 2.9);
    const tone = ['#8d857b', '#7d756c', '#99917f', '#857a70'];
    this.crags = [...(this.crags || []), ...this.cragShapes.flatMap((g, k) => this.instanced(g, this.cragMat, put[k], (i, q) => q.set(tone[(i + k) % 4]), true, 96, 0, this.cragFar[k], 46).map((im) => [im, this.cragFar[k]]))];
    // Hepsi son yerinde: kameranın çarpacağı biçim örneklerin kendi matrislerinden çıkar
    const M4 = new THREE.Matrix4(); for (const [im, far] of this.crags) for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M4); if (M4.getMaxScaleOnAxis() > 1.6) this.addCamRock(far, M4); }
  }

  /** B tepesinin üstüne denk gelen her şeyi tepe kadar yükseltir (bkz. Terrain.hillAt). */
  liftHill(from) {
    const lift = (o) => {
      if (o.userData.fixed) return;
      if (!o.isInstancedMesh) { const h = hillAt(o.position.x, o.position.z); if (h) o.position.y += h; return; }
      let any = false; const a = o.instanceMatrix.array;
      for (let i = 0; i < o.count; i++) { const h = hillAt(a[i * 16 + 12] + o.position.x, a[i * 16 + 14] + o.position.z); if (h) { a[i * 16 + 13] += h; any = true; } }
      if (any) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); }
    };
    for (const o of this.scene.children.slice(from)) lift(o);
    for (const c of this.chunks) if (c.im.boundingSphere) c.r = Math.max(c.r, c.im.boundingSphere.radius);
  }

  // ------------------------------------------------------ simge yapılar
  buildLandmarks() {
    const B = PLACES.balbal;
    const K = new Mason(B.x, 0, B.z, 97), tones = ['#8d8a80', '#969084', '#848078'];
    for (let i = 0; i < 9; i++) { // balbal dizisi, doğuya bakar: her taş ayrı boyda, eğik, yosunlu
      const x = B.x - 4 + this.rng() * 0.6, z = B.z - 10 + i * 2.4, tilt = (this.rng() - 0.5) * 0.24, k = [0.7, 0.62, 0.78, 0.66, 0.92, 0.7, 0.6, 0.74, 0.64][i];
      K.at(x - B.x, heightAt(x, z) - 0.16, z - B.z, Math.PI / 2 + tilt, 0.07 * Math.sin(i * 5), tilt * 0.6).balbal(700 + i * 13, tones[i % 3], k);
      this.addCollider(x, z, 0.45);
    }
    // Kurgan: kenar taşları, yamaca saçılmış kayalar ve tepede çökmüş taş yığını (yükselti arazinin kendisinde)
    const up = (x, z) => heightAt(x, z) + (HILL.on ? 0 : hillAt(x, z)), rk = mulberry32(431);
    const rock = (a, r, q, sink) => { const x = KURGAN.x + Math.sin(a) * r, z = KURGAN.z + Math.cos(a) * r; K.at(x - B.x, up(x, z) - q * sink, z - B.z, rk() * 6.28, (rk() - 0.5) * 0.5, (rk() - 0.5) * 0.5).boulder(860 + (rk() * 60 | 0), q * (0.9 + rk() * 0.5), q * (0.55 + rk() * 0.3), q * (0.8 + rk() * 0.4), tones[rk() * 3 | 0], { detail: 2, cuts: 10 }); };
    for (let i = 0; i < 30; i++) if (rk() > 0.14) rock(i * 0.2094 + rk() * 0.08, 9.1 + rk() * 0.5, 0.34 + rk() * 0.3, 0.25);
    for (let i = 0; i < 22; i++) rock(rk() * 6.28, 2.6 + rk() * 5.8, 0.16 + rk() * 0.24, 0.35);
    for (let i = 0; i < 17; i++) rock(i * 2.4, 0.35 + 1.55 * Math.sqrt(i / 17), 0.4 + rk() * 0.3, i < 5 ? -0.55 : 0.1);
    this.balbals = K.build({ stone: rockMaterial({ kind: 'kaya', scale: 2.2, moss: 0.45, carved: true, peek: true }) });
    this.balbals.userData.fixed = true; this.scene.add(this.balbals);
    this.kurganCol = this.addCollider(B.x - 14, B.z, 6.2); // yerleştirme sırasında geniş; dünya kurulunca taş yığını kadar

    // Tepelerin doruklarına obalar (taş yığınları)
    const picks = [];
    for (let i = 0; i < 500; i++) {
      const x = (this.rng() * 2 - 1) * 170, z = (this.rng() * 2 - 1) * 170;
      if (Math.hypot(x, z) > 175 || Math.hypot(x, z) < 50) continue;
      picks.push({ x, z, h: heightAt(x, z) });
    }
    picks.sort((a, b) => b.h - a.h);
    this.ovoos = [];
    for (const p of picks) {
      if (this.ovoos.length >= 5) break;
      if (this.ovoos.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 70) || this.avoid(p.x, p.z)) continue;
      if (slopeAt(p.x, p.z) > 0.6) continue;
      this.place(M.makeOvoo(), p.x, p.z, this.rng() * 6, 0.2);
      this.addCollider(p.x, p.z, 1.6);
      this.ovoos.push(p);
    }
  }

  avoid(x, z, margin = 0) {
    // V23 · Bölüm II alanları (Zümrüt Avlu, Sis Mezarlığı, Kül Kapısı) ağaçsız
    if (Math.hypot(x + 37, z - 153) < 21 || Math.hypot(x + 152, z - 85) < 21 || Math.hypot(x + 106, z - 119) < 18) return true;
    if (Math.abs(x) < 5 + margin && z < 0 && z > -92) return true; // kale yolu
    for (const p of [PLACES.camp, PLACES.lair, PLACES.citadel, PLACES.shrine, PLACES.falls]) if (Math.hypot(x - p.x, z - p.z) < p.r + 12 + margin) return true;
    return false;
  }

  // ----------------------------------------------------------- ağaçlar
  /**
   * Örneklenmiş ağ kurar: her örneğe matris ve listeden renk. Örnekler bölgelere (cell metre)
   * ayrılır; böylece görüş ve gölge kamerası dışındaki bölgeler hiç çizilmez. maxDist verilirse
   * o uzaklıktan sonraki bölgeler gizlenir (küçük ayrıntılar: çimen, çakıl, çalı).
   */
  instanced(geo, material, list, colors, shadow = true, cell = 64, maxDist = 0, loGeo = undefined, loDist = 110) {
    const cells = new Map(); let felled = 0;
    list.forEach((m, i) => {
      if (this.felling && glade(m.elements[12], m.elements[14])) { felled++; return; }
      if (!this.building && !material.userData.keep && inErgene(m.elements[12], m.elements[14], -7)) { felled++; return; } // Demir Dağ'ın kendi taşı ve ağacı var
      if (!material.userData.keep && (mouthZone(m.elements[12], m.elements[14], 0.6) || paved(m.elements[12], m.elements[14]))) return;
      const k = `${Math.floor(m.elements[12] / cell)},${Math.floor(m.elements[14] / cell)}`;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(i);
    });
    const c = new THREE.Color();
    const out = [];
    // Uzak (sade) görünüş: tüm bölgeler için TEK örneklenmiş ağ; o an uzakta olan bölgelerin
    // örnekleri buna kopyalanır (bölge başına ayrı çizim yerine tür başına bir çizim)
    let G = null;
    if (loGeo) {
      const mesh = new THREE.InstancedMesh(loGeo, material, list.length);
      mesh.count = 0;
      mesh.visible = false;
      mesh.frustumCulled = false; // örnekler tüm dünyaya yayılı; sade ağ çok ucuz
      mesh.receiveShadow = true;
      mesh.name = `lo${list.length}`;
      if (colors) mesh.setColorAt(0, c.set(0xffffff));
      this.scene.add(mesh);
      G = { mesh, chunks: [], dirty: false };
      this.loGroups.push(G);
    }
    for (const idx of cells.values()) {
      const im = new THREE.InstancedMesh(geo, material, idx.length);
      im.name = `inst${list.length}`;
      idx.forEach((src, i) => {
        im.setMatrixAt(i, list[src]);
        if (colors) im.setColorAt(i, typeof colors === 'function' ? colors(src, c) : c.set(colors[Math.floor(this.rng() * colors.length)]));
      });
      im.castShadow = shadow;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      im.full = idx.length;
      const near = maxDist ? { im, x: im.boundingSphere.center.x, z: im.boundingSphere.center.z, r: im.boundingSphere.radius, max: maxDist, base: maxDist, lod: null } : null;
      if (near) this.chunks.push(near);
      if (loGeo !== undefined) {
        // Uzak görünüş: aynı matris ve renkler, sade geometri, gölgesiz (gölge kamerası zaten yakında)
        const ch = { hi: im, G, loOn: false, x: im.boundingSphere.center.x, z: im.boundingSphere.center.z, r: im.boundingSphere.radius, dist: loDist, base: loDist, far: false, near };
        if (near) near.lod = ch;
        G?.chunks.push(ch);
        this.lodChunks.push(ch);
      }
      this.scene.add(im);
      out.push(im);
    }
    if (Array.isArray(colors)) while (felled--) this.rng(); // çizilmeyen ağaç rastgele diziyi kaydırmasın
    return out;
  }

  buildTrees() {
    const T = treeTypes();
    const lists = Object.fromEntries(Object.keys(T).map((k) => [k, []]));
    const bushes = [], bushCols = [];
    this.treeSpots = []; this.felledCols = []; this.felling = true;
    const dummy = new THREE.Object3D();
    const L = PLACES.lake;
    for (let i = 0; i < 9000 && Object.values(lists).reduce((a, l) => a + l.length, 0) < 675; i++) {
      const x = (this.rng() * 2 - 1) * 215, z = (this.rng() * 2 - 1) * 215;
      const d = Math.hypot(x, z);
      if (d > 205 || this.avoid(x, z)) continue;
      const h = heightAt(x, z);
      if (h < WORLD.water + 1.4 || slopeAt(x, z) > 0.7) continue;
      const dLake = Math.hypot(x - L.x, z - L.z);
      const nearLake = dLake < 75;
      const dry = fbm(x * 0.012, z * 0.012, 3, 33);
      const dens = fbm(x * 0.012 + 7, z * 0.012 - 3, 3, 41);
      // Orman kümeleri; arada tek tük ağaçlar
      const lone = this.rng() < 0.05 && dry < 0.6;
      // Kale yolunun batısındaki koru her zaman ağaçlı
      if (Math.hypot(x + 52, z + 62) > 29 && !lone && dens < (nearLake ? 0.45 : 0.54)) continue;
      if (!this.isClear(x, z, 1.6)) continue;
      // Tür seçimi: yükseklik, nem ve kuruluğa göre
      const r = this.rng();
      let type;
      if (dry > 0.66 && r < 0.45) type = 'dead';
      else if (h > 17) type = r < 0.6 ? 'spruce' : 'pine';
      else if (nearLake) type = r < 0.5 ? 'birch' : r < 0.68 ? 'poplar' : r < 0.85 ? 'broad' : 'pine';
      else if (lone) type = r < 0.6 ? 'broad' : 'birch';
      else type = r < 0.4 ? 'pine' : r < 0.62 ? 'spruce' : r < 0.78 ? 'broad' : r < 0.86 ? 'poplar' : 'birch';
      // Boy çeşitliliği: çoğu orta, bazıları fidan, azı ulu
      const q = this.rng();
      const s = q < 0.15 ? 0.45 + this.rng() * 0.25 : q > 0.93 ? 1.45 + this.rng() * 0.4 : 0.8 + this.rng() * 0.55;
      dummy.position.set(x, h - 0.15, z);
      dummy.rotation.set((this.rng() - 0.5) * 0.06, this.rng() * 6.28, (this.rng() - 0.5) * 0.06);
      dummy.scale.set(s * (0.9 + this.rng() * 0.2), s * (0.85 + this.rng() * 0.35), s * (0.9 + this.rng() * 0.2));
      dummy.updateMatrix();
      lists[type].push(dummy.matrix.clone());
      this.treeSpots.push({ x, z, s, type });
      const col = this.addCollider(x, z, (type === 'broad' ? 0.55 : 0.4) * s); if (glade(x, z)) this.felledCols.push(col);
      // Ağaç diplerine çalı
      if (type !== 'dead' && this.rng() < 0.4) {
        const a = this.rng() * 6.28, rr = 1.6 + this.rng() * 1.8;
        const bx = x + Math.sin(a) * rr, bz = z + Math.cos(a) * rr;
        if (heightAt(bx, bz) > WORLD.water + 1) this.pushBush(bushes, bushCols, bx, bz, 0.6 + this.rng() * 0.6, dummy);
      }
    }
    // Açık bozkırda dağınık çalılar (çoğu göl çevresi ve nemli yerlerde)
    for (let i = 0; i < 5000 && bushes.length < 480; i++) {
      const x = (this.rng() * 2 - 1) * 205, z = (this.rng() * 2 - 1) * 205;
      if (Math.hypot(x, z) > 200 || this.avoid(x, z, -6)) continue;
      const h = heightAt(x, z);
      if (h < WORLD.water + 0.9 || h > 26 || slopeAt(x, z) > 0.6) continue;
      const dLake = Math.hypot(x - L.x, z - L.z);
      const chance = dLake < 70 ? 0.5 : 0.12 + (1 - fbm(x * 0.012, z * 0.012, 3, 33)) * 0.15;
      if (this.rng() > chance || !this.isClear(x, z, 0.8)) continue;
      const n = 1 + Math.floor(this.rng() * 3);
      for (let k = 0; k < n; k++) this.pushBush(bushes, bushCols, x + (this.rng() - 0.5) * 2.5, z + (this.rng() - 0.5) * 2.5, 0.45 + this.rng() * 0.75, dummy);
    }

    this.canopies = [];
    for (const [k, t] of Object.entries(T)) {
      const list = lists[k];
      if (!list.length) continue;
      this.instanced(t.trunk, nearFade(new THREE.MeshStandardMaterial({ ...bark(t.bark), color: t.trunkColor, roughness: 0.95 })), list, null, true, 64, 0, t.lo.trunk);
      // Bütün taçlar ve çalılar tek yaprak malzemesini paylaşır (src/world/foliage.js)
      this.instanced(t.canopy, foliageMaterial(), list, t.colors, true, 64, 0, t.lo.canopy).forEach(thinShade);
      this.canopies.push(t.canopy);
    }
    // Çalılar küçük: gölge düşürmeleri gereksiz maliyet
    this.instanced(bushGeo(), foliageMaterial(), bushes, (i, c) => c.copy(bushCols[i]), false, 48, 120); this.felling = false;
    this.treeCounts = Object.fromEntries(Object.entries(lists).map(([k, l]) => [k, l.length]));
    this.treeCounts.bush = bushes.length;
  }

  pushBush(list, cols, x, z, s, dummy) {
    const h = heightAt(x, z);
    dummy.position.set(x, h - 0.12 * s, z);
    dummy.rotation.set(0, this.rng() * 6.28, 0);
    dummy.scale.set(s * (0.8 + this.rng() * 0.5), s * (0.7 + this.rng() * 0.5), s * (0.8 + this.rng() * 0.5));
    dummy.updateMatrix();
    list.push(dummy.matrix.clone());
    // Zemin rengine yakın ama daha koyu/doygun yeşil
    const c = groundColor(x, z, h, slopeAt(x, z), new THREE.Color());
    cols.push(c.lerp(this.tmpCol.set(['#3f6226', '#4a6b2c', '#55702f', '#62723a', '#4d5e2a'][Math.floor(this.rng() * 5)]), 0.7).multiplyScalar(2.7));
  }

  buildRocks() {
    const shapes = rockGeos();
    const pebbleGeo = shapes.pop();
    const lists = shapes.map(() => []);
    const cols = shapes.map(() => []);
    const pebbles = [], pebbleCols = [];
    const dummy = new THREE.Object3D();
    const pal = ['#8b857a', '#7a746a', '#9a948a', '#6e695f', '#8a8070', '#7d7a72'];
    const c = new THREE.Color();
    for (let i = 0; i < 5000 && lists.flat().length < 300; i++) {
      const x = (this.rng() * 2 - 1) * 215, z = (this.rng() * 2 - 1) * 215;
      if (Math.hypot(x, z) > 210 || this.avoid(x, z, -4)) continue;
      const sl = slopeAt(x, z);
      const h = heightAt(x, z);
      if (h < WORLD.water - 0.5) continue;
      if (this.rng() > 0.22 + sl * 0.8) continue;
      // Çoğu küçük, birkaçı iri; dik yamaçlarda sivri, düzlükte yuvarlak/yassı
      const s = 0.35 + Math.pow(this.rng(), 2.2) * 2.6;
      if (!this.isClear(x, z, s)) continue;
      const kind = sl > 0.55 ? (this.rng() < 0.6 ? 2 : 0) : this.rng() < 0.3 ? 1 : this.rng() < 0.15 ? 2 : 0;
      // Kaya kümeleri: iri kayanın yanına 1-3 küçük
      const group = s > 1.3 ? 1 + Math.floor(this.rng() * 3) : 0;
      for (let k = 0; k <= group; k++) {
        const ss = k ? s * (0.25 + this.rng() * 0.35) : s;
        const a = this.rng() * 6.28, rr = k ? s * (0.9 + this.rng() * 0.6) : 0;
        let rx = x + Math.sin(a) * rr;
        const rz = z + Math.cos(a) * rr;
        if (rz < 0 && rz > -90 && Math.abs(rx) < 4 + ss) rx = (rx < 0 ? -1 : 1) * (4 + ss); // kale yolunu kapatma
        dummy.position.set(rx, heightAt(rx, rz) - ss * (kind === 1 ? 0.15 : 0.3), rz);
        dummy.rotation.set((this.rng() - 0.5) * 0.4, this.rng() * 6.28, (this.rng() - 0.5) * 0.4);
        dummy.scale.set(ss * (0.8 + this.rng() * 0.5), ss * (0.6 + this.rng() * 0.5), ss * (0.8 + this.rng() * 0.5));
        dummy.updateMatrix();
        const kk = k ? (this.rng() < 0.5 ? 0 : 1) : kind;
        lists[kk].push(dummy.matrix.clone());
        cols[kk].push(c.set(pal[Math.floor(this.rng() * pal.length)]).clone());
        if (ss > 0.7) this.addCollider(rx, rz, ss * 0.85);
      }
    }
    // Çakıllar: kıyıda ve yamaç diplerinde küçük taşlar (çarpışmasız, gölgesiz)
    const L = PLACES.lake;
    for (let i = 0, n = 0; i < 12000 && n < 1400; i++) {
      const nearShore = i % 2 === 0;
      let x, z;
      if (nearShore) {
        const a = this.rng() * 6.28, r = L.r * (0.55 + this.rng() * 0.6);
        x = L.x + Math.sin(a) * r; z = L.z + Math.cos(a) * r;
        const h = heightAt(x, z);
        if (h < WORLD.water - 0.6 || h > WORLD.water + 1.6) continue;
      } else {
        x = (this.rng() * 2 - 1) * 200; z = (this.rng() * 2 - 1) * 200;
        if (Math.hypot(x, z) > 200 || slopeAt(x, z) < 0.35 || this.rng() > 0.5) continue;
      }
      const s = 0.08 + Math.pow(this.rng(), 2) * 0.25;
      dummy.position.set(x, heightAt(x, z) - s * 0.3, z);
      dummy.rotation.set((this.rng() - 0.5) * 0.5, this.rng() * 6, (this.rng() - 0.5) * 0.5); // V56: çakıl yatar, sivri dikilmez
      dummy.scale.set(s * (0.8 + this.rng() * 0.6), s * 0.6, s * (0.8 + this.rng() * 0.6));
      dummy.updateMatrix(); n++;
      const col = c.set(pal[Math.floor(this.rng() * pal.length)]).clone().multiplyScalar((0.9 + this.rng() * 0.25) * (nearShore ? 0.5 + 0.5 * THREE.MathUtils.smoothstep(dummy.position.y, WORLD.water, WORLD.water + 0.5) : 0.85));
      if (slopeAt(x, z) < 0.8) { pebbles.push(dummy.matrix.clone()); pebbleCols.push(col); } // dik kayada çakıl durmaz (rastgele sıra bozulmasın diye en sonda elenir)
    }
    // Adım 32: üç kaya biçimi de katmanlı, dokulu ve yosunlu (yerleri, boyları ve çarpışmaları aynı)
    const rm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92 });
    const W = [[311, { cuts: 12, sy: 0.92 }], [312, { cuts: 9, sx: 1.12, sy: 0.7, sz: 1.05, strata: 0.1 }], [313, { cuts: 11, sx: 0.8, sy: 1.35, sz: 0.85, strata: 0.09 }]].map(([s, o]) => [rockGeo(s, { ...o, detail: 6, rough: 0.032 }), rockGeo(s, { ...o, detail: 1 })]), wm = rockMaterial({ kind: 'kaya', scale: 3, moss: 0.8, fine: 1, color: '#c9c2b6' });
    shapes.forEach((g, k) => this.instanced(W[k]?.[0] || g, wm, lists[k], (i, cc) => cc.copy(cols[k][i]), true, 40, 0, W[k]?.[1], 34));
    // V56: su yuvarlamış çakıl (yakında yumuşak yüzlü ve dokulu, uzakta kaba)
    const round = rockGeo(341, { detail: 1, cuts: 14, soft: 9, rough: 0.05, strata: 0 }), pm = rockMaterial({ kind: 'kaya', scale: 1.1, bump: 0.7, calm: 0.3, roughness: 0.8 });
    this.instanced(round, pm, pebbles, (i, cc) => cc.copy(pebbleCols[i]), false, 22, 64, pebbleGeo, 11);
  }

  /** Göl kıyısı: kamışlar (rüzgârda sallanır). */
  buildShore() {
    const L = PLACES.lake;
    const list = [], cols = [];
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < 20000 && list.length < 2600; i++) {
      const a = this.rng() * 6.28, r = L.r * (0.5 + this.rng() * 0.6);
      const x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r;
      const h = heightAt(x, z);
      // Su kenarının hemen iki yanı; kümelenmiş
      if (h < WORLD.water - 0.55 || h > WORLD.water + 0.7) continue;
      if (fbm(x * 0.09, z * 0.09, 2, 91) < 0.45) continue;
      const n = 3 + Math.floor(this.rng() * 5);
      for (let k = 0; k < n; k++) {
        const x2 = x + (this.rng() - 0.5) * 1.2, z2 = z + (this.rng() - 0.5) * 1.2;
        const s = 0.7 + this.rng() * 0.8;
        dummy.position.set(x2, Math.max(heightAt(x2, z2), WORLD.water - 0.6) - 0.05, z2);
        dummy.rotation.set((this.rng() - 0.5) * 0.25, this.rng() * 6.28, (this.rng() - 0.5) * 0.25);
        dummy.scale.set(1, s, 1);
        dummy.updateMatrix();
        list.push(dummy.matrix.clone());
        cols.push(c.set(['#6f8a3a', '#7e9442', '#8c8f48', '#a09452'][Math.floor(this.rng() * 4)]).clone());
      }
    }
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide });
    addWind(m, 0.11, 1, true, 3.4);
    this.instanced(reedGeo(), m, list, (i, cc) => cc.copy(cols[i]), false, 24, 115, reedGeo(true), 22);
  }

  buildGrass() {
    // Çim tutamı (V4): kıvrık yapraklar, tabanı koyu, ucu açık (telefon için 6 yerine 4 yaprak)
    const blade = grassTuft(4, 581);
    // V23: uzak çim tutamı aynı köşeleri paylaşır, her yaprak tek üçgen (3 yerine 1)
    const farBlade = new THREE.BufferGeometry();
    for (const k of Object.keys(blade.attributes)) farBlade.setAttribute(k, blade.attributes[k]);
    const fi = [];
    for (let e = 0; e < blade.attributes.position.count; e += 5) fi.push(e, e + 1, e + 4);
    farBlade.setIndex(fi);
    this.nearBlade = blade; this.farBlade = farBlade;
    // Kameranın çevresinde ayrıca sık, dokulu yakın çayır
    this.meadow = buildMeadow(this.scene);
    const N = 75000;
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    addWind(gm, 0.14, 1, true, 3.2);
    const flower = new THREE.IcosahedronGeometry(0.028, 0);
    flower.translate(0, 0.42, 0);
    const FN = 2600;
    const fList = [], fCols = [];
    const dummy = new THREE.Object3D();
    const c = new THREE.Color(), base = new THREE.Color(), tipA = new THREE.Color('#b7c46a'), tipB = new THREE.Color('#d8c47a');
    const fcols = ['#d6332a', '#e8b923', '#e0561f', '#9b59b6', '#f3f0e6', '#d6332a', '#f3f0e6'];
    const L = PLACES.lake;
    let n = 0, fn = 0;
    // Yamalar sırayla değil karışık doldurulsun: düşük kalitede de tüm dünyaya yayılsın
    const order = [];
    for (let i = 0; i < 46000 && n < N; i++) {
      const cx = (this.rng() * 2 - 1) * 200, cz = (this.rng() * 2 - 1) * 200;
      if (Math.hypot(cx, cz) > 200) continue;
      const ch = heightAt(cx, cz);
      const sl = slopeAt(cx, cz);
      const nearLakeC = Math.hypot(cx - PLACES.lake.x, cz - PLACES.lake.z) < PLACES.lake.r * 1.5;
      if (ch < WORLD.water + 0.9 || ch > 30 || sl > (nearLakeC ? 0.9 : 0.6)) continue;
      if (Math.abs(cx) < 3 && cz < 0 && cz > -100) continue; // yolun ortası çimsiz
      if (Math.hypot(cx, cz) < 8 || Math.hypot(cx - PLACES.lair.x, cz - PLACES.lair.z) < 26) continue;
      const dryness = fbm(cx * 0.012, cz * 0.012, 3, 33);
      const meadow = fbm(cx * 0.04, cz * 0.04, 2, 5);
      // Yoğunluk: çayırlarda gür, kuru ve yüksek yerlerde seyrek
      const lush = THREE.MathUtils.clamp(1.25 - dryness - Math.max(0, ch - 16) * 0.03 + (meadow - 0.5) * 0.6, 0.1, 1);
      if (this.rng() > 0.35 + lush * 0.65) continue;
      const nearLake = Math.hypot(cx - L.x, cz - L.z) < L.r * 1.6;
      // Boy: kuru yerde kısa, nemli yerde ve bazı öbeklerde uzun
      const tallPatch = fbm(cx * 0.07 + 5, cz * 0.07, 2, 57) > 0.62 || (nearLake && this.rng() < 0.5);
      const hMul = (tallPatch ? 1.55 : 1) * (0.75 + lush * 0.45);
      // Çimin rengi altındaki zeminden türer: zeminle uyumlu geçiş
      groundColor(cx, cz, ch, sl, base);
      const clump = 4 + Math.floor(this.rng() * 9 * lush);
      for (let k = 0; k < clump && n < N; k++) {
        const x = cx + (this.rng() - 0.5) * 1.5, z = cz + (this.rng() - 0.5) * 1.5;
        const h = surfaceAt(x, z) - (HILL.on ? 0 : hillAt(x, z)); // tepeler sonradan liftHill ile eklenir
        dummy.position.set(x, h - 0.03, z);
        dummy.rotation.set((this.rng() - 0.5) * 0.55, this.rng() * 6.28, (this.rng() - 0.5) * 0.55);
        const s = (0.26 + this.rng() * 0.44) * hMul;
        dummy.scale.set(0.9 + this.rng() * 0.6, s * 1.16, 1);
        dummy.updateMatrix();
        if (fn < FN && meadow > 0.56 && this.rng() < 0.09) {
          fList.push(dummy.matrix.clone());
          fCols.push(c.set(fcols[Math.floor(this.rng() * fcols.length)]).clone());
          fn++;
        } else {
          order.push(dummy.matrix.clone());
          c.copy(base).multiplyScalar(1.12).lerp(dryness > 0.6 ? tipB : tipA, 0.12 + this.rng() * 0.2);
          c.offsetHSL((this.rng() - 0.5) * 0.03, 0, (this.rng() - 0.5) * 0.06);
          order.push(c.clone());
          n++;
        }
      }
    }
    // Karıştır (Fisher-Yates, çiftler halinde) ki yoğunluk düşürülünce eşit seyrelsin
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [order[i * 2], order[j * 2]] = [order[j * 2], order[i * 2]];
      [order[i * 2 + 1], order[j * 2 + 1]] = [order[j * 2 + 1], order[i * 2 + 1]];
    }
    const gList = [], gCols = [];
    for (let i = 0; i < n; i++) { const e = order[i * 2].elements; if (ergeneWorn(e[12], e[14]) > 0.3) continue; gList.push(order[i * 2]); gCols.push(order[i * 2 + 1]); }
    for (let i = fList.length - 1; i >= 0; i--) if (ergeneWorn(fList[i].elements[12], fList[i].elements[14]) > 0.2) { fList.splice(i, 1); fCols.splice(i, 1); }
    // Bölgelere ayrılmış çimen: uzaktaki ve görüş dışındaki bölgeler çizilmez
    this.grass = this.instanced(blade, gm, gList, (i, cc) => cc.copy(gCols[i]), false, 32, 80);
    this.instanced(flower, new THREE.MeshStandardMaterial({ roughness: 0.7 }), fList, (i, cc) => cc.copy(fCols[i]), false, 32, 75);
    this.grassTotal = n;
  }

  /** Kalite seviyesine göre ayrıntı mesafeleri, göl parıltısı ve kelebekler. */
  setDetail(q) {
    const k = q.detail ?? 1;
    for (const ch of this.chunks) ch.max = ch.base * k;
    this.vegetationRange = (q.grass ?? 1) < 0.5 ? 138 : (q.grass ?? 1) < 0.9 ? 183 : 260;
    // Ağaçlar seviyenin uzaklığını, küçük ayrıntılar (çakıl, kamış, kütük, kaya) kendi kısa uzaklıklarını kullanır
    for (const c of this.lodChunks) c.dist = c.base >= 100 ? q.treeLod ?? c.base : c.base * Math.min(1.25, Math.max(0.6, (q.treeLod ?? 90) / 90));
    // Düşük/orta kalitede yaprak kartlarının bir kısmı çizilmez (kartlar karışık sıralı: taç eşit seyrelir)
    const leaf = (q.grass ?? 1) < 0.5 ? 0.62 : (q.grass ?? 1) < 0.9 ? 0.7 : 1;
    for (const g of this.canopies) g.setDrawRange(0, g.userData.fill + Math.floor((g.index.count - g.userData.fill) * Math.min(1, leaf + (g.userData.kind === 'larch' || g.userData.kind === 'pine' ? 0.12 : 0)) / 6) * 6);
    this.terrain.lodScale = q.terrLod ?? 1;
    this.lake?.quality(q, matchMedia('(pointer: coarse)').matches);
    // Uzak gölge yalnız efektli kalitede: gölge haritasının bittiği yerden sonra arazi kendi yükseltisiyle gölgelenir
    if (this.terrain.userData.far) this.terrain.userData.far.value.w = (q.grass ?? 1) < 0.5 ? 1e6 : q.shadowExt;
    if (this.terrain.userData.fine) this.terrain.userData.fine.value = (q.grass ?? 1) < 0.9 ? 0 : matchMedia('(pointer: coarse)').matches ? 0.4 : 1;
    if (this.flies) this.flies.mesh.visible = !!q.life;
    this.groveQuality?.(q);
    this.mountainLod?.((q.grass ?? 1) < 0.9); // tam çözünürlüklü sıradağ yalnız yüksekte
  }

  /** Çayırlarda oyuncunun çevresinde uçuşan kelebekler: tek InstancedMesh, tek çizim. */
  buildButterflies() {
    const N = 36;
    // Adım 32: ön ve arka kanat lobu, koyu kenar ve ince gövde (kanat çırpma x-ölçeğiyle)
    const pos = [], col = [], idx = [], fan = (pts, sx) => { const o = pos.length / 3; pts.forEach(([x, z, k]) => { pos.push(x * sx, 0, z); col.push(k, k, k); }); for (let i = 1; i < pts.length - 1; i++) idx.push(o, o + i, o + i + 1); };
    for (const s of [-1, 1]) { fan([[0.004, 0.008, 1], [0.03, 0.062, 0.8], [0.072, 0.074, 0.22], [0.082, 0.045, 0.3], [0.06, 0.012, 0.85], [0.006, -0.004, 0.9]], s); fan([[0.004, 0.004, 0.9], [0.055, 0.01, 0.75], [0.06, -0.022, 0.35], [0.038, -0.05, 0.25], [0.012, -0.034, 0.7]], s); }
    fan([[-0.005, 0.045, 0.08], [0.005, 0.045, 0.08], [0.006, -0.03, 0.08], [-0.006, -0.03, 0.08]], 1);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true });
    const mesh = new THREE.InstancedMesh(geo, mat, N);
    const cols = ['#fff8e6', '#ffe066', '#ffa94d', '#f4f1ff', '#ffd43b'];
    const c = new THREE.Color();
    const fl = [];
    for (let i = 0; i < N; i++) {
      mesh.setColorAt(i, c.set(cols[i % cols.length]));
      fl.push({ ox: (this.rng() - 0.5) * 40, oz: (this.rng() - 0.5) * 40, ph: this.rng() * 6.28, sp: 0.6 + this.rng() * 0.6, rad: 0.8 + this.rng() * 1.6, fr: 14 + this.rng() * 8 });
    }
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.visible = false;
    this.scene.add(mesh);
    this.flies = { mesh, fl, m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(), e: new THREE.Euler() };
  }

  updateButterflies(t, focus) {
    const F = this.flies;
    if (!F || !F.mesh.visible) return;
    F.fl.forEach((b, i) => {
      // Oyuncunun çevresinde 50 m'lik sarılan alan; her biri küçük daireler çizerek gezinir
      const a = t * b.sp + b.ph;
      const bx = b.ox + Math.sin(a) * b.rad + t * 0.25, bz = b.oz + Math.cos(a * 0.8) * b.rad;
      const x = focus.x + ((((bx - focus.x) % 40) + 60) % 40) - 20;
      const z = focus.z + ((((bz - focus.z) % 40) + 60) % 40) - 20;
      const h = heightAt(x, z);
      const hide = h < WORLD.water + 0.3 || slopeAt(x, z) > 0.55;
      const flap = Math.abs(Math.cos(t * b.fr + b.ph));
      F.p.set(x, h + 0.5 + Math.sin(a * 1.7) * 0.25 + flap * 0.05, z);
      F.e.set(0, a + Math.PI / 2, 0);
      F.q.setFromEuler(F.e);
      const sc = hide ? 0 : 1;
      F.s.set((0.25 + flap * 0.75) * sc, sc, sc);
      F.m.compose(F.p, F.q, F.s);
      F.mesh.setMatrixAt(i, F.m);
    });
    F.mesh.instanceMatrix.needsUpdate = true;
  }

  setGrassDensity(k) {
    this.meadowDensity = k;
    this.wilds?.quality(k);
    // Her bölgede örnekler karışık sırada: baştan k oranı kadarını çizmek eşit seyreltir
    for (const im of this.grass) im.count = Math.floor(im.full * k);
  }

  /** Havada süzülen polen/toz zerreleri (oyuncunun çevresinde). */
  buildPollen() {
    const N = 320;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (this.rng() - 0.5) * 60;
      pos[i * 3 + 1] = this.rng() * 12;
      pos[i * 3 + 2] = (this.rng() - 0.5) * 60;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({
      color: '#ffe7a6', size: 0.13, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    // V56: kameranın dibindeki zerre iri bir top gibi görünmez
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying float vNear;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vNear = smoothstep(.8, 3.2, -mvPosition.z); gl_PointSize = min(gl_PointSize, 26.);');
      sh.fragmentShader = 'varying float vNear;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vNear;');
    };
    this.pollen = new THREE.Points(g, m);
    this.pollen.frustumCulled = false;
    this.pollenBase = pos.slice();
    this.scene.add(this.pollen);
  }

  /** V23: sürüdeki atlar; uzakta seyrek güncellenir ve kısaltılmış dizinle çizilir. */
  updateHerd(dt, camPos) {
    for (const h of this.herd || []) {
      const d2 = h.root.position.distanceToSquared(camPos);
      h.root.visible = d2 < 4096 && h.horse !== this.departed;
      if (!h.root.visible || !h.cm) continue;
      const far = d2 > ((this.meadowDensity ?? 1) < 0.5 ? 81 : 196);
      if (h.far !== far) {
        h.far = far;
        for (const g of h.cm.mountLOD || []) g.setDrawRange(0, far ? g.userData.rideFar : Infinity);
      }
      h.elapsed += dt;
      if (!far || h.elapsed >= 0.12) { h.update(Math.min(0.16, h.elapsed), 0); h.elapsed = 0; }
    }
  }

  update(dt, t, focus, camPos) {
    const buried = this.low || (this.cave?.deep && this.cave.camDepth > 20);
    if (!buried) this.updateHerd(dt, camPos);
    this.livingWorld(t, camPos); if (!buried) this.ergene.tick(dt, t, camPos);
    { const d = Math.hypot(camPos.x + 90, camPos.z - 35), b = this.balbals; b.visible = d < 150; b.children[0].castShadow = d < 62; } // uzaktan görünmeyen taşlar çizilmez
    if (!buried) this.wilds.tick(t, camPos, this.daylight ?? 1, this.storm);
    if (!buried) this.meadow(camPos, this.meadowDensity ?? 1);
    wind.uTime.value = t;
    if (focus) wind.uTrample.value.set(focus.x, focus.z, this.trampleR ?? 1.1);
    this.terrain.updateLod(camPos);
    // Sade ağlar tek parça olduğu için ekran kartı onları bölge bölge ayıklayamaz: tamamı kameranın arkasında kalan bölge kopyalanmaz
    const E = this.renderCam?.matrixWorld.elements, fl = E ? Math.hypot(E[8], E[10]) : 0, bx = fl > 0.35 ? E[8] / fl : 0, bz = fl > 0.35 ? E[10] / fl : 0;
    // V58: Demir Dağ vadisinin içinden dışarısı görünmez (duvarlar 16-20 m); dışarıdaki ağaç ve taş bölgeleri orada hiç çizilmez
    const V = PLACES.ergene, shut = Math.hypot(camPos.x - V.x, camPos.z - V.z) < 26 && camPos.y < V.h + 14, outside = (c) => (c.out ??= Math.hypot(c.x - V.x, c.z - V.z) - c.r > 38); this.shut = shut;
    for (const c of this.lodChunks) {
      const d = Math.hypot(c.x - camPos.x, c.z - camPos.z), back = (c.x - camPos.x) * bx + (c.z - camPos.z) * bz - c.r;
      const far = d - c.r * 0.5 > c.dist;
      if (far !== c.far) { c.far = far; c.hi.visible = !far; }
      // Basit (uzak) ağaçlar da kaliteye bağlı bitki menzilinin ötesinde çizilmez (sisin içinde)
      const on = far && d - c.r < Math.min(this.vegetationRange ?? 260, c.near?.max ?? 1e9) && back < (c.loOn ? 14 : 8) && !(shut && outside(c));
      if (c.G && on !== c.loOn) { c.loOn = on; c.G.dirty = true; }
    }
    // Uzak ağaç kümesi değiştiyse sade ağları yeniden doldur (yalnız eşik geçilince, her karede değil)
    for (const G of this.loGroups) {
      if (!G.dirty) continue;
      G.dirty = false;
      const m = G.mesh, mat = m.instanceMatrix.array, col = m.instanceColor?.array;
      let n = 0;
      for (const ch of G.chunks) {
        if (!ch.loOn) continue;
        const k = ch.hi.count;
        mat.set(ch.hi.instanceMatrix.array.subarray(0, k * 16), n * 16);
        if (col && ch.hi.instanceColor) col.set(ch.hi.instanceColor.array.subarray(0, k * 3), n * 3);
        n += k;
      }
      m.count = n;
      m.visible = n > 0;
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true;
      if (col) { m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, n * 3); m.instanceColor.needsUpdate = true; }
    }
    // Uzaktaki küçük ayrıntı bölgelerini gizle
    for (const ch of this.chunks) {
      const d = Math.hypot(ch.x - camPos.x, ch.z - camPos.z) - ch.r;
      ch.im.visible = d < ch.max && !ch.lod?.far && !(shut && outside(ch)); // sade görünüşe geçen bölge iki kez çizilmesin
      if (ch.im.visible && (ch.im.geometry === this.nearBlade || ch.im.geometry === this.farBlade)) {
        const lim = this.meadowDensity < 0.5 ? 18 : this.meadowDensity < 1 ? 26 : 39; // gecikmeli geçiş
        ch.im.geometry = d > lim + (ch.im.geometry === this.nearBlade ? 3 : 0) ? this.farBlade : this.nearBlade;
      }
    }
    this.sky.position.copy(camPos);
    if (this.sky.material.uniforms.time) this.sky.material.uniforms.time.value = t;
    // Gölge kamerasını ışık uzayında texel ızgarasına oturt: yürürken gölge kenarları kıpırdamaz
    const tx = this.shadowTexel;
    const r = Math.round(focus.dot(this.sunRight) / tx) * tx;
    const u = Math.round(focus.dot(this.sunUp) / tx) * tx;
    const f = focus.dot(this.sunDir);
    const snapped = this.tmpV || (this.tmpV = new THREE.Vector3());
    snapped.copy(this.sunRight).multiplyScalar(r).addScaledVector(this.sunUp, u).addScaledVector(this.sunDir, f);
    // Uzağa gidince (harita yolculuğu, ağıldan çıkış) gölge haritası sırasını beklemeden yenilenir: eski yerin gölgesi bir an bile görünmesin
    if (this.sun.target.position.distanceToSquared(snapped) > 100) this.renderer.shadowMap.needsUpdate = true;
    this.sun.position.copy(snapped).addScaledVector(this.sunDir, 160);
    this.sun.target.position.copy(snapped);
    this.sun.target.updateMatrixWorld();
    for (const f of this.fires) {
      f.light.intensity = (34 + Math.sin(t * 13) * 5 + Math.sin(t * 7.3) * 4) * (1 + 1.5 * (1 - this.daylight)); // gecede ateş çevresini belirgin aydınlatır
      f.flames.forEach((fl, i) => {
        const k = 1 + Math.sin(t * (9 + i * 3) + i) * 0.15;
        fl.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k));
        fl.rotation.y = t * (1 + i);
      });
    }
    this.lairLight.intensity = 60 + Math.sin(t * 2.1) * 15;
    // Polen: oyuncunun etrafında sarılan, yavaş süzülen noktalar (yağmurda ve gece söner; gecenin ateş böcekleri fauna.js'te)
    this.pollen.material.opacity = 0.55 * (1 - Math.min(1, (this.storm || 0) * 1.6)) * THREE.MathUtils.smoothstep(this.daylight ?? 1, 0.15, 0.55); this.pollen.visible = this.pollen.material.opacity > 0.02;
    const p = this.pollen.geometry.attributes.position, b = this.pollenBase;
    for (let i = 0; i < p.count; i++) {
      const bx = b[i * 3] + Math.sin(t * 0.3 + i) * 1.5 + t * 0.6;
      const bz = b[i * 3 + 2] + Math.cos(t * 0.25 + i * 1.3) * 1.5;
      const x = focus.x + ((((bx - focus.x) % 60) + 90) % 60) - 30;
      const z = focus.z + ((((bz - focus.z) % 60) + 90) % 60) - 30;
      p.setXYZ(i, x, heightAt(x, z) + 0.3 + b[i * 3 + 1] * 0.5 + Math.sin(t * 0.8 + i) * 0.3, z);
    }
    p.needsUpdate = true;
    this.updateButterflies(t, focus);
    this.lastFocus = focus; this.lastT = t; this.syncLight(dt); this.lake.wade(focus, dt);
  }

  /** Ek ışık kaynağı açmadan gece aydınlatması: in ateşinin tek ışığı, oyuncuya en yakın mangala taşınır (sönerek ve yanarak geçer). */
  roamLight(dt) {
    const L = this.lairLight, f = this.lastFocus, night = 1 - this.daylight; if (!f) return;
    let best = null, bd = 34; if (!this.under && Math.hypot(f.x - this.lairHome.x, f.z - this.lairHome.z) > 48) for (const s of flameSpots) { const d = Math.hypot(s[0] - f.x, s[2] - f.z) + (s === this.spot ? -3 : 0); if (d < bd) { bd = d; best = s; } }
    if (best !== this.spot) { this.spotK = Math.max(0, (this.spotK ?? 1) - dt * 3); if (this.spotK <= 0) { this.spot = best; if (best) { L.position.set(best[0], best[1] + 0.9, best[2]); L.distance = 24; L.color.set(best[3] || '#ff9a3c'); if (L.color.r > L.color.b) L.color.lerp(this.ember ||= new THREE.Color('#ffa648'), 0.55); } else { L.position.copy(this.lairHome); L.distance = 45; L.color.set('#ff5a2a'); } } }
    else this.spotK = Math.min(1, (this.spotK ?? 1) + dt * 2);
    L.intensity = this.spot ? (10 + 46 * night) * (this.spot[4] || 1) * this.spotK * (0.9 + 0.1 * Math.sin(this.lastT * 11) + 0.06 * Math.sin(this.lastT * 17.3)) : L.intensity * this.spotK;
  }

  /** Su ve uzak gölge ışığın o anki rengini ve yönünü izler; çevre haritası gerektiğinde yenilenir. */
  syncLight(dt) {
    const w = this.waterUni, s = this.sun, h = this.hemi, E = this.scene.environmentIntensity || 0.01;
    w.uSky.value = 0.95 / E; w.uSunCol.value.copy(s.color).multiplyScalar(Math.min(1.2, s.intensity * 0.27));
    w.uBank.value.copy(s.color).multiplyScalar(s.intensity * 0.13); const c = this.tmpCol.copy(h.color).multiplyScalar(h.intensity * 0.32); w.uBank.value.add(c);
    const f = this.terrain.userData.far?.value; if (f) { f.x = this.sunDir.x; f.y = this.sunDir.y; f.z = this.sunDir.z; }
    this.roamLight(dt);
    this.env?.update(this, dt);
  }
}
