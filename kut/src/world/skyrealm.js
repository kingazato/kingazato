import * as THREE from 'three';
import { heightAt, under } from './Terrain.js';
import { valueNoise, mulberry32 } from '../util/noise.js';
import { rockGeo, rockMaterial } from './rock.js';
import { Mason } from './mason.js';
import { UnderRealm } from './underrealm.js';
import { GODS } from '../entities/godForm.js';
import { harfCiz } from '../entities/godTools.js';
import { SKY, decorate, signMaterial } from './skythemes.js';

/**
 * V57 · Göğün katları: tanrıların göğe asılı taş meydanı. Yeraltıyla aynı arayüzü taşır (Descent.js iki sahneyi de
 * aynı yolla sürer), ama her şeyi kendisidir: gökyüzü, bulut denizi ya da ilk su, meydanın taşları, tanrının tahtı.
 *  - Gökyüzü ve bulut dokusu kata girerken ekran kartında bir kez çizilir; oyun sürerken yalnız okunur (telefonda ucuz).
 *  - Bulut denizi gerçek kabartıdır: köşeler dokudaki yükseklikten kalkar, ufukta düz çizgi görünmez.
 *  - Meydanın yarıçapı değişebilir (Ülgen'in katında toprak büyür): this.R oyunun sınırıdır.
 */
const { sin, cos, PI, max, min, hypot } = Math, T = PI * 2;
const N3 = `float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1); return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + 1.), f.x), f.y), f.z); }
  float fb(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n3(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
  float bl(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * (1. - abs(n3(p) * 2. - 1.)); p = p * 2.07 + 3.7; a *= .5; } return s; }`;
/** Gökyüzü resmi: yatay eksen yön, dikey eksen yükseklik. */
const DOME_BAKE = `varying vec2 vUv; uniform vec3 uTop, uMid, uLow, uSunC, uLit, uShade, uSun; uniform vec4 uK; uniform vec3 uPole; ${N3}
  // Küme bulutu: rastgele boy yarım küreler, üç ölçek üst üste (x yönünde döşenir)
  float BU(vec2 p, float m, float s) { vec2 i = floor(p), f = fract(p); float r = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); vec3 c = vec3(mod(i.x + g.x, m), i.y + g.y, s); vec2 o = vec2(h3(c + .3), h3(c + 7.1)) * .8 + .1; float q = .52 + .36 * h3(c + 3.7), d = length(g + o - f); r = max(r, sqrt(max(0., q * q - d * d)) / .88); } return r; }
  float CU(vec2 p, float m, float s) { m = floor(m); p.y += .25 * sin(p.x * 1.3 + s); return BU(p, m, s) * .62 + BU(p * 2.3, floor(m * 2.3), s + 4.) * .28 + BU(p * 5.1, floor(m * 5.1), s + 9.) * .13; }
  void main() {
    float az = vUv.x * 6.2831853, el = (vUv.y * 1.25 - .25) * 1.5707963, y = sin(el), c = cos(el); vec3 d = vec3(sin(az) * c, y, cos(az) * c);
    float s = max(dot(d, uSun), 0.), up = max(y, 0.);
    vec3 col = mix(uLow, uMid, smoothstep(-.04, .26, y)); col = mix(col, uTop, smoothstep(.1, .85, y));
    col += uSunC * (pow(s, 6.) * .28 + pow(s, 40.) * .35);
    // Saman uğrusu: gece göklerinde eğik ışık kuşağı
    float mw = exp(-pow(dot(d, normalize(vec3(.62, .5, .35))) * 4.6, 2.)); float g = fb(d * 5. + 2.), g2 = fb(d * 9. + g * 2.2);
    col += uK.x * mw * (.25 + 1.1 * g * g) * mix(uMid * 1.6, vec3(.75, .8, 1.), .45) * .42 * (1. - .6 * smoothstep(.36, .74, g2) * mw);
    // Yıldız izleri: Demir Kazık'ın çevresinde dönen halkalar
    if (uK.w > .5) { float a = acos(clamp(dot(d, uPole), -1., 1.)), r = a * 46.; float id = floor(r), q = h3(vec3(id, 3., 1.)); vec3 e1 = normalize(cross(uPole, vec3(1., 0., 0.))), e2 = cross(uPole, e1); float th = atan(dot(d, e1), dot(d, e2)) / 6.2831853 + .5;
      float arc = smoothstep(.0, .05, fract(th + q)) * smoothstep(.25 + .5 * h3(vec3(id, 9., 2.)), .0, fract(th + q)); col += vec3(.62, .95, .9) * smoothstep(.5, .1, abs(fract(r) - .5)) * step(.42, q) * arc * .5 * smoothstep(1.5, .1, a) * smoothstep(.02, .2, y); }
    // Tüy bulutlar
    vec2 q2 = d.xz / (.22 + up); float ci = fb(vec3(q2.x * .9 + q2.y * .5, q2.y * 3.1 - q2.x * 1.4, 4.) + fb(vec3(q2, 1.)) * 1.3);
    col = mix(col, mix(uLit, uSunC, .3) * (.75 + .5 * pow(s, 3.)), smoothstep(.5, .86, ci) * smoothstep(.06, .3, y) * uK.y);
    // Ufuktaki küme bulutları: arkadan öne üç sıra; karnabahar gibi üst üste binen yuvarlaklar, güneşe bakan yüzleri aydınlık
    vec3 rt = normalize(cross(vec3(0., 1., 0.), vec3(d.x, 0., d.z) + 1e-5)); vec2 Ls = normalize(vec2(dot(uSun, rt) * 1.1, .55 + uSun.y));
    for (int i = 0; i < 3; i++) { float k = float(i), f = 3. + k * 1.6; vec3 a = vec3(sin(az), cos(az), 0.) * (1.15 + k * .8) + vec3(0., 0., k * 5.3 + 1.7);
      float E = (.125 - .036 * k) * uK.z * smoothstep(.36, .8, n3(a) * .8 + n3(a * 2.6) * .32) + .012 - .012 * k;
      vec2 p = vec2(vUv.x * 6.2831853, y * 1.25) * f; float m0 = 6.2831853 * f; vec2 e = vec2(.035, 0.);
      float H0 = CU(p, m0, k), hx = CU(p + e.xy, m0, k) - CU(p - e.xy, m0, k), hy = CU(p + e.yx, m0, k) - CU(p - e.yx, m0, k), top = E * (.35 + .75 * H0) + (H0 - .5) * .045 * smoothstep(0., .05, E);
      float m = smoothstep(.004, -.004, y - top); if (m > 0.) { vec2 gr = vec2(-hx, -hy) * 3.6; float li = clamp(.5 + dot(gr, Ls) * .62, 0., 1.), alt = clamp((top - y) / max(E, .02), 0., 1.);
        li *= mix(1., .5, smoothstep(.1, .95, alt)); li = clamp(li + .3 * smoothstep(.16, 0., alt), 0., 1.); vec3 cl = mix(uShade, uLit, smoothstep(.08, .82, li)); cl += uSunC * pow(s, 7.) * .6 * smoothstep(.2, .0, alt);
        col = mix(col, mix(cl, uLow, .34 - .09 * k + .5 * smoothstep(.045, -.03, y)), m * smoothstep(.0, .02, E)); } }
    col = mix(col, uLow, smoothstep(.02, -.1, y) * .85);
    gl_FragColor = vec4(col, 1.); }`;
/** Bulut dokusu (döşenir): R yükseklik, G ışık payı (güneşe doğru gölge araması), B ince kabartı. */
const SEA_BAKE = `varying vec2 vUv; uniform vec2 uDir; uniform float uWater;
  float h(vec2 p, float m) { p = mod(p, m); vec3 a = fract(p.xyx * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
  float n(vec2 p, float m) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i, m), h(i + vec2(1, 0), m), f.x), mix(h(i + vec2(0, 1), m), h(i + 1., m), f.x), f.y); }
  float B(vec2 p, float m) { vec2 i = floor(p), f = fract(p); float r = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = i + g; vec2 o = vec2(h(c + .5, m), h(c + 13.5, m)) * .8 + .1; float q = .55 + .42 * h(c + 31.5, m), d = length(g + o - f); r = max(r, sqrt(max(0., q * q - d * d)) / .97); } return r; }
  float H(vec2 u) { vec2 w = vec2(n(u * 5. + 1.7, 5.), n(u * 5. + 3.1, 5.)) - .5; u += w * .07; float s = 0., a = .5, f = 4.;
    if (uWater < .5) return clamp((B(u * 5., 5.) * .55 + B(u * 12., 12.) * .29 + B(u * 27., 27.) * .1) * (.6 + .6 * n(u * 3. + 9., 3.)) * 1.18, 0., 1.);
    for (int i = 0; i < 6; i++) { float q = n(u * f + float(i) * 7., f); s += a * (1. - abs(q * 2. - 1.)); a *= .52; f *= 2.; } return clamp((s - .34) * 1.75, 0., 1.); }
  void main() { float a = H(vUv), sh = 0.; for (int i = 1; i <= 7; i++) { float t = float(i) * .011; sh = max(sh, H(vUv + uDir * t) - a - t * 2.6); }
    float e = .004, dx = H(vUv + vec2(e, 0.)) - H(vUv - vec2(e, 0.)), dy = H(vUv + vec2(0., e)) - H(vUv - vec2(0., e));
    float l = clamp(.6 - dot(vec2(dx, dy), uDir) * 3.2, 0., 1.) * (1. - clamp(sh * 2.4, 0., .7)); gl_FragColor = uWater > .5 ? vec4(a, dx * 6. + .5, dy * 6. + .5, 1.) : vec4(a, l, H(vUv * 3.) , 1.); }`;
/** Yakındaki bulut yumakları: dört ayrı yumak yan yana. RGB ışık, A örtü. */
const PUFF_BAKE = `varying vec2 vUv; uniform vec3 uL; ${N3}
  float D(vec3 p, float s) { float r = 1e3; for (int i = 0; i < 7; i++) { float k = float(i); vec3 c = vec3(h3(vec3(k, s, 1.)) - .5, h3(vec3(k, s, 2.)) * .42 - .3, h3(vec3(k, s, 3.)) - .5) * vec3(1.15, .8, .5); r = min(r, length((p - c) * vec3(1., 1.12, 1.)) - .2 - .14 * h3(vec3(k, s, 4.))); } return -r + (bl(p * 4.2 + s * 9.) - .62) * .34 + (bl(p * 11. + s) - .6) * .08; }
  void main() { vec2 u = vec2(fract(vUv.x * 4.), vUv.y) * 2. - 1.; float s = floor(vUv.x * 4.) + 1.; float a = 0., l = 0.; float z = -.75;
    for (int i = 0; i < 34; i++) { z += .044; vec3 p = vec3(u, z); float d = D(p, s); if (d > 0.) { float k = min(1., d * 3.4) * (1. - a) * .5; float o = 0.; for (int j = 1; j < 4; j++) o += max(0., D(p + uL * float(j) * .13, s)); l += k * exp(-o * 2.6); a += k; } }
    a *= smoothstep(1., .72, length(u * vec2(1., .95))); gl_FragColor = vec4(vec3(l / max(a, .02)), smoothstep(.03, .85, a)); }`;
const FULL = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export class SkyRealm extends UnderRealm {
  constructor(game, site, R = 17) { super(game, site, R); this.R0 = R; this.sky = true; this.tmp = new THREE.Vector3(); this.sunV = new THREE.Vector3(0, 1, 0); }

  /** Ekran kartında bir kare çizip dokuya koyar. */
  bake(key, w, h, frag, uniforms, repeat) {
    const r = this.game.renderer.r, B = (this.baker ??= { s: new THREE.Scene(), c: new THREE.Camera(), q: new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), rt: {} });
    if (!B.q.parent) { B.q.frustumCulled = false; B.s.add(B.q); }
    let t = B.rt[key]; if (t && t.width !== w) { t.dispose(); t = null; }
    if (!t) { t = B.rt[key] = new THREE.WebGLRenderTarget(w, h, { type: repeat ? THREE.UnsignedByteType : THREE.HalfFloatType, depthBuffer: false, generateMipmaps: !!repeat, minFilter: repeat ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, wrapS: repeat === 1 ? THREE.RepeatWrapping : key === 'dome' ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, wrapT: repeat === 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping }); if (repeat === 1) t.texture.anisotropy = 4; }
    const m = new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false }), old = r.getRenderTarget(), au = r.shadowMap.autoUpdate, nu = r.shadowMap.needsUpdate;
    B.q.material = m; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; r.setRenderTarget(t); r.render(B.s, B.c); r.setRenderTarget(old); r.shadowMap.autoUpdate = au; r.shadowMap.needsUpdate = nu; m.dispose();
    return t.texture;
  }

  // ------------------------------------------------------------------ kurulum
  build() {
    if (this.group) return;
    const S = this.group = new THREE.Group(), { x, z } = this, Y = (this.y = heightAt(x, z)), rnd = mulberry32(57), low = this.game.quality === 'low';
    const c3 = () => ({ value: new THREE.Color() }), U = (this.u = { uT: { value: 0 }, uFl: { value: 1 }, uVein: c3(), uTop: c3(), uMid: c3(), uLow: c3(), uLit: c3(), uShade: c3(), uSunC: c3(), uSun: { value: new THREE.Vector3(0, 1, 0) }, uOrb: { value: new THREE.Vector4() }, uOrbD: { value: new THREE.Vector3(0, 0.5, -1) }, uBow: { value: 0 }, uDome: { value: null }, uSea: { value: null }, uPuff: { value: null }, uWater: { value: 0 }, uStar: { value: 0 }, uC: { value: new THREE.Vector3(x, Y, z) }, uGrow: { value: new THREE.Vector2(99, 0) } });
    // ---- Kubbe: hazır resim + güneş, ay ya da tutulma + ebemkuşağı
    const dome = new THREE.Mesh(new THREE.SphereGeometry(230, 48, 32), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 vD; uniform sampler2D uDome; uniform vec3 uSunC, uOrbD, uVein; uniform vec4 uOrb; uniform float uT, uBow; ${N3}
        void main() { vec3 d = normalize(vD); float az = atan(d.x, d.z) / 6.2831853, el = asin(clamp(d.y, -1., 1.)) / 1.5707963; vec2 uv = vec2(az, (el + .25) / 1.25); float w = fract(az); vec2 dx = vec2(dFdx(w), dFdy(w)), dz = vec2(dFdx(az), dFdy(az));
          vec3 c = texture2D(uDome, uv).rgb;
          // uOrb: x tür (1 güneş, 2 dolunay, 3 tutulma, 4 yıldız), y boy, z ışık
          vec3 cR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), cF = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float ol = dot(uOrbD, cF), od = dot(d, cF); vec3 df = d / max(od, .05) - uOrbD / max(ol, .05); vec2 q = vec2(-dot(df, cR), dot(df, cU)) / uOrb.y; float r = length(q), f = step(.05, ol) * step(.05, od), // V60: gök cismi ekran düzleminde çizilir, kenara gelince yumurtalaşmaz
          aa = fwidth(r) * 1.2, k = uOrb.x;
          if (f > .5 && r < 9.) {
            if (k < 1.5) { c += uSunC * (smoothstep(1. + aa, 1. - aa, r) * 2.4 + .55 * exp(-r * .75) + .16 * exp(-r * .22)) * uOrb.z; }
            else if (k < 2.5 || k > 4.5) { vec3 sp = vec3(q, sqrt(max(0., 1. - r * r))); float m1 = fb(sp * 1.7 + 4.), m2 = fb(sp * 5. + 1.), cr = fb(sp * 13.); float sh = .62 + .38 * smoothstep(.0, .75, sp.z); vec3 mc = mix(vec3(.52, .55, .7), vec3(1., .98, .95), smoothstep(.36, .56, m1 * .75 + m2 * .25)) * (.82 + .36 * cr) * sh;
              float b = smoothstep(1. + aa, 1. - aa, r);
              if (k > 4.5) { vec2 bq = q - normalize(vec2(.86, .5)) * mix(2.42, .0, uOrb.w); float th = atan(bq.y, bq.x), R = 1.34 + (.05 + .09 * h3(vec3(floor(th * 3.5014), 3., 1.))) * abs(sin(th * 11.)) + .04 * n3(vec3(th * 6., 2., 1.)); mc = mix(mc, vec3(.05, .05, .09) + vec3(.16, .05, .03) * m1, smoothstep(R + .03, R - .03, length(bq)) * step(.001, uOrb.w)); }
              c = mix(c, mc * 1.35 * uOrb.z, b); c += uSunC * (1. - b) * (.5 * exp(-(r - 1.) * 2.2) + .2 * exp(-(r - 1.) * .55)) * uOrb.z; }
            else if (k < 3.5) { float a = atan(q.y, q.x), ray = .38 + .75 * n3(vec3(cos(a) * 1.3, sin(a) * 1.3, 7. + uT * .03)) + .9 * pow(n3(vec3(cos(a) * 3.2, sin(a) * 3.2, uT * .06)), 2.) + .35 * n3(vec3(cos(a) * 13., sin(a) * 13., uT * .1)); float b = smoothstep(1. - aa, 1. + aa, r); c = mix(vec3(.004, .002, .01), c, b);
              c += uSunC * b * (1.5 * exp(-(r - 1.) * 5.5 / ray) + .42 * exp(-(r - 1.) * 1.3 / ray)) * uOrb.z + vec3(1., .9, 1.) * smoothstep(.09, .0, abs(r - 1.01)) * 1.2 * uOrb.z; }
            else { c += uSunC * (1.6 * exp(-r * 3.) + .9 * exp(-abs(q.x) * 9.) * exp(-abs(q.y) * .9) + .9 * exp(-abs(q.y) * 9.) * exp(-abs(q.x) * .9)) * uOrb.z * (.9 + .1 * sin(uT * 2.3)); }
          }
          if (uBow > 0.) { float t = (acos(clamp(dot(d, normalize(vec3(.72, .02, -.69))), -1., 1.)) - .62) / .085; if (t > -.4 && t < 1.4) { vec3 h = clamp(abs(fract(vec3(t * .78) + vec3(.0, .667, .333)) * 6. - 3.) - 1., 0., 1.); c += mix(vec3(.6), h, .85) * smoothstep(-.12, .2, t) * smoothstep(1.12, .8, t) * smoothstep(-.02, .16, d.y) * uBow; } }
          gl_FragColor = linearToOutputTexel(vec4(c, 1.)); }` }));
    dome.position.set(x, Y, z); dome.renderOrder = -6; dome.frustumCulled = false;
    // ---- Yıldızlar: nokta nokta, göz kırpar; Yedi Kağan (Büyük Ayı) ve Demir Kazık yerindedir
    const sp = [], sa = [], put = (d, s, c = 0) => { sp.push(d[0] * 220, d[1] * 220, d[2] * 220); sa.push(s, rnd() * 9, c); };
    for (let i = 0; i < 900; i++) { const a = rnd() * T, y = 0.03 + 0.95 * rnd() ** 1.2, c = Math.sqrt(1 - y * y), b = rnd() ** 7; put([sin(a) * c, y, cos(a) * c], 1.1 + 2.6 * b, rnd()); }
    const dir = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)];
    for (const [a, e, s] of [[0, 0, 3.4], [0.1, 0.045, 3.2], [0.19, 0.03, 3.1], [0.275, 0.0, 3], [0.3, -0.1, 3.3], [0.45, -0.1, 3.2], [0.44, 0.035, 3.6]]) put(dir(PI + 0.42 + a * 1.2, 0.62 + e * 1.2), s + 1.2, 0.2);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('s', new THREE.Float32BufferAttribute(sa, 3));
    const stars = (this.stars = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { ...U, uPx: (this.px = { value: 1 }) }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 s; varying vec4 vC; uniform float uT, uStar, uPx; uniform vec4 uOrb; uniform vec3 uOrbD; void main() { float tw = .72 + .28 * sin(uT * (1.5 + s.y * .4) + s.y * 40.); vec3 d = normalize(position); vC = vec4(mix(vec3(.72, .84, 1.), vec3(1., .86, .7), s.z * s.z), uStar * tw * smoothstep(.02, .2, d.y) * smoothstep(uOrb.y * 1.05, uOrb.y * 1.7, length(d - uOrbD))); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = max(1.2, s.x * uPx); }',
      fragmentShader: 'varying vec4 vC; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(1., .1, r)); }' })));
    stars.position.copy(dome.position); stars.renderOrder = -5; stars.frustumCulled = false;
    // ---- Bulut denizi / ilk su
    const ring = low ? 40 : 64, seg = low ? 90 : 150, p = [], idx = [];
    for (let i = 0; i <= ring; i++) for (let k = 0; k <= seg; k++) { const r = 5 + 205 * (i / ring) ** 1.75, a = (k / seg) * T; p.push(sin(a) * r, 0, cos(a) * r); if (i < ring && k < seg) { const o = i * (seg + 1) + k, n = o + seg + 1; idx.push(o, n, o + 1, o + 1, n, n + 1); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); cg.setIndex(idx);
    const sea = (this.sea = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: U, extensions: { derivatives: true },
      vertexShader: `varying vec3 vP; varying float vH; uniform sampler2D uSea; uniform float uT, uWater; uniform vec3 uC;
        void main() { vec3 q = position; vec2 w = q.xz; float r = length(w), a = textureLod(uSea, w / 74. + uT * vec2(.0011, .0006), uWater > .5 ? 2. : 4.).r, b = textureLod(uSea, w / 31. - uT * vec2(.0009, .0016), uWater > .5 ? 2. : 4.).r;
          vH = a * .68 + b * .32; if (uWater < .5) q.y += (vH - .5) * 9. * smoothstep(210., 120., r) - 1.5 * smoothstep(24., 10., r); else q.y += (vH - .5) * .7;
          vP = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
      fragmentShader: `varying vec3 vP; varying float vH; uniform sampler2D uSea, uDome; uniform float uT, uWater; uniform vec3 uLit, uShade, uLow, uMid, uTop, uSunC, uSun, uC; uniform vec2 uGrow;
        void main() { float r = length(vP.xz); vec3 V = normalize(vP + uC - cameraPosition); float far = smoothstep(55., 205., r);
          vec4 a = texture2D(uSea, vP.xz / 74. + uT * vec2(.0011, .0006)), b = texture2D(uSea, vP.xz / 31. - uT * vec2(.0009, .0016)), c = texture2D(uSea, vP.xz / 11.3 + uT * vec2(.0031, -.0022)); vec3 col;
          if (uWater > .5) { // ilk su: gökyüzünü yansıtır, güneşin yolu parlar
            vec2 g = ((a.gb - .5) * .35 + (b.gb - .5) * .55 + (c.gb - .5) * .5) * mix(1., .22, far); vec3 n = normalize(vec3(-g.x, 1.6, -g.y)), R = reflect(V, n); R.y = abs(R.y); float F = .03 + .97 * pow(1. - max(dot(-V, n), 0.), 5.);
            vec3 sky = texture2D(uDome, vec2(atan(R.x, R.z) / 6.2831853, (asin(clamp(R.y, 0., 1.)) / 1.5707963 + .25) / 1.25)).rgb; vec3 deep = mix(uShade, uTop * .55, .35) * (.6 + .5 * vH);
            col = mix(deep, sky, clamp(F * 1.1, 0., 1.)); float s = pow(max(dot(R, uSun), 0.), 220.); col += uSunC * s * 2.6; col += uLit * smoothstep(.8, .97, b.r * .6 + c.r * .5) * .16 * (1. - far);
            float e = length(vP.xz) - uGrow.x; col = mix(col, uLit, (smoothstep(1.7, .1, e + (c.r - .5) * 1.8) * .55 + smoothstep(.5, .0, abs(e - 2.4 - .5 * sin(uT * .8) + (b.r - .5) * 1.6)) * .22) * step(0., e + 1.)); col += uSunC * uGrow.y * smoothstep(3.5, .0, abs(e)) * .5;
          } else { a = texture2D(uSea, vP.xz / 74. + uT * vec2(.0011, .0006), .8); b = texture2D(uSea, vP.xz / 31. - uT * vec2(.0009, .0016), 1.2); float l = clamp(a.g * .62 + b.g * .34 + c.g * .05, 0., 1.), h = clamp(a.r * .72 + b.r * .28 + (c.r - .5) * .05, 0., 1.);
            col = mix(uShade, uLit, .95 * smoothstep(.12, .92, l * (.34 + 1.0 * h))); col *= .72 + .36 * smoothstep(.08, .66, h); // çukurlar koyu
            col += uSunC * pow(max(dot(V, uSun), 0.), 5.) * .4 * smoothstep(.4, .8, h); }
          col = mix(col, uLow, far * .82 + .18 * far * far); gl_FragColor = linearToOutputTexel(vec4(col, 1.)); }` })));
    sea.frustumCulled = false; sea.renderOrder = -4;
    // ---- Yakın bulut yumakları (kameraya döner, uzaktan yakına çizilir)
    const nP = low ? 12 : 26, pp = [], pq = [], pi = [];
    for (let i = 0; i < nP; i++) { const a = (i / nP) * T + rnd() * 0.3, r = 25 + 26 * rnd() + (i % 3) * 6, h = -3.4 - 2.6 * rnd(), s = 8 + 8 * rnd(); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pp.push(a, r, h); pq.push(u, v, s, i % 4); } pi.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('q', new THREE.Float32BufferAttribute(pq, 4)); pg.setIndex(pi);
    const puffs = (this.puffs = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec4 q; varying vec3 vQ; uniform float uT; void main() { float a = position.x + uT * .006, r = position.y; vec4 b = modelViewMatrix * vec4(sin(a) * r, position.z + .4 * sin(uT * .2 + q.w * 3. + position.x * 5.), cos(a) * r, 1.); b.xy += q.xy * vec2(q.z, q.z * .72); vQ = vec3(q.xy * .5 + .5, q.w); gl_Position = projectionMatrix * b; }',
      fragmentShader: 'varying vec3 vQ; uniform sampler2D uPuff; uniform vec3 uLit, uShade, uLow; void main() { vec4 t = texture2D(uPuff, vec2((clamp(vQ.x, .01, .99) + vQ.z) * .25, vQ.y)); if (t.a < .01) discard; vec3 c = mix(uShade, uLit, smoothstep(.12, .85, t.r)); gl_FragColor = linearToOutputTexel(vec4(mix(c, uLow, .16), t.a * .8 * smoothstep(0., .12, vQ.y))); }' })));
    puffs.frustumCulled = false; puffs.renderOrder = 2;
    for (const o of [sea, puffs]) o.position.set(x, Y, z);
    // ---- Meydan
    this.floorCv = this.canvas(low ? 1024 : 2048); this.glowCv = this.canvas(low ? 512 : 1024);
    const fm = (this.floorMat = rockMaterial({ kind: 'kaya', scale: 2.4, bump: 0.45, carved: true, calm: 0.35, wet: 0.2, roughness: 0.84, map: this.floorCv.t })); fm.emissiveMap = this.glowCv.t; fm.emissive = new THREE.Color(1, 1, 1);
    const base = fm.onBeforeCompile, key = fm.customProgramCacheKey; // damgalar merkezden dışa ağır ağır soluk alır; Ülgen'in katında büyüyen toprağın kenarı kesilir
    fm.onBeforeCompile = (sh) => { base(sh); Object.assign(sh.uniforms, { uT: U.uT, uVein: U.uVein, uSC: U.uC, uGrow: U.uGrow, uFl: U.uFl });
      sh.fragmentShader = 'uniform float uT, uFl; uniform vec3 uVein, uSC; uniform vec2 uGrow;\n' + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n float gR = length(vRP.xz - uSC.xz), gE = gR + .5 * sin(atan(vRP.x - uSC.x, vRP.z - uSC.z) * 7.) + .28 * sin(atan(vRP.x - uSC.x, vRP.z - uSC.z) * 17. + 2.); if (gE > uGrow.x) discard;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance = uFl * uVein * texture2D(emissiveMap, vEmissiveMapUv).r * (.75 + .35 * sin(gR * .55 - uT * 1.5)) + uVein * uGrow.y * smoothstep(1.6, .0, uGrow.x - gE) * .9;`); };
    fm.customProgramCacheKey = () => key() + 'gok';
    const rim = (a) => 17.9 + 0.75 * (valueNoise(sin(a) * 3 + 9, cos(a) * 3 + 9, 5) - 0.3) + 0.45 * valueNoise(sin(a) * 11 + 30, cos(a) * 11 + 30, 6), nA = 120, nR = 16, fp = [], fu = [], fi = [], fc = [];
    for (let i = 0; i <= nR; i++) for (let k = 0; k <= nA; k++) { const a = (k / nA) * T, r = rim(a % T) * (i / nR), px = sin(a) * r, pz = cos(a) * r; fp.push(px, 0, pz); fu.push(0.5 + px / 39, 0.5 - pz / 39); const q = 1 - 0.35 * max(0, i / nR - 0.86) * 7; fc.push(q, q, q); if (i < nR && k < nA) { const o = i * (nA + 1) + k, n = o + nA + 1; fi.push(o, n, o + 1, o + 1, n, n + 1); } }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fg.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); fg.setIndex(fi); fg.computeVertexNormals();
    const floor = (this.floor = new THREE.Mesh(fg, fm)); floor.receiveShadow = true; floor.position.set(x, Y, z); floor.frustumCulled = false;
    // Kenarın kırık dudağı ve altına asılı kaya
    const K = new Mason(x, Y, z, 41), pr = [[0, 0], [0.3, -0.1], [0.42, -0.5], [0.25, -1.2], [-0.5, -2.2], [-2.4, -4.4], [-6, -7.6], [-12, -10.5]], lp = [], li = [];
    for (let j = 0; j < pr.length; j++) for (let k = 0; k <= nA; k++) { const a = (k / nA) * T, n = j ? (valueNoise(sin(a) * 7 + 20 + j, cos(a) * 7 + 20, 9) - 0.5) * min(2.6, 0.35 + j * 0.4) : 0, r = max(1, rim(a % T) + pr[j][0] + n); lp.push(sin(a) * r, pr[j][1] + (j > 1 ? n * 0.5 : 0), cos(a) * r); if (j < pr.length - 1 && k < nA) { const o = j * (nA + 1) + k, q = o + nA + 1; li.push(o, q, o + 1, o + 1, q, q + 1); } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setIndex(li); lg.computeVertexNormals(); K.add('stone', lg, '#a49c94', { tone: 0 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * T + (rnd() - 0.5) * 0.1, r = rim(a) + 0.05 + rnd() * 0.3, s = 0.35 + 0.5 * rnd() ** 2; if (i % 4 === 0) K.at(sin(a) * (r - 0.25), 0.12, cos(a) * (r - 0.25), a + (rnd() - 0.5) * 0.2).block(1.3 + rnd(), 0.34 + rnd() * 0.25, 0.6, '#a8a097', { b: 0.07, wear: 0.09 }); else K.at(sin(a) * r, -0.1, cos(a) * r, rnd() * T).boulder(70 + (i % 5), s * 1.3, s, s * 1.1, '#9a938b', { detail: 3 }); }
    this.rockMat = rockMaterial({ kind: 'kaya', scale: 2.2, calm: 0.15, carved: true, peek: true, color: '#8f8983', roughness: 0.88 });
    this.metalMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.78, roughness: 0.36 }); this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.mats = { stone: this.rockMat, metal: this.metalMat, glow: this.glowMat, sign: (this.signMat = signMaterial({ fog: false })) };
    const edge = (this.edge = K.build(this.mats)); edge.traverse((o) => { o.frustumCulled = false; });
    // ---- Boşlukta yüzen adacıklar
    const isle = rockGeo(777, { detail: 5, cuts: 13, sy: 1.25 }), q = isle.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > 0) q.setY(i, y * 0.22); else { const k = 1 + y * 0.42; q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } } isle.computeVertexNormals();
    const isles = new THREE.InstancedMesh(isle, this.rockMat, 13), B = [], o = new THREE.Object3D(); isles.frustumCulled = false;
    for (let i = 0; i < 13; i++) { const a = PI + (i - 6) * 0.44 + rnd() * 0.25, r = 32 + rnd() * 34, s = 1.6 + rnd() * 3.6; B.push([sin(a) * r, -3 + rnd() * 9 + (Math.abs(a - PI) < 0.3 ? 9 : 0), cos(a) * r, s, rnd() * T, rnd() * 6]); }
    // Tanrının tahtına giden basamak taşları (havada, ağır ağır oynar)
    for (let i = 0; i < 5; i++) B.push([(i % 2 ? 0.5 : -0.5) + 0.2 * i, 0.12 + i * 0.26, -(18.9 + i * 0.95), 0.62, i * 1.7, i]);
    const steps = new THREE.InstancedMesh(isle, this.rockMat, 5); steps.frustumCulled = false; steps.receiveShadow = true;
    this.floats = (t) => { for (let i = 0; i < B.length; i++) { const [a, b, c, s, r, f] = B[i], st = i >= 13; o.position.set(x + a, Y + b + (st ? 0.07 : 0.6) * sin(t * (st ? 0.9 : 0.3) + f), z + c); o.rotation.set((st ? 0.02 : 0.05) * sin(t * 0.21 + f), r + (st ? 0 : t * 0.011), 0.04 * cos(t * 0.17 + f)); if (st) o.scale.set(s, s * 0.6, s * 0.8); else o.scale.setScalar(s); o.updateMatrix(); if (st) steps.setMatrixAt(i - 13, o.matrix); else isles.setMatrixAt(i, o.matrix); } isles.instanceMatrix.needsUpdate = steps.instanceMatrix.needsUpdate = true; };
    this.isles = isles; this.steps = steps;
    S.add(dome, stars, sea, puffs, floor, edge, isles, steps);
    // Yerden fışkıran ışık halkaları (UnderRealm.erupt ile ortak)
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.visible = false; S.add(m); this.pits.push({ m, t: 0, on: false }); }
    this.scape = { tick: (t) => { U.uT.value = t; const B = this.game.gods?.below || this.game.moon?.below; U.uFl.value += ((B && B.t > 2 && B.won === undefined ? 0.28 : 1) - U.uFl.value) * 0.04; /* dövüşürken zemin çizgileri kısılır: tehlike halkası onlarla karışmasın */ this.floats(t); this.deco?.tick(t); this.px.value = this.game.renderer.r.getPixelRatio() * innerHeight / 620; } };
    S.visible = false; this.game.scene.add(S);
  }
  canvas(n) { const c = document.createElement('canvas'); c.width = c.height = n; const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return { c, t, n }; }

  /** Meydanın taş döşemesi ve ışıyan damgaları: dış halkada tanrının adı (Göktürk harfleriyle), ortada katının sayısınca ışın. */
  pave(F) {
    const D = GODS[F.cls] || F, M = 39, rnd = mulberry32(F.seed || 5), A = this.floorCv, G = this.glowCv, base = new THREE.Color(F.stone), c = new THREE.Color(); A.t.colorSpace = THREE.SRGBColorSpace;
    const open = (X) => { const g = X.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, X.n, X.n); g.translate(X.n / 2, X.n / 2); g.scale(X.n / M, X.n / M); g.lineCap = g.lineJoin = 'round'; return g; }, g = open(A), e = open(G);
    g.fillStyle = '#' + base.clone().multiplyScalar(0.36).getHexString(); g.fillRect(-20, -20, 40, 40); e.fillStyle = '#000'; e.fillRect(-20, -20, 40, 40);
    for (let r = 2.6, i = 0; r < 19; i++) {
      const h = [1.12, 0.82, 1.3, 0.95][i % 4], n = Math.round((r + h / 2) * T / (1.25 + (i % 3) * 0.32)), a0 = rnd() * T;
      for (let j = 0; j < n; j++) {
        const a = a0 + (j / n) * T, b = a0 + ((j + 1) / n) * T, m = 0.045 / r; c.copy(base).multiplyScalar(0.74 + rnd() * 0.42); if (rnd() < 0.12) c.lerp(new THREE.Color(F.stone2), 0.6); g.fillStyle = '#' + c.getHexString();
        g.beginPath(); g.arc(0, 0, r + h - 0.05, a + m, b - m); g.arc(0, 0, r + 0.02, b - m * 1.3, a + m * 1.3, true); g.closePath(); g.fill();
        g.save(); g.clip(); g.lineWidth = 0.09; g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(0, 0, r + h - 0.07, a, b); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.arc(0, 0, r + 0.05, a, b); g.stroke();
        for (let k = 0; k < 9; k++) { const q = a + (b - a) * rnd(), d = r + h * rnd(); g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.06)'; g.beginPath(); g.arc(cos(q) * d, sin(q) * d, 0.05 + 0.13 * rnd(), 0, T); g.fill(); } g.restore();
        if (rnd() < 0.2) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.03; const q = a + (b - a) * (0.2 + 0.6 * rnd()); g.beginPath(); g.moveTo(cos(q) * r, sin(q) * r); g.lineTo(cos(q + 0.13 / r) * (r + h * 0.45), sin(q + 0.13 / r) * (r + h * 0.45)); g.lineTo(cos(q - 0.1 / r) * (r + h), sin(q - 0.1 / r) * (r + h)); g.stroke(); }
      }
      r += h;
    }
    // Göbek taşı
    g.fillStyle = '#' + base.clone().multiplyScalar(0.98).getHexString(); g.beginPath(); g.arc(0, 0, 2.55, 0, T); g.fill();
    // Damga: aynı çizgi hem oyuk (koyu ve tunç) hem ışık olarak iki tuvale işlenir
    const both = (w, f) => { g.strokeStyle = g.fillStyle = 'rgba(12,8,8,.62)'; g.lineWidth = w * 2.1; f(g); g.strokeStyle = g.fillStyle = F.line; g.lineWidth = w; f(g); e.strokeStyle = e.fillStyle = '#fff'; e.lineWidth = w * 0.9; f(e); };
    const circ = (r, w) => both(w, (q) => { q.beginPath(); q.arc(0, 0, r, 0, T); q.stroke(); });
    circ(16.55, 0.09); circ(14.75, 0.06); circ(9.4, 0.07); circ(2.62, 0.07);
    const L = [...D.ad], n = Math.floor(44 / L.length) * L.length; for (let i = 0; i < n; i++) both(0.02, (q) => { q.save(); q.rotate((i / n) * T); harfCiz(q, L[L.length - 1 - (i % L.length)], 0, -15.66, 0.0014); q.restore(); });
    const N = F.rays; for (let i = 0; i < N; i++) both(0.06, (q) => { q.save(); q.rotate((i / N) * T); q.beginPath(); q.moveTo(0, -3.1); q.lineTo(0, -8.9); q.stroke(); q.beginPath(); q.moveTo(-0.34, -8.3); q.lineTo(0, -8.95); q.lineTo(0.34, -8.3); q.stroke(); q.beginPath(); q.arc(0, -10.35, 0.34, 0, T); q.stroke(); q.restore(); });
    both(0.03, (q) => { const k = min(0.0042, 0.0046 * 3 / L.length), w = 700 * k * 0.92; for (let i = 0; i < L.length; i++) harfCiz(q, L[L.length - 1 - i], (i - (L.length - 1) / 2) * w, 0, k); });
    A.t.needsUpdate = G.t.needsUpdate = true;
  }

  // ------------------------------------------------------------------ kata giriş
  theme(F) {
    this.F = F; this.R = this.R0; const U = this.u, S = F.sun, low = this.game.quality === 'low';
    this.sunV.set(...S.dir).normalize(); this.right = new THREE.Vector3().crossVectors(this.sunV, new THREE.Vector3(0, 1, 0)).normalize(); this.upv = new THREE.Vector3().crossVectors(this.right, this.sunV).normalize();
    U.uTop.value.set(F.sky[0]); U.uMid.value.set(F.sky[1]); U.uLow.value.set(F.sky[2]); U.uLit.value.set(F.cloud[0]); U.uShade.value.set(F.cloud[1]); U.uSunC.value.set(S.color); U.uVein.value.set(F.vein).multiplyScalar(F.veinK || 1.4);
    U.uSun.value.copy(this.sunV); U.uOrb.value.set(...F.orb.slice(0, 3), 0); U.uOrbD.value.set(...F.orb[3]).normalize(); U.uBow.value = F.bow || 0; U.uStar.value = F.stars || 0; U.uWater.value = F.water ? 1 : 0; U.uGrow.value.set(99, 0);
    const col = (k) => ({ value: U[k].value });
    U.uDome.value = this.bake('dome', low ? 1024 : 2048, low ? 512 : 1024, DOME_BAKE, { uTop: col('uTop'), uMid: col('uMid'), uLow: col('uLow'), uSunC: col('uSunC'), uLit: col('uLit'), uShade: col('uShade'), uSun: col('uSun'), uPole: { value: U.uOrbD.value }, uK: { value: new THREE.Vector4(F.milky || 0, F.cirrus ?? 0.5, F.banks ?? 1, F.trails ? 1 : 0) } });
    const hd = new THREE.Vector2(this.sunV.x, this.sunV.z).normalize(); U.uSea.value = this.bake('sea', low ? 256 : 512, low ? 256 : 512, SEA_BAKE, { uDir: { value: hd }, uWater: { value: U.uWater.value } }, 1);
    U.uPuff.value = this.bake('puff', low ? 512 : 1024, low ? 128 : 256, PUFF_BAKE, { uL: { value: new THREE.Vector3(0.45 * Math.sign(this.sunV.x || 1), 0.8, -0.35).normalize() } }, 2);
    this.puffs.visible = this.isles.visible = !F.water; this.sea.position.y = this.y - (F.water ? 1.15 : 8.6);
    this.rockMat.color.set(F.rock); this.glowMat.color.set(F.vein).multiplyScalar(1.5); this.signMat.color.copy(this.glowMat.color); this.metalMat.color.set(F.metal || '#ffffff'); this.pave(F);
    this.undeco(); this.deco = decorate(this, F); this.group.add(this.deco.root);
    for (const p of this.pits) { p.on = false; p.m.visible = false; p.m.material.color.set(F.vein); }
  }
  undeco() { const D = this.deco; if (!D) return; D.root.removeFromParent(); D.root.traverse((o) => { if ((o.isMesh || o.isPoints) && !o.userData.keep) { o.geometry.dispose(); if (!Object.values(this.mats).includes(o.material)) o.material.dispose?.(); } }); this.deco = null; }

  enter() { super.enter(); const { x, z, y } = this; this.game.camera.far = 330; this.game.camera.updateProjectionMatrix(); this.oldF = under.f; under.f = (px, pz) => ((px - x) ** 2 + (pz - z) ** 2 < 1200 ? y : null); }
  exit() { under.f = this.oldF || null; super.exit(); this.undeco(); this.R = this.R0; }

  /** Işık: güneş bu göğün güneşidir; gölge ızgarası onun yönüne oturur. */
  light() {
    if (!this.on || !this.F) return;
    const w = this.game.world, F = this.F, S = F.sun, f = w.scene.fog, s = w.sun, P = this.game.player.pos, tx = w.shadowTexel || 0.04, V = this.tmp;
    V.copy(this.right).multiplyScalar(Math.round(P.dot(this.right) / tx) * tx).addScaledVector(this.upv, Math.round(P.dot(this.upv) / tx) * tx).addScaledVector(this.sunV, P.dot(this.sunV));
    s.target.position.copy(V); s.position.copy(V).addScaledVector(this.sunV, 160); s.target.updateMatrixWorld();
    s.color.set(S.color); s.intensity = S.power; w.hemi.color.set(F.hemi[0]); w.hemi.groundColor?.set(F.hemi[1]); w.hemi.intensity = F.hemi[2]; w.scene.environmentIntensity = F.env ?? 0.4;
    f.color.set(F.fog || F.sky[2]); f.density = F.fogK ?? 0.0035; this.u.uT.value = this.game.time;
  }
}
