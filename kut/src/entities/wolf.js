import * as THREE from 'three';
import bin from '../assets/kurt/kurt.bin?inline';
import tex from '../assets/kurt/kurt.webp?inline';
import { heightAt } from '../world/Terrain.js';
import { LEAF_MATS } from '../world/foliage.js';
import { giydir, serilsin } from './hayvanGovde.js';

/**
 * V56 · Kara Börü. Gövdesi gerçek kurt oranlarında tek parça bir ağdır (tools/kurt: hacimlerin yumuşak birleşimi, kürk yönünde
 * boyanmış doku); boyun, göğüs, yele ve kuyrukta ucu ayrılan kürk tutamları durur. Hepsi tek SkinnedMesh, tek çizimdir.
 * Bacakları hesaplanır: basan pati yerinde kalır, arazinin eğimine oturur; hızlanınca adım yürüyüşten dörtnala geçer.
 * V64: düşman Kara Börü yeni gövdesini giyer (boru2.glb, aynı iskelet); eski ağ ruh kurtlarında (landProps.js ghost) kalır.
 */
const { sin, cos, PI, max, min, abs, atan2, sqrt, acos } = Math, TAU = PI * 2;
const BONES = [
  ['body', -1, 0, 0.86, 0], ['chest', 0, 0, 0.04, 0.16], ['rump', 0, 0, 0.06, -0.2], ['neck', 1, 0, 0.1, 0.31], ['head', 3, 0, 0.165, 0.245], ['jaw', 4, 0, -0.057, 0.04], ['ears', 4, 0, 0.097, -0.015],
  ['fl', 1, 0.12, -0.07, 0.29], ['fl2', 7, 0.005, -0.23, -0.125], ['fl3', 8, -0.007, -0.315, 0.04], ['fl4', 9, 0, -0.2, 0.035],
  ['fr', 1, -0.12, -0.07, 0.29], ['fr2', 11, -0.005, -0.23, -0.125], ['fr3', 12, 0.007, -0.315, 0.04], ['fr4', 13, 0, -0.2, 0.035],
  ['bl', 2, 0.1, -0.02, -0.26], ['bl2', 15, 0.03, -0.315, 0.125], ['bl3', 16, -0.01, -0.26, -0.32], ['bl4', 17, 0, -0.24, 0.055],
  ['br', 2, -0.1, -0.02, -0.26], ['br2', 19, -0.03, -0.315, 0.125], ['br3', 20, 0.01, -0.26, -0.32], ['br4', 21, 0, -0.24, 0.055],
  ['tail', 2, 0, 0.08, -0.42], ['tail2', 23, 0, -0.2, -0.19], ['tail3', 24, 0, -0.2, -0.065],
];

/** Yeni gövdenin kemik adları -> buradakiler */
const ES = { Body: 'body', Chest: 'chest', Rump: 'rump', Neck: 'neck', Head: 'head', Jaw: 'jaw', Ears: 'ears', Tail1: 'tail', Tail2: 'tail2', Tail3: 'tail3' };
for (const [a, b] of [['On', 'f'], ['Ark', 'b']]) for (const s of ['L', 'R']) for (let i = 1; i < 5; i++) ES[a + i + s] = b + s.toLowerCase() + (i > 1 ? i : '');

/** Yan yatmış kurt: bacaklar gevşek, baş ve kuyruk yere uzanmış (derece). */
const OLU = { body: [0], chest: [6, 4], rump: [-6, 6], neck: [22, 0, 10], head: [-6, 0, 12], jaw: [16], ears: [-20], fl: [-24, 0, -14], fl2: [30], fl3: [22], fl4: [10], fr: [10, 0, 2], fr2: [16], fr3: [14], fr4: [10], bl: [16, 0, -14], bl2: [-14], bl3: [12], bl4: [6], br: [-12, 0, 2], br2: [6], br3: [8], br4: [6], tail: [34, 0, -14], tail2: [10, 0, -10], tail3: [6] };

let G = null, map = null;
/** Yakın ve uzak ağ; bare: kürk kartları olmadan yalnız gövde (ruh kurtlar). */
function geometry() {
  if (G) return G;
  const s = atob(bin.slice(bin.indexOf(',') + 1)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const H = new Uint32Array(u.buffer, 0, 8), B = new Float32Array(u.buffer, 32, 6); let o = 56;
  const take = (T, n) => { const a = new T(u.buffer, o, n); o += Math.ceil(a.byteLength / 4) * 4; return a; };
  const read = (n, m, body) => {
    const p = take(Uint16Array, n * 3), uv = take(Uint16Array, n * 2), ix = take(Uint16Array, m), nr = take(Int8Array, n * 3), c = take(Uint8Array, n * 4), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4);
    const P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = B[i % 3] + (p[i] / 65535) * (B[3 + (i % 3)] - B[i % 3]);
    // İşlemci belleği 4 bayta hizalı: normal dört bileşene açılır
    const N = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = nr[i * 3 + k];
    const g = new THREE.BufferGeometry(), nb = new THREE.InterleavedBuffer(N, 4);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.72, 0.1), 1.6);
    const b = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) b.setAttribute(k, v); b.setIndex(new THREE.BufferAttribute(ix.subarray(0, body), 1)); b.boundingSphere = g.boundingSphere;
    return { full: g, bare: b };
  };
  const near = read(H[0], H[1], H[2]), far = read(H[3], H[4], H[5]);
  return (G = { near: near.full, far: far.full, bareNear: near.bare, bareFar: far.bare });
}

function texture() {
  if (map) return map;
  map = new THREE.TextureLoader().load(tex); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.flipY = true;
  return map;
}

/** Kürk malzemesi: tellerden kabartma, kenarda ışığı süzen tüy, köz gibi yanan göz ve yele ucu (renk alfası). */
function furMaterial() {
  const m = new THREE.MeshStandardMaterial({ map: texture(), vertexColors: true, roughness: 0.86, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.36 });
  m.name = 'KutPost'; m.alphaToCoverage = LEAF_MATS[0]?.alphaToCoverage ?? false; LEAF_MATS.push(m);
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb; float kor = 1. - vColor.a, govde = step(vMapUv.y, .8);')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(vNormal) * mix(1., faceDirection, govde);
        { // Tellerin kendi kabartması: dokunun açıklığından
          vec2 e = vec2(2. / 1024., 0.); float h0 = texture2D(map, vMapUv, 1.).g, hx = texture2D(map, vMapUv + e.xy, 1.).g - h0, hy = texture2D(map, vMapUv + e.yx, 1.).g - h0;
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec2 ux = dFdx(vMapUv), uy = dFdy(vMapUv); float yk = smoothstep(.006, .0012, max(length(ux), length(uy)));
          vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); vec2 dh = vec2(dot(vec2(hx, hy), ux), dot(vec2(hx, hy), uy)) * 512. * .012 * yk * govde;
          normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2) + 1e-9); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (emissive.r < 0.) totalEmissiveRadiance *= mix(.14, .7, govde); // haber parıltısı tellerin hepsini beyazlatmasın
        totalEmissiveRadiance += diffuseColor.rgb * kor * kor * 2.4;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float kn = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); reflectedLight.indirectDiffuse *= 1. + 1.1 * kn * kn; reflectedLight.directDiffuse *= 1. + .8 * kn * kn; }`);
  };
  m.customProgramCacheKey = () => 'kut-kurt';
  return m;
}

// ------------------------------------------------------------------ bacak çözümü (y-z düzleminde)
const seg = (i) => [BONES[i][3], BONES[i][4]], len = (v) => sqrt(v[0] * v[0] + v[1] * v[1]), ang = (y, z) => atan2(z, y);
const mk = (u, k, back) => { const a = seg(u + 1), b = seg(u + 2), c = seg(u + 3); return { u, back, x: BONES[u][2], l1: len(a), l2: len(b), l3: len(c), a1: ang(...a), a2: ang(...b), c, home: 0 }; };
const LEG = [mk(7, 0, 0), mk(11, 1, 0), mk(15, 2, 1), mk(19, 3, 1)];
const HOME = [0.4, 0.4, -0.6, -0.6], FOOT = 0.085; // patinin duruştaki yeri (z) ve bileğin yerden yüksekliği
const turn = (y, z, a) => { const c = cos(a), s = sin(a); return [y * c - z * s, y * s + z * c]; };
const wrap = (a) => atan2(sin(a), cos(a)), mix = (a, b, k) => a + (b - a) * k, sat = (x) => max(0, min(1, x)), ease = (t) => t * t * (3 - 2 * t);
// Yürüyüş: sol arka, sol ön, sağ arka, sağ ön; dörtnal: arka çift, ön çift
const WALK = [0.25, 0.75, 0, 0.5], RUN = [0.52, 0.66, 0.0, 0.12];

export function makeWolf(eskiMi = false) {
  const root = new THREE.Group(), B = {}, list = [];
  for (const [name, p, x, y, z] of BONES) { const b = new THREE.Bone(); b.position.set(x, y, z); (p >= 0 ? list[p] : root).add(b); list.push(b); B[name] = b; }
  root.updateMatrixWorld(true);
  /** Eski ağ: ruh kurtlarda (yalnız gövde) ve yeni gövde inmezse */
  const eski = (bare) => {
    const g = geometry(), mesh = new THREE.SkinnedMesh(bare ? g.bareNear : g.near, furMaterial()); mesh.bind(new THREE.Skeleton(list, list.map((b) => new THREE.Matrix4().makeTranslation(...yer(b).negate()))), new THREE.Matrix4());
    mesh.boundingSphere = g.near.boundingSphere; mesh.castShadow = mesh.receiveShadow = true; mesh.switchDistance = (d) => { mesh.geometry = bare ? (d ? g.bareFar : g.bareNear) : d ? g.far : g.near; }; return mesh;
  };
  const yer = (b) => { const v = new THREE.Vector3(); for (let i = list.indexOf(b); i >= 0; i = BONES[i][1]) v.add(new THREE.Vector3(BONES[i][2], BONES[i][3], BONES[i][4])); return v; }; // dinlenme yeri
  if (eskiMi) root.add(eski(false)); // Gök Yeleli (storyPeople.js): zincirsiz, oksuz bozkurt
  const giy = eskiMi ? {} : giydir(root, 'models/boru2.glb', B, ES, { isik: 1.7, yaricap: 1.7, merkez: [0, 0.72, 0.1], yedek: () => { const g = new THREE.Group(); g.add(eski(false)); g.userData.act = root.userData.act; return g; } });
  root.userData.bare = () => { giy.iptal = true; giy.mesh?.removeFromParent(); root.add(eski(true)); };
  const S = { leap: 0, run: 0, stalk: 0, look: 0, snarl: 0, tx: 0, tv: 0, yaw: 0, y: [0, 0, 0, 0], pit: 0, at: 0, seed: Math.random() * 9 }, M = root.matrixWorld.elements;

  root.userData.act = (ph, sp, w, hit, e) => {
    const s = sqrt(M[8] * M[8] + M[10] * M[10]) || 1, k = sat(sp / 0.9), st = e?.state, dt = min(0.05, abs(ph - S.at) / (1 + sp * 0.26)); S.at = ph; const f = 1 - Math.exp(-9 * dt);
    const jump = e?.move?.leap && st === 'strike' ? sin(PI * min(1, e.stateT / e.move.strike)) : 0;
    S.leap += (jump - S.leap) * 0.5; S.run += (sat((sp - 3.2) / 2.6) - S.run) * f; S.stalk += ((e?.engaged && sp < 3 && !w ? 1 : 0) - S.stalk) * f; S.snarl += ((e?.engaged ? 0.35 : 0) + 0.65 * w - S.snarl) * min(1, f * 1.6);
    const R = S.run, lp = S.leap, hurt = st === 'hurt' || st === 'stun' ? sin(PI * min(1, (e.stateT || 0) / 0.4)) * 0.8 + 0.2 : 0, dead = st === 'dead' ? 1 : 0, T = ph + S.seed;
    // Adım evresi hıza bağlıdır: patinin yerde geri gidişi gövdenin ileri gidişine eşit olsun
    const rate = mix(4.7, 5.0, R), cyc = (ph * rate) / TAU, beta = mix(0.62, 0.3, R), hz = (rate * (1 + sp * 0.26)) / TAU, amp = min(mix(0.3, 0.42, R), (sp / s) * (beta / hz) * 0.5) * (1 - dead);
    const gal = cyc * TAU, breath = sin(T * 1.9) * (1 - k);
    // --- gövde
    const crouch = 0.13 * w * (1 - lp) + 0.055 * S.stalk + 0.07 * hurt - 0.02 * R, flex = R * 0.2 * sin(gal + 0.6);
    // Arazinin eğimi: dört patinin altındaki yükseklik
    const ax = M[0] / s, az = M[2] / s, fx = M[8] / s, fz = M[10] / s, near = s && M[13] !== 0; let mean = 0;
    for (let i = 0; i < 4; i++) { const h = near ? max(-0.4, min(0.4, (heightAt(M[12] + (ax * LEG[i].x + fx * HOME[i]) * s, M[14] + (az * LEG[i].x + fz * HOME[i]) * s) - M[13]) / s)) : 0; S.y[i] += (h - S.y[i]) * (S.set ? min(1, f * 1.6) : 1); mean += S.y[i] * 0.25; } S.set = true;
    const pit = atan2((S.y[2] + S.y[3] - S.y[0] - S.y[1]) * 0.5, 1) * (1 - lp) * 0.8;
    const by = 0.86 - crouch + mean + R * 0.045 * sin(gal * 1 - 0.9) + (1 - R) * k * 0.012 * sin(gal * 2) + 0.004 * breath + 0.42 * lp, bp = pit + R * 0.07 * cos(gal + 0.2) + 0.10 * w * (1 - lp) - 0.30 * lp * cos(PI * sat((e?.stateT || 0) / (e?.move?.strike || 1))) + 0.05 * hurt;
    B.body.position.set(0, by, -0.07 * w * (1 - lp) + 0.10 * max(0, hit) * (1 - lp)); B.body.rotation.set(bp, 0, 0.10 * hurt);
    B.chest.rotation.set(flex * 0.8 + 0.012 * breath + 0.06 * S.stalk, 0.05 * k * (1 - R) * sin(gal), 0); B.rump.rotation.set(-flex * 1.25 - 0.05 * w, -0.06 * k * (1 - R) * sin(gal), 0);
    // --- bacaklar
    for (let i = 0; i < 4; i++) {
      const L = LEG[i], par = L.back ? B.rump : B.chest, pr = bp + par.rotation.x, q0 = turn(par.position.y, par.position.z, bp), q1 = turn(list[L.u].position.y, list[L.u].position.z, pr);
      const hy = by + q0[0] + q1[0], hzv = B.body.position.z + q0[1] + q1[1]; // omuz ya da kalça
      let p = (cyc + mix(WALK[i], RUN[i], R)) % 1; if (p < 0) p += 1;
      let z = HOME[i] + (L.back ? 0.10 : 0.02) * R, y = 0, sw = 0, tip = 0;
      if (p < beta) { const t = p / beta; z += amp * (1 - 2 * t); tip = max(0, t - 0.72) / 0.28 * 0.5 * k; } else { sw = (p - beta) / (1 - beta); z += amp * (-1 + 2 * ease(sw)); y = sin(PI * sw ** 0.8) * mix(0.09, 0.20, R) * k; tip = 0.5 * k * (1 - ease(min(1, sw * 1.6))); }
      const lift = sin(PI * sw) * k; z += (S.stalk * (L.back ? -0.02 : 0.05) + 0.06 * w * (L.back ? 0 : 1)) * (1 - R);
      // Atılış: ön patiler ileri uzanır, arka bacaklar geriye gerilir
      y = mix(y + S.y[i], by - (L.back ? 0.46 : 0.40), lp); z = mix(z, L.back ? -1.12 : 0.90, lp);
      const curl = (L.back ? 0.35 : 0.95) * lift * mix(0.7, 1.1, R) + tip * (L.back ? 0.5 : 0.7) + lp * (L.back ? 1.2 : -0.75), slope = -pit * 0.6;
      const fy = y + FOOT + tip * 0.05, wr = turn(-L.c[0], -L.c[1], (L.back ? 1 : 1) * curl + slope * 0); // bilek (ya da topuk) hedefi
      let ty = fy + wr[0], tz = z + wr[1], dy = ty - hy, dz = tz - hzv, d = sqrt(dy * dy + dz * dz), mx = (L.l1 + L.l2) * 0.995; if (d > mx) { dy *= mx / d; dz *= mx / d; d = mx; } d = max(d, abs(L.l1 - L.l2) + 0.02);
      const base = ang(dy, dz), ca = acos(max(-1, min(1, (L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d)))) * (L.back ? -1 : 1); // dirsek geriye, diz öne bükülür
      const A1 = base + ca, ky = hy + L.l1 * cos(A1), kz = hzv + L.l1 * sin(A1), A2 = ang(hy + dy - ky, hzv + dz - kz), r1 = wrap(A1 - L.a1), r2 = wrap(A2 - L.a2);
      list[L.u].rotation.x = wrap(r1 - pr); list[L.u + 1].rotation.x = wrap(r2 - r1); list[L.u + 2].rotation.x = wrap(curl - r2); list[L.u + 3].rotation.x = curl * (sw ? 0.55 : -0.9) + slope * 0 + pit * 0.7 * (1 - lift);
      list[L.u].rotation.z = (L.x > 0 ? 1 : -1) * (0.05 * w + 0.04 * S.stalk) + 0.02 * k * (1 - R) * sin(gal + i);
    }
    // --- boyun, baş, çene, kulak: oyuncuya bakar, pusuda başını indirir, ısırırken uzanır
    let want = (1 - k) * (1 - S.stalk) * 0.55 * sin(T * 0.43) * abs(sin(T * 0.31)); const P = e?.engaged && e.game?.player?.pos; if (P && e.pos) { let a = atan2(P.x - e.pos.x, P.z - e.pos.z) - atan2(fx, fz); want = max(-0.9, min(0.9, wrap(a))); }
    S.look += (want - S.look) * f * 0.8; const bite = max(0, hit), gape = bite > 0 ? sin(min(1, bite * 1.25) * PI) * 0.35 + 0.35 * (1 - bite) : 0;
    B.neck.rotation.set(0.20 * R + 0.34 * S.stalk + 0.30 * w * (1 - bite) - 0.05 * bite - flex * 0.7 - pit * 0.6 - 0.2 * lp - 0.3 * hurt - 0.02 * breath, S.look * 0.45 + 0.4 * hurt, 0);
    B.head.rotation.set(-0.10 * R - 0.30 * S.stalk - 0.26 * w - 0.10 * bite + 0.02 * sin(T * 1.7) + 0.10 * (1 - S.stalk) * (1 - R) - pit * 0.3 + 0.15 * lp, S.look * 0.55 + 0.3 * hurt, 0.10 * sin(T * 0.6) * (1 - k) * (1 - S.stalk) + 0.25 * hurt);
    B.jaw.rotation.x = 0.02 + 0.10 * R * (0.6 + 0.4 * sin(gal)) + 0.16 * S.snarl + 0.30 * w * (1 - bite) + gape + 0.45 * lp + 0.25 * hurt + (1 - k) * (1 - S.stalk) * 0.09 * max(0, sin(T * 3.1)) * max(0, sin(T * 0.23));
    const fl = max(0, sin(T * 0.9) - 0.93) * 9; B.ears.rotation.set(-0.12 - 0.62 * S.snarl - 0.35 * R - 0.2 * hurt + 0.25 * fl, 0.12 * sin(T * 0.7) * (1 - S.snarl), 0);
    // --- kuyruk: dönüşün ve hızın gerisinde kalan yay
    const yaw = atan2(fx, fz); if (dt > 0) { const dv = max(-8, min(8, wrap(yaw - S.yaw) / dt)); S.tv += (-60 * S.tx - 9 * S.tv - dv * 14) * dt; S.tx = max(-0.9, min(0.9, S.tx + S.tv * dt)); } S.yaw = yaw;
    const up = 0.78 * R + 0.42 * S.stalk + 0.25 * w + 0.5 * lp - 0.35 * hurt, sway = (0.10 + 0.06 * k) * sin(T * 1.6) + S.tx;
    B.tail.rotation.set(up - pit * 0.5 - flex * 0.6 + 0.05 * k * sin(gal * 2), sway * 0.5, sway * 0.35); B.tail2.rotation.set(up * 0.35 + 0.10 * R * sin(gal - 1), sway * 0.5, sway * 0.5 + 0.05 * sin(T * 1.6 - 0.7)); B.tail3.rotation.set(up * 0.12 - 0.12 * (1 - R) + 0.14 * R * sin(gal - 1.8), sway * 0.4, sway * 0.5 + 0.08 * sin(T * 1.6 - 1.4));
  };
  serilsin(root, B, OLU, 0.45);
  root.userData.act(0, 0, 0, 0);
  return root;
}
