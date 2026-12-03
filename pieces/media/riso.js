// MEDIUM: riso. Every scene prints as one world layer (three plates, halftone, misregistration).
// Loads after media/common.js. Shapes drawn under ctx.translate/rotate/scale are mapped through the current
// transform relative to the layer's camera, so the piece's code stays the same as in the other media.
let RBASE = null;
const mapM = () => RBASE.inverse().multiply(ctx.getTransform());
const mapP = (P) => { const M = mapM(); return P.map(([x, y]) => { const q = M.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; }); };
const mapS = () => { const M = mapM(); return Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)); };
const TONE = (c) => tonesOf(/^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map((h) => h + h).join('') : c);
const toneSum = (t) => t.teal + t.pink + t.yellow;
function risoBegin() { RBASE = ctx.getTransform(); beginSheet(); beginLayer(PITCH.world, { full: true }); }
function risoEnd() { printLayer(); endSheet(); RBASE = null; }
function risoPat(d, Q) {
  const al = (/rgba\([^)]*,\s*([\d.]+)\)/.exec(d.c) || [0, 1])[1] * 1; if (al < 0.15) return;
  const bb = bbox(Q), t = TONE(d.c), knock = toneSum(t) < 0.25;
  const o = knock ? {} : { over: true };
  const tt = knock ? {} : t;
  clipTo(poly(Q));
  if (d.k === 'stripes') {
    const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, R = Math.hypot(bb.x1 - bb.x0, bb.y1 - bb.y0) / 2 + 10, c = Math.cos(d.a), s = Math.sin(d.a);
    for (let x = -R; x < R; x += d.gap) { const P = [[x, -R], [x + d.w, -R], [x + d.w, R], [x, R]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]); fill(poly(P), tt, o); }
  } else if (d.k === 'dots') {
    let row = 0; for (let y = bb.y0; y < bb.y1 + d.gap; y += d.gap, row++) for (let x = bb.x0 + (row % 2) * d.gap / 2; x < bb.x1 + d.gap; x += d.gap) fill(circ(x, y, d.r), tt, o);
  } else for (let y = bb.y0 + d.y0; y < bb.y1; y += d.gap) fill(rect(bb.x0, y, bb.x1 - bb.x0, 2), tt, o);
  unclip();
}
function pc(P, color, o = {}) {
  if (!RBASE) return;
  const key = o.key ?? 'pc', Q0 = mapP(P), bb = bbox(Q0), area = (bb.x1 - bb.x0) * (bb.y1 - bb.y0);
  const Q = o.tear === 0 ? Q0 : wobble(Q0, true, 1.2, key, 7);
  const t = TONE(color);
  if (o.shadow !== false && area > 9000) fill(curvy(Q.map(([x, y]) => [x + 8, y + 11])), { teal: 0.25, pink: 0.3, yellow: 0.15 });
  fill(o.tear === 0 ? poly(Q) : curvy(Q), t);
  if (o.pat) risoPat(o.pat, Q);
  if (o.crayon || o.line) rimLine(Q, key + 'r', { tones: o.line ? TONE(o.line) : { teal: Math.min(1, t.teal + 0.35), pink: Math.min(1, t.pink + 0.3), yellow: t.yellow }, w: o.lw ?? 7, double: false });
}
function sk(P, o = {}) {
  if (!RBASE) return;
  const Q = mapP(P), t = TONE(o.color || PAL.ink), light = toneSum(t) < 0.35;
  line(Q, light ? {} : t, { w: Math.max(2, (o.w ?? 3) * mapS()), key: o.key ?? 'sk', amt: o.amt ?? 1, knock: light || o.knock, closed: !!o.closed, frac: o.frac });
}
function pdot(x, y, r, c = PAL.ink) { if (!RBASE) return; const [[X, Y]] = mapP([[x, y]]); fill(circ(X, Y, r * mapS()), TONE(c)); }
const capAt = (str, t) => { if (TT < t - 1e-6) return; defer(() => printCard(str, CX, H - SAFE.bottom - 60, 46, { frac: ev(t, 0.6) })); };
const tagAt = (str, t) => defer(() => printTag(str, 70 + (typeW(str, 64) + 58) / 2, SAFE.top + 90, 64, { s: popS(t) }));
const titleAt = (str, t) => defer(() => {
  const size = 150, w = typeW(str, size), x = W / 2 - w / 2, y = 400;
  beginSheet([x - 40, y - size, x + w + 40, y + 60]);
  printed(PITCH.fine, { auto: true }, () => type(str, x, y, size, MIX.blue, { frac: ev(t, 0.9), key: 'title' }));
  endSheet();
});
