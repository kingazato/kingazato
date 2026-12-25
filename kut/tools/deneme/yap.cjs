// node yap.cjs <tek dosyalık oyun.html> <çıktı.html>: oyunun kopyasına deneme betiğini koyar
const fs = require('fs'), path = require('path'); const [,, giris, cikis] = process.argv;
const js = fs.readFileSync(path.join(__dirname, 'deneme.js'), 'utf8'); let h = fs.readFileSync(giris, 'utf8');
if (h.split('</head>').length !== 2 && !h.includes('</head>')) throw new Error('</head> yok');
h = h.replace('</head>', () => `<script>${js}</script>\n</head>`).replace(/<title>[^<]*<\/title>/, '<title>Kut · Evrim Denemesi</title>');
fs.writeFileSync(cikis, h); console.log(cikis, (fs.statSync(cikis).size / 1e6).toFixed(1) + ' MB');
