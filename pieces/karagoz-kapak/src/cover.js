// Cover: the two friends still arguing, the blade already between them, blood-red light.
OY_CAM.kapak = () => [540, 960, 1.0];
OY_SC.kapak = () => {
  gScreen({ pal: gPal('warm', 'red', 0.62), y: 1050, k: 1 });
  gPup(() => gAt(572, 1010, Math.PI + 0.1, 1.6, () => gS(sAxe())), { off: 0.02 });
  gPup(() => kgMan('hacivat', { x: 232, y: 1800, s: 1.42, hd: 0.02, a: [-1.25, -0.75], b: [-0.45, -0.8], pt: 1 }), { ko: 0.92 });
  gPup(() => kgMan('karagoz', { x: 838, y: 1800, s: 1.42, fx: -1, hd: 0.02, w: 0.1, a: [-1.55, -0.6], b: [-0.6, -0.6] }), { ko: 0.92 });
  kgRaven(838, onHat(1.42, 1800), 0.82, { flip: true, look: 0.6, ko: 0.95 });
  oDefer(() => { egText('GÜLDÜRDÜLER', 540, 330, 150, { lw: 32, maxW: 980 }); egText('İDAM EDİLDİLER!', 540, 500, 150, { fill: '#ffd23a', lw: 34, maxW: 980 }); });
};
