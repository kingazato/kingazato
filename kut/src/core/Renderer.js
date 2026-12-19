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
  low: { name: 'Düşük', pr: 1, shadow: 1024, shadowExt: 30, shadowSoft: 2, post: false, ao: false, grass: 0.4, detail: 0.7, treeLod: 80, terrLod: 0.8, life: false, glitter: 0 },
  mid: { name: 'Orta', pr: 1.25, shadow: 2048, shadowExt: 40, shadowSoft: 3, post: true, ao: false, grass: 0.7, detail: 1, treeLod: 110, terrLod: 1, life: false, glitter: 0 },
  high: { name: 'Yüksek', pr: 2, shadow: 4096, shadowExt: 52, shadowSoft: 3.5, post: true, ao: true, grass: 1, detail: 1.35, treeLod: 150, terrLod: 1.3, life: true, glitter: 1 },
};
export const LEVELS = ['low', 'mid', 'high'];

// Renk düzeltme: doygunluk, sıcaklık, hafif kontrast ve kenar kararması
// Ton eşlemeden önce (doğrusal HDR) uygulanır: kontrast log uzayında orta griye göre yapılır.
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.26 },
    uSat: { value: 1.08 },
    uWarm: { value: 0.025 },
    uContrast: { value: 1.1 },
  },
  vertexShader: `varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVignette; uniform float uSat; uniform float uWarm; uniform float uContrast; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      // Sinematik kontrast: orta gri (0.18) sabit, koyular koyulaşır, açıklar açılır
      c.rgb = 0.18 * pow(max(c.rgb, vec3(1e-5)) / 0.18, vec3(uContrast));
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat);
      // Ayrık tonlama: gölgeler hafif serin, aydınlık yerler sıcak
      float hi = smoothstep(0.04, 0.5, l);
      c.rgb *= mix(vec3(0.96, 1.0, 1.05), vec3(1.0 + uWarm, 1.0 + uWarm * 0.3, 1.0 - uWarm), hi);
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
      this.composer.renderTarget1.dispose();
      this.composer.renderTarget2.dispose();
      this.composer = null;
    }
    if (q.post) this.buildComposer(q);
    this.resize();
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
      // Saydam efektler (kılıç izi, şok dalgası, parçacıklar) gölge hesabına girmesin; yoksa kararıyorlar
      const hide = ao._overrideVisibility.bind(ao);
      ao._overrideVisibility = () => {
        hide();
        this.scene.traverse((o) => {
          const m = o.material;
          if (o.visible && m && !Array.isArray(m) && m.transparent && !m.depthWrite) { o.visible = false; ao._visibilityCache.push(o); }
        });
      };
      ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1, samples: 12 });
      c.addPass(ao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.35, 0.5, 1.5);
    c.addPass(this.bloom);
    c.addPass(new ShaderPass(GradeShader));
    c.addPass(new OutputPass());
    this.composer = c;
  }

  resize() {
    this.r.setSize(innerWidth, innerHeight);
    // Efekt katmanları sıfır boyutta kurulduysa yeniden kur
    if (this.composer && this.composer.renderTarget1.width < 2 && innerWidth > 0) {
      this.composer.renderTarget1.dispose();
      this.composer.renderTarget2.dispose();
      this.composer = null;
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

  render() {
    if (this.composer) this.composer.render();
    else this.r.render(this.scene, this.camera);
  }
}
