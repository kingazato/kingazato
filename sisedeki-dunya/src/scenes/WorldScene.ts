// Ana oyun sahnesi: cam şişe, içindeki minyatür dünya ve tüm dokunmatik etkileşimler.
import Phaser from 'phaser';
import { TEX_RES } from '../art/sprites';
import { audio } from '../core/Audio';
import { hub } from '../core/hub';
import { getBottle, getDef, type BottleDef } from '../game/catalog';
import { ECON } from '../game/config';
import type { GameState } from '../game/GameState';
import { POND, inPond, onIsland, randomLandPoint, randomPondPoint } from '../game/geometry';
import { DISCOVERIES, TIP_COUNT, type DiscoveryId } from '../game/progression';
import { t } from '../i18n';
import { bottlePolygon, clipBelowLine, type Pt } from '../world/bottleShape';
import {
  AnimalView,
  BuildingView,
  EntityView,
  PlantView,
  VillagerView,
  lerpColor,
  makeImage,
  ES,
  type WorldCtx,
} from '../world/entities';

const DEG = Math.PI / 180;
const MAX_TILT = 28 * DEG;
const NIGHT_TINT = 0x7c84c8;
const ISLAND_Y = 20; // ada üst yüzeyinin şişe merkezine göre konumu

interface ActiveDiscovery {
  id: DiscoveryId;
  obj: Phaser.GameObjects.Container;
  /** 'island' → ada koordinatı, 'root' → şişe koordinatı */
  space: 'island' | 'root';
  until: number;
  vx?: number;
  vy?: number;
}

export class WorldScene extends Phaser.Scene {
  gs!: GameState;
  private dpr = 1;
  private bottle!: BottleDef;
  private poly: Pt[] = [];

  // görüntü katmanları
  private root!: Phaser.GameObjects.Container;
  private interior!: Phaser.GameObjects.Container;
  private maskGfx!: Phaser.GameObjects.Graphics;
  private glassBack!: Phaser.GameObjects.Image;
  private glassFront!: Phaser.GameObjects.Image;
  private cork!: Phaser.GameObjects.Image;
  private tag!: Phaser.GameObjects.Container;
  private tagText!: Phaser.GameObjects.Text;
  private skyDay!: Phaser.GameObjects.Image;
  private skyNight!: Phaser.GameObjects.Image;
  private stars: Phaser.GameObjects.Image[] = [];
  private clouds: Phaser.GameObjects.Image[] = [];
  private lake!: Phaser.GameObjects.Graphics;
  private islandC!: Phaser.GameObjects.Container;
  private islandImg!: Phaser.GameObjects.Image;
  private pondWater!: Phaser.GameObjects.Image;
  private waterfall!: Phaser.GameObjects.TileSprite;
  private objects!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private rainEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private heartEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private splashEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fireflies: Phaser.GameObjects.Image[] = [];
  private ghost: Phaser.GameObjects.Image | null = null;

  // durum
  private views = new Map<number, EntityView>();
  private villagers = new Map<number, VillagerView>();
  private tilt = 0;
  private tiltTarget = 0;
  private tiltCounted = false;
  private slosh = 0;
  private sloshV = 0;
  private lastTilt = 0;
  private night = 0;
  private elapsed = 0;
  private raining = 0;
  private layoutTop = 80;
  private layoutBottom = 90;
  private layoutTween: Phaser.Tweens.Tween | null = null;
  private placing: string | null = null;
  private discovery: ActiveDiscovery | null = null;
  private nextDiscovery = 0;
  private saveT = 0;
  private bob = 0;

  // giriş
  private down: { x: number; y: number; t: number; id: number } | null = null;
  private dragging = false;
  private swipeDir = 0;
  private swipeAnchor = 0;
  private reversals: number[] = [];
  private longPressTimer: Phaser.Time.TimerEvent | null = null;
  private orientationTilt: number | null = null;
  private lastShakeAt = 0;
  private lastStrongTiltAt = 0;

  constructor() {
    super('world');
  }

  init(): void {
    this.gs = this.registry.get('gs');
    this.dpr = this.registry.get('dpr') ?? 1;
  }

  create(): void {
    this.night = this.gs.data.isNight ? 1 : 0;
    this.root = this.add.container(0, 0);
    this.buildBottle();
    this.buildIsland();
    this.buildEffects();
    this.syncEntities();
    this.applyTints();
    this.layout(false);
    this.bindInput();
    this.bindHub();
    this.nextDiscovery = this.elapsed + (this.gs.offlineSeconds > 3600 ? 3 : 25);

    this.scale.on('resize', () => this.layout(false));
    this.gs.bus.on('change', () => this.syncEntities());
    hub.emit('night', this.gs.data.isNight);
    hub.emit('ready');
  }

  // ===================================================================== kurulum
  private buildBottle(): void {
    this.bottle = getBottle(this.gs.data.bottle);
    this.poly = bottlePolygon(this.bottle);
    const def = this.bottle;

    // eskileri temizle
    this.glassBack?.destroy();
    this.glassFront?.destroy();
    this.cork?.destroy();
    this.tag?.destroy();
    this.interior?.destroy();
    this.lake?.destroy();
    this.maskGfx?.destroy();
    this.stars = [];
    this.clouds = [];
    this.fireflies = [];

    this.glassBack = this.add.image(0, 0, `glass_${def.id}_b`);
    const tex = this.textures.get(`glass_${def.id}_b`).getSourceImage() as HTMLCanvasElement;
    const gw = tex.width / TEX_RES;
    const gh = tex.height / TEX_RES;
    const top = -def.b - def.neckH - 18;
    this.glassBack.setOrigin(0.5, -top / gh).setScale(1 / TEX_RES);
    void gw;

    // iç mekan (maskeli): gökyüzü, yıldızlar, bulutlar, yağmur
    this.interior = this.add.container(0, 0);
    const skyH = def.b * 2 + def.neckH;
    const skyY = (-def.b - def.neckH + def.b) / 2;
    this.skyDay = makeImage(this, 'sky_day', 0, skyY).setDisplaySize(def.a * 2 + 20, skyH + 20);
    this.skyNight = makeImage(this, 'sky_night', 0, skyY).setDisplaySize(def.a * 2 + 20, skyH + 20);
    this.interior.add([this.skyDay, this.skyNight]);
    const rnd = new Phaser.Math.RandomDataGenerator(['stars']);
    for (let i = 0; i < 46; i++) {
      const s = makeImage(this, 'dot', rnd.between(-def.a + 20, def.a - 20), rnd.between(-def.b - def.neckH + 10, 40));
      s.setScale(rnd.realInRange(0.5, 1.2) / TEX_RES);
      s.setData('ph', rnd.realInRange(0, 6));
      this.stars.push(s);
      this.interior.add(s);
    }
    for (let i = 0; i < 3; i++) {
      const c = makeImage(this, 'cloud', -def.a + 60 + i * def.a * 0.8, -def.b * 0.55 + (i % 2) * 40);
      c.setScale((0.8 + (i % 2) * 0.3) / TEX_RES);
      c.setData('v', 6 + i * 3);
      this.clouds.push(c);
      this.interior.add(c);
    }
    this.rainEmitter = this.add.particles(0, 0, 'raindrop', {
      x: { min: -def.a, max: def.a },
      y: -def.b * 0.55,
      speedY: { min: 420, max: 560 },
      speedX: { min: -10, max: 10 },
      scale: { min: 0.7, max: 1.1 },
      alpha: { start: 1, end: 0.6 },
      lifespan: 900,
      quantity: 6,
      frequency: 16,
      emitting: false,
    });
    this.interior.add(this.rainEmitter);
    for (let i = 0; i < 14; i++) {
      const f = makeImage(this, 'glow', rnd.between(-def.a + 40, def.a - 40), rnd.between(-def.b * 0.6, 40));
      f.setTint(0xd8ff6a).setBlendMode(Phaser.BlendModes.ADD).setScale(0.09).setAlpha(0);
      f.setData('ph', rnd.realInRange(0, 6));
      this.fireflies.push(f);
      this.interior.add(f);
    }

    this.maskGfx = this.make.graphics({}, false);
    this.maskGfx.fillStyle(0xffffff);
    this.maskGfx.fillPoints(this.poly as Phaser.Types.Math.Vector2Like[], true);
    this.interior.setMask(this.maskGfx.createGeometryMask());

    this.lake = this.add.graphics();

    this.glassFront = this.add.image(0, 0, `glass_${def.id}_f`);
    this.glassFront.setOrigin(0.5, -top / gh).setScale(1 / TEX_RES);

    this.cork = makeImage(this, 'cork', 0, -def.b - def.neckH + 24);
    this.cork.setDisplaySize(def.neck * 2 + 22, 64);

    // seviye etiketi
    this.tag = this.add.container(def.neck + 14, -def.b - def.neckH + 34);
    const string = this.add.graphics();
    string.lineStyle(2.5, 0x6b4426);
    string.beginPath();
    string.moveTo(0, 0);
    string.lineTo(26, 34);
    string.strokePath();
    const board = this.add.graphics();
    board.fillStyle(0x4a2c18).fillRoundedRect(4, 30, 52, 36, 8);
    board.fillStyle(0xe8c48a).fillRoundedRect(6, 32, 48, 32, 7);
    board.fillStyle(0x6b4426).fillCircle(30, 37, 2.5);
    this.tagText = this.add.text(30, 50, '', {
      fontFamily: '"Baloo 2", sans-serif',
      fontSize: '17px',
      color: '#5a3416',
      fontStyle: 'bold',
    });
    this.tagText.setOrigin(0.5, 0.5).setResolution(2);
    this.tag.add([string, board, this.tagText]);
    this.tag.setRotation(-0.12);

    // sıralama: arka cam, iç, göl, ada, ön cam, mantar, etiket
    this.root.removeAll(false);
    this.root.add([this.glassBack, this.interior, this.lake]);
    if (this.islandC) this.root.add(this.islandC);
    this.root.add([this.glassFront, this.cork, this.tag]);
    if (this.islandC) this.islandC.setScale(def.islandScale);
    this.updateTag();
  }

  private buildIsland(): void {
    this.islandC = this.add.container(0, ISLAND_Y);
    this.islandC.setScale(this.bottle.islandScale);
    this.islandImg = makeImage(this, 'island');
    this.pondWater = makeImage(this, 'pond_water', POND.x, POND.y);
    this.waterfall = this.add.tileSprite(102, 70, 36 * TEX_RES, 64 * TEX_RES, 'waterfall');
    this.waterfall.setOrigin(0.5, 0).setScale(0.8 / TEX_RES, 1 / TEX_RES);
    this.objects = this.add.container(0, 0);
    this.fxLayer = this.add.container(0, 0);
    this.islandC.add([this.islandImg, this.waterfall, this.pondWater, this.objects, this.fxLayer]);
    // ada, ön camın altına
    this.root.addAt(this.islandC, this.root.getIndex(this.glassFront));
  }

  private buildEffects(): void {
    this.sparkEmitter = this.add.particles(0, 0, 'sparkle', {
      speed: { min: 40, max: 140 },
      scale: { start: 0.35, end: 0 },
      lifespan: 700,
      gravityY: 120,
      emitting: false,
      blendMode: 'ADD',
    });
    this.heartEmitter = this.add.particles(0, 0, 'heart', {
      speedY: { min: -90, max: -50 },
      speedX: { min: -30, max: 30 },
      scale: { start: 0.45, end: 0.15 },
      alpha: { start: 1, end: 0 },
      lifespan: 1000,
      emitting: false,
    });
    this.splashEmitter = this.add.particles(0, 0, 'dot', {
      speed: { min: 20, max: 60 },
      angle: { min: 200, max: 340 },
      scale: { start: 0.5, end: 0 },
      gravityY: 160,
      lifespan: 500,
      tint: 0xd8f4ff,
      frequency: 60,
      quantity: 1,
    });
    this.fxLayer.add([this.sparkEmitter, this.heartEmitter]);
    this.islandC.addAt(this.splashEmitter, 0);
  }

  // ============================================================= varlık eşitleme
  private syncEntities(): void {
    const d = this.gs.data;
    const alive = new Set<number>();
    const ensure = (uid: number, make: () => EntityView) => {
      alive.add(uid);
      if (!this.views.has(uid)) {
        const v = make();
        this.objects.add(v);
        this.views.set(uid, v);
        return true;
      }
      return false;
    };
    let added = false;
    for (const p of d.plants) added = ensure(p.uid, () => new PlantView(this, p)) || added;
    for (const b of d.buildings) added = ensure(b.uid, () => new BuildingView(this, b)) || added;
    for (const a of d.animals) added = ensure(a.uid, () => new AnimalView(this, a)) || added;
    for (const [uid, v] of this.views) {
      if (!alive.has(uid)) {
        v.destroy();
        this.views.delete(uid);
      } else {
        // veri nesnesi değişmiş olabilir (sıfırlama)
        const obj = this.gs.find(uid)?.obj;
        if (obj && (v as any).data_ !== obj) {
          v.destroy();
          this.views.delete(uid);
          added = true;
        }
      }
    }
    if (added && [...alive].some((u) => !this.views.has(u))) return this.syncEntities();
    // sakinler
    const homes = d.buildings.filter((b) => getDef(b.id).kind === 'building' && (getDef(b.id) as any).villager);
    const homeIds = new Set(homes.map((h) => h.uid));
    for (const h of homes) {
      if (!this.villagers.has(h.uid)) {
        const v = new VillagerView(this, h);
        this.objects.add(v);
        this.villagers.set(h.uid, v);
        added = true;
      }
    }
    for (const [uid, v] of this.villagers) {
      if (!homeIds.has(uid) || !d.buildings.some((b) => b === v.home)) {
        v.destroy();
        this.villagers.delete(uid);
      }
    }
    if (added) this.applyTints();
    this.updateTag();
  }

  private updateTag(): void {
    if (this.tagText) this.tagText.setText(`${t('shop.level', { level: this.gs.level })}`);
  }

  private applyTints(): void {
    const c = lerpColor(0xffffff, NIGHT_TINT, this.night);
    this.islandImg?.setTint(c);
    this.pondWater?.setTint(lerpColor(0xffffff, 0x8a9ae0, this.night));
    for (const v of this.views.values()) v.applyTint(c);
    for (const v of this.villagers.values()) v.applyTint(c);
  }

  // ===================================================================== yerleşim
  /** Arayüz alanlarına göre şişeyi ortala ve ölçekle */
  private layout(animate: boolean): void {
    const W = this.scale.width;
    const H = this.scale.height;
    const top = this.layoutTop * this.dpr;
    const bottom = this.layoutBottom * this.dpr;
    const def = this.bottle;
    const bw = def.a * 2 + 60;
    const topLocal = -def.b - def.neckH - 50;
    const botLocal = def.b + 14;
    const bh = botLocal - topLocal;
    const availH = Math.max(120, H - top - bottom);
    const s = Math.min((W * 0.94) / bw, availH / bh);
    const x = W / 2;
    const y = top + availH / 2 - ((topLocal + botLocal) / 2) * s;
    this.layoutTween?.stop();
    if (animate) {
      this.layoutTween = this.tweens.add({ targets: this.root, x, y, scale: s, duration: 320, ease: 'Cubic.easeOut' });
    } else {
      this.root.setPosition(x, y).setScale(s);
    }
  }

  // ========================================================================= giriş
  private bindInput(): void {
    const inp = this.input;
    inp.on('pointerdown', (p: Phaser.Input.Pointer) => {
      audio.unlock();
      this.down = { x: p.x, y: p.y, t: this.elapsed, id: p.id };
      this.dragging = false;
      this.swipeDir = 0;
      this.swipeAnchor = p.x;
      this.reversals = [];
      if (this.placing) {
        this.updateGhost(p.x, p.y);
        return;
      }
      this.longPressTimer?.remove();
      this.longPressTimer = this.elapsed > 0 ? this.timeEvent(520, () => this.longPress(p.x, p.y)) : null;
    });
    inp.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.placing) {
        this.updateGhost(p.x, p.y);
        return;
      }
      if (!this.down || !p.isDown) return;
      const dx = p.x - this.down.x;
      if (!this.dragging && Math.hypot(dx, p.y - this.down.y) > 12 * this.dpr) {
        this.dragging = true;
        this.longPressTimer?.remove();
      }
      if (this.dragging) {
        this.tiltTarget = Phaser.Math.Clamp((dx / (this.scale.width * 0.33)) * MAX_TILT, -MAX_TILT, MAX_TILT);
        this.detectShake(p.x);
      }
    });
    const up = (p: Phaser.Input.Pointer) => {
      this.longPressTimer?.remove();
      if (!this.down) return;
      const wasTap = !this.dragging && this.elapsed - this.down.t < 0.5;
      this.down = null;
      this.dragging = false;
      this.tiltTarget = 0;
      if (wasTap) this.tap(p.x, p.y);
    };
    inp.on('pointerup', up);
    inp.on('pointerupoutside', up);

    // cihaz sensörleri
    window.addEventListener('deviceorientation', (e) => {
      if (!this.gs.data.settings.motion || e.gamma === null) return;
      // dikey tutulan telefonda gamma: sağa-sola eğim
      this.orientationTilt = Phaser.Math.Clamp((e.gamma ?? 0) * 0.9 * DEG, -MAX_TILT, MAX_TILT);
    });
    window.addEventListener('devicemotion', (e) => {
      if (!this.gs.data.settings.motion) return;
      const a = e.acceleration ?? e.accelerationIncludingGravity;
      if (!a || a.x === null) return;
      const mag = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const threshold = e.acceleration ? 16 : 26;
      if (mag > threshold && this.elapsed - this.lastShakeAt > 1.5) this.shake();
    });
  }

  private timeEvent(ms: number, cb: () => void): Phaser.Time.TimerEvent {
    return this.time.addEvent({ delay: ms, callback: cb });
  }

  private detectShake(x: number): void {
    const dx = x - this.swipeAnchor;
    const minSwing = 28 * this.dpr;
    const dir = Math.sign(dx);
    if (Math.abs(dx) > minSwing) {
      if (this.swipeDir !== 0 && dir !== this.swipeDir) {
        this.reversals.push(this.elapsed);
      }
      this.swipeDir = dir;
      this.swipeAnchor = x;
    } else if (this.swipeDir !== 0 && dir !== this.swipeDir && Math.abs(dx) > minSwing * 0.5) {
      // yön değişiminin başlangıcı
    }
    if (this.swipeDir === dir) this.swipeAnchor = dir > 0 ? Math.max(this.swipeAnchor, x) : Math.min(this.swipeAnchor, x);
    this.reversals = this.reversals.filter((t0) => this.elapsed - t0 < 1.1);
    if (this.reversals.length >= 3 && this.elapsed - this.lastShakeAt > 1.2) {
      this.reversals = [];
      this.shake();
    }
  }

  /** ekran → ada yerel koordinatı */
  private toIsland(px: number, py: number): Phaser.Math.Vector2 {
    const m = this.islandC.getWorldTransformMatrix();
    const out = new Phaser.Math.Vector2();
    m.applyInverse(px, py, out);
    return out;
  }
  private toRoot(px: number, py: number): Phaser.Math.Vector2 {
    const m = this.root.getWorldTransformMatrix();
    const out = new Phaser.Math.Vector2();
    m.applyInverse(px, py, out);
    return out;
  }

  private pickEntity(lx: number, ly: number): EntityView | null {
    let best: EntityView | null = null;
    for (const v of [...this.views.values(), ...this.villagers.values()]) {
      if (v.alpha < 0.3) continue;
      if (v.hits(lx, ly) && (!best || v.y > best.y)) best = v;
    }
    return best;
  }

  private tap(px: number, py: number): void {
    if (this.placing) return this.tryPlace(px, py);
    const li = this.toIsland(px, py);
    const lr = this.toRoot(px, py);
    // 1) keşif
    if (this.discovery) {
      const d = this.discovery;
      const lp = d.space === 'island' ? li : lr;
      if (Phaser.Math.Distance.Between(lp.x, lp.y, d.obj.x, d.obj.y) < 40) return this.collectDiscovery();
    }
    // 2) varlık
    const v = this.pickEntity(li.x, li.y);
    if (v) return this.interact(v);
    // 3) gölet / göl
    if (inPond(li.x, li.y, 4) || this.inLake(lr.x, lr.y)) {
      const r = this.gs.collectPond();
      if (r.ok) {
        audio.play('splash');
        this.burstAt(li.x, li.y, 6);
        this.floatText(px, py, `+${r.value}`, 'i_drop');
      } else this.fail(r.reason, r.params);
      return;
    }
    // 4) boş ada / cam
    if (onIsland(li.x, li.y)) {
      audio.play('click');
      this.burstAt(li.x, li.y, 3);
    } else if (this.insideBottle(lr.x, lr.y)) {
      audio.play('tink');
    }
  }

  private longPress(px: number, py: number): void {
    if (!this.down || this.dragging || this.placing) return;
    const li = this.toIsland(px, py);
    const v = this.pickEntity(li.x, li.y);
    if (v && v.kind !== 'villager') {
      this.down = null; // dokunma sayılmasın
      audio.play('click');
      hub.emit('inspect', v.uid);
    }
  }

  private interact(v: EntityView): void {
    const g = this.gs;
    const screen = this.entityScreenPos(v);
    if (v instanceof PlantView) {
      const p = v.data_;
      if (g.plantReady(p)) {
        const r = g.harvestPlant(p.uid);
        if (r.ok) {
          audio.play('coin');
          this.burstAt(v.x, v.y - v.hitH * ES, 8);
          this.floatText(screen.x, screen.y, `+${r.value}`, 'i_star');
          this.squash(v);
        }
      } else if (p.hydration <= 0.9) {
        const r = g.waterPlant(p.uid);
        if (r.ok) {
          audio.play('splash');
          this.waterFx(v);
          this.floatText(screen.x, screen.y, t('toast.water'), 'i_drop');
        } else this.fail(r.reason, r.params);
      } else {
        hub.emit('inspect', v.uid);
        this.squash(v);
      }
    } else if (v instanceof BuildingView) {
      const r = g.collectBuilding(v.uid);
      if (r.ok) {
        audio.play('coin');
        this.burstAt(v.x, v.y - v.hitH * ES, 8);
        this.floatText(screen.x, screen.y, `+${r.value.amount}`, r.value.type === 'stars' ? 'i_star' : 'i_drop');
      } else hub.emit('inspect', v.uid);
      this.squash(v);
    } else if (v instanceof AnimalView) {
      const r = g.petAnimal(v.uid);
      if (r.ok) {
        audio.play('pet');
        this.heartEmitter.explode(4, v.x, v.y - v.hitH * ES);
        this.squash(v);
        if (r.value > 0) this.floatText(screen.x, screen.y, `+${r.value}`, 'i_star');
      }
    } else if (v instanceof VillagerView) {
      audio.play('pet');
      this.heartEmitter.explode(2, v.x, v.y - v.hitH * ES);
      this.squash(v);
    }
  }

  private entityScreenPos(v: EntityView): { x: number; y: number } {
    const m = this.islandC.getWorldTransformMatrix();
    const p = new Phaser.Math.Vector2();
    m.transformPoint(v.x, v.y - v.hitH * ES * 0.8, p);
    return p;
  }

  private squash(v: EntityView): void {
    if (this.tweens.isTweening(v)) return;
    this.tweens.add({ targets: v, scaleX: ES * 1.12, scaleY: ES * 0.9, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
  }

  private waterFx(v: EntityView): void {
    for (let i = 0; i < 8; i++) {
      const d = makeImage(this, 'raindrop', v.x + Phaser.Math.Between(-14, 14), v.y - v.hitH * ES - 30);
      d.setScale(0.5 / TEX_RES * 2);
      this.fxLayer.add(d);
      this.tweens.add({
        targets: d,
        y: v.y - 4,
        alpha: 0.2,
        duration: 380 + i * 30,
        delay: i * 30,
        ease: 'Quad.easeIn',
        onComplete: () => d.destroy(),
      });
    }
  }

  private burstAt(x: number, y: number, n: number): void {
    this.sparkEmitter.explode(n, x, y);
  }

  private fail(reason: string, params?: Record<string, string | number>): void {
    audio.play('error');
    hub.emit('toast', t(reason, params), 'warn');
  }

  /** Ekranda yükselen "+3 ⭐" metni */
  floatText(x: number, y: number, text: string, icon?: string): void {
    const c = this.add.container(x, y);
    const fs = Math.round(22 * this.dpr);
    const txt = this.add.text(0, 0, text, {
      fontFamily: '"Baloo 2", sans-serif',
      fontSize: `${fs}px`,
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#3a2a6a',
      strokeThickness: Math.round(5 * this.dpr),
    });
    txt.setOrigin(0, 0.5);
    let w = txt.width;
    if (icon) {
      const im = this.add.image(0, 0, icon).setDisplaySize(fs * 1.1, fs * 1.1);
      im.setOrigin(0, 0.5);
      txt.x = fs * 1.2;
      w += fs * 1.2;
      c.add(im);
    }
    c.add(txt);
    c.x -= w / 2;
    c.setDepth(1000);
    this.tweens.add({ targets: c, y: y - 70 * this.dpr, alpha: 0, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => c.destroy() });
  }

  // ================================================================== yerleştirme
  private startPlacing(id: string): void {
    this.cancelPlacing(false);
    this.placing = id;
    const def = getDef(id);
    this.ghost = makeImage(this, def.kind === 'plant' ? id : id);
    this.ghost.setAlpha(0.75).setScale(ES / TEX_RES);
    this.ghost.setVisible(false);
    this.objects.add(this.ghost);
    hub.emit('inspect', null);
  }

  private cancelPlacing(emit = true): void {
    this.placing = null;
    this.ghost?.destroy();
    this.ghost = null;
    if (emit) hub.emit('place:state', null, false);
  }

  private updateGhost(px: number, py: number): void {
    if (!this.placing || !this.ghost) return;
    const l = this.toIsland(px, py);
    // parmağın altında kalmasın diye hafif yukarı kaydırma yok: ada üzerinde doğrudan
    this.ghost.setPosition(l.x, l.y).setVisible(true);
    const ok = this.gs.canPlaceAt(this.placing, l.x, l.y).ok;
    this.ghost.setTint(ok ? 0xb8ffb8 : 0xff8a8a);
  }

  private tryPlace(px: number, py: number): void {
    if (!this.placing) return;
    const id = this.placing;
    const l = this.toIsland(px, py);
    const r = this.gs.placeItem(id, l.x, l.y);
    if (!r.ok) {
      this.fail(r.reason, r.params);
      return;
    }
    audio.play('pop');
    this.cancelPlacing(false);
    hub.emit('place:state', null, true);
    hub.emit('toast', t('place.done', { name: t('item.' + id) }), 'ok');
    const v = this.views.get(r.value);
    if (v) {
      v.setScale(0.2 * ES);
      this.tweens.add({ targets: v, scale: ES, duration: 420, ease: 'Back.easeOut' });
      this.burstAt(v.x, v.y - 10, 10);
    }
  }

  // ====================================================================== hub
  private bindHub(): void {
    hub.on('place:start', (id: string) => this.startPlacing(id));
    hub.on('place:cancel', () => this.cancelPlacing(false));
    hub.on('layout', (top: number, bottom: number) => {
      this.layoutTop = top;
      this.layoutBottom = bottom;
      this.layout(true);
    });
    hub.on('rain', () => this.shake());
    hub.on('toggleNight', () => this.toggleNight());
    hub.on('bottle', () => {
      this.buildBottle();
      this.layout(false);
      this.applyTints();
      this.tweens.add({ targets: this.root, angle: { from: -6, to: 0 }, duration: 600, ease: 'Elastic.easeOut' });
    });
    hub.on('reset', () => {
      for (const v of this.views.values()) v.destroy();
      for (const v of this.villagers.values()) v.destroy();
      this.views.clear();
      this.villagers.clear();
      this.night = this.gs.data.isNight ? 1 : 0;
      this.buildBottle();
      this.syncEntities();
      this.layout(false);
      this.applyTints();
      hub.emit('night', this.gs.data.isNight);
    });
    hub.on('focus', (uid: number) => {
      const v = this.views.get(uid);
      if (v) this.squash(v);
    });
    hub.on('fx:waterAll', () => {
      for (const v of this.views.values()) if (v instanceof PlantView) this.waterFx(v);
      audio.play('splash');
    });
    hub.on('fx:pond', () => {
      this.burstAt(POND.x, POND.y, 8);
      audio.play('splash');
    });
  }

  private toggleNight(): void {
    const toNight = !this.gs.data.isNight;
    this.gs.setNight(toNight);
    audio.play('whoosh');
    this.tweens.addCounter({
      from: this.night,
      to: toNight ? 1 : 0,
      duration: 1100,
      ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        this.night = tw.getValue() ?? 0;
        this.applyTints();
      },
    });
    hub.emit('night', toNight);
  }

  /** Salla → yağmur */
  private shake(): void {
    this.lastShakeAt = this.elapsed;
    // şişe sallanma animasyonu + su çalkalanması
    this.sloshV += 2.4 * (Math.random() > 0.5 ? 1 : -1);
    this.tweens.add({ targets: this.islandC, x: { from: -6, to: 0 }, duration: 420, ease: 'Elastic.easeOut' });
    const r = this.gs.rain();
    if (!r.ok) {
      this.fail(r.reason, r.params);
      return;
    }
    this.raining = ECON.rainDuration;
    this.rainEmitter.start();
    audio.startRain();
    for (const c of this.clouds) c.setTexture('cloud_dark');
    hub.emit('toast', t('toast.rain'), 'ok');
    this.floatText(this.scale.width / 2, this.root.y - 120 * this.root.scale, `+${r.value}`, 'i_drop');
  }

  // ================================================================== keşifler
  private spawnDiscovery(force?: DiscoveryId): void {
    const g = this.gs;
    const isNight = g.data.isNight;
    const hasMatureFlower = g.data.plants.some((p) => p.growth >= 1 && getDef(p.id).kind === 'plant' && (getDef(p.id) as any).type === 'flower');
    const recentRain = Date.now() - g.data.lastRainAt < 60_000;
    const eligible = DISCOVERIES.filter((d) => {
      if (d.when === 'day' && isNight) return false;
      if (d.when === 'night' && !isNight) return false;
      if (d.needs === 'matureFlower' && !hasMatureFlower) return false;
      if (d.needs === 'recentRain' && !recentRain) return false;
      if (d.needs === 'strongTilt') return false; // yalnızca eğimle tetiklenir
      return true;
    });
    // daha önce bulunmamış olanlara öncelik
    const unseen = eligible.filter((d) => !g.data.discoveries[d.id]);
    const pool = unseen.length && Math.random() < 0.6 ? unseen : eligible;
    const def = force ? DISCOVERIES.find((d) => d.id === force)! : Phaser.Utils.Array.GetRandom(pool);
    if (!def) return;
    const c = this.add.container(0, 0);
    let space: 'island' | 'root' = 'island';
    let vx = 0;
    let vy = 0;
    const key = def.id === 'shooting_star' ? 'sparkle' : def.id === 'fireflies' ? 'glow' : def.id;
    const halo = makeImage(this, 'glow');
    halo.setTint(0xfff0a0).setBlendMode(Phaser.BlendModes.ADD).setScale(0.55).setAlpha(0.8);
    this.tweens.add({ targets: halo, scale: 0.75, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const img = makeImage(this, key);
    img.setScale(1.6 / TEX_RES);
    c.add([halo, img]);
    switch (def.id) {
      case 'golden_seed':
      case 'clover':
      case 'geode': {
        const p = randomLandPoint();
        c.setPosition(p.x, p.y);
        if (def.id === 'geode') {
          c.setPosition(Math.sign(this.tilt || 1) * 120, 10);
          vx = Math.sign(this.tilt || 1) * 40;
        }
        break;
      }
      case 'message': {
        const p = randomPondPoint();
        c.setPosition(p.x, p.y - 4);
        break;
      }
      case 'butterfly': {
        const fl = g.data.plants.find((p) => p.growth >= 1 && (getDef(p.id) as any).type === 'flower');
        c.setPosition(fl ? fl.x : 0, (fl ? fl.y : 0) - 50);
        vx = 30;
        break;
      }
      case 'shooting_star': {
        space = 'root';
        c.setPosition(-this.bottle.a * 0.8, -this.bottle.b * 0.75);
        img.setScale(1.1 / TEX_RES);
        vx = 70;
        vy = 22;
        break;
      }
      case 'fireflies': {
        space = 'root';
        c.setPosition(Phaser.Math.Between(-80, 80), -this.bottle.b * 0.3);
        img.setTint(0xe8ff7a).setBlendMode(Phaser.BlendModes.ADD).setScale(0.35);
        halo.setVisible(false);
        for (let i = 0; i < 5; i++) {
          const f = makeImage(this, 'glow', Phaser.Math.Between(-24, 24), Phaser.Math.Between(-20, 20));
          f.setTint(0xe8ff7a).setBlendMode(Phaser.BlendModes.ADD).setScale(0.14);
          c.add(f);
        }
        break;
      }
      case 'rainbow': {
        space = 'root';
        c.setPosition(0, -this.bottle.b * 0.15);
        img.setScale(2.4 / TEX_RES).setAlpha(0.85);
        halo.setVisible(false);
        break;
      }
    }
    if (space === 'island') this.fxLayer.add(c);
    else this.root.addAt(c, this.root.getIndex(this.lake));
    c.setScale(0);
    this.tweens.add({ targets: c, scale: 1, duration: 500, ease: 'Back.easeOut' });
    this.tweens.add({ targets: img, alpha: { from: img.alpha, to: img.alpha * 0.65 }, duration: 600, yoyo: true, repeat: -1 });
    this.discovery = { id: def.id, obj: c, space, until: this.elapsed + 28, vx, vy };
    hub.emit('toast', t('disc.hint'), 'info');
    audio.play('chime');
  }

  private collectDiscovery(): void {
    const d = this.discovery;
    if (!d) return;
    this.discovery = null;
    const res = this.gs.collectDiscovery(d.id);
    const m = d.obj.getWorldTransformMatrix();
    const p = new Phaser.Math.Vector2();
    m.transformPoint(0, 0, p);
    audio.play('levelup');
    if (d.space === 'island') this.burstAt(d.obj.x, d.obj.y, 16);
    this.tweens.add({ targets: d.obj, scale: 1.8, alpha: 0, duration: 400, onComplete: () => d.obj.destroy() });
    if (res.stars) this.floatText(p.x, p.y, `+${res.stars}`, 'i_star');
    else if (res.drops) this.floatText(p.x, p.y, `+${res.drops}`, 'i_drop');
    hub.emit('discovery', d.id, res);
    if (d.id === 'message') {
      const tip = t('tip.' + Math.floor(Math.random() * TIP_COUNT));
      hub.emit('toast', t('toast.message', { tip }), 'info');
    }
  }

  private updateDiscovery(dt: number): void {
    const d = this.discovery;
    if (!d) {
      if (this.elapsed > this.nextDiscovery && !this.placing) {
        this.spawnDiscovery();
        this.nextDiscovery = this.elapsed + Phaser.Math.Between(45, 90);
      }
      return;
    }
    if (d.vx || d.vy) {
      d.obj.x += (d.vx ?? 0) * dt;
      d.obj.y += (d.vy ?? 0) * dt;
      if (d.id === 'butterfly') d.obj.y += Math.sin(this.elapsed * 4) * 0.8;
      if (d.id === 'butterfly' || d.id === 'geode') {
        if (Math.abs(d.obj.x) > 170) d.vx = -(d.vx ?? 0);
      }
      if (d.id === 'geode') {
        d.vx = (d.vx ?? 0) * (1 - dt * 0.8);
        d.obj.rotation += (d.vx ?? 0) * dt * 0.05;
      }
      if (d.id === 'shooting_star' && d.obj.x > this.bottle.a * 0.8) {
        d.obj.x = -this.bottle.a * 0.8;
        d.obj.y = -this.bottle.b * 0.75;
      }
    }
    if (d.id === 'fireflies') {
      d.obj.x += Math.sin(this.elapsed * 0.8) * 0.4;
      d.obj.y += Math.cos(this.elapsed * 1.1) * 0.3;
    }
    if (this.elapsed > d.until) {
      this.discovery = null;
      this.tweens.add({ targets: d.obj, alpha: 0, duration: 500, onComplete: () => d.obj.destroy() });
    }
  }

  // =================================================================== su
  private inLake(x: number, y: number): boolean {
    return this.insideBottle(x, y) && y > this.lakeLevel() - 6;
  }

  private insideBottle(x: number, y: number): boolean {
    let inside = false;
    const p = this.poly;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if (p[i].y > y !== p[j].y > y && x < ((p[j].x - p[i].x) * (y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) inside = !inside;
    }
    return inside;
  }

  private lakeLevel(): number {
    return this.bottle.b - 34 - (this.gs.data.pond / 100) * 84;
  }

  private drawLake(): void {
    const g = this.lake;
    g.clear();
    const ang = -this.tilt + this.slosh;
    const dir = { x: Math.cos(ang), y: Math.sin(ang) };
    // eğim yönüne göre su hafifçe yan tarafa toplanır
    const p0 = { x: 0, y: this.lakeLevel() };
    const body = clipBelowLine(this.poly, p0, dir);
    if (body.length < 3) return;
    const night = this.night;
    const deep = lerpColor(0x2a8fd8, 0x1c3f86, night);
    const mid = lerpColor(0x56c6f4, 0x3a5fb8, night);
    g.fillStyle(deep, 0.82);
    g.fillPoints(body as Phaser.Types.Math.Vector2Like[], true);
    // ışık bandı
    const band = clipBelowLine(this.poly, { x: p0.x - dir.y * 3, y: p0.y + dir.x * 3 }, dir);
    const band2 = clipBelowLine(this.poly, { x: p0.x - dir.y * 22, y: p0.y + dir.x * 22 }, dir);
    if (band.length > 2) {
      g.fillStyle(mid, 0.55);
      g.fillPoints(band as Phaser.Types.Math.Vector2Like[], true);
    }
    if (band2.length > 2) {
      g.fillStyle(deep, 0.75);
      g.fillPoints(band2 as Phaser.Types.Math.Vector2Like[], true);
    }
    // yüzey çizgisi (dalgalı)
    const surf = this.surfaceEnds(body, p0, dir);
    if (surf) {
      g.lineStyle(3, 0xffffff, 0.75);
      g.beginPath();
      const n = 24;
      for (let i = 0; i <= n; i++) {
        const tt = i / n;
        const x = surf[0].x + (surf[1].x - surf[0].x) * tt;
        const y = surf[0].y + (surf[1].y - surf[0].y) * tt + Math.sin(tt * 14 + this.elapsed * 3) * 1.6 * Math.sin(tt * Math.PI);
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
      // parıltılar
      g.fillStyle(0xffffff, 0.5);
      for (let i = 0; i < 4; i++) {
        const tt = (i + 0.5) / 4 + Math.sin(this.elapsed + i) * 0.04;
        const x = surf[0].x + (surf[1].x - surf[0].x) * tt;
        const y = surf[0].y + (surf[1].y - surf[0].y) * tt + 14;
        g.fillEllipse(x, y, 16, 3);
      }
    }
  }

  private surfaceEnds(body: Pt[], p0: Pt, dir: Pt): [Pt, Pt] | null {
    const nx = -dir.y;
    const ny = dir.x;
    const on = body.filter((p) => Math.abs((p.x - p0.x) * nx + (p.y - p0.y) * ny) < 0.5);
    if (on.length < 2) return null;
    on.sort((a, b) => (a.x - b.x) * dir.x + (a.y - b.y) * dir.y);
    return [on[0], on[on.length - 1]];
  }

  // ================================================================== güncelleme
  update(_t: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.elapsed += dt;
    this.gs.tick(dt);

    // eğim
    let target = this.tiltTarget;
    if (!this.dragging && this.orientationTilt !== null && this.gs.data.settings.motion) target = this.orientationTilt;
    const prev = this.tilt;
    this.tilt += (target - this.tilt) * Math.min(1, dt * 9);
    this.root.rotation = this.tilt;
    const dTilt = (this.tilt - prev) / Math.max(dt, 1e-3);
    // çalkalanma: yay-sönüm modeli
    this.sloshV += (-38 * this.slosh - 3.2 * this.sloshV) * dt - (dTilt - this.lastTilt) * 0.55;
    this.lastTilt = dTilt;
    this.slosh = Phaser.Math.Clamp(this.slosh + this.sloshV * dt, -0.35, 0.35);
    const abs = Math.abs(this.tilt);
    if (abs > 15 * DEG && !this.tiltCounted) {
      this.tiltCounted = true;
      this.gs.addTilt();
    } else if (abs < 6 * DEG) this.tiltCounted = false;
    if (abs > 25 * DEG && this.elapsed - this.lastStrongTiltAt > 8) {
      this.lastStrongTiltAt = this.elapsed;
      if (!this.discovery && Math.random() < 0.2) this.spawnDiscovery('geode');
    }

    // maske şişeyi takip etsin
    this.maskGfx.setPosition(this.root.x, this.root.y).setRotation(this.root.rotation).setScale(this.root.scale);

    // ada hafifçe süzülür
    this.bob += dt;
    this.islandC.y = ISLAND_Y + Math.sin(this.bob * 1.2) * 2.5;

    // gece/gündüz katmanları
    this.skyNight.setAlpha(this.night);
    this.skyDay.setAlpha(1 - this.night * 0.9);
    for (const s of this.stars) s.setAlpha(this.night * (0.5 + 0.5 * Math.sin(this.elapsed * 2 + s.getData('ph'))));
    for (const f of this.fireflies) {
      const ph = f.getData('ph') as number;
      f.setAlpha(this.night * (0.4 + 0.6 * Math.max(0, Math.sin(this.elapsed * 1.7 + ph))));
      f.x += Math.sin(this.elapsed * 0.9 + ph) * 0.35;
      f.y += Math.cos(this.elapsed * 0.7 + ph) * 0.25;
    }
    for (const c of this.clouds) {
      c.x += (c.getData('v') as number) * dt * (this.raining > 0 ? 0.3 : 1);
      if (c.x > this.bottle.a + 60) c.x = -this.bottle.a - 60;
      c.setAlpha(this.raining > 0 ? 1 : 0.85 - this.night * 0.55);
    }

    // yağmur
    if (this.raining > 0) {
      this.raining -= dt;
      if (this.raining <= 0) {
        this.rainEmitter.stop();
        audio.stopRain();
        for (const c of this.clouds) c.setTexture('cloud');
        // yağmurdan sonra gökkuşağı şansı
        if (!this.discovery && !this.gs.data.isNight && Math.random() < 0.5) this.spawnDiscovery('rainbow');
      }
    }

    // şelale + göl
    const pondLevel = this.gs.data.pond;
    this.waterfall.tilePositionY -= dt * 260;
    this.waterfall.setAlpha(pondLevel > 15 ? 1 : 0.25);
    const m = this.islandC.getWorldTransformMatrix();
    const rm = this.root.getWorldTransformMatrix();
    const top = new Phaser.Math.Vector2();
    m.transformPoint(102, 70, top);
    const topR = new Phaser.Math.Vector2();
    rm.applyInverse(top.x, top.y, topR);
    const fallLen = Math.max(20, this.lakeLevel() - topR.y + 6) / this.bottle.islandScale;
    this.waterfall.height = (fallLen * TEX_RES) / 1;
    this.waterfall.rotation = -this.tilt * 0.9 + this.slosh * 0.3;
    this.splashEmitter.setPosition(102 + Math.sin(-this.tilt) * fallLen * 0.9, 70 + fallLen - 4);
    this.splashEmitter.emitting = pondLevel > 15;
    this.pondWater.setScale((1 + Math.sin(this.elapsed * 2) * 0.01) / TEX_RES, 1 / TEX_RES);
    this.pondWater.x = POND.x + this.slosh * 10 + Math.sin(-this.tilt) * 4;
    this.drawLake();

    // varlıklar
    const w: WorldCtx = { scene: this, gs: this.gs, tilt: this.tilt, night: this.night, time: this.elapsed };
    for (const v of this.views.values()) v.tick(w, dt);
    for (const v of this.villagers.values()) v.tick(w, dt);
    this.objects.sort('y');
    if (this.ghost) this.objects.bringToTop(this.ghost);
    // kuruyan bitkilerin rengi değişebilir: seyrek uygula
    if (Math.floor(this.elapsed * 2) !== Math.floor((this.elapsed - dt) * 2)) this.applyTints();

    this.updateDiscovery(dt);

    // otomatik kayıt
    this.saveT += dt;
    if (this.saveT > 5) {
      this.saveT = 0;
      if (this.gs.isDirty) this.gs.save();
    }
  }
}
