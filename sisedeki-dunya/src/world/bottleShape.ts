// Şişe silueti: süperelips gövde + boyun. Hem cam çizimi hem maske hem su için kullanılır.
import type { BottleDef } from '../game/catalog';
import { linGrad, rgba } from '../art/paint';

export type Pt = { x: number; y: number };

export function bottlePolygon(def: BottleDef, steps = 96): Pt[] {
  const { a, b, n, neck, neckH } = def;
  const sp = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  const yAt = (x: number) => -b * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / a, n)), 1 / n);
  const topY = -b - neckH;
  const pts: Pt[] = [
    { x: -neck, y: topY },
    { x: -neck, y: yAt(neck) },
  ];
  // t: 1.5π (üst orta) → -0.5π, saat yönünün tersine: sol → alt → sağ
  for (let i = 1; i < steps; i++) {
    const t = Math.PI * 1.5 - (i / steps) * Math.PI * 2;
    const x = a * sp(Math.cos(t));
    const y = b * sp(Math.sin(t));
    if (y < 0 && Math.abs(x) <= neck) continue;
    pts.push({ x, y });
  }
  pts.push({ x: neck, y: yAt(neck) }, { x: neck, y: topY });
  return pts;
}

/** Sutherland–Hodgman: çokgeni "y >= çizgi" yarı düzlemine kırpar (su yüzeyi için) */
export function clipBelowLine(poly: Pt[], p0: Pt, dir: Pt): Pt[] {
  // dir: su yüzeyinin yönü; normal = (-dir.y, dir.x) aşağıyı göstermeli
  const nx = -dir.y;
  const ny = dir.x;
  const side = (p: Pt) => (p.x - p0.x) * nx + (p.y - p0.y) * ny;
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const sc = side(cur);
    const sp = side(prev);
    if (sc >= 0) {
      if (sp < 0) out.push(intersect(prev, cur, sp, sc));
      out.push(cur);
    } else if (sp >= 0) {
      out.push(intersect(prev, cur, sp, sc));
    }
  }
  return out;
}

function intersect(a: Pt, b: Pt, sa: number, sb: number): Pt {
  const t = sa / (sa - sb);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function hex(n: number): string {
  return '#' + n.toString(16).padStart(6, '0');
}

function tracePath(ctx: CanvasRenderingContext2D, pts: Pt[], ox: number, oy: number): void {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x + ox, p.y + oy) : ctx.moveTo(p.x + ox, p.y + oy)));
  ctx.closePath();
}

/** Camın arka yüzü (iç renk tonu) ve ön yüzü (parlamalar, kenarlar) */
export function drawGlass(def: BottleDef, front: boolean, res = 2): { canvas: HTMLCanvasElement; ox: number; oy: number } {
  const pts = bottlePolygon(def);
  const pad = 26;
  const w = def.a * 2 + pad * 2;
  const top = -def.b - def.neckH - 18;
  const h = def.b - top + pad;
  const ox = w / 2;
  const oy = -top;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * res);
  c.height = Math.ceil(h * res);
  const ctx = c.getContext('2d')!;
  ctx.scale(res, res);
  const tint = hex(def.tint);

  if (!front) {
    tracePath(ctx, pts, ox, oy);
    const g = ctx.createRadialGradient(ox - def.a * 0.3, oy - def.b * 0.3, 20, ox, oy, Math.max(def.a, def.b) * 1.2);
    g.addColorStop(0, rgba(tint, 0.08));
    g.addColorStop(1, rgba(tint, 0.3));
    ctx.fillStyle = g;
    ctx.fill();
    return { canvas: c, ox, oy };
  }

  // kalın cam kenarı
  ctx.save();
  tracePath(ctx, pts, ox, oy);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = rgba(tint, 0.28);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = rgba('#ffffff', 0.4);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba('#ffffff', 0.85);
  ctx.stroke();
  ctx.restore();

  // içe doğru kenar parlaması (sadece kenarlarda yoğun)
  ctx.save();
  tracePath(ctx, pts, ox, oy);
  ctx.clip();
  ctx.lineWidth = 46;
  ctx.strokeStyle = rgba(tint, 0.16);
  tracePath(ctx, pts, ox, oy);
  ctx.stroke();
  // sol dikey parlama şeridi
  ctx.fillStyle = linGrad(ctx, ox - def.a * 0.86, 0, ox - def.a * 0.55, 0, [
    [0, 'rgba(255,255,255,0)'],
    [0.35, 'rgba(255,255,255,0.55)'],
    [0.6, 'rgba(255,255,255,0.18)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  ctx.beginPath();
  ctx.ellipse(ox - def.a * 0.7, oy - def.b * 0.05, def.a * 0.15, def.b * 0.62, 0.08, 0, Math.PI * 2);
  ctx.fill();
  // sağ ince yansıma
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(ox, oy, def.a * 0.86, def.b * 0.86, 0, -0.55, -0.05);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(ox, oy, def.a * 0.86, def.b * 0.86, 0, 0.08, 0.22);
  ctx.stroke();
  // üst omuz parlaması
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(ox - def.a * 0.38, oy - def.b * 0.8, def.a * 0.22, 10, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // taban kalın cam
  ctx.fillStyle = linGrad(ctx, 0, oy + def.b - 40, 0, oy + def.b, [
    [0, 'rgba(255,255,255,0)'],
    [1, rgba(tint, 0.45)],
  ]);
  ctx.fillRect(0, oy + def.b - 40, w, 40);
  ctx.restore();

  // boyun ağzı halkası
  const topY = oy - def.b - def.neckH;
  ctx.beginPath();
  ctx.ellipse(ox, topY + 4, def.neck + 9, 9, 0, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  ctx.strokeStyle = rgba(tint, 0.55);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.stroke();
  return { canvas: c, ox, oy };
}
