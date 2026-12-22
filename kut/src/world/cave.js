import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt, under, MOUTHS } from './Terrain.js';
import { mulberry32, valueNoise, fbm } from '../util/noise.js';
import { clamp, smoothstep, lerp } from '../util/math.js';
import { rockGeo, rockMaterial, rockLight, mat4, flameField } from './rock.js';

/**
 * Tepegöz ininden Bölüm II'ye çıkan gerçek mağara (Adım 32).
 *
 * Mağara tek ve katı bir parçadır; iki ağzı vardır: A (inin arkası) ve B (Üç Damga yakınındaki kaya tepesi).
 * İki ağız haritada 250 m uzaktadır. Oyuncu göl salonunun ortasına, iki ağzın da görünmediği yere varınca
 * mağara, oyuncu ve kamera birlikte aynı dönüşümle öbür ağza taşınır: ekranda hiçbir şey değişmez, yükleme
 * ya da kararma olmaz ve yol iki yönde de yürünür.
 *
 * Işık: meşale ve gün ışığı köşelere hazır işlenir (ek ışık kaynağı ve yeniden derleme yok); yalnız inin var
 * olan nokta ışığı en yakın meşaleye taşınır.
 */
const { sin, cos, abs, PI, hypot, max, min, sign } = Math;
const DS = 0.7, M = 34, K = 16;
const PTS = [[0, 0, -1.4], [0, 0, 0], [0, -0.5, 5], [0, -2.6, 12], [-1.6, -4.7, 18.5], [-7, -6.3, 25], [-15, -7.1, 29], [-27, -7.5, 31], [-36, -7.6, 31.4],
  [-45, -7.5, 31], [-57, -7.1, 29], [-65, -6.3, 25], [-70.4, -4.7, 18.5], [-72, -2.6, 12], [-72, -0.5, 5], [-72, 0, 0], [-72, 0, -1.4]];
const LEAD = 1.4; // ağız düzleminden dışarı taşan zemin payı

export class Cave {
  constructor(world) {
    this.world = world;
    const curve = new THREE.CatmullRomCurve3(PTS.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const full = curve.getLength(), n = this.n = Math.round(full / DS);
    this.L = full - LEAD * 2; // u: 0 (A ağzı) .. L (B ağzı)
    this.S = [];
    const p = new THREE.Vector3(), t = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      curve.getPointAt(i / n, p); curve.getTangentAt(i / n, t);
      const l = hypot(t.x, t.z), u = (i / n) * full - LEAD;
      const S = { x: p.x, y: p.y, z: p.z, tx: t.x / l, tz: t.z / l, u };
      S.hall = smoothstep(18.5, 9, abs(u - this.L / 2)); // göl salonu
      S.room = smoothstep(5.5, 1.5, abs(u - this.L * 0.785)); // damga odası
      const e = min(u, this.L - u), nz = valueNoise(u * 0.23 + 9, 3.3, 71) - 0.5;
      S.w = 2.75 + (e > 4 ? nz * 1.1 : 0) + S.hall * 10.4 + S.room * 2.6;
      S.h = 4.35 + (e > 4 ? 0.7 + nz * 0.9 : 0) + S.hall * 9.6 + S.room * 2.1;
      this.S.push(S);
    }
    this.mid = this.S[Math.round(n / 2)];
    this.water = this.mid.y - 0.42;
    this.side = 'a'; this.on = false; this.deep = false; this.k = 0;
    this.pillars = [];
    this.torches = [];
    // Yerleşimler: mağara ağzı bulunduğu yerin zeminine oturur
    const frame = (m, lx, lz, dx, dz) => { // (lx,lz): ağzın yerel yeri, (dx,dz): içeri bakan yerel yön
      const a = Math.atan2(m.dx, m.dz) - Math.atan2(dx, dz), c = cos(a), s = sin(a);
      return { a, c, s, x: m.x - (lx * c + lz * s), z: m.z - (-lx * s + lz * c), y: heightAt(m.x, m.z) + 0.03, m };
    };
    this.at = { a: frame(MOUTHS[0], 0, 0, 0, 1), b: frame(MOUTHS[1], -72, 0, 0, 1) };
    this.F = this.at.a;
  }

  // ------------------------------------------------------------- ölçü
  toLocal(x, z, F = this.F) { const dx = x - F.x, dz = z - F.z; return [dx * F.c - dz * F.s, dx * F.s + dz * F.c]; }
  toWorld(x, z, F = this.F) { return [F.x + x * F.c + z * F.s, F.z - x * F.s + z * F.c]; }

  /** Dünya noktasının mağara eksenindeki yeri: u (boyunca), s (yana), w, h, y (eksen zemini). */
  locate(x, z, F = this.F) {
    const [lx, lz] = this.toLocal(x, z, F), S = this.S, d2 = (i) => (S[i].x - lx) ** 2 + (S[i].z - lz) ** 2;
    let b = 0, bd = 1e9;
    for (let i = 0; i < S.length; i += 6) { const d = d2(i); if (d < bd) { bd = d; b = i; } }
    for (let i = max(0, b - 6), e = min(S.length - 1, b + 6); i <= e; i++) { const d = d2(i); if (d < bd) { bd = d; b = i; } }
    const q = S[b], f = (lx - q.x) * q.tx + (lz - q.z) * q.tz, o = S[clamp(b + (f > 0 ? 1 : -1), 0, S.length - 1)], k = clamp(abs(f) / DS, 0, 1);
    return { i: b, u: q.u + f, s: (lx - q.x) * q.tz - (lz - q.z) * q.tx, w: lerp(q.w, o.w, k), h: lerp(q.h, o.h, k), y: lerp(q.y, o.y, k), hall: lerp(q.hall, o.hall, k) };
  }
  /** Yerel zemin yüksekliği: hafif engebe, duvar dibinde yükselme, salonun bir yanında göl çukuru ve adacık. */
  floorY(q) {
    const { u, s, w, hall, y } = q, e = min(u, this.L - u);
    let h = y + (valueNoise(u * 0.8 + 5, s * 0.8 + 7, 31) - 0.5) * 0.2 * smoothstep(1, 5, e) + 0.5 * min(1.12, abs(s) / w) ** 7 * smoothstep(0.5, 4, e);
    h += 0.2 * smoothstep(3.6, 0.6, e); // ağızda arazinin kenarını örter
    if (hall > 0) {
      const g = smoothstep(2.6, 6.2, s) * smoothstep(0.55, 1, hall) * smoothstep(12.9, 11.4, s);
      h -= 2.3 * g;
      const r = hypot(u - this.L / 2, s - 8.1);
      if (r < 3.4) h = max(h, this.water + 0.62 - 0.95 * smoothstep(0.9, 3.2, r) ** 1 - 0.1 * sin(u * 3 + s * 2));
    }
    return h;
  }
  /** Yürünebilen yan sınırlar (salonda göl kıyısı). */
  span(q, r) { const g = smoothstep(0.55, 0.9, q.hall); return [-(q.w - 0.25 - r), min(q.w - 0.25 - r, lerp(99, 3.9 - r * 0.4, g))]; }
  ceil(q) { return q.y + q.h * max(0, 1 - min(1, abs(q.s) / q.w) ** 2.67) ** 0.42; }

  /** Mağaranın içindeyse o noktanın dünya zemin yüksekliği, değilse null (Terrain.heightAt kullanır). */
  floorAt(x, z) {
    const F = this.F, B = this.box; if (x < B[0] || x > B[1] || z < B[2] || z > B[3]) return null;
    const q = this.locate(x, z);
    if (q.u < -0.9 || q.u > this.L + 0.9 || abs(q.s) > q.w + 1.2) return null;
    if (!this.deep && this.inward(q) > 26) return null; // üstteki bozkırda gezenler mağara zeminine düşmesin
    return F.y + this.floorY(q);
  }
  /** Kullanılan ağızdan içeri uzaklık (dışarıda eksi). */
  inward(q) { return this.side === 'a' ? q.u : this.L - q.u; }
  holds(x, z, pad = 1.2) { const q = this.locate(x, z); return q.u > 0 && q.u < this.L && abs(q.s) < q.w + pad ? q : null; }

  /** Oyuncu hareketi: eksene göre yana sınırlanır; ağızdan çıkınca normal dünya kuralları geçerlidir. */
  move(pos, dx, dz, r) {
    let q = this.locate(pos.x + dx, pos.z + dz);
    if (this.inward(q) < 0.2) return false; // ağzın dışı: bozkırın kuralları
    pos.x += dx; pos.z += dz;
    for (const c of this.pillars) {
      const [px, pz] = this.toWorld(c.x, c.z), ex = pos.x - px, ez = pos.z - pz, d = hypot(ex, ez), R = c.r + r;
      if (d < R && d > 1e-4) { pos.x = px + (ex / d) * R; pos.z = pz + (ez / d) * R; q = null; }
    }
    q ||= this.locate(pos.x, pos.z);
    const [a, b] = this.span(q, r), s = clamp(q.s, a, max(a, b));
    if (s !== q.s) this.shift(pos, q, s - q.s);
    pos.y = heightAt(pos.x, pos.z);
    return true;
  }
  shift(pos, q, d) { const S = this.S[q.i], F = this.F, lx = S.tz * d, lz = -S.tx * d; pos.x += lx * F.c + lz * F.s; pos.z += -lx * F.s + lz * F.c; }

  /** Kamera: hedeften geriye giden çizgide duvar, tavan ya da zemine kadarki güvenli uzaklık. */
  clearance(T, sy, cy, cp, sp, maxD) {
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      const t = (i / steps) * maxD, x = T.x - sy * cp * t, y = T.y + sp * t - this.F.y, z = T.z - cy * cp * t, q = this.locate(x, z);
      if (this.inward(q) < 0.3) { if (y + this.F.y < heightAt(x, z) + 0.45) return max(1.1, t - maxD / steps); continue; }
      if (abs(q.s) > q.w - 0.5 || y > this.ceil(q) - 0.45 || y < this.floorY(q) + 0.35) return max(0.9, t - maxD / steps);
    }
    return maxD;
  }

  // ------------------------------------------------------------- yapım
  build() {
    if (this.group) return;
    const S = this.S, L = this.L, G = this.group = new THREE.Group(), rnd = mulberry32(3307);
    G.name = 'Magara';
    // Meşaleler: duvarda ve salonda mangallar
    const mid = L / 2, torch = (u, sd, up = 2.25, pow = 1) => { const q = this.sample(u), w = q.w - 0.42, s = sd * w; this.torches.push({ ...this.pt(q, s, 0), s, u, up, pow, floor: up < 1.5 }); };
    for (const [u, sd] of [[6.5, -1], [13, 1], [20.5, -1], [27, 1], [33.5, -1], [L - 33.5, -1], [L - 26, 1], [L - 20, -1], [L - 13, 1], [L - 6.5, -1]]) torch(u, sd);
    for (const [u, s] of [[mid - 10, -4.6], [mid + 9, -4.8], [mid - 4.6, 2.9], [mid + 5, 2.9]]) { const q = this.sample(u); this.torches.push({ ...this.pt(q, s, 0), s, u, up: 1.05, pow: 1.5, floor: true }); }
    for (const t of this.torches) { const q = this.sample(t.u); q.s = t.s; t.y = this.floorY(q); t.fy = t.y + t.up + 0.18; }
    for (const t of this.torches) if (t.floor) this.pillars.push({ x: t.x, z: t.z, r: 0.42 });
    this.shaft = { ...this.pt(this.sample(mid), 8.1, 0) };

    const secs = this.secs = [0, 1, 2].map(() => { const g = new THREE.Group(); G.add(g); return g; });
    const lip = S.findIndex((q) => q.u > 0.5), cut = [0, S.findIndex((q) => q.u > 35), S.findIndex((q) => q.u > L - 35), this.n]; // duvar ağız kayalarının içinden başlar, zemin dışarı taşar
    const wall = this.wallMat = rockMaterial({ kind: 'magara', scale: 3.4, wet: 0.75, bake: true, bump: 1.25, roughness: 0.86, color: '#c9bfb4' });
    this.paint(wall);
    const floor = this.floorMat = rockMaterial({ kind: 'zemin', scale: 3.1, wet: 1, bake: true, bump: 0.9, roughness: 0.8, color: '#b9ada0' });
    this.glints(floor);
    for (let k = 0; k < 3; k++) {
      const a = new THREE.Mesh(this.archGeo(k ? cut[k] : lip, k === 2 ? this.n - lip : cut[k + 1]), wall), f = new THREE.Mesh(this.floorGeo(cut[k], cut[k + 1]), floor);
      f.receiveShadow = true; secs[k].add(a, f);
    }
    // Sarkıt, dikit, sütun ve moloz: üç bölüme ayrı örneklenir (görüş dışı bölüm çizilmez)
    const spike = (seed, h) => {
      const g = new THREE.CylinderGeometry(0.02, 0.5, 1, 9, 9, true).translate(0, 0.5, 0), p = g.attributes.position;
      g.deleteAttribute('uv');
      const col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), r = hypot(p.getX(i), p.getZ(i)), t = 1 - y;
        const q = (0.05 + 0.95 * t ** 1.9) * 0.5 * (1 + 0.16 * sin(y * 19 + seed) + 0.12 * sin(a * 3 + y * 5 + seed) + 0.07 * sin(a * 5 - y * 11));
        p.setXYZ(i, r ? (p.getX(i) / r) * q + 0.05 * sin(y * 4 + seed) * y : 0, y * h, r ? (p.getZ(i) / r) * q : 0);
        const c = 0.72 + 0.45 * y + 0.12 * sin(y * 19 + seed); col.set([c * 1.05, c, c * 0.93], i * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
    };
    const lists = secs.map(() => ({ a: [], b: [], r: [] }));
    const put = (kind, u, m, x, y, z) => lists[u < 35 ? 0 : u > L - 35 ? 2 : 1][kind].push([m, x, y, z]);
    // Sarkıtlar kümeler hâlinde; salonda uzun
    for (let i = 0; i < 74; i++) {
      const u = 3.5 + rnd() * (L - 7), q = this.sample(u), side = (rnd() * 2 - 1) * 0.86, n = 2 + (rnd() * 4 | 0);
      for (let k = 0; k < n; k++) {
        const uu = clamp(u + (rnd() - 0.5) * 2.6, 3, L - 3), qq = this.sample(uu), s = clamp(side + (rnd() - 0.5) * 0.35, -0.94, 0.94) * qq.w; qq.s = s;
        if (qq.hall > 0.3 && hypot(uu - mid, s - 8.1) < 3.4) continue; // gökyüzü deliği açık kalsın
        const free = this.ceil(qq) - this.floorY(qq), len = min(free - 2.9, (0.35 + rnd() ** 2 * 1.5) * (1 + qq.hall * 2.6));
        if (len < 0.25) continue;
        const o = this.pt(qq, s, 0), y = this.ceil(qq) + 0.55 + qq.hall * 0.7, w = 0.28 + len * 0.13 + rnd() * 0.12;
        put(k % 2 ? 'a' : 'b', uu, mat4(o.x, y, o.z, w * 1.25, len + 0.55 + qq.hall * 0.7, w * 1.25, rnd() * 6, PI), o.x, y - len, o.z);
      }
    }
    // Dikitler: duvar dipleri ve göl kıyısı
    for (let i = 0; i < 96; i++) {
      const u = 4 + rnd() * (L - 8), q = this.sample(u), sd = rnd() < 0.5 ? -1 : 1, s = sd * (q.w - 0.25 - rnd() ** 2 * (0.5 + q.hall * 4)); q.s = s;
      if (q.hall > 0.3 && hypot(u - mid, s - 8.1) < 3) continue;
      const o = this.pt(q, s, 0), y = this.floorY(q), h = 0.3 + rnd() ** 2 * (0.9 + q.hall * 2.4), w = 0.34 + h * 0.2;
      if (this.torches.some((t) => hypot(t.x - o.x, t.z - o.z) < 1)) continue;
      put(i % 2 ? 'a' : 'b', u, mat4(o.x, y - 0.15, o.z, w * 1.5, h + 0.15, w * 1.5, rnd() * 6), o.x, y + h * 0.6, o.z);
      if (h > 1 && q.hall > 0.5 && s < 3) this.pillars.push({ x: o.x, z: o.z, r: w * 0.7 });
    }
    // Yerden tavana birleşmiş sütunlar
    for (const [du, s, w] of [[-12, -8.2, 1.7], [-3, -9.6, 1.9], [7.5, -8.8, 1.6], [13, -5.6, 1.35], [-13.5, 4.6, 1.3], [12.6, 5.6, 1.5]]) {
      const q = this.sample(mid + du); q.s = clamp(s, -q.w + 1, q.w - 1);
      const o = this.pt(q, q.s, 0), y0 = this.floorY(q) - 0.3, y1 = this.ceil(q) + 1.2, h = y1 - y0;
      put('a', q.u, mat4(o.x, y0, o.z, w * 1.9, h * 0.66, w * 1.9, rnd() * 6), o.x, y0 + 2, o.z);
      put('b', q.u, mat4(o.x, y1, o.z, w * 2.3, h * 0.72, w * 2.3, rnd() * 6, PI), o.x, y1 - 3, o.z);
      this.pillars.push({ x: o.x, z: o.z, r: w * 0.72 });
    }
    for (let i = 0; i < 120; i++) {
      const u = 1.5 + rnd() * (L - 3), q = this.sample(u), sd = rnd() < 0.5 ? -1 : 1, s = sd * (q.w - rnd() ** 1.6 * (0.8 + q.hall * 3)); q.s = s;
      const o = this.pt(q, s, 0), y = this.floorY(q), z = 0.12 + rnd() ** 2.4 * (0.55 + q.hall * 0.9);
      put('r', u, mat4(o.x, y + z * 0.15, o.z, z * (0.9 + rnd() * 0.6), z * (0.6 + rnd() * 0.5), z * (0.9 + rnd() * 0.6), rnd() * 6, rnd(), rnd()), o.x, y + z, o.z);
    }
    const geos = { a: spike(1, 1), b: spike(4.2, 1), r: rockGeo(91, { detail: 2 }) };
    lists.forEach((l, k) => { for (const id of ['a', 'b', 'r']) if (l[id].length) {
      const g = new THREE.BufferGeometry(); for (const [n, v] of Object.entries(geos[id].attributes)) g.setAttribute(n, v); g.setIndex(geos[id].index);
      const im = new THREE.InstancedMesh(g, wall, l[id].length), bk = new Float32Array(l[id].length * 4);
      l[id].forEach(([m, x, y, z], i) => { im.setMatrixAt(i, m); bk.set(this.lightAt(x, y, z, null), i * 4); });
      g.setAttribute('bake', new THREE.InstancedBufferAttribute(bk, 4)); im.computeBoundingSphere(); secs[k].add(im);
    } });
    this.buildFixtures(G); this.buildWater(secs[1]); this.buildShafts(G, secs[1]); this.buildBats(secs[1]);
    G.visible = false; G.traverse((o) => { o.frustumCulled = o.isInstancedMesh || o.isMesh ? o.frustumCulled : true; });
    this.world.scene.add(G);
    this.setSide('a');
  }
  sample(u) { const f = clamp((u + LEAD) / DS * (this.n * DS / (this.L + LEAD * 2)), 0, this.n), i = min(this.n - 1, f | 0), k = f - i, a = this.S[i], b = this.S[i + 1], o = { i, u, s: 0 }; for (const n of ['x', 'y', 'z', 'tx', 'tz', 'w', 'h', 'hall']) o[n] = lerp(a[n], b[n], k); return o; }
  pt(q, s) { return { x: q.x + q.tz * s, z: q.z - q.tx * s, y: q.y }; }

  /** Hazır ışık: [r,g,b meşale + gök deliği, a gün ışığı]. */
  lightAt(x, y, z, n) {
    let r = 0, g = 0, b = 0;
    for (const t of this.torches) {
      const dx = t.x - x, dy = t.fy - y, dz = t.z - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + 1e-3;
      if (d > 15) continue;
      const f = n ? 0.3 + 0.7 * max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / d) : 0.62, k = (t.pow * 0.95 * f * smoothstep(13, 4, d)) / (1 + d2 * 0.34);
      r += k; g += k * 0.47; b += k * 0.15;
    }
    const S = this.shaft, h = hypot(x - S.x, z - S.z), up = y - this.water;
    const sk = 1.5 * Math.exp(-h * h * 0.085) * smoothstep(-1.5, 0.5, up) + 0.24 * Math.exp(-h * 0.11) + (up > 8 ? 1.3 * Math.exp(-h * h * 0.1) : 0);
    r += sk * 0.62; g += sk * 0.86; b += sk * 1.05;
    // Ağızlardan sızan gün ışığı (z ekseni boyunca; dönemeçten sonra kesilir)
    const da = hypot(x, z), db = hypot(x + 72, z), dm = min(da, db);
    return [r + 0.012, g + 0.017, b + 0.024, 0.62 * Math.exp(-max(0, dm) / 4.6)];
  }

  archGeo(i0, i1) {
    const p = [], c = [], uv = [], idx = [], W = M + 1;
    for (let i = i0; i <= i1; i++) {
      const q = this.S[i], e = min(q.u, this.L - q.u), amp = (0.25 + 0.75 * smoothstep(0, 4, e)) * (0.75 + q.hall * 1.5);
      for (let j = 0; j <= M; j++) {
        const a = (j / M) * PI, cs = cos(a), sn = sin(a);
        let s = q.w * sign(cs) * abs(cs) ** 0.75, h = q.h * sn ** 0.84;
        const nx = cs, ny = sn, X = q.x + q.tz * s, Z = q.z - q.tx * s, Y = q.y + h;
        // Katmanlı, kırık duvar: iri çıkıntılar + yatay basamak + ince pürüz (hep dışa doğru: kamera ve yol açık kalır)
        const big = fbm(X * 0.33 + Y * 0.21 + 30, Z * 0.33 - Y * 0.27 + 30, 3, 17), rid = 1 - abs(fbm(X * 0.16 + 60, Z * 0.16 + Y * 0.3 + 60, 2, 23) * 2 - 1);
        const ly = Y * 1.15 + big * 1.4, fr = ly - Math.floor(ly), d = amp * (big * 0.95 + rid * 0.55 + (min(1, fr * 5) - fr) * 0.28 - 0.35 + (valueNoise(X * 1.9 + Y + 80, Z * 1.9 - Y + 80, 5) - 0.5) * 0.3);
        const dd = max(0, d);
        s += nx * dd; h += ny * dd;
        if (q.hall > 0.5) { const r = hypot(q.u - this.L / 2, s - 8.1); if (r < 2.7 && h > 5) { h += (2.7 - r) * 3.2;} } // gök deliği bacası
        if (j === 0 || j === M) h = -0.9;
        p.push(q.x + q.tz * s, q.y + h, q.z - q.tx * s);
        const k = clamp(0.62 + big * 0.55 + (fr > 0.75 ? -0.22 : 0.05) - (h < 0.5 ? 0.12 : 0), 0.3, 1.25), warm = valueNoise(X * 0.12 + 11, Z * 0.12 + Y * 0.2, 44);
        c.push(k * lerp(0.92, 1.12, warm), k, k * lerp(1.08, 0.86, warm)); uv.push(q.u, h, sign(cs));
        if (i < i1 && j < M) { const o = (i - i0) * W + j; idx.push(o, o + W, o + 1, o + 1, o + W, o + W + 1); }
      }
    }
    return this.finish(p, c, idx, uv);
  }
  floorGeo(i0, i1) {
    const p = [], c = [], idx = [], W = K + 1;
    for (let i = i0; i <= i1; i++) {
      const q = this.S[i], e = min(q.u, this.L - q.u);
      for (let j = 0; j <= K; j++) {
        const s = (j / K * 2 - 1) * (q.w + 0.7), h = this.floorY({ ...q, s }) - (e < -0.7 ? 0.35 : 0);
        p.push(q.x + q.tz * s, h, q.z - q.tx * s);
        const edge = 0.62 + 0.38 * smoothstep(1.05, 0.7, abs(s) / q.w); c.push(edge, edge * 0.98, edge * 0.95);
        if (i < i1 && j < K) { const o = (i - i0) * W + j; idx.push(o, o + W, o + 1, o + 1, o + W, o + W + 1); }
      }
    }
    return this.finish(p, c, idx);
  }
  finish(p, c, idx, uv) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (uv) g.setAttribute('wall', new THREE.Float32BufferAttribute(uv, 3));
    const N = g.attributes.normal, b = new Float32Array(N.count * 4);
    for (let i = 0; i < N.count; i++) b.set(this.lightAt(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], [N.getX(i), N.getY(i), N.getZ(i)]), i * 4);
    g.setAttribute('bake', new THREE.BufferAttribute(b, 4)); g.computeBoundingSphere();
    return g;
  }

  /** Aşı boyası duvar resimleri: av, geyik, kurt, gök ve Tepegöz. Kabartıyı izlesin diye duvar malzemesine işlenir. */
  paint(m) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const g = cv.getContext('2d'), rnd = mulberry32(12);
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 768); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    const line = (w, ...pts) => { g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) q.length === 4 ? g.quadraticCurveTo(...q) : g.lineTo(...q); g.stroke(); };
    const at = (x, y, k, f) => { g.save(); g.translate(x, y); g.scale(k, abs(k)); f(); g.restore(); };
    const deer = () => { line(13, [-38, -2], [0, -9, 36, -4]); for (const x of [-34, -26, 28, 36]) line(5, [x, 0], [x + 3, 20, x - 3, 40]); line(9, [36, -6], [50, -34]); line(8, [50, -34], [64, -30]); for (const s of [0, 1]) { line(4, [50, -38], [44 - s * 14, -58, 30 - s * 22, -84]); for (let i = 0; i < 4; i++) line(3, [47 - i * 5 - s * 9, -48 - i * 9], [56 - i * 4 - s * 9, -62 - i * 9]); } };
    const wolf = () => { line(12, [-34, 0], [0, -8, 32, -2]); for (const x of [-30, -20, 24, 32]) line(5, [x, 2], [x + (x > 0 ? 8 : -8), 34]); line(9, [32, -4], [48, -18]); line(7, [48, -18], [62, -13]); line(4, [47, -22], [46, -32]); line(5, [-34, -2], [-52, -16, -60, -4]); };
    const horse = () => { line(14, [-34, -2], [0, -9, 32, -4]); for (const x of [-32, -22, 24, 34]) line(5, [x, 2], [x + (x > 0 ? 9 : -7), 38]); line(11, [32, -6], [48, -36]); line(8, [48, -36], [62, -26]); line(5, [-34, -4], [-52, 4, -54, 24]); line(9, [0, -10], [2, -46]); g.beginPath(); g.arc(3, -57, 8, 0, 7); g.fill(); line(4, [2, -38], [30, -42]); line(3, [28, -66], [44, -42, 28, -20]); line(2, [10, -42], [56, -44]); };
    const man = () => { line(9, [0, 0], [0, -42]); g.beginPath(); g.arc(0, -54, 8, 0, 7); g.fill(); line(6, [0, 0], [-12, 34]); line(6, [0, 0], [13, 34]); line(5, [0, -34], [26, -38]); line(3, [24, -66], [42, -38, 24, -10]); line(2, [4, -36], [58, -39]); };
    const sun = () => { g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; line(5, [36 * cos(a), 36 * sin(a)], [50 * cos(a), 50 * sin(a)]); } };
    const runes = (x, y) => { for (let i = 0; i < 9; i++) at(x + i * 34, y, 1, () => { const k = (rnd() * 6) | 0; line(5, [0, -16], [0, 16]); if (k < 2) line(5, [0, -14], [12, -4], [0, 4]); else if (k < 4) { line(5, [-9, -8], [9, 6]); line(5, [9, -14], [0, -4]); } else { line(5, [0, 0], [11, -14]); line(5, [0, 0], [-10, 13]); } }); };
    at(120, 160, 1, deer); at(280, 178, 0.8, deer); at(410, 150, 0.62, deer); at(560, 176, -0.95, wolf); at(690, 160, -0.8, wolf); at(860, 150, -1.05, horse); at(470, 62, 0.8, sun); runes(560, 60);
    // İkinci sıra: tek gözlü dev ve okçu
    at(330, 470, 1, () => { line(34, [0, -20], [0, -120]); line(16, [0, -20], [-26, 24]); line(16, [0, -20], [28, 24]); line(15, [0, -110], [-54, -70, -70, -120]); line(15, [0, -110], [50, -78, 66, -30]); line(17, [-70, -120], [-84, -176]); g.beginPath(); g.arc(0, -156, 28, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, -160, 14, 8, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -160, 5, 0, 7); g.fill(); });
    at(640, 460, -1.1, man); at(760, 466, -1, man); at(870, 458, -1, horse); at(100, 330, 0.75, sun); runes(560, 330);
    // Üçüncü sıra: hayat ağacı, kartal, gök kapısı
    at(500, 740, 1, () => { line(12, [0, 0], [4, -70, 0, -120]); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, y = -40 - i * 13; line(5, [0, y], [s * 34, y - 12, s * (70 - i * 3), y - 46 + i * 3]); g.beginPath(); g.arc(s * (70 - i * 3), y - 50 + i * 3, 6, 0, 7); g.fill(); } });
    at(230, 690, 0.95, deer); at(780, 690, -0.95, deer); at(500, 552, 0.8, () => { line(11, [0, -10], [0, 26]); line(9, [0, 0], [-40, -34, -84, -6]); line(9, [0, 0], [40, -34, 84, -6]); }); runes(30, 560); runes(660, 560);
    const im = g.getImageData(0, 0, 1024, 768); for (let i = 0; i < im.data.length; i += 4) im.data[i] *= 0.62 + rnd() * 0.38; g.putImageData(im, 0, 0);
    const T = new THREE.CanvasTexture(cv), prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); sh.uniforms.kutPaint = { value: T };
      sh.vertexShader = '#ifndef USE_INSTANCING\nattribute vec3 wall;\n#endif\nvarying vec3 vWall;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#ifdef USE_INSTANCING
        vWall = vec3(-99.);
      #else
        vWall = wall;
      #endif
      #include <begin_vertex>`);
      sh.fragmentShader = 'uniform sampler2D kutPaint; varying vec3 vWall;\n' + sh.fragmentShader.replace('float roughnessFactor = clamp(', this.paintCode(this.L) + '\nfloat roughnessFactor = clamp(');
    };
    m.customProgramCacheKey = () => 'kut-magara-duvar';
  }
  paintCode(L) {
    return `for (int i = 0; i < 4; i++) { // resim panoları: başlangıç, yan, sıra
      vec3 pn = i == 0 ? vec3(21.5, 1., 0.) : i == 1 ? vec3(${(L * 0.785 - 4.6).toFixed(1)}, -1., 1.) : i == 2 ? vec3(${(L * 0.785 - 4.6).toFixed(1)}, 1., 2.) : vec3(${(L / 2 - 6).toFixed(1)}, -1., 2.);
      float sc = i == 3 ? 1.55 : 1.; vec2 pg = vec2((vWall.x - pn.x) / (9. * sc), (vWall.y - .75) / (2.25 * sc));
      if (vWall.z * pn.y > 0. && pg.x > 0. && pg.x < 1. && pg.y > 0. && pg.y < 1.) { if (pn.y > 0.) pg.x = 1. - pg.x;
        float ink = textureLod(kutPaint, vec2(pg.x, (2. - pn.z + pg.y) / 3.), 0.).r * (.35 + .9 * smoothstep(.25, .6, rH));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .085, .03), min(.86, ink)); }
    }`;
  }

  /** Islak zeminde en yakın dört meşalenin ve gök deliğinin uzayan yansıması. */
  glints(m) {
    this.near4 = { value: Array.from({ length: 5 }, () => new THREE.Vector4()) };
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); sh.uniforms.kutNear = this.near4;
      sh.fragmentShader = 'uniform vec4 kutNear[5];\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
        { vec3 V = normalize(vRP - cameraPosition), Nw = normalize(mix(vec3(0., 1., 0.), inverseTransformDirection(normal, viewMatrix), .22)), R = reflect(V, Nw); float pud = rW * smoothstep(.75, .25, rH + .15 * rBig);
          for (int i = 0; i < 5; i++) { vec3 d = kutNear[i].xyz - vRP; float t = max(dot(d, R), 0.); vec3 e = d - R * t; e.y *= .28; float q = dot(e, e) / (1. + t * .06);
            outgoingLight += (i < 4 ? vec3(1., .46, .14) : vec3(.55, .8, 1.)) * kutNear[i].w * exp(-q * 5.) * pud * (.25 + 2.2 * pow(1. - max(-V.y, 0.), 4.)); } }
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'kut-magara-zemin';
  }

  /** Duvar meşaleleri ve salonun mangalları: tek demir ağ + tek alev ağı. */
  buildFixtures(G) {
    const parts = [], flames = [], col = (g, c) => { const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3), b = new Float32Array(n * 4); g.deleteAttribute('uv'); for (let i = 0; i < n; i++) { a.set([k.r, k.g, k.b], i * 3); b.set([0.9, 0.42, 0.13, 0], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('bake', new THREE.BufferAttribute(b, 4)); return g.index ? g.toNonIndexed() : g; };
    const lathe = (pts, seg = 12) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg);
    for (const t of this.torches) {
      const q = this.sample(t.u), base = new THREE.Matrix4(), out = t.s > 0 ? -1 : 1, ang = Math.atan2(q.tz * out, -q.tx * out);
      base.makeRotationY(ang).setPosition(t.x, t.y, t.z);
      const add = (g, c) => parts.push(col(g, c).applyMatrix4(base));
      if (t.floor) {
        add(lathe([[0.05, 0.06], [0.2, 0.05], [0.24, 0.16], [0.1, 0.3], [0.09, 0.62], [0.2, 0.74], [0.46, 0.88], [0.52, 1.02], [0.45, 1.0], [0.2, 0.86], [0, 0.84]], 14), '#3a322c');
        for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.03, 0.045, 0.75, 6).rotateX(0.5).translate(0, 0.32, 0.26).rotateY(i * 2.094), '#4a3c30');
        for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 6).rotateZ(1.3).rotateY(i * 1.05).translate(0, 0.99, 0), '#2a1c14');
        flames.push([t.x, t.y + 0.98, t.z, 1.25]);
      } else {
        add(new THREE.CylinderGeometry(0.035, 0.05, 0.95, 7).rotateX(0.32).translate(0, t.up - 0.4, 0.12), '#4d3420');
        add(new THREE.TorusGeometry(0.075, 0.022, 6, 12).rotateX(1.57 + 0.32).translate(0, t.up - 0.42, 0.11), '#5a4632');
        add(new THREE.BoxGeometry(0.09, 0.09, 0.5).translate(0, t.up - 0.42, -0.14), '#40362e');
        add(lathe([[0.03, 0], [0.09, 0.03], [0.14, 0.16], [0.12, 0.2], [0, 0.17]], 10).rotateX(0.32).translate(0, t.up + 0.02, 0.26), '#4a3c30');
        flames.push([t.x + sin(ang) * 0.32, t.y + t.up + 0.2, t.z + cos(ang) * 0.32, 0.78]);
      }
    }
    // Adadaki dikilitaş: gök deliğinin altında damgalı kutlu taş
    const S = this.shaft, y = this.water + 0.4, st = rockGeo(405, { detail: 7, cuts: 14, sx: 0.62, sy: 2.3, sz: 0.36, strata: 0.02, rough: 0.03, soft: 22 }).toNonIndexed(), n = st.attributes.position.count, bk = new Float32Array(n * 4), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { bk.set([0.5, 0.72, 0.9, 0], i * 4); c.set([1.15, 1.12, 1.05], i * 3); }
    st.setAttribute('bake', new THREE.BufferAttribute(bk, 4)); st.setAttribute('color', new THREE.BufferAttribute(c, 3));
    st.translate(S.x, y + 1.55, S.z); parts.push(st);
    const iron = new THREE.Mesh(mergeGeometries(parts.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'bake'].includes(k)) g.deleteAttribute(k); return g; })), rockMaterial({ kind: 'oyma', scale: 0.9, bake: true, bump: 0.7, roughness: 0.7, metalness: 0.15 }));
    G.add(iron);
    this.flames = flameField(flames); G.add(this.flames);
    // Taşın üstünde ışıyan damga
    const bar = (x0, y0, x1, y1, w = 0.05) => { const l = hypot(x1 - x0, y1 - y0); return new THREE.BoxGeometry(w, l, 0.05).rotateZ(-Math.atan2(x1 - x0, y1 - y0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0); };
    const rune = mergeGeometries([bar(0, -0.8, 0, 0.9), bar(0, 0.3, 0.3, 0.75), bar(0, 0.3, -0.3, 0.75), bar(-0.22, -0.5, 0.22, -0.5)]);
    this.rune = new THREE.Mesh(rune, new THREE.MeshBasicMaterial({ color: '#8fe6ff', transparent: true, fog: false }));
    this.rune.position.set(S.x + 0.02, y + 1.75, S.z - 0.35); this.rune.rotation.y = PI; G.add(this.rune);
  }

  buildWater(sec) {
    const q = this.mid, g = new THREE.CircleGeometry(1, 48).rotateX(-PI / 2).scale(16, 1, 6.4);
    this.waterU = { uT: { value: 0 }, uEye: { value: new THREE.Vector3() }, uL: this.localNear = { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, uS: { value: new THREE.Vector3(this.shaft.x, this.water, this.shaft.z) } };
    const m = new THREE.ShaderMaterial({ uniforms: this.waterU, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vP; void main() { vP = (matrix4x4 * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }'.replace('matrix4x4', 'mat4(1.,0.,0.,0., 0.,1.,0.,0., 0.,0.,1.,0., POS)').replace('POS', `${(q.x + q.tz * 8.4).toFixed(3)}, ${this.water.toFixed(3)}, ${(q.z - q.tx * 8.4).toFixed(3)}, 1.`),
      fragmentShader: `varying vec3 vP; uniform float uT; uniform vec3 uEye, uS; uniform vec4 uL[5];
        float h(vec2 p) { vec3 a = fract(p.xyx * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
        float w(vec2 p) { return n(p * 1.3 + uT * .16) * .6 + n(p * 3.1 - uT * .22) * .3 + n(p * 7. + uT * .3) * .1; }
        void main() { vec2 p = vP.xz; float e = .06, a = w(p); vec3 N = normalize(vec3(a - w(p + vec2(e, 0.)), .34, a - w(p + vec2(0., e))));
          for (int i = 0; i < 3; i++) { vec2 c = uS.xz + vec2(sin(float(i) * 2.4) * 4.2, cos(float(i) * 2.4) * 2.6 - 1.); float t = fract(uT * .23 + float(i) * .37), r = length(p - c), k = exp(-pow((r - t * 3.4) * 5., 2.)) * (1. - t) * .5; N.xz += normalize(p - c + 1e-4) * k * sin((r - t * 3.4) * 26.); }
          N = normalize(N); vec3 V = normalize(vP - uEye), R = reflect(V, N); float F = .03 + .97 * pow(1. - max(dot(-V, N), 0.), 4.);
          float sd = length(p - uS.xz); vec3 deep = mix(vec3(.004, .035, .045), vec3(.05, .3, .34), exp(-sd * sd * .06));
          vec3 up = vec3(.012, .02, .026) + vec3(.35, .55, .68) * exp(-length((p + R.xz / max(R.y, .08) * 13.) - uS.xz) * .55);
          vec3 c = mix(deep, up, F);
          for (int i = 0; i < 4; i++) { vec3 d = uL[i].xyz - vP; float t = max(dot(d, R), 0.); vec3 q = d - R * t; q.y *= .3; c += vec3(1., .5, .17) * uL[i].w * 1.6 * exp(-dot(q, q) * 3.) * (.2 + F * 2.); }
          { vec3 d = uS + vec3(0., 1.6, 0.) - vP; float t = max(dot(d, R), 0.); vec3 q = d - R * t; q.y *= .5; c += vec3(.4, .62, .75) * .5 * exp(-dot(q, q) * 1.2) * (.2 + F); }
          gl_FragColor = linearToOutputTexel(vec4(c, mix(.72, .97, F))); }` });
    const w = new THREE.Mesh(g, m); w.position.set(q.x + q.tz * 8.4, this.water, q.z - q.tx * 8.4); w.renderOrder = 2; sec.add(w);
  }

  /** Gök deliğinden ve ağızlardan giren ışık demetleri + ağızdaki gün ışığı perdesi. */
  buildShafts(G, hall) {
    const mat = (o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uK: { value: 1 }, uC: { value: new THREE.Color(o) } },
      vertexShader: 'varying vec2 vQ; varying vec3 vN, vV; void main() { vQ = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vQ; varying vec3 vN, vV; uniform float uT, uK; uniform vec3 uC;
        void main() { float a = vQ.x * 6.2832, st = .5 + .5 * sin(a * 7. + sin(a * 3. + uT * .1) * 2.) * sin(a * 11. - uT * .13), f = pow(abs(dot(normalize(vN), normalize(vV))), 1.7);
          gl_FragColor = linearToOutputTexel(vec4(uC * uK * f * (.35 + .65 * st) * smoothstep(0., .3, vQ.y) * smoothstep(1., .72, vQ.y), 1.)); }` });
    const S = this.shaft, top = this.mid.y + this.mid.h + 5;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3.1, top - this.water, 28, 1, true).translate(0, (top - this.water) / 2, 0), mat('#5f8fa8'));
    cone.position.set(S.x, this.water, S.z); cone.renderOrder = 5; hall.add(cone);
    const lid = new THREE.Mesh(new THREE.CircleGeometry(3.4, 20).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#d9f0ff', fog: false })); lid.position.set(S.x, top - 0.4, S.z); hall.add(lid);
    this.rays = [cone]; this.lid = lid;
    this.veils = [0, 1].map((k) => {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uC: { value: new THREE.Color('#dfe9f2') } },
        vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying vec2 vQ; uniform float uK; uniform vec3 uC; void main() { float r = length(vQ * vec2(1., .9)); vec3 c = mix(vec3(.2, .27, .17), mix(vec3(.74, .84, .92), vec3(.36, .58, .86), smoothstep(-.1, 1., vQ.y)), smoothstep(-.42, -.26, vQ.y + .04 * sin(vQ.x * 9.) + .03 * sin(vQ.x * 23.))); gl_FragColor = linearToOutputTexel(vec4(mix(c, vec3(.9, .92, .9), .35) * uC * (1.1 - .2 * r), uK)); }' }));
      v.position.set(k ? -72 : 0, 2.6, -0.5); v.renderOrder = 3; v.userData.veil = 1; G.add(v);
      const ray = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 3.3, 11, 24, 1, true).rotateX(-PI / 2).translate(0, 2, 5), mat('#b39a72')); ray.position.set(k ? -72 : 0, -0.2, 0); ray.rotation.x = 0.16; ray.renderOrder = 5; G.add(ray); v.userData.ray = ray;
      return v;
    });
  }

  /** Salona ilk girişte havalanan yarasa sürüsü: tek örneklenmiş ağ, kanat çırpma köşe gölgelendiricisinde. */
  buildBats(sec) {
    const g = new THREE.BufferGeometry(), N = 30;
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.16, 0, 0, -0.14, -0.26, 0, -0.02, -0.5, 0, -0.12, 0.26, 0, -0.02, 0.5, 0, -0.12, -0.2, 0, -0.18, 0.2, 0, -0.18], 3)); g.setIndex([0, 1, 2, 2, 1, 6, 2, 6, 3, 0, 4, 1, 4, 7, 1, 4, 5, 7]);
    const u = this.batU = { uT: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
      vertexShader: 'uniform float uT; void main() { float id = instanceMatrix[3].y * 7.; vec3 p = position; p.y += abs(p.x) * sin(uT * 21. + id) * .95; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.); }',
      fragmentShader: 'void main() { gl_FragColor = linearToOutputTexel(vec4(.012, .01, .013, 1.)); }' });
    const im = this.bats = new THREE.InstancedMesh(g, m, N), rnd = mulberry32(66); im.frustumCulled = false; im.visible = false; sec.add(im);
    this.batP = Array.from({ length: N }, () => ({ a: rnd() * 6.28, r: 2 + rnd() * 5, y: rnd() * 3, sp: 0.8 + rnd() * 0.6, d: rnd() * 1.2 })); this.batT = -1; this.O = new THREE.Object3D();
  }

  // ------------------------------------------------------------- yerleşim ve kare
  setSide(side) {
    const F = this.F = this.at[side]; this.side = side;
    this.group.position.set(F.x, F.y, F.z); this.group.rotation.y = F.a; this.group.updateMatrixWorld(true);
    const B = this.box = [1e9, -1e9, 1e9, -1e9];
    for (const q of this.S) { const [x, z] = this.toWorld(q.x, q.z), r = q.w + 2; B[0] = min(B[0], x - r); B[1] = max(B[1], x + r); B[2] = min(B[2], z - r); B[3] = max(B[3], z + r); }
  }
  /** Mağarayı ve içindekileri öbür ağza taşır; dönen işlev noktaları ve açıları taşır. */
  swap() {
    const A = this.F; this.setSide(this.side === 'a' ? 'b' : 'a'); const B = this.F, dA = B.a - A.a, dy = B.y - A.y;
    return { angle: dA, point: (v) => { const [x, z] = this.toLocal(v.x, v.z, A), [X, Z] = this.toWorld(x, z, B); v.x = X; v.z = Z; v.y += dy; return v; } };
  }

  /** cam: kamera konumu, q: oyuncunun yeri (içerideyse), t: saat */
  update(dt, t, cam, focus, q) {
    const G = this.group, F = this.F, day = this.world.daylight ?? 1;
    for (const r of this.rays) r.material.uniforms.uT.value = t;
    this.flames.tick(t); this.waterU.uT.value = t; this.batU.uT.value = t;
    rockLight.flick.value = 0.93 + 0.05 * sin(t * 9.1) + 0.04 * sin(t * 14.3 + 1.7);
    rockLight.day.value.setRGB(0.62, 0.74, 0.9).multiplyScalar(0.12 + 0.88 * day);
    this.lid.material.color.setRGB(0.55, 0.8, 1).multiplyScalar(0.25 + 1.5 * day); this.rays[0].material.uniforms.uK.value = 0.12 + 0.75 * day;
    this.rune.material.opacity = 0.65 + 0.3 * sin(t * 1.7);
    // Kameranın derinliği: ağza yakınken dışarısı görünür, derine inince gün ışığı perdesi kapanır
    const c = this.on ? this.locate(cam.x, cam.z) : null, e = c ? [c.u, this.L - c.u] : [-1, -1];
    this.veils.forEach((v, k) => {
      const d = e[k] < 0 ? 0 : e[k], here = (k === 0) === (this.side === 'a');
      v.material.uniforms.uK.value = this.on ? (here ? smoothstep(6, 13, d) : 1) : 0; v.visible = v.material.uniforms.uK.value > 0.01;
      v.material.uniforms.uC.value.setRGB(0.95, 0.93, 0.86).multiplyScalar(0.05 + 1.0 * day);
      const ray = v.userData.ray; ray.visible = here || this.deep; ray.material.uniforms.uT.value = t; ray.material.uniforms.uK.value = (this.on ? 0.3 : 0.12) * day;
    });
    this.camDepth = min(max(0, e[0]), max(0, e[1]));
    this.secs[1].visible = this.deep; const a = this.side === 'a'; this.secs[0].visible = a || this.deep; this.secs[2].visible = !a || this.deep;
    this.lid.visible = this.deep;
    // En yakın dört meşale: zemin ve su yansıması + gerçek nokta ışığı
    const [lx, lz] = this.toLocal(focus.x, focus.z), near = this.torches.map((o) => [hypot(o.x - lx, o.z - lz), o]).sort((x, y) => x[0] - y[0]);
    for (let i = 0; i < 4; i++) { const o = near[i][1], [x, z] = this.toWorld(o.x, o.z), k = 0.5 * smoothstep(20, 10, near[i][0]); this.near4.value[i].set(x, F.y + o.fy + 0.3, z, k); this.localNear.value[i].set(o.x, o.fy + 0.3, o.z, k); }
    { const [x, z] = this.toWorld(this.shaft.x, this.shaft.z); this.near4.value[4].set(x, F.y + this.water + 5, z, 0.35 * day); }
    const [ex, ez] = this.toLocal(cam.x, cam.z); this.waterU.uEye.value.set(ex, cam.y - F.y, ez);
    const T = near[0][1], [tx, tz] = this.toWorld(T.x, T.z), n1 = near[1][1], [ux, uz] = this.toWorld(n1.x, n1.z), w = clamp(near[0][0] / (near[0][0] + near[1][0] + 1e-3), 0, 0.5);
    this.lamp = { x: lerp(tx, ux, w), y: F.y + lerp(T.fy, n1.fy, w) + 0.5, z: lerp(tz, uz, w), k: smoothstep(17, 4, near[0][0]) };
    this.updateBats(dt, q);
    G.updateMatrixWorld();
  }
  updateBats(dt, q) {
    if (q && this.batT < 0 && !this.batDone && q.hall > 0.35) { this.batT = 0; this.batDone = true; this.bats.visible = true; this.onBats?.(); }
    if (this.batT < 0) return;
    this.batT += dt; const t = this.batT, m = this.mid, O = this.O;
    this.batP.forEach((b, i) => {
      const k = max(0, t - b.d), a = b.a + k * b.sp * 1.7, r = b.r * (0.5 + min(1, k * 0.5)), lift = smoothstep(2.5, 6.5, k);
      O.position.set(lerp(m.x + 3 * cos(b.a), this.shaft.x, lift) + cos(a) * r * (1 - lift * 0.75), m.y + 6 + b.y + 1.1 * sin(a * 2 + i) + lift * (4 + k), lerp(m.z, this.shaft.z, lift) + sin(a) * r * (1 - lift * 0.75));
      O.rotation.set(0.2, -a, 0.25); O.scale.setScalar(k > 0 ? 0.95 : 0); O.updateMatrix(); this.bats.setMatrixAt(i, O.matrix);
    });
    this.bats.instanceMatrix.needsUpdate = true;
    if (t > 9) { this.batT = -1; this.bats.visible = false; }
  }

  /** World.update'ten sonra: güneş, gök ışığı ve sis mağaraya göre kısılır (k: 0 dışarı, 1 derin). */
  light(k) {
    this.k = k; if (k <= 0) return;
    const w = this.world, f = w.scene.fog, L = this.lamp;
    w.sun.intensity *= 1 - k * 0.94; w.sun.color.lerp(this.cool ||= new THREE.Color('#9cc0dd'), k);
    w.hemi.color.lerp(this.sky ||= new THREE.Color('#7d93a8'), k); w.hemi.intensity = lerp(w.hemi.intensity, 1.1, k);
    w.scene.environmentIntensity *= 1 - 0.72 * k;
    f.color.lerp(this.dark ||= new THREE.Color('#0a0f13'), k); f.density = lerp(f.density, 0.021, k);
    w.lairLight.position.set(L.x, L.y, L.z); w.lairLight.intensity = lerp(w.lairLight.intensity, 17 * L.k * rockLight.flick.value, min(1, k * 5)); w.lairLight.distance = lerp(45, 17, k); w.lairLight.color.setRGB(1, 0.36, 0.09);
  }
}

/** Ağızların dışındaki kaya oluşumu: [şekil, yan, derinlik, yükseklik, sx, sy, sz, dönüş]. B'de kendi başına duran tepe. */
export const FORMATION = {
  a: [[1, -4.3, 2.4, 5.2, 2.3, 2.7, 2.2, 0.7], [0, 4.3, 2.6, 5.2, 2.3, 2.7, 2.2, 1.4], [2, -5.5, 3.4, 3.2, 2.5, 5, 2.8, 0.4], [3, 5.6, 3.6, 3.2, 2.5, 5, 2.8, 2.6], [0, -5.6, 0.2, 1.3, 3.4, 5.9, 3.1, 0.3], [1, 5.7, 0.3, 1.5, 3.5, 6.2, 3.2, 1.9], [2, 0.2, 1.3, 7.0, 6.4, 2.4, 3.2, 0.1], [3, -8.2, 2.8, 1.5, 4.2, 6.6, 4, 2.2], [0, 8.4, 3.0, 1.6, 4.1, 6.4, 4.2, 4.1], [2, -3.4, 4.4, 8.8, 5.2, 3.6, 4.4, 1.2], [1, 4.0, 5, 9.2, 5.4, 3.8, 4.6, 2.6], [3, -12.4, 3.2, 1.4, 3.2, 4.4, 3.4, 0.8], [2, 12.6, 3.4, 1.4, 3.4, 4.6, 3.2, 1.5], [1, -5.4, -2.6, 0.4, 1.3, 1.2, 1.2, 0.4], [0, 5.9, -2.8, 0.4, 1.4, 1.1, 1.3, 2.4]],
  b: [[1, -4.3, 2.4, 5.2, 2.3, 2.7, 2.2, 0.7], [0, 4.3, 2.6, 5.2, 2.3, 2.7, 2.2, 1.4], [2, -5.5, 3.4, 3.2, 2.5, 5, 2.8, 0.4], [3, 5.6, 3.6, 3.2, 2.5, 5, 2.8, 2.6], [1, 0.3, 4.2, 7.6, 5.6, 2.4, 3.4, 1], [0, -5.6, 0.2, 1.3, 3.4, 6, 3.3, 0.3], [1, 5.7, 0.3, 1.5, 3.5, 6.3, 3.3, 1.9], [2, 0.2, 1.3, 7.0, 6.4, 2.5, 3.2, 0.1], [3, -8.3, 3.4, 1.4, 4.2, 6.2, 4.4, 2.2], [0, 8.4, 3.8, 1.6, 4.4, 6.8, 4.6, 4.1], [2, -3, 5, 9.2, 5.6, 4, 4.8, 1.2], [1, 3.6, 6.4, 9.8, 5.8, 5.2, 5.2, 2.6], [3, -12, 6.4, 1.6, 3.4, 4.6, 3.8, 0.8], [2, 12.4, 7, 1.8, 3.6, 5, 4, 1.5],
    [1, -10.6, 0.6, 0.6, 1.8, 1.9, 1.7, 0.4], [3, 11.4, 1.4, 0.7, 2.1, 2.3, 2, 2.4], [0, 6.4, -2.6, 0.3, 1.2, 1.1, 1.3, 1], [2, -5.6, -2.4, 0.3, 1.2, 1, 1.1, 3]],
};
