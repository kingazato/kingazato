// YouTube thumbnail (16:9): the scared fisherman's big face on the left, the creature rising on the right, 2 short lines, REC 1997, the raven.
const ERA_BG = ['#e89a6a'];
function pieceCam() { return null; }
const BRIDGES = [];
function vlCoverSc() {
  vlSky('cv', 'dusk'); vlMounts('cv', 640); vlLake('cv', 640, VC.lakeD, 20);
  vgHumps(1620, 820, 0.8, 'cvh'); vgMonster(1380, 420, 1.05, { key: 'cvm', jaw: 0.75, base: [1520, 860] });
  kcMan(430, 560, 1.25, { key: 'cvf', mood: 'wow' });
  egLedge(1780, 1016, 'cvld'); raven(1780, 970, 1.2, { key: 'cvrv', flip: true });
  egText('GÖLDE', 900, 150, 150, { fill: '#ffd23a', lw: 26 });
  egText('BİR ŞEY VAR', 900, 300, 130, { fill: '#ffffff', lw: 24 });
  ctx.save(); ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.arc(80, 70, 22, 0, TAU); ctx.fill(); ctx.restore();
  egText('REC 1997', 220, 72, 52, { lw: 10 });
}
