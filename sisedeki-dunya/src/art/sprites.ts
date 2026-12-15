// Tüm oyun görselleri kod ile (Canvas 2D) üretilir: harici görsel dosyası yok,
// tamamen çevrimdışı çalışır ve APK/PWA boyutu küçük kalır.
import {
  ball,
  blush,
  ellipse,
  eye,
  fillStroke,
  glow,
  linGrad,
  poly,
  prng,
  rgba,
  roundRect,
  shade,
  star,
  type Ctx,
} from './paint';

export interface SpriteSpec {
  w: number;
  h: number;
  /** orijin (0..1) — varsayılan alt orta */
  ox?: number;
  oy?: number;
  draw: (ctx: Ctx) => void;
}

const OUT = 'rgba(40,30,40,0.55)';

// ------------------------------------------------------------------ bitkiler
function trunk(ctx: Ctx, cx: number, base: number, top: number, w: number): void {
  poly(ctx, [cx - w * 0.9, base, cx - w * 0.45, top, cx + w * 0.45, top, cx + w * 0.9, base]);
  fillStroke(ctx, linGrad(ctx, cx - w, 0, cx + w, 0, [[0, '#8a5a34'], [0.5, '#a8713f'], [1, '#5e3a21']]), '#4a2c18', 1.6);
  // kökler
  ctx.strokeStyle = '#6b4325';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.6, base - 3);
  ctx.quadraticCurveTo(cx - w * 1.4, base - 1, cx - w * 1.7, base);
  ctx.moveTo(cx + w * 0.6, base - 3);
  ctx.quadraticCurveTo(cx + w * 1.4, base - 1, cx + w * 1.8, base);
  ctx.stroke();
}

function canopy(ctx: Ctx, blobs: [number, number, number][], col: string): void {
  // dış hat
  for (const [x, y, r] of blobs) {
    ellipse(ctx, x, y, r + 2.2, r + 2.2);
    ctx.fillStyle = shade(col, -0.55);
    ctx.fill();
  }
  // gölgeli taban
  for (const [x, y, r] of blobs) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.45, r * 0.1, x, y, r * 1.05);
    g.addColorStop(0, shade(col, 0.42));
    g.addColorStop(0.5, col);
    g.addColorStop(1, shade(col, -0.3));
    ellipse(ctx, x, y, r, r);
    ctx.fillStyle = g;
    ctx.fill();
  }
  // yaprak dokusu
  const rnd = prng(blobs.length * 97 + Math.round(blobs[0][0]));
  for (const [x, y, r] of blobs) {
    for (let i = 0; i < 5; i++) {
      const a = rnd() * Math.PI * 2;
      const d = rnd() * r * 0.7;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      ellipse(ctx, px, py, r * 0.22, r * 0.16, a);
      ctx.fillStyle = py < y ? rgba('#ffffff', 0.16) : rgba('#000000', 0.08);
      ctx.fill();
    }
  }
}

function drawOak(ctx: Ctx, col = '#4caf3a', fruit?: string, petals = false): void {
  trunk(ctx, 70, 168, 100, 11);
  const blobs: [number, number, number][] = [
    [40, 92, 28],
    [100, 90, 29],
    [70, 98, 30],
    [52, 60, 30],
    [92, 58, 28],
    [72, 36, 30],
  ];
  canopy(ctx, blobs, col);
  if (fruit) {
    const pts = [
      [46, 84],
      [88, 70],
      [66, 52],
      [104, 96],
      [34, 102],
      [78, 104],
      [58, 76],
    ];
    for (const [x, y] of pts) ball(ctx, x, y, 5.2, fruit, { light: 0.6 });
  }
  if (petals) {
    const rnd = prng(7);
    for (let i = 0; i < 26; i++) {
      const x = 22 + rnd() * 96;
      const y = 14 + rnd() * 100;
      ctx.fillStyle = rnd() > 0.5 ? '#fff0f6' : '#ffb3d1';
      ellipse(ctx, x, y, 3, 2.2, rnd() * 3);
      ctx.fill();
    }
  }
}

function drawPine(ctx: Ctx): void {
  trunk(ctx, 60, 168, 130, 8);
  const tiers = [
    [60, 138, 54, 44],
    [60, 104, 44, 40],
    [60, 72, 34, 36],
    [60, 42, 24, 30],
  ];
  for (const [cx, by, hw, h] of tiers) {
    ctx.beginPath();
    ctx.moveTo(cx, by - h - 6);
    ctx.quadraticCurveTo(cx + hw * 0.5, by - h * 0.4, cx + hw, by);
    ctx.quadraticCurveTo(cx, by + 10, cx - hw, by);
    ctx.quadraticCurveTo(cx - hw * 0.5, by - h * 0.4, cx, by - h - 6);
    ctx.closePath();
    fillStroke(ctx, linGrad(ctx, cx - hw, 0, cx + hw, 0, [[0, '#4f9e52'], [0.45, '#2f7d43'], [1, '#1d5233']]), '#173f28', 2);
    ctx.beginPath();
    ctx.moveTo(cx - 3, by - h);
    ctx.quadraticCurveTo(cx - hw * 0.4, by - h * 0.35, cx - hw * 0.7, by - 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function stem(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, bend = 4): void {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
  ctx.strokeStyle = '#2e7a2e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#5cbf4a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function leaf(ctx: Ctx, x: number, y: number, len: number, ang: number, col = '#4fb046'): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0);
  fillStroke(ctx, linGrad(ctx, 0, -len * 0.3, 0, len * 0.3, [[0, shade(col, 0.3)], [1, shade(col, -0.25)]]), shade(col, -0.5), 1.2);
  ctx.restore();
}

function grassTuft(ctx: Ctx, cx: number, by: number): void {
  for (let i = -2; i <= 2; i++) leaf(ctx, cx + i * 3, by, 10 + (2 - Math.abs(i)) * 3, -Math.PI / 2 + i * 0.35, '#58b84a');
}

function daisyHead(ctx: Ctx, x: number, y: number, r: number, petal = '#ffffff', center = '#ffc928'): void {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.62, r * 0.42, r * 0.2, a);
    fillStroke(ctx, petal, shade(petal === '#ffffff' ? '#c8c8d8' : petal, -0.25), 0.9);
  }
  ball(ctx, x, y, r * 0.38, center);
}

function drawDaisy(ctx: Ctx): void {
  grassTuft(ctx, 20, 50);
  stem(ctx, 20, 50, 12, 22, -3);
  stem(ctx, 20, 50, 28, 16, 3);
  stem(ctx, 20, 50, 20, 30, 1);
  daisyHead(ctx, 12, 22, 8);
  daisyHead(ctx, 28, 16, 9);
  daisyHead(ctx, 20, 30, 7);
}

function tulipHead(ctx: Ctx, x: number, y: number, s: number, col: string): void {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 0.6);
  ctx.quadraticCurveTo(x - s * 1.05, y + s * 0.9, x, y + s);
  ctx.quadraticCurveTo(x + s * 1.05, y + s * 0.9, x + s, y - s * 0.6);
  ctx.lineTo(x + s * 0.5, y - s * 0.1);
  ctx.lineTo(x, y - s * 0.75);
  ctx.lineTo(x - s * 0.5, y - s * 0.1);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, x - s, y, x + s, y, [[0, shade(col, 0.35)], [0.5, col], [1, shade(col, -0.3)]]), shade(col, -0.5), 1.4);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.45, y - s * 0.2);
  ctx.quadraticCurveTo(x - s * 0.55, y + s * 0.5, x - s * 0.1, y + s * 0.7);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function drawTulip(ctx: Ctx): void {
  leaf(ctx, 20, 56, 22, -Math.PI / 2 - 0.6, '#4fb046');
  leaf(ctx, 20, 56, 22, -Math.PI / 2 + 0.6, '#4fb046');
  stem(ctx, 20, 56, 12, 22, -2);
  stem(ctx, 20, 56, 28, 16, 2);
  tulipHead(ctx, 12, 18, 7, '#ff4a5f');
  tulipHead(ctx, 28, 12, 8, '#ff8a3d');
}

function drawSunflower(ctx: Ctx): void {
  stem(ctx, 22, 78, 22, 22, 3);
  leaf(ctx, 22, 58, 18, -0.4);
  leaf(ctx, 22, 46, 16, Math.PI + 0.4);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ellipse(ctx, 22 + Math.cos(a) * 12, 20 + Math.sin(a) * 12, 7, 3.2, a);
    fillStroke(ctx, i % 2 ? '#ffd22e' : '#ffbf1a', '#c98a00', 1);
  }
  ball(ctx, 22, 20, 8, '#7a4a1e');
  const rnd = prng(3);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(40,20,0,0.5)';
    ellipse(ctx, 22 + (rnd() - 0.5) * 10, 20 + (rnd() - 0.5) * 10, 1, 1);
    ctx.fill();
  }
}

function drawBluebell(ctx: Ctx): void {
  grassTuft(ctx, 20, 56);
  ctx.beginPath();
  ctx.moveTo(20, 56);
  ctx.quadraticCurveTo(14, 18, 34, 14);
  ctx.strokeStyle = '#2e7a2e';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  const bells = [
    [16, 26],
    [22, 17],
    [31, 18],
  ];
  for (const [x, y] of bells) {
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 8);
    ctx.quadraticCurveTo(x - 6, y, x, y - 1);
    ctx.quadraticCurveTo(x + 6, y, x + 5, y + 8);
    ctx.quadraticCurveTo(x + 2, y + 6, x, y + 9);
    ctx.quadraticCurveTo(x - 2, y + 6, x - 5, y + 8);
    fillStroke(ctx, linGrad(ctx, x - 5, 0, x + 5, 0, [[0, '#9fb8ff'], [1, '#4a5fd6']]), '#2f3a8f', 1.2);
  }
}

function drawMushroom(ctx: Ctx): void {
  const m = (x: number, by: number, s: number) => {
    roundRect(ctx, x - s * 0.35, by - s * 1.1, s * 0.7, s * 1.1, s * 0.25);
    fillStroke(ctx, linGrad(ctx, x - s, 0, x + s, 0, [[0, '#fffaf0'], [1, '#d9cbb8']]), '#8a7560', 1.2);
    ctx.beginPath();
    ctx.ellipse(x, by - s * 1.05, s, s * 0.8, 0, Math.PI, 0);
    ctx.quadraticCurveTo(x, by - s * 0.8, x - s, by - s * 1.05);
    fillStroke(ctx, linGrad(ctx, x, by - s * 1.9, x, by - s, [[0, '#ff6b5b'], [1, '#c92a2a']]), '#7a1616', 1.4);
    for (const [dx, dy, r] of [
      [-0.45, -1.35, 0.15],
      [0.2, -1.6, 0.17],
      [0.55, -1.25, 0.12],
    ])
      ball(ctx, x + dx * s, by + dy * s, r * s, '#ffffff', { outline: false });
  };
  m(14, 34, 10);
  m(30, 34, 7);
}

function drawMoonlily(ctx: Ctx): void {
  glow(ctx, 22, 18, 22, '#9fe8ff', 0.6);
  leaf(ctx, 22, 50, 18, -Math.PI / 2 - 0.8, '#3f9e7a');
  leaf(ctx, 22, 50, 18, -Math.PI / 2 + 0.8, '#3f9e7a');
  stem(ctx, 22, 50, 22, 22);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.45;
    ctx.save();
    ctx.translate(22, 22);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-6, -8, 0, -16);
    ctx.quadraticCurveTo(6, -8, 0, 0);
    fillStroke(ctx, linGrad(ctx, 0, 0, 0, -16, [[0, '#c9f4ff'], [1, '#ffffff']]), '#5bb7d9', 1.2);
    ctx.restore();
  }
  ball(ctx, 22, 21, 3, '#fff6a8', { outline: false });
}

function drawCrystal(ctx: Ctx): void {
  glow(ctx, 22, 20, 24, '#e2a8ff', 0.55);
  stem(ctx, 22, 52, 22, 26);
  leaf(ctx, 22, 46, 15, -0.5, '#46b39a');
  leaf(ctx, 22, 40, 13, Math.PI + 0.5, '#46b39a');
  const shards = [
    [22, 26, 0, 20],
    [22, 26, -0.7, 15],
    [22, 26, 0.7, 15],
    [22, 26, -1.3, 11],
    [22, 26, 1.3, 11],
  ];
  for (const [x, y, a, l] of shards) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    poly(ctx, [0, 0, -5, -l * 0.55, 0, -l, 5, -l * 0.55]);
    fillStroke(ctx, linGrad(ctx, -5, 0, 5, 0, [[0, '#f5d8ff'], [0.5, '#b67dff'], [1, '#6dd8ff']]), '#6a3fb5', 1.2);
    poly(ctx, [0, 0, -5, -l * 0.55, 0, -l]);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.restore();
  }
}

function drawSprout(ctx: Ctx): void {
  ellipse(ctx, 16, 28, 13, 5);
  fillStroke(ctx, linGrad(ctx, 0, 23, 0, 33, [[0, '#9a6b42'], [1, '#6b4426']]), '#4a2c18', 1.2);
  stem(ctx, 16, 26, 16, 12, 0);
  leaf(ctx, 16, 13, 11, -Math.PI / 2 - 0.9, '#6fd04f');
  leaf(ctx, 16, 13, 11, -Math.PI / 2 + 0.9, '#6fd04f');
}

// ------------------------------------------------------------------ yapılar
function drawHouse(ctx: Ctx, roof: string, wall: string, big = false): void {
  const s = big ? 1.1 : 1;
  ctx.save();
  ctx.scale(s, s);
  // ön cephe (beşik) + yan cephe
  poly(ctx, [16, 108, 16, 62, 44, 34, 72, 62, 72, 108]);
  fillStroke(ctx, linGrad(ctx, 16, 0, 72, 0, [[0, shade(wall, 0.25)], [1, wall]]), OUT, 1.8);
  poly(ctx, [72, 108, 108, 98, 108, 54, 72, 62]);
  fillStroke(ctx, linGrad(ctx, 72, 0, 108, 0, [[0, shade(wall, -0.18)], [1, shade(wall, -0.3)]]), OUT, 1.8);
  // taş temel
  poly(ctx, [14, 110, 14, 100, 72, 100, 110, 91, 110, 100, 72, 110]);
  fillStroke(ctx, '#9aa0ad', OUT, 1.4);
  // ahşap kirişler
  ctx.strokeStyle = shade(wall, -0.5);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(16, 72);
  ctx.lineTo(72, 72);
  ctx.moveTo(72, 72);
  ctx.lineTo(108, 64);
  ctx.stroke();
  // çatı: ön üçgen saçak + eğim
  poly(ctx, [10, 66, 44, 24, 78, 66, 72, 68, 44, 34, 16, 68]);
  fillStroke(ctx, shade(roof, -0.15), OUT, 1.8);
  poly(ctx, [44, 24, 82, 12, 116, 56, 78, 66]);
  fillStroke(ctx, linGrad(ctx, 60, 14, 96, 64, [[0, shade(roof, 0.3)], [0.6, roof], [1, shade(roof, -0.25)]]), OUT, 1.8);
  // kiremit sıraları
  ctx.strokeStyle = shade(roof, -0.4);
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    ctx.beginPath();
    ctx.moveTo(44 + (78 - 44) * t, 24 + (66 - 24) * t);
    ctx.lineTo(82 + (116 - 82) * t, 12 + (56 - 12) * t);
    ctx.stroke();
  }
  // baca
  poly(ctx, [86, 30, 86, 12, 96, 10, 96, 34]);
  fillStroke(ctx, '#b07e5a', OUT, 1.4);
  // kapı
  roundRect(ctx, 36, 80, 16, 28, 7);
  fillStroke(ctx, linGrad(ctx, 36, 0, 52, 0, [[0, '#8a5530'], [1, '#5e351b']]), '#3c2010', 1.4);
  ball(ctx, 48, 95, 1.4, '#ffd35a', { outline: false });
  // pencereler (yan cephe)
  for (const [x, y] of [
    [78, 70],
    [94, 66],
  ]) {
    poly(ctx, [x, y + 16, x, y + 3, x + 10, y, x + 10, y + 13]);
    fillStroke(ctx, linGrad(ctx, x, y, x + 10, y + 16, [[0, '#bfe6ff'], [1, '#5c8fc4']]), '#3c2a20', 1.6);
  }
  // ön yuvarlak pencere
  ellipse(ctx, 44, 52, 6, 6);
  fillStroke(ctx, linGrad(ctx, 38, 46, 50, 58, [[0, '#bfe6ff'], [1, '#5c8fc4']]), '#3c2a20', 1.6);
  ctx.restore();
}

function drawHouseLit(ctx: Ctx, big = false): void {
  const s = big ? 1.1 : 1;
  ctx.save();
  ctx.scale(s, s);
  for (const [x, y] of [
    [78, 70],
    [94, 66],
  ]) {
    poly(ctx, [x, y + 16, x, y + 3, x + 10, y, x + 10, y + 13]);
    ctx.fillStyle = '#ffd56b';
    ctx.fill();
    glow(ctx, x + 5, y + 8, 16, '#ffcf5a', 0.6);
  }
  ellipse(ctx, 44, 52, 6, 6);
  ctx.fillStyle = '#ffd56b';
  ctx.fill();
  glow(ctx, 44, 52, 14, '#ffcf5a', 0.6);
  ctx.restore();
}

function drawWindmill(ctx: Ctx): void {
  poly(ctx, [24, 150, 34, 46, 66, 46, 76, 150]);
  fillStroke(ctx, linGrad(ctx, 24, 0, 76, 0, [[0, '#fff3dc'], [0.6, '#e8d3b0'], [1, '#b39a78']]), OUT, 2);
  ctx.strokeStyle = 'rgba(120,90,60,0.35)';
  ctx.lineWidth = 1;
  for (let y = 60; y < 150; y += 12) {
    ctx.beginPath();
    ctx.moveTo(24 + (150 - y) * -0.0 + (y - 46) * 0.0 + 10 * ((150 - y) / 104), y);
    ctx.lineTo(76 - 10 * ((150 - y) / 104), y);
    ctx.stroke();
  }
  roundRect(ctx, 42, 122, 16, 28, 7);
  fillStroke(ctx, '#6b4426', '#3c2010', 1.4);
  roundRect(ctx, 44, 76, 12, 14, 5);
  fillStroke(ctx, linGrad(ctx, 44, 76, 56, 90, [[0, '#bfe6ff'], [1, '#5c8fc4']]), '#3c2a20', 1.4);
  // başlık
  ctx.beginPath();
  ctx.moveTo(28, 50);
  ctx.quadraticCurveTo(50, 8, 72, 50);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, 30, 20, 70, 50, [[0, '#d65a4a'], [1, '#8f2b22']]), OUT, 2);
}

function drawWindmillBlades(ctx: Ctx): void {
  const c = 60;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = '#7a5232';
    ctx.fillRect(-2, -58, 4, 54);
    // yelken (kafes)
    poly(ctx, [3, -56, 18, -54, 16, -12, 3, -10]);
    fillStroke(ctx, 'rgba(255,248,232,0.92)', '#7a5232', 1.4);
    ctx.strokeStyle = 'rgba(122,82,50,0.6)';
    ctx.lineWidth = 1;
    for (let y = -48; y < -12; y += 8) {
      ctx.beginPath();
      ctx.moveTo(3, y);
      ctx.lineTo(17, y);
      ctx.stroke();
    }
    ctx.restore();
  }
  ball(ctx, c, c, 6, '#8a5a34');
}

function drawWell(ctx: Ctx): void {
  // direkler + çatı
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(14, 14, 5, 40);
  ctx.fillRect(61, 14, 5, 40);
  poly(ctx, [6, 20, 40, 2, 74, 20, 70, 24, 40, 8, 10, 24]);
  fillStroke(ctx, linGrad(ctx, 0, 2, 0, 24, [[0, '#e0665a'], [1, '#9c2f25']]), OUT, 1.6);
  ctx.strokeStyle = '#3c2a20';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(40, 14);
  ctx.lineTo(40, 34);
  ctx.stroke();
  roundRect(ctx, 34, 32, 12, 10, 2);
  fillStroke(ctx, '#a8713f', '#4a2c18', 1.2);
  // taş gövde
  poly(ctx, [8, 46, 8, 64, 72, 64, 72, 46]);
  fillStroke(ctx, linGrad(ctx, 8, 0, 72, 0, [[0, '#c9ccd6'], [0.5, '#a4a9b8'], [1, '#6f7485']]), OUT, 1.6);
  ellipse(ctx, 40, 64, 32, 8);
  fillStroke(ctx, '#7c8191', OUT, 1.4);
  ellipse(ctx, 40, 46, 32, 9);
  fillStroke(ctx, '#d7dae3', OUT, 1.6);
  ellipse(ctx, 40, 46, 25, 6);
  ctx.fillStyle = linGrad(ctx, 0, 40, 0, 52, [[0, '#1f4f8a'], [1, '#3fa2e0']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(80,80,100,0.5)';
  for (let x = 16; x < 72; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 52);
    ctx.lineTo(x, 62);
    ctx.stroke();
  }
}

function drawFence(ctx: Ctx): void {
  const post = (x: number, y: number) => {
    poly(ctx, [x - 3.5, y, x - 3.5, y - 22, x, y - 26, x + 3.5, y - 22, x + 3.5, y]);
    fillStroke(ctx, linGrad(ctx, x - 4, 0, x + 4, 0, [[0, '#c99863'], [1, '#7a5232']]), '#4a2c18', 1.3);
  };
  const rail = (y: number) => {
    poly(ctx, [4, y, 52, y - 6, 52, y - 2, 4, y + 4]);
    fillStroke(ctx, '#b07e4a', '#4a2c18', 1.2);
  };
  rail(12);
  rail(20);
  post(8, 30);
  post(28, 28);
  post(48, 25);
}

function drawRock(ctx: Ctx): void {
  ball(ctx, 22, 20, 14, '#9aa3b5', { ry: 11 });
  ball(ctx, 36, 23, 9, '#8a93a6', { ry: 7.5 });
  ball(ctx, 12, 24, 7, '#a7b0c2', { ry: 5.5 });
  ellipse(ctx, 20, 11, 8, 3.5);
  ctx.fillStyle = '#6fbf52';
  ctx.fill();
}

function drawLamp(ctx: Ctx): void {
  ctx.fillStyle = '#2f3142';
  roundRect(ctx, 11, 18, 4, 44, 2);
  ctx.fill();
  ellipse(ctx, 13, 62, 7, 2.5);
  ctx.fill();
  poly(ctx, [5, 10, 13, 2, 21, 10]);
  fillStroke(ctx, '#2f3142', '#1a1b26', 1.2);
  roundRect(ctx, 6, 10, 14, 13, 3);
  fillStroke(ctx, linGrad(ctx, 6, 10, 20, 23, [[0, '#fff6c2'], [1, '#ffbf3a']]), '#1a1b26', 1.6);
}

function drawBench(ctx: Ctx): void {
  ctx.fillStyle = '#4a2c18';
  ctx.fillRect(8, 16, 3, 12);
  ctx.fillRect(41, 16, 3, 12);
  poly(ctx, [4, 18, 48, 14, 48, 18, 4, 22]);
  fillStroke(ctx, '#b07e4a', '#4a2c18', 1.2);
  poly(ctx, [6, 12, 46, 6, 46, 10, 6, 16]);
  fillStroke(ctx, '#c99863', '#4a2c18', 1.2);
  poly(ctx, [6, 6, 46, 0, 46, 4, 6, 10]);
  fillStroke(ctx, '#c99863', '#4a2c18', 1.2);
}

function drawCampfire(ctx: Ctx): void {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ball(ctx, 22 + Math.cos(a) * 15, 24 + Math.sin(a) * 6, 4.5, '#9aa3b5', { ry: 3.6 });
  }
  ctx.save();
  ctx.translate(22, 22);
  for (const r of [-0.5, 0.5]) {
    ctx.save();
    ctx.rotate(r);
    roundRect(ctx, -12, -3, 24, 6, 3);
    fillStroke(ctx, '#7a5232', '#3c2010', 1.2);
    ctx.restore();
  }
  ctx.restore();
}

function drawFlame(ctx: Ctx): void {
  glow(ctx, 16, 22, 16, '#ff9a3a', 0.6);
  ctx.beginPath();
  ctx.moveTo(16, 2);
  ctx.quadraticCurveTo(28, 18, 22, 30);
  ctx.quadraticCurveTo(16, 34, 10, 30);
  ctx.quadraticCurveTo(4, 18, 16, 2);
  ctx.fillStyle = linGrad(ctx, 0, 2, 0, 32, [[0, '#ffe066'], [0.5, '#ff9a1a'], [1, '#ff4d1a']]);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, 14);
  ctx.quadraticCurveTo(21, 22, 18, 29);
  ctx.quadraticCurveTo(16, 31, 14, 29);
  ctx.quadraticCurveTo(11, 22, 16, 14);
  ctx.fillStyle = '#fff6c2';
  ctx.fill();
}

// ------------------------------------------------------------------ hayvanlar
function legs(ctx: Ctx, xs: number[], top: number, bottom: number, col: string): void {
  for (const x of xs) {
    roundRect(ctx, x - 2.2, top, 4.4, bottom - top, 2);
    fillStroke(ctx, col, shade(col, -0.5), 1);
  }
}

function drawSheep(ctx: Ctx): void {
  legs(ctx, [14, 22, 32, 40], 28, 38, '#3b3346');
  const puffs: [number, number, number][] = [
    [14, 22, 9],
    [24, 16, 10],
    [35, 18, 9],
    [40, 26, 8],
    [26, 27, 10],
    [12, 28, 7],
  ];
  for (const [x, y, r] of puffs) {
    ellipse(ctx, x, y, r + 1.6, r + 1.6);
    ctx.fillStyle = '#b9b1c4';
    ctx.fill();
  }
  for (const [x, y, r] of puffs) ball(ctx, x, y, r, '#ffffff', { outline: false, light: 0.2 });
  // baş
  ball(ctx, 46, 18, 8, '#4a4058');
  ellipse(ctx, 40, 12, 5, 2.6, -0.5);
  fillStroke(ctx, '#4a4058', '#2a2233', 1);
  ball(ctx, 46, 10, 4.5, '#ffffff', { outline: false });
  eye(ctx, 49, 18, 1.9);
  blush(ctx, 50, 22, 3);
}

function drawRabbit(ctx: Ctx): void {
  ball(ctx, 8, 24, 5, '#ffffff');
  ball(ctx, 20, 24, 11, '#e9d6c0', { ry: 9 });
  legs(ctx, [14, 26], 30, 34, '#d8c2a8');
  // kulaklar
  for (const [x, a] of [
    [27, -0.25],
    [33, 0.15],
  ] as [number, number][]) {
    ctx.save();
    ctx.translate(x, 12);
    ctx.rotate(a);
    ellipse(ctx, 0, -9, 3.6, 9);
    fillStroke(ctx, '#e9d6c0', '#8a7058', 1.2);
    ellipse(ctx, 0, -9, 1.8, 6.5);
    ctx.fillStyle = '#ffb3c4';
    ctx.fill();
    ctx.restore();
  }
  ball(ctx, 31, 17, 8, '#f2e2cf');
  eye(ctx, 34, 16, 1.8);
  ball(ctx, 38.5, 19, 1.4, '#ff8fa8', { outline: false });
  blush(ctx, 34, 21, 3);
}

function drawDuck(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(4, 14);
  ctx.quadraticCurveTo(2, 28, 18, 28);
  ctx.lineTo(30, 28);
  ctx.quadraticCurveTo(38, 26, 36, 18);
  ctx.quadraticCurveTo(22, 20, 4, 14);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, 0, 14, 0, 28, [[0, '#ffffff'], [1, '#d6dce8']]), '#7c8596', 1.4);
  ellipse(ctx, 16, 20, 8, 4, 0.2);
  ctx.fillStyle = 'rgba(160,170,190,0.5)';
  ctx.fill();
  ball(ctx, 32, 12, 7.5, '#3f9e5a');
  ellipse(ctx, 40, 14, 5, 2.4);
  fillStroke(ctx, '#ffa53a', '#b35a00', 1);
  eye(ctx, 34, 10, 1.6);
}

function drawSquirrel(ctx: Ctx): void {
  // kuyruk
  ctx.beginPath();
  ctx.moveTo(14, 30);
  ctx.bezierCurveTo(-4, 26, 0, 2, 12, 2);
  ctx.bezierCurveTo(22, 2, 22, 14, 16, 16);
  ctx.bezierCurveTo(12, 18, 14, 24, 18, 28);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, 0, 0, 20, 30, [[0, '#ffb066'], [1, '#c4621e']]), '#7a3a10', 1.4);
  ball(ctx, 24, 24, 8, '#d9772e', { ry: 9 });
  ellipse(ctx, 26, 26, 4, 6);
  ctx.fillStyle = '#ffe3c2';
  ctx.fill();
  ball(ctx, 29, 13, 7, '#e0843a');
  poly(ctx, [24, 8, 25, 1, 29, 6]);
  fillStroke(ctx, '#c4621e', '#7a3a10', 1);
  eye(ctx, 32, 12, 1.7);
  ball(ctx, 35.5, 15, 1.2, '#5a2a10', { outline: false });
  blush(ctx, 31, 17, 2.6);
  ball(ctx, 30, 22, 3, '#a86b2e'); // fındık
}

function drawFox(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(10, 24);
  ctx.bezierCurveTo(-6, 22, -4, 8, 4, 10);
  ctx.bezierCurveTo(8, 12, 10, 18, 14, 20);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, -4, 0, 14, 0, [[0, '#ffffff'], [0.35, '#ff8a3a'], [1, '#e0621a']]), '#8a3a10', 1.4);
  legs(ctx, [14, 20, 28, 34], 26, 36, '#3a2a2a');
  ball(ctx, 24, 22, 12, '#ff7a2a', { ry: 8 });
  ellipse(ctx, 32, 25, 5, 4);
  ctx.fillStyle = '#fff3e6';
  ctx.fill();
  ball(ctx, 38, 14, 8, '#ff7a2a');
  for (const x of [33, 41]) {
    poly(ctx, [x - 3.5, 9, x, -1, x + 3.5, 8]);
    fillStroke(ctx, '#ff7a2a', '#8a3a10', 1.2);
  }
  poly(ctx, [40, 16, 48, 17, 40, 21]);
  fillStroke(ctx, '#fff3e6', '#b06a40', 1);
  ball(ctx, 48, 17, 1.6, '#2a1a1a', { outline: false });
  eye(ctx, 40, 12, 1.7);
}

function drawOwl(ctx: Ctx): void {
  ball(ctx, 18, 22, 13, '#8a6a4a', { ry: 14 });
  ellipse(ctx, 18, 26, 8, 9);
  ctx.fillStyle = '#e8d6b8';
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(120,90,60,0.5)';
    ctx.beginPath();
    ctx.arc(14 + (i % 3) * 4, 22 + Math.floor(i / 3) * 5, 1.8, 0, Math.PI);
    ctx.stroke();
  }
  poly(ctx, [7, 12, 6, 2, 12, 9]);
  fillStroke(ctx, '#6b4f36', '#3c2a1a', 1);
  poly(ctx, [29, 12, 30, 2, 24, 9]);
  fillStroke(ctx, '#6b4f36', '#3c2a1a', 1);
  for (const x of [12, 24]) {
    ball(ctx, x, 14, 5.2, '#fff6d8', { outline: false });
    ellipse(ctx, x, 14, 3, 3.3);
    ctx.fillStyle = '#ffb21a';
    ctx.fill();
    eye(ctx, x, 14, 1.8);
  }
  poly(ctx, [16, 18, 20, 18, 18, 22]);
  fillStroke(ctx, '#ffa53a', '#a35a00', 1);
  legs(ctx, [14, 22], 34, 37, '#ffa53a');
}

function drawVillager(ctx: Ctx, shirt: string, hair: string): void {
  legs(ctx, [9, 15], 28, 36, '#3a3f5c');
  roundRect(ctx, 5, 17, 14, 14, 5);
  fillStroke(ctx, linGrad(ctx, 5, 0, 19, 0, [[0, shade(shirt, 0.3)], [1, shade(shirt, -0.2)]]), shade(shirt, -0.5), 1.3);
  ball(ctx, 12, 11, 8, '#ffd8b8');
  ctx.beginPath();
  ctx.arc(12, 9, 8.4, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(14, 6, 6, 9);
  ctx.closePath();
  fillStroke(ctx, hair, shade(hair, -0.5), 1.2);
  eye(ctx, 15, 11.5, 1.4);
  blush(ctx, 15.5, 15, 2.4);
}

function drawButterfly(ctx: Ctx): void {
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(14, 12);
    ctx.scale(s, 1);
    ellipse(ctx, 6, -3, 7, 6, -0.4);
    fillStroke(ctx, linGrad(ctx, 0, -8, 12, 4, [[0, '#ffd0f0'], [1, '#ff6bb5']]), '#a3306a', 1.2);
    ellipse(ctx, 5, 5, 4.5, 4, 0.4);
    fillStroke(ctx, '#ff9ad0', '#a3306a', 1.2);
    ball(ctx, 7, -3, 1.6, '#ffffff', { outline: false });
    ctx.restore();
  }
  roundRect(ctx, 12.8, 5, 2.4, 14, 1.2);
  ctx.fillStyle = '#3a2a3a';
  ctx.fill();
}

// ------------------------------------------------------------ keşif nesneleri
function drawGoldenSeed(ctx: Ctx): void {
  glow(ctx, 16, 16, 16, '#ffe27a', 0.85);
  ellipse(ctx, 16, 17, 6, 8, 0.3);
  fillStroke(ctx, linGrad(ctx, 10, 10, 22, 24, [[0, '#fff6b8'], [0.5, '#ffc928'], [1, '#c98a00']]), '#8a5a00', 1.4);
  leaf(ctx, 17, 10, 7, -1.1, '#6fd04f');
}

function drawMessage(ctx: Ctx): void {
  ctx.save();
  ctx.translate(18, 14);
  ctx.rotate(-0.35);
  roundRect(ctx, -12, -5, 20, 10, 5);
  fillStroke(ctx, 'rgba(190,240,220,0.75)', '#3f8a7a', 1.3);
  roundRect(ctx, 6, -3, 8, 6, 2);
  fillStroke(ctx, '#c99863', '#6b4426', 1);
  roundRect(ctx, -8, -2.5, 11, 5, 1.5);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.restore();
}

function drawClover(ctx: Ctx): void {
  stem(ctx, 14, 26, 14, 14, 2);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.save();
    ctx.translate(14, 12);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-7, -3, -5, -11, 0, -7);
    ctx.bezierCurveTo(5, -11, 7, -3, 0, 0);
    fillStroke(ctx, linGrad(ctx, 0, -10, 0, 0, [[0, '#8ff07a'], [1, '#2f9e3a']]), '#1d6a26', 1.1);
    ctx.restore();
  }
}

function drawGeode(ctx: Ctx): void {
  glow(ctx, 16, 16, 16, '#c9a8ff', 0.5);
  ball(ctx, 16, 20, 11, '#8a8aa0', { ry: 9 });
  const cols = ['#d6b8ff', '#9a6bff', '#7ad8ff'];
  for (let i = 0; i < 3; i++) {
    const x = 10 + i * 6;
    poly(ctx, [x - 3.5, 20, x, 7 + (i % 2) * 3, x + 3.5, 20]);
    fillStroke(ctx, cols[i], '#4a2a8a', 1.1);
  }
}

function drawRainbow(ctx: Ctx): void {
  const cols = ['#ff5a5a', '#ffa53a', '#ffe14a', '#6fd04f', '#4ab8ff', '#7a6bff'];
  cols.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(80, 80, 72 - i * 6, Math.PI, 0);
    ctx.strokeStyle = rgba(c, 0.75);
    ctx.lineWidth = 6.5;
    ctx.stroke();
  });
}

// ---------------------------------------------------------------- çevre
function drawIsland(ctx: Ctx): void {
  const cx = 260;
  const cy = 80;
  const rx = 242;
  const ry = 80;
  // kaya gövde
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.bezierCurveTo(cx - rx + 10, cy + 120, cx - 120, cy + 170, cx - 40, cy + 215);
  ctx.quadraticCurveTo(cx, cy + 232, cx + 40, cy + 212);
  ctx.bezierCurveTo(cx + 130, cy + 165, cx + rx - 8, cy + 115, cx + rx, cy);
  ctx.closePath();
  const g = linGrad(ctx, cx - rx, 0, cx + rx, 0, [
    [0, '#7d6b62'],
    [0.35, '#9b8a7e'],
    [0.75, '#6e5d55'],
    [1, '#4c3f3a'],
  ]);
  fillStroke(ctx, g, '#3a2e2a', 2.4);
  ctx.save();
  ctx.clip();
  // toprak bandı
  ellipse(ctx, cx, cy + 14, rx + 4, ry + 12);
  ctx.fillStyle = linGrad(ctx, 0, cy, 0, cy + ry + 26, [[0, '#8a5a34'], [1, '#5e3a21']]);
  ctx.fill();
  // taşlar
  const rnd = prng(42);
  for (let row = 0; row < 7; row++) {
    const y = cy + 70 + row * 22;
    const half = rx * (1 - row / 8.2);
    for (let x = cx - half; x < cx + half; x += 26 + rnd() * 14) {
      const w = 13 + rnd() * 9;
      const h = 9 + rnd() * 5;
      const col = rnd() > 0.5 ? '#a8998c' : '#8c7c71';
      ball(ctx, x + rnd() * 6, y + rnd() * 8, w, col, { ry: h, light: 0.35 });
    }
  }
  // kökler
  ctx.strokeStyle = 'rgba(70,45,25,0.7)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    const x = cx - 180 + i * 42 + rnd() * 10;
    ctx.beginPath();
    ctx.moveTo(x, cy + ry * 0.9);
    ctx.quadraticCurveTo(x + 8, cy + ry + 20, x - 4 + rnd() * 10, cy + ry + 36 + rnd() * 20);
    ctx.stroke();
  }
  ctx.restore();
  // çimen yüzeyi (sarkan kenar)
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const wob = a > 0 && a < Math.PI ? 6 + Math.sin(i * 1.7) * 4 : 0;
    const x = cx + Math.cos(a) * (rx + 2);
    const y = cy + Math.sin(a) * (ry + 2) + wob;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#2f7d2e';
  ctx.fill();
  ellipse(ctx, cx, cy, rx - 2, ry - 2);
  const gg = ctx.createRadialGradient(cx - 60, cy - 30, 20, cx, cy, rx);
  gg.addColorStop(0, '#9be36a');
  gg.addColorStop(0.55, '#62c046');
  gg.addColorStop(1, '#3e9a35');
  ctx.fillStyle = gg;
  ctx.fill();
  // çim dokusu
  for (let i = 0; i < 160; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd());
    const x = cx + Math.cos(a) * rx * 0.95 * r;
    const y = cy + Math.sin(a) * ry * 0.9 * r;
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(30,90,30,0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 3);
    ctx.stroke();
  }
  // gölet havuzu (taş kenarlı)
  const px = cx + 92;
  const py = cy + 24;
  ellipse(ctx, px, py + 2, 80, 28);
  ctx.fillStyle = '#5e5a62';
  ctx.fill();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    ball(ctx, px + Math.cos(a) * 77, py + 2 + Math.sin(a) * 26, 6 + rnd() * 3, i % 2 ? '#b3b7c2' : '#9ea3b0', { ry: 4.5, light: 0.4 });
  }
  ellipse(ctx, px, py, 72, 23);
  ctx.fillStyle = '#245a8a';
  ctx.fill();
  // şelale çıkışı (ön kenarda oyuk)
  ellipse(ctx, px + 10, cy + ry - 4, 20, 9);
  ctx.fillStyle = '#245a8a';
  ctx.fill();
}

function drawPondWater(ctx: Ctx): void {
  ellipse(ctx, 74, 25, 72, 23);
  const g = ctx.createRadialGradient(54, 14, 4, 74, 25, 76);
  g.addColorStop(0, '#bff3ff');
  g.addColorStop(0.45, '#4cc3f2');
  g.addColorStop(1, '#1d6fb8');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(60, 18, 30, 7, -0.05, Math.PI * 1.05, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(96, 32, 18, 4, 0, Math.PI * 0.1, Math.PI * 0.8);
  ctx.stroke();
  // nilüfer yaprakları
  for (const [x, y] of [
    [34, 28],
    [112, 20],
  ]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 4, 0, 0.3, Math.PI * 2 - 0.1);
    ctx.lineTo(x, y);
    ctx.closePath();
    fillStroke(ctx, '#58b84a', '#2e7a2e', 1);
  }
  ball(ctx, 112, 18, 3, '#ffb3d1', { outline: false });
}

function drawWaterfall(ctx: Ctx): void {
  const g = linGrad(ctx, 0, 0, 36, 0, [
    [0, 'rgba(120,210,255,0.55)'],
    [0.3, 'rgba(200,245,255,0.95)'],
    [0.6, 'rgba(110,200,250,0.85)'],
    [1, 'rgba(70,160,230,0.55)'],
  ]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 36, 64);
  const rnd = prng(11);
  for (let i = 0; i < 14; i++) {
    const x = 3 + rnd() * 30;
    const y = rnd() * 64;
    ctx.strokeStyle = `rgba(255,255,255,${0.35 + rnd() * 0.5})`;
    ctx.lineWidth = 1 + rnd() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 8 + rnd() * 14);
    ctx.stroke();
    // döşenebilir olsun diye üstten tekrar
    ctx.beginPath();
    ctx.moveTo(x, y - 64);
    ctx.lineTo(x, y - 64 + 8 + rnd() * 14);
    ctx.stroke();
  }
}

function drawCloud(ctx: Ctx, dark = false): void {
  const col = dark ? '#9aa6c4' : '#ffffff';
  const puffs: [number, number, number][] = [
    [26, 34, 16],
    [48, 24, 20],
    [72, 30, 17],
    [88, 38, 12],
    [50, 40, 16],
  ];
  for (const [x, y, r] of puffs) {
    ellipse(ctx, x, y + 3, r, r);
    ctx.fillStyle = dark ? 'rgba(60,70,100,0.5)' : 'rgba(150,170,210,0.45)';
    ctx.fill();
  }
  for (const [x, y, r] of puffs) ball(ctx, x, y, r, col, { outline: false, light: 0.5 });
}

function drawSky(ctx: Ctx, night: boolean): void {
  const g = linGrad(
    ctx,
    0,
    0,
    0,
    256,
    night
      ? [
          [0, 'rgba(18,20,70,0.92)'],
          [0.55, 'rgba(48,40,120,0.8)'],
          [1, 'rgba(110,70,160,0.65)'],
        ]
      : [
          [0, 'rgba(110,190,255,0.75)'],
          [0.6, 'rgba(180,228,255,0.55)'],
          [1, 'rgba(255,236,200,0.45)'],
        ],
  );
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);
}

function drawCork(ctx: Ctx): void {
  roundRect(ctx, 4, 8, 112, 66, 14);
  fillStroke(ctx, linGrad(ctx, 4, 0, 116, 0, [[0, '#b78452'], [0.3, '#e0b07a'], [0.7, '#c08a55'], [1, '#7d5530']]), '#5a3a1e', 2.4);
  ellipse(ctx, 60, 10, 56, 10);
  fillStroke(ctx, linGrad(ctx, 0, 0, 0, 20, [[0, '#f0c896'], [1, '#c99863']]), '#5a3a1e', 2);
  const rnd = prng(5);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(90,55,25,${0.25 + rnd() * 0.35})`;
    ellipse(ctx, 10 + rnd() * 100, 16 + rnd() * 52, 1 + rnd() * 2, 0.8 + rnd() * 1.4);
    ctx.fill();
  }
}

// ----------------------------------------------------------------- efektler
function drawSparkle(ctx: Ctx): void {
  glow(ctx, 16, 16, 16, '#ffffff', 0.6);
  star(ctx, 16, 16, 15, 3, 4, 0);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function drawHeart(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(16, 28);
  ctx.bezierCurveTo(-4, 14, 6, -2, 16, 9);
  ctx.bezierCurveTo(26, -2, 36, 14, 16, 28);
  fillStroke(ctx, linGrad(ctx, 0, 0, 0, 28, [[0, '#ff9ab0'], [1, '#ff3a6a']]), '#a3163f', 1.6);
  ellipse(ctx, 10, 11, 3, 2, -0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
}

function drawRaindrop(ctx: Ctx): void {
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, 16, [[0, 'rgba(200,235,255,0)'], [1, 'rgba(200,240,255,0.95)']]);
  roundRect(ctx, 1, 0, 3, 16, 1.5);
  ctx.fill();
}

function drawShadow(ctx: Ctx): void {
  const g = ctx.createRadialGradient(32, 12, 2, 32, 12, 32);
  g.addColorStop(0, 'rgba(20,40,20,0.45)');
  g.addColorStop(1, 'rgba(20,40,20,0)');
  ctx.fillStyle = g;
  ctx.save();
  ctx.scale(1, 0.375);
  ctx.beginPath();
  ctx.arc(32, 32, 32, 0, Math.PI * 2);
  ctx.restore();
  ctx.fill();
}

function drawGlow(ctx: Ctx): void {
  glow(ctx, 64, 64, 64, '#ffffff', 1);
}

function drawDot(ctx: Ctx): void {
  ball(ctx, 4, 4, 3.4, '#ffffff', { outline: false });
}

function drawOrb(ctx: Ctx, col: string): void {
  glow(ctx, 20, 20, 20, col, 0.7);
  ball(ctx, 20, 20, 10, col, { light: 0.7 });
  star(ctx, 20, 20, 6, 2.4);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

// ------------------------------------------------------------- arayüz ikonları
function iconStar(ctx: Ctx): void {
  star(ctx, 32, 34, 28, 13);
  fillStroke(ctx, linGrad(ctx, 0, 6, 0, 62, [[0, '#fff2a0'], [0.45, '#ffcc22'], [1, '#e08a00']]), '#9a5a00', 3);
  star(ctx, 30, 30, 14, 6.5);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
}

function iconDrop(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(32, 4);
  ctx.bezierCurveTo(44, 22, 54, 32, 54, 42);
  ctx.arc(32, 42, 22, 0, Math.PI);
  ctx.bezierCurveTo(10, 32, 20, 22, 32, 4);
  fillStroke(ctx, linGrad(ctx, 10, 10, 54, 62, [[0, '#c9f2ff'], [0.4, '#4cc3f2'], [1, '#1d5fb8']]), '#123f80', 3);
  ellipse(ctx, 23, 40, 5, 9, 0.4);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fill();
}

function iconLife(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(32, 58);
  ctx.bezierCurveTo(-2, 36, 6, 6, 32, 20);
  ctx.bezierCurveTo(58, 6, 66, 36, 32, 58);
  fillStroke(ctx, linGrad(ctx, 0, 8, 0, 58, [[0, '#b8ff8a'], [0.5, '#4fd05a'], [1, '#1f8a3a']]), '#0f5a26', 3);
  leaf(ctx, 32, 22, 16, -2.2, '#8fe86a');
  ellipse(ctx, 20, 26, 6, 4, -0.7);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fill();
}

function iconSun(ctx: Ctx): void {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.save();
    ctx.translate(32, 32);
    ctx.rotate(a);
    poly(ctx, [-5, -20, 0, -30, 5, -20]);
    ctx.fillStyle = '#ffb31a';
    ctx.fill();
    ctx.restore();
  }
  ball(ctx, 32, 32, 18, '#ffd23a', { light: 0.6 });
}

function iconMoon(ctx: Ctx): void {
  glow(ctx, 32, 32, 32, '#c9d8ff', 0.4);
  ctx.beginPath();
  ctx.arc(32, 32, 22, 0, Math.PI * 2);
  ctx.arc(42, 24, 18, 0, Math.PI * 2, true);
  fillStroke(ctx, linGrad(ctx, 10, 10, 50, 54, [[0, '#ffffff'], [1, '#c9d2ff']]), '#6a74b5', 2.4);
  star(ctx, 50, 44, 5, 2, 4, 0);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

function iconRain(ctx: Ctx): void {
  ctx.save();
  ctx.translate(-2, -4);
  ctx.scale(0.62, 0.62);
  drawCloud(ctx);
  ctx.restore();
  for (const [x, y] of [
    [20, 44],
    [32, 50],
    [44, 44],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.quadraticCurveTo(x + 5, y + 2, x, y + 5);
    ctx.quadraticCurveTo(x - 5, y + 2, x, y - 6);
    fillStroke(ctx, '#4cc3f2', '#1d5fb8', 1.6);
  }
}

function iconWorld(ctx: Ctx): void {
  roundRect(ctx, 24, 2, 16, 10, 3);
  fillStroke(ctx, '#c99863', '#5a3a1e', 2);
  ctx.beginPath();
  ctx.moveTo(26, 12);
  ctx.lineTo(26, 18);
  ctx.bezierCurveTo(6, 22, 6, 60, 32, 60);
  ctx.bezierCurveTo(58, 60, 58, 22, 38, 18);
  ctx.lineTo(38, 12);
  ctx.closePath();
  fillStroke(ctx, 'rgba(190,235,255,0.55)', '#4a6a9a', 2.4);
  ellipse(ctx, 32, 44, 16, 6);
  ctx.fillStyle = '#5cbf4a';
  ctx.fill();
  ball(ctx, 28, 36, 7, '#4caf3a');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(32, 40, 15, Math.PI * 1.05, Math.PI * 1.35);
  ctx.stroke();
}

function iconBuild(ctx: Ctx): void {
  ctx.save();
  ctx.translate(32, 32);
  ctx.rotate(-0.7);
  roundRect(ctx, -4, -6, 8, 34, 3);
  fillStroke(ctx, linGrad(ctx, -4, 0, 4, 0, [[0, '#e0a868'], [1, '#8a5a30']]), '#4a2c18', 2);
  roundRect(ctx, -16, -20, 32, 14, 4);
  fillStroke(ctx, linGrad(ctx, 0, -20, 0, -6, [[0, '#dfe4ee'], [1, '#7c8596']]), '#3a4050', 2);
  ctx.restore();
}

function iconPaw(ctx: Ctx): void {
  ball(ctx, 32, 42, 14, '#ff9a5a', { ry: 12 });
  ball(ctx, 14, 26, 6.5, '#ff9a5a', { ry: 8 });
  ball(ctx, 25, 15, 6.5, '#ff9a5a', { ry: 8 });
  ball(ctx, 39, 15, 6.5, '#ff9a5a', { ry: 8 });
  ball(ctx, 50, 26, 6.5, '#ff9a5a', { ry: 8 });
}

function iconCollection(ctx: Ctx): void {
  poly(ctx, [14, 24, 32, 8, 50, 24, 32, 58]);
  fillStroke(ctx, linGrad(ctx, 14, 8, 50, 58, [[0, '#f5d8ff'], [0.5, '#b67dff'], [1, '#5a2ad0']]), '#3a1a8a', 2.6);
  poly(ctx, [14, 24, 50, 24, 32, 58]);
  ctx.fillStyle = 'rgba(80,30,160,0.25)';
  ctx.fill();
  poly(ctx, [22, 24, 32, 8, 42, 24, 32, 58]);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function iconQuests(ctx: Ctx): void {
  roundRect(ctx, 12, 8, 40, 50, 6);
  fillStroke(ctx, linGrad(ctx, 0, 8, 0, 58, [[0, '#fff6dc'], [1, '#f0d8a8']]), '#8a6a3a', 2.4);
  roundRect(ctx, 22, 4, 20, 9, 3);
  fillStroke(ctx, '#c99863', '#5a3a1e', 2);
  for (let i = 0; i < 3; i++) {
    const y = 22 + i * 12;
    ctx.strokeStyle = '#2f9e3a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(21, y + 3);
    ctx.lineTo(26, y - 3);
    ctx.stroke();
    ctx.strokeStyle = '#b8a07a';
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.lineTo(46, y);
    ctx.stroke();
  }
}

function iconChest(ctx: Ctx): void {
  roundRect(ctx, 8, 28, 48, 28, 5);
  fillStroke(ctx, linGrad(ctx, 0, 28, 0, 56, [[0, '#c98a4a'], [1, '#7a4a22']]), '#4a2a10', 2.4);
  ctx.beginPath();
  ctx.moveTo(8, 30);
  ctx.quadraticCurveTo(8, 10, 32, 10);
  ctx.quadraticCurveTo(56, 10, 56, 30);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, 0, 10, 0, 30, [[0, '#e0a868'], [1, '#a86a30']]), '#4a2a10', 2.4);
  ctx.fillStyle = '#ffcc22';
  ctx.fillRect(28, 10, 8, 46);
  roundRect(ctx, 26, 26, 12, 12, 3);
  fillStroke(ctx, '#ffe066', '#9a5a00', 2);
}

function iconGear(ctx: Ctx): void {
  ctx.save();
  ctx.translate(32, 32);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    roundRect(ctx, -5, -27, 10, 12, 2);
    ctx.fillStyle = '#e8ecf6';
    ctx.fill();
  }
  ctx.restore();
  ellipse(ctx, 32, 32, 19, 19);
  fillStroke(ctx, '#e8ecf6', '#8a93a6', 2);
  ellipse(ctx, 32, 32, 7, 7);
  ctx.fillStyle = '#6a7390';
  ctx.fill();
}

function iconLock(ctx: Ctx): void {
  ctx.strokeStyle = '#c9cede';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(32, 26, 12, Math.PI, 0);
  ctx.stroke();
  roundRect(ctx, 14, 26, 36, 28, 6);
  fillStroke(ctx, linGrad(ctx, 0, 26, 0, 54, [[0, '#ffd34a'], [1, '#d08a00']]), '#7a4a00', 2.4);
  ellipse(ctx, 32, 38, 4, 4);
  ctx.fillStyle = '#7a4a00';
  ctx.fill();
}

// ------------------------------------------------------------------- kayıt
export const SPRITES: Record<string, SpriteSpec> = {
  // bitkiler
  oak: { w: 140, h: 172, draw: (c) => drawOak(c) },
  apple: { w: 140, h: 172, draw: (c) => drawOak(c, '#47a83a', '#e8352a') },
  cherry: { w: 140, h: 172, draw: (c) => drawOak(c, '#ff9ec4', undefined, true) },
  pine: { w: 120, h: 172, draw: drawPine },
  daisy: { w: 40, h: 52, draw: drawDaisy },
  tulip: { w: 40, h: 58, draw: drawTulip },
  sunflower: { w: 44, h: 80, draw: drawSunflower },
  bluebell: { w: 44, h: 58, draw: drawBluebell },
  mushroom: { w: 44, h: 36, draw: drawMushroom },
  moonlily: { w: 44, h: 52, draw: drawMoonlily },
  crystal: { w: 44, h: 54, draw: drawCrystal },
  sprout: { w: 32, h: 34, oy: 0.85, draw: drawSprout },
  // yapılar
  house: { w: 120, h: 112, draw: (c) => drawHouse(c, '#e0473a', '#fff1dc') },
  house_lit: { w: 120, h: 112, draw: (c) => drawHouseLit(c) },
  cottage: { w: 132, h: 124, draw: (c) => drawHouse(c, '#3a7ae0', '#f6e6c8', true) },
  cottage_lit: { w: 132, h: 124, draw: (c) => drawHouseLit(c, true) },
  windmill: { w: 100, h: 152, draw: drawWindmill },
  windmill_blades: { w: 120, h: 120, ox: 0.5, oy: 0.5, draw: drawWindmillBlades },
  well: { w: 80, h: 70, draw: drawWell },
  fence: { w: 56, h: 32, draw: drawFence },
  rock: { w: 48, h: 32, draw: drawRock },
  lamp: { w: 26, h: 66, draw: drawLamp },
  bench: { w: 52, h: 30, draw: drawBench },
  campfire: { w: 44, h: 32, draw: drawCampfire },
  flame: { w: 32, h: 36, draw: drawFlame },
  // hayvanlar
  sheep: { w: 58, h: 40, draw: drawSheep },
  rabbit: { w: 44, h: 36, draw: drawRabbit },
  duck: { w: 48, h: 30, oy: 0.85, draw: drawDuck },
  squirrel: { w: 40, h: 34, draw: drawSquirrel },
  fox: { w: 52, h: 38, draw: drawFox },
  owl: { w: 36, h: 38, draw: drawOwl },
  villager_a: { w: 24, h: 38, draw: (c) => drawVillager(c, '#4a9eff', '#6b3a1e') },
  villager_b: { w: 24, h: 38, draw: (c) => drawVillager(c, '#ff6b8a', '#2a1a10') },
  villager_c: { w: 24, h: 38, draw: (c) => drawVillager(c, '#6fd04f', '#e0a040') },
  butterfly: { w: 28, h: 22, ox: 0.5, oy: 0.5, draw: drawButterfly },
  // keşifler
  golden_seed: { w: 32, h: 32, ox: 0.5, oy: 0.5, draw: drawGoldenSeed },
  message: { w: 36, h: 28, ox: 0.5, oy: 0.5, draw: drawMessage },
  clover: { w: 28, h: 28, draw: drawClover },
  geode: { w: 32, h: 32, ox: 0.5, oy: 0.5, draw: drawGeode },
  rainbow: { w: 160, h: 84, ox: 0.5, oy: 1, draw: drawRainbow },
  // çevre
  island: { w: 520, h: 320, ox: 0.5, oy: 0.25, draw: drawIsland },
  pond_water: { w: 148, h: 50, ox: 0.5, oy: 0.5, draw: drawPondWater },
  waterfall: { w: 36, h: 64, ox: 0.5, oy: 0, draw: drawWaterfall },
  cloud: { w: 110, h: 60, ox: 0.5, oy: 0.5, draw: (c) => drawCloud(c) },
  cloud_dark: { w: 110, h: 60, ox: 0.5, oy: 0.5, draw: (c) => drawCloud(c, true) },
  sky_day: { w: 16, h: 256, ox: 0.5, oy: 0.5, draw: (c) => drawSky(c, false) },
  sky_night: { w: 16, h: 256, ox: 0.5, oy: 0.5, draw: (c) => drawSky(c, true) },
  cork: { w: 120, h: 78, ox: 0.5, oy: 1, draw: drawCork },
  // efektler
  sparkle: { w: 32, h: 32, ox: 0.5, oy: 0.5, draw: drawSparkle },
  heart: { w: 32, h: 30, ox: 0.5, oy: 0.5, draw: drawHeart },
  raindrop: { w: 5, h: 16, ox: 0.5, oy: 0.5, draw: drawRaindrop },
  shadow: { w: 64, h: 24, ox: 0.5, oy: 0.5, draw: drawShadow },
  glow: { w: 128, h: 128, ox: 0.5, oy: 0.5, draw: drawGlow },
  dot: { w: 8, h: 8, ox: 0.5, oy: 0.5, draw: drawDot },
  orb_star: { w: 40, h: 40, ox: 0.5, oy: 0.5, draw: (c) => drawOrb(c, '#ffc928') },
  orb_drop: { w: 40, h: 40, ox: 0.5, oy: 0.5, draw: (c) => drawOrb(c, '#4cc3f2') },
  // ikonlar
  i_star: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconStar },
  i_drop: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconDrop },
  i_life: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconLife },
  i_sun: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconSun },
  i_moon: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconMoon },
  i_rain: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconRain },
  i_world: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconWorld },
  i_build: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconBuild },
  i_paw: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconPaw },
  i_collection: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconCollection },
  i_quests: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconQuests },
  i_chest: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconChest },
  i_gear: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconGear },
  i_lock: { w: 64, h: 64, ox: 0.5, oy: 0.5, draw: iconLock },
};

/** Doku çözünürlük çarpanı (keskin görüntü için) */
export const TEX_RES = 2;

export function renderSprite(spec: SpriteSpec, res = TEX_RES): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.ceil(spec.w * res);
  c.height = Math.ceil(spec.h * res);
  const ctx = c.getContext('2d')!;
  ctx.scale(res, res);
  spec.draw(ctx);
  return c;
}
