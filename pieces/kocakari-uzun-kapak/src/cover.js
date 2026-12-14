// YouTube thumbnail (16:9): the woman who looked back turning white on the left, a burning city; Medusa's glow; the stone old woman; 3 lines on the right; the raven.
const ERA_BG = ['#161a26'];
function pieceCam() { return null; }
const BRIDGES = [];
function klCoverSc() {
  klSky('cv', '#4a2222', true); klHills('cvh', 720, '#2a1a18'); klCity('cvc', 60, 900, 760, true); klGround('cv', '#4a3a30', 800); klFireRain('cvr', 12);
  klWoman(470, 450, 1.25, 'cvw', { flip: true, salt: 0.75, arms: [1.6, 1.4] });
  pc(ellipsePts(470, 600, 330, 470, 0, 26), 'rgba(255,255,255,0.08)', { key: 'cvgl', shadow: false, line: false });
  for (let i = 0; i < 8; i++) psparkle(360 + (i % 4) * 75, 380 + Math.floor(i / 4) * 260, 18, '#ffffff');
  egLedge(1800, 1016, 'cvld'); raven(1800, 970, 1.1, { key: 'cvrv', flip: true });
  egText('ARKANA', 1340, 250, 150, { fill: '#ffffff', lw: 26, maxW: 980 });
  egText('BAKARSAN', 1340, 430, 150, { fill: '#ffffff', lw: 26, maxW: 980 });
  egText('TAŞ OLURSUN!', 1340, 630, 130, { fill: '#ffd23a', lw: 26, maxW: 1000 });
}
