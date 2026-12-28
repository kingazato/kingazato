import * as THREE from 'three';
import { WORLD } from './Terrain.js';
import { LIT, SH } from './look.js';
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

export function buildFalls(scene, x0 = 158.8, z0 = 80) {
  const G = new THREE.Group(), uni = { clock: { value: 0 }, kutLit: LIT, ...SH }, W = WORLD.water, top = 16.25, drop = top - W + 0.5;
  G.position.set(0, 0, 0); G.name = 'caglayan';
  // Perde: önce dudağın üstündeki akıntı, sonra serbest düşüş (yol = zamana göre parabol)
  const NU = 40, NV = 34, P = [], U = [], I = [];
  for (let l = 0; l < 3; l++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const s = j / NV, u = i / NU, k = (s - 0.22) / 0.78, wide = (8.6 + (k > 0 ? 1.7 * k : 0) - l * 0.5) * (u - 0.5), bend = Math.sin(u * 9 + l * 2) * 0.16 + Math.sin(u * 23 + l) * 0.07;
    const fall = k > 0, x = fall ? x0 + 6.4 * (1 - k) - bend * (0.4 + k) - l * 0.32 * k : x0 + 6.4 + (1 - s / 0.22) * 7, y = fall ? top - drop * k * k - l * 0.03 : top + 0.22 * (1 - s / 0.22) + l * 0.02;
    P.push(x, y + (fall ? 0 : -0.28 * Math.abs(u - 0.5) * 2), z0 + wide); U.push(u, k, l);
    if (i < NU && j < NV) { const a = l * (NU + 1) * (NV + 1) + j * (NU + 1) + i; I.push(a, a + NU + 1, a + 1, a + 1, a + NU + 1, a + NU + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I); g.computeBoundingSphere();
  const sheet = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: true, uniforms: { ...FOG(), ...uni },
    vertexShader: `attribute vec3 q; varying vec3 vQ; uniform float clock;
      #include <fog_pars_vertex>
      void main() { vQ = q; vec3 p = position; float k = max(q.y, 0.); p.x += sin(p.z * 1.7 + clock * 3.1 - k * 9. + q.z) * .09 * k; p.z += sin(clock * 2.3 + k * 7. + q.z * 2.) * .07 * k; vec4 mvPosition = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vQ; uniform float clock; uniform vec3 kutLit; ${NOISE}
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        float u = vQ.x, k = vQ.y, l = vQ.z, f = max(k, 0.), t = clock; vec2 p = vec2(u * 8.6 + l * 3.7 + .25 * sin(f * 5. + t * .7 + l), (k > 0. ? k : k * .8) * 5.2 - t * 3.1);
        // İnce lifler (yatayda sık, düşüş yönünde uzun) + iri dalga dalga gelen kütleler
        float a = n2(p * vec2(2.3, .55) + l * 9.), b = n2(p * vec2(6.1, .9) + 4.), c = n2(p * vec2(15., 1.7) + 8.), e = n2(p * vec2(33., 3.2)), puls = n2(vec2(u * 2.2 + l, k * 2.4 - t * 1.25));
        float d = a * .34 + b * .3 + c * .22 + e * .14; d += (puls - .5) * .3;
        float side = min(u, 1. - u) * 8.6, edge = smoothstep(0., .5 + 1.1 * f, side - (1. - n2(vec2(k * 7. - t * 2.2, u * 3. + l))) * (.35 + 1.4 * f));
        float hole = l < .5 ? .1 : .34 + .08 * l, alpha = smoothstep(hole, hole + .3, d + .1 * f) * edge * (l < .5 ? .93 : .72);
        alpha *= smoothstep(-.3, -.1, k); if (l > .5) alpha *= smoothstep(.0, .22, k);
        // Dudakta cam gibi, aşağıda köpürmüş
        float white = clamp(smoothstep(.34, .66, d) * (.35 + .8 * smoothstep(.0, .35, k)) + .35 * smoothstep(.55, 1., k), 0., 1.);
        vec3 col = mix(vec3(.115, .2, .205), vec3(.8, .86, .87), white) * (.72 + .4 * c) * (.82 + .18 * l) * mix(.74, 1., smoothstep(0., .4, u + .15 * a));
        if (alpha < .01) discard;
        gl_FragColor = vec4(col * kutLit, alpha);${END}
      }` }));
  sheet.renderOrder = 1; sheet.name = 'perde'; G.add(sheet);

  // Pus: dipte kabaran, aşağı akıntıya savrulan yumuşak öbekler (kameraya dönük kareler, köşe gölgelendiricide)
  const rnd = mulberry32(77), N = 46, quad = new THREE.PlaneGeometry(1, 1), pg = new THREE.InstancedBufferGeometry(); pg.index = quad.index; pg.setAttribute('position', quad.attributes.position); pg.setAttribute('uv', quad.attributes.uv);
  pg.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(N * 4).map(() => rnd()), 4)); pg.instanceCount = N; pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 - 4, W + 3, z0), 14);
  const puff = new THREE.Mesh(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...FOG(), ...uni },
    vertexShader: `attribute vec4 s; varying vec2 vUv2; varying float vA, vS; uniform float clock;
      #include <fog_pars_vertex>
      void main() {
        float life = fract(clock * (.1 + .07 * s.w) + s.x), a = s.y * 6.283 + clock * .15 * (s.z - .5); vec3 c = vec3(${x0.toFixed(2)} - .4 - life * (3. + 6.5 * s.z), ${W.toFixed(2)} + .5 + life * (.6 + 4.2 * s.w * s.w), ${z0.toFixed(1)} + (s.y - .5) * 10.5 + life * (s.x - .5) * 5.);
        vec4 mvPosition = modelViewMatrix * vec4(c, 1.); float r = 1.5 + 3.6 * life; vec2 q = position.xy; mvPosition.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * q * r * 1.5;
        vUv2 = uv; vS = s.w * 40.; vA = sin(3.1416 * pow(life, .6)) * smoothstep(2., 11., -mvPosition.z) * .25; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 vUv2; varying float vA, vS; uniform float clock; uniform vec3 kutLit; ${NOISE}
      #include <common>
      #include <fog_pars_fragment>
      void main() { vec2 q = vUv2 * 2. - 1.; float r = dot(q, q), n = n2(vUv2 * 3.1 + vS) * .6 + n2(vUv2 * 7.3 - vS + clock * .2) * .4, a = smoothstep(1., .1, r + (n - .5) * .9) * vA; if (a < .004) discard;
        gl_FragColor = vec4(vec3(.74, .8, .83) * kutLit, a);${END} }` }));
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
