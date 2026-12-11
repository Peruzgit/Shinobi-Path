# Sentiero dello Shinobi

Auto-battler / idle tattico a ondate a tema ninja, in pixel art. HTML5 + CSS3 + JavaScript con ES Modules nativi: niente build, niente dipendenze, niente `package.json`.

## Avvio in locale (DDEV)

```bash
ddev start
ddev launch        # apre https://sentiero-shinobi.ddev.site
```

Va bene anche qualsiasi server statico (`python3 -m http.server`). Aprire `index.html` con `file://` **non** funziona, perché i browser bloccano gli ES Modules caricati da file locale.

## Pubblicazione su GitHub Pages

Hai due possibilità, tutte e due senza build:

1. **Actions** (incluso): in *Settings → Pages → Source* scegli **GitHub Actions**. Il workflow `.github/workflows/pages.yml` pubblica a ogni push su `main`.
2. **Da branch**: in *Settings → Pages* scegli il branch `main` con cartella `/ (root)`.

Tutti i percorsi sono relativi (`./`), quindi il sito funziona anche sotto il sottopercorso `https://utente.github.io/nome-repo/`.

## Struttura

| File | Ruolo |
|---|---|
| `src/main.js` | Bootstrap, autosave ogni 10s, progressi offline |
| `src/engine/gameLoop.js` | Loop `requestAnimationFrame` a passo fisso, ondate, combattimento, offline |
| `src/state/gameState.js` | Stato, `localStorage`, export/import JSON, Rebirth, acquisti |
| `src/data/gameData.js` | Palette, elementi, biomi, nemici, tecniche, equipaggiamento, albero, formule |
| `src/render/canvasRenderer.js` | Scena 256×144 a scala intera, parallasse, HUD, effetti |
| `src/render/sprites.js` | Sprite pixel per pixel ricavati da mappe di caratteri (canvas offscreen) |
| `src/render/pixelFont.js` | Font bitmap 3×5 con contorno, per il testo nel canvas |
| `src/render/icons.js` | Icone retro 8×8 disegnate pixel per pixel (risorse, elementi, schede, slot) |
| `src/i18n/i18n.js` | Traduzioni italiano / inglese |
| `src/ui/uiManager.js` | Schede, pulsanti, fucina, albero, modali |

## Formule principali

- HP nemico: `⌊20·1,17^(w−1) + 5w⌋` × tipo (Boss ×6). ATK nemico: `3,5·1,13^(w−1)` (Boss ×2,2)
- ATK giocatore: `(8 + 3·Lv + arma) × (1 + bonus%)`. Danno: `ATK × elemento × critico × bonus Boss`
- Elementi: Fuoco > Vento > Fulmine > Terra > Acqua > Fuoco (×1,5 in vantaggio, ×0,75 in svantaggio)
- Riduzione danno: `DIF / (DIF + 25 + 5w)`
- Punti Sigillo: `⌊3 · (ondataMax / 10)^1,5⌋`, con ondata massima ≥ 11

## Lingue

Italiano e inglese. La lingua iniziale segue quella del browser, si cambia con i pulsanti IT/EN in alto o dalla scheda Opzioni e viene salvata. Puoi forzarla da link con `?lang=en` o `?lang=it`. Per aggiungere una lingua basta aggiungere un dizionario in `src/i18n/i18n.js`.

Console di debug: `window.__shinobi.game.state`.
