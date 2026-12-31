import * as THREE from 'three';
import { forgedMaterial } from '../world/forge.js';
import { bowGeo } from './bow.js';

/**
 * V64 · Yeni düşman gövdelerinde klibin üstüne eklenen ince işler (cm.after): okçunun yayı nişanda dikleşir, kirişi ve oku gerçekten
 * çeken elle gerilir; Kara Kam'ın asası her harekette dik durur; pelerin yürürken savrulur. Kemiklerin eski dönmeleri cm.posed'a yazılır,
 * gelecek karede geri alınır. Yay ile asanın uçları model dosyasında yazılıdır (tools/kahraman/oyunluk.mjs).
 */
const { min, max, sin, acos, sqrt } = Math, V = (a = [0, 0, 0]) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion();
const A = V(), B = V(), C = V(), D = V(), E = V(), F = V(), X = V(), Y = V(), Z = V(), QA = Q(), QB = Q(), QC = Q(), QP = Q(), QR = Q(), M = new THREE.Matrix4(), UP = V([0, 1, 0]);
const yer = (b, v) => v.setFromMatrixPosition(b.matrixWorld), sat = (x) => max(0, min(1, x)), ease = (t) => t * t * (3 - 2 * t);
const kemikler = (cm) => { const b = {}; cm.model.traverse((o) => { if (o.isBone) b[o.name.replace(/[._]/g, '')] = o; }); return b; };
const sakla = (cm, b) => cm.posed.push([b, b.quaternion.clone()]);
/** Kemiği dünya uzayındaki q kadar döndürür. */
function don(cm, b, q) { sakla(cm, b); b.parent.getWorldQuaternion(QP); b.quaternion.premultiply(QP.clone().invert().multiply(q).multiply(QP)); b.updateWorldMatrix(false, true); }
/** Eli hedefe götürür (omuz, dirsek; dirseğin yönü kutup'a doğru), k: ağırlık. */
function kol(cm, U, Fo, H, hedef, kutup, k) {
  yer(U, A); yer(Fo, B); yer(H, C); D.copy(C).lerp(hedef, k); const l1 = A.distanceTo(B), l2 = B.distanceTo(C); E.subVectors(D, A); let d = E.length(); E.divideScalar(d || 1); d = max(Math.abs(l1 - l2) + 0.02, min((l1 + l2) * 0.995, d));
  F.subVectors(B, A).normalize().lerp(kutup, k); F.addScaledVector(E, -F.dot(E)).normalize(); const c = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), s = sqrt(1 - c * c);
  X.copy(E).multiplyScalar(c).addScaledVector(F, s); D.copy(A).addScaledVector(E, d); // üst kolun yeni yönü ve elin yeri
  don(cm, U, QA.setFromUnitVectors(Y.subVectors(B, A).normalize(), X)); yer(Fo, B); yer(H, C);
  don(cm, Fo, QA.setFromUnitVectors(Y.subVectors(C, B).normalize(), Z.subVectors(D, B).normalize()));
}
/** Eli dünya uzayındaki q kadar döndürür; önkol çevresindeki burulmanın yarısını önkol taşır (bilek bükülmez). */
function el(cm, Fo, H, q) {
  F.subVectors(yer(H, C), yer(Fo, B)).normalize(); const w = q.x * F.x + q.y * F.y + q.z * F.z, n = sqrt(w * w + q.w * q.w); H.getWorldQuaternion(QR).premultiply(q);
  if (n > 1e-4) { QB.set((F.x * w) / n, (F.y * w) / n, (F.z * w) / n, q.w / n); if (QB.w < 0) QB.set(-QB.x, -QB.y, -QB.z, -QB.w); don(cm, Fo, QC.identity().slerp(QB, 0.5)); }
  sakla(cm, H); Fo.getWorldQuaternion(QP); H.quaternion.copy(QP.invert()).multiply(QR); H.updateWorldMatrix(false, true);
}

/** Pelerin: yürürken geriye savrulur, dururken hafifçe dalgalanır. */
function pelerin(cm, b, dt) {
  const L = [b.Cape, b.CapeMid, b.CapeHem, b.Ortu1, b.Ortu2].filter(Boolean); if (!L.length) return () => {};
  const S = { x: 0, v: 0, t: Math.random() * 9 }, dik = L.map((k) => k.quaternion.clone());
  return (h) => {
    if (cm.fall) { // yere düşünce havada dikilmez: her boğum kalçaya doğru sırta serilir, son boğum öncekinin yönünde kalır
      const w = sat(cm.fall.t / 0.6); yer(b.Chest, A); yer(b.Hips, B); D.subVectors(B, A).normalize(); D.y += 0.10; D.normalize();
      L.forEach((k, i) => { const u = L[i + 1]; if (u) { k.updateWorldMatrix(false, true); X.subVectors(yer(u, B), yer(k, A)).normalize(); don(cm, k, QA.identity().slerp(QB.setFromUnitVectors(X, D), w)); } else { sakla(cm, k); k.quaternion.slerp(dik[i], w); k.updateWorldMatrix(false, true); } });
      return;
    }
    const sp = cm.move?.v || 0; S.t += h; const hedef = min(0.62, sp * 0.12); for (let i = 0; i < 2; i++) { S.v += ((hedef - S.x) * 42 - S.v * 7) * h * 0.5; S.x += S.v * h * 0.5; }
    cm.root.getWorldQuaternion(QA); X.set(1, 0, 0).applyQuaternion(QA); L.forEach((k, i) => don(cm, k, QB.setFromAxisAngle(X, S.x * (0.5 + 0.12 * i) + (0.02 + 0.02 * i) * sin(S.t * 2.1 - i * 0.8) + sat(sp / 4) * 0.05 * (i + 1) * sin(S.t * 8 - i))));
  };
}
const YAKIN = 48 * 48;
const uzak = (cm) => { const g = cm.kam; return g && yer(cm.root, A).distanceToSquared(g.position) > YAKIN; };

/** Silahın ucu, el kemiğinin kendi uzayında (silah gövdenin parçasıdır). Vuruşta namlunun ardında kalan iz bununla çizilir (core/Trails.js). */
const UC = {
  nobetci2: { R: [-0.92, 0.52, -0.07] }, kor2: { R: [-0.67, 0.4, -0.34], L: [0.67, 0.43, -0.31] }, kirici2: { R: [-1.06, 0.58, -0.05] },
  tepegoz2: { R: [-1.33, 0.7, 0.44] }, basbug2: { R: [-1.2, 0.74, -0.44] }, erlik2: { R: [-1.45, 0.7, -0.29] }, komur2: { R: [-1.11, 0.63, -0.06] }, temir2: { R: [-1.22, 0.64, -0.04] }, karas2: { R: [-1.43, 0.72, -0.49] },
  singay2: { R: [-0.8, 0.46, -0.33], L: [0.8, 0.46, -0.33] }, demiraga2: { R: [-1.37, 0.64, 0.36] }, yutan2: { R: [-1.28, 0.59, 0.46] }, coyun2: { R: [-1.1, 0.54, 0.38] }, tugbeyi2: { R: [-1.06, 0.81, -0.25] },
};
export function namlular(cm, url) {
  const U = UC[url.match(/(\w+)\.glb/)?.[1]]; if (!U) return; const b = kemikler(cm);
  cm.blades = Object.entries(U).filter(([s]) => b['Hand' + s]).map(([s, u]) => ({ bone: b['Hand' + s], side: s, hand: b['Hand' + s], base: V(u).multiplyScalar(0.34), tip: V(u) }));
}

export function tut(cm, e) {
  const b = kemikler(cm), veri = cm.model.userData, pel = pelerin(cm, b), yay = veri.yay && yayli(cm, b, veri.yay), asa = veri.asa && asali(cm, b, veri.asa); cm.kam = e?.game?.camera; cm.tutus = { st: 'idle', w: 0 };
  cm.after = (dt) => { if (!(dt >= 0)) return; cm.posed ??= []; const h = min(dt, 0.05), u = uzak(cm); if (!u) { cm.root.updateWorldMatrix(true, true); pel(h); } if (cm.fall) return; yay?.(h, u); asa?.(h, u); };
  cm.gear = (en) => { const T = cm.tutus; T.st = en.dead ? 'dead' : en.state; T.w = en.state === 'windup' ? min(1, en.stateT / (en.windupDur || 1)) : en.state === 'strike' ? min(1, en.stateT / 0.12) : 0; T.on = en.engaged; };
}

/** Kara Kam'ın asası: avuçta, tepesi yukarı. Büyü hazırlanırken asa havaya kalkar, atış anında öne savrulur. */
function asali(cm, b, K) {
  const ust = V(K.ust).sub(V(K.alt)).normalize(); let q = 1, on = 0, kal = 0, at = 0; const hedef = V(), kut = V();
  return (h, u) => {
    const T = cm.tutus; kal += ((T.st === 'windup' ? ease(sat(T.w * 1.5)) : 0) - kal) * min(1, h * (T.st === 'strike' ? 26 : 9)); at += ((T.st === 'strike' ? 1 : 0) - at) * min(1, h * (T.st === 'strike' ? 24 : 5)); q += ((T.st === 'dead' ? 0 : 0.92) - q) * min(1, h * 6); on += ((T.st === 'windup' || T.st === 'strike' ? 1 : 0) - on) * min(1, h * 7); if (u || q < 0.02) return;
    const kk = max(kal, at); if (kk > 0.02) {
      cm.root.getWorldQuaternion(QA); yer(b.UpperArmR, A); const uzun = A.distanceTo(yer(b.ForearmR, B)) + B.distanceTo(yer(b.HandR, C)), t = at / (kal + at);
      hedef.set(-0.28 + 0.16 * t, 0.46 - 0.40 * t, 0.42 + 0.44 * t).multiplyScalar(uzun).applyQuaternion(QA).add(A); kut.set(-0.9, -0.5, -0.1).applyQuaternion(QA); kol(cm, b.UpperArmR, b.ForearmR, b.HandR, hedef.clone(), kut, kk);
    }
    b.HandR.getWorldQuaternion(QR); Y.copy(ust).applyQuaternion(QR); cm.root.getWorldQuaternion(QA); D.set(-0.10, 1, 0.06 - 0.16 * kal + 0.62 * at + 0.1 * on).normalize().applyQuaternion(QA); const a = acos(max(-1, min(1, Y.dot(D)))); if (a < 0.02) return;
    X.crossVectors(Y, D).normalize(); el(cm, b.ForearmR, b.HandR, QA.setFromAxisAngle(X, a * q));
  };
}

/** Kara Okçu: sol kol nişana uzanır, sağ el kirişi yanağa çeker. */
function yayli(cm, b, K) {
  const G = bowGeo(), m = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.6 })), sm = new THREE.MeshBasicMaterial({ color: '#8f8468' }), ip = [new THREE.Mesh(G.str, sm), new THREE.Mesh(G.str, sm)], ok = new THREE.Mesh(G.arrow, m), kok = new THREE.Group();
  kok.add(...ip, ok); b.HandL.add(kok); cm.mats.push(m); ok.scale.setScalar(1.02); for (const s of ip) s.scale.set(0.9, 1, 0.9);
  const alt = V(K.alt), ust = V(K.ust), avuc = V(K.tut), cek = V(K.cek), dinlen = alt.clone().lerp(ust, 0.5), kertik = dinlen.clone(), d = V(), hedef = V(), kut = V();
  // Yayın kendi eksenleri (sol elin uzayında): y yukarı uç, z kirişten avuca doğru (okun yönü)
  const ye = ust.clone().sub(alt).normalize(), ze = avuc.clone().sub(dinlen); ze.addScaledVector(ye, -ze.dot(ye)).normalize(); const yerelI = Q().setFromRotationMatrix(M.makeBasis(d.crossVectors(ye, ze).clone(), ye, ze)).invert();
  let q = 0;
  return (h, u) => {
    const T = cm.tutus, nis = T.st === 'windup' || T.st === 'strike' || T.st === 'chain', w = T.st === 'windup' ? T.w : 0; q += ((nis ? 1 : 0) - q) * min(1, h * (nis ? 9 : 5)); if (T.st === 'dead') q = 0;
    const cekis = ease(sat((w - 0.30) / 0.45)); const tutar = w > 0.24;
    if (!u && q > 0.02) {
      const R = cm.root.getWorldQuaternion(Q()), k = cm.root.getWorldScale(d).x; yer(b.UpperArmL, hedef); X.set(-0.10, 0.02, 1).normalize().applyQuaternion(R); // nişan yönü
      const uzun = (yer(b.UpperArmL, A).distanceTo(yer(b.ForearmL, B)) + B.distanceTo(yer(b.HandL, C))) * 0.97; kut.set(0.55, -0.8, 0).applyQuaternion(R); const nisan = X.clone(); kol(cm, b.UpperArmL, b.ForearmL, b.HandL, hedef.addScaledVector(nisan, uzun).clone(), kut, q);
      // yay: üst uç yukarı (hafif yatık), okun yönü nişan
      Y.set(-0.16, 1, 0).applyQuaternion(R); Y.addScaledVector(nisan, -Y.dot(nisan)).normalize(); X.crossVectors(Y, nisan); QB.setFromRotationMatrix(M.makeBasis(X, Y, nisan)).multiply(yerelI); b.HandL.getWorldQuaternion(QC).invert(); QA.copy(QB).multiply(QC); if (QA.w < 0) QA.set(-QA.x, -QA.y, -QA.z, -QA.w);
      el(cm, b.ForearmL, b.HandL, Q().slerp(QA, q));
      if (nis) { // sağ el: kirişi tutar, yanağa çeker; bırakınca bir an geride kalır
        const g = T.st === 'windup' ? cekis : 1; d.copy(dinlen).applyMatrix4(b.HandL.matrixWorld).addScaledVector(nisan, -0.50 * k * g); C.copy(cek).applyMatrix4(b.HandR.matrixWorld); yer(b.HandR, hedef); C.sub(hedef); d.sub(C); // avuç kirişe, bilek onun arkasına
        kut.set(-0.75, 0.28, -0.5).applyQuaternion(R); kol(cm, b.UpperArmR, b.ForearmR, b.HandR, d.clone(), kut, q * (T.st === 'windup' ? ease(sat((w - 0.14) / 0.16)) : 1 - 0.3 * T.w));
      }
    }
    if (tutar && !u) { b.HandR.updateWorldMatrix(true, false); b.HandL.updateWorldMatrix(true, false); b.HandL.worldToLocal(kertik.copy(cek).applyMatrix4(b.HandR.matrixWorld)); if (d.copy(kertik).sub(dinlen).dot(ze) > 0) kertik.copy(dinlen); } else kertik.lerp(dinlen, 0.7);
    [alt, ust].forEach((p, i) => { const s = ip[i]; s.position.copy(p); d.copy(kertik).sub(p); const l = d.length(); s.scale.y = l; s.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); });
    ok.visible = tutar; if (tutar) { ok.position.copy(kertik); d.copy(avuc).addScaledVector(ye, 0.03).sub(kertik).normalize(); ok.quaternion.setFromUnitVectors(X.set(1, 0, 0), d); }
    kok.visible = !u;
  };
}
