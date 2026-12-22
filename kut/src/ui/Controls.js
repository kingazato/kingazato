import { openSheet } from './Sheet.js';
import { GESTURES, GESTURE_IDS } from '../entities/gestures.js';

const KEY = 'kut-kontrol', DEF = { size: 100, look: 100, alpha: 100, left: false };

/** Dokunmatik ayarları: düğme boyu, saydamlık, kamera hızı, solak düzen. */
export class Controls {
  constructor(game) { this.game = game; let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* bozuk */ } this.v = { ...DEF, ...s }; this.apply(); }
  get look() { return this.v.look / 100; }
  apply() {
    const s = document.documentElement.style, v = this.v;
    s.setProperty('--tb-size', v.size / 100); s.setProperty('--tb-alpha', v.alpha / 100);
    document.body.classList.toggle('lefty', !!v.left);
  }
  set(k, x) { this.v[k] = x; this.apply(); try { localStorage.setItem(KEY, JSON.stringify(this.v)); } catch { /* özel kip */ } }
  open() {
    const g = this.game, r = (k, n, a, b) => `<label>${n} <input data-k="${k}" type="range" min="${a}" max="${b}" step="5" value="${this.v[k]}"><output>%${this.v[k]}</output></label>`;
    const S = openSheet(g, 'Kontroller', `<div class="ct">${g.touch ? r('size', 'Düğme boyu', 75, 130) + r('alpha', 'Düğme görünürlüğü', 35, 100) : ''}${r('look', 'Kamera hızı', 40, 200)}${g.touch ? `<label>Solak düzen <input data-k="left" type="checkbox"${this.v.left ? ' checked' : ''}></label>` : ''}</div>
      <div class="buttons"><button data-x="def">Varsayılan</button><button data-x="close">Tamam</button></div>`);
    S.el.querySelectorAll('[data-k]').forEach((i) => { i.oninput = () => { this.set(i.dataset.k, i.type === 'checkbox' ? i.checked : +i.value); if (i.nextElementSibling) i.nextElementSibling.textContent = `%${i.value}`; }; });
    S.$('[data-x="def"]').onclick = () => { for (const k in DEF) this.set(k, DEF[k]); S.close(); this.open(); };
    return S;
  }
}

/** El hareketleri çubuğu (klavyede V, telefonda düğme). */
export class GestureBar {
  constructor(game) {
    this.game = game;
    const el = this.el = document.createElement('div');
    el.className = 'gest hidden'; el.setAttribute('role', 'toolbar'); el.setAttribute('aria-label', 'El hareketleri');
    el.innerHTML = GESTURE_IDS.map((id, i) => `<button data-g="${id}"><b>${GESTURES[id].name}</b><small>${i + 1}</small></button>`).join('');
    el.onclick = (e) => { const b = e.target.closest('button'); if (b) this.pick(b.dataset.g); };
    for (const t of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(t, (e) => e.stopPropagation());
    document.getElementById('ui').appendChild(el);
  }
  get on() { return !this.el.classList.contains('hidden'); }
  toggle(on = !this.on) {
    const g = this.game;
    if (on && (g.player.riding || g.descent.run || g.player.combatT < 1)) { g.ui.toast('Şimdi olmaz', 'info', 1.2); on = false; }
    this.t = 7; this.el.classList.toggle('hidden', !on);
    if (on && document.pointerLockElement) document.exitPointerLock();
  }
  pick(id) { const g = this.game; this.toggle(false); g.player.gesture(id); if (!g.touch && !g.testMode) g.input.requestLock(); }
  update(dt) {
    if (!this.on) return;
    const g = this.game;
    if ((this.t -= dt) < 0 || g.state !== 'play' || g.ui.dialogOpen || g.player.speedNow > 1 || g.player.dead) return this.toggle(false);
    GESTURE_IDS.forEach((id, i) => { if (g.input.pressed('Digit' + (i + 1))) this.pick(id); });
  }
}
