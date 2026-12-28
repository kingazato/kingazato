// node yap.cjs <tek dosyalık oyun.html> <çıktı.html> [deneme|hikaye|toprak|gok]: oyunun kopyasına deneme betiğini koyar
const fs = require('fs'), path = require('path'); const [,, giris, cikis, tur = 'deneme'] = process.argv;
const js = fs.readFileSync(path.join(__dirname, tur + '.js'), 'utf8'); let h = fs.readFileSync(giris, 'utf8');
if (h.split('</head>').length !== 2 && !h.includes('</head>')) throw new Error('</head> yok');
h = h.replace('</head>', () => `<script>${js}</script>\n</head>`).replace(/<title>[^<]*<\/title>/, `<title>Kut · ${{ hikaye: 'Hikâye', toprak: 'Bölge', gok: 'Gök Sofrası' }[tur] || 'Evrim'} Denemesi</title>`);
fs.writeFileSync(cikis, h); console.log(cikis, (fs.statSync(cikis).size / 1e6).toFixed(1) + ' MB');
