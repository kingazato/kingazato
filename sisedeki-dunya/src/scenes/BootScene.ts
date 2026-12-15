import Phaser from 'phaser';
import { spriteCanvas } from '../art/assets';
import { SPRITES } from '../art/sprites';
import { BOTTLES } from '../game/catalog';
import { drawGlass } from '../world/bottleShape';

/** Tüm dokuları kodla üretir (dosya indirme yok). */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    for (const key of Object.keys(SPRITES)) {
      if (!this.textures.exists(key)) this.textures.addCanvas(key, spriteCanvas(key));
    }
    for (const b of BOTTLES) {
      for (const front of [false, true]) {
        const key = `glass_${b.id}_${front ? 'f' : 'b'}`;
        const { canvas } = drawGlass(b, front);
        this.textures.addCanvas(key, canvas);
      }
    }
    this.scene.start('world');
  }
}
