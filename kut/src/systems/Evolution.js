import { Enemy } from '../entities/Enemy.js';
import { heightAt } from '../world/Terrain.js';
import { CLASSES } from '../data/classes.js';
import { RANKS, ROMAN } from '../data/ranks.js';
import { STEPS, EVO_FX, GOD_INFO, evoMount } from '../data/evolution.js';
import { registerGods, trialType } from '../entities/godFoes.js';
import { GODS } from '../entities/godForm.js';
import { harfCiz } from '../entities/godTools.js';
import { EASY } from './Feats.js';
import { SURGES } from './Surge.js';
import { GOD_SURGES } from './godSurge.js';
import { fmt } from './Memories.js';
import { EvoScene } from './EvoScene.js';

const TRIAL = [0.8, 0.9]; // son sınavın can ve hasar katı (V56: bosslar artık kahramanın gücüne ayak uydurduğu için 2,1 / 1,6'dan indirildi; ölçülen süre V55'e yakın)
const LV = [0, 12, 18, 25], SOFT = 0.07; // V54: adımların seviyesi; ilk zaferden önceki her yenilgi sınavı bu kadar yumuşatır (en çok dört kez)

/**
 * Evrim: her şeyi en üst düzeye getiren kahraman üç adımda kendi tanrısına dönüşür (Uyanış, Yarı Tanrı, Tanrı).
 *  - Koşullar adım adım artar; ekranı Eğitim penceresinin Evrim sekmesidir (CharMenu).
 *  - Son adımın son koşulu, dönüşeceği tanrıyla Er Meydanı'nda dövüştür (Boss Anıları'yla aynı düzen).
 *  - Kazanılan adım ve seçilen görünüş kahramanın eğitim kaydında durur: train.god (0-3), train.form (gösterilen
 *    kademe; yoksa en yükseği), train.godT (sınavın en iyi süresi). Binek görünüşle birlikte değişir.
 */
export class Evolution {
  constructor(game) {
    registerGods();
    this.game = game; this.run = null; this.open = false; this.told = new Set(); this.askT = 4;
    this.scene = new EvoScene(game);
  }
  get step() { return this.game.player.evolved; }
  get cls() { return this.game.player.cls; }

  /** Bir adımın koşulları: { t: metin, v: şimdiki, n: gereken, ok, how: nereden yapılır }. */
  needs(K) {
    const g = this.game, P = g.player, Q = g.quests.state, plus = (g.finale?.ngp || 0) > 0, L = [];
    const add = (t, v, n, how) => L.push({ t, v: Math.min(v, n), n, ok: v >= n, how });
    add(`${LV[K]}. seviye`, P.level, LV[K], 'Görev bitir, Boss Anıları\'nda ve Yedi Kat\'ta dövüş');
    add(`${K === 1 ? 'III' : 'V'}. derece: ${RANKS[P.cls].names[K === 1 ? 3 : 5]}`, P.train.rank || 0, K === 1 ? 3 : 5, 'Eğitim, Derece');
    if (K === 1) add('Tepegöz\'ü devir', plus || Q.q3.status === 'done' || Q.q3.slain || g.feats.stats.boss_tepegoz ? 1 : 0, 1, 'Tepegöz İni');
    if (K >= 2) add('Birinci Destan\'ı bitir', plus || Q.q12.status === 'done' ? 1 : 0, 1, 'Ana görevler');
    if (K === 3) add('Yedi Kat Yeraltı\'nı aş', Math.max(g.descent.best || 0, g.descent.clears ? 7 : 0), 7, 'Obadaki yeraltı kapısı');
    if (K >= 2) add(`Boss Anıları'nda ${K === 2 ? 3 : 9} kademe geç`, g.arena.mem.total, K === 2 ? 3 : 9, 'Kazan Bey, Boss Anıları');
    if (K === 3) { const no = EASY.filter((f) => !g.feats.got.has(f.id)); add(`${EASY.length} ün kazan`, EASY.length - no.length, EASY.length, no.length ? `Sırada: ${no.slice(0, 2).map((f) => f.desc).join(' · ')}` : ''); }
    return L;
  }
  /** Sıradaki adımın koşulları tamam mı? (3. adımda bu, son sınavı açar) */
  ready(K = this.step + 1) { return K <= 3 && this.needs(K).every((x) => x.ok); }

  /** Şu an sahne ya da sınav başlatılamıyorsa nedeni. */
  busy() {
    const g = this.game, P = g.player;
    if (P.dead) return 'Önce ayağa kalk';
    if (g.descent.run || g.passage.inside || g.lower?.on) return 'Yer altındayken olmaz, bozkıra çık';
    if (g.arena.run || g.arena.mem.run || this.run) return 'Meydandaki dövüş bitmeden olmaz';
    if (g.prologue.on || g.side.saga?.run) return 'Önce elindeki işi bitir';
    if (g.bossFight.active || g.enemies.some((e) => e.engaged && e.pos.distanceToSquared(P.pos) < 400)) return 'Yakında düşman var';
    return '';
  }

  update(dt) {
    if ((this.askT -= dt) > 0) return;
    this.askT = 2.5;
    const g = this.game, K = this.step + 1, key = this.cls + K;
    this.open = K <= 3 && this.ready(K); // Eğitim düğmesindeki nokta da buna bakar (Touch.js)
    if (!this.open || this.told.has(key) || g.prologue.on) return;
    this.told.add(key);
    g.ui.toast(K === 3 ? `<b>Son sınav açıldı</b><small>${GODS[this.cls].name} seni bekliyor: Eğitim, Evrim</small>` : `<b>Evrim hazır · ${STEPS[K]}</b><small>Eğitim, Evrim sayfasını aç</small>`, 'feat', 6, true);
    g.sfx.chime?.();
  }

  /** Kazanılan adımı yazar ve dönüşümü oynatır. */
  evolve(K) {
    const g = this.game, P = g.player;
    P.train.god = Math.max(P.train.god || 0, K); delete P.train.form;
    P.trainFor = { ...(P.trainFor || {}), [P.cls]: P.train };
    P.recalc(); P.hp = P.maxHp; P.sta = P.maxSta; P.kut = P.maxKut;
    g.save();
    this.scene.play(K);
  }
  /** Evrim sekmesindeki düğme: 1. ve 2. adımda dönüşüm, 3. adımda son sınav. */
  go() {
    const g = this.game, K = Math.min(3, this.step + 1), why = this.busy();
    if (this.step < 3 && !this.ready(K)) return false;
    if (why) { g.ui.toast(why, 'warn', 2.5); return false; }
    g.menu.close();
    if (K < 3) this.evolve(K); else this.startTrial();
    return true;
  }
  /** Görünüş seçimi: kazanılan adımlardan biri ya da 0 (eski hâli). Güç ve hamle değişmez. */
  setForm(k) {
    const P = this.game.player;
    if (k > this.step || k === P.god) return;
    if (P.riding) P.dismount();
    if (k === this.step) delete P.train.form; else P.train.form = k;
    P.trainFor = { ...(P.trainFor || {}), [P.cls]: P.train };
    P.loadModel(); this.game.save();
  }

  // ------------------------------------------------------------------ son sınav
  startTrial() {
    const g = this.game, P = g.player, A = g.arena, c = A.center, cls = P.cls, type = trialType(cls);
    if (this.run) this.endTrial(null);
    if (P.riding) P.dismount();
    P.pos.set(c.x, heightAt(c.x, c.z), c.z + 9); P.facing = Math.PI;
    g.cam.yaw = Math.PI; g.cam.vyaw = undefined; g.cam.pitch = 0.2;
    P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions;
    const e = new Enemy(g, type, c.x, c.z - 7);
    e.summoned = e.arena = e.memory = e.trial = true; e.respawnT = Infinity;
    const soft = this.step < 3 ? 1 - SOFT * Math.min(4, P.train.godL || 0) : 1;
    e.waveK = TRIAL.map((k) => k * soft); e.maxHp = 0; e.rescale(); e.hp = e.maxHp; e.facing = 0;
    A.ring.visible = true;
    this.run = { e, cls, t: 0, wait: 0, on: false };
    g.ui.banner('Son Sınav', `${e.def.name} meydana iniyor. Çemberin içinde kal`);
    g.ui.flash(); g.sfx.drum(); g.sfx.gong?.();
  }

  /** why: null ise sessizce kapanır. */
  endTrial(why) {
    const g = this.game, r = this.run;
    if (!r) return;
    this.run = null; g.arena.ring.visible = false; g.arena.hud.classList.add('hidden');
    if (!r.on) { r.e.dead = true; g.pool.give(r.e, false); } // henüz meydana inmemişti
    else if (!r.e.dead) { g.bossFight.resetBoss(r.e); r.e.dead = true; r.e.hp = 0; r.e.setState('dead'); r.e.mesh.visible = false; r.e.stateT = 99; if (r.e.ring) r.e.ring.visible = false; }
    if (why) g.ui.banner('Sınav Bitti', why);
  }

  /** Arena.onKill'den: true dönerse ölüm bu dövüşe aittir. */
  onKill(e) {
    const r = this.run, g = this.game, P = g.player;
    if (!r) return !!e.trial;
    if (e !== r.e) return true; // çağırdığı gölgeler
    const first = this.step < 3, t = Math.round(r.t * 10) / 10, rec = !P.train.godT || t < P.train.godT;
    if (rec) P.train.godT = t;
    this.endTrial(null);
    if (first) {
      P.train.god = 3; delete P.train.form; delete P.train.godL; // sahneden önce yazılır: oyun kapansa da zafer kaybolmaz
      P.trainFor = { ...(P.trainFor || {}), [P.cls]: P.train };
      g.ui.banner('Sınavı Geçtin', `${e.def.name} diz çöktü. Gücü sana geçiyor`);
      g.save();
      this.after = { t: g.testMode ? 1.2 : 3.4, K: 3, cls: P.cls };
    } else {
      P.gold += 300;
      g.ui.banner(`${e.def.name} Selam Durdu`, `${fmt(t)}${rec ? ' · yeni rekor' : ` · en iyi ${fmt(P.train.godT)}`} · +300 akçe`);
      g.save();
    }
    return true;
  }

  /** Arena.update'ten: sınav sürüyorsa true. */
  updateTrial(dt) {
    const g = this.game, r = this.run, P = g.player;
    if (this.after && !P.dead && (this.after.t -= dt) <= 0) { const K = this.after.K, same = this.after.cls === P.cls; this.after = null; if (same) this.evolve(K); }
    if (!r) return false;
    const A = g.arena, c = A.center;
    if (P.dead) { if (r.on && this.step < 3) P.train.godL = Math.min(4, (P.train.godL || 0) + 1); this.endTrial(`${r.e.def.name} bu kez üstün geldi${this.step < 3 ? '. Ama gücünün bir kısmı kırıldı' : ''}`); return true; }
    if (Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > 27) { this.endTrial('Meydandan uzaklaştın'); return true; }
    if (!r.on) { // tanrının modeli hazır olunca iner: boş meydanda sahne oynamaz
      r.wait += dt;
      if (Math.random() < dt * 14) g.particles.burst(r.e.pos.clone().setY(r.e.pos.y + 0.3), { count: 4, color: r.e.def.fx, speed: 1.4, up: 5, gravity: -1, size: 0.14, life: 1, spread: 2 });
      if (r.wait > 1.2 && (r.e.cm || r.wait > 12)) {
        r.on = true; g.enemies.push(r.e); r.e.aggro();
        g.particles.shockwave(r.e.pos.clone(), 7, r.e.def.fx); g.cam.shake = 0.7; g.sfx.thunder(); g.ui.flash();
      }
    } else if (!g.bossFight.cine && r.e.state !== 'intro') { r.t += dt; A.hold(r.e, dt); }
    A.ring.material.opacity = 0.2 + 0.08 * Math.sin(g.time * 3);
    const best = P.train.godT, txt = `SON SINAV · ${fmt(r.t)}${best ? ` / ${fmt(best)}` : ''}`;
    if (A.hud._t !== txt) { A.hud._t = txt; A.hud.textContent = txt; }
    A.hud.classList.remove('hidden');
    return true;
  }
  /** Yeni oyun ya da başka kayıt: yarım sınav ve bekleyen sahne kalmasın. */
  reset() { this.endTrial(null); this.after = null; this.open = false; this.told.clear(); this.scene.stop(); }

  // ------------------------------------------------------------------ Evrim sekmesi
  /** Tanrının Göktürk harfleriyle adı: ışıklı halka içinde tuval (bir kez çizilir). */
  emblem(cls) {
    const c = document.createElement('canvas'), n = 176, g = c.getContext('2d'), D = GODS[cls], I = GOD_INFO[cls], on = this.step, h = D.ad.length;
    c.width = c.height = n; c.className = 'ev-am'; c.setAttribute('aria-hidden', 'true');
    g.strokeStyle = I.renk; g.shadowColor = I.renk; g.shadowBlur = on ? 14 : 0; g.globalAlpha = on ? 1 : 0.45; g.lineWidth = 3;
    g.beginPath(); g.arc(n / 2, n / 2, 80, 0, 7); g.stroke(); g.lineWidth = 1.4; g.beginPath(); g.arc(n / 2, n / 2, 62, 0, 7); g.stroke();
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + ((i - 1) * Math.PI) / 5, x = n / 2 + 71 * Math.cos(a), y = n / 2 + 71 * Math.sin(a); g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fillStyle = i < on ? I.renk : '#1a120b'; g.fill(); g.stroke(); }
    g.fillStyle = on ? '#fff3dc' : I.renk; const k = Math.min(0.052, 0.115 / h * 1.35);
    for (let i = 0; i < h; i++) harfCiz(g, D.ad[i], n / 2 + ((h - 1) / 2 - i) * k * 640, n / 2, k); // sağdan sola
    return c;
  }

  panel() {
    const P = this.game.player, cls = P.cls, D = GODS[cls], I = GOD_INFO[cls], on = this.step, K = Math.min(3, on + 1), N = on < 3 ? this.needs(K) : [], open = on < 3 && this.ready(K), S = GOD_SURGES[cls];
    const what = ['', 'Gözlerin ve silahın ışır', 'Zırhın değişir, güç halkan döner', 'Tam dönüşüm, yeni büyük hamle'];
    const steps = STEPS.slice(1).map((s, i) => { const n = i + 1; return `<li class="${n <= on ? 'got' : n === on + 1 ? 'next' : ''}"><i>${ROMAN[n]}</i><div><b>${s}</b><small>${what[n]}</small></div></li>`; }).join('');
    const list = N.map((x) => `<li class="${x.ok ? 'ok' : ''}"><b>${x.t}</b><em>${x.ok ? 'Tamam' : x.n > 1 ? `${x.v}/${x.n}` : 'Bekliyor'}</em>${x.ok ? '' : `<small>${x.how}</small>`}</li>`).join('');
    const trial = K === 3 && on < 3 ? `<li class="${open ? 'next' : ''}"><b>Son sınav: ${D.name} ile dövüş</b><em>${open ? 'Açık' : 'Kapalı'}</em>${open ? '' : '<small>Üsttekiler bitince açılır</small>'}</li>` : '';
    const btn = on >= 3 ? `<button data-evo="go"><b>${D.name} ile yeniden dövüş</b> <small>${P.train.godT ? `en iyi ${fmt(P.train.godT)}` : ''}</small></button>`
      : `<button data-evo="go" class="${open ? 'pri' : ''}"${open ? '' : ' disabled'}><b>${K === 3 ? 'Son Sınava Çık' : `${STEPS[K]}: Evril`}</b>${open ? '' : ` <small>${N.filter((x) => !x.ok).length} koşul kaldı</small>`}</button>`;
    const forms = on ? `<div class="ev-form"><span>Görünüş</span>${['Eski hâlim', ...STEPS.slice(1)].slice(0, on + 1).map((s, i) => `<button data-form="${i}" aria-pressed="${i === P.god}">${s}</button>`).join('')}</div>` : '';
    return `<div class="rank evo" style="--gc:${I.renk}"><div class="rank-me ev-me"><b>${D.name}</b><small>${D.title}</small><small class="ev-now">${on ? STEPS[on] : `${CLASSES[cls].name} · henüz uyanmadı`}${on ? ` · can ve hasar +%${on * EVO_FX.dmgPct}` : ''}</small></div>
      <div class="rank-r"><ol class="ev-steps">${steps}</ol>${on < 3 ? `<ul class="ev-need">${list}${trial}</ul>` : `<p class="rank-g on"><b>${S.name}</b> <em>Tanrı Coşkusu</em><br>${S.desc}</p>`}${btn}${forms}
      ${on ? `<p class="rank-n">${evoMount(cls, P.god) ? `Bineğin: ${evoMount(cls, P.god)}. ` : ''}Görünüşünü değiştirsen de gücün ve hamlen kalır.</p>` : `<p class="rank-n">Şimdiki hamlen: ${SURGES[cls].name}. Tanrı olunca yerini ${S.name} alır.</p>`}</div></div>`;
  }
  /** Sekme çizildikten sonra: amblem ve düğmeler. */
  bind(box) {
    box.querySelector('.ev-me')?.prepend(this.emblem(this.cls));
    box.querySelector('[data-evo]')?.addEventListener('click', () => this.go());
    box.querySelectorAll('[data-form]').forEach((b) => { b.onclick = () => { this.setForm(+b.dataset.form); this.game.menu.refresh(); }; });
  }
}
