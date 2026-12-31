import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { LOOK, SH, SOFT, GRADE_GLSL } from '../world/look.js';

/**
 * Adım 33 · Kendi efekt zinciri (telefona göre kuruldu):
 *  1. sahne -> kayan noktalı hedef + derinlik dokusu
 *  2. yarım çözünürlükte TEK geçiş: ortam gölgesi (AO) + güneş huzmesi, ikisi de derinlikten
 *  3. aynı boyda derinliğe duyarlı yumuşatma
 *  4. çeyrekten küçülen üç kademeli hafif parıltı (bloom)
 *  5. tek birleştirme: AO, huzme, parıltı, keskinlik, renk düzeltme, ACES, sRGB, titretme
 * Eski zincir AO için bütün sahneyi ikinci kez çiziyordu; bu sürüm hiçbir şeyi yeniden çizmez.
 */
const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const DEPTH = `uniform highp sampler2D tDepth; uniform vec4 uCam; /* yakın, uzak, tan x, tan y */
  float eyeZ(float d) { return uCam.x * uCam.y / (uCam.y - (uCam.y - uCam.x) * d); }
  vec2 pack2(float z) { z = clamp(z / 160., 0., .9999) * 255.; return vec2(floor(z) / 255., fract(z)); }
  float unpack2(vec2 p) { return (p.x * 255. + p.y) / 255. * 160.; }`;
const mat = (uniforms, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...o });
const V2 = () => ({ value: new THREE.Vector2() }), S = () => ({ value: null });

const lightMat = (taps, rays) => mat({ tDepth: S(), uFull: V2(), uCam: { value: new THREE.Vector4() }, uPix: V2(), uRad: { value: 100 }, uSun: { value: new THREE.Vector4() } }, `
  varying vec2 vUv; uniform vec2 uPix, uFull; uniform float uRad; uniform vec4 uSun; ${DEPTH}
  // V56: yarım boyun nokta merkezi tam boyda dört noktanın köşesine düşer; en yakına oturtulmazsa yuvarlama çizgi çizgi değişir (düz yüzeylerde şerit)
  vec3 at(vec2 u) { u = (floor(u * uFull + .25) + .5) / uFull; float z = eyeZ(texture2D(tDepth, u).x); return vec3((u * 2. - 1.) * uCam.zw * z, -z); }
  void main() {
    float d = texture2D(tDepth, (floor(vUv * uFull + .25) + .5) / uFull).x, ao = 1., beam = 0., z = eyeZ(d);
    vec2 cell = mod(floor(gl_FragCoord.xy), 4.);
    float n = fract(52.9829 * fract(dot(cell + .5, vec2(.06711, .00584)))), n2 = (cell.x + mod(cell.y * 2. + cell.x * 3., 4.) * 4. + .5) / 16.;
    if (d < .99999 && z < 75.) {
      vec3 p = at(vUv), a = at(vUv + vec2(uPix.x, 0.)), b = at(vUv - vec2(uPix.x, 0.)), c = at(vUv + vec2(0., uPix.y)), e = at(vUv - vec2(0., uPix.y));
      vec3 dx = abs(a.z - p.z) < abs(p.z - b.z) ? a - p : p - b, dy = abs(c.z - p.z) < abs(p.z - e.z) ? c - p : p - e, N = normalize(cross(dx, dy));
      float R = .95, r = clamp(uRad * R / z, 3., 64.), sum = 0.; R = mix(min(R, r * z / uRad), R, smoothstep(2.4, 4.6, z)); // V62: yüz kadar yakında örnek alanı küçülür, burun ve başlık leke bırakmaz
      float ku = R * R / .9025;
      for (int i = 0; i < ${taps}; i++) {
        float k = (float(i) + n2) / ${taps}., g = k * 10.68 + n * 6.2832;
        vec3 v = at(vUv + vec2(cos(g), sin(g)) * k * r * uPix) - p;
        float vv = dot(v, v), f = max(R * R - vv, 0.);
        sum += f * f * f * max(dot(v, N) - .03 * ku - .0022 * z, 0.) / (.012 * ku + vv);
      }
      ao = max(0., 1. - sum * 3.2 * (R / .95) / (${taps}. * R * R * R * R * R * R));
      ao = mix(ao, 1., smoothstep(38., 75., z));
    }
    if (uSun.z > .001) {
      vec2 ray = uSun.xy - vUv; float len = length(ray * vec2(uSun.w, 1.));
      if (len < 1.5) {
        for (int i = 0; i < ${rays}; i++) { float k = (float(i) + n2) / ${rays}.; beam += step(.99999, texture2D(tDepth, vUv + ray * k * .82).x) * (1. - .55 * k); }
        beam = beam / ${(rays * 0.733).toFixed(2)} * exp(-1.9 * len) * (d < .99999 ? 1. : .35);
      }
    }
    gl_FragColor = vec4(ao, beam, pack2(z));
  }`);
const blurMat = (lite) => mat({ tL: S(), uPix: V2(), uCam: { value: new THREE.Vector4() }, tDepth: S() }, `
  varying vec2 vUv; uniform sampler2D tL; uniform vec2 uPix; ${DEPTH}
  void main() {
    vec4 c = texture2D(tL, vUv); float z = unpack2(c.zw), w = 0.; vec2 s = vec2(0.);
    for (int y = 0; y < 4; y++) for (int x = ${lite ? 'y - y / 2 * 2' : '0'}; x < 4; x += ${lite ? 2 : 1}) { // telefonda dama düzeninde yarısı
      vec4 q = texture2D(tL, vUv + (vec2(float(x), float(y)) - 1.5 + .001) * uPix);
      float k = 1. / (.02 + abs(unpack2(q.zw) - z) / (.25 + .02 * z)); k = min(k, 8.); s += q.xy * vec2(k, 1.); w += k;
    }
    gl_FragColor = vec4(s.x / w, s.y / ${lite ? 8 : 16}., 0., 1.);
  }`);
const downMat = (first) => mat({ tC: S(), uPix: V2(), uCut: { value: 1.35 } }, `
  varying vec2 vUv; uniform sampler2D tC; uniform vec2 uPix; uniform float uCut;
  vec3 g(vec2 o) { vec3 c = min(texture2D(tC, vUv + o * uPix).rgb, vec3(12.)); ${first ? 'float l = max(c.r, max(c.g, c.b)), k = max(l - uCut, 0.); c *= k / (k + .55) / (1. + l * .12);' : ''} return c; }
  void main() { gl_FragColor = vec4((g(vec2(-1., -1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1., 1.))) * .25, 1.); }`);
const upMat = () => mat({ tC: S(), uPix: V2(), uK: { value: 1 } }, `
  varying vec2 vUv; uniform sampler2D tC; uniform vec2 uPix; uniform float uK;
  void main() { vec3 c = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += texture2D(tC, vUv + vec2(float(x), float(y)) * uPix).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); gl_FragColor = vec4(c / 16. * uK, 1.); }`,
  { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const finishMat = (lite) => mat({ tC: S(), tL: S(), tB: S(), uPix: V2(), uBloom: { value: 0.1 }, uAO: { value: 1 }, uBeam: { value: new THREE.Vector3() }, uVig: { value: 0.26 }, uSeed: { value: 0 }, kutGain: SH.kutGain, kutShade: SH.kutShade }, `
  varying vec2 vUv; uniform sampler2D tC, tL, tB; uniform vec2 uPix; uniform float uBloom, uAO, uVig, uSeed; uniform vec3 uBeam; uniform vec4 kutGain, kutShade; ${GRADE_GLSL}
  void main() {
    vec3 c = texture2D(tC, vUv).rgb;
    ${lite ? `vec2 h = uPix * .75; vec3 p0 = texture2D(tC, vUv + vec2(-h.x, h.y)).rgb, p1 = texture2D(tC, vUv + h).rgb, p2 = texture2D(tC, vUv - h).rgb, p3 = texture2D(tC, vUv + vec2(h.x, -h.y)).rgb, avg = .25 * (p0 + p1 + p2 + p3);`
    : 'vec3 avg = .25 * (texture2D(tC, vUv + vec2(uPix.x, 0.)).rgb + texture2D(tC, vUv - vec2(uPix.x, 0.)).rgb + texture2D(tC, vUv + vec2(0., uPix.y)).rgb + texture2D(tC, vUv - vec2(0., uPix.y)).rgb);'}
${lite ? `
    // Kenar yumuşatma (FXAA): çoklu örneklemenin yerine, yalnız kenar piksellerinde 2 ek okuma
    #define LM(q) (dot(q, vec3(.3, .59, .11)) / (1. + dot(q, vec3(.3, .59, .11))))
    float a0 = LM(p0), a1 = LM(p1), a2 = LM(p2), a3 = LM(p3), am = LM(c), lo = min(am, min(min(a0, a1), min(a2, a3))), hi = max(am, max(max(a0, a1), max(a2, a3)));
    if (hi - lo > max(.022, hi * .11)) {
      vec2 dir = vec2(-((a0 + a1) - (a2 + a3)), (a0 + a2) - (a1 + a3));
      dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a0 + a1 + a2 + a3) * .03, .008)), -6., 6.) * uPix;
      c = mix(c, .5 * (texture2D(tC, vUv - dir * .3).rgb + texture2D(tC, vUv + dir * .3).rgb), .85);
    } else` : ''} c += clamp((c - avg) * .31, -.16 * c, .16 * c);
    vec2 L = texture2D(tL, vUv).xy;
    float lum = dot(c, vec3(.2126, .7152, .0722));
    // Ortam gölgesi doğrudan güneş alan parlak yeri daha az karartır; gölgede hafif serin kalır
    float ao = mix(1., L.x, uAO * mix(1., .45, smoothstep(.35, 1.4, lum)));
    c *= mix(vec3(ao), vec3(1.), vec3(0., .02, .05) * (1. - ao));
    c += uBeam * L.y;
    c += texture2D(tB, vUv).rgb * uBloom;
    c = kutGrade(c, kutGain, kutShade);
    vec2 d = vUv - .5; c *= clamp(1. - dot(d, d) * uVig * 2.4, 0., 1.);
    gl_FragColor = vec4(c, 1.);
    gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
    #include <colorspace_fragment>
    // Gökyüzünde ve gecede bant oluşmasın
    gl_FragColor.rgb += (fract(52.9829 * fract(dot(gl_FragCoord.xy + uSeed, vec2(.06711, .00584)))) - .5) / 255.;
  }`, { toneMapped: true });

export class Post {
  /** lite (telefon): 32 bitlik renk (yarı bant genişliği), çoklu örnekleme yok; kenarlar son geçişte yumuşar. */
  constructor(renderer, { samples = 4, taps = 8, levels = 4, lite = false } = {}) {
    this.lite = lite; this.ao = true;
    this.r = renderer; const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, ...(lite ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : { type: THREE.HalfFloatType }), ...o });
    this.target = rt({ depthBuffer: true, samples: lite ? 0 : samples }); this.target.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.half = rt({ format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.soft = rt({ format: THREE.RGBAFormat, type: THREE.UnsignedByteType });
    this.glow = Array.from({ length: levels }, () => rt());
    this.m = { light: lightMat(taps, lite ? 6 : 9), blur: blurMat(lite), first: downMat(true), down: downMat(false), up: upMat(), finish: finishMat(lite) };
    this.quad = new FullScreenQuad(); this.w = this.h = 4; this.sun = new THREE.Vector3(); this.prev = new THREE.Matrix4();
  }
  setSize(w, h) {
    w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h)); this.w = w; this.h = h;
    this.target.setSize(w, h); const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2); this.half.setSize(hw, hh); this.soft.setSize(hw, hh); this.ready = false;
    this.glow.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))));
  }
  dispose() { for (const t of [this.target, this.half, this.soft, ...this.glow]) t.dispose(); this.target.depthTexture.dispose(); for (const m of Object.values(this.m)) m.dispose(); this.quad.dispose(); }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.quad.render(this.r); }

  render(scene, camera, light) {
    const r = this.r, M = this.m, auto = r.autoClear, sh = r.shadowMap.autoUpdate;
    // Yumuşak sis: önceki karenin derinliği yalnız ana çizimde okunur (yansıma ve gölge geçişleri kendi boyundadır)
    SOFT.kutSoftT.value = this.half.texture; SOFT.kutSoftR.value = this.ready && this.ao ? 1 : 0; SOFT.kutSoftM.value.copy(this.prev).multiply(camera.matrixWorld);
    r.setRenderTarget(this.target); r.render(scene, camera); SOFT.kutSoftR.value = 0; this.prev.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    r.autoClear = false; r.shadowMap.autoUpdate = false;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) / camera.zoom, L = M.light.uniforms;
    L.uCam.value.set(camera.near, camera.far, tan * camera.aspect, tan); L.tDepth.value = this.target.depthTexture;
    L.uPix.value.set(1 / this.half.width, 1 / this.half.height); L.uFull.value.set(this.target.width, this.target.height); L.uRad.value = this.half.height * 0.5 / tan;
    // Güneşin ekrandaki yeri; arkadaysa ya da çok dışarıdaysa huzme hesaplanmaz
    const v = this.sun, S = L.uSun.value; S.z = 0; S.w = camera.aspect;
    if (light && LOOK.beam > 0.005) {
      v.subVectors(light.position, light.target.position).normalize().transformDirection(camera.matrixWorldInverse);
      if (v.z < -0.1) { v.applyMatrix4(camera.projectionMatrix); S.x = 0.5 + 0.5 * v.x; S.y = 0.5 + 0.5 * v.y; S.z = 1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(v.x), Math.abs(v.y)), 0.9, 1.7); }
    }
    // Telefon yetişemezse ortam gölgesi kapanır (Renderer.adapt)
    this.ready = this.ao; if (this.ao) { this.pass(M.light, this.half); const B = M.blur.uniforms; B.tL.value = this.half.texture; B.uPix.value.copy(L.uPix.value); this.pass(M.blur, this.soft); }
    // Parıltı: küçült, sonra toplayarak büyüt
    let src = this.target;
    this.glow.forEach((t, i) => { const m = i ? M.down : M.first, u = m.uniforms; u.tC.value = src.texture; u.uPix.value.set((i ? 0.5 : 1) / src.width, (i ? 0.5 : 1) / src.height); u.uCut.value = LOOK.bloomCut; this.pass(m, t); src = t; });
    for (let i = this.glow.length - 1; i > 0; i--) { const t = this.glow[i], u = M.up.uniforms; u.tC.value = t.texture; u.uPix.value.set(1 / t.width, 1 / t.height); u.uK.value = 0.85; this.pass(M.up, this.glow[i - 1]); }
    const F = M.finish.uniforms; F.tC.value = this.target.texture; F.tL.value = this.soft.texture; F.tB.value = this.glow[0].texture; F.uPix.value.set(1 / this.w, 1 / this.h);
    F.uBloom.value = LOOK.bloom; F.uAO.value = this.ao ? LOOK.ao : 0; F.uVig.value = LOOK.vignette; F.uSeed.value = (F.uSeed.value + 5.588) % 64;
    const b = LOOK.beamCol, k = this.ao ? LOOK.beam * S.z : 0; F.uBeam.value.set(b.r * k, b.g * k, b.b * k);
    this.pass(M.finish, null);
    r.autoClear = auto; r.shadowMap.autoUpdate = sh;
  }
}
