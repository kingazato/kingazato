// Live phone preview: the same scenes rendered in real time, with a quality ladder driven by measured frame time.
import { Director } from './engine/director.js';
const $ = i => document.getElementById(i), L = ['low', 'medium', 'high'], P = new URLSearchParams(location.search); let D, cv, tl, audio = new Audio(), T = 0, playing = false, q = 'medium', slow = 0, fast = 0, changes = 0, avg = 33, busy = false;
audio.preload = 'auto';
function build() { cv?.remove(); D?.ov.remove(); D?.e.r.dispose(); D?.e.r.forceContextLoss?.(); cv = document.createElement('canvas'); D = new Director(cv, q); $('stage').prepend(cv); $('stage').append(D.ov); draw(); }
function size() { const w = $('stage').clientWidth, k = Math.min(2, devicePixelRatio || 1); return [Math.round(w * Math.min(k, 1.5)), Math.round(w * Math.min(k, 1.5) * tl.height / tl.width)]; }
function draw() { const [W, H] = size(); D.frame(tl, T, { W, H }); }
async function load() { busy = true; const e = $('ep').value; pause(); tl = await (await fetch(e + '.json')).json(); audio.src = e + '.mp3'; $('seek').max = tl.duration - .034; $('stage').className = tl.height > tl.width ? 'v' : ''; T = 0; build(); $('msg').hidden = true; $('msg').style.display = 'none'; busy = false; }
function pause() { playing = false; audio.pause(); $('play').textContent = 'Oynat'; }
$('play').onclick = () => { if (busy) return; if (playing) return pause(); if (T > tl.duration - .1) T = 0; playing = true; audio.currentTime = T; audio.play().catch(() => { }); $('play').textContent = 'Durdur'; last = performance.now(); requestAnimationFrame(loop); };
let last = 0;
function loop(n) { if (!playing) return; const dt = n - last; last = n; T = audio.paused || audio.readyState < 2 ? T + dt / 1000 : audio.currentTime; if (T >= tl.duration - .04) { T = tl.duration - .04; draw(); return pause(); } draw(); $('seek').value = T; avg = avg * .92 + dt * .08; $('info').textContent = `${Math.round(1000 / avg)} kare/sn, kalite: ${{ low: 'düşük', medium: 'orta', high: 'yüksek' }[q]}`;
  if ($('q').value === 'auto' && changes < 3) { slow = avg > 42 ? slow + 1 : 0; fast = avg < 18 ? fast + 1 : 0; const i = L.indexOf(q); if (slow > 45 && i > 0) { q = L[i - 1]; changes++; slow = 0; avg = 33; build(); } else if (fast > 150 && i < 2 && !changes) { q = L[i + 1]; changes++; fast = 0; avg = 33; build(); } } requestAnimationFrame(loop); }
$('seek').oninput = e => { T = +e.target.value; if (playing) audio.currentTime = T; else draw(); }; $('ep').onchange = load; $('q').onchange = e => { q = e.target.value === 'auto' ? 'medium' : e.target.value; changes = 0; build(); };
document.addEventListener('visibilitychange', () => document.hidden && pause());
if (P.get('q')) { q = P.get('q'); $('q').value = q; } Promise.all(['400 40px "Lilita One"', '800 40px Rubik', '700 40px Rubik'].map(f => document.fonts.load(f, 'A0'))).then(load).then(() => window.ready = 1).catch(e => { $('msg').textContent = 'Bu tarayıcıda 3D açılamadı: ' + e.message; throw e; });
