// Uçtan uca duman testi: tüm ana akışları tıklar, ekran görüntüsü alır, hataları raporlar.
// Kullanım: node scripts/smoke.mjs [url]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');

const url = process.argv[2] ?? 'http://localhost:5173/';
mkdirSync('screens', { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
const shot = (n) => page.screenshot({ path: `screens/${n}.png` });
const wait = (ms) => page.waitForTimeout(ms);
const click = async (sel) => { await page.locator(sel).first().click(); await wait(350); };
const state = () => page.evaluate(() => {
  const g = window.__game.gs; return { stars: g.data.stars, drops: g.data.drops, plants: g.data.plants.length, animals: g.data.animals.length, buildings: g.data.buildings.length, night: g.data.isNight, pond: Math.round(g.data.pond), rains: g.data.stats.rains ?? 0, tilts: g.data.stats.tilts ?? 0 };
});

await page.goto(url);
await wait(2200);
await shot('01-tutorial');
await click('[data-act="tut"]');
await click('[data-act="tut"]');
await click('[data-act="tutDone"]');
await wait(400);
await shot('02-daily');
await click('#modal [data-act="claimDaily"]');
await wait(600);
await shot('03-main');
console.log('başlangıç', await state());

// eğme: sürükle
const box = { cx: 200, cy: 430 };
await page.mouse.move(box.cx, box.cy);
await page.mouse.down();
for (let i = 0; i <= 10; i++) { await page.mouse.move(box.cx + i * 14, box.cy); await wait(16); }
await wait(500);
await shot('04-tilt');
await page.mouse.up();
await wait(600);
console.log('eğme sonrası', await state());

// sallama: hızlı ileri-geri
await page.mouse.move(box.cx, box.cy);
await page.mouse.down();
for (let k = 0; k < 6; k++) {
  for (let i = 0; i < 5; i++) { await page.mouse.move(box.cx + (k % 2 ? -1 : 1) * i * 22, box.cy); await wait(12); }
}
await page.mouse.up();
await wait(900);
await shot('05-rain');
console.log('sallama sonrası', await state());

// gece
await click('#fabNight');
await wait(1400);
await shot('06-night');
await click('#fabNight');
await wait(1200);

// İnşa paneli ve yerleştirme
await click('#nav-build');
await wait(400);
await shot('07-build');
await click('.item[data-arg="well"]');
await wait(400);
await shot('08-placing');
// adaya dokun (sol taraf)
const pos = await page.evaluate(() => {
  const s = window.__game.game.scene.getScene('world');
  const m = s.islandC.getWorldTransformMatrix();
  const p = { x: 0, y: 0 };
  const v = m.transformPoint(-150, 10, p);
  return { x: v.x / window.__game.game.registry.get('dpr'), y: v.y / window.__game.game.registry.get('dpr') };
});
await page.mouse.click(pos.x, pos.y);
await wait(800);
await shot('09-placed');
console.log('kuyu sonrası', await state());

// Canlılar
await click('#nav-life');
await shot('10-life');
await click('[data-act="sub"][data-arg="animals"]');
await shot('11-animals');
await click('.item[data-arg="rabbit"]');
const pos2 = await page.evaluate(() => {
  const s = window.__game.game.scene.getScene('world');
  const m = s.islandC.getWorldTransformMatrix();
  const v = m.transformPoint(-60, 45, { x: 0, y: 0 });
  return { x: v.x / 2 * 2 / window.__game.game.registry.get('dpr'), y: v.y / window.__game.game.registry.get('dpr') };
});
await page.mouse.click(pos2.x, pos2.y);
await wait(600);
console.log('tavşan sonrası', await state());

for (const tab of ['world', 'collection', 'quests']) {
  await click(`#nav-${tab}`);
  await wait(300);
  await shot(`12-${tab}`);
}
await click('[data-act="sub"][data-arg="achievements"]');
await shot('13-achievements');
await click('[data-act="sub"][data-arg="daily"]');
await click('#panel [data-act="close"]');

// ayarlar
await click('[data-act="settings"]');
await shot('14-settings');
await click('#modal [data-act="modalClose"]');

// uzun bas → inceleme
const pos3 = await page.evaluate(() => {
  const s = window.__game.game.scene.getScene('world');
  const g = window.__game.gs;
  const h = g.data.buildings.find((b) => b.id === 'house');
  const m = s.islandC.getWorldTransformMatrix();
  const v = m.transformPoint(h.x, h.y - 30, { x: 0, y: 0 });
  return { x: v.x / window.__game.game.registry.get('dpr'), y: v.y / window.__game.game.registry.get('dpr') };
});
await page.mouse.move(pos3.x, pos3.y);
await page.mouse.down();
await wait(800);
await page.mouse.up();
await wait(400);
await shot('15-inspect');

// kayıt
const saved = await page.evaluate(() => { window.__game.gs.save(); return !!localStorage.getItem('sisedeki-dunya-save'); });
console.log('kayıt var mı:', saved);
await page.reload();
await wait(2500);
console.log('yeniden yükleme sonrası', await state());
await shot('16-reload');

console.log(errs.length ? 'HATALAR:\n' + errs.join('\n') : 'Hata yok ✓');
await browser.close();
