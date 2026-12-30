import * as THREE from 'three';
/**
 * V23 dövme parça kiti: yüzeyler (patch/form/egg/tube/ring/gem) köşe renkli tek geometride
 * toplanır. Renk alfa kanalı "metallik" değeridir; forgedMaterial bunu tahıl dokusuyla işler.
 * `far` dizini, uzak görünüş için seyreltilmiş üçgen listesidir (switchDistance ile değişir).
 */

let { sin: sin, cos: cos, PI: PI } = Math;
export let TAU = 2 * PI;
export let vec3 = (...e) => new THREE.Vector3(...e);
export let colorCache = new Map();
export function colorOf(e) {
  return (colorCache.has(e) || colorCache.set(e, new THREE.Color(e)), colorCache.get(e));
}
export let Forge = class {
  constructor() {
    ((this.far = []), (this.p = []), (this.c = []), (this.i = []), (this.bone = []), (this.j = 0), (this.m = 0.09));
  }
  patch(e, t, n, r, i = !0) {
    let a = this.p.length / 3,
      o = i ? t : t + 1;
    for (let s = 0; s <= n; s++)
      for (let c = 0; c < o; c++) {
        let [l, u, d, f = 1, p = e, m = this.m] = r(c / t, s / n, s, c),
          h = colorOf(p);
        if (
          (this.p.push(l, u, d),
          this.c.push(h.r * f, h.g * f, h.b * f, m),
          this.bone.push(this.j),
          s < n && (i || c < t))
        ) {
          let e = a + s * o + c,
            t = a + s * o + ((c + 1) % o);
          this.i.push(e, t, e + o, t, t + o, e + o);
        }
      }
    let s = t >= 8 ? 2 : 1,
      c = n >= 5 ? 2 : 1;
    for (let e = 0; e < n; e += c)
      for (let r = 0; r < t; r += s) {
        let l = a + e * o + r,
          u = a + e * o + (i && r + s >= t ? 0 : Math.min(t, r + s)),
          d = o * Math.min(n - e, c);
        this.far.push(l, u, l + d, u, u + d, l + d);
      }
    return this;
  }
  form(e, t, n = 20, r = null) {
    return this.patch(e, n, t.length - 1, (e, n, i) => {
      let [a, o, s, c = 0, l = 1, u = 0] = t[i],
        d = TAU * e,
        f = [u + o * sin(d), a, c + s * cos(d), l];
      return r ? r(f, d, n, i) : f;
    });
  }
  egg(e, t, n, r, i, a, o, s = 0, c = 10, l = 6) {
    let u = cos(s),
      d = sin(s);
    return this.patch(e, c, l, (e, s) => {
      let c = (s - 0.5) * 3.139,
        l = TAU * e,
        f = i * cos(c) * sin(l),
        p = a * sin(c);
      return [t + u * f - d * p, n + d * f + u * p, r + o * cos(c) * cos(l), 0.68 + 0.38 * s];
    });
  }
  tube(e, t, n, r = 7, i = t.length * 2, a = 1, o = 0) {
    let s = new THREE.CatmullRomCurve3(t.map((e) => vec3(...e))),
      c = s.computeFrenetFrames(i, !1),
      l = s.getPoints(i);
    return this.patch(e, r, i, (e, t, r) => {
      let i = TAU * e + o * t,
        s = typeof n == `number` ? n : n(t),
        u = l[r],
        d = c.normals[r],
        f = c.binormals[r],
        p = s * cos(i),
        m = s * sin(i) * a;
      return [
        u.x + d.x * p + f.x * m,
        u.y + d.y * p + f.y * m,
        u.z + d.z * p + f.z * m,
        0.73 + 0.26 * sin(PI * t) + 0.075 * cos(i * 3),
      ];
    });
  }
  ring(e, t, n, r, i, a, o = 0, s = 26) {
    return this.patch(e, s, 6, (e, s) => [
      o + (n + a * cos(s * TAU)) * sin(e * TAU),
      t + a * sin(s * TAU),
      i + (r + a * cos(s * TAU)) * cos(e * TAU),
    ]);
  }
  gem(e, t, n, r, i, a, o) {
    return this.form(
      e,
      [
        [n - a, 1e-4, 1e-4, r, 0.45, t],
        [n, i, o, r, 0.9, t],
        [n + a, 1e-4, 1e-4, r, 1.5, t],
      ],
      5,
    );
  }
  geo() {
    let e = new THREE.BufferGeometry();
    return (
      e.setAttribute(`position`, new THREE.Float32BufferAttribute(this.p, 3)),
      e.setAttribute(`color`, new THREE.Float32BufferAttribute(this.c, 4)),
      e.setIndex(this.i),
      e.computeVertexNormals(),
      e
    );
  }
  /** `one`: aynı kalıptan çıkan bütün örnekler tek geometriyi paylaşır (çalgılar, aynalar). */
  mesh(e, t = `KutForged`, one = false) {
    let n = one ? (this.one ??= this.geo()) : this.geo(),
      r = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: !0, side: 2, roughness: 0.58 }));
    r.name = t;
    let i = new THREE.Mesh(n, r),
      a = (one && this.two) || new THREE.BufferGeometry();
    if (!a.index) { a.setIndex(this.far); for (let [e, t] of Object.entries(n.attributes)) a.setAttribute(e, t); }
    if (one) this.two = a;
    return (
      (i.switchDistance = (e) => {
        i.geometry = e ? a : n;
      }),
      e.add(i),
      (i.castShadow = !0),
      (i.receiveShadow = !0),
      i
    );
  }
};
export let grainTex;
export function grainTexture() {
  if (grainTex) return grainTex;
  let e = 1234,
    n = () => (e = (Math.imul(e, 1664525) + 0x3c6ef35f) >>> 0) / 4294967296,
    r = new Uint8Array(262144),
    i = Float32Array.from({ length: 65536 }, n);
  function a(e, t, n) {
    let r = Math.floor(e / n),
      a = Math.floor(t / n),
      o = e / n - r,
      s = t / n - a,
      c = (e, t) => i[(((r + e) * n) % 256) + 256 * (((a + t) * n) % 256)];
    return (c(0, 0) * (1 - o) + c(1, 0) * o) * (1 - s) + (c(0, 1) * (1 - o) + c(1, 1) * o) * s;
  }
  for (let e = 0; e < 256; e++)
    for (let t = 0; t < 256; t++) {
      let i = 4 * (t + 256 * e);
      ((r[i] = (a(t, e, 8) * 0.36 + a(t, e, 32) * 0.31 + a(t, e, 2) * 0.33) * 255),
        (r[i + 1] = n() * 255),
        (r[i + 2] = (sin(((t + e) * PI) / 4) * sin(((t - e) * PI) / 4) * 0.5 + 0.5) * 255),
        (r[i + 3] = 255));
    }
  return (
    (grainTex = new THREE.DataTexture(r, 256, 256)),
    (grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping),
    (grainTex.generateMipmaps = !0),
    (grainTex.minFilter = THREE.LinearMipmapLinearFilter),
    (grainTex.magFilter = THREE.LinearFilter),
    (grainTex.needsUpdate = !0),
    grainTex
  );
}
/** Kemikli parçaların (çizme, bilek sargısı) kendi malzemesi: kemiksiz parçayla ortak malzeme, three.js'e her karede program aratıyordu. */
export function skinForged(cm) {
  let m = cm.mats.find((x) => x.name === 'KutForgedS');
  if (!m) { m = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.58 })); m.name = 'KutForgedS'; cm.mats.push(m); }
  return m;
}
export function forgedMaterial(e) {
  // Malzeme başına kenar ışığı rengi ve kor parlaklığı (bosslarda aşamayla değişir: bossLooks.js)
  let forge = { glow: { value: 1.55 }, rim: { value: new THREE.Color(0.063, 0.108, 0.135) } };
  e.userData.forge = forge;
  return (
    (e.onBeforeCompile = (e) => {
      ((e.uniforms.kutGrain = { value: grainTexture() }),
        (e.uniforms.kutGlow = forge.glow),
        (e.uniforms.kutRim = forge.rim),
        (e.vertexShader =
          `varying vec3 bp;
` +
          e.vertexShader.replace(
            `#include <begin_vertex>`,
            `#include <begin_vertex>
 bp=position;`,
          )),
        (e.fragmentShader =
          `varying vec3 bp;uniform sampler2D kutGrain;uniform float kutGlow;uniform vec3 kutRim;
` +
          e.fragmentShader
            .replace(
              `#include <color_fragment>`,
              `
   float metal=vColor.a;
   vec3 grain=texture2D(kutGrain,bp.xy*1.8+bp.z*vec2(.85,.31)).rgb-.5;
   vec3 patina=texture2D(kutGrain,bp.zy*.7+bp.x*vec2(.46,.09)).rgb-.5;
   float duz=1.-.6*smoothstep(.35,.7,metal); // dövme metal taş gibi benekli görünmesin
   diffuseColor.rgb*=vColor.rgb*max(.28,1.+(grain.r*.76+grain.g*.38+patina.r*.91+grain.b*.11)*duz);
   `,
            )
            .replace(`#include <metalnessmap_fragment>`, `float metalnessFactor=min(.85,metal*.85);`)
            .replace(
              `#include <roughnessmap_fragment>`,
              `float roughnessFactor=clamp(.77-metal*.47+grain.g*.22+patina.r*.32,.21,.95);`,
            )
            .replace(
              `#include <normal_fragment_maps>`,
              `#include <normal_fragment_maps>
   { // Yüzey kabartısı: tahıl dokusunun ekran türevinden (deri gözeneği, dövme izi)
     float bh=(grain.r*.6+patina.r*.6)*.0055*duz*duz;
     vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
     float det=dot(sx,r1);
     vec3 gr=sign(det)*(dFdx(bh)*r1+dFdy(bh)*r2);
     normal=normalize(max(abs(det),1e-7)*normal-gr);
   }`,
            )
            .replace(
              `#include <opaque_fragment>`,
              `
   float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
   outgoingLight+=diffuseColor.rgb*(.095+metal*.19)+rim*kutRim*(.46+metal);
   if(metal>.97)outgoingLight+=vColor.rgb*kutGlow;
   #include <opaque_fragment>`,
            )));
    }),
    (e.customProgramCacheKey = () => `kut-forged`),
    e
  );
}
export let partCache = new Map();
export function pivot(e, t, n, r) {
  let i = new THREE.Group();
  return (e.add(i), i.position.set(t, n, r), i);
}
export function forgedPart(e, t, n) {
  let r = partCache.get(t);
  if (!r) {
    let e = new Forge();
    ((e.fine = (t) => {
      let n = e.far.length;
      (t(), (e.far.length = n));
    }),
      n(e));
    let i = e.geo(),
      a = new THREE.BufferGeometry();
    a.setIndex(e.far);
    for (let [e, t] of Object.entries(i.attributes)) a.setAttribute(e, t);
    (i.computeBoundingSphere(), (a.boundingSphere = i.boundingSphere), (r = [i, a]), partCache.set(t, r));
  }
  let i = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: !0, side: 2 })),
    a = new THREE.Mesh(r[0], i);
  return (
    (a.name = t),
    (a.castShadow = a.receiveShadow = !0),
    (a.switchDistance = (e) => {
      ((a.geometry = r[+!!e]), (a.visible = !!a.geometry.index.count));
    }),
    e.add(a),
    a
  );
}

/** V23 · Obadaki at bağlama direği (dövme kit). */

export function makeHitchingPost() {
  let e = new Forge(),
    t = new THREE.Group(),
    n = 0xd5a85f,
    r = 9312288,
    i = 5518115;
  for (let t of [-4, 4]) {
    (e.form(
      i,
      [
        [-0.19, 0.135, 0.135, t],
        [0.08, 0.137, 0.137, t],
        [0.16, 0.105, 0.105, t],
        [1.2, 0.104, 0.104, t],
        [1.42, 0.122, 0.122, t],
        [1.56, 0.094, 0.094, t],
        [1.69, 0.008, 0.008, t],
      ],
      10,
    ),
      (e.m = 0.57),
      e.gem(n, 0, 1.636, t, 0.091, 0.144, 0.091));
    for (let r of [0.13, 1.03, 1.39, 1.51]) e.ring(n, r, 0.119, 0.119, t, 0.018, 0, 12);
    e.m = 0.09;
    for (let n = 0; n < 4; n++) e.ring(r, 1.076 + n * 0.043, 0.108, 0.108, t, 0.025, 0, 14);
    for (let n = 0; n < 2; n++)
      e.tube(
        n ? r : 0xbb823e,
        [
          [-0.095, 1.19, t],
          [-0.162, 1.123, t + 0.05],
          [-0.14, 0.918, t - 0.035],
          [-0.195, 0.723 + n * 0.078, t + 0.12 * n],
        ],
        0.038,
        6,
        8,
        0.32,
      );
  }
  e.tube(
    i,
    [
      [0, 1.29, -4.18],
      [0, 1.27, 0],
      [0, 1.29, 4.18],
    ],
    0.075,
    12,
    8,
  );
  for (let t of [-3.46, 0, 3.46]) {
    for (let n = -2; n <= 2; n++)
      e.tube(
        0xc29961,
        Array.from({ length: 13 }, (e, r) => [0.082 * cos(r * 0.524), 1.28 + 0.082 * sin(r * 0.524), t + n * 0.028]),
        0.016,
        5,
        12,
      );
    (e.gem(n, -0.09, 1.228, t, 0.028, 0.115, 0.064), e.gem(r, -0.112, 1.228, t, 0.019, 0.074, 0.038));
  }
  return (e.mesh(t), t);
}
