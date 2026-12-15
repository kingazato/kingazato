// PWA ikonlarını oyunun kendi çiziminden üretir (dev sunucusu açıkken çalıştırın):
//   npm run dev  →  node scripts/gen-icons.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:5173/';
const seed = readFileSync(new URL('./shot2.mjs', import.meta.url), 'utf8');
void seed;

const browser = await chromium.launch();
async function render(size, pad, out, round) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    const now = Date.now();
    localStorage.setItem('sisedeki-dunya-save', JSON.stringify({
      version: 1, stars: 0, drops: 0, xp: 0, nextUid: 40, pond: 75, isNight: false, bottle: 'classic', bottlesOwned: ['classic'],
      rainReadyAt: 0, lastRainAt: 0, lastTick: now, stats: {}, speciesSeen: [], discoveries: {}, seeds: {}, achievementsClaimed: [],
      daily: { day: '', quests: [], bonusClaimed: false }, reward: { lastClaimDay: new Date(now).toISOString().slice(0, 10), streak: 1 },
      settings: { sound: false, motion: false, lang: 'tr', tutorialDone: true }, createdAt: now,
      plants: [
        { uid: 1, id: 'oak', x: -120, y: -30, growth: 1, hydration: 1, yieldT: 0 },
        { uid: 2, id: 'daisy', x: -60, y: 40, growth: 1, hydration: 1, yieldT: 0 },
        { uid: 3, id: 'tulip', x: 30, y: 50, growth: 1, hydration: 1, yieldT: 0 },
      ],
      buildings: [{ uid: 20, id: 'house', x: -5, y: -10, stored: 0 }, { uid: 21, id: 'windmill', x: 120, y: -40, stored: 0 }],
      animals: [],
    }));
  });
  await page.goto(url);
  await page.waitForTimeout(2200);
  await page.evaluate(([pad, round]) => {
    document.getElementById('ui').style.display = 'none';
    document.querySelectorAll('#bg i').forEach((e) => (e.style.display = 'none'));
    const bg = document.getElementById('bg');
    bg.style.background = 'radial-gradient(circle at 50% 35%, #8a6bff 0%, #4a2fc0 55%, #2a1a70 100%)';
    if (round) bg.style.borderRadius = '22%';
    const s = window.__game.game.scene.getScene('world');
    s.discovery?.obj.destroy();
    s.discovery = null;
    s.nextDiscovery = 1e9;
    window.__game.hub.emit('layout', pad, pad);
  }, [pad, round]);
  await page.waitForTimeout(800);
  await page.screenshot({ path: out, omitBackground: round });
  await page.close();
}
await render(512, 18, 'public/icons/icon-512.png', false);
await render(192, 8, 'public/icons/icon-192.png', false);
await render(512, 70, 'public/icons/maskable-512.png', false);
await render(64, 3, 'public/favicon.png', false);
await browser.close();
console.log('ikonlar üretildi');
