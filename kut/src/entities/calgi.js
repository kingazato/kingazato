import * as THREE from 'three';
import { Forge, forgedMaterial } from '../world/forge.js';
import { LIT } from '../world/look.js';
import { ENEMY_TYPES } from './Enemy.js';
import './sons.js';

/**
 * Vurulan nesneler (V60): Ay tutulunca çalınan beş ses (kazan, demir, davul, çan, kalkan) ve Gün Ana'nın tunç aynası.
 * Düşman gibi hedef alınır ki her sınıf (yakın, uzak, büyülü) aynı düğmeyle vurabilsin; ama can taşımaz, saldırmaz: vuruş `Moon.rung`a gider.
 */
const { sin, cos, PI, max, min } = Math, TAU = PI * 2, S2 = [-1, 1], kits = {};
const WOOD = 0x6a4a30, WOOD2 = 0x513722, IRON = 0x4a4c52, SOOT = 0x1d1b1d, BRONZE = 0xb98542, GOLD = 0xe0b45a, ROPE = 0x9c8458, RED = 0x9a2a20;
const thin = (r, k = 0.3) => (t) => r * (1 - k * t);
/** Üç ya da iki ayaklı sehpa. */
function stand(f, w, h, legs = 2) {
  f.m = 0.05;
  if (legs === 3) for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.3; f.tube(i ? WOOD : WOOD2, [[sin(a) * w, -0.1, cos(a) * w], [sin(a) * w * 0.45, h * 0.6, cos(a) * w * 0.45], [-sin(a) * 0.08, h + 0.22, -cos(a) * 0.08]], thin(0.062), 9, 9); }
  else { for (const s of S2) { f.tube(WOOD, [[s * w, -0.12, 0.02], [s * w * 0.98, h * 0.5, 0], [s * w * 1.0, h, 0]], thin(0.085, 0.2), 9, 9); f.tube(WOOD2, [[s * w * 1.0, 0.0, 0.42], [s * w * 0.99, h * 0.42, 0]], thin(0.05), 7, 6); f.tube(WOOD2, [[s * w * 1.0, 0.0, -0.42], [s * w * 0.99, h * 0.42, 0]], thin(0.05), 7, 6); f.ring(ROPE, h * 0.9, 0.092, 0.092, 0, 0.018, s * w, 10); }
    f.tube(WOOD, [[-w * 1.28, h * 0.985, 0], [0, h * 1.03, 0], [w * 1.28, h * 0.985, 0]], 0.075, 9, 12); }
}
const BUILD = {
  kazan(f, m) { // sehpada asılı bakır kazan
    stand(f, 0.95, 2.05, 3); m.m = 0.55;
    m.form(0x8c5a2c, [[0.42, 0.02, 0.02, 0, 0.5], [0.44, 0.24, 0.24, 0, 0.5], [0.56, 0.42, 0.42, 0, 0.6], [0.78, 0.5, 0.5, 0, 0.85], [1.0, 0.475, 0.475], [1.12, 0.45, 0.45], [1.17, 0.5, 0.5, 0, 1.15], [1.19, 0.5, 0.5, 0, 1.2], [1.17, 0.43, 0.43, 0, 0.5], [0.9, 0.44, 0.44, 0, 0.25], [0.6, 0.3, 0.3, 0, 0.2], [0.55, 0.01, 0.01, 0, 0.2]], 30, (q, a, n) => [q[0] * (1 + 0.012 * sin(a * 9 + n * 5)), q[1], q[2] * (1 + 0.012 * sin(a * 7 + 1)), q[3]]);
    m.m = 0.4; for (const s of S2) m.tube(IRON, [[s * 0.47, 1.1, 0], [s * 0.44, 1.5, 0], [0, 1.98, 0]], 0.02, 6, 12); m.ring(IRON, 1.96, 0.06, 0.06, 0, 0.018, 0, 10); m.ring(GOLD, 1.02, 0.478, 0.478, 0, 0.012, 0, 30);
    return { y: 1.98, sway: 0.16, say: 'KAZAN', tone: [196, 'triangle'], color: '#ffc27a', top: 2.3 };
  },
  demir(f, m) { // asılı demir levhalar
    stand(f, 0.95, 2.1); m.m = 0.75;
    // Obada ne kadar demir varsa asılmış: iki saban demiri, iri at nalı, balta ağzı ve üzengi. Kenarları aşınıp parlamış
    const K = 0x33363c, K2 = 0x2a2c31, ip = (x, y) => { m.m = 0.05; for (const s of S2) m.tube(ROPE, [[x + s * 0.018, y, 0], [x + s * 0.012, (y + 2.1) / 2, 0], [x, 2.12, 0]], 0.011, 5, 3); m.m = 0.8; }, hs = (n) => { const v = sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    for (const [x, h, w] of [[-0.68, 1.12, 0.075], [-0.38, 0.82, 0.085]]) { const y = 1.82 - h; m.patch(x < -0.5 ? K : K2, 12, 16, (u, v) => { const a = u * TAU, sq = (k) => Math.sign(k) * Math.abs(k) ** 0.4, W = w * (1 - 0.72 * max(0, 0.22 - v) / 0.22) * (1 + 0.02 * sin(v * 37)), e = Math.abs(cos(a)) ** 6; return [x + sq(cos(a)) * W, y + h * v, sq(sin(a)) * 0.03 * (0.5 + 0.5 * min(1, v * 4)), 0.42 + 0.2 * hs(Math.round(u * 12) * 7 + Math.round(v * 16) * 3) + 0.8 * e]; }); m.egg(K, x, y + h, 0, w, 0.03, 0.03, 0, 8, 4); ip(x, y + h); }
    { const x = 0.0, y = 1.6, R = 0.2; m.patch(K, 8, 26, (u, v) => { const a = u * TAU, t = -0.78 + v * (PI + 1.56), c = Math.cos(a), s = Math.sin(a), k = 0.052 * (1 - 0.25 * Math.abs(v * 2 - 1) ** 4), r = R + k * c; return [x + cos(t) * r * (sin(t) < 0 ? 0.92 : 1), y + sin(t) * r * 1.12, s * 0.022, 0.7 + 0.25 * hs(Math.round(v * 26)) + 0.8 * Math.abs(c) ** 5]; }); for (const t of [0.1, 0.65, 1.2, 1.94, 2.5, 3.05]) m.egg(0x15161a, x + cos(t) * R, y + sin(t) * R * 1.12, 0.021, 0.013, 0.02, 0.005, t, 6, 4); ip(x, y + 0.27); } // nal
    { const x = 0.36, y = 1.52; for (const s of S2) m.patch(K2, 12, 10, (u, v) => { const X = -0.12 + 0.34 * v, hh = 0.075 + 0.17 * v ** 2.2, e = v > 0.86 ? 1.3 : 0; return [x + X - 0.03 * (u * 2 - 1) ** 2 * v, y + (u * 2 - 1) * hh, s * 0.05 * (1 - v) ** 0.7, 0.65 + 0.25 * hs(Math.round(u * 12) + Math.round(v * 10) * 13) + e]; }, false); m.patch(K2, 12, 3, (u, v) => { const a = u * TAU, r = 0.075; return [x - 0.12 + 0.05 * cos(a), y - r + 2 * r * v, 0.05 * sin(a), 0.8]; }); ip(x - 0.08, y + 0.1); } // balta
    { const x = 0.7, y = 1.56; m.patch(K, 8, 24, (u, v) => { const a = u * TAU, t = v * TAU, r = 0.15 + 0.02 * Math.cos(a); return [x + cos(t) * r, y + sin(t) * r * 1.15, 0.022 * sin(a), 0.75 + 0.5 * Math.abs(cos(a)) ** 4]; }); m.patch(K, 10, 6, (u, v) => { const a = u * TAU; return [x - 0.13 + 0.26 * v, y - 0.15 + 0.018 * sin(a), 0.062 * cos(a), 0.8]; }); m.ring(K, y + 0.2, 0.028, 0.008, 0, 0.011, x, 10); ip(x, y + 0.21); } // üzengi
    return { y: 2.05, sway: 0.34, say: 'DEMİR', tone: [622, 'square'], color: '#cfe0ff', top: 2.3 };
  },
  davul(f, m) { // iki yüzü derili büyük davul
    stand(f, 0.98, 2.2); m.m = 0.05; const y = 1.18, R = 0.72, D = 0.26;
    m.patch(RED, 34, 5, (u, v) => { const a = u * TAU, k = 1 + 0.035 * sin(v * PI); return [cos(a) * R * k, y + sin(a) * R * k, -D + 2 * D * v, 0.7 + 0.35 * sin(a) * 0.5]; });
    for (const s of S2) { m.patch(0xe2cfa4, 34, 6, (u, v) => { const a = u * TAU, r = R * (1 - v) * 0.985; return [cos(a) * r * s, y + sin(a) * r, s * (D + 0.012 + 0.02 * v * (2 - v)), 0.82 + 0.2 * v]; }); m.patch(WOOD2, 34, 3, (u, v) => { const a = u * TAU, r = R * 1.02 + 0.028 * sin(v * PI); return [cos(a) * r, y + sin(a) * r, s * (D - 0.05 + 0.08 * v), 1]; }); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 0.5) / 16) * TAU; m.tube(ROPE, [[cos(a) * R * 1.045, y + sin(a) * R * 1.045, D - 0.03], [cos(b) * R * 1.05, y + sin(b) * R * 1.05, -D + 0.03]], 0.011, 4, 3); }
    // derinin üstünde aşı boyası: ortada ışınlı Gün, çevresinde halka, halkanın dışında sekiz küçük resim (geyik, atlı, kuş, kişi)
    const z = D + 0.036, A = 0x8e2f1a, B = 0x34231c, cz = (c, pts, r = 0.011) => m.tube(c, pts.map(([X, Y]) => [X, y + Y, z]), r, 4, pts.length > 2 ? pts.length * 3 : 2), daire = (c, r, q = 0.012) => m.patch(c, 40, 2, (u, v) => { const a = u * TAU, k = r + q * (v - 0.5) * 2; return [cos(a) * k, y + sin(a) * k, z, 1]; });
    m.patch(A, 24, 2, (u, v) => { const a = u * TAU, r = 0.115 * (1 - v); return [cos(a) * r, y + sin(a) * r, z + 0.002, 0.95]; }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = i % 2 ? 0.2 : 0.25; cz(A, [[cos(a) * 0.145, sin(a) * 0.145], [cos(a) * l, sin(a) * l]], 0.012); } daire(B, 0.3, 0.008); daire(A, 0.335, 0.012); daire(B, 0.62, 0.008);
    const RES = [[[[-0.06, 0], [0.05, 0.005]], [[-0.05, 0], [-0.055, -0.07]], [[0.04, 0], [0.05, -0.07]], [[0.05, 0.005], [0.075, 0.05]], [[0.07, 0.05], [0.05, 0.1]], [[0.075, 0.05], [0.1, 0.095]]], [[[-0.06, -0.02], [0.05, -0.015]], [[-0.05, -0.02], [-0.06, -0.08]], [[0.045, -0.02], [0.05, -0.08]], [[0.05, -0.015], [0.085, 0.03]], [[-0.005, -0.02], [0, 0.06]], [[-0.03, 0.03], [0.035, 0.025]]], [[[-0.09, 0.04], [-0.04, 0.02], [0, -0.03], [0.04, 0.02], [0.09, 0.04]], [[0, -0.03], [0, 0.05]]], [[[0, -0.02], [0, 0.05]], [[-0.05, 0.05], [0, 0.025], [0.05, 0.05]], [[0, -0.02], [-0.035, -0.085]], [[0, -0.02], [0.035, -0.085]]]];
    for (let i = 0; i < 8; i++) { const a = PI / 2 - ((i + 0.5) / 8) * TAU, X = cos(a) * 0.478, Y = sin(a) * 0.478; for (const p of RES[i % 4]) cz(i % 2 ? A : B, p.map(([u, v]) => [X + u, Y + v]), 0.0095); if (i % 4 === 3) m.egg(i % 2 ? A : B, X, y + Y + 0.075, z, 0.02, 0.02, 0.006, 0, 8, 4); }
    for (const s of S2) m.tube(ROPE, [[s * 0.5, y + 0.54, 0], [s * 0.62, 2.2, 0]], 0.02, 5, 3);
    return { y: 2.2, sway: 0.12, say: 'DAVUL', tone: null, color: '#ff9a7a', top: 2.4 };
  },
  can(f, m) { // tunç çan
    stand(f, 0.85, 2.35); m.m = 0.6;
    m.form(BRONZE, [[1.05, 0.44, 0.44, 0, 0.8], [1.08, 0.47, 0.47], [1.16, 0.42, 0.42], [1.36, 0.33, 0.33], [1.62, 0.29, 0.29], [1.82, 0.23, 0.23], [1.92, 0.12, 0.12], [1.96, 0.01, 0.01]], 28); m.form(SOOT, [[1.06, 0.43, 0.43], [1.4, 0.3, 0.3], [1.8, 0.02, 0.02]], 20, (q) => [q[0], q[1], q[2], 0.5]);
    for (const y of [1.2, 1.62]) m.ring(GOLD, y, y > 1.4 ? 0.295 : 0.405, y > 1.4 ? 0.295 : 0.405, 0, 0.014, 0, 26); m.tube(IRON, [[0, 1.94, 0], [0.09, 2.08, 0], [0, 2.26, 0], [-0.09, 2.08, 0], [0, 1.94, 0]], 0.022, 6, 12); m.tube(IRON, [[0, 1.6, 0], [0, 1.14, 0]], 0.016, 5, 3); m.egg(IRON, 0, 1.06, 0, 0.075, 0.09, 0.075, 0, 10, 7);
    return { y: 2.24, sway: 0.4, say: 'ÇAN', tone: [880, 'sine'], color: '#ffe39a', top: 2.5 };
  },
  kalkan(f, m) { // direğe asılı alp kalkanı
    f.m = 0.05; f.tube(WOOD, [[0, -0.2, 0], [0.02, 1.1, 0], [0, 2.3, 0]], thin(0.1, 0.25), 10, 10); f.tube(WOOD2, [[-0.55, 1.95, 0.02], [0, 1.98, 0.02], [0.55, 1.95, 0.02]], 0.05, 8, 8); f.egg(IRON, 0, 2.32, 0, 0.09, 0.1, 0.09, 0, 10, 6); f.ring(ROPE, 1.96, 0.1, 0.1, 0, 0.03, 0, 10); for (let i = 0; i < 5; i++) { const a = i * 1.26; f.egg(0x6b6660, sin(a) * 0.24, 0.02, cos(a) * 0.24, 0.13, 0.1, 0.12, a, 8, 5); }
    const y = 1.34, R = 0.62, z0 = 0.17; m.m = 0.1; m.patch(RED, 36, 9, (u, v) => { const a = u * TAU, r = R * v, seg = Math.floor(u * 8) % 2; return [cos(a) * r, y + sin(a) * r, z0 + 0.13 * (1 - v * v), 0.75 + 0.3 * sin(a) * v, seg ? RED : 0x33262a]; });
    m.patch(WOOD2, 36, 2, (u, v) => { const a = u * TAU, r = R * (1 - v * 0.96); return [-cos(a) * r, y + sin(a) * r, z0 - 0.02, 0.8]; }); m.m = 0.65; m.patch(0x8a8f98, 40, 4, (u, v) => { const a = u * TAU, b = v * TAU, r = R + 0.035 * cos(b); return [cos(a) * r, y + sin(a) * r, z0 + 0.035 * sin(b), 1]; });
    m.egg(0x9aa0aa, 0, y, z0 + 0.13, 0.17, 0.17, 0.1, 0, 18, 8); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; m.egg(GOLD, cos(a) * 0.5, y + sin(a) * 0.5, z0 + 0.06, 0.026, 0.026, 0.02, 0, 7, 4); } for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; m.tube(0x8a8f98, [[cos(a) * 0.16, y + sin(a) * 0.16, z0 + 0.14], [cos(a) * 0.58, y + sin(a) * 0.58, z0 + 0.03]], 0.018, 5, 5); }
    return { y: 1.95, sway: 0.2, say: 'KALKAN', tone: [330, 'square'], color: '#ffb0a0', top: 2.4 };
  },
  ayna(f, m) { // dönen tunç ayna: taş ayak, çatal gövde, +Z'ye bakan parlak yüz
    f.m = 0.05; f.form(0x77736c, [[-0.2, 0.62, 0.62], [0.1, 0.58, 0.58], [0.16, 0.5, 0.5], [0.42, 0.42, 0.42], [0.48, 0.46, 0.46], [0.56, 0.44, 0.44], [0.57, 0.01, 0.01]], 9, (q, a, n) => [q[0] * (1 + 0.03 * sin(a * 3 + n)), q[1], q[2] * (1 + 0.03 * sin(a * 2)), 0.8 + 0.2 * sin(a * 4 + n * 2)]);
    m.m = 0.6; m.form(0x8a6430, [[0.55, 0.13, 0.13], [0.62, 0.09, 0.09], [0.8, 0.07, 0.07], [0.9, 0.1, 0.1]], 14); const y = 1.72, R = 0.74;
    m.tube(0x8a6430, Array.from({ length: 13 }, (_, i) => { const a = PI + (i / 12) * PI; return [cos(a) * 0.84, y + sin(a) * 0.84, 0]; }), 0.045, 8, 26); for (const s of S2) { m.egg(GOLD, s * 0.84, y, 0, 0.07, 0.07, 0.07, 0, 10, 7); m.tube(0x8a6430, [[s * 0.84, y, 0], [s * 0.72, y, 0]], 0.03, 6, 2); }
    m.patch(0x7a5830, 44, 6, (u, v) => { const a = -u * TAU, r = R * (1 - v); return [cos(a) * r, y + sin(a) * r, -0.05 - 0.02 * v, 0.7 + 0.25 * sin(r * 40)]; });
    m.patch(GOLD, 44, 6, (u, v) => { const a = u * TAU, b = v * TAU, r = R + 0.05 * cos(b) + 0.012 * cos(a * 24); return [cos(a) * r, y + sin(a) * r, 0.055 * sin(b), 0.95]; });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; m.tube(GOLD, [[cos(a) * 0.79, y + sin(a) * 0.79, 0], [cos(a) * (i % 3 ? 0.88 : 0.98), y + sin(a) * (i % 3 ? 0.88 : 0.98), 0]], thin(0.032, 0.8), 6, 3); }
    return { y: 0.6, sway: 0, say: null, tone: [523, 'sine'], color: '#ffe39a', top: 2.8 };
  },
};
let faceG;
/** Tunç aynanın yüzü: bakışla kayan gök ve yer yansıması, güneş pırıltısı, dövme izleri, ortada kabartı ve kazıma halkalar. `on` ışık vurunca parlar. */
const mirror = (on) => new THREE.ShaderMaterial({ side: THREE.FrontSide, fog: false, uniforms: { on, kutLit: LIT },
  vertexShader: 'varying vec2 p; varying vec3 w, n, t, b; void main() { p = vec2(position.x, position.y - 1.72) / .75; mat3 m = mat3(modelMatrix); n = normalize(m * vec3(0., 0., 1.)); t = normalize(m * vec3(1., 0., 0.)); b = normalize(m * vec3(0., 1., 0.)); vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
  fragmentShader: `varying vec2 p; varying vec3 w, n, t, b; uniform float on; uniform vec3 kutLit;
    float h(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); } float g(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
    void main() { float l = length(p), a = atan(p.y, p.x), k = smoothstep(.19, .14, l), ring = 0.; for (int i = 0; i < 3; i++) { float r = i == 0 ? .2 : i == 1 ? .84 : .9; ring = max(ring, smoothstep(.016, .004, abs(l - r))); }
      float leaf = smoothstep(.02, .0, abs(l - .87 - .018 * sin(a * 28.))) ; vec2 d = vec2(g(p * 5.) - .5, g(p * 5. + 31.) - .5) * .05 + p * (.24 + k * 1.6); vec3 N = normalize(n + t * d.x + b * d.y), v = normalize(w - cameraPosition), r = reflect(v, N);
      float up = r.y; vec3 c = mix(vec3(.13, .11, .05), vec3(.46, .38, .22), smoothstep(-.7, -.02, up)); c = mix(c, mix(vec3(1.2, .96, .62), vec3(.46, .53, .60), smoothstep(.0, .7, up)), smoothstep(-.09, .13, up)); c += vec3(.5, .4, .24) * exp(-abs(up - .06) * 9.) * .5;
      c *= vec3(.98, .76, .42) * kutLit; c *= 1. - .55 * max(ring, leaf * .8); c *= .8 + .34 * g(p * 13.) * g(p * 3.7 + 5.) + .06 * g(vec2(a * 40., l * 3.)); c *= mix(1., .62, smoothstep(.75, 1., l));
      c += on * vec3(1.5, 1.02, .46) * (.35 + 1.1 * exp(-l * l * 5.)); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
/** Gövde: duran sehpa ve onun ekseninde sallanan (ya da dönen) parça; iki çizim. */
function make(kind) {
  const root = new THREE.Group(); let k = kits[kind];
  if (!k) { const f = new Forge(), m = new Forge(); const i = BUILD[kind](f, m); k = kits[kind] = { f, m, i }; }
  const P = new THREE.Group(); P.position.y = k.i.y; root.add(P); k.f.mesh(root, undefined, true); const inner = new THREE.Group(); inner.position.y = -k.i.y; P.add(inner); k.m.mesh(inner, undefined, true);
  let on; if (kind === 'ayna') { on = { value: 0 }; const f = new THREE.Mesh(faceG ??= new THREE.CircleGeometry(0.75, 48).translate(0, 1.72, 0.045), mirror(on)); f.userData.own = true; inner.add(f); }
  root.userData.act = () => {}; root.userData.calgi = { ...k.i, kind, P, on }; return root;
}
const T = (kind, name) => { ENEMY_TYPES['calgi_' + kind] = { ...ENEMY_TYPES.karatug, name, make: () => make(kind), ses: kind, hp: 9999, dmg: 0, aggro: 0, range: 0, xp: 0, radius: 0.62, scale: 1, moves: {}, patterns: [], fx: '#ffe39a', blood: '#ffe39a', respawn: Infinity, quiet: true }; };
T('kazan', 'Kazan'); T('demir', 'Asılı Demir'); T('davul', 'Davul'); T('can', 'Çan'); T('kalkan', 'Kalkan'); T('ayna', 'Tunç Ayna');
/** Vurulunca sallanma: k 1'den 0'a söner. */
export function swing(e, t, k) { const c = calgi(e); if (c?.sway) { c.P.rotation.x = c.sway * k * sin(t * 9); c.P.rotation.z = c.sway * 0.4 * k * sin(t * 7 + 1); } }
export const calgi = (e) => { let c = e._calgi; if (!c || c.type !== e.type) { let u = null; e.mesh.traverse((o) => { if (o.userData.calgi) u = o.userData.calgi; }); c = e._calgi = { type: e.type, u }; } return c.u; };
