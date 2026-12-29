import * as THREE from 'three';
import { Forge, TAU } from './forge.js';
import { heightAt } from './Terrain.js';

/** Erlik Han'ın boş tahtı (Bölüm V sonu): dokuz basamak, dokuz oğul için dokuz boynuzlu sırtlık, ortasında sönmeyen yarık. */
const { sin, cos, PI } = Math;
export function throne(x, z) {
  const root = new THREE.Group(), f = new Forge(), IRON = 0x5a5266, DARK = 0x3a3444, BONE = 0xd8caa8, GOLD = 0xc8963e;
  root.position.set(x, heightAt(x, z) - 0.15, z); root.scale.setScalar(1.2);
  f.m = 0.15; f.j = 0.03;
  for (let k = 0; k < 3; k++) f.form(k % 2 ? DARK : 0x4a4452, [[k * 0.34, 3.6 - k * 0.75, 2.9 - k * 0.62], [k * 0.34 + 0.3, 3.5 - k * 0.75, 2.8 - k * 0.62], [k * 0.34 + 0.34, 3.4 - k * 0.75, 2.7 - k * 0.62], [k * 0.34 + 0.345, 0.01, 0.01]], 28); // basamaklar
  f.m = 0.5;
  f.form(IRON, [[1.0, 0.95, 0.75], [1.65, 0.9, 0.7], [1.78, 1.0, 0.8], [1.86, 0.98, 0.78], [1.87, 0.01, 0.01]], 6); // oturak
  for (const s of [-1, 1]) { // kolluklar: kuru kafa ve pençe
    f.tube(IRON, [[s * 0.95, 1.7, -0.5], [s * 1.02, 2.35, -0.3], [s * 1.0, 2.42, 0.55], [s * 0.98, 2.2, 0.78]], 0.13, 9, 14);
    f.m = 0.1; f.egg(BONE, s * 0.99, 2.42, 0.72, 0.17, 0.17, 0.19, 0, 12, 8); f.egg(BONE, s * 0.99, 2.28, 0.82, 0.1, 0.08, 0.1, 0, 8, 6); for (const e of [-1, 1]) f.egg(0x0c0a0c, s * 0.99 + e * 0.065, 2.44, 0.88, 0.042, 0.046, 0.03, 0, 7, 5); f.m = 0.5;
  }
  for (let i = 0; i < 9; i++) { // sırtlık: dokuz oğul
    const u = (i - 4) / 4, h = 5.4 - 1.5 * u * u + (i === 4 ? 0.7 : 0), b = u * 0.95;
    f.tube(i % 2 ? DARK : IRON, [[b * 0.9, 1.6, -0.62], [b * 1.05, 3, -0.78], [b * 1.35, h - 0.7, -0.95], [b * 1.75, h, -0.8]], (t) => 0.2 * (1 - 0.86 * t), 9, 18);
    f.ring(GOLD, 2.4, 0.2, 0.2, -0.72, 0.02, b * 0.98, 10);
    if (i !== 8) { f.m = 0.1; f.egg(BONE, b * 1.32, h - 0.75, -0.78, 0.13, 0.14, 0.13, 0, 9, 7); f.m = 0.5; } // dokuzuncunun yeri boştur
  }
  f.tube(GOLD, Array.from({ length: 15 }, (_, i) => { const a = -PI / 2 + (i / 14) * PI; return [1.15 * sin(a), 3.0 + 1.25 * cos(a), -0.72 - 0.05 * cos(a)]; }), 0.045, 7, 28);
  for (const s of [-1, 1]) { // tahtın iki yanında tunç meşale çanakları
    f.m = 0.8; f.tube(GOLD, [[s * 3.1, 0.2, 1.5], [s * 3.0, 0.9, 1.45], [s * 3.1, 1.55, 1.5]], (t) => 0.11 - 0.05 * sin(t * PI), 9, 10); f.ring(GOLD, 1.55, 0.34, 0.34, 1.5, 0.05, s * 3.1, 14); f.egg(IRON, s * 3.1, 1.44, 1.5, 0.33, 0.2, 0.33, 0, 14, 8); f.m = 0.5;
  }
  const mesh = f.mesh(root); mesh.castShadow = mesh.receiveShadow = true;
  const mat = new THREE.MeshBasicMaterial({ color: 0x6affa8, transparent: true, opacity: 0.8, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), rift = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).scale(0.42, 1.9, 1), mat);
  rift.position.set(0, 3.1, -0.55); root.add(rift);
  const base = new THREE.Mesh(new THREE.RingGeometry(3.7, 3.95, 60).rotateX(-PI / 2), mat); base.position.y = 0.22; root.add(base);
  // Alev ve yere düşen sıcak ışık: siyah = saydam (toplamalı), gerçek ışık kaynağı eklemez
  const uT = { value: 0 }, havuzM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), L = new THREE.CylinderGeometry(1, 1, 1.5, 12, 14, true).translate(0, 0.75, 0), havuz = new THREE.CircleGeometry(3.4, 32).rotateX(-PI / 2);
  // Alev: kenarı bakışa göre erir (sert kenar yok), dibi soluk sarı, gövdesi turuncu, ucu kızıl; dili yukarı akan dalgayla kıvrılır
  const alevM = new THREE.ShaderMaterial({ uniforms: { uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    vertexShader: 'uniform float uT; varying float vY; varying vec3 vN, vV; varying float vA; void main(){ float y = position.y / 1.5, s = modelMatrix[3].x * 3.1, r = .30 * pow(y + .02, .35) * pow(1. - y, .8) * 1.35, a = atan(position.z, position.x); vec3 p = vec3(position.x * r, position.y, position.z * r); p.xz *= 1. + .22 * y * sin(a * 3. + y * 9. - uT * 9. + s); p.x += y * y * (.16 * sin(uT * 5.1 - y * 5. + s) + .07 * sin(uT * 11.3 - y * 9.)); p.z += y * y * .12 * sin(uT * 4.3 - y * 4. + s * 2.); p.y *= 1. + .12 * sin(uT * 7.7 + s) ; vY = y; vA = a; vec4 m = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * vec3(position.x, .25, position.z)); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float uT; varying float vY, vA; varying vec3 vN, vV; void main(){ float k = pow(clamp(dot(normalize(vN), normalize(vV)), 0., 1.), 1.7), d = .78 + .22 * sin(vA * 4. + vY * 13. - uT * 10.); vec3 c = mix(vec3(1., .66, .26), vec3(.95, .30, .05), smoothstep(.05, .42, vY)); c = mix(c, vec3(.55, .07, .015), smoothstep(.45, .95, vY)); gl_FragColor = vec4(c * k * d * smoothstep(0., .07, vY) * (1. - smoothstep(.72, 1., vY)) * .95, 1.); }' });
  { const p = havuz.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(i ? [0, 0, 0] : [0.3, 0.13, 0.035], i * 3); havuz.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  // Meşale ışığı tahtın ve basamakların yüzüne düşer (gerçek ışık kaynağı eklenmez, telefon yorulmaz)
  { const m = mesh.material, eski = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { eski?.call(m, sh, r); sh.uniforms.uT = uT;
    sh.vertexShader = 'varying vec3 vTp, vTn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp = position; vTn = normal;');
    sh.fragmentShader = 'uniform float uT; varying vec3 vTp, vTn;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfor (float s = -1.; s < 2.; s += 2.) { vec3 L = vec3(s * 3.1, 2.15, 1.5) - vTp; float d = length(L); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .47, .16) * max(0., dot(normalize(vTn), L / d) * .8 + .2) * (8. + 1.1 * sin(uT * 7. + s * 2.)) / (1. + d * d * .55); }'); }; m.customProgramCacheKey = () => 'taht-mesale'; }
  for (const s of [-1, 1]) { const a = new THREE.Mesh(L, alevM), h = new THREE.Mesh(havuz, havuzM); a.position.set(s * 3.1, 1.5, 1.5); h.position.set(s * 3.1, 0.26, 1.7); root.add(a, h); }
  return { root, tick: (t) => { uT.value = t; mat.opacity = 0.55 + 0.25 * sin(t * 1.9) + 0.1 * sin(t * 7.3); rift.scale.x = 1 + 0.25 * sin(t * 2.7); base.rotation.y = t * 0.1 % TAU; }, free: () => root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }) };
}
