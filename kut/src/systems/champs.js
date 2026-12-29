import * as THREE from 'three';

/**
 * Gök önderlerinin canlılığı (V57.1): modelleri kendilerinindir (entities/skyFoes.js), burada yalnız dövüşün gidişine bağlı
 * değişimler olur. Pas Bey'in zırhı çekiç vurdukça kat kat kopar, dişlisi döner, bacaları tüter; Buz Karası'nın buzu ocak
 * dolunca erir; ışıkları nefes gibi atar, güçleri kırıkken söner.
 *  rim: kenar ışığı (karanlık gökte siluet seçilsin) · glow: kendi ışığı
 */
const LOOK = {
  yigit: { rim: [0.46, 0.15, 0.08], glow: 1.1 }, barbar: { rim: [0.05, 0.13, 0.22], glow: 0.8 }, suikast: { rim: [0.26, 0.18, 0.62], glow: 1.15 },
  saman: { rim: [0.06, 0.34, 0.32], glow: 1.1 }, ayca: { rim: [0.34, 0.06, 0.09], glow: 1 }, demir: { rim: [0.42, 0.22, 0.1], glow: 1.1 },
};
const W = new THREE.Vector3(), { sin } = Math;

export function dress(c, id) {
  const S = LOOK[id], out = { on: false, tick() {}, off() {} }; if (!S) return out; let cm = null, N = {}, t = 0, sm = 0;
  const at = (o, y = 0) => { o.geometry.computeBoundingSphere?.(); return c.pos.clone().setY(c.pos.y + y * c.scale); };
  out.tick = (B, burst) => {
    if (!out.on) {
      if (!c.cm) return; out.on = true; cm = c.cm; cm.root.traverse((o) => { if (o.name && !(o.name in N)) N[o.name] = o; }); cm.bossRim?.value.setRGB(...S.rim); return;
    }
    const now = c.game.time, dt = Math.min(0.1, now - (t || now)); t = now;
    const weak = B.thaw > 0 || (id === 'demir' && B.open > 0) || c.lit; if (cm.bossGlow) cm.bossGlow.value += (S.glow * (weak ? 0.45 : 1) * (0.92 + 0.12 * sin(now * 2.6)) - cm.bossGlow.value) * Math.min(1, dt * 6);
    if (c.dead) { if (cm.bossGlow) cm.bossGlow.value *= Math.max(0, 1 - dt * 3); return; }
    if (id === 'demir') {
      if (N.Disli) N.Disli.rotateZ(dt * (weak ? 0.4 : 2.2 + 1.4 * (B.hits || 0)));
      [N.Kat1, N.Kat2, N.Kat3].forEach((m, i) => { if (m?.visible && (B.hits || 0) > i) { m.visible = false; const p = at(m, [1.62, 1.35, 1.05][i]); burst(p, '#ffb070', 30, 0.7, 6.5); burst(p, '#8a4a22', 22, 0.6, 4); } });
      if ((sm -= dt) <= 0) { sm = 0.22; for (const s of [-1, 1]) { const f = c.facing; W.set(c.pos.x + Math.cos(f) * 0.26 * s * c.scale - sin(f) * 0.3 * c.scale, c.pos.y + 2.16 * c.scale, c.pos.z - sin(f) * 0.26 * s * c.scale - Math.cos(f) * 0.3 * c.scale); burst(W, B.hits > 1 ? '#ff9a4a' : '#3a302a', 1, 0.08, 0.35); } }
    }
    if (N.Buz) { const melt = B.thaw > 0; if (melt === N.Buz.visible) { N.Buz.visible = !melt; burst(at(N.Buz, 1.5), '#d8f4ff', melt ? 40 : 14, 0.9, melt ? 6 : 2.4); } }
    if ((id === 'barbar' || id === 'suikast' || id === 'saman') && (sm -= dt) <= 0) { sm = 0.34; const f = c.facing, k = id === 'suikast' ? 0 : 0.5; W.set(c.pos.x + sin(f) * k * c.scale + (Math.random() - 0.5) * 0.7, c.pos.y + (id === 'suikast' ? 0.4 : id === 'saman' ? 1.5 : 1.72) * c.scale, c.pos.z + Math.cos(f) * k * c.scale + (Math.random() - 0.5) * 0.7); burst(W, { barbar: '#cfeeff', suikast: '#4a34a0', saman: '#4fe8d0' }[id], 1, 0.15, 0.5); }
  };
  out.off = () => { for (const k of ['Kat1', 'Kat2', 'Kat3', 'Buz']) if (N[k]) N[k].visible = true; N = {}; cm = null; };
  return out;
}
