import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { Field } from './Field.js';
import '../entities/sons.js';

/**
 * Bölüm IV · Erlik'in Oğulları: q13–q21'in sahası. Aynı anda yalnız etkin ana görevin sahnesi durur; oyuncu düşer ya da
 * uzaklaşırsa bölüm kalkar, dönünce kurulur (geçilmiş basamaklar görev sayacında saklıdır).
 *  q13 kara tuğ yıkma · q14 Kömür Han · q15 ocağı üç akına karşı savunma · q16 Temir Han ve karar · q17 kutlu ateşi taşıma ·
 *  q18 Uçar Han · q19 ataların üç sınavı (bilmece, sabır, süreli dövüş) · q20 üç binbaşı · q21 Karaş Han (atlı, sonra yaya)
 */
const V = new THREE.Vector3(), FAR = { q17: 400, q15: 60 };
/** Halk bilmeceleri: ilk seçenek doğrudur, ekranda karıştırılır. */
const RIDDLES = [
  ['Dağdan gelir, taştan gelir, bir kükremiş aslan gelir.', 'Sel', 'Kurt sürüsü', 'Rüzgâr'],
  ['Gökte açık pencere, kalaylı bir tencere.', 'Ay', 'Bulut', 'Göl'],
  ['Uzaktan baktım hiç yok, yakından baktım pek çok.', 'Karınca', 'Yıldız', 'Duman'],
  ['Ben giderim o gider, güneşte beni izler.', 'Gölge', 'At', 'Kuzgun'],
  ['Yer altında yağlı kayış.', 'Yılan', 'Kök', 'Yular'],
  ['Karşıdan baktım bir taş, yanına vardım dört ayak bir baş.', 'Kaplumbağa', 'Balbal', 'Koyun'],
  ['Kanadı var kuş değil, boynuzu var koç değil.', 'Kelebek', 'Karakuş', 'Tulpar'],
  ['Biz biz idik, otuz iki kız idik. Ezildik büzüldük, iki duvara dizildik.', 'Dişler', 'Yıldızlar', 'Oklar'],
];
const TUGS = [[112, -78], [44, 122], [-112, -30]], KAPTAN = [[98, -42], [54, -92], [108, -84]];
const NAMES = ['Yel Binbaşı', 'Kül Binbaşı', 'Demir Binbaşı'];

export class Sons extends Field {
  constructor(game) { super(game, 0xff9a6a); this.now = ''; this.cur = null; }
  st(id) { return this.game.quests.state[id]; }
  get mercy() { return this.st('q16').choice === 'bagis'; }

  /** Etkin görevin sıradaki yeri. */
  goal(q) {
    if (!this[q.id]) return null;
    const at = (this.spots ??= {}), n = Math.min(q.count - 1, this.st(q.id).progress), put = (k, x, z, r) => (at[k] ??= Object.assign(this.clear(x, z, r), { r: 6 }));
    switch (q.id) {
      case 'q13': return put('tug' + n, ...TUGS[n], 4);
      case 'q14': return put('komur', PLACES.gate.x + 2, PLACES.gate.z - 12, 3.5);
      case 'q15': return at.ocak ??= { x: 0, y: heightAt(0, 0), z: 0, r: 8 };
      case 'q16': return put('temir', PLACES.citadel.x - 2, PLACES.citadel.z + 34, 3.5);
      case 'q17': return this.torch(this.have ? n + 1 : n);
      case 'q18': return put('ucar', PLACES.falls.x - 17, PLACES.falls.z + 19, 3.5);
      case 'q19': return put('ata', PLACES.balbal.x + 4, PLACES.balbal.z - 8, 5);
      case 'q20': return put('bin' + n, ...KAPTAN[n], 3);
      default: return put('taht', PLACES.lair.x, PLACES.lair.z, 4);
    }
  }
  /** Çerağ yolu: 0 Gök Tapınağı, 1 Balbal Ovası, 2 Üç Damga, 3 oba. */
  torch(i) {
    const at = (this.spots ??= {}), P = [[PLACES.shrine.x + 9, PLACES.shrine.z + 3], [PLACES.balbal.x + 7, PLACES.balbal.z + 9], [PLACES.stones.x + 6, PLACES.stones.z - 9], [-14, 16]][i];
    return (at['od' + i] ??= Object.assign(this.clear(P[0], P[1], 2), { r: 5 }));
  }

  reset() { if (this.cur) this.drop(this.cur); this.cur = null; this.have = false; this.now = ''; this.show(null, 0); }

  update(dt) {
    const g = this.game, P = g.player, q = g.quests.current(), st = q && this.st(q.id), id = st && this[q.id] && st.status === 'active' ? q.id : null;
    if (this.cur !== id) { if (this.site[this.cur]?.tug?.dead) this.ash(this.cur); if (this.cur) this.drop(this.cur); this.cur = id; this.now = ''; this.have = false; }
    this.held = null;
    if (this.st('q16').status === 'ready' && !this.st('q16').choice && !P.dead && !g.ui.dialogOpen && !g.bossFight.cine && (this.askT = (this.askT ?? 1.6) - dt) <= 0) this.verdict();
    if (!id || g.land?.busy) return this.show(null, 0);
    if (g.passage.inside || g.lower?.on) return this.show(null, 0); // inin arkasındaki geçide giren dövüşü sıfırlamaz
    if (P.dead || g.descent.run) { if (this.site[id]) this.drop(id); this.now = ''; this.have = false; return this.show(null, 0); }
    let p = this.goal(q), d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z);
    if ((d < 62 || this.site[id]) && !g.ui.dialogOpen && !g.bossFight.cine) {
      if (d > (FAR[id] || 90)) { this.drop(id); this.now = ''; } else this[id](dt, st, p, d);
      if (st.status === 'active') { p = this.goal(q); d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z); } // basamak ilerlediyse yeni yer
    }
    this.show(st.status === 'active' ? p : null, d);
  }

  /** Basamak geçildi: sayaç Quests.onKill'den ilerler (kayıt, bildirim ve teslim oradan). */
  pass(target) {
    const g = this.game, id = this.cur, q = g.quests.current();
    this.drop(id); this.now = '';
    g.quests.onKill(target);
    if (this.st(id).status === 'active') { g.raven?.guide(this.goal(q)); g.save(); }
  }
  /** Bölüm düşmanlarının kalanı küle döner. */
  ash(id) { for (const e of [...(this.foes[id] || [])]) if (!e.dead) { e.ward = null; e.takeDamage(1e6, 0, 0, false, '#ffe39a', true); } this.foes[id] = []; }
  boss(id, type, p, face = true) {
    const g = this.game, [e] = this.spawn(id, p, [type], { r: 0.5, min: 13 });
    e.maxHp = 0; e.rescale(); e.hp = e.maxHp;
    if (face) e.facing = Math.atan2(g.player.pos.x - e.pos.x, g.player.pos.z - e.pos.z);
    return e;
  }

  // ------------------------------------------------------------------ q13 Kara Tuğlar
  q13(dt, st, p, d) {
    let S = this.site.q13;
    if (!S) {
      S = this.root('q13'); S.n = st.progress;
      S.tug = this.boss('q13', 'karatug', p, false); S.tug.pos.set(p.x, heightAt(p.x, p.z), p.z); S.tug.mesh.position.copy(S.tug.pos);
      const L = this.spawn('q13', p, [...this.types(3 + S.n), ...(S.n === 2 ? ['karakam'] : [])], { r: 6.5 });
      for (const e of L) e.setWard([S.tug]);
    }
    if (S.tug.dead) { // sayaç tuğun ölümüyle ilerledi; bekçileri küle döner
      const g = this.game, n = S.n;
      g.particles.shockwave(p.clone(), 11, '#ffe39a'); g.sfx.thunder(); g.cam.shake = 0.6;
      this.ash('q13'); this.drop('q13'); this.now = '';
      if (st.status === 'active') { g.ui.toast(`Tuğ devrildi, bekçileri küle döndü. Kalan: ${2 - n}`, 'quest', 4); g.raven?.guide(this.goal(g.quests.current())); }
      return;
    }
    if (d < 20 && !S.told) { S.told = true; this.game.ui.banner('Kara Tuğ', 'Direk ayaktayken bekçileri korunur. Önce direği yık'); this.game.sfx.drum(); }
    this.now = d < 30 ? `Tuğ %${Math.ceil((S.tug.hp / S.tug.maxHp) * 100)} · nabzı atınca çemberden çık` : '';
  }

  // ------------------------------------------------------------------ boss görevleri
  lord(id, type, p) {
    const S = this.site[id] || this.root(id);
    S.e ||= this.boss(id, type, p);
    return S;
  }
  q14(dt, st, p) { this.lord('q14', 'komurhan', p); }
  q16(dt, st, p) {
    const S = this.lord('q16', 'temirhan', p), e = S.e;
    this.now = e.engaged ? (e.shieldT > 0 ? `Kalkan açık! ${Math.ceil(e.shieldT)} nefes` : 'Kalkan kapalı: ağır vur ya da arkasına geç') : '';
  }
  q18(dt, st, p) {
    const S = this.lord('q18', 'ucarhan', p), e = S.e, k = e.hp / e.maxHp, g = this.game;
    S.flock ??= 0;
    if (!e.dead && S.flock < 2 && k < [0.7, 0.4][S.flock]) { // kuşlarını çağırır: onlar yaşadıkça hasarın yarısı işler
      S.flock++;
      S.birds = this.spawn('q18', e.pos, S.flock > 1 ? ['karakus', 'karakus', 'karakus'] : ['karakus', 'karakus'], { r: 9, chase: true, min: 6 });
      for (const b of S.birds) if (b.elite) { b.setElite(null); b.rescale(); b.hp = b.maxHp; }
      e.setWard(S.birds);
      g.ui.banner('Uçar Han kuşlarını çağırdı', 'Kuşlar yaşadıkça vuruşlarının yarısı işler'); g.sfx.howl?.(); g.particles.shockwave(e.pos.clone(), 8, '#9fd8ff');
    }
    const n = (S.birds || []).filter((b) => !b.dead).length;
    this.now = n ? `Önce kuşları indir: ${n}` : '';
  }
  q21(dt, st, p) {
    const g = this.game; let S = this.site.q21;
    if (!S) {
      S = this.root('q21');
      if (st.fell) { S.e = this.boss('q21', 'karashan', p); this.debt(S.e); } else S.e = this.boss('q21', 'karasatli', p);
    }
    if (S.e.type === 'karasatli' && S.e.dead) { // atından düştü: soluk aldırmadan yaya kalkar
      S.wait = (S.wait || 0) + dt;
      if (S.wait < 2.4) { this.now = 'Karaş Han atından düştü...'; return; }
      st.fell = true; g.save();
      const at = S.e.pos.clone(); S.e = this.boss('q21', 'karashan', at);
      S.e.pos.copy(at); S.e.mesh.position.copy(at); S.e.home.set(p.x, heightAt(p.x, p.z), p.z);
      g.player.hp = Math.min(g.player.maxHp, g.player.hp + g.player.maxHp * 0.35); g.player.potions = Math.max(g.player.potions, Math.min(2, g.player.maxPotions));
      g.particles.burst(at.setY(at.y + 1), { count: 50, color: '#a98bff', speed: 6, up: 5, size: 0.2, life: 1.2, spread: 1.4 }); g.particles.shockwave(S.e.pos.clone(), 9, '#a98bff'); g.sfx.thunder(); g.cam.shake = 0.8;
      this.debt(S.e); S.e.aggro();
      if (g.testMode || g.bossFight.seen.has('karashan')) g.ui.banner('Karaş Han ayağa kalktı', this.mercy ? 'Temir Han\'ın sözü: zırhı çatladı!' : 'Atalar yaranı sardı. Şimdi son dövüş');
    }
    this.now = S.e.type === 'karasatli' ? (S.e.engaged ? 'Hücumundan yana kaç, dönerken vur' : '') : 'Üçüncü darbesinden sonra vur';
  }
  /** Temir Han bağışlandıysa Karaş Han'ın dövdüğü zırhı çatlatır. */
  debt(e) { if (this.mercy) e.hp = Math.round(e.maxHp * 0.82); }

  /** Temir Han yere serildi: karar oyuncunun. */
  verdict() {
    const g = this.game, st = this.st('q16');
    this.askT = 0.5;
    g.ui.choose('Temir Han', 'Kalkanım ilk kez kırıldı... Bu savaşı ben istemedim Alp. Ağabeyim emretti. Ne yapacaksan yap.', [
      { label: 'Canını bağışla', note: 'Sana borçlanır: Üç Binbaşı ve Karaş Han savaşında karşılığını verir' },
      { label: 'Zırhını al', note: '14 demir, 3 kor ve destansı bir eşya hemen senin olur' },
    ], (i) => {
      st.choice = i === 0 ? 'bagis' : 'zirh';
      if (i === 0) g.ui.openDialog([['Temir Han', 'Beni öldürmedin... Demir unutmaz Alp. Gün gelir, dövdüğüm zırh seni tanır.']]);
      else { g.player.ore.demir += 14; g.player.ore.kor = (g.player.ore.kor || 0) + 3; g.loot.grant('epic'); g.ui.toast('+14 demir · +3 kor · destansı eşya', 'quest', 4); }
      g.sfx.gong?.(); g.feats?.on('choice'); g.save();
    });
  }

  // ------------------------------------------------------------------ q15 Ocağın Nöbeti
  q15(dt, st, p, d) {
    const g = this.game, P = g.player, n = st.progress;
    let S = this.site.q15;
    if (!S) { S = this.root('q15'); S.phase = 'ready'; S.koz = 100; }
    if (S.phase === 'ready') {
      this.now = d < 14 ? `${n + 1}. akın · ateşin yanındaki halkada bekle` : `${n + 1}. akın · oba ateşine dön`;
      if (d > 26) return;
      S.at ??= Object.assign(this.clear(3.4, 3.4, 0.6), {});
      if (!this.hold('ocak' + n, S.at, 2.2, 1.8, dt)) { this.held ??= { p: S.at, r: 2.2, k: 0 }; return; }
      S.phase = 'wave'; S.koz = 100; S.side = Math.random() * 6.28; S.late = 1;
      const L = this.types(3 + n);
      this.spawn('q15', p, L, { r: 27, chase: true, a0: S.side, arc: 1.4 });
      if (n === 2) { const [c] = this.spawn('q15', p, ['suvari'], { r: 29, chase: true, a0: S.side + 0.5 }); c.setElite('ofkeli'); c.rescale(); c.hp = c.maxHp; }
      g.ui.banner(`${n + 1}. Akın`, 'Ocağı söndürmelerine izin verme'); g.sfx.drum(); g.sfx.howl?.(); g.cam.shake = 0.3;
      return;
    }
    // İkinci kol: ilk kol yarılanınca karşı yönden gelir
    if (S.late && this.left('q15') <= 1 + n) { S.late = 0; this.spawn('q15', p, this.types(2 + n), { r: 27, chase: true, a0: S.side + 3.1, arc: 1.4 }); g.ui.toast('Karşı yönden ikinci kol geliyor!', 'warn', 3); g.sfx.howl?.(); }
    let on = 0;
    for (const e of this.foes.q15) { // oyuncu uzaktaysa közü söndürmeye yürürler
      if (e.dead) continue;
      const dx = p.x - e.pos.x, dz = p.z - e.pos.z, k = Math.hypot(dx, dz);
      if (k < 4.4) on++;
      else if (!e.def.keep && e.state === 'chase' && P.pos.distanceTo(e.pos) > 7) { const a = Math.atan2(dx, dz); e.facing = a; g.world.move(e.pos, Math.sin(a) * 2.8 * dt, Math.cos(a) * 2.8 * dt, e.radius); }
    }
    S.koz = Math.max(0, Math.min(100, S.koz + (on ? -4.5 * on : 2) * dt));
    if (on && (S.pT = (S.pT || 0) - dt) <= 0) { S.pT = 0.3; g.particles.burst(V.set(p.x, p.y + 1, p.z).clone(), { count: 5, color: '#5a5660', speed: 1.4, up: 2.6, gravity: 0, size: 0.3, life: 1.2, spread: 0.8 }); }
    const left = this.left('q15');
    this.now = `Köz %${Math.round(S.koz)} · kalan düşman ${left}`;
    if (S.koz <= 0) { this.drop('q15'); g.ui.banner('Köz küllendi', 'Od Ana bağışlayıcıdır. Halkada dur, yeniden başla'); g.sfx.slam(); return; }
    if (!left && !S.late) { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.4); g.particles.shockwave(V.set(p.x, p.y, p.z).clone(), 9, '#ffb45a'); this.pass('nobet'); if (st.status === 'active') g.ui.banner('Akın kırıldı', `Kalan akın: ${3 - st.progress}`); }
  }

  // ------------------------------------------------------------------ q17 Od Ana'nın Emaneti
  bowl(root, p, lit) {
    const w = this.game.world, stone = this.mat(0x6f6a66);
    const o = this.add(root, mergeGeometries([new THREE.CylinderGeometry(0.42, 0.62, 0.5, 8).translate(0, 0.2, 0), new THREE.CylinderGeometry(0.2, 0.3, 0.75, 8).translate(0, 0.8, 0), new THREE.CylinderGeometry(0.62, 0.26, 0.4, 10).translate(0, 1.32, 0)]), stone, p.x, heightAt(p.x, p.z), p.z);
    const fire = this.add(root, mergeGeometries([0, 1, 2].map((i) => new THREE.ConeGeometry(0.26 - i * 0.05, 0.75 + i * 0.22, 7).translate(0.1 * Math.sin(i * 2.1), 0.36 + i * 0.1, 0.1 * Math.cos(i * 2.1)))), (this.fireMat ??= new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })), p.x, o.position.y + 1.45, p.z);
    fire.castShadow = false; fire.visible = lit;
    return { o, fire, p, wall: w.addCollider(p.x, p.z, 0.6) };
  }
  q17(dt, st, p, d) {
    const g = this.game, P = g.player, n = st.progress;
    let S = this.site.q17;
    if (!S || S.n !== n) {
      if (S) this.drop('q17');
      S = this.root('q17'); S.n = n; S.from = this.bowl(S.root, this.torch(n), true); S.to = this.bowl(S.root, this.torch(n + 1), false); S.walls = [S.from.wall, S.to.wall];
      // Avuçtaki alev: oyuncunun yanında süzülür
      S.orb = this.add(S.root, new THREE.IcosahedronGeometry(0.2, 1), this.fireMat); S.orb.castShadow = false; S.orb.visible = false;
      this.have = false;
    }
    S.t += dt;
    for (const b of [S.from, S.to]) if (b.fire.visible) { b.fire.scale.set(1 + 0.12 * Math.sin(S.t * 13), 1 + 0.2 * Math.sin(S.t * 9), 1); b.fire.rotation.y += dt * 3; }
    if (!this.have) {
      const near = S.from.p;
      this.now = `Çerağ ${n + 1}/3 · ${n ? 'son yaktığın çerağdan' : 'Gök Tapınağı\'ndaki ocaktan'} alevi al`;
      if (d > 14) return;
      if (!this.hold('od' + n, near, 2.4, 1.2, dt)) { this.held ??= { p: near, r: 2.4, k: 0 }; return; }
      this.have = true; S.hp = P.hp; S.kills = 0; S.trap = false; S.from0 = Math.hypot(near.x - S.to.p.x, near.z - S.to.p.z);
      S.flame = 100; S.burn = 100 / (S.from0 / 4.6 + 16); // yürüyüş payı bol: asıl tehlike yaralar
      g.ui.banner('Kutlu alev avucunda', 'Sönmeden sıradaki çerağa taşı'); g.sfx.chime?.(); g.raven?.guide(S.to.p);
      return;
    }
    const left = Math.hypot(P.pos.x - S.to.p.x, P.pos.z - S.to.p.z);
    if (P.riding) { S.flame -= 22 * dt; if (!S.rode) { S.rode = true; g.ui.toast('At sırtında rüzgâr alevi yutuyor, in!', 'warn', 3); } } else S.rode = false;
    if (P.hp < S.hp - 0.5) { S.flame -= Math.min(14, 5 + ((S.hp - P.hp) / P.maxHp) * 45); g.particles.burst(S.orb.position.clone(), { count: 8, color: '#8a8490', speed: 1.6, up: 1.6, gravity: 0, size: 0.14, life: 0.7, spread: 0.3 }); }
    S.hp = P.hp;
    S.flame -= S.burn * dt;
    const alive = this.left('q17'), all = this.foes.q17?.length || 0, dead = all - alive;
    if (dead > S.kills) { S.flame = Math.min(100, S.flame + 14 * (dead - S.kills)); S.kills = dead; g.ui.toast('Alev canlandı', 'quest', 1.4); }
    if (!S.trap && left < S.from0 * 0.62) { // yolun ortasında pusu
      S.trap = true; const a = Math.atan2(S.to.p.x - P.pos.x, S.to.p.z - P.pos.z);
      this.spawn('q17', V.set(P.pos.x + Math.sin(a) * 13, 0, P.pos.z + Math.cos(a) * 13).clone(), [['golge', 'golge', 'abasi'], ['golge', 'okcu', 'boru', 'boru'], ['golge', 'golge', 'kor', 'karakus']][n], { r: 4, chase: true, min: 8 });
      g.ui.toast('Gölgeler alevi kokladı!', 'warn', 3); g.sfx.howl?.();
    }
    S.orb.visible = true; S.orb.position.set(P.pos.x + 0.5 * Math.sin(P.facing + 1.3), P.pos.y + 1.45 + 0.08 * Math.sin(S.t * 4), P.pos.z + 0.5 * Math.cos(P.facing + 1.3)); S.orb.scale.setScalar(0.5 + S.flame / 110);
    if ((S.pT = (S.pT || 0) - dt) <= 0) { S.pT = 0.09; g.particles.burst(S.orb.position.clone(), { count: 1, color: '#ffb45a', speed: 0.3, up: 1.6, gravity: 0, size: 0.05 + S.flame * 0.0012, life: 0.6, spread: 0.12 }); }
    this.now = `Alev %${Math.max(0, Math.ceil(S.flame))} · çerağa ${Math.round(left)} adım`;
    if (S.flame <= 0) { this.have = false; S.orb.visible = false; this.clearFoes('q17'); g.ui.banner('Alev söndü', n ? 'Son yaktığın çerağdan yeniden al' : 'Gök Tapınağı\'ndan yeniden al'); g.sfx.slam(); return; }
    if (left < 2.6) {
      g.particles.burst(V.set(S.to.p.x, S.to.o.position.y + 1.8, S.to.p.z).clone(), { count: 50, color: '#ffc46a', speed: 5, up: 5, size: 0.15, life: 1.4, spread: 0.6 }); g.particles.shockwave(S.to.p.clone(), 9, '#ffc46a'); g.sfx.chime?.();
      this.ash('q17'); this.have = false; this.pass('cerag');
      if (st.status === 'active') g.ui.banner('Çerağ yandı', `Kalan: ${3 - st.progress}`);
    }
  }

  // ------------------------------------------------------------------ q19 Ataların Sınavı
  q19(dt, st, p, d) {
    const g = this.game, P = g.player, n = st.progress;
    let S = this.site.q19;
    if (!S || S.n !== n) {
      if (S) this.drop('q19');
      S = this.root('q19'); S.n = n; S.phase = 'wait'; S.right = 0;
      const h = heightAt(p.x, p.z), stone = this.mat(0x8a857c), G = new THREE.Group(); G.position.set(p.x, h, p.z); S.root.add(G);
      // Ulu balbal: gövde, baş, börk, kavuşturulmuş kollar ve kâse
      this.add(G, mergeGeometries([new THREE.CylinderGeometry(0.62, 0.78, 2.6, 10).scale(1, 1, 0.66).translate(0, 1.2, 0), new THREE.SphereGeometry(0.5, 12, 9).scale(1, 1.15, 0.85).translate(0, 2.95, 0), new THREE.CylinderGeometry(0.3, 0.56, 0.45, 10).translate(0, 3.5, 0),
        new THREE.CylinderGeometry(0.13, 0.15, 1, 7).rotateZ(1.25).translate(-0.32, 1.75, 0.45), new THREE.CylinderGeometry(0.13, 0.15, 1, 7).rotateZ(-1.25).translate(0.32, 1.75, 0.45), new THREE.CylinderGeometry(0.2, 0.12, 0.26, 9).translate(0, 1.98, 0.56), new THREE.BoxGeometry(0.1, 0.34, 0.16).translate(0, 2.95, 0.44)].map((q) => q.index ? q.toNonIndexed() : q)), stone);
      this.add(G, mergeGeometries([-1, 1].map((s) => new THREE.SphereGeometry(0.06, 8, 6).translate(s * 0.17, 3.04, 0.4))), (this.eyeMat ??= new THREE.MeshBasicMaterial({ color: 0x9fd8ff }))).castShadow = false;
      S.walls = [g.world.addCollider(p.x, p.z, 0.9)];
      S.at = Object.assign(this.clear(p.x, p.z + 3.4, 0.6), {});
    }
    S.t += dt;
    const T = [['AKIL', 'Ulu taşın önünde dur, soruyu dinle'], ['SABIR', 'Halkaların boşluğundan geç, çemberden çıkma, vurma'], ['YİĞİTLİK', 'Kırk beş nefeste altı gölgeyi devir']][n];
    if (S.phase === 'wait') {
      this.now = `${n + 1}. sınav: ${T[0].toLocaleLowerCase('tr-TR')} · ulu taşın önünde bekle`;
      if (d > 20) return;
      if (!this.hold('ata' + n, S.at, 2, 1.6, dt)) { this.held ??= { p: S.at, r: 2, k: 0 }; return; }
      g.ui.banner(`${n + 1}. Sınav · ${T[0]}`, T[1]); g.sfx.gong?.();
      S.phase = 'run'; S.left = n === 1 ? 26 : 45; S.next = 1.4; S.hits = 0; S.pool = RIDDLES.map((_, i) => i).sort(() => Math.random() - 0.5); S.gap = 1.2;
      if (n === 2) this.spawn('q19', p, ['golge', 'golge', 'golge'], { r: 9, chase: true });
      return;
    }
    if (n === 0) { // bilmece: iki doğru yeter, yanlışta gölge uyanır
      const foes = this.left('q19');
      this.now = foes ? 'Yanlış yanıtın gölgesini sustur' : `Doğru yanıt ${S.right}/2`;
      if (foes || (S.gap -= dt) > 0) return;
      const R = RIDDLES[S.pool[(S.ask = (S.ask ?? -1) + 1) % S.pool.length]], opt = [1, 2, 3].sort(() => Math.random() - 0.5);
      S.gap = 1.4;
      g.ui.choose('Ata Alp', R[0], opt.map((i) => ({ label: R[i] })), (i) => {
        if (opt[i] === 1) { S.right++; g.sfx.chime?.(); g.ui.toast(S.right < 2 ? 'Doğru! Bir soru daha' : 'Aklın yolunu buldu', 'quest', 2.5); if (S.right >= 2) this.pass('ata'); }
        else { g.ui.toast(`Yanıt "${R[1]}" idi. Taşın gölgesi uyandı`, 'warn', 3.5); g.sfx.slam(); this.spawn('q19', p, ['golge'], { r: 8, chase: true }); }
      });
      return;
    }
    S.left -= dt;
    if (n === 1) { // sabır: genişleyen halkalardan geç
      const F = (this.fake ??= { type: 'ata', pos: V.clone(), dmg: 0, landed: 0 });
      if (F.landed) { F.landed = 0; S.hits++; g.ui.toast(`Halkaya değdin (${S.hits}/3)`, 'warn', 1.8); }
      for (const e of g.enemies) if (!e.dead && e.engaged && e.pos.distanceToSquared(P.pos) < 900) e.setState('return'); // ulu taşın önünde kimse kılıç çekemez
      if ((S.next -= dt) <= 0 && S.left > 3) { S.next = S.left > 14 ? 3.4 : 2.7; F.pos.set(p.x, heightAt(p.x, p.z), p.z); F.dmg = P.maxHp * 0.13; g.bossFight.spawnWave(F, { wave: '#9fd8ff' }, 0.7, S.left > 14 ? 3 : 2); g.sfx.drum(); }
      this.now = `Sabır: ${Math.ceil(Math.max(0, S.left))} nefes · değen halka ${S.hits}/3`;
      if (S.hits >= 3 || d > 17) { S.phase = 'wait'; for (const w of g.bossFight.waves || []) w.r = 99; g.ui.toast(d > 17 ? 'Çemberden çıktın. Taşın önünde yeniden başla' : 'Atalar başını salladı. Yeniden dene', 'warn', 3.5); return; }
      if (S.left <= 0) { for (const w of g.bossFight.waves || []) w.r = 99; this.pass('ata'); }
      return;
    }
    const dead = (this.foes.q19 || []).filter((e) => e.dead).length, all = this.foes.q19?.length || 0;
    if (all < 6 && all - dead < 3) this.spawn('q19', p, ['golge'], { r: 9, chase: true });
    this.now = `Yiğitlik: ${dead}/6 · ${Math.ceil(Math.max(0, S.left))} nefes`;
    if (dead >= 6) { this.pass('ata'); return; }
    if (S.left <= 0 || d > 45) { S.phase = 'wait'; this.clearFoes('q19'); g.ui.toast('Süre doldu. Taşın önünde yeniden başla', 'warn', 3.5); }
  }

  // ------------------------------------------------------------------ q20 Üç Binbaşı
  q20(dt, st, p, d) {
    const g = this.game, n = st.progress;
    let S = this.site.q20;
    if (!S || S.n !== n) {
      if (S) this.drop('q20');
      S = this.root('q20', V.set(p.x, heightAt(p.x, p.z), p.z).clone()); S.n = n;
      // Kara otağ: sivri çadır ve tuğ
      const dark = this.mat(0x2e2830), red = this.mat(0x7a1a2a), T = this.clear(p.x + 5, p.z + 5, 2.4), h = heightAt(T.x, T.z) - S.root.position.y;
      this.add(S.root, new THREE.ConeGeometry(2.5, 3.4, 9).translate(0, 1.55, 0), dark, T.x - p.x, h, T.z - p.z); this.add(S.root, new THREE.CylinderGeometry(2.16, 2.3, 0.35, 9).translate(0, 0.42, 0), red, T.x - p.x, h, T.z - p.z);
      S.walls = [g.world.addCollider(T.x, T.z, 2.2)];
      const [cap] = this.spawn('q20', p, [['suvari', 'kirici', 'nobetci'][n]], { r: 2 }); S.cap = cap;
      const men = [['suvari', 'okcu'], ['karakam', 'karakam', 'kor'], this.mercy ? ['okcu', 'boru'] : ['nobetci', 'okcu', 'boru']][n];
      const L = this.spawn('q20', p, men, { r: 7 });
      cap.setElite(['hizli', 'ofkeli', 'demir'][n]); cap.waveK = [1.3, 1]; cap.title = `★ ${NAMES[n]}`; cap.rescale(); cap.hp = cap.maxHp;
      if (n === 1) cap.setWard(L.slice(0, 2));
      if (n === 2 && this.mercy) g.ui.toast('Demir nöbetçiler savaşa girmedi: Temir Han sözünü tutuyor', 'quest', 4.5);
    }
    const e = S.cap;
    if (d < 24 && !S.told) { S.told = true; g.ui.banner(NAMES[n], ['Atlı gelir, yana kaç', 'Önce iki kamı sustur', 'Kalkanını ağır vuruşla kır'][n]); g.sfx.drum(); }
    if (n === 2 && !S.horn && !e.dead && e.hp < e.maxHp * 0.5) { S.horn = true; this.spawn('q20', p, this.mercy ? ['boru', 'boru'] : ['boru', 'boru', 'kor'], { r: 15, chase: true }); g.ui.toast('Demir Binbaşı boru çaldı, yardım geliyor!', 'warn', 3); g.sfx.howl?.(); }
    this.now = d < 40 ? `${NAMES[n]} %${Math.ceil(Math.max(0, e.hp / e.maxHp) * 100)}${n === 1 && e.warded ? ' · kamlar koruyor' : ''}` : '';
    if (e.dead) {
      this.ash('q20'); g.particles.shockwave(e.pos.clone(), 10, '#ffe39a');
      this.pass('binbasi');
      if (st.status === 'active') g.ui.banner(`${NAMES[n]} düştü`, `Sıradaki: ${NAMES[n + 1]}`);
    }
  }
}
