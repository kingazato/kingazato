const { chromium } = require('playwright');
(async () => {
  const out = '/tmp/claude-0/s/634226700639/scratchpad/shots/';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(120000); const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
  await page.goto('http://127.0.0.1:4173/?test=1&q=low', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  // Kam ile konuş: oyuncuyu yanına koy, E bas, diyalogu ilerlet
  await page.evaluate(() => { const g = window.__game; g.player.pos.set(3.8, 0, 6); g.player.pos.y = g.player.pos.y; });
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(600);
  await page.screenshot({ path: out + '2-dialog.png' });
  for (let i = 0; i < 5; i++) { await page.keyboard.press('KeyE'); await page.waitForTimeout(250); }
  console.log('q1 status', await page.evaluate(() => window.__game.quests.state.q1.status));
  // Kara Tepeler'e ışınlan
  await page.evaluate(() => {
    const g = window.__game; const e = g.enemies.find(e => e.type === 'abasi');
    g.player.pos.set(e.pos.x - 7, 0, e.pos.z - 7); g.cam.yaw = Math.atan2(7, 7); g.player.facing = g.cam.yaw;
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: out + '3-enemies.png' });
  // Saldırı ve şimşek
  const box = await page.locator('canvas').first().boundingBox();
  for (let i = 0; i < 3; i++) { await page.mouse.click(box.x + 640, box.y + 360); await page.waitForTimeout(350); }
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(550);
  await page.screenshot({ path: out + '4-lightning.png' });
  const st = await page.evaluate(() => { const g = window.__game; return { hp: g.player.hp, xp: g.player.xp, lvl: g.player.level, dmged: g.enemies.filter(e => e.hp < e.maxHp).length, prog: g.quests.state.q1.progress }; });
  console.log('after combat', JSON.stringify(st));
  // Kalan Abasıları öldür -> görev hazır
  await page.evaluate(() => { const g = window.__game; g.enemies.filter(e => e.type === 'abasi' && !e.dead).slice(0, 5).forEach(e => e.takeDamage(9999, 0, 0)); });
  await page.waitForTimeout(500);
  console.log('q1 after kills', await page.evaluate(() => JSON.stringify(window.__game.quests.state.q1)), 'lvl', await page.evaluate(() => window.__game.player.level));
  // Göl
  await page.evaluate(() => { const g = window.__game; const e = g.enemies.find(e => e.type === 'albasti'); g.player.pos.set(e.pos.x + 9, 0, e.pos.z + 3); g.cam.yaw = Math.atan2(-9, -3); g.player.hp = g.player.maxHp; });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: out + '5-lake.png' });
  // Tepegöz
  await page.evaluate(() => { const g = window.__game; const b = g.enemies.find(e => e.def.boss); g.player.pos.set(b.pos.x + 16, 0, b.pos.z + 16); g.cam.yaw = Math.atan2(-1, -1); g.player.hp = g.player.maxHp; g.player.level = 6; g.player.recalc(); g.player.hp = g.player.maxHp; });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: out + '6-boss.png' });
  const b = await page.evaluate(() => { const g = window.__game; const b = g.enemies.find(e => e.def.boss); return { state: b.state, d: b.pos.distanceTo(g.player.pos).toFixed(1), php: g.player.hp }; });
  console.log('boss', JSON.stringify(b));
  // Ölüm ekranı
  await page.evaluate(() => window.__game.player.takeDamage(99999));
  await page.waitForTimeout(800);
  await page.screenshot({ path: out + '7-death.png' });
  await page.click('#btn-respawn');
  await page.waitForTimeout(500);
  console.log('respawned', await page.evaluate(() => { const p = window.__game.player; return `${p.dead} ${p.hp} ${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)}`; }));
  console.log(errs.join('\n') || 'no errors');
  await browser.close();
})();
