import * as THREE from 'three';
import { angleDiff, clamp, damp, smoothstep } from '../util/math.js';
import { soz } from '../entities/storyPeople.js';

/**
 * Konuşma kadrajı ve konuşan ağız (V58.1).
 *  - Obadaki ya da vadideki biriyle konuşurken kahraman onu örtüyordu. Kamera şimdi konuşanın yüzüne, konuştuğunun omzu
 *    hizasından yumuşakça yaklaşır; söz bitince eski yerine döner. Arada çadır ya da kaya varsa öbür omza geçer, orası da
 *    kapalıysa hiç kıpırdamaz.
 *  - Ağız ve çene sesin o anki gürlüğüyle oynar; sesi olmayan sözde yazının uzunluğu kadar mırıltıya uyar.
 */
const V = new THREE.Vector3(), L = new THREE.Vector3(), F = new THREE.Vector3(), M = new THREE.Vector3(), NEAR = 7.5;

export class TalkView {
  constructor(g) { this.g = g; soz.of = (m) => this.of(m); this.k = 0; this.npc = null; this.yaw = 0; this.dist = 3; this.open = 0; this.t = 0; this.line = null; this.fake = 0; }

  /** O an konuşan kişi: sözün sahibi yakındaysa o, değilse (kuzgun, kahraman) önceki. */
  speaker() {
    const D = this.g.ui.dialog, who = D?.lines[D.i]?.[0]; if (!D || this.g.bossFight.cine) return null;
    const P = this.g.player.pos, ok = (q) => q.name === who && q.mesh.visible !== false && q.pos.distanceTo(P) < NEAR * Math.max(1, this.size(q)); let n = this.g.npcs.find(ok); if (!n && who) for (const k in this.g.story.cast) { const q = this.g.story.cast[k]; if (q.mesh.parent && ok(q)) { n = q; break; } }
    return n || (this.npc && this.k > 0 ? this.npc : null);
  }

  /** Kameranın duracağı omuz: açık olan taraf (dünya açısı) ya da null. */
  shoulder(n) {
    const g = this.g, P = g.player, dx = P.pos.x - n.pos.x, dz = P.pos.z - n.pos.z, d = Math.max(P.riding ? 0 : 2.1, Math.hypot(dx, dz)) || 1, to = Math.atan2(dx, dz), s = this.size(n), want = 3.05 * s;
    const lean = P.riding ? 0.85 : clamp(Math.asin(clamp(1.3 / d, 0.4, 0.9)), 0.42, 0.95), cam = g.cam.vyaw + Math.PI, first = angleDiff(to, cam) >= 0 ? 1 : -1;
    F.set(n.pos.x, n.pos.y + 1.45 * s, n.pos.z);
    for (const k of [first, -first]) { const a = to + lean * k, free = g.cameraClearance(F, -Math.sin(a), -Math.cos(a), 0.996, 0.09, want + 0.4); if (free >= want * 0.86) return [a, Math.min(want, free - 0.25)]; }
    return null;
  }
  size(n) { return n.mesh.scale.y || 1; }
  /** Yüz yakına gelince uzak için sadeleştirilmiş biçim kullanılmaz (kaş ve dudak çizgisi silinmesin). */
  full(n, on) { n.mesh.traverse((o) => { if (o.isMesh) o.kutTam = on; }); this.kisi(n)?.tamCiz(on); }
  /** İskeletli kişi (kisi.js) ya da yok. */
  kisi(n) { return n.mesh.userData.kisi || n.body?.userData.kisi; }

  update(dt) {
    const g = this.g, n = g.state === 'play' || g.state === 'menu' ? this.speaker() : null, D = g.ui.dialog;
    if (n && n !== this.npc) { const s = this.shoulder(n); if (this.npc && this.npc !== n) this.shut(this.npc); this.npc = n; this.full(n, true); this.okay = !!s; if (s) { this.from = this.k > 0.05 ? this.yaw : s[0]; this.to = s[0]; this.yaw = this.from; this.dist = s[1]; } }
    this.on = !!n && this.okay; this.k = damp(this.k, this.on ? 1 : 0, this.on ? 3.8 : 4.6, dt); if (this.k < 0.004 && !this.on) this.k = 0;
    if (this.on !== this.cls) { this.cls = this.on; document.body.classList.toggle('sohbet', this.on); }
    if (this.on) this.yaw += angleDiff(this.yaw, this.to) * (1 - Math.exp(-5 * dt));
    if (this.on && !g.player.riding && !g.player.dead) { // çok yakın durulduysa kahraman yarım adım geri çekilir: kılıcı kişiye değmez
      const p = g.player.pos, dx = p.x - this.npc.pos.x, dz = p.z - this.npc.pos.z, d = Math.hypot(dx, dz) || 1, gap = 2.1 * Math.max(1, 0.85 * this.size(this.npc)) - d;
      if (gap > 0.02) { const v = Math.min(gap, 1.7 * dt); g.world.move(p, (dx / d) * v, (dz / d) * v, g.player.radius); }
    }
    if (!this.npc) return;
    // Ağız: sesin gürlüğü, yoksa yazının boyunca mırıltı
    const line = D && n ? D.lines[D.i] : null; if (line !== this.line) { this.line = line; this.fake = line && line[0] === n.name ? Math.min(3.8, 0.4 + line[1].length * 0.05) : 0; }
    this.t += dt; this.fake -= dt; const v = g.speech.level(), mine = line && line[0] === this.npc.name, hum = this.fake > 0 && !g.speech.on ? Math.max(0, Math.sin(this.t * 17) * 0.45 + Math.sin(this.t * 7.3) * 0.4 + 0.1) : 0;
    this.open = damp(this.open, mine ? Math.max(v, hum) : 0, 24, dt); this.mouth(this.npc, this.open);
    if (this.npc.marker) this.npc.marker.material.opacity = 1 - Math.min(1, this.k * 1.6);
    if (!n && !this.k && this.open < 0.01) { this.shut(this.npc); this.npc = null; }
  }
  /** Kişinin konuşma coşkusu (0-1): baş ve el hareketi bununla büyür. */
  of(n) { return n === this.npc && this.g.ui.dialogOpen ? 0.25 + 0.75 * this.open : -1; }

  /** Kameranın son hâlini konuşma kadrajına çeker (updateCamera'nın sonunda). */
  camera(cam) {
    const n = this.npc; if (!this.k || !n) return; const e = this.k * this.k * (3 - 2 * this.k), s = this.size(n), a = this.yaw, P = this.g.player, tall = this.g.vw > this.g.vh;
    V.set(n.pos.x + Math.sin(a) * this.dist, n.pos.y + 1.6 * s, n.pos.z + Math.cos(a) * this.dist); L.set(n.pos.x, n.pos.y + (tall ? 1.16 : 1.02) * s, n.pos.z);
    const run = Math.max(2, cam.position.distanceTo(L)); cam.getWorldDirection(F).multiplyScalar(run).add(cam.position); // eski bakış noktası
    cam.position.lerp(V, e); F.lerp(L, e); cam.lookAt(F);
    const f = cam.fov + ((tall ? 44 : 60) - cam.fov) * e; if (Math.abs(f - cam.fov) > 0.01) { this.was = cam.fov; cam.fov = f; cam.updateProjectionMatrix(); }
    if (e < 0.4) return; if (Math.hypot(cam.position.x - P.pos.x, cam.position.z - P.pos.z) < 1.05) P.mesh.visible = false; // omuz kameranın içine girmesin
    else { cam.updateMatrixWorld(); F.set(P.pos.x, P.pos.y + 1.1, P.pos.z).applyMatrix4(cam.matrixWorldInverse); if (F.z > -0.4 || Math.abs(F.x) > -F.z * Math.tan(cam.fov * 0.00873) * cam.aspect * 0.94) P.mesh.visible = false; } // gövdesi kadrajın dışında: köşede yalnız kılıcı kalmasın
  }

  // ---------------------------------------------------------------- ağız ve çene
  /** Baş ağında çene köşeleri bir kez bulunur: ağız çizgisinin altı ve yüzün önü (sakal çeneyle iner). */
  rig(n) {
    if (n.jaw !== undefined) return n.jaw; const h = (n.parts || n.body?.userData.parts)?.headPivot, m = h?.children.find((o) => o.isMesh); n.jaw = null; if (!m || !n.mesh.userData.forged) return null;
    const A = m.geometry.attributes.position, y0 = 1.616, ix = [], w = [], base = []; let front = 0;
    for (let i = 0; i < A.count; i++) {
      const x = A.getX(i), y = A.getY(i), z = A.getZ(i); if (Math.abs(x) < 0.014 && Math.abs(y - y0) < 0.013 && z < 0.135) front = Math.max(front, z);
      const k = smoothstep(y0 + 0.003, y0 - 0.014, y) * smoothstep(-0.005, 0.05, z) * (1 - smoothstep(0.075, 0.1, Math.abs(x))); if (k > 0.02) { ix.push(i); w.push(k); base.push(x, y, z); }
    }
    if (!ix.length || !front) return null;
    const g = new THREE.CircleGeometry(1, 14), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -0.35 * P.getX(i) ** 2); // dudak yayı
    const hole = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x2b0c0a })); hole.position.set(0, m.position.y + y0 - 0.001, front + 0.0015); hole.scale.set(0.02, 0.0001, 0.02); hole.visible = false; hole.userData.noLod = true; h.add(hole);
    return (n.jaw = { A, ix, w, base, hole, y0: hole.position.y, last: 0 });
  }
  mouth(n, o) {
    const K = this.kisi(n); if (K && !K.yedek) { K.agiz(o); return; }
    const J = this.rig(n); if (!J) return; const v = o < 0.03 ? 0 : o; if (Math.abs(v - J.last) < 0.004) return; J.last = v;
    const a = 0.15 * v, c = Math.cos(a), s = Math.sin(a), hy = 1.655, { A, ix, w, base } = J; // çene kulak hizasından açılır
    for (let i = 0; i < ix.length; i++) { const y = base[i * 3 + 1] - hy, z = base[i * 3 + 2], k = w[i]; A.setXYZ(ix[i], base[i * 3], hy + y + (y * c - z * s - y) * k, z + (y * s + z * c - z) * k); }
    A.needsUpdate = true; J.hole.visible = v > 0; J.hole.scale.set(0.017 + 0.005 * (1 - v), 0.0015 + 0.0082 * v, 0.02); J.hole.position.y = J.y0 - 0.0055 * v;
  }
  shut(n) { this.mouth(n, 0); this.full(n, false); if (n.marker) n.marker.material.opacity = 1; }
}
