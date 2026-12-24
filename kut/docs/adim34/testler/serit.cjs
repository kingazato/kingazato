// serit.cjs <kapı> <ön ek> <sınıflar>: her saldırının 7 karesi yan yana (satır: saldırı)
const { chromium } = require('playwright'); const fs = require('fs'); const [,, port, pre, list] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 210, height: 210 } }); p.on('pageerror', e => console.log('ERR', e.message));
const L = list.split(','); await p.goto(`http://127.0.0.1:${port}/?test=1&q=low&cls=${L[0]}&lvl=9`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__game?.state === 'play' && window.__game.player.cm, null, { timeout: 60000 });
await p.evaluate(() => { const g = window.__game; g.renderer.r.setAnimationLoop(null); window.__R = g.renderer.render.bind(g.renderer); g.frame0 = g.frame; g.world.setTime?.(0.42); document.getElementById('ui').style.display = 'none'; });
for (const cls of L) { const url = await p.evaluate(async (c) => { const g = window.__game, P = g.player; if (P.cls !== c) { const old = P.cm; P.setClass(c); for (let i = 0; i < 300 && (P.cm === old || !P.cm); i++) await new Promise(r => setTimeout(r, 40)); }
  for (const e of g.enemies) { e.pos.set(200, 0, 200); e.mesh.visible = false; } for (const n of g.npcs) n.mesh.visible = false; g.ui.toast = () => {}; g.ui.move = () => {};
  const W = 210, cv = document.createElement('canvas'), cols = 7; const rows = P.combos.length + 2; cv.width = W * cols; cv.height = W * rows; const x = cv.getContext('2d'); P.pos.set(6, 0, 22); 
  const step = (dt) => { P.sta = P.maxSta; g.time += dt; P.update(dt); g.trails?.update(dt); g.particles.update(dt); g.projectiles.update(dt); };
  const shot = (r, cI, t) => { const a = P.facing + 0.75, d = 4.3; P.mesh.updateMatrixWorld(true); g.camera.position.set(P.pos.x + Math.sin(a) * d, P.pos.y + 1.7, P.pos.z + Math.cos(a) * d); g.camera.fov = 42; g.camera.aspect = 1; g.camera.lookAt(P.pos.x + Math.sin(P.facing) * .4, P.pos.y + 1.1, P.pos.z + Math.cos(P.facing) * .4); g.camera.updateProjectionMatrix(); g.camera.updateMatrixWorld(); window.__R(); x.drawImage(g.renderer.r.domElement, cI * W, r * W, W, W); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(t, cI * W + 4, r * W + 14); };
  g.world.update(0.016, g.time, P.pos, g.camera.position);
  for (let r = 0; r < rows; r++) { P.action = null; P.facing = 0.6; P.pos.set(6, P.pos.y, 22); P.combo = r; P.comboWindow = 1; for (let i = 0; i < 20; i++) step(0.03); P.combo = r < P.combos.length ? r : 0; P.comboWindow = 1;
   if (r === P.combos.length + 1) { P.fight = true; P.fightT = 99; g.input.press('KeyF'); for (let i = 0; i < 7; i++) { step(0.03); g.input.endFrame(); shot(r, i, 'blok'); } g.input.release('KeyF'); step(.03); continue; }
   P.tryStart(r < P.combos.length ? 'attack' : 'heavy', 0.6); const A = P.action, d = A.def, T = [d.hitStart * .4, d.hitStart * .85, d.hitStart + (d.hitEnd - d.hitStart) * .25, d.hitStart + (d.hitEnd - d.hitStart) * .6, d.hitEnd, d.hitEnd + (d.dur - d.hitEnd) * .4, d.dur * .97];
   for (let i = 0; i < T.length; i++) { while (P.action === A && A.t < T[i] - 1e-4) step(Math.min(0.0167, T[i] - A.t)); shot(r, i, (i === 0 ? (d.name || '') + ' ' : '') + T[i].toFixed(2) + (T[i] >= d.hitStart && T[i] <= d.hitEnd ? ' *' : '')); } }
  return cv.toDataURL('image/jpeg', 0.9); }, cls); fs.writeFileSync(`shots/${pre}-${cls}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(cls, 'ok'); }
await b.close(); })().catch(e => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1); });
