import './style.css';
import { Game } from './core/Game.js';

const game = new Game(document.getElementById('app'));
// Hata ayıklama ve otomatik testler için
window.__game = game;
