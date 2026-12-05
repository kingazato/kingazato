// MEDIUM: cut paper. Maps the piece's neutral drawing calls onto styles/cut-paper/kit.js.
const rp = (x, y, w, h, r = 4) => rrectPts(x, y, w, h, r);
const PT = { stripes: (c, w, gap, a = 0) => ({ k: 'stripes', c, w, gap, a }), dots: (c, r, gap) => ({ k: 'dots', c, r, gap }), lines: (c, gap, y0 = 0) => ({ k: 'lines', c, gap, y0 }) };
const patFn = (d) => (!d ? undefined : d.k === 'stripes' ? pat.stripes(d.c, d.w, d.gap, d.a) : d.k === 'dots' ? pat.dots(d.c, d.r, d.gap) : pat.lines(d.c, d.gap, d.y0));
const pc = (P, f, o = {}) => cut(P, f, { ...o, pat: patFn(o.pat) });
const sk = (P, o) => ink(P, o);
const pdot = (x, y, r, c) => dot(x, y, r, c);
const pface = (x, y, s, mood) => face(x, y, s, mood);
const psparkle = (x, y, s, c) => sparkle(x, y, s, c);
const pburst = (cx, cy, r0, r1, o) => burst(cx, cy, r0, r1, o);
const capAt = (str, t) => { if (TT < t - 1e-6) return; const f = () => tag(str, CX, H - SAFE.bottom - 60, 54, { rot: 0.012, tape: false, frac: ev(t, 0.6) }); if (DEFER) DEFER.push(f); else f(); };
const tagAt = (str, t) => { const f = () => tag(str, 70 + (handW(str, 76) + 68) / 2, SAFE.top + 90, 76, { rot: -0.04, s: popS(t) }); if (DEFER) DEFER.push(f); else f(); };
const titleAt = (str, t) => { const f = () => { const w = handW(str, 150, 700); handText(str, W / 2 - w / 2, 400, 150, PAL.ink, { weight: 700, frac: ev(t, 0.9), key: 'title' }); }; if (DEFER) DEFER.push(f); else f(); };
