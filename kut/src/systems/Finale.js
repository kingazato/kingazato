import { guardTaps } from '../ui/tapGuard.js';
import * as THREE from 'three';
import { softBeam } from '../world/beam.js';
import { Enemy } from '../entities/Enemy.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { CLASSES } from '../data/classes.js';

/**
 * Bölüm III · Yedi Katın Sahibi: üç dua (haritadaki kutlu yerlerde Gök Duası, ardından pusu), Erlik Han'a inişle
 * bağlanan son görev, bitiş sahnesi ve güçlenmiş düşmanlarla baştan başlayan Destan+.
 */
const SITES = [
  { place: 'balbal', name: 'Balbal Ovası', foes: ['golge', 'golge', 'golge'], line: 'Atalar duydu. Erlik de duydu...' },
  { place: 'lake', name: 'Ak Göl', foes: ['engerek', 'engerek', 'albasti', 'albasti'], line: 'Umay Ana suyu ışıttı. Dipten bir şeyler yükseliyor...' },
  { place: 'shrine', name: 'Gök Tapınağı', foes: ['kor', 'kirici', 'karakam', 'nobetci'], line: 'Gök Tengri kutunu mühürledi. Son sınav!' },
];

export class Finale {
  constructor(game) {
    this.game = game; this.ngp = 0; this.time = 0; this.foes = []; this.sites = null;
    const geo = new THREE.CylinderGeometry(1.5, 2.1, 46, 18, 1, true).translate(0, 23, 0);
    this.beam = new THREE.Mesh(geo, softBeam(new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, forceSinglePass: true })));
    this.beam.visible = false; this.beam.frustumCulled = false;
    game.scene.add(this.beam);
  }
  serialize() { return { ngp: this.ngp, time: Math.round(this.time), end: this.end || undefined }; }
  load(d) { this.ngp = Math.max(0, d?.ngp | 0); this.time = +d?.time || 0; this.end = ['otur', 'birak', 'kir'].includes(d?.end) ? d.end : null; this.clearFoes(); }
  reset() { this.load(null); }

  site(i) {
    this.sites ||= SITES.map((s) => {
      const p = PLACES[s.place], w = this.game.world;
      for (let k = 0; k < 160; k++) {
        const a = k * 0.7, r = (s.place === 'lake' ? p.r + 3 : 5) + k * 0.12, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
        if (w.canWalk(x, z) && w.isClear(x, z, 2) && Math.abs(heightAt(x + 2, z) - heightAt(x - 2, z)) + Math.abs(heightAt(x, z + 2) - heightAt(x, z - 2)) < 1.6) return { x, z, r: 5 };
      }
      return { x: p.x, z: p.z, r: 5 };
    });
    return this.sites[Math.min(i, SITES.length - 1)];
  }

  st(id) { return this.game.quests.state[id]; }
  goal(q) {
    if (q.id === 'q10' || q.id === 'q12') { const n = this.game.descent.npc.pos; return { x: n.x, z: n.z, r: 5 }; }
    return q.id === 'q11' ? this.site(this.st('q11').progress) : null;
  }

  /** Görev alınınca ya da kayıt yüklenince: daha önce inilmiş katlar sayılır. */
  sync() {
    const g = this.game;
    if (this.st('q10').status === 'active' && g.descent.best) g.quests.reach('kat', g.descent.best);
  }

  clearFoes() { for (const e of this.foes) if (!e.dead) { e.hp = 0; e.dead = true; e.stateT = 9; e.mesh.visible = false; if (e.ring) e.ring.visible = false; } this.foes = []; }

  onGesture(id) {
    const g = this.game, q = this.st('q11');
    if (id !== 'gokdua' || q.status !== 'active' || this.foes.length) return;
    const i = q.progress, S = SITES[i], p = this.site(i), P = g.player;
    if (!S || Math.hypot(P.pos.x - p.x, P.pos.z - p.z) > 6) return;
    P.later(2.6, () => {
      if (P.dead || q.status !== 'active') return;
      g.ui.banner('Dua yükseldi', S.line); g.sfx.thunder(); g.cam.shake = 0.5;
      g.particles.shockwave(P.pos.clone(), 9, '#9fd8ff');
      if (P.cm?.gesture) P.cm.gesture.off = true;
      S.foes.forEach((type, k) => {
        const a = (k / S.foes.length) * 6.283 + 0.5; let x = p.x, z = p.z;
        for (let d = 11; d > 4; d -= 1) { x = p.x + Math.sin(a) * d; z = p.z + Math.cos(a) * d; if (g.world.canWalk(x, z)) break; }
        ({ x, z } = g.safeSpot(x, z, 9));
        const e = new Enemy(g, type, x, z);
        e.summoned = true; e.respawnT = Infinity; e.pos.set(x, heightAt(x, z), z); e.mesh.position.copy(e.pos);
        g.enemies.push(e); this.foes.push(e); e.aggro();
        g.particles.burst(e.pos.clone().setY(e.pos.y + 0.7), { count: 18, color: '#8a5cff', speed: 4, up: 3, size: 0.17, life: 0.9, spread: 1 });
      });
    });
  }

  update(dt) {
    const g = this.game, P = g.player, q = this.st('q11');
    this.time += dt;
    const on = q.status === 'active' && !g.descent.run;
    if (on) {
      const p = this.site(q.progress), d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z);
      this.beam.visible = d < 160 && !this.foes.length;
      if (this.beam.visible) { this.beam.position.set(p.x, heightAt(p.x, p.z) - 1, p.z); this.beam.material.opacity = 0.16 + 0.05 * Math.sin(g.time * 2); }
      if (d < 6 && !this.foes.length && (this.askT = (this.askT || 0) - dt) <= 0) { this.askT = 9; g.ui.toast(g.touch ? 'Işığın içindesin: üstteki Selam düğmesine, sonra Gök Duası\'na dokun' : 'Işığın içindesin: V\'ye, sonra 2\'ye bas (Gök Duası)', 'quest', 6); }
      if (this.foes.length) {
        if (P.dead || d > 55) { this.clearFoes(); if (!P.dead) g.ui.toast('Kutlu yerden uzaklaştın, dua yarım kaldı', 'warn', 3); }
        else if (this.foes.every((e) => e.dead)) {
          this.foes = [];
          const n = SITES[q.progress + 1];
          P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.4);
          g.particles.shockwave(P.pos.clone(), 8, '#ffe39a');
          g.quests.onKill('dua');
          if (n) { g.ui.banner(`${SITES[q.progress - 1].name} kutlandı`, `Sıradaki: ${n.name}`); g.raven?.guide(this.site(q.progress)); }
          g.save();
        }
      }
    } else { this.beam.visible = false; if (this.foes.length) this.clearFoes(); }
  }

  // ------------------------------------------------------------------ bitiş sahnesi
  play(part = 1) {
    const g = this.game, P = g.player, two = part === 2, three = part === 3, four = part === 4, five = part === 5, six = part === 6, S = g.quests.state;
    if (document.querySelector('.finale')) return;
    if (document.pointerLockElement) document.exitPointerLock();
    if (P.riding) P.dismount();
    P.pos.set(2.6, heightAt(2.6, 5), 5); P.facing = Math.atan2(-2.6, -5); P.action = null;
    P.cm && (P.cm.gesture = { id: 'zafer', t: 0, k: 0 });
    g.state = 'title'; g.orbitR = 13; document.body.classList.add('cine', 'ending');
    g.music?.victory();
    const T = Math.round(this.time / 60), kills = g.feats?.stats.kill || 0;
    if (three) { this.end = S.q45.pick || 'kir'; g.side.applyRewards(); }
    if (part > 3) g.side.applyRewards();
    const lines = six ? this.sixthEnd() : five ? this.fifthEnd() : four ? this.fourthEnd() : three ? this.thirdEnd() : two ? ['Ozan der ki:', 'Dokuz oğul uyandı, üç tuğ dikildi, gökten yıldız eksildi.', g.sons.mercy ? 'Biri kılıçla devrildi, biri sözle kazanıldı; demir bile bağışlanınca yumuşadı.' : 'Kömür söndü, demir kırıldı, kanat yere indi; Karaş Han atsız kaldı.',
      `${P.name || 'Alp'} çerağı avucunda taşıdı, ataların önünde durdu, taht kurulan ini boş bıraktı.`, 'Güneş o sabah vaktinden önce doğdu. Kimse ona neden erken geldin demedi.', '"Yeriniz yurdunuz hep şen, ocağınız hep yanar olsun. Bu destan da senindir."'] : ['Ozan der ki:', 'Yedi kat aşıldı, dokuz kilit kırıldı; Erlik Han dizini yere koydu.', 'O gece obada hiçbir ocak sönmedi, hiçbir çocuk ağlamadı.',
      `${P.name || 'Alp'} ateşin başına oturdu. Kimse nasıl olduğunu sormadı, herkes anlattı.`, 'Dede Korkut geldi, kopuzunu aldı eline:', '"Ölüm geldiğinde arı imandan ayırmasın. Bu destan senindir."'];
    const el = document.createElement('div');
    el.className = 'finale'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Destanın sonu');
    el.innerHTML = `<div class="fn-text"></div><div class="fn-card"><em>${six ? 'ALTINCI' : five ? 'BEŞİNCİ' : four ? 'DÖRDÜNCÜ' : three ? 'ÜÇÜNCÜ' : two ? 'İKİNCİ' : 'BİRİNCİ'} DESTAN TAMAMLANDI</em><h2></h2><div class="fn-stats"></div>
      <div class="buttons"><button data-x="share">Destanını Paylaş</button><button data-x="plus">Destan+ Başlat</button><button data-x="stay">Bozkırda Kal</button></div>
      <p>${six ? { su: 'Kalıcı kazanç: canın %4 arttı. ', silah: 'Kalıcı kazanç: vuruş gücün %3 arttı. ', yele: 'Kalıcı kazanç: bineğin %4 hızlandı. ' }[S.q69.pick || 'su'] : five ? { pay: 'Kalıcı kazanç: kut kapasiten %5 arttı. ', bagla: 'Kalıcı kazanç: vuruş gücün %3 arttı. ', butun: 'Kalıcı kazanç: canın %4 arttı. ' }[S.q61.pick || 'pay'] : four ? { kiyan: 'Kalıcı kazanç: canın %4 arttı. ', nukuz: 'Kalıcı kazanç: vuruş gücün %3 arttı. ', borte: 'Kalıcı kazanç: canın ve vuruş gücün %2 arttı. ' }[S.q53.pick || 'borte'] : three ? { otur: 'Kalıcı kazanç: vuruş gücün %5 arttı. ', birak: 'Kalıcı kazanç: canın %8 arttı. ', kir: 'Kalıcı kazanç: kut kapasiten %10 arttı. ' }[this.end] : `Yeni: bozkırda kalırsan Kam Bögü ${two ? 'üçüncü' : 'ikinci'} destanı anlatır. `}Destan+: gücün ve eşyan seninle kalır, hikâye baştan başlar, düşmanlar güçlenir ve daha çok EXP verir.</p></div>`;
    const box = el.querySelector('.fn-text');
    lines.forEach((l, i) => { const p = document.createElement('p'); p.textContent = l; p.style.animationDelay = `${0.4 + i * 2.1}s`; box.appendChild(p); });
    el.querySelector('h2').textContent = P.name || 'Alp';
    const cell = (k, v) => { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = v; s.textContent = k; d.append(b, s); el.querySelector('.fn-stats').appendChild(d); };
    cell('Kahraman', CLASSES[P.cls].name); cell('Seviye', P.level); cell('Düşman', kills); if (T > 0) cell('Süre', T < 60 ? `${T} dk` : `${Math.floor(T / 60)} sa ${T % 60} dk`); cell('Ün', g.feats?.got.size || 0); if (this.ngp) cell('Destan+', this.ngp);
    for (const t of ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown']) el.addEventListener(t, (e) => e.stopPropagation());
    const calm = guardTaps(el.querySelector('.buttons'), 600), card = () => { el.classList.add('done'); calm(); }; // anlatıyı geçen dokunuş Destan+ başlatmasın
    const tm = setTimeout(card, 1200 + lines.length * 2100);
    box.onclick = () => { clearTimeout(tm); card(); };
    const close = () => {
      clearTimeout(tm); el.remove(); g.orbitR = 0; document.body.classList.remove('cine', 'ending');
      if (P.cm) P.cm.gesture = null;
      g.cam.yaw = P.facing; g.cam.vyaw = undefined; g.state = 'play';
      if (!g.touch && !g.testMode) g.input.requestLock();
    };
    el.querySelector('[data-x="stay"]').onclick = () => { close(); g.save(); };
    el.querySelector('[data-x="share"]').onclick = () => { close(); g.shareStory(); };
    el.querySelector('[data-x="plus"]').onclick = () => { close(); this.plus(); };
    document.body.appendChild(el);
    this.close = close;
    g.save();
    return el;
  }

  /** Üçüncü destanın sözü: verilen kararlara göre kurulur. */
  thirdEnd() {
    const g = this.game, S = g.quests.state, ad = g.player.name || 'Alp', spared = S.q16.choice === 'bagis';
    return ['Ozan der ki:', S.q24.pick === 'kapici' ? 'Hain dediler, o babaydı; yalan dediler, o korkuydu.' : 'Yanlış ada damga vuruldu, sonra o damga herkesin önünde silindi.',
      S.q27.pick === 'bagis' ? 'Toyun ateşin başına oturdu, tuzu uzatan el önce titredi, sonra titremedi.' : 'Toyun ateşe uzaktan baktı, oğlu her gece avucunda bir köz taşıdı.',
      S.q35.pick === 0 ? 'Bir kuzgun yirmi yıl sonra parmaklarını saydı: on taneydi.' : 'Bir han göğü seçti; adı var, sesi var, gölgesi yerde.',
      { otur: `${ad} tahta oturdu, ama yalnız dolunayda. Öteki geceler ocağın başındaki yeri hiç soğumadı.`, birak: spared ? 'Tahtın yanına bir örs kondu. Gelen ölüye yol, bir de çivi verildi.' : 'Tahtın kolluğuna bir kanat gölgesi düştü. Ölüler artık yolu sormadı.', kir: 'Demir çatladı, su yürüdü, ateş yuttu. Boş taht artık boş bile değil: yok.' }[this.end],
      '"Oturacak yeri olana taht gerekmez. Bu destan da senindir."'];
  }

  /** Dördüncü destanın sözü. */
  fourthEnd() {
    const g = this.game, S = g.quests.state, ad = g.player.name || 'Alp';
    return ['Ozan der ki:', 'Dağ dört yüz yıl sustu, çünkü soran olmadı.', { misafir: `${ad} kapıya misafir geldi, yol olup çıktı.`, akraba: `${ad} akrabayım dedi, dört yüz yıllık borcu ödedi.`, alp: `${ad} bir çocuğun çekicini duydu, dağı yerinden oynattı.` }[S.q47.pick] || `${ad} yarığa sığdı, bir halk dağdan taştı.`,
      S.q51.pick === 'borte' ? 'Gök yeleli bir yavru, kızıl yemenili bir kızın ardından koştu.' : 'Gök Yeleli yavrularıyla sırtlara çekildi; yolu bilen hep vardır.',
      { kiyan: 'Tünelden önce en yaşlı ayak çıktı, toprak yumuşadı.', nukuz: 'Tünelin ağzına bir ad kazındı, rüzgâr onu her gün okur.', borte: 'Tünelden önce bir çocuk çıktı, göğün büyüklüğüne güldü.' }[S.q53.pick] || 'Tünelden önce çocuklar çıktı.',
      '"Karlı kara dağların yıkılmasın. Kapın açık, ocağın sıcak olsun. Bu destan senindir."'];
  }

  /** Beşinci destanın sözü. */
  fifthEnd() {
    const g = this.game, S = g.quests.state, ad = g.player.name || 'Alp';
    return ['Ozan der ki:', 'Ay eksildi, oba tencereye vurdu; ses göğe vardı, geri gelmedi.', { karanlik: `${ad} karanlıkta yolunu bulamayanlar için çıktı yukarı.`, cocuk: `${ad} bir çocuğun sorusunu alıp altıncı kata çıktı.`, dev: `${ad} doğruyu söyledi, Ay Ata doğruyu sevdi.` }[S.q57.pick] || `${ad} ışığın yolunu yürüdü, göğün altıncı katına çıktı.`,
      S.q59.pick === 'iyi' ? 'Gün Ana sözün arkasını duydu, ilk ışığını sormadan verdi.' : 'Gün Ana gerçeği duydu, o sabah biraz erken doğdu.',
      { pay: 'Yelbeğen her ay payını alır. Oba bakar, "afiyet olsun" der.', bagla: 'Dolunaya bak: yedi baş, bir çalı, bir kazan. Tutunan düşmez.', butun: 'Demir Dağ\'ın vadisinden horultu gelir. Çocuklar kapısına çalı bırakır.' }[S.q61.pick] || 'Ay yerine döndü, tencereler ocağa.',
      '"Karanlık gecelerde ayın dolun olsun, yolun aydın olsun. Bu destan senindir."'];
  }

  /** Altıncı destanın sözü. */
  sixthEnd() {
    const g = this.game, S = g.quests.state, ad = g.player.name || 'Alp';
    return ['Ozan der ki:', `Pınar kurudu, yer yarıldı. ${ad} suyun ardından aşağı indi, atı orada dile geldi.`,
      { ayi: 'Zinciri kırılan ayı borcunu pençesiyle ödedi.', kaplan: 'Dikeni çekilen kaplan borcunu sessizce ödedi.', karinca: 'Kırk bin karınca bir teşekkürü bölüştü, demir delik deşik oldu.' }[S.q68.pick] || 'Yedi canlı devin yedi kuşu yere düştü.',
      { anlat: 'Kül Ayım\'a söz verildi; o gece obada ilk kez mavi ottan söz açıldı.', gel: 'Kül Ayım babasını bırakmadı, ama o gün ilk kez biri ona sormuştu.', sus: 'Kül Ayım söz istemedi. Gölünde tutulmayan bir söz eksik kaldı.' }[S.q66.pick] || 'Aşağıda bir kız suyun sesini dinledi.',
      { su: 'Pınarın dibinde bir tüy durur. Eğilip bakan kendini biraz daha yukarıda görür.', silah: `${ad} silahını kaldırınca kabzasında rüzgâr eser.`, yele: 'Bir binek geçer bozkırdan, yelesinde kara bir tüy. Dinleyen olursa konuşur.' }[S.q69.pick] || 'Su yukarı döndü, testiler doldu.',
      '"Akan suyun kurumasın, kanadın kırılmasın, düştüğün yerden kalkasın. Bu destan senindir."'];
  }

  /** Destan+: hikâye sıfırlanır; seviye, eşya, ün, binek ve demirci kalır. */
  plus() {
    const g = this.game, P = g.player;
    this.ngp++;
    g.quests.restart(); g.sons.reset(); g.story.reset(); g.ergene.reset(); g.moon.reset();
    g.chapter.waves = new Set(); g.chapter.spawned = false;
    for (const e of g.enemies) {
      if (['kor', 'kirici', 'golge', 'gulyabani', 'engerek', 'sahmeran'].includes(e.type)) { e.dead = true; e.hp = 0; e.respawnT = Infinity; e.stateT = 9; e.mesh.visible = false; if (e.ring) e.ring.visible = false; }
      else { e.respawnT = e.def.respawn; e.reset(); e.mesh.visible = true; }
    }
    g.bossFight.seen.clear();
    g.side.told = { intro: true };
    g.chapter.sync(); g.passage.sync();
    P.respawn(); P.hp = P.maxHp;
    g.cam.yaw = Math.PI;
    g.ui.banner(`Destan+ ${this.ngp}`, 'Erlik unutmadı. Bozkır yeniden karardı');
    g.sfx.drum(); g.save();
  }
  /** Enemy.rescale ve gainXp okur. */
  get hpK() { return 1 + 0.25 * this.ngp; }
  get dmgK() { return 1 + 0.12 * this.ngp; }
  get xpK() { return 1 + 0.3 * this.ngp; }
}
