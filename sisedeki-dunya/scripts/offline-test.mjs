// PWA testi: manifest + servis çalışanı + çevrimdışı açılış
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:4173/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 400, height: 860 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.goto(url);
const manifest = await page.evaluate(async () => {
  const l = document.querySelector('link[rel=manifest]');
  if (!l) return null;
  return (await fetch(l.href)).json();
});
console.log('manifest:', manifest?.name, manifest?.display, manifest?.icons?.length, 'ikon');
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForTimeout(2500);
console.log('SW aktif:', await page.evaluate(() => !!navigator.serviceWorker.controller || !!navigator.serviceWorker.ready));
await ctx.setOffline(true);
await page.reload();
await page.waitForTimeout(3000);
const ok = await page.evaluate(() => !!window.__game && document.querySelectorAll('canvas').length > 0);
console.log('çevrimdışı açılış:', ok ? 'BAŞARILI ✓' : 'BAŞARISIZ ✗');
await page.screenshot({ path: 'screens/offline.png' });
console.log(errs.length ? 'HATALAR: ' + errs.join('\n') : 'Hata yok ✓');
await browser.close();
