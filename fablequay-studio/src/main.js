import { Director } from './engine/director.js';
const q = new URLSearchParams(location.search).get('q') || 'render', cv = document.createElement('canvas'); let D;
window.init = async () => { await Promise.all(['400 40px "Lilita One"', '800 40px Rubik', '700 40px Rubik'].map(f => document.fonts.load(f, 'A0'))); D = new Director(cv, q); };
const out = document.createElement('canvas'), g = out.getContext('2d'); 
window.grab = async (tl, T, o = {}) => { const W = tl.width, H = tl.height; if (out.width !== W || out.height !== H) { out.width = W; out.height = H; } const t = performance.now(); D.frame(tl, T, o); g.drawImage(cv, 0, 0, W, H); if (o.overlay !== false) g.drawImage(D.ov, 0, 0); const b = await new Promise(r => out.toBlob(r, 'image/jpeg', o.quality || .95)); window.ms = performance.now() - t; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
window.stats = () => D.e.stats; init().then(() => window.ready = 1);
