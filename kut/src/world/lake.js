import { PEEK } from './rock.js';
import * as THREE from 'three';
import { WORLD, PLACES } from './Terrain.js';
import { mulberry32 } from '../util/noise.js';
import { wind } from './wind.js';

/**
 * V56 · Ak Göl'ün suyu baştan yazıldı.
 *
 * Yansıma gerçek: göl yüzeyinin altına konan ikinci kamera gökyüzünü, araziyi, dağları, kıyı ağaçlarını ve kayaları
 * (yalnız MIRROR katmanı) küçük bir hedefe çizer; yüzey bunu dalganın eğimi kadar kaydırarak okur (Mirror).
 * Orta ayarda aynı katman gölün ortasından küçük bir küp haritaya, arada bir çizilir (Probe). Düşükte yalnız gök haritası kullanılır.
 * Dalga dokusu gerçek su gibi: rüzgâr yönüne dağılmış 60 sinüs dalgasının toplamı (döşenebilir, tekrar eden çizgi oluşmaz).
 * Renk: suyun içinden geçilen yol kadar soğurma; sığda dip görünür, derinde koyu petrol.
 */
export const MIRROR = 3;
const L = PLACES.lake, W = WORLD.water, S = WORLD.size;

/** Döşenebilir dalga eğimi (rg: eğim / 4σ). Boyu dağınık ama yönü rüzgâra yakın dalgalar. */
function waveTexture(N = 256, seed = 11) {
  const rnd = mulberry32(seed), X = new Float32Array(N * N), Y = new Float32Array(N * N), sin = new Float32Array(N); for (let i = 0; i < N; i++) sin[i] = Math.cos((i / N) * Math.PI * 2);
  for (let w = 0; w < 60; w++) {
    const k = 2.5 * 1.052 ** w, a = (rnd() + rnd() + rnd() - 1.5) * 1.5 + 0.5, kx = Math.round(k * Math.cos(a)), ky = Math.round(k * Math.sin(a)), l = Math.hypot(kx, ky); if (!l || l > N / 4) continue;
    const amp = (0.6 + 0.8 * rnd()) / l ** 0.12, ax = (amp * kx) / l, ay = (amp * ky) / l, ph = (rnd() * N) | 0;
    for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) { const v = sin[(((kx * i + ky * j + ph) % N) + N) % N]; X[p] += ax * v; Y[p] += ay * v; }
  }
  let q = 0; for (let p = 0; p < N * N; p++) q += X[p] * X[p] + Y[p] * Y[p]; const s = 128 / (4 * Math.sqrt(q / (2 * N * N)));
  const D = new Uint8Array(N * N * 4), c = (v) => Math.max(0, Math.min(255, 128 + v * s)); for (let p = 0; p < N * N; p++) { D[p * 4] = c(X[p]); D[p * 4 + 1] = c(Y[p]); D[p * 4 + 2] = 128; D[p * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

/** Suyun derinliği: arazinin kendi köşelerinden, kayan noktalı (kıyı çizgisi basamaklanmaz). */
function depthTexture({ H, N }) {
  const D = new Uint16Array(N * N); for (let i = 0; i < N * N; i++) D[i] = THREE.DataUtils.toHalfFloat(Math.max(-20, Math.min(20, W - H[i])));
  const t = new THREE.DataTexture(D, N, N, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export class Lake {
  constructor(world) {
    this.world = world; const n = world.terrain.userData.grid.N;
    this.uni = {
      uTime: wind.uTime, uDepth: { value: depthTexture(world.terrain.userData.grid) }, uWave: { value: waveTexture() }, uMap: { value: new THREE.Vector2(((n - 1) / n) / S, 0.5) },
      uMode: { value: 0 }, uPlane: { value: null }, uPlaneM: { value: new THREE.Matrix4() }, uCube: { value: null }, uProj: { value: new THREE.Vector2(1, 1) },
      uSunDir: { value: world.sunDir }, uSunCol: { value: new THREE.Color('#fff1d6') }, uSky: { value: 1 }, uBank: { value: new THREE.Color() }, uGlitter: { value: 0 }, uWade: { value: new THREE.Vector4(0, 0, 0, 0) },
    };
    const geo = new THREE.PlaneGeometry(S, S).rotateX(-Math.PI / 2);
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, metalness: 0, transparent: true, premultipliedAlpha: true });
    m.onBeforeCompile = (sh) => this.patch(sh);
    m.customProgramCacheKey = () => 'kut-lake';
    this.mesh = new THREE.Mesh(geo, m); this.mesh.position.y = W; this.mesh.receiveShadow = true; this.mesh.name = 'su';
    this.box = new THREE.Box3(new THREE.Vector3(L.x - 48, W - 0.1, L.z - 48), new THREE.Vector3(163, W + 0.1, L.z + 48));
    this.cam = new THREE.PerspectiveCamera(); this.cam.layers.set(MIRROR); this.frus = new THREE.Frustum(); this.m4 = new THREE.Matrix4(); this.n = 0; this.quality(null);
  }

  /** Kalite ayarı: 0 yalnız gök, 1 küp harita, 2 gerçek ayna. */
  quality(q, mobile = false) {
    this.want = !q || (q.grass ?? 1) < 0.5 || !q.post ? 0 : (q.grass ?? 1) < 0.9 && !q.glitter ? 1 : 2; this.mobile = mobile; this.uni.uGlitter.value = q?.glitter ?? 0;
    if (this.want < 2) this.drop(); if (this.want < 1) this.uni.uMode.value = 0;
  }
  /** Cihaz yetişemezse ayna kapanır, küp haritaya döner. */
  ease(on) { this.eased = on; if (on) this.drop(); }
  drop() { this.plane?.dispose(); this.plane = null; this.uni.uPlane.value = null; if (this.uni.uMode.value === 2) this.uni.uMode.value = this.cube ? 1 : 0; }
  /** Grafik bağlamı yenilenince hedefler baştan kurulur. */
  rebuild() { this.plane?.dispose(); this.cube?.dispose(); this.plane = this.cube = null; this.uni.uPlane.value = this.uni.uCube.value = null; this.uni.uMode.value = 0; }

  /** Aynada görünecek nesneler: gökyüzü, arazi, dağlar, kayalar ve göl çevresindeki ağaçların sade hâli. */
  stage() {
    const w = this.world, sc = w.scene, near = new THREE.Vector3(), on = (o) => o.layers.enable(MIRROR);
    sc.traverse((o) => { if (o.isLight) on(o); }); on(w.sky); w.terrain.traverse(on);
    for (const o of sc.children) {
      if (!o.isMesh || !o.geometry || o === this.mesh) continue; const sp = o.boundingSphere || (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere));
      near.copy(sp.center).applyMatrix4(o.matrixWorld); const rock = o.material.userData?.rock && !o.name.startsWith('lo');
      if (o.name === 'dag' || o.userData.mirror || (rock && Math.hypot(near.x - 100, near.z - L.z) - sp.radius * 0.5 < 72)) on(o);
    }
    const M = new THREE.Matrix4(), C = new THREE.Color();
    for (const G of w.loGroups) {
      const src = []; for (const ch of G.chunks) for (let i = 0; i < ch.hi.count; i++) { ch.hi.getMatrixAt(i, M); const d = Math.hypot(M.elements[12] - 95, M.elements[14] - L.z); if (d < 118 && M.elements[13] > W) src.push([ch.hi, i]); }
      if (!src.length || G.mesh.material.userData?.rock) continue;
      const im = new THREE.InstancedMesh(G.mesh.geometry, G.mesh.material, src.length); src.forEach(([h, i], k) => { h.getMatrixAt(i, M); im.setMatrixAt(k, M); if (h.instanceColor) { h.getColorAt(i, C); im.setColorAt(k, C); } });
      im.layers.set(MIRROR); im.name = 'ayna'; im.receiveShadow = false; im.frustumCulled = false; im.matrixAutoUpdate = false; sc.add(im);
    }
    this.staged = true;
  }

  /** Ana çizimden hemen önce çağrılır. Göl görünmüyorsa hiçbir şey yapmaz. */
  draw(r, scene, camera) {
    const w = this.world, off = w.free || w.under || w.cave?.on || camera.position.y < W + 0.15; this.mesh.visible = !w.free;
    if (!this.want || off) return;
    if (!this.staged) this.stage();
    camera.updateMatrixWorld(); const p = camera.position, d = Math.hypot(p.x - 100, p.z - L.z); if (d > 190) return;
    this.frus.setFromProjectionMatrix(this.m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); if (!this.frus.intersectsBox(this.box)) return;
    const s = r.shadowMap, au = s.autoUpdate, nu = s.needsUpdate, t = r.getRenderTarget(), mu = scene.matrixWorldAutoUpdate, cm = [r.getClearAlpha()], cc = r.getClearColor(this.cc ||= new THREE.Color());
    s.autoUpdate = s.needsUpdate = false; scene.matrixWorldAutoUpdate = false; this.mesh.visible = false; r.setClearColor(scene.fog.color, 1);
    const tm = r.toneMapping, pk = PEEK.value.x, fi = w.terrain.userData.fine, f0 = fi.value; r.toneMapping = THREE.NoToneMapping; PEEK.value.x = 0; fi.value = 0;
    if (this.want === 2 && !this.eased) this.drawPlane(r, scene, camera); else this.drawProbe(r, scene);
    r.toneMapping = tm; PEEK.value.x = pk; fi.value = f0; r.setClearColor(cc, cm[0]); s.autoUpdate = au; s.needsUpdate = nu; scene.matrixWorldAutoUpdate = mu; this.mesh.visible = true; r.setRenderTarget(t);
  }

  drawPlane(r, scene, camera) {
    // Telefonda iki karede bir: yüzey aynayı çizildiği andaki matrisle okur, kayma olmaz
    if (this.plane && this.mobile && this.uni.uMode.value === 2 && ++this.n % 2) return;
    const b = r.getDrawingBufferSize(this.v2 ||= new THREE.Vector2()), k = this.mobile ? 0.42 : 0.5, pw = Math.max(64, Math.round(b.x * k)), ph = Math.max(64, Math.round(b.y * k));
    if (!this.plane) { this.plane = new THREE.WebGLRenderTarget(pw, ph, { type: THREE.HalfFloatType, samples: this.mobile ? 0 : 4 }); this.uni.uPlane.value = this.plane.texture; } else if (this.plane.width !== pw || this.plane.height !== ph) this.plane.setSize(pw, ph);
    const c = this.cam, e = camera.matrixWorld.elements, V = this.v3 ||= new THREE.Vector3();
    c.position.set(e[12], 2 * W - e[13], e[14]); c.up.set(e[4], -e[5], e[6]); c.near = camera.near; c.far = camera.far; c.lookAt(V.set(e[12] - e[8], 2 * W - (e[13] - e[9]), e[14] - e[10])); c.updateMatrixWorld();
    c.projectionMatrix.copy(camera.projectionMatrix);
    this.uni.uPlaneM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // Suyun altında kalan her şeyi kesen eğik yakın düzlem (Lengyel)
    const pl = (this.pl ||= new THREE.Plane()).setFromNormalAndCoplanarPoint(V.set(0, 1, 0), (this.v4p ||= new THREE.Vector3(0, W - 0.06, 0))).applyMatrix4(c.matrixWorldInverse), P = c.projectionMatrix.elements;
    const cp = (this.c4 ||= new THREE.Vector4()).set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), qx = (Math.sign(cp.x) + P[8]) / P[0], qy = (Math.sign(cp.y) + P[9]) / P[5], qw = (1 + P[10]) / P[14];
    cp.multiplyScalar(2 / (cp.x * qx + cp.y * qy - cp.z + cp.w * qw)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    r.setRenderTarget(this.plane); r.clear(); r.render(scene, c); this.uni.uMode.value = 2;
    this.uni.uProj.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]);
  }

  drawProbe(r, scene) {
    if (!this.cube) {
      this.cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      this.eye = new THREE.CubeCamera(0.5, 2000, this.cube); this.eye.position.set(L.x, W + 1.2, L.z); this.eye.coordinateSystem = r.coordinateSystem; this.eye.updateCoordinateSystem(); this.eye.updateMatrixWorld(true); this.face = 0; this.rest = 0; this.sun0 = new THREE.Vector3(9, 0, 0);
      this.eye.children.forEach((c) => c.layers.set(MIRROR)); this.uni.uCube.value = this.cube.texture;
    }
    // İlkinde bütün yüzler, sonra güneş ya da hava değiştikçe kare başına tek yüz
    if (this.uni.uMode.value !== 1) { for (let i = 0; i < 6; i++) this.oneFace(r, scene, i); this.uni.uMode.value = 1; this.sun0.copy(this.world.sunDir); this.storm0 = this.world.storm; return; }
    if (this.face >= 6) { if (++this.rest < 90 || (this.sun0.dot(this.world.sunDir) > 0.9993 && Math.abs(this.storm0 - this.world.storm) < 0.05)) return; this.face = 0; this.rest = 0; this.sun0.copy(this.world.sunDir); this.storm0 = this.world.storm; }
    this.oneFace(r, scene, this.face++);
  }
  oneFace(r, scene, i) { const t = this.cube.texture; t.generateMipmaps = i === 5; r.setRenderTarget(this.cube, i); r.clear(); r.render(scene, this.eye.children[i]); }

  /** Kıyıda yürüyen oyuncunun çevresinde halka dalga. */
  wade(pos, dt) {
    const w = this.uni.uWade.value; if (!pos) return; const deep = W - pos.y, mv = Math.hypot(pos.x - w.x, pos.z - w.y); w.x = pos.x; w.y = pos.z;
    const k = deep > 0.02 && deep < 2 && mv < 2 ? Math.min(1, (mv / Math.max(dt, 1e-3)) / 4) * 0.85 + 0.15 : 0; w.z += (k - w.z) * Math.min(1, dt * (k > w.z ? 6 : 1.5));
  }

  patch(sh) {
    Object.assign(sh.uniforms, this.uni);
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `uniform float uTime, uSky, uGlitter; uniform int uMode; uniform highp sampler2D uDepth; uniform sampler2D uWave, uPlane; uniform samplerCube uCube; uniform highp mat4 uPlaneM; uniform vec2 uMap, uProj; uniform vec3 uSunDir, uSunCol, uBank; uniform vec4 uWade; varying highp vec3 vWPos;
      vec2 kSlope(vec2 p) { return texture2D(uWave, p).rg * 2. - 1.004; }
      float kHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float kNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(kHash(i), kHash(i + vec2(1., 0.)), f.x), mix(kHash(i + vec2(0., 1.)), kHash(i + 1.), f.x), f.y); }
      ` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        highp vec2 wp = vWPos.xz; float depth = texture2D(uDepth, wp * uMap.x + uMap.y).r;
        if (depth <= 0.) discard;
        vec3 eye = normalize(vWPos - cameraPosition); float eyeDist = distance(vWPos, cameraPosition);
        // Dere: çağlayandan göle akan şerit
        float river = smoothstep(116., 128., wp.x), foot = length((wp - vec2(157.4, 80.)) * vec2(1., .72));
        // Işığın suda aldığı yol: bakış (kırılmış) + güneşin inişi
        float cosR = sqrt(1. - (1. - eye.y * eye.y) / 1.777), path = depth * (1. / cosR + .85), T = dot(exp(-path * vec3(.95, .36, .3)), vec3(.25, .45, .3));
        // Suyun kendi rengi (asılı tanecikten dönen ışık): sığda yeşile çalar, derinde petrol
        diffuseColor.rgb = mix(vec3(.052, .125, .085), vec3(.012, .062, .068), smoothstep(.2, 3.2, depth)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .15, .14), river * .5);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float t = uTime, near = 1. / (1. + eyeDist * .02), gust = kNoise(wp * .045 + t * vec2(.05, .03)) * .65 + kNoise(wp * vec2(.13, .19) - t * .07) * .35, rough = (.4 + 1.25 * smoothstep(.3, .75, gust)) * (1. + 1.9 * kutAir.x + river * .5);
        vec2 sl = kSlope(wp / 13. + t * vec2(.026, .019)) * .05 + kSlope(vec2(wp.y, -wp.x) / 7.1 + t * vec2(-.031, .043)) * .05 + kSlope(vec2(wp.x * .8 + wp.y * .6, wp.y * .8 - wp.x * .6) / 2.9 + t * vec2(.09, -.05)) * .06;
        sl *= rough;
        if (river > 0.) sl = mix(sl, kSlope(wp / vec2(5.2, 3.1) + t * vec2(.24, .02)) * .16 + kSlope(wp / vec2(2.4, 1.5) + t * vec2(.52, -.05)) * .14, river * .75);
        sl *= smoothstep(0., .35, depth) * .75 + .25;
        // Yürüyenin çevresinde açılan halkalar
        if (uWade.z > .01) { vec2 q = wp - uWade.xy; float r = length(q) + 1e-3; sl += q / r * sin(r * 8.5 - t * 9.) * .2 * uWade.z * exp(-r * .85) * smoothstep(.15, .5, r); }
        // Yağmur damlası halkaları
        if (kutAir.x > .04) for (int k = 0; k < 2; k++) { vec2 g = wp * (1.25 + .6 * float(k)) + float(k) * 7.3, c = floor(g); float h = kHash(c + floor(t * 1.1 + kHash(c) * 9.) * 3.1), a = fract(t * 1.1 + kHash(c) * 9.); vec2 q = fract(g) - .3 - .4 * vec2(h, kHash(c + 5.)); float r = length(q) + 1e-3, w = r - a * .42; sl += q / r * sin(w * 44.) * exp(-w * w * 260.) * (1. - a) * .5 * kutAir.x * near; }
        vec3 wn = normalize(vec3(sl.x, 1., sl.y));
        normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(.11 + eyeDist * .0011, .11, .24);')
      .replace('#include <opaque_fragment>', `
        vec3 lit = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb, vec3(1e-3)), rd = reflect(eye, wn); rd.y = max(rd.y, .02); rd = normalize(rd);
        float cosV = clamp(dot(-eye, wn), 0., 1.), F = .022 + .978 * pow(1. - cosV, 4.6), blur = clamp(eyeDist * .012, 0., 1.);
        vec3 refl;
        if (uMode == 2) {
          highp vec4 q = uPlaneM * vec4(vWPos, 1.); vec2 uv = q.xy / q.w, f = normalize(eye.xz + 1e-5), d = vec2(dot(sl, vec2(-f.y, f.x)) * max(-eye.y, .12), dot(sl, f)) * uProj * smoothstep(0., .5, depth);
          uv += vec2(-d.x, -d.y) * .95; vec2 b = vec2(0., (.004 + .016 * blur) * rough);
          uv = clamp(uv, vec2(.002), vec2(.998)); refl = texture2D(uPlane, uv).rgb * .4 + (texture2D(uPlane, clamp(uv + b, .002, .998)).rgb + texture2D(uPlane, clamp(uv - b, .002, .998)).rgb) * .3;
        } else if (uMode == 1) {
          // Kürenin içinden okuma: yansıma kıyıya oturur
          highp vec3 o = vec3(wp.x - ${L.x.toFixed(1)}, 0., wp.y - ${L.z.toFixed(1)}); highp float bq = dot(o, rd), R = 54., h = max(R * R - dot(o, o) + bq * bq, 1.), tt = max(-bq + sqrt(h), 1.);
          refl = textureCube(uCube, normalize(o + rd * tt - vec3(0., 1.2, 0.)) * vec3(-1., 1., 1.), .6 + 1.6 * blur).rgb;
        } else {
          #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
            refl = textureCubeUV(envMap, rd, .06).rgb * envMapIntensity * uSky;
          #else
            refl = fogColor;
          #endif
          // Kıyı ve ağaç kuşağının sade yansıması
          vec2 o = wp - vec2(${L.x.toFixed(1)}, ${L.z.toFixed(1)}), rh = normalize(rd.xz); float bq = dot(o, rh), h = max(3000. - dot(o, o) + bq * bq, 1.), tt = -bq + sqrt(h); vec2 at = o + rh * tt; float a = atan(at.y, at.x), top = 7.5 + 2.6 * sin(a * 5.) + 3.4 * kNoise(vec2(a * 26., 3.)) * step(.42, kNoise(vec2(a * 7., 1.)));
          refl = mix(refl, mix(uBank * vec3(.085, .1, .045), fogColor, .32), smoothstep(top + 1.6, top - 1.2, rd.y / length(rd.xz) * tt) * .9);
        }
        refl = mix(vec3(dot(refl, vec3(.24, .66, .1))), refl, .74); // suda renk gökteki kadar doygun değildir
        float A = 1. - (1. - F) * T; vec3 P = refl * F + (1. - F) * (1. - T) * lit * diffuseColor.rgb;
        // Güneş: geniş parıltı yolu (malzemenin kendi yansıması) + yakında tek tek çakan yüzler
        vec3 spec = reflectedLight.directSpecular * mix(.55, 1., uGlitter);
        if (uGlitter > 0.) {
          vec2 s2 = sl * .8 + kSlope(wp * 1.13 + t * vec2(.33, .21)) * .13 + kSlope(vec2(-wp.y, wp.x) * .83 + t * vec2(-.27, .3)) * .13; vec3 gn = normalize(vec3(s2.x, 1., s2.y));
          spec += uSunCol * smoothstep(.9976, .9996, dot(reflect(eye, gn), uSunDir)) * 5.5 * uGlitter * near * smoothstep(.1, .6, depth) * dot(lit, vec3(.4));
        }
        P += min(spec, vec3(9.));
        // Köpük: kıyıya sokulan ince çizgiler, çağlayanın dibi ve derede akan ak damarlar
        float n1 = kNoise(wp * 2.1 + t * vec2(.12, -.1)), n2 = kNoise(wp * 6.3 - t * vec2(.2, .15)), lap = .5 + .5 * sin(t * .8 + kNoise(wp * .16) * 9.);
        float foam = smoothstep(.13 + .1 * lap, .015, depth) * smoothstep(.34, .7, n1 * .6 + n2 * .4) * .75;
        foam = max(foam, smoothstep(.022, .0, abs(depth - .16 - .16 * lap)) * smoothstep(.48, .72, n1) * .4);
        if (wp.x > 112.) {
          // Akıntı hızla uzayan ince damarlar; taşların ve çağlayanın dibinde kaynayan köpük
          vec2 fl = wp * vec2(.8, 2.6) + t * vec2(1.35, 0.) + (kNoise(wp * .7 + t * vec2(.5, 0.)) - .5) * 1.6; float s1 = kNoise(fl) * .42 + kNoise(fl * vec2(2.3, 2.9) + 3.) * .34 + kNoise(fl * vec2(5.1, 7.)) * .24;
          float boil = kNoise(wp * 1.9 + vec2(t * 1.4, sin(t) * .3)) * .5 + kNoise(wp * 4.9 + vec2(t * 1.1, -t * .8)) * .32 + kNoise(wp * 11. - t) * .18, fk = smoothstep(19., 1.5, foot);
          foam = max(foam, smoothstep(.66 - .17 * fk, .86 - .1 * fk, s1 + .06 * fk) * river * (.45 + .4 * fk));
          foam = max(foam, smoothstep(.36, .72, boil + .62 * smoothstep(9., 0., foot) - .26) * smoothstep(11., 3., foot) * .92);
        }
        // Köpük dantel gibidir: kabarcık ağının telleri kalır, gözleri suyu gösterir (düz beyaz leke değil)
        { vec2 lw = wp + .28 * vec2(n2, n1); float la = 1. - abs(2. * kNoise(lw * 4.6 + t * .13) - 1.), lb = 1. - abs(2. * kNoise(lw * 10.3 - t * .17) - 1.), lace = smoothstep(.5, .95, la) * .75 + smoothstep(.45, .95, lb) * .6; foam *= mix(.62, .16 + 1.05 * lace, near); }
        foam = clamp(foam, 0., 1.); P = mix(P, lit * vec3(.74, .8, .8), foam); A = mix(A, 1., foam);
        float rim = smoothstep(0., .045, depth); P *= rim; A *= rim;
        gl_FragColor = vec4(P / max(A, 1e-3), A);`);
  }
}
