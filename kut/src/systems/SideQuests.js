import * as THREE from 'three';
import { makeBasat, makeAyse } from '../entities/person.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { NPC } from '../entities/NPC.js';
import { Sagas, SAGA_DEFS } from './Sagas.js';
import { Trials, TRIAL_DEFS } from './Trials.js';

/**
 * Yan görevler ve obanın yeni sakinleri (ana görev zincirine dokunmaz):
 *  - Basat (Tepegöz'ü bilen genç yiğit): "Basat'ın Sınavı": 3 kusursuz kaçış; ödül: güçlü eşya + tecrübe.
 *    Tepegöz'den sonra "Devin Gözü": bossu sersemletip (denge kırma) yen.
 *  - Ayşe Ana (şifacı): "Umay'ın Çiçekleri": Ak Göl kıyısında 6 ışıklı çiçek topla; ödül: +1 kımız tulumu.
 *  - Ozan anlatımı: yeni oyunda ve bölüm geçişlerinde Dede Korkut tarzı kısa anlatı.
 * Durum kayda ('side') yazılır.
 */
const BASAT = 'Basat', AYSE = 'Ayşe Ana';

export const SIDE = [
  {
    id: 's1', giver: 'basat', title: 'Basat\'ın Sınavı', event: 'perfect', count: 3, xp: 300, item: 'rare', post: true,
    need: () => true,
    hint: 'Düşman vurmadan hemen önce kaç',
    offer: [
      [BASAT, 'Selam olsun Alp! Ben Basat. Babam bana derdi ki: kılıcı en güçlü vuran değil, darbeyi en son anda savuşturan kazanır.'],
      [BASAT, 'Düşmanın parlayıp saldırdığı anı kolla. Darbe değmeden hemen önce kaçarsan zaman yavaşlar, ardından vuracağın ilk darbe ağır iner.'],
      [BASAT, 'Bunu üç kez başar, sana Oğuz ustalarının elinden çıkma bir armağan vereyim.'],
    ],
    progress: [[BASAT, 'Turuncu parıltıyı gördüğün an kaç! Henüz üç kusursuz kaçış yapmadın.']],
    done: [
      [BASAT, 'Gördüm seni! Rüzgâr gibi süzüldün. Bu armağan artık senin.'],
      [BASAT, 'Bir gün Tepegöz\'le karşılaşırsan aklında tut: devin dengesini bozan, gözünü de vurur.'],
    ],
  },
  {
    id: 's2', giver: 'ayse', title: 'Umay\'ın Çiçekleri', event: 'herb', count: 6, xp: 250, reward: 'potion',
    need: () => true,
    hint: 'Ak Göl kıyısında ışıldayan çiçekleri topla',
    offer: [
      [AYSE, 'Gel yavrum, otur şöyle ateşin başına. Ben bu obanın şifacısıyım; yaraları Umay Ana\'nın çiçekleriyle sararım.'],
      [AYSE, 'Ak Göl kıyısında geceleri ışıldayan çiçekler biter. Albastılar göle dadandığından beri kimse toplayamıyor.'],
      [AYSE, 'Bana altı tane getir, sana fazladan bir kımız tulumu dikeyim. Yolun uzun, şifan bol olsun.'],
    ],
    progress: [[AYSE, 'Çiçekler Ak Göl kıyısında, yavrum. Üstlerinde ışık oynar, uzaktan görürsün.']],
    done: [
      [AYSE, 'Maşallah, ne güzel kokuyorlar! Al bu tulumu; içindeki kımız Umay Ana\'nın duasıyla mayalandı.'],
      [AYSE, 'Ateşin başına her geldiğinde dolduracağım, merak etme.'],
    ],
  },
  {
    id: 's3', giver: 'basat', title: 'Devin Gözü', event: 'stun', count: 2, xp: 600, item: 'epic', post: true,
    need: (q) => q.state.q3.status === 'done' || q.state.q3.slain,
    hint: 'Bir bossun dengesini iki kez kır (sarı çubuk)',
    offer: [
      [BASAT, 'Tepegöz\'ü sen mi yendin? Obada senden başka konuşulan yok!'],
      [BASAT, 'Yeraltında daha büyükleri var derler: Gulyabani, Şahmeran... Onlara körlemesine dalma.'],
      [BASAT, 'Boss\'un sağlık çubuğunun altındaki sarı çubuk dengesidir. Durmadan vurursan dolar ve dev sersemler. O an vur!'],
      [BASAT, 'İki kez bir devin dengesini kır; sana dedemden kalan yayın kirişini, dövülmüş bir silah olarak vereyim.'],
    ],
    progress: [[BASAT, 'Dengesini kır, Alp! Sarı çubuk dolunca dev diz çöker.']],
    done: [
      [BASAT, 'Artık sana yiğit değil, usta derler. Al bakalım, hak ettin.'],
      [BASAT, 'Dede Korkut gelince adını boylara katacak, göreceksin.'],
    ],
  },
  ...SAGA_DEFS, // iz sürme, eşlik, koruma, koşu ve seçimler
  ...TRIAL_DEFS, // mühür bulmacası, lanetli direkler, tutsak kurtarma, gömü avı
];
const RAR = { good: 'iyi eşya', rare: 'nadir eşya', epic: 'destansı eşya' }, GIVER = { basat: BASAT, ayse: AYSE };
/** Görevin ödülü, oyuncunun okuyacağı biçimde. */
export const prize = (q) => [`${q.xp} EXP`, q.gold && `${q.gold} akçe`, q.ore && `${q.ore} demir`, q.item && RAR[q.item], q.reward === 'potion' && 'fazladan kımız tulumu'].filter(Boolean).join(', ');

// Ozan anlatıları (Dede Korkut tarzı, kısa)
export const TALES = {
  intro: [
    'Ozan der ki:',
    'Bir zamanlar Oğuz boyları bozkırda ak otaglarını kurmuş, Gök Tengri\'ye şükür ederlerdi.',
    'Ama Erlik Han yeraltından baktı; kara kapıları araladı, gölgelerini bozkıra saldı.',
    'Obada davulunu çalan Kam Bögü bir Alp\'in geleceğini gördü...',
    'O Alp sensin. Kutun yüce olsun!',
  ],
  ch2: [
    'Ozan der ki:',
    'Tek gözlü dev düştü; bozkır derin bir nefes aldı.',
    'Ama devin ininin ardında altın bir damga ışıldadı ve yeraltının kapısı açıldı.',
    'Kül yağan topraklarda Erlik\'in mühürleri bekliyordu...',
    'Bölüm II · Kül Kapısı',
  ],
  end: [
    'Ozan der ki:',
    'Şahmeran\'ın zinciri kırıldı, kuyular yine berrak aktı.',
    'Obada kımızlar içildi, kopuzlar çalındı; Alp\'in adı boylara katıldı.',
    'Ama taş kemerin altından soğuk bir yel esti. Yedinci katta biri gülüyordu...',
    'Bölüm III · Yedi Katın Sahibi',
  ],
};

const HERB_GEO = new THREE.IcosahedronGeometry(0.12, 0);
const HERB_MAT = new THREE.MeshBasicMaterial({ color: 0xbfe8ff });
const STEM_GEO = new THREE.CylinderGeometry(0.015, 0.02, 0.45, 4).translate(0, 0.22, 0);
const STEM_MAT = new THREE.MeshLambertMaterial({ color: 0x4d7a3a });

export class SideQuests {
  constructor(game) {
    this.game = game;
    this.state = {};
    for (const q of SIDE) this.state[q.id] = { status: 'locked', progress: 0 };
    this.herbsTaken = [];
    this.told = {};
    // Obanın yeni sakinleri: boş yer bulana kadar aday konumları dene
    const spot = (cands) => cands.find(([x, z]) => game.world.isClear(x, z, 1.4)) || cands[0];
    const [bx, bz] = spot([[-4.6, 5.4], [-5.5, 3.5], [-3.5, 7], [-6.5, 6.5]]);
    const [ax, az] = spot([[6.2, -3.6], [5, -5], [7.5, -2], [4, -6.5]]);
    this.npcs = [
      new NPC(game, { id: 'basat', name: 'Basat', make: makeBasat, x: bx, z: bz, facing: 2.2, anim: 'guard' }),
      new NPC(game, { id: 'ayse', name: 'Ayşe Ana', make: makeAyse, x: ax, z: az, facing: -0.6, anim: 'calm' }),
    ];
    game.npcs.push(...this.npcs);
    this.buildHerbs();
    this.saga = new Sagas(this);
    this.trials = new Trials(this);
    this.narration = document.createElement('div');
    this.narration.className = 'tale hidden';
    document.body.appendChild(this.narration);
  }

  buildHerbs() {
    const g = this.game, L = PLACES.lake;
    this.herbs = new THREE.Group();
    this.herbs.visible = false;
    this.herbPos = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0, tries = 0; i < 8 && tries < 400; tries++) {
      const a = rnd() * Math.PI * 2, r = L.r + 3 + rnd() * 9;
      const x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r, y = heightAt(x, z);
      if (!g.world.isClear(x, z, 1) || this.herbPos.some((p) => Math.hypot(p.x - x, p.z - z) < 5)) continue;
      const herb = new THREE.Group();
      herb.add(new THREE.Mesh(STEM_GEO, STEM_MAT));
      const bloom = new THREE.Mesh(HERB_GEO, HERB_MAT);
      bloom.position.y = 0.5;
      herb.add(bloom);
      herb.position.set(x, y, z);
      this.herbs.add(herb);
      this.herbPos.push(new THREE.Vector3(x, y, z));
      i++;
    }
    g.scene.add(this.herbs);
  }

  serialize() { return { state: JSON.parse(JSON.stringify(this.state)), herbs: this.herbsTaken.slice(), told: { ...this.told } }; }

  load(d) {
    this.saga.clearAll(); this.trials.clearAll();
    if (!d) return;
    for (const q of SIDE) if (d.state?.[q.id]) this.state[q.id] = { ...d.state[q.id] };
    this.herbsTaken = d.herbs || [];
    this.told = d.told || {};
    this.applyRewards();
  }

  reset() {
    for (const q of SIDE) this.state[q.id] = { status: 'locked', progress: 0 };
    this.herbsTaken = []; this.told = {};
    this.saga.clearAll(); this.trials.clearAll();
    this.applyRewards();
  }

  /** Kalıcı ödüller (kayıttan yüklenince de uygulanır). */
  applyRewards() {
    const P = this.game.player, s5 = this.state.s5, s6 = this.state.s6;
    P.maxPotions = 3 + (this.state.s2.status === 'done' ? 1 : 0);
    // Seçimlerin kalıcı sonuçları (Player.recalc kullanır)
    P.sagaFx = { kut: s5.choice === 'bagisla' ? 0.12 : 0, regen: s5.choice === 'bagisla' ? 0.3 : 0, dmg: s5.choice === 'damga' ? 0.06 : 0, mount: s6.best ? 0.06 : 0 };
    P.recalc();
  }

  /** Kilitli görevlerden koşulu sağlananları aç. */
  refresh() {
    for (const q of SIDE) if (this.state[q.id].status === 'locked' && q.need(this.game.quests, this.game)) this.state[q.id].status = 'available';
  }

  owns(id) { return id === 'bogac' || this.npcs.some((n) => n.id === id); }

  markerFor(id) {
    this.refresh();
    for (const q of SIDE) {
      if (q.giver !== id) continue;
      const st = this.state[q.id].status;
      if (st === 'ready') return '?';
    }
    for (const q of SIDE) if (q.giver === id && this.state[q.id].status === 'available') return '!';
    return null;
  }

  active() { return SIDE.filter((q) => ['active', 'ready'].includes(this.state[q.id].status)); }

  talk(id) {
    const g = this.game;
    if (id === 'bogac') return this.saga.trade();
    this.refresh();
    const q = SIDE.find((q) => q.giver === id && this.state[q.id].status === 'ready')
      || SIDE.find((q) => q.giver === id && this.state[q.id].status === 'active')
      || SIDE.find((q) => q.giver === id && this.state[q.id].status === 'available');
    const who = id === 'basat' ? BASAT : AYSE;
    const race = this.state.s6;
    if (!q && id === 'basat' && race.status === 'done') {
      g.ui.choose(BASAT, `Ak Yel Koşusu'nda rekorun ${race.best.toFixed(1)} saniye. Yeniden koşmak ister misin?`, [{ label: 'Koşalım!', note: 'Süreye göre 20-90 akçe' }, { label: 'Başka zaman' }], (i) => { if (!i) this.saga.startAgain(); });
      return;
    }
    if (!q) {
      g.ui.openDialog([[who, id === 'basat' ? 'Kılıcın keskin, yolun açık olsun Alp.' : 'Ateşin başına gel, yorgunluğunu at yavrum.']]);
      return;
    }
    const st = this.state[q.id];
    if (st.status === 'available') {
      g.ui.openDialog(q.offer, () => {
        st.status = 'active'; st.progress = 0;
        if (q.event === 'herb') { st.progress = this.herbsTaken.length; this.herbs.visible = true; g.raven?.guide(PLACES.lake); }
        if (q.event === 'trial') this.trials.begin(q.id);
        g.sfx.quest(); g.ui.banner(`Yan Görev · ${q.title}`, `Ödül: ${prize(q)}`); g.save();
      });
    } else if (st.status === 'active') g.ui.openDialog(q.progress);
    else g.ui.openDialog(typeof q.done === 'function' ? q.done(st) : q.done, () => this.complete(q));
  }

  complete(q) {
    const g = this.game, P = g.player, st = this.state[q.id];
    if (st.status !== 'ready') return; // aynı teslim iki kez işlenmesin
    st.status = 'done';
    g.feats?.on('side');
    g.sfx.quest();
    g.ui.banner('Yan Görev Tamamlandı', q.title);
    P.gainXp(q.xp);
    if (q.gold) { P.gold += q.gold; g.sfx.coin(); g.ui.toast(`+${q.gold} akçe`, 'quest', 3); }
    if (q.ore) P.ore.demir += q.ore;
    if (q.reward === 'potion') { this.applyRewards(); P.potions = P.maxPotions; g.ui.toast(`Kımız tulumu: ${P.maxPotions}`, 'quest', 3); }
    if (q.item) g.loot.grant?.(q.item);
    this.refresh();
    g.save();
  }

  /** Oyun olayları: 'perfect' (kusursuz kaçış), 'stun' (boss dengesi kırıldı). */
  onEvent(ev) {
    for (const q of SIDE) {
      const st = this.state[q.id];
      if (q.event !== ev || st.status !== 'active') continue;
      st.progress = Math.min(q.count, st.progress + 1);
      this.game.ui.toast(`${q.title}: ${st.progress}/${q.count}`, 'quest', 2);
      if (st.progress >= q.count) this.ready(q);
    }
  }

  /** Hedef tamam: uygun görevde kuzgun haberi ve ödülü taşır, ötekinde obaya dönülür. */
  ready(q) {
    const g = this.game, st = this.state[q.id];
    st.status = 'ready'; st.progress = q.count;
    g.sfx.quest(); g.ui.banner('Yan Görev Hedefi Tamam', q.post ? `Kuzgun haberi ${GIVER[q.giver]} için götürüyor` : `Obaya dön: ${GIVER[q.giver]}`); g.save();
  }
  mail(dt) {
    const g = this.game, q = (g.testMode && !g.mailInTest) || Math.hypot(g.player.pos.x, g.player.pos.z) < 25 ? null : SIDE.find((q) => q.post && this.state[q.id].status === 'ready');
    this.wait = q && g.quests.calm() ? (this.wait || 0) + dt : 0;
    if (this.wait < 3) return;
    this.wait = 0;
    g.raven?.caw();
    g.ui.openDialog([['Kuzgun', `Kuzgun bir armağan taşıyor. Kanadının altından ${GIVER[q.giver]} konuşuyor sanki...`], ...(typeof q.done === 'function' ? q.done(this.state[q.id]) : q.done)], () => this.complete(q));
  }

  update(dt) {
    const g = this.game, s2 = this.state.s2;
    this.saga.update(dt); this.trials.update(dt); this.mail(dt);
    this.herbs.visible = s2.status === 'active';
    if (this.herbs.visible) {
      const P = g.player, t = g.time;
      this.herbs.children.forEach((h, i) => {
        if (this.herbsTaken.includes(i)) { h.visible = false; return; }
        h.children[1].position.y = 0.5 + Math.sin(t * 2 + i) * 0.06;
        h.children[1].rotation.y = t + i;
        if (Math.random() < dt * 3) g.particles.burst(h.position.clone().setY(h.position.y + 0.55), { count: 1, color: '#bfe8ff', speed: 0.3, up: 0.8, gravity: 0, size: 0.08, life: 0.9, spread: 0.3 });
        if (P.pos.distanceToSquared(h.position) < 2.6) {
          this.herbsTaken.push(i);
          h.visible = false;
          g.sfx.coin();
          g.particles.burst(h.position.clone().setY(h.position.y + 0.5), { count: 14, color: '#bfe8ff', speed: 2.5, up: 2, gravity: -2, size: 0.1, life: 0.8, spread: 0.4 });
          this.onEvent('herb');
        }
      });
    }
    // Bölüm geçişlerinde ozan anlatısı
    const q = g.quests.state;
    if (q.q4 && ['active', 'ready', 'done'].includes(q.q4.status) && !this.told.ch2) this.tell('ch2');
    if (q.q9?.status === 'done' && !this.told.end) this.tell('end');
  }

  /** Ozan anlatısı: satırlar sırayla belirir; dokunarak geçilir. */
  tell(key) {
    const g = this.game;
    this.told[key] = true;
    if (g.testMode) return;
    const lines = TALES[key];
    this.telling = true;
    const el = this.narration;
    el.innerHTML = lines.map((l, i) => `<p style="animation-delay:${0.3 + i * 1.6}s">${l}</p>`).join('') + '<div class="tale-skip">dokun / tıkla: geç</div>';
    el.classList.remove('hidden', 'out');
    const end = () => {
      clearTimeout(this.taleT); this.telling = false;
      removeEventListener('pointerdown', skip);
      removeEventListener('keydown', skip);
      el.classList.add('out');
      setTimeout(() => el.classList.add('hidden'), 700);
    };
    const t0 = performance.now();
    const skip = () => { if (performance.now() - t0 > 700) end(); };
    addEventListener('pointerdown', skip);
    addEventListener('keydown', skip);
    this.taleT = setTimeout(end, 1000 + lines.length * 1600 + 2600);
  }
}
