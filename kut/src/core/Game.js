import { PEEK } from '../world/rock.js';
import { Contact } from '../world/contact.js';
import { LEAF_MATS } from '../world/foliage.js';
import { Loot, lootWarm } from '../systems/Loot.js';
import { CharMenu } from '../ui/CharMenu.js';
import { DIFFICULTY } from '../data/difficulty.js';
import * as THREE from 'three';
import { Pace } from './Pace.js';
import { SH, updateLook } from '../world/look.js';
import { Input } from './Input.js';
import { Sfx } from './Sfx.js';
import { Trails } from './Trails.js';
import { Particles } from './Particles.js';
import { Renderer, QUALITY, LEVELS } from './Renderer.js';
import { World } from '../world/World.js';
import { heightAt, inErgene, PLACES, WORLD } from '../world/Terrain.js';
import { Player } from '../entities/Player.js';
import { Enemy, ENEMY_TYPES } from '../entities/Enemy.js';
import { GroundMark } from '../entities/groundMark.js';
import '../entities/underworld.js'; // V23 Bölüm II düşmanları ENEMY_TYPES'a eklenir
import { Atlas } from '../systems/Atlas.js';
import { drawMap, drawCodex, titleOf } from '../ui/MapView.js';
import { Controls, GestureBar } from '../ui/Controls.js';
import { Descent } from '../systems/Descent.js';
import { Prologue } from '../systems/Prologue.js';
import { Finale } from '../systems/Finale.js';
import { Sons } from '../systems/Sons.js';
import { Story } from '../systems/Story.js';
import { Ergene } from '../systems/Ergene.js';
import { Moon } from '../systems/Moon.js';
import '../systems/LowSteps.js';
import { Lower } from '../systems/Lower.js';
import '../entities/moonFoes.js';
import { registerMirrors } from '../entities/storyFoes.js';
import { Land } from '../systems/Land.js';
import { Gods } from '../systems/Gods.js';
import { landProp } from '../world/landProps.js';
import { Lore } from '../systems/Lore.js';
import { CharacterModel, prefetchParts } from '../entities/CharacterModel.js';
import { Smith } from '../systems/Smith.js';
import '../entities/erlik.js'; // Erlik Han
import '../entities/skirmishers.js'; // Kara Okçu, Karakuş
import '../entities/rider.js'; // Kara Atlı
import '../entities/steppeFoes.js'; // Kara Börü, Kara Kam, Demir Nöbetçi
import '../entities/skyFoes.js'; // Göğün altı önderi
import { Chapter } from '../world/chapter.js';
import { Passage } from '../systems/Passage.js';
import { BossFight } from '../systems/BossFight.js';
import { SideQuests } from '../systems/SideQuests.js';
import { Surge } from '../systems/Surge.js';
import { Arena } from '../systems/Arena.js';
import { Evolution } from '../systems/Evolution.js';
import { Tips } from '../ui/Tips.js';
import { Threat } from '../systems/Threat.js';
import { Fauna } from '../world/fauna.js';
import { Feats } from '../systems/Feats.js';
import { openShareCard } from '../ui/ShareCard.js';
import { PhotoMode } from '../ui/PhotoMode.js';
import { WorldEvents } from '../systems/Events.js';
import { Music } from './Music.js';
import { TalkView } from '../systems/TalkView.js';
import { Speech } from './Speech.js';
import { kisiBekci, makeKam as makeForgedKam } from '../entities/kisi.js';
import { NPC } from '../entities/NPC.js';
import { EnemyPool } from '../entities/pool.js';
import { Raven } from '../entities/Raven.js';
import { Projectiles } from '../entities/Projectiles.js';
import { Quests } from '../systems/Quests.js';
import { HUD } from '../ui/HUD.js';
import { TouchControls, isTouchDevice } from '../ui/Touch.js';
import { openTransfer, openArchiveFull, openSaveTrouble } from '../ui/Sheet.js';
import { Rescue } from './Rescue.js';
import { readPref, writePref } from '../util/pref.js';
import { gpuName, isSoftware, pcLevel } from './gpu.js';
import { Bench } from '../systems/Bench.js';
import { Lod } from './Lod.js';
import { lazyMatrices } from './matrices.js';
import { hasSave, loadSave, writeSave, beginHero, saveState, saveReason } from '../systems/Save.js';
import { mulberry32 } from '../util/noise.js';
import { clamp, damp, dampAngle, angleDiff } from '../util/math.js';
import { CLASSES } from '../data/classes.js';

/** Oyun mantığının en uzun adımı (sn). Kare bundan uzun sürerse aynı karede birkaç eşit adım işlenir: oyun yavaşlamaz. */
const STEP = 0.05;
/** Bir karede yakalanacak en uzun süre: çok yavaş telefonda mantık çizimi kovalayıp büsbütün kilitlenmesin. */
const CATCH_UP = 0.25;

const seenErrors = new Set();
/** Hatayı bir kez, ekranın altında küçük bir kutuda gösterir. */
function reportError(err) {
  const msg = String(err?.message || err);
  console.error(err);
  if (seenErrors.has(msg) || seenErrors.size > 3) return;
  seenErrors.add(msg);
  let box = document.getElementById('errbox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'errbox';
    box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:rgba(60,0,0,.9);color:#fff;font:12px/1.4 monospace;padding:8px 10px;border:1px solid #c44;border-radius:6px;white-space:pre-wrap;pointer-events:auto';
    box.onclick = () => box.remove();
    document.body.appendChild(box);
  }
  box.textContent += (box.textContent ? '\n' : 'Hata (bu kutunun ekran görüntüsünü gönder, kapatmak için dokun):\n') + msg + (err?.stack ? '\n' + String(err.stack).split('\n').slice(1, 3).join('\n') : '');
}

/** Kaydın bölümleri (kahraman dışında): her biri serialize/load bilir. */
const PARTS = ['quests', 'side', 'arena', 'descent', 'smith', 'atlas', 'finale', 'land', 'lore', 'gods', 'threat'];

export class Game {
  constructor(container) {
    const params = new URLSearchParams(location.search);
    this.testMode = params.has('test');
    this.raidInTest = params.has('giris');
    this.mailInTest = params.has('kuzgun');
    this.liveSave = !this.testMode || params.has('kayit'); // ekran gizlenince ve sayfa kapanınca kaydet

    this.scene = lazyMatrices(new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1500);
    this.touch = isTouchDevice();
    const resume = this.testMode ? null : Rescue.pending(); // grafik kopması ya da hata yüzünden yeniden açıldıysa
    this.gpu = this.touch || this.testMode && !params.has('kare') ? '' : gpuName(); // yalnız bilgisayarda: başlangıç grafiği ekran kartına göre
    const q0 = resume?.q || params.get('q') || readPref('kut-quality') || (this.gpu ? pcLevel(this.gpu) : null);
    const renderer = new Renderer(container, this.scene, this.camera, this.touch, q0, isSoftware(this.gpu));
    this.renderer = renderer;
    this.pace = new Pace(!this.testMode || params.has('kare'), params.get('kare'), !this.touch); // kare hızı: telefonda ısınma sınırı, bilgisayarda seçilen hız
    renderer.mobile = this.touch;
    renderer.onTier = (T) => this.tierChanged(T);
    this.cam = { yaw: Math.PI, pitch: 0.255, dist: 5.35, shake: 0, target: new THREE.Vector3() };

    this.input = new Input(renderer.domElement);
    this.sfx = new Sfx();
    this.world = new World(this.scene, renderer.r); this.world.renderCam = this.camera;
    renderer.before = (r, sc, cam) => this.world.lake.draw(r, sc, cam);
    this.particles = new Particles(this.scene);
    this.trails = new Trails(this); // silahın gerçek yolundan örülen iz
    this.projectiles = new Projectiles(this);
    this.pool = new EnemyPool(this); // çağrılan düşmanlar yeniden kullanılır
    this.particles.prewarm([new THREE.Mesh(this.projectiles.geo, this.projectiles.matFor('#ffffff')), new GroundMark().show(0.5, 1, 0), landProp('iye'), landProp('kilic'), ...lootWarm()]);
    this.setDifficulty(null);
    this.threat = new Threat(this); // Karanlık: güçlendikçe kademeli sertleşen düşmanlar
    this.ui = new HUD(this);
    this.player = new Player(this);
    this.loot = new Loot(this);
    this.menu = new CharMenu(this);
    this.quests = new Quests(this);
    this.npcs = [new NPC(this, { id: 'kam', name: 'Kam Bögü', make: makeForgedKam, x: 3.8, z: 3.2, facing: -2.3 })];
    this.raven = new Raven(this);
    this.enemies = [];
    this.spawnEnemies();

    this.state = 'title';
    this.time = 0;
    this.hitStop = 0;
    this.saveT = 0;
    this.drumT = 0;
    this.last = performance.now();

    // Grafik kalitesi: kayıtlı tercih > adres (?q=low|mid|high) > varsayılan yüksek
    const q = q0;
    // Telefonlar düşük kaliteyle başlar (Grafik düğmesiyle yükseltilebilir)
    this.setQuality(LEVELS.includes(q) ? q : this.touch ? 'low' : 'high', false);
    this.touchUI = this.touch ? new TouchControls(this) : null;
    this.ui.setTouch(this.touch);
    this.resize();
    this.keepTier = !this.touch && !this.testMode ? readPref('kut-basamak') : null; // bilgisayarda bulunan uyum basamağı bir sonraki açılışta da geçerli
    if (this.keepTier?.startsWith(this.quality + ':')) { const n = Math.min(+this.keepTier.split(':')[1] || 0, renderer.lastTier); if (n) { renderer.setTier(n); renderer.holdT = 45; } }

    this.input.onLockChange = (locked) => {
      if (!locked && this.state === 'play' && !this.player.dead) this.pause(true);
      if (locked && this.state === 'paused') this.pause(false);
    };
    addEventListener('resize', () => this.resize());
    // Uygulama arka plana geçince duraklat
    addEventListener('pageshow', () => { this.away = false; this.wake(0.6); });
    document.addEventListener('visibilitychange', () => {
      this.away = document.hidden; // arka planda döngü hiç çalışmaz (bazı WebView'lar çağırmayı sürdürüyor)
      if (!document.hidden) { this.last = performance.now(); this.wake(0.6); return; }
      if (this.state === 'play' && !this.player.dead) this.pause(true);
      if (this.liveSave && this.canSave) this.save(); // telefon uygulamayı haber vermeden kapatabilir
    });
    this.rescue = new Rescue(this, reportError);
    this.photo = new PhotoMode(this);
    this.lod = new Lod(this); // uzaklığa göre sadeleşen modeller, hafif gölgeler
    this.bench = new Bench(this); // telefon ölçümü ve kare sayacı
    this.events = new WorldEvents(this); // dünya olayları: baskın, Kut yıldızı, Umay'ın izi
    this.chapter = new Chapter(this); // V23 · Bölüm II
    this.bossFight = new BossFight(this); // aşamalı boss dövüşleri
    this.side = new SideQuests(this); // Basat, Ayşe Ana ve ozan anlatıları
    this.surge = new Surge(this); // Kut Coşkusu (sınıf hamlesi)
    this.arena = new Arena(this); // Er Meydanı (dalga modu) ve Tamga Taşları
    this.smith = new Smith(this); // Demirci Temür
    this.descent = new Descent(this); // Erlik'in yedi katı
    this.prologue = new Prologue(this); // baskınlı başlangıç
    this.finale = new Finale(this); // Bölüm III, bitiş, Destan+
    this.sons = new Sons(this); // Bölüm IV: Erlik'in Oğulları
    this.story = new Story(this); // Bölüm V: Boş Taht ve ara görevler
    this.ergene = new Ergene(this); // Bölüm VI: Demir Dağ
    this.moon = new Moon(this); // Bölüm VII: Ay'ı Yutan
    this.lower = new Lower(this); // Bölüm VIII: Yerin Altındaki Yer
    this.land = new Land(this); // Toprağın Sahipleri: bölge iyeleri, koruyucular, kayıt taşları
    this.lore = new Lore(this); // Destan Defteri'nin söylenceleri
    this.gods = new Gods(this); // Gök Sofrası: konuşma, gönül, saçı, ant ve göğün katları
    this.evo = new Evolution(this); // tanrıya evrilme: koşullar, son sınav, dönüşüm sahnesi
    registerMirrors(); // Tahtın Gölgesi, tanrı kalıplarından kurulur
    this.atlas = new Atlas(this); // keşif, harita, yolculuk
    this.controls = new Controls(this);
    this.gestures = new GestureBar(this);
    this.menu.register('map', 'Harita', () => drawMap(this.menu));
    this.menu.register('codex', 'Defter', () => drawCodex(this.menu));
    this.tips = new Tips(this); // bir kez gösterilen bağlam ipuçları
    this.feats = new Feats(this); // başarımlar (Ün) ve günlük sınavlar
    this.fauna = new Fauna(this); // kuş sürüleri, kartal, ateş böcekleri, yabani geyikler
    this.music = new Music(this.sfx);
    this.speech = new Speech(this); // tanrıların ve Demir Dağ halkının sesi
    this.talk = new TalkView(this); // konuşma kadrajı, konuşan ağız
    this.passage = new Passage(this);
    // Kalan modeller oyun açıldıktan sonra sırayla iner (veri tasarrufu açıksa yalnız gerektikçe)
    if (!this.testMode && !navigator.connection?.saveData) setTimeout(() => prefetchParts(['yigit', 'barbar', 'suikast', 'saman', 'bozat2', 'tengrik2']), 6000);
    this.ui.showTitle(hasSave(), () => this.openSelect(), () => this.start(false), () => openTransfer(this, true));
    if (resume?.go && hasSave()) this.start(false);
    if (this.testMode) {
      const cls = params.get('cls');
      if (CLASSES[cls]) { this.player.setClass(cls); this.player.name = CLASSES[cls].name; }
      this.start(true);
      const lv = +params.get('lvl'); if (params.has('tanri')) this.player.god = Math.min(3, +params.get('tanri') || 0);
      if (lv > 1 || this.player.god) { this.player.level = Math.max(1, lv); this.player.recalc(); this.player.loadModel(); }
    }
    // Bir karede hata çıkarsa oyun donmasın; hatayı ekranda göster (telefonda teşhis için)
    renderer.r.setAnimationLoop((t) => {
      if (this.away || this.rescue.halted || !this.pace.due(t)) return;
      const t0 = performance.now();
      try { this.frame(); this.rescue.frameOk(); this.bench.tick(t, performance.now() - t0); } catch (err) {
        this.input.endFrame(); // yarım kalan karenin tuşu bir sonrakinde yinelenmesin
        for (const m of this.hiddenFar || []) m.visible = true;
        if (this.hiddenFar) this.hiddenFar.length = 0;
        this.rescue.frameError(err);
        if (!this.rescue.halted) try { this.renderer.render(); } catch { /* sonraki kare */ }
      }
    });
    // Sekme kapanırken ya da telefon uygulamayı öldürürken son durum kaybolmasın
    addEventListener('pagehide', () => { if (this.liveSave && this.canSave) this.save(); });
    addEventListener('error', (e) => reportError(e.error || new Error(e.message)));
    addEventListener('unhandledrejection', (e) => reportError(e.reason));
  }

  enemyName(type) { return ENEMY_TYPES[type].name; }

  setQuality(level, announce = true) {
    this.quality = CharacterModel.kalite = level;
    this.renderer.setQuality(level, this.world.sun);
    const q = this.renderer.q;
    this.world.setShadowQuality(q.shadow, q.shadowExt, q.shadowSoft);
    const post = this.renderer.post, a2c = post ? !post.lite : !!this.renderer.r.getContextAttributes()?.antialias; // tek örneklemede kenar yumuşatması yaprağa delik açar (Yüksek'te açılıp Düşük'e geçince tuval tek örneklidir)
    for (const m of LEAF_MATS) if (m.alphaToCoverage !== a2c) { m.alphaToCoverage = a2c; m.needsUpdate = true; }
    this.world.setGrassDensity(q.grass);
    this.tierChanged(this.renderer.T);
    if (announce) this.ui.toast(`Grafik kalitesi: ${QUALITY[level].name}`, 'info', 2);
  }

  /** Kahramanın ekrandaki yeri: önüne giren dikili taşlar orada açılır (world/rock.js PEEK). */
  peekHole() {
    const P = PEEK.value, c = this.camera, d = this.player.pos, on = this.state === 'play' && !this.photo?.on; if (!on) { P.x = 0; return; }
    const v = (this._pk ||= new THREE.Vector3()).set(d.x, d.y + 1.05, d.z).applyMatrix4(c.matrixWorldInverse), z = -v.z; if (z < 1.2) { P.x = 0; return; }
    const b = this.renderer.r.getDrawingBufferSize(this._pb ||= new THREE.Vector2()), k = this.renderer.post?.scale || 1, f = c.projectionMatrix.elements; P.set(z, (v.x / z * f[0] * 0.5 + 0.5) * b.x * k, (v.y / z * f[5] * 0.5 + 0.5) * b.y * k, (1.15 / z) * f[5] * 0.5 * b.y * k);
  }

  /** Düşmanların, obalıların ve bineğin altındaki temas gölgeleri. */
  groundShades() {
    this.peekHole();
    const C = this.contact ||= new Contact(this.scene), w = this.world, P = this.player; C.begin(this.camera.position, w.daylight ?? 1);
    const sky = !!(this.gods?.below || this.moon?.below), M = this.gods?.body; if (M?.root.visible && M.cm && !(sky && M.pos.y > this.gods.C.y + 1)) C.put(M.pos, 0.55 * M.root.scale.x, 0, 1, 1, sky ? 1.25 : 0.9); for (const a of this.gods?.riv.aids || []) if (a.M?.root.visible) C.put(a.M.pos, 0.8, 0, 1, 1, 1);
    if (sky || (!w.free && !w.under)) { for (const e of this.enemies) if (e.mesh.visible && e.mesh.parent) C.body(e); for (const n of this.npcs) if (n.mesh.visible) C.put(n.pos, 0.62, 0, 1, 1, 0.85); const M2 = this.story.site.s?.m, M3 = this.moon.below?.m; if (M2?.mesh?.parent?.visible) C.put(M2.pos, M2.kind === 'karakazan' ? 0.95 : 0.62, 0, 1, 1, 0.95); if (M3?.mesh.visible && M3.pos.y < this.moon.C.y + 1) C.put(M3.pos, 0.8, 0, 1, 1, 1.1); if (P.mounted) C.put(P.pos, 1.05, P.facing, 0.75, 1.5, 0.9); }
    C.end();
  }

  /** Uyum basamağı değişince: gölge haritası, görünürlük uzaklığı ve parçacık sayısı (0. basamak seçili ayarın tam hâli). */
  tierChanged(T) {
    const q = this.renderer.q;
    this.world.setShadowQuality(this.renderer.shadowSize, q.shadowExt, q.shadowSoft);
    this.world.setDetail(T.far === 1 ? q : { ...q, detail: q.detail * T.far, treeLod: q.treeLod * T.far, terrLod: q.terrLod * T.far });
    this.particles.k = T.fx; this.world.lake.ease(T.far < 1);
    this.wake(1.4);
  }
  /** Oyun duruyorken de s saniye çizmeyi sürdür (ayar, ekran boyutu değişti, ekrana dönüldü). */
  wake(s) { this.awake = Math.max(this.awake || 0, s); }

  cycleQuality() {
    const next = LEVELS[(LEVELS.indexOf(this.quality) + 1) % LEVELS.length];
    writePref('kut-quality', next);
    this.setQuality(next);
  }

  /** Zorluğu seçer (null: kayıtlıyı ya da Normal'i kullanır) ve düşmanları yeniden ölçekler. */
  setDifficulty(id) {
    if (!id) id = readPref('kut-zorluk');
    if (!DIFFICULTY[id]) id = 'normal';
    this.diffId = id;
    this.diff = DIFFICULTY[id];
    writePref('kut-zorluk', id); this.threat?.clampBal();
    for (const e of this.enemies || []) if (!e.dead) e.rescale();
  }

  spawnEnemies() {
    const rng = mulberry32(777);
    const group = (type, cx, cz, r, n) => {
      let placed = 0;
      for (let i = 0; i < 400 && placed < n; i++) {
        const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r;
        const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        if (!this.world.canWalk(x, z) || !this.world.isClear(x, z, 1.2)) continue;
        if (Math.hypot(x - PLACES.camp.x, z - PLACES.camp.z) < 45) continue;
        if (inErgene(x, z, -4)) continue; // Demir Dağ'ın yamaçları ve vadisi
        if (this.enemies.some((e) => e.home.distanceTo(new THREE.Vector3(x, e.home.y, z)) < 4)) continue;
        this.enemies.push(new Enemy(this, type, x, z));
        placed++;
      }
    };
    group('abasi', PLACES.hills.x, PLACES.hills.z, 24, 8);
    group('abasi', PLACES.balbal.x + 12, PLACES.balbal.z + 10, 18, 4);
    // Albastılar gölün kıyısında
    const L = PLACES.lake;
    let n = 0;
    for (let i = 0; i < 64 && n < 7; i++) {
      const a = (i / 64) * Math.PI * 2 * 3 + i * 0.37, r = L.r * 0.85 + (i % 5) * 3;
      const x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r;
      if (!this.world.canWalk(x, z) || heightAt(x, z) > 6 || !this.world.isClear(x, z, 1.2)) continue;
      if (this.enemies.some((e) => Math.hypot(e.home.x - x, e.home.z - z) < 7)) continue;
      this.enemies.push(new Enemy(this, 'albasti', x, z));
      n++;
    }
    group('abasi', PLACES.lair.x + 26, PLACES.lair.z + 26, 8, 3);
    this.enemies.push(new Enemy(this, 'tepegoz', PLACES.lair.x, PLACES.lair.z));
    // Bozkırın yeni belaları: iki börü sürüsü, Demir Nöbetçi karakolları ve onları iyileştiren Kara Kamlar
    group('boru', -62, -52, 9, 3);
    group('boru', 128, -8, 9, 3);
    group('nobetci', -98, -88, 9, 2);
    group('karakam', -98, -88, 11, 1);
    group('nobetci', 72, -134, 9, 2); // V58: karakol, Demir Dağ'ın eteğinden batıya
    group('karakam', 72, -134, 11, 1);
    group('karakam', PLACES.balbal.x + 12, PLACES.balbal.z + 10, 16, 1);
    group('okcu', -98, -88, 14, 1);
    group('okcu', 72, -134, 14, 2);
    group('okcu', PLACES.hills.x, PLACES.hills.z, 26, 1);
    group('karakus', PLACES.hills.x + 18, PLACES.hills.z - 14, 16, 3);
    group('karakus', 118, 62, 14, 3);
    // Kara Atlılar: ikişerli devriye, obadan uzak yollarda
    group('suvari', 62, -98, 14, 2);
    group('suvari', -140, 60, 16, 2);
  }

  // ----------------------------------------------------------- akış
  /** Yeni oyun: karakter oluşturma ekranı (sınıf, isim, renkler). */
  openSelect() {
    this.sfx.init();
    this.state = 'select';
    const P = this.player;
    const first = Object.keys(CLASSES)[0];
    P.setClass(first);
    P.name = CLASSES[first].name;
    P.respawn();
    const sel = { cls: P.cls, look: { ...P.look }, name: P.name };
    this.ui.showSelect(sel, {
      pick: (id, look) => { P.setClass(id, look); P.respawn(); },
      look: (look) => P.setLook(look),
      start: (name) => { P.name = name; this.start(true); },
      back: () => { this.state = 'title'; },
    });
  }

  start(fresh, force = false) {
    this.sfx.init();
    if (fresh) {
      // Şimdiki kahraman arşive konup doğrulanmadan yeni oyun başlamaz
      let a = beginHero(force); if (!a.ok && this.testMode) a = beginHero(true);
      if (!a.ok) { openArchiveFull(this, a, () => this.start(true, true)); return; }
      this.player.level = 1; this.player.xp = 0;
      this.player.inv = []; this.player.eq = {}; this.player.gold = 0; this.player.steed = '';
      this.player.tp = 0; this.player.trainFor = {}; this.player.train = { skills: [0, 0, 0], attr: {}, mount: 0 };
      this.loot.clear();
      this.player.recalc();
      if (this.player.tier !== this.player.modelTier || this.player.god !== this.player.modelGod) this.player.loadModel();
      this.side.reset();
      this.threat.load(); this.evo.reset(); this.surge.reset(); this.arena.reset(); this.descent.reset(); this.smith.reset(); this.finale.reset(); this.sons.reset(); this.quests.restart(); this.story.reset(); this.land.reset(); this.lore.reset(); this.gods.reset();
      this.player.ore = { demir: 0, kor: 0 }; this.player.bond = {}; this.player.title = '';
      this.atlas.reset();
      this.player.respawn();
    } else {
      const s = loadSave();
      if (!s) { this.ui.toast('Kayıt açılamadı', 'warn', 4); return; }
      const note = s.recovered ? 'Son kayıt bozulmuştu, yedekten açıldı' : s.fixes.length ? `Kaydında bozulan bölüm onarıldı: ${s.fixes.slice(0, 3).join(', ')}` : '';
      if (note) setTimeout(() => this.ui.toast(note, 'warn', 6), 1500);
      // Bir bölüm yüklenemezse öbürleri yine yüklenir
      const part = (f) => { try { f(); } catch (err) { reportError(err); } };
      this.evo.reset();
      part(() => this.player.load(s.player));
      for (const k of PARTS) part(() => this[k].load(s[k]));
      part(() => { this.lower.reset(); this.story.reset(); this.ergene.reset(); this.moon.reset(); this.side.applyRewards(); });
      this.cam.yaw = this.player.facing;
    }
    this.threat.told = null;
    for (const e of this.enemies) if (!e.dead) { e.rescale(); e.hp = e.maxHp; } // düşmanlar açılışta 1. seviyeye göre kuruldu: kaydın seviyesine ve eşyasına getir
    this.chapter.sync();
    this.passage.sync();
    this.ui.hideSelect();
    this.ui.hideTitle();
    this.ui.setName(this.player.name); this.ui.setTitle(titleOf(this));
    this.cam.yaw = this.player.facing;
    this.state = 'play';
    const raid = fresh && (!this.testMode || this.raidInTest);
    if (raid) this.prologue.start();
    if ((!this.testMode || this.featsInTest) && !raid) setTimeout(() => this.feats.visit(), fresh ? 9000 : 2500);
    if (!this.testMode && !this.touch) this.input.requestLock();
    if (fresh) this.side.tell('intro');
    if (fresh) this.save(); // yeni kahramanın ilk kaydı: asıl kayıt ve yedek onun olur
    else this.descent.ask(); // yarım kalan yeraltı inişi
    if (fresh && !raid) setTimeout(() => this.ui.toast('Obadaki Kam Bögü seni bekliyor — yanına git ve ' + (this.touch ? 'Konuş düğmesine dokun' : 'E\'ye bas'), 'quest', 6), 600);
  }

  /** Destan kartı: o anki görüntü üstüne karakter, ün ve rekorlar yazılı PNG; paylaş, indir ya da metni kopyala. */
  shareStory() { return openShareCard(this); }

  /** Telefonda kısa titreşim (destekleyen cihazlarda; titreşim kapalıysa hiç). */
  buzz(pattern) {
    if (!this.touch || this.testMode || typeof navigator.vibrate !== 'function' || readPref('kut-buzz') === '0') return;
    try { navigator.vibrate(pattern); } catch { /* izin yok */ }
  }

  pause(on) {
    document.body.classList.toggle('paused', !!on); // telefonda duraklatınca dokunmatik kontroller gizlenir
    if (on) {
      this.state = 'paused';
      this.ui.showPause(true, () => { if (!this.touch) this.input.requestLock(); this.pause(false); });
    } else {
      this.state = 'play';
      this.ui.showPause(false);
    }
  }

  /**
   * Süs sistemlerini (olaylar, ipuçları, hayvanlar, kuzgun, müzik) korumalı çalıştırır: biri hata verirse
   * oyun sürer; üst üste üç kez hata veren sistem o oturumda kapatılır.
   */
  safe(id, f) {
    const n = (this.faults ??= {})[id] || 0;
    if (n >= 3) return;
    try { f(); } catch (err) { this.faults[id] = n + 1; reportError(err); }
  }

  /** Bozuk sayı (NaN) yayılmadan yakala: konum son sağlam yere, değerler sınıra döner. */
  guard() {
    const P = this.player, p = P.pos;
    if (Number.isFinite(p.x + p.y + p.z)) (this.goodPos ??= p.clone()).copy(p);
    else { p.copy(this.goodPos || new THREE.Vector3(0, 0, 8)); P.speedNow = 0; P.footV = 0; P.actV = 0; }
    if (!Number.isFinite(P.hp)) P.hp = P.maxHp;
    if (!Number.isFinite(P.sta)) P.sta = P.maxSta;
    if (!Number.isFinite(P.kut)) P.kut = P.maxKut;
    if (!Number.isFinite(P.gold)) P.gold = 0;
    for (const e of this.enemies) if (!Number.isFinite(e.pos.x + e.pos.z)) { e.pos.copy(e.home); e.knock?.set(0, 0); }
  }

  /** Kaydedilecek bir oyun sürüyor mu? */
  get canSave() { return ['play', 'paused', 'menu', 'photo', 'evrim'].includes(this.state); }
  /** Oyunun o anki durumu (kayıt biçiminde). */
  snapshot() {
    const held = this.descent.frozen(); if (held) return held; // yeraltında: son güvenli noktanın durumu
    const d = { player: this.player.serialize() };
    for (const k of PARTS) d[k] = this[k].serialize();
    return d;
  }
  /** Kaydeder; yalnız gerçekten yazıldıysa true döner. Yazılamazsa oyuncu uyarılır. */
  save() {
    this.saveT = 0; this.saveDue = 0; this.savedAt = performance.now();
    let ok = false;
    try { ok = writeSave(this.snapshot()); } catch (err) { reportError(err); saveState.ok = false; saveState.reason = 'bozuk'; }
    this.saveNote(ok);
    return ok;
  }
  /** Önemli bir olaydan sonra (boss, seviye, eşya, görev): birazdan bir kez kaydeder; art arda çağrılar tek kayıtta toplanır. */
  saveSoon() { this.saveDue ||= Math.max(performance.now() + 1000, (this.savedAt || 0) + 4000); }
  /** Kayıt durumu değişince ekrandaki uyarı; sorun sürerken en çok dakikada bir yinelenir. */
  saveNote(ok) {
    const now = performance.now();
    if (ok) {
      if (this.saveBad) { this.saveBad.remove(); this.saveBad = null; this.ui.toast('Kayıt yeniden çalışıyor, ilerlemen güvende', 'quest', 3); }
      return;
    }
    if (!this.saveBad) {
      const b = (this.saveBad = document.createElement('button'));
      b.id = 'kayit-uyari'; b.type = 'button'; b.textContent = 'Kaydedilemiyor';
      b.onclick = (e) => { e.stopPropagation(); openSaveTrouble(this); };
      document.body.appendChild(b);
    } else if (now - this.saveBadAt < 60000) return;
    this.saveBadAt = now;
    this.ui.toast(`İlerlemen kaydedilemedi! ${saveReason(saveState.reason)}`, 'warn', 6);
  }

  /** dur saniye boyunca oyun zamanını yavaşlatır; en yavaş an başlangıçtadır (min), sonra yumuşakça normale döner. */
  slowMo(dur, min = 0.3) {
    if (dur > (this.slowT || 0)) { this.slowT = dur; this.slowDur = dur; this.slowMin = min; }
  }

  timeScale(rawDt) {
    if (!(this.slowT > 0)) return 1;
    this.slowT -= rawDt;
    const k = Math.max(0, this.slowT / this.slowDur);
    return this.slowMin + (1 - this.slowMin) * (1 - k) ** 2;
  }

  onEnemyKilled(e) {
    this.player.gainXp(Math.round(e.def.xp * (e.elite ? 3 : 1) * (e.def.boss || e.arena ? 1 : this.threat.gain)));
    if (e.elite) { this.loot.grant(Math.random() < 0.25 ? 'epic' : 'rare'); this.ui.toast(`${e.title} yenildi: nadir ganimet!`, 'quest', 2.5); }
    if (!e.def.next) this.loot.roll(e); // atından düşen Karaş Han ganimeti yaya düşünce bırakır
    this.player.fx.kill(e); this.surge.on('kill'); this.land.onKill(e); this.lore.onKill(e); this.threat.onKill(e); this.gods.on('kill', e);
    if (e.elite && !this.descent.run) this.player.ore.demir += 2;
    this.feats.on('kill', e);
    // Çoklu kıyım: 2,5 sn içinde art arda yenilen düşmanlar
    const now = performance.now();
    this.killTimes = (this.killTimes || []).filter((t) => now - t < 2500);
    this.killTimes.push(now);
    const n = this.killTimes.length;
    if (n >= 2 && !e.def.boss) {
      const name = n >= 5 ? 'KUT FIRTINASI' : n === 4 ? 'BOZKIR FIRTINASI' : n === 3 ? 'ÜÇLÜ KIYIM' : 'ÇİFTE KIYIM';
      const P = this.player;
      this.ui.damageNumber(P.pos.clone().setY(P.pos.y + 3.2), name, 'emove', n >= 4 ? '#ff9a3a' : '#ffe39a');
      this.sfx.tone?.(440 + n * 110, 0.18, 'triangle', 0.1);
      this.feats.on('multi', n); if (n === 3) this.gods.on('triple');
    }
    if (this.descent.run) { this.descent.onKill(e); return; }
    if (e.arena) { this.arena.onKill(e); return; } // meydan düşmanları görev sayacına ve hikâyeye dokunmaz
    this.quests.onKill(e.type === 'kirici' ? 'kor' : e.type);
    if (e.type === 'tepegoz') {
      // V23: Tepegöz bir kez ölür; inin arkasındaki geçit açılır
      e.respawnT = Infinity;
      const q3 = this.quests.state.q3;
      q3.slain = true;
      if (q3.status === 'available') { q3.progress = 1; q3.status = 'ready'; }
      if (q3.status === 'ready') { this.ui.banner('Tepegöz yenildi', 'Altın damgalı mağaradan geç'); this.raven.guide(this.passage.goal); }
      else this.ui.banner('Tepegöz yenildi', 'Obada Kam Bögü ile konuş');
    } else if (e.def.next) this.ui.banner(`${e.def.name} atından düştü!`, 'Dövüş bitmedi');
    else if (e.def.boss) this.ui.banner(e.def.name + ' Yenildi!', 'Bozkır derin bir nefes aldı');
    if (e.def.boss) this.saveSoon();
  }

  onPlayerDeath() {
    this.save(); // ceza işlendi: oyunu kapatıp açmak onu geri almaz, kahraman obada uyanır
    this.gods.on('die'); if (this.land.cur) this.land.fell = this.land.cur; const haven = this.gods.below ? this.gods.haven() : this.moon.below ? this.moon.haven() : this.lower.on ? this.lower.haven() : this.descent.run || this.passage.inside || this.arena.run || this.evo.run ? null : this.land.haven(); // yakında iye taşı varsa orada da kalkılır
    this.ui.showDeath(true, () => {
      this.rise(null);
    }, haven && { ...haven, go: () => this.rise(haven.p) });
    if (document.pointerLockElement) document.exitPointerLock();
  }

  /** Yeniden ayağa kalkış: obada ya da (p verilirse) iye taşının yanında. */
  rise(p) {
    const P = this.player; this.ui.showDeath(false); if (!p) this.lower.up(); P.respawn();
    if (p) { const q = this.land.clear(p.x + 1.6, p.z + 3.4, 0.7); P.pos.set(q.x, q.y, q.z); P.facing = Math.atan2(p.x - q.x, p.z - q.z); P.iframes = 2; }
    this.land.fell = null;
    for (const e of this.enemies) if (!e.dead && e.engaged) e.setState('return');
    this.cam.yaw = p ? P.facing : Math.PI;
    if (!this.testMode && !this.touch) this.input.requestLock();
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.fov = this.camera.aspect < 1 ? 72 : 55; // dikey ekranda daha geniş açı
    this.camera.updateProjectionMatrix();
    this.renderer.resize(); this.wake(0.4);
  }

  // ------------------------------------------------------------ döngü
  /** Açılışta, kahraman modeli ya da kalite değişince bütün malzemeleri arka planda derletir (ilk bakış takılması olmaz). */
  warmUp(dt) {
    const key = `${this.quality}|${this.player.cm?.root.uuid || ''}|${this.enemies.filter((e) => e.cm).length > 3}`;
    if (key !== this.warmKey) { this.warmKey = key; this.warmT = 0.7; }
    if (!(this.warmT > 0) || (this.warmT -= dt) > 0) return;
    this.descent.realm.build(true);
    if (!this.chapter.step(5)) { this.warmT = 0.001; return; } // Bölüm II'nin anıtları baştan uzakta görünür; her karede biraz kurulur
    const t = performance.now(); this.renderer.warm(); this.warmMs = performance.now() - t; this.warmN = (this.warmN || 0) + 1;
  }

  frame() {
    // Bazı uygulama içi tarayıcılar pencere büyüyünce 'resize' göndermiyor (ör. Claude uygulaması):
    // boyutu her karede kontrol et, sıfır boyuttayken çizme.
    const vw = innerWidth, vh = innerHeight;
    if (vw !== this.vw || vh !== this.vh || !(Math.abs(this.camera.aspect - vw / vh) < 0.01)) {
      this.vw = vw; this.vh = vh;
      if (vw > 0 && vh > 0) this.resize();
    }
    if (!(vw > 0 && vh > 0)) return;
    const now = performance.now(), gap = Math.max(0, (now - this.last) / 1000);
    this.last = now;
    // Kare hep yavaşsa geçen süre tam işlenir (oyun ağırlaşmaz); tek seferlik takılmada ise düşman bir anda ileri sarmaz
    const rawDt = Math.min(gap, CATCH_UP, Math.max(STEP, (this.gapAvg || 0) * 1.5));
    this.gapAvg = (this.gapAvg || 0) * 0.8 + Math.min(gap, CATCH_UP) * 0.2;
    if (this.asleep(rawDt, now)) return;
    this.warmUp(rawDt);
    const inp = this.input;
    if (this.bench.run) { if (this.state === 'play') this.bench.hold(rawDt); else this.bench.finish(true); }
    this.touchUI?.beforeFrame();

    if ((this.state === 'play' || this.state === 'menu') && !this.ui.dialogOpen) {
      if (inp.pressed('KeyI') || inp.pressed('KeyB')) this.menu.toggle('bag');
      else if (inp.pressed('KeyK')) this.menu.toggle('train');
      else if (inp.pressed('KeyM')) this.menu.toggle('map');
      else if (inp.pressed('KeyJ')) this.menu.toggle('codex');
      else if (this.state === 'menu' && inp.pressed('Escape')) this.menu.close();
    }
    if (this.state === 'play') {
      if (inp.pressed('KeyH')) this.ui.toggleHelp();
      if (inp.pressed('KeyG')) this.cycleQuality();
      if (inp.pressed('KeyT')) this.toggleLock();
      if (inp.pressed('KeyP') && !this.bossFight.cine) this.photo.enter();
      if (inp.pressed('KeyV') && !this.ui.dialogOpen) this.gestures.toggle();
      if (this.ui.dialog?.options) for (let i = 0; i < 9; i++) if (inp.pressed('Digit' + (i + 1))) this.ui.pick(i);
      if (this.ui.dialogOpen && (inp.pressed('KeyE') || inp.pressed('Space') || inp.click(0))) this.ui.advanceDialog();
      else if (!this.ui.dialogOpen && inp.pressed('KeyE')) {
        const n = this.nearestNpc();
        if (n && !this.story.talk(n.id)) this.ownerOf(n.id).talk(n.id); // hikâyenin sözü önce gelir
      }
    }

    if (this.state === 'select') this.player.facing -= inp.dx * 0.01;
    const steps = Math.max(1, Math.ceil(rawDt / STEP - 1e-6));
    for (let i = 0; i < steps; i++) {
      this.time += rawDt / steps;
      this.simulate(rawDt / steps);
      if (steps > 1) { inp.pressedKeys.clear(); inp.mousePressed = [false, false, false]; } // bir basış bir kez işlenir
    }
    if (this.saveDue && now >= this.saveDue && this.canSave) this.save();
    this.present(rawDt);
    inp.endFrame();
  }

  /**
   * Duraklatılmışken dünya, parçacık, animasyon ve çizim durur; ekranda son görüntü kalır, menüler HTML olduğu için
   * çalışır. Pencere açıkken (çanta, harita, konuşma penceresi) arkadaki görüntü saniyede birkaç kez tazelenir.
   */
  asleep(dt, now) {
    if (this.state !== this.lastState) { this.lastState = this.state; this.wake(0.5); }
    const still = this.state === 'paused' || (this.state === 'menu' && !(this.warmT > 0));
    if (!still || this.bench.run) { this.awake = Math.max(0, (this.awake || 0) - dt); return false; }
    if (this.awake > 0) { this.awake -= dt; return false; }
    if (this.state === 'menu' && (this.menuT = (this.menuT || 0) - dt) <= 0) { this.menuT = 0.25; return false; }
    this.touchUI?.beforeFrame();
    if (this.state === 'menu') { // klavye kısayolları (bilgisayar)
      const inp = this.input;
      for (const [k, t] of [['KeyI', 'bag'], ['KeyB', 'bag'], ['KeyK', 'train'], ['KeyM', 'map'], ['KeyJ', 'codex']]) if (inp.pressed(k)) { this.menu.toggle(t); break; }
      if (inp.pressed('Escape')) this.menu.close();
    }
    if (this.sfx.ctx) this.safe('müzik', () => this.music.update('explore'));
    if (this.saveDue && now >= this.saveDue && this.canSave) this.save();
    this.pace.watch(this, dt);
    this.input.endFrame();
    return true;
  }

  /** Oyun mantığının bir adımı (en çok STEP saniye). */
  simulate(rawDt) {
    const inp = this.input;
    // Vuruş duraksaması (hit-stop) sadece oyun nesnelerini yavaşlatır
    this.ts = this.timeScale(rawDt);
    let dt = rawDt * this.ts; // ağır çekim (boss zaferi, kusursuz kaçış)
    if (this.hitStop > 0) { this.hitStop -= rawDt; dt = rawDt * 0.08; }
    const cine = this.bossFight.cine; // boss giriş sahnesi: dünya durur, yalnız boss canlanır

    if (this.lower.flight?.on) { // Kara Kuş'un sırtında: dünya durur, yalnız kuş uçar (V61)
      this.particles.update(dt); this.lower.flight.update(dt);
    } else if (this.evo.scene.on) { // dönüşüm sahnesi: dünya durur
      this.particles.update(dt);
      this.evo.scene.update(rawDt);
    } else if (cine) {
      cine.e.update(dt);
      this.particles.update(dt);
      this.bossFight.update(rawDt);
    } else if (this.state === 'play' || this.state === 'title' || this.state === 'select') {
      if (this.state !== 'title') this.player.update(dt);
      const deep = this.passage.deep; // mağaranın derininde bozkır bekler
      if (!deep) { this.updateEnemies(dt); this.separate(); }
      for (const n of this.npcs) { n.update(dt); n.setMarker(this.markOf(n.id)); } kisiBekci(dt);
      this.safe('silah izi', () => this.trails.update(dt));
      this.projectiles.update(dt);
      this.loot.update(dt);
      this.particles.update(dt);
      this.safe('kuzgun', () => this.raven.update(rawDt, this.time));
      if (this.state === 'play') this.guard();
    }

    if (this.state === 'play') {
      const n = this.nearestNpc();
      this.ui.prompt(!this.ui.dialogOpen && n && !this.touch ? `E — ${n.name} ile konuş` : null);
      this.descent.update(rawDt);
      if (!this.descent.run && !this.lower.on) this.passage.update(rawDt);
      const top = !this.descent.run && !this.passage.deep && !this.lower.on; // yeraltında ve mağaranın derininde bozkırın olayları bekler
      if (top) this.chapter.update(rawDt);
      if (!cine) this.bossFight.update(rawDt);
      if (top) {
        this.side.update(rawDt);
        this.quests.update(rawDt);
        this.arena.update(rawDt);
        this.weatherFx(rawDt);
        this.safe('olaylar', () => this.events.update(rawDt));
      }
      this.surge.update(rawDt);
      this.safe('evrim', () => this.evo.update(rawDt));
      this.safe('ipuçları', () => this.tips.update(rawDt));
      this.safe('baskın', () => this.prologue.update(rawDt));
      this.finale.update(rawDt);
      this.safe('oğullar', () => this.sons.update(rawDt));
      this.safe('hikâye', () => { this.ergene.update(rawDt); this.moon.update(rawDt); this.story.update(rawDt); this.lower.update(rawDt); });
      if (this.lower.on) this.safe('haber', () => this.quests.update(rawDt)); // aşağıda da kuzgun haber taşır
      this.safe('toprak', () => this.land.update(rawDt));
      this.safe('sofra', () => this.gods.update(rawDt));
      if (top) this.safe('harita', () => this.atlas.update(rawDt));
      this.gestures.update(rawDt);
      if (top) this.safe('hayvanlar', () => this.fauna.update(dt));
      this.touchUI?.update();
      if (this.player.pos.distanceTo(this.world.firePos) < 7 && this.player.potions < this.player.maxPotions && !this.player.dead) {
        this.player.potions = this.player.maxPotions;
        this.ui.toast('Ateşin başında dinlendin — kımız tulumun doldu', 'quest', 3);
      }
      this.saveT += rawDt;
      if (this.saveT > 15 && !this.player.dead) this.save();
    }
  }

  /** Karede bir kez: kamera, ses, dünya görüntüsü, arayüz ve çizim. */
  present(rawDt) {
    const cine = this.bossFight.cine;
    this.safe('konuşma', () => this.talk.update(rawDt)); this.updateCamera(rawDt); this.talk.camera(this.camera);
    Object.assign(this.sfx.ear, { x: this.player.pos.x, z: this.player.pos.z, yaw: this.cam.yaw });
    // Müzik: savaşan boss varsa davullu ezgi, gece seyrek, gündüz sakin bozkır
    if (this.sfx.ctx && this.state === 'play') {
      const fd = this.player.pos.distanceTo(this.world.firePos), pp = this.player.pos;
      const FW = PLACES.falls, LK = PLACES.lake, df = Math.hypot(pp.x - FW.x, pp.z - FW.z), dl = Math.max(0, Math.hypot(pp.x - LK.x, pp.z - LK.z) - LK.r), wt = df < 70 ? FW : LK, wd = Math.hypot(wt.x - pp.x, wt.z - pp.z) || 1;
      const water = { near: Math.max(0, 1 - dl / 22), falls: Math.max(0, 1 - df / 75) ** 2, pan: wd < 6 ? 0 : (-Math.cos(this.cam.yaw) * (wt.x - pp.x) + Math.sin(this.cam.yaw) * (wt.z - pp.z)) / wd };
      const alt = this.lower.on;
      this.safe('ortam', () => this.music.ambience(rawDt, { day: alt ? 0.5 : this.world.daylight ?? 1, storm: alt ? 0 : this.world.storm || 0, camp: Math.max(0, 1 - Math.max(0, fd - 10) / 32), fire: fd < 12 ? 1 - fd / 12 : 0, water: alt ? this.lower.water : water }));
    }
    if (this.sfx.ctx) {
      // Çarpışma: yakında saldırıya geçmiş sıradan düşman varsa (birkaç sn sonra sakinleşir)
      this.fightT = Math.max(0, (this.fightT || 0) - rawDt);
      if (this.state === 'play' && (this.fightScanT = (this.fightScanT || 0) - rawDt) <= 0) {
        this.fightScanT = 0.5;
        const P = this.player;
        if (this.enemies.some((e) => !e.dead && !e.def.boss && e.engaged && e.pos.distanceToSquared(P.pos) < 400)) this.fightT = 5;
      }
      this.speech.update();
      this.safe('müzik', () => this.music.update(this.state !== 'play' ? 'explore' : this.bossFight.active || this.land.champ || this.gods.champ || cine ? 'boss' : this.descent.run ? 'under' : this.fightT > 0 || this.arena.run || this.arena.mem.run || this.evo.run ? 'fight' : this.lower.on || (this.world.daylight ?? 1) < 0.3 ? 'night' : this.player.pos.lengthSq() < 900 ? 'camp' : 'explore'));
    }
    // Uzak kamerada ince detay parçasını (KutDetail) çizme: üçgen tasarrufu, gecikmeli geçiş
    const pcm = this.player.cm;
    if (pcm?.trimMesh) {
      const cd = this.camera.position.distanceTo(this.player.pos);
      const far = this.state !== 'select' && cd > (this.quality === 'low' ? 4.4 : 8.4) + (pcm.farTrim ? 0 : 0.7);
      if (pcm.farTrim !== far) { pcm.farTrim = far; pcm.personLOD?.(far); pcm.trimMesh.geometry.setDrawRange(0, far ? pcm.trimRange : Infinity); }
    }
    const mcm = this.player.riding && this.player.mount?.cm; // binilen hayvanın uzak dizini (seyrek kıl, sade koşum). V59.1'e dek trimMesh koşuluna takılı kalmıştı
    if (mcm?.mountLOD) {
      const far = this.camera.position.distanceTo(this.player.pos) > (this.quality === 'low' ? 4.4 : this.quality === 'mid' ? 6.4 : 11) + (mcm.lowDetail ? 0 : 0.7);
      if (mcm.lowDetail !== far) { mcm.lowDetail = far; for (const g of mcm.mountLOD) g.setDrawRange(0, far ? g.userData.rideFar : Infinity); }
    }
    // Arazi: oyuncunun ayak altı temas gölgesi
    this.world.terrain.userData.actor?.value.set(this.player.pos.x, this.player.pos.z, this.state === 'title' ? 0 : 1);
    this.world.trampleR = this.player.riding ? 1.9 : 1.1;
    this.world.under = this.descent.realm.on || this.passage.k > 0 || this.lower.on;
    this.world.update(rawDt, this.time, this.cam.target, this.camera.position);
    this.descent.realm.light(); this.passage.light(rawDt); this.lower.light(rawDt);
    // Mağarada ve yeraltında yağmur, bulut gölgesi ve güneş pusu olmaz; renk düzeltmesi yere ve saate göre seçilir
    { const cave = this.passage.k || 0, realm = this.descent.realm.on ? this.descent.realm.F : this.lower.on ? this.lower.F : null, open = realm ? 0 : 1 - cave;
      SH.kutAir.value.x *= open; SH.kutAir.value.y *= open; SH.kutSun.value.w *= open; updateLook(this.world, this.player.pos, rawDt, cave, realm); }
    if (this.state !== 'title' && this.state !== 'select') this.ui.update(rawDt, this.camera);
    // Uzaktaki düşmanları bu kare çizme (sisin içinde zaten seçilmiyorlar; her biri onlarca parça)
    const hidden = this.hiddenFar || (this.hiddenFar = []);
    const cp = this.camera.position;
    // Gölge menzilinin ötesinde ve görüş konisinin dışındaki düşmanları da çizme
    const frus = this.viewBounds || (this.viewBounds = new THREE.Frustum());
    this.camera.updateMatrixWorld();
    frus.setFromProjectionMatrix((this.viewProj || (this.viewProj = new THREE.Matrix4())).multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
    const eb = this.enemyBounds || (this.enemyBounds = new THREE.Sphere());
    // Arkada kalan ancak gölgesi görünecek kadar yakınsa çizilir (telefonda gölgesi de aranmaz)
    const cullD = this.touch ? 14 : (this.renderer.q?.shadowExt ?? 40) * 1.55 + 6;
    for (const n of this.npcs) {
      const d = Math.hypot(n.pos.x - cp.x, n.pos.z - cp.z);
      eb.center.copy(n.pos); eb.center.y += 1.5; eb.radius = 4;
      if (n.mesh.visible && (d > 130 || (d > cullD && !frus.intersectsSphere(eb)))) { n.mesh.visible = false; hidden.push(n.mesh); continue; }
      const near = d < (this.touch ? 15 : 30);
      if (n.shadowNear !== near) { n.shadowNear = near; n.casters ||= (() => { const L = []; n.mesh.traverse((o) => { if (o.isMesh && o.castShadow) L.push(o); }); return L; })(); for (const o of n.casters) o.castShadow = near; }
    }
    for (const e of this.enemies) {
      const d = Math.hypot(e.pos.x - cp.x, e.pos.z - cp.z);
      eb.center.copy(e.pos); eb.center.y += 2; eb.radius = e.def?.boss ? 12 : 5;
      const out = d > cullD && !frus.intersectsSphere(eb);
      e.unseen = out || d > 115;
      if (e.mesh.visible && e.unseen) { e.mesh.visible = false; hidden.push(e.mesh); continue; }
      // Uzaktaki düşmanlarda sadece gövde gölge düşürsün; kıyafet parçaları yakındayken
      if (!e.shadowParts || e.shadowPartsOf !== e.mesh.children.length) {
        e.shadowParts = [];
        e.mesh.traverse((o) => { if (o.isMesh && (o.userData.outfit || !o.isSkinnedMesh) && o.castShadow) e.shadowParts.push(o); });
        e.shadowPartsOf = e.mesh.children.length;
      }
      const near = d < 24;
      if (e.shadowNear !== near) { e.shadowNear = near; for (const o of e.shadowParts) o.castShadow = near; }
    }
    this.safe('temas gölgesi', () => this.groundShades());
    this.safe('sadeleştirme', () => this.lod.update(rawDt));
    this.renderer.render();
    for (const m of hidden) m.visible = true;
    hidden.length = 0;
    if (this.state === 'play') this.threat.tick(rawDt);
    this.pace.watch(this, rawDt);
    if (!this.testMode && this.state === 'play' && !this.pace.cap && !this.bench.run) {
      const r = this.renderer.adapt(rawDt, this.pace);
      if (r === 'kilit') this.ui.toast(this.touch ? "Telefon ısınmasın diye kare hızı 30'a sabitlendi (Ayarlar > Kare hızı)" : "Takılmasın diye kare hızı 30'a sabitlendi (Esc > Ayarlar > Kare hızı)", 'info', 4);
      if (r === 'seviye') { this.setQuality(LEVELS[LEVELS.indexOf(this.quality) - 1], false); writePref('kut-quality', this.quality); this.ui.toast(`Oyun akıcı kalsın diye grafik ${QUALITY[this.quality].name} yapıldı`, 'info', 4); }
      if (!this.touch) { const k = `${this.quality}:${this.renderer.tier}`; if (k !== this.keepTier) writePref('kut-basamak', this.keepTier = k); }
    }
  }

  /** Uzakta ya da kameranın görmediği yerde kendi hâlinde dolaşan düşman dört karede bir güncellenir (süre birikir, hızı değişmez). */
  updateEnemies(dt) {
    const P = this.player.pos, n = (this.tick = (this.tick || 0) + 1);
    this.enemies.slice().forEach((e, i) => {
      if (e.dead || e.engaged || e.def.boss || (e.pos.distanceToSquared(P) < 4900 && !e.unseen)) { this.stepEnemy(e, e.lag ? Math.min(e.lag + dt, 0.2) : dt); e.lag = 0; return; }
      e.lag = (e.lag || 0) + dt;
      if ((n + i) % 4 === 0) { this.stepEnemy(e, Math.min(e.lag, 0.2)); e.lag = 0; }
    });
  }
  /** Bir düşmandaki hata oyunun tamamını durdurmaz: üç kez hata veren düşman yerine döner, çağrılmışsa kaldırılır. */
  stepEnemy(e, dt) {
    try { e.update(dt); } catch (err) {
      reportError(err);
      if ((e.faults = (e.faults || 0) + 1) < 3) return;
      e.faults = 0;
      try { if (e.respawnT === Infinity && !e.def.boss) { e.hp = 0; e.die(); } else e.reset(); } catch { e.dead = true; e.stateT = 9; e.mesh.visible = false; if (e.ring) e.ring.visible = false; }
    }
  }

  /** Fırtınada uzağa düşen yıldırım: ışığı hemen, sesi uzaklığa göre sonra gelir. */
  weatherFx(dt) {
    const w = this.world;
    if (this.farBoom > 0 && (this.farBoom -= dt) <= 0) this.sfx.farThunder?.();
    if (!w.struck) return;
    w.struck = false;
    const a = this.cam.yaw + (Math.random() - 0.5) * 2.4, d = 55 + Math.random() * 45, P = this.player.pos;
    const p = new THREE.Vector3(P.x + Math.sin(a) * d, 0, P.z + Math.cos(a) * d); p.y = heightAt(p.x, p.z);
    this.particles.lightning(p, true);
    this.farBoom = 0.4 + d / 45;
  }

  /** Yerdeki bir nokta şu an kameranın görüş alanında mı? (yaklaşık: yatay açı) */
  inView(x, z, margin = 0.12) {
    const c = this.camera, dx = x - c.position.x, dz = z - c.position.z, half = Math.atan(Math.tan((c.fov * Math.PI) / 360) * c.aspect) + margin;
    const f = this.camF || (this.camF = new THREE.Vector3()); c.getWorldDirection(f);
    return Math.abs(angleDiff(Math.atan2(f.x, f.z), Math.atan2(dx, dz))) < half;
  }

  /** Etkin görevin istediği tür mü ve çevrede yeterince canlısı kalmadı mı? */
  wanted(e) {
    const q = this.quests.current(), s = q && this.quests.state[q.id], T = (t) => (t === 'kirici' ? 'kor' : t);
    if (!s || s.status !== 'active' || e.def.boss || T(e.type) !== q.target) return false;
    let n = 0; for (const o of this.enemies) if (!o.dead && T(o.type) === q.target && o.pos.distanceToSquared(this.player.pos) < 8100) n++;
    return n < q.count - s.progress;
  }
  /** Ölen düşmanın doğabileceği yer (kendi yuvası ya da yakınında bir nokta), uygun yer yoksa null. Oyuncunun yanında ve gözünün önünde belirmez. */
  respawnSpot(e) {
    if (e.def.boss && this.land?.cur) return null; // bölge görevi sürerken büyük boss dönmez
    const P = this.player.pos, h = e.home, d = Math.hypot(h.x - P.x, h.z - P.z), w = this.world;
    if (d > 35 && (d > 80 || !this.inView(h.x, h.z))) return h;
    if (!this.wanted(e)) return null;
    if (d > 20 && !this.inView(h.x, h.z)) return h;
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.283, r = 22 + Math.random() * 12, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r;
      if (Math.hypot(x - h.x, z - h.z) < 42 && Math.hypot(x, z) > 38 && !this.inView(x, z) && w.canWalk(x, z) && w.isClear(x, z, 1.2)) return { x, z };
    }
    return null;
  }
  /** (x, z) oyuncuya min metreden yakınsa çevrede daha uzak, olabildiğince görünmeyen bir yer bulur. */
  safeSpot(x, z, min = 20, r = 1.2) {
    const P = this.player.pos, w = this.world;
    if (Math.hypot(x - P.x, z - P.z) >= min) return { x, z };
    let best = { x, z }, bs = -1;
    for (let i = 0; i < 48; i++) {
      const a = i * 2.4, d = 2 + i * 0.6, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, k = Math.hypot(px - P.x, pz - P.z);
      if (!w.canWalk(px, pz) || !w.isClear(px, pz, r)) continue;
      if (k >= min && !this.inView(px, pz)) return { x: px, z: pz };
      if (Math.min(k, min) > bs) { bs = Math.min(k, min); best = { x: px, z: pz }; }
    }
    return best;
  }

  /** Konuşulan kişinin bağlı olduğu sistem. */
  ownerOf(id) { return [this.side, this.arena, this.smith, this.descent, this.ergene].find((o) => o.owns(id)) || this.quests; }

  /** Kişinin başındaki işaret. */
  markOf(id) { return this.story.wants(id) ? '?' : this.ownerOf(id).markerFor(id); }

  nearestNpc() {
    if (this.player.dead || this.descent.run) return null;
    let best = null, bd = 3.6;
    for (const n of this.npcs) {
      if (n.away) continue;
      const d = n.pos.distanceTo(this.player.pos);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }

  /** Düşmanların birbirinin içine girmesini engeller. */
  separate() {
    const list = this.alive ||= []; let n = 0; // aynı dizi: her karede yenisi üretilmez
    for (const e of this.enemies) if (!e.dead) list[n++] = e;
    if (list.length > n) list.length = n;
    const P = this.player;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
        const rr = a.radius + b.radius;
        const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr && d2 > 1e-6) {
          const d = Math.sqrt(d2), ka = a.def.still ? 0 : b.def.still ? 1 : 0.5, pa = (rr - d) * ka, pb = (rr - d) * (1 - ka); // kara tuğ yerinden oynamaz
          a.pos.x -= (dx / d) * pa; a.pos.z -= (dz / d) * pa;
          b.pos.x += (dx / d) * pb; b.pos.z += (dz / d) * pb;
        }
      }
      // Oyuncuyla çakışma: düşman itilir
      const dx = a.pos.x - P.pos.x, dz = a.pos.z - P.pos.z;
      const rr = a.radius + P.radius, d2 = dx * dx + dz * dz;
      if (!P.dead && d2 < rr * rr && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        if (a.def.still) { P.pos.x -= (dx / d) * (rr - d); P.pos.z -= (dz / d) * (rr - d); continue; }
        a.pos.x += (dx / d) * (rr - d); a.pos.z += (dz / d) * (rr - d);
      }
    }
  }

  /** Hedef kilidi: kameranın baktığı yöndeki en yakın düşmana kilitlen / bırak. */
  toggleLock() {
    if (this.lockTarget) { this.lockTarget = null; return; }
    const P = this.player;
    let best = null, bestScore = Infinity;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 22) continue;
      const score = d + Math.abs(angleDiff(this.cam.yaw, Math.atan2(dx, dz))) * 8;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (best) this.lockTarget = best;
    else this.ui.toast('Yakında kilitlenecek düşman yok', 'warn', 1.5);
  }

  /** Kilit için sıradaki düşman. side: ekranda kaydırılan yan (1 sağ, -1 sol); yoksa en yakın savaşan düşman. */
  lockNext(from, side = 0) {
    const P = this.player, base = Math.atan2(from.pos.x - P.pos.x, from.pos.z - P.pos.z);
    let best = null, bs = Infinity;
    for (const e of this.enemies) {
      if (e.dead || e === from || (!side && !e.engaged)) continue;
      const d = e.pos.distanceTo(P.pos), a = angleDiff(base, Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z));
      if (d > (side ? 20 : 13) || (side && (-a * side < 0.06 || Math.abs(a) > 2.2))) continue;
      const s = side ? Math.abs(a) * 8 + d * 0.3 : d + Math.abs(a) * 2;
      if (s < bs) { bs = s; best = e; }
    }
    return best;
  }

  /** Kamerayı karakterin arkasına hızla getir (telefonda çift dokunuş). */
  recenterCamera() { this.cam.recenter = true; }

  updateCamera(dt) {
    const c = this.cam, inp = this.input, P = this.player;
    if (this.state === 'title') {
      c.yaw += dt * 0.06;
      c.target.set(0, heightAt(0, 0) + 3, 0);
      const d = this.orbitR || 34; // bitiş sahnesinde ateşin çevresinde yakın dönüş
      if (this.orbitR) c.target.y -= 1.4;
      this.camera.position.set(Math.sin(c.yaw) * -d, c.target.y + (this.orbitR ? 3 : 9), Math.cos(c.yaw) * -d);
      this.camera.lookAt(c.target);
      return;
    }
    if (this.state === 'select') {
      // Karakterin önünden, hafif aşağıdan bakan vitrin kamerası
      const P = this.player, a = Math.PI; // dünyaya sabit açı: karakter döndükçe kamera yerinde kalır
      const portrait = innerHeight > innerWidth;
      const d = portrait ? 6.2 : P.cls === 'suikast' ? 2.84 : 3.06; // yatayda daha yakın vitrin
      c.target.set(P.pos.x, P.pos.y + 1.05, P.pos.z);
      const want = new THREE.Vector3(P.pos.x + Math.sin(a) * d, P.pos.y + 1.25, P.pos.z + Math.cos(a) * d);
      this.camera.position.lerp(want, 1 - Math.exp(-6 * dt));
      this.camera.lookAt(c.target);
      return;
    }
    if (this.photo.camera(this.camera)) return;
    if (this.bossFight.camera(this.camera, dt)) return;
    if (this.evo.scene.camera(this.camera)) return;
    if (this.passage.camera(this.camera)) return;
    if (this.lower.camera(this.camera, dt)) return;
    if (this.state === 'play') {
      c.yaw -= inp.dx * 0.0026 * this.controls.look;
      c.pitch = clamp(c.pitch + inp.dy * 0.002, -0.25, 1.2);
      if (inp.down('ArrowLeft')) c.yaw += 2.2 * dt;
      if (inp.down('ArrowRight')) c.yaw -= 2.2 * dt;
      if (inp.down('ArrowUp')) c.pitch = clamp(c.pitch - 1.2 * dt, -0.25, 1.2);
      if (inp.down('ArrowDown')) c.pitch = clamp(c.pitch + 1.2 * dt, -0.25, 1.2);
      c.dist = clamp(c.dist + inp.wheel * 0.8, 3.5, 16);

      // Kilitli hedef geçersizse bırak
      const L = this.lockTarget;
      if (L && (L.dead || L.pos.distanceTo(P.pos) > 30 || P.dead)) {
        // Kilitli düşman düşünce kilit yakındaki savaşan düşmana geçer
        this.lockTarget = L.dead && !P.dead ? this.lockNext(L) : null;
      }
      // Kilitliyken kamerayı hızla yana kaydırmak o yandaki düşmana geçirir
      c.flick = (c.flick || 0) * Math.exp(-7 * dt) + inp.dx; c.flickT = Math.max(0, (c.flickT || 0) - dt);
      if (this.lockTarget && !c.flickT && Math.abs(c.flick) > 150) {
        const n = this.lockNext(this.lockTarget, Math.sign(c.flick));
        c.flick = 0;
        if (n) { this.lockTarget = n; c.flickT = 0.45; this.sfx.ui?.(true); this.buzz?.(12); }
      }
      const manual = Math.abs(inp.dx) + Math.abs(inp.dy) > 0;
      if (manual) { c.manualT = 0; c.recenter = false; } else c.manualT = (c.manualT || 0) + dt;

      if (this.lockTarget) {
        // Kamera, oyuncu ile hedef arasındaki çizgiyi izler
        const T = this.lockTarget;
        c.yaw = dampAngle(c.yaw, Math.atan2(T.pos.x - P.pos.x, T.pos.z - P.pos.z), 5, dt);
        c.pitch = damp(c.pitch, T.trial ? 0.17 : 0.38 - 0.13 * (c.tall || 0), 3, dt); // tanrı uzun: kamera alçalır, başı üst düğmelerin altında kalmaz
      } else if (c.recenter) {
        c.yaw = dampAngle(c.yaw, P.facing, 10, dt);
        if (Math.abs(angleDiff(c.yaw, P.facing)) < 0.03) c.recenter = false;
      } else if (this.touch && c.manualT > 1 && P.speedNow > 1.5 && !P.action) {
        // Otomatik takip: yürürken kamera yavaşça karakterin arkasına döner
        const d = angleDiff(c.yaw, P.facing);
        if (Math.abs(d) < 2.4) c.yaw += d * (1 - Math.exp(-1.3 * dt)) * Math.min(1, P.speedNow / 6);
      }
    }
    const boss = this.enemies.find((e) => e.def.boss && e.engaged && e.pos.distanceTo(P.pos) < 40);
    const sky = this.surge.busyT > 0 && this.surge.god; // tanrı hamlesi: kamera geri çekilir ve göğe açılır
    c.sky = damp(c.sky || 0, sky ? 1 : 0, sky ? 7 : 3, dt); if (!sky && c.sky < 0.004) c.sky = 0;
    const dist = c.dist + (P.riding ? 1.65 : 0) + (boss ? 4 : 0) + (sky ? (boss ? 2 : 4.5) : 0);
    // V56: uzun boss'un (Tepegöz, Erlik…) başı üstteki can çubuğunun arkasında kalmasın: yakındayken kamera biraz açılır ve yukarı bakar
    const tall = boss && !boss.trial && this.vw > this.vh ? clamp((boss.scale * (boss.type === 'karasatli' ? 3.2 : 2.35) - 3.2) / 2.2, 0, 1) * clamp((20 - boss.pos.distanceTo(P.pos)) / 8, 0, 1) : 0;
    c.tall = damp(c.tall || 0, tall, 2.5, dt); if (!tall && c.tall < 0.004) c.tall = 0;
    // V58.1: iri boss dibindeyken kahraman onun bacaklarını örtmesin: kamera yana açılır, boss ortada, kahraman solunda kalır
    const teke = boss?.trial && this.vw > this.vh ? 1 : 0; // V59: tanrıyla teke tekte sırttaki hâle onu örtmesin
    if (teke || P.haleT) { P.haleT = damp(P.haleT || 0, teke, 3, dt); if (P.haleT < 0.01) P.haleT = 0; const H = P.cm?.root.getObjectByName('TanriHale'); if (H) H.material.uniforms.uAr.value = H.userData.arka * (1 - 0.68 * P.haleT); }
    const yk = !boss && this.vw > this.vh && this.state === 'play' ? this.story.yakin : null, SP = tall || teke ? boss.pos : yk, bd = SP ? Math.max(1, SP.distanceTo(P.pos)) : 1, side = (tall * clamp((11 - bd) / 4, 0, 1) + teke * clamp((19 - bd) / 5, 0, 1) + (yk ? clamp((13 - bd) / 4, 0, 1) : 0)) * (SP ? clamp((1.1 - Math.abs(angleDiff(Math.atan2(SP.x - P.pos.x, SP.z - P.pos.z), c.yaw))) / 0.5, 0, 1) : 0) * (P.riding ? 0.4 : 1);
    c.side = damp(c.side || 0, side, 2.2, dt); if (!side && c.side < 0.004) c.side = 0;
    c.bd = damp(c.bd || 5, clamp(bd, 3.6, 11), 4, dt); c.wide = damp(c.wide || 1.9, teke ? 1.75 : yk ? 1.55 : 1.1 + 0.5 * (tall ? boss.radius : 1.6), 3, dt); const open = c.side * c.wide, turn = Math.asin(Math.min(0.5, open / c.bd)); // open: yana kayma (m), turn: bakış dönüşü
    const HC = this.gods.champ && !this.gods.champ.dead && this.gods.champ.def.top && this.gods.champ.pos.distanceTo(P.pos) < 24 ? this.gods.champ : boss?.def.top && this.vw > this.vh && boss.pos.distanceTo(P.pos) < 24 ? boss : null; // gök önderi: başı can çubuğunun altında kalacak kadraj (aşağıda)
    c.curDist = damp(c.curDist || dist, dist + tall * 0.8 + (HC ? 1.7 : 0), 3, dt);
    // Dörtnalada görüş açısı genişler: hız hissi
    const fov = (this.camera.aspect < 1 ? 72 : 55) + (P.riding ? 9 * P.ride.rush + 3 * Math.min(1, P.speedNow / 12) : 0) - (this.moon.zoom || 0); // zoom: Ay'a bakarken görüş daralır
    // Darbe tekmesi görüşü kısa süre daraltır (telefonda ucuz: yalnız görüş açısı)
    c.fov = damp(c.fov ?? this.camera.fov, fov, 3, dt); if (Math.abs(c.fov - fov) < 0.05) c.fov = fov;
    c.kick = (c.kick || 0) < 0.02 ? 0 : damp(c.kick, 0, 9, dt);
    if (Math.abs(this.camera.fov - (c.fov - c.kick)) > 0.01) { this.camera.fov = c.fov - c.kick; this.camera.updateProjectionMatrix(); }
    // Kilitliyken kadraj, oyuncu ile hedefin arasına hafifçe kayar
    const LK = this.state === 'play' ? this.lockTarget : null, lx = LK ? LK.pos.x - P.pos.x : 0, lz = LK ? LK.pos.z - P.pos.z : 0, lk = LK ? Math.min(0.22, 1.3 / (Math.hypot(lx, lz) || 1)) : 0;
    c.ox = damp(c.ox || 0, lx * lk, 4, dt); c.oz = damp(c.oz || 0, lz * lk, 4, dt);
    const tx = P.pos.x + c.ox - Math.cos(c.vyaw ?? c.yaw) * open, ty = P.mesh.position.y + 1.7 + (this.evo.run?.on || this.gods.below?.duel || this.moon.below?.c ? 1 : 0), tz = P.pos.z + c.oz + Math.sin(c.vyaw ?? c.yaw) * open;
    c.target.set(damp(c.target.x, tx, 14, dt), damp(c.target.y, ty, 8, dt), damp(c.target.z, tz, 14, dt));
    if (Math.hypot(c.target.x - tx, c.target.y - ty, c.target.z - tz) > 10) c.target.set(tx, ty, tz);
    // Yumuşak kamera: girdi hedef açıyı değiştirir, görüntü açısı ona kısa bir gecikmeyle yaklaşır
    // (parmakla çevirirken titreme ve ani sıçrama olmaz). Büyük sıçramalarda (doğma vb.) direkt geç.
    if (c.vyaw === undefined || Math.abs(angleDiff(c.vyaw, c.yaw)) > 1.6) { c.vyaw = c.yaw; c.vpitch = c.pitch; }
    c.vyaw = dampAngle(c.vyaw, c.yaw, 16, dt);
    c.vpitch = damp(c.vpitch, c.pitch, 16, dt);
    const vp = c.sky ? c.vpitch + (Math.min(c.vpitch, 0.13) - c.vpitch) * c.sky : c.vpitch;
    const cp = Math.cos(vp), sp = Math.sin(vp), sy = Math.sin(c.vyaw + turn), cy = Math.cos(c.vyaw + turn);

    // Çarpışma: hedef ile kamera arasında arazi ya da büyük bir yapı (çadır, kaya, höyük) varsa yaklaş
    const allowed = this.cameraClearance(c.target, sy, cy, cp, sp, c.curDist);
    if (c.collDist === undefined) c.collDist = allowed;
    // Engel girince hemen yaklaş (içinden görünmesin), engel kalkınca yavaşça geri açıl
    c.collDist = allowed < c.collDist ? allowed : damp(c.collDist, allowed, 3.5, dt);
    const camD = Math.min(c.curDist, c.collDist);

    const pos = this.camera.position;
    pos.set(c.target.x - sy * cp * camD, c.target.y + sp * camD, c.target.z - cy * cp * camD);
    // Duvara yaslanınca kamera çok yaklaşır: yatayda yerinde kalıp yukarı çıkar, karakterin
    // sırtına yapışmak yerine omzunun üstünden aşağı bakar
    const tight = Math.max(0, 2.2 - camD);
    if (tight > 0) pos.y += tight * 0.55;
    // Kamera neredeyse kafanın içindeyse karakteri bu kare gizle (içinden görünmesin)
    if (this.state === 'play' && camD < 0.8) P.mesh.visible = false;
    // V56: göl ve dere üstünde kamera su yüzünün altına inmez (alttan bakınca su görünmez oluyordu)
    const ground = Math.max(heightAt(pos.x, pos.z) + 0.6, this.world.free || this.world.cave?.on ? -1e3 : WORLD.water + 0.4);
    if (pos.y < ground) pos.y = ground;
    // V57.1: önderin başı ekranın üst %31'inin altına gelene dek bakış yukarı kayar (en çok 15 derece; ayaklar kadrajdan çıkmaz)
    let lift = 0; const run = Math.hypot(c.target.x - pos.x, c.target.z - pos.z), axis = Math.atan2(c.target.y - pos.y, run);
    if (HC) { const hd = (HC.pos.x - pos.x) * sy + (HC.pos.z - pos.z) * cy; if (hd > 2.5) lift = clamp(Math.atan2(HC.pos.y + HC.def.top * HC.scale - pos.y, hd) - axis - Math.atan(Math.tan((this.camera.fov * Math.PI) / 360) * 0.38), 0, 0.26); }
    c.lift = damp(c.lift || 0, lift, 3.5, dt); if (!lift && c.lift < 0.003) c.lift = 0;
    if (c.shake > 0) {
      // Pürüzsüz sarsıntı (her kare rastgele değil; titreşim yerine sallanma)
      const s = c.shake * 0.3, t = performance.now() / 1000;
      pos.x += (Math.sin(t * 41.3) + Math.sin(t * 27.1 + 1.3)) * 0.5 * s;
      pos.y += (Math.sin(t * 37.7 + 2.1) + Math.sin(t * 23.3)) * 0.5 * s;
      pos.z += (Math.sin(t * 33.9 + 4.2) + Math.sin(t * 29.5 + 0.7)) * 0.5 * s;
      c.shake = Math.max(0, c.shake - dt * 2.2);
    }
    if (tight > 0) {
      // Dar yerde hedefin önüne bak: kamera aşağı değil ileri baksın
      const k = tight * 3.5;
      this._look = (this._look || new THREE.Vector3()).set(c.target.x + sy * k, c.target.y, c.target.z + cy * k);
      this.camera.lookAt(this._look);
    } else if (c.lift) this.camera.lookAt((this._look || (this._look = new THREE.Vector3())).copy(c.target).setY(pos.y + Math.tan(axis + c.lift) * run));
    else if (c.tall) this.camera.lookAt((this._look || (this._look = new THREE.Vector3())).copy(c.target).setY(c.target.y + c.tall * 0.17 * camD));
    else this.camera.lookAt(c.target);
  }

  /** Hedeften kameraya giden çizgide ilk engele kadarki güvenli uzaklık. */
  cameraClearance(T, sy, cy, cp, sp, maxD) {
    let best = maxD;
    const cave = this.world.cave;
    if (cave?.on) { best = cave.clearance(T, sy, cy, cp, sp, maxD); if (cave.depth > 1) return best; }
    // Arazi: çizgi boyunca örnekle
    const steps = cave?.on ? 0 : 14;
    for (let i = 1; i <= steps; i++) {
      const t = (i / steps) * maxD;
      const x = T.x - sy * cp * t, y = T.y + sp * t, z = T.z - cy * cp * t;
      if (y < heightAt(x, z) + 0.45) { best = Math.max(1.4, t - maxD / steps); break; }
    }
    // Büyük yapılar: yatay düzlemde çizgi-çember kesişimi (küçük kaya ve ağaç gövdeleri sayılmaz)
    const hx = -sy * cp, hz = -cy * cp; // birim uzunluk başına yatay ilerleme
    const hl2 = hx * hx + hz * hz, F = this.world.free;
    if (F && hl2 > 1e-4) { // yeraltı: kamera kat çemberinin dışındaki dikitlerin arkasına geçmesin
      const fx = T.x - F.x, fz = T.z - F.z, r = F.r + 0.7, b = fx * hx + fz * hz, d = b * b - hl2 * (fx * fx + fz * fz - r * r);
      if (d > 0) best = Math.min(best, Math.max(1.3, (-b + Math.sqrt(d)) / hl2));
    }
    if (hl2 > 1e-4) {
      // Yalnız orta noktanın değil, çizginin geçtiği bütün hücrelerin engellerine bak
      for (const col of this.world.nearSeg(T.x, T.z, T.x + hx * best, T.z + hz * best)) {
        if (col.r < 1.2 || col.camBox) continue; // camBox: gerçek boyutuyla aşağıda sınanır
        const r = col.r * 0.95 + 0.35;
        const fx = T.x - col.x, fz = T.z - col.z;
        // |f + h t|^2 = r^2
        const b = 2 * (fx * hx + fz * hz), cc = fx * fx + fz * fz - r * r;
        if (cc < 0) continue; // hedef zaten içinde (örn. çadır kapısı): yok say
        const disc = b * b - 4 * hl2 * cc;
        if (disc < 0) continue;
        const t = (-b - Math.sqrt(disc)) / (2 * hl2);
        if (t <= 0 || t >= best) continue;
        // Yapının üstünden bakıyorsa engel değil (yapı boyu ~ yarıçapın 1,5 katı)
        const y = T.y + sp * t;
        if (y > heightAt(col.x, col.z) + col.r * 1.5) continue;
        best = Math.max(0.6, t - 0.3); // çok yakınsa da yapının içine girmesin
      }
    }
    // Yüksek yapılar (sur, kule, saray, kapı kemeri, sütun): gerçek kutu/silindir ile ışın testi.
    // Duvara yaslanınca da kamera duvarın içine girmesin diye en yakın sınır daha kısa.
    const dir = [hx, sp, hz];
    if (!this.world.free) for (const B of this.world.camBlockers) {
      if (Math.hypot(B.cx - T.x, B.cz - T.z) > best + B.rad + 0.5) continue;
      if (B.tri) { const t = rayRock(T, dir, B, best); if (t !== null) best = Math.max(0.35, t - 0.1); continue; }
      // Önce paylı dene; hedef payın içinde kalıyorsa (duvara yaslanmış) paysız dene
      let t = rayBlocker(T, dir, hl2, B, 0.45, best);
      if (t !== null && t <= 0.05) t = rayBlocker(T, dir, hl2, B, 0, best);
      if (t === null || t <= 0.05) continue; // hedef yapının içinde (kemerin altından geçerken vb.)
      best = Math.max(0.35, t - 0.25);
    }
    return best;
  }
}

/** Işının kayaya dışarıdan girdiği ilk t, ya da null (yalnız ışına bakan yüzler; kayanın içinden çıkış sayılmaz). */
function rayRock(T, d, B, maxT) {
  const ox = T.x - B.cx, oy = T.y - B.cy, oz = T.z - B.cz, bb = ox * d[0] + oy * d[1] + oz * d[2];
  if (bb * bb - (ox * ox + oy * oy + oz * oz - B.rad * B.rad) < 0) return null;
  const P = B.tri; let best = maxT, hit = null;
  for (let i = 0; i < P.length; i += 9) {
    const ax = P[i], ay = P[i + 1], az = P[i + 2], ux = P[i + 3] - ax, uy = P[i + 4] - ay, uz = P[i + 5] - az, vx = P[i + 6] - ax, vy = P[i + 7] - ay, vz = P[i + 8] - az;
    const px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz;
    if (det < 1e-7) continue;
    const sx = T.x - ax, sy = T.y - ay, sz = T.z - az, u = sx * px + sy * py + sz * pz; if (u < 0 || u > det) continue;
    const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = d[0] * qx + d[1] * qy + d[2] * qz; if (v < 0 || u + v > det) continue;
    const t = (vx * qx + vy * qy + vz * qz) / det; if (t > 0.05 && t < best) { best = t; hit = t; }
  }
  return hit;
}

/** Işının (T + dir·t) yapıya girdiği ilk t, ya da null. */
function rayBlocker(T, d, hl2, B, pad, maxT) {
  let t0 = 0, t1 = maxT;
  const yr = slab(T.y, d[1], B.y0 - pad, B.y1 + pad);
  if (!yr) return null;
  t0 = Math.max(t0, yr[0]); t1 = Math.min(t1, yr[1]);
  if (B.box) {
    const xr = slab(T.x, d[0], B.x0 - pad, B.x1 + pad), zr = slab(T.z, d[2], B.z0 - pad, B.z1 + pad);
    if (!xr || !zr) return null;
    t0 = Math.max(t0, xr[0], zr[0]); t1 = Math.min(t1, xr[1], zr[1]);
  } else {
    const r = B.r + pad, fx = T.x - B.x, fz = T.z - B.z;
    const cc = fx * fx + fz * fz - r * r;
    if (hl2 < 1e-6) { if (cc > 0) return null; } else {
      const b = 2 * (fx * d[0] + fz * d[2]), disc = b * b - 4 * hl2 * cc;
      if (disc < 0) return null;
      const q = Math.sqrt(disc);
      t0 = Math.max(t0, (-b - q) / (2 * hl2)); t1 = Math.min(t1, (-b + q) / (2 * hl2));
    }
  }
  return t0 <= t1 ? t0 : null;
}

/** Işının [lo, hi] aralığında kaldığı t aralığı (yoksa null). */
function slab(o, d, lo, hi) {
  if (Math.abs(d) < 1e-6) return o >= lo && o <= hi ? [-Infinity, Infinity] : null;
  let a = (lo - o) / d, b = (hi - o) / d;
  if (a > b) { const k = a; a = b; b = k; }
  return [a, b];
}
