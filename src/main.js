// =============================================================
// main.js — bootstrap: carica, offline, loop, autosave
// =============================================================
import { game, loadGame, saveGame, log, setLanguage } from './state/gameState.js';
import { GameLoop, applyOfflineProgress } from './engine/gameLoop.js';
import { CanvasRenderer } from './render/canvasRenderer.js';
import { UIManager } from './ui/uiManager.js';
import { setLang } from './i18n/i18n.js';

const AUTOSAVE_MS = 10_000;
const OFFLINE_MIN_SEC = 30; // sotto questa soglia non mostriamo il riepilogo

const { loaded, elapsed } = loadGame();
setLang(game.state.settings.lang);
// ?lang=en / ?lang=it forza la lingua (utile per condividere link)
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang) setLanguage(urlLang);
const renderer = new CanvasRenderer(document.getElementById('game'));
const loop = new GameLoop(renderer);
const ui = new UIManager(loop);

if (loaded && elapsed >= OFFLINE_MIN_SEC) {
  const report = applyOfflineProgress(elapsed);
  ui.showOfflineReport(report);
}
log(loaded ? 'log.welcome' : 'log.start');
saveGame();
loop.start();

// autosave + gestione scheda nascosta (rAF si ferma in background)
setInterval(saveGame, AUTOSAVE_MS);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    saveGame();
  } else if (hiddenAt) {
    const away = (Date.now() - hiddenAt) / 1000;
    hiddenAt = 0;
    loop.resync();
    if (away >= OFFLINE_MIN_SEC) {
      const report = applyOfflineProgress(away);
      ui.showOfflineReport(report);
    }
    saveGame();
  }
});
window.addEventListener('pagehide', saveGame);

// accesso da console per debug
window.__shinobi = { game, loop };
