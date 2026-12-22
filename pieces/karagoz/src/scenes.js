const cu = TIMELINE.cues; const OY_SC = {}, OY_CAM = {};
for (const [, n] of OY_SHOTS) { OY_CAM[n] = () => [540, 960, 1]; OY_SC[n] = () => { gScreen(); }; }
OY_SC.hook = () => { gScreen(); gPup(() => kgMan('hacivat', { x: 270, y: 1350, s: 1.35, a: [-0.9, -1.0], pt: 1 })); gPup(() => kgMan('karagoz', { x: 800, y: 1350, s: 1.35, fx: -1, a: [-1.6, -0.6], w: 0.2, b: [-0.5, -0.4] })); kgRaven(540, 420, 1); };
OY_SC.build = () => { gScreen(); gPup(() => kgMan('sultan', { x: 270, y: 900, s: 1.1, a: [-1.3, -0.2], pt: 1 })); gPup(() => kgMan('seyh', { x: 760, y: 900, s: 1.1, fx: -1, a: [-0.9, -0.8] })); gPup(() => kgMan('selim', { x: 270, y: 1780, s: 1.1, a: [-0.5, -1] })); [0, 1, 2].forEach((k) => gPup(() => kgMan('isci', { x: 560 + k * 200, y: 1780, s: 0.8, a: [-0.5, -1.4] }, k), { off: k * 0.3 })); };
OY_SC.raven = () => { gScreen({ pal: GPAL.blue }); kgRaven(500, 1300, 2.6, { talk: 0.8 }); kgRaven(500, 600, 1.4, { fly: 1, flip: 1 }); };
