// Ek akış testleri: keşif toplama, hasat, şişe değiştirme, dil, seviye atlama, FPS
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:5173/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 860 }, hasTouch: true, isMobile: true });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.addInitScript(() => {
  const s = JSON.parse(localStorage.getItem('sisedeki-dunya-save') || 'null');
  if (!s) localStorage.setItem('sisedeki-dunya-save', JSON.stringify({ settings: { tutorialDone: true, sound: false, motion: false, lang: 'tr' }, reward: { lastClaimDay: new Date().toISOString().slice(0, 10), streak: 1 } }));
});
await page.goto(url);
await page.waitForTimeout(2200);
const W = (fn, arg) => page.evaluate(fn, arg);
const toScreen = (x, y) => W(([x, y]) => {
  const s = window.__game.game.scene.getScene('world');
  const m = s.islandC.getWorldTransformMatrix();
  const v = m.transformPoint(x, y, { x: 0, y: 0 });
  const d = window.__game.game.registry.get('dpr');
  return { x: v.x / d, y: v.y / d };
}, [x, y]);

// 1) hasat: olgun meşe (başlangıç) → hazır hale getir ve dokun
await W(() => { const p = window.__game.gs.data.plants.find((p) => p.id === 'oak'); p.yieldT = 999; p.growth = 1; });
const oak = await W(() => window.__game.gs.data.plants.find((p) => p.id === 'oak'));
const s0 = await W(() => window.__game.gs.data.stars);
let p = await toScreen(oak.x, oak.y - 40);
await page.mouse.click(p.x, p.y);
await page.waitForTimeout(400);
const s1 = await W(() => window.__game.gs.data.stars);
console.log('hasat:', s1 > s0 ? `BAŞARILI (+${s1 - s0})` : 'BAŞARISIZ');

// 2) sulama: susuz lale
await W(() => { const p = window.__game.gs.data.plants.find((p) => p.id === 'daisy'); p.hydration = 0.1; });
const tulip = await W(() => window.__game.gs.data.plants.find((p) => p.id === 'daisy'));
p = await toScreen(tulip.x, tulip.y - 6);
await page.mouse.click(p.x, p.y);
await page.waitForTimeout(400);
console.log('sulama:', (await W(() => window.__game.gs.data.plants.find((p) => p.id === 'daisy').hydration)) === 1 ? 'BAŞARILI' : 'BAŞARISIZ');

// 3) hayvan sevme
const pet0 = await W(() => window.__game.gs.data.stats.petted ?? 0);
const sheep = await W(() => { const s = window.__game.game.scene.getScene('world'); const v = [...s.views.values()].find((v) => v.kind === 'animal'); return { x: v.x, y: v.y }; });
p = await toScreen(sheep.x, sheep.y - 10);
await page.mouse.click(p.x, p.y);
await page.waitForTimeout(300);
console.log('sevme:', (await W(() => window.__game.gs.data.stats.petted ?? 0)) > pet0 ? 'BAŞARILI' : 'BAŞARISIZ');

// 4) keşif: altın tohum oluştur ve topla
await W(() => window.__game.game.scene.getScene('world').spawnDiscovery('golden_seed'));
await page.waitForTimeout(700);
const dpos = await W(() => { const s = window.__game.game.scene.getScene('world'); const o = s.discovery.obj; const v = o.getWorldTransformMatrix().transformPoint(0, 0, { x: 0, y: 0 }); const d = window.__game.game.registry.get('dpr'); return { x: v.x / d, y: v.y / d }; });
await page.screenshot({ path: 'screens/20-discovery.png' });
await page.mouse.click(dpos.x, dpos.y);
await page.waitForTimeout(500);
console.log('keşif:', (await W(() => window.__game.gs.data.seeds.crystal)) === 1 ? 'BAŞARILI (kristal tohum)' : 'BAŞARISIZ');

// 5) gece keşfi: kayan yıldız
await W(() => window.__game.gs.setNight(true));
await W(() => window.__game.game.scene.getScene('world').spawnDiscovery('shooting_star'));
await page.waitForTimeout(600);
const sp = await W(() => { const s = window.__game.game.scene.getScene('world'); const v = s.discovery.obj.getWorldTransformMatrix().transformPoint(0, 0, { x: 0, y: 0 }); const d = window.__game.game.registry.get('dpr'); return { x: v.x / d, y: v.y / d }; });
await page.mouse.click(sp.x, sp.y);
await page.waitForTimeout(400);
console.log('kayan yıldız:', (await W(() => window.__game.gs.data.discoveries.shooting_star)) === 1 ? 'BAŞARILI' : 'BAŞARISIZ');
await W(() => window.__game.gs.setNight(false));

// 6) seviye atlama penceresi
await W(() => { window.__game.gs.data.xp = 75; window.__game.gs.track('built'); });
await W(() => window.__game.gs.placeItem('rock', -60, 50));
await page.waitForTimeout(500);
await page.screenshot({ path: 'screens/21-levelup.png' });
console.log('seviye:', await W(() => window.__game.gs.level), 'modal açık:', await W(() => document.getElementById('modal').classList.contains('on')));
await page.locator('#modal [data-act="modalClose"]').click();

// 7) şişe satın al: küre
await W(() => { window.__game.gs.data.stars = 500; window.__game.gs.bus.emit('change'); });
await page.locator('#nav-collection').click();
await page.waitForTimeout(300);
await page.locator('.item[data-arg="globe"]').click();
await page.waitForTimeout(900);
await page.locator('#panel [data-act="close"]').click();
await page.waitForTimeout(500);
await page.screenshot({ path: 'screens/22-globe.png' });
console.log('şişe:', await W(() => window.__game.gs.data.bottle));

// 8) Kristal çiçek dik (canlılar sekmesinde görünmeli)
await page.locator('#nav-life').click();
await page.waitForTimeout(300);
const hasCrystal = await page.locator('.item[data-arg="crystal"]').count();
console.log('kristal çiçek mağazada:', hasCrystal ? 'EVET' : 'HAYIR');
await page.locator('.item[data-arg="crystal"]').click();
await page.waitForTimeout(700);
p = await toScreen(-100, 45);
await page.mouse.click(p.x, p.y);
await page.waitForTimeout(400);
console.log('kristal dikildi:', (await W(() => window.__game.gs.data.plants.some((p) => p.id === 'crystal'))) ? 'BAŞARILI' : 'BAŞARISIZ');

// 9) dil: İngilizce
await page.locator('[data-act="settings"]').click();
await page.locator('[data-arg="lang:en"]').click();
await page.waitForTimeout(300);
console.log('dil:', await page.locator('#nav-build span').textContent());
await page.locator('#modal [data-act="modalClose"]').click();
await page.locator('[data-act="settings"]').click();
await page.locator('[data-arg="lang:tr"]').click();
await page.locator('#modal [data-act="modalClose"]').click();

// 10) FPS
const fps = await W(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); }; requestAnimationFrame(f); }));
console.log('FPS (headless, yazılım GL):', fps);
console.log(errs.length ? 'HATALAR:\n' + errs.join('\n') : 'Hata yok ✓');
await browser.close();
