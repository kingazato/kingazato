import * as THREE from 'three';
import { heightAt, WORLD } from './Terrain.js';

// Döşenebilir (kenarları birleşen) değer gürültüsü
function hash(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function tileNoise(x, y, P, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const m = (v) => ((v % P) + P) % P;
  const a = hash(m(ix), m(iy), seed), b = hash(m(ix + 1), m(iy), seed);
  const c = hash(m(ix), m(iy + 1), seed), d = hash(m(ix + 1), m(iy + 1), seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/** Zemin için ayrıntı dokusu ve normal haritası (çim/toprak pürüzü, ince ot çizgileri). */
export function makeGroundTextures(anisotropy = 8) {
  const S = 512;
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let v = 0, amp = 0.5, norm = 0;
    for (const P of [6, 12, 24, 48, 96, 192]) {
      v += amp * tileNoise((i / S) * P, (j / S) * P, P, P * 7);
      norm += amp; amp *= 0.55;
    }
    h[j * S + i] = v / norm + 0.019 * (hash(i, j, 21) - 0.5);
  }
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const cc = mk(), cn = mk();
  const ci = cc.getContext('2d').createImageData(S, S), ni = cn.getContext('2d').createImageData(S, S);
  const at = (i, j) => h[((j + S) % S) * S + ((i + S) % S)];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = (j * S + i) * 4;
    const v = at(i, j);
    const speck = hash(i, j, 99) > 0.953 ? 0.14 : 0;
    const g = Math.max(0, Math.min(1, 0.76 + (v - 0.5) * 0.66 + speck));
    ci.data[k] = ci.data[k + 1] = ci.data[k + 2] = g * 255;
    ci.data[k + 3] = 255;
    const dx = (at(i - 1, j) - at(i + 1, j)) * 6, dy = (at(i, j - 1) - at(i, j + 1)) * 6;
    const l = Math.hypot(dx, dy, 1);
    ni.data[k] = (dx / l * 0.5 + 0.5) * 255;
    ni.data[k + 1] = (dy / l * 0.5 + 0.5) * 255;
    ni.data[k + 2] = (1 / l * 0.5 + 0.5) * 255;
    ni.data[k + 3] = 255;
  }
  cc.getContext('2d').putImageData(ci, 0, 0);
  // Açık ve koyu ince çizgiler: tek tek ot sapı ve kuru dal izlenimi
  const cx = cc.getContext('2d');
  for (let e = 0; e < 12500; e++) {
    const x = hash(e, 6, 41) * S, y = hash(13, e, 37) * S, len = hash(e, 1, 53) * 10 + 2;
    cx.strokeStyle = e % 2 ? 'rgba(240,239,213,.33)' : 'rgba(47,42,33,.24)';
    cx.lineWidth = hash(e, 1, 8) * 1.7 + 0.45;
    cx.beginPath();
    cx.moveTo(x, y);
    cx.lineTo(x + len * Math.sin(e), y + len * Math.cos(e));
    cx.stroke();
  }
  // V23: dağınık küçük çakıllar (koyu gölge, açık gövde, parlak üst)
  for (let e = 0; e < 510; e++) {
    const x = 7 + hash(e, 42, 36) * (S - 14), y = 7 + hash(e, 51, 82) * (S - 14);
    const r = 0.55 + 4.6 * hash(e, 11, 7) ** 4, rot = hash(e, 74, 12) * Math.PI;
    for (let k = 0; k < 3; k++) {
      cx.beginPath();
      cx.ellipse(x + (1 - k) * r * 0.22, y + (1 - k) * r * 0.29, r * (1.16 - k * 0.19), r * (0.74 - k * 0.135), rot, 0, Math.PI * 2);
      cx.fillStyle = ['rgba(44,34,28,.58)', 'rgba(179,155,127,.69)', 'rgba(246,232,206,.72)'][k];
      cx.fill();
    }
  }
  cn.getContext('2d').putImageData(ni, 0, 0);
  const setup = (t, srgb) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(WORLD.size / 3.5, WORLD.size / 3.5);
    t.anisotropy = anisotropy;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: setup(new THREE.CanvasTexture(cc), true), normalMap: setup(new THREE.CanvasTexture(cn), false) };
}

/** Su gölgelendiricisi için yükseklik haritası (derinlik ve köpük hesabı). */
export function makeHeightTexture(S = 256) {
  const data = new Uint8Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = ((i + 0.5) / S - 0.5) * WORLD.size, z = ((j + 0.5) / S - 0.5) * WORLD.size;
    data[j * S + i] = Math.max(0, Math.min(255, ((heightAt(x, z) + 10) / 20) * 255));
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RedFormat, THREE.UnsignedByteType);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/**
 * Kabartı haritası (512², 1 m/örnek): r: arazi + ağaç tepesi yüksekliği ((h+10)/70), g: ağaç mı.
 * Arazinin hazır yükseklik ızgarasından okunur (gürültü yeniden hesaplanmaz).
 */
export function makeReliefTexture({ H, N }, trees, S = 512) {
  const A = new Float32Array(S * S), G = new Uint8Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = ((i + 0.5) / S) * (N - 1), y = ((j + 0.5) / S) * (N - 1), a = Math.min(N - 2, x | 0), b = Math.min(N - 2, y | 0), u = x - a, v = y - b, k = b * N + a;
    A[j * S + i] = (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v;
  }
  const TOP = { pine: [7.2, 1.9], spruce: [8, 2], broad: [5.4, 2.7], birch: [6.2, 1.9], poplar: [8, 1.5], dead: [3.6, 1] };
  for (const { x, z, s, type } of trees) {
    const [h, r] = (TOP[type] || [6, 2]).map((q) => q * s), cx = (x / WORLD.size + 0.5) * S - 0.5, cy = (z / WORLD.size + 0.5) * S - 0.5, R = (r / WORLD.size) * S + 0.5, base = A[Math.round(cy) * S + Math.round(cx)];
    for (let j = Math.floor(cy - R); j <= cy + R; j++) for (let i = Math.floor(cx - R); i <= cx + R; i++) {
      const d = Math.hypot(i - cx, j - cy) / R; if (d > 1 || i < 0 || j < 0 || i >= S || j >= S) continue;
      const y = base + h * (type === 'pine' || type === 'spruce' ? 1 - 0.7 * d : 0.72 + 0.28 * Math.sqrt(1 - d * d)); if (y > A[j * S + i]) { A[j * S + i] = y; G[j * S + i] = 255; }
    }
  }
  const D = new Uint8Array(S * S * 2); for (let k = 0; k < S * S; k++) { D[k * 2] = Math.max(0, Math.min(255, ((A[k] + 10) / 70) * 255)); D[k * 2 + 1] = G[k]; }
  const t = new THREE.DataTexture(D, S, S, THREE.RGFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

/** Döşenebilir dalga eğimi dokusu (rg): sivri sırtlı küçük dalgalar. */
export function makeWaveTexture(S = 256) {
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let v = 0, a = 1; for (const P of [5, 9, 17, 34]) { const n = tileNoise((i / S) * P, (j / S) * P, P, P * 3 + 1); v += a * (1 - Math.abs(n * 2 - 1)) ** 1.6; a *= 0.48; } h[j * S + i] = v;
  }
  const D = new Uint8Array(S * S * 4), at = (i, j) => h[((j + S) % S) * S + ((i + S) % S)], c = (v) => Math.max(0, Math.min(255, 128 + v * 900));
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4; D[k] = c(at(i - 1, j) - at(i + 1, j)); D[k + 1] = c(at(i, j - 1) - at(i, j + 1)); D[k + 2] = 255; D[k + 3] = 255; }
  const t = new THREE.DataTexture(D, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

let bark = null;
/** Ağaç kabuğu: boyuna çatlaklı plakalar (renk + normal), iki yönde döşenir. */
export function barkTextures(rep = 1) {
  if (rep !== 1) { const o = {}; for (const [k, t] of Object.entries(barkTextures())) { o[k] = t.clone(); o[k].repeat.set(rep, rep); o[k].needsUpdate = true; } return o; }
  if (bark) return bark;
  const S = 256, h = new Float32Array(S * S), wrap = (d, P) => d - P * Math.round(d / P), PX = 7, PY = 3, cells = [];
  for (let j = 0; j < PY; j++) for (let i = 0; i < PX; i++) cells.push([i + 0.15 + 0.7 * hash(i, j, 5), j + (i % 2) * 0.5 + 0.1 + 0.8 * hash(i, j, 9), hash(i, j, 17)]);
  const cv = document.createElement('canvas'), cn = document.createElement('canvas'); cv.width = cv.height = cn.width = cn.height = S;
  const g = cv.getContext('2d'), gn = cn.getContext('2d'), I = g.createImageData(S, S), M = gn.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const wob = tileNoise((i / S) * 8, (j / S) * 8, 8, 71) - 0.5, fine = tileNoise((i / S) * 64, (j / S) * 16, 16, 73) - 0.5, x = (i / S) * PX + wob * 0.9, y = (j / S) * PY + wob * 0.35; let a = 9, b = 9, id = 0;
    for (const [cx, cy, r] of cells) { const d = Math.hypot(wrap(x - cx, PX), wrap(y - cy, PY) * 1.05); if (d < a) { b = a; a = d; id = r; } else if (d < b) b = d; }
    const e = Math.min(1, (b - a) * 3.4), v = e * (0.72 + 0.2 * id) + fine * 0.3; h[j * S + i] = v;
    const k = (j * S + i) * 4, t = Math.max(0.2, Math.min(1, 0.36 + v * 0.66)); I.data[k] = 255 * t; I.data[k + 1] = 255 * t * (0.97 + 0.03 * id); I.data[k + 2] = 255 * t * (0.93 + 0.07 * id); I.data[k + 3] = 255;
  }
  const at = (i, j) => h[((j + S) % S) * S + ((i + S) % S)];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4, dx = (at(i - 1, j) - at(i + 1, j)) * 2.4, dy = (at(i, j + 1) - at(i, j - 1)) * 2.4, l = Math.hypot(dx, dy, 1); M.data[k] = (dx / l * 0.5 + 0.5) * 255; M.data[k + 1] = (-dy / l * 0.5 + 0.5) * 255; M.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; M.data[k + 3] = 255; }
  g.putImageData(I, 0, 0); gn.putImageData(M, 0, 0);
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return (bark = { map: mk(cv, true), normalMap: mk(cn, false) });
}
