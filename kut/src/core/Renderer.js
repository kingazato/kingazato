import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Grafik kalite seviyeleri. */
export const QUALITY = {
  low: { name: 'Düşük', pr: 1, shadow: 1024, post: false, ao: false, grass: 0.4 },
  mid: { name: 'Orta', pr: 1.25, shadow: 2048, post: true, ao: false, grass: 0.7 },
  high: { name: 'Yüksek', pr: 2, shadow: 4096, post: true, ao: true, grass: 1 },
};
export const LEVELS = ['low', 'mid', 'high'];

// Renk düzeltme: doygunluk, sıcaklık, hafif kontrast ve kenar kararması
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.32 },
    uSat: { value: 1.12 },
    uWarm: { value: 0.03 },
  },
  vertexShader: `varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVignette; uniform float uSat; uniform float uWarm; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat);
      c.rgb *= vec3(1.0 + uWarm, 1.0 + uWarm * 0.3, 1.0 - uWarm);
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
    r.toneMappingExposure = 0.9;
    container.appendChild(r.domElement);
    this.r = r;
    this.scene = scene;
    this.camera = camera;
    this.composer = null;
    this.level = null;
    this.mobile = false;
  }

  get domElement() { return this.r.domElement; }

  setQuality(level, sun) {
    const q = QUALITY[level];
    this.level = level;
    this.q = q;
    // Telefonda düşük kalitede bile ekran çok bulanık olmasın
    this.r.setPixelRatio(Math.min(devicePixelRatio, this.mobile ? Math.max(q.pr, 1.5) : q.pr));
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
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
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

  render() {
    if (this.composer) this.composer.render();
    else this.r.render(this.scene, this.camera);
  }
}
