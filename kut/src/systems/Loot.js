import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt } from '../world/Terrain.js';
import { makeItem, rollRarity, RARITY } from '../data/items.js';

// Düşman türüne göre ganimet: akçe aralığı, eşya olasılığı, eşya sayısı, en düşük nadirlik
const TABLE = {
  abasi: { gold: [4, 9], chance: 0.4, n: 1 },
  albasti: { gold: [5, 11], chance: 0.5, n: 1 },
  boru: { gold: [3, 7], chance: 0.3, n: 1 },
  suvari: { gold: [12, 24], chance: 0.5, n: 1 },
  okcu: { gold: [8, 15], chance: 0.55, n: 1 },
  karakus: { gold: [5, 10], chance: 0.4, n: 1 },
  karakam: { gold: [9, 16], chance: 0.6, n: 1 },
  nobetci: { gold: [10, 18], chance: 0.65, n: 1 },
  gulyabani: { gold: [125, 170], chance: 1, n: 3, min: 'rare' }, // V23 Bölüm II bossları
  sahmeran: { gold: [170, 230], chance: 1, n: 4, min: 'rare' },
  tepegoz: { gold: [90, 140], chance: 1, n: 3, min: 'rare' },
  karatug: { gold: [20, 35], chance: 1, n: 1 }, // Bölüm IV
  komurhan: { gold: [180, 240], chance: 1, n: 3, min: 'rare' },
  temirhan: { gold: [190, 250], chance: 1, n: 3, min: 'rare' },
  ucarhan: { gold: [200, 260], chance: 1, n: 3, min: 'rare' },
  karashan: { gold: [300, 400], chance: 1, n: 5, min: 'rare' },
};
const LUCK = { kolay: 0, normal: 0.15, zor: 0.35, efsane: 0.5 };

const beamGeo = new THREE.CylinderGeometry(0.08, 0.2, 3.2, 8, 1, true);
beamGeo.translate(0, 1.6, 0);
const gemGeo = new THREE.OctahedronGeometry(0.22, 0);
const coinGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.03, 12);
const coinMat = new THREE.MeshStandardMaterial({ color: '#e8b830', metalness: 0.9, roughness: 0.3, emissive: '#5a3a00', emissiveIntensity: 0.6 });

/** Yere düşen eşya ve akçeler: üstünden geçince (ya da yakınından) toplanır. */
// Ganimet görünüşleri ortaktır: her eşya için yeni malzeme kurmak ekran kartında birikiyordu
const LOOKS = {}, potGeo = new THREE.SphereGeometry(0.16, 10, 8), potMat = new THREE.MeshStandardMaterial({ color: '#f3ead2', emissive: '#a08a50', emissiveIntensity: 0.6 });
function lookOf(color) {
  if (LOOKS[color]) return LOOKS[color];
  const gem = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.3 });
  const beam = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true });
  beam.color.multiplyScalar(1.6);
  return (LOOKS[color] = { gem, beam });
}
let pile = null;
function coinPile() {
  if (pile) return pile;
  const o = new THREE.Object3D(), at = [[0.09, -0.11, 0.2, 0.4], [-0.12, 0.05, 0.35, 1.7], [0.04, 0.12, 0.1, 2.4], [-0.03, -0.04, 0.28, 0.9]];
  return (pile = mergeGeometries(at.map(([x, z, tilt, turn], i) => { o.position.set(x, 0.05 + i * 0.035, z); o.rotation.set(tilt, turn, tilt * 0.6); o.updateMatrix(); return coinGeo.clone().applyMatrix4(o.matrix); })));
}

export class Loot {
  constructor(game) {
    this.game = game;
    this.drops = [];
  }

  /** Ölen düşmanın ganimetini yere saçar. */
  roll(e) {
    const g = this.game, T = TABLE[e.type] || TABLE.abasi, P = g.player;
    const lvl = P.level + (e.def.boss ? 1 : 0);
    const luck = LUCK[g.diffId] ?? 0.15;
    const spot = (i, n) => {
      const a = (i / Math.max(1, n)) * Math.PI * 2 + Math.random(), r = 0.6 + Math.random() * (e.def.boss ? 2.5 : 1);
      return new THREE.Vector3(e.pos.x + Math.cos(a) * r, 0, e.pos.z + Math.sin(a) * r);
    };
    const gold = Math.round((T.gold[0] + Math.random() * (T.gold[1] - T.gold[0])) * (1 + 0.15 * (lvl - 1)) * (1 + luck) * (e.def.boss ? 1 : g.threat?.gain || 1));
    this.drop(spot(0, 1), { gold });
    for (let i = 0; i < T.n; i++) {
      if (Math.random() > T.chance) continue;
      this.drop(spot(i + 1, T.n + 1), { item: makeItem(lvl, rollRarity(T.min || 'common', luck), P.cls) });
    }
    if (Math.random() < 0.08 && P.potions < P.maxPotions) this.drop(spot(5, 6), { potion: 1 });
  }

  /** Görev ödülü: oyuncunun önüne belirtilen nadirlikte bir eşya bırakır. */
  grant(rarity = 'rare') {
    const P = this.game.player;
    const pos = new THREE.Vector3(P.pos.x + Math.sin(P.facing) * 1.4, 0, P.pos.z + Math.cos(P.facing) * 1.4);
    this.drop(pos, { item: makeItem(P.level + 1, rarity, P.cls) });
  }

  drop(pos, what) {
    const g = this.game;
    pos.y = heightAt(pos.x, pos.z);
    const grp = new THREE.Group();
    grp.position.copy(pos);
    let color = '#ffd34a';
    if (what.item) {
      color = RARITY[what.item.rarity].color;
      const look = lookOf(color), gem = new THREE.Mesh(gemGeo, look.gem);
      gem.position.y = 0.45;
      grp.add(gem);
      grp.userData.spin = gem;
      if (what.item.rarity !== 'common') {
        grp.add(new THREE.Mesh(beamGeo, look.beam));
      }
    } else if (what.potion) {
      const m = new THREE.Mesh(potGeo, potMat);
      m.position.y = 0.3;
      grp.add(m);
      grp.userData.spin = m;
    } else {
      const c = new THREE.Mesh(coinPile(), coinMat); // dört akçe tek çizimde
      c.rotation.y = Math.random() * 6.28;
      grp.add(c);
    }
    g.scene.add(grp);
    // Düşerken küçük bir sıçrama
    this.drops.push({ grp, what, t: 0, life: 150, base: pos.y, color, full: false });
    // Yer kalabalıklaşınca en eski akçeler kahramana uçar (her biri ayrı çizimdir)
    if (this.drops.length > 24) { const old = this.drops.find((d) => d.what.gold && !d.pull && d.t > 1); if (old) old.pull = true; }
  }

  /** Yerdeki bütün ganimet kahramana uçar (meydanda dalga bitince). */
  gather() { for (const d of this.drops) if (!d.full) d.pull = true; }

  update(dt) {
    const g = this.game, P = g.player;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.t += dt;
      const p = d.grp.position;
      const hop = d.t < 0.45 ? Math.sin((d.t / 0.45) * Math.PI) * 0.9 : 0;
      if (d.grp.userData.spin) { d.grp.userData.spin.rotation.y += dt * 2; d.grp.userData.spin.position.y = 0.45 + Math.sin(d.t * 3) * 0.08; }
      const dx = P.pos.x - p.x, dz = P.pos.z - p.z, dist = Math.hypot(dx, dz);
      // Yakındaysa oyuncuya doğru süzülür (telefonda tam üstüne basmak gerekmesin)
      if (!P.dead && d.t > 0.5 && (dist < 3.2 || d.pull) && !d.full) {
        const k = Math.min(1, dt * (dist < 3.2 ? 7 : 4));
        p.x += dx * k; p.z += dz * k;
      }
      p.y = heightAt(p.x, p.z) + hop;
      if (!P.dead && d.t > 0.5 && dist < 0.9 && !d.full) {
        if (this.take(d)) { g.scene.remove(d.grp); this.drops.splice(i, 1); continue; }
      }
      if (d.full && dist > 4) d.full = false;
      if (d.t > d.life) { g.scene.remove(d.grp); this.drops.splice(i, 1); }
    }
  }

  take(d) {
    const g = this.game, P = g.player, w = d.what;
    if (w.gold) {
      P.gold += w.gold;
      g.sfx.coin?.();
      g.ui.damageNumber(P.pos.clone().setY(P.pos.y + 2.4), `+${w.gold} akçe`, 'gold');
      return true;
    }
    if (w.potion) {
      P.potions = Math.min(P.maxPotions, P.potions + 1);
      g.sfx.drink();
      g.ui.toast('Kımız tulumu buldun', 'quest', 1.5);
      return true;
    }
    if (!P.addItem(w.item)) {
      d.full = true; d.pull = false;
      g.ui.toast('Çantan dolu — Çanta\'dan eşya sat', 'warn', 2);
      return false;
    }
    const R = RARITY[w.item.rarity];
    g.sfx.loot?.(w.item.rarity);
    g.ui.lootToast?.(w.item);
    if (w.item.rarity === 'epic' || w.item.rarity === 'legend') g.ui.banner(R.name + ' eşya!', w.item.name);
    if (w.item.rarity !== 'common') g.saveSoon(); // önemli eşya: ani kapanmada kaybolmasın
    return true;
  }

  clear() {
    for (const d of this.drops) this.game.scene.remove(d.grp);
    this.drops.length = 0;
  }
}
