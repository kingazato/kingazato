// Canvas 2D çizim yardımcıları: yumuşak gradyanlı "sevimli 3D" görünüm.
export type Ctx = CanvasRenderingContext2D;

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** f > 0 beyaza, f < 0 siyaha doğru karıştırır */
export function shade(hex: string, f: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = f < 0 ? 0 : 255;
  const p = Math.abs(f);
  const m = (c: number) => Math.round((t - c) * p + c);
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

export function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function ellipse(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, rot = 0): void {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

/** Işığı sol üstten alan yuvarlak "top" */
export function ball(ctx: Ctx, x: number, y: number, r: number, col: string, opts: { outline?: boolean; light?: number; ry?: number } = {}): void {
  const ry = opts.ry ?? r;
  if (opts.outline !== false) {
    ellipse(ctx, x, y, r + 1.4, ry + 1.4);
    ctx.fillStyle = shade(col, -0.45);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(x - r * 0.35, y - ry * 0.4, r * 0.05, x, y, r * 1.05);
  g.addColorStop(0, shade(col, opts.light ?? 0.45));
  g.addColorStop(0.55, col);
  g.addColorStop(1, shade(col, -0.28));
  ellipse(ctx, x, y, r, ry);
  ctx.fillStyle = g;
  ctx.fill();
}

export function linGrad(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

export function poly(ctx: Ctx, pts: number[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillStroke(ctx: Ctx, fill: string | CanvasGradient, stroke?: string, lw = 1.6): void {
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** Parlak, sevimli göz */
export function eye(ctx: Ctx, x: number, y: number, r: number): void {
  ellipse(ctx, x, y, r, r * 1.15);
  ctx.fillStyle = '#1d1630';
  ctx.fill();
  ellipse(ctx, x - r * 0.3, y - r * 0.4, r * 0.38, r * 0.38);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

export function blush(ctx: Ctx, x: number, y: number, r: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(255,120,140,0.55)');
  g.addColorStop(1, 'rgba(255,120,140,0)');
  ctx.fillStyle = g;
  ellipse(ctx, x, y, r, r * 0.7);
  ctx.fill();
}

export function star(ctx: Ctx, cx: number, cy: number, r1: number, r2: number, n = 5, rot = -Math.PI / 2): void {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = rot + (i * Math.PI) / n;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Yumuşak parıltı (radyal saydam) */
export function glow(ctx: Ctx, x: number, y: number, r: number, col: string, a = 1): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(0.4, rgba(col, a * 0.45));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Basit deterministik rastgele (çizimlerde tekrar edilebilir doku için) */
export function prng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
