import { MeshoptSimplifier as S } from 'three/addons/libs/meshopt_simplifier.module.js';

export { S };

/**
 * Üçgen listesini sadeleştirir. `kind`: 'shadow' (yalnız biçim) ya da 'near' (biçim + yüzey yönü, renk ve kaplama).
 * Gölgede 'Permissive': birbirine değen kumaş, zırh ve kürk katları kilitlenmeden sadeleşir (gölgede kaplama dikişi görünmez).
 * `err` izin verilen sapma (geometri biriminde). Kazanç azsa null döner. Hem ayrı iş parçacığında hem ana parçacıkta çalışır.
 */
export function simplify({ pos, att, tol, index, err, kind, flags = [] }) {
  const ext = S.getScale(pos, 3) || 1, e = err / ext, start = index.length;
  let ix = index;
  if (kind === 'shadow') { const R = S.generatePositionRemap(pos, 3); ix = ix.map((i) => R[i]); ix = S.simplify(ix, pos, 3, 0, e, ['Prune', 'Permissive', ...flags])[0]; }
  else { ix = att ? S.simplifyWithAttributes(ix, pos, 3, att, tol.length, tol.map((t) => e / t), null, 0, e, ['Prune', ...flags])[0] : S.simplify(ix, pos, 3, 0, e, ['Prune', ...flags])[0]; }
  if (ix.length > start * (kind === 'shadow' ? 0.72 : 0.86) || (!ix.length && kind !== 'shadow')) return null;
  return pos.length / 3 > 65535 ? ix : Uint16Array.from(ix);
}
