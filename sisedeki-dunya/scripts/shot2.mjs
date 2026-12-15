// Gelişmiş durumdaki bir dünyayı 2x çözünürlükte görüntüler (görsel kontrol)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:5173/';
const night = process.argv[3] === 'night';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript((night) => {
  const now = Date.now();
  const save = {
    version: 1, stars: 420, drops: 60, xp: 700, nextUid: 40, pond: 80, isNight: night, bottle: 'classic', bottlesOwned: ['classic'],
    rainReadyAt: 0, lastRainAt: 0, lastTick: now, stats: { planted: 12 }, speciesSeen: ['oak','daisy','tulip','sheep','apple','sunflower','rabbit','duck','pine','fox','cherry'],
    discoveries: { clover: 1 }, seeds: {}, achievementsClaimed: [], daily: { day: '', quests: [], bonusClaimed: false },
    reward: { lastClaimDay: new Date(now).toISOString().slice(0,10), streak: 3 }, settings: { sound: false, motion: false, lang: 'tr', tutorialDone: true }, createdAt: now,
    plants: [
      { uid: 1, id: 'oak', x: -150, y: -30, growth: 1, hydration: 1, yieldT: 999 },
      { uid: 2, id: 'apple', x: 150, y: -40, growth: 1, hydration: 1, yieldT: 0 },
      { uid: 3, id: 'pine', x: -60, y: -50, growth: 1, hydration: 1, yieldT: 0 },
      { uid: 4, id: 'cherry', x: 40, y: -55, growth: 0.8, hydration: 1, yieldT: 0 },
      { uid: 5, id: 'daisy', x: -110, y: 30, growth: 1, hydration: 1, yieldT: 0 },
      { uid: 6, id: 'tulip', x: -30, y: 40, growth: 1, hydration: 0.1, yieldT: 0 },
      { uid: 7, id: 'sunflower', x: 20, y: 52, growth: 1, hydration: 1, yieldT: 0 },
      { uid: 8, id: 'bluebell', x: -175, y: 18, growth: 1, hydration: 1, yieldT: 0 },
      { uid: 9, id: 'mushroom', x: -80, y: 55, growth: 1, hydration: 1, yieldT: 0 },
    ],
    buildings: [
      { uid: 20, id: 'house', x: -10, y: -15, stored: 3 },
      { uid: 21, id: 'windmill', x: 110, y: -45, stored: 0 },
      { uid: 22, id: 'fence', x: -150, y: 45, stored: 0 },
      { uid: 23, id: 'lamp', x: 50, y: 10, stored: 0 },
      { uid: 24, id: 'well', x: -130, y: 0, stored: 5 },
      { uid: 25, id: 'campfire', x: -50, y: 15, stored: 0 },
    ],
    animals: [
      { uid: 30, id: 'sheep', x: -90, y: 10, happiness: 1 },
      { uid: 31, id: 'rabbit', x: 0, y: 30, happiness: 1 },
      { uid: 32, id: 'duck', x: 90, y: 24, happiness: 1 },
      { uid: 33, id: 'fox', x: -40, y: 40, happiness: 1 },
    ],
  };
  if (!localStorage.getItem('sisedeki-dunya-save')) localStorage.setItem('sisedeki-dunya-save', JSON.stringify(save));
}, night);
await page.goto(url);
await page.waitForTimeout(3000);
await page.screenshot({ path: `screens/rich-${night ? 'night' : 'day'}.png` });
console.log(errs.join('\n') || 'ok');
await browser.close();
