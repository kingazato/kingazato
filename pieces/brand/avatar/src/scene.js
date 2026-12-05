function brandScene() {
  pc(rp(-20, -20, W + 40, H + 40, 0), PAL.mustard, { key: 'aw', shadow: false, tear: 0, pat: PT.stripes('rgba(255,255,255,0.18)', 22, 70, -0.5) });
  pc(ellipsePts(400, 410, 300, 300, 0, 60), PAL.paper, { key: 'ac', pat: PT.lines('rgba(120,160,200,0.35)', 34, 10) });
  // a quill behind the raven
  ctx.save(); ctx.translate(410, 440); ctx.scale(3.1, 3.1); raven(0, 0, 1, { key: 'av' }); ctx.restore();
}
