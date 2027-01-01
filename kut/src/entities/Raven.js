import * as THREE from 'three';
import { heightAt, WORLD } from '../world/Terrain.js';
import { buildRaven, yeniKuzgun } from './ravenBody.js';

/**
 * Kuzgun: Kam Bögü'nün haberci kuşu. Oyunu durdurmaz, hiçbir şeye engel olmaz.
 * - Gezerken oyuncunun üstünde süzülür.
 * - Görev alınınca / bitince hedefe doğru uçup yolu gösterir, sonra geri döner.
 * - Oyuncu bir süre kımıldamazsa yanına konar, yerde gagalar; hareket edince ya da düşman yaklaşınca havalanır.
 */
export class Raven {
  constructor(game) {
    this.game = game;
    const B = (this.B = buildRaven()), root = B.root; this.foldK = 0; this.amp = 1;
    root.scale.setScalar(1.6); root.rotation.order = 'YXZ'; // önce yön, sonra yunuslama ve yatış
    game.scene.add(root);
    this.root = root; this.Y = yeniKuzgun(B); this.agiz = 0;

    this.pos = new THREE.Vector3(0, 12, 0);
    this.vel = new THREE.Vector3();
    this.mode = 'circle'; // circle | guide | perch
    this.ang = 0;
    this.flapT = 0;
    this.still = 0;
    this.lastP = new THREE.Vector3();
    this.guideT = 0;
    this.guideTo = new THREE.Vector3();
    this.perchAt = new THREE.Vector3();
    this.peckT = 0;
    this.cawT = 4;
    this.tmp = new THREE.Vector3();
    this.tmp2 = new THREE.Vector3();
    this.pv = new THREE.Vector3();
  }

  /** Görev yönünü göster: hedefe doğru (en çok 32 m) uçar, orada döner, sonra oyuncuya geri gelir. */
  guide(target, caw = true) {
    const P = this.game.player.pos;
    const d = this.tmp.set(target.x - P.x, 0, target.z - P.z);
    const len = d.length();
    if (len < 6 || this.away) return;
    d.multiplyScalar(Math.min(len, 32) / len);
    this.guideTo.set(P.x + d.x, 0, P.z + d.z);
    this.guideTo.y = heightAt(this.guideTo.x, this.guideTo.z) + 9;
    this.mode = 'guide';
    this.guideT = 0;
    if (caw) this.caw();
  }

  caw() { if (this.away) return; this.game.sfx.caw?.(); this.agiz = 1; }

  enemyNear(r) {
    const P = this.game.player.pos;
    return this.game.enemies.some((e) => !e.dead && Math.abs(e.pos.x - P.x) < r && Math.abs(e.pos.z - P.z) < r && e.pos.distanceTo(P) < r);
  }

  update(dt, t) {
    const g = this.game;
    const P = g.player.pos;
    const show = g.state !== 'select' && !this.away; // away: Bölüm V'te kuzgun bir süre obada değildir
    this.root.visible = show;
    if (!show) return;

    // Oyuncu ne kadar süredir yerinde duruyor?
    const moved = Math.hypot(P.x - this.lastP.x, P.z - this.lastP.z);
    // Oyuncunun hızı (yumuşatılmış): binekteyken arkasından yetişmek için
    if (dt > 0 && moved < 5) {
      const k = 1 - Math.exp(-6 * dt);
      this.pv.x += ((P.x - this.lastP.x) / dt - this.pv.x) * k;
      this.pv.z += ((P.z - this.lastP.z) / dt - this.pv.z) * k;
    }
    this.lastP.copy(P);
    const riding = g.state === 'play' && g.player.riding && !g.player.dead;
    if (this.lead) this.mode = 'lead'; else if (this.mode === 'lead') { this.mode = 'circle'; this.ang = 0; }
    if (riding && this.mode === 'circle') this.mode = 'follow';
    if (!riding && this.mode === 'follow') { this.mode = 'circle'; this.ang = Math.atan2(this.pos.x - P.x, this.pos.z - P.z); }
    this.still = moved > dt * 0.6 ? 0 : this.still + dt;
    const calm = g.state === 'play' && !g.player.dead && !g.player.riding && !this.enemyNear(14);

    let want = this.tmp, speed = 9;
    if (this.mode === 'perch') {
      if (!calm || this.still === 0 || this.perchAt.distanceTo(P) > 4) {
        this.mode = 'circle';
        this.vel.y = 4;
        if (Math.random() < 0.5) this.caw();
      }
    }
    if (this.mode === 'guide') {
      this.guideT += dt;
      // Hedefin üstünde küçük daireler, 7 sn sonra geri dönüş
      const a = this.guideT * 1.6;
      want.set(this.guideTo.x + Math.sin(a) * 3, this.guideTo.y, this.guideTo.z + Math.cos(a) * 3);
      speed = 13;
      if (this.guideT > 7) this.mode = 'circle';
    }
    if (this.mode === 'circle') {
      // Oyuncunun üstünde geniş, yavaş daireler (başlık ekranında obanın üstünde)
      this.ang += dt * 0.45;
      const cx = g.state === 'title' ? 0 : P.x, cz = g.state === 'title' ? 0 : P.z;
      const R = g.state === 'title' ? 14 : 8;
      const gy = Math.max(heightAt(cx, cz), WORLD.water) + (g.state === 'title' ? 13 : 9) + Math.sin(t * 0.5) * 1.2;
      want.set(cx + Math.sin(this.ang) * R, gy, cz + Math.cos(this.ang) * R);
      if (calm && this.still > 6) {
        // Yanına kon: karakterin sağ arkasına, suya değil
        const f = g.player.facing;
        const px = P.x + Math.sin(f - 2.2) * 1.8, pz = P.z + Math.cos(f - 2.2) * 1.8;
        if (heightAt(px, pz) > WORLD.water + 0.1) {
          this.perchAt.set(px, heightAt(px, pz) + (this.Y.hazir ? this.Y.ayak * 1.6 - 0.01 : 0.265), pz);
          this.mode = 'perch';
        }
      }
    }
    if (this.mode === 'follow') {
      // Bineğin arkasından, biraz yanda ve alçaktan uçarak takip eder
      const ps = Math.hypot(this.pv.x, this.pv.z);
      const dir = ps > 1.5 ? Math.atan2(this.pv.x, this.pv.z) : g.player.facing;
      // Kameranın önünü kapatmasın: binicinin hemen arkasında, yanda ve yukarıda
      const back = 2.2 + Math.min(ps, 16) * 0.06, side = 2.3 + Math.sin(t * 0.6) * 0.5;
      const fx = P.x - Math.sin(dir) * back + Math.cos(dir) * side;
      const fz = P.z - Math.cos(dir) * back - Math.sin(dir) * side;
      // Binicinin başının üstünde kalır, yerden de en az 2.4 m yüksekte
      const fy = Math.max(heightAt(fx, fz), WORLD.water, P.y + 1.4) + 2.4 + Math.sin(t * 2.1) * 0.35;
      want.set(fx, fy, fz);
    }
    if (this.mode === 'lead') { // hikâye: gösterilen yere uçar, orada küçük daireler çizerek bekler
      const k = Math.hypot(this.lead.x - this.pos.x, this.lead.z - this.pos.z) < 5 ? 1.4 : 0;
      want.set(this.lead.x + Math.sin(t * 1.7) * k, this.lead.y, this.lead.z + Math.cos(t * 1.7) * k); speed = this.fast ? 11 : 7;
    }
    if (this.mode === 'perch') {
      want.copy(this.perchAt);
      speed = 7;
    }

    // Yumuşak yönelim: istenen noktaya hız yönünü çevir
    const to = want.clone().sub(this.pos);
    const dist = to.length();
    const landing = this.mode === 'perch' && dist < 0.15;
    if (landing) {
      this.pos.copy(this.perchAt);
      this.vel.set(0, 0, 0);
    } else if (this.mode === 'follow') {
      // Bineğin hızına eşlik et + aradaki farkı kapat (dörtnala da geride kalmaz)
      const dv = this.tmp2.set(this.pv.x, 0, this.pv.z).addScaledVector(to, 2.2);
      dv.y += to.y * 2;
      if (dv.length() > 28) dv.setLength(28);
      this.vel.lerp(dv, 1 - Math.exp(-5 * dt));
      this.pos.addScaledVector(this.vel, dt);
      const floor = heightAt(this.pos.x, this.pos.z) + 1;
      if (this.pos.y < floor) this.pos.y = floor;
    } else {
      const sp = this.mode === 'perch' ? Math.min(speed, dist * 2.2 + 0.4) : speed;
      to.multiplyScalar(sp / Math.max(dist, 0.001));
      this.vel.lerp(to, 1 - Math.exp(-2.5 * dt));
      this.pos.addScaledVector(this.vel, dt);
      // Yere gömülmesin
      const floor = heightAt(this.pos.x, this.pos.z) + 0.17;
      if (this.pos.y < floor) this.pos.y = floor;
    }

    // Duruş ve kanat
    const r = this.root, B = this.B, near = this.mode === 'perch' && dist < 1.6;
    r.position.copy(this.pos);
    this.foldK += ((landing ? 1 : 0) - this.foldK) * (1 - Math.exp(-9 * dt));
    const k = this.foldK, closed = k > 0.8, ease = 1 - Math.exp(-6 * dt);
    B.fold.visible = closed; for (const [a] of B.wings) a.visible = !closed;
    let pitch, roll = 0, nod = 0, look = 0;
    if (landing) {
      // Yerde: kanatlar kapalı, gövde dik; ara ara gagalar ve etrafa bakar
      this.peckT -= dt;
      if (this.peckT < 0) this.peckT = 1.5 + Math.random() * 2.5;
      const peck = this.peckT < 0.35 ? Math.sin(this.peckT / 0.35 * Math.PI) : 0;
      pitch = -0.52 + peck * 1.1; nod = 0.5 + peck * 0.35 + 0.05 * Math.sin(t * 2.3);
      look = (Math.sin(t * 0.7) > 0 ? 0.55 : -0.45) * (1 - peck); // kuş bakışı: başını kesik kesik çevirir
      r.rotation.y += Math.sin(t * 0.7) * dt * 0.35;
    } else {
      const hv = Math.hypot(this.vel.x, this.vel.z), yaw0 = r.rotation.y;
      if (hv > 0.3) r.rotation.y = Math.atan2(this.vel.x, this.vel.z);
      const turn = Math.atan2(Math.sin(r.rotation.y - yaw0), Math.cos(r.rotation.y - yaw0)) / Math.max(dt, 0.004);
      const climb = Math.atan2(this.vel.y, Math.max(hv, 0.5));
      roll = Math.max(-0.75, Math.min(0.75, -turn * 0.55)); // dönüşte içe yatar
      pitch = near ? -0.75 : -climb * 0.6; nod = near ? 0.6 : 0.06 + climb * 0.35; look = Math.max(-0.4, Math.min(0.4, turn * 0.25));
    }
    r.rotation.x += (pitch - r.rotation.x) * (landing ? 1 - Math.exp(-14 * dt) : ease); r.rotation.z += (roll - r.rotation.z) * ease;
    B.legs.rotation.x += ((landing ? -r.rotation.x : near ? 0.15 : 1.35) - B.legs.rotation.x) * (landing ? 1 - Math.exp(-18 * dt) : ease); // yerde ayak dik basar, uçarken kuyruğun altına çekilir
    B.neck.rotation.x += (nod - B.neck.rotation.x) * (1 - Math.exp(-14 * dt)); B.neck.rotation.y += (look - B.neck.rotation.y) * (1 - Math.exp(-11 * dt));
    // Çırp-süzül döngüsü: tırmanırken, hızlanırken ve konarken çırpar; süzülürken kanat hafif yukarıda gergin durur
    const hv = Math.hypot(this.vel.x, this.vel.z), glide = this.mode === 'circle' && this.vel.y < 0.5 && Math.sin(t * 0.8) > 0.1;
    this.amp += ((glide ? 0 : near ? 1.15 : 1) - this.amp) * (1 - Math.exp(-4 * dt));
    this.flapT += dt * (11 + (this.mode === 'follow' ? Math.min(hv / 12, 1.4) * 5 : near ? 6 : 0));
    const f = this.flapT, A = this.amp, s1 = Math.sin(f), up = Math.max(0, Math.cos(f)); // up: yukarı vuruşta el kanadı toplanır
    const w1 = 0.12 + A * (0.62 * s1 + 0.06) + (1 - A) * 0.03 * Math.sin(t * 2.1), w2 = -0.04 + A * 0.6 * Math.sin(f - 1.1) + (1 - A) * 0.1;
    B.wings.forEach(([a, b], i) => {
      const s = i ? -1 : 1;
      a.rotation.set(A * -0.16 * Math.cos(f), s * (0.06 + 0.12 * A * up + 1.15 * k), s * w1 * (1 - k)); b.rotation.set(0, s * (0.05 + 0.5 * A * up + 1.5 * k), s * w2 * (1 - k));
      a.scale.set(1 - 0.35 * k, 1, 1);
    });
    const spread = near ? 1.5 : landing ? 0.62 : 1 + 0.35 * Math.min(1, Math.abs(r.rotation.z)); // kuyruk: konarken ve dönerken yelpaze gibi açılır
    B.tail.scale.x += (spread - B.tail.scale.x) * ease; B.tail.rotation.set(near ? 0.5 : landing ? 0.12 : 0.05 * Math.cos(f) * A, 0, -r.rotation.z * 0.35);

    if (this.Y.hazir) { this.agiz = Math.max(0, this.agiz - dt * 1.6); this.Y.uygula(Math.sin(Math.min(1, this.agiz) * 9.4) ** 2 * (this.agiz > 0 ? 1 : 0)); }

    // Arada bir uzaktan gaklar (yalnız oyunda, sık değil)
    if (g.state === 'play') {
      this.cawT -= dt;
      if (this.cawT < 0) { this.cawT = 25 + Math.random() * 35; if (this.mode !== 'perch') this.caw(); }
    }
  }
}
