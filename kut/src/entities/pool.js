import { Enemy } from './Enemy.js';

/**
 * Çağrılan düşmanların havuzu (Er Meydanı, yeraltı). Her dalgada yeni model kopyalamak karede takılmaya ve çöp
 * birikmesine yol açıyordu; ölen düşman gömülünce sahneden çıkar, aynı türden biri gerekince yeniden doğar.
 * Bosslar ve modeli henüz inmemiş olanlar saklanmaz; saklanmayanın ekran kartındaki kemik dokusu silinir.
 */
const PER_TYPE = 4, TOTAL = 14;

export class EnemyPool {
  constructor(game) { this.g = game; this.free = new Map(); this.n = 0; }

  take(type, x, z) {
    const e = this.free.get(type)?.pop();
    if (!e) return new Enemy(this.g, type, x, z);
    this.n--; e.recycle(x, z);
    return e;
  }

  /** Sahneden kaldırır; uygunsa saklar. Aynı düşman iki kez verilirse ikincisi yok sayılır. */
  give(e, keep = true) {
    if (e.pooled) return;
    e.pooled = true;
    e.leaveScene();
    if (this.g.lockTarget === e) this.g.lockTarget = null;
    const L = this.free.get(e.type) || [];
    if (!keep || e.def.boss || e.def.tek || (e.def.model && !e.cm) || L.length >= PER_TYPE || this.n >= TOTAL) return e.dispose();
    this.free.set(e.type, L); L.push(e); this.n++;
  }
}
