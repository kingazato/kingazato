import '@fontsource/baloo-2/latin-ext-500.css';
import '@fontsource/baloo-2/latin-ext-700.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import './style.css';
import Phaser from 'phaser';
import { audio } from './core/Audio';
import { hub } from './core/hub';
import { GameState } from './game/GameState';
import { BootScene } from './scenes/BootScene';
import { WorldScene } from './scenes/WorldScene';
import { UI } from './ui/UI';
import { setLang, t } from './i18n';

function safeStorage(): Storage | import('./game/GameState').StorageLike {
  try {
    const k = '__t';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    const m = new Map<string, string>();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  }
}

async function start(): Promise<void> {
  const gs = new GameState(safeStorage());
  setLang(gs.data.settings.lang);
  const splash = document.getElementById('splash')!;
  splash.querySelector('h1')!.textContent = t('app.title');
  splash.querySelector('p')!.textContent = t('app.loading');
  try {
    await Promise.race([
      Promise.all([document.fonts.load('800 20px "Baloo 2"'), document.fonts.load('700 20px "Baloo 2"')]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch {
    /* yazı tipi yüklenemezse sistem yazı tipiyle devam */
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const ui = new UI(gs);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    transparent: true,
    antialias: true,
    scale: {
      mode: Phaser.Scale.NONE,
      width: Math.round(window.innerWidth * dpr),
      height: Math.round(window.innerHeight * dpr),
      zoom: 1 / dpr,
    },
    input: { activePointers: 2 },
    fps: { target: 60, smoothStep: true },
    scene: [BootScene, WorldScene],
    callbacks: {
      preBoot: (g) => {
        g.registry.set('gs', gs);
        g.registry.set('dpr', dpr);
      },
    },
  });

  const resize = () => game.scale.resize(Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr));
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));

  hub.on('ready', () => {
    splash.classList.add('hide');
    setTimeout(() => splash.remove(), 600);
    ui.startupFlow();
  });

  // arka plana geçince kaydet, sesi durdur
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      gs.save();
      audio.suspend();
      game.loop.sleep();
    } else {
      audio.resume();
      game.loop.wake();
    }
  });
  window.addEventListener('pagehide', () => gs.save());

  // Hata ayıklama için (konsoldan erişim)
  (window as any).__game = { gs, game, hub };
}

void start();

// Servis çalışanı (çevrimdışı oyun)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })).catch(() => {});
}
