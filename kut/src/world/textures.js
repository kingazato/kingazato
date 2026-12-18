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

/** Zemin için ayrıntı dokusu ve normal haritası (çim/toprak pürüzü). */
export function makeGroundTextures(anisotropy = 8) {
  const S = 256;
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let v = 0, amp = 0.5, norm = 0;
    for (const P of [8, 16, 32, 64]) {
      v += amp * tileNoise((i / S) * P, (j / S) * P, P, P * 7);
      norm += amp; amp *= 0.55;
    }
    h[j * S + i] = v / norm;
  }
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const cc = mk(), cn = mk();
  const ci = cc.getContext('2d').createImageData(S, S), ni = cn.getContext('2d').createImageData(S, S);
  const at = (i, j) => h[((j + S) % S) * S + ((i + S) % S)];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = (j * S + i) * 4;
    const v = at(i, j);
    const speck = hash(i, j, 99) > 0.93 ? 0.12 : 0;
    const g = Math.max(0, Math.min(1, 0.72 + (v - 0.5) * 0.7 + speck));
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
