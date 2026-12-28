import { Enemy, ENEMY_TYPES } from '../entities/Enemy.js';
import { heightAt } from '../world/Terrain.js';
import { openSheet, share, URL_TXT } from '../ui/Sheet.js';

/**
 * Boss Anıları: Kazan Bey'in meydanında, yendiğin bossla daha güçlü haliyle yeniden dövüş. Her bossun üç
 * kademesi var; en iyi süre kaydedilir, her kademenin ilk zaferi büyük ödül verir.
 */
const LIST = [
  { id: 'basbug', at: 'Baskın gecesinde yen', open: (g) => !!g.feats.stats.raid },
  { id: 'tepegoz', at: 'Tepegöz görevinde yen', open: (g) => g.quests.state.q3.status === 'done' || g.quests.state.q3.slain },
  { id: 'gulyabani', at: 'Gölge mezarında yen', open: (g) => g.quests.state.q7.status === 'done' },
  { id: 'sahmeran', at: 'Şahmeran’ın Ahdi görevinde yen', open: (g) => g.quests.state.q9.status === 'done' },
  { id: 'erlik', at: 'Yeraltının yedinci katında yen', open: (g) => g.quests.state.q12.status === 'done' },
  { id: 'komurhan', at: 'Kömür Han görevinde yen', open: () => false },
  { id: 'temirhan', at: 'Kırılmayan Kalkan görevinde yen', open: () => false },
  { id: 'ucarhan', at: 'Göğün Haydudu görevinde yen', open: () => false },
  { id: 'karashan', at: 'Karaş Han görevinde yen', open: () => false },
  { id: 'badishan', at: 'Badış Han görevinde yen', open: () => false },
  { id: 'singayhan', at: 'Şıngay Han görevinde yen', open: () => false },
];
const TIERS = [ // k: can ve hasar katı (V56: bosslar kahramanın gücüne ayak uydurduğu için katlar indirildi)
  { name: 'I', k: [0.75, 0.88], gold: 120, xp: 1200, loot: 'rare' },
  { name: 'II', k: [0.95, 1], gold: 240, xp: 2000, loot: 'epic' },
  { name: 'III', k: [1.1, 1.08], gold: 420, xp: 3000, loot: 'epic' },
];
export const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

export class Memories {
  constructor(game, arena) { this.game = game; this.arena = arena; this.rec = {}; this.run = null; }
  serialize() { return this.rec; }
  load(d) { this.rec = d && typeof d === 'object' ? JSON.parse(JSON.stringify(d)) : {}; }
  isOpen(b) { return b.open(this.game) || !!this.game.feats.stats['boss_' + b.id]; }
  /** Bütün bosslarda geçilmiş kademelerin toplamı. */
  get total() { return LIST.reduce((n, b) => n + Math.min(TIERS.length, this.tier(b.id)), 0); }
  /** Bu bossta geçilmiş kademe sayısı. */
  tier(id) { return this.rec[id]?.t || 0; }

  open() {
    const g = this.game;
    const S = openSheet(g, 'Boss Anıları', `<p>Yendiğin devleri meydana çağır. Her kademede daha güçlü gelirler.</p><div class="mem">${LIST.map((b) => {
      const ok = this.isOpen(b), t = this.tier(b.id), best = this.rec[b.id]?.best || [];
      return `<div class="mem-row${ok ? '' : ' shut'}"><div><b>${ENEMY_TYPES[b.id].name}</b><small>${ok ? (t ? `En iyi: ${best.map((x, i) => (x ? `${TIERS[i].name} ${fmt(x)}` : '')).filter(Boolean).join(' · ')}` : 'Henüz geçilmedi') : `Kapalı · ${b.at}`}</small></div>
        <div class="mem-t">${TIERS.map((T, i) => `<button data-b="${b.id}" data-i="${i}" ${ok && i <= t ? '' : 'disabled'} class="${i < t ? 'got' : ''}" aria-label="${ENEMY_TYPES[b.id].name}, ${T.name}. kademe">${T.name}</button>`).join('')}</div></div>`;
    }).join('')}</div><div class="buttons"><button data-x="close">Kapat</button></div>`);
    S.el.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => { S.close(); this.start(b.dataset.b, +b.dataset.i); }; });
    return S;
  }

  start(id, i) {
    const g = this.game, P = g.player, c = this.arena.center, T = TIERS[i];
    if (this.run) this.end(null);
    if (P.riding) P.dismount();
    P.pos.set(c.x, heightAt(c.x, c.z), c.z + 9); P.facing = Math.PI;
    g.cam.yaw = Math.PI; g.cam.vyaw = undefined;
    P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions;
    const e = new Enemy(g, id, c.x, c.z - 7), k0 = e.def.memK || [1, 1];
    e.summoned = e.arena = e.memory = true; e.respawnT = Infinity;
    e.waveK = [T.k[0] * k0[0], T.k[1] * k0[1]];
    e.maxHp = 0; e.rescale(); e.hp = e.maxHp; e.facing = 0;
    g.enemies.push(e); e.aggro();
    this.arena.ring.visible = true;
    this.run = { id, i, e, t: 0, pot: P.potions };
    g.ui.banner(`${e.def.name} · ${T.name}. Kademe`, this.rec[id]?.best?.[i] ? `Geçmen gereken süre: ${fmt(this.rec[id].best[i])}` : 'Anı canlanıyor. Çemberin içinde kal');
    g.ui.flash(); g.sfx.drum(); g.sfx.gong?.();
  }

  /** why: null ise sessizce kapanır (yeni dövüş başlıyor). */
  end(why) {
    const g = this.game, r = this.run;
    if (!r) return;
    this.run = null; this.arena.ring.visible = false; this.arena.hud.classList.add('hidden');
    if (!r.e.dead) { g.bossFight.resetBoss(r.e); r.e.dead = true; r.e.hp = 0; r.e.setState('dead'); r.e.mesh.visible = false; r.e.stateT = 99; if (r.e.ring) r.e.ring.visible = false; }
    if (why) g.ui.banner('Anı Dağıldı', why);
  }

  /** Arena.onKill'den: true dönerse ölüm bu kipe aittir. */
  onKill(e) {
    const r = this.run;
    if (!r || !e.memory) return !!r;
    const g = this.game, P = g.player, T = TIERS[r.i], R = (this.rec[r.id] ||= { t: 0, best: [] });
    const first = R.t <= r.i, old = R.best[r.i], rec = !old || r.t < old;
    if (rec) R.best[r.i] = Math.round(r.t * 10) / 10;
    R.t = Math.max(R.t, r.i + 1);
    const gold = first ? T.gold : Math.round(T.gold / 4);
    const xp = first ? T.xp : Math.round(T.xp / 4); P.gainXp(xp);
    P.gold += gold; if (first) { g.loot.grant(T.loot); P.ore.kor += r.i + 1; }
    g.feats?.on('memory', this.total);
    this.end(null);
    g.save();
    if (!g.testMode || g.sheetInTest) P.later(3.2, () => { if (g.state === 'play' && !P.dead) this.result(r, { gold, xp, first, rec, old }); });
    return true;
  }

  result(r, o) {
    const g = this.game, D = ENEMY_TYPES[r.id], T = TIERS[r.i], next = r.i < 2;
    const S = openSheet(g, `${D.name} Devrildi`, `<div class="sh-score"><b>${fmt(r.t)}</b><span>${T.name}. kademe</span></div>
      <p>${o.rec ? (o.old ? `Yeni rekor! Eskisi ${fmt(o.old)} idi.` : 'İlk rekorun yazıldı.') : `En iyi süren ${fmt(o.old)}.`} +${o.gold} akçe, +${o.xp} EXP${o.first ? ' ve ilk zafer ganimeti' : ''}.</p>
      <div class="buttons">${next ? `<button data-x="next">${TIERS[r.i + 1].name}. Kademeye Çık</button>` : ''}<button data-x="again">Yeniden</button><button data-x="share">Paylaş</button><button data-x="close">Kapat</button></div>`);
    if (next) S.$('[data-x="next"]').onclick = () => { S.close(); this.start(r.id, r.i + 1); };
    S.$('[data-x="again"]').onclick = () => { S.close(); this.start(r.id, r.i); };
    S.$('[data-x="share"]').onclick = () => share(`Kut: Bozkır Efsanesi'nde ${D.name} anısını ${T.name}. kademede ${fmt(r.t)} sürede devirdim! Geçebilir misin?\n${URL_TXT}`, S);
    return S;
  }

  update(dt) {
    const r = this.run, g = this.game, P = g.player, c = this.arena.center, hud = this.arena.hud;
    if (!r) return false;
    if (P.dead) { this.end(`${r.e.def.name} bu kez üstün geldi`); return true; }
    if (Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > 27) { this.end('Meydandan uzaklaştın'); return true; }
    if (!g.bossFight.cine && r.e.state !== 'intro') { r.t += dt; this.arena.hold(r.e, dt); }
    this.arena.ring.material.opacity = 0.2 + 0.08 * Math.sin(g.time * 3);
    const best = this.rec[r.id]?.best?.[r.i], txt = `BOSS ANISI · ${TIERS[r.i].name} · ${fmt(r.t)}${best ? ` / ${fmt(best)}` : ''}`;
    if (hud._t !== txt) { hud._t = txt; hud.textContent = txt; }
    hud.classList.remove('hidden');
    return true;
  }
}
