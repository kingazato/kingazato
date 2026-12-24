import './style.css';
import './ui/theme.css';
import { Game } from './core/Game.js';

const game = new Game(document.getElementById('app'));
// Hata ayıklama ve otomatik testler için
window.__game = game;
// Açılış ekranı: ilk kare çizilince kalkar
requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(window.__bootT); document.getElementById('boot')?.remove(); }));
