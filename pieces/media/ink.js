// MEDIUM: crosshatch ink. Every shape is paint(): fill, hatching shaded from the top-left, an ink line that boils.
// Loads after media/common.js. Uses kit/core.js (ink, paint, hatch, pencil) and styles/crosshatch/kit.js (inkCard, handText).
function inkPat(d) {
  if (!d) return null;
  return {
    k: 'fn', fn: (bb) => {
      ctx.save();
      if (d.k === 'stripes') { const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, R = Math.hypot(bb.x1 - bb.x0, bb.y1 - bb.y0) / 2 + 10; ctx.translate(cx, cy); ctx.rotate(d.a); ctx.fillStyle = d.c; for (let x = -R; x < R; x += d.gap) ctx.fillRect(x, -R, d.w, 2 * R); }
      else if (d.k === 'dots') { ctx.fillStyle = d.c; ctx.beginPath(); let row = 0; for (let y = bb.y0; y < bb.y1 + d.gap; y += d.gap, row++) for (let x = bb.x0 + (row % 2) * d.gap / 2; x < bb.x1 + d.gap; x += d.gap) { ctx.moveTo(x + d.r, y); ctx.arc(x, y, d.r, 0, TAU); } ctx.fill(); }
      else { ctx.strokeStyle = d.c; ctx.lineWidth = 2; ctx.beginPath(); for (let y = bb.y0 + d.y0; y < bb.y1; y += d.gap) { ctx.moveTo(bb.x0, y); ctx.lineTo(bb.x1, y); } ctx.stroke(); }
      ctx.restore();
    },
  };
}
const alphaOf = (c) => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return m ? Number(m[1]) : 1; };
function pc(P, fill, o = {}) {
  const key = o.key ?? 'pc', bb = bbox(P), w = Math.max(1, bb.x1 - bb.x0), h = Math.max(1, bb.y1 - bb.y0);
  const wallLike = o.shadow === false && o.tear === 0, see = alphaOf(fill) < 0.95, big = w * h > 9000;
  if (o.shadow !== false && !see && big) paint(P.map(([x, y]) => [x + 7, y + 11]), { fill: 'rgba(58,36,23,0.16)', line: false, key: key + 'sh', tex: [{ k: 'hatch', a: 0.8, gap: 5, al: 0.45 }] });
  const dens = (x, y) => clamp(0.15 + 0.85 * ((x - bb.x0) / w * 0.5 + (y - bb.y0) / h * 0.5));
  const tex = [];
  const pp = inkPat(o.pat); if (pp) tex.push(pp);
  if (wallLike) tex.push({ k: 'pencil', c: '#fffaf0', al: 0.3, per: 600, a: -0.6 });
  else if (!see) {
    tex.push({ k: 'hatch', a: 0.75, gap: big ? 7 : 5, al: 0.42, dens });
    if (big) tex.push({ k: 'hatch', a: 2.0, gap: 8, al: 0.3, dens: (x, y) => dens(x, y) ** 2.5 });
    if (o.crayon) tex.push({ k: 'pencil', c: o.crayon, al: 0.35, per: 70 });
  }
  const line = o.line === false || wallLike ? false : see ? 'rgba(58,36,23,0.35)' : (o.line ?? C.ink);
  return paint(P, { fill, key, tex, line, w: o.lw ?? (big ? 3.6 : 2.6), amt: 1.4 });
}
const sk = (P, o = {}) => ink(P, { ...o, amt: Math.max(0.6, o.amt ?? 1.2) });
const pdot = (x, y, r, c = PAL.ink) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const capAt = (str, t) => { if (TT < t - 1e-6) return; const f = () => inkCard(str, CX, H - SAFE.bottom - 60, 52, { rot: 0.012, frac: ev(t, 0.6) }); if (DEFER) DEFER.push(f); else f(); };
const tagAt = (str, t) => { const f = () => inkCard(str, 70 + (handW(str, 74) + 66) / 2, SAFE.top + 90, 74, { rot: -0.04, s: popS(t) }); if (DEFER) DEFER.push(f); else f(); };
const titleAt = (str, t) => { const f = () => { const w = handW(str, 150, 700); handText(str, W / 2 - w / 2, 400, 150, C.ink, { weight: 700, frac: ev(t, 0.9), key: 'title' }); }; if (DEFER) DEFER.push(f); else f(); };
