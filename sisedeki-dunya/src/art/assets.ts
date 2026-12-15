import { SPRITES, renderSprite } from './sprites';

const urlCache = new Map<string, string>();
const canvasCache = new Map<string, HTMLCanvasElement>();

export function spriteCanvas(key: string): HTMLCanvasElement {
  let c = canvasCache.get(key);
  if (!c) {
    const spec = SPRITES[key];
    if (!spec) throw new Error('Sprite yok: ' + key);
    c = renderSprite(spec);
    canvasCache.set(key, c);
  }
  return c;
}

/** Arayüzde <img> olarak kullanmak için data URL */
export function spriteUrl(key: string): string {
  let u = urlCache.get(key);
  if (!u) {
    u = spriteCanvas(key).toDataURL('image/png');
    urlCache.set(key, u);
  }
  return u;
}

/** Mağaza küçük resmi: ağaçlar gibi büyük görseller için kırpılmış kare */
export function thumbUrl(key: string): string {
  const k = 'thumb:' + key;
  let u = urlCache.get(k);
  if (!u) {
    const src = spriteCanvas(key);
    const size = 128;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    const s = Math.min(size / src.width, size / src.height) * 0.92;
    const w = src.width * s;
    const h = src.height * s;
    ctx.drawImage(src, (size - w) / 2, (size - h) / 2, w, h);
    u = c.toDataURL('image/png');
    urlCache.set(k, u);
  }
  return u;
}
