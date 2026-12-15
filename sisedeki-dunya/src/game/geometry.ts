// Ada yüzeyinin geometrisi (ada yerel koordinatları; orijin üst yüzey merkezi).
export const ISLAND = { rx: 232, ry: 74 };
export const PLACE = { rx: ISLAND.rx * 0.88, ry: ISLAND.ry * 0.78 };
export const POND = { x: 92, y: 24, rx: 72, ry: 23 };

export function inEllipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number): boolean {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

export function onIsland(x: number, y: number): boolean {
  return inEllipse(x, y, 0, 0, PLACE.rx, PLACE.ry);
}

export function inPond(x: number, y: number, pad = 0): boolean {
  return inEllipse(x, y, POND.x, POND.y, POND.rx + pad, POND.ry + pad * 0.4);
}

/** Bir noktayı yerleşim alanına (ve isteğe bağlı gölet dışına) çeker */
export function clampToLand(x: number, y: number, avoidPond = true): { x: number; y: number } {
  let px = x;
  let py = y;
  const dx = px / PLACE.rx;
  const dy = py / PLACE.ry;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d > 1) {
    px /= d;
    py /= d;
  }
  if (avoidPond && inPond(px, py, 6)) {
    // gölet merkezinden dışarı it
    const ax = (px - POND.x) / (POND.rx + 8);
    const ay = (py - POND.y) / (POND.ry + 4);
    const l = Math.sqrt(ax * ax + ay * ay) || 1;
    px = POND.x + (ax / l) * (POND.rx + 8);
    py = POND.y + (ay / l) * (POND.ry + 4);
    if (!onIsland(px, py)) {
      px = POND.x - POND.rx - 10;
      py = POND.y;
    }
  }
  return { x: px, y: py };
}

export function clampToPond(x: number, y: number): { x: number; y: number } {
  const dx = (x - POND.x) / (POND.rx * 0.75);
  const dy = (y - POND.y) / (POND.ry * 0.6);
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d <= 1) return { x, y };
  return { x: POND.x + (x - POND.x) / d, y: POND.y + (y - POND.y) / d };
}

export function randomLandPoint(rnd: () => number = Math.random): { x: number; y: number } {
  for (let i = 0; i < 30; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 0.95;
    const x = Math.cos(a) * PLACE.rx * r;
    const y = Math.sin(a) * PLACE.ry * r;
    if (!inPond(x, y, 6)) return { x, y };
  }
  return { x: -60, y: 0 };
}

export function randomPondPoint(rnd: () => number = Math.random): { x: number; y: number } {
  const a = rnd() * Math.PI * 2;
  const r = Math.sqrt(rnd()) * 0.7;
  return { x: POND.x + Math.cos(a) * POND.rx * r, y: POND.y + Math.sin(a) * POND.ry * r * 0.8 };
}
