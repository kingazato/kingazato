import * as THREE from 'three';
import { WORLD } from './Terrain.js';
import { FALL } from './cliff.js';
import { LIT, SOFT, SOFT_GLSL, SH } from './look.js';
import { mulberry32 } from '../util/noise.js';

/**
 * V56 · Ak Çağlayan'ın suyu: dudağın üstünden kıvrılıp dökülen üç katlı, saydam su perdesi, dipte savrulan pus ve sıçrayan damlalar.
 * Akış dokusu düşüş SÜRESİNE göre serilir: su aşağı indikçe hızlanır, lifleri uzar ve açılır (gerçek çağlayan gibi).
 * Üçü de sisle ve günün ışığıyla boyanır. Toplam 3 çizim.
 */
const FOG = () => ({ fogColor: { value: new THREE.Color() }, fogDensity: { value: 0.005 }, fogNear: { value: 1 }, fogFar: { value: 1000 } });
const NOISE = `float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }`;
const END = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
`;

export function buildFalls(scene) {
  const { z: z0, lip, shelf, edge, foot, w: WD } = FALL, x0 = foot[0], G = new THREE.Group(), uni = { clock: { value: 0 }, kutLit: LIT, ...SH }, W = WORLD.water;
  G.name = 'caglayan';
  // Perde (iki katlı): dudağın üstündeki akıntı → sekiye serbest düşüş → sekide kaynama → göle ikinci düşüş. q = (u, düşüş zamanı, kat, köpük)
  const NU = 44, NV = 56, NL = 3, P = [], U = [], I = [], mix = (a, b, k) => a + (b - a) * k;
  for (let l = 0; l < NL; l++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const s = j / NV, u = i / NU, rag = Math.sin(u * 9 + l * 2) * 0.16 + Math.sin(u * 23 + l) * 0.07, lump = Math.sin(u * 13 + 1) * 0.3 + Math.sin(u * 31) * 0.12; let x, y, k, f, wd;
    if (s < 0.13) { const a = 1 - s / 0.13; x = lip[0] + a * 7; y = lip[1] + 0.22 * a + l * 0.02 - 0.28 * Math.abs(u - 0.5) * 2; k = -a; f = 0; wd = WD; }
    else if (s < 0.58) { const a = (s - 0.13) / 0.45; k = a; x = mix(lip[0], shelf[0], a) - rag * (0.4 + a) - l * 0.3 * a; y = mix(lip[1], shelf[1] + lump * 0.6, a * a) - l * 0.03; f = 0.62 * a; wd = WD + 0.9 * a; }
    else if (s < 0.68) { const a = (s - 0.58) / 0.1; k = 1 + a * 0.2; x = mix(shelf[0], edge[0], a) - rag * (1.4 - a * 0.7) - l * 0.3; y = mix(shelf[1] + lump * 0.6, edge[1] + lump * 0.35, a) + (0.28 + 0.12 * l) * Math.sin(a * 3.1416); f = 0.62 + 0.38 * Math.sin(a * 1.57); wd = WD + 0.9 + 0.7 * a; }
    else { const a = (s - 0.68) / 0.32; k = 1.2 + a * 0.75; x = mix(edge[0], foot[0], a) - rag * (0.7 + 0.5 * a) - l * (0.3 + 0.1 * a); y = mix(edge[1] + lump * 0.35, foot[1], a * (0.35 + 0.65 * a)); f = 1 - 0.35 * a * (1 - a) * 4; wd = WD + 1.6 + 1.1 * a; }
    P.push(x, y, z0 + (wd - l * 0.5) * (u - 0.5)); U.push(u, k, l, f);
    if (i < NU && j < NV) { const a = l * (NU + 1) * (NV + 1) + j * (NU + 1) + i; I.push(a, a + NU + 1, a + 1, a + 1, a + NU + 1, a + NU + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(U, 4)); g.setIndex(I); g.computeBoundingSphere();
  const sheet = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: true, uniforms: { ...FOG(), ...uni },
    vertexShader: `attribute vec4 q; varying vec4 vQ; uniform float clock;
      #include <fog_pars_vertex>
      void main() { vQ = q; vec3 p = position; float k = max(q.y, 0.); p.x += sin(p.z * 1.7 + clock * 3.1 - k * 9. + q.z) * .09 * min(k, 1.); p.z += sin(clock * 2.3 + k * 7. + q.z * 2.) * .06 * min(k, 1.); vec4 mvPosition = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec4 vQ; uniform float clock; uniform vec3 kutLit; ${NOISE}
      #include <common>
      #include <fog_pars_fragment>
      // Düşen kütle: önü yuvarlak ve parlak, arkasında incelen iz (çağlayanı perde değil su yapan şey)
      float comet(vec2 p, float s) { vec2 i = floor(p); float o = 0.; for (float a = -1.; a < 1.5; a++) { vec2 c = i + vec2(a, 0.); float r = h2(c + s), y = fract(p.y + r * 7.) , x = p.x - c.x - .5 - (h2(c + s + 3.7) - .5) * .6; y = 1. - y; float wide = mix(.42, .1, pow(y, .6)); o = max(o, smoothstep(wide, wide * .25, abs(x)) * smoothstep(0., .1, y) * pow(1. - y, 1.6) * (.5 + .5 * h2(vec2(c.x + s, floor(p.y + r * 7.))))); } return o; }
      void main() {
        float u = vQ.x, k = vQ.y, l = vQ.z, f = max(k, 0.), t = clock, foam = vQ.w; vec2 p = vec2(u * 8.6 + l * 3.7 + .3 * sin(f * 5. + t * .7 + l) * f, (k > 0. ? k : k * .8) * 5.2 - t * 3.1);
        float a = n2(p * vec2(1.7, .5) + l * 9.), b = n2(p * vec2(5.3, .8) + 4.), c = n2(p * vec2(14., 1.6) + 8.), e = n2(p * vec2(31., 3.)), m = max(comet(vec2(u * 9. + l * 3.3, k * 1.7 - t * 1.05), l * 11.), .8 * comet(vec2(u * 17. + l * 5.1, k * 2.6 - t * 1.6), l * 11. + 5.));
        float d = a * .3 + b * .28 + c * .24 + e * .18, fall = smoothstep(.0, .25, k);
        // Suyu yaran taşlar: dudakta sabit yarıklar, aşağıda kapanır; yanlarda ince tüller
        float split = 1. - .85 * fall * (1. - .6 * foam) * max(smoothstep(.045, .0, abs(u - .3 - .015 * sin(k * 6.))), smoothstep(.03, 0., abs(u - .69 + .012 * sin(k * 9.)))), veil = mix(.62, 1., smoothstep(.02, .3, min(u, 1. - u)));
        float side = min(u, 1. - u) * 8.6, edge = smoothstep(0., .4 + .9 * min(f, 1.), side - (1. - n2(vec2(k * 6. - t * 1.9, u * 3. + l))) * (.35 + 1.2 * min(f, 1.)));
        float thick = (d - .5) * 1.5 + m * .75 * fall + .32 * foam, need = l < .5 ? -.16 : .06 + .1 * l, alpha = smoothstep(need, need + .34, thick * veil + .02) * edge * split * (l < .5 ? .95 : .78);
        alpha *= smoothstep(-.3, -.1, k); if (l > .5) alpha *= smoothstep(.0, .22, k); if (alpha < .01) discard;
        // Dudakta cam gibi, düşerken ağaran, sekide ve dipte köpük
        float white = clamp(.15 + .55 * smoothstep(-.2, .55, thick) * (.3 + .7 * fall) + .5 * m * fall + .35 * foam * (.5 + c), 0., 1.), relief = .7 + .3 * c + .22 * (e - .5) + .25 * m;
        vec3 col = mix(vec3(.09, .165, .17), vec3(.7, .77, .79), white) * relief * mix(.72, 1., smoothstep(0., .4, u + .15 * a));
        gl_FragColor = vec4(col * kutLit, alpha);${END}
      }` }));
  sheet.renderOrder = 1; sheet.name = 'perde'; G.add(sheet);

  // Pus: dipte kabaran, aşağı akıntıya savrulan yumuşak öbekler (kameraya dönük kareler, köşe gölgelendiricide)
  const rnd = mulberry32(77), N = 46, quad = new THREE.PlaneGeometry(1, 1), pg = new THREE.InstancedBufferGeometry(); pg.index = quad.index; pg.setAttribute('position', quad.attributes.position); pg.setAttribute('uv', quad.attributes.uv);
  pg.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(N * 4).map(() => rnd()), 4)); pg.instanceCount = N; pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 - 4, W + 3, z0), 14);
  const puff = new THREE.Mesh(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...FOG(), ...uni, ...SOFT },
    vertexShader: `attribute vec4 s; varying vec2 vUv2; varying float vA, vS, vL; varying vec3 vP3; uniform float clock;
      #include <fog_pars_vertex>
      void main() {
        float life = fract(clock * (.1 + .07 * s.w) + s.x), a = s.y * 6.283 + clock * .15 * (s.z - .5); float up = step(.68, s.x); vec3 c = mix(vec3(${x0.toFixed(2)} - .4 - life * (1.6 + 4.2 * s.z), ${W.toFixed(2)} + .5 + life * (.6 + 4.2 * s.w * s.w), ${z0.toFixed(1)} + (s.y - .5) * 10.5 + life * (s.x - .5) * 5.), vec3(${(shelf[0] - 0.6).toFixed(2)} - life * (1.5 + 3. * s.z), ${(shelf[1] + 0.3).toFixed(2)} + life * (.8 + 1.6 * s.w), ${z0.toFixed(1)} + (s.y - .5) * 8. + life * (s.z - .5) * 3.), up);
        vec4 mvPosition = modelViewMatrix * vec4(c, 1.); float r = (1.5 + 3.6 * life) * mix(1., .62, up); vec2 q = position.xy; mvPosition.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * q * r * 1.5; vP3 = mvPosition.xyz;
        vUv2 = uv; vS = s.w * 40.; vL = life; vA = sin(3.1416 * pow(life, .6)) * smoothstep(2., 11., -mvPosition.z) * .34; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 vUv2; varying float vA, vS, vL; varying vec3 vP3; uniform float clock; uniform vec3 kutLit; ${NOISE} ${SOFT_GLSL}
      #include <common>
      #include <fog_pars_fragment>
      void main() { vec2 q = vUv2 * 2. - 1.; float r = dot(q, q); if (r > 1.) discard;
        // Bükülmüş gürültü: öbek yaşlandıkça eşik yükselir, buğu tek parça kalmaz; tel tel çözülür
        float m = n2(vUv2 * 2.3 + vS + clock * .05), n = n2(vUv2 * vec2(4.6, 3.4) - vS + m * 1.9) * .62 + n2(vUv2 * vec2(11., 8.) + vS + m * 3.1 + clock * .12) * .38, e = mix(.08, .5, vL);
        float a = smoothstep(e, e + .56, n) * smoothstep(1., .08, r) * vA * kutSoft(vP3, 2.6); if (a < .004) discard;
        gl_FragColor = vec4(mix(vec3(.62, .69, .74), vec3(.8, .85, .87), n) * kutLit, a);${END} }` }));
  puff.renderOrder = 3; G.add(puff);

  // Damlalar: dibe çarpan sudan ve perdenin kenarlarından yay çizerek sıçrar
  const M = 170, dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 3), 3)); dg.setAttribute('s', new THREE.BufferAttribute(new Float32Array(M * 4).map(() => rnd()), 4)); dg.boundingSphere = pg.boundingSphere;
  const drops = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...FOG(), ...uni, px: { value: 400 } },
    vertexShader: `attribute vec4 s; varying float vA; uniform float clock, px;
      #include <fog_pars_vertex>
      void main() { float T = .55 + .5 * s.w, life = fract(clock / T + s.x), a = life * T, cyc = floor(clock / T + s.x), z = fract(s.y + cyc * .618) - .5; vec3 v = vec3(-1.2 - 3.4 * s.z, 2.2 + 3.6 * s.w * s.w, (s.x - .5) * 4.);
        vec4 mvPosition = modelViewMatrix * vec4(${x0.toFixed(2)} - .3 + v.x * a, ${W.toFixed(2)} + .1 + v.y * a - 4.9 * a * a, ${z0.toFixed(1)} + z * 9.6 + v.z * a, 1.); gl_Position = projectionMatrix * mvPosition;
        vA = (1. - life) * .8 * smoothstep(90., 40., -mvPosition.z); gl_PointSize = clamp(px * (.05 + .06 * s.z) / -mvPosition.z, 1., 9.);
      #include <fog_vertex>
      }`,
    fragmentShader: `varying float vA; uniform vec3 kutLit;
      #include <common>
      #include <fog_pars_fragment>
      void main() { float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(vec3(.86, .92, .95) * kutLit, vA * (1. - r * r));${END} }` }));
  drops.renderOrder = 3; G.add(drops); sheet.userData.mirror = true; scene.add(G);
  const c = new THREE.Vector3(x0, 4, z0), size = new THREE.Vector2();
  drops.onBeforeRender = (r) => { r.getDrawingBufferSize(size); drops.material.uniforms.px.value = size.y; };
  return (t, cam) => { const d = cam.distanceTo(c); G.visible = d < 230; if (!G.visible) return; uni.clock.value = t; puff.visible = d < 150; drops.visible = d < 80; };
}
