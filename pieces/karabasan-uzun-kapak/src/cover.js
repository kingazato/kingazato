// YouTube thumbnail (16:9): a sleeper pinned in bed, the Karabasan on the chest, the other four as eyes in the dark; 3 lines right; raven.
const ERA_BG = ['#1e1a2a'];
function pieceCam() { return null; }
const BRIDGES = [];
function qvCoverSc() {
  qvRoom('cv', { win: [null, 0] });
  const [cx, cy] = qbBed(520, 760, 0.95, 'cvb', { mood: 'wow' });
  qbKara(cx + 10, cy + 10, 1.05, 'cvk', { press: 0.9, grin: 1 }); qbPress(cx, cy + 80, 'cvp');
  qbEyesDark(140, 200, 0.45, 'cve1', 1); qbEyesDark(820, 150, 0.4, 'cve2', 1); qbEyesDark(120, 560, 0.4, 'cve3', 1); qbEyesDark(900, 420, 0.35, 'cve4', 1);
  egLedge(1800, 1016, 'cvld'); raven(1800, 970, 1.1, { key: 'cvrv', flip: true });
  egText('5 YARATIK', 1420, 250, 150, { fill: '#ffd23a', lw: 26, maxW: 920 });
  egText('GÖĞSÜNE', 1420, 440, 160, { fill: '#ffffff', lw: 28, maxW: 920 });
  egText('OTURUYOR!', 1420, 630, 150, { fill: '#ff5a3a', lw: 28, maxW: 920 });
}
