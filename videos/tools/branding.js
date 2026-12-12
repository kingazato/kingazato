// Nyx Atlas channel logo (800x800) and banner (2560x1440).
// Usage: node videos/tools/branding.js
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const out = path.join(root, 'videos', 'branding');
const font = 'file://' + path.join(__dirname, 'fonts', 'cinzel-latin-900-normal.woff2');
const map = 'file://' + path.join(root, 'videos', 'heracleion', 'photos', 'nyx-map.png');

const css = `@font-face{font-family:Cinzel;src:url(${font})}
*{margin:0;padding:0;box-sizing:border-box}body{background:transparent}`;

function logo(owl) {
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5, long = i % 2 === 0;
    rays += `<path d="M400 ${long ? 22 : 70} L${long ? 412 : 407} 400 L400 400 L${long ? 388 : 393} 400 Z" fill="#e8b64c" opacity="${long ? 0.22 : 0.12}" transform="rotate(${a} 400 400)"/>`;
  }
  let grid = '';
  for (let r = 120; r <= 360; r += 80) grid += `<circle cx="400" cy="400" r="${r}" fill="none" stroke="#e8b64c" stroke-opacity="0.10" stroke-width="2"/>`;
  return `<!doctype html><style>${css}</style><body>
<svg width="800" height="800" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="bg" cx="50%" cy="42%" r="65%"><stop offset="0" stop-color="#2b3170"/><stop offset="0.6" stop-color="#151938"/><stop offset="1" stop-color="#080a18"/></radialGradient></defs>
<rect width="800" height="800" fill="url(#bg)"/>${grid}${rays}
<circle cx="400" cy="400" r="378" fill="none" stroke="#e8b64c" stroke-width="10"/>
<circle cx="400" cy="400" r="360" fill="none" stroke="#e8b64c" stroke-opacity="0.45" stroke-width="3"/>
<g transform="translate(95 70) scale(1.22)">${owl}</g>
</svg></body>`;
}

function banner(owl) {
  // Safe area (visible on every device): 1546x423 centred -> x 507..2053, y 508..931
  return `<!doctype html><style>${css}
.wrap{position:relative;width:2560px;height:1440px;overflow:hidden;background:#0b0d1c}
.map{position:absolute;inset:0;background:url(${map}) center/cover;filter:saturate(0.9) brightness(0.62)}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse 60% 45% at 50% 50%,rgba(8,10,24,0.80),rgba(8,10,24,0.35) 70%,rgba(8,10,24,0.65))}
.owl{position:absolute;left:600px;top:530px;width:390px;height:390px}
.owl svg{width:100%;height:100%}
.txt{position:absolute;left:1000px;top:575px;width:1050px;white-space:nowrap}
h1{font-family:Cinzel;font-weight:900;font-size:140px;line-height:1;color:#f2c75c;letter-spacing:6px;
 text-shadow:0 6px 0 #6b4a12,0 10px 30px rgba(0,0,0,.8)}
.rule{height:5px;width:1000px;margin:22px 0 20px;background:linear-gradient(90deg,#f2c75c,rgba(242,199,92,0))}
h2{font-family:Inter;font-weight:800;font-size:44px;color:#fff;letter-spacing:3px;text-shadow:0 4px 18px rgba(0,0,0,.9)}
p{font-family:Inter;font-weight:500;font-size:34px;color:#d9d4c4;margin-top:14px;letter-spacing:1px;text-shadow:0 3px 12px rgba(0,0,0,.9)}
</style><body><div class="wrap"><div class="map"></div><div class="shade"></div>
<div class="owl">${owl}</div>
<div class="txt"><h1>NYX ATLAS</h1><div class="rule"></div>
<h2>FORGOTTEN LEGENDS, MAPPED</h2><p>Lost cities &middot; Real legends &middot; True mysteries</p></div>
</div></body>`;
}

async function show(page, html, name) {
  const f = path.join(out, '.' + name + '.html');
  fs.writeFileSync(f, html);
  await page.goto('file://' + f, {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  fs.unlinkSync(f);
}

(async () => {
  fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch();
  const m = await b.newPage();
  await m.goto('file://' + path.join(root, 'mascot', 'index.html'));
  const owlLogo = await m.evaluate(() => mascotSVG('plain', 'happy', 'none', {size: 500, prefix: 'lg', noShadow: true}));
  const owlBanner = await m.evaluate(() => mascotSVG('plain', 'happy', 'none', {size: 500, prefix: 'bn', pose: 'up', noShadow: true}));

  const p = await b.newPage({viewport: {width: 800, height: 800}});
  await show(p, logo(owlLogo), 'logo');
  await p.screenshot({path: path.join(out, 'logo.png')});

  const q = await b.newPage({viewport: {width: 2560, height: 1440}});
  await show(q, banner(owlBanner), 'banner');
  await q.evaluate(() => document.fonts.ready);
  await q.screenshot({path: path.join(out, 'banner.png')});
  await b.close();
  console.log('ok');
})();
