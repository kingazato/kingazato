import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ERGENE as E, ergeneWorld as W, ergeneLocal, ergeneRim, goatPath, goatLean, heightAt, YURTS } from './Terrain.js';
import { valleyLife } from './valley.js';
import { rockMaterial } from './rock.js';
import { blocks, B, hs } from './cliff.js';
import { Mason } from './mason.js';
import { treeTypes } from './flora.js';
import { foliageMaterial, bark, nearFade } from './foliage.js';
import { valueNoise as vn, mulberry32 } from '../util/noise.js';
import { smoothstep } from '../util/math.js';
import * as M from './models.js';

/**
 * V58 · Demir Dağ (Ergenekon): kuzeydoğu dağlarının arasında, dört yanı kaya duvarla çevrili vadi. Obaya bakan yandan yalnız
 * dar bir keçi yolu girer. Dipteki duvar demirdir: önünde yedi ocak, yedi körük ve ulu örs durur; hikâyede orası eritilir.
 *  - Duvar tek parça değil, 24 metrelik dilimlerdir: görüş dışındakiler çizilmez, uzaktakiler dörtte bir üçgenle çizilir.
 *  - Demir yüz ayrı ağdır: uHeat çatlaklardan yürüyen kor, uMelt kapının eriyip açılması. Ardında tünel durur.
 */
const { sin, cos, abs, max, min, hypot, floor, round, PI, atan2 } = Math, T = PI * 2;
export const IRON = { c: -25.2, half: 6.2, w: 3.3, h: 6.6 }; // demir yüzün yeri, yarı eni; kapının yarı eni ve boyu

/** Duvarın çizgisi (yerel c, s): keçi yolunun bir yanı → vadinin çevresi → öbür yanı. */
function line() {
  const o = [], side = (k) => { const l = []; for (let c = 55; c > 27.5; c -= 1.4) l.push([c, goatPath(c) + k * (E.w + 1.15 + 0.5 * vn(c * 0.4, k + 3, 5)) * goatLean(c)]); return l; };
  o.push(...side(1)); for (let a = 0.2; a < T - 0.2; a += 0.05) { const r = ergeneRim(atan2(sin(a), cos(a))) + 0.9; o.push([cos(a) * r, sin(a) * r]); } o.push(...side(-1).reverse()); return o;
}

function wall(world, pts, step, mat, seed) {
  E.notch = false; // sırt, tünelin üstünü de örter
  const cu = new THREE.CatmullRomCurve3(pts.map(([c, s]) => { const [x, z] = W(c, s); return new THREE.Vector3(x, 0, z); }), false, 'centripetal'), len = cu.getLength(), NU = round(len / step), p = new THREE.Vector3(), q = new THREE.Vector3(), rows = []; cu.arcLengthDivisions = 600; cu.updateArcLengths();
  for (let i = 0; i <= NU; i++) {
    const t = i / NU; cu.getPointAt(t, p); cu.getTangentAt(t, q); let nx = -q.z, nz = q.x; const [c, s] = ergeneLocal(p.x, p.z), inward = c > 27 ? (goatPath(c) - s) : 0, [ax, az] = c > 27 ? [E.dz * inward, -E.dx * inward] : [E.x - p.x, E.z - p.z]; if (nx * ax + nz * az < 0) { nx = -nx; nz = -nz; }
    rows.push({ x: p.x, z: p.z, nx, nz, u: t * len, c, s, y0: heightAt(p.x + nx * 1.4, p.z + nz * 1.4) - 1.5, h: heightAt(p.x - nx * 11.5, p.z - nz * 11.5) });
  }
  for (let k = 0; k < 3; k++) rows.forEach((r, i) => { r.h = (rows[max(0, i - 3)].h + r.h * 2 + rows[min(NU, i + 3)].h) / 4; });
  // Sırtın yönü: keskin dönemeçte tek tek dikler birbirini keser, sırt kendi üstüne katlanıp yola taşar. Geniş ortalama ve eğriliğe göre kısalma bunu önler.
  { const w = round(8 / step); let ax = 0, az = 0; for (let i = -w; i <= NU + w; i++) { const a = rows[min(NU, i + w)], b = rows[max(0, i - w - 1)]; if (i + w <= NU) { ax += a.nx; az += a.nz; } if (i - w - 1 >= 0) { ax -= b.nx; az -= b.nz; } if (i >= 0 && i <= NU) { const l = hypot(ax, az) || 1; rows[i].bx = ax / l; rows[i].bz = az / l; } }
    for (let i = 0; i <= NU; i++) { const a = rows[max(0, i - 2)], b = rows[min(NU, i + 2)], tx = b.x - a.x, tz = b.z - a.z, L = hypot(tx, tz) || 1, conv = ((b.bx - a.bx) * tx + (b.bz - a.bz) * tz) / (L * L); rows[i].q = conv > 0 ? min(1, 0.8 / (conv * 12.5)) : 1; }
    for (let k = 0; k < 4; k++) rows.forEach((r, i) => { r.q = min(r.q, (rows[max(0, i - 4)].q + r.q + rows[min(NU, i + 4)].q) / 3 + 0.04); }); }
  // Tepe çizgisi: komşu sütunlar arasında 40 dereceden dik yükselmez (ağ eğrilip kaya tel tel uzuyordu)
  rows.forEach((r) => { const u = r.u + seed * 50, full = max(r.y0 + 3.4, r.h + 0.4 + 2.2 * (vn(u * 0.21, 3, 91) - 0.5) + 1.2 * (hs(floor(u / 2.6), 4, 17) - 0.5)); r.uc = smoothstep(0, 13, min(r.u, len - r.u)); r.top = full; });
  for (let i = 1; i <= NU; i++) rows[i].top = max(rows[i].top, rows[i - 1].top - 0.85 * step); for (let i = NU - 1; i >= 0; i--) rows[i].top = max(rows[i].top, rows[i + 1].top - 0.85 * step); for (const r of rows) r.top = r.y0 + 1.1 + (r.top - r.y0 - 1.1) * r.uc; // iki uç yamaca gömülerek alçalır
  const out = [], n = round(24 / step), H = 21, NV = round(H / step), NC = round(6.5 / step), R = NV + NC + 1;
  // Bütün köşeler bir kez hesaplanır; dilimler ortak kenarı paylaşır (ek yeri görünmez)
  const P = new Float32Array((NU + 1) * R * 3), C = new Float32Array((NU + 1) * R * 3), rel = new Float32Array((NU + 1) * R);
  for (let i = 0; i <= NU; i++) {
    const r = rows[i], u = r.u + seed * 50, path = smoothstep(27, 33, r.c), uc = r.uc, top = r.top; let last = 0; // uc: duvarın iki ucu yamaca gömülerek biter
    const T0 = vn(u * 0.1, 8, 12), vein = (y) => smoothstep(0.62, 0.7, vn(u * 0.16 + y * 0.12, y * 0.3 - u * 0.05, 140)); // demir damarları eğik yatar
    for (let j = 0; j < R; j++) {
      const c = max(0, j - NV) / NC, y = c ? top : r.y0 + (top - r.y0) * (j / NV), h = (y - r.y0) / 20;
      const uw = u + 1.5 * (vn(u * 0.22 + 5, y * 0.3 + 9, 61) - 0.5) + 0.35 * (vn(u * 0.9, y * 0.9 + 3, 64) - 0.5), vw = y + 0.16 * u * 0.35 + 1.6 * (vn(u * 0.11 + 2, y * 0.09 + 4, 62) - 0.5) + 0.3 * (vn(u * 0.7 + 8, y * 0.6, 63) - 0.5);
      blocks(uw, vw, 11 + seed, 4.8, 3.6, 0.5); const a = B.d, big = B.edge; blocks(uw * 1.02, vw, 23, 2, 1.15, 0.22); const b = B.d, mid = B.edge, tint = B.tint; const e = step < 0.5 ? (blocks(uw, vw * 1.01, 37, 0.9, 0.4, 0.1), B.d) : 0.5;
      const bulge = vn(u * 0.12 + 3, y * 0.12 + 7, 66), rough = 1 - 0.55 * path, d = (1.15 * a + 0.6 * b + 0.16 * e) * rough + 1.25 * bulge * rough, k = c ? last + (1.2 - last) * smoothstep(0, 0.2, c) : (last = d), lean = (2.6 * h + 1.2 * min(1.2, h) ** 5) * (1 - 0.5 * path) + 2.4 * (1 - uc) ** 1.5, back = c * 8.5, o = (i * R + j) * 3;
      const o2 = (lean + back) * r.q, X = r.x + r.nx * k - r.bx * o2, Z = r.z + r.nz * k - r.bz * o2; let Y = y;
      if (c) { const g = heightAt(X, Z) - 0.6, s = smoothstep(0.05, 0.85, c); blocks(X * 0.9 + 40, Z, 71, 2.1, 1.7, 0.4); Y = top + (g - top) * s + (1 - s) * (0.9 * (B.d - 0.5) + 0.8 * (vn(X * 0.5, Z * 0.5, 72) - 0.5)) * min(1, c * 4); Y = max(Y, g + 0.6 + 0.55 * smoothstep(1, 0.72, c) - 0.7 * smoothstep(0.8, 1, c) + 0.5 * (B.d - 0.5) * smoothstep(1, 0.7, c)); }
      P[o] = X; P[o + 1] = Y; P[o + 2] = Z; rel[i * R + j] = c ? 1.2 + b * 0.4 : d;
      const crack = 0.6 + 0.4 * smoothstep(0, 0.16, min(mid, big)), streak = vn(u * 1.9, y * 0.16 + 5, 67), fe = vein(y) * (c ? 0.4 : 1), rust = smoothstep(0.5, 0.8, vn(u * 0.5 + 9, y * 0.13 + 2, 68)) * (0.35 + 0.65 * T0), s = (0.82 + 0.3 * tint) * (c ? 1 : crack) * (0.84 + 0.3 * streak) * (1 - 0.34 * fe);
      C[o] = s * (1.02 + 0.34 * rust); C[o + 1] = s * (0.98 - 0.1 * rust - 0.02 * fe); C[o + 2] = s * (0.95 - 0.34 * rust + 0.1 * fe);
    }
  }
  for (let i = 0; i <= NU; i++) for (let j = 0; j < R; j++) { let s = 0, m = 0; for (const q of [2, 4]) for (const [a, b] of [[q, 0], [-q, 0], [0, q], [0, -q]]) { const I = i + a, J = j + b; if (I >= 0 && I <= NU && J >= 0 && J < R) { s += rel[I * R + J]; m++; } } const k = 1 - 0.55 * smoothstep(0.05, 0.95, s / m - rel[i * R + j]), o = (i * R + j) * 3; C[o] *= k; C[o + 1] *= k; C[o + 2] *= k; }
  const full = new THREE.BufferGeometry(), idx = []; full.setAttribute('position', new THREE.BufferAttribute(P, 3)); const flip = (() => { const r = rows[NU >> 1], a = rows[(NU >> 1) + 1]; return (a.x - r.x) * r.nz - (a.z - r.z) * r.nx > 0; })();
  const D2 = (p, q) => (P[p * 3] - P[q * 3]) ** 2 + (P[p * 3 + 1] - P[q * 3 + 1]) ** 2 + (P[p * 3 + 2] - P[q * 3 + 2]) ** 2, quad = (x, o, a, b, c, d) => { const t = D2(o + b, o + c) <= D2(o + a, o + d) ? [a, b, c, c, b, d] : [a, b, d, a, d, c]; flip ? x.push(...t) : x.push(t[0], t[2], t[1], t[3], t[5], t[4]); }; // dörtgen kısa köşegenden bölünür
  const hole = (i, j) => rows[i].c < 0 && abs(rows[i].s) < 4.4 && P[(i * R + j) * 3 + 1] < rows[i].y0 + 9.4; // demir kapının ardı
  for (let i = 0; i < NU; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j; if (hole(i, j)) continue; quad(idx, 0, a, a + R, a + 1, a + R + 1); }
  full.setIndex(idx); full.computeVertexNormals(); const N = full.attributes.normal.array;
  for (let i0 = 0; i0 < NU; i0 += n) {
    let i1 = min(NU, i0 + n); if (NU - i1 < n * 0.4) i1 = NU; const m = i1 - i0 + 1, cut = (A) => new THREE.BufferAttribute(A.slice(i0 * R * 3, (i1 + 1) * R * 3), 3), g = new THREE.BufferGeometry(), far = new THREE.BufferGeometry();
    g.setAttribute('position', cut(P)); g.setAttribute('normal', cut(N)); g.setAttribute('color', cut(C)); for (const k in g.attributes) far.setAttribute(k, g.attributes[k]);
    const f = (q) => { const x = []; for (let i = 0; i < m - 1; i += q) for (let j = 0; j < R - 1; j += q) { if (hole(i0 + i, j)) continue; const a = i * R + j, b = min(m - 1, i + q) * R + j, e = min(R - 1, j + q) - j; quad(x, i0 * R, a, b, a + e, b + e); } return x; };
    g.setIndex(f(1)); far.setIndex(f(3)); g.computeBoundingSphere(); far.boundingSphere = g.boundingSphere; const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'demir dağ duvarı'; world.scene.add(mesh); out.push({ mesh, g, far, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z }); if (i1 === NU) break;
  }
  E.notch = true;
  for (let i = 0; i <= NU; i += round(1.8 / step)) { const r = rows[i]; if (r.c < 0 && abs(r.s) < 5) continue; world.addCollider(r.x - r.nx * 1.6, r.z - r.nz * 1.6, 2.7).camBox = true; const cx = r.x - r.nx * 2.9, cz = r.z - r.nz * 2.9; world.addCamBox(cx - 2.1, cx + 2.1, r.y0, r.top - 0.8, cz - 2.1, cz + 2.1); }
  return out;
}

/** Demir yüz: dövülmemiş, katmanlı demir kütlesi. Kapı biçimi köşe rengindeki maskededir; ısındıkça çatlaklar kor olur, sonra kapı akar. */
function ironFace(world) {
  const NU = 60, NV = 54, H = 15.5, P = [], C = [], K = [], Y = [], idx = [], y0 = heightAt(...W(IRON.c + 3, 0)) - 0.6, half = 9.5;
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    const s = (i / NU * 2 - 1) * half, y = j / NV * H; blocks(s * 1.1 + 7 + 0.8 * vn(s * 0.5, y * 0.4, 5), y * 0.9 + s * 0.12 + 0.6 * vn(s * 0.6 + 4, y * 0.3, 6), 301, 2.6, 1.5, 0.3); const a = B.d, ea = B.edge; blocks(s * 1.3 + 30, y + s * 0.2, 311, 0.95, 0.55, 0.14); const b = B.d, eb = B.edge;
    const hy = max(0, y - 1.5) / (H - 1.5), k = hypot(s / half * (1 + 0.45 * hy), hy ** 1.35) + 0.16 * (vn(s * 0.4 + 5, y * 0.3, 14) - 0.5), rc = -ergeneRim(atan2(s, IRON.c)) * cos(s / 25) - 0.9, d = 0.9 * a + 0.4 * b + 2.3 * (1 - min(1, k) ** 3) + 0.7 * vn(s * 0.3, y * 0.25, 9) + 0.6 - 4.6 * smoothstep(0.8, 1.02, k) - 2.6 * (y / 20), [x, z] = W(rc + d, s); P.push(x, y0 + y, z);
    const door = min(1.15 - abs(s) / IRON.w, 1.1 - y / (IRON.h * (1 - 0.32 * min(1, abs(s) / IRON.w) ** 2.6))), crack = min(ea, eb * 1.6), rust = smoothstep(0.45, 0.75, vn(s * 0.45 + 3, y * 0.35, 21)), sh = 0.62 + 0.38 * smoothstep(0, 0.14, crack); C.push(sh * (0.105 + 0.105 * rust), sh * (0.112 + 0.008 * rust), sh * (0.13 - 0.075 * rust)); K.push(crack, door + 0.16 * (vn(s * 1.6, y * 1.6, 33) - 0.5), rust); Y.push([rc + d, s, y]);
    if (i < NU && j < NV) { const q = i * (NV + 1) + j, w = q + NV + 1; idx.push(q, q + 1, w, q + 1, w + 1, w); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('kor', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  { const n = g.attributes.normal, [ax, az] = W(1, 0), dx = ax - E.x, dz = az - E.z; let s = 0; for (let i = 0; i < n.count; i += 7) s += n.getX(i) * dx + n.getZ(i) * dz; if (s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } g.computeVertexNormals(); } }
  const u = { uHeat: { value: 0 }, uMelt: { value: 0 }, uT: { value: 0 } }, m = rockMaterial({ kind: 'kaya', scale: 2.4, bump: 0.9, color: '#d8d2cc', roughness: 0.46 }); m.metalness = 0.68; const old = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    old?.call(m, sh, r); Object.assign(sh.uniforms, u); sh.vertexShader = 'attribute vec3 kor; varying vec3 vKor; varying vec3 vYer;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKor = kor; vYer = position;');
    sh.fragmentShader = `uniform float uHeat, uMelt, uT; varying vec3 vKor; varying vec3 vYer;\n` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float erik = vKor.y - (1.25 - 1.22 * uMelt); if (uMelt > .01 && erik > 0.) discard;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float yk = vYer.y - ${(y0 + 0.6).toFixed(2)}, reach = uHeat * 1.25 - yk / 13. - .12 * vKor.z, on = smoothstep(0., .3, reach), nab = .82 + .18 * sin(uT * 2.3 + yk * 1.7 + vKor.x * 9.); float cr = smoothstep(.11, .0, vKor.x), body = smoothstep(.35, 1.1, reach) * smoothstep(-.35, .5, vKor.y);
        float dudak = uMelt > .01 ? smoothstep(-.22, 0., erik) : 0.; float k = on * (cr * 1.1 + body * .75) * nab + dudak * 1.6 * smoothstep(1.02, .9, uMelt * .0 + (1. - uHeat));
        totalEmissiveRadiance += mix(vec3(1.5, .16, .02), vec3(3.4, 1.5, .34), clamp(k - .45, 0., 1.)) * k; }`);
  }; m.customProgramCacheKey = () => 'demiryuz'; m.vertexColors = true;
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'demir yüz'; world.scene.add(mesh);
  // Ağız: kapının eriyen kıyısını tünele bağlayan demir dudak (yoksa demir yüz kâğıt gibi ince görünür). Yüzeyi yüzün ağından okunur.
  const face = (s, y) => Y[min(NU, max(0, round((s / half + 1) / 2 * NU))) * (NV + 1) + min(NV, max(0, round(y / H * NV)))][0];
  const lp = [], lc = [], li = [], LN = 40, LR = 7; for (let i = 0; i <= LR; i++) for (let j = 0; j <= LN; j++) { const t = i / LR, a = j / LN * PI * 1.16 - 0.08 * PI, q = 1 + 0.14 * (vn(j * 0.55, i * 0.7, 55) - 0.5), so = cos(a) * IRON.w * 1.52, yo = max(-0.2, sin(a) * IRON.h * 1.34), si = cos(a) * (IRON.w + 0.35), yi = max(-0.4, sin(a) * (IRON.h + 0.1) + 0.3), k = t * t * (3 - 2 * t), sx = (so + (si - so) * t ** 0.6) * q, y = (yo + (yi - yo) * t ** 0.6) * q, co = face(so, yo) - 0.55, [x, z] = W(co + (IRON.c - 0.9 - co) * (0.25 * t + 0.75 * k), sx); lp.push(x, y0 + y, z);
    const v = 0.5 + 0.5 * vn(j * 0.8, i * 1.3, 56); lc.push(v * (1 - t) ** 2, v, t); if (i < LR && j < LN) { const n = i * (LN + 1) + j, w = n + LN + 1; li.push(n, n + 1, w, n + 1, w + 1, w); } }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('kor', new THREE.Float32BufferAttribute(lc, 3)); lg.setIndex(li); lg.computeVertexNormals(); const lm = rockMaterial({ kind: 'kaya', scale: 2.2, bump: 0.9, color: '#2b2a2d', roughness: 0.5, peek: false }), lo = lm.onBeforeCompile; lm.metalness = 0.6; lm.side = THREE.DoubleSide;
  lm.onBeforeCompile = (sh, r) => { lo?.call(lm, sh, r); Object.assign(sh.uniforms, u); sh.vertexShader = 'attribute vec3 kor; varying vec3 vKor;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKor = kor;'); sh.fragmentShader = 'uniform float uHeat, uMelt, uT; varying vec3 vKor;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float k = uHeat * (smoothstep(.1, .75, vKor.x) * 1.15 + .16 * smoothstep(.9, .2, vKor.z)) * (.86 + .14 * sin(uT * 1.9 + vKor.y * 14.)) * (.35 + 1.3 * rH); totalEmissiveRadiance += mix(vec3(1.2, .13, .02), vec3(2.6, 1.05, .22), clamp(k - .4, 0., 1.)) * k; }`); }; lm.customProgramCacheKey = () => 'demirdudak';
  const lip = new THREE.Mesh(lg, lm); lip.receiveShadow = true; lip.visible = false; lip.name = 'demir dudak'; world.scene.add(lip);
  // Tünel: kapının ardında kıvrılan karanlık yarık, ucunda gün ışığı
  const tp = [], tc = [], ti = [], L = 8, NS = 18, NL = 16; for (let i = 0; i <= NL; i++) for (let j = 0; j <= NS; j++) { const t = i / NL, a = j / NS * PI * 1.24 - 0.12 * PI, r = 1 + 0.12 * (vn(i * 0.8, j * 0.9, 51) - 0.5) * 2 + 0.3 * (1 - t) ** 6, c = IRON.c + 0.2 - t * L, s = cos(a) * (IRON.w + 0.5) * r + 1.5 * sin(t * 2.2), y = max(-0.4, sin(a) * (IRON.h + 0.3) * r); const [x, z] = W(c, s); tp.push(x, y0 + 0.5 + y, z); const l = 0.42 + 0.5 * t * t; tc.push(l, l * 0.93, l * 0.86); if (i < NL && j < NS) { const q = i * (NS + 1) + j, w = q + NS + 1; ti.push(q, q + 1, w, q + 1, w + 1, w); } }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); tg.setIndex(ti); tg.computeVertexNormals(); const tm = rockMaterial({ kind: 'kaya', scale: 2.2, color: '#6d625a', peek: false }); tm.vertexColors = true; tm.side = THREE.DoubleSide; const tunnel = new THREE.Mesh(tg, tm); tunnel.receiveShadow = true; tunnel.visible = false; world.scene.add(tunnel);
  const day = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: u.uT }, vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float uT; void main() { float d = length(v * vec2(1., .92)); gl_FragColor = vec4(mix(vec3(1., .95, .82), vec3(1., .78, .45), d) * 1.25, smoothstep(1., .35, d)); }' }));
  { const [x, z] = W(IRON.c - L + 0.9, 1.2); day.position.set(x, y0 + 3.4, z); const [ax, az] = W(0, 0); day.lookAt(ax, y0 + 3.4, az); } day.visible = false; day.renderOrder = 2; world.scene.add(day);
  const [cx, cz] = W(IRON.c - 1.6, 0), cols = [-5.6, -3.6, -1.6, 0, 1.6, 3.6, 5.6].map((s) => { const [x, z] = W(IRON.c - 0.4, s); const c = world.addCollider(x, z, 1.75); c.kapi = abs(s) < 3; return c; }); world.addCamBox(cx - 7, cx + 7, y0, y0 + 14, cz - 7, cz + 7);
  return { mesh, u, tunnel, lip, day, cols, y0 };
}

export function buildErgene(world) {
  const from = world.colliders.length, low = !!world.game?.lowMem, mat = rockMaterial({ kind: 'kaya', scale: 4.4, moss: 0.4, bump: 1.25, color: '#6e655e', mossColor: '#59652f' }); mat.vertexColors = true;
  const parts = wall(world, line(), low ? 0.62 : 0.44, mat, 0), iron = ironFace(world), y = (c, s) => { const [x, z] = W(c, s); return heightAt(x, z); };
  world.stampShade?.(world.colliders.slice(from));
  // --- Yedi ocak: taş halka, kor, deri körük. Körükler hikâyede basılır; dururken yavaş nefes alır.
  const K = new Mason(E.x, 0, E.z, 581), rnd = mulberry32(582), S = '#7d766e', D = '#4a423c', WOOD = '#6b4a30', HIDE = '#7c5236', at = (c, s, dy = 0, ry = 0, rx = 0, rz = 0) => { const [x, z] = W(c, s); return K.at(x - E.x, heightAt(x, z) + dy, z - E.z, ry, rx, rz); }, turn = atan2(E.dx, E.dz), hearths = [];
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.36, c = IRON.c + 4.6 + 6.6 * cos(a), s = 9.4 * sin(a), [x, z] = W(c, s), h = heightAt(x, z), out = atan2(-(IRON.c - c), -(0 - s)), f = turn + atan2(s * 0.55, 6); // ocak demire, körük vadiye bakar
    for (let j = 0; j < 9; j++) { const b = j / 9 * T + i; if (abs(atan2(sin(b), cos(b))) < 0.3) continue; K.at(x - E.x + sin(f + b) * 0.92, h + 0.16, z - E.z + cos(f + b) * 0.92, b * 3, rnd() * 0.3, rnd() * 0.3).boulder(900 + i * 9 + j, 0.3 + rnd() * 0.1, 0.26 + rnd() * 0.1, 0.28, j % 3 ? S : D, { detail: 2, cuts: 8 }); }
    K.at(x - E.x, h + 0.1, z - E.z, f).lathe([[0.86, 0], [0.7, 0.12], [0.3, 0.26], [0, 0.3]], '#241d1a', { seg: 14 });
    for (let j = 0; j < 7; j++) K.at(x - E.x + (rnd() - 0.5) * 1.1, h + 0.3 + rnd() * 0.12, z - E.z + (rnd() - 0.5) * 1.1, rnd() * 6, rnd(), rnd()).block(0.3, 0.16, 0.2, '#191412', { b: 0.03 });
    // körük sehpası ve kili
    const bx = x + sin(f) * 1.9, bz = z + cos(f) * 1.9, bh = heightAt(bx, bz); for (const q of [-1, 1]) for (const r of [-0.62, 0.62]) K.at(bx - E.x, bh, bz - E.z, f).block(0.12, 1.05, 0.12, WOOD, { p: [q * 0.42, 0.5, r], kind: 'metal' }); K.at(bx - E.x, bh, bz - E.z, f).block(1.05, 0.1, 1.5, WOOD, { p: [0, 0.62, 0], kind: 'metal' }).tube([[0, 0.62, -0.7], [0, 0.5, -1.05], [0, 0.34, -1.35]], (t) => 0.13 - 0.05 * t, D, { seg: 6 });
    hearths.push({ i, x, z, y: h, f, bx, bz, by: bh + 0.66, heat: 0, pump: 0 }); world.addCollider(x, z, 0.95); world.addCollider(bx, bz, 0.75);
  }
  // --- Ulu örs: taş kürsü üstünde demir kütle; çevresinde yazılı taşlar
  { const c = -11, s = 0; at(c, s, 0.02).lathe([[1.75, -0.4], [1.72, 0.16], [1.5, 0.3], [1.3, 0.34], [1.24, 0.72], [1.05, 0.82], [0, 0.84]], S, { seg: 22, wear: 0.05 }); at(c, s, 0.84, turn).block(0.62, 0.42, 0.9, '#54504e', { kind: 'metal', b: 0.08, p: [0, 0.2, 0] }).block(0.86, 0.3, 1.5, '#6a6664', { kind: 'metal', b: 0.07, p: [0, 0.55, 0] }).lathe([[0.01, 0.62], [0.1, 0.42], [0.17, 0.12], [0.2, 0]], '#6a6664', { kind: 'metal', seg: 12, p: [0, 0.58, 0.72], r: [PI / 2, 0, 0] });
    const [x, z] = W(c, s); world.addCollider(x, z, 1.7); K.anvil = { x, y: heightAt(x, z) + 1.56, z }; }
  // --- Yerleşim taşları: iki boyun balbalları, ağızda oğlak damgalı taşlar
  for (const [c, s, ry, k] of [[14, 9, 0.6, 0.8], [14.6, 6.8, 0.5, 0.7]]) { at(c, s, -0.12, turn + PI + ry * 0.4, 0.04).balbal(610 + c, '#8f8a82', k); world.addCollider(...W(c, s), 0.5); }
  for (const k of [-1, 1]) { const c = 57, s = goatPath(55) + k * 3.4; at(c, s, -0.3, turn + k * 0.3, 0.05 * k).slab(1.1, 3.1, 0.5, '#77706a', { top: 0.7, seed: 20 + k }).runes(4, 0.42, 0.6, '#ffb060', { vertical: true, p: [0, 2.35, 0.25] }); world.addCollider(...W(c, s), 0.6); }
  // çit ve odun yığını
  const logs = []; for (let i = 0; i < 26; i++) { const r = i % 7, q = (i / 7) | 0; logs.push([(-4.5 + r * 0.34 + q * 0.17), 0.16 + q * 0.28]); } for (const [o, yy] of logs) at(-14 + o * 0.55 + 2.2, 15.2, yy, turn + PI / 2 + (rnd() - 0.5) * 0.06).add('metal', new THREE.CylinderGeometry(0.15, 0.17, 2.3, 7).rotateX(PI / 2), WOOD, { tone: 0.3 }); world.addCollider(...W(-14, 15), 1.5);
  for (let i = 0; i < 40; i++) { const a = rnd() * T, r = Math.sqrt(rnd()) * 1.7; at(-15.5 + cos(a) * r, -14.5 + sin(a) * r, max(0.05, 0.75 - r * 0.42), rnd() * 6, rnd(), rnd()).block(0.42, 0.3, 0.36, '#1d1816', { b: 0.06 }); } world.addCollider(...W(-15.5, -14.5), 1.5);
  const life = valleyLife(world, K, at, rnd); world.scene.add(...life);
  const G = K.build({ stone: rockMaterial({ kind: 'kaya', scale: 1.9, moss: 0.25, carved: true, peek: true }), metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.2 }), glow: M.glow('#ffb060', 1.6) }); G.metal.castShadow = true; world.scene.add(G);
  // Körük tulumları: tek örneklenmiş ağ, her biri kendi soluğuyla
  const bag = new THREE.LatheGeometry([[0.1, 0], [0.34, 0.12], [0.44, 0.34], [0.36, 0.5], [0.46, 0.66], [0.36, 0.84], [0.42, 1], [0.24, 1.2], [0.09, 1.3], [0, 1.31]].map(([a, b]) => new THREE.Vector2(a, b)), 16).rotateX(-PI / 2).translate(0, 0.42, 0.72), bags = new THREE.InstancedMesh(bag, new THREE.MeshStandardMaterial({ color: HIDE, roughness: 0.85 }), 7); bags.castShadow = bags.receiveShadow = true; world.scene.add(bags);
  // Yurtlar ve huşlar
  const yurts = YURTS.map(([c, s]) => { const [x, z] = W(c, s), Y = M.makeYurt(true); Y.scale.setScalar(0.92); Y.position.set(x, heightAt(x, z) - 0.05, z); Y.rotation.y = atan2(E.x - x, E.z - z); Y.updateMatrixWorld(true); const by = new Map(); Y.traverse((o) => { if (o.isMesh) { const g = o.geometry.clone().applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); const G2 = g.index ? g.toNonIndexed() : g; if (!G2.attributes.color) G2.setAttribute('color', new THREE.BufferAttribute(new Float32Array(G2.attributes.position.count * 3).fill(1), 3)); const c = G2.attributes.color, q = o.material.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * q.r, c.getY(i) * q.g, c.getZ(i) * q.b); by.set(o, G2); } }); world.addCollider(x, z, 3.1); world.addCamCyl(x, z, 3.0, Y.position.y - 1, Y.position.y + 2.9); return mergeGeometries([...by.values()]); });
  const felt = new THREE.Mesh(mergeGeometries(yurts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); felt.castShadow = felt.receiveShadow = true; world.scene.add(felt);
  const TT = treeTypes(), put = { birch: [], pine: [] }, d = new THREE.Object3D(); for (const [t, c, s, k] of [['birch', 13, 15, 0.8], ['birch', 16.5, 13.4, 0.62], ['birch', 1.5, 21.5, 0.75], ['birch', 14, -14, 0.85], ['birch', 11, -17.5, 0.66], ['birch', -3, -20.5, 0.78], ['birch', -7, -19, 0.58], ['pine', 18, -9, 0.6], ['pine', -11, 19.6, 0.62], ['birch', 19, 6, 0.5]]) { const [x, z] = W(c, s); d.position.set(x, heightAt(x, z) - 0.15, z); d.rotation.set(0, rnd() * 6, 0); d.scale.setScalar(k); d.updateMatrix(); put[t].push(d.matrix.clone()); world.addCollider(x, z, 0.4 * k); }
  for (const k in put) { const t = TT[k]; world.instanced(t.trunk, nearFade(new THREE.MeshStandardMaterial({ ...bark(t.bark), color: t.trunkColor, roughness: 0.95 })), put[k], null, true, 64, 0, t.lo.trunk); world.instanced(t.canopy, foliageMaterial(), put[k], (i, c) => c.set(t.colors[i % t.colors.length]), true, 64, 0, t.lo.canopy); }
  const site = [iron.mesh, iron.tunnel, iron.lip, iron.day, G, bags, felt, ...life], q = new THREE.Object3D(); let shown = true;
  const R = {
    ...iron, hearths, anvil: K.anvil, site, open: false,
    /** k: 0 soğuk … 1 kapı açık. Kayıttan gelince doğrudan son hâli. */
    set(heat, melt) { iron.u.uHeat.value = heat; iron.u.uMelt.value = melt; const o = melt > 0.55; if (o !== R.open) { R.open = o; for (const c of iron.cols) if (c.kapi) c.r = o ? -9 : 1.75; } iron.tunnel.visible = iron.day.visible = shown && melt > 0.02; iron.lip.visible = shown && melt > 0.6; },
    tick(dt, t, cam) {
      const dx = cam.x - E.x, dz = cam.z - E.z, far = hypot(dx, dz), on = far < 150; for (const p of parts) { const e = hypot(cam.x - p.x, cam.z - p.z); p.mesh.visible = far < 260; p.mesh.geometry = e > 30 + (p.mesh.geometry === p.g ? 4 : 0) ? p.far : p.g; }
      if (on !== shown) { shown = on; for (const o of site) o.visible = on; R.set(iron.u.uHeat.value, iron.u.uMelt.value); } if (!on) return; iron.u.uT.value = t; G.flames.tick(t); if (far > 60) return;
      for (const h of hearths) { h.pump = max(0, h.pump - dt * 1.6); const b = 0.93 + 0.07 * sin(t * 1.3 + h.i) - 0.34 * sin(min(1, h.pump) * PI); q.position.set(h.bx, h.by, h.bz); q.rotation.set(0, h.f, 0); q.scale.set(1.08, 1.05 * b, 1); q.updateMatrix(); bags.setMatrixAt(h.i, q.matrix); } bags.instanceMatrix.needsUpdate = true;
    },
  };
  R.tick(0, 0, { x: E.x, z: E.z }); bags.computeBoundingSphere(); R.set(0, 0); return R;
}
