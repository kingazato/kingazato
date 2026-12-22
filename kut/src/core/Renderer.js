import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Grafik kalite seviyeleri. */
export const QUALITY = {
  // shadowExt: gölge kameranın oyuncu çevresinde kapsadığı yarıçap (m); küçük harita dar alanı keskin tutar
  // detail: ot/çiçek/çalı/saz çizim mesafesi çarpanı; treeLod: ağaçların tam ayrıntılı kaldığı mesafe (m)
  // terrLod: arazi ayrıntı eşiği çarpanı; life: kelebekler; glitter: gölde güneş parıltısı
  low: { name: 'Düşük', pr: 1, shadow: 1024, shadowExt: 30, shadowSoft: 2, post: false, ao: false, grass: 0.4, detail: 0.53, treeLod: 50, terrLod: 0.64, life: false, glitter: 0 },
  mid: { name: 'Orta', pr: 1.25, shadow: 2048, shadowExt: 40, shadowSoft: 3, post: true, ao: false, grass: 0.7, detail: 1, treeLod: 76, terrLod: 1, life: false, glitter: 0 },
  high: { name: 'Yüksek', pr: 2, shadow: 4096, shadowExt: 52, shadowSoft: 3.5, post: true, ao: true, grass: 1, detail: 1.35, treeLod: 120, terrLod: 1.3, life: true, glitter: 1 },
};
export const LEVELS = ['low', 'mid', 'high'];

// Renk düzeltme: doygunluk, sıcaklık, hafif kontrast ve kenar kararması
// Ton eşlemeden önce (doğrusal HDR) uygulanır: kontrast log uzayında orta griye göre yapılır.
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.26 },
    uSat: { value: 0.93 },
    sunUV: { value: new THREE.Vector3() },
    delta: { value: new THREE.Vector2() },
    uWarm: { value: 0.025 },
    uContrast: { value: 1.055 },
  },
  vertexShader: `varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 sunUV; uniform vec2 delta; uniform sampler2D tDiffuse; uniform float uVignette; uniform float uSat; uniform float uWarm; uniform float uContrast; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      // Hafif keskinleştirme (4 komşu ortalamasından fark)
      vec3 avg = .25 * (texture2D(tDiffuse, vUv + vec2(delta.x, 0.)).rgb + texture2D(tDiffuse, vUv - vec2(delta.x, 0.)).rgb +
         texture2D(tDiffuse, vUv + vec2(0., delta.y)).rgb + texture2D(tDiffuse, vUv - vec2(0., delta.y)).rgb);
      c.rgb += clamp((c.rgb - avg) * .31, -.16 * c.rgb, .16 * c.rgb);
      #ifdef SUNBEAMS
      // Güneş huzmeleri (yalnız yüksek kalite): ekran uzayında güneşe doğru 12 örnek
      if (sunUV.z > .001) {
        vec2 ray = sunUV.xy - vUv;
        float seed = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837))));
        float scatter = 0.;
        for (int i = 0; i < 12; i++) {
          float k = (float(i) + seed) / 12.;
          vec3 col = texture2D(tDiffuse, vUv + ray * k * .64).rgb;
          scatter += smoothstep(.58, 1.58, dot(col, vec3(.31, .59, .1))) * (1. - k * .65);
        }
        c.rgb += sunUV.z * vec3(1., .62, .28) * scatter * .011 * exp(-3.4 * length(ray));
      }
      #endif
      // Sinematik kontrast: orta gri (0.18) sabit, koyular koyulaşır, açıklar açılır
      c.rgb = 0.18 * pow(max(c.rgb, vec3(1e-5)) / 0.18, vec3(uContrast));
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat);
      // Ayrık tonlama: gölgeler hafif serin, aydınlık yerler sıcak
      float hi = smoothstep(0.04, 0.5, l);
      c.rgb *= mix(vec3(0.88, 1.01, 1.16), vec3(1.0 + uWarm, 1.0 + uWarm * 0.3, 1.0 - uWarm), hi);
      vec2 d = vUv - 0.5;
      c.rgb *= clamp(1.0 - dot(d, d) * uVignette * 2.4, 0.0, 1.0);
      gl_FragColor = c;
    }`,
};

export class Renderer {
  constructor(container, scene, camera) {
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setSize(innerWidth, innerHeight);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.92;
    container.appendChild(r.domElement);
    this.r = r;
    this.scene = scene;
    this.camera = camera;
    this.composer = null;
    this.level = null;
    this.mobile = false;
    // Dinamik çözünürlük: kare hızı düşünce piksel oranı kendiliğinden azalır, düzelince geri gelir
    this.scale = 1;
    this.adaptT = 0;
    this.adaptN = 0;
    this.goodWindows = 0;
  }

  get domElement() { return this.r.domElement; }

  setQuality(level, sun) {
    const q = { ...QUALITY[level], samples: 4 };
    if (this.mobile) {
      // Telefon profili: ekran zaten küçük ve yoğun; ağır efektler kare hızını öldürür.
      // Ortam gölgesi (GTAO) kapalı, gölge haritası en çok 2048, çözünürlük sınırlı.
      q.pr = { low: 1.25, mid: 1.5, high: 1.75 }[level];
      q.shadow = Math.min(q.shadow, 2048);
      // Yüksekte gölge alanı biraz geniş (2048 haritada hâlâ keskin), diğerlerinde 40 m
      q.shadowExt = Math.min(q.shadowExt, level === 'high' ? 46 : 40);
      q.ao = false;
      q.samples = 2;
    }
    // Kayan noktalı renk tamponu yoksa (bazı eski telefonlar) efekt katmanı kurma
    q.post &&= this.r.extensions.has('EXT_color_buffer_float') || this.r.extensions.has('EXT_color_buffer_half_float');
    this.keyLight = sun;
    // Telefonda ve düşük kalitede gölge haritası iki karede bir çizilir (gölge geçişi çağrıların ~üçte biri);
    // gölge matrisi de haritayla birlikte güncellendiği için kayma olmaz, hareketli gölge yalnız 1 kare gecikir
    this.shadowEvery = this.mobile || level === 'low' ? 2 : 1;
    this.r.shadowMap.autoUpdate = this.shadowEvery === 1;
    this.r.shadowMap.needsUpdate = true;
    this.frameN = 0;
    this.level = level;
    this.q = q;
    this.basePr = Math.min(devicePixelRatio, q.pr);
    this.scale = 1;
    this.goodWindows = 0;
    this.r.setPixelRatio(this.basePr);
    if (sun && sun.shadow.mapSize.x !== q.shadow) {
      sun.shadow.mapSize.set(q.shadow, q.shadow);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    if (this.composer) {
      this.disposeComposer();
    }
    if (q.post) this.buildComposer(q);
    this.resize();
  }

  /** Tüm efekt katmanlarını (bloom/GTAO hedefleri dahil) serbest bırakır. */
  disposeComposer() {
    for (const p of this.composer.passes) p.dispose?.();
    this.composer.dispose();
    this.composer = null;
  }

  buildComposer(q) {
    const size = this.r.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: q.samples ?? 4 });
    const c = new EffectComposer(this.r, rt);
    c.addPass(new RenderPass(this.scene, this.camera));
    if (q.ao) {
      const ao = new GTAOPass(this.scene, this.camera, size.x, size.y);
      ao.output = GTAOPass.OUTPUT.Default;
      ao.blendIntensity = 0.85;
      // Saydam efektler (kılıç izi, şok dalgası, parçacıklar) gölge hesabına girmesin; yoksa kararıyorlar.
      // Yaprak kartları da girmez: bu geçiş saydamlığı bilmez, kartları kara dörtgen olarak gölgelerdi
      const hide = ao._overrideVisibility.bind(ao);
      ao._overrideVisibility = () => {
        hide();
        this.scene.traverse((o) => {
          const m = o.material;
          if (o.visible && m && !Array.isArray(m) && ((m.transparent && !m.depthWrite) || m.alphaTest > 0)) { o.visible = false; ao._visibilityCache.push(o); }
        });
      };
      ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1, samples: 12 });
      c.addPass(ao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.105, 0.35, 1.46);
    c.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    if (this.level === 'high' && !this.mobile) this.grade.material.defines.SUNBEAMS = 1; // telefonda tam ekran 12 örnek pahalı
    c.addPass(this.grade);
    c.addPass(new OutputPass());
    this.composer = c;
  }

  resize() {
    this.r.setSize(innerWidth, innerHeight);
    // Efekt katmanları sıfır boyutta kurulduysa yeniden kur
    if (this.composer && this.composer.renderTarget1.width < 2 && innerWidth > 0) {
      this.disposeComposer();
      this.buildComposer(this.q);
    }
    if (this.composer) {
      this.composer.setPixelRatio(this.r.getPixelRatio());
      this.composer.setSize(innerWidth, innerHeight);
    }
  }

  /** Her karede çağrılır: 2 saniyelik pencerelerde kare hızını ölçer, çözünürlüğü ayarlar. */
  adapt(dt) {
    this.adaptT += dt;
    this.adaptN++;
    if (this.adaptT < 2) return;
    const fps = this.adaptN / this.adaptT;
    this.adaptT = 0;
    this.adaptN = 0;
    let next = this.scale;
    if (fps < 40 && this.scale > 0.6) { next = Math.max(0.6, this.scale - 0.1); this.goodWindows = 0; }
    else if (fps > 56 && this.scale < 1) { if (++this.goodWindows >= 3) { next = Math.min(1, this.scale + 0.1); this.goodWindows = 0; } }
    else this.goodWindows = 0;
    if (next === this.scale) return;
    this.scale = next;
    const pr = Math.max(0.75, this.basePr * next);
    this.r.setPixelRatio(pr);
    this.resize();
  }

  /**
   * Sahnedeki bütün malzemeleri (ekrana henüz girmemiş olanları da) arka planda derler; oyun sırasında ilk
   * bakışta takılma olmaz. Program anahtarı çizim hedefine bağlı olduğundan gerçek hedef takılıyken derlenir.
   */
  warm() {
    const was = this.r.getRenderTarget();
    if (this.composer) this.r.setRenderTarget(this.composer.renderTarget1);
    let p = null;
    try { p = this.r.compileAsync(this.scene, this.camera); } catch (e) { console.warn('Ön derleme atlandı', e); }
    this.r.setRenderTarget(was);
    return p?.catch?.(() => {});
  }

  render() {
    if (this.shadowEvery > 1 && ++this.frameN % this.shadowEvery === 0) this.r.shadowMap.needsUpdate = true;
    if (this.composer) {
      const u = this.grade.uniforms, sun = this.keyLight;
      u.delta.value.set(1 / this.composer.readBuffer.width, 1 / this.composer.readBuffer.height);
      if (sun && this.grade.material.defines.SUNBEAMS) {
        // Güneşin ekrandaki yeri; ufka yakın ve güçlü güneşte huzme, ekran dışına çıkınca söner
        this.camera.updateMatrixWorld();
        const v = u.sunUV.value.subVectors(sun.position, sun.target.position).normalize();
        const k = THREE.MathUtils.smoothstep(v.y, 0.04, 0.24) * THREE.MathUtils.smoothstep(sun.intensity, 1.1, 3.1);
        v.transformDirection(this.camera.matrixWorldInverse);
        if (v.z < -0.1) {
          v.applyMatrix4(this.camera.projectionMatrix);
          v.set(0.5 + 0.5 * v.x, 0.5 + 0.5 * v.y, k * (1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(v.x), Math.abs(v.y)), 0.8, 1.3)));
        } else v.z = 0;
      }
      this.composer.render();
    }
    else this.r.render(this.scene, this.camera);
  }
}
