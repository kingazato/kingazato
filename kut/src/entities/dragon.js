import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { giydir } from './hayvanGovde.js';

/**
 * Ağacın Ejderhası (V61, gövdesi V65: models/ejder2.glb, tools/kahraman/ejder2.py): Kara Kuş'un yavrularına göz diken, ağaçla kaynaşmış yılan-ejder.
 * Gövdesi 33 kemiktir ve başın geçtiği yolu izler (dönüşlerde kıvrılır, arazinin üstüne oturur); boyun kalkıp iner, çene ve bıyık oynar. Hazır klip kullanılmaz.
 */
const { sin, cos, PI, max, min, hypot, atan2 } = Math, D = PI / 180, S2 = [1, -1];
const N = 33, J = N + 1, STEP = 0.47; // kemik, eklem, eklem aralığı (ejder2.py: NK, LK)
const GIR = [[0, 0.66], [0.03, 0.7], [0.1, 0.8], [0.2, 0.98], [0.34, 1.1], [0.5, 1.02], [0.66, 0.78], [0.82, 0.46], [0.94, 0.17], [1, 0.04]];
/** Gövde kalınlığı (ejder2.py: gir). */
const girth = (t) => { let i = 0; while (i < GIR.length - 2 && t > GIR[i + 1][0]) i++; const [a, x] = GIR[i], [b, y] = GIR[i + 1]; return 0.5 * (x + ((y - x) * (t - a)) / (b - a)); };

export function makeDragon() {
  const root = new THREE.Group(), K = {}, kemik = (ad) => { const b = new THREE.Bone(); b.name = ad; root.add(b); return (K[ad] = b); }, G = Array.from({ length: N }, (_, i) => kemik('G' + i)), head = kemik('Head');
  // Model hiç inmezse: kemiklere takılı yalın boğumlar
  const yedek = () => { const m = new THREE.MeshStandardMaterial({ color: '#2f6e58', roughness: 0.7 }), g = new THREE.SphereGeometry(1, 12, 8); G.forEach((b, i) => { const q = new THREE.Mesh(g, m); q.scale.setScalar(girth(i / N) * 1.1); q.castShadow = true; b.add(q); }); const h = new THREE.Mesh(g, m); h.scale.set(0.4, 0.35, 0.9); h.position.z = 0.6; head.add(h); const y = new THREE.Group(); y.userData.act = act; return y; };
  const S = giydir(root, 'models/ejder2.glb', K, {}, { yaricap: 11, merkez: [0, 1.5, -5], isik: 1.15, yedek, hazir: () => { S.mesh.frustumCulled = false; } });
  const Q = Array.from({ length: J }, () => new THREE.Vector3()), A = new THREE.Vector3(), B = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(); let init = false, lift = 1.9, reach = 0.9, open = 0.12, sweep = 0, pitch = 0, last = 0;
  const act = (ph, spd, w, hit, e) => {
    const g0 = e?.game, pos = e?.pos, f = e?.facing || 0, k = e?.scale || 1, t = g0?.time ?? ph, dt = min(0.1, max(0, t - last)) || 0.016; last = t; if (!pos) return; const st = e.state, mv = e.move, down = st === 'stun' || e.dead ? 1 : 0;
    // Boyun: kalkar, vurmadan önce geriye çekilir, vurunca öne ve yere iner
    const bite = mv?.isir ? 1 : 0, spit = mv?.bolt ? 1 : 0, kuy = mv?.kuyruk ? 1 : 0, wantL = down ? 0.35 : st === 'strike' && bite ? 0.55 : st === 'windup' ? 1.9 + 1.0 * w : 1.75 + 0.18 * sin(t * 1.4), wantR = down ? 1.5 : st === 'strike' && bite ? 2.3 : st === 'windup' ? 0.85 - 0.75 * w : 0.95; const q = st === 'strike' ? 16 : 5; lift += (wantL - lift) * min(1, dt * q); reach += (wantR - reach) * min(1, dt * q);
    open += (((st === 'windup' ? 0.25 + 0.55 * w : st === 'strike' ? (spit ? 0.85 : 0.2) : down ? 0.5 : 0.1 + 0.06 * sin(t * 2.3)) - open) * min(1, dt * 14)); sweep += ((st === 'strike' && kuy ? 1 : 0) - sweep) * min(1, dt * 12);
    if (!init || Q[0].distanceTo(pos) > 14) { init = true; for (let i = 0; i < J; i++) Q[i].set(pos.x - sin(f) * i * STEP * k, 0, pos.z - cos(f) * i * STEP * k); }
    // İz: ilk eklem gövdenin durduğu yer; ötekiler bir öncekini sabit aralıkla izler, yanlara süzülür
    Q[0].set(pos.x, 0, pos.z); const L = STEP * k; for (let i = 1; i < J; i++) { const a = Q[i - 1], b = Q[i]; if (sweep > 0.02) { const X = b.x - pos.x, Z = b.z - pos.z, r = 5.4 * dt * sweep * min(1, i / 9), c = cos(r), s = sin(r); b.x = pos.x + X * c + Z * s; b.z = pos.z - X * s + Z * c; } let X = b.x - a.x, Z = b.z - a.z, d = hypot(X, Z) || 1e-3; if (i > 1) { const p = Q[i - 2], X0 = a.x - p.x, Z0 = a.z - p.z, d0 = hypot(X0, Z0) || 1, wv = 0.055 * sin(i * 0.62 - t * (1.5 + spd * 0.7)); X = X / d + (X0 / d0) * 0.10 + (Z0 / d0) * wv; Z = Z / d + (Z0 / d0) * 0.10 - (X0 / d0) * wv; d = hypot(X, Z) || 1; } b.x = a.x + (X / d) * L; b.z = a.z + (Z / d) * L; }
    for (let i = 0; i < J; i++) { const tt = i / (J - 1), r = girth(tt) * k; Q[i].y = heightAt(Q[i].x, Q[i].z) + r * 0.95 + 0.16 * k * (1 - 0.6 * tt) + 0.10 * k * max(0, sin(i * 0.5 - t * 1.6)) * (1 - tt); }
    // Boyun eğrisi: ilk sekiz eklem kalkar
    const sf = sin(f), cf = cos(f), NB = 9; for (let i = 0; i < NB; i++) { const u = 1 - i / NB, s = u * u * (3 - 2 * u); Q[i].x += sf * reach * k * (s * 1.15 - 0.35 * sin(u * PI)) ; Q[i].z += cf * reach * k * (s * 1.15 - 0.35 * sin(u * PI)); Q[i].y += lift * k * s * 0.95; }
    const inv = 1 / k, c = cos(-f), s = sin(-f), loc = (v, o) => { const x = v.x - pos.x, z = v.z - pos.z; return o.set((x * c + z * s) * inv, (v.y - pos.y) * inv, (-x * s + z * c) * inv); };
    // Kemikler: her biri kendi eklem aralığında, sırtı yukarıda; aralık açılınca boyuna uzar
    loc(Q[0], A); for (let i = 0; i < N; i++) {
      const b = G[i]; loc(Q[i + 1], B); Z.subVectors(A, B); const l = Z.length() || 1e-3; Z.divideScalar(l); X.set(Z.z, 0, -Z.x); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X);
      b.position.copy(A); b.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); b.scale.z = l / STEP; A.copy(B);
    }
    // Baş: boynun ucunda, oyuncuya bakar
    loc(Q[0], B); const PP = g0.player?.pos, ta = PP ? atan2(PP.y + 1.1 - (B.y * k + pos.y), hypot(PP.x - pos.x, PP.z - pos.z)) : 0; pitch += ((down ? 0.25 : st === 'windup' && bite ? -0.25 : -ta * 0.9) - pitch) * min(1, dt * 8);
    head.position.copy(B); head.position.y += 0.02; head.rotation.set(pitch, down ? 0.4 : 0.1 * sin(t * 0.9), 0.05 * sin(t * 1.3) + down * 0.5);
    if (K.Jaw) K.Jaw.rotation.x = (-16 + 45 * open) * D; // model ağzı 24° açık örülmüştür; -16 kapalı
    for (const q of S2) { const u = q > 0 ? 'L' : 'R', a = K['Biyik1' + u], b = K['Biyik2' + u]; if (a) a.rotation.set(0.10 * sin(t * 2.1), q * 0.12 * sin(t * 1.7 + (q > 0 ? 0 : 1)), 0); if (b) b.rotation.set(-0.16 * sin(t * 2.1 - 0.8), q * 0.18 * sin(t * 1.7 - 0.8), 0); }
  };
  root.userData.act = act; root.userData.yik = (t, e) => act(t, 0, 0, 0, e); // ölünce boyun yere iner, gövde yolunun üstünde kalır
  root.userData.top = 3; return root;
}
