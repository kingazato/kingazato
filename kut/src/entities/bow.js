import * as THREE from 'three';
import { Forge } from '../world/forge.js';

/** Adım 31: Kara Okçu'nun kompozit yayı. Kiriş ve ok gerçekten sağ elle geriye çekilir, bırakınca düzleşir. */
let geo = null;
const TIP = [-0.1, 0.62];
export function bowGeo() {
  if (geo) return geo;
  const stave = new Forge(), arrow = new Forge(), { abs, sin, cos, PI, min } = Math;
  stave.m = 0.1;
  const P = [[TIP[0], -TIP[1], 0], [-0.045, -0.56, 0], [0.055, -0.38, 0], [0.05, -0.16, 0], [0.012, 0, 0], [0.05, 0.16, 0], [0.055, 0.38, 0], [-0.045, 0.56, 0], [TIP[0], TIP[1], 0]];
  stave.tube(0x3b2216, P, (t) => 0.021 - 0.012 * abs(t * 2 - 1) ** 2, 10, 44);
  for (const s of [-1, 1]) {
    stave.tube(0xc2b088, [[0.075, s * 0.4, 0], [0.073, s * 0.24, 0], [0.045, s * 0.09, 0]], 0.012, 7, 10);
    stave.m = 0.65; for (const y of [0.075, 0.45]) stave.ring(0xb07a34, s * y, 0.024, 0.024, y < 0.1 ? 0.02 : 0.03, 0.006, 0, 10);
    stave.m = 0.1; stave.tube(0xd8c9a2, [[-0.07, s * 0.585, 0], [TIP[0], s * TIP[1], 0], [-0.125, s * 0.66, 0]], (t) => 0.012 * (1 - t) + 0.003, 7, 7);
  }
  stave.tube(0x7a1d1d, [[0.02, -0.065, 0], [0.012, 0, 0], [0.02, 0.065, 0]], 0.024, 10, 6);
  arrow.m = 0.05; arrow.tube(0xa87c4c, [[0, 0, 0], [0.4, 0, 0], [0.78, 0, 0]], 0.007, 6, 4);
  arrow.m = 0.75; arrow.tube(0xb7bcc4, [[0.76, 0, 0], [0.8, 0, 0], [0.9, 0, 0]], (t) => 0.018 * (1 - t) + 0.001, 4, 4);
  arrow.m = 0.02;
  for (let k = 0; k < 3; k++) arrow.patch(0x8a1f1a, 2, 3, (u, v) => { const a = k * 2.1, w = 0.03 * u * sin(PI * min(1, v + 0.2)); return [0.03 + 0.14 * v, w * cos(a), w * sin(a), 0.85]; });
  const str = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 4, 1, true); str.translate(0, 0.5, 0);
  return (geo = { stave: stave.geo(), arrow: arrow.geo(), str });
}
