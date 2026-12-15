import { describe, expect, it } from 'vitest';
import { GameState, MemoryStorage, SAVE_KEY } from '../src/game/GameState';
import { levelForXp } from '../src/game/config';

function mk(t0 = new Date('2026-12-15T10:00:00').getTime()) {
  let t = t0;
  const st = new MemoryStorage();
  const gs = new GameState(st, () => t);
  return { gs, st, adv: (s: number) => (t += s * 1000), set: (v: number) => (t = v), now: () => t };
}

describe('GameState', () => {
  it('başlangıç dünyası ve kaynaklar', () => {
    const { gs } = mk();
    expect(gs.data.stars).toBe(60);
    expect(gs.data.plants.length).toBeGreaterThan(0);
    expect(gs.data.daily.quests.length).toBe(3);
    expect(gs.level).toBe(1);
  });

  it('çiçek dikmek yıldız harcar ve görev ilerletir', () => {
    const { gs } = mk();
    const r = gs.placeItem('daisy', -100, 40);
    expect(r.ok).toBe(true);
    expect(gs.data.stars).toBe(56);
    expect(gs.stat('plantedFlowers')).toBe(1);
  });

  it('göletin içine ya da adanın dışına dikilemez', () => {
    const { gs } = mk();
    expect(gs.placeItem('daisy', 92, 24).ok).toBe(false);
    expect(gs.placeItem('daisy', 400, 0).ok).toBe(false);
  });

  it('ördek yalnızca gölete konur', () => {
    const { gs } = mk();
    gs.data.xp = 100; // seviye 3
    gs.data.stars = 500;
    expect(gs.placeItem('duck', -100, 40).ok).toBe(false);
    expect(gs.placeItem('duck', 92, 24).ok).toBe(true);
  });

  it('sincap için ağaç gerekir', () => {
    const { gs } = mk();
    gs.data.xp = 200;
    gs.data.stars = 500;
    gs.data.plants = [];
    const r = gs.placeItem('squirrel', -100, 40);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('err.needTree');
  });

  it('sulanan bitki büyür, olgunlaşınca hasat verir', () => {
    const { gs, adv } = mk();
    gs.data.plants = [];
    const r = gs.placeItem('daisy', -100, 40);
    if (!r.ok) throw new Error('yerleşmedi');
    for (let i = 0; i < 40; i++) {
      adv(1);
      gs.tick(1);
    }
    const p = gs.data.plants[0];
    expect(p.growth).toBe(1);
    for (let i = 0; i < 80; i++) gs.tick(1);
    expect(gs.plantReady(p)).toBe(true);
    const before = gs.data.stars;
    expect(gs.harvestPlant(p.uid).ok).toBe(true);
    expect(gs.data.stars).toBeGreaterThan(before);
  });

  it('kuruyan bitki büyümez, sulamak damla harcar', () => {
    const { gs } = mk();
    gs.data.plants = [];
    gs.placeItem('tulip', -100, 40);
    const p = gs.data.plants[0];
    p.hydration = 0;
    gs.tick(20);
    expect(p.growth).toBe(0);
    const drops = gs.data.drops;
    expect(gs.waterPlant(p.uid).ok).toBe(true);
    expect(gs.data.drops).toBe(drops - 1);
    expect(gs.waterPlant(p.uid).ok).toBe(false); // susamamış
  });

  it('yağmur bekleme süresi ve gölet', () => {
    const { gs, adv } = mk();
    gs.data.pond = 10;
    expect(gs.rain().ok).toBe(true);
    expect(gs.data.pond).toBe(50);
    expect(gs.rain().ok).toBe(false);
    adv(31);
    expect(gs.rain().ok).toBe(true);
  });

  it('gölet suyu toplanır', () => {
    const { gs } = mk();
    gs.data.pond = 5;
    expect(gs.collectPond().ok).toBe(false);
    gs.data.pond = 50;
    const d = gs.data.drops;
    expect(gs.collectPond().ok).toBe(true);
    expect(gs.data.drops).toBe(d + 4);
  });

  it('günlük ödül serisi', () => {
    const { gs, adv } = mk();
    const r1 = gs.claimDaily();
    expect(r1.ok && r1.value.day).toBe(1);
    expect(gs.claimDaily().ok).toBe(false);
    adv(86400);
    const r2 = gs.claimDaily();
    expect(r2.ok && r2.value.day).toBe(2);
    adv(86400 * 3);
    const r3 = gs.claimDaily();
    expect(r3.ok && r3.value.day).toBe(1);
  });

  it('görev tamamlanınca ödül alınır, hepsi bitince bonus', () => {
    const { gs } = mk();
    for (const q of gs.data.daily.quests) {
      const def = gs.questDef(q.id);
      gs.track(def.stat, def.target);
      expect(gs.claimQuest(q.id).ok).toBe(true);
    }
    expect(gs.claimBonus().ok).toBe(true);
    expect(gs.claimBonus().ok).toBe(false);
  });

  it('yeni günde yeni görevler gelir', () => {
    const { gs, adv } = mk();
    const day = gs.data.daily.day;
    adv(86400);
    gs.tick(6);
    expect(gs.data.daily.day).not.toBe(day);
  });

  it('kaydet / yükle ve çevrimdışı ilerleme', () => {
    const { gs, st, adv, now } = mk();
    gs.data.plants[1].hydration = 1;
    const g0 = gs.data.plants[1].growth;
    gs.save();
    expect(st.getItem(SAVE_KEY)).toBeTruthy();
    adv(30);
    const gs2 = new GameState(st, now);
    expect(gs2.data.plants[1].growth).toBeGreaterThan(g0);
    expect(gs2.offlineSeconds).toBeCloseTo(30, 0);
  });

  it('bozuk kayıt yeni oyun başlatır', () => {
    const st = new MemoryStorage();
    st.setItem(SAVE_KEY, '{bozuk');
    const gs = new GameState(st);
    expect(gs.data.stars).toBe(60);
  });

  it('seviye atlama ödül verir', () => {
    const { gs } = mk();
    let lv = 0;
    gs.bus.on('levelup', (l: number) => (lv = l));
    const s = gs.data.stars;
    gs.track('built');
    (gs as any).addXp(40);
    expect(lv).toBe(2);
    expect(gs.data.stars).toBe(s + 20);
    expect(levelForXp(80)).toBe(3);
  });

  it('kapasite sınırı', () => {
    const { gs } = mk();
    gs.data.stars = 9999;
    let placed = 0;
    for (let i = 0; i < 40; i++) {
      const x = -180 + (i % 8) * 45;
      const y = -45 + Math.floor(i / 8) * 22;
      if (gs.placeItem('rock', x, y).ok) placed++;
    }
    expect(gs.used).toBeLessThanOrEqual(gs.capacity);
    expect(placed).toBeGreaterThan(0);
  });

  it('şişe satın alma', () => {
    const { gs } = mk();
    expect(gs.buyBottle('globe').ok).toBe(false);
    gs.data.xp = 100;
    gs.data.stars = 200;
    expect(gs.buyBottle('globe').ok).toBe(true);
    expect(gs.data.bottle).toBe('globe');
    expect(gs.buyBottle('crystal').ok).toBe(false);
  });

  it('altın tohum kristal çiçeği açar', () => {
    const { gs } = mk();
    gs.collectDiscovery('golden_seed');
    expect(gs.data.seeds.crystal).toBe(1);
    expect(gs.placeItem('crystal', -100, 40).ok).toBe(true);
    expect(gs.data.seeds.crystal).toBe(0);
  });
});
