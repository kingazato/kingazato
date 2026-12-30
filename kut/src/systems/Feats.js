/**
 * Başarımlar (Ün) ve Günlük Sınavlar — oyuncuyu geri getiren hedefler.
 *  - 30 kolay başarım (Ün) ve isteğe bağlı usta işleri: ilk açıldığında altın çerçeveli bildirim ve ses. Kayıttan bağımsız (localStorage 'kut-feats'),
 *    böylece yeni oyunda da kalır.
 *  - Her gün tarihe göre seçilen 3 sınav (herkes için aynı gün aynı sınavlar): akçe ve tecrübe ödülü.
 * Olaylar: kill(e), perfect, stun, wave(n), tamga(n), level(n), side, elite, boss(type)
 */
const KEY = 'kut-feats';

export const FEATS = [
  { id: 'ilkkan', name: 'İlk Kan', desc: 'İlk düşmanını yen', stat: 'kills', goal: 1 },
  { id: 'avci', name: 'Bozkır Avcısı', desc: '100 düşman yen', stat: 'kills', goal: 100 },
  { id: 'alp', name: 'Alp Er', desc: '500 düşman yen', stat: 'kills', goal: 500, hard: true },
  { id: 'tepegoz', name: 'Tek Gözü Kör Eden', desc: 'Tepegöz\'ü yen', stat: 'boss_tepegoz', goal: 1 },
  { id: 'gulyabani', name: 'Gölge Avcısı', desc: 'Gulyabani\'yi yen', stat: 'boss_gulyabani', goal: 1 },
  { id: 'sahmeran', name: 'Yılan Kıran', desc: 'Şahmeran\'ı yen', stat: 'boss_sahmeran', goal: 1 },
  { id: 'kacis', name: 'Rüzgâr Gibi', desc: '10 kusursuz kaçış yap', stat: 'perfect', goal: 10 },
  { id: 'kacis50', name: 'Değmez Kılıç', desc: '50 kusursuz kaçış yap', stat: 'perfect', goal: 50, hard: true },
  { id: 'karsila', name: 'Çelik Bilek', desc: '10 darbeyi karşıla (tam vuruş anında ağır vur)', stat: 'parry', goal: 10 },
  { id: 'gokavi', name: 'Gök Avcısı', desc: '10 Karakuş yen', stat: 'kill_karakus', goal: 10 },
  { id: 'kat3', name: 'Kapıdan Dönen', desc: 'Erlik\'in 3. katını aş', stat: 'floor', goal: 3, max: true },
  { id: 'kat7', name: 'Yedi Kat İnen', desc: 'Erlik Han\'ı kendi otağında devir', stat: 'floor', goal: 7, max: true },
  { id: 'inis5', name: 'Yeraltının Korkusu', desc: 'Yedi katı 5 kez aş', stat: 'descent', goal: 5, hard: true },
  { id: 'demir5', name: 'Demire Can Veren', desc: 'Bir eşyayı +3\'e çıkar', stat: 'forge', goal: 3, max: true },
  { id: 'demir10', name: 'Ergenekon Ustası', desc: 'Bir eşyayı +10\'a çıkar', stat: 'forge', goal: 10, max: true, hard: true },
  { id: 'gezgin', name: 'Yedi İklim Gezgini', desc: 'Haritadaki bütün bölgeleri keşfet', stat: 'places', goal: 12, max: true },
  { id: 'dost5', name: 'At Dostu', desc: 'Bir binekle dostluğunu 3. dereceye çıkar', stat: 'bond', goal: 3, max: true },
  { id: 'dost10', name: 'Tulpar Yoldaşı', desc: 'Bir binekle dostluğunu 10. dereceye çıkar', stat: 'bond', goal: 10, max: true, hard: true },
  { id: 'oyun', name: 'Toyun Neşesi', desc: '5 el hareketi yap', stat: 'gesture', goal: 5 },
  { id: 'sersem', name: 'Dev Devirici', desc: 'Bossları 3 kez sersemlet', stat: 'stun', goal: 3 },
  { id: 'secki', name: 'Seçkin Avı', desc: '5 seçkin düşman yen', stat: 'elite', goal: 5 },
  { id: 'meydan5', name: 'Meydan Eri', desc: 'Er Meydanı\'nda 5. dalgayı geç', stat: 'wave', goal: 5, max: true },
  { id: 'meydan10', name: 'Meydan Beyi', desc: 'Er Meydanı\'nda 10. dalgayı geç', stat: 'wave', goal: 10, max: true, hard: true },
  { id: 'meydan15', name: 'Meydan Hanı', desc: 'Er Meydanı\'nda 15. dalgayı geç', stat: 'wave', goal: 15, max: true, hard: true },
  { id: 'tamga3', name: 'Tamga Arayıcı', desc: '3 Tamga Taşı bul', stat: 'tamga', goal: 3, max: true },
  { id: 'tamga12', name: 'Boyların Bilgesi', desc: '12 Tamga Taşının hepsini bul', stat: 'tamga', goal: 12, max: true, hard: true },
  { id: 'seviye10', name: 'Yiğitlik Yolu', desc: '10. seviyeye ulaş', stat: 'level', goal: 10, max: true },
  { id: 'seviye20', name: 'Destan Kahramanı', desc: '20. seviyeye ulaş', stat: 'level', goal: 20, max: true },
  { id: 'infaz', name: 'Cellat', desc: '10 düşmanı infaz et (sendeleyene ağır vuruş)', stat: 'exec', goal: 10 },
  { id: 'cosku', name: 'Kutu Taşan', desc: '5 kez Kut Coşkusu kullan', stat: 'surge', goal: 5 },
  { id: 'ani1', name: 'Anıların Alpı', desc: 'Boss Anıları\'nda 3 kademe geç', stat: 'memory', goal: 3, max: true },
  { id: 'ani15', name: 'Devlerin Kâbusu', desc: 'Boss Anıları\'nda 15 kademe geç', stat: 'memory', goal: 15, max: true, hard: true },
  { id: 'raid', name: 'Oba Bekçisi', desc: 'İlk gecede baskını püskürt', stat: 'raid', goal: 1, hard: true },
  { id: 'final', name: 'Göğün Kılıcı', desc: 'Birinci Destan\'ı bitir', stat: 'final', goal: 1 },
  { id: 'final2', name: 'Dokuz Oğlun Korkusu', desc: 'İkinci Destan\'ı bitir', stat: 'final2', goal: 1, hard: true },
  { id: 'final3', name: 'Boş Tahtın Sözü', desc: 'Üçüncü Destan\'ı bitir', stat: 'final3', goal: 1, hard: true },
  { id: 'final4', name: 'Dağı Eriten', desc: 'Dördüncü Destan\'ı bitir', stat: 'final4', goal: 1, hard: true },
  { id: 'final5', name: 'Ay\'ı Geri Getiren', desc: 'Beşinci Destan\'ı bitir', stat: 'final5', goal: 1, hard: true },
  { id: 'final6', name: 'Suyu Çıkaran', desc: 'Altıncı Destan\'ı bitir', stat: 'final6', goal: 1, hard: true },
  { id: 'firtina', name: 'Bozkır Fırtınası', desc: '3 düşmanı art arda yen (çoklu kıyım)', stat: 'multi', goal: 3, max: true },
  { id: 'foto', name: 'Bozkır Ressamı', desc: 'Fotoğraf modunda bir kare çek', stat: 'photo', goal: 1 },
  { id: 'olay', name: 'Bozkırın Koruyucusu', desc: '3 dünya olayını başar (baskın, yıldız, Umay\'ın izi)', stat: 'event', goal: 3, max: true },
  { id: 'secim', name: 'Yazgı Yazan', desc: 'İki yan görevde yazgıyı sen seç', stat: 'choice', goal: 2 },
  { id: 'kosu', name: 'Ak Yel', desc: 'Ak Yel Koşusu\'nu altın sürede bitir', stat: 'race', goal: 1, hard: true },
  { id: 'duello', name: 'Meydan Okuyan', desc: 'Bir arkadaşının meydan puanını geç', stat: 'duel', goal: 1, hard: true },
  { id: 'ocak', name: 'Ocağı Sönmeyen', desc: '7 gün üst üste oyna', stat: 'streak', goal: 7, max: true, hard: true },
  { id: 'usta', name: 'Yolunu Seçen', desc: 'Üç yetenek için uzmanlık seç', stat: 'spec', goal: 3 },
  { id: 'atli', name: 'Atından Eden', desc: '15 Kara Atlı devir', stat: 'kill_suvari', goal: 15, hard: true },
  { id: 'suru', name: 'Sürü Kıran', desc: '30 Kara Börü yen', stat: 'kill_boru', goal: 30, hard: true },
  { id: 'yan', name: 'Obanın Dostu', desc: '3 yan görevi tamamla', stat: 'side', goal: 3 },
];
/** Ün: oynarken kendiliğinden gelen 30 başarım (Tanrı olmanın koşulu). Usta işi: isteğe bağlı, hiçbir şeyi kilitlemez. */
export const EASY = FEATS.filter((f) => !f.hard), HARD = FEATS.filter((f) => f.hard);

/** Günlük sınav havuzu: { id, text(n), stat, n, gold, xp } */
const DAILY = [
  { id: 'k_abasi', text: (n) => `${n} Abası yen`, stat: 'kill_abasi', n: 8, gold: 60, xp: 120 },
  { id: 'k_albasti', text: (n) => `${n} Albastı yen`, stat: 'kill_albasti', n: 6, gold: 70, xp: 140 },
  { id: 'k_boru', text: (n) => `${n} Kara Börü yen`, stat: 'kill_boru', n: 6, gold: 70, xp: 140 },
  { id: 'k_nobetci', text: (n) => `${n} Demir Nöbetçi yen`, stat: 'kill_nobetci', n: 3, gold: 100, xp: 200 },
  { id: 'k_okcu', text: (n) => `${n} Kara Okçu yen`, stat: 'kill_okcu', n: 3, gold: 90, xp: 180 },
  { id: 'k_karakus', text: (n) => `${n} Karakuş yen`, stat: 'kill_karakus', n: 5, gold: 80, xp: 160 },
  { id: 'floor', text: (n) => `Yeraltında ${n}. katı aş`, stat: 'floor', n: 3, gold: 130, xp: 260, max: true },
  { id: 'karsila', text: (n) => `${n} darbeyi karşıla`, stat: 'parry', n: 4, gold: 90, xp: 180 },
  { id: 'k_any', text: (n) => `${n} düşman yen`, stat: 'kills', n: 25, gold: 90, xp: 200 },
  { id: 'perfect', text: (n) => `${n} kusursuz kaçış yap`, stat: 'perfect', n: 5, gold: 80, xp: 160 },
  { id: 'elite', text: (n) => `${n} seçkin düşman yen`, stat: 'elite', n: 2, gold: 120, xp: 220 },
  { id: 'wave', text: (n) => `Er Meydanı'nda ${n}. dalgayı geç`, stat: 'wave', n: 4, gold: 100, xp: 200, max: true },
  { id: 'stun', text: (n) => `Bir bossu ${n} kez sersemlet`, stat: 'stun', n: 2, gold: 110, xp: 220 },
  { id: 'exec', text: (n) => `${n} düşmanı infaz et`, stat: 'exec', n: 5, gold: 100, xp: 200 },
  { id: 'cosku', text: (n) => `${n} kez Kut Coşkusu kullan`, stat: 'surge', n: 3, gold: 100, xp: 200 },
  { id: 'night', text: (n) => `Gece ${n} düşman yen`, stat: 'night', n: 10, gold: 90, xp: 180 },
];

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export class Feats {
  constructor(game) {
    this.game = game;
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* bozuk kayıt */ }
    this.stats = s.stats || {};
    this.got = new Set(s.got || []);
    this.daily = s.daily || null;
    this.streak = s.streak || null;
    this.settle(); this.rollDaily();
  }

  /** Eşiği düşen başarımlar (V54): sayacı çoktan yetmiş olanlar sessizce sayılır. */
  settle() { for (const f of FEATS) if ((this.stats[f.stat] || 0) >= f.goal) this.got.add(f.id); }
  get easy() { return EASY.filter((f) => this.got.has(f.id)).length; }

  /** Kayıt kodu yüklenince depodan yeniden oku. */
  reload() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* bozuk kayıt */ }
    this.stats = s.stats || {}; this.got = new Set(s.got || []); this.daily = s.daily || null; this.streak = s.streak || null;
    this.settle(); this.rollDaily();
  }

  /** Ocak ateşi: üst üste oynanan günler. Günün ilk girişinde ödül; 7 günde bir nadir eşya. */
  visit() {
    const n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), S = this.streak;
    if (S?.last === n) return 0;
    const run = S && S.last === n - 1 ? S.n + 1 : 1;
    this.streak = { last: n, n: run, best: Math.max(run, S?.best || 0) };
    const g = this.game, gold = 20 * Math.min(run, 7), big = run % 7 === 0;
    g.player.gold += gold;
    if (big) g.loot.grant('rare');
    g.ui.toast(run > 1 ? `Ocak ateşin ${run} gündür yanıyor: +${gold} akçe${big ? ' · önüne nadir eşya düştü' : ''}` : `Ocak ateşin yandı: +${gold} akçe. Yarın da gel, ödül büyüsün`, 'quest', 5);
    this.persist();
    this.bump('streak', run, true);
    return run;
  }

  persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ stats: this.stats, got: [...this.got], daily: this.daily, streak: this.streak })); } catch { /* özel kip */ }
  }

  /** Tarihe göre (herkeste aynı) 3 günlük sınav seç; gün değişince yenile. */
  rollDaily() {
    const d = today();
    if (this.daily?.date === d) return;
    let h = 0;
    for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pool = DAILY.slice(), pick = [];
    while (pick.length < 3) { h = (h * 1103515245 + 12345) >>> 0; pick.push(pool.splice(h % pool.length, 1)[0].id); }
    this.daily = { date: d, list: pick.map((id) => ({ id, p: 0, done: false })) };
    this.persist();
  }

  dailyDefs() {
    this.rollDaily();
    return this.daily.list.map((x) => ({ ...DAILY.find((q) => q.id === x.id), ...x }));
  }

  bump(stat, v = 1, max = false) {
    this.stats[stat] = max ? Math.max(this.stats[stat] || 0, v) : (this.stats[stat] || 0) + v;
    // başarımlar
    for (const f of FEATS) {
      if (f.stat !== stat || this.got.has(f.id) || (this.stats[stat] || 0) < f.goal) continue;
      this.got.add(f.id);
      this.announce(f);
    }
    // günlük sınavlar
    this.rollDaily();
    for (const x of this.daily.list) {
      const q = DAILY.find((d) => d.id === x.id);
      if (x.done || q.stat !== stat) continue;
      x.p = q.max ? Math.max(x.p, v) : x.p + v;
      if (x.p >= q.n) {
        x.done = true;
        const g = this.game, P = g.player;
        P.gold += q.gold; const xp = Math.round(q.xp * (1 + 0.12 * P.level)); P.gainXp(xp);
        g.ui.toast(`Günlük sınav tamam: ${q.text(q.n)} · +${q.gold} akçe, +${xp} EXP`, 'quest', 4);
        g.sfx.quest();
      }
    }
    this.persist();
  }

  announce(f) {
    const g = this.game;
    g.ui.toast(`<b>Ün kazandın · ${f.name}</b><small>${f.desc}</small>`, 'feat', 4.5, true);
    g.sfx.loot?.('epic');
    g.buzz?.([30, 50, 30]);
  }

  /** Oyun olayları. */
  on(ev, data) {
    if (this.game.testMode && !this.game.featsInTest) return;
    switch (ev) {
      case 'kill': {
        const e = data;
        if (e.def.boss) this.bump('boss_' + e.type);
        this.bump('kills');
        this.bump('kill_' + e.type);
        if (e.elite) this.bump('elite');
        if ((this.game.world.daylight ?? 1) < 0.3) this.bump('night');
        break;
      }
      case 'perfect': case 'stun': case 'side': case 'exec': case 'photo': case 'choice': case 'race': case 'spec': case 'duel': case 'parry': case 'descent': case 'gesture': case 'raid': case 'final': case 'final2': case 'surge': this.bump(ev); break;
      case 'multi': case 'event': case 'floor': case 'forge': case 'places': case 'bond': case 'memory':
      case 'wave': case 'tamga': case 'level': this.bump(ev, data, true); break;
    }
  }

  get count() { return this.got.size; }

  /** Duraklat ekranı için HTML. */
  html() {
    const d = this.dailyDefs();
    const daily = d.map((q) => `<li class="${q.done ? 'done' : ''}"><span>${q.text(q.n)}</span><em>${q.done ? '✔' : `${Math.min(q.p, q.n)}/${q.n}`}</em></li>`).join('');
    const row = (L) => L.map((f) => `<li class="${this.got.has(f.id) ? 'got' : ''}" title="${f.desc}"><b>${f.name}</b><small>${f.desc}${f.goal > 1 && !this.got.has(f.id) ? ` · ${Math.min(f.goal, this.stats[f.stat] || 0)}/${f.goal}` : ''}</small></li>`).join('');
    return `<div class="fx-col"><div class="sw-title">Günlük Sınavlar${this.streak ? ` · Ocak ateşi ${this.streak.n} gün` : ''}</div><ul class="daily">${daily}</ul></div>`
      + `<div class="fx-col"><div class="sw-title">Ün · ${this.easy}/${EASY.length}</div><ul class="feats">${row(EASY)}</ul><div class="sw-title feats-h">Usta işi · ${this.count - this.easy}/${HARD.length} · isteğe bağlı</div><ul class="feats">${row(HARD)}</ul></div>`;
  }
}
