import * as THREE from 'three';
import { softBeam } from '../world/beam.js';
import { heightAt } from '../world/Terrain.js';
import { Enemy, ENEMY_TYPES } from '../entities/Enemy.js';
import { NPC } from '../entities/NPC.js';
import { makeBogac } from '../entities/kisi.js';
import { CharacterModel } from '../entities/CharacterModel.js';
import { tut } from '../entities/dusmanTutus.js';

/**
 * Uzun yan görevler: birbirinden farklı hedefler ve sonucu kalıcı seçimler.
 *  - s4 "Kayıp Kervan": iz sürme, pusu, SEÇİM, obaya eşlik. (Obaya getirirsen Boğaç tezgâh açar.)
 *  - s5 "Gölgeye Düşen Çırak": ruh ateşini koruma, SEÇİM: bağışla (kut) ya da damgasını al (güç).
 *  - s6 "Ak Yel Koşusu": binekle kapılardan geçilen zamana karşı koşu; yeniden koşulur, rekor saklanır.
 * SideQuests bunları kendi listesinde tutar (veren kişi, konuşmalar); burada yalnız sahadaki kısım yürür.
 */
const AYSE = 'Ayşe Ana', BASAT = 'Basat', BOGAC = 'Boğaç', KARACA = 'Karaca';

export const SAGA_DEFS = [
  {
    id: 's4', giver: 'ayse', title: 'Kayıp Kervan', event: 'saga', count: 5, xp: 450, item: 'rare',
    need: (q, g) => g.player.level >= 3,
    line: (st) => ['Kırık tekerleği bul', 'İzleri sür', 'Kervanı bul', 'Börüleri yen', 'Boğaç\'ı obaya götür'][Math.min(4, st.progress)],
    offer: [
      [AYSE, 'Yavrum, içim rahat değil. Tuz ve kumaş getiren Boğaç\'ın kervanı üç gündür gecikti.'],
      [AYSE, 'Dün gece Kara Börülerin ulumasını duydum. Batı yolunda bir araba tekerleği görmüşler.'],
      [AYSE, 'İzini sür, ne olduğunu öğren. Sağsa Umay\'a şükrederiz, değilse yasını tutarız.'],
    ],
    progress: [[AYSE, 'Batı yolundaki izleri takip et yavrum. Işık sütunu yolunu gösterir.']],
    done: (st) => (st.choice === 'obaya'
      ? [[AYSE, 'Boğaç\'ı sağ salim getirdin! Çocukları bütün gece ateşin başında onu bekledi.'], [AYSE, 'Obada tezgâhını kurdu bile. Akçen varsa sana en iyi malını ayırır.']]
      : [[AYSE, 'Demek sandığı alıp onu yalnız bıraktın... Boğaç yaya döndü ama bir daha bu obaya uğramaz.'], [AYSE, 'Seni yargılamam yavrum. Yalnız unutma: akçe biter, ad kalır.']]),
  },
  {
    id: 's5', giver: 'ayse', title: 'Gölgeye Düşen Çırak', event: 'saga', count: 3, xp: 800, item: 'epic',
    need: (q, g) => g.player.level >= 5 && g.side.state.s2.status === 'done',
    line: (st) => ['Gök Tapınağı\'nda Karaca\'yı bul', 'Ruh ateşini koru', 'Karaca\'nın yazgısına karar ver'][Math.min(2, st.progress)],
    offer: [
      [AYSE, 'Sana kimseye anlatmadığım bir şey söyleyeyim. Bir çırağım vardı: Karaca. Ellerinde şifa, dilinde dua vardı.'],
      [AYSE, 'Kardeşi öldüğünde onu geri getirmek için Erlik\'in kapısını çaldı. Şimdi Kara Kam olmuş, Gök Tapınağı\'nda tek başına ağlıyor.'],
      [AYSE, 'Git, yüzüne bak. İçinde bir damla ışık kaldıysa söndürme.'],
    ],
    progress: [[AYSE, 'Karaca batıda, Gök Tapınağı\'nda. Ona Ayşe Ana gönderdi de.']],
    done: (st) => (st.choice === 'bagisla'
      ? [[AYSE, 'Onu bağışladın... Bu sabah tapınaktan davul sesi geldi. Eski günlerdeki gibi, şifa için çalıyordu.'], [AYSE, 'Karaca\'nın duası artık seninle: kutun daha derin, daha çabuk dolar.']]
      : [[AYSE, 'Damgasını sökmüşsün. Karaca artık ne şifacı ne kam; sıradan bir çoban gibi yaşayacak.'], [AYSE, 'Belki en doğrusu buydu. O gücü taşıyacak omuz sende var, dikkatli ol.']]),
  },
  {
    id: 's6', giver: 'basat', title: 'Ak Yel Koşusu', event: 'saga', count: 1, xp: 350, item: 'rare', again: true,
    need: (q, g) => g.player.level >= 2 && g.side.state.s1.status !== 'available',
    line: (st) => st.running || 'Bineğinle başlangıç kapısına git',
    offer: [
      [BASAT, 'Bineğin güzel ama rüzgârı yakalayabilir mi? Atalarımız her bahar obanın çevresinde Ak Yel Koşusu\'nu yapardı.'],
      [BASAT, 'On kapı var. Bineğinle hepsinden sırayla geç. Süren ne kadar kısaysa adın o kadar uzun anılır.'],
      [BASAT, 'Bitirirsen bineğine Ak Yel nalı çakarım: bir daha hiçbir at sana yetişemez.'],
    ],
    progress: [[BASAT, 'Başlangıç kapısı obanın hemen kuzeydoğusunda. Bineğinden inersen koşu biter!']],
    done: [[BASAT, 'Toz bile kaldıramadılar ardından! Al, Ak Yel nalı bineğinin hakkıdır.'], [BASAT, 'Rekorunu kırmak istersen yine gel, kapılar hep orada.']],
  },
];

const COURSE = [[30, -22], [50, -4], [56, 26], [38, 54], [4, 70], [-32, 62], [-60, 38], [-66, 2], [-44, -32], [-10, -46]];
const GOLD = 0xffd36a, SOUL = 0xb04bff;
/** Uzun görevler ve sahadaki işleri. */
const STAGE = { s4: 'caravan', s5: 'apprentice', s6: 'race' };

export class Sagas {
  constructor(side) {
    this.side = side; this.game = side.game;
    this.run = null; // etkin koşu
    this.foes = [];
    const beam = new THREE.CylinderGeometry(0.4, 0.75, 46, 14, 1, true).translate(0, 23, 0);
    this.beam = new THREE.Mesh(beam, softBeam(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, forceSinglePass: true })));
    this.beam.visible = false; this.beam.frustumCulled = false;
    this.game.scene.add(this.beam);
    this.target = null;
  }

  st(id) { return this.side.state[id]; }
  on(id) { return this.side.running(id); }

  /** Noktanın yakınında açık bir yer. */
  clear(x, z, r = 1.6) {
    const w = this.game.world;
    for (let i = 0; i < 420; i++) {
      const a = i * 2.4, d = 0.7 * Math.sqrt(i), px = x + d * Math.cos(a), pz = z + d * Math.sin(a);
      if (w.canWalk(px, pz) && w.isClear(px, pz, r)) return new THREE.Vector3(px, heightAt(px, pz), pz);
    }
    return new THREE.Vector3(x, heightAt(x, z), z);
  }

  aim(p, color = GOLD) {
    this.target = p;
    this.beam.visible = !!p && this.lit();
    if (p) { this.beam.position.set(p.x, heightAt(p.x, p.z), p.z); this.beam.material.color.setHex(color); }
  }

  /** Işık sütunu yalnız yönelinen görevindir; süren başka görev varken iki sütun yolu karıştırıyordu. */
  lit() { const L = this.side.lead; return !L || L === this.cur; }

  mapMark() { return this.target ? { x: this.target.x, z: this.target.z, r: 3, color: '#ffd36a' } : null; }

  /** Görev ilerledi: sayaç, ses, kayıt. */
  step(id, n, text) {
    const g = this.game, st = this.st(id);
    st.progress = n;
    this.setup = null;
    if (text) g.ui.toast(text, 'quest', 4);
    g.sfx.quest();
    g.save();
  }

  ready(id) {
    const g = this.game, q = SAGA_DEFS.find((d) => d.id === id), st = this.st(id);
    st.status = 'ready'; st.progress = q.count;
    this.aim(null); this.setup = null;
    this.side.applyRewards();
    g.sfx.quest();
    g.ui.banner('Yan Görev Hedefi Tamam', `Obaya dön: ${q.giver === 'basat' ? 'Basat' : 'Ayşe Ana'}`);
    g.save();
  }

  spawn(type, x, z, r = 4, elite = null) {
    const g = this.game, c = this.clear(x, z, 1.2), p = g.safeSpot(c.x, c.z, 10), e = new Enemy(g, type, p.x, p.z);
    e.summoned = true; e.saga = true; e.respawnT = Infinity;
    if (elite) { e.setElite(elite); e.rescale(); e.hp = e.maxHp; }
    g.enemies.push(e); this.foes.push(e);
    g.particles.burst(e.pos.clone().setY(e.pos.y + 0.6), { count: 14, color: '#3a3040', speed: 3, up: 2, size: 0.2, life: 0.8, spread: 1 });
    return e;
  }

  clearFoes() {
    for (const e of this.foes) if (!e.dead) { e.dead = true; e.hp = 0; e.mesh.visible = false; e.stateT = 99; e.respawnT = Infinity; if (e.ring) e.ring.visible = false; }
    this.foes = [];
  }

  /** Yeni oyun ya da yükleme: sahadaki her şeyi kaldır. */
  clearAll() {
    this.clearFoes(); this.aim(null); this.setup = null; this.stopRace();
    for (const k of ['cart', 'trader', 'karaca', 'fire', 'gates']) { this[k]?.mesh ? this[k].mesh.removeFromParent() : this[k]?.removeFromParent?.(); this[k] = null; }
    const g = this.game;
    if (this.shop) { this.shop.mesh.removeFromParent(); g.npcs.splice(g.npcs.indexOf(this.shop), 1); this.shop.col && (this.shop.col.r = -1); this.shop = null; }
  }

  update(dt) {
    const g = this.game, P = g.player;
    if (this.st('s4').choice === 'obaya' && ['ready', 'done'].includes(this.st('s4').status) && !this.shop) this.settle();
    this.beam.material.opacity = 0.1 + 0.04 * Math.sin(g.time * 3);
    if (P.dead) { if (this.foes.length) this.clearFoes(); this.setup = null; this.stopRace(); return; }
    // Sahada aynı anda tek uzun görev yürür (hedef, kurulum ve düşmanlar ortak): başlamış koşu, yoksa yönelinen, yoksa süren ilk görev
    const lead = this.side.lead, cur = this.run ? 's6' : STAGE[lead] ? lead : Object.keys(STAGE).find((id) => this.on(id)) || null;
    if (cur !== this.cur) this.shift(cur);
    if (cur) { this[STAGE[cur]](dt); this.beam.visible = !!this.target && this.lit(); } else if (this.target) this.aim(null);
    this.idle(dt);
  }

  /** Başka göreve geçerken eskisinin sahadaki işi toplanır; ona dönülünce kaldığı adımdan yeniden kurulur. */
  shift(cur) {
    this.cur = cur; this.setup = null;
    this.clearFoes(); this.aim(null);
    if (this.gates) this.gates.visible = cur === 's6';
  }

  near(p, r) { const P = this.game.player.pos; return !this.game.ui.dialogOpen && (P.x - p.x) ** 2 + (P.z - p.z) ** 2 < r * r; }

  /** Uzaktaki görev kişilerini çizmemek ve kıpırdatmak için. */
  idle(dt) {
    const g = this.game;
    if (this.karaca) { this.karaca.t += dt; const k = this.karaca, P = g.player.pos; k.mesh.visible = k.mesh.position.distanceToSquared(P) < 6400;
      if (k.mesh.visible) { k.mesh.rotation.y = Math.atan2(P.x - k.mesh.position.x, P.z - k.mesh.position.z); k.body.userData.act(k.t, 0, this.st('s5').progress === 1 ? 0.8 : 0, 0, k.fake); } }
  }

  // ---------------------------------------------------------------- s4 Kayıp Kervan
  caravan(dt) {
    const g = this.game, P = g.player, st = this.st('s4');
    this.trail ??= [this.clear(-26, -18), this.clear(-42, -28), this.clear(-56, -38, 5.5)];
    if (this.setup !== 's4' + st.progress) {
      this.setup = 's4' + st.progress;
      if (st.progress <= 2) this.aim(this.trail[st.progress]);
      this.buildTrail();
      if (st.progress >= 2) this.placeTrader(st.progress === 4);
      if (st.progress === 3) { this.clearFoes(); const c = this.trail[2]; for (const [x, z] of [[7, 4], [-6, 6], [3, -8]]) this.spawn('boru', c.x + x, c.z + z).aggro(); this.aim(null); g.ui.banner('Pusu!', 'Börüler kervanı sarmış'); g.sfx.howl?.(); }
      if (st.progress === 4) { this.ambushed = false; this.aim(new THREE.Vector3(3, 0, -9)); }
      if (st.progress < 3) g.raven?.guide(this.trail[st.progress]);
    }
    if (st.progress <= 1 && this.near(this.trail[st.progress], 3.2)) {
      const i = st.progress;
      g.ui.openDialog(i === 0
        ? [['İz', 'Kırık bir araba tekerleği. Dingilde derin diş izleri var; bu bir insan işi değil.'], ['İz', 'Toprakta pençe izleri ve sürüklenmiş çuvallar batıya gidiyor.']]
        : [['İz', 'Çalıya takılmış al bir kumaş parçası. Boğaç\'ın kumaşlarındaki kuş nakışı üstünde.'], ['İz', 'Yanında taze ayak izleri: biri koşmuş, bir topal kalmış. Hâlâ sağ olabilir!']],
      () => this.step('s4', i + 1, i ? 'Kervan yakında olmalı' : 'İzler batıya gidiyor'));
    } else if (st.progress === 2 && this.near(this.trail[2], 7)) {
      g.ui.openDialog([[BOGAC, 'Alp! Dur, yaklaşma! Onlar hâlâ burada, kokumu alıyorlar...'], [BOGAC, 'Arkana bak!']], () => this.step('s4', 3));
    } else if (st.progress === 3 && this.foes.length && this.foes.every((e) => e.dead) && this.near(this.trail[2], 9)) {
      this.foes = [];
      g.ui.openDialog([
        [BOGAC, 'Tengri seni gönderdi... Atlarım öldü, bacağım yaralı. Yalnız yürüsem obaya varamam.'],
        [BOGAC, 'Şu sandıkta kervanın bütün kazancı var. Beni obaya götür, tezgâhımı orada kurayım; ya da... al sandığı, beni burada bırak.'],
      ], () => g.ui.choose(BOGAC, 'Karar senin, Alp. Hangisi?', [
        { label: 'Seni obaya götüreceğim', note: 'Eşlik et · Boğaç obada tezgâh açar' },
        { label: 'Sandığı alıyorum', note: 'Hemen 260 akçe · Boğaç bir daha dönmez' },
      ], (i) => {
        st.choice = i ? 'sandik' : 'obaya';
        g.feats?.on('choice');
        if (i) { P.gold += 260; g.sfx.coin(); g.ui.toast('+260 akçe', 'quest', 3); this.trader?.mesh.removeFromParent(); this.trader = null; this.ready('s4'); }
        else this.step('s4', 4, 'Boğaç seni izliyor. Çok uzaklaşma!');
      }));
    } else if (st.progress === 4) this.escort(dt);
  }

  buildTrail() {
    if (this.cart) return;
    const G = (this.cart = new THREE.Group()), wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 0.9 }), cloth = new THREE.MeshStandardMaterial({ color: 0x9c2b26, roughness: 0.95, side: THREE.DoubleSide }), iron = new THREE.MeshStandardMaterial({ color: 0x4a4a50, roughness: 0.5, metalness: 0.6 });
    const add = (geo, m, p, r = [0, 0, 0], parent = G) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
    const wheel = (p, rot, broken) => {
      const w = new THREE.Group(); w.position.set(...p); w.rotation.set(...rot); G.add(w);
      add(new THREE.TorusGeometry(0.62, 0.06, 8, 26, broken ? 4.6 : Math.PI * 2), wood, [0, 0, 0], [0, 0, 0], w);
      add(new THREE.TorusGeometry(0.67, 0.02, 6, 26, broken ? 4.6 : Math.PI * 2), iron, [0, 0, 0], [0, 0, 0], w);
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10), wood, [0, 0, 0], [Math.PI / 2, 0, 0], w);
      for (let i = 0; i < (broken ? 5 : 8); i++) { const a = (i / 8) * Math.PI * 2; add(new THREE.CylinderGeometry(0.025, 0.03, 0.54, 6), wood, [0.33 * Math.cos(a), 0.33 * Math.sin(a), 0], [0, 0, a - Math.PI / 2], w); }
    };
    const [a, b, c] = this.trail;
    wheel([a.x, a.y + 0.12, a.z], [Math.PI / 2 - 0.12, 0, 0.4], true);
    for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.24, 10, 8).scale(1.2, 0.7, 1), new THREE.MeshStandardMaterial({ color: 0xb59a6c, roughness: 1 }), [a.x + 1 + i * 0.4, a.y + 0.15, a.z + 0.6 - i * 0.7]);
    add(new THREE.PlaneGeometry(0.9, 0.6, 6, 4), cloth, [b.x, b.y + 0.35, b.z], [-0.9, 0.4, 0.3]);
    add(new THREE.CylinderGeometry(0.02, 0.03, 0.7, 5), wood, [b.x - 0.35, b.y + 0.3, b.z], [0.2, 0, 0.3]);
    // Devrilmiş araba, sandık ve kumaş topları
    const cart = new THREE.Group(); cart.position.copy(c).setY(c.y + 0.55); cart.rotation.set(0, 0.7, 1.15); G.add(cart);
    for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.28, 0.06, 2.5), wood, [-0.6 + i * 0.3, 0, 0], [0, 0, 0], cart);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.05, 0.62, 0.1), wood, [s * 0.75, 0.3, -1.1 + i * 0.73], [0, 0, -s * 0.12], cart);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.12, 2.5), wood, [s * 0.79, 0.55, 0], [0, 0, 0], cart);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.035, 0.045, 2, 7), wood, [s * 0.4, 0, 2.1], [Math.PI / 2, 0, 0], cart);
    const cover = add(new THREE.CylinderGeometry(0.85, 0.85, 2.2, 18, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd9c9a4, roughness: 1, side: THREE.DoubleSide }), [0, 0.55, 0], [Math.PI / 2, Math.PI / 2, 0], cart); cover.rotation.set(-Math.PI / 2, 0, Math.PI / 2); cover.rotation.set(Math.PI / 2, Math.PI, 0);
    wheel([c.x + 1.3, c.y + 0.6, c.z + 1.1], [0.2, 0.9, 0]);
    const cols = [0x9c2b26, 0x2f5a7a, 0xc9973a];
    for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 12), new THREE.MeshStandardMaterial({ color: cols[i % 3], roughness: 0.95 }), [c.x - 1.4 + (i % 3) * 0.36, c.y + 0.17 + Math.floor(i / 3) * 0.28, c.z - 1.5], [Math.PI / 2, 0, 0.3]);
    const chest = add(new THREE.BoxGeometry(0.8, 0.45, 0.5), wood, [c.x + 1.6, c.y + 0.24, c.z - 0.9], [0, 0.5, 0]);
    add(new THREE.CylinderGeometry(0.25, 0.25, 0.8, 12, 1, false, 0, Math.PI), wood, [0, 0.22, 0], [0, 0, Math.PI / 2], chest);
    for (const s of [-0.28, 0.28]) add(new THREE.BoxGeometry(0.05, 0.47, 0.52), iron, [s, 0, 0], [0, 0, 0], chest);
    this.game.scene.add(G);
  }

  placeTrader(walk) {
    const c = this.trail[2];
    if (!this.trader) {
      const mesh = makeBogac();
      this.trader = { mesh, pos: new THREE.Vector3(), t: 0, v: 0, face: 0 };
      this.game.scene.add(mesh);
      this.trader.pos.copy(this.clear(c.x + 2.6, c.z + 0.4, 0.8));
    }
    this.trader.mesh.position.copy(this.trader.pos);
    this.trader.mesh.rotation.y = this.trader.face = Math.atan2(this.game.player.pos.x - this.trader.pos.x, this.game.player.pos.z - this.trader.pos.z);
    this.trader.walk = walk;
  }

  escort(dt) {
    const g = this.game, P = g.player, T = this.trader, w = g.world;
    if (!T) return this.placeTrader(true);
    const dx = P.pos.x - T.pos.x, dz = P.pos.z - T.pos.z, d = Math.hypot(dx, dz);
    const danger = g.enemies.some((e) => !e.dead && e.engaged && e.pos.distanceToSquared(T.pos) < 196);
    const want = danger || d > 34 ? 0 : d > 3.2 ? Math.min(6.4, 2 + (d - 3) * 1.4) : 0;
    T.v += (want - T.v) * Math.min(1, dt * 5);
    if (T.v > 0.1) { T.face = Math.atan2(dx, dz); w.move(T.pos, Math.sin(T.face) * T.v * dt, Math.cos(T.face) * T.v * dt, 0.45); }
    if (d > 60) T.pos.copy(this.clear(P.pos.x - Math.sin(P.facing) * 6, P.pos.z - Math.cos(P.facing) * 6, 0.8)); // yolda takılırsa yetişsin
    T.pos.y = heightAt(T.pos.x, T.pos.z);
    T.t += dt * (0.8 + T.v * 1.1);
    const K = T.mesh.userData.kisi, el = K && !K.yedek, p = T.mesh.userData.parts, s = Math.sin(T.t * 3.6), k = Math.min(1, T.v / 3);
    T.mesh.position.copy(T.pos); if (!el) T.mesh.position.y += Math.abs(s) * 0.05 * k - (danger ? 0.18 : 0);
    T.mesh.rotation.y += Math.atan2(Math.sin(T.face - T.mesh.rotation.y), Math.cos(T.face - T.mesh.rotation.y)) * Math.min(1, dt * 6);
    if (el) K.update(dt, { v: T.v, korku: danger ? 1 : 0, uzak: d });
    else if (p) { p.armR.rotation.x = -0.15 + s * 0.5 * k - (danger ? 1.6 : 0); p.armL.rotation.x = -0.35 - s * 0.35 * k - (danger ? 1.5 : 0); p.body.rotation.z = s * 0.045 * k; p.body.rotation.x = danger ? 0.35 : 0.06 + 0.05 * k; p.headPivot.rotation.x = danger ? 0.3 : 0; }
    if (d > 24 && !danger) { this.warnT = (this.warnT || 0) - dt; if (this.warnT <= 0) { this.warnT = 5; g.ui.toast('Boğaç geride kaldı, onu bekle', 'warn', 2); } }
    // Yol yarılanınca ikinci pusu
    if (!this.ambushed && Math.hypot(T.pos.x, T.pos.z) < 40 && d < 20) {
      this.ambushed = true; this.clearFoes();
      const a = Math.atan2(-T.pos.x, -T.pos.z);
      for (const [t, o] of [['abasi', -0.5], ['boru', 0], ['abasi', 0.5]]) this.spawn(t, T.pos.x + Math.sin(a + o) * 11, T.pos.z + Math.cos(a + o) * 11).aggro();
      g.ui.banner('Yağmacılar!', 'Boğaç\'ı koru');
    }
    if (Math.hypot(T.pos.x, T.pos.z) < 17 && this.foes.every((e) => e.dead)) {
      g.ui.openDialog([[BOGAC, 'Ateşin kokusu... Obadayız! Ömrüm boyunca bu yolu unutmam Alp.'], [BOGAC, 'Tezgâhımı şuraya kuracağım. Sana en iyi malımı, dost fiyatına!']], () => {
        T.mesh.removeFromParent(); this.trader = null; this.foes = [];
        this.settle(); this.ready('s4');
      });
    }
  }

  /** Boğaç obaya yerleşir: akçeyle eşya satan tüccar. */
  settle() {
    if (this.shop) return;
    const g = this.game, p = this.clear(9.5, 7.5, 1.3);
    this.shop = new NPC(g, { id: 'bogac', name: 'Tüccar Boğaç', make: makeBogac, x: p.x, z: p.z, facing: Math.atan2(-p.x, -p.z), anim: 'calm' });
    g.npcs.push(this.shop);
  }

  trade() {
    const g = this.game, P = g.player, L = P.level, price = [40 + L * 12, 110 + L * 30, 320 + L * 80];
    g.ui.choose(BOGAC, `Hoş geldin dostum! Kesende ${P.gold} akçe var. Ne istersin?`, [
      { label: `Sağlam eşya · ${price[0]} akçe`, note: 'İyi nadirlikte' }, { label: `Nadir eşya · ${price[1]} akçe`, note: 'Güçlü özellikler' }, { label: `Destansı eşya · ${price[2]} akçe`, note: 'Kervanın gözbebeği' }, { label: 'Şimdilik bakıyorum' },
    ], (i) => {
      if (i > 2) return;
      if (P.gold < price[i]) { g.ui.toast('Akçen yetmiyor', 'warn', 2); return; }
      P.gold -= price[i];
      g.loot.grant(['good', 'rare', 'epic'][i]);
      g.sfx.coin(); g.save();
    });
  }

  // ---------------------------------------------------------------- s5 Gölgeye Düşen Çırak
  apprentice(dt) {
    const g = this.game, P = g.player, st = this.st('s5');
    this.altar ??= this.clear(-132, 48, 3);
    if (this.setup !== 's5' + st.progress) {
      this.setup = 's5' + st.progress;
      this.aim(this.altar, SOUL);
      if (st.progress === 0) g.raven?.guide(this.altar);
      this.buildAltar();
      if (st.progress === 1) { this.clearFoes(); this.heat = 100; this.left = 45; this.waveT = 1.5; }
    }
    if (st.progress === 0 && this.near(this.karaca.mesh.position, 5)) {
      g.ui.openDialog([
        [KARACA, 'Uzak dur! Erlik adımı biliyor artık... Kim gönderdi seni?'],
        [P.name || 'Alp', 'Ayşe Ana gönderdi. Seni hâlâ çırağı sayıyor.'],
        [KARACA, 'Ayşe Ana... Bu mor ateşte kardeşimin son nefesi yanıyor. Sönerse onu bir kez daha yitiririm.'],
        [KARACA, 'Erlik ateşi geri istiyor. Gölgeleri geliyor! Bana yardım et, ateşi kırk beş nefes koru; sonra yazgımı sen seç.'],
      ], () => { this.step('s5', 1); g.ui.banner('Ruh Ateşi', 'Düşmanları ateşten uzak tut'); g.sfx.drum(); });
    } else if (st.progress === 1) this.defend(dt);
    else if (st.progress === 2 && this.near(this.karaca.mesh.position, 7)) {
      g.ui.openDialog([
        [KARACA, 'Durdu... Fısıltılar durdu. İlk kez kendi sesimi duyuyorum.'],
        [KARACA, 'Kardeşim ateşten bana baktı ve gülümsedi. Artık gitmesine izin verebilirim.'],
        [KARACA, 'Ama Erlik\'in damgası hâlâ bileğimde. Onu sök, gücü senin olsun; ben sıradan biri olurum. Ya da beni bağışla, bu gücü şifaya çevireyim.'],
      ], () => g.ui.choose(KARACA, 'Yazgım senin elinde.', [
        { label: 'Seni bağışlıyorum', note: 'Kalıcı: kut +%12, kut yenilenmesi +%30' },
        { label: 'Damganı söküyorum', note: 'Kalıcı: hasar +%6' },
      ], (i) => {
        st.choice = i ? 'damga' : 'bagisla';
        g.feats?.on('choice');
        const p = this.karaca.mesh.position.clone(); p.y += 1;
        g.particles.burst(p, { count: 60, color: i ? '#b04bff' : '#fff1b0', speed: 4, up: 5, gravity: -1, size: 0.14, life: 1.6, spread: 1 });
        g.particles.shockwave(this.karaca.mesh.position.clone(), 6, i ? '#b04bff' : '#fff1b0');
        this.karaca.mesh.removeFromParent(); this.karaca = null; this.fire.removeFromParent(); this.fire = null;
        this.ready('s5');
      }));
    }
  }

  buildAltar() {
    const g = this.game, a = this.altar;
    if (!this.karaca) {
      const body = new THREE.Group(), mesh = new THREE.Group(), def = ENEMY_TYPES.karakam, K = { cm: null }; body.userData.act = () => {}; mesh.add(body);
      CharacterModel.create(def).then(async (cm) => { // V64: ayindeki kam da Kara Kam'ın yeni gövdesidir
        await CharacterModel.warm(cm, g); tut(cm, { game: g }); mesh.add(cm.root); K.cm = cm; let t0 = 0;
        body.userData.act = (t, v, w) => { const ayin = w > 0; cm.play(ayin ? 'cast' : 'combatIdle', 0.4, 0.8); cm.tutus.st = ayin ? 'windup' : 'idle'; cm.update(Math.min(0.05, Math.max(0, t - t0))); t0 = t; };
      }).catch(() => { const o = def.make(); mesh.add(o); body.userData.act = o.userData.act; }); mesh.scale.setScalar(1.05);
      const p = this.clear(a.x - 2.6, a.z - 1.4, 0.8);
      mesh.position.copy(p); g.scene.add(mesh);
      this.karaca = { mesh, body, t: 0, fake: { move: { heal: 1 }, state: 'idle' } };
    }
    if (!this.fire) {
      const f = (this.fire = new THREE.Group()); f.position.copy(a);
      const stone = new THREE.MeshStandardMaterial({ color: 0x5d5862, roughness: 0.95, flatShading: true });
      for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26 + 0.07 * (i % 3)), stone), k = (i / 9) * Math.PI * 2; o.position.set(Math.cos(k) * 0.95, 0.12, Math.sin(k) * 0.95); o.rotation.set(i, i * 2, 0); o.castShadow = o.receiveShadow = true; f.add(o); }
      const ring = new THREE.Mesh(new THREE.RingGeometry(3.85, 4, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: SOUL, transparent: true, opacity: 0.45, depthWrite: false })); ring.position.y = 0.22; f.add(ring);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: 0xc98aff })); core.position.y = 1; f.add(core); f.userData.core = core;
      g.scene.add(f);
    }
  }

  defend(dt) {
    const g = this.game, a = this.altar, P = g.player;
    if (g.ui.dialogOpen) return;
    if (P.pos.distanceTo(a) > 42) { // uzaklaşınca ayin baştan
      this.clearFoes(); this.step('s5', 0, 'Ateşi yalnız bıraktın, ayin yarım kaldı'); return;
    }
    this.left -= dt; this.waveT -= dt;
    const alive = this.foes.filter((e) => !e.dead);
    if (this.waveT <= 0 && this.left > 6 && alive.length < 6) {
      this.waveT = 9;
      const pool = P.level >= 9 ? ['golge', 'boru', 'abasi'] : ['abasi', 'boru', 'abasi'], a0 = Math.random() * 6.28;
      for (let i = 0; i < 3; i++) { const e = this.spawn(pool[i], a.x + Math.cos(a0 + i * 2.1) * 15, a.z + Math.sin(a0 + i * 2.1) * 15); e.home.set(a.x, a.y, a.z); e.aggro(); }
      g.sfx.howl?.();
    }
    let on = 0;
    for (const e of alive) {
      const d = Math.hypot(e.pos.x - a.x, e.pos.z - a.z);
      if (d < 4) on++;
      else if (e.state === 'chase' && P.pos.distanceTo(e.pos) > 7) { // oyuncu uzaktaysa ateşe yürür
        const k = Math.atan2(a.x - e.pos.x, a.z - e.pos.z); e.facing = k; g.world.move(e.pos, Math.sin(k) * 2.5 * dt, Math.cos(k) * 2.5 * dt, e.radius);
      }
    }
    this.heat = Math.min(100, this.heat - on * 7 * dt + (on ? 0 : 4 * dt));
    const f = this.fire, h = this.heat / 100;
    f.userData.core.rotation.y += dt * 2; f.userData.core.scale.setScalar(0.5 + 0.8 * h); f.userData.core.position.y = 1 + 0.1 * Math.sin(g.time * 3);
    this.sparkT = (this.sparkT || 0) - dt;
    if (this.sparkT <= 0) { this.sparkT = 0.07; g.particles.burst(new THREE.Vector3(a.x, a.y + 0.5, a.z), { count: 2, color: Math.random() < 0.3 ? '#ffd0ff' : '#b04bff', speed: 0.6, up: 2.4 * h + 0.6, gravity: 0.6, size: 0.24 * h + 0.06, life: 0.8, spread: 0.7 }); }
    this.st('s5').running = `Ateş %${Math.round(this.heat)} · ${Math.ceil(Math.max(0, this.left))} sn`;
    if (this.heat <= 0) { this.clearFoes(); this.step('s5', 0, 'Ruh ateşi söndü. Karaca ile yeniden konuş'); return; }
    if (this.left <= 0) {
      for (const e of alive) e.takeDamage(1e6, 0, 0, false, '#b04bff', true);
      this.foes = [];
      g.particles.shockwave(a.clone(), 12, '#d9a0ff'); g.cam.shake = 0.5; g.sfx.thunder();
      this.step('s5', 2, 'Ateş korundu! Karaca\'nın yanına git');
    }
  }

  // ---------------------------------------------------------------- s6 Ak Yel Koşusu
  /** Altın / gümüş / bronz süreleri (sn): parkur uzunluğuna göre. */
  medals() { return { gold: Math.round(this.length / 13.2), silver: Math.round(this.length / 10.6) }; }

  buildGates() {
    if (this.gates) return;
    this.course ??= COURSE.map(([x, z]) => this.clear(x, z, 2.4));
    const C = this.course;
    this.length = C.reduce((s, p, i) => s + (i ? p.distanceTo(C[i - 1]) : 0), 0);
    const G = (this.gates = new THREE.Group()), wood = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.85 }), geo = new THREE.CylinderGeometry(0.09, 0.12, 4.4, 8).translate(0, 2.2, 0), top = new THREE.CylinderGeometry(0.07, 0.07, 6.6, 8).rotateZ(Math.PI / 2), flag = new THREE.PlaneGeometry(0.7, 1.5, 3, 5).translate(0, -0.8, 0);
    this.flagMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.95, side: THREE.DoubleSide });
    this.nextMat = new THREE.MeshStandardMaterial({ color: 0xffc23a, emissive: 0xff9a1a, emissiveIntensity: 0.9, roughness: 0.8, side: THREE.DoubleSide });
    C.forEach((p, i) => {
      const n = C[Math.min(C.length - 1, i + 1)], q = C[Math.max(0, i - 1)], o = new THREE.Group();
      o.position.copy(p); o.rotation.y = Math.atan2(n.x - q.x, n.z - q.z);
      for (const s of [-1, 1]) { const m = new THREE.Mesh(geo, wood); m.position.set(s * 3, heightAt(p.x + Math.cos(o.rotation.y) * s * 3, p.z - Math.sin(o.rotation.y) * s * 3) - p.y - 0.2, 0); m.castShadow = true; o.add(m); }
      const t = new THREE.Mesh(top, wood); t.position.y = 4.2; t.castShadow = true; o.add(t);
      o.userData.flags = [-2, -1, 0, 1, 2].map((s) => { const f = new THREE.Mesh(flag, this.flagMat); f.position.set(s * 1.15, 4.2, 0); o.add(f); return f; });
      G.add(o);
    });
    this.game.scene.add(G);
  }

  mark(i) { this.gates.children.forEach((o, k) => { for (const f of o.userData.flags) f.material = k === i ? this.nextMat : this.flagMat; o.visible = k >= i; }); this.aim(this.course[i]); }

  /** Basat'tan yeniden koşu isteği. */
  startAgain() {
    const st = this.st('s6');
    st.replay = true; st.running = null; this.setup = null; this.side.track = 's6';
    this.game.sfx.quest(); this.game.ui.banner('Ak Yel Koşusu', 'Bineğinle ışığın altındaki başlangıç kapısına git'); this.game.saveSoon();
  }
  /** Tekrar koşudan vazgeçme: görev zaten bitmişti, rekor ve ödül durur. */
  giveUp() {
    const st = this.st('s6'); if (!st.replay) return;
    this.stopRace(); st.replay = false; st.running = null; this.side.untrack('s6');
    this.game.ui.toast('Koşudan vazgeçtin', 'info', 2); this.game.save();
  }

  stopRace() { if (!this.run) return; this.run = null; this.setup = null; this.st('s6').running = null; }

  race(dt) {
    const g = this.game, P = g.player, st = this.st('s6');
    if (!this.run) {
      if (this.setup !== 's6') { this.setup = 's6'; this.buildGates(); this.gates.visible = true; this.mark(0); st.running = null; g.raven?.guide(this.course[0]); }
      if (this.near(this.course[0], 4)) {
        if (!P.riding) { this.warnT = (this.warnT || 0) - dt; if (this.warnT <= 0) { this.warnT = 5; g.ui.toast(`Önce bineğine bin (${g.touch ? 'Binek düğmesi' : 'F'})`, 'warn', 2.5); } return; }
        const m = this.medals();
        this.run = { i: 1, t: 0 };
        this.mark(1);
        g.ui.banner('Koş!', `Altın ${m.gold} sn · Gümüş ${m.silver} sn${st.best ? ` · Rekorun ${st.best.toFixed(1)} sn` : ''}`);
        g.sfx.drum(); g.sfx.neigh?.(P.mount.def.kind);
      }
      return;
    }
    const r = this.run, p = this.course[r.i];
    r.t += dt;
    this.gates.children.forEach((o, k) => { if (o.visible) o.userData.flags.forEach((f, j) => { f.rotation.x = 0.18 * Math.sin(g.time * 3 + j + k); }); });
    st.running = `Kapı ${r.i}/${this.course.length - 1} · ${r.t.toFixed(1)} sn`;
    if (!P.riding) { this.stopRace(); g.ui.toast('Bineğinden indin, koşu bitti. Başlangıç kapısından yeniden dene', 'warn', 3.5); return; }
    if (r.t > 180) { this.stopRace(); g.ui.toast('Süre doldu', 'warn', 2); return; }
    if ((P.pos.x - p.x) ** 2 + (P.pos.z - p.z) ** 2 < 15) {
      r.i++;
      g.sfx.tone?.(520 + r.i * 60, 0.25, 'triangle', 0.16);
      g.particles.burst(P.pos.clone().setY(P.pos.y + 2.2), { count: 20, color: '#ffd36a', speed: 5, up: 3, size: 0.12, life: 0.8, spread: 1.5 });
      if (r.i < this.course.length) { this.mark(r.i); return; }
      const m = this.medals(), t = r.t, medal = t <= m.gold ? 'ALTIN' : t <= m.silver ? 'GÜMÜŞ' : 'BRONZ', rec = !st.best || t < st.best;
      if (rec) st.best = +t.toFixed(2);
      if (medal === 'ALTIN') { st.gold = true; g.feats?.on('race'); }
      this.stopRace(); this.gates.visible = false; this.aim(null);
      g.sfx.levelUp();
      g.ui.banner(`${medal} · ${t.toFixed(1)} sn`, rec ? 'Yeni rekor!' : `Rekorun: ${st.best.toFixed(1)} sn`);
      if (st.replay) {
        st.replay = false; this.side.untrack('s6');
        const gold = { ALTIN: 90, 'GÜMÜŞ': 45, BRONZ: 20 }[medal]; P.gold += gold; g.ui.toast(`+${gold} akçe`, 'quest', 3); g.save();
      } else this.ready('s6');
    }
  }
}
