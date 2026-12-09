// the YouTube thumbnail (16:9): Krampus huge on the right, Nikolaos small, big words left.
SC.kr_cover = () => {
  wall('#1a0c10', 'cv', PT.dots('rgba(255,255,255,0.04)', 3, 40));
  pc(ellipsePts(1380, 520, 760, 680, 0, 30), 'rgba(200,40,40,0.35)', { key: 'cvgl', shadow: false, line: false });
  moon(1780, 140, 60, 'cvmn'); snowfall(40, 'cv');
  kr(1380, 1560, 1.45, { key: 'cvk', aL: 2.6, aR: -0.6 });
  nik(250, 1130, 0.5, { key: 'cvn' });
  cvRaven(560, 980, 1.5, { key: 'cvrv' });
  cvDefer(() => { inkCard('NOEL BABA\'NIN', 470, 230, 110, { rot: -0.03 }); inkCard('KARANLIK', 470, 400, 150, { rot: 0.02 }); inkCard('YOLDAŞI', 470, 580, 150, { rot: -0.02 }); });
};
