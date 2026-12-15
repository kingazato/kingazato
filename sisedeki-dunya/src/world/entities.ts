// Dünyadaki nesnelerin görsel temsilleri (bitki, yapı, hayvan, sakin).
import Phaser from 'phaser';
import { SPRITES, TEX_RES } from '../art/sprites';
import { getAnimal, getBuilding, getPlant, type AnimalDef } from '../game/catalog';
import type { AnimalData, BuildingData, GameState, PlantData } from '../game/GameState';
import { clampToLand, clampToPond, randomLandPoint, randomPondPoint } from '../game/geometry';

/** Varlıkların ada üzerindeki ölçeği */
export const ES = 1.3;

export function makeImage(scene: Phaser.Scene, key: string, x = 0, y = 0): Phaser.GameObjects.Image {
  const spec = SPRITES[key];
  const img = scene.add.image(x, y, key);
  img.setOrigin(spec?.ox ?? 0.5, spec?.oy ?? 1);
  img.setScale(1 / TEX_RES);
  return img;
}

export function mulColor(a: number, b: number): number {
  const r = (((a >> 16) & 255) * ((b >> 16) & 255)) / 255;
  const g = (((a >> 8) & 255) * ((b >> 8) & 255)) / 255;
  const bl = ((a & 255) * (b & 255)) / 255;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}

export function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 255,
    ag = (a >> 8) & 255,
    ab = a & 255;
  const br = (b >> 16) & 255,
    bg = (b >> 8) & 255,
    bb = b & 255;
  return (Math.round(ar + (br - ar) * t) << 16) | (Math.round(ag + (bg - ag) * t) << 8) | Math.round(ab + (bb - ab) * t);
}

export interface WorldCtx {
  scene: Phaser.Scene;
  gs: GameState;
  tilt: number; // radyan
  night: number; // 0..1
  time: number; // sn
}

export abstract class EntityView extends Phaser.GameObjects.Container {
  abstract uid: number;
  abstract kind: 'plant' | 'building' | 'animal' | 'villager';
  /** dokunma kutusu (yerel) */
  hitR = 20;
  hitH = 30;
  baseTint = 0xffffff;
  protected tintables: Phaser.GameObjects.Image[] = [];
  shadow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, shadowW: number) {
    super(scene, x, y);
    this.setScale(ES);
    this.shadow = makeImage(scene, 'shadow');
    this.shadow.setScale(shadowW / 64 / TEX_RES);
    this.add(this.shadow);
  }
  abstract tick(w: WorldCtx, dt: number): void;
  applyTint(nightTint: number): void {
    const c = mulColor(nightTint, this.baseTint);
    for (const i of this.tintables) i.setTint(c);
  }
  hits(x: number, y: number): boolean {
    const dx = x - this.x;
    const dy = y - this.y;
    return Math.abs(dx) <= this.hitR * ES + 6 && dy <= 10 && dy >= -this.hitH * ES - 8;
  }
}

// ----------------------------------------------------------------- bitki
export class PlantView extends EntityView {
  kind = 'plant' as const;
  uid: number;
  sprite: Phaser.GameObjects.Image;
  orb: Phaser.GameObjects.Image;
  thirst: Phaser.GameObjects.Image;
  private stage = -1;
  private phase = Math.random() * 10;

  constructor(scene: Phaser.Scene, public data_: PlantData) {
    super(scene, data_.x, data_.y, getPlant(data_.id).radius * 2.2);
    this.uid = data_.uid;
    const def = getPlant(data_.id);
    this.hitR = def.radius;
    this.hitH = def.height;
    this.sprite = makeImage(scene, 'sprout');
    this.add(this.sprite);
    this.orb = makeImage(scene, 'orb_star', 0, -def.height - 14);
    this.orb.setVisible(false);
    this.add(this.orb);
    this.thirst = makeImage(scene, 'i_drop', 12, -20);
    this.thirst.setScale(0.22 / TEX_RES * 2).setVisible(false);
    this.add(this.thirst);
    this.tintables = [this.sprite];
  }

  tick(w: WorldCtx, _dt: number): void {
    const p = this.data_;
    const def = getPlant(p.id);
    const stage = w.gs.plantStage(p);
    if (stage !== this.stage) {
      this.sprite.setTexture(stage === 0 ? 'sprout' : p.id);
      const spec = SPRITES[stage === 0 ? 'sprout' : p.id];
      this.sprite.setOrigin(spec.ox ?? 0.5, spec.oy ?? 1);
      this.stage = stage;
    }
    let s = 1;
    if (stage === 0) s = 0.55 + (p.growth / 0.25) * 0.45;
    else s = 0.42 + Math.min(1, p.growth) * 0.58;
    this.sprite.setScale(s / TEX_RES);
    this.shadow.setAlpha(stage === 0 ? 0.4 : 0.55 + 0.45 * p.growth);
    // rüzgar + eğim salınımı
    const sway = Math.sin(w.time * 1.6 + this.phase) * (def.type === 'tree' ? 0.025 : 0.06);
    this.sprite.setRotation(sway - w.tilt * 0.35);
    // kuruma rengi
    const wilt = p.hydration <= 0.05 ? 1 : p.hydration < 0.25 ? 0.5 : 0;
    this.baseTint = lerpColor(0xffffff, 0xc9a56a, wilt);
    this.hitH = stage === 0 ? 22 : def.height * s;
    // göstergeler
    const ready = w.gs.plantReady(p);
    this.orb.setVisible(ready);
    if (ready) {
      this.orb.y = -this.hitH - 12 + Math.sin(w.time * 3 + this.phase) * 3;
      this.orb.setScale((0.9 + Math.sin(w.time * 5) * 0.06) / TEX_RES);
    }
    this.thirst.setVisible(!ready && p.hydration < 0.3);
    if (this.thirst.visible) {
      this.thirst.y = -this.hitH * 0.6 + Math.sin(w.time * 4 + this.phase) * 2;
      this.thirst.x = 12;
    }
  }
}

// ------------------------------------------------------------------ yapı
export class BuildingView extends EntityView {
  kind = 'building' as const;
  uid: number;
  sprite: Phaser.GameObjects.Image;
  lit?: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
  blades?: Phaser.GameObjects.Image;
  flame?: Phaser.GameObjects.Image;
  orb?: Phaser.GameObjects.Image;
  private phase = Math.random() * 10;

  constructor(scene: Phaser.Scene, public data_: BuildingData) {
    super(scene, data_.x, data_.y, getBuilding(data_.id).radius * 2.3);
    this.uid = data_.uid;
    const def = getBuilding(data_.id);
    this.hitR = def.radius;
    this.hitH = def.height;
    this.sprite = makeImage(scene, data_.id);
    this.add(this.sprite);
    this.tintables = [this.sprite];
    if (data_.id === 'house' || data_.id === 'cottage') {
      this.lit = makeImage(scene, data_.id + '_lit');
      this.lit.setAlpha(0);
      this.add(this.lit);
    }
    if (data_.id === 'windmill') {
      this.blades = makeImage(scene, 'windmill_blades', 0, -122);
      this.add(this.blades);
      this.tintables.push(this.blades);
    }
    if (data_.id === 'lamp' || data_.id === 'campfire') {
      this.glow = makeImage(scene, 'glow', 0, data_.id === 'lamp' ? -50 : -12);
      this.glow.setTint(0xffc860).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      this.glow.setScale(data_.id === 'lamp' ? 0.9 / TEX_RES : 1.1 / TEX_RES);
      this.add(this.glow);
    }
    if (data_.id === 'campfire') {
      this.flame = makeImage(scene, 'flame', 0, -10);
      this.add(this.flame);
    }
    if (def.produces) {
      this.orb = makeImage(scene, def.produces === 'stars' ? 'orb_star' : 'orb_drop', 0, -def.height - 10);
      this.orb.setVisible(false);
      this.add(this.orb);
    }
  }

  tick(w: WorldCtx, dt: number): void {
    const n = w.night;
    if (this.lit) this.lit.setAlpha(n);
    if (this.glow) this.glow.setAlpha(this.data_.id === 'campfire' ? 0.35 + n * 0.6 + Math.sin(w.time * 12) * 0.08 : n * 0.95);
    if (this.blades) this.blades.rotation += dt * (0.8 + Math.abs(w.tilt) * 4);
    if (this.flame) {
      this.flame.setScale((1 + Math.sin(w.time * 14 + this.phase) * 0.08) / TEX_RES, (1 + Math.sin(w.time * 11) * 0.14) / TEX_RES);
    }
    if (this.orb) {
      const ready = this.data_.stored >= 1;
      this.orb.setVisible(ready);
      if (ready) this.orb.y = -this.hitH - 10 + Math.sin(w.time * 3 + this.phase) * 3;
    }
    this.sprite.setRotation(-w.tilt * 0.05);
  }
}

// ------------------------------------------------------- hareketli canlılar
abstract class Walker extends EntityView {
  sprite: Phaser.GameObjects.Image;
  zzz?: Phaser.GameObjects.Text;
  protected target: { x: number; y: number } | null = null;
  protected wait = Math.random() * 2;
  protected bob = Math.random() * 10;
  protected speed = 20;
  protected swims = false;
  protected nocturnal = false;
  protected canSleep = true;
  sleeping = false;

  constructor(scene: Phaser.Scene, x: number, y: number, key: string, shadowW: number) {
    super(scene, x, y, shadowW);
    this.sprite = makeImage(scene, key);
    this.add(this.sprite);
    this.tintables = [this.sprite];
  }

  protected pickTarget(): { x: number; y: number } {
    if (this.swims) return randomPondPoint();
    const r = randomLandPoint();
    // yakın bir hedef seç
    return { x: this.x + (r.x - this.x) * 0.5, y: this.y + (r.y - this.y) * 0.5 };
  }

  protected clamp(): void {
    const p = this.swims ? clampToPond(this.x, this.y) : clampToLand(this.x, this.y);
    this.x = p.x;
    this.y = p.y;
  }

  tick(w: WorldCtx, dt: number): void {
    const shouldSleep = this.nocturnal ? w.night < 0.5 : w.night > 0.5;
    this.sleeping = this.canSleep && shouldSleep && !this.swims;
    let moving = false;
    // eğim: aşağı doğru kayma
    if (Math.abs(w.tilt) > 0.08) {
      this.x += Math.sin(w.tilt) * 150 * dt;
      moving = true;
      if (Math.abs(w.tilt) > 0.2) this.sprite.setFlipX(w.tilt < 0);
    } else if (!this.sleeping) {
      if (this.wait > 0) this.wait -= dt;
      else {
        if (!this.target) this.target = this.pickTarget();
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const d = Math.hypot(dx, dy);
        if (d < 3) {
          this.target = null;
          this.wait = 1 + Math.random() * 3;
        } else {
          const st = Math.min(d, this.speed * dt);
          this.x += (dx / d) * st;
          this.y += (dy / d) * st;
          this.sprite.setFlipX(dx < 0);
          moving = true;
        }
      }
    }
    this.clamp();
    this.bob += dt * (moving ? 12 : 2);
    const hop = moving && !this.swims ? Math.abs(Math.sin(this.bob)) * 3.5 : this.swims ? Math.sin(this.bob) * 1.2 : 0;
    this.sprite.y = -hop;
    const breathe = this.sleeping ? 1 + Math.sin(this.bob) * 0.03 : 1;
    this.sprite.setScale(1 / TEX_RES, breathe / TEX_RES);
    this.sprite.setRotation(Math.abs(w.tilt) > 0.2 ? Math.sin(w.time * 18) * 0.12 : 0);
    if (this.sleeping) {
      if (!this.zzz) {
        this.zzz = this.scene.add.text(8, -this.hitH - 8, 'z', {
          fontFamily: '"Baloo 2", sans-serif',
          fontSize: '16px',
          color: '#ffffff',
          fontStyle: 'bold',
        });
        this.zzz.setOrigin(0.5, 1);
        this.add(this.zzz);
      }
      const t = (w.time * 0.7 + this.bob * 0.01) % 1;
      this.zzz.setText(t < 0.33 ? 'z' : t < 0.66 ? 'zZ' : 'zZz');
      this.zzz.setAlpha(0.85);
    } else if (this.zzz) {
      this.zzz.destroy();
      this.zzz = undefined;
    }
  }
}

export class AnimalView extends Walker {
  kind = 'animal' as const;
  uid: number;
  def: AnimalDef;
  constructor(scene: Phaser.Scene, public data_: AnimalData) {
    super(scene, data_.x, data_.y, data_.id, getAnimal(data_.id).radius * 2.2);
    this.uid = data_.uid;
    this.def = getAnimal(data_.id);
    this.speed = this.def.speed;
    this.swims = !!this.def.swims;
    this.nocturnal = !!this.def.nocturnal;
    this.hitR = this.def.radius;
    this.hitH = this.def.height;
    if (this.swims) this.shadow.setVisible(false);
  }
  tick(w: WorldCtx, dt: number): void {
    super.tick(w, dt);
    this.data_.x = this.x;
    this.data_.y = this.y;
    // mutsuzsa biraz soluk
    this.baseTint = this.data_.happiness < 0.25 ? 0xd8d8e8 : 0xffffff;
  }
}

export class VillagerView extends Walker {
  kind = 'villager' as const;
  uid: number;
  constructor(scene: Phaser.Scene, public home: BuildingData) {
    super(scene, home.x + 20, home.y + 10, ['villager_a', 'villager_b', 'villager_c'][home.uid % 3], 20);
    this.uid = -home.uid;
    this.speed = 22;
    this.canSleep = false;
    this.hitR = 12;
    this.hitH = 36;
  }
  tick(w: WorldCtx, dt: number): void {
    // gece evine girer
    if (w.night > 0.5) {
      this.target = { x: this.home.x, y: this.home.y + 4 };
      this.wait = 0;
      const d = Math.hypot(this.x - this.home.x, this.y - this.home.y - 4);
      this.setAlpha(Math.min(1, Math.max(0, (d - 4) / 20)));
    } else {
      this.setAlpha(1);
    }
    super.tick(w, dt);
  }
}
