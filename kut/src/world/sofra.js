import * as THREE from 'three';
import { Mason, pavement } from './mason.js';
import { rockMaterial } from './rock.js';
import { heightAt, SOFRA } from './Terrain.js';
import { GODS } from '../entities/godForm.js';
import { harfCiz } from '../entities/godTools.js';
import { GLYPH, signMaterial, tugGeo, tree } from './skythemes.js';
import { GOD_IDS, PANTHEON } from '../data/gods.js';

/**
 * Gök Sofrası: kaplumbağa kaideli altı bengü taş, önlerinde tanrıların belireceği alçak seki, ortada kımız kazanlı yuvarlak sofra.
 * Batı (oba) yanı açıktır. Yapılar bir kez kurulur; ışıyan adlar her taşta ayrı malzemedir, gönüle göre parlar.
 * seat(i): { a: yön, stone, dais, ring } dünya noktaları.
 */
const { sin, cos, PI, hypot } = Math, T = PI * 2;
export const RING_R = 1.7;
export function seat(i) {
  const a = -PI / 3 + i * (PI / 3), at = (r) => { const x = SOFRA.x + sin(a) * r, z = SOFRA.z + cos(a) * r; return { x, y: heightAt(x, z), z }; }; // -60° … 240°: batı (270°) açık
  return { a, stone: at(10.9), dais: at(8.5), ring: at(5.3) };
}

export function buildSofra(world) {
  const { x, z } = SOFRA, y = heightAt(x, z), K = new Mason(x, y, z, 57), S1 = '#e2dcd2', S2 = '#b9b2a8', S3 = '#cfc7bb', seats = GOD_IDS.map((_, i) => seat(i)), stoneM = rockMaterial({ kind: 'kaya', scale: 2.1, carved: true, calm: 0.2, peek: true, moss: 0.35, color: '#9c958c', roughness: 0.9 });
  const metalM = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.38 }), glowM = new THREE.MeshBasicMaterial({ vertexColors: true }), root = new THREE.Group(), lits = [], cols = [[x, z, 1.55]];
  // ---- Sofra: kesme taş ayak, yuvarlak tabla, kımız kazanı, altı kadeh
  K.at(0, -0.15, 0).lathe([[0, 0], [1.05, 0], [1.0, 0.16], [0.72, 0.26], [0.68, 0.46], [0.95, 0.56], [0, 0.56]], S2, { seg: 28, wear: 0.05 }).lathe([[0, 0.52], [1.62, 0.54], [1.74, 0.6], [1.74, 0.72], [1.64, 0.78], [0, 0.78]], S1, { seg: 40, wear: 0.04 });
  K.at(0, 0.62, 0).lathe([[0, 0.02], [0.2, 0.03], [0.3, 0.12], [0.46, 0.3], [0.55, 0.52], [0.56, 0.66], [0.62, 0.7], [0.61, 0.75], [0.53, 0.74], [0.5, 0.62], [0, 0.6]], '#a8752f', { kind: 'metal', seg: 26 }).lathe([[0, 0.61], [0.5, 0.615]], '#f4efe2', { kind: 'metal', seg: 20 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; K.at(sin(a) * 0.6, 1.26, cos(a) * 0.6, a + PI / 2).add('metal', new THREE.TorusGeometry(0.1, 0.022, 6, 12), '#d09a48', {}); }
  for (let i = 0; i < 6; i++) { const a = -(PI / 2) + (i + 0.5) * PI / 3; K.at(sin(a) * 1.22, 0.63, cos(a) * 1.22).lathe([[0.02, 0], [0.09, 0.01], [0.04, 0.05], [0.045, 0.09], [0.12, 0.17], [0.13, 0.24], [0.11, 0.23], [0.08, 0.14], [0, 0.13]], '#e0b050', { kind: 'metal', seg: 14 }); }
  // ---- Altı taş
  seats.forEach((s, i) => {
    const D = PANTHEON[GOD_IDS[i]], ad = [...GODS[GOD_IDS[i]].ad], dx = s.stone.x - x, dz = s.stone.z - z, g = s.stone.y - y - 0.12, face = Math.atan2(-dx, -dz), h = 4.7 + 0.25 * ((i * 5) % 3); cols.push([s.stone.x, s.stone.z, 1.25]);
    // Kaplumbağa kaide (Orhun yazıtlarındaki gibi): kabuk, baş, ayaklar
    K.at(dx, g, dz, face).boulder(500 + i, 1.45, 0.72, 1.35, S2, { p: [0, 0.28, 0], detail: 4 }).boulder(520 + i, 0.34, 0.3, 0.46, S2, { p: [0, 0.42, 1.55], detail: 3 }).lathe([[0.02, 0], [0.3, 0.02], [0.33, 0.1], [0.26, 0.16]], S2, { p: [0, 0.3, 1.2], r: [PI / 2, 0, 0], seg: 12 });
    for (const [u, v] of [[-1.15, 0.85], [1.15, 0.85], [-1.15, -0.85], [1.15, -0.85]]) K.boulder(530 + i, 0.36, 0.24, 0.44, S2, { p: [u, 0.05, v], r: [0, u * 0.5, 0], detail: 3 });
    K.block(1.75, 0.3, 0.85, S3, { p: [0, 0.98, 0], b: 0.07 }).slab(1.45, h, 0.46, i % 2 ? S1 : S3, { top: 0.35, taper: 0.1, chip: 0.05, seed: 70 + i, p: [0, 1.08, 0] });
    // Tepelik: koç boynuzu gibi iki yana kıvrılan taş, ortasında tanrının renginde kabara
    for (const q of [-1, 1]) K.tube([[q * 0.02, h + 1.16, 0], [q * 0.4, h + 1.42, 0.02], [q * 0.86, h + 1.3, 0.04], [q * 1.06, h + 0.86, 0.06], [q * 0.84, h + 0.5, 0.1], [q * 0.56, h + 0.62, 0.14], [q * 0.62, h + 0.86, 0.17]], (t) => 0.25 - 0.15 * t, S3, { seg: 26, radial: 10, wear: 0.05 });
    K.at(dx, g + h + 1.12, dz, face).add('metal', new THREE.SphereGeometry(0.2, 18, 12).scale(1, 1, 0.5), D.color, { p: [0, 0, 0.24] }).add('metal', new THREE.TorusGeometry(0.23, 0.045, 8, 24), '#c89a4a', { p: [0, 0, 0.24] }).at(dx, g, dz, face);
    K.block(0.86, h * 0.74, 0.06, '#575049', { p: [0, 1.08 + h * 0.46, 0.235], b: 0.02 }); // adın oyulduğu koyu yüz
    // Işıyan ad: yukarıdan aşağı
    const L = new Mason(x, y, z, 1); L.at(dx, g, dz, face); const q = Math.min(1.02, (h * 0.64) / ad.length); ad.forEach((ch, k) => L.add('sign', GLYPH(ch, 0.00088 * Math.min(1, q / 0.95)), '#ffffff', { p: [0, 1.08 + h * 0.46 + ((ad.length - 1) / 2 - k) * q, 0.275], tone: 0 }));
    const m = signMaterial({ color: new THREE.Color(D.color).multiplyScalar(1.7), opacity: 0.25 }), G = L.build({ sign: m }); root.add(G); lits.push(m);
    // Seki: tanrının belireceği yer
    const ex = s.dais.x - x, ez = s.dais.z - z, ey = s.dais.y - y; K.at(ex, ey - 0.3, ez, face).lathe([[0, 0], [1.42, 0], [1.4, 0.36], [1.3, 0.42], [1.24, 0.42], [1.22, 0.52], [0, 0.53]], S1, { seg: 26, wear: 0.05 });
    // Her tanrının kendi işareti
    const id = GOD_IDS[i], side = (u, v) => { const px = dx + cos(face) * u + sin(face) * v, pz = dz - sin(face) * u + cos(face) * v; return [px, heightAt(x + px, z + pz) - y, pz]; };
    if (id === 'yigit') for (const u of [-1.9, 1.9]) { const p = side(u, 0.2), Q = (buildSofra.tug ??= tugGeo('#a01c18')); for (const [geo, mat] of [[Q.metal, metalM], [Q.hair, (buildSofra.hair ??= new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75 }))]]) { const o = new THREE.Mesh(geo, mat); o.position.set(x + p[0], y + p[1], z + p[2]); o.castShadow = true; root.add(o); } }
    else if (id === 'barbar') for (const u of [-1.95, 1.95]) K.at(...side(u, 0.5)).brazier(1.15, '#ff9a3c');
    else if (id === 'suikast') for (const [u, v, hh, l] of [[-1.7, 0.1, 3.1, 0.14], [1.75, -0.1, 3.7, -0.12], [2.35, 0.4, 1.9, -0.26], [-2.3, 0.5, 1.6, 0.24]]) { const p = side(u, v); K.at(p[0], p[1] - 0.4, p[2], face + u, 0, l).slab(0.72, hh + 0.4, 0.5, '#5a5468', { top: 0.2, taper: 0.86, chip: 0.05, seed: 88 + u }); }
    else if (id === 'saman') for (const u of [-1.9, 1.9]) { K.at(...side(u, 0.3)).lathe([[0.42, -0.2], [0.44, 0.1], [0.3, 0.24], [0.26, 0.4]], S1, { seg: 18 }).column(0.25, 2.5, '#efe8d8', { p: [0, 0.4, 0] }).lathe([[0.24, 2.84], [0.38, 2.96], [0.4, 3.08], [0, 3.1]], '#e6b648', { kind: 'metal', seg: 18 }).add('metal', new THREE.SphereGeometry(0.27, 18, 12), '#ffd668', { p: [0, 3.36, 0] }); }
    else if (id === 'ayca') { const p = side(2.15, 0.1); tree(K, root, { x, y, z }, { x: p[0], y: p[1] - 0.05, z: p[2], h: 4.9, bark: '#f2f0ee', leaf: '#cfe08a', seed: 61, n: 520, spread: 0.85, glow: 0.04 }); cols.push([x + p[0], z + p[2], 0.35]); }
    else { K.at(...side(1.95, 0.6)).lathe([[0.5, -0.2], [0.46, 0.5], [0.4, 0.62], [0, 0.62]], '#6a5038', { seg: 14, wear: 0.05 }).block(0.42, 0.26, 0.36, '#4c5a5c', { kind: 'metal', p: [0, 0.74, 0], b: 0.04 }).block(1.05, 0.26, 0.42, '#8a9a9a', { kind: 'metal', p: [0, 0.98, 0], b: 0.05 }).add('metal', new THREE.ConeGeometry(0.17, 0.6, 10).rotateZ(-PI / 2), '#8a9a9a', { p: [0.78, 1.0, 0] }); const p = side(1.95, 0.6); cols.push([x + p[0], z + p[2], 0.55]); K.at(...side(-1.85, 0.4)).tube([[0, -0.2, 0], [0, 1.6, 0], [0, 3.3, 0]], 0.1, '#7c8c8c', { kind: 'metal', seg: 5 }).lathe([[0, 3.2], [0.2, 3.3], [0.12, 3.7], [0, 4.2]], '#bcd0cc', { kind: 'metal', seg: 10 }); }
  });
  // Çevreye dağılmış yıkık taşlar
  for (let i = 0; i < 16; i++) { const a = K.rnd() * T, r = 12.8 + K.rnd() * 2.6, px = sin(a) * r, pz = cos(a) * r; if (px < -9 && Math.abs(pz) < 4.5) continue; K.at(px, heightAt(x + px, z + pz) - y, pz, a * 3).boulder(600 + (i % 6), 0.4 + 0.5 * K.rnd(), 0.3 + 0.3 * K.rnd(), 0.45, S2, { p: [0, 0.05, 0], detail: 3 }); }
  const B = K.build({ stone: stoneM, metal: metalM, glow: glowM }); root.add(B);
  // ---- Döşeme: ortada dokuz ışınlı güneş, taşlara giden altı yol, çevrede Göktürk harfleriyle altı ad
  const P = pavement(x, z, 13.2, 57, { stone: '#b3a492', line: '#d2ab63', moss: 0.6, rings: 1.1, mat: { carved: true, calm: 0.55, scale: 2.6, bump: 0.34 }, draw: (g) => {
    g.lineWidth = 0.09; for (const r of [2.35, 2.6, 7.05]) { g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * T / 9); g.beginPath(); g.moveTo(-0.22, -2.75); g.lineTo(0, -3.55); g.lineTo(0.22, -2.75); g.closePath(); g.fill(); g.restore(); }
    seats.forEach((s, i) => { const c = PANTHEON[GOD_IDS[i]].color, a = Math.atan2(s.ring.x - x, -(s.ring.z - z)); g.save(); g.rotate(a); g.strokeStyle = c; g.globalAlpha = 0.75; g.lineWidth = 0.11; g.beginPath(); g.arc(0, -hypot(s.ring.x - x, s.ring.z - z), RING_R, 0, T); g.stroke(); g.globalAlpha = 1; g.restore(); });
    const txt = GOD_IDS.map((id) => GODS[id].ad).join(' '), L = [...txt, ' ', ...txt, ' ']; g.fillStyle = '#d2ab63'; g.strokeStyle = '#d2ab63'; g.lineWidth = 0.02; L.forEach((ch, i) => { if (ch === ' ') return; g.save(); g.rotate(-(i / L.length) * T); harfCiz(g, ch, 0, -7.75, 0.0011); g.restore(); });
  } }); root.add(P);
  root.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = false; o.updateMatrix(); } });
  world.scene.add(root);
  return { root, lits, seats, cols: cols.map(([cx, cz, r]) => world.addCollider(cx, cz, r)), flames: B.flames };
}
