import { heightAt, PLACES } from '../world/Terrain.js';
import { QUESTS } from './Quests.js';
import { SIDE } from './SideQuests.js';
import { LANDS } from '../data/landQuests.js';

/** Harita bilgisi: keşfedilen bölgeler, haritadaki işaretler ve bölgeler arası hızlı yolculuk. */
export class Atlas {
  constructor(game) { this.game = game; this.reset(); this.t = 0; }
  reset() { this.seen = new Set(['camp']); this.pin = null; }
  serialize() { return { seen: [...this.seen], pin: this.pin }; }
  load(d) { this.reset(); for (const id of d?.seen || []) if (PLACES[id]) this.seen.add(id); this.pin = d?.pin && isFinite(d.pin.x) && isFinite(d.pin.z) ? { x: d.pin.x, z: d.pin.z } : null; }

  update(dt) {
    if ((this.t -= dt) > 0) return;
    this.t = 0.5;
    const g = this.game, P = g.player.pos;
    if (this.pin && Math.hypot(P.x - this.pin.x, P.z - this.pin.z) < 5) { this.pin = null; g.ui.toast('İşaretlediğin yere vardın', 'info', 2); }
    for (const [id, p] of Object.entries(PLACES)) {
      if (this.seen.has(id) || Math.hypot(P.x - p.x, P.z - p.z) > p.r + 5) continue;
      this.seen.add(id);
      const xp = 40 + 10 * g.player.level;
      g.player.gainXp(xp); g.sfx.quest();
      g.ui.toast(`Yeni yer keşfettin: ${p.name} · +${xp} EXP. Haritadan yolculuk açık`, 'quest', 4.5);
      g.feats?.on('places', this.seen.size);
      g.save();
    }
  }

  /** Şimdiki ana hedefin yeri. */
  goal() {
    const g = this.game, q = g.quests.current(), camp = { ...PLACES.camp, r: 8 };
    if (g.lower?.on && !(q && g.quests.state[q.id].status === 'active')) return g.quests.nextAvailable() ? g.lower.hearth : null;
    if (!q) return g.quests.nextAvailable() ? camp : null;
    if (g.quests.state[q.id].status !== 'ready') return g.chapter?.goal(q) || q.area;
    return q.id === 'q3' ? g.passage.goal : camp;
  }

  /** Haritada gösterilecek işaretler. */
  marks() {
    const g = this.game, out = [], G = this.goal();
    if (G) out.push({ x: G.x, z: G.z, r: G.r, kind: 'goal', color: '#ffd75a' });
    for (const m of [g.events?.mapMark(), g.side?.saga.mapMark(), ...(g.side?.trials.marks() || [])]) if (m) out.push({ ...m, kind: 'event' });
    for (const m of g.land?.marks(true) || []) out.push({ ...m, kind: m.done ? 'tas' : 'event' });
    for (const m of g.gods?.marks(true) || []) out.push({ ...m, kind: 'tas' });
    for (const n of g.npcs) { const m = !n.away && g.markOf(n.id); if (m) out.push({ x: n.pos.x, z: n.pos.z, kind: 'npc', text: m, color: '#ffe36a' }); }
    if (this.pin) out.push({ ...this.pin, kind: 'pin', color: '#7fe5ff' });
    return out;
  }

  /** Görev listesi: ana, yan ve günün sınavları. */
  quests() {
    const g = this.game, out = [];
    const q = g.quests.current(), n = g.quests.nextAvailable();
    if (q) { const s = g.quests.state[q.id]; out.push({ title: q.title, line: s.status === 'ready' ? (q.id === 'q3' ? 'İnin arkasındaki mağaradan geç' : q.post ? `${q.raven === false ? 'Rüzgâr' : 'Kuzgun'} haberi götürüyor` : 'Kam Bögü\'ye dön') : g.story.step?.hint || q.hint, p: s.progress, n: q.count, main: true }); }
    else if (n) out.push({ title: n.title, line: 'Obadaki Kam Bögü ile konuş', main: true });
    for (const s of SIDE) {
      const st = g.side.state[s.id];
      if (g.side.running(s.id)) out.push({ id: s.id, lead: g.side.lead === s.id, field: ['herb', 'saga', 'trial'].includes(s.event), title: s.title, line: g.side.task(s), p: st.replay ? undefined : st.progress, n: s.count });
      else if (st?.status === 'ready') out.push({ title: s.title, line: `${s.giver === 'basat' ? 'Basat' : 'Ayşe Ana'}'${s.giver === 'basat' ? 'a' : 'ya'} dön` });
      else if (st?.status === 'available') out.push({ title: s.title, line: `${s.giver === 'basat' ? 'Basat' : 'Ayşe Ana'} ile konuş`, idle: true });
    }
    const sira = (q) => (q.main ? 0 : q.lead ? 1 : q.idle ? 3 : 2); // elindeki işler üstte, alınmamışlar altta
    return out.sort((x, y) => sira(x) - sira(y));
  }
  mainDone() { return QUESTS.filter((q) => this.game.quests.state[q.id].status === 'done').length; }

  /** Neden yolculuk edilemiyor? Edilebiliyorsa null. */
  blocked() {
    const g = this.game, P = g.player;
    if (g.descent.run) return g.gods?.below || g.moon?.below ? 'Göğün katından yolculuk edilemez' : 'Yeraltından yolculuk edilemez';
    if (g.lower?.on) return 'Önce köke tutunup yukarı çıkmalısın';
    if (g.evo.run) return 'Son sınav bitmeden ayrılamazsın';
    if (g.arena.run) return 'Er Meydanı bitmeden ayrılamazsın';
    if (g.bossFight.active || P.combatT < 5) return 'Dövüşürken yolculuk edilemez';
    if (g.side.saga.run) return 'Önce koşuyu bitir';
    if (g.land.busy) return 'Bu toprağın dövüşü bitmeden ayrılamazsın';
    return null;
  }

  travel(id) {
    const g = this.game, P = g.player, p = PLACES[id];
    if (!p || !this.seen.has(id) || this.blocked()) return false;
    // Koruyucusu olan toprakta iye taşının yanına, yoksa bölgenin kıyısında düşmandan uzak ve oturaklı bir yere
    let best = null, score = -1e9; const L = LANDS.find((x) => x.place === id && g.land.isDone(x.id)), stone = L && g.land.at(L);
    if (stone) { const q = g.land.clear(stone.x + 1.6, stone.z + 3.4, 0.7); best = [q.x, q.z]; }
    for (let i = 0; i < 96 && !stone; i++) {
      const a = i * 0.785 + (i >> 3) * 0.2, r = (id === 'camp' ? 7 : p.r * 0.75) + (i >> 3) * 1.3, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (!g.world.canWalk(x, z) || !g.world.isClear(x, z, 1.6)) continue;
      let foe = 60; for (const e of g.enemies) if (!e.dead) foe = Math.min(foe, Math.hypot(e.pos.x - x, e.pos.z - z));
      const D = Math.hypot(p.x - x, p.z - z) || 1; let wall = 0; // yüzünü döneceği yön açık mı? (Tepegöz İni'nde kayaya bakıyordu)
      for (let k = 1; k < 6; k++) { const q = (k * 2.2) / D; if (q < 1 && (!g.world.canWalk(x + (p.x - x) * q, z + (p.z - z) * q) || !g.world.isClear(x + (p.x - x) * q, z + (p.z - z) * q, 0.4))) wall += 6 - k; }
      const s = Math.min(foe, 26) - wall * 1.6 - (i >> 3) * 0.6 - (Math.hypot(heightAt(x + 1.5, z) - heightAt(x - 1.5, z), heightAt(x, z + 1.5) - heightAt(x, z - 1.5)) * 2);
      if (s > score) { score = s; best = [x, z]; }
    }
    if (!best) return false;
    if (P.riding) P.dismount();
    P.ride.clearAway?.();
    P.pos.set(best[0], heightAt(...best), best[1]);
    P.facing = stone ? Math.atan2(stone.x - best[0], stone.z - best[1]) : Math.atan2(p.x - best[0], p.z - best[1]); P.action = null; P.speedNow = 0; P.iframes = 1;
    g.lockTarget = null; g.cam.yaw = P.facing; g.cam.vyaw = undefined; g.cam.collDist = undefined;
    g.ui.flash(); g.sfx.whistle?.(); g.ui.banner(p.name, 'Yolculuk tamam');
    g.save();
    return true;
  }
}
