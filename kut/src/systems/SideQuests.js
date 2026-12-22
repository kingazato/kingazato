import * as THREE from 'three';
import { makeHumanoid, mat, at, box, cone, cyl, sph } from '../world/models.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { NPC } from '../entities/NPC.js';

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
    id: 's1', giver: 'basat', title: 'Basat\'ın Sınavı', event: 'perfect', count: 3, xp: 300, item: 'rare',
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
    id: 's3', giver: 'basat', title: 'Devin Gözü', event: 'stun', count: 2, xp: 600, item: 'epic',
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
];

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
    'Dede Korkut geldi, boy boyladı, soy soyladı: "Bu destan da senin olsun."',
  ],
};

function makeBasat() {
  const g = makeHumanoid({ torso: '#7a2b1e', legs: '#3b2a1c', boots: '#1d140c', skin: '#d0a070', arms: '#5a2016', torsoW: 0.72 });
  const P = g.userData.parts, s = P.s;
  P.body.add(at(box(0.76, 0.14, 0.46, mat('#c9a03a')), 0, P.hipY + 0.06, 0)); // kemer
  P.body.add(at(box(0.78, 0.3, 0.44, mat('#4c5a6b', { metalness: 0.5, roughness: 0.5 })), 0, P.hipY + 0.62, 0)); // göğüs zırhı
  P.body.add(at(cyl(0.035, 0.035, 1.2, mat('#5a3b22'), 6), -0.22, P.hipY + 0.62, -0.26, 0, 0, 0.6)); // sırtta yay
  P.body.add(at(cyl(0.11, 0.09, 0.5, mat('#6b4423'), 8), 0.22, P.hipY + 0.6, -0.27, 0.2, 0, -0.1)); // sadak
  for (let i = 0; i < 4; i++) P.body.add(at(cyl(0.008, 0.008, 0.3, mat('#e8e0c8'), 4), 0.2 + i * 0.02, P.hipY + 0.95, -0.27 - i * 0.01));
  const eye = mat('#1a1208');
  P.headPivot.add(at(sph(0.03, eye, 6, 4), 0.09, 0.03, s.headR * 0.86), at(sph(0.03, eye, 6, 4), -0.09, 0.03, s.headR * 0.86));
  P.headPivot.add(at(cone(0.27, 0.36, mat('#4c5a6b', { metalness: 0.6, roughness: 0.4 }), 10), 0, 0.22, 0)); // sivri miğfer
  P.headPivot.add(at(cyl(0.012, 0.012, 0.22, mat('#c9a03a'), 4), 0, 0.5, 0));
  P.headPivot.add(at(box(0.3, 0.05, 0.05, mat('#2a1a10')), 0, -0.08, s.headR * 0.9)); // bıyık
  return g;
}

function makeAyse() {
  const g = makeHumanoid({ torso: '#2f5a4a', legs: '#2f5a4a', boots: '#3a2817', skin: '#c99a6c', torsoW: 0.62, headR: 0.24 });
  const P = g.userData.parts, s = P.s;
  P.body.add(at(cone(0.52, 1.0, mat('#2f5a4a'), 12), 0, 0.5, 0)); // uzun entari
  P.body.add(at(cone(0.53, 0.2, mat('#a2382c'), 12), 0, 0.12, 0)); // etek nakışı
  P.body.add(at(box(0.6, 0.07, 0.44, mat('#c9a03a')), 0, P.hipY + 0.2, 0)); // kuşak
  const eye = mat('#1a1208');
  P.headPivot.add(at(sph(0.028, eye, 6, 4), 0.085, 0.03, s.headR * 0.86), at(sph(0.028, eye, 6, 4), -0.085, 0.03, s.headR * 0.86));
  P.headPivot.add(at(sph(0.29, mat('#efe7d6'), 12, 8), 0, 0.05, -0.04)); // ak yemeni
  P.headPivot.add(at(cyl(0.27, 0.29, 0.12, mat('#a2382c'), 12), 0, 0.2, -0.02)); // börk bandı
  for (let i = 0; i < 6; i++) P.headPivot.add(at(sph(0.025, mat('#e8c65a', { metalness: 0.7, roughness: 0.3 }), 6, 4), -0.2 + i * 0.08, 0.13, 0.2)); // altın sikkeler
  // Elinde şifa otu demeti
  const herb = new THREE.Group();
  herb.add(at(cyl(0.02, 0.02, 0.25, mat('#4d7a3a'), 5), 0, 0, 0.1, Math.PI / 2));
  for (let i = 0; i < 4; i++) herb.add(at(sph(0.045, mat('#b6e0ff', { emissive: '#7ac8ff', emissiveIntensity: 0.6 }), 6, 4), (i - 1.5) * 0.04, 0.02, 0.24));
  P.handR.add(herb);
  return g;
}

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
    if (!d) return;
    for (const q of SIDE) if (d.state?.[q.id]) this.state[q.id] = { ...d.state[q.id] };
    this.herbsTaken = d.herbs || [];
    this.told = d.told || {};
    this.applyRewards();
  }

  reset() {
    for (const q of SIDE) this.state[q.id] = { status: 'locked', progress: 0 };
    this.herbsTaken = []; this.told = {};
    this.applyRewards();
  }

  /** Kalıcı ödüller (kayıttan yüklenince de uygulanır). */
  applyRewards() {
    this.game.player.maxPotions = 3 + (this.state.s2.status === 'done' ? 1 : 0);
  }

  /** Kilitli görevlerden koşulu sağlananları aç. */
  refresh() {
    for (const q of SIDE) if (this.state[q.id].status === 'locked' && q.need(this.game.quests)) this.state[q.id].status = 'available';
  }

  owns(id) { return this.npcs.some((n) => n.id === id); }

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
    this.refresh();
    const q = SIDE.find((q) => q.giver === id && this.state[q.id].status === 'ready')
      || SIDE.find((q) => q.giver === id && this.state[q.id].status === 'active')
      || SIDE.find((q) => q.giver === id && this.state[q.id].status === 'available');
    const who = id === 'basat' ? BASAT : AYSE;
    if (!q) {
      g.ui.openDialog([[who, id === 'basat' ? 'Kılıcın keskin, yolun açık olsun Alp.' : 'Ateşin başına gel, yorgunluğunu at yavrum.']]);
      return;
    }
    const st = this.state[q.id];
    if (st.status === 'available') {
      g.ui.openDialog(q.offer, () => {
        st.status = 'active'; st.progress = 0;
        if (q.event === 'herb') { st.progress = this.herbsTaken.length; this.herbs.visible = true; g.raven?.guide(PLACES.lake); }
        g.sfx.quest(); g.ui.banner('Yan Görev', q.title); g.save();
      });
    } else if (st.status === 'active') g.ui.openDialog(q.progress);
    else g.ui.openDialog(q.done, () => this.complete(q));
  }

  complete(q) {
    const g = this.game, P = g.player, st = this.state[q.id];
    st.status = 'done';
    g.sfx.quest();
    g.ui.banner('Yan Görev Tamamlandı', q.title);
    P.gainXp(q.xp);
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
      if (st.progress >= q.count) { st.status = 'ready'; this.game.sfx.quest(); this.game.ui.banner('Yan Görev Hedefi Tamam', `Obaya dön: ${q.giver === 'basat' ? 'Basat' : 'Ayşe Ana'}`); this.game.save(); }
    }
  }

  update(dt) {
    const g = this.game, s2 = this.state.s2;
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
    if (g.quests.allDone() && !this.told.end) this.tell('end');
  }

  /** Ozan anlatısı: satırlar sırayla belirir; dokunarak geçilir. */
  tell(key) {
    const g = this.game;
    this.told[key] = true;
    if (g.testMode) return;
    const lines = TALES[key];
    const el = this.narration;
    el.innerHTML = lines.map((l, i) => `<p style="animation-delay:${0.3 + i * 1.6}s">${l}</p>`).join('') + '<div class="tale-skip">dokun / tıkla: geç</div>';
    el.classList.remove('hidden', 'out');
    const end = () => {
      clearTimeout(this.taleT);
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
