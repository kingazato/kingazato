// Hızlı görsel kontrol: node scripts/shot.mjs [url] [out]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:5173/';
const out = process.argv[3] ?? 'screens/shot.png';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await page.goto(url);
await page.waitForTimeout(2500);
await page.screenshot({ path: out });
console.log(errs.join('\n') || 'no errors');
await browser.close();
