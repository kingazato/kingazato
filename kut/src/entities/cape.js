import * as THREE from 'three';

/**
 * Adım 31: kahraman pelerini. Küçük bir kumaş benzetimi (9×12 nokta, Verlet): omuza iğnelenir, koşunca savrulur,
 * dönünce açılır, gövdeye ve bacaklara çarpar, binekte sağrıya serilir. Tek çizim; kare başına birkaç yüz işlem.
 */
const C = 9, R = 12, N = C * R, STEP = 1 / 60;
const FC = 25, FR = 24, FN = FC * FR, L3 = new Float32Array(N * 3), F0 = new Float32Array(FN * 3), H3 = new Float32Array(R * FC * 3);
const { sin, cos, abs, min, max, hypot, PI } = Math;
const _i = new THREE.Matrix4(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const texCache = new Map();

/** Kumaş yüzü: dokuma, yıpranma, işlemeli kenar şeridi ve tamga (hilal / dağ). */
function cloth(o, tier) {
  const key = o.id + tier; if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'), W = 256, H = 384; c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'), trim = o.trim[tier - 1]; g.scale(2, 2);
  let s = 991; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.top); gr.addColorStop(1, o.bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const x = rnd() * W, y = rnd() * H, r = 18 + rnd() * 46, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, i % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,240,215,.05)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  // dokuma: ince atkı ve çözgü iplikleri
  for (let x = 0; x < W; x += 1) { g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${0.03 + rnd() * 0.09})` : `rgba(255,255,255,${rnd() * 0.045})`; g.fillRect(x, 0, 0.6, H); }
  for (let y = 0; y < H; y += 1) { g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${0.02 + rnd() * 0.07})` : `rgba(255,255,255,${rnd() * 0.035})`; g.fillRect(0, y, W, 0.6); }
  const eg = g.createLinearGradient(0, H - 90, 0, H); eg.addColorStop(0, 'rgba(20,12,6,0)'); eg.addColorStop(1, 'rgba(20,12,6,.42)'); g.fillStyle = eg; g.fillRect(0, H - 90, W, 90); // etek tozu
  const edge = (d, w, col, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(d, 0); g.lineTo(d, H - d); g.lineTo(W - d, H - d); g.lineTo(W - d, 0); g.stroke(); g.setLineDash([]); };
  edge(5.5, 9, 'rgba(0,0,0,.38)'); edge(5, 6.5, trim); edge(5, 6.5, 'rgba(0,0,0,.30)', [1.4, 2.6]); edge(3, 1, 'rgba(255,250,225,.45)'); edge(14, 1.4, trim); if (tier > 1) edge(18, 0.8, trim);
  g.globalAlpha = 0.85; g.strokeStyle = trim; g.lineWidth = 1.3; // etek bordürü: koçboynuzu
  for (let i = 0; i < 8; i++) { const x = 36 + i * ((W - 72) / 7), y = H - 34; g.beginPath(); g.moveTo(x, y + 9); g.lineTo(x, y - 3); g.moveTo(x, y - 1); g.bezierCurveTo(x - 3, y - 10, x - 11, y - 8, x - 9.5, y - 1); g.moveTo(x, y - 1); g.bezierCurveTo(x + 3, y - 10, x + 11, y - 8, x + 9.5, y - 1); g.stroke(); g.fillStyle = trim; g.beginPath(); g.moveTo(x, y + 7); g.lineTo(x + 3, y + 10.5); g.lineTo(x, y + 14); g.lineTo(x - 3, y + 10.5); g.fill(); }
  g.globalAlpha = 1;
  g.save(); g.translate(W / 2, H * 0.47); g.strokeStyle = g.fillStyle = trim; g.lineWidth = 5; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 5; g.shadowOffsetY = 2;
  if (o.id === 'ayca') { g.beginPath(); g.arc(0, 0, 42, PI * 0.02, PI * 0.98); g.bezierCurveTo(-26, 27, 26, 27, 42 * cos(PI * 0.02), 42 * sin(PI * 0.02)); g.fill(); g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * 2 * PI - PI / 2, q = k % 2 ? 4 : k % 4 ? 9 : 16; g.lineTo(q * cos(a), -12 + q * sin(a)); } g.fill(); }
  else { g.beginPath(); g.moveTo(-54, 32); g.lineTo(-20, -20); g.lineTo(-6, 0); g.lineTo(14, -40); g.lineTo(54, 32); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-26, 46); g.lineTo(26, 46); g.stroke(); }
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); return t;
}

/** o: { id, y, z, top, len, w0, w1, cut, trim:[k1,k2,k3], top, bottom } (metre, dinlenme duruşu) */
export function addCape(cm, tier, o) {
  let chest = null, hips = null; const solids = [];
  cm.model.traverse((b) => { if (!b.isBone) return; if (b.name === 'Chest') chest = b; if (b.name === 'Hips') hips = b; const r = { Hips: o.r * 1.02, Chest: o.r * 1.05, ShinL: 0.1, ShinR: 0.1, FootL: 0.11, FootR: 0.11, ThighL: 0.13, ThighR: 0.13 }[b.name]; if (r) solids.push([b, r, new THREE.Vector3()]); });
  if (!chest || !hips) return;
  solids.sort((a, b) => (b[0] === hips) - (a[0] === hips));
  cm.root.updateMatrixWorld(true); const toChest = chest.matrixWorld.clone().invert();
  const pins = [], len = new Float32Array(C), wid = new Float32Array(R);
  for (let c = 0; c < C; c++) { const u = c / (C - 1) * 2 - 1; pins.push(new THREE.Vector3(u * o.w0, o.y - 0.035 * u * u, o.z + 0.07 * u * u).applyMatrix4(toChest)); len[c] = (o.len * (1 - o.cut * cos(u * PI * 0.5) ** 2)) / (R - 1); }
  for (let r = 0; r < R; r++) wid[r] = (2 * (o.w0 + (o.w1 - o.w0) * (r / (R - 1)) ** 0.8)) / (C - 1);
  // Çizilen kumaş benzetimden daha incedir: ara noktalar yumuşak eğriyle bulunur, üstüne aşağı doğru derinleşen katlar biner.
  // İlk iki sıra omuza doğru içeri kıvrılır; böylece üst kenar tahta gibi kesik durmaz.
  const uv = new Float32Array(FN * 2), col = new Float32Array(FN * 3), kat = new Float32Array(FN), W1 = new Float32Array(FN * 8), I1 = new Uint16Array(FN * 8), idx = [];
  const cr = (n, t, w, k) => { const i = min(n - 2, Math.floor(t)), f = t - i; w[0] = f * (-0.5 + f * (1 - 0.5 * f)); w[1] = 1 + f * f * (-2.5 + 1.5 * f); w[2] = f * (0.5 + f * (2 - 1.5 * f)); w[3] = f * f * (-0.5 + 0.5 * f); for (let a = 0; a < 4; a++) k[a] = min(n - 1, max(0, i - 1 + a)); };
  { const wa = [0, 0, 0, 0], ka = [0, 0, 0, 0], wb = [0, 0, 0, 0], kb = [0, 0, 0, 0];
    for (let r = 0; r < FR; r++) for (let c = 0; c < FC; c++) {
      const i = r * FC + c, u = c / (FC - 1), v = max(0, r - 2) / (FR - 3); cr(C, u * (C - 1), wa, ka); cr(R, v * (R - 1), wb, kb);
      for (let a = 0; a < 4; a++) { W1[i * 8 + a] = wa[a]; I1[i * 8 + a] = ka[a]; W1[i * 8 + 4 + a] = wb[a]; I1[i * 8 + 4 + a] = kb[a] * C; }
      const e = min(1, min(u, 1 - u) * 9), p = 2 * PI * (u * 5.2 + 0.1 * sin(v * 4 + u * 5) + 0.18), q = sin(p) + 0.32 * sin(2.3 * p + 1.1);
      kat[i] = r < 2 ? 0 : (0.01 + 0.03 * v ** 0.8) * (q * (0.35 + 0.65 * e) - 0.95); /* eksi: gövdeden dışarı */ const g = r === 0 ? 0.35 : r === 1 ? 0.6 : 0.56 + 0.62 * min(1, max(0, q * 0.5 + 0.55)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = g;
      uv[i * 2] = u; uv[i * 2 + 1] = 1 - v; if (r < FR - 1 && c < FC - 1) idx.push(i, i + FC, i + 1, i + 1, i + FC, i + FC + 1);
    } }
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(FN * 3), 3); P.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', P); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(FN * 3), 3).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(idx);
  const m = new THREE.MeshStandardMaterial({ map: cloth(o, tier), side: THREE.DoubleSide, roughness: 0.88, metalness: 0, vertexColors: true, envMapIntensity: 1.7 }); m.name = 'KutPelerin';
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'Pelerin'; cm.mats.push(m); cm.root.add(mesh);
  // Normaller elde hesaplanır: computeVertexNormals her üçgen için nesne üretip karede ~210 KB çöp bırakıyordu
  const NA = geo.attributes.normal, IX = geo.index.array;
  const shade = () => {
    const p = P.array, n = NA.array; n.fill(0);
    for (let k = 0; k < IX.length; k += 3) {
      const a = IX[k] * 3, b = IX[k + 1] * 3, c = IX[k + 2] * 3, ux = p[c] - p[b], uy = p[c + 1] - p[b + 1], uz = p[c + 2] - p[b + 2], vx = p[a] - p[b], vy = p[a + 1] - p[b + 1], vz = p[a + 2] - p[b + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z;
    }
    for (let i = 0; i < n.length; i += 3) { const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
    NA.needsUpdate = true;
  };
  const X = new Float64Array(N * 3), O = new Float64Array(N * 3); let live = false, acc = 0, T = 0, topY = 0; const last = new THREE.Vector3(); const Q = new Float64Array(solids.length * 4);
  const pinTo = (c) => _v.copy(pins[c]).applyMatrix4(chest.matrixWorld);
  const settle = () => { for (let c = 0; c < C; c++) { pinTo(c); _a.set((c / (C - 1) * 2 - 1), 0, -0.12).transformDirection(cm.root.matrixWorld); for (let r = 0; r < R; r++) { const i = (r * C + c) * 3, s = r * 0.02; X[i] = O[i] = _v.x + _a.x * s; X[i + 1] = O[i + 1] = _v.y - r * len[c]; X[i + 2] = O[i + 2] = _v.z + _a.z * s; } } live = true; };
  const link = (i, j, L, k) => { i *= 3; j *= 3; const x = X[j] - X[i], y = X[j + 1] - X[i + 1], z = X[j + 2] - X[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = ((d - L) / d) * k, a = i < C * 3 ? 0 : j < C * 3 ? 1 : 0.5, b = i < C * 3 ? 1 : 1 - a; X[i] += x * f * a; X[i + 1] += y * f * a; X[i + 2] += z * f * a; X[j] -= x * f * b; X[j + 1] -= y * f * b; X[j + 2] -= z * f * b; };
  // V59.1: binekte pelerin eyerin arkasına yumuşak bir kavisle serilir, sağrıdan aşağı düşer (önceden düz bir tahta gibi kırılıyordu). b: kalçadan geriye (m)
  const sag = (b) => { if (b < 0.42) { const q = 0.42 - max(0, b); return 0.44 - Math.sqrt(max(0, 0.1764 - q * q)); } return 0.02 - (b - 0.42) * (b - 0.42) * 0.8; };
  const step = (k, sc, ride) => {
    T += STEP; const wind = 0.5 + 0.5 * sin(T * 0.7);
    for (let i = C; i < N; i++) { const j = i * 3, r = (i / C) | 0; for (let a = 0; a < 3; a++) { const v = (X[j + a] - O[j + a]) * 0.965; O[j + a] = X[j + a]; X[j + a] += max(-0.25, min(0.25, v)); } X[j + 1] -= 13 * STEP * STEP; const sx = X[j] - O[j], sz = X[j + 2] - O[j + 2], sp = min(0.12, Math.sqrt(sx * sx + sz * sz)), g = 0.00022 * r * wind, w = sp * 0.011 * r * sin(T * 13 - r * 0.95 + (i % C) * 0.45); X[j] += g * sin(T * 2.1 + i * 0.5); X[j + 1] += w; X[j + 2] += g * cos(T * 1.7 + r * 0.6); }
    for (let c = 0; c < C; c++) { const j = c * 3; pinTo(c); O[j] = X[j]; O[j + 1] = X[j + 1]; O[j + 2] = X[j + 2]; const q = k; X[j] += (_v.x - X[j]) * q; X[j + 1] += (_v.y - X[j + 1]) * q; X[j + 2] += (_v.z - X[j + 2]) * q; }
    const e = cm.root.matrixWorld.elements, S = solids.length, hx = Q[0], hy = Q[1], hz = Q[2], i2 = 1 / (sc * sc);
    for (let n = 0; n < 4; n++) {
      for (let r = 0; r < R; r++) { const w = wid[r] * sc; for (let c = 0; c < C; c++) { const i = r * C + c; if (r) link(i - C, i, len[c] * sc, 1); if (c && r) link(i - 1, i, w, 0.55); if (r > 1 && n === 0) link(i - 2 * C, i, len[c] * 2 * sc, 0.4); } }
      if (n % 2 === 0) continue; // çarpışma iki turda bir yeter
      // Çarpışma: karakter uzayında gövdenin arkasında kal, bacak kürelerinin dışına çık
      for (let j = C * 3; j < N * 3; j += 3) {
        for (let q = 0; q < S * 4; q += 4) { const x = X[j] - Q[q], y = X[j + 1] - Q[q + 1], z = X[j + 2] - Q[q + 2], d2 = x * x + y * y + z * z, w = Q[q + 3]; if (d2 < w * w) { const f = w / (Math.sqrt(d2) || 1e-6); X[j] = Q[q] + x * f; X[j + 1] = Q[q + 1] + y * f; X[j + 2] = Q[q + 2] + z * f; } }
        const dx = X[j] - hx, dz = X[j + 2] - hz, s = (dx * e[8] + dz * e[10]) * i2 + o.back; // öne geçme
        if (s > 0 && !cm.fall) { X[j] -= e[8] * s; X[j + 2] -= e[10] * s; }
        const floor = ride ? hy + sc * sag(-(dx * e[8] + dz * e[10]) * i2) - max(0, abs((dx * e[0] + dz * e[2]) / sc) - 0.3) * 1.6 : e[13] + 0.04; if (X[j + 1] < floor) X[j + 1] = floor; if (X[j + 1] > topY) { X[j + 1] = topY; O[j + 1] = topY; }
      }
    }
  };
  cm.cape = { mesh, update(dt) {
    mesh.visible = !cm.hideCape; if (!mesh.visible) return;
    cm.root.updateWorldMatrix(true, true); const sc = _a.setFromMatrixScale(cm.root.matrixWorld).x || 1; pinTo(4);
    // Kumaş gövdeyle birlikte taşınır: savrulma yolun yalnız bir bölümünden doğar (koşuda ve atılışta direk gibi dikilmez)
    if (live) { const k = 0.7, dx = (_v.x - last.x) * k, dy = (_v.y - last.y) * k, dz = (_v.z - last.z) * k; if (hypot(dx, dy, dz) < 2) for (let j = C * 3; j < N * 3; j += 3) { X[j] += dx; O[j] += dx; X[j + 1] += dy; O[j + 1] += dy; X[j + 2] += dz; O[j + 2] += dz; } }
    last.copy(_v);
    if (!live || dt > 0.25 || hypot(_v.x - X[12], _v.y - X[13], _v.z - X[14]) > 2.5) settle();
    for (const s of solids) { s[0].getWorldPosition(s[2]); if (s[0] === chest) s[2].addScaledVector(_b.setFromMatrixPosition(chest.matrixWorld).sub(_a.setFromMatrixPosition(hips.matrixWorld)), 0.5); }
    solids.forEach(([, r, p], i) => { Q[i * 4] = p.x; Q[i * 4 + 1] = p.y; Q[i * 4 + 2] = p.z; Q[i * 4 + 3] = r * sc; });
    pinTo(4); topY = _v.y + 0.06 * sc;
    acc = min(acc + dt, STEP * 3); const n = Math.floor(acc / STEP); for (let i = 0; i < n; i++) step(1 / (n - i), sc, !!cm.pose); acc -= n * STEP;
    _i.copy(cm.root.matrixWorld).invert(); const e = _i.elements, A = P.array;
    for (let j = 0; j < N * 3; j += 3) { const x = X[j], y = X[j + 1], z = X[j + 2]; L3[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; L3[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; L3[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
    for (let r = 0; r < R; r++) for (let c = 0; c < FC; c++) { // önce enine, sonra boyuna ara nokta
      const k = c * 8, o = (r * FC + c) * 3; let x = 0, y = 0, z = 0; for (let a = 0; a < 4; a++) { const w = W1[k + a], j = (r * C + I1[k + a]) * 3; x += w * L3[j]; y += w * L3[j + 1]; z += w * L3[j + 2]; } H3[o] = x; H3[o + 1] = y; H3[o + 2] = z;
    }
    for (let r = 0; r < FR; r++) {
      const k = r * FC * 8 + 4, w0 = W1[k], w1 = W1[k + 1], w2 = W1[k + 2], w3 = W1[k + 3], j0 = (I1[k] / C) * FC * 3, j1 = (I1[k + 1] / C) * FC * 3, j2 = (I1[k + 2] / C) * FC * 3, j3 = (I1[k + 3] / C) * FC * 3, o = r * FC * 3;
      for (let i = 0; i < FC * 3; i++) F0[o + i] = w0 * H3[j0 + i] + w1 * H3[j1 + i] + w2 * H3[j2 + i] + w3 * H3[j3 + i];
    }
    for (let r = 0; r < FR; r++) for (let c = 0; c < FC; c++) {
      const i = (r * FC + c) * 3; if (r < 2) { const q = 2 - r; A[i] = F0[i] * (1 - 0.03 * q); A[i + 1] = F0[i + 1] + (r ? 0.012 : 0.004); A[i + 2] = F0[i + 2] + 0.032 * q * q * 0.75; continue; }
      const a = (r * FC + max(0, c - 1)) * 3, b = (r * FC + min(FC - 1, c + 1)) * 3, t = i - FC * 3, d = r < FR - 1 ? i + FC * 3 : i, ux = F0[b] - F0[a], uy = F0[b + 1] - F0[a + 1], uz = F0[b + 2] - F0[a + 2], vx = F0[d] - F0[t], vy = F0[d + 1] - F0[t + 1], vz = F0[d + 2] - F0[t + 2];
      let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const q = kat[i / 3] / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); A[i] = F0[i] + nx * q; A[i + 1] = F0[i + 1] + ny * q; A[i + 2] = F0[i + 2] + nz * q;
    }
    P.needsUpdate = true; shade();
  } };
}
