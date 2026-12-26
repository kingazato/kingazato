// Cover: he is in the air over the city, wings far outside the frame; the sultan's hand already points him away.
OY_CAM.kapak = () => [540, 960, 1.0];
OY_SC.kapak = () => {
  mSky('gold'); rays(620, 1000, 0.3); mAt(860, 800, 0, 0.8, () => mS(mCloud('kk'))); mAt(0, 1560, 0, 1, () => mS(hzCity('kp', [0.66]))); mAt(150, 2010, 0, 1.0, () => mS(hzTower()));
  mOver(() => { hzFly({ x: 600, y: 1130, s: 1.56, r: -0.16, fl: -0.75, e: 'fear', hd: -1.05 }); hzRaven(880, 1545, 0.86, { flip: true, fly: 1, ph: -8.62 }); });
  oDefer(() => { egText('UÇTU…', 540, 300, 190, { lw: 34, maxW: 900 }); egText('SÜRGÜN EDİLDİ!', 540, 480, 150, { fill: '#ff4a2e', lw: 34, maxW: 920 }); });
};
