import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { softBeam } from '../world/beam.js';

/**
 * Saha görevlerinin ortak işleri (yan görevler: Trials.js, Bölüm IV: Sons.js): görev yerinin yapıları, düşmanları,
 * ışık sütunu ve "halkada bekle" ölçüsü. Nesneler yalnız görev sürerken sahnede durur.
 */
const M = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, ...o });

export class Field {
  constructor(game, color = 0xffd36a) {
    this.game = game;
    this.site = {}; // görev → { root, t, ... }
    this.foes = {}; // görev → düşmanlar
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 46, 14, 1, true).translate(0, 23, 0), softBeam(M({ color, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true })));
    // Bekleme halkası: dış çember sabit, iç yuvarlak doldukça büyür
    this.ring = new THREE.Group();
    this.ring.add(new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 40).rotateX(-Math.PI / 2), M({ color: 0xffe2a0, opacity: 0.75 })), new THREE.Mesh(new THREE.CircleGeometry(0.94, 32).rotateX(-Math.PI / 2), M({ color: 0xffd36a, opacity: 0.28 })));
    for (const o of [this.beam, this.ring]) { o.visible = false; o.frustumCulled = false; game.scene.add(o); }
  }
  /** Noktanın yakınında açık bir yer. */
  clear(x, z, r) { return this.game.side.saga.clear(x, z, r); }

  /** Görevin sahadaki her şeyini kaldırır. */
  drop(id) {
    const S = this.site[id];
    if (S) { for (const c of S.walls || []) this.game.world.removeCollider(c); S.root.removeFromParent(); S.root.traverse((o) => { if (o.isMesh && o.userData.own) o.geometry.dispose(); }); delete this.site[id]; }
    this.clearFoes(id);
  }
  clearFoes(id) {
    for (const e of this.foes[id] || []) if (!e.dead) {
      if (e.def.boss) this.game.bossFight.resetBoss(e);
      e.dead = true; e.hp = 0; e.mesh.visible = false; e.stateT = 99; e.respawnT = Infinity; if (e.ring) e.ring.visible = false; if (e.aim) e.aim.visible = false;
    }
    this.foes[id] = [];
  }
  left(id) { let n = 0; for (const e of this.foes[id] || []) if (!e.dead) n++; return n; }

  /** Oyuncudan uzakta, merkezin çevresinde düşmanlar; doğanları döndürür. */
  spawn(id, c, types, { r = 11, chase = false, a0 = Math.random() * 6.28, arc = 6.28, min = 11 } = {}) {
    const g = this.game, L = (this.foes[id] ??= []);
    return types.map((t, i) => {
      const a = a0 + (i / types.length) * arc, q = this.clear(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, 1.2), p = this.dry(g.safeSpot(q.x, q.z, min), c, r), e = g.pool.take(t, p.x, p.z);
      e.summoned = true; e.saga = true; e.respawnT = Infinity;
      e.home.set(c.x, heightAt(c.x, c.z), c.z); e.pos.set(p.x, heightAt(p.x, p.z), p.z); e.mesh.position.copy(e.pos);
      g.enemies.push(e); L.push(e);
      if (chase) e.aggro();
      g.particles.burst(e.pos.clone().setY(e.pos.y + 0.6), { count: 14, color: '#3a3040', speed: 3, up: 2, size: 0.2, life: 0.8, spread: 1 });
      return e;
    });
  }
  /** Doğan düşman suyun ya da kayanın içinde kalmasın: basılmaz yere denk geldiyse çevredeki en yakın basılır yere alınır. */
  dry(p, c, r) {
    const w = this.game.world, alt = !!this.game.lower?.on, yol = (x, z) => { if (alt) for (let k = 1; k < 9; k++) if (!w.canWalk(c.x + ((x - c.x) * k) / 9, c.z + ((z - c.z) * k) / 9)) return false; return w.canWalk(x, z); }; // alt bozkırda gölün öte yakasında da doğmaz: düşman dümdüz gelir
    if (yol(p.x, p.z)) return p; let best = null, bd = 1e9;
    for (const k of [1, 0.7, 0.45, 1.35]) for (let i = 0; i < 16; i++) { const a = i * 0.3927, x = c.x + Math.sin(a) * r * k, z = c.z + Math.cos(a) * r * k, d = Math.hypot(x - p.x, z - p.z); if (d < bd && yol(x, z) && w.isClear(x, z, 1)) { bd = d; best = { x, z }; } }
    return best || (w.canWalk(p.x, p.z) ? p : { x: c.x, z: c.z });
  }
  /** Seviyeye uygun düşman türleri. */
  types(n) { const L = this.game.player.level, pool = L >= 9 ? ['nobetci', 'golge', 'abasi', 'okcu', 'boru'] : L >= 6 ? ['abasi', 'okcu', 'boru', 'albasti'] : ['abasi', 'boru', 'abasi']; return Array.from({ length: n }, (_, i) => pool[i % pool.length]); }

  /** (p) çevresinde r içinde t saniye bekleme: true dönerse doldu. Halka ilerlemeyi gösterir. */
  hold(key, p, r, t, dt) {
    const P = this.game.player, inside = !P.dead && !P.riding && (P.pos.x - p.x) ** 2 + (P.pos.z - p.z) ** 2 < r * r;
    if (this.block === key) { if (inside) return false; this.block = null; } // yanlış taş: halkadan çıkmadan yeniden sayılmaz
    if (this.hk !== key) { if (!inside) return false; this.hk = key; this.ht = 0; }
    this.ht = Math.max(0, this.ht + (inside ? dt : -dt * 2));
    this.held = { p, r, k: Math.min(1, this.ht / t) };
    if (this.ht >= t) { this.hk = null; this.held = null; return true; }
    if (!inside && this.ht === 0) { this.hk = null; this.held = null; }
    return false;
  }
  near(p, r) { const P = this.game.player.pos; return (P.x - p.x) ** 2 + (P.z - p.z) ** 2 < r * r; }

  /** Işık sütunu (yaklaşınca söner, önünü kapatmaz) ve bekleme halkası. */
  show(aim, d) {
    this.beam.visible = !!aim;
    if (aim) { this.beam.position.set(aim.x, heightAt(aim.x, aim.z), aim.z); this.beam.material.opacity = (0.1 + 0.04 * Math.sin(this.game.time * 3)) * Math.min(1, Math.max(0, (d - 13) / 13)); } // V60: hedefin yanında huzme yoktur, baktığın şeyi örtmez
    const H = this.held; this.ring.visible = !!H;
    if (H) { const y0 = heightAt(H.p.x, H.p.z), k = Math.max(0.02, H.k); this.ring.position.set(H.p.x, y0 + 0.14, H.p.z); this.ring.scale.set(H.r, 1, H.r); this.ring.children[1].scale.set(k, 1, k); this.drape(H, y0, k); }
  }

  /** V58: halka zemine serilir; eğimde bir yanı toprağa gömülmez. Yalnız yeri ya da doluluğu değişince hesaplanır. */
  drape(H, y0, k) {
    this.ring.children.forEach((m, i) => {
      const q = i ? k : 1, key = `${H.p.x.toFixed(1)},${H.p.z.toFixed(1)},${H.r},${i ? Math.round(q * 24) : 0}`; if (m.userData.key === key) return; m.userData.key = key;
      const a = m.geometry.attributes.position; for (let n = 0; n < a.count; n++) a.setY(n, heightAt(H.p.x + a.getX(n) * H.r * q, H.p.z + a.getZ(n) * H.r * q) - y0); a.needsUpdate = true;
    });
  }

  mat(c, o = {}) { const k = c + JSON.stringify(o); return ((this.mats ??= {})[k] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o })); }
  add(root, geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.own = true; root.add(o); return o; }
  root(id, p) { const G = new THREE.Group(); if (p) G.position.copy(p); this.game.scene.add(G); return (this.site[id] = { root: G, t: 0 }); }
}
